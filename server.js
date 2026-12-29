const express = require('express');
const http = require('http');
const https = require('https');
const tls = require('tls');
const zlib = require('zlib');
const { Server } = require('socket.io');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
require('./public/js/irregular_verbs.js');

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGIN
  ? process.env.ALLOWED_ORIGIN.split(',').map(s => s.trim()).filter(Boolean)
  : null;
const io = new Server(server, {
  cors: {
    origin: (origin, cb) => {
      if (!origin || !ALLOWED_ORIGINS) return cb(null, true);
      return cb(null, ALLOWED_ORIGINS.includes(origin));
    }
  }
});

const PORT = process.env.PORT || 3000;
const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || '03220322';
if ((process.env.RENDER || process.env.NODE_ENV === 'production') && !process.env.TEACHER_PASSWORD) {
  console.warn('[Security Warning] TEACHER_PASSWORD environment variable is not set in production; using fallback.');
}
const ALLOWED_EMAIL_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || 'senedu.kr').trim().toLowerCase();
const activeTeacherTokens = new Set();
const activeStudentSessions = new Map(); // token -> { studentId, email, name, expiresAt }
const revokedStudentBefore = new Map(); // studentId -> timestamp
const authRateLimits = new Map(); // key -> { count, resetAt }
const pendingReviveOffers = new Map(); // targetSocketId -> { fromId, fromStudentId, isTeacher, at }
const lastBattleTeaUseByStudent = new Map(); // studentId -> timestamp
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
const SESSION_HMAC_SECRET = crypto.createHash('sha256')
  .update(String(process.env.AUTH_SECRET || EPHEMERAL_FALLBACK_SECRET) + ':soongsil-session-v1')
  .digest();
const IDLE_AUTO_CLOSE_MS = Math.max(1000, Number(process.env.IDLE_AUTO_CLOSE_MS) || (20 * 60 * 1000));
const IS_CLOUD_RUNTIME = !!(
  process.env.RENDER ||
  process.env.RENDER_SERVICE_ID ||
  process.env.RAILWAY_ENVIRONMENT ||
  process.env.FLY_APP_NAME ||
  process.env.KOYEB_APP_NAME ||
  process.env.HEROKU_APP_NAME ||
  process.env.VERCEL ||
  process.env.NODE_ENV === 'production'
);
const LOCAL_TEACHER_ONLY = (process.env.LOCAL_TEACHER_ONLY === 'true') ||
  (process.env.LOCAL_TEACHER_ONLY !== 'false' && !IS_CLOUD_RUNTIME && (process.platform === 'win32' || process.platform === 'darwin'));
const LOCAL_TEACHER_ONLY_MSG = '🔒 로컬 테스트 서버는 교사 전용 모드입니다. 학생 접속 및 학생 정보 접근이 차단되어 있습니다.';

function rejectIfLocalTeacherOnly(req, res, customMsg) {
  if (!LOCAL_TEACHER_ONLY) return false;
  res.status(403).json({
    success: false,
    serverClosed: true,
    localTeacherOnly: true,
    error: customMsg || LOCAL_TEACHER_ONLY_MSG
  });
  return true;
}
const CANONICAL_EQUIP_SLOTS = ['weapon', 'helmet', 'armor', 'shoes', 'accessory', 'accessory2'];
const FORBIDDEN_STUDENT_ID_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'tostring', 'valueof', 'hasownproperty']);
let suppressAutoSheetHydrate = false;
let lastOccupiedAt = Date.now();

function asPlainObject(raw) {
  return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
}

function hasOwn(obj, key) {
  return !!(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function isValidStudentIdKey(rawId) {
  const id = String(rawId || '').trim();
  if (id.length < 2 || id.length > 32) return false;
  if (/[\x00-\x1f\s]/.test(id)) return false;
  if (FORBIDDEN_STUDENT_ID_KEYS.has(id.toLowerCase())) return false;
  return id !== '교사';
}

function safeTimingEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  const ba = Buffer.from(sa, 'utf8');
  const bb = Buffer.from(sb, 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function checkRateLimit(key, maxHits = 30, windowMs = 5 * 60 * 1000) {
  const now = Date.now();
  let rec = authRateLimits.get(key);
  if (!rec || now > rec.resetAt) {
    if (authRateLimits.size >= 2000) {
      const oldest = authRateLimits.keys().next().value;
      authRateLimits.delete(oldest);
    }
    rec = { count: 0, resetAt: now + windowMs };
  }
  rec.count += 1;
  authRateLimits.set(key, rec);
  return rec.count <= maxHits;
}

const sessionPruneTimer = setInterval(() => {
  const now = Date.now();
  for (const [tok, sess] of activeStudentSessions.entries()) {
    if (!sess || now > sess.expiresAt) activeStudentSessions.delete(tok);
  }
  for (const [sid, ts] of revokedStudentBefore.entries()) {
    if (sid !== '*' && now - ts > 25 * 3600 * 1000) revokedStudentBefore.delete(sid);
  }
  for (const [k, rec] of authRateLimits.entries()) {
    if (!rec || now > rec.resetAt) authRateLimits.delete(k);
  }
  for (const [tid, offer] of pendingReviveOffers.entries()) {
    if (!offer || now - offer.at > 5 * 60 * 1000) {
      if (offer) refundPendingReviveOffer(tid);
      else pendingReviveOffers.delete(tid);
    }
  }
  for (const [sidKey, ts] of lastBattleTeaUseByStudent.entries()) {
    if (!ts || now - ts > 60 * 1000) lastBattleTeaUseByStudent.delete(sidKey);
  }
  if (typeof lastBossAttackByStudent !== 'undefined' && lastBossAttackByStudent instanceof Map) {
    for (const [rk, ts] of lastBossAttackByStudent.entries()) {
      if (!ts || now - ts > 10 * 60 * 1000) lastBossAttackByStudent.delete(rk);
    }
  }
}, 5 * 60 * 1000);
if (typeof sessionPruneTimer.unref === 'function') sessionPruneTimer.unref();

// =========================================================================
// 🌦️ 실시간 캠퍼스 날씨 시스템 (9종 · 20분 주기 가중 랜덤 순환 · 교사 수동 제어)
// =========================================================================
const WEATHER_CYCLE_MS = 20 * 60 * 1000;
const CAMPUS_WEATHERS = [
  { id: 'sunny',     name: '맑은 숭실',      icon: '☀️', weight: 40 },
  { id: 'forsythia', name: '개나리 꽃바람',  icon: '🌼', weight: 9  },
  { id: 'rain',      name: '반짝 소나기',    icon: '🌧️', weight: 9  },
  { id: 'autumn',    name: '가을 단풍바람',  icon: '🍁', weight: 9  },
  { id: 'thunder',   name: '번개 폭풍',      icon: '⚡', weight: 9  },
  { id: 'sunset',    name: '황금 노을',      icon: '🌇', weight: 9  },
  { id: 'snow',      name: '첫눈',           icon: '❄️', weight: 7  },
  { id: 'rainbow',   name: '쌍무지개',       icon: '🌈', weight: 4  },
  { id: 'starry',    name: '별똥별 밤하늘',  icon: '🌠', weight: 4  }
];
const RAIN_PUDDLE_CANDIDATES = [
  'puddle_soccer_n',
  'puddle_soccer_s',
  'puddle_bb_bench',
  'puddle_futsal',
  'puddle_canteen'
];

const campusWeatherState = {
  id: 'sunny',
  cycleId: 1,
  startedAt: Date.now(),
  nextChangeAt: Date.now() + WEATHER_CYCLE_MS,
  locked: false,
  consecutiveSunny: 1,
  lastSpecialId: null,
  activePuddles: []
};

function pickRandomPuddles(count = 2) {
  const pool = [...RAIN_PUDDLE_CANDIDATES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function rollNextCampusWeather(excludeId = null) {
  const mustBeSpecial = (campusWeatherState.consecutiveSunny >= 2);
  const candidates = CAMPUS_WEATHERS.filter(w => {
    if (excludeId && w.id === excludeId) return false;
    if (mustBeSpecial && w.id === 'sunny') return false;
    if (campusWeatherState.lastSpecialId && w.id === campusWeatherState.lastSpecialId) return false;
    return true;
  });
  const pool = candidates.length > 0 ? candidates : CAMPUS_WEATHERS;
  const totalWeight = pool.reduce((sum, w) => sum + w.weight, 0);
  let r = Math.random() * totalWeight;
  let picked = pool[0] || CAMPUS_WEATHERS[0];
  for (const w of pool) {
    r -= w.weight;
    if (r <= 0) {
      picked = w;
      break;
    }
  }
  return picked.id;
}

function getPublicWeatherPayload() {
  return {
    id: campusWeatherState.id,
    cycleId: campusWeatherState.cycleId,
    startedAt: campusWeatherState.startedAt,
    nextChangeAt: campusWeatherState.nextChangeAt,
    locked: !!campusWeatherState.locked,
    activePuddles: Array.isArray(campusWeatherState.activePuddles) ? [...campusWeatherState.activePuddles] : [],
    cycleMs: WEATHER_CYCLE_MS,
    serverNow: Date.now()
  };
}

function applyCampusWeather(weatherId, opts = {}) {
  const target = CAMPUS_WEATHERS.find(w => w.id === weatherId) || CAMPUS_WEATHERS[0];
  const now = Date.now();
  const idChanged = campusWeatherState.id !== target.id || opts.forceNewCycle;
  if (idChanged) {
    campusWeatherState.cycleId += 1;
    campusWeatherState.startedAt = now;
    campusWeatherState.nextChangeAt = now + WEATHER_CYCLE_MS;
    campusWeatherState.activePuddles = (target.id === 'rain') ? pickRandomPuddles(2) : [];
    if (target.id === 'sunny') {
      campusWeatherState.consecutiveSunny = (campusWeatherState.consecutiveSunny || 0) + 1;
    } else {
      campusWeatherState.consecutiveSunny = 0;
      campusWeatherState.lastSpecialId = target.id;
    }
  }
  campusWeatherState.id = target.id;
  if (typeof opts.locked === 'boolean') {
    campusWeatherState.locked = opts.locked;
    if (!opts.locked && !idChanged && now >= campusWeatherState.nextChangeAt) {
      campusWeatherState.nextChangeAt = now + WEATHER_CYCLE_MS;
    }
  }
  const payload = getPublicWeatherPayload();
  if (typeof io !== 'undefined' && io) {
    io.emit('campus_weather_update', payload);
  }
  return payload;
}

function applyWeatherDiscount(rawGold) {
  const base = Number(rawGold) || 0;
  if (base <= 0) return 0;
  if (campusWeatherState.id === 'autumn') {
    return Math.max(1, Math.round(base * 0.9));
  }
  return base;
}

const weatherRotateTimer = setInterval(() => {
  if (!campusWeatherState.locked && Date.now() >= campusWeatherState.nextChangeAt) {
    const nextId = rollNextCampusWeather();
    applyCampusWeather(nextId, { forceNewCycle: true });
    console.log(`[Weather] Auto-rotated to ${nextId} (cycle ${campusWeatherState.cycleId})`);
  }
}, 15000);
if (typeof weatherRotateTimer.unref === 'function') weatherRotateTimer.unref();

function signSessionPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_HMAC_SECRET).update(encoded).digest('hex');
  return `${encoded}.${sig}`;
}

function verifySessionPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sigHex = token.slice(dotIdx + 1);
  if (!encoded || !sigHex) return null;
  try {
    const expectedHex = crypto.createHmac('sha256', SESSION_HMAC_SECRET).update(encoded).digest('hex');
    const a = Buffer.from(sigHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (_) {
    return null;
  }
}

function issueTeacherToken() {
  const exp = Date.now() + 24 * 3600 * 1000;
  const token = signSessionPayload({
    k: 'teacher',
    exp,
    n: crypto.randomBytes(8).toString('hex')
  });
  if (activeTeacherTokens.size >= 32) {
    const oldest = activeTeacherTokens.values().next().value;
    activeTeacherTokens.delete(oldest);
  }
  activeTeacherTokens.add(token);
  return token;
}

function isValidTeacherToken(token) {
  if (!token || typeof token !== 'string') return false;
  const payload = verifySessionPayload(token);
  if (!payload || payload.k !== 'teacher') {
    activeTeacherTokens.delete(token);
    return false;
  }
  if (!activeTeacherTokens.has(token)) {
    if (activeTeacherTokens.size >= 32) {
      const oldest = activeTeacherTokens.values().next().value;
      activeTeacherTokens.delete(oldest);
    }
    activeTeacherTokens.add(token);
  }
  return true;
}

function isAuthorizedTeacherHttp(req) {
  const token = req.headers['x-teacher-token'];
  const pwd = req.headers['x-teacher-pwd'];
  return !!(
    isValidTeacherToken(token) ||
    (typeof pwd === 'string' && safeTimingEqual(pwd, TEACHER_PASSWORD))
  );
}

function requireTeacherHttp(req, res, next) {
  if (!isAuthorizedTeacherHttp(req)) {
    return res.status(401).json({ success: false, error: '🔒 교사 인증이 필요합니다.' });
  }
  return next();
}

function isSoccerFieldBoss(name = '') {
  const bName = String(name || '');
  return (
    bName.includes('케르베로스') ||
    bName.includes('파멸신') ||
    bName.includes('기말고사') ||
    bName.includes('나태') ||
    bName.includes('대마왕') ||
    bName.includes('중간고사') ||
    bName.includes('드래곤') ||
    bName.includes('dragon') ||
    bName.includes('cerberus') ||
    bName.includes('final_god') ||
    bName.includes('sloth')
  );
}

app.use(express.json({ limit: '2mb' }));
app.use(express.text({ type: ['text/plain', 'text/*'], limit: '2mb' }));

// Zero-dependency Gzip compression & cache headers for static JS/CSS/HTML/SVG/JSON
const PUBLIC_DIR = path.join(__dirname, 'public');
const GZIP_EXT_MIME = {
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};
const staticGzipCache = new Map();
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const accept = String(req.headers['accept-encoding'] || '');
  if (!/\bgzip\b/i.test(accept)) return next();

  let reqPath = req.path || '/';
  if (reqPath === '/') reqPath = '/index.html';
  const ext = path.extname(reqPath).toLowerCase();
  const mime = GZIP_EXT_MIME[ext];
  if (!mime) return next();

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(reqPath);
  } catch (_) {
    return next();
  }
  const absPath = path.resolve(PUBLIC_DIR, '.' + decodedPath);
  if (!absPath.startsWith(PUBLIC_DIR + path.sep) && absPath !== PUBLIC_DIR) return next();

  fs.stat(absPath, (statErr, st) => {
    if (statErr || !st || !st.isFile() || st.size < 1024 || st.size > 2 * 1024 * 1024) {
      return next();
    }
    const cacheKey = absPath;
    const cached = staticGzipCache.get(cacheKey);
    const sendCompressed = (gzBuf) => {
      res.setHeader('Content-Type', mime);
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      if (ext === '.html' || LOCAL_TEACHER_ONLY) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } else {
        res.setHeader('Cache-Control', req.query && req.query.v ? 'public, max-age=86400, immutable' : 'no-cache');
      }
      res.setHeader('Content-Length', String(gzBuf.length));
      if (req.method === 'HEAD') return res.status(200).end();
      return res.status(200).end(gzBuf);
    };

    if (cached && cached.mtimeMs === st.mtimeMs && cached.size === st.size) {
      return sendCompressed(cached.gz);
    }

    fs.readFile(absPath, (readErr, rawBuf) => {
      if (readErr || !rawBuf) return next();
      zlib.gzip(rawBuf, { level: 6 }, (gzErr, gzBuf) => {
        if (gzErr || !gzBuf) return next();
        if (staticGzipCache.size >= 64) {
          const oldestKey = staticGzipCache.keys().next().value;
          if (oldestKey) staticGzipCache.delete(oldestKey);
        }
        staticGzipCache.set(cacheKey, { mtimeMs: st.mtimeMs, size: st.size, gz: gzBuf });
        return sendCompressed(gzBuf);
      });
    });
  });
});

app.use(express.static(PUBLIC_DIR, {
  setHeaders: (res, filePath) => {
    if (String(filePath || '').toLowerCase().endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

// 🔒 Local Teacher-Only Privacy Lockdown Middleware (completely inactive in production/cloud)
const LOCAL_BLOCKED_STUDENT_OR_SHEETS_PATHS = new Set([
  '/api/auth/student-login',
  '/api/auth/emergency-student',
  '/api/admin/export-progress',
  '/api/admin/restore-progress',
  '/api/admin/rename-student-id',
  '/api/admin/reset-student-pin',
  '/api/admin/roster',
  '/api/admin/roster-clear',
  '/api/admin/sheets/config',
  '/api/admin/sheets/test',
  '/api/admin/sheets/push-all',
  '/api/admin/sheets/sync-from-sheet',
  '/api/admin/delete-students-by-grade',
  '/api/admin/clear-all-students-progress',
  '/api/admin/delete-student-progress'
]);

app.use((req, res, next) => {
  if (!LOCAL_TEACHER_ONLY) return next();
  const p = req.path;

  if (p === '/api/auth-config' && req.method === 'GET') {
    return res.json({
      allowedDomain: ALLOWED_EMAIL_DOMAIN,
      allowEmergencyStudentLogin: false,
      requireRosterWhitelist: false,
      localTeacherOnly: true
    });
  }
  if (p === '/api/uphill-leaderboard' && req.method === 'GET') {
    return res.json({
      success: true,
      localTeacherOnly: true,
      list: [],
      myRank: -1,
      myBestMs: null,
      totalCount: 0,
      dailyChampion: null
    });
  }
  if (p === '/api/admin/server-gate' && req.method === 'POST') {
    if (!isAuthorizedTeacherHttp(req)) return res.status(401).json({ success: false, error: '🔒 교사 인증이 필요합니다.' });
    return rejectIfLocalTeacherOnly(req, res, '🔒 로컬 서버는 교사 전용 모드로 고정되어 있어 학생 입장을 열 수 없습니다.');
  }
  if (req.method === 'GET' && (p === '/api/admin/roster' || p === '/api/admin/all-students-progress' || p === '/api/admin/sheets/config')) {
    if (!isAuthorizedTeacherHttp(req)) return res.status(401).json({ success: false, error: '🔒 교사 인증이 필요합니다.' });
    if (p === '/api/admin/roster') {
      return res.json({ success: true, localTeacherOnly: true, count: 0, requireRosterWhitelist: false, students: [] });
    }
    if (p === '/api/admin/all-students-progress') {
      return res.json({ success: true, localTeacherOnly: true, students: {} });
    }
    return res.json({
      success: true,
      localTeacherOnly: true,
      config: {
        isReady: false,
        webAppUrl: '',
        spreadsheetId: '',
        sheetName: '학생계정',
        syncSecret: '',
        syncPinOnLogin: false,
        autoPushChanges: false,
        lastSyncMessage: '🔒 로컬 교사 전용 모드에서는 구글 시트 연동이 비활성화됩니다.'
      },
      codeGs: ''
    });
  }
  if (p === '/api/load-progress' || p === '/api/save-progress') {
    const parsedBody = (p === '/api/save-progress') ? parseJsonBody(req.body) : null;
    const reqSid = String((req.query && req.query.studentId) || (parsedBody && parsedBody.studentId) || '').trim();
    if (!isAuthorizedTeacherHttp(req) || reqSid !== '교사') {
      return rejectIfLocalTeacherOnly(req, res);
    }
  }
  if (LOCAL_BLOCKED_STUDENT_OR_SHEETS_PATHS.has(p)) {
    return rejectIfLocalTeacherOnly(req, res);
  }
  return next();
});

// Data files
const DATA_DIR = path.join(__dirname, 'data');
const g1Questions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions_grade1.json'), 'utf8'));
const g2Questions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions_grade2.json'), 'utf8'));
const g3Questions = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'questions_grade3.json'), 'utf8'));
const gradeQuestionsCache = { 1: g1Questions, 2: g2Questions, 3: g3Questions };
const CRAFT_RECIPES_FILE = path.join(DATA_DIR, 'craft_recipes.json');
let craftRecipesCache = { mtimeMs: -1, checkedAt: 0, data: null };
const craftRecipes = loadCraftRecipesSafe([]);
const schoolFloors = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'school_floors.json'), 'utf8'));

function loadCraftRecipesSafe(fallback = null) {
  try {
    const now = Date.now();
    if (craftRecipesCache.data && (now - craftRecipesCache.checkedAt) < 5000) {
      return craftRecipesCache.data;
    }
    const st = fs.statSync(CRAFT_RECIPES_FILE);
    craftRecipesCache.checkedAt = now;
    if (craftRecipesCache.data && craftRecipesCache.mtimeMs === st.mtimeMs) {
      return craftRecipesCache.data;
    }
    const raw = fs.readFileSync(CRAFT_RECIPES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      craftRecipesCache = { mtimeMs: st.mtimeMs, checkedAt: now, data: parsed };
      return parsed;
    }
    return fallback;
  } catch (e) {
    console.error('[Craft Recipes Load Error]', e.message);
    return craftRecipesCache.data || fallback;
  }
}

// Grade Question Pool (No cumulative mixing across grades, served from memory cache)
function getQuestionsForGrade(grade) {
  const g = [1, 2, 3].includes(grade) ? grade : 1;
  const list = gradeQuestionsCache[g];
  if (!Array.isArray(list) || list.length === 0) {
    return Array.isArray(gradeQuestionsCache[1]) ? gradeQuestionsCache[1] : [];
  }
  return list;
}

// REST APIs
app.get('/api/floors', (req, res) => {
  res.json(schoolFloors);
});

app.get('/api/quiz', (req, res) => {
  const grade = parseInt(req.query.grade) || 1;
  const questions = getQuestionsForGrade(grade);
  res.json(questions);
});

app.get('/api/craft-recipes', (req, res) => {
  const grade = parseInt(req.query.grade) || 1;
  const latestRecipes = loadCraftRecipesSafe(craftRecipes) || [];
  const filtered = latestRecipes.filter(r => r.gradeLevel <= grade);
  res.json(filtered);
});

// Teacher Authentication API
app.post('/api/teacher-auth', (req, res) => {
  const ipKey = `teacher_auth:${req.ip || 'unknown'}`;
  if (!checkRateLimit(ipKey, 25, 5 * 60 * 1000)) {
    return res.status(429).json({ success: false, error: '⏳ 로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
  }
  const body = parseJsonBody(req.body);
  const entered = String(body.password || '').trim();
  if (!safeTimingEqual(entered, TEACHER_PASSWORD)) {
    return res.status(401).json({ success: false, error: '🔒 교사 인증 암호가 일치하지 않습니다.' });
  }
  const token = issueTeacherToken();
  return res.json({ success: true, token });
});

// Teacher Question Addition / Update API
app.post('/api/admin/questions', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const grade = parseInt(body.grade, 10);
  const questionData = body.questionData;
  if (![1, 2, 3].includes(grade) || !questionData || typeof questionData !== 'object' || Array.isArray(questionData)) {
    return res.status(400).json({ error: 'Invalid data' });
  }

  try {
    const targetFile = `questions_grade${grade}.json`;
    const targetPath = path.join(DATA_DIR, targetFile);
    const questions = JSON.parse(fs.readFileSync(targetPath, 'utf8'));

    questionData.id = `q_custom_${Date.now()}`;
    questions.push(questionData);

    writeJsonAtomicSync(targetPath, questions);
    gradeQuestionsCache[grade] = questions;
    return res.json({ success: true, question: questionData });
  } catch (err) {
    console.error('[Admin Question Save Error]', err);
    return res.status(500).json({ error: '문항 저장에 실패했습니다.' });
  }
});

// ========================================================
// PERSISTENT STUDENT PROGRESS STORAGE (2-Month Curriculum)
// ========================================================
const PROGRESS_FILE = path.join(DATA_DIR, 'students_progress.json');
const DELETED_FILE = path.join(DATA_DIR, 'deleted_students.json');
const PLANT_FILE = path.join(DATA_DIR, 'plant_progress.json');
const SERVER_STATE_FILE = path.join(DATA_DIR, 'server_state.json');
const LOGIN_NOTICE_FILE = path.join(DATA_DIR, 'login_notice.json');
const ROSTER_FILE = path.join(DATA_DIR, 'student_roster.json');
const SHEETS_CONFIG_FILE = path.join(DATA_DIR, 'google_sheets_config.json');
const DAILY_CHAMPIONS_FILE = path.join(DATA_DIR, 'daily_chat_champions.json');
const DEFAULT_SPREADSHEET_ID = '1r-fa5wMoNLPLQX3j3dfo75UEzOkPPApaUD46yOtCwk4';

function writeJsonAtomicSync(filePath, dataObj, compact = false) {
  const payload = compact
    ? JSON.stringify(dataObj !== undefined ? dataObj : {})
    : JSON.stringify(dataObj !== undefined ? dataObj : {}, null, 2);
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, payload, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

let googleSheetsConfig = {
  spreadsheetId: DEFAULT_SPREADSHEET_ID,
  sheetName: '학생계정',
  webAppUrl: '',
  syncSecret: '',
  syncPinOnLogin: true,
  autoPushChanges: true,
  lastSyncAt: 0,
  lastSyncMessage: ''
};

if (fs.existsSync(SHEETS_CONFIG_FILE)) {
  try {
    const parsedCfg = JSON.parse(fs.readFileSync(SHEETS_CONFIG_FILE, 'utf8'));
    if (parsedCfg && typeof parsedCfg === 'object') {
      googleSheetsConfig = { ...googleSheetsConfig, ...parsedCfg };
    }
  } catch (e) {
    console.error('[Google Sheets Config Load Error]', e);
  }
} else {
  try {
    writeJsonAtomicSync(SHEETS_CONFIG_FILE, googleSheetsConfig);
  } catch (e) {}
}

function saveGoogleSheetsConfig() {
  try {
    writeJsonAtomicSync(SHEETS_CONFIG_FILE, googleSheetsConfig);
  } catch (e) {
    console.error('[Google Sheets Config Save Error]', e);
  }
}

function isGoogleSheetsReady() {
  if (LOCAL_TEACHER_ONLY) return false;
  return !!(googleSheetsConfig.webAppUrl && /^https?:\/\//i.test(String(googleSheetsConfig.webAppUrl).trim()));
}

function formatSheetTimestamp(ts) {
  if (!ts) return '';
  try {
    return new Date(Number(ts)).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', hour12: false });
  } catch (e) {
    return '';
  }
}

const SHEET_SNAPSHOT_EXCLUDED_KEYS = new Set([
  'pinHash',
  'pinSalt',
  'pinPlain',
  'studentAuthToken'
]);

function extractProgressSnapshotFromRecord(rec = {}) {
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return '';
  const snap = {};
  for (const [k, v] of Object.entries(rec)) {
    if (SHEET_SNAPSHOT_EXCLUDED_KEYS.has(k) || k.startsWith('_') || v === undefined) continue;
    snap[k] = v;
  }
  try {
    const json = JSON.stringify(snap);
    return json.length <= 49000 ? json : '';
  } catch (e) {
    return '';
  }
}

function parseProgressSnapshotJson(rawJson) {
  if (!rawJson || typeof rawJson !== 'string') return null;
  const trimmed = rawJson.trim();
  if (!trimmed || trimmed[0] !== '{') return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    for (const badKey of SHEET_SNAPSHOT_EXCLUDED_KEYS) {
      delete parsed[badKey];
    }
    delete parsed.studentId;
    return parsed;
  } catch (e) {
    return null;
  }
}

function hasSubstantialRpgProgress(rec = {}) {
  if (!rec || typeof rec !== 'object') return false;
  if (Array.isArray(rec.inventory) && rec.inventory.length > 0) return true;
  if ((Number(rec.exp) || 0) > 0) return true;
  if ((Number(rec.level) || 1) > 1) return true;
  if (rec.hasClearedFirstBoss || rec.hasClearedDragonRaid || rec.hasClearedCerberusRaid || rec.hasClearedFinalGodRaid || rec.hasClearedMemorialMidBoss || rec.hasClearedClass704 || rec.hasCafeteriaKey || rec.hasHistoryHallUnlocked) return true;
  if (rec.quests && typeof rec.quests === 'object' && Object.keys(rec.quests).length > 0) return true;
  if (rec.equipment && typeof rec.equipment === 'object' && Object.values(rec.equipment).some(v => v && v.item)) return true;
  return false;
}

function mergeSnapshotIntoExistingRecord(rec, snap, opts = {}) {
  if (!rec || !snap) return false;
  const forceFromSheet = !!(opts && opts.forceFromSheet);
  if (!forceFromSheet && ((rec.uphillRollbackV464Done && !snap.uphillRollbackV464Done) || (rec.golemRollbackV451Done && !snap.golemRollbackV451Done))) {
    return false;
  }
  const localTs = Number(rec.updatedAt) || 0;
  const snapTs = Number(snap.updatedAt) || 0;
  const localLv = Number(rec.level) || 1;
  const snapLv = Number(snap.level) || 1;
  const shouldRestore =
    forceFromSheet ||
    (!hasSubstantialRpgProgress(rec) && hasSubstantialRpgProgress(snap)) ||
    (snapLv > localLv) ||
    (snapTs > 0 && snapTs > localTs);
  if (!shouldRestore) return false;

  const preservedAuth = {
    ...(rec.pinHash ? { pinHash: rec.pinHash } : {}),
    ...(rec.pinSalt ? { pinSalt: rec.pinSalt } : {}),
    ...(rec.pinPlain ? { pinPlain: rec.pinPlain } : {}),
    ...(rec.authProvider ? { authProvider: rec.authProvider } : {})
  };
  Object.assign(rec, snap, preservedAuth);
  return true;
}

function buildSheetRowFromRecord(studentId, rec = {}, opts = {}) {
  const plainPin = /^\d{4}$/.test(String(rec.pinPlain || '').trim())
    ? String(rec.pinPlain).trim()
    : '';
  return {
    studentId: String(studentId || '').trim(),
    name: String(rec.name || '').trim(),
    email: String(rec.email || '').trim().toLowerCase(),
    pin: plainPin,
    clearPin: !!opts.clearPin,
    level: Math.max(1, Number(rec.level) || 1),
    gold: Math.max(-999999, Number(rec.gold) || 0),
    registeredAt: formatSheetTimestamp(rec.registeredAt),
    updatedAt: formatSheetTimestamp(rec.updatedAt || Date.now()),
    progressJson: extractProgressSnapshotFromRecord(rec)
  };
}

let _cachedSystemCaBundle = null;
function getCombinedSystemCaCertificates() {
  if (_cachedSystemCaBundle) return _cachedSystemCaBundle;
  try {
    if (typeof tls.getCACertificates === 'function') {
      const merged = new Set([
        ...tls.getCACertificates('default'),
        ...tls.getCACertificates('system')
      ]);
      _cachedSystemCaBundle = Array.from(merged);
      return _cachedSystemCaBundle;
    }
  } catch (e) {}
  _cachedSystemCaBundle = [...tls.rootCertificates];
  return _cachedSystemCaBundle;
}

const ALLOWED_SHEETS_HOSTS = new Set(['script.google.com', 'script.googleusercontent.com']);
const MAX_HTTP_RESPONSE_BYTES = 5 * 1024 * 1024;

function isAllowedSheetsUrl(parsedUrl) {
  return !!(
    parsedUrl &&
    parsedUrl.protocol === 'https:' &&
    ALLOWED_SHEETS_HOSTS.has(String(parsedUrl.hostname || '').toLowerCase())
  );
}

function requestHttpWithRedirects(targetUrl, method = 'POST', bodyStr = '', timeoutMs = 6000, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch (e) {
      return reject(new Error('올바르지 않은 URL입니다.'));
    }
    if (!isAllowedSheetsUrl(parsedUrl)) {
      return reject(new Error('허용되지 않은 외부 URL입니다. (https://script.google.com 전용)'));
    }
    const reqOpts = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || 443,
      path: `${parsedUrl.pathname}${parsedUrl.search}`,
      method,
      headers: (method === 'POST' || method === 'PUT')
        ? {
            'Content-Type': 'text/plain;charset=utf-8',
            'Content-Length': Buffer.byteLength(bodyStr || '')
          }
        : {},
      timeout: timeoutMs,
      ca: getCombinedSystemCaCertificates()
    };
    const req = https.request(reqOpts, (res) => {
      const code = res.statusCode || 0;
      if ([301, 302, 303, 307, 308].includes(code) && res.headers.location && redirectsLeft > 0) {
        res.resume();
        let nextUrlObj;
        try {
          nextUrlObj = new URL(res.headers.location, targetUrl);
        } catch (err) {
          return reject(new Error('올바르지 않은 리다이렉트 URL입니다.'));
        }
        if (!isAllowedSheetsUrl(nextUrlObj)) {
          return reject(new Error('허용되지 않은 리다이렉트 대상입니다.'));
        }
        const sameOrigin = nextUrlObj.origin === parsedUrl.origin;
        const nextMethod = ((code === 307 || code === 308) && sameOrigin) ? method : 'GET';
        const nextBody = (nextMethod === 'GET') ? '' : bodyStr;
        return requestHttpWithRedirects(nextUrlObj.toString(), nextMethod, nextBody, timeoutMs, redirectsLeft - 1)
          .then(resolve, reject);
      }
      let bytes = 0;
      const chunks = [];
      res.on('data', chunk => {
        bytes += chunk.length;
        if (bytes > MAX_HTTP_RESPONSE_BYTES) {
          req.destroy(new Error('외부 응답 크기가 5MB 제한을 초과했습니다.'));
          return;
        }
        chunks.push(chunk);
      });
      res.on('end', () => resolve({ status: code, text: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('timeout', () => {
      req.destroy(new Error(`요청 시간 초과 (${timeoutMs}ms)`));
    });
    req.on('error', reject);
    if (bodyStr && (method === 'POST' || method === 'PUT')) {
      req.write(bodyStr);
    }
    req.end();
  });
}

async function callGoogleAppsScript(payload = {}, timeoutMs = 8000) {
  if (!isGoogleSheetsReady()) {
    throw new Error('구글 Apps Script 웹 앱 URL이 설정되어 있지 않습니다.');
  }
  const bodyObj = {
    ...payload,
    secret: googleSheetsConfig.syncSecret || ''
  };
  const { status, text } = await requestHttpWithRedirects(
    String(googleSheetsConfig.webAppUrl).trim(),
    'POST',
    JSON.stringify(bodyObj),
    timeoutMs
  );
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    if (text.includes('<!DOCTYPE') || text.includes('accounts.google.com')) {
      throw new Error('구글 로그인 화면이 반환되었습니다. Apps Script [배포 -> 웹 앱]에서 액세스 권한을 "모든 사용자"로 설정하고 /exec 주소를 입력해 주세요.');
    }
    throw new Error(`Apps Script 응답 파싱 실패 (HTTP ${status})`);
  }
  if (status < 200 || status >= 300 || !parsed || !parsed.success) {
    throw new Error((parsed && parsed.error) || `Apps Script 요청 실패 (HTTP ${status})`);
  }
  return parsed;
}

let startupSheetHydrated = !isGoogleSheetsReady();
let startupSheetSyncPromise = null;

async function ensureStartupSheetHydrated() {
  if (!isGoogleSheetsReady() || suppressAutoSheetHydrate) {
    startupSheetHydrated = true;
    return true;
  }
  if (startupSheetHydrated) return true;
  if (startupSheetSyncPromise) return startupSheetSyncPromise;

  startupSheetSyncPromise = (async () => {
    const maxAttempts = 4;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await syncAllFromGoogleSheet({ quiet: false, timeoutMs: 25000 });
        startupSheetHydrated = true;
        if (typeof grantRetroactiveCareerBronzeHeartBatch === 'function') {
          grantRetroactiveCareerBronzeHeartBatch();
        }
        if (typeof applyGolemAbuseRollbackV442Batch === 'function') {
          applyGolemAbuseRollbackV442Batch();
        }
        if (typeof applyUphillAbuseRollbackV464Batch === 'function') {
          applyUphillAbuseRollbackV464Batch();
        }
        if (typeof enforceEquipmentLevelRequirementsBatch === 'function') {
          enforceEquipmentLevelRequirementsBatch();
        }
        if (typeof refreshDailyChatChampions === 'function') {
          refreshDailyChatChampions(false);
        }
        return true;
      } catch (err) {
        console.warn(`[Google Sheets Startup Sync Attempt ${attempt}/${maxAttempts} Failed]`, err && err.message ? err.message : err);
        if (attempt < maxAttempts) {
          await new Promise(r => setTimeout(r, 1500));
        }
      }
    }
    return false;
  })().finally(() => {
    startupSheetSyncPromise = null;
  });

  return startupSheetSyncPromise;
}

function grantRetroactiveCareerBronzeHeartBatch() {
  if (LOCAL_TEACHER_ONLY) return { grantedCount: 0, names: [] };
  const all = getStudentsProgress() || {};
  const grantedNames = [];
  let changed = false;

  for (const [sid, rec] of Object.entries(all)) {
    if (!rec || typeof rec !== 'object') continue;
    if (rec.isTeacher || sid === '교사') continue;
    const careerQuest = rec.quests && rec.quests['quest_kwimjinsyong_career'];
    if (!careerQuest || careerQuest.status !== 'done') continue;
    if (rec.retroGrantedCareerBronzeHeart) continue;

    rec.inventory = Array.isArray(rec.inventory) ? rec.inventory : [];
    addServerInventoryItem(rec.inventory, 'item_bronze_heart', '청동 드래곤의 심장', 1, '❤️‍🔥', {
      type: 'material',
      effect: '청동 드래곤 전리품 · 3티어 청동 장비 필수 재료'
    });
    rec.retroGrantedCareerBronzeHeart = true;
    rec.updatedAt = Date.now();
    grantedNames.push(`${rec.name || sid}(${sid})`);
    changed = true;
    if (typeof scheduleSheetStudentSync === 'function') {
      scheduleSheetStudentSync(sid);
    }
  }

  if (changed) {
    saveStudentsProgress(all, true);
    console.log(`[RetroGrant] Granted ❤️‍🔥 청동 드래곤의 심장 x1 to ${grantedNames.length} students who completed quest_kwimjinsyong_career: ${grantedNames.join(', ')}`);
  } else {
    console.log('[RetroGrant] No pending students for quest_kwimjinsyong_career Bronze Heart grant.');
  }
  return { grantedCount: grantedNames.length, names: grantedNames };
}

const GOLEM_ROLLBACK_V442_IDS = [
  '10417', '10407', '10315', '10418', '10210',
  '10619', '10321', '10206', '10403', '10609',
  '10612', '10616', '10421', '10113', '10317',
  '10316', '10204', '10614', '10505', '10605',
  '10318', '10306', '10617', '10309', '10213'
];

function applyGolemAbuseRollbackV442Batch() {
  if (LOCAL_TEACHER_ONLY) return { rolledBackCount: 0, details: [] };
  const all = getStudentsProgress() || {};
  const details = [];
  let changed = false;

  for (const sid of GOLEM_ROLLBACK_V442_IDS) {
    const rec = all[sid];
    if (!rec || typeof rec !== 'object') continue;
    if (rec.isTeacher || sid === '교사') continue;
    if (rec.golemRollbackV451Done === true) continue;

    rec.inventory = Array.isArray(rec.inventory) ? rec.inventory : [];
    let totalLeather = 0;
    let firstLeatherItem = null;
    for (const it of rec.inventory) {
      if (it && it.item === 'item_boss_leather') {
        const rawCount = (it.count !== undefined && it.count !== null) ? it.count : it.qty;
        totalLeather += Math.max(0, Math.floor(Number(rawCount) || 0));
        if (!firstLeatherItem) firstLeatherItem = it;
      }
    }

    const beforeLv = Math.max(1, Math.min(SERVER_MAX_LEVEL, Math.floor(Number(rec.level) || 1)));
    const beforeExp = Math.max(0, Math.floor(Number(rec.exp) || 0));
    const beforeGold = Math.max(0, Math.floor(Number(rec.gold) || 0));
    const excess = Math.max(0, totalLeather - 4);

    let afterLv = beforeLv;
    let afterGold = beforeGold;
    let afterLeather = totalLeather;

    if (excess > 0) {
      const excessClears = Math.max(1, Math.round(excess / 1.5));
      const expToDeduct = excessClears * 200;
      const goldToDeduct = excessClears * 100;

      const totalExp = 50 * beforeLv * (beforeLv - 1) + beforeExp;
      const nextTotalExp = Math.max(0, totalExp - expToDeduct);

      let newLevel = 1;
      let remExp = nextTotalExp;
      while (newLevel < SERVER_MAX_LEVEL && remExp >= newLevel * 100) {
        remExp -= newLevel * 100;
        newLevel++;
      }

      rec.level = newLevel;
      rec.exp = remExp;
      rec.gold = Math.max(0, beforeGold - goldToDeduct);

      const nextInv = rec.inventory.filter(it => !it || it.item !== 'item_boss_leather');
      const baseLeather = firstLeatherItem ? { ...firstLeatherItem } : {
        item: 'item_boss_leather',
        name: '질긴 보스의 가죽',
        icon: '🥋',
        meta: { type: 'material', effect: '가죽 골렘 전리품 · 2티어 가죽 장비 필수 재료' }
      };
      delete baseLeather.qty;
      nextInv.push({ ...baseLeather, item: 'item_boss_leather', count: 4 });
      rec.inventory = nextInv;

      afterLv = newLevel;
      afterGold = rec.gold;
      afterLeather = 4;
    }

    const hadV442 = !!rec.golemRollbackV442Done;
    rec.golemRollbackV442Done = true;
    rec.golemRollbackV451Done = true;
    if (!hadV442) {
      rec.abuseWarningV442Pending = true;
    }
    rec.updatedAt = Math.max(Date.now(), (Number(rec.updatedAt) || 0) + 1000);
    changed = true;
    details.push(`${rec.name || sid}(${sid}): Lv.${beforeLv}->Lv.${afterLv}, ${beforeGold}G->${afterGold}G, 가죽 ${totalLeather}->${afterLeather}`);
  }

  if (changed) {
    saveStudentsProgress(all, true);
    console.log(`[GolemRollbackV451] Rolled back ${details.length} students:\n  - ${details.join('\n  - ')}`);
    if (typeof pushAllStudentsToGoogleSheet === 'function' && isGoogleSheetsReady()) {
      pushAllStudentsToGoogleSheet({ reason: 'V451 가죽 골렘 롤백 일괄 시트 반영', timeoutMs: 25000 }).catch((e) => {
        console.warn('[GolemRollbackV451] Batch sheet push warning:', e && e.message ? e.message : e);
      });
    }
  } else {
    console.log('[GolemRollbackV451] No pending students for V451 rollback.');
  }
  return { rolledBackCount: details.length, details };
}

const UPHILL_ROLLBACK_V464_TARGETS = {
  '10321': { level: 12, exp: 347, gold: 1650 },
  '10316': { level: 12, exp: 1031, gold: 2245 },
  '10311': { level: 10, exp: 515, gold: 1419 }
};

function applyUphillAbuseRollbackV464Batch() {
  if (LOCAL_TEACHER_ONLY) return { rolledBackCount: 0, details: [] };
  const all = getStudentsProgress() || {};
  const details = [];
  let changed = false;

  for (const [sid, target] of Object.entries(UPHILL_ROLLBACK_V464_TARGETS)) {
    const rec = all[sid];
    if (!rec || typeof rec !== 'object') continue;
    if (rec.isTeacher || sid === '교사') continue;
    if (rec.uphillRollbackV464Done === true) continue;

    const beforeLv = Math.max(1, Math.min(SERVER_MAX_LEVEL, Math.floor(Number(rec.level) || 1)));
    const beforeExp = Math.max(0, Math.floor(Number(rec.exp) || 0));
    const beforeGold = Math.max(0, Math.floor(Number(rec.gold) || 0));

    rec.level = target.level;
    rec.exp = target.exp;
    rec.gold = target.gold;
    rec.uphillRollbackV464Done = true;
    rec.abuseWarningV442Pending = true;
    rec.updatedAt = Math.max(Date.now(), (Number(rec.updatedAt) || 0) + 1000);
    changed = true;
    details.push(`${rec.name || sid}(${sid}): Lv.${beforeLv}(${beforeExp})->Lv.${rec.level}(${rec.exp}), ${beforeGold}G->${rec.gold}G`);
  }

  if (changed) {
    saveStudentsProgress(all, true);
    console.log(`[UphillRollbackV464] Rolled back ${details.length} students:\n  - ${details.join('\n  - ')}`);
    if (typeof pushAllStudentsToGoogleSheet === 'function' && isGoogleSheetsReady()) {
      pushAllStudentsToGoogleSheet({ reason: 'V464 등교 대작전 롤백 일괄 시트 반영', timeoutMs: 25000 }).catch((e) => {
        console.warn('[UphillRollbackV464] Batch sheet push warning:', e && e.message ? e.message : e);
      });
    }
  } else {
    console.log('[UphillRollbackV464] No pending students for V464 rollback.');
  }
  return { rolledBackCount: details.length, details };
}

function enforceEquipmentLevelRequirementsBatch() {
  if (LOCAL_TEACHER_ONLY) return { updatedCount: 0, details: [] };
  const all = getStudentsProgress() || {};
  const details = [];
  let changed = false;

  for (const [sid, rec] of Object.entries(all)) {
    if (!rec || typeof rec !== 'object') continue;
    if (rec.isTeacher || sid === '교사') continue;
    if (!rec.equipment || typeof rec.equipment !== 'object') continue;

    const pLevel = Math.max(1, Math.floor(Number(rec.level) || 1));
    const removedHere = [];
    for (const slotKey of CANONICAL_EQUIP_SLOTS) {
      const eq = rec.equipment[slotKey];
      if (!eq || !eq.item) continue;
      const canonItem = ALL_GAME_ITEMS[eq.item];
      const reqLv = (canonItem && canonItem.meta && canonItem.meta.requiredLevel) || eq.requiredLevel || (eq.meta && eq.meta.requiredLevel) || 0;
      if (reqLv > 0 && pLevel < reqLv) {
        rec.inventory = Array.isArray(rec.inventory) ? rec.inventory : [];
        if (!rec.inventory.some(it => it && it.item === eq.item)) {
          addServerInventoryItem(
            rec.inventory,
            eq.item,
            (canonItem && canonItem.name) || eq.name || eq.item,
            1,
            (canonItem && canonItem.icon) || eq.icon || '💍',
            (canonItem && canonItem.meta) || {}
          );
        }
        rec.equipment[slotKey] = null;
        removedHere.push(`${(canonItem && canonItem.name) || eq.name || eq.item}(Lv.${reqLv}+)`);
        changed = true;
      }
    }
    if (removedHere.length > 0) {
      rec.updatedAt = Date.now();
      details.push(`${rec.name || sid}(Lv.${pLevel}): ${removedHere.join(', ')}`);
      if (typeof scheduleSheetStudentSync === 'function') {
        scheduleSheetStudentSync(sid);
      }
    }
  }

  if (changed) {
    saveStudentsProgress(all, true);
    console.log(`[EquipLvEnforce] Unequipped level-locked gear for ${details.length} students: ${details.join(' | ')}`);
  }
  return { updatedCount: details.length, details };
}

async function pullSingleStudentFromSheet(studentId) {
  if (!isGoogleSheetsReady()) return { ok: true, found: false, row: null };
  try {
    const res = await callGoogleAppsScript({ action: 'getOne', studentId }, 15000);
    if (res && res.found && res.row) {
      return { ok: true, found: true, row: res.row };
    }
    return { ok: true, found: false, row: null };
  } catch (e) {
    console.warn('[Sheets Pull One Warning]', studentId, e.message);
    return { ok: false, found: false, row: null, error: e.message };
  }
}

function clearPendingSheetSync(studentId) {
  if (pendingSheetSyncTimers.has(studentId)) {
    clearTimeout(pendingSheetSyncTimers.get(studentId));
    pendingSheetSyncTimers.delete(studentId);
  }
  pendingSheetSyncOpts.delete(studentId);
}

function clearAllPendingSheetSyncs() {
  for (const [, t] of pendingSheetSyncTimers.entries()) {
    try { clearTimeout(t); } catch (_) {}
  }
  pendingSheetSyncTimers.clear();
  pendingSheetSyncOpts.clear();
}

async function pushSingleStudentToSheet(studentId, opts = {}) {
  clearPendingSheetSync(studentId);
  if (!isGoogleSheetsReady()) return false;
  const all = getStudentsProgress() || {};
  const rec = all[studentId];
  if (!rec) return false;
  try {
    await callGoogleAppsScript({
      action: 'upsertOne',
      row: buildSheetRowFromRecord(studentId, rec, opts)
    }, 12000);
    googleSheetsConfig.lastSyncAt = Date.now();
    googleSheetsConfig.lastSyncMessage = `[자동 반영] ${studentId} 동기화 완료`;
    saveGoogleSheetsConfig();
    return true;
  } catch (e) {
    console.warn('[Sheets Push One Warning]', studentId, e.message);
    googleSheetsConfig.lastSyncMessage = `[자동 반영 실패] ${e.message}`;
    return false;
  }
}

const pendingSheetSyncTimers = new Map();
const pendingSheetSyncOpts = new Map();
function scheduleSheetStudentSync(studentId, opts = {}) {
  if (!isGoogleSheetsReady() || !googleSheetsConfig.autoPushChanges || !studentId || studentId === '교사') return;
  const mergedOpts = { ...(pendingSheetSyncOpts.get(studentId) || {}), ...(opts || {}) };
  pendingSheetSyncOpts.set(studentId, mergedOpts);
  if (pendingSheetSyncTimers.has(studentId)) {
    clearTimeout(pendingSheetSyncTimers.get(studentId));
  }
  const t = setTimeout(() => {
    pendingSheetSyncTimers.delete(studentId);
    const finalOpts = pendingSheetSyncOpts.get(studentId) || {};
    pendingSheetSyncOpts.delete(studentId);
    pushSingleStudentToSheet(studentId, finalOpts).catch(() => {});
  }, 1500);
  pendingSheetSyncTimers.set(studentId, t);
}

function buildCustomizedAppsScriptCode() {
  const templatePath = path.join(__dirname, 'google_apps_script', '학생계정_연동_Code.gs');
  let raw = '';
  try {
    raw = fs.readFileSync(templatePath, 'utf8');
  } catch (e) {
    return '// 템플릿 파일을 찾을 수 없습니다.';
  }
  const sid = String(googleSheetsConfig.spreadsheetId || DEFAULT_SPREADSHEET_ID).trim();
  const sName = String(googleSheetsConfig.sheetName || '학생계정').trim() || '학생계정';
  const secret = String(googleSheetsConfig.syncSecret || '').trim();
  return raw
    .replace(/const SPREADSHEET_ID = '[^']*';/, `const SPREADSHEET_ID = '${sid.replace(/'/g, "\\'")}';`)
    .replace(/const SHEET_NAME = '[^']*';/, `const SHEET_NAME = '${sName.replace(/'/g, "\\'")}';`)
    .replace(/const SYNC_SECRET = '[^']*';/, `const SYNC_SECRET = '${secret.replace(/'/g, "\\'")}';`);
}

// 🔒 Teacher Server Gate & Auth Mode State (Persistent)
let serverGateState = {
  isOpen: process.env.DEFAULT_SERVER_OPEN === 'true',
  closedMessage: "지금은 서버 점검 및 수업 준비 중입니다.\n선생님께서 서버를 개방하실 때까지 잠시 대기해주세요!",
  allowEmergencyStudentLogin: false,
  requireRosterWhitelist: false,
  updatedAt: Date.now(),
  updatedBy: "교사"
};

if (fs.existsSync(SERVER_STATE_FILE)) {
  try {
    const sData = JSON.parse(fs.readFileSync(SERVER_STATE_FILE, 'utf8'));
    if (typeof sData.isOpen === 'boolean') serverGateState.isOpen = sData.isOpen;
    if (sData.closedMessage) serverGateState.closedMessage = sData.closedMessage;
    if (typeof sData.allowEmergencyStudentLogin === 'boolean') {
      serverGateState.allowEmergencyStudentLogin = sData.allowEmergencyStudentLogin;
    }
    if (typeof sData.requireRosterWhitelist === 'boolean') {
      serverGateState.requireRosterWhitelist = sData.requireRosterWhitelist;
    }
    if (sData.updatedAt) serverGateState.updatedAt = sData.updatedAt;
    if (sData.updatedBy) serverGateState.updatedBy = sData.updatedBy;
  } catch (e) {
    console.error('[Server State Load Error]', e);
  }
}

// 📢 Pre-Login Notice State (Persistent · Teacher Editable)
const ALLOWED_LOGIN_NOTICE_BADGES = ['📢 공지사항', '🎉 이벤트', '🔧 점검 안내'];
let loginNoticeState = {
  enabled: true,
  badge: '📢 공지사항',
  title: '🏫 숭실중학교 영어 RPG에 오신 것을 환영합니다!',
  body: '안녕하세요, 숭실중학교 학생 여러분! 😊\n\n• 숭실 캠퍼스 곳곳을 탐험하며 1학년 영어 교과 어휘·문장·듣기를 재미있게 복습해 보세요.\n• 학번(5자리), 이름, 학교 이메일(@senedu.kr), 4자리 개인 PIN으로 로그인하면 학습 기록이 자동 저장됩니다.\n• 오늘도 즐겁고 알찬 영어 모험을 시작해 볼까요?',
  maintTime: '16:00 ~ 16:30',
  version: 1,
  updatedAt: Date.now(),
  updatedBy: '교사'
};

if (fs.existsSync(LOGIN_NOTICE_FILE)) {
  try {
    const nData = JSON.parse(fs.readFileSync(LOGIN_NOTICE_FILE, 'utf8'));
    if (nData && typeof nData === 'object') {
      if (typeof nData.enabled === 'boolean') loginNoticeState.enabled = nData.enabled;
      if (ALLOWED_LOGIN_NOTICE_BADGES.includes(nData.badge)) loginNoticeState.badge = nData.badge;
      if (typeof nData.title === 'string' && nData.title.trim()) loginNoticeState.title = nData.title.trim().slice(0, 120);
      if (typeof nData.body === 'string' && nData.body.trim()) loginNoticeState.body = nData.body.trim().slice(0, 2000);
      if (typeof nData.maintTime === 'string' && nData.maintTime.trim()) loginNoticeState.maintTime = nData.maintTime.trim().slice(0, 80);
      if (Number.isFinite(Number(nData.version)) && Number(nData.version) >= 1) {
        loginNoticeState.version = Math.floor(Number(nData.version));
      }
      if (nData.updatedAt) loginNoticeState.updatedAt = nData.updatedAt;
      if (typeof nData.updatedBy === 'string' && nData.updatedBy) loginNoticeState.updatedBy = nData.updatedBy;
    }
  } catch (e) {
    console.error('[Login Notice Load Error]', e);
  }
}

function getPublicLoginNoticePayload() {
  return {
    enabled: !!loginNoticeState.enabled,
    badge: ALLOWED_LOGIN_NOTICE_BADGES.includes(loginNoticeState.badge) ? loginNoticeState.badge : '📢 공지사항',
    title: loginNoticeState.title || '',
    body: loginNoticeState.body || '',
    maintTime: loginNoticeState.maintTime || '16:00 ~ 16:30',
    version: Math.max(1, Math.floor(Number(loginNoticeState.version) || 1)),
    updatedAt: loginNoticeState.updatedAt || Date.now(),
    updatedBy: loginNoticeState.updatedBy || '교사'
  };
}

function saveLoginNoticeState() {
  try {
    writeJsonAtomicSync(LOGIN_NOTICE_FILE, loginNoticeState);
  } catch (e) {
    console.error('[Login Notice Save Error]', e);
  }
}

function getStudentRoster() {
  try {
    if (fs.existsSync(ROSTER_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ROSTER_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('[Roster Load Error]', e);
  }
  return {};
}

function saveStudentRoster(rosterMap) {
  try {
    writeJsonAtomicSync(ROSTER_FILE, rosterMap || {});
  } catch (e) {
    console.error('[Roster Save Error]', e);
  }
}

function getPublicServerGatePayload() {
  if (LOCAL_TEACHER_ONLY) {
    return {
      isOpen: false,
      localTeacherOnly: true,
      closedMessage: LOCAL_TEACHER_ONLY_MSG,
      allowEmergencyStudentLogin: false,
      requireRosterWhitelist: false,
      allowedEmailDomain: ALLOWED_EMAIL_DOMAIN,
      updatedAt: serverGateState.updatedAt,
      updatedBy: serverGateState.updatedBy
    };
  }
  return {
    isOpen: serverGateState.isOpen,
    localTeacherOnly: false,
    closedMessage: serverGateState.closedMessage,
    allowEmergencyStudentLogin: !!serverGateState.allowEmergencyStudentLogin,
    requireRosterWhitelist: !!serverGateState.requireRosterWhitelist,
    allowedEmailDomain: ALLOWED_EMAIL_DOMAIN,
    updatedAt: serverGateState.updatedAt,
    updatedBy: serverGateState.updatedBy
  };
}

function saveServerGateState() {
  try {
    writeJsonAtomicSync(SERVER_STATE_FILE, serverGateState);
  } catch (e) {
    console.error('[Server State Save Error]', e);
  }
}

async function pushAllStudentsToGoogleSheet({ reason = '전체 시트 반영', timeoutMs = 25000 } = {}) {
  if (!isGoogleSheetsReady()) {
    return { skipped: true, reason: '시트 미연동' };
  }
  if (!startupSheetHydrated) {
    return { skipped: true, reason: '초기 시트 동기화 미완료로 덮어쓰기 방지' };
  }
  flushProgressOnExit();
  // 개별 지연 타이머 정리 (전체 일괄 반영으로 통합)
  clearAllPendingSheetSyncs();

  const all = getStudentsProgress() || {};
  const rows = Object.keys(all)
    .filter(sid => sid && sid !== '교사')
    .sort((a, b) => String(a).localeCompare(String(b)))
    .map(sid => buildSheetRowFromRecord(sid, all[sid]));

  if (rows.length === 0) {
    return { skipped: true, pushedCount: 0, reason: '저장할 학생 데이터 없음 (빈 덮어쓰기 방지)' };
  }

  const result = await callGoogleAppsScript({ action: 'syncAll', rows }, timeoutMs);
  googleSheetsConfig.lastSyncAt = Date.now();
  googleSheetsConfig.lastSyncMessage = `[${reason}] 전체 ${rows.length}명 시트 반영 완료`;
  saveGoogleSheetsConfig();
  console.log(`[Google Sheets Push All] (${reason}) pushed=${rows.length}, updated=${result.updatedCount || 0}, appended=${result.appendedCount || 0}`);
  return {
    success: true,
    pushedCount: rows.length,
    updatedCount: result.updatedCount || 0,
    appendedCount: result.appendedCount || 0
  };
}

function scheduleSheetBackupOnServerClose(reason = '서버 닫기 자동 백업') {
  if (!isGoogleSheetsReady() || !startupSheetHydrated) return Promise.resolve({ skipped: true });
  return new Promise((resolve) => {
    // 접속 학생들의 force_save_and_exit 최종 저장이 서버에 도착할 수 있도록 1.8초 대기 후 일괄 백업
    setTimeout(async () => {
      try {
        const summary = await pushAllStudentsToGoogleSheet({ reason, timeoutMs: 25000 });
        resolve(summary);
      } catch (err) {
        console.warn(`[Google Sheets Close Backup Warning] (${reason})`, err && err.message ? err.message : err);
        googleSheetsConfig.lastSyncMessage = `[${reason} 실패] ${err && err.message ? err.message : '오류'}`;
        saveGoogleSheetsConfig();
        resolve({ success: false, error: err && err.message ? err.message : String(err) });
      }
    }, 1800);
  });
}

function applyServerGateStateChange(isOpen, message = '', updatedBy = '교사', opts = {}) {
  serverGateState.isOpen = !!isOpen;
  if (message && !opts.ephemeralMessage) serverGateState.closedMessage = message;
  serverGateState.updatedAt = Date.now();
  serverGateState.updatedBy = updatedBy || '교사';
  if (serverGateState.isOpen) {
    lastOccupiedAt = Date.now();
  }
  saveServerGateState();

  const publicPayload = getPublicServerGatePayload();
  if (opts.ephemeralMessage && message) {
    publicPayload.closedMessage = message;
  }
  io.emit('server_state_changed', publicPayload);

  if (!serverGateState.isOpen) {
    const studentIds = Object.keys(players).filter(id => !players[id].isTeacher);
    for (const sId of studentIds) {
      const p = players[sId];
      const studentSocket = io.sockets.sockets.get(sId);
      if (p) {
        const roomName = `server_${p.grade}_f${p.floor}_${p.room}`;
        io.to(roomName).emit('player_left', sId);
      }
      cleanupMiniGameStateForLeave(sId);
      if (studentSocket) {
        studentSocket.emit('force_save_and_exit', {
          message: '선생님께서 수업을 종료하여 서버를 닫았습니다.\n지금까지의 모든 진행 상황이 안전하게 저장되었습니다.'
        });
        setTimeout(() => { try { studentSocket.disconnect(true); } catch (_) {} }, 600);
      }
      delete players[sId];
    }
    broadcastBrawlQueue();
    broadcastAcidRainSeats();
    broadcastStudentList();
    if (!opts.skipAutoSheetBackup) {
      scheduleSheetBackupOnServerClose(opts.backupReason || '서버 닫기 자동 백업');
    }
  }

  const statusText = serverGateState.isOpen ? '🟢 서버 개방 (수업 시작)' : '🔴 서버 닫힘 (수업 종료)';
  const actorLabel = updatedBy && updatedBy !== '교사' ? updatedBy : '선생님';
  io.emit('teacher_action_alert', { message: `[알림] ${actorLabel}에 의해 ${statusText} 상태로 전환되었습니다.` });
  return publicPayload;
}

let plantWaterCount = 0;
let plantWaterUpdatedAt = 0;
if (fs.existsSync(PLANT_FILE)) {
  try {
    const pData = JSON.parse(fs.readFileSync(PLANT_FILE, 'utf8'));
    plantWaterCount = Math.max(0, Math.floor(Number(pData.waterCount) || 0));
    plantWaterUpdatedAt = Math.max(0, Number(pData.updatedAt) || 0);
  } catch (e) {}
}

let plantWaterTimer = null;
let plantWaterDirty = false;
let plantSheetBackupTimer = null;

function savePlantProgress(immediate = false) {
  if (immediate) {
    if (plantWaterTimer) {
      clearTimeout(plantWaterTimer);
      plantWaterTimer = null;
    }
    plantWaterDirty = false;
    try {
      fs.writeFileSync(PLANT_FILE, JSON.stringify({ waterCount: plantWaterCount, updatedAt: plantWaterUpdatedAt }, null, 2), 'utf8');
    } catch (e) {
      console.error('[Plant Progress Save Error]', e);
    }
    return;
  }
  plantWaterDirty = true;
  if (!plantWaterTimer) {
    plantWaterTimer = setTimeout(() => {
      plantWaterTimer = null;
      plantWaterDirty = false;
      const tmpPlant = PLANT_FILE + '.tmp';
      fs.writeFile(tmpPlant, JSON.stringify({ waterCount: plantWaterCount, updatedAt: plantWaterUpdatedAt }, null, 2), 'utf8', (e) => {
        if (e) {
          console.error('[Plant Progress Async Save Error]', e);
          return;
        }
        fs.rename(tmpPlant, PLANT_FILE, (re) => {
          if (re) console.error('[Plant Progress Rename Error]', re);
        });
      });
    }, 1500);
  }
}

function backupPlantWaterToSheetAnchor(count, opts = {}) {
  if (LOCAL_TEACHER_ONLY || !isGoogleSheetsReady()) return;
  const runBackup = () => {
    plantSheetBackupTimer = null;
    const all = getStudentsProgress() || {};
    const preferSid = opts && opts.preferStudentId ? String(opts.preferStudentId).trim() : '';
    let anchorSid = (preferSid && preferSid !== '교사' && hasOwn(all, preferSid) && all[preferSid] && !all[preferSid].isTeacher)
      ? preferSid
      : null;
    if (!anchorSid) {
      anchorSid = Object.keys(all).find(k => k && k !== '교사' && all[k] && !all[k].isTeacher);
    }
    if (!anchorSid || !all[anchorSid]) return;
    const safeCount = Math.max(0, Math.floor(Number(count) || 0));
    all[anchorSid].plantWaterBackup = {
      waterCount: safeCount,
      updatedAt: plantWaterUpdatedAt || Date.now()
    };
    saveStudentsProgress(all, false);
    scheduleSheetStudentSync(anchorSid);
  };
  if (opts && opts.immediate) {
    if (plantSheetBackupTimer) {
      clearTimeout(plantSheetBackupTimer);
      plantSheetBackupTimer = null;
    }
    runBackup();
    return;
  }
  if (!plantSheetBackupTimer) {
    plantSheetBackupTimer = setTimeout(runBackup, 4000);
  }
}

if (!fs.existsSync(PROGRESS_FILE)) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify({}), 'utf8');
}
if (!fs.existsSync(DELETED_FILE)) {
  fs.writeFileSync(DELETED_FILE, JSON.stringify({}), 'utf8');
}

let studentsProgressCache = null;
let saveProgressTimer = null;
let leaderboardBaseCache = null;

function getStudentsProgress() {
  if (LOCAL_TEACHER_ONLY) {
    if (!studentsProgressCache) studentsProgressCache = {};
    return studentsProgressCache;
  }
  if (!studentsProgressCache) {
    try {
      if (fs.existsSync(PROGRESS_FILE)) {
        studentsProgressCache = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
      } else {
        studentsProgressCache = {};
      }
    } catch (e) {
      console.error('[Progress Load Error]', e);
      studentsProgressCache = {};
    }
  }
  return studentsProgressCache;
}

let progressWriteSeq = 0;
let dailyChampionsDirty = false;
let dailyChampionsWriteSeq = 0;

function writeProgressFileAtomicSync(dataObj) {
  writeJsonAtomicSync(PROGRESS_FILE, dataObj || {}, true);
}

function saveStudentsProgress(allData, immediate = false) {
  studentsProgressCache = allData;
  leaderboardBaseCache = null;
  if (LOCAL_TEACHER_ONLY) return;
  if (immediate) {
    progressWriteSeq++;
    if (saveProgressTimer) {
      clearTimeout(saveProgressTimer);
      saveProgressTimer = null;
    }
    try {
      writeProgressFileAtomicSync(studentsProgressCache);
    } catch (e) {
      console.error('[Progress Save Sync Error]', e);
    }
    return;
  }

  if (!saveProgressTimer) {
    saveProgressTimer = setTimeout(() => {
      saveProgressTimer = null;
      const mySeq = ++progressWriteSeq;
      const snapshotStr = JSON.stringify(studentsProgressCache || {});
      const tmpPath = `${PROGRESS_FILE}.async.${mySeq}.tmp`;
      fs.writeFile(tmpPath, snapshotStr, 'utf8', (writeErr) => {
        if (writeErr) {
          console.error('[Progress Save Async Error]', writeErr);
          return;
        }
        if (mySeq !== progressWriteSeq) {
          fs.unlink(tmpPath, () => {});
          return;
        }
        fs.rename(tmpPath, PROGRESS_FILE, (renameErr) => {
          if (renameErr) {
            console.error('[Progress Rename Error]', renameErr);
            fs.unlink(tmpPath, () => {});
          }
        });
      });
    }, 500); // 0.5초 배치 비동기 디바운스
  }
}

function flushProgressOnExit() {
  if (LOCAL_TEACHER_ONLY) return;
  if (studentsProgressCache) {
    try {
      writeProgressFileAtomicSync(studentsProgressCache);
    } catch (e) {}
  }
  if (plantWaterDirty) {
    savePlantProgress(true);
    backupPlantWaterToSheetAnchor(plantWaterCount, { immediate: true });
  }
  if (dailyChampionsDirty && typeof saveDailyChatChampions === 'function') {
    saveDailyChatChampions(true);
  }
}
let shuttingDown = false;
async function gracefulShutdownWithSheetBackup(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  flushProgressOnExit();
  if (isGoogleSheetsReady() && startupSheetHydrated) {
    try {
      await Promise.race([
        pushAllStudentsToGoogleSheet({ reason: `서버 종료(${signal}) 자동 백업`, timeoutMs: 7000 }),
        new Promise(r => setTimeout(r, 7500))
      ]);
    } catch (_) {}
  }
  process.exit(0);
}
process.on('SIGINT', () => { gracefulShutdownWithSheetBackup('SIGINT'); });
process.on('SIGTERM', () => { gracefulShutdownWithSheetBackup('SIGTERM'); });
process.on('unhandledRejection', (reason) => {
  const ts = new Date().toISOString();
  console.error(`[${ts}] [UnhandledRejection]`, reason && reason.stack ? reason.stack : reason);
});
process.on('uncaughtException', (err) => {
  const ts = new Date().toISOString();
  console.error(`[${ts}] [UncaughtException]`, err && err.stack ? err.stack : err);
  try {
    flushProgressOnExit();
  } catch (flushErr) {
    console.error(`[${ts}] [UncaughtException Flush Error]`, flushErr);
  }
});

let deletedStudentsCache = null;

function getDeletedStudents() {
  if (deletedStudentsCache) return deletedStudentsCache;
  try {
    if (fs.existsSync(DELETED_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DELETED_FILE, 'utf8'));
      deletedStudentsCache = (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
      return deletedStudentsCache;
    }
  } catch (e) {}
  deletedStudentsCache = {};
  return deletedStudentsCache;
}

function saveDeletedStudents(data) {
  deletedStudentsCache = (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
  try {
    writeJsonAtomicSync(DELETED_FILE, deletedStudentsCache);
  } catch (e) {
    console.error('[Deleted Save Error]', e);
  }
}

function sanitizeStudentProgressForPublic(record) {
  if (!record || typeof record !== 'object') return null;
  const { email, googleSub, pinHash, pinSalt, pinPlain, ...safeRecord } = record;
  return {
    ...safeRecord,
    hasEmailSet: !!email,
    hasPinSet: !!(pinHash && pinSalt)
  };
}

function hashStudentPin(pin, saltHex = null) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pin), salt, 32).toString('hex');
  return { salt, hash };
}

function verifyStudentPin(pin, saltHex, expectedHashHex) {
  if (!pin || !saltHex || !expectedHashHex) return false;
  try {
    const derived = crypto.scryptSync(String(pin), saltHex, 32);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch (e) {
    return false;
  }
}

function issueTimedToken(storeMap, data, ttlMs) {
  const iat = Date.now();
  const expiresAt = iat + ttlMs;
  let pv = '';
  if (data && data.studentId) {
    const allRecs = getStudentsProgress() || {};
    const rec = allRecs[data.studentId];
    if (rec && rec.pinHash) {
      pv = String(rec.pinHash).slice(0, 8);
    }
  }
  const token = (data && data.studentId)
    ? signSessionPayload({
        k: 'student',
        studentId: data.studentId,
        email: data.email || '',
        name: data.name || '',
        pv,
        iat,
        exp: expiresAt
      })
    : crypto.randomBytes(24).toString('hex');
  if (storeMap.size >= 500) {
    const oldest = storeMap.keys().next().value;
    storeMap.delete(oldest);
  }
  storeMap.set(token, { ...data, iat, pv, expiresAt });
  return token;
}

function consumeValidToken(storeMap, token, remove = false) {
  if (!token || typeof token !== 'string') return null;
  let entry = storeMap.get(token);
  const payload = verifySessionPayload(token);
  if (!entry) {
    if (!payload || payload.k !== 'student' || !payload.studentId) return null;
    entry = {
      studentId: payload.studentId,
      email: payload.email || '',
      name: payload.name || '',
      iat: payload.iat || 0,
      pv: payload.pv || '',
      expiresAt: payload.exp
    };
    if (!remove) {
      if (storeMap.size >= 500) {
        const oldest = storeMap.keys().next().value;
        storeMap.delete(oldest);
      }
      storeMap.set(token, entry);
    }
  }
  if (Date.now() > entry.expiresAt) {
    storeMap.delete(token);
    return null;
  }
  const globalRevokedAt = revokedStudentBefore.get('*') || 0;
  const revokedAt = Math.max(globalRevokedAt, revokedStudentBefore.get(entry.studentId) || 0);
  const issuedAt = entry.iat || (payload && payload.iat) || 0;
  if (revokedAt && (!issuedAt || issuedAt < revokedAt)) {
    storeMap.delete(token);
    return null;
  }
  const pv = entry.pv || (payload && payload.pv) || '';
  if (pv) {
    const rec = (getStudentsProgress() || {})[entry.studentId];
    if (!rec || String(rec.pinHash || '').slice(0, 8) !== pv) {
      storeMap.delete(token);
      return null;
    }
  }
  if (remove) storeMap.delete(token);
  return entry;
}

function parseJsonBody(rawBody) {
  if (typeof rawBody === 'string') {
    try { return JSON.parse(rawBody); } catch (e) { return {}; }
  }
  return rawBody || {};
}

function normalizeAndValidateStudentEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email) return { valid: false, error: `@${ALLOWED_EMAIL_DOMAIN} 이메일을 입력해 주세요.` };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { valid: false, error: '올바른 이메일 주소 형식이 아닙니다.' };
  }
  if (!email.endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)) {
    return { valid: false, error: `🏫 @${ALLOWED_EMAIL_DOMAIN} 학교 이메일만 사용할 수 있습니다.` };
  }
  return { valid: true, email };
}

app.get('/api/auth-config', (req, res) => {
  res.json({
    allowedDomain: ALLOWED_EMAIL_DOMAIN,
    allowEmergencyStudentLogin: !!serverGateState.allowEmergencyStudentLogin,
    requireRosterWhitelist: !!serverGateState.requireRosterWhitelist
  });
});

app.post('/api/auth/student-login', async (req, res) => {
  if (!serverGateState.isOpen) {
    const closedMsg = serverGateState.closedMessage || '지금은 서버 점검 및 수업 준비 중입니다.\n선생님께서 서버를 개방하실 때까지 잠시 대기해주세요!';
    return res.status(403).json({
      success: false,
      serverClosed: true,
      error: `🔒 [서버 닫힘 안내]\n\n${closedMsg}`
    });
  }
  const body = parseJsonBody(req.body);
  const studentId = String(body.studentId || '').trim();
  const name = String(body.name || '').trim();
  const rawEmail = String(body.email || '').trim().toLowerCase();
  const rawPin = String(body.pin || '').trim();

  if (!isValidStudentIdKey(studentId)) {
    return res.status(400).json({ success: false, error: '학번을 올바르게 입력해 주세요. (예: 10101)' });
  }
  if (!name || name === '교사' || name === '갓준철') {
    return res.status(400).json({ success: false, error: '사용할 수 없는 이름입니다. 본인 이름을 입력해 주세요.' });
  }
  if (!checkRateLimit(`student_login_ip:${req.ip || 'ip'}`, 250, 5 * 60 * 1000) ||
      !checkRateLimit(`student_login_id:${studentId}`, 25, 5 * 60 * 1000)) {
    return res.status(429).json({ success: false, error: '⏳ 로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
  }

  // Validate email & PIN BEFORE external Google Sheets network calls (skip when emergency shortcut applies)
  const useEmergencyShortcut = !!(serverGateState.allowEmergencyStudentLogin && (!rawEmail || !rawPin));
  if (!useEmergencyShortcut) {
    const preEmailCheck = normalizeAndValidateStudentEmail(rawEmail);
    if (!preEmailCheck.valid) {
      return res.status(400).json({ success: false, error: preEmailCheck.error });
    }
    if (!/^\d{4}$/.test(rawPin)) {
      return res.status(400).json({ success: false, error: '🔢 4자리 숫자 PIN(비밀번호)을 입력해 주세요! (예: 0322)' });
    }
  }

  // Optional Teacher Whitelist Roster check
  if (serverGateState.requireRosterWhitelist) {
    const roster = getStudentRoster();
    const rEntry = hasOwn(roster, studentId) ? roster[studentId] : null;
    if (!rEntry) {
      return res.status(403).json({
        success: false,
        error: `📋 선생님이 등록한 학생 명단에 없는 학번([${studentId}])입니다.\n학번을 확인하거나 선생님께 명단 등록을 요청해 주세요.`
      });
    }
    if (rEntry.name && rEntry.name.trim() !== name) {
      return res.status(403).json({
        success: false,
        error: `📋 등록된 명단의 이름과 일치하지 않습니다. 본인 이름인지 확인해 주세요.`
      });
    }
    if (rEntry.email && rawEmail && rEntry.email.toLowerCase() !== rawEmail) {
      return res.status(403).json({
        success: false,
        error: `📋 명단에 등록된 @${ALLOWED_EMAIL_DOMAIN} 이메일과 일치하지 않습니다.`
      });
    }
  }

  // 🛡️ 서버 기동 직후 구글 시트 전체 동기화가 끝나기 전에는 신규 계정 생성/덮어쓰기 차단
  if (isGoogleSheetsReady() && !startupSheetHydrated) {
    const hydrated = await ensureStartupSheetHydrated();
    if (!hydrated) {
      return res.status(503).json({
        success: false,
        error: '⏳ 서버가 구글 시트에서 학생 기록을 안전하게 불러오는 중입니다.\n5초 후 다시 로그인해 주세요! (데이터 보호를 위해 임시 차단됨)'
      });
    }
  }

  let all = getStudentsProgress() || {};
  let existing = hasOwn(all, studentId) ? all[studentId] : undefined;

  // 📊 Google Sheets 실시간 PIN · 계정 · 진행상태 동기화
  let sheetRow = null;
  if (isGoogleSheetsReady() && (googleSheetsConfig.syncPinOnLogin || !existing)) {
    const pullRes = await pullSingleStudentFromSheet(studentId);
    if (!existing && !pullRes.ok) {
      return res.status(503).json({
        success: false,
        error: '⏳ 구글 시트 기록 조회가 잠시 지연되고 있습니다.\n기존 데이터 보호를 위해 3초 후 다시 로그인해 주세요!'
      });
    }
    sheetRow = pullRes.row;
    all = getStudentsProgress() || {};
    existing = hasOwn(all, studentId) ? all[studentId] : undefined;
    if (sheetRow) {
      const sheetPinRaw = String(sheetRow.pin || '').trim();
      const isSheetPinValid4 = /^\d{4}$/.test(sheetPinRaw);
      const isSheetResetCmd = /^(초기화|reset)$/i.test(sheetPinRaw);
      const sheetSnap = parseProgressSnapshotJson(sheetRow.progressJson);
      if (existing) {
        let touched = false;
        if (mergeSnapshotIntoExistingRecord(existing, sheetSnap)) {
          touched = true;
        }
        if (isSheetPinValid4 && existing.pinPlain !== sheetPinRaw) {
          const { salt, hash } = hashStudentPin(sheetPinRaw);
          existing = {
            ...existing,
            pinSalt: salt,
            pinHash: hash,
            pinPlain: sheetPinRaw,
            authProvider: 'pin',
            updatedAt: Date.now()
          };
          touched = true;
        } else if (isSheetResetCmd) {
          delete existing.pinHash;
          delete existing.pinSalt;
          delete existing.pinPlain;
          revokedStudentBefore.set(studentId, Date.now());
          for (const [tok, sess] of activeStudentSessions.entries()) {
            if (sess.studentId === studentId) activeStudentSessions.delete(tok);
          }
          touched = true;
        }
        if (touched) {
          all[studentId] = existing;
          saveStudentsProgress(all, true);
        }
      }
    }
  }

  // Emergency mode shortcut (when enabled by teacher and student omits email/pin)
  if (serverGateState.allowEmergencyStudentLogin && (!rawEmail || !rawPin)) {
    if (existing && existing.pinHash && existing.pinSalt) {
      return res.status(401).json({
        success: false,
        error: '🔒 이미 PIN이 설정된 계정입니다. 4자리 PIN으로 로그인하거나 선생님께 [PIN 초기화]를 요청해 주세요.'
      });
    }
    if (existing && existing.name && existing.name.trim() !== name) {
      return res.status(409).json({
        success: false,
        error: `⚠️ 학번 [${studentId}]에 이미 등록된 이름과 다릅니다. 본인 학번인지 확인해 주세요.`
      });
    }
    const studentAuthToken = issueTimedToken(activeStudentSessions, {
      studentId,
      email: (existing && existing.email) || rawEmail || '',
      name
    }, 24 * 3600 * 1000);
    return res.json({
      success: true,
      emergencyUsed: true,
      isNewAccount: !existing,
      studentId,
      name: (existing && existing.name) || name,
      progress: sanitizeStudentProgressForPublic(existing),
      studentAuthToken
    });
  }

  // Standard Option 2: @senedu.kr Email + 4-digit PIN verification/registration
  const emailCheck = normalizeAndValidateStudentEmail(rawEmail);
  if (!emailCheck.valid) {
    return res.status(400).json({ success: false, error: emailCheck.error });
  }
  const email = emailCheck.email;

  if (!/^\d{4}$/.test(rawPin)) {
    return res.status(400).json({ success: false, error: '🔢 4자리 숫자 PIN(비밀번호)을 입력해 주세요! (예: 0322)' });
  }

  // Prevent reusing the same email on a different studentId
  for (const [otherId, rec] of Object.entries(all)) {
    if (otherId !== studentId && rec && rec.email && rec.email.toLowerCase() === email) {
      return res.status(409).json({
        success: false,
        error: `⚠️ 이메일 [${email}]은(는) 이미 다른 학번([${otherId}]) 계정에 등록되어 있습니다.`
      });
    }
  }

  const now = Date.now();
  let isNewAccount = false;
  let pinWasReset = false;

  if (existing) {
    if (existing.name && existing.name.trim() !== name) {
      return res.status(409).json({
        success: false,
        error: `⚠️ 학번 [${studentId}]에 등록된 이름과 다릅니다. 본인 계정이 맞는지 확인해 주세요.`
      });
    }
    if (existing.email && existing.email.toLowerCase() !== email) {
      return res.status(409).json({
        success: false,
        error: `⚠️ 학번 [${studentId}]에 등록된 @${ALLOWED_EMAIL_DOMAIN} 이메일과 다릅니다.\n수정이 필요하면 선생님께 요청하세요.`
      });
    }

    if (existing.pinHash && existing.pinSalt) {
      if (!verifyStudentPin(rawPin, existing.pinSalt, existing.pinHash)) {
        return res.status(401).json({
          success: false,
          error: '🔒 4자리 PIN이 일치하지 않습니다!\nPIN을 잊어버렸다면 선생님께 [PIN 초기화]를 요청해 주세요.'
        });
      }
      if (!existing.email || existing.pinPlain !== rawPin) {
        all[studentId] = {
          ...existing,
          email: existing.email || email,
          pinPlain: rawPin,
          updatedAt: existing.updatedAt || now
        };
        saveStudentsProgress(all, true);
      }
    } else {
      // Teacher cleared PIN or student had no PIN yet -> set new PIN cleanly
      const { salt, hash } = hashStudentPin(rawPin);
      all[studentId] = {
        ...existing,
        email: existing.email || email,
        pinSalt: salt,
        pinHash: hash,
        pinPlain: rawPin,
        authProvider: 'pin',
        updatedAt: existing.updatedAt || now
      };
      saveStudentsProgress(all, true);
      pinWasReset = true;
    }
  } else {
    // If pre-registered in Google Sheet with a 4-digit PIN, enforce matching PIN on first login
    if (sheetRow) {
      const sheetName = String(sheetRow.name || '').trim();
      const sheetEmail = String(sheetRow.email || '').trim().toLowerCase();
      const sheetPinRaw = String(sheetRow.pin || '').trim();
      if (sheetName && sheetName !== name) {
        return res.status(409).json({
          success: false,
          error: `⚠️ 구글 시트에 등록된 이름([${sheetName}])과 다릅니다. 본인 이름인지 확인해 주세요.`
        });
      }
      if (sheetEmail && sheetEmail !== email) {
        return res.status(409).json({
          success: false,
          error: `⚠️ 구글 시트에 등록된 이메일과 다릅니다.`
        });
      }
      if (/^\d{4}$/.test(sheetPinRaw) && sheetPinRaw !== rawPin) {
        return res.status(401).json({
          success: false,
          error: '🔒 구글 시트에 설정된 4자리 PIN과 일치하지 않습니다! 선생님께 PIN을 확인해 주세요.'
        });
      }
    }
    const sheetSnap = sheetRow ? parseProgressSnapshotJson(sheetRow.progressJson) : null;
    isNewAccount = !(sheetRow && sheetSnap);
    const { salt, hash } = hashStudentPin(rawPin);
    all[studentId] = {
      ...(sheetSnap || {}),
      name: (sheetRow && sheetRow.name) || name,
      studentId,
      grade: (sheetSnap && Number(sheetSnap.grade)) || 1,
      level: (sheetRow && Number(sheetRow.level)) || (sheetSnap && Number(sheetSnap.level)) || 1,
      exp: (sheetSnap && Number.isFinite(Number(sheetSnap.exp))) ? Number(sheetSnap.exp) : 0,
      gold: (sheetRow && sheetRow.gold !== undefined && sheetRow.gold !== '')
        ? Math.max(-999999, Math.floor(Number(String(sheetRow.gold).replace(/,/g, '')) || 0))
        : ((sheetSnap && sheetSnap.gold !== undefined) ? Math.max(-999999, Math.floor(Number(sheetSnap.gold) || 0)) : 10),
      hairColor: (sheetSnap && sheetSnap.hairColor) || (['black', 'brown', 'blonde'].includes(body.hairColor) ? body.hairColor : 'black'),
      outfitColor: (sheetSnap && sheetSnap.outfitColor) || (['red', 'blue', 'green'].includes(body.outfitColor) ? body.outfitColor : 'red'),
      email,
      pinSalt: salt,
      pinHash: hash,
      pinPlain: rawPin,
      authProvider: 'pin',
      registeredAt: (sheetSnap && Number(sheetSnap.registeredAt)) || now,
      updatedAt: Math.max(now, Number(sheetSnap && sheetSnap.updatedAt) || 0)
    };
    saveStudentsProgress(all, true);

    const deletedMap = getDeletedStudents();
    if (deletedMap[studentId]) {
      delete deletedMap[studentId];
      saveDeletedStudents(deletedMap);
    }
  }

  scheduleSheetStudentSync(studentId);

  const studentAuthToken = issueTimedToken(activeStudentSessions, {
    studentId,
    email,
    name: all[studentId].name
  }, 24 * 3600 * 1000);

  return res.json({
    success: true,
    isNewAccount,
    pinWasReset,
    studentId,
    name: all[studentId].name,
    progress: sanitizeStudentProgressForPublic(all[studentId]),
    studentAuthToken
  });
});

app.post('/api/auth/emergency-student', async (req, res) => {
  const ip = req.ip || (req.connection && req.connection.remoteAddress) || 'unknown';
  if (!checkRateLimit(`emergency_student_${ip}`, 30, 60 * 1000)) {
    return res.status(429).json({ success: false, error: '⚠️ 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.' });
  }
  if (!serverGateState.isOpen) {
    const closedMsg = serverGateState.closedMessage || '지금은 서버 점검 및 수업 준비 중입니다.\n선생님께서 서버를 개방하실 때까지 잠시 대기해주세요!';
    return res.status(403).json({
      success: false,
      serverClosed: true,
      error: `🔒 [서버 닫힘 안내]\n\n${closedMsg}`
    });
  }
  if (!serverGateState.allowEmergencyStudentLogin) {
    return res.status(403).json({
      success: false,
      error: `🔒 현재 선생님이 [@${ALLOWED_EMAIL_DOMAIN} 이메일 + 4자리 PIN 전용 모드]를 적용 중입니다.`
    });
  }
  if (isGoogleSheetsReady() && !startupSheetHydrated) {
    await ensureStartupSheetHydrated();
  }
  const body = parseJsonBody(req.body);
  const studentId = String(body.studentId || '').trim();
  const name = String(body.name || '').trim();
  if (!isValidStudentIdKey(studentId) || !name || name === '교사' || name === '갓준철') {
    return res.status(400).json({ success: false, error: '학번과 이름을 모두 올바르게 입력해 주세요.' });
  }
  if (serverGateState.requireRosterWhitelist) {
    const roster = getStudentRoster();
    const rEntry = hasOwn(roster, studentId) ? roster[studentId] : null;
    if (!rEntry) {
      return res.status(403).json({
        success: false,
        error: `📋 선생님이 등록한 학생 명단에 없는 학번([${studentId}])입니다.\n학번을 확인하거나 선생님께 명단 등록을 요청해 주세요.`
      });
    }
    if (rEntry.name && rEntry.name.trim() !== name) {
      return res.status(403).json({
        success: false,
        error: `📋 등록된 명단의 이름과 일치하지 않습니다. 본인 이름인지 확인해 주세요.`
      });
    }
  }
  const all = getStudentsProgress() || {};
  const existing = hasOwn(all, studentId) ? all[studentId] : undefined;
  if (existing && existing.pinHash && existing.pinSalt) {
    return res.status(401).json({
      success: false,
      error: '🔒 이미 PIN이 설정된 계정입니다. 4자리 PIN으로 로그인하거나 선생님께 [PIN 초기화]를 요청해 주세요.'
    });
  }
  if (existing && existing.name && existing.name.trim() !== name) {
    return res.status(409).json({
      success: false,
      error: `⚠️ 학번 [${studentId}]에 이미 등록된 이름과 다릅니다. 본인 학번인지 확인해 주세요.`
    });
  }
  const studentAuthToken = issueTimedToken(activeStudentSessions, {
    studentId,
    email: (existing && existing.email) || '',
    name
  }, 24 * 3600 * 1000);
  return res.json({ success: true, studentAuthToken });
});

app.get('/api/load-progress', async (req, res) => {
  const studentId = String(req.query.studentId || '').trim();
  if (studentId !== '교사' && !isValidStudentIdKey(studentId)) return res.status(400).json({ error: 'Invalid studentId' });
  const isTeacherHttp = isAuthorizedTeacherHttp(req);
  if (!isTeacherHttp) {
    const providedToken = req.headers['x-student-token'];
    const sess = consumeValidToken(activeStudentSessions, providedToken, false);
    if (!sess || sess.studentId !== studentId) {
      return res.status(401).json({ success: false, error: '🔒 학생 세션 인증이 필요합니다.' });
    }
  }
  if (isGoogleSheetsReady() && !startupSheetHydrated) {
    await ensureStartupSheetHydrated();
  }
  const all = getStudentsProgress();
  const deletedMap = getDeletedStudents();
  res.json({
    success: true,
    progress: sanitizeStudentProgressForPublic(hasOwn(all, studentId) ? all[studentId] : null),
    deletedAt: hasOwn(deletedMap, studentId) ? deletedMap[studentId] : 0
  });
});

app.post('/api/save-progress', (req, res) => {
  const body = parseJsonBody(req.body);
  const { studentId, progress } = body || {};
  const sid = String(studentId || '').trim();
  if (!sid || !progress || typeof progress !== 'object' || Array.isArray(progress)) {
    return res.status(400).json({ error: 'Invalid data' });
  }
  const isTeacherHttp = isAuthorizedTeacherHttp(req);
  if (sid !== '교사' && !isValidStudentIdKey(sid)) {
    return res.status(400).json({ error: 'Invalid studentId' });
  }
  if (body && body.fromAdmin && !isTeacherHttp) {
    return res.status(401).json({ success: false, error: '🔒 교사 관리자 권한이 필요합니다.' });
  }
  const providedStudentToken = req.headers['x-student-token'] || body.studentAuthToken;
  if (!isTeacherHttp) {
    const sess = consumeValidToken(activeStudentSessions, providedStudentToken, false);
    if (!sess || sess.studentId !== sid) {
      return res.status(401).json({ success: false, error: '🔒 학생 세션 토큰이 유효하지 않습니다.' });
    }
  }
  const all = getStudentsProgress();
  const existingRecord = (hasOwn(all, sid) && all[sid] && typeof all[sid] === 'object') ? all[sid] : {};
  const adminUpdatedEmail = (body && body.fromAdmin && typeof progress.email === 'string')
    ? progress.email.trim().toLowerCase()
    : undefined;

  const isTeacherRecord = !!(isTeacherHttp && (progress.isTeacher || sid === '교사'));
  const clientHasRollbackV451 = !!(progress && progress.golemRollbackV451Done);
  if (!isTeacherHttp && !isTeacherRecord && existingRecord && existingRecord.golemRollbackV451Done && !clientHasRollbackV451) {
    console.warn(`[Save Guard] Blocked pre-rollback stale client overwrite for ${sid}`);
    return res.status(409).json({
      success: false,
      staleClient: true,
      error: '⚠️ 서버 데이터가 갱신되었습니다. 브라우저를 새로고침(F5)해 주세요!'
    });
  }
  const clientHasRollbackV464 = !!(progress && progress.uphillRollbackV464Done);
  if (!isTeacherHttp && !isTeacherRecord && existingRecord && existingRecord.uphillRollbackV464Done && !clientHasRollbackV464) {
    console.warn(`[Save Guard] Blocked pre-V464-rollback stale client overwrite for ${sid}`);
    return res.status(409).json({
      success: false,
      staleClient: true,
      error: '⚠️ 서버 데이터가 갱신되었습니다. 브라우저를 새로고침(F5)해 주세요!'
    });
  }
  const {
    pinHash: _dropPinHash,
    pinSalt: _dropPinSalt,
    pinPlain: _dropPinPlain,
    pv: _dropPv,
    studentAuthToken: _dropTok,
    teacherToken: _dropTTok,
    teacherPwd: _dropTPwd,
    isTeacher: _dropIsTeacher,
    email: _dropEmail,
    registeredAt: _dropRegAt,
    dailyChampionsBackup: _dropDailyChampionsBackup,
    plantWaterBackup: _dropPlantWaterBackup,
    golemRollbackV442Done: _dropGolemRollbackV442Done,
    golemRollbackV451Done: _dropGolemRollbackV451Done,
    uphillRollbackV464Done: _dropUphillRollbackV464Done,
    abuseWarningV442Pending: _dropAbuseWarningV442Pending,
    showdownWins: _dropShowdownWins,
    showdownLosses: _dropShowdownLosses,
    ...cleanProgress
  } = progress;

  let nextLevel = Math.max(1, Math.min(SERVER_MAX_LEVEL, Math.floor(Number(cleanProgress.level !== undefined ? cleanProgress.level : existingRecord.level) || 1)));
  let nextGold = Math.max(-999999, Math.min(9999999, Math.floor(Number(cleanProgress.gold !== undefined ? cleanProgress.gold : existingRecord.gold) || 0)));
  let nextExp = Math.max(0, Math.min(99999999, Math.floor(Number(cleanProgress.exp !== undefined ? cleanProgress.exp : existingRecord.exp) || 0)));

  // 🛡️ Anti-Downgrade Guard: 구버전/초기화된 학생 브라우저 탭이 서버의 고레벨 복구 데이터를 Lv.1로 역덮어쓰기 하는 사고 원천 차단
  if (!isTeacherHttp && !isTeacherRecord && existingRecord && hasSubstantialRpgProgress(existingRecord)) {
    const prevLv = Math.max(1, Number(existingRecord.level) || 1);
    if (nextLevel < prevLv) {
      console.warn(`[Save Guard] Blocked level downgrade for ${sid}: server Lv.${prevLv} vs incoming Lv.${nextLevel}`);
      return res.status(409).json({
        success: false,
        staleClient: true,
        error: `⚠️ 서버에 복구된 최신 기록(Lv.${prevLv})이 있습니다. 브라우저를 새로고침(F5)해 주세요!`
      });
    }
  }

  // 🛡️ Abuse Delta Guard: 신규 Lv.1 계정을 포함한 모든 비교사 저장 요청의 비정상 급등 차단
  if (!isTeacherHttp && !isTeacherRecord) {
    const prevLv = Math.max(1, Number(existingRecord.level) || 1);
    const prevExp = Math.max(0, Number(existingRecord.exp) || 0);
    const prevGold = Math.max(-999999, Number(existingRecord.gold) || 0);
    const prevTotalExp = 50 * prevLv * (prevLv - 1) + prevExp;
    const nextTotalExp = 50 * nextLevel * (nextLevel - 1) + nextExp;
    let abuseReason = '';
    if (nextLevel - prevLv > 5) abuseReason = `Lv jump ${prevLv}->${nextLevel}`;
    else if (nextGold - prevGold > 5000) abuseReason = `Gold jump ${prevGold}->${nextGold}`;
    else if (nextTotalExp - prevTotalExp > 5000) abuseReason = `EXP jump ${prevTotalExp}->${nextTotalExp}`;
    if (!abuseReason && Array.isArray(cleanProgress.inventory)) {
      const prevCountMap = new Map();
      if (Array.isArray(existingRecord.inventory)) {
        for (const pit of existingRecord.inventory) {
          if (pit && typeof pit.item === 'string') {
            prevCountMap.set(pit.item, (prevCountMap.get(pit.item) || 0) + Math.max(0, Math.floor(Number(pit.count) || 0)));
          }
        }
      }
      const nextCountMap = new Map();
      for (const nit of cleanProgress.inventory) {
        if (nit && typeof nit.item === 'string') {
          nextCountMap.set(nit.item, (nextCountMap.get(nit.item) || 0) + Math.max(0, Math.floor(Number(nit.count) || 0)));
        }
      }
      for (const [itemId, nQty] of nextCountMap.entries()) {
        const pQty = prevCountMap.get(itemId) || 0;
        if (nQty - pQty > 50) {
          abuseReason = `Item jump ${itemId}: ${pQty}->${nQty}`;
          break;
        }
      }
    }
    if (!abuseReason) {
      const notePairs = [
        () => Boolean(existingRecord.hasReadDevNote || existingRecord.hasReadDevNote1) === false && Boolean(cleanProgress.hasReadDevNote || cleanProgress.hasReadDevNote1),
        () => !existingRecord.hasReadDevNote2 && !!cleanProgress.hasReadDevNote2,
        () => !existingRecord.hasReadDevNoteLibrary && !!cleanProgress.hasReadDevNoteLibrary,
        () => !existingRecord.hasReadDevNote3 && !!cleanProgress.hasReadDevNote3,
        () => !existingRecord.hasReadDevNote4 && !!cleanProgress.hasReadDevNote4,
        () => !existingRecord.hasReadDevNote5 && !!cleanProgress.hasReadDevNote5,
        () => !existingRecord.hasReadDevNote7 && !!cleanProgress.hasReadDevNote7,
        () => !existingRecord.hasReadDevNote8 && !!cleanProgress.hasReadDevNote8,
        () => !existingRecord.hasReadDevNote9 && !!cleanProgress.hasReadDevNote9,
        () => !existingRecord.hasReadDevNote10 && !!cleanProgress.hasReadDevNote10
      ];
      let newlyReadDevNotes = 0;
      for (const checkFn of notePairs) {
        if (checkFn()) newlyReadDevNotes++;
      }
      if (newlyReadDevNotes >= 3) {
        abuseReason = `Bulk DevNote spoof (+${newlyReadDevNotes} notes in 1 save)`;
      }
    }
    if (abuseReason) {
      console.warn(`[ABUSE GUARD] Blocked abnormal save jump for ${sid} (${existingRecord.name || ''}): ${abuseReason}`);
      return res.status(403).json({
        success: false,
        abuseBlocked: true,
        error: '⚠️ 비정상적인 데이터 변경이 감지되어 저장이 차단되었습니다.'
      });
    }
  }

  let sanitizedEquipment = cleanProgress.equipment !== undefined ? cleanProgress.equipment : existingRecord.equipment;
  if (!isTeacherRecord && sanitizedEquipment && typeof sanitizedEquipment === 'object') {
    const acc2Unlocked = Boolean(
      (cleanProgress.isAccessory2Unlocked !== undefined ? cleanProgress.isAccessory2Unlocked : existingRecord.isAccessory2Unlocked)
    );
    const nextEq = { weapon: null, helmet: null, armor: null, shoes: null, accessory: null, accessory2: null };
    for (const slotKey of CANONICAL_EQUIP_SLOTS) {
      if (slotKey === 'accessory2' && !acc2Unlocked) continue;
      const eq = sanitizedEquipment[slotKey];
      if (!eq || !eq.item || eq.item === 'equip_elevator_pass') continue;
      const canonItem = ALL_GAME_ITEMS[eq.item];
      if (!canonItem) continue;
      const canonSlot = canonItem.meta && canonItem.meta.slot;
      if (slotKey === 'accessory2') {
        if (canonSlot !== 'accessory') continue;
        if (nextEq.accessory && nextEq.accessory.item === eq.item) continue;
      } else if (canonSlot && canonSlot !== slotKey) {
        continue;
      }
      const canonReqLv = canonItem.meta && canonItem.meta.requiredLevel;
      if (canonReqLv && nextLevel < canonReqLv) continue;
      nextEq[slotKey] = {
        ...eq,
        item: eq.item,
        stats: (canonItem.meta && canonItem.meta.stats) || eq.stats || null
      };
    }
    sanitizedEquipment = nextEq;
  }

  let sanitizedInventory = cleanProgress.inventory !== undefined ? cleanProgress.inventory : existingRecord.inventory;
  if (!isTeacherRecord && Array.isArray(sanitizedInventory)) {
    const dedupMap = new Map();
    for (const it of sanitizedInventory) {
      if (!it || typeof it.item !== 'string' || !ALL_GAME_ITEMS[it.item]) continue;
      if (!isTeacherHttp && it.item === 'item_soongsil_secret_gem') continue;
      let qty = Math.max(1, Math.min(9999, Math.floor(Number(it.count) || 1)));
      if (!isTeacherHttp && it.item === 'item_developer_will') {
        const alreadyHasWill = Array.isArray(existingRecord.inventory) && existingRecord.inventory.some(e => e && e.item === 'item_developer_will' && Number(e.count) > 0);
        const hasFlag = (k) => !!(existingRecord[k] || cleanProgress[k]);
        const hasAll9Notes = (
          (hasFlag('hasReadDevNote') || hasFlag('hasReadDevNote1')) &&
          hasFlag('hasReadDevNote2') &&
          hasFlag('hasReadDevNoteLibrary') &&
          hasFlag('hasReadDevNote3') &&
          hasFlag('hasReadDevNote4') &&
          hasFlag('hasReadDevNote5') &&
          hasFlag('hasReadDevNote7') &&
          hasFlag('hasReadDevNote8') &&
          hasFlag('hasReadDevNote9')
        );
        if (!alreadyHasWill && !hasAll9Notes) {
          console.warn(`[ABUSE GUARD] Stripped unauthorized item_developer_will from ${sid}`);
          continue;
        }
        qty = 1;
      }
      const prev = dedupMap.get(it.item);
      if (prev) {
        prev.count = Math.min(9999, prev.count + qty);
      } else {
        dedupMap.set(it.item, { ...it, count: qty });
      }
    }
    sanitizedInventory = Array.from(dedupMap.values());
    if (!isTeacherHttp && Array.isArray(existingRecord.inventory)) {
      const serverGem = existingRecord.inventory.find(it => it && it.item === 'item_soongsil_secret_gem' && Number(it.count) > 0);
      if (serverGem) {
        sanitizedInventory.push({ ...serverGem, name: ALL_GAME_ITEMS.item_soongsil_secret_gem.name, count: Math.max(1, Math.floor(Number(serverGem.count))) });
      }
    }
  }

  let mergedQuests = cleanProgress.quests !== undefined ? cleanProgress.quests : existingRecord.quests;
  if (!isTeacherHttp && existingRecord.quests && typeof existingRecord.quests === 'object' && mergedQuests && typeof mergedQuests === 'object') {
    mergedQuests = { ...mergedQuests };
    for (const [qId, prevQ] of Object.entries(existingRecord.quests)) {
      if (prevQ && prevQ.status === 'done') {
        mergedQuests[qId] = prevQ;
      }
    }
  }

  const nextName = (!isTeacherRecord && (cleanProgress.name === '교사' || cleanProgress.name === '갓준철'))
    ? (existingRecord.name || '학생')
    : (cleanProgress.name || existingRecord.name);

  const prevQuestArScore = Number(existingRecord && existingRecord.quests && existingRecord.quests.quest_okchohan_social && existingRecord.quests.quest_okchohan_social.acidRainScore) || 0;
  const nextQuestArScore = Number(mergedQuests && mergedQuests.quest_okchohan_social && mergedQuests.quest_okchohan_social.acidRainScore) || 0;
  const nextAcidRainBestScore = Math.min(
    100000,
    Math.max(
      Number(existingRecord.acidRainBestScore) || 0,
      Math.floor(Number(cleanProgress.acidRainBestScore) || 0),
      prevQuestArScore,
      nextQuestArScore
    )
  );

  const serverOwnedCostumes = Array.isArray(existingRecord.ownedCostumes)
    ? existingRecord.ownedCostumes.filter(id => hasOwn(SERVER_COSTUME_CATALOG, id))
    : [];
  const nextOwnedCostumes = isTeacherHttp && Array.isArray(cleanProgress.ownedCostumes)
    ? Array.from(new Set(cleanProgress.ownedCostumes.filter(id => hasOwn(SERVER_COSTUME_CATALOG, id))))
    : serverOwnedCostumes;
  const nextEquippedCostume = sanitizeEquippedCostume(
    cleanProgress.equippedCostume !== undefined ? cleanProgress.equippedCostume : existingRecord.equippedCostume,
    nextOwnedCostumes,
    isTeacherRecord || isTeacherHttp
  );

  const prevNote = typeof existingRecord.juncheolGuestbookNote === 'string' ? existingRecord.juncheolGuestbookNote.trim() : '';
  const incomingNote = typeof cleanProgress.juncheolGuestbookNote === 'string'
    ? cleanProgress.juncheolGuestbookNote.trim().slice(0, 80)
    : prevNote;
  const nextNoteUpdatedAt = (incomingNote && incomingNote !== prevNote)
    ? Date.now()
    : (existingRecord.juncheolNoteUpdatedAt || (incomingNote ? (existingRecord.updatedAt || Date.now()) : 0));

  all[sid] = {
    ...existingRecord,
    ...cleanProgress,
    hasMagicGemAura: !!existingRecord.hasMagicGemAura,
    magicGemAuraEnabled: existingRecord.hasMagicGemAura
      ? (cleanProgress.magicGemAuraEnabled !== undefined ? !!cleanProgress.magicGemAuraEnabled : !!existingRecord.magicGemAuraEnabled)
      : false,
    magicGemGroundAuraEnabled: existingRecord.hasMagicGemAura
      ? (cleanProgress.magicGemGroundAuraEnabled !== undefined ? !!cleanProgress.magicGemGroundAuraEnabled : (existingRecord.magicGemGroundAuraEnabled !== undefined ? !!existingRecord.magicGemGroundAuraEnabled : true))
      : false,
    weaponEnhancements: sanitizeWeaponEnhancements(existingRecord.weaponEnhancements),
    ...(incomingNote ? { juncheolGuestbookNote: incomingNote, juncheolNoteUpdatedAt: nextNoteUpdatedAt } : {}),
    ...(nextName ? { name: nextName } : {}),
    level: nextLevel,
    gold: nextGold,
    exp: nextExp,
    acidRainBestScore: nextAcidRainBestScore,
    baseAtk: isTeacherRecord ? 9999 : 10,
    baseDef: isTeacherRecord ? 9999 : 2,
    ...(!isTeacherHttp ? {
      hasClearedFirstBoss: !!existingRecord.hasClearedFirstBoss,
      hasClearedCerberusRaid: !!existingRecord.hasClearedCerberusRaid,
      hasClearedFinalGodRaid: !!existingRecord.hasClearedFinalGodRaid,
      hasClearedMemorialMidBoss: !!existingRecord.hasClearedMemorialMidBoss,
      retroGrantedCareerBronzeHeart: !!existingRecord.retroGrantedCareerBronzeHeart,
      golemRollbackV442Done: !!existingRecord.golemRollbackV442Done,
      golemRollbackV451Done: !!existingRecord.golemRollbackV451Done,
      uphillRollbackV464Done: !!existingRecord.uphillRollbackV464Done,
      abuseWarningV442Pending: !!existingRecord.abuseWarningV442Pending,
      showdownWins: Math.max(0, Number(existingRecord.showdownWins) || 0),
      showdownLosses: Math.max(0, Number(existingRecord.showdownLosses) || 0),
      uphillRewardDate: (() => {
        const prevD = typeof existingRecord.uphillRewardDate === 'string' ? existingRecord.uphillRewardDate : '';
        const nextD = typeof cleanProgress.uphillRewardDate === 'string' ? cleanProgress.uphillRewardDate : '';
        return (prevD > nextD ? prevD : nextD) || null;
      })()
    } : {}),
    ...(existingRecord.hasClearedDragonRaid && !isTeacherHttp ? { hasClearedDragonRaid: true } : {}),
    ...(existingRecord.hasCafeteriaKey && !isTeacherHttp ? { hasCafeteriaKey: true } : {}),
    ...(existingRecord.hasHistoryHallUnlocked && !isTeacherHttp ? { hasHistoryHallUnlocked: true } : {}),
    ...(mergedQuests ? { quests: mergedQuests } : {}),
    ...(Array.isArray(sanitizedInventory) ? { inventory: sanitizedInventory } : {}),
    ownedCostumes: nextOwnedCostumes,
    equippedCostume: nextEquippedCostume,
    alchemyDaily: normalizeAlchemyDaily(existingRecord.alchemyDaily || cleanProgress.alchemyDaily),
    isTeacher: isTeacherRecord,
    ...(sanitizedEquipment ? { equipment: sanitizedEquipment } : {}),
    ...(existingRecord.email ? { email: existingRecord.email } : {}),
    ...(adminUpdatedEmail !== undefined ? (adminUpdatedEmail ? { email: adminUpdatedEmail } : {}) : {}),
    ...(existingRecord.pinHash ? { pinHash: existingRecord.pinHash } : {}),
    ...(existingRecord.pinSalt ? { pinSalt: existingRecord.pinSalt } : {}),
    ...(existingRecord.pinPlain ? { pinPlain: existingRecord.pinPlain } : {}),
    ...(existingRecord.authProvider ? { authProvider: existingRecord.authProvider } : {}),
    ...(existingRecord.registeredAt ? { registeredAt: existingRecord.registeredAt } : {}),
    ...(existingRecord.dailyChampionsBackup ? { dailyChampionsBackup: existingRecord.dailyChampionsBackup } : {}),
    ...(existingRecord.plantWaterBackup ? { plantWaterBackup: existingRecord.plantWaterBackup } : {}),
    studentId: sid,
    updatedAt: Date.now()
  };
  if (adminUpdatedEmail === '') {
    delete all[sid].email;
  }
  saveStudentsProgress(all);
  scheduleSheetStudentSync(sid);

  // If this student was previously deleted, remove from deleted map now that fresh data exists
  const deletedMap = getDeletedStudents();
  if (hasOwn(deletedMap, sid)) {
    delete deletedMap[sid];
    saveDeletedStudents(deletedMap);
  }

  // Real-time synchronization to ALL active sockets for this student
  const activeSockets = Object.values(players).filter(p => p.studentId === sid);
  for (const activeStudent of activeSockets) {
    activeStudent.level = all[sid].level;
    activeStudent.gold = all[sid].gold;
    activeStudent.exp = all[sid].exp;
    if (all[sid].name) activeStudent.name = all[sid].name;
    if (all[sid].hp !== undefined) activeStudent.hp = Math.max(0, Math.min(9999, Number(all[sid].hp) || 0));
    if (all[sid].maxHp !== undefined) activeStudent.maxHp = Math.max(50, Math.min(9999, Number(all[sid].maxHp) || 100));
    activeStudent.baseAtk = all[sid].baseAtk;
    activeStudent.baseDef = all[sid].baseDef;
    if (sanitizedEquipment && typeof sanitizedEquipment === 'object') {
      activeStudent.equipment = sanitizedEquipment;
    }
    activeStudent.isAccessory2Unlocked = !!all[sid].isAccessory2Unlocked;
    activeStudent.weaponEnhancements = sanitizeWeaponEnhancements(all[sid].weaponEnhancements);
    const syncedCombat = computeStudentCombatStats({
      ...activeStudent
    });
    activeStudent.atk = syncedCombat.atk;
    activeStudent.def = syncedCombat.def;
    if (cleanProgress.isFallen !== undefined) activeStudent.isFallen = !!cleanProgress.isFallen;
    if (body.fromAdmin) {
      io.to(activeStudent.id).emit('student_progress_sync_from_admin', {
        ...sanitizeStudentProgressForPublic(all[sid]),
        studentId: sid
      });
    }
  }
  if (activeSockets.length > 0) {
    broadcastStudentList();
  }

  res.json({ success: true });
});

app.get('/api/admin/export-progress', requireTeacherHttp, (req, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename=students_progress_backup.json');
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(getStudentsProgress() || {}, null, 2));
});

// Download Complete Item Drop Table & Acquisition Routes Excel (.xlsx)
app.get('/api/admin/download-item-drops-excel', requireTeacherHttp, (req, res) => {
  const excelPath = path.join(__dirname, 'public', 'downloads', 'soongsil_rpg_item_drops_catalog.xlsx');
  const filename = encodeURIComponent('숭실중_영어RPG_아이템획득경로_드랍테이블.xlsx');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${filename}`);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  if (fs.existsSync(excelPath)) {
    return res.sendFile(excelPath);
  }
  try {
    const { buildItemDropWorkbook } = require('./scripts/generate_item_excel.js');
    const XLSX = require('xlsx');
    const wb = buildItemDropWorkbook();
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    return res.send(buf);
  } catch (err) {
    console.error('[Excel Generation Error]', err);
    return res.status(500).json({ error: 'Failed to generate Excel file' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

app.post('/api/admin/restore-progress', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const allData = (body && body.allData) || body;
  if (!allData || typeof allData !== 'object' || Array.isArray(allData)) {
    return res.status(400).json({ error: '올바른 백업 JSON 형식이 아닙니다.' });
  }
  const cleanAllData = {};
  for (const [k, v] of Object.entries(allData)) {
    if (isValidStudentIdKey(k) && v && typeof v === 'object' && !Array.isArray(v)) {
      cleanAllData[k] = v;
    }
  }
  clearAllPendingSheetSyncs();
  revokedStudentBefore.set('*', Date.now());
  activeStudentSessions.clear();
  suppressAutoSheetHydrate = false;
  saveStudentsProgress(cleanAllData, true);
  Object.values(players).forEach(p => {
    if (p.isTeacher) return;
    if (hasOwn(cleanAllData, p.studentId)) {
      const rec = cleanAllData[p.studentId];
      p.level = Math.max(1, Number(rec.level) || 1);
      p.exp = Math.max(0, Number(rec.exp) || 0);
      p.gold = Math.max(-999999, Number(rec.gold) || 0);
      if (rec.equipment) p.equipment = rec.equipment;
      const synced = computeStudentCombatStats({ ...p, level: p.level, equipment: p.equipment });
      p.atk = synced.atk;
      p.def = synced.def;
      io.to(p.id).emit('student_progress_sync_from_admin', {
        ...sanitizeStudentProgressForPublic(rec),
        studentId: p.studentId
      });
    } else {
      io.to(p.id).emit('student_progress_reset_by_admin', { studentId: p.studentId });
    }
  });
  broadcastStudentList();
  res.json({ success: true, count: Object.keys(cleanAllData).length });
});

app.get('/api/server-status', (req, res) => {
  res.json(getPublicServerGatePayload());
});

app.get('/api/login-notice', (req, res) => {
  res.json({ success: true, notice: getPublicLoginNoticePayload() });
});

app.post('/api/admin/login-notice', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  if (typeof body.enabled === 'boolean') {
    loginNoticeState.enabled = body.enabled;
  }
  if (typeof body.badge === 'string' && ALLOWED_LOGIN_NOTICE_BADGES.includes(body.badge.trim())) {
    loginNoticeState.badge = body.badge.trim();
  }
  if (typeof body.title === 'string') {
    loginNoticeState.title = body.title.trim().slice(0, 120);
  }
  if (typeof body.body === 'string') {
    loginNoticeState.body = body.body.trim().slice(0, 2000);
  }
  if (typeof body.maintTime === 'string') {
    loginNoticeState.maintTime = body.maintTime.trim().slice(0, 80);
  }
  if (body.bumpVersion === true) {
    loginNoticeState.version = Math.max(1, Math.floor(Number(loginNoticeState.version) || 1)) + 1;
  }
  loginNoticeState.updatedAt = Date.now();
  loginNoticeState.updatedBy = '교사';
  saveLoginNoticeState();

  const payload = getPublicLoginNoticePayload();
  io.emit('login_notice_updated', payload);
  return res.json({ success: true, notice: payload });
});

app.get('/api/weather', (req, res) => {
  res.json({ success: true, weather: getPublicWeatherPayload() });
});

app.post('/api/admin/weather', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  let targetId = typeof body.weatherId === 'string' ? body.weatherId.trim() : campusWeatherState.id;
  if (targetId === 'random') {
    targetId = rollNextCampusWeather(campusWeatherState.id);
  }
  if (!CAMPUS_WEATHERS.some(w => w.id === targetId)) {
    return res.status(400).json({ success: false, error: '지원하지 않는 날씨 ID입니다.' });
  }
  const locked = typeof body.locked === 'boolean' ? body.locked : campusWeatherState.locked;
  const forceNewCycle = (body.weatherId === 'random') || (targetId !== campusWeatherState.id) || (targetId === 'rain' && body.rerollPuddles);
  const weather = applyCampusWeather(targetId, { locked, forceNewCycle });
  return res.json({ success: true, weather });
});

app.post('/api/admin/server-gate', requireTeacherHttp, async (req, res) => {
  const body = parseJsonBody(req.body);
  if (typeof body.isOpen !== 'boolean') {
    return res.status(400).json({ success: false, error: 'isOpen 값이 필요합니다.' });
  }
  const closing = !body.isOpen;
  const payload = applyServerGateStateChange(body.isOpen, body.message || '', '교사', {
    skipAutoSheetBackup: closing // 아래에서 직접 await 후 결과를 교사에게 응답으로 전달
  });
  let sheetBackup = null;
  if (closing && isGoogleSheetsReady()) {
    sheetBackup = await scheduleSheetBackupOnServerClose('교사 서버 닫기 자동 백업');
  }
  return res.json({ success: true, ...payload, sheetBackup });
});

app.post('/api/admin/auth-settings', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  if (typeof body.allowEmergencyStudentLogin === 'boolean') {
    serverGateState.allowEmergencyStudentLogin = body.allowEmergencyStudentLogin;
  }
  if (typeof body.requireRosterWhitelist === 'boolean') {
    serverGateState.requireRosterWhitelist = body.requireRosterWhitelist;
  }
  serverGateState.updatedAt = Date.now();
  serverGateState.updatedBy = '교사';
  saveServerGateState();

  io.emit('server_state_changed', getPublicServerGatePayload());
  return res.json({ success: true, ...getPublicServerGatePayload() });
});

app.post('/api/admin/rename-student-id', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const oldStudentId = String(body.oldStudentId || '').trim();
  const newStudentId = String(body.newStudentId || '').trim();
  const newName = String(body.newName || '').trim();
  if (!isValidStudentIdKey(oldStudentId) || !isValidStudentIdKey(newStudentId)) {
    return res.status(400).json({ success: false, error: '기존 학번과 새 학번을 올바르게 입력해 주세요.' });
  }

  const all = getStudentsProgress();
  if (!hasOwn(all, oldStudentId)) {
    return res.status(404).json({ success: false, error: '기존 학번의 저장 데이터를 찾을 수 없습니다.' });
  }
  if (oldStudentId !== newStudentId && hasOwn(all, newStudentId)) {
    return res.status(409).json({ success: false, error: `이미 [${newStudentId}] 학번 데이터가 존재합니다.` });
  }

  clearPendingSheetSync(oldStudentId);

  const record = {
    ...all[oldStudentId],
    studentId: newStudentId,
    ...(newName ? { name: newName } : {}),
    updatedAt: Date.now()
  };
  if (oldStudentId !== newStudentId) {
    delete all[oldStudentId];
  }
  all[newStudentId] = record;
  saveStudentsProgress(all, true);
  scheduleSheetStudentSync(newStudentId);
  if (oldStudentId !== newStudentId && isGoogleSheetsReady() && googleSheetsConfig.autoPushChanges) {
    callGoogleAppsScript({ action: 'deleteOne', studentId: oldStudentId }, 4000).catch(() => {});
  }

  revokedStudentBefore.set(oldStudentId, Date.now());
  for (const [tok, sess] of activeStudentSessions.entries()) {
    if (sess.studentId === oldStudentId) activeStudentSessions.delete(tok);
  }

  const deletedMap = getDeletedStudents();
  if (hasOwn(deletedMap, newStudentId)) {
    delete deletedMap[newStudentId];
    saveDeletedStudents(deletedMap);
  }

  const matchingSockets = Object.values(players).filter(p => p.studentId === oldStudentId);
  if (matchingSockets.length > 0) {
    const newStudentAuthToken = issueTimedToken(activeStudentSessions, {
      studentId: newStudentId,
      email: record.email || '',
      name: record.name || ''
    }, 24 * 3600 * 1000);
    for (const activeStudent of matchingSockets) {
      activeStudent.studentId = newStudentId;
      if (newName) activeStudent.name = newName;
      io.to(activeStudent.id).emit('student_progress_sync_from_admin', {
        ...sanitizeStudentProgressForPublic(record),
        studentId: newStudentId,
        previousStudentId: oldStudentId,
        studentAuthToken: newStudentAuthToken
      });
    }
    broadcastStudentList();
  }

  return res.json({ success: true, studentId: newStudentId, progress: sanitizeStudentProgressForPublic(record) });
});

app.post('/api/admin/reset-student-pin', requireTeacherHttp, async (req, res) => {
  const body = parseJsonBody(req.body);
  const studentId = String(body.studentId || '').trim();
  const newPin = body.newPin !== undefined && body.newPin !== null ? String(body.newPin).trim() : '';
  if (!studentId) return res.status(400).json({ success: false, error: 'Missing studentId' });

  const all = getStudentsProgress();
  if (!all[studentId]) {
    return res.status(404).json({ success: false, error: '학생 데이터를 찾을 수 없습니다.' });
  }

  if (newPin) {
    if (!/^\d{4}$/.test(newPin)) {
      return res.status(400).json({ success: false, error: '새 PIN은 숫자 4자리여야 합니다.' });
    }
    const { salt, hash } = hashStudentPin(newPin);
    all[studentId].pinSalt = salt;
    all[studentId].pinHash = hash;
    all[studentId].pinPlain = newPin;
    all[studentId].authProvider = 'pin';
  } else {
    delete all[studentId].pinHash;
    delete all[studentId].pinSalt;
    delete all[studentId].pinPlain;
  }
  all[studentId].updatedAt = Date.now();
  saveStudentsProgress(all, true);
  if (isGoogleSheetsReady()) {
    await pushSingleStudentToSheet(studentId, { clearPin: !newPin });
  }

  revokedStudentBefore.set(studentId, Date.now());
  for (const [tok, sess] of activeStudentSessions.entries()) {
    if (sess.studentId === studentId) activeStudentSessions.delete(tok);
  }

  return res.json({
    success: true,
    studentId,
    hasPinSet: !!newPin,
    pinPlain: newPin || ''
  });
});

app.get('/api/admin/roster', requireTeacherHttp, (req, res) => {
  const roster = getStudentRoster();
  const list = Object.values(roster).sort((a, b) => String(a.studentId).localeCompare(String(b.studentId)));
  return res.json({
    success: true,
    count: list.length,
    requireRosterWhitelist: !!serverGateState.requireRosterWhitelist,
    students: list
  });
});

app.post('/api/admin/roster', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const roster = body.replace ? {} : getStudentRoster();
  let added = 0;

  const addRosterRow = (sidRaw, nameRaw, emailRaw) => {
    const sid = String(sidRaw || '').trim();
    const name = String(nameRaw || '').trim();
    const email = String(emailRaw || '').trim().toLowerCase();
    if (!sid || sid === '학번' || sid === 'studentId' || !isValidStudentIdKey(sid)) return;
    roster[sid] = {
      studentId: sid,
      name,
      email
    };
    added++;
  };

  if (Array.isArray(body.entries)) {
    body.entries.forEach(item => {
      if (item && typeof item === 'object') {
        addRosterRow(item.studentId, item.name, item.email);
      }
    });
  }

  if (typeof body.csvText === 'string' && body.csvText.trim()) {
    const lines = body.csvText.split(/\r?\n/);
    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;
      const parts = trimmed.split(/[,\t;/|]+/).map(p => p.trim());
      if (parts.length >= 2) {
        addRosterRow(parts[0], parts[1], parts[2] || '');
      }
    });
  }

  if (typeof body.fileBase64 === 'string' && body.fileBase64.trim()) {
    try {
      const XLSX = require('xlsx');
      const buf = Buffer.from(body.fileBase64, 'base64');
      const wb = XLSX.read(buf, { type: 'buffer' });
      const firstSheet = wb.SheetNames[0];
      if (firstSheet) {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet], { header: 1, defval: '' });
        rows.forEach(r => {
          if (Array.isArray(r) && r.length >= 2) {
            addRosterRow(r[0], r[1], r[2] || '');
          }
        });
      }
    } catch (xlsxErr) {
      return res.status(400).json({ success: false, error: '엑셀/CSV 파일 파싱 오류: ' + xlsxErr.message });
    }
  }

  saveStudentRoster(roster);
  const totalCount = Object.keys(roster).length;
  return res.json({ success: true, added, count: totalCount });
});

app.post('/api/admin/roster-clear', requireTeacherHttp, (req, res) => {
  saveStudentRoster({});
  return res.json({ success: true, count: 0 });
});

app.get('/api/admin/sheets/config', requireTeacherHttp, (req, res) => {
  return res.json({
    success: true,
    config: {
      ...googleSheetsConfig,
      isReady: isGoogleSheetsReady()
    },
    codeGs: buildCustomizedAppsScriptCode()
  });
});

app.post('/api/admin/sheets/config', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  let rawWebAppUrl = typeof body.webAppUrl === 'string' ? body.webAppUrl.trim() : undefined;
  if (typeof body.spreadsheetId === 'string' && body.spreadsheetId.trim()) {
    const rawId = body.spreadsheetId.trim();
    if (/script\.google\.com\/macros\//i.test(rawId)) {
      if (!rawWebAppUrl) rawWebAppUrl = rawId;
    } else {
      const matchUrl = rawId.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      googleSheetsConfig.spreadsheetId = matchUrl ? matchUrl[1] : rawId;
    }
  }
  if (typeof body.sheetName === 'string' && body.sheetName.trim()) {
    googleSheetsConfig.sheetName = body.sheetName.trim();
  }
  if (rawWebAppUrl !== undefined) {
    if (rawWebAppUrl) {
      let parsedAppUrl = null;
      try { parsedAppUrl = new URL(rawWebAppUrl); } catch (_) {}
      if (!isAllowedSheetsUrl(parsedAppUrl)) {
        return res.status(400).json({ success: false, error: '구글 Apps Script 웹 앱 URL(https://script.google.com/...)만 허용됩니다.' });
      }
    }
    googleSheetsConfig.webAppUrl = rawWebAppUrl;
  }
  if (typeof body.syncSecret === 'string') {
    googleSheetsConfig.syncSecret = body.syncSecret.trim();
  }
  if (typeof body.syncPinOnLogin === 'boolean') {
    googleSheetsConfig.syncPinOnLogin = body.syncPinOnLogin;
  }
  if (typeof body.autoPushChanges === 'boolean') {
    googleSheetsConfig.autoPushChanges = body.autoPushChanges;
  }
  saveGoogleSheetsConfig();
  return res.json({
    success: true,
    config: { ...googleSheetsConfig, isReady: isGoogleSheetsReady() },
    codeGs: buildCustomizedAppsScriptCode()
  });
});

app.post('/api/admin/sheets/test', requireTeacherHttp, async (req, res) => {
  try {
    const result = await callGoogleAppsScript({ action: 'ping' }, 5000);
    googleSheetsConfig.lastSyncAt = Date.now();
    googleSheetsConfig.lastSyncMessage = '연결 테스트 성공';
    saveGoogleSheetsConfig();
    return res.json({ success: true, result });
  } catch (err) {
    googleSheetsConfig.lastSyncMessage = `연결 실패: ${err.message}`;
    saveGoogleSheetsConfig();
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/admin/sheets/push-all', requireTeacherHttp, async (req, res) => {
  try {
    const result = await pushAllStudentsToGoogleSheet({ reason: '교사 수동 내보내기', timeoutMs: 25000 });
    if (result && result.skipped) {
      return res.status(400).json({ success: false, error: result.reason || '시트로 내보낼 수 없습니다.' });
    }
    return res.json(result);
  } catch (err) {
    googleSheetsConfig.lastSyncMessage = `내보내기 실패: ${err.message}`;
    saveGoogleSheetsConfig();
    return res.status(400).json({ success: false, error: err.message });
  }
});

async function syncAllFromGoogleSheet({ quiet = false, forceFromSheet = false, timeoutMs = 25000 } = {}) {
  const result = await callGoogleAppsScript({ action: 'getAll' }, timeoutMs);
  const sheetRows = Array.isArray(result.rows) ? result.rows : [];
  const all = getStudentsProgress() || {};
  const now = Date.now();

  let createdCount = 0;
  let updatedCount = 0;
  let pinUpdatedCount = 0;
  let pinClearedCount = 0;
  let snapshotRestoredCount = 0;
  let skippedInvalidPinCount = 0;
  let bestCloudChamp = null;
  let bestCloudPlant = null;

  for (const row of sheetRows) {
    const sid = String((row && row.studentId) || '').trim();
    if (!sid || sid === '학번' || !isValidStudentIdKey(sid)) continue;

    const sName = String((row && row.name) || '').trim();
    const sEmail = String((row && row.email) || '').trim().toLowerCase();
    const sPin = String((row && row.pin) || '').trim();
    const snap = parseProgressSnapshotJson(row && row.progressJson);
    if (snap && snap.dailyChampionsBackup && typeof snap.dailyChampionsBackup === 'object') {
      const cand = snap.dailyChampionsBackup;
      const candCycle = String(cand.cycleKey || '');
      const candTs = Number(cand.updatedAt) || 0;
      if (candCycle && (!bestCloudChamp || candCycle > bestCloudChamp.cycleKey || (candCycle === bestCloudChamp.cycleKey && candTs > (Number(bestCloudChamp.updatedAt) || 0)))) {
        bestCloudChamp = {
          cycleKey: candCycle,
          updatedAt: candTs,
          serverRank1: cand.serverRank1 || null,
          acidRainRank1: cand.acidRainRank1 || null,
          uphillRank1: cand.uphillRank1 || null,
          serverTop3: Array.isArray(cand.serverTop3) ? cand.serverTop3 : [],
          acidRainTop3: Array.isArray(cand.acidRainTop3) ? cand.acidRainTop3 : [],
          uphillTop3: Array.isArray(cand.uphillTop3) ? cand.uphillTop3 : [],
          classRank1: cand.classRank1 || null
        };
      }
    }
    if (snap && snap.plantWaterBackup && typeof snap.plantWaterBackup === 'object') {
      const pCount = Number(snap.plantWaterBackup.waterCount);
      const pTs = Number(snap.plantWaterBackup.updatedAt) || 0;
      if (Number.isFinite(pCount) && pCount >= 0) {
        const safeCount = Math.floor(pCount);
        if (
          !bestCloudPlant ||
          pTs > bestCloudPlant.updatedAt ||
          (pTs === bestCloudPlant.updatedAt && safeCount > bestCloudPlant.waterCount)
        ) {
          bestCloudPlant = { waterCount: safeCount, updatedAt: pTs };
        }
      }
    }
    const isPin4 = /^\d{4}$/.test(sPin);
    const isResetCmd = /^(초기화|reset)$/i.test(sPin);
    if (sPin && !isPin4 && !isResetCmd) {
      skippedInvalidPinCount++;
    }

    const revokeStudentSessions = () => {
      revokedStudentBefore.set(sid, Date.now());
      for (const [tok, sess] of activeStudentSessions.entries()) {
        if (sess.studentId === sid) activeStudentSessions.delete(tok);
      }
    };

    if (hasOwn(all, sid) && all[sid]) {
      const rec = { ...all[sid] };
      const localUpdatedAt = Number(rec.updatedAt) || 0;
      const snapUpdatedAt = Number(snap && snap.updatedAt) || 0;
      const sLvNum = Number(row && row.level) || 1;
      const blockedByRollback = !forceFromSheet && ((rec.uphillRollbackV464Done && !(snap && snap.uphillRollbackV464Done)) || (rec.golemRollbackV451Done && !(snap && snap.golemRollbackV451Done)));
      const sheetRowIsNewer = !blockedByRollback && (forceFromSheet || (sLvNum > (Number(rec.level) || 1)) || (snapUpdatedAt > localUpdatedAt) || !hasSubstantialRpgProgress(rec));
      let changed = false;
      if (mergeSnapshotIntoExistingRecord(rec, snap, { forceFromSheet })) {
        snapshotRestoredCount++;
        changed = true;
      }
      if (sName && rec.name !== sName) {
        rec.name = sName;
        changed = true;
      }
      if (sEmail && rec.email !== sEmail) {
        rec.email = sEmail;
        changed = true;
      }
      if (sheetRowIsNewer) {
        const sLv = Number(row && row.level);
        if (Number.isFinite(sLv) && sLv >= 1 && rec.level !== Math.floor(sLv)) {
          rec.level = Math.floor(sLv);
          changed = true;
        }
        const sGold = (row && row.gold !== undefined && row.gold !== '') ? Number(String(row.gold).replace(/,/g, '')) : NaN;
        if (Number.isFinite(sGold) && sGold >= -999999 && rec.gold !== Math.floor(sGold)) {
          rec.gold = Math.floor(sGold);
          changed = true;
        }
      }
      if (isPin4 && rec.pinPlain !== sPin) {
        const { salt, hash } = hashStudentPin(sPin);
        rec.pinSalt = salt;
        rec.pinHash = hash;
        rec.pinPlain = sPin;
        rec.authProvider = 'pin';
        revokeStudentSessions();
        pinUpdatedCount++;
        changed = true;
      } else if (isResetCmd && (rec.pinHash || rec.pinPlain)) {
        delete rec.pinHash;
        delete rec.pinSalt;
        delete rec.pinPlain;
        revokeStudentSessions();
        pinClearedCount++;
        changed = true;
      }
      if (changed) {
        rec.updatedAt = Math.max(now, Number(snap && snap.updatedAt) || 0);
        all[sid] = rec;
        updatedCount++;
      }
    } else {
      const newRec = {
        ...(snap || {}),
        name: sName || (snap && snap.name) || `학생_${sid}`,
        studentId: sid,
        grade: (snap && Number(snap.grade)) || (/^[123]/.test(sid) ? Number(sid[0]) : 1),
        level: Math.max(1, Number(row.level) || (snap && Number(snap.level)) || 1),
        exp: (snap && Number.isFinite(Number(snap.exp))) ? Number(snap.exp) : 0,
        gold: row.gold !== undefined && row.gold !== ''
          ? Math.max(-999999, Number(String(row.gold).replace(/,/g, '')) || 0)
          : ((snap && snap.gold !== undefined) ? Math.max(-999999, Number(snap.gold) || 0) : 10),
        email: sEmail || (snap && snap.email) || '',
        authProvider: 'pin',
        registeredAt: (snap && Number(snap.registeredAt)) || now,
        updatedAt: Math.max(now, Number(snap && snap.updatedAt) || 0)
      };
      if (snap) snapshotRestoredCount++;
      if (isPin4) {
        const { salt, hash } = hashStudentPin(sPin);
        newRec.pinSalt = salt;
        newRec.pinHash = hash;
        newRec.pinPlain = sPin;
        pinUpdatedCount++;
      }
      all[sid] = newRec;
      createdCount++;
    }
  }

  if (createdCount > 0 || updatedCount > 0) {
    saveStudentsProgress(all, true);
  }
  const todayCycle = getKstDailyCycleKey();
  const hasCurChamp = !!(dailyChatChampions && (dailyChatChampions.serverRank1 || dailyChatChampions.acidRainRank1 || dailyChatChampions.uphillRank1 || dailyChatChampions.classRank1));
  if (!LOCAL_TEACHER_ONLY && bestCloudChamp && bestCloudChamp.cycleKey === todayCycle && (dailyChatChampions.cycleKey !== todayCycle || !hasCurChamp)) {
    dailyChatChampions = bestCloudChamp;
    saveDailyChatChampions(true);
    if (io && typeof io.emit === 'function') {
      io.emit('daily_champions_update', dailyChatChampions);
    }
    console.log(`[DailyChampions] Restored snapshot from Google Sheets backup (${todayCycle})`);
  }
  if (
    !LOCAL_TEACHER_ONLY &&
    bestCloudPlant &&
    Number.isFinite(bestCloudPlant.waterCount) &&
    (plantWaterUpdatedAt === 0 || bestCloudPlant.waterCount > plantWaterCount || bestCloudPlant.updatedAt > plantWaterUpdatedAt)
  ) {
    plantWaterCount = bestCloudPlant.waterCount;
    plantWaterUpdatedAt = bestCloudPlant.updatedAt || Date.now();
    savePlantProgress(true);
    if (io && typeof io.emit === 'function') {
      io.emit('plant_water_sync', { waterCount: plantWaterCount });
    }
    console.log(`[PlantProgress] Restored waterCount=${plantWaterCount} from Google Sheets backup`);
  }
  googleSheetsConfig.lastSyncAt = Date.now();
  googleSheetsConfig.lastSyncMessage = `시트 가져오기 완료 (신규 ${createdCount}, 갱신 ${updatedCount}, 상태복원 ${snapshotRestoredCount}, PIN 변경 ${pinUpdatedCount})`;
  saveGoogleSheetsConfig();
  if (!quiet || createdCount > 0 || updatedCount > 0) {
    console.log(`[Google Sheets Sync] rows=${sheetRows.length}, created=${createdCount}, updated=${updatedCount}, snapshotRestored=${snapshotRestoredCount}, pinUpdated=${pinUpdatedCount}`);
  }
  return {
    totalRows: sheetRows.length,
    createdCount,
    updatedCount,
    snapshotRestoredCount,
    pinUpdatedCount,
    pinClearedCount,
    skippedInvalidPinCount
  };
}

app.post('/api/admin/sheets/sync-from-sheet', requireTeacherHttp, async (req, res) => {
  try {
    suppressAutoSheetHydrate = false;
    const summary = await syncAllFromGoogleSheet({ quiet: false, forceFromSheet: true, timeoutMs: 25000 });
    startupSheetHydrated = true;
    return res.json({ success: true, ...summary });
  } catch (err) {
    googleSheetsConfig.lastSyncMessage = `가져오기 실패: ${err.message}`;
    saveGoogleSheetsConfig();
    return res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/admin/delete-students-by-grade', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const gradePrefix = String(body.gradePrefix || '').trim();
  if (!['1', '2', '3'].includes(gradePrefix)) {
    return res.status(400).json({ success: false, error: '학년 구분(1, 2, 3)이 올바르지 않습니다.' });
  }
  const all = getStudentsProgress();
  const deletedMap = getDeletedStudents();
  const deletedIds = [];

  for (const sid of Object.keys(all)) {
    if (sid.startsWith(gradePrefix)) {
      deletedIds.push(sid);
      delete all[sid];
      deletedMap[sid] = Date.now();
    }
  }

  if (deletedIds.length > 0) {
    const revokeTs = Date.now();
    deletedIds.forEach(sid => {
      revokedStudentBefore.set(sid, revokeTs);
      clearPendingSheetSync(sid);
    });
    for (const [tok, sess] of activeStudentSessions.entries()) {
      if (deletedIds.includes(sess.studentId)) activeStudentSessions.delete(tok);
    }
    saveStudentsProgress(all, true);
    saveDeletedStudents(deletedMap);
    for (const p of Object.values(players)) {
      if (!p.isTeacher && deletedIds.includes(p.studentId)) {
        io.to(p.id).emit('student_progress_reset_by_admin', { studentId: p.studentId });
        p.level = 1;
        p.exp = 0;
        p.gold = 10;
      }
    }
    broadcastStudentList();
  }

  return res.json({ success: true, deletedCount: deletedIds.length, deletedIds });
});

app.get('/api/admin/juncheol-notes', requireTeacherHttp, async (req, res) => {
  if (!suppressAutoSheetHydrate && isGoogleSheetsReady() && !startupSheetHydrated) {
    try { await ensureStartupSheetHydrated(); } catch (e) {}
  }
  let all = getStudentsProgress() || {};
  if (!suppressAutoSheetHydrate && Object.keys(all).length === 0 && isGoogleSheetsReady()) {
    try {
      await syncAllFromGoogleSheet({ quiet: true, timeoutMs: 25000 });
      startupSheetHydrated = true;
      all = getStudentsProgress() || {};
    } catch (e) {}
  }
  const notes = Object.entries(all)
    .filter(([, rec]) => rec && !rec.isTeacher && typeof rec.juncheolGuestbookNote === 'string' && rec.juncheolGuestbookNote.trim().length > 0)
    .map(([sid, rec]) => ({
      studentId: String(rec.studentId || sid || ''),
      name: String(rec.name || '학생'),
      level: Math.max(1, Number(rec.level) || 1),
      note: rec.juncheolGuestbookNote.trim(),
      updatedAt: Number(rec.juncheolNoteUpdatedAt || rec.updatedAt || 0)
    }))
    .sort((a, b) => (b.updatedAt - a.updatedAt) || a.studentId.localeCompare(b.studentId));
  return res.json({ success: true, total: notes.length, notes });
});

app.get('/api/admin/all-students-progress', requireTeacherHttp, async (req, res) => {
  if (!suppressAutoSheetHydrate && isGoogleSheetsReady() && !startupSheetHydrated) {
    try { await ensureStartupSheetHydrated(); } catch (e) {}
  }
  let all = getStudentsProgress() || {};
  if (!suppressAutoSheetHydrate && Object.keys(all).length === 0 && isGoogleSheetsReady()) {
    try {
      await syncAllFromGoogleSheet({ quiet: true, timeoutMs: 25000 });
      startupSheetHydrated = true;
      all = getStudentsProgress() || {};
    } catch (e) {}
  }
  res.json({ success: true, students: all });
});

app.post('/api/admin/clear-all-students-progress', requireTeacherHttp, (req, res) => {
  const prevAll = getStudentsProgress() || {};
  const revokeTs = Date.now();
  Object.keys(prevAll).forEach(sid => revokedStudentBefore.set(sid, revokeTs));
  revokedStudentBefore.set('*', revokeTs);
  activeStudentSessions.clear();
  clearAllPendingSheetSyncs();
  suppressAutoSheetHydrate = true;
  const deletedMap = getDeletedStudents();
  Object.keys(prevAll).forEach(sid => { deletedMap[sid] = revokeTs; });
  saveDeletedStudents(deletedMap);
  saveStudentsProgress({}, true);
  Object.values(players).forEach(p => {
    if (!p.isTeacher) {
      p.level = 1;
      p.exp = 0;
      p.gold = 10;
      p.inventory = [];
      p.equipment = { weapon: null, helmet: null, armor: null, shoes: null, accessory: null, accessory2: null };
      p.isAccessory2Unlocked = false;
      io.to(p.id).emit('student_progress_reset_by_admin', { studentId: p.studentId });
    }
  });
  broadcastStudentList();
  res.json({ success: true });
});

app.post('/api/admin/delete-student-progress', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const studentId = String((body && body.studentId) || '').trim();
  if (!isValidStudentIdKey(studentId)) return res.status(400).json({ error: 'Invalid studentId' });
  const all = getStudentsProgress();
  clearPendingSheetSync(studentId);
  if (hasOwn(all, studentId)) {
    delete all[studentId];
    saveStudentsProgress(all, true);
  }
  revokedStudentBefore.set(studentId, Date.now());
  for (const [tok, sess] of activeStudentSessions.entries()) {
    if (sess.studentId === studentId) activeStudentSessions.delete(tok);
  }
  if (isGoogleSheetsReady() && googleSheetsConfig.autoPushChanges) {
    callGoogleAppsScript({ action: 'deleteOne', studentId }, 4000).catch(() => {});
  }

  // Record deleted timestamp so student client cannot resurrect from browser localStorage
  const deletedMap = getDeletedStudents();
  deletedMap[studentId] = Date.now();
  saveDeletedStudents(deletedMap);

  // If student is currently online, notify ALL their sockets immediately to clear and reset
  const activeSockets = Object.values(players).filter(p => p.studentId === studentId);
  for (const activeStudent of activeSockets) {
    io.to(activeStudent.id).emit('student_progress_reset_by_admin', { studentId });
    activeStudent.level = 1;
    activeStudent.exp = 0;
    activeStudent.gold = 10;
  }
  if (activeSockets.length > 0) {
    broadcastStudentList();
  }

  res.json({ success: true });
});

// Game State
const players = {}; // socketId -> player data
const mutedStudents = new Map(); // studentName/id -> { expiresAt, timer }
const chatLogs = []; // for teacher review

function isStudentMuted(player) {
  if (!player) return false;
  const now = Date.now();
  const keys = [player.name, player.studentId, player.id].filter(Boolean);
  for (const key of keys) {
    const entry = mutedStudents.get(key);
    if (!entry) continue;
    if (now >= entry.expiresAt) {
      if (entry.timer) clearTimeout(entry.timer);
      mutedStudents.delete(key);
    } else {
      return true;
    }
  }
  return false;
}

function setStudentMute(studentName, durationMinutes = 10) {
  if (!studentName) return;
  const mins = Math.max(1, Math.min(1440, parseInt(durationMinutes) || 10));
  const expiresAt = Date.now() + mins * 60 * 1000;
  const targetKeys = [studentName];
  Object.values(players).forEach(p => {
    if (!p.isTeacher && p.name === studentName && p.studentId && !targetKeys.includes(p.studentId)) {
      targetKeys.push(p.studentId);
    }
  });
  for (const key of targetKeys) {
    const prev = mutedStudents.get(key);
    if (prev && prev.timer) clearTimeout(prev.timer);
    const timer = setTimeout(() => {
      mutedStudents.delete(key);
      if (key === studentName) {
        io.emit('teacher_action_alert', { message: `[알림] 학생 '${studentName}'의 채팅 금지 기간(${mins}분)이 만료되어 자동 해제되었습니다.` });
        broadcastStudentList();
      }
    }, mins * 60 * 1000);
    if (typeof timer.unref === 'function') timer.unref();
    mutedStudents.set(key, { expiresAt, timer });
  }
}

function clearStudentMute(studentName) {
  if (!studentName) return;
  const targetKeys = [studentName];
  Object.values(players).forEach(p => {
    if (!p.isTeacher && p.name === studentName && p.studentId && !targetKeys.includes(p.studentId)) {
      targetKeys.push(p.studentId);
    }
  });
  for (const key of targetKeys) {
    const prev = mutedStudents.get(key);
    if (prev && prev.timer) clearTimeout(prev.timer);
    mutedStudents.delete(key);
  }
}

// ========================================================
// 1학년 3반 컴퓨터실 산성비 4석 동시 플레이 제한 (Active Seats - 전역 공유)
// ========================================================
const activeAcidRainPlayers = new Map(); // socket.id -> { studentId, name, seatIndex, joinedAt }

function broadcastAcidRainSeats() {
  // 현재 클라이언트에서 acid_rain_seats_update를 수신하지 않으므로 불필요한 전체 브로드캐스트를 생략한다.
  // 실시간 좌석 현황 UI를 연동할 때 io.emit('acid_rain_seats_update', ...)을 다시 활성화하면 된다.
}

// ========================================================
// 숭실 3v3 브롤볼 (Brawl Ball) 실시간 큐 & 매칭 상태
// ========================================================
let brawlQueue = []; // array of { socketId, studentId, name, avatar, joinedAt }
let brawlMatch = null;
let brawlTimerInterval = null;

const BRAWL_BOT_PRESETS = [
  { name: '번개 슈터', avatar: 'boy_blue', role: 'striker' },
  { name: '철벽 수비수', avatar: 'girl_yellow', role: 'defender' },
  { name: '스피드 윙어', avatar: 'boy_green', role: 'winger' },
  { name: '골든 키커', avatar: 'girl_pink', role: 'striker' },
  { name: '불꽃 태클러', avatar: 'boy_purple', role: 'defender' },
  { name: '바람 패서', avatar: 'girl_orange', role: 'midfielder' }
];

function broadcastBrawlQueue() {
  io.emit('brawl_queue_updated', {
    queue: brawlQueue.map(p => ({
      socketId: p.socketId,
      name: p.name,
      studentId: p.studentId,
      avatar: p.avatar
    })),
    count: brawlQueue.length,
    maxCount: 6,
    activeMatch: brawlMatch ? {
      matchId: brawlMatch.matchId,
      status: brawlMatch.status,
      score: brawlMatch.score,
      timeRemaining: brawlMatch.timeRemaining
    } : null
  });
}

function startBrawlMatchFromQueue(forceBots = false) {
  if (brawlMatch) return;

  let candidates = [...brawlQueue];
  if (candidates.length < 6 && forceBots) {
    let botIdx = 0;
    while (candidates.length < 6) {
      const preset = BRAWL_BOT_PRESETS[botIdx % BRAWL_BOT_PRESETS.length];
      candidates.push({
        socketId: 'bot_' + Math.random().toString(36).substring(2, 8),
        studentId: 'bot_' + (botIdx + 1),
        name: `🤖 ${preset.name}`,
        avatar: preset.avatar,
        role: preset.role,
        isBot: true
      });
      botIdx++;
    }
  }

  if (candidates.length < 6) return;

  // Select 6 players and remove real players from queue
  const matchPlayers = candidates.slice(0, 6);
  const matchedSocketIds = new Set(matchPlayers.filter(p => !p.isBot).map(p => p.socketId));
  brawlQueue = brawlQueue.filter(p => !matchedSocketIds.has(p.socketId));

  // Fisher-Yates random shuffle for 3:3 random team assignment
  for (let i = matchPlayers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [matchPlayers[i], matchPlayers[j]] = [matchPlayers[j], matchPlayers[i]];
  }

  // Blue Team (South, attacks North goal)
  const blueTeam = matchPlayers.slice(0, 3).map((p, idx) => {
    const spawns = [
      { x: 43 * 32, y: 44 * 32 },
      { x: 38 * 32, y: 42 * 32 },
      { x: 48 * 32, y: 42 * 32 }
    ];
    return {
      ...p,
      team: 'blue',
      teamIdx: idx,
      spawnX: spawns[idx].x,
      spawnY: spawns[idx].y,
      x: spawns[idx].x,
      y: spawns[idx].y
    };
  });

  // Red Team (North, attacks South goal)
  const redTeam = matchPlayers.slice(3, 6).map((p, idx) => {
    const spawns = [
      { x: 43 * 32, y: 26 * 32 },
      { x: 38 * 32, y: 28 * 32 },
      { x: 48 * 32, y: 28 * 32 }
    ];
    return {
      ...p,
      team: 'red',
      teamIdx: idx,
      spawnX: spawns[idx].x,
      spawnY: spawns[idx].y,
      x: spawns[idx].x,
      y: spawns[idx].y
    };
  });

  brawlMatch = {
    matchId: 'brawl_' + Date.now(),
    status: 'playing',
    startedAt: Date.now(),
    kickoffUntil: Date.now() + 3000,
    timeRemaining: 150, // 2분 30초
    score: { blue: 0, red: 0 },
    teams: { blue: blueTeam, red: redTeam },
    powerups: [],
    ball: {
      x: 43 * 32,
      y: 35 * 32,
      vx: 0,
      vy: 0,
      carrierId: null,
      carrierName: '',
      carrierTeam: null
    }
  };

  clearInterval(brawlTimerInterval);
  brawlTimerInterval = setInterval(() => {
    if (!brawlMatch || brawlMatch.status === 'ended') {
      clearInterval(brawlTimerInterval);
      return;
    }
    if (brawlMatch.status !== 'playing') {
      return; // Pause countdown during goal celebration
    }
    if (brawlMatch.kickoffUntil && Date.now() < brawlMatch.kickoffUntil) {
      return; // Pause match timer during 3-2-1 kickoff countdown
    }
    brawlMatch.timeRemaining--;
    io.emit('brawl_match_tick', {
      timeRemaining: brawlMatch.timeRemaining,
      score: brawlMatch.score
    });

    // Server-synchronized field power-up drink spawn (every 14s, starting at 142s remaining)
    if (
      brawlMatch.timeRemaining > 0 &&
      brawlMatch.timeRemaining <= 142 &&
      (142 - brawlMatch.timeRemaining) % 14 === 0 &&
      Array.isArray(brawlMatch.powerups) &&
      brawlMatch.powerups.length < 2
    ) {
      const spawnPoints = [
        { x: 36 * 32, y: 29 * 32 },
        { x: 50 * 32, y: 29 * 32 },
        { x: 36 * 32, y: 41 * 32 },
        { x: 50 * 32, y: 41 * 32 }
      ];
      const available = spawnPoints.filter(sp => !brawlMatch.powerups.some(pw => Math.hypot(pw.x - sp.x, pw.y - sp.y) < 20));
      if (available.length > 0) {
        const spot = available[Math.floor(Math.random() * available.length)];
        const newDrink = {
          id: 'pw_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          type: Math.random() < 0.5 ? 'speed' : 'shield',
          x: spot.x,
          y: spot.y
        };
        brawlMatch.powerups.push(newDrink);
        io.emit('brawl_powerup_spawned_event', newDrink);
      }
    }

    if (brawlMatch.timeRemaining <= 0) {
      clearInterval(brawlTimerInterval);
      let winner = 'draw';
      if (brawlMatch.score.blue > brawlMatch.score.red) winner = 'blue';
      else if (brawlMatch.score.red > brawlMatch.score.blue) winner = 'red';
      endBrawlMatch(winner, '⏱️ 경기 시간 종료!');
    }
  }, 1000);

  // Sync server-side human player positions to their kickoff spawn points
  const allMatched = [...blueTeam, ...redTeam];
  for (const m of allMatched) {
    if (!m.isBot && m.socketId && players[m.socketId]) {
      const p = players[m.socketId];
      p.x = m.spawnX;
      p.y = m.spawnY;
      p.direction = (m.team === 'blue') ? 'up' : 'down';
      const roomName = `server_${p.grade}_f${p.floor}_${p.room}`;
      io.to(roomName).emit('player_moved', {
        id: p.id,
        x: p.x,
        y: p.y,
        direction: p.direction
      });
    }
  }

  // Broadcast match start
  io.emit('brawl_match_started', {
    match: brawlMatch
  });

  broadcastBrawlQueue();
}

function endBrawlMatch(winnerTeam, reason = '경기 종료') {
  if (!brawlMatch) return;
  const endedMatchId = brawlMatch.matchId;
  clearInterval(brawlTimerInterval);
  brawlMatch.status = 'ended';

  const finalScore = { ...brawlMatch.score };

  io.emit('brawl_match_ended', {
    winnerTeam,
    score: finalScore,
    reason
  });

  const resetDelay = (winnerTeam === 'aborted') ? 2500 : 4000;
  setTimeout(() => {
    if (brawlMatch && brawlMatch.matchId === endedMatchId) {
      brawlMatch = null;
      broadcastBrawlQueue();
      if (brawlQueue.length >= 6) {
        startBrawlMatchFromQueue(false);
      }
    }
  }, resetDelay);
}

// Boss Raid Event State (Teacher Controlled)
let bossRaidEvent = {
  active: false,
  stoppedByTeacher: true,
  name: '🐲 청동 드래곤',
  level: 10,
  mode: 'coop',       // 'coop' (협동 공유 체력) or 'solo' (개인별 레이드)
  unitFilter: 'ALL',  // 'ALL', 'L1', 'L2', 'L3', 'L4'
  maxHp: 3300,
  currentHp: 3300,
  atk: 45,
  def: 15,
  rewardGold: 250,
  rewardExp: 400,
  duration: 240,      // 기본 4분 제한 시간 (가죽 골렘은 3분)
  startedAt: 0,
  expiresAt: 0,
  totalHealed: 0,
  maxHealCap: 1000,
  lastHealAt: 0,
  participants: {}
};

// Global Defeated Field Monsters (농구장 & 풋살장 몬스터 글로벌 리스폰 동기화)
const defeatedFieldMobs = {};

// Master Item Catalog for Teacher Grant & Game Systems
const ALL_GAME_ITEMS = {
  // 1. Materials
  'item_wood': { name: '단단한 목재', icon: '🪵', meta: { type: 'material', effect: '장비 제작 기본 재료' } },
  'item_herb': { name: '향긋한 허브', icon: '🌿', meta: { type: 'material', effect: '물약 및 주문서 제작 재료' } },
  'item_forsythia': { name: '개나리 꽃잎', icon: '🌼', meta: { type: 'material', effect: '교화 개나리 장신구 및 주홍 물약 재료' } },
  'item_ginkgo': { name: '황금 은행잎', icon: '🍂', meta: { type: 'material', effect: '교목 은행나무 부적 · 자가 부활 주문서 제작 재료 (매점 매각 25G)' } },
  'item_boss_leather': { name: '질긴 보스의 가죽', icon: '🥋', meta: { type: 'material', effect: '가죽 골렘 전리품 · 2티어 가죽 장비 필수 재료' } },
    'item_history_essence': { name: '숭실 역사의 정수', icon: '🏛️', meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료' } },
  'item_unyielding_stone': { name: '꺾이지 않는 사명석', icon: '💎', meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 핵심 재료' } },
  'equip_heritage_blade': { name: '1897 숭실 헤리티지 소드', icon: '⚔️', meta: { type: 'equipment', slot: 'weapon', requiredLevel: 10, stats: { atk: 45, def: 0, hp: 0 }, effect: '4티어 무기 · 공격력 +45 (Lv.10 이상)' } },
  'equip_heritage_helmet': { name: '1897 숭실 헤리티지 투구', icon: '👑', meta: { type: 'equipment', slot: 'helmet', requiredLevel: 10, stats: { atk: 0, def: 20, hp: 25 }, effect: '4티어 투구 · 방어력 +20, 체력 +25 (Lv.10 이상)' } },
  'equip_heritage_armor': { name: '1897 숭실 헤리티지 갑옷', icon: '🛡️', meta: { type: 'equipment', slot: 'armor', requiredLevel: 10, stats: { atk: 0, def: 25, hp: 23 }, effect: '4티어 갑옷 · 방어력 +25, 체력 +23 (Lv.10 이상)' } },
  'equip_heritage_boots': { name: '1897 숭실 헤리티지 부츠', icon: '👟', meta: { type: 'equipment', slot: 'shoes', requiredLevel: 10, stats: { atk: 6, def: 6, hp: 15 }, effect: '4티어 신발 (Lv.10 이상)' } },
  'equip_bronze_shoes': { name: '청동 스파이크', icon: '👟', meta: { type: 'equipment', slot: 'shoes', requiredLevel: 5, stats: { atk: 5, def: 5, hp: 10 }, effect: '3티어 신발 · 숭실 역사관 보물 (Lv.5 이상)' } },
  'item_bronze_heart': { name: '청동 드래곤의 심장', icon: '❤️‍🔥', meta: { type: 'material', effect: '청동 드래곤 전리품 · 3티어 청동 장비 필수 재료' } },
  'item_golem_weakness_scroll': { name: '한강우의 골렘 연화 비책', icon: '📜', meta: { type: 'quest', isQuestItem: true, effect: '' } },
  'item_developer_will': { name: '개발자의 의지', icon: '🌟', meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '생명의 만개목 비밀 정원에서 전해받은 개발자의 의지' } },
  'item_cafeteria_key': { name: '급식실 열쇠', icon: '🔑', meta: { type: 'quest', isQuestItem: true, effect: '급식실 정문 출입용 황금 열쇠' } },
  'equip_shoes_samdidas': { name: '삼디다스 실내화', icon: '👟', meta: { type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.' } },
  'item_basketball_leather': { name: '농구공 가죽 조각', icon: '🏀', meta: { type: 'material', effect: '농구장 몬스터 전리품 · 가죽 장비 제작 재료' } },
  'item_futsal_leather': { name: '탄력있는 풋살공 가죽', icon: '⚽', meta: { type: 'material', effect: '풋살장 몬스터 전리품 · 고급 방어구 및 장비 재료' } },
  'item_perfect_exam': { name: '백점만점 시험지', icon: '💯', meta: { type: 'material', effect: '중간고사 대마왕 토벌 전리품 · 📚 시험의 제왕 호칭 교환 재료' } },
  'item_nutrition_essence': { name: '정제된 영양의 정수', icon: '🍱', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' } },
  'item_stainless_shard': { name: '특수 강화 스텐 조각', icon: '✨', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' } },
  'item_golden_laurel': { name: '황금 월계수 잎', icon: '🏵️', meta: { type: 'material', effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료' } },

  // 2. Potions & Scrolls
  'item_red_potion': { name: '빨간 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' } },
  'item_orange_potion': { name: '주홍 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' } },
  'item_clear_potion': { name: '맑은 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' } },
  'item_elixir': { name: '엘릭서', icon: '⚗️', meta: { type: 'consumable', slot: 'consumable', heal: 80, effect: '사용 시 체력(HP) +80 초대량 즉시 회복' } },
  'item_green_potion': { name: '초록 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' } },
  'item_super_green_potion': { name: '강화 초록 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 15, effect: '1분간 기본 이동속도 +15% 증가 (Lv.15+)' } },
  'item_courage_potion': { name: '용기의 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력(ATK) +5 증가' } },
  'item_protection_potion': { name: '수호의 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 방어력(DEF) +3 증가' } },
  'item_revive_scroll': { name: '부활 주문서', icon: '📜', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '쓰러진 친구를 75% 체력으로 부활 (Lv.5+)' } },
  'item_return_scroll': { name: '귀환 주문서', icon: '📜', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 3, effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동 (Lv.3+)' } },
  'item_teleport_scroll': { name: '순간이동 주문서', icon: '📜', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '각 층 복도·운동장·체육관 광장·언덕·100주년 기념관 즉시 이동 (Lv.5+)' } },
  'item_insight_tea': { name: '통찰의 허브 잎차', icon: '🍃', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 8, effect: '전투·레이드 전용 · 다음 오답 1회 반격 피해 무효 및 콤보 유지 (전투당 1회 · Lv.8+)' } },
  'item_wisdom_tea': { name: '지혜의 월계수 차', icon: '🍵', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 12, effect: '전투·레이드 전용 · 객관식 오답 2개 제거 / 주관식 첫 글자 힌트 (게이지 미소모 · Lv.12+)' } },
  'item_burst_scroll': { name: '필살 충전 주문서', icon: '⚡', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 10, effect: '전투·레이드 전용 · 필살기 게이지 즉시 풀충전 (전투당 1회 · Lv.10+)' } },
  'item_self_revive_scroll': { name: '자가 부활 주문서', icon: '🕊️', meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 12, effect: '기절 시 동료 도움 없이 제자리에서 체력 50%로 즉시 부활 (Lv.12+)' } },

  // 3. Equipment
  'equip_wood_sword': { name: '나무검', icon: '🗡️', meta: { type: 'equipment', slot: 'weapon', stats: { atk: 15, def: 0, hp: 0 }, effect: '공격력 +15' } },
  'equip_wood_helmet': { name: '나무투구', icon: '🪖', meta: { type: 'equipment', slot: 'helmet', stats: { atk: 0, def: 8, hp: 12 }, effect: '방어력 +8, 체력 +12' } },
  'equip_wood_armor': { name: '나무갑옷', icon: '🛡️', meta: { type: 'equipment', slot: 'armor', stats: { atk: 0, def: 12, hp: 10 }, effect: '방어력 +12, 체력 +10' } },
  'equip_leather_sword': { name: '가죽손잡이 세이버', icon: '🗡️', meta: { type: 'equipment', slot: 'weapon', requiredLevel: 3, stats: { atk: 22, def: 0, hp: 0 }, effect: '공격력 +22 (Lv.3 이상)' } },
  'equip_leather_helmet': { name: '가죽투구', icon: '⛑️', meta: { type: 'equipment', slot: 'helmet', requiredLevel: 3, stats: { atk: 0, def: 12, hp: 16 }, effect: '방어력 +12, 체력 +16 (Lv.3 이상)' } },
  'equip_leather_armor': { name: '가죽갑옷', icon: '🥋', meta: { type: 'equipment', slot: 'armor', requiredLevel: 3, stats: { atk: 0, def: 15, hp: 14 }, effect: '방어력 +15, 체력 +14 (Lv.3 이상)' } },
  'equip_leather_shoes': { name: '날렵한 가죽 운동화', icon: '👟', meta: { type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)' } },
  'equip_forsythia_ring': { name: '성실의 개나리 반지', icon: '🌼', meta: { type: 'equipment', slot: 'accessory', requiredLevel: 5, stats: { atk: 10, def: 5, hp: 10 }, effect: '공격력 +10, 방어력 +5, 체력 +10 (Lv.5 이상)' } },
  'equip_ginkgo_talisman': { name: '합심의 황금 은행잎 부적', icon: '🍂', meta: { type: 'equipment', slot: 'accessory', requiredLevel: 10, stats: { atk: 15, def: 5, hp: 15 }, effect: '공격력 +15, 방어력 +5, 체력 +15 (Lv.10 이상)' } },
  'equip_bronze_sword': { name: '청동검', icon: '⚔️', meta: { type: 'equipment', slot: 'weapon', requiredLevel: 5, stats: { atk: 30, def: 0, hp: 0 }, effect: '공격력 +30 (Lv.5 이상)' } },
  'equip_bronze_helmet': { name: '청동투구', icon: '🪖', meta: { type: 'equipment', slot: 'helmet', requiredLevel: 5, stats: { atk: 0, def: 14, hp: 20 }, effect: '방어력 +14, 체력 +20 (Lv.5 이상)' } },
  'equip_bronze_armor': { name: '청동갑옷', icon: '🛡️', meta: { type: 'equipment', slot: 'armor', requiredLevel: 5, stats: { atk: 0, def: 20, hp: 18 }, effect: '방어력 +20, 체력 +18 (Lv.5 이상)' } },
  'item_eval_paper': { name: 'A+ 만점 수행평가지', icon: '📜', meta: { type: 'material', effect: '케르베로스 전리품 · 수행평가 만점의 증표' } },
  'equip_omr_wand': { name: '컴싸 마법봉', icon: '🖊️', meta: { type: 'equipment', slot: 'weapon', requiredLevel: 15, stats: { atk: 60, def: 5, hp: 20 }, effect: '2층 도서관 마력 교환소 · 공격력 +60, 방어력 +5, 체력 +20 (Lv.15 이상)' } },
  'equip_immortal_blade': { name: '불멸의 열정 대검', icon: '⚔️', meta: { type: 'equipment', slot: 'weapon', requiredLevel: 15, stats: { atk: 60, def: 0, hp: 0 }, effect: '5티어 무기 · 공격력 +60 (Lv.15 이상)' } },
  'equip_immortal_helmet': { name: '불멸의 열정 투구', icon: '👑', meta: { type: 'equipment', slot: 'helmet', requiredLevel: 15, stats: { atk: 0, def: 25, hp: 30 }, effect: '5티어 투구 · 방어력 +25, 체력 +30 (Lv.15 이상)' } },
  'equip_immortal_armor': { name: '불멸의 열정 갑옷', icon: '🛡️', meta: { type: 'equipment', slot: 'armor', requiredLevel: 15, stats: { atk: 0, def: 30, hp: 30 }, effect: '5티어 갑옷 · 방어력 +30, 체력 +30 (Lv.15 이상)' } },
  'equip_immortal_shoes': { name: '불멸의 에어 농구화', icon: '👟', meta: { type: 'equipment', slot: 'shoes', requiredLevel: 15, stats: { atk: 8, def: 8, hp: 20 }, effect: '5티어 신발 · 공격력 +8, 방어력 +8, 체력 +20, 질주 +26% (Lv.15 이상)' } },
  'equip_victory_medal': { name: '승리의 월계관 메달', icon: '🏅', meta: { type: 'equipment', slot: 'accessory', requiredLevel: 15, stats: { atk: 22, def: 8, hp: 20 }, effect: '공격력 +22, 방어력 +8, 체력 +20 (Lv.15 이상)' } },
  'equip_elevator_pass': { name: '엘리베이터 작동권', icon: '🪪', meta: { type: 'quest', isQuestItem: true, effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)' } },
  'item_joshua_memo': { name: 'Joshua의 단어 메모', icon: '📝', meta: { type: 'quest', isQuestItem: true, effect: 'Joshua 선생님이 탕비실에 떨어뜨린 3학년 영어 핵심 단어장 메모' } },
  'item_okchohan_textbook': { name: '옥촣한의 사회 탐구 교재', icon: '📘', meta: { type: 'quest', isQuestItem: true, effect: '사회 옥촣한 선생님의 핵심 사회 탐구 수업 교재' } },
  'item_kimmijin_sketchbook': { name: '김진믜의 풍경화 스케치북', icon: '🎨', meta: { type: 'quest', isQuestItem: true, effect: '미술 김진믜 선생님의 섬세한 풍경화 스케치북' } },
  'item_yosunyu_usb': { name: '요션유의 알고리즘 USB', icon: '💾', meta: { type: 'quest', isQuestItem: true, effect: '정보 요션유 선생님의 파이썬 코딩과 알고리즘 강의 자료가 담긴 고속 USB' } },
  'item_career_guidebook': { name: '진로 적성 검사 안내서', icon: '📘', meta: { type: 'quest', isQuestItem: true, effect: '진로 귐즨숑 선생님의 진로 적성 검사 안내서' } },
  'equip_vintage_armband': { name: '선배의 낡은 승리 완장', icon: '🎗️', meta: { type: 'equipment', slot: 'accessory', isQuestItem: true, stats: { atk: 3, def: 3 }, effect: '공격력 +3, 방어력 +3, [특수] 모든 획득 경험치 +10% 증가 (매각 불가)' } },
  'item_tiny_exp_potion': { name: '초소형 경험치 물약', icon: '🧪', meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치(EXP) +50 상승' } },
  'item_gym_key': { name: '2학년 체육관 열쇠', icon: '🔑', meta: { type: 'quest', isQuestItem: true, effect: '교무실 20번 자리에서 찾은 2학년 체육선생님의 체육관 열쇠' } },
  'item_lost_pe_ball': { name: '분실된 수업용 농구공', icon: '🏀', meta: { type: 'quest', isQuestItem: true, effect: '죠스동(3학년 체육) 선생님의 체육관 정돈 의뢰용 수업 농구공' } },
  'item_wet_team_vests': { name: '땀에 젖은 팀 조끼 다발', icon: '🦺', meta: { type: 'quest', isQuestItem: true, effect: '죠스동(3학년 체육) 선생님의 체육관 정돈 의뢰용 팀 조끼 다발' } },
  'item_showdown_pass': { name: '쇼다운 출전 인가증', icon: '🌑', meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '체육관 2층 쇼다운(1:1 PVP) 입장 허가증' } },
  'item_soongsil_secret_gem': { name: '신비한 마력 조각', icon: '💎', meta: { type: 'quest', hiddenInCodex: true, effect: '비밀 보물상자에서 드물게 발견되는 신비한 마력 조각' } },
  'item_centennial_marble': { name: '백년 대리석 조각', icon: '🪨', meta: { type: 'material', effect: '100주년 기념관 언덕 몬스터 전리품 · 매점 매각(15G) 및 추후 기념관 제작 재료' } },
  'item_centennial_coin': { name: '백년 기념 주화', icon: '💰', meta: { type: 'material', effect: '100주년 기념관 언덕 희귀 환금 전리품 · 매점 매각 시 150G 획득' } },
  'item_lib_book_pg': { name: '잃어버린 도서관 책 (운동장)', icon: '📕', meta: { type: 'quest', isQuestItem: true, effect: '운동장 구석에서 회수한 숭실 도서관 분실 도서' } },
  'item_lib_book_of': { name: '잃어버린 도서관 책 (교무실)', icon: '📗', meta: { type: 'quest', isQuestItem: true, effect: '6층 교무실에서 회수한 숭실 도서관 분실 도서' } },
  'item_lib_book_hi': { name: '잃어버린 도서관 책 (역사관)', icon: '📘', meta: { type: 'quest', isQuestItem: true, effect: '숭실역사관에서 회수한 숭실 도서관 분실 도서' } }
};

function computeStudentCombatStats(record = {}) {
  if (record.isTeacher || record.studentId === '교사') {
    return { atk: 9999, def: 9999 };
  }
  const level = Math.max(1, Math.min(99, Number(record.level) || 1));
  const lvBonus = Math.max(0, level - 1);
  const baseAtk = 10;
  const baseDef = 2;

  let bonusAtk = 0;
  let bonusDef = 0;
  const eqMap = (record.equipment && typeof record.equipment === 'object') ? record.equipment : null;
  if (eqMap) {
    const firstAccItem = (eqMap.accessory && eqMap.accessory.item) ? eqMap.accessory.item : null;
    for (const slot of CANONICAL_EQUIP_SLOTS) {
      if (slot === 'accessory2' && !record.isAccessory2Unlocked) continue;
      const eq = eqMap[slot];
      if (!eq || !eq.item) continue;
      if (slot === 'accessory2' && firstAccItem && eq.item === firstAccItem) continue;
      const itemDef = ALL_GAME_ITEMS[eq.item];
      const canonSlot = itemDef && itemDef.meta && itemDef.meta.slot;
      if (slot === 'accessory2') {
        if (canonSlot !== 'accessory') continue;
      } else if (canonSlot && canonSlot !== slot) {
        continue;
      }
      const canonStats = (itemDef && itemDef.meta && itemDef.meta.stats)
        ? itemDef.meta.stats
        : null;
      if (canonStats) {
        bonusAtk += Number(canonStats.atk) || 0;
        bonusDef += Number(canonStats.def) || 0;
      }
      if (slot === 'weapon' && ENHANCEABLE_WEAPONS.includes(eq.item)) {
        const enhMap = record.weaponEnhancements;
        const enhLv = (enhMap && typeof enhMap === 'object')
          ? Math.max(0, Math.min(WEAPON_ENHANCE_MAX, Math.floor(Number(enhMap[eq.item]) || 0)))
          : 0;
        bonusAtk += enhLv;
      }
    }
  }

  return {
    atk: baseAtk + lvBonus + bonusAtk,
    def: baseDef + lvBonus + bonusDef
  };
}

function parseStudentClassInfo(studentId) {
  const m = String(studentId || '').trim().match(/^(\d)(\d{2})(\d{2})$/);
  if (!m) return null;
  const grade = Number(m[1]);
  const classNum = Number(m[2]);
  if (!Number.isFinite(grade) || !Number.isFinite(classNum) || grade < 1 || classNum < 1) return null;
  const classKey = `${grade}-${classNum}`;
  return {
    grade,
    classNum,
    classKey,
    label: `${grade}학년 ${classNum}반`,
    shortLabel: `${grade}-${classNum}반`
  };
}

function getLeaderboardBaseCached() {
  const now = Date.now();
  let onlineSig = '';
  for (const p of Object.values(players)) {
    if (!p || p.isTeacher || p.studentId === '교사' || !p.name) continue;
    onlineSig += `${p.studentId || p.id}:${p.level || 1}:${p.exp || 0}:${p.atk || 0}:${p.def || 0}|`;
  }
  if (leaderboardBaseCache && leaderboardBaseCache.onlineSig === onlineSig && (now - leaderboardBaseCache.builtAt) < 2000) {
    return leaderboardBaseCache;
  }

  const merged = new Map();
  const savedAll = getStudentsProgress() || {};

  for (const [sidKey, saved] of Object.entries(savedAll)) {
    if (!saved || typeof saved !== 'object') continue;
    const sid = String(saved.studentId || sidKey || '').trim();
    if (!sid || sid === '교사' || saved.isTeacher || !saved.name) continue;
    const stats = computeStudentCombatStats(saved);
    merged.set(sid, {
      id: `offline_${sid}`,
      name: String(saved.name),
      studentId: sid,
      level: Math.max(1, Number(saved.level) || 1),
      exp: Math.max(0, Number(saved.exp) || 0),
      gold: Math.max(-999999, Number(saved.gold) || 0),
      atk: stats.atk,
      def: stats.def,
      isOnline: false,
      equipment: saved.equipment || null,
      weaponEnhancements: sanitizeWeaponEnhancements(saved.weaponEnhancements),
      isAccessory2Unlocked: !!saved.isAccessory2Unlocked,
      baseAtk: saved.baseAtk,
      baseDef: saved.baseDef
    });
  }

  for (const p of Object.values(players)) {
    if (!p || p.isTeacher || p.studentId === '교사' || !p.name) continue;
    const sid = String(p.studentId || p.id || '').trim();
    if (!sid) continue;
    const prev = merged.get(sid);
    const combined = {
      ...(prev || {}),
      ...p,
      studentId: sid,
      equipment: p.equipment || (prev && prev.equipment) || null,
      weaponEnhancements: p.weaponEnhancements || (prev && prev.weaponEnhancements) || null,
      isAccessory2Unlocked: p.isAccessory2Unlocked !== undefined ? !!p.isAccessory2Unlocked : !!(prev && prev.isAccessory2Unlocked),
      baseAtk: p.baseAtk !== undefined ? p.baseAtk : (prev && prev.baseAtk),
      baseDef: p.baseDef !== undefined ? p.baseDef : (prev && prev.baseDef)
    };
    const stats = computeStudentCombatStats(combined);
    merged.set(sid, {
      id: p.id,
      name: String(p.name),
      studentId: sid,
      level: Math.max(1, Number(p.level) || 1),
      exp: Math.max(0, Number(p.exp) || 0),
      gold: Math.max(-999999, Number(p.gold) || 0),
      atk: stats.atk,
      def: stats.def,
      isOnline: true
    });
  }

  const sorted = Array.from(merged.values())
    .map(({ equipment, baseAtk, baseDef, isAccessory2Unlocked, ...entry }) => entry)
    .sort((a, b) =>
      ((b.atk + b.def) - (a.atk + a.def)) ||
      (b.level - a.level) ||
      (b.exp - a.exp) ||
      (b.atk - a.atk) ||
      (b.gold - a.gold)
    );

  const classMap = new Map();
  for (const e of sorted) {
    const cInfo = parseStudentClassInfo(e.studentId);
    if (!cInfo) continue;
    let bucket = classMap.get(cInfo.classKey);
    if (!bucket) {
      bucket = {
        classKey: cInfo.classKey,
        grade: cInfo.grade,
        classNum: cInfo.classNum,
        label: cInfo.label,
        shortLabel: cInfo.shortLabel,
        memberCount: 0,
        sumPower: 0,
        sumLevel: 0,
        sumGold: 0
      };
      classMap.set(cInfo.classKey, bucket);
    }
    bucket.memberCount += 1;
    bucket.sumPower += (Number(e.atk) || 0) + (Number(e.def) || 0);
    bucket.sumLevel += (Number(e.level) || 1);
    bucket.sumGold += (Number(e.gold) || 0);
  }

  const classRanking = Array.from(classMap.values())
    .map((b) => ({
      classKey: b.classKey,
      grade: b.grade,
      classNum: b.classNum,
      label: b.label,
      shortLabel: b.shortLabel,
      memberCount: b.memberCount,
      avgPower: b.memberCount > 0 ? Math.round((b.sumPower / b.memberCount) * 10) / 10 : 0,
      avgLevel: b.memberCount > 0 ? Math.round((b.sumLevel / b.memberCount) * 10) / 10 : 0,
      avgGold: b.memberCount > 0 ? (b.sumGold / b.memberCount) : 0
    }))
    .sort((a, b) =>
      (b.avgPower - a.avgPower) ||
      (b.avgLevel - a.avgLevel) ||
      (b.avgGold - a.avgGold) ||
      (a.grade - b.grade) ||
      (a.classNum - b.classNum)
    )
    .map(({ avgGold, ...rest }, idx) => ({ ...rest, rank: idx + 1 }));

  leaderboardBaseCache = { builtAt: now, onlineSig, sorted, classRanking };
  return leaderboardBaseCache;
}

function buildLeaderboardPayload(requesterStudentId = '', requesterSocketId = '') {
  const { sorted, classRanking } = getLeaderboardBaseCached();

  const reqSid = String(requesterStudentId || '').trim();
  let myRank = -1;
  if (reqSid || requesterSocketId) {
    myRank = sorted.findIndex(e =>
      (reqSid && e.studentId === reqSid) ||
      (requesterSocketId && e.id === requesterSocketId)
    );
    if (myRank >= 0) myRank += 1;
  }

  const reqClassInfo = parseStudentClassInfo(reqSid);
  const myClassKey = reqClassInfo ? reqClassInfo.classKey : null;

  return {
    list: sorted.slice(0, 10),
    myRank,
    totalCount: sorted.length,
    classRanking,
    myClassKey,
    dailyChampions: typeof dailyChatChampions === 'object' ? dailyChatChampions : null
  };
}

app.get('/api/leaderboard', (req, res) => {
  refreshDailyChatChampions(false);
  const sid = (req.query.studentId || '').trim();
  res.json({ success: true, ...buildLeaderboardPayload(sid) });
});

function buildUphillLeaderboardPayload(requesterStudentId = '') {
  const savedAll = getStudentsProgress() || {};
  const onlineSids = new Set();
  for (const p of Object.values(players)) {
    if (!p || p.isTeacher || p.studentId === '교사') continue;
    const psid = String(p.studentId || '').trim();
    if (psid) onlineSids.add(psid);
  }

  const entries = [];
  for (const [sidKey, saved] of Object.entries(savedAll)) {
    if (!saved || typeof saved !== 'object') continue;
    const sid = String(saved.studentId || sidKey || '').trim();
    if (!sid || sid === '교사' || saved.isTeacher || !saved.name) continue;

    const candidates = [];
    if (Number.isFinite(Number(saved.uphillBestTime)) && Number(saved.uphillBestTime) >= 5000) {
      candidates.push(Math.round(Number(saved.uphillBestTime)));
    }
    if (Array.isArray(saved.uphillTopRecords)) {
      saved.uphillTopRecords.forEach((v) => {
        const n = Number(v);
        if (Number.isFinite(n) && n >= 5000) candidates.push(Math.round(n));
      });
    }
    if (candidates.length === 0) continue;

    entries.push({
      studentId: sid,
      name: String(saved.name),
      level: Math.max(1, Number(saved.level) || 1),
      bestMs: Math.min(...candidates),
      isOnline: onlineSids.has(sid)
    });
  }

  entries.sort((a, b) => (a.bestMs - b.bestMs) || (b.level - a.level));

  const reqSid = String(requesterStudentId || '').trim();
  const idx = reqSid ? entries.findIndex((e) => e.studentId === reqSid) : -1;
  return {
    list: entries.slice(0, 10),
    myRank: idx >= 0 ? idx + 1 : -1,
    myBestMs: idx >= 0 ? entries[idx].bestMs : null,
    totalCount: entries.length,
    dailyChampion: typeof dailyChatChampions === 'object' ? dailyChatChampions.uphillRank1 : null
  };
}

app.get('/api/uphill-leaderboard', (req, res) => {
  const sid = (req.query.studentId || '').trim();
  res.json({ success: true, ...buildUphillLeaderboardPayload(sid) });
});

// =========================================================================
// 🌧️ 산성비 랭킹 & 매일 08:00 KST 말풍선 이펙트 자동 갱신 시스템
// =========================================================================
let dailyChatChampions = {
  cycleKey: '',
  updatedAt: 0,
  serverRank1: null,
  acidRainRank1: null,
  uphillRank1: null,
  serverTop3: [],
  acidRainTop3: [],
  uphillTop3: [],
  classRank1: null
};

function getKstDailyCycleKey(nowMs = Date.now()) {
  const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  const kst = new Date(nowMs + KST_OFFSET_MS);
  const mins = kst.getUTCHours() * 60 + kst.getUTCMinutes();
  // Daily snapshot resets at 08:00 KST (480 minutes after midnight)
  const effective = mins < (8 * 60)
    ? new Date(nowMs + KST_OFFSET_MS - 24 * 60 * 60 * 1000)
    : kst;
  const yyyy = effective.getUTCFullYear();
  const mm = String(effective.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(effective.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function loadDailyChatChampions() {
  if (LOCAL_TEACHER_ONLY) {
    dailyChatChampions = { cycleKey: 'local', updatedAt: Date.now(), serverRank1: null, acidRainRank1: null, uphillRank1: null, classRank1: null };
    return;
  }
  try {
    if (fs.existsSync(DAILY_CHAMPIONS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DAILY_CHAMPIONS_FILE, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        const hasUphillSchema = Object.prototype.hasOwnProperty.call(parsed, 'uphillRank1');
        dailyChatChampions = {
          cycleKey: hasUphillSchema ? String(parsed.cycleKey || '') : '',
          updatedAt: Number(parsed.updatedAt) || 0,
          serverRank1: parsed.serverRank1 || null,
          acidRainRank1: parsed.acidRainRank1 || null,
          uphillRank1: parsed.uphillRank1 || null,
          serverTop3: Array.isArray(parsed.serverTop3) ? parsed.serverTop3 : [],
          acidRainTop3: Array.isArray(parsed.acidRainTop3) ? parsed.acidRainTop3 : [],
          uphillTop3: Array.isArray(parsed.uphillTop3) ? parsed.uphillTop3 : [],
          classRank1: parsed.classRank1 || null
        };
      }
    }
  } catch (e) {
    console.warn('[DailyChampions] Load warning:', e && e.message ? e.message : e);
  }
}

function saveDailyChatChampions(immediate = false) {
  if (LOCAL_TEACHER_ONLY) return;
  const mySeq = ++dailyChampionsWriteSeq;
  dailyChampionsDirty = true;
  if (immediate) {
    try {
      writeJsonAtomicSync(DAILY_CHAMPIONS_FILE, dailyChatChampions);
      dailyChampionsDirty = false;
    } catch (e) {
      console.error('[DailyChampions] Sync save error:', e && e.message ? e.message : e);
    }
    return;
  }
  const payload = JSON.stringify(dailyChatChampions, null, 2);
  const tmpPath = `${DAILY_CHAMPIONS_FILE}.async.${mySeq}.tmp`;
  fs.writeFile(tmpPath, payload, 'utf8', (writeErr) => {
    if (writeErr) {
      console.error('[DailyChampions] Async write error:', writeErr && writeErr.message ? writeErr.message : writeErr);
      return;
    }
    if (mySeq !== dailyChampionsWriteSeq) {
      fs.unlink(tmpPath, () => {});
      return;
    }
    fs.rename(tmpPath, DAILY_CHAMPIONS_FILE, (renameErr) => {
      if (renameErr) {
        console.error('[DailyChampions] Async rename error:', renameErr && renameErr.message ? renameErr.message : renameErr);
        fs.unlink(tmpPath, () => {});
        return;
      }
      if (mySeq === dailyChampionsWriteSeq) {
        dailyChampionsDirty = false;
      }
    });
  });
}

function backupDailyChampionsToSheetAnchor(snapshot) {
  if (LOCAL_TEACHER_ONLY || !isGoogleSheetsReady() || !snapshot || !snapshot.cycleKey) return;
  const all = getStudentsProgress() || {};
  let anchorSid = (snapshot.serverRank1 && snapshot.serverRank1.studentId && hasOwn(all, snapshot.serverRank1.studentId))
    ? snapshot.serverRank1.studentId
    : null;
  if (!anchorSid) {
    anchorSid = Object.keys(all).find(k => k && k !== '교사' && all[k] && !all[k].isTeacher);
  }
  if (!anchorSid || !all[anchorSid]) return;
  all[anchorSid].dailyChampionsBackup = {
    cycleKey: snapshot.cycleKey,
    updatedAt: Number(snapshot.updatedAt) || Date.now(),
    serverRank1: snapshot.serverRank1 || null,
    acidRainRank1: snapshot.acidRainRank1 || null,
    uphillRank1: snapshot.uphillRank1 || null,
    serverTop3: Array.isArray(snapshot.serverTop3) ? snapshot.serverTop3 : [],
    acidRainTop3: Array.isArray(snapshot.acidRainTop3) ? snapshot.acidRainTop3 : [],
    uphillTop3: Array.isArray(snapshot.uphillTop3) ? snapshot.uphillTop3 : [],
    classRank1: snapshot.classRank1 || null
  };
  saveStudentsProgress(all);
  scheduleSheetStudentSync(anchorSid);
}

function buildAcidRainLeaderboardPayload(requesterStudentId = '') {
  const savedAll = getStudentsProgress() || {};
  const onlineSids = new Set();
  for (const p of Object.values(players)) {
    if (!p || p.isTeacher || p.studentId === '교사') continue;
    const psid = String(p.studentId || '').trim();
    if (psid) onlineSids.add(psid);
  }

  const entries = [];
  for (const [sidKey, saved] of Object.entries(savedAll)) {
    if (!saved || typeof saved !== 'object') continue;
    const sid = String(saved.studentId || sidKey || '').trim();
    if (!sid || sid === '교사' || saved.isTeacher || !saved.name) continue;

    const questScore = Number(saved.quests && saved.quests.quest_okchohan_social && saved.quests.quest_okchohan_social.acidRainScore) || 0;
    const bestScore = Math.max(Number(saved.acidRainBestScore) || 0, questScore);
    if (bestScore <= 0) continue;

    entries.push({
      studentId: sid,
      name: String(saved.name),
      level: Math.max(1, Number(saved.level) || 1),
      exp: Math.max(0, Number(saved.exp) || 0),
      bestScore: Math.round(bestScore),
      isOnline: onlineSids.has(sid)
    });
  }

  entries.sort((a, b) => (b.bestScore - a.bestScore) || (b.level - a.level) || (b.exp - a.exp));

  const reqSid = String(requesterStudentId || '').trim();
  const idx = reqSid ? entries.findIndex((e) => e.studentId === reqSid) : -1;
  return {
    list: entries.slice(0, 10),
    myRank: idx >= 0 ? idx + 1 : -1,
    myBestScore: idx >= 0 ? entries[idx].bestScore : 0,
    totalCount: entries.length,
    dailyChampion: dailyChatChampions.acidRainRank1,
    cycleKey: dailyChatChampions.cycleKey
  };
}

function refreshDailyChatChampions(force = false) {
  if (LOCAL_TEACHER_ONLY) {
    dailyChatChampions = { cycleKey: 'local', updatedAt: Date.now(), serverRank1: null, acidRainRank1: null, uphillRank1: null, classRank1: null };
    return { updated: false, snapshot: dailyChatChampions };
  }
  if (!force && !startupSheetHydrated && isGoogleSheetsReady()) {
    return { updated: false, snapshot: dailyChatChampions };
  }
  const currentCycle = getKstDailyCycleKey();
  const hasAnyChampion = !!(dailyChatChampions.serverRank1 || dailyChatChampions.acidRainRank1 || dailyChatChampions.uphillRank1 || dailyChatChampions.classRank1);
  const hasTop3Schema = Array.isArray(dailyChatChampions.serverTop3) && Array.isArray(dailyChatChampions.acidRainTop3) && Array.isArray(dailyChatChampions.uphillTop3);
  if (!force && dailyChatChampions.cycleKey === currentCycle && hasAnyChampion && hasTop3Schema) {
    return { updated: false, snapshot: dailyChatChampions };
  }

  const srvLb = buildLeaderboardPayload('');
  const serverTop3 = (srvLb && Array.isArray(srvLb.list)) ? srvLb.list.slice(0, 3).map(u => ({
    studentId: u.studentId,
    name: u.name,
    level: u.level,
    power: (Number(u.atk) || 0) + (Number(u.def) || 0)
  })) : [];
  const topSrv = serverTop3[0] || null;
  const topClass = (srvLb && Array.isArray(srvLb.classRanking) && srvLb.classRanking[0]) ? srvLb.classRanking[0] : null;
  const arLb = buildAcidRainLeaderboardPayload('');
  const acidRainTop3 = (arLb && Array.isArray(arLb.list)) ? arLb.list.slice(0, 3).map(u => ({
    studentId: u.studentId,
    name: u.name,
    level: u.level,
    bestScore: u.bestScore
  })) : [];
  const topAr = acidRainTop3[0] || null;
  const upLb = buildUphillLeaderboardPayload('');
  const uphillTop3 = (upLb && Array.isArray(upLb.list)) ? upLb.list.slice(0, 3).map(u => ({
    studentId: u.studentId,
    name: u.name,
    level: u.level,
    bestMs: u.bestMs
  })) : [];
  const topUp = uphillTop3[0] || null;

  if (!force && !topSrv && !topAr && !topUp && !topClass) {
    return { updated: false, snapshot: dailyChatChampions };
  }

  dailyChatChampions = {
    cycleKey: currentCycle,
    updatedAt: Date.now(),
    serverRank1: topSrv,
    acidRainRank1: topAr,
    uphillRank1: topUp,
    serverTop3,
    acidRainTop3,
    uphillTop3,
    classRank1: topClass ? {
      classKey: topClass.classKey,
      label: topClass.label,
      shortLabel: topClass.shortLabel,
      avgPower: topClass.avgPower,
      memberCount: topClass.memberCount
    } : null
  };

  saveDailyChatChampions();
  backupDailyChampionsToSheetAnchor(dailyChatChampions);
  if (io && typeof io.emit === 'function') {
    io.emit('daily_champions_update', dailyChatChampions);
  }
  console.log(
    `[DailyChampions] Snapshot (${currentCycle}) -> 🔥 서버1위: ${dailyChatChampions.serverRank1 ? dailyChatChampions.serverRank1.name : '없음'}, ⚡ 산성비1위: ${dailyChatChampions.acidRainRank1 ? dailyChatChampions.acidRainRank1.name : '없음'}, 🌈 등교1위: ${dailyChatChampions.uphillRank1 ? dailyChatChampions.uphillRank1.name : '없음'}, 👑 학반1위: ${dailyChatChampions.classRank1 ? dailyChatChampions.classRank1.label : '없음'}`
  );
  return { updated: true, snapshot: dailyChatChampions };
}

function resolveChatClassBadge(player) {
  if (!player || player.isTeacher || player.studentId === '교사') return null;
  if (!dailyChatChampions || !dailyChatChampions.classRank1 || !dailyChatChampions.classRank1.classKey) return null;
  const cInfo = parseStudentClassInfo(player.studentId);
  if (!cInfo || cInfo.classKey !== dailyChatChampions.classRank1.classKey) return null;
  return dailyChatChampions.classRank1.shortLabel || `${cInfo.grade}-${cInfo.classNum}반`;
}

function resolveChatBubbleEffect(player) {
  if (!player) return 'default';
  if (player.isTeacher || player.studentId === '교사') return 'crown';
  const sid = String(player.studentId || '').trim();
  if (sid && dailyChatChampions.serverRank1 && dailyChatChampions.serverRank1.studentId === sid) {
    return 'flame';
  }
  if (sid && dailyChatChampions.acidRainRank1 && dailyChatChampions.acidRainRank1.studentId === sid) {
    return 'lightning';
  }
  if (sid && dailyChatChampions.uphillRank1 && dailyChatChampions.uphillRank1.studentId === sid) {
    return 'rainbow';
  }
  return 'default';
}

app.get('/api/acid-rain-leaderboard', (req, res) => {
  const sid = (req.query.studentId || '').trim();
  res.json({ success: true, ...buildAcidRainLeaderboardPayload(sid) });
});

app.get('/api/daily-champions', (req, res) => {
  refreshDailyChatChampions(false);
  res.json({ success: true, ...dailyChatChampions });
});

app.post('/api/admin/refresh-daily-champions', (req, res) => {
  if (!isAuthorizedTeacherHttp(req)) {
    return res.status(401).json({ success: false, error: '🔒 교사 권한이 필요합니다.' });
  }
  const result = refreshDailyChatChampions(true);
  res.json({ success: true, ...result.snapshot });
});

// =========================================================================
// 🎁 평일 짝수 정각(08~16시) 랜덤 비밀 보물상자 & 10% 비밀 보석 시스템
// =========================================================================
const TREASURE_DURATION_MS = 15 * 60 * 1000;
const TREASURE_EVEN_HOURS = new Set([8, 10, 12, 14, 16]);
const TREASURE_SPAWN_SPOTS = [
  { id: 'f7_west',   floor: 7, room: 'hallway',          x: 6,  y: 11, label: '7층 복도 서쪽' },
  { id: 'f7_mid',    floor: 7, room: 'hallway',          x: 28, y: 12, label: '7층 복도 중앙' },
  { id: 'f7_east',   floor: 7, room: 'hallway',          x: 52, y: 11, label: '7층 복도 동쪽' },
  { id: 'r701',      floor: 7, room: 'room_701',         x: 24, y: 15, label: '1학년 1반 교실' },
  { id: 'r703',      floor: 7, room: 'room_703',         x: 6,  y: 15, label: '1학년 3반 컴퓨터실' },
  { id: 'r704',      floor: 7, room: 'room_704',         x: 24, y: 15, label: '1학년 4반 도덕실' },
  { id: 'f6_west',   floor: 6, room: 'hallway',          x: 15, y: 11, label: '6층 복도 서쪽' },
  { id: 'f6_east',   floor: 6, room: 'hallway',          x: 52, y: 11, label: '6층 복도 동쪽' },
  { id: 'staff_mid', floor: 6, room: 'room_staff_office',x: 52, y: 12, label: '6층 본관 교무실' },
  { id: 'f5_mid',    floor: 5, room: 'hallway',          x: 34, y: 11, label: '5층 복도 중앙' },
  { id: 'career',    floor: 5, room: 'room_career',      x: 48, y: 14, label: '5층 진로상담실' },
  { id: 'f3_mid',    floor: 3, room: 'hallway',          x: 18, y: 10, label: '3층 복도' },
  { id: 'health',    floor: 3, room: 'room_health',      x: 6,  y: 14, label: '3층 보건실' },
  { id: 'wee',       floor: 3, room: 'room_wee',         x: 14, y: 14, label: '3층 Wee클래스' },
  { id: 'lib_west',  floor: 2, room: 'hallway',          x: 6,  y: 13, label: '2층 도서관 서가' },
  { id: 'lib_east',  floor: 2, room: 'hallway',          x: 14, y: 14, label: '2층 도서관 열람석' },
  { id: 'pg_mid',    floor: 1, room: 'playground',       x: 30, y: 38, label: '숭실 야외 운동장' },
  { id: 'pg_stands', floor: 1, room: 'playground',       x: 16, y: 16, label: '야외 스탠드 관람석' },
  { id: 'pg_bball',  floor: 1, room: 'playground',       x: 72, y: 18, label: '야외 농구장 옆' },
  { id: 'pg_futsal', floor: 1, room: 'playground',       x: 72, y: 40, label: '야외 풋살장 옆' },
  { id: 'gym_plaza', floor: 1, room: 'playground_gym',   x: 44, y: 40, label: '체육관 광장' }
];

let activeTreasureChest = null;
let lastSpawnedTreasureCycleKey = '';
let lastTreasureSpotId = '';

function getTreasureScheduleSlot(nowMs = Date.now()) {
  const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  const kst = new Date(nowMs + KST_OFFSET_MS);
  const day = kst.getUTCDay(); // 0=Sun, 1..5=Mon..Fri, 6=Sat
  const hour = kst.getUTCHours();
  const minute = kst.getUTCMinutes();
  const isWeekday = day >= 1 && day <= 5;
  const isEvenHour = TREASURE_EVEN_HOURS.has(hour);
  const inWindow = isWeekday && isEvenHour && minute < 15;
  const yyyy = kst.getUTCFullYear();
  const mm = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(kst.getUTCDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const windowStartMs = Date.UTC(yyyy, kst.getUTCMonth(), kst.getUTCDate(), hour, 0, 0) - KST_OFFSET_MS;
  return {
    inWindow,
    isWeekday,
    hour,
    minute,
    cycleKey: `${yyyy}-${mm}-${dd}_${hh}`,
    hourLabel: `${hh}:00`,
    windowStartMs,
    windowEndMs: windowStartMs + TREASURE_DURATION_MS
  };
}

function getPublicTreasureState() {
  const now = Date.now();
  if (!activeTreasureChest || !activeTreasureChest.active || now >= activeTreasureChest.expiresAt) {
    return { active: false, serverNow: now };
  }
  return {
    active: true,
    chestId: activeTreasureChest.chestId,
    cycleKey: activeTreasureChest.cycleKey,
    hourLabel: activeTreasureChest.hourLabel,
    floor: activeTreasureChest.floor,
    room: activeTreasureChest.room,
    x: activeTreasureChest.x,
    y: activeTreasureChest.y,
    spawnedAt: activeTreasureChest.spawnedAt,
    expiresAt: activeTreasureChest.expiresAt,
    serverNow: now
  };
}

function spawnTreasureChest({ cycleKey, hourLabel, expiresAt, manual = false } = {}) {
  const pool = TREASURE_SPAWN_SPOTS.filter(s => s.id !== lastTreasureSpotId);
  const pickList = pool.length > 0 ? pool : TREASURE_SPAWN_SPOTS;
  const spot = pickList[Math.floor(Math.random() * pickList.length)];
  const now = Date.now();
  lastTreasureSpotId = spot.id;
  if (cycleKey) lastSpawnedTreasureCycleKey = cycleKey;

  activeTreasureChest = {
    active: true,
    chestId: 'tc_' + now + '_' + Math.random().toString(36).slice(2, 6),
    cycleKey: cycleKey || ('manual_' + now),
    hourLabel: hourLabel || new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(11, 16),
    spotId: spot.id,
    floor: spot.floor,
    room: spot.room,
    x: spot.x,
    y: spot.y,
    label: spot.label,
    spawnedAt: now,
    expiresAt: expiresAt || (now + TREASURE_DURATION_MS)
  };

  if (io && typeof io.emit === 'function') {
    io.emit('treasure_chest_update', getPublicTreasureState());
    io.emit('chat_message', {
      system: true,
      message: `🎁 [비밀 보물상자 출현!] ${activeTreasureChest.hourLabel} 학교 어딘가에 보물상자가 나타났습니다! (제한시간 15분)`
    });
  }
  console.log(`[TreasureChest] ${manual ? 'Manual ' : ''}Spawned (${activeTreasureChest.hourLabel}) at ${spot.label} (${spot.room} x=${spot.x}, y=${spot.y})`);
  return activeTreasureChest;
}

function checkTreasureChestSchedule() {
  const now = Date.now();
  if (activeTreasureChest && activeTreasureChest.active && now >= activeTreasureChest.expiresAt) {
    const expiredLabel = activeTreasureChest.hourLabel;
    activeTreasureChest.active = false;
    if (io && typeof io.emit === 'function') {
      io.emit('treasure_chest_update', { active: false, expired: true, hourLabel: expiredLabel, serverNow: now });
      io.emit('chat_message', {
        system: true,
        message: `⌛ [${expiredLabel} 비밀 보물상자 종료] 제한시간 15분이 지나 보물상자가 사라졌습니다.`
      });
    }
    console.log(`[TreasureChest] Expired (${expiredLabel}) unclaimed.`);
  }

  const slot = getTreasureScheduleSlot(now);
  if (slot.inWindow && lastSpawnedTreasureCycleKey !== slot.cycleKey) {
    spawnTreasureChest({
      cycleKey: slot.cycleKey,
      hourLabel: slot.hourLabel,
      expiresAt: slot.windowEndMs,
      manual: false
    });
  }
}

app.get('/api/treasure-status', (req, res) => {
  checkTreasureChestSchedule();
  res.json({ success: true, ...getPublicTreasureState() });
});

app.post('/api/treasure/claim', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  if (auth.isTeacher) {
    return res.json({
      success: false,
      teacherPreview: true,
      message: '👑 교사 계정은 비밀 보물상자를 소모하지 않습니다.'
    });
  }

  const now = Date.now();
  const requestedId = String(body.chestId || '').trim();
  if (!activeTreasureChest || !activeTreasureChest.active || !requestedId || activeTreasureChest.chestId !== requestedId || now >= activeTreasureChest.expiresAt) {
    return res.status(409).json({
      success: false,
      error: '아쉽지만 다른 친구가 먼저 보물상자를 열었거나 제한시간(15분)이 종료되었습니다!'
    });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  // Strictly claim atomically so only 1 student wins nationwide
  const claimedChest = activeTreasureChest;
  activeTreasureChest.active = false;

  // 기본 확정 보상: 200G + 200 EXP
  const baseGold = 200;
  const baseExp = 200;

  // 등급별 선물 원판 서버 권위 추첨 (일반 52% · 고급 30% · 희귀 15% · 전설 3%)
  const roll = Math.random() * 100;
  let wheel;
  if (roll < 3) {
    // 🌟 전설 (3%): 신비한 마력 조각 1개 + 순간이동 주문서 1장
    wheel = {
      sliceIndex: 7,
      tier: 'legend',
      tierBadge: '🌟 전설 선물!!',
      rewardText: '💎 신비한 마력 조각 1개 + 📜 순간이동 주문서 1장!',
      bonusGold: 0,
      bonusExp: 0,
      wonGem: true,
      items: [
        { item: 'item_soongsil_secret_gem', name: '신비한 마력 조각', count: 1, icon: '💎' },
        { item: 'item_teleport_scroll', name: '순간이동 주문서', count: 1, icon: '📜' }
      ]
    };
  } else if (roll < 18) {
    // ✨ 희귀 (15%): 황금 보따리 (+300G · +200 EXP)
    wheel = {
      sliceIndex: 3,
      tier: 'rare',
      tierBadge: '✨ 희귀 선물!',
      rewardText: '💰 황금 보따리! (+300G · +200 EXP)',
      bonusGold: 300,
      bonusExp: 200,
      wonGem: false,
      items: []
    };
  } else if (roll < 48) {
    // 고급 (30%): 순간이동 주문서 1장 (15%) 또는 보너스 골드 +150G (15%)
    if (Math.random() < 0.5) {
      wheel = {
        sliceIndex: 1,
        tier: 'uncommon',
        tierBadge: '고급 선물',
        rewardText: '📜 순간이동 주문서 1장 획득!',
        bonusGold: 0,
        bonusExp: 0,
        wonGem: false,
        items: [{ item: 'item_teleport_scroll', name: '순간이동 주문서', count: 1, icon: '📜' }]
      };
    } else {
      wheel = {
        sliceIndex: 5,
        tier: 'uncommon',
        tierBadge: '고급 선물',
        rewardText: '🪙 보너스 골드 +150G 획득!',
        bonusGold: 150,
        bonusExp: 0,
        wonGem: false,
        items: []
      };
    }
  } else {
    // 일반 (52%): 맑은 물약 2개 (26%) 또는 초소형 경험치 물약 2개 (26%)
    if (Math.random() < 0.5) {
      wheel = {
        sliceIndex: Math.random() < 0.5 ? 0 : 4,
        tier: 'common',
        tierBadge: '일반 선물',
        rewardText: '🧪 맑은 물약 2개 획득!',
        bonusGold: 0,
        bonusExp: 0,
        wonGem: false,
        items: [{ item: 'item_clear_potion', name: '맑은 물약', count: 2, icon: '🧪' }]
      };
    } else {
      wheel = {
        sliceIndex: Math.random() < 0.5 ? 2 : 6,
        tier: 'common',
        tierBadge: '일반 선물',
        rewardText: '✨ 초소형 경험치 물약 2개 (+100 EXP) 획득!',
        bonusGold: 0,
        bonusExp: 0,
        wonGem: false,
        items: [{ item: 'item_tiny_exp_potion', name: '초소형 경험치 물약', count: 2, icon: '✨' }]
      };
    }
  }

  const goldGained = baseGold + (wheel.bonusGold || 0);
  const totalBaseExp = baseExp + (wheel.bonusExp || 0);
  record.gold = Math.min(9999999, (Number(record.gold) || 0) + goldGained);
  const expGained = applyServerExpAndLevelUp(record, totalBaseExp);
  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  for (const it of wheel.items) {
    addServerInventoryItem(record.inventory, it.item, it.name, it.count, it.icon);
  }
  const wonGem = !!wheel.wonGem;
  record.updatedAt = Date.now();

  saveStudentsProgress(all);
  scheduleSheetStudentSync(auth.studentId);

  for (const activeStudent of Object.values(players)) {
    if (activeStudent && activeStudent.studentId === auth.studentId) {
      activeStudent.gold = record.gold;
      activeStudent.level = record.level;
      activeStudent.exp = record.exp;
    }
  }

  const winnerName = String(record.name || '학생');
  const tierNote = (wheel.tier === 'legend' || wheel.tier === 'rare')
    ? ` (${wheel.tierBadge} ${wheel.rewardText})`
    : ` (${wheel.tierBadge})`;
  if (io && typeof io.emit === 'function') {
    io.emit('treasure_chest_claimed', {
      chestId: claimedChest.chestId,
      hourLabel: claimedChest.hourLabel,
      winnerName,
      winnerStudentId: auth.studentId,
      wonGem,
      gemName: '신비한 마력 조각',
      tier: wheel.tier,
      tierBadge: wheel.tierBadge,
      rewardText: wheel.rewardText
    });
    io.emit('treasure_chest_update', { active: false, serverNow: Date.now() });
    io.emit('chat_message', {
      system: true,
      message: `🎉 [비밀 보물상자 발견!] ${winnerName} 학생이 ${claimedChest.hourLabel} 보물상자를 가장 먼저 찾아냈습니다!${tierNote}`
    });
  }

  console.log(`[TreasureChest] Claimed by ${winnerName}(${auth.studentId}) at ${claimedChest.label} | tier=${wheel.tier} | gold=${goldGained} | exp=${expGained}`);
  res.json({
    success: true,
    baseGold,
    baseExp,
    goldGained,
    expGained,
    wonGem,
    gemName: '신비한 마력 조각',
    wheel,
    progress: sanitizeStudentProgressForPublic(record)
  });
});

app.post('/api/admin/treasure/spawn', (req, res) => {
  if (!isAuthorizedTeacherHttp(req)) {
    return res.status(401).json({ success: false, error: '🔒 교사 권한이 필요합니다.' });
  }
  const chest = spawnTreasureChest({ manual: true });
  res.json({
    success: true,
    ...getPublicTreasureState(),
    spotLabel: chest.label
  });
});

app.post('/api/admin/treasure/clear', (req, res) => {
  if (!isAuthorizedTeacherHttp(req)) {
    return res.status(401).json({ success: false, error: '🔒 교사 권한이 필요합니다.' });
  }
  if (activeTreasureChest) activeTreasureChest.active = false;
  if (io && typeof io.emit === 'function') {
    io.emit('treasure_chest_update', { active: false, serverNow: Date.now() });
  }
  res.json({ success: true });
});

// =========================================================================
// 🔒 Server-Authoritative Economy / Crafting / Quest / Safe APIs
// =========================================================================
const SERVER_MAX_LEVEL = 100;

const SERVER_STORE_BUY_ITEMS = {
  'item_red_potion': { id: 'item_red_potion', name: '빨간 물약', icon: '🧪', price: 30, meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' } },
  'item_orange_potion': { id: 'item_orange_potion', name: '주홍 물약', icon: '🧪', price: 80, requiredLevel: 5, meta: { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' } },
  'item_clear_potion': { id: 'item_clear_potion', name: '맑은 물약', icon: '🧪', price: 150, requiredLevel: 10, meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' } },
  'item_green_potion': { id: 'item_green_potion', name: '초록 물약', icon: '🧪', price: 80, requiredLevel: 5, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' } },
  'item_revive_scroll': { id: 'item_revive_scroll', name: '부활 주문서', icon: '📜', price: 100, requiredLevel: 5, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '쓰러진 친구를 75% 체력으로 부활 (Lv.5+)' } },
  'item_return_scroll': { id: 'item_return_scroll', name: '귀환 주문서', icon: '📜', price: 50, requiredLevel: 3, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 3, effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동 (Lv.3+)' } },
  'item_teleport_scroll': { id: 'item_teleport_scroll', name: '순간이동 주문서', icon: '📜', price: 250, requiredLevel: 5, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '각 층 복도·운동장·체육관 광장·언덕·100주년 기념관 즉시 이동 (Lv.5+)' } }
};

const ENHANCEABLE_WEAPONS = ['equip_immortal_blade', 'equip_omr_wand'];
const WEAPON_ENHANCE_RATES = [100, 90, 80, 70, 60, 50, 35, 20, 10]; // +0->+1 .. +8->+9 (하드코어 절충안)
const WEAPON_ENHANCE_MAX = 9;
function sanitizeWeaponEnhancements(raw) {
  const out = { equip_immortal_blade: 0, equip_omr_wand: 0 };
  if (raw && typeof raw === 'object') {
    for (const id of ENHANCEABLE_WEAPONS) {
      const v = Math.floor(Number(raw[id]) || 0);
      out[id] = Math.max(0, Math.min(WEAPON_ENHANCE_MAX, v));
    }
  }
  return out;
}

// ✨ Lv.15 개방 1학년 6반 골드 코스튬 상점 공식 카탈로그 (순수 외형 · 50G/100G 단위)
const COSTUME_MIN_LEVEL = 15;
const SERVER_COSTUME_CATALOG = {
  // 모자 · 안경 (6종)
  glasses_cool: { id: 'glasses_cool', cat: 'head', name: '🕶️ 시크 선글라스', price: 800, desc: '깔끔한 올블랙 선글라스' },
  hat_cap:      { id: 'hat_cap',      cat: 'head', name: '🧢 스트릿 볼캡',   price: 850, desc: '네이비·화이트 캐주얼 캡모자' },
  hat_headset:  { id: 'hat_headset',  cat: 'head', name: '🎧 게이밍 헤드셋', price: 1150, desc: '네온 블루 포인트 헤드셋' },
  hat_grad:     { id: 'hat_grad',     cat: 'head', name: '🎓 숭실 학사모',   price: 1450, desc: '황금 술 달린 우등생 학사모' },
  hat_fedora:   { id: 'hat_fedora',   cat: 'head', name: '🤠 탐험가 중절모', price: 1750, desc: '모험가 감성 브라운 페도라' },
  hat_crown:    { id: 'hat_crown',    cat: 'head', name: '👑 황금 미니 왕관', price: 2400, desc: '코스튬 상점 최고급 반짝 왕관' },
  // 스페셜 의상 (6종)
  out_soccer:   { id: 'out_soccer',   cat: 'outfit', name: '⚽ 숭실 축구부 저지', price: 900, desc: '화이트·블루 학교 축구 유니폼' },
  out_varsity:  { id: 'out_varsity',  cat: 'outfit', name: '🧥 숭실 과잠',       price: 1300, desc: '네이비·골드 캠퍼스 야구점퍼' },
  out_hoodie:   { id: 'out_hoodie',   cat: 'outfit', name: '👕 스트릿 네온 후드', price: 1600, desc: '차콜·민트 라인 힙한 후드티' },
  out_labcoat:  { id: 'out_labcoat',  cat: 'outfit', name: '🥼 천재 연구원 가운', price: 1900, desc: '화이트 랩코트 + 네이비 넥타이' },
  out_ninja:    { id: 'out_ninja',    cat: 'outfit', name: '🥷 다크 닌자 복장',   price: 2250, desc: '붉은 머플러 + 올블랙 닌자복' },
  out_royal:    { id: 'out_royal',    cat: 'outfit', name: '🎩 로열 턱시도 정장', price: 2700, desc: '버건디·골드 최고급 정장' }
};

function sanitizeEquippedCostume(raw, ownedList = null, allowAll = false) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const ownedSet = Array.isArray(ownedList) ? new Set(ownedList) : null;
  const pick = (id, expectedCat) => {
    if (!id || typeof id !== 'string') return null;
    const item = SERVER_COSTUME_CATALOG[id];
    if (!item || item.cat !== expectedCat) return null;
    if (!allowAll && ownedSet && !ownedSet.has(id)) return null;
    return id;
  };
  return {
    head: pick(src.head, 'head'),
    outfit: pick(src.outfit, 'outfit')
  };
}

const SERVER_ITEM_SELL_PRICES = {
  'item_wood': 1, 'item_herb': 1, 'item_forsythia': 2, 'item_ginkgo': 25,
  'item_basketball_leather': 2, 'item_futsal_leather': 2, 'item_boss_leather': 15, 'item_bronze_heart': 30,
  'equip_shoes_samdidas': 20, 'item_perfect_exam': 50, 'item_eval_paper': 25,
  'equip_wood_sword': 4, 'equip_wood_helmet': 3, 'equip_wood_armor': 3,
  'equip_leather_sword': 10, 'equip_leather_helmet': 10, 'equip_leather_armor': 10, 'equip_leather_shoes': 10, 'equip_forsythia_ring': 20,
  'equip_bronze_sword': 100, 'equip_bronze_helmet': 60, 'equip_bronze_armor': 60, 'equip_ginkgo_talisman': 100,
  'item_history_essence': 5, 'item_unyielding_stone': 10,
  'equip_heritage_blade': 110, 'equip_heritage_helmet': 70, 'equip_heritage_armor': 70, 'equip_bronze_shoes': 30, 'equip_heritage_boots': 60,
  'item_nutrition_essence': 5, 'item_stainless_shard': 10,
  'equip_immortal_blade': 300, 'equip_immortal_helmet': 200, 'equip_immortal_armor': 240,
  'equip_immortal_shoes': 100, 'equip_victory_medal': 200, 'item_golden_laurel': 10,
  'item_centennial_marble': 15, 'item_centennial_coin': 150,
  'equip_omr_wand': 300, 'equip_vintage_armband': 0, 'equip_elevator_pass': 0,
  'item_golem_weakness_scroll': 0, 'item_developer_will': 0, 'item_cafeteria_key': 0, 'item_joshua_memo': 0,
  'item_okchohan_textbook': 0, 'item_kimmijin_sketchbook': 0, 'item_yosunyu_usb': 0,
  'item_career_guidebook': 0, 'item_gym_key': 0, 'item_lost_pe_ball': 0, 'item_wet_team_vests': 0
};

function getServerItemSellPrice(itemId) {
  if (Object.prototype.hasOwnProperty.call(SERVER_ITEM_SELL_PRICES, itemId)) {
    return SERVER_ITEM_SELL_PRICES[itemId];
  }
  if (itemId.startsWith('equip_bronze')) return 10;
  if (itemId.startsWith('equip_leather')) return 8;
  if (itemId.startsWith('equip_wood')) return 3;
  if (itemId.startsWith('item_')) return 2;
  return 1;
}

function getServerInventoryCount(inv, itemId) {
  if (!Array.isArray(inv)) return 0;
  const entry = inv.find(i => i && i.item === itemId);
  return entry ? (Number(entry.count) || 0) : 0;
}

const SERVER_QUEST_DEFINITIONS = {
  'quest_joshua_intro': {
    minLevel: 1,
    isComplete: (q, inv) => ((q.quizCount || 0) >= 2 && (!!q.memoCollected || getServerInventoryCount(inv, 'item_joshua_memo') > 0)),
    cleanupItems: ['item_joshua_memo'],
    rewards: [
      { type: 'gold', amount: 100 },
      { type: 'exp', amount: 100 },
      { type: 'item', itemKey: 'item_teleport_scroll', itemName: '순간이동 주문서', count: 1, icon: '📜' }
    ]
  },
  'quest_okchohan_social': {
    minLevel: 5,
    isComplete: (q, inv, rec) => (Math.max(Number(q.acidRainScore) || 0, Number(rec && rec.acidRainBestScore) || 0) >= 1000 && (!!q.textbookCollected || getServerInventoryCount(inv, 'item_okchohan_textbook') > 0)),
    cleanupItems: ['item_okchohan_textbook'],
    rewards: [
      { type: 'item', itemKey: 'item_bronze_heart', itemName: '청동 드래곤의 심장', count: 1, icon: '❤️‍🔥' },
      { type: 'gold', amount: 100 },
      { type: 'exp', amount: 100 }
    ]
  },
  'quest_kimmijin_art': {
    minLevel: 5,
    isComplete: (q, inv) => (Math.max(getServerInventoryCount(inv, 'item_forsythia'), q.forsythiaCount || 0) >= 3 && (!!q.sketchbookCollected || getServerInventoryCount(inv, 'item_kimmijin_sketchbook') > 0)),
    cleanupItems: ['item_kimmijin_sketchbook'],
    rewards: [
      { type: 'item', itemKey: 'item_forsythia', itemName: '개나리 꽃잎', count: 3, icon: '🌼' },
      { type: 'exp', amount: 100 }
    ]
  },
  'quest_yosunyu_info': {
    minLevel: 3,
    isComplete: (q, inv) => (!!q.serverInspected && (!!q.usbCollected || getServerInventoryCount(inv, 'item_yosunyu_usb') > 0)),
    cleanupItems: ['item_yosunyu_usb'],
    rewards: [
      { type: 'item', itemKey: 'item_boss_leather', itemName: '질긴 보스의 가죽', count: 1, icon: '🥋' },
      { type: 'exp', amount: 200 }
    ]
  },
  'quest_kwimjinsyong_career': {
    minLevel: 7,
    isComplete: (q, inv) => ((!!q.guidebookCollected || !!q.studentComforted || getServerInventoryCount(inv, 'item_career_guidebook') > 0) && !!q.studentComforted),
    cleanupItems: ['item_career_guidebook'],
    rewards: [
      { type: 'item', itemKey: 'item_bronze_heart', itemName: '청동 드래곤의 심장', count: 1, icon: '❤️‍🔥' },
      { type: 'exp', amount: 150 },
      { type: 'item', itemKey: 'item_courage_potion', itemName: '용기의 물약', count: 2, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력(ATK) +5 증가' } }
    ]
  },
  'quest_library_missing_books': {
    minLevel: 8,
    isComplete: (q, inv) => (
      (!!q.bookPgCollected || getServerInventoryCount(inv, 'item_lib_book_pg') > 0) &&
      (!!q.bookOfCollected || getServerInventoryCount(inv, 'item_lib_book_of') > 0) &&
      (!!q.bookHiCollected || getServerInventoryCount(inv, 'item_lib_book_hi') > 0)
    ),
    cleanupItems: ['item_lib_book_pg', 'item_lib_book_of', 'item_lib_book_hi'],
    rewards: [
      { type: 'gold', amount: 100 },
      { type: 'exp', amount: 150 }
    ]
  },
  'quest_mystery_letter': {
    minLevel: 8,
    requiresDone: 'quest_library_missing_books',
    isComplete: (q) => (!!q.clue1Found && !!q.clue2Found && !!q.clue3Found),
    cleanupItems: [],
    rewards: [
      { type: 'exp', amount: 220 },
      { type: 'gold', amount: 150 },
      { type: 'item', itemKey: 'item_history_essence', itemName: '숭실 역사의 정수', count: 2, icon: '🏛️', meta: { type: 'material', effect: '숭실역사관 몬스터 전리품 · 4티어 숭실 유산 장비 제작 핵심 재료' } },
      { type: 'item', itemKey: 'item_unyielding_stone', itemName: '꺾이지 않는 사명석', count: 1, icon: '💎', meta: { type: 'material', effect: '숭실역사관 몬스터 전리품 · 4티어 숭실 유산 장비 제작 필수 재료' } }
    ]
  },
  'quest_cafeteria_order': {
    minLevel: 10,
    isComplete: (q) => !!q.targetCalmed,
    cleanupItems: [],
    rewards: [
      { type: 'gold', amount: 150 },
      { type: 'exp', amount: 200 }
    ]
  },
  'quest_cafeteria_manners': {
    minLevel: 10,
    requiresDone: 'quest_cafeteria_order',
    isComplete: (q) => !!q.targetCalmed,
    cleanupItems: [],
    rewards: [
      { type: 'gold', amount: 100 },
      { type: 'exp', amount: 200 },
      { type: 'item', itemKey: 'item_nutrition_essence', itemName: '정제된 영양의 정수', count: 2, icon: '🍱' },
      { type: 'item', itemKey: 'item_stainless_shard', itemName: '특수 강화 스텐 조각', count: 1, icon: '✨' }
    ]
  },
  'quest_mystery_menu': {
    minLevel: 10,
    requiresDone: 'quest_cafeteria_manners',
    isComplete: (q) => (!!q.clue1Found && !!q.clue2Found && !!q.clue3Found),
    cleanupItems: [],
    rewards: [
      { type: 'exp', amount: 250 },
      { type: 'gold', amount: 180 },
      { type: 'item', itemKey: 'item_nutrition_essence', itemName: '정제된 영양의 정수', count: 2, icon: '🍱', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' } },
      { type: 'item', itemKey: 'item_stainless_shard', itemName: '특수 강화 스텐 조각', count: 1, icon: '✨', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' } }
    ]
  },
  'quest_health_emergency': {
    minLevel: 11,
    isComplete: (q, inv) => (!!q.cabinetChecked && !!q.libRecipeFound && getServerInventoryCount(inv, 'item_herb') >= 10),
    cleanupItems: [{ item: 'item_herb', count: 10 }],
    rewards: [
      { type: 'gold', amount: 120 },
      { type: 'exp', amount: 250 },
      { type: 'item', itemKey: 'item_red_potion', itemName: '빨간 물약', count: 10, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' } },
      { type: 'item', itemKey: 'item_orange_potion', itemName: '주홍 물약', count: 5, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' } },
      { type: 'item', itemKey: 'item_clear_potion', itemName: '맑은 물약', count: 3, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '체력 +40 회복' } }
    ]
  },
  'quest_wee_heart_signal': {
    minLevel: 15,
    requiresDone: 'quest_health_emergency',
    isComplete: (q) => (!!q.mailboxChecked && !!q.storageClueFound && !!q.broadcastFixed),
    cleanupItems: [],
    rewards: [
      { type: 'exp', amount: 350 },
      { type: 'item', itemKey: 'item_courage_potion', itemName: '용기의 물약', count: 1, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력(ATK) +5 증가' } },
      { type: 'item', itemKey: 'item_protection_potion', itemName: '수호의 물약', count: 1, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 방어력(DEF) +3 증가' } }
    ]
  },
  'quest_wee_hope_broadcast': {
    minLevel: 15,
    requiresDone: 'quest_wee_heart_signal',
    isComplete: (q) => (!!q.nurseCoopConfirmed && !!q.stageSpeechDone && !!q.teaCeremonyDone),
    cleanupItems: [],
    rewards: [
      { type: 'exp', amount: 300 },
      { type: 'gold', amount: 200 },
      { type: 'item', itemKey: 'item_stainless_shard', itemName: '특수 강화 스텐 조각', count: 2, icon: '✨', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' } },
      { type: 'item', itemKey: 'item_nutrition_essence', itemName: '정제된 영양의 정수', count: 4, icon: '🍱', meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' } }
    ]
  },
  'quest_pe_errand': {
    minLevel: 12,
    isComplete: (q, inv) => (!!q.keyCollected || getServerInventoryCount(inv, 'item_gym_key') >= 1),
    cleanupItems: ['item_gym_key'],
    rewards: [
      { type: 'gold', amount: 100 },
      { type: 'item', itemKey: 'item_tiny_exp_potion', itemName: '초소형 경험치 물약', count: 3, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치(EXP) +50 상승' } }
    ]
  },
  'quest_pe_court_clear': {
    minLevel: 13,
    requiresDone: 'quest_pe_errand',
    isComplete: (q) => ((Number(q.gymKillCount) || 0) >= 3),
    cleanupItems: [],
    rewards: [
      { type: 'exp', amount: 300 },
      { type: 'item', itemKey: 'item_tiny_exp_potion', itemName: '초소형 경험치 물약', count: 30, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치(EXP) +50 상승' } }
    ]
  },
  'quest_jawsdong_cleanup': {
    minLevel: 14,
    isComplete: (q, inv) => ((!!q.ballRecovered || getServerInventoryCount(inv, 'item_lost_pe_ball') > 0) && (!!q.vestsRecovered || getServerInventoryCount(inv, 'item_wet_team_vests') > 0) && !!q.storageSorted),
    cleanupItems: ['item_lost_pe_ball', 'item_wet_team_vests'],
    rewards: [
      { type: 'exp', amount: 350 },
      { type: 'gold', amount: 200 },
      { type: 'item', itemKey: 'item_tiny_exp_potion', itemName: '초소형 경험치 물약', count: 20, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치(EXP) +50 상승' } },
      { type: 'item', itemKey: 'item_golden_laurel', itemName: '황금 월계수 잎', count: 1, icon: '🏵️', meta: { type: 'material', effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료' } }
    ]
  },
  'quest_kkwong_badminton': {
    minLevel: 16,
    isComplete: (q) => ((Number(q.gymKillCount) || 0) >= 3 && !!q.quizPassed),
    cleanupItems: [],
    rewards: [
      { type: 'gold', amount: 300 },
      { type: 'exp', amount: 350 },
      { type: 'item', itemKey: 'item_green_potion', itemName: '초록 물약', count: 3, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' } },
      { type: 'item', itemKey: 'item_clear_potion', itemName: '맑은 물약', count: 3, icon: '🧪', meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' } }
    ]
  }
};

function authorizeStudentAction(req, res, targetStudentId) {
  const sid = String(targetStudentId || '').trim();
  if (!sid || sid === '교사') {
    res.status(400).json({ success: false, error: '유효한 학번이 필요합니다.' });
    return null;
  }
  if (isAuthorizedTeacherHttp(req)) {
    return { studentId: sid, isTeacher: true };
  }
  const parsedBody = parseJsonBody(req.body);
  const token = req.headers['x-student-token'] || (parsedBody && parsedBody.studentAuthToken);
  const sess = consumeValidToken(activeStudentSessions, token, false);
  if (!sess || sess.studentId !== sid) {
    res.status(401).json({ success: false, error: '🔒 학생 세션 인증이 만료되었거나 유효하지 않습니다. 다시 로그인해 주세요.' });
    return null;
  }
  return { studentId: sid, isTeacher: false, session: sess };
}

function addServerInventoryItem(inv, itemId, name, count = 1, icon = '📦', meta = {}) {
  const canon = ALL_GAME_ITEMS[itemId] || null;
  const canonMeta = (canon && canon.meta) ? canon.meta : {};
  const resolvedStats = canonMeta.stats || meta.stats || null;
  const resolvedEffect = canonMeta.effect || meta.effect || '';
  const existing = inv.find(i => i && i.item === itemId);
  if (existing) {
    existing.count = (Number(existing.count) || 0) + count;
    if (resolvedStats) existing.stats = resolvedStats;
    if (resolvedEffect) existing.effect = resolvedEffect;
  } else {
    inv.push({
      item: itemId,
      name: (canon && canon.name) || name,
      count,
      icon: (canon && canon.icon) || icon,
      type: canonMeta.type || meta.type || (itemId.startsWith('equip_') ? 'equipment' : 'material'),
      slot: canonMeta.slot || meta.slot || null,
      stats: resolvedStats,
      heal: canonMeta.heal || meta.heal || 0,
      effect: resolvedEffect
    });
  }
}

function removeServerInventoryItem(inv, equipment, itemId, count = 1) {
  const idx = inv.findIndex(i => i && i.item === itemId);
  if (idx === -1) return inv;
  inv[idx].count = (Number(inv[idx].count) || 0) - count;
  if (inv[idx].count <= 0) {
    if (equipment && typeof equipment === 'object') {
      for (const slot of Object.keys(equipment)) {
        if (equipment[slot] && equipment[slot].item === itemId) {
          equipment[slot] = null;
        }
      }
    }
    return inv.filter(i => i && i.item !== itemId);
  }
  return inv;
}

function applyServerExpAndLevelUp(record, baseAmount) {
  const curLv = Math.max(1, Number(record.level) || 1);
  if (curLv >= SERVER_MAX_LEVEL) {
    record.level = SERVER_MAX_LEVEL;
    record.exp = 0;
    return 0;
  }
  let finalAmount = Number(baseAmount) || 0;
  const eq = record.equipment || {};
  const hasVintageArmband = (
    (eq.accessory && eq.accessory.item === 'equip_vintage_armband') ||
    (eq.accessory2 && eq.accessory2.item === 'equip_vintage_armband')
  );
  if (hasVintageArmband && baseAmount > 0) {
    finalAmount += Math.max(1, Math.round(baseAmount * 0.10));
  }
  record.exp = (Number(record.exp) || 0) + finalAmount;
  record.level = curLv;
  while (record.level < SERVER_MAX_LEVEL && record.exp >= record.level * 100) {
    record.exp -= record.level * 100;
    record.level++;
  }
  if (record.level >= SERVER_MAX_LEVEL) {
    record.exp = 0;
  }
  return finalAmount;
}

function syncActivePlayerAfterMutation(studentId, record, opts = {}) {
  scheduleSheetStudentSync(studentId);
  const activeSockets = Object.values(players).filter(p => p.studentId === studentId);
  if (activeSockets.length === 0) return;
  for (const activeStudent of activeSockets) {
    activeStudent.level = record.level;
    activeStudent.gold = record.gold;
    activeStudent.exp = record.exp;
    if (record.equipment && typeof record.equipment === 'object') {
      activeStudent.equipment = record.equipment;
    }
    activeStudent.isAccessory2Unlocked = !!record.isAccessory2Unlocked;
    activeStudent.weaponEnhancements = sanitizeWeaponEnhancements(record.weaponEnhancements);
    const computed = computeStudentCombatStats({
      ...activeStudent
    });
    activeStudent.atk = computed.atk;
    activeStudent.def = computed.def;
  }
  if (!opts.deferBroadcast) {
    broadcastStudentList();
  }
}

app.post('/api/costume/buy', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const costumeId = String(body.costumeId || '').trim();
  const item = SERVER_COSTUME_CATALOG[costumeId];
  if (!item) {
    return res.status(404).json({ success: false, error: '존재하지 않는 코스튬입니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const pLevel = Math.max(1, Number(record.level) || 1);
  if (!auth.isTeacher && pLevel < COSTUME_MIN_LEVEL) {
    return res.status(403).json({ success: false, error: `🔒 Lv.${COSTUME_MIN_LEVEL} 달성 시 1-6반 골드 코스튬을 구매할 수 있습니다! (현재: Lv.${pLevel})` });
  }

  const owned = Array.isArray(record.ownedCostumes)
    ? Array.from(new Set(record.ownedCostumes.filter(id => hasOwn(SERVER_COSTUME_CATALOG, id))))
    : [];

  if (owned.includes(costumeId)) {
    const equippedCostume = sanitizeEquippedCostume(
      { ...(record.equippedCostume || {}), [item.cat]: costumeId },
      owned,
      auth.isTeacher
    );
    record.ownedCostumes = owned;
    record.equippedCostume = equippedCostume;
    record.updatedAt = Date.now();
    saveStudentsProgress(all, false);
    return res.json({
      success: true,
      alreadyOwned: true,
      gold: Math.max(-999999, Math.floor(Number(record.gold) || 0)),
      ownedCostumes: owned,
      equippedCostume,
      purchasedItem: item
    });
  }

  const curGold = Math.max(0, Math.floor(Number(record.gold) || 0));
  if (!auth.isTeacher && curGold < item.price) {
    return res.status(400).json({ success: false, error: `🪙 골드가 부족합니다! (필요: ${item.price.toLocaleString()}G, 보유: ${curGold.toLocaleString()}G)` });
  }

  const nextGold = auth.isTeacher ? curGold : (curGold - item.price);
  owned.push(costumeId);
  const nextEquipped = sanitizeEquippedCostume(
    { ...(record.equippedCostume || {}), [item.cat]: costumeId },
    owned,
    auth.isTeacher
  );

  record.gold = nextGold;
  record.ownedCostumes = owned;
  record.equippedCostume = nextEquipped;
  record.updatedAt = Date.now();
  saveStudentsProgress(all, false);
  scheduleSheetStudentSync(auth.studentId);

  const activeSockets = Object.values(players).filter(p => p.studentId === auth.studentId);
  for (const activeStudent of activeSockets) {
    activeStudent.gold = nextGold;
    activeStudent.equippedCostume = nextEquipped;
    const roomKey = `server_${activeStudent.grade}_f${activeStudent.floor}_${activeStudent.room}`;
    io.to(roomKey).emit('player_costume_updated', { id: activeStudent.id, costume: nextEquipped });
  }
  if (activeSockets.length > 0) broadcastStudentList();

  return res.json({
    success: true,
    gold: nextGold,
    ownedCostumes: owned,
    equippedCostume: nextEquipped,
    purchasedItem: item
  });
});

app.post('/api/costume/equip', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const owned = Array.isArray(record.ownedCostumes)
    ? Array.from(new Set(record.ownedCostumes.filter(id => hasOwn(SERVER_COSTUME_CATALOG, id))))
    : [];
  const nextEquipped = sanitizeEquippedCostume(body.equippedCostume, owned, auth.isTeacher);

  record.ownedCostumes = owned;
  record.equippedCostume = nextEquipped;
  record.updatedAt = Date.now();
  saveStudentsProgress(all, false);
  scheduleSheetStudentSync(auth.studentId);

  const activeSockets = Object.values(players).filter(p => p.studentId === auth.studentId);
  for (const activeStudent of activeSockets) {
    activeStudent.equippedCostume = nextEquipped;
    const roomKey = `server_${activeStudent.grade}_f${activeStudent.floor}_${activeStudent.room}`;
    io.to(roomKey).emit('player_costume_updated', { id: activeStudent.id, costume: nextEquipped });
  }

  return res.json({
    success: true,
    ownedCostumes: owned,
    equippedCostume: nextEquipped
  });
});

// 💎 2층 도서관 마력 조각 교환소 (컴싸 마법봉 / 전설 프리즘 크리스탈 오라 해금 & ON/OFF)
app.post('/api/magic-gem/exchange', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;
  const sid = auth.studentId;
  const action = String(body.action || '');
  const all = getStudentsProgress() || {};
  const rec = all[sid];
  if (!rec) return res.status(404).json({ error: '학생 기록을 찾을 수 없습니다.' });
  if (!Array.isArray(rec.inventory)) rec.inventory = [];

  const gemSlot = rec.inventory.find(i => i && i.item === 'item_soongsil_secret_gem');
  const gemCount = gemSlot ? (Number(gemSlot.count) || 0) : 0;

  if (action === 'wand') {
    if (gemCount < 1) {
      return res.status(400).json({ error: '💎 신비한 마력 조각이 1개 이상 필요합니다.' });
    }
    gemSlot.count = gemCount - 1;
    if (gemSlot.count <= 0) {
      rec.inventory = rec.inventory.filter(i => i && i.item !== 'item_soongsil_secret_gem');
    }
    const wandMeta = ALL_GAME_ITEMS['equip_omr_wand'];
    addServerInventoryItem(rec.inventory, 'equip_omr_wand', wandMeta.name, 1, wandMeta.icon, wandMeta.meta);
    rec.updatedAt = Date.now();
    saveStudentsProgress(all, false);
    scheduleSheetStudentSync(sid);
    return res.json({
      success: true,
      action: 'wand',
      inventory: rec.inventory,
      hasMagicGemAura: !!rec.hasMagicGemAura,
      magicGemAuraEnabled: !!rec.magicGemAuraEnabled,
      message: '🖊️ 컴싸 마법봉을 교환했습니다!'
    });
  }

  if (action === 'aura') {
    if (rec.hasMagicGemAura) {
      return res.status(400).json({ error: '이미 ❄️ 프리즘 크리스탈 이펙트·오라를 해금했습니다.' });
    }
    if (gemCount < 1) {
      return res.status(400).json({ error: '💎 신비한 마력 조각이 1개 이상 필요합니다.' });
    }
    gemSlot.count = gemCount - 1;
    if (gemSlot.count <= 0) {
      rec.inventory = rec.inventory.filter(i => i && i.item !== 'item_soongsil_secret_gem');
    }
    rec.hasMagicGemAura = true;
    rec.magicGemAuraEnabled = true;
    rec.magicGemGroundAuraEnabled = true;
    rec.updatedAt = Date.now();
    saveStudentsProgress(all, false);
    scheduleSheetStudentSync(sid);
    for (const [sockId, p] of Object.entries(players)) {
      if (p && p.studentId === sid) {
        p.magicGemAura = true;
        p.magicGemGroundAura = true;

    io.emit('player_aura_updated', { id: sockId, magicGemAura: true, magicGemGroundAura: true });
      }
    }
    return res.json({
      success: true,
      action: 'aura',
      inventory: rec.inventory,
      hasMagicGemAura: true,
      magicGemAuraEnabled: true,
      magicGemGroundAuraEnabled: true,
      message: '❄️ 프리즘 크리스탈 이펙트·오라를 영구 해금했습니다!'
    });
  }

  if (action === 'toggle') {
    if (!rec.hasMagicGemAura) {
      return res.status(400).json({ error: '먼저 ❄️ 프리즘 크리스탈 이펙트·오라를 해금해야 합니다.' });
    }
    const part = body.part === 'ground' ? 'ground' : 'body';
    if (part === 'ground') {
      const curGround = rec.magicGemGroundAuraEnabled !== false;
      rec.magicGemGroundAuraEnabled = (typeof body.enabled === 'boolean') ? body.enabled : !curGround;
    } else {
      const curBody = rec.magicGemAuraEnabled !== false;
      rec.magicGemAuraEnabled = (typeof body.enabled === 'boolean') ? body.enabled : !curBody;
    }
    const bodyOn = rec.magicGemAuraEnabled !== false;
    const groundOn = rec.magicGemGroundAuraEnabled !== false;
    rec.updatedAt = Date.now();
    saveStudentsProgress(all, false);
    scheduleSheetStudentSync(sid);
    for (const [sockId, p] of Object.entries(players)) {
      if (p && p.studentId === sid) {
        p.magicGemAura = bodyOn;
        p.magicGemGroundAura = groundOn;

    io.emit('player_aura_updated', { id: sockId, magicGemAura: bodyOn, magicGemGroundAura: groundOn });
      }
    }
    return res.json({
      success: true,
      action: 'toggle',
      part,
      hasMagicGemAura: true,
      magicGemAuraEnabled: bodyOn,
      magicGemGroundAuraEnabled: groundOn,
      message: part === 'ground'
        ? (groundOn ? '⭕ 오라를 적용했습니다.' : '오라를 해제했습니다.')
        : (bodyOn ? '✨ 이펙트를 적용했습니다.' : '이펙트를 해제했습니다.')
    });
  }

  return res.status(400).json({ error: '지원하지 않는 교환 작업입니다.' });
});

// 🔥 100주년 언덕길 5티어 무기 강화대 (불규칙동사 주관식 + 하드코어 절충안 100->10%)
const weaponEnhanceChallenges = new Map();
const soloBossSessions = new Map();

function normalizeVerbAnswer(v) {
  return String(v || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

app.post('/api/boss-raid/solo-start', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;
  const bossName = String(body.bossName || '').slice(0, 60);
  soloBossSessions.set(auth.studentId, { bossName, startedAt: Date.now() });
  return res.json({ success: true });
});

app.post('/api/boss-raid/solo-clear', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;
  const sid = auth.studentId;
  const sess = soloBossSessions.get(sid);
  const now = Date.now();
  if (!auth.isTeacher) {
    if (!sess || (now - sess.startedAt) < 4000) {
      return res.status(400).json({ success: false, error: '⚠️ 유효한 솔로 보스 전투 기록이 없습니다.' });
    }
  }
  const bossName = String((sess && sess.bossName) || body.bossName || '').toLowerCase();
  soloBossSessions.delete(sid);

  const all = getStudentsProgress() || {};
  const rec = all[sid];
  if (!rec) return res.status(404).json({ success: false, error: '학생 기록을 찾을 수 없습니다.' });

  if (bossName.includes('골렘') || bossName.includes('golem')) {
    rec.hasClearedFirstBoss = true;
  } else if (bossName.includes('드래곤') || bossName.includes('dragon')) {
    rec.hasClearedDragonRaid = true;
  } else if (bossName.includes('케르베로스') || bossName.includes('cerberus')) {
    rec.hasClearedCerberusRaid = true;
  } else if (bossName.includes('파멸신') || bossName.includes('기말고사') || bossName.includes('final')) {
    rec.hasClearedFinalGodRaid = true;
  }
  rec.updatedAt = now;
  saveStudentsProgress(all, false);
  scheduleSheetStudentSync(sid);
  broadcastStudentList();
  return res.json({
    success: true,
    hasClearedFirstBoss: !!rec.hasClearedFirstBoss,
    hasClearedDragonRaid: !!rec.hasClearedDragonRaid,
    hasClearedCerberusRaid: !!rec.hasClearedCerberusRaid,
    hasClearedFinalGodRaid: !!rec.hasClearedFinalGodRaid
  });
});

app.post('/api/weapon/enhance-challenge', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;
  const weaponId = String(body.weaponId || '');
  if (!ENHANCEABLE_WEAPONS.includes(weaponId)) {
    return res.status(400).json({ success: false, error: '강화할 수 없는 무기입니다.' });
  }
  if (!globalThis.IrregularVerbQuiz || typeof globalThis.IrregularVerbQuiz.pickQuestion !== 'function') {
    return res.status(500).json({ success: false, error: '퀴즈 엔진을 불러올 수 없습니다.' });
  }
  const q = globalThis.IrregularVerbQuiz.pickQuestion({ mobId: 'mem_boss_guardian', mode: 'subjective' });
  const token = crypto.randomBytes(12).toString('hex');
  weaponEnhanceChallenges.set(auth.studentId, {
    token,
    weaponId,
    fields: q.fields.map(f => ({ key: f.key, accepted: f.accepted.map(normalizeVerbAnswer) })),
    expiresAt: Date.now() + 180000
  });
  return res.json({ success: true, token, q });
});

app.post('/api/weapon/enhance', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;
  const sid = auth.studentId;
  const weaponId = String(body.weaponId || '');
  let quizPassed = false;
  if (auth.isTeacher) {
    quizPassed = !!body.quizPassed;
  } else {
    const ch = weaponEnhanceChallenges.get(sid);
    weaponEnhanceChallenges.delete(sid);
    if (!ch || ch.token !== String(body.challengeToken || '') || ch.weaponId !== weaponId || Date.now() > ch.expiresAt) {
      return res.status(400).json({ error: '⚠️ 유효한 강화 퀴즈 도전권이 없습니다. 문제를 다시 풀어주세요.' });
    }
    const answers = asPlainObject(body.answers);
    quizPassed = ch.fields.length > 0 && ch.fields.every(f => f.accepted.includes(normalizeVerbAnswer(answers[f.key])));
  }
  if (!ENHANCEABLE_WEAPONS.includes(weaponId)) {
    return res.status(400).json({ error: '강화할 수 없는 무기입니다.' });
  }
  const all = getStudentsProgress() || {};
  const rec = all[sid];
  if (!rec) return res.status(404).json({ error: '학생 기록을 찾을 수 없습니다.' });
  if (!Array.isArray(rec.inventory)) rec.inventory = [];

  const ownsInEq = rec.equipment && rec.equipment.weapon && rec.equipment.weapon.item === weaponId;
  const ownsInInv = rec.inventory.some(i => i && i.item === weaponId && (Number(i.count) || 0) > 0);
  if (!ownsInEq && !ownsInInv) {
    return res.status(400).json({ error: '보유 중인 5티어 무기만 강화할 수 있습니다.' });
  }

  rec.weaponEnhancements = sanitizeWeaponEnhancements(rec.weaponEnhancements);
  const curLv = rec.weaponEnhancements[weaponId] || 0;
  if (curLv >= WEAPON_ENHANCE_MAX) {
    return res.status(400).json({ error: `이미 최고 강화(+${WEAPON_ENHANCE_MAX})에 도달했습니다.` });
  }

  const nextLv = curLv + 1;
  const needMarble = nextLv;
  const WEAPON_ENHANCE_GOLD = [100, 200, 300, 450, 600, 800, 1000, 1300, 1600];
  const needGold = WEAPON_ENHANCE_GOLD[curLv] || (nextLv * 200);
  const rate = WEAPON_ENHANCE_RATES[curLv];
  const marbleSlot = rec.inventory.find(i => i && i.item === 'item_centennial_marble');
  const marbleCount = marbleSlot ? (Number(marbleSlot.count) || 0) : 0;
  if (marbleCount < needMarble) {
    return res.status(400).json({ error: `🪨 백년 대리석 조각이 ${needMarble}개 필요합니다. (보유: ${marbleCount}개)` });
  }
  const curGold = Math.max(0, Number(rec.gold) || 0);
  if (curGold < needGold) {
    return res.status(400).json({ error: `🪙 강화 비용 ${needGold.toLocaleString()}G가 필요합니다. (보유: ${curGold.toLocaleString()}G)` });
  }

  marbleSlot.count = marbleCount - needMarble;
  if (marbleSlot.count <= 0) {
    rec.inventory = rec.inventory.filter(i => i && i.item !== 'item_centennial_marble');
  }
  rec.gold = Math.max(0, curGold - needGold);

  if (!quizPassed) {
    rec.updatedAt = Date.now();
    saveStudentsProgress(all, false);
    syncActivePlayerAfterMutation(sid, rec);
    return res.json({
      success: true,
      outcome: 'quiz_failed',
      weaponId,
      curLv,
      newLv: curLv,
      needMarble,
      needGold,
      gold: rec.gold,
      inventory: rec.inventory,
      weaponEnhancements: rec.weaponEnhancements,
      message: `❌ 불규칙동사 오답! 대리석 ${needMarble}개와 ${needGold.toLocaleString()}G가 소모되었습니다.`
    });
  }

  const ok = (Math.random() * 100) < rate;
  if (ok) {
    rec.weaponEnhancements[weaponId] = nextLv;
    for (const [sockId, p] of Object.entries(players)) {
      if (p && p.studentId === sid) {
        p.weaponEnhancements = { ...rec.weaponEnhancements };
        io.emit('player_enhance_updated', { id: sockId, weaponEnhancements: p.weaponEnhancements });
      }
    }
  }
  rec.updatedAt = Date.now();
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(sid, rec);
  return res.json({
    success: true,
    outcome: ok ? 'enhanced' : 'failed',
    weaponId,
    curLv,
    newLv: rec.weaponEnhancements[weaponId],
    needMarble,
    needGold,
    gold: rec.gold,
    rate,
    inventory: rec.inventory,
    weaponEnhancements: rec.weaponEnhancements,
    message: ok
      ? `🔥 강화 성공! +${nextLv} 달성! (공격력 +1)`
      : `💨 강화 실패... 대리석 ${needMarble}개와 ${needGold.toLocaleString()}G가 소모되었습니다.`
  });
});

app.post('/api/craft', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const recipeId = String(body.recipeId || '').trim();
  const multiplier = Number(body.multiplier || 1);
  const assembled = String(body.assembled || '').trim();

  if (!Number.isInteger(multiplier) || multiplier < 1 || multiplier > 20) {
    return res.status(400).json({ success: false, error: '유효하지 않은 제작 수량입니다. (1~20)' });
  }

  const latestRecipes = loadCraftRecipesSafe(null);
  if (!latestRecipes) {
    return res.status(500).json({ success: false, error: '제작 레시피 데이터를 불러오지 못했습니다.' });
  }
  const recipe = latestRecipes.find(r => r.id === recipeId);
  if (!recipe) {
    return res.status(404).json({ success: false, error: '존재하지 않는 제작 레시피입니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const pLevel = Math.max(1, Number(record.level) || 1);
  const pGrade = Math.max(1, Number(record.grade) || 1);
  if (!auth.isTeacher && recipe.gradeLevel && pGrade < recipe.gradeLevel) {
    return res.status(403).json({ success: false, error: '해당 학년에서는 제작할 수 없는 레시피입니다.' });
  }
  if (!auth.isTeacher && recipe.requiredLevel && pLevel < recipe.requiredLevel) {
    return res.status(403).json({ success: false, error: `레벨이 부족합니다! (필요: Lv.${recipe.requiredLevel}, 현재: Lv.${pLevel})` });
  }
  if (!auth.isTeacher && recipe.requiresElevatorPass) {
    const hasElevatorPass = !!(
      record.hasClearedFirstBoss ||
      getServerInventoryCount(record.inventory, 'equip_elevator_pass') > 0 ||
      Object.values(record.equipment || {}).some(e => e && e.item === 'equip_elevator_pass')
    );
    if (!hasElevatorPass) {
      return res.status(403).json({ success: false, error: '잠긴 레시피입니다.' });
    }
  }

  const expectedSentence = recipe.unscramble && recipe.unscramble.correct;
  if (expectedSentence && assembled !== expectedSentence) {
    return res.status(400).json({ success: false, error: '영어 문장 어순이 올바르지 않습니다!' });
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  for (const reqItem of (recipe.requiredItems || [])) {
    const needCount = reqItem.count * multiplier;
    const haveCount = getServerInventoryCount(record.inventory, reqItem.item);
    if (haveCount < needCount) {
      return res.status(400).json({ success: false, error: `재료 '${reqItem.name}'이(가) 부족합니다. (필요: ${needCount}, 보유: ${haveCount})` });
    }
  }

  const needGold = applyWeatherDiscount((recipe.requiredGold || 0) * multiplier);
  const haveGold = Number(record.gold) || 0;
  if (haveGold < needGold) {
    return res.status(400).json({ success: false, error: `골드가 부족합니다. (필요: ${needGold}G, 보유: ${haveGold}G)` });
  }

  for (const reqItem of (recipe.requiredItems || [])) {
    record.inventory = removeServerInventoryItem(record.inventory, record.equipment, reqItem.item, reqItem.count * multiplier);
  }
  record.gold = haveGold - needGold;

  const resultDef = recipe.result;
  addServerInventoryItem(record.inventory, resultDef.item, resultDef.name, multiplier, resultDef.icon || recipe.icon, {
    type: resultDef.type || 'equipment',
    slot: resultDef.slot || 'accessory',
    stats: resultDef.stats || { atk: 0, def: 0, hp: 0 },
    heal: resultDef.heal || 0,
    effect: resultDef.effect || ''
  });
  const expGained = applyServerExpAndLevelUp(record, 50 * multiplier);
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    level: record.level,
    exp: record.exp,
    gold: record.gold,
    inventory: record.inventory,
    equipment: record.equipment,
    expGained,
    craftedItem: resultDef
  });
});

const SERVER_ALCHEMY_DAILY_LIMIT = 5;
const SERVER_ALCHEMY_ITEMS = {
  item_wood: { id: 'item_wood', name: '단단한 목재', icon: '🪵', basePrice: 10, requiredLevel: 1, meta: { type: 'material', effect: '장비 제작 기본 재료' } },
  item_herb: { id: 'item_herb', name: '향긋한 허브', icon: '🌿', basePrice: 20, requiredLevel: 1, meta: { type: 'material', effect: '물약 및 주문서 제작 재료' } },
  item_forsythia: { id: 'item_forsythia', name: '개나리 꽃잎', icon: '🌼', basePrice: 50, requiredLevel: 5, meta: { type: 'material', effect: '교화 개나리 장신구 및 주홍 물약 재료' } }
};

function getAlchemyResetDayKey(nowMs = Date.now()) {
  // 매일 오전 08:00 KST (UTC+9) 기준 초기화: UTC+1 날짜가 정확히 08:00 KST에 전환됨
  const shifted = new Date(nowMs + 1 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeAlchemyDaily(raw, nowMs = Date.now()) {
  const dayKey = getAlchemyResetDayKey(nowMs);
  const counts = { item_wood: 0, item_herb: 0, item_forsythia: 0 };
  if (raw && typeof raw === 'object' && raw.date === dayKey && raw.counts && typeof raw.counts === 'object') {
    Object.keys(counts).forEach(k => {
      counts[k] = Math.max(0, Math.min(SERVER_ALCHEMY_DAILY_LIMIT, Math.floor(Number(raw.counts[k]) || 0)));
    });
  }
  return { date: dayKey, counts };
}

app.post('/api/alchemy/transmute', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const itemId = String(body.itemId || '').trim();
  const alchItem = SERVER_ALCHEMY_ITEMS[itemId];
  if (!alchItem) {
    return res.status(404).json({ success: false, error: '연금술 연구실에서 연성할 수 없는 재료입니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const recLevel = Math.max(1, Math.floor(Number(record.level) || 1));
  if (!auth.isTeacher && alchItem.requiredLevel && recLevel < alchItem.requiredLevel) {
    return res.status(403).json({
      success: false,
      error: `🔒 [${alchItem.name}]은(는) Lv.${alchItem.requiredLevel} 이상부터 구매할 수 있습니다! (현재: Lv.${recLevel})`
    });
  }

  const daily = normalizeAlchemyDaily(record.alchemyDaily);
  const boughtToday = daily.counts[itemId] || 0;
  if (boughtToday >= SERVER_ALCHEMY_DAILY_LIMIT) {
    return res.status(400).json({
      success: false,
      error: `🔒 [${alchItem.name}] 오늘 구매 한도(${SERVER_ALCHEMY_DAILY_LIMIT}개)를 모두 사용했습니다! (매일 오전 8시 초기화)`,
      alchemyDaily: daily
    });
  }

  const cost = alchItem.basePrice * Math.pow(2, boughtToday);
  const currentGold = Math.max(0, Math.floor(Number(record.gold) || 0));
  if (!auth.isTeacher && currentGold < cost) {
    return res.status(400).json({
      success: false,
      error: `🪙 골드가 부족합니다! (필요: ${cost} G / 보유: ${currentGold} G)`,
      alchemyDaily: daily
    });
  }

  record.gold = auth.isTeacher ? currentGold : (currentGold - cost);
  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  addServerInventoryItem(record.inventory, alchItem.id, alchItem.name, 1, alchItem.icon, alchItem.meta || {});
  daily.counts[itemId] = boughtToday + 1;
  record.alchemyDaily = daily;
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    gold: record.gold,
    inventory: record.inventory,
    alchemyDaily: daily,
    cost,
    boughtCount: daily.counts[itemId]
  });
});

app.post('/api/store/buy', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const itemId = String(body.itemId || '').trim();
  const quantity = Number(body.quantity || 1);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res.status(400).json({ success: false, error: '유효하지 않은 구매 수량입니다.' });
  }
  const storeItem = SERVER_STORE_BUY_ITEMS[itemId];
  if (!storeItem) {
    return res.status(404).json({ success: false, error: '매점에서 판매하지 않는 상품입니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const curLv = Math.max(1, Number(record.level) || 1);
  if (!auth.isTeacher && storeItem.requiredLevel && curLv < storeItem.requiredLevel) {
    return res.status(403).json({
      success: false,
      error: `🔒 Lv.${storeItem.requiredLevel} 이상부터 구매할 수 있습니다! (현재: Lv.${curLv})`
    });
  }

  const unitPrice = applyWeatherDiscount(storeItem.price);
  const totalCost = unitPrice * quantity;
  const currentGold = Number(record.gold) || 0;
  if (currentGold < totalCost) {
    return res.status(400).json({ success: false, error: `골드가 부족합니다! (필요: ${totalCost} G / 보유: ${currentGold} G)` });
  }

  record.gold = currentGold - totalCost;
  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  addServerInventoryItem(record.inventory, storeItem.id, storeItem.name, quantity, storeItem.icon, storeItem.meta || {});
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    gold: record.gold,
    inventory: record.inventory,
    totalCost
  });
});

app.post('/api/store/sell', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const itemId = String(body.itemId || '').trim();
  const count = Number(body.count || 1);
  if (!Number.isInteger(count) || count < 1) {
    return res.status(400).json({ success: false, error: '유효하지 않은 판매 수량입니다.' });
  }

  const def = ALL_GAME_ITEMS[itemId] || {};
  const type = (def.meta && def.meta.type) || '';
  const unitPrice = getServerItemSellPrice(itemId);
  if (
    itemId === 'equip_vintage_armband' ||
    itemId === 'equip_elevator_pass' ||
    itemId.startsWith('item_lib_book_') ||
    type === 'quest' ||
    (def.meta && def.meta.isQuestItem) ||
    unitPrice <= 0
  ) {
    return res.status(400).json({ success: false, error: '이 유물/특수 아이템은 매점에서 매각할 수 없습니다!' });
  }
  if (type === 'consumable' || itemId.includes('potion') || itemId.includes('scroll') || itemId.includes('elixir') || itemId.includes('tea')) {
    return res.status(400).json({ success: false, error: '소비품(물약·차·주문서)은 매점에서 매각할 수 없습니다!' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  const equippedIds = new Set(Object.values(record.equipment).filter(e => e && e.item).map(e => e.item));
  if (equippedIds.has(itemId)) {
    return res.status(400).json({ success: false, error: '착용 중인 장비는 판매할 수 없습니다!' });
  }

  const existing = record.inventory.find(i => i && i.item === itemId);
  if (!existing || (Number(existing.count) || 0) < count) {
    return res.status(400).json({ success: false, error: '보유 수량이 부족합니다.' });
  }

  const earnedGold = unitPrice * count;
  record.inventory = removeServerInventoryItem(record.inventory, record.equipment, itemId, count);
  record.gold = (Number(record.gold) || 0) + earnedGold;
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    gold: record.gold,
    inventory: record.inventory,
    soldCount: count,
    earnedGold
  });
});

app.post('/api/quest/complete', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const questId = String(body.questId || '').trim();
  const qDef = SERVER_QUEST_DEFINITIONS[questId];
  if (!qDef) {
    return res.status(404).json({ success: false, error: '존재하지 않는 퀘스트입니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  record.quests = (record.quests && typeof record.quests === 'object') ? { ...record.quests } : {};
  const prevQuest = record.quests[questId];
  if (prevQuest && prevQuest.status === 'done') {
    return res.status(400).json({ success: false, error: '이미 완료하여 보상을 수령한 의뢰입니다.' });
  }
  if (!auth.isTeacher && (!prevQuest || (prevQuest.status !== 'in_progress' && prevQuest.status !== 'completed'))) {
    return res.status(400).json({ success: false, error: '먼저 NPC에게서 퀘스트를 수락해 진행해야 완료할 수 있습니다.' });
  }
  const incomingQuestState = (body.questState && typeof body.questState === 'object' && !Array.isArray(body.questState))
    ? body.questState
    : null;
  let quest = prevQuest ? { ...prevQuest } : (auth.isTeacher ? { status: 'in_progress' } : null);
  if (incomingQuestState && quest) {
    const merged = { ...quest };
    for (const [k, v] of Object.entries(incomingQuestState)) {
      if (k === 'status' || k === 'completedAt' || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (k === 'acidRainBestScore' && !auth.isTeacher) {
        const cap = Number(record.acidRainBestScore) || 0;
        if (typeof v === 'number' && Number.isFinite(v)) {
          merged[k] = Math.min(cap, Math.max(Number(merged[k]) || 0, Math.floor(v)));
        }
        continue;
      }
      if (typeof v === 'boolean') {
        merged[k] = Boolean(merged[k] || v);
      } else if (typeof v === 'number' && Number.isFinite(v)) {
        merged[k] = Math.max(Number(merged[k]) || 0, Math.floor(v));
      }
    }
    if (merged.status !== 'in_progress' && merged.status !== 'completed') {
      merged.status = 'in_progress';
    }
    quest = merged;
    record.quests[questId] = quest;
  }
  if (!quest || (quest.status !== 'in_progress' && quest.status !== 'completed')) {
    return res.status(400).json({ success: false, error: '수락하여 진행 중인 퀘스트만 완료할 수 있습니다.' });
  }

  const pLevel = Math.max(1, Number(record.level) || 1);
  if (!auth.isTeacher && qDef.minLevel && pLevel < qDef.minLevel) {
    return res.status(403).json({ success: false, error: `최소 레벨 Lv.${qDef.minLevel} 이상이 필요합니다.` });
  }
  if (qDef.requiresDone) {
    const prereq = record.quests[qDef.requiresDone];
    if (!prereq || prereq.status !== 'done') {
      return res.status(400).json({ success: false, error: '이전 연계 퀘스트를 먼저 완료해야 합니다.' });
    }
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  if (!qDef.isComplete(quest, record.inventory, record)) {
    return res.status(400).json({ success: false, error: '아직 의뢰 목표를 모두 달성하지 못했습니다!' });
  }

  record.quests[questId] = { ...quest, status: 'done', completedAt: Date.now() };
  if (questId === 'quest_kwimjinsyong_career') {
    record.retroGrantedCareerBronzeHeart = true;
  }
  for (const r of qDef.rewards) {
    if (r.type === 'gold') {
      record.gold = (Number(record.gold) || 0) + r.amount;
    } else if (r.type === 'exp') {
      applyServerExpAndLevelUp(record, r.amount);
    } else if (r.type === 'item') {
      addServerInventoryItem(record.inventory, r.itemKey, r.itemName, r.count || 1, r.icon || '📦', r.meta || { type: 'material' });
    }
  }
  if (qDef.unlockTitle) {
    record.titles = Array.isArray(record.titles) ? [...record.titles] : [];
    if (!record.titles.includes(qDef.unlockTitle)) {
      record.titles.push(qDef.unlockTitle);
    }
  }
  for (const cleanupEntry of (qDef.cleanupItems || [])) {
    const cleanupId = typeof cleanupEntry === 'string' ? cleanupEntry : cleanupEntry.item;
    const cleanupCount = typeof cleanupEntry === 'string' ? 1 : Math.max(1, Number(cleanupEntry.count) || 1);
    if (cleanupId) {
      record.inventory = removeServerInventoryItem(record.inventory, record.equipment, cleanupId, cleanupCount);
    }
  }

  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    level: record.level,
    exp: record.exp,
    gold: record.gold,
    inventory: record.inventory,
    quests: record.quests,
    titles: record.titles
  });
});

app.post('/api/item/use-exp-potion', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const itemId = String(body.itemId || 'item_tiny_exp_potion').trim();
  const EXP_POTION_VALUES = {
    'item_tiny_exp_potion': 50
  };
  const expGainBase = EXP_POTION_VALUES[itemId];
  if (!expGainBase) {
    return res.status(400).json({ success: false, error: '유효하지 않은 경험치 물약입니다.' });
  }

  const rawCount = body.count !== undefined ? Number(body.count) : 1;
  if (!Number.isInteger(rawCount) || rawCount < 1 || rawCount > 100) {
    return res.status(400).json({ success: false, error: '한 번에 사용할 물약 수량은 1~100개여야 합니다.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const curLv = Math.max(1, Number(record.level) || 1);
  if (curLv >= SERVER_MAX_LEVEL) {
    return res.status(400).json({ success: false, error: `이미 최고 레벨(Lv.${SERVER_MAX_LEVEL})에 도달하여 경험치 물약을 사용할 수 없습니다!` });
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  const owned = getServerInventoryCount(record.inventory, itemId);
  if (owned < 1) {
    return res.status(400).json({ success: false, error: '인벤토리에 해당 경험치 물약이 없습니다.' });
  }

  const maxUsable = Math.min(rawCount, owned);
  let usedCount = 0;
  let totalExpGained = 0;
  while (usedCount < maxUsable && (Number(record.level) || 1) < SERVER_MAX_LEVEL) {
    const gained = applyServerExpAndLevelUp(record, expGainBase);
    if (gained <= 0) break;
    totalExpGained += gained;
    usedCount++;
  }

  record.inventory = removeServerInventoryItem(record.inventory, record.equipment, itemId, usedCount);
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    level: record.level,
    exp: record.exp,
    expGained: totalExpGained,
    usedCount,
    gold: record.gold,
    inventory: record.inventory
  });
});

app.post('/api/item/use-battle-tea', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const itemId = String(body.itemId || '').trim();
  const BATTLE_TEA_RULES = {
    'item_insight_tea': { requiredLevel: 8, name: '통찰의 허브 잎차' },
    'item_wisdom_tea': { requiredLevel: 12, name: '지혜의 월계수 차' },
    'item_burst_scroll': { requiredLevel: 10, name: '필살 충전 주문서' },
    'item_self_revive_scroll': { requiredLevel: 12, name: '자가 부활 주문서' }
  };
  const rule = BATTLE_TEA_RULES[itemId];
  if (!rule) {
    return res.status(400).json({ success: false, error: '유효하지 않은 전투 보조 아이템입니다.' });
  }

  const nowTs = Date.now();
  const lastUseTs = lastBattleTeaUseByStudent.get(auth.studentId) || 0;
  if (nowTs - lastUseTs < 450) {
    return res.status(429).json({ success: false, error: '잠시 후 다시 시도해 주세요.' });
  }

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const curLv = Math.max(1, Number(record.level) || 1);
  if (!auth.isTeacher && curLv < rule.requiredLevel) {
    return res.status(403).json({ success: false, error: `Lv.${rule.requiredLevel} 이상부터 사용할 수 있습니다! (현재 Lv.${curLv})` });
  }

  const activeSocketsForTea = Object.values(players).filter(p => p && p.studentId === auth.studentId);
  if (itemId === 'item_self_revive_scroll') {
    const anySocketFallen = activeSocketsForTea.some(p => p.isFallen);
    const recordFallen = !!record.isFallen || (Number(record.hp) || 0) <= 0;
    if (activeSocketsForTea.length > 0 && !anySocketFallen && !recordFallen) {
      return res.status(400).json({ success: false, error: '기절 상태일 때만 자가 부활 주문서를 사용할 수 있습니다!' });
    }
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  const owned = getServerInventoryCount(record.inventory, itemId);
  if (owned < 1) {
    return res.status(400).json({ success: false, error: `인벤토리에 ${rule.name}이(가) 없습니다.` });
  }

  lastBattleTeaUseByStudent.set(auth.studentId, nowTs);
  record.inventory = removeServerInventoryItem(record.inventory, record.equipment, itemId, 1);
  if (itemId === 'item_self_revive_scroll') {
    const maxHp = Math.max(50, Number(record.maxHp) || 100);
    record.isFallen = false;
    record.hp = Math.max(1, Math.floor(maxHp * 0.5));
    for (const sockPlayer of activeSocketsForTea) {
      refundPendingReviveOffer(sockPlayer.id);
      sockPlayer.isFallen = false;
      sockPlayer.hp = Math.max(1, Math.floor((Number(sockPlayer.maxHp) || maxHp) * 0.5));
      const currentRoom = `server_${sockPlayer.grade}_f${sockPlayer.floor}_${sockPlayer.room}`;
      io.to(currentRoom).emit('player_status_updated', {
        id: sockPlayer.id,
        isFallen: false,
        name: sockPlayer.name || record.name || '학생'
      });
      io.to(currentRoom).emit('teacher_action_alert', {
        message: `🕊️ [자가 부활] ${sockPlayer.name || record.name || '학생'} 학생이 자가 부활 주문서로 전장에 복귀했습니다!`
      });
    }
  }
  record.updatedAt = nowTs;
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  syncActivePlayerAfterMutation(auth.studentId, record);

  return res.json({
    success: true,
    itemId,
    remainingCount: getServerInventoryCount(record.inventory, itemId),
    inventory: record.inventory
  });
});

app.post('/api/safe/cafeteria-key', (req, res) => {
  const body = parseJsonBody(req.body);
  const auth = authorizeStudentAction(req, res, body.studentId);
  if (!auth) return;

  const all = getStudentsProgress() || {};
  const record = all[auth.studentId];
  if (!record) {
    return res.status(404).json({ success: false, error: '학생 진행 데이터를 찾을 수 없습니다.' });
  }

  const pLevel = Math.max(1, Number(record.level) || 1);
  if (!auth.isTeacher && pLevel < 10) {
    return res.status(403).json({ success: false, error: `10레벨 이상부터 조사할 수 있습니다. (현재: Lv.${pLevel})` });
  }

  record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
  record.equipment = (record.equipment && typeof record.equipment === 'object') ? { ...record.equipment } : {};

  if (record.hasCafeteriaKey || getServerInventoryCount(record.inventory, 'item_cafeteria_key') > 0) {
    return res.json({ success: true, alreadyUnlocked: true, hasCafeteriaKey: true, inventory: record.inventory });
  }

  const eq = record.equipment;
  const isHelm = eq.helmet && eq.helmet.item === 'equip_heritage_helmet';
  const isArmor = eq.armor && eq.armor.item === 'equip_heritage_armor';
  const wepItem = eq.weapon && eq.weapon.item;
  const isWep = (wepItem === 'equip_heritage_blade');
  if (!auth.isTeacher && !(isHelm && isArmor && isWep)) {
    return res.status(400).json({ success: false, error: '1897 헤리티지 3종 세트(투구·갑옷·소드)를 모두 착용해야 보관함을 열 수 있습니다.' });
  }

  record.hasCafeteriaKey = true;
  addServerInventoryItem(record.inventory, 'item_cafeteria_key', '급식실 열쇠', 1, '🔑', {
    type: 'quest',
    effect: '급식실 정문 출입용 황금 열쇠'
  });
  record.updatedAt = Date.now();
  all[auth.studentId] = record;
  saveStudentsProgress(all, false);
  scheduleSheetStudentSync(auth.studentId);

  return res.json({
    success: true,
    hasCafeteriaKey: true,
    inventory: record.inventory
  });
});

// Simple Korean/English Bad Words Filter
const BAD_WORDS = ['바보', '멍청', '시발', '새끼', '지랄', '병신', 'fuck', 'shit', 'idiot', 'damn'];
function filterBadWords(text) {
  let filtered = text;
  for (const word of BAD_WORDS) {
    const reg = new RegExp(word, 'gi');
    filtered = filtered.replace(reg, '*'.repeat(word.length));
  }
  return filtered;
}

// Helper to broadcast active student roster to teachers
function broadcastStudentList() {
  const allSaved = getStudentsProgress() || {};
  const studentList = Object.values(players)
    .filter(p => !p.isTeacher)
    .map(p => {
      const saved = (p.studentId && allSaved[p.studentId]) ? allSaved[p.studentId] : {};
      const invArr = Array.isArray(saved && saved.inventory) ? saved.inventory : [];
      const bagSummary = invArr
        .filter(it => it && it.item && (Number(it.count) || 0) > 0)
        .sort((a, b) => (Number(b.count) || 0) - (Number(a.count) || 0))
        .slice(0, 12)
        .map(it => ({ id: it.item, count: Number(it.count) || 0 }));
      const rawEq = (p.gear && typeof p.gear === 'object' && Object.values(p.gear).some(Boolean))
        ? p.gear
        : ((p.equipment && typeof p.equipment === 'object') ? p.equipment : (saved.equipment || {}));
      const equipped = {};
      ['weapon', 'helmet', 'armor', 'shoes', 'accessory', 'accessory2'].forEach(slot => {
        const v = rawEq[slot];
        equipped[slot] = (v && typeof v === 'object') ? (v.item || null) : (typeof v === 'string' ? v : null);
      });
      const questsObj = (saved && saved.quests && typeof saved.quests === 'object') ? saved.quests : {};
      const questsDone = Object.values(questsObj).filter(q => q && q.status === 'done').length;
      return {
        id: p.id,
        name: p.name,
        studentId: p.studentId,
        grade: p.grade,
        floor: p.floor,
        room: p.room,
        x: Math.round(Number(p.x) || 0),
        y: Math.round(Number(p.y) || 0),
        level: Number(p.level || saved.level) || 1,
        gold: Number(p.gold !== undefined ? p.gold : saved.gold) || 0,
        atk: Number(p.atk || saved.atk) || 10,
        def: Number(p.def || saved.def) || 2,
        hp: Number(p.hp !== undefined ? p.hp : saved.hp) || 100,
        maxHp: Number(p.maxHp || saved.maxHp) || 100,
        equipped,
        bagSummary,
        questsDone,
        bossClears: {
          golem: !!(saved.hasClearedFirstBoss || saved.hasClearedGolemRaid || saved.golemCleared),
          dragon: !!(saved.hasClearedDragonRaid || saved.dragonCleared),
          cerberus: !!saved.hasClearedCerberusRaid,
          finalGod: !!saved.hasClearedFinalGodRaid
        },
        isMuted: isStudentMuted(p)
      };
    });
  io.to('teachers').emit('teacher_student_list', studentList);
}

// Only allow known equipment ids for character visuals (착용 장비 외형 검증)
function sanitizeGear(g) {
  const out = { weapon: null, helmet: null, armor: null, shoes: null, accessory: null, accessory2: null };
  if (!g || typeof g !== 'object') return out;
  Object.keys(out).forEach(slot => {
    const v = g[slot];
    if (typeof v === 'string' && /^equip_[a-z_]{1,40}$/.test(v)) out[slot] = v;
  });
  return out;
}

// Normalize floor for singleton rooms (playground, career, staff_office, history, health/wee)
function normalizeSingletonRoomFloor(room, floor) {
  if (room === 'playground' || room === 'playground_gym' || room === 'playground_memorial' || room === 'room_cafeteria' || room === 'room_gym') return 1;
  if (room === 'room_gym_2f') return 2;
  if (room === 'room_health' || room === 'room_wee') return 3;
  if (room === 'room_career') return 5;
  if (room === 'room_staff_office') return 6;
  if (room === 'room_history' || room === 'room_secret_history' || room === 'room_secret_bloom') return 0;
  return floor;
}

function emitToPlayground(event, payload, excludeSocketId = null) {
  for (const [sid, op] of Object.entries(players)) {
    if (sid !== excludeSocketId && op && op.room === 'playground') {
      io.to(sid).emit(event, payload);
    }
  }
}

// Hoisted Showdown 2F helpers (shared by player_join, change_location, disconnect)
function ensureShowdownState() {
  if (!global.showdownState) {
    global.showdownState = { isOpen: false, applicants: [], fighters: [], matchActive: false, roundSec: 60, matchEndAt: 0, crates: [], crateQuiz: null };
  }
  if (!Array.isArray(global.showdownState.crates)) global.showdownState.crates = [];
  if (!global.showdownHallOfFame) global.showdownHallOfFame = {};
  return global.showdownState;
}
function getShowdownHallOfFameList() {
  const all = getStudentsProgress() || {};
  return Object.entries(all)
    .filter(([sid, rec]) => rec && !rec.isTeacher && sid !== '교사' && ((Number(rec.showdownWins) || 0) > 0 || (Number(rec.showdownLosses) || 0) > 0))
    .map(([sid, rec]) => ({
      studentId: sid,
      name: rec.name || sid,
      wins: Math.max(0, Number(rec.showdownWins) || 0),
      losses: Math.max(0, Number(rec.showdownLosses) || 0)
    }))
    .sort((a, b) => (b.wins - a.wins) || (a.losses - b.losses))
    .slice(0, 10);
}
function recordShowdownResult(winner, loser) {
  const all = getStudentsProgress() || {};
  let winStats = { wins: 1, losses: 0 };
  if (winner && winner.studentId && all[winner.studentId]) {
    all[winner.studentId].showdownWins = Math.max(0, Number(all[winner.studentId].showdownWins) || 0) + 1;
    all[winner.studentId].updatedAt = Date.now();
    winStats = { wins: all[winner.studentId].showdownWins, losses: Math.max(0, Number(all[winner.studentId].showdownLosses) || 0) };
    if (typeof scheduleSheetStudentSync === 'function') scheduleSheetStudentSync(winner.studentId);
  }
  if (loser && loser.studentId && all[loser.studentId]) {
    all[loser.studentId].showdownLosses = Math.max(0, Number(all[loser.studentId].showdownLosses) || 0) + 1;
    all[loser.studentId].updatedAt = Date.now();
    if (typeof scheduleSheetStudentSync === 'function') scheduleSheetStudentSync(loser.studentId);
  }
  saveStudentsProgress(all, false);
  return winStats;
}
function clearShowdownMatchTimer() {
  if (global.showdownMatchTimer) {
    clearTimeout(global.showdownMatchTimer);
    global.showdownMatchTimer = null;
  }
}
function clearShowdownCrateTimers() {
  if (global.showdownCrateSpawnDelayTimer) {
    clearTimeout(global.showdownCrateSpawnDelayTimer);
    global.showdownCrateSpawnDelayTimer = null;
  }
  if (global.showdownCrateSpawnInterval) {
    clearInterval(global.showdownCrateSpawnInterval);
    global.showdownCrateSpawnInterval = null;
  }
  if (global.showdownCrateTurnTimer) {
    clearTimeout(global.showdownCrateTurnTimer);
    global.showdownCrateTurnTimer = null;
  }
}
function clearAllShowdownTimers() {
  clearShowdownMatchTimer();
  clearShowdownCrateTimers();
}
function emitToGym2f(event, payload) {
  for (const [sid, op] of Object.entries(players)) {
    if (op && op.room === 'room_gym_2f') {
      io.to(sid).emit(event, payload);
    }
  }
}
function emitShowdownCrates() {
  emitToGym2f('showdown_crates_sync', { crates: ensureShowdownState().crates || [] });
}
function emitShowdownState() {
  const { crateQuiz, ...pubState } = ensureShowdownState();
  io.emit('gym2f_pvp_state', { ...pubState, hallOfFame: getShowdownHallOfFameList() });
}
function pickShowdownCrateQuestion() {
  const pool = (Array.isArray(g1Questions) ? g1Questions : []).filter(
    q => q && q.question && Array.isArray(q.options) && q.options.length === 4 && q.answer && !q.isListening
  );
  if (pool.length > 0) {
    const q = pool[Math.floor(Math.random() * pool.length)];
    return { question: String(q.question), options: q.options.map(String), answer: String(q.answer) };
  }
  return {
    question: 'Choose the correct word: She ___ to school every day.',
    options: ['go', 'goes', 'going', 'gone'],
    answer: 'goes'
  };
}
function scheduleShowdownMatchEndTimer() {
  clearShowdownMatchTimer();
  const st = ensureShowdownState();
  if (!st.matchActive || st.fighters.length < 2) return;
  global.showdownMatchTimer = setTimeout(() => {
    global.showdownMatchTimer = null;
    if (!st.matchActive || st.fighters.length < 2) return;
    clearShowdownCrateTimers();
    st.matchActive = false;
    st.matchEndAt = 0;
    st.countdownEndAt = 0;
    st.crates = [];
    st.crateQuiz = null;
    emitShowdownCrates();
    const [f1, f2] = st.fighters;
    const f1Pct = (Number(f1.hp) || 0) / Math.max(1, Number(f1.maxHp) || 300);
    const f2Pct = (Number(f2.hp) || 0) / Math.max(1, Number(f2.maxHp) || 300);
    if (Math.abs(f1Pct - f2Pct) < 0.001) {
      emitToGym2f('showdown_match_end', { winnerId: null, winnerName: '', reason: 'TIME UP (무승부)' });
      emitToGym2f('showdown_announcement', { message: '⏱️ 타임업! 무승부로 경기가 종료되었습니다!' });
    } else {
      const winner = f1Pct > f2Pct ? f1 : f2;
      const loser = f1Pct > f2Pct ? f2 : f1;
      const winStats = recordShowdownResult(winner, loser);
      emitToGym2f('showdown_match_end', { winnerId: winner.socketId, winnerName: winner.name, reason: 'TIME UP' });
      emitToGym2f('showdown_announcement', {
        message: `🏆 ${winner.name}님이 판정승(TIME UP)으로 승리했습니다! (${winStats.wins}승 ${winStats.losses}패)`
      });
    }
    emitShowdownState();
  }, Math.max(100, st.matchEndAt - Date.now()));
}
function spawnShowdownCrate() {
  const st = ensureShowdownState();
  if (!st.matchActive || st.crateQuiz) return;
  if (!Array.isArray(st.crates)) st.crates = [];
  if (st.crates.length >= 2) return;
  let x = 22 * 32, y = 15 * 32;
  for (let tries = 0; tries < 14; tries++) {
    const tx = 11 + Math.floor(Math.random() * 23);
    const ty = 10 + Math.floor(Math.random() * 11);
    const cx = tx * 32 + 16;
    const cy = ty * 32 + 16;
    const tooClose = st.crates.some(c => Math.hypot(c.x - cx, c.y - cy) < 128);
    if (!tooClose) { x = cx; y = cy; break; }
  }
  st.crates.push({
    id: `crate_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    x,
    y,
    spawnedAt: Date.now()
  });
  emitShowdownCrates();
  emitToGym2f('showdown_announcement', {
    message: '🎁 황금 보급 상자가 링에 나타났습니다! 먼저 터치해 영어 퀴즈를 풀어보세요!'
  });
}
function resumeShowdownAfterCrateQuiz(pausedAt) {
  const st = ensureShowdownState();
  const pauseMs = Math.max(0, Date.now() - (pausedAt || Date.now()));
  if (st.matchActive && st.matchEndAt > 0) {
    st.matchEndAt += pauseMs;
  }
  st.crateQuiz = null;
  if (st.matchActive && st.fighters.length >= 2) {
    scheduleShowdownMatchEndTimer();
  }
  emitShowdownState();
}
function handleShowdownCrateTurnFail(reason = '시간 초과') {
  const st = ensureShowdownState();
  if (!st.crateQuiz || !st.matchActive) return;
  if (global.showdownCrateTurnTimer) {
    clearTimeout(global.showdownCrateTurnTimer);
    global.showdownCrateTurnTimer = null;
  }
  const cq = st.crateQuiz;
  if (!cq.stolen && cq.otherId) {
    cq.stolen = true;
    cq.priorityId = cq.otherId;
    cq.priorityName = cq.otherName;
    cq.deadlineAt = Date.now() + 6000;
    emitToGym2f('showdown_crate_steal', {
      priorityId: cq.priorityId,
      priorityName: cq.priorityName,
      deadlineAt: cq.deadlineAt,
      reason,
      question: cq.question,
      options: cq.options
    });
    global.showdownCrateTurnTimer = setTimeout(() => {
      handleShowdownCrateTurnFail('시간 초과');
    }, 6000);
  } else {
    const pausedAt = cq.pausedAt;
    const correctAnswer = cq.answer;
    resumeShowdownAfterCrateQuiz(pausedAt);
    emitToGym2f('showdown_crate_resolved', {
      winnerId: null,
      winnerName: '',
      buff: null,
      correctAnswer,
      matchEndAt: st.matchEndAt,
      reason
    });
  }
}
function cleanupShowdownSocket(sockId) {
  const st = ensureShowdownState();
  let changed = false;
  const appLen = st.applicants.length;
  st.applicants = st.applicants.filter(a => a && a.socketId !== sockId);
  if (st.applicants.length !== appLen) changed = true;

  const fighter = st.fighters.find(f => f && f.socketId === sockId);
  if (fighter) {
    changed = true;
    if (st.matchActive) {
      clearAllShowdownTimers();
      const opponent = st.fighters.find(f => f && f.socketId !== sockId);
      st.matchActive = false;
      st.matchEndAt = 0;
      st.countdownEndAt = 0;
      st.crates = [];
      st.crateQuiz = null;
      emitShowdownCrates();
      if (opponent) {
        const winStats = recordShowdownResult(opponent, fighter);
        emitToGym2f('showdown_match_end', { winnerId: opponent.socketId, winnerName: opponent.name, reason: '기권 (상대 이탈)' });
        emitToGym2f('showdown_announcement', {
          message: `⚠️ ${fighter.name}님이 퇴장하여 ${opponent.name}님이 기권승을 거뒀습니다! (${winStats.wins}승 ${winStats.losses}패)`
        });
      } else {
        emitToGym2f('showdown_match_end', { winnerId: null, winnerName: '', reason: '상대 이탈' });
      }
    }
    st.fighters = st.fighters.filter(f => f && f.socketId !== sockId);
  }
  if (changed) emitShowdownState();
}

function isAuthorizedTeacherSocket(socket, rawPayload = {}) {
  const payload = asPlainObject(rawPayload);
  const player = players[socket.id];
  const token = payload.token || payload.teacherToken;
  const pwd = payload.pwd || payload.teacherPwd;
  return !!(
    socket.isTeacher ||
    (player && player.isTeacher) ||
    isValidTeacherToken(token) ||
    (typeof pwd === 'string' && safeTimingEqual(pwd, TEACHER_PASSWORD))
  );
}

function rejectUnauthorizedTeacherSocket(socket, msg = '🔒 교사 권한이 필요합니다.') {
  socket.emit('teacher_action_alert', { message: msg });
}

const lastBossAttackByStudent = new Map();

function rebindMiniGameSocket(oldSid, newSid) {
  let inQueue = false;
  let inMatch = false;
  for (const q of brawlQueue) {
    if (q && q.socketId === oldSid) {
      q.socketId = newSid;
      inQueue = true;
    }
  }
  if (brawlMatch && brawlMatch.status !== 'ended' && brawlMatch.teams) {
    const allMatchPlayers = [...(brawlMatch.teams.blue || []), ...(brawlMatch.teams.red || [])];
    for (const m of allMatchPlayers) {
      if (m && !m.isBot && m.socketId === oldSid) {
        m.socketId = newSid;
        inMatch = true;
      }
    }
    if (inMatch && brawlMatch.ball && brawlMatch.ball.carrierId === oldSid) {
      brawlMatch.ball.carrierId = newSid;
    }
  }
  return { inQueue, inMatch };
}

function cleanupMiniGameStateForLeave(socketId, opts = {}) {
  if (!opts.keepBrawl) {
    const bqIdx = brawlQueue.findIndex(q => q.socketId === socketId);
    if (bqIdx !== -1) {
      brawlQueue.splice(bqIdx, 1);
      broadcastBrawlQueue();
    }
    if (brawlMatch && brawlMatch.status !== 'ended') {
      const allMatchPlayers = [...(brawlMatch.teams.blue || []), ...(brawlMatch.teams.red || [])];
      const leaver = allMatchPlayers.find(m => !m.isBot && m.socketId === socketId);
      if (leaver) {
        endBrawlMatch('aborted', `⚠️ 참가자(${leaver.name || '선수'}) 이탈로 경기가 종료되었습니다.`);
      }
    }
  }
  if (!opts.keepAcidRain && activeAcidRainPlayers.has(socketId)) {
    activeAcidRainPlayers.delete(socketId);
    broadcastAcidRainSeats();
  }
  refundPendingReviveOffer(socketId);
}

function refundPendingReviveOffer(targetSocketId) {
  const offer = pendingReviveOffers.get(targetSocketId);
  if (!offer) return;
  pendingReviveOffers.delete(targetSocketId);
  if (!offer.isTeacher && offer.fromStudentId) {
    const all = getStudentsProgress() || {};
    const rec = (hasOwn(all, offer.fromStudentId) && all[offer.fromStudentId]) ? all[offer.fromStudentId] : null;
    if (rec) {
      rec.inventory = Array.isArray(rec.inventory) ? [...rec.inventory] : [];
      addServerInventoryItem(rec.inventory, 'item_revive_scroll', '부활 주문서', 1, '📜', ALL_GAME_ITEMS.item_revive_scroll.meta);
      rec.updatedAt = Date.now();
      all[offer.fromStudentId] = rec;
      saveStudentsProgress(all, false);
      scheduleSheetStudentSync(offer.fromStudentId);
      if (offer.fromId && io.sockets.sockets.get(offer.fromId)) {
        io.to(offer.fromId).emit('revive_scroll_inventory_sync', { inventory: rec.inventory });
      }
    }
  }
}

function isBrawlParticipant(socketId) {
  if (!brawlMatch || brawlMatch.status === 'ended') return false;
  const all = [...(brawlMatch.teams.blue || []), ...(brawlMatch.teams.red || [])];
  return all.some(m => !m.isBot && m.socketId === socketId);
}

io.on('connection', (socket) => {
  console.log(`[Connect] Socket ID: ${socket.id}`);

  // 🔒 Send current server gate state immediately to new connection
  socket.emit('server_state_sync', getPublicServerGatePayload());
  // 🌦️ Send current campus weather immediately to new connection
  socket.emit('campus_weather_update', getPublicWeatherPayload());

  // Player Login
  socket.on('player_join', (rawData) => {
    const data = asPlainObject(rawData);
    const { name, grade, studentId, avatar, isTeacher, teacherPwd, teacherToken, studentAuthToken } = data;
    const isVerifiedTeacher = !!isTeacher && (
      isValidTeacherToken(teacherToken) ||
      (typeof teacherPwd === 'string' && safeTimingEqual(teacherPwd, TEACHER_PASSWORD))
    );
    socket.isTeacher = isVerifiedTeacher;
    if (isVerifiedTeacher) {
      socket.teacherToken = isValidTeacherToken(teacherToken)
        ? teacherToken
        : issueTeacherToken();
      socket.join('teachers');
    } else {
      socket.teacherToken = null;
      socket.leave('teachers');
    }

    if (LOCAL_TEACHER_ONLY && !isVerifiedTeacher) {
      socket.emit('server_entry_rejected', {
        reason: 'local_teacher_only',
        message: LOCAL_TEACHER_ONLY_MSG
      });
      setTimeout(() => { try { socket.disconnect(true); } catch (_) {} }, 150);
      return;
    }

    // 🔒 Teacher Gate Enforcement: If server is closed and not a verified teacher, reject entry
    if (!serverGateState.isOpen && !isVerifiedTeacher) {
      socket.emit('server_entry_rejected', {
        reason: 'server_closed',
        message: serverGateState.closedMessage || "지금은 서버 점검 및 수업 준비 중입니다.\n선생님께서 서버를 개방하실 때까지 잠시 대기해주세요!"
      });
      setTimeout(() => { try { socket.disconnect(true); } catch (_) {} }, 150);
      return;
    }

    // 🔐 Enforce valid session token for ALL non-teacher joins (including emergency mode)
    let verifiedStudentId = String(studentId || '').trim();
    let sess = null;
    if (!isVerifiedTeacher) {
      sess = consumeValidToken(activeStudentSessions, studentAuthToken, false);
      if (!sess || !isValidStudentIdKey(sess.studentId) || (verifiedStudentId && sess.studentId !== verifiedStudentId)) {
        socket.emit('server_entry_rejected', {
          reason: serverGateState.allowEmergencyStudentLogin ? 'auth_required' : 'pin_auth_required',
          message: serverGateState.allowEmergencyStudentLogin
            ? '🔒 학생 세션 인증이 만료되었거나 올바르지 않습니다. 다시 로그인해 주세요!'
            : `🔒 @${ALLOWED_EMAIL_DOMAIN} 이메일과 4자리 PIN 인증이 필요합니다.\n로그인 화면에서 이메일과 PIN을 입력해 주세요!`
        });
        setTimeout(() => { try { socket.disconnect(true); } catch (_) {} }, 150);
        return;
      }
      verifiedStudentId = sess.studentId;
    }

    // Enforce single active socket per studentId (prevents multi-tab sync & rate-limit bypass)
    let reboundBrawlMatch = false;
    if (!isVerifiedTeacher) {
      for (const [oldSid, oldPlayer] of Object.entries(players)) {
        if (oldSid !== socket.id && oldPlayer && !oldPlayer.isTeacher && oldPlayer.studentId === verifiedStudentId) {
          const oldRoom = `server_${oldPlayer.grade}_f${oldPlayer.floor}_${oldPlayer.room}`;
          io.to(oldRoom).emit('player_left', oldSid, { silent: true });
          const rebound = rebindMiniGameSocket(oldSid, socket.id);
          if (rebound.inMatch) reboundBrawlMatch = true;
          cleanupMiniGameStateForLeave(oldSid, { keepBrawl: !!(rebound.inQueue || rebound.inMatch) });
          delete players[oldSid];
          const oldSock = io.sockets.sockets.get(oldSid);
          if (oldSock) {
            oldSock.emit('player_kicked', { message: '다른 창 또는 기기에서 동일 학번으로 접속하여 기존 연결이 종료되었습니다.' });
            setTimeout(() => { try { oldSock.disconnect(true); } catch (_) {} }, 100);
          }
        }
      }
    }

    // Emit player_left to any stale server_* rooms before leaving them on rejoin
    for (const rName of Array.from(socket.rooms || [])) {
      if (rName !== socket.id && rName.startsWith('server_')) {
        socket.to(rName).emit('player_left', socket.id, { silent: true });
        socket.leave(rName);
      }
    }

    const savedAll = getStudentsProgress() || {};
    const savedRec = (!isVerifiedTeacher && hasOwn(savedAll, verifiedStudentId)) ? savedAll[verifiedStudentId] : null;

    const rawClientName = String(name || '').trim().slice(0, 24);
    const safeStudentName = (savedRec && savedRec.name)
      || (sess && sess.name)
      || ((rawClientName && rawClientName !== '교사' && rawClientName !== '갓준철') ? rawClientName : '')
      || ('학생_' + socket.id.substr(0, 4));
    const resolvedName = isVerifiedTeacher
      ? ((rawClientName && rawClientName !== '교사') ? rawClientName : '갓준철')
      : (safeStudentName === '교사' || safeStudentName === '갓준철' ? '학생_' + socket.id.substr(0, 4) : safeStudentName);

    const initRoom = (typeof data.room === 'string' && /^[a-z0-9_]{1,40}$/.test(data.room)) ? data.room : 'hallway';
    const initFloor = normalizeSingletonRoomFloor(initRoom, (data.floor !== undefined) ? parseInt(data.floor, 10) : 7);
    const effectiveLevel = isVerifiedTeacher
      ? 99
      : Math.max(1, Math.min(SERVER_MAX_LEVEL, Number((savedRec && savedRec.level) || data.level || 1) || 1));
    const effectiveEquipment = (savedRec && savedRec.equipment && typeof savedRec.equipment === 'object')
      ? savedRec.equipment
      : data.equipment;
    const effectiveEnhancements = sanitizeWeaponEnhancements(savedRec && savedRec.weaponEnhancements);
    const joinedStats = isVerifiedTeacher
      ? { atk: 9999, def: 9999 }
      : computeStudentCombatStats({
          level: effectiveLevel,
          equipment: effectiveEquipment,
          isAccessory2Unlocked: !!(savedRec && savedRec.isAccessory2Unlocked),
          weaponEnhancements: effectiveEnhancements
        });
    if (!isVerifiedTeacher && verifiedStudentId && bossRaidEvent && bossRaidEvent.active && bossRaidEvent.participants && bossRaidEvent.participants[verifiedStudentId]) {
      bossRaidEvent.participants[verifiedStudentId].socketId = socket.id;
    }
    const initX = Number.isFinite(Number(data.x)) ? Math.max(-200, Math.min(6000, parseInt(data.x, 10))) : 14 * 32;
    const initY = Number.isFinite(Number(data.y)) ? Math.max(-200, Math.min(6000, parseInt(data.y, 10))) : 11 * 32;

    players[socket.id] = {
      id: socket.id,
      name: resolvedName,
      studentId: isVerifiedTeacher ? '교사' : verifiedStudentId,
      grade: parseInt((savedRec && savedRec.grade) || grade, 10) || 1,
      avatar: typeof avatar === 'string' && avatar ? avatar.slice(0, 32) : 'student_m1',
      isTeacher: isVerifiedTeacher,
      hp: isVerifiedTeacher ? 9999 : Math.max(0, Math.min(9999, Number((savedRec && savedRec.hp) !== undefined ? savedRec.hp : 100) || 0)),
      maxHp: isVerifiedTeacher ? 9999 : Math.max(50, Math.min(9999, Number((savedRec && savedRec.maxHp) || 100) || 100)),
      baseAtk: isVerifiedTeacher ? 9999 : 10,
      baseDef: isVerifiedTeacher ? 9999 : 2,
      atk: joinedStats.atk,
      def: joinedStats.def,
      floor: Number.isFinite(initFloor) ? initFloor : 7,
      room: initRoom,
      x: initX,
      y: initY,
      direction: ['up', 'down', 'left', 'right'].includes(data.direction) ? data.direction : 'down',
      gold: isVerifiedTeacher ? 999999 : Math.max(-999999, Number((savedRec && savedRec.gold !== undefined) ? savedRec.gold : (data.gold !== undefined ? data.gold : 10)) || 0),
      level: effectiveLevel,
      exp: isVerifiedTeacher ? 0 : Math.max(0, Number((savedRec && savedRec.exp !== undefined) ? savedRec.exp : (data.exp || 0)) || 0),
      hairColor: ['black', 'brown', 'blonde'].includes(data.hairColor) ? data.hairColor : 'black',
      outfitColor: ['red', 'blue', 'green'].includes(data.outfitColor) ? data.outfitColor : 'red',
      gear: sanitizeGear(data.gear),
      equippedCostume: sanitizeEquippedCostume(
        data.equippedCostume,
        savedRec && savedRec.ownedCostumes,
        isVerifiedTeacher
      ),
      equippedTitle: typeof data.equippedTitle === 'string' ? data.equippedTitle.slice(0, 30) : null,
      isAccessory2Unlocked: !!(savedRec && savedRec.isAccessory2Unlocked),
      weaponEnhancements: sanitizeWeaponEnhancements(savedRec && savedRec.weaponEnhancements),
      magicGemAura: isVerifiedTeacher ? true : !!(savedRec && savedRec.hasMagicGemAura && savedRec.magicGemAuraEnabled !== false),
      magicGemGroundAura: isVerifiedTeacher ? true : !!(savedRec && savedRec.hasMagicGemAura && savedRec.magicGemGroundAuraEnabled !== false),
      teacherAuraStyle: isVerifiedTeacher ? 'teacher' : null,
      teacherGroundAuraStyle: isVerifiedTeacher ? 'teacher' : null,
      inventory: []
    };
    lastOccupiedAt = Date.now();

    const currentRoom = `server_${players[socket.id].grade}_f${players[socket.id].floor}_${players[socket.id].room}`;
    socket.join(currentRoom);

    // Send initial self data & current Boss Raid state (teacherToken is ONLY sent to the verified teacher's own socket)
    socket.emit('init_self', isVerifiedTeacher
      ? { ...players[socket.id], teacherToken: socket.teacherToken }
      : players[socket.id]);
    if (!isVerifiedTeacher && verifiedStudentId) {
      const allForWarn = getStudentsProgress();
      const warnRec = allForWarn && allForWarn[verifiedStudentId];
      if (warnRec && warnRec.abuseWarningV442Pending) {
        warnRec.abuseWarningV442Pending = false;
        warnRec.updatedAt = Math.max(Date.now(), (Number(warnRec.updatedAt) || 0) + 1);
        saveStudentsProgress(allForWarn);
        if (typeof scheduleSheetStudentSync === 'function') {
          scheduleSheetStudentSync(verifiedStudentId);
        }
        socket.emit('abuse_warning_popup', {
          message: '어뷰징 활동이 발견되었습니다. 관리자에게 문의하세요'
        });
      }
    }
    socket.emit('boss_raid_state', bossRaidEvent);
    socket.emit('plant_water_sync', { waterCount: plantWaterCount });
    ensureShowdownState();
    const { crateQuiz: _stripCrateQuiz, ...pubShowdownJoin } = global.showdownState;
    socket.emit('gym2f_pvp_state', {
      ...pubShowdownJoin,
      hallOfFame: getShowdownHallOfFameList()
    });
    if (Array.isArray(global.serverNoticeHistory) && global.serverNoticeHistory.length > 0) {
      socket.emit('notice_history_sync', global.serverNoticeHistory.slice(-20));
    }
    socket.emit('field_monsters_state', defeatedFieldMobs);
    socket.emit('treasure_chest_update', getPublicTreasureState());
    socket.emit('memorial_midboss_sync', getMemorialMidBossSnapshot(Date.now(), verifiedStudentId));
    socket.emit('daily_champions_update', dailyChatChampions);
    if (reboundBrawlMatch && brawlMatch && brawlMatch.status !== 'ended') {
      socket.emit('brawl_match_started', { match: brawlMatch });
    }
    socket.emit('brawl_queue_updated', {
      queue: brawlQueue.map(p => ({ socketId: p.socketId, name: p.name, studentId: p.studentId, avatar: p.avatar })),
      count: brawlQueue.length,
      maxCount: 6,
      activeMatch: brawlMatch ? {
        matchId: brawlMatch.matchId,
        status: brawlMatch.status,
        score: brawlMatch.score,
        timeRemaining: brawlMatch.timeRemaining
      } : null
    });

    // Broadcast new player to room
    socket.to(currentRoom).emit('player_joined', players[socket.id]);

    // Send existing players in the same room
    const roomPlayers = Object.values(players).filter(p => 
      p.id !== socket.id &&
      p.grade === players[socket.id].grade &&
      p.floor === players[socket.id].floor &&
      p.room === players[socket.id].room
    );
    socket.emit('current_room_players', roomPlayers);
    broadcastStudentList();
  });

  // Movement & Location sync
  socket.on('player_move', (rawData) => {
    const player = players[socket.id];
    const data = asPlainObject(rawData);
    if (!player || !Number.isFinite(data.x) || !Number.isFinite(data.y)) return;

    const nowMoveMs = Date.now();
    const minMoveGap = (player.room === 'playground') ? 22 : 45;
    if (socket._lastMoveBroadcastAt && (nowMoveMs - socket._lastMoveBroadcastAt) < minMoveGap && player.direction === data.direction && !!player.isDashing === !!data.isDashing) {
      player.x = Math.max(-200, Math.min(6000, data.x));
      player.y = Math.max(-200, Math.min(6000, data.y));
      return;
    }
    socket._lastMoveBroadcastAt = nowMoveMs;

    player.x = Math.max(-200, Math.min(6000, data.x));
    player.y = Math.max(-200, Math.min(6000, data.y));
    if (['up', 'down', 'left', 'right'].includes(data.direction)) player.direction = data.direction;
    player.isDashing = !!data.isDashing;

    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.to(currentRoom).emit('player_moved', {
      id: socket.id,
      x: player.x,
      y: player.y,
      direction: player.direction,
      isDashing: !!player.isDashing
    });
  });

  // Equipped gear visual sync (착용 장비 외형 동기화)
  socket.on('player_gear_update', (gear) => {
    const player = players[socket.id];
    if (!player) return;
    player.gear = sanitizeGear(gear);
    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.to(currentRoom).emit('player_gear_updated', { id: socket.id, gear: player.gear });
  });

  // Equipped costume visual sync (1-6반 코스튬 외형 실시간 동기화)
  socket.on('player_costume_update', (costume) => {
    const player = players[socket.id];
    if (!player) return;
    const allRecs = getStudentsProgress() || {};
    const rec = player.studentId ? allRecs[player.studentId] : null;
    player.equippedCostume = sanitizeEquippedCostume(costume, rec && rec.ownedCostumes, !!player.isTeacher);
    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.to(currentRoom).emit('player_costume_updated', { id: socket.id, costume: player.equippedCostume });
  });

  // 👩‍🏫 교사 전용 아메시스트/프리즘 전설 오라 ON/OFF & 스타일 실시간 동기화
  socket.on('player_teacher_aura_toggle', (payload) => {
    const p = players[socket.id];
    if (!p || !p.isTeacher) return;
    if (payload && typeof payload === 'object') {
      if (typeof payload.body === 'boolean') p.magicGemAura = payload.body;
      if (typeof payload.ground === 'boolean') p.magicGemGroundAura = payload.ground;
      if (payload.bodyStyle === 'teacher' || payload.bodyStyle === 'prism') p.teacherAuraStyle = payload.bodyStyle;
      if (payload.groundStyle === 'teacher' || payload.groundStyle === 'prism') p.teacherGroundAuraStyle = payload.groundStyle;
    } else {
      p.magicGemAura = !!payload;
      p.magicGemGroundAura = !!payload;
    }
    const auraRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    io.to(auraRoom).emit('player_aura_updated', {
      id: socket.id,
      magicGemAura: p.magicGemAura,
      magicGemGroundAura: p.magicGemGroundAura,
      teacherAuraStyle: p.teacherAuraStyle,
      teacherGroundAuraStyle: p.teacherGroundAuraStyle
    });
  });

  // Level-up celebration visual sync (레벨업 황금 빛기둥 연출 같은 방 브로드캐스트)
  socket.on('player_level_up', () => {
    const player = players[socket.id];
    if (!player) return;
    const now = Date.now();
    if (socket.lastLevelUpFxAt && (now - socket.lastLevelUpFxAt) < 800) return;
    socket.lastLevelUpFxAt = now;
    const safeLevel = Math.max(1, Math.min(SERVER_MAX_LEVEL, Number(player.level) || 1));
    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.to(currentRoom).emit('player_level_up_effect', { id: socket.id, level: safeLevel });
  });

  // Plant Watering System (100, 1000, 3000 Milestone Growth)
  socket.on('water_plant', () => {
    const player = players[socket.id];
    if (!player) return;
    const now = Date.now();
    if (!player.isTeacher) {
      if (player.room !== 'hallway' || (player.floor !== 5 && player.floor !== 7)) return;
      if (socket.lastWaterAt && (now - socket.lastWaterAt) < 2500) return;
    }
    socket.lastWaterAt = now;
    const increment = 1;
    const prevCount = plantWaterCount;
    plantWaterCount += increment;
    plantWaterUpdatedAt = now;
    savePlantProgress();
    io.emit('plant_water_sync', { waterCount: plantWaterCount, added: increment });

    // Milestones check
    let hitMilestone = false;
    if (prevCount < 100 && plantWaterCount >= 100) {
      hitMilestone = true;
      io.emit('chat_message', { system: true, message: '🌱 [식물존 1단계 성장] 1학년 복도 식물존이 정성 어린 보살핌으로 건강한 1단계로 자라났습니다! 🌿' });
    } else if (prevCount < 1000 && plantWaterCount >= 1000) {
      hitMilestone = true;
      io.emit('chat_message', { system: true, message: '🌳 [식물존 2단계 성장] 1학년 복도 식물존이 울창하고 거대한 2단계 대형 식물로 성장했습니다! 🌲' });
    } else if (prevCount < 3000 && plantWaterCount >= 3000) {
      hitMilestone = true;
      io.emit('chat_message', { system: true, message: '🌸 [식물존 최종 성장] 1학년 복도 식물존에 아름다운 꽃이 활짝 만개했습니다! ✨' });
    }
    backupPlantWaterToSheetAnchor(plantWaterCount, { preferStudentId: player.studentId, immediate: hitMilestone });
  });

  socket.on('teacher_set_plant_water', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) {
      return rejectUnauthorizedTeacherSocket(socket);
    }
    const { count } = payload;
    if (Number.isFinite(count) && count >= 0) {
      plantWaterCount = Math.floor(count);
      plantWaterUpdatedAt = Date.now();
      savePlantProgress(true);
      backupPlantWaterToSheetAnchor(plantWaterCount, { immediate: true });
      io.emit('plant_water_sync', { waterCount: plantWaterCount });
    }
  });

  // Equipped title sync (호칭 착용 동기화)
  socket.on('player_title_update', (title) => {
    const player = players[socket.id];
    if (!player) return;
    player.equippedTitle = typeof title === 'string' ? title.slice(0, 30) : null;
    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.to(currentRoom).emit('player_title_updated', { id: socket.id, equippedTitle: player.equippedTitle });
  });

  // Room / Floor Change (Pokemon-style warp)
  socket.on('change_location', (rawData) => {
    const player = players[socket.id];
    const data = asPlainObject(rawData);
    if (!player || typeof data.room !== 'string' || !/^[a-z0-9_]{1,40}$/.test(data.room)) return;

    const oldRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.leave(oldRoom);
    socket.to(oldRoom).emit('player_left', socket.id, { silent: true });

    const nextRoom = data.room;
    const rawFloor = Number(data.floor);
    const candidateFloor = Number.isInteger(rawFloor) ? rawFloor : player.floor;
    const nextFloor = normalizeSingletonRoomFloor(nextRoom, candidateFloor);
    player.floor = nextFloor;
    player.room = nextRoom;
    player.x = Number.isFinite(data.x) ? Math.max(-200, Math.min(6000, data.x)) : 400;
    player.y = Number.isFinite(data.y) ? Math.max(-200, Math.min(6000, data.y)) : 300;

    if (player.room !== 'room_703' && activeAcidRainPlayers.has(socket.id)) {
      activeAcidRainPlayers.delete(socket.id);
      broadcastAcidRainSeats();
    }
    if (player.room !== 'playground') {
      cleanupMiniGameStateForLeave(socket.id, { keepAcidRain: true });
    }
    if (player.room !== 'room_gym_2f') {
      cleanupShowdownSocket(socket.id);
    }

    const newRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    socket.join(newRoom);

    // Notify others in new room (silent: no chat spam on floor/elevator/room moves)
    socket.to(newRoom).emit('player_joined', player, { silent: true });

    // Get all others in new room
    const others = Object.values(players).filter(p =>
      p.id !== socket.id &&
      p.grade === player.grade &&
      p.floor === player.floor &&
      p.room === player.room
    );
    socket.emit('current_room_players', others);
    broadcastStudentList();
  });

  // Chat message
  socket.on('send_chat', (rawText) => {
    const player = players[socket.id];
    if (!player || typeof rawText !== 'string') return;
    const now = Date.now();
    if (!player.isTeacher && socket.lastChatAt && (now - socket.lastChatAt) < 400) return;
    socket.lastChatAt = now;
    const text = rawText.replace(/[\r\n]+/g, ' ').trim().slice(0, 200);
    if (!text) return;

    if (isStudentMuted(player)) {
      socket.emit('chat_muted', { message: '선생님에 의해 채팅이 제한된 상태입니다.' });
      return;
    }

    const cleanText = player.isTeacher ? text : filterBadWords(text);
    const chatItem = {
      id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      senderId: socket.id,
      senderName: player.name,
      studentId: player.studentId,
      grade: player.grade,
      floor: player.floor,
      room: player.room,
      isTeacher: player.isTeacher || false,
      bubbleStyle: resolveChatBubbleEffect(player),
      classBadge: resolveChatClassBadge(player),
      text: cleanText,
      time: new Date().toLocaleTimeString('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' })
    };

    chatLogs.push(chatItem);
    if (chatLogs.length > 200) chatLogs.shift();

    // Broadcast to same floor/server
    const currentRoom = `server_${player.grade}_f${player.floor}_${player.room}`;
    io.to(currentRoom).emit('new_chat', chatItem);

    // Also push to teacher monitoring stream
    io.to('teachers').emit('teacher_chat_log', chatItem);
  });

  // 1:1 Trade System (Disabled per teacher policy - teacher grants items directly)
  socket.on('trade_request', () => {
    socket.emit('teacher_action_alert', {
      message: '🤝 현재 학생 간 1:1 교환 기능은 비활성화되어 있습니다. (선생님께 요청하세요!)'
    });
  });
  socket.on('trade_offer_update', () => {});
  socket.on('trade_execute', () => {});

  // Teacher Item & Gold Grant System
  socket.on('teacher_grant_item', (rawReqData) => {
    const reqData = asPlainObject(rawReqData);
    if (!isAuthorizedTeacherSocket(socket, reqData)) {
      socket.emit('teacher_action_alert', { message: '🔒 교사 암호 인증에 실패했습니다.' });
      return;
    }
    const { targetSocketId, itemKey, count, reason } = reqData;

    const qty = Math.max(1, Math.min(999, parseInt(count, 10) || 1));
    const itemInfo = itemKey === 'gold' 
      ? { name: '골드', icon: '🪙', meta: { type: 'currency' } }
      : ALL_GAME_ITEMS[itemKey];

    if (!itemInfo) {
      socket.emit('teacher_action_alert', { message: '⚠️ 유효하지 않은 아이템 항목입니다.' });
      return;
    }

    const persistGrantToStudent = (p, opts = {}) => {
      if (!p || p.isTeacher || !isValidStudentIdKey(p.studentId)) return;
      const all = getStudentsProgress() || {};
      if (!hasOwn(all, p.studentId) || !all[p.studentId]) return;
      const rec = all[p.studentId];
      if (itemKey === 'gold') {
        rec.gold = Math.max(0, (Number(rec.gold) || 0) + qty);
      } else {
        rec.inventory = Array.isArray(rec.inventory) ? [...rec.inventory] : [];
        addServerInventoryItem(rec.inventory, itemKey, itemInfo.name, qty, itemInfo.icon || '📦', itemInfo.meta || {});
      }
      rec.updatedAt = Date.now();
      all[p.studentId] = rec;
      if (!opts.deferSave) {
        saveStudentsProgress(all, false);
      }
      syncActivePlayerAfterMutation(p.studentId, rec, { deferBroadcast: !!opts.deferSave });
    };

    const payload = {
      itemKey,
      name: itemInfo.name,
      icon: itemInfo.icon,
      count: qty,
      meta: itemInfo.meta || {},
      reason: typeof reason === 'string' ? reason.slice(0, 100) : ''
    };

    if (targetSocketId === 'ALL') {
      // Grant to all connected non-teacher students (batched save + single broadcast)
      Object.values(players).forEach((p) => {
        if (!p.isTeacher) {
          persistGrantToStudent(p, { deferSave: true });
          io.to(p.id).emit('item_granted', payload);
        }
      });
      saveStudentsProgress(getStudentsProgress(), true);
      broadcastStudentList();
      const allGiftMsg = `🎁 [선생님 전체 선물] 전교생에게 [${itemInfo.icon} ${itemInfo.name} x${qty}개]가 지급되었습니다!${payload.reason ? ' (' + payload.reason + ')' : ''}`;
      if (!Array.isArray(global.serverNoticeHistory)) global.serverNoticeHistory = [];
      global.serverNoticeHistory.push({ kind: 'notice', badge: '🎁 선생님 전체 선물', text: allGiftMsg, ts: Date.now() });
      if (global.serverNoticeHistory.length > 20) global.serverNoticeHistory = global.serverNoticeHistory.slice(-20);
      io.emit('teacher_announcement_popup', { message: allGiftMsg });
      socket.emit('teacher_action_alert', {
        message: `✅ [지급 완료] 접속 중인 모든 학생에게 [${itemInfo.icon} ${itemInfo.name} x${qty}개]를 일괄 지급했습니다.`
      });
    } else if (typeof targetSocketId === 'string' && targetSocketId.startsWith('CLASS:')) {
      const classKey = targetSocketId.slice(6).trim(); // e.g. "1-3"
      const m = classKey.match(/^([1-3])-(\d{1,2})$/);
      if (!m) {
        socket.emit('teacher_action_alert', { message: '⚠️ 올바르지 않은 학반 형식입니다.' });
        return;
      }
      const classLabel = `${m[1]}학년 ${parseInt(m[2], 10)}반`;
      const all = getStudentsProgress() || {};
      const matchedSids = new Set();
      for (const [sid, rec] of Object.entries(all)) {
        if (!rec || rec.isTeacher || sid === '교사' || !isValidStudentIdKey(sid)) continue;
        const cInfo = parseStudentClassInfo(sid);
        if (!cInfo || cInfo.classKey !== classKey) continue;
        if (itemKey === 'gold') {
          rec.gold = Math.max(0, (Number(rec.gold) || 0) + qty);
        } else {
          rec.inventory = Array.isArray(rec.inventory) ? [...rec.inventory] : [];
          addServerInventoryItem(rec.inventory, itemKey, itemInfo.name, qty, itemInfo.icon || '📦', itemInfo.meta || {});
        }
        rec.updatedAt = Date.now();
        all[sid] = rec;
        matchedSids.add(sid);
        if (typeof scheduleSheetStudentSync === 'function') scheduleSheetStudentSync(sid);
      }
      let onlineCount = 0;
      Object.values(players).forEach((p) => {
        if (!p || p.isTeacher) return;
        const cInfo = parseStudentClassInfo(p.studentId);
        if (!cInfo || cInfo.classKey !== classKey) return;
        onlineCount++;
        if (all[p.studentId]) {
          syncActivePlayerAfterMutation(p.studentId, all[p.studentId], { deferBroadcast: true });
        }
        io.to(p.id).emit('item_granted', payload);
        io.to(p.id).emit('teacher_announcement_popup', {
          message: `🎁 [${classLabel} 학반 선물] [${itemInfo.icon} ${itemInfo.name} x${qty}개]가 지급되었습니다!${payload.reason ? ' (' + payload.reason + ')' : ''}`
        });
      });
      if (matchedSids.size === 0 && onlineCount === 0) {
        socket.emit('teacher_action_alert', { message: `⚠️ ${classLabel}에 등록/접속 중인 학생이 없습니다.` });
        return;
      }
      saveStudentsProgress(all, true);
      broadcastStudentList();
      socket.emit('teacher_action_alert', {
        message: `✅ [학반 지급 완료] ${classLabel} 전체 ${matchedSids.size}명 (현재 접속 ${onlineCount}명)에게 [${itemInfo.icon} ${itemInfo.name} x${qty}개]를 지급했습니다.`
      });
    } else {
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      const targetPlayer = players[targetSocketId];
      if (targetSocket && targetPlayer) {
        persistGrantToStudent(targetPlayer);
        targetSocket.emit('item_granted', payload);
        targetSocket.emit('teacher_announcement_popup', {
          message: `🎁 [선생님 특별 보상] [${itemInfo.icon} ${itemInfo.name} x${qty}개]가 지급되었습니다!${payload.reason ? ' (' + payload.reason + ')' : ''}`
        });
        socket.emit('teacher_action_alert', {
          message: `✅ [지급 완료] '${targetPlayer.name}' 학생에게 [${itemInfo.icon} ${itemInfo.name} x${qty}개]를 정상 지급했습니다.`
        });
      } else {
        socket.emit('teacher_action_alert', { message: '⚠️ 대상 학생이 접속 중이지 않습니다.' });
      }
    }
  });

  // 🔒 Teacher Server Open/Close Toggle (수업 시작 / 종료 제어)
  socket.on('teacher_toggle_server_state', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) {
      socket.emit('teacher_action_alert', { message: '⚠️ 교사 권한이 없어 서버 상태를 변경할 수 없습니다. (새로고침 후 재로그인 필요)' });
      return;
    }
    if (LOCAL_TEACHER_ONLY) {
      socket.emit('teacher_action_alert', { message: '🔒 로컬 테스트 서버는 교사 전용 모드로 고정되어 학생 입장을 열 수 없습니다.' });
      return;
    }
    const { isOpen, message } = payload;
    const actor = (players[socket.id] && players[socket.id].name) || '교사';
    applyServerGateStateChange(!!isOpen, message || '', actor);
  });

  // Teacher Moderation Tools
  socket.on('teacher_mute', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    const { studentName, durationMinutes } = payload;
    const mins = Math.max(1, Math.min(1440, parseInt(durationMinutes, 10) || 10));
    setStudentMute(studentName, mins);
    io.emit('teacher_action_alert', { message: `[알림] 학생 '${studentName}'의 채팅이 ${mins}분간 금지되었습니다.` });
    broadcastStudentList();
  });

  socket.on('teacher_unmute', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    const { studentName } = payload;
    clearStudentMute(studentName);
    io.emit('teacher_action_alert', { message: `[알림] 학생 '${studentName}'의 채팅 금지가 해제되었습니다.` });
    broadcastStudentList();
  });

  socket.on('teacher_kick_player', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    const { targetSocketId, studentName } = payload;
    const targetSocket = io.sockets.sockets.get(targetSocketId);
    const targetPlayer = players[targetSocketId];
    if (targetPlayer && !targetPlayer.isTeacher && targetPlayer.studentId) {
      revokedStudentBefore.set(targetPlayer.studentId, Date.now());
      for (const [tok, sess] of activeStudentSessions.entries()) {
        if (sess.studentId === targetPlayer.studentId) activeStudentSessions.delete(tok);
      }
      const room = `server_${targetPlayer.grade}_f${targetPlayer.floor}_${targetPlayer.room}`;
      io.to(room).emit('player_left', targetSocketId);
    }
    cleanupMiniGameStateForLeave(targetSocketId);
    if (targetPlayer) {
      delete players[targetSocketId];
      broadcastStudentList();
    }
    if (targetSocket) {
      targetSocket.emit('player_kicked', { message: '선생님에 의해 서버에서 퇴장(강퇴) 조치되었습니다.' });
      setTimeout(() => { try { targetSocket.disconnect(true); } catch (_) {} }, 200);
      io.emit('teacher_action_alert', { message: `[알림] '${studentName || (targetPlayer && targetPlayer.name) || '학생'}'이(가) 선생님에 의해 서버에서 강제 퇴장(강퇴)되었습니다.` });
    }
  });

  socket.on('teacher_get_students', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return;
    broadcastStudentList();
  });

  socket.on('teacher_delete_message', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    const chatId = typeof payload.chatId === 'string' ? payload.chatId.trim() : '';
    if (!chatId || !chatId.startsWith('chat_')) return;
    const logIdx = chatLogs.findIndex(c => c && c.id === chatId);
    if (logIdx !== -1) chatLogs.splice(logIdx, 1);
    io.emit('chat_deleted', { chatId });
  });

  socket.on('teacher_broadcast', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    if (payload.message) {
      if (!Array.isArray(global.serverNoticeHistory)) global.serverNoticeHistory = [];
      global.serverNoticeHistory.push({ kind: 'notice', badge: '📢 선생님 전체 공지', text: String(payload.message), ts: Date.now() });
      if (global.serverNoticeHistory.length > 20) global.serverNoticeHistory = global.serverNoticeHistory.slice(-20);
    }
    io.emit('teacher_announcement_popup', { message: payload.message });
  });

  socket.on('teacher_summon_all_to_me', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    const { floor, room, x, y, message } = payload;
    const p = players[socket.id] || {};

    const teacherPos = {
      floor: (floor !== undefined && floor !== null) ? floor : (p.floor !== undefined ? p.floor : 7),
      room: room || p.room || 'hallway',
      x: x !== undefined ? x : p.x,
      y: y !== undefined ? y : p.y,
      teacherName: p.name || '선생님'
    };

    io.emit('teacher_summon_all', teacherPos);

    if (message) {
      if (!Array.isArray(global.serverNoticeHistory)) global.serverNoticeHistory = [];
      global.serverNoticeHistory.push({ kind: 'notice', badge: '🌀 전원 소환 공지', text: String(message), ts: Date.now() });
      if (global.serverNoticeHistory.length > 20) global.serverNoticeHistory = global.serverNoticeHistory.slice(-20);
      io.emit('teacher_announcement_popup', { message });
    }
  });

  // Boss Raid Event Controls (Teacher)
  socket.on('teacher_start_boss_raid', (rawOpts) => {
    const opts = asPlainObject(rawOpts);
    if (!isAuthorizedTeacherSocket(socket, opts)) return rejectUnauthorizedTeacherSocket(socket);
    const bossName = opts.name || '👾 가죽 골렘';
    const isGolemBoss = bossName.includes('골렘') || bossName.toLowerCase().includes('golem');
    const maxHp = Math.max(50, parseInt(opts.maxHp, 10) || 2000);
    const duration = isGolemBoss ? 180 : 240; // 가죽 골렘 3분, 그 외 보스 4분
    const durLabel = `${Math.round(duration / 60)}분`;
    const now = Date.now();
    bossRaidEvent = {
      active: true,
      name: bossName,
      level: parseInt(opts.level, 10) || 10,
      mode: opts.mode || 'coop',
      unitFilter: opts.unitFilter || 'ALL',
      maxHp: maxHp,
      currentHp: maxHp,
      atk: Math.max(1, parseInt(opts.atk, 10) || 30),
      def: Math.max(0, parseInt(opts.def, 10) || 14),
      rewardGold: Math.max(0, parseInt(opts.rewardGold, 10) || 50),
      rewardExp: Math.max(0, parseInt(opts.rewardExp, 10) || 100),
      duration: duration,
      startedAt: now,
      expiresAt: now + duration * 1000,
      totalHealed: 0,
      maxHealCap: Math.round(maxHp * 0.50),
      lastHealAt: 0,
      stoppedByTeacher: false,
      participants: {}
    };

    io.emit('boss_raid_state', bossRaidEvent);

    const isSoccerBoss = isSoccerFieldBoss(bossRaidEvent.name);
    const locText = isSoccerBoss ? '숭실 운동장(천연잔디 축구장)' : '1학년 2반';

    if (opts.announce !== false) {
      io.emit('teacher_announcement_popup', {
        variant: 'boss',
        title: '🔥 보스 레이드 출현!',
        message: `🔥 [보스레이드 시작] ${locText}에 '${bossRaidEvent.name}'(HP ${bossRaidEvent.maxHp})이(가) 출현했습니다! (제한시간 ${durLabel})`
      });
    }

    if (opts.summonAll) {
      if (isSoccerBoss) {
        io.emit('boss_raid_force_warp', { floor: 1, room: 'playground', x: 18 * 32, y: 35 * 32 });
      } else {
        io.emit('boss_raid_force_warp', { floor: 7, room: 'room_702' });
      }
    }
  });

  socket.on('teacher_stop_boss_raid', (rawPayload) => {
    const payload = asPlainObject(rawPayload);
    if (!isAuthorizedTeacherSocket(socket, payload)) return rejectUnauthorizedTeacherSocket(socket);
    bossRaidEvent.active = false;
    bossRaidEvent.stoppedByTeacher = true;
    bossRaidEvent.expiresAt = 0;
    bossRaidEvent.participants = {};
    io.emit('boss_raid_state', bossRaidEvent);
    io.emit('teacher_action_alert', {
      message: '⏹️ [알림] 교사에 의해 보스레이드 이벤트가 종료되었습니다.'
    });
  });

  // ========================================================
  // REAL-TIME LEADERBOARD TOP 10 (ONLINE + OFFLINE) & STATS SYNC
  // ========================================================
  socket.on('get_leaderboard', () => {
    const p = players[socket.id];
    const payload = buildLeaderboardPayload(p ? p.studentId : '', socket.id);
    socket.emit('leaderboard_data', payload);
  });

  socket.on('player_stats_sync', (rawStats) => {
    const p = players[socket.id];
    const stats = asPlainObject(rawStats);
    if (p && !p.isTeacher) {
      const savedAll = getStudentsProgress() || {};
      const savedRec = (p.studentId && hasOwn(savedAll, p.studentId)) ? savedAll[p.studentId] : null;
      if (savedRec) {
        p.isAccessory2Unlocked = !!savedRec.isAccessory2Unlocked;
        if (stats.level !== undefined) {
          const reqLv = Math.max(1, Math.min(SERVER_MAX_LEVEL, Math.floor(Number(stats.level) || 1)));
          const maxAllowedLv = Math.min(SERVER_MAX_LEVEL, Math.max(p.level || 1, (Number(savedRec.level) || 1) + 2));
          p.level = Math.min(reqLv, maxAllowedLv);
        }
        if (stats.exp !== undefined) {
          const maxExp = Math.max(p.exp || 0, (Number(savedRec.exp) || 0) + 5000);
          p.exp = Math.max(0, Math.min(maxExp, Math.floor(Number(stats.exp) || 0)));
        }
        if (stats.gold !== undefined) {
          const maxGold = Math.max(p.gold || 0, (Number(savedRec.gold) || 0) + 5000);
          p.gold = Math.max(-999999, Math.min(maxGold, Math.floor(Number(stats.gold) || 0)));
        }
        if (stats.equipment && typeof stats.equipment === 'object') {
          const ownedSet = new Set();
          (Array.isArray(savedRec.inventory) ? savedRec.inventory : []).forEach((it) => {
            if (it && it.item && Number(it.count || 0) > 0) ownedSet.add(it.item);
          });
          [savedRec.equipment, p.equipment].forEach((eqMap) => {
            if (eqMap && typeof eqMap === 'object') {
              for (const s of CANONICAL_EQUIP_SLOTS) {
                if (eqMap[s] && eqMap[s].item) ownedSet.add(eqMap[s].item);
              }
            }
          });
          const nextEq = {};
          for (const slot of CANONICAL_EQUIP_SLOTS) {
            const eq = stats.equipment[slot];
            nextEq[slot] = (eq && eq.item && ALL_GAME_ITEMS[eq.item] && ownedSet.has(eq.item)) ? { item: eq.item } : null;
          }
          p.equipment = nextEq;
        }
      } else {
        if (stats.level !== undefined) {
          p.level = Math.max(1, Math.min(3, Math.floor(Number(stats.level) || 1)));
        }
        if (stats.exp !== undefined) {
          p.exp = Math.max(0, Math.min(500, Math.floor(Number(stats.exp) || 0)));
        }
        if (stats.gold !== undefined) {
          p.gold = Math.max(0, Math.min(1000, Math.floor(Number(stats.gold) || 0)));
        }
      }
      const computed = computeStudentCombatStats(p);
      p.atk = computed.atk;
      p.def = computed.def;
    }
  });

  socket.on('boss_raid_attack', (rawPayload) => {
    if (!bossRaidEvent.active || bossRaidEvent.mode !== 'coop') return;
    const attacker = players[socket.id];
    if (!attacker || attacker.isFallen) return;
    const expectedRoom = isSoccerFieldBoss(bossRaidEvent.name) ? 'playground' : 'room_702';
    if (!attacker.isTeacher && attacker.room !== expectedRoom) return;
    const payload = asPlainObject(rawPayload);
    const rateKey = attacker.studentId || socket.id;
    const now = Date.now();
    const lastAtk = lastBossAttackByStudent.get(rateKey) || 0;
    if (!attacker.isTeacher && (now - lastAtk) < 650) {
      return; // 과도한 연속 패킷(매크로/스팸) 방지 (학생별)
    }
    lastBossAttackByStudent.set(rateKey, now);
    const maxAllowedDmg = attacker.isTeacher
      ? 99999
      : Math.max(50, Math.min(1800, (attacker.atk || 10) * 6 + (attacker.level || 1) * 15));
    const rawDmg = parseInt(payload.damage, 10) || 5;
    const dmg = Math.max(1, Math.min(maxAllowedDmg, rawDmg));
    bossRaidEvent.currentHp = Math.max(0, bossRaidEvent.currentHp - dmg);

    const pName = attacker.name || '학생';
    const pStudentId = attacker.studentId || null;
    const partKey = pStudentId || socket.id;
    if (!bossRaidEvent.participants[partKey]) {
      bossRaidEvent.participants[partKey] = { name: pName, damage: 0, hits: 0, isTeacher: !!attacker.isTeacher, studentId: pStudentId, socketId: socket.id };
    }
    bossRaidEvent.participants[partKey].name = pName;
    bossRaidEvent.participants[partKey].socketId = socket.id;
    bossRaidEvent.participants[partKey].isTeacher = !!attacker.isTeacher;
    bossRaidEvent.participants[partKey].damage += dmg;
    bossRaidEvent.participants[partKey].hits = (bossRaidEvent.participants[partKey].hits || 0) + 1;

    const raidLeaderboard = Object.values(bossRaidEvent.participants)
      .filter(p => p && (Number(p.damage) || 0) > 0)
      .sort((a, b) => (b.damage || 0) - (a.damage || 0))
      .map(p => ({
        name: p.name || '학생',
        studentId: p.studentId || null,
        socketId: p.socketId || null,
        damage: Number(p.damage) || 0
      }));

    io.emit('boss_raid_hp_sync', {
      currentHp: bossRaidEvent.currentHp,
      maxHp: bossRaidEvent.maxHp,
      attackerName: pName,
      damage: dmg,
      leaderboard: raidLeaderboard
    });

    if (bossRaidEvent.currentHp <= 0) {
      bossRaidEvent.active = false;
      bossRaidEvent.stoppedByTeacher = true;
      const bossNameLower = String(bossRaidEvent.name || '').toLowerCase();
      const isGolemClear = bossRaidEvent.name.includes('골렘') || bossNameLower.includes('golem');
      const allParts = Object.values(bossRaidEvent.participants);
      const list = allParts.slice().sort((a, b) => b.damage - a.damage);
      const mvp = list.length > 0 ? list[0] : { name: pName, damage: dmg };
      const maxStudentHits = allParts
        .filter(part => !part.isTeacher)
        .reduce((acc, part) => Math.max(acc, Number(part.hits) || 0), 0);
      const baseMinHits = isGolemClear ? 3 : 5;
      const MIN_COOP_HITS = maxStudentHits > 0 ? Math.min(baseMinHits, Math.max(2, maxStudentHits)) : baseMinHits;

      const participantHitsByStudentId = {};
      const participantHitsBySocketId = {};
      allParts.forEach(part => {
        const h = Number(part.hits) || 0;
        if (part.studentId) participantHitsByStudentId[part.studentId] = Math.max(participantHitsByStudentId[part.studentId] || 0, h);
        if (part.socketId) participantHitsBySocketId[part.socketId] = Math.max(participantHitsBySocketId[part.socketId] || 0, h);
      });
      const eligibleParticipants = allParts.filter(part => (Number(part.hits) || 0) >= MIN_COOP_HITS || part.isTeacher);

      // 가죽 골렘 / 케르베로스 / 기말고사 파멸신 토벌 시: 최소 유효 타격 충족 학생들의 영구 세이브에 클리어 플래그 자동 저장
      const isCerbClear = bossRaidEvent.name.includes('케르베로스') || bossNameLower.includes('cerberus') || bossRaidEvent.name.includes('3두마수') || bossRaidEvent.name.includes('삼두마수');
      const isFinalGodClear = bossRaidEvent.name.includes('파멸신') || bossRaidEvent.name.includes('기말고사') || bossNameLower.includes('final');
      if (isGolemClear || isCerbClear || isFinalGodClear) {
        const all = getStudentsProgress();
        eligibleParticipants.forEach(part => {
          if (part.studentId && hasOwn(all, part.studentId) && all[part.studentId]) {
            if (isGolemClear) all[part.studentId].hasClearedFirstBoss = true;
            if (isCerbClear) all[part.studentId].hasClearedCerberusRaid = true;
            if (isFinalGodClear) all[part.studentId].hasClearedFinalGodRaid = true;
            scheduleSheetStudentSync(part.studentId);
          }
        });
        saveStudentsProgress(all, false);
      }

      const clearedPayload = {
        bossName: bossRaidEvent.name,
        rewardGold: bossRaidEvent.rewardGold,
        rewardExp: bossRaidEvent.rewardExp,
        mvp,
        minHitsRequired: MIN_COOP_HITS,
        participantIds: eligibleParticipants.map(p => p.socketId).filter(Boolean),
        participantStudentIds: Array.from(new Set(eligibleParticipants.map(p => p.studentId).filter(Boolean))),
        participantHitsByStudentId,
        participantHitsBySocketId
      };
      bossRaidEvent.participants = {};
      io.emit('boss_raid_cleared', clearedPayload);
      io.emit('boss_raid_state', bossRaidEvent);
    }
  });

  socket.on('boss_raid_heal', () => {
    // 보스 HP 회복 기믹 제거됨 (구버전 클라이언트 호환용 no-op)
    return;
  });

  // Boss Raid Knockout & Revival Sync
  socket.on('player_fallen', () => {
    const p = players[socket.id];
    if (!p) return;
    p.isFallen = true;
    const currentRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    io.to(currentRoom).emit('player_status_updated', { id: socket.id, isFallen: true, name: p.name || '학생' });
  });

  socket.on('request_revive', () => {
    const p = players[socket.id];
    if (!p || !p.isFallen) return;
    const now = Date.now();
    if (p._lastReviveReqAt && (now - p._lastReviveReqAt) < 10000) return;
    p._lastReviveReqAt = now;
    const currentRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    socket.to(currentRoom).emit('revive_requested', { id: socket.id, name: p.name || '학생' });
  });

  socket.on('use_revive_scroll', (rawPayload) => {
    const sender = players[socket.id];
    const { targetSocketId } = asPlainObject(rawPayload);
    if (!sender || sender.isFallen || typeof targetSocketId !== 'string' || targetSocketId === socket.id) return;
    const target = players[targetSocketId];
    if (!target || !target.isFallen) return;
    if (sender.grade !== target.grade || sender.floor !== target.floor || sender.room !== target.room) return;
    if (pendingReviveOffers.has(targetSocketId)) {
      socket.emit('teacher_action_alert', { message: '⏳ 이미 다른 동료가 부활 주문서를 보냈습니다.' });
      return;
    }

    if (!sender.isTeacher) {
      const all = getStudentsProgress() || {};
      const rec = (hasOwn(all, sender.studentId) && all[sender.studentId]) ? all[sender.studentId] : null;
      const senderLv = Math.max(1, Number((rec && rec.level) || sender.level || 1));
      if (senderLv < 5) {
        socket.emit('teacher_action_alert', { message: `🔒 부활 주문서는 Lv.5 이상부터 사용할 수 있습니다! (현재 Lv.${senderLv})` });
        return;
      }
      if (!rec || !Array.isArray(rec.inventory) || getServerInventoryCount(rec.inventory, 'item_revive_scroll') < 1) {
        socket.emit('teacher_action_alert', { message: '⚠️ 보유 중인 부활 주문서가 없습니다.' });
        return;
      }
      rec.inventory = removeServerInventoryItem(rec.inventory, rec.equipment, 'item_revive_scroll', 1);
      rec.updatedAt = Date.now();
      all[sender.studentId] = rec;
      saveStudentsProgress(all, false);
      scheduleSheetStudentSync(sender.studentId);
      socket.emit('revive_scroll_inventory_sync', { inventory: rec.inventory });
    }

    pendingReviveOffers.set(targetSocketId, { fromId: socket.id, fromStudentId: sender.studentId, isTeacher: !!sender.isTeacher, at: Date.now() });
    const currentRoom = `server_${sender.grade}_f${sender.floor}_${sender.room}`;
    io.to(currentRoom).emit('teacher_action_alert', {
      message: `📜 [부활 주문서] ${sender.name || '친구'} 학생이 ${target.name || '친구'} 친구에게 부활 주문서를 보냈습니다!`
    });
    const payload = { revivedBy: sender.name || '친구', senderId: socket.id };
    io.to(targetSocketId).emit('player_revive_offered', payload);
  });

  socket.on('player_revive_declined', () => {
    refundPendingReviveOffer(socket.id);
  });

  socket.on('player_revive_accepted', () => {
    const p = players[socket.id];
    if (!p) return;
    const offer = pendingReviveOffers.get(socket.id);
    if (!offer || (Date.now() - offer.at) > 5 * 60 * 1000) return;
    pendingReviveOffers.delete(socket.id);
    p.isFallen = false;
    const currentRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    io.to(currentRoom).emit('player_status_updated', { id: socket.id, isFallen: false, name: p.name || '학생' });
    io.to(currentRoom).emit('teacher_action_alert', {
      message: `✨ [전투 복귀] ${p.name || '학생'} 학생이 부활을 수락하고 전장으로 복귀했습니다!`
    });
  });

  socket.on('player_respawn_hallway', () => {
    const p = players[socket.id];
    if (!p) return;
    cleanupMiniGameStateForLeave(socket.id);

    const oldRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    socket.leave(oldRoom);
    socket.to(oldRoom).emit('player_left', socket.id, { silent: true });

    p.isFallen = false;
    p.floor = 7;
    p.room = 'hallway';
    p.x = 15 * 32;
    p.y = 10 * 32;

    const newRoom = `server_${p.grade}_f${p.floor}_${p.room}`;
    socket.join(newRoom);
    socket.to(newRoom).emit('player_joined', p, { silent: true });
    io.to(newRoom).emit('player_status_updated', { id: socket.id, isFallen: false, name: p.name || '학생' });

    // Sync other players in hallway to the respawned player
    const others = Object.values(players).filter(other =>
      other.id !== socket.id &&
      other.grade === p.grade &&
      other.floor === p.floor &&
      other.room === p.room
    );
    socket.emit('current_room_players', others);
    broadcastStudentList();
  });

  socket.on('field_monster_defeat', (rawPayload) => {
    const killer = players[socket.id];
    const { mobId, respawnSec } = asPlainObject(rawPayload);
    if (!killer || typeof mobId !== 'string') return;
    const validRooms = ['playground', 'room_history', 'room_cafeteria', 'room_gym', 'playground_memorial'];
    if (!killer.isTeacher && !validRooms.includes(killer.room)) return;
    const now = Date.now();
    if (!killer.isTeacher && socket.lastMobDefeatAt && (now - socket.lastMobDefeatAt) < 500) return;
    socket.lastMobDefeatAt = now;
    const cleanMobId = mobId.trim().slice(0, 64);
    if (!cleanMobId || !/^(mob_|bball_|futsal_|hist_mob_|caf_mob_|gym_mob_|mem_mob_|battle_)[a-zA-Z0-9_-]+$/.test(cleanMobId)) return;
    for (const mId of Object.keys(defeatedFieldMobs)) {
      if (now >= defeatedFieldMobs[mId]) delete defeatedFieldMobs[mId];
    }
    if (Object.keys(defeatedFieldMobs).length >= 200) return;
    const clampedSec = Math.max(5, Math.min(30, parseInt(respawnSec, 10) || 15));
    const respawnAt = now + clampedSec * 1000;
    defeatedFieldMobs[cleanMobId] = respawnAt;
    io.emit('field_monster_defeated_sync', {
      mobId: cleanMobId,
      respawnAt,
      defeatedBy: killer.name || '동료'
    });
  });

  // ========================================================
  // 1학년 3반 컴퓨터실 산성비 4석 동시 플레이 핸들러
  // ========================================================
  socket.on('request_acid_rain_seat', (rawData, callback) => {
    const cb = (typeof rawData === 'function') ? rawData : callback;
    const p = players[socket.id];
    if (!p) {
      if (typeof cb === 'function') cb({ allowed: false, message: '로그인 후 이용할 수 있습니다.' });
      return;
    }
    const isTeacher = !!(socket.isTeacher || p.isTeacher);
    if (!isTeacher && p.room !== 'room_703') {
      if (typeof cb === 'function') cb({ allowed: false, message: '1학년 3반 컴퓨터실에서만 이용할 수 있습니다.' });
      return;
    }

    if (activeAcidRainPlayers.has(socket.id)) {
      if (typeof cb === 'function') {
        cb({ allowed: true, seatIndex: activeAcidRainPlayers.get(socket.id).seatIndex });
      }
      return;
    }

    const activeStudentSeats = Array.from(activeAcidRainPlayers.values()).filter(entry => !entry.isTeacher);
    if (!isTeacher && activeStudentSeats.length >= 4) {
      if (typeof cb === 'function') {
        cb({
          allowed: false,
          message: '🖥️ [컴퓨터실 이용 안내]\n\n현재 1학년 3반 컴퓨터실의 모든 좌석(4석)에서 친구들이 산성비 타자 연습을 진행 중입니다!\n\n다른 친구가 게임을 마칠 때까지 잠시만 기다려주세요!'
        });
      }
      return;
    }

    let freeSeat = -1;
    if (!isTeacher) {
      const usedSeats = new Set(activeStudentSeats.map(entry => entry.seatIndex));
      freeSeat = 0;
      for (let i = 0; i < 4; i++) {
        if (!usedSeats.has(i)) {
          freeSeat = i;
          break;
        }
      }
    }

    activeAcidRainPlayers.set(socket.id, {
      studentId: p.studentId || 'unknown',
      name: p.name || '학생',
      isTeacher,
      seatIndex: freeSeat,
      joinedAt: Date.now()
    });

    if (typeof cb === 'function') {
      cb({ allowed: true, seatIndex: freeSeat });
    }

    broadcastAcidRainSeats();
  });

  socket.on('leave_acid_rain_seat', () => {
    if (activeAcidRainPlayers.has(socket.id)) {
      activeAcidRainPlayers.delete(socket.id);
      broadcastAcidRainSeats();
    }
  });


  // ========================================================
  // 숭실 3v3 브롤볼 (Brawl Ball) 소켓 핸들러
  // ========================================================
  socket.on('brawl_queue_join', () => {
    const p = players[socket.id];
    if (!p || (!p.isTeacher && p.room !== 'playground')) return;
    if (isBrawlParticipant(socket.id)) return;

    if (!brawlQueue.some(q => q.socketId === socket.id)) {
      brawlQueue.push({
        socketId: socket.id,
        studentId: p.studentId || ('player_' + socket.id.substring(0, 5)),
        name: p.name || '학생',
        avatar: p.avatar || 'boy_blue',
        joinedAt: Date.now()
      });
    }
    broadcastBrawlQueue();

    if (brawlQueue.length >= 6) {
      startBrawlMatchFromQueue(false);
    }
  });

  socket.on('brawl_queue_leave', () => {
    const idx = brawlQueue.findIndex(p => p.socketId === socket.id);
    if (idx !== -1) {
      brawlQueue.splice(idx, 1);
      broadcastBrawlQueue();
    }
  });

  socket.on('brawl_queue_start_test', () => {
    const p = players[socket.id];
    if (!p || !p.isTeacher) return;

    if (brawlQueue.length === 0) {
      brawlQueue.push({
        socketId: socket.id,
        studentId: p.studentId || 'teacher',
        name: p.name || '선생님',
        avatar: p.avatar || 'teacher',
        joinedAt: Date.now()
      });
    }
    startBrawlMatchFromQueue(true);
  });

  socket.on('brawl_ball_kick', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    if (brawlMatch && Number.isFinite(data.x) && Number.isFinite(data.y)) {
      brawlMatch.ball = {
        ...brawlMatch.ball,
        x: Math.max(0, Math.min(4000, data.x)),
        y: Math.max(0, Math.min(4000, data.y)),
        vx: Number.isFinite(data.vx) ? Math.max(-50, Math.min(50, data.vx)) : 0,
        vy: Number.isFinite(data.vy) ? Math.max(-50, Math.min(50, data.vy)) : 0,
        carrierId: null,
        carrierName: '',
        carrierTeam: null
      };
    }
    emitToPlayground('brawl_ball_kicked', { ...data, playerId: socket.id });
  });

  socket.on('brawl_player_tackle', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    emitToPlayground('brawl_player_tackled', { ...data, playerId: socket.id });
  });

  socket.on('brawl_tackle_hit', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    emitToPlayground('brawl_tackle_hit_event', data);
  });

  socket.on('brawl_shield_deflect', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    emitToPlayground('brawl_shield_deflect_event', { ...data, victimId: socket.id });
  });

  socket.on('brawl_super_shot', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    if (brawlMatch && Number.isFinite(data.x) && Number.isFinite(data.y)) {
      brawlMatch.ball = {
        ...brawlMatch.ball,
        x: Math.max(0, Math.min(4000, data.x)),
        y: Math.max(0, Math.min(4000, data.y)),
        vx: Number.isFinite(data.vx) ? Math.max(-60, Math.min(60, data.vx)) : 0,
        vy: Number.isFinite(data.vy) ? Math.max(-60, Math.min(60, data.vy)) : 0,
        carrierId: null,
        carrierName: '',
        carrierTeam: null
      };
    }
    emitToPlayground('brawl_super_shot_event', { ...data, playerId: socket.id });
  });

  socket.on('brawl_mega_tackle', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    emitToPlayground('brawl_mega_tackle_event', { ...data, playerId: socket.id });
  });

  socket.on('brawl_obstacle_break', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    emitToPlayground('brawl_obstacle_break_event', data);
  });

  socket.on('brawl_powerup_collected', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id) || !data.id) return;
    if (brawlMatch && Array.isArray(brawlMatch.powerups)) {
      const idx = brawlMatch.powerups.findIndex(pw => pw.id === data.id);
      if (idx === -1) return;
      brawlMatch.powerups.splice(idx, 1);
    }
    emitToPlayground('brawl_powerup_collected_event', data);
  });

  socket.on('brawl_ball_sync', (rawData) => {
    const data = asPlainObject(rawData);
    if (!players[socket.id] || !isBrawlParticipant(socket.id)) return;
    if (!Number.isFinite(data.x) || !Number.isFinite(data.y)) return;
    if (brawlMatch) {
      brawlMatch.ball = {
        ...brawlMatch.ball,
        x: Math.max(0, Math.min(4000, data.x)),
        y: Math.max(0, Math.min(4000, data.y)),
        vx: Number.isFinite(data.vx) ? Math.max(-50, Math.min(50, data.vx)) : 0,
        vy: Number.isFinite(data.vy) ? Math.max(-50, Math.min(50, data.vy)) : 0,
        carrierId: data.carrierId || null,
        carrierName: typeof data.carrierName === 'string' ? data.carrierName.slice(0, 24) : '',
        carrierTeam: (data.carrierTeam === 'blue' || data.carrierTeam === 'red') ? data.carrierTeam : null
      };
    }
    emitToPlayground('brawl_ball_synced', data, socket.id);
  });

  socket.on('brawl_goal_scored', (rawData) => {
    const data = asPlainObject(rawData);
    if (!brawlMatch || brawlMatch.status !== 'playing') return;
    if (Date.now() < (brawlMatch.kickoffUntil || 0)) return;
    if (!isBrawlParticipant(socket.id)) return;
    const goalMatchId = brawlMatch.matchId;
    const scoringTeam = data.team;
    if (scoringTeam !== 'blue' && scoringTeam !== 'red') return;
    const curBall = brawlMatch.ball;
    if (curBall && Number.isFinite(curBall.x) && Number.isFinite(curBall.y)) {
      const ballX = curBall.x;
      const ballY = curBall.y;
      if (ballX < 37 * 32 || ballX > 49 * 32) return;
      if (scoringTeam === 'blue' && ballY > 26 * 32) return;
      if (scoringTeam === 'red' && ballY < 44 * 32) return;
    }
    brawlMatch.status = 'goal_celebration';
    brawlMatch.score[scoringTeam]++;
    io.emit('brawl_goal_scored_event', {
      team: scoringTeam,
      scorerName: typeof data.scorerName === 'string' ? data.scorerName.slice(0, 24) : '선수',
      score: brawlMatch.score
    });

    if (brawlMatch.score[scoringTeam] >= 2) {
      endBrawlMatch(scoringTeam, '🔥 2골 선승 달성! 승리!');
    } else {
      setTimeout(() => {
        if (brawlMatch && brawlMatch.matchId === goalMatchId && brawlMatch.status !== 'ended') {
          brawlMatch.status = 'playing';
          brawlMatch.kickoffUntil = Date.now() + 3000;
          brawlMatch.ball = {
            x: 43 * 32,
            y: 35 * 32,
            vx: 0,
            vy: 0,
            carrierId: null,
            carrierName: '',
            carrierTeam: null
          };
          const allMatched = [...(brawlMatch.teams.blue || []), ...(brawlMatch.teams.red || [])];
          for (const m of allMatched) {
            if (m.spawnX !== undefined && m.spawnY !== undefined) {
              m.x = m.spawnX;
              m.y = m.spawnY;
            }
            if (!m.isBot && m.socketId && players[m.socketId]) {
              const p = players[m.socketId];
              p.x = m.spawnX;
              p.y = m.spawnY;
              p.direction = (m.team === 'blue') ? 'up' : 'down';
              const roomName = `server_${p.grade}_f${p.floor}_${p.room}`;
              io.to(roomName).emit('player_moved', {
                id: p.id,
                x: p.x,
                y: p.y,
                direction: p.direction
              });
            }
          }
          io.emit('brawl_ball_reset', {
            ball: brawlMatch.ball,
            status: 'playing',
            kickoffUntil: brawlMatch.kickoffUntil
          });
        }
      }, 2500);
    }
  });

  ensureShowdownState();

  socket.on('gym2f_gate_toggle', (data) => {
    if (!socket.isTeacher) return;
    global.showdownState.isOpen = !!(data && data.isOpen);
    global.gym2fPvpOpen = global.showdownState.isOpen;
    if (!global.showdownState.isOpen) {
      clearAllShowdownTimers();
      global.showdownState.matchActive = false;
      global.showdownState.matchEndAt = 0;
      global.showdownState.countdownEndAt = 0;
      global.showdownState.fighters = [];
      global.showdownState.applicants = [];
      global.showdownState.crates = [];
      global.showdownState.crateQuiz = null;
      emitShowdownCrates();
      for (const [sid, op] of Object.entries(players)) {
        if (op && op.room === 'room_gym_2f' && !op.isTeacher) {
          io.to(sid).emit('showdown_force_exit', {});
        }
      }
    }
    emitShowdownState();
  });

  socket.on('showdown_announce', () => {
    if (!socket.isTeacher) return;
    const msg = '⚔️ [쇼다운 개방] 체육관 2층 최강자전에 도전하세요!';
    if (!Array.isArray(global.serverNoticeHistory)) global.serverNoticeHistory = [];
    global.serverNoticeHistory.push({ kind: 'notice', badge: '⚔️ 쇼다운 공지', text: msg, ts: Date.now() });
    if (global.serverNoticeHistory.length > 20) global.serverNoticeHistory = global.serverNoticeHistory.slice(-20);
    io.emit('showdown_announcement', { message: msg });
  });

  socket.on('showdown_apply', () => {
    const p = players[socket.id];
    if (!p || !global.showdownState.isOpen) return;
    const st = global.showdownState;
    if (st.fighters.some(f => f.socketId === socket.id)) return;
    const idx = st.applicants.findIndex(a => a.socketId === socket.id);
    if (idx >= 0) {
      st.applicants.splice(idx, 1);
    } else {
      st.applicants.push({ socketId: socket.id, name: p.name || '학생', studentId: p.studentId || '' });
    }
    emitShowdownState();
  });

  socket.on('showdown_approve', (data) => {
    if (!socket.isTeacher) return;
    const st = global.showdownState;
    const targetId = data && data.socketId;
    if (!targetId || st.fighters.length >= 2) return;
    const idx = st.applicants.findIndex(a => a.socketId === targetId);
    if (idx < 0) return;
    const [app] = st.applicants.splice(idx, 1);
    const corner = st.fighters.some(f => f.corner === 'blue') ? 'red' : 'blue';
    const tp = players[targetId];
    const maxHp = Math.max(100, Math.min(360, Number(tp && tp.maxHp) || 140));
    st.fighters.push({ ...app, corner, hp: maxHp, maxHp });
    io.to(targetId).emit('showdown_enter_ring', { corner });
    emitShowdownState();
  });

  socket.on('showdown_remove_fighter', (data) => {
    if (!socket.isTeacher) return;
    const st = global.showdownState;
    const targetId = data && data.socketId;
    if (!targetId) return;
    st.fighters = st.fighters.filter(f => f.socketId !== targetId);
    if (st.fighters.length < 2 && st.matchActive) {
      clearAllShowdownTimers();
      st.matchActive = false;
      st.matchEndAt = 0;
      st.countdownEndAt = 0;
      st.crates = [];
      st.crateQuiz = null;
      emitShowdownCrates();
    }
    io.to(targetId).emit('gym2f_arena_reset', {});
    emitShowdownState();
  });

  socket.on('showdown_start', (data) => {
    if (!socket.isTeacher) return;
    const st = global.showdownState;
    clearAllShowdownTimers();
    const sec = Math.max(15, Math.min(300, Math.floor(Number(data && data.roundSec) || st.roundSec || 60)));
    st.roundSec = sec;
    st.countdownEndAt = Date.now() + 3000;
    st.matchActive = true;
    st.matchEndAt = st.countdownEndAt + sec * 1000;
    st.crates = [];
    st.crateQuiz = null;
    st.fighters = st.fighters.map(f => ({ ...f, hp: f.maxHp || 300, maxHp: f.maxHp || 300 }));
    emitShowdownCrates();
    io.emit('showdown_match_begin', {
      fighters: st.fighters,
      countdownEndAt: st.countdownEndAt,
      matchEndAt: st.matchEndAt,
      roundSec: sec
    });
    if (st.fighters.length >= 2) {
      scheduleShowdownMatchEndTimer();
      global.showdownCrateSpawnDelayTimer = setTimeout(() => {
        global.showdownCrateSpawnDelayTimer = null;
        if (!st.matchActive) return;
        global.showdownCrateSpawnInterval = setInterval(() => {
          spawnShowdownCrate();
        }, 20000);
      }, 3000);
    }
    emitShowdownState();
  });

  socket.on('showdown_crate_touch', (data) => {
    const st = global.showdownState;
    if (!st.matchActive || st.crateQuiz || !data || !data.crateId) return;
    if (Date.now() < (st.countdownEndAt || 0)) return;
    const fighter = st.fighters.find(f => f.socketId === socket.id);
    if (!fighter) return;
    const idx = (st.crates || []).findIndex(c => c.id === data.crateId);
    if (idx < 0) return;
    st.crates.splice(idx, 1);
    emitShowdownCrates();
    clearShowdownMatchTimer();
    const q = pickShowdownCrateQuestion();
    const other = st.fighters.find(f => f.socketId !== socket.id);
    const now = Date.now();
    st.crateQuiz = {
      crateId: data.crateId,
      priorityId: socket.id,
      priorityName: fighter.name || '참가자',
      otherId: other ? other.socketId : null,
      otherName: other ? (other.name || '상대') : '',
      stolen: false,
      question: q.question,
      options: q.options,
      answer: q.answer,
      pausedAt: now,
      deadlineAt: now + 6000
    };
    emitToGym2f('showdown_crate_quiz', {
      priorityId: st.crateQuiz.priorityId,
      priorityName: st.crateQuiz.priorityName,
      otherId: st.crateQuiz.otherId,
      otherName: st.crateQuiz.otherName,
      deadlineAt: st.crateQuiz.deadlineAt,
      question: q.question,
      options: q.options
    });
    global.showdownCrateTurnTimer = setTimeout(() => {
      handleShowdownCrateTurnFail('시간 초과');
    }, 6000);
  });

  socket.on('showdown_crate_answer', (data) => {
    const st = global.showdownState;
    if (!st.matchActive || !st.crateQuiz) return;
    const cq = st.crateQuiz;
    if (cq.priorityId !== socket.id) return;
    if (global.showdownCrateTurnTimer) {
      clearTimeout(global.showdownCrateTurnTimer);
      global.showdownCrateTurnTimer = null;
    }
    const chosen = String((data && data.answer) || '').trim();
    const isCorrect = chosen === String(cq.answer || '').trim();
    if (!isCorrect) {
      handleShowdownCrateTurnFail('오답');
      return;
    }
    const buffs = ['heal', 'atk', 'haste', 'shield'];
    const buff = buffs[Math.floor(Math.random() * buffs.length)];
    const winner = st.fighters.find(f => f.socketId === socket.id);
    if (buff === 'heal' && winner) {
      const healAmt = Math.max(15, Math.round((Number(winner.maxHp) || 140) * 0.3));
      winner.hp = Math.min(winner.maxHp || 140, (Number(winner.hp) || 0) + healAmt);
      emitToGym2f('showdown_hp_update', { fighters: st.fighters });
    }
    const winnerId = socket.id;
    const winnerName = cq.priorityName || (winner && winner.name) || '참가자';
    const pausedAt = cq.pausedAt;
    const correctAnswer = cq.answer;
    resumeShowdownAfterCrateQuiz(pausedAt);
    emitToGym2f('showdown_crate_resolved', {
      winnerId,
      winnerName,
      buff,
      correctAnswer,
      matchEndAt: st.matchEndAt
    });
  });

  socket.on('showdown_stop', () => {
    if (!socket.isTeacher) return;
    const st = global.showdownState;
    clearAllShowdownTimers();
    st.matchActive = false;
    st.matchEndAt = 0;
    st.countdownEndAt = 0;
    st.crates = [];
    st.crateQuiz = null;
    emitShowdownCrates();
    emitShowdownState();
  });

  socket.on('pvp_hp_sync', (data) => {
    const st = global.showdownState;
    if (!st.matchActive || !data) return;
    const fighter = st.fighters.find(f => f.socketId === socket.id);
    if (!fighter) return;
    fighter.maxHp = Math.max(100, Math.min(400, Number(data.maxHp) || fighter.maxHp || 140));
    fighter.hp = Math.max(0, Math.min(fighter.maxHp, Number(data.hp) || 0));
    for (const [sid, op] of Object.entries(players)) {
      if (op && op.room === 'room_gym_2f') {
        io.to(sid).emit('showdown_hp_update', { fighters: st.fighters });
      }
    }
    if (fighter.hp <= 0) {
      clearAllShowdownTimers();
      const winner = st.fighters.find(f => f.socketId !== socket.id);
      const winStats = winner ? recordShowdownResult(winner, fighter) : { wins: 0, losses: 0 };
      st.matchActive = false;
      st.matchEndAt = 0;
      st.countdownEndAt = 0;
      st.crates = [];
      st.crateQuiz = null;
      emitShowdownCrates();
      for (const [sid, op] of Object.entries(players)) {
        if (op && op.room === 'room_gym_2f') {
          io.to(sid).emit('showdown_match_end', {
            winnerId: winner ? winner.socketId : null,
            winnerName: winner ? winner.name : '',
            reason: 'KO'
          });
          if (winner) {
            io.to(sid).emit('showdown_announcement', {
              message: `🏆 ${winner.name}님이 KO로 승리했습니다! (${winStats.wins}승 ${winStats.losses}패)`
            });
          }
        }
      }
      emitShowdownState();
    }
  });

  socket.on('gym2f_reset_arena', () => {
    if (!socket.isTeacher) return;
    const st = global.showdownState;
    clearAllShowdownTimers();
    st.applicants = [];
    st.fighters = [];
    st.matchActive = false;
    st.matchEndAt = 0;
    st.countdownEndAt = 0;
    st.crates = [];
    st.crateQuiz = null;
    emitShowdownCrates();
    io.emit('gym2f_arena_reset', {});
    emitShowdownState();
  });

  socket.on('showdown_cheer', (data) => {
    const p = players[socket.id];
    if (!p || p.room !== 'room_gym_2f' || !data) return;
    const emoji = ['🔥', '👏', '😮'].includes(data.emoji) ? data.emoji : null;
    if (!emoji) return;
    for (const [sid, op] of Object.entries(players)) {
      if (op && op.room === 'room_gym_2f') {
        io.to(sid).emit('showdown_cheer', { senderId: socket.id, emoji });
      }
    }
  });

  socket.on('pvp_action', (data) => {
    const p = players[socket.id];
    if (!p || p.room !== 'room_gym_2f' || !data) return;
    const st = global.showdownState;
    const isApproved = st.matchActive && st.fighters.some(f => f.socketId === socket.id);
    if (!socket.isTeacher && !isApproved) return;
    const payload = { ...data, senderId: socket.id };
    for (const [sid, op] of Object.entries(players)) {
      if (sid !== socket.id && op && op.room === 'room_gym_2f') {
        io.to(sid).emit('pvp_action', payload);
      }
    }
  });

  socket.on('disconnect', () => {
    cleanupMiniGameStateForLeave(socket.id);
    cleanupShowdownSocket(socket.id);

    const player = players[socket.id];
    if (player) {
      const room = `server_${player.grade}_f${player.floor}_${player.room}`;
      socket.to(room).emit('player_left', socket.id);
      delete players[socket.id];
      if (Object.keys(players).length === 0) {
        lastOccupiedAt = Date.now();
      }
      broadcastStudentList();
    }
    console.log(`[Disconnect] Socket ID: ${socket.id}`);
  });
});

// ========================================================
// BOSS RAID SERVER MONITOR (글로벌 단일 타이머 — 3분 제한시간, 파티 전멸 Wipe, 필드 몬스터 리스폰 정리)
// ========================================================
const bossRaidMonitorTimer = setInterval(() => {
  const now = Date.now();

  // 0. Field Monsters Expired Respawn Cleanup (농구장·풋살장·체육관·역사관·급식실 리스폰 완료 몬스터 제거)
  for (const mId in defeatedFieldMobs) {
    if (now >= defeatedFieldMobs[mId]) {
      delete defeatedFieldMobs[mId];
    }
  }

  if (!bossRaidEvent.active) return;

  if (bossRaidEvent.mode !== 'coop') {
    if (bossRaidEvent.expiresAt && now >= bossRaidEvent.expiresAt) {
      bossRaidEvent.active = false;
      bossRaidEvent.stoppedByTeacher = true;
      io.emit('boss_raid_state', bossRaidEvent);
    }
    return;
  }

  // 1. 3분(180초) 타임오버 감지
  if (bossRaidEvent.expiresAt && now >= bossRaidEvent.expiresAt) {
    if (bossRaidEvent.currentHp > 0) {
      const targetRoom = isSoccerFieldBoss(bossRaidEvent.name) ? 'playground' : 'room_702';
      bossRaidEvent.active = false;
      bossRaidEvent.stoppedByTeacher = true;
      bossRaidEvent.currentHp = bossRaidEvent.maxHp;
      bossRaidEvent.totalHealed = 0;
      bossRaidEvent.lastHealAt = 0;
      bossRaidEvent.participants = {};
      const durSec = bossRaidEvent.duration || 240;
      const durLabel = `${Math.round(durSec / 60)}분`;
      io.emit('boss_raid_timeout', {
        message: `⏰ [레이드 시간 초과] ${durLabel} 제한 시간이 초과되었습니다! 보스가 광폭화하여 체력을 완전히 회복하고 모두를 복도로 밀어냈습니다!`
      });
      io.emit('boss_raid_state', bossRaidEvent);
      io.emit('boss_raid_force_warp_hallway', { targetRoom });
      return;
    }
  }

  // 2. 보스방 파티 전멸(Wipe) 감지 (실제 레이드 참여 도전자 기준)
  if (bossRaidEvent.currentHp < bossRaidEvent.maxHp && bossRaidEvent.currentHp > 0) {
    const isSoccerBoss = isSoccerFieldBoss(bossRaidEvent.name);
    const targetRoom = isSoccerBoss ? 'playground' : 'room_702';
    const participantEntries = Object.values(bossRaidEvent.participants || {});
    const participantSocketIds = new Set(participantEntries.map(pt => pt && pt.socketId).filter(Boolean));
    const participantStudentIds = new Set(participantEntries.map(pt => pt && pt.studentId).filter(Boolean));
    const activeParticipantsInRoom = Object.values(players).filter(p =>
      p.room === targetRoom && (participantSocketIds.has(p.id) || (p.studentId && participantStudentIds.has(p.studentId)))
    );
    const studentParticipants = activeParticipantsInRoom.filter(p => !p.isTeacher);
    const aliveStudents = studentParticipants.filter(p => !p.isFallen);

    if (studentParticipants.length > 0 && aliveStudents.length === 0) {
      const reason = '전원 기절로 파티 전멸';
      bossRaidEvent.currentHp = bossRaidEvent.maxHp;
      bossRaidEvent.totalHealed = 0;
      bossRaidEvent.lastHealAt = 0;
      bossRaidEvent.participants = {};
      bossRaidEvent.startedAt = now;
      bossRaidEvent.expiresAt = now + (bossRaidEvent.duration || 240) * 1000;

      io.emit('boss_raid_wiped', {
        message: `💀 [파티 전멸] ${reason}! 보스가 체력을 완전히 회복했습니다 (HP 100%)!`
      });
      io.emit('boss_raid_hp_sync', {
        currentHp: bossRaidEvent.maxHp,
        maxHp: bossRaidEvent.maxHp,
        totalHealed: 0,
        maxHealCap: bossRaidEvent.maxHealCap || Math.round((bossRaidEvent.maxHp || 2000) * 0.50),
        leaderboard: []
      });
      io.emit('boss_raid_state', bossRaidEvent);
    }
  }
}, 1000);
if (typeof bossRaidMonitorTimer.unref === 'function') {
  bossRaidMonitorTimer.unref();
}

function checkIdleServerAutoClose() {
  if (Object.keys(players).length > 0) {
    lastOccupiedAt = Date.now();
    return false;
  }
  if (!serverGateState.isOpen) return false;
  if (Date.now() - lastOccupiedAt >= IDLE_AUTO_CLOSE_MS) {
    applyServerGateStateChange(
      false,
      '장시간(20분 이상) 접속자가 없어 서버가 자동으로 닫혔습니다.\n선생님께서 다시 서버를 열어주실 때까지 잠시 대기해주세요!',
      '시스템(20분 미접속 자동닫힘)',
      { ephemeralMessage: true }
    );
    console.log(`[Server Gate] Auto-closed after ${Math.round(IDLE_AUTO_CLOSE_MS / 1000)}s with 0 connected players.`);
    return true;
  }
  return false;
}

const idleAutoCloseTimer = setInterval(
  checkIdleServerAutoClose,
  Math.min(60000, Math.max(200, Math.floor(IDLE_AUTO_CLOSE_MS / 4)))
);
if (typeof idleAutoCloseTimer.unref === 'function') {
  idleAutoCloseTimer.unref();
}

const dailyChampionsTimer = setInterval(() => {
  refreshDailyChatChampions(false);
}, 30 * 1000);
if (typeof dailyChampionsTimer.unref === 'function') {
  dailyChampionsTimer.unref();
}

const treasureMonitorTimer = setInterval(() => {
  checkTreasureChestSchedule();
}, 10 * 1000);
if (typeof treasureMonitorTimer.unref === 'function') {
  treasureMonitorTimer.unref();
}

// =========================================================================
// 🗿 100주년 기념관 평지 광장 중간보스 [백년의 대리석 수호거상]
//    - KST 매시각 :30:00 ~ :50:00 (20분간) 자동 출현
//    - 서버 공용 선착순 1명 토벌 시 즉시 소멸 ➔ 다음 시각 :30:00 재출현
//    - 학생별 출현 1회당 도전 1회 제한 (교사 테스트 면제)
// =========================================================================
const MEMORIAL_MIDBOSS_CFG = {
  id: 'boss_centennial_colossus',
  name: '백년의 대리석 수호거상',
  icon: '🗿',
  maxHp: 1000,
  atk: 105,
  def: 55,
  durationSec: 180,
  rewardGold: 500,
  rewardExp: 1000,
  firstRewardGold: 500,
  firstRewardExp: 1000,
  firstMarbleCount: 3,
  repeatRewardGold: 150,
  repeatRewardExp: 300,
  coinCount: 2,
  marbleCount: 3,
  omrWandRate: 0,
  titleId: 'title_centennial_guardian',
  titleName: '🏛️ 백년의 수호자',
  spawnMinStart: 30,
  spawnMinEnd: 50
};

const memorialMidBossState = {
  defeatedWindowKey: null,
  defeatedBy: null,
  defeatedAt: 0,
  forcedWindowKey: null,
  forcedEndsAt: 0,
  attemptedByWindow: new Map(), // windowKey -> Set<studentId>
  lastBroadcastKey: null,
  lastBroadcastActive: false
};

function getMemorialMidBossSnapshot(now = Date.now(), studentId = null) {
  const KST_OFFSET = 9 * 3600000;
  const kst = new Date(now + KST_OFFSET);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(kst.getUTCDate()).padStart(2, '0');
  const h = kst.getUTCHours();
  const min = kst.getUTCMinutes();

  const kstHourStartUtc = Date.UTC(y, kst.getUTCMonth(), kst.getUTCDate(), h, 0, 0, 0) - KST_OFFSET;
  const naturalWindowKey = `${y}-${m}-${d}-${String(h).padStart(2, '0')}`;
  const naturalStartAt = kstHourStartUtc + MEMORIAL_MIDBOSS_CFG.spawnMinStart * 60000;
  const naturalEndAt = kstHourStartUtc + MEMORIAL_MIDBOSS_CFG.spawnMinEnd * 60000;
  const nextHourSpawnAt = kstHourStartUtc + (60 + MEMORIAL_MIDBOSS_CFG.spawnMinStart) * 60000;

  let windowKey = naturalWindowKey;
  let endsAt = naturalEndAt;
  let nextSpawnAt = (min < MEMORIAL_MIDBOSS_CFG.spawnMinStart) ? naturalStartAt : nextHourSpawnAt;
  let isForced = false;
  let inWindow = (min >= MEMORIAL_MIDBOSS_CFG.spawnMinStart && min < MEMORIAL_MIDBOSS_CFG.spawnMinEnd);

  if (memorialMidBossState.forcedEndsAt > now && memorialMidBossState.forcedWindowKey) {
    isForced = true;
    windowKey = memorialMidBossState.forcedWindowKey;
    endsAt = memorialMidBossState.forcedEndsAt;
    inWindow = true;
  } else if (memorialMidBossState.forcedEndsAt > 0 && memorialMidBossState.forcedEndsAt <= now) {
    memorialMidBossState.forcedEndsAt = 0;
    memorialMidBossState.forcedWindowKey = null;
  }

  const isDefeated = (memorialMidBossState.defeatedWindowKey === windowKey);
  const active = inWindow && !isDefeated;
  const status = active ? 'active' : (isDefeated ? 'defeated' : 'waiting');
  if (isDefeated && !isForced) {
    nextSpawnAt = nextHourSpawnAt;
  }

  let myAttempted = false;
  if (studentId) {
    const s = memorialMidBossState.attemptedByWindow.get(windowKey);
    if (s && s.has(String(studentId))) myAttempted = true;
  }

  return {
    id: MEMORIAL_MIDBOSS_CFG.id,
    name: MEMORIAL_MIDBOSS_CFG.name,
    icon: MEMORIAL_MIDBOSS_CFG.icon,
    active,
    status,
    isForced,
    windowKey,
    endsAt: active ? endsAt : 0,
    nextSpawnAt,
    defeatedBy: isDefeated ? memorialMidBossState.defeatedBy : null,
    defeatedAt: isDefeated ? memorialMidBossState.defeatedAt : 0,
    myAttempted,
    maxHp: MEMORIAL_MIDBOSS_CFG.maxHp,
    atk: MEMORIAL_MIDBOSS_CFG.atk,
    def: MEMORIAL_MIDBOSS_CFG.def,
    durationSec: MEMORIAL_MIDBOSS_CFG.durationSec,
    rewardGold: MEMORIAL_MIDBOSS_CFG.rewardGold,
    rewardExp: MEMORIAL_MIDBOSS_CFG.rewardExp,
    serverNow: now
  };
}

function pruneMemorialAttemptHistory(keepWindowKey) {
  const keys = Array.from(memorialMidBossState.attemptedByWindow.keys());
  while (keys.length > 2) {
    const k = keys.shift();
    if (k !== keepWindowKey) memorialMidBossState.attemptedByWindow.delete(k);
  }
}

function checkMemorialMidBossSchedule() {
  const snap = getMemorialMidBossSnapshot();
  const prevActive = memorialMidBossState.lastBroadcastActive;
  const prevKey = memorialMidBossState.lastBroadcastKey;

  if (snap.active !== prevActive || snap.windowKey !== prevKey) {
    memorialMidBossState.lastBroadcastActive = snap.active;
    memorialMidBossState.lastBroadcastKey = snap.windowKey;
    pruneMemorialAttemptHistory(snap.windowKey);
    io.emit('memorial_midboss_sync', snap);
    if (snap.active && !prevActive) {
      io.emit('memorial_midboss_spawned', snap);
      console.log(`[Memorial MidBoss] Spawned (${snap.windowKey}, ends ${new Date(snap.endsAt).toISOString()})`);
    }
  }
}

app.get('/api/memorial-midboss/state', (req, res) => {
  const sid = req.query && req.query.studentId ? String(req.query.studentId).trim() : null;
  res.json({ success: true, state: getMemorialMidBossSnapshot(Date.now(), sid) });
});

app.post('/api/memorial-midboss/enter', (req, res) => {
  const body = parseJsonBody(req.body);
  const isTeacherHttp = isAuthorizedTeacherHttp(req);
  const sid = String((body && body.studentId) || '').trim();
  const providedStudentToken = req.headers['x-student-token'] || (body && body.studentAuthToken);

  if (!isTeacherHttp) {
    const sess = consumeValidToken(activeStudentSessions, providedStudentToken, false);
    if (!sess || sess.studentId !== sid) {
      return res.status(401).json({ success: false, error: '🔒 학생 세션 토큰이 유효하지 않습니다.' });
    }
  }

  const snap = getMemorialMidBossSnapshot(Date.now(), sid);
  if (!snap.active) {
    const msg = snap.status === 'defeated'
      ? `✅ 이미 ${snap.defeatedBy ? snap.defeatedBy.name : '다른 학생'}님이 토벌했습니다! 다음 출현에 도전해 주세요.`
      : '⏳ 아직 수호거상이 출현하지 않았습니다. 매시각 30분~50분 사이에 출현합니다!';
    return res.status(409).json({ success: false, notActive: true, error: msg, state: snap });
  }

  if (!isTeacherHttp) {
    const all = getStudentsProgress() || {};
    const rec = all[sid];
    const recLv = Math.max(1, Number(rec && rec.level) || 1);
    if (recLv < 20) {
      return res.status(403).json({
        success: false,
        levelLocked: true,
        error: `🔒 백년의 대리석 수호거상 전투는 Lv.20 이상부터 도전할 수 있습니다! (현재: Lv.${recLv})`,
        state: snap
      });
    }
    let attMap = memorialMidBossState.attemptedByWindow.get(snap.windowKey);
    if (!attMap) {
      attMap = new Map();
      memorialMidBossState.attemptedByWindow.set(snap.windowKey, attMap);
    }
    if (attMap.has(sid)) {
      return res.status(409).json({
        success: false,
        alreadyAttempted: true,
        error: '⚠️ 이번 출현 시간대에는 이미 도전했습니다! (출현당 1회 제한)\n다음 출현 시각(:30)에 다시 도전해 주세요!',
        state: { ...snap, myAttempted: true }
      });
    }
    attMap.set(sid, Date.now());
  }

  return res.json({
    success: true,
    state: { ...snap, myAttempted: !isTeacherHttp }
  });
});

app.post('/api/memorial-midboss/claim', (req, res) => {
  const body = parseJsonBody(req.body);
  const isTeacherHttp = isAuthorizedTeacherHttp(req);
  const sid = String((body && body.studentId) || '').trim();
  const studentName = String((body && body.name) || (isTeacherHttp ? '선생님' : '학생')).trim().slice(0, 20);
  const reqWindowKey = String((body && body.windowKey) || '').trim();
  const providedStudentToken = req.headers['x-student-token'] || (body && body.studentAuthToken);

  if (!isTeacherHttp) {
    const sess = consumeValidToken(activeStudentSessions, providedStudentToken, false);
    if (!sess || sess.studentId !== sid) {
      return res.status(401).json({ success: false, error: '🔒 학생 세션 토큰이 유효하지 않습니다.' });
    }
  }

  const now = Date.now();
  const snap = getMemorialMidBossSnapshot(now, sid);

  const pickMarbleRepeat = () => {
    const r = Math.random();
    return r < 0.45 ? 1 : (r < 0.83 ? 2 : 3);
  };

  // 교사 테스트 처치: 서버 선착순 슬롯을 소모하지 않고 보상 미리보기만 반환
  if (isTeacherHttp) {
    return res.json({
      success: true,
      firstClear: true,
      isTeacherTest: true,
      rewards: {
        isFirstEverClear: true,
        rewardGold: MEMORIAL_MIDBOSS_CFG.firstRewardGold,
        rewardExp: MEMORIAL_MIDBOSS_CFG.firstRewardExp,
        coinCount: MEMORIAL_MIDBOSS_CFG.coinCount,
        marbleCount: MEMORIAL_MIDBOSS_CFG.firstMarbleCount,
        droppedOmrWand: (Math.random() * 100 < MEMORIAL_MIDBOSS_CFG.omrWandRate)
      },
      state: snap
    });
  }

  const targetWindowKey = reqWindowKey || snap.windowKey;
  const attMap = memorialMidBossState.attemptedByWindow.get(targetWindowKey);
  const enteredAt = attMap ? attMap.get(sid) : 0;
  if (!enteredAt) {
    return res.status(403).json({
      success: false,
      error: '⚠️ 정상적인 수호거상 전투 입장 기록이 없습니다.',
      state: snap
    });
  }
  if ((now - enteredAt) < 12000) {
    return res.status(400).json({
      success: false,
      error: '⚠️ 전투 시간이 너무 짧습니다. 문제를 정상적으로 풀어 토벌해 주세요.',
      state: snap
    });
  }

  const graceValid = Boolean(
    enteredAt &&
    (now - enteredAt) <= (MEMORIAL_MIDBOSS_CFG.durationSec + 20) * 1000 &&
    memorialMidBossState.defeatedWindowKey !== targetWindowKey
  );
  const activeMatch = Boolean(snap.active && targetWindowKey === snap.windowKey && memorialMidBossState.defeatedWindowKey !== targetWindowKey);
  if (!activeMatch && !graceValid) {
    return res.status(409).json({
      success: false,
      alreadyDefeated: true,
      defeatedBy: memorialMidBossState.defeatedBy,
      error: memorialMidBossState.defeatedBy
        ? `⚡ 아쉽게도 ${memorialMidBossState.defeatedBy.name}님이 먼저 백년의 대리석 수호거상을 토벌했습니다!`
        : '⏳ 수호거상 출현 시간이 종료되었습니다.',
      state: getMemorialMidBossSnapshot(now, sid)
    });
  }

  const all = getStudentsProgress() || {};
  const record = all[sid];
  const resolvedName = (record && record.name) ? String(record.name).trim().slice(0, 20) : studentName;

  // 원자적 선착순 1명 확정 + 서버 보상 직접 지급!
  memorialMidBossState.defeatedWindowKey = targetWindowKey;
  memorialMidBossState.defeatedBy = { name: resolvedName, studentId: sid };
  memorialMidBossState.defeatedAt = now;
  memorialMidBossState.lastBroadcastActive = false;
  memorialMidBossState.lastBroadcastKey = targetWindowKey;

  const alreadyClearedBefore = !!(record && (
    record.hasClearedMemorialMidBoss ||
    (Array.isArray(record.titles) && (
      record.titles.includes(MEMORIAL_MIDBOSS_CFG.titleName) ||
      record.titles.includes(MEMORIAL_MIDBOSS_CFG.titleId)
    ))
  ));
  const isFirstEverClear = !alreadyClearedBefore;
  const rewardGold = isFirstEverClear ? MEMORIAL_MIDBOSS_CFG.firstRewardGold : MEMORIAL_MIDBOSS_CFG.repeatRewardGold;
  const rewardExp = isFirstEverClear ? MEMORIAL_MIDBOSS_CFG.firstRewardExp : MEMORIAL_MIDBOSS_CFG.repeatRewardExp;
  const coinCount = MEMORIAL_MIDBOSS_CFG.coinCount;
  const marbleCount = isFirstEverClear ? MEMORIAL_MIDBOSS_CFG.firstMarbleCount : pickMarbleRepeat();
  const droppedOmrWand = (Math.random() * 100 < MEMORIAL_MIDBOSS_CFG.omrWandRate);

  if (record) {
    record.gold = (Number(record.gold) || 0) + rewardGold;
    applyServerExpAndLevelUp(record, rewardExp);
    record.inventory = Array.isArray(record.inventory) ? [...record.inventory] : [];
    addServerInventoryItem(record.inventory, 'item_centennial_coin', '백년 기념 주화', coinCount, '💰', ALL_GAME_ITEMS.item_centennial_coin.meta);
    addServerInventoryItem(record.inventory, 'item_centennial_marble', '백년 대리석 조각', marbleCount, '🪨', ALL_GAME_ITEMS.item_centennial_marble.meta);
    if (droppedOmrWand) {
      addServerInventoryItem(record.inventory, 'equip_omr_wand', '컴싸 마법봉', 1, '🖊️', ALL_GAME_ITEMS.equip_omr_wand.meta);
    }
    record.hasClearedMemorialMidBoss = true;
    record.titles = Array.isArray(record.titles) ? [...record.titles] : [];
    if (!record.titles.includes(MEMORIAL_MIDBOSS_CFG.titleName)) {
      record.titles.push(MEMORIAL_MIDBOSS_CFG.titleName);
    }
    record.updatedAt = now;
    all[sid] = record;
    saveStudentsProgress(all, false);
    scheduleSheetStudentSync(sid);
    syncActivePlayerAfterMutation(sid, record);
  }

  const broadcastSnap = getMemorialMidBossSnapshot(now, null);
  const callerSnap = getMemorialMidBossSnapshot(now, sid);
  io.emit('memorial_midboss_sync', broadcastSnap);
  io.emit('memorial_midboss_defeated', {
    winnerName: resolvedName,
    winnerStudentId: sid,
    state: broadcastSnap
  });
  console.log(`[Memorial MidBoss] Claimed by ${resolvedName} (${sid}) [${isFirstEverClear ? 'FIRST' : 'REPEAT'}] for window ${targetWindowKey}`);

  return res.json({
    success: true,
    firstClear: true,
    serverCredited: !!record,
    rewards: {
      isFirstEverClear,
      rewardGold,
      rewardExp,
      coinCount,
      marbleCount,
      droppedOmrWand
    },
    progress: record ? sanitizeStudentProgressForPublic(record) : null,
    state: callerSnap
  });
});

app.post('/api/admin/memorial-midboss/control', requireTeacherHttp, (req, res) => {
  const body = parseJsonBody(req.body);
  const action = String((body && body.action) || '').trim();
  const now = Date.now();

  if (action === 'spawn') {
    const forcedKey = `forced-${now}`;
    memorialMidBossState.forcedWindowKey = forcedKey;
    memorialMidBossState.forcedEndsAt = now + 20 * 60 * 1000;
    memorialMidBossState.defeatedWindowKey = null;
    memorialMidBossState.defeatedBy = null;
    memorialMidBossState.defeatedAt = 0;
    memorialMidBossState.attemptedByWindow.set(forcedKey, new Map());
    const snap = getMemorialMidBossSnapshot(now);
    memorialMidBossState.lastBroadcastActive = true;
    memorialMidBossState.lastBroadcastKey = snap.windowKey;
    io.emit('memorial_midboss_sync', snap);
    io.emit('memorial_midboss_spawned', snap);
    return res.json({ success: true, message: '🗿 백년의 대리석 수호거상을 20분간 강제 출현시켰습니다!', state: snap });
  }

  if (action === 'reset') {
    memorialMidBossState.forcedWindowKey = null;
    memorialMidBossState.forcedEndsAt = 0;
    memorialMidBossState.defeatedWindowKey = null;
    memorialMidBossState.defeatedBy = null;
    memorialMidBossState.defeatedAt = 0;
    memorialMidBossState.attemptedByWindow.clear();
    const snap = getMemorialMidBossSnapshot(now);
    memorialMidBossState.lastBroadcastActive = snap.active;
    memorialMidBossState.lastBroadcastKey = snap.windowKey;
    io.emit('memorial_midboss_sync', snap);
    return res.json({ success: true, message: '🔄 수호거상 상태 및 출현 스케줄을 초기화했습니다.', state: snap });
  }

  return res.status(400).json({ success: false, error: 'Invalid action' });
});

const memorialMidBossTimer = setInterval(() => {
  checkMemorialMidBossSchedule();
}, 5 * 1000);
if (typeof memorialMidBossTimer.unref === 'function') {
  memorialMidBossTimer.unref();
}

app.use((err, req, res, next) => {
  console.error('[Express Unhandled Error]', req.method, req.originalUrl, err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ success: false, error: '서버 내부 오류가 발생했습니다.' });
});

const listenHost = LOCAL_TEACHER_ONLY ? '127.0.0.1' : undefined;
const onListening = () => {
  console.log(`===================================================`);
  console.log(`🏫 Soongsil Middle School English RPG Server Running!`);
  console.log(`👉 Access URL: http://localhost:${PORT}`);
  if (LOCAL_TEACHER_ONLY) {
    console.log(`🔒 [LOCAL TEACHER-ONLY MODE] 학생 접속·학생 정보·구글 시트 연동 완전 차단 (127.0.0.1 전용)`);
  }
  console.log(`===================================================`);
  loadDailyChatChampions();
  checkTreasureChestSchedule();
  if (isGoogleSheetsReady()) {
    ensureStartupSheetHydrated().then(() => {
      refreshDailyChatChampions(false);
    }).catch((err) => {
      console.warn('[Google Sheets Startup Sync Warning]', err && err.message ? err.message : err);
    });
  } else {
    grantRetroactiveCareerBronzeHeartBatch();
    applyGolemAbuseRollbackV442Batch();
    applyUphillAbuseRollbackV464Batch();
    enforceEquipmentLevelRequirementsBatch();
    refreshDailyChatChampions(false);
  }
};
if (listenHost) {
  server.listen(PORT, listenHost, onListening);
} else {
  server.listen(PORT, onListening);
}
