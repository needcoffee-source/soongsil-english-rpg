/**
 * 2D Canvas Engine for Soongsil Open World RPG
 * Authentic GBC Pokemon Gold Style Renderer (Image 3)
 * With Smooth Fade-to-Black Transitions (암전 효과) for all Room & Floor Warps
 */

class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Safe polyfill for roundRect across all mobile & older browsers
    if (this.ctx && !this.ctx.roundRect) {
      this.ctx.roundRect = function(x, y, w, h, r) {
        const rad = typeof r === 'number' ? r : (Array.isArray(r) ? r[0] : 4);
        this.moveTo(x + rad, y);
        this.arcTo(x + w, y, x + w, y + h, rad);
        this.arcTo(x + w, y + h, x, y + h, rad);
        this.arcTo(x, y + h, x, y, rad);
        this.arcTo(x, y, x + w, y, rad);
      };
    }

    // Adaptive Retina Super-Sampling (2x sharp on PCs, 1.5x cap on low-core touch tablets)
    const isTouchLowSpec = ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0) && (navigator.hardwareConcurrency || 8) <= 6;
    this.renderScale = isTouchLowSpec ? 1.5 : 2;
    this.width = 860;
    this.height = 610;
    this.canvas.width = this.width * this.renderScale;
    this.canvas.height = this.height * this.renderScale;

    // Camera
    this.camera = { x: 0, y: 0 };

    // Cinematic Progressive Zoom-Out Telescope Mode (Full Campus Panorama)
    this.telescope = {
      active: false,
      phase: 'idle', // 'idle' | 'zooming_out' | 'viewing' | 'zooming_in'
      progress: 0,
      x: 0,
      y: 0,
      startX: 0,
      startY: 0,
      targetX: 0,
      targetY: 0,
      zoom: 1,
      fitZoom: 0.35,
      onExitCallback: null
    };

    // Player state (Unified to 남학생 A - Pokemon Trainer style)
    this.player = {
      x: 14 * 32,
      y: 11 * 32,
      w: 24,
      h: 28,
      speed: 3.2,
      isDashing: false,
      hasRunningShoes: false,
      direction: 'down',
      isMoving: false,
      floor: 7,
      room: 'hallway',
      roomName: '1학년 복도',
      animFrame: 0,
      animTimer: 0,
      isTeacher: false,
      noclip: false,
      aftereffectUntil: 0
    };

    // KO & Revive Visual Effects (기절 충격 플래시/흔들림 & 후유증 회복 파티클)
    this.koFx = {
      flashAlpha: 0,
      shakePower: 0,
      healParticles: []
    };

    // Easter Egg Visual Effects in Gym Plaza
    this.busHornEffectUntil = 0;

    // Secret Hourly/Even-Hour Treasure Chest State (Server-Synced)
    this.activeTreasureChest = null;
    this.electricZapEffectUntil = 0;

    // Other players in room
    this.otherPlayers = {};

    // Cute School Mascot Puppy (숭실이 - spaced away from NPCs)
    this.mascots = [
      { x: 19, y: 11, name: "숭실이", dir: "down", anim: 0 }
    ];

    // Screen Fade Transition (암전 효과)
    this.fade = {
      active: false,
      alpha: 0,
      phase: 'none', // 'fade_out' -> 'black_hold' -> 'fade_in'
      speed: 0.14,
      holdFrames: 0,
      onMidpoint: null
    };

    // Keys state
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    // Nearby interactive target
    this.activeInteractable = null;
    this.floatingTexts = [];

    // Teacher Exclusive Dash Particle System (질주 ✨ 황금빛 별가루 이펙트)
    this.teacherDashParticles = [];
    // Tier 1~5 Shoe Dash Trail & Tier 5 Exclusive Afterimage System
    this.shoeDashParticles = [];
    this.shoeDashGhosts = [];
    this.ghostSpriteCache = new Map();

    // 🐲😈🐕💀🦥 Soccer Boss FX State (1: 강림 착지 연출, 2: 상시 아우라, 3: 레이드 돌입 연출)
    this.dragonFx = {
      bossKind: 'dragon',
      landingReady: true,
      landingActive: false,
      landingStartTime: 0,
      landingDuration: 1500,
      landingImpacted: false,
      breathActive: false,
      breathStartTime: 0,
      breathDuration: 850,
      breathFired: false,
      breathCallback: null,
      stampTriggered: false,
      bannerUntil: 0,
      shakePower: 0,
      flashAlpha: 0,
      flashColor: '254, 243, 199',
      lastWingPulse: 0,
      shockwaves: [],
      particles: [],
      examPapers: [],
      glassShards: [],
      vacationEmojis: [],
      orbitCards: Array.from({ length: 6 }, (_, i) => ({
        baseAngle: (i * Math.PI * 2) / 6,
        markType: i % 2 === 0 ? 'OMR' : 'F'
      })),
      slothRelics: [
        { angle: 0,                 icon: '📱', color: '#f43f5e' },
        { angle: Math.PI / 3,       icon: '🍦', color: '#38bdf8' },
        { angle: (Math.PI * 2) / 3, icon: '🎮', color: '#a855f7' },
        { angle: Math.PI,           icon: '🍉', color: '#10b981' },
        { angle: (Math.PI * 4) / 3, icon: '🛌', color: '#fbbf24' },
        { angle: (Math.PI * 5) / 3, icon: '🏖️', color: '#06b6d4' }
      ],
      auraParticles: []
    };

    // 🎆 Season 1 Grand Finale FX State (Sloth God Defeated Fireworks & Confetti)
    this.slothFinale = {
      active: false,
      startTime: 0,
      duration: 6800,
      fireworks: [],
      confetti: []
    };

    // Movement callbacks
    this.onMoveCallback = null;
    this.onLocationChangeCallback = null;
    this.onInteractCallback = null;

    this.plantWaterCount = 0;
    try {
      this.plantWaterCount = parseInt(localStorage.getItem('soongsil_plant_water_count') || '0', 10);
    } catch(e) {}
    this.initTouchAndMouse();
  }

  resize() {
    this.canvas.width = this.width * this.renderScale;
    this.canvas.height = this.height * this.renderScale;
  }

  initTouchAndMouse() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.fade.active) return; // ignore clicks during fade
      if (this.isTelescopeActive()) return;
      if (this.player.isFallen) return; // 기절 상태 시 터치 조작/이동 전면 차단
      if (window.MainApp && typeof window.MainApp.hasOpenModal === 'function' && window.MainApp.hasOpenModal()) return;

      const rect = this.canvas.getBoundingClientRect();
      const aspect = this.width / this.height;
      const rectAspect = rect.width / Math.max(1, rect.height);
      let drawW = rect.width;
      let drawH = rect.height;
      let offX = 0;
      let offY = 0;
      if (rectAspect > aspect) {
        drawW = rect.height * aspect;
        offX = (rect.width - drawW) / 2;
      } else if (rectAspect < aspect) {
        drawH = rect.width / aspect;
        offY = (rect.height - drawH) / 2;
      }
      const localX = e.clientX - rect.left - offX;
      const localY = e.clientY - rect.top - offY;
      if (localX < 0 || localY < 0 || localX > drawW || localY > drawH) return;
      const canvasX = localX * (this.width / drawW);
      const canvasY = localY * (this.height / drawH);
      let clickX = canvasX + this.camera.x;
      let clickY = canvasY + this.camera.y;
      if (this.player && this.player.room === 'room_gym_2f' && Math.abs((this._gym2fZoom || 1) - 1) > 0.002) {
        const z = Math.max(0.55, Math.min(1, this._gym2fZoom || 1));
        const viewW = this.width / z;
        const viewH = this.height / z;
        const mapPxW = this.getMapWidth() * 32;
        const mapPxH = this.getMapHeight() * 32;
        const focusX = mapPxW <= viewW ? mapPxW / 2 : Math.max(viewW / 2, Math.min(mapPxW - viewW / 2, this.player.x));
        const focusY = mapPxH <= viewH ? mapPxH / 2 : Math.max(viewH / 2, Math.min(mapPxH - viewH / 2, 12.5 * 32));
        clickX = (canvasX - this.width / 2) / z + focusX;
        clickY = (canvasY - this.height / 2) / z + focusY;
      }

      // Enforce player proximity for canvas clicks (prevents clicking through walls or across the map)
      if (Math.hypot(clickX - this.player.x, clickY - this.player.y) > 136) {
        return;
      }

      // Check if clicking another player to trade
      for (const id in this.otherPlayers) {
        const p = this.otherPlayers[id];
        const dist = Math.hypot(p.x - clickX, p.y - clickY);
        if (dist < 32) {
          if (window.networkManager && typeof window.networkManager.requestTrade === 'function') {
            window.networkManager.requestTrade(id, p.name);
          }
          return;
        }
      }

      // Check interactive object click
      const nearby = this.getInteractableAt(clickX, clickY);
      if (nearby) {
        if (nearby.type === 'exit') {
          this.triggerFadeWarp(() => this.exitClassroom(nearby.doorType));
        } else if (this.onInteractCallback) {
          this.onInteractCallback(nearby);
        }
      }
    });
  }

  isTelescopeActive() {
    return !!(this.telescope && this.telescope.active);
  }

  enterTelescopeMode(opts = {}) {
    const mapPxW = Math.max(1, this.getMapWidth()) * 32;
    const mapPxH = Math.max(1, this.getMapHeight()) * 32;
    const fitZoom = Math.max(0.30, Math.min(0.85, Math.min(this.width / mapPxW, this.height / mapPxH)));
    const curCenterX = this.camera.x + this.width / 2;
    const curCenterY = this.camera.y + this.height / 2;

    this.resetInputState();
    this.telescope.active = true;
    this.telescope.phase = 'zooming_out';
    this.telescope.progress = 0;
    this.telescope.startX = curCenterX;
    this.telescope.startY = curCenterY;
    this.telescope.targetX = mapPxW / 2;
    this.telescope.targetY = mapPxH / 2;
    this.telescope.x = curCenterX;
    this.telescope.y = curCenterY;
    this.telescope.zoom = 1;
    this.telescope.fitZoom = fitZoom;
    this.telescope.onExitCallback = typeof opts.onExit === 'function' ? opts.onExit : null;
  }

  exitTelescopeMode(immediate = false) {
    if (!this.telescope || !this.telescope.active) return;
    if (immediate) {
      const cb = this.telescope.onExitCallback;
      this.telescope.active = false;
      this.telescope.phase = 'idle';
      this.telescope.progress = 0;
      this.telescope.zoom = 1;
      this.telescope.onExitCallback = null;
      this.resetInputState();
      if (typeof cb === 'function') {
        try { cb(); } catch (e) {}
      }
      return;
    }
    if (this.telescope.phase !== 'zooming_in') {
      this.telescope.startX = this.camera.x + this.width / 2;
      this.telescope.startY = this.camera.y + this.height / 2;
      this.telescope.phase = 'zooming_in';
      this.resetInputState();
    }
  }

  updateTelescopeCamera(stepScale = 1) {
    if (!this.isTelescopeActive()) return;
    const ts = this.telescope;
    if (ts.phase === 'zooming_out') {
      ts.progress = Math.min(1, ts.progress + 0.011 * stepScale);
      if (ts.progress >= 1) {
        ts.progress = 1;
        ts.phase = 'viewing';
      }
    } else if (ts.phase === 'zooming_in') {
      ts.progress = Math.max(0, ts.progress - 0.018 * stepScale);
      if (ts.progress <= 0) {
        const cb = ts.onExitCallback;
        ts.active = false;
        ts.phase = 'idle';
        ts.progress = 0;
        ts.zoom = 1;
        ts.onExitCallback = null;
        if (typeof cb === 'function') {
          try { cb(); } catch (e) {}
        }
        return;
      }
    }

    const p = ts.progress;
    const t = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    ts.zoom = Math.pow(Math.max(0.25, ts.fitZoom || 0.35), t);
    ts.x = ts.startX + (ts.targetX - ts.startX) * t;
    ts.y = ts.startY + (ts.targetY - ts.startY) * t;
  }

  setDirectionInput(dir, active) {
    if (this.player.isFallen) {
      if (this.keys.hasOwnProperty(dir)) this.keys[dir] = false;
      return;
    }
    if (this.keys.hasOwnProperty(dir)) {
      this.keys[dir] = active;
    }
  }

  resetInputState() {
    if (this.keys) {
      this.keys.up = false;
      this.keys.down = false;
      this.keys.left = false;
      this.keys.right = false;
    }
    if (window.MainApp && typeof window.MainApp.stopDash === 'function') {
      window.MainApp.stopDash(false, { proportionalCooldown: true });
    } else if (this.player) {
      this.player.isDashing = false;
    }
  }

  triggerLibraryShh() {
    this.libraryShhTimer = Date.now() + 2500;
    if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
      window.AudioManager.playWrong();
    }
    if (!this.lastShhToast || Date.now() - this.lastShhToast > 3000) {
      this.lastShhToast = Date.now();
      if (window.MainApp && typeof window.MainApp.showToast === 'function') {
        window.MainApp.showToast("🤫 사서 선생님: '쉿! 학생, 도서관에서는 뛰지 말고 조용히 걸어야지!'", 'warning');
      }
    }
  }

  getBaseWalkSpeed() {
    const hasSuperSpeedBuff = !!(window.MainApp && window.MainApp.isBuffActive && window.MainApp.isBuffActive('super_speed_boost'));
    const hasSpeedBuff = !!(window.MainApp && window.MainApp.isBuffActive && window.MainApp.isBuffActive('speed_boost'));
    const speedBuffMult = hasSuperSpeedBuff ? 1.15 : (hasSpeedBuff ? 1.10 : 1.0);
    if (this.player && this.player.isTeacher) return 4.0 * speedBuffMult;
    const isSpeedJob = !!(window.MainApp && window.MainApp.playerData && (window.MainApp.playerData.job === 'engineer' || window.MainApp.playerData.job === 'runner'));
    const runnerMult = isSpeedJob ? 1.10 : 1.0;
    return 3.2 * speedBuffMult * runnerMult;
  }

  setDashing(isDashing) {
    // 5번 구현: 2층 도서관 정숙 이스터에그 (대시 1번이라도 시도 시 즉시 해제 + 사서 선생님 정숙 팝업)
    if (isDashing && this.player && this.player.room === 'hallway' && this.player.floor === 2) {
      this.player.isDashing = false;
      this.player.speed = this.getBaseWalkSpeed();
      this.triggerLibraryShh();
      return;
    }

    const baseWalkSpeed = this.getBaseWalkSpeed();

    if (this.player.isTeacher) {
      this.player.isDashing = isDashing;
      this.player.speed = isDashing ? 7.2 : baseWalkSpeed; // 교사: 기본 이동속도 4.0(버프 시 4.4/4.6), Shift 누르면 7.2
      return;
    }

    if (!this.player.hasRunningShoes) {
      this.player.isDashing = false;
      this.player.speed = baseWalkSpeed;
      return;
    }
    this.player.isDashing = isDashing;
    // 신발 티어별 Shift 질주 배율: 1티어 +10%, 2티어 +14%, 3티어 +18%, 4티어 +22%, 5티어 +26%
    const equippedShoes = window.MainApp && window.MainApp.playerData && window.MainApp.playerData.equipment && window.MainApp.playerData.equipment.shoes;
    let dashMult = 1.10;
    if (equippedShoes) {
      if (equippedShoes.item === 'equip_immortal_shoes') {
        dashMult = 1.26;
      } else if (equippedShoes.item === 'equip_heritage_boots') {
        dashMult = 1.22;
      } else if (equippedShoes.item === 'equip_bronze_shoes') {
        dashMult = 1.18;
      } else if (equippedShoes.item === 'equip_leather_shoes') {
        dashMult = 1.14;
      }
    }
    this.player.speed = isDashing ? +(baseWalkSpeed * dashMult).toFixed(3) : baseWalkSpeed;
    if (this.onMoveCallback && this._lastSentDashState !== !!this.player.isDashing) {
      this._lastSentDashState = !!this.player.isDashing;
      this.onMoveCallback({
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
        direction: this.player.direction,
        isDashing: !!this.player.isDashing
      });
    }
  }

  // ========================================================
  // FADE TO BLACK TRANSITION SYSTEM (암전 효과)
  // ========================================================
  triggerFadeWarp(onMidpoint, opts = {}) {
    if ((this.fade.active || (this.tiltWarp && this.tiltWarp.active)) && !opts.force) return;
    if (window.AudioManager) window.AudioManager.playSelect();
    this.fade.active = true;
    this.fade.alpha = 0;
    this.fade.phase = 'fade_out';
    this.fade.holdFrames = 3;
    this.fade.onMidpoint = onMidpoint;
  }

  cancel3DTiltWarp() {
    if (this.tiltWarp && this.tiltWarp.active) {
      this.tiltWarp.active = false;
      this.tiltWarp.streakIntensity = 0;
      this.tiltWarp.onMidpoint = null;
    }
    if (this.fade && !this.fade.active) {
      this.fade.alpha = 0;
    }
    if (this.canvas && this.canvas.style) {
      this.canvas.style.transform = '';
    }
    const wrap = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('canvas-wrapper') : null;
    if (wrap && wrap.classList) wrap.classList.remove('tilt-warp-active');
  }

  // ========================================================
  // 🎥 3D LOW-ANGLE ROTATE & TILT-UP CAMERA TRANSITION (A안 · 2.0초 · 노 크로스페이드)
  // ========================================================
  trigger3DTiltWarp(direction, onMidpoint, bannerMeta = {}) {
    if (this.fade.active || (this.tiltWarp && this.tiltWarp.active)) return;
    if (window.AudioManager) window.AudioManager.playSelect();
    // Clear held movement keys immediately so player never bounces back across the portal
    if (this.keys) {
      this.keys.up = false;
      this.keys.down = false;
      this.keys.left = false;
      this.keys.right = false;
    }
    this._tiltWarpLockUntil = Date.now() + 2400;
    const isEnter = (direction !== 'exit');
    this.tiltWarp = {
      active: true,
      dir: isEnter ? 'enter' : 'exit',
      startTime: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(),
      dur: 2000,
      maxPitch: 54,
      maxRot: 68,
      maxScale: 1.24,
      swapped: false,
      rawT: 0,
      streakIntensity: 0,
      onMidpoint: onMidpoint || null,
      bannerTitle: bannerMeta.title || (isEnter ? '🏛️ 100주년 기념관 언덕길' : '🏔️ 언덕 위 · 숭실고 앞길'),
      bannerSub: bannerMeta.sub || (isEnter ? '⛰️ 급경사 언덕 (이속 -40%)' : '체육관 광장 · 캠퍼스 전망대')
    };
    const wrap = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('canvas-wrapper') : null;
    if (wrap && wrap.classList) wrap.classList.add('tilt-warp-active');
  }

  updateTiltWarp() {
    if (!this.tiltWarp || !this.tiltWarp.active) return;
    const tw = this.tiltWarp;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const rawT = Math.min(1, Math.max(0, (now - tw.startTime) / tw.dur));
    tw.rawT = rawT;
    const isEnter = (tw.dir === 'enter');
    const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    if (rawT < 0.5) {
      const t1 = easeInOut(rawT / 0.5);
      const pitch = t1 * tw.maxPitch;
      const rot = (isEnter ? 1 : -1) * t1 * tw.maxRot;
      const scale = 1 + t1 * (tw.maxScale - 1);
      const ty = t1 * 28;
      if (this.canvas && this.canvas.style) {
        this.canvas.style.transform = `translateY(${ty.toFixed(1)}px) rotateX(${pitch.toFixed(1)}deg) rotateZ(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }
      const veil = rawT > 0.41 ? Math.min(1, (rawT - 0.41) / 0.09) : 0;
      this.fade.alpha = veil;
      tw.streakIntensity = t1 * (1 - veil);
    } else {
      if (!tw.swapped) {
        tw.swapped = true;
        this._insideTiltMidpoint = true;
        try {
          if (typeof tw.onMidpoint === 'function') {
            tw.onMidpoint();
            tw.onMidpoint = null;
          }
        } finally {
          this._insideTiltMidpoint = false;
        }
        if (this.keys) {
          this.keys.up = false;
          this.keys.down = false;
          this.keys.left = false;
          this.keys.right = false;
        }
        this.teacherDashParticles = [];
        this.shoeDashParticles = [];
        this.shoeDashGhosts = [];
        this.floatingTexts = [];
        // Snap camera immediately to the destination spawn so Phase 2 starts cleanly framed
        const curW = this.getMapWidth();
        const curH = this.getMapHeight();
        this.camera.x = Math.max(0, Math.min(curW * 32 - this.width, this.player.x - this.width / 2));
        this.camera.y = Math.max(0, Math.min(curH * 32 - this.height, this.player.y - this.height / 2));
      }
      const t2 = easeInOut((rawT - 0.5) / 0.5);
      const pitch = (1 - t2) * tw.maxPitch;
      const rot = (isEnter ? -1 : 1) * (1 - t2) * (tw.maxRot * 0.32);
      const scale = 1 + (1 - t2) * (tw.maxScale - 1);
      const ty = (1 - t2) * 24;
      if (this.canvas && this.canvas.style) {
        this.canvas.style.transform = `translateY(${ty.toFixed(1)}px) rotateX(${pitch.toFixed(1)}deg) rotateZ(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }
      const veil = rawT < 0.59 ? Math.max(0, 1 - (rawT - 0.50) / 0.09) : 0;
      this.fade.alpha = veil;
      tw.streakIntensity = (1 - t2) * (1 - veil);
    }

    if (rawT >= 1) {
      tw.active = false;
      tw.streakIntensity = 0;
      this.fade.alpha = 0;
      if (this.keys) {
        this.keys.up = false;
        this.keys.down = false;
        this.keys.left = false;
        this.keys.right = false;
      }
      if (this.canvas && this.canvas.style) {
        this.canvas.style.transform = '';
      }
      const wrap = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('canvas-wrapper') : null;
      if (wrap && wrap.classList) wrap.classList.remove('tilt-warp-active');
    }
  }

  updateFade(dtScale = 1) {
    if (!this.fade.active) return;

    if (this.fade.phase === 'fade_out') {
      this.fade.alpha += this.fade.speed * dtScale;
      if (this.fade.alpha >= 1) {
        this.fade.alpha = 1;
        this.fade.phase = 'black_hold';
        // Execute warp at absolute midpoint of pitch black
        if (this.fade.onMidpoint) {
          this.fade.onMidpoint();
          this.fade.onMidpoint = null;
        }
        // 방/층 이동 시 이전 구역의 잔상 파티클 및 플로팅 텍스트 초기화
        this.teacherDashParticles = [];
        this.shoeDashParticles = [];
        this.shoeDashGhosts = [];
        this.floatingTexts = [];
        if (this.dragonFx) {
          this.dragonFx.landingReady = true;
          this.dragonFx.landingActive = false;
          this.dragonFx.breathActive = false;
          this.dragonFx.breathCallback = null;
          this.dragonFx.bannerUntil = 0;
          this.dragonFx.shakePower = 0;
          this.dragonFx.flashAlpha = 0;
          this.dragonFx.shockwaves = [];
          this.dragonFx.particles = [];
          this.dragonFx.examPapers = [];
          this.dragonFx.auraParticles = [];
        }
      }
    } else if (this.fade.phase === 'black_hold') {
      this.fade.holdFrames -= dtScale;
      if (this.fade.holdFrames <= 0) {
        this.fade.phase = 'fade_in';
      }
    } else if (this.fade.phase === 'fade_in') {
      this.fade.alpha -= this.fade.speed * dtScale;
      if (this.fade.alpha <= 0) {
        this.fade.alpha = 0;
        this.fade.phase = 'none';
        this.fade.active = false;
      }
    }
  }

  update(dtScale = 1) {
    const stepScale = (typeof dtScale === 'number' && Number.isFinite(dtScale))
      ? Math.max(0.05, Math.min(2.0, dtScale))
      : 1;
    this._lastDtScale = stepScale;

    // Update screen fade transition & 3D tilt-warp transition
    this.updateFade(stepScale);
    this.updateTiltWarp();

    // If fading out, in hold, or during 3D camera tilt transition, pause movement
    if ((this.fade.active && this.fade.phase !== 'fade_in') || (this.tiltWarp && this.tiltWarp.active)) {
      this.player.isMoving = false;
      return;
    }

    // Wide-Angle Telescope Pan & Zoom Mode (keeps player stationary while exploring panorama)
    if (this.isTelescopeActive()) {
      this.player.isMoving = false;
      this.updateTelescopeCamera(stepScale);
      this.updateTeacherDashParticles();
      this.updateShoeDashEffects();
      this.updateDragonEffects();
      return;
    }

    // 기절(isFallen 또는 brawl stunned) 및 브롤볼 킥오프 대기 상태 시 플레이어 이동만 정지 (월드/브롤볼 업데이트는 계속 실행)
    const isTeacherNoclip = !!(this.player.isTeacher && this.player.noclip);
    const isBrawlStunned = !isTeacherNoclip && !!(window.BrawlBall && Date.now() < window.BrawlBall.stunnedUntil);
    const isBrawlKickoffWait = !isTeacherNoclip && !!(window.BrawlBall && window.BrawlBall.match && window.BrawlBall.myTeam && window.BrawlBall.kickoffUntil && Date.now() < window.BrawlBall.kickoffUntil);
    const isDragonBreathCutscene = !!(this.dragonFx && this.dragonFx.breathActive);
    const isModalBlocking = !!(window.MainApp && typeof window.MainApp.hasOpenModal === 'function' && window.MainApp.hasOpenModal());
    const isMovementLocked = !!((!isTeacherNoclip && this.player.isFallen) || isBrawlStunned || isBrawlKickoffWait || isDragonBreathCutscene || isModalBlocking || (this.player.stunnedUntil && Date.now() < this.player.stunnedUntil));
    if (this.player.isFallen || isBrawlStunned || isModalBlocking || (this.player.stunnedUntil && Date.now() < this.player.stunnedUntil)) {
      this.keys.up = false;
      this.keys.down = false;
      this.keys.left = false;
      this.keys.right = false;
    }

    if (this.player.room === 'hallway' && this.player.floor === 4 && window.MainApp && window.MainApp.playerData && !this.player.isTeacher && !window.MainApp.playerData.isTeacher && window.MainApp.playerData.studentId !== '교사') {
      this.player.floor = 7;
      this.warpToRoom('hallway', '7층 복도 (1학년 구역)', 56 * 32, 6 * 32);
      if (typeof window.MainApp.showToast === 'function') {
        window.MainApp.showToast('🔒 4층은 현재 출입이 제한되어 있습니다.', 'warning');
      }
      return;
    }

    if (this.player.room === 'playground_memorial' && window.MainApp && window.MainApp.playerData && !this.canEnterMemorialHill()) {
      this.warpToRoom('playground_gym', '🏔️ 언덕 위 (숭실고 · 전망대)', 3.6 * 32, 7.9 * 32);
      if (typeof window.MainApp.showGameDialog === 'function' && (!this._memorialEvictNoticeAt || Date.now() - this._memorialEvictNoticeAt > 5000)) {
        this._memorialEvictNoticeAt = Date.now();
        const pd = window.MainApp.playerData;
        const pLv = Number(pd.level) || 1;
        const hasLv = pLv >= 15;
        const hasCerberus = !!pd.hasClearedCerberusRaid;
        const hasFinalGod = !!pd.hasClearedFinalGodRaid;
        window.MainApp.showGameDialog(
          '🔒 100주년 기념관 언덕길 입장 제한',
          `100주년 기념관 언덕길 입장 조건을 충족하지 않아 언덕 위로 이동했습니다.\n아래 3가지 조건을 모두 달성해야 입장할 수 있습니다.\n\n• ${hasLv ? '✅' : '⬜'} 레벨 Lv.15 이상 (현재 Lv.${pLv})\n• ${hasCerberus ? '✅' : '⬜'} 🐕 케르베로스 협동 레이드 토벌\n• ${hasFinalGod ? '✅' : '⬜'} 💀 기말고사 파멸신 협동 레이드 토벌`,
          '🔒'
        );
      }
      return;
    }

    const isAdminAnyRoom = (r) => ['room_admin_9f', 'room_admin_8f', 'room_admin_7f', 'room_admin_6f', 'room_admin_5f', 'room_admin_4f'].includes(r);
    if (isAdminAnyRoom(this.player.room) && window.MainApp && window.MainApp.playerData && !this.canEnterAdminTower9F()) {
      if (this.canEnterMemorialHill()) {
        this.warpToRoom('playground_memorial', '🏛️ 100주년 기념관 언덕길', 19.2 * 32, 8.6 * 32);
      } else {
        this.warpToRoom('playground_gym', '🏔️ 언덕 위 (숭실고 · 전망대)', 3.6 * 32, 7.9 * 32);
      }
      if (typeof window.MainApp.showGameDialog === 'function' && (!this._admin9fEvictNoticeAt || Date.now() - this._admin9fEvictNoticeAt > 5000)) {
        this._admin9fEvictNoticeAt = Date.now();
        const pd = window.MainApp.playerData;
        const pLv = Number(pd.level) || 1;
        const hasLv20 = pLv >= 20;
        const titles = Array.isArray(pd.titles) ? pd.titles : [];
        const hasColossus = !!(pd.hasClearedMemorialMidBoss || titles.includes('🏛️ 백년의 수호자') || titles.includes('title_centennial_guardian'));
        window.MainApp.showGameDialog(
          '🔒 행정동 입장 제한',
          `행정동 입장 조건을 충족하지 않아 돌아왔습니다.\n아래 2가지 조건을 모두 달성해야 입장할 수 있습니다.\n\n• ${hasLv20 ? '✅' : '⬜'} 레벨 Lv.20 이상 (현재 Lv.${pLv})\n• ${hasColossus ? '✅' : '⬜'} 🗿 백년의 대리석 수호거상 토벌 완료`,
          '🔒'
        );
      }
      return;
    }

    if (this.player.isDashing && this.player.room === 'hallway' && this.player.floor === 2) {
      if (window.MainApp && typeof window.MainApp.stopDash === 'function') {
        window.MainApp.stopDash(false, { skipCooldown: true });
      }
      this.player.isDashing = false;
      this.player.speed = this.getBaseWalkSpeed();
      this.triggerLibraryShh();
    }

    const hasAftereffect = !this.player.isTeacher && !!(this.player.aftereffectUntil && Date.now() < this.player.aftereffectUntil);
    if (hasAftereffect && this.player.isDashing) {
      if (window.MainApp && typeof window.MainApp.stopDash === 'function') {
        window.MainApp.stopDash(false, { skipCooldown: true });
      }
      this.player.isDashing = false;
      this.player.speed = this.getBaseWalkSpeed();
    }

    let dx = 0;
    let dy = 0;

    if (!isMovementLocked) {
      if (this.keys.up) { dy -= 1; this.player.direction = 'up'; }
      if (this.keys.down) { dy += 1; this.player.direction = 'down'; }
      if (this.keys.left) { dx -= 1; this.player.direction = 'left'; }
      if (this.keys.right) { dx += 1; this.player.direction = 'right'; }
    }

    this.player.isMoving = !isMovementLocked && (dx !== 0 || dy !== 0);

    if (this.player.isMoving) {
      if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
      }

      const brawlSpeed = (window.BrawlBall && Date.now() < window.BrawlBall.speedBuffUntil) ? 1.35 : 1.0;
      const pvpSpeed = (this.player.room === 'room_gym_2f' && window.GymPvpArena && typeof window.GymPvpArena.getSpeedMultiplier === 'function')
        ? window.GymPvpArena.getSpeedMultiplier()
        : 1.0;
      const weatherSpeed = (window.CampusWeather && typeof window.CampusWeather.getSpeedMult === 'function') ? window.CampusWeather.getSpeedMult() : 1.0;
      const aftereffectSpeed = hasAftereffect ? 0.75 : 1.0;
      const memorialHillSpeed = (this.player.room === 'playground_memorial' && !isTeacherNoclip && window.MemorialHillRenderer && window.MemorialHillRenderer.isOnHillSlope(this.player.x, this.player.y)) ? 0.60 : 1.0;
      const towerChillSpeed = (this.player.room === 'room_admin_6f' && window.AdminTowerFloorsRenderer && typeof window.AdminTowerFloorsRenderer.getSpeedMultiplier === 'function')
        ? window.AdminTowerFloorsRenderer.getSpeedMultiplier(this)
        : 1.0;
      const speedMult = brawlSpeed * pvpSpeed * weatherSpeed * aftereffectSpeed * memorialHillSpeed * towerChillSpeed;
      const nextX = this.player.x + dx * this.player.speed * speedMult * stepScale;
      const nextY = this.player.y + dy * this.player.speed * speedMult * stepScale;

      if (!this.checkCollision(nextX, this.player.y)) {
        this.player.x = nextX;
      }
      if (!this.checkCollision(this.player.x, nextY)) {
        this.player.y = nextY;
      }

      // Animation cycle
      this.player.animTimer += stepScale;
      if (this.player.animTimer > 6) {
        this.player.animFrame = (this.player.animFrame + 1) % 4;
        this.player.animTimer = 0;
      }

      // Check warp tiles / doors
      this.checkWarps();

      // Emit movement with throttling (~30 FPS / 33ms inside Brawl Ball arena, ~15 FPS / 66ms elsewhere)
      const now = performance.now();
      const inBrawlCourt = (this.player.room === 'playground' && window.BrawlBall && window.BrawlBall.isInsideCourtBox(this.player.x, this.player.y));
      const peerCount = this.otherPlayers ? Object.keys(this.otherPlayers).length : 0;
      const emitInterval = inBrawlCourt ? 33 : (peerCount >= 40 ? 140 : (peerCount >= 22 ? 100 : 66));
      if (!this.lastMoveEmitTime || now - this.lastMoveEmitTime >= emitInterval || this.lastMoveDir !== this.player.direction || this._lastSentDashState !== !!this.player.isDashing) {
        this.lastMoveEmitTime = now;
        this.lastMoveDir = this.player.direction;
        this._lastSentDashState = !!this.player.isDashing;
        if (this.onMoveCallback) {
          this.onMoveCallback({
            x: Math.round(this.player.x),
            y: Math.round(this.player.y),
            direction: this.player.direction,
            isDashing: !!this.player.isDashing
          });
        }
      }
    } else {
      if (this.isMovingPrev) {
        // Send exact stop position once when stopping
        this._lastSentDashState = !!this.player.isDashing;
        if (this.onMoveCallback) {
          this.onMoveCallback({
            x: Math.round(this.player.x),
            y: Math.round(this.player.y),
            direction: this.player.direction,
            isDashing: !!this.player.isDashing
          });
        }
      }
      this.player.animFrame = 0;
    }
    this.isMovingPrev = this.player.isMoving;

    // Update roaming basketball monsters on playground
    this.updateBasketballMonsters();
    this.updateFutsalMonsters();
    this.updateHistoryMonsters();
    this.updateCafeteriaMonsters();
    this.updateGymMonsters();
    if (window.MemorialHillRenderer && typeof window.MemorialHillRenderer.updateMonsters === 'function') {
      window.MemorialHillRenderer.updateMonsters(this);
    }
    if (this.player && this.player.room === 'room_admin_8f' && window.AdminTowerRenderer && typeof window.AdminTowerRenderer.update8FMonsters === 'function') {
      window.AdminTowerRenderer.update8FMonsters(Date.now());
    }
    if (this.player && window.AdminTowerFloorsRenderer && typeof window.AdminTowerFloorsRenderer.updateFloor === 'function') {
      window.AdminTowerFloorsRenderer.updateFloor(this, Date.now());
    }

    // 3v3 Brawl Ball Logic Update
    if (window.BrawlBall) {
      window.BrawlBall.update(0.016 * stepScale);
    }

    // Update Teacher Exclusive Golden Stardust Dash Effect (교사 전용 질주 황금빛 별가루 이펙트)
    this.updateTeacherDashParticles();
    // Update Student Shoe Tier 1~5 Dash Trails & Tier 5 Afterimages
    this.updateShoeDashEffects();

    // Update Ancient Bronze Dragon FX (1: 강림 착지 연출, 2: 상시 아우라, 3: 레이드 돌입 브레스)
    this.updateDragonEffects();

    // Check nearby interactable
    this.checkNearbyInteractable();

    // Camera follow player (center small maps inside viewport)
    const curMapWidth = this.getMapWidth();
    const curMapHeight = this.getMapHeight();
    const mapPxW = curMapWidth * 32;
    const mapPxH = curMapHeight * 32;
    this.camera.x = mapPxW <= this.width
      ? (mapPxW - this.width) / 2
      : Math.max(0, Math.min(mapPxW - this.width, this.player.x - this.width / 2));
    if (this.player && this.player.room === 'hallway' && this.player.floor === 2 && this.player.x < 32) {
      const voidCamX = Math.max(-12.5 * 32, this.player.x - this.width / 2);
      if (voidCamX < this.camera.x) this.camera.x = voidCamX;
    }
    if (this.player && this.player.room === 'room_gym_2f') {
      const targetZoom = this.player.y < 6.5 * 32
        ? Math.max(0.62, Math.min(0.76, this.height / 760))
        : 1.0;
      const curZoom = Number.isFinite(this._gym2fZoom) ? this._gym2fZoom : 1.0;
      this._gym2fZoom = Math.abs(targetZoom - curZoom) < 0.002 ? targetZoom : curZoom + (targetZoom - curZoom) * 0.12;
    } else {
      this._gym2fZoom = 1.0;
    }
    const extraCamY = (this.player && this.player.room === 'room_gym_2f' && this.player.y < 6.5 * 32) ? 160 : 0;
    this.camera.y = mapPxH <= this.height
      ? (mapPxH - this.height) / 2
      : Math.max(0, Math.min(mapPxH - this.height, (this.player.y + extraCamY) - this.height / 2));
  }

  getMapWidth() {
    if (this.player && this.player.room === 'playground') {
      return WORLD_DATA.PLAYGROUND_WIDTH || 90;
    }
    if (this.player && this.player.room === 'playground_gym') {
      return WORLD_DATA.GYM_PLAZA_WIDTH || 76;
    }
    if (this.player && this.player.room === 'playground_memorial') {
      return WORLD_DATA.MEMORIAL_WIDTH || 60;
    }
    if (this.player && this.player.room === 'room_admin_9f') {
      return WORLD_DATA.ADMIN_9F_WIDTH || 42;
    }
    if (this.player && (this.player.room === 'room_admin_8f' || (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)))) {
      return WORLD_DATA.ADMIN_8F_WIDTH || 44;
    }
    if (this.player && this.player.room === 'hallway') {
      if (this.player.floor === 2) {
        return WORLD_DATA.LIBRARY_WIDTH || 20;
      }
      if (this.player.floor === 3) {
        return WORLD_DATA.HALLWAY_FLOOR_3_WIDTH || 30;
      }

      return WORLD_DATA.HALLWAY_WIDTH || 60;
    }
    if (this.player && this.player.room === 'room_staff_office') {
      return WORLD_DATA.STAFF_OFFICE_WIDTH || 90;
    }
    if (this.player && this.player.room === 'room_career') {
      return WORLD_DATA.CAREER_WIDTH || 60;
    }
    if (this.player && (this.player.room === 'room_secret_history' || this.player.room === 'room_secret_bloom')) {
      return WORLD_DATA.SECRET_HISTORY_WIDTH || 16;
    }
    if (this.player && (this.player.room === 'room_health' || this.player.room === 'room_wee')) {
      return WORLD_DATA.HEALTH_WEE_WIDTH || 20;
    }
    if (this.player && this.player.room === 'room_cafeteria') {
      return WORLD_DATA.CAFETERIA_WIDTH || 42;
    }
    if (this.player && this.player.room === 'room_gym') {
      return WORLD_DATA.GYM_WIDTH || 44;
    }
    if (this.player && this.player.room === 'room_gym_2f') {
      return WORLD_DATA.GYM_2F_WIDTH || 44;
    }
    return WORLD_DATA.MAP_WIDTH || 30;
  }

  getMapHeight() {
    if (this.player && this.player.room === 'hallway') {
      if (this.player.floor === 2) {
        return WORLD_DATA.LIBRARY_HEIGHT || 20;
      }
      if (this.player.floor === 3) {
        return WORLD_DATA.HALLWAY_FLOOR_3_HEIGHT || 15;
      }
      return WORLD_DATA.MAP_HEIGHT || 20;
    }
    if (this.player && this.player.room === 'playground') {
      return WORLD_DATA.PLAYGROUND_HEIGHT || 54;
    }
    if (this.player && this.player.room === 'playground_gym') {
      return WORLD_DATA.GYM_PLAZA_HEIGHT || 50;
    }
    if (this.player && this.player.room === 'playground_memorial') {
      return WORLD_DATA.MEMORIAL_HEIGHT || 50;
    }
    if (this.player && this.player.room === 'room_admin_9f') {
      return WORLD_DATA.ADMIN_9F_HEIGHT || 20;
    }
    if (this.player && (this.player.room === 'room_admin_8f' || (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)))) {
      return WORLD_DATA.ADMIN_8F_HEIGHT || 22;
    }
    if (this.player && this.player.room === 'room_staff_office') {
      return WORLD_DATA.STAFF_OFFICE_HEIGHT || 26;
    }
    if (this.player && (this.player.room === 'room_secret_history' || this.player.room === 'room_secret_bloom')) {
      return WORLD_DATA.SECRET_HISTORY_HEIGHT || 20;
    }
    if (this.player && (this.player.room === 'room_health' || this.player.room === 'room_wee')) {
      return WORLD_DATA.HEALTH_WEE_HEIGHT || 20;
    }
    if (this.player && this.player.room === 'room_cafeteria') {
      return WORLD_DATA.CAFETERIA_HEIGHT || 24;
    }
    if (this.player && this.player.room === 'room_gym') {
      return WORLD_DATA.GYM_HEIGHT || 26;
    }
    if (this.player && this.player.room === 'room_gym_2f') {
      return WORLD_DATA.GYM_2F_HEIGHT || 28;
    }
    return WORLD_DATA.MAP_HEIGHT || 20;
  }

  addFloatingText(text, x, y, color = '#4ade80', fontSize = 16) {
    if (!this.floatingTexts) this.floatingTexts = [];
    const px = x !== undefined ? x : (this.player ? this.player.x + 16 : 0);
    const py = y !== undefined ? y : (this.player ? this.player.y - 12 : 0);
    this.floatingTexts.push({
      text,
      x: px,
      y: py,
      startY: py,
      color,
      fontSize,
      startTime: Date.now(),
      duration: 1200
    });
  }

  setPlantWaterCount(count) {
    this.plantWaterCount = Math.max(0, count || 0);
    try {
      localStorage.setItem('soongsil_plant_water_count', this.plantWaterCount.toString());
    } catch(e) {}
  }

  getPlantStage() {
    const count = this.plantWaterCount || 0;
    if (count >= 2000) return 3;
    if (count >= 1000) return 2;
    if (count >= 100) return 1;
    return 0;
  }

  getNextPlantWaterGoal() {
    const count = this.plantWaterCount || 0;
    if (count < 100) return { current: count, target: 100, stage: 0, nextStage: 1, name: '🌱 아기 새싹' };
    if (count < 1000) return { current: count, target: 1000, stage: 1, nextStage: 2, name: '🌿 무럭무럭 식물' };
    if (count < 2000) return { current: count, target: 2000, stage: 2, nextStage: 3, name: '🌳 거대 생명수' };
    return { current: count, target: 2000, stage: 3, nextStage: 3, name: '🌸 생명의 만개목', max: true };
  }

  drawSecretBloomPortal(x, y) {
    const ctx = this.ctx;
    const t = Date.now() / 1000;
    const pulse = 0.88 + 0.12 * Math.sin(t * 3.5);
    ctx.save();
    ctx.translate(x, y - 4);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34 * pulse);
    glow.addColorStop(0, 'rgba(255, 240, 248, 0.95)');
    glow.addColorStop(0.45, 'rgba(244, 114, 182, 0.65)');
    glow.addColorStop(0.8, 'rgba(251, 191, 36, 0.25)');
    glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 24, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const ang = t * 1.8 + (i * Math.PI * 2) / 6;
      const px = Math.cos(ang) * 20;
      const py = Math.sin(ang) * 26;
      ctx.fillStyle = i % 2 === 0 ? '#fbcfe8' : '#fef08a';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    this.drawSharpLabel(x, y - 34, '🌸 비밀의 길', {
      bgColor: 'rgba(131, 24, 67, 0.9)',
      borderColor: '#fbcfe8',
      textColor: '#ffffff',
      fontSize: 11,
      paddingX: 8,
      height: 18
    });
  }

  renderSecretBloomRoom(cr) {
    const ctx = this.ctx;
    const mapW = this.getMapWidth() * 32;
    const mapH = this.getMapHeight() * 32;
    const t = Date.now() / 1000;

    // Soft enchanted garden floor
    const bgGrad = ctx.createRadialGradient(mapW / 2, mapH * 0.35, 30, mapW / 2, mapH / 2, mapW * 0.75);
    bgGrad.addColorStop(0, '#1f4d3d');
    bgGrad.addColorStop(0.6, '#14372c');
    bgGrad.addColorStop(1, '#0c231c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, mapW, mapH);

    // Stepping stone path from exit (8,16) to altar (8,7)
    for (let ty = 7; ty <= 16; ty++) {
      const px = 8 * 32 + 16;
      const py = ty * 32 + 16;
      ctx.fillStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px, py, 20, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Glowing cherry blossom altar under Dev Note 10
    const ax = 8 * 32;
    const ay = 6 * 32;
    const altarGlow = ctx.createRadialGradient(ax, ay, 8, ax, ay, 72);
    altarGlow.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    altarGlow.addColorStop(0.5, 'rgba(244, 114, 182, 0.22)');
    altarGlow.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = altarGlow;
    ctx.beginPath();
    ctx.arc(ax, ay, 72, 0, Math.PI * 2);
    ctx.fill();

    // Decorative blossom trees along the sides
    const treeSpots = [[2.5, 5], [13.5, 5], [2.5, 11], [13.5, 11], [3, 15.5], [13, 15.5]];
    for (const [tx, ty] of treeSpots) {
      const cx = tx * 32;
      const cy = ty * 32;
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(cx - 5, cy - 2, 10, 18);
      ctx.fillStyle = 'rgba(244, 114, 182, 0.82)';
      ctx.beginPath();
      ctx.arc(cx, cy - 14, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(251, 207, 232, 0.8)';
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 18, 12, 0, Math.PI * 2);
      ctx.arc(cx + 9, cy - 10, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Floating cherry blossom petals
    for (let i = 0; i < 18; i++) {
      const px = ((i * 73 + t * (16 + (i % 5) * 3)) % (mapW - 40)) + 20;
      const py = ((i * 97 + t * (22 + (i % 4) * 5)) % (mapH - 40)) + 20;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(251, 207, 232, 0.85)';
      ctx.beginPath();
      ctx.ellipse(px, py, 4, 2.2, t + i, 0, Math.PI * 2);
      ctx.fill();
    }

    // Render Dev Note 10 on the center altar
    this.drawHighResDevNote(8 * 32, 6 * 32, '📜 떨어진 개발자노트 (제10편)');
  }

  checkCollision(x, y) {
    // Teacher Noclip (공간돌파 무적 벽통과: 브롤볼 경기장 및 모든 장애물 자유 관전/통과)
    if (this.player.noclip) return false;

    // Active Brawl Ball match boundaries & crates apply for regular match players
    if (this.player.room === 'playground' && window.BrawlBall && window.BrawlBall.match && window.BrawlBall.myTeam) {
      if (window.BrawlBall.isCollisionBlocked(this.player.x, this.player.y, x, y)) return true;
    }

    const tileX = Math.floor(x / 32);
    const tileY = Math.floor(y / 32);

    const curMapWidth = this.getMapWidth();
    const curMapHeight = this.getMapHeight();

    // Map bounds
    if (this.player.room === 'hallway' && this.player.floor === 2 && this.isLibrarySecretVoidTile(tileX, tileY)) {
      return false;
    }
    if (tileX < 1 || tileX >= (this.player.room === 'playground_gym' ? curMapWidth : curMapWidth - 1)) return true;
    if (tileY < 1) return true;

    if (this.player.room === 'playground') {
      if (window.BrawlBall && window.BrawlBall.isCollisionBlocked(this.player.x, this.player.y, x, y)) return true;
      // West campus safety fence along tx = 2 (open gate at ty 47..51 leading to Gym Plaza)
      if (tileX < 2 && !(tileY >= 47 && tileY <= 51)) return true;
      if (tileY >= curMapHeight - 1) return true; // bottom fence
      if (tileY <= 2) {
        // Top boundary: Elevator area (x: 78~82, y: 3) and Cafeteria door (x: 84~88, y: 3) are passable
        const isElevator = (tileX >= 78 && tileX <= 82 && tileY >= 3);
        const isCafeteria = (tileX >= 84 && tileX <= 88 && tileY >= 3);
        if (!isElevator && !isCafeteria) return true;
      }
      return false;
    }

    if (this.player.room === 'playground_memorial') {
      if (window.MemorialHillRenderer && typeof window.MemorialHillRenderer.isCollisionBlocked === 'function') {
        return window.MemorialHillRenderer.isCollisionBlocked(x, y);
      }
      return false;
    }

    if (this.player.room === 'room_admin_9f') {
      if (window.AdminTowerRenderer && typeof window.AdminTowerRenderer.isCollisionBlocked === 'function') {
        return window.AdminTowerRenderer.isCollisionBlocked(x, y);
      }
      return false;
    }

    if (this.player.room === 'room_admin_8f') {
      if (window.AdminTowerRenderer && typeof window.AdminTowerRenderer.isCollisionBlocked8F === 'function') {
        return window.AdminTowerRenderer.isCollisionBlocked8F(x, y);
      }
      return false;
    }

    if (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)) {
      return window.AdminTowerFloorsRenderer.isCollisionBlocked(this.player.room, x, y);
    }

    if (this.player.room === 'playground_gym') {
      const yOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
      // Outer boundaries
      if (tileX < 1 || tileX >= curMapWidth) return true;
      if (tileY < 1 || tileY >= curMapHeight - 1) return true;

      // Upper Hilltop Expansion Zone (ty 1..13): 100주년 기념관 분기점 · 등산로 · 숭실고 앞길 · 별관 · 4층 연결통로
      if (tileY < yOff) {
        if (tileX >= 49) {
          if (tileX >= 72) return true; // Locked 숭실중 4층 doorway & right end
          if (tileX >= 69 && tileY >= 4 && tileY <= 10) return false; // Walkable NE connector up to compact 4F Lock
          if (tileX >= 53 && tileY <= 6) return true; // East brick campus annex building
          if (tileX >= 49 && tileX <= 52 && tileY <= 6) return true; // Widened 숭실고 east wing
          if (tileY < 7 || tileY > 10) return true; // South glass overlook railing (ty >= 11)
          return false;
        }
        if (tileX <= 2 && tileY >= 9 && tileY <= 13) return true; // Enlarged traffic island & -45° SW 3층 bollards
        if (tileX <= 2 && tileY >= 6 && tileY <= 8) return false; // Open Lv.15+ portal into playground_memorial!
        if (tileX <= 1) return true;
        if (tileX >= 9 && tileY >= 11) return true; // South scenic overlook railing & cliff
        if (tileX <= 4 && tileY <= 5) return true; // Compact left granite retaining wall
        if (tileX >= 5 && tileX <= 10 && tileY <= 5) return true; // 등산로 (준비 중)
        if (tileX >= 11 && tileX <= 48 && tileY <= 6) return true; // Widened 숭실고 (Lock)
        return false;
      }

      // Lower Playable Gym & Parking Plaza Zone (ty 14..49, localY = ty - 14)
      const localY = tileY - yOff;
      // East gate opening to playground (tx 53..56, localY 28..32) is passable
      if (tileX >= 53 && tileX <= 56 && localY >= 28 && localY <= 32) return false;
      // Right boundary of lower gym plaza (separating playable plaza from east lower playground vista)
      if (tileX >= 56) return true;
      // Left Hillside retaining wall (tx <= 1)
      if (tileX <= 1) return true;
      // Gym Building North Wall (tx >= 9, localY <= 10)
      // Entrance portico is passable between EV Charger & School Bus at tx 45..48, localY >= 9
      if (tileX >= 9 && localY <= 10) {
        if (tileX >= 45 && tileX <= 48 && localY >= 9) return false;
        return true;
      }
      // Granite Columns flanking the entrance
      if ((tileX === 42 || tileX === 51) && (localY === 9 || localY === 10)) {
        return true;
      }
      // Vertical School Bus pushed tight against the right wall (tx: 52..54, localY: 13..19)
      if (tileX >= 52 && tileX <= 54 && localY >= 13 && localY <= 19) return true;
      // Parking bays cars (tx: 11..40, localY: 13..18)
      if (tileX >= 11 && tileX <= 40 && localY >= 13 && localY <= 18) return true;
      // Main gate barrier post at start of uphill road (tx: 7..8, localY: 31..33)
      if ((tileX === 7 || tileX === 8) && localY >= 31 && localY <= 33) return true;
      // Guard teacher beside main gate (tx: 10, localY: 33)
      if (tileX === 10 && localY === 33) return true;
      return false;
    }
    if (this.player.room === 'hallway') {
      if (this.player.floor === 2) {
        return this.checkLibraryFloor2Collision(tileX, tileY);
      }
      if (tileY >= curMapHeight - 1) return true;
      // Top wall boundary except doors
      if (tileY <= 4) {
        const floorData = WORLD_DATA.floors[this.player.floor];
        if (floorData) {
          const isDoor = floorData.rooms.some(r => ((r.id === "room_career" || r.id === "room_staff_office") ? (tileX >= r.doorX - 1 && tileX <= r.doorX + 2) : r.doorX === tileX) && r.doorY === tileY);
          const isElevator = (floorData.elevator && Math.abs(tileX - floorData.elevator.x) <= 1 && tileY >= floorData.elevator.y);
          if (!isDoor && !isElevator) return true;
        }
      }
      // 6층 디벗 수리함 & 분리수거함 장애물 충돌 판정 (가로 4배: 타일 14~18)
      if (this.player.floor === 6 && tileY === 16 && (tileX === 8 || (tileX >= 14 && tileX <= 18))) {
        return true;
      }
      if (this.player.floor === 3 && tileY === 12 && tileX === 21) {
        return true;
      }
    } else {
      // Inside Classroom (room_701 or room_702 or room_staff_office)
      const cr = this.getCurrentClassroomData();

      if (this.player.room === 'room_staff_office') {
        const mapW = this.getMapWidth();
        // 서쪽 앞문 입구(tx: 1..4, ty: 11..13) 및 동쪽 뒷문 입구(tx: mapW-5..mapW-1, ty: 11..13) 통행 허용
        if ((tileX >= 1 && tileX <= 4 && tileY >= 11 && tileY <= 13) ||
            (tileX >= mapW - 5 && tileX <= mapW - 1 && tileY >= 11 && tileY <= 13)) {
          return false;
        }
        if (tileY <= 2 || tileY >= curMapHeight - 2) return true;

        // 소회의실 (tx: 7..28, ty: 3..10) 출입 통제: 8레벨 이상 학생부터 출입 가능 (내부 비밀 보관함은 Lv.10+ 별도 제한 유지)
        if (tileX >= 7 && tileX <= 28 && tileY >= 3 && tileY <= 10) {
          const pLevel = (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.level) || (this.player && this.player.level) || 1;
          const isTeacher = (this.player && this.player.isTeacher) || (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.isTeacher);
          if (!isTeacher && pLevel < 8) {
            const currentTileY = Math.floor(this.player.y / 32);
            const currentTileX = Math.floor(this.player.x / 32);
            const isCurrentlyInside = (currentTileX >= 7 && currentTileX <= 28 && currentTileY >= 3 && currentTileY <= 10);
            if (!isCurrentlyInside) {
              if (!this._lastMeetingRoomNotice || Date.now() - this._lastMeetingRoomNotice > 2500) {
                this._lastMeetingRoomNotice = Date.now();
                if (window.MainApp && typeof window.MainApp.showToast === 'function') {
                  window.MainApp.showToast(`🚫 [소회의실 출입 제한] 8레벨 이상부터 출입할 수 있습니다! (현재: Lv.${pLevel} / 필요: Lv.8)`, 'warning');
                }
              }
              return true;
            }
          }
        }

        if (this.isStaffOfficeWall(tileX, tileY)) return true;
        return false;
      }

      if (this.player.room === 'room_career') {
        // Exit Door area is ALWAYS passable (checked before outer wall clamp)
        if (cr && cr.exitDoor && Math.abs(tileX - cr.exitDoor.x) <= 1 && tileY >= cr.exitDoor.y && tileY <= curMapHeight - 1) {
          return false;
        }
        if (tileY <= 2 || tileY >= curMapHeight - 2) return true;
        if (tileX <= 1 || tileX >= curMapWidth - 2) return true;
        if (this.isCareerRoomWall(tileX, tileY)) return true;
        return false;
      }

      if (this.player.room === 'room_cafeteria') {
        // Exit Door area (tx: 23..25, ty >= 21) is ALWAYS passable
        if (tileX >= 23 && tileX <= 25 && tileY >= 21) {
          return false;
        }
        if (tileY <= 2 || tileY >= curMapHeight - 2) return true;
        if (tileX <= 0 || tileX >= curMapWidth - 1) return true;
        return this.checkCafeteriaCollision(tileX, tileY);
      }

      if (this.player.room === 'room_gym') {
        // Exit Door area (tx: 28..30, ty >= 23) is ALWAYS passable
        if (tileX >= 28 && tileX <= 30 && tileY >= 23) {
          return false;
        }
        if (tileY <= 2 || tileY >= curMapHeight - 2) return true;
        if (tileX <= 0 || tileX >= curMapWidth - 1) return true;
        return this.checkGymInteriorCollision(tileX, tileY);
      }

      if (this.player.room === 'room_gym_2f') {
        // 우측 상단 대기석 전용 1층 출구
        if (tileX >= 38 && tileX <= 41 && tileY >= 3 && tileY <= 5) return false;
        if (tileY <= 2 || tileY >= curMapHeight - 2) return true;
        if (tileX <= 1 || tileX >= curMapWidth - 2) return true;
        // 전폭 안전 바 (Bar): 대기석 ↔ 하단 경기장 진입 완전 차단 (승인된 참가자는 링으로 자동 이동)
        if (tileY === 6) return true;
        // 경기 진행/카운트다운 중에는 링 밖 이탈 차단
        if (window.GymPvpArena && typeof window.GymPvpArena.isLockedInsideRing === 'function' && window.GymPvpArena.isLockedInsideRing()) {
          if (tileX < 9 || tileX > 35 || tileY < 8 || tileY > 22) return true;
        }
        return false;
      }

      // Exit Door area is ALWAYS passable
      if (Math.abs(tileX - cr.exitDoor.x) <= 1 && tileY >= cr.exitDoor.y) {
        return false;
      }

      if (this.player.room === 'room_health') {
        if ((tileX >= 14 && tileX <= 16) && ((tileY >= 6 && tileY <= 7) || (tileY >= 11 && tileY <= 12))) return true;
        if ((tileX >= 5 && tileX <= 7) && (tileY >= 6 && tileY <= 7)) return true;
        if (tileX === 10 && tileY === 4) return true;
        if (tileX === 3 && (tileY === 6 || tileY === 11)) return true;
      }

      if (this.player.room === 'room_wee') {
        if ((tileX >= 5 && tileX <= 7) && (tileY >= 6 && tileY <= 7)) return true;
        if ((tileX >= 14 && tileX <= 16) && ((tileY >= 6 && tileY <= 7) || (tileY >= 11 && tileY <= 12))) return true;
        if (tileX === 3 && (tileY === 6 || tileY === 11)) return true;
      }

      if (tileY >= cr.exitDoor.y + 1) return true; // bottom wall
      if (tileY <= 3) return true; // front blackboard & wall
      if (cr.teacherDesk && tileX === cr.teacherDesk.x && tileY === cr.teacherDesk.y) return true;
      if (cr.acidRain && Math.abs(tileX - cr.acidRain.x) <= 1 && tileY === cr.acidRain.y) return true;
      if (cr.leaderboardBoard && tileX === cr.leaderboardBoard.x && tileY === cr.leaderboardBoard.y) return true;

      for (const d of (cr.desks || [])) {
        if (tileX === d.x && tileY === d.y) return true;
      }
    }

    return false;
  }

  isRoomLockedForPlayer(r) {
    if (!r || !r.locked) return false;
    if (this.player && this.player.isTeacher) return false;
    if (r.requiredLevel && r.requiredLevel > 0) {
      const lv = (window.MainApp && window.MainApp.playerData && Number(window.MainApp.playerData.level)) || (this.player && Number(this.player.level)) || 1;
      return lv < r.requiredLevel;
    }
    return true;
  }

  getCurrentClassroomData() {
    if (this.player.room === 'room_cafeteria' && WORLD_DATA.classroom_cafeteria) return WORLD_DATA.classroom_cafeteria;
    if (this.player.room === 'room_gym' && WORLD_DATA.classroom_gym) return WORLD_DATA.classroom_gym;
    if (this.player.room === 'room_gym_2f' && WORLD_DATA.classroom_gym_2f) return WORLD_DATA.classroom_gym_2f;
    if (this.player.room === 'room_health' && WORLD_DATA.classroom_health) return WORLD_DATA.classroom_health;
    if (this.player.room === 'room_wee' && WORLD_DATA.classroom_wee) return WORLD_DATA.classroom_wee;
    if (this.player.room === 'room_history' && WORLD_DATA.classroom_history) return WORLD_DATA.classroom_history;
    if (this.player.room === 'room_secret_history' && WORLD_DATA.classroom_secret_history) return WORLD_DATA.classroom_secret_history;
    if (this.player.room === 'room_secret_bloom' && WORLD_DATA.classroom_secret_bloom) return WORLD_DATA.classroom_secret_bloom;
    if (this.player.room === 'room_staff_office' && WORLD_DATA.classroom_staff_office) return WORLD_DATA.classroom_staff_office;
    if (this.player.room === 'room_204' && WORLD_DATA.classroom_204) return WORLD_DATA.classroom_204;
    if (this.player.room === 'room_205' && WORLD_DATA.classroom_205) return WORLD_DATA.classroom_205;
    if (this.player.room === 'room_206' && WORLD_DATA.classroom_206) return WORLD_DATA.classroom_206;
    if (this.player.room === 'room_career' && WORLD_DATA.classroom_career) return WORLD_DATA.classroom_career;
    if (this.player.room === 'room_501' && WORLD_DATA.classroom_501) return WORLD_DATA.classroom_501;
    if (this.player.room === 'room_502' && WORLD_DATA.classroom_502) return WORLD_DATA.classroom_502;
    if (this.player.room === 'room_503' && WORLD_DATA.classroom_503) return WORLD_DATA.classroom_503;
    if (this.player.room === 'room_505' && WORLD_DATA.classroom_505) return WORLD_DATA.classroom_505;
    if (this.player.room === 'room_506' && WORLD_DATA.classroom_506) return WORLD_DATA.classroom_506;
    if (this.player.room === 'room_706' && WORLD_DATA.classroom_706) {
      return WORLD_DATA.classroom_706;
    }
    if (this.player.room === 'room_705' && WORLD_DATA.classroom_705) {
      return WORLD_DATA.classroom_705;
    }
    if (this.player.room === 'room_704' && WORLD_DATA.classroom_704) {
      return WORLD_DATA.classroom_704;
    }
    if (this.player.room === 'room_703' && WORLD_DATA.classroom_703) {
      return WORLD_DATA.classroom_703;
    }
    if (this.player.room === 'room_702' && WORLD_DATA.classroom_702) {
      return WORLD_DATA.classroom_702;
    }
    if (this.player.room === 'room_701' && WORLD_DATA.classroom_701) {
      return WORLD_DATA.classroom_701;
    }
    return WORLD_DATA.classroom_701 || WORLD_DATA.classroom;
  }

  checkWarps() {
    if (this.fade.active) return;

    const tileX = Math.floor(this.player.x / 32);
    const tileY = Math.floor(this.player.y / 32);

    if (this.player.room === 'hallway') {
      const floorData = WORLD_DATA.floors[this.player.floor];
      if (!floorData) return;

      // 1. Enter classroom through door
      for (const r of floorData.rooms) {
        const isAtDoor = ((r.id === "room_career" || r.id === "room_staff_office")) ? (tileX >= r.doorX - 1 && tileX <= r.doorX + 2 && r.doorY === tileY) : (r.doorX === tileX && r.doorY === tileY);
        if (isAtDoor) {
          if (r.id === 'room_702' && !this.player.isTeacher) {
            const curHp = this.player.hp !== undefined ? this.player.hp : 100;
            const maxHp = this.player.maxHp || 100;
            const hpRatio = curHp / maxHp;
            if (hpRatio < 0.7) {
              this.player.y = (r.doorY + 1.2) * 32;
              if (!this._lastLockedDoorNotice || Date.now() - this._lastLockedDoorNotice > 2000) {
                this._lastLockedDoorNotice = Date.now();
                const curPct = Math.floor(hpRatio * 100);
                alert(`⚠️ [1학년 2반 입장 불가 - 체력 부족]\n\n"보스방에 입장하기엔 체력이 너무 부족합니다!\n(현재 체력: ${curPct}% / 최소 70% 필요)\n\n복도에서 안전하게 휴식을 취해 체력을 회복(3초당 1 HP)하거나, 가방에서 회복 물약을 마시고 도전하세요!"`);
              }
              return;
            }
          }
          if (this.isRoomLockedForPlayer(r)) {
            this.player.y = (r.doorY + 1.2) * 32;
            if (!this._lastLockedDoorNotice || Date.now() - this._lastLockedDoorNotice > 1500) {
              this._lastLockedDoorNotice = Date.now();
              if (this.onLockedDoorCallback) {
                this.onLockedDoorCallback(r);
              } else {
                alert("🚪 [" + r.name + "]\n\n\"" + (r.lockMessage || "지금은 스포츠(체육) 시간입니다. 타반 학생은 출입금지입니다! ⚽") + "\"");
              }
            }
            return;
          }
          this.triggerFadeWarp(() => {
            this.warpToRoom(r.id, r.name, r.targetX * 32, r.targetY * 32);
          });
          return;
        }
      }

      // 2. Stairs down
      if (floorData.stairsDown && floorData.stairsDown.x === tileX && floorData.stairsDown.y === tileY) {
        this.triggerFadeWarp(() => {
          this.warpToFloor(floorData.stairsDown.targetFloor, floorData.stairsDown.targetX * 32, floorData.stairsDown.targetY * 32);
        });
        return;
      }

      // 3. Stairs up
      if (floorData.stairsUp && floorData.stairsUp.x === tileX && floorData.stairsUp.y === tileY) {
        this.triggerFadeWarp(() => {
          this.warpToFloor(floorData.stairsUp.targetFloor, floorData.stairsUp.targetX * 32, floorData.stairsUp.targetY * 32);
        });
        return;
      }
    } else if (this.player.room === 'playground') {
      const pg = WORLD_DATA.playground;
      const gymGate = (pg && pg.gymGate) || { x: 2, y: 48 };
      // Check if player stepped on the west gym gate (x: 1~3, y: 47~49)
      if (Math.abs(tileX - gymGate.x) <= 1 && tileY >= 47 && tileY <= 51) {
        const pLevel = Number((window.MainApp && window.MainApp.playerData && window.MainApp.playerData.level) || (this.player && this.player.level)) || 1;
        if (!this.player.isTeacher && pLevel < 10) {
          this.player.x = 4.2 * 32;
          if (!this._lastGymNotice || Date.now() - this._lastGymNotice > 2000) {
            this._lastGymNotice = Date.now();
            alert(`🔒 [숭실 체육관 구역 - Lv.10 입장 제한]\n\n"🏛️ 숭실 체육관 및 주차장 구역은 Lv.10 이상부터 입장할 수 있습니다!\n(현재 레벨: Lv.${pLevel} / 필요: Lv.10 이상)"`);
          }
          return;
        }

        // 0.3s fade warp to Gym Plaza
        const gymYOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
        this.triggerFadeWarp(() => {
          this.warpToRoom('playground_gym', '🏛️ 숭실 체육관 & 주차장', 50 * 32, (30 + gymYOff) * 32);
        });
        return;
      }
    } else if (this.player.room === 'playground_gym') {
      const gymYOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
      // Stepping on west hilltop portal leading up to 100th Anniversary Memorial Hill (tx <= 2, ty 6..8, Lv.15+ & Cerberus & Final God)
      if (tileX <= 2 && tileY >= 6 && tileY <= 8 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        const pd = window.MainApp && window.MainApp.playerData;
        const pLv = Number((pd && pd.level) || this.player.level) || 1;
        const isTeacher = !!(this.player.isTeacher || (pd && (pd.isTeacher || pd.studentId === '교사')));
        const hasLv = pLv >= 15;
        const hasCerberus = !!(pd && pd.hasClearedCerberusRaid);
        const hasFinalGod = !!(pd && pd.hasClearedFinalGodRaid);
        if (!isTeacher && !(hasLv && hasCerberus && hasFinalGod)) {
          this.player.x = 3.2 * 32;
          if (window.MainApp && typeof window.MainApp.showGameDialog === 'function') {
            window.MainApp.showGameDialog(
              '🔒 100주년 기념관 언덕길 입장 제한',
              `100주년 기념관 언덕길은 상급 모험가 전용 구역입니다!\n아래 3가지 조건을 모두 달성해야 입장할 수 있습니다.\n\n• ${hasLv ? '✅' : '⬜'} 레벨 Lv.15 이상 (현재 Lv.${pLv})\n• ${hasCerberus ? '✅' : '⬜'} 🐕 케르베로스 협동 레이드 토벌\n• ${hasFinalGod ? '✅' : '⬜'} 💀 기말고사 파멸신 협동 레이드 토벌`,
              '🔒'
            );
          }
          return;
        }
        this.trigger3DTiltWarp('enter', () => {
          this.warpToRoom('playground_memorial', '🏛️ 100주년 기념관 언덕길', 27.0 * 32, 46.2 * 32);
        });
        return;
      }
      // Stepping on east exit gate leading back to soccer field (tx 53..56, ty around 30 + yOff)
      if (tileX >= 53 && tileX <= 56 && Math.abs(tileY - (30 + gymYOff)) <= 2) {
        this.triggerFadeWarp(() => {
          this.warpToRoom('playground', '숭실 운동장', 4 * 32, 48 * 32);
        });
        return;
      }
    } else if (this.player.room === 'playground_memorial') {
      // Stepping on bottom return road leading back to 숭실고 앞길 · 체육관 언덕
      if (tileY >= 48 && tileX >= 23 && tileX <= 31 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        this.trigger3DTiltWarp('exit', () => {
          this.warpToRoom('playground_gym', '🏔️ 언덕 위 (숭실고 · 전망대)', 3.6 * 32, 7.9 * 32);
        });
        return;
      }
    } else if (this.player.room === 'room_admin_9f') {
      // Stepping on east cloud bridge exit returns to 100주년 기념관 언덕길
      if (tileX >= 39 && tileY >= 8 && tileY <= 12 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        this.triggerFadeWarp(() => {
          this.warpToRoom('playground_memorial', '🏛️ 100주년 기념관 언덕길', 19.2 * 32, 8.6 * 32);
        });
        return;
      }
      // Stepping on west 8F stairs descends into 8F combat floor
      if (tileX <= 3 && tileY >= 8 && tileY <= 12 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        this.triggerFadeWarp(() => {
          this.warpToRoom('room_admin_8f', '🌑 행정동 8층 (제1전투구역)', 38.2 * 32, 11.0 * 32);
        });
        return;
      }
    } else if (this.player.room === 'room_admin_8f') {
      // Stepping on east 9F stairs returns to 9F maintenance hub
      if (tileX >= 40 && tileY >= 8 && tileY <= 13 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        this.triggerFadeWarp(() => {
          this.warpToRoom('room_admin_9f', '🏰 행정동 9층', 5.2 * 32, 10.5 * 32);
        });
        return;
      }
      // Stepping on west 7F stairs descends into 7F if boss cleared (or teacher)
      if (tileX <= 3 && tileY >= 9 && tileY <= 13 && (!this._tiltWarpLockUntil || Date.now() >= this._tiltWarpLockUntil)) {
        if (window.MainApp && typeof window.MainApp.canDescendTowerFloor === 'function' && window.MainApp.canDescendTowerFloor(8)) {
          this.triggerFadeWarp(() => {
            this.warpToRoom('room_admin_7f', '🔥 행정동 7층 (룬 용광로)', 38.2 * 32, 10.5 * 32);
          });
          return;
        }
      }
    } else if (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)) {
      const fl = window.AdminTowerFloorsRenderer.getFloorNum(this.player.room);
      const locked = this._tiltWarpLockUntil && Date.now() < this._tiltWarpLockUntil;
      if (!locked && tileX >= 40 && tileY >= 8 && tileY <= 13) {
        const upMap = {
          7: ['room_admin_8f', '🌑 행정동 8층 (제1전투구역)', 5.6 * 32, 11.0 * 32],
          6: ['room_admin_7f', '🔥 행정동 7층 (룬 용광로)', 5.6 * 32, 10.5 * 32],
          5: ['room_admin_6f', '❄️ 행정동 6층 (서리 회랑)', 5.6 * 32, 10.5 * 32],
          4: ['room_admin_5f', '🌿 행정동 5층 (뒤틀린 온실)', 5.6 * 32, 10.5 * 32]
        };
        const u = upMap[fl];
        if (u) {
          this.triggerFadeWarp(() => { this.warpToRoom(u[0], u[1], u[2], u[3]); });
          return;
        }
      }
      if (!locked && tileX <= 3 && tileY >= 8 && tileY <= 13 && fl >= 5) {
        if (window.MainApp && typeof window.MainApp.canDescendTowerFloor === 'function' && window.MainApp.canDescendTowerFloor(fl)) {
          const dnMap = {
            7: ['room_admin_6f', '❄️ 행정동 6층 (서리 회랑)', 38.2 * 32, 10.5 * 32],
            6: ['room_admin_5f', '🌿 행정동 5층 (뒤틀린 온실)', 38.2 * 32, 10.5 * 32],
            5: ['room_admin_4f', '🧟 행정동 4층 (좀비 구역)', 38.2 * 32, 10.5 * 32]
          };
          const d = dnMap[fl];
          if (d) {
            this.triggerFadeWarp(() => { this.warpToRoom(d[0], d[1], d[2], d[3]); });
            return;
          }
        }
      }
    } else if (this.player.room && (this.player.room.startsWith('room_') || this.player.room.startsWith('classroom'))) {
      // 교실 내부에서만 출구 문 밟았을 때 복도로 나가기 실행
      if (this.player.room === 'room_staff_office') {
        const mapW = this.getMapWidth();
        // 6층 교무실: 좌측 앞문 입구(tx <= 2, ty 11..13) 또는 우측 뒷문 입구(tx >= mapW - 3, ty 11..13)로 퇴장
        if ((tileX <= 2 || tileX >= mapW - 3) && tileY >= 11 && tileY <= 13) {
          const exitDoorType = (tileX <= 2) ? 'west' : 'east';
          this.triggerFadeWarp(() => {
            this.exitClassroom(exitDoorType);
          });
        }
      } else if (this.player.room === 'room_career') {
        const cr = this.getCurrentClassroomData();
        const exit = (cr && cr.exitDoor) || { x: 30, y: 17 };
        // 진로실 바닥(y=17) 횡단 시 비의도적 퇴장 방지: 문 바깥(y >= exit.y + 1, 즉 y >= 18)으로 완전히 나갈 때만 퇴장
        if (Math.abs(tileX - exit.x) <= 1 && tileY >= exit.y + 1) {
          this.triggerFadeWarp(() => {
            this.exitClassroom();
          });
        }
      } else if (this.player.room === 'room_gym_2f') {
        if (tileX >= 39 && tileX <= 41 && tileY >= 3 && tileY <= 4) {
          this.triggerFadeWarp(() => {
            this.exitClassroom();
          });
        }
      } else {
        const cr = this.getCurrentClassroomData();
        const exit = (cr && cr.exitDoor) || WORLD_DATA.classroom.exitDoor;
        // 교실 바닥(y=17) 횡단 시 비의도적 퇴장 방지: 문 바깥(y >= exit.y + 1, 즉 y >= 18)으로 완전히 나갈 때만 퇴장
        if (Math.abs(tileX - exit.x) <= 1 && tileY >= exit.y + 1) {
          this.triggerFadeWarp(() => {
            this.exitClassroom();
          });
        }
      }
    }
  }

  exitClassroom(doorType = 'default') {
    if (this.player.isFallen) return; // 기절 상태에서는 교실 밖으로 걸어나갈 수 없음
    if (this.player.room === 'room_career') {
      if (window.MainApp && typeof window.MainApp.resetCareerEscapeProgress === 'function') {
        window.MainApp.resetCareerEscapeProgress();
      }
      this.player.floor = 5;
      const f5 = WORLD_DATA.floors[5];
      const r = f5 && f5.rooms ? f5.rooms.find(rm => rm.id === 'room_career') : null;
      const rx = r ? r.doorX * 32 : 13 * 32;
      const ry = r ? (r.doorY + 2) * 32 : 7 * 32;
      this.warpToRoom('hallway', f5 ? f5.name : '5층 복도', rx, ry);
      return;
    }
    if (this.player.room === 'room_cafeteria') {
      this.warpToRoom('playground', '야외 운동장', 86 * 32, 5 * 32);
      return;
    }
    if (this.player.room === 'room_gym_2f') {
      this.warpToRoom('room_gym', '🏀 체육관 실내 농구장', 3 * 32, 13 * 32);
      return;
    }
    if (this.player.room === 'room_gym') {
      const gymYOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
      this.warpToRoom('playground_gym', '🏛️ 숭실 체육관 & 주차장', 46.5 * 32, (12 + gymYOff) * 32);
      return;
    }
    if (this.player.room === 'room_history') {
      this._lastHistoryHallExitTime = Date.now() + 1500;
      this.warpToRoom('playground', '숭실 운동장', 88 * 32, 52.3 * 32);
      return;
    }
    if (this.player.room === 'room_secret_history') {
      this.warpToRoom('room_history', '🏛️ 숭실역사관', 2 * 32, 10 * 32);
      return;
    }
    if (this.player.room === 'room_secret_bloom') {
      const retFloor = this._secretBloomReturnFloor || 7;
      this.player.floor = retFloor;
      const fl = WORLD_DATA.floors[retFloor] || WORLD_DATA.floors[7];
      const rx = (retFloor === 5 ? 36.5 : 35.5) * 32;
      this.warpToRoom('hallway', fl ? fl.name : `${retFloor}층 복도`, rx, 15.5 * 32);
      return;
    }
    if (this.player.room === 'room_staff_office') {
      this.player.floor = 6;
      const f6 = WORLD_DATA.floors[6];
      let r = null;
      if (f6 && f6.rooms) {
        if (doorType === 'east') {
          r = f6.rooms.find(rm => rm.id === 'room_staff_office' && rm.doorId === 'east');
        } else if (doorType === 'west') {
          r = f6.rooms.find(rm => rm.id === 'room_staff_office' && rm.doorId === 'west');
        }
        if (!r) r = f6.rooms.find(rm => rm.id === 'room_staff_office');
      }
      const rx = r ? (r.doorX + 1) * 32 : 13 * 32;
      const ry = r ? (r.doorY + 2) * 32 : 7 * 32;
      this.warpToRoom('hallway', f6 ? f6.name : '6층 복도', rx, ry);
      return;
    }
    const floorData = WORLD_DATA.floors[this.player.floor] || WORLD_DATA.floors[7];
    const currentRoomInfo = floorData && floorData.rooms ? floorData.rooms.find(r => r.id === this.player.room) : null;
    const returnX = currentRoomInfo ? currentRoomInfo.doorX * 32 : 15 * 32;
    const returnY = currentRoomInfo ? (currentRoomInfo.doorY + 2) * 32 : 10 * 32;
    this.warpToRoom('hallway', floorData ? floorData.name : '7층 복도', returnX, returnY);
  }

  canEnterMemorialHill() {
    const pd = window.MainApp && window.MainApp.playerData;
    const isTeacher = !!(this.player && this.player.isTeacher) || !!(pd && (pd.isTeacher || pd.studentId === '교사'));
    if (isTeacher) return true;
    const pLv = Number((pd && pd.level) || (this.player && this.player.level)) || 1;
    const hasCerberus = !!(pd && pd.hasClearedCerberusRaid);
    const hasFinalGod = !!(pd && pd.hasClearedFinalGodRaid);
    return pLv >= 15 && hasCerberus && hasFinalGod;
  }

  canEnterAdminTower9F() {
    const pd = window.MainApp && window.MainApp.playerData;
    const isTeacher = !!(this.player && this.player.isTeacher) || !!(pd && (pd.isTeacher || pd.studentId === '교사'));
    if (isTeacher) return true;
    const pLv = Number((pd && pd.level) || (this.player && this.player.level)) || 1;
    const titles = (pd && Array.isArray(pd.titles)) ? pd.titles : [];
    const hasColossus = !!(pd && (pd.hasClearedMemorialMidBoss || titles.includes('🏛️ 백년의 수호자') || titles.includes('title_centennial_guardian')));
    return pLv >= 20 && hasColossus;
  }

  warpToRoom(roomId, roomName, x, y) {
    if (roomId === 'playground_memorial' && window.MainApp && window.MainApp.playerData && !this.canEnterMemorialHill()) {
      roomId = 'playground_gym';
      roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
      x = 3.6 * 32;
      y = 7.9 * 32;
    }
    if (['room_admin_9f', 'room_admin_8f', 'room_admin_7f', 'room_admin_6f', 'room_admin_5f', 'room_admin_4f'].includes(roomId) && window.MainApp && window.MainApp.playerData && !this.canEnterAdminTower9F()) {
      if (this.canEnterMemorialHill()) {
        roomId = 'playground_memorial';
        roomName = '🏛️ 100주년 기념관 언덕길';
        x = 19.2 * 32;
        y = 8.6 * 32;
      } else {
        roomId = 'playground_gym';
        roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
        x = 3.6 * 32;
        y = 7.9 * 32;
      }
    }
    if (typeof this.exitTelescopeMode === 'function' && this.isTelescopeActive()) {
      this.exitTelescopeMode(true);
    }
    if (window.SkyShelterPanorama && typeof window.SkyShelterPanorama.isOpen === 'function' && window.SkyShelterPanorama.isOpen()) {
      window.SkyShelterPanorama.close();
    }
    if (!this._insideTiltMidpoint && this.tiltWarp && this.tiltWarp.active) {
      this.cancel3DTiltWarp();
    }
    if (roomId && roomId.startsWith('playground') && roomId !== 'playground_gym' && roomId !== 'playground_memorial') {
      roomId = 'playground';
    }
    if (this.player.room === 'room_career' && roomId !== 'room_career') {
      if (window.MainApp && typeof window.MainApp.resetCareerEscapeProgress === 'function') {
        window.MainApp.resetCareerEscapeProgress();
      }
    }
    if (roomId === 'room_career') {
      if (window.MainApp && typeof window.MainApp.resetCareerEscapeProgress === 'function') {
        window.MainApp.resetCareerEscapeProgress();
      }
    }
    this.player.room = roomId;
    if (roomId === 'playground' || roomId === 'playground_gym' || roomId === 'playground_memorial' || roomId === 'room_cafeteria' || roomId === 'room_gym') this.player.floor = 1;
    else if (roomId === 'room_gym_2f') this.player.floor = 2;
    else if (roomId === 'room_health' || roomId === 'room_wee') this.player.floor = 3;
    else if (roomId === 'room_career') this.player.floor = 5;
    else if (roomId === 'room_staff_office') this.player.floor = 6;
    else if (roomId === 'room_history' || roomId === 'room_secret_history' || roomId === 'room_secret_bloom') this.player.floor = 0;
    else if (roomId === 'room_admin_9f') this.player.floor = 9;
    else if (roomId === 'room_admin_8f') this.player.floor = 8;
    else if (roomId === 'room_admin_7f') this.player.floor = 7;
    else if (roomId === 'room_admin_6f') this.player.floor = 6;
    else if (roomId === 'room_admin_5f') this.player.floor = 5;
    else if (roomId === 'room_admin_4f') this.player.floor = 4;
    this.player.roomName = roomName;
    this.player.x = x;
    this.player.y = y;
    if (this.onLocationChangeCallback) {
      this.onLocationChangeCallback({
        floor: this.player.floor,
        room: this.player.room,
        roomName: this.player.roomName,
        x: this.player.x,
        y: this.player.y
      });
    }
  }

  warpToFloor(floor, x, y) {
    this.player.floor = floor;
    this.player.room = 'hallway';
    this.player.roomName = WORLD_DATA.floors[floor].name;
    this.player.x = x;
    this.player.y = y;
    if (this.onLocationChangeCallback) {
      this.onLocationChangeCallback({
        floor: this.player.floor,
        room: this.player.room,
        roomName: this.player.roomName,
        x: this.player.x,
        y: this.player.y
      });
    }
  }

  // Easter Egg Triggers (주차장 이스터에그 시각 효과)
  triggerBusHornEffect() {
    this.busHornEffectUntil = Date.now() + 1400;
  }

  triggerElectricZapEffect() {
    this.electricZapEffectUntil = Date.now() + 1400;
  }

  // Teacher Instant Teleport (순간이동)
  teleportTo(floor, room, customX = null, customY = null) {
    if (typeof this.exitTelescopeMode === 'function' && this.isTelescopeActive()) {
      this.exitTelescopeMode(true);
    }
    if (window.SkyShelterPanorama && typeof window.SkyShelterPanorama.isOpen === 'function' && window.SkyShelterPanorama.isOpen()) {
      window.SkyShelterPanorama.close();
    }
    if (!this._insideTiltMidpoint && this.tiltWarp && this.tiltWarp.active) {
      this.cancel3DTiltWarp();
    }
    this.triggerFadeWarp(() => {
      this.player.floor = parseInt(floor) || 7;
      if (this.player.isTeacher) {
        this.player.speed = this.player.isDashing ? 7.2 : this.getBaseWalkSpeed();
      }
      if (customX !== null && customY !== null) {
        this.player.room = room || 'hallway';
        this.player.x = customX;
        this.player.y = customY;
        if (room === 'playground') {
          this.player.roomName = '숭실 운동장';
        } else if (room === 'hallway') {
          this.player.roomName = WORLD_DATA.floors[this.player.floor] ? WORLD_DATA.floors[this.player.floor].name : `${this.player.floor}층 복도`;
        } else {
          const fData = WORLD_DATA.floors[this.player.floor];
          const rData = fData && fData.rooms ? fData.rooms.find(r => r.id === this.player.room) : null;
          this.player.roomName = rData ? rData.name : '교실 내부';
        }
      } else if (room === 'playground_soccer') {
        this.player.room = 'playground';
        this.player.roomName = '숭실 운동장 (축구장)';
        this.player.x = 22 * 32; // 천연잔디 축구장 서쪽 구역
        this.player.y = 35 * 32;
      } else if (room === 'playground_basketball') {
        this.player.room = 'playground';
        this.player.roomName = '숭실 운동장 (농구장)';
        this.player.x = 74 * 32; // 우레탄 농구장 센터서클
        this.player.y = 16 * 32;
      } else if (room === 'playground_futsal') {
        this.player.room = 'playground';
        this.player.roomName = '숭실 운동장 (풋살장)';
        this.player.x = 74 * 32; // 인조잔디 풋살장 센터
        this.player.y = 40 * 32;
      } else if (room === 'playground_hilltop') {
        this.player.floor = 1;
        this.player.room = 'playground_gym';
        this.player.roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
        this.player.x = 58 * 32;
        this.player.y = 9.2 * 32;
      } else if (room === 'playground_gate') {
        this.player.floor = 1;
        this.player.room = 'playground_gym';
        this.player.roomName = '🏃 정문 (등교 언덕길 입구)';
        this.player.x = 9.5 * 32;
        this.player.y = 46.5 * 32;
      } else if (room === 'playground_memorial_shelter' || room === 'playground_memorial') {
        if (!this.canEnterMemorialHill()) {
          this.player.floor = 1;
          this.player.room = 'playground_gym';
          this.player.roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
          this.player.x = 3.6 * 32;
          this.player.y = 7.9 * 32;
        } else if (room === 'playground_memorial_shelter') {
          this.player.floor = 1;
          this.player.room = 'playground_memorial';
          this.player.roomName = '🏛️ 100주년 기념관 언덕길';
          this.player.x = 39.2 * 32;
          this.player.y = 34.8 * 32;
        } else {
          this.player.floor = 1;
          this.player.room = 'playground_memorial';
          this.player.roomName = '🏛️ 100주년 기념관 언덕길';
          this.player.x = 27.0 * 32;
          this.player.y = 45.8 * 32;
        }
      } else if (room === 'room_admin_9f') {
        if (!this.canEnterAdminTower9F()) {
          if (this.canEnterMemorialHill()) {
            this.player.floor = 1;
            this.player.room = 'playground_memorial';
            this.player.roomName = '🏛️ 100주년 기념관 언덕길';
            this.player.x = 19.2 * 32;
            this.player.y = 8.6 * 32;
          } else {
            this.player.floor = 1;
            this.player.room = 'playground_gym';
            this.player.roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
            this.player.x = 3.6 * 32;
            this.player.y = 7.9 * 32;
          }
        } else {
          this.player.floor = 9;
          this.player.room = 'room_admin_9f';
          this.player.roomName = '🏰 행정동 9층';
          this.player.x = 36.2 * 32;
          this.player.y = 10.5 * 32;
        }
      } else if (room === 'room_admin_8f' || room === 'room_admin_7f' || room === 'room_admin_6f' || room === 'room_admin_5f' || room === 'room_admin_4f') {
        if (!this.canEnterAdminTower9F()) {
          if (this.canEnterMemorialHill()) {
            this.player.floor = 1;
            this.player.room = 'playground_memorial';
            this.player.roomName = '🏛️ 100주년 기념관 언덕길';
            this.player.x = 19.2 * 32;
            this.player.y = 8.6 * 32;
          } else {
            this.player.floor = 1;
            this.player.room = 'playground_gym';
            this.player.roomName = '🏔️ 언덕 위 (숭실고 · 전망대)';
            this.player.x = 3.6 * 32;
            this.player.y = 7.9 * 32;
          }
        } else {
          const metaMap = {
            room_admin_8f: [8, '🌑 행정동 8층 (제1전투구역)', 38.2 * 32, 11.0 * 32],
            room_admin_7f: [7, '🔥 행정동 7층 (룬 용광로)', 38.2 * 32, 10.5 * 32],
            room_admin_6f: [6, '❄️ 행정동 6층 (서리 회랑)', 38.2 * 32, 10.5 * 32],
            room_admin_5f: [5, '🌿 행정동 5층 (뒤틀린 온실)', 38.2 * 32, 10.5 * 32],
            room_admin_4f: [4, '🧟 행정동 4층 (좀비 구역)', 38.2 * 32, 10.5 * 32]
          };
          const m = metaMap[room];
          this.player.floor = m[0];
          this.player.room = room;
          this.player.roomName = m[1];
          this.player.x = m[2];
          this.player.y = m[3];
        }
      } else if (room === 'playground_gym') {
        const gymYOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
        this.player.floor = 1;
        this.player.room = 'playground_gym';
        this.player.roomName = '🏛️ 숭실 체육관 & 주차장';
        this.player.x = 50 * 32;
        this.player.y = (30 + gymYOff) * 32;
      } else if (room === 'playground') {
        this.player.room = 'playground';
        this.player.roomName = '숭실 운동장';
        this.player.x = 80 * 32;
        this.player.y = 5 * 32;
      } else if (room === 'hallway') {
        this.player.room = 'hallway';
        if (this.player.floor === 2) {
          this.player.x = 16 * 32;
          this.player.y = 5 * 32;
          this.player.roomName = WORLD_DATA.floors[2] ? WORLD_DATA.floors[2].name : '2층 도서관';
        } else if (this.player.floor === 3) {
          this.player.x = 25 * 32;
          this.player.y = 6 * 32;
          this.player.roomName = WORLD_DATA.floors[3] ? WORLD_DATA.floors[3].name : '3층 복도';
        } else {
          this.player.x = 15 * 32;
          this.player.y = 10 * 32;
          this.player.roomName = WORLD_DATA.floors[this.player.floor] ? WORLD_DATA.floors[this.player.floor].name : `${this.player.floor}층 복도`;
        }
      } else if (room === 'room_health') {
        this.player.floor = 3;
        this.player.room = 'room_health';
        this.player.x = 10 * 32;
        this.player.y = 15 * 32;
        this.player.roomName = '🏥 보건실';
      } else if (room === 'room_wee') {
        this.player.floor = 3;
        this.player.room = 'room_wee';
        this.player.x = 10 * 32;
        this.player.y = 15 * 32;
        this.player.roomName = '🕊️ Wee클래스';
      } else if (room === 'room_career') {
        this.player.floor = 5;
        this.player.room = 'room_career';
        this.player.x = 30 * 32;
        this.player.y = 13 * 32;
        this.player.roomName = '🌟 진로상담실';
      } else if (room === 'room_staff_office_meeting') {
        this.player.floor = 6;
        this.player.room = 'room_staff_office';
        this.player.roomName = '☕ 교무실 소회의실';
        this.player.x = 17 * 32;
        this.player.y = 8 * 32;
      } else if (room === 'room_staff_office') {
        this.player.floor = 6;
        this.player.room = 'room_staff_office';
        this.player.x = 45 * 32;
        this.player.y = 13 * 32;
        this.player.roomName = '🏛️ 교무실';
      } else if (room === 'room_cafeteria') {
        this.player.floor = 1;
        this.player.room = 'room_cafeteria';
        this.player.x = 24 * 32;
        this.player.y = 20 * 32;
        this.player.roomName = '🍱 숭실 급식실';
      } else if (room === 'room_gym') {
        this.player.floor = 1;
        this.player.room = 'room_gym';
        this.player.x = 29 * 32;
        this.player.y = 22 * 32;
        this.player.roomName = '🏀 체육관 실내 농구장';
      } else if (room === 'room_gym_2f') {
        this.player.floor = 1;
        this.player.room = 'room_gym_2f';
        this.player.x = 22 * 32;
        this.player.y = 4.8 * 32;
        this.player.roomName = '⚔️ 체육관 2층 쇼다운';
      } else if (room === 'room_history') {
        this.player.floor = 0;
        this.player.room = 'room_history';
        this.player.x = 15 * 32;
        this.player.y = 13 * 32;
        this.player.roomName = '🏛️ 숭실역사관';
      } else if (room === 'room_secret_history') {
        this.player.floor = 0;
        this.player.room = 'room_secret_history';
        this.player.x = 8 * 32;
        this.player.y = 14 * 32;
        this.player.roomName = '🗝️ 숭실 비밀의 서고';
      } else {
        this.player.room = room || 'room_701';
        this.player.x = 15 * 32;
        this.player.y = 13 * 32;
        const fData = WORLD_DATA.floors[this.player.floor];
        const rData = fData && fData.rooms ? fData.rooms.find(r => r.id === this.player.room) : null;
        this.player.roomName = rData ? rData.name : '교실 내부';
      }
      if (this.player.room === 'playground' || this.player.room === 'playground_gym' || this.player.room === 'playground_memorial' || this.player.room === 'room_cafeteria' || this.player.room === 'room_gym') this.player.floor = 1;
      else if (this.player.room === 'room_health' || this.player.room === 'room_wee') this.player.floor = 3;
      else if (this.player.room === 'room_career') this.player.floor = 5;
      else if (this.player.room === 'room_staff_office') this.player.floor = 6;
      else if (this.player.room === 'room_history' || this.player.room === 'room_secret_history') this.player.floor = 0;
      else if (this.player.room === 'room_secret_bloom') this.player.floor = 0;
      else if (this.player.room === 'room_gym_2f') this.player.floor = 2;
      else if (this.player.room === 'room_admin_9f') this.player.floor = 9;
      else if (this.player.room === 'room_admin_8f') this.player.floor = 8;
      else if (this.player.room === 'room_admin_7f') this.player.floor = 7;
      else if (this.player.room === 'room_admin_6f') this.player.floor = 6;
      else if (this.player.room === 'room_admin_5f') this.player.floor = 5;
      else if (this.player.room === 'room_admin_4f') this.player.floor = 4;
      if (this.onLocationChangeCallback) {
        this.onLocationChangeCallback({
          floor: this.player.floor,
          room: this.player.room,
          roomName: this.player.roomName,
          x: this.player.x,
          y: this.player.y
        });
      }
    });
  }

  checkNearbyInteractable() {
    if (this.player.isFallen) {
      this.activeInteractable = null;
      const promptEl = document.getElementById('interaction-prompt');
      if (promptEl) promptEl.classList.add('hidden');
      return;
    }

    let closest = null;
    let minDist = Infinity;
    const multiQuestNpcIds = ['npc_librarian', 'npc_nurse', 'npc_counselor_wee', 'npc_cafeteria_teacher', 'npc_teacher_pe_grade2'];

    if (this.player.room === 'hallway') {
      const floorData = WORLD_DATA.floors[this.player.floor];
      if (floorData) {
        // NPCs
        if (floorData.npcs) {
          for (const npc of floorData.npcs) {
            const npcAnchorX = (npc.id === 'npc_librarian') ? (npc.x + 0.5) * 32 : npc.x * 32;
            const npcAnchorY = (npc.id === 'npc_librarian') ? (npc.y + 1.0) * 32 : npc.y * 32;
            const dist = Math.hypot(npcAnchorX - this.player.x, npcAnchorY - this.player.y);
            const qLookupId = multiQuestNpcIds.includes(npc.id) ? npc.id : (npc.questId || npc.id);
            const qStatus = (npc.questId && window.MainApp && typeof window.MainApp.getTeacherQuestStatus === 'function')
              ? window.MainApp.getTeacherQuestStatus(qLookupId)
              : null;
            let prompt = `대화하기 (${npc.name})`;
            if (qStatus === 'locked') {
              prompt = `🔒 의뢰 잠김 · 레벨 부족`;
            } else if (qStatus === 'available') {
              prompt = `📜 퀘스트 수락 [ ! ]`;
            } else if (qStatus === 'in_progress') {
              prompt = `📋 퀘스트 진행 확인 [ ? ]`;
            } else if (qStatus === 'completed') {
              prompt = `🎉 퀘스트 완료 & 보상 수령 [ ? ]`;
            }
            const interactRadius = (npc.id === 'npc_librarian' ? 108 : (npc.questId ? 75 : 64));
            if (dist < interactRadius && dist < minDist) {
              closest = { type: 'npc', data: npc, name: npc.name, prompt: prompt };
              minDist = dist;
            }
          }
        }
        // Objects
        if (floorData.interactive) {
          for (const obj of floorData.interactive) {
            if (obj.noInteract || !obj.prompt) continue;
            if (obj.type === 'mystery_menu_clue3') {
              if (!window.MainApp || typeof window.MainApp.isMysteryMenuClueActive !== 'function' || !window.MainApp.isMysteryMenuClueActive(3)) {
                continue;
              }
            }
            let dist;
            if (obj.type === 'recycle_bin') {
              const clampedX = Math.max(obj.x * 32, Math.min(this.player.x, (obj.x + 4.5) * 32));
              dist = Math.hypot(clampedX - this.player.x, (obj.y + 0.5) * 32 - this.player.y);
            } else {
              dist = Math.hypot(obj.x * 32 - this.player.x, obj.y * 32 - this.player.y);
            }
            if (dist < 64 && dist < minDist) {
              if (obj.type === 'portal_secret_bloom' && this.getPlantStage() < 3) continue;
              if (obj.type === 'dev_note_9') {
                const ptx = Math.floor(this.player.x / 32);
                const d9Exact = Math.hypot(this.player.x - (obj.x * 32 + 16), this.player.y - (obj.y * 32 + 16));
                if (ptx !== obj.x || d9Exact > 36) continue;
              }
              if (obj.type === 'plant_zone') {
                const goal = this.getNextPlantWaterGoal();
                const prog = goal.max ? '만개 완료!' : `${goal.current}/${goal.target}💧`;
                closest = {
                  type: obj.type,
                  data: obj,
                  name: (this.player && this.player.isTeacher) ? `${goal.name} (${prog})` : goal.name,
                  prompt: '물 주기 💧'
                };
              } else {
                closest = { type: obj.type, data: obj, name: obj.name, prompt: obj.prompt };
              }
              minDist = dist;
            }
          }
        }
        // Central Elevator (지상 운동장 이동)
        if (floorData.elevator) {
          const eDist = Math.hypot(floorData.elevator.x * 32 - this.player.x, (floorData.elevator.y + 1.5) * 32 - this.player.y);
          if (eDist < 64 && eDist < minDist) {
            const status = this.getElevatorStatus();
            closest = {
              type: 'elevator',
              name: status.name,
              prompt: status.prompt
            };
            minDist = eDist;
          }
        }
        // School Mascot Puppy (숭실이 - 7층 1학년 복도 전용 조작법 가이드)
        if (this.mascots && (this.player.floor === 7 || !this.player.floor)) {
          for (const m of this.mascots) {
            const dist = Math.hypot(m.x * 32 - this.player.x, m.y * 32 - this.player.y);
            if (dist < 64 && dist < minDist) {
              closest = {
                type: 'mascot',
                data: m,
                name: m.name,
                prompt: `조작법 배우기 (${m.name})`
              };
              minDist = dist;
            }
          }
        }
        // Locked Classroom Doors in Hallway
        if (floorData.rooms) {
          for (const r of floorData.rooms) {
            if (this.isRoomLockedForPlayer(r)) {
              const dDist = Math.hypot(r.doorX * 32 - this.player.x, (r.doorY + 0.5) * 32 - this.player.y);
              if (dDist < 54 && dDist < minDist) {
                closest = {
                  type: 'locked_door',
                  data: r,
                  name: `🚪 ${r.name}`,
                  prompt: `문 열기 (${r.name})`
                };
                minDist = dDist;
              }
            }
          }
        }
      }
    } else if (this.player.room === 'playground_memorial') {
      const memData = WORLD_DATA.playground_memorial;
      if (memData) {
        if (Array.isArray(memData.memorialMonsters)) {
          for (const mob of memData.memorialMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 54 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
        const memSpots = [
          { obj: memData.midBoss, radius: 92 },
          { obj: memData.weaponForge, radius: 84 },
          { obj: memData.craftPotion, radius: 74 },
          { obj: memData.craftAccessory, radius: 74 },
          { obj: memData.skyTelescope, radius: 74 },
          { obj: memData.devNote8, radius: 64 },
          { obj: memData.teleportNpc, radius: 74 },
          { obj: memData.gazeboRest, radius: 108 },
          { obj: memData.hallEntrance, radius: 96 },
          { obj: memData.skybridge9f, radius: 84 },
          { obj: memData.returnGate, radius: 84 }
        ];
        for (const s of memSpots) {
          if (!s.obj) continue;
          const d = Math.hypot(s.obj.x * 32 - this.player.x, s.obj.y * 32 - this.player.y);
          if (d < s.radius && d < minDist) {
            closest = { type: s.obj.type, id: s.obj.id, category: s.obj.category, data: s.obj, name: s.obj.name, prompt: s.obj.prompt };
            minDist = d;
          }
        }
      }
    } else if (this.player.room === 'room_admin_9f') {
      const a9Data = WORLD_DATA.room_admin_9f;
      if (a9Data && Array.isArray(a9Data.interactive)) {
        for (const obj of a9Data.interactive) {
          const d = Math.hypot(obj.x * 32 - this.player.x, obj.y * 32 - this.player.y);
          if (d < 86 && d < minDist) {
            closest = { type: obj.type, id: obj.id, category: obj.category, data: obj, name: obj.name, prompt: obj.prompt };
            minDist = d;
          }
        }
      }
    } else if (this.player.room === 'room_admin_8f' || (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room))) {
      const aData = WORLD_DATA[this.player.room];
      if (aData) {
        if (Array.isArray(aData.monsters)) {
          for (const mob of aData.monsters) {
            if (mob.defeated) continue;
            const mRad = mob.isTowerBoss ? 76 : 58;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, mob.y * 32 - this.player.y);
            if (mDist < mRad && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: mob.isTowerBoss ? `${mob.towerFloor || 8}층 보스 도전하기` : '1:1 전투 시작'
              };
              minDist = mDist;
            }
          }
        }
        if (Array.isArray(aData.interactive)) {
          for (const obj of aData.interactive) {
            const d = Math.hypot(obj.x * 32 - this.player.x, obj.y * 32 - this.player.y);
            if (d < 86 && d < minDist) {
              closest = { type: obj.type, id: obj.id, category: obj.category, data: obj, name: obj.name, prompt: obj.prompt };
              minDist = d;
            }
          }
        }
      }
    } else if (this.player.room === 'playground_gym') {
      const gymData = WORLD_DATA.playground_gym;
      const yOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
      if (gymData) {
        // 0. Upper Hilltop Locked Entrances (5 spots — clean SPACE prompt, zero floating map labels!)
        if (Array.isArray(gymData.hilltopLocks)) {
          for (const lockSpot of gymData.hilltopLocks) {
            const lDist = Math.hypot(lockSpot.x * 32 - this.player.x, lockSpot.y * 32 - this.player.y);
            if (lDist < 76 && lDist < minDist) {
              closest = {
                type: 'hilltop_lock',
                id: lockSpot.id,
                icon: lockSpot.icon || '🔒',
                name: lockSpot.name,
                prompt: lockSpot.prompt,
                dialogTitle: lockSpot.dialogTitle,
                dialogBody: lockSpot.dialogBody
              };
              minDist = lDist;
            }
          }
        }
        if (gymData.devNote4) {
          const dn4Dist = Math.hypot((gymData.devNote4.x + 0.5) * 32 - this.player.x, (gymData.devNote4.y + 0.5) * 32 - this.player.y);
          if (dn4Dist < 68 && dn4Dist < minDist) {
            closest = {
              type: 'dev_note_4',
              data: gymData.devNote4,
              name: gymData.devNote4.name || '📜 떨어진 개발자노트 (제6편)',
              prompt: gymData.devNote4.prompt || '개발자노트 6편 읽기'
            };
            minDist = dn4Dist;
          }
        }
        // 1. Exit gate back to playground
        if (gymData.exitGate) {
          const egDist = Math.hypot(gymData.exitGate.x * 32 - this.player.x, gymData.exitGate.y * 32 - this.player.y);
          if (egDist < 64 && egDist < minDist) {
            closest = {
              type: 'gym_exit_gate',
              name: gymData.exitGate.name,
              prompt: gymData.exitGate.prompt
            };
            minDist = egDist;
          }
        }
        // 2. Gym main entrance
        if (gymData.gymEntrance) {
          const geDist = Math.hypot(gymData.gymEntrance.x * 32 - this.player.x, (gymData.gymEntrance.y + 1) * 32 - this.player.y);
          if (geDist < 64 && geDist < minDist) {
            closest = {
              type: 'gym_entrance',
              name: gymData.gymEntrance.name,
              prompt: gymData.gymEntrance.prompt
            };
            minDist = geDist;
          }
        }
        // 3. School bus (이스터에그: 평상시 안내 프롬프트 숨김 처리 - 버스 외곽 거리 계산)
        if (gymData.schoolBus) {
          const sbDx = Math.max(0, Math.abs(this.player.x - 53.3 * 32) - 1.3 * 32);
          const sbDy = Math.max(0, Math.abs(this.player.y - (15.75 + yOff) * 32) - 2.75 * 32);
          const sbDist = Math.hypot(sbDx, sbDy);
          if (sbDist < 48 && sbDist < minDist) {
            closest = {
              type: 'gym_school_bus',
              name: gymData.schoolBus.name,
              prompt: gymData.schoolBus.prompt || '',
              hiddenPrompt: true
            };
            minDist = sbDist;
          }
        }
        // 4. EV charger (이스터에그: 평상시 안내 프롬프트 숨김 처리 - 충전 베이 6 외곽 거리 계산)
        if (gymData.evCharger) {
          const evDx = Math.max(0, Math.abs(this.player.x - 38.8 * 32) - 1.8 * 32);
          const evDy = Math.max(0, Math.abs(this.player.y - (15.5 + yOff) * 32) - 2.8 * 32);
          const evDist = Math.hypot(evDx, evDy);
          if (evDist < 48 && evDist < minDist) {
            closest = {
              type: 'gym_ev_charger',
              name: gymData.evCharger.name,
              prompt: gymData.evCharger.prompt || '',
              hiddenPrompt: true
            };
            minDist = evDist;
          }
        }
        // 5. Teacher Luxury Sedan & Parked Cars (교직원 럭셔리 세단 이스터에그)
        if (gymData.teacherCar) {
          const carBayXs = [13.1, 18.1, 23.1, 28.1, 33.1];
          let closestCarDist = 99999;
          for (const cx of carBayXs) {
            const carDx = Math.max(0, Math.abs(this.player.x - cx * 32) - 1.3 * 32);
            const carDy = Math.max(0, Math.abs(this.player.y - (16.0 + yOff) * 32) - 2.5 * 32);
            const cDist = Math.hypot(carDx, carDy);
            if (cDist < closestCarDist) closestCarDist = cDist;
          }
          if (closestCarDist < 52 && closestCarDist < minDist) {
            closest = {
              type: 'gym_teacher_car',
              name: gymData.teacherCar.name || '🚗 교직원 럭셔리 세단',
              prompt: gymData.teacherCar.prompt || '',
              hiddenPrompt: true
            };
            minDist = closestCarDist;
          }
        }
        // 6. 숭실고 체육선생님 (주차장 1분 체력장)
        if (gymData.peTeacher) {
          const peDist = Math.hypot(gymData.peTeacher.x * 32 - this.player.x, (gymData.peTeacher.y + 0.5) * 32 - this.player.y);
          if (peDist < 56 && peDist < minDist) {
            closest = {
              type: 'gym_pe_teacher',
              name: gymData.peTeacher.name || '👨‍🏫 숭실고 체육선생님',
              prompt: gymData.peTeacher.prompt || '체력 단련 도전하기'
            };
            minDist = peDist;
          }
        }
        // 7. 배움터 지킴이 선생님 (정문 오른쪽 언덕길 미니게임)
        if (gymData.guardTeacher) {
          const gDist = Math.hypot(gymData.guardTeacher.x * 32 - this.player.x, (gymData.guardTeacher.y + 0.5) * 32 - this.player.y);
          if (gDist < 60 && gDist < minDist) {
            closest = {
              type: 'gym_guard_teacher',
              name: gymData.guardTeacher.name || '👮 배움터 지킴이 선생님',
              prompt: gymData.guardTeacher.prompt || '언덕길 오르기'
            };
            minDist = gDist;
          }
        }
        if (gymData.leaderboardBoard) {
          const lbDist = Math.hypot(gymData.leaderboardBoard.x * 32 - this.player.x, (gymData.leaderboardBoard.y + 0.5) * 32 - this.player.y);
          if (lbDist < 76 && lbDist < minDist) {
            closest = {
              type: 'leaderboard',
              data: gymData.leaderboardBoard,
              name: gymData.leaderboardBoard.name,
              prompt: gymData.leaderboardBoard.prompt
            };
            minDist = lbDist;
          }
        }
        // 8. 🏀 분실된 수업용 농구공 (죠스동 선생님 Lv.14 정돈 퀘스트 - 축구부 버스 오른쪽: 버스 히트박스보다 우선 인식)
        if (gymData.lostGymBall && (!window.MainApp || typeof window.MainApp.isQuestGymBallCollected !== 'function' || !window.MainApp.isQuestGymBallCollected())) {
          const lbDist = Math.hypot((gymData.lostGymBall.x + 0.5) * 32 - this.player.x, (gymData.lostGymBall.y + 0.5) * 32 - this.player.y);
          if (lbDist < 96 && (lbDist < minDist || (closest && closest.type === 'gym_school_bus'))) {
            closest = {
              type: 'quest_lost_gym_ball',
              data: gymData.lostGymBall,
              name: gymData.lostGymBall.name || '🏀 분실된 수업용 농구공',
              prompt: gymData.lostGymBall.prompt || '분실된 수업용 농구공 회수하기'
            };
            minDist = lbDist;
          }
        }
      }
    } else if (this.player.room === 'playground') {
      const pg = WORLD_DATA.playground;
      if (pg) {
        // 1. Elevator back to 1F Hallway
        if (pg.elevator) {
          const eDist = Math.hypot(pg.elevator.x * 32 - this.player.x, (pg.elevator.y + 1.5) * 32 - this.player.y);
          if (eDist < 64 && eDist < minDist) {
            closest = { type: 'elevator', name: '중앙 엘리베이터', prompt: '엘리베이터 층 선택' };
            minDist = eDist;
          }
        }
        // 2. Cafeteria entrance
        if (pg.cafeteria) {
          const cDist = Math.hypot(pg.cafeteria.x * 32 - this.player.x, (pg.cafeteria.y + 1.5) * 32 - this.player.y);
          if (cDist < 64 && cDist < minDist) {
            closest = { type: 'cafeteria', name: '학생 급식실', prompt: '급식실 입장' };
            minDist = cDist;
          }
        }
        // 2-E. Gym Gate to West (체육관 & 주차장 게이트: x: 2, y: 35)
        if (pg.gymGate) {
          const gDist = Math.hypot(pg.gymGate.x * 32 - this.player.x, (pg.gymGate.y + 0.5) * 32 - this.player.y);
          if (gDist < 64 && gDist < minDist) {
            const pLevel = Number((window.MainApp && window.MainApp.playerData && window.MainApp.playerData.level) || (this.player && this.player.level)) || 1;
            const canEnterGymPlaza = !!(this.player.isTeacher || pLevel >= 10);
            closest = {
              type: 'gym_gate',
              data: pg.gymGate,
              name: pg.gymGate.name || '🚗 숭실 체육관 & 주차장 진입 게이트',
              prompt: canEnterGymPlaza ? '체육관 & 주차장 진입' : '체육관 & 주차장 게이트'
            };
            minDist = gDist;
          }
        }
        // 2-D. History Hall Entrance (숭실역사관 입구: x: 87, y: 52)
        if (pg.historyHall && (!this._lastHistoryHallExitTime || Date.now() > this._lastHistoryHallExitTime)) {
          const hDist = Math.hypot(pg.historyHall.x * 32 - this.player.x, (pg.historyHall.y + 0.5) * 32 - this.player.y);
          if (hDist < 64 && hDist < minDist) {
            const pLevel = Number((window.MainApp && window.MainApp.playerData && window.MainApp.playerData.level) || (this.player && this.player.level)) || 1;
            const canEnterHistory = !!(this.player.isTeacher || pLevel >= 8);
            closest = {
              type: 'history_hall',
              data: pg.historyHall,
              name: pg.historyHall.name || '🏛️ 숭실역사관',
              prompt: canEnterHistory ? '🏛️ 숭실역사관 입장' : '🏛️ 숭실역사관'
            };
            minDist = hDist;
          }
        }

        // 2-B. Store (매점)
        if (pg.store) {
          const sDist = Math.hypot(pg.store.x * 32 - this.player.x, (pg.store.y + 0.5) * 32 - this.player.y);
          if (sDist < 64 && sDist < minDist) {
            closest = { type: 'store', name: pg.store.name || '매점', prompt: pg.store.prompt || '매점 이용하기 (구매 · 매각)' };
            minDist = sDist;
          }
        }
        // 2-C. Title Exchange (호칭 교환소)
        if (pg.titleExchange) {
          const tDist = Math.hypot(pg.titleExchange.x * 32 - this.player.x, (pg.titleExchange.y + 0.5) * 32 - this.player.y);
          if (tDist < 64 && tDist < minDist) {
            closest = { type: 'title_exchange', name: pg.titleExchange.name || '🏅 호칭 교환소', prompt: pg.titleExchange.prompt || '호칭 교환' };
            minDist = tDist;
          }
        }
        // 2-D. Brawl Ball Coach (3v3 브롤볼 코치)
        if (pg.brawlCoach) {
          const bcDist = Math.hypot(pg.brawlCoach.x * 32 - this.player.x, (pg.brawlCoach.y + 0.5) * 32 - this.player.y);
          if (bcDist < 64 && bcDist < minDist) {
            closest = {
              type: 'brawl_coach',
              data: pg.brawlCoach,
              name: pg.brawlCoach.name || '⚽ 브롤볼 코치',
              prompt: pg.brawlCoach.prompt || '3v3 브롤볼 참가 신청'
            };
            minDist = bcDist;
          }
        }
        // 2-E. Kim Mi-jin Art Quest Sketchbook (운동장 벤치 왼쪽편: x: 24, y: 16)
        if (pg.sketchbook) {
          if (!window.MainApp || typeof window.MainApp.isQuestSketchbookCollected !== 'function' || !window.MainApp.isQuestSketchbookCollected()) {
            const sbDist = Math.hypot((pg.sketchbook.x + 0.5) * 32 - this.player.x, (pg.sketchbook.y + 0.5) * 32 - this.player.y);
            if (sbDist < 64 && sbDist < minDist) {
              closest = {
                type: 'quest_kimmijin_book',
                data: pg.sketchbook,
                name: pg.sketchbook.name || '🎨 김진믜의 풍경화 스케치북',
                prompt: pg.sketchbook.prompt || '스케치북 회수하기'
              };
              minDist = sbDist;
            }
          }
        }
        // 2-G. 2004 Time Capsule & 4 Bleacher Clues
        if (pg.timeCapsule) {
          const tcDist = Math.hypot((pg.timeCapsule.x + 0.5) * 32 - this.player.x, (pg.timeCapsule.y + 0.5) * 32 - this.player.y);
          if (tcDist < 64 && tcDist < minDist) {
            closest = {
              type: 'time_capsule',
              data: pg.timeCapsule,
              name: pg.timeCapsule.name || '🕰️ [2004년] 선배들의 비밀 타임캡슐',
              prompt: pg.timeCapsule.prompt || '타임캡슐 조사'
            };
            minDist = tcDist;
          }
        }
        for (let i = 1; i <= 4; i++) {
          const isClueUnlocked = (!window.MainApp || typeof window.MainApp.isCapsuleClueUnlocked !== 'function' || window.MainApp.isCapsuleClueUnlocked(i));
          if (!isClueUnlocked) continue;
          const clue = pg['capsuleClue' + i];
          if (clue) {
            const clDist = Math.hypot((clue.x + 0.5) * 32 - this.player.x, (clue.y + 0.5) * 32 - this.player.y);
            if (clDist < 64 && clDist < minDist) {
              closest = {
                type: 'capsule_clue',
                data: clue,
                name: clue.name || ('📜 [단서 ' + i + '] 스탠드 쪽지'),
                prompt: clue.prompt || '단서 쪽지 읽기'
              };
              minDist = clDist;
            }
          }
        }
        // 2-F. Library Missing Book on Playground Bleachers
        if (pg.libraryBook) {
          if (!window.MainApp || typeof window.MainApp.isQuestLibBookPgCollected !== 'function' || !window.MainApp.isQuestLibBookPgCollected()) {
            const lbDist = Math.hypot((pg.libraryBook.x + 0.5) * 32 - this.player.x, (pg.libraryBook.y + 0.5) * 32 - this.player.y);
            if (lbDist < 64 && lbDist < minDist) {
              closest = {
                type: 'quest_library_book_pg',
                data: pg.libraryBook,
                name: pg.libraryBook.name || '📘 [대출도서] 운동장 스탠드에 떨어진 소설책',
                prompt: pg.libraryBook.prompt || '소설책 회수하기'
              };
              minDist = lbDist;
            }
          }
        }
        // 2-G. Mystery Quest A Clue 2 (운동장 매점 앞 목격자 음성 메모)
        if (pg.mysteryMenuClue2) {
          if (window.MainApp && typeof window.MainApp.isMysteryMenuClueActive === 'function' && window.MainApp.isMysteryMenuClueActive(2)) {
            const mcDist = Math.hypot((pg.mysteryMenuClue2.x + 0.5) * 32 - this.player.x, (pg.mysteryMenuClue2.y + 0.5) * 32 - this.player.y);
            if (mcDist < 64 && mcDist < minDist) {
              closest = {
                type: 'mystery_menu_clue2',
                data: pg.mysteryMenuClue2,
                name: pg.mysteryMenuClue2.name || '🎧 [단서 2] 매점 앞 목격자의 음성 메모',
                prompt: pg.mysteryMenuClue2.prompt || '목격자 음성 단서 듣기'
              };
              minDist = mcDist;
            }
          }
        }
        // 2-H. Mystery Quest B Clue 3 (운동장 타임캡슐 앞 편지 마지막 조각)
        if (pg.mysteryLetterClue3) {
          if (window.MainApp && typeof window.MainApp.isMysteryLetterClueActive === 'function' && window.MainApp.isMysteryLetterClueActive(3)) {
            const lcDist = Math.hypot((pg.mysteryLetterClue3.x + 0.5) * 32 - this.player.x, (pg.mysteryLetterClue3.y + 0.5) * 32 - this.player.y);
            if (lcDist < 64 && lcDist < minDist) {
              closest = {
                type: 'mystery_letter_clue3',
                data: pg.mysteryLetterClue3,
                name: pg.mysteryLetterClue3.name || '✉️ [단서 3] 스탠드 타임캡슐 앞 편지 조각',
                prompt: pg.mysteryLetterClue3.prompt || '편지 마지막 조각 조사하기'
              };
              minDist = lcDist;
            }
          }
        }
        // 2-I. Rain Weather Treasure Puddles (운동장 5후보 중 랜덤 2곳)
        if (window.CampusWeather && typeof window.CampusWeather.getActiveUnclaimedPuddles === 'function') {
          const activePuddles = window.CampusWeather.getActiveUnclaimedPuddles();
          for (const puddle of activePuddles) {
            const pDist = Math.hypot((puddle.x + 0.5) * 32 - this.player.x, (puddle.y + 0.5) * 32 - this.player.y);
            if (pDist < 64 && pDist < minDist) {
              closest = {
                type: 'weather_puddle',
                data: puddle,
                name: '💧 반짝이는 빗물 웅덩이',
                prompt: '웅덩이 조사하기'
              };
              minDist = pDist;
            }
          }
        }
        // 3. Playground Boss (축구장 서쪽 골대 앞 신규 보스 레이드)
        const rawSoccerBossName = String((window.BOSS_CONFIG && window.BOSS_CONFIG.name) || '');
        const isSoccerRaid = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active && !rawSoccerBossName.includes('골렘'));
        const cleanSoccerBossName = rawSoccerBossName.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '').trim();
        const soccerBossObj = isSoccerRaid ? {
          id: 'boss_soccer_raid',
          type: 'boss_raid',
          x: 18,
          y: 35,
          name: rawSoccerBossName || '보스',
          prompt: cleanSoccerBossName ? `${cleanSoccerBossName} 레이드` : '보스 레이드'
        } : null;
        if (soccerBossObj) {
          const bossHitRadius = (rawSoccerBossName.includes('나태') || rawSoccerBossName.includes('거인') || rawSoccerBossName.toLowerCase().includes('sloth')) ? 132 : 114;
          const bDist = Math.hypot((soccerBossObj.x + 0.5) * 32 - this.player.x, (soccerBossObj.y + 0.5) * 32 - this.player.y);
          if (bDist < bossHitRadius && bDist < minDist) {
            closest = {
              type: 'boss_raid',
              data: soccerBossObj,
              name: soccerBossObj.name,
              prompt: soccerBossObj.prompt || '보스 레이드'
            };
            minDist = bDist;
          }
        }
        // 4. Basketball Monsters (1:1 퀴즈 배틀)
        if (pg.basketballMonsters) {
          for (const mob of pg.basketballMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 48 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
        // 5. Futsal Monsters (1:1 퀴즈 배틀)
        if (pg.futsalMonsters) {
          for (const mob of pg.futsalMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 48 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
        if (false) {
          for (const mob of pg.basketballMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 48 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
      }
    } else {
      // Inside Classroom (room_701: 노가다 채집장 / room_702: 보스 레이드 / room_703: 컴퓨터실 산성비)
      const cr = this.getCurrentClassroomData();
      if (cr.npcs) {
        for (const npc of cr.npcs) {
          const nDist = Math.hypot(npc.x * 32 - this.player.x, npc.y * 32 - this.player.y);
          const qLookupId = multiQuestNpcIds.includes(npc.id) ? npc.id : (npc.questId || npc.id);
          const qStatus = (npc.questId && window.MainApp && typeof window.MainApp.getTeacherQuestStatus === 'function')
            ? window.MainApp.getTeacherQuestStatus(qLookupId)
            : null;
          let prompt = `대화하기 (${npc.name})`;
          if (qStatus === 'locked') {
            prompt = `🔒 의뢰 잠김 · 레벨 부족`;
          } else if (qStatus === 'available') {
            prompt = `📜 퀘스트 수락 [ ! ]`;
          } else if (qStatus === 'in_progress') {
            prompt = `📋 퀘스트 진행 확인 [ ? ]`;
          } else if (qStatus === 'completed') {
            prompt = `🎉 퀘스트 완료 & 보상 수령 [ ? ]`;
          }
          const interactRadius = (npc.questId ? 75 : 64);
          if (nDist < interactRadius && nDist < minDist) {
            closest = {
              type: 'npc',
              data: npc,
              name: npc.name,
              prompt: prompt
            };
            minDist = nDist;
          }
        }
      }
      if (this.player.room === 'room_703') {
        for (let i = 0; i < (cr.desks || []).length; i++) {
          const d = cr.desks[i];
          const dist = Math.hypot(d.x * 32 - this.player.x, (d.y + 0.5) * 32 - this.player.y);
          if (dist < 48 && dist < minDist) {
            closest = {
              type: 'acid_rain',
              data: { id: `pc_seat_${i+1}`, name: `🖥️ 컴퓨터 좌석 (${i+1}번석)` },
              name: `🖥️ 컴퓨터 좌석 (${i+1}번석)`,
              prompt: '산성비 타자 연습'
            };
            minDist = dist;
          }
        }
      }
      if (cr.acidRain) {
        const arDist = Math.hypot(cr.acidRain.x * 32 - this.player.x, (cr.acidRain.y + 0.5) * 32 - this.player.y);
        if (arDist < 72 && arDist < minDist) {
          closest = {
            type: 'acid_rain',
            data: cr.acidRain,
            name: cr.acidRain.name,
            prompt: cr.acidRain.prompt
          };
          minDist = arDist;
        }
      }
      if (cr.leaderboardBoard) {
        const lbDist = Math.hypot(cr.leaderboardBoard.x * 32 - this.player.x, (cr.leaderboardBoard.y + 0.5) * 32 - this.player.y);
        if (lbDist < 72 && lbDist < minDist) {
          closest = {
            type: 'leaderboard',
            data: cr.leaderboardBoard,
            name: cr.leaderboardBoard.name,
            prompt: cr.leaderboardBoard.prompt
          };
          minDist = lbDist;
        }
      }
      if (this.player.room === 'room_704' && cr.desks) {
        for (let i = 0; i < cr.desks.length; i++) {
          const d = cr.desks[i];
          const dist = Math.hypot(d.x * 32 - this.player.x, (d.y + 0.5) * 32 - this.player.y);
          if (dist < 52 && dist < minDist) {
            closest = {
              type: 'moral_desk',
              data: { ...d, seatIndex: i + 1 },
              name: `🪑 학생 의자 (${i + 1}번석)`,
              prompt: '도덕 퀴즈 풀기'
            };
            minDist = dist;
          }
        }
      }
      if (this.player.room === 'room_cafeteria') {
        if (cr.cafeteriaMonsters) {
          for (const mob of cr.cafeteriaMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 48 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
      }
      if (this.player.room === 'room_history') {
        if (cr.historyMonsters) {
          for (const mob of cr.historyMonsters) {
            if (mob.defeated) continue;
            const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
            if (mDist < 48 && mDist < minDist) {
              closest = {
                type: 'field_monster',
                data: mob,
                name: `${mob.icon} ${mob.name}`,
                prompt: '1:1 퀴즈 배틀'
              };
              minDist = mDist;
            }
          }
        }
      }
      if (this.player.room === 'room_gym' && cr.gymMonsters) {
        for (const mob of cr.gymMonsters) {
          if (mob.defeated) continue;
          const mDist = Math.hypot(mob.x * 32 - this.player.x, (mob.y + 0.5) * 32 - this.player.y);
          if (mDist < 48 && mDist < minDist) {
            closest = {
              type: 'field_monster',
              data: mob,
              name: `${mob.icon} ${mob.name}`,
              prompt: '1:1 퀴즈 배틀'
            };
            minDist = mDist;
          }
        }
      }
      if (Array.isArray(cr.interactive)) {
        for (const item of cr.interactive) {
          if (item.noInteract) continue;
          if (item.type === 'quest_memo') {
            if (window.MainApp && typeof window.MainApp.isQuestMemoCollected === 'function' && window.MainApp.isQuestMemoCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_okchohan_book') {
            if (window.MainApp && typeof window.MainApp.isQuestSocialBookCollected === 'function' && window.MainApp.isQuestSocialBookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_kimmijin_book') {
            if (window.MainApp && typeof window.MainApp.isQuestSketchbookCollected === 'function' && window.MainApp.isQuestSketchbookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_yosunyu_usb') {
            if (window.MainApp && typeof window.MainApp.isQuestUsbCollected === 'function' && window.MainApp.isQuestUsbCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_career_book') {
            if (window.MainApp && typeof window.MainApp.isQuestCareerBookCollected === 'function' && window.MainApp.isQuestCareerBookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_gym_key') {
            if (window.MainApp && typeof window.MainApp.isQuestGymKeyCollected === 'function' && window.MainApp.isQuestGymKeyCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_gym_team_vests') {
            if (window.MainApp && typeof window.MainApp.isQuestGymVestsCollected === 'function' && window.MainApp.isQuestGymVestsCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_library_book_of') {
            if (window.MainApp && typeof window.MainApp.isQuestLibBookOfCollected === 'function' && window.MainApp.isQuestLibBookOfCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_library_book_hi') {
            if (window.MainApp && typeof window.MainApp.isQuestLibBookHiCollected === 'function' && window.MainApp.isQuestLibBookHiCollected()) {
              continue;
            }
          }
          if (item.type === 'mystery_letter_clue2') {
            if (!window.MainApp || typeof window.MainApp.isMysteryLetterClueActive !== 'function' || !window.MainApp.isMysteryLetterClueActive(2)) {
              continue;
            }
          }
          if (this.player.room === 'room_gym' && (item.id === 'craft_potion_gym' || item.id === 'gym_broadcast_storage')) {
            if (this.player.y >= 9 * 32) continue;
          }
          if (item.type === 'dev_note_3') {
            // 소회의실(tx: 7..28, ty: 3..10) 내부에서만 상호작용 가능 (왼쪽 벽 밖 차단)
            if (this.player.x < 7.2 * 32 || this.player.y > 10 * 32) continue;
          }
          const dist = Math.hypot((item.x + 0.5) * 32 - this.player.x, (item.y + 0.5) * 32 - this.player.y);
          const maxDist = (item.type === 'cafeteria_key_safe' || item.type === 'quest_library_book_of' || item.type === 'quest_gym_key' || item.id === 'craft_potion_gym' || item.id === 'gym_broadcast_storage') ? 80 : 64;
          if (dist < maxDist && dist < minDist) {
            let promptText = item.prompt || '조사하기';
            if (item.type === 'door_secret_history') {
              const isUnlocked = !!(window.MainApp && window.MainApp.playerData && window.MainApp.playerData.secretHistoryRoomUnlocked);
              promptText = isUnlocked ? '비밀의 방 들어가기' : '비밀의 방 결계 봉인 해제';
            }
            closest = {
              type: item.type,
              data: item,
              name: item.name,
              prompt: promptText
            };
            minDist = dist;
          }
        }
      }
      if (cr.drumKit) {
        const drumDist = Math.hypot(cr.drumKit.x * 32 - this.player.x, (cr.drumKit.y + 0.5) * 32 - this.player.y);
        if (drumDist < 72 && drumDist < minDist) {
          closest = {
            type: 'drum_kit',
            data: cr.drumKit,
            name: cr.drumKit.name || '🥁 숭실 드럼 세트',
            prompt: cr.drumKit.prompt || '드럼 연주하기'
          };
          minDist = drumDist;
        }
      }
      if (cr.teacherDesk) {
        const tdDist = Math.hypot(cr.teacherDesk.x * 32 - this.player.x, (cr.teacherDesk.y + 0.5) * 32 - this.player.y);
        if (tdDist < 64 && tdDist < minDist) {
          closest = {
            type: cr.teacherDesk.type || 'teacher_desk',
            data: cr.teacherDesk,
            name: cr.teacherDesk.name || '교탁(골드)',
            prompt: cr.teacherDesk.prompt || '골드 문제 풀기'
          };
          minDist = tdDist;
        }
      }
      if (cr.blackboard) {
        const bDist = Math.hypot(cr.blackboard.x * 32 - this.player.x, cr.blackboard.y * 32 - this.player.y);
        if (bDist < 72 && bDist < minDist) {
          const boardType = cr.blackboard.type || (this.player.room === 'room_704' ? 'moral_board' : (this.player.room === 'room_health' ? 'health_board' : 'teacher_desk'));
          closest = {
            type: boardType,
            data: cr.blackboard,
            name: cr.blackboard.name || '교탁(골드)',
            prompt: cr.blackboard.prompt || '골드 문제 풀기'
          };
          minDist = bDist;
        }
      }
      if (cr.gatherSpots) {
        for (const spot of cr.gatherSpots) {
          const sDist = Math.hypot(spot.x * 32 - this.player.x, spot.y * 32 - this.player.y);
          if (sDist < 64 && sDist < minDist) {
            closest = { type: spot.type, data: spot, name: spot.name, prompt: spot.prompt };
            minDist = sDist;
          }
        }
      }
      if (cr.boss) {
        const isGolemSolo = (this.player.room === 'room_702');
        const isRaidActive = isGolemSolo || !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
        if (isRaidActive) {
          const bossDist = Math.hypot(cr.boss.x * 32 - this.player.x, cr.boss.y * 32 - this.player.y);
          if (bossDist < 96 && bossDist < minDist) {
            const bossPrompt = isGolemSolo ? '1:1 가죽 골렘 레이드 도전' : (cr.boss.prompt || '보스 레이드');
            const bossObj = {
              ...cr.boss,
              name: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
                ? window.BOSS_CONFIG.name
                : (cr.boss.name || '🪵 가죽 골렘'),
              maxHp: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
                ? window.BOSS_CONFIG.maxHp
                : (cr.boss.maxHp || 2000),
              atk: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
                ? window.BOSS_CONFIG.atk
                : (cr.boss.atk || 30),
              def: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
                ? window.BOSS_CONFIG.def
                : (cr.boss.def || 14),
              prompt: bossPrompt
            };
            closest = { type: 'boss_raid', data: bossObj, name: bossObj.name, prompt: bossPrompt };
            minDist = bossDist;
          }
        }
      }
      if (cr.craftTable) {
        const cDist = Math.hypot(cr.craftTable.x * 32 - this.player.x, cr.craftTable.y * 32 - this.player.y);
        if (cDist < minDist) {
          closest = { type: 'craft', data: cr.craftTable, name: cr.craftTable.name, prompt: cr.craftTable.prompt };
          minDist = cDist;
        }
      }
      // Exit Door Proximity
      const exitDist = Math.hypot(cr.exitDoor.x * 32 - this.player.x, cr.exitDoor.y * 32 - this.player.y);
      if (exitDist < 48 && exitDist < minDist) {
        let exitPrompt = '복도로 나가기';
        let exitName = '복도 출구';
        if (this.player.room === 'room_cafeteria' || this.player.room === 'room_history') {
          exitPrompt = '운동장으로 나가기';
          exitName = '운동장 출구';
        } else if (this.player.room === 'room_gym') {
          exitPrompt = '체육관 광장으로 나가기';
          exitName = '체육관 광장 출구';
        } else if (this.player.room === 'room_gym_2f') {
          exitPrompt = '1층 체육관으로 내려가기';
          exitName = '1층 계단';
        } else if (this.player.room === 'room_secret_history') {
          exitPrompt = '숭실역사관으로 나가기';
          exitName = '숭실역사관 출구';
        }
        closest = { type: 'exit', name: exitName, prompt: exitPrompt };
        minDist = exitDist;
      }
      if (cr.exitDoorEast) {
        const eastDist = Math.hypot(cr.exitDoorEast.x * 32 - this.player.x, cr.exitDoorEast.y * 32 - this.player.y);
        if (eastDist < 48 && eastDist < minDist) {
          closest = { type: 'exit', doorType: 'east', name: cr.exitDoorEast.name || '동쪽 복도 출구', prompt: cr.exitDoorEast.prompt || '복도로 나가기' };
          minDist = eastDist;
        }
      }
    }

    if (this.isTreasureChestInCurrentMap(this.activeTreasureChest)) {
      const tc = this.activeTreasureChest;
      const tcDist = Math.hypot(tc.x * 32 - this.player.x, tc.y * 32 - this.player.y);
      if (tcDist < 76 && tcDist <= minDist) {
        closest = {
          type: 'treasure_chest',
          data: tc,
          name: '비밀 보물상자',
          prompt: '🎁 비밀 보물상자 열기'
        };
        minDist = tcDist;
      }
    }

    this.activeInteractable = closest;
    const promptEl = this._promptEl || (this._promptEl = document.getElementById('interaction-prompt'));
    const promptText = this._promptTextEl || (this._promptTextEl = document.getElementById('prompt-text'));
    if (!promptEl || !promptText) return;
    const shouldShow = !!(closest && closest.prompt && !closest.hiddenPrompt);
    if (shouldShow) {
      if (this._lastPromptVisible !== true) {
        promptEl.classList.remove('hidden');
        this._lastPromptVisible = true;
      }
      if (this._lastPromptText !== closest.prompt) {
        promptText.innerText = closest.prompt;
        this._lastPromptText = closest.prompt;
      }
    } else if (this._lastPromptVisible !== false) {
      promptEl.classList.add('hidden');
      this._lastPromptVisible = false;
      this._lastPromptText = null;
    }
  }

  getInteractableAt(x, y) {
    if (this.player.room === 'hallway') {
      const floorData = WORLD_DATA.floors[this.player.floor];
      if (floorData) {
        for (const npc of (floorData.npcs || [])) {
          if (npc.id === 'npc_librarian') {
            if (x >= 11.8 * 32 && x <= 15.2 * 32 && y >= 3.5 * 32 && y <= 6.2 * 32) {
              return { type: 'npc', data: npc };
            }
          }
          if (Math.hypot((npc.x + 0.5) * 32 - x, (npc.y + 0.5) * 32 - y) < 36) return { type: 'npc', data: npc };
        }
        for (const obj of (floorData.interactive || [])) {
          if (obj.noInteract || !obj.prompt) continue;
          if (obj.type === 'mystery_menu_clue3') {
            if (!window.MainApp || typeof window.MainApp.isMysteryMenuClueActive !== 'function' || !window.MainApp.isMysteryMenuClueActive(3)) {
              continue;
            }
          }
          if (obj.type === 'recycle_bin') {
            if (x >= obj.x * 32 - 10 && x <= obj.x * 32 + 175 && Math.abs(y - (obj.y + 0.5) * 32) < 36) {
              return { type: obj.type, data: obj };
            }
            continue;
          }
          if (Math.hypot(obj.x * 32 - x, obj.y * 32 - y) < 32) return { type: obj.type, data: obj };
        }
        if (floorData.elevator && Math.hypot(floorData.elevator.x * 32 - x, (floorData.elevator.y + 1.5) * 32 - y) < 48) {
          const status = this.getElevatorStatus();
          return {
            type: 'elevator',
            name: status.name,
            prompt: status.prompt
          };
        }
        for (const r of (floorData.rooms || [])) {
          if (this.isRoomLockedForPlayer(r) && Math.hypot(r.doorX * 32 - x, (r.doorY + 0.5) * 32 - y) < 48) {
            return {
              type: 'locked_door',
              data: r,
              name: `🚪 ${r.name}`,
              prompt: `문 열기 (${r.name})`
            };
          }
        }
      }
    } else if (this.player.room === 'playground') {
      const pg = WORLD_DATA.playground;
      if (pg) {
        if (pg.elevator && Math.hypot(pg.elevator.x * 32 - x, (pg.elevator.y + 1.5) * 32 - y) < 48) {
          return { type: 'elevator', name: '중앙 엘리베이터', prompt: '1학년 복도로 올라가기' };
        }
        if (pg.cafeteria && Math.hypot(pg.cafeteria.x * 32 - x, (pg.cafeteria.y + 1.5) * 32 - y) < 56) {
          return { type: 'cafeteria', name: '학생 급식실', prompt: '급식실 입장' };
        }
        if (pg.historyHall && Math.hypot(pg.historyHall.x * 32 - x, (pg.historyHall.y + 0.5) * 32 - y) < 56) {
          return { type: 'history_hall', name: pg.historyHall.name, prompt: pg.historyHall.prompt };
        }
        if (pg.store && Math.hypot(pg.store.x * 32 - x, (pg.store.y + 0.5) * 32 - y) < 56) {
          return { type: 'store', name: pg.store.name || '매점', prompt: pg.store.prompt || '매점 이용하기 (구매 · 매각)' };
        }
        if (pg.titleExchange && Math.hypot(pg.titleExchange.x * 32 - x, (pg.titleExchange.y + 0.5) * 32 - y) < 56) {
          return { type: 'title_exchange', name: pg.titleExchange.name || '🏅 호칭 교환소', prompt: pg.titleExchange.prompt || '호칭 교환' };
        }
        if (pg.brawlCoach && Math.hypot(pg.brawlCoach.x * 32 - x, (pg.brawlCoach.y + 0.5) * 32 - y) < 56) {
          return {
            type: 'brawl_coach',
            data: pg.brawlCoach,
            name: pg.brawlCoach.name || '⚽ 브롤볼 코치',
            prompt: pg.brawlCoach.prompt || '3v3 브롤볼 참가 신청'
          };
        }
        if (pg.lostBox) {
          const boxCenterX = pg.lostBox.x * 32 + 16;
          const boxCenterY = pg.lostBox.y * 32 + 16;
          if (Math.hypot(boxCenterX - x, boxCenterY - y) < 36) {
            const distToPlayer = Math.hypot(boxCenterX - this.player.x, boxCenterY - this.player.y);
            if (distToPlayer < 72) {
              return { type: 'lost_box', name: '낡은 철제 분실물 상자' };
            }
          }
        }
        if (pg.sketchbook) {
          if (!window.MainApp || typeof window.MainApp.isQuestSketchbookCollected !== 'function' || !window.MainApp.isQuestSketchbookCollected()) {
            const sbCenterX = (pg.sketchbook.x + 0.5) * 32;
            const sbCenterY = (pg.sketchbook.y + 0.5) * 32;
            if (Math.hypot(sbCenterX - x, sbCenterY - y) < 48) {
              const distToPlayer = Math.hypot(sbCenterX - this.player.x, sbCenterY - this.player.y);
              if (distToPlayer < 72) {
                return {
                  type: 'quest_kimmijin_book',
                  data: pg.sketchbook,
                  name: pg.sketchbook.name || '🎨 김진믜의 풍경화 스케치북',
                  prompt: pg.sketchbook.prompt || '스케치북 회수하기'
                };
              }
            }
          }
        }
        if (pg.timeCapsule) {
          const tcX = (pg.timeCapsule.x + 0.5) * 32;
          const tcY = (pg.timeCapsule.y + 0.5) * 32;
          if (Math.hypot(tcX - x, tcY - y) < 48) {
            const dist = Math.hypot(tcX - this.player.x, tcY - this.player.y);
            if (dist < 72) {
              return {
                type: 'time_capsule',
                data: pg.timeCapsule,
                name: pg.timeCapsule.name || '🕰️ [2004년] 선배들의 비밀 타임캡슐',
                prompt: pg.timeCapsule.prompt || '타임캡슐 조사'
              };
            }
          }
        }
        for (let i = 1; i <= 4; i++) {
          const isClueUnlocked = (!window.MainApp || typeof window.MainApp.isCapsuleClueUnlocked !== 'function' || window.MainApp.isCapsuleClueUnlocked(i));
          if (!isClueUnlocked) continue;
          const clue = pg['capsuleClue' + i];
          if (clue) {
            const clX = (clue.x + 0.5) * 32;
            const clY = (clue.y + 0.5) * 32;
            if (Math.hypot(clX - x, clY - y) < 48) {
              const dist = Math.hypot(clX - this.player.x, clY - this.player.y);
              if (dist < 72) {
                return {
                  type: 'capsule_clue',
                  data: clue,
                  name: clue.name || ('📜 [단서 ' + i + '] 스탠드 쪽지'),
                  prompt: clue.prompt || '단서 쪽지 읽기'
                };
              }
            }
          }
        }
        if (pg.libraryBook) {
          if (!window.MainApp || typeof window.MainApp.isQuestLibBookPgCollected !== 'function' || !window.MainApp.isQuestLibBookPgCollected()) {
            const lbCenterX = (pg.libraryBook.x + 0.5) * 32;
            const lbCenterY = (pg.libraryBook.y + 0.5) * 32;
            if (Math.hypot(lbCenterX - x, lbCenterY - y) < 48) {
              const distToPlayer = Math.hypot(lbCenterX - this.player.x, lbCenterY - this.player.y);
              if (distToPlayer < 72) {
                return {
                  type: 'quest_library_book_pg',
                  data: pg.libraryBook,
                  name: pg.libraryBook.name || '📘 [대출도서] 운동장 스탠드에 떨어진 소설책',
                  prompt: pg.libraryBook.prompt || '소설책 회수하기'
                };
              }
            }
          }
        }
        if (pg.mysteryMenuClue2) {
          if (window.MainApp && typeof window.MainApp.isMysteryMenuClueActive === 'function' && window.MainApp.isMysteryMenuClueActive(2)) {
            const mcCenterX = (pg.mysteryMenuClue2.x + 0.5) * 32;
            const mcCenterY = (pg.mysteryMenuClue2.y + 0.5) * 32;
            if (Math.hypot(mcCenterX - x, mcCenterY - y) < 48) {
              const distToPlayer = Math.hypot(mcCenterX - this.player.x, mcCenterY - this.player.y);
              if (distToPlayer < 72) {
                return {
                  type: 'mystery_menu_clue2',
                  data: pg.mysteryMenuClue2,
                  name: pg.mysteryMenuClue2.name || '🎧 [단서 2] 매점 앞 목격자의 음성 메모',
                  prompt: pg.mysteryMenuClue2.prompt || '목격자 음성 단서 듣기'
                };
              }
            }
          }
        }
        if (pg.mysteryLetterClue3) {
          if (window.MainApp && typeof window.MainApp.isMysteryLetterClueActive === 'function' && window.MainApp.isMysteryLetterClueActive(3)) {
            const lcCenterX = (pg.mysteryLetterClue3.x + 0.5) * 32;
            const lcCenterY = (pg.mysteryLetterClue3.y + 0.5) * 32;
            if (Math.hypot(lcCenterX - x, lcCenterY - y) < 48) {
              const distToPlayer = Math.hypot(lcCenterX - this.player.x, lcCenterY - this.player.y);
              if (distToPlayer < 72) {
                return {
                  type: 'mystery_letter_clue3',
                  data: pg.mysteryLetterClue3,
                  name: pg.mysteryLetterClue3.name || '✉️ [단서 3] 스탠드 타임캡슐 앞 편지 조각',
                  prompt: pg.mysteryLetterClue3.prompt || '편지 마지막 조각 조사하기'
                };
              }
            }
          }
        }
        if (window.CampusWeather && typeof window.CampusWeather.getActiveUnclaimedPuddles === 'function') {
          const activePuddles = window.CampusWeather.getActiveUnclaimedPuddles();
          for (const puddle of activePuddles) {
            const wpCenterX = (puddle.x + 0.5) * 32;
            const wpCenterY = (puddle.y + 0.5) * 32;
            if (Math.hypot(wpCenterX - x, wpCenterY - y) < 48) {
              const distToPlayer = Math.hypot(wpCenterX - this.player.x, wpCenterY - this.player.y);
              if (distToPlayer < 72) {
                return {
                  type: 'weather_puddle',
                  data: puddle,
                  name: '💧 반짝이는 빗물 웅덩이',
                  prompt: '웅덩이 조사하기'
                };
              }
            }
          }
        }
        const rawSoccerBossName = String((window.BOSS_CONFIG && window.BOSS_CONFIG.name) || '');
        const isSoccerRaid = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active && !rawSoccerBossName.includes('골렘'));
        const cleanSoccerBossName = rawSoccerBossName.replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '').trim();
        const soccerBossObj = isSoccerRaid ? {
          id: 'boss_soccer_raid',
          type: 'boss_raid',
          x: 18,
          y: 35,
          name: rawSoccerBossName || '보스',
          prompt: cleanSoccerBossName ? `${cleanSoccerBossName} 레이드` : '보스 레이드'
        } : null;
        const bossHitRadius = (rawSoccerBossName.includes('나태') || rawSoccerBossName.includes('거인') || rawSoccerBossName.toLowerCase().includes('sloth')) ? 132 : 114;
        if (soccerBossObj && Math.hypot((soccerBossObj.x + 0.5) * 32 - x, (soccerBossObj.y + 0.5) * 32 - y) < bossHitRadius) {
          return { type: 'boss_raid', data: soccerBossObj, name: soccerBossObj.name, prompt: soccerBossObj.prompt || '보스 레이드' };
        }
        if (pg.basketballMonsters) {
          for (const mob of pg.basketballMonsters) {
            if (mob.defeated) continue;
            if (Math.hypot(mob.x * 32 - x, (mob.y + 0.5) * 32 - y) < 48) {
              return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
            }
          }
        }
        if (pg.futsalMonsters) {
          for (const mob of pg.futsalMonsters) {
            if (mob.defeated) continue;
            if (Math.hypot(mob.x * 32 - x, (mob.y + 0.5) * 32 - y) < 48) {
              return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
            }
          }
        }
      }
    } else if (this.player.room === 'playground_memorial') {
      const memData = WORLD_DATA.playground_memorial;
      if (memData) {
        if (Array.isArray(memData.memorialMonsters)) {
          for (const mob of memData.memorialMonsters) {
            if (mob.defeated) continue;
            if (Math.hypot((mob.x + 0.5) * 32 - x, (mob.y + 0.5) * 32 - y) < 56) {
              const pDist = Math.hypot(this.player.x - mob.x * 32, this.player.y - mob.y * 32);
              if (pDist < 150) {
                return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
              }
            }
          }
        }
        const memSpots = [
          { obj: memData.midBoss, radius: 96 },
          { obj: memData.weaponForge, radius: 88 },
          { obj: memData.craftPotion, radius: 78 },
          { obj: memData.craftAccessory, radius: 78 },
          { obj: memData.skyTelescope, radius: 78 },
          { obj: memData.devNote8, radius: 68 },
          { obj: memData.teleportNpc, radius: 78 },
          { obj: memData.gazeboRest, radius: 112 },
          { obj: memData.hallEntrance, radius: 100 },
          { obj: memData.skybridge9f, radius: 86 },
          { obj: memData.returnGate, radius: 86 }
        ];
        for (const s of memSpots) {
          if (!s.obj) continue;
          if (Math.hypot(s.obj.x * 32 - x, s.obj.y * 32 - y) < s.radius) {
            return { type: s.obj.type, id: s.obj.id, category: s.obj.category, data: s.obj, name: s.obj.name, prompt: s.obj.prompt };
          }
        }
      }
    } else if (this.player.room === 'room_admin_9f') {
      const a9Data = WORLD_DATA.room_admin_9f;
      if (a9Data && Array.isArray(a9Data.interactive)) {
        for (const obj of a9Data.interactive) {
          if (Math.hypot(obj.x * 32 - x, obj.y * 32 - y) < 86) {
            if (Math.hypot(obj.x * 32 - this.player.x, obj.y * 32 - this.player.y) < 160) {
              return { type: obj.type, id: obj.id, category: obj.category, data: obj, name: obj.name, prompt: obj.prompt };
            }
          }
        }
      }
    } else if (this.player.room === 'room_admin_8f' || (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room))) {
      const aData = WORLD_DATA[this.player.room];
      if (aData) {
        if (Array.isArray(aData.monsters)) {
          for (const mob of aData.monsters) {
            if (mob.defeated) continue;
            const mRad = mob.isTowerBoss ? 76 : 58;
            if (Math.hypot(mob.x * 32 - x, mob.y * 32 - y) < mRad) {
              if (Math.hypot(mob.x * 32 - this.player.x, mob.y * 32 - this.player.y) < 180) {
                return {
                  type: 'field_monster',
                  data: mob,
                  name: `${mob.icon} ${mob.name}`,
                  prompt: mob.isTowerBoss ? `${mob.towerFloor || 8}층 보스 도전하기` : '1:1 전투 시작'
                };
              }
            }
          }
        }
        if (Array.isArray(aData.interactive)) {
          for (const obj of aData.interactive) {
            if (Math.hypot(obj.x * 32 - x, obj.y * 32 - y) < 86) {
              if (Math.hypot(obj.x * 32 - this.player.x, obj.y * 32 - this.player.y) < 160) {
                return { type: obj.type, id: obj.id, category: obj.category, data: obj, name: obj.name, prompt: obj.prompt };
              }
            }
          }
        }
      }
    } else if (this.player.room === 'playground_gym') {
      const gymData = WORLD_DATA.playground_gym;
      const yOff = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
      if (gymData) {
        if (Array.isArray(gymData.hilltopLocks)) {
          for (const lockSpot of gymData.hilltopLocks) {
            if (Math.hypot(lockSpot.x * 32 - x, lockSpot.y * 32 - y) < 64) {
              const pDist = Math.hypot(this.player.x - lockSpot.x * 32, this.player.y - lockSpot.y * 32);
              if (pDist < 140) {
                return {
                  type: 'hilltop_lock',
                  id: lockSpot.id,
                  icon: lockSpot.icon || '🔒',
                  name: lockSpot.name,
                  prompt: lockSpot.prompt,
                  dialogTitle: lockSpot.dialogTitle,
                  dialogBody: lockSpot.dialogBody
                };
              }
            }
          }
        }
        if (gymData.devNote4 && Math.hypot((gymData.devNote4.x + 0.5) * 32 - x, (gymData.devNote4.y + 0.5) * 32 - y) < 56) {
          const pDist = Math.hypot((gymData.devNote4.x + 0.5) * 32 - this.player.x, (gymData.devNote4.y + 0.5) * 32 - this.player.y);
          if (pDist < 140) {
            return {
              type: 'dev_note_4',
              data: gymData.devNote4,
              name: gymData.devNote4.name || '📜 떨어진 개발자노트 (제6편)',
              prompt: gymData.devNote4.prompt || '개발자노트 6편 읽기'
            };
          }
        }
        if (gymData.exitGate && Math.hypot(gymData.exitGate.x * 32 - x, gymData.exitGate.y * 32 - y) < 56) {
          return { type: 'gym_exit_gate', name: gymData.exitGate.name, prompt: gymData.exitGate.prompt };
        }
        if (gymData.gymEntrance && Math.hypot(gymData.gymEntrance.x * 32 - x, (gymData.gymEntrance.y + 1) * 32 - y) < 64) {
          return { type: 'gym_entrance', name: gymData.gymEntrance.name, prompt: gymData.gymEntrance.prompt };
        }
        if (gymData.lostGymBall && (!window.MainApp || typeof window.MainApp.isQuestGymBallCollected !== 'function' || !window.MainApp.isQuestGymBallCollected())) {
          if (Math.hypot((gymData.lostGymBall.x + 0.5) * 32 - x, (gymData.lostGymBall.y + 0.5) * 32 - y) < 56) {
            return { type: 'quest_lost_gym_ball', data: gymData.lostGymBall, name: gymData.lostGymBall.name, prompt: gymData.lostGymBall.prompt };
          }
        }
        if (gymData.schoolBus && Math.abs(x - 53.3 * 32) < 2.5 * 32 && Math.abs(y - (15.75 + yOff) * 32) < 3.5 * 32) {
          const distToPlayer = Math.hypot(this.player.x - 53.3 * 32, this.player.y - (15.75 + yOff) * 32);
          if (distToPlayer < 140) {
            return { type: 'gym_school_bus', name: gymData.schoolBus.name, prompt: '', hiddenPrompt: true };
          }
        }
        if (gymData.evCharger && Math.abs(x - 38.8 * 32) < 2.5 * 32 && Math.abs(y - (15.5 + yOff) * 32) < 3.5 * 32) {
          const distToPlayer = Math.hypot(this.player.x - 38.8 * 32, this.player.y - (15.5 + yOff) * 32);
          if (distToPlayer < 140) {
            return { type: 'gym_ev_charger', name: gymData.evCharger.name, prompt: '', hiddenPrompt: true };
          }
        }
        if (gymData.peTeacher && Math.hypot(gymData.peTeacher.x * 32 - x, (gymData.peTeacher.y + 0.5) * 32 - y) < 56) {
          return { type: 'gym_pe_teacher', name: gymData.peTeacher.name, prompt: gymData.peTeacher.prompt };
        }
        if (gymData.guardTeacher && Math.hypot(gymData.guardTeacher.x * 32 - x, (gymData.guardTeacher.y + 0.5) * 32 - y) < 56) {
          return { type: 'gym_guard_teacher', name: gymData.guardTeacher.name, prompt: gymData.guardTeacher.prompt };
        }
        if (gymData.leaderboardBoard && Math.hypot(gymData.leaderboardBoard.x * 32 - x, (gymData.leaderboardBoard.y + 0.5) * 32 - y) < 64) {
          return { type: 'leaderboard', data: gymData.leaderboardBoard, name: gymData.leaderboardBoard.name, prompt: gymData.leaderboardBoard.prompt };
        }
        if (gymData.teacherCar) {
          const carBayXs = [13.1, 18.1, 23.1, 28.1, 33.1];
          let minTapDist = 99999;
          let minPlayerDist = 99999;
          for (const cx of carBayXs) {
            const tapDx = Math.max(0, Math.abs(x - cx * 32) - 1.3 * 32);
            const tapDy = Math.max(0, Math.abs(y - (16.0 + yOff) * 32) - 2.5 * 32);
            const pDx = Math.max(0, Math.abs(this.player.x - cx * 32) - 1.3 * 32);
            const pDy = Math.max(0, Math.abs(this.player.y - (16.0 + yOff) * 32) - 2.5 * 32);
            minTapDist = Math.min(minTapDist, Math.hypot(tapDx, tapDy));
            minPlayerDist = Math.min(minPlayerDist, Math.hypot(pDx, pDy));
          }
          if (minTapDist < 52 && minPlayerDist < 140) {
            return { type: 'gym_teacher_car', name: gymData.teacherCar.name || '🚗 교직원 럭셔리 세단', prompt: '', hiddenPrompt: true };
          }
        }
      }
    } else {
      const cr = this.getCurrentClassroomData();
      if (Math.hypot(cr.exitDoor.x * 32 - x, cr.exitDoor.y * 32 - y) < 40) {
        return { type: 'exit' };
      }
      for (const npc of (cr.npcs || [])) {
        if (Math.hypot(npc.x * 32 - x, npc.y * 32 - y) < 48) {
          return { type: 'npc', data: npc, name: npc.name };
        }
      }
      if (this.player.room === 'room_703') {
        for (let i = 0; i < (cr.desks || []).length; i++) {
          const d = cr.desks[i];
          if (Math.hypot(d.x * 32 - x, (d.y + 0.5) * 32 - y) < 48) {
            return {
              type: 'acid_rain',
              data: { id: `pc_seat_${i+1}`, name: `🖥️ 컴퓨터 좌석 (${i+1}번석)` },
              name: `🖥️ 컴퓨터 좌석 (${i+1}번석)`
            };
          }
        }
      }
      if (this.player.room === 'room_704' && cr.desks) {
        for (let i = 0; i < cr.desks.length; i++) {
          const d = cr.desks[i];
          if (Math.hypot(d.x * 32 - x, (d.y + 0.5) * 32 - y) < 48) {
            return {
              type: 'moral_desk',
              data: { ...d, seatIndex: i + 1 },
              name: `🪑 학생 의자 (${i + 1}번석)`
            };
          }
        }
      }
      if (this.player.room === 'room_cafeteria') {
        if (cr.cafeteriaMonsters) {
          for (const mob of cr.cafeteriaMonsters) {
            if (mob.defeated) continue;
            if (Math.hypot(mob.x * 32 - x, (mob.y + 0.5) * 32 - y) < 48) {
              return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
            }
          }
        }
      }
      if (this.player.room === 'room_history' && cr.historyMonsters) {
        for (const mob of cr.historyMonsters) {
          if (mob.defeated) continue;
          if (Math.hypot(mob.x * 32 - x, (mob.y + 0.5) * 32 - y) < 48) {
            return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
          }
        }
      }
      if (this.player.room === 'room_gym' && cr.gymMonsters) {
        for (const mob of cr.gymMonsters) {
          if (mob.defeated) continue;
          if (Math.hypot(mob.x * 32 - x, (mob.y + 0.5) * 32 - y) < 48) {
            return { type: 'field_monster', data: mob, name: `${mob.icon} ${mob.name}`, prompt: '1:1 퀴즈 배틀' };
          }
        }
      }
      if (Array.isArray(cr.interactive)) {
        for (const item of cr.interactive) {
          if (item.noInteract) continue;
          if (item.type === 'quest_memo') {
            if (window.MainApp && typeof window.MainApp.isQuestMemoCollected === 'function' && window.MainApp.isQuestMemoCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_okchohan_book') {
            if (window.MainApp && typeof window.MainApp.isQuestSocialBookCollected === 'function' && window.MainApp.isQuestSocialBookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_kimmijin_book') {
            if (window.MainApp && typeof window.MainApp.isQuestSketchbookCollected === 'function' && window.MainApp.isQuestSketchbookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_yosunyu_usb') {
            if (window.MainApp && typeof window.MainApp.isQuestUsbCollected === 'function' && window.MainApp.isQuestUsbCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_career_book') {
            if (window.MainApp && typeof window.MainApp.isQuestCareerBookCollected === 'function' && window.MainApp.isQuestCareerBookCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_gym_key') {
            if (window.MainApp && typeof window.MainApp.isQuestGymKeyCollected === 'function' && window.MainApp.isQuestGymKeyCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_gym_team_vests') {
            if (window.MainApp && typeof window.MainApp.isQuestGymVestsCollected === 'function' && window.MainApp.isQuestGymVestsCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_library_book_of') {
            if (window.MainApp && typeof window.MainApp.isQuestLibBookOfCollected === 'function' && window.MainApp.isQuestLibBookOfCollected()) {
              continue;
            }
          }
          if (item.type === 'quest_library_book_hi') {
            if (window.MainApp && typeof window.MainApp.isQuestLibBookHiCollected === 'function' && window.MainApp.isQuestLibBookHiCollected()) {
              continue;
            }
          }
          if (item.type === 'mystery_letter_clue2') {
            if (!window.MainApp || typeof window.MainApp.isMysteryLetterClueActive !== 'function' || !window.MainApp.isMysteryLetterClueActive(2)) {
              continue;
            }
          }
          const tapDist = (item.type === 'cafeteria_key_safe') ? 80 : 48;
          if (Math.hypot((item.x + 0.5) * 32 - x, (item.y + 0.5) * 32 - y) < tapDist) {
            return { type: item.type, data: item, name: item.name };
          }
        }
      }
      if (cr.acidRain && Math.hypot(cr.acidRain.x * 32 - x, (cr.acidRain.y + 0.5) * 32 - y) < 60) {
        return { type: 'acid_rain', data: cr.acidRain, name: cr.acidRain.name };
      }
      if (cr.leaderboardBoard && Math.hypot(cr.leaderboardBoard.x * 32 - x, (cr.leaderboardBoard.y + 0.5) * 32 - y) < 60) {
        return { type: 'leaderboard', data: cr.leaderboardBoard, name: cr.leaderboardBoard.name, prompt: cr.leaderboardBoard.prompt };
      }
      if (cr.drumKit && Math.hypot(cr.drumKit.x * 32 - x, (cr.drumKit.y + 0.5) * 32 - y) < 60) {
        return { type: 'drum_kit', data: cr.drumKit, name: cr.drumKit.name || '🥁 숭실 드럼 세트' };
      }
      if (cr.teacherDesk && Math.hypot(cr.teacherDesk.x * 32 - x, (cr.teacherDesk.y + 0.5) * 32 - y) < 48) {
        return { type: cr.teacherDesk.type || 'teacher_desk', data: cr.teacherDesk, name: cr.teacherDesk.name || '교탁(골드)' };
      }
      if (cr.blackboard && Math.hypot(cr.blackboard.x * 32 - x, cr.blackboard.y * 32 - y) < 60) {
        const boardType = cr.blackboard.type || (this.player.room === 'room_704' ? 'moral_board' : (this.player.room === 'room_health' ? 'health_board' : 'teacher_desk'));
        return { type: boardType, data: cr.blackboard, name: cr.blackboard.name || '교탁(골드)' };
      }
      for (const spot of (cr.gatherSpots || [])) {
        if (Math.hypot(spot.x * 32 - x, spot.y * 32 - y) < 48) {
          return { type: spot.type, data: spot, name: spot.name };
        }
      }
      if (cr.boss) {
        const isGolemSolo = (this.player.room === 'room_702');
        const isRaidActive = isGolemSolo || !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
        if (isRaidActive && Math.hypot(cr.boss.x * 32 - x, cr.boss.y * 32 - y) < 76) {
          const bossPrompt = isGolemSolo ? '1:1 가죽 골렘 레이드 도전' : (cr.boss.prompt || '보스 레이드');
          const bossObj = {
            ...cr.boss,
            name: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
              ? window.BOSS_CONFIG.name
              : (cr.boss.name || '🪵 가죽 골렘'),
            maxHp: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
              ? window.BOSS_CONFIG.maxHp
              : (cr.boss.maxHp || 2000),
            atk: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
              ? window.BOSS_CONFIG.atk
              : (cr.boss.atk || 30),
            def: (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name.includes('골렘'))
              ? window.BOSS_CONFIG.def
              : (cr.boss.def || 14),
            prompt: bossPrompt
          };
          return { type: 'boss_raid', data: bossObj, name: bossObj.name, prompt: bossPrompt };
        }
      }
      if (cr.craftTable && Math.hypot(cr.craftTable.x * 32 - x, cr.craftTable.y * 32 - y) < 48) {
        return { type: 'craft', data: cr.craftTable, name: cr.craftTable.name };
      }
      // 1학년 2반 가장 오른쪽 철제 사물함 이스터에그 (클릭/터치 감지)
      if (this.player.room === 'room_702') {
        const lockerCenterX = 26 * 32 + 16;
        const lockerCenterY = 17 * 32 + 16;
        if (Math.hypot(lockerCenterX - x, lockerCenterY - y) < 36) {
          const distToPlayer = Math.hypot(lockerCenterX - this.player.x, lockerCenterY - this.player.y);
          if (distToPlayer < 72) {
            return { type: 'secret_locker', name: '1학년 2반 구석 사물함' };
          }
        }
      }
    }

    if (this.isTreasureChestInCurrentMap(this.activeTreasureChest)) {
      const tc = this.activeTreasureChest;
      if (Math.hypot(tc.x * 32 - x, tc.y * 32 - y) < 44) {
        return {
          type: 'treasure_chest',
          data: tc,
          name: '비밀 보물상자',
          prompt: '🎁 비밀 보물상자 열기'
        };
      }
    }
    return null;
  }

  interact() {
    if (this.isTelescopeActive()) {
      this.exitTelescopeMode();
      return;
    }
    const peModal = document.getElementById('modal-pe-jump-challenge');
    if (peModal && !peModal.classList.contains('hidden')) return;
    const uphillModal = document.getElementById('modal-uphill-rush');
    if (uphillModal && !uphillModal.classList.contains('hidden')) return;
    if (this.player.isFallen) {
      if (window.MainApp && window.MainApp.showToast) {
        window.MainApp.showToast('💀 기절한 상태에서는 행동할 수 없습니다. 부활을 선택하세요!', 'error');
      }
      return;
    }

    // 1학년 2반 가장 오른쪽 철제 사물함 이스터에그 (UI 프롬프트 버튼 없이 비밀 상호작용)
    if (this.player.room === 'room_702') {
      const lockerCenterX = 26 * 32 + 16;
      const lockerCenterY = 17 * 32 + 16;
      const distToLocker = Math.hypot(lockerCenterX - this.player.x, lockerCenterY - this.player.y);
      if (distToLocker < 56) {
        if (this.onInteractCallback) {
          this.onInteractCallback({ type: 'secret_locker', name: '1학년 2반 구석 사물함' });
        }
        return;
      }
    }

    // 숭실 운동장 스탠드 구석 비밀 분실물 상자 이스터에그 (UI 프롬프트 버튼 없이 비밀 상호작용)
    if (this.player.room === 'playground') {
      const lostBox = WORLD_DATA.playground && WORLD_DATA.playground.lostBox;
      if (lostBox) {
        const boxCenterX = lostBox.x * 32 + 16;
        const boxCenterY = lostBox.y * 32 + 16;
        const distToBox = Math.hypot(boxCenterX - this.player.x, boxCenterY - this.player.y);
        if (distToBox < 56) {
          if (this.onInteractCallback) {
            this.onInteractCallback({ type: 'lost_box', name: '낡은 철제 분실물 상자' });
          }
          return;
        }
      }
    }

    if (this.activeInteractable) {
      if (this.activeInteractable.type === 'exit') {
        this.triggerFadeWarp(() => {
          this.exitClassroom();
        });
        return;
      }
      if (this.onInteractCallback) {
        this.onInteractCallback(this.activeInteractable);
      }
    }
  }

  // ========================================================
  // RENDERING ENGINE - 2x Retina High-Clarity Renderer
  // ========================================================
  render() {
    this.ctx.save();
    this.ctx.scale(this.renderScale, this.renderScale);
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (this.isTelescopeActive()) {
      this.ctx.fillStyle = '#0b1220';
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    this.ctx.save();
    let shakeDx = 0;
    let shakeDy = 0;
    if (this.dragonFx && this.dragonFx.shakePower > 0.2) {
      shakeDx = (Math.random() - 0.5) * this.dragonFx.shakePower;
      shakeDy = (Math.random() - 0.5) * this.dragonFx.shakePower;
      this.dragonFx.shakePower *= 0.88;
    } else if (this.dragonFx) {
      this.dragonFx.shakePower = 0;
    }
    if (this.koFx && this.koFx.shakePower > 0.2) {
      shakeDx += (Math.random() - 0.5) * this.koFx.shakePower * 1.4;
      shakeDy += (Math.random() - 0.5) * this.koFx.shakePower * 1.4;
      this.koFx.shakePower = Math.max(0, this.koFx.shakePower * 0.86 - 0.15);
    } else if (this.koFx) {
      this.koFx.shakePower = 0;
    }
    if (this.isTelescopeActive()) {
      const z = Math.max(0.25, this.telescope.zoom || 0.48);
      this.ctx.translate(this.width / 2 + shakeDx, this.height / 2 + shakeDy);
      this.ctx.scale(z, z);
      this.ctx.translate(-this.telescope.x, -this.telescope.y);
    } else if (this.player && this.player.room === 'room_gym_2f' && Math.abs((this._gym2fZoom || 1) - 1) > 0.002) {
      const z = Math.max(0.55, Math.min(1, this._gym2fZoom || 1));
      this.ctx.fillStyle = '#0b1220';
      this.ctx.fillRect(0, 0, this.width, this.height);
      const viewW = this.width / z;
      const viewH = this.height / z;
      const mapPxW = this.getMapWidth() * 32;
      const mapPxH = this.getMapHeight() * 32;
      const focusX = mapPxW <= viewW ? mapPxW / 2 : Math.max(viewW / 2, Math.min(mapPxW - viewW / 2, this.player.x));
      const focusY = mapPxH <= viewH ? mapPxH / 2 : Math.max(viewH / 2, Math.min(mapPxH - viewH / 2, 12.5 * 32));
      this.ctx.translate(this.width / 2 + shakeDx, this.height / 2 + shakeDy);
      this.ctx.scale(z, z);
      this.ctx.translate(-focusX, -focusY);
    } else {
      this.ctx.translate(-this.camera.x + shakeDx, -this.camera.y + shakeDy);
    }

    // Defer world, NPC, material and guidance labels so they render in front of player nameplates
    this.deferredWorldLabels = [];
    this.deferWorldLabels = true;

    if (this.player.room === 'hallway') {
      this.renderHallway();
    } else if (this.player.room === 'playground') {
      this.renderPlayground();
    } else if (this.player.room === 'playground_gym') {
      this.renderGymPlaza();
    } else if (this.player.room === 'playground_memorial') {
      if (window.MemorialHillRenderer && typeof window.MemorialHillRenderer.render === 'function') {
        window.MemorialHillRenderer.render(this);
      }
    } else if (this.player.room === 'room_admin_9f') {
      if (window.AdminTowerRenderer && typeof window.AdminTowerRenderer.render9F === 'function') {
        window.AdminTowerRenderer.render9F(this);
      }
    } else if (this.player.room === 'room_admin_8f') {
      if (window.AdminTowerRenderer && typeof window.AdminTowerRenderer.render8F === 'function') {
        window.AdminTowerRenderer.render8F(this);
      }
    } else if (window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)) {
      window.AdminTowerFloorsRenderer.render(this);
    } else {
      this.renderClassroom();
    }

    // Render Mascots
    this.renderMascots();

    // Render NPCs
    this.renderNPCs();

    // Render Gym 2F PVP effects (slash, guard, sparks, bot, floats)
    if (this.player && this.player.room === 'room_gym_2f' && window.GymPvpArena) {
      if (typeof window.GymPvpArena.update === 'function') window.GymPvpArena.update(this, this._lastDtScale || 1);
      if (typeof window.GymPvpArena.renderPvpEffects === 'function') window.GymPvpArena.renderPvpEffects(this);
    } else if (window.GymPvpArena && typeof window.GymPvpArena.update === 'function') {
      window.GymPvpArena.update(this, this._lastDtScale || 1);
    }

    // Render Secret Treasure Chest if active on current floor/room
    this.renderTreasureChest();

    // End deferral: characters and player nameplates render now
    this.deferWorldLabels = false;

    // Render other players
    for (const id in this.otherPlayers) {
      this.renderOtherPlayer(this.otherPlayers[id]);
    }

    // Render Teacher Exclusive Golden Stardust Dash Particles (교사 전용 질주 황금빛 별가루)
    this.renderTeacherDashParticles();
    // Render Shoe Tier 1~5 Dash Trails & Tier 5 Afterimages
    this.renderShoeDashEffects();

    // Render Local Player
    this.renderPlayer(this.player, true);

    // Render Heal Burst Particles (후유증 해제 회복 스파클)
    if (this.koFx && this.koFx.healParticles && this.koFx.healParticles.length > 0) {
      const dtScale = this._lastDtScale || 1;
      for (let i = this.koFx.healParticles.length - 1; i >= 0; i--) {
        const pt = this.koFx.healParticles[i];
        pt.x += pt.vx * dtScale;
        pt.y += pt.vy * dtScale;
        pt.life -= 0.028 * dtScale;
        if (pt.life <= 0) {
          this.koFx.healParticles.splice(i, 1);
          continue;
        }
        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
        this.ctx.fillStyle = pt.color;
        this.ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        this.ctx.restore();
      }
    }

    // Render Ancient Bronze Dragon Foreground Effects (충격파, 강림 파편, 브레스 화염)
    this.renderDragonForegroundEffects();

    // Render 8F dark lantern vision overlay right before crisp world labels
    if (this.player && this.player.room === 'room_admin_8f' && window.AdminTowerRenderer && typeof window.AdminTowerRenderer.render8FPostPlayer === 'function') {
      window.AdminTowerRenderer.render8FPostPlayer(this);
    }
    if (this.player && window.AdminTowerFloorsRenderer && window.AdminTowerFloorsRenderer.isTowerFloorRoom(this.player.room)) {
      window.AdminTowerFloorsRenderer.renderPostPlayer(this);
    }

    // Render deferred World, NPC, Material, and Guidance Labels ON TOP of characters!
    if (this.deferredWorldLabels && this.deferredWorldLabels.length > 0) {
      const activeName = (this.activeInteractable && !this.activeInteractable.hiddenPrompt && this.activeInteractable.name) ? this.activeInteractable.name : null;
      const activeItems = [];

      // Single-pass render: 일반 라벨을 먼저 그리고, 활성 대상은 마지막에 최상단으로 렌더
      for (let i = 0; i < this.deferredWorldLabels.length; i++) {
        const item = this.deferredWorldLabels[i];
        if (activeName && item.text && item.text.includes(activeName)) {
          activeItems.push(item);
        } else {
          this._renderSharpLabelDirect(item.cx, item.cy, item.text, item.options);
        }
      }

      if (activeItems.length > 0) {
        let bestIdx = 0;
        if (activeItems.length > 1 && this.player) {
          let bestDist = Infinity;
          for (let i = 0; i < activeItems.length; i++) {
            const d = Math.hypot(activeItems[i].cx - (this.player.x + 16), activeItems[i].cy - this.player.y);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = i;
            }
          }
        }
        for (let i = 0; i < activeItems.length; i++) {
          const it = activeItems[i];
          const opts = (i === bestIdx)
            ? { ...it.options, borderColor: '#fbbf24', borderWidth: 2.2 }
            : it.options;
          this._renderSharpLabelDirect(it.cx, it.cy, it.text, opts);
        }
      }
      this.deferredWorldLabels.length = 0;
    }

    // Render and update floating texts (Heal, Gold, Exp) in world space
    if (this.floatingTexts && this.floatingTexts.length > 0) {
      const now = Date.now();
      const aliveTexts = [];
      for (let i = 0; i < this.floatingTexts.length; i++) {
        const ft = this.floatingTexts[i];
        const elapsed = now - ft.startTime;
        if (elapsed < ft.duration) {
          const progress = elapsed / ft.duration; // 0 to 1
          const currentY = ft.startY - Math.sin(progress * Math.PI * 0.5) * 45;
          const alpha = progress < 0.7 ? 1 : (1 - (progress - 0.7) / 0.3);
          const scale = progress < 0.2 ? (0.7 + (progress / 0.2) * 0.4) : (1.1 - (progress - 0.2) * 0.12);

          this.ctx.save();
          this.ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
          this.ctx.font = `900 ${Math.round(ft.fontSize * scale)}px "Pretendard", "Segoe UI", sans-serif`;
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';

          // Dark outline shadow
          this.ctx.lineWidth = 4;
          this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
          this.ctx.strokeText(ft.text, ft.x, currentY);

          // Glowing text fill
          this.ctx.fillStyle = ft.color;
          this.ctx.fillText(ft.text, ft.x, currentY);
          this.ctx.restore();

          aliveTexts.push(ft);
        }
      }
      this.floatingTexts = aliveTexts;
    }

    this.ctx.restore();

    // 3v3 Brawl Ball Scoreboard HUD
    if (window.BrawlBall) {
      window.BrawlBall.renderHUD(this.ctx);
    }

    // Ancient Bronze Dragon Screen Flash & Boss Arrival Banner Overlay
    this.renderDragonScreenOverlay();

    // 🎆 Season 1 Grand Finale Fireworks & Confetti Celebration Overlay
    this.renderSlothGrandFinaleOverlay();

    // 🌦️ Outdoor Weather Visual Overlay (운동장 & 체육관 광장 & 100주년 기념관 언덕 전용)
    if (window.CampusWeather && this.player && (this.player.room === 'playground' || this.player.room === 'playground_gym' || this.player.room === 'playground_memorial')) {
      window.CampusWeather.renderOutdoorOverlay(this.ctx, this.width, this.height, this._lastDtScale || 1);
    }
    // ⛰️ 100주년 기념관 언덕길 경사(-40%) / 평지(정상) 상태 배지
    if (window.MemorialHillRenderer && typeof window.MemorialHillRenderer.renderTerrainOverlay === 'function') {
      window.MemorialHillRenderer.renderTerrainOverlay(this);
    }

    // 🔭 Wide Optical Telescope Frame Overlay
    if (this.isTelescopeActive()) {
      this.renderTelescopeOverlay();
    }

    // 💀 기절 암전 비네팅 & 피격 순간 붉은 충격 플래시 (그라데이션 캐싱)
    if (this.player && this.player.isFallen) {
      const vigKey = `${this.width}x${this.height}`;
      if (!this._fallenVigGrad || this._fallenVigKey !== vigKey) {
        const vig = this.ctx.createRadialGradient(
          this.width / 2, this.height / 2, Math.min(this.width, this.height) * 0.22,
          this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.65
        );
        vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vig.addColorStop(1, 'rgba(2, 6, 23, 0.58)');
        this._fallenVigGrad = vig;
        this._fallenVigKey = vigKey;
      }
      this.ctx.fillStyle = this._fallenVigGrad;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    if (this.koFx && this.koFx.flashAlpha > 0.01) {
      this.ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.85, this.koFx.flashAlpha).toFixed(3)})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
      this.koFx.flashAlpha = Math.max(0, this.koFx.flashAlpha - 0.032 * (this._lastDtScale || 1));
    }

    // ========================================================
    // RENDER 3D TILT-WARP WIND STREAKS & ZONE ARRIVAL BANNER
    // ========================================================
    if (this.tiltWarp && this.tiltWarp.active) {
      const tw = this.tiltWarp;
      if (tw.streakIntensity > 0.02) {
        this.ctx.save();
        this.ctx.strokeStyle = `rgba(254, 243, 199, ${(tw.streakIntensity * 0.26).toFixed(2)})`;
        this.ctx.lineWidth = 2;
        const dirSign = tw.dir === 'enter' ? 1 : -1;
        for (let i = 0; i < 16; i++) {
          const sx = (i * 97) % this.width;
          const sy = (((i * 61 + Date.now() * 0.48 * dirSign) % this.height) + this.height) % this.height;
          this.ctx.beginPath();
          this.ctx.moveTo(sx, sy);
          this.ctx.lineTo(sx + (i % 2 ? 4 : -4), sy + 44 * dirSign * tw.streakIntensity);
          this.ctx.stroke();
        }
        this.ctx.restore();
      }
      if (tw.rawT > 0.60 && tw.rawT < 0.96) {
        const bAlpha = tw.rawT < 0.68 ? (tw.rawT - 0.60) / 0.08 : (tw.rawT > 0.88 ? (0.96 - tw.rawT) / 0.08 : 1);
        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, Math.min(1, bAlpha));
        const bw = 280, bh = 58;
        const bx = Math.round((this.width - bw) / 2);
        const by = Math.round((this.height - bh) / 2);
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
        this.ctx.beginPath();
        this.ctx.roundRect(bx, by, bw, bh, 12);
        this.ctx.fill();
        this.ctx.strokeStyle = '#facc15';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.fillStyle = '#fef08a';
        this.ctx.font = '900 16px "Pretendard", "Malgun Gothic", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(tw.bannerTitle, this.width / 2, by + 22);
        this.ctx.fillStyle = '#cbd5e1';
        this.ctx.font = '700 11.5px "Pretendard", "Malgun Gothic", sans-serif';
        this.ctx.fillText(tw.bannerSub, this.width / 2, by + 42);
        this.ctx.restore();
      }
    }

    // ========================================================
    // RENDER POKEMON FADE TO BLACK (암전 오버레이)
    // ========================================================
    if (this.fade.alpha > 0) {
      this.ctx.fillStyle = `rgba(9, 14, 26, ${this.fade.alpha})`;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }

    this.ctx.restore();
  }

  triggerKoFx() {
    if (!this.koFx) this.koFx = { flashAlpha: 0, shakePower: 0, healParticles: [] };
    this.koFx.flashAlpha = 0.68;
    this.koFx.shakePower = 12;
  }

  spawnHealBurst(wx, wy) {
    if (!this.koFx) this.koFx = { flashAlpha: 0, shakePower: 0, healParticles: [] };
    const cx = (typeof wx === 'number') ? wx : (this.player ? this.player.x + 12 : 0);
    const cy = (typeof wy === 'number') ? wy : (this.player ? this.player.y : 0);
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
      const spd = 1.0 + Math.random() * 1.9;
      this.koFx.healParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 0.7,
        life: 1,
        color: i % 2 === 0 ? '#4ade80' : '#fef08a',
        size: 3 + Math.random() * 2.5
      });
    }
  }

  renderTelescopeOverlay() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const p = this.telescope ? (this.telescope.progress || 0) : 1;
    const fade = Math.max(0.05, Math.min(1, p));
    ctx.save();
    ctx.globalAlpha = fade;

    // Subtle corner optical vignette (keeps center panorama razor sharp)
    const vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.42, cx, cy, Math.hypot(cx, cy));
    vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
    vig.addColorStop(0.75, 'rgba(2, 6, 23, 0.14)');
    vig.addColorStop(1, 'rgba(2, 6, 23, 0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Precision optical brass + cyan inner reticle frame
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Corner viewfinder brackets
    const br = 22;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    [
      [16, 16 + br, 16, 16, 16 + br, 16],
      [w - 16 - br, 16, w - 16, 16, w - 16, 16 + br],
      [16, h - 16 - br, 16, h - 16, 16 + br, h - 16],
      [w - 16 - br, h - 16, w - 16, h - 16, w - 16, h - 16 - br]
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
    });

    ctx.restore();
  }

  /**
   * High-Legibility Pill Badge & Outlined Korean Typography Renderer
   */
  drawSharpLabel(cx, cy, text, options = {}) {
    if (this.deferWorldLabels) {
      if (!this.deferredWorldLabels) this.deferredWorldLabels = [];
      this.deferredWorldLabels.push({
        cx: cx + (this._deferredLabelOffsetX || 0),
        cy: cy + (this._deferredLabelOffsetY || 0),
        text,
        options
      });
      return;
    }
    this._renderSharpLabelDirect(cx, cy, text, options);
  }

  _renderSharpLabelDirect(cx, cy, text, options = {}) {
    const {
      bgColor = 'rgba(15, 23, 42, 0.94)',
      borderColor = '#cbd5e1',
      borderWidth = 1.5,
      textColor = '#ffffff',
      fontSize = 12.5,
      paddingX = 10,
      height = 22
    } = options;

    this.ctx.save();
    this.ctx.font = `800 ${fontSize}px "Pretendard", "Malgun Gothic", "Noto Sans KR", sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const textWidth = this.ctx.measureText(text).width;
    const boxW = Math.max(48, textWidth + paddingX * 2);
    const boxH = height;
    const bx = cx - boxW / 2;
    const by = cy - boxH / 2;

    // Soft drop shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    this.ctx.beginPath();
    this.ctx.roundRect(bx + 1, by + 2, boxW, boxH, 6);
    this.ctx.fill();

    // Pill background
    this.ctx.fillStyle = bgColor;
    this.ctx.beginPath();
    this.ctx.roundRect(bx, by, boxW, boxH, 6);
    this.ctx.fill();

    // Crisp border
    this.ctx.strokeStyle = borderColor;
    this.ctx.lineWidth = borderWidth;
    this.ctx.stroke();

    // Dark stroke outline around letters for 100% legibility
    this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    this.ctx.lineWidth = 2.8;
    this.ctx.lineJoin = 'round';
    this.ctx.strokeText(text, cx, cy + 0.5);

    // Bright fill
    this.ctx.fillStyle = textColor;
    this.ctx.fillText(text, cx, cy + 0.5);
    this.ctx.restore();
  }

  // ========================================================
  // HIGH-RESOLUTION SCHOOL PIXEL ART RENDERING PIPELINE
  // ========================================================

  // 1. High-Res Warm Wood Plank Flooring (Classroom Interior)
  drawHighResWoodPlankFloor(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;

    // 4 horizontal floor planks per 32x32 tile (8px per plank)
    const plankColors = ['#e6b56e', '#dfad64', '#d8a459', '#eab974'];
    for (let i = 0; i < 4; i++) {
      const plankY = py + i * 8;
      const cIdx = (ty * 4 + i + tx) % 4;
      this.ctx.fillStyle = plankColors[cIdx];
      this.ctx.fillRect(px, plankY, 32, 8);

      // Top 1px soft highlight
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      this.ctx.fillRect(px, plankY, 32, 1);

      // Bottom 1px dark plank groove
      this.ctx.fillStyle = '#8f5f24';
      this.ctx.fillRect(px, plankY + 7, 32, 1);

      // Subtle fine wood grain streak
      this.ctx.fillStyle = 'rgba(120, 80, 28, 0.14)';
      const grainOffset = ((tx * 17 + ty * 7 + i * 5) % 18) + 2;
      this.ctx.fillRect(px + grainOffset, plankY + 3, 14, 1);

      // Vertical staggered butt joint
      const jointX = ((ty * 19 + i * 11) % 26) + 3;
      this.ctx.fillStyle = '#6f4514';
      this.ctx.fillRect(px + jointX, plankY, 1, 7);

      // Tiny nail dots at plank end
      this.ctx.fillStyle = '#543209';
      this.ctx.fillRect(px + jointX + 2, plankY + 2, 1, 1);
      this.ctx.fillRect(px + jointX + 2, plankY + 5, 1, 1);
    }
  }

  // 2. High-Res Clean School Terrazzo / Linoleum Floor (Hallway Corridor)
  drawHighResHallwayTile(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;

    // Alternating clean warm-ivory checkerboard
    const isAlt = (tx + ty) % 2 === 0;
    this.ctx.fillStyle = isAlt ? '#faf8f2' : '#f0ede4';
    this.ctx.fillRect(px, py, 32, 32);

    // 1px crisp grout border
    this.ctx.strokeStyle = '#dcd8ce';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(px + 0.5, py + 0.5, 31, 31);

    // Subtle terrazzo marble micro-specks
    const seed = (tx * 31 + ty * 17);
    this.ctx.fillStyle = '#a8a29e';
    this.ctx.fillRect(px + (seed % 24) + 4, py + ((seed * 3) % 24) + 4, 1.5, 1.5);
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px + ((seed * 7) % 24) + 4, py + ((seed * 11) % 24) + 4, 1.5, 1.5);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + ((seed * 13) % 24) + 4, py + ((seed * 5) % 24) + 4, 1.5, 1.5);

    // Polished corner reflection sheen
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    this.ctx.fillRect(px + 2, py + 2, 8, 2);
    this.ctx.fillRect(px + 2, py + 4, 3, 4);
  }

  // 3. High-Res School Wall System (Ceiling molding, ivory plaster, chair rail & wood wainscoting)
  drawHighResWall(tx, ty, isClassroom = false) {
    const px = tx * 32;
    const py = ty * 32;

    if (ty <= 1) {
      // Ceiling Crown Molding (Upper Wall)
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(px, py, 32, 8);
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(px, py + 8, 32, 10);
      this.ctx.fillStyle = '#b45309';
      this.ctx.fillRect(px, py + 8, 32, 2); // 1px highlight line
      this.ctx.fillStyle = '#fefce8'; // Ivory wall plaster
      this.ctx.fillRect(px, py + 18, 32, 14);
    } else if (ty === 2) {
      // Middle Wall (Clean Ivory plaster with vertical subtle texture)
      this.ctx.fillStyle = '#fefce8';
      this.ctx.fillRect(px, py, 32, 24);
      this.ctx.fillStyle = 'rgba(234, 179, 8, 0.08)';
      this.ctx.fillRect(px + 8, py, 1, 24);
      this.ctx.fillRect(px + 20, py, 1, 24);

      // Chair-rail wooden molding band
      this.ctx.fillStyle = '#92400e';
      this.ctx.fillRect(px, py + 24, 32, 8);
      this.ctx.fillStyle = '#d97706';
      this.ctx.fillRect(px, py + 24, 32, 2); // top highlight
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(px, py + 31, 32, 1); // bottom shadow
    } else if (ty === 3 || (isClassroom && ty >= this.getMapHeight() - 2)) {
      // Lower Wall Wainscoting (나무 루바 패널) with vertical slats
      this.ctx.fillStyle = '#b45309';
      this.ctx.fillRect(px, py, 32, 26);

      // Vertical wooden slats (4px spacing)
      for (let s = 0; s < 32; s += 8) {
        this.ctx.fillStyle = '#f59e0b';
        this.ctx.fillRect(px + s, py, 1, 26);
        this.ctx.fillStyle = '#78350f';
        this.ctx.fillRect(px + s + 7, py, 1, 26);
      }

      // Baseboard Molding (하단 걸레받이 몰딩)
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(px, py + 26, 32, 6);
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(px, py + 26, 32, 1);

      // Drop shadow on floor
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      this.ctx.fillRect(px, py + 32, 32, 4);
    } else {
      // Side vertical architectural column walls (tx === 0 or tx === MAP_WIDTH - 1)
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(px, py, 32, 32);
      this.ctx.fillStyle = '#b45309';
      this.ctx.fillRect(px + 4, py, 24, 32);
      this.ctx.fillStyle = '#f59e0b';
      this.ctx.fillRect(px + 4, py, 2, 32);
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(px + 26, py, 2, 32);
    }
  }

  // 4. High-Res Corridor Sunny Window (Blue sky, clouds, sunlight cast on floor)
  drawHighResWindow(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;

    // Window Outer Frame
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(px - 2, py + 4, 36, 44);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(px, py + 6, 32, 40);

    // Sky gradient inside window
    const sky = this.ctx.createLinearGradient(px, py + 8, px, py + 44);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(1, '#bae6fd');
    this.ctx.fillStyle = sky;
    this.ctx.fillRect(px + 2, py + 8, 28, 36);

    // Fluffy pixel clouds
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 6, py + 14, 10, 4);
    this.ctx.fillRect(px + 8, py + 12, 6, 3);
    this.ctx.fillRect(px + 18, py + 20, 8, 3);

    // Campus green treetops at bottom
    this.ctx.fillStyle = '#15803d';
    this.ctx.beginPath();
    this.ctx.arc(px + 10, py + 42, 8, Math.PI, 0, false);
    this.ctx.arc(px + 22, py + 42, 9, Math.PI, 0, false);
    this.ctx.fill();

    // Window Cross Sashes
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(px + 15, py + 8, 2, 36);
    this.ctx.fillRect(px + 2, py + 24, 28, 2);

    // Diagonal glass sheen
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 4, py + 8);
    this.ctx.lineTo(px + 12, py + 8);
    this.ctx.lineTo(px + 4, py + 32);
    this.ctx.fill();

    // Soft warm sunlight shaft projected onto hallway floor
    this.ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
    this.ctx.beginPath();
    this.ctx.moveTo(px - 4, py + 48);
    this.ctx.lineTo(px + 36, py + 48);
    this.ctx.lineTo(px + 52, py + 140);
    this.ctx.lineTo(px - 20, py + 140);
    this.ctx.closePath();
    this.ctx.fill();
  }

  // 5. High-Res Classroom Sliding Door with Brass Plaque
  drawHighResDoor(r) {
    const isCareer = (r.id === 'room_career');
    const isStaffOffice = (r.id === 'room_staff_office');
    const px = r.doorX * 32;
    if (isCareer || isStaffOffice) {
      // 🌟 대형 슬라이딩 도어 (약 96px 폭, 3타일 확장)
      const py = 3 * 32 - 12;
      const dw = 96; // 2배 너비
      // 상단 러너 트랙
      this.ctx.fillStyle = isStaffOffice ? '#c084fc' : '#f59e0b';
      this.ctx.fillRect(px - 14, py + 8, dw + 28, 6);
      this.ctx.fillStyle = isStaffOffice ? '#f3e8ff' : '#fef08a';
      this.ctx.fillRect(px - 14, py + 8, dw + 28, 1.5);

      // 외곽 도어 프레임
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(px - 6, py + 14, dw + 12, 43);
      this.ctx.fillStyle = isStaffOffice ? '#581c87' : '#1e3a8a';
      this.ctx.fillRect(px - 4, py + 16, dw + 8, 40);

      // 좌/우 2개의 대형 유리 패널
      const panelW = 42;
      this.ctx.fillStyle = isStaffOffice ? '#c084fc' : '#38bdf8';
      this.ctx.fillRect(px, py + 19, panelW, 34);
      this.ctx.fillRect(px + panelW + 4, py + 19, panelW, 34);

      // 유리 반사광
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      this.ctx.fillRect(px + 5, py + 22, 6, 26);
      this.ctx.fillRect(px + panelW + 9, py + 22, 6, 26);

      // 황금 손잡이 쌍
      this.ctx.fillStyle = '#fbbf24';
      this.ctx.fillRect(px + panelW - 5, py + 28, 3, 16);
      this.ctx.fillRect(px + panelW + 6, py + 28, 3, 16);

      // 대형 명패
      const plaqueTitle = r.plaqueName || (isStaffOffice ? '🏛️ 교무실' : '🌟 진로상담실');
      const plaqueBg = isStaffOffice ? 'rgba(88, 28, 135, 0.95)' : 'rgba(30, 58, 138, 0.95)';
      const plaqueBorder = isStaffOffice ? '#c084fc' : '#fbbf24';
      this.drawSharpLabel(px + dw / 2, py - 4, plaqueTitle, {
        bgColor: plaqueBg,
        borderColor: plaqueBorder,
        textColor: '#fef08a',
        fontSize: 12.5,
        paddingX: 14,
        height: 22
      });
      return;
    }
    const py = 3 * 32 - 12;

    // Sliding Door Overhead Runner Track
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px - 6, py + 12, 44, 4);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(px - 6, py + 12, 44, 1);

    // Door Outer Frame
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(px - 4, py + 16, 40, 48);

    // Door Wood Body
    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(px, py + 18, 32, 44);

    // Upper Glass Observation Pane
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(px + 4, py + 22, 24, 16);
    this.ctx.fillStyle = '#e0f2fe';
    this.ctx.fillRect(px + 5, py + 23, 22, 14);
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.fillRect(px + 7, py + 24, 6, 12);

    // Lower Door Wood Slats
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px + 4, py + 42, 24, 16);
    for (let dy = 0; dy < 16; dy += 4) {
      this.ctx.fillStyle = '#b45309';
      this.ctx.fillRect(px + 5, py + 43 + dy, 22, 2);
    }

    // Stainless Steel Door Pull Handle
    this.ctx.fillStyle = '#f1f5f9';
    this.ctx.fillRect(px + 26, py + 34, 3, 14);
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(px + 28, py + 34, 1, 14);

    // Class Nameplate Plaque mounted above door
    const doorLocked = this.isRoomLockedForPlayer(r);
    let doorTitle = doorLocked
      ? (r.requiredLevel ? `✨ ${r.name} (Lv.${r.requiredLevel} 🔒)` : `🚪 ${r.name} 🔒`)
      : (r.id === 'room_706' ? `✨ ${r.name}` : `🚪 ${r.name}`);
    let isLowHp = false;
    if (r.id === 'room_702' && !this.player.isTeacher && this.player.hp !== undefined && this.player.maxHp) {
      if ((this.player.hp / this.player.maxHp) < 0.7) {
        doorTitle = `⚠️ ${r.name} (체력 70% 필요)`;
        isLowHp = true;
      }
    }
    const isBoutiqueOpen = (r.id === 'room_706' && !doorLocked);
    this.drawSharpLabel(px + 16, py + 4, doorTitle, {
      bgColor: (doorLocked || isLowHp) ? '#450a0a' : (isBoutiqueOpen ? '#3b0764' : '#1e1b4b'),
      borderColor: (doorLocked || isLowHp) ? '#f87171' : (isBoutiqueOpen ? '#facc15' : '#f59e0b'),
      textColor: (doorLocked || isLowHp) ? '#fecaca' : '#fef08a',
      fontSize: 13,
      paddingX: 11,
      height: 22
    });
  }

  // 6. High-Res Classroom Blackboard with Aluminum Frame & School Motto
  drawHighResBlackboard(cr, centerTileX = 15) {
    const bw = 14 * 32;
    const bx = Math.round((centerTileX * 32) - (bw / 2));
    const by = 10;
    const bh = 2 * 32 + 6;

    // Outer Aluminum & Wood Trim
    this.ctx.fillStyle = '#64748b';
    this.ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);

    // Deep Green Magnetic Blackboard Surface
    const boardGrad = this.ctx.createLinearGradient(bx, by, bx, by + bh);
    boardGrad.addColorStop(0, '#064e3b');
    boardGrad.addColorStop(1, '#022c22');
    this.ctx.fillStyle = boardGrad;
    this.ctx.fillRect(bx, by, bw, bh);

    // Top Center School Motto Crest
    this.drawSharpLabel(bx + bw / 2, by - 3, '🏫 교훈: 참과 사랑에 사는 사명인', {
      bgColor: '#1e1b4b',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 14,
      height: 20
    });

    // 5층 및 진로실은 칠판을 완전히 빈 칸으로 유지
    const isEmptyRoom = (this.player.floor === 5 || this.player.room === 'room_career' || (cr && cr.teacherDesk === null && this.player.room !== 'room_705'));
    if (this.player.room === 'room_705') {
      this.ctx.save();
      this.ctx.font = '800 13px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      this.ctx.lineWidth = 2.5;
      this.ctx.lineJoin = 'round';

      this.ctx.strokeText('⚗️ 1-5 연금과학 연구실: 원소 변환의 법칙 ✨', bx + 16, by + 25);
      this.ctx.fillStyle = '#c084fc';
      this.ctx.fillText('⚗️ 1-5 연금과학 연구실: 원소 변환의 법칙 ✨', bx + 16, by + 25);

      this.ctx.font = '700 11px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.strokeText('• 등가교환: Gold ➔ 목재(10G) / 허브(10G) / 개나리(25G)', bx + 18, by + 43);
      this.ctx.fillStyle = '#fde047';
      this.ctx.fillText('• 등가교환: Gold ➔ 목재(10G) / 허브(10G) / 개나리(25G)', bx + 18, by + 43);

      this.ctx.strokeText('• 대형 연금술 솥과 졍경슉 선생님 앞에서 SPACE를 눌러 연성하세요!', bx + 18, by + 59);
      this.ctx.fillStyle = '#67e8f9';
      this.ctx.fillText('• 대형 연금술 솥과 졍경슉 선생님 앞에서 SPACE를 눌러 연성하세요!', bx + 18, by + 59);

      // Right Side: Alchemy Crest Box
      this.ctx.strokeStyle = '#c084fc';
      this.ctx.lineWidth = 1.5;
      this.ctx.strokeRect(bx + bw - 144, by + 13, 128, 46);
      this.ctx.fillStyle = 'rgba(88, 28, 135, 0.45)';
      this.ctx.fillRect(bx + bw - 144, by + 13, 128, 46);

      this.ctx.font = '800 11px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.lineWidth = 2.5;
      this.ctx.strokeText('[ ⚗️ 재료 연성실 ]', bx + bw - 80, by + 30);
      this.ctx.fillStyle = '#fde047';
      this.ctx.fillText('[ ⚗️ 재료 연성실 ]', bx + bw - 80, by + 30);

      this.ctx.font = '700 10.5px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.strokeText('담임 졍경슉 👩‍🏫', bx + bw - 80, by + 48);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText('담임 졍경슉 👩‍🏫', bx + bw - 80, by + 48);
      this.ctx.restore();
    } else if (!isEmptyRoom) {
      // Crisp Chalk Writing on Blackboard for regular classrooms
      this.ctx.save();
      this.ctx.font = '800 13.5px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.textAlign = 'left';
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      this.ctx.lineWidth = 2.5;
      this.ctx.lineJoin = 'round';

      this.ctx.strokeText('Lesson 1: Nice to Meet You! ✨', bx + 16, by + 25);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText('Lesson 1: Nice to Meet You! ✨', bx + 16, by + 25);

      this.ctx.font = '700 11.5px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.strokeText('• Key Words: dream, wisdom, future, courage', bx + 18, by + 43);
      this.ctx.fillStyle = '#fef08a';
      this.ctx.fillText('• Key Words: dream, wisdom, future, courage', bx + 18, by + 43);

      this.ctx.strokeText('• Today\'s Mission: English Word Quest & Crafting', bx + 18, by + 59);
      this.ctx.fillStyle = '#bae6fd';
      this.ctx.fillText('• Today\'s Mission: English Word Quest & Crafting', bx + 18, by + 59);

      // Right Side: Neat Vocabulary Quiz Note Box
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.lineWidth = 1.5;
      this.ctx.strokeRect(bx + bw - 144, by + 13, 128, 46);
      this.ctx.font = '800 11px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      this.ctx.lineWidth = 2.5;
      this.ctx.strokeText('[ 칠판 퀴즈 풀기 ]', bx + bw - 80, by + 30);
      this.ctx.fillStyle = '#fde047';
      this.ctx.fillText('[ 칠판 퀴즈 풀기 ]', bx + bw - 80, by + 30);

      this.ctx.font = '700 10.5px "Pretendard", "Malgun Gothic", sans-serif';
      this.ctx.strokeText('골드 획득!', bx + bw - 80, by + 48);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText('골드 획득!', bx + bw - 80, by + 48);
      this.ctx.restore();
    }

    // Bottom Full-Length Aluminum Chalk Ledge
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(bx - 6, by + bh, bw + 12, 6);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(bx - 6, by + bh, bw + 12, 2);

    // Chalk Sticks (White, Yellow, Pink, Sky Blue)
    const chalks = ['#ffffff', '#facc15', '#f472b6', '#38bdf8'];
    for (let c = 0; c < chalks.length; c++) {
      this.ctx.fillStyle = chalks[c];
      this.ctx.fillRect(bx + 40 + c * 14, by + bh - 2, 9, 3);
    }

    // Felt Blackboard Eraser
    this.ctx.fillStyle = '#78350f'; // wooden back
    this.ctx.fillRect(bx + 110, by + bh - 4, 18, 4);
    this.ctx.fillStyle = '#e2e8f0'; // felt with chalk dust
    this.ctx.fillRect(bx + 110, by + bh - 1, 18, 2);
  }

  // 7. High-Res Teacher Podium Desk with Laptop & Books
  drawHighResTeacherDesk(cr) {
    const dx = cr.teacherDesk.x * 32 - 18;
    const dy = cr.teacherDesk.y * 32;
    const dw = 68;
    const dh = 32;

    // Floor Drop Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(dx + 4, dy + dh - 2, dw - 4, 6);

    // Desk Body (Rich Warm Walnut)
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(dx, dy + 10, dw, dh - 10);
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(dx + 2, dy + 12, dw - 4, dh - 14);

    // Beveled Desk Top Surface
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(dx - 2, dy, dw + 4, 12);
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fillRect(dx - 2, dy, dw + 4, 2); // 1px highlight

    // Open Teacher Laptop
    this.ctx.fillStyle = '#cbd5e1';
    this.ctx.fillRect(dx + 8, dy + 2, 16, 8); // keyboard base
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(dx + 8, dy - 7, 16, 9); // screen
    this.ctx.fillStyle = '#e0f2fe';
    this.ctx.fillRect(dx + 9, dy - 6, 14, 7); // LCD display glow

    // Desktop Microphone
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(dx + 28, dy + 2, 3, 3);
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(dx + 29, dy + 2);
    this.ctx.lineTo(dx + 30, dy - 4);
    this.ctx.stroke();

    // Stacked English Textbooks
    this.ctx.fillStyle = '#dc2626';
    this.ctx.fillRect(dx + 42, dy + 3, 16, 3);
    this.ctx.fillStyle = '#2563eb';
    this.ctx.fillRect(dx + 41, dy + 6, 17, 3);

    // Pen Holder with Pens
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(dx + 35, dy + 2, 5, 6);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(dx + 36, dy - 2, 1, 4);
    this.ctx.fillStyle = '#3b82f6';
    this.ctx.fillRect(dx + 38, dy - 3, 1, 5);

    // Desk Label
    this.drawSharpLabel(dx + dw / 2, dy + 22, '📑 교탁(골드)', {
      bgColor: 'rgba(28, 25, 23, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 8,
      height: 19
    });
  }

  // 8. High-Res Student Desk & Ergonomic Chair
  drawHighResStudentDesk(d) {
    const px = d.x * 32;
    const py = d.y * 32;

    // Drop Shadow on floor
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    this.ctx.fillRect(px + 2, py + 26, 28, 5);

    // --- CHAIR (Tucked Behind Desk) ---
    // Curved Wooden Backrest
    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(px + 6, py - 4, 20, 5);
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(px + 7, py - 4, 18, 1); // highlight
    // Chair Vertical Backrest Spindles
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 10, py + 1, 2, 6);
    this.ctx.fillRect(px + 20, py + 1, 2, 6);
    // Chair Seat
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px + 5, py + 6, 22, 5);

    // --- DESK BODY ---
    // Tubular Steel Desk Frame
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 3, py + 18, 3, 10);
    this.ctx.fillRect(px + 26, py + 18, 3, 10);
    this.ctx.fillRect(px + 3, py + 22, 26, 2); // foot bar

    // Under-desk Book Slot with Blue Textbook Spine
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + 4, py + 14, 24, 6);
    this.ctx.fillStyle = '#2563eb';
    this.ctx.fillRect(px + 7, py + 15, 12, 4); // textbook spine
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 9, py + 16, 7, 1);

    // Smooth Beech Wood Desk Top Surface
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fillRect(px, py + 8, 32, 10);
    this.ctx.fillStyle = '#fef3c7';
    this.ctx.fillRect(px, py + 8, 32, 1); // 1px front highlight
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px, py + 17, 32, 1); // 1px bottom edge

    // Recessed Pencil Groove on Desk with Green Pencil
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px + 5, py + 10, 22, 2);
    this.ctx.fillStyle = '#22c55e';
    this.ctx.fillRect(px + 8, py + 10, 10, 1); // pencil
  }

  // 8-B. Render 1학년 3반: 영어 타자 컴퓨터실 & 산성비 방어 기지
  renderAcidRainComputerLab(cr) {
    if (cr && cr.leaderboardBoard) {
      this.drawHighResLeaderboard(cr.leaderboardBoard);
    }
    const termX = 15 * 32;
    const termY = 5 * 32;

    // 1. Digital Cyber Floor Mat under Central Terminal
    this.ctx.fillStyle = 'rgba(14, 165, 233, 0.12)';
    this.ctx.fillRect(termX - 64, termY - 16, 128, 48);
    this.ctx.strokeStyle = '#0284c7';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(termX - 64, termY - 16, 128, 48);

    // 2. Central Acid Rain Mainframe Terminal (크고 웅장한 중앙 메인 단말기)
    const px = termX - 32;
    const py = termY - 24;

    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(px, py + 18, 64, 22);
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + 2, py + 20, 60, 18);

    const now = Date.now();
    const blink = Math.sin(now / 220) > 0;

    // Left Screen (Terminal matrix rain)
    this.ctx.fillStyle = '#020617';
    this.ctx.fillRect(px + 4, py, 26, 18);
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.font = 'bold 7px monospace';
    this.ctx.fillText(blink ? '> RAIN' : '> WORD', px + 7, py + 12);

    // Right Screen (Status radar)
    this.ctx.fillStyle = '#020617';
    this.ctx.fillRect(px + 34, py, 26, 18);
    this.ctx.fillStyle = '#10b981';
    this.ctx.font = 'bold 7px monospace';
    this.ctx.fillText('TYPING', px + 36, py + 12);

    // Keyboard & Glowing Mouse
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 14, py + 22, 22, 6);
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(px + 40, py + 23, 5, 4);

    // Terminal Nameplate
    this.drawSharpLabel(termX, termY - 32, '🖥️ 산성비 타자 컴퓨터 (방어전)', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#ffffff',
      fontSize: 11.5,
      paddingX: 10,
      height: 22
    });

    // 3. Server Rack Cabinet (선생님 메인 서버 x: 8, y: 4)
    if (cr.teacherDesk) {
      const sx = cr.teacherDesk.x * 32;
      const sy = cr.teacherDesk.y * 32;

      this.ctx.fillStyle = '#020617';
      this.ctx.fillRect(sx - 4, sy - 12, 40, 48);
      this.ctx.strokeStyle = '#334155';
      this.ctx.lineWidth = 1.5;
      this.ctx.strokeRect(sx - 4, sy - 12, 40, 48);

      for (let s = 0; s < 4; s++) {
        const slotY = sy - 8 + s * 10;
        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(sx, slotY, 32, 7);
        this.ctx.fillStyle = ((now + s * 300) % 800 < 400) ? '#10b981' : '#3b82f6';
        this.ctx.fillRect(sx + 4, slotY + 2, 3, 3);
        this.ctx.fillStyle = ((now + s * 500) % 600 < 300) ? '#f59e0b' : '#64748b';
        this.ctx.fillRect(sx + 9, slotY + 2, 3, 3);
      }

      this.drawSharpLabel(sx + 16, sy - 20, '🎛️ 메인 서버', {
        bgColor: 'rgba(15, 23, 42, 0.9)',
        borderColor: '#10b981',
        textColor: '#a7f3d0',
        fontSize: 10.5,
        paddingX: 7,
        height: 19
      });
    }

    // 4. Computer Workstation Desks (학생 컴퓨터 책상들)
    for (const d of (cr.desks || [])) {
      this.drawHighResComputerDesk(d);
    }
  }

  // 8-B-2. Render 1학년 4반: 드럼 치는 도덕쌤의 락스피릿 교실
  renderDrumMoralClassroom(cr) {
    const drumX = (cr.drumKit ? cr.drumKit.x : 19) * 32;
    const drumY = (cr.drumKit ? cr.drumKit.y : 5) * 32;

    // 1. Stage Lighting & Soundproof Velvet Mat
    this.ctx.fillStyle = 'rgba(136, 19, 55, 0.45)';
    this.ctx.beginPath();
    this.ctx.ellipse(drumX, drumY + 10, 68, 40, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Stage Spot Light Aura
    const grad = this.ctx.createRadialGradient(drumX, drumY - 5, 8, drumX, drumY + 8, 80);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.ellipse(drumX, drumY + 5, 80, 50, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. High-Res Drum Kit on Stage
    this.drawHighResDrumKit(drumX, drumY);

    // 3. Teacher Desk (도덕 교탁)
    if (cr.teacherDesk) {
      this.drawHighResTeacherDesk(cr);
    }

    // 4. Student Desks with Sheet Music
    for (const d of (cr.desks || [])) {
      this.drawHighResStudentDesk(d);
      const sx = d.x * 32;
      const sy = d.y * 32;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(sx + 5, sy + 6, 10, 8);
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(sx + 7, sy + 8, 6, 1);
      this.ctx.fillRect(sx + 7, sy + 10, 6, 1);

      this.drawSharpLabel(sx + 16, sy - 18, `🪑 ${d.seatIndex || (cr.desks.indexOf(d) + 1)}번 의자`, {
        bgColor: 'rgba(15, 23, 42, 0.92)',
        borderColor: '#38bdf8',
        textColor: '#e0f2fe',
        fontSize: 9.5,
        paddingX: 5,
        height: 17
      });
    }
  }

  // Draw High-Res 8-Bit Drum Kit (Bass, Snare, Toms, Cymbals, Amps, Throne)
  drawHighResDrumKit(x, y) {
    this.ctx.save();

    // 1. Vintage Stage Amplifiers (Left & Right)
    // Left Amp
    this.ctx.fillStyle = '#18181b';
    this.ctx.fillRect(x - 56, y - 10, 22, 28);
    this.ctx.fillStyle = '#78350f'; // vintage gold tweed grill
    this.ctx.fillRect(x - 54, y - 6, 18, 20);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 6px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('ROCK', x - 45, y + 6);

    // Right Amp
    this.ctx.fillStyle = '#18181b';
    this.ctx.fillRect(x + 36, y - 10, 22, 28);
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(x + 38, y - 6, 18, 20);
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillText('ETHIC', x + 47, y + 6);

    // 2. Drum Throne (Stool behind bass drum)
    this.ctx.fillStyle = '#09090b';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y - 16, 10, 5, 0, 0, Math.PI * 2);
    this.ctx.fill();
    // Crossed Drumsticks on throne
    this.ctx.strokeStyle = '#fef08a';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 7, y - 20);
    this.ctx.lineTo(x + 7, y - 12);
    this.ctx.moveTo(x + 7, y - 20);
    this.ctx.lineTo(x - 7, y - 12);
    this.ctx.stroke();

    // 3. Central Bass Drum (22" Big Kick Drum)
    // Shell Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 14, 20, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Bass Drum Outer Rim (Sparkling Wine Red / Crimson Velvet)
    this.ctx.fillStyle = '#881337';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 2, 20, 18, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Chrome Rim & Lugs
    this.ctx.strokeStyle = '#e2e8f0';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Front Resonant Head (Glossy Black with Gold Text)
    this.ctx.fillStyle = '#0f172a';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 2, 17, 15, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Logo on Bass Drum Head
    this.ctx.fillStyle = '#fde047';
    this.ctx.font = 'bold 7px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('SOONGSIL', x, y - 1);
    this.ctx.font = 'bold 6px monospace';
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillText('BEAT 4', x, y + 7);

    // Kick Legs
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 16, y + 14);
    this.ctx.lineTo(x - 22, y + 18);
    this.ctx.moveTo(x + 16, y + 14);
    this.ctx.lineTo(x + 22, y + 18);
    this.ctx.stroke();

    // 4. Mounted Toms (Rack Toms) over bass drum
    // High Tom (Left)
    this.ctx.fillStyle = '#9f1239';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 9, y - 11, 8, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#cbd5e1';
    this.ctx.lineWidth = 1.2;
    this.ctx.stroke();

    // Mid Tom (Right)
    this.ctx.fillStyle = '#9f1239';
    this.ctx.beginPath();
    this.ctx.ellipse(x + 9, y - 11, 8, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#cbd5e1';
    this.ctx.lineWidth = 1.2;
    this.ctx.stroke();

    // 5. Snare Drum on Chrome Stand (Left side)
    this.ctx.strokeStyle = '#64748b';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 23, y + 2);
    this.ctx.lineTo(x - 23, y + 12);
    this.ctx.stroke();

    this.ctx.fillStyle = '#e2e8f0'; // White Coated Head
    this.ctx.beginPath();
    this.ctx.ellipse(x - 23, y + 2, 9, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#38bdf8'; // Blue Accent Ring
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // 6. Floor Tom (Right side)
    this.ctx.fillStyle = '#881337';
    this.ctx.beginPath();
    this.ctx.ellipse(x + 24, y + 5, 11, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#e2e8f0';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // 7. Cymbals (Gleaming Brass / Gold)
    // Hi-Hat Cymbals (Far Left)
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 36, y - 10);
    this.ctx.lineTo(x - 36, y + 14);
    this.ctx.stroke();

    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 36, y - 8, 12, 4, -0.1, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#fef08a';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Crash Cymbal (Top Left Boom Stand)
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 22, y - 24);
    this.ctx.lineTo(x - 26, y - 6);
    this.ctx.stroke();

    this.ctx.fillStyle = '#fbbf24';
    this.ctx.beginPath();
    this.ctx.ellipse(x - 22, y - 24, 13, 4.5, -0.2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#fffbeb';
    this.ctx.stroke();

    // Ride Cymbal (Top Right Boom Stand)
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x + 24, y - 22);
    this.ctx.lineTo(x + 28, y - 4);
    this.ctx.stroke();

    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.ellipse(x + 24, y - 22, 15, 5, 0.2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#fef08a';
    this.ctx.stroke();

    // 8. Music Stand with Sheet Music (Right of Drum)
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x + 44, y + 8);
    this.ctx.lineTo(x + 44, y + 20);
    this.ctx.stroke();
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(x + 39, y + 2, 10, 8);
    this.ctx.fillStyle = '#0f172a';
    this.ctx.font = 'bold 6px monospace';
    this.ctx.fillText('♪♫', x + 44, y + 8);

    // 9. Floating World Label
    this.drawSharpLabel(x, y - 36, '🥁 락앤롤 드럼 세트', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#fbbf24',
      textColor: '#ffffff',
      fontSize: 11,
      paddingX: 9,
      height: 20
    });

    this.ctx.restore();
  }

  // ========================================================
  // 🌟 5층 대형 진로실: 진로 방탈출 6대 단서 & 직업 패시브 아카데미 (고급 그래픽 리뉴얼)
  // ========================================================
  drawCareerRoomFloorTile(tx, ty) {
    const ctx = this.ctx;
    const px = tx * 32;
    const py = ty * 32;

    // 1. 중앙 메인 애비뉴 (출입구 x:28..32 -> 탈출 도어락 & 상담실 연결 통로)
    const isMainAisle = (tx >= 28 && tx <= 32 && ty >= 7 && ty <= 16);
    const isCrossAisle = (ty === 8 && tx >= 27 && tx <= 42) || (ty === 13 && tx >= 32 && tx <= 42);
    if (isMainAisle || isCrossAisle) {
      const check = (tx + ty) % 2 === 0;
      ctx.fillStyle = check ? '#e2e8f0' : '#dbe4ef';
      ctx.fillRect(px, py, 32, 32);
      // 미세 테라조 스펙클
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(px + ((tx * 7 + ty * 3) % 22) + 4, py + ((tx * 5 + ty * 11) % 22) + 4, 2, 2);
      // 메인 통로 좌우 골드 라인
      if (isMainAisle && tx === 28) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
        ctx.fillRect(px, py, 3, 32);
      } else if (isMainAisle && tx === 32) {
        ctx.fillStyle = 'rgba(59, 130, 246, 0.35)';
        ctx.fillRect(px + 29, py, 3, 32);
      }
      return;
    }

    // 2. 북유럽 모던 라이트 오크 마루 (밝고 따뜻한 파케 톤, 거친 검정 격자 제거)
    const plankShift = (ty % 2) * 16;
    const shadeIdx = (tx + Math.floor((ty + 1) / 2)) % 3;
    const tones = ['#efe6d5', '#ebe0cc', '#f3ebdc'];
    ctx.fillStyle = tones[shadeIdx];
    ctx.fillRect(px, py, 32, 32);

    // 은은한 가로 나뭇결 라인
    ctx.fillStyle = 'rgba(180, 154, 118, 0.16)';
    ctx.fillRect(px, py + 15, 32, 1);
    ctx.fillRect(px, py + 31, 32, 1);

    // 엇갈린 미세 이음선
    ctx.fillStyle = 'rgba(160, 132, 96, 0.14)';
    ctx.fillRect(px + plankShift, py, 1, 16);
    ctx.fillRect(px + ((plankShift + 16) % 32), py + 16, 1, 16);

    // 벽면 가장자리 부드러운 원목 몰딩 그림자
    if (ty === 3) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
      ctx.fillRect(px, py, 32, 6);
    }
  }

  drawCareerTopWallAndLighting(curW) {
    const ctx = this.ctx;
    const wallW = curW * 32;
    ctx.save();

    // 1. 모던 크림-아이보리 상단 벽면 + 월넛 원목 웨인스코팅
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 96);
    wallGrad.addColorStop(0, '#f8fafc');
    wallGrad.addColorStop(0.62, '#f1ece1');
    wallGrad.addColorStop(0.63, '#78350f');
    wallGrad.addColorStop(0.68, '#92400e');
    wallGrad.addColorStop(1, '#5c2d0e');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(32, 0, wallW - 64, 96);

    // 하단 원목 몰딩 패널 디테일
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 48; x < wallW - 80; x += 64) {
      ctx.strokeRect(x, 66, 52, 24);
    }

    // 2. 대형 아치형 채광 창문 & 사선 햇살 (Sunbeams)
    const winTiles = [5.5, 13.5, 38.5, 47.5, 54.5];
    for (const wt of winTiles) {
      const wx = wt * 32;
      const wy = 12;
      const ww = 66;
      const wh = 46;

      // 창틀 그림자
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.beginPath();
      ctx.roundRect(wx - 2, wy + 2, ww + 4, wh + 4, [16, 16, 4, 4]);
      ctx.fill();

      // 하늘 그라데이션 유리
      const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      skyGrad.addColorStop(0, '#7dd3fc');
      skyGrad.addColorStop(0.55, '#bae6fd');
      skyGrad.addColorStop(1, '#fef9c3');
      ctx.fillStyle = skyGrad;
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, [14, 14, 3, 3]);
      ctx.fill();

      // 구름/창문 반사 하이라이트
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.moveTo(wx + 8, wy + wh - 4);
      ctx.lineTo(wx + 24, wy + 6);
      ctx.lineTo(wx + 34, wy + 6);
      ctx.lineTo(wx + 18, wy + wh - 4);
      ctx.closePath();
      ctx.fill();

      // 원목 창살 프레임
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(wx, wy, ww, wh, [14, 14, 3, 3]);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx + ww / 2, wy);
      ctx.lineTo(wx + ww / 2, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.56);
      ctx.lineTo(wx + ww, wy + wh * 0.56);
      ctx.stroke();

      // 창가 아래 사선 햇살 (부드러운 웜 글로우)
      const beamGrad = ctx.createLinearGradient(wx, wy + wh, wx + 40, wy + wh + 115);
      beamGrad.addColorStop(0, 'rgba(254, 249, 195, 0.22)');
      beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(wx + 4, wy + wh + 38);
      ctx.lineTo(wx + ww - 4, wy + wh + 38);
      ctx.lineTo(wx + ww + 44, wy + wh + 132);
      ctx.lineTo(wx + 28, wy + wh + 132);
      ctx.closePath();
      ctx.fill();
    }

    // 3. 상단 벽면 진로 비전 액자 (창문 사이)
    const posterXs = [9.5, 17.5, 43.2];
    const posterColors = ['#0284c7', '#7c3aed', '#059669'];
    posterXs.forEach((pt, idx) => {
      const px = pt * 32;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(px, 16, 36, 40);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 3, 19, 30, 34);
      ctx.fillStyle = posterColors[idx];
      ctx.fillRect(px + 6, 22, 24, 15);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px + 7, 41, 22, 3);
      ctx.fillRect(px + 7, 46, 16, 3);
    });

    ctx.restore();
  }

  drawCareerBoothIsland(tx, ty, tw, th, accentColor, tintColor, isSolved, zoneTag) {
    const ctx = this.ctx;
    const x = tx * 32;
    const y = ty * 32;
    const w = tw * 32;
    const h = th * 32;

    ctx.save();

    // 1. 부드러운 바닥 드롭 섀도우
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 4, w, h, 14);
    ctx.fill();

    // 2. 라운드 아일랜드 러그 베이스
    ctx.fillStyle = isSolved ? 'rgba(220, 252, 231, 0.88)' : '#faf7f0';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();

    // 테마 틴트 오버레이
    ctx.fillStyle = isSolved ? 'rgba(16, 185, 129, 0.16)' : tintColor;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 12);
    ctx.fill();

    // 3. 외곽선 + 안쪽 점선 스티치
    ctx.strokeStyle = isSolved ? '#16a34a' : accentColor;
    ctx.lineWidth = isSolved ? 2.2 : 1.8;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.stroke();

    ctx.strokeStyle = isSolved ? 'rgba(22, 163, 74, 0.35)' : 'rgba(15, 23, 42, 0.10)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 10);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  drawCareerPottedPlant(cx, cy) {
    const ctx = this.ctx;
    ctx.save();
    // 그림자
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx + 1, cy + 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // 세라믹 화분
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.roundRect(cx - 8, cy + 2, 16, 11, [2, 2, 5, 5]);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 9, cy, 18, 3);
    // 몬스테라 잎사귀
    const leaves = [
      { dx: -7, dy: -5, rx: 7, ry: 4.5, rot: -0.5, col: '#15803d' },
      { dx: 7, dy: -5, rx: 7, ry: 4.5, rot: 0.5, col: '#16a34a' },
      { dx: 0, dy: -9, rx: 6.5, ry: 5, rot: 0, col: '#22c55e' },
      { dx: -4, dy: -1, rx: 5.5, ry: 3.5, rot: -0.3, col: '#4ade80' },
      { dx: 4, dy: -1, rx: 5.5, ry: 3.5, rot: 0.3, col: '#16a34a' }
    ];
    for (const lf of leaves) {
      ctx.save();
      ctx.translate(cx + lf.dx, cy + lf.dy);
      ctx.rotate(lf.rot);
      ctx.fillStyle = lf.col;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawCareerWallBookcase(x, y) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(x + 2, y + 3, 72, 24);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(x, y, 72, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 3, y + 3, 66, 18);
    // 컬러 진로 도서들
    const colors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ec4899', '#eab308'];
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x + 6 + i * 6, y + 5, 4.5, 14);
    }
    ctx.restore();
  }

  renderCareerEscapeRoom(cr) {
    const app = window.MainApp;
    const clues = (app && app.playerData && Array.isArray(app.playerData.careerClues)) ? app.playerData.careerClues : [false, false, false, false, false, false];
    const hasEscaped = !!(app && app.playerData && app.playerData.hasEscapedCareerRoom);
    const solvedCount = clues.filter(Boolean).length;
    const curW = this.getMapWidth();

    // 0. 모던 진로실 상단 벽면 + 대형 아치 창문 채광 + 진로 책장/관엽식물
    this.drawCareerTopWallAndLighting(curW);
    this.drawCareerWallBookcase(2.3 * 32, 3.1 * 32);
    this.drawCareerWallBookcase(16.2 * 32, 3.1 * 32);
    this.drawCareerWallBookcase(35.2 * 32, 3.1 * 32);
    this.drawCareerPottedPlant(2.0 * 32, 4.5 * 32);
    this.drawCareerPottedPlant(26.5 * 32, 3.7 * 32);
    this.drawCareerPottedPlant(34.3 * 32, 3.7 * 32);
    this.drawCareerPottedPlant(26.6 * 32, 16.0 * 32);
    this.drawCareerPottedPlant(34.4 * 32, 16.0 * 32);
    this.drawCareerPottedPlant(40.2 * 32, 3.8 * 32);
    this.drawCareerPottedPlant(40.2 * 32, 16.0 * 32);

    // 1. 6대 진로 체험 부스 라운드 아일랜드 러그 (좌측 공간)
    this.drawCareerBoothIsland(4.3, 4.8, 4.4, 2.9, '#0891b2', 'rgba(6, 182, 212, 0.13)', !!clues[0]);
    this.drawCareerBoothIsland(12.3, 4.8, 4.4, 2.9, '#059669', 'rgba(16, 185, 129, 0.13)', !!clues[1]);
    this.drawCareerBoothIsland(20.3, 4.8, 4.4, 2.9, '#2563eb', 'rgba(59, 130, 246, 0.13)', !!clues[4]);
    this.drawCareerBoothIsland(4.3, 8.8, 4.4, 2.9, '#7c3aed', 'rgba(139, 92, 246, 0.13)', !!clues[2]);
    this.drawCareerBoothIsland(12.3, 8.8, 4.4, 2.9, '#d97706', 'rgba(245, 158, 11, 0.13)', !!clues[3]);
    this.drawCareerBoothIsland(20.3, 8.8, 4.4, 2.9, '#4f46e5', 'rgba(99, 102, 241, 0.13)', !!clues[5]);

    // 히든/페이크 부스 2종 아일랜드 러그
    this.drawCareerBoothIsland(8.7, 13.0, 3.6, 2.5, '#b45309', 'rgba(217, 119, 6, 0.13)', !!clues[6]);
    this.drawCareerBoothIsland(16.7, 13.0, 3.6, 2.5, '#4338ca', 'rgba(99, 102, 241, 0.13)', !!clues[7]);

    // 중앙 탈출 도어락 홀로그램 원형 플랫폼 (x: 30, y: 6)
    const pulse = (Math.sin(Date.now() / 320) + 1) / 2;
    const padCx = 30 * 32 + 16;
    const padCy = 6 * 32 + 16;
    const padColor = hasEscaped ? '#22c55e' : (solvedCount >= 6 ? '#f59e0b' : '#ef4444');
    const padGlow = hasEscaped ? `rgba(34,197,94,${0.18 + pulse * 0.14})` : (solvedCount >= 6 ? `rgba(245,158,11,${0.18 + pulse * 0.14})` : `rgba(239,68,68,${0.14 + pulse * 0.10})`);
    this.ctx.save();
    this.ctx.fillStyle = padGlow;
    this.ctx.beginPath();
    this.ctx.ellipse(padCx, padCy + 6, 54, 30, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    this.ctx.beginPath();
    this.ctx.ellipse(padCx, padCy + 6, 42, 22, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = padColor;
    this.ctx.lineWidth = 2.2;
    this.ctx.beginPath();
    this.ctx.ellipse(padCx, padCy + 6, 42, 22, 0, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.restore();

    // 2. Draw Station 1: 🏥 Aptitude PC (x: 6, y: 6)
    this.drawCareerStationPC(6 * 32, 6 * 32);
    this.drawCareerClueLabel(6 * 32 + 16, 6 * 32 - 20, 1, '적성검사 PC', 'D', clues[0]);

    // 3. Draw Station 2: 🔬 Science Lab (x: 14, y: 6)
    this.drawCareerStationLab(14 * 32, 6 * 32);
    this.drawCareerClueLabel(14 * 32 + 16, 6 * 32 - 20, 2, '과학 연구대', 'R', clues[1]);

    // 4. Draw Station 5: 🤝 Mentoring Desk (x: 22, y: 6)
    this.drawCareerStationMentor(22 * 32, 6 * 32);
    this.drawCareerClueLabel(22 * 32 + 16, 6 * 32 - 20, 5, '멘토링 데스크', 'M', clues[4]);

    // 5. Draw Station 3: 💻 Engineering / IT Desk (x: 6, y: 10)
    this.drawCareerStationTech(6 * 32, 10 * 32);
    this.drawCareerClueLabel(6 * 32 + 16, 10 * 32 - 20, 3, '공학 작업대', 'E', clues[2]);

    // 6. Draw Station 4: 🎨 Art Easel (x: 14, y: 10)
    this.drawCareerStationArt(14 * 32, 10 * 32);
    this.drawCareerClueLabel(14 * 32 + 16, 10 * 32 - 20, 4, '예술 이젤', 'A', clues[3]);

    // 7. Draw Station 6: 🔭 Astronomy Lab (x: 22, y: 10)
    this.drawCareerStationSpace(22 * 32, 10 * 32);
    this.drawCareerClueLabel(22 * 32 + 16, 10 * 32 - 20, 6, '우주 탐구관', 'S', clues[5]);

    // 8. Draw Decoy Clue Station 7: 💼 Vintage Briefcase (x: 10, y: 14)
    this.drawCareerStationDecoy(10 * 32, 14 * 32);
    this.drawCareerClueLabel(10 * 32 + 16, 14 * 32 - 20, 7, '골동품 서류가방', 'P', clues[6]);

    // 8-B. Draw Decoy Clue Station 8: 🎙️ Broadcast Studio & Sound Booth (x: 18, y: 14)
    this.drawCareerStationBroadcast(18 * 32, 14 * 32);
    this.drawCareerClueLabel(18 * 32 + 16, 14 * 32 - 20, 8, '방송 마이크 부스', 'K', clues[7]);

    // 9. Draw Fallen Developer Note #2 (가장 왼쪽 아래편: x: 4, y: 16)
    this.drawHighResDevNote(4 * 32, 16 * 32, '📜 떨어진 개발자노트 (제2편)');

    // 10. Draw Digital Escape Keypad (x: 30, y: 6)
    this.drawCareerKeypadStation(30 * 32, 6 * 32, hasEscaped, solvedCount);

    // 11. Modern Digital Vision Wall on the Top Wall (x: 30, y: 2)
    this.drawCareerBlackboardBanner(clues, solvedCount, hasEscaped);

    // 12. 💬 우측 1:1 상담실 1 & 1:1 상담실 2 (세로 상/하 배치) 렌더링 호출
    this.renderCareerCounselingRooms();
  }
  // =========================================================================
  // 💬 5층 진로상담실 우측: 1:1 상담실 1 & 1:1 상담실 2 렌더러
  // =========================================================================
  renderCareerCounselingRooms() {
    const ctx = this.ctx;
    const app = window.MainApp;
    ctx.save();

    // ========================================================
    // [1:1 상담실 1 - 상단 세로 배치 (x: 43..57, y: 4..9)]
    // 가로 폭 14타일 & 서쪽(왼쪽) 출입문
    // ========================================================
    // 1-A. 바닥 프리미엄 라운드 카펫 (세이지 민트)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.beginPath();
    ctx.roundRect(43.6 * 32, 4.5 * 32, 13.2 * 32, 4.4 * 32, 12);
    ctx.fill();
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(43.6 * 32, 4.5 * 32, 13.2 * 32, 4.4 * 32, 12);
    ctx.stroke();

    // 1-B. 서쪽 출입구 웰컴 러너 (x: 42..44, y: 6..8)
    ctx.fillStyle = 'rgba(6, 95, 70, 0.78)';
    ctx.beginPath();
    ctx.roundRect(42 * 32, 6 * 32, 1.8 * 32, 2 * 32, 6);
    ctx.fill();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 1-C. 파티션 벽체 (북쪽, 동쪽, 남쪽, 서쪽 출입문 분리)
    this.drawCareerPartitionWall(43, 4, 57, 4);  // 북쪽 벽체
    this.drawCareerPartitionWall(57, 4, 57, 9);  // 동쪽 벽체
    this.drawCareerPartitionWall(43, 9, 57, 9);  // 남쪽 벽체 (아래쪽 완전 차단)
    this.drawCareerPartitionWall(43, 4, 43, 5);  // 서쪽 상단벽
    this.drawCareerPartitionWall(43, 8, 43, 9);  // 서쪽 하단벽 (y 6..7은 출입구)

    // 실내 화분 장식 (통행 방해 없음)
    this.drawCareerPottedPlant(44.8 * 32, 5.1 * 32);
    this.drawCareerPottedPlant(55.8 * 32, 8.0 * 32);

    // 1-D. 내부 가구 및 원형 상담 테이블 (x: 50*32+16, y: 6*32+16)
    this.drawCareerCounselDesk1(50 * 32 + 16, 6 * 32 + 16);

    // 1-G. [1:1 상담실 1] 퀘스트 느낌표/물음표 마커 (! / ?)
    if (app && typeof app.getHiddenCareerQuestStatus === 'function') {
      const q1Status = app.getHiddenCareerQuestStatus(1);
      if (q1Status && q1Status !== 'done') {
        this.drawFloatingQuestMarker(50 * 32 + 16, 6 * 32 - 22, q1Status);
      }
    }

    // 1-F. 가장 구석 책상 위 진로 적성 검사 안내서 (x: 55, y: 5)
    if (!window.MainApp || typeof window.MainApp.isQuestCareerBookCollected !== 'function' || !window.MainApp.isQuestCareerBookCollected()) {
      this.drawCareerQuestGuideBook(55 * 32, 5 * 32);
    }

    // 1-E. 서쪽 출입구 상단 도어 명패 현판
    this.drawSharpLabel(42.5 * 32, 5.2 * 32, '💬 1:1 상담실 1', {
      bgColor: 'rgba(6, 78, 59, 0.95)',
      borderColor: '#34d399',
      textColor: '#ecfdf5',
      fontSize: 11.5,
      paddingX: 10,
      height: 22
    });

    // ========================================================
    // [1:1 상담실 2 - 하단 세로 배치 (x: 43..57, y: 11..16)]
    // 가로 폭 14타일 & 서쪽(왼쪽) 출입문
    // ========================================================
    // 2-A. 바닥 프리미엄 라운드 카펫 (포근한 웜 로즈)
    ctx.fillStyle = 'rgba(244, 63, 94, 0.13)';
    ctx.beginPath();
    ctx.roundRect(43.6 * 32, 11.5 * 32, 13.2 * 32, 4.4 * 32, 12);
    ctx.fill();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(43.6 * 32, 11.5 * 32, 13.2 * 32, 4.4 * 32, 12);
    ctx.stroke();

    // 2-B. 서쪽 출입구 웰컴 러너 (x: 42..44, y: 13..15)
    ctx.fillStyle = 'rgba(136, 19, 55, 0.78)';
    ctx.beginPath();
    ctx.roundRect(42 * 32, 13 * 32, 1.8 * 32, 2 * 32, 6);
    ctx.fill();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 2-C. 파티션 벽체 (북쪽, 동쪽, 남쪽, 서쪽 출입문 분리)
    this.drawCareerPartitionWall(43, 11, 57, 11); // 북쪽 벽체
    this.drawCareerPartitionWall(57, 11, 57, 16); // 동쪽 벽체
    this.drawCareerPartitionWall(43, 16, 57, 16); // 남쪽 벽체 (아래쪽 완전 차단)
    this.drawCareerPartitionWall(43, 11, 43, 12); // 서쪽 상단벽
    this.drawCareerPartitionWall(43, 15, 43, 16); // 서쪽 하단벽 (y 13..14는 출입구)

    // 실내 화분 장식
    this.drawCareerPottedPlant(44.8 * 32, 12.1 * 32);
    this.drawCareerPottedPlant(55.8 * 32, 15.0 * 32);

    // 2-D. 내부 가구 및 타원 코칭 테이블 (x: 50*32+16, y: 13*32+16)
    this.drawCareerCounselDesk2(50 * 32 + 16, 13 * 32 + 16);

    // 2-F. [1:1 상담실 2] 퀘스트 느낌표/물음표 마커 (! / ?)
    if (app && typeof app.getHiddenCareerQuestStatus === 'function') {
      const q2Status = app.getHiddenCareerQuestStatus(2);
      if (q2Status && q2Status !== 'done') {
        this.drawFloatingQuestMarker(50 * 32 + 16, 13 * 32 - 22, q2Status);
      }
    }

    // 2-E. 서쪽 출입구 상단 도어 명패 현판
    this.drawSharpLabel(42.5 * 32, 12.2 * 32, '💬 1:1 상담실 2', {
      bgColor: 'rgba(136, 19, 55, 0.95)',
      borderColor: '#fda4af',
      textColor: '#fff1f2',
      fontSize: 11.5,
      paddingX: 10,
      height: 22
    });

    ctx.restore();
  }

  // 방음 파티션 벽체 렌더링 헬퍼
  drawCareerPartitionWall(x1, y1, x2, y2) {
    const ctx = this.ctx;
    const px1 = x1 * 32;
    const py1 = y1 * 32;
    const px2 = x2 * 32;
    const py2 = y2 * 32;

    const minX = Math.min(px1, px2);
    const maxX = Math.max(px1, px2);
    const minY = Math.min(py1, py2);
    const maxY = Math.max(py1, py2);

    const isHoriz = (y1 === y2);
    const thick = 8;

    ctx.fillStyle = '#451a03'; // 다크 월넛 원목
    if (isHoriz) {
      ctx.fillRect(minX, minY - thick / 2, (maxX - minX) + 32, thick);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)'; // 안개 유리창
      ctx.fillRect(minX + 4, minY - thick / 2 + 2, (maxX - minX) + 24, thick - 4);
    } else {
      ctx.fillRect(minX - thick / 2, minY, thick, (maxY - minY) + 32);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.fillRect(minX - thick / 2 + 2, minY + 4, thick - 4, (maxY - minY) + 24);
    }
  }

  // [1:1 상담실 1] 원형 상담 테이블 & 의자 & 소품 렌더링
  drawCareerCounselDesk1(cx, cy) {
    const ctx = this.ctx;

    // 북쪽 상담 교사용 원목 암체어
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 남쪽 학생용 패브릭 체어
    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.arc(cx, cy + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 원형 상담 테이블 상판
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f'; // 원목 브라운
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 테이블 위 소품: 진로 상담 파일철 (하늘색)
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cx - 12, cy - 8, 12, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 10, cy - 6, 8, 12);

    // 따뜻한 앰버 스탠드 조명 (골드 갓)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(cx + 10, cy - 5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.4)';
    ctx.beginPath();
    ctx.arc(cx + 10, cy - 5, 10, 0, Math.PI * 2);
    ctx.fill();

    // 미니 다육이 화분
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx + 8, cy + 6, 6, 6);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx + 11, cy + 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // [1:1 상담실 2] 타원형 코칭 테이블 & 의자 & 소품 렌더링
  drawCareerCounselDesk2(cx, cy) {
    const ctx = this.ctx;

    // 북쪽 코칭 교사용 가죽 체어
    ctx.fillStyle = '#4c0519';
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 남쪽 학생용 체어
    ctx.fillStyle = '#831843';
    ctx.beginPath();
    ctx.arc(cx, cy + 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 타원형 코칭 테이블 상판
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 2, cy + 3, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 25, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 23, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 테이블 위 소품: 자기주도학습 플래너 (보라색)
    ctx.fillStyle = '#9333ea';
    ctx.fillRect(cx - 14, cy - 6, 12, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 12, cy - 4, 8, 10);

    // 따뜻한 차 찻잔과 모락모락 김
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 탁상 비전 캘린더 (우측 하단)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx + 4, cy + 4, 10, 8);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(cx + 4, cy + 4, 10, 8);
  }

  // Clue 1: Medical / Aptitude PC Desk (Upgraded High-Res)
  drawCareerStationPC(px, py) {
    const ctx = this.ctx;
    ctx.save();
    // 그림자 & 의자
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 9, 52, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.arc(px + 16, py + 31, 8, 0, Math.PI * 2);
    ctx.fill();

    // 모던 화이트-네이비 데스크
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 6, 52, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 8, 48, 17, 4);
    ctx.fill();

    // 와이드 메디컬 적성 모니터
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px + 1, py - 9, 30, 19, 3);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(px + 3, py - 7, 26, 15);
    // 의료 십자 + 심전도 라인
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 9, py - 4, 3, 9);
    ctx.fillRect(px + 6, py - 1, 9, 3);
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px + 17, py + 1);
    ctx.lineTo(px + 20, py + 1);
    ctx.lineTo(px + 22, py - 3);
    ctx.lineTo(px + 24, py + 4);
    ctx.lineTo(px + 27, py + 1);
    ctx.stroke();

    // 키보드 & 마우스 & 청진기 소품
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 4, py + 15, 18, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(px + 26, py + 15, 6, 7, 3);
    ctx.fill();
    ctx.restore();
  }

  // Clue 2: Science Lab Bench with Bubbling Flask & Microscope (Upgraded High-Res)
  drawCareerStationLab(px, py) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 9, 54, 24, 6);
    ctx.fill();

    // 실험대 본체
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 6, 54, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 8, 50, 17, 4);
    ctx.fill();

    // 발광 에메랄드 삼각플라스크 + 기포 애니메이션
    const bub = (Math.sin(Date.now() / 220) + 1) * 1.5;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.beginPath();
    ctx.arc(px + 5, py + 14, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px + 5, py + 15, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + 3, py + 4, 4, 7);
    ctx.fillStyle = '#a7f3d0';
    ctx.beginPath();
    ctx.arc(px + 5, py + 11 - bub, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // 시험관 꽂이 (3색 시약)
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 16, py + 14, 16, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 17, py + 7, 3.5, 8);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(px + 22, py + 6, 3.5, 9);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 27, py + 8, 3.5, 7);

    // 미니 현미경 (우측)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 34, py + 15, 7, 4);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 38, py + 15);
    ctx.lineTo(px + 35, py + 5);
    ctx.stroke();
    ctx.restore();
  }

  // Clue 3: Engineering Workstation with Dual Monitors (Upgraded High-Res)
  drawCareerStationTech(px, py) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 9, 54, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.arc(px + 16, py + 31, 8, 0, Math.PI * 2);
    ctx.fill();

    // 게이밍/개발 워크스테이션 데스크
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 6, 54, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 8, 50, 17, 4);
    ctx.fill();

    // 듀얼 모니터 (좌: 코드 터미널, 우: 회로/그래프)
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.roundRect(px - 5, py - 8, 20, 16, 2);
    ctx.roundRect(px + 18, py - 8, 20, 16, 2);
    ctx.fill();
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(px - 3, py - 6, 16, 12);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(px - 1, py - 4, 11, 1.5);
    ctx.fillRect(px - 1, py - 1, 8, 1.5);
    ctx.fillRect(px - 1, py + 2, 12, 1.5);

    ctx.fillStyle = '#312e81';
    ctx.fillRect(px + 20, py - 6, 16, 12);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(px + 22, py - 2, 4, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 28, py - 4, 4, 8);

    // RGB 백라이트 키보드
    ctx.fillStyle = '#6366f1';
    ctx.fillRect(px + 5, py + 15, 22, 6);
    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(px + 7, py + 17, 18, 2);
    ctx.restore();
  }

  // Clue 4: Wooden Art Easel with Sunset Canvas (Upgraded High-Res)
  drawCareerStationArt(px, py) {
    const ctx = this.ctx;
    ctx.save();
    // 그림자
    ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 24, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 원목 A-프레임 이젤
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + 16, py - 11);
    ctx.lineTo(px + 2, py + 25);
    ctx.moveTo(px + 16, py - 11);
    ctx.lineTo(px + 30, py + 25);
    ctx.moveTo(px + 16, py - 11);
    ctx.lineTo(px + 16, py + 25);
    ctx.stroke();

    // 캔버스 프레임
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 2, py - 7, 28, 21);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 2, py - 7, 28, 21);

    // 노을 풍경화
    const sky = ctx.createLinearGradient(px + 4, py - 5, px + 4, py + 12);
    sky.addColorStop(0, '#f59e0b');
    sky.addColorStop(0.55, '#ec4899');
    sky.addColorStop(1, '#3b82f6');
    ctx.fillStyle = sky;
    ctx.fillRect(px + 4, py - 5, 24, 17);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(px + 16, py + 4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // 옆 나무 스툴 + 팔레트 & 물감 튜브
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(px + 30, py + 19, 8, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 26, py + 17, 3, 3);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(px + 31, py + 16, 3, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 29, py + 20, 3, 3);
    ctx.restore();
  }

  // Clue 5: Executive Mentoring Desk with Globe (Upgraded High-Res)
  drawCareerStationMentor(px, py) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 9, 52, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(px + 16, py + 31, 8, 0, Math.PI * 2);
    ctx.fill();

    // 마호가니 멘토링 데스크
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(px - 10, py + 6, 52, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 8, 48, 17, 4);
    ctx.fill();

    // 황금 지구본
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px + 6, py + 1, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(px + 6, py + 1, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 3, py - 2, 4, 4);
    ctx.fillRect(px + 7, py + 1, 3, 3);

    // 쌓여있는 진로 서적 & 리본 북마크
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(px + 20, py + 13, 16, 5);
    ctx.fillStyle = '#be123c';
    ctx.fillRect(px + 21, py + 8, 14, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px + 27, py + 7, 2.5, 11);
    ctx.restore();
  }

  // Clue 6: Astronomical Telescope Station (Upgraded High-Res)
  drawCareerStationSpace(px, py) {
    const ctx = this.ctx;
    ctx.save();
    // 별자리 원형 매트 그림자
    ctx.fillStyle = 'rgba(49, 46, 129, 0.25)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 23, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 삼각대
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px + 16, py + 8);
    ctx.lineTo(px + 4, py + 25);
    ctx.moveTo(px + 16, py + 8);
    ctx.lineTo(px + 28, py + 25);
    ctx.moveTo(px + 16, py + 8);
    ctx.lineTo(px + 16, py + 25);
    ctx.stroke();

    // 황동 천체 망원경 경통
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(px + 5, py + 14);
    ctx.lineTo(px + 25, py + 1);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + 24, py + 2);
    ctx.lineTo(px + 30, py - 2);
    ctx.stroke();

    // 반짝이는 별빛 파티클
    const tw = 0.5 + 0.5 * Math.sin(Date.now() / 240);
    ctx.fillStyle = `rgba(253, 224, 71, ${0.5 + tw * 0.5})`;
    ctx.beginPath();
    ctx.arc(px + 31, py - 4, 2.5 + tw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Decoy Clue 7: Vintage Briefcase on Small Table (Upgraded High-Res)
  drawCareerStationDecoy(px, py) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.roundRect(px - 6, py + 9, 44, 20, 5);
    ctx.fill();

    // 원목 테이블
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(px - 6, py + 7, 44, 19, 4);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px - 4, py + 9, 40, 14);

    // 빈티지 가죽 서류가방
    ctx.fillStyle = '#713f12';
    ctx.beginPath();
    ctx.roundRect(px + 3, py - 2, 26, 17, 3);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 황동 버클 & 손잡이
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 7, py + 3, 3.5, 6);
    ctx.fillRect(px + 22, py + 3, 3.5, 6);
    ctx.fillRect(px + 12, py - 5, 8, 3);
    ctx.restore();
  }

  // Decoy Clue 8: Broadcast Studio & Sound Booth (x: 18, y: 14) (Upgraded High-Res)
  drawCareerStationBroadcast(px, py) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 9, 48, 21, 5);
    ctx.fill();

    // 스튜디오 오디오 콘솔 데스크
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 7, 48, 19, 4);
    ctx.fill();
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px - 6, py + 9, 44, 14);

    // 믹서 페이더 & VU 미터
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 1, py + 12, 3, 8);
    ctx.fillRect(px + 7, py + 11, 3, 9);
    ctx.fillRect(px + 13, py + 14, 3, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 19, py + 14, 6, 2.5);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(px + 19, py + 11, 6, 2.5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 19, py + 8, 6, 2.5);

    // 붐암 & 스튜디오 콘덴서 마이크
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px + 32, py + 10);
    ctx.lineTo(px + 28, py - 3);
    ctx.lineTo(px + 16, py - 5);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(px + 12, py - 9, 8, 12, 2);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px + 8, py - 3, 5, 0, Math.PI * 2);
    ctx.stroke();

    // 점멸하는 ON AIR 램프
    const onAir = (Math.sin(Date.now() / 360) + 1) / 2;
    ctx.fillStyle = `rgba(220, 38, 38, ${0.7 + onAir * 0.3})`;
    ctx.beginPath();
    ctx.roundRect(px - 4, py - 9, 13, 6, 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 4px sans-serif';
    ctx.fillText('ON AIR', px - 2.5, py - 4.5);
    ctx.restore();
  }

  // Digital Escape Keypad
  drawCareerKeypadStation(kx, ky, hasEscaped, solvedCount) {
    // Pedestal
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(kx + 6, ky + 8, 20, 22);
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(kx + 8, ky + 10, 16, 18);

    // Glowing Keypad Screen
    this.ctx.fillStyle = hasEscaped ? '#14532d' : (solvedCount >= 6 ? '#78350f' : '#450a0a');
    this.ctx.fillRect(kx + 8, ky - 4, 16, 12);
    this.ctx.strokeStyle = hasEscaped ? '#22c55e' : (solvedCount >= 6 ? '#f59e0b' : '#ef4444');
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(kx + 8, ky - 4, 16, 12);

    // Status Icon
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 8px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(hasEscaped ? 'OPEN' : (solvedCount >= 6 ? 'READY' : `${solvedCount}/6`), kx + 16, ky + 4);

    const keypadLabel = hasEscaped ? '🔓 탈출 도어락 (전직 아카데미)' : `🔐 탈출 도어락 (단서 ${solvedCount}/6)`;
    this.drawSharpLabel(kx + 16, ky - 20, keypadLabel, {
      bgColor: hasEscaped ? 'rgba(6, 78, 59, 0.94)' : 'rgba(15, 23, 42, 0.94)',
      borderColor: hasEscaped ? '#22c55e' : (solvedCount >= 6 ? '#f59e0b' : '#ef4444'),
      textColor: '#ffffff',
      fontSize: 10.5,
      paddingX: 8,
      height: 19
    });
  }

  // Clue Floating Label
  drawCareerClueLabel(x, y, index, name, letter, isSolved) {
    if (isSolved) {
      this.drawSharpLabel(x, y, `✅ ${name}: [ ${letter} ]`, {
        bgColor: 'rgba(6, 78, 59, 0.95)',
        borderColor: '#22c55e',
        textColor: '#dcfce7',
        fontSize: 10,
        paddingX: 7,
        height: 18
      });
    } else {
      this.drawSharpLabel(x, y, `🔍 ${name}`, {
        bgColor: 'rgba(15, 23, 42, 0.92)',
        borderColor: '#38bdf8',
        textColor: '#e0f2fe',
        fontSize: 10,
        paddingX: 7,
        height: 18
      });
    }
  }

  // Modern Digital Career Vision Wall (Top Wall, centerTileX = 30)
  drawCareerBlackboardBanner(clues, solvedCount, hasEscaped) {
    const ctx = this.ctx;
    const bw = 17.5 * 32;
    const bh = 74;
    const bx = Math.round((30 * 32) - (bw / 2));
    const by = 10;

    ctx.save();
    // 드롭 섀도우
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    ctx.roundRect(bx + 3, by + 4, bw, bh, 12);
    ctx.fill();

    // 디지털 비전 보드 패널
    const bg = ctx.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();

    ctx.strokeStyle = hasEscaped ? '#22c55e' : '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.stroke();

    // 상단 타이틀
    ctx.textAlign = 'center';
    ctx.font = '800 13px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('🌟 [5층 진로 아카데미] 6대 직업 단서를 모아 비밀 암호를 완성하라! 🌟', bx + bw / 2, by + 24);

    // DREAMS 발광 카드 6개
    const letters = ['D', 'R', 'E', 'A', 'M', 'S'];
    const startX = bx + bw / 2 - 150;
    for (let i = 0; i < 6; i++) {
      const lx = startX + i * 52;
      const isFound = !!clues[i];

      ctx.fillStyle = isFound ? '#065f46' : 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(lx, by + 35, 40, 27, 7);
      ctx.fill();
      ctx.strokeStyle = isFound ? '#34d399' : '#475569';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = isFound ? '#fde047' : '#94a3b8';
      ctx.font = '900 14px monospace';
      ctx.fillText(isFound ? letters[i] : '?', lx + 20, by + 53);
    }
    ctx.restore();
  }

  drawHighResComputerDesk(d) {
    const px = d.x * 32;
    const py = d.y * 32;

    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px, py + 4, 32, 20);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 2, py + 6, 28, 16);

    // Desktop LCD Monitor
    this.ctx.fillStyle = '#09090b';
    this.ctx.fillRect(px + 6, py - 4, 20, 14);
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(px + 8, py - 2, 16, 10);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 10, py + 1, 10, 1.5);
    this.ctx.fillRect(px + 10, py + 4, 12, 1.5);

    // Stand & Keyboard
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(px + 14, py + 10, 4, 3);
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(px + 7, py + 12, 14, 5);

    // Tower PC Case
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(px + 23, py + 6, 7, 16);
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(px + 26, py + 9, 2, 2);
  }

  // 9. High-Res Student Lockers Row (개인 사물함)
  drawHighResLockers(startX, startY, count = 4) {
    for (let i = 0; i < count; i++) {
      const lx = (startX + i) * 32;
      const ly = startY * 32;

      // Drop shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      this.ctx.fillRect(lx, ly + 28, 32, 4);

      // Locker Body (Soft Mint Blue-Gray)
      this.ctx.fillStyle = '#0f766e';
      this.ctx.fillRect(lx, ly, 32, 28);
      this.ctx.fillStyle = '#14b8a6';
      this.ctx.fillRect(lx + 2, ly + 2, 28, 24);

      // Seam & Highlight
      this.ctx.fillStyle = '#5eead4';
      this.ctx.fillRect(lx + 2, ly + 2, 28, 1);

      // Ventilation Louvers (3 Slits)
      this.ctx.fillStyle = '#0f766e';
      this.ctx.fillRect(lx + 8, ly + 6, 16, 1);
      this.ctx.fillRect(lx + 8, ly + 9, 16, 1);
      this.ctx.fillRect(lx + 8, ly + 12, 16, 1);

      // Number Tag Badge
      this.ctx.fillStyle = '#fef08a';
      this.ctx.fillRect(lx + 11, ly + 16, 10, 5);
      this.ctx.fillStyle = '#000000';
      this.ctx.font = 'bold 5px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(`0${i + 1}`, lx + 16, ly + 20);

      // Silver Keyhole & Pull Handle
      this.ctx.fillStyle = '#cbd5e1';
      this.ctx.fillRect(lx + 24, ly + 16, 2, 6);
    }
  }

  // 10. High-Res Wall Clock (Above Blackboard)
  drawHighResWallClock(x, y) {
    // Clock Rim
    this.ctx.fillStyle = '#0f172a';
    this.ctx.beginPath();
    this.ctx.arc(x, y, 12, 0, Math.PI * 2);
    this.ctx.fill();

    // Clock Face
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(x, y, 10, 0, Math.PI * 2);
    this.ctx.fill();

    // 12, 3, 6, 9 Hour Marks
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(x - 1, y - 9, 2, 2);
    this.ctx.fillRect(x - 1, y + 7, 2, 2);
    this.ctx.fillRect(x - 9, y - 1, 2, 2);
    this.ctx.fillRect(x + 7, y - 1, 2, 2);

    // Clock Hands (9:30 AM English Class!)
    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.lineTo(x - 5, y); // hour hand to 9
    this.ctx.moveTo(x, y);
    this.ctx.lineTo(x, y + 6); // minute hand to 6
    this.ctx.stroke();

    // Red Center Pivot & Second Hand
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    this.ctx.fill();
  }

  // 11. High-Res Crafting Workbench
  drawHighResCraftTable(obj) {
    const px = obj.x * 32 - 12;
    const py = obj.y * 32 - 8;
    const w = 56;
    const h = 48;

    // Floor shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(px + 4, py + h - 6, w - 8, 8);

    if (obj.category === 'accessory') {
      // 💍 교화·교목 장신구 세공대 (벨벳 보석 세공 작업대)
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(px, py + 14, w, h - 14);
      this.ctx.fillStyle = '#92400e';
      this.ctx.fillRect(px + 4, py + 18, w - 8, h - 22);

      // 버건디 와인 벨벳 상판
      this.ctx.fillStyle = '#831843';
      this.ctx.fillRect(px - 2, py, w + 4, 16);
      this.ctx.fillStyle = '#fbbf24';
      this.ctx.fillRect(px - 2, py, w + 4, 2);

      // 반짝이는 보석 및 교화(개나리) 장식
      this.ctx.save();
      this.ctx.font = '13px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('💍', px + 16, py + 13);
      this.ctx.fillText('🌼', px + 38, py + 13);
      this.ctx.restore();

      const labelText = obj.name ? `💍 ${obj.name}` : '💍 장신구 세공대';
      this.drawSharpLabel(px + w / 2, py + h + 8, labelText, {
        bgColor: 'rgba(131, 24, 67, 0.95)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 12,
        paddingX: 10,
        height: 21
      });
      return;
    }

    if (obj.category === 'potion') {
      // 🧪 소비품 제작대 (신비한 포션 & 주문서 연금 작업대)
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(px, py + 14, w, h - 14);
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(px + 4, py + 18, w - 8, h - 22);

      // 에메랄드 그린 상판
      this.ctx.fillStyle = '#065f46';
      this.ctx.fillRect(px - 2, py, w + 4, 16);
      this.ctx.fillStyle = '#34d399';
      this.ctx.fillRect(px - 2, py, w + 4, 2);

      // 반짝이는 물약 플라스크 및 마법 주문서
      this.ctx.save();
      this.ctx.font = '13px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('🧪', px + 16, py + 13);
      this.ctx.fillText('📜', px + 38, py + 13);
      this.ctx.restore();

      const labelText = obj.name ? `🧪 ${obj.name}` : '🧪 소비품 제작대';
      this.drawSharpLabel(px + w / 2, py + h + 8, labelText, {
        bgColor: 'rgba(6, 78, 59, 0.95)',
        borderColor: '#34d399',
        textColor: '#ecfdf5',
        fontSize: 12,
        paddingX: 10,
        height: 21
      });
      return;
    }

    // Heavy Oak Bench Body
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px, py + 14, w, h - 14);
    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(px + 4, py + 18, w - 8, h - 22);

    // Top Work Surface
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(px - 2, py, w + 4, 16);
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillRect(px - 2, py, w + 4, 2); // highlight

    // Steel Carpenter Vice on side
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(px - 4, py + 4, 4, 12);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(px - 6, py + 8, 6, 4);

    // Blue Unrolled Parchment Blueprint
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.fillRect(px + 8, py + 3, 22, 10);
    this.ctx.strokeStyle = '#60a5fa';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(px + 8, py + 3, 22, 10);

    // Steel Hammer & Inkpot
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 34, py + 5, 8, 4); // hammer head
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px + 37, py + 9, 2, 6); // wooden handle

    // Title Badge
    const labelText = obj.name ? `🔨 ${obj.name}` : '🔨 학습 제작대';
    this.drawSharpLabel(px + w / 2, py + h + 8, labelText, {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });
  }

  // 11-B. High-Res Timber Pile (🪵 목재 채집터 - 5% 드랍)
  drawHighResWoodPile(obj) {
    const px = obj.x * 32 + 16;
    const py = obj.y * 32 + 16;

    // Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 20, 24, 9, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Stacked Oak Logs (Bottom 3 logs, Top 2 logs)
    const logs = [
      { x: px - 14, y: py + 8 },
      { x: px, y: py + 8 },
      { x: px + 14, y: py + 8 },
      { x: px - 7, y: py - 2 },
      { x: px + 7, y: py - 2 }
    ];
    logs.forEach(lg => {
      // Bark cylinder
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(lg.x - 10, lg.y - 6, 20, 12);
      // Cut wood ring face
      this.ctx.fillStyle = '#fde68a';
      this.ctx.beginPath();
      this.ctx.arc(lg.x - 8, lg.y, 6, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#92400e';
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
    });

    this.drawSharpLabel(px, py + 34, '🪵 목재', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fde68a',
      fontSize: 11.5,
      paddingX: 9,
      height: 20
    });
  }

  // 11-C. High-Res Medicinal Herb Planter (🌿 허브)
  drawHighResHerbPlanter(obj) {
    const px = obj.x * 32 + 16;
    const py = obj.y * 32 + 16;

    // Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 20, 22, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Wooden Greenhouse Planter Box
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px - 20, py + 4, 40, 16);
    this.ctx.fillStyle = '#3f2e21'; // rich soil
    this.ctx.fillRect(px - 18, py + 2, 36, 6);

    // Lush Green Medicinal Herb Leaves
    const herbs = [
      { x: px - 12, y: py - 4 },
      { x: px, y: py - 8 },
      { x: px + 12, y: py - 4 }
    ];
    herbs.forEach(h => {
      this.ctx.fillStyle = '#16a34a';
      this.ctx.beginPath();
      this.ctx.ellipse(h.x - 4, h.y, 6, 10, -0.4, 0, Math.PI * 2);
      this.ctx.ellipse(h.x + 4, h.y, 6, 10, 0.4, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.fillStyle = '#4ade80';
      this.ctx.beginPath();
      this.ctx.arc(h.x, h.y - 4, 3, 0, Math.PI * 2);
      this.ctx.fill();
    });

    this.drawSharpLabel(px, py + 34, '🌿 허브', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#4ade80',
      textColor: '#bbf7d0',
      fontSize: 11.5,
      paddingX: 9,
      height: 20
    });
  }

  // 11-C2. High-Res Hallway Leaderboard Blackboard (실시간 랭킹보드)
  drawHighResLeaderboard(obj) {
    const px = obj.x * 32 - 14;
    const py = obj.y * 32 - 22;
    const w = 62;
    const h = 60;

    // Floor shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.fillRect(px + 4, py + h - 4, w - 8, 6);

    // Ornate Golden Oak Frame
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px, py, w, h);
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(px + 4, py + 4, w - 8, h - 8);

    // Dark Forest Green Chalkboard Slate
    this.ctx.fillStyle = '#064e3b';
    this.ctx.fillRect(px + 6, py + 6, w - 12, h - 12);

    // Chalkboard Header: Centered Trophy & 랭킹보드
    this.ctx.save();
    this.ctx.textAlign = 'center';
    this.ctx.font = '14px sans-serif';
    this.ctx.fillText('🏆', px + w / 2, py + 19);

    this.ctx.fillStyle = '#fef08a';
    this.ctx.font = 'bold 9px "Noto Sans KR", sans-serif';
    const boardLabel = obj.tab === 'acid_rain' ? '산성비 랭킹' : (obj.tab === 'uphill' ? '등교 랭킹' : '랭킹보드');
    this.ctx.fillText(boardLabel, px + w / 2, py + 31);

    // Mini Top-3 chalk rank bars for taller board readability
    const barColors = ['#fde047', '#cbd5e1', '#fb923c'];
    const barWidths = [32, 26, 20];
    for (let i = 0; i < 3; i++) {
      const by = py + 37 + i * 5.5;
      this.ctx.fillStyle = barColors[i];
      this.ctx.fillRect(px + 11, by, 3, 2.8);
      this.ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
      this.ctx.fillRect(px + 16, by + 0.4, barWidths[i], 2);
    }
    this.ctx.restore();

    // Chalk tray with chalk sticks
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(px + 4, py + h - 4, w - 8, 4);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 12, py + h - 3, 6, 2);
    this.ctx.fillStyle = '#fde047';
    this.ctx.fillRect(px + 22, py + h - 3, 5, 2);

    this.drawSharpLabel(px + w / 2, py + h + 15, '🏆 랭킹보드', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#fbbf24',
      textColor: '#ffffff',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });
  }

  // 11-D. High-Res Season 1 Boss: Ancient Tree Golem (1학년 2반 보스 레이드)
  drawHighResBossGolem(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const bob = Math.sin(now / 260) * 3;
    const pulse = (Math.sin(now * 0.0055) + 1) / 2;
    const armSway = Math.sin(now / 240) * 2.2;
    const ctx = this.ctx;

    // 1. 붉은 보스 레이드 마법진 & 회전 룬 오라
    ctx.save();
    const floorGlow = ctx.createRadialGradient(px, py + 26, 6, px, py + 26, 56);
    floorGlow.addColorStop(0, `rgba(220, 38, 38, ${0.28 + pulse * 0.14})`);
    floorGlow.addColorStop(0.65, 'rgba(185, 28, 28, 0.08)');
    floorGlow.addColorStop(1, 'rgba(153, 27, 27, 0)');
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 56, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.3})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 50 + pulse * 2.5, 21 + pulse * 1.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(px, py + 26);
    ctx.scale(1, 0.42);
    ctx.rotate(now * 0.0008);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let i = 0; i < 4; i++) {
      const ang = now * 0.0012 + (i * Math.PI) / 2;
      const rx = px + Math.cos(ang) * 46;
      const ry = py + 26 + Math.sin(ang) * 19;
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.moveTo(rx, ry - 3.2);
      ctx.lineTo(rx + 2.8, ry);
      ctx.lineTo(rx, ry + 3.2);
      ctx.lineTo(rx - 2.8, ry);
      ctx.closePath();
      ctx.fill();
    }

    // 바닥 그림자
    ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
    ctx.beginPath();
    ctx.ellipse(px, py + 27, 34, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 리뉴얼된 [가죽 골렘] 본체 (Stitched Heavy Leather Golem)
    const by = py + bob;

    // 튼튼한 가죽 각반(다리) & 황동 버클
    const legGrad = ctx.createLinearGradient(px, by + 10, px, by + 28);
    legGrad.addColorStop(0, '#5c280b');
    legGrad.addColorStop(1, '#3b1706');
    ctx.fillStyle = legGrad;
    ctx.beginPath();
    ctx.roundRect(px - 18, by + 10, 14, 18, 4);
    ctx.roundRect(px + 4, by + 10, 14, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px - 18, by + 16, 14, 3);
    ctx.fillRect(px + 4, by + 16, 14, 3);

    // 거대한 역삼각 통가죽 흉갑 (Torso)
    const torsoGrad = ctx.createLinearGradient(px, by - 26, px, by + 15);
    torsoGrad.addColorStop(0, '#b45309');
    torsoGrad.addColorStop(0.5, '#78350f');
    torsoGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.moveTo(px - 28, by - 22);
    ctx.lineTo(px - 17, by - 28);
    ctx.lineTo(px + 17, by - 28);
    ctx.lineTo(px + 28, by - 22);
    ctx.lineTo(px + 22, by + 11);
    ctx.lineTo(px + 10, by + 16);
    ctx.lineTo(px - 10, by + 16);
    ctx.lineTo(px - 22, by + 11);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#291d12';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 가죽 패치워크 솔기 & 스티치
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px - 16, by - 24);
    ctx.lineTo(px - 12, by + 12);
    ctx.moveTo(px + 16, by - 24);
    ctx.lineTo(px + 12, by + 12);
    ctx.stroke();
    ctx.setLineDash([]);

    // 두꺼운 X자 가죽 하네스 벨트 & 황동 리벳
    ctx.strokeStyle = '#27170e';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(px - 22, by - 22);
    ctx.lineTo(px + 20, by + 11);
    ctx.moveTo(px + 22, by - 22);
    ctx.lineTo(px - 20, by + 11);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    [
      [px - 18, by - 19], [px + 18, by - 19],
      [px - 16, by + 8], [px + 16, by + 8]
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 허리 강철 벨트 & 버클
    ctx.fillStyle = '#291d12';
    ctx.fillRect(px - 21, by + 8, 42, 6);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(px - 6, by + 6.5, 12, 9, 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px - 3, by + 9, 6, 4);

    // 가슴 중앙 맥동하는 진홍 룬 코어
    const coreGlow = ctx.createRadialGradient(px, by - 5, 2, px, by - 5, 16 + pulse * 3);
    coreGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    coreGlow.addColorStop(0.45, 'rgba(239, 68, 68, 0.65)');
    coreGlow.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(px, by - 5, 16 + pulse * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#291d12';
    ctx.beginPath();
    ctx.arc(px, by - 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(px, by - 5, 7.8 + pulse * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(px, by - 5, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // 2단 중장갑 가죽 어깨 폴드론
    const drawLeatherPauldron = (sx, flip) => {
      ctx.save();
      ctx.translate(sx, by - 20);
      ctx.scale(flip, 1);
      const pg = ctx.createLinearGradient(0, -10, 0, 14);
      pg.addColorStop(0, '#b45309');
      pg.addColorStop(1, '#451a03');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.lineTo(14, -6);
      ctx.lineTo(17, 6);
      ctx.lineTo(10, 13);
      ctx.lineTo(-4, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.strokeStyle = '#291d12';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(15, 3);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(3, -3, 2, 0, Math.PI * 2);
      ctx.arc(10, -1, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawLeatherPauldron(px - 24, -1);
    drawLeatherPauldron(px + 24, 1);

    // 거대한 스터드 가죽 건틀릿 주먹 (좌우 교차 스웨이)
    const drawFist = (fx, fy, dir) => {
      ctx.save();
      ctx.translate(fx, fy);
      // 팔뚝
      ctx.fillStyle = '#5c280b';
      ctx.beginPath();
      ctx.roundRect(-6, -12, 12, 14, 4);
      ctx.fill();
      // 주먹 본체
      const fg = ctx.createLinearGradient(0, -4, 0, 18);
      fg.addColorStop(0, '#92400e');
      fg.addColorStop(1, '#451a03');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.roundRect(-9, -3, 18, 21, 6);
      ctx.fill();
      ctx.strokeStyle = '#291d12';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // 가죽 붕대 띠
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-8, 3, 16, 4);
      // 황동 너클 스파이크 3개
      ctx.fillStyle = '#fbbf24';
      for (let k = -1; k <= 1; k++) {
        const sx = dir * 9;
        const sy = 7 + k * 5;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 2.2);
        ctx.lineTo(sx + dir * 4.2, sy);
        ctx.lineTo(sx, sy + 2.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };
    drawFist(px - 36, by - 4 + armSway, -1);
    drawFist(px + 36, by - 4 - armSway, 1);

    // 봉제선 가죽 두건 투구 & 구부러진 상아 뿔
    const drawHorn = (hx, flip) => {
      ctx.save();
      ctx.translate(hx, by - 42);
      ctx.scale(flip, 1);
      const hg = ctx.createLinearGradient(0, 0, 14, -18);
      hg.addColorStop(0, '#78716c');
      hg.addColorStop(0.55, '#d6d3d1');
      hg.addColorStop(1, '#fef3c7');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(13, -1, 15, -16);
      ctx.quadraticCurveTo(7, -8, -1, -4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-2, -2, 5, 5);
      ctx.restore();
    };
    drawHorn(px - 14, -1);
    drawHorn(px + 14, 1);

    const headGrad = ctx.createLinearGradient(px, by - 48, px, by - 23);
    headGrad.addColorStop(0, '#b45309');
    headGrad.addColorStop(1, '#5c280b');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(px - 14, by - 45);
    ctx.lineTo(px + 14, by - 45);
    ctx.lineTo(px + 16, by - 30);
    ctx.lineTo(px + 9, by - 23);
    ctx.lineTo(px - 9, by - 23);
    ctx.lineTo(px - 16, by - 30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#291d12';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 중앙 봉제 스티치
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(px - 1, by - 44, 2, 3.5);
    ctx.fillRect(px - 1, by - 38.5, 2, 3.5);
    ctx.fillRect(px - 1, by - 30, 2, 3.5);

    // 어두운 안면 그림자 & 붉은 보스 안광
    ctx.fillStyle = '#1c1008';
    ctx.beginPath();
    ctx.roundRect(px - 12, by - 38, 24, 8, 2.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.beginPath();
    ctx.arc(px - 6.5, by - 34, 4.5, 0, Math.PI * 2);
    ctx.arc(px + 6.5, by - 34, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px - 9.5, by - 35.8, 6, 3.5);
    ctx.fillRect(px + 3.5, by - 35.8, 6, 3.5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(px - 7.5, by - 35, 2.5, 2);
    ctx.fillRect(px + 5, by - 35, 2.5, 2);

    // 상승하는 불씨 입자 5개
    for (let i = 0; i < 5; i++) {
      const lift = ((now * 0.026 + i * 13) % 54);
      const ex = px + Math.sin(i * 2.2 + now * 0.002) * 32;
      const ey = py + 20 - lift;
      const a = Math.sin((lift / 54) * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(251, 146, 60, ${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 1학년 2반 가죽 골렘 전용 네임플레이트 (외부 협동 레이드와 완전 분리)
    const bName = '🪵 가죽 골렘';
    const bMaxHp = (boss && boss.maxHp) || 2000;
    const bCurHp = (boss && boss.currentHp !== undefined) ? boss.currentHp : bMaxHp;
    const labelText = `${bName} (HP ${bCurHp}/${bMaxHp})`;

    this.drawSharpLabel(px, py - 66, labelText, {
      bgColor: 'rgba(69, 26, 3, 0.96)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }

  // 11-E. High-Res Season 1 Boss: Bronze Dragon (숭실 청동 드래곤 · 1안 고귀한 수호룡)
  drawHighResBossDragon(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const fx = this.dragonFx;
    const isBreath = !!(fx && fx.breathActive);
    const isLanding = !!(fx && fx.landingActive);
    const eyeGlowBoost = isBreath || (isLanding && fx.landingImpacted);

    const pulse = (Math.sin(now * 0.0055) + 1) / 2;
    const bob = Math.sin(now / 280) * 3.2;
    const wingFlap = Math.sin(now / (isBreath ? 130 : 230)) * (isBreath ? 12 : 7.5);
    const tailSway = Math.sin(now / 340) * 6.5;
    const ctx = this.ctx;

    ctx.save();
    // 1.5x Scale for Bronze Dragon
    ctx.translate(px, py);
    ctx.scale(1.5, 1.5);
    ctx.translate(-px, -py);

    // 1. 청동 · 녹청 회전 마법진 오라
    const aura = ctx.createRadialGradient(px, py + 28, 6, px, py + 28, 66);
    aura.addColorStop(0, eyeGlowBoost ? `rgba(239, 68, 68, ${0.28 + pulse * 0.14})` : `rgba(217, 119, 6, ${0.26 + pulse * 0.12})`);
    aura.addColorStop(0.6, 'rgba(20, 184, 166, 0.10)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(px, py + 28, 66, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = eyeGlowBoost ? '#f97316' : '#d97706';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(px, py + 28, 58 + pulse * 2, 23 + pulse * 1, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(px, py + 28);
    ctx.scale(1, 0.4);
    ctx.rotate(now * 0.0007);
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // ① 강림(착지) 연출: 하늘에서 내려올 때 커지는 바닥 그림자 & 강하 오프셋
    let dropOffsetY = 0;
    if (isLanding) {
      const elapsed = now - fx.landingStartTime;
      const progress = Math.min(1, elapsed / fx.landingDuration);
      if (progress < 0.36) {
        const sProg = progress / 0.36;
        ctx.fillStyle = `rgba(0, 0, 0, ${0.22 + sProg * 0.48})`;
        ctx.beginPath();
        ctx.ellipse(px, py + 28, 16 + sProg * 48, 7 + sProg * 20, 0, 0, Math.PI * 2);
        ctx.fill();
        dropOffsetY = -(1 - sProg) * 185;
      }
    } else {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.54)';
      ctx.beginPath();
      ctx.ellipse(px, py + 29, 36, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const by = py + bob + dropOffsetY;

    // 2. 유선형 청동 꼬리 & 녹청 창날
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.moveTo(px + 12, by + 13);
    ctx.quadraticCurveTo(px + 42 + tailSway, by + 22, px + 55 + tailSway, by + 5);
    ctx.lineTo(px + 50 + tailSway, by);
    ctx.quadraticCurveTo(px + 34 + tailSway * 0.65, by + 11, px + 10, by + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.moveTo(px + 51 + tailSway, by + 5);
    ctx.lineTo(px + 65 + tailSway, by);
    ctx.lineTo(px + 53 + tailSway, by - 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 3. 청동-녹청 비막 날개 (좌/우)
    [-1, 1].forEach((side) => {
      const midX = px + side * 37;
      const midY = by - 34 + wingFlap * 0.7;
      const tipX = px + side * 66;
      const tipY = by - 40 + wingFlap;

      const mg = ctx.createLinearGradient(px, by - 12, tipX, tipY);
      mg.addColorStop(0, '#7c2d12');
      mg.addColorStop(0.6, '#b45309');
      mg.addColorStop(1, '#0f766e');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(px + side * 14, by - 12);
      ctx.lineTo(midX, midY);
      ctx.lineTo(tipX, tipY);
      ctx.quadraticCurveTo(px + side * 52, by - 8 + wingFlap * 0.4, px + side * 48, by + 6);
      ctx.quadraticCurveTo(px + side * 32, by + 11, px + side * 13, by + 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(94, 234, 212, 0.5)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(midX, midY);
      ctx.lineTo(px + side * 46, by + 5);
      ctx.stroke();

      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(px + side * 14, by - 11);
      ctx.lineTo(midX, midY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(px + side * 14, by - 11);
      ctx.lineTo(midX, midY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
    });

    // 4. 뒷다리 & 상아 발톱
    [-1, 1].forEach((side) => {
      const lx = px + side * 15 - (side < 0 ? 11 : 0);
      ctx.fillStyle = '#5c2b09';
      ctx.beginPath();
      ctx.roundRect(lx, by + 8, 11, 17, 4);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      for (let t = 0; t < 2; t++) {
        ctx.beginPath();
        ctx.moveTo(lx + 2 + t * 5, by + 24);
        ctx.lineTo(lx + 3.5 + t * 5, by + 28);
        ctx.lineTo(lx + 5 + t * 5, by + 24);
        ctx.closePath();
        ctx.fill();
      }
    });

    // 5. 역삼각 청동 흉갑 & 녹청 테두리 뱃비늘
    const tg = ctx.createLinearGradient(px, by - 18, px, by + 18);
    tg.addColorStop(0, '#d97706');
    tg.addColorStop(0.55, '#92400e');
    tg.addColorStop(1, '#451a03');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(px - 22, by - 16);
    ctx.lineTo(px + 22, by - 16);
    ctx.lineTo(px + 18, by + 12);
    ctx.lineTo(px + 8, by + 18);
    ctx.lineTo(px - 8, by + 18);
    ctx.lineTo(px - 18, by + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const sy = by - 8 + i * 6.2;
      const sw = 18 - i * 2;
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.roundRect(px - sw / 2, sy, sw, 4.8, 2.2);
      ctx.fill();
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 6. 가슴 중앙 [청동 드래곤의 심장] 코어
    const coreGlow = ctx.createRadialGradient(px, by - 5, 1.5, px, by - 5, 13 + pulse * 2.5);
    coreGlow.addColorStop(0, '#fef08a');
    coreGlow.addColorStop(0.45, eyeGlowBoost ? 'rgba(239, 68, 68, 0.85)' : 'rgba(249, 115, 22, 0.78)');
    coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(px, by - 5, 13 + pulse * 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = eyeGlowBoost ? '#ef4444' : '#f97316';
    ctx.beginPath();
    ctx.arc(px, by - 5, 6 + pulse * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(px, by - 5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 7. 앞다리 & 발톱
    [-1, 1].forEach((side) => {
      const ax = px + side * 18.5;
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.roundRect(ax - 4.5, by, 9, 18, 3.5);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(ax - 3, by + 17, 2.2, 3.5);
      ctx.fillRect(ax + 1, by + 17, 2.2, 3.5);
    });

    // 8. 겹갑각 목
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(px - 9, by - 31, 18, 17, 4);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(px - 7, by - 23);
    ctx.lineTo(px + 7, by - 23);
    ctx.stroke();

    // 9. 고귀한 수호룡 머리 · 우아한 곡선 쌍뿔 · 맑은 안광
    [-1, 1].forEach((side) => {
      const hg = ctx.createLinearGradient(px + side * 7, by - 45, px + side * 26, by - 64);
      hg.addColorStop(0, '#78350f');
      hg.addColorStop(0.6, '#d97706');
      hg.addColorStop(1, '#5eead4');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(px + side * 6, by - 45);
      ctx.quadraticCurveTo(px + side * 20, by - 51, px + side * 26, by - 63);
      ctx.quadraticCurveTo(px + side * 21, by - 45, px + side * 12, by - 39);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    const headGrad = ctx.createLinearGradient(px, by - 49, px, by - 25);
    headGrad.addColorStop(0, '#f59e0b');
    headGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.moveTo(px - 13, by - 45);
    ctx.lineTo(px, by - 50);
    ctx.lineTo(px + 13, by - 45);
    ctx.lineTo(px + 14, by - 33);
    ctx.lineTo(px + 8, by - 25);
    ctx.lineTo(px - 8, by - 25);
    ctx.lineTo(px - 14, by - 33);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 이마 녹청 보석
    ctx.fillStyle = eyeGlowBoost ? '#ef4444' : '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(px, by - 47);
    ctx.lineTo(px + 3, by - 43);
    ctx.lineTo(px, by - 39);
    ctx.lineTo(px - 3, by - 43);
    ctx.closePath();
    ctx.fill();

    // 맑고 위엄 있는 시안 눈 (브레스/강림 시 진홍빛)
    ctx.fillStyle = eyeGlowBoost ? '#991b1b' : '#0f766e';
    ctx.beginPath();
    ctx.roundRect(px - 10, by - 39, 6, 5, 1.5);
    ctx.roundRect(px + 4, by - 39, 6, 5, 1.5);
    ctx.fill();
    ctx.fillStyle = eyeGlowBoost ? '#ef4444' : '#22d3ee';
    ctx.fillRect(px - 9, by - 38, 4, 3);
    ctx.fillRect(px + 5, by - 38, 4, 3);
    ctx.fillStyle = eyeGlowBoost ? '#fef08a' : '#ffffff';
    ctx.fillRect(px - 8, by - 37.5, 1.8, 1.8);
    ctx.fillRect(px + 6, by - 37.5, 1.8, 1.8);

    // 단정한 송곳니 2개
    ctx.fillStyle = '#451a03';
    ctx.fillRect(px - 7, by - 29.5, 14, 2.5);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(px - 5.5, by - 27.5);
    ctx.lineTo(px - 4.2, by - 24);
    ctx.lineTo(px - 3, by - 27.5);
    ctx.moveTo(px + 3, by - 27.5);
    ctx.lineTo(px + 4.2, by - 24);
    ctx.lineTo(px + 5.5, by - 27.5);
    ctx.fill();

    // 상승하는 청동 불씨 & 녹청 스파크
    for (let i = 0; i < 5; i++) {
      const pOffset = (now / 340 + i * 1.3) % 4;
      const spX = px + Math.sin(now / 220 + i * 1.8) * 22;
      const spY = by - 28 - pOffset * 10;
      const spAlpha = Math.max(0, 1 - pOffset / 4);
      ctx.fillStyle = (i % 2 === 0)
        ? `rgba(249, 115, 22, ${spAlpha})`
        : `rgba(45, 212, 191, ${spAlpha})`;
      ctx.fillRect(spX, spY, 3, 3);
    }

    ctx.restore();

    // Boss Nameplate (청동 & 청록 녹청 네임플레이트)
    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '🐲 청동 드래곤');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 2500) : (boss.maxHp || 2500);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `🔥 ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 95, labelText, {
      bgColor: isRaidActive ? 'rgba(69, 26, 3, 0.96)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#14b8a6' : '#94a3b8',
      textColor: isRaidActive ? '#fed7aa' : '#e2e8f0',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }


  // 11-F. High-Res Boss: Midterm Exam Archdemon (1학년 2반 중간고사 대마왕)
  drawHighResBossDemon(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const bob = Math.sin(now / 260) * 4;
    const wingFlap = Math.sin(now / 190) * 8;
    const tailSway = Math.sin(now / 290) * 9;
    const glowPulse = 0.7 + Math.sin(now / 220) * 0.3;

    this.ctx.save();

    // 1. Dark Violet & Crimson Cursed Magic Circle on Floor
    this.ctx.strokeStyle = 'rgba(168, 85, 247, 0.85)';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 26, 62, 26, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(88, 28, 135, 0.28)';
    this.ctx.fill();

    // Inner Cursed Blood Ring
    this.ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 26, 44, 18, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    // Inverted Demonic Pentagram lines
    this.ctx.strokeStyle = 'rgba(220, 38, 38, 0.5)';
    this.ctx.lineWidth = 1.5;
    const starPts = 5;
    const sRadX = 40, sRadY = 16;
    this.ctx.beginPath();
    for (let i = 0; i < starPts * 2 + 1; i++) {
      const idx = (i * 2) % starPts;
      const ang = (Math.PI * 2 * idx) / starPts - Math.PI / 2 + (now / 4000);
      const sx = px + Math.cos(ang) * sRadX;
      const sy = py + 26 + Math.sin(ang) * sRadY;
      if (i === 0) this.ctx.moveTo(sx, sy);
      else this.ctx.lineTo(sx, sy);
    }
    this.ctx.stroke();

    // Cursed Exam Marks on Floor Glyphs (F, 0점, X)
    this.ctx.fillStyle = `rgba(239, 68, 68, ${glowPulse})`;
    this.ctx.font = 'bold 10px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('F', px - 46, py + 28);
    this.ctx.fillText('0점', px + 46, py + 28);
    this.ctx.fillText('X', px, py + 40);

    // ① 중간고사 대마왕 강림 연출: 검붉은 암흑 벼락 기둥 (착지 직전)
    const fx = this.dragonFx;
    if (fx && fx.landingActive && fx.bossKind === 'demon') {
      const elapsed = now - fx.landingStartTime;
      const progress = Math.min(1, elapsed / fx.landingDuration);
      if (progress < 0.36) {
        const sProg = progress / 0.36;
        const pillarW = 14 + sProg * 36;
        const grad = this.ctx.createLinearGradient(px - pillarW, py - 260, px + pillarW, py - 260);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0)');
        grad.addColorStop(0.5, 'rgba(239, 68, 68, 0.92)');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(px - pillarW, py - 260, pillarW * 2, 288);
        this.ctx.restore();
        return;
      }
    }

    const by = py + bob;

    // 2. Barbed Demonic Tail
    this.ctx.fillStyle = '#18181b';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 8, by + 12);
    this.ctx.quadraticCurveTo(px + 34 + tailSway, by + 20, px + 44 + tailSway, by + 10);
    this.ctx.lineTo(px + 40 + tailSway, by + 5);
    this.ctx.quadraticCurveTo(px + 26 + tailSway * 0.7, by + 14, px + 6, by + 7);
    this.ctx.closePath();
    this.ctx.fill();

    // Spade Barbed Tip on Tail
    this.ctx.fillStyle = '#dc2626';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 44 + tailSway, by + 10);
    this.ctx.lineTo(px + 55 + tailSway, by + 7);
    this.ctx.lineTo(px + 45 + tailSway, by + 1);
    this.ctx.closePath();
    this.ctx.fill();

    // 3. Giant Demonic Bat Wings (Left & Right)
    // Left Wing
    const lTipY = by - 38 + wingFlap;
    this.ctx.fillStyle = 'rgba(59, 7, 100, 0.92)'; // Dark royal purple membrane
    this.ctx.beginPath();
    this.ctx.moveTo(px - 14, by - 14);
    this.ctx.lineTo(px - 62, lTipY);
    this.ctx.quadraticCurveTo(px - 48, lTipY + 24, px - 36, by + 6);
    this.ctx.quadraticCurveTo(px - 24, by + 16, px - 12, by + 8);
    this.ctx.closePath();
    this.ctx.fill();

    // Wing Bone Spines (Left)
    this.ctx.strokeStyle = '#09090b';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.moveTo(px - 12, by - 12);
    this.ctx.lineTo(px - 38, lTipY - 8);
    this.ctx.lineTo(px - 62, lTipY);
    this.ctx.stroke();

    // Wing Claws / Spikes (Left)
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.moveTo(px - 38, lTipY - 8);
    this.ctx.lineTo(px - 43, lTipY - 14);
    this.ctx.lineTo(px - 35, lTipY - 8);
    this.ctx.closePath();
    this.ctx.fill();

    // Right Wing
    const rTipY = by - 38 - wingFlap;
    this.ctx.fillStyle = 'rgba(59, 7, 100, 0.92)';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 14, by - 14);
    this.ctx.lineTo(px + 62, rTipY);
    this.ctx.quadraticCurveTo(px + 48, rTipY + 24, px + 36, by + 6);
    this.ctx.quadraticCurveTo(px + 24, by + 16, px + 12, by + 8);
    this.ctx.closePath();
    this.ctx.fill();

    // Wing Bone Spines (Right)
    this.ctx.strokeStyle = '#09090b';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 12, by - 12);
    this.ctx.lineTo(px + 38, rTipY - 8);
    this.ctx.lineTo(px + 62, rTipY);
    this.ctx.stroke();

    // Wing Claws / Spikes (Right)
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 38, rTipY - 8);
    this.ctx.lineTo(px + 43, rTipY - 14);
    this.ctx.lineTo(px + 35, rTipY - 8);
    this.ctx.closePath();
    this.ctx.fill();

    // 4. Demon Lord Torso & Magma Plates
    this.ctx.fillStyle = '#1e1b4b'; // Midnight Obsidian Torso
    this.ctx.fillRect(px - 22, by - 26, 44, 38);
    this.ctx.fillStyle = '#312e81';
    this.ctx.fillRect(px - 18, by - 22, 36, 30);

    // Glowing Crimson Magma Veins on Chest
    this.ctx.strokeStyle = '#dc2626';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(px - 14, by - 16);
    this.ctx.lineTo(px, by - 4);
    this.ctx.lineTo(px + 14, by - 16);
    this.ctx.moveTo(px, by - 4);
    this.ctx.lineTo(px, by + 6);
    this.ctx.stroke();

    // Pulsing Core Rune (Cursed Eye / F mark)
    this.ctx.fillStyle = '#b91c1c';
    this.ctx.beginPath();
    this.ctx.arc(px, by - 6, 8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#fef08a';
    this.ctx.font = 'bold 9px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('F', px, by - 3);

    // Spiked Shoulder Pauldrons
    this.ctx.fillStyle = '#581c87';
    this.ctx.fillRect(px - 28, by - 28, 14, 14);
    this.ctx.fillRect(px + 14, by - 28, 14, 14);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(px - 26, by - 33, 4, 6);
    this.ctx.fillRect(px + 22, by - 33, 4, 6);

    // 5. Demon Lord Head & Towering Horns
    // Head Base
    this.ctx.fillStyle = '#09090b';
    this.ctx.fillRect(px - 15, by - 46, 30, 24);

    // Great Curved Obsidian Horns with Glowing Blood-Red Tips
    // Left Horn
    this.ctx.fillStyle = '#18181b';
    this.ctx.beginPath();
    this.ctx.moveTo(px - 11, by - 44);
    this.ctx.quadraticCurveTo(px - 32, by - 56, px - 28, by - 70);
    this.ctx.quadraticCurveTo(px - 20, by - 58, px - 5, by - 46);
    this.ctx.closePath();
    this.ctx.fill();
    // Left Horn Glowing Tip
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.moveTo(px - 27, by - 64);
    this.ctx.lineTo(px - 28, by - 70);
    this.ctx.lineTo(px - 22, by - 64);
    this.ctx.closePath();
    this.ctx.fill();

    // Right Horn
    this.ctx.fillStyle = '#18181b';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 11, by - 44);
    this.ctx.quadraticCurveTo(px + 32, by - 56, px + 28, by - 70);
    this.ctx.quadraticCurveTo(px + 20, by - 58, px + 5, by - 46);
    this.ctx.closePath();
    this.ctx.fill();
    // Right Horn Glowing Tip
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 27, by - 64);
    this.ctx.lineTo(px + 28, by - 70);
    this.ctx.lineTo(px + 22, by - 64);
    this.ctx.closePath();
    this.ctx.fill();

    // Glowing Yellow-Red Slit Eyes
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fillRect(px - 10, by - 38, 7, 5);
    this.ctx.fillRect(px + 3, by - 38, 7, 5);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(px - 8, by - 37, 3, 3);
    this.ctx.fillRect(px + 5, by - 37, 3, 3);

    // Sinister Fanged Grin
    this.ctx.fillStyle = '#dc2626';
    this.ctx.fillRect(px - 8, by - 29, 16, 4);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px - 6, by - 29, 3, 2);
    this.ctx.fillRect(px - 1, by - 29, 3, 2);
    this.ctx.fillRect(px + 4, by - 29, 3, 2);

    // 6. Right Hand: The Cursed Blood-Red Scoring Spear (피빛 채점창 / 채점펜)
    const spearX = px + 36;
    const spearY = by - 18;
    this.ctx.fillStyle = '#0f172a'; // Obsidian shaft
    this.ctx.fillRect(spearX - 2, spearY - 42, 4, 70);
    // Gold Band
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillRect(spearX - 3, spearY - 26, 6, 4);
    // Oversized Red Fountain Pen Nib (채점펜촉)
    this.ctx.fillStyle = '#dc2626';
    this.ctx.beginPath();
    this.ctx.moveTo(spearX - 5, spearY - 26);
    this.ctx.lineTo(spearX, spearY - 48); // Sharp Nib Tip
    this.ctx.lineTo(spearX + 5, spearY - 26);
    this.ctx.closePath();
    this.ctx.fill();
    // Nib Center Slit & Ink Drop
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(spearX - 0.5, spearY - 44, 1, 10);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.arc(spearX, spearY - 51, 2.5, 0, Math.PI * 2);
    this.ctx.fill();

    // 7. Left Hand: Burning Midterm Exam Paper (불타는 0점 시험지)
    const paperX = px - 36;
    const paperY = by - 12;
    this.ctx.save();
    this.ctx.translate(paperX, paperY);
    this.ctx.rotate(-0.18 + Math.sin(now / 350) * 0.08);
    // Parchment Sheet
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(-12, -18, 24, 32);
    this.ctx.strokeStyle = '#d97706';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(-12, -18, 24, 32);
    // Test lines
    this.ctx.fillStyle = '#64748b';
    this.ctx.fillRect(-9, -13, 18, 2);
    this.ctx.fillRect(-9, -8, 18, 2);
    this.ctx.fillRect(-9, -3, 18, 2);
    this.ctx.fillRect(-9, 2, 18, 2);
    // Huge Red "0점" & Big Red "X"
    this.ctx.strokeStyle = '#ef4444';
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    this.ctx.moveTo(-8, -14);
    this.ctx.lineTo(8, 10);
    this.ctx.moveTo(8, -14);
    this.ctx.lineTo(-8, 10);
    this.ctx.stroke();
    this.ctx.fillStyle = '#dc2626';
    this.ctx.font = 'bold 8px monospace';
    this.ctx.fillText('0점', -8, 11);
    this.ctx.restore();

    // 8. Orbiting Cursed Exam Sheets (시험지의 망령들)
    for (let i = 0; i < 3; i++) {
      const orbAng = (now / 700) + (i * (Math.PI * 2 / 3));
      const orbX = px + Math.cos(orbAng) * 48;
      const orbY = by - 8 + Math.sin(orbAng) * 20;
      this.ctx.save();
      this.ctx.translate(orbX, orbY);
      this.ctx.rotate(orbAng * 0.5);
      this.ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
      this.ctx.fillRect(-6, -8, 12, 16);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.font = 'bold 8px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(i % 2 === 0 ? 'F' : 'X', 0, 3);
      this.ctx.restore();
    }

    this.ctx.restore();

    // 9. Boss Nameplate (교사 설정 및 레이드 상태 표시)
    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '😈 중간고사 대마왕');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 6500) : (boss.maxHp || 6500);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `🔥 ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `⏳ [시즌 이벤트 보스] ${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 78, labelText, {
      bgColor: isRaidActive ? 'rgba(76, 5, 25, 0.96)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#f43f5e' : '#a855f7',
      textColor: isRaidActive ? '#fef08a' : '#f5d0fe',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }

  // 11-H. High-Res Boss: Speaking/Writing/Listening Cerberus (수행평가 3두마수 케르베로스)
  drawHighResBossCerberus(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const bob = Math.sin(now / 230) * 3;
    const tailWag = Math.sin(now / 145) * 9;
    const breathL = Math.sin(now / 190) * 2.4;
    const breathR = Math.cos(now / 190) * 2.4;
    const pulse = 0.65 + Math.sin(now / 260) * 0.35;
    const ctx = this.ctx;

    ctx.save();

    // 1. Pulsing Molten Lava & Evaluation Seal on Floor
    const lavaGlow = ctx.createRadialGradient(px, py + 26, 8, px, py + 26, 68);
    lavaGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.34 * pulse).toFixed(3)})`);
    lavaGlow.addColorStop(0.6, `rgba(234, 88, 12, ${(0.24 * pulse).toFixed(3)})`);
    lavaGlow.addColorStop(1, 'rgba(124, 45, 18, 0)');
    ctx.fillStyle = lavaGlow;
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 70, 29, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(249, 115, 22, ${(0.65 + 0.3 * pulse).toFixed(3)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 62, 24, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 + 0.35 * pulse).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(px, py + 26, 51, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(234, 88, 12, 0.9)';
    ctx.shadowBlur = 4;
    ctx.fillText('SPEAK', px - 40, py + 28);
    ctx.fillText('WRITE', px, py + 41);
    ctx.fillText('LISTEN', px + 40, py + 28);
    ctx.shadowBlur = 0;

    // ① 케르베로스 강림 연출: 끓어오르는 용암 그림자 & 하늘에서 강하 오프셋 + 착지 용암진 방사형 불기둥 폭발
    let dropOffsetY = 0;
    let landingImpProg = -1;
    const fx = this.dragonFx;
    if (fx && fx.landingActive && fx.bossKind === 'cerberus') {
      const elapsed = now - fx.landingStartTime;
      const progress = Math.min(1, elapsed / fx.landingDuration);
      if (progress < 0.36) {
        const sProg = progress / 0.36;
        ctx.fillStyle = `rgba(234, 88, 12, ${0.28 + sProg * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(px, py + 26, 20 + sProg * 52, 8 + sProg * 20, 0, 0, Math.PI * 2);
        ctx.fill();
        dropOffsetY = -(1 - sProg) * 190;
      } else {
        landingImpProg = (progress - 0.36) / 0.64;
      }
    }

    // Helper: 착지 시 용암진 둘레 12방향 3중 화염 폭발 (front/back 분리로 케르베로스가 불길 한가운데 서 있도록 연출)
    const drawLavaRingFireBurst = (isFront) => {
      if (landingImpProg < 0 || landingImpProg >= 1) return;
      const p = landingImpProg;
      const fade = Math.max(0, 1 - Math.pow(p, 1.45));
      const rx = 56 + p * 46;
      const ry = 22 + p * 19;

      ctx.save();
      if (!isFront) {
        // 바닥 팽창 용암 충격파 타원 2중 링
        const sr1 = 62 + p * 74;
        const sy1 = 24 + p * 30;
        ctx.strokeStyle = `rgba(249, 115, 22, ${(fade * 0.9).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, 5.5 * fade);
        ctx.beginPath();
        ctx.ellipse(px, py + 26, sr1, sy1, 0, 0, Math.PI * 2);
        ctx.stroke();

        const sr2 = 46 + p * 54;
        const sy2 = 18 + p * 22;
        ctx.strokeStyle = `rgba(253, 224, 71, ${(fade * 0.85).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, 2.8 * fade);
        ctx.beginPath();
        ctx.ellipse(px, py + 26, sr2, sy2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      const count = 12;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2;
        const isFrontJet = Math.sin(ang) >= 0;
        if (isFrontJet !== isFront) continue;

        const waveH = Math.sin(Math.min(1, p * 1.18) * Math.PI);
        const jetH = (26 + (i % 3) * 11) * waveH;
        const jetW = (8 + (i % 2) * 2.5) * (0.55 + 0.45 * fade);
        const jx = px + Math.cos(ang) * rx;
        const jy = py + 26 + Math.sin(ang) * ry;
        const tiltX = Math.cos(ang) * (10 + p * 20);
        const flick = Math.sin(now / 55 + i * 1.7) * 3;

        ctx.globalAlpha = fade;
        ctx.shadowColor = '#f97316';
        ctx.shadowBlur = 10;

        // 외곽 붉은 화염
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(jx - jetW, jy + 2);
        ctx.quadraticCurveTo(jx - jetW * 0.45 + tiltX * 0.4, jy - jetH * 0.55, jx + tiltX + flick, jy - jetH);
        ctx.quadraticCurveTo(jx + jetW * 0.5 + tiltX * 0.4, jy - jetH * 0.5, jx + jetW, jy + 2);
        ctx.closePath();
        ctx.fill();

        // 중간 주황 화염
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(jx - jetW * 0.65, jy + 1);
        ctx.quadraticCurveTo(jx - jetW * 0.2 + tiltX * 0.35, jy - jetH * 0.45, jx + tiltX * 0.85 + flick * 0.6, jy - jetH * 0.78);
        ctx.quadraticCurveTo(jx + jetW * 0.3 + tiltX * 0.35, jy - jetH * 0.4, jx + jetW * 0.65, jy + 1);
        ctx.closePath();
        ctx.fill();

        // 중심 노란 백열 코어
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(jx - jetW * 0.34, jy);
        ctx.quadraticCurveTo(jx + tiltX * 0.25, jy - jetH * 0.35, jx + tiltX * 0.55, jy - jetH * 0.48);
        ctx.quadraticCurveTo(jx + jetW * 0.2 + tiltX * 0.25, jy - jetH * 0.28, jx + jetW * 0.34, jy);
        ctx.closePath();
        ctx.fill();

        // 외곽으로 튀어나가는 불꽃 스파크
        ctx.shadowBlur = 0;
        const spDist = rx + 8 + p * 34;
        const sx = px + Math.cos(ang) * spDist;
        const sy = py + 22 + Math.sin(ang) * (spDist * 0.42) - Math.sin(p * Math.PI) * (18 + (i % 3) * 8);
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.8, 3.2 * fade), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // 착지 불기둥 (뒤쪽 반원 — 케르베로스 몸체 뒤)
    drawLavaRingFireBurst(false);

    const by = py + bob + dropOffsetY;

    // Helper: sculpted angular wolf/hellhound head
    const drawWolfHead = (hx, hy, opts = {}) => {
      const s = opts.scale || 1;
      const tilt = opts.tilt || 0;
      const eyeColor = opts.eyeColor || '#fbbf24';
      const furDark = opts.furDark || '#1c1917';
      const furMid = opts.furMid || '#292524';
      const furHi = opts.furHi || '#44403c';
      const glowColor = opts.glowColor || eyeColor;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(tilt);
      ctx.scale(s, s);

      // Neck mane shadow
      ctx.fillStyle = furDark;
      ctx.beginPath();
      ctx.moveTo(-13, 12);
      ctx.lineTo(-10, -4);
      ctx.lineTo(10, -4);
      ctx.lineTo(13, 12);
      ctx.closePath();
      ctx.fill();

      // Ears (tall sharp wolf ears)
      ctx.fillStyle = furDark;
      ctx.beginPath();
      ctx.moveTo(-11, -7);
      ctx.lineTo(-15, -22);
      ctx.lineTo(-3, -12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(11, -7);
      ctx.lineTo(15, -22);
      ctx.lineTo(3, -12);
      ctx.closePath();
      ctx.fill();
      // Inner ear glow accent
      ctx.fillStyle = glowColor;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(-10, -9);
      ctx.lineTo(-13, -18);
      ctx.lineTo(-5, -12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -9);
      ctx.lineTo(13, -18);
      ctx.lineTo(5, -12);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;

      // Angular cranium & cheek fur
      ctx.fillStyle = furMid;
      ctx.strokeStyle = '#0c0a09';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(11, -10);
      ctx.lineTo(14, -1);
      ctx.lineTo(11, 7);
      ctx.lineTo(0, 11);
      ctx.lineTo(-11, 7);
      ctx.lineTo(-14, -1);
      ctx.lineTo(-11, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cheek & forehead fur highlights
      ctx.fillStyle = furHi;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(7, -8);
      ctx.lineTo(5, 0);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-7, -8);
      ctx.closePath();
      ctx.fill();

      // Fierce glowing slit eyes
      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = 6;
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.moveTo(-9, -5);
      ctx.lineTo(-2.5, -2.5);
      ctx.lineTo(-4.5, -0.5);
      ctx.lineTo(-8.5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, -5);
      ctx.lineTo(2.5, -2.5);
      ctx.lineTo(4.5, -0.5);
      ctx.lineTo(8.5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Sculpted snout & dark jaw
      ctx.fillStyle = furDark;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(6, 1);
      ctx.lineTo(8, 8);
      ctx.lineTo(0, 11.5);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.fill();

      // Nose tip
      ctx.fillStyle = '#0c0a09';
      ctx.beginPath();
      ctx.moveTo(-2.6, 2.2);
      ctx.lineTo(2.6, 2.2);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();

      // Snarling mouth & bared fangs
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(-5.5, 6.2, 11, 2.8);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-4.8, 6.2); ctx.lineTo(-3.4, 9.4); ctx.lineTo(-2, 6.2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4.8, 6.2); ctx.lineTo(3.4, 9.4); ctx.lineTo(2, 6.2); ctx.fill();
      ctx.fillRect(-1.4, 6.2, 1, 1.4);
      ctx.fillRect(0.4, 6.2, 1, 1.4);

      ctx.restore();
    };

    // 2. Back Haunches & Flaming Tail (behind torso)
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px + 22, by + 6);
    ctx.quadraticCurveTo(px + 42 + tailWag * 0.6, by + 10, px + 46 + tailWag, by - 7);
    ctx.stroke();
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px + 24, by + 5);
    ctx.quadraticCurveTo(px + 41 + tailWag * 0.6, by + 8, px + 45 + tailWag, by - 7);
    ctx.stroke();

    // 3-layer flickering flame tip on tail
    const fxTip = px + 46 + tailWag;
    const fyTip = by - 9;
    const flick = Math.sin(now / 90) * 3;
    ctx.shadowColor = '#f97316';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(fxTip - 7, fyTip + 3);
    ctx.quadraticCurveTo(fxTip - 4, fyTip - 13 + flick, fxTip + flick * 0.5, fyTip - 18);
    ctx.quadraticCurveTo(fxTip + 8, fyTip - 10 - flick * 0.5, fxTip + 7, fyTip + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(fxTip, fyTip - 3, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(fxTip, fyTip - 2, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 3. Muscular Obsidian Hellhound Torso & Glowing Magma Veins
    const bodyGrad = ctx.createLinearGradient(px, by - 22, px, by + 22);
    bodyGrad.addColorStop(0, '#3f3b37');
    bodyGrad.addColorStop(0.5, '#221f1c');
    bodyGrad.addColorStop(1, '#0c0a09');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#0c0a09';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 31, by - 11);
    ctx.quadraticCurveTo(px - 18, by - 21, px, by - 18);
    ctx.quadraticCurveTo(px + 20, by - 21, px + 31, by - 11);
    ctx.lineTo(px + 34, by + 7);
    ctx.quadraticCurveTo(px + 22, by + 20, px, by + 18);
    ctx.quadraticCurveTo(px - 22, by + 20, px - 34, by + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rib/shoulder muscle plating
    ctx.fillStyle = 'rgba(87, 83, 78, 0.45)';
    ctx.beginPath();
    ctx.ellipse(px - 15, by - 3, 12, 9, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + 15, by - 3, 12, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Glowing magma fissures across chest
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + 0.4 * pulse).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px - 12, by - 8);
    ctx.lineTo(px - 4, by + 1);
    ctx.lineTo(px, by + 10);
    ctx.lineTo(px + 5, by + 2);
    ctx.lineTo(px + 13, by - 7);
    ctx.moveTo(px - 4, by + 1);
    ctx.lineTo(px - 10, by + 9);
    ctx.moveTo(px + 5, by + 2);
    ctx.lineTo(px + 11, by + 9);
    ctx.stroke();

    // Heavy Bronze Spiked Collar
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px - 33, by - 16, 66, 7, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    for (let sp = 0; sp < 6; sp++) {
      const sx = px - 26 + sp * 10.4;
      ctx.beginPath();
      ctx.moveTo(sx - 3, by - 15);
      ctx.lineTo(sx, by - 22);
      ctx.lineTo(sx + 3, by - 15);
      ctx.closePath();
      ctx.fill();
    }
    // Center bronze pendant ring
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, by - 6, 4, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Sculpted Muscular Paws & Glowing Molten Claws
    const drawPaw = (lx) => {
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#0c0a09';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx - 7, by + 10);
      ctx.lineTo(lx + 7, by + 10);
      ctx.lineTo(lx + 9, by + 26);
      ctx.lineTo(lx - 9, by + 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb923c';
      for (let c = -5; c <= 5; c += 5) {
        ctx.beginPath();
        ctx.moveTo(lx + c - 1.5, by + 23);
        ctx.lineTo(lx + c, by + 29);
        ctx.lineTo(lx + c + 1.5, by + 23);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawPaw(px - 20);
    drawPaw(px + 20);

    // 5. Left Head (Speaking - Cyan Headset & Mic + Soundwaves)
    const h1X = px - 26;
    const h1Y = by - 27 + breathL;
    drawWolfHead(h1X, h1Y, {
      scale: 0.96,
      tilt: -0.14,
      eyeColor: '#38bdf8',
      glowColor: '#0ea5e9',
      furDark: '#17202a',
      furMid: '#26323f',
      furHi: '#3d4f63'
    });
    // Sleek headset arch + glowing earcups + boom mic
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(h1X, h1Y - 6, 13.5, Math.PI * 0.95, Math.PI * 0.05);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(h1X - 16, h1Y - 8, 5, 9, 2);
    ctx.roundRect(h1X + 11, h1Y - 8, 5, 9, 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(h1X - 13, h1Y);
    ctx.quadraticCurveTo(h1X - 11, h1Y + 8, h1X - 4, h1Y + 8);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(h1X - 4, h1Y + 8, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // 6. Right Head (Listening - Perked Radar Ears & Golden Soundwaves)
    const h3X = px + 26;
    const h3Y = by - 27 + breathR;
    drawWolfHead(h3X, h3Y, {
      scale: 0.96,
      tilt: 0.14,
      eyeColor: '#fbbf24',
      glowColor: '#f59e0b',
      furDark: '#1c1917',
      furMid: '#2e2722',
      furHi: '#4f4338'
    });
    const waveAlpha = 0.35 + 0.5 * pulse;
    ctx.strokeStyle = `rgba(251, 191, 36, ${waveAlpha.toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(h3X + 14, h3Y - 19, 6 + pulse * 1.5, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(h3X + 14, h3Y - 19, 11 + pulse * 2, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();

    // 7. Center Alpha Head (Writing - Fiery Crimson Mane & Golden Fountain Pen)
    const h2X = px;
    const h2Y = by - 36;
    // Blazing mane spikes behind center head
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(h2X - 18, h2Y - 4);
    ctx.lineTo(h2X - 15, h2Y - 22);
    ctx.lineTo(h2X - 6, h2Y - 16);
    ctx.lineTo(h2X, h2Y - 30 - pulse * 2);
    ctx.lineTo(h2X + 6, h2Y - 16);
    ctx.lineTo(h2X + 15, h2Y - 22);
    ctx.lineTo(h2X + 18, h2Y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(h2X - 11, h2Y - 6);
    ctx.lineTo(h2X - 6, h2Y - 19);
    ctx.lineTo(h2X, h2Y - 24 - pulse * 1.5);
    ctx.lineTo(h2X + 6, h2Y - 19);
    ctx.lineTo(h2X + 11, h2Y - 6);
    ctx.closePath();
    ctx.fill();

    drawWolfHead(h2X, h2Y, {
      scale: 1.15,
      tilt: 0,
      eyeColor: '#fde047',
      glowColor: '#ef4444',
      furDark: '#1c1917',
      furMid: '#362d28',
      furHi: '#5c4638'
    });

    // Ornate golden-nibbed fountain pen gripped in jaws
    ctx.save();
    ctx.translate(h2X, h2Y + 9);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.fillRect(-19, -2.5, 34, 5);
    ctx.strokeRect(-19, -2.5, 34, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(15, -3.2);
    ctx.lineTo(25, 0);
    ctx.lineTo(15, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(24, 0, 2.2 * pulse + 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 8. Rising Ambient Embers
    for (let i = 0; i < 6; i++) {
      const phase = ((now / 950) + i * 0.19) % 1;
      const ex = px + Math.sin(i * 2.1 + now / 500) * 42;
      const ey = by + 22 - phase * 76;
      const ea = (1 - phase) * 0.85;
      ctx.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${ea.toFixed(3)})` : `rgba(249, 115, 22, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (1 - phase) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 착지 불기둥 (앞쪽 반원 — 앞발/용암진 앞)
    drawLavaRingFireBurst(true);

    ctx.restore();

    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '🐕 수행평가 3두마수 케르베로스');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 6000) : (boss.maxHp || 6000);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `🔥 ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 115, labelText, {
      bgColor: isRaidActive ? 'rgba(124, 45, 18, 0.96)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#ea580c' : '#fdba74',
      textColor: isRaidActive ? '#ffedd5' : '#fed7aa',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }

  // 11-I. High-Res Boss: Final Exam Oblivion God (기말고사 파멸신)
  drawHighResBossFinalGod(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const hover = Math.sin(now / 280) * 4;
    const wingFloat = Math.sin(now / 210) * 6;
    const scytheGlow = 0.6 + Math.sin(now / 160) * 0.4;

    const fx = this.dragonFx;
    const isLanding = !!(fx && fx.landingActive && fx.bossKind === 'final_god');
    const landingProgress = isLanding ? Math.min(1, (now - fx.landingStartTime) / fx.landingDuration) : 1;

    // Helper 1: ② 사신의 운명 시계진 (Doom Clock Floor Seal)
    const drawDoomClockSeal = (clockTime) => {
      this.ctx.save();
      this.ctx.translate(px, py + 24);
      this.ctx.scale(1, 0.46);

      this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.68)';
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 92, 0, Math.PI * 2);
      this.ctx.stroke();

      this.ctx.strokeStyle = 'rgba(129, 140, 248, 0.48)';
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 76, 0, Math.PI * 2);
      this.ctx.stroke();

      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6;
        this.ctx.strokeStyle = i % 3 === 0 ? '#38bdf8' : 'rgba(148, 163, 184, 0.5)';
        this.ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
        this.ctx.beginPath();
        this.ctx.moveTo(Math.cos(ang) * 76, Math.sin(ang) * 76);
        this.ctx.lineTo(Math.cos(ang) * 90, Math.sin(ang) * 90);
        this.ctx.stroke();
      }

      const fastHand = -clockTime / 260;
      const slowHand = clockTime / 900;
      this.ctx.strokeStyle = '#38bdf8';
      this.ctx.lineWidth = 3.5;
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(Math.cos(fastHand) * 68, Math.sin(fastHand) * 68);
      this.ctx.stroke();

      this.ctx.strokeStyle = '#ef4444';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(Math.cos(slowHand) * 48, Math.sin(slowHand) * 48);
      this.ctx.stroke();
      this.ctx.restore();
    };

    // Helper 2: ② 3D 타원 궤도로 공전하는 6장의 OMR 사신 부적 카드
    const drawOrbitingOmrCards = (layer) => {
      if (!fx || !fx.orbitCards) return;
      const rx = 86;
      const ry = 26;
      const cy = py - 8;
      fx.orbitCards.forEach((card, idx) => {
        const ang = card.baseAngle + now / 620;
        const sinA = Math.sin(ang);
        const isBack = sinA < 0;
        if ((layer === 'back' && !isBack) || (layer === 'front' && isBack)) return;

        const cx = px + Math.cos(ang) * rx;
        const cardY = cy + sinA * ry + Math.sin(now / 200 + idx) * 4;
        const sc = 0.78 + (sinA + 1) * 0.22;

        this.ctx.save();
        this.ctx.translate(cx, cardY);
        this.ctx.scale(sc, sc);
        this.ctx.fillStyle = '#0f172a';
        this.ctx.strokeStyle = '#38bdf8';
        this.ctx.lineWidth = 1.8;
        this.ctx.fillRect(-10, -14, 20, 28);
        this.ctx.strokeRect(-10, -14, 20, 28);

        this.ctx.fillStyle = '#dc2626';
        this.ctx.fillRect(-8, -12, 16, 5);

        this.ctx.fillStyle = '#f8fafc';
        this.ctx.font = '900 8px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(card.markType, 0, 2);

        this.ctx.fillStyle = '#38bdf8';
        this.ctx.beginPath();
        this.ctx.arc(-4, 9, 2, 0, Math.PI * 2);
        this.ctx.arc(4, 9, 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      });
    };

    // ① 스페셜 강림 Phase A (0.0 ~ 0.36): 시험 종료 시계 폭주 & 허공 차원 유리 균열
    if (isLanding && landingProgress < 0.36) {
      const t = landingProgress / 0.36;
      drawDoomClockSeal(now * 8);

      this.ctx.save();
      this.ctx.strokeStyle = '#38bdf8';
      this.ctx.lineWidth = 3;
      const branches = [
        [[px, py - 20], [px - 35, py - 65], [px - 70, py - 95]],
        [[px, py - 20], [px + 42, py - 55], [px + 85, py - 80]],
        [[px, py - 20], [px - 28, py + 25], [px - 65, py + 55]],
        [[px, py - 20], [px + 36, py + 30], [px + 72, py + 60]],
        [[px, py - 20], [px, py - 90], [px + 15, py - 130]]
      ];
      branches.forEach(br => {
        this.ctx.beginPath();
        this.ctx.moveTo(br[0][0], br[0][1]);
        if (t > 0.3) this.ctx.lineTo(br[1][0], br[1][1]);
        if (t > 0.65) this.ctx.lineTo(br[2][0], br[2][1]);
        this.ctx.stroke();
      });
      this.ctx.fillStyle = '#f87171';
      this.ctx.font = '900 13px "Pretendard", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('⏰ [시험 종료 타종] 남은 시간 00:00 — 차원 봉인 파열 중...', px, py - 125);
      this.ctx.restore();
      return;
    }

    drawDoomClockSeal(now);
    drawOrbitingOmrCards('back');

    const emergeProgress = isLanding ? Math.min(1, (landingProgress - 0.36) / 0.25) : 1;
    const bossScale = isLanding ? (0.6 + emergeProgress * 0.8) : 1.4;

    this.ctx.save();
    this.ctx.globalAlpha = emergeProgress;
    // 1.4x Scale for Final Exam God of Ruin
    this.ctx.translate(px, py);
    this.ctx.scale(bossScale, bossScale);
    this.ctx.translate(-px, -py);

    // 1. OMR Answer Sheet Grid on Floor
    this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(px - 54, py + 12, 108, 28);
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    this.ctx.fillRect(px - 54, py + 12, 108, 28);

    for (let r = 0; r < 5; r++) {
      const bx = px - 40 + r * 20;
      this.ctx.fillStyle = (r === 2 || r === 4) ? '#0284c7' : '#000000';
      this.ctx.beginPath();
      this.ctx.ellipse(bx, py + 26, 6, 4, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#38bdf8';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();
    }

    const by = py + hover;

    // 2. Wings made of Floating OMR Test Cards
    this.ctx.save();
    this.ctx.translate(px - 28, by - 12 + wingFloat);
    this.ctx.rotate(-0.25);
    for (let c = 0; c < 3; c++) {
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(-22 - c * 8, -12 + c * 8, 20, 26);
      this.ctx.strokeStyle = '#dc2626';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(-22 - c * 8, -12 + c * 8, 20, 26);
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(-18 - c * 8, -8 + c * 8, 4, 3);
      this.ctx.fillRect(-12 - c * 8, -8 + c * 8, 4, 3);
      this.ctx.fillRect(-18 - c * 8, -2 + c * 8, 4, 3);
    }
    this.ctx.restore();

    this.ctx.save();
    this.ctx.translate(px + 28, by - 12 - wingFloat);
    this.ctx.rotate(0.25);
    for (let c = 0; c < 3; c++) {
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(8 + c * 8, -12 + c * 8, 20, 26);
      this.ctx.strokeStyle = '#dc2626';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(8 + c * 8, -12 + c * 8, 20, 26);
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(12 + c * 8, -8 + c * 8, 4, 3);
      this.ctx.fillRect(18 + c * 8, -8 + c * 8, 4, 3);
      this.ctx.fillRect(12 + c * 8, -2 + c * 8, 4, 3);
    }
    this.ctx.restore();

    // 3. Ethereal Grim Reaper Robes
    this.ctx.fillStyle = '#0f172a';
    this.ctx.beginPath();
    this.ctx.moveTo(px, by - 36);
    this.ctx.lineTo(px - 22, by + 18);
    this.ctx.lineTo(px + 22, by + 18);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = '#0284c7';
    for (let t = -3; t <= 3; t++) {
      this.ctx.beginPath();
      this.ctx.moveTo(px + t * 6 - 3, by + 18);
      this.ctx.lineTo(px + t * 6, by + 26 + Math.sin(now / 180 + t) * 3);
      this.ctx.lineTo(px + t * 6 + 3, by + 18);
      this.ctx.fill();
    }

    // 4. Skull Hood & Spectral Glowing Eyes
    this.ctx.fillStyle = '#020617';
    this.ctx.beginPath();
    this.ctx.arc(px, by - 26, 13, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    this.ctx.fillStyle = '#38bdf8';
    this.ctx.beginPath();
    this.ctx.arc(px - 5, by - 26, 3, 0, Math.PI * 2);
    this.ctx.arc(px + 5, by - 26, 3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px - 6, by - 27, 2, 2);
    this.ctx.fillRect(px + 4, by - 27, 2, 2);

    // 5. Giant Computerized Sign Pen Scythe (컴싸 사신 낫)
    const scytheX = px + 28;
    const scytheY = by - 8;
    this.ctx.fillStyle = '#09090b';
    this.ctx.fillRect(scytheX - 3, scytheY - 48, 6, 76);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 7px sans-serif';
    this.ctx.fillText('OMR', scytheX - 7, scytheY - 14);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(scytheX - 4, scytheY - 48, 8, 4);

    this.ctx.strokeStyle = `rgba(56, 189, 248, ${scytheGlow})`;
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(scytheX, scytheY - 48);
    this.ctx.quadraticCurveTo(scytheX - 36, scytheY - 64, scytheX - 52, scytheY - 32);
    this.ctx.stroke();

    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(scytheX, scytheY - 48);
    this.ctx.quadraticCurveTo(scytheX - 34, scytheY - 62, scytheX - 50, scytheY - 32);
    this.ctx.stroke();

    this.ctx.restore();

    // 3D 공전 OMR 부적 전면 레이어 (보스 앞 통과)
    drawOrbitingOmrCards('front');

    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '💀 기말고사 파멸신');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 8000) : (boss.maxHp || 8000);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `🔥 ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 105, labelText, {
      bgColor: isRaidActive ? 'rgba(15, 23, 42, 0.98)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#38bdf8' : '#94a3b8',
      textColor: isRaidActive ? '#e0f2fe' : '#cbd5e1',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }

  // 11-J. High-Res Boss: Sloth Titan of Summer Vacation (방학 직전 나태의 거인 / 나태신 — 시즌1 최종보스)
  drawHighResBossSlothTitan(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const breath = Math.sin(now / 320) * 3;
    const zFloat = (now / 400) % 30;

    const fx = this.dragonFx;
    const isLanding = !!(fx && fx.landingActive && fx.bossKind === 'sloth_titan');
    const landingProgress = isLanding ? Math.min(1, (now - fx.landingStartTime) / fx.landingDuration) : 1;

    // Helper: ② 3D 타원 궤도로 공전하는 '나태의 6대 방학 유혹 위성'
    const drawOrbitingSlothRelics = (layer) => {
      if (!fx || !fx.slothRelics) return;
      const rx = 110;
      const ry = 34;
      const cy = py - 4;
      fx.slothRelics.forEach((rel, idx) => {
        const ang = rel.angle + now / 720;
        const sinA = Math.sin(ang);
        const isBack = sinA < 0;
        if ((layer === 'back' && !isBack) || (layer === 'front' && isBack)) return;

        const cx = px + Math.cos(ang) * rx;
        const itemY = cy + sinA * ry + Math.sin(now / 220 + idx) * 4;
        const sc = 0.78 + (sinA + 1) * 0.24;

        this.ctx.save();
        this.ctx.translate(cx, itemY);
        this.ctx.scale(sc, sc);
        this.ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        this.ctx.strokeStyle = rel.color;
        this.ctx.lineWidth = 2.2;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 15, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.font = '15px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(rel.icon, 0, 1);
        this.ctx.restore();
      });
    };

    // ① 스페셜 강림 Phase A (0.0 ~ 0.32): 요란하게 울리는 07:50 등교 알람 & 거대 손바닥 박살!
    if (isLanding && landingProgress < 0.32) {
      const subP = landingProgress / 0.32;
      const shakeAlarm = subP < 0.65 ? (Math.random() - 0.5) * 14 : 0;
      const isSmashed = subP >= 0.65;

      this.ctx.save();
      this.ctx.translate(px + shakeAlarm, py - 10);
      this.ctx.scale(1, isSmashed ? 0.25 : 1);
      this.ctx.fillStyle = '#ef4444';
      this.ctx.strokeStyle = '#fef08a';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 42, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 32, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#0f172a';
      this.ctx.font = '900 13px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('07:50', 0, 0);
      this.ctx.restore();

      if (subP > 0.35) {
        const handT = Math.min(1, (subP - 0.35) / 0.3);
        const handY = (py - 220) + handT * 195;
        this.ctx.save();
        this.ctx.fillStyle = '#67e8f9';
        this.ctx.strokeStyle = '#0284c7';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.roundRect(px - 52, handY - 35, 104, 52, 20);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();
      }

      this.ctx.save();
      this.ctx.fillStyle = isSmashed ? '#fde047' : '#fca5a5';
      this.ctx.font = '900 14px "Pretendard", sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(
        isSmashed ? '💥 [알람 영구 삭제 완료!!] "등교 알람 박살!! 지금부터 무한 여름방학이다~!!"' : '⏰ [따르르르릉!!] 오전 07:50 등교 알람이 요란하게 울립니다!!',
        px,
        py - 120
      );
      this.ctx.restore();
      return;
    }

    const diveP = isLanding ? Math.min(1, (landingProgress - 0.32) / 0.26) : 1;
    const dropY = diveP < 1 ? -(1 - diveP) * 220 : 0;
    const bounceT = (isLanding && landingProgress > 0.58) ? (landingProgress - 0.58) / 0.42 : 0;
    const squashX = bounceT > 0 ? 1 + Math.sin(bounceT * Math.PI * 3) * 0.16 * (1 - bounceT) : 1;
    const squashY = bounceT > 0 ? 1 - Math.sin(bounceT * Math.PI * 3) * 0.16 * (1 - bounceT) : 1;

    drawOrbitingSlothRelics('back');

    this.ctx.save();
    // 2.0x Scale for God of Sloth / Sloth Titan
    this.ctx.translate(px, py + dropY);
    this.ctx.scale(2.0 * squashX, 2.0 * squashY);
    this.ctx.translate(-px, -py);

    // 1. Water Ripple Pool
    this.ctx.strokeStyle = 'rgba(14, 165, 233, 0.8)';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 24, 58, 22, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    this.ctx.fill();

    const by = py + breath;

    // 2. Giant Tube
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 12;
    this.ctx.beginPath();
    this.ctx.ellipse(px, by + 10, 42, 16, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.strokeStyle = '#ef4444';
    this.ctx.lineWidth = 12;
    this.ctx.setLineDash([16, 16]);
    this.ctx.beginPath();
    this.ctx.ellipse(px, by + 10, 42, 16, 0, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // 3. Lazy Giant Sloth Torso
    this.ctx.fillStyle = '#67e8f9';
    this.ctx.beginPath();
    this.ctx.ellipse(px, by - 6, 26, 22, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 4. Soft Plush Neck Pillow
    this.ctx.strokeStyle = '#fde047';
    this.ctx.lineWidth = 9;
    this.ctx.beginPath();
    this.ctx.arc(px, by - 20, 14, 0.2, Math.PI - 0.2);
    this.ctx.stroke();

    // 5. Sleepy Sloth Head
    this.ctx.fillStyle = '#a5f3fc';
    this.ctx.beginPath();
    this.ctx.arc(px, by - 26, 14, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    this.ctx.moveTo(px - 9, by - 27);
    this.ctx.lineTo(px - 3, by - 27);
    this.ctx.moveTo(px + 3, by - 27);
    this.ctx.lineTo(px + 9, by - 27);
    this.ctx.stroke();

    // Expanding Sleep Snot Bubble
    const bubbleR = 3.2 + Math.sin(now / 240) * 1.8;
    this.ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.arc(px + 7, by - 19 + Math.sin(now / 150) * 1.5, bubbleR, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // 6. Left Hand: Smartphone
    const phoneX = px - 28;
    const phoneY = by - 2;
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(phoneX - 6, phoneY - 12, 12, 22);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(phoneX - 4, phoneY - 10, 8, 18);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.moveTo(phoneX - 2, phoneY - 4);
    this.ctx.lineTo(phoneX + 2, phoneY - 1);
    this.ctx.lineTo(phoneX - 2, phoneY + 2);
    this.ctx.fill();

    // 7. Right Hand: Ice Cream Bar
    const iceX = px + 28;
    const iceY = by - 2;
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(iceX - 2, iceY + 2, 4, 10);
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(iceX - 6, iceY - 10, 12, 14);

    // 8. Floating Zzz
    this.ctx.fillStyle = 'rgba(250, 204, 21, 0.95)';
    this.ctx.font = 'bold 12px sans-serif';
    this.ctx.fillText('Z', px + 16, by - 36 - zFloat);
    this.ctx.font = 'bold 9px sans-serif';
    this.ctx.fillText('z', px + 22, by - 44 - zFloat);
    this.ctx.font = 'bold 7px sans-serif';
    this.ctx.fillText('z', px + 26, by - 50 - zFloat);

    this.ctx.restore();

    drawOrbitingSlothRelics('front');

    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '🦥 방학 직전 나태신');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 15000) : (boss.maxHp || 15000);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `👑 ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `⏳ [축구장 최종보스] ${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 96, labelText, {
      bgColor: isRaidActive ? 'rgba(8, 47, 73, 0.96)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#fbbf24' : '#38bdf8',
      textColor: isRaidActive ? '#fef08a' : '#e0f2fe',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }

  // 11-K. High-Res Boss: Sacred White Tiger of Soongsil (숭실 백호 성수)
  drawHighResBossWhiteTiger(boss) {
    const px = boss.x * 32 + 16;
    const py = boss.y * 32 + 16;
    const now = Date.now();
    const breathe = Math.sin(now / 260) * 3;
    const tailWhip = Math.sin(now / 180) * 7;
    const sparkPulse = 0.7 + Math.sin(now / 140) * 0.3;

    this.ctx.save();
    // 🐯 숭실 백호 성수 1.5배 거대화 스케일 변환 (1.5x Scale Transformation)
    this.ctx.translate(px, py);
    this.ctx.scale(1.5, 1.5);
    this.ctx.translate(-px, -py);

    // 1. Sacred Azure Lightning Circle
    this.ctx.strokeStyle = `rgba(56, 189, 248, ${sparkPulse})`;
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 26, 62, 25, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(2, 132, 199, 0.2)';
    this.ctx.fill();

    for (let l = 0; l < 4; l++) {
      const lAng = (now / 600) + (l * Math.PI / 2);
      const lx = px + Math.cos(lAng) * 48;
      const ly = py + 26 + Math.sin(lAng) * 18;
      this.ctx.fillStyle = (l % 2 === 0) ? '#f59e0b' : '#facc15';
      this.ctx.beginPath();
      this.ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    const by = py + breathe;

    // 2. Powerful White Tiger Tail
    this.ctx.strokeStyle = '#f8fafc';
    this.ctx.lineWidth = 5;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 22, by + 8);
    this.ctx.quadraticCurveTo(px + 44 + tailWhip, by + 14, px + 48 + tailWhip, by - 6);
    this.ctx.stroke();

    this.ctx.strokeStyle = '#0284c7';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // 3. Pure White Muscular Tiger Body
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.beginPath();
    this.ctx.ellipse(px, by - 4, 30, 20, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#0284c7';
    for (let s = -2; s <= 2; s++) {
      this.ctx.beginPath();
      this.ctx.moveTo(px + s * 9 - 2, by - 20);
      this.ctx.lineTo(px + s * 9, by - 6);
      this.ctx.lineTo(px + s * 9 + 2, by - 20);
      this.ctx.fill();
    }

    // 4. Regal White Tiger Head
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(px, by - 26, 17, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#f8fafc';
    this.ctx.beginPath();
    this.ctx.moveTo(px - 14, by - 36);
    this.ctx.lineTo(px - 19, by - 46);
    this.ctx.lineTo(px - 6, by - 39);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(px + 14, by - 36);
    this.ctx.lineTo(px + 19, by - 46);
    this.ctx.lineTo(px + 6, by - 39);
    this.ctx.fill();

    // Golden Royal Seal on Forehead
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.font = 'bold 10px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('王', px, by - 31);

    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(px - 9, by - 28, 5, 4);
    this.ctx.fillRect(px + 4, by - 28, 5, 4);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px - 8, by - 29, 2, 2);
    this.ctx.fillRect(px + 5, by - 29, 2, 2);

    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(px - 2, by - 21, 4, 3);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px - 4, by - 18, 2, 4);
    this.ctx.fillRect(px + 2, by - 18, 2, 4);

    // 5. Fore Paws
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(px - 22, by + 10, 14, 16);
    this.ctx.fillRect(px + 8, by + 10, 14, 16);
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(px - 20, by + 22, 10, 3);
    this.ctx.fillRect(px + 10, by + 22, 10, 3);

    this.ctx.restore();

    const isRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active);
    const bName = isRaidActive ? (window.BOSS_CONFIG.name || boss.name) : (boss.name || '🐯 숭실 백호 성수');
    const bMaxHp = isRaidActive ? (window.BOSS_CONFIG.maxHp || 12000) : (boss.maxHp || 12000);
    const bCurHp = isRaidActive ? (window.BOSS_CONFIG.currentHp ?? bMaxHp) : bMaxHp;
    const labelText = isRaidActive
      ? `✨ ${bName} (HP ${bCurHp}/${bMaxHp})`
      : `⏳ [성스러운 대기] ${bName} (HP ${bMaxHp})`;

    this.drawSharpLabel(px, py - 90, labelText, {
      bgColor: isRaidActive ? 'rgba(2, 44, 84, 0.96)' : 'rgba(30, 41, 59, 0.94)',
      borderColor: isRaidActive ? '#38bdf8' : '#fbbf24',
      textColor: isRaidActive ? '#ffffff' : '#fef08a',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });
  }


  // 12. High-Res Ginkgo Tree in Ornate Ceramic Planter
  drawHighResGinkgoPot(obj) {
    const px = obj.x * 32 + 16;
    const py = obj.y * 32 + 16;

    // Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 22, 18, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Terracotta Planter Pot
    this.ctx.fillStyle = '#7c2d12';
    this.ctx.fillRect(px - 14, py + 6, 28, 16);
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px - 12, py + 8, 24, 12);
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(px - 16, py + 4, 32, 4); // rim

    // Tree Trunk
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(px - 3, py - 8, 6, 14);

    // Layered Golden Ginkgo Foliage Clusters
    const clusters = [
      { x: px, y: py - 18, r: 16, c: '#ca8a04' },
      { x: px - 10, y: py - 14, r: 13, c: '#eab308' },
      { x: px + 10, y: py - 14, r: 13, c: '#eab308' },
      { x: px - 5, y: py - 24, r: 12, c: '#facc15' },
      { x: px + 5, y: py - 24, r: 12, c: '#facc15' },
      { x: px, y: py - 22, r: 9, c: '#fef08a' }
    ];

    clusters.forEach(c => {
      this.ctx.fillStyle = c.c;
      this.ctx.beginPath();
      this.ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Swirling Golden Leaf Sparkles
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(px - 16, py - 8, 3, 3);
    this.ctx.fillRect(px + 18, py - 12, 3, 3);
    this.ctx.fillRect(px + 12, py + 2, 2, 2);

    // Label
    const ginkgoLv = (this.player && this.player.level) || 1;
    const ginkgoLocked = !(this.player && this.player.isTeacher) && ginkgoLv < 10;
    this.drawSharpLabel(px, py + 36, ginkgoLocked ? '🔒 🍂 교목 은행나무 (Lv.10+)' : '🍂 교목 은행나무', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: ginkgoLocked ? '#94a3b8' : '#eab308',
      textColor: ginkgoLocked ? '#cbd5e1' : '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });
  }

  // 12-B. High-Res Forsythia (교화 개나리 - 꽃말: 성실) in Ceramic Planter
  drawHighResForsythiaPot(obj) {
    const px = obj.x * 32 + 16;
    const py = obj.y * 32 + 16;

    // Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(px, py + 22, 18, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // White & Blue Ceramic Planter Pot
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.fillRect(px - 14, py + 6, 28, 16);
    this.ctx.fillStyle = '#eff6ff';
    this.ctx.fillRect(px - 12, py + 8, 24, 12);
    this.ctx.fillStyle = '#3b82f6';
    this.ctx.fillRect(px - 16, py + 4, 32, 4); // rim

    // Arching Green-Brown Forsythia Stems
    this.ctx.strokeStyle = '#3f6212';
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    this.ctx.moveTo(px, py + 4);
    this.ctx.quadraticCurveTo(px - 16, py - 14, px - 22, py - 4);
    this.ctx.moveTo(px, py + 4);
    this.ctx.quadraticCurveTo(px + 16, py - 14, px + 22, py - 4);
    this.ctx.moveTo(px, py + 4);
    this.ctx.quadraticCurveTo(px - 6, py - 24, px - 12, py - 20);
    this.ctx.moveTo(px, py + 4);
    this.ctx.quadraticCurveTo(px + 6, py - 24, px + 12, py - 20);
    this.ctx.stroke();

    // Lush Green Spring Leaves Base
    const leafSpots = [
      { x: px - 6, y: py - 6, r: 7 },
      { x: px + 6, y: py - 6, r: 7 },
      { x: px, y: py - 12, r: 8 }
    ];
    leafSpots.forEach(ls => {
      this.ctx.fillStyle = '#15803d';
      this.ctx.beginPath();
      this.ctx.arc(ls.x, ls.y, ls.r, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Bright Golden-Yellow 4-Petal Forsythia Blossoms (개나리 꽃송이)
    const blossoms = [
      { x: px - 18, y: py - 6 }, { x: px - 12, y: py - 11 }, { x: px - 8, y: py - 18 },
      { x: px - 3, y: py - 14 }, { x: px, y: py - 21 }, { x: px + 4, y: py - 15 },
      { x: px + 9, y: py - 18 }, { x: px + 13, y: py - 11 }, { x: px + 18, y: py - 6 },
      { x: px - 7, y: py - 5 }, { x: px + 7, y: py - 5 }, { x: px, y: py - 8 }
    ];
    blossoms.forEach(b => {
      this.ctx.fillStyle = '#facc15';
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.fillStyle = '#fef08a';
      this.ctx.fillRect(b.x - 1.5, b.y - 1.5, 3, 3);
      this.ctx.fillStyle = '#ca8a04';
      this.ctx.fillRect(b.x - 0.5, b.y - 0.5, 1.5, 1.5);
    });

    // Label
    const forsythiaLv = (this.player && this.player.level) || 1;
    const forsythiaLocked = !(this.player && this.player.isTeacher) && forsythiaLv < 5;
    this.drawSharpLabel(px, py + 36, forsythiaLocked ? '🔒 🌼 개나리 (Lv.5+)' : '🌼 개나리', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: forsythiaLocked ? '#94a3b8' : '#facc15',
      textColor: forsythiaLocked ? '#cbd5e1' : '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });
  }

  // 13. High-Res Staircase with Anti-Slip Edge & Rails
  drawHighResStairs(st, isUp = false) {
    const px = st.x * 32;
    const py = st.y * 32;

    // Stair Steps (4 Treads)
    for (let s = 0; s < 4; s++) {
      const sy = py + s * 8;
      this.ctx.fillStyle = '#475569';
      this.ctx.fillRect(px, sy, 32, 6);
      // High-visibility yellow safety edge
      this.ctx.fillStyle = '#eab308';
      this.ctx.fillRect(px, sy, 32, 2);
      // Step riser shadow
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(px, sy + 6, 32, 2);
    }

    // Stainless Steel Handrail on side
    this.ctx.fillStyle = '#cbd5e1';
    this.ctx.fillRect(px + 1, py, 2, 32);
    this.ctx.fillRect(px + 29, py, 2, 32);

    this.drawSharpLabel(px + 16, py + 16, isUp ? '▲ 올라감' : '▼ 내려감', {
      bgColor: isUp ? '#1d4ed8' : '#b91c1c',
      borderColor: '#fef08a',
      textColor: '#ffffff',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });
  }

  isStudentClearedGolem() {
    const app = window.MainApp || window.app;
    if (app && app.playerData) {
      if (app.playerData.isTeacher) return true;
      if (app.playerData.hasClearedFirstBoss) return true;
      const sId = app.playerData.studentId || '';
      if (sId && typeof localStorage !== 'undefined' && localStorage.getItem('soongsil_first_boss_cleared_' + sId) === 'true') {
        app.playerData.hasClearedFirstBoss = true;
        return true;
      }
    }
    return false;
  }

  isElevatorPassEquipped() {
    const app = window.MainApp || window.app;
    if (!app || !app.playerData) return false;
    if (app.playerData.isTeacher) return true;
    if (typeof app.isElevatorPassEquipped === 'function') {
      return app.isElevatorPassEquipped();
    }
    if (typeof app.hasItem === 'function' && app.hasItem('equip_elevator_pass')) {
      return true;
    }
    if (Array.isArray(app.playerData.inventory) && app.playerData.inventory.some(i => i && i.item === 'equip_elevator_pass' && (i.count || 0) > 0)) {
      return true;
    }
    if (app.playerData.equipment) {
      return Object.values(app.playerData.equipment).some(eq => eq && eq.item === 'equip_elevator_pass');
    }
    return false;
  }

  getElevatorStatus() {
    const app = window.MainApp || window.app;
    const isTeacher = app && app.playerData && app.playerData.isTeacher;
    if (isTeacher) {
      return {
        state: 'ready',
        name: '중앙 엘리베이터 (가동 중)',
        prompt: '엘리베이터 층 선택 (교사 무료)',
        ledText: '[ 7F 가동 ]',
        ledColor: '#38bdf8'
      };
    }

    const hasCleared = this.isStudentClearedGolem();
    if (!hasCleared) {
      return {
        state: 'maintenance',
        name: '중앙 엘리베이터 (점검 중)',
        prompt: '점검 중',
        ledText: '[ 7F 점검 ]',
        ledColor: '#ef4444'
      };
    }

    // 골렘 토벌 완료 상태: 작동권 장착 여부 확인
    const isEquipped = this.isElevatorPassEquipped();
    if (isEquipped) {
      return {
        state: 'ready',
        name: '중앙 엘리베이터 (가동 중)',
        prompt: '엘리베이터 층 선택 (15G)',
        ledText: '[ 7F 가동 ]',
        ledColor: '#10b981'
      };
    } else {
      return {
        state: 'need_pass',
        name: '중앙 엘리베이터 (작동권 필요)',
        prompt: '작동권 소지 필요',
        ledText: '[ 키 필요 ]',
        ledColor: '#f59e0b'
      };
    }
  }

  isElevatorUnderMaintenance() {
    return this.getElevatorStatus().state === 'maintenance';
  }

  // 14. High-Res Stainless Steel Elevator with Floor LED Indicator
  drawHighResElevator(el, currentFloor = 7) {
    const px = el.x * 32 - 4;
    const py = el.y * 32 - 12;
    const w = 40;
    const h = 44;

    const isHallway = (currentFloor === 7);
    const status = (currentFloor === 6) ? {
      state: 'ready',
      ledText: '[ 6F ]',
      ledColor: '#c084fc',
      name: '중앙 엘리베이터 (6층)',
      prompt: '엘리베이터 층 선택'
    } : (currentFloor === 5) ? {
      state: 'ready',
      ledText: '[ 5F ]',
      ledColor: '#38bdf8',
      name: '중앙 엘리베이터 (5층)',
      prompt: '엘리베이터 층 선택'
    } : (currentFloor === 4) ? {
      state: 'ready',
      ledText: '[ 4F ]',
      ledColor: '#fbbf24',
      name: '중앙 엘리베이터 (4층)',
      prompt: '엘리베이터 층 선택'
    } : (currentFloor === 3) ? {
      state: 'ready',
      ledText: '[ 3F ]',
      ledColor: '#34d399',
      name: '중앙 엘리베이터 (3층)',
      prompt: '엘리베이터 층 선택'
    } : (isHallway ? this.getElevatorStatus() : {
      state: 'ready',
      ledText: '[ 1F ▲ ]',
      ledColor: '#10b981',
      name: '중앙 엘리베이터',
      prompt: '엘리베이터 층 선택'
    });

    // Floor shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.fillRect(px, py + h, w, 4);

    // Outer Stainless Steel Frame (If ready, nice subtle blue-steel tint)
    this.ctx.fillStyle = status.state === 'ready' ? '#334155' : (status.state === 'need_pass' ? '#3e3a2f' : '#475569');
    this.ctx.fillRect(px, py, w, h);
    this.ctx.fillStyle = status.state === 'ready' ? '#94a3b8' : (status.state === 'need_pass' ? '#a39e82' : '#94a3b8');
    this.ctx.fillRect(px + 2, py + 2, w - 4, h - 2);

    // Digital Floor Indicator Panel (Black glass with LED)
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(px + 8, py + 4, w - 16, 10);
    this.ctx.fillStyle = status.ledColor;
    this.ctx.font = 'bold 9px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(status.ledText, px + w / 2, py + 12);

    // Double Sliding Doors (Brushed Stainless Steel)
    this.ctx.fillStyle = '#cbd5e1';
    this.ctx.fillRect(px + 4, py + 16, (w - 8) / 2 - 1, h - 18);
    this.ctx.fillRect(px + w / 2 + 1, py + 16, (w - 8) / 2 - 1, h - 18);

    // Center Vertical Seam Line
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + w / 2 - 0.5, py + 16, 1, h - 18);

    // Vertical Door Texture Grooves
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.fillRect(px + 7, py + 18, 2, h - 22);
    this.ctx.fillRect(px + w - 9, py + 18, 2, h - 22);

    // Call Button Plate on Right
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + w + 2, py + 18, 7, 16);
    // Upper Indicator Lamp (Red if maintenance, Amber if need_pass, Green/Cyan if ready)
    this.ctx.fillStyle = status.state === 'maintenance' ? '#ef4444' : (status.state === 'need_pass' ? '#f59e0b' : '#10b981');
    this.ctx.fillRect(px + w + 3, py + 20, 5, 4);
    // Lower Call Button
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(px + w + 3, py + 26, 5, 6);

    // Ready Aura Light (가동 중일 때 문 위 은은한 에메랄드/청록 네온 바)
    if (status.state === 'ready') {
      this.ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
      this.ctx.fillRect(px + 6, py + 14, w - 12, 2);
    } else if (status.state === 'need_pass') {
      this.ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
      this.ctx.fillRect(px + 6, py + 14, w - 12, 2);
    }

    // Label placed at TOP (py - 12)
    if (status.state === 'maintenance') {
      this.drawSharpLabel(px + w / 2, py - 12, '🛗 엘리베이터 (점검 중)', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#ef4444',
        textColor: '#fca5a5',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    } else if (status.state === 'need_pass') {
      this.drawSharpLabel(px + w / 2, py - 12, '🛗 중앙 엘리베이터 (작동권 필요)', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    } else {
      this.drawSharpLabel(px + w / 2, py - 12, isHallway ? '🛗 중앙 엘리베이터 (가동 중)' : '🛗 중앙 엘리베이터', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#10b981',
        textColor: '#ffffff',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }
  }

  // ========================================================
  // SCENE RENDERING: HALLWAY (복도)
  // ========================================================
  renderHallway() {
    if (this.player.floor === 2) {
      this.renderLibraryFloor2();
      return;
    }
    const fData = WORLD_DATA.floors[this.player.floor];
    const mapW = this.getMapWidth();
    const mapH = this.getMapHeight();

    // 1. Base Flooring & Walls (뷰포트 컬링 적용)
    const minTx = Math.max(0, Math.floor(this.camera.x / 32) - 1);
    const maxTx = Math.min(mapW, Math.ceil((this.camera.x + this.width) / 32) + 2);
    const minTy = Math.max(0, Math.floor(this.camera.y / 32) - 1);
    const maxTy = Math.min(mapH, Math.ceil((this.camera.y + this.height) / 32) + 2);
    for (let tx = minTx; tx < maxTx; tx++) {
      for (let ty = minTy; ty < maxTy; ty++) {
        if (ty <= 3 || tx === 0 || tx === mapW - 1 || ty === mapH - 1) {
          this.drawHighResWall(tx, ty, false);
        } else {
          this.drawHighResHallwayTile(tx, ty);
        }
      }
    }

    // 2. Sunny Windows along Top Wall (between classroom doors & across expanded corridor)
    const windowCols = [3, 4, 6, 12, 14, 16, 24, 27, 33, 36, 42, 45, 50, 52];
    windowCols.forEach(col => {
      // Don't draw window if there is a classroom door or elevator at this position
      const hasDoor = fData && fData.rooms && fData.rooms.some(r => Math.abs(r.doorX - col) <= 2);
      const hasElevator = fData && fData.elevator && Math.abs(fData.elevator.x - col) <= 2;
      if (!hasDoor && !hasElevator && col > 0 && col < mapW - 1) {
        this.drawHighResWindow(col, 1);
      }
    });

    // 3. Classroom Sliding Doors with Room Plaques & Hallway School Motto Frame
    if (fData && fData.rooms) {
      for (const r of fData.rooms) {
        this.drawHighResDoor(r);
      }
    }

    // Official School Motto Banner mounted in Center Hallway
    if (this.player.floor !== 3) {
      this.drawSharpLabel(15 * 32 + 16, 26, '🏫 교훈: 참과 사랑에 사는 사명인', {
        bgColor: '#1e1b4b',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 12.5,
        paddingX: 14,
        height: 22
      });
    }

    // 4. Staircases & Elevator
    if (fData && fData.stairsDown) {
      this.drawHighResStairs(fData.stairsDown, false);
    }
    if (fData && fData.stairsUp) {
      this.drawHighResStairs(fData.stairsUp, true);
    }
    if (fData && fData.elevator) {
      this.drawHighResElevator(fData.elevator, this.player.floor);
    }

    // 5. Interactive Props (게시판, 제작대, 은행목)
    if (fData && fData.interactive) {
      for (const obj of fData.interactive) {
        if (obj.type === 'board') {
          const bx = obj.x * 32 - 12;
          const by = obj.y * 32 - 14;
          // Notice Board with Green Felt & Brass Frame
          this.ctx.fillStyle = '#b45309';
          this.ctx.fillRect(bx - 3, by - 3, 58, 34);
          this.ctx.fillStyle = '#065f46';
          this.ctx.fillRect(bx, by, 52, 28);
          // Pinned Paper Memos
          this.ctx.fillStyle = '#fef08a';
          this.ctx.fillRect(bx + 4, by + 4, 18, 18);
          this.ctx.fillStyle = '#ef4444';
          this.ctx.fillRect(bx + 11, by + 5, 3, 3); // red pin
          this.ctx.fillStyle = '#e0f2fe';
          this.ctx.fillRect(bx + 26, by + 4, 20, 18);
          this.ctx.fillStyle = '#3b82f6';
          this.ctx.fillRect(bx + 34, by + 5, 3, 3); // blue pin

          this.drawSharpLabel(bx + 26, by + 42, '📝 퀴즈 게시판', {
            bgColor: 'rgba(15, 23, 42, 0.94)',
            borderColor: '#34d399',
            textColor: '#ffffff',
            fontSize: 12,
            paddingX: 10,
            height: 21
          });
        } else if (obj.type === 'leaderboard') {
          this.drawHighResLeaderboard(obj);
        } else if (obj.type === 'craft') {
          this.drawHighResCraftTable(obj);
        } else if (obj.type === 'ginkgo') {
          this.drawHighResGinkgoPot(obj);
        } else if (obj.type === 'forsythia') {
          this.drawHighResForsythiaPot(obj);
        } else if (obj.type === 'water_purifier') {
          this.drawHighResWaterPurifier(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'mirror') {
          this.drawHighResMirror(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'club_board') {
          this.drawHighResClubBoard(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'plant_zone') {
          this.drawHighResHallwayPlant(obj.x * 32, obj.y * 32, obj.subType || 'monstera', this.getPlantStage(), this.plantWaterCount);
        } else if (obj.type === 'portal_secret_bloom') {
          if (this.getPlantStage() >= 3) {
            this.drawSecretBloomPortal(obj.x * 32, obj.y * 32);
          }
        } else if (obj.type === 'dev_note' || obj.type === 'dev_note_2' || obj.type === 'dev_note_4') {
          this.drawHighResDevNote(obj.x * 32, obj.y * 32, obj.name || (obj.type === 'dev_note_4' ? '📜 떨어진 개발자노트 (제6편)' : (obj.type === 'dev_note_2' ? '📜 떨어진 개발자노트 (제2편)' : '📜 떨어진 개발자노트 (제1편)')));
        } else if (obj.type === 'dibut_repair_box' || obj.type === 'diba_repair_box') {
          this.drawHighResDibutCabinet(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'recycle_bin') {
          this.drawHighResRecycleBin(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'mystery_menu_clue3') {
          if (window.MainApp && typeof window.MainApp.isMysteryMenuClueActive === 'function' && window.MainApp.isMysteryMenuClueActive(3)) {
            this.drawMysteryClueSpot(obj.x * 32, obj.y * 32, '📜', '🔎 단서 3: 메뉴표 귀퉁이');
          }
        }
      }
    }
  }

  // ========================================================
  // SCENE RENDERING: CLASSROOM (1반 노가다 채집장 / 2반 보스 레이드장)
  // ========================================================
  renderClassroom() {
    const cr = this.getCurrentClassroomData();
    const isBossRoom = (this.player.room === 'room_702');

    // 1. Polished Wood Plank Flooring & Interior Walls (Viewport Culled)
    const curW = this.getMapWidth();
    const curH = this.getMapHeight();
    const minTx = Math.max(0, Math.floor(this.camera.x / 32) - 1);
    const maxTx = Math.min(curW - 1, Math.ceil((this.camera.x + this.width) / 32) + 1);
    const minTy = Math.max(0, Math.floor(this.camera.y / 32) - 1);
    const maxTy = Math.min(curH - 1, Math.ceil((this.camera.y + this.height) / 32) + 1);
    if (this.player.room !== 'room_gym_2f') {
      for (let tx = minTx; tx <= maxTx; tx++) {
        for (let ty = minTy; ty <= maxTy; ty++) {
          if (ty <= 2 || tx === 0 || tx === curW - 1 || ty >= curH - 2) {
            this.drawHighResWall(tx, ty, true);
          } else if (this.player.room === 'room_health') {
            this.drawHealthRoomFloorTile(tx, ty);
          } else if (this.player.room === 'room_wee') {
            this.drawWeeRoomFloorTile(tx, ty);
          } else if (this.player.room === 'room_staff_office') {
            this.drawStaffOfficeFloorTile(tx, ty);
          } else if (this.player.room === 'room_history') {
            this.drawHighResMarbleFloor(tx, ty);
          } else if (this.player.room === 'room_705') {
            this.drawHighResAlchemyFloor(tx, ty);
          } else if (this.player.room === 'room_706') {
            this.drawCostumeBoutiqueFloor(tx, ty);
          } else if (this.player.room === 'room_cafeteria') {
            this.drawCafeteriaFloorTile(tx, ty);
          } else if (this.player.room === 'room_gym') {
            this.drawGymFloorTile(tx, ty);
          } else if (this.player.room === 'room_career') {
            this.drawCareerRoomFloorTile(tx, ty);
          } else {
            this.drawHighResWoodPlankFloor(tx, ty);
          }
        }
      }
    }

    // 2. High-Res Classroom Blackboard & School Motto
    const isCareerRoom = (this.player.room === 'room_career');
    const isStaffOffice = (this.player.room === 'room_staff_office');
    const isHistoryRoom = (this.player.room === 'room_history');
    const isSecretHistory = (this.player.room === 'room_secret_history' || this.player.room === 'room_secret_bloom');
    const isHealthRoom = (this.player.room === 'room_health');
    const isWeeRoom = (this.player.room === 'room_wee');
    const isCafeteria = (this.player.room === 'room_cafeteria');
    const isGymRoom = (this.player.room === 'room_gym' || this.player.room === 'room_gym_2f');
    const isCostumeRoom = (this.player.room === 'room_706');
    const centerTileX = isStaffOffice ? 45 : (isCareerRoom ? 30 : ((isHealthRoom || isWeeRoom) ? 10 : 15));
    if (!isStaffOffice && !isCareerRoom && !isHistoryRoom && !isSecretHistory && !isCafeteria && !isGymRoom && !isCostumeRoom) {
      this.drawHighResBlackboard(cr, centerTileX);
      this.drawHighResWallClock(centerTileX * 32, 16);
    }

    // 4. Back Wall Student Lockers (Row of Lockers along Back Wall)
    if (isStaffOffice) {
      // 교무실: 학생용 사물함 대신 파티션 및 회의실 전용 인테리어 적용
    } else if (isCareerRoom) {
      this.drawHighResLockers(4, 17, 6);
      this.drawHighResLockers(50, 17, 6);
    } else if (this.player.room === 'room_history' || this.player.room === 'room_705' || this.player.room === 'room_706' || this.player.room === 'room_secret_history' || this.player.room === 'room_secret_bloom' || this.player.room === 'room_health' || this.player.room === 'room_wee' || this.player.room === 'room_cafeteria' || this.player.room === 'room_gym' || this.player.room === 'room_gym_2f') {
      // Museum, Alchemy Lab, Health Room, Wee Class, and Cafeteria have custom atmospheric layouts without standard school lockers
    } else {
      this.drawHighResLockers(3, 17, 5);
      this.drawHighResLockers(22, 17, 5);
    }

    if (isBossRoom) {
      // === 1학년 2반: 가죽 골렘 1:1 솔로 상시 레이드 전용 구역 ===
      // Red Raid Carpet Runner from Door to Boss
      this.ctx.fillStyle = 'rgba(153, 27, 27, 0.45)';
      this.ctx.fillRect(13 * 32, 6 * 32, 4 * 32, 11 * 32);
      this.ctx.strokeStyle = '#f59e0b';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(13 * 32, 6 * 32, 4 * 32, 11 * 32);

      if (cr.boss) {
        // 1학년 2반은 외부 레이드와 완전히 분리된 1:1 가죽 골렘 상시 토벌 고정
        const effectiveBoss = {
          ...cr.boss,
          id: 'boss_leather_golem',
          name: '🪵 가죽 골렘',
          maxHp: 2000,
          currentHp: 2000,
          atk: 30,
          def: 14
        };
        this.drawHighResBossGolem(effectiveBoss);
      }
      // 1학년 2반 상호작용 오브젝트 (요션유의 알고리즘 USB 등)
      if (cr.interactive) {
        for (const obj of cr.interactive) {
          if (obj.type === 'quest_yosunyu_usb') {
            this.drawStaffOfficeUsb(obj.x * 32, obj.y * 32);
          }
        }
      }
    } else if (this.player.room === 'room_703') {
      // === 1학년 3반: 영어 타자 컴퓨터실 (산성비 단어 방어 기지) ===
      this.renderAcidRainComputerLab(cr);
    } else if (this.player.room === 'room_704') {
      // === 1학년 4반: 드럼 치는 도덕쌤의 락스피릿 교실 ===
      this.renderDrumMoralClassroom(cr);
    } else if (this.player.room === 'room_705') {
      // === 1학년 5반: 졍경슉 선생님의 신비한 연금과학 연구실 ===
      this.renderAlchemyLabClassroom(cr);
    } else if (this.player.room === 'room_706') {
      // === 1학년 6반: Lv.15 개방 숭실 골드 코스튬 상점 ===
      this.renderCostumeBoutiqueClassroom(cr);
    } else if (this.player.room === 'room_career') {
      // === 5층 대형 진로실: 진로 방탈출 6대 단서 & 직업 패시브 아카데미 ===
      this.renderCareerEscapeRoom(cr);
    } else if (this.player.room === 'room_history') {
      this.renderHistoryMuseum(cr);
    } else if (this.player.room === 'room_secret_history') {
      this.renderSecretHistoryRoom(cr);
    } else if (this.player.room === 'room_secret_bloom') {
      this.renderSecretBloomRoom(cr);
    } else if (this.player.room === 'room_health') {
      this.renderHealthRoom(cr);
    } else if (this.player.room === 'room_wee') {
      this.renderWeeClassRoom(cr);
    } else if (this.player.room === 'room_staff_office') {
      this.renderStaffOffice(cr);
    } else if (this.player.room === 'room_cafeteria') {
      this.renderCafeteria(cr);
      this.renderCafeteriaMonsters();
    } else if (this.player.room === 'room_gym') {
      this.renderGymInterior(cr);
      this.renderGymMonsters();
    } else if (this.player.room === 'room_gym_2f') {
      if (window.GymPvpArena && typeof window.GymPvpArena.renderGym2fInterior === 'function') {
        window.GymPvpArena.renderGym2fInterior(this);
      }
    } else if (this.player.floor === 5) {
      // 5층 잠긴 교실들: 깨끗한 빈 공간 연출
    } else {
      // === 1학년 1반: 시즌1 기초 재료 노가다 채집장 연출 ===
      if (cr.teacherDesk) {
        this.drawHighResTeacherDesk(cr);
      }
      for (const d of (cr.desks || [])) {
        this.drawHighResStudentDesk(d);
      }
      if (cr.gatherSpots) {
        for (const spot of cr.gatherSpots) {
          if (spot.type === 'gather_wood') {
            this.drawHighResWoodPile(spot);
          } else if (spot.type === 'gather_herb') {
            this.drawHighResHerbPlanter(spot);
          } else if (spot.type === 'gather_forsythia') {
            this.drawHighResForsythiaPot(spot);
          } else if (spot.type === 'gather_ginkgo') {
            this.drawHighResGinkgoPot(spot);
          }
        }
      }
    }

    // 8-C. Classroom NPCs (e.g. 1학년 3반 오예슉 선생님, 1학년 5반 졍경슉 선생님; 1학년 6반 스타일리스트는 전용 렌더러 사용)
    if (this.player.room !== 'room_706' && cr.npcs && cr.npcs.length > 0) {
      for (const npc of cr.npcs) {
        const px = npc.x * 32;
        const py = npc.y * 32;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(px + 16, py + 26, 12, 6, 0, 0, Math.PI * 2);
        this.ctx.fill();

        const isKyungsook = (npc.id === 'npc_teacher_kyungsook' || (npc.name && (npc.name.includes('졍경슉') || npc.name.includes('정경숙'))));
        const isOyesook = (npc.id === 'npc_teacher_computer' || (npc.name && (npc.name.includes('오예슉') || npc.name.includes('오예숙'))));
        const isTeacherNpc = (npc.avatar === 'teacher' || npc.avatar === 'teacher_joshua' || npc.name.includes('선생님'));

        if (isKyungsook) {
          this.ctx.fillStyle = '#581c87';
          this.ctx.beginPath();
          this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.fillRect(px + 8, py + 18, 16, 14);

          // 연금술사 졍경슉 선생님 전용 신비한 룬 장식 펜던트
          this.ctx.fillStyle = '#f59e0b';
          this.ctx.fillRect(px + 14, py + 22, 4, 4);
        } else if (isOyesook) {
          // 🧵 가정 오예슉 선생님 전용 코랄 로즈 & 에이프런 스프라이트
          this.ctx.fillStyle = '#be123c';
          this.ctx.beginPath();
          this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.fillRect(px + 8, py + 18, 16, 14);

          // 화사한 아이보리 에이프런 & 로즈 단추
          this.ctx.fillStyle = '#fff1f2';
          this.ctx.fillRect(px + 11, py + 20, 10, 10);
          this.ctx.fillStyle = '#f43f5e';
          this.ctx.fillRect(px + 15, py + 23, 2, 2);
        } else {
          // 교사 NPC (조슈아, 옥촣한, 김진믜 등) 및 일반 학생 NPC
          this.ctx.fillStyle = npc.shirtColor || (isTeacherNpc ? '#1e3a8a' : '#047857');
          this.ctx.beginPath();
          this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.fillRect(px + 8, py + 18, 16, 14);
        }

        if (!npc.noNameplate) {
          const labelText = `${isKyungsook ? '⚗️' : (isOyesook ? '👩‍🏫' : (isTeacherNpc ? '👨‍🏫' : (npc.icon || '💬')))} ${npc.name}`;
          this.drawSharpLabel(px + 16, py + 38, labelText, {
            bgColor: isKyungsook ? 'rgba(88, 28, 135, 0.95)' : (isOyesook ? 'rgba(159, 18, 57, 0.95)' : (isTeacherNpc ? 'rgba(30, 58, 138, 0.95)' : 'rgba(6, 78, 59, 0.95)')),
            borderColor: isKyungsook ? '#c084fc' : (isOyesook ? '#fb7185' : (isTeacherNpc ? '#60a5fa' : '#34d399')),
            textColor: '#fef08a',
            fontSize: 12,
            paddingX: 8,
            height: 20
          });
        }

        // 8-C-1. 머리 위 플로팅 퀘스트 상태 마커 (! / ?)
        if (npc.questId) {
          const statusLookupId = ['npc_nurse', 'npc_counselor_wee', 'npc_cafeteria_teacher', 'npc_teacher_pe_grade2'].includes(npc.id)
            ? npc.id
            : (npc.questId || npc.id);
          const qStatus = (window.MainApp && typeof window.MainApp.getTeacherQuestStatus === 'function')
            ? window.MainApp.getTeacherQuestStatus(statusLookupId)
            : 'available';
          if (qStatus && qStatus !== 'done') {
            this.drawFloatingQuestMarker(px + 16, py - 18, qStatus);
          }
        }
      }
    }

    // 9. Classroom Exit Door & Plush Red Carpet
    if (!isStaffOffice) {
      const ex = cr.exitDoor.x * 32;
      const ey = cr.exitDoor.y * 32;

      // Double Sliding Door Archway
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(ex - 48, ey - 4, 128, 6);
      this.ctx.fillStyle = '#78350f';
      this.ctx.fillRect(ex - 48, ey - 4, 128, 2);

      // Plush Red Welcome Exit Carpet
      this.ctx.fillStyle = '#991b1b';
      this.ctx.fillRect(ex - 44, ey + 2, 120, 28);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(ex - 42, ey + 4, 116, 24);
      this.ctx.strokeStyle = '#fef08a';
      this.ctx.lineWidth = 1.5;
      this.ctx.strokeRect(ex - 42, ey + 4, 116, 24);

      let exitText = '🚪 ▼ 복도로 나가기';
      if (this.player.room === 'room_cafeteria' || this.player.room === 'room_history') {
        exitText = '🚪 ▼ 운동장으로 나가기';
      } else if (this.player.room === 'room_gym') {
        exitText = '🚪 ▼ 체육관 광장으로';
      } else if (this.player.room === 'room_gym_2f') {
        exitText = '🪜 1층 체육관으로';
      } else if (this.player.room === 'room_secret_history') {
        exitText = '🚪 ▼ 숭실역사관';
      } else if (this.player.room === 'room_secret_bloom') {
        exitText = '🚪 ▼ 복도로 나가기';
      }
      this.drawSharpLabel(ex + 16, ey + 16, exitText, {
        bgColor: '#7f1d1d',
        borderColor: '#fef08a',
        textColor: '#ffffff',
        fontSize: 12.5,
        paddingX: 12,
        height: 22
      });
    }
  }

  // ========================================================
  // SCENE RENDERING: PLAYGROUND (숭실 야외 운동장: 축구장 2/3, 농구장 1/3)
  // - 복도(60타일)의 2배 규모인 90 x 28 타일 광활한 야외 운동장
  // - 좌측 상단: 중앙 엘리베이터(복도 이동) & 급식실 입구
  // - 좌측/중앙 2/3: 우레탄 트랙, 천연 잔디 축구장, 3D 골대, 코너 플래그
  // - 우측 1/3: 올림픽 블루 우레탄 농구 코트, 아크릴 백보드 골대
  // ========================================================
  renderPlayground() {
    const mapW = this.getMapWidth();
    const mapH = this.getMapHeight();

    // 1. Sandy Clay Ground Foundation (운동장 마사토 흙바닥 베이스)
    this.ctx.fillStyle = '#dfd5c5';
    this.ctx.fillRect(0, 0, mapW * 32, mapH * 32);

    // Fine Playground Gravel Dots (뷰포트 컬링 · 3타일 격자 유지)
    const pgMinTx = Math.max(0, Math.floor(this.camera.x / 32) - 3);
    const pgMaxTx = Math.min(mapW, Math.ceil((this.camera.x + this.width) / 32) + 3);
    const pgMinTy = Math.max(0, Math.floor(this.camera.y / 32) - 3);
    const pgMaxTy = Math.min(mapH, Math.ceil((this.camera.y + this.height) / 32) + 3);
    const gxStart = Math.floor(pgMinTx / 3) * 3;
    const gyStart = Math.floor(pgMinTy / 3) * 3;
    this.ctx.fillStyle = 'rgba(120, 113, 108, 0.2)';
    for (let gx = gxStart; gx < pgMaxTx; gx += 3) {
      for (let gy = gyStart; gy < pgMaxTy; gy += 3) {
        this.ctx.fillRect(gx * 32 + 10, gy * 32 + 8, 2, 2);
        this.ctx.fillRect(gx * 32 + 22, gy * 32 + 20, 1.5, 1.5);
      }
    }

    // 2. School South Building Annex Wall (Top Border: ty <= 2, 뷰포트 컬링)
    if (pgMinTy <= 3) {
      for (let tx = pgMinTx; tx < pgMaxTx; tx++) {
        // Red Brick Facade
        this.ctx.fillStyle = '#991b1b';
        this.ctx.fillRect(tx * 32, 0, 32, 2 * 32);
        this.ctx.fillStyle = '#7f1d1d';
        this.ctx.fillRect(tx * 32, 0, 32, 4); // brick trim
        // Mortar Lines
        this.ctx.fillStyle = '#78350f';
        this.ctx.fillRect(tx * 32, 16, 32, 1);
        this.ctx.fillRect(tx * 32, 32, 32, 1);
        this.ctx.fillRect(tx * 32, 48, 32, 1);
        // Concrete Foundation Base
        this.ctx.fillStyle = '#475569';
        this.ctx.fillRect(tx * 32, 2 * 32, 32, 14);
        this.ctx.fillStyle = '#64748b';
        this.ctx.fillRect(tx * 32, 2 * 32, 32, 3);
      }
    }

    // 3. Central Elevator (Ground Station at right end: x: 80, y: 3)
    const pgEl = (WORLD_DATA.playground && WORLD_DATA.playground.elevator) || { x: 80, y: 3 };
    this.drawHighResElevator(pgEl, 0);

    // 4. Cafeteria Entrance (Right next to elevator: x: 86, y: 3)
    const pgCaf = (WORLD_DATA.playground && WORLD_DATA.playground.cafeteria) || { x: 86, y: 3 };
    this.drawHighResCafeteriaEntrance(pgCaf.x * 32, pgCaf.y * 32);

    // 4-B. 숭실역사관 입구 (풋살장 우측 하단: x: 88.2, y: 52)
    this.drawHighResHistoryEntrance(88.2 * 32, 52 * 32);

    // 4-C. 서쪽 숭실 체육관 & 주차장 진입 게이트 (트랙 서쪽 하단 x: 2, y: 48)
    this.drawHighResGymGate(2 * 32, 48 * 32);

    // 4-B. Store NPC (매점 - 엘리베이터 좌측 넓은 공터: x: 72, y: 4)
    const pgStore = (WORLD_DATA.playground && WORLD_DATA.playground.store) || { x: 72, y: 4 };
    this.drawHighResStoreNPC(pgStore.x * 32, pgStore.y * 32);

    // ========================================================
    // 5. TOP: OUTDOOR SPECTATOR BLEACHERS (야외 스탠드 관람석)
    // 위치: x: 6 ~ 54, y: 5 ~ 15 (관람석과 축구장 위치 맞바꿈 / 야외 체력단련장 삭제)
    // ========================================================
    this.drawHighResBleachers(6 * 32, 5 * 32, 48 * 32, 11 * 32);

    // 5-B. Title Exchange (호칭 교환소 - 관람석 스탠드 중앙: x: 30, y: 15)
    const pgTitle = (WORLD_DATA.playground && WORLD_DATA.playground.titleExchange) || { x: 30, y: 15 };
    this.drawHighResTitleExchange(pgTitle.x * 32, pgTitle.y * 32);

    // 5-C. Secret Lost & Found Box (스탠드 서쪽 구석 비밀 분실물 상자: x: 4, y: 6)
    const pgLostBox = (WORLD_DATA.playground && WORLD_DATA.playground.lostBox) || { x: 4, y: 6 };
    this.drawHighResLostBox(pgLostBox.x * 32, pgLostBox.y * 32);

    // ========================================================
    // 6. BOTTOM: SOCCER FIELD (축구장 & 우레탄 트랙)
    // 위치: x: 4 ~ 58, y: 19 ~ 51 (서쪽 골대 앞 신규 보스 레이드 전장)
    // ========================================================
    const trackX = 4 * 32;
    const trackY = 19 * 32;
    const trackW = 54 * 32;
    const trackH = 32 * 32;

    // Tartan Red Running Track
    this.ctx.fillStyle = '#991b1b';
    this.ctx.beginPath();
    this.ctx.roundRect(trackX, trackY, trackW, trackH, 48);
    this.ctx.fill();

    // White Running Lane Lines (3 lanes)
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    this.ctx.lineWidth = 2;
    for (let lane = 0; lane < 3; lane++) {
      const inset = lane * 18 + 6;
      this.ctx.beginPath();
      this.ctx.roundRect(trackX + inset, trackY + inset, trackW - inset * 2, trackH - inset * 2, 42 - lane * 6);
      this.ctx.stroke();
    }

    // Lush Natural Grass Pitch (잔디 축구장: x: 7 ~ 55, y: 22 ~ 48)
    const pitchX = 7 * 32;
    const pitchY = 22 * 32;
    const pitchW = 48 * 32;
    const pitchH = 26 * 32;

    // Grass Turf Mowing Stripes (4-tile stripes)
    for (let sx = 0; sx < 48; sx += 4) {
      this.ctx.fillStyle = (sx / 4) % 2 === 0 ? '#15803d' : '#16a34a';
      this.ctx.fillRect(pitchX + sx * 32, pitchY, 4 * 32, pitchH);
    }

    // Soccer Field Markings (Crisp Pure White Lines)
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2.5;

    // Touchlines (Outer border)
    this.ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);

    // Halfway Line
    const midX = pitchX + pitchW / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(midX, pitchY);
    this.ctx.lineTo(midX, pitchY + pitchH);
    this.ctx.stroke();

    // Center Circle (Radius: 100px) & Center Spot (중앙선 y = 35 * 32)
    const midY = pitchY + pitchH / 2;
    this.ctx.beginPath();
    this.ctx.arc(midX, midY, 100, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(midX, midY, 5, 0, Math.PI * 2);
    this.ctx.fill();

    // Left Penalty Box (West 18-yard box)
    const penW = 8 * 32;
    const penH = 12 * 32;
    const penY = midY - penH / 2;
    this.ctx.strokeRect(pitchX, penY, penW, penH);

    // Left Goal Area (West 6-yard box)
    const gAreaW = 3.5 * 32;
    const gAreaH = 6 * 32;
    const gAreaY = midY - gAreaH / 2;
    this.ctx.strokeRect(pitchX, gAreaY, gAreaW, gAreaH);

    // Left Penalty Spot & Arc
    const lSpotX = pitchX + 5.5 * 32;
    this.ctx.beginPath();
    this.ctx.arc(lSpotX, midY, 4, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.arc(lSpotX, midY, 50, -0.9, 0.9);
    this.ctx.stroke();

    // West Corner Arcs & Checkered Corner Flags
    const cornerR = 14;
    this.ctx.beginPath(); this.ctx.arc(pitchX, pitchY, cornerR, 0, Math.PI / 2); this.ctx.stroke();
    this.ctx.beginPath(); this.ctx.arc(pitchX, pitchY + pitchH, cornerR, -Math.PI / 2, 0); this.ctx.stroke();

    this.drawCornerFlag(pitchX - 2, pitchY - 2);
    this.drawCornerFlag(pitchX - 2, pitchY + pitchH + 2);

    // High-Res Goalpost (West)
    this.drawHighResGoalPost(pitchX, midY - 60, true);

    // Soccer Field West Label
    this.drawSharpLabel(pitchX + penW, pitchY + 26, '⚽ 천연잔디 축구장', {
      bgColor: 'rgba(21, 128, 61, 0.94)',
      borderColor: '#86efac',
      textColor: '#ffffff',
      fontSize: 12.5,
      paddingX: 12,
      height: 24
    });

    // ========================================================
    // 6-B. RIGHT HALF-COURT: 3v3 BRAWL BALL ARENA (남북방향 x: 31~55, y: 22~48)
    // ========================================================
    if (window.BrawlBall) {
      window.BrawlBall.renderCourt(this.ctx);
      window.BrawlBall.renderEntities(this.ctx);
    }

    // ========================================================
    // 7. NEW BOSS RAID ARENA: 축구장 청동 드래곤 레이드 전장 (x: 18, y: 35)
    // ========================================================
    const pg = WORLD_DATA.playground;
    const rawSoccerBossName = String((window.BOSS_CONFIG && window.BOSS_CONFIG.name) || '');
    const isSoccerRaidActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active && !rawSoccerBossName.includes('골렘'));
    const soccerBossObj = isSoccerRaidActive ? {
      id: 'boss_soccer_raid',
      type: 'boss_raid',
      x: 18,
      y: 35,
      name: rawSoccerBossName || '보스',
      prompt: (() => {
        const cleanBossName = rawSoccerBossName
          .replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '')
          .trim();
        return cleanBossName ? `${cleanBossName} 레이드` : '보스 레이드';
      })()
    } : null;
    if (soccerBossObj) {
      const bx = (soccerBossObj.x || 18) * 32 + 16;
      const by = (soccerBossObj.y || 35) * 32 + 16;
      this.drawSoccerBossArena(bx, by, soccerBossObj);
    } else {
      // 보스 미등장 시 레이드 등장 구역 대기 이펙트 (② 심연 번개 · 하늘 강하 연출)
      const wx = 18 * 32 + 16;
      const wy = 35 * 32 + 16;
      const nowW = Date.now();
      const tW = nowW * 0.001;
      const wPulse = 0.72 + Math.sin(tW * 2.4) * 0.22;
      const wRot = nowW * 0.00055;
      const skyTopY = -210;

      this.ctx.save();
      this.ctx.translate(wx, wy);

      // 1) 상공 보랏빛 차원 균열 글로우
      const riftGrad = this.ctx.createRadialGradient(0, skyTopY, 6, 0, skyTopY, 72);
      riftGrad.addColorStop(0, `rgba(233, 213, 255, ${(0.55 * wPulse).toFixed(3)})`);
      riftGrad.addColorStop(0.45, `rgba(139, 92, 246, ${(0.34 * wPulse).toFixed(3)})`);
      riftGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      this.ctx.fillStyle = riftGrad;
      this.ctx.beginPath();
      this.ctx.ellipse(0, skyTopY, 72, 22, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // 2) 하늘에서 마법진으로 내려오는 보라 빛줄기 (사다리꼴)
      const beamAlpha = 0.20 + Math.sin(tW * 2.8) * 0.07;
      const beamGrad = this.ctx.createLinearGradient(0, skyTopY, 0, 0);
      beamGrad.addColorStop(0, `rgba(167, 139, 250, ${(beamAlpha * 0.15).toFixed(3)})`);
      beamGrad.addColorStop(0.55, `rgba(139, 92, 246, ${beamAlpha.toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(167, 139, 250, ${(beamAlpha + 0.14).toFixed(3)})`);
      this.ctx.fillStyle = beamGrad;
      this.ctx.beginPath();
      this.ctx.moveTo(-36, skyTopY);
      this.ctx.lineTo(36, skyTopY);
      this.ctx.lineTo(68, 0);
      this.ctx.lineTo(-68, 0);
      this.ctx.closePath();
      this.ctx.fill();

      // 중앙 밝은 에너지 코어 줄기
      const coreGrad = this.ctx.createLinearGradient(0, skyTopY, 0, 0);
      coreGrad.addColorStop(0, 'rgba(233, 213, 255, 0)');
      coreGrad.addColorStop(0.5, `rgba(233, 213, 255, ${(0.24 * wPulse).toFixed(3)})`);
      coreGrad.addColorStop(1, `rgba(245, 243, 255, ${(0.42 * wPulse).toFixed(3)})`);
      this.ctx.fillStyle = coreGrad;
      this.ctx.fillRect(-11, skyTopY, 22, -skyTopY);

      // 3) 바닥 맥동 보라 글로우 & 회전 이중 마법진
      const wGrad = this.ctx.createRadialGradient(0, 0, 8, 0, 0, 78);
      wGrad.addColorStop(0, `rgba(167, 139, 250, ${(0.40 * wPulse).toFixed(3)})`);
      wGrad.addColorStop(0.65, `rgba(109, 40, 217, ${(0.18 * wPulse).toFixed(3)})`);
      wGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      this.ctx.fillStyle = wGrad;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 78, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.strokeStyle = `rgba(167, 139, 250, ${(0.68 * wPulse).toFixed(3)})`;
      this.ctx.lineWidth = 2.4;
      this.ctx.setLineDash([10, 6]);
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 64, wRot, wRot + Math.PI * 2);
      this.ctx.stroke();
      this.ctx.setLineDash([]);

      this.ctx.strokeStyle = `rgba(221, 214, 254, ${(0.62 * wPulse).toFixed(3)})`;
      this.ctx.lineWidth = 1.6;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 44, -wRot * 1.4, -wRot * 1.4 + Math.PI * 2);
      this.ctx.stroke();

      // 4) 경량 상승 보라 에너지 입자 (10개, 배열 할당 없음)
      for (let i = 0; i < 10; i++) {
        const phase = (tW * (0.45 + (i % 3) * 0.14) + i * 0.37) % 1;
        const py = -phase * 185;
        const px = Math.sin(tW * 1.8 + i * 1.9) * (16 + (i % 4) * 11);
        const alpha = (1 - phase) * 0.78;
        this.ctx.fillStyle = `rgba(221, 214, 254, ${alpha.toFixed(3)})`;
        this.ctx.beginPath();
        this.ctx.arc(px, py, 1.8 + (i % 2) * 1.0, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // 5) 주기적 심연 번개 강하 + 바닥 섬광 플래시
      const boltTrigger = Math.sin(nowW * 0.0038);
      if (boltTrigger > 0.68) {
        const j = Math.sin(nowW * 0.031) * 14;
        const flashA = Math.min(1, (boltTrigger - 0.68) / 0.32);

        const drawBolt = () => {
          this.ctx.beginPath();
          this.ctx.moveTo(j * 0.8, skyTopY);
          this.ctx.lineTo(-14 + j * 0.4, -148);
          this.ctx.lineTo(13 - j * 0.3, -96);
          this.ctx.lineTo(-10 + j * 0.5, -48);
          this.ctx.lineTo(0, 0);
        };
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = `rgba(167, 139, 250, ${(0.85 * flashA).toFixed(3)})`;
        this.ctx.lineWidth = 6.5;
        drawBolt();
        this.ctx.stroke();

        this.ctx.strokeStyle = `rgba(245, 243, 255, ${(0.96 * flashA).toFixed(3)})`;
        this.ctx.lineWidth = 2.2;
        drawBolt();
        this.ctx.stroke();

        this.ctx.fillStyle = `rgba(245, 243, 255, ${(0.32 * flashA).toFixed(3)})`;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 34 + flashA * 18, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();

      this.drawSharpLabel(wx, wy + 78, '⚡ 보스 레이드 대기 구역', {
        bgColor: 'rgba(24, 16, 48, 0.88)',
        borderColor: 'rgba(167, 139, 250, 0.85)',
        textColor: '#ede9fe',
        fontSize: 10.5,
        paddingX: 10,
        height: 19
      });
    }

    // ========================================================
    // 8. RIGHT TOP: BASKETBALL COURT (우레탄 농구장: x: 61 ~ 87, y: 6 ~ 26)
    // ========================================================
    const bCourtX = 61 * 32;
    const bCourtY = 6 * 32;
    const bCourtW = 26 * 32;
    const bCourtH = 20 * 32;

    // Navy Border Buffer
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.fillRect(bCourtX - 10, bCourtY - 8, bCourtW + 20, bCourtH + 16);

    // Olympic Acrylic Blue Court Surface
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(bCourtX, bCourtY, bCourtW, bCourtH);

    // Basketball Court Markings
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2.5;
    this.ctx.strokeRect(bCourtX, bCourtY, bCourtW, bCourtH);

    // Halfcourt Line & Jump Circle
    const bMidX = bCourtX + bCourtW / 2;
    const bMidY = bCourtY + bCourtH / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(bMidX, bCourtY);
    this.ctx.lineTo(bMidX, bCourtY + bCourtH);
    this.ctx.stroke();

    this.ctx.fillStyle = '#0369a1';
    this.ctx.beginPath();
    this.ctx.arc(bMidX, bMidY, 60, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // Left Key & 3-pt
    const bKeyW = 6.5 * 32;
    const bKeyH = 6 * 32;
    const bKeyY = bMidY - bKeyH / 2;
    this.ctx.fillStyle = '#ea580c';
    this.ctx.fillRect(bCourtX, bKeyY, bKeyW, bKeyH);
    this.ctx.strokeRect(bCourtX, bKeyY, bKeyW, bKeyH);
    this.ctx.beginPath();
    this.ctx.arc(bCourtX + bKeyW, bMidY, bKeyH / 2, -Math.PI / 2, Math.PI / 2);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(bCourtX + 32, bMidY, 150, -1.0, 1.0);
    this.ctx.stroke();

    // Right Key & 3-pt
    this.ctx.fillStyle = '#ea580c';
    this.ctx.fillRect(bCourtX + bCourtW - bKeyW, bKeyY, bKeyW, bKeyH);
    this.ctx.strokeRect(bCourtX + bCourtW - bKeyW, bKeyY, bKeyW, bKeyH);
    this.ctx.beginPath();
    this.ctx.arc(bCourtX + bCourtW - bKeyW, bMidY, bKeyH / 2, Math.PI / 2, Math.PI * 1.5);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(bCourtX + bCourtW - 32, bMidY, 150, Math.PI - 1.0, Math.PI + 1.0);
    this.ctx.stroke();

    // Basketball Hoops
    this.drawHighResBasketballHoop(bCourtX + 28, bMidY, true);
    this.drawHighResBasketballHoop(bCourtX + bCourtW - 28, bMidY, false);

    // Basketball Court Center Label
    this.drawSharpLabel(bMidX, bMidY + 44, '🏀 야외 농구장', {
      bgColor: 'rgba(2, 132, 199, 0.94)',
      borderColor: '#7dd3fc',
      textColor: '#ffffff',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });

    // ========================================================
    // 9. RIGHT BOTTOM: FUTSAL COURT (신규 인조잔디 풋살장: x: 61 ~ 87, y: 30 ~ 50)
    // ========================================================
    this.drawHighResFutsalCourt(61 * 32, 30 * 32, 26 * 32, 20 * 32);

    // ========================================================
    // 10. Sidelines, Benches, Water Fountain, and Perimeter Fences
    // ========================================================
    this.drawHighResBench(26 * 32, 16 * 32 + 6);
    this.drawHighResBench(34 * 32, 16 * 32 + 6);
    this.drawHighResBench(70 * 32, 5 * 32 + 6);
    this.drawHighResBench(76 * 32, 5 * 32 + 6);
    this.drawHighResBench(70 * 32, 28 * 32 + 6);
    this.drawHighResBench(76 * 32, 28 * 32 + 6);

    // 10-B. Kim Mi-jin Art Quest Sketchbook (운동장 벤치 왼쪽편: x: 24, y: 16)
    const pgSketchbook = (WORLD_DATA.playground && WORLD_DATA.playground.sketchbook) || { x: 20, y: 7 };
    this.drawStaffOfficeArtSketchbook(pgSketchbook.x * 32, pgSketchbook.y * 32);

    // 10-C. Library Missing Book (운동장 관람석 스탠드: x: 23, y: 7)
    if (WORLD_DATA.playground && WORLD_DATA.playground.libraryBook) {
      if (!window.MainApp || typeof window.MainApp.isQuestLibBookPgCollected !== 'function' || !window.MainApp.isQuestLibBookPgCollected()) {
        const pgBook = WORLD_DATA.playground.libraryBook;
        this.drawQuestLibraryBook(pgBook.x * 32, pgBook.y * 32, 'blue');
      }
    }

    // 10-C2. Mystery Quest A Clue 2 (운동장 매점 앞 목격자 음성 메모)
    if (WORLD_DATA.playground && WORLD_DATA.playground.mysteryMenuClue2) {
      if (window.MainApp && typeof window.MainApp.isMysteryMenuClueActive === 'function' && window.MainApp.isMysteryMenuClueActive(2)) {
        const mc = WORLD_DATA.playground.mysteryMenuClue2;
        this.drawMysteryClueSpot(mc.x * 32, mc.y * 32, '🎧', '🔎 단서 2: 음성 증언');
      }
    }

    // 10-C3. Mystery Quest B Clue 3 (운동장 타임캡슐 앞 편지 마지막 조각)
    if (WORLD_DATA.playground && WORLD_DATA.playground.mysteryLetterClue3) {
      if (window.MainApp && typeof window.MainApp.isMysteryLetterClueActive === 'function' && window.MainApp.isMysteryLetterClueActive(3)) {
        const lc = WORLD_DATA.playground.mysteryLetterClue3;
        this.drawMysteryClueSpot(lc.x * 32, lc.y * 32, '✉️', '🔎 단서 3: 편지 조각');
      }
    }

    // 10-C4. Rain Weather Shiny Puddles (소나기 날씨 랜덤 2곳 보물 웅덩이)
    if (window.CampusWeather && typeof window.CampusWeather.getActiveUnclaimedPuddles === 'function') {
      const activePuddles = window.CampusWeather.getActiveUnclaimedPuddles();
      for (const puddle of activePuddles) {
        this.drawWeatherPuddle(puddle.x * 32, puddle.y * 32);
      }
    }

    // 10-D. 2004 Secret Time Capsule (스탠드 틈새: x: 27, y: 7)
    if (WORLD_DATA.playground && WORLD_DATA.playground.timeCapsule) {
      const tc = WORLD_DATA.playground.timeCapsule;
      this.drawHighResTimeCapsule(tc.x * 32 + 16, tc.y * 32 + 16);
    }

    // 10-E. 4 Sequential Playground Relay Clue Notes (8,14 -> 6,52 -> 84,7 -> 62,52)
    for (let i = 1; i <= 4; i++) {
      const isClueUnlocked = (!window.MainApp || typeof window.MainApp.isCapsuleClueUnlocked !== 'function' || window.MainApp.isCapsuleClueUnlocked(i));
      if (!isClueUnlocked) continue;
      const clue = WORLD_DATA.playground && WORLD_DATA.playground['capsuleClue' + i];
      if (clue) {
        this.drawHighResCapsuleNote(clue.x * 32 + 16, clue.y * 32 + 16, i, clue.name);
      }
    }

    // Drinking Fountain between fields (x: 59, y: 5)
    this.drawHighResDrinkingFountain(59 * 32 + 16, 5 * 32 + 10);

    // Perimeter Fence along Bottom Edge (ty === 53)
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 53 * 32 + 16);
    this.ctx.lineTo(mapW * 32, 53 * 32 + 16);
    this.ctx.stroke();

    for (let fx = 0; fx < mapW * 32; fx += 64) {
      this.ctx.fillStyle = '#64748b';
      this.ctx.fillRect(fx, 53 * 32, 4, 28);
    }

    // 11. Render Playground Field Monsters (Basketball & Futsal)
    this.renderBasketballMonsters();
    this.renderFutsalMonsters();
  }

  // Roaming & Respawn Logic for Basketball Monsters
  updateBasketballMonsters() {
    if (!this.player || this.player.room !== 'playground') return;
    const pg = WORLD_DATA.playground;
    if (!pg || !pg.basketballMonsters) return;

    const now = Date.now();
    for (const mob of pg.basketballMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          if (mob.fixed) {
            mob.x = 63;
            mob.y = 16;
          } else {
            mob.x = Math.round(65 + Math.random() * 19);
            mob.y = Math.round(8 + Math.random() * 16);
            mob.targetX = mob.x;
            mob.targetY = mob.y;
          }
        }
        continue;
      }

      // If mob is currently in active battle, do not roam
      if (mob.inBattle) continue;

      // Rim Guardian stands firmly by the left basket hoop
      if (mob.fixed) {
        mob.x = 63;
        mob.y = 16;
        continue;
      }

      // Roaming monsters wander inside the court (x: 65 ~ 84, y: 8 ~ 24)
      if (mob.roam) {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 1000 + Math.random() * 2000;
        }

        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.1) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            // Pick a new target within court
            mob.targetX = Math.round((65 + Math.random() * 19) * 10) / 10;
            mob.targetY = Math.round((8 + Math.random() * 16) * 10) / 10;
            mob.nextMoveTime = now + 2500 + Math.random() * 3500;
          }
        } else {
          // Smooth walking movement (~0.014 tiles/frame)
          const step = 0.014;
          mob.x += (dx / dist) * Math.min(dist, step);
          mob.y += (dy / dist) * Math.min(dist, step);
        }
      }
    }
  }

  // 8. Basketball Monsters Rendering
  renderBasketballMonsters() {
    const pg = WORLD_DATA.playground;
    if (!pg || !pg.basketballMonsters) return;

    const now = Date.now();
    for (const mob of pg.basketballMonsters) {
      if (mob.defeated) continue;

      // Floating / bouncing anim
      const floatY = Math.sin((now + mob.x * 200) / 200) * 3;
      const px = mob.x * 32;
      const py = mob.y * 32 + floatY;

      // Drop shadow on ground
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, mob.y * 32 + 28, 14, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Monster Sprite
      if (mob.avatar === 'dunk_goblin') {
        this.drawDunkGoblin(px, py, now);
      } else if (mob.avatar === 'flame_dribbler') {
        this.drawFlameDribbler(px, py, now);
      } else if (mob.avatar === 'rim_guardian') {
        this.drawRimGuardian(px, py, now);
      }

      // HP Bar above monster
      const hpW = 42;
      const hpH = 6;
      const hpX = px + 16 - hpW / 2;
      const hpY = py - 14;
      const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));

      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(hpX, hpY, hpW, hpH);
      this.ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
      this.ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

      // Name & Icon Label below monster
      const isElite = (mob.type === 'elite');
      this.drawSharpLabel(px + 16, mob.y * 32 + 40, `${mob.icon} ${mob.name}`, {
        bgColor: isElite ? 'rgba(127, 29, 29, 0.95)' : 'rgba(30, 41, 59, 0.92)',
        borderColor: isElite ? '#f59e0b' : '#38bdf8',
        textColor: isElite ? '#fef08a' : '#ffffff',
        fontSize: isElite ? 11.5 : 10.5,
        paddingX: 8,
        height: 20
      });
    }
  }

  drawDunkGoblin(px, py, now) {
    this.ctx.save();
    // Head & Pointy Ears (Green)
    this.ctx.fillStyle = '#15803d';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 10, 8, 0, Math.PI * 2);
    this.ctx.fill();
    // Ears
    this.ctx.beginPath();
    this.ctx.moveTo(px + 8, py + 10);
    this.ctx.lineTo(px + 3, py + 6);
    this.ctx.lineTo(px + 8, py + 14);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(px + 24, py + 10);
    this.ctx.lineTo(px + 29, py + 6);
    this.ctx.lineTo(px + 24, py + 14);
    this.ctx.fill();

    // Headband (Blue)
    this.ctx.fillStyle = '#2563eb';
    this.ctx.fillRect(px + 9, py + 6, 14, 3);

    // Eyes
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(px + 12, py + 9, 2.5, 2.5);
    this.ctx.fillRect(px + 17, py + 9, 2.5, 2.5);

    // Basketball Jersey (Red #7)
    this.ctx.fillStyle = '#dc2626';
    this.ctx.fillRect(px + 10, py + 18, 12, 10);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 7px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('7', px + 16, py + 25);

    // Shorts & Shoes
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + 11, py + 27, 4, 4);
    this.ctx.fillRect(px + 17, py + 27, 4, 4);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 10, py + 30, 5, 2);
    this.ctx.fillRect(px + 17, py + 30, 5, 2);

    // Bouncing Basketball beside him
    const bounceY = py + 18 + Math.abs(Math.sin((now + px) / 120)) * 8;
    this.ctx.fillStyle = '#ea580c';
    this.ctx.beginPath();
    this.ctx.arc(px + 27, bounceY, 6, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
    this.ctx.restore();
  }

  drawFlameDribbler(px, py, now) {
    this.ctx.save();
    // Swirling Flame Aura
    const flameFlicker = Math.sin(now / 90) * 2;
    this.ctx.fillStyle = '#ea580c';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 16 + flameFlicker, 14, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 16, 10, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#fef08a';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 15, 6, 0, Math.PI * 2);
    this.ctx.fill();

    // Intense Glowing Eyes
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 12, py + 13, 3, 2);
    this.ctx.fillRect(px + 17, py + 13, 3, 2);

    // Spinning Flaming Basketball at hand
    const rot = now / 150;
    const bX = px + 16 + Math.cos(rot) * 16;
    const bY = py + 20 + Math.sin(rot) * 6;
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.arc(bX, bY, 7, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#fef08a';
    this.ctx.beginPath();
    this.ctx.arc(bX, bY, 4, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  drawRimGuardian(px, py, now) {
    this.ctx.save();
    // Heavy Stone Titan Body
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 4, py + 10, 24, 20);
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(px + 6, py + 12, 20, 16);

    // Golden Basketball Rim around shoulders
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 14, 15, 6, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    // White Net Mesh hanging down
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    this.ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      this.ctx.beginPath();
      this.ctx.moveTo(px + 6 + i * 5, py + 17);
      this.ctx.lineTo(px + 8 + i * 4, py + 28);
      this.ctx.stroke();
    }

    // Glowing Horn Crown
    this.ctx.fillStyle = '#facc15';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 8, py + 10);
    this.ctx.lineTo(px + 5, py + 2);
    this.ctx.lineTo(px + 11, py + 7);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(px + 24, py + 10);
    this.ctx.lineTo(px + 27, py + 2);
    this.ctx.lineTo(px + 21, py + 7);
    this.ctx.fill();

    // Glowing Red Runed Eyes
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(px + 10, py + 13, 3, 2);
    this.ctx.fillRect(px + 19, py + 13, 3, 2);
    this.ctx.restore();
  }

  // Corner Pennant Flag
  drawCornerFlag(fx, fy) {
    this.ctx.save();
    this.ctx.fillStyle = '#e2e8f0';
    this.ctx.fillRect(fx - 1, fy - 18, 2, 18); // Pole
    this.ctx.fillStyle = '#ef4444'; // Red Flag
    this.ctx.beginPath();
    this.ctx.moveTo(fx + 1, fy - 18);
    this.ctx.lineTo(fx + 12, fy - 13);
    this.ctx.lineTo(fx + 1, fy - 8);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();
  }

  // High-Res Soccer Goalpost with Mesh Net
  drawHighResGoalPost(gx, gy, isLeft) {
    this.ctx.save();
    const gh = 120;
    const depth = isLeft ? -28 : 28;

    // Net Backing (Semitransparent Hexagon Mesh)
    this.ctx.fillStyle = 'rgba(241, 245, 249, 0.28)';
    this.ctx.beginPath();
    this.ctx.moveTo(gx, gy);
    this.ctx.lineTo(gx + depth, gy + 10);
    this.ctx.lineTo(gx + depth, gy + gh + 10);
    this.ctx.lineTo(gx, gy + gh);
    this.ctx.closePath();
    this.ctx.fill();

    // Net Lattice Lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    this.ctx.lineWidth = 1;
    for (let ny = gy + 12; ny < gy + gh; ny += 14) {
      this.ctx.beginPath();
      this.ctx.moveTo(gx, ny);
      this.ctx.lineTo(gx + depth, ny + 10);
      this.ctx.stroke();
    }

    // Goal Frame Posts (Pure White Tubular Steel)
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.moveTo(gx, gy);
    this.ctx.lineTo(gx, gy + gh); // Main upright
    this.ctx.moveTo(gx, gy);
    this.ctx.lineTo(gx + depth, gy + 10); // Top back bar
    this.ctx.lineTo(gx + depth, gy + gh + 10); // Back upright
    this.ctx.stroke();

    this.ctx.restore();
  }

  // High-Res Basketball Hoop with Acrylic Backboard & Orange Rim
  drawHighResBasketballHoop(hx, hy, isLeft) {
    this.ctx.save();
    const dir = isLeft ? 1 : -1;

    // Heavy-Duty Black Steel Support Pole
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(hx - dir * 14, hy - 40, 6, 80);

    // Blue Protective Foam Padding at Base
    this.ctx.fillStyle = '#2563eb';
    this.ctx.fillRect(hx - dir * 16, hy + 16, 10, 24);

    // Angled Gooseneck Boom Arm
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 4;
    this.ctx.beginPath();
    this.ctx.moveTo(hx - dir * 11, hy - 20);
    this.ctx.lineTo(hx - dir * 2, hy - 16);
    this.ctx.stroke();

    // Acrylic Transparent Backboard
    this.ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
    this.ctx.fillRect(hx - dir * 2, hy - 38, 4, 46);
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(hx - dir * 2, hy - 38, 4, 46);

    // Red Inner Target Box on Backboard
    this.ctx.strokeStyle = '#dc2626';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(hx - dir * 2, hy - 24, 4, 18);

    // Spring-Loaded Orange Metal Rim
    this.ctx.strokeStyle = '#ea580c';
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(hx, hy - 6);
    this.ctx.lineTo(hx + dir * 16, hy - 6);
    this.ctx.stroke();

    // White Triangular Hanging Net
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    this.ctx.beginPath();
    this.ctx.moveTo(hx, hy - 6);
    this.ctx.lineTo(hx + dir * 16, hy - 6);
    this.ctx.lineTo(hx + dir * 8, hy + 10);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.restore();
  }

  // High-Res Cafeteria Entrance (학생 급식실 입구)
  // 17. High-Res Soongsil History Hall Entrance (풋살장 우하단 정면형 미니멀 모던 입구)
  drawHighResHistoryEntrance(px, py) {
    const ctx = this.ctx;
    const cw = window.CampusWeather;
    const wId = (cw && typeof cw.getCurrent === 'function' ? cw.getCurrent().id : null) || 'sunny';
    const isNight = (wId === 'starry' || wId === 'meteor' || wId === 'aurora' || wId === 'night');
    ctx.save();

    // Soft ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.20)';
    ctx.beginPath();
    ctx.roundRect(px - 42, py - 24, 84, 52, 6);
    ctx.fill();

    // 1. Refined Slate Front Entry Pad & Step (mid-tone granite)
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(px - 38, py + 2, 76, 24, 4);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(px - 36, py + 4, 72, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px - 34, py + 15, 68, 2); // crisp step highlight line

    // 2. Twin Warm-Gray Granite Side Pillars
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 34, py - 24, 14, 30);
    ctx.fillRect(px + 20, py - 24, 14, 30);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px - 32, py - 22, 10, 26);
    ctx.fillRect(px + 22, py - 22, 10, 26);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px - 32, py - 22, 10, 3);
    ctx.fillRect(px + 22, py - 22, 10, 3);

    // 3. Sleek Slate Overhang Roof Canopy + Thin Warm Gold Trim
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(px - 40, py - 32, 80, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 38, py - 31, 76, 3.5);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px - 38, py - 22, 76, 2);

    // 4. Tinted Glass Double Doorway (cool slate daylight reflection / warm amber glow at night)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px - 20, py - 20, 40, 26);
    ctx.fillStyle = isNight ? 'rgba(217, 119, 6, 0.42)' : '#283b56';
    ctx.fillRect(px - 18, py - 18, 36, 24);
    // Subtle glass sheen & center mullion
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.fillRect(px - 15, py - 16, 9, 20);
    ctx.fillStyle = '#334155';
    ctx.fillRect(px - 1, py - 18, 2, 24);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(px - 3.5, py - 8, 1.5, 5);
    ctx.fillRect(px + 2, py - 8, 1.5, 5);

    // 5. Twin Architectural Bollard Lights (OFF during day, warm glow ONLY at night)
    for (const dx of [-30, 30]) {
      const bx = px + dx;
      const by = py + 18;
      if (isNight) {
        const pool = ctx.createRadialGradient(bx, by + 3, 2, bx, by + 3, 22);
        pool.addColorStop(0, 'rgba(253, 224, 71, 0.44)');
        pool.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.ellipse(bx, by + 3, 22, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
      ctx.beginPath();
      ctx.ellipse(bx, by + 4, 5.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(bx - 4, by - 12, 8, 16, 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bx - 3, by - 12, 6, 2.5);
      ctx.fillStyle = isNight ? '#fde68a' : '#94a3b8';
      ctx.fillRect(bx - 3, by - 7.5, 6, 2.8);
    }

    // 6. Sharp badge label
    this.drawSharpLabel(px, py - 44, '🏛️ 숭실역사관', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 22
    });

    ctx.restore();
  }

  drawHighResCafeteriaEntrance(cx, cy) {
    this.ctx.save();
    const w = 5 * 32;
    const h = 2 * 32;

    // Automatic Sliding Door Frame (Brushed Stainless Steel)
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(cx - w / 2, cy - 8, w, h + 8);

    // Double Glass Sliding Doors (Cyan / Sky Tinted)
    const dw = (w - 16) / 2;
    this.ctx.fillStyle = '#0284c7';
    this.ctx.fillRect(cx - w / 2 + 6, cy, dw, h - 4);
    this.ctx.fillRect(cx + 2, cy, dw, h - 4);

    this.ctx.fillStyle = '#38bdf8'; // Glass reflection
    this.ctx.fillRect(cx - w / 2 + 8, cy + 4, dw - 4, 16);
    this.ctx.fillRect(cx + 4, cy + 4, dw - 4, 16);

    // Stainless Steel Vertical Handles
    this.ctx.fillStyle = '#e2e8f0';
    this.ctx.fillRect(cx - 6, cy + 18, 3, 26);
    this.ctx.fillRect(cx + 3, cy + 18, 3, 26);

    // Welcome Floor Mat in Deep Navy
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.fillRect(cx - w / 2 + 12, cy + h - 2, w - 24, 12);
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(cx - w / 2 + 12, cy + h - 2, w - 24, 12);

    // Grand Overhead Signboard
    this.drawSharpLabel(cx, cy - 14, '🍽️ 학생 급식실 (조리실)', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#fbbf24',
      textColor: '#fef08a',
      fontSize: 12.5,
      paddingX: 12,
      height: 22
    });

    this.ctx.restore();
  }

  // High-Res Wood Team Bench
  drawHighResBench(bx, by) {
    this.ctx.save();
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    this.ctx.fillRect(bx - 20, by + 12, 44, 4);

    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(bx - 20, by, 40, 6);
    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(bx - 20, by + 6, 40, 6);

    this.ctx.fillStyle = '#334155'; // Metal Legs
    this.ctx.fillRect(bx - 16, by + 10, 4, 6);
    this.ctx.fillRect(bx + 12, by + 10, 4, 6);
    this.ctx.restore();
  }

  // Outdoor Drinking Water Fountain
  drawHighResDrinkingFountain(fx, fy) {
    this.ctx.save();
    this.ctx.fillStyle = '#64748b';
    this.ctx.fillRect(fx - 8, fy, 16, 20);
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(fx - 10, fy - 4, 20, 6); // basin
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(fx - 6, fy - 2, 12, 3); // water pool
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(fx - 1, fy - 8, 3, 5); // faucet
    this.ctx.restore();
  }

  renderMascots() {
    if (this.player.room !== 'hallway' || (this.player.floor && this.player.floor !== 7)) return;

    for (const m of this.mascots) {
      const px = m.x * 32;
      const py = m.y * 32;

      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, py + 24, 10, 5, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Dog Mascot from Image 3
      this.ctx.fillStyle = '#ea580c';
      this.ctx.beginPath();
      this.ctx.arc(px + 16, py + 14, 9, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#fef08a';
      this.ctx.beginPath();
      this.ctx.arc(px + 16, py + 8, 4, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#c2410c';
      this.ctx.fillRect(px + 8, py + 8, 3, 5);
      this.ctx.fillRect(px + 21, py + 8, 3, 5);

      this.ctx.fillStyle = '#000';
      this.ctx.fillRect(px + 13, py + 12, 2, 2);
      this.ctx.fillRect(px + 17, py + 12, 2, 2);

      this.drawSharpLabel(px + 16, py - 9, `🐶 ${m.name}`, {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#fb923c',
        textColor: '#fef08a',
        fontSize: 12,
        paddingX: 9,
        height: 20
      });

      const app = window.MainApp;
      const pData = app && app.playerData;
      if (pData && !pData.isTeacher && !pData.hasReceivedSoongsilGift) {
        this.drawFloatingQuestMarker(px + 16, py - 32, 'available');
      }
    }
  }

  renderNPCs() {
    if (this.player.room !== 'hallway') return;
    const fData = WORLD_DATA.floors[this.player.floor];
    if (!fData || !fData.npcs) return;

    for (const npc of fData.npcs) {
      const px = npc.x * 32;
      const py = npc.y * 32;

      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, py + 26, 12, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      const isTeacherNpc = (npc.avatar === 'teacher' || npc.name.includes('선생님'));
      this.ctx.fillStyle = npc.avatar === 'baird' ? '#854d0e' : (isTeacherNpc ? '#1e3a8a' : '#047857');
      this.ctx.beginPath();
      this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.fillRect(px + 8, py + 18, 16, 14);

      if (npc.id === 'npc_g1_helper') {
        const app = window.MainApp;
        const pData = app && app.playerData;
        if (pData && !pData.isTeacher && !pData.hasTalkedGraduate) {
          this.drawFloatingQuestMarker(px + 16, py - 18, 'available');
        }
      } else if (npc.id === 'npc_student_worried') {
        const app = window.MainApp;
        const q = (app && app.playerData && app.playerData.quests) ? app.playerData.quests['quest_kwimjinsyong_career'] : null;
        if (q && q.status === 'in_progress' && q.guidebookCollected && !q.studentComforted) {
          this.drawFloatingQuestMarker(px + 16, py - 18, 'completed');
        } else if (q && q.status === 'in_progress' && !q.guidebookCollected) {
          this.drawFloatingQuestMarker(px + 16, py - 18, 'in_progress');
        }
      } else if (npc.questId && npc.id !== 'npc_librarian') {
        const qStatus = (window.MainApp && typeof window.MainApp.getTeacherQuestStatus === 'function')
          ? window.MainApp.getTeacherQuestStatus(npc.questId || npc.id)
          : 'available';
        if (qStatus && qStatus !== 'done') {
          this.drawFloatingQuestMarker(px + 16, py - 18, qStatus);
        }
      }

      // 학생 NPC 밑의 이름 안내 라벨 제거 (깔끔한 시각 디자인 유지)
      if (npc.id === 'npc_student_worried' || (npc.name && npc.name.includes('학생'))) {
        continue;
      }

      const labelIcon = isTeacherNpc ? '👨‍🏫' : (npc.avatar === 'graduate' || npc.name.includes('졸업') ? '🎓' : '💬');
      this.drawSharpLabel(px + 16, py + 38, `${labelIcon} ${npc.name}`, {
        bgColor: isTeacherNpc ? 'rgba(30, 58, 138, 0.95)' : 'rgba(6, 78, 59, 0.95)',
        borderColor: isTeacherNpc ? '#60a5fa' : '#34d399',
        textColor: '#fef08a',
        fontSize: 12.5,
        paddingX: 10,
        height: 21
      });
    }
  }

  // ========================================================
  // CHARACTER SPRITE SYSTEM (포켓몬 금/은 스타일 도트 캐릭터)
  // - 16x23 도트 그리드 · 4방향 · 4프레임 걷기 · 눈 깜빡임 · 외곽선
  // - 교사: 여성 긴머리 캐릭터 (단정한 정장 & 찰랑이는 롱헤어)
  // - 학생: 남학생 캐릭터 고정 (머리색 3종: 흑발/갈색/금발, 옷색 3종: 레드/블루/그린)
  // - 착용 장비(투구/갑옷/무기/장신구)가 외형에 그대로 표시
  // ========================================================
  getCharacterPalette(isTeacher, hairColor = 'black', outfitColor = 'red') {
    if (isTeacher) {
      // 👩‍🏫 교사 (여성 긴머리):
      // 다크 브라운 찰랑이는 볼륨 롱헤어 + 눈부신 황금빛 로열 골드 정장 (화려한 골드 & 샴페인 펄!)
      const TEACHER_THEMES = {
        gold: {
          name: '황금빛 로열 골드',
          jacket: '#f59e0b', jacketShade: '#b45309', jacketHi: '#fef08a',
          skirt: '#d97706', skirtShade: '#92400e'
        },
        teal: {
          name: '딥 에메랄드 틸',
          jacket: '#0f766e', jacketShade: '#115e59', jacketHi: '#14b8a6',
          skirt: '#115e59', skirtShade: '#042f2e'
        },
        burgundy: {
          name: '와인 버건디',
          jacket: '#9f1239', jacketShade: '#881337', jacketHi: '#be123c',
          skirt: '#881337', skirtShade: '#4c0519'
        },
        camel: {
          name: '카멜 베이지',
          jacket: '#b46b2c', jacketShade: '#8c4a16', jacketHi: '#d98b48',
          skirt: '#78350f', skirtShade: '#451a03'
        },
        purple: {
          name: '로얄 퍼플',
          jacket: '#7e22ce', jacketShade: '#6b21a8', jacketHi: '#9333ea',
          skirt: '#581c87', skirtShade: '#3b0764'
        }
      };
      const theme = (outfitColor && TEACHER_THEMES[outfitColor]) ? TEACHER_THEMES[outfitColor] : TEACHER_THEMES.gold;
      return Object.assign({
        isTeacher: true,
        hair: '#382216', hairHi: '#5a3825', hairShade: '#22130b',
        inner: '#ffffff', accent: '#f59e0b',
        legs: '#fcd5b0',
        shoe: '#451a03', sole: '#1c0a00',
        bag: '#78350f', bagShade: '#451a03'
      }, theme);
    }

    // 👦 남학생 머리색 3종 (흑발, 갈색, 금발)
    const HAIR_COLORS = {
      black: { hair: '#221f24', hairHi: '#3d3842', hairShade: '#121013' },
      brown: { hair: '#5c3317', hairHi: '#824c24', hairShade: '#3b200e' },
      blonde: { hair: '#b87a1d', hairHi: '#eab308', hairShade: '#784c0c' }
    };
    const H = HAIR_COLORS[hairColor] || HAIR_COLORS.black;

    // 👦 남학생 옷 색상 3종 (레드, 블루, 그린)
    const OUTFIT_COLORS = {
      red: {
        cap: '#dc2626', capShade: '#991b1b', capAccent: '#ffffff',
        jacket: '#ef4444', jacketShade: '#b91c1c', jacketHi: '#f87171',
        inner: '#1f2937',
        pants: '#1e40af', pantsShade: '#172554',
        shoe: '#dc2626', sole: '#f1f5f9',
        bag: '#eab308', bagShade: '#a16207'
      },
      blue: {
        cap: '#2563eb', capShade: '#1d4ed8', capAccent: '#ffffff',
        jacket: '#3b82f6', jacketShade: '#1d4ed8', jacketHi: '#60a5fa',
        inner: '#0f172a',
        pants: '#0f172a', pantsShade: '#020617',
        shoe: '#2563eb', sole: '#f1f5f9',
        bag: '#f59e0b', bagShade: '#b45309'
      },
      green: {
        cap: '#16a34a', capShade: '#15803d', capAccent: '#ffffff',
        jacket: '#22c55e', jacketShade: '#15803d', jacketHi: '#4ade80',
        inner: '#1e293b',
        pants: '#334155', pantsShade: '#1e293b',
        shoe: '#16a34a', sole: '#f1f5f9',
        bag: '#eab308', bagShade: '#a16207'
      }
    };
    const O = OUTFIT_COLORS[outfitColor] || OUTFIT_COLORS.red;

    return Object.assign({ isTeacher: false }, H, O);
  }

  hashString(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h) % 1000;
  }

  // Paints one character frame onto an offscreen context in grid units (1 unit = 1 game px)
  paintCharacter(g, o) {
    const P = Object.assign({}, this.getCharacterPalette(o.teacher, o.hairColor, o.outfitColor));
    const costume = (!o.teacher && o.costume && typeof o.costume === 'object') ? o.costume : {};
    const cHead = costume.head || null;
    const cOutfit = costume.outfit || null;
    const hasCostumeOutfit = !!cOutfit;

    // 스페셜 의상 코스튬 팔레트 덮어쓰기 (전투 스탯 유지, 외형 전용)
    if (cOutfit === 'out_soccer') {
      P.jacket = '#f8fafc'; P.jacketHi = '#ffffff'; P.jacketShade = '#cbd5e1';
      P.sleeve = '#2563eb'; P.sleeveShade = '#1d4ed8';
      P.inner = '#2563eb'; P.pants = '#1d4ed8'; P.pantsShade = '#1e3a8a';
    } else if (cOutfit === 'out_varsity') {
      P.jacket = '#1e3a8a'; P.jacketHi = '#3b82f6'; P.jacketShade = '#172554';
      P.sleeve = '#f8fafc'; P.sleeveShade = '#cbd5e1';
      P.inner = '#facc15'; P.pants = '#1e293b'; P.pantsShade = '#0f172a';
    } else if (cOutfit === 'out_hoodie') {
      P.jacket = '#18181b'; P.jacketHi = '#3f3f46'; P.jacketShade = '#09090b';
      P.sleeve = '#27272a'; P.sleeveShade = '#18181b';
      P.inner = '#2dd4bf'; P.pants = '#1e293b'; P.pantsShade = '#0f172a';
    } else if (cOutfit === 'out_labcoat') {
      P.jacket = '#f8fafc'; P.jacketHi = '#ffffff'; P.jacketShade = '#cbd5e1';
      P.sleeve = '#f1f5f9'; P.sleeveShade = '#cbd5e1';
      P.inner = '#1e40af'; P.pants = '#334155'; P.pantsShade = '#1e293b';
    } else if (cOutfit === 'out_ninja') {
      P.jacket = '#18181b'; P.jacketHi = '#27272a'; P.jacketShade = '#09090b';
      P.sleeve = '#09090b'; P.sleeveShade = '#000000';
      P.inner = '#ef4444'; P.pants = '#09090b'; P.pantsShade = '#000000';
    } else if (cOutfit === 'out_royal') {
      P.jacket = '#881337'; P.jacketHi = '#be123c'; P.jacketShade = '#4c0519';
      P.sleeve = '#9f1239'; P.sleeveShade = '#4c0519';
      P.inner = '#fcd34d'; P.pants = '#1e1b2e'; P.pantsShade = '#0f0d1a';
    }
    const sleeveC = P.sleeve || P.jacket;
    const sleeveShadeC = P.sleeveShade || P.jacketShade;
    const S = { skin: '#fcd5b0', skinShade: '#e8a87c', blush: '#f9a8a8', eye: '#1e1b2e' };
    const W = {
      wood:     { blade: '#e3b778', hi: '#f5d7a1', shade: '#a0703c', guard: '#6b4423', hilt: '#3f2a14' },
      leather:  { blade: '#cbd5e1', hi: '#ffffff', shade: '#64748b', guard: '#92400e', hilt: '#451a03' },
      bronze:   { blade: '#f2c14e', hi: '#fef08a', shade: '#b45309', guard: '#dc2626', hilt: '#451a03' },
      heritage: { blade: '#bae6fd', hi: '#ffffff', shade: '#38bdf8', guard: '#fbbf24', hilt: '#1d4ed8', gem: '#38bdf8' },
      immortal: { blade: '#fb7185', hi: '#fef08a', shade: '#be123c', guard: '#fbbf24', hilt: '#1e1b2e', gem: '#fde047' },
      forsythia:{ blade: '#fde047', hi: '#fef08a', shade: '#ca8a04', guard: '#15803d', hilt: '#166534' },
      ginkgo:   { blade: '#f59e0b', hi: '#fef08a', shade: '#b45309', guard: '#78350f', hilt: '#451a03' }
    };
    const A = {
      wood:     { base: '#b7791f', hi: '#d69e2e', shade: '#7b4f12', dark: '#5c3d0e', belt: '#78350f' },
      leather:  { base: '#6b3e26', hi: '#8b5a2b', shade: '#4a2511', dark: '#2e1608', belt: '#f59e0b' },
      bronze:   { base: '#d97706', hi: '#fcd34d', shade: '#92400e', dark: '#78350f', belt: '#dc2626' },
      heritage: { base: '#e2e8f0', hi: '#ffffff', shade: '#64748b', dark: '#1d4ed8', belt: '#fbbf24', cape: '#1d4ed8', capeHi: '#60a5fa' },
      immortal: { base: '#1e1b2e', hi: '#f43f5e', shade: '#0f172a', dark: '#fbbf24', belt: '#f59e0b', cape: '#991b1b', capeHi: '#f43f5e' },
      forsythia:{ base: '#22c55e', hi: '#86efac', shade: '#15803d', dark: '#14532d', belt: '#facc15' },
      ginkgo:   { base: '#eab308', hi: '#fef08a', shade: '#a16207', dark: '#713f12', belt: '#78350f' }
    };
    const SHOES = {
      samdidas: { shoe: '#f8fafc', sole: '#1e293b' },
      leather:  { shoe: '#5c3a21', sole: '#f8fafc' },
      bronze:   { shoe: '#b45309', sole: '#fde047' },
      heritage: { shoe: '#1e3a8a', sole: '#fbbf24' },
      immortal: { shoe: '#dc2626', sole: '#fef08a' },
      wood:     { shoe: '#78350f', sole: '#451a03' }
    };
    const gear = o.gear || {};
    const shoeSpec = gear.shoes && SHOES[gear.shoes];
    const shoeC = shoeSpec ? shoeSpec.shoe : P.shoe;
    const soleC = shoeSpec ? shoeSpec.sole : P.sole;
    const f = o.frame || 0;
    const bob = (f % 2 === 1) ? 1 : 0; // 걸음 프레임에서 상체가 살짝 내려앉음

    // r: 상체(머리·몸통·팔) / rl: 다리·신발 (bob 미적용)
    const r = (x, y, w, h, c) => { if (!c) return; g.fillStyle = c; g.fillRect(4 + x, 4 + y + bob, w, h); };
    const rl = (x, y, w, h, c) => { if (!c) return; g.fillStyle = c; g.fillRect(4 + x, 4 + y, w, h); };

    const drawKoEyes = (cx) => {
      r(cx - 1, 6, 1, 1, S.eye); r(cx + 1, 6, 1, 1, S.eye);
      r(cx, 7, 1, 1, S.eye);
      r(cx - 1, 8, 1, 1, S.eye); r(cx + 1, 8, 1, 1, S.eye);
    };

    const drawCostumeHead = (side, front) => {
      if (!cHead) return;
      if (cHead === 'glasses_cool') {
        if (side) {
          r(3, 6, 4, 2, '#0f172a');
          r(4, 6, 2, 1, '#38bdf8');
          r(7, 7, 3, 1, '#0f172a');
        } else if (front) {
          r(3, 6, 4, 2, '#0f172a'); r(9, 6, 4, 2, '#0f172a');
          r(7, 7, 2, 1, '#0f172a');
          r(4, 6, 2, 1, '#38bdf8'); r(10, 6, 2, 1, '#38bdf8');
        }
        return;
      }
      if (cHead === 'hat_cap') {
        if (side) {
          r(5, 0, 7, 1, '#1e3a8a'); r(4, 1, 8, 2, '#1e3a8a');
          r(5, 1, 3, 2, '#f8fafc');
          r(1, 3, 9, 1, '#1d4ed8'); r(9, 3, 3, 1, '#172554');
        } else {
          r(5, 0, 6, 1, '#1e3a8a'); r(4, 1, 8, 1, '#1e3a8a'); r(3, 2, 10, 1, '#1e3a8a');
          if (front) { r(6, 1, 4, 2, '#f8fafc'); r(2, 3, 12, 1, '#1d4ed8'); }
          else { r(3, 3, 10, 1, '#1e3a8a'); r(6, 3, 4, 1, '#f8fafc'); }
        }
      } else if (cHead === 'hat_headset') {
        if (side) {
          r(6, -1, 5, 1, '#38bdf8'); r(8, 0, 2, 5, '#0284c7');
          r(7, 5, 4, 4, '#0f172a'); r(8, 6, 2, 2, '#22d3ee');
        } else {
          r(4, -1, 8, 1, '#38bdf8');
          r(3, 0, 1, 5, '#38bdf8'); r(12, 0, 1, 5, '#38bdf8');
          r(2, 5, 2, 4, '#0f172a'); r(12, 5, 2, 4, '#0f172a');
          r(2, 6, 1, 2, '#22d3ee'); r(13, 6, 1, 2, '#22d3ee');
        }
      } else if (cHead === 'hat_grad') {
        // 뚜렷한 숭실 학사모 (밝은 은빛 챙 + 금색 머리띠 + 황금 술)
        if (side) {
          r(4, 1, 8, 2, '#1e293b');
          r(4, 3, 8, 1, '#facc15');
          r(1, -1, 13, 2, '#0f172a');
          r(2, -2, 11, 1, '#cbd5e1');
          r(7, -2, 2, 1, '#fde047');
          r(12, 0, 2, 5, '#facc15'); r(12, 4, 2, 2, '#fde047');
        } else {
          r(4, 1, 8, 2, '#1e293b');
          r(4, 3, 8, 1, '#facc15');
          r(1, -1, 14, 2, '#0f172a');
          r(4, -2, 8, 1, '#0f172a');
          r(6, -3, 4, 1, '#cbd5e1');
          r(2, -1, 12, 1, '#cbd5e1');
          r(7, -2, 2, 1, '#fde047');
          r(13, 0, 1, 5, '#facc15');
          r(12, 4, 3, 2, '#fde047');
        }
      } else if (cHead === 'hat_fedora') {
        if (side) {
          r(5, -2, 6, 2, '#78350f'); r(4, 0, 8, 2, '#78350f');
          r(4, 1, 8, 1, '#f59e0b');
          r(2, 2, 12, 1, '#451a03');
        } else {
          r(5, -2, 6, 2, '#78350f'); r(4, 0, 8, 2, '#78350f');
          r(4, 1, 8, 1, '#f59e0b');
          r(1, 2, 14, 1, '#451a03');
        }
      } else if (cHead === 'hat_crown') {
        if (side) {
          r(4, 1, 8, 2, '#facc15'); r(4, 2, 8, 1, '#ca8a04');
          r(4, -1, 2, 2, '#fde047'); r(7, -2, 2, 3, '#fde047'); r(10, -1, 2, 2, '#fde047');
          r(7, 1, 2, 1, '#ef4444');
        } else {
          r(4, 1, 8, 2, '#facc15'); r(4, 2, 8, 1, '#ca8a04');
          r(4, -1, 2, 2, '#fde047'); r(7, -2, 2, 3, '#fde047'); r(10, -1, 2, 2, '#fde047');
          if (front) { r(7, 1, 2, 1, '#ef4444'); r(5, 1, 1, 1, '#38bdf8'); r(10, 1, 1, 1, '#38bdf8'); }
        }
      }
    };

    const drawHelmet = (side) => {
      const h = A[gear.helmet] || A.wood;
      if (!h) return;
      const tier = gear.helmet;
      if (side) {
        r(6, -1, 5, 1, h.base); r(5, 0, 7, 1, h.base); r(4, 1, 8, 2, h.base);
        r(6, 0, 2, 1, h.hi); r(5, 1, 1, 1, h.hi);
        if (tier === 'wood') { r(7, -1, 1, 4, h.shade); r(10, 0, 1, 3, h.shade); }
        r(3, 3, 10, 1, h.dark);
        if (tier === 'leather') {
          r(3, 2, 5, 1, '#0f172a'); r(4, 2, 2, 1, '#38bdf8');
        } else if (tier === 'bronze') {
          r(8, -3, 3, 2, '#dc2626'); r(8, -3, 1, 1, '#f87171');
          r(8, 4, 1, 3, h.base);
        } else if (tier === 'heritage') {
          r(4, 0, 8, 1, '#fbbf24');
          r(5, -2, 1, 2, '#fbbf24'); r(8, -3, 2, 3, '#fde047');
          r(5, 1, 1, 1, '#38bdf8');
        } else if (tier === 'immortal') {
          r(4, 0, 8, 1, '#fbbf24');
          r(5, -3, 2, 3, '#fbbf24'); r(6, -3, 1, 1, '#fef08a');
          r(9, -3, 3, 2, '#f43f5e'); r(11, -3, 2, 1, '#fbbf24');
          r(4, 2, 3, 1, '#f43f5e');
        }
      } else {
        r(5, -1, 6, 1, h.base); r(4, 0, 8, 1, h.base); r(3, 1, 10, 2, h.base);
        r(5, 0, 2, 1, h.hi); r(4, 1, 1, 1, h.hi);
        if (tier === 'wood') { r(6, -1, 1, 4, h.shade); r(9, -1, 1, 4, h.shade); }
        r(2, 3, 12, 1, h.dark);
        if (tier === 'leather') {
          r(4, 2, 8, 1, '#0f172a');
          r(5, 2, 2, 1, '#38bdf8'); r(9, 2, 2, 1, '#38bdf8');
        } else if (tier === 'bronze') {
          r(7, -3, 2, 2, '#dc2626'); r(7, -3, 1, 1, '#f87171');
          if (o.dir === 'down') { r(7, 4, 2, 3, h.base); r(7, 4, 1, 3, h.hi); }
        } else if (tier === 'heritage') {
          r(3, 1, 10, 1, '#fbbf24');
          r(4, -2, 2, 3, '#fbbf24'); r(7, -3, 2, 4, '#fde047'); r(10, -2, 2, 3, '#fbbf24');
          if (o.dir === 'down') r(7, -1, 2, 2, '#38bdf8');
        } else if (tier === 'immortal') {
          r(3, 1, 10, 1, '#fbbf24');
          r(2, -3, 2, 4, '#fbbf24'); r(1, -3, 1, 2, '#fef08a');
          r(12, -3, 2, 4, '#fbbf24'); r(14, -3, 1, 2, '#fef08a');
          r(6, -3, 4, 3, '#f43f5e'); r(7, -3, 2, 1, '#fde047');
          if (o.dir === 'down') { r(7, 2, 2, 1, '#f43f5e'); r(7, 4, 2, 1, '#fbbf24'); }
        }
      }
    };

    // Upright sword/wand held at the side (front/back view)
    const drawSwordUpright = (bx, dy) => {
      if (gear.weapon === 'omr_wand') {
        // 컴싸 특유의 흰·검 투톤 배럴 + 빨간 띠 + 금빛 마법 날개 가드 + 별빛 크리스탈 펜촉
        r(bx, 10 + dy, 2, 9, '#0f172a');
        r(bx, 12 + dy, 2, 4, '#f8fafc');
        r(bx + 1, 12 + dy, 1, 4, '#cbd5e1');
        r(bx, 11 + dy, 2, 1, '#ef4444'); // 컴싸 레드 링 포인트
        r(bx, 18 + dy, 2, 2, '#1e293b'); // 하단 캡
        r(bx - 2, 9 + dy, 6, 1, '#fbbf24'); // 금빛 날개 가드
        r(bx - 1, 10 + dy, 4, 1, '#f59e0b');
        r(bx - 1, 5 + dy, 4, 4, '#38bdf8'); // 시안 크리스탈 오브
        r(bx, 4 + dy, 2, 1, '#c084fc');     // 상단 아메시스트 팁
        r(bx, 6 + dy, 2, 2, '#ffffff');     // 중앙 화이트 코어
        r(bx - 2, 5 + dy, 1, 1, '#fde047'); // 좌우 마법 별빛
        r(bx + 3, 7 + dy, 1, 1, '#67e8f9');
        return;
      }
      const w = W[gear.weapon] || W.wood;
      if (!w) return;
      if (gear.weapon === 'immortal') {
        r(bx - 1, 5 + dy, 3, 11, w.blade); r(bx - 1, 5 + dy, 1, 11, w.hi);
        r(bx, 4 + dy, 1, 1, '#ffffff');
        r(bx - 2, 16 + dy, 5, 1, w.guard);
        r(bx, 17 + dy, 2, 2, w.hilt);
        r(bx - 1, 19 + dy, 4, 1, w.gem || w.guard);
      } else if (gear.weapon === 'heritage') {
        r(bx, 6 + dy, 2, 10, w.blade); r(bx, 6 + dy, 1, 10, w.hi);
        r(bx, 5 + dy, 1, 1, '#ffffff');
        r(bx - 2, 15 + dy, 1, 1, w.guard); r(bx + 3, 15 + dy, 1, 1, w.guard);
        r(bx - 1, 16 + dy, 4, 1, w.guard); r(bx, 16 + dy, 2, 1, w.gem || w.hi);
        r(bx, 17 + dy, 2, 2, w.hilt);
        r(bx, 19 + dy, 2, 1, w.guard);
      } else {
        r(bx, 9 + dy, 2, 7, w.blade); r(bx, 9 + dy, 1, 7, w.hi);
        r(bx, 8 + dy, 1, 1, w.hi); r(bx + 1, 15 + dy, 1, 1, w.shade);
        r(bx - 1, 16 + dy, 4, 1, w.guard);
        r(bx, 17 + dy, 2, 2, w.hilt);
        r(bx, 19 + dy, 2, 1, w.guard);
      }
    };

    if (o.dir === 'down' || o.dir === 'up') {
      const front = o.dir === 'down';
      const lUp = f === 1 ? 1 : 0;
      const rUp = f === 3 ? 1 : 0;
      const lDy = f === 1 ? 1 : (f === 3 ? -1 : 0);
      const rDy = -lDy;

      // Cape behind back for 4-Tier Heritage & 5-Tier Immortal
      if (gear.armor && (gear.armor === 'heritage' || gear.armor === 'immortal')) {
        const ca = A[gear.armor];
        if (!front && ca && ca.cape) {
          r(3, 11, 10, 9, ca.cape); r(4, 12, 2, 7, ca.capeHi); r(10, 12, 2, 7, ca.capeHi);
          r(3, 19, 10, 1, ca.dark);
        } else if (front && ca && ca.cape) {
          r(3, 13, 1, 6, ca.cape); r(12, 13, 1, 6, ca.cape);
        }
      }

      // Legs & shoes
      if (o.teacher) {
        // 교사 (여성): 단정한 H라인 스커트 + 다리/스타킹 + 신발
        rl(4, 18, 8, 3, P.skirt);
        rl(4, 20, 8, 1, P.skirtShade);
        rl(5, 21 - lUp, 2, 1, P.legs);
        rl(9, 21 - rUp, 2, 1, P.legs);
        rl(5, 22 - lUp, 3, 1, shoeC);
        rl(9, 22 - rUp, 3, 1, shoeC);
        rl(5, 23 - lUp, 3, 1, soleC);
        rl(9, 23 - rUp, 3, 1, soleC);
      } else {
        // 남학생: 팬츠 + 스니커즈
        rl(4, 18, 4, 3 - lUp, P.pants); rl(8, 18, 4, 3 - rUp, P.pants);
        rl(7, 18, 1, 3 - lUp, P.pantsShade);
        rl(4, 21 - lUp, 4, 1, shoeC); rl(4, 22 - lUp, 4, 1, soleC);
        rl(8, 21 - rUp, 4, 1, shoeC); rl(8, 22 - rUp, 4, 1, soleC);
      }

      // Arms (팔 흔들기)
      r(2, 12 + lDy, 2, 5, sleeveC); r(2, 12 + lDy, 1, 5, sleeveShadeC); r(2, 17 + lDy, 2, 1, S.skin);
      r(12, 12 + rDy, 2, 5, sleeveC); r(13, 12 + rDy, 1, 5, sleeveShadeC); r(12, 17 + rDy, 2, 1, S.skin);

      // Torso
      r(4, 11, 8, 7, P.jacket);
      r(4, 11, 1, 7, P.jacketShade); r(11, 11, 1, 7, P.jacketShade);
      r(5, 11, 6, 1, P.jacketHi);
      r(4, 17, 8, 1, P.jacketShade);
      if (front) {
        if (o.teacher) {
          // 여성 교사: 화이트 이너 블라우스 + 골드 펜던트
          r(6, 11, 4, 2, P.inner);
          r(7, 12, 2, 1, P.accent);
        } else if (cOutfit === 'out_soccer') {
          r(5, 11, 1, 7, '#2563eb'); r(10, 11, 1, 7, '#2563eb');
          r(7, 13, 2, 2, '#facc15');
        } else if (cOutfit === 'out_hoodie') {
          r(6, 11, 4, 2, '#2dd4bf'); r(4, 16, 8, 1, '#2dd4bf');
        } else if (cOutfit === 'out_labcoat') {
          r(7, 11, 2, 6, '#e2e8f0'); r(7, 12, 2, 4, '#1e40af');
        } else if (cOutfit === 'out_ninja') {
          r(4, 11, 8, 2, '#ef4444'); r(4, 15, 8, 1, '#71717a');
        } else if (cOutfit === 'out_royal') {
          r(6, 11, 4, 3, '#f8fafc'); r(7, 12, 2, 1, '#fcd34d'); r(7, 15, 2, 2, '#fcd34d');
        } else {
          r(6, 11, 4, 1, P.inner);
          r(7, 12, 2, 2, P.inner);
        }
      } else if (cOutfit === 'out_ninja') {
        r(4, 11, 8, 2, '#ef4444'); r(11, 12, 3, 2, '#ef4444');
      }

      // Armor plate (장비 착용 시 · 스페셜 의상 코스튬 미착용 시)
      if (gear.armor && !hasCostumeOutfit) {
        const a = A[gear.armor] || A.wood;
        if (a) {
          r(5, 12, 6, 5, a.base); r(5, 12, 6, 1, a.hi); r(5, 16, 6, 1, a.shade);
          if (gear.armor === 'wood') {
            r(5, 14, 6, 1, a.shade);
          } else if (gear.armor === 'leather') {
            r(5, 12, 1, 5, a.belt); r(10, 12, 1, 5, a.belt);
            r(6, 14, 4, 1, a.belt); r(7, 14, 2, 1, '#fef08a');
          } else if (gear.armor === 'heritage') {
            r(7, 12, 2, 5, '#1d4ed8'); r(5, 14, 6, 1, '#fbbf24');
            r(7, 13, 2, 2, '#38bdf8');
          } else if (gear.armor === 'immortal') {
            r(6, 13, 4, 3, '#991b1b');
            r(7, 13, 2, 2, '#fbbf24'); r(7, 14, 2, 1, '#fef08a');
            r(5, 16, 6, 1, '#fbbf24');
          } else {
            r(6, 13, 1, 1, a.hi); r(9, 13, 1, 1, a.hi); r(7, 14, 2, 1, a.hi);
            if (a.belt) r(5, 16, 6, 1, a.belt);
          }
        }
      }

      // Backpack / satchel strap (뒷모습 · 망토 미착용 시)
      if (!front && gear.armor !== 'heritage' && gear.armor !== 'immortal') {
        if (!o.teacher) {
          r(5, 12, 6, 5, P.bag); r(5, 13, 6, 1, P.bagShade); r(5, 16, 6, 1, P.bagShade);
          r(5, 11, 1, 1, P.bagShade); r(10, 11, 1, 1, P.bagShade);
        } else {
          // 여성 교사 가죽 숄더백 끈
          for (let i = 0; i < 7; i++) r(4 + i, 11 + i, 1, 1, P.bag);
        }
      }

      // Shoulder pads (장비 착용 시 · 스페셜 의상 코스튬 미착용 시)
      if (gear.armor && !hasCostumeOutfit) {
        const a = A[gear.armor] || A.wood;
        if (a) {
          if (gear.armor === 'bronze') {
            r(1, 11, 4, 2, a.base); r(1, 11, 4, 1, a.hi);
            r(11, 11, 4, 2, a.base); r(11, 11, 4, 1, a.hi);
          } else if (gear.armor === 'heritage') {
            r(1, 10, 4, 3, a.hi); r(1, 10, 4, 1, '#fbbf24'); r(1, 12, 4, 1, '#1d4ed8');
            r(11, 10, 4, 3, a.hi); r(11, 10, 4, 1, '#fbbf24'); r(11, 12, 4, 1, '#1d4ed8');
          } else if (gear.armor === 'immortal') {
            r(0, 10, 5, 3, a.base); r(0, 9, 2, 1, '#fbbf24'); r(1, 11, 3, 1, '#f43f5e');
            r(11, 10, 5, 3, a.base); r(14, 9, 2, 1, '#fbbf24'); r(12, 11, 3, 1, '#f43f5e');
          } else {
            r(2, 11, 3, 2, a.dark); r(2, 11, 3, 1, a.base);
            r(11, 11, 3, 2, a.dark); r(11, 11, 3, 1, a.base);
          }
        }
      }

      // --- HEAD & HAIR ---
      if (front) {
        r(4, 5, 8, 5, S.skin); r(5, 10, 6, 1, S.skin);
        r(3, 7, 1, 2, S.skin); r(12, 7, 1, 2, S.skin);

        if (o.teacher) {
          // 👩‍🏫 여성 교사 (긴머리):
          r(5, 1, 6, 1, P.hair); r(6, 1, 4, 1, P.hairHi);
          r(4, 2, 8, 1, P.hair); r(5, 2, 5, 1, P.hairHi);
          r(3, 3, 10, 2, P.hair); r(4, 3, 3, 1, P.hairHi);
          r(3, 5, 2, 2, P.hair); r(11, 5, 2, 2, P.hair);
          r(5, 5, 2, 1, P.hair); r(9, 5, 2, 1, P.hair);
          r(2, 6, 2, 9, P.hair); r(2, 7, 1, 7, P.hairHi); r(2, 14, 2, 1, P.hairShade);
          r(12, 6, 2, 9, P.hair); r(13, 7, 1, 7, P.hairHi); r(12, 14, 2, 1, P.hairShade);
          r(3, 3, 2, 2, '#fde047'); r(4, 4, 1, 1, '#ca8a04');

          if (o.ko) { drawKoEyes(5); drawKoEyes(10); }
          else if (o.blink) { r(4, 7, 3, 1, S.eye); r(9, 7, 3, 1, S.eye); }
          else {
            r(4, 6, 3, 1, '#1e1b2e');
            r(5, 7, 1, 2, S.eye);
            r(9, 6, 3, 1, '#1e1b2e');
            r(10, 7, 1, 2, S.eye);
          }
          r(4, 9, 1, 1, '#fca5a5'); r(11, 9, 1, 1, '#fca5a5');
          r(7, 9, 2, 1, '#f43f5e');
        } else {
          // 👦 남학생:
          r(3, 4, 10, 2, P.hair);
          r(5, 5, 2, 1, S.skin); r(8, 5, 3, 1, S.skin);
          r(3, 6, 1, 1, P.hair); r(12, 6, 1, 1, P.hair);
          if (o.ko) { drawKoEyes(5); drawKoEyes(10); }
          else if (o.blink) { r(5, 8, 1, 1, S.eye); r(10, 8, 1, 1, S.eye); }
          else { r(5, 7, 1, 2, S.eye); r(10, 7, 1, 2, S.eye); }
          r(4, 9, 1, 1, S.blush); r(11, 9, 1, 1, S.blush);
          r(7, 9, 2, 1, o.ko ? '#7f1d1d' : S.skinShade);
        }
      } else {
        // 뒷모습 (Facing Up)
        if (o.teacher) {
          r(5, 1, 6, 1, P.hair); r(6, 1, 4, 1, P.hairHi);
          r(4, 2, 8, 1, P.hair); r(5, 2, 5, 1, P.hairHi);
          r(3, 3, 10, 11, P.hair);
          r(5, 3, 4, 2, P.hairHi);
          r(4, 13, 8, 2, P.hair);
          r(5, 14, 6, 1, P.hairShade);
          r(2, 6, 1, 7, P.hair); r(13, 6, 1, 7, P.hair);
        } else {
          r(3, 4, 10, 6, P.hair); r(5, 5, 3, 1, P.hairHi);
          r(3, 7, 1, 2, S.skin); r(12, 7, 1, 2, S.skin);
          r(5, 10, 6, 1, S.skinShade);
        }
      }

      // Headwear (코스튬 모자 > 투구 > 남학생 기본 모자 / 선글라스는 안면 위 덧씌움)
      if (cHead && cHead !== 'glasses_cool') {
        drawCostumeHead(false, front);
      } else if (gear.helmet) {
        drawHelmet(false);
      } else if (!o.teacher) {
        r(5, 0, 6, 1, P.cap); r(4, 1, 8, 1, P.cap); r(3, 2, 10, 1, P.cap);
        if (front) { r(6, 1, 4, 2, P.capAccent); r(2, 3, 12, 1, P.capShade); }
        else { r(3, 3, 10, 1, P.cap); r(6, 3, 4, 1, P.capShade); }
      }
      if (cHead === 'glasses_cool') {
        drawCostumeHead(false, front);
      }

      // Weapon (캐릭터의 오른손)
      if (gear.weapon) drawSwordUpright(front ? 0 : 14, front ? lDy : rDy);

      // Accessory
      if (gear.accessory === 'forsythia') {
        if (front) r(13, 17 + rDy, 1, 1, '#facc15'); else r(2, 17 + lDy, 1, 1, '#facc15');
      } else if (gear.accessory === 'ginkgo' && front) {
        r(6, 12, 1, 1, '#78350f'); r(9, 12, 1, 1, '#78350f');
        r(7, 13, 2, 2, '#fbbf24'); r(7, 13, 1, 1, '#fef3c7');
      } else if (gear.accessory === 'victory_medal' && front) {
        r(7, 12, 2, 2, '#fbbf24'); r(7, 12, 1, 1, '#fef08a');
      } else if (gear.accessory === 'vintage_armband') {
        r(12, 13 + rDy, 2, 1, '#fbbf24');
      } else if (gear.accessory === 'heritage') {
        if (front) {
          r(13, 17 + rDy, 2, 2, '#38bdf8');
          r(13, 17 + rDy, 1, 1, '#ffffff');
        } else {
          r(2, 17 + lDy, 2, 2, '#38bdf8');
          r(2, 17 + lDy, 1, 1, '#ffffff');
        }
      }
      return;
    }

    // ---- Side view (facing left; right is mirrored by the caller) ----
    const step = f % 2 === 1;
    const aDx = f === 1 ? -1 : (f === 3 ? 1 : 0);

    // Cape behind back or Backpack / satchel (등 뒤)
    if (gear.armor === 'heritage' || gear.armor === 'immortal') {
      const ca = A[gear.armor];
      if (ca && ca.cape) {
        r(9, 11, 5, 9, ca.cape); r(11, 12, 2, 7, ca.capeHi);
      }
    } else if (!o.teacher) {
      r(9, 12, 4, 5, P.bag); r(12, 12, 1, 5, P.bagShade); r(9, 16, 4, 1, P.bagShade);
    } else {
      r(10, 13, 3, 4, P.bag); r(12, 13, 1, 4, P.bagShade);
    }

    // Legs & shoes
    if (o.teacher) {
      rl(5, 18, 5, 3, P.skirt); rl(8, 18, 2, 3, P.skirtShade);
      if (step) {
        rl(4, 21, 2, 1, P.legs); rl(3, 22, 3, 1, shoeC); rl(3, 23, 3, 1, soleC);
        rl(8, 21, 2, 1, P.legs); rl(8, 22, 3, 1, shoeC); rl(8, 23, 3, 1, soleC);
      } else {
        rl(6, 21, 3, 1, P.legs); rl(5, 22, 4, 1, shoeC); rl(5, 23, 4, 1, soleC);
      }
    } else {
      if (step) {
        const frontC = f === 1 ? P.pants : P.pantsShade;
        const backC = f === 1 ? P.pantsShade : P.pants;
        rl(9, 18, 3, 3, backC); rl(9, 21, 3, 1, shoeC); rl(9, 22, 3, 1, soleC);
        rl(4, 18, 3, 3, frontC); rl(3, 21, 4, 1, shoeC); rl(3, 22, 4, 1, soleC);
      } else {
        rl(6, 18, 4, 3, P.pants); rl(8, 18, 1, 3, P.pantsShade);
        rl(5, 21, 5, 1, shoeC); rl(5, 22, 5, 1, soleC);
      }
    }

    // Torso
    r(5, 11, 6, 7, P.jacket); r(10, 11, 1, 7, P.jacketShade);
    r(5, 11, 5, 1, P.jacketHi); r(5, 17, 6, 1, P.jacketShade);
    r(5, 11, 1, 2, P.inner);
    if (o.teacher) r(5, 12, 1, 1, P.accent);

    if (gear.armor && !hasCostumeOutfit) {
      const a = A[gear.armor] || A.wood;
      if (a) {
        r(5, 12, 4, 5, a.base); r(5, 12, 4, 1, a.hi); r(5, 16, 4, 1, a.shade);
        if (gear.armor === 'wood') r(5, 14, 4, 1, a.shade);
        else if (gear.armor === 'leather') r(5, 14, 4, 1, a.belt);
        else if (gear.armor === 'heritage') { r(5, 14, 4, 1, '#fbbf24'); r(5, 13, 1, 2, '#38bdf8'); }
        else if (gear.armor === 'immortal') { r(5, 13, 3, 3, '#991b1b'); r(5, 14, 2, 1, '#fbbf24'); }
      }
    }
    if (gear.accessory === 'ginkgo' || gear.accessory === 'victory_medal') r(5, 13, 1, 2, '#fbbf24');

    // Head
    r(4, 5, 5, 5, S.skin); r(5, 10, 4, 1, S.skin); r(3, 8, 1, 1, S.skin);

    if (o.teacher) {
      r(6, 1, 4, 1, P.hair); r(7, 1, 2, 1, P.hairHi);
      r(5, 2, 6, 1, P.hair); r(6, 2, 3, 1, P.hairHi);
      r(4, 3, 7, 2, P.hair); r(4, 5, 2, 2, P.hair);
      r(8, 4, 5, 11, P.hair);
      r(9, 5, 2, 4, P.hairHi);
      r(8, 14, 4, 2, P.hairShade);

      if (o.ko) drawKoEyes(5);
      else if (o.blink) r(4, 7, 2, 1, S.eye);
      else {
        r(4, 6, 2, 1, '#1e1b2e');
        r(5, 7, 1, 2, S.eye);
      }
      r(6, 9, 1, 1, '#fca5a5');
      r(4, 9, 1, 1, S.skinShade);
    } else {
      r(4, 4, 9, 1, P.hair); r(9, 5, 4, 5, P.hair); r(4, 5, 1, 1, P.hair); r(8, 5, 1, 1, P.hair);
      r(10, 6, 2, 1, P.hairHi);
      r(9, 7, 1, 2, S.skin); r(9, 8, 1, 1, S.skinShade);
      if (o.ko) drawKoEyes(5);
      else if (o.blink) r(5, 8, 1, 1, S.eye);
      else r(5, 7, 1, 2, S.eye);
      r(6, 9, 1, 1, S.blush);
      r(4, 9, 1, 1, S.skinShade);

      if (!gear.helmet && (!cHead || cHead === 'glasses_cool')) {
        r(6, 0, 5, 1, P.cap); r(5, 1, 7, 1, P.cap); r(4, 2, 8, 1, P.cap);
        r(5, 1, 3, 2, P.capAccent);
        r(1, 3, 8, 1, P.capShade); r(9, 3, 3, 1, P.cap);
      }
    }

    if (cHead && cHead !== 'glasses_cool') {
      drawCostumeHead(true, false);
    } else if (gear.helmet) {
      drawHelmet(true);
    }
    if (cHead === 'glasses_cool') {
      drawCostumeHead(true, false);
    }

    // Near arm (앞쪽 팔 흔들기)
    const hx = 7 + aDx;
    r(hx, 12, 2, 5, sleeveC); r(hx + 1, 12, 1, 5, sleeveShadeC);
    if (gear.armor && !hasCostumeOutfit) {
      const a = A[gear.armor] || A.wood;
      if (a) {
        if (gear.armor === 'bronze' || gear.armor === 'heritage' || gear.armor === 'immortal') {
          r(6, 10, 4, 3, a.base); r(6, 10, 4, 1, a.hi);
        } else {
          r(6, 11, 3, 2, a.dark); r(6, 11, 3, 1, a.base);
        }
      }
    }

    // Weapon pointing forward (전방 겨누기)
    if (gear.weapon) {
      if (gear.weapon === 'omr_wand') {
        // 측면 컴싸 마법봉: 흰·검 투톤 배럴 + 빨간 링 + 금빛 날개 가드 + 시안/보라 크리스탈 촉
        r(hx - 7, 16, 7, 2, '#0f172a');
        r(hx - 5, 16, 4, 2, '#f8fafc');
        r(hx - 5, 17, 4, 1, '#cbd5e1');
        r(hx - 6, 16, 1, 2, '#ef4444');
        r(hx - 1, 14, 1, 6, '#fbbf24');
        r(hx - 10, 15, 3, 4, '#38bdf8');
        r(hx - 11, 16, 1, 2, '#c084fc');
        r(hx - 9, 16, 1, 2, '#ffffff');
        r(hx - 9, 14, 1, 1, '#fde047');
        r(hx, 16, 2, 2, '#1e293b');
      } else {
        const w = W[gear.weapon] || W.wood;
        if (w) {
          const len = (gear.weapon === 'immortal') ? 8 : (gear.weapon === 'heritage' ? 7 : 6);
          r(hx - len - 1, 16, len, 1, w.hi); r(hx - len - 1, 17, len, 1, w.blade);
          r(hx - len - 2, 17, 1, 1, w.blade); r(hx - 3, 17, 2, 1, w.shade);
          r(hx - 1, 15, 1, 4, w.guard);
          r(hx, 16, 2, 1, w.hilt); r(hx + 2, 17, 1, 1, w.guard);
        }
      }
    }
    r(hx, 17, 2, 1, S.skin);
    if (gear.accessory === 'forsythia') r(hx, 17, 1, 1, '#facc15');
    else if (gear.accessory === 'heritage') r(hx, 17, 1, 1, '#38bdf8');
    else if (gear.accessory === 'vintage_armband') r(hx, 13, 2, 1, '#fbbf24');
  }

  // Builds (or reuses) an outlined sprite canvas for the given look
  getCharacterSprite(opts) {
    const gr = opts.gear || {};
    const cs = (!opts.teacher && opts.costume) ? opts.costume : {};
    const key = [
      opts.dir, opts.frame, opts.teacher ? 1 : 0, opts.blink ? 1 : 0, opts.ko ? 1 : 0,
      opts.hairColor || 'black', opts.outfitColor || 'red',
      gr.weapon || '-', gr.helmet || '-', gr.armor || '-', gr.shoes || '-', gr.accessory || '-',
      cs.head || '-', cs.outfit || '-'
    ].join('|');

    if (!this.spriteCache) this.spriteCache = new Map();
    const cached = this.spriteCache.get(key);
    if (cached) return cached;

    const GW = 24, GH = 32, U = this.renderScale || 2;
    const mk = () => {
      const c = document.createElement('canvas');
      c.width = GW * U;
      c.height = GH * U;
      return c;
    };

    const base = mk();
    const b = base.getContext('2d');
    b.scale(U, U);
    let paintDir = opts.dir;
    if (opts.dir === 'right') {
      b.translate(GW, 0);
      b.scale(-1, 1);
      paintDir = 'left';
    }
    this.paintCharacter(b, Object.assign({}, opts, { dir: paintDir }));

    // 1px dark outline (Pokemon-style)
    const sil = mk();
    const s = sil.getContext('2d');
    s.drawImage(base, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = '#14111f';
    s.fillRect(0, 0, sil.width, sil.height);

    const out = mk();
    const oc = out.getContext('2d');
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => oc.drawImage(sil, dx, dy));
    oc.drawImage(base, 0, 0);

    if (this.spriteCache.size > 400) this.spriteCache.clear();
    this.spriteCache.set(key, out);
    return out;
  }

  triggerLevelUpEffect(playerObj, level) {
    if (!playerObj) return;
    const cols = ['#fef08a', '#fbbf24', '#ffffff', '#fde047'];
    const particles = [];
    for (let i = 0; i < 34; i++) {
      particles.push({
        dx: (Math.random() - 0.5) * 46,
        dy0: 6 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -1.1 - Math.random() * 2.0,
        size: Math.random() < 0.4 ? 3.5 : 2.5,
        color: cols[i % cols.length],
        delay: Math.random() * 260,
        life: 900 + Math.random() * 750,
        star: i % 3 === 0
      });
    }
    playerObj._levelUpFx = {
      startAt: Date.now(),
      duration: 1900,
      level: Math.max(1, Math.floor(Number(level) || 1)),
      particles
    };
  }

  renderLevelUpEffectBack(ctx, px, py, fx, now) {
    const elapsed = now - fx.startAt;
    if (elapsed < 0 || elapsed >= fx.duration) return;
    const t = elapsed / fx.duration;
    const fade = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
    const cx = px + 12;
    const footY = py + 29;

    ctx.save();
    // 1. Expanding ground golden shockwave ring
    if (t < 0.65) {
      const rt = t / 0.65;
      ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - rt) * 0.9})`;
      ctx.lineWidth = Math.max(0.8, 3 - rt * 2);
      ctx.beginPath();
      ctx.ellipse(cx, footY, 14 + rt * 50, 5 + rt * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Floor golden rune glow
    const gFloor = ctx.createRadialGradient(cx, footY, 4, cx, footY, 42);
    gFloor.addColorStop(0, `rgba(254, 240, 138, ${0.75 * fade})`);
    gFloor.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = gFloor;
    ctx.beginPath();
    ctx.ellipse(cx, footY, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Vertical golden light pillar rising toward top of screen
    const beamH = 220;
    const beamW = (t < 0.18 ? (t / 0.18) : 1) * 48 * (0.88 + Math.sin(now / 70) * 0.12);
    const gBeam = ctx.createLinearGradient(cx - beamW / 2, 0, cx + beamW / 2, 0);
    gBeam.addColorStop(0, 'rgba(251, 191, 36, 0)');
    gBeam.addColorStop(0.28, `rgba(253, 224, 71, ${0.42 * fade})`);
    gBeam.addColorStop(0.5, `rgba(255, 255, 255, ${0.72 * fade})`);
    gBeam.addColorStop(0.72, `rgba(253, 224, 71, ${0.42 * fade})`);
    gBeam.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = gBeam;
    ctx.fillRect(cx - beamW / 2, footY - beamH, beamW, beamH + 2);
    ctx.restore();
  }

  renderLevelUpEffectFront(ctx, px, py, fx, now) {
    const elapsed = now - fx.startAt;
    if (elapsed < 0 || elapsed >= fx.duration) return;
    const t = elapsed / fx.duration;
    const fade = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
    const cx = px + 12;
    const footY = py + 29;

    ctx.save();
    // Rising golden stardust & star sparkles
    for (let i = 0; i < fx.particles.length; i++) {
      const ptObj = fx.particles[i];
      const pe = elapsed - ptObj.delay;
      if (pe < 0 || pe > ptObj.life) continue;
      const pr = pe / ptObj.life;
      const alpha = pr < 0.2 ? (pr / 0.2) : Math.max(0, 1 - (pr - 0.2) / 0.8);
      const step = pe / 16;
      const sx = cx + ptObj.dx + ptObj.vx * step;
      const sy = footY - ptObj.dy0 + ptObj.vy * step;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ptObj.color;
      if (ptObj.star) {
        const r = ptObj.size;
        ctx.fillRect(sx - r, sy - 0.8, r * 2, 1.6);
        ctx.fillRect(sx - 0.8, sy - r, 1.6, r * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx - 0.8, sy - 0.8, 1.6, 1.6);
      } else {
        ctx.fillRect(sx - ptObj.size / 2, sy - ptObj.size / 2, ptObj.size, ptObj.size);
      }
    }

    // Floating celebration badge above character
    const rise = Math.min(1, t / 0.22) * 10;
    const bannerY = py - 54 - rise;
    const label = `✨ LEVEL UP! Lv.${fx.level}`;
    ctx.globalAlpha = fade;
    ctx.font = '900 12px sans-serif';
    const tw = ctx.measureText(label).width + 20;
    const bx = cx - tw / 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(bx, bannerY, tw, 22, 999);
    } else {
      ctx.rect(bx, bannerY, tw, 22);
    }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, bannerY + 11.5);
    ctx.restore();
  }

  // Draw Pokemon Gold/Silver style trainer sprite with visible gear
  renderPlayer(p, isLocal = false) {
    const px = p.x;
    const py = p.y;
    const isTeacher = !!p.isTeacher;
    const isFallen = !!p.isFallen;
    const now = Date.now();

    // Teacher Noclip Glowing Aura (Green pulse when 공간돌파 is active)
    if (isTeacher && p.noclip) {
      this.ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
      this.ctx.beginPath();
      this.ctx.arc(px + 12, py + 4, 36, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.strokeStyle = '#34d399';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }

    // Walk frame: 내 캐릭터는 실제 입력 기반, 다른 학생은 최근 이동 시각 기반
    let frame = 0;
    if (p === this.player) {
      frame = p.isMoving ? (p.animFrame % 4) : 0;
    } else if (now - (p.lastMoveAt || 0) < 180) {
      frame = Math.floor(now / 120) % 4;
    }

    const seed = this.hashString(String(p.id || p.name || 'me'));
    const blink = !isFallen && ((now + seed * 97) % 3600) < 130;

    const gearSrc = p.gear || {};
    const tier = (id) => {
      if (!id) return null;
      if (id === 'equip_omr_wand' || id.includes('omr_wand')) return 'omr_wand';
      if (id.includes('immortal')) return 'immortal';
      if (id.includes('heritage')) return 'heritage';
      if (id.includes('bronze')) return 'bronze';
      if (id.includes('leather')) return 'leather';
      if (id.includes('samdidas')) return 'samdidas';
      if (id.includes('victory_medal')) return 'victory_medal';
      if (id.includes('vintage_armband')) return 'vintage_armband';
      if (id.includes('forsythia')) return 'forsythia';
      if (id.includes('ginkgo')) return 'ginkgo';
      return 'wood';
    };
    const resolvedGear = {
      weapon: tier(gearSrc.weapon),
      helmet: tier(gearSrc.helmet),
      armor: tier(gearSrc.armor),
      shoes: tier(gearSrc.shoes),
      accessory: tier(gearSrc.accessory)
    };
    // 2배 크기 렌더링 (24x32 -> 48x64)
    const SCALE = 2.0;
    const drawW = Math.round(24 * SCALE);
    const drawH = Math.round(32 * SCALE);
    const drawX = Math.round(px + 12 - drawW / 2); // 가로 중앙 정렬
    const drawY = Math.round(py + 29 - 27 * SCALE); // 발끝 위치(py+29)에 정확히 착지

    this.ctx.save();
    this.ctx.imageSmoothingEnabled = false;
    try {
      const resolvedCostume = (!isTeacher)
        ? (isLocal ? (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.equippedCostume) : p.equippedCostume)
        : null;
      const sprite = this.getCharacterSprite({
        dir: isFallen ? 'down' : (p.direction || 'down'),
        frame: isFallen ? 0 : frame,
        teacher: isTeacher,
        blink,
        ko: isFallen,
        hairColor: p.hairColor || 'black',
        outfitColor: p.outfitColor || 'red',
        gear: resolvedGear,
        costume: resolvedCostume
      });

      if (isFallen) {
        // 쓰러진 모습: 바닥에 누워 있고 머리 위로 별이 빙글빙글
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.ellipse(px + 12, py + 28, 22, 6, 0, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.save();
        this.ctx.globalAlpha = 0.8;
        this.ctx.translate(px + 12, py + 18);
        this.ctx.rotate(-Math.PI / 2);
        if (sprite) this.ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
        this.ctx.restore();

        this.ctx.fillStyle = '#fde047';
        for (let i = 0; i < 3; i++) {
          const a = now / 260 + i * (Math.PI * 2 / 3);
          const sx = px + Math.cos(a) * 10;
          const sy = py + 6 + Math.sin(a) * 4;
          this.ctx.fillRect(sx - 1, sy - 2, 2, 4);
          this.ctx.fillRect(sx - 2, sy - 1, 4, 2);
        }

        // 👻 유체이탈 꼬마 영혼 (같은 방 친구들 화면에도 표시)
        const ghostX = px + 12 + Math.sin(now / 700 + seed) * 5;
        const ghostY = py - 24 - Math.sin(now / 420 + seed) * 7;
        const ghostAlpha = 0.72 + Math.sin(now / 300 + seed) * 0.14;
        this.ctx.save();
        const aura = this.ctx.createRadialGradient(ghostX, ghostY, 2, ghostX, ghostY, 20);
        aura.addColorStop(0, 'rgba(186, 230, 253, 0.52)');
        aura.addColorStop(1, 'rgba(186, 230, 253, 0)');
        this.ctx.fillStyle = aura;
        this.ctx.beginPath();
        this.ctx.arc(ghostX, ghostY, 20, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.globalAlpha = ghostAlpha;
        this.ctx.fillStyle = '#e0f2fe';
        this.ctx.beginPath();
        this.ctx.arc(ghostX, ghostY - 2, 8.5, Math.PI, 0);
        this.ctx.lineTo(ghostX + 8.5, ghostY + 7.5);
        const wave = Math.sin(now / 180 + seed) * 1.8;
        this.ctx.lineTo(ghostX + 4.2, ghostY + 5 + wave);
        this.ctx.lineTo(ghostX, ghostY + 8.5 - wave);
        this.ctx.lineTo(ghostX - 4.2, ghostY + 5 + wave);
        this.ctx.lineTo(ghostX - 8.5, ghostY + 7.5);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.strokeStyle = '#7dd3fc';
        this.ctx.lineWidth = 1.1;
        this.ctx.stroke();

        this.ctx.fillStyle = '#0f172a';
        this.ctx.fillRect(ghostX - 4.2, ghostY - 3, 2, 2.6);
        this.ctx.fillRect(ghostX + 2.2, ghostY - 3, 2, 2.6);
        this.ctx.beginPath();
        this.ctx.arc(ghostX, ghostY + 1.8, 1.6, 0, Math.PI * 2);
        this.ctx.fill();

        for (let i = 0; i < 3; i++) {
          const wt = ((now / 1000) + i * 0.33 + seed * 0.1) % 1;
          const wy = py + 2 - wt * 28;
          const wx = px + 12 + Math.sin(wt * 6 + i) * 5;
          this.ctx.globalAlpha = (1 - wt) * 0.6;
          this.ctx.fillStyle = '#bae6fd';
          this.ctx.fillRect(wx - 1.2, wy - 1.2, 2.4, 2.4);
        }
        this.ctx.restore();
      } else {
        // 2배 크기에 맞춘 안정적인 발밑 타원 그림자
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        this.ctx.beginPath();
        this.ctx.ellipse(px + 12, py + 29, 15, 5, 0, 0, Math.PI * 2);
        this.ctx.fill();

        let lvlFx = p._levelUpFx;
        if (lvlFx && (now - lvlFx.startAt) >= lvlFx.duration) {
          p._levelUpFx = null;
          lvlFx = null;
        }
        if (lvlFx) {
          this.renderLevelUpEffectBack(this.ctx, px, py, lvlFx, now);
        }

        // === 👩‍🏫 선생님 전용 아메시스트 다이아 전설 오라 & 학생 프리즘 크리스탈 전설 오라 (뒷쪽 발광) ===
        const champInfo = !isTeacher ? this.getChampionAuraInfo(p, isLocal) : null;
        const champAura = champInfo ? champInfo.type : null;
        const champRank = champInfo ? champInfo.rank : 1;
        const appPd = window.MainApp && window.MainApp.playerData;
        const hasPrismAura = !isTeacher && (isLocal
          ? !!(appPd && appPd.hasMagicGemAura && appPd.magicGemAuraEnabled !== false)
          : !!p.magicGemAura);
        const hasPrismGroundAura = !isTeacher && (isLocal
          ? !!(appPd && appPd.hasMagicGemAura && appPd.magicGemGroundAuraEnabled !== false)
          : !!(p.magicGemGroundAura !== undefined ? p.magicGemGroundAura : p.magicGemAura));
        const showTeacherAura = isTeacher && (isLocal
          ? (!appPd || appPd.teacherAuraEnabled !== false)
          : (p.magicGemAura !== false));
        const showTeacherGroundAura = isTeacher && (isLocal
          ? (!appPd || appPd.teacherGroundAuraEnabled !== false)
          : (p.magicGemGroundAura !== false));
        const teacherBodyStyle = isTeacher
          ? (isLocal ? ((appPd && appPd.teacherAuraStyle === 'prism') ? 'prism' : 'teacher') : (p.teacherAuraStyle === 'prism' ? 'prism' : 'teacher'))
          : 'teacher';
        const teacherGroundStyle = isTeacher
          ? (isLocal ? ((appPd && appPd.teacherGroundAuraStyle === 'prism') ? 'prism' : 'teacher') : (p.teacherGroundAuraStyle === 'prism' ? 'prism' : 'teacher'))
          : 'teacher';
        const rawWeaponId = (p && p.gear && p.gear.weapon) || null;
        const weaponEnhLv = (!isTeacher && (rawWeaponId === 'equip_immortal_blade' || rawWeaponId === 'equip_omr_wand'))
          ? (isLocal
            ? (window.MainApp && typeof window.MainApp.getWeaponEnhanceLevel === 'function' ? window.MainApp.getWeaponEnhanceLevel(rawWeaponId) : 0)
            : Math.max(0, Math.min(9, Math.floor(Number(p.weaponEnhancements && p.weaponEnhancements[rawWeaponId]) || 0))))
          : 0;
        if (isTeacher) {
          const tGoldGround = showTeacherGroundAura && teacherGroundStyle === 'teacher';
          const tGoldBody = showTeacherAura && teacherBodyStyle === 'teacher';
          const tPrismGround = showTeacherGroundAura && teacherGroundStyle === 'prism';
          const tPrismBody = showTeacherAura && teacherBodyStyle === 'prism';
          if (tGoldGround || tGoldBody) {
            this.renderTeacherGoldenAura(px, py, now, tGoldGround, tGoldBody);
          }
          if (tPrismGround || tPrismBody) {
            this.renderPrismCrystalAuraBack(px, py, now, tPrismGround, tPrismBody);
          }
        } else {
          if (hasPrismAura || hasPrismGroundAura) {
            this.renderPrismCrystalAuraBack(px, py, now, hasPrismGroundAura, hasPrismAura);
          }
          if (weaponEnhLv >= 1) {
            this.renderWeaponEnhanceAuraBack(px, py, weaponEnhLv, now);
          }
          if (champAura) {
            this.renderChampionGroundAura(px, py, champAura, now, champRank);
          }
        }

        const lvlT = lvlFx ? (now - lvlFx.startAt) / lvlFx.duration : 1;
        const lvlHopY = (lvlFx && lvlT < 0.36) ? -Math.sin((lvlT / 0.36) * Math.PI) * 8 : 0;
        if (sprite) {
          p._lastSprite = sprite;
          p._lastDrawW = drawW;
          p._lastDrawH = drawH;
          this.ctx.drawImage(sprite, drawX, drawY + lvlHopY, drawW, drawH);
        }

        // === 🐤 나태신 워터파크 구역: 학생 캐릭터 오리튜브 자동 장착 & 물보라 이펙트 ===
        if (this.player && this.player.room === 'playground' && !isFallen) {
          const isSlothActive = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.active) &&
            !(window.BrawlBall && window.BrawlBall.match) &&
            this.getCurrentSoccerBossKind && this.getCurrentSoccerBossKind() === 'sloth_titan';
          if (isSlothActive) {
            const bx = 18 * 32 + 16;
            const by = 35 * 32 + 16;
            const pDist = Math.hypot((px + 12) - bx, (py + 16) - by);
            if (pDist <= 340) {
              const duckBob = Math.sin(now / 180 + (isLocal ? 0 : 2.1)) * 2.8;
              this.ctx.save();
              this.ctx.translate(px + 12, py + 18 + duckBob);

              // 튜브 몸체 (노란 도넛)
              this.ctx.fillStyle = '#facc15';
              this.ctx.strokeStyle = '#ca8a04';
              this.ctx.lineWidth = 2.5;
              this.ctx.beginPath();
              this.ctx.ellipse(0, 0, 19, 9.5, 0, 0, Math.PI * 2);
              this.ctx.fill();
              this.ctx.stroke();

              // 귀여운 오리 머리
              this.ctx.beginPath();
              this.ctx.arc(14, -3, 6.5, 0, Math.PI * 2);
              this.ctx.fill();
              this.ctx.stroke();

              // 주황색 오리 부리
              this.ctx.fillStyle = '#f97316';
              this.ctx.beginPath();
              this.ctx.ellipse(19, -2, 4.2, 2.2, 0, 0, Math.PI * 2);
              this.ctx.fill();

              // 오리 눈
              this.ctx.fillStyle = '#0f172a';
              this.ctx.beginPath();
              this.ctx.arc(15, -4, 1.4, 0, Math.PI * 2);
              this.ctx.fill();
              this.ctx.restore();

              // 발밑 첨벙 수면 링
              const splashR = 12 + ((now / 32 + (isLocal ? 0 : 25)) % 16);
              const splashA = Math.max(0, 1 - (splashR - 12) / 16) * 0.75;
              this.ctx.save();
              this.ctx.strokeStyle = `rgba(103, 232, 249, ${splashA})`;
              this.ctx.lineWidth = 1.8;
              this.ctx.beginPath();
              this.ctx.ellipse(px + 12, py + 28, splashR, splashR * 0.45, 0, 0, Math.PI * 2);
              this.ctx.stroke();
              this.ctx.restore();

              // 머리 위 💤 꾸벅.. 수면방울
              const zOffset = (now / 42 + (isLocal ? 0 : 15)) % 18;
              this.ctx.save();
              this.ctx.fillStyle = '#fde047';
              this.ctx.font = '900 11px sans-serif';
              this.ctx.textAlign = 'center';
              this.ctx.fillText('💤 꾸벅..', px + 12, plateY - 8 - zOffset * 0.4);
              this.ctx.restore();
            }
          }
        }
        if (lvlFx) {
          this.renderLevelUpEffectFront(this.ctx, px, py, lvlFx, now);
        }
        if (isTeacher) {
          if (showTeacherAura) {
            if (teacherBodyStyle === 'prism') {
              this.renderPrismCrystalAuraFront(px, py, now);
            } else {
              this.renderTeacherDiamondFront(px, py, now);
            }
          }
        } else {
          if (hasPrismAura) {
            this.renderPrismCrystalAuraFront(px, py, now);
          }
          if (weaponEnhLv >= 1) {
            this.renderWeaponEnhanceSparksFront(px, py, weaponEnhLv, now);
          }
        }
        if (champAura) {
          this.renderChampionSparks(px, py, champAura, now, champRank);
        }
      }
    } catch (sprErr) {
      console.warn('[Engine] renderPlayer sprite draw fallback:', sprErr);
    }
    this.ctx.restore();

    const hasAftereffect = !isFallen && !isTeacher && !!(p.aftereffectUntil && now < p.aftereffectUntil);
    if (hasAftereffect) {
      // 🤕 기절 후유증 어지럼 링 + 땀방울
      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(192, 132, 252, 0.78)';
      this.ctx.lineWidth = 1.4;
      this.ctx.beginPath();
      this.ctx.ellipse(px + 12, py - 21, 13, 4.2, 0, 0, Math.PI * 2);
      this.ctx.stroke();
      for (let i = 0; i < 2; i++) {
        const a = now / 260 + i * Math.PI;
        const sx = px + 12 + Math.cos(a) * 13;
        const sy = py - 21 + Math.sin(a) * 4.2;
        this.ctx.fillStyle = i === 0 ? '#e879f9' : '#fde047';
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        this.ctx.fill();
      }
      const dropY = py - 11 + ((now / 45) % 8);
      this.ctx.fillStyle = '#38bdf8';
      this.ctx.beginPath();
      this.ctx.arc(px + 25, dropY, 2.2, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Nameplate & Crown (2배 캐릭터 높이에 맞춰 머리 위로 배치)
    const name = p.name || '학생';
    const plateY = py - 32;
    const title = p.equippedTitle;
    const champAuraName = (!isFallen && !isTeacher && !hasAftereffect) ? this.getChampionAuraType(p, isLocal) : null;
    const hasPrismNameAura = (!isFallen && !isTeacher && !hasAftereffect && !champAuraName) && (isLocal
      ? !!(window.MainApp && window.MainApp.playerData && window.MainApp.playerData.hasMagicGemAura && window.MainApp.playerData.magicGemAuraEnabled !== false)
      : !!p.magicGemAura);
    const champPrefix = champAuraName === 'flame'
      ? '👑 '
      : (champAuraName === 'lightning' ? '⚡ ' : (champAuraName === 'rainbow' ? '🌈 ' : (hasPrismNameAura ? '💎 ' : '')));
    const displayName = isFallen
      ? `💀 [기절] ${name}`
      : (hasAftereffect ? `🤕 ${title ? `[${title}] ` : ''}${name}` : `${champPrefix}${title ? `[${title}] ` : ''}${name}`);
    const brawlTeam = (this.player.room === 'playground' && window.BrawlBall && typeof window.BrawlBall.getPlayerTeam === 'function')
      ? window.BrawlBall.getPlayerTeam(p, isLocal)
      : null;
    const finalDisplayName = brawlTeam ? `${brawlTeam === 'blue' ? '🔵' : '🔴'} ${displayName}` : displayName;
    const plateBgColor = isFallen
      ? 'rgba(153, 27, 27, 0.96)'
      : (hasAftereffect
        ? 'rgba(88, 28, 135, 0.94)'
        : (brawlTeam === 'blue'
          ? 'rgba(30, 58, 138, 0.96)'
          : (brawlTeam === 'red'
            ? 'rgba(153, 27, 27, 0.96)'
            : (isTeacher
              ? 'rgba(180, 83, 9, 0.96)'
              : (champAuraName === 'flame'
                ? 'rgba(127, 29, 29, 0.95)'
                : (champAuraName === 'lightning'
                  ? 'rgba(12, 74, 110, 0.95)'
                  : (champAuraName === 'rainbow'
                    ? 'rgba(88, 28, 135, 0.95)'
                    : (isLocal ? 'rgba(185, 28, 28, 0.96)' : 'rgba(15, 23, 42, 0.92)'))))))));
    const plateBorderColor = isFallen
      ? '#f87171'
      : (hasAftereffect
        ? '#c084fc'
        : (brawlTeam === 'blue'
          ? '#60a5fa'
          : (brawlTeam === 'red'
            ? '#f87171'
            : (isTeacher
              ? '#fde047'
              : (champAuraName === 'flame'
                ? '#fbbf24'
                : (champAuraName === 'lightning'
                  ? '#38bdf8'
                  : (champAuraName === 'rainbow'
                    ? '#e879f9'
                    : (isLocal ? '#fca5a5' : '#94a3b8'))))))));

    this.drawSharpLabel(px + 12, plateY, finalDisplayName, {
      bgColor: plateBgColor,
      borderColor: plateBorderColor,
      textColor: isFallen ? '#fca5a5' : (champAuraName === 'flame' ? '#fef08a' : '#ffffff'),
      fontSize: 12.5,
      paddingX: 10,
      height: 21
    });

    if (p.stunnedUntil && now < p.stunnedUntil) {
      this.drawSharpLabel(px + 12, plateY - 18, '⚡ 1초 마비!', {
        bgColor: 'rgba(234, 88, 12, 0.95)',
        borderColor: '#fde047',
        borderWidth: 1.5,
        textColor: '#ffffff',
        fontSize: 10,
        paddingX: 6,
        height: 16
      });
    }

    // Chat speech bubble if active
    if (p.chatBubble && Date.now() < p.chatBubbleExpires) {
      const bubbleStyle = p.chatBubbleStyle || (p.isTeacher ? 'crown' : 'default');
      this.renderChatBubble(px + 12, plateY - 16, p.chatBubble, bubbleStyle, p.chatBubbleCreatedAt || 0);
    }
  }

  getChampionAuraInfo(p, isLocal) {
    if (!p || p.isTeacher || p.studentId === '교사' || p.isFallen || (p.hp !== undefined && p.hp <= 0)) return null;
    const dc = window.MainApp && window.MainApp.dailyChatChampions;
    if (!dc) return null;
    const sid = String((isLocal ? (window.MainApp?.playerData?.studentId || p.studentId) : p.studentId) || '').trim();
    const nm = String(p.name || '').trim();
    const matches = (champ) => {
      if (!champ) return false;
      if (sid && champ.studentId) return String(champ.studentId).trim() === sid;
      return !!(nm && champ.name && String(champ.name).trim() === nm);
    };
    const srvList = Array.isArray(dc.serverTop3) && dc.serverTop3.length > 0 ? dc.serverTop3 : (dc.serverRank1 ? [dc.serverRank1] : []);
    const arList = Array.isArray(dc.acidRainTop3) && dc.acidRainTop3.length > 0 ? dc.acidRainTop3 : (dc.acidRainRank1 ? [dc.acidRainRank1] : []);
    const upList = Array.isArray(dc.uphillTop3) && dc.uphillTop3.length > 0 ? dc.uphillTop3 : (dc.uphillRank1 ? [dc.uphillRank1] : []);
    for (let r = 0; r < 3; r++) {
      if (matches(srvList[r])) return { type: 'flame', rank: r + 1 };
      if (matches(arList[r])) return { type: 'lightning', rank: r + 1 };
      if (matches(upList[r])) return { type: 'rainbow', rank: r + 1 };
    }
    return null;
  }

  getChampionAuraType(p, isLocal) {
    const info = this.getChampionAuraInfo(p, isLocal);
    return info ? info.type : null;
  }

  renderChampionGroundAura(px, py, auraType, now, rank = 1) {
    const cx = px + 12;
    const fy = py + 24;
    const t = now * 0.001;
    const scale = rank === 1 ? 1.35 : (rank === 2 ? 1.0 : 0.85);
    const alphaMult = rank === 1 ? 1.0 : (rank === 2 ? 0.88 : 0.70);
    const pulse = (1 + Math.sin(t * 4.5) * 0.07) * scale;
    this.ctx.save();
    this.ctx.globalAlpha = alphaMult;
    const grad = this.ctx.createRadialGradient(cx, fy, 4 * scale, cx, fy, 36 * pulse);
    if (auraType === 'flame') {
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.50)');
      grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.28)');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    } else if (auraType === 'lightning') {
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.50)');
      grad.addColorStop(0.6, 'rgba(14, 165, 233, 0.25)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else {
      grad.addColorStop(0, 'rgba(192, 132, 252, 0.48)');
      grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.24)');
      grad.addColorStop(1, 'rgba(192, 132, 252, 0)');
    }
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.ellipse(cx, fy, 36 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = auraType === 'flame' ? '#fb923c' : (auraType === 'lightning' ? '#38bdf8' : '#e879f9');
    this.ctx.lineWidth = rank === 1 ? 2.3 : (rank === 2 ? 1.8 : 1.5);
    this.ctx.beginPath();
    this.ctx.ellipse(cx, fy, 27 * pulse, 10.5 * pulse, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    if (rank <= 2) {
      this.ctx.strokeStyle = auraType === 'flame' ? '#fde047' : (auraType === 'lightning' ? '#bae6fd' : '#67e8f9');
      this.ctx.lineWidth = 1.4;
      this.ctx.beginPath();
      this.ctx.ellipse(cx, fy, 19 * pulse, 7.2 * pulse, 0, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    this.ctx.restore();
  }

  renderChampionSparks(px, py, auraType, now, rank = 1) {
    const cx = px + 12;
    const fy = py + 24;
    const t = now * 0.001;
    const sparkCount = rank === 1 ? 10 : (rank === 2 ? 7 : 4);
    const alphaMult = rank === 1 ? 1.0 : (rank === 2 ? 0.86 : 0.68);
    const maxRise = rank === 1 ? 62 : (rank === 2 ? 48 : 36);
    const radMult = rank === 1 ? 1.25 : (rank === 2 ? 1.0 : 0.85);
    this.ctx.save();
    for (let i = 0; i < sparkCount; i++) {
      const phase = (t * (0.55 + (i % 3) * 0.14) + i / sparkCount) % 1;
      const ang = (i / sparkCount) * Math.PI * 2 - t * 2.0;
      const rad = (15 + (i % 3) * 4) * radMult * (1 - phase * 0.3);
      const sx = cx + Math.cos(ang) * rad;
      const sy = fy - phase * maxRise;
      const alpha = Math.max(0, 1 - phase) * alphaMult;
      if (auraType === 'flame') {
        this.ctx.fillStyle = phase < 0.4 ? `rgba(254, 240, 138, ${alpha})` : `rgba(239, 68, 68, ${alpha})`;
      } else if (auraType === 'lightning') {
        this.ctx.fillStyle = phase < 0.4 ? `rgba(224, 242, 254, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
      } else {
        const hue = Math.round((t * 120 + i * 45) % 360);
        this.ctx.fillStyle = `hsla(${hue}, 95%, 70%, ${alpha})`;
      }
      this.ctx.beginPath();
      this.ctx.arc(sx, sy, (rank === 1 ? 2.5 : 2.1) * (1 - phase * 0.4), 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.restore();
  }

  renderOtherPlayer(p) {
    this.renderPlayer(p, false);
  }

  setActiveTreasureChest(data) {
    if (data && data.active && data.chestId && (!data.expiresAt || Date.now() < Number(data.expiresAt))) {
      this.activeTreasureChest = data;
    } else {
      this.activeTreasureChest = null;
    }
  }

  isTreasureChestInCurrentMap(chest) {
    if (!chest || !chest.active || !this.player) return false;
    if (chest.expiresAt && Date.now() >= Number(chest.expiresAt)) return false;
    if (chest.room === 'hallway') {
      return this.player.room === 'hallway' && Number(this.player.floor) === Number(chest.floor);
    }
    return this.player.room === chest.room;
  }

  renderTreasureChest() {
    if (!this.isTreasureChestInCurrentMap(this.activeTreasureChest)) return;
    const tc = this.activeTreasureChest;
    const cx = Number(tc.x) * 32;
    const cy = Number(tc.y) * 32;
    const now = Date.now();

    this.ctx.save();
    // Pulsing golden floor aura
    const pulse = 20 + Math.sin(now * 0.006) * 5;
    const aura = this.ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse + 10);
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
    aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
    this.ctx.fillStyle = aura;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, pulse + 10, 0, Math.PI * 2);
    this.ctx.fill();

    // Floating sparkle particles
    for (let i = 0; i < 4; i++) {
      const ph = ((now * 0.002 + i * 0.25) % 1);
      const sx = cx + Math.cos(now * 0.003 + i * 1.57) * 18;
      const sy = cy + 6 - ph * 26;
      this.ctx.globalAlpha = Math.max(0, 1 - ph);
      this.ctx.fillStyle = '#fde047';
      this.ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }
    this.ctx.globalAlpha = 1;

    // Pixel treasure chest body & gold lid
    const bob = Math.sin(now * 0.005) * 1.5;
    this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(cx, cy + 12, 16, 5, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(cx - 14, cy - 6 + bob, 28, 16);
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fillRect(cx - 15, cy - 13 + bob, 30, 8);
    this.ctx.strokeStyle = '#fef08a';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(cx - 14, cy - 13 + bob, 28, 23);
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(cx - 3, cy - 7 + bob, 6, 7);

    // Overhead mini label
    this.ctx.font = '800 11px "Pretendard", "Malgun Gothic", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    this.ctx.beginPath();
    this.ctx.roundRect(cx - 42, cy - 34 + bob, 84, 16, 6);
    this.ctx.fill();
    this.ctx.fillStyle = '#fde047';
    this.ctx.fillText('🎁 비밀 보물상자', cx, cy - 22.5 + bob);
    this.ctx.restore();
  }

  // ========================================================
  // ✨ 교사 전용 질주 황금빛 별가루 이펙트 시스템
  // (오직 교사 계정이 Shift 질주할 때만 발밑에 반짝이는 황금빛 십자별 파티클 발생)
  // ========================================================
  updateTeacherDashParticles() {
    // 방/층 변경 시 이전 구역 좌표에 남은 파티클 즉시 제거
    const curLocKey = `${this.player ? this.player.floor : 7}_${this.player ? this.player.room : 'hallway'}`;
    if (this._lastParticleLocKey && this._lastParticleLocKey !== curLocKey) {
      this.teacherDashParticles = [];
    }
    this._lastParticleLocKey = curLocKey;

    // 1. 내 캐릭터가 교사 계정이고 질주 중이며 이동 중일 때 파티클 방출
    if (this.player && this.player.isTeacher && this.player.isDashing && this.player.isMoving) {
      const pColors = ['#fef08a', '#fde047', '#fbbf24', '#f59e0b', '#ffffff'];
      const spawnCount = Math.random() < 0.7 ? 2 : 1;
      for (let i = 0; i < spawnCount; i++) {
        const spawnX = this.player.x + 12 + (Math.random() * 14 - 7);
        const spawnY = this.player.y + 27 + (Math.random() * 6 - 3);

        let oppX = 0;
        let oppY = 0;
        if (this.player.direction === 'left') oppX = 1.0;
        else if (this.player.direction === 'right') oppX = -1.0;
        if (this.player.direction === 'up') oppY = 1.0;
        else if (this.player.direction === 'down') oppY = -1.0;

        const vx = oppX * (Math.random() * 1.3 + 0.4) + (Math.random() - 0.5) * 1.0;
        const vy = oppY * (Math.random() * 1.3 + 0.4) - (Math.random() * 0.9 + 0.3);

        const maxLife = Math.floor(Math.random() * 10) + 18;
        this.teacherDashParticles.push({
          x: spawnX,
          y: spawnY,
          vx: vx,
          vy: vy,
          size: Math.random() * 3.5 + 2.5,
          color: pColors[Math.floor(Math.random() * pColors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.28,
          life: maxLife,
          maxLife: maxLife
        });
      }
    }

    // 2. 다른 플레이어 중 교사 계정이 질주 중일 때도 동기화 연출
    const now = Date.now();
    for (const id in this.otherPlayers) {
      const op = this.otherPlayers[id];
      if (op && op.isTeacher && op.isDashing && (now - (op.lastMoveAt || 0) < 180)) {
        const pColors = ['#fef08a', '#fde047', '#fbbf24', '#f59e0b', '#ffffff'];
        const spawnX = op.x + 12 + (Math.random() * 14 - 7);
        const spawnY = op.y + 27 + (Math.random() * 6 - 3);
        const maxLife = 20;
        this.teacherDashParticles.push({
          x: spawnX,
          y: spawnY,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -Math.random() * 1.1 - 0.3,
          size: Math.random() * 3.2 + 2.2,
          color: pColors[Math.floor(Math.random() * pColors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.25,
          life: maxLife,
          maxLife: maxLife
        });
      }
    }

    // 3. 물리 연산 및 수명 감소
    for (let i = this.teacherDashParticles.length - 1; i >= 0; i--) {
      const p = this.teacherDashParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.rotation += p.rotSpeed;
      p.life--;
      if (p.life <= 0) {
        this.teacherDashParticles.splice(i, 1);
      }
    }

    // 최대 파티클 수 제한 (퍼포먼스 보호)
    if (this.teacherDashParticles.length > 120) {
      this.teacherDashParticles.splice(0, this.teacherDashParticles.length - 120);
    }
  }

  // ========================================================
  // ✨ 교사 전용 질주 황금빛 별가루 이펙트 렌더러
  // ========================================================
  renderTeacherDashParticles() {
    if (!this.teacherDashParticles || this.teacherDashParticles.length === 0) return;
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < this.teacherDashParticles.length; i++) {
      const p = this.teacherDashParticles[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      const scale = (p.life > p.maxLife * 0.75)
        ? ((p.maxLife - p.life) / (p.maxLife * 0.25)) // 팝인 스케일
        : (p.life / (p.maxLife * 0.75)); // 페이드아웃 스케일
      const currentSize = p.size * Math.max(0.2, scale);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = alpha;

      // 1. 은은한 황금빛 구체 글로우 후광 (Golden Halo)
      const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, currentSize * 2.2);
      glowGrad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      glowGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.3)');
      glowGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(0, 0, currentSize * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. 반짝반짝 4-Point 황금 십자별 (✦ Starburst)
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -currentSize);
      ctx.quadraticCurveTo(0, 0, currentSize * 0.28, 0);
      ctx.quadraticCurveTo(0, 0, 0, currentSize);
      ctx.quadraticCurveTo(0, 0, -currentSize * 0.28, 0);
      ctx.quadraticCurveTo(0, 0, 0, -currentSize);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-currentSize, 0);
      ctx.quadraticCurveTo(0, 0, 0, currentSize * 0.28);
      ctx.quadraticCurveTo(0, 0, currentSize, 0);
      ctx.quadraticCurveTo(0, 0, 0, -currentSize * 0.28);
      ctx.quadraticCurveTo(0, 0, -currentSize, 0);
      ctx.closePath();
      ctx.fill();

      // 3. 별 중심부 화이트 다이아몬드 코어 글린트
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1, currentSize * 0.32), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  // ========================================================
  // 👟 신발 티어별 Shift 질주 트레일 & 5티어 전용 잔상 시스템
  // (1티어: 흰 먼지, 2티어: 바람선, 3티어: 청동 스파크, 4티어: 푸른 바람선+별(잔상 없음), 5티어: 홍련·황금 잔상+불꽃)
  // ========================================================
  getTintedGhostSprite(srcSprite, tintColor) {
    if (!srcSprite) return null;
    if (!this.ghostSpriteCache) this.ghostSpriteCache = new Map();
    let perTint = this.ghostSpriteCache.get(tintColor);
    if (!perTint) {
      if (this.ghostSpriteCache.size > 12) this.ghostSpriteCache.clear();
      perTint = new WeakMap();
      this.ghostSpriteCache.set(tintColor, perTint);
    }
    const hit = perTint.get(srcSprite);
    if (hit) return hit;

    const c = document.createElement('canvas');
    c.width = srcSprite.width;
    c.height = srcSprite.height;
    const g = c.getContext('2d');
    g.drawImage(srcSprite, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = tintColor;
    g.fillRect(0, 0, c.width, c.height);
    perTint.set(srcSprite, c);
    return c;
  }

  getShoeTierForRunner(runner) {
    if (!runner) return null;
    const eqShoes = (runner === this.player && window.MainApp && window.MainApp.playerData && window.MainApp.playerData.equipment && window.MainApp.playerData.equipment.shoes)
      ? window.MainApp.playerData.equipment.shoes.item
      : null;
    const shoeId = (runner.gear && runner.gear.shoes) || eqShoes || '';
    if (shoeId.includes('immortal')) return 'immortal';
    if (shoeId.includes('heritage')) return 'heritage';
    if (shoeId.includes('bronze')) return 'bronze';
    if (shoeId.includes('leather')) return 'leather';
    if (shoeId.includes('samdidas') || runner.hasRunningShoes) return 'samdidas';
    return null;
  }

  updateShoeDashEffects() {
    if (!this.shoeDashParticles) this.shoeDashParticles = [];
    if (!this.shoeDashGhosts) this.shoeDashGhosts = [];

    const curLocKey = `${this.player ? this.player.floor : 7}_${this.player ? this.player.room : 'hallway'}`;
    if (this._lastShoeFxLocKey !== curLocKey) {
      this._lastShoeFxLocKey = curLocKey;
      this.shoeDashParticles = [];
      this.shoeDashGhosts = [];
    }

    const now = Date.now();
    const runners = [];
    if (this.player && !this.player.isTeacher && this.player.isDashing && this.player.isMoving && !this.player.isFallen) {
      runners.push(this.player);
    }
    for (const id in this.otherPlayers) {
      const op = this.otherPlayers[id];
      if (op && !op.isTeacher && op.isDashing && !op.isFallen && (now - (op.lastMoveAt || 0) < 180)) {
        runners.push(op);
      }
    }

    for (let i = 0; i < runners.length; i++) {
      const rn = runners[i];
      const tier = this.getShoeTierForRunner(rn);
      if (!tier) continue;

      let oppX = 0;
      let oppY = 0;
      if (rn.direction === 'left') oppX = 1;
      else if (rn.direction === 'right') oppX = -1;
      if (rn.direction === 'up') oppY = 1;
      else if (rn.direction === 'down') oppY = -1;

      const footX = rn.x + 12 + oppX * 4;
      const footY = rn.y + 27;

      // Tier 5 (불멸의 에어 농구화) EXCLUSIVE Silhouette Afterimage (Tier 4 has NO afterimage)
      if (tier === 'immortal' && rn._lastSprite && (!rn._lastGhostAt || (now - rn._lastGhostAt) >= 60)) {
        rn._lastGhostAt = now;
        rn._ghostFlip = ((rn._ghostFlip || 0) + 1) % 2;
        const tint = rn._ghostFlip === 0 ? 'rgba(244, 63, 94, 0.78)' : 'rgba(251, 191, 36, 0.78)';
        const tinted = this.getTintedGhostSprite(rn._lastSprite, tint);
        if (tinted) {
          const drawW = rn._lastDrawW || 48;
          const drawH = rn._lastDrawH || 64;
          this.shoeDashGhosts.push({
            sprite: tinted,
            x: Math.round(rn.x + 12 - drawW / 2),
            y: Math.round(rn.y + 29 - 54),
            w: drawW,
            h: drawH,
            life: 16,
            maxLife: 16
          });
        }
      }

      if (rn._lastShoeFxAt && (now - rn._lastShoeFxAt) < 46) continue;
      rn._lastShoeFxAt = now;

      if (tier === 'samdidas') {
        this.shoeDashParticles.push({
          kind: 'puff',
          x: footX + (Math.random() - 0.5) * 8,
          y: footY + (Math.random() - 0.5) * 4,
          vx: oppX * (0.45 + Math.random() * 0.4) + (Math.random() - 0.5) * 0.35,
          vy: oppY * 0.35 - 0.25 - Math.random() * 0.3,
          size: 3.5 + Math.random() * 2.0,
          color: 'rgba(241, 245, 249, 0.85)',
          life: 18,
          maxLife: 18
        });
      } else if (tier === 'leather') {
        const horiz = (oppX !== 0);
        this.shoeDashParticles.push({
          kind: 'streak',
          x: footX + (Math.random() - 0.5) * 10,
          y: rn.y + 10 + Math.random() * 18,
          vx: oppX * 1.15 + (Math.random() - 0.5) * 0.2,
          vy: oppY * 1.15 + (Math.random() - 0.5) * 0.2,
          dx: horiz ? (oppX * -12) : 0,
          dy: horiz ? 0 : (oppY * -12),
          size: 2,
          color: Math.random() < 0.5 ? '#67e8f9' : '#e2e8f0',
          life: 14,
          maxLife: 14
        });
      } else if (tier === 'bronze') {
        for (let k = 0; k < 2; k++) {
          this.shoeDashParticles.push({
            kind: 'spark',
            x: footX + (Math.random() - 0.5) * 8,
            y: footY + (Math.random() - 0.5) * 4,
            vx: oppX * (0.9 + Math.random() * 0.9) + (Math.random() - 0.5) * 0.9,
            vy: oppY * (0.6 + Math.random() * 0.6) - 0.4 - Math.random() * 0.9,
            size: k === 0 ? 3.2 : 2.4,
            color: k === 0 ? '#fbbf24' : '#fef08a',
            life: 16,
            maxLife: 16
          });
        }
      } else if (tier === 'heritage') {
        // 4티어: 잔상 대신 상쾌한 로열블루/스카이블루 바람선 + 4각 별빛
        const horiz = (oppX !== 0);
        this.shoeDashParticles.push({
          kind: 'streak',
          x: rn.x + 12 + (Math.random() - 0.5) * 14,
          y: rn.y + 6 + Math.random() * 20,
          vx: oppX * 1.45,
          vy: oppY * 1.45,
          dx: horiz ? (oppX * -16) : 0,
          dy: horiz ? 0 : (oppY * -16),
          size: 2.2,
          color: Math.random() < 0.55 ? '#38bdf8' : '#93c5fd',
          life: 15,
          maxLife: 15
        });
        this.shoeDashParticles.push({
          kind: 'star',
          x: footX + (Math.random() - 0.5) * 12,
          y: footY - 4 + (Math.random() - 0.5) * 8,
          vx: oppX * 0.6 + (Math.random() - 0.5) * 0.5,
          vy: -0.35 - Math.random() * 0.45,
          size: 3.2,
          color: Math.random() < 0.5 ? '#67e8f9' : '#ffffff',
          life: 16,
          maxLife: 16
        });
      } else if (tier === 'immortal') {
        const fCols = ['#f43f5e', '#fbbf24', '#fef08a'];
        for (let k = 0; k < 2; k++) {
          this.shoeDashParticles.push({
            kind: 'flame',
            x: footX + (Math.random() - 0.5) * 12,
            y: footY - Math.random() * 10,
            vx: oppX * (0.7 + Math.random() * 0.7) + (Math.random() - 0.5) * 0.6,
            vy: -0.55 - Math.random() * 0.9,
            size: k === 0 ? 3.8 : 2.8,
            color: fCols[Math.floor(Math.random() * fCols.length)],
            life: 20,
            maxLife: 20
          });
        }
      }
    }

    for (let i = this.shoeDashGhosts.length - 1; i >= 0; i--) {
      const gh = this.shoeDashGhosts[i];
      gh.life--;
      if (gh.life <= 0) this.shoeDashGhosts.splice(i, 1);
    }
    if (this.shoeDashGhosts.length > 24) {
      this.shoeDashGhosts.splice(0, this.shoeDashGhosts.length - 24);
    }

    for (let i = this.shoeDashParticles.length - 1; i >= 0; i--) {
      const p = this.shoeDashParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life--;
      if (p.life <= 0) this.shoeDashParticles.splice(i, 1);
    }
    if (this.shoeDashParticles.length > 140) {
      this.shoeDashParticles.splice(0, this.shoeDashParticles.length - 140);
    }
  }

  renderShoeDashEffects() {
    const ctx = this.ctx;
    if (this.shoeDashGhosts && this.shoeDashGhosts.length > 0) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (let i = 0; i < this.shoeDashGhosts.length; i++) {
        const gh = this.shoeDashGhosts[i];
        ctx.globalAlpha = Math.max(0, (gh.life / gh.maxLife) * 0.5);
        ctx.drawImage(gh.sprite, gh.x, gh.y, gh.w, gh.h);
      }
      ctx.restore();
    }

    if (!this.shoeDashParticles || this.shoeDashParticles.length === 0) return;
    ctx.save();
    for (let i = 0; i < this.shoeDashParticles.length; i++) {
      const p = this.shoeDashParticles[i];
      const pr = 1 - (p.life / p.maxLife);
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      if (p.kind === 'puff') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.7 + pr * 0.6), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'streak') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.dx, p.y + p.dy);
        ctx.stroke();
      } else if (p.kind === 'star') {
        const r = p.size;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - r, p.y - 0.8, r * 2, 1.6);
        ctx.fillRect(p.x - 0.8, p.y - r, 1.6, r * 2);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.restore();
  }

  // ========================================================
  // 🐲 고대 청동 드래곤 / 😈 중간고사 대마왕 / 🐕 케르베로스 / 💀 기말고사 파멸신 / 🦥 방학 직전 나태신 인게임 이펙트 시스템
  // ========================================================
  getCurrentSoccerBossKind(overrideName) {
    const bName = overrideName || (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name) || '';
    if (bName.includes('나태') || bName.includes('방학') || bName.includes('sloth')) return 'sloth_titan';
    if (bName.includes('파멸신') || bName.includes('기말고사') || bName.includes('final_god') || bName.includes('finalgod')) return 'final_god';
    if (bName.includes('대마왕') || bName.includes('중간고사') || bName.includes('demon')) return 'demon';
    if (bName.includes('케르베로스') || bName.includes('3두마수') || bName.includes('cerberus')) return 'cerberus';
    if (!bName || bName.includes('드래곤') || bName.includes('dragon') || bName.includes('골렘')) return 'dragon';
    return null;
  }

  triggerDragonLanding(bx, by, forceKind) {
    if (!this.dragonFx) return;
    const kind = forceKind || this.getCurrentSoccerBossKind() || 'dragon';
    this.dragonFx.bossKind = kind;
    this.dragonFx.landingReady = false;
    this.dragonFx.landingActive = true;
    this.dragonFx.landingStartTime = Date.now();
    this.dragonFx.landingDuration = kind === 'sloth_titan' ? 2450 : (kind === 'final_god' ? 2250 : 1500);
    this.dragonFx.landingImpacted = false;
    this.dragonFx.bannerUntil = (kind === 'final_god' || kind === 'sloth_titan') ? 0 : (Date.now() + 3400);
    this.dragonFx.examPapers = [];
    this.dragonFx.glassShards = [];
    this.dragonFx.vacationEmojis = [];

    if (kind === 'sloth_titan' && window.AudioManager && typeof window.AudioManager.playSlothAlarmAndSmash === 'function') {
      window.AudioManager.playSlothAlarmAndSmash();
    } else if (kind === 'final_god' && window.AudioManager && typeof window.AudioManager.playFinalGodSchoolBell === 'function') {
      window.AudioManager.playFinalGodSchoolBell();
    }
  }

  triggerDragonRaidBreath(callback, overrideName) {
    if (!this.dragonFx) {
      if (typeof callback === 'function') callback();
      return;
    }
    if (this.dragonFx.breathActive) return;

    const kind = this.getCurrentSoccerBossKind(overrideName) || this.dragonFx.bossKind || 'dragon';
    this.dragonFx.bossKind = kind;
    this.dragonFx.breathActive = true;
    this.dragonFx.breathStartTime = Date.now();
    this.dragonFx.breathDuration = kind === 'sloth_titan' ? 1320 : (kind === 'final_god' ? 1200 : 880);
    this.dragonFx.breathFired = false;
    this.dragonFx.stampTriggered = false;
    this.dragonFx.breathCallback = callback || null;

    const bx = 18 * 32 + 16;
    const by = 35 * 32 + 16;

    if (kind === 'sloth_titan') {
      if (window.AudioManager && typeof window.AudioManager.playSlothHypnosisAndDopamine === 'function') {
        window.AudioManager.playSlothHypnosisAndDopamine();
      }
      if (typeof this.addFloatingText === 'function') {
        this.addFloatingText('🦥 "하아아암~ 공부는 내일 해... 무한 쇼츠 도파민포 발사~!!"', bx, by - 102, '#fde047', 16);
      }
    } else if (kind === 'final_god') {
      if (window.AudioManager && typeof window.AudioManager.playFinalGodDimensionSlash === 'function') {
        window.AudioManager.playFinalGodDimensionSlash();
      }
      if (typeof this.addFloatingText === 'function') {
        this.addFloatingText('💀 "네놈의 답안지를 공간째로 베어주마!!"', bx, by - 98, '#7dd3fc', 16);
      }
    } else if (kind === 'demon') {
      if (window.AudioManager && typeof window.AudioManager.playDemonSlash === 'function') {
        window.AudioManager.playDemonSlash();
      }
      if (typeof this.addFloatingText === 'function') {
        this.addFloatingText('😈 피빛 채점창 — 0점 참격!!', bx, by - 92, '#f87171', 16);
      }
    } else if (kind === 'cerberus') {
      if (window.AudioManager && typeof window.AudioManager.playCerberusRoar === 'function') {
        window.AudioManager.playCerberusRoar();
      }
      if (typeof this.addFloatingText === 'function') {
        this.addFloatingText('🐕 SPEAK · WRITE · LISTEN 3중 지옥불 브레스!!', bx, by - 84, '#fb923c', 16);
      }
    } else {
      if (window.AudioManager && typeof window.AudioManager.playDragonRoar === 'function') {
        window.AudioManager.playDragonRoar();
      }
      if (typeof this.addFloatingText === 'function') {
        this.addFloatingText('🔥 고대 청동 브레스!!', bx, by - 78, '#fb923c', 16);
      }
    }
  }

  updateDragonEffects() {
    const fx = this.dragonFx;
    if (!fx) return;

    // 운동장이 아닐 때는 이펙트 상태 대기
    if (!this.player || this.player.room !== 'playground') return;

    const now = Date.now();
    const bx = 18 * 32 + 16; // 592
    const by = 35 * 32 + 16; // 1136

    // 현재 축구장 보스가 철수(레이드 종료) 상태이거나 미지원 보스인지 확인
    const isStoppedByTeacher = !!(window.BOSS_CONFIG && window.BOSS_CONFIG.stoppedByTeacher && !window.BOSS_CONFIG.active);
    if (isStoppedByTeacher) {
      fx.breathActive = false;
      fx.breathCallback = null;
      return;
    }

    const currentKind = this.getCurrentSoccerBossKind();
    if (!currentKind) {
      fx.breathActive = false;
      fx.breathCallback = null;
      return;
    }

    const dist = Math.hypot((this.player.x + 12) - bx, (this.player.y + 14) - by);

    // 보스 종류가 바뀐 경우(교사가 새 보스 레이드 오픈 시) 아우라 초기화 및 주변이면 즉시 강림 연출!
    if (fx.bossKind !== currentKind) {
      fx.bossKind = currentKind;
      fx.auraParticles = [];
      if (dist <= 460) {
        this.triggerDragonLanding(bx, by, currentKind);
      } else {
        fx.landingReady = true;
      }
    }

    // 1. 플레이어와 보스 거리 측정 (축구장 진입 시 ① 강림 연출 자동 트리거)
    if (dist > 540) {
      fx.landingReady = true;
    } else if (dist <= 340 && fx.landingReady && !fx.landingActive && !fx.breathActive) {
      this.triggerDragonLanding(bx, by, currentKind);
    }

    // ① 강림(착지/소환) 연출 진행 및 충격 처리
    if (fx.landingActive) {
      const elapsed = now - fx.landingStartTime;
      const progress = Math.min(1, elapsed / fx.landingDuration);
      if (progress >= 0.36 && !fx.landingImpacted) {
        fx.landingImpacted = true;
        fx.shakePower = 18;
        fx.flashAlpha = 0.55;

        if (fx.bossKind === 'sloth_titan') {
          fx.shakePower = 25;
          fx.flashAlpha = 0.58;
          fx.flashColor = '56, 189, 248';
          fx.bannerUntil = now + 3800;
          if (window.AudioManager && typeof window.AudioManager.playSlothTsunamiAndSplash === 'function') {
            window.AudioManager.playSlothTsunamiAndSplash();
          }
          // 3중 에메랄드·황금·핑크 워터파크 물보라 충격파 링
          fx.shockwaves.push({ x: bx, y: by + 24, r: 14, maxR: 220, alpha: 1, color: '#38bdf8', width: 5.5, speed: 5.0 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 8, maxR: 175, alpha: 0.95, color: '#fde047', width: 4.0, speed: 3.8 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 3, maxR: 130, alpha: 0.9, color: '#f472b6', width: 3.0, speed: 2.7 });

          // 48개 에메랄드 물방울 스플래시 + 18개 방학 이모지 폭죽!
          for (let i = 0; i < 48; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.6 + Math.random() * 6.5;
            fx.particles.push({
              x: bx,
              y: by + 18,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.65 - (2.4 + Math.random() * 3.8),
              gravity: 0.14,
              size: 4 + Math.random() * 5,
              alpha: 1,
              decay: 0.015 + Math.random() * 0.014,
              color: i % 3 === 0 ? '#38bdf8' : (i % 2 === 0 ? '#fde047' : '#f472b6')
            });
          }
          const emojis = ['🍉', '🍦', '🏖️', '💤', '📱', '🎮'];
          fx.vacationEmojis = [];
          for (let i = 0; i < 18; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.4 + Math.random() * 5.2;
            fx.vacationEmojis.push({
              x: bx,
              y: by - 6,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.6 - (3.0 + Math.random() * 3.5),
              rot: (Math.random() - 0.5) * 0.6,
              vRot: (Math.random() - 0.5) * 0.12,
              alpha: 1,
              icon: emojis[i % emojis.length]
            });
          }
          if (typeof this.addFloatingText === 'function') {
            this.addFloatingText('🏖️ "풍덩——!! 운동장이 통째로 내 워터파크다~!!"', bx, by - 98, '#67e8f9', 16);
          }
        } else if (fx.bossKind === 'final_god') {
          fx.shakePower = 22;
          fx.flashAlpha = 0.52;
          fx.flashColor = '56, 189, 248';
          fx.bannerUntil = now + 3500;
          if (window.AudioManager && typeof window.AudioManager.playFinalGodRiftAndScan === 'function') {
            window.AudioManager.playFinalGodRiftAndScan();
          }
          // 32개 차원 유리창 파편(Polygon Glass Shards) 폭발
          fx.glassShards = [];
          for (let i = 0; i < 32; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.6 + Math.random() * 6.2;
            fx.glassShards.push({
              x: bx + (Math.random() - 0.5) * 40,
              y: by - 20 + (Math.random() - 0.5) * 40,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 2.0,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.25,
              size: 7 + Math.random() * 11,
              alpha: 1,
              color: i % 3 === 0 ? '#38bdf8' : (i % 2 === 0 ? '#e0f2fe' : '#818cf8')
            });
          }
          fx.shockwaves.push({ x: bx, y: by + 24, r: 12, maxR: 205, alpha: 1, color: '#38bdf8', width: 5, speed: 4.8 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 6, maxR: 155, alpha: 0.95, color: '#ef4444', width: 3.5, speed: 3.5 });
          if (typeof this.addFloatingText === 'function') {
            this.addFloatingText('💀 "종이 울렸다... 모든 답안지를 수거하마!!"', bx, by - 95, '#7dd3fc', 16);
          }
        } else if (fx.bossKind === 'demon') {
          fx.flashColor = '168, 85, 247';
          if (window.AudioManager && typeof window.AudioManager.playDemonThunder === 'function') {
            window.AudioManager.playDemonThunder();
          }
          // 3중 동심원 심연 보라·핏빛 충격파 링
          fx.shockwaves.push({ x: bx, y: by + 24, r: 12, maxR: 195, alpha: 1, color: '#ef4444', width: 5, speed: 4.7 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 6, maxR: 150, alpha: 0.95, color: '#a855f7', width: 3.5, speed: 3.4 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 2, maxR: 110, alpha: 0.9, color: '#fca5a5', width: 2.5, speed: 2.4 });

          // 24개 0점 시험지(F) 파편 폭발
          fx.examPapers = [];
          for (let i = 0; i < 24; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.0 + Math.random() * 4.8;
            fx.examPapers.push({
              x: bx,
              y: by - 10,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.6 - (2.2 + Math.random() * 3.2),
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.22,
              alpha: 1,
              mark: i % 2 === 0 ? 'F' : '0'
            });
          }
          for (let i = 0; i < 38; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.2 + Math.random() * 5.8;
            fx.particles.push({
              x: bx,
              y: by + 20,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.65 - (1.8 + Math.random() * 3.2),
              gravity: 0.12,
              size: 3.5 + Math.random() * 4.5,
              alpha: 1,
              decay: 0.016 + Math.random() * 0.015,
              color: (i % 3 === 0) ? '#ef4444' : (i % 2 === 0 ? '#a855f7' : '#fca5a5')
            });
          }
          if (typeof this.addFloatingText === 'function') {
            this.addFloatingText('😈 "전원 0점 처리해주마!!" (중간고사 대마왕 강림!)', bx, by - 95, '#fca5a5', 16);
          }
        } else if (fx.bossKind === 'cerberus') {
          fx.flashColor = '249, 115, 22';
          if (window.AudioManager && typeof window.AudioManager.playCerberusRoar === 'function') {
            window.AudioManager.playCerberusRoar();
          }
          // 3중 동심원 지옥불·3원색 충격파 링
          fx.shockwaves.push({ x: bx, y: by + 24, r: 12, maxR: 195, alpha: 1, color: '#f97316', width: 5, speed: 4.7 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 6, maxR: 150, alpha: 0.95, color: '#38bdf8', width: 3.5, speed: 3.4 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 2, maxR: 110, alpha: 0.9, color: '#fde047', width: 2.5, speed: 2.4 });

          // 45개 3원색(말하기·쓰기·듣기) 지옥불 스파크 방출
          for (let i = 0; i < 45; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.4 + Math.random() * 5.8;
            fx.particles.push({
              x: bx,
              y: by + 20,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.65 - (1.8 + Math.random() * 3.4),
              gravity: 0.13,
              size: 3.5 + Math.random() * 4.5,
              alpha: 1,
              decay: 0.016 + Math.random() * 0.015,
              color: (i % 3 === 0) ? '#38bdf8' : (i % 2 === 0 ? '#f97316' : '#fde047')
            });
          }
          // 용암진 둘레에서 방사형으로 뿜어져 나가는 화염 파편 24개 추가
          for (let i = 0; i < 24; i++) {
            const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
            const rimX = bx + Math.cos(ang) * 54;
            const rimY = by + 26 + Math.sin(ang) * 21;
            const outSpd = 2.8 + Math.random() * 3.4;
            fx.particles.push({
              x: rimX,
              y: rimY,
              vx: Math.cos(ang) * outSpd,
              vy: Math.sin(ang) * outSpd * 0.48 - (2.2 + Math.random() * 2.8),
              gravity: 0.09,
              size: 4 + Math.random() * 4,
              alpha: 1,
              decay: 0.018 + Math.random() * 0.012,
              color: (i % 3 === 0) ? '#dc2626' : (i % 2 === 0 ? '#f97316' : '#fef08a')
            });
          }
          if (typeof this.addFloatingText === 'function') {
            this.addFloatingText('🐕 "그르르르!! 말하기·쓰기·듣기 만점자만 통과다!!"', bx, by - 86, '#fde047', 16);
          }
        } else {
          fx.flashColor = '254, 243, 199';
          if (window.AudioManager) {
            if (typeof window.AudioManager.playDragonLanding === 'function') window.AudioManager.playDragonLanding();
            setTimeout(() => {
              if (window.AudioManager && typeof window.AudioManager.playDragonRoar === 'function') {
                window.AudioManager.playDragonRoar();
              }
            }, 130);
          }

          // 3중 동심원 청동·녹청 충격파 링 생성
          fx.shockwaves.push({ x: bx, y: by + 24, r: 12, maxR: 185, alpha: 1, color: '#f59e0b', width: 5, speed: 4.5 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 6, maxR: 145, alpha: 0.95, color: '#14b8a6', width: 3.5, speed: 3.3 });
          fx.shockwaves.push({ x: bx, y: by + 24, r: 2, maxR: 105, alpha: 0.9, color: '#fef08a', width: 2.5, speed: 2.3 });

          // 45개 청동 불꽃 & 녹청 파편 방출
          for (let i = 0; i < 45; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.2 + Math.random() * 5.8;
            fx.particles.push({
              x: bx,
              y: by + 20,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd * 0.65 - (1.8 + Math.random() * 3.2),
              gravity: 0.13,
              size: 3.5 + Math.random() * 4.5,
              alpha: 1,
              decay: 0.016 + Math.random() * 0.015,
              color: (i % 3 === 0) ? '#2dd4bf' : (i % 2 === 0 ? '#f59e0b' : '#fef08a')
            });
          }

          if (typeof this.addFloatingText === 'function') {
            this.addFloatingText('🐲 크아아앙!! (청동 드래곤 강림!)', bx, by - 82, '#fef08a', 16);
          }
        }
      }
      if (progress >= 1) {
        fx.landingActive = false;
      }
    }

    // ② 상시 보스 아우라 입자 & 파동 업데이트 (플레이어가 주변에 있을 때)
    if (dist < 680 && !fx.landingActive) {
      if (Math.random() < 0.48 && fx.auraParticles.length < 65) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 22 + Math.random() * 82;
        let pColor = '#f59e0b';
        if (fx.bossKind === 'sloth_titan') {
          const r = Math.random();
          pColor = r < 0.35 ? '#67e8f9' : (r < 0.7 ? '#f472b6' : '#fde047');
        } else if (fx.bossKind === 'final_god') {
          pColor = Math.random() < 0.65 ? '#38bdf8' : '#818cf8';
        } else if (fx.bossKind === 'demon') {
          pColor = Math.random() < 0.55 ? '#a855f7' : '#ef4444';
        } else if (fx.bossKind === 'cerberus') {
          const r = Math.random();
          pColor = r < 0.34 ? '#38bdf8' : (r < 0.67 ? '#f97316' : '#fbbf24');
        } else {
          pColor = Math.random() < 0.5 ? '#f59e0b' : '#2dd4bf';
        }
        fx.auraParticles.push({
          x: bx + Math.cos(ang) * rad,
          y: by + 24 + Math.sin(ang) * (rad * 0.45),
          vx: (Math.random() - 0.5) * 0.7,
          vy: -0.9 - Math.random() * 1.5,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0.9,
          color: pColor
        });
      }
      if (now - fx.lastWingPulse > 1600) {
        fx.lastWingPulse = now;
        const waveColor = fx.bossKind === 'sloth_titan'
          ? '#f472b6'
          : (fx.bossKind === 'final_god' ? '#38bdf8' : (fx.bossKind === 'demon' ? '#a855f7' : (fx.bossKind === 'cerberus' ? '#f97316' : '#2dd4bf')));
        fx.shockwaves.push({ x: bx, y: by + 22, r: 26, maxR: 118, alpha: 0.55, color: waveColor, width: 2.2, speed: 1.9 });
      }
    }

    // ③ 레이드 돌입 연출 업데이트
    if (fx.breathActive) {
      const elapsed = now - fx.breathStartTime;
      const progress = Math.min(1, elapsed / fx.breathDuration);
      if (progress >= 0.22 && !fx.breathFired) {
        fx.breathFired = true;
        fx.shakePower = 15;
        fx.flashAlpha = (fx.bossKind === 'final_god' || fx.bossKind === 'sloth_titan') ? 0.36 : 0.48;
        if (fx.bossKind === 'sloth_titan') {
          fx.flashColor = '244, 114, 182';
        } else if (fx.bossKind === 'final_god') {
          fx.flashColor = '56, 189, 248';
        } else if (fx.bossKind === 'demon') {
          fx.flashColor = '239, 68, 68';
        } else if (fx.bossKind === 'cerberus') {
          fx.flashColor = '249, 115, 22';
          if (window.AudioManager && typeof window.AudioManager.playDragonBreath === 'function') {
            window.AudioManager.playDragonBreath();
          }
        } else {
          fx.flashColor = '254, 243, 199';
          if (window.AudioManager && typeof window.AudioManager.playDragonBreath === 'function') {
            window.AudioManager.playDragonBreath();
          }
        }
      }
      if ((fx.bossKind === 'final_god' || fx.bossKind === 'sloth_titan') && progress >= 0.46 && !fx.stampTriggered) {
        fx.stampTriggered = true;
        fx.shakePower = 24;
        fx.flashAlpha = 0.44;
        fx.flashColor = fx.bossKind === 'sloth_titan' ? '250, 204, 21' : '239, 68, 68';
      }
      if (progress >= 0.22 && progress < 0.9 && fx.bossKind !== 'final_god') {
        const mouthX = fx.bossKind === 'sloth_titan' ? (bx - 56) : (fx.bossKind === 'demon' ? (bx + 42) : bx);
        const mouthY = fx.bossKind === 'sloth_titan' ? (by - 4) : (fx.bossKind === 'demon' ? (by - 55) : (by - 44));
        const targetX = this.player.x + 12;
        const targetY = this.player.y + 14;
        for (let k = 0; k < 4; k++) {
          const t = Math.random();
          let c = '#fef08a';
          if (fx.bossKind === 'sloth_titan') {
            const r = Math.random();
            c = r < 0.34 ? '#f472b6' : (r < 0.67 ? '#38bdf8' : '#fde047');
          } else if (fx.bossKind === 'demon') {
            c = Math.random() < 0.5 ? '#ef4444' : '#c084fc';
          } else if (fx.bossKind === 'cerberus') {
            const r = Math.random();
            c = r < 0.34 ? '#38bdf8' : (r < 0.67 ? '#ef4444' : '#fde047');
          } else {
            c = Math.random() < 0.5 ? '#fef08a' : '#2dd4bf';
          }
          fx.particles.push({
            x: mouthX + (targetX - mouthX) * t + (Math.random() - 0.5) * 32 * t,
            y: mouthY + (targetY - mouthY) * t + (Math.random() - 0.5) * 32 * t,
            vx: (Math.random() - 0.5) * 3.2,
            vy: -1 - Math.random() * 2.2,
            gravity: 0,
            size: 4 + Math.random() * 4.5,
            alpha: 1,
            decay: 0.055,
            color: c
          });
        }
      }
      if (progress >= 1) {
        fx.breathActive = false;
        const cb = fx.breathCallback;
        fx.breathCallback = null;
        if (typeof cb === 'function') cb();
      }
    }

    // 물리 파티클 & 충격파 링 & 시험지/유리창/방학이모지 파편 업데이트
    for (let i = fx.auraParticles.length - 1; i >= 0; i--) {
      const p = fx.auraParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.018;
      if (p.alpha <= 0) fx.auraParticles.splice(i, 1);
    }

    for (let i = fx.shockwaves.length - 1; i >= 0; i--) {
      const sw = fx.shockwaves[i];
      sw.r += sw.speed;
      sw.alpha = Math.max(0, 1 - sw.r / sw.maxR);
      if (sw.r >= sw.maxR) fx.shockwaves.splice(i, 1);
    }

    for (let i = fx.particles.length - 1; i >= 0; i--) {
      const p = fx.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.gravity) p.vy += p.gravity;
      p.alpha -= p.decay;
      if (p.alpha <= 0) fx.particles.splice(i, 1);
    }

    if (fx.examPapers) {
      for (let i = fx.examPapers.length - 1; i >= 0; i--) {
        const ep = fx.examPapers[i];
        ep.x += ep.vx;
        ep.y += ep.vy;
        ep.vy += 0.09;
        ep.rot += ep.vRot;
        ep.alpha -= 0.014;
        if (ep.alpha <= 0) fx.examPapers.splice(i, 1);
      }
    }

    if (fx.glassShards) {
      for (let i = fx.glassShards.length - 1; i >= 0; i--) {
        const gs = fx.glassShards[i];
        gs.x += gs.vx;
        gs.y += gs.vy;
        gs.vy += 0.12;
        gs.rot += gs.vRot;
        gs.alpha -= 0.016;
        if (gs.alpha <= 0) fx.glassShards.splice(i, 1);
      }
    }

    if (fx.vacationEmojis) {
      for (let i = fx.vacationEmojis.length - 1; i >= 0; i--) {
        const ve = fx.vacationEmojis[i];
        ve.x += ve.vx;
        ve.y += ve.vy;
        ve.vy += 0.11;
        ve.rot += ve.vRot;
        ve.alpha -= 0.014;
        if (ve.alpha <= 0) fx.vacationEmojis.splice(i, 1);
      }
    }
  }

  renderDragonForegroundEffects() {
    if (!this.player || this.player.room !== 'playground' || !this.dragonFx) return;
    const fx = this.dragonFx;
    const ctx = this.ctx;

    ctx.save();

    // 1. 상시 아우라 불꽃 입자
    for (let i = 0; i < fx.auraParticles.length; i++) {
      const p = fx.auraParticles[i];
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 동심원 충격파 링 (강림 착지 3중 링 & 상시 파동)
    for (let i = 0; i < fx.shockwaves.length; i++) {
      const sw = fx.shockwaves[i];
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.lineWidth = sw.width;
      ctx.beginPath();
      ctx.ellipse(sw.x, sw.y, sw.r, sw.r * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 강림 파편 & 브레스 스파크 파티클
    for (let i = 0; i < fx.particles.length; i++) {
      const p = fx.particles[i];
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    // 3-B. 중간고사 대마왕 전용: 0점 시험지(F) 흩날림 파티클
    if (fx.examPapers && fx.examPapers.length > 0) {
      for (let i = 0; i < fx.examPapers.length; i++) {
        const ep = fx.examPapers[i];
        ctx.save();
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.rot);
        ctx.globalAlpha = Math.max(0, ep.alpha);
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1;
        ctx.fillRect(-6, -8, 12, 16);
        ctx.strokeRect(-6, -8, 12, 16);
        ctx.fillStyle = '#dc2626';
        ctx.font = '900 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ep.mark, 0, 0);
        ctx.restore();
      }
    }

    // 3-C. 기말고사 파멸신 전용: 차원 유리창 파편(Polygon Glass Shards)
    if (fx.glassShards && fx.glassShards.length > 0) {
      for (let i = 0; i < fx.glassShards.length; i++) {
        const gs = fx.glassShards[i];
        ctx.save();
        ctx.translate(gs.x, gs.y);
        ctx.rotate(gs.rot);
        ctx.globalAlpha = Math.max(0, gs.alpha);
        ctx.fillStyle = gs.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -gs.size);
        ctx.lineTo(gs.size * 0.7, gs.size * 0.5);
        ctx.lineTo(-gs.size * 0.8, gs.size * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3-D. 방학 직전 나태신 전용: 방학 유혹 이모지 폭죽 파티클
    if (fx.vacationEmojis && fx.vacationEmojis.length > 0) {
      for (let i = 0; i < fx.vacationEmojis.length; i++) {
        const ve = fx.vacationEmojis[i];
        ctx.save();
        ctx.translate(ve.x, ve.y);
        ctx.rotate(ve.rot);
        ctx.globalAlpha = Math.max(0, ve.alpha);
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ve.icon, 0, 0);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;

    // 4. ③ 레이드 돌입 보스별 필살 연출 (드래곤 브레스 / 대마왕 핏빛 X참격 / 케르베로스 3중 브레스 / 파멸신 F 직인 도장 / 나태신 쇼츠 도파민포 & 황금 튜브 구속!)
    if (fx.breathActive) {
      const elapsed = Date.now() - fx.breathStartTime;
      const progress = Math.min(1, elapsed / fx.breathDuration);
      const bx = 18 * 32 + 16;
      const by = 35 * 32 + 16;
      const targetX = this.player.x + 12;
      const targetY = this.player.y + 14;

      if (fx.bossKind === 'sloth_titan') {
        // 나태신 Step 2 (0.20 ~ 0.88): 스마트폰에서 발사되는 무지개 쇼츠(▶️) 도파민 프리즘 광선!
        if (progress >= 0.20 && progress < 0.88) {
          const phoneX = bx - 56;
          const phoneY = by - 4;
          const angle = Math.atan2(targetY - phoneY, targetX - phoneX);
          const perpX = Math.cos(angle + Math.PI / 2) * 28;
          const perpY = Math.sin(angle + Math.PI / 2) * 28;

          const grad = ctx.createLinearGradient(phoneX, phoneY, targetX, targetY);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
          grad.addColorStop(0.28, 'rgba(244, 114, 182, 0.92)');
          grad.addColorStop(0.62, 'rgba(56, 189, 248, 0.90)');
          grad.addColorStop(0.88, 'rgba(250, 204, 21, 0.88)');
          grad.addColorStop(1, 'rgba(250, 204, 21, 0)');

          ctx.save();
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(phoneX, phoneY);
          ctx.lineTo(targetX + perpX, targetY + perpY);
          ctx.lineTo(targetX - perpX, targetY - perpY);
          ctx.closePath();
          ctx.fill();

          // 빔을 타고 날아가는 쇼츠 재생(▶️) & 하트(❤️) 홀로그램
          for (let s = 1; s <= 4; s++) {
            const st = ((progress * 4.5 + s * 0.25) % 1);
            const sx = phoneX + (targetX - phoneX) * st;
            const sy = phoneY + (targetY - phoneY) * st;
            ctx.font = '900 13px sans-serif';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(s % 2 === 0 ? '▶️' : '❤️', sx, sy);
          }
          ctx.restore();
        }
        // 나태신 Step 3 (0.46 ~ 1.0): 플레이어에게 씌워지는 거대 황금·네온핑크 튜브 구속 + [💤 나태 감염: 방학 위기!]
        if (progress >= 0.46) {
          const tubeT = Math.min(1, (progress - 0.46) / 0.16);
          const tubeScale = tubeT < 1 ? (2.5 - tubeT * 1.5) : 1.0;

          ctx.save();
          ctx.translate(targetX, targetY + 2);
          ctx.scale(tubeScale, tubeScale);

          // 황금·네온핑크 구속 튜브 도넛
          ctx.fillStyle = '#ec4899';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 32, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          // 상단 경고 배지
          ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-62, -44, 124, 24);
          ctx.strokeRect(-62, -44, 124, 24);

          ctx.fillStyle = '#fde047';
          ctx.font = '900 11px "Pretendard", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💤 [나태 감염: 방학 위기!]', 0, -32);
          ctx.restore();
        }
      } else if (fx.bossKind === 'final_god') {
        // 파멸신: Step 3 (0.46 ~ 1.0) 플레이어 머리 위에 거대한 붉은 직인 도장 `[F · OMR 판독: 파멸]` 쾅!
        if (progress >= 0.46) {
          const stampT = Math.min(1, (progress - 0.46) / 0.16);
          const stampScale = stampT < 1 ? (2.6 - stampT * 1.6) : 1.0;

          ctx.save();
          ctx.translate(targetX, targetY - 12);
          ctx.scale(stampScale, stampScale);
          ctx.rotate(-0.14);

          ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4;
          ctx.fillRect(-54, -44, 108, 88);
          ctx.strokeRect(-54, -44, 108, 88);
          ctx.strokeRect(-48, -38, 96, 76);

          ctx.fillStyle = '#ef4444';
          ctx.font = '900 40px "Pretendard", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('F', 0, -6);

          ctx.font = '900 11px "Pretendard", sans-serif';
          ctx.fillStyle = '#fca5a5';
          ctx.fillText('[OMR 판독: 파멸]', 0, 24);
          ctx.restore();
        }
      } else if (progress >= 0.22 && progress < 0.92) {
        if (fx.bossKind === 'demon') {
          // 대마왕: 채점창에서 뻗어나가는 핏빛 참격 광선 + 플레이어 위 거대한 붉은 X 베기
          const spearX = bx + 42;
          const spearY = by - 55;
          ctx.save();
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(spearX, spearY);
          ctx.lineTo(targetX, targetY);
          ctx.stroke();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(spearX, spearY);
          ctx.lineTo(targetX, targetY);
          ctx.stroke();

          const slashSize = 36;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(targetX - slashSize, targetY - slashSize);
          ctx.lineTo(targetX + slashSize, targetY + slashSize);
          ctx.moveTo(targetX + slashSize, targetY - slashSize);
          ctx.lineTo(targetX - slashSize, targetY + slashSize);
          ctx.stroke();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        } else if (fx.bossKind === 'cerberus') {
          // 케르베로스: 좌(청색)·중(황금)·우(적색) 3개의 머리에서 동시에 뿜어져 나오는 3중 지옥불 브레스
          const heads = [
            { x: bx - 32, y: by - 18, c1: 'rgba(56, 189, 248, 0.92)', c2: 'rgba(56, 189, 248, 0)' },
            { x: bx + 32, y: by - 18, c1: 'rgba(239, 68, 68, 0.92)', c2: 'rgba(239, 68, 68, 0)' },
            { x: bx,      y: by - 36, c1: 'rgba(250, 204, 21, 0.95)', c2: 'rgba(249, 115, 22, 0)' }
          ];
          heads.forEach(h => {
            const angle = Math.atan2(targetY - h.y, targetX - h.x);
            const perpX = Math.cos(angle + Math.PI / 2) * 18;
            const perpY = Math.sin(angle + Math.PI / 2) * 18;
            const grad = ctx.createLinearGradient(h.x, h.y, targetX, targetY);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.25, h.c1);
            grad.addColorStop(1, h.c2);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(h.x, h.y);
            ctx.lineTo(targetX + perpX, targetY + perpY);
            ctx.lineTo(targetX - perpX, targetY - perpY);
            ctx.closePath();
            ctx.fill();
          });
        } else {
          // 청동 드래곤: 황금·녹청 화염 원뿔 브레스
          const mouthX = bx;
          const mouthY = by - 44;
          const angle = Math.atan2(targetY - mouthY, targetX - mouthX);
          const perpX = Math.cos(angle + Math.PI / 2) * 32;
          const perpY = Math.sin(angle + Math.PI / 2) * 32;

          const grad = ctx.createLinearGradient(mouthX, mouthY, targetX, targetY);
          grad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
          grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.85)');
          grad.addColorStop(0.85, 'rgba(20, 184, 166, 0.78)');
          grad.addColorStop(1, 'rgba(20, 184, 166, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(mouthX, mouthY);
          ctx.lineTo(targetX + perpX, targetY + perpY);
          ctx.lineTo(targetX - perpX, targetY - perpY);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  renderDragonScreenOverlay() {
    if (!this.dragonFx) return;
    const fx = this.dragonFx;
    const ctx = this.ctx;
    const now = Date.now();

    // 0-A. 💀 기말고사 파멸신 ① 강림 전용: 암전(Dark Eclipse) + 전 화면 적색 OMR 광학 스캐너 레이저
    if (fx.landingActive && fx.bossKind === 'final_god' && this.player && this.player.room === 'playground') {
      const p = Math.min(1, (now - fx.landingStartTime) / fx.landingDuration);
      const darkAlpha = p < 0.75 ? 0.68 : (1 - p) * 2.72;
      ctx.save();
      ctx.fillStyle = `rgba(2, 6, 23, ${Math.max(0, Math.min(0.72, darkAlpha))})`;
      ctx.fillRect(0, 0, this.width, this.height);

      if (p >= 0.36) {
        const scanProgress = (p - 0.36) / 0.64;
        const scanY = scanProgress * this.height;
        const scanGrad = ctx.createLinearGradient(0, scanY - 45, 0, scanY + 8);
        scanGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        scanGrad.addColorStop(0.8, 'rgba(239, 68, 68, 0.38)');
        scanGrad.addColorStop(1, 'rgba(254, 202, 202, 0.95)');
        ctx.fillStyle = scanGrad;
        ctx.fillRect(0, scanY - 45, this.width, 53);

        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(this.width, scanY);
        ctx.stroke();

        ctx.fillStyle = '#fecaca';
        ctx.font = '900 11px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('🚨 [OMR 정밀 채점 스캔 가동!]', this.width - 24, scanY - 8);
      }
      ctx.restore();
    }

    // 0-A2. 🦥 방학 직전 나태신 ① 강림 전용: 전 화면을 덮치는 에메랄드 워터파크 쓰나미 파도!
    if (fx.landingActive && fx.bossKind === 'sloth_titan' && this.player && this.player.room === 'playground') {
      const p = Math.min(1, (now - fx.landingStartTime) / fx.landingDuration);
      if (p >= 0.36) {
        const waveP = (p - 0.36) / 0.64;
        const waveAlpha = waveP < 0.35 ? (waveP / 0.35) * 0.62 : (1 - (waveP - 0.35) / 0.65) * 0.62;
        const waveTopY = this.height * (1 - Math.sin(waveP * Math.PI) * 0.85);

        ctx.save();
        const waterGrad = ctx.createLinearGradient(0, waveTopY, 0, this.height);
        waterGrad.addColorStop(0, `rgba(103, 232, 249, ${Math.max(0, waveAlpha)})`);
        waterGrad.addColorStop(0.45, `rgba(14, 165, 233, ${Math.max(0, waveAlpha * 0.85)})`);
        waterGrad.addColorStop(1, `rgba(2, 132, 199, ${Math.max(0, waveAlpha * 0.95)})`);
        ctx.fillStyle = waterGrad;

        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let wx = 0; wx <= this.width; wx += 24) {
          const wy = waveTopY + Math.sin(wx * 0.025 + now * 0.012) * 14;
          ctx.lineTo(wx, wy);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // 하얀 파도 거품 라인
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, waveAlpha * 1.4))})`;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 0-B. 💀 기말고사 파멸신 ③ 레이드 돌입 전용: 네거티브 색반전 임팩트 + 전 화면 대각선 공간 절단!
    if (fx.breathActive && fx.bossKind === 'final_god' && this.player && this.player.room === 'playground') {
      const p = Math.min(1, (now - fx.breathStartTime) / fx.breathDuration);
      if (p >= 0.08 && p < 0.20) {
        ctx.save();
        ctx.globalCompositeOperation = 'difference';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.restore();
      } else if (p >= 0.20 && p < 0.72) {
        const splitGap = Math.sin(((p - 0.20) / 0.52) * Math.PI) * 26;
        ctx.save();
        // 어긋난 차원 균열의 심연 검은 틈
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = splitGap;
        ctx.beginPath();
        ctx.moveTo(0, this.height * 0.18);
        ctx.lineTo(this.width, this.height * 0.82);
        ctx.stroke();

        // 대각선 공간 절단 청록·백색 검기 섬광 (소프트웨어 shadowBlur 대신 다중 레이어 스트로크로 고성능 글로우 구현)
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 22;
        ctx.beginPath();
        ctx.moveTo(0, this.height * 0.18);
        ctx.lineTo(this.width, this.height * 0.82);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 8;
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 0-B2. 🦥 방학 직전 나태신 ③ 레이드 돌입 전용: 전 화면 강제 수면 절전모드(배터리 1%) 필터!
    if (fx.breathActive && fx.bossKind === 'sloth_titan' && this.player && this.player.room === 'playground') {
      const p = Math.min(1, (now - fx.breathStartTime) / fx.breathDuration);
      const sleepAlpha = p < 0.8 ? 0.42 : (1 - p) * 2.1;
      ctx.save();
      ctx.fillStyle = `rgba(30, 10, 60, ${Math.max(0, Math.min(0.45, sleepAlpha))})`;
      ctx.fillRect(0, 0, this.width, this.height);

      // 상단 배터리 1% 절전모드 경고 배지
      const bx = (this.width - 370) / 2;
      const by = 22;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, 370, 36, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 13px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🪫 [정신력 배터리 1%] 나태신의 강제 수면 절전모드 발동!!', this.width / 2, by + 18);
      ctx.restore();
    }

    // 1. 강림 착지 및 브레스 화면 플래시
    if (fx.flashAlpha > 0.01) {
      ctx.save();
      const rgb = fx.flashColor || '254, 243, 199';
      ctx.fillStyle = `rgba(${rgb}, ${fx.flashAlpha})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
      fx.flashAlpha *= 0.84;
    } else {
      fx.flashAlpha = 0;
    }

    // 2. 상단 보스 강림 경고 배너 (3.4~3.8초 표시)
    if (fx.bannerUntil && now < fx.bannerUntil && this.player && this.player.room === 'playground') {
      const rem = fx.bannerUntil - now;
      const alpha = rem < 400 ? (rem / 400) : 1;
      const bw = 510;
      const bh = 56;
      const bx = (this.width - bw) / 2;
      const by = 18;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const bgGrad = ctx.createLinearGradient(bx, by, bx + bw, by);

      let subTitle = '⚠️ [BOSS 강림] 천연잔디 축구장의 지배자';
      let mainTitle = '🐲 청동 드래곤이 전장에 강림했습니다!';
      let borderColor = '#fbbf24';
      let subColor = '#fcd34d';

      if (fx.bossKind === 'sloth_titan') {
        bgGrad.addColorStop(0, 'rgba(8, 51, 68, 0.96)');
        bgGrad.addColorStop(0.5, 'rgba(131, 24, 67, 0.96)');
        bgGrad.addColorStop(1, 'rgba(8, 51, 68, 0.96)');
        borderColor = '#fde047';
        subColor = '#fde047';
        subTitle = '👑 [SEASON 1 FINAL BOSS] 등교 알람을 박살 내고 축구장 워터파크 개장!';
        mainTitle = '🦥 방학 직전 나태신이 전장에 다이빙 강림했습니다!';
      } else if (fx.bossKind === 'final_god') {
        bgGrad.addColorStop(0, 'rgba(2, 6, 23, 0.96)');
        bgGrad.addColorStop(0.5, 'rgba(153, 27, 27, 0.96)');
        bgGrad.addColorStop(1, 'rgba(2, 6, 23, 0.96)');
        borderColor = '#38bdf8';
        subColor = '#7dd3fc';
        subTitle = '🚨 [FINAL BOSS 강림] 시험 종료 타종과 함께 차원이 갈라졌습니다!';
        mainTitle = '💀 기말고사 파멸신이 전장에 강림했습니다!';
      } else if (fx.bossKind === 'demon') {
        bgGrad.addColorStop(0, 'rgba(59, 7, 100, 0.95)');
        bgGrad.addColorStop(0.5, 'rgba(153, 27, 27, 0.96)');
        bgGrad.addColorStop(1, 'rgba(59, 7, 100, 0.95)');
        borderColor = '#ef4444';
        subColor = '#fca5a5';
        subTitle = '⚠️ [BOSS 강림] 붉은 채점펜의 재앙';
        mainTitle = '😈 중간고사 대마왕이 전장에 강림했습니다!';
      } else if (fx.bossKind === 'cerberus') {
        bgGrad.addColorStop(0, 'rgba(67, 20, 7, 0.95)');
        bgGrad.addColorStop(0.5, 'rgba(154, 52, 18, 0.96)');
        bgGrad.addColorStop(1, 'rgba(67, 20, 7, 0.95)');
        borderColor = '#f97316';
        subColor = '#fde047';
        subTitle = '⚠️ [BOSS 강림] 지옥의 3대 영역 수문장';
        mainTitle = '🐕 수행평가 3두마수 케르베로스가 출현했습니다!';
      } else {
        bgGrad.addColorStop(0, 'rgba(69, 26, 3, 0.95)');
        bgGrad.addColorStop(0.5, 'rgba(146, 64, 14, 0.96)');
        bgGrad.addColorStop(1, 'rgba(69, 26, 3, 0.95)');
      }

      ctx.fillStyle = bgGrad;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 12px "Pretendard", "Malgun Gothic", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(subTitle, this.width / 2, by + 18);

      ctx.font = '900 14.5px "Pretendard", "Malgun Gothic", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(mainTitle, this.width / 2, by + 38);
      ctx.restore();
    }
  }

  // ========================================================
  // 🎆 시즌 1 대단원 피날레: 나태신 토벌 불꽃놀이 & 황금 컨페티 축포 시스템
  // ========================================================
  triggerSlothGrandFinale() {
    this.slothFinale = {
      active: true,
      startTime: Date.now(),
      duration: 6800,
      fireworks: [],
      confetti: []
    };
    const colors = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#c084fc', '#fb923c', '#ffffff'];
    for (let i = 0; i < 90; i++) {
      this.slothFinale.confetti.push({
        x: Math.random() * this.width,
        y: -20 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 2.2 + Math.random() * 3.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[i % colors.length]
      });
    }
    if (window.AudioManager && typeof window.AudioManager.playSlothGrandFinale === 'function') {
      window.AudioManager.playSlothGrandFinale();
    }
    if (typeof this.addFloatingText === 'function') {
      const bx = 18 * 32 + 16;
      const by = 35 * 32 + 16;
      this.addFloatingText('🎆 "수고했어 숭실중학교! 해피 여름방학 개막~!!" 🎊', bx, by - 95, '#fef08a', 18);
    }
  }

  renderSlothGrandFinaleOverlay() {
    if (!this.slothFinale || !this.slothFinale.active) return;
    const now = Date.now();
    const p = Math.min(1, (now - this.slothFinale.startTime) / this.slothFinale.duration);
    if (p >= 1) {
      this.slothFinale.active = false;
      return;
    }

    const ctx = this.ctx;

    // 주기적 불꽃놀이 폭죽 생성 (16% 확률)
    if (Math.random() < 0.16) {
      const fx = 120 + Math.random() * (this.width - 240);
      const fy = 60 + Math.random() * (this.height * 0.45);
      const colors = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#c084fc', '#fbbf24'];
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 26; i++) {
        const ang = (Math.PI * 2 * i) / 26;
        const spd = 2.4 + Math.random() * 3.8;
        this.slothFinale.fireworks.push({
          x: fx,
          y: fy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          alpha: 1,
          color: col
        });
      }
    }

    ctx.save();

    // 1. 불꽃놀이 파티클 업데이트 & 렌더링
    for (let i = this.slothFinale.fireworks.length - 1; i >= 0; i--) {
      const fw = this.slothFinale.fireworks[i];
      fw.x += fw.vx;
      fw.y += fw.vy;
      fw.vy += 0.05;
      fw.alpha -= 0.022;
      if (fw.alpha <= 0) {
        this.slothFinale.fireworks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = fw.color;
      ctx.globalAlpha = fw.alpha;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. 흩날리는 황금 & 무지개 컨페티 색종이
    for (let i = 0; i < this.slothFinale.confetti.length; i++) {
      const cf = this.slothFinale.confetti[i];
      cf.x += cf.vx;
      cf.y += cf.vy;
      cf.rot += cf.vRot;
      if (cf.y > this.height + 20) cf.y = -10;
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = cf.color;
      ctx.globalAlpha = 0.95;
      ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // 3. 시즌1 대단원 피날레 그랜드 배너
    const bw = 560;
    const bh = 64;
    const bx = (this.width - bw) / 2;
    const by = 20;

    const bgGrad = ctx.createLinearGradient(bx, by, bx + bw, by);
    bgGrad.addColorStop(0, 'rgba(6, 78, 59, 0.96)');
    bgGrad.addColorStop(0.5, 'rgba(131, 24, 67, 0.96)');
    bgGrad.addColorStop(1, 'rgba(120, 53, 15, 0.96)');

    ctx.fillStyle = bgGrad;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 13px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText('🎆 🏆 [SEASON 1 GRAND CLEAR] 나태신을 물리치고 진짜 방학이 찾아왔습니다!! 🏆 🎆', this.width / 2, by + 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillText('🏖️ "수고했어 숭실중학교! 해피 여름방학 개막~!!" 🎊', this.width / 2, by + 46);

    ctx.restore();
  }

  // ========================================================
  // 👩‍🏫 선생님 전용 아메시스트 다이아 전설 오라 (A안) & 학생 프리즘 크리스탈 오라 (C안)
  // ========================================================
  drawMagicDiamondShape(ctx, cx, cy, rx, ry, fillStyle, strokeStyle = null) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  renderTeacherGoldenAura(px, py, now, showGround = true, showBody = true) {
    const ctx = this.ctx;
    ctx.save();

    const cx = px + 12;
    const cy = py + 4;
    const footY = py + 23;
    const t = now * 0.001;

    // 1. 발밑 1.5칸(반경 ~48px) 대형 아메시스트·골드 마법진 & 파동 링
    if (showGround) {
      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(1, 0.44);
      const pulse = Math.sin(t * 2.8) * 2.6;

      // 광역 아메시스트-골드 바닥 글로우 (반경 ~54px)
      const grad = ctx.createRadialGradient(0, 0, 3, 0, 0, 54 + pulse);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.50)');
      grad.addColorStop(0.32, 'rgba(232, 121, 249, 0.44)');
      grad.addColorStop(0.68, 'rgba(147, 51, 234, 0.24)');
      grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 54 + pulse, 0, Math.PI * 2);
      ctx.fill();

      // 주기적으로 퍼져나가는 황금 충격파 파동 링 (1.5칸 확장)
      const wavePhase = (t * 0.65) % 1;
      const waveR = 16 + wavePhase * 38;
      const waveAlpha = (1 - wavePhase) * 0.62;
      ctx.strokeStyle = `rgba(253, 224, 71, ${waveAlpha})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, 0, waveR, 0, Math.PI * 2);
      ctx.stroke();

      // 최외곽 1.5칸 골드-라벤더 링 (r=48)
      ctx.strokeStyle = 'rgba(245, 208, 254, 0.88)';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(0, 0, 48 + pulse * 0.35, 0, Math.PI * 2);
      ctx.stroke();

      // 회전 룬 점선 링 (r=42)
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 24;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 회전 육망성 마법진 (2개 역삼각형, r=41)
      ctx.save();
      ctx.rotate(t * 0.45);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.56)';
      ctx.lineWidth = 1.3;
      for (let tri = 0; tri < 2; tri++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (tri * Math.PI / 3) + (k * Math.PI * 2 / 3);
          const vx = Math.cos(a) * 41;
          const vy = Math.sin(a) * 41;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      // 내곽 역회전 룬 링 (r=28)
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = t * 20;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 외곽 1.5칸 궤도 마력 노드 6개 (빛나는 골드·아메시스트 구체)
      for (let n = 0; n < 6; n++) {
        const na = t * 0.9 + (n * Math.PI / 3);
        const nx = Math.cos(na) * 48;
        const ny = Math.sin(na) * 48;
        ctx.fillStyle = n % 2 === 0 ? 'rgba(254, 240, 138, 0.95)' : 'rgba(240, 171, 252, 0.95)';
        ctx.beginPath();
        ctx.arc(nx, ny, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (showBody) {
      // 2. 캐릭터 뒤쪽 1.5칸 아메시스트·골드 후광 기둥
      const pillarGrad = ctx.createRadialGradient(cx, cy + 2, 3, cx, cy + 2, 46);
      pillarGrad.addColorStop(0, 'rgba(245, 208, 254, 0.34)');
      pillarGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.18)');
      pillarGrad.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = pillarGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 46, 0, Math.PI * 2);
      ctx.fill();

      // 교차 대각선 에너지 링 2개 (뒤쪽 반원, 반경 44px)
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.translate(cx, cy + 2);
        ctx.rotate(r === 0 ? 0.34 : -0.34);
        ctx.strokeStyle = r === 0 ? 'rgba(250, 204, 21, 0.52)' : 'rgba(232, 121, 249, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 44, 14, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. 외곽 1.5칸 공전 대형 다이아 파편 (뒤쪽 sin < 0, 6개)
      for (let i = 0; i < 6; i++) {
        const ang = t * 1.7 + (i * Math.PI / 3);
        if (Math.sin(ang) >= 0) continue;
        const dx = cx + Math.cos(ang) * 46;
        const dy = cy + Math.sin(ang) * 14 - 4;
        const fill = i % 2 === 0 ? 'rgba(232, 121, 249, 0.90)' : 'rgba(253, 224, 71, 0.90)';
        this.drawMagicDiamondShape(ctx, dx, dy, 5.2, 7.6, fill, 'rgba(255, 255, 255, 0.82)');
      }

      // 4. 내곽 역회전 아메시스트 다이아 파편 (뒤쪽 sin < 0, 4개)
      for (let i = 0; i < 4; i++) {
        const ang = -t * 2.2 + (i * Math.PI / 2);
        if (Math.sin(ang) >= 0) continue;
        const dx = cx + Math.cos(ang) * 26;
        const dy = cy + Math.sin(ang) * 9 - 2;
        this.drawMagicDiamondShape(ctx, dx, dy, 3.8, 5.6, 'rgba(216, 180, 254, 0.88)', 'rgba(255, 255, 255, 0.78)');
      }

      // 5. 1.5칸 폭으로 솟아오르는 별빛 글리터 (14개)
      for (let j = 0; j < 14; j++) {
        const phase = ((now * 0.045 + j * 27) % 100) / 100;
        const spread = ((j * 13 + Math.sin(t * 1.8 + j) * 11 + 45) % 86) - 43;
        const gx = cx + spread;
        const gy = (py + 26) - phase * 56;
        const alpha = Math.sin(phase * Math.PI) * 0.92;
        const sz = (j % 3 === 0) ? 3 : 2;
        ctx.fillStyle = j % 3 === 0
          ? `rgba(254, 240, 138, ${alpha})`
          : (j % 3 === 1 ? `rgba(245, 208, 254, ${alpha})` : `rgba(255, 255, 255, ${alpha})`);
        ctx.fillRect(gx, gy, sz, sz);
      }
    }

    ctx.restore();
  }

  renderTeacherDiamondFront(px, py, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + 12;
    const cy = py + 4;
    const t = now * 0.001;

    // 교차 대각선 에너지 링 2개 (앞쪽 반원, 반경 44px)
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.translate(cx, cy + 2);
      ctx.rotate(r === 0 ? 0.34 : -0.34);
      ctx.strokeStyle = r === 0 ? 'rgba(254, 240, 138, 0.62)' : 'rgba(240, 171, 252, 0.66)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 14, 0, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // 앞쪽 외곽 1.5칸 대형 다이아 파편 (sin >= 0, 6개)
    for (let i = 0; i < 6; i++) {
      const ang = t * 1.7 + (i * Math.PI / 3);
      if (Math.sin(ang) < 0) continue;
      const dx = cx + Math.cos(ang) * 46;
      const dy = cy + Math.sin(ang) * 14 - 4;
      const fill = i % 2 === 0 ? 'rgba(245, 208, 254, 0.96)' : 'rgba(254, 240, 138, 0.96)';
      this.drawMagicDiamondShape(ctx, dx, dy, 5.6, 8.2, fill, 'rgba(255, 255, 255, 0.96)');
    }

    // 앞쪽 내곽 역회전 다이아 파편 (sin >= 0, 4개)
    for (let i = 0; i < 4; i++) {
      const ang = -t * 2.2 + (i * Math.PI / 2);
      if (Math.sin(ang) < 0) continue;
      const dx = cx + Math.cos(ang) * 26;
      const dy = cy + Math.sin(ang) * 9 - 2;
      this.drawMagicDiamondShape(ctx, dx, dy, 4.2, 6.2, 'rgba(233, 213, 255, 0.95)', 'rgba(255, 255, 255, 0.92)');
    }

    // 1.5칸 반경 십자 성광 하이라이트 (4개)
    for (let k = 0; k < 4; k++) {
      const ang = -t * 1.3 + k * (Math.PI / 2);
      const sx = cx + Math.cos(ang) * 38;
      const sy = cy - 6 + Math.sin(ang) * 18;
      const sz = 3.8 + Math.abs(Math.sin(t * 3.4 + k * 1.3)) * 3.2;
      const col = k % 2 === 0 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(254, 240, 138, 0.95)';
      this.drawMagicDiamondShape(ctx, sx, sy, sz, sz * 0.32, col);
      this.drawMagicDiamondShape(ctx, sx, sy, sz * 0.32, sz, col);
    }

    ctx.restore();
  }

  renderPrismCrystalAuraBack(px, py, now, showGround = true, showBody = true) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + 12;
    const cy = py + 4;
    const footY = py + 23;
    const t = now * 0.001;

    // 1. 시안·라벤더 프리즘 바닥 글로우
    if (showGround) {
      ctx.save();
      ctx.translate(cx, footY);
      ctx.scale(1, 0.42);
      const pulse = Math.sin(t * 2.4) * 2;
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 30 + pulse);
      grad.addColorStop(0, 'rgba(103, 232, 249, 0.44)');
      grad.addColorStop(0.55, 'rgba(167, 139, 250, 0.26)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 30 + pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24 + pulse * 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. 교차 회전 이중 프리즘 링 (뒤쪽 반원 arc)
    if (showBody) {
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(r === 0 ? 0.42 : -0.42);
        ctx.strokeStyle = r === 0 ? 'rgba(34, 211, 238, 0.55)' : 'rgba(192, 132, 252, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 23, 8, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  renderPrismCrystalAuraFront(px, py, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + 12;
    const cy = py + 4;
    const t = now * 0.001;

    // 교차 회전 이중 프리즘 링 (앞쪽 반원 arc) + 궤도 프리즘 점
    for (let r = 0; r < 2; r++) {
      const tilt = r === 0 ? 0.42 : -0.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.strokeStyle = r === 0 ? 'rgba(103, 232, 249, 0.85)' : 'rgba(216, 180, 254, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 23, 8, 0, 0, Math.PI);
      ctx.stroke();

      const orbAng = t * (r === 0 ? 2.4 : -2.1) + r * 2;
      const ox = Math.cos(orbAng) * 23;
      const oy = Math.sin(orbAng) * 8;
      this.drawMagicDiamondShape(ctx, ox, oy, 3.2, 4.4, r === 0 ? '#67e8f9' : '#e9d5ff', '#ffffff');
      ctx.restore();
    }

    // 솟아오르는 프리즘 크리스탈 스파클
    for (let j = 0; j < 5; j++) {
      const phase = ((now * 0.042 + j * 55) % 100) / 100;
      const gx = cx - 14 + ((j * 11 + Math.sin(t * 2 + j) * 6 + 20) % 28);
      const gy = (py + 22) - phase * 36;
      const alpha = Math.sin(phase * Math.PI) * 0.9;
      ctx.fillStyle = j % 2 === 0 ? `rgba(165, 243, 252, ${alpha})` : `rgba(221, 214, 254, ${alpha})`;
      ctx.fillRect(gx, gy, 2, 2);
    }

    ctx.restore();
  }

  // 🔥 강화 단계별(+1~+9) 인게임 무기 발광 이펙트
  renderWeaponEnhanceAuraBack(px, py, lv, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + 12;
    const cy = py + 10;
    const t = now * 0.001;
    const pulseR = 28 + Math.sin(t * 4) * 3.5;
    const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, pulseR);
    if (lv <= 3) {
      g.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
    } else if (lv <= 6) {
      g.addColorStop(0, 'rgba(251, 191, 36, 0.44)');
      g.addColorStop(0.55, 'rgba(249, 115, 22, 0.22)');
    } else if (lv <= 8) {
      g.addColorStop(0, 'rgba(232, 121, 249, 0.48)');
      g.addColorStop(0.55, 'rgba(139, 92, 246, 0.24)');
    } else {
      g.addColorStop(0, 'rgba(254, 240, 138, 0.54)');
      g.addColorStop(0.45, 'rgba(56, 189, 248, 0.30)');
      g.addColorStop(0.75, 'rgba(168, 85, 247, 0.18)');
    }
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.fill();

    if (lv >= 9) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, py + 24, 20 + Math.sin(t * 3) * 2, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  renderWeaponEnhanceSparksFront(px, py, lv, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + 12;
    const cy = py + 8;
    const t = now * 0.001;
    const count = lv >= 9 ? 8 : (lv >= 7 ? 6 : (lv >= 4 ? 4 : 2));
    for (let i = 0; i < count; i++) {
      const a = t * 2.9 + (i * Math.PI * 2 / count);
      const sx = cx + Math.cos(a) * 16;
      const sy = cy + Math.sin(a) * 11;
      if (lv <= 3) ctx.fillStyle = '#67e8f9';
      else if (lv <= 6) ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
      else if (lv <= 8) ctx.fillStyle = i % 2 === 0 ? '#f0abfc' : '#c084fc';
      else ctx.fillStyle = i % 3 === 0 ? '#fde047' : (i % 3 === 1 ? '#67e8f9' : '#e9d5ff');
      ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    }
    ctx.restore();
  }

  renderChatBubble(x, y, text, style = 'default', createdAt = 0) {
    const safeStyle = (style === 'crown' || style === 'flame' || style === 'lightning' || style === 'rainbow') ? style : 'default';
    const prefix = safeStyle === 'flame' ? '🔥 ' : (safeStyle === 'lightning' ? '⚡ ' : (safeStyle === 'rainbow' ? '🌈 ' : ''));
    const displayText = prefix + String(text || '');
    const now = Date.now();
    const elapsed = createdAt > 0 ? Math.max(0, now - createdAt) : 300;
    const tPop = Math.min(1, elapsed / 220);
    const scale = tPop < 1 ? (0.65 + Math.sin(tPop * Math.PI * 0.72) * 0.42) : 1;

    this.ctx.save();
    this.ctx.font = '800 13px "Pretendard", "Malgun Gothic", sans-serif';
    const textWidth = this.ctx.measureText(displayText).width;
    const bubbleWidth = Math.max(54, textWidth + 22);
    const bubbleHeight = 26;
    const rx = x - bubbleWidth / 2;
    const ry = y - bubbleHeight;

    this.ctx.translate(x, y);
    this.ctx.scale(scale, scale);
    this.ctx.translate(-x, -y);

    const themes = {
      default:   { bg1: '#ffffff', bg2: '#f1f5f9', border: '#0f172a', text: '#0f172a', glow: 'rgba(15, 23, 42, 0.25)', blur: 4, lw: 2 },
      flame:     { bg1: '#2b0b0b', bg2: '#450a0a', border: '#fb923c', text: '#fef3c7', glow: 'rgba(249, 115, 22, 0.75)', blur: 10, lw: 2.3 },
      lightning: { bg1: '#0b1930', bg2: '#172554', border: '#38bdf8', text: '#e0f2fe', glow: 'rgba(56, 189, 248, 0.75)', blur: 10, lw: 2.3 },
      rainbow:   { bg1: '#1e1b4b', bg2: '#312e81', border: 'rainbow', text: '#ffffff', glow: 'rgba(168, 85, 247, 0.72)', blur: 11, lw: 2.4 },
      crown:     { bg1: '#0f172a', bg2: '#1e293b', border: '#fbbf24', text: '#fef08a', glow: 'rgba(251, 191, 36, 0.75)', blur: 11, lw: 2.4 }
    };
    const th = themes[safeStyle];

    // Fast offset shadow instead of expensive per-frame GPU shadowBlur
    this.ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    this.ctx.beginPath();
    this.ctx.roundRect(rx + 2, ry + 3, bubbleWidth, bubbleHeight, 9);
    this.ctx.fill();

    if (safeStyle !== 'default') {
      this.ctx.strokeStyle = th.glow;
      this.ctx.lineWidth = th.lw + 2.5;
      this.ctx.beginPath();
      this.ctx.roundRect(rx, ry, bubbleWidth, bubbleHeight, 9);
      this.ctx.stroke();
    }

    const grad = this.ctx.createLinearGradient(rx, ry, rx, y);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    this.ctx.fillStyle = grad;

    this.ctx.beginPath();
    this.ctx.roundRect(rx, ry, bubbleWidth, bubbleHeight, 9);
    this.ctx.fill();

    // Speech bubble pointer tail
    this.ctx.beginPath();
    this.ctx.moveTo(x - 5, y - 1);
    this.ctx.lineTo(x, y + 5);
    this.ctx.lineTo(x + 5, y - 1);
    this.ctx.closePath();
    this.ctx.fill();

    if (th.border === 'rainbow') {
      const hue = (now * 0.12) % 360;
      const rGrad = this.ctx.createLinearGradient(rx, ry, rx + bubbleWidth, y);
      rGrad.addColorStop(0, `hsl(${hue}, 92%, 65%)`);
      rGrad.addColorStop(0.5, `hsl(${(hue + 115) % 360}, 92%, 65%)`);
      rGrad.addColorStop(1, `hsl(${(hue + 230) % 360}, 92%, 65%)`);
      this.ctx.strokeStyle = rGrad;
    } else {
      this.ctx.strokeStyle = th.border;
    }
    this.ctx.lineWidth = th.lw;
    this.ctx.beginPath();
    this.ctx.roundRect(rx, ry, bubbleWidth, bubbleHeight, 9);
    this.ctx.stroke();

    // Theme-specific accents & time-driven particles
    if (safeStyle === 'crown') {
      this.ctx.font = '13px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'bottom';
      const floatY = Math.sin(now * 0.006) * 1.5;
      this.ctx.fillText('👑', x, ry - 1 + floatY);
      this.ctx.fillStyle = '#fde047';
      for (let i = 0; i < 4; i++) {
        const ph = ((now * 0.0018 + i * 0.25) % 1);
        const sx = rx + 10 + (bubbleWidth - 20) * ((i * 0.31 + 0.1) % 1);
        const sy = ry + 3 - ph * 10;
        const sr = 2.2 * (1 - ph);
        this.ctx.globalAlpha = Math.max(0, 1 - ph);
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy - sr);
        this.ctx.lineTo(sx + sr * 0.65, sy);
        this.ctx.lineTo(sx, sy + sr);
        this.ctx.lineTo(sx - sr * 0.65, sy);
        this.ctx.closePath();
        this.ctx.fill();
      }
      this.ctx.globalAlpha = 1;
    } else if (safeStyle === 'flame') {
      for (let i = 0; i < 5; i++) {
        const ph = ((now * 0.0024 + i * 0.2) % 1);
        const ex = rx + 8 + ((bubbleWidth - 16) * ((i * 0.23 + Math.sin(now * 0.004 + i) * 0.08 + 1) % 1));
        const ey = ry + 6 - ph * 14;
        this.ctx.globalAlpha = Math.max(0, 1 - ph);
        this.ctx.fillStyle = ph < 0.45 ? '#fde047' : '#f97316';
        this.ctx.beginPath();
        this.ctx.arc(ex, ey, Math.max(0.5, 2.6 * (1 - ph * 0.6)), 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.globalAlpha = 1;
    } else if (safeStyle === 'lightning') {
      if (Math.floor(now / 130) % 2 === 0) {
        this.ctx.strokeStyle = '#bae6fd';
        this.ctx.lineWidth = 1.6;
        this.ctx.beginPath();
        this.ctx.moveTo(rx + 4, ry - 4);
        this.ctx.lineTo(rx + 10, ry + 1);
        this.ctx.lineTo(rx + 6, ry + 6);
        this.ctx.moveTo(rx + bubbleWidth - 4, ry - 3);
        this.ctx.lineTo(rx + bubbleWidth - 10, ry + 2);
        this.ctx.lineTo(rx + bubbleWidth - 6, ry + 7);
        this.ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const ph = ((now * 0.003 + i * 0.27) % 1);
        const sx = rx + 8 + (bubbleWidth - 16) * ((i * 0.29 + 0.15) % 1);
        const sy = ry + ((i % 2 === 0 ? -4 : bubbleHeight + 3) + (Math.sin(now * 0.02 + i) * 2));
        this.ctx.globalAlpha = Math.max(0, 1 - ph);
        this.ctx.fillStyle = '#7dd3fc';
        this.ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
      }
      this.ctx.globalAlpha = 1;
    } else if (safeStyle === 'rainbow') {
      for (let i = 0; i < 5; i++) {
        const ph = ((now * 0.002 + i * 0.2) % 1);
        const sx = rx + 8 + (bubbleWidth - 16) * ((i * 0.24 + 0.08) % 1);
        const sy = ry + 4 - ph * 12;
        this.ctx.globalAlpha = Math.max(0, 1 - ph);
        this.ctx.fillStyle = `hsl(${((now * 0.18) + i * 72) % 360}, 95%, 72%)`;
        const size = 2.8 * (1 - ph * 0.45);
        this.ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
      }
      this.ctx.globalAlpha = 1;
    }

    this.ctx.font = '800 13px "Pretendard", "Malgun Gothic", sans-serif';
    this.ctx.fillStyle = th.text;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(displayText, x, ry + bubbleHeight / 2 + 0.5);
    this.ctx.restore();
  }

  // ========================================================
  // OUTDOOR SPECTATOR BLEACHERS RENDERING (야외 스탠드 관람석)
  // ========================================================
  drawHighResBleachers(sx, sy, sw, sh) {
    this.ctx.save();

    // Bleacher Concrete Base Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    this.ctx.fillRect(sx - 4, sy - 2, sw + 8, sh + 8);

    // 5 Tiered Concrete Stadium Steps
    const tiers = 5;
    const tierH = sh / (tiers + 1);

    const stepColors = ['#475569', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'];
    const seatColors = ['#1e3a8a', '#1d4ed8', '#15803d', '#16a34a', '#b45309'];

    for (let i = 0; i < tiers; i++) {
      const ty = sy + i * tierH;
      this.ctx.fillStyle = stepColors[i % stepColors.length];
      this.ctx.fillRect(sx, ty, sw, tierH);
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      this.ctx.fillRect(sx, ty, sw, 2);

      const seatY = ty + 4;
      const seatH = tierH - 8;
      for (let bx = sx + 16; bx < sx + sw - 16; bx += 36) {
        if (Math.abs(bx - (sx + sw / 2)) < 50) continue;
        if (Math.abs(bx - (sx + sw / 4)) < 24) continue;
        if (Math.abs(bx - (sx + (sw * 3) / 4)) < 24) continue;

        this.ctx.fillStyle = seatColors[i % seatColors.length];
        this.ctx.beginPath();
        this.ctx.roundRect(bx, seatY, 28, seatH, 4);
        this.ctx.fill();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(bx + 2, seatY + 1, 24, 2);
      }
    }

    // Center Grandstand Canopy / Awning
    const canopyW = 20 * 32;
    const canopyH = 6 * 32;
    const canopyX = sx + (sw - canopyW) / 2;
    const canopyY = sy - 14;

    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    this.ctx.beginPath();
    this.ctx.roundRect(canopyX, canopyY, canopyW, canopyH, 8);
    this.ctx.fill();
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(canopyX + 10, canopyY + canopyH, 6, sh - canopyH);
    this.ctx.fillRect(canopyX + canopyW - 16, canopyY + canopyH, 6, sh - canopyH);

    this.drawSharpLabel(sx + sw / 2, sy - 18, '🏫 야외 스탠드 관람석', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#fbbf24',
      textColor: '#fef08a',
      fontSize: 13,
      paddingX: 14,
      height: 24
    });

    this.ctx.restore();
  }

  // ========================================================
  // SOCCER BOSS RAID ARENA (축구장 서쪽 골대 앞 신규 보스 레이드 장소)
  // ========================================================
  drawSoccerBossArena(bx, by, boss) {
    this.ctx.save();
    const now = Date.now();
    const pulse = 0.7 + Math.sin(now / 180) * 0.3;
    const rot = now / 1200;

    // Draw Active Boss Sprite
    const bCfg = (window.BOSS_CONFIG && window.BOSS_CONFIG.active) ? window.BOSS_CONFIG : boss;
    const bName = ((bCfg && bCfg.name) || boss.name || '').toLowerCase();

    // Dynamically scale arena magic circle and prompt offset depending on boss scale
    let arenaRadius = 78;
    let promptOffsetY = 48;
    const isSlothBoss = bName.includes('나태') || bName.includes('거인') || bName.includes('sloth');
    if (isSlothBoss) {
      arenaRadius = 126; // 2.0x Sloth Titan
      promptOffsetY = 88;
    } else if (bName.includes('파멸신') || bName.includes('기말고사') || bName.includes('final')) {
      arenaRadius = 96;  // 1.4x Final Exam God of Ruin
      promptOffsetY = 74;
    } else if (bName.includes('드래곤') || bName.includes('dragon')) {
      arenaRadius = 104; // 1.5x Ancient Bronze Dragon
      promptOffsetY = 82;
    }

    // 🏖️ 나태신 전용: 축구장 워터파크 풀장 오아시스 바닥 변신 & 비치볼/수박 렌더링
    if (isSlothBoss) {
      this.ctx.save();
      const poolPulse = Math.sin(now * 0.003) * 6;
      const poolGrad = this.ctx.createRadialGradient(bx, by + 10, 20, bx, by + 10, 290 + poolPulse);
      poolGrad.addColorStop(0, 'rgba(6, 182, 212, 0.72)');
      poolGrad.addColorStop(0.55, 'rgba(14, 165, 233, 0.52)');
      poolGrad.addColorStop(0.85, 'rgba(56, 189, 248, 0.30)');
      poolGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      this.ctx.fillStyle = poolGrad;
      this.ctx.beginPath();
      this.ctx.ellipse(bx, by + 10, 300 + poolPulse, 140 + poolPulse * 0.45, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // 일렁이는 카우스틱 수면 링
      this.ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
      this.ctx.lineWidth = 2;
      for (let r = 1; r <= 3; r++) {
        const rr = ((now * 0.04 + r * 75) % 230);
        this.ctx.beginPath();
        this.ctx.ellipse(bx, by + 10, rr, rr * 0.45, 0, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      // 둥둥 떠다니는 비치볼, 수박, 야자수
      const floats = [
        { icon: '🏐', x: bx - 145, y: by - 45 },
        { icon: '🍉', x: bx - 110, y: by + 68 },
        { icon: '🏖️', x: bx + 135, y: by + 52 },
        { icon: '🌴', x: bx - 185, y: by - 70 },
        { icon: '🌴', x: bx + 185, y: by - 70 }
      ];
      floats.forEach((fl, idx) => {
        const bob = Math.sin(now * 0.005 + idx * 2) * 4;
        this.ctx.font = fl.icon === '🌴' ? '28px sans-serif' : '19px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(fl.icon, fl.x, fl.y + bob);
      });

      // 나태 워터파크 네온 알림 배지
      this.drawSharpLabel(bx, by - 96, '🏖️ [나태 워터파크] 오리튜브 탑승 구역!', {
        bgColor: 'rgba(8, 51, 68, 0.94)',
        borderColor: '#67e8f9',
        textColor: '#fef08a',
        fontSize: 11.5,
        paddingX: 12,
        height: 22
      });
      this.ctx.restore();
    } else {
      // Sacred Magic Circle (드래곤 / 대마왕 / 케르베로스 / 파멸신)
      this.ctx.save();
      this.ctx.translate(bx, by);

      this.ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      this.ctx.lineWidth = 3.5;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, arenaRadius, 0, Math.PI * 2);
      this.ctx.stroke();

      this.ctx.fillStyle = 'rgba(234, 88, 12, 0.18)';
      this.ctx.fill();

      this.ctx.rotate(rot);
      this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      this.ctx.lineWidth = 1.5;
      this.ctx.beginPath();
      for (let r = 0; r < 8; r++) {
        const ang = (r * Math.PI) / 4;
        this.ctx.moveTo(Math.cos(ang) * (arenaRadius * 0.6), Math.sin(ang) * (arenaRadius * 0.6));
        this.ctx.lineTo(Math.cos(ang) * (arenaRadius * 0.94), Math.sin(ang) * (arenaRadius * 0.94));
      }
      this.ctx.stroke();

      for (let r = 0; r < 6; r++) {
        const ang = (r * Math.PI) / 3;
        this.ctx.fillStyle = '#fef08a';
        this.ctx.beginPath();
        this.ctx.arc(Math.cos(ang) * (arenaRadius * 0.78), Math.sin(ang) * (arenaRadius * 0.78), 3.5, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    if (bName.includes('대마왕') || bName.includes('중간고사') || bName.includes('demon') || bName.includes('마왕')) {
      this.drawHighResBossDemon(boss);
    } else if (bName.includes('케르베로스') || bName.includes('수행평가') || bName.includes('cerberus')) {
      this.drawHighResBossCerberus(boss);
    } else if (bName.includes('파멸신') || bName.includes('기말고사') || bName.includes('final')) {
      this.drawHighResBossFinalGod(boss);
    } else if (bName.includes('나태') || bName.includes('거인') || bName.includes('sloth')) {
      this.drawHighResBossSlothTitan(boss);
    } else {
      this.drawHighResBossDragon(boss);
    }

    const cleanFallbackBossName = String((boss && boss.name) || '')
      .replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '')
      .trim();
    const promptText = (boss && boss.prompt)
      ? boss.prompt
      : (cleanFallbackBossName ? `${cleanFallbackBossName} 레이드` : '보스 레이드 도전');
    this.drawSharpLabel(bx, by + promptOffsetY, promptText.includes('SPACE') ? promptText : `⚔️ [SPACE: ${promptText}]`, {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#ef4444',
      textColor: '#ffffff',
      fontSize: 11,
      paddingX: 10,
      height: 20
    });

    this.ctx.restore();
  }

  // ========================================================
  // NEW FUTSAL COURT RENDERING (신규 인조잔디 풋살장)
  // 위치: x: 61 ~ 87, y: 30 ~ 50
  // ========================================================
  drawHighResFutsalCourt(fx, fy, fw, fh) {
    this.ctx.save();

    this.ctx.fillStyle = '#064e3b';
    this.ctx.fillRect(fx - 10, fy - 8, fw + 20, fh + 16);

    this.ctx.fillStyle = '#059669';
    this.ctx.fillRect(fx, fy, fw, fh);

    for (let s = 0; s < fw; s += 64) {
      this.ctx.fillStyle = ((s / 64) % 2 === 0) ? '#047857' : '#10b981';
      this.ctx.fillRect(fx + s, fy, 64, fh);
    }

    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2.5;
    this.ctx.strokeRect(fx, fy, fw, fh);

    const fMidX = fx + fw / 2;
    const fMidY = fy + fh / 2;
    this.ctx.beginPath();
    this.ctx.moveTo(fMidX, fy);
    this.ctx.lineTo(fMidX, fy + fh);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(fMidX, fMidY, 50, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(fMidX, fMidY, 4, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.beginPath();
    this.ctx.arc(fx, fMidY, 90, -Math.PI / 2, Math.PI / 2);
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.arc(fx + fw, fMidY, 90, Math.PI / 2, Math.PI * 1.5);
    this.ctx.stroke();

    this.drawHighResGoalPost(fx, fMidY - 45, true);
    this.drawHighResGoalPost(fx + fw, fMidY - 45, false);

    this.drawSharpLabel(fMidX, fMidY + 44, '⚽ 인조잔디 풋살장', {
      bgColor: 'rgba(5, 150, 105, 0.94)',
      borderColor: '#6ee7b7',
      textColor: '#ffffff',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });

    this.ctx.restore();
  }

  // ========================================================
  // FUTSAL MONSTERS ROAMING & RENDERING LOGIC
  // ========================================================
  updateFutsalMonsters() {
    if (!this.player || this.player.room !== 'playground') return;
    const pg = WORLD_DATA.playground;
    if (!pg || !pg.futsalMonsters) return;

    const now = Date.now();
    for (const mob of pg.futsalMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          if (mob.fixed) {
            mob.x = 63;
            mob.y = 40;
          } else {
            mob.x = Math.round(66 + Math.random() * 18);
            mob.y = Math.round(33 + Math.random() * 14);
            mob.targetX = mob.x;
            mob.targetY = mob.y;
          }
        }
        continue;
      }

      if (mob.inBattle) continue;

      if (mob.fixed) {
        mob.x = 63;
        mob.y = 40;
        continue;
      }

      if (mob.roam) {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 1000 + Math.random() * 2000;
        }

        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.1) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            mob.targetX = Math.round((66 + Math.random() * 18) * 10) / 10;
            mob.targetY = Math.round((33 + Math.random() * 14) * 10) / 10;
            mob.nextMoveTime = now + 2500 + Math.random() * 3500;
          }
        } else {
          const step = 0.014;
          mob.x += (dx / dist) * Math.min(dist, step);
          mob.y += (dy / dist) * Math.min(dist, step);
        }
      }
    }
  }

  renderFutsalMonsters() {
    const pg = WORLD_DATA.playground;
    if (!pg || !pg.futsalMonsters) return;

    const now = Date.now();
    for (const mob of pg.futsalMonsters) {
      if (mob.defeated) continue;

      const floatY = Math.sin((now + mob.x * 200) / 200) * 3;
      const px = mob.x * 32;
      const py = mob.y * 32 + floatY;

      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, mob.y * 32 + 28, 14, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      if (mob.avatar === 'tackle_goblin') {
        this.drawTackleGoblin(px, py, now);
      } else if (mob.avatar === 'flame_striker') {
        this.drawFlameStriker(px, py, now);
      } else if (mob.avatar === 'spider_keeper') {
        this.drawSpiderKeeper(px, py, now);
      }

      const hpW = 42;
      const hpH = 6;
      const hpX = px + 16 - hpW / 2;
      const hpY = py - 14;
      const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));

      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(hpX, hpY, hpW, hpH);
      this.ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
      this.ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

      const isElite = (mob.type === 'elite');
      this.drawSharpLabel(px + 16, mob.y * 32 + 40, `${mob.icon} ${mob.name}`, {
        bgColor: isElite ? 'rgba(127, 29, 29, 0.95)' : 'rgba(30, 41, 59, 0.92)',
        borderColor: isElite ? '#f59e0b' : '#34d399',
        textColor: isElite ? '#fef08a' : '#ffffff',
        fontSize: isElite ? 11.5 : 10.5,
        paddingX: 8,
        height: 20
      });
    }
  }

  // Futsal: Tackle Goblin
  drawTackleGoblin(px, py, now) {
    this.ctx.save();
    this.ctx.fillStyle = '#16a34a';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 10, 8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(px + 8, py + 10);
    this.ctx.lineTo(px + 2, py + 6);
    this.ctx.lineTo(px + 8, py + 14);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(px + 24, py + 10);
    this.ctx.lineTo(px + 30, py + 6);
    this.ctx.lineTo(px + 24, py + 14);
    this.ctx.fill();

    this.ctx.fillStyle = '#dc2626';
    this.ctx.fillRect(px + 9, py + 6, 14, 3);

    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(px + 12, py + 9, 2.5, 2.5);
    this.ctx.fillRect(px + 17, py + 9, 2.5, 2.5);

    this.ctx.fillStyle = '#2563eb';
    this.ctx.fillRect(px + 10, py + 18, 12, 10);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 7px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('10', px + 16, py + 25);

    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 11, py + 27, 4, 4);
    this.ctx.fillRect(px + 17, py + 27, 4, 4);
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + 10, py + 30, 5, 2);
    this.ctx.fillRect(px + 17, py + 30, 5, 2);

    const ballX = px + 26;
    const ballY = py + 24 + Math.sin(now / 150) * 3;
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(ballX - 1.5, ballY - 1.5, 3, 3);
    this.ctx.restore();
  }

  // Futsal: Flame Striker
  drawFlameStriker(px, py, now) {
    this.ctx.save();
    const flicker = Math.sin(now / 80) * 3;
    this.ctx.fillStyle = '#ea580c';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 16 + flicker, 15, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 16, 11, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#fef08a';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 15, 7, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(px + 12, py + 13, 3, 2);
    this.ctx.fillRect(px + 17, py + 13, 3, 2);

    const rot = now / 140;
    const fbX = px + 16 + Math.cos(rot) * 18;
    const fbY = py + 20 + Math.sin(rot) * 8;
    this.ctx.fillStyle = '#ef4444';
    this.ctx.beginPath();
    this.ctx.arc(fbX, fbY, 7, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#fef08a';
    this.ctx.beginPath();
    this.ctx.arc(fbX, fbY, 4, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  // Futsal: Spider Keeper
  drawSpiderKeeper(px, py, now) {
    this.ctx.save();
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px + 3, py + 8, 26, 22);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px + 5, py + 10, 22, 18);

    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 16, 20, 0, Math.PI * 2);
    this.ctx.stroke();

    for (let w = 0; w < 4; w++) {
      const wAng = (w * Math.PI) / 4;
      this.ctx.beginPath();
      this.ctx.moveTo(px + 16 - Math.cos(wAng) * 20, py + 16 - Math.sin(wAng) * 20);
      this.ctx.lineTo(px + 16 + Math.cos(wAng) * 20, py + 16 + Math.sin(wAng) * 20);
      this.ctx.stroke();
    }

    const gloveWave = Math.sin(now / 150) * 2;
    this.ctx.fillStyle = '#facc15';
    this.ctx.fillRect(px - 4, py + 12 + gloveWave, 8, 12);
    this.ctx.strokeStyle = '#d97706';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(px - 4, py + 12 + gloveWave, 8, 12);

    this.ctx.fillStyle = '#facc15';
    this.ctx.fillRect(px + 28, py + 12 - gloveWave, 8, 12);
    this.ctx.strokeRect(px + 28, py + 12 - gloveWave, 8, 12);

    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(px + 9, py + 14, 14, 3);
    this.ctx.restore();
  }

  // ========================================================
  // HIGH-RES INDOOR WATER PURIFIER (복도 정수기)
  // ========================================================
  drawHighResWaterPurifier(px, py) {
    this.ctx.save();
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 30, 16, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    const bx = px + 4;
    const by = py - 4;
    const bw = 24;
    const bh = 34;

    this.ctx.fillStyle = '#f1f5f9';
    this.ctx.fillRect(bx, by, bw, bh);
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(bx, by, bw, bh);

    this.ctx.fillStyle = '#cbd5e1';
    this.ctx.fillRect(bx + 1, by + 1, 4, bh - 2);

    const tankY = by - 10;
    this.ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
    this.ctx.beginPath();
    this.ctx.roundRect(bx + 3, tankY, bw - 6, 12, [6, 6, 2, 2]);
    this.ctx.fill();
    this.ctx.strokeStyle = '#0284c7';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    this.ctx.fillRect(bx + 5, tankY + 2, 3, 7);
    this.ctx.fillRect(bx + 14, tankY + 4, 2, 2);

    const alcoveX = bx + 4;
    const alcoveY = by + 7;
    const alcoveW = bw - 8;
    const alcoveH = 14;
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(alcoveX, alcoveY, alcoveW, alcoveH);

    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(alcoveX + 3, alcoveY + 1, 3, 5);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(alcoveX + alcoveW - 6, alcoveY + 1, 3, 5);

    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(alcoveX + 1, alcoveY + alcoveH - 3, alcoveW - 2, 3);

    this.ctx.fillStyle = '#4ade80';
    this.ctx.beginPath();
    this.ctx.arc(bx + 8, by + 4, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#38bdf8';
    this.ctx.beginPath();
    this.ctx.arc(bx + 16, by + 4, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.drawSharpLabel(px + 16, py - 22, '🚰 복도 정수기', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // High-Res Hallway Full-length Mirror (복도 전신 거울 이스터에그 - 왼쪽 복도를 바라보는 각도)
  drawHighResMirror(px, py) {
    this.ctx.save();

    // 1. Shadow under the mirror stand (slanted towards bottom-left)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 14, py + 29, 17, 6, -0.15, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Wooden Easel / Pivot Stand (왼쪽을 향해 기울어진 이젤 거울 지지대)
    // 뒷면 대각 지지대 다리 (오른쪽 바닥으로 뻗어나감)
    this.ctx.strokeStyle = '#38200f';
    this.ctx.lineWidth = 3.5;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 17, py + 4);
    this.ctx.lineTo(px + 28, py + 29);
    this.ctx.stroke();

    this.ctx.strokeStyle = '#5c3a21';
    this.ctx.lineWidth = 2.2;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 17, py + 4);
    this.ctx.lineTo(px + 28, py + 29);
    this.ctx.stroke();

    // 바닥 수평 발 지지대
    this.ctx.fillStyle = '#422a16';
    this.ctx.fillRect(px + 3, py + 27, 27, 3.5);
    this.ctx.fillStyle = '#5c3a21';
    this.ctx.fillRect(px + 3, py + 27, 27, 1.2);

    // 수직 사이드 지지 기둥
    this.ctx.fillStyle = '#5c3a21';
    this.ctx.fillRect(px + 15, py - 6, 4, 34);
    this.ctx.strokeStyle = '#38200f';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(px + 15, py - 6, 4, 34);

    // 3. Mirror Body (왼쪽 복도를 향해 3/4 각도로 회전된 전신 거울)
    // 거울 원목 프레임 외곽 (왼쪽으로 비스듬히 기울어진 원목 테두리)
    const fx = px + 4;
    const fy = py - 20;
    const fw = 18;
    const fh = 45;

    // 목재 프레임 백보드 (두께감 표현)
    this.ctx.fillStyle = '#4a2c11';
    this.ctx.beginPath();
    this.ctx.roundRect(fx + 3, fy - 1, fw - 1, fh, [4, 6, 4, 2]);
    this.ctx.fill();

    // 메인 목재 프레임 (마호가니 브라운)
    this.ctx.fillStyle = '#8b5a2b';
    this.ctx.beginPath();
    this.ctx.roundRect(fx, fy, fw, fh, [5, 4, 3, 5]);
    this.ctx.fill();
    this.ctx.strokeStyle = '#3e1f08';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // 골드/황동 안쪽 몰딩 라인
    this.ctx.strokeStyle = '#d4af37';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(fx + 2, fy + 2, fw - 5, fh - 4);

    // 4. Mirror Glass Surface (왼쪽을 바라보는 반사 유리)
    const glassX = fx + 3;
    const glassY = fy + 3;
    const glassW = fw - 7;
    const glassH = fh - 6;

    const grad = this.ctx.createLinearGradient(glassX, glassY, glassX + glassW, glassY + glassH);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.25, '#bae6fd');
    grad.addColorStop(0.65, '#38bdf8');
    grad.addColorStop(1, '#e0f2fe');

    this.ctx.fillStyle = grad;
    this.ctx.fillRect(glassX, glassY, glassW, glassH);

    // 유리 반사 광택 (왼쪽에서 들어오는 복도 빛을 반사하는 대각선 셰인)
    if (this.ctx.clip) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.rect(glassX, glassY, glassW, glassH);
      this.ctx.clip();

      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      this.ctx.beginPath();
      this.ctx.moveTo(glassX - 4, glassY + 10);
      this.ctx.lineTo(glassX + 8, glassY - 2);
      this.ctx.lineTo(glassX + 12, glassY - 2);
      this.ctx.lineTo(glassX, glassY + 15);
      this.ctx.closePath();
      this.ctx.fill();

      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      this.ctx.beginPath();
      this.ctx.moveTo(glassX - 2, glassY + 24);
      this.ctx.lineTo(glassX + 10, glassY + 10);
      this.ctx.lineTo(glassX + 13, glassY + 10);
      this.ctx.lineTo(glassX + 2, glassY + 27);
      this.ctx.closePath();
      this.ctx.fill();

      this.ctx.restore();
    } else {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fillRect(glassX + 1, glassY + 2, 2.5, glassH - 4);
    }

    // 황동 피벗 회전 노브 (프레임과 지지대 연결 축)
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.arc(px + 17, py + 3, 3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#b45309';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // 5. Sparkle glint on the reflective left edge
    const pulse = Math.sin(Date.now() / 280) * 0.35 + 0.65;
    this.ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
    const sx = glassX + 2;
    const sy = glassY + 3;
    this.ctx.beginPath();
    this.ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    this.ctx.fill();

    // 6. Floating Name Label
    this.drawSharpLabel(px + 14, py - 34, '🪞 복도 전신 거울', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: 'rgba(56, 189, 248, 0.85)',
      textColor: '#e0f2fe',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // High-Res Dibut Repair Cabinet (6층 복도 디벗 5단 스마트 수리/보관함)
  drawHighResDibutCabinet(px, py) {
    this.ctx.save();

    const w = 36;
    const h = 58;
    const bx = px - 2;
    const by = py - 24;

    // 1. Soft Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, by + h + 2, 20, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Heavy-duty Rubber & Steel Base Feet
    this.ctx.fillStyle = '#0f172a';
    this.ctx.fillRect(bx + 4, by + h - 2, 6, 4);
    this.ctx.fillRect(bx + w - 10, by + h - 2, 6, 4);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(bx + 4, by + h, 6, 2);
    this.ctx.fillRect(bx + w - 10, by + h, 6, 2);

    // 3. Main Cabinet Chassis (Industrial Tech Metal Locker)
    this.ctx.fillStyle = '#090d16';
    this.ctx.beginPath();
    this.ctx.roundRect(bx, by, w, h - 2, [4, 4, 2, 2]);
    this.ctx.fill();

    this.ctx.fillStyle = '#1e293b';
    this.ctx.beginPath();
    this.ctx.roundRect(bx + 1.5, by + 1.5, w - 3, h - 5, [3, 3, 1, 1]);
    this.ctx.fill();

    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // 4. Side Ventilation Louvers (좌우 공기 순환 루버 그릴)
    this.ctx.fillStyle = '#0f172a';
    for (let vi = 0; vi < 4; vi++) {
      this.ctx.fillRect(bx + 2, by + 16 + vi * 8, 1.5, 4);
      this.ctx.fillRect(bx + w - 3.5, by + 16 + vi * 8, 1.5, 4);
    }

    // 5. Header Display Panel (스마트 디벗 스테이션 LCD & 시스템 상태)
    const headH = 10;
    this.ctx.fillStyle = '#0c4a6e';
    this.ctx.fillRect(bx + 3, by + 3, w - 6, headH);
    this.ctx.strokeStyle = '#0284c7';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(bx + 3, by + 3, w - 6, headH);

    // Mini LCD Screen shine
    this.ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    this.ctx.fillRect(bx + 4, by + 4, (w - 8) * 0.6, 2);

    // Mini tablet icon on LCD
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.fillRect(bx + 5, by + 5, 4, 6);
    this.ctx.fillStyle = '#0c4a6e';
    this.ctx.fillRect(bx + 6, by + 6, 2, 4);

    // LCD text dot lines
    this.ctx.fillStyle = '#bae6fd';
    this.ctx.fillRect(bx + 11, by + 6, 11, 1.5);
    this.ctx.fillRect(bx + 11, by + 9, 7, 1.5);

    // Main Power / System Online LED (Emerald pulse)
    this.ctx.fillStyle = '#22c55e';
    this.ctx.beginPath();
    this.ctx.arc(bx + w - 7, by + 7, 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#86efac';
    this.ctx.fillRect(bx + w - 7.5, by + 6.5, 1, 1);

    // 6. Distinct 5-Tier Repair & Storage Compartments (5단 수납/수리 도어)
    const startY = by + 15;
    const tierH = 7.5;
    const tierGap = 0.5;
    const tierColors = [
      { led: '#22c55e', ledGlow: 'rgba(34, 197, 94, 0.5)', tag: '1', tablet: '#0284c7' }, // 1단: 충전 완료
      { led: '#22c55e', ledGlow: 'rgba(34, 197, 94, 0.5)', tag: '2', tablet: '#0284c7' }, // 2단: 충전 완료
      { led: '#f59e0b', ledGlow: 'rgba(245, 158, 11, 0.5)', tag: '3', tablet: '#d97706' }, // 3단: 수리 점검중
      { led: '#38bdf8', ledGlow: 'rgba(56, 189, 248, 0.5)', tag: '4', tablet: '#2563eb' }, // 4단: 진단중
      { led: '#22c55e', ledGlow: 'rgba(34, 197, 94, 0.5)', tag: '5', tablet: '#0284c7' }, // 5단: 대기 완료
    ];

    for (let i = 0; i < 5; i++) {
      const ty = startY + i * (tierH + tierGap);
      const conf = tierColors[i];

      // Shelf Divider Line (단 분할 메탈 바)
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(bx + 2, ty - 1, w - 4, 1);

      // Drawer Compartment Face (다크 아크릴 & 브러시드 메탈)
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(bx + 3, ty, w - 6, tierH);

      // Inner Bay Slot (스마트 슬롯 베이)
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(bx + 4, ty + 1, w - 8, tierH - 2);

      // Docked Dibut Tablet profile (태블릿 슬롯 삽입 실루엣)
      this.ctx.fillStyle = conf.tablet;
      this.ctx.fillRect(bx + 5, ty + 2.5, 12, 3);
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(bx + 6, ty + 3, 10, 2);

      // Chrome Drawer Handle (메탈 핸들)
      this.ctx.fillStyle = '#e2e8f0';
      this.ctx.fillRect(bx + 19, ty + 2.5, 6, 2.5);
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.fillRect(bx + 19, ty + 4, 6, 1);

      // Individual Tier Status LED (5단 개별 상태 인디케이터)
      this.ctx.fillStyle = conf.ledGlow;
      this.ctx.beginPath();
      this.ctx.arc(bx + w - 7, ty + 3.5, 2.5, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = conf.led;
      this.ctx.beginPath();
      this.ctx.arc(bx + w - 7, ty + 3.5, 1.5, 0, Math.PI * 2);
      this.ctx.fill();

      // Tier Number etched on door (1단~5단 번호)
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.font = 'bold 5.5px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(conf.tag, bx + 27, ty + 3.8);
    }

    // 7. Prominent Floating Sharp Label
    this.drawSharpLabel(px + 16, by - 12, '📱 디벗 수리함', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // High-Res Recycle Bin Station (6층 복도 분리수거함 - 가로 4배 대형 4구 분리배출 스테이션)
  drawHighResRecycleBin(px, py) {
    this.ctx.save();

    const w = 168; // 가로 4배 확장 (42 -> 168)
    const h = 46;
    const bx = px - 4;
    const by = py - 14;

    // 1. 바닥 넓은 부드러운 그림자
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.beginPath();
    this.ctx.ellipse(bx + w / 2, by + h + 2, w / 2 + 6, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. 바닥 고무 & 스틸 지지대 다리 (4개 구역 균등 배치)
    const legPositions = [bx + 8, bx + 50, bx + 104, bx + w - 16];
    for (const lx of legPositions) {
      this.ctx.fillStyle = '#0f172a';
      this.ctx.fillRect(lx, by + h - 2, 8, 4);
      this.ctx.fillStyle = '#334155';
      this.ctx.fillRect(lx, by + h, 8, 2);
    }

    // 3. 메인 스테인리스 스틸 캐비닛 몸체 (수평 와이드 브러시드 메탈 그라데이션)
    const metalGrad = this.ctx.createLinearGradient(bx, by, bx + w, by);
    metalGrad.addColorStop(0, '#64748b');
    metalGrad.addColorStop(0.12, '#94a3b8');
    metalGrad.addColorStop(0.28, '#cbd5e1');
    metalGrad.addColorStop(0.5, '#f1f5f9');
    metalGrad.addColorStop(0.72, '#cbd5e1');
    metalGrad.addColorStop(0.88, '#94a3b8');
    metalGrad.addColorStop(1, '#475569');

    this.ctx.fillStyle = metalGrad;
    this.ctx.beginPath();
    if (typeof this.ctx.roundRect === 'function') {
      this.ctx.roundRect(bx, by, w, h - 2, [5, 5, 2, 2]);
    } else {
      this.ctx.rect(bx, by, w, h - 2);
    }
    this.ctx.fill();

    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 1.4;
    this.ctx.stroke();

    // 은은한 스테인리스 헤어라인 질감 라인
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 0.8;
    this.ctx.beginPath();
    this.ctx.moveTo(bx + 4, by + 19);
    this.ctx.lineTo(bx + w - 4, by + 19);
    this.ctx.stroke();

    // 4. 상단 후드 인테이크 베벨 (어두운 투입구 상판)
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(bx + 2, by + 2, w - 4, 15);
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(bx + 2, by + 2, w - 4, 15);

    // 5. 4대 전용 분리배출 구역 (캔·병류 / 플라스틱 / 종이류 / 일반쓰레기)
    const sectionW = (w - 8) / 4; // 160 / 4 = 40px each
    const slots = [
      { ring: '#38bdf8', label: '캔·병류', icon: '🥫', sub: 'CAN/BOTTLE' },
      { ring: '#4ade80', label: '플라스틱', icon: '🥤', sub: 'PLASTIC' },
      { ring: '#fbbf24', label: '종이류', icon: '📦', sub: 'PAPER' },
      { ring: '#94a3b8', label: '일반쓰레기', icon: '🗑️', sub: 'TRASH' }
    ];

    for (let i = 0; i < 4; i++) {
      const secX = bx + 4 + i * sectionW;
      const s = slots[i];

      // 상단 투입구 슬롯
      const slotW = sectionW - 8;
      const slotH = 9;
      const slotX = secX + 4;
      const slotY = by + 5;

      this.ctx.fillStyle = '#090d16';
      this.ctx.fillRect(slotX, slotY, slotW, slotH);

      this.ctx.strokeStyle = s.ring;
      this.ctx.lineWidth = 1.2;
      this.ctx.strokeRect(slotX, slotY, slotW, slotH);

      // 슬롯 내부 색상 텍스트 (한글 명칭)
      this.ctx.fillStyle = s.ring;
      this.ctx.font = 'bold 7px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(s.label, slotX + slotW / 2, slotY + slotH / 2);

      // 하단 도어 분할 및 전면 패널 연출
      if (i > 0) {
        // 도어 간 세로 구분선
        this.ctx.strokeStyle = '#475569';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(secX, by + 18);
        this.ctx.lineTo(secX, by + h - 3);
        this.ctx.stroke();
      }

      // 각 도어의 손잡이
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(secX + sectionW / 2 - 5, by + 30, 2, 7);
      this.ctx.fillRect(secX + sectionW / 2 + 3, by + 30, 2, 7);

      // 각 도어 중앙 아이콘 및 엠블럼
      this.ctx.font = '10px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(s.icon, secX + sectionW / 2, by + 24);

      // 영문 서브 레이블
      this.ctx.fillStyle = '#475569';
      this.ctx.font = 'bold 5.5px sans-serif';
      this.ctx.fillText(s.sub, secX + sectionW / 2, by + 39);
    }

    // 6. 중앙 상단 초록색 ♻️ 에코 마크
    this.ctx.fillStyle = '#16a34a';
    this.ctx.font = 'bold 13px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('♻️', bx + w / 2, by + 25);

    // 7. 정중앙 상단 플로팅 라벨
    this.drawSharpLabel(bx + w / 2, by - 12, '♻️ 분리수거함', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#22c55e',
      textColor: '#86efac',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });

    this.ctx.restore();
  }

  // ========================================================
  // 📚 SCENE RENDERING: 2층 도서관 (독립 전용 층, 20 x 20 타일)
  // ========================================================
  isLibrarySecretVoidTile(tileX, tileY) {
    // True path (12 segments -> 도착: -10, 13):
    // ① 좌(0..-3, 5) ② 하(-3, 5..10) ③ 좌(-3..-6, 10) ④ 상(-6, 6..10)
    // ⑤ 좌(-6..-9, 6) ⑥ 하(-9, 6..15) ⑦ 우(-9..-5, 15) ⑧ 상(-5, 12..15)
    // ⑨ 우(-5..-2, 12) ⑩ 하(-2, 12..17) ⑪ 좌(-2..-10, 17) ⑫ 상(-10, 13..17)
    if (tileY === 5 && tileX >= -3 && tileX <= 0) return true;
    if (tileX === -3 && tileY >= 5 && tileY <= 14) return true; // 11..14 is decoy dead-end ①
    if (tileY === 10 && tileX >= -6 && tileX <= -3) return true;
    if (tileX === -6 && tileY >= 6 && tileY <= 10) return true;
    if (tileY === 6 && tileX >= -9 && tileX <= -4) return true; // -5..-4 is decoy dead-end ②
    if (tileX === -9 && tileY >= 6 && tileY <= 18) return true; // 16..18 is decoy dead-end ③
    if (tileY === 15 && tileX >= -9 && tileX <= -5) return true;
    if (tileX === -5 && tileY >= 12 && tileY <= 15) return true;
    if (tileY === 12 && tileX >= -5 && tileX <= -2) return true;
    if (tileX === -2 && tileY >= 12 && tileY <= 17) return true;
    if (tileY === 17 && tileX >= -10 && tileX <= -2) return true;
    if (tileX === -10 && tileY >= 13 && tileY <= 17) return true;
    return false;
  }

  checkLibraryFloor2Collision(tileX, tileY) {
    if (this.isLibrarySecretVoidTile(tileX, tileY)) return false;
    // 20 x 20 boundaries:
    // ty <= 3: North wall (except elevator opening at tileX === 16, ty === 3)
    if (tileY < 3) return true;
    if (tileY === 3) {
      if (tileX === 16) return false; // elevator entry passable
      return true;
    }
    if (tileX <= 0 || tileX >= 19 || tileY >= 19) return true;

    // Librarian Counter & Reception:
    // Counter: x: 12..14, y: 5. Librarian stands at x: 13, y: 4
    if (tileX >= 12 && tileX <= 14 && (tileY === 4 || tileY === 5)) return true;

    // Book Search PC Station (spaced beside Dibut station): x: 8, y: 17
    if (tileX === 8 && tileY === 17) return true;

    // North-West Grand Bookshelves:
    // Lit bookshelf: x: 2..4, y: 4..5
    if (tileX >= 2 && tileX <= 4 && (tileY === 4 || tileY === 5)) return true;
    // Sci bookshelf: x: 7..9, y: 4..5
    if (tileX >= 7 && tileX <= 9 && (tileY === 4 || tileY === 5)) return true;

    // West Aisle Bookshelves (English & History):
    // English bookshelf: x: 2, y: 8..10
    if (tileX === 2 && tileY >= 8 && tileY <= 10) return true;
    // History bookshelf: x: 5, y: 8..10
    if (tileX === 5 && tileY >= 8 && tileY <= 10) return true;

    // South-West Arts Bookshelf: x: 2..4, y: 13..14
    if (tileX >= 2 && tileX <= 4 && (tileY === 13 || tileY === 14)) return true;

    // East Wall Bookshelves (Magazines & Comics):
    // Magazine bookshelf: x: 17..18, y: 9..10
    if ((tileX === 17 || tileX === 18) && (tileY === 9 || tileY === 10)) return true;
    // Comic bookshelf: x: 17..18, y: 13..14
    if ((tileX === 17 || tileX === 18) && (tileY === 13 || tileY === 14)) return true;

    // Central Magic Gem Altar (💎 마력 조각 교환소): x: 10, y: 10
    if (tileX === 10 && tileY === 10) return true;

    // Smart Dibut Station: x: 3..5, y: 17
    if (tileX >= 3 && tileX <= 5 && tileY === 17) return true;

    // Reading Armchairs: (16, 12) & (16, 16)
    if ((tileX === 16 && tileY === 12) || (tileX === 16 && tileY === 16)) return true;

    return false;
  }

  renderLibraryFloor2() {
    const mapW = this.getMapWidth(); // 20
    const mapH = this.getMapHeight(); // 20
    const ctx = this.ctx;

    // A안: 어둠 속 비밀 개발자노트 제9편은 x=-10 마지막 복도에서 가까이 다가가야만 나타남
    if (this.player && Math.floor(this.player.x / 32) === -10) {
      const d9 = Math.hypot(this.player.x - (-10 * 32 + 16), this.player.y - (13 * 32 + 16));
      if (d9 < 80) {
        const alpha9 = Math.max(0, Math.min(1, (80 - d9) / 45));
        ctx.save();
        ctx.globalAlpha = alpha9;
        this.drawHighResDevNote(-10 * 32, 13 * 32, '📜 떨어진 개발자노트 (제9편)');
        ctx.restore();
      }
    }

    // 1. Classical Warm Walnut Parquet Flooring & Boundary Walls
    for (let tx = 0; tx < mapW; tx++) {
      for (let ty = 0; ty < mapH; ty++) {
        if (ty <= 3 || tx === 0 || tx === mapW - 1 || ty === mapH - 1) {
          this.drawHighResWall(tx, ty, false);
        } else {
          // Warm polished walnut parquet tiles (calm classic library tone)
          const isAlt = (tx + ty) % 2 === 0;
          ctx.fillStyle = isAlt ? '#5c3419' : '#63381c';
          ctx.fillRect(tx * 32, ty * 32, 32, 32);

          // Subtle wood plank grain
          ctx.strokeStyle = 'rgba(41, 16, 2, 0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(tx * 32, ty * 32, 32, 32);

          ctx.fillStyle = 'rgba(254, 243, 199, 0.025)';
          ctx.fillRect(tx * 32 + 2, ty * 32 + 2, 28, 14);
        }
      }
    }

    // 2. High Arched Stained Glass Windows on North Wall (tx: 4, 7, 10 at ty: 1)
    [4, 7, 10].forEach(col => {
      this.drawLibraryStainedGlassWindow(col * 32, 1 * 32);
    });

    // 3. Central Library Crest & Official Motto Plaque (cx: 10 * 32, cy: 26)
    this.drawSharpLabel(10 * 32, 26, '📖 도서관 — 지혜와 진리의 샘', {
      bgColor: '#0f172a',
      borderColor: '#38bdf8',
      textColor: '#bae6fd',
      fontSize: 12.5,
      paddingX: 14,
      height: 23
    });

    // 4. Central Royal Teal Reading Plaza Carpet Runner (tx: 7..13, ty: 7..13)
    ctx.fillStyle = '#064e3b'; // royal emerald teal
    ctx.fillRect(7 * 32 + 8, 7 * 32 + 8, 6 * 32 - 16, 6 * 32 - 16);
    ctx.strokeStyle = '#f59e0b'; // golden filigree border
    ctx.lineWidth = 2;
    ctx.strokeRect(7 * 32 + 8, 7 * 32 + 8, 6 * 32 - 16, 6 * 32 - 16);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(7 * 32 + 12, 7 * 32 + 12, 6 * 32 - 24, 6 * 32 - 24);

    // 5. Elevator at (16, 3)
    this.drawLibraryElevator(16 * 32, 3 * 32);

    // 6. Grand Bookshelves (장르별 7종 서가 · 클래식 황동 명패)
    // 6-A. [문학·철학 서가] 윤동주 시집 & 고전문학 (tx: 2..4, ty: 4)
    this.drawLibraryBookshelf(2 * 32, 4 * 32, 3, 'lit', '문학·철학');
    // 6-B. [자연과학·연금 서가] 졍경슉 비전서 & 실험일지 (tx: 7..9, ty: 4)
    this.drawLibraryBookshelf(7 * 32, 4 * 32, 3, 'sci', '자연과학');
    // 6-C. [외국어·어학 서가] Joshua 영단어 비법전서 (tx: 2, ty: 8..10)
    this.drawLibraryVerticalBookshelf(2 * 32, 8 * 32, 'eng', '외국어');
    // 6-D. [역사·사회 서가] 1897 숭실 독립사 & 인문 (tx: 5, ty: 8..10)
    this.drawLibraryVerticalBookshelf(5 * 32, 8 * 32, 'his', '역사·사회');
    if (window.MainApp && typeof window.MainApp.isMysteryLetterClueActive === 'function' && window.MainApp.isMysteryLetterClueActive(1)) {
      this.drawMysteryClueSpot(5 * 32, 9 * 32, '💌', '🔎 단서 1: 암호 편지');
    }
    // 6-E. [예술·체육 서가] 명화 도록 & 스포츠 교본 (tx: 2..4, ty: 13)
    this.drawLibraryBookshelf(2 * 32, 13 * 32, 3, 'art', '예술·체육');
    // 6-F. [정기간행물 서가] 최신 과학 잡지 & 교지 (tx: 17..18, ty: 9)
    this.drawLibraryBookshelf(17 * 32, 9 * 32, 2, 'mag', '정기간행');
    // 6-G. [교양만화 서가] 세계 역사 & 과학 그래픽노블 (tx: 17..18, ty: 13)
    this.drawLibraryBookshelf(17 * 32, 13 * 32, 2, 'comic', '교양만화');

    // 7. Central Magic Gem Altar (💎 마력 조각 교환소 · 고대 수정 제단 at carpet center 320, 320)
    this.drawLibraryMagicGemAltar(10 * 32 - 16, 10 * 32 - 16);

    // 9. Smart Dibut Tablet Docking Station (스마트 디벗 거치대 존 at tx: 3..5, ty: 17)
    this.drawLibraryDibutStation(3 * 32, 17 * 32);

    // 10. Book Search PC Station (도서 검색기 컴퓨터 at tx: 8, ty: 17 디벗 단말기와 2칸 여유 간격)
    this.drawLibrarySearchPC(8 * 32, 17 * 32);

    // 11. Cozy Reading Armchairs & Side Tables (tx: 16, ty: 12 & ty: 16)
    this.drawLibraryArmchair(16 * 32, 12 * 32);
    this.drawLibraryArmchair(16 * 32, 16 * 32);

    // 11-B. Fallen Developer Note #3 on open south-east parquet (tx: 14, ty: 16)
    const libDevNote = WORLD_DATA.floors[2] && (WORLD_DATA.floors[2].interactive || []).find(o => o.type === 'dev_note_library');
    if (libDevNote) {
      this.drawHighResDevNote(libDevNote.x * 32, libDevNote.y * 32, libDevNote.name || '📜 떨어진 개발자노트 (제3편)');
    }

    // 12. Greenhouse Planters (만개목 at tx: 18, ty: 18)
    this.drawHighResHallwayPlant(1 * 32, 4 * 32, 'monstera', 3, 5);
    this.drawHighResHallwayPlant(18 * 32, 18 * 32 - 16, 'areca', 3, 5);

    // 13. Reception Counter at tx: 12..14, ty: 5 (in front of librarian)
    this.drawLibraryReceptionCounter(12 * 32, 5 * 32);

    // 14. Librarian Quest Marker & '쉿! 정숙!' Comic Popup
    this.renderLibrarianOverhead();
  }

  // 💎 2층 도서관 중앙 마력 조각 교환소 (회전 이중 마법진 + 원형 대리석 제단 + 다면체 부유 수정)
  drawLibraryMagicGemAltar(px, py) {
    const ctx = this.ctx;
    const now = Date.now();
    const t = now / 1000;
    const cx = px + 16;
    const cy = py + 16;
    const bob = Math.sin(t * 2.4) * 3.5;
    ctx.save();

    // 1. 은은한 시안-바이올렛 바닥 오라 글로우
    const glow = ctx.createRadialGradient(cx, cy + 8, 4, cx, cy + 8, 48);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
    glow.addColorStop(0.55, 'rgba(168, 85, 247, 0.16)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 48, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 회전하는 이중 아케인 마법진
    ctx.save();
    ctx.translate(cx, py + 26);
    ctx.scale(1, 0.42);
    ctx.rotate(t * 0.65);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-t * 1.4);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 25, Math.sin(a) * 25, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. 원형 2단 대리석 + 금테 제단 받침대
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, py + 30, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(cx, py + 25, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - 20, py + 21, 40, 4);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.ellipse(cx, py + 21, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cx, py + 17, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 4. 다면체(Facet) 대형 부유 마력 수정
    const cryY = py - 2 + bob;
    const cryGlow = ctx.createRadialGradient(cx, cryY, 2, cx, cryY, 24);
    cryGlow.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
    cryGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.32)');
    cryGlow.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = cryGlow;
    ctx.beginPath();
    ctx.arc(cx, cryY, 24, 0, Math.PI * 2);
    ctx.fill();

    // 좌측 밝은 면
    ctx.beginPath();
    ctx.moveTo(cx, cryY - 17);
    ctx.lineTo(cx - 12, cryY - 2);
    ctx.lineTo(cx, cryY + 14);
    ctx.lineTo(cx, cryY - 2);
    ctx.closePath();
    ctx.fillStyle = '#bae6fd';
    ctx.fill();

    // 우측 시안-바이올렛 그라데이션 면
    ctx.beginPath();
    ctx.moveTo(cx, cryY - 17);
    ctx.lineTo(cx + 12, cryY - 2);
    ctx.lineTo(cx, cryY + 14);
    ctx.lineTo(cx, cryY - 2);
    ctx.closePath();
    const cryGrad = ctx.createLinearGradient(cx, cryY - 17, cx + 12, cryY + 14);
    cryGrad.addColorStop(0, '#38bdf8');
    cryGrad.addColorStop(0.55, '#818cf8');
    cryGrad.addColorStop(1, '#a855f7');
    ctx.fillStyle = cryGrad;
    ctx.fill();

    // 중앙 내부 하이라이트 코어 면
    ctx.beginPath();
    ctx.moveTo(cx, cryY - 17);
    ctx.lineTo(cx + 5, cryY - 2);
    ctx.lineTo(cx, cryY + 14);
    ctx.lineTo(cx - 5, cryY - 2);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fill();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cryY - 17);
    ctx.lineTo(cx + 12, cryY - 2);
    ctx.lineTo(cx, cryY + 14);
    ctx.lineTo(cx - 12, cryY - 2);
    ctx.closePath();
    ctx.stroke();

    // 5. 공전 룬 3개 + 상승 마력 입자 5개
    for (let i = 0; i < 3; i++) {
      const a = t * 1.9 + (i * Math.PI * 2) / 3;
      const rx = cx + Math.cos(a) * 20;
      const ry = cryY + 2 + Math.sin(a) * 6;
      ctx.fillStyle = i === 0 ? '#fef08a' : (i === 1 ? '#67e8f9' : '#e879f9');
      ctx.beginPath();
      ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const mp = (t * 0.45 + i * 0.2) % 1;
      const mx = cx + Math.sin(i * 2.1 + t) * 14;
      const my = py + 19 - mp * 42;
      ctx.fillStyle = `rgba(186, 230, 253, ${(1 - mp) * 0.85})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // 제단 발동 인게임 이펙트 (마력 조각 소지 시 1.65초 광역 공명 후 교환 메뉴 오픈)
    if (this._magicAltarFx) {
      const fx = this._magicAltarFx;
      const elapsed = now - fx.startAt;
      const p = Math.min(1, Math.max(0, elapsed / fx.duration));
      const fade = 1 - Math.pow(p, 1.8) * 0.6;

      // 카펫·광장 전역으로 퍼지는 광역 마력 오라 워시
      const washR = 50 + p * 120;
      const washGrad = ctx.createRadialGradient(cx, py + 24, 6, cx, py + 24, washR);
      washGrad.addColorStop(0, `rgba(103, 232, 249, ${0.42 * fade})`);
      washGrad.addColorStop(0.55, `rgba(168, 85, 247, ${0.24 * fade})`);
      washGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = washGrad;
      ctx.beginPath();
      ctx.ellipse(cx, py + 24, washR, washR * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // 외곽 광역 시안 파동 링
      ctx.strokeStyle = `rgba(103, 232, 249, ${0.95 * (1 - p * 0.4)})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx, py + 24, 24 + p * 126, 12 + p * 72, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 중단 아메시스트·골드 룬 점선 링
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -p * 42;
      ctx.strokeStyle = `rgba(216, 180, 254, ${0.92 * (1 - p * 0.35)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, py + 24, 16 + p * 94, 8 + p * 54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 솟아오르는 광역 마력 빛기둥
      const beamW = Math.max(4, 48 * Math.sin(p * Math.PI));
      const beamH = 220 * Math.min(1, p * 1.4);
      const beamGrad = ctx.createLinearGradient(cx, py + 20, cx, py + 20 - beamH);
      beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0.82)');
      beamGrad.addColorStop(0.5, 'rgba(192, 132, 252, 0.48)');
      beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(cx - beamW / 2, py + 20 - beamH, beamW, beamH);

      // 나선 상승 크리스탈 별빛 24개 (광역 회전)
      for (let k = 0; k < 24; k++) {
        const ang = p * 7.5 + (k * Math.PI * 2 / 24);
        const rad = 18 + p * 98;
        const sx = cx + Math.cos(ang) * rad;
        const sy = py + 20 - p * 155 - (k % 4) * 12;
        ctx.fillStyle = k % 3 === 0 ? '#ffffff' : (k % 3 === 1 ? '#67e8f9' : '#e9d5ff');
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
      }

      if (elapsed >= fx.duration) {
        const doneCb = fx.onDone;
        this._magicAltarFx = null;
        if (typeof doneCb === 'function') setTimeout(doneCb, 0);
      }
    }

    ctx.restore();

    this.drawSharpLabel(cx, cy - 38, '💎 마력 교환소', {
      bgColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: '#f59e0b',
      borderWidth: 2,
      textColor: '#fef08a',
      fontSize: 12.5,
      paddingX: 12,
      height: 24
    });
  }

  triggerMagicAltarActivation(onDone) {
    if (this._magicAltarFx) return;
    if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
      window.AudioManager.playCorrect();
    }
    this._magicAltarFx = {
      startAt: Date.now(),
      duration: 1650,
      onDone
    };
  }

  // High Arched Stained Glass Window with warm amber sunbeams streaming down
  drawLibraryStainedGlassWindow(px, py) {
    const ctx = this.ctx;
    ctx.save();

    // Arch Frame
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.arc(px + 16, py + 12, 14, Math.PI, 0);
    ctx.rect(px + 2, py + 12, 28, 20);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Stained glass colored panes
    const colors = ['#38bdf8', '#818cf8', '#f472b6', '#34d399', '#fbbf24'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(px + 5 + i * 6, py + 8 + (i % 2) * 6, 5, 14);
    }

    // Leaded glass divider grid
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 16, py);
    ctx.lineTo(px + 16, py + 32);
    ctx.moveTo(px + 2, py + 18);
    ctx.lineTo(px + 30, py + 18);
    ctx.stroke();

    // Translucent golden sunbeam ray streaming downwards onto parquet floor
    const grad = ctx.createLinearGradient(px + 16, py + 20, px + 36, py + 120);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 24);
    ctx.lineTo(px + 24, py + 24);
    ctx.lineTo(px + 56, py + 120);
    ctx.lineTo(px - 10, py + 120);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Elevator Frame for Floor 2 Library
  drawLibraryElevator(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const w = 48;
    const h = 54;
    const ex = px - 8;
    const ey = py - 18;

    // Outer Polished Bronze / Stainless Steel Architrave
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(ex, ey, w, h);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(ex, ey, w, h);

    // Inner Doorway Cavity
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ex + 4, ey + 14, w - 8, h - 14);

    // Sliding Bronze Doors
    ctx.fillStyle = '#334155';
    ctx.fillRect(ex + 6, ey + 16, (w - 14) / 2, h - 18);
    ctx.fillRect(ex + 6 + (w - 14) / 2 + 2, ey + 16, (w - 14) / 2, h - 18);

    // Door seam & brass handles
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(ex + 6 + (w - 14) / 2 - 2, ey + 30, 2, 10);
    ctx.fillRect(ex + 6 + (w - 14) / 2 + 2, ey + 30, 2, 10);

    // Top Digital Display Badge: [ 2F 도서관 ]
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(ex + 6, ey + 3, w - 12, 9);
    ctx.fillStyle = '#f0f9ff';
    ctx.font = 'bold 6.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('2F 도서관 ▲', ex + w / 2, ey + 7.5);

    // Elevator Plaque Label
    this.drawSharpLabel(px + 16, ey - 10, '🛗 도서관 엘리베이터', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#bae6fd',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    ctx.restore();
  }

  // 3-Tile Wide Double-Height Bookshelf (Literature / Science)
  drawLibraryBookshelf(px, py, widthTiles, type, label) {
    const ctx = this.ctx;
    ctx.save();

    const w = widthTiles * 32;
    const h = 56;
    const bx = px;
    const by = py - 24;

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(bx + w / 2, by + h + 2, w / 2 + 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Solid Mahogany Wooden Case
    ctx.fillStyle = '#3b1803';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, w, h);

    // Shelves (3 shelves)
    const shelfY = [by + 16, by + 32, by + 48];
    ctx.fillStyle = '#542306';
    shelfY.forEach(sy => ctx.fillRect(bx + 3, sy, w - 6, 4));

    // Books on shelves (calm classic library leather/cloth palette)
    let bookColors = ['#7c2d12', '#1e3a5f', '#14532d', '#7f1d1d', '#a16207', '#c7b299'];
    if (type === 'lit') {
      bookColors = ['#7f1d1d', '#1e3a5f', '#14532d', '#78350f', '#4c1d95', '#b45309'];
    } else if (type === 'sci') {
      bookColors = ['#115e59', '#1e3a5f', '#92400e', '#14532d', '#334155', '#a16207'];
    } else if (type === 'art') {
      bookColors = ['#581c87', '#7f1d1d', '#831843', '#312e81', '#78350f', '#c7b299'];
    } else if (type === 'mag') {
      bookColors = ['#1e3a5f', '#115e59', '#7c2d12', '#7f1d1d', '#334155', '#a16207'];
    } else if (type === 'comic') {
      bookColors = ['#92400e', '#7f1d1d', '#4c1d95', '#14532d', '#7c2d12', '#1e3a5f'];
    }

    shelfY.forEach((sy, rowIdx) => {
      let curX = bx + 6;
      while (curX < bx + w - 10) {
        const bw = (type === 'mag') ? 6 : (4 + (curX % 3));
        const bh = (type === 'mag') ? 14 : (11 + ((curX + rowIdx) % 3));
        const color = bookColors[(curX + rowIdx * 2) % bookColors.length];
        ctx.fillStyle = color;
        ctx.fillRect(curX, sy - bh, bw, bh);

        // Gold title foil on spine
        ctx.fillStyle = (type === 'mag') ? '#ffffff' : 'rgba(254, 240, 138, 0.6)';
        ctx.fillRect(curX + 1, sy - bh + 2, bw - 2, 1.5);

        curX += bw + 1.5;
      }
    });

    if (type === 'lit') {
      // Rolling Brass Library Ladder leaned on left
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 8, by + 4);
      ctx.lineTo(bx + 4, by + h + 2);
      ctx.moveTo(bx + 16, by + 4);
      ctx.lineTo(bx + 12, by + h + 2);
      ctx.stroke();
      // Rungs
      for (let r = by + 12; r < by + h; r += 9) {
        ctx.beginPath();
        const t = (r - by) / h;
        const lx1 = (bx + 8) * (1 - t) + (bx + 4) * t;
        const lx2 = (bx + 16) * (1 - t) + (bx + 12) * t;
        ctx.moveTo(lx1, r);
        ctx.lineTo(lx2, r);
        ctx.stroke();
      }
    } else if (type === 'sci') {
      // Glassware / Armillary Sphere on top shelf
      // Glowing Alchemy Flask
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(bx + w - 16, by + 12, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(bx + w - 17, by + 6, 2, 4);

      // Brass Armillary Rings
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx + w - 32, by + 11, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (type === 'art') {
      // Golden Music Clef / Palette Icon on top
      ctx.fillStyle = '#fef08a';
      ctx.font = '12px sans-serif';
      ctx.fillText('🎵', bx + w - 20, by + 14);
      ctx.fillText('🎨', bx + 6, by + 14);
    } else if (type === 'mag') {
      // Magazine slanted rack indicator
      ctx.fillStyle = '#38bdf8';
      ctx.font = '10px sans-serif';
      ctx.fillText('NEWS', bx + w / 2 - 14, by + 13);
    } else if (type === 'comic') {
      // Comic Pop star icon
      ctx.fillStyle = '#fbbf24';
      ctx.font = '11px sans-serif';
      ctx.fillText('✦', bx + w - 16, by + 13);
      ctx.fillText('COMIC', bx + 6, by + 13);
    }

    // Compact Antique Brass Plaque mounted on top wooden edge
    this.drawLibraryBrassPlaque(bx + w / 2, by + 1, label);

    ctx.restore();
  }

  drawLibraryBrassPlaque(cx, cy, text) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = 'bold 9.5px "Malgun Gothic", sans-serif';
    const tw = ctx.measureText(text).width;
    const pw = Math.max(44, tw + 14);
    const ph = 13;
    const x = cx - pw / 2;
    const y = cy - ph / 2;

    const grad = ctx.createLinearGradient(x, y, x, y + ph);
    grad.addColorStop(0, '#92400e');
    grad.addColorStop(0.5, '#78350f');
    grad.addColorStop(1, '#451a03');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(x, y, pw, ph, 3);
    ctx.fill();
    ctx.stroke();

    // Small brass rivets
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 3.5, cy, 1.1, 0, Math.PI * 2);
    ctx.arc(x + pw - 3.5, cy, 1.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
    ctx.restore();
  }

  // Vertical Bookshelf against West Wall (English & History)
  drawLibraryVerticalBookshelf(px, py, type, label) {
    const ctx = this.ctx;
    ctx.save();

    const w = 28;
    const h = 76;
    const bx = px + 2;
    const by = py - 16;

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(bx + w / 2, by + h + 2, w / 2 + 3, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden Frame
    ctx.fillStyle = '#3b1803';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, w, h);

    // Shelves
    const shelfY = [by + 20, by + 38, by + 56, by + 72];
    ctx.fillStyle = '#542306';
    shelfY.forEach(sy => ctx.fillRect(bx + 2, sy, w - 4, 3));

    // Books & Decor (calm classic tones)
    const colors = (type === 'his')
      ? ['#7f1d1d', '#92400e', '#78350f', '#b45309', '#451a03']
      : ['#7f1d1d', '#1e3a5f', '#14532d', '#a16207'];

    shelfY.forEach((sy, idx) => {
      let curX = bx + 4;
      while (curX < bx + w - 6) {
        const bw = 3.5;
        const bh = 12;
        ctx.fillStyle = colors[(curX + idx) % colors.length];
        ctx.fillRect(curX, sy - bh, bw, bh);
        curX += bw + 1.5;
      }
    });

    if (type === 'his') {
      // Antique 1897 Parchment Scroll on top
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(bx + 6, by + 4, 16, 7);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx + 6, by + 4, 16, 7);
      ctx.fillStyle = '#b45309';
      ctx.font = '8px sans-serif';
      ctx.fillText('1897', bx + 7, by + 10);
    } else {
      // Desktop Mini World Globe on top
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(bx + w / 2, by + 8, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx + w / 2, by + 8, 5, 0, Math.PI);
      ctx.stroke();
    }

    // Compact Antique Brass Plaque mounted on top wooden edge
    this.drawLibraryBrassPlaque(bx + w / 2, by + 1, label);

    ctx.restore();
  }

  // Central Wisdom Lectern (오늘의 지혜 명언 독서대)
  drawLibraryWisdomLectern(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const now = Date.now();
    const pulse = Math.sin(now / 300);
    const lx = px + 16;
    const ly = py + 16;

    // 1. Soft Floor Shadow & Golden Radial Aura
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 14, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const auraGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 32 + pulse * 4);
    auraGrad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
    auraGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.12)');
    auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(lx, ly, 36, 0, Math.PI * 2);
    ctx.fill();

    // 2. Baroque Ornate Brass Pedestal
    ctx.fillStyle = '#78350f';
    ctx.fillRect(lx - 5, ly + 2, 10, 12);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(lx - 8, ly + 12, 16, 3);
    ctx.fillRect(lx - 10, ly + 14, 20, 2);

    // Angled Book Rest Surface
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(lx - 15, ly);
    ctx.lineTo(lx + 15, ly);
    ctx.lineTo(lx + 12, ly + 4);
    ctx.lineTo(lx - 12, ly + 4);
    ctx.closePath();
    ctx.fill();

    // 3. Open Ancient Illuminated Codex
    // Cover edges
    ctx.fillStyle = '#881337'; // royal burgundy binding
    ctx.beginPath();
    ctx.roundRect(lx - 14, ly - 10, 28, 12, [2, 2, 1, 1]);
    ctx.fill();

    // Glowing Gold & Ivory Pages
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(lx - 13, ly - 9);
    ctx.lineTo(lx, ly - 7);
    ctx.lineTo(lx + 13, ly - 9);
    ctx.lineTo(lx + 12, ly - 1);
    ctx.lineTo(lx, ly + 1);
    ctx.lineTo(lx - 12, ly - 1);
    ctx.closePath();
    ctx.fill();

    // Red Ribbon Bookmark
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx - 1, ly - 7, 2, 10);

    // Text Lines on Pages
    ctx.fillStyle = 'rgba(120, 53, 15, 0.6)';
    ctx.fillRect(lx - 10, ly - 7, 7, 1);
    ctx.fillRect(lx - 10, ly - 5, 8, 1);
    ctx.fillRect(lx - 10, ly - 3, 6, 1);
    ctx.fillRect(lx + 3, ly - 7, 7, 1);
    ctx.fillRect(lx + 2, ly - 5, 8, 1);
    ctx.fillRect(lx + 4, ly - 3, 6, 1);

    // 4. Brass Candleholder with Flickering Flame on Left
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(lx - 17, ly - 2, 4, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - 16, ly - 7, 2, 5); // candle body
    // Flame
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.ellipse(lx - 15, ly - 9 + Math.sin(now / 120) * 1, 1.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(lx - 15, ly - 8.5, 1, 0, Math.PI * 2);
    ctx.fill();

    // 5. Rising Floating Sparkle Particle (✦)
    const sparkleY = ly - 16 + Math.sin(now / 200) * 3;
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', lx + 12, sparkleY);

    // 6. Prominent Floating Sharp Label
    this.drawSharpLabel(lx, ly - 22, '📖 오늘의 지혜 명언 독서대', {
      bgColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: '#f59e0b',
      borderWidth: 2,
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 22
    });

    ctx.restore();
  }

  // Smart Dibut Tablet Docking Station (스마트 디벗 거치대 존)
  drawLibraryDibutStation(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const w = 3 * 32;
    const h = 26;
    const bx = px;
    const by = py - 4;

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(bx + w / 2, by + h + 2, w / 2 + 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sleek White Matte Desk Body with Cyan LED Underglow
    ctx.fillStyle = 'rgba(6, 182, 212, 0.25)';
    ctx.fillRect(bx + 4, by + h, w - 8, 3);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(bx, by, w, h, [4, 4, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Aluminum Top Surface
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx + 2, by + 2, w - 4, 7);

    // 5 Docked Tablets resting at 60-degree angle
    const tabletSpacing = (w - 24) / 5;
    for (let i = 0; i < 5; i++) {
      const tx = bx + 12 + i * tabletSpacing;
      const ty = by - 8;

      // Tablet Frame
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.roundRect(tx, ty, 10, 14, [2, 2, 1, 1]);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Glowing Cyan Display Screen
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(tx + 1, ty + 1, 8, 11);

      // Home bar & LED
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(tx + 3, ty + 10, 4, 1);
    }

    // Charging & Status LED bar
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(bx + w - 8, by + 16, 2, 0, Math.PI * 2);
    ctx.fill();

    // Floating Label
    this.drawSharpLabel(bx + w / 2, by - 16, '📱 스마트 디벗 단말기', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    ctx.restore();
  }

  // Oak Study Table with Chairs (가운데 앉을 수 있는 독서용 책상 & 의자)
  drawLibraryStudyTable(px, py, widthTiles) {
    const ctx = this.ctx;
    ctx.save();

    const w = widthTiles * 32;
    const h = 26;
    const bx = px;
    const by = py;

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(bx + w / 2, by + h + 4, w / 2 + 8, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const chairSpacing = w / 4;

    // 1. Top Chairs (North Row - facing table)
    for (let c = 0; c < 4; c++) {
      const cx = bx + 8 + c * chairSpacing;
      // Chair Backrest
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.roundRect(cx, by - 12, 14, 5, [2, 2, 0, 0]);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Velvet Cushion
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(cx + 1, by - 7, 12, 6);
    }

    // 2. Polished Solid Oak Table Surface
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, w, h);

    // Beveled Edge Highlight
    ctx.fillStyle = '#92400e';
    ctx.fillRect(bx + 2, by + 2, w - 4, 4);

    // 3. 2 Classic Green Glass Banker Lamps with Warm Amber Glow
    [bx + w * 0.28, bx + w * 0.72].forEach(lx => {
      // Warm Light Cone on table
      ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.ellipse(lx, by + 12, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Brass Pedestal & Arm
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(lx - 1, by - 6, 2, 10);
      ctx.fillRect(lx - 3, by + 4, 6, 2);

      // Emerald Green Glass Shade
      ctx.fillStyle = '#047857';
      ctx.beginPath();
      ctx.roundRect(lx - 6, by - 8, 12, 5, [2, 2, 1, 1]);
      ctx.fill();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Open books and notebook on table
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(bx + w * 0.46, by + 6, 14, 9);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(bx + w * 0.46 + 6, by + 6, 2, 9);

    // 4. Bottom Chairs (South Row - facing table)
    for (let c = 0; c < 4; c++) {
      const cx = bx + 8 + c * chairSpacing;
      // Velvet Cushion
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(cx + 1, by + h - 1, 12, 6);
      // Chair Backrest & Legs
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.roundRect(cx, by + h + 5, 14, 5, [0, 0, 2, 2]);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Legs
      ctx.fillStyle = '#3b1803';
      ctx.fillRect(cx + 1, by + h + 10, 2, 4);
      ctx.fillRect(cx + 11, by + h + 10, 2, 4);
    }

    // Floating Label
    this.drawSharpLabel(bx + w / 2, by - 22, '🪑 중앙 독서 열람석', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    ctx.restore();
  }

  // Library Catalog Search PC Station (도서 검색기 컴퓨터)
  drawLibrarySearchPC(px, py) {
    const ctx = this.ctx;
    ctx.save();

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 26, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Metal Computer Stand Desk
    ctx.fillStyle = '#334155';
    ctx.fillRect(px + 4, py + 14, 24, 14);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 4, py + 14, 24, 14);

    // Keyboard & Mouse
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px + 8, py + 18, 12, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 22, py + 19, 3, 3);

    // Monitor Stand
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 14, py + 10, 4, 5);
    ctx.fillRect(px + 12, py + 14, 8, 2);

    // LCD Monitor Bezel
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(px + 4, py - 4, 24, 16, [2, 2, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Glowing Blue Search Screen
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(px + 6, py - 2, 20, 12);

    // Search Screen Content: Header Bar & Search Box
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + 8, py, 16, 2);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(px + 8, py + 3, 10, 1.5);
    ctx.fillRect(px + 8, py + 6, 14, 1);
    ctx.fillRect(px + 8, py + 8, 12, 1);

    // Tiny Glowing Search Magnifier Glass Icon
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(px + 21, py + 2, 2, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing Status LED
    const ledOn = Math.floor(Date.now() / 600) % 2 === 0;
    ctx.fillStyle = ledOn ? '#22c55e' : '#15803d';
    ctx.fillRect(px + 24, py + 10, 2, 2);

    // Sharp Label
    this.drawSharpLabel(px + 16, py - 14, '🖥️ 도서 검색기', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#7dd3fc',
      fontSize: 11,
      paddingX: 7,
      height: 19
    });

    ctx.restore();
  }

  // Cozy Velvet Club Armchair
  drawLibraryArmchair(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const bx = px + 4;
    const by = py - 4;

    // Floor shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(bx + 12, by + 22, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Burgundy Velvet Armchair Backrest
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.roundRect(bx, by, 24, 18, [6, 6, 2, 2]);
    ctx.fill();

    // Cushion
    ctx.fillStyle = '#9f1239';
    ctx.beginPath();
    ctx.roundRect(bx + 2, by + 8, 20, 12, [3, 3, 2, 2]);
    ctx.fill();

    // Armrests
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(bx - 1, by + 5, 4, 14);
    ctx.fillRect(bx + 21, by + 5, 4, 14);

    // Brass Tacks on Armrests
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(bx, by + 8, 2, 2);
    ctx.fillRect(bx + 22, by + 8, 2, 2);

    ctx.restore();
  }

  // Reception & Loan Counter in front of Librarian
  drawLibraryReceptionCounter(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const w = 3 * 32;
    const h = 24;
    const bx = px;
    const by = py;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(bx + w / 2, by + h + 2, w / 2 + 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Polished Mahogany Counter Front with Paneling
    ctx.fillStyle = '#3b1803';
    ctx.fillRect(bx, by, w, h);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, w, h);

    // Raised wood mouldings
    ctx.fillStyle = '#542306';
    ctx.fillRect(bx + 8, by + 4, 22, 14);
    ctx.fillRect(bx + 37, by + 4, 22, 14);
    ctx.fillRect(bx + 66, by + 4, 22, 14);

    // Brass Top Counter Rail
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(bx - 2, by - 2, w + 4, 3);

    // On Counter: Green Banker Lamp at left
    ctx.fillStyle = '#047857';
    ctx.fillRect(bx + 6, by - 7, 8, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(bx + 9, by - 3, 2, 3);

    // Book Return Slot Box: [도서반납]
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx + 68, by - 6, 20, 8);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 68, by - 6, 20, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(bx + 71, by - 3, 14, 2);

    ctx.restore();
  }

  // Librarian Overhead Marker & '쉿! 정숙!' Comic Popup
  renderLibrarianOverhead() {
    const ctx = this.ctx;
    const lx = 13 * 32 + 16;
    const ly = 4 * 32 + 4;

    // 1. '쉿! 정숙!' Easter Egg Popup
    if (this.libraryShhTimer && Date.now() < this.libraryShhTimer) {
      ctx.save();
      const shake = Math.sin(Date.now() / 40) * 3;
      const bx = lx + shake;
      const by = ly - 36;

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;

      // Comic talk bubble
      ctx.beginPath();
      ctx.roundRect(bx - 60, by - 12, 120, 26, [8, 8, 8, 8]);
      ctx.fill();
      ctx.stroke();

      // Tail pointing down to librarian
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 14);
      ctx.lineTo(bx + 6, by + 14);
      ctx.lineTo(bx, by + 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx - 6, by + 14);
      ctx.lineTo(bx, by + 22);
      ctx.lineTo(bx + 6, by + 14);
      ctx.stroke();

      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('💢 쉿! 정숙! (뛰지마!)', bx, by + 1);

      ctx.restore();
      return;
    }

    // 2. Quest Marker (! or ? or 🔒)
    const app = window.MainApp;
    if (app && typeof app.getTeacherQuestStatus === 'function') {
      const qStatus = app.getTeacherQuestStatus('npc_librarian');
      if (qStatus && qStatus !== 'done') {
        this.drawFloatingQuestMarker(lx, ly - 14, qStatus);
      }
    }
  }

  // Floating Glowing Quest Mystery Clue Spot (Case A / B)
  drawMysteryClueSpot(px, py, icon = '🔎', label = '단서 조사') {
    const ctx = this.ctx;
    ctx.save();
    const bob = Math.sin(Date.now() / 220) * 3;
    const cx = px + 16;
    const cy = py + 16 + bob;

    // Ground glow ring
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, py + 24, 17, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.9)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, py + 24, 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Clue card / icon badge
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(cx - 12, cy - 12, 24, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, cx, cy + 1);

    this.drawSharpLabel(cx, py - 12 + bob, label, {
      bgColor: 'rgba(120, 53, 15, 0.95)',
      borderColor: '#fbbf24',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 9,
      height: 20
    });
    ctx.restore();
  }

  // Shimmering Rain Puddle (소나기 날씨 보물 웅덩이)
  drawWeatherPuddle(px, py) {
    const ctx = this.ctx;
    ctx.save();
    const t = Date.now() / 300;
    const cx = px + 16;
    const cy = py + 18;
    const ripple = (t % (Math.PI * 2)) / (Math.PI * 2);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0.1, 1 - ripple)})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 6 + ripple * 12, 3 + ripple * 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    const sparkleY = cy - 4 + Math.sin(t) * 2;
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💧', cx, sparkleY);

    this.drawSharpLabel(cx, py - 10 + Math.sin(t) * 2, '💧 반짝이는 웅덩이', {
      bgColor: 'rgba(12, 74, 110, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 11,
      paddingX: 8,
      height: 19
    });
    ctx.restore();
  }

  // Floating Glowing Quest Library Book (Blue, Green, Red)
  drawQuestLibraryBook(px, py, color = 'blue') {
    const ctx = this.ctx;
    ctx.save();

    // Floating animation
    const bob = Math.sin(Date.now() / 250) * 3;
    const by = py + bob;

    // Glowing aura
    const auraColor = (color === 'blue') ? 'rgba(56, 189, 248, 0.4)' : (color === 'green' ? 'rgba(74, 222, 128, 0.4)' : 'rgba(248, 113, 113, 0.4)');
    const mainColor = (color === 'blue') ? '#0284c7' : (color === 'green' ? '#16a34a' : '#dc2626');
    const spineColor = (color === 'blue') ? '#0369a1' : (color === 'green' ? '#15803d' : '#b91c1c');

    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.ellipse(px + 16, by + 16, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Book Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 26, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Book Cover (Angled Hardcover)
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.roundRect(px + 6, by + 6, 20, 16, [2, 4, 4, 2]);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Book Pages (Gold / Ivory edges)
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(px + 10, by + 9, 14, 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 11, by + 12, 12, 1);
    ctx.fillRect(px + 11, by + 15, 9, 1);

    // Spine
    ctx.fillStyle = spineColor;
    ctx.fillRect(px + 6, by + 6, 4, 16);

    // Ribbon Bookmark hanging out
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(px + 17, by + 18);
    ctx.lineTo(px + 20, by + 26);
    ctx.lineTo(px + 17, by + 24);
    ctx.lineTo(px + 14, by + 26);
    ctx.closePath();
    ctx.fill();

    // Sparkle
    ctx.fillStyle = '#ffffff';
    ctx.font = '10px sans-serif';
    ctx.fillText('✦', px + 21, by + 5);

    ctx.restore();
  }


  // High-Res Secret Lost & Found Box (운동장 스탠드 구석 비밀 분실물 상자)
  drawHighResLostBox(px, py) {
    this.ctx.save();

    // Natural grass patch / clovers around the box
    this.ctx.fillStyle = '#166534';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 8, py + 22, 6, 3, 0, 0, Math.PI * 2);
    this.ctx.ellipse(px + 26, py + 20, 7, 4, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Shadow underneath box
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 22, 17, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    const bx = px + 2;
    const by = py + 2;
    const bw = 28;
    const bh = 19;

    // Main steel chest body (military olive-drab weathered iron)
    const boxGrad = this.ctx.createLinearGradient(bx, by, bx, by + bh);
    boxGrad.addColorStop(0, '#475569');
    boxGrad.addColorStop(0.5, '#334155');
    boxGrad.addColorStop(1, '#1e293b');

    this.ctx.fillStyle = boxGrad;
    this.ctx.beginPath();
    this.ctx.roundRect(bx, by, bw, bh, 3);
    this.ctx.fill();

    // Heavy iron edge bevel / reinforcement brackets
    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // Chest lid seam
    const lidH = 7;
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    this.ctx.fillRect(bx + 1, by + 1, bw - 2, lidH);
    this.ctx.strokeStyle = '#0f172a';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(bx, by + lidH);
    this.ctx.lineTo(bx + bw, by + lidH);
    this.ctx.stroke();

    // Steel corner brackets & rivets
    this.ctx.fillStyle = '#64748b';
    this.ctx.fillRect(bx, by, 4, lidH);
    this.ctx.fillRect(bx + bw - 4, by, 4, lidH);
    this.ctx.fillRect(bx, by + bh - 6, 4, 6);
    this.ctx.fillRect(bx + bw - 4, by + bh - 6, 4, 6);

    // Rivet dots
    this.ctx.fillStyle = '#cbd5e1';
    [bx + 2, bx + bw - 2].forEach(rx => {
      this.ctx.fillRect(rx - 0.5, by + 2, 1, 1);
      this.ctx.fillRect(rx - 0.5, by + bh - 3, 1, 1);
    });

    // Antique Brass latch & keyhole / padlock
    const lockX = bx + bw / 2 - 4;
    const lockY = by + lidH - 2;
    this.ctx.fillStyle = '#d97706';
    this.ctx.beginPath();
    this.ctx.roundRect(lockX, lockY, 8, 8, 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#78350f';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Keyhole
    this.ctx.fillStyle = '#1c1917';
    this.ctx.beginPath();
    this.ctx.arc(lockX + 4, lockY + 3, 1.2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillRect(lockX + 3.5, lockY + 3.5, 1, 2.5);

    // Mysterious glint / pulse
    const shimmer = Math.sin(Date.now() / 250);
    if (shimmer > 0.4) {
      this.ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
      this.ctx.beginPath();
      this.ctx.arc(bx + 6, by + 4, 1.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  // High-Res School Canteen (매점 - 학생급식실 앞)
  // ========================================================
  // 👨‍🏫 숭실고 체육선생님 (주차장 1분 체력장 NPC: tx 44, ty 15)
  // - 교무실/복도 교사들과 100% 동일한 외형/스프라이트/라벨 적용
  // ========================================================
  drawHighResPETeacher(cx, cy) {
    const px = cx;
    const py = cy;
    this.ctx.save();

    // 1. Ground shadow (교무실 교사들과 100% 동일)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 26, 12, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Teacher Classic Blue Sprite (교무실 교사들과 100% 동일)
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillRect(px + 8, py + 18, 16, 14);

    // 3. Overhead Nameplate (교무실 교사들과 100% 동일)
    this.drawSharpLabel(px + 16, py + 38, '👨‍🏫 숭실고 체육선생님', {
      bgColor: 'rgba(30, 58, 138, 0.95)',
      borderColor: '#60a5fa',
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 8,
      height: 20
    });

    // 4. Overhead Quest Exclamation Marker (! — 체력장 미완료 시)
    const hasClearedPE = !!(window.MainApp && window.MainApp.playerData && window.MainApp.playerData.hasClearedPEJump);
    if (!hasClearedPE) {
      this.drawFloatingQuestMarker(px + 16, py - 18, 'available');
    }

    this.ctx.restore();
  }

  // 👮 숭실 정문 배움터 지킴이 선생님 (형태는 교사와 동일: Classic Blue Sprite)
  drawHighResGuardTeacher(cx, cy) {
    const px = cx;
    const py = cy;
    this.ctx.save();

    // 1. Ground shadow (교사와 100% 동일)
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 26, 12, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Teacher Classic Blue Sprite (형태는 교사와 동일)
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 12, 10, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillRect(px + 8, py + 18, 16, 14);

    // 3. Overhead Nameplate
    this.drawSharpLabel(px + 16, py + 38, '👮 배움터 지킴이 선생님', {
      bgColor: 'rgba(30, 58, 138, 0.95)',
      borderColor: '#60a5fa',
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  drawHighResStoreNPC(cx, cy) {
    this.ctx.save();
    const w = 72;
    const h = 56;

    // Ground shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    this.ctx.beginPath();
    this.ctx.ellipse(cx + 36, cy + 44, 38, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Wooden Counter base
    this.ctx.fillStyle = '#78350f';
    this.ctx.beginPath();
    this.ctx.roundRect(cx + 4, cy + 18, 64, 28, 4);
    this.ctx.fill();

    // Counter wood planks texture
    this.ctx.strokeStyle = '#451a03';
    this.ctx.lineWidth = 1.5;
    for (let py = cy + 24; py < cy + 44; py += 7) {
      this.ctx.beginPath();
      this.ctx.moveTo(cx + 6, py);
      this.ctx.lineTo(cx + 66, py);
      this.ctx.stroke();
    }

    // Glass display counter / snack showcase
    this.ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    this.ctx.beginPath();
    this.ctx.roundRect(cx + 8, cy + 20, 56, 12, 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#0284c7';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Counter top marble / polished board
    this.ctx.fillStyle = '#fde68a';
    this.ctx.beginPath();
    this.ctx.roundRect(cx + 2, cy + 15, 68, 5, 2);
    this.ctx.fill();

    // Canteen Clerk NPC (Behind counter)
    const clerkX = cx + 36;
    const clerkY = cy + 10;
    // Clerk Hat / Cap
    this.ctx.fillStyle = '#f87171';
    this.ctx.beginPath();
    this.ctx.arc(clerkX, clerkY - 6, 8, Math.PI, Math.PI * 2);
    this.ctx.fill();
    // Head / Face
    this.ctx.fillStyle = '#fed7aa';
    this.ctx.beginPath();
    this.ctx.arc(clerkX, clerkY - 4, 7, 0, Math.PI * 2);
    this.ctx.fill();
    // Eyes
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(clerkX - 3, clerkY - 5, 2, 2);
    this.ctx.fillRect(clerkX + 1, clerkY - 5, 2, 2);
    // Smile
    this.ctx.strokeStyle = '#e11d48';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.arc(clerkX, clerkY - 3, 3, 0.1 * Math.PI, 0.9 * Math.PI);
    this.ctx.stroke();
    // Clerk Uniform & Apron
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(clerkX - 7, clerkY + 3, 14, 12);
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(clerkX - 5, clerkY + 5, 10, 8);

    // Awning Canopy (Striped red & white)
    const awningW = 76;
    const awningH = 16;
    const ax = cx - 2;
    const ay = cy - 4;
    const stripeW = 9.5;
    for (let s = 0; s < 8; s++) {
      this.ctx.fillStyle = (s % 2 === 0) ? '#dc2626' : '#ffffff';
      this.ctx.beginPath();
      this.ctx.roundRect(ax + s * stripeW, ay, stripeW, awningH, [3, 3, 4, 4]);
      this.ctx.fill();
    }
    this.ctx.strokeStyle = '#b91c1c';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(ax, ay, awningW, awningH);

    // Support poles
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(cx + 2, ay + awningH, 3, 24);
    this.ctx.fillRect(cx + 67, ay + awningH, 3, 24);

    // Sign label
    this.drawSharpLabel(cx + 36, cy - 18, '🏪 매점', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 12.5,
      paddingX: 11,
      height: 22
    });

    this.ctx.restore();
  }

  // High-Res Title Exchange (호칭 교환소 - 스탠드 관람석 구역)
  drawHighResTitleExchange(cx, cy) {
    this.ctx.save();

    // Ground Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(cx + 36, cy + 38, 42, 14, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Royal Ceremonial Rug / Dais
    this.ctx.fillStyle = '#831843'; // Deep crimson
    this.ctx.beginPath();
    this.ctx.roundRect(cx + 2, cy + 18, 68, 22, 6);
    this.ctx.fill();
    this.ctx.strokeStyle = '#fbbf24'; // Gold border
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Pedestal stand
    this.ctx.fillStyle = '#475569';
    this.ctx.beginPath();
    this.ctx.roundRect(cx + 18, cy + 6, 36, 18, 4);
    this.ctx.fill();
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 1;
    this.ctx.stroke();

    // Golden Laurel / Trophy on stand
    const time = Date.now() / 400;
    const floatY = Math.sin(time) * 3;

    // Golden Medal Trophy
    const tx = cx + 36;
    const ty = cy - 2 + floatY;

    // Golden radial aura
    const grad = this.ctx.createRadialGradient(tx, ty, 2, tx, ty, 20);
    grad.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(tx, ty, 20, 0, Math.PI * 2);
    this.ctx.fill();

    // Golden Medal
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.beginPath();
    this.ctx.arc(tx, ty, 11, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#fef08a';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Medal Ribbon
    this.ctx.fillStyle = '#3b82f6';
    this.ctx.beginPath();
    this.ctx.moveTo(tx - 6, ty - 10);
    this.ctx.lineTo(tx, ty - 2);
    this.ctx.lineTo(tx + 6, ty - 10);
    this.ctx.closePath();
    this.ctx.fill();

    // Medal Star Icon
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '10px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('★', tx, ty);

    // Sparkles
    const spX1 = tx + Math.cos(time * 1.5) * 16;
    const spY1 = ty + Math.sin(time * 1.5) * 12;
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(spX1, spY1, 2, 2);

    // Sign label
    this.drawSharpLabel(cx + 36, cy - 24, '🏅 호칭 교환소', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#38bdf8',
      textColor: '#7dd3fc',
      fontSize: 12.5,
      paddingX: 11,
      height: 22
    });

    this.ctx.restore();
  }

  // ========================================================
  // HIGH-RES SCHOOL CLUB NOTICE BOARD (동아리 홍보 게시판)
  // ========================================================
  drawHighResClubBoard(px, py) {
    this.ctx.save();

    // Floor Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 24, py + 28, 28, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();

    const bx = px - 4;
    const by = py - 8;
    const bw = 56;
    const bh = 36;

    // Wooden Frame Outer Trim
    this.ctx.fillStyle = '#451a03';
    this.ctx.beginPath();
    this.ctx.roundRect(bx - 3, by - 3, bw + 6, bh + 6, 4);
    this.ctx.fill();
    this.ctx.fillStyle = '#78350f';
    this.ctx.beginPath();
    this.ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 2);
    this.ctx.fill();

    // Cork Board Surface
    const corkGrad = this.ctx.createLinearGradient(bx, by, bx, by + bh);
    corkGrad.addColorStop(0, '#d97706');
    corkGrad.addColorStop(1, '#b45309');
    this.ctx.fillStyle = corkGrad;
    this.ctx.fillRect(bx, by, bw, bh);

    // Cork texture speckles
    this.ctx.fillStyle = 'rgba(120, 53, 15, 0.4)';
    this.ctx.fillRect(bx + 4, by + 6, 2, 2);
    this.ctx.fillRect(bx + 18, by + 20, 2, 2);
    this.ctx.fillRect(bx + 38, by + 8, 2, 2);
    this.ctx.fillRect(bx + 46, by + 24, 2, 2);

    // Pinned Club Flyer 1 (Top-Left: Band '소리마루')
    this.ctx.fillStyle = '#ef4444';
    this.ctx.fillRect(bx + 4, by + 4, 22, 13);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(bx + 6, by + 7, 18, 2);
    this.ctx.fillRect(bx + 6, by + 11, 12, 2);
    // Pin (yellow pushpin)
    this.ctx.fillStyle = '#fde047';
    this.ctx.beginPath();
    this.ctx.arc(bx + 15, by + 5, 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Pinned Club Flyer 2 (Top-Right: Soccer/Futsal)
    this.ctx.fillStyle = '#3b82f6';
    this.ctx.fillRect(bx + 30, by + 4, 22, 13);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillRect(bx + 32, by + 7, 18, 2);
    this.ctx.fillRect(bx + 32, by + 11, 14, 2);
    // Pin (red pushpin)
    this.ctx.fillStyle = '#dc2626';
    this.ctx.beginPath();
    this.ctx.arc(bx + 41, by + 5, 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Pinned Club Flyer 3 (Bottom-Left: Coding & English RPG)
    this.ctx.fillStyle = '#10b981';
    this.ctx.fillRect(bx + 4, by + 19, 22, 13);
    this.ctx.fillStyle = '#ecfdf5';
    this.ctx.fillRect(bx + 6, by + 22, 18, 2);
    this.ctx.fillRect(bx + 6, by + 26, 14, 2);
    // Pin (blue pushpin)
    this.ctx.fillStyle = '#60a5fa';
    this.ctx.beginPath();
    this.ctx.arc(bx + 15, by + 20, 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Pinned Club Flyer 4 (Bottom-Right: Webtoon & Illustration)
    this.ctx.fillStyle = '#a855f7';
    this.ctx.fillRect(bx + 30, by + 19, 22, 13);
    this.ctx.fillStyle = '#faf5ff';
    this.ctx.fillRect(bx + 32, by + 22, 18, 2);
    this.ctx.fillRect(bx + 32, by + 26, 10, 2);
    // Pin (emerald pushpin)
    this.ctx.fillStyle = '#34d399';
    this.ctx.beginPath();
    this.ctx.arc(bx + 41, by + 20, 2, 0, Math.PI * 2);
    this.ctx.fill();

    // Sharp Badge Label
    this.drawSharpLabel(px + 24, py - 20, '🎸 동아리 홍보 게시판', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // ========================================================
  // HIGH-RES HALLWAY PLANTERS (복도 공기정화 식물 & 대형 관엽식물)
  // ========================================================
  drawHighResHallwayPlant(px, py, subType, stage = 0, waterCount = 0) {
    this.ctx.save();
    const cx = px + 16;
    const cy = py + 12;
    const isTeacher = !!(this.player && this.player.isTeacher);

    // =========================================================================
    // STAGE 0: 0 ~ 99 WATER (아기 새싹 화분)
    // =========================================================================
    if (stage === 0) {
      // Floor Shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy + 18, 12, 5, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Cute Little White Ceramic Pot
      const potW = 18;
      const potH = 14;
      const potX = cx - 9;
      const potY = cy + 4;
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.roundRect(potX, potY, potW, potH, [1, 1, 3, 3]);
      this.ctx.fill();
      this.ctx.strokeStyle = '#cbd5e1';
      this.ctx.lineWidth = 1;
      this.ctx.stroke();

      // Soil
      this.ctx.fillStyle = '#5c2c10';
      this.ctx.fillRect(potX + 2, potY + 1, potW - 4, 3);

      // Baby Sprout Stem
      this.ctx.strokeStyle = '#22c55e';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(cx, potY + 2);
      this.ctx.quadraticCurveTo(cx, cy - 2, cx, cy - 6);
      this.ctx.stroke();

      // Two Tender Twin Sprout Leaves
      this.ctx.fillStyle = '#4ade80';
      // Left leaf
      this.ctx.beginPath();
      this.ctx.ellipse(cx - 5, cy - 6, 5, 3, -0.5, 0, Math.PI * 2);
      this.ctx.fill();
      // Right leaf
      this.ctx.beginPath();
      this.ctx.ellipse(cx + 5, cy - 6, 5, 3, 0.5, 0, Math.PI * 2);
      this.ctx.fill();

      // Morning Dewdrop
      this.ctx.fillStyle = '#38bdf8';
      this.ctx.beginPath();
      this.ctx.arc(cx - 3, cy - 8, 1.5, 0, Math.PI * 2);
      this.ctx.fill();

      // Badge
      const bText0 = isTeacher ? `🌱 아기 새싹 (${waterCount}/100 💧)` : '🌱 아기 새싹';
      this.drawSharpLabel(cx, py - 18, bText0, {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#4ade80',
        textColor: '#bbf7d0',
        fontSize: 11,
        paddingX: 7,
        height: 19
      });
    }

    // =========================================================================
    // STAGE 1: 100 ~ 999 WATER (1차 성장 - 무럭무럭 관엽식물)
    // =========================================================================
    else if (stage === 1) {
      // Floor Shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy + 18, 16, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Modern Ceramic Planter Pot
      const potW = 24;
      const potH = 17;
      const potX = cx - 12;
      const potY = cy + 2;
      const potGrad = this.ctx.createLinearGradient(potX, potY, potX + potW, potY);
      potGrad.addColorStop(0, '#e2e8f0');
      potGrad.addColorStop(0.5, '#ffffff');
      potGrad.addColorStop(1, '#cbd5e1');
      this.ctx.fillStyle = potGrad;
      this.ctx.beginPath();
      this.ctx.roundRect(potX, potY, potW, potH, [1, 1, 4, 4]);
      this.ctx.fill();
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.fillRect(potX - 1, potY - 1, potW + 2, 3);
      this.ctx.fillStyle = '#451a03';
      this.ctx.fillRect(potX + 2, potY + 1, potW - 4, 3);

      // Lush Bushy Leaves
      this.ctx.fillStyle = '#065f46';
      this.ctx.beginPath();
      this.ctx.ellipse(cx - 10, cy - 6, 9, 6, -0.4, 0, Math.PI * 2);
      this.ctx.ellipse(cx + 10, cy - 5, 9, 6, 0.4, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#059669';
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy - 10, 11, 7, 0, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#10b981';
      this.ctx.beginPath();
      this.ctx.ellipse(cx - 6, cy - 9, 7, 4, -0.2, 0, Math.PI * 2);
      this.ctx.ellipse(cx + 6, cy - 8, 7, 4, 0.2, 0, Math.PI * 2);
      this.ctx.fill();

      // Badge
      const bText1 = isTeacher ? `🌿 무럭무럭 식물 (${waterCount}/1,000 💧)` : '🌿 무럭무럭 식물';
      this.drawSharpLabel(cx, py - 20, bText1, {
        bgColor: 'rgba(6, 78, 59, 0.94)',
        borderColor: '#34d399',
        textColor: '#ecfdf5',
        fontSize: 11.5,
        paddingX: 8,
        height: 20
      });
    }

    // =========================================================================
    // STAGE 2: 1000 ~ 2999 WATER (2차 성장 - 거대 대형 생명수)
    // =========================================================================
    else if (stage === 2) {
      // Floor Shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy + 18, 22, 8, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Slate Ornate Planter with Bronze Rim
      const potW = 28;
      const potH = 20;
      const potX = cx - 14;
      const potY = cy;
      this.ctx.fillStyle = '#1e293b';
      this.ctx.beginPath();
      this.ctx.roundRect(potX, potY, potW, potH, [2, 2, 5, 5]);
      this.ctx.fill();
      this.ctx.fillStyle = '#d97706';
      this.ctx.fillRect(potX - 2, potY - 1, potW + 4, 3);
      this.ctx.fillStyle = '#3f1c07';
      this.ctx.fillRect(potX + 2, potY + 1, potW - 4, 3);

      // Strong Wooden Trunk & Branches
      this.ctx.strokeStyle = '#78350f';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy + 2);
      this.ctx.lineTo(cx, cy - 8);
      this.ctx.stroke();

      // Broad Grand Canopy (reaching up)
      this.ctx.fillStyle = '#064e3b';
      this.ctx.beginPath();
      this.ctx.arc(cx - 12, cy - 12, 12, 0, Math.PI * 2);
      this.ctx.arc(cx + 12, cy - 11, 12, 0, Math.PI * 2);
      this.ctx.arc(cx, cy - 16, 14, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#047857';
      this.ctx.beginPath();
      this.ctx.arc(cx - 7, cy - 14, 10, 0, Math.PI * 2);
      this.ctx.arc(cx + 7, cy - 13, 10, 0, Math.PI * 2);
      this.ctx.arc(cx, cy - 20, 11, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#10b981';
      this.ctx.beginPath();
      this.ctx.arc(cx - 4, cy - 16, 6, 0, Math.PI * 2);
      this.ctx.arc(cx + 5, cy - 15, 6, 0, Math.PI * 2);
      this.ctx.fill();

      // Hanging Vine Strands
      this.ctx.strokeStyle = '#34d399';
      this.ctx.lineWidth = 1.2;
      this.ctx.beginPath();
      this.ctx.moveTo(cx - 10, cy - 8);
      this.ctx.lineTo(cx - 10, cy - 2);
      this.ctx.moveTo(cx + 11, cy - 7);
      this.ctx.lineTo(cx + 11, cy - 1);
      this.ctx.stroke();

      // Badge
      const bText2 = isTeacher ? `🌳 거대 생명수 (${waterCount}/2,000 💧)` : '🌳 거대 생명수';
      this.drawSharpLabel(cx, py - 26, bText2, {
        bgColor: 'rgba(6, 78, 59, 0.95)',
        borderColor: '#10b981',
        textColor: '#a7f3d0',
        fontSize: 12,
        paddingX: 9,
        height: 21
      });
    }

    // =========================================================================
    // STAGE 3: 2000+ WATER (3차 최종 성장 - 숭실 생명의 만개목 🌸)
    // =========================================================================
    else {
      const now = Date.now();
      const pulse = Math.sin(now / 350) * 3;

      // Magical Pulsing Radial Aura
      const auraGrad = this.ctx.createRadialGradient(cx, cy - 14, 6, cx, cy - 14, 34 + pulse);
      auraGrad.addColorStop(0, 'rgba(251, 113, 133, 0.45)');
      auraGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.25)');
      auraGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      this.ctx.fillStyle = auraGrad;
      this.ctx.beginPath();
      this.ctx.arc(cx, cy - 14, 34 + pulse, 0, Math.PI * 2);
      this.ctx.fill();

      // Floor Shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      this.ctx.beginPath();
      this.ctx.ellipse(cx, cy + 18, 25, 9, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Imperial Gold Rim Royal Pot
      const potW = 32;
      const potH = 22;
      const potX = cx - 16;
      const potY = cy;
      this.ctx.fillStyle = '#312e81'; // Royal indigo pot
      this.ctx.beginPath();
      this.ctx.roundRect(potX, potY, potW, potH, [3, 3, 6, 6]);
      this.ctx.fill();
      this.ctx.fillStyle = '#f59e0b'; // Gold rim
      this.ctx.fillRect(potX - 2, potY - 2, potW + 4, 4);
      this.ctx.fillStyle = '#fb7185'; // Ruby jewel
      this.ctx.beginPath();
      this.ctx.arc(cx, potY + 8, 3, 0, Math.PI * 2);
      this.ctx.fill();

      // Sacred Golden Trunk
      this.ctx.strokeStyle = '#92400e';
      this.ctx.lineWidth = 5;
      this.ctx.beginPath();
      this.ctx.moveTo(cx, cy + 2);
      this.ctx.lineTo(cx, cy - 10);
      this.ctx.stroke();

      // Majestic Flowering Canopy
      this.ctx.fillStyle = '#065f46';
      this.ctx.beginPath();
      this.ctx.arc(cx - 14, cy - 14, 13, 0, Math.PI * 2);
      this.ctx.arc(cx + 14, cy - 13, 13, 0, Math.PI * 2);
      this.ctx.arc(cx, cy - 19, 16, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#10b981';
      this.ctx.beginPath();
      this.ctx.arc(cx - 8, cy - 16, 11, 0, Math.PI * 2);
      this.ctx.arc(cx + 8, cy - 15, 11, 0, Math.PI * 2);
      this.ctx.arc(cx, cy - 22, 13, 0, Math.PI * 2);
      this.ctx.fill();

      // Blooming Flowers (🌸 Pink & Gold Cherry / Lotus Blossoms)
      const flowers = [
        { x: cx - 14, y: cy - 16, r: 4 },
        { x: cx + 13, y: cy - 15, r: 4 },
        { x: cx, y: cy - 28, r: 5 },
        { x: cx - 6, y: cy - 23, r: 4 },
        { x: cx + 6, y: cy - 22, r: 4 },
        { x: cx - 8, y: cy - 8, r: 3.5 },
        { x: cx + 8, y: cy - 7, r: 3.5 }
      ];

      for (const f of flowers) {
        // Petals
        this.ctx.fillStyle = '#f43f5e';
        this.ctx.beginPath();
        this.ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#fbcfe8';
        this.ctx.beginPath();
        this.ctx.arc(f.x, f.y, f.r * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        // Golden Stamen Center
        this.ctx.fillStyle = '#fef08a';
        this.ctx.beginPath();
        this.ctx.arc(f.x, f.y, 1.2, 0, Math.PI * 2);
        this.ctx.fill();
      }

      // Floating Magic Sparkles
      const sp1 = (now / 200) % 20;
      this.ctx.fillStyle = '#fef08a';
      this.ctx.fillRect(cx - 16 + Math.sin(now / 300) * 8, cy - 30 - (sp1 % 10), 2, 2);
      this.ctx.fillRect(cx + 14 + Math.cos(now / 300) * 8, cy - 28 - ((sp1 + 5) % 10), 2, 2);

      // Grand Badge
      const bText3 = '🌸 만개목';
      this.drawSharpLabel(cx, py - 32, bText3, {
        bgColor: 'rgba(88, 28, 135, 0.95)',
        borderColor: '#f43f5e',
        textColor: '#fef08a',
        fontSize: 12.5,
        paddingX: 10,
        height: 22
      });
    }

    this.ctx.restore();
  }

  // Peaceful Standby Chamber when boss raid is inactive
  drawPeacefulBossChamber(cr) {
    this.ctx.save();
    const bx = 15 * 32;
    const by = 8 * 32;

    const time = Date.now() / 1000;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2);

    // Soft pulsing standby rune circle
    this.ctx.strokeStyle = `rgba(59, 130, 246, ${0.35 + 0.25 * pulse})`;
    this.ctx.lineWidth = 2.5;
    this.ctx.setLineDash([8, 6]);
    this.ctx.beginPath();
    this.ctx.arc(bx + 16, by + 16, 52, 0, Math.PI * 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Outer faint rune ring
    this.ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.arc(bx + 16, by + 16, 68, 0, Math.PI * 2);
    this.ctx.stroke();

    // Central stand-by pedestal
    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
    this.ctx.beginPath();
    this.ctx.ellipse(bx + 16, by + 24, 38, 14, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Standby crystal
    const floatY = Math.sin(time * 3) * 3;
    this.ctx.fillStyle = `rgba(147, 197, 253, ${0.7 + 0.3 * pulse})`;
    this.ctx.beginPath();
    this.ctx.moveTo(bx + 16, by + 4 + floatY);
    this.ctx.lineTo(bx + 24, by + 16 + floatY);
    this.ctx.lineTo(bx + 16, by + 28 + floatY);
    this.ctx.lineTo(bx + 8, by + 16 + floatY);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.strokeStyle = '#93c5fd';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // Floating Standby Text (shadowBlur 대신 얇은 다크 스트로크 아웃라인으로 가독성 + 프레임 확보)
    this.ctx.textAlign = 'center';
    this.ctx.font = 'bold 13px sans-serif';
    this.ctx.lineWidth = 3;
    this.ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
    this.ctx.strokeText('⚔️ [보스 레이드 대기실]', bx + 16, by - 36);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillText('⚔️ [보스 레이드 대기실]', bx + 16, by - 36);

    this.ctx.font = '11px sans-serif';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('현재 출현한 보스가 없습니다', bx + 16, by - 18);
    this.ctx.fillText('(교사의 레이드 소환 대기 중)', bx + 16, by - 4);

    this.ctx.restore();
  }

  // High-Res Hallway Fallen Developer Note (떨어진 개발자노트 제1편 - 정수기와 거울 사이)
  drawHighResDevNote(px, py, labelText = '📜 떨어진 개발자노트 (제1편)') {
    this.ctx.save();
    const time = Date.now() / 1000;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);

    // 1. Shimmering Golden Aura on Floor
    this.ctx.fillStyle = `rgba(245, 158, 11, ${0.25 + 0.2 * pulse})`;
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 24, 16 + pulse * 2, 6, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Leather-bound vintage developer notebook (slightly tilted on ground)
    this.ctx.save();
    this.ctx.translate(px + 16, py + 14);
    this.ctx.rotate(-0.08);

    // Book Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    this.ctx.fillRect(-12, -4, 25, 18);

    // Leather Cover (Navy / Midnight Blue)
    this.ctx.fillStyle = '#1e1b4b';
    this.ctx.fillRect(-14, -10, 28, 20);
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 1.2;
    this.ctx.strokeRect(-14, -10, 28, 20);

    // Golden Spine & Corners
    this.ctx.fillStyle = '#d97706';
    this.ctx.fillRect(-14, -10, 4, 20);
    this.ctx.fillRect(11, -10, 3, 3);
    this.ctx.fillRect(11, 7, 3, 3);

    // Parchment Pages (Cream / Antique White)
    this.ctx.fillStyle = '#fef3c7';
    this.ctx.fillRect(-10, -8, 22, 16);

    // Handwritten Code / Note Lines
    this.ctx.fillStyle = '#92400e';
    this.ctx.fillRect(-8, -5, 12, 1.2);
    this.ctx.fillRect(-8, -2, 16, 1.2);
    this.ctx.fillRect(-8, 1, 14, 1.2);
    this.ctx.fillRect(-8, 4, 10, 1.2);

    // Red Bookmark Ribbon hanging out
    this.ctx.fillStyle = '#dc2626';
    this.ctx.beginPath();
    this.ctx.moveTo(0, 7);
    this.ctx.lineTo(3, 14);
    this.ctx.lineTo(0, 13);
    this.ctx.lineTo(-3, 14);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.restore();

    // 3. Magical Sparkles (fixed to world coordinates)
    const sp1X = px + 16 + Math.cos(time * 2) * 14;
    const sp1Y = py + 12 + Math.sin(time * 2) * 8;
    this.ctx.fillStyle = '#fef08a';
    this.ctx.beginPath();
    this.ctx.arc(sp1X, sp1Y, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    const sp2X = px + 16 + Math.sin(time * 2.7) * 12;
    const sp2Y = py + 14 + Math.cos(time * 2.7) * 9;
    this.ctx.fillStyle = '#fde047';
    this.ctx.beginPath();
    this.ctx.arc(sp2X, sp2Y, 1.2, 0, Math.PI * 2);
    this.ctx.fill();

    // 4. Sharp Badge Label (aligned to camera & world coordinates)
    this.drawSharpLabel(px + 16, py - 18, labelText, {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11,
      paddingX: 7,
      height: 19
    });

    this.ctx.restore();
  }

  // ========================================================
  // 🏛️ 숭실역사관: 고품격 박물관 & 4티어 몬스터 필드 렌더링
  // ========================================================

  // High-Res Polished Marble Checkerboard Floor Tile
  drawHighResMarbleFloor(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;
    const isDark = (tx + ty) % 2 === 0;

    // High-polish marble stone base
    this.ctx.fillStyle = isDark ? '#1e293b' : '#334155';
    this.ctx.fillRect(px, py, 32, 32);

    // Marble subtle veining
    this.ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.14)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 4, py + 8);
    this.ctx.lineTo(px + 18, py + 22);
    this.ctx.lineTo(px + 28, py + 16);
    this.ctx.stroke();

    // Subtle edge bevel
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    this.ctx.fillRect(px, py, 32, 1);
    this.ctx.fillRect(px, py, 1, 32);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    this.ctx.fillRect(px, py + 31, 32, 1);
    this.ctx.fillRect(px + 31, py, 1, 32);
  }

  renderHistoryMuseum(cr) {
    const app = window.MainApp;
    let clues = [false, false, false, false];
    if (app && app.playerData) {
      if (Array.isArray(app.playerData.historyVitrines)) clues = app.playerData.historyVitrines;
      else if (Array.isArray(app.playerData.historyClues)) clues = app.playerData.historyClues;
    }
    const solvedCount = clues.filter(Boolean).length;
    const now = Date.now();

    // 1. Central Plush Red Velvet Runner (from exit door at 15, 17 to altar at 15, 5)
    this.ctx.fillStyle = '#881337'; // rich royal burgundy
    this.ctx.fillRect(13.8 * 32, 4.8 * 32, 2.4 * 32, 12.4 * 32);
    this.ctx.strokeStyle = '#f59e0b'; // golden border
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(13.8 * 32, 4.8 * 32, 2.4 * 32, 12.4 * 32);

    // Velvet gold fringe trims
    this.ctx.fillStyle = '#fbbf24';
    for (let gy = 5.2 * 32; gy < 17 * 32; gy += 16) {
      this.ctx.fillRect(13.8 * 32 - 1, gy, 2, 4);
      this.ctx.fillRect(16.2 * 32 - 1, gy, 2, 4);
    }

    // 2. Gilded Wall Portraits on North Wall (x: 8 Baird, x: 22 Jo Man-sik & Yun Dong-ju)
    this.drawMuseumPortrait(8 * 32, 2 * 32 - 4, '베어드 박사 (Baird)', '🏛️');
    this.drawMuseumPortrait(22 * 32, 2 * 32 - 4, '조만식 선생 & 윤동주', '🌟');

    // 3. Central Grand Mission Blackboard & History Banner
    const hw = 18 * 32;
    const hx = Math.round((15 * 32) - (hw / 2));
    this.drawSharpLabel(15 * 32, 1.8 * 32, '🏛️ [숭실역사관] 1897년 평양에서 시작된 127년 역사와 사명', {
      bgColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: '#f59e0b',
      borderWidth: 2,
      textColor: '#fef08a',
      fontSize: 13,
      paddingX: 16,
      height: 26
    });

    // 4. Draw 4 Glass Display Vitrines (전시관 쇼케이스)
    // Vitrine 1 (x: 6, y: 7) - 1897 평양 창립관
    this.drawMuseumVitrine(6 * 32, 7 * 32, 1, '1897 평양 창립관', '📜', clues[0]);

    // Vitrine 2 (x: 6, y: 13) - 1938 민족신앙 수호관
    this.drawMuseumVitrine(6 * 32, 13 * 32, 2, '1938 민족신앙 수호관', '🕊️', clues[1]);

    // Vitrine 3 (x: 24, y: 7) - 1954 서울 재건관
    this.drawMuseumVitrine(24 * 32, 7 * 32, 3, '1954 서울 재건관', '🧱', clues[2]);

    // Vitrine 4 (x: 24, y: 13) - 숭실의 위인관
    this.drawMuseumVitrine(24 * 32, 13 * 32, 4, '숭실의 위인관', '✒️', clues[3]);

    // 5. Draw 4-Tier Heritage Weapon Crafting Altar (x: 15, y: 4)
    this.drawHeritageCraftAltar(15 * 32, 4.2 * 32, solvedCount >= 4);

    // 6. Render History Monsters (시간의 수호석상, 불멸의 파수병, 기록관 골렘, 사명의 기사)
    this.renderHistoryMonsters();

    // 7. Far Left Wall Secret Room Easter Egg Doorway (x: 1, y: 10)
    this.drawHistorySecretDoor(1 * 32, 10 * 32);

    // 8. Library Missing Book (숭실역사관 전시실 고문서 도록: x: 27, y: 4 — 우측 상단 구석)
    if (!window.MainApp || typeof window.MainApp.isQuestLibBookHiCollected !== 'function' || !window.MainApp.isQuestLibBookHiCollected()) {
      const histBook = (cr && cr.interactive) ? cr.interactive.find(i => i.id === 'quest_library_book_history') : null;
      const hbx = histBook ? histBook.x : 27;
      const hby = histBook ? histBook.y : 4;
      this.drawQuestLibraryBook(hbx * 32, hby * 32, 'red');
    }

    // 9. Mystery Quest B Clue 2 (숭실역사관 전시실 음성 기록: x: 15, y: 10)
    if (window.MainApp && typeof window.MainApp.isMysteryLetterClueActive === 'function' && window.MainApp.isMysteryLetterClueActive(2)) {
      this.drawMysteryClueSpot(15 * 32, 10 * 32, '🎧', '🔎 단서 2: 음성 기록');
    }
  }

  // Far Left Wall Secret Room Easter Egg Doorway in History Hall
  drawHistorySecretDoor(dx, dy) {
    const ctx = this.ctx;
    ctx.save();

    const app = window.MainApp;
    const isUnlocked = !!(app && app.playerData && app.playerData.secretHistoryRoomUnlocked);
    const time = Date.now() / 300;
    const pulse = 0.5 + 0.5 * Math.sin(time);

    // 1. Secret stone archway shadow and carved opening into left wall
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(dx - 12, dy - 20, 36, 56, [14, 14, 0, 0]);
    ctx.fill();

    // 2. Subtle ancient golden or cyan rune outline
    ctx.strokeStyle = isUnlocked
      ? `rgba(56, 189, 248, ${0.6 + 0.4 * pulse})`
      : `rgba(245, 158, 11, ${0.4 + 0.4 * pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Shimmering mystical particle glow inside the portal
    ctx.fillStyle = isUnlocked
      ? `rgba(56, 189, 248, ${0.2 + 0.2 * pulse})`
      : `rgba(251, 191, 36, ${0.15 + 0.15 * pulse})`;
    ctx.beginPath();
    ctx.roundRect(dx - 8, dy - 16, 28, 48, [12, 12, 0, 0]);
    ctx.fill();

    // 4. Floating ancient key icon
    const bob = Math.sin(time * 2) * 3;
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isUnlocked ? '✨' : '🗝️', dx + 6, dy + bob);

    // 5. Secret Easter egg archway - text label hidden as requested
    // (Player can interact naturally via SPACE prompt)

    ctx.restore();
  }

  // ========================================================
  // SCENE RENDERING: SECRET HISTORY ARCHIVE (역사관 절반 크기 비밀의 방)
  // ========================================================
  renderSecretHistoryRoom(cr) {
    const curW = this.getMapWidth(); // 16
    const curH = this.getMapHeight(); // 20

    // 1. Ancient Gilded Sanctuary Floor & Wall Bounds
    for (let tx = 0; tx < curW; tx++) {
      for (let ty = 0; ty < curH; ty++) {
        if (ty <= 2 || tx === 0 || tx === curW - 1 || ty >= curH - 2) {
          this.drawHighResWall(tx, ty, true);
        } else {
          // Dark royal slate marble floor tiles with subtle rune borders
          const isAlt = (tx + ty) % 2 === 0;
          this.ctx.fillStyle = isAlt ? '#0f172a' : '#1e293b';
          this.ctx.fillRect(tx * 32, ty * 32, 32, 32);
          this.ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(tx * 32, ty * 32, 32, 32);
        }
      }
    }

    // 2. Central Plush Crimson Velvet Runner (from door at x: 8, y: 17 to chest at x: 8, y: 5)
    this.ctx.fillStyle = '#881337'; // royal burgundy
    this.ctx.fillRect(7 * 32 + 2, 5 * 32, 2 * 32 - 4, 12 * 32);
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(7 * 32 + 2, 5 * 32, 2 * 32 - 4, 12 * 32);

    // Velvet gold fringe trims
    this.ctx.fillStyle = '#fbbf24';
    for (let gy = 5.2 * 32; gy < 17 * 32; gy += 16) {
      this.ctx.fillRect(7 * 32 + 1, gy, 2, 4);
      this.ctx.fillRect(9 * 32 - 3, gy, 2, 4);
    }

    // 3. Wall Banner
    this.drawSharpLabel(8 * 32, 1.8 * 32, '🗝️ [숭실 비밀의 서고]', {
      bgColor: 'rgba(15, 23, 42, 0.96)',
      borderColor: '#fbbf24',
      borderWidth: 2,
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 14,
      height: 24
    });

    // 4. Wall Torches on North Wall
    this.drawWallTorch(4 * 32, 2 * 32 + 8);
    this.drawWallTorch(12 * 32, 2 * 32 + 8);

    // 5. Secret Treasure Chest (x: 8, y: 5)
    this.drawSecretTreasureChest(8 * 32, 5 * 32);

    // 6. Ancient Secret Bookshelves on Left & Right
    this.drawSecretBookshelf(3 * 32, 6 * 32, '📚 독립운동 비화록 (평양편)');
    this.drawSecretBookshelf(12 * 32, 6 * 32, '📚 127년 사명록 (서울편)');

    // 7. Exit Door Archway (x: 8, y: 17)
    this.drawSecretRoomExitDoor(8 * 32, 17 * 32);
  }

  // Draw Wall Torch / Sconce with animated flame
  drawWallTorch(x, y) {
    const ctx = this.ctx;
    ctx.save();
    // Iron bracket
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + 14, y + 10, 4, 12);
    ctx.fillRect(x + 11, y + 8, 10, 4);
    // Torch cup
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 12, y + 5, 8, 4);
    // Animated flickering flame
    const flicker = Math.sin(Date.now() / 80 + x) * 2;
    const flameH = 10 + Math.sin(Date.now() / 110 + y) * 3;
    // Outer glow
    ctx.fillStyle = 'rgba(249, 115, 22, 0.2)';
    ctx.beginPath();
    ctx.arc(x + 16, y - 2, 14, 0, Math.PI * 2);
    ctx.fill();
    // Flame
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.ellipse(x + 16 + flicker, y - 2, 5, flameH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(x + 16 + flicker * 0.5, y - 1, 2.5, flameH / 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw Ancient Secret Bookshelf
  drawSecretBookshelf(x, y, label) {
    const ctx = this.ctx;
    ctx.save();
    // Mahogany wood frame
    ctx.fillStyle = '#3b1706';
    ctx.fillRect(x, y, 44, 52);
    ctx.fillStyle = '#54230b';
    ctx.fillRect(x + 3, y + 3, 38, 46);
    // Shelf divider
    ctx.fillStyle = '#3b1706';
    ctx.fillRect(x + 3, y + 25, 38, 4);
    // Leather book spines
    const bookColors = ['#991b1b', '#1e3a8a', '#15803d', '#b45309', '#581c87', '#0f766e'];
    for (let bx = x + 5; bx < x + 38; bx += 5) {
      ctx.fillStyle = bookColors[(bx * 7) % bookColors.length];
      ctx.fillRect(bx, y + 7, 4, 18);
      ctx.fillRect(bx, y + 29, 4, 18);
      // Gold foil ribbing
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(bx, y + 12, 4, 1.5);
      ctx.fillRect(bx, y + 34, 4, 1.5);
    }
    this.drawSharpLabel(x + 22, y + 54, label, {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#fbbf24',
      borderWidth: 1.2,
      textColor: '#fef08a',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
    ctx.restore();
  }

  // Draw Secret Treasure Chest
  drawSecretTreasureChest(x, y) {
    const ctx = this.ctx;
    ctx.save();
    const app = window.MainApp;
    const isOpened = app && app.playerData && app.playerData.openedSecretHistoryChest;
    const time = Date.now() / 250;
    const bob = Math.sin(time) * 2;

    // Altar pedestal
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 8, y + 14, 48, 16);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 8, y + 14, 48, 16);

    // Glowing aura
    const pulse = 0.3 + 0.2 * Math.sin(time * 1.5);
    ctx.fillStyle = isOpened ? 'rgba(148, 163, 184, 0.2)' : `rgba(245, 158, 11, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, y + 8 + bob, 22, 0, Math.PI * 2);
    ctx.fill();

    // Chest Body (Ancient Gilded Mahogany)
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2 + bob, 28, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Gold Straps
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x + 6, y + 2 + bob, 3, 18);
    ctx.fillRect(x + 23, y + 2 + bob, 3, 18);

    // Keyhole or Opened Glow
    if (isOpened) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(x + 16, y + 7 + bob, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(x + 16, y + 10 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 15, y + 10 + bob, 2, 4);
    }

    // Label
    const chestLabel = isOpened ? '✨ 숭실 고대 비전의 보물함 (개방됨)' : '✨ 숭실 고대 비전의 보물함';
    this.drawSharpLabel(x + 16, y + 28, chestLabel, {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: isOpened ? '#94a3b8' : '#f59e0b',
      borderWidth: 1.5,
      textColor: isOpened ? '#94a3b8' : '#fef08a',
      fontSize: 11,
      paddingX: 8,
      height: 20
    });
    ctx.restore();
  }

  // Draw Secret Room Exit Door leading back to History Museum
  drawSecretRoomExitDoor(x, y) {
    const ctx = this.ctx;
    ctx.save();
    // Archway
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(x - 20, y - 6, 72, 14, [4, 4, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Draw Gilded Museum Oil Painting Portrait
  drawMuseumPortrait(px, py, title, icon) {
    this.ctx.save();
    // Gold Frame
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(px - 14, py - 12, 28, 30);
    this.ctx.fillStyle = '#f59e0b';
    this.ctx.fillRect(px - 12, py - 10, 24, 26);
    // Canvas
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px - 9, py - 7, 18, 20);

    // Icon
    this.ctx.font = '14px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(icon, px, py + 2);

    this.ctx.restore();
  }

  // Draw Museum Glass Vitrine Display Case
  drawMuseumVitrine(px, py, index, label, relicIcon, visited) {
    this.ctx.save();

    // 1. Ceiling Spotlight Beam
    this.ctx.fillStyle = visited ? 'rgba(250, 204, 21, 0.15)' : 'rgba(56, 189, 248, 0.12)';
    this.ctx.beginPath();
    this.ctx.moveTo(px + 16, py - 40);
    this.ctx.lineTo(px - 12, py + 24);
    this.ctx.lineTo(px + 44, py + 24);
    this.ctx.closePath();
    this.ctx.fill();

    // 2. Mahogany Wood Plinth / Stand
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(px - 6, py + 12, 44, 18);
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(px - 4, py + 14, 40, 14);

    // 3. Brass Plate with Vitrine Number
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillRect(px + 6, py + 18, 20, 6);

    // 4. Tempered Glass Vitrine Enclosure
    this.ctx.fillStyle = visited ? 'rgba(254, 240, 138, 0.18)' : 'rgba(224, 242, 254, 0.22)';
    this.ctx.fillRect(px - 2, py - 16, 36, 28);
    this.ctx.strokeStyle = visited ? '#fbbf24' : '#38bdf8';
    this.ctx.lineWidth = 1.5;
    this.ctx.strokeRect(px - 2, py - 16, 36, 28);

    // Glass reflection diagonal glare
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(px + 4, py - 14);
    this.ctx.lineTo(px + 28, py + 8);
    this.ctx.stroke();

    // 5. Floating Relic Artifact
    this.ctx.font = '16px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(relicIcon, px + 16, py - 2);

    // 6. Vitrine Pill Badge
    const badgeText = visited ? `✓ ${label}` : `🔍 ${label}`;
    this.drawSharpLabel(px + 16, py - 28, badgeText, {
      bgColor: visited ? 'rgba(20, 83, 45, 0.95)' : 'rgba(15, 23, 42, 0.95)',
      borderColor: visited ? '#4ade80' : '#38bdf8',
      textColor: visited ? '#86efac' : '#e0f2fe',
      fontSize: 11.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // Draw 4-Tier Heritage Weapon Crafting Altar
  drawHeritageCraftAltar(px, py, unlocked) {
    this.ctx.save();

    // Glowing Sacred Altar Base
    this.ctx.fillStyle = unlocked ? 'rgba(245, 158, 11, 0.25)' : 'rgba(100, 116, 139, 0.18)';
    this.ctx.beginPath();
    this.ctx.ellipse(px + 16, py + 18, 36, 14, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Granite Pedestal
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(px - 14, py + 4, 60, 20);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(px - 12, py + 6, 56, 16);

    // Golden Anvil / Weapon Forge Shrine
    this.ctx.fillStyle = unlocked ? '#d97706' : '#64748b';
    this.ctx.fillRect(px - 4, py - 8, 40, 12);
    this.ctx.fillStyle = unlocked ? '#fbbf24' : '#94a3b8';
    this.ctx.fillRect(px + 2, py - 12, 28, 4);

    // Sacred Sword Silhouette
    this.ctx.font = '20px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('⚔️', px + 16, py - 10);

    // Label
    const altarTitle = unlocked ? '✨ 숭실 역사관 신비한 제단' : '🔒 숭실 역사관 신비한 제단';
    this.drawSharpLabel(px + 16, py - 28, altarTitle, {
      bgColor: unlocked ? 'rgba(120, 53, 15, 0.95)' : 'rgba(30, 41, 59, 0.95)',
      borderColor: unlocked ? '#f59e0b' : '#64748b',
      textColor: unlocked ? '#fef08a' : '#cbd5e1',
      fontSize: 12,
      paddingX: 10,
      height: 22
    });

    this.ctx.restore();
  }

  // Roaming & Respawn Logic for Cafeteria Monsters (5마리 음식물 & 잔반 몬스터)
  updateCafeteriaMonsters() {
    if (!this.player || this.player.room !== 'room_cafeteria') return;
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.cafeteriaMonsters) return;

    const now = Date.now();
    for (const mob of cr.cafeteriaMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          if (mob.spawnX !== undefined && mob.spawnY !== undefined) {
            mob.x = mob.spawnX;
            mob.y = mob.spawnY;
          } else if (mob.id === 'caf_mob_kitchen_1') {
            mob.x = 5; mob.y = 6;
          } else if (mob.id === 'caf_mob_kitchen_2') {
            mob.x = 8; mob.y = 11;
          } else if (mob.id === 'caf_mob_teacher_1') {
            mob.x = 36; mob.y = 4;
          } else if (mob.id === 'caf_mob_teacher_2') {
            mob.x = 36; mob.y = 12;
          } else if (mob.zone === 'tray_return') {
            mob.x = 36; mob.y = 18;
          } else if (mob.id === 'caf_mob_table_1') {
            mob.x = 18; mob.y = 8;
          } else {
            mob.x = 24; mob.y = 11;
          }
          mob.targetX = mob.x;
          mob.targetY = mob.y;
        }
        continue;
      }

      if (mob.inBattle) continue;

      if (mob.roam) {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 1000 + Math.random() * 2000;
        }

        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.1) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            if (mob.id === 'caf_mob_kitchen_1') {
              mob.targetX = Math.round((4 + Math.random() * 3) * 10) / 10;
              mob.targetY = Math.round((6.2 + Math.random() * 1.1) * 10) / 10;
            } else if (mob.id === 'caf_mob_kitchen_2') {
              mob.targetX = Math.round((6 + Math.random() * 3) * 10) / 10;
              mob.targetY = Math.round((10 + Math.random() * 2) * 10) / 10;
            } else if (mob.id === 'caf_mob_teacher_1') {
              mob.targetX = Math.round((34 + Math.random() * 4) * 10) / 10;
              mob.targetY = Math.round((3.5 + Math.random() * 1.5) * 10) / 10;
            } else if (mob.id === 'caf_mob_teacher_2') {
              mob.targetX = Math.round((34 + Math.random() * 4) * 10) / 10;
              mob.targetY = Math.round((11.5 + Math.random() * 1.5) * 10) / 10;
            } else if (mob.zone === 'tray_return') {
              mob.targetX = Math.round((34 + Math.random() * 4) * 10) / 10;
              mob.targetY = Math.round((17 + Math.random() * 1.1) * 10) / 10;
            } else if (mob.id === 'caf_mob_table_1') {
              mob.targetX = 18;
              mob.targetY = Math.round((6 + Math.random() * 7) * 10) / 10;
            } else {
              mob.targetX = 24;
              mob.targetY = Math.round((6 + Math.random() * 7) * 10) / 10;
            }
            mob.nextMoveTime = now + 2500 + Math.random() * 3500;
          }
        } else {
          const step = 0.015;
          mob.x += (dx / dist) * Math.min(step, dist);
          mob.y += (dy / dist) * Math.min(step, dist);
        }
      }
    }
  }

  renderCafeteriaMonsters() {
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.cafeteriaMonsters) return;

    const now = Date.now();
    for (const mob of cr.cafeteriaMonsters) {
      if (mob.defeated) continue;

      const floatY = Math.sin((now + mob.x * 200) / 200) * 3;
      const px = mob.x * 32;
      const py = mob.y * 32 + floatY;

      // Drop shadow on floor
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, mob.y * 32 + 28, 14, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Monster Sprite with Food/Waste Aura
      this.ctx.save();
      this.ctx.fillStyle = mob.zone === 'kitchen' ? 'rgba(234, 88, 12, 0.25)' :
                           (mob.zone === 'tray_return' ? 'rgba(161, 98, 7, 0.25)' :
                           (mob.zone === 'teacher_room' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(56, 189, 248, 0.25)'));
      this.ctx.beginPath();
      this.ctx.arc(px + 16, py + 12, 18, 0, Math.PI * 2);
      this.ctx.fill();

      // Main Icon
      this.ctx.font = '22px sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(mob.icon, px + 16, py + 12);
      this.ctx.restore();

      // HP Bar
      const hpW = 42;
      const hpH = 6;
      const hpX = px + 16 - hpW / 2;
      const hpY = py - 14;
      const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));

      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(hpX, hpY, hpW, hpH);
      this.ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
      this.ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

      // Name & Icon Label below
      this.drawSharpLabel(px + 16, py + 38, `${mob.icon} ${mob.name}`, {
        bgColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#10b981',
        textColor: '#a7f3d0',
        fontSize: 11,
        paddingX: 8,
        height: 20
      });
    }
  }

  // Roaming & Respawn Logic for History Museum Monsters
  updateHistoryMonsters() {
    if (!this.player || this.player.room !== 'room_history') return;
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.historyMonsters) return;

    const now = Date.now();
    for (const mob of cr.historyMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          mob.x = Math.round(8 + Math.random() * 14);
          mob.y = Math.round(7 + Math.random() * 8);
          mob.targetX = mob.x;
          mob.targetY = mob.y;
        }
        continue;
      }

      if (mob.inBattle) continue;

      if (mob.roam) {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 1000 + Math.random() * 2000;
        }

        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.1) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            // Pick new target in museum wings (x: 8 ~ 22, y: 7 ~ 15)
            mob.targetX = Math.round((8 + Math.random() * 14) * 10) / 10;
            mob.targetY = Math.round((7 + Math.random() * 8) * 10) / 10;
            mob.nextMoveTime = now + 2500 + Math.random() * 3500;
          }
        } else {
          const step = 0.015;
          mob.x += (dx / dist) * Math.min(step, dist);
          mob.y += (dy / dist) * Math.min(step, dist);
        }
      }
    }
  }

  renderHistoryMonsters() {
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.historyMonsters) return;

    const now = Date.now();
    for (const mob of cr.historyMonsters) {
      if (mob.defeated) continue;

      const floatY = Math.sin((now + mob.x * 200) / 200) * 3;
      const px = mob.x * 32;
      const py = mob.y * 32 + floatY;

      // Drop shadow on marble floor
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, mob.y * 32 + 28, 14, 6, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Monster Sprite
      this.drawHistoryMonsterSprite(px, py, mob, now);

      // HP Bar
      const hpW = 42;
      const hpH = 6;
      const hpX = px + 16 - hpW / 2;
      const hpY = py - 14;
      const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));

      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(hpX, hpY, hpW, hpH);
      this.ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
      this.ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

      // Name & Icon Label below
      this.drawSharpLabel(px + 16, py + 38, `${mob.icon} ${mob.name}`, {
        bgColor: 'rgba(30, 41, 59, 0.95)',
        borderColor: '#a855f7',
        textColor: '#e9d5ff',
        fontSize: 11.5,
        paddingX: 8,
        height: 20
      });
    }
  }

  // Roaming & Respawn Logic for Indoor Gym Basketball Court Monsters (Lv.15)
  updateGymMonsters() {
    if (!this.player || this.player.room !== 'room_gym') return;
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.gymMonsters) return;

    const now = Date.now();
    for (const mob of cr.gymMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          mob.x = mob.spawnX !== undefined ? mob.spawnX : 29;
          mob.y = mob.spawnY !== undefined ? mob.spawnY : 13;
          mob.targetX = mob.x;
          mob.targetY = mob.y;
        }
        continue;
      }

      if (mob.inBattle) continue;

      if (mob.roam) {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 1000 + Math.random() * 1800;
        }

        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 0.1) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            if (mob.zone === 'left_court') {
              mob.targetX = Math.round((20 + Math.random() * 7) * 10) / 10;
              mob.targetY = Math.round((7 + Math.random() * 12) * 10) / 10;
            } else if (mob.zone === 'right_court') {
              mob.targetX = Math.round((32 + Math.random() * 7) * 10) / 10;
              mob.targetY = Math.round((7 + Math.random() * 12) * 10) / 10;
            } else if (mob.zone === 'mid_top') {
              mob.targetX = Math.round((25 + Math.random() * 9) * 10) / 10;
              mob.targetY = Math.round((6.5 + Math.random() * 4.5) * 10) / 10;
            } else {
              // center_court elite patrols near center circle
              mob.targetX = Math.round((27.5 + Math.random() * 4) * 10) / 10;
              mob.targetY = Math.round((11.5 + Math.random() * 4) * 10) / 10;
            }
            mob.nextMoveTime = now + 2200 + Math.random() * 2800;
          }
        } else {
          const step = mob.type === 'elite' ? 0.018 : 0.016;
          mob.x += (dx / dist) * Math.min(step, dist);
          mob.y += (dy / dist) * Math.min(step, dist);
        }
      }
    }
  }

  renderGymMonsters() {
    const cr = this.getCurrentClassroomData();
    if (!cr || !cr.gymMonsters) return;

    const now = Date.now();
    for (const mob of cr.gymMonsters) {
      if (mob.defeated) continue;

      const isElite = (mob.type === 'elite');
      const floatY = Math.sin((now + mob.x * 200) / (isElite ? 160 : 200)) * (isElite ? 3.5 : 2.5);
      const px = mob.x * 32;
      const py = mob.y * 32 + floatY;

      // Ground shadow
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      this.ctx.beginPath();
      this.ctx.ellipse(px + 16, mob.y * 32 + 29, isElite ? 18 : 14, isElite ? 7 : 5.5, 0, 0, Math.PI * 2);
      this.ctx.fill();

      // Custom High-Res Character Sprite by Monster Type
      if (mob.avatar === 'gym_court_king' || isElite) {
        this.drawGymCourtKingSprite(px, py, now);
      } else if (mob.avatar === 'gym_referee_golem') {
        this.drawGymRefereeGolemSprite(px, py, now);
      } else if (mob.avatar === 'gym_backboard_crusher') {
        this.drawGymBackboardCrusherSprite(px, py, now);
      } else {
        this.drawGymDunkMachineSprite(px, py, now);
      }

      // HP Bar
      const hpW = isElite ? 50 : 42;
      const hpH = 6;
      const hpX = px + 16 - hpW / 2;
      const hpY = py - (isElite ? 18 : 14);
      const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));

      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      this.ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
      this.ctx.fillStyle = '#dc2626';
      this.ctx.fillRect(hpX, hpY, hpW, hpH);
      this.ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
      this.ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

      // Name Label below
      this.drawSharpLabel(px + 16, mob.y * 32 + 40, `${mob.icon} ${mob.name}`, {
        bgColor: isElite ? 'rgba(69, 10, 10, 0.96)' : 'rgba(15, 23, 42, 0.94)',
        borderColor: isElite ? '#fbbf24' : '#38bdf8',
        textColor: isElite ? '#fef08a' : '#f8fafc',
        fontSize: isElite ? 11.5 : 11,
        paddingX: 8,
        height: 20
      });
    }
  }

  // 1) 🏀 불멸의 덩크 머신: 크림슨 강철 메카-골렘 & 마그마 농구공 드리블
  drawGymDunkMachineSprite(px, py, now) {
    const ctx = this.ctx;
    ctx.save();

    // Shoulder Heavy Pauldrons
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(px + 2, py + 12, 7, 9);
    ctx.fillRect(px + 23, py + 12, 7, 9);
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px + 2, py + 12, 7, 9);
    ctx.strokeRect(px + 23, py + 12, 7, 9);

    // Armored Torso (Dark Steel + Crimson Jersey #23)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 7, py + 12, 18, 15);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px + 9, py + 14, 14, 12);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('23', px + 16, py + 23);

    // Mecha Helmet Head & Horns
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px + 16, py + 8, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing Crimson-Gold Visor Eyes
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(px + 10, py + 6.5, 5, 3);
    ctx.fillRect(px + 17, py + 6.5, 5, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 11.5, py + 7, 2, 2);
    ctx.fillRect(px + 18.5, py + 7, 2, 2);

    // Legs & High-Top Basketball Shoes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 9, py + 26, 5, 4);
    ctx.fillRect(px + 18, py + 26, 5, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 8, py + 29, 6, 3);
    ctx.fillRect(px + 18, py + 29, 6, 3);

    // Blazing Magma Basketball Dribbling
    const bounce = Math.abs(Math.sin((now + px) / 110)) * 7;
    const bx = px + 28;
    const by = py + 17 + bounce;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  // 2) 🏀 불멸의 백보드 분쇄기: 자수정 중장갑 타이탄 & 강화유리 백보드 실드
  drawGymBackboardCrusherSprite(px, py, now) {
    const ctx = this.ctx;
    ctx.save();

    // Heavy Obsidian-Violet Titan Body
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(px + 5, py + 10, 22, 17);
    ctx.fillStyle = '#5b21b6';
    ctx.fillRect(px + 8, py + 12, 16, 13);

    // Glowing Tempered-Glass Backboard Shield on Chest/Shoulders
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 6, py + 11, 20, 12);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 12, py + 15, 8, 6);

    // Horned Titan Helm
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.arc(px + 16, py + 8, 8.5, 0, Math.PI * 2);
    ctx.fill();
    // Steel Horns
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 7);
    ctx.lineTo(px + 2, py + 2);
    ctx.lineTo(px + 10, py + 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px + 24, py + 7);
    ctx.lineTo(px + 30, py + 2);
    ctx.lineTo(px + 22, py + 4);
    ctx.fill();

    // Cyan Glowing Eyes
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 11, py + 6.5, 3.5, 3);
    ctx.fillRect(px + 17.5, py + 6.5, 3.5, 3);

    // Heavy Stompers
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 8, py + 27, 6, 5);
    ctx.fillRect(px + 18, py + 27, 6, 5);

    // Electrified Blue-Purple Basketball
    const bounce = Math.abs(Math.cos((now + px) / 115)) * 7;
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(px + 3, py + 18 + bounce, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  // 3) 📯 심연의 심판 골렘: 흑백 스트라이프 심판 갑옷 + 레드카드 & 황금 호루라기 파동
  drawGymRefereeGolemSprite(px, py, now) {
    const ctx = this.ctx;
    ctx.save();

    // Sonic Whistle Pulse Ring
    const ringR = 14 + ((now / 60) % 10);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px + 16, py + 16, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Referee Black & White Vertical Striped Armor Torso
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 7, py + 12, 18, 15);
    ctx.fillStyle = '#f8fafc';
    for (let sx = px + 9; sx <= px + 21; sx += 4) {
      ctx.fillRect(sx, py + 12, 2, 15);
    }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px + 7, py + 12, 18, 15);

    // Dark Shadow Hood / Visor Head
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px + 16, py + 8, 8, 0, Math.PI * 2);
    ctx.fill();
    // Referee Cap Visor
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 8, py + 4, 16, 3);
    // Glowing Judgment Eyes
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(px + 11, py + 7.5, 3, 2.5);
    ctx.fillRect(px + 18, py + 7.5, 3, 2.5);

    // Golden Whistle on Chest
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(px + 16, py + 16, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Raised Penalty Red Card in Left Hand
    const cardWave = Math.sin(now / 150) * 2;
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 1, py + 5 + cardWave, 6, 9);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 1, py + 5 + cardWave, 6, 9);

    // Boots
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px + 9, py + 27, 5, 4);
    ctx.fillRect(px + 18, py + 27, 5, 4);

    ctx.restore();
  }

  // 4) 🏆 불멸의 실내 코트 제왕 (엘리트): 황금 왕관·망토·쌍둥이 화염 농구공 궤도 회전
  drawGymCourtKingSprite(px, py, now) {
    const ctx = this.ctx;
    ctx.save();

    // Floor Royal Golden Crest
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 28, 18, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Flowing Royal Crimson Cape
    const capeSway = Math.sin(now / 180) * 2;
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 11);
    ctx.lineTo(px + 26, py + 11);
    ctx.lineTo(px + 30 + capeSway, py + 29);
    ctx.lineTo(px + 2 + capeSway, py + 29);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Golden-Obsidian Champion Armor Torso
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 6, py + 11, 20, 16);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 6, py + 11, 20, 16);

    // Golden Trophy Emblem on Chest
    ctx.fillStyle = '#facc15';
    ctx.fillRect(px + 12, py + 15, 8, 6);
    ctx.fillRect(px + 14, py + 21, 4, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 14.5, py + 16.5, 3, 3);

    // Champion Head & Blazing Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(px + 16, py + 7, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(px + 11, py + 6, 3.5, 3);
    ctx.fillRect(px + 17.5, py + 6, 3.5, 3);

    // 3-Pointed Golden Champion Crown with Ruby
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 2);
    ctx.lineTo(px + 9, py - 5);
    ctx.lineTo(px + 13, py - 1);
    ctx.lineTo(px + 16, py - 7);
    ctx.lineTo(px + 19, py - 1);
    ctx.lineTo(px + 23, py - 5);
    ctx.lineTo(px + 24, py + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(px + 15, py - 3, 2.5, 2.5);

    // Golden Greaves (Boots)
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 9, py + 27, 5, 5);
    ctx.fillRect(px + 18, py + 27, 5, 5);

    // Twin Orbiting Flame Basketballs
    const angle = now / 180;
    for (let i = 0; i < 2; i++) {
      const a = angle + i * Math.PI;
      const ox = px + 16 + Math.cos(a) * 19;
      const oy = py + 16 + Math.sin(a) * 7;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.restore();
  }

  // Draw History Guardian Monster Sprite
  drawHistoryMonsterSprite(px, py, mob, now) {
    this.ctx.save();

    // Sacred stone / ancient aura
    this.ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
    this.ctx.beginPath();
    this.ctx.arc(px + 16, py + 12, 18, 0, Math.PI * 2);
    this.ctx.fill();

    // Main Icon / Sprite Body
    this.ctx.font = '22px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(mob.icon, px + 16, py + 12);

    this.ctx.restore();
  }

  // ========================================================
  // 1학년 5반 (연금과학 연구실) 전용 고해상도 렌더링
  // - 졍경슉 선생님의 신비한 연금술 & 마법 과학 실험실
  // - 흑요석/자수정 바닥 타일, 회전하는 연성 마법진
  // - 보글보글 끓어오르는 대형 연금술 솥과 신비한 불꽃
  // - 비전 시약 선반, 연금술 비전서, 정밀 과학 증류대, 룬 촉매 반응대
  // ========================================================

  drawHighResAlchemyFloor(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;
    const isDark = (tx + ty) % 2 === 0;

    // Obsidian and Dark Amethyst stone foundation
    this.ctx.fillStyle = isDark ? '#120e24' : '#1c1538';
    this.ctx.fillRect(px, py, 32, 32);

    // Stone tile border bevel
    this.ctx.fillStyle = 'rgba(192, 132, 252, 0.08)';
    this.ctx.fillRect(px, py, 32, 1);
    this.ctx.fillRect(px, py, 1, 32);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    this.ctx.fillRect(px, py + 31, 32, 1);
    this.ctx.fillRect(px + 31, py, 1, 32);

    // Subtle alchemical rune geometric etching on specific tiles
    if ((tx * 7 + ty * 13) % 5 === 0) {
      this.ctx.strokeStyle = 'rgba(168, 85, 247, 0.14)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(px + 6, py + 6, 20, 20);
      this.ctx.beginPath();
      this.ctx.moveTo(px + 16, py + 6);
      this.ctx.lineTo(px + 16, py + 26);
      this.ctx.moveTo(px + 6, py + 16);
      this.ctx.lineTo(px + 26, py + 16);
      this.ctx.stroke();
    }
  }

  drawCostumeBoutiqueFloor(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;
    const alt = (tx + ty) % 2 === 0;
    this.ctx.fillStyle = alt ? '#1e1b4b' : '#262259';
    this.ctx.fillRect(px, py, 32, 32);
    this.ctx.strokeStyle = 'rgba(192, 132, 252, 0.09)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(px + 0.5, py + 0.5, 31, 31);
  }

  renderCostumeBoutiqueClassroom(cr) {
    const ctx = this.ctx;
    const now = Date.now();
    const T = 32;
    const cx = 15 * T + 16;

    // 0. Royal Violet Wainscoting Back Wall & Gold Molding (covers standard wall tiles y: 0..3)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 3 * T);
    wallGrad.addColorStop(0, '#1a103c');
    wallGrad.addColorStop(1, '#2e1a66');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(T, 0, 28 * T, 3 * T);
    for (let wx = 1; wx < 29; wx += 2) {
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.2)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx * T + 4, 14, 2 * T - 8, 3 * T - 24);
    }
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(T, 3 * T - 5, 28 * T, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(T, 3 * T - 3, 28 * T, 3);

    // Ornate Gold & Lavender Floor Perimeter Inlay
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1.5 * T, 3.6 * T, 27 * T, 13.6 * T);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1.7 * T, 3.8 * T, 26.6 * T, 13.2 * T);

    // 1. Back Wall Neon-Gold Signboard (✨ 1학년 6반 · 코스튬 상점 ✨)
    const signX = 9.5 * T;
    const signY = 18;
    const signW = 12 * T;
    const signH = 42;
    ctx.fillStyle = '#140c2e';
    ctx.beginPath();
    ctx.roundRect(signX, signY, signW, signH, 10);
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(signX + 4, signY + 4, signW - 8, signH - 8, 7);
    ctx.stroke();
    ctx.font = '900 16px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('✨ 1학년 6반 · 코스튬 상점 ✨', cx, signY + signH / 2 + 1);

    // 2. Royal Purple Velvet Runway (x: 13.5..17.5, y: 6.2..16.8) + Gold Stanchion Ropes
    const rx = 13.5 * T;
    const ry = 6.2 * T;
    const rw = 4 * T;
    const rh = 10.6 * T;
    const runGrad = ctx.createLinearGradient(rx, ry, rx + rw, ry);
    runGrad.addColorStop(0, '#4c1d95');
    runGrad.addColorStop(0.5, '#6d28d9');
    runGrad.addColorStop(1, '#4c1d95');
    ctx.fillStyle = runGrad;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(rx + 4, ry + 2, rw - 8, rh - 4);

    // Pulsing Ceiling Spotlights along Runway
    [8, 11.5, 15].forEach((gy, idx) => {
      const pulse = 0.14 + Math.sin(now / 520 + idx * 1.4) * 0.05;
      const sp = ctx.createRadialGradient(cx, gy * T, 4, cx, gy * T, 52);
      sp.addColorStop(0, `rgba(243, 232, 255, ${(pulse + 0.08).toFixed(3)})`);
      sp.addColorStop(0.55, `rgba(192, 132, 252, ${pulse.toFixed(3)})`);
      sp.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = sp;
      ctx.beginPath();
      ctx.arc(cx, gy * T, 52, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gold Stanchions & Draped Velvet Ropes flanking Runway
    [rx - 14, rx + rw + 14].forEach((px) => {
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 3;
      for (let py = 7.5 * T; py < 15.5 * T; py += 2.6 * T) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + (px < cx ? -4 : 4), py + 1.3 * T, px, py + 2.6 * T);
        ctx.stroke();
      }
      for (let py = 7.5 * T; py <= 15.5 * T; py += 2.6 * T) {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(px, py + 8, 6, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(px - 2, py - 10, 4, 18);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(px, py - 11, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3. Elevated Circular Marble VIP Dressing Podium in front of Mirror
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, 6.2 * T + 5, 84, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.ellipse(cx, 6.1 * T, 82, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.ellipse(cx, 6.0 * T, 72, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(233, 213, 255, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 4. Grand Arched Hollywood-Bulb Full-Length Dressing Mirror (x: 15, y: 5)
    const mw = 86;
    const mh = 84;
    const mx = cx - mw / 2;
    const my = 2.85 * T;
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(cx, my + 24, mw / 2, Math.PI, 0);
    ctx.lineTo(mx + mw, my + mh);
    ctx.lineTo(mx, my + mh);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();

    const mGrad = ctx.createLinearGradient(mx + 8, my + 8, mx + mw - 8, my + mh - 8);
    mGrad.addColorStop(0, '#c4b5fd');
    mGrad.addColorStop(0.45, '#f5f3ff');
    mGrad.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(cx, my + 26, mw / 2 - 8, Math.PI, 0);
    ctx.lineTo(mx + mw - 8, my + mh - 7);
    ctx.lineTo(mx + 8, my + mh - 7);
    ctx.closePath();
    ctx.fill();

    const shimmer = ((now / 16) % (mw + 50)) - 25;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, my + 26, mw / 2 - 8, Math.PI, 0);
    ctx.lineTo(mx + mw - 8, my + mh - 7);
    ctx.lineTo(mx + 8, my + mh - 7);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath();
    ctx.moveTo(mx + shimmer, my);
    ctx.lineTo(mx + shimmer + 16, my);
    ctx.lineTo(mx + shimmer - 12, my + mh);
    ctx.lineTo(mx + shimmer - 28, my + mh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const bulbPts = [
      [mx + 4, my + 30], [mx + 4, my + 50], [mx + 4, my + 70],
      [mx + mw - 4, my + 30], [mx + mw - 4, my + 50], [mx + mw - 4, my + 70],
      [cx - 25, my + 8], [cx, my + 1], [cx + 25, my + 8]
    ];
    bulbPts.forEach(([bx, by], i) => {
      const bGlow = 0.72 + Math.sin(now / 300 + i) * 0.25;
      ctx.fillStyle = `rgba(254, 240, 138, ${bGlow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 3.1, 0, Math.PI * 2);
      ctx.fill();
    });
    this.drawSharpLabel(cx, my - 10, '🪞 전신 거울 · 코스튬 착용', {
      bgColor: 'rgba(15, 10, 36, 0.94)',
      borderColor: '#facc15',
      textColor: '#fef08a',
      fontSize: 12,
      paddingX: 10,
      height: 21
    });

    // Flanking Golden Floor Lamps on Stage
    [11.8 * T, 19.2 * T].forEach((lx) => {
      const ly = 4.2 * T;
      const glow = ctx.createRadialGradient(lx, ly - 10, 4, lx, ly - 10, 42);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly - 10, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.fillRect(lx - 2, ly - 12, 4, 28);
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.ellipse(lx, ly + 16, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(lx - 10, ly - 6);
      ctx.lineTo(lx - 6, ly - 20);
      ctx.lineTo(lx + 6, ly - 20);
      ctx.lineTo(lx + 10, ly - 6);
      ctx.closePath();
      ctx.fill();
    });

    // 5. Upper-Left: Designer Clothing Rack (행거)
    const rackX = 3.2 * T;
    const rackY = 3.2 * T;
    const rackW = 5.4 * T;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(rackX + 4, rackY + 38, rackW - 8, 8);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rackX, rackY + 40);
    ctx.lineTo(rackX, rackY + 6);
    ctx.lineTo(rackX + rackW, rackY + 6);
    ctx.lineTo(rackX + rackW, rackY + 40);
    ctx.stroke();
    ['#2563eb', '#9333ea', '#ef4444', '#f8fafc', '#10b981', '#1e293b'].forEach((col, i) => {
      const hx = rackX + 18 + i * 26;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(hx - 1, rackY + 6, 2, 6);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(hx - 9, rackY + 12, 18, 22, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 6. Mid-Left: Velvet Curtain Fitting Room Booth (피팅룸)
    const fx = 1.8 * T;
    const fy = 6.2 * T;
    const fw = 2.6 * T;
    const fh = 2.3 * T;
    ctx.fillStyle = '#1e1042';
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.strokeRect(fx, fy, fw, fh);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#7e22ce' : '#9333ea';
      ctx.fillRect(fx + 2 + i * 7, fy + 2, 7, fh - 4);
      ctx.fillRect(fx + fw - 9 - i * 7, fy + 2, 7, fh - 4);
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(fx - 2, fy - 2, fw + 4, 4);
    this.drawSharpLabel(fx + fw / 2, fy - 12, '✨ 피팅룸', {
      bgColor: 'rgba(15, 10, 36, 0.90)',
      borderColor: '#c084fc',
      textColor: '#e9d5ff',
      fontSize: 10.5,
      paddingX: 8,
      height: 18
    });

    // 7. Upper-Right: 3 Mini Costume Mannequins
    [
      { x: 22.0 * T, body: '#1d4ed8', trim: '#facc15', hat: '#facc15' },
      { x: 24.4 * T, body: '#7c3aed', trim: '#f8fafc', hat: '#1e293b' },
      { x: 26.8 * T, body: '#dc2626', trim: '#fef08a', hat: '#f8fafc' }
    ].forEach((m) => {
      const my0 = 3.8 * T;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(m.x, my0 + 26, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a16207';
      ctx.fillRect(m.x - 2, my0 + 12, 4, 14);
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.ellipse(m.x, my0 + 25, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = m.body;
      ctx.beginPath();
      ctx.roundRect(m.x - 10, my0 - 6, 20, 20, 4);
      ctx.fill();
      ctx.fillStyle = m.trim;
      ctx.fillRect(m.x - 2, my0 - 6, 4, 20);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(m.x, my0 - 13, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = m.hat;
      ctx.fillRect(m.x - 7, my0 - 20, 14, 4);
    });

    // 8. Mid-Right: Royal Purple Velvet VIP Lounge Sofa & Marble Coffee Table
    const sx0 = 23.4 * T;
    const sy0 = 6.4 * T;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(sx0 + 4, sy0 + 4, 122, 40);
    ctx.fillStyle = '#6b21a8';
    ctx.beginPath();
    ctx.roundRect(sx0, sy0, 122, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.roundRect(sx0 + 10, sy0 + 10, 102, 22, 6);
    ctx.fill();
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(sx0, sy0, 122, 36, 10);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx0 + 16, sy0 + 13, 12, 12);
    ctx.fillRect(sx0 + 94, sy0 + 13, 12, 12);
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(sx0 + 61, sy0 + 54, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 9. Illuminated Crystal-Dome Showcases (Left: Headwear, Right: Outfits)
    const drawShowcase = (tx, ty, title, accent, kind) => {
      const scx = tx * T + 16;
      const scy = ty * T + 8;
      const sg = ctx.createRadialGradient(scx, scy + 18, 6, scx, scy + 18, 56);
      sg.addColorStop(0, kind === 'head' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(250, 204, 21, 0.22)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(scx, scy + 18, 56, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e1042';
      ctx.beginPath();
      ctx.roundRect(scx - 42, scy + 8, 84, 30, 8);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#3b0764';
      ctx.fillRect(scx - 34, scy + 13, 68, 10);

      ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
      ctx.beginPath();
      ctx.arc(scx, scy - 6, 34, Math.PI, 0);
      ctx.lineTo(scx + 34, scy + 10);
      ctx.lineTo(scx - 34, scy + 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const bob = Math.sin(now / 360) * 3;
      if (kind === 'head') {
        // Sharp Graduation Cap + Cool Sunglasses Display
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(scx, scy - 26 + bob);
        ctx.lineTo(scx + 18, scy - 18 + bob);
        ctx.lineTo(scx, scy - 10 + bob);
        ctx.lineTo(scx - 18, scy - 18 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(scx + 13, scy - 18 + bob, 2.5, 11);
        ctx.beginPath();
        ctx.arc(scx + 14.2, scy - 7 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.fillRect(scx - 13, scy - 2 + bob, 11, 7);
        ctx.fillRect(scx + 2, scy - 2 + bob, 11, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(scx - 11, scy + bob, 4, 2);
        ctx.fillRect(scx + 4, scy + bob, 4, 2);
      } else {
        // Royal Navy & Gold Coat Outfit Display
        ctx.fillStyle = '#1e3a8a';
        ctx.beginPath();
        ctx.roundRect(scx - 15, scy - 20 + bob, 30, 26, 5);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(scx - 17, scy - 20 + bob, 7, 5);
        ctx.fillRect(scx + 10, scy - 20 + bob, 7, 5);
        ctx.fillRect(scx - 3, scy - 18 + bob, 6, 22);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(scx - 15, scy - 20 + bob, 30, 26);
      }
      this.drawSharpLabel(scx, scy - 46, title, {
        bgColor: 'rgba(15, 10, 36, 0.92)',
        borderColor: accent,
        textColor: '#f8fafc',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    };
    drawShowcase(7, 10, '👒 모자·안경 (6종)', '#38bdf8', 'head');
    drawShowcase(23, 10, '🧥 스페셜 의상 (6종)', '#facc15', 'outfit');

    // 10. Frosted-Crystal Teaser Pedestals (Coming Soon: Aura & Mini Pet)
    const drawLockedPedestal = (tx, ty, label) => {
      const px = tx * T + 16;
      const py = ty * T + 8;
      ctx.fillStyle = '#140c2e';
      ctx.beginPath();
      ctx.roundRect(px - 32, py + 4, 64, 24, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.beginPath();
      ctx.arc(px, py + 4, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
      ctx.stroke();
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', px, py - 4);
      this.drawSharpLabel(px, py - 28, label, {
        bgColor: 'rgba(15, 10, 36, 0.88)',
        borderColor: '#64748b',
        textColor: '#cbd5e1',
        fontSize: 10.5,
        paddingX: 8,
        height: 18
      });
    };
    drawLockedPedestal(5, 14, '🔒 오라 (예정)');
    drawLockedPedestal(25, 14, '🔒 미니 펫 (예정)');

    // 11. Ambient Golden-Lavender Sparkle Motes
    for (let i = 0; i < 14; i++) {
      const mx0 = ((i * 67 + now * 0.015) % 860) + 50;
      const my0 = 112 + ((i * 53 + Math.sin(now / 900 + i) * 16) % 390);
      const alpha = 0.20 + Math.sin(now / 400 + i * 2) * 0.16;
      ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${alpha.toFixed(2)})` : `rgba(216, 180, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mx0, my0, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 12. Upgraded Pixel Stylist NPC with Chic Beret (x: 10, y: 5)
    if (Array.isArray(cr.npcs)) {
      const bob = Math.sin(now / 380) * 1.5;
      for (const npc of cr.npcs) {
        const npx = npc.x * T + 16;
        const npy = npc.y * T + 16;
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(npx, npy + 14, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(npx - 9, npy - 2 + bob, 18, 15);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(npx - 2, npy - 1 + bob, 4, 13);
        ctx.fillStyle = '#fde6c8';
        ctx.fillRect(npx - 8, npy - 15 + bob, 16, 13);
        ctx.fillStyle = '#3b0764';
        ctx.fillRect(npx - 9, npy - 18 + bob, 18, 7);
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.ellipse(npx, npy - 19 + bob, 11, 4, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(npx - 4, npy - 10 + bob, 2.2, 2.2);
        ctx.fillRect(npx + 2, npy - 10 + bob, 2.2, 2.2);
        this.drawSharpLabel(npx, npy + 26, `👗 ${npc.name}`, {
          bgColor: 'rgba(88, 28, 135, 0.94)',
          borderColor: '#e879f9',
          textColor: '#fef08a',
          fontSize: 12,
          paddingX: 9,
          height: 20
        });
      }
    }
  }

  renderAlchemyLabClassroom(cr) {
    const now = Date.now();

    // 1. Velvet Alchemical Runner Carpet (From Door at 15, 17 up to Magic Circle border at y: 10)
    this.ctx.fillStyle = '#3b0764'; // Deep royal amethyst velvet
    this.ctx.fillRect(13.5 * 32, 10 * 32, 3 * 32, 7.2 * 32);
    this.ctx.strokeStyle = '#c084fc';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(13.5 * 32, 10 * 32, 3 * 32, 7.2 * 32);

    // Golden fringe trim along runner edges
    this.ctx.fillStyle = '#f59e0b';
    for (let gy = 10.2 * 32; gy < 17 * 32; gy += 16) {
      this.ctx.fillRect(13.5 * 32 - 1, gy, 2, 4);
      this.ctx.fillRect(16.5 * 32 - 1, gy, 2, 4);
    }

    // 2. Central Transmutation Magic Circle (Centered at Cauldron x: 15*32 + 16, y: 7*32 + 16)
    this.drawAlchemicalTransmutationCircle(15 * 32 + 16, 7 * 32 + 16, now);

    // 3. Left Wall & Shelf: 🧪 신비한 비전 시약 선반 (x: 7, y: 4)
    this.drawAlchemicalShelf(7 * 32, 4 * 32);

    // 4. Right Wall & Lectern: 📚 졍경슉 선생님의 연금술 비전서 (x: 23, y: 4)
    this.drawAlchemicalTome(23 * 32, 4 * 32, now);

    // 5. Left Distillation Workbench: 🔬 정밀 과학 증류 실험대 (x: 6, y: 11)
    this.drawDistillationWorkbench(6 * 32, 11 * 32, now);

    // 6. Right Runic Catalyst Workbench: ✨ 마법 룬 촉매 반응대 (x: 24, y: 11)
    this.drawRunicCatalystWorkbench(24 * 32, 11 * 32, now);

    // 7. Center: ⚗️ 끓어오르는 대형 연금술 가마솥 (x: 15, y: 7)
    this.drawAlchemicalCauldron(15 * 32 + 16, 7 * 32 + 16, now);

    // 8. Floating Ambient Mana Motes & Alchemical Sparkles
    this.drawAlchemyLabAtmosphere(now);
  }

  // Draw Glowing Transmutation Magic Circle on Floor
  drawAlchemicalTransmutationCircle(cx, cy, now) {
    this.ctx.save();

    // Pulsating ambient aura
    const pulse = 0.5 + 0.5 * Math.sin(now / 700);
    const grad = this.ctx.createRadialGradient(cx, cy, 10, cx, cy, 95);
    grad.addColorStop(0, `rgba(168, 85, 247, ${0.28 + pulse * 0.12})`);
    grad.addColorStop(0.6, `rgba(99, 102, 241, ${0.12 + pulse * 0.08})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, 95, 0, Math.PI * 2);
    this.ctx.fill();

    // Outer & Inner concentric circles
    this.ctx.strokeStyle = `rgba(192, 132, 252, ${0.65 + pulse * 0.25})`;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, 76, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    this.ctx.lineWidth = 1.2;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    this.ctx.stroke();

    // Rotating Runic Star (6-point Seal)
    const rot = (now / 4500) % (Math.PI * 2);
    this.ctx.translate(cx, cy);
    this.ctx.rotate(rot);

    this.ctx.strokeStyle = `rgba(192, 132, 252, ${0.5 + pulse * 0.3})`;
    this.ctx.lineWidth = 1.5;

    // Triangle 1
    this.ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI / 3) - Math.PI / 2;
      const x = Math.cos(angle) * 48;
      const y = Math.sin(angle) * 48;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    this.ctx.closePath();
    this.ctx.stroke();

    // Triangle 2 (inverted)
    this.ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI / 3) + Math.PI / 2;
      const x = Math.cos(angle) * 48;
      const y = Math.sin(angle) * 48;
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    this.ctx.closePath();
    this.ctx.stroke();

    // Small glowing rune node dots
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const rx = Math.cos(angle) * 48;
      const ry = Math.sin(angle) * 48;
      this.ctx.fillStyle = '#fde047';
      this.ctx.beginPath();
      this.ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  // Draw The Great Alchemical Cauldron
  drawAlchemicalCauldron(cx, cy, now) {
    this.ctx.save();

    // 1. Drop shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    this.ctx.beginPath();
    this.ctx.ellipse(cx, cy + 18, 28, 10, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Crackling Fire Pit beneath
    for (let f = -3; f <= 3; f++) {
      const flameH = 12 + Math.sin(now / 120 + f * 1.5) * 6;
      const fx = cx + f * 5;
      const fy = cy + 16;
      this.ctx.fillStyle = (f % 2 === 0) ? '#6366f1' : '#a855f7'; // mystical violet/blue flames
      this.ctx.beginPath();
      this.ctx.moveTo(fx - 4, fy);
      this.ctx.lineTo(fx, fy - flameH);
      this.ctx.lineTo(fx + 4, fy);
      this.ctx.closePath();
      this.ctx.fill();

      // Golden core
      this.ctx.fillStyle = '#fef08a';
      this.ctx.beginPath();
      this.ctx.moveTo(fx - 2, fy);
      this.ctx.lineTo(fx, fy - flameH * 0.6);
      this.ctx.lineTo(fx + 2, fy);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // 3. Tripod Iron Legs
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(cx - 20, cy + 8, 4, 12);
    this.ctx.fillRect(cx + 16, cy + 8, 4, 12);
    this.ctx.fillRect(cx - 2, cy + 10, 4, 10);

    // 4. Heavy Obsidian/Cast-Iron Cauldron Belly
    const bellyGrad = this.ctx.createRadialGradient(cx - 6, cy - 2, 4, cx, cy, 26);
    bellyGrad.addColorStop(0, '#475569');
    bellyGrad.addColorStop(0.5, '#1e293b');
    bellyGrad.addColorStop(1, '#090d16');
    this.ctx.fillStyle = bellyGrad;
    this.ctx.beginPath();
    this.ctx.arc(cx, cy + 4, 24, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#64748b';
    this.ctx.lineWidth = 1.5;
    this.ctx.stroke();

    // Cauldron Bronze Rivets & Belt
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(cx - 23, cy + 2, 46, 3);
    for (let r = -3; r <= 3; r++) {
      this.ctx.fillStyle = '#fbbf24';
      this.ctx.beginPath();
      this.ctx.arc(cx + r * 6, cy + 3.5, 1.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Side Brass Rings / Handles
    this.ctx.strokeStyle = '#d97706';
    this.ctx.lineWidth = 2.5;
    this.ctx.strokeRect(cx - 28, cy - 2, 5, 8);
    this.ctx.strokeRect(cx + 23, cy - 2, 5, 8);

    // 5. Cauldron Rim & Boiling Magical Potion
    this.ctx.fillStyle = '#334155';
    this.ctx.beginPath();
    this.ctx.ellipse(cx, cy - 12, 22, 9, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.strokeStyle = '#94a3b8';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Boiling Glowing Liquid (Luminescent Emerald & Violet Swirl)
    const liquidGrad = this.ctx.createLinearGradient(cx - 20, cy - 12, cx + 20, cy - 12);
    liquidGrad.addColorStop(0, '#10b981');
    liquidGrad.addColorStop(0.5, '#a855f7');
    liquidGrad.addColorStop(1, '#06b6d4');
    this.ctx.fillStyle = liquidGrad;
    this.ctx.beginPath();
    this.ctx.ellipse(cx, cy - 12, 19, 7, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Rising Bubbles & Pops
    for (let b = 0; b < 5; b++) {
      const bProgress = ((now + b * 260) % 1200) / 1200;
      const bx = cx - 12 + ((b * 7) % 24);
      const by = (cy - 12) - (bProgress * 22);
      const bRad = 1.5 + (1 - bProgress) * 2;
      this.ctx.fillStyle = `rgba(254, 240, 138, ${1 - bProgress})`;
      this.ctx.beginPath();
      this.ctx.arc(bx, by, bRad, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // Swirling Ethereal Vapor
    const vaporOffset = Math.sin(now / 350) * 8;
    this.ctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(cx - 6, cy - 18);
    this.ctx.quadraticCurveTo(cx + vaporOffset, cy - 30, cx - 4, cy - 44);
    this.ctx.stroke();

    this.ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    this.ctx.beginPath();
    this.ctx.moveTo(cx + 8, cy - 18);
    this.ctx.quadraticCurveTo(cx - vaporOffset, cy - 32, cx + 6, cy - 46);
    this.ctx.stroke();

    // Sharp Label
    this.drawSharpLabel(cx, cy - 36, '⚗️ 끓어오르는 연금술 가마솥', {
      bgColor: 'rgba(59, 7, 100, 0.94)',
      borderColor: '#c084fc',
      textColor: '#fef08a',
      fontSize: 11.5,
      paddingX: 10,
      height: 22
    });

    this.ctx.restore();
  }

  // Draw Alchemical Potion & Reagent Shelf
  drawAlchemicalShelf(cx, cy) {
    this.ctx.save();

    // 2-Story Dark Mahogany Cabinet
    this.ctx.fillStyle = '#27170a';
    this.ctx.fillRect(cx - 16, cy - 24, 64, 52);
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(cx - 14, cy - 22, 60, 48);

    // Shelves
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(cx - 14, cy - 4, 60, 4);
    this.ctx.fillRect(cx - 14, cy + 18, 60, 4);

    // Upper Shelf Potion Bottles
    const bottleColors = ['#22c55e', '#06b6d4', '#ec4899', '#f59e0b', '#a855f7'];
    for (let i = 0; i < 5; i++) {
      const bx = cx - 10 + i * 11;
      const by = cy - 18;
      // Glass bottle
      this.ctx.fillStyle = bottleColors[i];
      this.ctx.fillRect(bx, by + 4, 8, 10);
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(bx + 2, by, 4, 4);
      // Cork
      this.ctx.fillStyle = '#b45309';
      this.ctx.fillRect(bx + 2, by - 2, 4, 2);
    }

    // Lower Shelf: Grimoires and Crystal Cluster
    this.ctx.fillStyle = '#1e1b4b'; // Book 1
    this.ctx.fillRect(cx - 10, cy, 7, 18);
    this.ctx.fillStyle = '#831843'; // Book 2
    this.ctx.fillRect(cx - 2, cy + 2, 8, 16);
    this.ctx.fillStyle = '#065f46'; // Book 3
    this.ctx.fillRect(cx + 7, cy, 7, 18);

    // Amethyst cluster in jar
    this.ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    this.ctx.fillRect(cx + 18, cy + 2, 14, 16);
    this.ctx.fillStyle = '#c084fc';
    this.ctx.beginPath();
    this.ctx.moveTo(cx + 25, cy + 4);
    this.ctx.lineTo(cx + 29, cy + 15);
    this.ctx.lineTo(cx + 21, cy + 15);
    this.ctx.closePath();
    this.ctx.fill();

    // Sharp Label
    this.drawSharpLabel(cx + 16, cy - 32, '🧪 신비한 비전 시약 선반', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#a7f3d0',
      fontSize: 11,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // Draw Alchemical Grimoire Lectern & Quill
  drawAlchemicalTome(cx, cy, now) {
    this.ctx.save();

    // Antique dark wood pedestal stand
    this.ctx.fillStyle = '#27170a';
    this.ctx.fillRect(cx + 12, cy + 10, 8, 20);
    this.ctx.fillStyle = '#451a03';
    this.ctx.fillRect(cx + 4, cy + 26, 24, 6);

    // Slanted book resting board
    this.ctx.fillStyle = '#78350f';
    this.ctx.fillRect(cx - 8, cy - 4, 48, 16);

    // Open Ancient Grimoire Pages
    this.ctx.fillStyle = '#fef3c7'; // Aged parchment
    this.ctx.fillRect(cx - 6, cy - 8, 20, 15);
    this.ctx.fillRect(cx + 16, cy - 8, 20, 15);
    this.ctx.fillStyle = '#78350f'; // Book spine
    this.ctx.fillRect(cx + 13, cy - 9, 4, 17);

    // Glowing Runic Text on Pages
    this.ctx.fillStyle = '#7c2d12';
    for (let line = 0; line < 3; line++) {
      this.ctx.fillRect(cx - 3, cy - 6 + line * 4, 14, 1.5);
      this.ctx.fillRect(cx + 19, cy - 6 + line * 4, 14, 1.5);
    }

    // Floating Magical Glyph above book
    const floatY = Math.sin(now / 300) * 3;
    this.ctx.fillStyle = '#fde047';
    this.ctx.font = 'bold 11px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('✨', cx + 15, cy - 14 + floatY);

    // Golden Feather Quill & Inkwell
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(cx + 34, cy + 6, 6, 6);
    this.ctx.strokeStyle = '#fbbf24';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(cx + 37, cy + 6);
    this.ctx.lineTo(cx + 44, cy - 6);
    this.ctx.stroke();

    // Sharp Label
    this.drawSharpLabel(cx + 16, cy - 32, '📚 졍경슉 선생님의 연금술 비전서', {
      bgColor: 'rgba(88, 28, 135, 0.94)',
      borderColor: '#f59e0b',
      textColor: '#fef08a',
      fontSize: 11,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // Draw High-Res Science Distillation Workbench
  drawDistillationWorkbench(cx, cy, now) {
    this.ctx.save();

    // Sturdy Science Wooden Workbench
    this.ctx.fillStyle = '#292524';
    this.ctx.fillRect(cx - 12, cy + 8, 56, 18);
    this.ctx.fillStyle = '#44403c';
    this.ctx.fillRect(cx - 10, cy + 6, 52, 16);
    this.ctx.fillStyle = '#78716c'; // Smooth stone tabletop
    this.ctx.fillRect(cx - 14, cy + 2, 60, 5);

    // Bunsen Burner & Stand (Left)
    this.ctx.fillStyle = '#64748b';
    this.ctx.fillRect(cx - 8, cy - 2, 12, 4);
    // Flickering Blue Flame
    const bFlameH = 5 + Math.sin(now / 100) * 2;
    this.ctx.fillStyle = '#38bdf8';
    this.ctx.beginPath();
    this.ctx.moveTo(cx - 4, cy - 2);
    this.ctx.lineTo(cx - 2, cy - 2 - bFlameH);
    this.ctx.lineTo(cx, cy - 2);
    this.ctx.closePath();
    this.ctx.fill();

    // Boiling Flask above flame
    this.ctx.fillStyle = 'rgba(224, 242, 254, 0.4)';
    this.ctx.beginPath();
    this.ctx.arc(cx - 2, cy - 10, 7, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.fillStyle = '#f59e0b'; // Boiling amber liquid
    this.ctx.beginPath();
    this.ctx.arc(cx - 2, cy - 8, 5, 0, Math.PI);
    this.ctx.fill();

    // Glass Distillation Coil Tube
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(cx - 2, cy - 17);
    this.ctx.lineTo(cx + 8, cy - 17);
    this.ctx.lineTo(cx + 14, cy - 8);
    this.ctx.lineTo(cx + 20, cy - 4);
    this.ctx.stroke();

    // Collecting Beaker (Right)
    this.ctx.fillStyle = 'rgba(224, 242, 254, 0.4)';
    this.ctx.fillRect(cx + 17, cy - 6, 9, 9);
    this.ctx.fillStyle = '#10b981'; // Emerald distillate
    this.ctx.fillRect(cx + 18, cy - 1, 7, 4);

    // Test Tube Rack (Far Right)
    this.ctx.fillStyle = '#a8a29e';
    this.ctx.fillRect(cx + 30, cy - 2, 12, 5);
    const tubeColors = ['#ef4444', '#3b82f6', '#10b981'];
    for (let t = 0; t < 3; t++) {
      this.ctx.fillStyle = tubeColors[t];
      this.ctx.fillRect(cx + 31 + t * 4, cy - 10, 2.5, 9);
    }

    // Sharp Label
    this.drawSharpLabel(cx + 16, cy - 26, '🔬 정밀 과학 증류 실험대', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#10b981',
      textColor: '#a7f3d0',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // Draw Runic Catalyst Station Workbench
  drawRunicCatalystWorkbench(cx, cy, now) {
    this.ctx.save();

    // Sturdy Science Wooden Workbench
    this.ctx.fillStyle = '#292524';
    this.ctx.fillRect(cx - 12, cy + 8, 56, 18);
    this.ctx.fillStyle = '#44403c';
    this.ctx.fillRect(cx - 10, cy + 6, 52, 16);
    this.ctx.fillStyle = '#78716c'; // Smooth stone tabletop
    this.ctx.fillRect(cx - 14, cy + 2, 60, 5);

    // Left: Floating Amethyst Crystal Catalyst
    const floatY = Math.sin(now / 250) * 3;
    this.ctx.fillStyle = 'rgba(192, 132, 252, 0.35)'; // Crystal aura
    this.ctx.beginPath();
    this.ctx.arc(cx - 2, cy - 8 + floatY, 9, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#c084fc';
    this.ctx.beginPath();
    this.ctx.moveTo(cx - 2, cy - 16 + floatY);
    this.ctx.lineTo(cx + 4, cy - 7 + floatY);
    this.ctx.lineTo(cx - 2, cy - 1 + floatY);
    this.ctx.lineTo(cx - 8, cy - 7 + floatY);
    this.ctx.closePath();
    this.ctx.fill();

    // Center: Stone Mortar & Pestle with Sparkles
    this.ctx.fillStyle = '#334155';
    this.ctx.beginPath();
    this.ctx.arc(cx + 14, cy - 1, 6, 0, Math.PI);
    this.ctx.fill();
    this.ctx.fillStyle = '#fde047'; // Gold dust
    this.ctx.fillRect(cx + 11, cy - 3, 6, 2);
    this.ctx.strokeStyle = '#64748b'; // Pestle
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(cx + 14, cy - 2);
    this.ctx.lineTo(cx + 19, cy - 8);
    this.ctx.stroke();

    // Right: Brass Alchemy Balance Scale
    this.ctx.fillStyle = '#b45309';
    this.ctx.fillRect(cx + 28, cy - 10, 2, 12); // Pole
    this.ctx.fillRect(cx + 24, cy + 1, 10, 2); // Base
    this.ctx.strokeStyle = '#f59e0b';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(cx + 23, cy - 9);
    this.ctx.lineTo(cx + 35, cy - 9); // Crossbar
    this.ctx.stroke();
    // Pans
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillRect(cx + 21, cy - 3, 5, 2);
    this.ctx.fillRect(cx + 33, cy - 3, 5, 2);

    // Sharp Label
    this.drawSharpLabel(cx + 16, cy - 26, '✨ 마법 룬 촉매 반응대', {
      bgColor: 'rgba(88, 28, 135, 0.94)',
      borderColor: '#c084fc',
      textColor: '#fef08a',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });

    this.ctx.restore();
  }

  // Draw Floating Ambient Mana Motes
  drawAlchemyLabAtmosphere(now) {
    this.ctx.save();
    const sparkPositions = [
      { x: 8 * 32, y: 7 * 32, speed: 800, color: 'rgba(192, 132, 252, 0.65)' },
      { x: 22 * 32, y: 8 * 32, speed: 950, color: 'rgba(56, 189, 248, 0.65)' },
      { x: 11 * 32, y: 13 * 32, speed: 1100, color: 'rgba(250, 204, 21, 0.6)' },
      { x: 19 * 32, y: 13 * 32, speed: 750, color: 'rgba(52, 211, 153, 0.65)' },
      { x: 14 * 32, y: 5 * 32, speed: 850, color: 'rgba(244, 114, 182, 0.65)' },
      { x: 16 * 32, y: 5 * 32, speed: 900, color: 'rgba(192, 132, 252, 0.7)' }
    ];

    for (let i = 0; i < sparkPositions.length; i++) {
      const sp = sparkPositions[i];
      const offsetX = Math.sin((now + i * 400) / sp.speed) * 8;
      const offsetY = Math.cos((now + i * 500) / sp.speed) * 8;
      const px = sp.x + offsetX;
      const py = sp.y + offsetY;
      const rad = 1.5 + Math.sin((now + i * 200) / 300) * 0.8;

      this.ctx.fillStyle = sp.color;
      this.ctx.beginPath();
      this.ctx.arc(px, py, rad, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.restore();
  }

  // ========================================================
  // 6층 교무실 (Staff Office) 인테리어 바닥 · 벽면 · 가구 · 교1~25 좌석 시스템
  // - 맵 106 x 26 타일 / 좌측 앞문 · 우측 뒷문 2개 입구
  // - 하단 교사석 6개 분단 (분단 간 간격 약 10타일)
  // ========================================================

  getStaffOfficeLayout() {
    if (this._staffOfficeLayout) return this._staffOfficeLayout;
    this._staffOfficeLayout = {
      topClusterLeft: 66, // 31 · 32 · 33 T자 클러스터 (tx 66..69, ty 5..8)
      topClusterLabels: { top: '31', l: '32', r: '33' },
      counsel: { x1: 84, x2: 100, doorX1: 90, doorX2: 92 }, // 상담실
      clusters: [
        { type: 'five', left: 9, labels: { tl: '1', tr: '2', ml: '3', mr: '4', bottom: '5' } }, // 1분단: 5석 (Joshua: 3번 좌석)
        { type: 'five', left: 24, labels: { tl: '6', tr: '7', ml: '8', mr: '9', bottom: '10' } }, // 2분단: 5석
        { type: 'diamond', left: 39, labels: { top: '11', l: '12', r: '13', bottom: '14' } }, // 3분단: 1-2-1 4석
        { type: 'five', left: 56, labels: { tl: '15', tr: '16', ml: '17', mr: '18', bottom: '19' } }, // 4분단: 5석
        { type: 'five', left: 72, labels: { tl: '20', tr: '21', ml: '22', mr: '23', bottom: '24' } }, // 5분단: 5석
        { type: 'six', left: 87, labels: { tl: '25', tr: '26', ml: '27', mr: '28', bl: '29', br: '30' } } // 6분단: 6석 (3x2)
      ]
    };
    return this._staffOfficeLayout;
  }

  drawStaffOfficeFloorTile(tx, ty) {
    const px = tx * 32;
    const py = ty * 32;
    const L = this.getStaffOfficeLayout();

    // 1. 소회의실 (Small Conference Room, tx: 7..28, ty: 3..10)
    if (tx >= 7 && tx <= 28 && ty >= 3 && ty <= 10) {
      const isDark = (tx + ty) % 2 === 0;
      this.ctx.fillStyle = isDark ? '#78350f' : '#6b2f0e';
      this.ctx.fillRect(px, py, 32, 32);

      // 중앙 회의 테이블 아래 네이비 러그 (tx: 11..23, ty: 4..8)
      if (tx >= 11 && tx <= 23 && ty >= 4 && ty <= 8) {
        this.ctx.fillStyle = '#1e3a8a';
        this.ctx.fillRect(px, py, 32, 32);
      }
      return;
    }

    // 2. 탕비실 및 진입 통로 (tx: 29..35, ty: 3..10 & tx: 36..51, ty: 3..5)
    if ((tx >= 29 && tx <= 35 && ty >= 3 && ty <= 10) || (tx >= 36 && tx <= 51 && ty >= 3 && ty <= 5)) {
      const isCheck = (tx + ty) % 2 === 0;
      this.ctx.fillStyle = isCheck ? '#ffedd5' : '#fde4c8';
      this.ctx.fillRect(px, py, 32, 32);
      return;
    }

    // 3. 인쇄실 (Printing Room, tx: 36..52, ty: 6..10)
    if (tx >= 36 && tx <= 52 && ty >= 6 && ty <= 10) {
      const isEven = (tx + ty) % 2 === 0;
      this.ctx.fillStyle = isEven ? '#f8fafc' : '#eef2f7';
      this.ctx.fillRect(px, py, 32, 32);
      return;
    }

    // 4. 상담실 (Counseling Room)
    if (tx >= L.counsel.x1 && tx <= L.counsel.x2 && ty >= 3 && ty <= 10) {
      const isAlt = (tx + ty) % 2 === 0;
      this.ctx.fillStyle = isAlt ? '#ede0d4' : '#e6d3bf';
      this.ctx.fillRect(px, py, 32, 32);

      // 상담 테이블 아래 세이지 그린 러그
      if (tx >= L.counsel.x1 + 4 && tx <= L.counsel.x1 + 10 && ty >= 5 && ty <= 8) {
        this.ctx.fillStyle = '#d1fae5';
        this.ctx.fillRect(px, py, 32, 32);
      }
      return;
    }

    // 5. 중앙 가로 메인 통로 런너 (앞문 <---> 뒷문 : ty: 11..13)
    if (ty >= 11 && ty <= 13) {
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(px, py, 32, 32);
      if (ty === 11) {
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.fillRect(px, py + 1, 32, 2);
      }
      if (ty === 13) {
        this.ctx.fillStyle = '#fbbf24';
        this.ctx.fillRect(px, py + 29, 32, 2);
      }
      return;
    }

    // 6. 교무실 본실 교사 집무 구역 슬레이트 카페트
    const isDarkSlate = (tx + ty) % 2 === 0;
    this.ctx.fillStyle = isDarkSlate ? '#334155' : '#3a4a60';
    this.ctx.fillRect(px, py, 32, 32);
  }

  isCareerRoomWall(tileX, tileY) {
    // 5층 진로상담실 우측: 세로 배치 (상단: 1:1 상담실 1 / 하단: 1:1 상담실 2)
    // 가로 폭 14타일 (x: 43..57) & 서쪽(왼쪽) 출입문

    // [1:1 상담실 1 - 상단 (x: 43..57, y: 4..9)]
    // 1-A. 북쪽 벽 (y: 4, x: 43..57)
    if (tileY === 4 && tileX >= 43 && tileX <= 57) return true;
    // 1-B. 남쪽 벽 (y: 9, x: 43..57 - 아래쪽 완전 차단)
    if (tileY === 9 && tileX >= 43 && tileX <= 57) return true;
    // 1-C. 동쪽 벽 (x: 57, y: 4..9)
    if (tileX === 57 && tileY >= 4 && tileY <= 9) return true;
    // 1-D. 서쪽 벽 (x: 43, y: 4..9, 출입문: y 6..7 통행 가능)
    if (tileX === 43 && ((tileY >= 4 && tileY <= 5) || (tileY >= 8 && tileY <= 9))) return true;
    // 1-E. 상담 테이블 1 충돌 판정 (x: 50, y: 6..7)
    if ((tileY === 6 || tileY === 7) && tileX === 50) return true;
    // 1-F. 가장 구석 책상 위 진로 적성 검사 안내서 (x: 55, y: 5)
    if (tileY === 5 && tileX === 55) return true;

    // [1:1 상담실 2 - 하단 (x: 43..57, y: 11..16)]
    // 2-A. 북쪽 벽 (y: 11, x: 43..57)
    if (tileY === 11 && tileX >= 43 && tileX <= 57) return true;
    // 2-B. 남쪽 벽 (y: 16, x: 43..57 - 아래쪽 완전 차단)
    if (tileY === 16 && tileX >= 43 && tileX <= 57) return true;
    // 2-C. 동쪽 벽 (x: 57, y: 11..16)
    if (tileX === 57 && tileY >= 11 && tileY <= 16) return true;
    // 2-D. 서쪽 벽 (x: 43, y: 11..16, 출입문: y 13..14 통행 가능)
    if (tileX === 43 && ((tileY >= 11 && tileY <= 12) || (tileY >= 15 && tileY <= 16))) return true;
    // 2-E. 코칭 테이블 2 충돌 판정 (x: 50, y: 13..14)
    if ((tileY === 13 || tileY === 14) && tileX === 50) return true;

    return false;
  }

  isStaffOfficeWall(tx, ty) {
    const L = this.getStaffOfficeLayout();

    // 1. 소회의실 벽체 (좌 tx=7, 우 tx=28, 하 ty=10 / 우측 하단 문: tx 22..24)
    if ((tx === 7 || tx === 28) && ty >= 3 && ty <= 10) return true;
    if (ty === 10 && tx >= 7 && tx <= 28) {
      if (tx >= 22 && tx <= 24) return false;
      return true;
    }
    // 소회의실 회의 테이블
    if (tx >= 13 && tx <= 21 && ty >= 5 && ty <= 7) return true;

    // 2. 탕비실 조리대 · 냉장고 · 정수기 (tx: 36..50, ty: 3)
    if (ty === 3 && tx >= 36 && tx <= 50) return true;

    // 3. 탕비실 / 인쇄실 벽체
    if (ty === 6 && tx >= 36 && tx <= 52) return true;           // 인쇄실 상단벽
    if (tx === 36 && ty >= 6 && ty <= 10) return true;           // 인쇄실 좌측벽
    if (tx === 52 && ty >= 3 && ty <= 10) return true;           // 탕비실·인쇄실 우측벽
    if (ty === 10 && tx >= 36 && tx <= 52) {                     // 인쇄실 하단벽 (문: tx 43..45)
      if (tx >= 43 && tx <= 45) return false;
      return true;
    }
    // 인쇄실 복합기 · 작업대
    if (ty === 7 && tx >= 38 && tx <= 49) return true;

    // 4. 상담실 벽체
    const C = L.counsel;
    if ((tx === C.x1 || tx === C.x2) && ty >= 3 && ty <= 10) return true;
    if (ty === 10 && tx >= C.x1 && tx <= C.x2) {
      if (tx >= C.doorX1 && tx <= C.doorX2) return false;
      return true;
    }
    // 상담실 원형 테이블
    if (ty === 6 && tx >= C.x1 + 6 && tx <= C.x1 + 8) return true;

    // 5. 상단 1 · 2 · 3 클러스터
    const T = L.topClusterLeft;
    if (tx >= T && tx <= T + 3 && ty >= 5 && ty <= 8) return true;

    // 6. 하단 교사석 6개 분단
    for (const c of L.clusters) {
      const x = c.left;
      if (c.type === 'five' || c.type === 'six') {
        if (tx >= x && tx <= x + 4 && ty >= 15 && ty <= 21) return true;
      } else if (c.type === 'diamond') {
        if (tx >= x && tx <= x + 4 && ty >= 15 && ty <= 21) return true;
      }
    }

    return false;
  }

  renderStaffOffice(cr) {
    const L = this.getStaffOfficeLayout();
    const C = L.counsel;

    // 1. 상단 부속실 내부 가구 및 소품
    this.drawStaffOfficeRoomsInterior();

    // 2. 상단 부속실 벽체 — 열린 출입구 통로 (문 그래픽 없이 자유로운 통행)
    // 2-A. 소회의실
    this.drawStaffOfficeWallRun(7, 3, 7, 9);
    this.drawStaffOfficeWallRun(28, 3, 28, 9);
    this.drawStaffOfficeWallRun(7, 10, 21, 10);
    this.drawStaffOfficeMeetingRoomDoor(22 * 32, 10 * 32);
    this.drawStaffOfficeWallRun(25, 10, 28, 10);

    // 2-B. 탕비실 · 인쇄실
    this.drawStaffOfficeWallRun(52, 3, 52, 10);
    this.drawStaffOfficeWallRun(36, 7, 36, 9);
    this.drawStaffOfficeWallRun(36, 6, 51, 6);
    this.drawStaffOfficeWallRun(36, 10, 42, 10);
    this.drawStaffOfficeWallRun(46, 10, 51, 10);

    // 2-C. 상담실
    this.drawStaffOfficeWallRun(C.x1, 3, C.x1, 9);
    this.drawStaffOfficeWallRun(C.x2, 3, C.x2, 9);
    this.drawStaffOfficeWallRun(C.x1, 10, C.doorX1 - 1, 10);
    this.drawStaffOfficeWallRun(C.doorX2 + 1, 10, C.x2, 10);

    // 3. 1 ~ 33번 교사 좌석 클러스터
    this.drawStaffOfficeAllTeacherClusters();

    // 4. 앞문 · 뒷문 입구
    this.drawStaffOfficeEntrances();

    // 5. 실 이름표
    this.drawStaffOfficeSignage();

    // 6. 상호작용 오브젝트 (예: 탕비실 안쪽 떨어진 개발자노트 제3편 및 Joshua의 단어 메모)
    if (cr && cr.interactive) {
      for (const obj of cr.interactive) {
        if (obj.type === 'dev_note_3') {
          this.drawHighResDevNote(obj.x * 32, obj.y * 32, obj.name || '📜 떨어진 개발자노트 (제4편)');
        } else if (obj.type === 'quest_memo') {
          this.drawStaffOfficeQuestMemo(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_okchohan_book') {
          this.drawStaffOfficeSocialBook(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_kimmijin_book') {
          this.drawStaffOfficeArtSketchbook(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_yosunyu_usb') {
          this.drawStaffOfficeUsb(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_career_book') {
          this.drawCareerQuestGuideBook(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_library_book_of') {
          if (!window.MainApp || typeof window.MainApp.isQuestLibBookOfCollected !== 'function' || !window.MainApp.isQuestLibBookOfCollected()) {
            this.drawQuestLibraryBook(obj.x * 32, obj.y * 32, 'green');
          }
        } else if (obj.type === 'cafeteria_key_safe') {
          this.drawStaffOfficeCafeteriaSafe(obj.x * 32, obj.y * 32);
        } else if (obj.type === 'quest_gym_key') {
          this.drawStaffOfficeGymKey(obj.x * 32, obj.y * 32);
        }
      }
    }
  }

  // 6층 교무실 소회의실 비밀 문서 보관함 (급식실 열쇠 보관함) 렌더링
  drawStaffOfficeCafeteriaSafe(px, py) {
    const ctx = this.ctx;
    ctx.save();

    const hasKey = (window.MainApp && typeof window.MainApp.hasItem === 'function' && window.MainApp.hasItem('item_cafeteria_key')) ||
      (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.hasCafeteriaKey);

    const bob = Math.sin(Date.now() / 280) * 3;
    const pulse = (Math.sin(Date.now() / 320) + 1) / 2;

    // 1. 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 26, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. 보관함 본체 (앤틱 오크 목재 & 황동 금고)
    const sx = px + 2;
    const sy = py + 2;
    const sw = 28;
    const sh = 26;

    // 본체 외곽
    ctx.fillStyle = '#291404';
    ctx.fillRect(sx, sy, sw, sh);

    // 전면 플레이트
    ctx.fillStyle = '#451a03';
    ctx.fillRect(sx + 2, sy + 2, sw - 4, sh - 4);

    // 황동 테두리 및 코너 보강 리벳
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(sx + 3, sy + 3, 2, 2);
    ctx.fillRect(sx + sw - 5, sy + 3, 2, 2);
    ctx.fillRect(sx + 3, sy + sh - 5, 2, 2);
    ctx.fillRect(sx + sw - 5, sy + sh - 5, 2, 2);

    // 중앙 다이얼 / 1897 헤리티지 문양
    ctx.fillStyle = hasKey ? '#10b981' : '#d97706';
    ctx.beginPath();
    ctx.arc(px + 16, py + 15, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (hasKey) {
      // 열쇠 획득 완료 상태: 개방된 초록 잠금구
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(px + 15, py + 13, 2, 4);
    } else {
      // 열쇠 미획득: 황금빛 펄스 및 플로팅 황금 열쇠 아이콘
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(px + 15, py + 13, 2, 4);

      ctx.fillStyle = `rgba(245, 158, 11, ${0.25 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(px + 16, py - 6 + bob, 14 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '16px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔑', px + 16, py - 6 + bob);
    }

    ctx.restore();
  }

  // 교무실 머리 위 플로팅 퀘스트 상태 마커 (! / ?)
  drawFloatingQuestMarker(cx, cy, status) {
    if (!status || status === 'done') return;
    const ctx = this.ctx;
    ctx.save();

    // 부드러운 상하 바운스 모션
    const bob = Math.sin(Date.now() / 240) * 3.5;
    const my = cy + bob;

    if (status === 'locked') {
      // 0. 자물쇠 [ 🔒 ] (레벨 부족 잠김)
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, my, 13.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.arc(cx, my, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fca5a5';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', cx, my);

    } else if (status === 'available') {
      // 1. 노란색 느낌표 [ ! ] + 빛나는 펄스 아우라
      const pulse = (Math.sin(Date.now() / 200) + 1) / 2;

      // 은은한 외곽 골드 글로우
      ctx.fillStyle = `rgba(234, 179, 8, ${0.28 + pulse * 0.3})`;
      ctx.beginPath();
      ctx.arc(cx, my, 15 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();

      // 골드 서클 배지
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(cx, my, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // [ ! ] 느낌표 텍스트
      ctx.font = '900 15px "Pretendard", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1e1b4b';
      ctx.fillText('!', cx, my);

    } else if (status === 'in_progress') {
      // 2. 회색 물음표 [ ? ] (진행 중)
      ctx.fillStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, my, 13.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(cx, my, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.stroke();

      // [ ? ] 물음표 텍스트
      ctx.font = '900 14px "Pretendard", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('?', cx, my);

    } else if (status === 'completed') {
      // 3. 반짝이는 초록색 물음표 [ ? ] + 광휘 펄스 + 궤도 회전 반짝이 별 (✦)
      const pulse = (Math.sin(Date.now() / 180) + 1) / 2;

      // 에메랄드 광휘 아우라
      ctx.fillStyle = `rgba(16, 185, 129, ${0.32 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.arc(cx, my, 17 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();

      // 반짝이는 에메랄드 그린 배지
      ctx.fillStyle = '#059669';
      ctx.beginPath();
      ctx.arc(cx, my, 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // [ ? ] 물음표 텍스트
      ctx.font = '900 15px "Pretendard", "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('?', cx, my);

      // 주위를 공전하는 반짝이 별 (✦)
      const t = Date.now() / 320;
      const r = 16;
      const sparkles = [
        { angle: t, color: '#fef08a', size: 11 },
        { angle: t + (Math.PI * 2 / 3), color: '#ffffff', size: 9 },
        { angle: t + (Math.PI * 4 / 3), color: '#6ee7b7', size: 10 }
      ];

      for (const sp of sparkles) {
        const sx = cx + Math.cos(sp.angle) * r;
        const sy = my + Math.sin(sp.angle) * (r * 0.7);
        ctx.font = `bold ${sp.size}px sans-serif`;
        ctx.fillStyle = sp.color;
        ctx.fillText('✦', sx, sy);
      }
    }

    ctx.restore();
  }

  // 6층 교무실 인쇄실 근처 놓인 옥촣한 선생님의 사회 탐구 교재 렌더링
  drawStaffOfficeSocialBook(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestSocialBookCollected === 'function' && window.MainApp.isQuestSocialBookCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();

    const bob = Math.sin(Date.now() / 200) * 2;
    const by = y + bob;

    // 바닥 부드러운 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 24, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 청색 빛나는 글로우 아우라
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(x + 16, by + 12, 16, 0, Math.PI * 2);
    ctx.fill();

    // 파란색 고급 양장본 책 표지
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.roundRect(x + 6, by + 4, 20, 16, 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 책등(Spine)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 6, by + 4, 3.5, 16);

    // 책 속지(White pages edge)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 9.5, by + 5, 15, 14);

    // 표지 겉표면 & 황금 엠블럼
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x + 10.5, by + 5, 14, 14);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 17.5, by + 12, 3, 0, Math.PI * 2);
    ctx.fill();

    // 텍스트 라벨 (펄스)
    const labelOpacity = 0.85 + Math.sin(Date.now() / 250) * 0.15;
    ctx.globalAlpha = labelOpacity;
    this.drawSharpLabel(x + 16, by - 6, '📘 옥촣한의 사회 교재', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#38bdf8',
      textColor: '#7dd3fc',
      fontSize: 10,
      paddingX: 6,
      height: 16
    });

    ctx.restore();
  }

  // 6층 교무실 상담실 테이블에 놓인 김진믜 선생님의 풍경화 스케치북 렌더링
  drawStaffOfficeArtSketchbook(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestSketchbookCollected === 'function' && window.MainApp.isQuestSketchbookCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();

    const bob = Math.sin(Date.now() / 200) * 2;
    const by = y + bob;

    // 바닥 부드러운 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 24, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 핑크/바이올렛 예술적 글로우 아우라
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath();
    ctx.arc(x + 16, by + 12, 16, 0, Math.PI * 2);
    ctx.fill();

    // 스케치북 겉표지 (부드러운 크림 핑크 양장 스케치북)
    ctx.fillStyle = '#fdf2f8';
    ctx.beginPath();
    ctx.roundRect(x + 5, by + 3, 22, 17, 2);
    ctx.fill();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // 상단 와이어 스프링 제본 (Spiral Wire Binding)
    ctx.fillStyle = '#64748b';
    for (let sx = x + 7; sx <= x + 23; sx += 3.5) {
      ctx.fillRect(sx, by + 2, 2, 3);
    }

    // 스케치북 속 풍경화 미니 캔버스 (녹색 언덕 + 햇살 + 파란 하늘)
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(x + 8, by + 6, 16, 12);
    // 푸른 언덕
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(x + 14, by + 17, 7, Math.PI, 0);
    ctx.fill();
    // 노란 햇살
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x + 20, by + 9, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 미니 붓 (Wooden Brush)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 18, by + 14, 7, 2);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(x + 25, by + 13.5, 3, 3);

    // 텍스트 라벨 (펄스)
    const labelOpacity = 0.85 + Math.sin(Date.now() / 250) * 0.15;
    ctx.globalAlpha = labelOpacity;
    this.drawSharpLabel(x + 16, by - 6, '🎨 김진믜의 스케치북', {
      bgColor: 'rgba(30, 27, 75, 0.92)',
      borderColor: '#f472b6',
      textColor: '#fbcfe8',
      fontSize: 10,
      paddingX: 6,
      height: 16
    });

    ctx.restore();
  }

  // 5층 진로상담실 상담 데스크에 놓인 귐즨숑 선생님의 진로 적성 검사 안내서 렌더링
  drawCareerQuestGuideBook(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestCareerBookCollected === 'function' && window.MainApp.isQuestCareerBookCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();

    // 1. 단정한 원목 상담 데스크 바닥 그림자 & 테이블
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 28, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // 원목 테이블 상판 & 다리
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 4, y + 8, 40, 18);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x - 2, y + 10, 36, 14);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x, y + 24, 4, 6);
    ctx.fillRect(x + 28, y + 24, 4, 6);

    // 테이블 매트
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fillRect(x + 4, y + 11, 24, 12);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 11, 24, 12);

    const bob = Math.sin(Date.now() / 200) * 2;
    const by = y + bob - 4;

    // 희망찬 황금빛 & 스카이블루 아우라
    const glowPulse = 0.25 + Math.sin(Date.now() / 180) * 0.15;
    ctx.fillStyle = `rgba(56, 189, 248, ${glowPulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, by + 12, 16, 0, Math.PI * 2);
    ctx.fill();

    // 감청색/사파이어 블루 진로 안내서 표지
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x + 6, by + 3, 20, 20, 3);
    } else {
      ctx.rect(x + 6, by + 3, 20, 20);
    }
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 책 속지 (하얀색 내지)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(x + 8, by + 5, 16, 16);

    // 표지 금박 별 문양 (진로의 별 🌟)
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x + 16, by + 13, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 책갈피 리본 (황금색)
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x + 15, by + 17, 3, 7);

    // 플로팅 아이콘 및 텍스트 뱃지
    this.drawSharpLabel(x + 16, by - 6, '📘 진로 적성 검사 안내서', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#60a5fa',
      borderWidth: 1.5,
      textColor: '#fef08a',
      fontSize: 10,
      paddingX: 7,
      height: 18
    });

    ctx.restore();
  }

  // 6층 교무실 20번 자리(2학년 체육선생님 자리)에 놓인 체육관 열쇠 렌더링
  drawStaffOfficeGymKey(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestGymKeyCollected === 'function' && window.MainApp.isQuestGymKeyCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();
    const bob = Math.sin(Date.now() / 220) * 2;
    const by = y + bob;

    // 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 25, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 황금빛 반짝임 오라
    const pulse = 0.25 + Math.sin(Date.now() / 180) * 0.12;
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, by + 13, 15, 0, Math.PI * 2);
    ctx.fill();

    // 열쇠 고리 + 몸체
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x + 11, by + 13, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 11, by + 13, 5.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#eab308';
    ctx.fillRect(x + 16, by + 11.5, 12, 3);
    ctx.fillRect(x + 22, by + 14.5, 2.5, 4);
    ctx.fillRect(x + 26, by + 14.5, 2.5, 3);

    this.drawSharpLabel(x + 16, by - 4, '🔑 체육관 열쇠', {
      bgColor: 'rgba(120, 53, 15, 0.92)',
      borderColor: '#facc15',
      textColor: '#fef08a',
      fontSize: 10,
      paddingX: 6,
      height: 16
    });
    ctx.restore();
  }

  // 6층 교무실 소회의실 대형 테이블에 놓인 요션유 선생님의 알고리즘 USB 렌더링
  drawStaffOfficeUsb(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestUsbCollected === 'function' && window.MainApp.isQuestUsbCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();

    const bob = Math.sin(Date.now() / 200) * 2;
    const by = y + bob;

    // 바닥 부드러운 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 24, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 사이버틱 네온 사이언 글로우 아우라 (Cybernetic Blue/Cyan Glow)
    const glowPulse = 0.25 + Math.sin(Date.now() / 180) * 0.12;
    ctx.fillStyle = `rgba(6, 182, 212, ${glowPulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, by + 12, 16, 0, Math.PI * 2);
    ctx.fill();

    // USB 본체 금속 케이스 (미드나잇 블루 & 딥 슬레이트 바디)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(x + 9, by + 4, 14, 16, 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // USB 앞단 금색/실버 단자 (USB-A Connector)
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 12, by + 1, 8, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x + 13.5, by + 2, 2, 2);
    ctx.fillRect(x + 16.5, by + 2, 2, 2);

    // USB 본체 중앙 미니 칩 라인
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 11, by + 7, 10, 8);

    // 깜빡이는 동작 LED (Blinking Cyan Activity LED)
    const ledOn = Math.sin(Date.now() / 150) > 0;
    ctx.fillStyle = ledOn ? '#06b6d4' : '#0e7490';
    ctx.beginPath();
    ctx.arc(x + 16, by + 11, 2, 0, Math.PI * 2);
    ctx.fill();

    // 고리 구멍 (Keyring Hole)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x + 16, by + 17, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 텍스트 라벨 (펄스)
    const labelOpacity = 0.85 + Math.sin(Date.now() / 250) * 0.15;
    ctx.globalAlpha = labelOpacity;
    this.drawSharpLabel(x + 16, by - 6, '💾 요션유의 알고리즘 USB', {
      bgColor: 'rgba(8, 47, 73, 0.94)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 10,
      paddingX: 6,
      height: 16
    });

    ctx.restore();
  }

  // 탕비실 구석 떨어진 Joshua의 단어 메모 오브젝트 그래픽
  drawStaffOfficeQuestMemo(px, py) {
    if (window.MainApp && typeof window.MainApp.isQuestMemoCollected === 'function' && window.MainApp.isQuestMemoCollected()) {
      return; // 이미 회수한 경우 바닥에 표시하지 않음
    }
    const ctx = this.ctx;
    ctx.save();

    const bob = Math.sin(Date.now() / 260) * 3;
    const pulse = (Math.sin(Date.now() / 300) + 1) / 2;

    // 바닥 골든 반사광
    ctx.fillStyle = `rgba(234, 179, 8, ${0.2 + pulse * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 22, 16 + pulse * 4, 9 + pulse * 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // 살짝 회전된 양피지 노트
    ctx.save();
    ctx.translate(px + 16, py + 14 + bob);
    ctx.rotate(0.08);

    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-11, -13, 22, 26);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-11, -13, 22, 26);

    // 노트 줄글 텍스처
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-8, -8, 16, 2);
    ctx.fillRect(-8, -3, 14, 2);
    ctx.fillRect(-8, 2, 16, 2);
    ctx.fillRect(-8, 7, 10, 2);

    // 상단 레드 북마크 탭
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(5, -15, 4, 6);

    ctx.restore();

    // 플로팅 라벨
    this.drawSharpLabel(px + 16, py + 36, '📝 Joshua의 단어 메모', {
      bgColor: 'rgba(120, 53, 15, 0.95)',
      borderColor: '#fbbf24',
      textColor: '#fef08a',
      fontSize: 11,
      paddingX: 7,
      height: 19
    });

    ctx.restore();
  }

  // 끊김 없는 단일 벽체 (타일마다 줄무늬가 생기지 않도록 한 번에 그림)
  // 6층 교무실 소회의실 출입문 (tx: 22..24, ty: 10 · 3타일 폭)
  drawStaffOfficeMeetingRoomDoor(px, py) {
    const ctx = this.ctx;
    const w = 96; // 3 * 32
    const h = 32;
    const pd = window.MainApp && window.MainApp.playerData;
    const isUnlocked = !!(pd && (pd.isTeacher || (pd.level || 1) >= 8));

    ctx.save();
    // 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(px + 2, py + 4, w, h);

    // 알루미늄/다크우드 문틀
    ctx.fillStyle = '#334155';
    ctx.fillRect(px, py, w, h);

    // 양문형 우드 도어 패널
    ctx.fillStyle = '#92400e';
    ctx.fillRect(px + 4, py + 3, w / 2 - 5, h - 6);
    ctx.fillRect(px + w / 2 + 1, py + 3, w / 2 - 5, h - 6);

    // 유리창 포인트
    ctx.fillStyle = isUnlocked ? 'rgba(186, 230, 253, 0.55)' : 'rgba(51, 65, 85, 0.72)';
    ctx.fillRect(px + 12, py + 7, 26, h - 14);
    ctx.fillRect(px + w / 2 + 10, py + 7, 26, h - 14);

    // 황동 문손잡이
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(px + w / 2 - 6, py + 13, 3, 6);
    ctx.fillRect(px + w / 2 + 3, py + 13, 3, 6);

    if (!isUnlocked) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒', px + w / 2, py + 21);
    }

    ctx.restore();
  }

  drawStaffOfficeWallRun(tx1, ty1, tx2, ty2) {
    const ctx = this.ctx;
    const x = tx1 * 32;
    const y = ty1 * 32;
    const w = (tx2 - tx1 + 1) * 32;
    const h = (ty2 - ty1 + 1) * 32;
    const vertical = (tx1 === tx2) && (ty2 > ty1);

    ctx.save();
    // 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(x + 3, y + 4, w, h);

    if (vertical) {
      // 위에서 내려다본 세로 벽: 양옆 테두리 + 밝은 상판 한 줄
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x + 5, y, w - 10, h);
    } else {
      // 가로 벽: 상판 캡 + 벽면 + 걸레받이
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(x, y, w, 9);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x, y + 9, w, h - 15);
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, y + h - 6, w, 6);
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
    ctx.restore();
  }

  // 가로 문 (문틀 기둥 2개 + 문턱 한 줄)
  drawStaffOfficeDoorRun(tx1, tx2, ty) {
    const ctx = this.ctx;
    const x = tx1 * 32;
    const y = ty * 32;
    const w = (tx2 - tx1 + 1) * 32;

    ctx.save();
    // 문턱 플레이트
    ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.fillRect(x, y + 12, w, 8);
    // 문틀 기둥
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 2, y + 2, 6, 28);
    ctx.fillRect(x + w - 4, y + 2, 6, 28);
    ctx.restore();
  }

  drawStaffOfficeRoomsInterior() {
    const ctx = this.ctx;
    const C = this.getStaffOfficeLayout().counsel;

    // =========================================================
    // [1] 소회의실 (tx: 8..27, ty: 3..9)
    // =========================================================
    // 북측 벽면 화이트보드
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(13 * 32, 2 * 32 + 4, 9 * 32, 22);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(13 * 32, 2 * 32 + 4, 9 * 32, 22);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(14 * 32, 2 * 32 + 9, 7 * 32, 3);

    // 회의 테이블 (tx: 13..21, ty: 5..7)
    const confX = 13 * 32;
    const confY = 5 * 32;
    const confW = 9 * 32;
    const confH = 3 * 32;

    for (let cx = 14; cx <= 20; cx += 2) {
      this.drawStaffOfficeChair(cx * 32 + 16, 4 * 32 + 20, 'down');
      this.drawStaffOfficeChair(cx * 32 + 16, 8 * 32 + 12, 'up');
    }
    this.drawStaffOfficeChair(12 * 32 + 18, 6 * 32 + 16, 'right');
    this.drawStaffOfficeChair(22 * 32 + 14, 6 * 32 + 16, 'left');

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(confX + 4, confY + 6, confW, confH);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(confX, confY, confW, confH);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(confX + 4, confY + 4, confW - 8, confH - 8);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(confX + 8, confY + 8, confW - 16, confH - 16);

    for (let cx = 14; cx <= 20; cx += 2) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx * 32 + 8, confY + 10, 14, 10);
      ctx.fillRect(cx * 32 + 8, confY + confH - 20, 14, 10);
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(17 * 32 + 4, confY + 36, 24, 18);

    // 사이드보드 & 화분
    ctx.fillStyle = '#57534e';
    ctx.fillRect(8 * 32 + 10, 5 * 32, 24, 64);
    this.drawOfficePlantPot(9 * 32 + 16, 3 * 32 + 20);
    this.drawOfficePlantPot(26 * 32 + 16, 3 * 32 + 20);

    // =========================================================
    // [2] 탕비실 (tx: 29..51, ty: 3..5)
    // =========================================================
    const panX = 36 * 32;
    const panY = 3 * 32;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(panX, panY, 12 * 32, 30);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(panX, panY + 26, 12 * 32, 4);

    // 싱크대
    ctx.fillStyle = '#64748b';
    ctx.fillRect(37 * 32 + 6, panY + 5, 44, 18);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(37 * 32 + 24, panY + 2, 6, 8);

    // 커피머신 & 전기포트
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(40 * 32 + 6, panY + 3, 28, 20);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(40 * 32 + 10, panY + 6, 6, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(41 * 32 + 14, panY + 5, 18, 16);

    // 전자레인지
    ctx.fillStyle = '#334155';
    ctx.fillRect(44 * 32 + 4, panY + 4, 38, 20);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(44 * 32 + 8, panY + 7, 22, 14);

    // 냉장고
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(48 * 32 + 4, panY, 56, 32);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48 * 32 + 4, panY, 56, 32);
    ctx.fillStyle = '#475569';
    ctx.fillRect(48 * 32 + 31, panY + 2, 2, 28);

    // 정수기
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(50 * 32 + 6, panY + 2, 20, 28);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(50 * 32 + 10, panY + 10, 4, 6);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(50 * 32 + 18, panY + 10, 4, 6);

    // 티테이블
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(32 * 32 + 16, 4 * 32 + 16, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // =========================================================
    // [3] 인쇄실 (tx: 37..51, ty: 7..9)
    // =========================================================
    const drawCopier = (bx, by) => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(bx + 3, by + 4, 58, 30);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx, by, 58, 28);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 58, 28);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + 6, by + 4, 30, 14);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(bx + 42, by + 6, 10, 6);
    };
    drawCopier(38 * 32, 7 * 32);
    drawCopier(47 * 32, 7 * 32);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(41 * 32 + 6, 7 * 32 + 2, 5 * 32 - 12, 26);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(41 * 32 + 6, 7 * 32 + 2, 5 * 32 - 12, 26);

    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#3b82f6';
    ctx.fillRect(37 * 32 + 8, 9 * 32 + 2, 24, 22);
    ctx.strokeRect(37 * 32 + 8, 9 * 32 + 2, 24, 22);
    ctx.fillRect(50 * 32 + 4, 9 * 32 + 2, 24, 22);
    ctx.strokeRect(50 * 32 + 4, 9 * 32 + 2, 24, 22);

    // =========================================================
    // [4] 상담실 (tx: C.x1+1 .. C.x2-1, ty: 3..9)
    // =========================================================
    const ox = C.x1; // 상담실 기준 좌표
    // 책장
    ctx.fillStyle = '#78350f';
    ctx.fillRect((ox + 10) * 32, 3 * 32 + 2, 3 * 32, 24);
    ctx.fillStyle = '#fde047';
    ctx.fillRect((ox + 10) * 32 + 8, 3 * 32 + 6, 20, 14);
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect((ox + 11) * 32 + 4, 3 * 32 + 6, 24, 14);
    this.drawOfficePlantPot((ox + 2) * 32 + 16, 3 * 32 + 20);
    this.drawOfficePlantPot((ox + 14) * 32 + 16, 8 * 32 + 20);

    // 소파
    ctx.fillStyle = '#0f766e';
    ctx.fillRect((ox + 1) * 32 + 10, 5 * 32, 28, 3 * 32);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect((ox + 1) * 32 + 16, 5 * 32 + 6, 20, 3 * 32 - 12);

    // 원형 상담 테이블 & 의자
    const tcx = (ox + 7) * 32 + 16;
    const tcy = 6 * 32 + 16;
    this.drawStaffOfficeChair(tcx - 60, tcy, 'right');
    this.drawStaffOfficeChair(tcx + 60, tcy, 'left');
    this.drawStaffOfficeChair(tcx, tcy - 42, 'down');

    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.arc(tcx + 2, tcy + 2, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(tcx, tcy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawOfficePlantPot(cx, cy) {
    const ctx = this.ctx;
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 4, 7, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy - 4, 7, 0, Math.PI * 2);
    ctx.arc(cx, cy - 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawStaffOfficeChair(cx, cy, facing, customSeatColor, customBorderColor) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.arc(cx + 1, cy + 2, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = customSeatColor || '#1e293b';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = customBorderColor || '#64748b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    if (facing === 'right') {
      ctx.fillRect(cx - 11, cy - 8, 5, 16);
    } else if (facing === 'left') {
      ctx.fillRect(cx + 6, cy - 8, 5, 16);
    } else if (facing === 'down') {
      ctx.fillRect(cx - 8, cy - 11, 16, 5);
    } else if (facing === 'up') {
      ctx.fillRect(cx - 8, cy + 6, 16, 5);
    }
    ctx.restore();
  }

  // 6층 교무실 11번 작업용 테이블 (의자 없는 대형 직사각형 작업대)
  drawStaffOfficeWorkTable(px, py, w, h, label = '중앙테이블') {
    const ctx = this.ctx;
    ctx.save();

    // 1. 바닥 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(px + 3, py + 4, w, h);

    // 2. 단단한 원목 작업대 상판
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px, py, w, h);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 0.5, py + 0.5, w - 1, h - 1);

    // 3. 작업용 소품
    const propH = Math.min(h - 10, 26);
    const startY = py + Math.max(4, Math.floor((h - propH) / 2));

    // 3-A. 좌측 초록색 고무 커팅 매트 (Cutting Mat with grid)
    ctx.fillStyle = '#065f46';
    ctx.fillRect(px + 8, startY, 38, propH);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 8.5, startY + 0.5, 37, propH - 1);
    // 그리드 눈금선
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.4)';
    ctx.beginPath();
    for (let gx = px + 16; gx < px + 44; gx += 8) {
      ctx.moveTo(gx, startY + 2);
      ctx.lineTo(gx, startY + propH - 2);
    }
    for (let gy = startY + 6; gy < startY + propH - 2; gy += 6) {
      ctx.moveTo(px + 9, gy);
      ctx.lineTo(px + 45, gy);
    }
    ctx.stroke();

    // 자 (Ruler) & 커터칼
    ctx.fillStyle = '#fde047';
    ctx.fillRect(px + 12, startY + 3, 28, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 18, startY + 11, 16, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 18, startY + 11, 8, 4);

    // 3-B. 우측 시험지 / 학습지 제본 묶음 & 스테이플러
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(px + w - 46, startY, 36, propH);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px + w - 48, startY + 2, 36, propH - 2);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(px + w - 48, startY + 2, 36, propH - 2);
    // 시험지 텍스트 라인
    ctx.fillStyle = '#64748b';
    ctx.fillRect(px + w - 44, startY + 6, 28, 2);
    ctx.fillRect(px + w - 44, startY + 11, 22, 2);
    if (propH > 18) {
      ctx.fillRect(px + w - 44, startY + 16, 25, 2);
    }
    // 파란색 집게 클립
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(px + w - 38, startY, 8, 4);

    // 4. 중앙 명패 배지: 중앙테이블
    const cx = px + w / 2;
    const cy = py + h / 2;
    ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
    const text = '중앙테이블';
    const tw = Math.max(54, ctx.measureText(text).width + 12);
    const th = 18;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);

    ctx.fillStyle = '#a7f3d0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);

    ctx.restore();
  }

  drawStaffOfficeTeacherDesk(px, py, w, h, label, facing) {
    const ctx = this.ctx;
    ctx.save();

    const isCreatorDesk = (label === '26');
    const isSangdaeDesk = (label === '30');
    const isKyungsukDesk = (label === '23');
    const isHunihuniDesk = (label === '27');
    const isOyesookDesk = (label === '28');
    const isVicePrincipalDesk = (label === '14');
    const isHangangwooDesk = (label === '29');
    const isJoshuaDesk = (label === '3');
    const isOkchohanDesk = (label === '10');
    const isKimmijinDesk = (label === '15');
    const isYosunyuDesk = (label === '17');
    const isKwimjinsyongDesk = (label === '24');
    const now = Date.now();

    // 0. 제작자 갓준철 연구석: 황금빛 펄스 후광 글로우 (바닥 조명 및 배경 아우라)
    if (isCreatorDesk) {
      this.renderJuncheolDeskGoldenAuraBack(px, py, w, h, now);
    }

    // 1. 의자 (책상 바깥쪽)
    if (facing === 'right') {
      if (isHunihuniDesk) {
        this.drawStaffOfficeChair(px - 10, py + h / 2, 'right', '#450a0a', '#ef4444');
      } else if (isHangangwooDesk) {
        // 한강우 국어선생님: 기품 있는 짙은 밤나무 원목 의자 (#291508) & 차분한 딥그린 패브릭 (#065f46)
        this.drawStaffOfficeChair(px - 10, py + h / 2, 'right', '#291508', '#065f46');
      } else if (isYosunyuDesk) {
        // 요션유 정보선생님: 세련된 다크인디고 원목 (#1e1b4b) & 네온 퍼플 패브릭 (#a855f7)
        this.drawStaffOfficeChair(px - 10, py + h / 2, 'right', '#1e1b4b', '#a855f7');
      } else {
        this.drawStaffOfficeChair(px - 10, py + h / 2, 'right');
      }
    } else if (facing === 'left') {
      if (isCreatorDesk) {
        this.drawStaffOfficeChair(px + w + 10, py + h / 2, 'left', '#1e1b4b', '#fbbf24');
      } else if (isKyungsukDesk) {
        this.drawStaffOfficeChair(px + w + 10, py + h / 2, 'left', '#064e3b', '#34d399');
      } else if (isOyesookDesk) {
        // 오예슉 가정선생님: 우아한 로즈우드 원목 의자 (#881337) & 따뜻한 코랄 로즈 패브릭 (#fb7185)
        this.drawStaffOfficeChair(px + w + 10, py + h / 2, 'left', '#881337', '#fb7185');
      } else {
        this.drawStaffOfficeChair(px + w + 10, py + h / 2, 'left');
      }
    } else if (facing === 'down') {
      this.drawStaffOfficeChair(px + w / 2, py - 10, 'down');
    } else if (facing === 'up') {
      this.drawStaffOfficeChair(px + w / 2, py + h + 10, 'up');
    }

    // 2. 책상 상판
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.fillRect(px + 3, py + 4, w, h);

    if (isCreatorDesk) {
      // 제작자 갓준철 연구석 (26번): 딥 체리월넛 & 골드 테두리
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(px, py, w, h);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 0.5, py + 0.5, w - 1, h - 1);
    } else {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(px, py, w, h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(px + 2, py + 2, w - 4, h - 4);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 0.5, py + 0.5, w - 1, h - 1);
    }

    // 3. 모니터 & 서류 & 소품
    if (isCreatorDesk) {
      if (facing === 'left') {
        // [26번 좌석 전용 데코레이션 - 좌측 파티션, 우측 의자 배치]
        // 3-A. 듀얼 모니터 (좌측 파티션 벽면 배치, 화면은 우측 의자를 향함)
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 4, py + 18, 10, 28);
        ctx.fillStyle = '#020617';
        ctx.fillRect(px + 13, py + 20, 3, 24);
        // IDE 코드 라인들
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + 14, py + 22, 2, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(px + 14, py + 28, 2, 5);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px + 14, py + 35, 2, 4);
        if (Math.floor(Date.now() / 350) % 2 === 0) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + 14, py + 41, 2, 2);
        }

        // 피벗 보조 모니터 (상단)
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 4, py + 4, 10, 11);
        ctx.fillStyle = '#022c22';
        ctx.fillRect(px + 13, py + 5, 2, 9);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(px + 13, py + 6, 2, 2);
        ctx.fillRect(px + 13, py + 9, 2, 3);

        // 3-B. 기계식 키보드 & 마우스패드 (중앙 우측)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px + 26, py + 22, 16, 20);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px + 28, py + 24, 12, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 30, py + 26, 8, 12);

        // 3-C. 노란 포스트잇 메모지 더미 & 펜 (우측 상단)
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + w - 18, py + 6, 12, 11);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(px + w - 17, py + 7, 10, 2);
        ctx.fillRect(px + w - 17, py + 10, 8, 1);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(px + w - 21, py + 7, 3, 10);

        // 3-D. 식지 않는 커피 텀블러 (우측 하단)
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px + w - 17, py + h - 18, 10, 12);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + w - 18, py + h - 20, 12, 2);
        const steamY = (Date.now() / 250) % 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(px + w - 14, py + h - 22 - steamY, 2, 2);
        ctx.fillRect(px + w - 12, py + h - 24 - ((steamY + 2) % 6), 2, 2);
      } else {
        // facing === 'right' 등 기타 방향 호환
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + w - 14, py + 18, 10, 28);
        ctx.fillStyle = '#020617';
        ctx.fillRect(px + w - 16, py + 20, 3, 24);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + w - 15, py + 22, 2, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(px + w - 15, py + 28, 2, 5);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px + w - 15, py + 35, 2, 4);
        if (Math.floor(Date.now() / 350) % 2 === 0) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + w - 15, py + 41, 2, 2);
        }

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + w - 14, py + 4, 10, 11);
        ctx.fillStyle = '#022c22';
        ctx.fillRect(px + w - 15, py + 5, 2, 9);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(px + w - 15, py + 6, 2, 2);
        ctx.fillRect(px + w - 15, py + 9, 2, 3);

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(px + 22, py + 22, 16, 20);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(px + 24, py + 24, 12, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 26, py + 26, 8, 12);

        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 6, py + 6, 12, 11);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(px + 7, py + 7, 10, 2);
        ctx.fillRect(px + 7, py + 10, 8, 1);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(px + 17, py + 7, 3, 10);

        ctx.fillStyle = '#0284c7';
        ctx.fillRect(px + 7, py + h - 18, 10, 12);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 6, py + h - 20, 12, 2);
        const steamY = (Date.now() / 250) % 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(px + 10, py + h - 22 - steamY, 2, 2);
        ctx.fillRect(px + 12, py + h - 24 - ((steamY + 2) % 6), 2, 2);
      }
    } else {
      ctx.fillStyle = '#1e293b';
      if (facing === 'right') {
        if (isHunihuniDesk) {
          // [27번 후니후니 도덕 & 드럼/락스피릿 선생님 전용 데스크 소품]
          // 모니터 (우측) - 오디오 사운드 파형 & 이퀄라이저 바
          ctx.fillRect(px + w - 14, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(px + w - 16, py + h / 2 - 10, 2, 20);
          // 이퀄라이저 비트 바 (초록/노랑/빨강)
          ctx.fillStyle = '#22c55e'; ctx.fillRect(px + w - 16, py + h / 2 + 4, 2, 4);
          ctx.fillStyle = '#eab308'; ctx.fillRect(px + w - 16, py + h / 2 - 2, 2, 4);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(px + w - 16, py + h / 2 - 8, 2, 4);

          // 🥁 한 쌍의 원목 드럼스틱 (좌측 하단 대각선 교차)
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px + 8, py + h - 10);
          ctx.lineTo(px + 24, py + h - 26);
          ctx.moveTo(px + 10, py + h - 26);
          ctx.lineTo(px + 24, py + h - 10);
          ctx.stroke();
          // 드럼스틱 흰색 팁
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px + 24, py + h - 26, 1.8, 0, Math.PI * 2);
          ctx.arc(px + 24, py + h - 10, 1.8, 0, Math.PI * 2);
          ctx.fill();
          // 손잡이 그립
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(px + 7, py + h - 12, 4, 3);
          ctx.fillRect(px + 9, py + h - 27, 4, 3);

          // 📖 붉은색 도덕 교재 및 바른생활 명언집 (좌측 상단)
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(px + 6, py + 8, 14, 16);
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(px + 8, py + 10, 12, 14);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + 9, py + 12, 10, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 9, py + 16, 7, 1.5);

          // ⏱️ 클래식 아날로그 피라미드 메트로놈 (중앙 상단)
          ctx.fillStyle = '#78350f';
          ctx.beginPath();
          ctx.moveTo(px + 28, py + 8);
          ctx.lineTo(px + 35, py + 24);
          ctx.lineTo(px + 21, py + 24);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 1;
          ctx.stroke();
          // 황동 진자 바늘
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(px + 28, py + 23);
          ctx.lineTo(px + 30, py + 10);
          ctx.stroke();

          // ☕ 락스피릿 블랙 & 레드 머그컵 (중앙 하단)
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(px + 34, py + h - 20, 9, 11);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(px + 37, py + h - 17, 3, 5);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px + 43, py + h - 18, 2, 7);
        } else if (isHangangwooDesk) {
          // [29번 한강우 국어선생님 전용 데스크 소품]
          // 1. 모니터 (우측) - 훈민정음 서문 & 한글 맞춤법 화면
          ctx.fillRect(px + w - 14, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#065f46';
          ctx.fillRect(px + w - 16, py + h / 2 - 10, 2, 20);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + w - 16, py + h / 2 - 8, 2, 4);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + w - 16, py + h / 2 - 2, 2, 5);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px + w - 16, py + h / 2 + 5, 2, 3);

          // 2. 📚 두꺼운 한국 현대문학 전집 & 양장본 시집 더미 (좌측 상단)
          ctx.fillStyle = '#4c0519';
          ctx.fillRect(px + 8, py + 8, 16, 18);
          ctx.fillStyle = '#9f1239';
          ctx.fillRect(px + 10, py + 9, 12, 16);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 9, py + 11, 14, 13);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + 11, py + 12, 10, 11);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(px + 9.5, py + 13, 2, 7);

          // 3. 📄 국어 학습 유인물 및 채점 시험지 (좌측 하단)
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(px + 8, py + h - 22, 16, 14);
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(px + 8, py + h - 22, 16, 14);
          // 빨간 채점 펜
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(px + 11, py + h - 18, 10, 2);
          ctx.fillRect(px + 13, py + h - 13, 7, 2);

          // 4. 🍵 단아한 청자 다도 찻잔 (녹차 & 모락모락 김) (중앙 하단)
          ctx.fillStyle = '#065f46';
          ctx.beginPath();
          ctx.arc(px + 32, py + h - 13, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#a7f3d0';
          ctx.beginPath();
          ctx.arc(px + 32, py + h - 13, 3, 0, Math.PI * 2);
          ctx.fill();
          const teaSteam = (Date.now() / 280) % 5;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.fillRect(px + 31, py + h - 20 - teaSteam, 1.5, 1.5);
          ctx.fillRect(px + 33, py + h - 22 - ((teaSteam + 2) % 5), 1.5, 1.5);
        } else if (isYosunyuDesk) {
          // [17번 요션유 정보선생님 전용 데스크 소품]
          // 1. 모니터 (우측) - 파이썬 코딩 터미널 & 네온 시안/그린 알고리즘 코드 화면
          ctx.fillRect(px + w - 14, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(px + w - 16, py + h / 2 - 10, 2, 20);
          // 코드 라인 (시안, 그린, 옐로우)
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(px + w - 16, py + h / 2 - 8, 2, 3);
          ctx.fillStyle = '#4ade80'; ctx.fillRect(px + w - 16, py + h / 2 - 3, 2, 4);
          ctx.fillStyle = '#fde047'; ctx.fillRect(px + w - 16, py + h / 2 + 3, 2, 4);
          if (Math.floor(Date.now() / 350) % 2 === 0) {
            ctx.fillStyle = '#38bdf8'; ctx.fillRect(px + w - 16, py + h / 2 + 8, 2, 2);
          }

          // 2. 💻 슬림 테크 노트북 & 마우스패드 (좌측 상단)
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(px + 8, py + 8, 16, 14);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(px + 10, py + 10, 12, 10);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + 12, py + 12, 8, 6);

          // 3. 💾 요션유의 고속 알고리즘 USB (중앙 상단)
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(px + 28, py + 10, 6, 10);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(px + 29, py + 8, 4, 2);
          ctx.fillStyle = '#60a5fa';
          ctx.fillRect(px + 29, py + 12, 4, 4);

          // 4. 📚 두꺼운 파이썬 & 알고리즘 교재 더미 (좌측 하단)
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(px + 8, py + h - 22, 16, 14);
          ctx.fillStyle = '#2563eb';
          ctx.fillRect(px + 10, py + h - 20, 12, 12);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px + 11, py + h - 18, 10, 2);

          // 5. ☕ 스마트 온도유지 테크 머그컵 (중앙 하단)
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(px + 32, py + h - 14, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px + 32, py + h - 14, 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(px + w - 14, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + w - 16, py + h / 2 - 10, 2, 20);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(px + 8, py + 8, 14, 12);
        }
      } else if (facing === 'left') {
        if (isSangdaeDesk) {
          // [30번 이상대 수학선생님 전용 데스크 소품]
          // 모니터 (좌측)
          ctx.fillRect(px + 4, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + 12, py + h / 2 - 10, 2, 20);

          // 📐 대형 아크릴 삼각자 (노란색/투명)
          ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
          ctx.beginPath();
          ctx.moveTo(px + 22, py + 10);
          ctx.lineTo(px + 40, py + 10);
          ctx.lineTo(px + 22, py + 28);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 1;
          ctx.stroke();

          // 삼각자 안쪽 타공
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(px + 25, py + 13);
          ctx.lineTo(px + 33, py + 13);
          ctx.lineTo(px + 25, py + 21);
          ctx.closePath();
          ctx.fill();

          // 🧮 공학용 계산기 (중앙 하단)
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(px + 18, py + 34, 14, 20);
          ctx.fillStyle = '#86efac';
          ctx.fillRect(px + 20, py + 36, 10, 5);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(px + 20, py + 43, 10, 8);

          // 📚 파란색 수학의 정석 / 시험지 묶음 (우측 상단)
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(px + w - 22, py + 8, 14, 16);
          ctx.fillStyle = '#3b82f6';
          ctx.fillRect(px + w - 20, py + 10, 12, 14);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + w - 19, py + 12, 10, 2);

          // ✏️ 빨간 채점용 색연필
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(px + w - 24, py + 28, 3, 16);
          ctx.fillStyle = '#fca5a5';
          ctx.fillRect(px + w - 24, py + 26, 3, 2);
        } else if (isKyungsukDesk) {
          // [23번 졍경슉 과학/연금술 선생님 전용 데스크 소품]
          // 모니터 (좌측) - 화학 분자 구조 / 에메랄드 화면
          ctx.fillRect(px + 4, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(px + 12, py + h / 2 - 10, 2, 20);
          ctx.fillStyle = '#a7f3d0';
          ctx.fillRect(px + 12, py + h / 2 - 6, 2, 4);
          ctx.fillRect(px + 12, py + h / 2 + 2, 2, 3);

          // 🧪 에메랄드빛 삼각 플라스크 (중앙 상단)
          ctx.fillStyle = 'rgba(16, 185, 129, 0.85)';
          ctx.beginPath();
          ctx.moveTo(px + 24, py + 9);
          ctx.lineTo(px + 28, py + 9);
          ctx.lineTo(px + 32, py + 22);
          ctx.lineTo(px + 20, py + 22);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 1;
          ctx.stroke();
          // 플라스크 마개 & 기포
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 24.5, py + 7, 3, 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 25, py + 15, 1.5, 1.5);

          // 🧬 3구 시험관 꽂이 (중앙 하단: 빨강, 파랑, 보라 시약)
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 18, py + 38, 18, 6);
          // 3개 시험관
          ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 19, py + 28, 3, 12);
          ctx.fillStyle = '#3b82f6'; ctx.fillRect(px + 25, py + 28, 3, 12);
          ctx.fillStyle = '#a855f7'; ctx.fillRect(px + 31, py + 28, 3, 12);
          ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.5;
          ctx.strokeRect(px + 19, py + 28, 3, 12);
          ctx.strokeRect(px + 25, py + 28, 3, 12);
          ctx.strokeRect(px + 31, py + 28, 3, 12);

          // 📚 두꺼운 초록색 과학 교재 / 실험 관찰 일지 (우측 상단)
          ctx.fillStyle = '#064e3b';
          ctx.fillRect(px + w - 22, py + 8, 14, 16);
          ctx.fillStyle = '#059669';
          ctx.fillRect(px + w - 20, py + 10, 12, 14);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + w - 19, py + 12, 10, 2);

          // 🔬 미니 정밀 현미경 (우측 하단)
          ctx.fillStyle = '#334155';
          ctx.fillRect(px + w - 20, py + 44, 10, 4);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(px + w - 17, py + 32, 4, 12);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(px + w - 19, py + 30, 8, 4);
        } else if (isOyesookDesk) {
          // [28번 1학년 3반 오예슉 가정선생님 전용 데스크 소품]
          // 1. 모니터 (좌측 파티션) - 따뜻한 피치 화면 & 영양 식단표 차트
          ctx.fillRect(px + 4, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#fff1f2';
          ctx.fillRect(px + 12, py + h / 2 - 10, 2, 20);
          // 영양 그래프 (초록 비타민, 노랑 탄수화물, 빨강 단백질 영양소 바)
          ctx.fillStyle = '#22c55e'; ctx.fillRect(px + 12, py + h / 2 - 8, 2, 4);
          ctx.fillStyle = '#eab308'; ctx.fillRect(px + 12, py + h / 2 - 2, 2, 5);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 12, py + h / 2 + 5, 2, 4);

          // 2. 🧵 알록달록 실패 꽂이 & 토마토 바늘꽂이 (중앙 상단)
          // 실패 받침대
          ctx.fillStyle = '#78350f';
          ctx.fillRect(px + 20, py + 8, 18, 4);
          // 3색 실패 (빨강, 노랑, 민트)
          ctx.fillStyle = '#ef4444'; ctx.fillRect(px + 21, py + 12, 4, 7);
          ctx.fillStyle = '#facc15'; ctx.fillRect(px + 27, py + 12, 4, 7);
          ctx.fillStyle = '#34d399'; ctx.fillRect(px + 33, py + 12, 4, 7);
          // 🍅 앙증맞은 토마토 바늘꽂이
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(px + 28, py + 24, 5, 0, Math.PI * 2);
          ctx.fill();
          // 초록 꼭지 & 핀
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(px + 27, py + 19, 2, 2);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + 25, py + 22, 1.5, 1.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 30, py + 25, 1.5, 1.5);

          // 3. 🧁 체크 냅킨 위의 수제 홈베이킹 컵케이크 & 달콤한 김 (중앙 하단)
          // 핑크 & 아이보리 체크 키친클로스
          ctx.fillStyle = '#ffe4e6';
          ctx.fillRect(px + 18, py + 36, 18, 16);
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 0.6;
          ctx.strokeRect(px + 18, py + 36, 18, 16);
          ctx.fillStyle = '#fda4af';
          ctx.fillRect(px + 20, py + 38, 6, 5);
          ctx.fillRect(px + 28, py + 45, 6, 5);
          // 미니 머핀 컵 & 딸기 크림
          ctx.fillStyle = '#b45309';
          ctx.fillRect(px + 23, py + 42, 8, 6);
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.arc(px + 27, py + 42, 5, Math.PI, 0);
          ctx.fill();
          // 꼭대기 레드 체리
          ctx.fillStyle = '#e11d48';
          ctx.beginPath();
          ctx.arc(px + 27, py + 37, 2, 0, Math.PI * 2);
          ctx.fill();
          // 달콤한 온기
          const steam = (Date.now() / 260) % 5;
          ctx.fillStyle = 'rgba(251, 113, 133, 0.6)';
          ctx.fillRect(px + 26, py + 33 - steam, 1.5, 1.5);

          // 4. 📖 두꺼운 분홍색 [가정과 기술] 교재 & 레시피북 (우측 상단)
          ctx.fillStyle = '#9f1239';
          ctx.fillRect(px + w - 22, py + 8, 14, 16);
          ctx.fillStyle = '#fb7185';
          ctx.fillRect(px + w - 20, py + 10, 12, 14);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px + w - 19, py + 12, 10, 2);
          // 노란 리본 가름끈
          ctx.fillStyle = '#facc15';
          ctx.fillRect(px + w - 15, py + 22, 2, 5);

          // 5. 🪡 아기자기한 미니 오븐장갑 & 파스텔 줄자 (우측 하단)
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(px + w - 16, py + 40, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(px + w - 18, py + 43, 6, 3);
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 0.8;
          ctx.stroke();
        } else {
          ctx.fillRect(px + 6, py + h / 2 - 12, 8, 24);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px + 14, py + h / 2 - 10, 2, 20);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(px + w - 22, py + 8, 14, 12);
        }
      } else if (facing === 'down') {
        ctx.fillRect(px + w / 2 - 14, py + h - 12, 28, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + w / 2 - 12, py + h - 14, 24, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + 10, py + 6, 16, 12);
      } else if (facing === 'up') {
        ctx.fillRect(px + w / 2 - 14, py + 5, 28, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px + w / 2 - 12, py + 12, 24, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + w - 28, py + h - 18, 16, 12);
      }
    }

    // 4. 좌석 번호 배지
    const cx = px + w / 2;
    const cy = py + h / 2;
    if (isCreatorDesk) {
      // 👑 갓준철 골드 명패
      ctx.font = 'bold 10px "Pretendard", "Noto Sans KR", sans-serif';
      const tw = Math.max(54, ctx.measureText('👑 갓준철').width + 10);
      const th = 18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👑 갓준철', cx, cy + 0.5);
    } else {
      if (isSangdaeDesk) {
        // 📐 이상대 전용 명패 (번호 및 과목 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '📐 이상대';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isKyungsukDesk) {
        // 🧪 졍경슉 전용 명패 (번호 및 과목 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🧪 졍경슉';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#6ee7b7';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isHunihuniDesk) {
        // 🥁 후니후니 전용 명패 (번호 및 과목 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🥁 후니후니';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#fca5a5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isVicePrincipalDesk) {
        // 🏫 교감선생님 전용 명패 (14번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🏫 교감선생님';
        const tw = Math.max(68, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isHangangwooDesk) {
        // 📖 한강우 전용 명패 (국어)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '📖 한강우';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#a7f3d0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
        // 5층 1:1 상담실 1 특별 의뢰 진행 중이면 책갈피 위치 [ ! ] 마커 표시
        const _app = window.MainApp;
        if (_app && _app.playerData && _app.playerData.hiddenQuestCareer1 === 'in_progress' && !_app.playerData.hasHangangwooBookmark) {
          this.drawFloatingQuestMarker(cx, cy - 22, 'available');
        }
      } else if (isJoshuaDesk) {
        // 🇬🇧 Joshua 전용 명패 (3번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🇬🇧 Joshua';
        const tw = Math.max(54, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#93c5fd';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isOkchohanDesk) {
        // 🌏 옥촣한 전용 명패 (10번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🌏 옥촣한';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isKimmijinDesk) {
        // 🎨 김진믜 전용 명패 (15번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🎨 김진믜';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#fbcfe8';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isYosunyuDesk) {
        // 💻 요션유 전용 명패 (17번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '💻 요션유';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#e9d5ff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isKwimjinsyongDesk) {
        // 🌟 귐즨숑 전용 명패 (24번 번호 삭제)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🌟 귐즨숑';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else if (isOyesookDesk) {
        // 🧵 오예슉 전용 명패 (1학년 3반 담임 / 가정)
        ctx.font = 'bold 10.5px "Pretendard", "Noto Sans KR", sans-serif';
        const displayLabel = '🧵 오예슉';
        const tw = Math.max(48, ctx.measureText(displayLabel).width + 12);
        const th = 18;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.fillStyle = '#fecdd3';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(displayLabel, cx, cy + 0.5);
      } else {
        ctx.font = 'bold 12px "Pretendard", "Noto Sans KR", sans-serif';
        const tw = Math.max(34, ctx.measureText(label).width + 14);
        const th = 20;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(cx - tw / 2, cy - th / 2, tw, th);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2, cy - th / 2, tw, th);

        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, cy + 0.5);
      }
    }

    // 5. 제작자 갓준철 연구석: 전면 황금 십자별(✦) & 상승 글리터 파티클 (갓준철 캐릭터 아우라 동일 스타일)
    if (isCreatorDesk) {
      this.renderJuncheolDeskGoldenAuraFront(px, py, w, h, now);
    }

    ctx.restore();
  }

  // ========================================================
  // 👑 제작자 갓준철 책상 전용 황금빛 반짝이 아우라 렌더러
  // (갓준철 캐릭터 renderTeacherGoldenAura와 동일한 광휘 & 십자별 ✦)
  // ========================================================
  renderJuncheolDeskGoldenAuraBack(px, py, w, h, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + w / 2;
    const cy = py + h / 2;

    // 1. 은은하게 호흡하는 황금빛 펄스 후광 글로우 (바닥 조명 효과)
    const pulse = Math.sin(now / 360) * 5;
    const glowRadius = Math.max(w, h) * 0.72 + pulse;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, glowRadius);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)'); // 화사한 골드빛
    grad.addColorStop(0.45, 'rgba(245, 158, 11, 0.38)'); // 따뜻한 앰버 골드
    grad.addColorStop(0.8, 'rgba(217, 119, 6, 0.15)');
    grad.addColorStop(1, 'rgba(217, 119, 6, 0)');        // 자연스러운 페이드아웃
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // 2. 책상 주변 부드러운 골드 오라 테두리
    const auraPulse = 0.25 + 0.15 * Math.sin(now / 280);
    ctx.fillStyle = `rgba(251, 191, 36, ${auraPulse})`;
    ctx.fillRect(px - 4, py - 4, w + 8, h + 8);

    ctx.restore();
  }

  renderJuncheolDeskGoldenAuraFront(px, py, w, h, now) {
    const ctx = this.ctx;
    ctx.save();
    const cx = px + w / 2;
    const cy = py + h / 2;

    // 1. 반짝반짝 회전하는 황금 십자별 파티클 (Twinkling Sparkle Starbursts ✦)
    // 외곽 궤도 공전 6개 + 책상 위 2개 = 총 8개
    const starCount = 8;
    for (let i = 0; i < starCount; i++) {
      let sx, sy;
      if (i < 6) {
        const angle = (now / 1400) + (i * Math.PI * 2 / 6);
        const rx = (w / 2 + 5) + Math.sin(now / 450 + i * 2) * 5;
        const ry = (h / 2 + 5) + Math.cos(now / 550 + i * 2) * 5;
        sx = cx + Math.cos(angle) * rx;
        sy = cy + Math.sin(angle) * ry;
      } else if (i === 6) {
        sx = px + 16 + Math.sin(now / 600) * 4;
        sy = py + 16 + Math.cos(now / 700) * 4;
      } else {
        sx = px + w - 16 + Math.cos(now / 650) * 4;
        sy = py + h - 16 + Math.sin(now / 550) * 4;
      }

      // 트윙클 애니메이션 (크기 & 투명도 숨쉬기)
      const twinkle = Math.sin(now / 220 + i * 1.8);
      const alpha = Math.max(0.28, 0.65 + twinkle * 0.35);
      const size = 3.5 + Math.abs(twinkle) * 3.8;

      // 4포인트 십자 반짝이 (✦)
      ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(sx, sy - size);
      ctx.lineTo(sx + size * 0.35, sy);
      ctx.lineTo(sx, sy + size);
      ctx.lineTo(sx - size * 0.35, sy);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(sx - size, sy);
      ctx.lineTo(sx, sy + size * 0.35);
      ctx.lineTo(sx + size, sy);
      ctx.lineTo(sx, sy - size * 0.35);
      ctx.closePath();
      ctx.fill();

      // 별 중심부 반짝이는 화이트 보석 코어
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(sx - 1, sy - 1, 2, 2);
    }

    // 2. 위로 솟아오르는 황금 미세 글리터 입자 (Upward Rising Gold Glitters)
    for (let j = 0; j < 7; j++) {
      const phase = ((now * 0.045 + j * 48) % 100) / 100;
      const gx = px + 8 + ((j * 11 + Math.sin(now / 380 + j) * 8 + 30) % (w - 16));
      const gy = (py + h + 2) - phase * (h + 18);
      const gAlpha = Math.sin(phase * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(253, 224, 71, ${gAlpha})`;
      ctx.fillRect(gx, gy, 2, 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${gAlpha * 0.9})`;
      ctx.fillRect(gx + 0.5, gy + 0.5, 1, 1);
    }

    // 3. 👑 갓준철 골드 명패의 빛나는 황금 하이라이트 림
    const badgeTw = Math.max(54, ctx.measureText('👑 갓준철').width + 10);
    const badgeTh = 18;
    const rimAlpha = 0.5 + 0.5 * Math.sin(now / 200);
    ctx.strokeStyle = `rgba(254, 240, 138, ${rimAlpha})`;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - badgeTw / 2, cy - badgeTh / 2, badgeTw, badgeTh);

    ctx.restore();
  }

  // 책상 사이 칸막이 (단색 · 깔끔한 라인)
  drawPartitionLine(x1, y1, x2, y2) {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  drawStaffOfficeAllTeacherClusters() {
    const L = this.getStaffOfficeLayout();

    // [상단] 31 · 32 · 33 (T자형)
    const T = L.topClusterLeft;
    const topLb = L.topClusterLabels || { top: '31', l: '32', r: '33' };
    this.drawStaffOfficeTeacherDesk(T * 32, 5 * 32, 4 * 32, 32, topLb.top, 'down');
    this.drawStaffOfficeTeacherDesk(T * 32, 6 * 32 + 4, 2 * 32 - 2, 3 * 32 - 4, topLb.l, 'right');
    this.drawStaffOfficeTeacherDesk((T + 2) * 32 + 2, 6 * 32 + 4, 2 * 32 - 2, 3 * 32 - 4, topLb.r, 'left');
    this.drawPartitionLine(T * 32 - 4, 6 * 32 + 2, (T + 4) * 32 + 4, 6 * 32 + 2);
    this.drawPartitionLine((T + 2) * 32, 6 * 32 + 2, (T + 2) * 32, 9 * 32 + 2);

    // [하단] 6개 분단
    for (const c of L.clusters) {
      const x = c.left;
      const lb = c.labels;
      if (c.type === 'five') {
        // 좌/우 2열 x 2행 + 하단 가로석 (5인 모둠)
        this.drawStaffOfficeTeacherDesk(x * 32, 15 * 32, 64, 64, lb.tl, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 15 * 32, 64, 64, lb.tr, 'left');
        this.drawStaffOfficeTeacherDesk(x * 32, 17 * 32 + 4, 64, 64, lb.ml, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 17 * 32 + 4, 64, 64, lb.mr, 'left');
        this.drawStaffOfficeTeacherDesk(x * 32, 20 * 32, 5 * 32, 36, lb.bottom, 'up');
        this.drawPartitionLine((x + 2.5) * 32, 14.8 * 32, (x + 2.5) * 32, 19.3 * 32);
        this.drawPartitionLine(x * 32 - 4, 17 * 32 + 2, (x + 5) * 32 + 4, 17 * 32 + 2);
        this.drawPartitionLine(x * 32 - 6, 19.7 * 32, (x + 5) * 32 + 6, 19.7 * 32);
      } else if (c.type === 'diamond') {
        // 1 - 2 - 1 자리 (11번 중앙테이블 및 14번 테이블을 10번 테이블과 동일한 5타일 폭 사이즈로 확장, 12·13번 좌우 대칭 정렬)
        this.drawStaffOfficeWorkTable(x * 32, 15 * 32, 5 * 32, 36, '중앙테이블');
        this.drawStaffOfficeTeacherDesk(x * 32, 17 * 32 + 4, 64, 64, lb.l, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 17 * 32 + 4, 64, 64, lb.r, 'left');
        this.drawStaffOfficeTeacherDesk(x * 32, 20 * 32, 5 * 32, 36, lb.bottom, 'up');
        this.drawPartitionLine(x * 32 - 4, 17 * 32 + 2, (x + 5) * 32 + 4, 17 * 32 + 2);
        this.drawPartitionLine((x + 2.5) * 32, 17 * 32 + 2, (x + 2.5) * 32, 19.8 * 32);
        this.drawPartitionLine(x * 32 - 4, 19.8 * 32, (x + 5) * 32 + 4, 19.8 * 32);
      } else if (c.type === 'six') {
        // 좌/우 2열 x 3행 마주보기 (6인 모둠)
        this.drawStaffOfficeTeacherDesk(x * 32, 15 * 32, 64, 64, lb.tl, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 15 * 32, 64, 64, lb.tr, 'left');
        this.drawStaffOfficeTeacherDesk(x * 32, 17 * 32 + 4, 64, 64, lb.ml, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 17 * 32 + 4, 64, 64, lb.mr, 'left');
        this.drawStaffOfficeTeacherDesk(x * 32, 19 * 32 + 8, 64, 64, lb.bl, 'right');
        this.drawStaffOfficeTeacherDesk((x + 3) * 32, 19 * 32 + 8, 64, 64, lb.br, 'left');
        this.drawPartitionLine((x + 2.5) * 32, 14.8 * 32, (x + 2.5) * 32, 21.6 * 32);
        this.drawPartitionLine(x * 32 - 4, 17 * 32 + 2, (x + 5) * 32 + 4, 17 * 32 + 2);
        this.drawPartitionLine(x * 32 - 4, 19 * 32 + 6, (x + 5) * 32 + 4, 19 * 32 + 6);
      }
    }
  }

  drawStaffOfficeEntrances() {
    const ctx = this.ctx;
    const mapW = this.getMapWidth();

    // 1. 좌측 앞문 (tx: 1..2, ty: 11..13)
    const wx = 1 * 32;
    const wy = 11 * 32;
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(wx + 2, wy + 4, 60, 3 * 32 - 8);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx + 4, wy + 6, 56, 3 * 32 - 12);

    this.drawSharpLabel(5 * 32, wy + 48, '🚪 ◀ 앞문 (복도로 나가기)', {
      bgColor: '#7f1d1d',
      borderColor: '#fef08a',
      textColor: '#ffffff',
      fontSize: 12,
      paddingX: 10,
      height: 22
    });

    // 2. 우측 뒷문 (tx: mapW-3..mapW-2, ty: 11..13)
    const ex = (mapW - 3) * 32;
    const ey = 11 * 32;
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(ex + 2, ey + 4, 60, 3 * 32 - 8);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(ex + 4, ey + 6, 56, 3 * 32 - 12);

    this.drawSharpLabel((mapW - 5) * 32, ey + 48, '🚪 뒷문 (복도로 나가기) ▶', {
      bgColor: '#7f1d1d',
      borderColor: '#fef08a',
      textColor: '#ffffff',
      fontSize: 12,
      paddingX: 10,
      height: 22
    });
  }

  drawStaffOfficeSignage() {
    const C = this.getStaffOfficeLayout().counsel;
    this.ctx.save();
    this.ctx.font = 'bold 12px "Pretendard", "Noto Sans KR", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const counselCenter = ((C.x1 + C.x2) / 2 + 0.5) * 32;
    const counselDoorCenter = ((C.doorX1 + C.doorX2) / 2 + 0.5) * 32;

    const plaques = [
      { text: '📋 소회의실', x: 17.5 * 32, y: 4 * 32 + 12, bg: '#1e3a8a', border: '#fbbf24', color: '#fef08a' },
      { text: '☕ 탕비실', x: 33 * 32, y: 6.5 * 32, bg: '#7c2d12', border: '#fdba74', color: '#ffedd5' },
      { text: '🖨️ 인쇄실', x: 44 * 32, y: 8.4 * 32, bg: '#0f172a', border: '#94a3b8', color: '#f8fafc' },
      { text: '💬 상담실', x: counselCenter, y: 4 * 32 + 12, bg: '#065f46', border: '#6ee7b7', color: '#ecfdf5' }
    ];

    for (const p of plaques) {
      const textWidth = this.ctx.measureText(p.text).width;
      const boxW = textWidth + 16;
      const boxH = 22;

      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      this.ctx.fillRect(p.x - boxW / 2 + 1, p.y - boxH / 2 + 1, boxW, boxH);

      this.ctx.fillStyle = p.bg;
      this.ctx.fillRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);

      this.ctx.strokeStyle = p.border;
      this.ctx.lineWidth = 1.5;
      this.ctx.strokeRect(p.x - boxW / 2, p.y - boxH / 2, boxW, boxH);

      this.ctx.fillStyle = p.color;
      this.ctx.fillText(p.text, p.x, p.y + 0.5);
    }

    this.ctx.restore();
  }


  // ========================================================
  // 🚗 축구장 서쪽: 숭실 체육관 & 주차장 진입 게이트 (A-1 경계 + 3안 유도선 통일)
  // ========================================================
  drawHighResGymGate(px, py) {
    const ctx = this.ctx;
    const TILE = 32;
    const mapH = this.getMapHeight();
    const seamX = 2 * TILE; // exact 2-tile sandy clay buffer before track at tx = 4
    const topY = 2 * TILE + 14; // right beneath top brick wall foundation
    const bottomY = mapH * TILE;
    const gateTop = 46.8 * TILE;
    const gateBottom = 51.6 * TILE;
    const centerY = 49.2 * TILE;

    ctx.save();

    // 1. West Parking Plaza Continuation (tx: 0 .. 2)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, topY, seamX, bottomY - topY);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    for (let ax = 0; ax < seamX; ax += 32) {
      for (let ay = Math.ceil(topY / 32) * 32; ay < bottomY; ay += 32) {
        ctx.fillRect(ax + 8, ay + 6, 1.5, 1.5);
        ctx.fillRect(ax + 20, ay + 18, 1, 1);
      }
    }

    // Matching promenade continuation (ty: 38.5 .. 43.5, clipped cleanly inside tx < 2)
    const walkY = 38.5 * TILE;
    const walkH = 5 * TILE;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, walkY, seamX, walkH);
    ctx.clip();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, walkY, seamX, walkH);
    ctx.fillStyle = '#cbd5e1';
    for (let bx = 0; bx < seamX; bx += 24) {
      for (let by = walkY; by < walkY + walkH; by += 16) {
        ctx.fillRect(bx, by, 22, 14);
      }
    }
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, walkY, seamX, 4);
    ctx.fillRect(0, walkY + walkH - 4, seamX, 4);
    ctx.fillRect(seamX - 4, walkY, 4, walkH);
    ctx.restore();

    // Driving aisle white shoulder lines (ty: 44.5 .. 54.0)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 44.5 * TILE + 4, seamX, 3);
    ctx.fillRect(0, 54.0 * TILE - 6, seamX, 3);

    // Subtle white dashed exit lane guides
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(0, gateTop + 8);
    ctx.lineTo(seamX - 6, gateTop + 8);
    ctx.moveTo(0, gateBottom - 8);
    ctx.lineTo(seamX - 6, gateBottom - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Extended yellow dashed centerline up to west green chevron
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(seamX - 40, centerY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Single green directional chevron pointing WEST (‹)
    const arrowCx = seamX - 22;
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(arrowCx + 9, centerY - 15);
    ctx.lineTo(arrowCx - 8, centerY);
    ctx.lineTo(arrowCx + 9, centerY + 15);
    ctx.stroke();

    // 2. Open Gate Transition Apron (gateTop .. gateBottom)
    const apronH = gateBottom - gateTop;
    ctx.fillStyle = '#475569';
    ctx.fillRect(seamX - 6, gateTop, 24, apronH);
    ctx.fillStyle = '#94a3b8';
    for (let gy = gateTop + 4; gy < gateBottom - 4; gy += 16) {
      ctx.fillRect(seamX - 3, gy, 14, 12);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(seamX + 12, gateTop + 2, 4, apronH - 4);

    // Subtle west-pointing green threshold chevron
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(seamX + 8, centerY - 7);
    ctx.lineTo(seamX + 1, centerY);
    ctx.lineTo(seamX + 8, centerY + 7);
    ctx.stroke();

    // 3. Blocked Fence Segments along tx = 2
    const segments = [[topY, gateTop], [gateBottom, bottomY]];
    for (const [segY0, segY1] of segments) {
      if (segY1 <= segY0) continue;
      const segH = segY1 - segY0;

      const sh = ctx.createLinearGradient(seamX, 0, seamX + 14, 0);
      sh.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
      sh.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(seamX, segY0, 14, segH);

      ctx.fillStyle = '#475569';
      ctx.fillRect(seamX - 5, segY0, 10, segH);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(seamX - 3, segY0, 6, segH);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(seamX - 2, segY0, 4, segH);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(seamX - 1, segY0, 2, segH);

      for (let fy = segY0 + 10; fy <= segY1 - 10; fy += 28) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(seamX - 4, fy - 4, 8, 8);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(seamX - 2.5, fy - 2.5, 5, 5);
      }
    }

    // 4. Two Campus Gate Bollards/Pillars framing top & bottom of open entrance
    for (const by of [gateTop, gateBottom]) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(seamX + 1, by + 5, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(seamX - 7, by - 7, 14, 14, 3);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(seamX - 5, by - 5, 10, 10, 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(seamX - 4, by - 1.5, 8, 3);
    }

    // 5. Clean Unified Label
    this.drawSharpLabel(seamX + 26, gateTop - 16, '⬅️ 체육관 & 주차장', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#22c55e',
      borderWidth: 2,
      textColor: '#86efac',
      fontSize: 11.5,
      paddingX: 12,
      height: 22
    });

    ctx.restore();
  }

  // ========================================================
  // 🏛️ 숭실 7층 종합 체육관 & 지상 주차장 광장 + 언덕 위 숭실고 앞길 확장 렌더러
  // ========================================================
  renderGymPlaza() {
    const mapW = this.getMapWidth();
    const mapH = this.getMapHeight();
    const yOffTiles = WORLD_DATA.GYM_PLAZA_Y_OFFSET || 14;
    const yOffPx = yOffTiles * 32;
    const lowerW = 56;
    const lowerH = Math.max(36, mapH - yOffTiles);

    // 1. Dark Aggregate Asphalt Pavement Base (전체 베이스)
    this.ctx.fillStyle = '#1e293b';
    this.ctx.fillRect(0, 0, mapW * 32, mapH * 32);

    // Micro asphalt speckle texture (뷰포트 컬링 · 2타일 격자 유지)
    const gpMinTx = Math.max(0, Math.floor(this.camera.x / 32) - 2);
    const gpMaxTx = Math.min(mapW, Math.ceil((this.camera.x + this.width) / 32) + 2);
    const gpMinTy = Math.max(0, Math.floor(this.camera.y / 32) - 2);
    const gpMaxTy = Math.min(mapH, Math.ceil((this.camera.y + this.height) / 32) + 2);
    const axStart = Math.floor(gpMinTx / 2) * 2;
    const ayStart = Math.floor(gpMinTy / 2) * 2;
    this.ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    for (let ax = axStart; ax < gpMaxTx; ax += 2) {
      for (let ay = ayStart; ay < gpMaxTy; ay += 2) {
        this.ctx.fillRect(ax * 32 + 8, ay * 32 + 6, 1.5, 1.5);
        this.ctx.fillRect(ax * 32 + 20, ay * 32 + 18, 1, 1);
      }
    }

    // 2. East Lower Bird's-Eye Playground Vista (tx: 56..76, ty: 14..50, 남쪽 난간 아래로만 조망!)
    this.drawHilltopEastPlaygroundVista(mapW, mapH, yOffTiles);

    // 3. Lower Playable Gym & Parking Plaza (tx: 8.5..56, ty: 14..50)
    //    Translate by yOffPx and offset deferred world labels identically so every existing asset aligns pixel-perfectly!
    this.ctx.save();
    this.ctx.translate(0, yOffPx);
    this._deferredLabelOffsetY = yOffPx;

    // 3-A. North Area of Lower Plaza (tx: 9..55, local ty: 0..11): 7-Story Gymnasium Building Facade
    this.drawHighResGymBuildingFacade(lowerW);

    // 3-B. Upper-Middle Area (local ty: 12..19): [교직원 주차 구역] 6구역
    this.drawSixParkingBays();

    // 3-C. Far Right (tx: 52..54.6, local ty: 13..19): 🚌 숭실 25인승 노란색 스쿨버스
    this.drawVerticalSchoolBus(52 * 32, 13 * 32);

    // 3-D. Middle Promenade (local ty: 20..25): 보도블록 보행로
    this.drawPromenadeAndLandscaping(lowerW);

    // 3-E. Bottom Driving Aisles (local ty: 26..35): 아스팔트 주행 차로
    this.drawDrivingAisles(lowerW, lowerH);

    // 3-F. East Exit Gate to Soccer Field (tx: 51..56, local ty: 28..33) — Minimal dashed guides + single green chevron
    const exitX = 51 * 32;
    const exitY = 28 * 32;
    const exitEndX = lowerW * 32 - 6;
    const exitBottomY = 32.8 * 32;
    const arrowY = 31 * 32; // Aligns seamlessly with yellow dashed road centerline (26 + 10*0.5 = 31)

    this.ctx.save();
    // Subtle white dashed guide rails framing the exit lane
    this.ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([10, 8]);
    this.ctx.beginPath();
    this.ctx.moveTo(exitX, exitY + 8);
    this.ctx.lineTo(exitEndX, exitY + 8);
    this.ctx.moveTo(exitX, exitBottomY - 8);
    this.ctx.lineTo(exitEndX, exitBottomY - 8);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    // Single green directional chevron guiding into playground (no white chevrons)
    const arrowCx = 54.6 * 32;
    this.ctx.strokeStyle = '#4ade80';
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
    this.ctx.beginPath();
    this.ctx.moveTo(arrowCx - 9, arrowY - 15);
    this.ctx.lineTo(arrowCx + 8, arrowY);
    this.ctx.lineTo(arrowCx - 9, arrowY + 15);
    this.ctx.stroke();
    this.ctx.restore();
    this.drawSharpLabel(exitX + 64, exitY - 14, '운동장 ➡️', {
      bgColor: 'rgba(15, 23, 42, 0.95)',
      borderColor: '#22c55e',
      borderWidth: 2,
      textColor: '#86efac',
      fontSize: 11.5,
      paddingX: 12,
      height: 22
    });

    this._deferredLabelOffsetY = 0;
    this.ctx.restore();

    // 3-G. Option A-1 Clean Boundary Fence & Open Playground Gate Pillars along tx = 56 (drawn above plaza & below hilltop wall/NPCs)
    if (typeof this.drawGymPlazaPlaygroundBoundary === 'function') {
      this.drawGymPlazaPlaygroundBoundary(mapH, yOffTiles);
    }

    // 4. Lower Plaza NPCs & Quest Items (world coordinates)
    const gymData = WORLD_DATA.playground_gym;
    if (gymData && gymData.peTeacher) {
      this.drawHighResPETeacher(gymData.peTeacher.x * 32, gymData.peTeacher.y * 32);
    }
    if (gymData && gymData.guardTeacher) {
      this.drawHighResGuardTeacher(gymData.guardTeacher.x * 32, gymData.guardTeacher.y * 32);
    }
    if (gymData && gymData.lostGymBall && (!window.MainApp || typeof window.MainApp.isQuestGymBallCollected !== 'function' || !window.MainApp.isQuestGymBallCollected())) {
      this.drawLostGymBall(gymData.lostGymBall.x * 32, gymData.lostGymBall.y * 32);
    }

    // 5. West Edge (tx: 0..8.5, ty: 9.4..50): 언덕길 (Free unbroken uphill road up into Hilltop!)
    this.drawHighResHillsideRoad(mapH, yOffTiles);

    // 6. Upper Hilltop Campus Expansion (tx: 0..76, ty: 0..14 — Approved v15, ZERO callouts & ZERO hilltop floating labels!)
    this.renderHilltopExtension(mapW, mapH, yOffTiles);

    // 7. Hilltop Uphill Crest Developer Note #5 (legacy devNote4 key)
    if (gymData && gymData.devNote4) {
      this.drawHighResDevNote(gymData.devNote4.x * 32, gymData.devNote4.y * 32, gymData.devNote4.name || '📜 떨어진 개발자노트 (제6편)');
    }
    if (gymData && gymData.leaderboardBoard) {
      this.drawHighResLeaderboard(gymData.leaderboardBoard);
    }
  }

  // Hilltop expansion renderer methods are modularized in public/js/hilltop_renderer.js

  // ========================================================
  // [언덕길 & 정문 차단기] 서쪽 급경사 언덕길 & 옹벽 (tx: 0..8.5, ty: 9.4..50)
  // ========================================================
  drawHighResHillsideRoad(mapH, yOffTiles = 14) {
    const ctx = this.ctx;
    ctx.save();

    const TILE = 32;
    const roadW = 8.5 * TILE;
    const roadTopY = 9.4 * TILE;
    const roadH = mapH * TILE;
    const wallStartY = 13.32 * TILE;
    const yellowStartY = 12.6 * TILE;
    const shoulderStartY = yOffTiles * TILE;
    const eastCurbStartY = 11.4 * TILE;

    // 1. Asphalt Road Surface with uphill gradient shading (ty 9.4..50 seamlessly meeting hilltop!)
    const grad = ctx.createLinearGradient(0, roadH, 0, roadTopY);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(0.85, '#334155');
    grad.addColorStop(1, '#334155');
    ctx.fillStyle = grad;
    ctx.fillRect(0, roadTopY, roadW, roadH - roadTopY);

    // 2. Concrete Retaining Wall along West edge starting cleanly below -45° SW 3층 ramp (ty 13.32..50)
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, wallStartY, 20, roadH - wallStartY);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(18, wallStartY, 2, roadH - wallStartY);
    ctx.fillStyle = '#1e293b';
    for (let y = Math.ceil(wallStartY / 48) * 48; y < roadH; y += 48) {
      ctx.fillRect(0, y, 20, 2);
    }

    // 3. Double Solid Yellow Center Dividing Line (starts cleanly below the SW 3층 corner)
    ctx.fillStyle = '#eab308';
    ctx.fillRect(roadW / 2 - 4, yellowStartY, 3, roadH - yellowStartY);
    ctx.fillRect(roadW / 2 + 1, yellowStartY, 3, roadH - yellowStartY);

    // 4. White Road Shoulder lines (along main hillside below ty 14)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, shoulderStartY, 3, roadH - shoulderStartY);
    ctx.fillRect(roadW - 16, shoulderStartY, 3, roadH - shoulderStartY);

    // 5. Clean Uphill Road Chevron Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    for (let y = shoulderStartY + 64; y < roadH - 180; y += 220) {
      ctx.beginPath();
      ctx.moveTo(roadW * 0.3, y + 10);
      ctx.lineTo(roadW * 0.3, y);
      ctx.lineTo(roadW * 0.3 - 8, y + 8);
      ctx.moveTo(roadW * 0.3, y);
      ctx.lineTo(roadW * 0.3 + 8, y + 8);
      ctx.stroke();
    }

    // 6. East Guardrail & Curb separating Hillside from Lower Gym/Parking Plaza (starts cleanly at cliff ty 11.4)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(roadW - 10, eastCurbStartY, 10, roadH - eastCurbStartY);
    for (let y = eastCurbStartY; y < roadH; y += 32) {
      ctx.fillStyle = '#eab308';
      ctx.fillRect(roadW - 10, y, 10, 16);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(roadW - 10, y + 16, 10, 16);
    }

    // Steel guardrail posts
    ctx.fillStyle = '#cbd5e1';
    for (let y = eastCurbStartY + 16; y < roadH - 140; y += 48) {
      ctx.fillRect(roadW - 6, y, 4, 18);
    }

    // 7. 🏛️ 숭실 정문 & 교직원 차량 차단기 (언덕길 시작부분: 차단이자 정문)
    const gateY = roadH - 96;
    const bx = roadW - 14;

    // Small Security Booth on the Island Curb
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx - 6, gateY - 32, 22, 54);
    ctx.fillStyle = '#991b1b'; // canopy roof
    ctx.fillRect(bx - 9, gateY - 36, 28, 6);
    // Security booth window
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.fillRect(bx - 3, gateY - 24, 16, 16);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 3, gateY - 24, 16, 16);

    // Boom barrier housing (yellow steel post)
    ctx.fillStyle = '#eab308';
    ctx.fillRect(bx - 14, gateY + 6, 12, 32);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bx - 12, gateY + 10, 8, 6);

    // Flashing Red LED Beacon on top
    const now = Date.now();
    const flashAlpha = 0.5 + Math.sin(now / 150) * 0.45;
    ctx.fillStyle = 'rgba(239, 68, 68, ' + flashAlpha + ')';
    ctx.beginPath();
    ctx.arc(bx - 8, gateY + 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal barrier arm extending across the uphill road
    const armW = roadW - 46;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 14 - armW, gateY + 18, armW, 5);
    // Red diagonal hazard stripes on arm
    ctx.fillStyle = '#dc2626';
    for (let rx = bx - 14 - armW + 6; rx < bx - 14; rx += 16) {
      ctx.fillRect(rx, gateY + 18, 8, 5);
    }

    // Main Gate Illuminated Signboard Badge
    this.drawSharpLabel(roadW * 0.5, gateY - 50, '🏛️ [숭실중학교 정문]', {
      bgColor: 'rgba(15, 23, 42, 0.98)',
      borderColor: '#f59e0b',
      borderWidth: 2,
      textColor: '#fef08a',
      fontSize: 10.5,
      paddingX: 12,
      height: 22
    });

    ctx.restore();
  }

  // ========================================================
  // 7층 높이 웅장한 체육관 파사드 연출 (tx: 9..55, ty: 0..11)
  // ========================================================
  drawHighResGymBuildingFacade(mapW) {
    const ctx = this.ctx;
    ctx.save();

    const startX = 8.5 * 32;
    const facadeW = mapW * 32 - startX;

    // 1. Towering Skyward Perspective Upper Layer (ty: 0..3)
    const gradSky = ctx.createLinearGradient(0, 0, 0, 3 * 32);
    gradSky.addColorStop(0, '#020617');
    gradSky.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradSky;
    ctx.fillRect(startX, 0, facadeW, 3 * 32);

    // Towering Vertical Architectural Louvers (7층으로 뻗어 올라가는 원근 투영)
    ctx.fillStyle = '#1e293b';
    for (let lx = startX + 16; lx < mapW * 32; lx += 32) {
      ctx.fillRect(lx, 0, 6, 3 * 32);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.fillRect(lx + 6, 0, 2, 3 * 32);
      ctx.fillStyle = '#1e293b';
    }

    // Upper Parapet Embossed Architectural Title
    ctx.font = '900 13px "Pretendard", sans-serif';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.textAlign = 'center';
    ctx.fillText('SOONGSIL MULTI-PURPOSE GYMNASIUM · SINCE 1897', startX + facadeW / 2, 1.4 * 32);

    // 2. 2nd Floor High Glass Curtain Wall (ty: 3..7)
    const floor2Y = 3 * 32;
    const floor2H = 4 * 32;

    // Dark Tinted Glass Backing
    const glassGrad = ctx.createLinearGradient(0, floor2Y, 0, floor2Y + floor2H);
    glassGrad.addColorStop(0, '#0f172a');
    glassGrad.addColorStop(0.5, '#1e3a5f');
    glassGrad.addColorStop(1, '#0f2744');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(startX, floor2Y, facadeW, floor2H);

    // Diagonal Glass Specular Sheen Reflections
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    for (let gx = startX; gx < mapW * 32; gx += 96) {
      ctx.beginPath();
      ctx.moveTo(gx, floor2Y + floor2H);
      ctx.lineTo(gx + 36, floor2Y);
      ctx.lineTo(gx + 64, floor2Y);
      ctx.lineTo(gx + 28, floor2Y + floor2H);
      ctx.closePath();
      ctx.fill();
    }

    // Heavy Aluminum Mullion Grids
    ctx.fillStyle = '#334155';
    for (let mx = startX; mx < mapW * 32; mx += 48) {
      ctx.fillRect(mx, floor2Y, 4, floor2H);
    }
    ctx.fillRect(startX, floor2Y + floor2H / 2, facadeW, 4);

    // Interior Silhouettes: High Ceiling Trusses & Basketball Hoops
    ctx.fillStyle = 'rgba(254, 240, 138, 0.15)';
    for (let hx of [16 * 32, 28 * 32, 40 * 32, 50 * 32]) {
      // Warm stadium halogen floodlight glow
      ctx.beginPath();
      ctx.arc(hx, floor2Y + 24, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Basketball hoop & net silhouettes
    for (let bx of [20 * 32, 44 * 32]) {
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx - 12, floor2Y + 40, 24, 16);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(bx - 8, floor2Y + 56, 16, 2);
    }

    // 3. 1st Floor Architectural Granite Building Wall & Windows (ty: 7..11, y: 224..352)
    const floor1Y = 7 * 32;
    const floor1H = 4 * 32;

    // 3-A. Architectural Granite Stone Wall Cladding (#475569)
    ctx.fillStyle = '#475569';
    ctx.fillRect(startX, floor1Y, facadeW, floor1H);

    // Ashlar Granite Masonry Joint Seams (가로 및 세로 석재 메지 라인)
    ctx.fillStyle = '#334155';
    for (let my = floor1Y + 32; my < floor1Y + floor1H; my += 32) {
      ctx.fillRect(startX, my, facadeW, 1.5);
    }
    for (let mx = startX + 32; mx < startX + facadeW; mx += 64) {
      ctx.fillRect(mx, floor1Y, 1.5, floor1H);
    }

    // Top Architectural Cornice & Spandrel Frieze
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(startX, floor1Y, facadeW, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(startX, floor1Y + 2, facadeW, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(startX, floor1Y + 6, facadeW, 2);

    // 3-B. 1st Floor Panoramic Ground View Windows (1층 대형 로비 전망창: 건물이 확실히 보이도록 배치)
    // Left & Center window banks between startX and the entrance portico
    const winLeft = startX + 24;
    const winRight = 41.5 * 32 - 16;
    const winY = floor1Y + 20;
    const winH = floor1H - 34; // 94px high
    const winW = winRight - winLeft;

    if (winW > 100) {
      // Dark window frame casing
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(winLeft - 4, winY - 4, winW + 8, winH + 8);

      // Deep cyan/navy tinted glass with warm indoor lobby lighting
      const winGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
      winGrad.addColorStop(0, '#0f2744');
      winGrad.addColorStop(0.5, '#1e3a5f');
      winGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = winGrad;
      ctx.fillRect(winLeft, winY, winW, winH);

      // Warm interior lobby glow radiating from inside
      ctx.fillStyle = 'rgba(254, 240, 138, 0.18)';
      ctx.fillRect(winLeft, winY, winW, winH);

      // Diagonal specular glass sheen reflections
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let gx = winLeft; gx < winRight; gx += 80) {
        ctx.beginPath();
        ctx.moveTo(gx, winY + winH);
        ctx.lineTo(gx + 24, winY);
        ctx.lineTo(gx + 44, winY);
        ctx.lineTo(gx + 20, winY + winH);
        ctx.closePath();
        ctx.fill();
      }

      // Aluminum window mullions
      ctx.fillStyle = '#334155';
      for (let mx = winLeft + 48; mx < winRight; mx += 48) {
        ctx.fillRect(mx, winY, 3, winH);
      }
      ctx.fillRect(winLeft, winY + winH * 0.45, winW, 3); // horizontal transom

      // Indoor Silhouettes: Lobby plants, reception lights, gym equipment
      ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
      for (let hx = winLeft + 48; hx < winRight; hx += 96) {
        ctx.beginPath();
        ctx.arc(hx, winY + 16, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Heavy granite windowsill
      ctx.fillStyle = '#64748b';
      ctx.fillRect(winLeft - 6, winY + winH, winW + 12, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(winLeft - 6, winY + winH + 3, winW + 12, 2);
    }

    // 3-C. Architectural LED Up/Down Wall Sconces along piers
    for (let lx of [startX + 18, 20 * 32, 32 * 32, 40 * 32]) {
      // Light cones
      const sconceY = floor1Y + 36;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
      ctx.beginPath();
      ctx.moveTo(lx, sconceY);
      ctx.lineTo(lx - 16, floor1Y + 6);
      ctx.lineTo(lx + 16, floor1Y + 6);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(lx, sconceY);
      ctx.lineTo(lx - 20, floor1Y + floor1H - 8);
      ctx.lineTo(lx + 20, floor1Y + floor1H - 8);
      ctx.closePath();
      ctx.fill();

      // Sconce fixture
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(lx - 3, sconceY - 6, 6, 12);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx - 2, sconceY - 1, 4, 2);
    }

    // 3-D. Heavy Foundation Plinth Baseboard (건물 바닥 석재 기단)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(startX, floor1Y + floor1H - 8, facadeW, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(startX, floor1Y + floor1H - 8, facadeW, 2);

    // 3-E. Deep Ambient Drop Shadow cast onto the asphalt ground (건물 외벽이 수직으로 서 있음을 명확히 보여주는 그림자)
    const shadowGrad = ctx.createLinearGradient(0, floor1Y + floor1H, 0, floor1Y + floor1H + 16);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(startX, floor1Y + floor1H, facadeW, 16);

    // 4. Polished Approach Plaza leading from promenade to Entrance (tx: 41..51, ty: 12..19)
    const entryPlazaX = 41.5 * 32;
    const entryPlazaW = 10 * 32;
    const entryPlazaY = 12 * 32;
    const entryPlazaH = 8 * 32;

    // Elegant Light Granite Pavers entryway
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(entryPlazaX, entryPlazaY, entryPlazaW, entryPlazaH);
    ctx.fillStyle = '#94a3b8';
    for (let px = entryPlazaX; px < entryPlazaX + entryPlazaW; px += 24) {
      for (let py = entryPlazaY; py < entryPlazaY + entryPlazaH; py += 16) {
        ctx.fillRect(px, py, 22, 14);
      }
    }
    // Subtle walkway border curbs
    ctx.fillStyle = '#64748b';
    ctx.fillRect(entryPlazaX - 2, entryPlazaY, 2, entryPlazaH);
    ctx.fillRect(entryPlazaX + entryPlazaW, entryPlazaY, 2, entryPlazaH);

    // 5. Grand Entrance Portico located between EV Charger & School Bus (centerX = 46.5 * 32)
    const centerX = 46.5 * 32;
    const pX = 42.5 * 32;
    const pW = 8 * 32;
    const pY = 8 * 32;

    // Polished Light Marble Steps (3 tiers)
    for (let s = 0; s < 3; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#cbd5e1' : '#94a3b8';
      ctx.fillRect(pX - s * 6, pY + s * 10, pW + s * 12, 10);
    }

    // Four Massive Grand Cylindrical Granite Columns (flanking the entrance at tx: 42.5, 44, 49, 50.5)
    for (const cx of [42.5, 44.2, 48.8, 50.5]) {
      const colX = cx * 32;
      const colY = floor1Y + 6;
      const colH = floor1H - 6;

      // 3D Cylindrical gradient
      const colGrad = ctx.createLinearGradient(colX - 8, 0, colX + 16, 0);
      colGrad.addColorStop(0, '#64748b');
      colGrad.addColorStop(0.35, '#f8fafc');
      colGrad.addColorStop(0.7, '#cbd5e1');
      colGrad.addColorStop(1, '#475569');
      ctx.fillStyle = colGrad;
      ctx.fillRect(colX - 8, colY, 20, colH);

      // Capital & Plinth
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(colX - 10, colY, 24, 6);
      ctx.fillRect(colX - 10, colY + colH - 6, 24, 6);
    }

    // Grand Automatic Sliding Glass Doors (tx: 45..48, ty: 9..11)
    const dW = 3.2 * 32;
    const dH = 2 * 32;
    const dX = centerX - dW / 2;
    const dY = 9 * 32;

    // Dark Lobby Interior Glow
    ctx.fillStyle = '#020617';
    ctx.fillRect(dX, dY, dW, dH);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    ctx.fillRect(dX, dY, dW, dH);

    // Cyan Tinted Glass Doors
    ctx.fillStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.fillRect(dX + 4, dY + 4, dW / 2 - 6, dH - 4);
    ctx.fillRect(dX + dW / 2 + 2, dY + 4, dW / 2 - 6, dH - 4);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(dX + 4, dY + 4, dW / 2 - 6, dH - 4);
    ctx.strokeRect(dX + dW / 2 + 2, dY + 4, dW / 2 - 6, dH - 4);

    // 체육관 열쇠 / Lv.12 / 체육부 심부름 미완료 시 잠금 철창 & 자물쇠 표시
    const pd = window.MainApp && window.MainApp.playerData;
    const hasGymKey = !!(window.MainApp && typeof window.MainApp.hasItem === 'function' && window.MainApp.hasItem('item_gym_key'));
    const isErrandDone = !!(pd && pd.quests && pd.quests.quest_pe_errand && pd.quests.quest_pe_errand.status === 'done');
    const isGymUnlocked = !!(pd && (
      pd.isTeacher ||
      ((Number(pd.level) || 1) >= 12 && (hasGymKey || isErrandDone))
    ));
    if (!isGymUnlocked) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fillRect(dX + 4, dY + 4, dW - 8, dH - 4);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      for (let bx = dX + 14; bx < dX + dW - 10; bx += 14) {
        ctx.beginPath();
        ctx.moveTo(bx, dY + 4);
        ctx.lineTo(bx, dY + dH);
        ctx.stroke();
      }
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒', dX + dW / 2, dY + dH / 2 + 7);
    }

    // Automatic Sensor Bar & LED (잠금 시 빨강, 개방 시 초록)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dX + dW / 2 - 12, dY - 4, 24, 4);
    ctx.fillStyle = isGymUnlocked ? '#22c55e' : '#ef4444';
    ctx.fillRect(dX + dW / 2 - 3, dY - 3, 6, 2);

    // 6. Monumental Embossed Golden Signboard above Entrance (Centered at 46.5 * 32)
    this.drawSharpLabel(centerX, 7.6 * 32, '🏛️ 숭실 체육관 · SOONGSIL GYMNASIUM', {
      bgColor: 'rgba(15, 23, 42, 0.98)',
      borderColor: '#fbbf24',
      borderWidth: 2.5,
      textColor: '#fef08a',
      fontSize: 13,
      paddingX: 16,
      height: 28
    });

    // (하단 설명 배지 및 스포츠헤리티지관·트로피관 삭제 완료 - 정돈된 화강암 파사드)

    ctx.restore();
  }

  // Trophy Showcase Display Window
  drawTrophyDisplayWindow(x, y, label) {
    const ctx = this.ctx;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 32, y, 64, 42);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
    ctx.fillRect(x - 30, y + 2, 60, 38);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 32, y, 64, 42);

    this.drawSharpLabel(x, y - 10, label, {
      bgColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: '#f59e0b',
      borderWidth: 1,
      textColor: '#fef08a',
      fontSize: 9.5,
      paddingX: 6,
      height: 16
    });
  }

  // ========================================================
  // [교직원 주차 구역] 총 6구역 주차 공간 & 차량들 (ty: 12..19)
  // ========================================================
  drawSixParkingBays() {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;

    const bayY = 12 * 32;
    const bayH = 7 * 32;

    // 6 Parking Bays: tx: 11.5, 16.5, 21.5, 26.5, 31.5, 36.5
    const bayXs = [11.5, 16.5, 21.5, 26.5, 31.5, 36.5];
    const bayLabels = [
      '[교직원 전용] 1',
      '[교직원 전용] 2',
      '[교직원 전용] 3',
      '[교직원 전용] 4',
      '[교직원 전용] 5',
      '⚡ EV ONLY 6'
    ];

    for (let i = 0; i < bayXs.length; i++) {
      const bx = bayXs[i] * 32;
      const bw = 4.2 * 32;

      // Stall white outline
      ctx.strokeRect(bx, bayY, bw, bayH);

      // Yellow wheel stoppers (카스토퍼)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bx + 12, bayY + 12, bw - 24, 6);
      ctx.fillStyle = '#0f172a';
      for (let sx = bx + 16; sx < bx + bw - 16; sx += 14) {
        ctx.fillRect(sx, bayY + 12, 6, 6);
      }

      // Asphalt Stencil Label
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '700 9.5px "Pretendard", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(bayLabels[i], bx + bw / 2, bayY + bayH - 10);
    }

    // 1. Bay 1: 🚘 교장선생님 럭셔리 블랙 세단
    this.drawHighResParkedCar(11.8 * 32, 13.5 * 32, '#0f172a', 'sedan');

    // 2. Bay 2: 🚙 체육부장 메탈릭 네이비 SUV
    this.drawHighResParkedCar(16.8 * 32, 13.5 * 32, '#1e3a5f', 'suv');

    // 3. Bay 3: 🤍 교무부장 펄 화이트 세단
    this.drawHighResParkedCar(21.8 * 32, 13.5 * 32, '#f8fafc', 'sedan');

    // 4. Bay 4: 🩶 진로진학부장 모던 실버 세단
    this.drawHighResParkedCar(26.8 * 32, 13.5 * 32, '#94a3b8', 'sedan');

    // 5. Bay 5: 🍷 음악선생님 크림슨 레드 해치백
    this.drawHighResParkedCar(31.8 * 32, 13.5 * 32, '#991b1b', 'sedan');

    // 6. Bay 6: ⚡ EV 급속 충전 스테이션 & 🩵 블루 전기차
    this.drawHighResEVCharger(36.8 * 32, 13 * 32);

    ctx.restore();
  }

  // ========================================================
  // 🚌 숭실 25인승 노란색 스쿨버스 |(세로 배치) (tx: 44..48, ty: 13..19)
  // ========================================================
  drawVerticalSchoolBus(x, y) {
    const ctx = this.ctx;
    ctx.save();

    const w = 2.6 * 32; // 83px width
    const h = 5.5 * 32; // 176px length

    // Bus Ground Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2 + 4, w / 2 + 8, h / 2 + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy Rubber Tires protruding on sides (Front and Rear Axles)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 5, y + 24, 7, 24); // Front Left
    ctx.fillRect(x + w - 2, y + 24, 7, 24); // Front Right
    ctx.fillRect(x - 5, y + h - 48, 7, 26); // Rear Left
    ctx.fillRect(x + w - 2, y + h - 48, 7, 26); // Rear Right

    // School Bus Yellow Body (#f59e0b / #eab308)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Black Rubber Bumpers (Top and Bottom)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + 4, y, w - 8, 8); // Top bumper
    ctx.fillRect(x + 4, y + h - 8, w - 8, 8); // Bottom bumper

    // Front Windshield (Bottom facing)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(x + 6, y + h - 34, w - 12, 22, 6);
    ctx.fill();

    // Windshield reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h - 14);
    ctx.lineTo(x + 22, y + h - 32);
    ctx.lineTo(x + 30, y + h - 32);
    ctx.lineTo(x + 16, y + h - 14);
    ctx.closePath();
    ctx.fill();

    // Headlights (Bottom corners)
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x + 12, y + h - 4, 4, 0, Math.PI * 2);
    ctx.arc(x + w - 12, y + h - 4, 4, 0, Math.PI * 2);
    ctx.fill();

    // Turn indicator amber lights
    ctx.fillStyle = '#f97316';
    ctx.fillRect(x + 4, y + h - 6, 4, 3);
    ctx.fillRect(x + w - 8, y + h - 6, 4, 3);

    // Rear Window (Top facing)
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 10, w - 16, 12, 4);
    ctx.fill();

    // Side Passenger Windows (along left & right)
    ctx.fillStyle = '#1e293b';
    for (let wy = y + 30; wy < y + h - 42; wy += 20) {
      ctx.fillRect(x + 4, wy, 8, 14);
      ctx.fillRect(x + w - 12, wy, 8, 14);
    }

    // Roof Center Air Conditioner Unit & Emergency Hatch
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - 12, y + 42, 24, 28, 4);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x + w / 2 - 9, y + 48, 18, 3);
    ctx.fillRect(x + w / 2 - 9, y + 56, 18, 3);

    // Emergency Roof Hatch (EXIT)
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(x + w / 2 - 13, y + 78, 26, 17, 3);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 8.5px "Pretendard", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', x + w / 2, y + 90);

    // Yellow Roof Beacon Lights (4 corners - separate paths to prevent diagonal polygon overlap)
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.arc(x + 8, y + 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 8, y + 6, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 8, y + h - 8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 8, y + h - 8, 3, 0, Math.PI * 2); ctx.fill();

    this.drawSharpLabel(x + w / 2, y - 10, '🚌 숭실 축구부 버스', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#f59e0b',
      borderWidth: 1.5,
      textColor: '#fef08a',
      fontSize: 10,
      paddingX: 8,
      height: 18
    });

    // Bus Horn Sound Wave Animation (이스터에그 발동 시 빵! 빵~!)
    if (this.busHornEffectUntil && Date.now() < this.busHornEffectUntil) {
      const pulseTime = Math.max(0, (this.busHornEffectUntil - Date.now()) / 1400);
      const ringRadius = 24 + (1 - pulseTime) * 48;
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulseTime * 0.9})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h - 14, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(245, 158, 11, ${pulseTime * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h - 14, ringRadius + 18, 0, Math.PI * 2);
      ctx.stroke();

      this.drawSharpLabel(x + w / 2, y + h / 2, '📢 빵! 빵~~!! (HONK!)', {
        bgColor: 'rgba(234, 88, 12, 0.95)',
        borderColor: '#fde047',
        borderWidth: 2,
        textColor: '#ffffff',
        fontSize: 12,
        paddingX: 12,
        height: 24
      });
    }

    ctx.restore();
  }

  // 🚘 Parked Sedans / SUVs
  drawHighResParkedCar(x, y, color, model = 'sedan') {
    const ctx = this.ctx;
    ctx.save();
    const w = 3.6 * 32;
    const h = 4.8 * 32;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 + 4, h / 2 + 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Car Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x + 6, y + 10, w - 12, h - 20, 10);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Windshield & Rear glass
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(x + 12, y + 24, w - 24, 18, 4); // Rear glass
    ctx.roundRect(x + 12, y + h - 46, w - 24, 20, 4); // Windshield
    ctx.fill();

    // Sunroof or roof panel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(x + 16, y + 50, w - 32, 34);

    // Headlights
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 10, y + h - 14, 8, 4);
    ctx.fillRect(x + w - 18, y + h - 14, 8, 4);

    // Tail lights
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x + 10, y + 10, 8, 4);
    ctx.fillRect(x + w - 18, y + 10, 8, 4);

    // Wheels on sides
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x + 2, y + 24, 5, 18);
    ctx.fillRect(x + w - 7, y + 24, 5, 18);
    ctx.fillRect(x + 2, y + h - 44, 5, 18);
    ctx.fillRect(x + w - 7, y + h - 44, 5, 18);

    const tag = model === 'suv' ? '🚙 교직원 SUV' : (color === '#f8fafc' ? '🤍 교직원 세단' : (color === '#991b1b' ? '🍷 음악선생님 해치백' : (color === '#2563eb' ? '⚡ 친환경 전기차 (충전 중)' : '🚘 교직원 럭셔리 세단')));
    this.drawSharpLabel(x + w / 2, y - 8, tag, {
      bgColor: 'rgba(15, 23, 42, 0.88)',
      borderColor: '#94a3b8',
      borderWidth: 1,
      textColor: '#f8fafc',
      fontSize: 9.5,
      paddingX: 6,
      height: 18
    });

    ctx.restore();
  }

  // ⚡ EV Fast Charger & Charging Car
  drawHighResEVCharger(x, y) {
    const ctx = this.ctx;
    ctx.save();

    // Vivid Green Epoxy EV Bay Base
    ctx.fillStyle = 'rgba(5, 150, 105, 0.22)';
    ctx.fillRect(x - 4, y, 4 * 32, 6 * 32);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 4, y, 4 * 32, 6 * 32);

    // EV Charger Pedestal (기둥)
    const px = x + 8;
    const py = y + 8;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(px, py, 16, 36);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(px + 2, py + 2, 12, 8); // screen
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(px + 3, py + 14, 10, 3); // LED light

    // Parked Blue Electric Car
    this.drawHighResParkedCar(x + 6, y + 42, '#2563eb', 'sedan');

    // Charging Cable
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px + 12, py + 24);
    ctx.bezierCurveTo(px + 24, py + 40, px + 28, py + 50, x + 34, y + 60);
    ctx.stroke();

    this.drawSharpLabel(x + 2 * 32, y - 10, '⚡ 100kW DC 전기차 급속 충전소', {
      bgColor: 'rgba(6, 78, 59, 0.95)',
      borderColor: '#34d399',
      borderWidth: 1.5,
      textColor: '#a7f3d0',
      fontSize: 9.5,
      paddingX: 8,
      height: 18
    });

    // Electric Zap Shockwave & Sparks Animation (이스터에그 발동 시 찌릿찌릿 감전!)
    if (this.electricZapEffectUntil && Date.now() < this.electricZapEffectUntil) {
      const zapTime = Math.max(0, (this.electricZapEffectUntil - Date.now()) / 1400);
      const zapR = 20 + (1 - zapTime) * 45;
      ctx.strokeStyle = `rgba(56, 189, 248, ${zapTime * 0.9})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px + 12, py + 24, zapR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = '700 15px sans-serif';
      ctx.textAlign = 'center';
      const offsets = [[-20, -16], [22, -10], [-16, 26], [20, 24]];
      for (const [ox, oy] of offsets) {
        ctx.fillText('⚡', px + 12 + ox, py + 24 + oy);
      }

      this.drawSharpLabel(px + 12, py - 26, '⚡ 찌릿찌릿!! (초강력 정전기 감전!)', {
        bgColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#38bdf8',
        borderWidth: 2,
        textColor: '#7dd3fc',
        fontSize: 11.5,
        paddingX: 12,
        height: 22
      });
    }

    ctx.restore();
  }

  // ========================================================
  // [보행로 & 조경] 보도블록 보행로, 보라색 화단, 황동 가로등, 볼라드, 소나무 (ty: 20..25)
  // ========================================================
  drawPromenadeAndLandscaping(mapW) {
    const ctx = this.ctx;
    ctx.save();

    const startX = 8.5 * 32;
    const walkY = 20 * 32;
    const walkW = mapW * 32 - startX;
    const walkH = 5 * 32;

    // 1. Interlocking Concrete Paver Base (보도블록 바닥) - clipped to tx < mapW (56)
    ctx.save();
    ctx.beginPath();
    ctx.rect(startX, walkY, walkW, walkH);
    ctx.clip();

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(startX, walkY, walkW, walkH);

    // Distinct paver block pattern
    ctx.fillStyle = '#cbd5e1';
    for (let px = startX; px < mapW * 32; px += 24) {
      for (let py = walkY; py < walkY + walkH; py += 16) {
        ctx.fillRect(px, py, 22, 14);
      }
    }

    // Granite Curbs (Top, Bottom, and crisp East end-cap)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(startX, walkY, walkW, 4);
    ctx.fillRect(startX, walkY + walkH - 4, walkW, 4);
    ctx.fillRect(startX + walkW - 4, walkY, 4, walkH);
    ctx.restore();

    // 2. 보라색 화단 (Purple Flower Beds)
    for (let tx of [13, 25, 37]) {
      this.drawPurpleFlowerBed(tx * 32, walkY + 1.2 * 32);
    }

    // 3. 황동 가로등 (Brass Street Lamps)
    for (let tx of [19, 31, 43]) {
      this.drawBrassStreetLamp(tx * 32, walkY + 1.5 * 32);
    }

    // 4. 소나무 가로수 🌲 (Pine Trees on the right promenade)
    for (let tx of [47, 52]) {
      this.drawPineTree(tx * 32, walkY + 2.2 * 32);
    }

    // 5. Stainless Steel & Red Reflective Safety Bollards along bottom curb
    for (let bx = startX + 24; bx < mapW * 32 - 160; bx += 40) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx, walkY + walkH - 12, 6, 10);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx, walkY + walkH - 9, 6, 2); // reflective stripe
    }

    ctx.restore();
  }

  // 🌸 보라색 화단 (Purple Flower Bed)
  drawPurpleFlowerBed(x, y) {
    const ctx = this.ctx;
    const w = 2.4 * 32;
    const h = 1.3 * 32;

    // Granite curbing frame
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 6);
    ctx.fill();

    // Dark fertile garden soil
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 4);
    ctx.fill();

    // Lush green foliage base
    ctx.fillStyle = '#16a34a';
    for (let fx = x + 8; fx < x + w - 8; fx += 10) {
      ctx.fillRect(fx, y + 8, 8, h - 14);
    }

    // Vibrant Purple / Violet Blooming Petals (Lavender / Salvia)
    const petals = ['#8b5cf6', '#a855f7', '#c084fc', '#7c3aed', '#6d28d9'];
    for (let i = 0; i < 18; i++) {
      const px = x + 6 + (i * 13) % (w - 12);
      const py = y + 6 + ((i * 7) % (h - 12));
      ctx.fillStyle = petals[i % petals.length];
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 💡 황동 가로등 (Brass Street Lamp)
  drawBrassStreetLamp(x, y) {
    const ctx = this.ctx;
    // Ambient warm ground glow
    const glow = ctx.createRadialGradient(x, y + 36, 4, x, y + 36, 42);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y + 36, 42, 0, Math.PI * 2);
    ctx.fill();

    // Classical Antique Brass Pole (#b45309, #d97706, #f59e0b)
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x - 2, y, 4, 38);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x - 5, y + 34, 10, 4); // base pedestal

    // Ornamental Curved Arm Bracket
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x - 8, y + 2, 16, 3);

    // Hexagonal Brass Lantern Head
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 7, y);
    ctx.lineTo(x + 5, y + 10);
    ctx.lineTo(x - 5, y + 10);
    ctx.lineTo(x - 7, y);
    ctx.closePath();
    ctx.fill();

    // Glowing Lantern Core
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(x, y + 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 🌲 소나무 가로수 (Korean Red Pine)
  drawPineTree(x, y) {
    const ctx = this.ctx;
    // Gnarled Red-Brown Pine Trunk
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - 4, y - 10, 8, 38);
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(x - 2, y - 8, 4, 34);

    // Multi-tiered umbrella pine needle canopies
    const pineTiers = [
      { yOff: -34, r: 24, c: '#14532d' },
      { yOff: -22, r: 28, c: '#166534' },
      { yOff: -10, r: 32, c: '#15803d' }
    ];

    for (let t of pineTiers) {
      ctx.fillStyle = t.c;
      ctx.beginPath();
      ctx.arc(x, y + t.yOff, t.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ========================================================
  // [주행 차로 & 방향 화살표] (ty: 26..35)
  // ========================================================
  drawDrivingAisles(mapW, mapH) {
    const ctx = this.ctx;
    ctx.save();

    const startX = 8.5 * 32;
    const laneY = 26 * 32;
    const laneW = mapW * 32 - startX;
    const laneH = (mapH - 26) * 32;

    // Solid white shoulder line
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(startX, laneY + 4, laneW, 3);
    ctx.fillRect(startX, laneY + laneH - 6, laneW, 3);

    // Yellow dashed center divider
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.moveTo(startX, laneY + laneH * 0.5);
    ctx.lineTo(mapW * 32 - 72, laneY + laneH * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // (바닥 글씨: 서문언덕길, 축구장방면, 20 삭제 완료 - 깨끗한 아스팔트 주행 차로)

    ctx.restore();
  }

  // 🛡️ Security / Parking Control Booth
  drawHighResSecurityBooth(x, y) {
    const ctx = this.ctx;
    ctx.save();

    const w = 4 * 32;
    const h = 3.4 * 32;

    // Booth building base
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#991b1b'; // red roof canopy
    ctx.fillRect(x - 4, y - 6, w + 8, 8);

    // Large glass observation window
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fillRect(x + 8, y + 10, w - 16, 26);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 8, y + 10, w - 16, 26);

    // Guard silhouette & console
    ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
    ctx.fillRect(x + 12, y + 14, w - 24, 20);

    // Boom barrier housing
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x - 12, y + h - 22, 10, 22);

    // Flashing beacon
    const now = Date.now();
    const flashAlpha = 0.5 + Math.sin(now / 150) * 0.45;
    ctx.fillStyle = 'rgba(239, 68, 68, ' + flashAlpha + ')';
    ctx.beginPath();
    ctx.arc(x - 7, y + h - 26, 4, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal barrier arm
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 44, y + h - 14, 32, 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(x - 38, y + h - 14, 6, 4);
    ctx.fillRect(x - 22, y + h - 14, 6, 4);

    this.drawSharpLabel(x + w / 2, y - 14, '🛡️ 주차 관리실 & 차단기', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#94a3b8',
      borderWidth: 1,
      textColor: '#f8fafc',
      fontSize: 10,
      paddingX: 8,
      height: 18
    });

    ctx.restore();
  }


  drawHighResTimeCapsule(cx, cy) {
    const ctx = this.ctx;
    ctx.save();

    const t = Date.now() / 1000;
    const pulse = Math.sin(t * 3) * 0.15 + 0.85;

    // Outer soft glow
    const glowGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 28);
    glowGrad.addColorStop(0, 'rgba(245, 158, 11, ' + (0.4 * pulse) + ')');
    glowGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Shadow underneath
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Capsule Body (Horizontal Heavy Antique Brass Capsule)
    const capW = 28;
    const capH = 16;
    const rx = cx - capW / 2;
    const ry = cy - capH / 2 + 2;

    // Body Gradient
    const bodyGrad = ctx.createLinearGradient(rx, ry, rx, ry + capH);
    bodyGrad.addColorStop(0, '#fef08a');
    bodyGrad.addColorStop(0.3, '#d97706');
    bodyGrad.addColorStop(0.7, '#b45309');
    bodyGrad.addColorStop(1, '#78350f');

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(rx, ry, capW, capH, [8, 8, 8, 8]);
    ctx.fill();
    ctx.stroke();

    // Metallic reinforcement steel straps & rivets
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(rx + 6, ry, 3, capH);
    ctx.fillRect(rx + capW - 9, ry, 3, capH);

    // Rivets
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(rx + 7.5, ry + 3, 1, 0, Math.PI * 2);
    ctx.arc(rx + 7.5, ry + capH - 3, 1, 0, Math.PI * 2);
    ctx.arc(rx + capW - 7.5, ry + 3, 1, 0, Math.PI * 2);
    ctx.arc(rx + capW - 7.5, ry + capH - 3, 1, 0, Math.PI * 2);
    ctx.fill();

    // Center Padlock & Plate
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // Antique Dial Lock Shackle
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 3, 3.5, Math.PI, 0, false);
    ctx.stroke();

    // Dial Lock Golden Body
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - 4, cy - 1, 8, 8, 2);
    ctx.fill();
    ctx.stroke();

    // 2004 Inscribed year text
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('2004', cx, ry - 3);

    // Sparkles
    const spX = cx + Math.cos(t * 2) * 12;
    const spY = cy + Math.sin(t * 2) * 7;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(spX, spY, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawHighResCapsuleNote(cx, cy, index, name) {
    const ctx = this.ctx;
    ctx.save();

    const t = Date.now() / 1000;
    const isFound = !!(window.MainApp && window.MainApp.playerData && window.MainApp.playerData.timeCapsuleClues && window.MainApp.playerData.timeCapsuleClues[index - 1]);
    const bob = isFound ? 0 : Math.sin(t * 2.5 + index * 1.2) * 2;
    const drawY = cy + bob;

    if (isFound) {
      ctx.globalAlpha = 0.52;
    } else {
      const aura = ctx.createRadialGradient(cx, cy, 3, cx, cy, 22);
      aura.addColorStop(0, `rgba(250, 204, 21, ${(0.28 * (0.7 + 0.3 * Math.sin(t * 3 + index))).toFixed(3)})`);
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small shadow on bleacher wood
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Note paper background (Antique folded parchment)
    const pW = 18;
    const pH = 20;
    const px = cx - pW / 2;
    const py = drawY - pH / 2;

    const paperGrad = ctx.createLinearGradient(px, py, px + pW, py + pH);
    paperGrad.addColorStop(0, '#fef9c3');
    paperGrad.addColorStop(0.7, '#fef08a');
    paperGrad.addColorStop(1, '#fde047');

    ctx.fillStyle = paperGrad;
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px, py, pW, pH, 3);
    ctx.fill();
    ctx.stroke();

    // Dog-eared corner fold
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.moveTo(px + pW - 5, py);
    ctx.lineTo(px + pW, py + 5);
    ctx.lineTo(px + pW - 5, py + 5);
    ctx.closePath();
    ctx.fill();

    // Clue Index Badge (1, 2, 3, 4)
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#b45309';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('#' + index, cx, drawY - 2);

    // Decorative clue lines
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + 4, drawY + 4);
    ctx.lineTo(px + pW - 4, drawY + 4);
    ctx.moveTo(px + 4, drawY + 7);
    ctx.lineTo(px + pW - 6, drawY + 7);
    ctx.stroke();

    // Sparkle
    const spX = cx + Math.sin(t * 3 + index) * 8;
    const spY = drawY - 9 + Math.cos(t * 3 + index) * 4;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(spX, spY, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // =========================================================================
  // 🏥 3층 보건실 & 🕊️ Wee클래스 전용 렌더러
  // =========================================================================

  // 보건실 바닥 타일: 청결하고 차분한 파스텔 민트/세이지 격자 세라믹
  drawHealthRoomFloorTile(tx, ty) {
    const isAlt = (tx + ty) % 2 === 0;
    this.ctx.fillStyle = isAlt ? '#ecfdf5' : '#f0fdf4';
    this.ctx.fillRect(tx * 32, ty * 32, 32, 32);

    this.ctx.strokeStyle = 'rgba(16, 185, 129, 0.12)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(tx * 32, ty * 32, 32, 32);
  }

  // Wee클래스 바닥 타일: 포근하고 따뜻한 피치/허니 파켓 원목
  drawWeeRoomFloorTile(tx, ty) {
    const isAlt = (tx + ty) % 2 === 0;
    this.ctx.fillStyle = isAlt ? '#fef3c7' : '#fffbeb';
    this.ctx.fillRect(tx * 32, ty * 32, 32, 32);

    this.ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(tx * 32, ty * 32, 32, 32);
  }

  // 🏥 3층 보건실 실내 전체 렌더링 (도서관 규격 20 x 20 독립공간)
  renderHealthRoom(cr) {
    const ctx = this.ctx;
    ctx.save();

    // 1. 중앙 힐링 민트 러너 & 보건 십자가 엠블럼 (x: 8.5~11.5, y: 5..17)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fillRect(8.5 * 32, 5 * 32, 3 * 32, 12 * 32);
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8.5 * 32, 5 * 32, 3 * 32, 12 * 32);

    // 중앙 바닥 그린 크로스 심볼 (Green Cross at cx: 10, cy: 10)
    const cx = 10 * 32;
    const cy = 10 * 32;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.fillRect(cx - 6, cy - 18, 12, 36);
    ctx.fillRect(cx - 18, cy - 6, 36, 12);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 6, cy - 18, 12, 36);
    ctx.strokeRect(cx - 18, cy - 6, 36, 12);

    // 2. 보건 선생님 진료 데스크 (x: 6, y: 6)
    this.drawHighResNurseDesk(6 * 32, 6 * 32);

    // 3. 회복 침대 2조 (x: 15, y: 6 / x: 15, y: 11)
    this.drawHighResHealthBed(15 * 32, 6 * 32, '🛏️ 회복 침대 1번', 1);
    this.drawHighResHealthBed(15 * 32, 11 * 32, '🛏️ 회복 침대 2번', 2);

    // 4. 응급 구급약 & 약초 캐비닛 (x: 10, y: 4)
    this.drawHighResMedicalCabinet(10 * 32, 4 * 32);

    // 5. 자동 신장·체중 측정기 (x: 3, y: 6)
    this.drawHighResHealthScale(3 * 32, 6 * 32);

    // 6. 한미 시력 검사표 (x: 3, y: 11)
    this.drawHighResEyeChart(3 * 32, 11 * 32);

    // 7. 실내 관엽 식물 (산세베리아 / 스파티필름)
    this.drawHighResHealthPlant(2 * 32, 4 * 32);
    this.drawHighResHealthPlant(17 * 32, 4 * 32);

    ctx.restore();
  }

  // 보건실 진료 데스크
  drawHighResNurseDesk(dx, dy) {
    const ctx = this.ctx;
    // 우드/화이트 메디컬 데스크
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(dx - 18, dy - 8, 48, 28);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dx - 18, dy - 8, 48, 28);

    // 모니터 & 키보드
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx - 12, dy - 6, 14, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(dx - 10, dy - 4, 10, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dx - 12, dy + 6, 14, 4);

    // 청진기 (Stethoscope)
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(dx + 12, dy - 1, 5, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(dx + 12, dy + 6, 3, 0, Math.PI * 2);
    ctx.fill();

    // 진료 차트 클립보드
    ctx.fillStyle = '#b45309';
    ctx.fillRect(dx + 18, dy - 4, 9, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dx + 19, dy - 3, 7, 10);
  }

  // 보건실 회복 침대
  drawHighResHealthBed(bx, by, label, bedIdx) {
    const ctx = this.ctx;
    const now = Date.now();
    const bob = Math.sin((now + bedIdx * 300) / 250) * 1.5;

    // 침대 프레임 그림자
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(bx + 16, by + 32, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 우드 헤드보드
    ctx.fillStyle = '#78350f';
    ctx.fillRect(bx - 12, by - 12, 56, 10);

    // 침대 본체 프레임
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(bx - 10, by - 4, 52, 38);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx - 10, by - 4, 52, 38);

    // 푹신한 베개
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 6, by - 2, 44, 10);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 6, by - 2, 44, 10);

    // 포근한 민트색 이불 (Folded Mint Blanket)
    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(bx - 8, by + 10, 48, 22);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 8, by + 10, 48, 22);

    // 이불 위 귀여운 하트 스티치
    ctx.fillStyle = '#059669';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💚', bx + 16, by + 23);

    // 머리 위 떠다니는 회복 안내 뱃지
    this.drawSharpLabel(bx + 16, by - 22 + bob, label, {
      bgColor: 'rgba(6, 78, 59, 0.95)',
      borderColor: '#34d399',
      textColor: '#ecfdf5',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });
  }

  // 응급 구급약 & 약초 캐비닛
  drawHighResMedicalCabinet(cx, cy) {
    const ctx = this.ctx;
    // 벽면 약장 캐비닛 본체
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(cx - 18, cy - 14, 36, 28);
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 18, cy - 14, 36, 28);

    // 선반 2단
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy);
    ctx.lineTo(cx + 16, cy);
    ctx.stroke();

    // 상단: 적십자 마크
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 2, cy - 12, 4, 10);
    ctx.fillRect(cx - 5, cy - 9, 10, 4);

    // 하단: 형형색색 포션병 & 붕대
    ctx.fillStyle = '#ef4444'; // 빨간 물약
    ctx.fillRect(cx - 12, cy + 3, 5, 8);
    ctx.fillStyle = '#10b981'; // 허브 오일
    ctx.fillRect(cx - 4, cy + 2, 5, 9);
    ctx.fillStyle = '#38bdf8'; // 소독약
    ctx.fillRect(cx + 4, cy + 3, 5, 8);
    ctx.fillStyle = '#ffffff'; // 붕대 롤
    ctx.beginPath();
    ctx.arc(cx + 12, cy + 7, 4, 0, Math.PI * 2);
    ctx.fill();

    this.drawSharpLabel(cx, cy + 22, '💊 응급 구급약장', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#38bdf8',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
  }

  // 자동 신장·체중 측정기
  drawHighResHealthScale(sx, sy) {
    const ctx = this.ctx;
    // 발판
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx - 12, sy + 14, 24, 8);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 12, sy + 14, 24, 8);

    // 발바닥 모양
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - 8, sy + 16, 5, 4);
    ctx.fillRect(sx + 3, sy + 16, 5, 4);

    // 측정 바 (Height Ruler)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx - 2, sy - 18, 4, 32);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - 2, sy - 18, 4, 32);

    // 디지털 LCD 화면
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx - 8, sy - 8, 16, 8);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('172.5', sx, sy - 2);

    // 머리 접촉 바
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(sx - 8, sy - 18, 16, 3);
  }

  // 한미 시력 검사표
  drawHighResEyeChart(ex, ey) {
    const ctx = this.ctx;
    // 화이트 보드
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ex - 10, ey - 18, 20, 36);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ex - 10, ey - 18, 20, 36);

    // 0.1 ~ 2.0 시력 검사 문자들 (E 글자 크기별)
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('E', ex, ey - 9);

    ctx.font = 'bold 6.5px sans-serif';
    ctx.fillText('Ǝ  E', ex, ey - 2);

    ctx.font = 'bold 4.5px sans-serif';
    ctx.fillText('E  m  Ǝ', ex, ey + 4);

    // 적/녹 시력 판별 라인
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(ex - 8, ey + 9, 7, 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(ex + 1, ey + 9, 7, 2);
  }

  // 실내 힐링 화분
  drawHighResHealthPlant(px, py) {
    const ctx = this.ctx;
    // 화분
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(px + 4, py + 12);
    ctx.lineTo(px + 28, py + 12);
    ctx.lineTo(px + 24, py + 26);
    ctx.lineTo(px + 8, py + 26);
    ctx.closePath();
    ctx.fill();

    // 싱싱한 잎사귀
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.ellipse(px + 16, py + 6, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.ellipse(px + 12, py + 4, 8, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 🕊️ 3층 Wee클래스 실내 전체 렌더링 (도서관 규격 20 x 20 독립공간)
  renderWeeClassRoom(cr) {
    const ctx = this.ctx;
    ctx.save();

    // 1. 포근한 라벤더 & 피치 원형 카페트 2개
    // 상담석 라벤더 카펫 (x: 6, y: 6)
    ctx.fillStyle = 'rgba(167, 139, 250, 0.22)';
    ctx.beginPath();
    ctx.ellipse(6 * 32 + 6, 7 * 32, 46, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 힐링 라운지 피치 카펫 (x: 15, y: 9)
    ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
    ctx.beginPath();
    ctx.ellipse(15 * 32, 9 * 32 + 16, 54, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 2. 전문상담 선생님 상담 데스크 (x: 6, y: 6)
    this.drawHighResWeeDesk(6 * 32, 6 * 32);

    // 3. 토닥토닥 힐링 쿠션 & 빈백 라운지 (x: 15, y: 6)
    this.drawHighResWeeLounge(15 * 32, 6 * 32);

    // 4. 따뜻한 캐모마일 허브차 테이블 (x: 15, y: 11)
    this.drawHighResWeeTeaTable(15 * 32, 11 * 32);

    // 5. 익명 고민 & 따뜻한 응원 우체통 (x: 3, y: 6)
    this.drawHighResWeeMailbox(3 * 32, 6 * 32);

    // 6. 오늘 나의 감정 날씨판 (x: 3, y: 11)
    this.drawHighResEmotionBoard(3 * 32, 11 * 32);

    // 7. 실내 따뜻한 화분
    this.drawHighResHealthPlant(2 * 32, 4 * 32);
    this.drawHighResHealthPlant(17 * 32, 4 * 32);

    ctx.restore();
  }

  // Wee클래스 전문상담 데스크
  drawHighResWeeDesk(dx, dy) {
    const ctx = this.ctx;
    // 따뜻한 오크 원목 책상
    ctx.fillStyle = '#78350f';
    ctx.fillRect(dx - 18, dy - 8, 48, 28);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(dx - 16, dy - 6, 44, 24);

    // 상담 기록 일지 노란 노트
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(dx - 10, dy - 2, 12, 16);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1;
    ctx.strokeRect(dx - 10, dy - 2, 12, 16);

    // 작은 다육이 화분
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dx + 12, dy - 2, 8, 8);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(dx + 16, dy - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    // 따뜻한 스탠드 조명
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(dx + 22, dy + 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 토닥토닥 힐링 쿠션 & 대형 빈백 라운지
  drawHighResWeeLounge(lx, ly) {
    const ctx = this.ctx;
    const now = Date.now();

    // 1. 대형 푹신한 오렌지/핑크 빈백 소파 (Beanbag)
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(lx - 12, ly + 4, 20, 16, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#db2777';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(lx + 14, ly + 6, 18, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. 귀여운 곰인형 (Teddy Bear Plushie)
    ctx.fillStyle = '#92400e';
    // 몸통
    ctx.beginPath();
    ctx.ellipse(lx, ly + 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // 머리
    ctx.beginPath();
    ctx.arc(lx, ly - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    // 귀
    ctx.beginPath();
    ctx.arc(lx - 6, ly - 14, 3.5, 0, Math.PI * 2);
    ctx.arc(lx + 6, ly - 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    // 눈과 코
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(lx - 3, ly - 9, 2, 2);
    ctx.fillRect(lx + 1, ly - 9, 2, 2);
    ctx.fillRect(lx - 1.5, ly - 6, 3, 2);
    // 빨간 리본
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(lx - 3, ly - 2, 6, 3);

    // 3. 은은하게 떠오르는 사랑 하트 이펙트 (Heart particles)
    const heartFloat = (now / 200) % 20;
    const heartAlpha = Math.max(0, 1 - heartFloat / 20);
    ctx.fillStyle = `rgba(244, 63, 94, ${heartAlpha})`;
    ctx.font = '12px sans-serif';
    ctx.fillText('💖', lx + 12, ly - 16 - heartFloat);

    this.drawSharpLabel(lx, ly - 26, '🧸 토닥토닥 힐링 라운지', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#f472b6',
      textColor: '#fdf2f8',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });
  }

  // 따뜻한 캐모마일 허브차 테이블
  drawHighResWeeTeaTable(tx, ty) {
    const ctx = this.ctx;
    // 원형 티 테이블
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(tx, ty, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 레이스 테이블보
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(tx, ty, 15, 0, Math.PI * 2);
    ctx.stroke();

    // 도자기 주전자 (Teapot)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tx - 3, ty - 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 찻잔 2개 & 김 모락모락
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tx + 6, ty - 4, 6, 5);
    ctx.fillRect(tx - 12, ty + 4, 6, 5);
    ctx.fillStyle = '#ca8a04'; // 향긋한 노란 차
    ctx.fillRect(tx + 7, ty - 3, 4, 2);
    ctx.fillRect(tx - 11, ty + 5, 4, 2);

    this.drawSharpLabel(tx, ty + 28, '🫖 따뜻한 허브차 테이블', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#f59e0b',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
  }

  // 익명 고민 & 따뜻한 응원 우체통
  drawHighResWeeMailbox(mx, my) {
    const ctx = this.ctx;
    // 나무 기둥
    ctx.fillStyle = '#78350f';
    ctx.fillRect(mx - 3, my + 6, 6, 16);

    // 빨간 우체통 몸체
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(mx - 12, my - 16, 24, 22, [6, 6, 2, 2]);
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 편지 투입구
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(mx - 8, my - 10, 16, 3);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx - 8, my - 10, 16, 3);

    // 하트 심볼
    ctx.fillStyle = '#ffffff';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💌', mx, my - 1);

    this.drawSharpLabel(mx, my - 24, '📬 마음 우체통', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#ef4444',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
  }

  // 오늘 나의 감정 날씨판
  drawHighResEmotionBoard(bx, by) {
    const ctx = this.ctx;
    // 우드 프레임 코르크 게시판
    ctx.fillStyle = '#b45309';
    ctx.fillRect(bx - 12, by - 16, 24, 34);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(bx - 10, by - 14, 20, 30);

    // 4가지 날씨 뱃지 (☀️ ⛅ 🌧️ 🌈)
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('☀️', bx - 4, by - 6);
    ctx.fillText('⛅', bx + 4, by - 6);
    ctx.fillText('🌧️', bx - 4, by + 4);
    ctx.fillText('🌈', bx + 4, by + 4);

    // 알록달록 포스트잇 메모들
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx - 6, by + 8, 4, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(bx + 2, by + 8, 4, 4);

    this.drawSharpLabel(bx, by - 24, '🌈 감정 날씨판', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#fbbf24',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
  }

  // ========================================================
  // SCENE RENDERING: STUDENT CAFETERIA (학생 급식실)
  // 5대 구역: 조리실(좌측 상단), 급식배부대(좌측 하단), 급식지도석(하단 중앙좌측),
  //           학생급식좌석(중앙/상단 3열 세로 식탁, 칸막이X),
  //           교사급식실(우측 상단, 일반식탁, 커피머신X, 원목X),
  //           퇴식구/잔반(우측 하단), 출입구(하단 중앙우측)
  // ========================================================
  drawCafeteriaFloorTile(tx, ty) {
    const ctx = this.ctx;
    // 1. 조리실 구역 (tx: 1..10, ty: 3..14) - 위생 테라코타 논슬립 타일
    if (tx >= 1 && tx <= 10 && ty >= 3 && ty <= 14) {
      const isAlt = (tx + ty) % 2 === 0;
      ctx.fillStyle = isAlt ? '#7f1d1d' : '#991b1b';
      ctx.fillRect(tx * 32, ty * 32, 32, 32);
      ctx.strokeStyle = 'rgba(69, 10, 10, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * 32, ty * 32, 32, 32);
      return;
    }

    // 2. 출입구 논슬립 매트 (tx: 23..25, ty: 21..22)
    if (tx >= 23 && tx <= 25 && ty >= 21) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx * 32, ty * 32, 32, 32);
      ctx.fillStyle = '#334155';
      for (let ry = 2; ry < 32; ry += 6) {
        ctx.fillRect(tx * 32 + 2, ty * 32 + ry, 28, 2);
      }
      return;
    }

    // 3. 잔반 퇴식구 배수 발판 매트 (tx: 31..40, ty: 15..21)
    if (tx >= 31 && tx <= 40 && ty >= 15 && ty <= 21) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(tx * 32, ty * 32, 32, 32);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx * 32, ty * 32, 32, 32);
      ctx.fillStyle = '#1e293b';
      for (let ox = 8; ox < 32; ox += 12) {
        for (let oy = 8; oy < 32; oy += 12) {
          ctx.beginPath();
          ctx.arc(tx * 32 + ox, ty * 32 + oy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return;
    }

    // 4. 일반 식당 및 교사식당 구역 - 밝고 청결한 테라조 유광 타일
    const isAlt = (tx + ty) % 2 === 0;
    ctx.fillStyle = isAlt ? '#f8fafc' : '#f1f5f9';
    ctx.fillRect(tx * 32, ty * 32, 32, 32);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx * 32, ty * 32, 32, 32);

    // 미세한 테라조 천연 골재 무늬
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.fillRect(tx * 32 + 6, ty * 32 + 8, 2, 2);
    ctx.fillRect(tx * 32 + 22, ty * 32 + 14, 2, 1.5);
    ctx.fillRect(tx * 32 + 14, ty * 32 + 24, 1.5, 2);
  }

  checkCafeteriaCollision(tx, ty) {
    // 1. 조리실 외벽
    // 조리실 동쪽 벽 (tx: 11, ty: 3..14) - 출입문(ty: 8..9) 개방
    if (tx === 11 && ty >= 3 && ty <= 14) {
      if (ty >= 8 && ty <= 9) return false;
      return true;
    }
    // 조리실 남쪽 벽 (ty: 15, tx: 1..11) - 배식창/출입구(tx: 5..6) 개방
    if (ty === 15 && tx >= 1 && tx <= 11) {
      if (tx >= 5 && tx <= 6) return false;
      return true;
    }

    // 조리실 내부 조리기구
    // 대형 회전식 국솥 & 화구 레인지 (tx: 2..5, ty: 4..5)
    if (tx >= 2 && tx <= 5 && (ty === 4 || ty === 5)) return true;
    // 중앙 스테인리스 조리 작업대 (tx: 3..8, ty: 8..9)
    if (tx >= 3 && tx <= 8 && (ty === 8 || ty === 9)) return true;
    // 세척 싱크대 (tx: 2..4, ty: 12..13)
    if (tx >= 2 && tx <= 4 && (ty === 12 || ty === 13)) return true;

    // 2. 급식 배부대 라인 (tx: 2..10, ty: 16..17)
    if (tx >= 2 && tx <= 10 && (ty === 16 || ty === 17)) return true;

    // 3. 급식 지도석 / 영양사 책상 (tx: 13..15, ty: 18..19)
    if (tx >= 13 && tx <= 15 && (ty === 18 || ty === 19)) return true;

    // 4. 학생 급식 테이블 (세로로 긴 식탁 3열, tx: 14..15, 20..21, 26..27, ty: 5..14, 칸막이 없음)
    const isCol1 = (tx === 14 || tx === 15);
    const isCol2 = (tx === 20 || tx === 21);
    const isCol3 = (tx === 26 || tx === 27);
    if ((isCol1 || isCol2 || isCol3) && (ty >= 5 && ty <= 14)) {
      return true;
    }

    // 5. 교사 급식실 분리벽
    // 서쪽 벽 (tx: 31, ty: 3..13) - 출입문(ty: 8..9) 개방
    if (tx === 31 && ty >= 3 && ty <= 13) {
      if (ty >= 8 && ty <= 9) return false;
      return true;
    }
    // 남쪽 분리벽 (교사식당과 퇴식구 사이: ty: 14, tx: 31..40)
    if (ty === 14 && tx >= 31 && tx <= 40) return true;

    // 교사 급식실 식탁 (학생 식탁과 완전히 동일한 규격 - ty: 5..6 및 ty: 9..10)
    if (tx >= 33 && tx <= 38 && (ty === 5 || ty === 6)) return true;
    if (tx >= 33 && tx <= 38 && (ty === 9 || ty === 10)) return true;

    // 6. 퇴식구 구역
    // 서쪽 벽 (tx: 31, ty: 15..21) - 출입구(ty: 17..19) 개방
    if (tx === 31 && ty >= 15 && ty <= 21) {
      if (ty >= 17 && ty <= 19) return false;
      return true;
    }
    // 식판 반납 롤러 컨베이어 카운터 (tx: 33..38, ty: 16)
    if (tx >= 33 && tx <= 38 && ty === 16) return true;
    // 잔반 및 국물 수거통 (tx: 33..38, ty: 19)
    if (tx >= 33 && tx <= 38 && ty === 19) return true;

    return false;
  }

  renderCafeteria(cr) {
    const ctx = this.ctx;
    ctx.save();

    // 1. 🍳 조리실 (Kitchen Zone: 좌측 상단 tx: 1..10, ty: 3..14)
    this.drawCafeteriaKitchenZone();

    // 2. 🍱 급식 배부대 (Serving Counter Line: 좌측 하단 tx: 2..10, ty: 16..17)
    this.drawCafeteriaServingCounter();

    // 3. 📋 급식 지도석 / 영양사 책상 (하단 중앙좌측 tx: 13..15, ty: 18..19)
    this.drawCafeteriaNutritionistDesk();

    // 4. 🪑 학생 급식좌석 (Student Dining Tables: 중앙/상단 세로 식탁 3열, 칸막이 없이!)
    this.drawCafeteriaStudentDiningTables();

    // 5. 📋 교사 급식실 (Faculty Dining: 우측 상단 tx: 31..40, ty: 3..13, 커피머신X, 원목X, 동일식탁O)
    this.drawCafeteriaTeacherDining();

    // 6. 🥣 퇴식구 & 잔반버리는 곳 (Tray Return: 우측 하단 tx: 31..40, ty: 15..21)
    this.drawCafeteriaTrayReturn();

    // 7. 🚪 출입문 (Entrance Door: 하단 중앙우측 tx: 23..25, ty: 22)
    this.drawCafeteriaEntranceDoor();

    // 8. 📜 떨어진 개발자노트 (제5편 — 학생 급식실 구석)
    const cafDevNote = (cr && cr.interactive) ? cr.interactive.find(i => i.type === 'dev_note_7') : null;
    if (cafDevNote) {
      this.drawHighResDevNote(cafDevNote.x * 32, cafDevNote.y * 32, cafDevNote.name || '📜 떨어진 개발자노트 (제5편)');
    }

    ctx.restore();
  }

  // 1. 조리실 구역 렌더링 (좌측 상단 tx: 1..10, ty: 3..14)
  drawCafeteriaKitchenZone() {
    const ctx = this.ctx;

    // 조리실 동쪽 벽 (tx: 11, ty: 3..14 / 출입문 ty: 8..9)
    ctx.fillStyle = '#475569';
    ctx.fillRect(11 * 32 + 20, 3 * 32, 12, 5 * 32); // ty: 3..8
    ctx.fillRect(11 * 32 + 20, 10 * 32, 12, 5 * 32); // ty: 10..15
    ctx.fillStyle = '#64748b';
    ctx.fillRect(11 * 32 + 18, 3 * 32, 2, 5 * 32);
    ctx.fillRect(11 * 32 + 18, 10 * 32, 2, 5 * 32);

    // 조리실 남쪽 벽 (ty: 15, tx: 1..11 / 배식 통로 tx: 5..6)
    ctx.fillStyle = '#475569';
    ctx.fillRect(1 * 32, 15 * 32, 4 * 32, 10);
    ctx.fillRect(7 * 32, 15 * 32, 4 * 32 + 20, 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(1 * 32, 15 * 32 + 10, 4 * 32, 3);
    ctx.fillRect(7 * 32, 15 * 32 + 10, 4 * 32 + 20, 3);

    // 대형 환기 후드 (tx: 2..8, ty: 3)
    ctx.fillStyle = '#334155';
    ctx.fillRect(2 * 32, 3 * 32, 6 * 32, 20);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(2 * 32 + 2, 3 * 32 + 2, 6 * 32 - 4, 4);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(2 * 32, 3 * 32, 6 * 32, 20);

    // 대형 회전식 국솥 & 상업용 가스레인지 (tx: 2..5, ty: 4..5)
    for (let cx = 2; cx <= 5; cx++) {
      const kx = cx * 32;
      const ky = 4.2 * 32;
      // 가스레인지 버너 베이스
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(kx + 2, ky, 28, 28);
      ctx.strokeStyle = '#64748b';
      ctx.strokeRect(kx + 2, ky, 28, 28);

      if (cx === 2 || cx === 4) {
        // 대형 스테인리스 회전식 국솥 (원형 솥 & 회전 밸브 핸들)
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(kx + 16, ky + 14, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.arc(kx + 16, ky + 14, 4, 0, Math.PI * 2);
        ctx.fill();

        // 솥 회전 핸들
        ctx.fillStyle = '#334155';
        ctx.fillRect(kx + 1, ky + 12, 3, 4);
        ctx.fillRect(kx + 28, ky + 12, 3, 4);
      } else {
        // 고화력 삼발이 화구
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(kx + 16, ky + 14, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(kx + 16, ky + 14, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 중앙 대형 스테인리스 조리 작업대 (tx: 3..8, ty: 8..9)
    const px = 3.2 * 32;
    const py = 8.2 * 32;
    const pw = 5.6 * 32;
    const ph = 1.4 * 32;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, py, pw, ph);

    // 작업대 위 조리 도구 (원목 도마, 스테인리스 믹싱볼)
    ctx.fillStyle = '#d97706'; // 원목 도마
    ctx.fillRect(px + 14, py + 8, 26, 16);
    ctx.fillStyle = '#94a3b8'; // 믹싱볼
    ctx.beginPath();
    ctx.arc(px + 70, py + 18, 9, 0, Math.PI * 2);
    ctx.fill();

    // 2조 세척 싱크대 (tx: 2..4, ty: 12..13)
    const sx = 2 * 32;
    const sy = 12 * 32;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(sx, sy, 2.8 * 32, 1.8 * 32);
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx + 4, sy + 6, 36, 42);
    ctx.fillRect(sx + 46, sy + 6, 36, 42);
    // 수전
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx + 41, sy + 2, 6, 8);

    // 조리실 명판
    this.drawSharpLabel(6 * 32, 3.5 * 32, '🍳 조리실', {
      bgColor: '#7f1d1d',
      borderColor: '#fca5a5',
      textColor: '#ffffff',
      fontSize: 10.5,
      paddingX: 7,
      height: 19
    });
  }

  // 2. 급식 배부대 구역 렌더링 (좌측 하단 tx: 2..10, ty: 16..17)
  drawCafeteriaServingCounter() {
    const ctx = this.ctx;
    const sx = 2 * 32;
    const sy = 16 * 32;
    const sw = 8.5 * 32;
    const sh = 1.5 * 32;

    // 온장 배식대 카운터 본체 (스테인리스 스틸)
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - 2, sy + 2, sw + 4, sh + 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, sy, sw, sh);

    // 하단 식판 슬라이드 레일 (2줄 크롬 파이프)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx, sy + sh + 2, sw, 3);
    ctx.fillRect(sx, sy + sh + 7, sw, 3);

    // 배식 바트 5구 (밥, 국, 메인찬, 보조찬, 후식)
    const foodVats = [
      { name: '🍚 밥', color: '#f8fafc', sub: '#e2e8f0' },
      { name: '🍲 국', color: '#b45309', sub: '#d97706' },
      { name: '🥩 메인', color: '#7c2d12', sub: '#b91c1c' },
      { name: '🥗 반찬', color: '#15803d', sub: '#22c55e' },
      { name: '🍎 과일', color: '#dc2626', sub: '#f87171' }
    ];

    const startVx = sx + 2.2 * 32;
    foodVats.forEach((vat, idx) => {
      const vx = startVx + idx * 1.25 * 32;
      const vy = sy + 6;
      const vw = 34;
      const vh = 28;

      ctx.fillStyle = '#64748b';
      ctx.fillRect(vx - 1, vy - 1, vw + 2, vh + 2);
      ctx.fillStyle = vat.color;
      ctx.fillRect(vx, vy, vw, vh);
      ctx.fillStyle = vat.sub;
      ctx.fillRect(vx + 3, vy + 3, vw - 6, vh - 6);

      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(vat.name, vx + vw / 2, vy + 18);
    });

    // 시작 지점: 식판 스택 및 수저 보관함
    const tx = sx + 6;
    const ty = sy + 4;
    for (let s = 0; s < 3; s++) {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(tx + s * 2, ty + 10 - s * 3, 24, 18);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx + s * 2, ty + 10 - s * 3, 24, 18);
    }
    // 수저통
    ctx.fillStyle = '#475569';
    ctx.fillRect(tx + 32, ty + 2, 18, 24);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(tx + 34, ty + 5, 3, 18);
    ctx.fillRect(tx + 40, ty + 5, 2, 18);

    // 투명 비말 차단 글라스 쉴드 (Sneeze Guard)
    ctx.fillStyle = 'rgba(224, 242, 254, 0.4)';
    ctx.fillRect(sx, sy - 8, sw, 8);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy - 8, sw, 8);

    // 배부대 명판
    this.drawSharpLabel(sx + sw / 2, sy - 18, '🍱 급식 배부대', {
      bgColor: '#0369a1',
      borderColor: '#38bdf8',
      textColor: '#ffffff',
      fontSize: 10.5,
      paddingX: 7,
      height: 19
    });

    if (window.MainApp && typeof window.MainApp.isMysteryMenuClueActive === 'function' && window.MainApp.isMysteryMenuClueActive(1)) {
      this.drawMysteryClueSpot(6 * 32, 17 * 32, '🔎', '🔎 단서 1: 메뉴표 조각');
    }
  }

  // 3. 급식 지도석 / 영양사 책상 렌더링 (하단 중앙좌측 tx: 13..15, ty: 18..19)
  drawCafeteriaNutritionistDesk() {
    const ctx = this.ctx;
    // 중심축을 선생님 스프라이트 중심(px + 16 = 14 * 32 + 16 = 464)에 정확히 일치
    const centerX = 464;
    const dw = 80; // 2.5 타일 너비
    const dh = 40; // 1.25 타일 높이
    const dx = centerX - dw / 2; // 424
    const dy = 18.0 * 32; // 576 ~ 616

    // 책상 본체
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(dx + 2, dy + 4, dw, dh);
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = '#475569';
    ctx.fillRect(dx + 2, dy + 2, dw - 4, dh - 4);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dx, dy, dw, dh);

    // PC 모니터 (좌측)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dx + 8, dy + 5, 22, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(dx + 10, dy + 7, 18, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(dx + 17, dy + 21, 4, 6); // 받침대
    ctx.fillRect(dx + 13, dy + 26, 12, 2);

    // 급식 점검 일지 & 식단표 클립보드 (우측)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(dx + 48, dy + 6, 20, 24);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(dx + 50, dy + 8, 16, 20);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dx + 52, dy + 11, 12, 2);
    ctx.fillRect(dx + 52, dy + 15, 12, 2);
    ctx.fillRect(dx + 52, dy + 19, 10, 2);

    // 교직원 회전 의자 (선생님 y: 19.3 의 몸통 중심 464, 638에 완벽 밀착)
    const chairY = 19.3 * 32 + 20; // 637.6
    ctx.fillStyle = '#334155'; // 5발 휠 베이스
    ctx.beginPath();
    ctx.arc(centerX, chairY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b'; // 회전 시트 쿠션
    ctx.beginPath();
    ctx.arc(centerX, chairY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 지도석 명판 (책상 상단 여백)
    this.drawSharpLabel(centerX, dy - 12, '📋 급식 지도석', {
      bgColor: '#0f766e',
      borderColor: '#2dd4bf',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 6,
      height: 18
    });
  }

  // 4. 학생 급식좌석 렌더링 (세로로 긴 식탁 3열, 칸막이 없이!)
  drawCafeteriaStudentDiningTables() {
    const ctx = this.ctx;
    const colStarts = [14, 20, 26];

    colStarts.forEach((cx, colIdx) => {
      const tx = cx * 32;
      const ty = 5.2 * 32;
      const tw = 1.8 * 32;
      const th = 9.2 * 32;

      // 세로 식탁 양옆 부착형 원형 의자 (좌우 각 6개 = 12인석)
      for (let s = 0; s < 6; s++) {
        const sy = ty + 18 + s * 45;

        // 좌측 부착형 원형 의자
        ctx.fillStyle = '#64748b';
        ctx.fillRect(tx - 12, sy - 2, 12, 4); // 연결 파이프
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(tx - 12, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 우측 부착형 원형 의자
        ctx.fillStyle = '#64748b';
        ctx.fillRect(tx + tw, sy - 2, 12, 4); // 연결 파이프
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(tx + tw + 12, sy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 세로로 긴 스테인리스 식탁 본체 (칸막이 없는 깨끗한 평면!)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(tx + 2, ty + 4, tw, th);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx, ty, tw, th);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tx, ty, tw, th);

      // 식탁 위 사실적인 식판과 우유팩 장식
      for (let s = 0; s < 6; s += 2) {
        const trayY = ty + 14 + s * 45;
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(tx + 8, trayY, 32, 18);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 8, trayY, 32, 18);

        // 우유팩
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(tx + 12, trayY + 22, 8, 10);
      }
    });

    // 학생 식당 안내 명판 (중앙 상단)
    this.drawSharpLabel(21 * 32, 4.2 * 32, '🍽️ 학생 급식좌석', {
      bgColor: '#1e3a8a',
      borderColor: '#60a5fa',
      textColor: '#ffffff',
      fontSize: 11,
      paddingX: 8,
      height: 20
    });
  }

  // 5. 교사 급식실 렌더링 (커피머신 제거, 원목테이블 대신 학생과 똑같은 식탁 적용!)
  drawCafeteriaTeacherDining() {
    const ctx = this.ctx;

    // 서쪽 분리벽 (tx: 31, ty: 3..13 / 출입문 ty: 8..9)
    ctx.fillStyle = '#475569';
    ctx.fillRect(31 * 32 + 20, 3 * 32, 12, 5 * 32); // ty: 3..8
    ctx.fillRect(31 * 32 + 20, 10 * 32, 12, 4 * 32); // ty: 10..14
    ctx.fillStyle = '#64748b';
    ctx.fillRect(31 * 32 + 18, 3 * 32, 2, 5 * 32);
    ctx.fillRect(31 * 32 + 18, 10 * 32, 2, 4 * 32);

    // 남쪽 분리벽 (교사식당과 퇴식구 사이: ty: 14, tx: 31..40)
    ctx.fillStyle = '#475569';
    ctx.fillRect(31 * 32 + 20, 14 * 32, 9 * 32 + 12, 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(31 * 32 + 20, 14 * 32 + 10, 9 * 32 + 12, 2);

    // 교사 식탁 2개 (원목 대신 학생 식탁과 완전히 동일한 규격의 스테인리스 식탁!)
    const teacherRows = [5.4, 9.8];
    teacherRows.forEach((tyRow) => {
      const tx = 33.5 * 32;
      const ty = tyRow * 32;
      const tw = 5.5 * 32;
      const th = 1.35 * 32;

      // 상/하단 원형 의자
      for (let s = 0; s < 4; s++) {
        const sx = tx + 18 + s * 40;
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(sx, ty - 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.stroke();

        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(sx, ty + th + 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.stroke();
      }

      // 학생 식당과 동일한 스테인리스 식탁 (칸막이 없음)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(tx + 2, ty + 4, tw, th);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx, ty, tw, th);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(tx, ty, tw, th);
    });

    // 교사 급식실 명판
    this.drawSharpLabel(36.2 * 32, 3.8 * 32, '📋 교사 급식실', {
      bgColor: '#1e3a8a',
      borderColor: '#fbbf24',
      textColor: '#fef08a',
      fontSize: 10.5,
      paddingX: 7,
      height: 19
    });
  }

  // 6. 퇴식구 & 잔반버리는 곳 렌더링 (우측 하단 tx: 31..40, ty: 15..21)
  drawCafeteriaTrayReturn() {
    const ctx = this.ctx;
    const rx = 33 * 32;
    const ry = 16 * 32;

    // 서쪽 분리벽 (tx: 31, ty: 15..21 / 출입구 ty: 17..19)
    ctx.fillStyle = '#475569';
    ctx.fillRect(31 * 32 + 20, 14 * 32 + 10, 12, 3 * 32 - 10); // ty: 14..17
    ctx.fillRect(31 * 32 + 20, 20 * 32, 12, 2 * 32); // ty: 20..22
    ctx.fillStyle = '#64748b';
    ctx.fillRect(31 * 32 + 18, 14 * 32 + 10, 2, 3 * 32 - 10);
    ctx.fillRect(31 * 32 + 18, 20 * 32, 2, 2 * 32);

    // 안전 경고 구역 빗금 테두리 (노랑/검정)
    ctx.fillStyle = '#eab308';
    ctx.fillRect(rx - 6, ry - 6, 6.5 * 32, 4.5 * 32);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rx - 2, ry - 2, 6.5 * 32 - 8, 4.5 * 32 - 8);

    // 퇴식 롤러 컨베이어 선반 (tx: 33..38, ty: 16)
    ctx.fillStyle = '#334155';
    ctx.fillRect(rx, ry, 5.8 * 32, 24);
    ctx.fillStyle = '#94a3b8';
    for (let lx = 6; lx < 5.8 * 32 - 6; lx += 12) {
      ctx.fillRect(rx + lx, ry + 3, 5, 18);
    }

    // 잔반 수거통 (초록 음식물통, 파랑 국물 버리는 통, 회색 수저 침적통)
    const by = ry + 42;
    // 1. 잔반 수거통 (Green)
    const gbx = rx + 10;
    ctx.fillStyle = '#166534';
    ctx.fillRect(gbx, by, 38, 44);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(gbx + 2, by + 2, 34, 8); // 뚜껑
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('잔반', gbx + 19, by + 30);

    // 2. 국물 분리통 (Blue)
    const bbx = rx + 62;
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(bbx, by, 38, 44);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(bbx + 2, by + 2, 34, 8); // 뚜껑
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('국물', bbx + 19, by + 30);

    // 3. 수저 침적통 (Gray)
    const sbx = rx + 114;
    ctx.fillStyle = '#475569';
    ctx.fillRect(sbx, by + 6, 42, 38);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sbx + 2, by + 8, 38, 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('수저', sbx + 21, by + 28);

    // 퇴식구 명판
    this.drawSharpLabel(rx + 2.8 * 32, ry - 14, '🥣 퇴식구 & 잔반 버리는 곳', {
      bgColor: '#713f12',
      borderColor: '#facc15',
      textColor: '#ffffff',
      fontSize: 10,
      paddingX: 7,
      height: 19
    });
  }

  // 7. 출입문 바닥 프레임 (하단 중앙우측 tx: 23..25, ty: 22)
  drawCafeteriaEntranceDoor() {
    const ctx = this.ctx;
    const dx = 24 * 32;
    const dy = 22 * 32;

    // 출입구 유리문 바닥 프레임
    ctx.fillStyle = '#334155';
    ctx.fillRect(dx - 32, dy, 3 * 32, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(dx - 28, dy + 2, 1.4 * 32, 10);
    ctx.fillRect(dx + 4, dy + 2, 1.4 * 32, 10);
  }

  // ========================================================
  // SCENE RENDERING: INDOOR GYMNASIUM (room_gym: 44 x 26 타일)
  // - 우측: 실내 농구 코트 (tx: 17..41, ty: 5..21) & 상단 관람석
  // - 좌측 중앙 (농구장 절반 규모): 강연 무대 (tx: 1..13, ty: 10..16) + 계단 + 연단
  // - 무대 위쪽 창고: 체육관 방송장비 창고 (tx: 1..13, ty: 3..8, 동측 출입구 ty: 5..7)
  // - 무대 아래쪽 창고: 공 · 체육복 보관창고 (tx: 1..13, ty: 18..23, 동측 출입구 ty: 19..21)
  // ========================================================
  drawGymFloorTile(tx, ty) {
    const ctx = this.ctx;
    const px = tx * 32;
    const py = ty * 32;

    // 1. 상단 방송장비 창고 바닥 (tx: 1..13, ty: 3..8) - 정전기 방지 스튜디오 타일
    if (tx >= 1 && tx <= 13 && ty >= 3 && ty <= 8) {
      ctx.fillStyle = ((tx + ty) % 2 === 0) ? '#1e293b' : '#263349';
      ctx.fillRect(px, py, 32, 32);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, 32, 32);
      return;
    }

    // 2. 좌측 중앙 강연 무대 데크 (tx: 1..13, ty: 10..16) - 고급 짙은 월넛 무대 마루
    if (tx >= 1 && tx <= 13 && ty >= 10 && ty <= 16) {
      ctx.fillStyle = (ty % 2 === 0) ? '#78350f' : '#854d0e';
      ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
      ctx.fillRect(px, py + 8, 32, 2);
      ctx.fillRect(px, py + 22, 32, 2);
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, 32, 32);
      return;
    }

    // 3. 하단 공·체육복 보관창고 바닥 (tx: 1..13, ty: 18..23) - 체육 창고 우레탄 회색 타일
    if (tx >= 1 && tx <= 13 && ty >= 18 && ty <= 23) {
      ctx.fillStyle = ((tx + ty) % 2 === 0) ? '#334155' : '#3f4f63';
      ctx.fillRect(px, py, 32, 32);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, 32, 32);
      return;
    }

    // 4. 출입구 논슬립 매트 (tx: 28..30, ty: 22..23)
    if (tx >= 28 && tx <= 30 && ty >= 22) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = '#1e293b';
      for (let ry = 2; ry < 32; ry += 6) {
        ctx.fillRect(px + 2, py + ry, 28, 2);
      }
      return;
    }

    // 5. 실내 농구 코트 내부 (tx: 18..40, ty: 5..21) vs 외곽 사이드 마루
    const inCourt = (tx >= 18 && tx <= 40 && ty >= 5 && ty <= 21);
    if (inCourt) {
      ctx.fillStyle = ((tx + ty) % 2 === 0) ? '#eab308' : '#f59e0b';
      ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(px, py + 6, 32, 3);
      ctx.fillRect(px, py + 20, 32, 3);
    } else {
      ctx.fillStyle = ((tx + ty) % 2 === 0) ? '#fde68a' : '#fef3c7';
      ctx.fillRect(px, py, 32, 32);
      ctx.fillStyle = 'rgba(180, 83, 9, 0.08)';
      ctx.fillRect(px, py + 15, 32, 2);
    }
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, 32, 32);
  }

  checkGymInteriorCollision(tx, ty) {
    // 1. 무대 위쪽(방송장비 창고) / 아래쪽(공·체육복 창고) 분리벽
    if (ty === 9 && tx >= 1 && tx <= 14) return true;
    if (ty === 17 && tx >= 1 && tx <= 14) return true;

    // 방송장비 창고 동측 출입벽 (tx: 14, ty: 3..8 / 출입구 ty: 5..7)
    if (tx === 14 && ty >= 3 && ty <= 8) {
      return !(ty >= 5 && ty <= 7);
    }
    // 공·체육복 창고 동측 출입벽 (tx: 14, ty: 18..23 / 출입구 ty: 19..21)
    if (tx === 14 && ty >= 18 && ty <= 23) {
      return !(ty >= 19 && ty <= 21);
    }

    // 2. 방송장비 창고 내부 기자재 (tx: 1..13, ty: 3..8)
    if (tx >= 2 && tx <= 6 && ty === 4) return true; // 음향 믹서 콘솔 & 앰프 데스크
    if (tx >= 9 && tx <= 11 && ty === 4) return true; // 고출력 스피커 랙
    if (tx === 2 && (ty === 6 || ty === 7)) return true; // 무선 마이크 & 케이블 캐비닛
    if (tx >= 9 && tx <= 11 && ty === 8) return true; // 방송실 소비품 제작대 (음료·포션 보급 바)

    // 3. 좌측 중앙 강연 무대 (tx: 1..13, ty: 10..16)
    if (tx === 1 && ty >= 10 && ty <= 16) return true; // 무대 뒷막 벽
    if (tx === 11 && ty === 13) return true; // 강연 연단 (포디움)
    if (tx === 10 && (ty === 10 || ty === 16)) return true; // 무대 양측 모니터 스피커

    // 4. 공·체육복 보관창고 내부 선반 (tx: 1..13, ty: 18..23)
    if (tx >= 2 && tx <= 6 && ty === 22) return true; // 이동식 농구·배구·피구공 보관함
    if (tx === 2 && (ty === 19 || ty === 20)) return true; // 체육복·팀 조끼 랙
    if (tx >= 8 && tx <= 11 && ty === 22) return true; // 체조 매트 & 콘 적재함

    // 5. 농구장 상단 관람석 스탠드 & 양측 농구 골대 기둥
    if (ty === 3 && tx >= 18 && tx <= 40) return true;
    if ((tx === 17 || tx === 41) && ty === 13) return true;

    return false;
  }

  renderGymInterior(cr) {
    const ctx = this.ctx;
    ctx.save();

    // 1. 무대 위 창고: 체육관 방송장비 창고
    this.drawGymBroadcastStorage();

    // 2. 좌측 중앙: 농구장 절반 크기 강연 무대
    this.drawGymLectureStage();

    // 3. 무대 아래 창고: 공 · 체육복 보관창고
    this.drawGymEquipmentStorage();

    // 4. 우측 대형 실내 농구 코트 & 관람석 & 골대
    this.drawGymBasketballCourt();
    this.drawQuestGymTeamVests(29 * 32, 4.5 * 32);
    if (cr && cr.interactive) {
      for (const obj of cr.interactive) {
        if (obj.type === 'dev_note_5') {
          this.drawHighResDevNote(obj.x * 32, obj.y * 32, obj.name || '📜 떨어진 개발자노트 (제7편)');
        }
      }
    }

    // 5. 하단 광장 연결 유리 출입문 프레임
    this.drawGymEntranceDoor();

    // 6. 강연 무대 서쪽 파란색 커튼 — 2층 쇼다운 차원의 어둠의 통로 (닫힘 시 아무 표시 없음)
    const pvpOpen = !!(window.GymPvpArena && window.GymPvpArena.isOpen);
    if (pvpOpen) {
      ctx.save();
      const t = Date.now() * 0.0028;
      const gx = 1 * 32;
      const gy = 12 * 32;
      const gw = 32;
      const gh = 3 * 32;
      const cx = gx + gw / 2;
      const cy = gy + gh / 2;
      const pulse = 0.78 + 0.22 * Math.sin(t * 2.2);

      // 1) 무대 바닥으로 번지는 심연의 어둠 & 보라빛 안개
      const floorGlow = ctx.createRadialGradient(cx + 18, cy, 8, cx + 28, cy, 108);
      floorGlow.addColorStop(0, `rgba(6, 2, 18, ${0.92 * pulse})`);
      floorGlow.addColorStop(0.32, `rgba(88, 28, 135, ${0.52 * pulse})`);
      floorGlow.addColorStop(0.68, `rgba(190, 24, 93, ${0.20 * pulse})`);
      floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(gx - 22, gy - 50, 154, gh + 100);

      // 바닥으로 스며 나오는 반투명 어둠의 안개 줄기 4개
      for (let w = 0; w < 4; w++) {
        const wPhase = (t * 0.42 + w * 0.25) % 1;
        const wx = cx + 8 + wPhase * 58;
        const wy = gy + 18 + (w * 20) + Math.sin(t * 1.8 + w * 1.7) * 8;
        const wr = 12 + wPhase * 16;
        const wGrad = ctx.createRadialGradient(wx, wy, 1, wx, wy, wr);
        wGrad.addColorStop(0, `rgba(147, 51, 234, ${(1 - wPhase) * 0.28})`);
        wGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = wGrad;
        ctx.beginPath();
        ctx.arc(wx, wy, wr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 뾰족한 상·하단 균열 형태 패스 (애니메이션 미세 요동)
      const traceRiftPath = (scaleX, scaleY) => {
        const steps = 32;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const sinA = Math.sin(a);
          const cosA = Math.cos(a);
          // 양 끝(상·하)이 날카롭게 좁아지는 차원 균열 실루엣
          const pinch = Math.pow(Math.max(0.08, Math.abs(sinA)), 0.72);
          const ripple = 1 + Math.sin(a * 5 + t * 3.1) * 0.09 + Math.cos(a * 3 - t * 2.4) * 0.06;
          const rx = cosA * 18.5 * pinch * ripple * scaleX;
          const ry = sinA * 48.5 * (0.98 + 0.02 * Math.sin(t * 2.5)) * scaleY;
          if (i === 0) ctx.moveTo(cx + rx, cy + ry);
          else ctx.lineTo(cx + rx, cy + ry);
        }
        ctx.closePath();
      };

      // 2) 균열 외곽 광채 (이중 글로우)
      ctx.save();
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 22;
      traceRiftPath(1.06, 1.03);
      ctx.strokeStyle = `rgba(168, 85, 247, ${0.42 * pulse})`;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.restore();

      // 3) 균열 내부 클리핑 — 3D 싱귤래리티 + 소용돌이 암
      ctx.save();
      traceRiftPath(1.0, 1.0);
      ctx.clip();

      const voidGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 50);
      voidGrad.addColorStop(0, '#000000');
      voidGrad.addColorStop(0.45, '#0d0420');
      voidGrad.addColorStop(0.78, '#3b0764');
      voidGrad.addColorStop(1, '#9333ea');
      ctx.fillStyle = voidGrad;
      ctx.fillRect(cx - 32, cy - 60, 64, 120);

      // 안으로 빨려드는 곡선 소용돌이 암 4개
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.42, 1.0);
      for (let arm = 0; arm < 4; arm++) {
        const baseA = t * 2.3 + (arm * Math.PI) / 2;
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(216, 180, 254, 0.72)' : 'rgba(244, 63, 94, 0.55)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        for (let s = 0; s <= 18; s++) {
          const frac = s / 18;
          const r = 44 * (1 - frac * 0.86);
          const ang = baseA + frac * 2.15;
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // 동심원 사건의 지평선 링
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 22 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 중심 미세 백보라빛 코어 광점
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 10);
      coreGrad.addColorStop(0, `rgba(250, 245, 255, ${0.75 * pulse})`);
      coreGrad.addColorStop(0.45, `rgba(192, 132, 252, ${0.35 * pulse})`);
      coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 4) 선명한 균열 림 테두리
      ctx.save();
      ctx.shadowColor = '#e879f9';
      ctx.shadowBlur = 10;
      traceRiftPath(1.0, 1.0);
      ctx.strokeStyle = `rgba(240, 171, 252, ${0.85 + 0.15 * Math.sin(t * 3.8)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // 5) 얇고 날카로운 차원 번개 필라멘트 (2~3줄)
      ctx.save();
      ctx.strokeStyle = '#faf5ff';
      ctx.lineWidth = 1.1;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 8;
      for (let b = 0; b < 3; b++) {
        if (Math.sin(t * 10 + b * 2.5) < 0.08) continue;
        const side = (b - 1) * 8;
        ctx.beginPath();
        ctx.moveTo(cx + side * 0.2, gy + 6);
        ctx.lineTo(cx + side + Math.sin(t * 19 + b) * 5, gy + 26);
        ctx.lineTo(cx - side * 0.6 - Math.cos(t * 16 + b) * 5, gy + 49);
        ctx.lineTo(cx + side * 0.8 + Math.sin(t * 14 + b) * 4, gy + 72);
        ctx.lineTo(cx + side * 0.15, gy + gh - 6);
        ctx.stroke();
      }
      ctx.restore();

      // 6) 다이아몬드형 미세 차원 불씨 입자 14개
      for (let i = 0; i < 14; i++) {
        const phase = (t * 0.58 + i * 0.29) % 1;
        const wx = gx + gw - 6 + phase * 62;
        const wy = gy + 8 + ((i * 13.7) % (gh - 16)) + Math.sin(t * 2.8 + i * 1.3) * 7;
        const sz = (1.6 + (1 - phase) * 2.4);
        ctx.save();
        ctx.globalAlpha = (1 - phase) * 0.9;
        ctx.fillStyle = (i % 3 === 0) ? '#f5d0fe' : (i % 3 === 1 ? '#c084fc' : '#fb7185');
        ctx.translate(wx, wy);
        ctx.rotate(Math.PI / 4 + t * (i % 2 === 0 ? 1.5 : -1.5));
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  drawLostGymBall(x, y) {
    const ctx = this.ctx;
    ctx.save();
    const bob = Math.abs(Math.sin(Date.now() / 220)) * 4;
    const by = y - bob;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 26, 11, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const pulse = 0.22 + Math.sin(Date.now() / 180) * 0.1;
    ctx.fillStyle = `rgba(249, 115, 22, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, by + 14, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(x + 16, by + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    this.drawSharpLabel(Math.min(x + 12, 56 * 32 - 76), by - 4, '🏀 분실된 수업용 농구공', {
      bgColor: 'rgba(124, 45, 18, 0.94)',
      borderColor: '#fb923c',
      textColor: '#ffedd5',
      fontSize: 10,
      paddingX: 7,
      height: 17
    });
    ctx.restore();
  }

  drawQuestGymTeamVests(x, y) {
    if (window.MainApp && typeof window.MainApp.isQuestGymVestsCollected === 'function' && window.MainApp.isQuestGymVestsCollected()) {
      return;
    }
    const ctx = this.ctx;
    ctx.save();
    const bob = Math.sin(Date.now() / 240) * 2;
    const by = y + bob;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 24, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const pulse = 0.22 + Math.sin(Date.now() / 190) * 0.1;
    ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + 16, by + 13, 15, 0, Math.PI * 2);
    ctx.fill();

    // Stacked neon yellow & blue team vests
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(x + 6, by + 10, 12, 10);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x + 12, by + 7, 13, 11);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 12, by + 7, 13, 11);

    this.drawSharpLabel(x + 16, by - 4, '🦺 땀에 젖은 팀 조끼 다발', {
      bgColor: 'rgba(30, 58, 138, 0.94)',
      borderColor: '#facc15',
      textColor: '#fef08a',
      fontSize: 10,
      paddingX: 7,
      height: 17
    });
    ctx.restore();
  }

  drawGymBroadcastStorage() {
    const ctx = this.ctx;

    // 남쪽 분리벽 (ty: 9, tx: 1..14)
    ctx.fillStyle = '#334155';
    ctx.fillRect(1 * 32, 9 * 32 + 4, 13 * 32 + 28, 24);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(1 * 32, 9 * 32, 13 * 32 + 28, 6);

    // 동쪽 분리벽 (tx: 14, ty: 3..8 / 출입구 ty: 5..7 개방)
    ctx.fillStyle = '#334155';
    ctx.fillRect(14 * 32 + 4, 3 * 32, 24, 2 * 32);
    ctx.fillRect(14 * 32 + 4, 8 * 32, 24, 32);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14 * 32 + 2, 5 * 32 - 3, 28, 4);
    ctx.fillRect(14 * 32 + 2, 8 * 32 - 1, 28, 4);

    // 음향 믹서 콘솔 데스크 (tx: 2..6, ty: 4)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2 * 32 + 4, 4 * 32 + 2, 5 * 32 - 8, 28);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(2 * 32 + 4, 4 * 32 + 2, 5 * 32 - 8, 28);
    for (let sx = 0; sx < 10; sx++) {
      ctx.fillStyle = sx % 2 === 0 ? '#22c55e' : '#38bdf8';
      ctx.fillRect(2 * 32 + 14 + sx * 13, 4 * 32 + 9, 4, 12);
    }

    // 고출력 스피커 랙 타워 (tx: 9..11, ty: 4)
    for (let i = 0; i < 3; i++) {
      const bx = (9 + i) * 32 + 3;
      const by = 4 * 32 + 2;
      ctx.fillStyle = '#111827';
      ctx.fillRect(bx, by, 26, 28);
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(bx, by, 26, 28);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(bx + 13, by + 16, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(bx + 13, by + 16, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 무선 마이크 & 케이블 캐비닛 (tx: 2, ty: 6..7)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(2 * 32 + 4, 6 * 32 + 4, 24, 56);
    ctx.strokeStyle = '#94a3b8';
    ctx.strokeRect(2 * 32 + 4, 6 * 32 + 4, 24, 56);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2 * 32 + 10, 6 * 32 + 14, 12, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(2 * 32 + 10, 7 * 32 + 10, 12, 8);

    // 🧪 방송실 소비품 제작대 (음료·포션 보급 바: tx: 9..11, ty: 8)
    const cx = 9 * 32 + 2;
    const cy = 8 * 32 + 2;
    const cw = 3 * 32 - 4;
    const ch = 28;
    // 매트 다크 슬레이트 캐비닛 + 메탈릭 상판 + 시안/민트 LED 라인
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx + 2, cy + 15, cw - 4, 11);
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx + 1, cy + 1, cw - 2, 13);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx + 1, cy + 1, cw - 2, 3);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(cx + 4, cy + 14, cw - 8, 2);

    // Left bay (tx: 9): 미니 냉장 쇼케이스 + 포션 3병
    ctx.fillStyle = '#082f49';
    ctx.fillRect(cx + 4, cy + 3, 24, 11);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx + 4, cy + 3, 24, 11);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.fillRect(cx + 6, cy + 4, 5, 8);
    ['#ef4444', '#f97316', '#38bdf8'].forEach((col, i) => {
      const bx = cx + 8 + i * 7;
      ctx.fillStyle = col;
      ctx.fillRect(bx, cy + 6, 4, 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bx + 1, cy + 4, 2, 2);
    });

    // Center bay (tx: 10): 디지털 연금 믹서 패드 + 맥동 글로우
    const pulse = 0.6 + 0.4 * Math.sin(Date.now() * 0.005);
    ctx.fillStyle = '#020617';
    ctx.fillRect(cx + 34, cy + 3, 24, 11);
    ctx.strokeStyle = `rgba(45, 212, 191, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx + 46, cy + 9, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(52, 211, 153, ${(0.35 + pulse * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(cx + 46, cy + 9, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx + 44, cy + 3, 4, 2);

    // Right bay (tx: 11): 구급 키트 & 황금 주문서 트레이
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx + 64, cy + 4, 12, 9);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(cx + 69, cy + 5, 2, 7);
    ctx.fillRect(cx + 66, cy + 7.5, 8, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx + 78, cy + 5, 10, 7);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx + 82, cy + 5, 2, 7);

    this.drawSharpLabel(10.5 * 32, 7.62 * 32, '🧪 소비품 제작대', {
      bgColor: '#0f172a',
      borderColor: '#2dd4bf',
      textColor: '#ccfbf1',
      fontSize: 9.5,
      paddingX: 7,
      height: 18
    });

    this.drawSharpLabel(7.5 * 32, 3.3 * 32, '🎛️ 체육관 방송실', {
      bgColor: '#0f172a',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });
  }

  drawGymLectureStage() {
    const ctx = this.ctx;
    const sx = 1 * 32;
    const sy = 10 * 32;
    const sw = 12 * 32;
    const sh = 7 * 32;

    // 무대 단차 외곽 프레임 (노란 안전 라인)
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 2, sy + 2, sw - 4, sh - 4);

    // 좌측 로열 블루/네이비 커튼 & 무대 백월 (tx: 1, ty: 10..16)
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(sx, sy, 32, sh);
    for (let cy = sy + 6; cy < sy + sh - 6; cy += 18) {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(sx + 4, cy, 24, 12);
    }

    // 동쪽 무대 계단 (tx: 13..14, ty: 11..15)
    for (let step = 0; step < 3; step++) {
      ctx.fillStyle = step % 2 === 0 ? '#b45309' : '#92400e';
      ctx.fillRect(13 * 32 + step * 11, 11 * 32, 11, 5 * 32);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.strokeRect(13 * 32 + step * 11, 11 * 32, 11, 5 * 32);
    }

    // 무대 위 모니터 스피커 (tx: 10, ty: 10 & ty: 16)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(10 * 32 + 4, 10 * 32 + 4, 24, 24);
    ctx.fillRect(10 * 32 + 4, 16 * 32 + 4, 24, 24);
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(10 * 32 + 4, 10 * 32 + 4, 24, 24);
    ctx.strokeRect(10 * 32 + 4, 16 * 32 + 4, 24, 24);

    // 중앙 레드카펫 & 강연 연단 (tx: 11, ty: 13)
    ctx.fillStyle = 'rgba(185, 28, 28, 0.55)';
    ctx.fillRect(3 * 32, 12.5 * 32, 8 * 32, 2 * 32);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(11 * 32 + 2, 13 * 32 + 2, 28, 28);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(11 * 32 + 2, 13 * 32 + 2, 28, 28);
    // 마이크 스탠드 포인트
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(11 * 32 + 12, 13 * 32 + 12, 8, 8);

    this.drawSharpLabel(7 * 32, 10.6 * 32, '🎤 강연 무대', {
      bgColor: '#7c2d12',
      borderColor: '#facc15',
      textColor: '#fef3c7',
      fontSize: 11,
      paddingX: 9,
      height: 21
    });
  }

  drawGymEquipmentStorage() {
    const ctx = this.ctx;

    // 북쪽 분리벽 (ty: 17, tx: 1..14)
    ctx.fillStyle = '#334155';
    ctx.fillRect(1 * 32, 17 * 32 + 4, 13 * 32 + 28, 24);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(1 * 32, 17 * 32, 13 * 32 + 28, 6);

    // 동쪽 분리벽 (tx: 14, ty: 18..23 / 출입구 ty: 19..21 개방)
    ctx.fillStyle = '#334155';
    ctx.fillRect(14 * 32 + 4, 18 * 32, 24, 32);
    ctx.fillRect(14 * 32 + 4, 22 * 32, 24, 2 * 32);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14 * 32 + 2, 19 * 32 - 3, 28, 4);
    ctx.fillRect(14 * 32 + 2, 22 * 32 - 1, 28, 4);

    // 공 보관 케이지 카트 (농구공·배구공·피구공, tx: 2..6, ty: 22)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(2 * 32 + 2, 22 * 32 + 2, 5 * 32 - 4, 28);
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(2 * 32 + 2, 22 * 32 + 2, 5 * 32 - 4, 28);
    const ballColors = ['#ea580c', '#facc15', '#3b82f6', '#ea580c', '#ef4444'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ballColors[i];
      ctx.beginPath();
      ctx.arc(2 * 32 + 18 + i * 30, 22 * 32 + 16, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 체육복 · 팀 조끼 랙 (tx: 2, ty: 19..20)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(2 * 32 + 4, 19 * 32 + 2, 24, 60);
    ctx.strokeStyle = '#cbd5e1';
    ctx.strokeRect(2 * 32 + 4, 19 * 32 + 2, 24, 60);
    const vestColors = ['#ef4444', '#3b82f6', '#22c55e', '#facc15'];
    for (let v = 0; v < 4; v++) {
      ctx.fillStyle = vestColors[v];
      ctx.fillRect(2 * 32 + 8, 19 * 32 + 6 + v * 13, 16, 9);
    }

    // 체조 매트 & 라바콘 적재 구역 (tx: 8..11, ty: 22)
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(8 * 32 + 4, 22 * 32 + 4, 3 * 32 - 4, 24);
    ctx.strokeStyle = '#93c5fd';
    ctx.strokeRect(8 * 32 + 4, 22 * 32 + 4, 3 * 32 - 4, 24);
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(11 * 32 + 16, 22 * 32 + 16, 9, 0, Math.PI * 2);
    ctx.fill();

    this.drawSharpLabel(7.5 * 32, 18.3 * 32, '📦 창고', {
      bgColor: '#1e293b',
      borderColor: '#fb923c',
      textColor: '#ffedd5',
      fontSize: 10.5,
      paddingX: 8,
      height: 20
    });
  }

  drawGymBasketballCourt() {
    const ctx = this.ctx;
    const cx = 18 * 32;
    const cy = 5 * 32;
    const cw = 23 * 32;
    const ch = 17 * 32;
    const midX = cx + cw / 2;
    const midY = cy + ch / 2;

    // 1. 상단 2단 응원 관람석 (ty: 3, tx: 18..40)
    ctx.fillStyle = '#78350f';
    ctx.fillRect(18 * 32, 3 * 32 + 2, 23 * 32, 28);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(18 * 32 + 2, 3 * 32 + 6, 23 * 32 - 4, 7);
    ctx.fillRect(18 * 32 + 2, 3 * 32 + 18, 23 * 32 - 4, 7);

    // 2. 농구 코트 외곽 흰색 라인 & 하프라인
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx, cy, cw, ch);

    ctx.beginPath();
    ctx.moveTo(midX, cy);
    ctx.lineTo(midX, cy + ch);
    ctx.stroke();

    // 센터 서클 + SOONGSIL 배지
    ctx.fillStyle = 'rgba(30, 58, 138, 0.78)';
    ctx.beginPath();
    ctx.arc(midX, midY, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(midX, midY, 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SOONGSIL GYM', midX, midY + 4);

    // 좌우 페인트존 (키 영역) & 3점 슛 아크
    const keyW = 4.2 * 32;
    const keyH = 5.4 * 32;
    ctx.fillStyle = 'rgba(30, 64, 175, 0.55)';
    ctx.fillRect(cx, midY - keyH / 2, keyW, keyH);
    ctx.fillRect(cx + cw - keyW, midY - keyH / 2, keyW, keyH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx, midY - keyH / 2, keyW, keyH);
    ctx.strokeRect(cx + cw - keyW, midY - keyH / 2, keyW, keyH);

    // 3점 라인 호
    ctx.beginPath();
    ctx.arc(cx + 28, midY, 190, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + cw - 28, midY, 190, Math.PI * 0.56, Math.PI * 1.44);
    ctx.stroke();

    // 좌측 & 우측 농구 골대 (tx: 17 & tx: 41, ty: 13)
    const drawHoop = (hx, facingRight) => {
      const dir = facingRight ? 1 : -1;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(hx - 12, midY - 14, 24, 28);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(hx + dir * 10 - 3, midY - 24, 6, 48);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx + dir * 20, midY, 9, 0, Math.PI * 2);
      ctx.stroke();
    };
    drawHoop(17 * 32 + 16, true);
    drawHoop(41 * 32 + 16, false);

    this.drawSharpLabel(midX, 4.4 * 32, '🏀 실내 농구 코트', {
      bgColor: '#1e3a8a',
      borderColor: '#facc15',
      textColor: '#ffffff',
      fontSize: 11,
      paddingX: 10,
      height: 21
    });
  }

  drawGymEntranceDoor() {
    const ctx = this.ctx;
    const dx = 29 * 32;
    const dy = 24 * 32;

    ctx.fillStyle = '#334155';
    ctx.fillRect(dx - 32, dy, 3 * 32, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(dx - 28, dy + 2, 1.4 * 32, 10);
    ctx.fillRect(dx + 4, dy + 2, 1.4 * 32, 10);
  }
}

if (typeof window !== 'undefined') window.GameEngine = GameEngine;
if (typeof globalThis !== 'undefined') globalThis.GameEngine = GameEngine;
