// =========================================================================
// 📖 숭실백과사전 MASTER DATABASE (아이템 능력치 및 획득처 사전)
// =========================================================================
var ITEM_CODEX_DATABASE = window.ITEM_CODEX_DATABASE = [
  // 1. Weapons & Armor (무기·방어구 16종 - 1~5티어 순 정렬)
  {
    id: 'equip_wood_sword',
    name: '나무검',
    icon: '🗡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '1티어 무기',
    tierColor: '#854d0e',
    effect: '공격력 +15',
    source: '7층 장비 제작대',
    recipe: '단단한 목재'
  },
  {
    id: 'equip_wood_helmet',
    name: '나무투구',
    icon: '🪖',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '1티어 투구',
    tierColor: '#854d0e',
    effect: '방어력 +8, 체력 +12',
    source: '7층 장비 제작대',
    recipe: '단단한 목재'
  },
  {
    id: 'equip_wood_armor',
    name: '나무갑옷',
    icon: '🛡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '1티어 갑옷',
    tierColor: '#854d0e',
    effect: '방어력 +12, 체력 +10',
    source: '7층 장비 제작대',
    recipe: '단단한 목재'
  },
  {
    id: 'equip_leather_sword',
    name: '가죽손잡이 세이버',
    icon: '🗡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '2티어 무기',
    tierColor: '#b45309',
    effect: '공격력 +22',
    source: '7층 장비 제작대 (Lv.3+)',
    recipe: '보스 가죽 · 농구공·풋살공 가죽'
  },
  {
    id: 'equip_leather_helmet',
    name: '가죽투구',
    icon: '⛑️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '2티어 투구',
    tierColor: '#b45309',
    effect: '방어력 +12, 체력 +16',
    source: '7층 장비 제작대 (Lv.3+)',
    recipe: '보스 가죽 · 풋살공 가죽'
  },
  {
    id: 'equip_leather_armor',
    name: '가죽갑옷',
    icon: '🥋',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '2티어 갑옷',
    tierColor: '#b45309',
    effect: '방어력 +15, 체력 +14',
    source: '7층 장비 제작대 (Lv.3+)',
    recipe: '보스 가죽 · 농구공 가죽'
  },
  {
    id: 'equip_bronze_sword',
    name: '청동검',
    icon: '⚔️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '3티어 무기',
    tierColor: '#047857',
    effect: '공격력 +30',
    source: '7층 장비 제작대 (Lv.5+)',
    recipe: '청동 드래곤의 심장 · 개나리'
  },
  {
    id: 'equip_bronze_helmet',
    name: '청동투구',
    icon: '🪖',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '3티어 투구',
    tierColor: '#047857',
    effect: '방어력 +14, 체력 +20',
    source: '7층 장비 제작대 (Lv.5+)',
    recipe: '청동 드래곤의 심장 · 개나리'
  },
  {
    id: 'equip_bronze_armor',
    name: '청동갑옷',
    icon: '🛡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '3티어 갑옷',
    tierColor: '#047857',
    effect: '방어력 +20, 체력 +18',
    source: '7층 장비 제작대 (Lv.5+)',
    recipe: '청동 드래곤의 심장 · 개나리'
  },
  {
    id: 'equip_heritage_blade',
    name: '1897 숭실 헤리티지 소드',
    icon: '⚔️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '4티어 무기',
    tierColor: '#6366f1',
    effect: '공격력 +45',
    source: '숭실역사관 신비한 제단 (Lv.10+)',
    recipe: '역사관 재료 · 목재 · 허브'
  },
  {
    id: 'equip_heritage_helmet',
    name: '1897 숭실 헤리티지 투구',
    icon: '👑',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '4티어 투구',
    tierColor: '#6366f1',
    effect: '방어력 +20, 체력 +25',
    source: '숭실역사관 신비한 제단 (Lv.10+)',
    recipe: '역사관 재료 · 목재 · 허브'
  },
  {
    id: 'equip_heritage_armor',
    name: '1897 숭실 헤리티지 갑옷',
    icon: '🛡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '4티어 갑옷',
    tierColor: '#6366f1',
    effect: '방어력 +25, 체력 +23',
    source: '숭실역사관 신비한 제단 (Lv.10+)',
    recipe: '역사관 재료 · 목재 · 허브'
  },
  {
    id: 'equip_immortal_blade',
    name: '불멸의 열정 대검',
    icon: '⚔️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '5티어 무기',
    tierColor: '#dc2626',
    effect: '공격력 +60',
    source: '숭실역사관 신비한 제단 (Lv.15+)',
    recipe: '급식실 재료 · 목재 · 허브'
  },
  {
    id: 'equip_immortal_helmet',
    name: '불멸의 열정 투구',
    icon: '👑',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '5티어 투구',
    tierColor: '#dc2626',
    effect: '방어력 +25, 체력 +30',
    source: '숭실역사관 신비한 제단 (Lv.15+)',
    recipe: '급식실 재료 · 목재 · 허브'
  },
  {
    id: 'equip_immortal_armor',
    name: '불멸의 열정 갑옷',
    icon: '🛡️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '5티어 갑옷',
    tierColor: '#dc2626',
    effect: '방어력 +30, 체력 +30',
    source: '숭실역사관 신비한 제단 (Lv.15+)',
    recipe: '급식실 재료 · 목재 · 허브'
  },
  {
    id: 'equip_omr_wand',
    name: '컴싸 마법봉',
    icon: '🖊️',
    category: 'weapon_armor', subCategory: 'weapon_armor',
    tierBadge: '5티어 무기',
    tierColor: '#7e22ce',
    effect: '공격력 +60, 방어력 +5, 체력 +20',
    source: '2층 도서관 마력 교환소 (신비한 마력 조각 · Lv.15+)'
  },

  // 2. Shoes (신발 5종 - 1~5티어 순 정렬)
  {
    id: 'equip_shoes_samdidas',
    name: '삼디다스 실내화',
    icon: '👟',
    category: 'shoes', subCategory: 'shoes',
    tierBadge: '1티어 신발',
    tierColor: '#059669',
    effect: '공격력 +2, 방어력 +2, 체력 +10',
    source: '호칭 교환소 특별 교환'
  },
  {
    id: 'equip_leather_shoes',
    name: '날렵한 가죽 운동화',
    icon: '👟',
    category: 'shoes', subCategory: 'shoes',
    tierBadge: '2티어 신발',
    tierColor: '#b45309',
    effect: '공격력 +3, 방어력 +3, 체력 +10',
    source: '농구장 · 풋살장 몬스터 사냥 (Lv.3+)'
  },
  {
    id: 'equip_bronze_shoes',
    name: '청동 스파이크',
    icon: '👟',
    category: 'shoes', subCategory: 'shoes',
    tierBadge: '3티어 신발',
    tierColor: '#047857',
    effect: '공격력 +5, 방어력 +5, 체력 +10',
    source: '숭실역사관 비밀 보상 (Lv.5+)'
  },
  {
    id: 'equip_heritage_boots',
    name: '1897 숭실 헤리티지 부츠',
    icon: '👟',
    category: 'shoes', subCategory: 'shoes',
    tierBadge: '4티어 신발',
    tierColor: '#6366f1',
    effect: '공격력 +6, 방어력 +6, 체력 +15',
    source: '숭실역사관 몬스터 (Lv.10+)'
  },
  {
    id: 'equip_immortal_shoes',
    name: '불멸의 에어 농구화',
    icon: '👟',
    category: 'shoes', subCategory: 'shoes',
    tierBadge: '5티어 신발',
    tierColor: '#dc2626',
    effect: '공격력 +8, 방어력 +8, 체력 +20',
    source: '체육관 실내 몬스터 사냥 (Lv.15+)'
  },

  // 3. Accessories (장신구 4종)
  {
    id: 'equip_forsythia_ring',
    name: '성실의 개나리 반지',
    icon: '🌼',
    category: 'accessory', subCategory: 'accessory',
    tierBadge: '교화 장신구',
    tierColor: '#a16207',
    effect: '공격력 +10, 방어력 +5, 체력 +10',
    source: '7층 장신구 세공대 (Lv.5+)',
    recipe: '개나리 꽃잎'
  },
  {
    id: 'equip_ginkgo_talisman',
    name: '합심의 황금 은행잎 부적',
    icon: '🍂',
    category: 'accessory', subCategory: 'accessory',
    tierBadge: '교목 장신구',
    tierColor: '#b45309',
    effect: '공격력 +15, 방어력 +5, 체력 +15',
    source: '7층 장신구 세공대 (Lv.10+)',
    recipe: '황금 은행잎'
  },
  {
    id: 'equip_victory_medal',
    name: '승리의 월계관 메달',
    icon: '🏅',
    category: 'accessory', subCategory: 'accessory',
    tierBadge: '영광 장신구',
    tierColor: '#b45309',
    effect: '공격력 +22, 방어력 +8, 체력 +20',
    source: '7층 장신구 세공대 (Lv.15+)',
    recipe: '황금 월계수 잎'
  },
  {
    id: 'equip_vintage_armband',
    name: '선배의 낡은 승리 완장',
    icon: '🎗️',
    category: 'accessory', subCategory: 'accessory',
    tierBadge: '유물 장신구',
    tierColor: '#b45309',
    effect: '공격력 +3, 방어력 +3 · 획득 EXP +10% (매각 불가)',
    source: '타임캡슐 특별 의뢰'
  },

  // 4. Materials (재료 17종)
  {
    id: 'item_wood',
    name: '단단한 목재',
    icon: '🪵',
    category: 'material',
    tierBadge: '기본 재료',
    tierColor: '#78350f',
    effect: '1티어 나무 장비 제작 재료',
    source: '1학년 1반 채집 · 1학년 5반 연금술 연구실'
  },
  {
    id: 'item_herb',
    name: '향긋한 허브',
    icon: '🌿',
    category: 'material',
    tierBadge: '약초 재료',
    tierColor: '#166534',
    effect: '물약·부활 주문서 제작 재료',
    source: '1학년 1반 화분 채집 · 1학년 5반 연금술 연구실'
  },
  {
    id: 'item_forsythia',
    name: '개나리 꽃잎',
    icon: '🌼',
    category: 'material',
    tierBadge: '교화 재료',
    tierColor: '#a16207',
    effect: '주홍 물약·청동 장비·개나리 반지 제작 재료',
    source: '1학년 1반 개나리 채집 · 1학년 5반 연금술 연구실 (Lv.5+)'
  },
  {
    id: 'item_ginkgo',
    name: '황금 은행잎',
    icon: '🍂',
    category: 'material',
    tierBadge: '교목 재료',
    tierColor: '#b45309',
    effect: '황금 은행잎 부적 · 자가 부활 주문서 제작 재료 (매점 매각 25G)',
    source: '1학년 1반 교목 은행나무 채집 (Lv.10+)'
  },
  {
    id: 'item_boss_leather',
    name: '질긴 보스의 가죽',
    icon: '🥋',
    category: 'material',
    tierBadge: '보스 전리품',
    tierColor: '#b45309',
    effect: '2티어 가죽 장비 제작 재료',
    source: '1학년 2반 가죽 골렘 토벌'
  },
  {
    id: 'item_basketball_leather',
    name: '농구공 가죽 조각',
    icon: '🏀',
    category: 'material',
    tierBadge: '야외 전리품',
    tierColor: '#c2410c',
    effect: '2티어 가죽 장비 제작 재료',
    source: '야외 농구장 몬스터 사냥'
  },
  {
    id: 'item_futsal_leather',
    name: '탄력있는 풋살공 가죽',
    icon: '⚽',
    category: 'material',
    tierBadge: '야외 전리품',
    tierColor: '#15803d',
    effect: '2티어 가죽 장비 제작 재료',
    source: '야외 풋살장 몬스터 사냥'
  },
  {
    id: 'item_bronze_heart',
    name: '청동 드래곤의 심장',
    icon: '❤️‍🔥',
    category: 'material',
    tierBadge: '보스 전리품',
    tierColor: '#dc2626',
    effect: '3티어 청동 장비 제작 필수 재료',
    source: '청동 드래곤 레이드'
  },
  {
    id: 'item_perfect_exam',
    name: '백점만점 시험지',
    icon: '💯',
    category: 'material',
    tierBadge: '명예 증표',
    tierColor: '#4338ca',
    effect: '[📚 시험의 제왕] 호칭·[👟 삼디다스 실내화] 교환권',
    source: '운동장 중간고사 대마왕 레이드'
  },
  {
    id: 'item_eval_paper',
    name: 'A+ 만점 수행평가지',
    icon: '📜',
    category: 'material',
    tierBadge: '보스 전리품',
    tierColor: '#0d9488',
    effect: '[👟 삼디다스 실내화] 교환권',
    source: '운동장 케르베로스 레이드'
  },
  {
    id: 'item_history_essence',
    name: '숭실 역사의 정수',
    icon: '🏛️',
    category: 'material',
    tierBadge: '역사관 전리품',
    tierColor: '#4f46e5',
    effect: '4티어 헤리티지 장비 제작 재료',
    source: '숭실역사관 몬스터 사냥'
  },
  {
    id: 'item_unyielding_stone',
    name: '꺾이지 않는 사명석',
    icon: '💎',
    category: 'material',
    tierBadge: '역사관 전리품',
    tierColor: '#0284c7',
    effect: '4티어 헤리티지 장비 제작 재료',
    source: '숭실역사관 몬스터 사냥'
  },
  {
    id: 'item_nutrition_essence',
    name: '정제된 영양의 정수',
    icon: '🍱',
    category: 'material',
    tierBadge: '급식실 전리품',
    tierColor: '#059669',
    effect: '5티어 불멸 장비 제작 재료',
    source: '급식실 몬스터 사냥'
  },
  {
    id: 'item_stainless_shard',
    name: '특수 강화 스텐 조각',
    icon: '✨',
    category: 'material',
    tierBadge: '급식실 전리품',
    tierColor: '#0284c7',
    effect: '5티어 불멸 장비 제작 재료',
    source: '급식실 몬스터 사냥'
  },
  {
    id: 'item_golden_laurel',
    name: '황금 월계수 잎',
    icon: '🏵️',
    category: 'material',
    tierBadge: '체육관 전리품',
    tierColor: '#b45309',
    effect: '[승리의 월계관 메달] 제작 재료',
    source: '체육관 실내 농구장 몬스터 사냥'
  },
  {
    id: 'item_centennial_marble',
    name: '백년 대리석 조각',
    icon: '🪨',
    category: 'material',
    tierBadge: '야외 전리품',
    tierColor: '#475569',
    effect: '100주년 기념관 언덕길 전리품 · 🔥 장비 강화대(+1~+9 무기 강화) 핵심 재료',
    source: '100주년 기념관 언덕길 몬스터 · 백년의 대리석 수호거상'
  },
  {
    id: 'item_centennial_coin',
    name: '백년 기념 주화',
    icon: '💰',
    category: 'material',
    tierBadge: '희귀 전리품',
    tierColor: '#b45309',
    effect: '매점 매각용 희귀 환금 전리품',
    source: '100주년 기념관 언덕길 몬스터 · 백년의 대리석 수호거상'
  },

  // 5. Consumables (소비품 15종 - craft_recipes.json 공식 레시피)
  {
    id: 'item_red_potion',
    name: '빨간 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '회복 물약',
    tierColor: '#e11d48',
    effect: '체력 +10 회복',
    source: '소비품 제작대 · 매점(30G)',
    recipe: '향긋한 허브'
  },
  {
    id: 'item_orange_potion',
    name: '주홍 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '중급 회복 물약',
    tierColor: '#ea580c',
    effect: '체력 +25 회복',
    source: '소비품 제작대 · 매점(80G) (Lv.5+)',
    recipe: '허브 · 개나리 꽃잎'
  },
  {
    id: 'item_clear_potion',
    name: '맑은 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '고급 회복 물약',
    tierColor: '#0891b2',
    effect: '체력 +40 회복',
    source: '소비품 제작대 · 매점(150G) (Lv.10+)',
    recipe: '허브 · 개나리 꽃잎'
  },
  {
    id: 'item_elixir',
    name: '엘릭서',
    icon: '⚗️',
    category: 'consumable',
    tierBadge: '최고급 회복 물약',
    tierColor: '#7c3aed',
    effect: '체력 +80 회복',
    source: '소비품 제작대 (Lv.15+)',
    recipe: '영양의 정수 · 허브 · 개나리'
  },
  {
    id: 'item_green_potion',
    name: '초록 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '특수 물약',
    tierColor: '#16a34a',
    effect: '1분간 이동속도 +10%',
    source: '소비품 제작대 · 매점(80G) (Lv.5+)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_super_green_potion',
    name: '강화 초록 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '고급 특수 물약',
    tierColor: '#15803d',
    effect: '1분간 기본 이동속도 +15%',
    source: '소비품 제작대 (Lv.15+)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_courage_potion',
    name: '용기의 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '특수 물약',
    tierColor: '#9333ea',
    effect: '1분간 공격력 +5',
    source: '소비품 제작대',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_protection_potion',
    name: '수호의 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '특수 물약',
    tierColor: '#0284c7',
    effect: '1분간 방어력 +3',
    source: '소비품 제작대',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_tiny_exp_potion',
    name: '초소형 경험치 물약',
    icon: '🧪',
    category: 'consumable',
    tierBadge: '경험치 물약',
    tierColor: '#b45309',
    effect: '경험치 +50 획득',
    source: '체육관 실내 농구장 · 100주년 기념관 언덕길 몬스터 (25%)'
  },
  {
    id: 'item_revive_scroll',
    name: '부활 주문서',
    icon: '📜',
    category: 'consumable',
    tierBadge: '주문서',
    tierColor: '#7c3aed',
    effect: '쓰러진 동료 체력 75%로 부활',
    source: '소비품 제작대 (Lv.5+) · 매점(100G)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_return_scroll',
    name: '귀환 주문서',
    icon: '📜',
    category: 'consumable',
    tierBadge: '주문서',
    tierColor: '#0284c7',
    effect: '7층 복도로 즉시 이동',
    source: '소비품 제작대 (Lv.3+) · 매점(50G)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_teleport_scroll',
    name: '순간이동 주문서',
    icon: '📜',
    category: 'consumable',
    tierBadge: '주문서',
    tierColor: '#9333ea',
    effect: '각 층 복도·운동장·체육관 광장·언덕·100주년 기념관 즉시 이동',
    source: '소비품 제작대 (Lv.5+) · 매점(250G)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_insight_tea',
    name: '통찰의 허브 잎차',
    icon: '🍃',
    category: 'consumable',
    tierBadge: '전투 차',
    tierColor: '#0d9488',
    effect: '다음 오답 1회 반격 피해 무효 · 콤보 유지 (전투당 1회)',
    source: '소비품 제작대 (Lv.8+)',
    recipe: '허브 · 개나리 꽃잎'
  },
  {
    id: 'item_wisdom_tea',
    name: '지혜의 월계수 차',
    icon: '🍵',
    category: 'consumable',
    tierBadge: '전투 차',
    tierColor: '#059669',
    effect: '객관식 오답 2개 제거 / 주관식 첫 글자 힌트 (게이지 미소모)',
    source: '소비품 제작대 (Lv.12+)',
    recipe: '황금 월계수 잎 · 허브'
  },
  {
    id: 'item_burst_scroll',
    name: '필살 충전 주문서',
    icon: '⚡',
    category: 'consumable',
    tierBadge: '전투 주문서',
    tierColor: '#d97706',
    effect: '전투·레이드 필살기 게이지 즉시 풀충전 (전투당 1회)',
    source: '소비품 제작대 (Lv.10+)',
    recipe: '허브 · 목재'
  },
  {
    id: 'item_self_revive_scroll',
    name: '자가 부활 주문서',
    icon: '🕊️',
    category: 'consumable',
    tierBadge: '고급 주문서',
    tierColor: '#b45309',
    effect: '기절 시 제자리에서 체력 50%로 즉시 자가 부활',
    source: '소비품 제작대 (Lv.12+)',
    recipe: '허브 · 목재 · 황금 월계수 잎 · 황금 은행잎'
  },

  // 6. Special Quest Items & Keys (퀘스트 · 열쇠 3종)
  {
    id: 'equip_elevator_pass',
    name: '엘리베이터 작동권',
    icon: '🪪',
    category: 'quest',
    tierBadge: '퀘스트 인가증',
    tierColor: '#2563eb',
    effect: '중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)',
    source: '1학년 2반 가죽 골렘 토벌'
  },
  {
    id: 'item_cafeteria_key',
    name: '급식실 열쇠',
    icon: '🔑',
    category: 'quest',
    tierBadge: '입장 열쇠',
    tierColor: '#b45309',
    effect: '급식실 출입용 열쇠',
    source: '6층 교무실 (Lv.10+)'
  },
  {
    id: 'item_gym_key',
    name: '2학년 체육관 열쇠',
    icon: '🔑',
    category: 'quest',
    tierBadge: '입장 열쇠',
    tierColor: '#b45309',
    effect: '체육관 출입용 열쇠',
    source: '6층 교무실 (Lv.12+)'
  }
];

