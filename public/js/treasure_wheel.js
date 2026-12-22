// =========================================================================
// 🎁 비밀 보물상자 · 선물 원판 (학교 축제 · 모험 보물 원판 UI · 서버 권위 추첨 연동)
// =========================================================================
(function () {
  const SLICES = [
    {
      tier: 'common', tierTag: '일반', tierBadge: '일반 선물',
      line1: '맑은 물약', line2: '', icon: '🧪',
      fillA: '#2d6a56', fillB: '#3b836b', tagBg: '#d1fae5', tagText: '#065f46', accent: '#a7f3d0',
      reward: '🧪 맑은 물약 2개 획득!'
    },
    {
      tier: 'uncommon', tierTag: '고급', tierBadge: '고급 선물',
      line1: '순간이동', line2: '주문서', icon: '📜',
      fillA: '#255c8a', fillB: '#3375ab', tagBg: '#dbeafe', tagText: '#1e40af', accent: '#bae6fd',
      reward: '📜 순간이동 주문서 1장 획득!'
    },
    {
      tier: 'common', tierTag: '일반', tierBadge: '일반 선물',
      line1: '경험치 물약', line2: '', icon: '✨',
      fillA: '#2a6f6b', fillB: '#368a85', tagBg: '#ccfbf1', tagText: '#115e59', accent: '#99f6e4',
      reward: '✨ 초소형 경험치 물약 2개 (+100 EXP) 획득!'
    },
    {
      tier: 'rare', tierTag: '희귀', tierBadge: '✨ 희귀 선물!',
      line1: '황금 보따리', line2: '', icon: '💰',
      fillA: '#5b3c88', fillB: '#744fa8', tagBg: '#f3e8ff', tagText: '#581c87', accent: '#e9d5ff',
      reward: '💰 황금 보따리! (+300G · +200 EXP)'
    },
    {
      tier: 'common', tierTag: '일반', tierBadge: '일반 선물',
      line1: '맑은 물약', line2: '', icon: '🧪',
      fillA: '#2d6a56', fillB: '#3b836b', tagBg: '#d1fae5', tagText: '#065f46', accent: '#a7f3d0',
      reward: '🧪 맑은 물약 2개 획득!'
    },
    {
      tier: 'uncommon', tierTag: '고급', tierBadge: '고급 선물',
      line1: '보너스 골드', line2: '', icon: '🪙',
      fillA: '#2a528a', fillB: '#3969ad', tagBg: '#e0f2fe', tagText: '#075985', accent: '#bae6fd',
      reward: '🪙 보너스 골드 +150G 획득!'
    },
    {
      tier: 'common', tierTag: '일반', tierBadge: '일반 선물',
      line1: '경험치 물약', line2: '', icon: '✨',
      fillA: '#2a6f6b', fillB: '#368a85', tagBg: '#ccfbf1', tagText: '#115e59', accent: '#99f6e4',
      reward: '✨ 초소형 경험치 물약 2개 (+100 EXP) 획득!'
    },
    {
      tier: 'legend', tierTag: '전설', tierBadge: '🌟 전설 선물!!',
      line1: '마력 조각', line2: '& 주문서', icon: '💎',
      fillA: '#a16207', fillB: '#ca8a04', tagBg: '#fef9c3', tagText: '#713f12', accent: '#fef08a',
      reward: '💎 신비한 마력 조각 1개 + 📜 순간이동 주문서 1장!'
    }
  ];

  const TreasureGiftWheel = {
    SLICES,
    active: false,
    spinning: false,
    hasSpun: false,
    previewMode: false,
    serverData: null,
    targetSliceIdx: 0,
    angle: 0,
    landedIndex: -1,
    lastSliceIdx: 0,
    pointerKick: 0,
    confetti: [],
    rafId: null,
    audioCtx: null,
    bound: false,
    onDoneCallback: null,

    isOpen() {
      return !!this.active;
    },

    playTick(pitch = 620) {
      if (window.AudioManager && window.AudioManager.muted) return;
      try {
        if (!this.audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.audioCtx = new AC();
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {});
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.055, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.038);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.042);
      } catch (e) {}
    },

    playFinishSound(tier) {
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
        return;
      }
      try {
        if (!this.audioCtx) return;
        const notes = tier === 'legend' ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
        notes.forEach((freq, i) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sine';
          const t = this.audioCtx.currentTime + i * 0.08;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.32);
        });
      } catch (e) {}
    },

    bindDOM() {
      if (this.bound) return;
      this.bound = true;
      const btnSpin = document.getElementById('btn-treasure-wheel-spin');
      const wheelCanvas = document.getElementById('treasure-wheel-canvas');
      const btnClose = document.getElementById('btn-close-treasure-wheel');

      if (btnSpin) {
        btnSpin.addEventListener('click', () => {
          if (this.hasSpun && !this.previewMode) {
            this.close();
            return;
          }
          this.spin();
        });
      }
      if (wheelCanvas) {
        wheelCanvas.addEventListener('click', () => {
          if (!this.spinning && (!this.hasSpun || this.previewMode)) {
            this.spin();
          }
        });
      }
      if (btnClose) {
        btnClose.addEventListener('click', () => this.close());
      }
    },

    open(opts = {}) {
      const modal = document.getElementById('modal-treasure-wheel');
      const wheelCanvas = document.getElementById('treasure-wheel-canvas');
      if (!modal || !wheelCanvas) return;
      this.bindDOM();

      this.active = true;
      this.spinning = false;
      this.hasSpun = false;
      this.landedIndex = -1;
      this.confetti = [];
      this.previewMode = !!opts.previewMode;
      this.serverData = opts.serverData || null;
      this.onDoneCallback = typeof opts.onDone === 'function' ? opts.onDone : null;

      if (this.serverData && this.serverData.wheel && Number.isInteger(this.serverData.wheel.sliceIndex)) {
        this.targetSliceIdx = ((this.serverData.wheel.sliceIndex % SLICES.length) + SLICES.length) % SLICES.length;
      } else {
        this.targetSliceIdx = this.rollPreviewSlice();
      }

      const banner = document.getElementById('treasure-wheel-result');
      const tierEl = document.getElementById('treasure-wheel-tier');
      const mainEl = document.getElementById('treasure-wheel-main');
      const subEl = document.getElementById('treasure-wheel-sub');
      const btnSpin = document.getElementById('btn-treasure-wheel-spin');

      if (banner) banner.className = 'treasure-wheel-result';
      if (tierEl) {
        tierEl.textContent = this.previewMode ? '👑 교사 미리보기 (보물상자 미소모)' : '보물상자 추가 선물';
        tierEl.style.color = '#94a3b8';
      }
      if (mainEl) mainEl.textContent = '선물 원판을 돌려 보물을 확인해 보세요!';
      if (subEl) subEl.textContent = '';
      if (btnSpin) {
        btnSpin.disabled = false;
        btnSpin.textContent = '🎁 선물 원판 돌리기';
      }

      modal.classList.remove('hidden');

      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (now) => {
        if (!this.active) return;
        this.drawWheel(now);
        this.drawConfetti();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },

    close() {
      if (!this.active) return;
      this.active = false;
      this.spinning = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this._spinRafId) {
        cancelAnimationFrame(this._spinRafId);
        this._spinRafId = null;
      }
      const modal = document.getElementById('modal-treasure-wheel');
      if (modal) modal.classList.add('hidden');
      const cb = this.onDoneCallback;
      this.onDoneCallback = null;
      if (typeof cb === 'function') {
        try { cb(); } catch (e) {}
      }
    },

    rollPreviewSlice() {
      const r = Math.random() * 100;
      if (r < 5) return 7;
      if (r < 20) return 3;
      if (r < 50) return Math.random() < 0.5 ? 1 : 5;
      const commons = [0, 2, 4, 6];
      return commons[Math.floor(Math.random() * commons.length)];
    },

    spin() {
      if (this.spinning) return;
      if (this.hasSpun && !this.previewMode) return;
      this.spinning = true;
      this.landedIndex = -1;

      if (this.previewMode) {
        this.targetSliceIdx = this.rollPreviewSlice();
      }

      const btnSpin = document.getElementById('btn-treasure-wheel-spin');
      const banner = document.getElementById('treasure-wheel-result');
      const tierEl = document.getElementById('treasure-wheel-tier');
      const mainEl = document.getElementById('treasure-wheel-main');
      const subEl = document.getElementById('treasure-wheel-sub');

      if (btnSpin) {
        btnSpin.disabled = true;
        btnSpin.textContent = '🎁 선물 원판 돌아가는 중...';
      }
      if (banner) banner.className = 'treasure-wheel-result';
      if (tierEl) {
        tierEl.textContent = '선물 추첨 중';
        tierEl.style.color = '#7dd3fc';
      }
      if (mainEl) mainEl.textContent = '과연 어떤 선물이 나올까요?';
      if (subEl) subEl.textContent = '';

      const targetIdx = this.targetSliceIdx;
      const n = SLICES.length;
      const sliceArc = (Math.PI * 2) / n;
      const desiredMod = ((-targetIdx * sliceArc) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const jitter = (Math.random() - 0.5) * sliceArc * 0.45;
      const startAngle = this.angle;
      const currentMod = ((startAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let delta = desiredMod - currentMod;
      if (delta < 0) delta += Math.PI * 2;
      const extraSpins = (5 + Math.floor(Math.random() * 2)) * Math.PI * 2;
      const endAngle = startAngle + extraSpins + delta + jitter;
      const duration = 3800;
      const t0 = performance.now();

      const step = (now) => {
        if (!this.active) return;
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 4.2);
        this.angle = startAngle + (endAngle - startAngle) * ease;

        const curIdx = ((Math.round(-this.angle / sliceArc) % n) + n) % n;
        if (curIdx !== this.lastSliceIdx) {
          this.lastSliceIdx = curIdx;
          this.pointerKick = 0.25;
          this.playTick(520 + (1 - p) * 240);
        }

        if (p < 1) {
          this._spinRafId = requestAnimationFrame(step);
        } else {
          this.spinning = false;
          this.hasSpun = true;
          this.landedIndex = targetIdx;
          const win = SLICES[targetIdx];
          const wheelMeta = (this.serverData && this.serverData.wheel) || null;
          const rewardLabel = (wheelMeta && wheelMeta.rewardText) || win.reward;
          const baseGold = (this.serverData && this.serverData.baseGold) || 200;
          const baseExp = (this.serverData && this.serverData.baseExp) || 200;

          if (banner) banner.className = `treasure-wheel-result tier-${win.tier}`;
          if (tierEl) {
            tierEl.textContent = (wheelMeta && wheelMeta.tierBadge) || win.tierBadge;
            tierEl.style.color = win.accent;
          }
          if (mainEl) mainEl.textContent = rewardLabel;
          if (subEl) {
            subEl.textContent = this.previewMode
              ? '👑 교사 미리보기 모드 (실제 보상은 지급되지 않습니다)'
              : `기본 확정 보상 (+${baseGold}G · +${baseExp} EXP)과 함께 지급 완료!`;
          }
          if (btnSpin) {
            btnSpin.disabled = false;
            btnSpin.textContent = this.previewMode ? '🎁 한 번 더 돌려보기' : '✅ 확인하고 닫기';
          }
          if (this._spinRafId) {
            this._spinRafId = null;
          }
          this.playFinishSound(win.tier);
          this.spawnConfetti(win.tier);
        }
      };
      if (this._spinRafId) cancelAnimationFrame(this._spinRafId);
      this._spinRafId = requestAnimationFrame(step);
    },

    spawnConfetti(tier) {
      const confCanvas = document.getElementById('treasure-wheel-confetti');
      if (!confCanvas || !confCanvas.parentElement) return;
      const rect = confCanvas.parentElement.getBoundingClientRect();
      confCanvas.width = Math.max(300, rect.width);
      confCanvas.height = Math.max(300, rect.height);
      const cols = tier === 'legend'
        ? ['#fde047', '#38bdf8', '#ffffff', '#fb923c']
        : (tier === 'rare' ? ['#d8b4fe', '#a855f7', '#fef08a', '#ffffff']
          : (tier === 'uncommon' ? ['#38bdf8', '#93c5fd', '#ffffff'] : ['#6ee7b7', '#34d399', '#ffffff']));
      const count = tier === 'legend' ? 80 : (tier === 'rare' ? 56 : 34);
      this.confetti = Array.from({ length: count }, () => ({
        x: confCanvas.width / 2,
        y: confCanvas.height * 0.42,
        vx: (Math.random() - 0.5) * 10,
        vy: -4 - Math.random() * 6.5,
        size: 5 + Math.random() * 4.5,
        color: cols[Math.floor(Math.random() * cols.length)],
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.22,
        life: 1
      }));
    },

    drawConfetti() {
      const confCanvas = document.getElementById('treasure-wheel-confetti');
      if (!confCanvas || this.confetti.length === 0) return;
      const cCtx = confCanvas.getContext('2d');
      cCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
      this.confetti = this.confetti.filter(p => p.life > 0.02);
      for (let i = 0; i < this.confetti.length; i++) {
        const p = this.confetti[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22;
        p.rot += p.vr;
        p.life -= 0.012;
        cCtx.save();
        cCtx.globalAlpha = p.life;
        cCtx.translate(p.x, p.y);
        cCtx.rotate(p.rot);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.58);
        cCtx.restore();
      }
    },

    drawWheel(now) {
      const wheelCanvas = document.getElementById('treasure-wheel-canvas');
      if (!wheelCanvas) return;
      const wCtx = wheelCanvas.getContext('2d');
      const W = wheelCanvas.width, H = wheelCanvas.height;
      const cx = W / 2, cy = H / 2;
      const outerR = 336;
      const trimR = 316;
      const wheelR = 304;
      const n = SLICES.length;
      const sliceArc = (Math.PI * 2) / n;

      wCtx.clearRect(0, 0, W, H);

      // 1. Warm-Oak & Cream Wooden Frame
      const woodGrad = wCtx.createLinearGradient(cx - outerR, cy - outerR, cx + outerR, cy + outerR);
      woodGrad.addColorStop(0, '#c89b6e');
      woodGrad.addColorStop(0.5, '#8c5a32');
      woodGrad.addColorStop(1, '#5c381c');
      wCtx.fillStyle = woodGrad;
      wCtx.beginPath(); wCtx.arc(cx, cy, outerR, 0, Math.PI * 2); wCtx.fill();

      wCtx.fillStyle = '#f8fafc';
      wCtx.beginPath(); wCtx.arc(cx, cy, trimR, 0, Math.PI * 2); wCtx.fill();

      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const br = (outerR + trimR) / 2;
        wCtx.fillStyle = '#fde68a';
        wCtx.beginPath(); wCtx.arc(cx + Math.cos(a) * br, cy + Math.sin(a) * br, 3.8, 0, Math.PI * 2); wCtx.fill();
      }

      // 2. Rotating Slices
      wCtx.save();
      wCtx.translate(cx, cy);
      wCtx.rotate(this.angle);

      for (let i = 0; i < n; i++) {
        const s = SLICES[i];
        const midA = i * sliceArc - Math.PI / 2;
        const startA = midA - sliceArc / 2;
        const endA = midA + sliceArc / 2;
        const isWinner = (!this.spinning && this.landedIndex === i);

        wCtx.beginPath();
        wCtx.moveTo(0, 0);
        wCtx.arc(0, 0, wheelR, startA, endA);
        wCtx.closePath();

        const sg = wCtx.createRadialGradient(0, 0, 50, 0, 0, wheelR);
        sg.addColorStop(0, s.fillA);
        sg.addColorStop(1, s.fillB);
        wCtx.fillStyle = sg;
        wCtx.fill();

        if (isWinner) {
          wCtx.save();
          wCtx.clip();
          const pulse = 0.14 + 0.10 * Math.sin(now * 0.007);
          wCtx.fillStyle = `rgba(255, 255, 255, ${pulse.toFixed(2)})`;
          wCtx.fillRect(-wheelR, -wheelR, wheelR * 2, wheelR * 2);
          wCtx.restore();
        }

        wCtx.strokeStyle = isWinner ? '#ffffff' : 'rgba(248, 250, 252, 0.52)';
        wCtx.lineWidth = isWinner ? 4.5 : 2.2;
        wCtx.beginPath();
        wCtx.moveTo(0, 0);
        wCtx.arc(0, 0, wheelR, startA, endA);
        wCtx.closePath();
        wCtx.stroke();

        // Upright tangential slice text (no counts/numbers on slices)
        wCtx.save();
        wCtx.rotate(midA + Math.PI / 2);

        const pillW = 64, pillH = 23;
        wCtx.fillStyle = s.tagBg;
        wCtx.beginPath();
        wCtx.roundRect(-pillW / 2, -274, pillW, pillH, 11.5);
        wCtx.fill();
        wCtx.fillStyle = s.tagText;
        wCtx.font = '800 14px "Pretendard", "Malgun Gothic", sans-serif';
        wCtx.textAlign = 'center';
        wCtx.textBaseline = 'middle';
        wCtx.fillText(s.tierTag, 0, -262.5);

        wCtx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        wCtx.beginPath(); wCtx.arc(0, -206, 29, 0, Math.PI * 2); wCtx.fill();
        wCtx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
        wCtx.lineWidth = 1.8;
        wCtx.stroke();
        wCtx.font = '33px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
        wCtx.fillText(s.icon, 0, -204);

        wCtx.shadowColor = 'rgba(15, 23, 42, 0.55)';
        wCtx.shadowBlur = 4;
        wCtx.fillStyle = '#ffffff';
        if (s.line2) {
          wCtx.font = '800 17.5px "Pretendard", "Malgun Gothic", sans-serif';
          wCtx.fillText(s.line1, 0, -153);
          wCtx.fillStyle = s.accent;
          wCtx.font = '800 14.5px "Pretendard", "Malgun Gothic", sans-serif';
          wCtx.fillText(s.line2, 0, -131);
        } else {
          wCtx.font = '800 19px "Pretendard", "Malgun Gothic", sans-serif';
          wCtx.fillText(s.line1, 0, -142);
        }
        wCtx.shadowBlur = 0;

        wCtx.restore();
      }

      for (let i = 0; i < n; i++) {
        const a = i * sliceArc - Math.PI / 2 - sliceArc / 2;
        const px = Math.cos(a) * (wheelR - 5);
        const py = Math.sin(a) * (wheelR - 5);
        wCtx.fillStyle = '#f8fafc';
        wCtx.beginPath(); wCtx.arc(px, py, 5.5, 0, Math.PI * 2); wCtx.fill();
        wCtx.strokeStyle = '#64748b'; wCtx.lineWidth = 1.6; wCtx.stroke();
      }
      wCtx.restore();

      // 3. Center Gift Hub
      const hubR = 58;
      wCtx.fillStyle = 'rgba(15, 23, 42, 0.38)';
      wCtx.beginPath(); wCtx.arc(cx, cy + 4, hubR + 5, 0, Math.PI * 2); wCtx.fill();
      wCtx.fillStyle = '#f8fafc';
      wCtx.beginPath(); wCtx.arc(cx, cy, hubR, 0, Math.PI * 2); wCtx.fill();
      const hubInner = wCtx.createLinearGradient(cx - hubR, cy - hubR, cx + hubR, cy + hubR);
      hubInner.addColorStop(0, '#38bdf8');
      hubInner.addColorStop(1, '#1d4ed8');
      wCtx.fillStyle = hubInner;
      wCtx.beginPath(); wCtx.arc(cx, cy, hubR - 7, 0, Math.PI * 2); wCtx.fill();
      wCtx.textAlign = 'center'; wCtx.textBaseline = 'middle';
      wCtx.font = '40px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
      wCtx.fillText('🎁', cx, cy + 2);

      // 4. Sky-Blue Festival Flag Pointer
      this.pointerKick *= 0.76;
      wCtx.save();
      wCtx.translate(cx, 30);
      wCtx.rotate(-this.pointerKick);
      wCtx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      wCtx.beginPath(); wCtx.moveTo(-18, -8); wCtx.lineTo(18, -8); wCtx.lineTo(0, 46); wCtx.closePath(); wCtx.fill();
      wCtx.fillStyle = '#38bdf8';
      wCtx.strokeStyle = '#f8fafc';
      wCtx.lineWidth = 3.5;
      wCtx.beginPath(); wCtx.moveTo(-18, -12); wCtx.lineTo(18, -12); wCtx.lineTo(0, 44); wCtx.closePath();
      wCtx.fill(); wCtx.stroke();
      wCtx.fillStyle = '#ffffff';
      wCtx.beginPath(); wCtx.arc(0, 2, 6, 0, Math.PI * 2); wCtx.fill();
      wCtx.restore();
    }
  };

  window.TreasureGiftWheel = TreasureGiftWheel;
})();
