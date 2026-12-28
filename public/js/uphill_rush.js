/**
 * 🏃 언덕길 등교 챌린지 (Dynamic Pseudo-3D Uphill Sprint Mini-Game)
 * - 숭실중학교 정문 급경사 2,500m 언덕길 등교 챌린지 미니게임
 * - 🦘 [조작감 혁신] Space / W / ↑ / 점프 버튼으로 공중 점프 (장애물 뛰어넘기!)
 * - 🏎️ [시각 연출] 유사 3D 원근법 도로(Pseudo-3D Perspective) & 광속 스피드선
 * - 🏃‍♂️ [추격 연출] 옆 차선에서 가방 메고 헉헉대며 함께 달리는 라이벌 학생 NPC '철수'
 * - 🔔 [피날레 연출] 결승 300m 전 "8시 19분... 지각 10초 전!" 종소리와 학교 교문 셔터 하강
 * - 개인 기록 최고 3위 대시보드(🥇 1위, 🥈 2위, 🥉 3위) 및 체력 3칸 시스템
 * - S랭크(< 28초) 달성 시 특별 신규 칭호 [🏃 폭풍의 지각생] 영구 해금!
 */

class UphillRushGame {
  constructor() {
    this.modal = null;
    this.canvas = null;
    this.ctx = null;
    this.timerEl = null;
    this.distEl = null;
    this.heartsEl = null;
    this.overlayEl = null;

    this.isRunning = false;
    this.isPaused = false;
    this.animFrameId = null;

    // Game stats (2,500m Course)
    this.totalDistance = 2500;
    this.traveled = 0;
    this.startTime = 0;
    this.elapsedMs = 0;
    this.hearts = 3;
    this.maxHearts = 3;

    // Player state
    this.playerX = 240;
    this.playerY = 430;
    this.playerZ = 0;
    this.playerVz = 0;
    this.isJumping = false;
    this.jumpGravity = 720;
    this.playerW = 24;
    this.playerH = 30;
    this.baseSpeed = 3.1;
    this.currentSpeed = 3.1;
    this.isBoosting = false;
    this.megaBoostUntil = 0;
    this.invincibleUntil = 0;
    this.shakeTimer = 0;

    // Road definition (Pseudo-3D)
    this.horizonY = 35;
    this.roadScroll = 0;

    // Rival Student NPC ('철수')
    this.rival = {
      x: 180,
      y: 420,
      z: 0,
      vz: 0,
      isJumping: false,
      laneRatio: -0.4,
      targetLane: -0.4,
      speed: 3.1,
      stumbleTimer: 0,
      bubbleText: '늦었다! 서둘러!',
      bubbleTimer: 90
    };

    // Finale Gate & Bell
    this.finaleTriggered = false;
    this.finaleBannerTimer = 0;

    // 1. English Word Gate (영단어 게이트)
    this.wordBank = [
      { en: 'apple', ko: '사과' }, { en: 'brave', ko: '용감한' }, { en: 'future', ko: '미래' }, { en: 'library', ko: '도서관' },
      { en: 'science', ko: '과학' }, { en: 'victory', ko: '승리' }, { en: 'bridge', ko: '다리' }, { en: 'journey', ko: '여행' },
      { en: 'dream', ko: '꿈' }, { en: 'honest', ko: '정직한' }, { en: 'memory', ko: '기억' }, { en: 'forest', ko: '숲' },
      { en: 'quiet', ko: '조용한' }, { en: 'strong', ko: '강한' }, { en: 'planet', ko: '행성' }, { en: 'friend', ko: '친구' },
      { en: 'promise', ko: '약속' }, { en: 'secret', ko: '비밀' }, { en: 'wisdom', ko: '지혜' }, { en: 'courage', ko: '용기' },
      { en: 'energy', ko: '에너지' }, { en: 'garden', ko: '정원' }, { en: 'history', ko: '역사' }, { en: 'island', ko: '섬' },
      { en: 'lantern', ko: '등불' }, { en: 'miracle', ko: '기적' }, { en: 'ocean', ko: '바다' }, { en: 'present', ko: '선물' },
      { en: 'rainbow', ko: '무지개' }, { en: 'shadow', ko: '그림자' }, { en: 'sunrise', ko: '일출' }, { en: 'temple', ko: '사원' },
      { en: 'weather', ko: '날씨' }, { en: 'wonder', ko: '경이' }, { en: 'bright', ko: '밝은' }, { en: 'clever', ko: '영리한' },
      { en: 'gentle', ko: '온화한' }, { en: 'kind', ko: '친절한' }, { en: 'swift', ko: '재빠른' }, { en: 'truth', ko: '진실' }
    ];
    this.gateMilestones = [450, 950, 1450, 1950];
    this.nextGateIdx = 0;
    this.activeGate = null;
    this.gateCorrectCount = 0;
    this.gateTotalCount = 0;
    this.timeBonusMs = 0;

    // 2. Stamina & Combo System
    this.stamina = 100;
    this.maxStamina = 100;
    this.staminaExhaustedUntil = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboResetAt = 0;

    // 3. 3-Stage Progression
    this.currentStage = 1;
    this.stageBannerText = '';
    this.stageBannerTimer = 0;

    // 4. Ghost Rival
    this.schoolTop1 = null;
    this.ghostTargetMs = 28000;
    this.ghostLabel = 'S랭크 28.0초';
    this.ghostDeltaM = 0;

    // 5. New Items & Puddle Hazard
    this.hasShield = false;
    this.magnetUntil = 0;
    this.slowUntil = 0;
    this.slipDrift = 0;

    // Objects & Effects
    this.obstacles = [];
    this.particles = [];
    this.confetti = [];
    this.floatingTexts = [];
    this.speedLines = [];
    this.lastSpawnTime = 0;

    // Controls
    this.keys = { left: false, right: false, up: false, down: false, jump: false, boost: false };

    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.initDOM());
      } else {
        this.initDOM();
      }
    }
  }

  initDOM() {
    this.modal = document.getElementById('modal-uphill-rush');
    this.canvas = document.getElementById('canvas-uphill');
    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
      if (this.ctx && typeof this.ctx.roundRect !== 'function') {
        this.ctx.roundRect = function (x, y, w, h, r) {
          const radius = Array.isArray(r) ? (Number(r[0]) || 0) : (Number(r) || 0);
          const rr = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
          this.moveTo(x + rr, y);
          this.arcTo(x + w, y, x + w, y + h, rr);
          this.arcTo(x + w, y + h, x, y + h, rr);
          this.arcTo(x, y + h, x, y, rr);
          this.arcTo(x, y, x + w, y, rr);
          this.closePath();
          return this;
        };
      }
    }
    this.timerEl = document.getElementById('uphill-timer');
    this.distEl = document.getElementById('uphill-dist');
    this.heartsEl = document.getElementById('uphill-hearts');
    this.overlayEl = document.getElementById('uphill-overlay');

    const btnClose = document.getElementById('btn-close-uphill');
    if (btnClose) {
      btnClose.addEventListener('click', () => this.close());
    }

    // Touch controls
    const btnLeft = document.getElementById('btn-uphill-left');
    const btnRight = document.getElementById('btn-uphill-right');
    const btnJump = document.getElementById('btn-uphill-jump');
    const btnBoost = document.getElementById('btn-uphill-boost');

    const bindTouch = (btn, key) => {
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        if (key === 'jump') {
          this.triggerJump();
        } else {
          this.keys[key] = true;
        }
      };
      const end = (e) => {
        e.preventDefault();
        if (key !== 'jump') {
          this.keys[key] = false;
        }
      };
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
    };

    bindTouch(btnLeft, 'left');
    bindTouch(btnRight, 'right');
    bindTouch(btnJump, 'jump');
    bindTouch(btnBoost, 'boost');

    // Global keyboard listener (capture phase to intercept before game engine)
    window.addEventListener('keydown', (e) => {
      if (!this.modal || this.modal.classList.contains('hidden')) return;

      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') {
        e.stopImmediatePropagation();
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
        e.preventDefault();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
        e.preventDefault();
      } else if (e.key === ' ' || e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        this.triggerJump();
        e.preventDefault();
      } else if (e.key === 'Shift' || e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        this.keys.boost = true;
        e.preventDefault();
      } else if (e.key === 'Escape') {
        this.close();
        e.preventDefault();
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      if (!this.modal || this.modal.classList.contains('hidden')) return;

      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') {
        e.stopImmediatePropagation();
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      } else if (e.key === 'Shift' || e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        this.keys.boost = false;
      }
    }, true);
  }

  triggerJump() {
    if (!this.isJumping) {
      this.isJumping = true;
      this.playerVz = 320;
      if (window.AudioManager && typeof window.AudioManager.playJump === 'function') {
        window.AudioManager.playJump();
      }
      // Jump burst dust
      for (let i = 0; i < 5; i++) {
        this.particles.push({
          x: this.playerX + (Math.random() * 14 - 7),
          y: this.playerY + 16,
          vx: (Math.random() - 0.5) * 2.5,
          vy: Math.random() * 1.5,
          radius: Math.random() * 2 + 1,
          alpha: 0.6,
          color: '#e2e8f0'
        });
      }
    }
  }

  addFloatingText(text, x, y, color = '#facc15') {
    this.floatingTexts.push({
      text,
      x,
      y,
      alpha: 1.0,
      color,
      vy: -1.2
    });
  }

  open() {
    if (!this.modal) this.initDOM();
    if (!this.modal) return;

    this.modal.classList.remove('hidden');
    this.reset();
    this.showReadyScreen();
  }

  close() {
    this.isRunning = false;
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.modal) {
      this.modal.classList.add('hidden');
    }
  }

  reset() {
    this.traveled = 0;
    this.elapsedMs = 0;
    this.hearts = this.maxHearts;
    this.playerX = 240;
    this.playerY = 430;
    this.playerZ = 0;
    this.playerVz = 0;
    this.isJumping = false;
    this.currentSpeed = this.baseSpeed;
    this.megaBoostUntil = 0;
    this.invincibleUntil = 0;
    this.shakeTimer = 0;

    // Reset Rival
    this.rival.x = 180;
    this.rival.y = 420;
    this.rival.z = 0;
    this.rival.vz = 0;
    this.rival.isJumping = false;
    this.rival.laneRatio = -0.4;
    this.rival.targetLane = -0.4;
    this.rival.speed = this.baseSpeed;
    this.rival.stumbleTimer = 0;
    this.rival.bubbleText = '늦었다! 서둘러!';
    this.rival.bubbleTimer = 90;

    // Reset Finale
    this.finaleTriggered = false;
    this.finaleBannerTimer = 0;

    // Reset Word Gate
    this.nextGateIdx = 0;
    this.activeGate = null;
    this.gateCorrectCount = 0;
    this.gateTotalCount = 0;
    this.timeBonusMs = 0;

    // Reset Stamina & Combo
    this.stamina = this.maxStamina;
    this.staminaExhaustedUntil = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboResetAt = 0;

    // Reset 3-Stage Progression
    this.currentStage = 1;
    this.stageBannerText = '';
    this.stageBannerTimer = 0;

    // Reset New Items & Puddle Hazard
    this.hasShield = false;
    this.magnetUntil = 0;
    this.slowUntil = 0;
    this.slipDrift = 0;

    // Configure Ghost Rival Target
    const topRecs = this.getTopRecords();
    if (topRecs && topRecs[0]) {
      this.ghostTargetMs = topRecs[0];
      this.ghostLabel = `내 최고 ${(topRecs[0] / 1000).toFixed(1)}초`;
    } else if (this.schoolTop1 && this.schoolTop1.bestMs) {
      this.ghostTargetMs = this.schoolTop1.bestMs;
      this.ghostLabel = `1위 ${this.schoolTop1.name || '챔피언'} ${(this.schoolTop1.bestMs / 1000).toFixed(1)}초`;
    } else {
      this.ghostTargetMs = 28000;
      this.ghostLabel = 'S랭크 28.0초';
    }
    this.ghostDeltaM = 0;
    this.rival.bubbleText = this.ghostLabel;
    this.rival.bubbleTimer = 110;

    this.obstacles = [];
    this.particles = [];
    this.confetti = [];
    this.floatingTexts = [];
    this.speedLines = [];
    this.lastSpawnTime = 0;
    this.keys.left = false;
    this.keys.right = false;
    this.keys.boost = false;

    this.updateHUD();
  }

  updateHUD() {
    if (this.timerEl) {
      const sec = (this.elapsedMs / 1000).toFixed(2);
      this.timerEl.innerText = `${sec}초`;
    }
    if (this.distEl) {
      const dist = Math.max(0, this.totalDistance - Math.floor(this.traveled));
      this.distEl.innerText = `${dist}m`;
    }
    if (this.heartsEl) {
      let heartStr = '';
      for (let i = 0; i < this.maxHearts; i++) {
        heartStr += (i < this.hearts) ? '❤️' : '🤍';
      }
      this.heartsEl.innerText = heartStr;
    }
  }

  getPerspective(y) {
    const horizonY = this.horizonY;
    const t = Math.max(0, Math.min(1, (y - horizonY) / (500 - horizonY)));
    const p = Math.pow(t, 1.35); // quadratic perspective for steep incline
    const roadWidth = 135 + p * 265; // 135px at horizon, 400px at bottom
    const midX = 240;
    return {
      t,
      p,
      roadWidth,
      left: midX - roadWidth / 2,
      right: midX + roadWidth / 2,
      scale: 0.50 + p * 0.70
    };
  }

  getTopRecords() {
    const app = (typeof window !== 'undefined') ? window.MainApp : null;
    if (!app || !app.playerData) return [];
    let recs = app.playerData.uphillTopRecords;
    if (!Array.isArray(recs)) {
      recs = app.playerData.uphillBestTime ? [app.playerData.uphillBestTime] : [];
    }
    return recs;
  }

  formatDashboardHTML(recs, highlightIdx = -1) {
    const formatRec = (val) => val ? `${(val / 1000).toFixed(2)}초` : '-';
    const r1 = formatRec(recs[0]);
    const r2 = formatRec(recs[1]);
    const r3 = formatRec(recs[2]);

    const border1 = highlightIdx === 0 ? 'border: 2px solid #facc15; box-shadow: 0 0 10px rgba(250, 204, 21, 0.5);' : 'border: 1px solid #f59e0b;';
    const border2 = highlightIdx === 1 ? 'border: 2px solid #38bdf8; box-shadow: 0 0 10px rgba(56, 189, 248, 0.5);' : 'border: 1px solid #64748b;';
    const border3 = highlightIdx === 2 ? 'border: 2px solid #fb923c; box-shadow: 0 0 10px rgba(251, 146, 60, 0.5);' : 'border: 1px solid #78350f;';

    return `
      <div style="background: rgba(15, 23, 42, 0.85); border: 1.5px solid #334155; border-radius: 10px; padding: 10px 12px; margin: 10px 0 14px;">
        <div style="font-weight: 900; color: #38bdf8; font-size: 12.5px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
          <span>📊 개인 최고 기록 (TOP 3)</span>
          <span style="font-size: 11px; color: #94a3b8;">2,500m 정규 코스</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; text-align: center;">
          <div style="background: rgba(245, 158, 11, 0.15); ${border1} border-radius: 8px; padding: 6px 3px;">
            <div style="font-size: 11px; color: #fde047; font-weight: 800;">🥇 1위 (최고)</div>
            <div style="font-size: 13.5px; font-weight: 900; color: #fff; margin-top: 2px;">${r1}</div>
          </div>
          <div style="background: rgba(148, 163, 184, 0.15); ${border2} border-radius: 8px; padding: 6px 3px;">
            <div style="font-size: 11px; color: #cbd5e1; font-weight: 800;">🥈 2위</div>
            <div style="font-size: 13.5px; font-weight: 900; color: #fff; margin-top: 2px;">${r2}</div>
          </div>
          <div style="background: rgba(217, 119, 6, 0.15); ${border3} border-radius: 8px; padding: 6px 3px;">
            <div style="font-size: 11px; color: #fca5a5; font-weight: 800;">🥉 3위</div>
            <div style="font-size: 13.5px; font-weight: 900; color: #fff; margin-top: 2px;">${r3}</div>
          </div>
        </div>
      </div>
    `;
  }

  escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  formatClassBadgeHtml(studentId) {
    const sid = String(studentId || '').trim();
    if (/^\d{5}$/.test(sid)) {
      const grade = Number(sid[0]);
      const cls = Number(sid.slice(1, 3));
      const clsStyle = (cls >= 1 && cls <= 6) ? `cls-${cls}` : '';
      return `<span class="lb-class-badge ${clsStyle}">${grade}-${cls}반</span>`;
    }
    return sid ? `<span class="lb-class-badge">${this.escapeHtml(sid)}</span>` : '';
  }

  renderSchoolTop3HTML(payload, personalTopRecs = []) {
    const formatRec = (val) => val ? `${(val / 1000).toFixed(2)}초` : '-';
    const app = (typeof window !== 'undefined') ? window.MainApp : null;
    const isTeacher = !!(app && app.playerData && app.playerData.isTeacher);
    const mySid = String((app && app.playerData && app.playerData.studentId) || '').trim();

    let entries = Array.isArray(payload && payload.list) ? payload.list.map((e) => ({ ...e })) : [];
    let myRank = (payload && typeof payload.myRank === 'number') ? payload.myRank : -1;
    let totalCount = (payload && typeof payload.totalCount === 'number') ? payload.totalCount : entries.length;

    // Optimistic merge when a fresh personal record isn't persisted to server yet
    const localBest = (personalTopRecs && personalTopRecs[0] >= 5000) ? personalTopRecs[0] : null;
    if (!isTeacher && mySid && app && app.playerData && localBest) {
      const existing = entries.find((e) => String(e.studentId) === mySid);
      if (existing) {
        if (localBest < existing.bestMs) existing.bestMs = localBest;
      } else {
        const qualifiesForTop3 = entries.length < 3 || localBest < entries[entries.length - 1].bestMs;
        if (qualifiesForTop3) {
          entries.push({
            studentId: mySid,
            name: app.playerData.name || '나',
            level: app.playerData.level || 1,
            bestMs: localBest,
            isOnline: true
          });
          if (myRank <= 0) totalCount += 1;
        }
      }
      entries.sort((a, b) => (a.bestMs - b.bestMs) || (b.level - a.level));
      entries = entries.slice(0, 3);
      const localTopIdx = entries.findIndex((e) => String(e.studentId) === mySid);
      if (localTopIdx >= 0) myRank = localTopIdx + 1;
    }

    const podiumOrder = [
      { idx: 1, rankNum: 2, medalHtml: '<span class="lb-medal-pill lb-medal-2">🥈 2위</span>', sheenHtml: '<div class="lb-sheen-silver"></div>' },
      { idx: 0, rankNum: 1, medalHtml: '<span class="lb-medal-pill lb-medal-1"><span class="lb-crown-float">👑</span> 1위</span>', sheenHtml: '<div class="lb-sheen-gold"></div>' },
      { idx: 2, rankNum: 3, medalHtml: '<span class="lb-medal-pill lb-medal-3">🥉 3위</span>', sheenHtml: '<div class="lb-sheen-bronze"></div>' }
    ];

    const podiumCards = podiumOrder.map((cfg) => {
      const e = entries[cfg.idx];
      if (!e) {
        return `<div class="lb-podium-card empty-slot">${cfg.rankNum}위 도전자 대기중</div>`;
      }
      const isMe = !isTeacher && mySid && String(e.studentId) === mySid;
      const isFirst = cfg.rankNum === 1;
      const clsBadge = this.formatClassBadgeHtml(e.studentId);
      const safeName = this.escapeHtml(e.name || '학생');
      return `
        <div class="lb-podium-card rank-${cfg.rankNum}${isMe ? ' is-me' : ''}" style="padding: ${isFirst ? '11px 8px' : '8px 8px'};">
          ${cfg.sheenHtml}
          <div class="lb-podium-top" style="margin-bottom: 4px;">
            ${cfg.medalHtml}
            ${clsBadge}
          </div>
          <div class="lb-podium-name" style="font-size: 12.5px;">
            ${isFirst ? '<span class="lb-sparkle-a">✦</span>' : ''}
            <span>${e.isOnline ? '🟢' : '⚫'} ${safeName}</span>
            ${isFirst ? '<span class="lb-sparkle-b">✦</span>' : ''}
            ${isMe ? '<span class="lb-me-tag">나</span>' : ''}
          </div>
          <div class="lb-podium-lv" style="font-size: 13.5px; margin-top: 3px;">⏱️ ${formatRec(e.bestMs)}</div>
        </div>
      `;
    }).join('');

    const myRankText = isTeacher
      ? '👩‍🏫 교사 (제외)'
      : (myRank > 0 ? `<b style="color:#60a5fa;">${myRank}위</b> / ${totalCount}명` : (localBest ? `순위권 외 (총 ${totalCount}명)` : '아직 완주 기록 없음'));

    const myBestText = formatRec(personalTopRecs[0]);
    const dc = payload && payload.dailyChampion;
    const champLine = (dc && dc.name)
      ? `🌈 오늘 무지개 오라·말풍선 챔피언: <b style="color:#c084fc;">${this.escapeHtml(dc.name)}</b> (${formatRec(dc.bestMs)})`
      : '🌈 매일 08:00 등교 1위에게 무지개 오라·말풍선 자동 지급!';

    return `
      <div style="background: rgba(15, 23, 42, 0.88); border: 1.5px solid #334155; border-radius: 10px; padding: 10px 10px; margin: 8px 0 12px;">
        <div style="font-weight: 900; color: #fbbf24; font-size: 12.5px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between; gap: 6px;">
          <span>🏆 전교생 언덕 질주 TOP 3</span>
          <span style="font-size: 11px; color: #94a3b8;">2,500m 최단 기록</span>
        </div>
        <div class="lb-podium-grid" style="margin-bottom: 8px; gap: 7px;">${podiumCards}</div>
        <div style="background: rgba(30, 58, 138, 0.35); border: 1px solid rgba(59, 130, 246, 0.5); border-radius: 7px; padding: 6px 9px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px; font-size: 11.5px;">
          <span style="color: #e2e8f0;">📍 내 전교 순위: ${myRankText}</span>
          <span style="color: #cbd5e1;">내 최고 기록: <b style="color:#fef08a;">${myBestText}</b></span>
        </div>
        <div style="margin-top: 6px; font-size: 11px; color: #cbd5e1; text-align: center;">${champLine}</div>
      </div>
    `;
  }

  async fetchSchoolTop3(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;

    const app = (typeof window !== 'undefined') ? window.MainApp : null;
    const mySid = String((app && app.playerData && app.playerData.studentId) || '').trim();
    const topRecs = this.getTopRecords();

    try {
      const res = await fetch('/api/uphill-leaderboard?studentId=' + encodeURIComponent(mySid));
      const data = await res.json();
      const targetEl = document.getElementById(containerId);
      if (targetEl && data && data.success) {
        if (Array.isArray(data.list) && data.list[0]) {
          this.schoolTop1 = data.list[0];
        }
        targetEl.innerHTML = this.renderSchoolTop3HTML(data, topRecs);
      }
    } catch (e) {
      const targetEl = document.getElementById(containerId);
      if (targetEl) {
        targetEl.innerHTML = this.renderSchoolTop3HTML({ list: [], myRank: -1, totalCount: 0 }, topRecs);
      }
    }
  }

  getTodayKstKey() {
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }

  hasClaimedDailyReward() {
    const app = (typeof window !== 'undefined') ? window.MainApp : null;
    if (!app || !app.playerData) return false;
    const today = this.getTodayKstKey();
    if (app.playerData.uphillRewardDate === today) return true;
    const sid = app.playerData.studentId;
    if (sid) {
      try {
        if (localStorage.getItem('soongsil_uphill_reward_date_' + sid) === today) return true;
      } catch (e) {}
    }
    return false;
  }

  showReadyScreen() {
    if (!this.overlayEl) return;
    this.overlayEl.classList.remove('hidden');

    const topRecs = this.getTopRecords();
    const loadingHtml = this.renderSchoolTop3HTML({ list: [], myRank: -1, totalCount: 0 }, topRecs);
    const dailyClaimed = this.hasClaimedDailyReward();
    const rewardStatusHtml = dailyClaimed
      ? '<div style="color: #94a3b8; margin-top: 4px;">🏁 오늘 일일 보상 획득 완료 · 추가 도전은 기록 갱신/랭킹 전용</div>'
      : '<div style="color: #fcd34d; margin-top: 4px; font-weight: 700;">🎁 일일 완주 보상 (1일 1회): EXP +250 · 골드 +150G</div>';

    this.overlayEl.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.95); border: 2.5px solid #f59e0b; border-radius: 14px; padding: 18px 16px; max-width: 490px; width: 94%; box-shadow: 0 10px 30px rgba(0,0,0,0.85);">
        <div style="font-size: 30px; margin-bottom: 2px;">🏃‍♂️💨</div>
        <h2 style="margin: 0 0 4px; color: #fef08a; font-size: 19px; font-weight: 900;">언덕길 등교 챌린지</h2>
        <p style="font-size: 12px; color: #cbd5e1; margin: 0 0 8px; line-height: 1.45;">
          지각 위기! 장애물을 피하고 <b>부스터(⚡)</b>·<b>하트(💖)</b>를 챙기며 최단 시간 완주에 도전하세요!
        </p>

        <div id="uphill-school-top3-ready">${loadingHtml}</div>

        <div style="background: rgba(30, 41, 59, 0.8); border: 1px solid #475569; border-radius: 10px; padding: 9px 12px; margin-bottom: 12px; font-size: 12px; text-align: left;">
          <div style="color: #38bdf8; font-weight: 800; margin-bottom: 3px;">🎮 조작 안내:</div>
          <div style="color: #e2e8f0; line-height: 1.5;">• <b>[← →] / [A D]</b>: 좌우 이동 · <b>[Space/↑]</b>: 점프 · <b>[Shift/↓]</b>: 전력 질주(스태미나)</div>
          <div style="color: #cbd5e1; line-height: 1.45; margin-top: 2px;">• 📖 <b>영단어 게이트</b>(정답 시 부스터 & -0.5초) · 🔥 <b>점프/회피 3콤보 피버</b> · 🧲 자석 · 🛡️ 쉴드 · 💧 웅덩이</div>
          ${rewardStatusHtml}
        </div>

        <button id="btn-start-uphill" style="width: 100%; padding: 11px; font-size: 15.5px; font-weight: 900; background: linear-gradient(135deg, #f59e0b, #d97706); border: 2px solid #fbbf24; border-radius: 10px; color: #fff; cursor: pointer; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.4);">
          ▶ 챌린지 시작!
        </button>
      </div>
    `;

    const btnStart = document.getElementById('btn-start-uphill');
    if (btnStart) {
      btnStart.addEventListener('click', () => this.startCountdown());
    }

    this.fetchSchoolTop3('uphill-school-top3-ready');
  }

  startCountdown() {
    if (!this.overlayEl) return;

    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }

    let count = 3;
    this.overlayEl.innerHTML = `
      <div id="uphill-count-num" style="font-size: 80px; font-weight: 900; color: #fef08a; text-shadow: 0 0 20px #f59e0b; animation: pulse 0.5s;">${count}</div>
      <div style="font-size: 18px; color: #fff; font-weight: 800; margin-top: 10px;">준비하시고...</div>
    `;

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    this.countdownTimer = setInterval(() => {
      if (!this.modal || this.modal.classList.contains('hidden')) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
        return;
      }
      count--;
      const numEl = document.getElementById('uphill-count-num');
      if (count > 0) {
        if (numEl) numEl.innerText = count;
        if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
          window.AudioManager.playSelect();
        }
      } else if (count === 0) {
        if (numEl) {
          numEl.innerText = 'START!! 🏃';
          numEl.style.color = '#4ade80';
        }
        if (window.AudioManager && typeof window.AudioManager.playWhistle === 'function') {
          window.AudioManager.playWhistle();
        }
      } else {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
        if (!this.modal || this.modal.classList.contains('hidden')) return;
        this.overlayEl.classList.add('hidden');
        this.startGame();
      }
    }, 750);
  }

  startGame() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.reset();
    this.isRunning = true;
    this.startTime = Date.now();
    this.lastFrameTime = performance.now();
    this.loop();
  }

  loop(currentTime = performance.now()) {
    if (!this.isRunning) return;

    const dt = Math.min((currentTime - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = currentTime;

    this.update(dt);
    this.render();

    this.animFrameId = requestAnimationFrame((t) => this.loop(t));
  }

  addCombo(label, color = '#4ade80') {
    this.combo++;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    this.comboResetAt = Date.now() + 4500;
    this.stamina = Math.min(this.maxStamina, this.stamina + 15);
    this.addFloatingText(`${label} x${this.combo}`, this.playerX, this.playerY - this.playerZ - 14, color);
    if (this.combo > 0 && this.combo % 3 === 0) {
      this.megaBoostUntil = Math.max(this.megaBoostUntil, Date.now() + 2200);
      this.stamina = Math.min(this.maxStamina, this.stamina + 30);
      if (window.AudioManager && typeof window.AudioManager.playPowerup === 'function') {
        window.AudioManager.playPowerup();
      }
      this.addFloatingText('🔥 3콤보 피버 부스트!! ⚡', this.playerX, this.playerY - this.playerZ - 38, '#fde047');
    }
  }

  spawnWordGate() {
    if (!Array.isArray(this.wordBank) || this.wordBank.length < 2) return;
    const correctIdx = Math.floor(Math.random() * this.wordBank.length);
    let wrongIdx = Math.floor(Math.random() * this.wordBank.length);
    if (wrongIdx === correctIdx) wrongIdx = (correctIdx + 1) % this.wordBank.length;
    const correct = this.wordBank[correctIdx];
    const wrong = this.wordBank[wrongIdx];
    const correctSide = Math.random() < 0.5 ? 'left' : 'right';
    this.activeGate = {
      y: this.horizonY + 2,
      ko: correct.ko,
      leftWord: correctSide === 'left' ? correct.en : wrong.en,
      rightWord: correctSide === 'right' ? correct.en : wrong.en,
      correctSide,
      resolved: false
    };
  }

  update(dt) {
    const now = Date.now();
    this.elapsedMs = Math.max(0, (now - this.startTime) - this.timeBonusMs);

    const isMega = now < this.megaBoostUntil;
    const isSlowed = now < this.slowUntil;
    const canShiftBoost = this.keys.boost && !isMega && now >= this.staminaExhaustedUntil && this.stamina > 0;

    if (canShiftBoost) {
      this.stamina = Math.max(0, this.stamina - 38 * dt);
      if (this.stamina <= 0) {
        this.staminaExhaustedUntil = now + 1400;
        this.addFloatingText('숨차다! 😮‍💨', this.playerX, this.playerY - 30, '#fb923c');
      }
    } else if (!this.keys.boost || isMega || now < this.staminaExhaustedUntil) {
      this.stamina = Math.min(this.maxStamina, this.stamina + 18 * dt);
    }
    this.isBoosting = canShiftBoost;

    let targetSpeed = this.baseSpeed;
    if (isMega) {
      targetSpeed = 6.8;
    } else if (isSlowed) {
      targetSpeed = 1.9;
    } else if (canShiftBoost) {
      targetSpeed = 4.9;
    }

    this.currentSpeed += (targetSpeed - this.currentSpeed) * 0.18;
    this.traveled += this.currentSpeed * dt * 16.5;
    this.roadScroll += this.currentSpeed * 4.5;

    if (this.combo > 0 && now > this.comboResetAt) {
      this.combo = 0;
    }

    // 3-Stage Progression
    const nextStage = this.traveled >= 1800 ? 3 : (this.traveled >= 800 ? 2 : 1);
    if (nextStage !== this.currentStage) {
      this.currentStage = nextStage;
      this.stageBannerText = nextStage === 2
        ? '⛰️ 2구간: 악마의 급경사! 장애물 주의!'
        : '🔔 3구간: 지각 직전 스퍼트! 전속력!';
      this.stageBannerTimer = 130;
    }
    if (this.stageBannerTimer > 0) this.stageBannerTimer--;

    // English Word Gate Spawning & Resolution
    if (!this.activeGate && this.nextGateIdx < this.gateMilestones.length && this.traveled >= this.gateMilestones[this.nextGateIdx]) {
      this.spawnWordGate();
      this.nextGateIdx++;
    }
    if (this.activeGate) {
      this.activeGate.y += (1.15 + this.currentSpeed * 1.0) * (dt * 60);
      if (!this.activeGate.resolved && this.activeGate.y >= this.playerY - 8) {
        this.activeGate.resolved = true;
        this.gateTotalCount++;
        const playerSide = this.playerX < 240 ? 'left' : 'right';
        if (playerSide === this.activeGate.correctSide) {
          this.gateCorrectCount++;
          this.timeBonusMs += 500;
          this.megaBoostUntil = Math.max(this.megaBoostUntil, now + 2500);
          this.stamina = Math.min(this.maxStamina, this.stamina + 35);
          if (window.AudioManager && typeof window.AudioManager.playPowerup === 'function') {
            window.AudioManager.playPowerup();
          } else if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
            window.AudioManager.playSelect();
          }
          this.addFloatingText('정답! ⚡ -0.5초!', this.playerX, this.playerY - 34, '#4ade80');
          for (let s = 0; s < 10; s++) {
            this.particles.push({
              x: this.playerX + (Math.random() - 0.5) * 24,
              y: this.playerY,
              vx: (Math.random() - 0.5) * 4,
              vy: -Math.random() * 3 - 1,
              radius: 2.5, alpha: 0.95, color: '#fde047'
            });
          }
        } else {
          this.megaBoostUntil = 0;
          this.slowUntil = now + 900;
          this.currentSpeed = Math.max(2.0, this.currentSpeed * 0.55);
          if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
            window.AudioManager.playWrong();
          }
          this.addFloatingText('오답! 감속 💦', this.playerX, this.playerY - 34, '#f87171');
        }
      }
      if (this.activeGate && this.activeGate.y > 540) {
        this.activeGate = null;
      }
    }

    // 1. Player Jump Physics
    if (this.isJumping) {
      this.playerZ += this.playerVz * dt;
      this.playerVz -= this.jumpGravity * dt;
      if (this.playerZ <= 0) {
        this.playerZ = 0;
        this.playerVz = 0;
        this.isJumping = false;
        // Landing dust
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: this.playerX + (Math.random() * 14 - 7),
            y: this.playerY + 16,
            vx: (Math.random() - 0.5) * 2,
            vy: Math.random() * 1.5,
            radius: Math.random() * 2 + 1,
            alpha: 0.5,
            color: '#cbd5e1'
          });
        }
      }
    }

    // 2. Player Steering with Perspective Boundaries
    const pPersp = this.getPerspective(this.playerY);
    const steerSpeed = 320 * dt;
    if (this.keys.left) {
      this.playerX -= steerSpeed;
    }
    if (this.keys.right) {
      this.playerX += steerSpeed;
    }
    if (isSlowed && Math.abs(this.slipDrift) > 2) {
      this.playerX += this.slipDrift * dt;
      this.slipDrift *= 0.94;
    }

    const minX = pPersp.left + 16;
    const maxX = pPersp.right - 16;
    this.playerX = Math.max(minX, Math.min(maxX, this.playerX));

    // Dust particles while running
    if (Math.random() < 0.45 && !this.isJumping) {
      this.particles.push({
        x: this.playerX + (Math.random() * 10 - 5),
        y: this.playerY + 16,
        vx: (Math.random() - 0.5) * 1.5,
        vy: Math.random() * 2 + 1,
        radius: Math.random() * 2.5 + 1.5,
        alpha: 0.6,
        color: isMega ? '#38bdf8' : (this.isBoosting ? '#f59e0b' : '#cbd5e1')
      });
    }

    // 3. Dense Obstacle Spawning (paused briefly during Word Gate approach)
    const stageFactor = this.currentStage === 3 ? 45 : (this.currentStage === 2 ? 25 : 0);
    const spawnInterval = Math.max(220, 420 - stageFactor - Math.floor(this.traveled / 260) * 12);
    const gateBlocking = this.activeGate && this.activeGate.y < 290;
    if (!gateBlocking && now - this.lastSpawnTime > spawnInterval) {
      this.lastSpawnTime = now;
      this.spawnObstacleWave();
    }

    // 4. Update Obstacles with Perspective
    const isMagnet = now < this.magnetUntil;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      // Move down perspective hill
      obs.y += (obs.speed * 0.8 + this.currentSpeed * 1.35) * (dt * 60);

      const oPersp = this.getPerspective(obs.y);
      // Sine wave zigzag for soccer balls
      if (obs.type === 'soccer') {
        obs.laneRatio += Math.sin((obs.y + obs.seed) * 0.05) * 0.016;
      } else if (obs.type === 'tire') {
        obs.laneRatio += Math.cos((obs.y + obs.seed) * 0.04) * 0.012;
      }
      obs.laneRatio = Math.max(-0.85, Math.min(0.85, obs.laneRatio));

      // Calculate screen X based on road width at depth
      obs.x = 240 + obs.laneRatio * (oPersp.roadWidth / 2);
      obs.scale = oPersp.scale;

      // Magnet pull for positive items
      const isPositiveItem = obs.type === 'booster' || obs.type === 'heart' || obs.type === 'magnet' || obs.type === 'shield';
      if (isMagnet && isPositiveItem) {
        const mdx = this.playerX - obs.x;
        const mdy = this.playerY - obs.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < 210 && mdist > 4) {
          const pull = 360 * dt;
          obs.x += (mdx / mdist) * pull;
          obs.y += (mdy / mdist) * pull * 0.7;
          obs.laneRatio = Math.max(-0.9, Math.min(0.9, (obs.x - 240) / Math.max(1, oPersp.roadWidth / 2)));
        }
      }

      // Collision Check
      const dx = Math.abs(obs.x - this.playerX);
      const dy = Math.abs(obs.y - this.playerY);
      const hitRadius = ((obs.radius || 14) * obs.scale) + 12;

      if (dx < hitRadius && dy < hitRadius) {
        if (obs.type === 'booster') {
          this.megaBoostUntil = Math.max(this.megaBoostUntil, now + 2600);
          this.stamina = Math.min(this.maxStamina, this.stamina + 25);
          if (window.AudioManager && typeof window.AudioManager.playPowerup === 'function') {
            window.AudioManager.playPowerup();
          }
          this.addFloatingText('BOOST!! ⚡', this.playerX, this.playerY - 25, '#38bdf8');
          this.obstacles.splice(i, 1);
          continue;
        } else if (obs.type === 'heart') {
          if (this.hearts < this.maxHearts) {
            this.hearts++;
          }
          if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
            window.AudioManager.playSelect();
          }
          this.addFloatingText('+1 HEART 💖', this.playerX, this.playerY - 25, '#f43f5e');
          this.updateHUD();
          this.obstacles.splice(i, 1);
          continue;
        } else if (obs.type === 'magnet') {
          this.magnetUntil = now + 6000;
          if (window.AudioManager && typeof window.AudioManager.playPowerup === 'function') {
            window.AudioManager.playPowerup();
          }
          this.addFloatingText('🧲 자석 ON (6초)!', this.playerX, this.playerY - 25, '#e879f9');
          this.obstacles.splice(i, 1);
          continue;
        } else if (obs.type === 'shield') {
          this.hasShield = true;
          if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
            window.AudioManager.playSelect();
          }
          this.addFloatingText('🛡️ 쉴드 장착!', this.playerX, this.playerY - 25, '#38bdf8');
          this.obstacles.splice(i, 1);
          continue;
        } else if (obs.type === 'puddle') {
          if (this.playerZ > 14) {
            if (!obs.jumpedOver) {
              obs.jumpedOver = true;
              this.addCombo('JUMP! 🦘', '#4ade80');
            }
          } else if (now > this.invincibleUntil) {
            if (this.hasShield) {
              this.hasShield = false;
              this.invincibleUntil = now + 800;
              this.addFloatingText('🛡️ 쉴드 방어!', this.playerX, this.playerY - 25, '#38bdf8');
            } else {
              this.megaBoostUntil = 0;
              this.combo = 0;
              this.slowUntil = now + 1300;
              this.currentSpeed = 2.0;
              this.slipDrift = (Math.random() < 0.5 ? -1 : 1) * 140;
              if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
                window.AudioManager.playWrong();
              }
              this.addFloatingText('미끄덩! 💧 감속!', this.playerX, this.playerY - 25, '#38bdf8');
              for (let s = 0; s < 8; s++) {
                this.particles.push({
                  x: obs.x, y: obs.y,
                  vx: (Math.random() - 0.5) * 4,
                  vy: -Math.random() * 2.5,
                  radius: 2.5, alpha: 0.85, color: '#38bdf8'
                });
              }
            }
            this.obstacles.splice(i, 1);
            continue;
          }
        } else {
          // Harmful Obstacle
          if (this.playerZ > 14) {
            if (!obs.jumpedOver) {
              obs.jumpedOver = true;
              this.addCombo('JUMP! 🦘', '#4ade80');
              for (let s = 0; s < 4; s++) {
                this.particles.push({
                  x: obs.x, y: obs.y,
                  vx: (Math.random() - 0.5) * 3,
                  vy: (Math.random() - 0.5) * 3,
                  radius: 2, alpha: 0.8, color: '#fef08a'
                });
              }
            }
          } else if (now > this.invincibleUntil) {
            if (this.hasShield) {
              this.hasShield = false;
              this.invincibleUntil = now + 900;
              if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
                window.AudioManager.playSelect();
              }
              this.addFloatingText('🛡️ 쉴드 방어!', this.playerX, this.playerY - 25, '#38bdf8');
              for (let s = 0; s < 10; s++) {
                this.particles.push({
                  x: this.playerX, y: this.playerY,
                  vx: (Math.random() - 0.5) * 5,
                  vy: (Math.random() - 0.5) * 5,
                  radius: 3, alpha: 0.9, color: '#38bdf8'
                });
              }
              this.obstacles.splice(i, 1);
              continue;
            }
            this.combo = 0;
            this.handlePlayerHit(obs);
            this.obstacles.splice(i, 1);
            if (!this.isRunning) return;
            continue;
          }
        }
      } else if (!isPositiveItem && !obs.jumpedOver && !obs.nearMissed && obs.y > this.playerY + 12 && obs.y < this.playerY + 42 && dx >= hitRadius && dx < hitRadius + 30) {
        obs.nearMissed = true;
        this.addCombo('아슬아슬! 🔥', '#fb923c');
      }

      // Remove off-screen obstacles
      if (obs.y > 540) {
        this.obstacles.splice(i, 1);
      }
    }

    // 5. Update Rival Student NPC ('철수')
    this.updateRival(dt);

    // 6. Finale 300m Check & School Bell
    const distLeft = Math.max(0, this.totalDistance - Math.floor(this.traveled));
    if (distLeft <= 300 && !this.finaleTriggered) {
      this.finaleTriggered = true;
      this.finaleBannerTimer = 180;
      this.rival.bubbleText = '교문 닫힌다아악!! 😱';
      this.rival.bubbleTimer = 120;
      if (window.AudioManager && typeof window.AudioManager.playSchoolBell === 'function') {
        window.AudioManager.playSchoolBell();
      }
    }
    if (this.finaleBannerTimer > 0) {
      this.finaleBannerTimer--;
    }

    // 7. Update Particles, Speed Lines, Floating Texts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= dt * 1.5;
      if (p.alpha <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.alpha -= dt * 1.8;
      if (ft.alpha <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += dt * 8;
      c.rot += c.vRot;
      if (c.y > 540) this.confetti.splice(i, 1);
    }

    this.updateHUD();

    // 8. Goal In (2,500m)
    if (this.traveled >= this.totalDistance) {
      this.finishGame();
    }
  }

  updateRival(dt) {
    const r = this.rival;

    // Rival Jump Physics
    if (r.isJumping) {
      r.z += r.vz * dt;
      r.vz -= this.jumpGravity * dt;
      if (r.z <= 0) {
        r.z = 0;
        r.vz = 0;
        r.isJumping = false;
      }
    }

    // Ghost Rival paces against personal best / school #1 / S-rank
    const ghostTraveled = (this.elapsedMs / Math.max(5000, this.ghostTargetMs)) * this.totalDistance;
    this.ghostDeltaM = Math.round(ghostTraveled - this.traveled);
    let targetRivalY = Math.max(this.horizonY + 34, Math.min(478, this.playerY - (ghostTraveled - this.traveled) * 1.35));

    if (r.stumbleTimer > 0) {
      r.stumbleTimer--;
      targetRivalY = 475;
    }

    r.y += (targetRivalY - r.y) * 0.08;

    // Rival AI: Check obstacles in path and dodge or jump
    for (const obs of this.obstacles) {
      const dy = obs.y - r.y;
      const dx = Math.abs(obs.x - r.x);
      if (dy > -60 && dy < 20 && dx < 36) {
        // Danger ahead
        if (Math.random() < 0.6 && !r.isJumping) {
          // Rival jumps!
          r.isJumping = true;
          r.vz = 300;
        } else {
          // Rival steers away
          r.targetLane = obs.laneRatio > 0 ? -0.55 : 0.55;
        }
      }
    }

    r.laneRatio += (r.targetLane - r.laneRatio) * 0.08;
    const rPersp = this.getPerspective(r.y);
    r.x = 240 + r.laneRatio * (rPersp.roadWidth / 2);

    // Bubble timer
    if (r.bubbleTimer > 0) {
      r.bubbleTimer--;
    } else if (Math.random() < 0.005) {
      const shouts = ['지각이야아-!', '헉헉.. 같이 가!', '놓치지 않는다!', '살려줘-!'];
      r.bubbleText = shouts[Math.floor(Math.random() * shouts.length)];
      r.bubbleTimer = 80;
    }
  }

  spawnObstacleWave() {
    const laneRatios = [-0.68, -0.34, 0.0, 0.34, 0.68];
    const idx1 = Math.floor(Math.random() * laneRatios.length);
    this.createObstacleAtRatio(laneRatios[idx1]);

    if (Math.random() < 0.40) {
      let idx2 = Math.floor(Math.random() * laneRatios.length);
      if (idx2 === idx1) idx2 = (idx1 + 2) % laneRatios.length;
      this.createObstacleAtRatio(laneRatios[idx2]);
    }
  }

  createObstacleAtRatio(laneRatio) {
    const rand = Math.random();
    let obs = null;

    if (rand < 0.09) {
      // ⚡ Booster pad
      obs = { type: 'booster', laneRatio, y: 35, x: 240, scale: 0.5, radius: 16, speed: 1.0 };
    } else if (rand < 0.14) {
      // 💖 Heart Recovery
      obs = { type: 'heart', laneRatio, y: 35, x: 240, scale: 0.5, radius: 14, speed: 1.2 };
    } else if (rand < 0.19) {
      // 🧲 Magnet Item
      obs = { type: 'magnet', laneRatio, y: 35, x: 240, scale: 0.5, radius: 14, speed: 1.2 };
    } else if (rand < 0.24) {
      // 🛡️ Shield Item
      obs = { type: 'shield', laneRatio, y: 35, x: 240, scale: 0.5, radius: 14, speed: 1.2 };
    } else if (rand < 0.36) {
      // 💧 Slippery Rain Puddle (NO heart damage, slows & slips)
      obs = { type: 'puddle', laneRatio, y: 35, x: 240, scale: 0.5, radius: 18, speed: 1.1 };
    } else if (rand < 0.54) {
      // ⚽ Soccer Ball
      obs = { type: 'soccer', laneRatio, y: 35, x: 240, scale: 0.5, radius: 13, speed: 2.2, seed: Math.random() * 100 };
    } else if (rand < 0.72) {
      // 🏀 Basketball
      obs = { type: 'basketball', laneRatio, y: 35, x: 240, scale: 0.5, radius: 13, speed: 2.9 };
    } else if (rand < 0.85) {
      // 🛢️ Heavy Barrel
      obs = { type: 'barrel', laneRatio, y: 35, x: 240, scale: 0.5, radius: 17, speed: 1.9 };
    } else if (rand < 0.94) {
      // 🛞 Heavy Rubber Tire
      obs = { type: 'tire', laneRatio, y: 35, x: 240, scale: 0.5, radius: 15, speed: 2.4, seed: Math.random() * 100 };
    } else {
      // 🍌 Banana Peel
      obs = { type: 'banana', laneRatio, y: 35, x: 240, scale: 0.5, radius: 12, speed: 1.2 };
    }

    this.obstacles.push(obs);
  }

  spawnObstacle() {
    this.spawnObstacleWave();
  }

  handlePlayerHit(obs) {
    this.hearts--;
    this.megaBoostUntil = 0;
    this.invincibleUntil = Date.now() + 1500;
    this.currentSpeed = 1.2;
    this.shakeTimer = 15;

    if (window.AudioManager && typeof window.AudioManager.playHit === 'function') {
      window.AudioManager.playHit();
    } else if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
      window.AudioManager.playWrong();
    }

    this.addFloatingText('CRASH! 💥', this.playerX, this.playerY - 20, '#ef4444');

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 / 12) * i;
      this.particles.push({
        x: this.playerX,
        y: this.playerY,
        vx: Math.cos(angle) * (Math.random() * 3 + 2),
        vy: Math.sin(angle) * (Math.random() * 3 + 2),
        radius: Math.random() * 3 + 2,
        alpha: 0.9,
        color: '#ef4444'
      });
    }

    this.updateHUD();

    if (this.hearts <= 0) {
      this.gameOver();
    }
  }

  gameOver() {
    this.isRunning = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
      window.AudioManager.playWrong();
    }

    if (!this.overlayEl) return;
    this.overlayEl.classList.remove('hidden');

    const reached = Math.floor(this.traveled);
    const topRecs = this.getTopRecords();
    const dashboardHtml = this.formatDashboardHTML(topRecs);

    this.overlayEl.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.96); border: 2.5px solid #ef4444; border-radius: 14px; padding: 22px 18px; max-width: 420px; box-shadow: 0 10px 40px rgba(0,0,0,0.85);">
        <div style="font-size: 38px; margin-bottom: 4px;">💥😵</div>
        <h2 style="margin: 0 0 6px; color: #f87171; font-size: 20px; font-weight: 900;">언덕길에서 넘어졌습니다!</h2>
        <p style="font-size: 13px; color: #cbd5e1; margin: 0 0 10px; line-height: 1.5;">
          지킴이 선생님: <i>"어이쿠, 학생 괜찮나? 등굣길에 방심하면 순식간에 구르는 법이지! 다시 숨을 고르고 도전해보게나!"</i>
        </p>

        <div style="background: rgba(30, 41, 59, 0.8); border: 1px solid #475569; border-radius: 10px; padding: 10px; margin-bottom: 12px; font-size: 13px; color: #fcd34d;">
          🏁 도달 거리: <b>${reached}m / 2,500m</b>
        </div>

        ${dashboardHtml}

        <div style="display: flex; gap: 8px;">
          <button id="btn-uphill-retry" style="flex: 1; padding: 12px; font-size: 15px; font-weight: 900; background: linear-gradient(135deg, #f59e0b, #d97706); border: 1.5px solid #fbbf24; border-radius: 8px; color: #fff; cursor: pointer;">
            🔄 다시 도전하기
          </button>
          <button id="btn-uphill-quit" style="flex: 1; padding: 12px; font-size: 15px; font-weight: 800; background: #334155; border: 1.5px solid #64748b; border-radius: 8px; color: #cbd5e1; cursor: pointer;">
            🚪 포기하기
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-uphill-retry').addEventListener('click', () => this.startCountdown());
    document.getElementById('btn-uphill-quit').addEventListener('click', () => this.close());
  }

  finishGame() {
    this.isRunning = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    const clearTimeSec = (this.elapsedMs / 1000);
    const clearTimeStr = clearTimeSec.toFixed(2);

    let rank = 'C';
    let rankColor = '#94a3b8';
    let rankBadge = '🥉 C-RANK';
    let titleUnlocked = false;

    if (clearTimeSec < 28.0) {
      rank = 'S';
      rankColor = '#fbbf24';
      rankBadge = '🥇 S-RANK (초특급 질주!)';
      titleUnlocked = true;
    } else if (clearTimeSec < 38.0) {
      rank = 'A';
      rankColor = '#38bdf8';
      rankBadge = '🥈 A-RANK (우수 러너!)';
    } else if (clearTimeSec < 52.0) {
      rank = 'B';
      rankColor = '#4ade80';
      rankBadge = '🥉 B-RANK (완주 성공!)';
    }

    const app = (typeof window !== 'undefined') ? window.MainApp : null;
    let isNewRecord = false;
    let highlightRankIdx = -1;
    let rewardGrantedToday = false;

    if (app && app.playerData) {
      const todayKey = this.getTodayKstKey();
      const alreadyClaimedToday = this.hasClaimedDailyReward();
      if (!alreadyClaimedToday) {
        app.playerData.uphillRewardDate = todayKey;
        if (app.playerData.studentId) {
          try {
            localStorage.setItem('soongsil_uphill_reward_date_' + app.playerData.studentId, todayKey);
          } catch (e) {}
        }
        if (typeof app.addExp === 'function') app.addExp(250);
        if (typeof app.addGold === 'function') app.addGold(150);
        rewardGrantedToday = true;
      }

      if (!Array.isArray(app.playerData.uphillTopRecords)) {
        app.playerData.uphillTopRecords = app.playerData.uphillBestTime ? [app.playerData.uphillBestTime] : [];
      }
      app.playerData.uphillTopRecords.push(this.elapsedMs);
      app.playerData.uphillTopRecords.sort((a, b) => a - b);
      if (app.playerData.uphillTopRecords.length > 3) {
        app.playerData.uphillTopRecords = app.playerData.uphillTopRecords.slice(0, 3);
      }
      highlightRankIdx = app.playerData.uphillTopRecords.indexOf(this.elapsedMs);
      isNewRecord = (highlightRankIdx === 0);
      app.playerData.uphillBestTime = app.playerData.uphillTopRecords[0];
      app.playerData.uphillCleared = true;

      // 1차 퀘스트 완료 후 2차 퀘스트 [체(體)] 덕목 진행 인정
      if (app.playerData.timeCapsuleRewardClaimed) {
        if (!app.playerData.virtuePhysiqueDone) {
          app.playerData.virtuePhysiqueDone = true;
          if (typeof app.showToast === 'function') {
            app.showToast('🏃 [숭실 3대 덕목 - 체(體)] 정문 언덕길 완주! 체력 증명 완료!', 'success');
          }
        }
      }

      if (titleUnlocked) {
        if (!app.playerData.titles) app.playerData.titles = [];
        const tId = 'title_uphill_master';
        const tName = '🏃 폭풍의 지각생';
        if (!app.playerData.titles.includes(tId)) app.playerData.titles.push(tId);
        if (!app.playerData.titles.includes(tName)) app.playerData.titles.push(tName);
      }

      if (typeof app.saveProgress === 'function') app.saveProgress(true);
    }

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    this.confetti = [];
    const colors = ['#f59e0b', '#ef4444', '#38bdf8', '#4ade80', '#e879f9', '#fde047'];
    for (let i = 0; i < 75; i++) {
      this.confetti.push({
        x: Math.random() * 480,
        y: Math.random() * 120 - 50,
        vx: (Math.random() - 0.5) * 6,
        vy: Math.random() * 4 + 2,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    if (!this.overlayEl) return;
    this.overlayEl.classList.remove('hidden');

    const topRecs = this.getTopRecords();
    const initialBoardHtml = this.renderSchoolTop3HTML({ list: [], myRank: -1, totalCount: 0 }, topRecs);

    this.overlayEl.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.96); border: 2.5px solid #22c55e; border-radius: 14px; padding: 18px 16px; max-width: 490px; width: 94%; box-shadow: 0 10px 40px rgba(0,0,0,0.85);">
        <div style="font-size: 34px; margin-bottom: 2px;">🏆🎉</div>
        <h2 style="margin: 0 0 2px; color: #4ade80; font-size: 20px; font-weight: 900;">교문 통과! 오늘도 살아남았다!! 🏁</h2>
        <div style="font-size: 13.5px; color: ${rankColor}; font-weight: 900; margin-bottom: 8px;">${rankBadge}</div>

        <div style="background: rgba(30, 41, 59, 0.85); border: 1.5px solid #475569; border-radius: 10px; padding: 9px 12px; margin-bottom: 8px; font-size: 12.5px; text-align: left; line-height: 1.55;">
          <div>⏱️ 이번 완주 기록: <b style="color: #fef08a; font-size: 15.5px;">${clearTimeStr}초</b> ${isNewRecord ? '<span style="color:#ef4444; font-weight:900;">[🎉 개인 1위 신기록!]</span>' : (highlightRankIdx >= 0 ? '<span style="color:#38bdf8; font-weight:900;">[✨ 개인 TOP 3!]</span>' : '')}</div>
          <div style="font-size: 11.5px; color: #cbd5e1;">📖 영단어 게이트: <b style="color:#4ade80;">${this.gateCorrectCount}/${this.gateTotalCount} 정답</b> (-${(this.timeBonusMs / 1000).toFixed(1)}초) · 🔥 최대 콤보: <b style="color:#fb923c;">${this.maxCombo}</b></div>
          ${rewardGrantedToday
            ? '<div>🎁 일일 완주 보상 (1일 1회): <span style="color: #60a5fa;">EXP +250</span> · <span style="color: #fcd34d;">골드 +150G</span></div>'
            : '<div>🏁 기록 갱신 모드: <span style="color: #94a3b8;">오늘 완주 보상은 이미 수령했습니다 (매일 00시 초기화)</span></div>'}
          ${titleUnlocked ? '<div style="margin-top:4px; color:#fde047; font-weight:900;">🏅 [신규 칭호 해금!]: <b>[🏃 폭풍의 지각생]</b> 영구 획득!</div>' : ''}
        </div>

        <div id="uphill-school-top3-victory">${initialBoardHtml}</div>

        <div style="display: flex; gap: 8px;">
          <button id="btn-uphill-retry" style="flex: 1; padding: 11px; font-size: 14.5px; font-weight: 900; background: linear-gradient(135deg, #10b981, #059669); border: 1.5px solid #34d399; border-radius: 8px; color: #fff; cursor: pointer;">
            🔄 다시 도전하기
          </button>
          <button id="btn-uphill-quit" style="flex: 1; padding: 11px; font-size: 14.5px; font-weight: 800; background: #334155; border: 1.5px solid #64748b; border-radius: 8px; color: #cbd5e1; cursor: pointer;">
            🚪 학교로 복귀
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-uphill-retry').addEventListener('click', () => this.startCountdown());
    document.getElementById('btn-uphill-quit').addEventListener('click', () => this.close());
    setTimeout(() => this.fetchSchoolTop3('uphill-school-top3-victory'), 180);
  }

  drawItemLabel(ctx, x, y, text, textColor, borderColor, s) {
    if (s < 0.58) return;
    const fs = Math.max(9, Math.round(10.5 * s));
    ctx.font = `bold ${fs}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const pw = ctx.measureText(text).width + 10 * Math.max(0.85, s);
    const ph = fs + 5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.beginPath();
    ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 999);
    ctx.fill();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.fillText(text, x, y + 0.5);
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();

    // Screen Shake Effect when hit
    if (this.shakeTimer > 0) {
      this.shakeTimer--;
      const shakeX = (Math.random() - 0.5) * 8;
      const shakeY = (Math.random() - 0.5) * 8;
      ctx.translate(shakeX, shakeY);
    }

    // 1. 3-Stage Sky, Sun, Clouds & Distant Campus Silhouettes
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.horizonY + 12);
    if (this.currentStage === 3) {
      skyGrad.addColorStop(0, '#7f1d1d');
      skyGrad.addColorStop(0.55, '#ea580c');
      skyGrad.addColorStop(1, '#fef08a');
    } else if (this.currentStage === 2) {
      skyGrad.addColorStop(0, '#0369a1');
      skyGrad.addColorStop(0.55, '#f59e0b');
      skyGrad.addColorStop(1, '#fde68a');
    } else {
      skyGrad.addColorStop(0, '#0284c7');
      skyGrad.addColorStop(0.55, '#7dd3fc');
      skyGrad.addColorStop(1, '#fef3c7');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, this.horizonY + 6);

    // Morning Sun glow near horizon
    const sunGrad = ctx.createRadialGradient(380, 26, 3, 380, 26, 42);
    sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sunGrad.addColorStop(0.4, 'rgba(253, 224, 71, 0.45)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(380, 26, 42, 0, Math.PI * 2);
    ctx.fill();

    // Soft drifting clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    const cloudShift = (this.roadScroll * 0.04) % 520;
    for (const cx0 of [80, 290, 460]) {
      const cx = (cx0 + cloudShift) % 540 - 30;
      ctx.beginPath();
      ctx.ellipse(cx, 12, 24, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, 10, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant Soongsil Campus Silhouette & Clock Tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(150, 14, 180, 22);
    ctx.fillStyle = '#334155';
    ctx.fillRect(218, 4, 44, 14);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(240, 11, 3.2, 0, Math.PI * 2);
    ctx.fill();
    // Glowing school windows
    ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
    for (let wx = 160; wx <= 314; wx += 14) {
      if (wx >= 224 && wx <= 252) continue;
      ctx.fillRect(wx, 19, 6, 5);
    }

    // 2. Draw Pseudo-3D Perspective Road Surface
    const topPersp = this.getPerspective(this.horizonY);
    const btmPersp = this.getPerspective(h);

    // Lush Green Campus Grass Slopes on Both Sides
    const grassGrad = ctx.createLinearGradient(0, this.horizonY, 0, h);
    grassGrad.addColorStop(0, '#166534');
    grassGrad.addColorStop(0.5, '#15803d');
    grassGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.moveTo(0, this.horizonY);
    ctx.lineTo(topPersp.left, this.horizonY);
    ctx.lineTo(btmPersp.left, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, this.horizonY);
    ctx.lineTo(topPersp.right, this.horizonY);
    ctx.lineTo(btmPersp.right, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Concrete retaining walls bordering the road
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(topPersp.left - 12 * topPersp.scale, this.horizonY);
    ctx.lineTo(topPersp.left, this.horizonY);
    ctx.lineTo(btmPersp.left, h);
    ctx.lineTo(btmPersp.left - 16 * btmPersp.scale, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(topPersp.right, this.horizonY);
    ctx.lineTo(topPersp.right + 12 * topPersp.scale, this.horizonY);
    ctx.lineTo(btmPersp.right + 16 * btmPersp.scale, h);
    ctx.lineTo(btmPersp.right, h);
    ctx.closePath();
    ctx.fill();

    // Asphalt Road Trapezoid with depth gradient
    const roadGrad = ctx.createLinearGradient(0, this.horizonY, 0, h);
    roadGrad.addColorStop(0, '#334155');
    roadGrad.addColorStop(0.4, '#1e293b');
    roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(topPersp.left, this.horizonY);
    ctx.lineTo(topPersp.right, this.horizonY);
    ctx.lineTo(btmPersp.right, h);
    ctx.lineTo(btmPersp.left, h);
    ctx.closePath();
    ctx.fill();

    // Curbs & Hazard Striping on Left & Right
    for (let y = this.horizonY; y < h; y += 16) {
      const p1 = this.getPerspective(y);
      const p2 = this.getPerspective(y + 16);
      const isYellow = (Math.floor((y + this.roadScroll) / 20) % 2 === 0);
      ctx.fillStyle = isYellow ? '#eab308' : '#0f172a';
      ctx.beginPath();
      ctx.moveTo(p1.right, y);
      ctx.lineTo(p1.right + 10 * p1.scale, y);
      ctx.lineTo(p2.right + 10 * p2.scale, y + 16);
      ctx.lineTo(p2.right, y + 16);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(p1.left - 10 * p1.scale, y);
      ctx.lineTo(p1.left, y);
      ctx.lineTo(p2.left, y + 16);
      ctx.lineTo(p2.left - 10 * p2.scale, y + 16);
      ctx.fill();
    }

    // Double Center Yellow Lines in Perspective
    for (let y = this.horizonY; y < h; y += 8) {
      const p = this.getPerspective(y);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(240 - 3 * p.scale, y, 2 * p.scale, 8);
      ctx.fillRect(240 + 1 * p.scale, y, 2 * p.scale, 8);
    }

    // White Shoulder Lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topPersp.left + 8 * topPersp.scale, this.horizonY);
    ctx.lineTo(btmPersp.left + 8 * btmPersp.scale, h);
    ctx.moveTo(topPersp.right - 8 * topPersp.scale, this.horizonY);
    ctx.lineTo(btmPersp.right - 8 * btmPersp.scale, h);
    ctx.stroke();

    // Road Chevrons (▲ ▲ ▲ pointing uphill)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let y = (this.roadScroll % 100) + this.horizonY - 100; y < h; y += 100) {
      if (y < this.horizonY) continue;
      const p = this.getPerspective(y);
      const chevW = 10 * p.scale;
      const chevH = 14 * p.scale;
      // Left lane chevron
      const lx = 240 - p.roadWidth * 0.25;
      ctx.beginPath();
      ctx.moveTo(lx, y - chevH);
      ctx.lineTo(lx - chevW, y);
      ctx.lineTo(lx + chevW, y);
      ctx.closePath();
      ctx.fill();

      // Right lane chevron
      const rx = 240 + p.roadWidth * 0.25;
      ctx.beginPath();
      ctx.moveTo(rx, y - chevH);
      ctx.lineTo(rx - chevW, y);
      ctx.lineTo(rx + chevW, y);
      ctx.closePath();
      ctx.fill();
    }

    // Scrolling Roadside Ginkgo Trees & Streetlamps
    for (let y = (this.roadScroll % 95) + this.horizonY - 20; y < h + 20; y += 95) {
      if (y < this.horizonY + 8) continue;
      const p = this.getPerspective(y);
      const s = p.scale;
      const isGinkgo = (Math.floor((y - this.roadScroll) / 95) % 2 === 0);

      // Left roadside tree
      const ltx = p.left - 28 * s;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(ltx - 3 * s, y - 18 * s, 6 * s, 18 * s);
      ctx.fillStyle = isGinkgo ? '#facc15' : '#22c55e';
      ctx.beginPath();
      ctx.arc(ltx, y - 24 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isGinkgo ? '#fef08a' : '#4ade80';
      ctx.beginPath();
      ctx.arc(ltx - 3 * s, y - 27 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();

      // Right roadside streetlamp & tree
      const rtx = p.right + 28 * s;
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rtx - 3 * s, y - 18 * s, 6 * s, 18 * s);
      ctx.fillStyle = isGinkgo ? '#eab308' : '#16a34a';
      ctx.beginPath();
      ctx.arc(rtx, y - 24 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();

      // Lamp post
      const lpx = p.right + 14 * s;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(lpx - 1.5 * s, y - 34 * s, 3 * s, 34 * s);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(lpx - 4 * s, y - 34 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boost Speed Vignette & Stage 3 Urgency Border
    if (this.isBoosting || Date.now() < this.megaBoostUntil) {
      const vigGrad = ctx.createRadialGradient(w / 2, h / 2, 130, w / 2, h / 2, 320);
      vigGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      vigGrad.addColorStop(1, Date.now() < this.megaBoostUntil ? 'rgba(250, 204, 21, 0.25)' : 'rgba(56, 189, 248, 0.22)');
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (this.currentStage === 3) {
      const pulse = 0.14 + Math.sin(Date.now() / 160) * 0.08;
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    }

    // 3. Milestone Signs Along 2,500m
    const distLeft = Math.max(0, this.totalDistance - Math.floor(this.traveled));
    const milestones = [
      { at: 2000, label: '⚠️ 급경사 진입 (2,000m 남음)' },
      { at: 1500, label: '🌲 중간 능선 (1,500m 남음)' },
      { at: 1000, label: '🏛️ 본관 턱밑 고개 (1,000m 남음)' },
      { at: 500, label: '⚡ 막판 스퍼트! (500m 남음)' },
      { at: 200, label: '🔥 최종 스프린트! (200m 남음)' }
    ];

    for (const ms of milestones) {
      const diff = distLeft - ms.at;
      if (diff >= -5 && diff <= 30) {
        const signY = 120 + diff * 10;
        const p = this.getPerspective(signY);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(240 - 110 * p.scale, signY - 12 * p.scale, 220 * p.scale, 24 * p.scale);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(240 - 110 * p.scale, signY - 12 * p.scale, 220 * p.scale, 24 * p.scale);
        ctx.fillStyle = '#fef08a';
        ctx.font = `bold ${Math.max(10, 12 * p.scale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ms.label, 240, signY);
      }
    }

    // 4. 🔔 피날레 연출: 결승선 교문 셔터 & 골인선
    if (distLeft < 90) {
      const goalY = Math.max(40, 420 - (90 - distLeft) * 4.5);
      const gPersp = this.getPerspective(goalY);

      // Checkered Line
      const cellW = 16 * gPersp.scale;
      for (let rx = gPersp.left; rx < gPersp.right; rx += cellW) {
        const isBlack = (Math.floor(rx / cellW) % 2 === 0);
        ctx.fillStyle = isBlack ? '#000000' : '#ffffff';
        ctx.fillRect(rx, goalY, cellW, 12 * gPersp.scale);
      }

      // School Gate Pillars (숭실 정문 기둥)
      ctx.fillStyle = '#78350f'; // brick pillar
      ctx.fillRect(gPersp.left - 18 * gPersp.scale, goalY - 90 * gPersp.scale, 20 * gPersp.scale, 95 * gPersp.scale);
      ctx.fillRect(gPersp.right - 2 * gPersp.scale, goalY - 90 * gPersp.scale, 20 * gPersp.scale, 95 * gPersp.scale);

      // School Gate Descending Shutter Bars
      const shutterH = Math.min(65 * gPersp.scale, (90 - distLeft) * 1.5 * gPersp.scale);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gPersp.left, goalY - 85 * gPersp.scale, gPersp.roadWidth, shutterH);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2 * gPersp.scale;
      for (let barX = gPersp.left + 10; barX < gPersp.right; barX += 14 * gPersp.scale) {
        ctx.beginPath();
        ctx.moveTo(barX, goalY - 85 * gPersp.scale);
        ctx.lineTo(barX, goalY - 85 * gPersp.scale + shutterH);
        ctx.stroke();
      }

      ctx.fillStyle = '#fef08a';
      ctx.font = `bold ${Math.max(11, 13 * gPersp.scale)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('🔔 8시 19분... 지각 10초 전! 교문 셔터가 닫힙니다! 🏃💨', 240, goalY - 92 * gPersp.scale);
    }

    // 5. Render Obstacles
    for (const obs of this.obstacles) {
      const s = obs.scale;
      if (obs.type === 'booster') {
        // Glowing Neon Speed Booster Pad
        ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
        ctx.fillRect(obs.x - 22 * s, obs.y - 12 * s, 44 * s, 24 * s);
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2 * s;
        ctx.strokeRect(obs.x - 22 * s, obs.y - 12 * s, 44 * s, 24 * s);
        ctx.fillStyle = '#86efac';
        ctx.font = `bold ${Math.max(9, 12 * s)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('▲▲ BOOST ▲▲', obs.x, obs.y);
        this.drawItemLabel(ctx, obs.x, obs.y + 20 * s, '부스터', '#86efac', '#4ade80', s);
      } else if (obs.type === 'heart') {
        // 💖 Floating Recovery Heart
        ctx.font = `${Math.max(12, 20 * s)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💖', obs.x, obs.y);
        this.drawItemLabel(ctx, obs.x, obs.y + 20 * s, '회복', '#fda4af', '#fb7185', s);
      } else if (obs.type === 'magnet') {
        // 🧲 Magnet Item
        ctx.fillStyle = 'rgba(217, 70, 239, 0.35)';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 15 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2 * s;
        ctx.stroke();
        ctx.font = `${Math.max(12, 18 * s)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🧲', obs.x, obs.y);
        this.drawItemLabel(ctx, obs.x, obs.y + 22 * s, '자석', '#f5d0fe', '#e879f9', s);
      } else if (obs.type === 'shield') {
        // 🛡️ Shield Item
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 15 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2 * s;
        ctx.stroke();
        ctx.font = `${Math.max(12, 18 * s)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🛡️', obs.x, obs.y);
        this.drawItemLabel(ctx, obs.x, obs.y + 22 * s, '쉴드', '#bae6fd', '#7dd3fc', s);
      } else if (obs.type === 'puddle') {
        // 💧 Slippery Rain Puddle
        ctx.fillStyle = 'rgba(14, 165, 233, 0.55)';
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y, 22 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
        ctx.beginPath();
        ctx.ellipse(obs.x - 5 * s, obs.y - 2 * s, 7 * s, 2.5 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        this.drawItemLabel(ctx, obs.x, obs.y + 17 * s, '웅덩이', '#7dd3fc', '#38bdf8', s);
      } else if (obs.type === 'soccer') {
        // ⚽ Soccer Ball
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y + 10 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 11 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'basketball') {
        // 🏀 Basketball
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y + 10 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 11 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();

        ctx.strokeStyle = '#431407';
        ctx.lineWidth = s;
        ctx.beginPath();
        ctx.moveTo(obs.x - 11 * s, obs.y);
        ctx.lineTo(obs.x + 11 * s, obs.y);
        ctx.moveTo(obs.x, obs.y - 11 * s);
        ctx.lineTo(obs.x, obs.y + 11 * s);
        ctx.stroke();
      } else if (obs.type === 'barrel') {
        // 🛢️ Rolling Heavy Barrel
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y + 12 * s, 16 * s, 6 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.roundRect(obs.x - 16 * s, obs.y - 10 * s, 32 * s, 20 * s, [3, 3, 3, 3]);
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.5 * s;
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.fillRect(obs.x - 14 * s, obs.y - 2 * s, 28 * s, 4 * s);
      } else if (obs.type === 'tire') {
        // 🛞 Heavy Rubber Tire
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(obs.x, obs.y + 12 * s, 15 * s, 5 * s, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 13 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2 * s;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 6 * s, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.type === 'banana') {
        // 🍌 Banana Peel
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, 8 * s, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#713f12';
        ctx.fillRect(obs.x - 2 * s, obs.y, 4 * s, 3 * s);
      }
    }

    // 5.5 Render English Word Gate (Left / Right Lanes)
    if (this.activeGate) {
      const g = this.activeGate;
      const gp = this.getPerspective(g.y);
      const gs = gp.scale;
      const halfW = gp.roadWidth / 2;
      const leftCx = 240 - halfW * 0.5;
      const rightCx = 240 + halfW * 0.5;
      const gateW = Math.max(46, halfW * 0.86);
      const gateH = Math.max(20, 32 * gs);

      const drawSide = (cx, word, isLeft) => {
        ctx.fillStyle = isLeft ? 'rgba(30, 64, 175, 0.86)' : 'rgba(109, 40, 217, 0.86)';
        ctx.beginPath();
        ctx.roundRect(cx - gateW / 2, g.y - gateH, gateW, gateH, 8 * gs);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = Math.max(1.5, 2.2 * gs);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = `900 ${Math.max(11, Math.round(16 * gs))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(word, cx, g.y - gateH / 2);
      };
      drawSide(leftCx, g.leftWord, true);
      drawSide(rightCx, g.rightWord, false);

      if (!g.resolved) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(70, 42, w - 140, 30, 8);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 13.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`📖 영단어 게이트: 「${g.ko}」 → 정답 차선으로!`, w / 2, 57);
      }
    }

    // 6. 👻 Render Ghost Rival (Personal Best / School #1 / S-Rank)
    const r = this.rival;
    const rPersp = this.getPerspective(r.y);
    const rs = rPersp.scale;

    ctx.save();
    ctx.globalAlpha = 0.58;
    // Ghost aura ring
    ctx.fillStyle = 'rgba(167, 139, 250, 0.25)';
    ctx.beginPath();
    ctx.arc(r.x, r.y - r.z + 2 * rs, 19 * rs, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Rival Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + 16 * rs, 11 * rs * Math.max(0.4, 1 - r.z / 70), 5 * rs, 0, 0, Math.PI * 2);
    ctx.fill();

    const rRenderY = r.y - r.z;

    // Rival Body (Ghost tint)
    ctx.fillStyle = '#6366f1';
    ctx.beginPath();
    ctx.arc(r.x, rRenderY - 2 * rs, 8 * rs, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(r.x - 6 * rs, rRenderY + 4 * rs, 13 * rs, 12 * rs);

    // Rival Legs
    const rLegOffset = Math.sin(Date.now() / 50) * 5 * rs;
    ctx.fillStyle = '#312e81';
    ctx.fillRect(r.x - 5 * rs, rRenderY + 15 * rs, 4 * rs, 8 * rs + rLegOffset);
    ctx.fillRect(r.x + 2 * rs, rRenderY + 15 * rs, 4 * rs, 8 * rs - rLegOffset);
    ctx.restore();

    // Ghost Label Badge (dynamic width & clamped inside canvas)
    const deltaSign = this.ghostDeltaM >= 0 ? `+${this.ghostDeltaM}m` : `${this.ghostDeltaM}m`;
    const ghostTag = `👻 ${this.ghostLabel} (${deltaSign})`;
    ctx.font = 'bold 10.5px sans-serif';
    const ghostW = Math.max(96, ctx.measureText(ghostTag).width + 16);
    const ghostBx = Math.max(ghostW / 2 + 4, Math.min(w - ghostW / 2 - 4, r.x));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(ghostBx - ghostW / 2, rRenderY - 30 * rs, ghostW, 17, 5);
    ctx.fill();
    ctx.strokeStyle = '#818cf8';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#c7d2fe';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ghostTag, ghostBx, rRenderY - 30 * rs + 8.5);

    // 7. 🦘 Render Player Character (with Jump & Shadows)
    const pPersp = this.getPerspective(this.playerY);
    const isInvincible = Date.now() < this.invincibleUntil;
    const isBlinking = isInvincible && (Math.floor(Date.now() / 100) % 2 === 0);

    if (!isBlinking) {
      const pScale = pPersp.scale;

      // Ground Shadow (shrinks when high in air)
      const shadowScale = Math.max(0.35, 1 - (this.playerZ / 75));
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(this.playerX, this.playerY + 16 * pScale, 12 * pScale * shadowScale, 5 * pScale * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      const pRenderY = this.playerY - this.playerZ;

      // Mega Boost Aura
      const isMega = Date.now() < this.megaBoostUntil;
      if (isMega) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.arc(this.playerX, pRenderY + 2 * pScale, 22 * pScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Classic Student Body
      ctx.fillStyle = '#1e3a8a'; // Blue school uniform
      ctx.beginPath();
      ctx.arc(this.playerX, pRenderY - 2 * pScale, 9 * pScale, 0, Math.PI * 2); // Head
      ctx.fill();
      ctx.fillRect(this.playerX - 7 * pScale, pRenderY + 4 * pScale, 14 * pScale, 12 * pScale); // Torso

      // Running Legs Animation (or tucked jump legs in air)
      ctx.fillStyle = '#0f172a';
      if (this.isJumping) {
        // Tucked Jump Legs
        ctx.fillRect(this.playerX - 6 * pScale, pRenderY + 14 * pScale, 4 * pScale, 5 * pScale);
        ctx.fillRect(this.playerX + 2 * pScale, pRenderY + 14 * pScale, 4 * pScale, 5 * pScale);
      } else {
        const legOffset = Math.sin(Date.now() / 60) * 5 * pScale;
        ctx.fillRect(this.playerX - 6 * pScale, pRenderY + 15 * pScale, 4 * pScale, 8 * pScale + legOffset);
        ctx.fillRect(this.playerX + 2 * pScale, pRenderY + 15 * pScale, 4 * pScale, 8 * pScale - legOffset);
      }

      // Shield / Magnet / Slowed Visuals around Player
      const nowDraw = Date.now();
      if (this.hasShield) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.arc(this.playerX, pRenderY + 4 * pScale, 25 * pScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      if (nowDraw < this.magnetUntil) {
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(this.playerX, pRenderY + 4 * pScale, 29 * pScale, nowDraw / 180, nowDraw / 180 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (nowDraw < this.slowUntil) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(this.playerX, this.playerY + 15 * pScale, 16 * pScale, 6 * pScale, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Red Headband
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(this.playerX - 8 * pScale, pRenderY - 4 * pScale, 16 * pScale, 3 * pScale);
    }

    // 8. 🏎️ Optical Speed Lines (Anime Streaks during Boost)
    const isMega = Date.now() < this.megaBoostUntil;
    if (this.isBoosting || isMega) {
      ctx.strokeStyle = isMega ? 'rgba(56, 189, 248, 0.45)' : 'rgba(254, 240, 138, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const lx = Math.random() * w;
        const ly = Math.random() * h;
        const len = Math.random() * 45 + 25;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + len);
        ctx.stroke();
      }
    }

    // 9. Floating Pop-up Texts ("JUMP! 🦘", "BOOST! ⚡", "CRASH!")
    for (const ft of this.floatingTexts) {
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;
    }

    // 10. 🔔 피날레 배너: 300m 지각 10초 전 경보!
    if (this.finaleBannerTimer > 0) {
      const pulse = Math.sin(Date.now() / 80) > 0;
      ctx.fillStyle = pulse ? 'rgba(220, 38, 38, 0.92)' : 'rgba(180, 83, 9, 0.92)';
      ctx.fillRect(20, 18, w - 40, 36);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 18, w - 40, 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔔 8시 19분... 지각 10초 전! 교문 셔터가 닫힙니다! 🏃💨', w / 2, 36);
    }

    // 10.5 Compact On-Canvas HUD (Stage, Combo, Active Buffs, Stamina Bar)
    const nowHud = Date.now();
    // Top-left Stage badge
    const stageLabel = this.currentStage === 3 ? '🔔 3구간 스퍼트' : (this.currentStage === 2 ? '⛰️ 2구간 급경사' : '🌸 1구간 진입로');
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.beginPath();
    ctx.roundRect(10, 8, 108, 22, 6);
    ctx.fill();
    ctx.fillStyle = this.currentStage === 3 ? '#fca5a5' : (this.currentStage === 2 ? '#fcd34d' : '#bae6fd');
    ctx.font = 'bold 11.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stageLabel, 64, 19);

    // Top-right Combo & Active Item Badges
    let badgeX = w - 12;
    if (this.combo >= 1) {
      ctx.fillStyle = 'rgba(124, 45, 18, 0.88)';
      ctx.beginPath();
      ctx.roundRect(badgeX - 88, 8, 88, 22, 6);
      ctx.fill();
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`🔥 x${this.combo} COMBO`, badgeX - 44, 19);
      badgeX -= 94;
    }
    if (this.hasShield) {
      ctx.fillStyle = 'rgba(12, 74, 110, 0.88)';
      ctx.beginPath();
      ctx.roundRect(badgeX - 30, 8, 30, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '13px sans-serif';
      ctx.fillText('🛡️', badgeX - 15, 19);
      badgeX -= 35;
    }
    if (nowHud < this.magnetUntil) {
      const mLeft = Math.ceil((this.magnetUntil - nowHud) / 1000);
      ctx.fillStyle = 'rgba(112, 26, 117, 0.88)';
      ctx.beginPath();
      ctx.roundRect(badgeX - 46, 8, 46, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#f5d0fe';
      ctx.font = 'bold 11.5px sans-serif';
      ctx.fillText(`🧲 ${mLeft}s`, badgeX - 23, 19);
    }

    // Bottom-left Stamina Bar
    const exhausted = nowHud < this.staminaExhaustedUntil;
    const stPct = Math.max(0, Math.min(1, this.stamina / this.maxStamina));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    ctx.roundRect(10, h - 26, 122, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(14, h - 22, 114, 10, 4);
    ctx.fill();
    ctx.fillStyle = exhausted ? '#ef4444' : (stPct > 0.35 ? '#38bdf8' : '#f59e0b');
    if (stPct > 0) {
      ctx.beginPath();
      ctx.roundRect(14, h - 22, 114 * stPct, 10, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(exhausted ? '숨차는 중...' : '⚡ 스태미나', 71, h - 17);

    // Stage Transition Banner
    if (this.stageBannerTimer > 0 && this.stageBannerText) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(45, 78, w - 90, 28, 8);
      ctx.fill();
      ctx.strokeStyle = this.currentStage === 3 ? '#f87171' : '#fbbf24';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.stageBannerText, w / 2, 92);
    }

    // 11. Render Particles & Confetti
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }

    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
      ctx.restore();
    }

    ctx.restore();
  }
}

// Global instance & class exposure
if (typeof window !== 'undefined') {
  window.UphillRushGame = UphillRushGame;
  window.UphillRush = new UphillRushGame();
}
if (typeof globalThis !== 'undefined') {
  globalThis.UphillRushGame = UphillRushGame;
  globalThis.UphillRush = (typeof window !== 'undefined' && window.UphillRush) || new UphillRushGame();
}
