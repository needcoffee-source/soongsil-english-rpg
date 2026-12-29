// =========================================================================
// 🗺️ 숭실 캠퍼스 SVG 미니맵 UI (v9 레이아웃 · 언덕/광장 반영 · 진행도 기반 ! 핀 자동 소거)
// =========================================================================
(function () {
  const ZONES = {
    memorial:  { id: 'memorial',  kind: 'memorial', minLv: 15, x: 14,  y: 18,  w: 148, h: 48,  rx: 8,  label: '🏛️ 100주년 기념관', shortName: '🏛️ 100주년 기념관', sub: 'Lv.15 ⛰️', accent: '#facc15', tint: 'rgba(250, 204, 21, 0.16)', info: '100주년 기념관 언덕길 · 하늘쉼터 · 전망 망원경', route: '언덕 위 서쪽 진입로 직진 (Lv.15+ · 케르베로스·파멸신 토벌)' },
    hilltop:   { id: 'hilltop',   kind: 'hilltop',  minLv: 10, x: 170, y: 18,  w: 218, h: 48,  rx: 8,  label: '🏔️ 언덕 위 · 숭실고 · 전망대', shortName: '🏔️ 언덕 위', sub: 'Lv.10 🔭', accent: '#38bdf8', tint: 'rgba(56, 189, 248, 0.16)', info: '언덕 위 (숭실고 · 별관 · 전망대 망원경 · LED 안내판)', route: '체육관 광장 서쪽 언덕길 직진' },
    gym:       { id: 'gym',       kind: 'building', minLv: 12, x: 14,  y: 86,  w: 82,  h: 108, rx: 8,  label: '체육관 실내', shortName: '🏀 체육관 실내', icon: '🏀', sub: 'Lv.12 🔑', accent: '#0ea5e9', tint: 'rgba(14, 165, 233, 0.18)', info: '숭실 체육관 실내 (농구장 · 강연 무대 · 방송실 소비품 제작대)', route: '체육관 광장 → 정문 (열쇠 필요)' },
    gym_plaza: { id: 'gym_plaza', kind: 'plaza',    minLv: 10, x: 14,  y: 202, w: 82,  h: 108, rx: 8,  label: '체육관 광장', shortName: '🚗 체육관 광장', icon: '🚗', sub: 'Lv.10 🏃', accent: '#0284c7', tint: 'rgba(2, 132, 199, 0.16)',  info: '체육관 광장 & 교직원 주차장',          route: '운동장 서남쪽 게이트' },
    soccer:    { id: 'soccer',    kind: 'field',    minLv: 1,  x: 114, y: 94,  w: 134, h: 214, rx: 8,  label: '⚽ 축구장',   shortName: '⚽ 축구장',    sub: '보스 레이드', accent: '#22c55e', tint: 'rgba(34, 197, 94, 0.16)',   info: '축구장 · 보스 레이드 · 브롤볼 · 호칭 교환소 · 타임캡슐', route: '운동장 서쪽 구역' },
    bb:        { id: 'bb',        kind: 'field',    minLv: 1,  x: 256, y: 94,  w: 126, h: 102, rx: 8,  label: '🏀 농구장',   shortName: '🏀 농구장',    sub: 'Lv.3~6',      accent: '#f97316', tint: 'rgba(249, 115, 22, 0.19)',  info: '농구장',                    route: '운동장 동북쪽 코트' },
    ft:        { id: 'ft',        kind: 'field',    minLv: 1,  x: 256, y: 206, w: 126, h: 102, rx: 8,  label: '⚽ 풋살장',   shortName: '⚽ 풋살장',    sub: 'Lv.5~7',      accent: '#10b981', tint: 'rgba(16, 185, 129, 0.17)',  info: '풋살장',                    route: '운동장 동남쪽 구장' },
    caf:       { id: 'caf',       kind: 'annex',    minLv: 10, x: 398, y: 94,  w: 74,  h: 44,  rx: 6,  label: '🍱 급식실',   shortName: '🍱 급식실',    sub: 'Lv.10 🔑',    accent: '#eab308', tint: 'rgba(234, 179, 8, 0.18)',   info: '학생 급식실',               route: '농구장 우측 상단 입구' },
    hist:      { id: 'hist',      kind: 'annex',    minLv: 8,  x: 398, y: 268, w: 74,  h: 44,  rx: 6,  label: '🏛️ 역사관',   shortName: '🏛️ 역사관',    sub: 'Lv.8 🛡️',     accent: '#6366f1', tint: 'rgba(99, 102, 241, 0.20)',  info: '숭실역사관 · 신비한 제단(4·5티어 제작) · 청동세트 최초 인증', route: '풋살장 우측 하단 입구' },

    f7:        { id: 'f7',        kind: 'floor',    minLv: 1,  x: 562, y: 92,  w: 178, h: 39,  rx: 6, badge: '7F', label: '📘 1학년',     shortName: '🏫 7층 복도',  elevY: 111, accent: '#38bdf8', tint: 'rgba(56, 189, 248, 0.14)',  info: '7층 1학년 구역 (제작대·세공대 · 1-5 연금술 · 1-6 코스튬 Lv.15+)', route: '🛗 엘베 7F / 귀환 주문서' },
    f6:        { id: 'f6',        kind: 'floor',    minLv: 1,  x: 562, y: 137, w: 178, h: 39,  rx: 6, badge: '6F', label: '🏛️ 교무실',    shortName: '🏛️ 6층 복도',  elevY: 156, accent: '#fbbf24', tint: 'rgba(251, 191, 36, 0.14)',  info: '6층 교무실',                 route: '🛗 엘베 6F → 교무실' },
    f5:        { id: 'f5',        kind: 'floor',    minLv: 1,  x: 562, y: 182, w: 178, h: 39,  rx: 6, badge: '5F', label: '🌟 진로실',    shortName: '🌟 5층 복도',  elevY: 201, accent: '#a78bfa', tint: 'rgba(167, 139, 250, 0.14)', info: '5층 진로상담실',             route: '🛗 엘베 5F → 진로상담실' },
    f3:        { id: 'f3',        kind: 'floor',    minLv: 1,  x: 562, y: 227, w: 178, h: 39,  rx: 6, badge: '3F', label: '🏥 보건실·Wee', shortName: '🏥 3층 복도',  elevY: 246, accent: '#fb7185', tint: 'rgba(251, 113, 133, 0.14)', info: '3층 보건실 · Wee클래스',     route: '🛗 엘베 3F' },
    f2:        { id: 'f2',        kind: 'floor',    minLv: 1,  x: 562, y: 272, w: 178, h: 39,  rx: 6, badge: '2F', label: '📚 도서관',    shortName: '📚 2층 도서관', elevY: 291, accent: '#34d399', tint: 'rgba(52, 211, 153, 0.14)',  info: '2층 도서관',                 route: '🛗 엘베 2F' }
  };

  const PORTALS = [
    { x: 101, y: 256, target: 'gym_plaza', color: '#0284c7' },
    { x: 55,  y: 198, target: 'gym',       color: '#0ea5e9' },
    { x: 200, y: 68,  target: 'hilltop',   color: '#38bdf8' },
    { x: 166, y: 42,  target: 'memorial',  color: '#facc15' },
    { x: 394, y: 110, target: 'caf',       color: '#eab308' },
    { x: 394, y: 290, target: 'hist',      color: '#6366f1' }
  ];

  const TELEPORT_TARGETS = {
    f7: 'floor_7',
    f6: 'floor_6',
    f5: 'floor_5',
    f3: 'floor_3',
    f2: 'floor_2',
    bb: 'court_basketball',
    ft: 'court_futsal',
    soccer: 'field_soccer',
    gym_plaza: 'gym_plaza',
    hilltop: 'hilltop',
    memorial: 'memorial_hill'
  };

  // 순간이동 주문서 전용 구역별 최소 레벨 제한 (역사관·급식실·체육관 실내는 순간이동 불가)
  const TELEPORT_MIN_LEVEL = {
    f7: 1,
    f6: 1,
    f5: 1,
    f3: 1,
    f2: 1,
    soccer: 5,
    bb: 5,
    ft: 5,
    gym_plaza: 10,
    hilltop: 10,
    memorial: 15
  };

  // Every objective in QUEST_DEFINITIONS mapped to its SVG zone + return NPC zone
  const QUEST_OBJECTIVE_MAP = {
    quest_joshua_intro: {
      returnZone: 'f6',
      objectives: {
        quiz: { zone: 'f7', label: '1-1 교탁 퀴즈 2회' },
        memo: { zone: 'f6', label: '교무실 탕비실 단어 메모' }
      }
    },
    quest_okchohan_social: {
      returnZone: 'f6',
      objectives: {
        acid_rain: { zone: 'f7', label: '1-3 산성비 1,000점' },
        textbook: { zone: 'f6', label: '교무실 인쇄실 교재' }
      }
    },
    quest_kimmijin_art: {
      returnZone: 'f6',
      objectives: {
        forsythia: { zone: 'f7', label: '개나리 꽃잎 3송이 (1-1반)' },
        sketchbook: { zone: 'soccer', label: '운동장 스탠드 스케치북' }
      }
    },
    quest_yosunyu_info: {
      returnZone: 'f6',
      objectives: {
        server: { zone: 'f7', label: '1-3 컴퓨터실 서버 점검' },
        usb: { zone: 'f7', label: '1-2교실 USB 회수' }
      }
    },
    quest_kwimjinsyong_career: {
      returnZone: 'f6',
      objectives: {
        guidebook: { zone: 'f5', label: '진로상담실 안내서 회수' },
        deliver: { zone: 'f6', label: '6층 복도 고민 학생 전달' }
      }
    },
    quest_library_missing_books: {
      returnZone: 'f2',
      objectives: {
        book_pg: { zone: 'soccer', label: '운동장 스탠드 소설책' },
        book_of: { zone: 'f6', label: '교무실 연구석 과학 잡지' },
        book_hi: { zone: 'hist', label: '숭실역사관 고문서 도록' }
      }
    },
    quest_mystery_letter: {
      returnZone: 'f2',
      objectives: {
        letter_shelf:   { zone: 'f2',     label: '도서관 역사·사회 서가 (단서 1)' },
        letter_museum:  { zone: 'hist',   label: '숭실역사관 음성 기록 (단서 2 🎧)' },
        letter_capsule: { zone: 'soccer', label: '운동장 타임캡슐 앞 편지 (단서 3)' }
      }
    },
    quest_cafeteria_order: {
      returnZone: 'caf',
      objectives: {
        calm_demanding: { zone: 'caf', label: '배부대 학생 퀴즈 진정' }
      }
    },
    quest_cafeteria_manners: {
      returnZone: 'caf',
      objectives: {
        calm_noisy: { zone: 'caf', label: '식탁 떠드는 학생 진정' }
      }
    },
    quest_mystery_menu: {
      returnZone: 'caf',
      objectives: {
        clue_serving:  { zone: 'caf', label: '급식 배부대 메뉴표 조각 (단서 1)' },
        clue_witness:  { zone: 'bb',  label: '운동장 매점 앞 음성 단서 (단서 2 🎧)' },
        clue_hallway7: { zone: 'f7',  label: '7층 복도 메뉴표 귀퉁이 (단서 3)' }
      }
    },
    quest_health_emergency: {
      returnZone: 'f3',
      objectives: {
        cabinet_check: { zone: 'f3', label: '보건실 약초 캐비닛 조사' },
        lib_recipe: { zone: 'f2', label: '도서관 자연과학 서가 해독' },
        collect_herbs: { zone: 'f7', label: '향긋한 허브 10개 (1학년 1반)' }
      }
    },
    quest_wee_heart_signal: {
      returnZone: 'f3',
      objectives: {
        wee_mailbox: { zone: 'f3', label: 'Wee클래스 우체통 확인' },
        gym_storage: { zone: 'gym', label: '체육관 창고 메모 해독' },
        gym_broadcast: { zone: 'gym', label: '체육관 방송실 주파수 복구' }
      }
    },
    quest_wee_hope_broadcast: {
      returnZone: 'f3',
      objectives: {
        nurse_coop: { zone: 'f3', label: '보건 선생님 합동 인증' },
        gym_stage: { zone: 'gym', label: '체육관 강연 무대 스피치' },
        wee_tea: { zone: 'f3', label: 'Wee클래스 허브차 다과' }
      }
    },
    quest_pe_errand: {
      returnZone: 'gym',
      objectives: {
        pe_key_collect: { zone: 'f6', label: '교무실 20번 체육관 열쇠' }
      }
    },
    quest_pe_court_clear: {
      returnZone: 'gym',
      objectives: {
        gym_mob_hunt: { zone: 'gym', label: '실내 코트 몬스터 3마리' }
      }
    },
    quest_jawsdong_cleanup: {
      returnZone: 'gym',
      objectives: {
        jawsdong_ball: { zone: 'gym_plaza', label: '체육관 광장 농구공 회수' },
        jawsdong_vests: { zone: 'gym', label: '실내 관람석 팀 조끼 회수' },
        jawsdong_sort: { zone: 'gym', label: '체육관 창고 선반 정돈' }
      }
    }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getPlayerZoneId(app) {
    const p = app && app.engine && app.engine.player;
    if (!p) return 'f7';
    const r = p.room || '';
    if (r === 'room_gym' || r === 'room_gym_2f') return 'gym';
    if (r === 'playground_memorial') return 'memorial';
    if (r === 'playground_gym') {
      const ty = (p.y || 0) / 32;
      return ty < 14 ? 'hilltop' : 'gym_plaza';
    }
    if (r === 'room_cafeteria') return 'caf';
    if (r === 'room_history' || r === 'room_secret_history') return 'hist';
    if (r === 'playground') {
      const tx = (p.x || 0) / 32;
      const ty = (p.y || 0) / 32;
      if (tx < 56) return 'soccer';
      return ty < 28 ? 'bb' : 'ft';
    }
    if (r === 'room_staff_office' || r === 'room_204' || r === 'room_205' || r === 'room_206') return 'f6';
    if (r === 'room_career' || /^room_5\d\d$/.test(r)) return 'f5';
    if (r === 'room_health' || r === 'room_wee') return 'f3';
    if (/^room_7\d\d$/.test(r)) return 'f7';

    const f = Number(p.floor);
    if (f === 6) return 'f6';
    if (f === 5) return 'f5';
    if (f === 3) return 'f3';
    if (f === 2) return 'f2';
    return 'f7';
  }

  /**
   * Reads active quests from app.playerData.quests + QUEST_DEFINITIONS.
   * Completed objectives (cur >= obj.targetCount) are automatically excluded
   * so finished quest ! pins vanish immediately. When all objectives of a
   * quest are complete, only the reward-turn-in zone keeps a ! pin.
   */
  function getActiveQuestTargets(app) {
    const targetsByZone = {};
    const questDefs = window.QUEST_DEFINITIONS || {};
    const questsMap = (app && app.playerData && app.playerData.quests) || {};

    let primaryZone = null;
    let activeTitle = '';

    const pushTarget = (zoneId, text) => {
      if (!zoneId || !ZONES[zoneId]) return;
      if (!targetsByZone[zoneId]) targetsByZone[zoneId] = [];
      if (!targetsByZone[zoneId].includes(text)) {
        targetsByZone[zoneId].push(text);
      }
      if (!primaryZone) primaryZone = zoneId;
    };

    for (const qId of Object.keys(questsMap)) {
      const qData = questsMap[qId];
      if (!qData || (qData.status !== 'in_progress' && qData.status !== 'completed')) continue;

      const qDef = questDefs[qId];
      const mapCfg = QUEST_OBJECTIVE_MAP[qId];
      if (!qDef || !mapCfg) continue;

      if (!activeTitle) activeTitle = qDef.title;

      const remaining = [];
      const objectives = Array.isArray(qDef.objectives) ? qDef.objectives : [];
      objectives.forEach((obj) => {
        const cur = typeof obj.getCount === 'function' ? obj.getCount(qData) : 0;
        const tgt = Number(obj.targetCount) || 1;
        if (cur < tgt) {
          const mapped = mapCfg.objectives[obj.id];
          if (mapped) {
            const progSuffix = tgt > 1 ? ` (${cur}/${tgt})` : '';
            remaining.push({ zone: mapped.zone, label: `${mapped.label}${progSuffix}` });
          }
        }
      });

      if (remaining.length > 0) {
        remaining.forEach((item) => pushTarget(item.zone, item.label));
      } else {
        pushTarget(mapCfg.returnZone, `🎁 보상 수령 (${qDef.teacherName})`);
      }
    }

    // 5층 진로상담실 1:1 상담실 특별 의뢰 지도 연동
    const pd = app && app.playerData;
    if (pd) {
      if (pd.hiddenQuestCareer1 === 'in_progress') {
        if (!activeTitle) activeTitle = '📜 10년 전 선배의 고민';
        if (pd.hasHangangwooBookmark) {
          pushTarget('f5', '🎁 보상 수령 (5층 1:1 상담실 1)');
        } else {
          pushTarget('f6', '🔖 한강우 연구석 책갈피 회수');
        }
      }
      if (pd.hiddenQuestCareer2 === 'in_progress') {
        if (!activeTitle) activeTitle = '🍵 마음 치유의 특제 허브티';
        const hCnt = (typeof app.getItemCount === 'function' ? app.getItemCount('item_herb') : 0) || 0;
        const fCnt = (typeof app.getItemCount === 'function' ? app.getItemCount('item_forsythia') : 0) || 0;
        if (hCnt >= 5 && fCnt >= 2) {
          pushTarget('f5', '🎁 허브티 달이기 (5층 1:1 상담실 2)');
        } else {
          pushTarget('f7', `🍵 허브 ${Math.min(5, hCnt)}/5 · 개나리 ${Math.min(2, fCnt)}/2 (1-1반 채집)`);
        }
      }
    }

    return { targetsByZone, primaryZone, activeTitle };
  }

  function isMemorialRaidLocked(app) {
    const pd = app && app.playerData;
    if (!pd || pd.isTeacher || pd.studentId === '교사') return false;
    return !(pd.hasClearedCerberusRaid && pd.hasClearedFinalGodRaid);
  }

  function isZoneLocked(z, app) {
    if (app && app.playerData && (app.playerData.isTeacher || app.playerData.studentId === '교사')) return false;
    const lv = (app && app.playerData && Number(app.playerData.level)) || 1;
    if (lv < z.minLv) return true;
    if (z.id === 'memorial' && isMemorialRaidLocked(app)) return true;
    return false;
  }

  function getTeleportMinLevel(zoneId) {
    return Object.prototype.hasOwnProperty.call(TELEPORT_MIN_LEVEL, zoneId)
      ? TELEPORT_MIN_LEVEL[zoneId]
      : null;
  }

  function isTeleportLocked(zoneId, app) {
    const reqLv = getTeleportMinLevel(zoneId);
    if (reqLv === null) return true;
    if (app && app.playerData && (app.playerData.isTeacher || app.playerData.studentId === '교사')) return false;
    const lv = (app && app.playerData && Number(app.playerData.level)) || 1;
    if (lv < reqLv) return true;
    if (zoneId === 'memorial' && isMemorialRaidLocked(app)) return true;
    return false;
  }

  function getCenter(z) {
    return { cx: z.x + z.w / 2, cy: z.y + z.h / 2 };
  }

  function trimLastSegment(pts, trimPx) {
    if (pts.length < 2) return pts;
    const out = pts.map((p) => [p[0], p[1]]);
    const p1 = out[out.length - 2];
    const p2 = out[out.length - 1];
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dist = Math.hypot(dx, dy);
    if (dist > trimPx + 8) {
      p2[0] -= (dx / dist) * trimPx;
      p2[1] -= (dy / dist) * trimPx;
    }
    return out;
  }

  function buildRouteData(fromId, toId) {
    if (!fromId || !toId || fromId === toId || !ZONES[fromId] || !ZONES[toId]) return null;
    const from = ZONES[fromId];
    const to = ZONES[toId];
    const a = getCenter(from);
    const b = getCenter(to);
    const isFromBld = from.kind === 'floor';
    const isToBld = to.kind === 'floor';
    const shaftX = 539;
    const exitY = 298;
    const bridgeMidX = 496;
    const pgDoorX = 390;
    const pgDoorY = 199;

    const pts = [[a.cx, a.cy]];
    const waypoints = [];

    if (isFromBld && isToBld) {
      pts.push([shaftX, from.elevY], [shaftX, to.elevY], [b.cx, b.cy]);
      waypoints.push({ x: shaftX, y: Math.round((from.elevY + to.elevY) / 2), num: '1' });
    } else if (isFromBld && !isToBld) {
      pts.push([shaftX, from.elevY], [shaftX, exitY], [bridgeMidX, exitY], [bridgeMidX, pgDoorY], [pgDoorX, pgDoorY]);
      if (toId === 'caf') {
        pts.push([pgDoorX, 110], [b.cx, b.cy]);
      } else if (toId === 'hist') {
        pts.push([pgDoorX, 290], [b.cx, b.cy]);
      } else if (toId === 'gym_plaza') {
        pts.push([252, pgDoorY], [101, 256], [b.cx, b.cy]);
      } else if (toId === 'gym') {
        pts.push([252, pgDoorY], [101, 256], [55, 256], [55, 198], [b.cx, b.cy]);
      } else if (toId === 'hilltop') {
        pts.push([252, pgDoorY], [101, 256], [101, 74], [200, 74], [200, 68], [b.cx, b.cy]);
      } else if (toId === 'memorial') {
        pts.push([252, pgDoorY], [101, 256], [101, 74], [200, 74], [200, 68], [166, 42], [b.cx, b.cy]);
      } else {
        pts.push([b.cx, b.cy]);
      }
      waypoints.push({ x: shaftX, y: from.elevY, num: '1' });
      waypoints.push({ x: pgDoorX, y: pgDoorY, num: '2' });
    } else if (!isFromBld && isToBld) {
      if (fromId === 'memorial') {
        pts.push([166, 42], [200, 68], [200, 74], [101, 74], [101, 256]);
      } else if (fromId === 'hilltop') {
        pts.push([200, 68], [200, 74], [101, 74], [101, 256]);
      } else if (fromId === 'gym') {
        pts.push([55, 198], [55, 256], [101, 256]);
      }
      pts.push([pgDoorX, pgDoorY], [bridgeMidX, pgDoorY], [bridgeMidX, exitY], [shaftX, exitY], [shaftX, to.elevY], [b.cx, b.cy]);
      waypoints.push({ x: pgDoorX, y: pgDoorY, num: '1' });
      waypoints.push({ x: shaftX, y: to.elevY, num: '2' });
    } else {
      const isFromUpper = (fromId === 'hilltop' || fromId === 'memorial');
      const isToUpper = (toId === 'hilltop' || toId === 'memorial');
      if (isFromUpper && isToUpper) {
        pts.push([166, 42], [b.cx, b.cy]);
      } else if (isFromUpper && !isToUpper) {
        if (fromId === 'memorial') pts.push([166, 42]);
        pts.push([200, 68], [200, 74], [101, 74], [101, 256]);
        pts.push([b.cx, b.cy]);
      } else if (!isFromUpper && isToUpper) {
        if (fromId !== 'gym_plaza') pts.push([101, 256]);
        pts.push([101, 256], [101, 74], [200, 74], [200, 68]);
        if (toId === 'memorial') pts.push([166, 42]);
        pts.push([b.cx, b.cy]);
      } else {
        pts.push([b.cx, b.cy]);
      }
    }

    const trimmed = trimLastSegment(pts, to.kind === 'annex' ? 14 : 18);
    return { pointsStr: trimmed.map((p) => p.join(',')).join(' '), waypoints };
  }

  function renderZoneShellAndDeco(z, stroke, strokeW, dashAttr) {
    const cx = z.x + z.w / 2;
    const cy = z.y + z.h / 2;

    if (z.id === 'memorial') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <line x1="${z.x + 10}" y1="${z.y + z.h - 8}" x2="${z.x + z.w - 10}" y2="${z.y + z.h - 8}" stroke="${z.accent}" stroke-width="1" stroke-dasharray="3 3" opacity="0.45" />
      `;
    }

    if (z.id === 'hilltop') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <line x1="${z.x + 10}" y1="${z.y + z.h - 8}" x2="${z.x + z.w - 10}" y2="${z.y + z.h - 8}" stroke="${z.accent}" stroke-width="1" stroke-dasharray="4 3" opacity="0.45" />
      `;
    }

    if (z.id === 'gym_plaza') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <rect x="${z.x + 10}" y="${z.y + 12}" width="14" height="22" rx="2" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <rect x="${z.x + 28}" y="${z.y + 12}" width="14" height="22" rx="2" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <rect x="${z.x + z.w - 22}" y="${z.y + 12}" width="12" height="26" rx="2.5" fill="${z.accent}" opacity="0.22" />
      `;
    }

    if (z.id === 'gym') {
      return `
        <rect x="${z.x + 2}" y="${z.y - 8}" width="${z.w - 4}" height="8" rx="3" fill="#0f172a" stroke="${stroke}" stroke-width="1.3" ${dashAttr} />
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <rect x="${z.x + 8}" y="${z.y + 10}" width="${z.w - 16}" height="${z.h - 20}" rx="4" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.42" />
        <line x1="${z.x + 8}" y1="${cy}" x2="${z.x + z.w - 8}" y2="${cy}" stroke="${z.accent}" stroke-width="1" opacity="0.35" />
        <circle cx="${cx}" cy="${cy}" r="13" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.35" />
      `;
    }

    if (z.id === 'soccer') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <rect x="${z.x + 17}" y="${z.y + 12}" width="26" height="${z.h - 24}" fill="${z.accent}" opacity="0.06" />
        <rect x="${z.x + 71}" y="${z.y + 12}" width="26" height="${z.h - 24}" fill="${z.accent}" opacity="0.06" />
        <rect x="${z.x + 10}" y="${z.y + 10}" width="${z.w - 20}" height="${z.h - 20}" rx="3" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.5" />
        <line x1="${z.x + 10}" y1="${cy}" x2="${z.x + z.w - 10}" y2="${cy}" stroke="${z.accent}" stroke-width="1" opacity="0.5" />
        <circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.5" />
        <rect x="${cx - 26}" y="${z.y + 10}" width="52" height="22" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <rect x="${cx - 26}" y="${z.y + z.h - 32}" width="52" height="22" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
      `;
    }

    if (z.id === 'bb') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <rect x="${z.x + 8}" y="${z.y + 8}" width="${z.w - 16}" height="${z.h - 16}" rx="3" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <line x1="${cx}" y1="${z.y + 8}" x2="${cx}" y2="${z.y + z.h - 8}" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <path d="M ${z.x + 8} ${cy - 20} A 20 20 0 0 1 ${z.x + 8} ${cy + 20}" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.5" />
        <path d="M ${z.x + z.w - 8} ${cy - 20} A 20 20 0 0 0 ${z.x + z.w - 8} ${cy + 20}" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.5" />
        <line x1="${z.x + 11}" y1="${cy - 6}" x2="${z.x + 11}" y2="${cy + 6}" stroke="${z.accent}" stroke-width="1.8" opacity="0.7" />
        <line x1="${z.x + z.w - 11}" y1="${cy - 6}" x2="${z.x + z.w - 11}" y2="${cy + 6}" stroke="${z.accent}" stroke-width="1.8" opacity="0.7" />
      `;
    }

    if (z.id === 'ft') {
      return `
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
        <rect x="${z.x + 20}" y="${z.y + 10}" width="24" height="${z.h - 20}" fill="${z.accent}" opacity="0.07" />
        <rect x="${z.x + 80}" y="${z.y + 10}" width="24" height="${z.h - 20}" fill="${z.accent}" opacity="0.07" />
        <rect x="${z.x + 8}" y="${z.y + 8}" width="${z.w - 16}" height="${z.h - 16}" rx="3" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <line x1="${cx}" y1="${z.y + 8}" x2="${cx}" y2="${z.y + z.h - 8}" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="${z.accent}" stroke-width="1" opacity="0.45" />
        <path d="M ${z.x + 8} ${cy - 10} L ${z.x + 16} ${cy - 10} L ${z.x + 16} ${cy + 10} L ${z.x + 8} ${cy + 10}" fill="none" stroke="${z.accent}" stroke-width="1.5" opacity="0.65" />
        <path d="M ${z.x + z.w - 8} ${cy - 10} L ${z.x + z.w - 16} ${cy - 10} L ${z.x + z.w - 16} ${cy + 10} L ${z.x + z.w - 8} ${cy + 10}" fill="none" stroke="${z.accent}" stroke-width="1.5" opacity="0.65" />
      `;
    }

    if (z.id === 'caf') {
      return `
        <rect x="${z.x - 10}" y="${z.y - 12}" width="${z.w + 20}" height="${z.h + 20}" fill="transparent" />
        <polygon points="${z.x - 1},${z.y} ${z.x + 4},${z.y - 6} ${z.x + z.w - 4},${z.y - 6} ${z.x + z.w + 1},${z.y}" fill="#0f172a" stroke="${stroke}" stroke-width="1.2" ${dashAttr} />
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
      `;
    }

    if (z.id === 'hist') {
      return `
        <rect x="${z.x - 10}" y="${z.y - 14}" width="${z.w + 20}" height="${z.h + 22}" fill="transparent" />
        <polygon points="${z.x - 2},${z.y} ${cx},${z.y - 9} ${z.x + z.w + 2},${z.y}" fill="#0f172a" stroke="${stroke}" stroke-width="1.2" ${dashAttr} />
        <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />
      `;
    }

    return `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" ${dashAttr} />`;
  }

  function render(containerEl, app, options = {}) {
    if (!containerEl) return;

    const mode = options.mode === 'teleport' ? 'teleport' : 'view';
    const onTeleport = typeof options.onTeleport === 'function' ? options.onTeleport : null;
    const playerZone = getPlayerZoneId(app);
    const questData = getActiveQuestTargets(app);

    let selectedZone = options.initialSelected;
    let hasExplicitSelection = Boolean(options.initialSelected && ZONES[options.initialSelected]);
    if (!selectedZone || !ZONES[selectedZone]) {
      if (mode === 'teleport') {
        selectedZone = (questData.primaryZone && TELEPORT_TARGETS[questData.primaryZone]) ? questData.primaryZone : playerZone;
      } else {
        selectedZone = questData.primaryZone || playerZone;
      }
    }

    const paint = () => {
      const zonesHtml = Object.values(ZONES).map((z) => {
        const locked = isZoneLocked(z, app);
        const isHere = playerZone === z.id;
        const isTarget = Boolean(questData.targetsByZone[z.id]);
        const isSelected = selectedZone === z.id;
        const canTeleport = Boolean(TELEPORT_TARGETS[z.id]) && !isTeleportLocked(z.id, app);
        const dimInTeleport = mode === 'teleport' && !canTeleport;

        const stroke = isHere
          ? '#38bdf8'
          : isTarget
            ? '#facc15'
            : isSelected
              ? '#ffffff'
              : z.accent;
        const strokeW = (isHere || isTarget || isSelected) ? 2.2 : 1.2;
        const dashAttr = (locked || dimInTeleport) ? 'stroke-dasharray="4 3"' : '';
        const groupOpacity = dimInTeleport ? '0.40' : (locked ? '0.48' : '1');

        if (z.kind === 'floor') {
          return `
            <g class="campus-zone-hit" data-zone="${z.id}">
              <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${z.rx}" fill="${z.tint}" stroke="${stroke}" stroke-width="${strokeW}" />
              <rect x="${z.x}" y="${z.y}" width="5" height="${z.h}" rx="2.5" fill="${z.accent}" />
              <rect x="${z.x + 11}" y="${z.y + 9}" width="25" height="21" rx="4" fill="#0f172a" stroke="#334155" stroke-width="1" />
              <text x="${z.x + 23.5}" y="${z.y + 24}" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">${z.badge}</text>
              <text x="${z.x + 43}" y="${z.y + 24}" text-anchor="start" fill="#f8fafc" font-size="12.5" font-weight="700">${z.label}</text>
            </g>
          `;
        }

        const shell = renderZoneShellAndDeco(z, stroke, strokeW, dashAttr);
        const cx = z.x + z.w / 2;
        const cy = z.y + z.h / 2;

        if (z.id === 'hilltop' || z.id === 'memorial') {
          return `
            <g class="campus-zone-hit" data-zone="${z.id}" opacity="${groupOpacity}">
              ${shell}
              <text x="${cx}" y="${z.y + 22}" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">${z.label}</text>
              <text x="${cx}" y="${z.y + 38}" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-weight="600">${locked ? `🔒 Lv.${z.minLv}` : z.sub}</text>
            </g>
          `;
        }

        if (z.id === 'gym' || z.id === 'gym_plaza') {
          return `
            <g class="campus-zone-hit" data-zone="${z.id}" opacity="${groupOpacity}">
              ${shell}
              <text x="${cx}" y="${cy - 12}" text-anchor="middle" font-size="15">${z.icon}</text>
              <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="800">${z.label}</text>
              <text x="${cx}" y="${cy + 22}" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="600">${locked ? `🔒 Lv.${z.minLv}` : z.sub}</text>
            </g>
          `;
        }

        if (z.kind === 'annex') {
          const shortTitle = z.id === 'caf' ? '급식실' : '역사관';
          const shortIcon = z.id === 'caf' ? '🍱' : '🏛️';
          return `
            <g class="campus-zone-hit" data-zone="${z.id}" opacity="${groupOpacity}">
              ${shell}
              <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800">${locked ? '🔒' : shortIcon} ${shortTitle}</text>
              <text x="${cx}" y="${cy + 13}" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="600">${locked ? `🔒 Lv.${z.minLv}` : z.sub}</text>
            </g>
          `;
        }

        return `
          <g class="campus-zone-hit" data-zone="${z.id}" opacity="${groupOpacity}">
            ${shell}
            <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#f8fafc" font-size="12.5" font-weight="800">${z.label}</text>
            <text x="${cx}" y="${cy + 15}" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="600">${locked ? `🔒 Lv.${z.minLv}` : z.sub}</text>
          </g>
        `;
      }).join('');

      const portalsHtml = PORTALS.map((p) => {
        const z = ZONES[p.target];
        const locked = isZoneLocked(z, app);
        return `
          <g opacity="${locked ? 0.5 : 1}">
            <circle cx="${p.x}" cy="${p.y}" r="5" fill="#0f172a" stroke="${locked ? '#94a3b8' : p.color}" stroke-width="1.8" />
            <circle cx="${p.x}" cy="${p.y}" r="1.8" fill="${locked ? '#94a3b8' : p.color}" />
          </g>
        `;
      }).join('');

      let routeTarget = null;
      let isQuestRoute = false;
      if (selectedZone && selectedZone !== playerZone) {
        routeTarget = selectedZone;
        isQuestRoute = Boolean(questData.targetsByZone[selectedZone]);
      } else if (questData.primaryZone && questData.primaryZone !== playerZone) {
        routeTarget = questData.primaryZone;
        isQuestRoute = true;
      }

      const questMarkerId = `campus-arrow-quest-${mode}`;
      const navMarkerId = `campus-arrow-nav-${mode}`;
      const rData = buildRouteData(playerZone, routeTarget);
      let routeHtml = '';
      if (rData) {
        const col = isQuestRoute ? '#facc15' : '#38bdf8';
        const marker = isQuestRoute ? `url(#${questMarkerId})` : `url(#${navMarkerId})`;
        const wpHtml = rData.waypoints.map((wp) => `
          <g>
            <circle cx="${wp.x}" cy="${wp.y}" r="8.5" fill="${col}" stroke="#0f172a" stroke-width="1.5" />
            <text x="${wp.x}" y="${wp.y + 4}" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="900">${wp.num}</text>
          </g>
        `).join('');
        routeHtml = `
          <polyline points="${rData.pointsStr}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" marker-end="${marker}" class="campus-route-line" opacity="0.95" />
          ${wpHtml}
        `;
      }

      let pinsHtml = '';
      Object.values(ZONES).forEach((z) => {
        const isHere = playerZone === z.id;
        const isTarget = Boolean(questData.targetsByZone[z.id]);
        const isCompact = z.kind === 'annex';
        const basePinX = isCompact ? (z.x + z.w + 8) : (z.x + z.w - 17);
        const basePinY = isCompact ? (z.y + z.h / 2) : (z.y + 15);

        if (isTarget) {
          const qx = isHere ? (isCompact ? basePinX : basePinX - 22) : basePinX;
          const qy = (isHere && isCompact) ? (basePinY - 20) : basePinY;
          pinsHtml += `
            <g class="campus-quest-pin">
              <path d="M ${qx} ${qy + 11} L ${qx - 7} ${qy - 1} A 9 9 0 1 1 ${qx + 7} ${qy - 1} Z" fill="#facc15" stroke="#0f172a" stroke-width="1.6" />
              <text x="${qx}" y="${qy + 1.5}" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="900">!</text>
            </g>
          `;
        }
        if (isHere) {
          pinsHtml += `
            <g>
              <circle cx="${basePinX}" cy="${basePinY - 2}" r="11" fill="#38bdf8" class="campus-player-halo" />
              <path d="M ${basePinX} ${basePinY + 13} L ${basePinX - 9} ${basePinY} A 10.5 10.5 0 1 1 ${basePinX + 9} ${basePinY} Z" fill="#38bdf8" stroke="#0f172a" stroke-width="1.8" />
              <circle cx="${basePinX}" cy="${basePinY - 5}" r="3.2" fill="#0f172a" />
              <path d="M ${basePinX - 5} ${basePinY + 2.5} C ${basePinX - 5} ${basePinY - 1}, ${basePinX + 5} ${basePinY - 1}, ${basePinX + 5} ${basePinY + 2.5} Z" fill="#0f172a" />
            </g>
          `;
        }
      });

      const sel = ZONES[selectedZone] || ZONES[playerZone];
      const locked = isZoneLocked(sel, app);
      const taskList = questData.targetsByZone[sel.id] || [];
      const teleKey = TELEPORT_TARGETS[sel.id];
      const teleMinLv = getTeleportMinLevel(sel.id);
      const teleLocked = Boolean(teleKey) && isTeleportLocked(sel.id, app);
      const curPlayerLv = (app && app.playerData && Number(app.playerData.level)) || 1;

      let footerRightHtml = '';
      if (mode === 'teleport') {
        if (sel.id === playerZone) {
          footerRightHtml = `<span class="campus-teleport-blocked-hint">📍 현재 위치한 구역입니다 (다른 구역을 선택하세요)</span>`;
        } else if (!teleKey) {
          footerRightHtml = `<span class="campus-teleport-blocked-hint">🚫 순간이동 불가 구역 (직접 이동 전용)</span>`;
        } else if (teleLocked) {
          const needMemorialRaids = (sel.id === 'memorial' && curPlayerLv >= teleMinLv && isMemorialRaidLocked(app));
          footerRightHtml = needMemorialRaids
            ? `<span class="campus-teleport-blocked-hint">🔒 순간이동 불가 · 케르베로스 &amp; 기말고사 파멸신 토벌 필요</span>`
            : `<span class="campus-teleport-blocked-hint">🔒 순간이동 불가 · Lv.${teleMinLv} 이상 필요 (현재 Lv.${curPlayerLv})</span>`;
        } else {
          footerRightHtml = `
            <button type="button" id="btn-campus-teleport-execute" class="btn-campus-teleport-go" data-teleport-target="${teleKey}">
              🌀 ${escapeHtml(sel.shortName)}(으)로 순간이동 (1장 소모)
            </button>
          `;
        }
      } else {
        footerRightHtml = `<span class="campus-route-text">경로: <b>${escapeHtml(sel.route)}</b></span>`;
      }

      containerEl.innerHTML = `
        <svg viewBox="0 0 760 338" class="campus-map-svg" role="img" aria-label="숭실중학교 캠퍼스">
          <defs>
            <marker id="${questMarkerId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#facc15" />
            </marker>
            <marker id="${navMarkerId}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          <rect x="6" y="8" width="498" height="322" rx="14" fill="rgba(15, 23, 42, 0.55)" stroke="#334155" stroke-width="1" />
          <path d="M 96 256 L 102 256 L 102 74 L 200 74 L 200 66" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" opacity="0.55" />
          <line x1="55" y1="194" x2="55" y2="202" stroke="#0ea5e9" stroke-width="2.2" />
          <rect x="106" y="84" width="284" height="234" rx="16" fill="rgba(15, 23, 42, 0.72)" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 3" />
          <text x="116" y="77" fill="#94a3b8" font-size="12" font-weight="700">🌳 운동장</text>

          <line x1="96" y1="256" x2="106" y2="256" stroke="#475569" stroke-width="2.2" />
          <line x1="390" y1="110" x2="398" y2="110" stroke="#475569" stroke-width="2.2" />
          <line x1="390" y1="290" x2="398" y2="290" stroke="#475569" stroke-width="2.2" />
          <path d="M 390 199 L 496 199 L 496 298 L 524 298" fill="none" stroke="#475569" stroke-width="2" stroke-dasharray="4 3" />
          <text x="444" y="190" text-anchor="middle" fill="#94a3b8" font-size="12">본관 통로</text>

          <polygon points="514,84 633,56 752,84" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
          <text x="646" y="77" text-anchor="middle" fill="#cbd5e1" font-size="12" font-weight="700">🏫 본관</text>
          <rect x="518" y="84" width="230" height="238" rx="8" fill="rgba(15, 23, 42, 0.72)" stroke="#475569" stroke-width="1.5" />

          <rect x="524" y="90" width="30" height="226" rx="5" fill="#1e293b" stroke="#475569" stroke-width="1.2" stroke-dasharray="3 3" />
          <text x="539" y="108" text-anchor="middle" fill="#cbd5e1" font-size="13">🛗</text>
          <line x1="539" y1="116" x2="539" y2="306" stroke="#475569" stroke-width="1.2" stroke-dasharray="2 3" />

          <g>${zonesHtml}</g>
          <g pointer-events="none">${portalsHtml}</g>
          <g pointer-events="none">${routeHtml}</g>
          <g pointer-events="none">${pinsHtml}</g>
        </svg>

        <div class="campus-map-footer">
          <div class="campus-map-footer-left">
            <span class="campus-zone-info">${escapeHtml(sel.info)}</span>
            ${playerZone === sel.id ? '<span class="campus-badge-here">📍 현재 위치</span>' : ''}
            ${mode === 'teleport' && teleLocked ? `<span class="campus-badge-lock">🔒 ${sel.id === 'memorial' && curPlayerLv >= teleMinLv && isMemorialRaidLocked(app) ? '케르베로스·파멸신 토벌 필요' : `순간이동 Lv.${teleMinLv} 필요`}</span>` : (locked ? `<span class="campus-badge-lock">🔒 ${sel.id === 'memorial' && curPlayerLv >= sel.minLv && isMemorialRaidLocked(app) ? '케르베로스·파멸신 토벌 필요' : `Lv.${sel.minLv} 필요`}</span>` : '')}
            ${taskList.map((t) => `<span class="campus-badge-quest">❗ ${escapeHtml(t)}</span>`).join('')}
          </div>
          <div class="campus-map-footer-right">
            ${footerRightHtml}
          </div>
        </div>
      `;

      containerEl.querySelectorAll('.campus-zone-hit').forEach((el) => {
        el.addEventListener('click', () => {
          const clickedZone = el.getAttribute('data-zone');
          if (!clickedZone || !ZONES[clickedZone]) return;
          if (window.AudioManager && window.AudioManager.playSelect) {
            window.AudioManager.playSelect();
          }

          if (mode === 'teleport' && hasExplicitSelection && selectedZone === clickedZone && clickedZone !== playerZone && TELEPORT_TARGETS[clickedZone] && !isTeleportLocked(clickedZone, app) && onTeleport) {
            onTeleport(TELEPORT_TARGETS[clickedZone]);
            return;
          }

          hasExplicitSelection = true;
          selectedZone = clickedZone;
          paint();
        });
      });

      const btnTeleportGo = containerEl.querySelector('#btn-campus-teleport-execute');
      if (btnTeleportGo && onTeleport) {
        btnTeleportGo.addEventListener('click', () => {
          const target = btnTeleportGo.getAttribute('data-teleport-target');
          if (target) onTeleport(target);
        });
      }
    };

    paint();
    return { playerZone, questData };
  }

  window.CampusMapUI = {
    ZONES,
    TELEPORT_TARGETS,
    TELEPORT_MIN_LEVEL,
    getPlayerZoneId,
    getActiveQuestTargets,
    render
  };
})();
