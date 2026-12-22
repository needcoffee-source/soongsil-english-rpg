const fs = require('fs');
const path = require('path');
const vm = require('vm');
const XLSX = require('xlsx');

const ROOT_DIR = path.join(__dirname, '..');

function loadLiveGameData() {
  const serverSrc = fs.readFileSync(path.join(ROOT_DIR, 'server.js'), 'utf8');
  const itemMatch = serverSrc.match(/const ALL_GAME_ITEMS\s*=\s*(\{[\s\S]*?\n\});/);
  const allItems = itemMatch ? vm.runInNewContext('(' + itemMatch[1] + ')') : {};

  let codexById = {};
  try {
    const codexSrc = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'codex_data.js'), 'utf8');
    const cCtx = { window: {} };
    vm.runInNewContext(codexSrc + '\n;window.__CODEX = typeof ITEM_CODEX_DATABASE !== "undefined" ? ITEM_CODEX_DATABASE : window.ITEM_CODEX_DATABASE;', cCtx);
    const list = Array.isArray(cCtx.window.__CODEX) ? cCtx.window.__CODEX : [];
    list.forEach((entry) => { if (entry && entry.id) codexById[entry.id] = entry; });
  } catch (_) {}

  let recipes = [];
  try {
    recipes = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'data', 'craft_recipes.json'), 'utf8'));
  } catch (_) {}

  let worldData = null;
  try {
    const worldSrc = fs.readFileSync(path.join(ROOT_DIR, 'public', 'js', 'world.js'), 'utf8');
    const wCtx = { window: {} };
    vm.runInNewContext(worldSrc + '\n;window.__WD = typeof WORLD_DATA !== "undefined" ? WORLD_DATA : window.WORLD_DATA;', wCtx);
    worldData = wCtx.window.__WD || null;
  } catch (_) {}

  return { allItems, codexById, recipes, worldData };
}

function formatItemStats(it, codex) {
  const meta = (it && it.meta) || {};
  const parts = [];
  if (meta.stats) {
    if (meta.stats.atk) parts.push(`ATK +${meta.stats.atk}`);
    if (meta.stats.def) parts.push(`DEF +${meta.stats.def}`);
    if (meta.stats.hp) parts.push(`HP +${meta.stats.hp}`);
  }
  if (meta.heal) parts.push(`HP +${meta.heal} 회복`);
  if (meta.expGain) parts.push(`EXP +${meta.expGain}`);
  if (meta.requiredLevel || meta.reqLevel) parts.push(`Lv.${meta.requiredLevel || meta.reqLevel}+`);
  if (parts.length > 0) return parts.join(', ');
  if (codex && codex.effect) return codex.effect;
  return meta.effect || '-';
}

function formatCategory(meta) {
  const t = (meta && meta.type) || 'material';
  if (t === 'equipment') return '장비';
  if (t === 'consumable') return '소비품';
  if (t === 'quest') return '퀘스트/특수';
  return '재료';
}

function formatSlot(meta) {
  const slotMap = {
    weapon: '무기 (Weapon)',
    helmet: '투구 (Helmet)',
    armor: '갑옷 (Armor)',
    shoes: '신발 (Shoes)',
    accessory: '장신구 (Accessory)',
    consumable: '소비품'
  };
  const s = meta && meta.slot;
  if (s && slotMap[s]) return slotMap[s];
  if (meta && meta.type === 'quest') return '특수/열쇠';
  return '재료/기타';
}

