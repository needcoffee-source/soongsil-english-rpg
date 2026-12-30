// =========================================================================
// 🏛️ 100주년 기념관 언덕길 · 구름다리(9층) · 보행광장/주차장 · 하늘쉼터 렌더러
//    Scale: 2.4x of approved v8 prototype -> 60 x 50 tiles (1920 x 1600 px)
// =========================================================================
(function () {
  const S = 2.4; // 800 * 2.4 = 1920px (60 tiles), 668 * 2.4 = 1603px (~50 tiles)
  const ROAD_HALF_W = 34 * S; // 81.6px (~5.1 tiles wide = 5 students side-by-side)
  const PLAZA = {
    x: 356 * S, // 854.4px
    y: 122 * S, // 292.8px
    w: 424 * S, // 1017.6px
    h: 446 * S  // 1070.4px (bottom = 1363.2px)
  };
  const ENTRY_Y = 360 * S; // 864px
  const ENTRY_TOP_Y = ENTRY_Y - ROAD_HALF_W;
  const ENTRY_BOT_Y = ENTRY_Y + ROAD_HALF_W;

  function evalCubic(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  // Build exact v8 road spline in game world pixel coordinates
  const s1 = [{ x: 364 * S, y: 672 * S }, { x: 298 * S, y: 518 * S }, { x: 232 * S, y: 360 * S }, { x: 174 * S, y: 210 * S }];
  const s2 = [{ x: 174 * S, y: 210 * S }, { x: 146 * S, y: 132 * S }, { x: 268 * S, y: 112 * S }, { x: 292 * S, y: 210 * S }];
  const s3 = [{ x: 292 * S, y: 210 * S }, { x: 292 * S, y: 326 * S }, { x: 300 * S, y: ENTRY_Y }, { x: PLAZA.x + 14 * S, y: ENTRY_Y }];

  const roadPoints = [];
  for (let i = 0; i <= 34; i++) roadPoints.push(evalCubic(s1[0], s1[1], s1[2], s1[3], i / 34));
  for (let i = 1; i <= 26; i++) roadPoints.push(evalCubic(s2[0], s2[1], s2[2], s2[3], i / 26));
  for (let i = 1; i <= 24; i++) roadPoints.push(evalCubic(s3[0], s3[1], s3[2], s3[3], i / 24));

  function getRoadNormal(idx) {
    const a = roadPoints[Math.max(0, idx - 1)];
    const b = roadPoints[Math.min(roadPoints.length - 1, idx + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { nx: -dy / len, ny: dx / len, tx: dx / len, ty: dy / len };
  }

  const trees = [
    { x: 234 * S, y: 254 * S, r: 15 * S }, { x: 252 * S, y: 318 * S, r: 16 * S }, { x: 288 * S, y: 398 * S, r: 19 * S },
    { x: 332 * S, y: 478 * S, r: 21 * S }, { x: 382 * S, y: 568 * S, r: 22 * S },
    { x: 474 * S, y: 622 * S, r: 24 * S }, { x: 568 * S, y: 626 * S, r: 25 * S },
    { x: 662 * S, y: 622 * S, r: 24 * S }, { x: 752 * S, y: 616 * S, r: 22 * S },
    { x: 48 * S, y: 182 * S, r: 21 * S }, { x: 48 * S, y: 268 * S, r: 21 * S },
    { x: 44 * S, y: 500 * S, r: 22 * S }, { x: 48 * S, y: 600 * S, r: 22 * S }
  ];

  // Distance squared from point (px,py) to line segment (ax,ay)-(bx,by)
  function distToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    let t = 0;
    if (lenSq > 0) {
      t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    }
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  function isOnWalkableRoad(px, py) {
    let minD = 99999;
    for (let i = 0; i < roadPoints.length - 1; i++) {
      const d = distToSegment(px, py, roadPoints[i].x, roadPoints[i].y, roadPoints[i + 1].x, roadPoints[i + 1].y);
      if (d < minD) minD = d;
    }
    return minD <= (ROAD_HALF_W - 14);
  }

  function isOnSkybridgeBranch(px, py) {
    return px >= 224 * S && px <= 270 * S && py >= 86 * S && py <= 152 * S;
  }

  function isOnFlatPlaza(px, py) {
    return px >= (PLAZA.x - 10) && px <= (PLAZA.x + PLAZA.w - 16) && py >= (PLAZA.y + 8) && py <= (PLAZA.y + PLAZA.h - 14);
  }

  function isCollisionBlocked(px, py) {
    // Allow walking smoothly along the entire steep hill road, the Skybridge 9F branch, OR the upper flat plaza!
    if (py < 84 * S || py > 1582 || px < 24 || px > 1896) return true;
    if (isOnFlatPlaza(px, py)) return false;
    if (isOnSkybridgeBranch(px, py)) return false;
    if (isOnWalkableRoad(px, py)) return false;
    return true;
  }

  // Exact hill-slope check: -40% speed across the ENTIRE uphill road (including bottom entry!),
  // and immediately restored to 100% normal speed upon reaching the upper flat plaza!
  function isOnHillSlope(px, py) {
    return !(px >= PLAZA.x && px <= (PLAZA.x + PLAZA.w) && py >= PLAZA.y && py <= (PLAZA.y + PLAZA.h));
  }

  function drawTree(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x + 5, y + r * 0.55, r * 0.9, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(x - r * 0.18, y - r * 0.2, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.globalAlpha = 0.30;
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.3, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawParkedCar(ctx, x, y, color, facingDown) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(S, S);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(-7, -11, 16, 24);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-7, -12, 14, 23, 3);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, facingDown ? 2 : -8, 10, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-6, facingDown ? 9 : -12, 3, 2);
    ctx.fillRect(3, facingDown ? 9 : -12, 3, 2);
    ctx.restore();
  }

  // Custom Pixel-Art Sprites for the 6 Mixed-Theme Memorial Hill Monsters
  function drawMemorialMonsterSprite(ctx, mob, px, py, now) {
    const cx = px + 16;
    const cy = py + 14;
    const pulse = Math.sin(now / 280 + mob.x) * 2;
    const av = mob.avatar || '';

    if (av === 'mem_hill_spirit') {
      // ⛰️ 급경사 언덕 정령 (Lv.15): 돌무더기 + 땀방울 + 운동화 정령
      ctx.fillStyle = '#57534e';
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78716c';
      ctx.beginPath(); ctx.arc(cx - 3, cy - 3, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(cx, cy - 13, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Angry eyes + sweat drop
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - 7, cy - 3, 4, 4);
      ctx.fillRect(cx + 3, cy - 3, 4, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(cx + 12, cy - 10 + pulse * 0.5, 3, 0, Math.PI * 2); ctx.fill();
    } else if (av === 'mem_textbook_golem') {
      // 📚 무거운 교과서 골렘 (Lv.16): 쌓인 영어·수학 교과서 몸체
      const colors = ['#2563eb', '#dc2626', '#16a34a'];
      colors.forEach((col, i) => {
        const by = cy - 14 + i * 10;
        ctx.fillStyle = col;
        ctx.fillRect(cx - 15, by, 30, 9);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx - 13, by + 2, 24, 5);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(cx - 15, by, 30, 9);
      });
      // Glowing glowing eyes on middle book
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 7, cy - 2, 4, 4);
      ctx.fillRect(cx + 3, cy - 2, 4, 4);
    } else if (av === 'mem_magpie_boss') {
      // 🐦 숭실 언덕 까치 대장 (Lv.17): 선글라스 낀 카리스마 까치
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 14, 13, 0, 0, Math.PI * 2); ctx.fill();
      // White magpie belly
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(cx, cy + 6, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
      // Flapping wings
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(cx - 16, cy + pulse, 7, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 16, cy + pulse, 7, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Cool boss sunglasses & yellow beak
      ctx.fillStyle = '#020617';
      ctx.fillRect(cx - 10, cy - 8, 9, 5);
      ctx.fillRect(cx + 1, cy - 8, 9, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 8, cy - 7, 4, 2);
      ctx.fillRect(cx + 3, cy - 7, 4, 2);
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(cx - 3, cy - 2); ctx.lineTo(cx + 3, cy - 2); ctx.lineTo(cx, cy + 3); ctx.closePath(); ctx.fill();
    } else if (av === 'mem_marble_knight') {
      // ⚔️ 대리석 회랑 기사 (Lv.18): 백색 대리석 갑옷 + 황금 투구 장식 + 장창
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx - 11, cy - 2, 22, 18);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 11, cy - 2, 22, 18);
      // Helmet
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(cx, cy - 9, 10, Math.PI, 0); ctx.lineTo(cx + 10, cy - 1); ctx.lineTo(cx - 10, cy - 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - 7, cy - 8, 14, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(cx - 5, cy - 7.5, 4, 2);
      ctx.fillRect(cx + 1, cy - 7.5, 4, 2);
      // Gold plume & marble lance
      ctx.fillStyle = '#facc15';
      ctx.fillRect(cx - 2, cy - 22, 4, 6);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + 13, cy - 20 + pulse * 0.5, 3, 34);
    } else if (av === 'mem_clock_spirit') {
      // 🕰️ 백년 시계 수호령 (Lv.19): 황금 톱니 + 시계 정령
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.20)';
      ctx.beginPath(); ctx.arc(0, 0, 20 + pulse * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ca8a04';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      const ang = now / 700;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
      ctx.moveTo(0, 0); ctx.lineTo(0, -6);
      ctx.stroke();
      ctx.restore();
    } else {
      // 🦁 백년 기념관 대리석 사자상 (Lv.20 정예): 순백 대리석 몸체 + 황금 갈기 아우라
      ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
      ctx.beginPath(); ctx.arc(cx, cy, 24 + pulse * 0.8, 0, Math.PI * 2); ctx.fill();
      // Golden majestic mane
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(cx, cy - 4, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(cx, cy - 4, 14, 0, Math.PI * 2); ctx.fill();
      // Pure white marble lion face & body
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 12, cy + 5, 24, 14);
      ctx.beginPath(); ctx.arc(cx, cy - 4, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke();
      // Fierce amber eyes & crown
      ctx.fillStyle = '#b45309';
      ctx.fillRect(cx - 6, cy - 7, 3.5, 3.5);
      ctx.fillRect(cx + 2.5, cy - 7, 3.5, 3.5);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 15); ctx.lineTo(cx - 4, cy - 22);
      ctx.lineTo(cx, cy - 17); ctx.lineTo(cx + 4, cy - 22);
      ctx.lineTo(cx + 7, cy - 15); ctx.closePath(); ctx.fill();
    }
  }

  function updateMonsters(engine) {
    if (!engine || !engine.player || engine.player.room !== 'playground_memorial') return;
    const data = window.WORLD_DATA && window.WORLD_DATA.playground_memorial;
    if (!data || !Array.isArray(data.memorialMonsters)) return;

    const now = Date.now();
    for (const mob of data.memorialMonsters) {
      if (mob.defeated) {
        if (mob.respawnAt && now >= mob.respawnAt) {
          mob.defeated = false;
          mob.hp = mob.maxHp;
          mob.x = mob.spawnX;
          mob.y = mob.spawnY;
          mob.targetX = mob.x;
          mob.targetY = mob.y;
        }
        continue;
      }
      if (mob.inBattle) continue;

      if (mob.roam && typeof mob.roadIdx === 'number') {
        if (mob.targetX === undefined || mob.targetY === undefined) {
          mob.targetX = mob.x;
          mob.targetY = mob.y;
          mob.nextMoveTime = now + 900 + Math.random() * 1500;
        }
        const dx = mob.targetX - mob.x;
        const dy = mob.targetY - mob.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.12) {
          mob.x = mob.targetX;
          mob.y = mob.targetY;
          if (now >= (mob.nextMoveTime || 0)) {
            // Patrol strictly along road spline neighborhood [roadIdx - 4, roadIdx + 4] so mobs stay ON the road & out of 하늘쉼터!
            const minI = Math.max(4, mob.roadIdx - 4);
            const maxI = Math.min(roadPoints.length - 2, mob.roadIdx + 4);
            const pickI = Math.floor(minI + Math.random() * (maxI - minI + 1));
            const rp = roadPoints[pickI];
            const rn = getRoadNormal(pickI);
            const lat = (Math.random() - 0.5) * (ROAD_HALF_W * 0.9);
            mob.targetX = Math.round(((rp.x + rn.nx * lat) / 32) * 10) / 10;
            mob.targetY = Math.round(((rp.y + rn.ny * lat) / 32) * 10) / 10;
            mob.nextMoveTime = now + 2200 + Math.random() * 2400;
          }
        } else {
          const step = mob.type === 'elite' ? 0.017 : 0.015;
          mob.x += (dx / dist) * Math.min(step, dist);
          mob.y += (dy / dist) * Math.min(step, dist);
        }
      }
    }
  }

  let _memorialStaticCache = null;

  function drawStaticMemorialBase(ctx, mapW, mapH) {

    // 1. Hillside layered greenery terrain
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(0, 0, mapW, mapH);
    ctx.fillStyle = '#24553d';
    ctx.fillRect(0, 0, mapW, 456 * S);
    ctx.fillStyle = '#2d6a4f';
    ctx.fillRect(0, 0, mapW, 266 * S);

    // 2. Seamless Road + Skybridge Branch + Upper Flat Plaza Base
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';

    // Outer stone curb (#64748b) for Skybridge branch & main hill road
    ctx.fillStyle = '#64748b';
    ctx.fillRect(216 * S, 80 * S, 62 * S, 78 * S);
    ctx.beginPath();
    roadPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = ROAD_HALF_W * 2 + 12 * S;
    ctx.stroke();

    // Southern retaining wall below upper plaza
    ctx.fillStyle = '#475569';
    ctx.fillRect(PLAZA.x - 4 * S, PLAZA.y + PLAZA.h, PLAZA.w + 8 * S, 12 * S);
    ctx.fillStyle = '#64748b';
    for (let x = PLAZA.x; x < PLAZA.x + PLAZA.w; x += 24 * S) {
      ctx.fillRect(x, PLAZA.y + PLAZA.h + 2 * S, 20 * S, 8 * S);
    }
    ctx.fillStyle = '#64748b';
    ctx.fillRect(PLAZA.x - 4 * S, PLAZA.y - 2 * S, PLAZA.w + 8 * S, PLAZA.h + 4 * S);

    // Unified dark slate asphalt for Skybridge branch, main road, and upper flat plaza
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(222 * S, 82 * S, 50 * S, 74 * S);
    ctx.beginPath();
    roadPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = ROAD_HALF_W * 2;
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h);
    ctx.restore();

    // 3. Hill Road Anti-Slip Coating, Grooves, Chevrons & Crisp Edge Lines
    const stopIdx = roadPoints.findIndex(p => p.x >= PLAZA.x - 8 * S && p.y > 280 * S);
    const endSlope = stopIdx > 0 ? stopIdx : roadPoints.length - 5;

    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= endSlope; i++) {
      const p = roadPoints[i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = 'rgba(154, 52, 18, 0.25)';
    ctx.lineWidth = ROAD_HALF_W * 2 - 8 * S;
    ctx.stroke();
    ctx.restore();

    for (let i = 3; i < endSlope - 1; i += 2) {
      const p = roadPoints[i];
      const n = getRoadNormal(i);
      const fade = Math.min(1, (endSlope - i) / 6);
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.09 * fade).toFixed(3)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x - n.nx * (ROAD_HALF_W - 5 * S), p.y - n.ny * (ROAD_HALF_W - 5 * S));
      ctx.lineTo(p.x + n.nx * (ROAD_HALF_W - 5 * S), p.y + n.ny * (ROAD_HALF_W - 5 * S));
      ctx.stroke();

      if (i % 12 === 0 && i < endSlope - 3) {
        const ang = Math.atan2(n.ty, n.tx);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(ang);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.62)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-10, -18); ctx.lineTo(10, 0); ctx.lineTo(-10, 18);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Crisp road edges leaving open junction mouth at Skybridge 9F branch
    [-1, 1].forEach(side => {
      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i < roadPoints.length; i++) {
        const p = roadPoints[i];
        const n = getRoadNormal(i);
        let ex = p.x + n.nx * (ROAD_HALF_W - 1 * S) * side;
        let ey = p.y + n.ny * (ROAD_HALF_W - 1 * S) * side;
        if (side < 0 && i >= 44 && i <= 60 && ex >= 221 * S && ex <= 273 * S && ey < 146 * S) {
          penDown = false;
          continue;
        }
        if (i > 60 && ex > PLAZA.x) {
          ex = PLAZA.x;
          ey = side < 0 ? ENTRY_TOP_Y + 1 * S : ENTRY_BOT_Y - 1 * S;
          if (penDown) ctx.lineTo(ex, ey);
          break;
        }
        if (!penDown) { ctx.moveTo(ex, ey); penDown = true; }
        else ctx.lineTo(ex, ey);
      }
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    });

    // Tone-Matched Dark-Slate Skybridge Branch Pavement
    ctx.save();
    ctx.fillStyle = '#243247';
    ctx.beginPath();
    ctx.moveTo(223 * S, 84 * S);
    ctx.lineTo(271 * S, 84 * S);
    ctx.lineTo(271 * S, 134 * S);
    ctx.quadraticCurveTo(247 * S, 114 * S, 223 * S, 112 * S);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.6;
    for (let py = 93 * S; py <= 116 * S; py += 9 * S) {
      ctx.beginPath(); ctx.moveTo(223 * S, py); ctx.lineTo(271 * S, py); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(247 * S, 84 * S); ctx.lineTo(247 * S, 118 * S); ctx.stroke();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(222 * S, 84 * S); ctx.lineTo(222 * S, 112 * S);
    ctx.moveTo(272 * S, 84 * S); ctx.lineTo(272 * S, 135 * S);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(225 * S, 111 * S);
    ctx.quadraticCurveTo(248 * S, 114 * S, 269 * S, 132 * S);
    ctx.stroke();
    ctx.restore();

    // Upper Plaza Perimeter Border (leaving exact west entrance [ENTRY_TOP_Y, ENTRY_BOT_Y] open)
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(PLAZA.x, ENTRY_TOP_Y + 1 * S);
    ctx.lineTo(PLAZA.x, PLAZA.y);
    ctx.lineTo(PLAZA.x + PLAZA.w, PLAZA.y);
    ctx.lineTo(PLAZA.x + PLAZA.w, PLAZA.y + PLAZA.h);
    ctx.lineTo(PLAZA.x, PLAZA.y + PLAZA.h);
    ctx.lineTo(PLAZA.x, ENTRY_BOT_Y - 1 * S);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(PLAZA.x - 4 * S, ENTRY_TOP_Y - 5 * S, 7 * S, 7 * S);
    ctx.fillRect(PLAZA.x - 4 * S, ENTRY_BOT_Y - 2 * S, 7 * S, 7 * S);

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(PLAZA.x + 2 * S, ENTRY_TOP_Y + 4 * S);
    ctx.lineTo(PLAZA.x + 2 * S, ENTRY_BOT_Y - 4 * S);
    ctx.stroke();
    ctx.restore();

    // 4. Upper Plaza Contents: 2-Tier Pedestrian Promenade + 10x2 Parking Lot + 하늘쉼터 + 5-Stall Side Parking
    const drawPedestrianBand = (yTopProto, hProto, label, hasCenterWalk) => {
      const yTop = yTopProto * S;
      const h = hProto * S;
      ctx.save();
      ctx.fillStyle = '#29374c';
      ctx.fillRect(PLAZA.x + 4, yTop, PLAZA.w - 8, h);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 1.5;
      for (let gx = PLAZA.x + 24 * S; gx < PLAZA.x + PLAZA.w; gx += 24 * S) {
        ctx.beginPath(); ctx.moveTo(gx, yTop); ctx.lineTo(gx, yTop + h); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(PLAZA.x + 4, yTop + h / 2); ctx.lineTo(PLAZA.x + PLAZA.w - 4, yTop + h / 2); ctx.stroke();
      if (hasCenterWalk) {
        const cx = 538 * S;
        ctx.fillStyle = 'rgba(241, 245, 249, 0.14)';
        ctx.fillRect(cx - 48 * S, yTop, 96 * S, h);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.34)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 48 * S, yTop); ctx.lineTo(cx - 48 * S, yTop + h);
        ctx.moveTo(cx + 48 * S, yTop); ctx.lineTo(cx + 48 * S, yTop + h);
        ctx.stroke();
      }
      ctx.fillStyle = '#64748b';
      ctx.fillRect(PLAZA.x + 4, yTop, PLAZA.w - 8, 5);
      ctx.fillRect(PLAZA.x + 4, yTop + h - 5, PLAZA.w - 8, 5);
      for (let bx = PLAZA.x + 26 * S; bx < PLAZA.x + PLAZA.w - 14 * S; bx += 52 * S) {
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(bx, yTop + h - 3, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const drawParkingRow = (lotXProto, lotYProto, stallWProto, stallDProto, count, openDown, cars) => {
      const lx = lotXProto * S;
      const ly = lotYProto * S;
      const sw = stallWProto * S;
      const sd = stallDProto * S;
      const lw = sw * count;
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.6;
      for (let i = 0; i <= count; i++) {
        const sx = lx + i * sw;
        ctx.beginPath(); ctx.moveTo(sx, ly); ctx.lineTo(sx, ly + sd); ctx.stroke();
      }
      const backY = openDown ? ly : ly + sd;
      ctx.beginPath(); ctx.moveTo(lx, backY); ctx.lineTo(lx + lw, backY); ctx.stroke();
      for (let i = 0; i < count; i++) {
        const cx = lx + i * sw + sw / 2;
        const isAcc = openDown && count === 10 && i === 4;
        ctx.fillStyle = isAcc ? '#38bdf8' : '#cbd5e1';
        ctx.fillRect(cx - 18, openDown ? ly + 8 : ly + sd - 12, 36, 5);
        if (isAcc) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.20)';
          ctx.fillRect(lx + i * sw + 4, ly + 4, sw - 8, sd - 6);
        }
      }
      cars.forEach(c => drawParkedCar(ctx, lx + c.slot * sw + sw / 2, ly + sd / 2, c.color, openDown));
    };

    drawPedestrianBand(123, 54, '🏛️ 기념관 앞 보행광장', true);
    drawParkingRow(378, 181, 38, 34, 10, true, [
      { slot: 1, color: '#e2e8f0' }, { slot: 2, color: '#475569' },
      { slot: 7, color: '#dc2626' }, { slot: 8, color: '#cbd5e1' }
    ]);
    drawPedestrianBand(221, 54, '🚶 중앙 보행광장', false);
    drawParkingRow(378, 279, 38, 34, 10, false, [
      { slot: 0, color: '#2563eb' }, { slot: 5, color: '#334155' }, { slot: 9, color: '#e2e8f0' }
    ]);

    // Plaza Entry Aisle Centerline
    ctx.save();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.40)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 14]);
    ctx.beginPath();
    ctx.moveTo(PLAZA.x + 18 * S, ENTRY_Y);
    ctx.lineTo(PLAZA.x + PLAZA.w - 18 * S, ENTRY_Y);
    ctx.stroke();
    ctx.restore();

    // Left-Aligned 🏯 하늘쉼터 (Option A: 2.5D Front-Angled Traditional Korean Hanok Pavilion!)
    const gcx = 446 * S, gcy = 490 * S;
    const gw = 84 * S;
    const gx = gcx - gw / 2;
    const pavW = 224, deckH = 74;
    const baseY = gcy + 58;
    const px0 = gcx - pavW / 2, py0 = baseY - deckH;

    ctx.save();
    // 1. 좌측 화단 관목 & 개나리 꽃송이 장식
    [[gx - 18 * S, gcy - 16 * S], [gx - 18 * S, gcy + 16 * S]].forEach(([sx, sy]) => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
      ctx.beginPath(); ctx.ellipse(sx + 2, sy + 4, 7.2 * S, 5.5 * S, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#14532d';
      ctx.beginPath(); ctx.arc(sx, sy, 6.8 * S, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.arc(sx - 2, sy - 2, 4.6 * S, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.arc(sx - 4, sy - 4, 2.4 * S, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(sx + 5, sy - 4, 2.2, 0, Math.PI * 2);
      ctx.arc(sx - 5, sy + 4, 2.0, 0, Math.PI * 2);
      ctx.arc(sx + 2, sy + 6, 1.9, 0, Math.PI * 2);
      ctx.fill();
    });

    // 2. 석조 기단 & 접지 그림자
    ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    ctx.beginPath(); ctx.roundRect(px0 - 4, py0 + 8, pavW + 12, deckH + 14, 12); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.roundRect(px0 - 4, py0 + deckH - 8, pavW + 8, 20, 6); ctx.fill();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4; ctx.stroke();

    // 3. 따뜻한 시더 원목 마루 (데크)
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.roundRect(px0, py0, pavW, deckH, 10); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(px0 + 3, py0 + 3, pavW - 6, deckH - 6, 8); ctx.clip();
    ctx.fillStyle = '#9a4a16';
    ctx.fillRect(px0, py0, pavW, deckH);
    for (let ly = py0 + 8; ly < py0 + deckH; ly += 9) {
      ctx.fillStyle = 'rgba(69, 26, 3, 0.34)';
      ctx.fillRect(px0, ly, pavW, 1.4);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.09)';
      ctx.fillRect(px0, ly + 1.4, pavW, 1);
    }
    ctx.restore();
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(px0, py0, pavW, deckH, 10); ctx.stroke();

    // 지붕 아래 은은한 음영
    const shadeGrad = ctx.createLinearGradient(0, py0, 0, py0 + deckH);
    shadeGrad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    shadeGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    shadeGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = shadeGrad;
    ctx.beginPath(); ctx.roundRect(px0 + 3, py0 + 3, pavW - 6, deckH - 6, 8); ctx.fill();

    // 4. 탁 트인 정자 내부: 뒤쪽 난간 + 양옆 원목 벤치 + 중앙 찻상 & 방석 & 찻잔
    ctx.fillStyle = '#5c260a';
    ctx.fillRect(px0 + 12, py0 + 4, pavW - 24, 5);
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(px0 + 16, py0 + 20, 32, 36, 4);
    ctx.roundRect(px0 + pavW - 48, py0 + 20, 32, 36, 4);
    ctx.fill();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.2; ctx.stroke();

    ctx.fillStyle = '#065f46';
    ctx.beginPath();
    ctx.roundRect(gcx - 42, py0 + 28, 16, 18, 4);
    ctx.roundRect(gcx + 26, py0 + 28, 16, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.roundRect(gcx - 22, py0 + 24, 44, 28, 6); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.roundRect(gcx - 19, py0 + 26, 38, 22, 4); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(gcx - 7, py0 + 36, 3.2, 0, Math.PI * 2); ctx.arc(gcx + 8, py0 + 38, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(gcx - 7, py0 + 36, 1.8, 0, Math.PI * 2); ctx.arc(gcx + 8, py0 + 38, 1.8, 0, Math.PI * 2); ctx.fill();

    // 정면 3단 화강암 계단
    for (let st = 0; st < 3; st++) {
      const sw = 64 - st * 6;
      ctx.fillStyle = st === 0 ? '#e2e8f0' : (st === 1 ? '#cbd5e1' : '#94a3b8');
      ctx.fillRect(gcx - sw / 2, baseY + 6 + st * 5, sw, 5);
    }

    // 5. 4개 붉은빛 전통 원목 기둥 & 주춧돌
    const roofBottomY = py0 - 16;
    const pillars = [
      [px0 + 14, py0 + 8], [px0 + pavW - 22, py0 + 8],
      [px0 + 12, baseY - 12], [px0 + pavW - 20, baseY - 12]
    ];
    pillars.forEach(([colX, colY], idx) => {
      const pTop = idx < 2 ? roofBottomY - 6 : roofBottomY + 2;
      ctx.fillStyle = '#451a03';
      ctx.fillRect(colX - 1, pTop, 10, colY - pTop + 4);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(colX, pTop, 8, colY - pTop + 2);
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(colX + 1, pTop, 2.5, colY - pTop + 2);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(colX - 2, colY, 12, 4);
    });

    // 6. 앞처마 양옆 등불 고정 외형 (부드러운 발광은 render()에서 실시간 합성)
    [px0 + 36, px0 + pavW - 36].forEach(lx => {
      const ly = roofBottomY + 11;
      ctx.fillStyle = '#78350f'; ctx.fillRect(lx - 4, ly - 6, 8, 2);
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.roundRect(lx - 4, ly - 4, 8, 9, 3); ctx.fill();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1; ctx.stroke();
    });

    // 7. 2.5D 정면 경사 한옥 팔작 기와지붕 (단청 처마 + 기와골 + 수막새 + 용마루 + 황금 보주)
    const rTopY = roofBottomY - 64;
    const rBotY = roofBottomY + 4;
    ctx.fillStyle = '#065f46';
    ctx.fillRect(px0 - 10, rBotY - 5, pavW + 20, 7);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(px0 - 6, rBotY - 3, pavW + 12, 3);

    const roofGrad = ctx.createLinearGradient(0, rTopY, 0, rBotY);
    roofGrad.addColorStop(0, '#475569');
    roofGrad.addColorStop(0.5, '#334155');
    roofGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(gcx - 56, rTopY);
    ctx.lineTo(gcx + 56, rTopY);
    ctx.quadraticCurveTo(gcx + 92, rTopY + 38, px0 + pavW + 22, rBotY - 4);
    ctx.lineTo(px0 + pavW + 16, rBotY + 3);
    ctx.lineTo(px0 - 16, rBotY + 3);
    ctx.lineTo(px0 - 22, rBotY - 4);
    ctx.quadraticCurveTo(gcx - 92, rTopY + 38, gcx - 56, rTopY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2; ctx.stroke();

    // 기와골 세로 리브 15줄
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'; ctx.lineWidth = 1.6;
    for (let i = -7; i <= 7; i++) {
      const topX = gcx + i * 7.5;
      const botX = gcx + i * 16.2;
      ctx.beginPath(); ctx.moveTo(topX, rTopY + 3); ctx.lineTo(botX, rBotY); ctx.stroke();
    }
    // 처마 끝 흰 수막새
    ctx.fillStyle = '#e2e8f0';
    for (let i = -7; i <= 7; i++) {
      ctx.beginPath(); ctx.arc(gcx + i * 16.2, rBotY + 2, 2.3, 0, Math.PI * 2); ctx.fill();
    }

    // 상단 용마루 & 황금 연꽃 보주
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.roundRect(gcx - 60, rTopY - 5, 120, 8, 4); ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(gcx, rTopY - 6, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(gcx - 1.5, rTopY - 7.5, 2.8, 0, Math.PI * 2); ctx.fill();

    // 처마 중앙 전통 현판 ('하 늘 쉼 터')
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.roundRect(gcx - 32, rBotY + 4, 64, 16, 4); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 9.5px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('하 늘 쉼 터', gcx, rBotY + 12.5);
    ctx.restore();

    // Static crafting tables & telescope base cached inside offscreen base
    const memRoot = window.WORLD_DATA && window.WORLD_DATA.playground_memorial;
    if (memRoot && memRoot.skyTelescope) {
      const tx = memRoot.skyTelescope.x * 32;
      const ty = memRoot.skyTelescope.y * 32;
      ctx.fillStyle = '#475569';
      ctx.beginPath(); ctx.ellipse(tx, ty + 8, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.ellipse(tx, ty + 6, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.beginPath(); ctx.ellipse(tx + 2, ty + 7, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx - 3, ty - 11, 6, 17);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx - 5, ty + 3, 10, 4);
      ctx.save();
      ctx.translate(tx, ty - 13);
      ctx.rotate(-0.10);
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.roundRect(-10, -4.2, 23, 8.4, 3); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-6, -3.2, 15, 2.4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(13, 0, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (memRoot && memRoot.craftPotion) {
      const px = memRoot.craftPotion.x * 32;
      const py = memRoot.craftPotion.y * 32;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
      ctx.beginPath(); ctx.ellipse(px, py + 16, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 20, py - 2, 40, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(px - 22, py - 6, 44, 6);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(px - 22, py - 6, 44, 6);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(px - 15, py - 14, 6, 8);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(px - 4, py - 16, 7, 10);
      ctx.fillStyle = '#a855f7'; ctx.fillRect(px + 9, py - 13, 6, 7);
      ctx.fillStyle = '#fef08a'; ctx.fillRect(px - 2, py - 18, 3, 2);
      ctx.restore();
    }
    if (memRoot && memRoot.craftAccessory) {
      const ax = memRoot.craftAccessory.x * 32;
      const ay = memRoot.craftAccessory.y * 32;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
      ctx.beginPath(); ctx.ellipse(ax, ay + 16, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.fillRect(ax - 20, ay - 2, 40, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(ax - 22, ay - 6, 44, 6);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(ax - 22, ay - 6, 44, 6);
      ctx.fillStyle = '#581c87'; ctx.fillRect(ax - 14, ay - 10, 28, 5);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(ax - 5, ay - 11, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#67e8f9'; ctx.fillRect(ax + 4, ay - 14, 5, 5);
      ctx.restore();
    }

    // Right-Side 5-Stall Parking Lot next to 하늘쉼터
    drawParkingRow(564, 482, 38, 38, 5, false, [
      { slot: 1, color: '#e2e8f0' }, { slot: 3, color: '#0ea5e9' }
    ]);

    // 5. Flush Lower-Elevation Special 3F Path + Retaining Wall + Sleek End-Cap
    const LOWER_W = 46 * S;
    const STEP_W = 10 * S;
    const END_IDX = 24;
    const outerPts = [], innerPts = [], wallMidPts = [];
    for (let i = 0; i <= END_IDX; i++) {
      const p = roadPoints[i];
      const n = getRoadNormal(i);
      const lx = -n.nx, ly = -n.ny;
      innerPts.push({ x: p.x + lx * (ROAD_HALF_W + STEP_W), y: p.y + ly * (ROAD_HALF_W + STEP_W) });
      outerPts.push({ x: p.x + lx * (ROAD_HALF_W + STEP_W + LOWER_W), y: p.y + ly * (ROAD_HALF_W + STEP_W + LOWER_W) });
      wallMidPts.push({ x: p.x + lx * (ROAD_HALF_W + STEP_W * 0.5), y: p.y + ly * (ROAD_HALF_W + STEP_W * 0.5) });
    }
    ctx.save();
    ctx.beginPath();
    innerPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    for (let i = outerPts.length - 1; i >= 0; i--) ctx.lineTo(outerPts[i].x, outerPts[i].y);
    ctx.closePath();
    ctx.fillStyle = '#172033';
    ctx.fill();

    ctx.beginPath();
    outerPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4 * S; ctx.stroke();

    ctx.beginPath();
    innerPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)'; ctx.lineWidth = 10 * S; ctx.stroke();

    ctx.beginPath();
    wallMidPts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = STEP_W; ctx.stroke();
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3.5; ctx.setLineDash([12, 8]); ctx.stroke(); ctx.setLineDash([]);

    const endMid = { x: (innerPts[END_IDX].x + outerPts[END_IDX].x) / 2, y: (innerPts[END_IDX].y + outerPts[END_IDX].y) / 2 };
    const endN = getRoadNormal(END_IDX);
    const roadAng = Math.atan2(endN.ty, endN.tx) + Math.PI / 2;
    ctx.save();
    ctx.translate(endMid.x, endMid.y);
    ctx.rotate(roadAng);
    for (let st = 0; st < 3; st++) {
      ctx.fillStyle = st % 2 === 0 ? '#cbd5e1' : '#94a3b8';
      ctx.fillRect(-LOWER_W / 2, (-6 + st * 4) * S, LOWER_W, 4 * S);
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(-LOWER_W / 2 - 2 * S, -18 * S, LOWER_W + 4 * S, 12 * S);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
    ctx.strokeRect(-LOWER_W / 2 - 2 * S, -18 * S, LOWER_W + 4 * S, 12 * S);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-13 * S, -15 * S, 26 * S, 7 * S);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.fillRect(-11 * S, -14 * S, 10 * S, 5 * S);
    ctx.fillRect(1 * S, -14 * S, 10 * S, 5 * S);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(LOWER_W / 2, -12 * S, STEP_W, 10 * S);
    [-12 * S, 12 * S].forEach(bx => {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(bx, 9 * S, 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    ctx.restore();

    // 6. Tone-Matched Skybridge 9F (Far-Right Entrance, No Mini Tag!)
    const sbx = 18 * S, sby = 20 * S, sbw = 258 * S, sbh = 64 * S;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.fillRect(sbx + 8, sby + 12, sbw, sbh);
    ctx.fillStyle = '#334155';
    ctx.fillRect(sbx, sby, sbw, sbh);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sbx + 8, sby + 8, sbw - 16, sbh - 16);
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(sbx + 10 * S, sby + 10 * S, sbw - 20 * S, sbh - 20 * S);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.fillRect(sbx + 10 * S, sby + 10 * S, sbw - 20 * S, 14 * S);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.4;
    for (let gx = sbx + 32 * S; gx < sbx + sbw - 58 * S; gx += 26 * S) {
      ctx.beginPath(); ctx.moveTo(gx, sby + 10 * S); ctx.lineTo(gx, sby + sbh - 10 * S); ctx.stroke();
    }
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3.5;
    ctx.strokeRect(sbx, sby, sbw, sbh);

    const ex = 222 * S, ew = 50 * S, doorY = sby + sbh - 15 * S;
    ctx.fillStyle = '#334155';
    ctx.fillRect(ex - 4, doorY - 2, ew + 8, 16 * S);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.2;
    ctx.strokeRect(ex - 4, doorY - 2, ew + 8, 16 * S);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(ex + 6, doorY + 4, ew - 12, 12 * S);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.fillRect(ex + 10, doorY + 8, 19 * S, 8 * S);
    ctx.fillRect(ex + 26 * S, doorY + 8, 19 * S, 8 * S);
    ctx.fillStyle = '#475569';
    ctx.fillRect(ex, sby + sbh, ew, 4 * S);
    ctx.fillStyle = '#334155';
    ctx.fillRect(ex, sby + sbh + 4 * S, ew, 3 * S);

    // 7. Sky-Piercing Modern White Marble 100th Anniversary Hall (y = 0..botY)
    const bx = 296 * S, bw = 484 * S, botY = 114 * S;
    const hcx = bx + bw / 2;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.fillRect(bx + 12, 0, bw, botY + 16);

    const glassGrad = ctx.createLinearGradient(bx, 0, bx, botY);
    glassGrad.addColorStop(0, '#0f172a');
    glassGrad.addColorStop(0.45, '#1e2d42');
    glassGrad.addColorStop(1, '#162233');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(bx, 0, bw, botY);

    ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
    ctx.fillRect(bx + 54 * S, 14 * S, bw - 108 * S, 22 * S);
    ctx.fillRect(bx + 54 * S, 52 * S, bw - 108 * S, 24 * S);
    ctx.fillStyle = '#334155';
    ctx.fillRect(bx, 40 * S, bw, 4 * S);
    ctx.fillRect(bx, 78 * S, bw, 3 * S);

    const drawMarbleMonolith = (mx, mw) => {
      const mg = ctx.createLinearGradient(mx, 0, mx + mw, 0);
      mg.addColorStop(0, '#ffffff');
      mg.addColorStop(0.75, '#f4f2ec');
      mg.addColorStop(1, '#e5e2d9');
      ctx.fillStyle = mg;
      ctx.fillRect(mx, 0, mw, botY);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 1.6;
      for (let py = 18 * S; py < botY; py += 20 * S) {
        ctx.beginPath(); ctx.moveTo(mx, py); ctx.lineTo(mx + mw, py); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(mx + mw / 2, 0); ctx.lineTo(mx + mw / 2, botY); ctx.stroke();
      ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2.4;
      ctx.strokeRect(mx, -4, mw, botY + 4);
    };
    drawMarbleMonolith(bx, 56 * S);
    drawMarbleMonolith(bx + bw - 56 * S, 56 * S);

    const drawSoaringPier = (px, pw) => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.46)';
      ctx.fillRect(px + pw, 0, 10, botY);
      const pg = ctx.createLinearGradient(px, 0, px + pw, 0);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.65, '#f6f5f0');
      pg.addColorStop(1, '#d8d4cb');
      ctx.fillStyle = pg;
      ctx.fillRect(px, 0, pw, botY);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(px + 2, 0, 4, botY);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)'; ctx.lineWidth = 1.4;
      for (let py = 20 * S; py < botY; py += 20 * S) {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + pw, py); ctx.stroke();
      }
      ctx.fillStyle = '#64748b';
      ctx.fillRect(px - 2, botY - 10, pw + 4, 10);
    };
    [bx + 72 * S, bx + 100 * S, bx + 128 * S, bx + 156 * S].forEach(px => drawSoaringPier(px, 12 * S));
    [bx + bw - 168 * S, bx + bw - 140 * S, bx + bw - 112 * S, bx + bw - 84 * S].forEach(px => drawSoaringPier(px, 12 * S));
    drawSoaringPier(hcx - 64 * S, 18 * S);
    drawSoaringPier(hcx + 46 * S, 18 * S);

    // Central Soaring Glass Atrium
    const ag = ctx.createLinearGradient(hcx, 0, hcx, botY);
    ag.addColorStop(0, '#1e3a5f');
    ag.addColorStop(0.5, '#172554');
    ag.addColorStop(1, '#0f172a');
    ctx.fillStyle = ag;
    ctx.fillRect(hcx - 46 * S, 0, 92 * S, botY);
    const lg = ctx.createLinearGradient(hcx, botY - 56 * S, hcx, botY);
    lg.addColorStop(0, 'rgba(254, 243, 199, 0.04)');
    lg.addColorStop(1, 'rgba(254, 240, 138, 0.24)');
    ctx.fillStyle = lg;
    ctx.fillRect(hcx - 44 * S, botY - 56 * S, 88 * S, 56 * S);

    ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)'; ctx.lineWidth = 2;
    [-23 * S, 0, 23 * S].forEach(dx => { ctx.beginPath(); ctx.moveTo(hcx + dx, 0); ctx.lineTo(hcx + dx, botY); ctx.stroke(); });
    [22 * S, 46 * S, 70 * S].forEach(hy => { ctx.beginPath(); ctx.moveTo(hcx - 46 * S, hy); ctx.lineTo(hcx + 46 * S, hy); ctx.stroke(); });

    // Floating Dark-Bronze Canopy + Champagne Gold Line
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(hcx - 64 * S, botY - 38 * S, 128 * S, 12 * S);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(hcx - 66 * S, botY - 43 * S, 132 * S, 14 * S);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(hcx - 66 * S, botY - 30 * S, 132 * S, 4);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
    ctx.strokeRect(hcx - 66 * S, botY - 43 * S, 132 * S, 14 * S);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 18px "Pretendard", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SOONGSIL 100TH HALL', hcx, botY - 36 * S);

    [-32 * S, -11 * S, 11 * S, 32 * S].forEach(dx => {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.beginPath(); ctx.arc(hcx + dx, botY - 27 * S, 3.8, 0, Math.PI * 2); ctx.fill();
    });

    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2.6;
    ctx.strokeRect(hcx - 22 * S, botY - 24 * S, 21 * S, 24 * S);
    ctx.strokeRect(hcx + 1 * S, botY - 24 * S, 21 * S, 24 * S);

    for (let s = 0; s < 3; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#f4f2ec' : '#d8d4cb';
      ctx.fillRect(hcx - (86 + s * 6) * S, botY + s * 3.5 * S, (172 + s * 12) * S, 3.5 * S);
    }
    [bx + 8 * S, bx + bw - 120 * S].forEach(px => {
      ctx.fillStyle = '#e5e2d9';
      ctx.fillRect(px, botY, 112 * S, 7 * S);
      ctx.fillStyle = '#166534';
      ctx.fillRect(px + 8, botY + 3, 112 * S - 16, 4 * S);
    });

    // 8. Hillside Trees (cached statically before crisp labels)
    trees.forEach(tr => drawTree(ctx, tr.x, tr.y, tr.r));

    return { gcx, baseY, px0, pavW, roofBottomY: py0 - 16, endMid, sbx, sby, hcx, botY };
  }

  function render(engine) {
    const ctx = engine.ctx;
    const now = Date.now();
    const mapW = engine.getMapWidth() * 32;
    const mapH = engine.getMapHeight() * 32;
    const cacheScale = Math.min(2, Math.max(1, engine.renderScale || 2));
    const cacheKey = `${mapW}x${mapH}_${cacheScale}`;

    if (!_memorialStaticCache || _memorialStaticCache.key !== cacheKey) {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = Math.ceil(mapW * cacheScale);
      offCanvas.height = Math.ceil(mapH * cacheScale);
      const offCtx = offCanvas.getContext('2d');
      if (offCtx) {
        offCtx.scale(cacheScale, cacheScale);
        const anchors = drawStaticMemorialBase(offCtx, mapW, mapH);
        _memorialStaticCache = { key: cacheKey, canvas: offCanvas, anchors };
      }
    }

    let anchors = null;
    if (_memorialStaticCache && _memorialStaticCache.canvas) {
      ctx.drawImage(_memorialStaticCache.canvas, 0, 0, mapW, mapH);
      anchors = _memorialStaticCache.anchors;
    } else {
      anchors = drawStaticMemorialBase(ctx, mapW, mapH);
    }

    const { gcx, baseY, px0, pavW, roofBottomY, endMid, sbx, sby, hcx, botY } = anchors;

    // Dynamic Hanok lantern glow pulse
    const lanternPulse = 0.65 + 0.35 * Math.sin(now * 0.003);
    [px0 + 36, px0 + pavW - 36].forEach(lx => {
      const ly = roofBottomY + 11;
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 24);
      g.addColorStop(0, `rgba(254, 240, 138, ${(0.52 * lanternPulse).toFixed(2)})`);
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lx, ly, 24, 0, Math.PI * 2); ctx.fill();
    });

    // Crisp live labels (always sharp across DPR/zoom)
    engine.drawSharpLabel(gcx, baseY + 36, '🏯 하늘쉼터', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#4ade80',
      textColor: '#bbf7d0',
      fontSize: 13,
      paddingX: 11,
      height: 23
    });

    // 4B. 🧭 하늘쉼터 7층 복도 순간이동 NPC (animated bob/aura)
    const memNpc = window.WORLD_DATA && window.WORLD_DATA.playground_memorial && window.WORLD_DATA.playground_memorial.teleportNpc;
    if (memNpc) {
      const nx = memNpc.x * 32;
      const ny = memNpc.y * 32;
      const nbob = Math.sin(now / 360) * 1.8;
      const pAura = ctx.createRadialGradient(nx, ny + 14, 3, nx, ny + 14, 24);
      pAura.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
      pAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = pAura;
      ctx.beginPath(); ctx.arc(nx, ny + 14, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath(); ctx.ellipse(nx, ny + 15, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(nx - 9, ny - 1 + nbob, 18, 15);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(nx - 8, ny - 1 + nbob, 16, 3);
      ctx.fillStyle = '#fde6c8';
      ctx.fillRect(nx - 8, ny - 14 + nbob, 16, 13);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(nx - 9, ny - 17 + nbob, 18, 6);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(nx - 10, ny - 18 + nbob, 20, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(nx - 4, ny - 9 + nbob, 2.2, 2.2);
      ctx.fillRect(nx + 2, ny - 9 + nbob, 2.2, 2.2);
      engine.drawSharpLabel(nx, ny + 28, `${memNpc.name || '🧭 쉼터 안내인'}`, {
        bgColor: 'rgba(12, 74, 110, 0.94)',
        borderColor: '#38bdf8',
        textColor: '#e0f2fe',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }

    const memRoot = window.WORLD_DATA && window.WORLD_DATA.playground_memorial;
    if (memRoot && memRoot.skyTelescope) {
      engine.drawSharpLabel(memRoot.skyTelescope.x * 32, memRoot.skyTelescope.y * 32 + 28, '🔭 전경 망원경', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }

    const memDevNote8 = memRoot && memRoot.devNote8;
    if (memDevNote8 && typeof engine.drawHighResDevNote === 'function') {
      engine.drawHighResDevNote(memDevNote8.x * 32, memDevNote8.y * 32, memDevNote8.name || '📜 떨어진 개발자노트 (제8편)');
    }

    if (memRoot && memRoot.craftPotion) {
      engine.drawSharpLabel(memRoot.craftPotion.x * 32, memRoot.craftPotion.y * 32 + 30, '🧪 소비품 제작대', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#38bdf8',
        textColor: '#e0f2fe',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }

    if (memRoot && memRoot.weaponForge) {
      const fx = memRoot.weaponForge.x * 32;
      const fy = memRoot.weaponForge.y * 32;
      const t = now * 0.001;
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(fx, fy + 16, 38, 13, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.ellipse(fx, fy + 16, 30, 9, t * 0.6, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(fx - 26, fy + 4, 52, 13);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fx - 26, fy + 13, 52, 4);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(fx - 26, fy + 4, 52, 13);

      ctx.fillStyle = '#334155';
      ctx.fillRect(fx - 11, fy - 4, 22, 8);
      ctx.fillStyle = '#475569';
      ctx.fillRect(fx - 16, fy - 11, 32, 7);
      ctx.fillRect(fx + 14, fy - 11, 9, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(fx - 14, fy - 11, 28, 2);

      const bob = Math.sin(t * 3) * 3;
      const swY = fy - 28 + bob;
      const g = ctx.createRadialGradient(fx, swY, 2, fx, swY, 20);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      g.addColorStop(0.55, 'rgba(168, 85, 247, 0.25)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx, swY, 20, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(fx, swY);
      ctx.rotate(Math.sin(t * 2) * 0.08);
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-2, -14, 4, 18);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-1, -12, 2, 15);
      ctx.fillStyle = '#fbbf24'; ctx.fillRect(-6, 3, 12, 3);
      ctx.fillStyle = '#78350f'; ctx.fillRect(-1.5, 6, 3, 5);
      ctx.restore();

      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.8 + i / 6) % 1;
        const sx = fx + Math.sin(i * 2.1 + t * 2.5) * 20;
        const sy = fy + 4 - ph * 38;
        ctx.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${1 - ph})` : `rgba(192, 132, 252, ${1 - ph})`;
        ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
      }
      ctx.restore();
      engine.drawSharpLabel(fx, fy + 33, '🔥 장비 강화대', {
        bgColor: 'rgba(15, 23, 42, 0.96)',
        borderColor: '#fbbf24',
        textColor: '#fef08a',
        fontSize: 12.5,
        paddingX: 11,
        height: 22
      });
    }

    if (memRoot && memRoot.craftAccessory) {
      engine.drawSharpLabel(memRoot.craftAccessory.x * 32, memRoot.craftAccessory.y * 32 + 30, '💍 장신구 세공대', {
        bgColor: 'rgba(15, 23, 42, 0.94)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 11.5,
        paddingX: 9,
        height: 20
      });
    }

    engine.drawSharpLabel(endMid.x, endMid.y - 36, '🔒 특별관 3층 입구', {
      bgColor: 'rgba(15, 23, 42, 0.90)',
      borderColor: '#fbbf24',
      textColor: '#fde68a',
      fontSize: 11.5,
      paddingX: 9,
      height: 20
    });
    engine.drawSharpLabel(sbx + 107 * S, sby + 32 * S, '🌉 구름다리 · 특별관 9층', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#38bdf8',
      textColor: '#e0f2fe',
      fontSize: 13,
      paddingX: 11,
      height: 23
    });
    engine.drawSharpLabel(hcx, botY + 42, '🏛️ 숭실 100주년 기념관', {
      bgColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: '#d4af37',
      textColor: '#f8fafc',
      fontSize: 13.5,
      paddingX: 12,
      height: 24
    });
    engine.drawSharpLabel(362 * S, 646 * S, '⬇️ 내려가는 길', {
      bgColor: 'rgba(15, 23, 42, 0.94)',
      borderColor: '#4ade80',
      textColor: '#bbf7d0',
      fontSize: 13,
      paddingX: 12,
      height: 24
    });

    // 9. Roaming Mixed-Theme Monsters (Lv.15 ~ Lv.20)
    const memData = window.WORLD_DATA && window.WORLD_DATA.playground_memorial;
    if (memData && Array.isArray(memData.memorialMonsters)) {
      for (const mob of memData.memorialMonsters) {
        if (mob.defeated) continue;
        const isElite = mob.type === 'elite';
        const isAdv = mob.type === 'advanced';
        const floatY = Math.sin((now + mob.x * 200) / (isElite ? 160 : 210)) * (isElite ? 3.5 : 2.5);
        const px = mob.x * 32;
        const py = mob.y * 32 + floatY;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.40)';
        ctx.beginPath();
        ctx.ellipse(px + 16, mob.y * 32 + 29, isElite ? 20 : 15, isElite ? 7.5 : 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        drawMemorialMonsterSprite(ctx, mob, px, py, now);

        // HP Bar
        const hpW = isElite ? 54 : 44;
        const hpH = 6;
        const hpX = px + 16 - hpW / 2;
        const hpY = py - (isElite ? 20 : 15);
        const hpPct = Math.max(0, Math.min(1, mob.hp / mob.maxHp));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(hpX - 1, hpY - 1, hpW + 2, hpH + 2);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(hpX, hpY, hpW, hpH);
        ctx.fillStyle = hpPct > 0.5 ? '#16a34a' : (hpPct > 0.25 ? '#f59e0b' : '#ef4444');
        ctx.fillRect(hpX, hpY, hpW * hpPct, hpH);

        // Monster Nameplate (레벨 미표시)
        engine.drawSharpLabel(px + 16, mob.y * 32 + 42, `${mob.icon || '👾'} ${mob.name}`, {
          bgColor: isElite ? 'rgba(69, 10, 10, 0.94)' : (isAdv ? 'rgba(30, 27, 75, 0.92)' : 'rgba(15, 23, 42, 0.92)'),
          borderColor: isElite ? '#facc15' : (isAdv ? '#c084fc' : '#f87171'),
          textColor: isElite ? '#fef08a' : '#f8fafc',
          fontSize: 11.5,
          paddingX: 8,
          height: 19
        });
      }
    }

    // 10. 🗿 100주년 기념관 평지 광장 중간보스 [백년의 대리석 수호거상] (매시각 :30~:50, 서버 선착순 1명)
    const midBoss = window.WORLD_DATA && window.WORLD_DATA.playground_memorial && window.WORLD_DATA.playground_memorial.midBoss;
    if (midBoss) {
      renderMemorialMidBoss(engine, ctx, midBoss, now);
    }
  }

  function formatMmSs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatKstHhMm(ts) {
    const kst = new Date(ts + 9 * 3600000);
    return `${String(kst.getUTCHours()).padStart(2, '0')}:${String(kst.getUTCMinutes()).padStart(2, '0')}`;
  }

  function drawTwoLineLabel(ctx, cx, cy, line1, line2, opts) {
    ctx.save();
    ctx.font = '800 11.5px "Pretendard", "Malgun Gothic", sans-serif';
    const w1 = ctx.measureText(line1).width;
    ctx.font = '700 11px "Pretendard", "Malgun Gothic", sans-serif';
    const w2 = ctx.measureText(line2).width;
    const w = Math.max(w1, w2) + 22;
    const h = 38;
    const r = 10;

    ctx.fillStyle = opts.bgColor || 'rgba(15, 23, 42, 0.94)';
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - h / 2, w, h, r);
    ctx.fill();
    ctx.strokeStyle = opts.borderColor || '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 11.5px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillStyle = opts.titleColor || '#f8fafc';
    ctx.fillText(line1, cx, cy - 7);

    ctx.font = '700 11px "Pretendard", "Malgun Gothic", sans-serif';
    ctx.fillStyle = opts.subColor || '#7dd3fc';
    ctx.fillText(line2, cx, cy + 8.5);
    ctx.restore();
  }

  function renderMemorialMidBoss(engine, ctx, midBoss, now) {
    const app = window.MainApp;
    const adjNow = now + ((app && Number(app._memorialClockOffset)) || 0);
    const state = (app && typeof app.getMemorialMidBossClientState === 'function')
      ? app.getMemorialMidBossClientState(now)
      : { active: false, status: 'waiting', endsAt: 0, nextSpawnAt: adjNow + 600000 };

    const bx = midBoss.x * 32;
    const by = midBoss.y * 32;
    const pulse = (Math.sin(now * 0.0055) + 1) / 2;

    ctx.save();
    if (state.active) {
      // 1. 황금 봉인 마법진 & 회전 룬 오라
      const auraGrad = ctx.createRadialGradient(bx, by + 28, 6, bx, by + 28, 56);
      auraGrad.addColorStop(0, `rgba(245, 158, 11, ${0.24 + pulse * 0.14})`);
      auraGrad.addColorStop(0.65, 'rgba(245, 158, 11, 0.07)');
      auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(bx, by + 28, 56, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.5 + pulse * 0.35;
      ctx.beginPath();
      ctx.ellipse(bx, by + 28, 48 + pulse * 3, 20 + pulse * 1.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 회전하는 내부 룬 점선 원
      ctx.save();
      ctx.translate(bx, by + 28);
      ctx.scale(1, 0.42);
      ctx.rotate(now * 0.0007);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 공전하는 황금 룬 다이아 4개
      for (let i = 0; i < 4; i++) {
        const ang = now * 0.0011 + (i * Math.PI) / 2;
        const rx = bx + Math.cos(ang) * 44;
        const ry = by + 28 + Math.sin(ang) * 18;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(rx, ry - 3.5);
        ctx.lineTo(rx + 3, ry);
        ctx.lineTo(rx, ry + 3.5);
        ctx.lineTo(rx - 3, ry);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 바닥 그림자
      ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
      ctx.beginPath();
      ctx.ellipse(bx, by + 28, 32, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. 업그레이드된 [백년의 대리석 수호거상] 본체
      const cy = by + Math.sin(now * 0.0038) * 3.2;
      const sway = Math.sin(now * 0.004) * 2.2;

      // 후면 진홍 왕실 망토
      const capeGrad = ctx.createLinearGradient(bx, cy - 20, bx, cy + 28);
      capeGrad.addColorStop(0, '#7f1d1d');
      capeGrad.addColorStop(1, '#450a0a');
      ctx.fillStyle = capeGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 21, cy - 18);
      ctx.lineTo(bx + 21, cy - 18);
      ctx.lineTo(bx + 28 + sway, cy + 25);
      ctx.lineTo(bx + sway * 0.5, cy + 21);
      ctx.lineTo(bx - 28 + sway, cy + 25);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 대리석 각반(다리) & 무릎/발목 황금 밴드
      const legGrad = ctx.createLinearGradient(bx, cy + 8, bx, cy + 28);
      legGrad.addColorStop(0, '#cbd5e1');
      legGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = legGrad;
      ctx.beginPath();
      ctx.roundRect(bx - 16, cy + 9, 12, 18, 4);
      ctx.roundRect(bx + 4, cy + 9, 12, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bx - 16, cy + 15, 12, 3);
      ctx.fillRect(bx + 4, cy + 15, 12, 3);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(bx - 15, cy + 23, 10, 2.5);
      ctx.fillRect(bx + 5, cy + 23, 10, 2.5);

      // 조각된 V자형 대리석 흉갑 (Torso)
      const torsoGrad = ctx.createLinearGradient(bx, cy - 24, bx, cy + 14);
      torsoGrad.addColorStop(0, '#f8fafc');
      torsoGrad.addColorStop(0.55, '#cbd5e1');
      torsoGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = torsoGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 24, cy - 20);
      ctx.lineTo(bx - 15, cy - 25);
      ctx.lineTo(bx + 15, cy - 25);
      ctx.lineTo(bx + 24, cy - 20);
      ctx.lineTo(bx + 19, cy + 11);
      ctx.lineTo(bx + 9, cy + 15);
      ctx.lineTo(bx - 9, cy + 15);
      ctx.lineTo(bx - 19, cy + 11);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // 미세한 대리석 결/균열 문양
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.48)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx - 16, cy - 16);
      ctx.lineTo(bx - 11, cy - 9);
      ctx.lineTo(bx - 14, cy - 2);
      ctx.moveTo(bx + 15, cy - 15);
      ctx.lineTo(bx + 11, cy - 7);
      ctx.lineTo(bx + 14, cy + 1);
      ctx.stroke();

      // 흉갑 황금 장식선 & 허리띠 버클
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - 18, cy - 17);
      ctx.lineTo(bx, cy - 21);
      ctx.lineTo(bx + 18, cy - 17);
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx - 18, cy + 8, 36, 5);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(bx - 5.5, cy + 6.5, 11, 8, 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 가슴 중앙 백년 태양 황금 코어
      const coreGlow = ctx.createRadialGradient(bx, cy - 5, 2, bx, cy - 5, 15 + pulse * 2.5);
      coreGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
      coreGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.55)');
      coreGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(bx, cy - 5, 15 + pulse * 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(bx, cy - 5, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx, cy - 5, 7.6 + pulse * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(bx, cy - 5, 3.8, 0, Math.PI * 2);
      ctx.fill();

      // 2단 대리석 어깨 장갑(폴드론) & 황금 리벳
      const drawPauldron = (sx, flip) => {
        ctx.save();
        ctx.translate(sx, cy - 16);
        ctx.scale(flip, 1);
        const pg = ctx.createLinearGradient(0, -8, 0, 14);
        pg.addColorStop(0, '#f8fafc');
        pg.addColorStop(1, '#94a3b8');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(-4, -8);
        ctx.lineTo(12, -5);
        ctx.lineTo(15, 7);
        ctx.lineTo(8, 13);
        ctx.lineTo(-4, 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.7;
        ctx.stroke();
        // 어깨 2단 층선 & 황금 스터드
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-2, 2);
        ctx.lineTo(13, 3);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(5, -2.5, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawPauldron(bx - 21, -1);
      drawPauldron(bx + 21, 1);

      // 왼손: 백년 대리석 타워 방패
      ctx.save();
      ctx.translate(bx - 30, cy + 3);
      const shieldGrad = ctx.createLinearGradient(0, -15, 0, 17);
      shieldGrad.addColorStop(0, '#f8fafc');
      shieldGrad.addColorStop(0.55, '#cbd5e1');
      shieldGrad.addColorStop(1, '#64748b');
      ctx.fillStyle = shieldGrad;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(11, -11);
      ctx.lineTo(10, 6);
      ctx.lineTo(0, 17);
      ctx.lineTo(-10, 6);
      ctx.lineTo(-11, -11);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();
      // 방패 중앙 황금 다이아 문장
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 8);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();

      // 오른손: 장식 황금 할버드 (장창 + 초승달 도끼날 + 진홍 술)
      ctx.save();
      // 자루
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(bx + 31, cy + 25);
      ctx.lineTo(bx + 36, cy - 49);
      ctx.stroke();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 31, cy + 25);
      ctx.lineTo(bx + 36, cy - 49);
      ctx.stroke();
      // 진홍 술
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(bx + 34.5, cy - 31);
      ctx.lineTo(bx + 27 + sway * 0.7, cy - 21);
      ctx.lineTo(bx + 33 + sway * 0.4, cy - 20);
      ctx.closePath();
      ctx.fill();
      // 초승달 도끼날
      const bladeGrad = ctx.createLinearGradient(bx + 35, cy - 46, bx + 49, cy - 30);
      bladeGrad.addColorStop(0, '#fef9c3');
      bladeGrad.addColorStop(0.55, '#fbbf24');
      bladeGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(bx + 36, cy - 44);
      ctx.quadraticCurveTo(bx + 51, cy - 39, bx + 46, cy - 26);
      ctx.quadraticCurveTo(bx + 40, cy - 32, bx + 35, cy - 32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1;
      ctx.stroke();
      // 창끝 (스피어 팁)
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(bx + 36.5, cy - 58);
      ctx.lineTo(bx + 41.5, cy - 43);
      ctx.lineTo(bx + 31.5, cy - 43);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // 머리 뒤 황금 후광 아크
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.35 + pulse * 0.28})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, cy - 37, 21, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // 조각된 수호자 투구 & 대리석 안면
      const headGrad = ctx.createLinearGradient(bx, cy - 48, bx, cy - 24);
      headGrad.addColorStop(0, '#f8fafc');
      headGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 13, cy - 45);
      ctx.lineTo(bx + 13, cy - 45);
      ctx.lineTo(bx + 14, cy - 31);
      ctx.lineTo(bx + 8, cy - 25);
      ctx.lineTo(bx - 8, cy - 25);
      ctx.lineTo(bx - 14, cy - 31);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 어두운 바이저 슬릿 & 붉은 안광
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(bx - 10.5, cy - 38.5, 21, 7.5, 2.5);
      ctx.fill();
      ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.beginPath();
      ctx.arc(bx - 5.5, cy - 34.8, 4.2, 0, Math.PI * 2);
      ctx.arc(bx + 5.5, cy - 34.8, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx - 8, cy - 36.3, 5, 3);
      ctx.fillRect(bx + 3, cy - 36.3, 5, 3);
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(bx - 6.5, cy - 35.8, 2, 1.5);
      ctx.fillRect(bx + 4.5, cy - 35.8, 2, 1.5);

      // 턱받이 황금 테두리
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx - 7, cy - 26);
      ctx.lineTo(bx + 7, cy - 26);
      ctx.stroke();

      // 3지창 황금 신전 왕관 + 중앙 보석
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(bx - 15, cy - 44);
      ctx.lineTo(bx - 13, cy - 52);
      ctx.lineTo(bx - 6, cy - 47);
      ctx.lineTo(bx, cy - 56);
      ctx.lineTo(bx + 6, cy - 47);
      ctx.lineTo(bx + 13, cy - 52);
      ctx.lineTo(bx + 15, cy - 44);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bx, cy - 47.5, 2.2, 0, Math.PI * 2);
      ctx.fill();

      // 상승하는 황금빛 입자 5개
      for (let i = 0; i < 5; i++) {
        const lift = ((now * 0.028 + i * 14) % 58);
        const px = bx + Math.sin(i * 2.1 + now * 0.0018) * 32;
        const py = by + 22 - lift;
        const a = Math.sin((lift / 58) * Math.PI) * 0.85;
        ctx.fillStyle = `rgba(254, 240, 138, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. 상단 베벨 HP 바
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.beginPath();
      ctx.roundRect(bx - 44, cy - 70, 88, 10, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      const hpGrad = ctx.createLinearGradient(bx - 42, 0, bx + 42, 0);
      hpGrad.addColorStop(0, '#dc2626');
      hpGrad.addColorStop(0.7, '#ef4444');
      hpGrad.addColorStop(1, '#f97316');
      ctx.fillStyle = hpGrad;
      ctx.beginPath();
      ctx.roundRect(bx - 42, cy - 68, 84, 6, 3);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(bx - 41, cy - 67.5, 82, 1.8);

      // 4. 깔끔한 단일 이름표 (남은 시간 통합)
      const remTxt = state.endsAt > adjNow ? ` · ${formatMmSs(state.endsAt - adjNow)}` : '';
      engine.drawSharpLabel(bx, by + 50, `🗿 백년의 대리석 수호거상${remTxt}`, {
        bgColor: 'rgba(15, 23, 42, 0.95)',
        borderColor: '#f59e0b',
        textColor: '#fef08a',
        fontSize: 12,
        paddingX: 10,
        height: 22
      });
    } else if (state.status === 'defeated') {
      // 정화된 에메랄드 마법진 + 2단 대리석 제단
      const emGlow = ctx.createRadialGradient(bx, by + 16, 4, bx, by + 16, 48);
      emGlow.addColorStop(0, `rgba(52, 211, 153, ${0.26 + pulse * 0.14})`);
      emGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = emGlow;
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 48, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 42, 17, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 2단 대리석 기단
      ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
      ctx.beginPath();
      ctx.ellipse(bx, by + 17, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(bx - 22, by + 4, 44, 14, 5);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.roundRect(bx - 16, by - 4, 32, 12, 4);
      ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 정화된 에메랄드 코어 & 떠오르는 황금 성좌
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(bx, by + 2, 4.2 + pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d1fae5';
      ctx.beginPath();
      ctx.arc(bx, by + 2, 2, 0, Math.PI * 2);
      ctx.fill();

      const starY = by - 14 + Math.sin(now * 0.0045) * 2.5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(bx, starY - 6);
      ctx.lineTo(bx + 2.2, starY - 2.2);
      ctx.lineTo(bx + 6, starY);
      ctx.lineTo(bx + 2.2, starY + 2.2);
      ctx.lineTo(bx, starY + 6);
      ctx.lineTo(bx - 2.2, starY + 2.2);
      ctx.lineTo(bx - 6, starY);
      ctx.lineTo(bx - 2.2, starY - 2.2);
      ctx.closePath();
      ctx.fill();

      // 상승 에메랄드-골드 빛 입자 4개
      for (let i = 0; i < 4; i++) {
        const lift = ((now * 0.022 + i * 11) % 38);
        const px = bx + Math.sin(i * 1.9 + now * 0.0016) * 22;
        const py = by + 12 - lift;
        const a = Math.sin((lift / 38) * Math.PI) * 0.8;
        ctx.fillStyle = i % 2 === 0 ? `rgba(110, 231, 183, ${a.toFixed(2)})` : `rgba(253, 224, 71, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // B안: 상단 황금 정복자 명패 (이번 시간 선착순 정복자 이름 각인)
      if (state.defeatedBy && state.defeatedBy.name) {
        const floatY = by - 36 + Math.sin(now * 0.004) * 2.2;
        engine.drawSharpLabel(bx, floatY, `🏆 정복자 · ${state.defeatedBy.name}`, {
          bgColor: 'rgba(120, 53, 15, 0.94)',
          borderColor: '#fbbf24',
          textColor: '#fef08a',
          fontSize: 11.5,
          paddingX: 10,
          height: 22
        });
      }

      const waitDefMs = Math.max(0, (state.nextSpawnAt || adjNow) - adjNow);
      drawTwoLineLabel(
        ctx,
        bx,
        by + 44,
        '🗿 백년의 대리석 수호거상',
        `✅ 토벌 완료 · 다음 출현까지 ${formatMmSs(waitDefMs)}`,
        {
          bgColor: 'rgba(6, 78, 59, 0.94)',
          borderColor: '#34d399',
          titleColor: '#ecfdf5',
          subColor: '#6ee7b7'
        }
      );
    } else {
      // 대기 중: 푸른 봉인 마법진 + 2단 대리석 제단 & 봉인 오벨리스크 석비
      const blueGlow = ctx.createRadialGradient(bx, by + 16, 4, bx, by + 16, 48);
      blueGlow.addColorStop(0, `rgba(56, 189, 248, ${0.2 + pulse * 0.14})`);
      blueGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = blueGlow;
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 48, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(56, 189, 248, ${0.42 + pulse * 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 43, 17.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.ellipse(bx, by + 16, 33, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 공전하는 푸른 룬 다이아 4개
      for (let i = 0; i < 4; i++) {
        const ang = now * 0.0009 + (i * Math.PI) / 2;
        const rx = bx + Math.cos(ang) * 39;
        const ry = by + 16 + Math.sin(ang) * 15.5;
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(rx, ry - 2.8);
        ctx.lineTo(rx + 2.5, ry);
        ctx.lineTo(rx, ry + 2.8);
        ctx.lineTo(rx - 2.5, ry);
        ctx.closePath();
        ctx.fill();
      }

      // 2단 대리석 제단 기단
      ctx.fillStyle = 'rgba(2, 6, 23, 0.54)';
      ctx.beginPath();
      ctx.ellipse(bx, by + 17, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(bx - 22, by + 4, 44, 14, 5);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 중앙 봉인 대리석 비석(오벨리스크)
      const pillarGrad = ctx.createLinearGradient(bx, by - 22, bx, by + 10);
      pillarGrad.addColorStop(0, '#e2e8f0');
      pillarGrad.addColorStop(0.5, '#94a3b8');
      pillarGrad.addColorStop(1, '#475569');
      ctx.fillStyle = pillarGrad;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - 16);
      ctx.lineTo(bx, by - 23);
      ctx.lineTo(bx + 11, by - 16);
      ctx.lineTo(bx + 14, by + 9);
      ctx.lineTo(bx - 14, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // 석비 미세 균열
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by - 11);
      ctx.lineTo(bx - 4, by - 6);
      ctx.moveTo(bx + 7, by - 3);
      ctx.lineTo(bx + 4, by + 3);
      ctx.stroke();

      // 중앙 맥동하는 시안 봉인 룬 & 상단 휴면 황금 문양
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, by - 12);
      ctx.lineTo(bx + 4.5, by - 5);
      ctx.lineTo(bx, by + 3);
      ctx.lineTo(bx - 4.5, by - 5);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = `rgba(186, 230, 253, ${0.55 + pulse * 0.45})`;
      ctx.beginPath();
      ctx.arc(bx, by - 5, 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(bx, by - 18.5, 2.3, 0, Math.PI * 2);
      ctx.fill();

      const waitMs = Math.max(0, (state.nextSpawnAt || adjNow) - adjNow);
      drawTwoLineLabel(
        ctx,
        bx,
        by + 44,
        '🗿 백년의 대리석 수호거상',
        `⏳ 다음 출현까지 ${formatMmSs(waitMs)}`,
        {
          bgColor: 'rgba(15, 23, 42, 0.94)',
          borderColor: '#38bdf8',
          titleColor: '#f8fafc',
          subColor: '#7dd3fc'
        }
      );
    }
    ctx.restore();
  }

  // Screen-space subtle terrain speed indicator pill (shows ONLY while on the -40% steep uphill road!)
  function renderTerrainOverlay(engine) {
    if (!engine || !engine.player || engine.player.room !== 'playground_memorial') return;
    if (engine.player.isTeacher && engine.player.noclip) return;
    const onHill = isOnHillSlope(engine.player.x, engine.player.y);
    const ctx = engine.ctx;
    ctx.save();
    const label = onHill ? '⛰️ 급경사 언덕길 · 이동속도 -40%' : '🏛️ 100주년 기념관 평지 광장';
    ctx.font = '800 12px "Pretendard", "Malgun Gothic", sans-serif';
    const w = ctx.measureText(label).width + 26;
    const h = 26;
    const hasAftereffect = !engine.player.isTeacher && !!(engine.player.aftereffectUntil && Date.now() < engine.player.aftereffectUntil);
    const x = Math.round((engine.width - w) / 2);
    const y = hasAftereffect ? 82 : 54;
    ctx.fillStyle = onHill ? 'rgba(124, 45, 18, 0.88)' : 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 13);
    ctx.fill();
    ctx.strokeStyle = onHill ? '#fb923c' : '#4ade80';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = onHill ? '#ffedd5' : '#bbf7d0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
    ctx.restore();
  }

  window.MemorialHillRenderer = {
    SCALE: S,
    PLAZA,
    ROAD_HALF_W,
    roadPoints,
    getRoadPointTile(idx) {
      const p = roadPoints[Math.max(0, Math.min(roadPoints.length - 1, idx))];
      return { x: Math.round((p.x / 32) * 10) / 10, y: Math.round((p.y / 32) * 10) / 10 };
    },
    isCollisionBlocked,
    isOnHillSlope,
    updateMonsters,
    render,
    renderTerrainOverlay
  };
})();
