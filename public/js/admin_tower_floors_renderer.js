// =========================================================================
// 행정동 7층(룬 용광로) · 6층(서리 회랑) · 5층(뒤틀린 온실) · 4층(좀비 구역)
// 통합 전용 렌더러 + 충돌 + 실시간 필드 기믹 엔진
// =========================================================================
(() => {
  const TILE = 32;
  const COLS = 44;
  const ROWS = 22;
  const W = COLS * TILE; // 1408
  const H = ROWS * TILE; // 704

  const FLOOR_THEMES = {
    7: {
      room: 'room_admin_7f',
      accent: '#f97316',
      bgOuter: '#140b09',
      wallTop: '#241512',
      wallFace: '#38201b',
      wallTrim: '#c2410c',
      floorA: '#221a19',
      floorB: '#281e1d',
      carpet: '#7c2d12',
      carpetTrim: '#fb923c',
      safeTint: 'rgba(251, 146, 60, 0.14)',
      safeBorder: 'rgba(251, 146, 60, 0.55)',
      particleColor: '#fb923c',
      particleAlt: '#fde047',
      bossCore: '#431407'
    },
    6: {
      room: 'room_admin_6f',
      accent: '#38bdf8',
      bgOuter: '#06111c',
      wallTop: '#0e2438',
      wallFace: '#16354f',
      wallTrim: '#7dd3fc',
      floorA: '#132a3e',
      floorB: '#18344c',
      carpet: '#0c4a6e',
      carpetTrim: '#bae6fd',
      safeTint: 'rgba(125, 211, 252, 0.14)',
      safeBorder: 'rgba(125, 211, 252, 0.6)',
      particleColor: '#e0f2fe',
      particleAlt: '#7dd3fc',
      bossCore: '#082f49'
    },
    5: {
      room: 'room_admin_5f',
      accent: '#10b981',
      bgOuter: '#06130e',
      wallTop: '#0f291e',
      wallFace: '#173b2c',
      wallTrim: '#34d399',
      floorA: '#13241c',
      floorB: '#182d23',
      carpet: '#065f46',
      carpetTrim: '#6ee7b7',
      safeTint: 'rgba(52, 211, 153, 0.14)',
      safeBorder: 'rgba(52, 211, 153, 0.58)',
      particleColor: '#6ee7b7',
      particleAlt: '#fde68a',
      bossCore: '#14532d'
    },
    4: {
      room: 'room_admin_4f',
      accent: '#84cc16',
      bgOuter: '#0b0e0c',
      wallTop: '#1b201d',
      wallFace: '#272e2a',
      wallTrim: '#eab308',
      floorA: '#1d2220',
      floorB: '#232927',
      carpet: '#3f3f46',
      carpetTrim: '#eab308',
      safeTint: 'rgba(132, 204, 22, 0.14)',
      safeBorder: 'rgba(234, 179, 8, 0.72)',
      particleColor: '#a3e635',
      particleAlt: '#ef4444',
      bossCore: '#1a2e05'
    }
  };

  const ROOMS = ['room_admin_7f', 'room_admin_6f', 'room_admin_5f', 'room_admin_4f'];
  const LAVA_PADS = [
    [17.2, 10.5],
    [25.2, 10.5],
    [22.0, 6.8],
    [22.0, 14.2]
  ];
  const BONFIRES_6F = [
    [26.5, 14.5],
    [14.8, 13.8]
  ];

  const ambientParticles = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 97) % (W - 120)) + 60,
    y: ((i * 151) % (H - 120)) + 60,
    s: 1.7 + (i % 4) * 0.85,
    spd: 0.38 + (i % 5) * 0.22,
    phase: i * 0.7
  }));

  let lastUpdateAt = Date.now();
  let lastLavaBurnAt = 0;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function isTowerFloorRoom(room) {
    return ROOMS.includes(room);
  }

  function getFloorNum(room) {
    if (room === 'room_admin_7f') return 7;
    if (room === 'room_admin_6f') return 6;
    if (room === 'room_admin_5f') return 5;
    if (room === 'room_admin_4f') return 4;
    return 0;
  }

  function isTeacherUser() {
    const app = window.MainApp;
    return !!(app && app.playerData && (app.playerData.isTeacher || app.playerData.studentId === '교사'));
  }

  function isBossGateOpen(floor) {
    if (isTeacherUser()) return true;
    const app = window.MainApp;
    if (app && typeof app.isAdminFloorGateOpen === 'function') {
      return !!app.isAdminFloorGateOpen(floor);
    }
    return false;
  }

  function getLavaPadStates(now) {
    const t = now * 0.001;
    return LAVA_PADS.map(([tx, ty], i) => {
      const cyc = (t + i * 0.85) % 3.5;
      let phase = 'idle';
      if (cyc < 1.3) phase = 'warning';
      else if (cyc < 2.0) phase = 'erupting';
      return { tx, ty, x: tx * TILE, y: ty * TILE, phase, cyc };
    });
  }

  function traceMoonlightBeam(mirrorsInput) {
    const mArr = Array.isArray(mirrorsInput) && mirrorsInput.length === 3
      ? mirrorsInput
      : (window.MainApp && typeof window.MainApp.getAdmin5fMirrors === 'function'
        ? window.MainApp.getAdmin5fMirrors()
        : ['\\', '/', '/']);
    const start = { x: 28.0, y: 4.5 };
    let dir = { dx: -1, dy: 0 };
    const mirrors = [
      { id: 'mirror1', x: 22.0, y: 4.5, type: mArr[0] || '\\' },
      { id: 'mirror2', x: 22.0, y: 17.5, type: mArr[1] || '/' },
      { id: 'mirror3', x: 14.5, y: 17.5, type: mArr[2] || '/' }
    ];
    const goal = { x: 14.5, y: 10.5 };
    const points = [{ x: start.x, y: start.y }];
    let cur = { x: start.x, y: start.y };
    let hitGoal = false;

    for (let step = 0; step < 6; step++) {
      let bestDist = Infinity;
      let hit = null;

      for (const m of mirrors) {
        const vx = m.x - cur.x;
        const vy = m.y - cur.y;
        const dot = vx * dir.dx + vy * dir.dy;
        const cross = Math.abs(vx * dir.dy - vy * dir.dx);
        if (dot > 0.1 && cross < 0.1 && dot < bestDist) {
          bestDist = dot;
          hit = { kind: 'mirror', obj: m };
        }
      }
      {
        const vx = goal.x - cur.x;
        const vy = goal.y - cur.y;
        const dot = vx * dir.dx + vy * dir.dy;
        const cross = Math.abs(vx * dir.dy - vy * dir.dx);
        if (dot > 0.1 && cross < 0.1 && dot < bestDist) {
          bestDist = dot;
          hit = { kind: 'goal', obj: goal };
        }
      }

      if (!hit) {
        const nx = dir.dx > 0 ? 42.5 : dir.dx < 0 ? 1.5 : cur.x;
        const ny = dir.dy > 0 ? 20.5 : dir.dy < 0 ? 2.5 : cur.y;
        points.push({ x: nx, y: ny });
        break;
      }

      points.push({ x: hit.obj.x, y: hit.obj.y });
      if (hit.kind === 'goal') {
        hitGoal = true;
        break;
      }
      cur = { x: hit.obj.x, y: hit.obj.y };
      if (hit.obj.type === '/') {
        dir = { dx: -dir.dy, dy: -dir.dx };
      } else {
        dir = { dx: dir.dy, dy: dir.dx };
      }
    }
    return { points, hitGoal };
  }

  function isCollisionBlocked(room, x, y) {
    const floor = getFloorNum(room);
    if (!floor) return false;
    const tx = x / TILE;
    const ty = y / TILE;

    // Outer arena walls
    if (tx < 1.5 || tx > 42.5 || ty < 2.5 || ty > 19.5) return true;

    // North & South hazard channels
    if (tx >= 12.2 && tx <= 29.7) {
      if (floor === 5) {
        if (ty < 3.85 || ty > 18.35) return true;
      } else {
        if (ty < 5.0 || ty > 17.0) return true;
      }
    }

    // Sealed boss barrier wall (teachers bypass)
    if (!isBossGateOpen(floor)) {
      if (floor === 5) {
        if (tx < 14.25 && tx > 13.35) return true;
      } else {
        if (tx < 12.05 && tx > 11.15) return true;
      }
    }

    return false;
  }

  function getSpeedMultiplier(engine) {
    if (!engine || !engine.player || engine.player.room !== 'room_admin_6f') return 1;
    if (isTeacherUser()) return 1;
    const chill = Math.max(0, Math.min(100, Number(engine._tower6fChill) || 0));
    return 1 - 0.25 * (chill / 100);
  }

  function updateFloor(engine, now) {
    const dt = Math.max(0, Math.min(0.25, (now - lastUpdateAt) / 1000));
    lastUpdateAt = now;
    if (!engine || !engine.player) return;

    const room = engine.player.room;
    const floor = getFloorNum(room);
    if (!floor) {
      engine._tower6fChill = 0;
      return;
    }
    if (floor !== 6) {
      engine._tower6fChill = 0;
    }

    const app = window.MainApp;
    const roomData = window.WORLD_DATA && window.WORLD_DATA[room];
    const sirenEndAt = (floor === 4 && app && Number(app._admin4fSirenEndAt)) || 0;
    const sirenActive = floor === 4 && sirenEndAt > now;

    // 4F Siren finish trigger
    if (floor === 4 && app && app._admin4fSirenEndAt > 0 && now >= app._admin4fSirenEndAt) {
      if (typeof app.completeAdmin4fSiren === 'function') {
        app.completeAdmin4fSiren();
      }
    }

    // Monster respawn & patrol
    if (roomData && Array.isArray(roomData.monsters)) {
      for (const mob of roomData.monsters) {
        if (mob.defeated) {
          if (mob.respawnAt && now >= mob.respawnAt) {
            mob.defeated = false;
            mob.hp = mob.maxHp;
            mob.inBattle = false;
            mob.respawnAt = 0;
          }
          continue;
        }
        if (mob.inBattle) continue;

        if (sirenActive && !mob.isTowerBoss) {
          const txGoal = Math.max(13.2, Math.min(28.5, engine.player.x / TILE));
          const tyGoal = Math.max(5.6, Math.min(16.4, engine.player.y / TILE));
          const dx = txGoal - mob.x;
          const dy = tyGoal - mob.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.6) {
            const rushSpd = 2.6 * dt;
            mob.x += (dx / dist) * Math.min(rushSpd, dist);
            mob.y += (dy / dist) * Math.min(rushSpd, dist);
          }
        } else {
          const t = now * 0.001;
          mob.x = mob.baseX + Math.sin(t * (mob.spd || 0.85) + (mob.ph || 0)) * (mob.rx || 0);
          mob.y = mob.baseY + Math.cos(t * (mob.spd || 0.85) * 0.8 + (mob.ph || 0)) * (mob.ry || 0);
        }
      }
    }

    // 7F Lava Eruption Burn (outside battle, non-teacher, min 1 HP)
    if (floor === 7 && app && app.playerData && !isTeacherUser() && !app.playerData.isFallen && app.playerData.hp > 1) {
      const battleOpen = app.modalFieldBattle && !app.modalFieldBattle.classList.contains('hidden');
      if (!battleOpen && (now - lastLavaBurnAt) >= 1500) {
        const pads = getLavaPadStates(now);
        const hitPad = pads.find(p => p.phase === 'erupting' && Math.hypot(p.x - engine.player.x, p.y - engine.player.y) <= 26);
        if (hitPad) {
          lastLavaBurnAt = now;
          const dmg = Math.max(5, Math.round((app.playerData.maxHp || 100) * 0.06));
          app.playerData.hp = Math.max(1, app.playerData.hp - dmg);
          if (typeof app.updateHpBar === 'function') app.updateHpBar();
          if (typeof engine.addFloatingText === 'function') {
            engine.addFloatingText(`🔥 용암 화상 -${dmg}`, engine.player.x, engine.player.y - 26, '#fb923c', 15);
          }
        }
      }
    }

    // 6F Frost Chill accumulation & Bonfire thaw
    if (floor === 6 && app && app.playerData && !isTeacherUser() && !app.playerData.isFallen) {
      const battleOpen = app.modalFieldBattle && !app.modalFieldBattle.classList.contains('hidden');
      if (!battleOpen) {
        const prev = Math.max(0, Number(engine._tower6fChill) || 0);
        const tx = engine.player.x / TILE;
        const nearFire = BONFIRES_6F.some(([fx, fy]) => Math.hypot(fx * TILE - engine.player.x, fy * TILE - engine.player.y) <= 95);
        if (nearFire || tx >= 30.4) {
          const next = Math.max(0, prev - 60 * dt);
          engine._tower6fChill = next;
          if (prev > 25 && next <= 0 && typeof engine.addFloatingText === 'function') {
            engine.addFloatingText('🔥 해동 완료!', engine.player.x, engine.player.y - 26, '#fde047', 14);
          }
        } else {
          engine._tower6fChill = Math.min(100, prev + 7 * dt);
        }
      }
    }
  }

  function drawHazardStripe(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#18181b';
    for (let sx = x - h; sx < x + w + h; sx += 16) {
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx + 8, y);
      ctx.lineTo(sx + 8 - h, y + h);
      ctx.lineTo(sx - h, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function queueLabel(engine, text, x, y, color = '#f8fafc', bg = 'rgba(10,14,24,0.9)', border = 'rgba(255,255,255,0.3)') {
    if (typeof engine.drawSharpLabel === 'function') {
      engine.drawSharpLabel(x, y, text, {
        textColor: color,
        bgColor: bg,
        borderColor: border,
        fontSize: 12,
        paddingX: 9,
        height: 21
      });
    }
  }

  function drawMoonlightBeam(ctx, t) {
    const res = traceMoonlightBeam();
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = res.hitGoal ? 'rgba(254, 240, 138, 0.52)' : 'rgba(103, 232, 249, 0.42)';
    ctx.lineWidth = 14 + Math.sin(t * 8) * 3;
    ctx.beginPath();
    res.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * TILE, pt.y * TILE);
      else ctx.lineTo(pt.x * TILE, pt.y * TILE);
    });
    ctx.stroke();
    ctx.strokeStyle = res.hitGoal ? '#fef08a' : '#e0f2fe';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawEnvironment(ctx, floor, cfg, t, now) {
    ctx.fillStyle = cfg.bgOuter;
    ctx.fillRect(0, 0, W, H);

    // Walls
    ctx.fillStyle = cfg.wallTop;
    ctx.fillRect(0, 0, W, TILE * 2);
    ctx.fillRect(0, H - TILE * 1.5, W, TILE * 1.5);
    ctx.fillRect(0, 0, TILE * 1.5, H);
    ctx.fillRect(W - TILE * 1.5, 0, TILE * 1.5, H);
    ctx.fillStyle = cfg.wallFace;
    ctx.fillRect(TILE * 1.5, TILE * 1.6, W - TILE * 3, TILE * 0.9);
    ctx.fillStyle = cfg.wallTrim;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(TILE * 1.5, TILE * 2.45, W - TILE * 3, 2);
    ctx.fillRect(TILE * 1.5, H - TILE * 1.55, W - TILE * 3, 2);
    ctx.globalAlpha = 1;

    // Floor tiles
    for (let r = 2; r < ROWS - 1; r++) {
      for (let c = 1; c < COLS - 1; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? cfg.floorA : cfg.floorB;
        ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let c = 2; c < COLS - 1; c++) {
      ctx.beginPath(); ctx.moveTo(c * TILE, TILE * 2.5); ctx.lineTo(c * TILE, H - TILE * 1.5); ctx.stroke();
    }
    for (let r = 3; r < ROWS - 1; r++) {
      ctx.beginPath(); ctx.moveTo(TILE * 1.5, r * TILE); ctx.lineTo(W - TILE * 1.5, r * TILE); ctx.stroke();
    }

    // Theme channels & special floor details
    if (floor === 7) {
      const drawLava = (yTop, h) => {
        const g = ctx.createLinearGradient(0, yTop, 0, yTop + h);
        g.addColorStop(0, '#7c2d12'); g.addColorStop(0.5, '#ea580c'); g.addColorStop(1, '#9a3412');
        ctx.fillStyle = g;
        ctx.fillRect(12.2 * TILE, yTop, 17.5 * TILE, h);
        ctx.fillStyle = '#fde047';
        for (let i = 0; i < 8; i++) {
          const rx = 12.6 * TILE + ((i * 78 + t * 18) % (16.5 * TILE));
          const ry = yTop + 14 + Math.sin(t * 2 + i) * 10 + (i % 2) * (h * 0.35);
          ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3 + i);
          ctx.beginPath(); ctx.ellipse(rx, ry, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4;
        ctx.strokeRect(12.2 * TILE, yTop, 17.5 * TILE, h);
      };
      drawLava(TILE * 2.6, TILE * 2.4);
      drawLava(TILE * 17.0, TILE * 2.5);

      const pads = getLavaPadStates(now);
      for (const p of pads) {
        if (p.phase === 'warning') {
          ctx.fillStyle = `rgba(249, 115, 22, ${0.14 + 0.14 * Math.sin(t * 10)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
          ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else if (p.phase === 'erupting') {
          ctx.fillStyle = 'rgba(234, 88, 12, 0.72)';
          ctx.beginPath(); ctx.arc(p.x, p.y, 27, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(249, 115, 22, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, Math.PI * 2); ctx.stroke();
        }
      }
    } else if (floor === 6) {
      const drawIce = (yTop, h) => {
        const g = ctx.createLinearGradient(0, yTop, 0, yTop + h);
        g.addColorStop(0, '#082f49'); g.addColorStop(0.5, '#0284c7'); g.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = g;
        ctx.fillRect(12.2 * TILE, yTop, 17.5 * TILE, h);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.2)';
        for (let i = 0; i < 6; i++) {
          const sx = 12.6 * TILE + i * 94 + Math.sin(t + i) * 6;
          ctx.beginPath(); ctx.moveTo(sx, yTop); ctx.lineTo(sx + 24, yTop); ctx.lineTo(sx - 10, yTop + h); ctx.lineTo(sx - 34, yTop + h); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
        ctx.strokeRect(12.2 * TILE, yTop, 17.5 * TILE, h);
      };
      drawIce(TILE * 2.6, TILE * 2.4);
      drawIce(TILE * 17.0, TILE * 2.5);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.11)';
      rr(ctx, 13.5 * TILE, 8.2 * TILE, 14.5 * TILE, 5.2 * TILE, 26); ctx.fill();
    } else if (floor === 5) {
      const drawMoss = (yTop, h) => {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(12.2 * TILE, yTop, 17.5 * TILE, h);
        for (let i = 0; i < 12; i++) {
          const mx = 12.8 * TILE + i * 44;
          const my = yTop + 16 + (i % 3) * 14;
          ctx.fillStyle = i % 2 === 0 ? '#059669' : '#10b981';
          ctx.globalAlpha = 0.5;
          ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#022c22'; ctx.lineWidth = 3;
        ctx.strokeRect(12.2 * TILE, yTop, 17.5 * TILE, h);
      };
      drawMoss(TILE * 2.5, TILE * 1.35);
      drawMoss(TILE * 18.35, TILE * 1.15);

      ctx.save();
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.14)';
      ctx.setLineDash([6, 8]); ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28.0 * TILE, 4.5 * TILE);
      ctx.lineTo(22.0 * TILE, 4.5 * TILE);
      ctx.lineTo(22.0 * TILE, 17.5 * TILE);
      ctx.lineTo(14.5 * TILE, 17.5 * TILE);
      ctx.lineTo(14.5 * TILE, 10.5 * TILE);
      ctx.stroke();
      ctx.restore();
    } else if (floor === 4) {
      const drawBio = (yTop, h) => {
        ctx.fillStyle = '#141916';
        ctx.fillRect(12.2 * TILE, yTop, 17.5 * TILE, h);
        for (let i = 0; i < 8; i++) {
          const px = 13.0 * TILE + i * 64;
          const py = yTop + 30 + Math.sin(i * 1.9) * 12;
          ctx.fillStyle = 'rgba(132, 204, 22, 0.34)';
          ctx.beginPath(); ctx.ellipse(px, py, 26, 12, 0.2, 0, Math.PI * 2); ctx.fill();
        }
        drawHazardStripe(ctx, 12.2 * TILE, yTop, 17.5 * TILE, 8);
        drawHazardStripe(ctx, 12.2 * TILE, yTop + h - 8, 17.5 * TILE, 8);
      };
      drawBio(TILE * 2.6, TILE * 2.4);
      drawBio(TILE * 17.0, TILE * 2.5);
      [[17.2, 10.6], [24.2, 8.6], [14.0, 12.6]].forEach(([px, py], i) => {
        ctx.fillStyle = 'rgba(132, 204, 22, 0.24)';
        ctx.beginPath(); ctx.ellipse(px * TILE, py * TILE, 24, 11, i * 0.4, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Center lane carpet
    ctx.fillStyle = cfg.carpet;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(TILE * 4.8, TILE * 9.5, TILE * 34.0, TILE * 2.0);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = cfg.carpetTrim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(TILE * 4.8, TILE * 9.55); ctx.lineTo(TILE * 38.8, TILE * 9.55);
    ctx.moveTo(TILE * 4.8, TILE * 11.45); ctx.lineTo(TILE * 38.8, TILE * 11.45);
    ctx.stroke();

    // Boss room barrier line
    const unlocked = isBossGateOpen(floor);
    if (!unlocked) {
      const bx = (floor === 5 ? 14.5 : 12.2) * TILE;
      ctx.save();
      ctx.strokeStyle = floor === 4 ? '#ef4444' : cfg.accent;
      ctx.lineWidth = 5;
      ctx.setLineDash(floor === 6 ? [12, 8] : []);
      ctx.beginPath(); ctx.moveTo(bx, TILE * 2.5); ctx.lineTo(bx, TILE * 19.5); ctx.stroke();
      ctx.restore();
    }

    if (floor === 4) {
      drawHazardStripe(ctx, TILE * 30.2, TILE * 2.5, 10, TILE * 17);
    }

    // East safe zone
    ctx.save();
    ctx.fillStyle = cfg.safeTint;
    ctx.fillRect(TILE * 30.4, TILE * 2.5, TILE * 12.1, TILE * 17.0);
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = cfg.safeBorder;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(TILE * 30.4, TILE * 2.5); ctx.lineTo(TILE * 30.4, TILE * 19.5); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Ambient particles
    ctx.save();
    for (const p of ambientParticles) {
      let px = p.x;
      let py = p.y;
      if (floor === 7) { py = (p.y - t * p.spd * 34 + H * 4) % H; px = p.x + Math.sin(t * 2 + p.phase) * 8; }
      else if (floor === 6) { py = (p.y + t * p.spd * 26) % H; px = (p.x + t * 14 + Math.sin(t + p.phase) * 10) % W; }
      else { py = p.y + Math.sin(t * 1.4 + p.phase) * 14; px = p.x + Math.cos(t * 1.1 + p.phase) * 10; }
      ctx.globalAlpha = 0.25 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2.5 + p.phase));
      ctx.fillStyle = (p.phase % 1.4 > 0.7) ? cfg.particleAlt : cfg.particleColor;
      ctx.beginPath(); ctx.arc(px, py, p.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawFacility(engine, ctx, floor, cfg, obj, t, now) {
    const app = window.MainApp;
    const x = obj.x * TILE;
    const y = obj.y * TILE;
    const gateOpen = isBossGateOpen(floor);
    const bossCleared = !!(app && typeof app.hasClearedTowerBoss === 'function' && app.hasClearedTowerBoss(floor));
    const cpLit = !!(app && typeof app.isTowerCheckpointUnlocked === 'function' && app.isTowerCheckpointUnlocked(floor));

    ctx.save();
    if (obj.type.startsWith('tower_stairs_') && obj.type.endsWith('_up')) {
      ctx.fillStyle = '#0f172a'; rr(ctx, x - 24, y - 22, 48, 44, 8); ctx.fill();
      ctx.strokeStyle = cfg.carpetTrim; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#475569' : '#64748b';
        ctx.fillRect(x - 16, y - 14 + i * 8, 32, 6);
      }
      queueLabel(engine, obj.name, x, y - 34, '#f8fafc', 'rgba(10,14,24,0.9)', cfg.carpetTrim);
    } else if (obj.type === 'tower_stairs_6f' || obj.type === 'tower_stairs_5f' || obj.type === 'tower_stairs_4f' || obj.type === 'tower_stairs_3f') {
      const unlocked = bossCleared || isTeacherUser();
      ctx.fillStyle = '#090d16'; rr(ctx, x - 26, y - 24, 52, 48, 8); ctx.fill();
      ctx.strokeStyle = unlocked ? cfg.accent : '#ef4444'; ctx.lineWidth = 3; ctx.stroke();
      if (!unlocked) {
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 15, y - 13); ctx.lineTo(x + 15, y + 13); ctx.moveTo(x + 15, y - 13); ctx.lineTo(x - 15, y + 13); ctx.stroke();
      } else {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i === 0 ? cfg.accent : '#334155';
          ctx.globalAlpha = 0.9 - i * 0.16;
          ctx.fillRect(x - 16, y - 14 + i * 8, 32, 6);
        }
        ctx.globalAlpha = 1;
      }
      const nextLabel = unlocked ? obj.name.replace('🔒 ', '🔓 ') : obj.name;
      queueLabel(engine, nextLabel, x, y - 36, '#f8fafc', 'rgba(10,14,24,0.9)', unlocked ? cfg.accent : '#ef4444');
    } else if (obj.type === 'tower_checkpoint') {
      ctx.fillStyle = cpLit ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.12)';
      ctx.beginPath(); ctx.ellipse(x, y + 12, 26, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = cpLit ? '#e0f2fe' : '#64748b';
      rr(ctx, x - 11, y - 26, 22, 38, 6); ctx.fill();
      ctx.fillStyle = cpLit ? '#38bdf8' : '#334155';
      ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x, y - 8); ctx.lineTo(x - 9, y - 16); ctx.closePath(); ctx.fill();
      queueLabel(engine, cpLit ? obj.name : `${obj.name} (소등)`, x, y - 44, '#f8fafc', 'rgba(10,14,24,0.9)', cpLit ? '#38bdf8' : '#64748b');
    } else if (obj.type === 'tower_7f_anvil') {
      const shards = (app && Number(app._admin7fShards)) || 0;
      const ready = shards >= 3 && !gateOpen;
      if (ready) {
        ctx.fillStyle = `rgba(251, 146, 60, ${0.28 + 0.18 * Math.sin(t * 6)})`;
        ctx.beginPath(); ctx.arc(x, y, 36, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#334155'; rr(ctx, x - 20, y - 10, 40, 22, 5); ctx.fill();
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(x - 16, y - 16, 32, 10);
      ctx.font = '20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('⚒️', x, y - 12);
      queueLabel(engine, gateOpen ? '⚒️ 용광로 모루' : `⚒️ 모루 (파편 ${Math.min(3, shards)}/3)`, x, y - 34, '#fef08a', 'rgba(10,14,24,0.92)', cfg.accent);
    } else if (obj.type === 'tower_7f_gate') {
      ctx.fillStyle = gateOpen ? 'rgba(52, 211, 153, 0.16)' : 'rgba(239, 68, 68, 0.25)';
      rr(ctx, x - 12, y - 32, 24, 64, 6); ctx.fill();
      ctx.strokeStyle = gateOpen ? '#34d399' : '#f97316'; ctx.lineWidth = 3; ctx.stroke();
      queueLabel(engine, gateOpen ? '🔓 철창 문' : '🔒 철창 (열쇠 필요)', x, y - 42, '#f8fafc', 'rgba(10,14,24,0.9)', gateOpen ? '#34d399' : '#f97316');
    } else if (obj.type === 'tower_6f_tablet') {
      ctx.fillStyle = '#1e3a5f'; rr(ctx, x - 20, y - 22, 40, 44, 6); ctx.fill();
      ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔷', x, y - 11); ctx.fillText('❄️', x, y + 1); ctx.fillText('💎', x, y + 13);
      queueLabel(engine, '🪨 얼음 순서 석판', x, y - 34, '#e0f2fe', 'rgba(10,14,24,0.9)', '#38bdf8');
    } else if (obj.type === 'tower_6f_plate') {
      const seq = (app && Array.isArray(app._admin6fSeq)) ? app._admin6fSeq : [];
      const errUntil = (app && Number(app._admin6fErrorUntil)) || 0;
      const active = gateOpen || seq.includes(obj.plateIdx);
      const isErr = now < errUntil;
      ctx.fillStyle = isErr ? 'rgba(239, 68, 68, 0.45)' : active ? 'rgba(56, 189, 248, 0.5)' : 'rgba(14, 116, 144, 0.28)';
      rr(ctx, x - 22, y - 22, 44, 44, 10); ctx.fill();
      ctx.strokeStyle = isErr ? '#ef4444' : active ? '#e0f2fe' : '#38bdf8'; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = '20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const icon = obj.plateIdx === 1 ? '🔷' : obj.plateIdx === 2 ? '❄️' : '💎';
      ctx.fillText(icon, x, y);
      queueLabel(engine, obj.name, x, y - 34, '#e0f2fe', 'rgba(10,14,24,0.9)', active ? '#bae6fd' : '#38bdf8');
    } else if (obj.type === 'tower_6f_fire') {
      ctx.fillStyle = `rgba(251, 146, 60, ${0.18 + 0.08 * Math.sin(t * 7)})`;
      ctx.beginPath(); ctx.arc(x, y, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.arc(x, y + 6, 14, 0, Math.PI * 2); ctx.fill();
      ctx.font = '22px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔥', x, y - 2);
      queueLabel(engine, obj.name, x, y - 34, '#fde68a', 'rgba(10,14,24,0.88)', '#fb923c');
    } else if (obj.type === 'tower_5f_sun') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.26)';
      ctx.beginPath(); ctx.arc(x, y, 30 + Math.sin(t * 4) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.font = '18px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('☀️', x, y);
      queueLabel(engine, obj.name, x, y - 34, '#fef08a', 'rgba(10,14,24,0.9)', '#eab308');
    } else if (obj.type === 'tower_5f_mirror') {
      const mArr = (app && typeof app.getAdmin5fMirrors === 'function') ? app.getAdmin5fMirrors() : ['\\', '/', '/'];
      const mType = mArr[obj.mirrorIdx] || '/';
      ctx.fillStyle = '#0f291e'; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6ee7b7'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(mType === '/' ? -Math.PI / 4 : Math.PI / 4);
      ctx.fillStyle = '#bae6fd'; rr(ctx, -22, -5, 44, 10, 4); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();
      queueLabel(engine, `${obj.name} [${mType}]`, x, y - 34, '#e0f2fe', 'rgba(10,14,24,0.9)', '#34d399');
    } else if (obj.type === 'tower_5f_vine_gate') {
      ctx.fillStyle = gateOpen ? 'rgba(254, 240, 138, 0.25)' : '#14532d';
      rr(ctx, x - 18, y - 34, 36, 68, 10); ctx.fill();
      ctx.strokeStyle = gateOpen ? '#fef08a' : '#22c55e'; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = '24px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(gateOpen ? '✨' : '🌿', x, y);
      queueLabel(engine, gateOpen ? '✨ 덩굴 정화 완료' : '🌿 가시 덩굴 장벽', x, y - 44, '#f8fafc', 'rgba(10,14,24,0.9)', gateOpen ? '#fef08a' : '#22c55e');
    } else if (obj.type === 'tower_4f_terminal') {
      const sirenLeft = Math.max(0, ((app && Number(app._admin4fSirenEndAt)) || 0) - now) / 1000;
      const hasCard = !!(app && app._admin4fKeycard);
      if (hasCard && !gateOpen && sirenLeft <= 0) {
        ctx.fillStyle = `rgba(132, 204, 22, ${0.24 + 0.16 * Math.sin(t * 6)})`;
        ctx.beginPath(); ctx.arc(x, y, 36, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#18181b'; rr(ctx, x - 16, y - 22, 32, 44, 6); ctx.fill();
      ctx.strokeStyle = gateOpen ? '#84cc16' : sirenLeft > 0 ? '#ef4444' : '#eab308';
      ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = gateOpen ? '#84cc16' : sirenLeft > 0 ? '#ef4444' : '#facc15';
      ctx.fillRect(x - 10, y - 14, 20, 14);
      if (sirenLeft > 0) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(sirenLeft.toFixed(1), x, y - 7);
      }
      const termLabel = gateOpen
        ? '🔓 격리문 개방'
        : sirenLeft > 0
          ? `🚨 경보 ${sirenLeft.toFixed(1)}초`
          : hasCard ? '📟 방폭문 단말기' : '📟 단말기 (키카드 필요)';
      queueLabel(engine, termLabel, x, y - 34, '#fef08a', 'rgba(10,14,24,0.92)', gateOpen ? '#84cc16' : sirenLeft > 0 ? '#ef4444' : '#eab308');
    }
    ctx.restore();
  }

  function drawMonster(engine, ctx, floor, cfg, mob, t) {
    if (mob.defeated) return;
    const x = mob.x * TILE;
    const y = mob.y * TILE;
    const bob = Math.sin(t * 3.8 + (mob.ph || 0)) * 2.5;
    const gateOpen = isBossGateOpen(floor);

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y + (mob.isTowerBoss ? 22 : 12), mob.isTowerBoss ? 34 : 16, mob.isTowerBoss ? 12 : 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (mob.isCaptain) {
      const hasCard = !!(window.MainApp && window.MainApp._admin4fKeycard);
      ctx.strokeStyle = hasCard ? '#64748b' : '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y + bob, 22 + Math.sin(t * 6) * 2, 0, Math.PI * 2); ctx.stroke();
    }

    if (mob.isTowerBoss) {
      if (!gateOpen) {
        ctx.strokeStyle = cfg.accent; ctx.lineWidth = 3; ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.arc(x, y, 48 + Math.sin(t * 3) * 3, t * 0.7, t * 0.7 + Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = cfg.accent; ctx.globalAlpha = 0.14;
        ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
      ctx.fillStyle = cfg.bossCore; rr(ctx, x - 28, y - 34 + bob, 56, 56, 14); ctx.fill();
      ctx.strokeStyle = cfg.accent; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.font = '30px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(mob.icon, x, y - 6 + bob);
      queueLabel(engine, `${mob.icon} ${mob.name}`, x, y - 54, '#f8fafc', 'rgba(10,14,24,0.92)', cfg.accent);
    } else {
      const fillMap = {
        imp: '#ea580c', anvil_guard: '#57534e', magma_golem: '#292524',
        frost_wisp: '#38bdf8', ice_knight: '#0284c7', mirror_wraith: '#0ea5e9',
        spore_bat: '#065f46', vine_guard: '#14532d', shroom_spirit: '#059669',
        z_guard: '#334155', z_captain: '#7f1d1d', z_mutant: '#3f6212', z_hazmat: '#ca8a04'
      };
      ctx.fillStyle = fillMap[mob.kind] || '#475569';
      rr(ctx, x - 15, y - 16 + bob, 30, 30, 8); ctx.fill();
      ctx.strokeStyle = mob.isCaptain ? '#facc15' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = mob.isCaptain ? 2.5 : 1.5; ctx.stroke();
      ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(mob.icon, x, y - 1 + bob);
      queueLabel(engine, `${mob.icon} ${mob.name}`, x, y - 28, '#f8fafc', 'rgba(10,14,24,0.9)', mob.isCaptain ? '#facc15' : 'rgba(255,255,255,0.28)');
    }
    ctx.restore();
  }

  function render(engine) {
    if (!engine || !engine.ctx || !engine.player) return;
    const room = engine.player.room;
    const floor = getFloorNum(room);
    const cfg = FLOOR_THEMES[floor];
    if (!cfg) return;
    const now = Date.now();
    const t = now * 0.001;
    const ctx = engine.ctx;
    const roomData = window.WORLD_DATA && window.WORLD_DATA[room];

    drawEnvironment(ctx, floor, cfg, t, now);
    if (floor === 5) drawMoonlightBeam(ctx, t);

    if (roomData && Array.isArray(roomData.interactive)) {
      for (const obj of roomData.interactive) {
        drawFacility(engine, ctx, floor, cfg, obj, t, now);
      }
    }
    if (roomData && Array.isArray(roomData.monsters)) {
      for (const mob of roomData.monsters) {
        drawMonster(engine, ctx, floor, cfg, mob, t);
      }
    }
  }

  function renderPostPlayer(engine) {
    if (!engine || !engine.ctx || !engine.player) return;
    const room = engine.player.room;
    const floor = getFloorNum(room);
    if (!floor) return;
    const ctx = engine.ctx;
    const now = Date.now();
    const t = now * 0.001;
    const app = window.MainApp;

    if (floor === 6) {
      const chill = Math.max(0, Math.min(100, Number(engine._tower6fChill) || 0));
      if (chill > 5) {
        ctx.save();
        const camX = (engine.camera && Number.isFinite(engine.camera.x)) ? engine.camera.x : 0;
        const camY = (engine.camera && Number.isFinite(engine.camera.y)) ? engine.camera.y : 0;
        const vw = (engine.width && engine.width > 0) ? engine.width : (engine.canvas ? engine.canvas.width / (engine.renderScale || 1) : W);
        const vh = (engine.height && engine.height > 0) ? engine.height : (engine.canvas ? engine.canvas.height / (engine.renderScale || 1) : H);
        const alpha = (chill / 100) * 0.28;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
        ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
        ctx.lineWidth = 28;
        ctx.strokeRect(camX, camY, vw, vh);
        ctx.restore();

        const px = engine.player.x;
        const py = engine.player.y - 44;
        ctx.save();
        ctx.fillStyle = 'rgba(8, 47, 73, 0.85)';
        rr(ctx, px - 26, py, 52, 7, 3.5); ctx.fill();
        ctx.fillStyle = chill >= 75 ? '#38bdf8' : '#7dd3fc';
        rr(ctx, px - 25, py + 1, 50 * (chill / 100), 5, 2.5); ctx.fill();
        ctx.restore();
      }
    }

    if (floor === 4) {
      const sirenEndAt = (app && Number(app._admin4fSirenEndAt)) || 0;
      if (sirenEndAt > now) {
        const rem = Math.max(0, (sirenEndAt - now) / 1000);
        const flash = 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 18));
        ctx.save();
        ctx.fillStyle = `rgba(239, 68, 68, ${flash})`;
        ctx.fillRect(0, 0, W, H);
        queueLabel(engine, `🚨 비상 사이렌 경보! 격리문 개방까지 ${rem.toFixed(1)}초`, engine.player.x, engine.player.y - 54, '#fef08a', 'rgba(127,29,29,0.96)', '#ef4444');
        ctx.restore();
      }
    }
  }

  window.AdminTowerFloorsRenderer = {
    ROOMS,
    isTowerFloorRoom,
    getFloorNum,
    isBossGateOpen,
    getLavaPadStates,
    traceMoonlightBeam,
    isCollisionBlocked,
    getSpeedMultiplier,
    updateFloor,
    render,
    renderPostPlayer
  };
})();
