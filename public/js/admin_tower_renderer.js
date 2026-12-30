// =========================================================================
// 행정동 9층 (안전 정비 공간 · 심연 감청 + 촛불 야간) 전용 렌더러
// =========================================================================
(() => {
  const TILE = 32;
  const COLS = 42;
  const ROWS = 20;
  const W = COLS * TILE; // 1344
  const H = ROWS * TILE; // 640

  const CARPET = {
    main: '#1b355e',
    deep: '#102240',
    highlight: '#274a80',
    trim: '#c9d4e8',
    banner: '#183157',
    bannerAccent: '#e2d08f',
    cushion: '#234475'
  };

  const CANDELABRAS = [
    [6.3 * TILE, 6.2 * TILE],
    [18.8 * TILE, 6.4 * TILE],
    [23.2 * TILE, 6.4 * TILE],
    [36.8 * TILE, 6.4 * TILE],
    [6.3 * TILE, 14.2 * TILE],
    [17.6 * TILE, 14.5 * TILE],
    [24.4 * TILE, 14.5 * TILE],
    [35.4 * TILE, 14.5 * TILE]
  ];

  // Ambient dust / gold ember motes
  const ambientParticles = Array.from({ length: 30 }, (_, i) => ({
    x: Math.random() * W,
    y: 96 + Math.random() * (H - 160),
    r: 1.1 + Math.random() * 2.0,
    vx: (Math.random() - 0.5) * 7,
    vy: -4 - Math.random() * 9,
    phase: Math.random() * Math.PI * 2,
    kind: i % 3 === 0 ? 'gold' : 'dust'
  }));

  // Dark abyssal miasma billowing out from west 8F stairs
  const darkMiasma = Array.from({ length: 26 }, () => ({
    x: (1.4 + Math.random() * 2.8) * TILE,
    y: (8.3 + Math.random() * 4.2) * TILE,
    vx: 16 + Math.random() * 32,
    vy: (Math.random() - 0.5) * 18,
    r: 9 + Math.random() * 18,
    life: Math.random(),
    speed: 0.24 + Math.random() * 0.26,
    seed: Math.random() * Math.PI * 2
  }));

  // Healing fountain sparkles
  const healSparkles = Array.from({ length: 12 }, (_, i) => ({
    angle: (i / 12) * Math.PI * 2,
    radius: 14 + Math.random() * 34,
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 0.6
  }));

  let staticCache = null;
  let staticCacheScale = 0;
  let lastFrameAt = performance.now();

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, w, h, r);
    } else {
      c.rect(x, y, w, h);
    }
  }

  function createMarblePattern(targetCtx) {
    const tile = document.createElement('canvas');
    tile.width = 64;
    tile.height = 64;
    const m = tile.getContext('2d');
    m.strokeStyle = 'rgba(130, 120, 102, 0.14)';
    m.lineWidth = 1;
    m.beginPath();
    m.moveTo(4, 14);
    m.quadraticCurveTo(22, 26, 38, 12);
    m.quadraticCurveTo(50, 4, 61, 18);
    m.moveTo(10, 50);
    m.quadraticCurveTo(28, 36, 48, 52);
    m.stroke();
    return targetCtx.createPattern(tile, 'repeat');
  }

  function drawStaticFloor(ctx) {
    ctx.fillStyle = '#1b1a24';
    ctx.fillRect(0, 0, W, H);

    const fy = 4 * TILE;
    const fh = 15 * TILE;
    for (let r = 4; r < 19; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = c * TILE;
        const y = r * TILE;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#595462' : '#4e4957';
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = 'rgba(20,16,30,0.32)';
        ctx.lineWidth = 0.75;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      }
    }

    const pat = createMarblePattern(ctx);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pat;
    ctx.fillRect(0, fy, W, fh);
    ctx.restore();

    ctx.strokeStyle = 'rgba(218,185,112,0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, fy + 10, W - 36, fh - 20);
  }

  function drawStaticNorthWall(ctx) {
    const wallH = 4 * TILE + 12;
    const grad = ctx.createLinearGradient(0, 0, 0, wallH);
    grad.addColorStop(0, '#2a2635');
    grad.addColorStop(0.7, '#3c3749');
    grad.addColorStop(1, '#26222f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, wallH);

    ctx.strokeStyle = 'rgba(16,13,22,0.35)';
    ctx.lineWidth = 1;
    for (let y = 18; y < wallH; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
      const off = (y / 22) % 2 === 0 ? 0 : 28;
      for (let x = off; x < W; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#585064';
    ctx.fillRect(0, wallH - 12, W, 12);
    ctx.fillStyle = '#211c29';
    ctx.fillRect(0, wallH - 2, W, 4);

    const winPositions = [3.6, 10.6, 16.0, 25.8, 31.4, 37.8];
    winPositions.forEach((tx) => {
      const cx = tx * TILE;
      const wy = 24;
      const ww = 54;
      const wh = 82;

      ctx.fillStyle = '#1f1b28';
      ctx.beginPath();
      ctx.moveTo(cx - ww / 2 - 6, wy + wh);
      ctx.lineTo(cx - ww / 2 - 6, wy + 28);
      ctx.quadraticCurveTo(cx - ww / 2 - 6, wy - 6, cx, wy - 10);
      ctx.quadraticCurveTo(cx + ww / 2 + 6, wy - 6, cx + ww / 2 + 6, wy + 28);
      ctx.lineTo(cx + ww / 2 + 6, wy + wh);
      ctx.closePath();
      ctx.fill();

      const g = ctx.createLinearGradient(cx, wy, cx, wy + wh);
      g.addColorStop(0, '#3a4a8a');
      g.addColorStop(0.55, '#27305c');
      g.addColorStop(1, '#1a203e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - ww / 2, wy + wh - 2);
      ctx.lineTo(cx - ww / 2, wy + 28);
      ctx.quadraticCurveTo(cx - ww / 2, wy + 2, cx, wy - 3);
      ctx.quadraticCurveTo(cx + ww / 2, wy + 2, cx + ww / 2, wy + 28);
      ctx.lineTo(cx + ww / 2, wy + wh - 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#1d2030';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, wy);
      ctx.lineTo(cx, wy + wh - 2);
      ctx.moveTo(cx - ww / 2, wy + 40);
      ctx.lineTo(cx + ww / 2, wy + 40);
      ctx.moveTo(cx - ww / 2, wy + 64);
      ctx.lineTo(cx + ww / 2, wy + 64);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, wy + 20, 9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(130,170,255,0.45)';
      ctx.fill();
      ctx.stroke();
    });
  }

  function drawStaticCarpets(ctx) {
    function drawRunner(x, y, w, h, vertical) {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(x - 3, y + 3, w + 6, h + 3);
      ctx.fillStyle = CARPET.main;
      ctx.fillRect(x, y, w, h);

      const g = vertical
        ? ctx.createLinearGradient(x, y, x + w, y)
        : ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, CARPET.deep);
      g.addColorStop(0.25, CARPET.highlight);
      g.addColorStop(0.5, CARPET.main);
      g.addColorStop(0.75, CARPET.highlight);
      g.addColorStop(1, CARPET.deep);
      ctx.fillStyle = g;
      ctx.fillRect(x + 4, y + 4, w - 8, h - 8);

      ctx.strokeStyle = CARPET.trim;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (vertical) {
        ctx.moveTo(x + 8, y);
        ctx.lineTo(x + 8, y + h);
        ctx.moveTo(x + w - 8, y);
        ctx.lineTo(x + w - 8, y + h);
      } else {
        ctx.moveTo(x, y + 8);
        ctx.lineTo(x + w, y + 8);
        ctx.moveTo(x, y + h - 8);
        ctx.lineTo(x + w, y + h - 8);
      }
      ctx.stroke();

      ctx.fillStyle = CARPET.trim;
      ctx.globalAlpha = 0.25;
      if (!vertical) {
        for (let dx = x + 44; dx < x + w - 30; dx += 52) {
          const cy = y + h / 2;
          ctx.beginPath();
          ctx.moveTo(dx, cy - 10);
          ctx.lineTo(dx + 12, cy);
          ctx.lineTo(dx, cy + 10);
          ctx.lineTo(dx - 12, cy);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        for (let dy = y + 36; dy < y + h - 24; dy += 44) {
          const cx = x + w / 2;
          ctx.beginPath();
          ctx.moveTo(cx, dy - 10);
          ctx.lineTo(cx + 12, dy);
          ctx.lineTo(cx, dy + 10);
          ctx.lineTo(cx - 12, dy);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    drawRunner(19.6 * TILE, 5.4 * TILE, 2.8 * TILE, 12.1 * TILE, true);
    drawRunner(3.5 * TILE, 9.2 * TILE, 35.8 * TILE, 2.6 * TILE, false);

    const mx = 21 * TILE;
    const my = 10.5 * TILE;
    ctx.save();
    ctx.fillStyle = CARPET.deep;
    ctx.beginPath();
    ctx.arc(mx, my, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CARPET.trim;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, my, 34, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245,222,162,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = CARPET.trim;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? 24 : 9;
      const px = mx + Math.cos(ang) * rad;
      const py = my + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPillar(ctx, cx, by) {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, by + 4, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5d576b';
    rr(ctx, cx - 18, by - 14, 36, 16, 3);
    ctx.fill();
    ctx.strokeStyle = '#2e2938';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const sg = ctx.createLinearGradient(cx - 13, 0, cx + 13, 0);
    sg.addColorStop(0, '#443e52');
    sg.addColorStop(0.35, '#7c758c');
    sg.addColorStop(1, '#373242');
    ctx.fillStyle = sg;
    ctx.fillRect(cx - 13, by - 82, 26, 70);

    ctx.fillStyle = '#6e677d';
    rr(ctx, cx - 19, by - 92, 38, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#b59449';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function drawStaticDecor(ctx) {
    [6.2, 30.8, 34.4].forEach((sx) => {
      const x = sx * TILE;
      const y = 16.0 * TILE;
      const w = 96;
      const h = 44;
      ctx.fillStyle = '#2b1d17';
      rr(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.strokeStyle = '#664a34';
      ctx.lineWidth = 2;
      ctx.stroke();

      const bookColors = ['#8c2d38', '#2a4d7a', '#2c6b4f', '#b58833', '#6b3e75', '#b85c38'];
      for (let row = 0; row < 2; row++) {
        const ry = y + 8 + row * 17;
        for (let bx = x + 6; bx < x + w - 10; bx += 7) {
          ctx.fillStyle = bookColors[(Math.floor(bx) + row * 3) % bookColors.length];
          ctx.fillRect(bx, ry, 5, 13);
        }
        ctx.fillStyle = '#442f22';
        ctx.fillRect(x + 3, ry + 13, w - 6, 3);
      }
    });

    [
      [7.4 * TILE, 12.1 * TILE],
      [31.8 * TILE, 12.1 * TILE]
    ].forEach(([x, y]) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 4, y + 22, 86, 8);
      ctx.fillStyle = '#4c3424';
      ctx.fillRect(x + 4, y + 18, 6, 10);
      ctx.fillRect(x + 78, y + 18, 6, 10);
      ctx.fillStyle = CARPET.cushion;
      rr(ctx, x, y + 4, 88, 16, 4);
      ctx.fill();
      ctx.strokeStyle = CARPET.trim;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    });

    [
      [4.8 * TILE, 15.8 * TILE],
      [18.2 * TILE, 16.4 * TILE],
      [23.8 * TILE, 16.4 * TILE],
      [37.6 * TILE, 15.6 * TILE],
      [37.8 * TILE, 6.2 * TILE]
    ].forEach(([px, py]) => {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.ellipse(px, py + 12, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6f5c4e';
      ctx.beginPath();
      ctx.moveTo(px - 11, py - 2);
      ctx.lineTo(px + 11, py - 2);
      ctx.lineTo(px + 8, py + 12);
      ctx.lineTo(px - 8, py + 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d4af59';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#214d3d';
      ctx.beginPath();
      ctx.arc(px, py - 14, 13, 0, Math.PI * 2);
      ctx.arc(px - 9, py - 8, 9, 0, Math.PI * 2);
      ctx.arc(px + 9, py - 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f6d55';
      ctx.beginPath();
      ctx.arc(px - 3, py - 17, 6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawStaticCraftBench(ctx, x, y, icon, accent) {
    const w = 96;
    const h = 48;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    rr(ctx, x + 4, y + 20, w, h, 6);
    ctx.fill();
    ctx.fillStyle = '#332018';
    ctx.fillRect(x + 8, y + h - 4, 8, 16);
    ctx.fillRect(x + w - 16, y + h - 4, 8, 16);
    ctx.fillStyle = '#593b2a';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,18,28,0.55)';
    rr(ctx, x + 16, y + 8, w - 32, h - 16, 4);
    ctx.fill();
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, x + w / 2, y + h / 2 + 1);
  }

  function drawStaticShopStall(ctx) {
    const x = 25.9 * TILE;
    const y = 5.0 * TILE;
    const w = 144;
    const h = 76;

    ctx.fillStyle = '#4d3324';
    rr(ctx, x, y + 36, w, 40, 5);
    ctx.fill();
    ctx.strokeStyle = '#d4af59';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#2b1f26';
    ctx.fillRect(x + 12, y + 20, w - 24, 18);
    ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#a855f7'].forEach((col, i) => {
      const px = x + 28 + i * 22;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, y + 31, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(px - 2, y + 22, 4, 4);
    });

    const stripes = 6;
    const sw = w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? CARPET.main : '#f4ead2';
      ctx.beginPath();
      ctx.moveTo(x + i * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y);
      ctx.lineTo(x + (i + 1) * sw, y + 22);
      ctx.quadraticCurveTo(x + (i + 0.5) * sw, y + 28, x + i * sw, y + 22);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x, y, w, 2);

    ctx.fillStyle = '#1e293b';
    rr(ctx, x + w / 2 - 30, y - 14, 60, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#d4af59';
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('매점', x + w / 2, y - 5);
  }

  function drawStaticRankingBoard(ctx) {
    const x = 32.6 * TILE;
    const y = 4.6 * TILE;
    const w = 86;
    const h = 76;

    ctx.fillStyle = '#3c2a1f';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#d4af59';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#1e2436';
    rr(ctx, x + 7, y + 10, w - 14, h - 20, 4);
    ctx.fill();

    ['#facc15', '#cbd5e1', '#d97706'].forEach((col, i) => {
      const py = y + 18 + i * 16;
      ctx.fillStyle = col;
      ctx.fillRect(x + 14, py, 10, 10);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x + 29, py + 2, 36 - i * 4, 6);
    });
  }

  function ensureStaticCache(renderScale) {
    const scale = Math.max(1, Math.min(2, Number(renderScale) || 2));
    if (staticCache && staticCacheScale === scale) return staticCache;

    const c = document.createElement('canvas');
    c.width = Math.round(W * scale);
    c.height = Math.round(H * scale);
    const sctx = c.getContext('2d');
    sctx.scale(scale, scale);

    drawStaticFloor(sctx);
    drawStaticNorthWall(sctx);
    drawStaticCarpets(sctx);
    drawStaticDecor(sctx);

    [7.0, 18.8, 23.2, 36.2].forEach((px) => drawPillar(sctx, px * TILE, 8.6 * TILE));
    [7.0, 18.8, 23.2, 36.2].forEach((px) => drawPillar(sctx, px * TILE, 17.8 * TILE));

    drawStaticCraftBench(sctx, 11.9 * TILE, 5.6 * TILE, '🧪', '#6ee7b7');
    drawStaticCraftBench(sctx, 15.5 * TILE, 5.6 * TILE, '💍', '#c4b5fd');
    drawStaticShopStall(sctx);
    drawStaticRankingBoard(sctx);

    staticCache = c;
    staticCacheScale = scale;
    return staticCache;
  }

  function drawBanners(ctx, t) {
    [6.9, 13.4, 28.4, 34.4].forEach((bx) => {
      const x = bx * TILE;
      const y = 30;
      const sway = Math.sin(t * 1.4 + bx) * 1.4;
      ctx.fillStyle = '#d4af59';
      ctx.fillRect(x - 18, y - 4, 36, 5);
      ctx.beginPath();
      ctx.arc(x - 19, y - 1.5, 3.5, 0, Math.PI * 2);
      ctx.arc(x + 19, y - 1.5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = CARPET.banner;
      ctx.beginPath();
      ctx.moveTo(x - 14, y + 1);
      ctx.lineTo(x + 14, y + 1);
      ctx.lineTo(x + 14 + sway, y + 58);
      ctx.lineTo(x + sway, y + 72);
      ctx.lineTo(x - 14 + sway, y + 58);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = CARPET.bannerAccent;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.fillStyle = CARPET.bannerAccent;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('IX', x + sway * 0.45, y + 32);
    });
  }

  function drawStairs8F(ctx, t, dt) {
    const x = 1 * TILE;
    const y = 8 * TILE;
    const w = 3.4 * TILE;
    const h = 4.9 * TILE;
    const cx = x + w / 2;
    const cy = y + h / 2;

    const spill = ctx.createRadialGradient(x + w - 6, cy, 12, x + w + 28, cy, 148);
    spill.addColorStop(0, 'rgba(6, 4, 12, 0.86)');
    spill.addColorStop(0.35, 'rgba(20, 8, 34, 0.58)');
    spill.addColorStop(0.7, 'rgba(18, 10, 30, 0.22)');
    spill.addColorStop(1, 'rgba(10, 6, 18, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.ellipse(x + w + 18, cy, 138, 112, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c0a12';
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 10);
    ctx.fill();
    ctx.strokeStyle = '#3b2d4f';
    ctx.lineWidth = 4;
    ctx.stroke();

    const depthGrad = ctx.createLinearGradient(x, y, x + w, y);
    depthGrad.addColorStop(0, '#010103');
    depthGrad.addColorStop(0.55, '#07050d');
    depthGrad.addColorStop(1, '#1a1326');
    ctx.fillStyle = depthGrad;
    rr(ctx, x, y, w, h, 8);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const sx = x + w - 12 - i * 16;
      const sy = y + 10 + i * 8;
      const sw = 14;
      const sh = h - 20 - i * 16;
      if (sh <= 16) break;
      const v = Math.max(4, 34 - i * 6);
      ctx.fillStyle = `rgb(${v + 4}, ${v}, ${v + 12})`;
      ctx.fillRect(sx, sy, sw, sh);
      ctx.strokeStyle = `rgba(92, 62, 128, ${0.32 - i * 0.05})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);
    }

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const phase = t * 1.9 + i * 1.55;
      const waveY = cy + (i - 1.5) * 30 + Math.sin(phase) * 9;
      const reach = 42 + Math.sin(phase * 0.8 + i) * 18;
      const tg = ctx.createLinearGradient(x + w * 0.55, waveY, x + w + reach, waveY);
      tg.addColorStop(0, 'rgba(5, 3, 10, 0.85)');
      tg.addColorStop(0.5, 'rgba(32, 12, 54, 0.48)');
      tg.addColorStop(1, 'rgba(12, 6, 22, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.55, waveY - 14);
      ctx.quadraticCurveTo(x + w + reach * 0.45, waveY - 22 + Math.cos(phase) * 10, x + w + reach, waveY);
      ctx.quadraticCurveTo(x + w + reach * 0.45, waveY + 22 + Math.sin(phase) * 10, x + w * 0.55, waveY + 14);
      ctx.closePath();
      ctx.fill();
    }

    darkMiasma.forEach((m) => {
      m.life += m.speed * dt;
      if (m.life >= 1) {
        m.life = 0;
        m.x = (1.6 + Math.random() * 2.5) * TILE;
        m.y = (8.5 + Math.random() * 3.9) * TILE;
        m.vx = 18 + Math.random() * 36;
        m.vy = (Math.random() - 0.5) * 20;
        m.r = 9 + Math.random() * 18;
      }
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(t * 2.5 + m.seed) * 10) * dt;
      const fade = Math.sin(m.life * Math.PI);
      const rad = m.r * (0.75 + m.life * 0.9);
      const mg = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, rad);
      mg.addColorStop(0, `rgba(6, 3, 12, ${0.72 * fade})`);
      mg.addColorStop(0.55, `rgba(38, 16, 62, ${0.42 * fade})`);
      mg.addColorStop(1, 'rgba(18, 8, 30, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(m.x, m.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const pulse = 0.55 + Math.sin(t * 2.6) * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(116, 72, 168, ${pulse})`;
    ctx.lineWidth = 2.6;
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 6);
    ctx.stroke();

    // Open passage west-pointing animated chevrons (leads to 8F combat floor)
    const shift = (t * 26) % 24;
    ctx.strokeStyle = `rgba(216, 180, 254, ${0.72 + Math.sin(t * 3) * 0.22})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const ax = x + w - 26 - ((i * 26 + shift) % 48);
      ctx.beginPath();
      ctx.moveTo(ax + 7, cy - 14);
      ctx.lineTo(ax - 6, cy);
      ctx.lineTo(ax + 7, cy + 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCheckpoint(ctx, t) {
    const cx = 21 * TILE;
    const cy = 5.9 * TILE;

    ctx.save();
    ctx.translate(cx, cy + 20);
    ctx.scale(1, 0.45);
    ctx.rotate(t * 0.45);
    ctx.strokeStyle = 'rgba(120, 215, 255, 0.88)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = '#4f5569';
    rr(ctx, cx - 32, cy + 6, 64, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#d4b362';
    ctx.lineWidth = 2;
    ctx.stroke();

    const bob = Math.sin(t * 2.2) * 3;
    const g = ctx.createLinearGradient(cx - 18, cy - 68, cx + 18, cy);
    g.addColorStop(0, '#eef7ff');
    g.addColorStop(0.5, '#9ed1f2');
    g.addColorStop(1, '#5882b0');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 78 + bob);
    ctx.lineTo(cx + 18, cy - 46 + bob);
    ctx.lineTo(cx + 14, cy + 4 + bob);
    ctx.lineTo(cx - 14, cy + 4 + bob);
    ctx.lineTo(cx - 18, cy - 46 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f8fbff';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const glow = 0.75 + Math.sin(t * 4) * 0.25;
    ctx.fillStyle = `rgba(255, 250, 205, ${glow})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48 + bob);
    ctx.lineTo(cx + 7, cy - 33 + bob);
    ctx.lineTo(cx, cy - 18 + bob);
    ctx.lineTo(cx - 7, cy - 33 + bob);
    ctx.closePath();
    ctx.fill();
  }

  function drawEnhanceAltar(ctx, t) {
    const cx = 9.6 * TILE;
    const cy = 6.7 * TILE;

    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.scale(1, 0.52);
    ctx.rotate(-t * 0.7);
    ctx.strokeStyle = 'rgba(255, 148, 56, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
      ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#3a3444';
    rr(ctx, cx - 26, cy - 6, 52, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.stroke();

    const fy = Math.sin(t * 3.1) * 5;
    ctx.save();
    ctx.translate(cx, cy - 28 + fy);
    ctx.shadowColor = '#fb923c';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(6, -12);
    ctx.lineTo(4, 12);
    ctx.lineTo(-4, 12);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-13, 11, 26, 5);
    ctx.fillRect(-3, 16, 6, 9);
    ctx.restore();
  }

  function drawFountain(ctx, t) {
    const cx = 13.6 * TILE;
    const cy = 14.6 * TILE;

    const aura = ctx.createRadialGradient(cx, cy + 4, 18, cx, cy + 4, 86);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 86, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, cy + 12, 62, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#757d90';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, 58, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d1b063';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const wg = ctx.createRadialGradient(cx, cy + 2, 4, cx, cy + 2, 48);
    wg.addColorStop(0, '#5eead4');
    wg.addColorStop(0.5, '#0ea5e9');
    wg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 48, 23, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 2; i++) {
      const p = (t * 0.58 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - p) * 0.78})`;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 12 + p * 32, 6 + p * 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#8b93a6';
    ctx.fillRect(cx - 8, cy - 26, 16, 28);
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(207, 250, 254, 0.85)';
    ctx.lineWidth = 2;
    [-1, 1].forEach((dir) => {
      const wob = Math.sin(t * 5.2 + dir) * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 30);
      ctx.quadraticCurveTo(cx + dir * 20, cy - 42 + wob, cx + dir * 27, cy + 2);
      ctx.stroke();
    });

    healSparkles.forEach((s) => {
      const cycle = (t * s.speed * 0.65 + s.phase) % 1;
      const sx = cx + Math.cos(s.angle + t * 0.25) * s.radius;
      const sy = cy + 6 - cycle * 38;
      const alpha = Math.sin(cycle * Math.PI) * 0.85;
      ctx.fillStyle = `rgba(165, 243, 252, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8 + (1 - cycle) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawKellyNPC(engine, ctx) {
    const px = 27.6 * TILE;
    const py = 13.6 * TILE;
    const cx = px + 16;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, py + 26, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.fillStyle = '#1e3a8a';
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 1.2;
    ctx.fillRect(px + 8, py + 18, 16, 14);
    ctx.strokeRect(px + 8, py + 18, 16, 14);
    ctx.beginPath();
    ctx.arc(cx, py + 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (engine && typeof engine.drawSharpLabel === 'function') {
      engine.drawSharpLabel(cx, py + 41, '👩‍🏫 Kelly 선생님', {
        bgColor: 'rgba(30, 58, 138, 0.95)',
        borderColor: '#60a5fa',
        textColor: '#fef08a',
        fontSize: 12,
        paddingX: 10,
        height: 21
      });
    }

    if (engine && typeof engine.drawFloatingQuestMarker === 'function' && window.MainApp && typeof window.MainApp.getTeacherQuestStatus === 'function') {
      const qStatus = window.MainApp.getTeacherQuestStatus('quest_kelly_tower_8f');
      if (qStatus && qStatus !== 'done') {
        engine.drawFloatingQuestMarker(cx, py - 18, qStatus);
      }
    }
  }

  function drawBridgeExit(ctx, t) {
    const x = 38.4 * TILE;
    const y = 8.4 * TILE;
    const w = 3.1 * TILE;
    const h = 4.2 * TILE;

    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
    g.addColorStop(1, 'rgba(30, 58, 138, 0.55)');
    ctx.fillStyle = g;
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.stroke();

    const shift = (t * 28) % 24;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const ax = x + 22 + ((i * 28 + shift) % 52);
      const ay = y + h / 2;
      ctx.beginPath();
      ctx.moveTo(ax - 8, ay - 16);
      ctx.lineTo(ax + 6, ay);
      ctx.lineTo(ax - 8, ay + 16);
      ctx.stroke();
    }
  }

  function drawCandelabra(ctx, x, y, t) {
    const flicker = Math.sin(t * 7 + x) * 0.08 + Math.sin(t * 13 + y) * 0.05;
    const glowR = 94;
    const rg = ctx.createRadialGradient(x, y - 24, 2, x, y - 24, glowR);
    rg.addColorStop(0, `rgba(255, 200, 90, ${0.56 + flicker})`);
    rg.addColorStop(0.45, 'rgba(255, 158, 56, 0.18)');
    rg.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y - 24, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c9a148';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y - 20);
    ctx.moveTo(x - 10, y - 14);
    ctx.quadraticCurveTo(x, y - 8, x + 10, y - 14);
    ctx.moveTo(x - 10, y - 14);
    ctx.lineTo(x - 10, y - 22);
    ctx.moveTo(x + 10, y - 14);
    ctx.lineTo(x + 10, y - 22);
    ctx.stroke();

    ctx.fillStyle = '#9c782d';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    [[-10, -22], [0, -26], [10, -22]].forEach(([dx, dy], i) => {
      ctx.fillStyle = '#f8f0d8';
      ctx.fillRect(x + dx - 2, y + dy - 4, 4, 7);
      const fh = 7 + Math.sin(t * 9 + i * 2 + x) * 1.4;
      ctx.fillStyle = '#ffb830';
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy - 8, 2.8, fh * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5c2';
      ctx.beginPath();
      ctx.arc(x + dx, y + dy - 7, 1.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawLightBeams(ctx) {
    ctx.save();
    [3.6, 10.6, 16.0, 25.8, 31.4, 37.8].forEach((tx) => {
      const x = tx * TILE;
      const g = ctx.createLinearGradient(x, 100, x + 150, 440);
      g.addColorStop(0, 'rgba(125, 165, 255, 0.10)');
      g.addColorStop(1, 'rgba(125, 165, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 24, 110);
      ctx.lineTo(x + 28, 110);
      ctx.lineTo(x + 190, 450);
      ctx.lineTo(x + 70, 450);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function drawAmbientParticles(ctx, dt, now) {
    ambientParticles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 80) { p.y = H - 50; p.x = Math.random() * W; }
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      const alpha = 0.68 * (0.6 + Math.sin(now * 0.002 + p.phase) * 0.4);
      ctx.fillStyle = p.kind === 'gold'
        ? `rgba(255, 220, 130, ${alpha})`
        : `rgba(240, 248, 255, ${alpha * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawFacilityLabels(engine) {
    if (!engine || typeof engine.drawSharpLabel !== 'function') return;
    const opts = {
      bgColor: 'rgba(15, 23, 42, 0.86)',
      borderColor: 'rgba(218, 185, 112, 0.75)',
      textColor: '#f8fafc',
      fontSize: 12,
      paddingX: 9,
      height: 21
    };
    engine.drawSharpLabel(2.7 * TILE, 7.6 * TILE, '🌑 8층 내려가는 계단', opts);
    engine.drawSharpLabel(21.0 * TILE, 7.9 * TILE, '✨ 9층 체크포인트 비석', opts);
    engine.drawSharpLabel(9.6 * TILE, 4.9 * TILE, '🔥 장비 강화대', opts);
    engine.drawSharpLabel(13.4 * TILE, 5.1 * TILE, '🧪 소비품 제작대', opts);
    engine.drawSharpLabel(17.0 * TILE, 5.1 * TILE, '💍 장신구 세공대', opts);
    engine.drawSharpLabel(28.1 * TILE, 8.2 * TILE, '🏪 매점', opts);
    engine.drawSharpLabel(34.0 * TILE, 7.8 * TILE, '🏆 랭킹보드', opts);
    engine.drawSharpLabel(13.6 * TILE, 12.6 * TILE, '⛲ 치유의 샘', opts);
    engine.drawSharpLabel(39.8 * TILE, 7.8 * TILE, '🌉 구름다리', opts);
  }

  window.AdminTowerRenderer = {
    render9F(engine) {
      const ctx = engine.ctx;
      const now = performance.now();
      const dt = Math.min((now - lastFrameAt) / 1000, 0.05);
      lastFrameAt = now;
      const t = now / 1000;

      const cache = ensureStaticCache(engine.renderScale || 2);
      ctx.save();
      ctx.drawImage(cache, 0, 0, W, H);

      drawBanners(ctx, t);
      drawStairs8F(ctx, t, dt);
      drawCheckpoint(ctx, t);
      drawEnhanceAltar(ctx, t);
      drawFountain(ctx, t);
      drawKellyNPC(engine, ctx);
      drawBridgeExit(ctx, t);

      CANDELABRAS.forEach(([x, y]) => drawCandelabra(ctx, x, y, t));
      drawLightBeams(ctx);
      drawAmbientParticles(ctx, dt, now);

      const vg = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 760);
      vg.addColorStop(0, 'rgba(10, 12, 28, 0)');
      vg.addColorStop(1, 'rgba(8, 10, 24, 0.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

      drawFacilityLabels(engine);
      ctx.restore();
    },

    isCollisionBlocked(x, y) {
      const tx = x / TILE;
      const ty = y / TILE;

      // Open east cloud bridge exit portal corridor
      const inEastBridge = (tx >= 38.0 && ty >= 8.2 && ty <= 12.6);
      // Open west 8F abyssal descent corridor (player walks in to descend to 8F)
      const inWestStairs = (tx < 4.1 && ty >= 8.5 && ty <= 12.3);
      if (!inEastBridge && !inWestStairs && (tx < 1.1 || tx >= 40.9 || ty < 4.8 || ty >= 18.4)) return true;

      // West 8F stairs side frames only (keep center open)
      if (tx < 4.1 && ((ty >= 8.0 && ty < 8.5) || (ty > 12.3 && ty <= 12.9))) return true;

      // Upper maintenance zone props
      if (tx >= 8.1 && tx <= 11.1 && ty >= 5.2 && ty <= 7.4) return true; // Enhance altar
      if (tx >= 11.9 && tx <= 14.9 && ty >= 5.4 && ty <= 7.1) return true; // Consumable craft
      if (tx >= 15.5 && tx <= 18.5 && ty >= 5.4 && ty <= 7.1) return true; // Accessory craft
      if (tx >= 19.8 && tx <= 22.2 && ty >= 4.4 && ty <= 6.8) return true; // Checkpoint obelisk
      if (tx >= 25.9 && tx <= 30.4 && ty >= 5.0 && ty <= 7.3) return true; // Shop stall
      if (tx >= 32.6 && tx <= 35.4 && ty >= 4.6 && ty <= 6.9) return true; // Ranking board

      // Central pillars (small solid footprint)
      const pillars = [
        [7.0, 8.3], [18.8, 8.3], [23.2, 8.3], [36.2, 8.3],
        [7.0, 17.5], [18.8, 17.5], [23.2, 17.5], [36.2, 17.5]
      ];
      for (const [px, py] of pillars) {
        if (Math.abs(tx - px) < 0.65 && Math.abs(ty - py) < 0.45) return true;
      }

      // South bookshelves & benches
      if (tx >= 6.2 && tx <= 9.2 && ty >= 16.0 && ty <= 17.4) return true;
      if (tx >= 30.8 && tx <= 33.8 && ty >= 16.0 && ty <= 17.4) return true;
      if (tx >= 34.4 && tx <= 37.4 && ty >= 16.0 && ty <= 17.4) return true;
      if (tx >= 7.4 && tx <= 10.1 && ty >= 12.2 && ty <= 12.9) return true;
      if (tx >= 31.8 && tx <= 34.5 && ty >= 12.2 && ty <= 12.9) return true;

      // Healing fountain basin
      const fdx = (tx - 13.6) / 1.85;
      const fdy = (ty - 14.7) / 0.95;
      if (fdx * fdx + fdy * fdy < 1) return true;

      // Kelly 선생님 standing spot
      if (Math.hypot(tx - 28.1, ty - 14.3) < 0.55) return true;

      return false;
    },

    // =========================================================================
    // 🌑 행정동 8층 (제1전투구역 · 짙은 흑암 · 44 × 22 타일)
    // =========================================================================
    update8FMonsters(now = Date.now()) {
      const f8 = window.WORLD_DATA && window.WORLD_DATA.room_admin_8f;
      if (!f8 || !Array.isArray(f8.monsters)) return;
      const t = now / 1000;
      for (const mob of f8.monsters) {
        if (mob.defeated) {
          if (mob.respawnAt && now >= mob.respawnAt) {
            mob.defeated = false;
            mob.hp = mob.maxHp;
            mob.respawnAt = 0;
          } else {
            continue;
          }
        }
        if (mob.inBattle) continue;
        mob.x = mob.baseX + Math.sin(t * mob.spd + mob.ph) * mob.rx;
        mob.y = mob.baseY + Math.cos(t * mob.spd * 0.8 + mob.ph) * mob.ry;
      }
    },

    render8F(engine) {
      const ctx = engine.ctx;
      const now = performance.now();
      const dt = Math.min((now - lastFrame8At) / 1000, 0.05);
      lastFrame8At = now;
      const t = now / 1000;
      const app = window.MainApp;

      const cache = ensureStaticCache8F(engine.renderScale || 2);
      ctx.save();
      ctx.drawImage(cache, 0, 0, W8, H8);

      draw8FBanners(ctx, t);
      draw8FArenaCircle(ctx, t);
      draw8FSafeZoneGlow(ctx, t);

      const cp8Lit = !!(app && typeof app.isTowerCheckpointUnlocked === 'function' && app.isTowerCheckpointUnlocked(8));
      const isTeacher8 = !!(app && app.playerData && (app.playerData.isTeacher || app.playerData.studentId === '교사'));
      const boss8Cleared = isTeacher8 || !!(app && typeof app.hasClearedTowerBoss === 'function' && app.hasClearedTowerBoss(8));
      const barrier = (app && typeof app.getAdmin8fBarrierStatus === 'function')
        ? app.getAdmin8fBarrierStatus()
        : { candles: [false, false], candlesLit: 0, kills: 0, broken: false };

      draw8FStairs7F(ctx, t, dt, boss8Cleared);
      draw8FStairs9F(ctx, t);
      draw8FCheckpoint(ctx, t, cp8Lit);
      draw8FRuneCandle(ctx, 24.4 * TILE, 6.2 * TILE, t, !!barrier.candles[0]);
      draw8FRuneCandle(ctx, 24.4 * TILE, 17.6 * TILE, t, !!barrier.candles[1]);

      // Depth-sorted roaming monsters (7 total)
      const f8 = window.WORLD_DATA && window.WORLD_DATA.room_admin_8f;
      if (f8 && Array.isArray(f8.monsters)) {
        const alive = f8.monsters.filter((m) => !m.defeated).sort((a, b) => a.y - b.y);
        alive.forEach((m) => {
          const mx = m.x * TILE;
          const my = m.y * TILE;
          if (m.kind === 'wisp') draw8FWisp(ctx, mx, my, t, m.ph);
          else if (m.kind === 'tome') draw8FTome(ctx, mx, my, t, m.ph);
          else if (m.kind === 'sentinel') draw8FSentinel(ctx, mx, my, t, m.ph);
          else if (m.kind === 'boss') draw8FWatcherBoss(ctx, mx, my, t, !barrier.broken);
        });

        // Monster sharp labels
        if (typeof engine.drawSharpLabel === 'function') {
          alive.forEach((m) => {
            const mx = m.x * TILE;
            const my = m.y * TILE;
            if (m.kind === 'boss') {
              const bLabel = barrier.broken
                ? `👁️ ${m.name}`
                : '🔮 결계 보호 중';
              engine.drawSharpLabel(mx, my - 76, bLabel, {
                bgColor: barrier.broken ? 'rgba(88, 28, 135, 0.94)' : 'rgba(30, 27, 75, 0.94)',
                borderColor: barrier.broken ? '#e879f9' : '#818cf8',
                textColor: '#fef08a',
                fontSize: 12,
                paddingX: 10,
                height: 22
              });
            } else {
              const ly = m.kind === 'sentinel' ? my - 46 : my - 38;
              engine.drawSharpLabel(mx, ly, `${m.icon} ${m.name}`, {
                bgColor: m.type === 'elite' ? 'rgba(30, 41, 59, 0.92)' : 'rgba(15, 23, 42, 0.88)',
                borderColor: m.type === 'elite' ? '#facc15' : 'rgba(148, 163, 184, 0.7)',
                textColor: '#f8fafc',
                fontSize: 11.5,
                paddingX: 8,
                height: 20
              });
            }
          });
        }
      }

      TORCHES_8F.forEach(([x, y, kind]) => draw8FTorch(ctx, x, y, kind, t));
      draw8FParticles(ctx, dt, now);

      // Facility sharp labels
      if (typeof engine.drawSharpLabel === 'function') {
        const fOpts = {
          bgColor: 'rgba(15, 23, 42, 0.88)',
          borderColor: 'rgba(168, 132, 224, 0.72)',
          textColor: '#f8fafc',
          fontSize: 12,
          paddingX: 9,
          height: 21
        };
        engine.drawSharpLabel(41.2 * TILE, 8.1 * TILE, '⬆️ 9층 올라가는 계단', fOpts);
        engine.drawSharpLabel(
          33.4 * TILE,
          8.5 * TILE,
          cp8Lit ? '✨ 8층 체크포인트 비석' : '✨ 8층 체크포인트 비석 (소등)',
          fOpts
        );
        engine.drawSharpLabel(
          24.4 * TILE,
          5.0 * TILE,
          barrier.candles[0] ? '🔥 북쪽 룬 촛대' : '🕯️ 북쪽 룬 촛대 (소등)',
          fOpts
        );
        engine.drawSharpLabel(
          24.4 * TILE,
          16.4 * TILE,
          barrier.candles[1] ? '🔥 남쪽 룬 촛대' : '🕯️ 남쪽 룬 촛대 (소등)',
          fOpts
        );
        engine.drawSharpLabel(
          2.8 * TILE,
          7.8 * TILE,
          boss8Cleared ? '🌑 7층 내려가는 계단 (봉인 해제)' : '🔒 7층 내려가는 계단',
          fOpts
        );
      }

      ctx.restore();
    },

    // Gentle dark lantern vision overlay rendered right after player & before sharp world labels
    render8FPostPlayer(engine) {
      if (!engine || !engine.player) return;
      const ctx = engine.ctx;
      const tx = engine.player.x / TILE;
      const depth = Math.max(0, Math.min(1, (31.5 - tx) / 14));
      if (depth <= 0.01) return;

      const px = engine.player.x + 12;
      const py = engine.player.y + 10;
      ctx.save();
      const grad = ctx.createRadialGradient(px, py, 170, px, py, 440);
      grad.addColorStop(0, 'rgba(4, 2, 12, 0)');
      grad.addColorStop(0.55, `rgba(4, 2, 12, ${(0.28 * depth).toFixed(3)})`);
      grad.addColorStop(1, `rgba(4, 2, 12, ${(0.56 * depth).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W8, H8);
      ctx.restore();
    },

    isCollisionBlocked8F(x, y) {
      const tx = x / TILE;
      const ty = y / TILE;

      // Open east 9F return stairs opening
      const inEastStairs = (tx >= 39.2 && ty >= 8.6 && ty <= 13.4);
      if (!inEastStairs && (tx < 1.1 || tx >= 42.9 || ty < 4.8 || ty >= 19.6)) return true;

      // 6 Gothic pillars
      const pillars = [
        [11.6, 8.0], [11.6, 18.5],
        [26.8, 8.0], [26.8, 18.5],
        [37.8, 8.0], [37.8, 18.5]
      ];
      for (const [px, py] of pillars) {
        if (Math.abs(tx - px) < 0.65 && Math.abs(ty - py) < 0.48) return true;
      }

      // 8F checkpoint pedestal
      if (tx >= 32.3 && tx <= 34.5 && ty >= 5.2 && ty <= 7.1) return true;

      return false;
    }
  };

  // =========================================================================
  // 8F Static Cache & Helpers (Dark Obsidian Combat Floor · 44 × 22)
  // =========================================================================
  const COLS8 = 44;
  const ROWS8 = 22;
  const W8 = COLS8 * TILE; // 1408
  const H8 = ROWS8 * TILE; // 704
  let staticCache8 = null;
  let staticCache8Scale = 0;
  let lastFrame8At = performance.now();

  const CRACKS_8F = [
    [6.5, 6.2, 36, 18], [11.2, 16.5, 44, -22], [17.8, 7.2, 30, 14],
    [24.5, 14.0, 48, 12], [28.0, 8.8, 28, -16], [34.2, 16.8, 40, 18],
    [14.2, 18.2, 36, -12], [20.5, 12.1, 32, 22], [37.0, 13.4, 28, -14]
  ];
  const RUBBLE_8F = [
    [6.2, 7.1, 6], [10.4, 15.2, 5], [13.5, 6.8, 7], [16.9, 17.5, 5],
    [23.8, 18.0, 6], [27.4, 6.5, 5], [30.6, 17.2, 6], [35.4, 7.4, 4],
    [11.8, 18.1, 7], [9.4, 6.6, 6]
  ];
  const TORCHES_8F = [
    [7.0 * TILE, 5.2 * TILE, 'blue'],
    [14.2 * TILE, 5.2 * TILE, 'blue'],
    [21.6 * TILE, 5.2 * TILE, 'amber'],
    [29.2 * TILE, 5.2 * TILE, 'amber'],
    [37.4 * TILE, 5.2 * TILE, 'amber'],
    [13.4 * TILE, 16.5 * TILE, 'blue'],
    [25.6 * TILE, 16.5 * TILE, 'amber'],
    [36.6 * TILE, 16.5 * TILE, 'amber']
  ];
  const deepMiasma8F = Array.from({ length: 32 }, () => ({
    x: (1.2 + Math.random() * 3.0) * TILE,
    y: (8.5 + Math.random() * 4.8) * TILE,
    vx: 16 + Math.random() * 36,
    vy: (Math.random() - 0.5) * 20,
    r: 12 + Math.random() * 20,
    life: Math.random(),
    speed: 0.22 + Math.random() * 0.26,
    seed: Math.random() * Math.PI * 2
  }));
  const spores8F = Array.from({ length: 34 }, (_, i) => ({
    x: Math.random() * W8,
    y: 110 + Math.random() * (H8 - 160),
    r: 1.1 + Math.random() * 2.0,
    vx: (Math.random() - 0.5) * 10,
    vy: -4 - Math.random() * 10,
    ph: Math.random() * Math.PI * 2,
    kind: i % 3 === 0 ? 'blue' : (i % 3 === 1 ? 'gold' : 'violet')
  }));

  function ensureStaticCache8F(renderScale) {
    const scale = Math.max(1, Math.min(2, Number(renderScale) || 2));
    if (staticCache8 && staticCache8Scale === scale) return staticCache8;

    const c = document.createElement('canvas');
    c.width = Math.round(W8 * scale);
    c.height = Math.round(H8 * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);

    // Dark obsidian marble floor
    ctx.fillStyle = '#0e0d15';
    ctx.fillRect(0, 0, W8, H8);
    for (let r = 4; r < 20; r++) {
      for (let col = 0; col < COLS8; col++) {
        const x = col * TILE;
        const y = r * TILE;
        ctx.fillStyle = (r + col) % 2 === 0 ? '#2d2938' : '#24212e';
        ctx.fillRect(x, y, TILE, TILE);
        const westFactor = Math.max(0, 1 - col / 24);
        if (westFactor > 0.05) {
          ctx.fillStyle = `rgba(18, 10, 32, ${westFactor * 0.36})`;
          ctx.fillRect(x, y, TILE, TILE);
        }
        ctx.strokeStyle = 'rgba(10, 8, 18, 0.38)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
      }
    }

    // Cracks & rubble
    ctx.strokeStyle = 'rgba(6, 5, 10, 0.72)';
    ctx.lineWidth = 1.6;
    CRACKS_8F.forEach(([tx, ty, dx, dy]) => {
      const sx = tx * TILE;
      const sy = ty * TILE;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + dx * 0.4, sy + dy * 0.6);
      ctx.lineTo(sx + dx * 0.75, sy + dy * 0.2);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.stroke();
    });
    RUBBLE_8F.forEach(([tx, ty, sz]) => {
      const x = tx * TILE;
      const y = ty * TILE;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x + 2, y + 3, sz + 3, sz - 1);
      ctx.fillStyle = '#423d4e';
      ctx.fillRect(x, y, sz, sz - 1);
      ctx.fillStyle = '#544e62';
      ctx.fillRect(x, y, sz - 2, 2);
    });

    // Safe landing zone divider line (east checkpoint zone: tx >= 30.2)
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.fillRect(30.2 * TILE, 4.4 * TILE, 12.6 * TILE, 15.2 * TILE);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(30.2 * TILE, 4.5 * TILE);
    ctx.lineTo(30.2 * TILE, 19.5 * TILE);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.strokeStyle = 'rgba(120, 102, 160, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, 4 * TILE + 10, W8 - 36, 16 * TILE - 20);

    // North dark gothic wall
    const wallH = 4 * TILE + 12;
    const wg = ctx.createLinearGradient(0, 0, 0, wallH);
    wg.addColorStop(0, '#15121d');
    wg.addColorStop(0.7, '#231f30');
    wg.addColorStop(1, '#13101a');
    ctx.fillStyle = wg;
    ctx.fillRect(0, 0, W8, wallH);
    ctx.strokeStyle = 'rgba(8, 6, 14, 0.45)';
    ctx.lineWidth = 1;
    for (let y = 18; y < wallH; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W8, y);
      ctx.stroke();
      const off = (y / 22) % 2 === 0 ? 0 : 28;
      for (let x = off; x < W8; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#322d40';
    ctx.fillRect(0, wallH - 12, W8, 12);

    // Narrow gothic slit windows
    [4.8, 11.4, 18.0, 25.0, 38.6].forEach((tx, idx) => {
      const cx = tx * TILE;
      const wy = 28;
      const ww = 38;
      const wh = 76;
      ctx.fillStyle = '#120f1a';
      ctx.beginPath();
      ctx.moveTo(cx - ww / 2 - 5, wy + wh);
      ctx.lineTo(cx - ww / 2 - 5, wy + 24);
      ctx.quadraticCurveTo(cx - ww / 2 - 5, wy - 4, cx, wy - 8);
      ctx.quadraticCurveTo(cx + ww / 2 + 5, wy - 4, cx + ww / 2 + 5, wy + 24);
      ctx.lineTo(cx + ww / 2 + 5, wy + wh);
      ctx.closePath();
      ctx.fill();
      const g = ctx.createLinearGradient(cx, wy, cx, wy + wh);
      g.addColorStop(0, idx < 2 ? '#4c2c7a' : '#2e437d');
      g.addColorStop(1, idx < 2 ? '#181129' : '#11182f');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - ww / 2, wy + wh - 2);
      ctx.lineTo(cx - ww / 2, wy + 24);
      ctx.quadraticCurveTo(cx - ww / 2, wy + 2, cx, wy - 2);
      ctx.quadraticCurveTo(cx + ww / 2, wy + 2, cx + ww / 2, wy + 24);
      ctx.lineTo(cx + ww / 2, wy + wh - 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0e0c16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, wy);
      ctx.lineTo(cx, wy + wh - 2);
      ctx.moveTo(cx - ww / 2, wy + 38);
      ctx.lineTo(cx + ww / 2, wy + 38);
      ctx.stroke();
    });

    // Torn deep navy carpet segments + scorch mark
    const cy = 9.8 * TILE;
    const ch = 2.4 * TILE;
    [[26.2 * TILE, 14.0 * TILE], [11.4 * TILE, 13.6 * TILE]].forEach(([x, w], idx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(x - 2, cy + 3, w + 4, ch + 2);
      ctx.fillStyle = '#162b4d';
      ctx.beginPath();
      ctx.moveTo(x, cy);
      ctx.lineTo(x + w, cy);
      ctx.lineTo(x + w + (idx === 0 ? 0 : -10), cy + ch * 0.35);
      ctx.lineTo(x + w + (idx === 0 ? 0 : 4), cy + ch * 0.65);
      ctx.lineTo(x + w, cy + ch);
      ctx.lineTo(x, cy + ch);
      ctx.lineTo(x + (idx === 1 ? 12 : -8), cy + ch * 0.6);
      ctx.lineTo(x + (idx === 1 ? -4 : 6), cy + ch * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(182, 198, 224, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + 8, cy + 7);
      ctx.lineTo(x + w - 8, cy + 7);
      ctx.moveTo(x + 8, cy + ch - 7);
      ctx.lineTo(x + w - 8, cy + ch - 7);
      ctx.stroke();
    });
    ctx.fillStyle = 'rgba(10, 8, 16, 0.55)';
    ctx.beginPath();
    ctx.ellipse(25.6 * TILE, 11.0 * TILE, 26, 32, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // 6 gothic pillars (some broken)
    draw8FPillar(ctx, 11.6 * TILE, 8.3 * TILE, false);
    draw8FPillar(ctx, 11.6 * TILE, 18.8 * TILE, true);
    draw8FPillar(ctx, 26.8 * TILE, 8.3 * TILE, true);
    draw8FPillar(ctx, 26.8 * TILE, 18.8 * TILE, false);
    draw8FPillar(ctx, 37.8 * TILE, 8.3 * TILE, false);
    draw8FPillar(ctx, 37.8 * TILE, 18.8 * TILE, false);

    staticCache8 = c;
    staticCache8Scale = scale;
    return staticCache8;
  }

  function draw8FPillar(ctx, cx, by, broken) {
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, by + 4, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3548';
    rr(ctx, cx - 18, by - 14, 36, 16, 3);
    ctx.fill();
    const sg = ctx.createLinearGradient(cx - 13, 0, cx + 13, 0);
    sg.addColorStop(0, '#2a2636');
    sg.addColorStop(0.35, '#544e66');
    sg.addColorStop(1, '#201c2a');
    ctx.fillStyle = sg;
    if (broken) {
      ctx.beginPath();
      ctx.moveTo(cx - 13, by - 12);
      ctx.lineTo(cx - 13, by - 42);
      ctx.lineTo(cx - 4, by - 50);
      ctx.lineTo(cx + 6, by - 38);
      ctx.lineTo(cx + 13, by - 46);
      ctx.lineTo(cx + 13, by - 12);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(cx - 13, by - 82, 26, 70);
      ctx.fillStyle = '#4a435a';
      rr(ctx, cx - 19, by - 92, 38, 12, 3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(181, 148, 73, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function draw8FBanners(ctx, t) {
    [8.2, 21.5, 36.6].forEach((bx) => {
      const x = bx * TILE;
      const y = 32;
      const sway = Math.sin(t * 1.5 + bx) * 1.5;
      ctx.fillStyle = '#9c824a';
      ctx.fillRect(x - 16, y - 4, 32, 4);
      ctx.fillStyle = '#15294a';
      ctx.beginPath();
      ctx.moveTo(x - 13, y);
      ctx.lineTo(x + 13, y);
      ctx.lineTo(x + 13 + sway, y + 54);
      ctx.lineTo(x + 5 + sway, y + 48);
      ctx.lineTo(x + sway, y + 66);
      ctx.lineTo(x - 7 + sway, y + 50);
      ctx.lineTo(x - 13 + sway, y + 54);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(201, 212, 232, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#d8c584';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VIII', x + sway * 0.45, y + 29);
    });
  }

  function draw8FArenaCircle(ctx, t) {
    const cx = 19.6 * TILE;
    const cy = 11.0 * TILE;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.72);
    ctx.rotate(t * 0.08);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 86, Math.sin(a) * 86);
      ctx.lineTo(Math.cos(a) * 124, Math.sin(a) * 124);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw8FSafeZoneGlow(ctx, t) {
    const pulse = 0.14 + Math.sin(t * 2) * 0.04;
    const g = ctx.createRadialGradient(36 * TILE, 11 * TILE, 20, 36 * TILE, 11 * TILE, 190);
    g.addColorStop(0, `rgba(125, 211, 252, ${pulse})`);
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(30.2 * TILE, 4.4 * TILE, 12.6 * TILE, 15.2 * TILE);
  }

  function draw8FTorch(ctx, x, y, kind, t) {
    const flick = Math.sin(t * 7.5 + x) * 0.08 + Math.sin(t * 14 + y) * 0.05;
    const isBlue = kind === 'blue';
    const rg = ctx.createRadialGradient(x, y - 20, 2, x, y - 20, 105);
    if (isBlue) {
      rg.addColorStop(0, `rgba(96, 175, 255, ${0.52 + flick})`);
      rg.addColorStop(0.45, 'rgba(56, 118, 224, 0.16)');
      rg.addColorStop(1, 'rgba(40, 90, 200, 0)');
    } else {
      rg.addColorStop(0, `rgba(255, 198, 92, ${0.52 + flick})`);
      rg.addColorStop(0.45, 'rgba(255, 145, 52, 0.16)');
      rg.addColorStop(1, 'rgba(255, 120, 32, 0)');
    }
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y - 20, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a08446';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y - 18);
    ctx.stroke();
    const fh = 8 + Math.sin(t * 10 + x) * 1.8;
    ctx.fillStyle = isBlue ? '#38bdf8' : '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(x, y - 22, 4, fh * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBlue ? '#e0f2fe' : '#fef9c3';
    ctx.beginPath();
    ctx.arc(x, y - 20, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw8FStairs7F(ctx, t, dt, unlocked) {
    const x = 1.0 * TILE;
    const y = 8.3 * TILE;
    const w = 3.6 * TILE;
    const h = 5.4 * TILE;
    const cx = x + w / 2;
    const cy = y + h / 2;

    const spill = ctx.createRadialGradient(x + w, cy, 18, x + w + 42, cy, 195);
    spill.addColorStop(0, 'rgba(3, 1, 8, 0.92)');
    spill.addColorStop(0.35, unlocked ? 'rgba(24, 62, 112, 0.48)' : 'rgba(22, 6, 40, 0.65)');
    spill.addColorStop(0.7, 'rgba(18, 8, 32, 0.22)');
    spill.addColorStop(1, 'rgba(10, 4, 18, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.ellipse(x + w + 32, cy, 190, 145, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#07050c';
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 10);
    ctx.fill();
    ctx.strokeStyle = unlocked ? '#38bdf8' : '#4c2c70';
    ctx.lineWidth = 4;
    ctx.stroke();

    const depth = ctx.createLinearGradient(x, y, x + w, y);
    depth.addColorStop(0, '#000002');
    depth.addColorStop(0.6, '#05020a');
    depth.addColorStop(1, '#1d102c');
    ctx.fillStyle = depth;
    rr(ctx, x, y, w, h, 8);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const sx = x + w - 14 - i * 16;
      const sy = y + 12 + i * 9;
      const sh = h - 24 - i * 18;
      if (sh <= 14) break;
      ctx.fillStyle = `rgb(${Math.max(4, 30 - i * 5)}, ${Math.max(2, 18 - i * 3)}, ${Math.max(8, 42 - i * 6)})`;
      ctx.fillRect(sx, sy, 14, sh);
    }

    deepMiasma8F.forEach((m) => {
      m.life += m.speed * dt;
      if (m.life >= 1) {
        m.life = 0;
        m.x = (1.4 + Math.random() * 2.8) * TILE;
        m.y = (8.6 + Math.random() * 4.6) * TILE;
        m.vx = 20 + Math.random() * 38;
        m.vy = (Math.random() - 0.5) * 24;
        m.r = 12 + Math.random() * 20;
      }
      m.x += m.vx * dt;
      m.y += (m.vy + Math.sin(t * 2.4 + m.seed) * 12) * dt;
      const fade = Math.sin(m.life * Math.PI);
      const rad = m.r * (0.75 + m.life * 0.95);
      const mg = ctx.createRadialGradient(m.x, m.y, 1, m.x, m.y, rad);
      mg.addColorStop(0, `rgba(4, 1, 10, ${0.78 * fade})`);
      mg.addColorStop(0.5, unlocked ? `rgba(14, 116, 144, ${0.38 * fade})` : `rgba(46, 14, 78, ${0.46 * fade})`);
      mg.addColorStop(1, 'rgba(18, 6, 32, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(m.x, m.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    const pulse = 0.55 + Math.sin(t * 2.8) * 0.25;
    ctx.strokeStyle = unlocked ? `rgba(56, 189, 248, ${pulse})` : `rgba(147, 86, 224, ${pulse})`;
    ctx.lineWidth = 2.6;
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 6);
    ctx.stroke();

    if (!unlocked) {
      ctx.fillStyle = 'rgba(10, 4, 18, 0.94)';
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '17px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', cx, cy + 1);
    }
  }

  function draw8FStairs9F(ctx, t) {
    const x = 39.6 * TILE;
    const y = 8.6 * TILE;
    const w = 3.3 * TILE;
    const h = 4.8 * TILE;
    const cx = x + w / 2;
    const cy = y + h / 2;

    const glow = ctx.createRadialGradient(cx, cy, 12, cx - 10, cy, 120);
    glow.addColorStop(0, 'rgba(255, 220, 140, 0.34)');
    glow.addColorStop(0.55, 'rgba(96, 165, 250, 0.14)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy, 118, 92, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#334155';
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#d4af59';
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const sx = x + 10 + i * 16;
      const sy = y + 10 + i * 5;
      const shade = 110 + i * 18;
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 12})`;
      ctx.fillRect(sx, sy, 14, h - 20 - i * 10);
    }

    const shift = (t * 24) % 20;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 2; i++) {
      const ax = x + 24 + ((i * 26 + shift) % 50);
      ctx.beginPath();
      ctx.moveTo(ax - 7, cy - 14);
      ctx.lineTo(ax + 6, cy);
      ctx.lineTo(ax - 7, cy + 14);
      ctx.stroke();
    }
  }

  function draw8FCheckpoint(ctx, t, lit) {
    const cx = 33.4 * TILE;
    const cy = 6.2 * TILE;
    if (lit) {
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, 90);
      aura.addColorStop(0, 'rgba(96, 200, 255, 0.36)');
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 14, 88, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy + 18);
      ctx.scale(1, 0.45);
      ctx.rotate(t * 0.55);
      ctx.strokeStyle = 'rgba(120, 215, 255, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    ctx.fillStyle = lit ? '#4f5569' : '#353440';
    rr(ctx, cx - 28, cy + 6, 56, 18, 5);
    ctx.fill();
    ctx.strokeStyle = lit ? '#d4b362' : '#585566';
    ctx.lineWidth = 2;
    ctx.stroke();

    const bob = lit ? Math.sin(t * 2.4) * 3 : 0;
    const g = ctx.createLinearGradient(cx - 16, cy - 62, cx + 16, cy);
    if (lit) {
      g.addColorStop(0, '#eef7ff');
      g.addColorStop(0.5, '#7dd3fc');
      g.addColorStop(1, '#3b82f6');
    } else {
      g.addColorStop(0, '#6b7280');
      g.addColorStop(0.5, '#4b5563');
      g.addColorStop(1, '#1f2937');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 70 + bob);
    ctx.lineTo(cx + 16, cy - 42 + bob);
    ctx.lineTo(cx + 12, cy + 4 + bob);
    ctx.lineTo(cx - 12, cy + 4 + bob);
    ctx.lineTo(cx - 16, cy - 42 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = lit ? '#f8fbff' : '#374151';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (lit) {
      ctx.fillStyle = `rgba(255, 250, 205, ${0.75 + Math.sin(t * 4) * 0.25})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 44 + bob);
      ctx.lineTo(cx + 6, cy - 30 + bob);
      ctx.lineTo(cx, cy - 16 + bob);
      ctx.lineTo(cx - 6, cy - 30 + bob);
      ctx.closePath();
      ctx.fill();
    }
  }

  function draw8FRuneCandle(ctx, x, y, t, lit) {
    // Ground rune ring
    ctx.save();
    ctx.strokeStyle = lit ? 'rgba(56, 189, 248, 0.72)' : 'rgba(139, 92, 246, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 28, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (lit) {
      const rg = ctx.createRadialGradient(x, y - 18, 4, x, y - 18, 72);
      rg.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      rg.addColorStop(0.4, 'rgba(56, 189, 248, 0.34)');
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y - 18, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate brass brazier stand
    ctx.fillStyle = lit ? '#c9a148' : '#585060';
    ctx.fillRect(x - 10, y - 2, 20, 8);
    ctx.fillRect(x - 4, y - 16, 8, 16);
    ctx.fillStyle = lit ? '#fde68a' : '#71717a';
    ctx.fillRect(x - 6, y - 24, 12, 10);

    if (lit) {
      const fh = 12 + Math.sin(t * 9 + x) * 2.4;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(x, y - 31, 6, fh * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(x, y - 29, 3.2, fh * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(x - 1, y - 27, 2, 4);
    }
  }

  function draw8FWisp(ctx, x, y, t, ph) {
    const bob = Math.sin(t * 3.4 + ph) * 6;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const rg = ctx.createRadialGradient(x, y - 10 + bob, 4, x, y - 10 + bob, 32);
    rg.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
    rg.addColorStop(0.55, 'rgba(59, 130, 246, 0.25)');
    rg.addColorStop(1, 'rgba(30, 58, 138, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y - 10 + bob, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(x, y - 28 + bob);
    ctx.quadraticCurveTo(x + 15, y - 12 + bob, x + 9, y + 3 + bob);
    ctx.quadraticCurveTo(x, y + 8 + bob, x - 9, y + 3 + bob);
    ctx.quadraticCurveTo(x - 15, y - 12 + bob, x, y - 28 + bob);
    ctx.fill();
    ctx.fillStyle = '#b48a3a';
    ctx.fillRect(x - 9, y + 1 + bob, 18, 5);
    ctx.fillRect(x - 3, y + 6 + bob, 6, 7);
    ctx.beginPath();
    ctx.ellipse(x, y + 13 + bob, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x - 5, y - 10 + bob, 3.5, 4);
    ctx.fillRect(x + 2, y - 10 + bob, 3.5, 4);
  }

  function draw8FTome(ctx, x, y, t, ph) {
    const bob = Math.sin(t * 2.9 + ph) * 5;
    const flap = Math.sin(t * 6.5 + ph) * 0.28;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y - 6 + bob);
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.rotate(dir * (0.28 + flap));
      ctx.fillStyle = '#7f1d2d';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(dir * 22, -16);
      ctx.lineTo(dir * 20, 12);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d4af59';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#f5eedc';
      ctx.fillRect(dir > 0 ? 2 : -18, -10, 16, 17);
      ctx.restore();
    });
    ctx.fillStyle = '#1e293b';
    rr(ctx, -6, -12, 12, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw8FSentinel(ctx, x, y, t, ph) {
    const bob = Math.sin(t * 2.2 + ph) * 2.2;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 20, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(x, y + 25, 26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 10 + bob);
    ctx.lineTo(x + 14, y - 10 + bob);
    ctx.lineTo(x + 18, y + 22);
    ctx.lineTo(x - 18, y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e5dfd1';
    rr(ctx, x - 12, y - 12 + bob, 24, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#d4af59';
    ctx.fillRect(x - 2, y - 6 + bob, 4, 14);
    ctx.fillRect(x - 7, y - 2 + bob, 14, 3);
    ctx.fillStyle = '#f3ece0';
    ctx.beginPath();
    ctx.arc(x - 14, y - 8 + bob, 7.5, 0, Math.PI * 2);
    ctx.arc(x + 14, y - 8 + bob, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();
    ctx.fillStyle = '#ede8dc';
    rr(ctx, x - 9, y - 30 + bob, 18, 19, 6);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 6, y - 23 + bob, 12, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 4, y - 22 + bob, 3, 2);
    ctx.fillRect(x + 1, y - 22 + bob, 3, 2);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 24);
    ctx.lineTo(x + 22, y - 40 + bob);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(x + 22, y - 44 + bob);
    ctx.lineTo(x + 32, y - 32 + bob);
    ctx.lineTo(x + 24, y - 24 + bob);
    ctx.lineTo(x + 19, y - 32 + bob);
    ctx.closePath();
    ctx.fill();
  }

  function draw8FWatcherBoss(ctx, x, y, t, hasBarrier) {
    const bob = Math.sin(t * 1.9) * 5;
    ctx.save();
    ctx.translate(x, y + 36);
    ctx.scale(1, 0.42);
    ctx.rotate(-t * 0.5);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.52)';
    ctx.beginPath();
    ctx.ellipse(x, y + 38, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    [-1, 1].forEach((dir) => {
      const sx = x + dir * 42;
      const sy = y - 16 + Math.sin(t * 2.6 + dir) * 7;
      ctx.fillStyle = '#2e213f';
      ctx.beginPath();
      ctx.moveTo(sx, sy - 20);
      ctx.lineTo(sx + dir * 12, sy);
      ctx.lineTo(sx, sy + 20);
      ctx.lineTo(sx - dir * 10, sy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    const mg = ctx.createLinearGradient(x - 28, y - 58, x + 28, y + 20);
    mg.addColorStop(0, '#ede9fe');
    mg.addColorStop(0.35, '#584b6e');
    mg.addColorStop(1, '#191124');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(x, y - 62 + bob);
    ctx.lineTo(x + 30, y - 30 + bob);
    ctx.lineTo(x + 22, y + 22 + bob);
    ctx.lineTo(x, y + 34 + bob);
    ctx.lineTo(x - 22, y + 22 + bob);
    ctx.lineTo(x - 30, y - 30 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d4af59';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const glow = 0.78 + Math.sin(t * 4) * 0.22;
    const eg = ctx.createRadialGradient(x, y - 12 + bob, 2, x, y - 12 + bob, 22);
    eg.addColorStop(0, `rgba(240, 171, 252, ${glow})`);
    eg.addColorStop(0.5, 'rgba(147, 51, 234, 0.7)');
    eg.addColorStop(1, 'rgba(88, 28, 135, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(x, y - 12 + bob, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f0720';
    ctx.beginPath();
    ctx.ellipse(x, y - 12 + bob, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f5d0fe';
    ctx.beginPath();
    ctx.ellipse(x, y - 12 + bob, 4, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing arcane barrier dome while sealed
    if (hasBarrier) {
      const bp = 0.55 + Math.sin(t * 3.5) * 0.2;
      ctx.save();
      const dg = ctx.createRadialGradient(x, y - 10, 18, x, y - 10, 68);
      dg.addColorStop(0, `rgba(129, 140, 248, ${0.06 * bp})`);
      dg.addColorStop(0.75, `rgba(129, 140, 248, ${0.22 * bp})`);
      dg.addColorStop(1, `rgba(167, 139, 250, ${0.58 * bp})`);
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(x, y - 10, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(196, 181, 253, ${0.78 * bp})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(x, y - 10, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function draw8FParticles(ctx, dt, now) {
    spores8F.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 90) { p.y = H8 - 55; p.x = Math.random() * W8; }
      if (p.x < 0) p.x = W8;
      if (p.x > W8) p.x = 0;
      const a = 0.52 + Math.sin(now * 0.002 + p.ph) * 0.28;
      ctx.fillStyle = p.kind === 'blue'
        ? `rgba(125, 211, 252, ${a})`
        : p.kind === 'violet'
          ? `rgba(196, 181, 253, ${a})`
          : `rgba(253, 224, 71, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
})();