function buildItemDropWorkbook() {
  const wb = XLSX.utils.book_new();
  const { allItems, codexById, recipes, worldData } = loadLiveGameData();

  // ==========================================
  // SHEET 1: 전체 아이템 종합 도감 (서버 ALL_GAME_ITEMS + 도감 100% 실시간 동기화)
  // ==========================================
  const itemHeaders = [
    '아이템 코드 (ID)',
    '아이콘',
    '아이템 이름 (한글)',
    '대분류',
    '슬롯 (장착부위)',
    '효과 및 스펙 (Stats & Effects)',
    '주요 획득 경로 (드랍 / 제작 / 교환)',
    '비고 및 게임 내 용도'
  ];

  const fallbackSources = {
    item_soongsil_secret_gem: '비밀 보물상자 희귀 획득 (3% 확률) · 2층 도서관 마력 교환소 사용',
    equip_elevator_pass: '👾 가죽 골렘 토벌 100% 확정 지급',
    item_cafeteria_key: '6층 교무실 퀘스트 / 교사 지급',
    item_gym_key: '6층 교무실 20번 자리 2학년 체육선생님 퀘스트',
    item_golem_weakness_scroll: '1학년 2반 한강우 NPC 퀘스트',
    equip_vintage_armband: '2004 타임캡슐 발굴 & 교감선생님 히든 퀘스트'
  };

  const itemRows = Object.entries(allItems).map(([id, it]) => {
    const codex = codexById[id] || null;
    const meta = (it && it.meta) || {};
    const source = (codex && codex.source) || fallbackSources[id] || (meta.type === 'quest' ? '퀘스트 진행 획득' : '필드 / 제작 / 상점');
    const note = (codex && codex.recipe)
      ? `제작/교환: ${codex.recipe}`
      : (meta.effect || (codex && codex.tierBadge) || '-');
    return [
      id,
      it.icon || '',
      it.name || id,
      formatCategory(meta),
      formatSlot(meta),
      formatItemStats(it, codex),
      source,
      note
    ];
  });

  const wsItems = XLSX.utils.aoa_to_sheet([itemHeaders, ...itemRows]);
  wsItems['!cols'] = [
    { wch: 28 }, { wch: 6 }, { wch: 24 }, { wch: 12 },
    { wch: 18 }, { wch: 34 }, { wch: 46 }, { wch: 44 }
  ];
  XLSX.utils.book_append_sheet(wb, wsItems, '전체아이템도감');

  // ==========================================
  // SHEET 2: 필드 몬스터 스펙 & 드랍 테이블 (world.js 실시간 동기화)
  // ==========================================
  const fieldHeaders = [
    '필드 구역',
    '몬스터 이름',
    '등급/구분',
    '문제 출제 단원',
    'HP',
    'ATK',
    'DEF',
    '오답 반격 피해',
    '처치 골드',
    '처치 EXP',
    '재료 / 소비품 드랍',
    '희귀 / 완제품 드랍',
    '리스폰'
  ];

  const zoneMeta = [
    {
      path: ['playground', 'basketballMonsters'],
      zone: '지상 농구장 (Lv.3~6)',
      unit: '5단원 (Lesson 5)',
      matDrop: (m) => `🏀 농구공 가죽 ${m.leatherMin || 1}~${m.leatherMax || 2}개 (75%)\n🌼 개나리 꽃잎 (20%)\n🧪 빨간 물약 (15%)`,
      rareDrop: (m) => m.type === 'elite' ? '🥋 가죽갑옷 (8%)\n👟 가죽 운동화 (15%)' : '-'
    },
    {
      path: ['playground', 'futsalMonsters'],
      zone: '지상 풋살장 (Lv.5~7)',
      unit: '6단원 (Lesson 6)',
      matDrop: (m) => `⚽ 풋살공 가죽 ${m.leatherMin || 1}~${m.leatherMax || 3}개 (75%)\n🌼 개나리 꽃잎 (20%)\n🧪 빨간 물약 (15%)`,
      rareDrop: (m) => m.type === 'elite' ? '⛑️ 가죽투구 (8%)\n🗡️ 가죽 세이버 (5%)\n👟 가죽 운동화 (15%)' : '-'
    },
    {
      path: ['classroom_history', 'historyMonsters'],
      zone: '숭실역사관 (Lv.8~10)',
      unit: '5~6단원',
      matDrop: () => '🏛️ 숭실 역사의 정수 1~2개 (70%)\n💎 꺾이지 않는 사명석 (35%)\n🧪 빨간/주홍 물약 (18%)',
      rareDrop: () => '👟 1897 헤리티지 부츠 (5%)'
    },
    {
      path: ['classroom_cafeteria', 'cafeteriaMonsters'],
      zone: '학생 급식실 (Lv.10~12)',
      unit: '7단원 (Lesson 7)',
      matDrop: (m) => m.isStudent ? '퀘스트 진정 대상 (일반 드랍 없음)' : '🍱 정제된 영양의 정수 1~2개 (65%)\n✨ 특수 강화 스텐 조각 (35%)\n🧪 빨/주/맑은 물약 (20%)',
      rareDrop: () => '-'
    },
    {
      path: ['classroom_gym', 'gymMonsters'],
      zone: '체육관 실내 (Lv.12~15)',
      unit: '8단원 (Lesson 8)',
      matDrop: (m) => `🏵️ 황금 월계수 잎 1개 (${m.type === 'elite' ? '25%' : '15%'})\n🧪 초소형 EXP 물약 (25%)\n🧪 빨/주/맑은 물약 (20%)`,
      rareDrop: (m) => m.type === 'elite' ? '👟 불멸의 에어 농구화 (5% · 엘리트 전용)' : '-'
    },
    {
      path: ['playground_memorial', 'memorialMonsters'],
      zone: '100주년 기념관 언덕 (Lv.15~20)',
      unit: '불규칙동사 (객/주 1:1)',
      matDrop: (m) => `🏛️ 백년 대리석 조각 ${m.type === 'elite' ? '1~2개' : '1개'} (25%)\n🧪 초소형 EXP 물약 (25%)\n🧪 빨/주/맑은 물약 (20%)`,
      rareDrop: (m) => {
        const coin = m.type === 'elite' ? '15%' : (m.type === 'advanced' ? '10%' : '5%');
        const scr = m.type === 'elite' ? '20%' : (m.type === 'advanced' ? '15%' : '10%');
        return `💰 백년 기념 주화 150G (${coin})\n📜 주문서 랜덤 1종 (${scr})`;
      }
    }
  ];

  const typeLabel = { regular: '일반', mid: '중급', advanced: '상급', elite: '엘리트' };
  const fieldRows = [];
  if (worldData) {
    zoneMeta.forEach((zm) => {
      const arr = worldData[zm.path[0]] && worldData[zm.path[0]][zm.path[1]];
      if (!Array.isArray(arr)) return;
      const grouped = new Map();
      arr.forEach((m) => {
        if (!grouped.has(m.name)) grouped.set(m.name, { ...m, count: 1 });
        else grouped.get(m.name).count += 1;
      });
      for (const m of grouped.values()) {
        fieldRows.push([
          zm.zone,
          `${m.icon || ''} ${m.name} (${m.count}마리)`.trim(),
          typeLabel[m.type] || m.type || '일반',
          zm.unit,
          m.maxHp || m.hp || 0,
          m.atk || 0,
          m.def || 0,
          m.counterDmg ? `${m.counterDmg} HP` : '-',
          `${m.goldReward || 0} G`,
          `${m.expReward || 0} EXP`,
          zm.matDrop(m),
          zm.rareDrop(m),
          `${m.respawnSec || 15}초`
        ]);
      }
    });
  }

  const wsField = XLSX.utils.aoa_to_sheet([fieldHeaders, ...fieldRows]);
  wsField['!cols'] = [
    { wch: 24 }, { wch: 28 }, { wch: 10 }, { wch: 16 },
    { wch: 8 }, { wch: 8 }, { wch: 8 }, { wch: 12 },
    { wch: 10 }, { wch: 11 }, { wch: 36 }, { wch: 30 }, { wch: 10 }
  ];
  XLSX.utils.book_append_sheet(wb, wsField, '필드_몬스터드랍');

  // ==========================================
  // SHEET 3: 보스 레이드 & 중간보스 전리품 테이블 (최신 밸런스 반영)
  // ==========================================
  const bossHeaders = [
    '보스 몬스터 이름',
    '등장 구역 / 출제 범위',
    '보스 스펙 (HP / ATK / DEF)',
    '토벌 기본 보상 (골드 / EXP)',
    '공통 / 소비품 확정 보상',
    '고유 전리품 및 확률 드랍',
    '진행 해금 효과 및 비고'
  ];

  const bossRows = [
    [
      '👾 가죽 골렘',
      '1학년 2반 교실 · 1~4단원',
      'HP 2000 / ATK 35 / DEF 14',
      '🪙 +50G, 🌟 +100 EXP',
      '빨간/주홍 물약 2~3개 확정\n개나리 반지 15%',
      '• 🥋 질긴 보스의 가죽 1~2개 (100%)\n• 🪪 엘리베이터 작동권 (100% 확정)\n• 1티어 나무장비 1종 (25%)\n• 👟 삼디다스 실내화 (15%) / 가죽 운동화 (5%)',
      '1차 관문 보스: 토벌 시 중앙 엘리베이터 해금 → 지상 운동장 진출'
    ],
    [
      '🐲 숭실 청동 드래곤',
      '축구장 서쪽 골대 · 1~4단원',
      'HP 3300 / ATK 45 / DEF 15',
      '🪙 +250G, 🌟 +400 EXP',
      '빨간/주홍 물약 2~3개 + 주홍 물약 x2 + 맑은 물약 x1 확정\n개나리 반지 15%',
      '• ❤️‍🔥 청동 드래곤의 심장 1~2개 (100% 가중치)\n• 👟 가죽 운동화 (25%) / 삼디다스 실내화 (25%)\n• 2티어 가죽장비 완제품 1종 (20%)',
      '3티어 청동 장비 핵심 재료(심장) 파밍 보스'
    ],
    [
      '😈 중간고사 대마왕',
      '축구장 서쪽 골대 · 1~5단원',
      'HP 6000 / ATK 86 / DEF 28',
      '🪙 +450G, 🌟 +750 EXP',
      '빨간/주홍 물약 2~3개 + 주홍 물약 x3 + 맑은 물약 x2 확정\n개나리 반지 15%',
      '• 💯 백점만점 시험지 x1 (100% · 호칭 교환)\n• 🍂 황금 은행잎 1~3개 (100% 가중치)\n• 3티어 청동장비 완제품 1종 (25%)',
      '청동 장비 보충 + [📚 시험의 제왕] 호칭 재료 획득'
    ],
    [
      '🐕 수행평가 3두마수 케르베로스',
      '축구장 서쪽 골대 · 1~6단원',
      'HP 8000 / ATK 93 / DEF 28',
      '🪙 +550G, 🌟 +900 EXP',
      '빨간/주홍 물약 2~3개 + 맑은 물약 3~5개(가중치) + 순간이동 주문서 x1\n개나리 반지 15%',
      '• 📜 A+ 만점 수행평가지 x1 (100%)\n• 🍂 황금 은행잎 x1 (100%)\n• 🏛️ 숭실 역사의 정수 3~7개 (100% 가중치)\n• 💎 꺾이지 않는 사명석 2~5개 (100% 가중치)\n• 👟 가죽 운동화 (15%) / 삼디다스 실내화 (20%)',
      '4티어(역사관) 재료 집중 공급 + 기말고사 파멸신과 함께 토벌 시 100주년 언덕 해금'
    ],
    [
      '💀 기말고사 파멸신',
      '축구장 서쪽 골대 · 5~8단원',
      'HP 10000 / ATK 105 / DEF 35',
      '🪙 +700G, 🌟 +1200 EXP',
      '빨간/주홍 물약 2~3개 + 순간이동 주문서 1~3개(가중치)\n개나리 반지 15%',
      '• 🍂 황금 은행잎 x1 (100%)\n• 🍱 정제된 영양의 정수 4~8개 (100% 가중치)\n• ✨ 특수 강화 스텐 조각 3~6개 (100% 가중치)\n• 👟 1897 헤리티지 부츠 (15%)\n• 🍂 합심의 황금 은행잎 부적 (10%)',
      '5티어(급식실) 재료 집중 공급 + 케르베로스와 함께 토벌 시 100주년 언덕 해금'
    ],
    [
      '🗿 백년의 대리석 수호거상 (중간보스)',
      '100주년 기념관 평지 광장 (매시 :30~:50, Lv.20+)',
      'HP 1000 / ATK 105 / DEF 55 (제한 3분)',
      '초회: 🪙 500G, 🌟 1000 EXP\n2회차~: 🪙 150G, 🌟 300 EXP',
      '선착순 1명 토벌 시 소멸 (출현당 1회 도전)',
      '• 🏛️ 백년 대리석 조각: 초회 3개 확정 / 2회차~ 랜덤\n• 💰 백년 기념 주화 x2 (매각 150G)\n• 🏛️ [백년의 수호자] 호칭 해금',
      '100주년 기념관 언덕 정예 솔로 중간보스 (강화 핵심 재료 공급)'
    ],
    [
      '🦥 방학 직전 나태신',
      '축구장 서쪽 골대 · 1~8단원 + 불규칙동사 혼합',
      'HP 15000 / ATK 120 / DEF 35 (제한 4분, 턴 10~15초)',
      '🪙 +1000G, 🌟 +1800 EXP',
      '시즌 1 피날레 특별 이벤트 보스 (물약/장비 드랍 없음)',
      '• 🐤 오리튜브 워터파크 특수 기믹 + 피날레 축포 연출',
      '시즌 1 최종 피날레 보스 (컴싸 마법봉은 2층 도서관 마력 교환소 전용)'
    ]
  ];

  const wsBoss = XLSX.utils.aoa_to_sheet([bossHeaders, ...bossRows]);
  wsBoss['!cols'] = [
    { wch: 30 }, { wch: 34 }, { wch: 30 }, { wch: 26 },
    { wch: 36 }, { wch: 48 }, { wch: 44 }
  ];
  XLSX.utils.book_append_sheet(wb, wsBoss, '보스레이드_전리품');

  // ==========================================
  // SHEET 4: 제작대 조합 레시피 (data/craft_recipes.json 100% 실시간 동기화)
  // ==========================================
  const craftHeaders = [
    '레시피 ID',
    '제작 결과물',
    '아이콘',
    '분류',
    '장착 부위',
    '능력치 및 스펙',
    '소모 골드',
    '필요 재료 1',
    '필요 재료 2',
    '필요 재료 3',
    '필요 재료 4'
  ];

  const craftRows = (Array.isArray(recipes) ? recipes : []).map((r) => {
    const out = r.result || r.output || {};
    const outId = out.item || '';
    const outCanon = allItems[outId] || {};
    const outMeta = out.meta || outCanon.meta || {
      type: out.type || r.category,
      slot: out.slot,
      stats: out.stats,
      heal: out.heal,
      expGain: out.expGain,
      requiredLevel: out.requiredLevel,
      effect: out.effect
    };
    const ingList = Array.isArray(r.requiredItems) ? r.requiredItems
      : (Array.isArray(r.ingredients) ? r.ingredients : []);
    const ingStrs = ingList.map((ing) => {
      const ic = allItems[ing.item] || {};
      return `${ic.icon || ''} ${ic.name || ing.name || ing.item} x${ing.count}개`.trim();
    });
    while (ingStrs.length < 4) ingStrs.push('-');
    const goldVal = (r.requiredGold !== undefined) ? r.requiredGold : (r.goldCost || 0);
    return [
      r.id || '',
      out.name || outCanon.name || r.name || outId,
      out.icon || outCanon.icon || r.icon || '',
      formatCategory(outMeta),
      formatSlot(outMeta),
      formatItemStats({ meta: outMeta }, codexById[outId]),
      `${goldVal} Gold`,
      ingStrs[0],
      ingStrs[1],
      ingStrs[2],
      ingStrs[3]
    ];
  });

  const wsCraft = XLSX.utils.aoa_to_sheet([craftHeaders, ...craftRows]);
  wsCraft['!cols'] = [
    { wch: 24 }, { wch: 24 }, { wch: 6 }, { wch: 10 },
    { wch: 16 }, { wch: 30 }, { wch: 12 },
    { wch: 26 }, { wch: 26 }, { wch: 26 }, { wch: 26 }
  ];
  XLSX.utils.book_append_sheet(wb, wsCraft, '제작대_조합레시피');

  // ==========================================
  // SHEET 5: 강화 · 마력 교환소 · 1~5티어 성장 밸런스
  // ==========================================
  const balanceHeaders = [
    '구분 / 시스템',
    '세부 항목',
    '체력 (HP)',
    '공격력 (ATK)',
    '방어력 (DEF)',
    '핵심 조건 / 비용 / 확률',
    '권장 도전 목표 및 비고'
  ];

  const balanceRows = [
    ['1티어 나무 풀세트', '나무검 + 나무투구 + 나무갑옷', 'HP +40', 'ATK +15', 'DEF +20', '단단한 목재 + 소액 골드', '가죽 골렘 도전 (1학년 2반)'],
    ['2티어 가죽 풀세트', '가죽세이버 + 가죽투구 + 가죽갑옷', 'HP +48', 'ATK +22', 'DEF +27', '보스 가죽 + 농구/풋살 가죽', '청동 드래곤 & 풋살장 사냥'],
    ['3티어 청동 풀세트', '청동검 + 청동투구 + 청동갑옷', 'HP +60', 'ATK +30', 'DEF +34', '청동 심장 + 개나리 꽃잎', '중간고사 대마왕 & 케르베로스 & 역사관'],
    ['4티어 헤리티지 풀세트', '헤리티지 소드/투구/갑옷/부츠', 'HP +120', 'ATK +51', 'DEF +51', '숭실 역사의 정수 + 사명석 + 목재/허브', '학생 급식실 & 기말고사 파멸신'],
    ['5티어 불멸 풀세트', '불멸 대검/투구/갑옷/에어 농구화', 'HP +155', 'ATK +68', 'DEF +63', '영양의 정수 + 스텐 조각 + 목재/허브 (Lv.12~15+)', '실내 체육관 & 100주년 언덕 & 나태신'],
    ['💎 2층 도서관 마력 교환소', '🖊️ 컴싸 마법봉 (5티어 무기)', 'HP +30', 'ATK +60', 'DEF +5', '💎 신비한 마력 조각 1개 교환 (획득률 3%, Lv.12+)', '강화 가능 무기(최대 +9강) · 교환 완료 후 중복 불가'],
    ['💎 2층 도서관 마력 교환소', '❄️ 프리즘 크리스탈 전설 오라', '-', '-', '-', '💎 신비한 마력 조각 1개 영구 해금', '장비창(E)에서 캐릭터/발밑 오라 개별 ON/OFF'],
    ['🔥 100주년 언덕 장비 강화대', '강화 대상: 불멸의 열정 대검 / 컴싸 마법봉', '-', '단계당 ATK +1 (최대 +9)', '-', '불규칙동사 주관식 정답 후 도전 (오답 시 재료 소모 · 실패 시 파괴/하락 없음)', '+1~+5강 일반 연출 / +6~+9강 신화 망치 연출'],
    ['🔥 강화 확률표 (+1~+5강)', '+1 / +2 / +3 / +4 / +5강', '-', '+1 ~ +5 ATK', '-', '대리석 1/2/3/4/5개 · 성공 100% / 90% / 80% / 70% / 60%', '인게임에서는 확률 비공개(강화 단계만 표시)'],
    ['🔥 강화 확률표 (+6~+9강)', '+6 / +7 / +8 / +9강', '-', '+6 ~ +9 ATK', '-', '대리석 6/7/8/9개 · 성공 50% / 35% / 20% / 10%', '백년의 대리석 수호거상 & 언덕길 파밍 엔드콘텐츠']
  ];

  const wsBalance = XLSX.utils.aoa_to_sheet([balanceHeaders, ...balanceRows]);
  wsBalance['!cols'] = [
    { wch: 24 }, { wch: 32 }, { wch: 12 }, { wch: 18 },
    { wch: 12 }, { wch: 48 }, { wch: 44 }
  ];
  XLSX.utils.book_append_sheet(wb, wsBalance, '강화_마력교환_성장밸런스');

  return wb;
}

function generateItemDropsExcel() {
  const wb = buildItemDropWorkbook();

  const targets = [
    path.join(ROOT_DIR, '숭실중_영어RPG_아이템획득경로_드랍테이블.xlsx'),
    path.join(ROOT_DIR, 'soongsil_rpg_item_drops_catalog.xlsx'),
    path.join(ROOT_DIR, 'scripts', '숭실중_영어RPG_아이템획득경로_드랍테이블.xlsx'),
    path.join(ROOT_DIR, 'public', 'downloads', 'soongsil_rpg_item_drops_catalog.xlsx')
  ];

  console.log('[Excel Generation] Successfully generated:');
  targets.forEach((outPath, idx) => {
    const dir = path.dirname(outPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    XLSX.writeFile(wb, outPath);
    console.log(`  ${idx + 1}.`, outPath);
  });
}

module.exports = {
  buildItemDropWorkbook,
  generateItemDropsExcel
};

if (require.main === module) {
  generateItemDropsExcel();
}
