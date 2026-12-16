// =========================================================================
// 🔭 하늘쉼터 전망 망원경 — 서→동 캠퍼스 자동 전경 감상 렌더러 (고정 화각 · 좌↔우 자동 왕복)
// =========================================================================
(function () {
  const W = 1280;
  const H = 720;
  const FIXED_ZOOM = 1.22;
  const CYCLE_SEC = 22.0; // 좌 → 우 → 좌 부드러운 왕복 주기 (초)
  const CAM = { x: -26, y: 8, z: 58, fov: 675, horizonY: 214, pitch: 0.046 };

  const LANDMARKS = [
    { wx: 140, wy: -140, wz: 40, text: '🏫 숭실고등학교', color: '#34d399' },
    { wx: 224, wy: -84,  wz: 12, text: '🏟️ 야외 스탠드', color: '#60a5fa' },
    { wx: 105, wy: -8,   wz: 22, text: '🏀 체육관 (옥상주차장)', color: '#fbbf24' },
    { wx: 223, wy: 2,    wz: 7,  text: '⚽ 축구장', color: '#4ade80' },
    { wx: 340, wy: 8,    wz: 7,  text: '🏀 농구·풋살장', color: '#2dd4bf' },
    { wx: 418, wy: 12,   wz: 40, text: '🏛️ 숭실중학교 본관', color: '#93c5fd' },
    { wx: 348, wy: 86,   wz: 19, text: '🏛️ 숭실역사관', color: '#c4b5fd' },
    { wx: 46,  wy: -130, wz: 33, text: '🌉 구름다리', color: '#38bdf8' }
  ];

  const clouds = Array.from({ length: 9 }, (_, i) => ({
    x: i * 195 - 120,
    y: 42 + (i % 3) * 32 + ((i * 17) % 12),
    scale: 0.72 + (i % 4) * 0.24,
    speed: 0.11 + (i % 3) * 0.055
  }));

  const birds = Array.from({ length: 6 }, (_, i) => ({
    x: 160 + i * 180,
    y: 108 + (i % 3) * 28,
    phase: i * 1.35,
    speed: 0.42 + (i % 2) * 0.18
  }));

  const precip = Array.from({ length: 185 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    v: 3 + Math.random() * 4.5,
    r: 1.1 + Math.random() * 1.9,
    drift: (Math.random() - 0.5) * 1.1,
    rot: Math.random() * Math.PI * 2
  }));

  const droplets = Array.from({ length: 16 }, () => ({
    x: 60 + Math.random() * (W - 120),
    y: 40 + Math.random() * (H - 80),
    r: 2.5 + Math.random() * 4.2
  }));

  const stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * (W + 400) - 200,
    y: Math.random() * 215,
    r: 0.6 + Math.random() * 1.5,
    tw: Math.random() * Math.PI * 2
  }));

  const soccerPlayers = Array.from({ length: 12 }, (_, i) => ({
    u: 0.18 + (i % 6) * 0.125,
    v: 0.22 + Math.floor(i / 6) * 0.52,
    team: i < 6 ? '#f8fafc' : '#fb923c',
    phase: i * 0.85
  }));

  const SkyShelterPanorama = {
    active: false,
    rafId: null,
    canvas: null,
    ctx: null,
    showLabels: true,
    sweepStart: 0,
    panX: 0,
    panY: 0,
    onCloseCallback: null,
    bound: false,

    isOpen() {
      return !!this.active;
    },

    getLiveAtmosphere() {
      const cw = window.CampusWeather;
      const wId = (cw && cw.current) ? cw.current : 'sunny';
      const wMeta = (cw && typeof cw.getMeta === 'function') ? cw.getMeta() : null;
      const hr = new Date().getHours();

      let time = 'day';
      if (wId === 'starry') {
        time = 'night';
      } else if (wId === 'sunset' || wId === 'autumn') {
        time = 'sunset';
      } else if (hr >= 20 || hr < 6) {
        time = 'night';
      } else if (hr >= 17 && hr < 20) {
        time = 'sunset';
      } else if (hr >= 6 && hr < 9) {
        time = 'morning';
      }

      let weather = 'clear';
      if (wId === 'rain' || wId === 'thunder') weather = 'rain';
      else if (wId === 'snow') weather = 'snow';
      else if (wId === 'forsythia') weather = 'forsythia';
      else if (wId === 'autumn') weather = 'autumn';
      else if (wId === 'rainbow') weather = 'rainbow';

      return {
        time,
        weather,
        weatherId: wId,
        isThunder: wId === 'thunder',
        isStarry: wId === 'starry',
        badgeText: wMeta ? `${wMeta.icon || '☀️'} ${wMeta.shortName || wMeta.name || '맑음'}` : '☀️ 맑음'
      };
    },

    bindDOM() {
      if (this.bound) return;
      this.bound = true;
      const btnClose = document.getElementById('btn-sky-panorama-close');
      if (btnClose) {
        btnClose.addEventListener('click', () => this.close());
      }
      const btnLabels = document.getElementById('btn-sky-panorama-labels');
      if (btnLabels) {
        btnLabels.addEventListener('click', () => {
          this.showLabels = !this.showLabels;
          btnLabels.classList.toggle('active', this.showLabels);
          btnLabels.textContent = this.showLabels ? '🏷️ 랜드마크 ON' : '🏷️ 랜드마크 OFF';
        });
      }
    },

    open(opts = {}) {
      const modal = document.getElementById('modal-sky-panorama');
      const canvas = document.getElementById('sky-panorama-canvas');
      if (!modal || !canvas) return;
      this.bindDOM();

      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onCloseCallback = typeof opts.onClose === 'function' ? opts.onClose : null;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.active = true;
      this.sweepStart = performance.now();
      modal.classList.remove('hidden');

      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (now) => {
        if (!this.active) return;
        this.renderFrame(now);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },

    close() {
      if (!this.active) return;
      this.active = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const modal = document.getElementById('modal-sky-panorama');
      if (modal) modal.classList.add('hidden');
      const cb = this.onCloseCallback;
      this.onCloseCallback = null;
      if (typeof cb === 'function') {
        try { cb(); } catch (e) {}
      }
    },

    project(wx, wy, wz = 0) {
      const dx = wx - CAM.x;
      const dy = wy - CAM.y;
      const dz = wz - CAM.z;
      const depth = Math.max(8, dx);
      const sx = W * 0.50 + (dy / depth) * CAM.fov;
      const sy = CAM.horizonY - (dz / depth) * CAM.fov + CAM.pitch * depth * 0.075;
      const scale = CAM.fov / depth;
      return { x: sx, y: sy, scale, depth };
    },

    poly(pts, fill, stroke, lw = 1) {
      const ctx = this.ctx;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
        else ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    },

    quad3D(x1, y1, x2, y2, z, fill, stroke, lw = 1) {
      this.poly([
        this.project(x1, y1, z),
        this.project(x2, y1, z),
        this.project(x2, y2, z),
        this.project(x1, y2, z)
      ], fill, stroke, lw);
    },

    line3D(x1, y1, z1, x2, y2, z2, stroke, lw = 1.2) {
      const ctx = this.ctx;
      const p1 = this.project(x1, y1, z1);
      const p2 = this.project(x2, y2, z2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    },

    drawBuilding3D(x1, x2, y1, y2, zBase, zTop, opts, atm) {
      const {
        roof = '#229968',
        roofTrim = '#cbd5e1',
        westWall = '#e2e8f0',
        sideWall = '#cbd5e1',
        stroke = 'rgba(15,23,42,0.42)',
        windows = true,
        floors = 4,
        sideCols = 8,
        westCols = 4,
        nightLit = false,
        parapet = true,
        snowDust = false
      } = opts;

      const drawSouth = y2 < CAM.y;
      const drawNorth = y1 > CAM.y;
      this.quad3D(x1 + 3, y1 + 4, x2 + 9, y2 + 9, zBase + 0.08, 'rgba(2, 6, 23, 0.24)');

      if (drawSouth || drawNorth) {
        const yFace = drawSouth ? y2 : y1;
        this.poly([
          this.project(x1, yFace, zBase),
          this.project(x2, yFace, zBase),
          this.project(x2, yFace, zTop),
          this.project(x1, yFace, zTop)
        ], sideWall, stroke, 1);
        for (let f = 1; f < floors; f++) {
          const zf = zBase + ((zTop - zBase) * f) / floors;
          this.line3D(x1, yFace, zf, x2, yFace, zf, 'rgba(15, 23, 42, 0.16)', 0.9);
        }
        if (windows) {
          const h = zTop - zBase;
          for (let r = 0; r < floors; r++) {
            const zb = zBase + h * (0.14 + (r / floors) * 0.78);
            const zt = zb + (h / floors) * 0.48;
            for (let c = 0; c < sideCols; c++) {
              const xa = x1 + (x2 - x1) * (0.04 + (c / sideCols) * 0.92);
              const xb = xa + ((x2 - x1) / sideCols) * 0.66;
              const lit = nightLit && ((r * 7 + c * 11) % 4 !== 0);
              const winCol = lit
                ? 'rgba(254, 240, 138, 0.90)'
                : (atm.time === 'night' ? 'rgba(15, 23, 42, 0.85)' : (atm.time === 'sunset' ? 'rgba(124, 45, 18, 0.55)' : 'rgba(30, 58, 95, 0.68)'));
              this.poly([
                this.project(xa, yFace, zb),
                this.project(xb, yFace, zb),
                this.project(xb, yFace, zt),
                this.project(xa, yFace, zt)
              ], winCol);
            }
          }
        }
      }

      {
        this.poly([
          this.project(x1, y1, zBase),
          this.project(x1, y2, zBase),
          this.project(x1, y2, zTop),
          this.project(x1, y1, zTop)
        ], westWall, stroke, 1);
        for (let f = 1; f < floors; f++) {
          const zf = zBase + ((zTop - zBase) * f) / floors;
          this.line3D(x1, y1, zf, x1, y2, zf, 'rgba(15, 23, 42, 0.14)', 0.9);
        }
        if (windows) {
          const h = zTop - zBase;
          for (let r = 0; r < floors; r++) {
            const zb = zBase + h * (0.14 + (r / floors) * 0.78);
            const zt = zb + (h / floors) * 0.46;
            for (let c = 0; c < westCols; c++) {
              const ya = y1 + (y2 - y1) * (0.08 + (c / westCols) * 0.84);
              const yb = ya + ((y2 - y1) / westCols) * 0.60;
              const lit = nightLit && ((r * 5 + c * 9) % 3 !== 0);
              const winCol = lit
                ? 'rgba(253, 224, 71, 0.92)'
                : (atm.time === 'night' ? 'rgba(15, 23, 42, 0.86)' : 'rgba(30, 58, 95, 0.64)');
              this.poly([
                this.project(x1, ya, zb),
                this.project(x1, yb, zb),
                this.project(x1, yb, zt),
                this.project(x1, ya, zt)
              ], winCol);
            }
          }
        }
      }

      if (parapet) {
        this.quad3D(x1, y1, x2, y2, zTop, roofTrim, stroke, 1.0);
        this.quad3D(x1 + 1.4, y1 + 1.4, x2 - 1.4, y2 - 1.4, zTop + 0.2, roof, 'rgba(15,23,42,0.22)', 0.8);
      } else {
        this.quad3D(x1, y1, x2, y2, zTop, roof, stroke, 1.0);
      }
      if (snowDust) {
        this.quad3D(x1 + 1.5, y1 + 1.5, x2 - 1.5, y2 - 1.5, zTop + 0.35, 'rgba(241, 245, 249, 0.42)');
      }
    },

    drawTree3D(wx, wy, wz, size, type, atm) {
      const ctx = this.ctx;
      const p = this.project(wx, wy, wz);
      const r = Math.max(2.2, p.scale * 2.35 * size);
      const night = atm.time === 'night';
      const sunset = atm.time === 'sunset';
      const snow = atm.weather === 'snow';
      const autumn = atm.weather === 'autumn';

      ctx.fillStyle = 'rgba(2, 6, 23, 0.26)';
      ctx.beginPath(); ctx.ellipse(p.x + r * 0.32, p.y + r * 0.14, r * 0.95, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = night ? '#231c18' : '#573a2b';
      ctx.fillRect(p.x - r * 0.14, p.y - r * 0.85, r * 0.28, r * 0.92);

      if (type === 'pine') {
        const dark = night ? '#0c271d' : (sunset ? '#1f442a' : '#14532d');
        const mid  = night ? '#12392b' : (sunset ? '#2f5f35' : '#1e6b3a');
        const hi   = snow ? '#e2e8f0' : (night ? '#1c4d3b' : (sunset ? '#5e7a3d' : '#359454'));
        for (let tier = 0; tier < 3; tier++) {
          const ty = p.y - r * (0.72 + tier * 0.55);
          const tw = r * (1.05 - tier * 0.24);
          const th = r * 0.78;
          ctx.fillStyle = tier === 0 ? dark : (tier === 1 ? mid : hi);
          ctx.beginPath(); ctx.moveTo(p.x, ty - th); ctx.lineTo(p.x - tw, ty); ctx.lineTo(p.x + tw, ty); ctx.closePath(); ctx.fill();
        }
      } else {
        const base = autumn ? '#9a3412' : (night ? '#0f2d22' : (sunset ? '#28522d' : '#186335'));
        const mid  = autumn ? '#c2410c' : (night ? '#164232' : (sunset ? '#4a7538' : '#258046'));
        const top  = snow ? '#e2e8f0' : (autumn ? '#f97316' : (night ? '#1e5440' : (sunset ? '#848f41' : '#3ea35d')));
        ctx.fillStyle = base; ctx.beginPath(); ctx.arc(p.x + r * 0.25, p.y - r * 1.05, r * 0.82, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = mid;  ctx.beginPath(); ctx.arc(p.x - r * 0.22, p.y - r * 1.18, r * 0.84, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = top;  ctx.beginPath(); ctx.arc(p.x - r * 0.10, p.y - r * 1.48, r * 0.56, 0, Math.PI * 2); ctx.fill();
      }
    },

    drawCar3D(wx, wy, wz, color, alongEast = true, isBus = false) {
      const dx = isBus ? (alongEast ? 6.4 : 2.5) : (alongEast ? 3.2 : 1.75);
      const dy = isBus ? (alongEast ? 2.5 : 6.4) : (alongEast ? 1.75 : 3.2);
      const hBody = isBus ? 2.2 : 1.0;
      const hCab  = isBus ? 3.2 : 1.8;
      const p = this.project(wx, wy, wz);
      if (p.scale < 0.75) return;
      this.quad3D(wx - dx + 0.5, wy - dy + 0.7, wx + dx + 1.0, wy + dy + 1.0, wz + 0.05, 'rgba(2, 6, 23, 0.34)');
      this.quad3D(wx - dx, wy - dy, wx + dx, wy + dy, wz + hBody, color, 'rgba(15,23,42,0.55)', 0.65);
      this.quad3D(
        wx - dx * (isBus ? 0.88 : 0.55),
        wy - dy * (isBus ? 0.82 : 0.68),
        wx + dx * (isBus ? 0.88 : 0.55),
        wy + dy * (isBus ? 0.82 : 0.68),
        wz + hCab,
        isBus ? '#dbeafe' : '#e2e8f0',
        'rgba(15,23,42,0.45)',
        0.5
      );
    },

    drawArchedCorridorY(x1, x2, yStart, yEnd, zBase, archH, segments, colA, colB) {
      const dy = (yEnd - yStart) / segments;
      const xm = (x1 + x2) / 2;
      const hw = (x2 - x1) / 2;
      for (let i = 0; i < segments; i++) {
        const ya = yStart + i * dy;
        const yb = ya + dy;
        const strips = [
          [-1.0, -0.5, 0.0, 0.72, i % 2 === 0 ? colA : colB],
          [-0.5,  0.0, 0.72, 1.0, i % 2 === 0 ? colB : '#e0f2fe'],
          [ 0.0,  0.5, 1.0, 0.72, i % 2 === 0 ? colA : colB],
          [ 0.5,  1.0, 0.72, 0.0, i % 2 === 0 ? '#1e3a8a' : colA]
        ];
        for (let j = 0; j < strips.length; j++) {
          const [u1, u2, h1, h2, fill] = strips[j];
          this.poly([
            this.project(xm + hw * u1, ya, zBase + archH * h1),
            this.project(xm + hw * u2, ya, zBase + archH * h2),
            this.project(xm + hw * u2, yb, zBase + archH * h2),
            this.project(xm + hw * u1, yb, zBase + archH * h1)
          ], fill, 'rgba(15,23,42,0.22)', 0.5);
        }
      }
    },

    getSkyPalette(atm) {
      if (atm.time === 'morning') {
        return { top: '#1d6fb8', mid: '#60a5fa', low: '#fed7aa', sunX: 985, sunY: 162, sunCol: '#fef08a', mtnFar: '#6b7c93', mtnMid: '#52657c', mtnNear: '#3f5968', haze: 'rgba(254, 215, 170, 0.24)', tint: 'rgba(254, 243, 199, 0.06)' };
      }
      if (atm.time === 'sunset') {
        return { top: '#17133b', mid: '#9d174d', low: '#fb923c', sunX: 945, sunY: 184, sunCol: '#fde047', mtnFar: '#54234a', mtnMid: '#3f1d3b', mtnNear: '#2d1a33', haze: 'rgba(251, 146, 60, 0.28)', tint: 'rgba(251, 146, 60, 0.10)' };
      }
      if (atm.time === 'night') {
        return { top: '#020617', mid: '#0c1528', low: '#1e293b', sunX: 960, sunY: 102, sunCol: '#f8fafc', mtnFar: '#0d1526', mtnMid: '#111c32', mtnNear: '#142038', haze: 'rgba(15, 23, 42, 0.42)', tint: 'rgba(15, 23, 42, 0.22)' };
      }
      return { top: '#0369a1', mid: '#38bdf8', low: '#dbeafe', sunX: 940, sunY: 98, sunCol: '#fef9c3', mtnFar: '#6d8299', mtnMid: '#536e82', mtnNear: '#3e6268', haze: 'rgba(219, 234, 254, 0.24)', tint: 'rgba(255, 255, 255, 0)' };
    },

    drawSkyAndBukhansan(now, atm) {
      const ctx = this.ctx;
      const pal = this.getSkyPalette(atm);
      const skyGrad = ctx.createLinearGradient(0, -140, 0, CAM.horizonY + 30);
      skyGrad.addColorStop(0, pal.top);
      skyGrad.addColorStop(0.55, pal.mid);
      skyGrad.addColorStop(1, pal.low);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(-380, -180, W + 760, CAM.horizonY + 230);

      if (atm.time === 'night') {
        stars.forEach(s => {
          const a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(now * 0.0022 + s.tw));
          ctx.fillStyle = `rgba(248, 250, 252, ${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        });
        if (atm.isStarry) {
          // Periodic shooting star streaking across Bukhansan sky
          const phase = (now * 0.00055) % 1;
          if (phase < 0.28) {
            const prog = phase / 0.28;
            const sx = 860 - prog * 360;
            const sy = 36 + prog * 110;
            const grad = ctx.createLinearGradient(sx, sy, sx + 55, sy - 17);
            grad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
            grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 55, sy - 17); ctx.stroke();
          }
        }
      }

      const sunR = atm.time === 'night' ? 74 : 155;
      const sunGlow = ctx.createRadialGradient(pal.sunX, pal.sunY, 8, pal.sunX, pal.sunY, sunR);
      sunGlow.addColorStop(0, pal.sunCol);
      sunGlow.addColorStop(0.30, atm.time === 'night' ? 'rgba(226,232,240,0.34)' : 'rgba(254, 240, 138, 0.48)');
      sunGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, sunR, 0, Math.PI * 2); ctx.fill();

      if ((atm.time === 'morning' || atm.time === 'sunset') && atm.weather !== 'rain') {
        ctx.save(); ctx.globalAlpha = 0.10;
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(pal.sunX, pal.sunY);
          ctx.lineTo(pal.sunX - 420 + i * 165, CAM.horizonY + 95);
          ctx.lineTo(pal.sunX - 335 + i * 165, CAM.horizonY + 95);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }

      // Double rainbow arc during rainbow weather
      if (atm.weather === 'rainbow') {
        const rbCols = ['rgba(239,68,68,0.28)', 'rgba(249,115,22,0.28)', 'rgba(250,204,21,0.28)', 'rgba(34,197,94,0.28)', 'rgba(56,189,248,0.28)', 'rgba(139,92,246,0.28)'];
        ctx.save();
        rbCols.forEach((c, idx) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(640, 260, 290 - idx * 5, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
          ctx.strokeStyle = c.replace('0.28', '0.14');
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(640, 260, 340 - idx * 4, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        });
        ctx.restore();
      }

      ctx.fillStyle = pal.sunCol;
      ctx.beginPath(); ctx.arc(pal.sunX, pal.sunY, atm.time === 'night' ? 17 : 21, 0, Math.PI * 2); ctx.fill();

      clouds.forEach(c => {
        c.x += c.speed;
        if (c.x > W + 380) c.x = -380;
        ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.scale, c.scale);
        const baseCol = atm.time === 'night' ? 'rgba(51, 65, 85, 0.36)' : (atm.time === 'sunset' ? 'rgba(253, 186, 116, 0.68)' : (atm.weather === 'rain' ? 'rgba(100, 116, 139, 0.84)' : 'rgba(255, 255, 255, 0.86)'));
        const hiCol = atm.time === 'night' ? 'rgba(100, 116, 139, 0.25)' : (atm.time === 'sunset' ? 'rgba(254, 240, 138, 0.65)' : 'rgba(255, 255, 255, 0.94)');
        ctx.fillStyle = baseCol;
        ctx.beginPath(); ctx.arc(-8, 4, 19, 0, Math.PI * 2); ctx.arc(18, -5, 25, 0, Math.PI * 2); ctx.arc(48, 0, 21, 0, Math.PI * 2); ctx.arc(24, 9, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = hiCol;
        ctx.beginPath(); ctx.arc(16, -9, 17, 0, Math.PI * 2); ctx.arc(38, -5, 13, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Bukhansan 3-layer ridges
      ctx.fillStyle = pal.mtnFar;
      ctx.beginPath(); ctx.moveTo(-380, CAM.horizonY + 25);
      [[-340, 178], [-220, 146], [-110, 134], [10, 148], [130, 120], [220, 106], [268, 94], [312, 108], [395, 124], [475, 100], [520, 92], [585, 118], [710, 134], [840, 118], [970, 136], [1120, 128], [1300, 152], [1600, 174]].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(1660, CAM.horizonY + 45); ctx.closePath(); ctx.fill();

      if (atm.time !== 'night') {
        ctx.fillStyle = atm.time === 'sunset' ? 'rgba(253, 186, 116, 0.22)' : 'rgba(241, 245, 249, 0.22)';
        [[268, 94, 312, 108, 280, 135], [520, 92, 585, 118, 535, 140]].forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
        });
      }

      ctx.fillStyle = pal.mtnMid;
      ctx.beginPath(); ctx.moveTo(-380, CAM.horizonY + 28);
      [[-320, 186], [-160, 162], [20, 168], [190, 148], [360, 160], [540, 150], [740, 164], [930, 154], [1140, 168], [1360, 172], [1600, 190]].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(1660, CAM.horizonY + 45); ctx.closePath(); ctx.fill();

      ctx.fillStyle = pal.mtnNear;
      ctx.beginPath(); ctx.moveTo(-380, CAM.horizonY + 32);
      [[-300, 196], [-90, 178], [120, 184], [320, 174], [520, 184], [760, 178], [980, 186], [1220, 178], [1560, 198]].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(1660, CAM.horizonY + 48); ctx.closePath(); ctx.fill();

      for (let i = -9; i < 44; i++) {
        const bx = i * 36, bw = 18 + ((i * 19) & 15), bh = 14 + ((i * 29) & 27);
        ctx.fillStyle = atm.time === 'night' ? '#162033' : (atm.time === 'sunset' ? '#462a48' : '#64748b');
        ctx.fillRect(bx, CAM.horizonY + 9 - bh, bw, bh);
        if (atm.time === 'night') {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.60)';
          for (let wy = CAM.horizonY + 5 - bh + 3; wy < CAM.horizonY + 6; wy += 5) {
            for (let wx = bx + 3; wx < bx + bw - 3; wx += 4.5) {
              if (((Math.round(wx) + Math.round(wy) + i) % 3) === 0) ctx.fillRect(wx, wy, 2, 2.2);
            }
          }
        }
      }

      if (atm.time !== 'night' && atm.weather !== 'rain') {
        ctx.strokeStyle = atm.time === 'sunset' ? '#431407' : '#1e293b'; ctx.lineWidth = 1.3;
        birds.forEach(b => {
          b.x += b.speed; if (b.x > W + 260) b.x = -260;
          const flap = Math.sin(now * 0.0085 + b.phase) * 3.8;
          ctx.beginPath(); ctx.moveTo(b.x - 5.5, b.y + flap); ctx.quadraticCurveTo(b.x - 2, b.y - 2.6, b.x, b.y); ctx.quadraticCurveTo(b.x + 2, b.y - 2.6, b.x + 5.5, b.y + flap); ctx.stroke();
        });
      }
    },

    drawCampusScene(now, atm) {
      const ctx = this.ctx;
      const night = atm.time === 'night';
      const sunset = atm.time === 'sunset';
      const snow = atm.weather === 'snow';
      const rain = atm.weather === 'rain';

      this.quad3D(16, -290, 560, 290, 0, snow ? '#64748b' : (night ? '#111827' : (sunset ? '#3a3a47' : '#4b5563')));

      // 1. Far East: Main Building + Cafeteria + History Hall + Courts
      this.drawBuilding3D(398, 438, -58, 78, 0, 34, {
        roof: night ? '#1e3a5f' : '#334155', roofTrim: night ? '#475569' : '#e2e8f0',
        westWall: night ? '#1e293b' : (sunset ? '#e2c4b4' : '#e5e7eb'), sideWall: night ? '#0f172a' : '#cbd5e1',
        floors: 6, sideCols: 6, westCols: 11, nightLit: night, snowDust: snow
      }, atm);
      this.drawBuilding3D(408, 428, -10, 26, 34, 40, {
        roof: night ? '#1e3a8a' : '#2563eb', westWall: night ? '#334155' : '#f8fafc', sideWall: night ? '#1e293b' : '#cbd5e1',
        windows: false, parapet: false, snowDust: snow
      }, atm);
      {
        const fb = this.project(409, 8, 40), ft = this.project(409, 8, 52);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(fb.x, fb.y); ctx.lineTo(ft.x, ft.y); ctx.stroke();
        const wave = Math.sin(now * 0.006) * 2.5;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(ft.x, ft.y); ctx.lineTo(ft.x + 11, ft.y + 2 + wave); ctx.lineTo(ft.x + 11, ft.y + 7 + wave); ctx.lineTo(ft.x, ft.y + 6); ctx.closePath(); ctx.fill();
      }

      this.drawBuilding3D(326, 372, -98, -56, 0, 15, {
        roof: night ? '#78350f' : '#d97706', westWall: night ? '#334155' : '#f1f5f9', sideWall: night ? '#1e293b' : '#cbd5e1',
        floors: 2, sideCols: 5, westCols: 5, nightLit: night, snowDust: snow
      }, atm);

      this.drawBuilding3D(324, 372, 68, 108, 0, 15, {
        roof: night ? '#0f172a' : '#334155', roofTrim: '#94a3b8',
        westWall: night ? '#0f172a' : '#1e293b', sideWall: night ? '#020617' : '#0f172a',
        floors: 2, sideCols: 4, westCols: 4, nightLit: night, snowDust: snow
      }, atm);
      this.line3D(324, 72, 13.5, 324, 104, 13.5, night ? '#fbbf24' : '#f59e0b', 1.6);

      this.quad3D(302, -54, 380, 6, 0.25, night ? '#0e4c4c' : (snow ? '#3b7b7a' : '#1b8a78'), '#f8fafc', 1.5);
      this.quad3D(306, -50, 376, 2, 0.32, null, 'rgba(255,255,255,0.78)', 1.1);
      this.quad3D(306, -34, 322, -14, 0.34, 'rgba(249, 115, 22, 0.45)', '#f8fafc', 0.9);
      this.quad3D(360, -34, 376, -14, 0.34, 'rgba(249, 115, 22, 0.45)', '#f8fafc', 0.9);
      this.line3D(341, -50, 0.35, 341, 2, 0.35, 'rgba(255,255,255,0.78)', 1.0);
      [306, 376].forEach(hx => {
        this.line3D(hx, -24, 0.3, hx, -24, 6.2, '#cbd5e1', 1.3);
        const bp = this.project(hx, -24, 5.8);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(bp.x - 3, bp.y - 2.5, 6, 4);
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = 1; ctx.strokeRect(bp.x - 1.5, bp.y - 0.5, 3, 2);
      });

      this.quad3D(302, 14, 380, 64, 0.25, night ? '#0a3d24' : (snow ? '#2c6648' : '#166534'), '#f8fafc', 1.4);
      this.quad3D(306, 18, 376, 60, 0.32, null, 'rgba(255,255,255,0.72)', 1.0);
      this.line3D(341, 18, 0.34, 341, 60, 0.34, 'rgba(255,255,255,0.7)', 1.0);
      [[302, 14], [380, 14], [380, 64], [302, 64]].forEach(([fx, fy]) => this.line3D(fx, fy, 0.3, fx, fy, 5.2, 'rgba(203, 213, 225, 0.65)', 1.0));

      // 2. Centerpiece Soccer Field
      this.quad3D(146, -78, 298, 78, 0.12, snow ? '#cbd5e1' : (night ? '#1f2937' : '#94a3b8'));
      this.quad3D(156, -68, 290, 68, 0.28, night ? '#0d4a2b' : (sunset ? '#1f6f3d' : (snow ? '#3a7a52' : '#1b7a43')), '#f8fafc', 1.7);
      for (let sx = 156; sx < 290; sx += 13.4) {
        if (Math.floor((sx - 156) / 13.4) % 2 === 0) this.quad3D(sx, -68, Math.min(290, sx + 13.4), 68, 0.30, 'rgba(255,255,255,0.065)');
      }
      if (atm.time === 'day' && atm.weather === 'clear') {
        const csx = 160 + ((now * 0.008) % 160) - 20;
        this.quad3D(Math.max(156, csx), -64, Math.min(290, csx + 48), 58, 0.33, 'rgba(15, 23, 42, 0.085)');
      }
      if (rain) this.quad3D(156, -68, 290, 68, 0.34, 'rgba(148, 197, 255, 0.08)');

      this.line3D(223, -68, 0.38, 223, 68, 0.38, 'rgba(255,255,255,0.85)', 1.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let a = 0; a <= 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        const cp = this.project(223 + Math.cos(ang) * 18, Math.sin(ang) * 18, 0.38);
        if (a === 0) ctx.moveTo(cp.x, cp.y); else ctx.lineTo(cp.x, cp.y);
      }
      ctx.stroke();
      this.quad3D(156, -28, 178, 28, 0.38, null, 'rgba(255,255,255,0.80)', 1.25);
      this.quad3D(156, -13, 165, 13, 0.38, null, 'rgba(255,255,255,0.72)', 1.0);
      this.quad3D(268, -28, 290, 28, 0.38, null, 'rgba(255,255,255,0.80)', 1.25);
      this.quad3D(281, -13, 290, 13, 0.38, null, 'rgba(255,255,255,0.72)', 1.0);

      [[156, -9, 9, -4], [290, -9, 9, 4]].forEach(([gx, gy1, gy2, depth]) => {
        const b1 = this.project(gx, gy1, 0.4), b2 = this.project(gx, gy2, 0.4), t2 = this.project(gx, gy2, 5.2), t1 = this.project(gx, gy1, 5.2);
        const n1 = this.project(gx + depth, gy1, 0.4), n2 = this.project(gx + depth, gy2, 0.4), nt2 = this.project(gx + depth, gy2, 4.4), nt1 = this.project(gx + depth, gy1, 4.4);
        this.poly([t1, t2, nt2, nt1], 'rgba(248, 250, 252, 0.22)', 'rgba(248, 250, 252, 0.5)', 0.7);
        this.poly([b1, n1, nt1, t1], 'rgba(248, 250, 252, 0.18)', 'rgba(248, 250, 252, 0.4)', 0.6);
        this.poly([b2, n2, nt2, t2], 'rgba(248, 250, 252, 0.18)', 'rgba(248, 250, 252, 0.4)', 0.6);
        this.line3D(gx, gy1, 0.4, gx, gy1, 5.2, '#ffffff', 1.6);
        this.line3D(gx, gy2, 0.4, gx, gy2, 5.2, '#ffffff', 1.6);
        this.line3D(gx, gy1, 5.2, gx, gy2, 5.2, '#ffffff', 1.6);
      });

      const ballX = 223 + Math.sin(now * 0.0014) * 32;
      const ballY = Math.cos(now * 0.0019) * 24;
      soccerPlayers.forEach(d => {
        const wx = 166 + (d.u + Math.sin(now * 0.0012 + d.phase) * 0.045) * 114;
        const wy = -56 + (d.v + Math.cos(now * 0.0015 + d.phase) * 0.055) * 112;
        const p = this.project(wx, wy, 1.1);
        const r = Math.max(1.5, p.scale * 0.56);
        ctx.fillStyle = 'rgba(2,6,23,0.35)'; ctx.beginPath(); ctx.ellipse(p.x + 1, p.y + 1.5, r * 1.1, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = d.team; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      });
      {
        const bp = this.project(ballX, ballY, 0.8);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bp.x, bp.y, Math.max(1.4, bp.scale * 0.4), 0, Math.PI * 2); ctx.fill();
      }

      // 3. North Ridge: Soongsil High + Solar + Stands
      this.quad3D(52, -190, 372, -96, 12.5, night ? '#1e293b' : (snow ? '#94a3b8' : '#475569'), 'rgba(15,23,42,0.5)', 1);
      this.poly([this.project(52, -96, 0), this.project(372, -96, 0), this.project(372, -96, 12.5), this.project(52, -96, 12.5)], night ? '#1e293b' : '#64748b', 'rgba(15,23,42,0.45)', 1);
      for (let rx = 70; rx <= 360; rx += 22) this.line3D(rx, -96, 0, rx, -96, 12.5, 'rgba(15, 23, 42, 0.25)', 1);

      this.drawBuilding3D(64, 214, -164, -116, 12.5, 35, {
        roof: night ? '#0e523a' : (sunset ? '#1f7a58' : '#229968'), roofTrim: night ? '#334155' : '#e2e8f0',
        westWall: night ? '#334155' : '#e2e8f0', sideWall: night ? '#1e293b' : (sunset ? '#e6d2c3' : '#f1f5f9'),
        floors: 4, sideCols: 15, westCols: 4, nightLit: night, snowDust: snow
      }, atm);
      this.drawBuilding3D(118, 146, -166, -148, 35, 40.5, { roof: night ? '#0d4a34' : '#1b855a', westWall: night ? '#334155' : '#e2e8f0', sideWall: night ? '#1e293b' : '#cbd5e1', windows: false, parapet: false, snowDust: snow }, atm);
      this.drawBuilding3D(176, 198, -164, -146, 35, 39.5, { roof: night ? '#0d4a34' : '#1b855a', westWall: night ? '#334155' : '#e2e8f0', sideWall: night ? '#1e293b' : '#cbd5e1', windows: false, parapet: false, snowDust: snow }, atm);

      this.drawBuilding3D(224, 288, -160, -118, 12.5, 32, {
        roof: night ? '#0e523a' : (sunset ? '#1f7a58' : '#1f8f60'), roofTrim: night ? '#334155' : '#e2e8f0',
        westWall: night ? '#334155' : '#e2e8f0', sideWall: night ? '#1e293b' : '#e2e8f0',
        floors: 4, sideCols: 7, westCols: 3, nightLit: night, snowDust: snow
      }, atm);

      this.drawBuilding3D(298, 368, -160, -118, 12.5, 33, {
        roof: night ? '#0e523a' : '#209162', roofTrim: night ? '#334155' : '#e2e8f0',
        westWall: night ? '#334155' : '#e2e8f0', sideWall: night ? '#1e293b' : '#e2e8f0',
        floors: 4, sideCols: 6, westCols: 3, nightLit: night, snowDust: snow
      }, atm);
      for (let sr = 0; sr < 3; sr++) {
        const sy1 = -153 + sr * 10, sy2 = sy1 + 7.2;
        this.quad3D(305, sy1, 360, sy2, 33.8, night ? '#172554' : '#1e3a8a', '#93c5fd', 0.85);
        for (let sc = 314; sc < 360; sc += 9) this.line3D(sc, sy1, 33.85, sc, sy2, 33.85, 'rgba(147, 197, 253, 0.55)', 0.65);
      }

      for (let st = 0; st < 5; st++) this.quad3D(218, -94 + st * 4, 230, -90 + st * 4, 5.5 - st * 1.1, night ? '#334155' : '#cbd5e1', 'rgba(15,23,42,0.2)', 0.5);
      [[156, 217], [231, 292]].forEach(([sx1, sx2]) => {
        for (let tier = 0; tier < 3; tier++) this.quad3D(sx1, -93 + tier * 6, sx2, -87 + tier * 6, 3.6 - tier * 1.0, night ? '#334155' : '#94a3b8');
        for (let px = sx1 + 4; px <= sx2 - 4; px += 18) this.line3D(px, -76, 0.5, px, -76, 7.6, '#475569', 1.3);
        const stripes = 11, step = (sx2 - sx1) / stripes;
        for (let i = 0; i < stripes; i++) {
          const col = i % 2 === 0 ? (night ? '#1d4ed8' : '#2563eb') : (night ? '#cbd5e1' : '#f8fafc');
          this.poly([
            this.project(sx1 + i * step, -95, 8.8),
            this.project(sx1 + (i + 1) * step, -95, 8.8),
            this.project(sx1 + (i + 1) * step, -74, 7.2),
            this.project(sx1 + i * step, -74, 7.2)
          ], col, 'rgba(15,23,42,0.18)', 0.45);
        }
      });

      // 4. Mid-Foreground: Gym + Rooftop Parking + Blue Arch + Orange Canopy + Checkered South Lot
      for (let py = -16; py <= 72; py += 16) {
        this.line3D(142, py, 0.5, 142, py, 6.4, '#475569', 1.3);
        this.line3D(152, py, 0.5, 152, py, 6.4, '#475569', 1.3);
      }
      this.drawArchedCorridorY(141.5, 152.5, -18, 74, 6.2, 2.4, 18, night ? '#c2410c' : '#ea580c', night ? '#e2e8f0' : '#ffffff');

      this.quad3D(78, 22, 141, 90, 0.32, night ? '#27272a' : '#c2b2a3', 'rgba(15,23,42,0.45)', 1);
      for (let gx = 80; gx < 140; gx += 10) {
        for (let gy = 24; gy < 88; gy += 10) {
          if (((gx + gy) / 10) % 2 === 0) this.quad3D(gx, gy, gx + 5, gy + 5, 0.36, night ? 'rgba(255,255,255,0.04)' : 'rgba(124, 45, 18, 0.13)');
        }
      }
      for (let px = 86; px <= 126; px += 8) this.line3D(px, 64, 0.4, px, 76, 0.4, 'rgba(255,255,255,0.65)', 0.9);
      this.drawCar3D(133, 38, 0.45, '#1d4ed8', false, true);
      this.drawCar3D(90, 70, 0.45, '#f8fafc', false);
      this.drawCar3D(98, 70, 0.45, '#1e293b', false);
      this.drawCar3D(106, 70, 0.45, '#cbd5e1', false);
      this.drawCar3D(114, 70, 0.45, '#dc2626', false);
      this.drawCar3D(122, 70, 0.45, '#3b82f6', false);

      this.drawBuilding3D(76, 135, -38, 24, 0, 16.5, {
        roof: night ? '#334155' : (sunset ? '#94a3b8' : '#cbd5e1'), roofTrim: night ? '#475569' : '#f1f5f9',
        westWall: night ? '#1e293b' : '#e2e8f0', sideWall: night ? '#0f172a' : '#cbd5e1',
        floors: 2, sideCols: 5, westCols: 5, nightLit: night, snowDust: false
      }, atm);
      this.quad3D(79, -35, 132, 21, 16.7, night ? '#1e293b' : '#94a3b8', '#f8fafc', 1.1);
      for (let ry = -32; ry <= 18; ry += 8.2) {
        this.line3D(80, ry, 16.75, 94, ry, 16.75, 'rgba(255,255,255,0.68)', 0.8);
        this.line3D(117, ry, 16.75, 131, ry, 16.75, 'rgba(255,255,255,0.68)', 0.8);
      }
      const roofCarCols = ['#f8fafc', '#1e293b', '#dc2626', '#cbd5e1', '#2563eb', '#334155', '#e2e8f0'];
      for (let i = 0; i < 6; i++) {
        const cy = -28 + i * 8.2;
        this.drawCar3D(87, cy, 16.8, roofCarCols[i % roofCarCols.length], true);
        if (i < 4) this.drawCar3D(105, cy + 4, 16.8, roofCarCols[(i + 2) % roofCarCols.length], true);
        this.drawCar3D(124, cy, 16.8, roofCarCols[(i + 4) % roofCarCols.length], true);
      }

      this.drawArchedCorridorY(98, 118, -96, -38, 17.2, 4.6, 10, night ? '#1e40af' : '#2563eb', night ? '#3b82f6' : '#93c5fd');

      for (let s = 0; s < 7; s++) {
        const xx1 = 14 + s * 7.6, xx2 = xx1 + 7.6;
        const col = s % 2 === 0 ? (night ? '#1e3a8a' : '#2563eb') : (night ? '#475569' : '#bae6fd');
        this.quad3D(xx1, -138, xx2, -124, 28.5, col, 'rgba(15,23,42,0.35)', 0.75);
        this.quad3D(xx1, -136, xx2, -126, 30.2, s % 2 === 0 ? '#60a5fa' : '#e0f2fe', null, 0);
      }

      // 5. Foreground West Slope + Winding Hill Road + Trees + Railing
      this.quad3D(10, -155, 74, 145, 2.2, snow ? '#4b5e54' : (night ? '#0b2217' : (sunset ? '#23452a' : '#1e5c35')));
      const roadRibbon = [[16, -78, 22], [30, -56, 16.5], [44, -28, 10.5], [55, 6, 5.2], [64, 46, 2.0], [74, 92, 0.5]];

      ctx.beginPath();
      roadRibbon.forEach(([rx, ry, rz], i) => { const p = this.project(rx - 4, ry - 12, rz + 0.6); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      for (let i = roadRibbon.length - 1; i >= 0; i--) { const [rx, ry, rz] = roadRibbon[i]; const p = this.project(rx - 1, ry - 8.5, rz + 0.3); ctx.lineTo(p.x, p.y); }
      ctx.closePath(); ctx.fillStyle = night ? '#3f1d1d' : '#9a3412'; ctx.fill();

      ctx.beginPath();
      roadRibbon.forEach(([rx, ry, rz], i) => { const p = this.project(rx, ry - 9.2, rz); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      for (let i = roadRibbon.length - 1; i >= 0; i--) { const [rx, ry, rz] = roadRibbon[i]; const p = this.project(rx, ry + 9.2, rz); ctx.lineTo(p.x, p.y); }
      ctx.closePath(); ctx.fillStyle = night ? '#1f2937' : '#374151'; ctx.fill();
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.6)'; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.save(); ctx.setLineDash([7, 7]); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      roadRibbon.forEach(([rx, ry, rz], i) => { const p = this.project(rx, ry, rz + 0.25); if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.stroke(); ctx.restore();

      for (let cw = -6; cw <= 6; cw += 2.6) this.line3D(34, -50 + cw, 15.2, 41, -46 + cw, 13.6, 'rgba(248, 250, 252, 0.85)', 2.1);

      [[26, -62, 18], [42, -32, 11.2], [54, 4, 5.5], [64, 46, 2.2]].forEach(([lx, ly, lz]) => {
        this.line3D(lx, ly + 10, lz, lx, ly + 10, lz + 6.5, '#64748b', 1.4);
        const top = this.project(lx, ly + 10, lz + 6.5);
        if (night || sunset) {
          const g = ctx.createRadialGradient(top.x, top.y, 1, top.x, top.y, night ? 22 : 12);
          g.addColorStop(0, 'rgba(254, 240, 138, 0.95)'); g.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(top.x, top.y, night ? 22 : 12, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = (night || sunset) ? '#fef08a' : '#e2e8f0'; ctx.beginPath(); ctx.arc(top.x, top.y, 2.2, 0, Math.PI * 2); ctx.fill();
      });

      [
        [26, -92, 17, 1.35, 'pine'], [42, -80, 13, 1.25, 'broad'], [58, -72, 10, 1.15, 'pine'],
        [22, 16, 15, 1.4, 'broad'], [34, 34, 11, 1.3, 'pine'], [46, 58, 7.5, 1.25, 'broad'],
        [56, 82, 4.5, 1.2, 'pine'], [64, -92, 12, 1.1, 'broad'],
        [135, -100, 12.5, 1.0, 'broad'], [172, -104, 12.5, 0.95, 'pine'], [210, -104, 12.5, 0.95, 'broad'],
        [255, -104, 12.5, 0.9, 'broad'], [310, -104, 12.5, 0.85, 'pine'],
        [18, -22, 23, 1.55, 'pine'], [15, 56, 21, 1.5, 'broad'], [16, -54, 24, 1.4, 'pine']
      ].forEach(([tx, ty, tz, s, type]) => this.drawTree3D(tx, ty, tz, s, type, atm));

      [[156, -70], [290, -70], [156, 70], [290, 70]].forEach(([fx, fy]) => {
        this.line3D(fx, fy, 0.2, fx, fy, 24, '#64748b', 1.8);
        const t = this.project(fx, fy, 24);
        ctx.fillStyle = night ? '#fef9c3' : '#cbd5e1'; ctx.fillRect(t.x - 4, t.y - 2, 8, 3.5);
        if (night) {
          const target = this.project(223, fy > 0 ? 18 : -18, 0.5);
          const coneGrad = ctx.createLinearGradient(t.x, t.y, target.x, target.y);
          coneGrad.addColorStop(0, 'rgba(254, 249, 195, 0.28)'); coneGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath(); ctx.moveTo(t.x - 4, t.y); ctx.lineTo(t.x + 4, t.y); ctx.lineTo(target.x + 56, target.y); ctx.lineTo(target.x - 56, target.y); ctx.closePath(); ctx.fill();
          const g = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 44);
          g.addColorStop(0, 'rgba(255, 255, 230, 0.98)'); g.addColorStop(0.35, 'rgba(253, 224, 71, 0.42)'); g.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(t.x, t.y, 44, 0, Math.PI * 2); ctx.fill();
        }
      });

      const pal = this.getSkyPalette(atm);
      const hazeGrad = ctx.createLinearGradient(0, CAM.horizonY - 26, 0, CAM.horizonY + 125);
      hazeGrad.addColorStop(0, pal.haze); hazeGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hazeGrad; ctx.fillRect(-380, CAM.horizonY - 26, W + 760, 152);
      if (pal.tint !== 'rgba(255, 255, 255, 0)') {
        ctx.fillStyle = pal.tint; ctx.fillRect(-380, -180, W + 760, H + 360);
      }

      const railY = H - 30;
      ctx.fillStyle = night ? '#1a110b' : '#451a03'; ctx.fillRect(-380, railY, W + 760, 10);
      ctx.fillStyle = night ? '#2c1d12' : '#92400e'; ctx.fillRect(-380, railY, W + 760, 3);
      for (let rx = -340; rx < W + 360; rx += 54) {
        ctx.fillStyle = night ? '#170f09' : '#5c2408'; ctx.fillRect(rx, railY + 9, 8, 95);
      }
    },

    drawWeather(now, atm) {
      const ctx = this.ctx;
      if (atm.weather === 'clear' || atm.weather === 'rainbow') return;
      ctx.save();
      if (atm.weather === 'rain') {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.50)'; ctx.lineWidth = 1.25;
        precip.forEach(p => {
          p.y += p.v * 2.6; p.x -= 2.3;
          if (p.y > H) { p.y = -12; p.x = Math.random() * (W + 140); }
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4.2, p.y + 14); ctx.stroke();
        });
        droplets.forEach(d => {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.14)'; ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        if (atm.isThunder && Math.sin(now * 0.0023) > 0.992) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.25)';
          ctx.fillRect(0, 0, W, H);
        }
      } else if (atm.weather === 'snow') {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.86)';
        precip.forEach(p => {
          p.y += p.v * 0.44; p.x += p.drift + Math.sin(p.y * 0.02) * 0.4;
          if (p.y > H) { p.y = -10; p.x = Math.random() * W; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        });
      } else if (atm.weather === 'forsythia' || atm.weather === 'autumn') {
        const isAutumn = atm.weather === 'autumn';
        for (let i = 0; i < 55; i++) {
          const p = precip[i];
          p.y += p.v * 0.32;
          p.x += 0.9 + Math.sin(now * 0.002 + i) * 0.7;
          p.rot += 0.03;
          if (p.y > H) { p.y = -10; p.x = Math.random() * W; }
          if (p.x > W + 10) p.x = -10;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = isAutumn ? (i % 2 === 0 ? '#ea580c' : '#dc2626') : '#facc15';
          ctx.beginPath(); ctx.ellipse(0, 0, isAutumn ? 5.2 : 4.0, isAutumn ? 2.8 : 2.1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();
    },

    drawLandmarksScreenSpace() {
      if (!this.showLabels) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.font = '800 12px "Pretendard", "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      LANDMARKS.forEach(pin => {
        const p = this.project(pin.wx, pin.wy, pin.wz);
        const sx = (p.x - W / 2 + this.panX) * FIXED_ZOOM + W / 2;
        const sy = (p.y - H / 2 + this.panY) * FIXED_ZOOM + H / 2;
        if (sx < 40 || sx > W - 40 || sy < 56 || sy > H - 56) return;

        ctx.fillStyle = pin.color;
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.58)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.lineTo(sx, sy - 16); ctx.stroke();

        const tw = ctx.measureText(pin.text).width;
        const bw = tw + 18, bh = 23;
        const bx = sx - bw / 2, by = sy - 16 - bh;
        ctx.fillStyle = 'rgba(8, 13, 25, 0.84)';
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 11.5); ctx.fill();
        ctx.strokeStyle = pin.color; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.fillText(pin.text, sx, by + bh / 2 + 0.5);
      });
      ctx.restore();
    },

    drawOpticalFrame() {
      const ctx = this.ctx;
      const cx = W / 2, cy = H / 2;
      ctx.save();
      const vig = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.41, cx, cy, Math.hypot(cx, cy));
      vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
      vig.addColorStop(0.72, 'rgba(2, 6, 23, 0.16)');
      vig.addColorStop(1, 'rgba(2, 6, 23, 0.72)');
      ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.58)'; ctx.lineWidth = 3; ctx.strokeRect(10, 10, W - 20, H - 20);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)'; ctx.lineWidth = 1.1; ctx.strokeRect(16, 16, W - 32, H - 32);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.30)'; ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.moveTo(cx - 42, cy); ctx.lineTo(cx - 16, cy);
      ctx.moveTo(cx + 16, cy); ctx.lineTo(cx + 42, cy);
      ctx.moveTo(cx, cy - 36); ctx.lineTo(cx, cy - 16);
      ctx.moveTo(cx, cy + 16); ctx.lineTo(cx, cy + 36);
      ctx.stroke();

      const br = 24;
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4;
      [
        [16, 16 + br, 16, 16, 16 + br, 16],
        [W - 16 - br, 16, W - 16, 16, W - 16, 16 + br],
        [16, H - 16 - br, 16, H - 16, 16 + br, H - 16],
        [W - 16 - br, H - 16, W - 16, H - 16, W - 16, H - 16 - br]
      ].forEach(([x1, y1, x2, y2, x3, y3]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
      });
      ctx.restore();
    },

    renderFrame(now) {
      const ctx = this.ctx;
      if (!ctx) return;
      const atm = this.getLiveAtmosphere();

      // Automatic smooth Left -> Right -> Left pendulum sweep (no manual zoom/pan!)
      const elapsed = (now - this.sweepStart) / 1000;
      const omega = (Math.PI * 2) / CYCLE_SEC;
      const cosVal = Math.cos(elapsed * omega);
      const sinVal = Math.sin(elapsed * omega);
      this.panX = cosVal * 215;
      this.panY = Math.sin(elapsed * omega * 2) * 8;

      // Update minimal optical HUD
      const normPos = (1 - cosVal) / 2;
      const deg = Math.round(54 + normPos * 72);
      const dirLabel = deg < 76 ? '북동쪽 (숭실고·구름다리)' : (deg > 104 ? '남동쪽 (주차장·역사관)' : '동쪽 정면 (축구장·본관)');
      const compassEl = document.getElementById('sky-panorama-compass');
      if (compassEl) compassEl.textContent = `E ${String(deg).padStart(3, '0')}° · ${dirLabel}`;
      const dirEl = document.getElementById('sky-panorama-dir');
      if (dirEl) dirEl.textContent = `${atm.badgeText} · ${sinVal >= 0 ? '좌 → 우 자동 감상' : '우 → 좌 자동 감상'}`;
      const dotEl = document.getElementById('sky-panorama-dot');
      if (dotEl) dotEl.style.left = `${Math.round(normPos * 72)}px`;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(FIXED_ZOOM, FIXED_ZOOM);
      ctx.translate(-W / 2 + this.panX, -H / 2 + this.panY);

      this.drawSkyAndBukhansan(now, atm);
      this.drawCampusScene(now, atm);
      ctx.restore();

      this.drawWeather(now, atm);
      this.drawLandmarksScreenSpace();
      this.drawOpticalFrame();
    }
  };

  window.SkyShelterPanorama = SkyShelterPanorama;
})();