/**
 * Shared crisp UI icon renderer for items whose OS emoji glyphs render poorly
 * (e.g., washed-out futsal ball on light backgrounds or black-legged elixir alembic).
 */
window.renderItemIconHtml = function renderItemIconHtml(itemId, fallbackIcon = '📦', extraClass = '') {
  if (itemId === 'item_futsal_leather') {
    const svg = `<svg width="1em" height="1em" viewBox="0 0 32 32" aria-hidden="true" style="display:inline-block; vertical-align:-0.15em; filter:drop-shadow(0 1px 1.5px rgba(15,23,42,0.28));"><circle cx="16" cy="16" r="14" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/><path d="M7.5 25 A14 14 0 0 0 26 9 A13.5 13.5 0 0 1 7.5 25 Z" fill="#cbd5e1"/><polygon points="16,9.5 22,13.8 19.7,20.8 12.3,20.8 10,13.8" fill="#0f172a"/><polygon points="16,2 19.4,4.2 12.6,4.2" fill="#0f172a"/><polygon points="28.8,10.5 29.5,14.5 26.2,13.5" fill="#0f172a"/><polygon points="3.2,10.5 5.8,13.5 2.5,14.5" fill="#0f172a"/><polygon points="24.8,26.2 21.8,28.5 20.5,25.2" fill="#0f172a"/><polygon points="7.2,26.2 11.5,25.2 10.2,28.5" fill="#0f172a"/><path d="M16 4V9.5M22 13.8L26.5 13M19.7 20.8L21.5 25.5M12.3 20.8L10.5 25.5M10 13.8L5.5 13" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_elixir' || itemId === 'recipe_elixir') {
    const svg = `<svg width="1em" height="1em" viewBox="0 0 32 32" aria-hidden="true" style="display:inline-block; vertical-align:-0.15em; filter:drop-shadow(0 0 5px rgba(192,132,252,0.7));"><path d="M20.5 10.5 L25.8 5.2 L27.8 7.2 L22.5 12.5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="26.8" cy="6.2" rx="2.1" ry="1.1" transform="rotate(45 26.8 6.2)" fill="#7dd3fc" stroke="#0369a1" stroke-width="1.3"/><circle cx="15" cy="18.5" r="10.2" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.8"/><path d="M6.2 19.5 C10 17.5, 13.5 21, 18 19 C21.2 17.6, 23.6 18.8, 24.4 20 A9.4 9.4 0 0 1 6.2 19.5 Z" fill="#22c55e"/><circle cx="12.5" cy="22" r="1.4" fill="#86efac"/><circle cx="17.5" cy="23.5" r="1.1" fill="#bbf7d0"/><circle cx="15.5" cy="20.8" r="0.9" fill="#dcfce7"/><path d="M9.5 14.5 A6.2 6.2 0 0 1 15 11.2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>`;
    return `<span class="icon-elixir ${extraClass}">${svg}</span>`;
  }
  if (itemId === 'item_tiny_exp_potion') {
    const svg = `<svg width="1em" height="1em" viewBox="0 0 32 32" aria-hidden="true" style="display:inline-block; vertical-align:-0.15em; filter:drop-shadow(0 0 4px rgba(245,158,11,0.65));"><rect x="13" y="4" width="6" height="4" rx="1.5" fill="#d97706" stroke="#78350f" stroke-width="1.3"/><path d="M13.5 8 L18.5 8 L19.5 12.5 L23.5 18.5 A7.5 7.5 0 1 1 8.5 18.5 L12.5 12.5 Z" fill="#fef3c7" stroke="#b45309" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 19.5 C12.5 18, 16 21, 22.5 19.2 A6.8 6.8 0 0 1 9.5 19.5 Z" fill="#f59e0b"/><circle cx="14" cy="22" r="1.3" fill="#fde047"/><circle cx="18" cy="23" r="1" fill="#fef08a"/><path d="M24.5 7 L25.5 9.5 L28 10.5 L25.5 11.5 L24.5 14 L23.5 11.5 L21 10.5 L23.5 9.5 Z" fill="#facc15"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_centennial_marble') {
    const svg = `<svg width="1.15em" height="1.15em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 1.5px 3px rgba(148,163,184,0.45));"><polygon points="18,3 29,9 32,22 21,33 8,28 5,14" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.6" stroke-linejoin="round"/><polygon points="18,3 29,9 21,18 11,13" fill="#ffffff" opacity="0.92"/><polygon points="29,9 32,22 21,33 21,18" fill="#cbd5e1"/><polygon points="5,14 11,13 21,18 21,33 8,28" fill="#e2e8f0"/><path d="M12,10 C15,14 18,16 24,14 M9,22 C14,20 17,24 22,27 M17,6 L19,12" fill="none" stroke="#94a3b8" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/><path d="M25,11 L28,17" fill="none" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/><path d="M10,7 L11,9.5 L13.5,10.5 L11,11.5 L10,14 L9,11.5 L6.5,10.5 L9,9.5 Z" fill="#fef08a"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_soongsil_secret_gem') {
    const uid = 'aps' + (window._arcaneShardSvgSeq = (window._arcaneShardSvgSeq || 0) + 1);
    const svg = `<svg width="1.25em" height="1.25em" viewBox="0 0 40 40" aria-hidden="true" style="display:inline-block; vertical-align:-0.22em; overflow:visible;"><defs><radialGradient id="${uid}_aura" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.55"/><stop offset="55%" stop-color="#ec4899" stop-opacity="0.3"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient><linearGradient id="${uid}_h1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f472b6"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient><linearGradient id="${uid}_h2" x1="100%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#67e8f9"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#fb7185"/></linearGradient></defs><circle cx="20" cy="20" r="17" fill="url(#${uid}_aura)" class="as-pulse"/><g class="as-spin"><circle cx="20" cy="20" r="14.2" fill="none" stroke="#fde047" stroke-width="0.95" stroke-dasharray="3.2 2.4" opacity="0.88"/><circle cx="20" cy="5.8" r="1.2" fill="#fef08a"/><circle cx="20" cy="34.2" r="1.2" fill="#67e8f9"/></g><g class="as-float"><polygon points="21.5,5 12,16.5 14.5,29.5 22,35 28.5,20.5 26,11" fill="url(#${uid}_h1)"/><polygon points="21.5,5 26,11 28.5,20.5 19.5,20.2" fill="url(#${uid}_h2)" opacity="0.92"/><polygon points="12,16.5 19.5,20.2 22,35 14.5,29.5" fill="#7c3aed" opacity="0.65"/><polygon points="19.5,20.2 28.5,20.5 22,35" fill="#0ea5e9" opacity="0.72"/><polygon points="21.5,8.5 16.5,17 20.2,26 24.5,18" fill="#ffffff" opacity="0.7" class="as-glint"/><polygon points="21.5,5 12,16.5 14.5,29.5 22,35 28.5,20.5 26,11" fill="none" stroke="#ffffff" stroke-width="1.15" stroke-linejoin="round"/><path d="M21.5 5 L19.5 20.2 L22 35 M12 16.5 L19.5 20.2 L28.5 20.5" fill="none" stroke="#fef9c3" stroke-width="0.85" opacity="0.88"/></g><path d="M9 11 L9.7 13 L11.7 13.7 L9.7 14.4 L9 16.4 L8.3 14.4 L6.3 13.7 L8.3 13 Z" fill="#fde047" class="as-sp1"/><path d="M31.5 26 L32.2 27.6 L33.8 28.3 L32.2 29 L31.5 30.6 L30.8 29 L29.2 28.3 L30.8 27.6 Z" fill="#f9a8d4" class="as-sp2"/></svg>`;
    return `<span class="icon-arcane-shard ${extraClass}">${svg}</span>`;
  }
  if (itemId === 'item_revive_scroll' || itemId === 'recipe_revive_scroll') {
    const svg = `<svg width="1.1em" height="1.1em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 0 4px rgba(52,211,153,0.5));"><rect x="6" y="4" width="24" height="5.5" rx="2.75" fill="#d97706" stroke="#78350f" stroke-width="1.3"/><rect x="9" y="8" width="18" height="20" rx="1.5" fill="#fde68a" stroke="#b45309" stroke-width="1.3"/><rect x="10.2" y="9.2" width="15.6" height="3.2" fill="#fef9c3" opacity="0.6"/><rect x="6" y="26.5" width="24" height="5.5" rx="2.75" fill="#b45309" stroke="#78350f" stroke-width="1.3"/><line x1="12" y1="12" x2="24" y2="12" stroke="#d97706" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/><line x1="12" y1="24" x2="24" y2="24" stroke="#d97706" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/><rect x="9" y="15.5" width="18" height="5" fill="#10b981"/><circle cx="18" cy="18" r="5.6" fill="#065f46" stroke="#fde68a" stroke-width="1.3"/><path d="M18 14.3V21.7M14.3 18H21.7" stroke="#6ee7b7" stroke-width="2.1" stroke-linecap="round"/><path d="M29.5 7L30.3 9.2L32.5 10L30.3 10.8L29.5 13L28.7 10.8L26.5 10L28.7 9.2Z" fill="#fde047"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_return_scroll' || itemId === 'recipe_return_scroll') {
    const svg = `<svg width="1.1em" height="1.1em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 0 4px rgba(56,189,248,0.5));"><rect x="6" y="4" width="24" height="5.5" rx="2.75" fill="#94a3b8" stroke="#334155" stroke-width="1.3"/><rect x="9" y="8" width="18" height="20" rx="1.5" fill="#fef3c7" stroke="#b45309" stroke-width="1.3"/><rect x="10.2" y="9.2" width="15.6" height="3.2" fill="#e0f2fe" opacity="0.6"/><rect x="6" y="26.5" width="24" height="5.5" rx="2.75" fill="#64748b" stroke="#334155" stroke-width="1.3"/><line x1="12" y1="12" x2="24" y2="12" stroke="#0284c7" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><line x1="12" y1="24" x2="24" y2="24" stroke="#0284c7" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><rect x="9" y="15.5" width="18" height="5" fill="#0284c7"/><circle cx="18" cy="18" r="5.6" fill="#0c4a6e" stroke="#bae6fd" stroke-width="1.3"/><path d="M14.2 18.2L18 14.7L21.8 18.2M15.6 17.8V21.2H20.4V17.8" fill="none" stroke="#7dd3fc" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M29.5 7L30.3 9.2L32.5 10L30.3 10.8L29.5 13L28.7 10.8L26.5 10L28.7 9.2Z" fill="#7dd3fc"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_teleport_scroll' || itemId === 'recipe_teleport_scroll') {
    const svg = `<svg width="1.1em" height="1.1em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 0 4px rgba(167,139,250,0.55));"><rect x="6" y="4" width="24" height="5.5" rx="2.75" fill="#6d28d9" stroke="#3b0764" stroke-width="1.3"/><rect x="9" y="8" width="18" height="20" rx="1.5" fill="#f3e8ff" stroke="#7c3aed" stroke-width="1.3"/><rect x="10.2" y="9.2" width="15.6" height="3.2" fill="#ffffff" opacity="0.55"/><rect x="6" y="26.5" width="24" height="5.5" rx="2.75" fill="#5b21b6" stroke="#3b0764" stroke-width="1.3"/><line x1="12" y1="12" x2="24" y2="12" stroke="#7c3aed" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><line x1="12" y1="24" x2="24" y2="24" stroke="#7c3aed" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><rect x="9" y="15.5" width="18" height="5" fill="#7c3aed"/><circle cx="18" cy="18" r="5.6" fill="#4c1d95" stroke="#fde68a" stroke-width="1.3"/><path d="M18 14L19.1 16.9L22 18L19.1 19.1L18 22L16.9 19.1L14 18L16.9 16.9Z" fill="#c4b5fd"/><path d="M29.5 7L30.3 9.2L32.5 10L30.3 10.8L29.5 13L28.7 10.8L26.5 10L28.7 9.2Z" fill="#fde047"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_self_revive_scroll' || itemId === 'recipe_self_revive_scroll') {
    const svg = `<svg width="1.1em" height="1.1em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 0 5px rgba(250,204,21,0.6));"><rect x="6" y="4" width="24" height="5.5" rx="2.75" fill="#f59e0b" stroke="#78350f" stroke-width="1.3"/><rect x="9" y="8" width="18" height="20" rx="1.5" fill="#fefce8" stroke="#d97706" stroke-width="1.3"/><rect x="10.2" y="9.2" width="15.6" height="3.2" fill="#fef08a" opacity="0.65"/><rect x="6" y="26.5" width="24" height="5.5" rx="2.75" fill="#d97706" stroke="#78350f" stroke-width="1.3"/><line x1="12" y1="12" x2="24" y2="12" stroke="#f59e0b" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/><line x1="12" y1="24" x2="24" y2="24" stroke="#f59e0b" stroke-width="1.1" stroke-linecap="round" opacity="0.55"/><rect x="9" y="15.5" width="18" height="5" fill="#d97706"/><circle cx="18" cy="18" r="5.8" fill="#78350f" stroke="#fef08a" stroke-width="1.4"/><path d="M18 19.6C16.2 19.6 14.3 18.4 13.7 16.3C15.5 16.3 16.9 17 18 18.1C19.1 17 20.5 16.3 22.3 16.3C21.7 18.4 19.8 19.6 18 19.6Z" fill="#fef08a"/><circle cx="18" cy="15.3" r="1.4" fill="#fde047"/><path d="M29.5 6.5L30.3 8.7L32.5 9.5L30.3 10.3L29.5 12.5L28.7 10.3L26.5 9.5L28.7 8.7Z" fill="#fef08a"/><path d="M6 21L6.5 22.3L7.8 22.8L6.5 23.3L6 24.6L5.5 23.3L4.2 22.8L5.5 22.3Z" fill="#fde047"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  if (itemId === 'item_burst_scroll' || itemId === 'recipe_burst_scroll') {
    const svg = `<svg width="1.1em" height="1.1em" viewBox="0 0 36 36" aria-hidden="true" style="display:inline-block; vertical-align:-0.18em; filter:drop-shadow(0 0 5px rgba(248,113,113,0.55));"><rect x="6" y="4" width="24" height="5.5" rx="2.75" fill="#b45309" stroke="#450a0a" stroke-width="1.3"/><rect x="9" y="8" width="18" height="20" rx="1.5" fill="#fef3c7" stroke="#dc2626" stroke-width="1.3"/><rect x="10.2" y="9.2" width="15.6" height="3.2" fill="#fee2e2" opacity="0.6"/><rect x="6" y="26.5" width="24" height="5.5" rx="2.75" fill="#92400e" stroke="#450a0a" stroke-width="1.3"/><line x1="12" y1="12" x2="24" y2="12" stroke="#dc2626" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><line x1="12" y1="24" x2="24" y2="24" stroke="#dc2626" stroke-width="1.1" stroke-linecap="round" opacity="0.45"/><rect x="9" y="15.5" width="18" height="5" fill="#dc2626"/><circle cx="18" cy="18" r="5.6" fill="#7f1d1d" stroke="#fde047" stroke-width="1.3"/><polygon points="18.9,13.8 15.1,18.6 17.8,18.6 17.1,22.2 20.9,17.4 18.2,17.4" fill="#fde047"/><path d="M29.5 7L30.3 9.2L32.5 10L30.3 10.8L29.5 13L28.7 10.8L26.5 10L28.7 9.2Z" fill="#fb923c"/></svg>`;
    return extraClass ? `<span class="${extraClass}">${svg}</span>` : svg;
  }
  return extraClass ? `<span class="${extraClass}">${fallbackIcon}</span>` : `<span>${fallbackIcon}</span>`;
};
