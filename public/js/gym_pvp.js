/**
 * ⚔️ 체육관 2층 투기장 (Open-World Real-Time Sword PVP Arena)
 * - 기본 닫힘 (교사가 NPC 심판관 메뉴로 열어야 학생 입장 가능 · 교사는 항상 입장 가능)
 * - Space: 4방향 실시간 칼질 (0.42초 쿨타임 · 자유 장비 ATK/DEF 반영)
 * - Shift / E: 가드(최대 0.5초, 쿨타임 2.6초) & 저스트 가드(시작 0.1초 이내 피격 시 피해 0, 상대 0.7초 경직, 다음 칼질 1.3배 치명타)
 * - 히트스톱(0.045초) + 미세 화면 흔들림 + 스파크 + 초소형 쿨타임 바
 * - HP 0 도달 시 KO! 연출 + [안전 구역으로 복귀] 버튼
 */
(function () {
  const SWING_CD_MS = 900;
  const GUARD_MAX_MS = 500;
  const GUARD_CD_MS = 3000;
  const PARRY_WIN_MS = 100;
  const PARRY_STUN_MS = 700;
  const PARRY_CRIT_MULT = 1.3;
  const GUARD_DMG_MULT = 0.30;
  const CRATE_TURN_MS = 10000;
  const CRATE_INTERVAL_MS = 20000;

  // PVP 결투 링 (타일 좌표 · 하단 경기장)
  const RING = { minX: 9, maxX: 35, minY: 8, maxY: 22 };
  const SAFE_SPAWN = { x: 22 * 32, y: 4.8 * 32 };

  const GymPvpArena = {
    isOpen: false,
    botEnabled: false,
    applicants: [],
    fighters: [],
    matchActive: false,
    roundSec: 60,
    matchEndAt: 0,
    countdownEndAt: 0,
    nextCrateAt: 0,
    _clockOffsetMs: 0,
    _lastRefUiRefreshAt: 0,
    soloMatchActive: false,
    soloMatchEndAt: 0,
    hallOfFame: [],
    cheerBubbles: {},
    lastCheerAt: 0,
    _lastCountdownSpoken: null,
    engine: null,
    app: null,
    _initialized: false,

    // Local fighter state
    hp: 300,
    maxHp: 300,
    swingFx: 0,
    swingCdUntil: 0,
    guarding: false,
    guardStartAt: 0,
    guardCdUntil: 0,
    parryCritReady: false,
    stunUntil: 0,
    hitFx: 0,
    koState: false,
    vx: 0,
    vy: 0,

    // Visual effects
    hitstopUntil: 0,
    shakeMag: 0,
    sparks: [],
    floats: [],
    shockwaves: [],
    lastSwingCrit: false,
    _touchSynced: false,
    remoteStates: {},

    // 🎁 Golden Supply Crates & Buffs
    crates: [],
    crateQuiz: null,
    atkBuffUntil: 0,
    hasteBuffUntil: 0,
    shieldCharges: 0,
    remoteBuffs: {},
    soloCrateNextAt: 0,
    _soloCrateTurnTimer: null,
    _crateTouchLockUntil: 0,

    // Optional solo sparring bot (teacher test용)
    bot: {
      x: 31 * 32,
      y: 14 * 32,
      dir: 'left',
      hp: 160,
      maxHp: 160,
      atk: 58,
      def: 42,
      hitFx: 0,
      swingFx: 0,
      vx: 0,
      vy: 0,
      telegraphUntil: 0,
      nextAtkAt: 0,
      stunUntil: 0,
      name: '🤖 훈련용 허수아비 봇'
    },

    isActiveIn2F(engine) {
      const e = engine || this.engine;
      return !!(e && e.player && e.player.room === 'room_gym_2f');
    },

    isInRing(px, py) {
      return px >= RING.minX * 32 && px <= RING.maxX * 32 && py >= RING.minY * 32 && py <= RING.maxY * 32;
    },

    isLocalApprovedFighter() {
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      if (!myId) return false;
      return this.fighters.some(f => f && f.socketId === myId);
    },

    getSyncedNow() {
      return Date.now() + (this._clockOffsetMs || 0);
    },

    _syncServerClock(serverNow) {
      const sn = Number(serverNow);
      if (Number.isFinite(sn) && sn > 0) {
        this._clockOffsetMs = sn - Date.now();
      }
    },

    isInCountdown() {
      const now = this.soloMatchActive ? Date.now() : this.getSyncedNow();
      return now < this.countdownEndAt;
    },

    isCombatKeyLocked() {
      return this.isActiveIn2F() && (this.canFightNow() || this.isInCountdown());
    },

    isLockedInsideRing() {
      if (!this.isActiveIn2F() || this.koState) return false;
      return !!(this.soloMatchActive || (this.matchActive && this.isLocalApprovedFighter()));
    },

    canFightNow() {
      if (this.isInCountdown()) return false;
      const isTeacher = !!(this.app && this.app.playerData && this.app.playerData.isTeacher);
      if (isTeacher && (this.soloMatchActive || this.botEnabled)) return true;
      return this.matchActive && this.isLocalApprovedFighter();
    },

    onMatchBegin(data) {
      if (!data) return;
      this._syncServerClock(data.serverNow);
      this.botEnabled = false;
      this.soloMatchActive = false;
      this._resetCrateAndBuffState();
      if (Array.isArray(data.fighters)) this.fighters = data.fighters;
      const nowSynced = this.getSyncedNow();
      this.countdownEndAt = Number(data.countdownEndAt) || (nowSynced + 3000);
      this.matchEndAt = Number(data.matchEndAt) || (this.countdownEndAt + 60000);
      this.nextCrateAt = Number.isFinite(Number(data.nextCrateAt)) ? Number(data.nextCrateAt) : (this.countdownEndAt + CRATE_INTERVAL_MS);
      this.matchActive = true;
      this.koState = false;
      this._lastCountdownSpoken = null;
      const ov = document.getElementById('pvp-ko-overlay');
      if (ov) ov.classList.add('hidden');
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const me = this.fighters.find(f => f.socketId === myId);
      if (me && this.engine && this.engine.player) {
        this.engine.player.x = me.corner === 'red' ? 31 * 32 : 13 * 32;
        this.engine.player.y = 14 * 32;
        this.syncMaxHpFromStats();
        this.hp = this.maxHp;
      }
      this.updateRefereeModalUI();
    },

    onHpUpdate(data) {
      if (data && Array.isArray(data.fighters)) {
        this.fighters = data.fighters;
      }
    },

    onMatchEnd(data) {
      this.matchActive = false;
      this.countdownEndAt = 0;
      this.nextCrateAt = 0;
      this._lastCountdownSpoken = null;
      this._resetCrateAndBuffState();
      this.playSfx('ko_bell');
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const isWin = !!(data && data.winnerId && myId && data.winnerId === myId);
      const isDraw = !(data && data.winnerId);
      const reason = (data && data.reason) || 'KO';
      const ov = document.getElementById('pvp-ko-overlay');
      const sub = document.getElementById('pvp-ko-sub');
      if (sub) {
        if (isDraw) {
          sub.textContent = '⏱️ TIME UP! 무승부!';
        } else if (this.isLocalApprovedFighter()) {
          sub.textContent = isWin ? `🏆 승리! (${reason})` : `💀 패배! (${reason})`;
        } else {
          sub.textContent = data && data.winnerName ? `🏆 승자: ${data.winnerName} (${reason})` : '경기 종료';
        }
      }
      if (ov) ov.classList.remove('hidden');
      this.koState = true;
    },

    playSfx(kind) {
      const am = window.AudioManager;
      if (!am || am.muted) return;
      try {
        am.init();
        const ctx = am.ctx;
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const now = ctx.currentTime;

        const playNoise = (dur, freqStart, freqEnd, q, gainVal, delay = 0) => {
          const bufLen = Math.max(1, Math.floor(ctx.sampleRate * dur));
          const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(q, now + delay);
          filter.frequency.setValueAtTime(freqStart, now + delay);
          filter.frequency.exponentialRampToValueAtTime(Math.max(60, freqEnd), now + delay + dur);
          const g = ctx.createGain();
          g.gain.setValueAtTime(gainVal, now + delay);
          g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
          src.connect(filter);
          filter.connect(g);
          g.connect(ctx.destination);
          src.start(now + delay);
          src.stop(now + delay + dur);
        };

        const playBell = (delay, dur, vol) => {
          const partials = [
            { f: 880, a: 1.0 },
            { f: 1318.5, a: 0.55 },
            { f: 2110, a: 0.35 },
            { f: 2637, a: 0.2 }
          ];
          for (const p of partials) {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(p.f, now + delay);
            g.gain.setValueAtTime(0.001, now + delay);
            g.gain.linearRampToValueAtTime(vol * p.a, now + delay + 0.006);
            g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + dur + 0.02);
          }
        };

        if (kind === 'swing') {
          playNoise(0.11, 1900, 420, 2.2, 0.16);
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(420, now);
          osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
          g.gain.setValueAtTime(0.08, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (kind === 'hit' || kind === 'crit') {
          const isCrit = kind === 'crit';
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = isCrit ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(isCrit ? 220 : 170, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
          g.gain.setValueAtTime(isCrit ? 0.18 : 0.14, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
          playNoise(0.06, isCrit ? 2400 : 1100, 320, 1.5, isCrit ? 0.16 : 0.1);
        } else if (kind === 'guard') {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(280, now);
          osc.frequency.exponentialRampToValueAtTime(175, now + 0.08);
          g.gain.setValueAtTime(0.14, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (kind === 'parry') {
          playNoise(0.04, 4800, 2200, 4.0, 0.14);
          [1950, 2780, 3920].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = i === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, now);
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(i === 0 ? 0.16 : 0.09, now + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.4);
          });
        } else if (kind === 'countdown_tick') {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(660, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(0.14, now + 0.008);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        } else if (kind === 'fight_bell') {
          playBell(0, 0.6, 0.14);
          playBell(0.14, 0.6, 0.14);
        } else if (kind === 'ko_bell') {
          playBell(0, 0.72, 0.15);
          playBell(0.14, 0.72, 0.15);
          playBell(0.28, 0.75, 0.16);
        }
      } catch (e) {}
    },

    sendCheer(emoji) {
      if (!this.isActiveIn2F()) return;
      const now = Date.now();
      if (now - this.lastCheerAt < 1500) return;
      this.lastCheerAt = now;
      this.cheerBubbles['local'] = { emoji, until: now + 2000 };
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_cheer', { emoji });
      }
    },

    onCheer(data) {
      if (!data || !data.senderId || !data.emoji) return;
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const key = (myId && data.senderId === myId) ? 'local' : data.senderId;
      this.cheerBubbles[key] = { emoji: data.emoji, until: Date.now() + 2000 };
    },

    hideShowdownOverlays() {
      ['pvp-vs-hud', 'pvp-cheer-bar', 'pvp-countdown-overlay', 'pvp-timer-hud', 'pvp-ko-overlay', 'pvp-zone-badge', 'pvp-mini-cd-bar'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
    },

    resetOnDisconnect() {
      this.koState = false;
      this.matchActive = false;
      this.soloMatchActive = false;
      this.countdownEndAt = 0;
      this._lastCountdownSpoken = null;
      if (this.guarding) this.endGuard();
      if (typeof this._resetCrateAndBuffState === 'function') this._resetCrateAndBuffState();
      this.hideShowdownOverlays();
      this.syncTouchButtons(false, Date.now());
    },

    onForceExit() {
      const isTeacher = !!(this.app && this.app.playerData && this.app.playerData.isTeacher);
      if (isTeacher || !this.isActiveIn2F()) return;
      this.resetOnDisconnect();
      this.engine.warpToRoom('room_gym', '🏀 체육관 실내 농구장', 3 * 32, 13 * 32);
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast('🔒 선생님이 쇼다운을 닫아 1층 체육관으로 이동했습니다.', 'info');
      }
    },

    enterRingCorner(corner) {
      if (!this.engine || !this.engine.player) return;
      if (this.engine.player.room !== 'room_gym_2f') {
        this.engine.warpToRoom('room_gym_2f', '⚔️ 체육관 2층 쇼다운', corner === 'red' ? 31 * 32 : 13 * 32, 14 * 32);
      } else {
        this.engine.player.x = corner === 'red' ? 31 * 32 : 13 * 32;
        this.engine.player.y = 14 * 32;
      }
      this.syncMaxHpFromStats();
      this.hp = this.maxHp;
      this.koState = false;
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast('🥊 선생님 승인으로 쇼다운 링에 입장했습니다! 시작 신호를 기다리세요!', 'success');
      }
    },

    init(engine, app) {
      this.engine = engine;
      this.app = app;
      this.syncMaxHpFromStats();
      if (this._initialized) return;
      this._initialized = true;

      window.addEventListener('keydown', (e) => {
        if (!this.isActiveIn2F()) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea') return;
        const k = e.key.toLowerCase();
        if (e.repeat && (k === 'e' || e.key === 'Shift')) return;

        if (e.key === ' ') {
          // 링 안에서 NPC/계단 상호작용 대상이 없을 때만 칼질
          if (this.isInRing(this.engine.player.x, this.engine.player.y) && !this.engine.activeInteractable) {
            e.preventDefault();
            this.swingSword();
          }
        } else if (k === 'e' || e.key === 'Shift') {
          if (this.isInRing(this.engine.player.x, this.engine.player.y)) {
            this.startGuard();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        const k = e.key.toLowerCase();
        if (k === 'e' || e.key === 'Shift') {
          this.endGuard();
        }
      });

      const slotAtk = document.getElementById('pvp-slot-atk');
      if (slotAtk) {
        slotAtk.addEventListener('click', () => this.swingSword());
      }
      const slotGuard = document.getElementById('pvp-slot-guard');
      if (slotGuard) {
        slotGuard.addEventListener('mousedown', () => this.startGuard());
        slotGuard.addEventListener('mouseup', () => this.endGuard());
        slotGuard.addEventListener('mouseleave', () => this.endGuard());
        slotGuard.addEventListener('touchstart', (e) => { e.preventDefault(); this.startGuard(); });
        slotGuard.addEventListener('touchend', () => this.endGuard());
      }
      const retBtn = document.getElementById('pvp-ko-return-btn');
      if (retBtn) {
        retBtn.addEventListener('click', () => this.returnToSafeZone());
      }

      // 모바일·태블릿 대형 터치 버튼(A/B) 쇼다운 전투 연동 (캡처 단계 가로채기)
      const isRingCombat = () => {
        if (!this.isActiveIn2F() || this.koState || !this.canFightNow()) return false;
        const p = this.engine && this.engine.player;
        return !!(p && this.isInRing(p.x, p.y));
      };
      ['btn-action-a', 'btn-mobile-a'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const onAtk = (e) => {
          if (!isRingCombat()) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          this.swingSword();
        };
        el.addEventListener('pointerdown', onAtk, true);
        el.addEventListener('click', (e) => {
          if (!isRingCombat()) return;
          e.preventDefault();
          e.stopImmediatePropagation();
        }, true);
      });
      ['btn-action-b', 'btn-mobile-b'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const onGuardDown = (e) => {
          if (!isRingCombat()) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          this.startGuard();
        };
        const onGuardUp = () => {
          if (this.guarding) this.endGuard();
        };
        el.addEventListener('pointerdown', onGuardDown, true);
        el.addEventListener('pointerup', onGuardUp, true);
        el.addEventListener('pointercancel', onGuardUp, true);
        el.addEventListener('mouseleave', onGuardUp, true);
        el.addEventListener('click', (e) => {
          if (!isRingCombat()) return;
          e.preventDefault();
          e.stopImmediatePropagation();
        }, true);
      });
    },

    syncMaxHpFromStats() {
      const pd = this.app && this.app.playerData;
      const realMax = pd ? Math.max(100, Math.min(360, Number(pd.maxHp) || 140)) : 140;
      const changed = (this.maxHp !== realMax);
      this.maxHp = realMax;
      if (changed || this.hp > this.maxHp || this.hp <= 0) {
        this.hp = this.maxHp;
      }
    },

    getMyAtk() {
      const pd = this.app && this.app.playerData;
      const base = pd ? Math.max(10, Math.min(160, Number(pd.atk) || 35)) : 35;
      return Date.now() < this.atkBuffUntil ? Math.round(base * 1.25) : base;
    },

    getMyDef() {
      const pd = this.app && this.app.playerData;
      return pd ? Math.max(0, Math.min(120, Number(pd.def) || 10)) : 10;
    },

    getSpeedMultiplier() {
      if (!this.isActiveIn2F()) return 1.0;
      const p = this.engine && this.engine.player;
      if (this.crateQuiz && p && this.isInRing(p.x, p.y)) return 0;
      return Date.now() < this.hasteBuffUntil ? 1.25 : 1.0;
    },

    _resetCrateAndBuffState() {
      this.crates = [];
      this.crateQuiz = null;
      this.atkBuffUntil = 0;
      this.hasteBuffUntil = 0;
      this.shieldCharges = 0;
      this.remoteBuffs = {};
      this.soloCrateNextAt = 0;
      if (this._soloCrateTurnTimer) {
        clearTimeout(this._soloCrateTurnTimer);
        this._soloCrateTurnTimer = null;
      }
      const cqOv = document.getElementById('pvp-crate-quiz-overlay');
      if (cqOv) cqOv.classList.add('hidden');
    },

    onCratesSync(data) {
      this.crates = (data && Array.isArray(data.crates)) ? data.crates : [];
    },

    onCrateQuiz(data) {
      if (!data) return;
      if (!data.isSolo) this._syncServerClock(data.serverNow);
      const turnMs = Number(data.turnMs) || CRATE_TURN_MS;
      const nowRef = data.isSolo ? Date.now() : this.getSyncedNow();
      this.guarding = false;
      this.crateQuiz = {
        priorityId: data.priorityId,
        priorityName: data.priorityName || '참가자',
        otherId: data.otherId || null,
        otherName: data.otherName || '',
        deadlineAt: Number(data.deadlineAt) || (nowRef + turnMs),
        turnMs,
        question: data.question || '',
        options: Array.isArray(data.options) ? data.options : [],
        stolen: false,
        answered: false,
        isSolo: !!data.isSolo,
        answer: data.answer || null,
        pausedAt: Number(data.pausedAt) || nowRef
      };
      this.playSfx('countdown_tick');
      this._renderCrateQuizOverlay();
    },

    onCrateSteal(data) {
      if (!data) return;
      if (!this.crateQuiz) {
        this.onCrateQuiz(data);
        return;
      }
      if (!this.crateQuiz.isSolo) this._syncServerClock(data.serverNow);
      const turnMs = Number(data.turnMs) || this.crateQuiz.turnMs || CRATE_TURN_MS;
      const nowRef = this.crateQuiz.isSolo ? Date.now() : this.getSyncedNow();
      this.crateQuiz.priorityId = data.priorityId;
      this.crateQuiz.priorityName = data.priorityName || '상대';
      this.crateQuiz.deadlineAt = Number(data.deadlineAt) || (nowRef + turnMs);
      this.crateQuiz.turnMs = turnMs;
      if (Number(data.pausedAt) > 0) this.crateQuiz.pausedAt = Number(data.pausedAt);
      this.crateQuiz.stolen = true;
      this.crateQuiz.answered = false;
      this.playSfx('parry');
      this._renderCrateQuizOverlay(data.reason || '오답');
    },

    onCrateResolved(data) {
      if (data && !this.soloMatchActive) this._syncServerClock(data.serverNow);
      if (this._soloCrateTurnTimer) {
        clearTimeout(this._soloCrateTurnTimer);
        this._soloCrateTurnTimer = null;
      }
      this.crateQuiz = null;
      const cqOv = document.getElementById('pvp-crate-quiz-overlay');
      if (cqOv) cqOv.classList.add('hidden');
      if (data && Number(data.matchEndAt) > 0) {
        if (this.soloMatchActive) this.soloMatchEndAt = Number(data.matchEndAt);
        else this.matchEndAt = Number(data.matchEndAt);
      }
      if (data && Number.isFinite(Number(data.nextCrateAt))) {
        if (this.soloMatchActive) this.soloCrateNextAt = Number(data.nextCrateAt);
        else this.nextCrateAt = Number(data.nextCrateAt);
      }
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const buffLabels = {
        heal: '💖 체력 30% 즉시 회복!',
        atk: '🔥 8초간 공격력 +25%!',
        haste: '⚡ 8초간 이속·공속 UP!',
        shield: '🛡️ 1회 무적 보호막!'
      };
      if (data && data.winnerId && data.buff) {
        const isMe = (data.winnerId === 'local') || (myId && data.winnerId === myId);
        const now = Date.now();
        if (isMe) {
          this.playSfx('fight_bell');
          const p = this.engine && this.engine.player;
          if (data.buff === 'heal') {
            const healAmt = Math.max(15, Math.round(this.maxHp * 0.3));
            this.hp = Math.min(this.maxHp, this.hp + healAmt);
            if (p) {
              this.addSparks(p.x, p.y, '#4ade80', 14);
              this.addFloat(`💖 +${healAmt} HP!`, p.x, p.y - 44, '#4ade80', true);
            }
          } else if (data.buff === 'atk') {
            this.atkBuffUntil = now + 8000;
            if (p) {
              this.addSparks(p.x, p.y, '#f87171', 14);
              this.addFloat('🔥 ATK +25%!', p.x, p.y - 44, '#f87171', true);
            }
          } else if (data.buff === 'haste') {
            this.hasteBuffUntil = now + 8000;
            if (p) {
              this.addSparks(p.x, p.y, '#38bdf8', 14);
              this.addFloat('⚡ HASTE!', p.x, p.y - 44, '#38bdf8', true);
            }
          } else if (data.buff === 'shield') {
            this.shieldCharges = 1;
            if (p) {
              this.addSparks(p.x, p.y, '#facc15', 14);
              this.addFloat('🛡️ 1회 보호막!', p.x, p.y - 44, '#facc15', true);
            }
          }
        } else {
          if (!this.remoteBuffs[data.winnerId]) {
            this.remoteBuffs[data.winnerId] = { atkUntil: 0, hasteUntil: 0, shield: 0 };
          }
          const rb = this.remoteBuffs[data.winnerId];
          if (data.buff === 'atk') rb.atkUntil = now + 8000;
          else if (data.buff === 'haste') rb.hasteUntil = now + 8000;
          else if (data.buff === 'shield') rb.shield = 1;
          else if (data.buff === 'heal' && data.winnerId === 'bot') {
            this.bot.hp = Math.min(this.bot.maxHp, this.bot.hp + Math.round(this.bot.maxHp * 0.3));
          }
        }
        if (this.app && typeof this.app.showToast === 'function') {
          this.app.showToast(`🎁 ${data.winnerName || '참가자'} 보급 획득! ${buffLabels[data.buff] || ''}`, 'success');
        }
      } else if (this.app && typeof this.app.showToast === 'function') {
        const ans = data && data.correctAnswer ? ` (정답: ${data.correctAnswer})` : '';
        this.app.showToast(`🎁 보급 상자 소멸!${ans}`, 'info');
      }
    },

    _renderCrateQuizOverlay(failReason = '') {
      const cq = this.crateQuiz;
      const ov = document.getElementById('pvp-crate-quiz-overlay');
      if (!ov || !cq) return;
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const isMyTurn = cq.isSolo ? (cq.priorityId === 'local') : !!(myId && cq.priorityId === myId);
      const isSpectator = !cq.isSolo && !this.isLocalApprovedFighter();

      const badgeEl = document.getElementById('pvp-cq-badge');
      const statusEl = document.getElementById('pvp-cq-status');
      const qEl = document.getElementById('pvp-cq-question');
      const optsEl = document.getElementById('pvp-cq-options');

      if (badgeEl) {
        badgeEl.textContent = cq.stolen ? '🔄 황금 보급 상자 · 찬스 전환!' : '🎁 황금 보급 상자 · 우선권 퀴즈!';
      }
      if (statusEl) {
        statusEl.className = 'pvp-cq-status' + (cq.stolen ? ' steal' : (!isMyTurn ? ' wait' : ''));
        if (isMyTurn) {
          statusEl.textContent = cq.stolen
            ? `🔄 상대 ${failReason}! 역전 찬스 — 10초 안에 정답을 고르세요!`
            : '⚡ 우선권 획득! 10초 안에 정답을 고르세요!';
        } else if (isSpectator) {
          statusEl.textContent = `👀 관전 중: ${cq.priorityName}님이 보급 퀴즈를 푸는 중...`;
        } else {
          statusEl.textContent = cq.stolen
            ? `⏳ ${cq.priorityName}님에게 찬스가 넘어갔습니다...`
            : `⏳ ${cq.priorityName}님 우선 풀이 중... 틀리면 나에게 찬스!`;
        }
      }
      if (qEl) {
        if (window.QuizSystem && typeof window.QuizSystem.formatQuizQuestionHTML === 'function') {
          qEl.innerHTML = window.QuizSystem.formatQuizQuestionHTML(cq.question);
        } else {
          qEl.textContent = cq.question;
        }
      }
      if (optsEl) {
        optsEl.innerHTML = '';
        (cq.options || []).forEach((opt, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'pvp-cq-opt';
          btn.disabled = !isMyTurn || cq.answered;
          btn.textContent = `${idx + 1}. ${opt}`;
          btn.addEventListener('click', () => this.submitCrateAnswer(opt));
          optsEl.appendChild(btn);
        });
      }
      ov.classList.remove('hidden');
      this._updateCrateQuizBar(cq.isSolo ? Date.now() : this.getSyncedNow());
    },

    _updateCrateQuizBar(now) {
      const cq = this.crateQuiz;
      if (!cq) return;
      const turnMs = Number(cq.turnMs) || CRATE_TURN_MS;
      const rem = Math.max(0, cq.deadlineAt - now);
      const timerEl = document.getElementById('pvp-cq-timer');
      const fillEl = document.getElementById('pvp-cq-bar-fill');
      if (timerEl) timerEl.textContent = `${(rem / 1000).toFixed(1)}s`;
      if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, (rem / turnMs) * 100))}%`;
    },

    submitCrateAnswer(opt) {
      const cq = this.crateQuiz;
      if (!cq || cq.answered) return;
      const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
      const isMyTurn = cq.isSolo ? (cq.priorityId === 'local') : !!(myId && cq.priorityId === myId);
      if (!isMyTurn) return;
      cq.answered = true;
      const optsEl = document.getElementById('pvp-cq-options');
      if (optsEl) optsEl.querySelectorAll('button').forEach(b => { b.disabled = true; });

      if (cq.isSolo) {
        if (this._soloCrateTurnTimer) {
          clearTimeout(this._soloCrateTurnTimer);
          this._soloCrateTurnTimer = null;
        }
        const ok = String(opt).trim() === String(cq.answer || '').trim();
        const pauseMs = Math.max(0, Date.now() - (cq.pausedAt || Date.now()));
        if (ok) {
          const buffs = ['heal', 'atk', 'haste', 'shield'];
          const buff = buffs[Math.floor(Math.random() * buffs.length)];
          this.onCrateResolved({
            winnerId: 'local',
            winnerName: (this.app && this.app.playerData && this.app.playerData.name) || '선생님',
            buff,
            correctAnswer: cq.answer,
            matchEndAt: this.soloMatchEndAt + pauseMs,
            nextCrateAt: this.soloCrateNextAt > 0 ? this.soloCrateNextAt + pauseMs : 0
          });
        } else {
          this._triggerSoloBotSteal('오답');
        }
        return;
      }

      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_crate_answer', { answer: opt });
      }
    },

    _spawnSoloCrate(now) {
      if (this.crates.length >= 2 || this.crateQuiz) return;
      let x = 22 * 32, y = 15 * 32;
      for (let tries = 0; tries < 14; tries++) {
        const tx = 11 + Math.floor(Math.random() * 23);
        const ty = 10 + Math.floor(Math.random() * 11);
        const cx = tx * 32 + 16, cy = ty * 32 + 16;
        if (!this.crates.some(c => Math.hypot(c.x - cx, c.y - cy) < 128)) { x = cx; y = cy; break; }
      }
      this.crates.push({ id: `solo_crate_${now}`, x, y, spawnedAt: now });
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast('🎁 황금 보급 상자가 링에 나타났습니다! 터치해서 퀴즈를 풀어보세요!', 'info');
      }
    },

    _startSoloCrateQuiz(crateId) {
      const idx = this.crates.findIndex(c => c.id === crateId);
      if (idx < 0) return;
      this.crates.splice(idx, 1);
      const qBank = (window.QuizSystem && Array.isArray(window.QuizSystem.questions)) ? window.QuizSystem.questions : [];
      const pool = qBank.filter(q => q && q.question && Array.isArray(q.options) && q.options.length === 4 && q.answer && !q.isListening);
      const picked = pool.length > 0
        ? pool[Math.floor(Math.random() * pool.length)]
        : { question: 'She ___ English every morning.', options: ['study', 'studies', 'studying', 'studied'], answer: 'studies' };
      const now = Date.now();
      this.onCrateQuiz({
        priorityId: 'local',
        priorityName: (this.app && this.app.playerData && this.app.playerData.name) || '선생님',
        otherId: 'bot',
        otherName: '훈련용 봇',
        deadlineAt: now + CRATE_TURN_MS,
        turnMs: CRATE_TURN_MS,
        question: picked.question,
        options: picked.options,
        answer: picked.answer,
        isSolo: true,
        pausedAt: now
      });
      this._soloCrateTurnTimer = setTimeout(() => {
        this._triggerSoloBotSteal('시간 초과');
      }, CRATE_TURN_MS);
    },

    _triggerSoloBotSteal(reason) {
      const cq = this.crateQuiz;
      if (!cq || !cq.isSolo) return;
      this.onCrateSteal({
        priorityId: 'bot',
        priorityName: '훈련용 봇',
        deadlineAt: Date.now() + 2000,
        reason,
        question: cq.question,
        options: cq.options
      });
      this._soloCrateTurnTimer = setTimeout(() => {
        const cur = this.crateQuiz;
        if (!cur) return;
        const pauseMs = Math.max(0, Date.now() - (cur.pausedAt || Date.now()));
        const botWins = Math.random() < 0.5;
        if (botWins) {
          const buffs = ['heal', 'atk', 'haste', 'shield'];
          this.onCrateResolved({
            winnerId: 'bot',
            winnerName: '훈련용 봇',
            buff: buffs[Math.floor(Math.random() * buffs.length)],
            correctAnswer: cur.answer,
            matchEndAt: this.soloMatchEndAt + pauseMs,
            nextCrateAt: this.soloCrateNextAt > 0 ? this.soloCrateNextAt + pauseMs : 0
          });
        } else {
          this.onCrateResolved({
            winnerId: null,
            winnerName: '',
            buff: null,
            correctAnswer: cur.answer,
            matchEndAt: this.soloMatchEndAt + pauseMs,
            nextCrateAt: this.soloCrateNextAt > 0 ? this.soloCrateNextAt + pauseMs : 0
          });
        }
      }, 1800);
    },

    computePvpDamage(attackerAtk, defenderDef, isCrit = false) {
      const effAtk = Math.max(10, Math.min(200, Number(attackerAtk) || 35));
      const effDef = Math.max(0, Math.min(120, Number(defenderDef) || 10));
      let dmg = Math.max(10, Math.round(effAtk - effDef));
      if (isCrit) dmg = Math.round(dmg * PARRY_CRIT_MULT);
      return dmg;
    },

    setGateOpen(isOpen) {
      this.isOpen = !!isOpen;
      this.updateRefereeModalUI();
    },

    syncStateFromServer(data) {
      if (!data || typeof data !== 'object') return;
      this._syncServerClock(data.serverNow);
      if (typeof data.isOpen === 'boolean') this.isOpen = data.isOpen;
      if (Array.isArray(data.applicants)) this.applicants = data.applicants;
      if (Array.isArray(data.fighters)) this.fighters = data.fighters;
      if (typeof data.matchActive === 'boolean') {
        this.matchActive = data.matchActive;
        if (!data.matchActive && !this.soloMatchActive) {
          this.countdownEndAt = 0;
          this.nextCrateAt = 0;
          if (typeof this._resetCrateAndBuffState === 'function') this._resetCrateAndBuffState();
        }
      }
      if (Number(data.roundSec) > 0) this.roundSec = Number(data.roundSec);
      if (Number.isFinite(Number(data.countdownEndAt))) this.countdownEndAt = Number(data.countdownEndAt);
      if (Number.isFinite(Number(data.matchEndAt))) this.matchEndAt = Number(data.matchEndAt);
      if (Number.isFinite(Number(data.nextCrateAt))) this.nextCrateAt = Number(data.nextCrateAt);
      if (Array.isArray(data.hallOfFame)) this.hallOfFame = data.hallOfFame;
      this.updateRefereeModalUI();
    },

    addFloat(txt, x, y, color = '#fde047', big = false) {
      this.floats.push({ txt, x, y, color, a: 1, big });
    },

    addSparks(x, y, color = '#fde047', n = 10) {
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 / n) * i + Math.random() * 0.4;
        const sp = 2.4 + Math.random() * 3.4;
        this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, life: 16 });
      }
    },

    addShockwave(x, y, color = '#fde047', maxR = 76) {
      this.shockwaves.push({ x, y, r: 10, maxR, a: 1, color });
    },

    emitPvpAction(payload) {
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('pvp_action', payload);
      }
    },

    startGuard() {
      if (!this.isActiveIn2F() || this.koState || !this.canFightNow() || this.crateQuiz) return;
      const now = Date.now();
      if (this.guarding || now < this.guardCdUntil || now < this.stunUntil) return;
      this.guarding = true;
      this.guardStartAt = now;
      this.emitPvpAction({ type: 'guard', active: true });
    },

    endGuard() {
      if (!this.guarding) return;
      this.guarding = false;
      this.guardCdUntil = Date.now() + GUARD_CD_MS;
      this.emitPvpAction({ type: 'guard', active: false });
    },

    swingSword() {
      if (!this.isActiveIn2F() || this.koState || !this.canFightNow() || this.crateQuiz) return;
      const p = this.engine.player;
      if (!this.isInRing(p.x, p.y)) return;
      const now = Date.now();
      if (now < this.swingCdUntil || this.guarding || now < this.stunUntil) return;

      const curSwingCd = now < this.hasteBuffUntil ? 600 : SWING_CD_MS;
      this.swingCdUntil = now + curSwingCd;
      this.swingFx = 13;
      const isCrit = this.parryCritReady;
      this.lastSwingCrit = isCrit;
      if (isCrit) this.parryCritReady = false;

      // 공격 시 미세 전진 스텝 (+12px, 링 경계 내부 유지)
      const stepX = p.direction === 'right' ? 12 : (p.direction === 'left' ? -12 : 0);
      const stepY = p.direction === 'down' ? 12 : (p.direction === 'up' ? -12 : 0);
      p.x = Math.max(RING.minX * 32 + 18, Math.min(RING.maxX * 32 - 18, p.x + stepX));
      p.y = Math.max(RING.minY * 32 + 18, Math.min(RING.maxY * 32 - 18, p.y + stepY));

      this.playSfx('swing');

      const ox = p.direction === 'right' ? 30 : (p.direction === 'left' ? -30 : 0);
      const oy = p.direction === 'down' ? 30 : (p.direction === 'up' ? -30 : 0);
      const hitX = p.x + ox;
      const hitY = p.y + oy;
      const atk = this.getMyAtk();

      this.emitPvpAction({ type: 'swing', dir: p.direction, isCrit, atk, x: Math.round(p.x), y: Math.round(p.y) });

      // Check sparring bot hit
      if (this.botEnabled && this.isInRing(this.bot.x, this.bot.y)) {
        const d = Math.hypot(this.bot.x - hitX, this.bot.y - hitY);
        if (d < 78) {
          const botBuff = this.remoteBuffs && this.remoteBuffs['bot'];
          if (botBuff && botBuff.shield > 0) {
            botBuff.shield = 0;
            this.playSfx('guard');
            this.addSparks(this.bot.x, this.bot.y, '#facc15', 14);
            this.addFloat('🛡️ 봇 보호막!', this.bot.x, this.bot.y - 42, '#facc15', true);
            return;
          }
          const dmg = this.computePvpDamage(atk, this.bot.def, isCrit);
          if (isCrit) {
            this.playSfx('crit');
            this.hitstopUntil = now + 45;
            this.shakeMag = 7;
            this.addSparks(this.bot.x, this.bot.y, '#fde047', 14);
            this.addFloat(`CRIT! -${dmg}`, this.bot.x, this.bot.y - 42, '#fde047', true);
          } else {
            this.playSfx('hit');
            this.shakeMag = 2.5;
            this.addSparks(this.bot.x, this.bot.y, '#38bdf8', 7);
            this.addFloat(`-${dmg}`, this.bot.x, this.bot.y - 34, '#38bdf8', false);
          }
          this.bot.hp = Math.max(0, this.bot.hp - dmg);
          this.bot.hitFx = 10;
          const len = Math.max(1, Math.hypot(this.bot.x - p.x, this.bot.y - p.y));
          this.bot.vx = ((this.bot.x - p.x) / len) * (isCrit ? 14.5 : 9.5);
          this.bot.vy = ((this.bot.y - p.y) / len) * (isCrit ? 14.5 : 9.5);
          if (this.bot.hp <= 0) {
            this.triggerKo(true);
          }
        }
      }
    },

    handleRemoteAction(data) {
      if (!data || !data.senderId) return;
      const now = Date.now();
      if (!this.remoteStates[data.senderId]) {
        this.remoteStates[data.senderId] = { swingFx: 0, guarding: false, guardStartAt: 0, dir: 'down', stunUntil: 0, hitFx: 0 };
      }
      const st = this.remoteStates[data.senderId];
      if (data.type === 'guard') {
        st.guarding = !!data.active;
        if (st.guarding) st.guardStartAt = now;
      } else if (data.type === 'swing') {
        st.swingFx = 13;
        st.isCrit = !!data.isCrit;
        st.dir = data.dir || st.dir;
        if (!this.isActiveIn2F() || this.koState) return;
        const p = this.engine.player;
        if (!this.isInRing(p.x, p.y)) return;
        const ox = st.dir === 'right' ? 30 : (st.dir === 'left' ? -30 : 0);
        const oy = st.dir === 'down' ? 30 : (st.dir === 'up' ? -30 : 0);
        const dist = Math.hypot(p.x - ((data.x || 0) + ox), p.y - ((data.y || 0) + oy));
        if (dist < 78) {
          this.receiveHit(Number(data.atk) || 35, !!data.isCrit, data.x || p.x, data.y || p.y, data.senderId);
        }
      } else if (data.type === 'parried') {
        const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
        const op = this.engine && this.engine.otherPlayers && this.engine.otherPlayers[data.senderId];
        if (op) this.addShockwave(op.x, op.y, '#fde047', 82);
        if (data.attackerId === myId) {
          this.playSfx('parry');
          this.stunUntil = now + PARRY_STUN_MS;
          this.hitstopUntil = now + 45;
          this.shakeMag = 7;
          this.addFloat('💫 저스트 가드 당함!', this.engine.player.x, this.engine.player.y - 44, '#f87171', true);
        } else if (data.attackerId) {
          if (!this.remoteStates[data.attackerId]) {
            this.remoteStates[data.attackerId] = { swingFx: 0, guarding: false, guardStartAt: 0, dir: 'down', stunUntil: 0, hitFx: 0 };
          }
          this.remoteStates[data.attackerId].stunUntil = now + PARRY_STUN_MS;
        }
      }
    },

    receiveHit(attackerAtk, isCrit, ax, ay, attackerId = null) {
      if (this.crateQuiz) return;
      const now = Date.now();
      const p = this.engine.player;
      if (this.shieldCharges > 0) {
        this.shieldCharges = 0;
        this.playSfx('parry');
        this.hitstopUntil = now + 35;
        this.shakeMag = 4;
        this.addSparks(p.x, p.y, '#facc15', 14);
        this.addShockwave(p.x, p.y, '#facc15', 68);
        this.addFloat('🛡️ 보호막 방어!', p.x, p.y - 44, '#facc15', true);
        return;
      }
      const baseDmg = this.computePvpDamage(attackerAtk, this.getMyDef(), isCrit);

      if (this.guarding) {
        const heldMs = now - this.guardStartAt;
        if (heldMs <= PARRY_WIN_MS) {
          this.playSfx('parry');
          this.hitstopUntil = now + 45;
          this.shakeMag = 8;
          this.parryCritReady = true;
          this.guarding = false;
          this.guardCdUntil = now + Math.round(GUARD_CD_MS * 0.5);
          this.addSparks(p.x, p.y, '#fde047', 16);
          this.addShockwave(p.x, p.y, '#fde047', 84);
          this.addFloat('⚡ JUST GUARD!', p.x, p.y - 46, '#fde047', true);
          if (attackerId === 'bot') {
            this.bot.stunUntil = now + PARRY_STUN_MS;
          } else if (attackerId) {
            this.emitPvpAction({ type: 'parried', attackerId });
          }
          return;
        }
        const gDmg = Math.max(2, Math.round(baseDmg * GUARD_DMG_MULT));
        this.playSfx('guard');
        this.hp = Math.max(0, this.hp - gDmg);
        this.hitFx = 6;
        this.shakeMag = 2.5;
        const glen = Math.max(1, Math.hypot(p.x - ax, p.y - ay));
        this.vx = ((p.x - ax) / glen) * 4.0;
        this.vy = ((p.y - ay) / glen) * 4.0;
        this.addSparks(p.x, p.y, '#60a5fa', 6);
        this.addFloat(`🛡️ GUARD -${gDmg}`, p.x, p.y - 38, '#93c5fd', false);
      } else {
        this.playSfx(isCrit ? 'crit' : 'hit');
        this.hp = Math.max(0, this.hp - baseDmg);
        this.hitFx = 10;
        this.shakeMag = isCrit ? 8 : 4.5;
        const len = Math.max(1, Math.hypot(p.x - ax, p.y - ay));
        this.vx = ((p.x - ax) / len) * (isCrit ? 14.5 : 9.5);
        this.vy = ((p.y - ay) / len) * (isCrit ? 14.5 : 9.5);
        this.addSparks(p.x, p.y, isCrit ? '#fde047' : '#f87171', isCrit ? 12 : 6);
        this.addFloat(isCrit ? `CRIT! -${baseDmg}` : `-${baseDmg}`, p.x, p.y - 38, isCrit ? '#fde047' : '#f87171', isCrit);
      }

      if (this.hp <= 0) {
        this.triggerKo(false);
      }
      if (this.matchActive && this.isLocalApprovedFighter()) {
        const nm = window.networkManager;
        if (nm && nm.socket && nm.socket.connected) {
          nm.socket.emit('pvp_hp_sync', { hp: this.hp, maxHp: this.maxHp });
        }
      }
    },

    triggerKo(win) {
      this.koState = true;
      this.guarding = false;
      this.hitstopUntil = Date.now() + 60;
      this.shakeMag = 9;
      this.playSfx('ko_bell');
      const ov = document.getElementById('pvp-ko-overlay');
      const sub = document.getElementById('pvp-ko-sub');
      if (sub) sub.textContent = win ? '🏆 승리!' : '💀 패배!';
      if (ov) ov.classList.remove('hidden');
    },

    returnToSafeZone() {
      this.koState = false;
      this.soloMatchActive = false;
      this.soloMatchEndAt = 0;
      this.countdownEndAt = 0;
      this._lastCountdownSpoken = null;
      this._resetCrateAndBuffState();
      this.syncMaxHpFromStats();
      this.hp = this.maxHp;
      this.parryCritReady = false;
      this.guarding = false;
      this.stunUntil = 0;
      this.vx = 0;
      this.vy = 0;
      if (this.engine && this.engine.player && this.engine.player.room === 'room_gym_2f') {
        this.engine.player.x = SAFE_SPAWN.x;
        this.engine.player.y = SAFE_SPAWN.y;
      }
      this.bot.hp = this.bot.maxHp;
      this.bot.x = 31 * 32;
      this.bot.y = 14 * 32;
      this.bot.vx = 0;
      this.bot.vy = 0;
      this.bot.stunUntil = 0;
      this.bot.telegraphUntil = 0;
      const ov = document.getElementById('pvp-ko-overlay');
      if (ov) ov.classList.add('hidden');
    },

    resetLocalArena(teleportToSafe = true) {
      if (teleportToSafe) {
        this.returnToSafeZone();
      } else {
        this.hp = this.maxHp;
        this.bot.hp = this.bot.maxHp;
      }
    },

    update(engine, dtScale = 1) {
      const dt = Math.max(0.25, Math.min(2.5, Number(dtScale) || 1));
      const drag80 = Math.pow(0.8, dt);
      const drag90 = Math.pow(0.9, dt);
      const badge = document.getElementById('pvp-zone-badge');
      const bar = document.getElementById('pvp-mini-cd-bar');
      const active = this.isActiveIn2F(engine);

      if (!active) {
        this.hideShowdownOverlays();
        if (this.soloMatchActive || this.crateQuiz) {
          this.soloMatchActive = false;
          this.countdownEndAt = 0;
          if (typeof this._resetCrateAndBuffState === 'function') this._resetCrateAndBuffState();
        }
        if (this.guarding) this.endGuard();
        this.syncTouchButtons(false, Date.now());
        return;
      }

      const now = Date.now();
      const nowSynced = this.soloMatchActive ? now : this.getSyncedNow();
      const p = engine.player;
      const inRing = this.isInRing(p.x, p.y);
      if (badge) {
        badge.classList.remove('hidden');
        badge.classList.toggle('pvp', inRing);
        badge.textContent = inRing ? (this.canFightNow() ? '⚔️ 쇼다운 전투 중!' : '🥊 쇼다운 링 (대기 중)') : '🛡️ 관람석';
      }
      if (bar) {
        bar.classList.toggle('hidden', !(inRing && this.canFightNow()));
      }
      const cheerBar = document.getElementById('pvp-cheer-bar');
      if (cheerBar) {
        cheerBar.classList.toggle('hidden', inRing);
      }
      const timerHud = document.getElementById('pvp-timer-hud');
      const vsHud = document.getElementById('pvp-vs-hud');
      const cdOv = document.getElementById('pvp-countdown-overlay');

      // 3-2-1-FIGHT! Countdown
      if (cdOv) {
        if (nowSynced < this.countdownEndAt) {
          const left = Math.ceil((this.countdownEndAt - nowSynced) / 1000);
          cdOv.classList.remove('hidden');
          cdOv.textContent = left > 0 ? String(left) : 'FIGHT!';
          if (left > 0 && left <= 3 && this._lastCountdownSpoken !== left) {
            this._lastCountdownSpoken = left;
            this.playSfx('countdown_tick');
          }
        } else if (this.countdownEndAt > 0 && nowSynced - this.countdownEndAt < 650) {
          cdOv.classList.remove('hidden');
          cdOv.textContent = 'FIGHT!';
          if (this._lastCountdownSpoken !== 'FIGHT') {
            this._lastCountdownSpoken = 'FIGHT';
            this.playSfx('fight_bell');
          }
        } else {
          cdOv.classList.add('hidden');
        }
      }

      // Live VS Broadcast HUD (2-player or Teacher Solo Test)
      const activeEndAt = this.matchActive ? this.matchEndAt : (this.soloMatchActive ? this.soloMatchEndAt : 0);
      const effectiveNow = (this.crateQuiz && this.crateQuiz.pausedAt) ? this.crateQuiz.pausedAt : nowSynced;
      if (vsHud && (this.matchActive || this.soloMatchActive) && activeEndAt > 0) {
        vsHud.classList.remove('hidden');
        if (timerHud) timerHud.classList.add('hidden');
        const leftSec = effectiveNow < this.countdownEndAt
          ? Math.max(1, Math.round((activeEndAt - this.countdownEndAt) / 1000))
          : Math.max(0, Math.ceil((activeEndAt - effectiveNow) / 1000));
        const timeEl = document.getElementById('pvp-vs-time');
        if (timeEl) timeEl.textContent = String(leftSec);
        const crateNextEl = document.getElementById('pvp-vs-crate-next');
        if (crateNextEl) {
          const nextCrateTarget = this.soloMatchActive ? this.soloCrateNextAt : this.nextCrateAt;
          if (this.crateQuiz) {
            crateNextEl.textContent = '🎁 퀴즈';
          } else if (nextCrateTarget > 0 && nextCrateTarget < activeEndAt - 1000) {
            const cSec = Math.max(0, Math.ceil((nextCrateTarget - effectiveNow) / 1000));
            crateNextEl.textContent = `🎁 ${cSec}s`;
          } else {
            crateNextEl.textContent = '';
          }
        }

        const p1Name = document.getElementById('pvp-vs-p1-name');
        const p1Fill = document.getElementById('pvp-vs-p1-fill');
        const p2Name = document.getElementById('pvp-vs-p2-name');
        const p2Fill = document.getElementById('pvp-vs-p2-fill');

        let f1Pct = 1, f2Pct = 1;
        if (this.soloMatchActive) {
          if (p1Name) p1Name.textContent = `🔵 ${(this.app && this.app.playerData && this.app.playerData.name) || '선생님'}`;
          f1Pct = Math.max(0, this.hp / Math.max(1, this.maxHp));
          if (p2Name) p2Name.textContent = '🔴 훈련용 봇';
          f2Pct = Math.max(0, this.bot.hp / Math.max(1, this.bot.maxHp));
        } else {
          const b = this.fighters.find(f => f.corner === 'blue') || this.fighters[0];
          const r = this.fighters.find(f => f.corner === 'red') || this.fighters[1];
          if (b) {
            if (p1Name) p1Name.textContent = `🔵 ${b.name || '블루'}`;
            f1Pct = Math.max(0, (Number(b.hp) || 0) / Math.max(1, Number(b.maxHp) || 300));
          }
          if (r) {
            if (p2Name) p2Name.textContent = `🔴 ${r.name || '레드'}`;
            f2Pct = Math.max(0, (Number(r.hp) || 0) / Math.max(1, Number(r.maxHp) || 300));
          }
        }
        if (p1Fill) p1Fill.style.width = `${Math.round(f1Pct * 100)}%`;
        if (p2Fill) p2Fill.style.width = `${Math.round(f2Pct * 100)}%`;

        if (nowSynced >= this.countdownEndAt && leftSec <= 0 && !this.koState && !this.crateQuiz) {
          if (this.soloMatchActive || (nowSynced - activeEndAt > 1500)) {
            this.matchActive = false;
            this.soloMatchActive = false;
            this.nextCrateAt = 0;
            this._resetCrateAndBuffState();
            this.koState = true;
            this.playSfx('ko_bell');
            const ov = document.getElementById('pvp-ko-overlay');
            const sub = document.getElementById('pvp-ko-sub');
            if (sub) {
              if (Math.abs(f1Pct - f2Pct) < 0.001) sub.textContent = '⏱️ TIME UP! 무승부!';
              else sub.textContent = f1Pct > f2Pct ? '⏱️ TIME UP! 🔵 승리!' : '⏱️ TIME UP! 🔴 승리!';
            }
            if (ov) ov.classList.remove('hidden');
          }
        }
      } else {
        if (vsHud) vsHud.classList.add('hidden');
        if (timerHud) timerHud.classList.add('hidden');
      }

      if (this.crateQuiz) {
        this._updateCrateQuizBar(this.crateQuiz.isSolo ? now : this.getSyncedNow());
      }

      // Refresh teacher referee status live while modal is open
      const refModal = document.getElementById('modal-pvp-referee');
      if (refModal && !refModal.classList.contains('hidden') && (this.matchActive || this.soloMatchActive)) {
        if (now - (this._lastRefUiRefreshAt || 0) > 250) {
          this._lastRefUiRefreshAt = now;
          this.updateRefereeModalUI();
        }
      }

      // 🎁 황금 보급 상자 스폰(교사 솔로 테스트: 20초마다) & 터치 감지
      if (this.soloMatchActive && !this.koState && !this.isInCountdown() && !this.crateQuiz) {
        if (this.soloCrateNextAt > 0 && now >= this.soloCrateNextAt && this.soloCrateNextAt < this.soloMatchEndAt - 1500) {
          this._spawnSoloCrate(now);
          const nextT = this.soloCrateNextAt + CRATE_INTERVAL_MS;
          this.soloCrateNextAt = nextT < this.soloMatchEndAt - 1500 ? nextT : 0;
        }
      }
      if (!this.koState && !this.isInCountdown() && !this.crateQuiz && this.canFightNow() && inRing && this.crates.length > 0 && now >= this._crateTouchLockUntil) {
        for (const cr of this.crates) {
          if (Math.hypot(p.x - cr.x, p.y - cr.y) < 36) {
            this._crateTouchLockUntil = now + 1000;
            if (this.soloMatchActive) {
              this._startSoloCrateQuiz(cr.id);
            } else {
              const nm = window.networkManager;
              if (nm && nm.socket && nm.socket.connected) {
                nm.socket.emit('showdown_crate_touch', { crateId: cr.id });
              }
            }
            break;
          }
        }
      }

      if (this.guarding && now - this.guardStartAt >= GUARD_MAX_MS) {
        this.endGuard();
      }

      const frozen = (now < this.hitstopUntil) || !!this.crateQuiz;
      if (!frozen) {
        if (this.swingFx > 0) this.swingFx = Math.max(0, this.swingFx - dt);
        if (this.hitFx > 0) this.hitFx = Math.max(0, this.hitFx - dt);
        if (this.bot.hitFx > 0) this.bot.hitFx = Math.max(0, this.bot.hitFx - dt);
        if (this.bot.swingFx > 0) this.bot.swingFx = Math.max(0, this.bot.swingFx - dt);

        // Knockback apply
        if (Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1) {
          const nx = p.x + this.vx * dt;
          const ny = p.y + this.vy * dt;
          if (!engine.checkCollision(nx, p.y)) p.x = nx;
          if (!engine.checkCollision(p.x, ny)) p.y = ny;
          this.vx *= drag80;
          this.vy *= drag80;
        }

        // Bot AI (120Hz dtScale normalized + Golden Supply Crate buffs)
        if (this.botEnabled && !this.koState && !this.isInCountdown()) {
          const botBuff = this.remoteBuffs && this.remoteBuffs['bot'];
          const botAtk = (botBuff && now < botBuff.atkUntil) ? Math.round(this.bot.atk * 1.25) : this.bot.atk;
          const botMoveSpd = ((botBuff && now < botBuff.hasteUntil) ? 1.85 : 1.35) * dt;
          const botNextCd = (botBuff && now < botBuff.hasteUntil) ? 1600 : 2200;
          if (inRing && now >= this.bot.stunUntil) {
            if (this.bot.telegraphUntil > 0 && now >= this.bot.telegraphUntil) {
              this.bot.telegraphUntil = 0;
              this.bot.swingFx = 11;
              if (Math.hypot(p.x - this.bot.x, p.y - this.bot.y) < 105) {
                this.receiveHit(botAtk, false, this.bot.x, this.bot.y, 'bot');
              }
            } else if (this.bot.telegraphUntil === 0) {
              const dist = Math.hypot(p.x - this.bot.x, p.y - this.bot.y);
              this.bot.dir = p.x < this.bot.x ? 'left' : 'right';
              if (dist > 64) {
                this.bot.x += ((p.x - this.bot.x) / dist) * botMoveSpd;
                this.bot.y += ((p.y - this.bot.y) / dist) * botMoveSpd;
              } else if (now >= this.bot.nextAtkAt) {
                this.bot.telegraphUntil = now + 450;
                this.bot.nextAtkAt = now + botNextCd;
              }
            }
          }
          this.bot.x = Math.max((RING.minX + 1) * 32, Math.min((RING.maxX - 1) * 32, this.bot.x + this.bot.vx * dt));
          this.bot.y = Math.max((RING.minY + 1) * 32, Math.min((RING.maxY - 1) * 32, this.bot.y + this.bot.vy * dt));
          this.bot.vx *= drag80;
          this.bot.vy *= drag80;
        }

        // Remote states decay
        for (const st of Object.values(this.remoteStates)) {
          if (st.swingFx > 0) st.swingFx = Math.max(0, st.swingFx - dt);
          if (st.hitFx > 0) st.hitFx = Math.max(0, st.hitFx - dt);
        }

        // Sparks & floats
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const sp = this.sparks[i];
          sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vx *= drag90; sp.vy *= drag90; sp.life -= dt;
          if (sp.life <= 0) this.sparks.splice(i, 1);
        }
        for (let i = this.floats.length - 1; i >= 0; i--) {
          const fl = this.floats[i];
          fl.y -= 1.0 * dt; fl.a -= 0.022 * dt;
          if (fl.a <= 0) this.floats.splice(i, 1);
        }
        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
          const sw = this.shockwaves[i];
          sw.r += ((sw.maxR - sw.r) * 0.24 + 2.2) * dt;
          sw.a -= 0.055;
          if (sw.a <= 0) this.shockwaves.splice(i, 1);
        }
      }

      if (this.shakeMag > 0.2) this.shakeMag *= 0.78;
      else this.shakeMag = 0;

      // Update mini cooldown bar UI & mobile/tablet touch buttons
      const atkRem = Math.max(0, this.swingCdUntil - now);
      const cdAtk = document.getElementById('pvp-cd-atk');
      const slotAtk = document.getElementById('pvp-slot-atk');
      const lblAtk = document.getElementById('pvp-lbl-atk');
      if (cdAtk) cdAtk.style.transform = `scaleX(${atkRem / SWING_CD_MS})`;
      if (slotAtk) slotAtk.classList.toggle('crit', this.parryCritReady);
      if (lblAtk) lblAtk.textContent = this.parryCritReady ? '⚡ 치명타!' : '⚔️ 칼질';

      const slotG = document.getElementById('pvp-slot-guard');
      const cdG = document.getElementById('pvp-cd-guard');
      const lblG = document.getElementById('pvp-lbl-guard');
      if (slotG) slotG.classList.toggle('active', this.guarding);
      if (this.guarding) {
        const heldRem = Math.max(0, GUARD_MAX_MS - (now - this.guardStartAt));
        if (cdG) cdG.style.transform = 'scaleX(0)';
        if (lblG) lblG.textContent = (now - this.guardStartAt <= PARRY_WIN_MS) ? '⚡ 저스트!' : `🛡️ ${(heldRem / 1000).toFixed(1)}s`;
      } else {
        const gRem = Math.max(0, this.guardCdUntil - now);
        if (cdG) cdG.style.transform = `scaleX(${gRem / GUARD_CD_MS})`;
        if (lblG) lblG.textContent = gRem > 0 ? `${(gRem / 1000).toFixed(1)}s` : '🛡️ 저스트 가드';
      }

      this.syncTouchButtons(inRing && this.canFightNow() && !this.koState, now);
    },

    syncTouchButtons(inCombat, now) {
      const btnA = document.getElementById('btn-action-a');
      const btnB = document.getElementById('btn-action-b');
      const mobA = document.getElementById('btn-mobile-a');
      const mobB = document.getElementById('btn-mobile-b');

      if (!inCombat) {
        if (!this._touchSynced) return;
        this._touchSynced = false;
        if (btnA) {
          const l = btnA.querySelector('.btn-letter');
          const s = btnA.querySelector('.btn-sub');
          if (l) l.textContent = 'SPACE';
          if (s) s.textContent = '조사 / 대화';
          btnA.style.opacity = '';
        }
        if (mobA) {
          const l = mobA.querySelector('.mobile-btn-label');
          if (l) l.textContent = 'A';
          mobA.style.opacity = '';
        }
        if (btnB) {
          const l = btnB.querySelector('.btn-letter');
          if (l) l.textContent = 'SHIFT';
          btnB.style.opacity = '';
        }
        if (mobB) {
          const l = mobB.querySelector('.mobile-btn-label');
          if (l) l.textContent = 'B';
          mobB.style.opacity = '';
        }
        if (this.app && typeof this.app.updateDashButtonUI === 'function') {
          this.app.updateDashButtonUI();
        }
        return;
      }

      this._touchSynced = true;
      const atkRem = Math.max(0, this.swingCdUntil - now);
      const atkSub = atkRem > 0 ? `${(atkRem / 1000).toFixed(1)}s` : (this.parryCritReady ? '⚡ 치명타!' : '칼질');
      if (btnA) {
        const l = btnA.querySelector('.btn-letter');
        const s = btnA.querySelector('.btn-sub');
        if (l) l.textContent = '⚔️ 칼질';
        if (s) s.textContent = atkSub;
        btnA.style.opacity = atkRem > 0 ? '0.68' : '1';
      }
      if (mobA) {
        const l = mobA.querySelector('.mobile-btn-label');
        if (l) l.textContent = atkRem > 0 ? `${(atkRem / 1000).toFixed(1)}s` : '⚔️';
        mobA.style.opacity = atkRem > 0 ? '0.68' : '1';
      }

      const gRem = this.guarding ? 0 : Math.max(0, this.guardCdUntil - now);
      const gSub = this.guarding
        ? ((now - this.guardStartAt <= PARRY_WIN_MS) ? '⚡ 저스트!' : '가드 중')
        : (gRem > 0 ? `${(gRem / 1000).toFixed(1)}s` : '저스트 가드');
      if (btnB) {
        btnB.classList.remove('btn-b-locked');
        const l = btnB.querySelector('.btn-letter');
        const s = btnB.querySelector('.btn-sub');
        if (l) l.textContent = '🛡️ 가드';
        if (s) s.textContent = gSub;
        btnB.style.opacity = gRem > 0 ? '0.68' : '1';
      }
      if (mobB) {
        mobB.classList.remove('btn-b-locked');
        const l = mobB.querySelector('.mobile-btn-label');
        if (l) l.textContent = gRem > 0 ? `${(gRem / 1000).toFixed(1)}s` : '🛡️';
        mobB.style.opacity = gRem > 0 ? '0.68' : '1';
      }
    },

    renderGym2fInterior(engine) {
      const ctx = engine.ctx;
      const now = Date.now();
      const mapW = 44 * 32;
      const mapH = 28 * 32;
      const isLive = this.matchActive || this.soloMatchActive;

      // 1. 외곽 건축 프레임
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, mapW, mapH);
      ctx.fillStyle = '#3b1d0c';
      ctx.fillRect(16, 16, mapW - 32, mapH - 32);

      // 2. 고급 원목 마루 바닥 (교차 오크/메이플 패턴 + 은은한 광택)
      const floorGrad = ctx.createLinearGradient(0, 32, 0, mapH - 32);
      floorGrad.addColorStop(0, '#6b3410');
      floorGrad.addColorStop(0.5, '#85441a');
      floorGrad.addColorStop(1, '#5c2b0c');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(32, 32, mapW - 64, mapH - 64);

      const plankH = 22;
      for (let y = 32; y < mapH - 32; y += plankH) {
        const row = Math.floor((y - 32) / plankH);
        ctx.fillStyle = (row % 2 === 0) ? 'rgba(255,220,160,0.045)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(32, y, mapW - 64, plankH);
        ctx.strokeStyle = 'rgba(0,0,0,0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(mapW - 32, y); ctx.stroke();
        const off = (row % 2) * 48;
        for (let x = 32 + off; x < mapW - 32; x += 96) {
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + plankH); ctx.stroke();
        }
      }

      // 3. 상단 3단 프로 관람석 & 대기석 (ty: 1..5.8)
      const bX = 32, bY = 32, bW = mapW - 64, bH = 160;
      const bGrad = ctx.createLinearGradient(0, bY, 0, bY + bH);
      bGrad.addColorStop(0, '#0f172a');
      bGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = bGrad;
      ctx.fillRect(bX, bY, bW, bH);
      for (let r = 0; r < 2; r++) {
        const ry = bY + 14 + r * 34;
        ctx.fillStyle = r % 2 === 0 ? '#334155' : '#475569';
        ctx.fillRect(bX + 220, ry, bW - 470, 22);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(bX + 220, ry, bW - 470, 4);
      }

      // 좌측 대기석: 🏆 쇼다운 명예의 전당 트로피 모뉴먼트 (좌상단 배치)
      {
        const hx = 1.6 * 32, hy = 1.45 * 32, hw = 3.4 * 32, hh = 2.35 * 32;
        const hcx = hx + hw / 2;
        ctx.save();

        // 상단 골든 스포트라이트 후광
        const halo = ctx.createRadialGradient(hcx, hy + hh * 0.38, 6, hcx, hy + hh * 0.38, hw * 0.72);
        halo.addColorStop(0, 'rgba(250, 204, 21, 0.22)');
        halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(hx - 24, hy - 20, hw + 48, hh + 40);

        // 하단 드롭 섀도우
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(hx + 3, hy + 5, hw, hh, 8);
        } else {
          ctx.rect(hx + 3, hy + 5, hw, hh);
        }
        ctx.fill();

        // 다크 옵시디언/인디고 베벨 패널
        const pGrad = ctx.createLinearGradient(hx, hy, hx, hy + hh);
        pGrad.addColorStop(0, '#1e1b4b');
        pGrad.addColorStop(0.55, '#0f172a');
        pGrad.addColorStop(1, '#020617');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(hx, hy, hw, hh, 7);
        } else {
          ctx.rect(hx, hy, hw, hh);
        }
        ctx.fill();

        // 메탈릭 골드 외곽 테두리 + 내부 헤어라인
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(253, 224, 71, 0.42)';
        ctx.lineWidth = 1;
        ctx.strokeRect(hx + 5, hy + 5, hw - 10, hh - 10);

        // 모서리 황동 리벳 4개
        const rivets = [
          [hx + 8, hy + 8],
          [hx + hw - 8, hy + 8],
          [hx + 8, hy + hh - 8],
          [hx + hw - 8, hy + hh - 8]
        ];
        ctx.fillStyle = '#fde047';
        for (const [rx, ry] of rivets) {
          ctx.beginPath();
          ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 발광 트로피 아이콘
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.font = '24px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏆', hcx, hy + 28);
        ctx.shadowBlur = 0;

        // 브러시드 골드 명패 스트립
        const px = hx + 12, py = hy + hh - 26, pw = hw - 24, ph = 18;
        const plateGrad = ctx.createLinearGradient(px, py, px + pw, py);
        plateGrad.addColorStop(0, '#713f12');
        plateGrad.addColorStop(0.5, '#a16207');
        plateGrad.addColorStop(1, '#713f12');
        ctx.fillStyle = plateGrad;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('명예의 전당', hcx, py + ph / 2 + 0.5);

        // 미니 포디움 메달 도트 3개 (금·은·동)
        const medalColors = ['#facc15', '#cbd5e1', '#f97316'];
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = medalColors[i];
          ctx.beginPath();
          ctx.arc(hcx + (i - 1) * 10, py - 7, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // 우측 상단 전용 출구: 🪜 1층 출구 (tx: 38..41, ty: 3..5)
      const ex = 38 * 32, ey = 3 * 32, ew = 3.5 * 32, eh = 2.4 * 32;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(ex, ey, ew, eh);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(ex, ey, ew, eh);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#475569' : '#64748b';
        ctx.fillRect(ex + 8, ey + 10 + i * 20, ew - 16, 12);
      }
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🪜 1층 출구', ex + ew / 2, ey + eh + 14);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛡️ 체육관 2층 관람석', mapW / 2, bY + bH - 18);

      // 3.5 전폭 안전 바 (Bar) — ty: 6 (대기석 ↔ 하단 경기장 진입 완전 차단)
      const barY = 6 * 32;
      ctx.fillStyle = '#020617';
      ctx.fillRect(32, barY, mapW - 64, 30);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(32, barY + 6, mapW - 64, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(32, barY + 2, mapW - 64, 4);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(32, barY + 22, mapW - 64, 6);
      for (let px = 64; px < mapW - 32; px += 96) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px, barY + 2, 8, 26);
      }

      // 4. 중앙 프로 쇼다운 링 (1.3배 확장 · 입체 단상 + 스포트라이트 + 4코너 기둥 + 로프)
      const rx = RING.minX * 32, ry = RING.minY * 32;
      const rw = (RING.maxX - RING.minX) * 32, rh = (RING.maxY - RING.minY) * 32;
      const rcx = rx + rw / 2, rcy = ry + rh / 2;

      // 링 하단 입체 그림자
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(rx - 10, ry - 4, rw + 20, rh + 22);

      // 매트 베이스 그라데이션
      const matGrad = ctx.createRadialGradient(rcx, rcy, 40, rcx, rcy, rw * 0.62);
      matGrad.addColorStop(0, '#1e293b');
      matGrad.addColorStop(0.65, '#0f172a');
      matGrad.addColorStop(1, '#020617');
      ctx.fillStyle = matGrad;
      ctx.fillRect(rx, ry, rw, rh);

      // 미세 아레나 그리드 패턴
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = rx + 32; gx < rx + rw; gx += 32) {
        ctx.beginPath(); ctx.moveTo(gx, ry); ctx.lineTo(gx, ry + rh); ctx.stroke();
      }
      for (let gy = ry + 32; gy < ry + rh; gy += 32) {
        ctx.beginPath(); ctx.moveTo(rx, gy); ctx.lineTo(rx + rw, gy); ctx.stroke();
      }

      // 블루 코너 & 레드 코너 스포트라이트
      const blueGlow = ctx.createRadialGradient(rx + 128, rcy, 12, rx + 128, rcy, 145);
      blueGlow.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      blueGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = blueGlow;
      ctx.fillRect(rx, ry, rw / 2, rh);

      const redGlow = ctx.createRadialGradient(rx + rw - 128, rcy, 12, rx + rw - 128, rcy, 145);
      redGlow.addColorStop(0, 'rgba(248, 113, 113, 0.28)');
      redGlow.addColorStop(1, 'rgba(248, 113, 113, 0)');
      ctx.fillStyle = redGlow;
      ctx.fillRect(rcx, ry, rw / 2, rh);

      // 중앙 라인 & 골든 엠블럼 서클
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rcx, ry + 14); ctx.lineTo(rcx, ry + rh - 14); ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rcx, rcy, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(rcx, rcy, 76, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚔️', rcx, rcy + 1);

      // 블루/레드 시작 패드
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(13 * 32, 14 * 32, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(31 * 32, 14 * 32, 24, 0, Math.PI * 2); ctx.stroke();

      // 링 로프 & 발광 외곽선 (전투 중 황금 펄스)
      const pulse = isLive ? (0.72 + 0.28 * Math.sin(now / 220)) : 0.9;
      ctx.save();
      ctx.shadowColor = isLive ? '#facc15' : '#38bdf8';
      ctx.shadowBlur = isLive ? 18 : 8;
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 6, ry + 6, rw - 12, rh - 12);

      // 4코너 조명 기둥
      const corners = [
        { x: rx, y: ry, c: '#38bdf8' },
        { x: rx + rw, y: ry, c: '#f87171' },
        { x: rx, y: ry + rh, c: '#38bdf8' },
        { x: rx + rw, y: ry + rh, c: '#f87171' }
      ];
      for (const cn of corners) {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(cn.x, cn.y, 13, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.fillStyle = cn.c;
        ctx.beginPath(); ctx.arc(cn.x, cn.y, 6, 0, Math.PI * 2); ctx.fill();
      }

      // 하단 1층 계단 제거됨 (우측 상단 대기석 전용 출구로 통합)
    },

    renderPvpEffects(engine) {
      if (!this.isActiveIn2F(engine)) return;
      const ctx = engine.ctx;
      const now = Date.now();
      const p = engine.player;

      // 1) 다이나믹 스윕 초승달 검기 (애니메이션 궤적 + 외곽 오라 + 검끝 섬광 + 풍압선)
      const drawSlash = (x, y, dir, color, fxFrames = 10, isCrit = false) => {
        let ang = 0;
        if (dir === 'left') ang = Math.PI;
        else if (dir === 'up') ang = -Math.PI / 2;
        else if (dir === 'down') ang = Math.PI / 2;
        const life = Math.max(0, Math.min(1, fxFrames / 13)); // 1 -> 0
        const sweep = 1 - life; // 0 -> 1
        const r = (isCrit ? 54 : 44) + sweep * 6;
        const headA = -1.35 + sweep * 2.55;
        const tailA = Math.max(-1.42, headA - (isCrit ? 2.15 : 1.85));
        const mainColor = isCrit ? '#facc15' : (color.includes('248, 113') ? '#f87171' : '#38bdf8');
        const softAura = isCrit ? 'rgba(250, 204, 21, 0.30)' : (color.includes('248, 113') ? 'rgba(248, 113, 113, 0.28)' : 'rgba(56, 189, 248, 0.28)');

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.min(1, life * 1.65);

        // Layer A: 넓은 외곽 오라 검기
        ctx.save();
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = isCrit ? 26 : 16;
        ctx.fillStyle = softAura;
        ctx.beginPath();
        ctx.arc(12, 0, r + 6, tailA, headA, false);
        ctx.arc(2, 0, r * 0.56, headA, tailA, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Layer B: 메인 플라즈마 초승달 본체
        ctx.save();
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = isCrit ? 18 : 12;
        const slashGrad = ctx.createLinearGradient(0, -r, 0, r);
        slashGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
        slashGrad.addColorStop(0.55, mainColor);
        slashGrad.addColorStop(1, '#ffffff');
        ctx.fillStyle = slashGrad;
        ctx.beginPath();
        ctx.arc(14, 0, r, tailA, headA, false);
        ctx.arc(5, 0, r * 0.70, headA, tailA, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Layer C: 선명한 백색 검기 날(Leading Edge) + 내측 풍압선
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = isCrit ? 3.5 : 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(14, 0, r - 0.5, Math.max(tailA, headA - 1.25), headA);
        ctx.stroke();

        ctx.strokeStyle = isCrit ? 'rgba(254, 240, 138, 0.7)' : 'rgba(224, 242, 254, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(10, 0, r * 0.80, tailA + 0.15, headA - 0.15);
        ctx.stroke();

        // Layer D: 검기 선단 섬광 별(Tip Flare)
        const tipX = 14 + Math.cos(headA) * r;
        const tipY = Math.sin(headA) * r;
        const flareR = (isCrit ? 11 : 7.5) * life;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY - flareR);
        ctx.lineTo(tipX + flareR * 0.3, tipY - flareR * 0.3);
        ctx.lineTo(tipX + flareR, tipY);
        ctx.lineTo(tipX + flareR * 0.3, tipY + flareR * 0.3);
        ctx.lineTo(tipX, tipY + flareR);
        ctx.lineTo(tipX - flareR * 0.3, tipY + flareR * 0.3);
        ctx.lineTo(tipX - flareR, tipY);
        ctx.lineTo(tipX - flareR * 0.3, tipY - flareR * 0.3);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      };

      // 2) 0.7초 경직 중 머리 위 회전 별 이펙트 (💫 3개 공전)
      const drawStunStars = (x, y) => {
        const t = now * 0.011;
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const a = t + (i * Math.PI * 2) / 3;
          const sx = x + Math.cos(a) * 18;
          const sy = (y - 38) + Math.sin(a) * 6;
          ctx.fillStyle = i === 0 ? '#fef08a' : '#facc15';
          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = 8;
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✦', sx, sy);
        }
        ctx.restore();
      };

      // 0) 🎁 황금 보급 상자 & 황금 빛기둥 렌더링
      for (const cr of (this.crates || [])) {
        const bob = Math.sin(now / 260) * 4;
        const pulse = 0.65 + 0.35 * Math.sin(now / 190);
        ctx.save();
        // 수직 황금 빛기둥
        const beamGrad = ctx.createLinearGradient(cr.x, cr.y - 170, cr.x, cr.y + 18);
        beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        beamGrad.addColorStop(0.55, `rgba(250, 204, 21, ${0.22 * pulse})`);
        beamGrad.addColorStop(1, `rgba(254, 240, 138, ${0.42 * pulse})`);
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cr.x - 18, cr.y - 170, 36, 188);

        // 바닥 발광 링
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.85 * pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cr.x, cr.y + 12, 22 + pulse * 4, 10 + pulse * 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 상자 본체 (글로우 + 아이콘)
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 16;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath();
        ctx.arc(cr.x, cr.y - 4 + bob, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = '21px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🎁', cr.x, cr.y - 3 + bob);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.fillText('황금 보급!', cr.x, cr.y - 28 + bob);
        ctx.restore();
      }

      // 0.5) 버프 오라 (공격력 UP 빨강 / 가속 청록 / 1회 보호막 황금)
      const drawBuffAura = (x, y, atkOn, hasteOn, shieldOn) => {
        if (!atkOn && !hasteOn && !shieldOn) return;
        ctx.save();
        if (atkOn) {
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, 24 + Math.sin(now / 120) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (hasteOn) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
          ctx.setLineDash([6, 4]);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(x, y, 30, (now / 200) % (Math.PI * 2), (now / 200) % (Math.PI * 2) + Math.PI * 1.6);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (shieldOn) {
          ctx.strokeStyle = '#facc15';
          ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      };

      // Local player buff aura / guard / slash / HP bar
      drawBuffAura(p.x, p.y, now < this.atkBuffUntil, now < this.hasteBuffUntil, this.shieldCharges > 0);
      if (this.guarding) {
        const isParryWin = (now - this.guardStartAt) <= PARRY_WIN_MS;
        ctx.strokeStyle = isParryWin ? '#fde047' : '#38bdf8';
        ctx.lineWidth = isParryWin ? 4.5 : 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, 28, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = isParryWin ? 'rgba(250,204,21,0.26)' : 'rgba(56,189,248,0.18)';
        ctx.fill();
      }
      if (this.swingFx > 0) drawSlash(p.x, p.y, p.direction, 'rgba(56, 189, 248, 0.82)', this.swingFx, this.lastSwingCrit);
      if (this.isInRing(p.x, p.y)) {
        ctx.fillStyle = '#020617'; ctx.fillRect(p.x - 20, p.y - 34, 40, 6);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(p.x - 19, p.y - 33, 38 * Math.max(0, this.hp / this.maxHp), 4);
      }
      if (now < this.stunUntil) {
        drawStunStars(p.x, p.y);
      }

      // Remote players slash/guard/stun/buffs
      for (const [sid, op] of Object.entries(engine.otherPlayers || {})) {
        if (!op || op.room !== 'room_gym_2f') continue;
        const rb = this.remoteBuffs[sid];
        if (rb) drawBuffAura(op.x, op.y, now < rb.atkUntil, now < rb.hasteUntil, rb.shield > 0);
        const st = this.remoteStates[sid];
        if (!st) continue;
        if (st.guarding) {
          ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(op.x, op.y, 28, 0, Math.PI * 2); ctx.stroke();
        }
        if (st.swingFx > 0) drawSlash(op.x, op.y, st.dir || op.direction || 'down', 'rgba(248, 113, 113, 0.85)', st.swingFx, !!st.isCrit);
        if (now < (st.stunUntil || 0)) drawStunStars(op.x, op.y);
      }

      // Sparring Bot
      if (this.botEnabled) {
        const b = this.bot;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(b.x, b.y + 15, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.hitFx > 0 ? '#ffffff' : '#991b1b';
        ctx.fillRect(b.x - 10, b.y - 10, 20, 22);
        ctx.fillStyle = b.hitFx > 0 ? '#ffffff' : '#fca5a5';
        ctx.fillRect(b.x - 8, b.y - 22, 16, 12);
        ctx.fillStyle = '#020617'; ctx.fillRect(b.x - 20, b.y - 34, 40, 6);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(b.x - 19, b.y - 33, 38 * Math.max(0, b.hp / b.maxHp), 4);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10.5px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(b.name, b.x, b.y - 40);
        if (now < b.stunUntil) {
          drawStunStars(b.x, b.y - 8);
        } else if (now < b.telegraphUntil) {
          ctx.fillStyle = '#f87171'; ctx.font = 'bold 15px sans-serif';
          ctx.fillText('⚠️', b.x, b.y - 54);
        }
        if (b.swingFx > 0) drawSlash(b.x, b.y, b.dir, 'rgba(248, 113, 113, 0.85)', b.swingFx, false);
      }

      // 3) 저스트 가드 성공 시 황금 충격파 링 (이중 확산)
      for (const sw of this.shockwaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.a);
        ctx.strokeStyle = sw.color;
        ctx.shadowColor = sw.color;
        ctx.shadowBlur = 18;
        ctx.lineWidth = 4.5 * Math.max(0.25, sw.a);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, Math.max(4, sw.r * 0.72), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Sparks
      for (const sp of this.sparks) {
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = Math.max(0, sp.life / 16);
        ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
        ctx.globalAlpha = 1;
      }

      // Floating numbers
      for (const fl of this.floats) {
        ctx.globalAlpha = Math.max(0, fl.a);
        ctx.fillStyle = fl.color;
        ctx.font = fl.big ? '900 17px sans-serif' : 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(fl.txt, fl.x, fl.y);
        ctx.globalAlpha = 1;
      }

      // Cheer emoji bubbles above spectators
      const drawCheer = (x, y, bubble) => {
        if (!bubble || now >= bubble.until) return;
        const bob = Math.sin(now / 120) * 3;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath(); ctx.arc(x, y - 52 + bob, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(bubble.emoji, x, y - 51 + bob);
      };
      drawCheer(p.x, p.y, this.cheerBubbles['local']);
      for (const [sid, op] of Object.entries(engine.otherPlayers || {})) {
        if (op && op.room === 'room_gym_2f') drawCheer(op.x, op.y, this.cheerBubbles[sid]);
      }
    },

    openHallOfFame(app) {
      const list = Array.isArray(this.hallOfFame) ? this.hallOfFame : [];
      const body = list.length === 0
        ? '아직 기록된 쇼다운 승패 전적이 없습니다.\n첫 번째 챔피언이 되어 보세요!'
        : list.map((e, idx) => {
            const medal = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `${idx + 1}.`));
            return `${medal} ${e.name || '학생'} — ${e.wins || 0}승 ${e.losses || 0}패`;
          }).join('\n');
      if (window.RPGDialog) {
        window.RPGDialog.show('🏆 쇼다운 명예의 전당', body, '🏆');
      } else {
        alert(body);
      }
    },

    openRefereeMenu(app) {
      const a = app || this.app;
      const isTeacher = !!(a && a.playerData && a.playerData.isTeacher);
      if (!isTeacher) {
        const myId = window.networkManager && window.networkManager.socket && window.networkManager.socket.id;
        const queueIdx = myId ? this.applicants.findIndex(x => x.socketId === myId) : -1;
        const alreadyApplied = queueIdx >= 0;
        const isFighter = this.isLocalApprovedFighter();
        const msg = isFighter
          ? '🥊 현재 1:1 쇼다운 대결 참가자로 승인되었습니다!\n선생님이 시작 버튼을 누르면 전투가 시작됩니다.'
          : (alreadyApplied
            ? `🙋 선착순 참가 신청 완료! (현재 대기 순번: ${queueIdx + 1}번)\n선생님 승인을 기다려 주세요.`
            : `현재 체육관 2층 쇼다운: ${this.isOpen ? '🟢 열림' : '🔒 닫힘 (준비 중)'}\n\n• 선착순 1:1 승인제 (최대 2명 입장)\n• Space: 4방향 칼질 · Shift/E: 가드(0.5초) & 저스트 가드(0.1초)\n• 친선 대결 (보상 없음)`);
        if (this.isOpen && !isFighter && window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
          window.RPGDialog.confirm(
            '쇼다운 관리인',
            msg,
            '⚔️',
            () => {
              const nm = window.networkManager;
              if (nm && nm.socket && nm.socket.connected) nm.socket.emit('showdown_apply', {});
              if (a && typeof a.showToast === 'function') {
                a.showToast(alreadyApplied ? '참가 신청을 취소했습니다.' : '🙋 쇼다운 참가 신청 완료! 선생님 승인을 기다려 주세요.', 'info');
              }
            },
            () => {},
            alreadyApplied ? '신청 취소' : '🙋 쇼다운 참가 신청',
            '닫기'
          );
        } else if (window.RPGDialog) {
          window.RPGDialog.show('쇼다운 관리인', msg, '⚔️');
        } else {
          alert(msg);
        }
        return;
      }
      this.updateRefereeModalUI();
      const modal = document.getElementById('modal-pvp-referee');
      if (modal) modal.classList.remove('hidden');
    },

    updateRefereeModalUI() {
      const statusEl = document.getElementById('pvp-ref-status');
      const gateBtn = document.getElementById('btn-pvp-ref-toggle-gate');
      const botBtn = document.getElementById('btn-pvp-ref-toggle-bot');
      const timerInput = document.getElementById('pvp-ref-timer-input');
      const fightersEl = document.getElementById('pvp-ref-fighters-list');
      const appsEl = document.getElementById('pvp-ref-applicants-list');
      if (statusEl) {
        if (this.matchActive || this.soloMatchActive) {
          const activeEndAt = this.matchActive ? this.matchEndAt : this.soloMatchEndAt;
          const nowRef = this.soloMatchActive ? Date.now() : this.getSyncedNow();
          const effNow = (this.crateQuiz && this.crateQuiz.pausedAt) ? this.crateQuiz.pausedAt : nowRef;
          const leftSec = effNow < this.countdownEndAt
            ? Math.max(1, Math.round((activeEndAt - this.countdownEndAt) / 1000))
            : Math.max(0, Math.ceil((activeEndAt - effNow) / 1000));
          const nextTarget = this.soloMatchActive ? this.soloCrateNextAt : this.nextCrateAt;
          let crateText = '보급 완료';
          if (this.crateQuiz) crateText = '🎁 보급 퀴즈 진행 중';
          else if (nextTarget > 0 && nextTarget < activeEndAt - 1000) {
            crateText = `🎁 다음 보급 ${Math.max(0, Math.ceil((nextTarget - effNow) / 1000))}초`;
          }
          statusEl.textContent = `🔥 진행 중 · 남은 시간 ${leftSec}초 · ${crateText}`;
        } else {
          statusEl.textContent = this.isOpen
            ? '🟢 현재 상태: 학생 입장 허용 (60초 경기 · 20초마다 보급)'
            : '🔒 현재 상태: 학생 입장 금지 (닫힘)';
        }
      }
      if (gateBtn) {
        gateBtn.textContent = this.isOpen ? '🔒 쇼다운 닫기' : '🔓 쇼다운 열기';
      }
      if (botBtn) {
        botBtn.textContent = this.botEnabled ? '🤖 스파링 봇: ON' : '🤖 스파링 봇: OFF';
      }
      if (timerInput && document.activeElement !== timerInput) {
        timerInput.value = String(this.roundSec || 60);
      }
      if (fightersEl) {
        if (!this.fighters.length) {
          fightersEl.innerHTML = '아직 승인된 참가자가 없습니다.';
        } else {
          fightersEl.innerHTML = this.fighters.map(f =>
            `<div style="display:flex; justify-content:space-between; align-items:center; background:#0f172a; padding:4px 8px; border-radius:6px;">
              <span style="color:#f8fafc; font-weight:700;">${f.corner === 'red' ? '🔴' : '🔵'} ${f.name}</span>
              <button type="button" class="btn-secondary" style="padding:2px 6px; font-size:11px;" onclick="window.GymPvpArena.removeFighterByTeacher('${f.socketId}')">퇴장</button>
            </div>`
          ).join('');
        }
      }
      if (appsEl) {
        if (!this.applicants.length) {
          appsEl.innerHTML = '대기 중인 신청자가 없습니다.';
        } else {
          appsEl.innerHTML = this.applicants.map((a, idx) =>
            `<div style="display:flex; justify-content:space-between; align-items:center; background:#0f172a; padding:4px 8px; border-radius:6px;">
              <span style="color:#f8fafc; font-weight:700;">${idx + 1}번 · ${a.name}</span>
              <button type="button" class="btn-primary" style="padding:2px 8px; font-size:11px;" onclick="window.GymPvpArena.approveApplicantByTeacher('${a.socketId}')">승인</button>
            </div>`
          ).join('');
        }
      }
    },

    setRoundSec(sec) {
      this.roundSec = Math.max(15, Math.min(300, Math.floor(Number(sec) || 60)));
      const timerInput = document.getElementById('pvp-ref-timer-input');
      if (timerInput) timerInput.value = String(this.roundSec);
    },

    sendOpenAnnouncement() {
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_announce', {});
      }
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast('📢 전교에 쇼다운 개방 공지를 전송했습니다!', 'success');
      }
    },

    approveApplicantByTeacher(socketId) {
      if (this.fighters.length >= 2) {
        if (this.app && typeof this.app.showToast === 'function') {
          this.app.showToast('이미 2명이 승인되었습니다! (최대 1:1)', 'warning');
        }
        return;
      }
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_approve', { socketId });
      }
    },

    removeFighterByTeacher(socketId) {
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_remove_fighter', { socketId });
      }
    },

    startMatchByTeacher() {
      const timerInput = document.getElementById('pvp-ref-timer-input');
      const sec = Math.max(15, Math.min(300, Math.floor(Number(timerInput ? timerInput.value : this.roundSec) || 60)));
      this.roundSec = sec;
      const modal = document.getElementById('modal-pvp-referee');
      if (modal) modal.classList.add('hidden');

      if (this.fighters.length >= 2) {
        this.botEnabled = false;
        this.soloMatchActive = false;
        const nm = window.networkManager;
        if (nm && nm.socket && nm.socket.connected) {
          nm.socket.emit('showdown_start', { roundSec: sec });
        }
        if (this.app && typeof this.app.showToast === 'function') {
          this.app.showToast(`🔥 1:1 쇼다운 전투 시작! (${sec}초)`, 'success');
        }
      } else {
        // Teacher Solo Match Test vs Sparring Bot
        this._resetCrateAndBuffState();
        this.botEnabled = true;
        this.koState = false;
        this.parryCritReady = false;
        this.guarding = false;
        this.stunUntil = 0;
        this.syncMaxHpFromStats();
        this.hp = this.maxHp;
        this.bot.hp = this.bot.maxHp;
        this.bot.x = 31 * 32;
        this.bot.y = 14 * 32;
        this.bot.vx = 0;
        this.bot.vy = 0;
        this.bot.stunUntil = 0;
        this.bot.telegraphUntil = 0;
        if (this.engine && this.engine.player) {
          this.engine.player.x = 13 * 32;
          this.engine.player.y = 14 * 32;
          this.engine.player.direction = 'right';
        }
        const ov = document.getElementById('pvp-ko-overlay');
        if (ov) ov.classList.add('hidden');
        this.countdownEndAt = Date.now() + 3000;
        this.soloMatchActive = true;
        this._lastCountdownSpoken = null;
        this.soloMatchEndAt = this.countdownEndAt + sec * 1000;
        this.soloCrateNextAt = this.countdownEndAt + CRATE_INTERVAL_MS < this.soloMatchEndAt - 1500
          ? this.countdownEndAt + CRATE_INTERVAL_MS
          : 0; // 20초마다 황금 보급 상자 스폰 (실전 동일)
        if (this.app && typeof this.app.showToast === 'function') {
          this.app.showToast(`🤖 교사 단독 테스트 경기 시작! (${sec}초)`, 'success');
        }
      }
      this.updateRefereeModalUI();
    },

    stopMatchByTeacher() {
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('showdown_stop', {});
      }
    },

    toggleGateByTeacher() {
      this.isOpen = !this.isOpen;
      this.updateRefereeModalUI();
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('gym2f_gate_toggle', { isOpen: this.isOpen });
      }
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast(this.isOpen ? '🔓 체육관 2층 쇼다운을 열었습니다!' : '🔒 체육관 2층 쇼다운을 닫았습니다.', 'info');
      }
    },

    toggleBotByTeacher() {
      this.botEnabled = !this.botEnabled;
      this.bot.hp = this.bot.maxHp;
      this.updateRefereeModalUI();
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast(this.botEnabled ? '🤖 스파링 봇을 2층 링에 배치했습니다!' : '🤖 스파링 봇을 제거했습니다.', 'info');
      }
    },

    resetArenaByTeacher() {
      this.returnToSafeZone();
      const nm = window.networkManager;
      if (nm && nm.socket && nm.socket.connected) {
        nm.socket.emit('gym2f_reset_arena', {});
      }
      if (this.app && typeof this.app.showToast === 'function') {
        this.app.showToast('🔄 투기장 전원 초기화 완료!', 'success');
      }
    }
  };

  window.GymPvpArena = GymPvpArena;
})();
