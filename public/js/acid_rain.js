/**
 * Acid Rain English Word Defense Game (산성비 타자 게임)
 * - 1학년 3반 영어 타자 컴퓨터실 전용 게이미피케이션 콘텐츠
 * - 천재교육(이재영) 1학년 1~5단원 교과서 필수 어휘 기반
 * - 영단어 타이핑 연습 + 어휘 한글 뜻 즉시 매칭
 */

class AcidRainGame {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.modal = null;
    this.inputEl = null;

    this.isRunning = false;
    this.isPaused = false;
    this.animationId = null;

    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.wordsCleared = 0;
    this.lives = 5;
    this.maxLives = 5;
    this.bombs = 1;
    this.maxBombs = 3;
    this.level = 1;
    this.difficulty = 'easy'; // easy, normal, hard
    this.diffMult = 1.0;

    this.fallingWords = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lasers = [];
    this.shockwaves = [];
    this.bgRain = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 73) % 720),
      y: ((i * 53) % 380),
      len: 12 + (i % 4) * 7,
      speed: 2.6 + (i % 5) * 0.7,
      alpha: 0.10 + (i % 3) * 0.05
    }));
    this.freezeUntil = 0;
    this.feverUntil = 0;
    this.currentInput = '';
    this.lastSpawnTime = 0;
    this.spawnInterval = 2200; // ms between drops
    this.baseSpeed = 0.8; // px per frame

    // 1학년 단원별 필수 어휘 데이터베이스 (천재교육 이재영 교과서 1~8단원 수록)
    this.wordBank = {
      // 1. 초급: 1~4단원 핵심 단어
      easy: [
        // 1단원: Finding Me
        { en: 'name', ko: '이름' },
        { en: 'cat', ko: '고양이' },
        { en: 'dog', ko: '개' },
        { en: 'sun', ko: '태양' },
        { en: 'walk', ko: '걷다' },
        { en: 'love', ko: '사랑하다' },
        { en: 'like', ko: '좋아하다' },
        { en: 'sing', ko: '노래하다' },
        { en: 'game', ko: '게임' },
        { en: 'food', ko: '음식' },
        { en: 'good', ko: '좋은' },
        { en: 'help', ko: '돕다' },
        { en: 'time', ko: '시간' },
        { en: 'look', ko: '보다' },
        { en: 'play', ko: '놀다/경기하다' },
        { en: 'star', ko: '별' },
        { en: 'blue', ko: '파란색' },
        { en: 'pink', ko: '분홍색' },
        { en: 'song', ko: '노래' },
        { en: 'jump', ko: '뛰다' },
        { en: 'smile', ko: '미소 짓다' },
        { en: 'happy', ko: '행복한' },
        { en: 'sport', ko: '운동' },
        { en: 'music', ko: '음악' },
        { en: 'hobby', ko: '취미' },
        // 2단원: I Love My School
        { en: 'book', ko: '책' },
        { en: 'desk', ko: '책상' },
        { en: 'chair', ko: '의자' },
        { en: 'pencil', ko: '연필' },
        { en: 'clock', ko: '시계' },
        { en: 'class', ko: '수업/반' },
        { en: 'school', ko: '학교' },
        { en: 'friend', ko: '친구' },
        { en: 'room', ko: '방/교실' },
        { en: 'door', ko: '문' },
        { en: 'open', ko: '열다' },
        { en: 'clean', ko: '깨끗한' },
        { en: 'lunch', ko: '점심 식사' },
        { en: 'tree', ko: '나무' },
        { en: 'flower', ko: '꽃' },
        // 3단원: Let's Go Green!
        { en: 'earth', ko: '지구' },
        { en: 'water', ko: '물' },
        { en: 'plant', ko: '식물' },
        { en: 'green', ko: '녹색의' },
        { en: 'paper', ko: '종이' },
        { en: 'glass', ko: '유리' },
        { en: 'bottle', ko: '병' },
        { en: 'energy', ko: '에너지' },
        { en: 'nature', ko: '자연' },
        { en: 'trash', ko: '쓰레기' },
        { en: 'save', ko: '절약하다' },
        // 4단원: Words of Wisdom
        { en: 'listen', ko: '듣다' },
        { en: 'story', ko: '이야기' },
        { en: 'wisdom', ko: '지혜' },
        { en: 'golden', ko: '황금빛의' },
        { en: 'future', ko: '미래' },
        { en: 'practice', ko: '연습하다' },
        { en: 'together', ko: '함께' },
        { en: 'remember', ko: '기억하다' }
      ],

      // 2. 중급: 5~6단원 핵심 단어
      normal: [
        // 5단원: Walk into Korea
        { en: 'hanbok', ko: '한복' },
        { en: 'palace', ko: '궁궐' },
        { en: 'village', ko: '마을' },
        { en: 'trip', ko: '여행' },
        { en: 'travel', ko: '여행하다' },
        { en: 'visit', ko: '방문하다' },
        { en: 'traditional', ko: '전통적인' },
        { en: 'culture', ko: '문화' },
        { en: 'history', ko: '역사' },
        { en: 'experience', ko: '경험하다' },
        { en: 'special', ko: '특별한' },
        { en: 'delicious', ko: '맛있는' },
        { en: 'famous', ko: '유명한' },
        { en: 'wear', ko: '입다' },
        { en: 'taste', ko: '맛보다' },
        { en: 'market', ko: '시장' },
        { en: 'street', ko: '거리' },
        { en: 'photo', ko: '사진' },
        { en: 'temple', ko: '사찰/절' },
        { en: 'mountain', ko: '산' },
        { en: 'souvenir', ko: '기념품' },
        { en: 'guide', ko: '안내하다' },
        { en: 'korea', ko: '한국' },
        { en: 'welcome', ko: '환영하다' },
        // 6단원: The Beauty of Art
        { en: 'artwork', ko: '예술 작품' },
        { en: 'artist', ko: '예술가/화가' },
        { en: 'beast', ko: '야수/짐승' },
        { en: 'create', ko: '창작하다' },
        { en: 'emotion', ko: '감정' },
        { en: 'exhibit', ko: '전시하다' },
        { en: 'gallery', ko: '미술관/화랑' },
        { en: 'museum', ko: '박물관' },
        { en: 'painting', ko: '그림/회화' },
        { en: 'beauty', ko: '아름다움' },
        { en: 'color', ko: '색상' },
        { en: 'shape', ko: '모양/형태' },
        { en: 'drawing', ko: '그림/소묘' },
        { en: 'sculpture', ko: '조각품' },
        { en: 'brush', ko: '붓/화필' },
        { en: 'canvas', ko: '캔버스' },
        { en: 'imagination', ko: '상상력' },
        { en: 'expression', ko: '표현' },
        { en: 'masterpiece', ko: '명작/걸작' },
        { en: 'unique', ko: '독특한' },
        { en: 'bright', ko: '밝은' },
        { en: 'feeling', ko: '느낌' },
        { en: 'trace', ko: '따라 그리다' },
        // 7~8단원 핵심
        { en: 'planet', ko: '행성' },
        { en: 'robot', ko: '로봇' },
        { en: 'science', ko: '과학' },
        { en: 'weather', ko: '날씨' },
        { en: 'season', ko: '계절' },
        { en: 'umbrella', ko: '우산' },
        { en: 'concert', ko: '음악회/공연' },
        { en: 'festival', ko: '축제' },
        { en: 'bazaar', ko: '바자회' },
        { en: 'donate', ko: '기부하다' },
        { en: 'cheer', ko: '응원하다' },
        { en: 'project', ko: '프로젝트/과제' },
        { en: 'promise', ko: '약속하다' },
        { en: 'journey', ko: '여정/여행' }
      ],

      // 3. 고급: 전범위 (1~8단원 종합 챌린지)
      hard: [
        // 1~4단원 핵심 긴 단어
        { en: 'library', ko: '도서관' },
        { en: 'hallway', ko: '복도' },
        { en: 'teacher', ko: '선생님' },
        { en: 'student', ko: '학생' },
        { en: 'recycle', ko: '재활용하다' },
        { en: 'protect', ko: '보호하다' },
        { en: 'together', ko: '함께' },
        { en: 'practice', ko: '연습하다' },
        { en: 'morning', ko: '아침' },
        { en: 'english', ko: '영어' },
        { en: 'wonderful', ko: '멋진/훌륭한' },
        { en: 'soongsil', ko: '숭실' },
        { en: 'basketball', ko: '농구' },
        { en: 'forsythia', ko: '개나리(교화)' },
        { en: 'ginkgo', ko: '은행나무(교목)' },
        { en: 'adventure', ko: '모험' },
        { en: 'champion', ko: '챔피언' },
        { en: 'important', ko: '중요한' },
        { en: 'introduce', ko: '소개하다' },
        { en: 'knowledge', ko: '지식' },
        { en: 'beautiful', ko: '아름다운' },
        { en: 'classroom', ko: '교실' },
        { en: 'favorite', ko: '가장 좋아하는' },
        // 5단원 핵심
        { en: 'traditional', ko: '전통적인' },
        { en: 'experience', ko: '경험하다' },
        { en: 'delicious', ko: '맛있는' },
        { en: 'village', ko: '마을' },
        { en: 'palace', ko: '궁궐' },
        { en: 'culture', ko: '문화' },
        { en: 'souvenir', ko: '기념품' },
        // 6단원 핵심
        { en: 'artwork', ko: '예술 작품' },
        { en: 'masterpiece', ko: '명작/걸작' },
        { en: 'imagination', ko: '상상력' },
        { en: 'expression', ko: '표현' },
        { en: 'sculpture', ko: '조각품' },
        { en: 'gallery', ko: '미술관' },
        { en: 'museum', ko: '박물관' },
        { en: 'emotion', ko: '감정' },
        { en: 'exhibit', ko: '전시하다' },
        // 7~8단원 핵심 긴 단어
        { en: 'astronaut', ko: '우주비행사' },
        { en: 'inventor', ko: '발명가' },
        { en: 'volunteer', ko: '자원봉사하다' },
        { en: 'neighbor', ko: '이웃' },
        { en: 'community', ko: '공동체/지역사회' },
        { en: 'kindness', ko: '친절' },
        { en: 'schedule', ko: '일정/시간표' },
        { en: 'discover', ko: '발견하다' },
        { en: 'challenge', ko: '도전' },
        { en: 'solution', ko: '해결책' },
        { en: 'creative', ko: '창의적인' },
        { en: 'environment', ko: '환경' },
        { en: 'celebrate', ko: '축하하다' },
        { en: 'satellite', ko: '인공위성' }
      ]
    };

    // DOM Binding
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initDOM());
    } else {
      this.initDOM();
    }
  }

  initDOM() {
    this.modal = document.getElementById('modal-acid-rain');
    this.canvas = document.getElementById('acid-rain-canvas');
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
    }
    this.inputEl = document.getElementById('acid-rain-input');

    const btnCloseX = document.getElementById('btn-close-acid-rain-x');
    if (btnCloseX) btnCloseX.addEventListener('click', () => this.close());

    const btnStart = document.getElementById('btn-ar-start');
    if (btnStart) btnStart.addEventListener('click', () => this.start());

    const btnRetry = document.getElementById('btn-ar-retry');
    if (btnRetry) btnRetry.addEventListener('click', () => this.start());

    const btnExit = document.getElementById('btn-ar-exit');
    if (btnExit) btnExit.addEventListener('click', () => this.close());

    const btnBomb = document.getElementById('btn-ar-bomb');
    if (btnBomb) btnBomb.addEventListener('click', () => this.useBomb());

    const btnSubmit = document.getElementById('btn-ar-submit');
    if (btnSubmit) btnSubmit.addEventListener('click', () => this.handleInput());

    if (this.inputEl) {
      this.inputEl.addEventListener('input', () => {
        this.currentInput = this.inputEl.value.trim().toLowerCase();
      });
      this.inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleInput();
        }
      });
    }

    // Canvas size fix on resize
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const logicalW = 720;
    const logicalH = 380;
    if (this.canvas.width !== logicalW || this.canvas.height !== logicalH) {
      this.canvas.width = logicalW;
      this.canvas.height = logicalH;
    }
  }

  open() {
    if (!this.modal) return;
    this.modal.classList.remove('hidden');
    this.resizeCanvas();

    // Show Start Overlay
    const overlayStart = document.getElementById('ar-overlay-start');
    const overlayOver = document.getElementById('ar-overlay-gameover');
    if (overlayStart) overlayStart.classList.remove('hidden');
    if (overlayOver) overlayOver.classList.add('hidden');

    this.resetStats();
    this.renderInitialScreen();
    this.refreshAcidRainLeaderboard();
  }

  async refreshAcidRainLeaderboard() {
    const banner = document.getElementById('ar-leaderboard-banner');
    if (!banner) return;
    try {
      const mySid = (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.studentId) || '';
      const res = await fetch(`/api/acid-rain-leaderboard?studentId=${encodeURIComponent(mySid)}`);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) return;

      const esc = (str) => String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

      const top3 = Array.isArray(data.list) ? data.list.slice(0, 3) : [];
      const medals = ['🥇', '🥈', '🥉'];
      const topHtml = top3.length > 0
        ? top3.map((e, idx) => `${medals[idx] || (idx + 1)} <b>${esc(e.name)}</b> <span style="color:#38bdf8;">${(Number(e.bestScore) || 0).toLocaleString()}점</span>`).join(' · ')
        : '아직 기록이 없습니다. 첫 번째 1위에 도전하세요!';

      const champ = data.dailyChampion;
      const champText = (champ && champ.name)
        ? `⚡ 오늘 번개 오라·말풍선 챔피언: <b style="color:#7dd3fc;">${esc(champ.name)}</b> (${(Number(champ.bestScore) || 0).toLocaleString()}점)`
        : '⚡ 매일 08:30 랭킹 1위에게 번개 오라·말풍선 지급!';

      const myBest = Number(data.myBestScore) || (window.MainApp && window.MainApp.playerData && Number(window.MainApp.playerData.acidRainBestScore)) || 0;
      const myRankStr = (data.myRank && data.myRank > 0) ? `${data.myRank}위` : '-';

      banner.innerHTML = `
        <div style="font-size: 11.5px; color: #e0f2fe; font-weight: 700; line-height: 1.5;">🏆 <b>산성비 TOP 3</b>: ${topHtml}</div>
        <div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">${champText} · 내 최고기록: <b style="color:#fde047;">${myBest.toLocaleString()}점</b> (${myRankStr})</div>
      `;
    } catch (_) {}
  }

  close() {
    this.stop();
    if (window.MainApp && window.MainApp.networkManager && typeof window.MainApp.networkManager.leaveAcidRainSeat === 'function') {
      window.MainApp.networkManager.leaveAcidRainSeat();
    } else if (window.networkManager && typeof window.networkManager.leaveAcidRainSeat === 'function') {
      window.networkManager.leaveAcidRainSeat();
    }
    if (this.modal) {
      this.modal.classList.add('hidden');
    }
    const overlayOver = document.getElementById('ar-overlay-gameover');
    if (overlayOver) overlayOver.classList.add('hidden');
    const overlayStart = document.getElementById('ar-overlay-start');
    if (overlayStart) overlayStart.classList.add('hidden');
  }

  resetStats() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.wordsCleared = 0;
    this.lives = this.maxLives;
    this.bombs = 1;
    this.level = 1;
    this.fallingWords = [];
    this.particles = [];
    this.floatingTexts = [];
    this.lasers = [];
    this.shockwaves = [];
    this.freezeUntil = 0;
    this.feverUntil = 0;
    this.currentInput = '';
    this.updateUI();
  }

  start() {
    // Read chosen difficulty
    const diffRadios = document.querySelectorAll('input[name="ar-diff"]');
    for (const r of diffRadios) {
      if (r.checked) {
        this.difficulty = r.value;
        break;
      }
    }

    if (this.difficulty === 'easy') {
      this.spawnInterval = 2300;
      this.baseSpeed = 0.85;
      this.diffMult = 1.0;
    } else if (this.difficulty === 'normal') {
      this.spawnInterval = 1850;
      this.baseSpeed = 1.15;
      this.diffMult = 1.3;
    } else {
      this.spawnInterval = 1500;
      this.baseSpeed = 1.45;
      this.diffMult = 1.6;
    }

    this.resetStats();
    this.isRunning = true;
    this.isPaused = false;
    this.lastSpawnTime = Date.now();

    const overlayStart = document.getElementById('ar-overlay-start');
    const overlayOver = document.getElementById('ar-overlay-gameover');
    if (overlayStart) overlayStart.classList.add('hidden');
    if (overlayOver) overlayOver.classList.add('hidden');

    if (this.inputEl) {
      this.inputEl.value = '';
      setTimeout(() => this.inputEl.focus(), 80);
    }

    if (window.AudioManager) {
      window.AudioManager.playSelect();
    }

    this.resizeCanvas();
    this.lastFrameTime = performance.now();
    cancelAnimationFrame(this.animationId);
    this.loop();
  }

  stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
  }

  getWordPool() {
    if (this.difficulty === 'easy') {
      return this.wordBank.easy;
    } else if (this.difficulty === 'normal') {
      return [...this.wordBank.easy, ...this.wordBank.normal];
    } else {
      return [...this.wordBank.easy, ...this.wordBank.normal, ...this.wordBank.hard];
    }
  }

  spawnWord() {
    const pool = this.getWordPool();
    const item = pool[Math.floor(Math.random() * pool.length)];

    // Prevent duplicate words on screen
    if (this.fallingWords.some(w => w.en.toLowerCase() === item.en.toLowerCase())) {
      return;
    }

    const cW = this.canvas.width || 700;
    const padding = 70;
    const spawnX = padding + Math.random() * (cW - padding * 2);

    // Random slight speed variance & special word roll
    let special = 'normal';
    const roll = Math.random();
    if (roll < 0.14 && item.en.length >= 4) special = 'golden_quiz';
    else if (roll < 0.23) special = 'freeze';
    else if (roll < 0.30) special = 'bomb';
    else if (roll < 0.36) special = 'heal';

    const speedFactor = special === 'golden_quiz' ? 0.78 : (0.88 + Math.random() * 0.25);
    const speed = this.baseSpeed * speedFactor * (1 + (this.level - 1) * 0.08);

    this.fallingWords.push({
      en: item.en,
      ko: item.ko,
      x: spawnX,
      y: -20,
      speed: speed,
      special,
      color: special === 'golden_quiz'
        ? '#fbbf24'
        : (special === 'freeze'
          ? '#38bdf8'
          : (special === 'bomb'
            ? '#fb923c'
            : (special === 'heal' ? '#34d399' : this.getWordColor(item.en.length)))),
      alpha: 1
    });
  }

  getWordColor(len) {
    if (len <= 4) return '#38bdf8'; // Sky blue
    if (len <= 6) return '#a78bfa'; // Purple
    return '#f43f5e'; // Rose gold
  }

  loop() {
    if (!this.isRunning) return;

    this.update();
    this.render();

    this.animationId = requestAnimationFrame(() => this.loop());
  }

  update() {
    const now = Date.now();
    const nowPerf = performance.now();
    const dtMs = Math.min(50, Math.max(0, nowPerf - (this.lastFrameTime || nowPerf)));
    this.lastFrameTime = nowPerf;
    const dtScale = dtMs / (1000 / 60);

    // Spawning words
    if (now - this.lastSpawnTime >= this.spawnInterval) {
      this.spawnWord();
      this.lastSpawnTime = now;
    }

    // Dynamic Level Up based on score
    const newLevel = Math.min(8, Math.floor(this.score / 600) + 1);
    if (newLevel > this.level) {
      const delta = newLevel - this.level;
      this.level = newLevel;
      this.spawnInterval = Math.max(900, this.spawnInterval * Math.pow(0.92, delta));
      this.baseSpeed *= Math.pow(1.05, delta);
      if (window.AudioManager) {
        if (typeof window.AudioManager.playLevelUp === 'function') window.AudioManager.playLevelUp();
        else if (typeof window.AudioManager.playFanfare === 'function') window.AudioManager.playFanfare();
      }
    }

    const cH = (this.canvas && this.canvas.height) || 380;
    const defenseLineY = cH - 35;
    const freezeMult = (now < this.freezeUntil) ? 0.52 : 1.0;

    // Move falling words
    for (let i = this.fallingWords.length - 1; i >= 0; i--) {
      if (!this.isRunning) break;
      const w = this.fallingWords[i];
      w.y += w.speed * freezeMult * dtScale;

      // Reached defense baseline (Acid hit)
      if (w.y >= defenseLineY) {
        this.createAcidImpactParticles(w.x, defenseLineY);
        if (w.special === 'golden_quiz') {
          this.addFloatingText(`📖 정답: ${w.en} (${w.ko})`, Math.min(Math.max(w.x, 110), 610), defenseLineY - 24, '#fde047');
        }
        this.fallingWords.splice(i, 1);
        this.onWordHitGround();
        if (!this.isRunning) break;
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dtScale;
      p.y += p.vy * dtScale;
      p.alpha -= p.decay * dtScale;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update Background Cyber Rain Streaks
    for (const r of this.bgRain) {
      r.y += r.speed * (freezeMult === 1 ? 1 : 0.4) * dtScale;
      if (r.y > cH) {
        r.y = -r.len;
        r.x = Math.random() * 720;
      }
    }

    // Update Lasers
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].alpha -= 0.095 * dtScale;
      if (this.lasers[i].alpha <= 0) this.lasers.splice(i, 1);
    }

    // Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += 4.2 * dtScale;
      sw.alpha -= 0.048 * dtScale;
      if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
    }

    // Update Floating Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 0.75 * dtScale;
      ft.alpha -= 0.016 * dtScale;
      if (ft.alpha <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  onWordHitGround() {
    this.lives--;
    this.combo = 0;
    this.updateUI();

    if (window.AudioManager) {
      window.AudioManager.playWrong();
    }

    // Screen Shake effect
    this.shakeTimer = 8;

    if (this.lives <= 0) {
      this.gameOver();
    }
  }

  handleInput() {
    if (!this.isRunning || !this.inputEl) return;
    const rawVal = this.inputEl.value.trim().toLowerCase();
    this.inputEl.value = '';
    this.currentInput = '';

    if (!rawVal) return;

    // Search for match in falling words (prefer closest to bottom)
    let matchIdx = -1;
    let maxY = -999;

    for (let i = 0; i < this.fallingWords.length; i++) {
      const w = this.fallingWords[i];
      if (w.en.toLowerCase() === rawVal) {
        if (w.y > maxY) {
          maxY = w.y;
          matchIdx = i;
        }
      }
    }

    if (matchIdx !== -1) {
      const target = this.fallingWords[matchIdx];
      const beamColor = target.special === 'golden_quiz'
        ? '#fde047'
        : (target.special === 'freeze'
          ? '#7dd3fc'
          : (target.special === 'bomb'
            ? '#fb923c'
            : (target.special === 'heal' ? '#4ade80' : '#38bdf8')));
      this.lasers.push({ x1: 360, y1: 345, x2: target.x, y2: target.y, color: beamColor, alpha: 1, width: target.special === 'golden_quiz' ? 4.5 : 3.2 });
      this.shockwaves.push({ x: target.x, y: target.y, r: 8, color: beamColor, alpha: 0.95 });
      this.createExplosionParticles(target.x, target.y, target.color);
      this.fallingWords.splice(matchIdx, 1);

      const now = Date.now();
      // Scoring & Combo
      this.combo += (target.special === 'golden_quiz' ? 2 : 1);
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
      this.wordsCleared++;

      // Fever trigger every 10 combos
      if (this.combo > 0 && (this.combo % 10 === 0 || (target.special === 'golden_quiz' && (this.combo - 1) % 10 === 0))) {
        this.feverUntil = now + 6000;
        this.addFloatingText('🔥 FEVER ×1.5!', 360, 72, '#fb923c');
      }

      const comboMultiplier = Math.min(3.5, 1 + (this.combo - 1) * 0.15);
      const quizMult = target.special === 'golden_quiz' ? 2.0 : 1.0;
      const feverMult = (now < this.feverUntil) ? 1.5 : 1.0;
      let wordScore = Math.round(target.en.length * 15 * comboMultiplier * this.diffMult * quizMult * feverMult);

      // Special word effects
      if (target.special === 'golden_quiz') {
        this.addFloatingText(`🌟 퀴즈 정답! +${wordScore}`, target.x, target.y - 12, '#fde047');
      } else if (target.special === 'freeze') {
        this.freezeUntil = now + 5000;
        this.addFloatingText('❄️ 5초 빙결! 감속', target.x, target.y - 12, '#7dd3fc');
      } else if (target.special === 'heal') {
        if (this.lives < this.maxLives) {
          this.lives = Math.min(this.maxLives, this.lives + 1);
          this.addFloatingText('💚 체력 +1 회복!', target.x, target.y - 12, '#4ade80');
        } else {
          wordScore += 150;
          this.addFloatingText('💚 풀피 보너스 +150!', target.x, target.y - 12, '#4ade80');
        }
      } else if (target.special === 'bomb') {
        this.bombs = Math.min(this.maxBombs, this.bombs + 1);
        let chainCount = 0;
        for (let j = this.fallingWords.length - 1; j >= 0; j--) {
          const nw = this.fallingWords[j];
          if (Math.hypot(nw.x - target.x, nw.y - target.y) <= 220) {
            this.createExplosionParticles(nw.x, nw.y, '#fb923c');
            wordScore += Math.round(nw.en.length * 10 * this.diffMult);
            this.wordsCleared++;
            this.fallingWords.splice(j, 1);
            chainCount++;
          }
        }
        this.addFloatingText(chainCount > 0 ? `💣 연쇄 폭발 +${chainCount} & 폭탄+1!` : '💣 폭탄 +1 충전!', target.x, target.y - 12, '#fb923c');
      } else {
        this.addFloatingText(`+${wordScore}`, target.x, target.y - 10, '#a7f3d0');
      }

      this.score += wordScore;
      if (window.MainApp && typeof window.MainApp.onAcidRainScore === 'function') {
        window.MainApp.onAcidRainScore(this.score);
      }

      if (window.AudioManager) {
        window.AudioManager.playCorrect();
      }

      this.updateUI();
    } else {
      // Missed typing: combo reset + brief red shake on input
      if (this.combo > 0) {
        this.combo = 0;
        this.updateUI();
      }
      if (this.inputEl) {
        this.inputEl.style.borderColor = '#ef4444';
        this.inputEl.style.transform = 'translateX(-5px)';
        setTimeout(() => { if (this.inputEl) this.inputEl.style.transform = 'translateX(5px)'; }, 55);
        setTimeout(() => {
          if (this.inputEl) {
            this.inputEl.style.transform = '';
            this.inputEl.style.borderColor = '';
          }
        }, 120);
      }
    }
  }

  useBomb() {
    if (!this.isRunning || this.bombs <= 0 || this.fallingWords.length === 0) return;
    this.bombs--;

    for (const w of this.fallingWords) {
      this.lasers.push({ x1: 360, y1: 345, x2: w.x, y2: w.y, color: '#fb923c', alpha: 1, width: 3.5 });
      this.shockwaves.push({ x: w.x, y: w.y, r: 10, color: '#fbbf24', alpha: 1 });
      this.createExplosionParticles(w.x, w.y, '#f59e0b');
      this.score += w.en.length * 10;
      this.wordsCleared++;
    }
    this.fallingWords = [];
    if (window.MainApp && typeof window.MainApp.onAcidRainScore === 'function') {
      window.MainApp.onAcidRainScore(this.score);
    }

    if (window.AudioManager) {
      window.AudioManager.playSelect();
    }

    this.updateUI();
  }

  addFloatingText(text, x, y, color = '#fde047') {
    this.floatingTexts.push({
      text,
      x: Math.min(Math.max(x, 80), 640),
      y: Math.max(28, y),
      color,
      alpha: 1
    });
  }

  createExplosionParticles(x, y, color) {
    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.2;
      const speed = 1.5 + Math.random() * 3.5;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 2.5,
        color: color,
        alpha: 1,
        decay: 0.03 + Math.random() * 0.02
      });
    }
  }

  createAcidImpactParticles(x, y) {
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI + Math.random() * Math.PI; // upward spray
      const speed = 1.2 + Math.random() * 3;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 2,
        color: '#ef4444',
        alpha: 1,
        decay: 0.04
      });
    }
  }

  gameOver() {
    if (!this.isRunning) return;
    this.stop();

    // Reward Calculation (골드 상한 1/3 하향: 최대 80G, 경험치 채집 수준 조정: 최대 70 EXP)
    let rewardGold = Math.min(70, Math.floor(this.score / 70) + Math.floor(this.wordsCleared * 0.8));
    let rewardExp = Math.min(60, Math.floor(this.score / 60) + this.wordsCleared);
    let bonusGinkgo = 0;

    // 3,000점 돌파 시: 골드/EXP 보너스 + 황금 은행잎 1~3개 랜덤 고정 지급!
    if (this.score >= 3000) {
      rewardGold = Math.min(80, rewardGold + 10);
      rewardExp = Math.min(70, rewardExp + 10);
      bonusGinkgo = Math.floor(Math.random() * 3) + 1; // 1~3개 랜덤 고정 지급
    }

    // Grant rewards to MainApp
    if (window.MainApp) {
      if (rewardGold > 0) window.MainApp.addGold(rewardGold);
      if (rewardExp > 0) window.MainApp.addExp(rewardExp);
      if (bonusGinkgo > 0) {
        window.MainApp.addItem('item_ginkgo', '황금 은행잎', bonusGinkgo, '🍂', {
          type: 'material',
          effect: '포션 및 부활 주문서 고급 제작 재료'
        });
      }
      if (typeof window.MainApp.onAcidRainScore === 'function') {
        window.MainApp.onAcidRainScore(this.score, true);
      }
    }
    setTimeout(() => this.refreshAcidRainLeaderboard(), 450);

    // Show Game Over Overlay
    const overlayOver = document.getElementById('ar-overlay-gameover');
    if (overlayOver) {
      overlayOver.classList.remove('hidden');

      const titleEl = document.getElementById('ar-result-title');
      const iconEl = document.getElementById('ar-result-icon');
      if (this.score >= 2500) {
        if (titleEl) {
          titleEl.innerText = '🎉 방어전 완료 (타자 마스터!)';
          titleEl.style.color = '#38bdf8';
        }
        if (iconEl) iconEl.innerText = '🏆';
        if (bonusGinkgo > 0 && window.AudioManager) {
          window.AudioManager.playFanfare();
        }
      } else {
        if (titleEl) {
          titleEl.innerText = '💥 방어 실패 (Defense Failed)';
          titleEl.style.color = '#f87171';
        }
        if (iconEl) iconEl.innerText = '💥';
      }

      const resScore = document.getElementById('ar-res-score');
      if (resScore) resScore.innerText = this.score.toLocaleString();

      const resWords = document.getElementById('ar-res-words');
      if (resWords) resWords.innerText = this.wordsCleared;

      const resCombo = document.getElementById('ar-res-combo');
      if (resCombo) resCombo.innerText = this.maxCombo;

      const resReward = document.getElementById('ar-res-reward');
      if (resReward) {
        let rewardText = `🪙 +${rewardGold}G, 🌟 +${rewardExp} EXP`;
        if (bonusGinkgo > 0) {
          rewardText += `\n🍂 황금 은행잎 x${bonusGinkgo}개 획득! (3,000점 돌파 보너스)`;
        }
        resReward.innerText = rewardText;
      }
    }
  }

  updateUI() {
    const elScore = document.getElementById('ar-score');
    if (elScore) elScore.innerText = this.score.toLocaleString();

    const elCombo = document.getElementById('ar-combo');
    if (elCombo) elCombo.innerText = this.combo;

    const elLevel = document.getElementById('ar-level');
    if (elLevel) elLevel.innerText = `Lv.${this.level}`;

    const elLives = document.getElementById('ar-lives');
    if (elLives) {
      let hearts = '';
      for (let i = 0; i < this.maxLives; i++) {
        hearts += (i < this.lives) ? '💖' : '🖤';
      }
      elLives.innerText = hearts;
    }

    const elBomb = document.getElementById('btn-ar-bomb');
    if (elBomb) {
      elBomb.innerText = `💣 폭탄 (${this.bombs}/${this.maxBombs})`;
      elBomb.disabled = (this.bombs <= 0);
      elBomb.style.opacity = (this.bombs > 0) ? '1' : '0.4';
    }
  }

  renderInitialScreen() {
    if (!this.ctx || !this.canvas) return;
    const cW = this.canvas.width;
    const cH = this.canvas.height;
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, cH);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.55, '#09152b');
    bgGrad.addColorStop(1, '#0f1e3a');
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, cW, cH);
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const cW = this.canvas.width;
    const cH = this.canvas.height;

    this.ctx.save();

    // Screen Shake on hit
    if (this.shakeTimer && this.shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * 8;
      const sy = (Math.random() - 0.5) * 8;
      this.ctx.translate(sx, sy);
      this.shakeTimer--;
    }

    // 1. Cyber Dark Navy Gradient Background with Digital Grid & Rain Streaks
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, cH);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.55, '#09152b');
    bgGrad.addColorStop(1, '#0f1e3a');
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, cW, cH);

    // Subtle Digital Grid Lines
    this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x < cW; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, cH);
      this.ctx.stroke();
    }
    for (let y = 0; y < cH; y += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(cW, y);
      this.ctx.stroke();
    }

    // Background Neon Rain Streaks
    this.ctx.save();
    for (const r of this.bgRain) {
      this.ctx.strokeStyle = (Date.now() < this.freezeUntil)
        ? `rgba(186, 230, 253, ${r.alpha * 1.3})`
        : `rgba(56, 189, 248, ${r.alpha})`;
      this.ctx.lineWidth = 1.2;
      this.ctx.beginPath();
      this.ctx.moveTo(r.x, r.y);
      this.ctx.lineTo(r.x, r.y + r.len);
      this.ctx.stroke();
    }
    this.ctx.restore();

    // 2. Energy Firewall Shield (Bottom)
    const now = Date.now();
    const isFreeze = now < this.freezeUntil;
    const isFever = now < this.feverUntil;
    const defY = cH - 35;
    const shieldGrad = this.ctx.createLinearGradient(0, defY - 12, 0, cH);
    if (isFever) {
      shieldGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
      shieldGrad.addColorStop(0.4, 'rgba(245, 158, 11, 0.28)');
      shieldGrad.addColorStop(1, 'rgba(217, 119, 6, 0.45)');
    } else if (isFreeze) {
      shieldGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
      shieldGrad.addColorStop(0.4, 'rgba(56, 189, 248, 0.24)');
      shieldGrad.addColorStop(1, 'rgba(14, 165, 233, 0.4)');
    } else if (this.lives <= 1) {
      shieldGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      shieldGrad.addColorStop(0.4, 'rgba(239, 68, 68, 0.28)');
      shieldGrad.addColorStop(1, 'rgba(153, 27, 27, 0.48)');
    } else {
      shieldGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      shieldGrad.addColorStop(0.4, 'rgba(14, 165, 233, 0.22)');
      shieldGrad.addColorStop(1, 'rgba(30, 58, 138, 0.42)');
    }
    this.ctx.fillStyle = shieldGrad;
    this.ctx.fillRect(0, defY - 12, cW, 47);

    // Animated Sine-Wave Shield Energy Line
    const shieldColor = isFever ? '#fbbf24' : (isFreeze ? '#7dd3fc' : ((this.lives <= 1) ? '#ef4444' : '#38bdf8'));
    this.ctx.save();
    this.ctx.strokeStyle = shieldColor;
    this.ctx.lineWidth = 2.6;
    this.ctx.shadowColor = shieldColor;
    this.ctx.shadowBlur = 10;
    this.ctx.beginPath();
    for (let sx = 0; sx <= cW; sx += 16) {
      const sy = defY + Math.sin(sx * 0.035 + now * 0.006) * 2.2;
      if (sx === 0) this.ctx.moveTo(sx, sy);
      else this.ctx.lineTo(sx, sy);
    }
    this.ctx.stroke();
    this.ctx.restore();

    // Central Emitter Node
    this.ctx.save();
    this.ctx.fillStyle = shieldColor;
    this.ctx.beginPath();
    this.ctx.arc(cW / 2, defY, 5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Defense Line Label
    this.ctx.fillStyle = isFever ? '#fde047' : (isFreeze ? '#bae6fd' : '#cbd5e1');
    this.ctx.font = 'bold 11px monospace';
    this.ctx.textAlign = 'center';
    const defLabel = isFever
      ? '🔥 FEVER TIME! (점수 ×1.5) 🔥'
      : (isFreeze ? '❄️ ICE FREEZE! (단어 감속 중) ❄️' : '⚡ 숭실 컴퓨터실 네온 방화벽 (DEFENSE SHIELD) ⚡');
    this.ctx.fillText(defLabel, cW / 2, defY + 23);

    // 3. Laser Beams from Firewall to Cleared Words
    for (const l of this.lasers) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, l.alpha);
      this.ctx.strokeStyle = l.color;
      this.ctx.lineWidth = l.width * 2.2;
      this.ctx.shadowColor = l.color;
      this.ctx.shadowBlur = 12;
      this.ctx.beginPath();
      this.ctx.moveTo(l.x1, l.y1);
      this.ctx.lineTo(l.x2, l.y2);
      this.ctx.stroke();

      this.ctx.strokeStyle = '#ffffff';
      this.ctx.lineWidth = Math.max(1, l.width * 0.65);
      this.ctx.shadowBlur = 0;
      this.ctx.beginPath();
      this.ctx.moveTo(l.x1, l.y1);
      this.ctx.lineTo(l.x2, l.y2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Shockwave Rings
    for (const sw of this.shockwaves) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, sw.alpha);
      this.ctx.strokeStyle = sw.color;
      this.ctx.lineWidth = 2.2;
      this.ctx.beginPath();
      this.ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // 4. Falling Word Capsules
    for (const w of this.fallingWords) {
      this.renderWordCapsule(w);
    }

    // 5. Explosion Particles
    for (const p of this.particles) {
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.alpha;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;

    // 6. Floating Score / Status Texts
    for (const ft of this.floatingTexts) {
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, ft.alpha);
      this.ctx.font = 'bold 13px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = ft.color;
      this.ctx.fillText(ft.text, ft.x, ft.y);
      this.ctx.restore();
    }

    // Freeze edge tint
    if (isFreeze) {
      this.ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      this.ctx.lineWidth = 6;
      this.ctx.strokeRect(3, 3, cW - 6, cH - 6);
    }

    this.ctx.restore();
  }

  renderWordCapsule(w) {
    const enLower = w.en.toLowerCase();
    const typed = this.currentInput || '';
    const isPrefixMatch = typed.length > 0 && enLower.startsWith(typed);
    const isGoldenQuiz = w.special === 'golden_quiz';

    const icon = w.special === 'freeze'
      ? '❄️ '
      : (w.special === 'bomb'
        ? '💣 '
        : (w.special === 'heal'
          ? '💚 '
          : (isGoldenQuiz ? '🌟 ' : '')));

    const topText = isGoldenQuiz ? `${icon}${w.ko}` : `${icon}${w.en}`;
    const hintChars = [];
    if (isGoldenQuiz) {
      for (let i = 0; i < w.en.length; i++) {
        if (i === 0 || (isPrefixMatch && i < typed.length)) {
          hintChars.push(w.en[i]);
        } else {
          hintChars.push('_');
        }
      }
    }
    const subText = isGoldenQuiz ? hintChars.join(' ') : w.ko;

    this.ctx.font = 'bold 15px monospace';
    const topWidth = this.ctx.measureText(topText).width;
    this.ctx.font = '11px sans-serif';
    const subWidth = this.ctx.measureText(subText).width;

    const boxWidth = Math.max(topWidth, subWidth) + 26;
    const boxHeight = 42;
    const boxX = w.x - boxWidth / 2;
    const boxY = w.y - boxHeight / 2;

    // Gradient Acid Droplet Trail behind capsule
    const trailGrad = this.ctx.createLinearGradient(w.x, Math.max(0, boxY - 65), w.x, boxY);
    trailGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    trailGrad.addColorStop(1, isGoldenQuiz ? 'rgba(251, 191, 36, 0.55)' : 'rgba(56, 189, 248, 0.42)');
    this.ctx.strokeStyle = trailGrad;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(w.x, Math.max(0, boxY - 65));
    this.ctx.lineTo(w.x, boxY);
    this.ctx.stroke();

    // Rounded Glassmorphic Capsule Card
    const drawRounded = (r) => {
      this.ctx.beginPath();
      if (typeof this.ctx.roundRect === 'function') {
        this.ctx.roundRect(boxX, boxY, boxWidth, boxHeight, r);
      } else {
        this.ctx.rect(boxX, boxY, boxWidth, boxHeight);
      }
    };

    const borderClr = isPrefixMatch ? '#4ade80' : w.color;
    this.ctx.save();
    this.ctx.shadowColor = borderClr;
    this.ctx.shadowBlur = isPrefixMatch || w.special !== 'normal' ? 12 : 6;
    const cardGrad = this.ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxHeight);
    if (isGoldenQuiz) {
      cardGrad.addColorStop(0, 'rgba(120, 53, 15, 0.96)');
      cardGrad.addColorStop(1, 'rgba(69, 26, 3, 0.94)');
    } else {
      cardGrad.addColorStop(0, 'rgba(30, 41, 59, 0.94)');
      cardGrad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
    }
    this.ctx.fillStyle = cardGrad;
    drawRounded(10);
    this.ctx.fill();

    // Glowing Border
    this.ctx.strokeStyle = borderClr;
    this.ctx.lineWidth = isPrefixMatch ? 2.4 : 1.8;
    drawRounded(10);
    this.ctx.stroke();
    this.ctx.restore();

    // Top specular glass highlight
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    this.ctx.fillRect(boxX + 6, boxY + 2, boxWidth - 12, 6);

    if (isGoldenQuiz) {
      this.ctx.fillStyle = '#fef08a';
      this.ctx.font = 'bold 14px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(topText, w.x, boxY + 18);

      this.ctx.fillStyle = isPrefixMatch ? '#4ade80' : '#fcd34d';
      this.ctx.font = 'bold 12px monospace';
      this.ctx.fillText(subText, w.x, boxY + 34);
    } else {
      // English Text with live green prefix highlight
      this.ctx.font = 'bold 15px monospace';
      const iconW = icon ? this.ctx.measureText(icon).width : 0;
      const fullWordW = this.ctx.measureText(w.en).width;
      const startX = w.x - (iconW + fullWordW) / 2;

      this.ctx.textAlign = 'left';
      if (icon) {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(icon, startX, boxY + 18);
      }
      if (isPrefixMatch) {
        const matchedPart = w.en.slice(0, typed.length);
        const restPart = w.en.slice(typed.length);
        const matchedW = this.ctx.measureText(matchedPart).width;
        this.ctx.fillStyle = '#4ade80';
        this.ctx.fillText(matchedPart, startX + iconW, boxY + 18);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(restPart, startX + iconW + matchedW, boxY + 18);
      } else {
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillText(w.en, startX + iconW, boxY + 18);
      }

      // Korean Meaning Subtext
      this.ctx.textAlign = 'center';
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.font = '10.5px sans-serif';
      this.ctx.fillText(subText, w.x, boxY + 34);
    }
  }
}

// Global Export
window.AcidRain = new AcidRainGame();
