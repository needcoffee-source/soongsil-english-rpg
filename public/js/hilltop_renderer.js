/**
 * Upper Hilltop Expansion Renderer (extracted from GameEngine)
 * Renders 숭실고, 별관, 숭실중 4층 연결통로, 등산로, 100주년 기념관 분기점 및 캠퍼스 포인트
 */
(function () {
  const TargetEngine = (typeof GameEngine !== 'undefined')
    ? GameEngine
    : ((typeof window !== 'undefined' && window.GameEngine) || (typeof globalThis !== 'undefined' && globalThis.GameEngine));
  if (!TargetEngine || !TargetEngine.prototype) return;

  class HilltopRendererMixin {
  // Sleek architectural granite bollard row (화강암 볼라드) for locked hilltop paths
  drawHilltopGraniteBollardBar(x1, y1, x2, y2, count = 3, bandColor = '#fb7185') {
    const ctx = this.ctx;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const cx = x1 + (x2 - x1) * t;
      const cy = y1 + (y2 - y1) * t;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.beginPath(); ctx.ellipse(cx + 1, cy + 2.5, 6.5, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(cx - 5, cy - 1.5, 10, 4, 1.5); ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.roundRect(cx - 4.2, cy - 12.5, 8.4, 12.5, 2); ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 3.6, cy - 11.5, 2.4, 10.5);
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx + 1.8, cy - 11.5, 2.0, 10.5);
      ctx.fillStyle = bandColor;
      ctx.fillRect(cx - 4.2, cy - 9.2, 8.4, 2.2);
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.roundRect(cx - 4.6, cy - 14.0, 9.2, 3.2, 1.6); ctx.fill();
    }
    ctx.restore();
  }

  drawHilltopPadlock(x, y, color = '#facc15', scale = 1) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -4, 4.4, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-6.5, -2, 13, 10, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(0, 2.5, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // East Playground Vista (tx: 56..76, ty: 14..50)
  // 실제 숭실 운동장(playground)과 1:1 동일 축척으로 이어 그림 (오른쪽은 화면 밖으로 자연스럽게 잘림)
  // 정렬 기준: 체육관 광장 동쪽 출구 (54, 44) ↔ 운동장 서쪽 게이트 도착점 (4, 48)  →  gymX = pgX + 52, gymY = pgY - 4
  drawHilltopEastPlaygroundVista(mapW, mapH, yOffTiles) {
    const ctx = this.ctx;
    const TILE = 32;
    const px = 56 * TILE;
    const pw = (mapW - 56) * TILE;
    const py = yOffTiles * TILE;
    const ph = (mapH - yOffTiles) * TILE;
    if (pw <= 0 || ph <= 0) return;

    const PG_DX = 54;
    const PG_DY = -4;
    const gx = (pgX) => (pgX + PG_DX) * TILE;
    const gy = (pgY) => (pgY + PG_DY) * TILE;

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();

    // 1. Sandy clay playground ground (운동장 마사토 흙바닥 — 실제 운동장과 동일 색감)
    ctx.fillStyle = '#dfd5c5';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = 'rgba(120, 113, 108, 0.2)';
    for (let tx = 56; tx < mapW; tx += 3) {
      for (let ty = yOffTiles; ty < mapH; ty += 3) {
        ctx.fillRect(tx * TILE + 10, ty * TILE + 8, 2, 2);
        ctx.fillRect(tx * TILE + 22, ty * TILE + 20, 1.5, 1.5);
      }
    }

    // 2. Tartan red running track (pg x 4..58, y 19..51 → gym x 58..112, y 15..47)
    const trackX = gx(4), trackY = gy(19), trackW = 54 * TILE, trackH = 32 * TILE;
    ctx.fillStyle = '#991b1b';
    ctx.beginPath(); ctx.roundRect(trackX, trackY, trackW, trackH, 48); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    for (let lane = 0; lane < 3; lane++) {
      const inset = lane * 18 + 6;
      ctx.beginPath();
      ctx.roundRect(trackX + inset, trackY + inset, trackW - inset * 2, trackH - inset * 2, 42 - lane * 6);
      ctx.stroke();
    }

    // 3. Natural grass pitch (pg x 7..55, y 22..48 → gym x 61..109, y 18..44)
    const pitchX = gx(7), pitchY = gy(22), pitchW = 48 * TILE, pitchH = 26 * TILE;
    for (let sx = 0; sx < 48; sx += 4) {
      ctx.fillStyle = (sx / 4) % 2 === 0 ? '#15803d' : '#16a34a';
      ctx.fillRect(pitchX + sx * TILE, pitchY, 4 * TILE, pitchH);
    }

    // 4. Field markings (West half visible: touchline, penalty box, goal area, spot & arc, corners)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);
    const midX = pitchX + pitchW / 2;
    const midY = pitchY + pitchH / 2;
    ctx.beginPath(); ctx.moveTo(midX, pitchY); ctx.lineTo(midX, pitchY + pitchH); ctx.stroke();
    ctx.beginPath(); ctx.arc(midX, midY, 100, 0, Math.PI * 2); ctx.stroke();

    const penW = 8 * TILE, penH = 12 * TILE;
    ctx.strokeRect(pitchX, midY - penH / 2, penW, penH);
    const gAreaW = 3.5 * TILE, gAreaH = 6 * TILE;
    ctx.strokeRect(pitchX, midY - gAreaH / 2, gAreaW, gAreaH);

    const lSpotX = pitchX + 5.5 * TILE;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(lSpotX, midY, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lSpotX, midY, 50, -0.9, 0.9); ctx.stroke();

    ctx.beginPath(); ctx.arc(pitchX, pitchY, 14, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(pitchX, pitchY + pitchH, 14, -Math.PI / 2, 0); ctx.stroke();
    if (typeof this.drawCornerFlag === 'function') {
      this.drawCornerFlag(pitchX - 2, pitchY - 2);
      this.drawCornerFlag(pitchX - 2, pitchY + pitchH + 2);
    }
    if (typeof this.drawHighResGoalPost === 'function') {
      this.drawHighResGoalPost(pitchX, midY - 60, true);
    }

    // 5. Retaining cliff drop shadow at the top edge (언덕 옹벽 그림자)
    const dropShadow = ctx.createLinearGradient(0, py, 0, py + 1.6 * TILE);
    dropShadow.addColorStop(0, 'rgba(2, 6, 23, 0.6)');
    dropShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = dropShadow;
    ctx.fillRect(px, py, pw, 1.6 * TILE);

    ctx.restore();
  }

  drawGymPlazaPlaygroundBoundary(mapH, yOffTiles) {
    const ctx = this.ctx;
    const TILE = 32;
    const seamX = 56 * TILE;
    const topY = yOffTiles * TILE;
    const bottomY = mapH * TILE;
    const gateTop = (yOffTiles + 28) * TILE;
    const gateBottom = (yOffTiles + 32.8) * TILE;

    ctx.save();

    // 1. Open exit gate transition apron (ty 42..46.8)
    const apronH = gateBottom - gateTop;
    ctx.fillStyle = '#475569';
    ctx.fillRect(seamX - 6, gateTop, 24, apronH);
    ctx.fillStyle = '#94a3b8';
    for (let py = gateTop + 4; py < gateBottom - 4; py += 16) {
      ctx.fillRect(seamX - 3, py, 14, 12);
    }
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(seamX + 12, gateTop + 2, 4, apronH - 4);

    // Subtle green entry chevron guiding into playground
    const midGateY = (yOffTiles + 31) * TILE;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(seamX + 1, midGateY - 7);
    ctx.lineTo(seamX + 8, midGateY);
    ctx.lineTo(seamX + 1, midGateY + 7);
    ctx.stroke();

    // 2. Blocked boundary segments: granite base + sleek campus steel safety fence + soft drop shadow
    const segments = [[topY, gateTop], [gateBottom, bottomY]];
    for (const [segY0, segY1] of segments) {
      if (segY1 <= segY0) continue;
      const segH = segY1 - segY0;

      const sh = ctx.createLinearGradient(seamX, 0, seamX + 14, 0);
      sh.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
      sh.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = sh;
      ctx.fillRect(seamX, segY0, 14, segH);

      // Granite curb base
      ctx.fillStyle = '#475569';
      ctx.fillRect(seamX - 5, segY0, 10, segH);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(seamX - 3, segY0, 6, segH);

      // Campus dark-steel safety rail
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(seamX - 2, segY0, 4, segH);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(seamX - 1, segY0, 2, segH);

      // Fence posts every 28px
      for (let py = segY0 + 10; py <= segY1 - 10; py += 28) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(seamX - 4, py - 4, 8, 8);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(seamX - 2.5, py - 2.5, 5, 5);
      }
    }

    // 3. Two campus gate bollards/pillars framing top & bottom of open entrance
    for (const py of [gateTop, gateBottom]) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(seamX + 1, py + 5, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(seamX - 7, py - 7, 14, 14, 3);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.roundRect(seamX - 5, py - 5, 10, 10, 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(seamX - 4, py - 1.5, 8, 3);
    }

    ctx.restore();
  }

  drawHilltopHighSchoolBuilding(hX, hY, hW, hH, TILE, winLit, seasonTheme = null) {
    const ctx = this.ctx;
    ctx.save();
    const st = seasonTheme || { leafDark: '#14532d', leafMid: '#22c55e', snowRoof: false };

    const roofH = 1.15 * TILE;
    const wallY = hY + roofH;
    const wallH = hH - roofH;
    const pCenter = hX + hW / 2;

    // 1. Textured Deep-Navy Architectural Panel Exterior (#22426b -> #152b47)
    const wallGrad = ctx.createLinearGradient(0, wallY, 0, hY + hH);
    wallGrad.addColorStop(0, '#22426b');
    wallGrad.addColorStop(0.55, '#1e3a5f');
    wallGrad.addColorStop(1, '#152b47');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(hX, wallY, hW, wallH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(hX, wallY, hW, wallH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.08)';
    ctx.lineWidth = 1;
    for (let py = wallY + 18; py < hY + hH; py += 18) {
      ctx.beginPath(); ctx.moveTo(hX, py); ctx.lineTo(hX + hW, py); ctx.stroke();
    }
    for (let px = hX + 48; px < hX + hW; px += 48) {
      ctx.beginPath(); ctx.moveTo(px, wallY); ctx.lineTo(px, hY + hH); ctx.stroke();
    }
    ctx.restore();

    // 2. Stepped Deep-Navy Slate Roof Parapet + Rooftop HVAC Louvers + Cornice Shadow
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(hX, hY, hW, roofH);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hX + 8, hY + 5, hW - 16, roofH - 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(hX, hY, hW, 3);

    [3.2, 11.8, 28.8, 37.4].forEach(dx => {
      const ux = hX + dx * TILE;
      ctx.fillStyle = '#334155';
      ctx.fillRect(ux, hY + 7, 1.4 * TILE, 14);
      ctx.fillStyle = '#0f172a';
      for (let lx = ux + 4; lx < ux + 1.4 * TILE - 4; lx += 5) {
        ctx.fillRect(lx, hY + 9, 2.5, 10);
      }
    });

    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(hX - 1, hY + roofH, hW + 2, 4.5);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.fillRect(hX, hY + roofH + 4.5, hW, 5);
    if (st.snowRoof) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.fillRect(hX, hY, hW, 5);
    }

    // 3. Matching Horizontal Light-Slate Spandrel Band aligned with 별관 (3.22T datum)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(hX, hY + 3.22 * TILE, hW, 0.34 * TILE);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(hX, hY + 3.22 * TILE, hW, 2);
    ctx.fillStyle = '#475569';
    ctx.fillRect(hX, hY + 3.54 * TILE, hW, 2);

    // 4. Granite Plinth
    const plinthY = hY + hH - 0.62 * TILE;
    ctx.fillStyle = '#475569';
    ctx.fillRect(hX, plinthY, hW, 0.62 * TILE);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(hX, plinthY, hW, 3);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 1;
    for (let sx = hX + 24; sx < hX + hW; sx += 28) {
      ctx.beginPath(); ctx.moveTo(sx, plinthY + 3); ctx.lineTo(sx, hY + hH); ctx.stroke();
    }

    // 5. Rhythmic White-Stone Pilasters across facade
    [0, 8.9, 17.6, 24.4, 33.1, 42.0].forEach(dx => {
      const px = hX + dx * TILE - (dx > 0 ? (dx === 42.0 ? 14 : 7) : 0);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px, wallY + 4, 14, hH - roofH - 0.62 * TILE - 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 10, wallY + 4, 4, hH - roofH - 0.62 * TILE - 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px - 1, wallY + 4, 16, 4);
    });

    const drawGlassRect = (gx, gy, gw, gh, rTop) => {
      const g = ctx.createLinearGradient(gx, gy, gx, gy + gh);
      if (winLit) {
        g.addColorStop(0, 'rgba(253, 224, 71, 0.88)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0.72)');
      } else {
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.55, '#7dd3fc');
        g.addColorStop(1, '#0284c7');
      }
      ctx.fillStyle = g;
      if (rTop) {
        ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, [9, 9, 1, 1]); ctx.fill();
      } else {
        ctx.fillRect(gx, gy, gw, gh);
      }
      ctx.fillStyle = winLit ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.30)';
      ctx.beginPath();
      ctx.moveTo(gx + 3, gy + gh - 3);
      ctx.lineTo(gx + gw * 0.45, gy + 3);
      ctx.lineTo(gx + gw * 0.66, gy + 3);
      ctx.lineTo(gx + gw * 0.22, gy + gh - 3);
      ctx.closePath();
      ctx.fill();
    };

    // 6. Wing Windows (2F Arched + 1F Framed)
    [
      1.4, 3.0, 4.6, 6.2, 7.6,
      10.2, 11.7, 13.3, 14.9, 16.4,
      25.6, 27.1, 28.7, 30.3, 31.8,
      34.4, 35.8, 37.4, 39.0, 40.6
    ].forEach(cx => {
      const wx = hX + cx * TILE - 16;
      const wW = 32;
      const w2Y = hY + 1.66 * TILE;
      const w2H = 1.36 * TILE;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(wx - 2.5, w2Y - 2.5, wW + 5, w2H + 5, [11, 11, 2, 2]); ctx.fill();
      drawGlassRect(wx, w2Y, wW, w2H, true);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + wW / 2 - 1, w2Y + 2, 2, w2H - 2);
      ctx.fillRect(wx, w2Y + w2H * 0.48, wW, 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wx + wW / 2 - 4, w2Y - 3.5, 8, 4.5);
      ctx.fillRect(wx - 3.5, w2Y + w2H + 2, wW + 7, 4);

      const w1Y = hY + 3.68 * TILE;
      const w1H = 1.35 * TILE;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx - 2, w1Y - 2, wW + 4, w1H + 4);
      drawGlassRect(wx, w1Y, wW, w1H, false);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + wW / 2 - 1, w1Y, 2, w1H);
      ctx.fillRect(wx, w1Y + w1H * 0.5, wW, 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(wx - 3, w1Y + w1H + 1, wW + 6, 4);
    });

    // 7. Grand Centered 4-Column Limestone Portico (hX + 18.0..24.0*TILE)
    const pX = hX + 18.0 * TILE;
    const pW = 6.0 * TILE;
    ctx.fillStyle = '#334155';
    ctx.fillRect(pX, hY + 1.35 * TILE, pW, hH - 1.35 * TILE);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(pX - 4, hY + 1.25 * TILE, pW + 8, 9);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
    ctx.fillRect(pX, hY + 1.53 * TILE, pW, 6);

    [18.25, 19.35, 22.4, 23.5].forEach(cx => {
      const colX = hX + cx * TILE;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(colX, hY + 1.62 * TILE, 10, hH - 1.75 * TILE);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(colX + 7, hY + 1.62 * TILE, 3, hH - 1.75 * TILE);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(colX - 2, hY + 1.6 * TILE, 14, 4);
      ctx.fillRect(colX - 2, hY + hH - 10, 14, 4);
    });

    // Option-A: Stepped Roof Clock Tower Pediment at Portico Center (no overlap with plaque!)
    const pedW = 2.3 * TILE;
    const pedX = pCenter - pedW / 2;
    ctx.fillStyle = '#475569';
    ctx.fillRect(pedX - 4, 2, pedW + 8, 1.38 * TILE);
    ctx.fillStyle = st.snowRoof ? '#f8fafc' : '#e2e8f0';
    ctx.fillRect(pedX - 6, 0, pedW + 12, 5);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pedX + 4, 7, pedW - 8, 1.18 * TILE);

    const clkX = pCenter;
    const clkY = hY + 0.49 * TILE;
    const clkR = 13.5;
    if (winLit) {
      const halo = ctx.createRadialGradient(clkX, clkY, 3, clkX, clkY, clkR * 2.5);
      halo.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
      halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(clkX, clkY, clkR * 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(clkX, clkY, clkR + 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(clkX, clkY, clkR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = winLit ? '#fef9c3' : '#f8fafc';
    ctx.beginPath(); ctx.arc(clkX, clkY, clkR - 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e3a5f';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const dist = clkR - 4.4;
      const dotR = (i % 3 === 0) ? 1.15 : 0.65;
      ctx.beginPath();
      ctx.arc(clkX + Math.cos(a) * dist, clkY + Math.sin(a) * dist, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    const nowTime = new Date();
    const minAngle = ((nowTime.getMinutes() + nowTime.getSeconds() / 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const hrAngle = (((nowTime.getHours() % 12) + nowTime.getMinutes() / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#0f172a';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + Math.cos(hrAngle) * (clkR * 0.46), clkY + Math.sin(hrAngle) * (clkR * 0.46)); ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(clkX, clkY); ctx.lineTo(clkX + Math.cos(minAngle) * (clkR * 0.68), clkY + Math.sin(minAngle) * (clkR * 0.68)); ctx.stroke();
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath(); ctx.arc(clkX, clkY, 1.7, 0, Math.PI * 2); ctx.fill();

    // Engraved Dark-Navy School Plaque in 2F Portico Bay (zero overlap with Roof Clock!)
    const trW = 2.6 * TILE;
    const trX = pCenter - trW / 2;
    const trY = hY + 1.82 * TILE;
    const trH = 0.88 * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(trX, trY, trW, trH);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(trX, trY, trW, trH);
    ctx.font = '900 11px "Pretendard", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.fillText('숭실고등학교', pCenter, trY + trH * 0.64);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.fillRect(pCenter - 1.6 * TILE, hY + 3.24 * TILE, 3.2 * TILE, 8);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pCenter - 1.68 * TILE, hY + 3.0 * TILE, 3.36 * TILE, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(pCenter - 1.68 * TILE, hY + 2.95 * TILE, 3.36 * TILE, 3);

    const dW = 2.15 * TILE;
    const dX = pCenter - dW / 2;
    const dY = hY + 3.58 * TILE;
    const dH = 2.25 * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dX - 3, dY - 2, dW + 6, dH + 2);
    drawGlassRect(dX, dY, dW, dH, false);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(dX - 1, dY - 1, dW + 2, dH + 1);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pCenter - 2, dY, 4, dH);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pCenter - 7, dY + dH * 0.48, 2.2, 10);
    ctx.fillRect(pCenter + 4.8, dY + dH * 0.48, 2.2, 10);
    this.drawHilltopPadlock(pCenter, dY + dH * 0.52, '#f87171', 0.95);

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(dX - 10, hY + hH - 13, dW + 20, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(dX - 15, hY + hH - 9, dW + 30, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dX - 20, hY + hH - 4, dW + 40, 4);

    [pCenter - 1.55 * TILE, pCenter + 1.55 * TILE].forEach(sx => {
      const sy = hY + 4.15 * TILE;
      if (winLit) {
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.56)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx - 3, sy - 5, 6, 9);
      ctx.fillStyle = winLit ? '#fde047' : '#bae6fd';
      ctx.beginPath(); ctx.arc(sx, sy - 2, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    [17.6, 24.4].forEach(dx => {
      const cx = hX + dx * TILE;
      const cy = hY + hH;
      const pw = 36;
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - pw / 2, cy - 11, pw, 11);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - pw / 2 - 2, cy - 13, pw + 4, 3);
      for (let i = 0; i < 3; i++) {
        const bx = cx - pw / 3 + (i * pw) / 3;
        ctx.fillStyle = st.leafDark;
        ctx.beginPath(); ctx.arc(bx, cy - 15, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = st.leafMid;
        ctx.beginPath(); ctx.arc(bx - 1.5, cy - 17, 5.8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Subtle ground ambient shadow onto asphalt below 숭실고등학교
    const hsShadow = ctx.createLinearGradient(0, hY + hH, 0, hY + hH + 0.45 * TILE);
    hsShadow.addColorStop(0, 'rgba(2, 6, 23, 0.45)');
    hsShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = hsShadow;
    ctx.fillRect(hX, hY + hH, hW, 0.45 * TILE);

    ctx.restore();
  }

  drawHilltopAnnexBuilding(bX, bY, bW, bH, TILE, winLit, seasonTheme = null) {
    const ctx = this.ctx;
    ctx.save();
    const st = seasonTheme || { leafDark: '#14532d', leafMid: '#22c55e', snowRoof: false };

    const roofH = 1.15 * TILE; // 숭실고 본관 지붕 라인과 동일 높이 정렬
    const pCenter = bX + bW / 2;

    // 1. White Limestone Panel Exterior (#f1f5f9 -> #cbd5e1) with ashlar seams
    const wallY = bY + roofH;
    const wallH = bH - roofH;
    const wallGrad = ctx.createLinearGradient(0, wallY, 0, bY + bH);
    wallGrad.addColorStop(0, '#f1f5f9');
    wallGrad.addColorStop(0.55, '#e2e8f0');
    wallGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(bX, wallY, bW, wallH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(bX, wallY, bW, wallH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.14)';
    ctx.lineWidth = 1;
    const rowH = 16;
    let row = 0;
    for (let py = wallY + rowH; py < bY + bH; py += rowH) {
      ctx.beginPath(); ctx.moveTo(bX, py); ctx.lineTo(bX + bW, py); ctx.stroke();
      const off = (row % 2) * 20;
      for (let px = bX + off; px < bX + bW; px += 40) {
        ctx.beginPath(); ctx.moveTo(px, py - rowH); ctx.lineTo(px, py); ctx.stroke();
      }
      row++;
    }
    ctx.restore();

    // 2. Deep-Navy / Slate Roof Parapet aligned with 숭실고 + HVAC units
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bX, bY, bW, roofH);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bX + 6, bY + 5, bW - 12, roofH - 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bX, bY, bW, 3);

    [bX + 2.1 * TILE, bX + bW - 3.5 * TILE].forEach(ux => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(ux, bY + 7, 1.3 * TILE, 14);
      ctx.fillStyle = '#0f172a';
      for (let lx = ux + 4; lx < ux + 1.3 * TILE - 4; lx += 5) {
        ctx.fillRect(lx, bY + 9, 2.5, 10);
      }
    });

    // Cornice trim + drop shadow
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(bX - 1, bY + roofH, bW + 2, 4.5);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.26)';
    ctx.fillRect(bX, bY + roofH + 4.5, bW, 5);
    if (st.snowRoof) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.fillRect(bX, bY, bW, 5);
    }

    // 3. A-2 Horizontal Navy Spandrel Band linking visually to 숭실고 (#1e3a5f)
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(bX, bY + 3.22 * TILE, bW, 0.34 * TILE);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(bX, bY + 3.22 * TILE, bW, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bX, bY + 3.54 * TILE, bW, 2);

    // 4. Granite Base Plinth
    const plinthY = bY + bH - 0.62 * TILE;
    ctx.fillStyle = '#475569';
    ctx.fillRect(bX, plinthY, bW, 0.62 * TILE);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(bX, plinthY, bW, 3);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.lineWidth = 1;
    for (let sx = bX + 24; sx < bX + bW; sx += 28) {
      ctx.beginPath(); ctx.moveTo(sx, plinthY + 3); ctx.lineTo(sx, bY + bH); ctx.stroke();
    }

    // 5. Vertical White Stone Pilasters dividing bays
    [0, 3.85, 11.95, 15.8].forEach(dx => {
      const px = bX + dx * TILE - (dx > 0 ? (dx === 15.8 ? 14 : 7) : 0);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(px, wallY + 4, 14, bH - roofH - 0.62 * TILE - 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 10, wallY + 4, 4, bH - roofH - 0.62 * TILE - 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px - 1, wallY + 4, 16, 4);
    });

    // 6. Balanced 2F Arched Windows & 1F Framed Windows
    const drawGlassRect = (gx, gy, gw, gh, rTop) => {
      const g = ctx.createLinearGradient(gx, gy, gx, gy + gh);
      if (winLit) {
        g.addColorStop(0, 'rgba(253, 224, 71, 0.88)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0.72)');
      } else {
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.55, '#7dd3fc');
        g.addColorStop(1, '#0284c7');
      }
      ctx.fillStyle = g;
      if (rTop) {
        ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, [9, 9, 1, 1]); ctx.fill();
      } else {
        ctx.fillRect(gx, gy, gw, gh);
      }
      ctx.fillStyle = winLit ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.30)';
      ctx.beginPath();
      ctx.moveTo(gx + 3, gy + gh - 3);
      ctx.lineTo(gx + gw * 0.45, gy + 3);
      ctx.lineTo(gx + gw * 0.66, gy + 3);
      ctx.lineTo(gx + gw * 0.22, gy + gh - 3);
      ctx.closePath();
      ctx.fill();
    };

    const winCenters = [1.25, 2.6, 4.95, 6.25, 9.55, 10.85, 13.2, 14.55];
    winCenters.forEach(cx => {
      const wx = bX + cx * TILE - 15;
      const wW = 30;
      // 2F Arched Window
      const w2Y = bY + 1.66 * TILE;
      const w2H = 1.36 * TILE;
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath(); ctx.roundRect(wx - 2.5, w2Y - 2.5, wW + 5, w2H + 5, [11, 11, 2, 2]); ctx.fill();
      drawGlassRect(wx, w2Y, wW, w2H, true);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + wW / 2 - 1, w2Y + 2, 2, w2H - 2);
      ctx.fillRect(wx, w2Y + w2H * 0.48, wW, 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx + wW / 2 - 4, w2Y - 3.5, 8, 4.5);
      ctx.fillRect(wx - 3.5, w2Y + w2H + 2, wW + 7, 4);

      // 1F Framed Window
      const w1Y = bY + 3.68 * TILE;
      const w1H = 1.35 * TILE;
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(wx - 2, w1Y - 2, wW + 4, w1H + 4);
      drawGlassRect(wx, w1Y, wW, w1H, false);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + wW / 2 - 1, w1Y, 2, w1H);
      ctx.fillRect(wx, w1Y + w1H * 0.5, wW, 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx - 3, w1Y + w1H + 1, wW + 6, 4);
    });

    // 7. Centered Navy Portico Entrance (NO English signboard text)
    const pW = 3.25 * TILE;
    const pX = pCenter - pW / 2;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(pX, bY + 1.45 * TILE, pW, bH - 1.45 * TILE);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pX + 4, bY + 1.6 * TILE, 9, bH - 1.7 * TILE);
    ctx.fillRect(pX + pW - 13, bY + 1.6 * TILE, 9, bH - 1.7 * TILE);

    // 2F Portico Transom Window replacing English nameplate
    const trW = 2.1 * TILE;
    const trX = pCenter - trW / 2;
    const trY = bY + 1.76 * TILE;
    const trH = 0.86 * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(trX - 2.5, trY - 2.5, trW + 5, trH + 5);
    drawGlassRect(trX, trY, trW, trH, false);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(trX + trW / 3 - 1, trY, 2, trH);
    ctx.fillRect(trX + (trW * 2) / 3 - 1, trY, 2, trH);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(trX - 2.5, trY - 2.5, trW + 5, 2);

    // Projecting Canopy + Shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
    ctx.fillRect(pX - 4, bY + 3.24 * TILE, pW + 8, 9);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pX - 8, bY + 3.0 * TILE, pW + 16, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(pX - 8, bY + 2.95 * TILE, pW + 16, 3);

    // Double Glass Entrance Doors
    const dW = 1.85 * TILE;
    const dX = pCenter - dW / 2;
    const dY = bY + 3.55 * TILE;
    const dH = 2.25 * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dX - 3, dY - 2, dW + 6, dH + 2);
    drawGlassRect(dX, dY, dW, dH, false);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(pCenter - 2, dY, 4, dH);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pCenter - 6.5, dY + dH * 0.48, 2.2, 10);
    ctx.fillRect(pCenter + 4.3, dY + dH * 0.48, 2.2, 10);

    // 3 Granite Steps kept flush inside bY + bH
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(dX - 7, bY + bH - 13, dW + 14, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(dX - 12, bY + bH - 9, dW + 24, 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dX - 16, bY + bH - 4, dW + 32, 4);

    // Wall Sconces & Twin Evergreen Planters
    [pX + 18, pX + pW - 18].forEach(sx => {
      const sy = bY + 4.15 * TILE;
      if (winLit) {
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.56)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx - 3, sy - 5, 6, 9);
      ctx.fillStyle = winLit ? '#fde047' : '#bae6fd';
      ctx.beginPath(); ctx.arc(sx, sy - 2, 3.2, 0, Math.PI * 2); ctx.fill();
    });

    [pCenter - 2.35 * TILE, pCenter + 2.35 * TILE].forEach(cx => {
      const cy = bY + bH;
      const pw = 36;
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - pw / 2, cy - 11, pw, 11);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - pw / 2 - 2, cy - 13, pw + 4, 3);
      for (let i = 0; i < 3; i++) {
        const bx = cx - pw / 3 + (i * pw) / 3;
        ctx.fillStyle = st.leafDark;
        ctx.beginPath(); ctx.arc(bx, cy - 15, 8.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = st.leafMid;
        ctx.beginPath(); ctx.arc(bx - 1.5, cy - 17, 5.8, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Subtle Korean Parapet Title (NO English text)
    ctx.font = '900 10.5px "Pretendard", sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.82)';
    ctx.textAlign = 'center';
    ctx.fillText('숭실 별관', pCenter, bY + 0.72 * TILE);

    ctx.restore();
  }

  drawHilltopMiddle4FEntrance(TILE, winLit, seasonTheme = null) {
    const ctx = this.ctx;
    ctx.save();
    const st = seasonTheme || { leafDark: '#14532d', leafMid: '#22c55e', snowRoof: false };

    // 1. Trimmed NE Connector Granite Courtyard (tx 68.8..71.8, ty 3.45..6.45) + North Retaining Wall & Hedge
    const cyX = 68.8 * TILE;
    const cyW = 3.0 * TILE;
    const pocketTopY = 3.45 * TILE;
    const destX = 71.8 * TILE;
    const destY = 0.25 * TILE;
    const destW = 4.2 * TILE;
    const destH = 6.15 * TILE;
    const roofH = 1.15 * TILE;

    // Extended north granite retaining wall + manicured shrub strip (ty 0..3.45)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cyX, 0, cyW + destW, pocketTopY);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cyX + 6, 6, cyW - 12, 2.75 * TILE);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
    ctx.lineWidth = 1;
    for (let wy = 0.9 * TILE; wy < 2.8 * TILE; wy += 0.9 * TILE) {
      ctx.beginPath(); ctx.moveTo(cyX + 6, wy); ctx.lineTo(destX - 6, wy); ctx.stroke();
    }
    // Planter strip & trimmed evergreen hedge along retaining wall base
    ctx.fillStyle = '#475569';
    ctx.fillRect(cyX + 6, 2.95 * TILE, cyW - 12, 0.42 * TILE);
    for (let hx = cyX + 0.42 * TILE; hx < destX - 0.3 * TILE; hx += 0.68 * TILE) {
      ctx.fillStyle = st.leafDark;
      ctx.beginPath(); ctx.arc(hx, 3.12 * TILE, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.leafMid;
      ctx.beginPath(); ctx.arc(hx - 1.5, 3.04 * TILE, 6.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cyX, pocketTopY - 3, cyW, 3);
    const northShadow = ctx.createLinearGradient(0, pocketTopY, 0, pocketTopY + 0.35 * TILE);
    northShadow.addColorStop(0, 'rgba(2, 6, 23, 0.40)');
    northShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = northShadow;
    ctx.fillRect(cyX, pocketTopY, cyW, 0.35 * TILE);

    // Compact Granite paver courtyard floor (ty 3.45..6.45, exact 3.0 x 3.0 tiles)
    ctx.fillStyle = '#5a687a';
    ctx.fillRect(cyX, pocketTopY, cyW, 3.0 * TILE);
    const step = 0.75 * TILE;
    for (let gy = pocketTopY, r = 0; gy < 6.4 * TILE; gy += step, r++) {
      const h = Math.min(step, 6.45 * TILE - gy);
      for (let gx = cyX, c = 0; gx < destX; gx += step, c++) {
        const w = Math.min(step, destX - gx);
        if ((r + c) % 2 === 1) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(gx, gy, w, h);
        }
      }
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
    ctx.lineWidth = 1;
    for (let py = pocketTopY + step; py < 6.45 * TILE; py += step) {
      ctx.beginPath(); ctx.moveTo(cyX, py); ctx.lineTo(destX, py); ctx.stroke();
    }
    for (let px = cyX + step; px < destX; px += step) {
      ctx.beginPath(); ctx.moveTo(px, pocketTopY); ctx.lineTo(px, 6.45 * TILE); ctx.stroke();
    }
    // Left curb next to 숭실 별관
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cyX, pocketTopY, 5, 3.0 * TILE);

    // Subtle west-cast building shadow onto trimmed courtyard
    const westShadow = ctx.createLinearGradient(destX - 0.4 * TILE, 0, destX, 0);
    westShadow.addColorStop(0, 'rgba(2, 6, 23, 0)');
    westShadow.addColorStop(1, 'rgba(2, 6, 23, 0.36)');
    ctx.fillStyle = westShadow;
    ctx.fillRect(destX - 0.4 * TILE, pocketTopY, 0.4 * TILE, 2.95 * TILE);

    // Compact 2-step Granite Entrance Landing + Dark Welcome Threshold Mat (half height, centered at ty 4.42)
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(71.15 * TILE, 3.64 * TILE, 0.65 * TILE, 1.56 * TILE);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(71.4 * TILE, 3.74 * TILE, 0.4 * TILE, 1.36 * TILE);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(70.95 * TILE, 3.88 * TILE, 0.55 * TILE, 1.08 * TILE);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(70.95 * TILE, 3.88 * TILE, 0.55 * TILE, 1.08 * TILE);

    // Subtle Architectural Chevron Floor Cue (tx 70.05..70.64, ty 4.42)
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    [70.05 * TILE, 70.42 * TILE].forEach(cx => {
      ctx.beginPath();
      ctx.moveTo(cx, 4.18 * TILE);
      ctx.lineTo(cx + 0.22 * TILE, 4.42 * TILE);
      ctx.lineTo(cx, 4.66 * TILE);
      ctx.stroke();
    });

    // 2. 숭실중 4층 연결통로 건물 본체 (A-2 White Limestone + Navy Trim Harmony)
    const wallY = destY + roofH;
    const wallH = destH - roofH;
    const wallGrad = ctx.createLinearGradient(0, wallY, 0, destY + destH);
    wallGrad.addColorStop(0, '#f1f5f9');
    wallGrad.addColorStop(0.55, '#e2e8f0');
    wallGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(destX, wallY, destW, wallH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(destX, wallY, destW, wallH);
    ctx.clip();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.14)';
    ctx.lineWidth = 1;
    let row = 0;
    for (let py = wallY + 16; py < destY + destH; py += 16) {
      ctx.beginPath(); ctx.moveTo(destX, py); ctx.lineTo(destX + destW, py); ctx.stroke();
      const off = (row % 2) * 20;
      for (let px = destX + off; px < destX + destW; px += 40) {
        ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px, py); ctx.stroke();
      }
      row++;
    }
    ctx.restore();

    // Deep-Navy Slate Roof Parapet aligned to 숭실고 & 별관 (roofH = 1.15 * TILE)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(destX, destY, destW, roofH);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(destX + 5, destY + 5, destW - 10, roofH - 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(destX, destY, destW, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(destX - 1, destY + roofH, destW + 2, 4.5);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.26)';
    ctx.fillRect(destX, destY + roofH + 4.5, destW, 5);

    // A-2 Horizontal Navy Spandrel Band continuing from 숭실 별관
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(destX, destY + 3.22 * TILE, destW, 0.34 * TILE);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(destX, destY + 3.22 * TILE, destW, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(destX, destY + 3.54 * TILE, destW, 2);

    // Granite Base Plinth
    const plinthY = destY + destH - 0.62 * TILE;
    ctx.fillStyle = '#475569';
    ctx.fillRect(destX, plinthY, destW, 0.62 * TILE);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(destX, plinthY, destW, 3);

    // West Corner White Stone Pilaster
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(destX, wallY + 4, 10, destH - roofH - 0.62 * TILE - 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(destX + 7, wallY + 4, 3, destH - roofH - 0.62 * TILE - 4);

    // Shared glass helper
    const drawGlass = (gx, gy, gw, gh, rTop) => {
      const g = ctx.createLinearGradient(gx, gy, gx, gy + gh);
      if (winLit) {
        g.addColorStop(0, 'rgba(253, 224, 71, 0.88)');
        g.addColorStop(1, 'rgba(245, 158, 11, 0.68)');
      } else {
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.55, '#7dd3fc');
        g.addColorStop(1, '#0284c7');
      }
      ctx.fillStyle = g;
      if (rTop) {
        ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, [9, 9, 1, 1]); ctx.fill();
      } else {
        ctx.fillRect(gx, gy, gw, gh);
      }
      ctx.fillStyle = winLit ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.30)';
      ctx.beginPath();
      ctx.moveTo(gx + 3, gy + gh - 3);
      ctx.lineTo(gx + gw * 0.45, gy + 3);
      ctx.lineTo(gx + gw * 0.66, gy + 3);
      ctx.lineTo(gx + gw * 0.22, gy + gh - 3);
      ctx.closePath();
      ctx.fill();
    };

    // 3. 숭실중 4층 유리 자동문 포티코 & 캐노피 (세로 길이 절반 컴팩트형: ty 3.52..5.34)
    const pX = destX + 0.12 * TILE;
    const pW = 1.5 * TILE;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(pX, 3.52 * TILE, pW, 1.82 * TILE);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pX + 2, 3.58 * TILE, 4, 1.7 * TILE);
    ctx.fillRect(pX + pW - 6, 3.58 * TILE, 4, 1.7 * TILE);

    // Compact Double Glass Entrance Doors (1.36T tall)
    const dX = pX + 0.16 * TILE;
    const dW = 1.18 * TILE;
    const dY = 3.74 * TILE;
    const dH = 1.36 * TILE;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(dX - 2, dY - 2, dW + 4, dH + 4);
    drawGlass(dX, dY, dW, dH, false);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(dX + dW / 2 - 1.5, dY, 3, dH);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(dX + dW / 2 - 7, dY + dH * 0.5, 4, 2);
    ctx.fillRect(dX + dW / 2 + 3, dY + dH * 0.5, 4, 2);

    // Cantilevered Steel & Slate Canopy aligned to horizontal navy spandrel band
    ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
    ctx.fillRect(71.35 * TILE, 3.60 * TILE, 2.05 * TILE, 6);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(71.3 * TILE, 3.40 * TILE, 2.15 * TILE, 6.5);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(71.3 * TILE, 3.36 * TILE, 2.15 * TILE, 2.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(71.3 * TILE, 3.40 * TILE, 2.15 * TILE, 1.5);

    // Architectural Padlock on Entrance Glass
    this.drawHilltopPadlock(dX + dW / 2, 4.42 * TILE, '#38bdf8', 0.85);

    // 4. Matching 2F Arched Windows (above canopy & east bay) + 1F East Bay Window
    const wW = 30;
    const w2Y = destY + 1.66 * TILE;
    const w2H = 1.36 * TILE;
    [72.22 * TILE, 74.0 * TILE].forEach(wx => {
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath(); ctx.roundRect(wx - 2.5, w2Y - 2.5, wW + 5, w2H + 5, [11, 11, 2, 2]); ctx.fill();
      drawGlass(wx, w2Y, wW, w2H, true);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx + wW / 2 - 1, w2Y + 2, 2, w2H - 2);
      ctx.fillRect(wx, w2Y + w2H * 0.48, wW, 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wx + wW / 2 - 4, w2Y - 3.5, 8, 4.5);
      ctx.fillRect(wx - 3.5, w2Y + w2H + 2, wW + 7, 4);
    });

    const wx1 = 74.0 * TILE;
    const w1Y = destY + 3.68 * TILE;
    const w1H = 1.35 * TILE;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(wx1 - 2, w1Y - 2, wW + 4, w1H + 4);
    drawGlass(wx1, w1Y, wW, w1H, false);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(wx1 + wW / 2 - 1, w1Y, 2, w1H);
    ctx.fillRect(wx1, w1Y + w1H * 0.5, wW, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(wx1 - 3, w1Y + w1H + 1, wW + 6, 4);

    // 5. Flanking Wall Sconces, Corner Planters & Korean Parapet Title
    [3.18 * TILE, 5.52 * TILE].forEach(sy => {
      const sx = destX + 0.14 * TILE;
      if (winLit) {
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 30);
        g.addColorStop(0, 'rgba(253, 224, 71, 0.54)');
        g.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx - 3, sy - 4, 6, 8);
      ctx.fillStyle = winLit ? '#fde047' : '#bae6fd';
      ctx.beginPath(); ctx.arc(sx, sy - 1.5, 3, 0, Math.PI * 2); ctx.fill();
    });

    [6.08 * TILE].forEach(py => {
      const px = 71.28 * TILE;
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 12, py - 8, 24, 9);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px - 13, py - 9, 26, 2.5);
      ctx.fillStyle = st.leafDark;
      ctx.beginPath(); ctx.arc(px - 4, py - 11, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 4, py - 11, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = st.leafMid;
      ctx.beginPath(); ctx.arc(px, py - 13, 5.5, 0, Math.PI * 2); ctx.fill();
    });

    if (st.snowRoof) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.fillRect(destX, destY, destW, 5);
    }

    ctx.font = '900 10px "Pretendard", sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText('숭실중 4층', destX + destW / 2, destY + 0.72 * TILE);

    ctx.restore();
  }

  // ========================================================
  // 🏔️ 언덕 위 확장 구역 렌더러 (승인된 v15 디자인 · 설계 포인트/이름표 배지 없음)
  // ========================================================
  renderHilltopExtension(mapW, mapH, yOffTiles) {
    const ctx = this.ctx;
    const TILE = 32;
    const roadW = 8.5 * TILE;
    const cw = window.CampusWeather;
    const wId = (cw && typeof cw.getCurrent === 'function' ? cw.getCurrent().id : null) || 'sunny';
    const winLit = (wId === 'sunset' || wId === 'starry' || wId === 'meteor' || wId === 'aurora' || wId === 'thunder' || wId === 'snow');
    const seasonKey = (wId === 'forsythia' || wId === 'autumn' || wId === 'snow') ? wId : 'default';
    const seasonTheme = (seasonKey === 'forsythia')
      ? { leafDark: '#854d0e', leafMid: '#eab308', leafTop: '#fde047', leafHi: '#fef9c3', lawnTop: '#166534', lawnBot: '#064e3b', snowRoof: false }
      : (seasonKey === 'autumn')
        ? { leafDark: '#9a3412', leafMid: '#ea580c', leafTop: '#f59e0b', leafHi: '#fde047', lawnTop: '#3f6212', lawnBot: '#365314', snowRoof: false }
        : (seasonKey === 'snow')
          ? { leafDark: '#0f766e', leafMid: '#1e3a5f', leafTop: '#cbd5e1', leafHi: '#f8fafc', lawnTop: '#cbd5e1', lawnBot: '#94a3b8', snowRoof: true }
          : { leafDark: '#064e3b', leafMid: '#15803d', leafTop: '#22c55e', leafHi: '#4ade80', lawnTop: '#166534', lawnBot: '#064e3b', snowRoof: false };

    const cacheScale = Math.min(2, Math.max(1, this.renderScale || 2));
    const cacheKey = `${mapW}x${mapH}_${yOffTiles}_${winLit ? 1 : 0}_${seasonKey}_${cacheScale}`;
    const cacheW = Math.ceil(mapW * TILE);
    const cacheH = Math.ceil((yOffTiles + 1.6) * TILE);
    if (!this._hilltopStaticCache || this._hilltopStaticCache.key !== cacheKey) {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = Math.ceil(cacheW * cacheScale);
      offCanvas.height = Math.ceil(cacheH * cacheScale);
      const offCtx = offCanvas.getContext('2d');
      if (offCtx) {
        offCtx.scale(cacheScale, cacheScale);
        const prevCtx = this.ctx;
        this.ctx = offCtx;
        try {
          this._renderHilltopStaticLayer(offCtx, mapW, mapH, yOffTiles, roadW, TILE, winLit, seasonTheme);
        } finally {
          this.ctx = prevCtx;
        }
        this._hilltopStaticCache = { key: cacheKey, canvas: offCanvas };
      }
    }

    if (this._hilltopStaticCache && this._hilltopStaticCache.canvas) {
      ctx.drawImage(this._hilltopStaticCache.canvas, 0, 0, cacheW, cacheH);
    } else {
      this._renderHilltopStaticLayer(ctx, mapW, mapH, yOffTiles, roadW, TILE, winLit, seasonTheme);
    }

    // Dynamic per-frame elements (kept live for animation & crisp DPR text)
    ctx.save();
    // 1. Open welcoming green/gold chevron arrows leading west into playground_memorial
    const portalPulse = 0.55 + Math.sin(Date.now() / 320) * 0.3;
    ctx.strokeStyle = `rgba(74, 222, 128, ${portalPulse.toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    [1.42, 0.92].forEach(cxOff => {
      ctx.beginPath();
      ctx.moveTo((cxOff + 0.22) * TILE, 7.35 * TILE);
      ctx.lineTo(cxOff * TILE, 7.90 * TILE);
      ctx.lineTo((cxOff + 0.22) * TILE, 8.45 * TILE);
      ctx.stroke();
    });

    // 2. Telescope sharp label
    if (typeof this.drawSharpLabel === 'function') {
      this.drawSharpLabel(60.9 * TILE, 10.25 * TILE + 28, '🔭 캠퍼스 망원경', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }

    // 3. Dynamic LED Campus Info Board weather readout & pulse
    const lx = 70.1 * TILE;
    const ly = 5.95 * TILE;
    const cwMeta = (cw && typeof cw.getMeta === 'function') ? cw.getMeta() : null;
    const wTopText = cwMeta ? `${cwMeta.icon || '☀️'} ${(cwMeta.name || '맑음').slice(0, 4)}` : '☀️ 맑음';
    const pulse = 0.78 + Math.sin(Date.now() / 420) * 0.18;
    ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
    ctx.font = '800 7.5px "Pretendard", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wTopText, lx, ly - 12);
    ctx.fillStyle = '#4ade80';
    ctx.font = '800 7px "Pretendard", sans-serif';
    ctx.fillText('오늘의 영어 ✦', lx, ly - 4.5);
    ctx.restore();
  }

  _renderHilltopStaticLayer(ctx, mapW, mapH, yOffTiles, roadW, TILE, winLit, seasonTheme) {
    ctx.save();

    // 1. Steep Retaining Cliff Wall separating elevated hilltop road (ty <= 11.25) from lower Gym & Playground (ty >= 14)
    const cliffY = 11.4 * TILE;
    const cliffH = (yOffTiles - 11.4) * TILE;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(roadW, cliffY, mapW * TILE - roadW, cliffH);
    for (let cx = 9.0 * TILE; cx < mapW * TILE; cx += 3.2 * TILE) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx, cliffY + 2, 1.9 * TILE, cliffH - 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(cx + 1.9 * TILE, cliffY, 0.35 * TILE, cliffH);
    }
    const cliffShadow = ctx.createLinearGradient(0, yOffTiles * TILE, 0, (yOffTiles + 1.4) * TILE);
    cliffShadow.addColorStop(0, 'rgba(2, 6, 23, 0.65)');
    cliffShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = cliffShadow;
    ctx.fillRect(roadW, yOffTiles * TILE, (56 - 8.5) * TILE, 1.4 * TILE);

    // 2. North Terrace Apron & East Annex Building + NE Connector Pocket (tx 48.5..76, ty 0..6.45)
    ctx.fillStyle = '#3b485b';
    ctx.fillRect(48.5 * TILE, 0, mapW * TILE - 48.5 * TILE, 6.45 * TILE);

    // White Limestone + Navy Trim Campus Annex (A-2, tx 53.0..68.8, ty 0.25..6.4)
    this.drawHilltopAnnexBuilding(53.0 * TILE, 0.25 * TILE, 15.8 * TILE, 6.15 * TILE, TILE, winLit, seasonTheme);

    // 3. Extended "숭실고 앞길" Campus Road & Scenic Sidewalk (ONE unified seamless road tx 0..71.8!)
    const roadPanelGrad = ctx.createLinearGradient(0, 0, 0, 11.4 * TILE);
    roadPanelGrad.addColorStop(0, '#3b485b');
    roadPanelGrad.addColorStop(0.6, '#4b5a6e');
    roadPanelGrad.addColorStop(1, '#3f4d61');
    ctx.fillStyle = roadPanelGrad;
    ctx.fillRect(roadW, 0, 40.5 * TILE, 11.4 * TILE);

    // Unbroken Dark Slate Asphalt Roadway (tx 0..71.8, ty 6.4..9.4, ZERO yellow dashes!)
    const fullRoadSpan = 71.8 * TILE;
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 6.4 * TILE, fullRoadSpan, 3.0 * TILE);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    for (let ax = 1; ax < 71; ax += 2) {
      ctx.fillRect(ax * TILE + 8, 7.0 * TILE, 1.5, 1.5);
      ctx.fillRect(ax * TILE + 20, 8.4 * TILE, 1.5, 1.5);
    }
    const annexShadow = ctx.createLinearGradient(0, 6.4 * TILE, 0, 6.85 * TILE);
    annexShadow.addColorStop(0, 'rgba(2, 6, 23, 0.45)');
    annexShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = annexShadow;
    ctx.fillRect(53.0 * TILE, 6.4 * TILE, 15.8 * TILE, 0.45 * TILE);

    // Scenic Stone Sidewalk along the South Glass Railing (tx 8.2..71.8, ty 9.4..11.25)
    ctx.fillStyle = '#64748b';
    ctx.fillRect(8.2 * TILE, 9.4 * TILE, 63.6 * TILE, 1.85 * TILE);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
    ctx.lineWidth = 1;
    for (let gx = 9 * TILE; gx < 71.8 * TILE; gx += TILE) {
      ctx.beginPath(); ctx.moveTo(gx, 9.4 * TILE); ctx.lineTo(gx, 11.25 * TILE); ctx.stroke();
    }

    // 4. Compact Top-Left Granite Retaining Wall & Inlaid Stone Plaque (tx 0..4.8, ty 0..6.4)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 4.8 * TILE, 6.4 * TILE);
    ctx.fillStyle = '#293548';
    for (let my = 0.6 * TILE; my < 5.8 * TILE; my += 1.05 * TILE) {
      for (let mx = 0.3 * TILE; mx < 4.3 * TILE; mx += 2.0 * TILE) {
        ctx.fillRect(mx + (((my / TILE) % 2 > 1) ? 8 : 0), my, 1.75 * TILE, 0.82 * TILE);
      }
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 4.8 * TILE, 0.55 * TILE);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 5.95 * TILE, 4.8 * TILE, 0.45 * TILE);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(0.45 * TILE, 2.35 * TILE, 3.9 * TILE, 2.0 * TILE, 7);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 10px "Pretendard", sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.fillText('⬅️ 100주년 기념관', 2.4 * TILE, 3.22 * TILE);
    ctx.font = '700 8.5px "Pretendard", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('기념관 진입로', 2.4 * TILE, 3.85 * TILE);

    // 5. [OPEN PORTAL UPPER-LEFT] 100주년 기념관 언덕길 입구 (Static threshold bar)
    ctx.fillStyle = '#334155';
    ctx.fillRect(1.82 * TILE, 6.45 * TILE, 0.42 * TILE, 2.9 * TILE);
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(1.82 * TILE, 6.45 * TILE, 0.42 * TILE, 2.9 * TILE);

    // 6. [v15 BOTTOM-LEFT] Enlarged Granite Traffic-Island Triangle + Slightly Separated -45° SW 특별관 3층 가는 길
    ctx.save();
    const swRampGrad = ctx.createLinearGradient(2.42 * TILE, 10.78 * TILE, 0.1 * TILE, 13.1 * TILE);
    swRampGrad.addColorStop(0, '#2e3b4e');
    swRampGrad.addColorStop(1, '#090e1a');
    ctx.fillStyle = swRampGrad;
    ctx.beginPath();
    ctx.moveTo(2.02 * TILE, 10.38 * TILE);
    ctx.lineTo(2.82 * TILE, 11.18 * TILE);
    ctx.lineTo(0.60 * TILE, 13.40 * TILE);
    ctx.lineTo(0, 13.40 * TILE);
    ctx.lineTo(0, 12.40 * TILE);
    ctx.closePath();
    ctx.fill();

    // 2 faint recessed transverse stone expansion seams inside the ramp
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1.2;
    [[1.68, 11.52], [1.06, 12.14]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo((sx - 0.38) * TILE, (sy - 0.38) * TILE);
      ctx.lineTo((sx + 0.38) * TILE, (sy + 0.38) * TILE);
      ctx.stroke();
    });

    // Grounded lower stone cheek block curving smoothly into the western retaining wall (ty = 13.32)
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(2.80 * TILE, 11.16 * TILE);
    ctx.quadraticCurveTo(2.92 * TILE, 11.25 * TILE, 2.84 * TILE, 11.37 * TILE);
    ctx.lineTo(0.68 * TILE, 13.53 * TILE);
    ctx.quadraticCurveTo(0.625 * TILE, 13.63 * TILE, 0.625 * TILE, 13.90 * TILE);
    ctx.lineTo(0, 13.90 * TILE);
    ctx.lineTo(0, 13.34 * TILE);
    ctx.lineTo(0.58 * TILE, 13.34 * TILE);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2.80 * TILE, 11.16 * TILE);
    ctx.lineTo(0.64 * TILE, 13.32 * TILE);
    ctx.quadraticCurveTo(0.59 * TILE, 13.40 * TILE, 0.59 * TILE, 13.86 * TILE);
    ctx.stroke();

    // Drop shadow of enlarged granite traffic-island triangle
    ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
    ctx.beginPath();
    ctx.moveTo(2, 9.4 * TILE + 3);
    ctx.lineTo(2.02 * TILE + 2, 9.4 * TILE + 3);
    ctx.quadraticCurveTo(2.18 * TILE + 2, 9.4 * TILE + 3, 2.18 * TILE + 2, 9.56 * TILE + 3);
    ctx.lineTo(2.18 * TILE + 2, 10.02 * TILE + 3);
    ctx.quadraticCurveTo(2.18 * TILE + 2, 10.22 * TILE + 3, 2.02 * TILE + 2, 10.38 * TILE + 3);
    ctx.lineTo(2, 12.40 * TILE + 3);
    ctx.closePath();
    ctx.fill();

    // Enlarged solid rounded granite traffic-island triangle
    ctx.fillStyle = '#293548';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 9.4 * TILE);
    ctx.lineTo(2.02 * TILE, 9.4 * TILE);
    ctx.quadraticCurveTo(2.18 * TILE, 9.4 * TILE, 2.18 * TILE, 9.56 * TILE);
    ctx.lineTo(2.18 * TILE, 10.02 * TILE);
    ctx.quadraticCurveTo(2.18 * TILE, 10.22 * TILE, 2.02 * TILE, 10.38 * TILE);
    ctx.lineTo(0, 12.40 * TILE);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inset dark-slate bevel + subtle traffic-island stone paver grid
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0.16 * TILE, 9.60 * TILE);
    ctx.lineTo(1.96 * TILE, 9.60 * TILE);
    ctx.lineTo(1.96 * TILE, 10.14 * TILE);
    ctx.lineTo(0.16 * TILE, 11.94 * TILE);
    ctx.closePath();
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    for (let px = 0.72 * TILE; px < 2.0 * TILE; px += 0.62 * TILE) {
      ctx.beginPath(); ctx.moveTo(px, 9.55 * TILE); ctx.lineTo(px, 12.0 * TILE); ctx.stroke();
    }
    for (let py = 10.18 * TILE; py < 12.0 * TILE; py += 0.62 * TILE) {
      ctx.beginPath(); ctx.moveTo(0.1 * TILE, py); ctx.lineTo(2.05 * TILE, py); ctx.stroke();
    }
    ctx.restore();

    // Flush diagonal stone paver threshold + 2 granite bollards across -45° SW mouth
    ctx.fillStyle = '#3b485b';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2.04 * TILE - 3.5, 10.52 * TILE + 3.5);
    ctx.lineTo(2.04 * TILE + 3.5, 10.52 * TILE - 3.5);
    ctx.lineTo(2.74 * TILE + 3.5, 11.22 * TILE - 3.5);
    ctx.lineTo(2.74 * TILE - 3.5, 11.22 * TILE + 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    this.drawHilltopGraniteBollardBar(2.14 * TILE, 10.62 * TILE, 2.64 * TILE, 11.12 * TILE, 2, '#fb7185');
    ctx.restore();

    // 7. [OPTION 3] 🥾 등산로 (tx 4.8..10.6, ty 0..6.4)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(4.8 * TILE, 0, 5.8 * TILE, 6.4 * TILE);
    ctx.fillStyle = '#293548';
    for (let my = 0.6 * TILE; my < 5.8 * TILE; my += 1.05 * TILE) {
      ctx.fillRect(5.0 * TILE, my, 1.35 * TILE, 0.82 * TILE);
      ctx.fillRect(9.05 * TILE, my, 1.35 * TILE, 0.82 * TILE);
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(4.8 * TILE, 0, 1.75 * TILE, 0.55 * TILE);
    ctx.fillRect(8.85 * TILE, 0, 1.75 * TILE, 0.55 * TILE);
    ctx.fillStyle = '#475569';
    ctx.fillRect(4.8 * TILE, 5.95 * TILE, 1.75 * TILE, 0.45 * TILE);
    ctx.fillRect(8.85 * TILE, 5.95 * TILE, 1.75 * TILE, 0.45 * TILE);

    const trailSlotGrad = ctx.createLinearGradient(0, 6.4 * TILE, 0, 0);
    trailSlotGrad.addColorStop(0, '#273244');
    trailSlotGrad.addColorStop(0.65, '#192231');
    trailSlotGrad.addColorStop(1, '#0b111c');
    ctx.fillStyle = trailSlotGrad;
    ctx.fillRect(6.55 * TILE, 0, 2.3 * TILE, 6.4 * TILE);

    ctx.fillStyle = '#475569';
    ctx.fillRect(6.48 * TILE, 0, 4, 6.4 * TILE);
    ctx.fillRect(8.85 * TILE, 0, 4, 6.4 * TILE);

    [
      [7.45, 4.95, 13, 8, -0.15],
      [8.05, 3.85, 12, 7.5, 0.2],
      [7.35, 2.7, 11.5, 7, -0.1],
      [7.9, 1.55, 10.5, 6.5, 0.15]
    ].forEach(([sx, sy, rw, rh, rot]) => {
      ctx.save();
      ctx.translate(sx * TILE, sy * TILE);
      ctx.rotate(rot);
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.ellipse(0, 1, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.ellipse(0, 0, rw - 1.5, rh - 1.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Small compact wooden trail signpost beside left stone wall
    ctx.fillStyle = '#475569';
    ctx.fillRect(5.6 * TILE, 5.15 * TILE, 4, 16);
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.roundRect(5.2 * TILE, 4.75 * TILE, 0.9 * TILE, 11, 2); ctx.fill();
    ctx.font = 'bold 7.5px "Pretendard", sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText('⛰️산', 5.65 * TILE, 4.98 * TILE);

    [6.82 * TILE, 8.58 * TILE].forEach(bx => {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(bx, 6.08 * TILE, 6.5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath(); ctx.roundRect(bx - 4.5, 5.62 * TILE, 9, 14, 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.roundRect(bx - 5, 5.58 * TILE, 10, 4, 2); ctx.fill();
    });
    this.drawHilltopGraniteBollardBar(7.7 * TILE, 6.05 * TILE, 7.7 * TILE, 6.05 * TILE, 1, '#f59e0b');

    // 8. Upgraded 42-Tile 🏫 숭실고등학교 Main Building (tx 10.8..52.8, ty 0.25..6.4)
    this.drawHilltopHighSchoolBuilding(10.8 * TILE, 0.25 * TILE, 42.0 * TILE, 6.15 * TILE, TILE, winLit, seasonTheme);

    // 9. Continuous South Scenic Glass Overlook Railing (tx 8.5..71.8, ty 10.75..11.25)
    const railSpan = 71.8 * TILE - roadW;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(roadW, 11.15 * TILE, railSpan, 6);
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.fillRect(roadW, 10.75 * TILE, railSpan, 14);
    ctx.fillStyle = '#f8fafc';
    for (let px = roadW + 12; px < 71.8 * TILE; px += 44) {
      ctx.fillRect(px, 10.7 * TILE, 4, 16);
    }

    // 10. NE Courtyard & 숭실중 4층 연결통로 입구 (A-2 별관 통일 화이트 석재 · 네이비 띠)
    this.drawHilltopMiddle4FEntrance(TILE, winLit, seasonTheme);

    // Lower-right landscaped garden bed with 2 vertical campus trees below 4F entrance (tx 71.8..76.0, ty 6.4..11.35)
    {
      const gx = 71.8 * TILE, gy = 6.4 * TILE, gw = 4.2 * TILE, gh = 4.95 * TILE;
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx, gy, gw, gh);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(gx + 4, gy + 4, gw - 8, gh - 8);
      const turfGrad = ctx.createLinearGradient(0, gy + 7, 0, gy + gh - 7);
      turfGrad.addColorStop(0, seasonTheme.lawnTop);
      turfGrad.addColorStop(1, seasonTheme.lawnBot);
      ctx.fillStyle = turfGrad;
      ctx.fillRect(gx + 7, gy + 7, gw - 14, gh - 14);

      const topShadow = ctx.createLinearGradient(0, gy, 0, gy + 0.45 * TILE);
      topShadow.addColorStop(0, 'rgba(2, 6, 23, 0.42)');
      topShadow.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = topShadow;
      ctx.fillRect(gx + 7, gy + 7, gw - 14, 0.45 * TILE);

      [7.75 * TILE, 9.95 * TILE].forEach(ty => {
        const tx = 73.9 * TILE;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
        ctx.beginPath(); ctx.ellipse(tx + 4, ty + 8, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3f2e21';
        ctx.beginPath(); ctx.ellipse(tx, ty + 14, 11, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(tx - 4.5, ty + 2, 9, 13);
        ctx.fillStyle = seasonTheme.leafDark;
        ctx.beginPath(); ctx.arc(tx, ty - 2, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = seasonTheme.leafMid;
        [[-10, 1, 15], [10, 1, 15], [-4, -10, 16], [7, -9, 14]].forEach(([dx, dy, r]) => {
          ctx.beginPath(); ctx.arc(tx + dx, ty + dy, r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = seasonTheme.leafTop;
        ctx.beginPath(); ctx.arc(tx - 4, ty - 7, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = seasonTheme.leafHi;
        ctx.beginPath(); ctx.arc(tx - 7, ty - 11, 7, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Closed lower-right road end railing (tx 71.65, ty 6.4..11.25)
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(71.65 * TILE, 6.4 * TILE, 6, 4.85 * TILE);
    ctx.fillStyle = '#f8fafc';
    for (let py = 6.6 * TILE; py <= 11.0 * TILE; py += 28) {
      ctx.fillRect(71.62 * TILE, py, 8, 5);
    }

    // 11. Scenic Benches, Overlook Telescope, LED Info Board Housing & Street Lamps
    [14.5 * TILE, 26.0 * TILE, 39.5 * TILE, 55.5 * TILE, 64.5 * TILE].forEach(bx => {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bx, 10.2 * TILE, 2.0 * TILE, 10);
    });
    const lamps = [
      [10.2 * TILE, 10.6 * TILE],
      [20.2 * TILE, 10.6 * TILE],
      [33.5 * TILE, 10.6 * TILE],
      [47.8 * TILE, 10.6 * TILE],
      [58.5 * TILE, 10.6 * TILE],
      [69.5 * TILE, 10.6 * TILE]
    ];
    lamps.forEach(([lx, ly]) => {
      if (winLit) {
        const rad = ctx.createRadialGradient(lx, ly - 14, 4, lx, ly - 14, 72);
        rad.addColorStop(0, 'rgba(253, 224, 71, 0.36)');
        rad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath(); ctx.arc(lx, ly - 14, 72, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(lx - 2, ly - 22, 4, 22);
      ctx.fillStyle = winLit ? '#fde047' : '#fef08a';
      ctx.beginPath(); ctx.arc(lx, ly - 24, 4.2, 0, Math.PI * 2); ctx.fill();
    });

    // Point #2: South Overlook Campus Telescope (tx 60.9, ty 10.25)
    {
      const tx = 60.9 * TILE;
      const ty = 10.25 * TILE;
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.ellipse(tx, ty + 6, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.ellipse(tx, ty + 5, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath(); ctx.ellipse(tx + 2, ty + 6, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx - 3, ty - 10, 6, 16);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx - 5, ty + 3, 10, 4);
      ctx.save();
      ctx.translate(tx, ty - 12);
      ctx.rotate(0.22);
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.roundRect(-10, -4, 22, 8, 3); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6, -3, 15, 2.5);
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath(); ctx.arc(12, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Point #4: Compact LED Campus Info Board Housing at Open Courtyard Apron (tx 70.1, ty 5.95)
    {
      const lx = 70.1 * TILE;
      const ly = 5.95 * TILE;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
      ctx.beginPath(); ctx.ellipse(lx, ly + 17, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(lx - 18, ly, 4, 17);
      ctx.fillRect(lx + 14, ly, 4, 17);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(lx - 26, ly - 24, 52, 26, 4); ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(lx - 26, ly - 24, 52, 26);
      ctx.fillStyle = '#020617';
      ctx.fillRect(lx - 22, ly - 20, 44, 18);
    }

    ctx.restore();
  }
  }

  for (const name of Object.getOwnPropertyNames(HilltopRendererMixin.prototype)) {
    if (name !== 'constructor') {
      TargetEngine.prototype[name] = HilltopRendererMixin.prototype[name];
    }
  }
})();
