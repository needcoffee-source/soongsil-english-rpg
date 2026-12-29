// =========================================================================
// 🎒 Shared Master Item Catalog (Single Source of Truth for Server & Client)
// =========================================================================
(function (global) {
  'use strict';

  const ALL_GAME_ITEMS = {
    // 1. Materials
    'item_wood': { name: '단단한 목재', icon: '🪵', count: 9999, meta: { type: 'material', effect: '장비 제작 기본 재료' } },
    'item_herb': { name: '향긋한 허브', icon: '🌿', count: 9999, meta: { type: 'material', effect: '물약 및 주문서 제작 재료' } },
    'item_forsythia': { name: '개나리 꽃잎', icon: '🌼', count: 9999, meta: { type: 'material', effect: '교화 개나리 장신구 및 주홍 물약 재료' } },
    'item_ginkgo': { name: '황금 은행잎', icon: '🍂', count: 9999, meta: { type: 'material', effect: '교목 은행나무 부적 · 자가 부활 주문서 제작 재료 (매점 매각 25G)' } },
    'item_boss_leather': { name: '질긴 보스의 가죽', icon: '🥋', count: 9999, meta: { type: 'material', effect: '가죽 골렘 전리품 · 2티어 가죽 장비 필수 재료' } },
    'item_bronze_heart': { name: '청동 드래곤의 심장', icon: '❤️‍🔥', count: 9999, meta: { type: 'material', effect: '청동 드래곤 전리품 · 3티어 청동 장비 필수 재료' } },
    'item_golem_weakness_scroll': { name: '한강우의 골렘 연화 비책', icon: '📜', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '' } },
    'item_developer_will': { name: '개발자의 의지', icon: '🌟', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '생명의 만개목 비밀 정원에서 전해받은 개발자의 의지' } },
    'item_cafeteria_key': { name: '급식실 열쇠', icon: '🔑', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '급식실 정문 출입용 황금 열쇠' } },
    'item_basketball_leather': { name: '농구공 가죽 조각', icon: '🏀', count: 9999, meta: { type: 'material', effect: '농구장 몬스터 전리품 · 가죽 장비 제작 재료' } },
    'item_futsal_leather': { name: '탄력있는 풋살공 가죽', icon: '⚽', count: 9999, meta: { type: 'material', effect: '풋살장 몬스터 전리품 · 고급 방어구 및 장비 재료' } },
    'item_history_essence': { name: '숭실 역사의 정수', icon: '🏛️', count: 9999, meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료' } },
    'item_unyielding_stone': { name: '꺾이지 않는 사명석', icon: '💎', count: 9999, meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 핵심 재료' } },
    'item_nutrition_essence': { name: '정제된 영양의 정수', icon: '🍱', count: 9999, meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' } },
    'item_stainless_shard': { name: '특수 강화 스텐 조각', icon: '✨', count: 9999, meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' } },
    'item_golden_laurel': { name: '황금 월계수 잎', icon: '🏵️', count: 9999, meta: { type: 'material', effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료' } },
    'item_perfect_exam': { name: '백점만점 시험지', icon: '💯', count: 9999, meta: { type: 'material', effect: '중간고사 대마왕 토벌 전리품 · 📚 시험의 제왕 호칭 교환 재료' } },
    'item_eval_paper': { name: 'A+ 만점 수행평가지', icon: '📜', count: 9999, meta: { type: 'material', effect: '케르베로스 전리품 · 수행평가 만점의 증표' } },
    'item_centennial_marble': { name: '백년 대리석 조각', icon: '🪨', count: 9999, meta: { type: 'material', effect: '100주년 기념관 언덕길 몬스터 전리품 · 장비 강화대 핵심 재료' } },
    'item_centennial_coin': { name: '백년 기념 주화', icon: '💰', count: 9999, meta: { type: 'material', effect: '100주년 기념관 언덕길 희귀 환금 전리품 · 매점 매각 시 150G 획득' } },

    // 2. Potions & Scrolls (canonical requiredLevel enforced in crafting, store, bag & combat)
    'item_red_potion': { name: '빨간 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' } },
    'item_orange_potion': { name: '주홍 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 25, requiredLevel: 5, effect: '체력 +25 회복 (Lv.5+)' } },
    'item_clear_potion': { name: '맑은 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 40, requiredLevel: 10, effect: '사용 시 체력(HP) +40 대량 즉시 회복 (Lv.10+)' } },
    'item_elixir': { name: '엘릭서', icon: '⚗️', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 80, requiredLevel: 15, effect: '사용 시 체력(HP) +80 초대량 즉시 회복 (Lv.15+)' } },
    'item_green_potion': { name: '초록 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '1분간 기본 이동속도 +10% 증가 (Lv.5+)' } },
    'item_super_green_potion': { name: '강화 초록 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 15, effect: '1분간 기본 이동속도 +15% 증가 (Lv.15+)' } },
    'item_courage_potion': { name: '용기의 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력(ATK) +5 증가' } },
    'item_protection_potion': { name: '수호의 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 방어력(DEF) +3 증가' } },
    'item_tiny_exp_potion': { name: '초소형 경험치 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치(EXP) +50 상승' } },
    'item_revive_scroll': { name: '부활 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '쓰러진 친구를 75% 체력으로 부활 (Lv.5+)' } },
    'item_return_scroll': { name: '귀환 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 3, effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동 (Lv.3+)' } },
    'item_teleport_scroll': { name: '순간이동 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 5, effect: '각 층 복도·운동장·체육관 광장·언덕·100주년 기념관 즉시 이동 (Lv.5+)' } },
    'item_insight_tea': { name: '통찰의 허브 잎차', icon: '🍃', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 8, effect: '전투·레이드 전용 · 다음 오답 1회 반격 피해 무효 및 콤보 유지 (전투당 1회 · Lv.8+)' } },
    'item_wisdom_tea': { name: '지혜의 월계수 차', icon: '🍵', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 12, effect: '전투·레이드 전용 · 객관식 오답 2개 제거 / 주관식 첫 글자 힌트 (게이지 미소모 · Lv.12+)' } },
    'item_burst_scroll': { name: '필살 충전 주문서', icon: '⚡', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 10, effect: '전투·레이드 전용 · 필살기 게이지 즉시 풀충전 (전투당 1회 · Lv.10+)' } },
    'item_self_revive_scroll': { name: '자가 부활 주문서', icon: '🕊️', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, requiredLevel: 12, effect: '기절 시 동료 도움 없이 제자리에서 체력 50%로 즉시 부활 (Lv.12+)' } },

    // 3. Tier 1~2 Wooden & Leather Equipment
    'equip_wood_sword': { name: '나무검', icon: '🗡️', count: 9999, meta: { type: 'equipment', slot: 'weapon', stats: { atk: 15, def: 0, hp: 0 }, effect: '공격력 +15' } },
    'equip_wood_helmet': { name: '나무투구', icon: '🪖', count: 9999, meta: { type: 'equipment', slot: 'helmet', stats: { atk: 0, def: 8, hp: 12 }, effect: '방어력 +8, 체력 +12' } },
    'equip_wood_armor': { name: '나무갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', stats: { atk: 0, def: 12, hp: 10 }, effect: '방어력 +12, 체력 +10' } },
    'equip_leather_sword': { name: '가죽손잡이 세이버', icon: '🗡️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 3, stats: { atk: 22, def: 0, hp: 0 }, effect: '공격력 +22 (Lv.3 이상)' } },
    'equip_leather_helmet': { name: '가죽투구', icon: '⛑️', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 3, stats: { atk: 0, def: 12, hp: 16 }, effect: '방어력 +12, 체력 +16 (Lv.3 이상)' } },
    'equip_leather_armor': { name: '가죽갑옷', icon: '🥋', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 3, stats: { atk: 0, def: 15, hp: 14 }, effect: '방어력 +15, 체력 +14 (Lv.3 이상)' } },
    'equip_leather_shoes': { name: '날렵한 가죽 운동화', icon: '👟', count: 9999, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)' } },
    'equip_forsythia_ring': { name: '성실의 개나리 반지', icon: '🌼', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 5, stats: { atk: 10, def: 5, hp: 10 }, effect: '공격력 +10, 방어력 +5, 체력 +10 (Lv.5 이상)' } },
    'equip_ginkgo_talisman': { name: '합심의 황금 은행잎 부적', icon: '🍂', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 10, stats: { atk: 15, def: 5, hp: 15 }, effect: '공격력 +15, 방어력 +5, 체력 +15 (Lv.10 이상)' } },
    'equip_shoes_samdidas': { name: '삼디다스 실내화', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.' } },

    // 4. Tier 3 Bronze Equipment
    'equip_bronze_sword': { name: '청동검', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 5, stats: { atk: 30, def: 0, hp: 0 }, effect: '공격력 +30 (Lv.5 이상)' } },
    'equip_bronze_helmet': { name: '청동투구', icon: '🪖', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 5, stats: { atk: 0, def: 14, hp: 20 }, effect: '방어력 +14, 체력 +20 (Lv.5 이상)' } },
    'equip_bronze_armor': { name: '청동갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 5, stats: { atk: 0, def: 20, hp: 18 }, effect: '방어력 +20, 체력 +18 (Lv.5 이상)' } },
    'equip_bronze_shoes': { name: '청동 스파이크', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 5, stats: { atk: 5, def: 5, hp: 10 }, effect: '3티어 신발 · 숭실 역사관 보물 (Lv.5 이상)' } },

    // 5. Tier 4 Heritage Equipment
    'equip_heritage_blade': { name: '1897 숭실 헤리티지 소드', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 10, stats: { atk: 45, def: 0, hp: 0 }, effect: '4티어 무기 · 공격력 +45 (Lv.10 이상)' } },
    'equip_heritage_helmet': { name: '1897 숭실 헤리티지 투구', icon: '👑', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 10, stats: { atk: 0, def: 20, hp: 25 }, effect: '4티어 투구 · 방어력 +20, 체력 +25 (Lv.10 이상)' } },
    'equip_heritage_armor': { name: '1897 숭실 헤리티지 갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 10, stats: { atk: 0, def: 25, hp: 23 }, effect: '4티어 갑옷 · 방어력 +25, 체력 +23 (Lv.10 이상)' } },
    'equip_heritage_boots': { name: '1897 숭실 헤리티지 부츠', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 10, stats: { atk: 6, def: 6, hp: 15 }, effect: '4티어 신발 (Lv.10 이상)' } },

    // 6. Tier 5 Immortal Equipment
    'equip_immortal_blade': { name: '불멸의 열정 대검', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 15, stats: { atk: 60, def: 0, hp: 0 }, effect: '5티어 무기 · 공격력 +60 (Lv.15 이상)' } },
    'equip_immortal_helmet': { name: '불멸의 열정 투구', icon: '👑', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 15, stats: { atk: 0, def: 25, hp: 30 }, effect: '5티어 투구 · 방어력 +25, 체력 +30 (Lv.15 이상)' } },
    'equip_immortal_armor': { name: '불멸의 열정 갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 15, stats: { atk: 0, def: 30, hp: 30 }, effect: '5티어 갑옷 · 방어력 +30, 체력 +30 (Lv.15 이상)' } },
    'equip_immortal_shoes': { name: '불멸의 에어 농구화', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 15, stats: { atk: 8, def: 8, hp: 20 }, effect: '5티어 신발 · 공격력 +8, 방어력 +8, 체력 +20, 질주 +26% (Lv.15 이상)' } },
    'equip_victory_medal': { name: '승리의 월계관 메달', icon: '🏅', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 15, stats: { atk: 22, def: 8, hp: 20 }, effect: '공격력 +22, 방어력 +8, 체력 +20 (Lv.15 이상)' } },
    'equip_omr_wand': { name: '컴싸 마법봉', icon: '🖊️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 15, stats: { atk: 60, def: 5, hp: 20 }, effect: '2층 도서관 마력 교환소 · 공격력 +60, 방어력 +5, 체력 +20 (Lv.15 이상)' } },

    // 7. Quest & Special Items
    'equip_elevator_pass': { name: '엘리베이터 작동권', icon: '🪪', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)' } },
    'equip_vintage_armband': { name: '선배의 낡은 승리 완장', icon: '🎗️', count: 1, meta: { type: 'equipment', slot: 'accessory', isQuestItem: true, stats: { atk: 3, def: 3 }, effect: '공격력 +3, 방어력 +3, [특수] 모든 획득 경험치 +10% 증가 (매각 불가)' } },
    'item_gym_key': { name: '2학년 체육관 열쇠', icon: '🔑', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '교무실 20번 자리에서 찾은 2학년 체육선생님의 체육관 열쇠' } },
    'item_showdown_pass': { name: '쇼다운 출전 인가증', icon: '🌑', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '체육관 2층 비밀 공간 [쇼다운] 입장 인가증 (Lv.16 퀘스트 완료 보상 · 매각 불가)' } },
    'item_lost_pe_ball': { name: '분실된 수업용 농구공', icon: '🏀', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '죠스동 선생님의 체육관 정돈 의뢰용 수업 농구공' } },
    'item_wet_team_vests': { name: '땀에 젖은 팀 조끼 다발', icon: '🦺', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '죠스동 선생님의 체육관 정돈 의뢰용 팀 조끼 다발' } },
    'item_joshua_memo': { name: 'Joshua의 단어 메모', icon: '📝', count: 1, meta: { type: 'quest', isQuestItem: true, effect: 'Joshua 선생님이 탕비실에 떨어뜨린 3학년 영어 핵심 단어장 메모' } },
    'item_okchohan_textbook': { name: '옥촣한의 사회 탐구 교재', icon: '📘', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '사회 옥촣한 선생님의 핵심 사회 탐구 수업 교재' } },
    'item_kimmijin_sketchbook': { name: '김진믜의 풍경화 스케치북', icon: '🎨', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '미술 김진믜 선생님의 섬세한 풍경화 스케치북' } },
    'item_yosunyu_usb': { name: '요션유의 알고리즘 USB', icon: '💾', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '정보 요션유 선생님의 파이썬 코딩과 알고리즘 강의 자료가 담긴 고속 USB' } },
    'item_career_guidebook': { name: '진로 적성 검사 안내서', icon: '📘', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '진로 귐즨숑 선생님의 진로 적성 검사 안내서' } },
    'item_lib_book_pg': { name: '잃어버린 도서관 책 (운동장)', icon: '📕', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '운동장 구석에서 회수한 숭실 도서관 분실 도서' } },
    'item_lib_book_of': { name: '잃어버린 도서관 책 (교무실)', icon: '📗', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '6층 교무실에서 회수한 숭실 도서관 분실 도서' } },
    'item_lib_book_hi': { name: '잃어버린 도서관 책 (역사관)', icon: '📘', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '숭실역사관에서 회수한 숭실 도서관 분실 도서' } },
    'item_soongsil_secret_gem': { name: '신비한 마력 조각', icon: '💎', count: 1, meta: { type: 'quest', hiddenInCodex: true, effect: '비밀 보물상자에서 드물게 발견되는 신비한 마력 조각' } }
  };

  // 매점 아이템 판매 가격 테이블 (소비품 판매 금지 / 장비 제작비 20% 환급 적용)
  const ITEM_SELL_PRICES = {
    'item_wood': 1, 'item_herb': 1, 'item_forsythia': 2, 'item_ginkgo': 25,
    'item_basketball_leather': 2, 'item_futsal_leather': 2, 'item_boss_leather': 15, 'item_bronze_heart': 30,
    'equip_shoes_samdidas': 20, 'item_perfect_exam': 50, 'item_eval_paper': 25,
    'equip_wood_sword': 4, 'equip_wood_helmet': 3, 'equip_wood_armor': 3,
    'equip_leather_sword': 10, 'equip_leather_helmet': 10, 'equip_leather_armor': 10, 'equip_leather_shoes': 10, 'equip_forsythia_ring': 20,
    'equip_bronze_sword': 100, 'equip_bronze_helmet': 60, 'equip_bronze_armor': 60, 'equip_ginkgo_talisman': 100,
    'item_history_essence': 5, 'item_unyielding_stone': 10,
    'equip_heritage_blade': 110, 'equip_heritage_helmet': 70, 'equip_heritage_armor': 70, 'equip_bronze_shoes': 30, 'equip_heritage_boots': 60,
    'item_nutrition_essence': 5, 'item_stainless_shard': 10,
    'equip_immortal_blade': 300, 'equip_immortal_helmet': 200, 'equip_immortal_armor': 240,
    'equip_immortal_shoes': 100, 'equip_victory_medal': 200, 'item_golden_laurel': 10,
    'item_centennial_marble': 15, 'item_centennial_coin': 150,
    'equip_omr_wand': 300, 'equip_vintage_armband': 0, 'equip_elevator_pass': 0,
    'item_golem_weakness_scroll': 0, 'item_developer_will': 0, 'item_cafeteria_key': 0, 'item_joshua_memo': 0,
    'item_okchohan_textbook': 0, 'item_kimmijin_sketchbook': 0, 'item_yosunyu_usb': 0,
    'item_career_guidebook': 0, 'item_gym_key': 0, 'item_lost_pe_ball': 0, 'item_wet_team_vests': 0
  };

  // 매점 완제품 구매 목록
  const STORE_BUY_ITEMS = [
    {
      id: 'item_red_potion',
      name: '빨간 물약',
      icon: '🧪',
      price: 30,
      desc: '사용 시 체력(HP) +10 즉시 회복',
      badge: '회복 물약',
      badgeColor: '#e11d48',
      meta: ALL_GAME_ITEMS.item_red_potion.meta
    },
    {
      id: 'item_orange_potion',
      name: '주홍 물약',
      icon: '🧪',
      price: 80,
      requiredLevel: 5,
      desc: '사용 시 체력(HP) +25 대폭 회복 (Lv.5+)',
      badge: '중급 회복',
      badgeColor: '#ea580c',
      meta: ALL_GAME_ITEMS.item_orange_potion.meta
    },
    {
      id: 'item_clear_potion',
      name: '맑은 물약',
      icon: '🧪',
      price: 150,
      requiredLevel: 10,
      desc: '사용 시 체력(HP) +40 대량 즉시 회복 (Lv.10+)',
      badge: '고급 회복',
      badgeColor: '#06b6d4',
      meta: ALL_GAME_ITEMS.item_clear_potion.meta
    },
    {
      id: 'item_green_potion',
      name: '초록 물약',
      icon: '🧪',
      price: 80,
      requiredLevel: 5,
      desc: '사용 시 1분간 기본 이동속도 +10% 증가 (Lv.5+)',
      badge: '신속 비약',
      badgeColor: '#16a34a',
      meta: ALL_GAME_ITEMS.item_green_potion.meta
    },
    {
      id: 'item_revive_scroll',
      name: '부활 주문서',
      icon: '📜',
      price: 100,
      requiredLevel: 5,
      desc: '사용 시 쓰러진 동료를 75% 체력으로 즉시 부활 (Lv.5+)',
      badge: '성스러운 비전',
      badgeColor: '#7c3aed',
      meta: ALL_GAME_ITEMS.item_revive_scroll.meta
    },
    {
      id: 'item_return_scroll',
      name: '귀환 주문서',
      icon: '📜',
      price: 50,
      requiredLevel: 3,
      desc: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동 (Lv.3+)',
      badge: '귀환 비전',
      badgeColor: '#0284c7',
      meta: ALL_GAME_ITEMS.item_return_scroll.meta
    },
    {
      id: 'item_teleport_scroll',
      name: '순간이동 주문서',
      icon: '📜',
      price: 250,
      requiredLevel: 5,
      desc: '원하는 주요 구역(각 층 복도·운동장·체육관 광장·언덕·100주년 기념관)으로 즉시 이동 (Lv.5+)',
      badge: '차원 도약',
      badgeColor: '#c084fc',
      meta: ALL_GAME_ITEMS.item_teleport_scroll.meta
    }
  ];

  const STORE_BUY_ITEMS_MAP = {};
  STORE_BUY_ITEMS.forEach((it) => {
    STORE_BUY_ITEMS_MAP[it.id] = {
      id: it.id,
      name: it.name,
      icon: it.icon,
      price: it.price,
      ...(it.requiredLevel ? { requiredLevel: it.requiredLevel } : {}),
      meta: it.meta
    };
  });

  const exported = { ALL_GAME_ITEMS, ITEM_SELL_PRICES, STORE_BUY_ITEMS, STORE_BUY_ITEMS_MAP };
  global.ALL_GAME_ITEMS = ALL_GAME_ITEMS;
  global.ITEM_SELL_PRICES = ITEM_SELL_PRICES;
  global.STORE_BUY_ITEMS = STORE_BUY_ITEMS;
  global.STORE_BUY_ITEMS_MAP = STORE_BUY_ITEMS_MAP;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
