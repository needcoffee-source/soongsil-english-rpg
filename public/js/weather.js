// =========================================================================
// 🌦️ 숭실 캠퍼스 실시간 날씨 & 히든 보너스 시스템 (9종)
// =========================================================================
(function () {
  const WEATHERS = {
    sunny: {
      id: 'sunny',
      name: '맑은 숭실',
      shortName: '맑음',
      icon: '☀️',
      tier: '일상',
      chance: '40%',
      en: "It's sunny and bright!",
      ko: '햇살이 맑고 화창해요!',
      summary: '평온한 날씨',
      badgeBg: 'rgba(251, 191, 36, 0.16)',
      badgeBorder: '#fbbf24',
      badgeColor: '#fef08a',
      effects: {}
    },
    forsythia: {
      id: 'forsythia',
      name: '개나리 꽃바람',
      shortName: '꽃바람',
      icon: '🌼',
      tier: '일반',
      chance: '9%',
      en: 'Yellow petals are flying in the wind!',
      ko: '노란 개나리 꽃잎이 바람에 흩날려요!',
      summary: '1-1반 채집 & 몬스터 처치 시 일정 확률로 추가 재료 +1개',
      badgeBg: 'rgba(250, 204, 21, 0.22)',
      badgeBorder: '#facc15',
      badgeColor: '#fef08a',
      effects: { extraMaterialChance: 0.35 }
    },
    rain: {
      id: 'rain',
      name: '반짝 소나기',
      shortName: '소나기',
      icon: '🌧️',
      tier: '일반',
      chance: '9%',
      en: "It's raining! Look for shiny puddles!",
      ko: '비가 와요! 반짝이는 웅덩이를 찾아보세요!',
      summary: '운동장 곳곳에 반짝이는 💧 빗물 웅덩이 출현',
      badgeBg: 'rgba(56, 189, 248, 0.20)',
      badgeBorder: '#38bdf8',
      badgeColor: '#bae6fd',
      effects: { hasPuddles: true }
    },
    autumn: {
      id: 'autumn',
      name: '가을 단풍바람',
      shortName: '단풍바람',
      icon: '🍁',
      tier: '일반',
      chance: '9%',
      en: 'Red autumn leaves are falling down!',
      ko: '붉은 단풍잎이 하늘에서 내려와요!',
      summary: '장비·소비품 제작비 -10% 할인 · 매점 구매가 -10% 할인',
      badgeBg: 'rgba(249, 115, 22, 0.22)',
      badgeBorder: '#f97316',
      badgeColor: '#fed7aa',
      effects: { craftDiscount: 0.10, shopDiscount: 0.10 }
    },
    thunder: {
      id: 'thunder',
      name: '번개 폭풍',
      shortName: '번개폭풍',
      icon: '⚡',
      tier: '일반',
      chance: '9%',
      en: 'Thunder and lightning! High risk, high power!',
      ko: '천둥 번개가 쳐요! 위험하지만 공격력이 폭발해요!',
      summary: '전투 공격력 +50% · 오답 반격 피해 1.5배 증가',
      badgeBg: 'rgba(168, 85, 247, 0.24)',
      badgeBorder: '#c084fc',
      badgeColor: '#f3e8ff',
      effects: { atkMult: 1.50, counterDmgMult: 1.50 }
    },
    sunset: {
      id: 'sunset',
      name: '황금 노을',
      shortName: '황금노을',
      icon: '🌇',
      tier: '일반',
      chance: '9%',
      en: 'The sky is turning orange and gold!',
      ko: '하늘이 주황빛과 황금빛으로 물들어요!',
      summary: '전투 방어력 +40% · 오답 반격 피해 -20% 감소 · 경험치 +15%',
      badgeBg: 'rgba(251, 146, 60, 0.24)',
      badgeBorder: '#fb923c',
      badgeColor: '#ffedd5',
      effects: { defMult: 1.40, counterDmgMult: 0.80, expMult: 1.15 }
    },
    snow: {
      id: 'snow',
      name: '첫눈',
      shortName: '첫눈',
      icon: '❄️',
      tier: '레어',
      chance: '7%',
      en: "It's snowing on campus!",
      ko: '교정에 포근한 첫눈이 내리고 있어요!',
      summary: '모든 퀴즈·배틀 골드 +30% · 이동속도 +10%',
      badgeBg: 'rgba(125, 211, 252, 0.24)',
      badgeBorder: '#7dd3fc',
      badgeColor: '#e0f2fe',
      effects: { goldMult: 1.30, speedMult: 1.10 }
    },
    rainbow: {
      id: 'rainbow',
      name: '쌍무지개',
      shortName: '쌍무지개',
      icon: '🌈',
      tier: '초레어',
      chance: '4%',
      en: 'Look up! A double rainbow is in the sky!',
      ko: '위를 보세요! 하늘에 쌍무지개가 떴어요!',
      summary: '경험치 +30% · 골드 +30% · 정답 시 일정 확률로 물약·추가 재료 획득',
      badgeBg: 'linear-gradient(135deg, rgba(244,114,182,0.28), rgba(56,189,248,0.28))',
      badgeBorder: '#f472b6',
      badgeColor: '#fdf2f8',
      effects: { expMult: 1.30, goldMult: 1.30, potionDropChance: 0.30, extraMaterialChance: 0.50 }
    },
    starry: {
      id: 'starry',
      name: '별똥별 밤하늘',
      shortName: '별똥별',
      icon: '🌠',
      tier: '초레어',
      chance: '4%',
      en: 'Make a wish! Shooting stars are falling!',
      ko: '소원을 빌어보세요! 별똥별이 떨어지고 있어요!',
      summary: 'EXP +30% · 골드 +30% · 오답 반격 피해 -25% 감소 · 체력 자연 회복 5배',
      badgeBg: 'linear-gradient(135deg, rgba(99,102,241,0.34), rgba(234,179,8,0.28))',
      badgeBorder: '#facc15',
      badgeColor: '#fef9c3',
      effects: { expMult: 1.30, goldMult: 1.30, counterDmgMult: 0.75, regenMult: 5 }
    }
  };

  const ORDER = ['sunny', 'forsythia', 'rain', 'autumn', 'thunder', 'sunset', 'snow', 'rainbow', 'starry'];

  const RAIN_PUDDLE_SPOTS = [
    { id: 'puddle_soccer_n', x: 18, y: 14, label: '축구장 북쪽' },
    { id: 'puddle_soccer_s', x: 24, y: 44, label: '축구장 남쪽' },
    { id: 'puddle_bb_bench', x: 64, y: 27, label: '농구장 아래' },
    { id: 'puddle_futsal',   x: 58, y: 38, label: '풋살장 앞' },
    { id: 'puddle_canteen',  x: 78, y: 7,  label: '매점·급식실 앞' }
  ];

  const PUDDLE_QUIZ_POOL = [
    {
      q: '반짝이는 빗물 웅덩이 속에서 영어 단어 쪽지를 건졌습니다!\n\n"Look outside! It is [ raining ]!"\n\n여기서 raining 의 뜻은 무엇일까요?',
      opts: ['1. 비가 내리는', '2. 눈이 내리는', '3. 바람이 부는', '4. 해가 쨍쨍한'],
      ans: '1.'
    },
    {
      q: '빗방울 무늬 우산 쪽지에 적힌 쉬운 영어 문제입니다!\n\n"I need an [ umbrella ] on a rainy day."\n\numbrella 는 무엇을 뜻할까요?',
      opts: ['1. 가방', '2. 우산', '3. 책상', '4. 공책'],
      ans: '2.'
    },
    {
      q: '웅덩이에 비친 하늘을 보며 영단어를 맞혀보세요!\n\n"Many [ clouds ] are in the sky."\n\nclouds 의 뜻으로 알맞은 것은?',
      opts: ['1. 별들', '2. 꽃들', '3. 구름들', '4. 나무들'],
      ans: '3.'
    },
    {
      q: '물방울 요정이 내는 영어 퀴즈입니다!\n\n"The street is [ wet ] after the rain."\n\nwet 의 뜻은 무엇일까요?',
      opts: ['1. 마른', '2. 뜨거운', '3. 무거운', '4. 젖은'],
      ans: '4.'
    },
    {
      q: '빗물 웅덩이 옆에서 맑은 소리가 들립니다!\n\n"After the rain, we can see a pretty [ rainbow ]!"\n\nrainbow 의 뜻은 무엇일까요?',
      opts: ['1. 무지개', '2. 운동화', '3. 교실', '4. 도서관'],
      ans: '1.'
    },
    {
      q: '촉촉한 빗물 속에 숨어 있던 쉬운 단어 문제!\n\n"It is very [ cool ] today."\n\ncool (날씨가) 무슨 뜻일까요?',
      opts: ['1. 너무 매운', '2. 시원한', '3. 시끄러운', '4. 어두운'],
      ans: '2.'
    }
  ];

  const state = {
    id: 'sunny',
    cycleId: 1,
    startedAt: Date.now(),
    nextChangeAt: Date.now() + 20 * 60 * 1000,
    locked: false,
    activePuddles: [],
    serverOffsetMs: 0,
    claimedByCycle: {}
  };

  let particles = [];
  let particleWeatherId = '';
  let lastLightningAt = 0;
  let lightningAlpha = 0;
  let shootingStar = null;
  let nextShootingStarAt = 0;
  let lastOverlayW = 800;
  let lastOverlayH = 600;
  let uiBound = false;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getMeta(id = state.id) {
    return WEATHERS[id] || WEATHERS.sunny;
  }

  function getEffectValue(key, fallback = 1) {
    const meta = getMeta();
    const val = meta.effects && meta.effects[key];
    return val !== undefined ? val : fallback;
  }

  function formatRemaining() {
    if (state.locked) return '고정됨';
    const nowServer = Date.now() + state.serverOffsetMs;
    const remSec = Math.max(0, Math.floor((state.nextChangeAt - nowServer) / 1000));
    const m = Math.floor(remSec / 60);
    const s = remSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function initParticlesForWeather(weatherId, w, h) {
    particleWeatherId = weatherId;
    particles = [];
    shootingStar = null;
    nextShootingStarAt = Date.now() + 1800;
    const width = w || lastOverlayW || 800;
    const height = h || lastOverlayH || 600;

    if (weatherId === 'sunny' || weatherId === 'sunset') return;

    const count =
      (weatherId === 'rain' || weatherId === 'thunder') ? 44 :
      (weatherId === 'starry') ? 38 :
      (weatherId === 'rainbow') ? 26 : 36;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (weatherId === 'rain' || weatherId === 'thunder')
          ? (-1.6 - Math.random() * 1.0)
          : (weatherId === 'forsythia' || weatherId === 'autumn' ? (-0.7 - Math.random() * 1.1) : (Math.random() - 0.5) * 0.6),
        vy: (weatherId === 'rain' || weatherId === 'thunder')
          ? (7.5 + Math.random() * 4.5)
          : (weatherId === 'snow' ? (0.8 + Math.random() * 1.1) : (1.1 + Math.random() * 1.3)),
        size: (weatherId === 'snow') ? (2 + Math.random() * 2.5) : (4 + Math.random() * 4),
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 0.08,
        hue: Math.random()
      });
    }
  }

  function updateHudPill() {
    const meta = getMeta();
    const btn = document.getElementById('btn-campus-weather');
    if (btn) {
      const lockPrefix = state.locked ? '🔒 ' : '';
      btn.innerHTML = `<span class="wx-icon">${lockPrefix}${meta.icon}</span><span class="wx-lbl">${meta.shortName}</span><span class="wx-time">${formatRemaining()}</span>`;
      btn.style.background = meta.badgeBg;
      btn.style.borderColor = meta.badgeBorder;
      btn.style.color = meta.badgeColor;
    }
    const mobileWeatherIcon = document.getElementById('m-weather-icon');
    if (mobileWeatherIcon) {
      mobileWeatherIcon.textContent = `${state.locked ? '🔒' : ''}${meta.icon}`;
    }

    const weatherModal = document.getElementById('modal-campus-weather');
    if (weatherModal && !weatherModal.classList.contains('hidden')) {
      const remEl = weatherModal.querySelector('.weather-modal-rem');
      if (remEl) {
        remEl.innerText = state.locked ? '⏱️ 선생님 고정 상태 🔒' : `⏱️ ${formatRemaining()} 후 다음 날씨로 변경`;
      }
    }

    const teacherBadge = document.getElementById('teacher-weather-status-badge');
    if (teacherBadge) {
      const tierTag = meta.tier !== '일상' ? ` [${meta.tier}]` : '';
      teacherBadge.innerText = `${meta.icon} ${meta.name}${tierTag} · ${state.locked ? '고정 중 🔒' : `남은 시간 ${formatRemaining()}`}`;
      teacherBadge.style.borderColor = meta.badgeBorder;
      teacherBadge.style.color = meta.badgeColor;
    }

    const lockBtn = document.getElementById('btn-teacher-weather-lock');
    if (lockBtn) {
      lockBtn.innerText = state.locked ? '🔓 20분 자동 순환 켜기' : '🔒 현재 날씨 고정하기';
      lockBtn.style.borderColor = state.locked ? '#22c55e' : '#f59e0b';
      lockBtn.style.color = state.locked ? '#86efac' : '#fde047';
    }
  }

  function applyServerState(payload, announce = false) {
    if (!payload || !payload.id) return;
    const prevId = state.id;
    const prevCycle = state.cycleId;

    if (typeof payload.serverNow === 'number') {
      state.serverOffsetMs = payload.serverNow - Date.now();
    }
    state.id = WEATHERS[payload.id] ? payload.id : 'sunny';
    state.cycleId = Number(payload.cycleId) || 1;
    state.startedAt = Number(payload.startedAt) || Date.now();
    state.nextChangeAt = Number(payload.nextChangeAt) || (Date.now() + 20 * 60 * 1000);
    state.locked = !!payload.locked;
    state.activePuddles = Array.isArray(payload.activePuddles) ? [...payload.activePuddles] : [];

    if (prevId !== state.id || prevCycle !== state.cycleId) {
      initParticlesForWeather(state.id, lastOverlayW, lastOverlayH);
      const meta = getMeta();
      if (announce && window.MainApp && typeof window.MainApp.showToast === 'function' && window.MainApp.playerData && window.MainApp.playerData.name) {
        const extraNote = state.id === 'sunny' ? '일상 상태로 돌아왔습니다.' : meta.summary;
        window.MainApp.showToast(`${meta.icon} [캠퍼스 날씨: ${meta.name}] ${extraNote}`, meta.id === 'sunny' ? 'info' : 'success');
      }
      // Refresh crafting or store modal live if currently open (e.g. -10% autumn discount)
      if (window.MainApp) {
        const storeModal = document.getElementById('modal-store');
        if (storeModal && !storeModal.classList.contains('hidden') && typeof window.MainApp.renderStoreModal === 'function') {
          window.MainApp.renderStoreModal();
        }
        const craftModal = document.getElementById('modal-crafting');
        if (craftModal && !craftModal.classList.contains('hidden') && window.MainApp.craftingManager) {
          window.MainApp.craftingManager.renderRecipeList();
          if (typeof window.MainApp.craftingManager.refreshPriceUI === 'function') {
            window.MainApp.craftingManager.refreshPriceUI();
          }
        }
      }
    }

    updateHudPill();
    renderTeacherControls();

    const weatherModal = document.getElementById('modal-campus-weather');
    if (weatherModal && !weatherModal.classList.contains('hidden')) {
      renderWeatherModalBody();
    }
  }

  function getPuddleStudentId() {
    return (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.studentId) || 'guest';
  }

  function getPuddleStorageKey() {
    return `soongsil_puddle_claims_${getPuddleStudentId()}`;
  }

  function getCurrentCycleKey() {
    return `${state.cycleId}_${state.startedAt}`;
  }

  function getCurrentMemoryClaimKey() {
    return `${getPuddleStudentId()}_${getCurrentCycleKey()}`;
  }

  function getClaimedIdsForCurrentCycle() {
    const cycleKey = getCurrentCycleKey();
    const memKey = getCurrentMemoryClaimKey();
    let list = Array.isArray(state.claimedByCycle[memKey]) ? [...state.claimedByCycle[memKey]] : null;
    if (!list) {
      try {
        const raw = localStorage.getItem(getPuddleStorageKey());
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.cycleKey === cycleKey && Array.isArray(parsed.ids)) {
            list = [...parsed.ids];
            state.claimedByCycle[memKey] = list;
          }
        }
      } catch (_) {}
    }
    return list || [];
  }

  function getActiveUnclaimedPuddles() {
    if (state.id !== 'rain') return [];
    const claimed = getClaimedIdsForCurrentCycle();
    if (claimed.length >= 2) return [];
    return state.activePuddles
      .filter(id => !claimed.includes(id))
      .map(id => RAIN_PUDDLE_CANDIDATES_MAP[id])
      .filter(Boolean);
  }

  const RAIN_PUDDLE_CANDIDATES_MAP = {};
  RAIN_PUDDLE_SPOTS.forEach(p => { RAIN_PUDDLE_CANDIDATES_MAP[p.id] = p; });

  function getRemainingPuddleCount() {
    if (state.id !== 'rain') return 0;
    const claimed = getClaimedIdsForCurrentCycle();
    return Math.max(0, Math.min(2, state.activePuddles.length) - claimed.length);
  }

  function markPuddleClaimed(puddleId) {
    const cycleKey = getCurrentCycleKey();
    const memKey = getCurrentMemoryClaimKey();
    const current = getClaimedIdsForCurrentCycle();
    if (!current.includes(puddleId)) {
      current.push(puddleId);
    }
    state.claimedByCycle[memKey] = current;
    try {
      localStorage.setItem(getPuddleStorageKey(), JSON.stringify({ cycleKey, ids: current }));
    } catch (_) {}
    const weatherModal = document.getElementById('modal-campus-weather');
    if (weatherModal && !weatherModal.classList.contains('hidden')) {
      renderWeatherModalBody();
    }
  }

  function renderWeatherModalBody() {
    const body = document.getElementById('weather-modal-body');
    if (!body) return;
    const meta = getMeta();
    const rem = state.locked ? '선생님 고정 상태 🔒' : `${formatRemaining()} 후 다음 날씨로 변경`;
    const puddleExtra = state.id === 'rain'
      ? `<div style="margin-top:8px; padding:7px 10px; border-radius:8px; background:rgba(56,189,248,0.16); border:1px solid #38bdf8; color:#bae6fd; font-size:12px; font-weight:700;">💧 남은 반짝이는 빗물 웅덩이 보물: <b>${getRemainingPuddleCount()} / 2회</b> (운동장 탐색!)</div>`
      : '';

    const visibleOrder = ORDER.filter(id => {
      const w = WEATHERS[id];
      return w && (w.tier !== '초레어' || id === state.id);
    });

    const cardsHtml = visibleOrder.map(id => {
      const w = WEATHERS[id];
      const isCur = id === state.id;
      return `
        <div style="padding:8px 10px; border-radius:8px; border:1.5px solid ${isCur ? w.badgeBorder : '#334155'}; background:${isCur ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.7)'}; display:flex; flex-direction:column; gap:3px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
            <span style="font-weight:800; font-size:12.5px; color:${isCur ? '#fef08a' : '#f1f5f9'};">${w.icon} ${w.name}</span>
            <span style="font-size:10.5px; font-weight:800; padding:1px 6px; border-radius:999px; background:#1e293b; border:1px solid #475569; color:#94a3b8;">${w.tier}</span>
          </div>
          <div style="font-size:11px; color:#cbd5e1; line-height:1.4;">${escapeHtml(w.summary)}</div>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div style="padding:14px; border-radius:12px; border:2px solid ${meta.badgeBorder}; background:rgba(15,23,42,0.92); margin-bottom:12px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div style="font-size:18px; font-weight:900; color:#f8fafc;">${meta.icon} ${meta.name} <span style="font-size:12px; font-weight:800; color:#fde047;">(${meta.tier})</span></div>
          <div class="weather-modal-rem" style="font-size:11.5px; font-weight:800; color:#93c5fd;">⏱️ ${rem}</div>
        </div>
        <div style="margin-top:10px; padding:10px 12px; border-radius:8px; background:rgba(30,41,59,0.9); border:1px solid #475569; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div>
            <div style="font-size:13.5px; font-weight:800; color:#e0f2fe;">"${escapeHtml(meta.en)}"</div>
            <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${escapeHtml(meta.ko)}</div>
          </div>
          <button type="button" id="btn-weather-speak-en" class="btn-secondary" style="font-size:12px; font-weight:800; padding:5px 10px; border-color:#38bdf8; color:#7dd3fc; cursor:pointer;">🔊 발음 듣기</button>
        </div>
        <div style="margin-top:8px; font-size:13px; font-weight:800; color:#86efac;">✨ 현재 효과: ${escapeHtml(meta.summary)}</div>
        ${puddleExtra}
      </div>
      <div style="font-size:12px; font-weight:800; color:#cbd5e1; margin-bottom:6px;">📋 전체 캠퍼스 날씨 도감 (20분마다 자연스럽게 변화)</div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:7px; padding-right:2px;">
        ${cardsHtml}
      </div>
    `;

    const speakBtn = body.querySelector('#btn-weather-speak-en');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        if (window.ListeningTTS && typeof window.ListeningTTS.speak === 'function') {
          window.ListeningTTS.speak(meta.en, 0.95);
        }
      });
    }
  }

  function openWeatherModal() {
    const modal = document.getElementById('modal-campus-weather');
    if (!modal) return;
    bindStaticControls();
    renderWeatherModalBody();
    modal.classList.remove('hidden');
  }

  function renderTeacherControls() {
    const grid = document.getElementById('teacher-weather-btn-grid');
    if (!grid) return;
    grid.innerHTML = '';
    ORDER.forEach(id => {
      const w = WEATHERS[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'teacher-weather-btn' + (id === state.id ? ' active' : '');
      btn.title = `${w.name} (${w.chance}) — ${w.summary}`;
      btn.innerText = `${w.icon} ${w.shortName}`;
      btn.addEventListener('click', () => setWeatherFromTeacher(id));
      grid.appendChild(btn);
    });
    updateHudPill();
  }

  async function setWeatherFromTeacher(weatherId, lockedOverride) {
    const app = window.MainApp;
    if (!app || typeof app.getAdminHeaders !== 'function') return;
    try {
      const payload = { weatherId };
      if (typeof lockedOverride === 'boolean') payload.locked = lockedOverride;
      const res = await fetch('/api/admin/weather', {
        method: 'POST',
        headers: app.getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        const msg = '🔒 교사 인증이 필요합니다. 교사로 로그인한 뒤 다시 시도하세요.';
        if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') window.RPGDialog.showAlert(msg);
        else alert(msg);
        return;
      }
      if (!res.ok || !data || !data.success) {
        const msg = (data && data.error) || '날씨 변경에 실패했습니다.';
        if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') window.RPGDialog.showAlert(msg);
        else alert(msg);
        return;
      }
      if (data.weather) applyServerState(data.weather, true);
    } catch (e) {
      const msg = '서버 통신 오류로 날씨를 변경하지 못했습니다.';
      if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') window.RPGDialog.showAlert(msg);
      else alert(msg);
    }
  }

  function bindStaticControls() {
    if (uiBound) return;
    uiBound = true;
    const btnHud = document.getElementById('btn-campus-weather');
    if (btnHud) btnHud.addEventListener('click', () => openWeatherModal());

    const btnCloseX = document.getElementById('btn-close-weather-x');
    const modal = document.getElementById('modal-campus-weather');
    const closeModal = () => {
      if (window.ListeningTTS && typeof window.ListeningTTS.stop === 'function') {
        window.ListeningTTS.stop();
      }
      if (modal) modal.classList.add('hidden');
    };
    if (btnCloseX && modal) {
      btnCloseX.addEventListener('click', closeModal);
    }
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    const btnLock = document.getElementById('btn-teacher-weather-lock');
    if (btnLock) {
      btnLock.addEventListener('click', () => setWeatherFromTeacher(state.id, !state.locked));
    }
    const btnRand = document.getElementById('btn-teacher-weather-random');
    if (btnRand) {
      btnRand.addEventListener('click', () => setWeatherFromTeacher('random'));
    }
  }

  async function fetchInitial() {
    bindStaticControls();
    renderTeacherControls();
    try {
      const res = await fetch('/api/weather');
      const data = await res.json();
      if (data && data.success && data.weather) {
        applyServerState(data.weather, false);
      }
    } catch (_) {}
  }

  let cachedSunsetGrad = null;
  let cachedSunsetCtx = null;
  let cachedSunsetH = 0;

  function renderOutdoorOverlay(ctx, width, height, dtScale = 1) {
    lastOverlayW = width;
    lastOverlayH = height;
    const id = state.id;
    if (id === 'sunny') return;
    const dt = (typeof dtScale === 'number' && Number.isFinite(dtScale))
      ? Math.max(0.1, Math.min(2.5, dtScale))
      : 1;

    if (particleWeatherId !== id) {
      initParticlesForWeather(id, width, height);
    }

    ctx.save();

    // 1. Ambient tint / sky layers
    if (id === 'rain') {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.10)';
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'autumn') {
      ctx.fillStyle = 'rgba(234, 88, 12, 0.08)';
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'thunder') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.fillRect(0, 0, width, height);
      const now = Date.now();
      if (now - lastLightningAt > 5500 + Math.random() * 2500) {
        lastLightningAt = now;
        lightningAlpha = 0.22;
      }
      if (lightningAlpha > 0.005) {
        ctx.fillStyle = `rgba(224, 242, 254, ${lightningAlpha})`;
        ctx.fillRect(0, 0, width, height);
        lightningAlpha *= Math.pow(0.85, dt);
      }
    } else if (id === 'sunset') {
      if (!cachedSunsetGrad || cachedSunsetCtx !== ctx || cachedSunsetH !== height) {
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, 'rgba(249, 115, 22, 0.20)');
        grad.addColorStop(0.55, 'rgba(236, 72, 153, 0.11)');
        grad.addColorStop(1, 'rgba(88, 28, 135, 0.14)');
        cachedSunsetGrad = grad;
        cachedSunsetCtx = ctx;
        cachedSunsetH = height;
      }
      ctx.fillStyle = cachedSunsetGrad;
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'snow') {
      ctx.fillStyle = 'rgba(186, 230, 253, 0.09)';
      ctx.fillRect(0, 0, width, height);
    } else if (id === 'rainbow') {
      const cx = width * 0.52;
      const cy = height * 0.58;
      const outerR = Math.min(width, height) * 0.56;
      const bands = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];
      ctx.globalAlpha = 0.16;
      bands.forEach((color, idx) => {
        const r = outerR - idx * 4.5;
        if (r <= 1) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
      ctx.globalAlpha = 0.09;
      bands.forEach((color, idx) => {
        const r = outerR - 36 - idx * 3.5;
        if (r <= 1) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    } else if (id === 'starry') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(0, 0, width, height);
      const now = Date.now();
      if (!shootingStar && now > nextShootingStarAt) {
        shootingStar = {
          x: width * (0.2 + Math.random() * 0.65),
          y: height * (0.05 + Math.random() * 0.25),
          vx: -9.5,
          vy: 4.5,
          life: 1.0
        };
      }
      if (shootingStar) {
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        shootingStar.life -= 0.032 * dt;
        if (shootingStar.life <= 0) {
          shootingStar = null;
          nextShootingStarAt = now + 2600 + Math.random() * 2500;
        } else {
          ctx.strokeStyle = `rgba(254, 240, 138, ${shootingStar.life})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x + 36, shootingStar.y - 17);
          ctx.stroke();
        }
      }
    }

    // 2. Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.03 * dt;
      p.rot += p.rotSpd * dt;

      if (id === 'rain' || id === 'thunder') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > height) {
          p.y = -12;
          p.x = Math.random() * (width + 60);
        }
        ctx.strokeStyle = id === 'thunder' ? 'rgba(186, 230, 253, 0.55)' : 'rgba(125, 211, 252, 0.50)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 1.4, p.y + p.vy * 1.4);
        ctx.stroke();
      } else if (id === 'forsythia' || id === 'autumn') {
        p.x += (p.vx + Math.sin(p.phase) * 0.45) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * (width + 40);
        }
        if (p.x < -15) p.x = width + 10;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = id === 'forsythia'
          ? (p.hue > 0.5 ? '#fde047' : '#facc15')
          : (p.hue > 0.5 ? '#ef4444' : '#f97316');
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.75, p.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (id === 'snow') {
        p.x += (p.vx + Math.sin(p.phase) * 0.35) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 8) {
          p.y = -8;
          p.x = Math.random() * width;
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === 'rainbow' || id === 'starry') {
        const pulse = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase * 1.6));
        ctx.fillStyle = id === 'rainbow'
          ? `rgba(255, 255, 255, ${pulse * 0.75})`
          : `rgba(254, 240, 138, ${pulse * 0.85})`;
        const r = id === 'starry' ? 1.8 : 2.1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  setInterval(updateHudPill, 1000);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindStaticControls);
  } else {
    bindStaticControls();
  }

  window.CampusWeather = {
    WEATHERS,
    ORDER,
    RAIN_PUDDLE_SPOTS,
    PUDDLE_QUIZ_POOL,
    applyServerState,
    fetchInitial,
    get current() { return state.id; },
    get currentWeatherId() { return state.id; },
    getCurrent: () => ({ ...state, meta: getMeta() }),
    getMeta,
    formatRemaining,
    getExpMult: () => getEffectValue('expMult', 1),
    getGoldMult: () => getEffectValue('goldMult', 1),
    getAtkMult: () => getEffectValue('atkMult', 1),
    getDefMult: () => getEffectValue('defMult', 1),
    getCounterDmgMult: () => getEffectValue('counterDmgMult', 1),
    getSpeedMult: () => getEffectValue('speedMult', 1),
    getRegenMult: () => getEffectValue('regenMult', 1),
    getExtraMaterialChance: () => getEffectValue('extraMaterialChance', 0),
    getPotionDropChance: () => getEffectValue('potionDropChance', 0),
    isDiscountActive: () => (state.id === 'autumn'),
    getDiscountedPrice: (rawGold) => {
      const base = Number(rawGold) || 0;
      if (base <= 0) return 0;
      return state.id === 'autumn' ? Math.max(1, Math.round(base * 0.9)) : base;
    },
    getActiveUnclaimedPuddles,
    getRemainingPuddleCount,
    markPuddleClaimed,
    openWeatherModal,
    renderTeacherControls,
    setWeatherFromTeacher,
    renderOutdoorOverlay
  };
})();
