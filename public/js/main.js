
const SOONGSIL_HISTORY_VITRINES = [
  {
    index: 1,
    id: 'hist_vitrine_1',
    title: '🏛️ [제1전시관] 1897 평양 숭실학당 창립관',
    era: '1897년 ~ 1900년대',
    heading: '평양에서 타오른 근대 교육의 첫 불꽃',
    story: '1897년 10월 10일, 미국인 선교사 윌리엄 M. 베어드(배위량) 박사가 평양 신양동 사택에서 13명의 학생으로 숭실학당을 설립했습니다.\n\n"실력 있는 기독교 인재를 양성하여 민족을 깨우치자!"\n\n숭실은 한국 최초로 영어, 과학, 서양 문물을 가르치며 한국 근대 대학의 모태가 되었습니다.',
    relic: '📜 배위량 박사의 초기 영문 타자기와 성경 원본'
  },
  {
    index: 2,
    id: 'hist_vitrine_2',
    title: '🕊️ [제2전시관] 1938 민족신앙 수호관',
    era: '1930년대 ~ 1938년',
    heading: '신앙과 민족의 지조를 지킨 눈물의 자진 폐교',
    story: '일제강점기 말기, 일제는 학생들에게 신사참배를 강요하며 민족정신을 말살하려 했습니다.\n\n숭실은 불의와의 타협을 거부하고 당당히 외쳤습니다:\n"신앙의 양심을 버리고 일제에 굴복하느니, 차라리 학교 문을 닫겠다!"\n\n1938년 3월, 숭실은 민족의 절개와 신념을 지키기 위해 스스로 폐교의 길을 택했습니다.',
    relic: '🕊️ 1938년 자진폐교 결의서와 눈물의 졸업식 사진'
  },
  {
    index: 3,
    id: 'hist_vitrine_3',
    title: '🌱 [제3전시관] 1954 서울 재건과 상도동 캠퍼스관',
    era: '1945년 해방 ~ 1954년 서울 재건',
    heading: '전쟁의 폐허 속에서 다시 피어난 배움의 전당',
    story: '해방과 6.25 전쟁의 참화 속에서도 숭실의 등불은 결코 꺼지지 않았습니다.\n\n피란 시절 부산에서 숭실의 재건을 결의한 동문과 교수진은, 1954년 서울 상도동 언덕에 숭실의 새로운 터전을 일구어냈습니다.\n\n학생들은 손수 벽돌을 나르고 천막 교실에서 공부하며 오늘날 찬란한 숭실 캠퍼스를 완성했습니다.',
    relic: '🧱 상도동 캠퍼스 첫 주춧돌과 피란 천막 교실 기록'
  },
  {
    index: 4,
    id: 'hist_vitrine_4',
    title: '🌟 [제4전시관] 숭실의 위인관 (인물과 문학)',
    era: '숭실을 빛낸 자랑스러운 스승과 선배들',
    heading: '시대를 비추는 등불이 된 숭실의 거인들',
    story: '민족의 지도자이자 평양 숭실의 학장이었던 "조만식 선생",\n\n어둠의 일제 치하에서 별을 노래하며 조국의 독립을 갈망했던 숭실중학 출신의 민족시인 "윤동주",\n\n한국 순수문학의 거장 "황순원 작가".\n\n이 위대한 인물들이 모두 숭실의 교정에서 사명과 진리를 배웠습니다.',
    relic: '✒️ 윤동주 시인의 유고 시집 <하늘과 바람과 별과 시> & 조만식 선생의 유묵'
  }
];


// ITEM_CODEX_DATABASE & renderItemIconHtml loaded from js/codex_data.js

/**
 * Main Application Orchestrator for Soongsil English Open World RPG — Season 1
 * - Lv.1 ~ Lv.100 성장 (1레벨당 체력 +1, 공격력 +1, 방어력 +1)
 * - 가방 직접 클릭 착용/해제 및 장비창 확인
 */

const MAX_LEVEL = 100;

// Master Catalog of all items implemented in Season 1
const ALL_GAME_ITEMS = {
  // 1. Materials
  'item_wood': { name: '단단한 목재', icon: '🪵', count: 9999, meta: { type: 'material', effect: '장비 제작 기본 재료' } },
  'item_herb': { name: '향긋한 허브', icon: '🌿', count: 9999, meta: { type: 'material', effect: '물약 및 주문서 제작 재료' } },
  'item_forsythia': { name: '노란 개나리 꽃잎', icon: '🌼', count: 9999, meta: { type: 'material', effect: '교화 개나리 장신구 및 주홍 물약 재료' } },
  'item_ginkgo': { name: '황금 은행잎', icon: '🍂', count: 9999, meta: { type: 'material', effect: '교목 은행나무 부적 및 부활 주문서 재료' } },
  'item_boss_leather': { name: '질긴 보스의 가죽', icon: '🥋', count: 9999, meta: { type: 'material', effect: '가죽 골렘 전리품 · 2티어 가죽 장비 필수 재료' } },
  'item_bronze_heart': { name: '청동 드래곤의 심장', icon: '❤️‍🔥', count: 9999, meta: { type: 'material', effect: '청동 드래곤 전리품 · 3티어 청동 장비 필수 재료' } },
  'item_golem_weakness_scroll': { name: '한강우의 골렘 연화 비책', icon: '📜', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '나무 세트 3종 착용 제자에게 전수된 비책 · 가죽 골렘 1:1 레이드 시 골렘 약화 (HP 2,000 ➔ 200, DEF 14 ➔ 5)' } },
  'item_cafeteria_key': { name: '급식실 열쇠', icon: '🔑', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '급식실 정문 출입용 황금 열쇠' } },
  'item_basketball_leather': { name: '농구공 가죽 조각', icon: '🏀', count: 9999, meta: { type: 'material', effect: '농구장 몬스터 전리품 · 가죽 장비 제작 재료' } },
  'item_futsal_leather': { name: '탄력있는 풋살공 가죽', icon: '⚽', count: 9999, meta: { type: 'material', effect: '풋살장 몬스터 전리품 · 고급 방어구 및 장비 재료' } },
  'item_history_essence': { name: '숭실 역사의 정수', icon: '🏛️', count: 9999, meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료' } },
  'item_unyielding_stone': { name: '꺾이지 않는 사명석', icon: '💎', count: 9999, meta: { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 핵심 재료' } },
  'item_nutrition_essence': { name: '정제된 영양의 정수', icon: '🍱', count: 9999, meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' } },
  'item_stainless_shard': { name: '특수 강화 스텐 조각', icon: '✨', count: 9999, meta: { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' } },

  // 2. Potions & Scrolls
  'item_red_potion': { name: '빨간 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' } },
  'item_orange_potion': { name: '주홍 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' } },
  'item_clear_potion': { name: '맑은 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '체력 +40 대량 즉시 회복' } },
  'item_elixir': { name: '엘릭서', icon: '⚗️', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 80, effect: '체력 +80 초대량 즉시 회복' } },
  'item_green_potion': { name: '초록 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' } },
  'item_courage_potion': { name: '용기의 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력 +5 증가' } },
  'item_protection_potion': { name: '수호의 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 방어력 +3 증가' } },
  'item_revive_scroll': { name: '부활 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '쓰러진 친구를 50% 체력으로 부활' } },
  'item_return_scroll': { name: '귀환 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동' } },
  'item_teleport_scroll': { name: '순간이동 주문서', icon: '📜', count: 9999, meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '사용 시 레벨 조건을 충족한 복도·운동장·체육관 광장·언덕 구역으로 즉시 이동' } },

  // 3. 1st Grade Wooden & Leather Equipment
  'equip_wood_sword': { name: '나무검', icon: '🗡️', count: 9999, meta: { type: 'equipment', slot: 'weapon', stats: { atk: 15, def: 0, hp: 0 }, effect: '공격력 +15' } },
  'equip_wood_helmet': { name: '나무투구', icon: '🪖', count: 9999, meta: { type: 'equipment', slot: 'helmet', stats: { atk: 0, def: 8, hp: 25 }, effect: '방어력 +8, 체력 +25' } },
  'equip_wood_armor': { name: '나무갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', stats: { atk: 0, def: 12, hp: 15 }, effect: '방어력 +12, 체력 +15' } },
  'equip_leather_sword': { name: '가죽손잡이 세이버', icon: '🗡️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 3, stats: { atk: 22, def: 0, hp: 0 }, effect: '공격력 +22' } },
  'equip_leather_helmet': { name: '가죽투구', icon: '⛑️', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 3, stats: { atk: 0, def: 12, hp: 28 }, effect: '방어력 +12, 체력 +28' } },
  'equip_leather_armor': { name: '가죽갑옷', icon: '🥋', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 3, stats: { atk: 0, def: 15, hp: 20 }, effect: '방어력 +15, 체력 +20' } },
  'equip_leather_shoes': { name: '날렵한 가죽 운동화', icon: '👟', count: 9999, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)' } },
  'equip_forsythia_ring': { name: '성실의 개나리 반지', icon: '🌼', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 5, stats: { atk: 10, def: 5, hp: 10 }, effect: '공격력 +10, 방어력 +5, 체력 +10 (Lv.5 이상)' } },
  'equip_ginkgo_talisman': { name: '합심의 황금 은행잎 부적', icon: '🍂', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 10, stats: { atk: 15, def: 5, hp: 15 }, effect: '공격력 +15, 방어력 +5, 체력 +15 (Lv.10 이상)' } },
  'equip_elevator_pass': { name: '엘리베이터 작동권', icon: '🪪', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)' } },

  // 4. Bronze Equipment (Boss Rare Drops)
  'equip_bronze_sword': { name: '청동검', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 5, stats: { atk: 30, def: 0, hp: 0 }, effect: '공격력 +30' } },
  'equip_bronze_helmet': { name: '청동투구', icon: '🪖', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 5, stats: { atk: 0, def: 14, hp: 35 }, effect: '방어력 +14, 체력 +35' } },
  'equip_bronze_armor': { name: '청동갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 5, stats: { atk: 0, def: 20, hp: 25 }, effect: '방어력 +20, 체력 +25' } },

  // 5. Tier 4 Heritage Equipment
  'equip_heritage_blade': { name: '1897 숭실 헤리티지 소드', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 10, stats: { atk: 45, def: 0, hp: 0 }, effect: '4티어 무기 · 공격력 +45' } },
  'equip_heritage_helmet': { name: '1897 숭실 헤리티지 투구', icon: '👑', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 10, stats: { atk: 0, def: 20, hp: 35 }, effect: '4티어 투구 · 방어력 +20, 체력 +35' } },
  'equip_heritage_armor': { name: '1897 숭실 헤리티지 갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 10, stats: { atk: 0, def: 25, hp: 35 }, effect: '4티어 갑옷 · 방어력 +25, 체력 +35' } },
  'equip_bronze_shoes': { name: '청동 스파이크', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 5, stats: { atk: 5, def: 5, hp: 10 }, effect: '3티어 신발 · 숭실 역사관 보물 (Lv.5 이상)' } },
  'equip_heritage_boots': { name: '1897 숭실 헤리티지 부츠', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 10, stats: { atk: 6, def: 6, hp: 15 }, effect: '4티어 신발 (Lv.10 이상)' } },
  'equip_shoes_samdidas': { name: '삼디다스 실내화', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.' } },

  // 6. Tier 5 Immortal Equipment (5티어 불멸세트 · 12레벨 락 · 숭실 역사관 신비한 제단 제작)
  'equip_immortal_blade': { name: '불멸의 열정 대검', icon: '⚔️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 12, stats: { atk: 60, def: 0, hp: 0 }, effect: '5티어 무기 · 공격력 +60' } },
  'equip_immortal_helmet': { name: '불멸의 열정 투구', icon: '👑', count: 9999, meta: { type: 'equipment', slot: 'helmet', requiredLevel: 12, stats: { atk: 0, def: 25, hp: 45 }, effect: '5티어 투구 · 방어력 +25, 체력 +45' } },
  'equip_immortal_armor': { name: '불멸의 열정 갑옷', icon: '🛡️', count: 9999, meta: { type: 'equipment', slot: 'armor', requiredLevel: 12, stats: { atk: 0, def: 30, hp: 45 }, effect: '5티어 갑옷 · 방어력 +30, 체력 +45' } },
  'equip_immortal_shoes': { name: '불멸의 에어 농구화', icon: '👟', count: 1, meta: { type: 'equipment', slot: 'shoes', requiredLevel: 15, stats: { atk: 8, def: 8, hp: 20 }, effect: '5티어 신발 · 공격력 +8, 방어력 +8, 체력 +20' } },
  'equip_victory_medal': { name: '승리의 월계관 메달', icon: '🏅', count: 9999, meta: { type: 'equipment', slot: 'accessory', requiredLevel: 15, stats: { atk: 22, def: 8, hp: 20 }, effect: '공격력 +22, 방어력 +8, 체력 +20' } },
  'item_golden_laurel': { name: '황금 월계수 잎', icon: '🏵️', count: 9999, meta: { type: 'material', effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료' } },

  // 7. Legendary Season Boss Artifacts & Rewards & New Potions
  'item_tiny_exp_potion': { name: '초소형 경험치 물약', icon: '🧪', count: 9999, meta: { type: 'consumable', slot: 'consumable', expGain: 50, effect: '사용 시 경험치 +50 상승' } },
  'item_gym_key': { name: '2학년 체육관 열쇠', icon: '🔑', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '교무실 20번 자리에서 찾은 2학년 체육선생님의 체육관 열쇠' } },
  'item_lost_pe_ball': { name: '분실된 수업용 농구공', icon: '🏀', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '죠스동 선생님의 체육관 정돈 의뢰용 수업 농구공' } },
  'item_wet_team_vests': { name: '땀에 젖은 팀 조끼 다발', icon: '🦺', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '죠스동 선생님의 체육관 정돈 의뢰용 팀 조끼 다발' } },
  'item_perfect_exam': { name: '백점만점 시험지', icon: '💯', count: 9999, meta: { type: 'material', effect: '중간고사 대마왕 토벌 전리품 · 📚 시험의 제왕 호칭 교환 재료' } },
  'item_eval_paper': { name: 'A+ 만점 수행평가지', icon: '📜', count: 9999, meta: { type: 'material', effect: '케르베로스 전리품 · 수행평가 만점의 증표' } },
  'equip_omr_wand': { name: '컴싸 마법봉', icon: '🖊️', count: 9999, meta: { type: 'equipment', slot: 'weapon', requiredLevel: 12, stats: { atk: 60, def: 5, hp: 20 }, effect: '2층 도서관 마력 교환소 · 공격력 +60, 방어력 +5, 체력 +20 (Lv.12 이상)' } },
  'item_joshua_memo': { name: 'Joshua의 단어 메모', icon: '📝', count: 1, meta: { type: 'quest', isQuestItem: true, effect: 'Joshua 선생님이 탕비실에 떨어뜨린 3학년 영어 핵심 단어장 메모' } },
  'item_okchohan_textbook': { name: '옥촣한의 사회 탐구 교재', icon: '📘', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '사회 옥촣한 선생님의 핵심 사회 탐구 수업 교재' } },
  'item_kimmijin_sketchbook': { name: '김진믜의 풍경화 스케치북', icon: '🎨', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '미술 김진믜 선생님의 섬세한 풍경화 스케치북' } },
  'item_yosunyu_usb': { name: '요션유의 알고리즘 USB', icon: '💾', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '정보 요션유 선생님의 파이썬 코딩과 알고리즘 강의 자료가 담긴 고속 USB' } },
  'item_career_guidebook': { name: '진로 적성 검사 안내서', icon: '📘', count: 1, meta: { type: 'quest', isQuestItem: true, effect: '진로 귐즨숑 선생님의 진로 적성 검사 안내서' } },
  'equip_vintage_armband': { name: '선배의 낡은 승리 완장', icon: '🎗️', count: 1, meta: { type: 'equipment', slot: 'accessory', isQuestItem: true, stats: { atk: 3, def: 3 }, effect: '공격력 +3, 방어력 +3, [특수] 모든 획득 경험치 +10% 증가 (매각 불가)' } },
  'item_lib_book_pg': { name: '운동장 도서', icon: '📕', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '운동장 구석에서 수거한 연체 도서' } },
  'item_lib_book_of': { name: '교무실 도서', icon: '📘', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '교무실 앞에서 수거한 연체 도서' } },
  'item_lib_book_hi': { name: '역사관 도서', icon: '📗', count: 1, meta: { type: 'quest', hiddenInCodex: true, isQuestItem: true, effect: '역사관 앞에서 수거한 연체 도서' } },
  'item_soongsil_secret_gem': { name: '신비한 마력 조각', icon: '💎', count: 1, meta: { type: 'quest', hiddenInCodex: true, effect: '비밀 보물상자에서 드물게 발견되는 신비한 마력 조각' } },

  // 8. 100주년 기념관 언덕길 (Lv.15~20) 전리품
  'item_centennial_marble': { name: '백년 대리석 조각', icon: '🪨', count: 9999, meta: { type: 'material', effect: '100주년 기념관 언덕길 몬스터 전리품' } },
  'item_centennial_coin': { name: '백년 기념 주화', icon: '💰', count: 9999, meta: { type: 'material', effect: '100주년 기념관 언덕길 몬스터 전리품' } }

};

window.ALL_GAME_ITEMS = ALL_GAME_ITEMS;

// 매점 아이템 판매 가격 테이블 (소비품 판매 금지 / 장비 제작비 20% 환급 적용)
const ITEM_SELL_PRICES = {
  // 1. 기초 채집 재료
  'item_wood': 1, // 단단한 목재 (호칭교환 30개 = 30G 가치)
  'item_herb': 1, // 향긋한 허브 (호칭교환 30개 = 30G 가치)
  'item_forsythia': 2, // 노란 개나리 꽃잎 (20% 드랍)
  'item_ginkgo': 3, // 황금 은행잎 (부적 재료)

  // 2. 몬스터 / 보스 전리품
  'item_basketball_leather': 2, // 농구공 가죽 조각
  'item_futsal_leather': 2, // 탄력있는 풋살공 가죽 (유저 확정: 2G)
  'item_boss_leather': 15, // 질긴 보스의 가죽
  'item_bronze_heart': 30, // 청동 드래곤의 심장
  'equip_shoes_samdidas': 20,
    'item_perfect_exam': 50, // 💯 백점만점 시험지 (매점 매각 시 50G)
  'item_eval_paper': 25, // A+ 만점 수행평가지

  // 3. 1티어 나무 장비 (제작비 20G/15G의 20% 환급)
  'equip_wood_sword': 4, // 제작비 20G -> 20% = 4G
  'equip_wood_helmet': 3,
  'equip_wood_armor': 3,

  // 4. 2티어 가죽 / 개나리 장비 (제작비의 20% 환급)
  'equip_leather_sword': 10, // 제작비 50G -> 20% = 10G
  'equip_leather_helmet': 10, // 제작비 50G -> 20% = 10G
  'equip_leather_armor': 10, // 제작비 50G -> 20% = 10G
  'equip_leather_shoes': 10, // 2티어 신발 매각가 10G
  'equip_forsythia_ring': 20, // 제작비 100G -> 20% = 20G

  // 5. 3티어 청동 / 은행잎 장비 (제작비의 20% 환급)
  'equip_bronze_sword': 100, // 제작비 500G -> 20% = 100G
  'equip_bronze_helmet': 60, // 제작비 300G -> 20% = 60G
  'equip_bronze_armor': 60, // 제작비 300G -> 20% = 60G
  'equip_ginkgo_talisman': 100, // 제작비 500G -> 20% = 100G

  // 6. 4티어 헤리티지 장비 및 역사관 재료 (제작비의 20% 환급)
  'item_history_essence': 5,
  'item_unyielding_stone': 10,
  'equip_heritage_blade': 160, // 제작비 800G -> 20% = 160G
  'equip_heritage_helmet': 100, // 제작비 500G -> 20% = 100G
  'equip_heritage_armor': 100, // 제작비 500G -> 20% = 100G
  'equip_bronze_shoes': 30, // 3티어 청동 신발 매각가
  'equip_heritage_boots': 60, // 4티어 헤리티지 신발 매각가
  'equip_immortal_blade': 300,
  'equip_immortal_helmet': 200,
  'equip_immortal_armor': 240,
  'item_nutrition_essence': 5,
  'item_stainless_shard': 10,
  'equip_immortal_shoes': 100, // 5티어 불멸의 에어 농구화 매각가
  'equip_victory_medal': 200, // 제작비 1000G -> 20% = 200G
  'item_golden_laurel': 10, // 체육관 실내 농구장 Lv.15 재료
  'item_centennial_marble': 15, // 100주년 기념관 언덕 재료 매각가
  'item_centennial_coin': 150, // 100주년 기념관 언덕 환금 주화 매각가

  // 7. 최상위 엔드 레이드 전리품 & 퀘스트 아이템(매각 불가)
  'equip_omr_wand': 300,
  'equip_vintage_armband': 0, // 2004년 유물 장신구 (매각 불가)
  'equip_elevator_pass': 0, // 작동권 매점 판매 불가 (퀘스트 핵심 아이템)
  'item_golem_weakness_scroll': 0,
  'item_cafeteria_key': 0,
  'item_joshua_memo': 0,
  'item_okchohan_textbook': 0,
  'item_kimmijin_sketchbook': 0,
  'item_yosunyu_usb': 0,
  'item_career_guidebook': 0,
  'item_gym_key': 0,
  'item_lost_pe_ball': 0,
  'item_wet_team_vests': 0
};

// =========================================================================
// 🏪 매점 완제품 구매 목록 (골드 소모처 - 편의성 즉시 구매)
// =========================================================================
const STORE_BUY_ITEMS = [
  {
    id: 'item_red_potion',
    name: '빨간 물약',
    icon: '🧪',
    price: 30,
    desc: '사용 시 체력(HP) +10 즉시 회복',
    badge: '회복 물약',
    badgeColor: '#e11d48',
    meta: { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' }
  },
  {
    id: 'item_orange_potion',
    name: '주홍 물약',
    icon: '🧪',
    price: 80,
    requiredLevel: 5,
    desc: '사용 시 체력(HP) +25 대폭 회복',
    badge: '중급 회복',
    badgeColor: '#ea580c',
    meta: { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' }
  },
  {
    id: 'item_clear_potion',
    name: '맑은 물약',
    icon: '🧪',
    price: 150,
    requiredLevel: 10,
    desc: '사용 시 체력(HP) +40 대량 즉시 회복',
    badge: '고급 회복',
    badgeColor: '#06b6d4',
    meta: { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' }
  },
  {
    id: 'item_green_potion',
    name: '초록 물약',
    icon: '🧪',
    price: 80,
    requiredLevel: 5,
    desc: '사용 시 1분간 기본 이동속도 +10% 증가',
    badge: '신속 비약',
    badgeColor: '#16a34a',
    meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' }
  },
  {
    id: 'item_revive_scroll',
    name: '부활 주문서',
    icon: '📜',
    price: 100,
    desc: '사용 시 쓰러진 동료를 50% 체력으로 즉시 부활',
    badge: '성스러운 비전',
    badgeColor: '#7c3aed',
    meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '쓰러진 친구를 50% 체력으로 부활' }
  },
  {
    id: 'item_return_scroll',
    name: '귀환 주문서',
    icon: '📜',
    price: 100,
    desc: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동',
    badge: '귀환 비전',
    badgeColor: '#0284c7',
    meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동' }
  },
  {
    id: 'item_teleport_scroll',
    name: '순간이동 주문서',
    icon: '📜',
    price: 250,
    desc: '원하는 주요 구역(각 층 복도·운동장·체육관 광장·언덕·100주년 기념관)으로 즉시 이동',
    badge: '차원 도약',
    badgeColor: '#c084fc',
    meta: { type: 'consumable', slot: 'consumable', heal: 0, effect: '각 층 복도·운동장·체육관 광장·언덕·100주년 기념관 즉시 이동' }
  }
];
window.STORE_BUY_ITEMS = STORE_BUY_ITEMS;


// 호칭 교환소 4대 명예 호칭 정의 (목재 30개 -> 벌목왕, 허브 30개 -> 치유사, 골드 50 -> 숭실 부자, 백점만점 시험지 -> 시험의 제왕)
// =========================================================================
// 🌟 5층 진로 아카데미: 6대 직업 및 고유 패시브 스킬 정의
// =========================================================================
const JOB_PASSIVE_DEFINITIONS = [
  {
    id: 'medic',
    legacyId: 'doctor',
    name: '메딕 (Medic)',
    title: '🩺 수호의 메딕',
    icon: '👨‍⚕️',
    skillName: '치유의 손길 (Healing Touch)',
    effect: '3초당 자동 자연 치유량 3배 (3 HP 회복), 오답 체력 피해 10% 감소 & 회복 물약 효율 +20%',
    desc: '환자를 보살피고 동료의 상처를 치유하는 숭실의 힐러!',
    stats: { hpRegen: 3, penaltyReduction: 0.10, potionHealBonus: 0.20 }
  },
  {
    id: 'runner',
    legacyId: 'engineer',
    name: '러너 (Runner)',
    title: '⚡ 질주의 러너',
    icon: '🏃‍♂️',
    skillName: '쾌속 질주 (Swift Sprint)',
    effect: '기본 걷기 속도 +10% 상시 증가 & 질주(Shift) 대기 시간 단축 (4초 → 2.8초)',
    desc: '지치지 않는 체력과 빠른 스피드로 숭실을 누비는 육상 스타!',
    stats: { speedBonus: 0.10, dashCooldownMs: 2800 }
  },
  {
    id: 'scholar',
    legacyId: 'researcher',
    name: '스칼라 (Scholar)',
    title: '📚 지혜의 스칼라',
    icon: '🧙‍♂️',
    skillName: '지식의 탐구자 (Deep Knowledge)',
    effect: '모든 퀴즈 및 전투 정답 시 경험치(EXP) +15% 추가 획득',
    desc: '끊임없는 학구열과 지혜로 초고속 성장을 달성하는 학자!',
    stats: { expBonus: 0.15 }
  },
  {
    id: 'banker',
    legacyId: 'scientist',
    name: '뱅커 (Banker)',
    title: '🪙 황금의 뱅커',
    icon: '💼',
    skillName: '스마트 투자 (Smart Investment)',
    effect: '모든 골드(Gold) 획득량 +10% 추가 획득',
    desc: '밝은 경제 감각과 재테크 지혜로 부를 일구는 숭실 자산가!',
    stats: { goldBonus: 0.10 }
  },
  {
    id: 'fighter',
    legacyId: 'wrestler',
    altLegacyId: 'guardian',
    name: '파이터 (Fighter)',
    title: '🥊 불패의 파이터',
    icon: '🥊',
    skillName: '결정타 (Finishing Blow)',
    effect: '필드 몬스터 및 보스 레이드 공격 데미지 +10% 상승',
    desc: '강인한 피지컬과 날카로운 타격으로 몬스터를 제압하는 숭실의 격투가!',
    stats: { damageBonus: 0.10 }
  }
];

const CAREER_ESCAPE_CLUES = [
  {
    index: 1,
    id: 'career_clue_1',
    title: '🏥 적성검사 PC (의료/생명)',
    letter: 'D',
    stationName: '적성검사 컴퓨터',
    question: '환자의 아픔을 치료하고 생명을 살리는 고귀한 직업은 무엇일까요?\n\n💡 힌트: 영어 철자 D로 시작하는 6글자 단어입니다!',
    options: ['Dancer (무용수)', 'Driver (운전기사)', 'Doctor (의사)', 'Dentist (치과의사)'],
    answer: 'Doctor (의사)',
    clueReveal: '알파벳 [ D ]를 획득했습니다!'
  },
  {
    index: 2,
    id: 'career_clue_2',
    title: '🔬 과학 연구대 (학술/탐구)',
    letter: 'R',
    stationName: '과학 연구 실험대',
    question: '새로운 지식과 과학 기술을 깊이 탐색하고 발견하는 \'연구원\'을 뜻하는 영어 단어는?\n\n💡 힌트: R로 시작하며 research(연구하다)를 하는 전문가입니다!',
    options: ['Reader (독서가)', 'Researcher (연구원)', 'Runner (달리기 선수)', 'Reporter (기자)'],
    answer: 'Researcher (연구원)',
    clueReveal: '알파벳 [ R ]를 획득했습니다!'
  },
  {
    index: 3,
    id: 'career_clue_3',
    title: '💻 공학 작업대 (IT/기술)',
    letter: 'E',
    stationName: '공학 코딩석',
    question: '소프트웨어, 인공지능, 첨단 기계를 설계하고 만드는 \'공학자·엔지니어\'는?\n\n💡 힌트: E로 시작하며 엔진(engine)과 기술을 다루는 사람입니다!',
    options: ['Explorer (탐험가)', 'Editor (편집자)', 'Economist (경제학자)', 'Engineer (엔지니어)'],
    answer: 'Engineer (엔지니어)',
    clueReveal: '알파벳 [ E ]를 획득했습니다!'
  },
  {
    index: 4,
    id: 'career_clue_4',
    title: '🎨 예술 이젤 (문화/창작)',
    letter: 'A',
    stationName: '예술 창작 이젤',
    question: '풍부한 상상력과 아름다움을 그림, 조각, 음악으로 표현하는 \'예술가\'는?\n\n💡 힌트: A로 시작하며 art(예술)를 창작하는 사람입니다!',
    options: ['Actor (배우)', 'Artist (예술가)', 'Athlete (운동선수)', 'Author (작가)'],
    answer: 'Artist (예술가)',
    clueReveal: '알파벳 [ A ]를 획득했습니다!'
  },
  {
    index: 5,
    id: 'career_clue_5',
    title: '🤝 멘토링 데스크 (교육/리더십)',
    letter: 'M',
    stationName: '멘토링 데스크',
    question: '사람들에게 지혜와 꿈을 전하고 든든한 길잡이가 되어주는 \'조언자·멘토\'는?\n\n💡 힌트: M으로 시작하는 6글자 단어입니다!',
    options: ['Musician (음악가)', 'Magician (마술사)', 'Mechanic (정비사)', 'Mentor (멘토/조언자)'],
    answer: 'Mentor (멘토/조언자)',
    clueReveal: '알파벳 [ M ]를 획득했습니다!'
  },
  {
    index: 6,
    id: 'career_clue_6',
    title: '🔭 우주 탐구관 (자연/천문)',
    letter: 'S',
    stationName: '우주 탐구관',
    question: '자연의 법칙과 우주의 신비를 탐구하는 \'과학자\'를 뜻하는 영어 단어는?\n\n💡 힌트: S로 시작하며 science(과학)를 연구하는 학자입니다!',
    options: ['Sailor (항해사)', 'Soldier (군인)', 'Scientist (과학자)', 'Singer (가수)'],
    answer: 'Scientist (과학자)',
    clueReveal: '알파벳 [ S ]를 획득했습니다!'
  },
  {
    index: 7,
    id: 'career_clue_7',
    isDecoy: true,
    title: '💼 골동품 서류가방 (미지의 단서)',
    letter: 'P',
    stationName: '골동품 가죽 서류가방',
    question: '빛바랜 서류가방 틈새에서 수수께끼 쪽지가 발견되었습니다!\n\n\"모든 단서가 정답으로 이어지는 것은 아니다...\n어둠 속에서 반짝이는 것은 모두 금이 아니다. (All that glitters is not gold.)\"\n\n이 가방에 새겨진 악기 단어는 무엇일까요?\n💡 힌트: P로 시작하는 5글자 건반 악기입니다!',
    options: ['Violin (바이올린)', 'Guitar (기타)', 'Piano (피아노)', 'Drum (드럼)'],
    answer: 'Piano (피아노)',
    clueReveal: '알파벳 [ P ]를 발견했습니다! ...어라? 🤔 칠판의 6자리 비밀 암호(D-R-E-A-M-S) 어디에도 \'P\'가 들어갈 자리가 없는 것 같습니다!\n\n💡 [주의]: 탈출 정답과 관련 없는 낚시 단서인 것 같습니다! 🎣'
  },
  {
    index: 8,
    id: 'career_clue_8',
    isDecoy: true,
    title: '🎙️ 방송 마이크 부스 (미디어/음향)',
    letter: 'K',
    stationName: '방송 마이크 부스',
    question: '스튜디오 마이크 콘솔에서 수상한 오디오 대본 쪽지가 발견되었습니다!\n\n"마이크를 켜고 방송을 시작하지만, 이 주파수는 탈출구로 연결되지 않는다...\n빛나는 무대 뒤에는 언제나 또 다른 함정이 도사리고 있다."\n\n임금이나 국왕을 뜻하는 영어 단어는 무엇일까요?\n💡 힌트: K로 시작하는 4글자 단어입니다!',
    options: ['Queen (여왕)', 'Prince (왕자)', 'King (국왕)', 'Knight (기사)'],
    answer: 'King (국왕)',
    clueReveal: '알파벳 [ K ]를 발견했습니다! ...어라? 🤔 칠판의 6자리 비밀 암호(D-R-E-A-M-S) 어디에도 \'K\'가 들어갈 자리가 없습니다!\n\n💡 [주의]: 탈출 정답과 관련 없는 낚시 단서인 것 같습니다! 🎣'
  }
];

const TITLE_DEFINITIONS = [
  {
    id: 'title_history_bearer',
    name: '🏛️ 역사를 기억하는 자',
    desc: '숭실역사관 4대 전시관을 모두 탐방하고 130년의 역사와 사명을 마음에 새긴 숭실의 후예!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_wood_king',
    name: '🪵 숭실 벌목왕',
    desc: '수많은 영어 문제를 풀고 학교 나무를 가꾼 진정한 벌목의 달인!',
    costType: 'item',
    costItem: 'item_wood',
    costItemName: '단단한 목재',
    costAmount: 30
  },
  {
    id: 'title_forest_healer',
    name: '🌿 숲의 치유사',
    desc: '자연의 향기로운 약초를 모아 동료들의 생명을 보살피는 숭실의 힐러!',
    costType: 'item',
    costItem: 'item_herb',
    costItemName: '향긋한 허브',
    costAmount: 30
  },
  {
    id: 'title_soongsil_rich',
    name: '🪙 숭실 부자',
    desc: '꾸준한 퀴즈와 근면한 상거래로 황금 200골드를 당당히 보유한 자산가!',
    costType: 'gold',
    costAmount: 200
  },
  {
    id: 'title_exam_lord',
    name: '📚 시험의 제왕',
    desc: '중간고사 대마왕을 격파하고 백점만점 시험지를 획득한 숭실 최고의 지성!',
    costType: 'item',
    costItem: 'item_perfect_exam',
    costItemName: '💯 백점만점 시험지',
    costAmount: 1
  },
  { id: 'title_job_medic', name: '🩺 수호의 메딕', desc: '5층 진로상담실 방탈출을 통과하고 메딕(Medic)으로 전직한 숭실의 힐러!', costType: 'quest', costAmount: 0 },
  { id: 'title_job_runner', name: '⚡ 질주의 러너', desc: '5층 진로상담실 방탈출을 통과하고 러너(Runner)로 전직한 육상 스타!', costType: 'quest', costAmount: 0 },
  { id: 'title_job_scholar', name: '📚 지혜의 스칼라', desc: '5층 진로상담실 방탈출을 통과하고 스칼라(Scholar)로 전직한 지혜의 학자!', costType: 'quest', costAmount: 0 },
  { id: 'title_job_banker', name: '🪙 황금의 뱅커', desc: '5층 진로상담실 방탈출을 통과하고 뱅커(Banker)로 전직한 숭실 자산가!', costType: 'quest', costAmount: 0 },
  { id: 'title_job_fighter', name: '🥊 불패의 파이터', desc: '5층 진로상담실 방탈출을 통과하고 파이터(Fighter)로 전직한 불패의 격투가!', costType: 'quest', costAmount: 0 },
  {
    id: 'title_drummer',
    name: '🥁 영혼의 드러머',
    desc: '1학년 4반 후니후니 선생님의 20문제 도덕 비트를 모두 완벽하게 정복한 드러머!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_avid_reader',
    name: '📖 다독왕',
    desc: '2층 숭실 도서관의 7대 테마 서가(문학, 자연과학, 어학, 역사, 예술·체육, 정기간행물, 교양만화)를 모두 탐독한 열정적인 독서가!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_uphill_master',
    name: '🏃 폭풍의 지각생',
    desc: '숭실중학교 정문 급경사 2,500m 언덕길을 지각 위기에서 폭풍처럼 질주하여 S랭크로 주파한 전설의 러너!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_recycle_king',
    name: '♻️ 분리수거왕',
    desc: '6층 복도 분리수거함에서 환경과 지구를 지키는 올바른 분리배출 퀴즈를 완벽하게 통과한 환경 지킴이!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_time_connector',
    name: '🕰️ 시간을 잇는 자',
    desc: '야외 스탠드 관람석 틈새에 숨겨진 2004년 선배들의 타임캡슐 4단계 추리 퍼즐을 모두 풀고 감동의 편지를 발굴한 모험가!',
    costType: 'quest',
    costAmount: 0
  },
  {
    id: 'title_centennial_guardian',
    name: '🏛️ 백년의 수호자',
    desc: '100주년 기념관 평지 광장에 강림한 중간보스 [🗿 백년의 대리석 수호거상]을 선착순으로 토벌한 영웅!',
    costType: 'quest',
    costAmount: 0
  }
];

window.BOSS_CONFIG = {
  active: false,
  stoppedByTeacher: true,
  name: '🐲 청동 드래곤',
  level: 15,
  mode: 'coop',
  unitFilter: 'ALL',
  maxHp: 3300,
  currentHp: 3300,
  atk: 45,
  def: 15,
  rewardGold: 250,
  rewardExp: 400
};

// QUEST_DEFINITIONS loaded from js/quests_data.js

class MainApp {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.engine = new GameEngine(this.canvas);
    this.quizManager = new QuizManager();
    this.craftingManager = new CraftingManager();
    this.networkManager = new NetworkManager(this.engine);

    window.NetworkManager = this.networkManager;

    if (window.BrawlBall) {
      window.BrawlBall.init(this.engine, this.networkManager);
    }

    this.isServerOpen = true;
    this.serverClosedMessage = '';
    this.allowEmergencyStudentLogin = false;
    this.requireRosterWhitelist = false;
    this.allowedEmailDomain = 'senedu.kr';

    this.playerData = {
      name: '',
      studentId: '',
      grade: 1,
      avatar: 'student_m1',
      level: 1,
      exp: 0,
      gold: 10,
      baseHp: 100,
      hp: 100,
      maxHp: 100,
      baseAtk: 10,
      atk: 10,
      baseDef: 2,
      def: 2,
      equipment: {
        helmet: null,
        armor: null,
        weapon: null,
        shoes: null,
        accessory: null,
        accessory2: null
      },
      isAccessory2Unlocked: false,
      ownedCostumes: [],
      equippedCostume: { head: null, outfit: null },
      hasMagicGemAura: false,
      magicGemAuraEnabled: false,
      magicGemGroundAuraEnabled: false,
      teacherAuraEnabled: true,
      teacherGroundAuraEnabled: true,
      teacherAuraStyle: 'teacher',
      teacherGroundAuraStyle: 'teacher',
      weaponEnhancements: { equip_immortal_blade: 0, equip_omr_wand: 0 },
      hasReceivedSoongsilGift: false,
      hasTalkedGraduate: false,
      hasOpenedSecretLocker: false,
      hasCheckedMirror: false,
      hasOpenedLostBox: false,
      hasCheckedSchoolBus: false,
      hasShockedEVCharger: false,
      hasClearedPEJump: false,
      healthCabinetClaimed: false,
      hasReadDevNote: false,
      hasReadDevNote1: false,
      hasReadDevNote2: false,
      hasReadDevNote3: false,
      hasReadDevNote4: false,
      hasReadDevNote5: false,
      hasReadDevNoteLibrary: false,
      hasClearedDragonRaid: false,
      hasClearedCerberusRaid: false,
      hasClearedFinalGodRaid: false,
      hasClearedMemorialMidBoss: false,
      hasClearedClass704: false,
      solvedMoralQuestionIds: [],
      job: null,
      hasEscapedCareerRoom: false,
      careerClues: [false, false, false, false, false, false],
      titles: [],
      equippedTitle: null,
      quests: {},
      juncheolGuestbookNote: '',
      secretHistoryRoomUnlocked: false,
      openedSecretHistoryChest: false,
      hiddenQuestCareer1: null,
      hasHangangwooBookmark: false,
      hiddenQuestCareer2: null,
      inventory: []
    };

    this.ITEM_SELL_PRICES = ITEM_SELL_PRICES;
    this.TITLE_DEFINITIONS = TITLE_DEFINITIONS;
    this.JOB_PASSIVE_DEFINITIONS = JOB_PASSIVE_DEFINITIONS;
    this.CAREER_ESCAPE_CLUES = CAREER_ESCAPE_CLUES;

    this.bossState = {
      currentHp: window.BOSS_CONFIG.maxHp,
      maxHp: window.BOSS_CONFIG.maxHp,
      currentQuestion: null
    };

    // DOM Elements
    this.hudName = document.getElementById('hud-name');
    this.hudLevel = document.getElementById('hud-level');
    this.hudGold = document.getElementById('hud-gold');
    this.hudAtk = document.getElementById('hud-atk');
    this.hudDef = document.getElementById('hud-def');
    this.hudLocation = document.getElementById('hud-location');
    this.floorTag = document.getElementById('current-floor-tag');

    // Modals
    this.modalLogin = document.getElementById('modal-login');
    this.modalInventory = document.getElementById('modal-inventory');
    this.modalEquipment = document.getElementById('modal-equipment');
    this.modalBossRaid = document.getElementById('modal-boss-raid');
    this.modalFieldBattle = document.getElementById('modal-field-battle');
    this.modalTeacher = document.getElementById('modal-teacher');
    this.currentFieldMob = null;
    this.fieldBattleQuestion = null;

    this.invGoldDisplay = document.getElementById('inv-gold-display');
    this.invAtkDisplay = document.getElementById('inv-atk-display');
    this.invDefDisplay = document.getElementById('inv-def-display');
    this.invGrid = document.getElementById('inv-items-grid');

    this.activeBuffs = {};
    this.buffInterval = null;

    this.initControls();
    this.initModals();
    this.initTeacherAdmin();
    this.initQuestTracker();
    this.initServerStatusMonitor();
    this.initLoginNoticeUI();
    this.loadLoginNotice();
    this.recalcCombatStats();
  }

  escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  getAdminHeaders(extra = {}) {
    const token = (this.playerData && this.playerData.teacherToken) ? this.playerData.teacherToken : '';
    return token ? { ...extra, 'X-Teacher-Token': token } : { ...extra };
  }

  showGameDialog(title, message, icon = '💬', onClose = null) {
    if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
      window.RPGDialog.show(title, message, icon, onClose);
      return;
    }
    alert(title ? `[${title}]\n\n${message}` : message);
    if (typeof onClose === 'function') onClose();
  }

  showAlertDialog(rawMessage, onClose = null) {
    if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') {
      window.RPGDialog.showAlert(rawMessage, onClose);
      return;
    }
    if (window.RPGDialog && typeof window.RPGDialog.showFromAlert === 'function') {
      window.RPGDialog.showFromAlert(rawMessage, onClose);
      return;
    }
    alert(rawMessage);
    if (typeof onClose === 'function') onClose();
  }

  confirmGameDialog(title, message, icon = '❓', confirmText = '확인', cancelText = '취소') {
    return new Promise((resolve) => {
      if (window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
        window.RPGDialog.confirm(
          title,
          message,
          icon,
          () => resolve(true),
          () => resolve(false),
          confirmText,
          cancelText
        );
      } else {
        resolve(confirm(title ? `[${title}]\n\n${message}` : message));
      }
    });
  }

  async verifyTeacherPasswordOffline(pwd) {
    const expectedHash = '7144b2256875d81279418df540fe595a27a8c7edd558fe0f4f1d8e3dc988ea56';
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(pwd));
      const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      return hex === expectedHash;
    }
    return false;
  }

  setServerStatus(isOnline) {
    this.isServerOnline = isOnline;
    this.updateServerGateUI();
  }

  initServerStatusMonitor() {
    this.isServerOnline = true;
    if (this._serverProbeTimer) {
      clearTimeout(this._serverProbeTimer);
      this._serverProbeTimer = null;
    }

    const MAX_PROBE_RETRIES = 15;
    const PROBE_RETRY_MS = 4000;
    let probeAttempts = 0;

    const scheduleNextProbe = () => {
      if (probeAttempts >= MAX_PROBE_RETRIES) return;
      if (this.modalLogin && this.modalLogin.classList.contains('hidden')) return;
      if (this._serverProbeTimer) clearTimeout(this._serverProbeTimer);
      this._serverProbeTimer = setTimeout(() => {
        this._serverProbeTimer = null;
        probeServer();
      }, PROBE_RETRY_MS);
    };

    // 실시간 서버 상태는 NetworkManager의 Socket.IO 연결/해제 이벤트(connect/disconnect)로 동기화됩니다.
    // 최초 접속 시 Render 슬립 해제(콜드 스타트)를 고려해 온라인 응답이 올 때까지 자동 재시도합니다.
    const probeServer = async () => {
      probeAttempts += 1;
      const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      try {
        const res = await fetch('/api/health', { method: 'GET', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined });
        if (!res.ok) {
          this.isServerOnline = false;
          this.updateServerGateUI();
          scheduleNextProbe();
          return;
        }
        this.isServerOnline = true;
        this.updateServerGateUI();

        const [statusRes, authRes] = await Promise.all([
          fetch('/api/server-status', { method: 'GET', cache: 'no-store' }).catch(() => null),
          fetch('/api/auth-config', { method: 'GET', cache: 'no-store' }).catch(() => null)
        ]);
        let syncedBoth = false;
        if (statusRes && statusRes.ok) {
          const statusData = await statusRes.json().catch(() => null);
          if (statusData && typeof statusData.isOpen === 'boolean') {
            this.onServerStateSync(statusData);
            syncedBoth = true;
          }
        }
        if (authRes && authRes.ok) {
          const authData = await authRes.json().catch(() => null);
          if (authData) this.applyAuthConfig(authData);
        } else {
          syncedBoth = false;
        }
        if (syncedBoth && this._serverProbeTimer) {
          clearTimeout(this._serverProbeTimer);
          this._serverProbeTimer = null;
        } else if (!syncedBoth) {
          scheduleNextProbe();
        }
      } catch (_) {
        this.isServerOnline = false;
        this.updateServerGateUI();
        scheduleNextProbe();
      } finally {
        if (tid) clearTimeout(tid);
      }
    };

    probeServer();
  }

  buildMaintenanceNoticeBody(timeText) {
    const t = String(timeText || '').trim() || '추후 공지';
    return (
      '보다 안정적인 학습 환경과 기능 업데이트를 위해 아래 시간 동안 서버 점검이 진행됩니다.\n\n' +
      '• 점검 시간: ' + t + '\n' +
      '• 점검 중에는 접속 및 학습 기록 저장이 일시 중단됩니다.\n' +
      '• 점검 시작 5분 전에는 진행 중인 학습을 마무리해 주세요.\n\n' +
      '점검 완료 후 더욱 쾌적한 환경으로 찾아뵙겠습니다!'
    );
  }

  getLoginNoticePalette(badge) {
    const b = String(badge || '');
    if (b.includes('이벤트')) {
      return { border: '#22c55e', bg: 'rgba(34, 197, 94, 0.22)', text: '#bbf7d0', grad: 'rgba(21, 128, 61, 0.35)' };
    }
    if (b.includes('점검')) {
      return { border: '#38bdf8', bg: 'rgba(56, 189, 248, 0.22)', text: '#bae6fd', grad: 'rgba(2, 132, 199, 0.35)' };
    }
    return { border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.22)', text: '#fde68a', grad: 'rgba(180, 83, 9, 0.35)' };
  }

  getTodayDateKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  isLoginNoticeHiddenToday(version) {
    try {
      const raw = localStorage.getItem('soongsil_login_notice_hide');
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.date === this.getTodayDateKey() && Number(parsed.version) === Number(version));
    } catch (_) {
      return false;
    }
  }

  setLoginNoticeHiddenToday(version) {
    try {
      localStorage.setItem('soongsil_login_notice_hide', JSON.stringify({
        date: this.getTodayDateKey(),
        version: Math.max(1, Math.floor(Number(version) || 1))
      }));
    } catch (_) {}
  }

  renderLoginNoticeModal(notice, opts = {}) {
    const n = notice || this.loginNotice || {
      enabled: true,
      badge: '📢 공지사항',
      title: '🏫 숭실중학교 영어 RPG에 오신 것을 환영합니다!',
      body: '',
      version: 1
    };
    const card = document.getElementById('login-notice-card');
    const header = document.getElementById('login-notice-header');
    const badgeEl = document.getElementById('login-notice-badge');
    const titleEl = document.getElementById('login-notice-title');
    const bodyEl = document.getElementById('login-notice-body');
    const hideLabel = document.getElementById('login-notice-hide-label');
    const hideCheck = document.getElementById('check-login-notice-hide-today');
    const confirmBtn = document.getElementById('btn-login-notice-confirm');

    const pal = this.getLoginNoticePalette(n.badge);
    if (card) card.style.borderColor = pal.border;
    if (header) {
      header.style.background = `linear-gradient(135deg, ${pal.grad}, rgba(15, 23, 42, 0.95))`;
      header.style.borderBottomColor = pal.border;
    }
    if (badgeEl) {
      badgeEl.innerText = n.badge || '📢 공지사항';
      badgeEl.style.background = pal.bg;
      badgeEl.style.color = pal.text;
      badgeEl.style.borderColor = pal.border;
    }
    if (titleEl) titleEl.innerText = n.title || '공지사항';
    if (bodyEl) bodyEl.innerText = n.body || '';
    if (hideCheck) hideCheck.checked = false;
    if (hideLabel) hideLabel.style.display = opts.previewOnly ? 'none' : 'flex';
    if (confirmBtn) {
      confirmBtn.innerText = opts.previewOnly ? '미리보기 닫기' : '확인했습니다 · 로그인하러 가기 🚀';
    }
    this._loginNoticePreviewOnly = !!opts.previewOnly;
    this._loginNoticeRenderingVersion = Math.max(1, Math.floor(Number(n.version) || 1));
  }

  openLoginNoticeModal(notice = null, opts = {}) {
    const modal = document.getElementById('modal-login-notice');
    if (!modal) return;
    this.renderLoginNoticeModal(notice || this.loginNotice, opts);
    modal.classList.remove('hidden');
  }

  closeLoginNoticeModal() {
    const modal = document.getElementById('modal-login-notice');
    if (modal) modal.classList.add('hidden');
    if (!this._loginNoticePreviewOnly) {
      const hideCheck = document.getElementById('check-login-notice-hide-today');
      if (hideCheck && hideCheck.checked) {
        const ver = this._loginNoticeRenderingVersion || (this.loginNotice && this.loginNotice.version) || 1;
        this.setLoginNoticeHiddenToday(ver);
      }
    }
    this._loginNoticePreviewOnly = false;
  }

  initLoginNoticeUI() {
    const btnConfirm = document.getElementById('btn-login-notice-confirm');
    if (btnConfirm && !btnConfirm._bound) {
      btnConfirm._bound = true;
      btnConfirm.addEventListener('click', () => {
        if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
        this.closeLoginNoticeModal();
      });
    }

    const btnOpen = document.getElementById('btn-open-login-notice');
    if (btnOpen && !btnOpen._bound) {
      btnOpen._bound = true;
      btnOpen.addEventListener('click', () => {
        if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
        this.openLoginNoticeModal(this.loginNotice);
      });
    }
  }

  async loadLoginNotice() {
    try {
      const res = await fetch('/api/login-notice', { method: 'GET', cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (!data || !data.notice) return;
      this.loginNotice = data.notice;
      if (typeof this.syncAdminLoginNoticeEditor === 'function') {
        this.syncAdminLoginNoticeEditor(this.loginNotice);
      }

      const loginModal = document.getElementById('modal-login');
      const isAtLoginScreen = Boolean(loginModal && !loginModal.classList.contains('hidden'));
      if (isAtLoginScreen && this.loginNotice.enabled && !this.isLoginNoticeHiddenToday(this.loginNotice.version)) {
        this.openLoginNoticeModal(this.loginNotice);
      }
    } catch (_) {}
  }

  onLoginNoticeUpdated(notice) {
    if (!notice) return;
    this.loginNotice = notice;
    if (typeof this.syncAdminLoginNoticeEditor === 'function') {
      this.syncAdminLoginNoticeEditor(notice);
    }
    const loginModal = document.getElementById('modal-login');
    const noticeModal = document.getElementById('modal-login-notice');
    const isAtLoginScreen = Boolean(loginModal && !loginModal.classList.contains('hidden'));
    if (isAtLoginScreen && notice.enabled && !this.isLoginNoticeHiddenToday(notice.version)) {
      this.openLoginNoticeModal(notice);
    } else if (!notice.enabled && noticeModal && !noticeModal.classList.contains('hidden') && !this._loginNoticePreviewOnly) {
      noticeModal.classList.add('hidden');
    }
  }

  applyAuthConfig(data = {}) {
    if (typeof data.allowEmergencyStudentLogin === 'boolean') {
      this.allowEmergencyStudentLogin = data.allowEmergencyStudentLogin;
    }
    if (typeof data.requireRosterWhitelist === 'boolean') {
      this.requireRosterWhitelist = data.requireRosterWhitelist;
    }
    if (typeof data.allowedDomain === 'string' && data.allowedDomain.trim()) {
      this.allowedEmailDomain = data.allowedDomain.trim();
    } else if (typeof data.allowedEmailDomain === 'string' && data.allowedEmailDomain.trim()) {
      this.allowedEmailDomain = data.allowedEmailDomain.trim();
    }
    this.updateAuthModeUI();
  }

  updateAuthModeUI() {
    const checkIsTeacher = document.getElementById('check-is-teacher');
    const isTeacherChecked = !!(checkIsTeacher && checkIsTeacher.checked);
    const emergencyBanner = document.getElementById('emergency-login-banner');
    const studentIdNameRow = document.getElementById('student-id-name-row');
    const syncBadgeEl = document.getElementById('student-id-sync-badge');
    const groupStudentId = document.getElementById('group-student-id');
    const groupStudentNickname = document.getElementById('group-student-nickname');
    const groupStudentEmail = document.getElementById('group-student-email');
    const groupStudentPin = document.getElementById('group-student-pin');
    const emailInput = document.getElementById('input-student-email');
    const pinInput = document.getElementById('input-student-pin');

    if (studentIdNameRow) studentIdNameRow.style.display = isTeacherChecked ? 'none' : 'flex';
    if (syncBadgeEl) syncBadgeEl.style.display = isTeacherChecked ? 'none' : '';
    if (emergencyBanner) emergencyBanner.classList.toggle('hidden', isTeacherChecked || !this.allowEmergencyStudentLogin);
    if (groupStudentId) groupStudentId.style.display = isTeacherChecked ? 'none' : 'flex';
    if (groupStudentNickname) groupStudentNickname.style.display = isTeacherChecked ? 'none' : 'flex';
    if (groupStudentEmail) groupStudentEmail.style.display = isTeacherChecked ? 'none' : 'flex';
    if (groupStudentPin) groupStudentPin.style.display = isTeacherChecked ? 'none' : 'flex';

    if (!isTeacherChecked) {
      const domain = this.allowedEmailDomain || 'senedu.kr';
      const suffixEl = document.getElementById('student-email-domain-suffix');
      if (suffixEl) suffixEl.innerText = '@' + domain;
      if (emailInput) {
        emailInput.placeholder = this.allowEmergencyStudentLogin
          ? '선택 입력 (비상 모드) 또는 학교 아이디'
          : '예: hong123';
      }
      if (pinInput) {
        pinInput.placeholder = this.allowEmergencyStudentLogin
          ? '숫자 4자리 (비상 모드에서는 비워도 입장)'
          : '숫자 4자리 (최초 접속 시 설정)';
      }
    }

    const teacherEmergBadge = document.getElementById('teacher-emergency-badge');
    const btnToggleEmergency = document.getElementById('btn-teacher-toggle-emergency-login');
    if (teacherEmergBadge) {
      if (this.allowEmergencyStudentLogin) {
        teacherEmergBadge.innerText = '🆘 비상 로그인(학번+이름) 허용 중';
        teacherEmergBadge.style.background = 'rgba(16, 185, 129, 0.2)';
        teacherEmergBadge.style.borderColor = '#10b981';
        teacherEmergBadge.style.color = '#34d399';
      } else {
        teacherEmergBadge.innerText = '🔐 @senedu.kr 이메일 + 4자리 PIN 모드';
        teacherEmergBadge.style.background = 'rgba(56, 189, 248, 0.15)';
        teacherEmergBadge.style.borderColor = '#38bdf8';
        teacherEmergBadge.style.color = '#38bdf8';
      }
    }
    if (btnToggleEmergency) {
      btnToggleEmergency.innerText = this.allowEmergencyStudentLogin ? '🔐 이메일+PIN 모드로 전환' : '🆘 비상 로그인 켜기';
    }

    const teacherRosterBadge = document.getElementById('teacher-roster-badge');
    const btnToggleRoster = document.getElementById('btn-teacher-toggle-roster-whitelist');
    if (teacherRosterBadge) {
      if (this.requireRosterWhitelist) {
        teacherRosterBadge.innerText = '📋 명단 제한 ON (등록 학생만)';
        teacherRosterBadge.style.background = 'rgba(245, 158, 11, 0.2)';
        teacherRosterBadge.style.borderColor = '#f59e0b';
        teacherRosterBadge.style.color = '#fde047';
      } else {
        teacherRosterBadge.innerText = '📋 명단 제한 OFF (자유 가입)';
        teacherRosterBadge.style.background = 'rgba(148, 163, 184, 0.15)';
        teacherRosterBadge.style.borderColor = '#64748b';
        teacherRosterBadge.style.color = '#cbd5e1';
      }
    }
    if (btnToggleRoster) {
      btnToggleRoster.innerText = this.requireRosterWhitelist ? '📋 명단 제한 끄기' : '📋 명단 제한 켜기';
    }
  }

  initControls() {
    const dpadContainer = document.getElementById('dpad-container');
    const dpadBtns = Array.from(document.querySelectorAll('.dpad-btn[data-dir]'));
    let activeDpadDir = null;
    let activeDpadPointerId = null;

    const setActiveDpadDir = (nextDir) => {
      if (activeDpadDir === nextDir) return;
      if (activeDpadDir) {
        this.engine.setDirectionInput(activeDpadDir, false);
        const prevBtn = dpadBtns.find(b => b.getAttribute('data-dir') === activeDpadDir);
        if (prevBtn) prevBtn.classList.remove('active');
      }
      activeDpadDir = nextDir || null;
      if (activeDpadDir) {
        this.engine.setDirectionInput(activeDpadDir, true);
        const nextBtn = dpadBtns.find(b => b.getAttribute('data-dir') === activeDpadDir);
        if (nextBtn) nextBtn.classList.add('active');
      }
    };

    const resolveDpadDirAtPoint = (clientX, clientY) => {
      const target = document.elementFromPoint(clientX, clientY);
      const btn = target && target.closest ? target.closest('.dpad-btn[data-dir]') : null;
      return btn ? btn.getAttribute('data-dir') : null;
    };

    if (dpadContainer) {
      dpadContainer.addEventListener('pointerdown', (e) => {
        if (this.hasOpenModal()) return;
        const dir = resolveDpadDirAtPoint(e.clientX, e.clientY);
        if (!dir) return;
        e.preventDefault();
        activeDpadPointerId = e.pointerId;
        if (typeof dpadContainer.setPointerCapture === 'function') {
          try { dpadContainer.setPointerCapture(e.pointerId); } catch (_) {}
        }
        setActiveDpadDir(dir);
      });

      dpadContainer.addEventListener('pointermove', (e) => {
        if (activeDpadPointerId !== null && e.pointerId !== activeDpadPointerId) return;
        if (activeDpadPointerId === null && e.buttons === 0) return;
        e.preventDefault();
        const dir = resolveDpadDirAtPoint(e.clientX, e.clientY);
        if (dir) setActiveDpadDir(dir);
      });

      const releaseDpad = (e) => {
        if (activeDpadPointerId !== null && e.pointerId !== activeDpadPointerId) return;
        if (e) e.preventDefault();
        activeDpadPointerId = null;
        setActiveDpadDir(null);
      };

      dpadContainer.addEventListener('pointerup', releaseDpad);
      dpadContainer.addEventListener('pointercancel', releaseDpad);
      dpadContainer.addEventListener('lostpointercapture', releaseDpad);
    }

    const btnA = document.getElementById('btn-action-a');
    const btnB = document.getElementById('btn-action-b');

    // Dashing state and cooldown management (학생: 3초 자동 질주 → 종료 후 4초 쿨타임 / 러너 2.8초)
    this.dashState = {
      isDashing: false,
      startTime: 0,
      durationMs: 3000,
      cooldownMs: 4000,
      cooldownEndTime: 0,
      animInterval: null,
      activeAnimInterval: null,
      durationTimeout: null
    };

    const setDashActiveVisual = (active, remainingMs = 0) => {
      const btnBEl = document.getElementById('btn-action-b');
      const mobileBtnBEl = document.getElementById('btn-mobile-b');
      const remText = `${Math.max(0, remainingMs / 1000).toFixed(1)}s`;
      if (btnBEl) {
        btnBEl.classList.toggle('btn-b-dashing', !!active);
        const sub = btnBEl.querySelector('.btn-sub');
        if (sub && active) sub.textContent = `질주 ${remText}`;
      }
      if (mobileBtnBEl) {
        mobileBtnBEl.classList.toggle('btn-b-dashing', !!active);
        const label = mobileBtnBEl.querySelector('.mobile-btn-label');
        if (label && active) label.textContent = remText;
      }
      if (!active && typeof this.updateDashButtonUI === 'function') {
        this.updateDashButtonUI();
      }
    };

    this.startDash = () => {
      if (!this.engine || !this.engine.player || this.hasOpenModal()) return;

      // 3v3 Brawl Ball Sliding Tackle
      if (window.BrawlBall && !this.engine.player.noclip && this.engine.player.room === 'playground' && window.BrawlBall.isPlayerInCourt(this.engine.player.x, this.engine.player.y)) {
        window.BrawlBall.tryTackle();
      }

      const isTeacher = !!this.engine.player.isTeacher;
      const hasShoes = !!this.engine.player.hasRunningShoes;

      if (!hasShoes && !isTeacher) {
        // 신발 미착용 시 아무 알림 없이 조용히 무시 (사용자 요청)
        return;
      }

      // 2층 도서관 정숙 구역: 대시 상태/쿨타임을 시작하지 않고 정숙 경고만 표시
      if (this.engine.player.room === 'hallway' && this.engine.player.floor === 2) {
        this.engine.setDashing(true);
        return;
      }

      if (!isTeacher && this.isFallenAftereffectActive && this.isFallenAftereffectActive()) {
        const remSec = Math.max(1, Math.ceil((this.playerData.aftereffectUntil - Date.now()) / 1000));
        this.showToast(`🤕 기절 후유증 중에는 달릴 수 없습니다! (${remSec}초 남음 · 보건실·정수기·물약으로 즉시 해제)`, 'warning');
        return;
      }

      const now = Date.now();
      if (!isTeacher && now < this.dashState.cooldownEndTime) {
        const remainingSec = ((this.dashState.cooldownEndTime - now) / 1000).toFixed(1);
        this.showToast(`⏳ [숨고르기] 달리기 재사용 대기 중입니다... (${remainingSec}초)`, 'warning');
        return;
      }

      if (this.dashState.isDashing) return;

      this.dashState.isDashing = true;
      this.dashState.startTime = now;
      this.engine.setDashing(true);

      if (!isTeacher) {
        clearTimeout(this.dashState.durationTimeout);
        clearInterval(this.dashState.activeAnimInterval);
        const endAt = now + this.dashState.durationMs;
        setDashActiveVisual(true, this.dashState.durationMs);
        this.dashState.activeAnimInterval = setInterval(() => {
          if (!this.dashState.isDashing) {
            clearInterval(this.dashState.activeAnimInterval);
            return;
          }
          const rem = Math.max(0, endAt - Date.now());
          setDashActiveVisual(true, rem);
        }, 100);
        this.dashState.durationTimeout = setTimeout(() => {
          if (this.dashState.isDashing) {
            this.stopDash(true);
          }
        }, this.dashState.durationMs);
      }
    };

    this.stopDash = (fromTimeout = false, opts = {}) => {
      if (!this.engine || !this.engine.player) return;
      if (!this.dashState.isDashing) return;

      const isTeacher = !!this.engine.player.isTeacher;
      // 학생은 3초 자동질주: 키/버튼을 떼도(fromRelease) 3초가 끝날 때까지 유지
      if (!isTeacher && opts && opts.fromRelease) {
        return;
      }

      this.dashState.isDashing = false;
      clearTimeout(this.dashState.durationTimeout);
      clearInterval(this.dashState.activeAnimInterval);
      setDashActiveVisual(false, 0);
      this.engine.setDashing(false);

      if (!isTeacher && !(opts && opts.skipCooldown)) {
        const isRunner = !!(this.playerData && (this.playerData.job === 'runner' || this.playerData.job === 'engineer'));
        const cdMs = isRunner ? 2800 : this.dashState.cooldownMs;
        this.triggerDashCooldown(cdMs);
      }
    };

    this.triggerDashCooldown = (cooldownMs) => {
      this.dashState.cooldownEndTime = Date.now() + cooldownMs;
      const overlay = document.getElementById('btn-b-cooldown-overlay');
      const dial = document.getElementById('btn-b-clock-dial');
      const hand = document.getElementById('btn-b-clock-hand');
      const secText = document.getElementById('btn-b-cooldown-sec');
      const btnBEl = document.getElementById('btn-action-b');
      const mobileOverlay = document.getElementById('btn-mobile-b-cooldown-overlay');
      const mobileSecText = document.getElementById('btn-mobile-b-cooldown-sec');

      if (overlay) overlay.classList.remove('hidden');
      if (mobileOverlay) mobileOverlay.classList.remove('hidden');
      if (btnBEl) btnBEl.style.cursor = 'not-allowed';

      clearInterval(this.dashState.animInterval);
      this.dashState.animInterval = setInterval(() => {
        const remaining = Math.max(0, this.dashState.cooldownEndTime - Date.now());
        const progress = 1 - (remaining / cooldownMs);
        const deg = Math.floor(progress * 360);
        const secStr = `${(remaining / 1000).toFixed(1)}s`;

        if (dial) dial.style.setProperty('--cd-pct', `${deg}deg`);
        if (hand) hand.style.setProperty('--cd-deg', `${deg}deg`);
        if (secText) secText.innerText = secStr;
        if (mobileSecText) mobileSecText.innerText = secStr;

        if (remaining <= 0) {
          clearInterval(this.dashState.animInterval);
          if (overlay) overlay.classList.add('hidden');
          if (mobileOverlay) mobileOverlay.classList.add('hidden');
          if (btnBEl) btnBEl.style.cursor = 'pointer';
        }
      }, 40);
    };

    btnA.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (window.AudioManager) window.AudioManager.playSelect();
      const peModal = document.getElementById('modal-pe-jump-challenge');
      if (peModal && !peModal.classList.contains('hidden')) return;
      if (window.RPGDialog && window.RPGDialog.isOpen) {
        window.RPGDialog.advance();
        return;
      }
      if (this.hasOpenModal()) return;
      if (window.BrawlBall && window.BrawlBall.tryKick()) {
        return;
      }
      this.engine.interact();
    });

    btnB.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.hasOpenModal()) return;
      this.startDash();
    });
    btnB.addEventListener('pointerup', (e) => {
      e.preventDefault();
      this.stopDash(false, { fromRelease: true });
    });
    btnB.addEventListener('pointercancel', (e) => {
      e.preventDefault();
      this.stopDash(false, { fromRelease: true });
    });

    // Mobile On-Screen Floating A / B Buttons
    const mobileBtnA = document.getElementById('btn-mobile-a');
    const mobileBtnB = document.getElementById('btn-mobile-b');

    if (mobileBtnA) {
      mobileBtnA.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (window.AudioManager) window.AudioManager.playSelect();
        const peModal = document.getElementById('modal-pe-jump-challenge');
        if (peModal && !peModal.classList.contains('hidden')) return;
        if (window.RPGDialog && window.RPGDialog.isOpen) {
          window.RPGDialog.advance();
          return;
        }
        if (this.hasOpenModal()) return;
        if (window.BrawlBall && window.BrawlBall.tryKick()) {
          return;
        }
        this.engine.interact();
      });
    }

    if (mobileBtnB) {
      mobileBtnB.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.hasOpenModal()) return;
        this.startDash();
      });
      mobileBtnB.addEventListener('pointerup', (e) => {
        e.preventDefault();
        this.stopDash(false, { fromRelease: true });
      });
      mobileBtnB.addEventListener('pointercancel', (e) => {
        e.preventDefault();
        this.stopDash(false, { fromRelease: true });
      });
    }

    const resetInputOnBlur = () => {
      if (this.engine && typeof this.engine.resetInputState === 'function') {
        this.engine.resetInputState();
      }
    };
    window.addEventListener('blur', resetInputOnBlur);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) resetInputOnBlur();
    });

    window.addEventListener('keydown', (e) => {
      // 🔭 하늘쉼터 서→동 자동 파노라마 망원경 모드 (ESC / SPACE 로 즉시 종료)
      if (window.SkyShelterPanorama && typeof window.SkyShelterPanorama.isOpen === 'function' && window.SkyShelterPanorama.isOpen()) {
        if (e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          this.closeSkyShelterPanorama();
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          return;
        }
      }

      // 🔭 망원경 전체 조망 모드 (ESC / SPACE 로 부드럽게 복귀)
      if (this.engine && typeof this.engine.isTelescopeActive === 'function' && this.engine.isTelescopeActive()) {
        if (e.key === 'Escape' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          this.closeTelescopeView();
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          return;
        }
      }

      // [ESC] 키로 모든 활성 모달 / 팝업 즉시 닫기 (전체화면 상태에서는 ESC 전파 차단)
      if (e.key === 'Escape') {
        if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
          document.activeElement.blur();
        }
        if (this.closeTopModal()) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (this.isFullscreenActive()) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }

      const activeEl = document.activeElement;
      const activeTag = activeEl && activeEl.tagName ? activeEl.tagName : '';
      const targetEl = e.target;
      const targetTag = targetEl && targetEl.tagName ? targetEl.tagName : '';
      if (
        activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT' || (activeEl && activeEl.isContentEditable) ||
        targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT' || (targetEl && targetEl.isContentEditable)
      ) return;

      const arModal = document.getElementById('modal-acid-rain');
      if (arModal && !arModal.classList.contains('hidden')) return;
      const peModal = document.getElementById('modal-pe-jump-challenge');
      if (peModal && !peModal.classList.contains('hidden')) return;
      const uphillModal = document.getElementById('modal-uphill-rush');
      if (uphillModal && !uphillModal.classList.contains('hidden')) return;

      const lowerKey = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      const isLoggedIn = !this.modalLogin || this.modalLogin.classList.contains('hidden');

      // 글로벌/메뉴 단축키 (F: 전체화면, V: 음소거, I: 가방, E: 장비창, M: 지도, G: 매뉴얼, K: 백과사전)
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
        if (e.code === 'KeyF' || lowerKey === 'f') {
          e.preventDefault();
          this.toggleFullscreen();
          return;
        }
        if (e.code === 'KeyV' || lowerKey === 'v') {
          if (window.AudioManager && typeof window.AudioManager.toggleMute === 'function') {
            e.preventDefault();
            window.AudioManager.toggleMute();
            return;
          }
        }
        if (isLoggedIn) {
          if (e.code === 'KeyI' || lowerKey === 'i') {
            if (this.toggleShortcutMenuModal('modal-inventory', () => this.openInventory())) {
              e.preventDefault();
              return;
            }
          }
          if (e.code === 'KeyE' || lowerKey === 'e') {
            if (this.toggleShortcutMenuModal('modal-equipment', () => this.openEquipmentModal())) {
              e.preventDefault();
              return;
            }
          }
          if (e.code === 'KeyM' || lowerKey === 'm') {
            if (this.toggleShortcutMenuModal('modal-campus-map', () => this.openCampusMapModal())) {
              e.preventDefault();
              return;
            }
          }
          if (e.code === 'KeyG' || lowerKey === 'g') {
            if (this.toggleShortcutMenuModal('modal-roadmap', () => this.openRoadmapModal())) {
              e.preventDefault();
              return;
            }
          }
          if (e.code === 'KeyK' || lowerKey === 'k') {
            if (this.toggleShortcutMenuModal('modal-codex', () => this.openCodexModal())) {
              e.preventDefault();
              return;
            }
          }
        }
      }

      // 1~4 숫자 키로 퀴즈 / 배틀 / 레이드 선택지 즉시 선택
      if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4')) {
        const optIdx = Number(e.key) - 1;
        const choiceSelectors = [
          { modalId: 'modal-field-battle', optSel: '#battle-quiz-options .quiz-opt-btn' },
          { modalId: 'modal-boss-raid', optSel: '#raid-quiz-options .quiz-opt-btn' },
          { modalId: 'modal-quiz', optSel: '#quiz-options .quiz-opt-btn' },
          { modalId: 'modal-recycle-quiz', optSel: '#recycle-quiz-options button' }
        ];
        for (const cfg of choiceSelectors) {
          const modalEl = document.getElementById(cfg.modalId);
          if (modalEl && !modalEl.classList.contains('hidden')) {
            const btns = Array.from(modalEl.querySelectorAll(cfg.optSel));
            const targetBtn = btns[optIdx];
            if (targetBtn && !targetBtn.disabled && targetBtn.offsetParent !== null) {
              e.preventDefault();
              targetBtn.click();
            }
            return;
          }
        }
      }

      // RPG 대화창은 Space/Enter로만 넘기고 배경 이동은 차단
      if (window.RPGDialog && window.RPGDialog.isOpen) {
        if (this.engine && typeof this.engine.resetInputState === 'function') {
          this.engine.resetInputState();
        }
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          window.RPGDialog.advance();
        }
        return;
      }

      // 다른 모달이 열려 있을 때 배경 캐릭터 이동/상호작용 차단 (Stuck-Key 방지)
      if (this.hasOpenModal()) {
        if (this.engine && typeof this.engine.resetInputState === 'function') {
          this.engine.resetInputState();
        }
        if (e.key === 'Enter' && (!window.RPGDialog || !window.RPGDialog.isOpen)) {
          const nextPairs = [
            { modalId: 'modal-quiz', btnId: 'btn-next-quiz' },
            { modalId: 'modal-field-battle', btnId: 'btn-battle-next-turn' },
            { modalId: 'modal-boss-raid', btnId: 'btn-raid-next-turn' }
          ];
          for (const pair of nextPairs) {
            const mEl = document.getElementById(pair.modalId);
            const nBtn = document.getElementById(pair.btnId);
            if (mEl && !mEl.classList.contains('hidden') && nBtn && !nBtn.classList.contains('hidden') && !nBtn.disabled) {
              e.preventDefault();
              nBtn.click();
              return;
            }
          }
        }
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.engine.setDirectionInput('up', true);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.engine.setDirectionInput('down', true);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.engine.setDirectionInput('left', true);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.engine.setDirectionInput('right', true);
      if (e.key === 'Shift' || e.key === 'b' || e.key === 'B') {
        if (!e.repeat) {
          this.startDash();
        }
      }
      if (e.key === 'q' || e.key === 'Q') {
        if (window.BrawlBall && this.engine && this.engine.player && this.engine.player.room === 'playground') {
          window.BrawlBall.trySuper();
        }
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (window.BrawlBall && window.BrawlBall.tryKick()) {
          return;
        }
        this.engine.interact();
      } else if (e.key === 'Enter' && !e.isComposing && !e.repeat && isLoggedIn) {
        const chatInput = document.getElementById('chat-input');
        if (chatInput && !chatInput.disabled) {
          e.preventDefault();
          if (this.engine && typeof this.engine.resetInputState === 'function') {
            this.engine.resetInputState();
          }
          chatInput.focus();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const uphillModal = document.getElementById('modal-uphill-rush');
      if (uphillModal && !uphillModal.classList.contains('hidden')) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') this.engine.setDirectionInput('up', false);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') this.engine.setDirectionInput('down', false);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.engine.setDirectionInput('left', false);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.engine.setDirectionInput('right', false);
      if (e.key === 'Shift' || e.key === 'b' || e.key === 'B') {
        this.stopDash(false, { fromRelease: true });
      }
    });

    this.engine.onMoveCallback = (pos) => {
      this.networkManager.sendMove(pos);
    };

    this.engine.onLocationChangeCallback = (loc) => {
      const cleanLocName = String(loc.roomName || '')
        .replace(/숭실\s+(?=운동장|체육관|급식실|비밀의|캠퍼스)/g, '')
        .replace(/숭실역사관/g, '역사관')
        .trim();
      this.hudLocation.innerText = cleanLocName;

      const locPill = this.hudLocation ? this.hudLocation.closest('.header-location-unified') : null;
      const floorChip = this.floorTag ? this.floorTag.closest('.loc-floor-chip') : null;
      const hideFloorChip = (loc.room === 'room_gym');
      if (floorChip) floorChip.style.display = hideFloorChip ? 'none' : '';
      if (locPill) locPill.classList.toggle('no-floor-chip', hideFloorChip);

      if (!hideFloorChip && this.floorTag) {
        const isOutdoor = (loc.room === 'playground' || loc.room === 'playground_gym' || loc.room === 'playground_memorial' || loc.room === 'playground_hilltop');
        this.floorTag.innerText = isOutdoor
          ? '야외 캠퍼스'
          : (loc.floor ? `${loc.floor}층` : '캠퍼스');
      }
      this.networkManager.changeLocation(loc);
    };

    this.engine.onInteractCallback = (target) => {
      this.handleInteraction(target);
    };

    this.engine.onLockedDoorCallback = (room) => {
      this.handleLockedDoor(room);
    };

    window.addEventListener('resize', () => this.engine.resize());
  }

  isFullscreenActive() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }

  lockFullscreenEscapeKey() {
    try {
      if (navigator && navigator.keyboard && typeof navigator.keyboard.lock === 'function') {
        Promise.resolve(navigator.keyboard.lock(['Escape'])).catch(() => {});
      }
    } catch (e) {}
  }

  unlockFullscreenEscapeKey() {
    try {
      if (navigator && navigator.keyboard && typeof navigator.keyboard.unlock === 'function') {
        navigator.keyboard.unlock();
      }
    } catch (e) {}
  }

  requestFullscreenSafe() {
    try {
      const docEl = document.documentElement;
      if (docEl.requestFullscreen) {
        Promise.resolve(docEl.requestFullscreen())
          .then(() => this.lockFullscreenEscapeKey())
          .catch(() => {});
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
        this.lockFullscreenEscapeKey();
      } else if (docEl.mozRequestFullScreen) {
        docEl.mozRequestFullScreen();
        this.lockFullscreenEscapeKey();
      } else if (docEl.msRequestFullscreen) {
        docEl.msRequestFullscreen();
        this.lockFullscreenEscapeKey();
      }
    } catch (e) {}
  }

  exitFullscreenSafe() {
    this.unlockFullscreenEscapeKey();
    try {
      if (document.exitFullscreen) {
        Promise.resolve(document.exitFullscreen()).catch(() => {});
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    } catch (e) {}
  }

  toggleFullscreen() {
    if (this.isFullscreenActive()) {
      this.exitFullscreenSafe();
    } else {
      this.requestFullscreenSafe();
    }
  }

  toggleShortcutMenuModal(targetModalId, openFn) {
    if (window.RPGDialog && window.RPGDialog.isOpen) return false;
    const switchableIds = new Set([
      'modal-inventory',
      'modal-equipment',
      'modal-campus-map',
      'modal-roadmap',
      'modal-codex'
    ]);
    const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.hidden)'));
    if (openModals.some(m => !switchableIds.has(m.id))) {
      return false;
    }

    const wasOpen = openModals.some(m => m.id === targetModalId);
    openModals.forEach(m => m.classList.add('hidden'));

    if (!wasOpen) {
      if (this.engine && typeof this.engine.resetInputState === 'function') {
        this.engine.resetInputState();
      }
      if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
        window.AudioManager.playSelect();
      }
      if (typeof openFn === 'function') {
        openFn();
      }
    }
    return true;
  }

  hasOpenModal() {
    if (window.RPGDialog && window.RPGDialog.isOpen) return true;
    return Boolean(document.querySelector('.modal-overlay:not(.hidden)'));
  }

  // [ESC] 키로 모든 활성 모달 / 다이얼로그 즉시 닫기
  closeTopModal() {
    // 1. RPGDialog if open
    if (window.RPGDialog && window.RPGDialog.isOpen) {
      if (window.RPGDialog.isConfirmMode) {
        window.RPGDialog.resolveChoice(false);
      } else {
        window.RPGDialog.close();
      }
      return true;
    }

    // 2. Find all open modals (excluding login modal)
    const openModals = Array.from(document.querySelectorAll('.modal-overlay:not(.hidden)'))
      .filter(m => m.id !== 'modal-login');

    if (openModals.length === 0) return false;

    // Pick topmost modal (highest computed/inline z-index, or last opened in DOM)
    openModals.sort((a, b) => {
      const za = parseInt(window.getComputedStyle ? window.getComputedStyle(a).zIndex : a.style.zIndex) || 100;
      const zb = parseInt(window.getComputedStyle ? window.getComputedStyle(b).zIndex : b.style.zIndex) || 100;
      return zb - za;
    });

    const topModal = openModals[0];

    // Check for standard close button
    const closeBtn = topModal.querySelector('.btn-modal-close, [id^="btn-close-"], .btn-close, #btn-recycle-quiz-close, #btn-close-rpg-dialog');
    if (topModal.id === 'modal-sky-panorama' && window.SkyShelterPanorama) {
      try { window.SkyShelterPanorama.close(); } catch (e) {}
    } else if (topModal.id === 'modal-treasure-wheel' && window.TreasureGiftWheel) {
      try { window.TreasureGiftWheel.close(); } catch (e) {}
    } else if (topModal.id === 'modal-revive-offer' && typeof this.declineReviveOffer === 'function') {
      try { this.declineReviveOffer(); } catch (e) {}
    } else if (closeBtn) {
      closeBtn.click();
    } else {
      topModal.classList.add('hidden');
    }

    if (topModal.id === 'modal-crafting' && this.craftingManager) {
      try { this.craftingManager.close(); } catch (e) {}
    }
    if (topModal.id === 'modal-pe-jump-challenge' && typeof this.cleanupPeJumpMiniGame === 'function') {
      try { this.cleanupPeJumpMiniGame(); } catch (e) {}
    }

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    return true;
  }

  handleInteraction(target) {
    const peModal = document.getElementById('modal-pe-jump-challenge');
    if (peModal && !peModal.classList.contains('hidden')) return;
    const uphillModal = document.getElementById('modal-uphill-rush');
    if (uphillModal && !uphillModal.classList.contains('hidden')) return;
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절한 상태에서는 상호작용이나 채집을 할 수 없습니다!', 'error');
      return;
    }
    if (target.type === 'npc') {
      const npc = target.data;
      if (!npc) return;

      // 학생 급식실 급식지도 선생님 & 학생들
      if (npc.id === 'npc_cafeteria_teacher' || (npc.name && npc.name.includes('급식지도'))) {
        this.handleCafeteriaTeacherInteraction(npc);
        return;
      }
      if (npc.id === 'npc_demanding_student' || (npc.name && npc.name.includes('반찬 더 달라는'))) {
        this.handleDemandingStudentInteraction(npc);
        return;
      }
      if (npc.id === 'npc_noisy_student' || (npc.name && npc.name.includes('떠드는 학생'))) {
        this.handleNoisyStudentInteraction(npc);
        return;
      }

      // 3층 보건실 보건 선생님
      // 1학년 2반 담임 한강우 선생님 (가죽 골렘 1:1 레이드 & 나무 세트 3종 연화 비책 기믹)
      if (npc.id === 'npc_teacher_kangwoo' || (npc.name && npc.name.includes('한강우'))) {
        this.handleTeacherKangwooInteraction(npc);
        return;
      }

      if (npc.id === 'npc_nurse' || (npc.name && npc.name.includes('보건'))) {
        this.handleNurseInteraction(npc);
        return;
      }

      // 3층 Wee클래스 전문상담 선생님
      if (npc.id === 'npc_counselor_wee' || (npc.name && (npc.name.includes('Wee') || npc.name.includes('상담')))) {
        this.handleWeeCounselorInteraction(npc);
        return;
      }

      // 6층 교무실 14번 좌석 교감선생님 (타임캡슐 2004년 스토리 & 롤링페이퍼 최종 보상)
      if (npc.id === 'npc_teacher_vice_principal' || (npc.name && npc.name.includes('교감'))) {
        this.handleVicePrincipalInteraction(npc);
        return;
      }

      // 6층 복도 동쪽 창가: 진로를 고민하는 학생 (귐즨숑 선생님 연계 NPC)
      if (npc.id === 'npc_student_worried' || (npc.name && npc.name.includes('진로를 고민하는 학생'))) {
        this.handleWorriedStudentInteraction(npc);
        return;
      }

      // 1학년 복도 담임 이상대 선생님 (중앙 엘리베이터 안내 NPC)
      if (npc.id === 'npc_teacher_sangdae' || (npc.name && npc.name.includes('이상대'))) {
        if (!this.isElevatorUnlocked()) {
          this.showGameDialog(
            '이상대 선생님',
            `"안녕! 1학년 1반 담임 이상대 선생님이다. 👨‍🏫\n\n⚠️ 지금은 중앙 엘리베이터가 고장나서 [점검 중]이라 지상 운동장으로 내려갈 수 없단다!\n\n1학년 2반 교실로 들어가 1차 관문 보스 [👾 가죽 골렘]을 먼저 토벌해야 비로소 [🪪 엘리베이터 작동권]을 얻어 운동장으로 내려갈 수 있단다.\n\n어서 2반 앞의 한강우 선생님을 찾아가 가죽 골렘 레이드를 준비해보렴!"`,
            '👨‍🏫'
          );
          return;
        } else {
          this.showGameDialog(
            '이상대 선생님',
            `"안녕! 1학년 1반 담임 이상대 선생님이다. 👨‍🏫\n\n🎉 오오! 1차 관문 보스 [가죽 골렘]을 멋지게 토벌하고 [🪪 엘리베이터 작동권]을 얻었구나! 대단하다! 👏\n덕분에 고장났던 중앙 엘리베이터를 다시 가동할 수 있게 되었단다.\n\n⚠️ [엘리베이터 이용 및 운동장 경고]\n가방(I)에 [🪪 엘리베이터 작동권]을 소지한 상태로 통행료 15G(골드)를 지불하면 운동장으로 내려갈 수 있단다. (장신구 칸에 따로 착용하지 않아도 돼!)\n\n운동장 농구장과 풋살장에서 거친 몬스터들을 물리쳐 농구가죽과 풋살가죽을 모으면 2티어 가죽 장비를 제작할 수 있단다!\n\n골드가 충분히 모이고 작동권을 소지하고 있다면 엘리베이터 앞에서 SPACE를 눌러보렴."`,
            '👨‍🏫'
          );
          return;
        }
      }

      // 1학년 4반 담임 후니후니 선생님
      if (npc.id === 'npc_teacher_moral_drum' || (npc.name && npc.name.includes('후니후니'))) {
        if (window.RPGDialog) {
          window.RPGDialog.show('🥁 후니후니 선생님', npc.dialogue, '🥁');
        } else {
          alert(`💬 [${npc.name}]\n\n"${npc.dialogue}"`);
        }
        return;
      }

      // 1학년 5반 담임 졍경슉 선생님 (신비한 연금술 연구실)
      if (npc.id === 'npc_teacher_kyungsook' || (npc.name && (npc.name.includes('졍경슉') || npc.name.includes('정경숙')))) {
        this.openAlchemyModal();
        return;
      }

      // 6층 교무실 3학년 영어 Joshua 선생님 및 교사 퀘스트
      if (npc.id === 'npc_teacher_pe_grade2') {
        const qErrand = this.playerData && this.playerData.quests && this.playerData.quests['quest_pe_errand'];
        if (!qErrand) {
          this.showGameDialog(
            '👨‍🏫 리졍놤 선생님',
            '반갑다! 체육관 안쪽 강연 무대 위를 관리하고 있는 2학년 체육선생님이란다.\n\n혹시 교무실 자리에 두고 온 체육관 열쇠를 발견하면 꼭 챙겨서 가져와주렴',
            '👨‍🏫'
          );
          return;
        }
        if (qErrand.status === 'done') {
          this.openQuestDispatchModal('quest_pe_court_clear');
          return;
        }
        this.openQuestDispatchModal('quest_pe_errand');
        return;
      }

      if (npc.id === 'npc_librarian') {
        this.handleLibrarianInteraction();
        return;
      }

      if (npc.id === 'npc_teacher_joshua' || npc.questId || (npc.name && npc.name.includes('Joshua'))) {
        this.openQuestDispatchModal(npc.questId || 'quest_joshua_intro');
        return;
      }

      if (npc.id && npc.id.startsWith('npc_eating_student_')) {
        const eatingLines = [
          '오늘 급식 반찬 진짜 맛있다! 냠냠 🍱',
          '밥풀 골렘들이 식탁 근처까지 와서 조금 무섭긴 하지만 밥은 포기 못 해! 🍚',
          '점심시간이 학교에서 제일 행복한 시간이야~ 😋'
        ];
        const idx = parseInt(npc.id.replace('npc_eating_student_', ''), 10) || 1;
        this.showGameDialog('🍱 급식 먹는 학생', eatingLines[(idx - 1) % eatingLines.length], '🍱');
        return;
      }

      if (npc.id === 'npc_stylist_706') {
        if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
          window.RPGDialog.show(
            '👗 1-6반 스타일리스트',
            '어서 와! Lv.15 이상 모험가만 입장할 수 있는 [✨ 1학년 6반 · 코스튬 상점]이야!\n\n골드로 모자·안경과 스페셜 의상을 영구 소장하고, 전신 거울에서 자유롭게 갈아입을 수 있어! (전투 장비 스탯은 그대로 유지돼 ✨)',
            '👗',
            () => this.openCostumeBoutiqueModal('head')
          );
        } else {
          this.openCostumeBoutiqueModal('head');
        }
        return;
      }

      if (npc.id === 'npc_g1_helper' && this.playerData && !this.playerData.isTeacher && !this.playerData.hasTalkedGraduate) {
        this.playerData.hasTalkedGraduate = true;
        try {
          if (this.playerData.studentId) {
            localStorage.setItem('soongsil_talked_graduate_' + this.playerData.studentId, 'true');
          }
        } catch (e) {}
        this.saveProgress();
      }

      if (!npc.dialogue) return;
      if (window.RPGDialog) {
        const icon = npc.id === 'npc_g1_helper'
          ? '🎓'
          : ((npc.name && (npc.name.includes('오예슉') || npc.name.includes('오예숙'))) ? '👩‍🏫' : '💬');
        window.RPGDialog.show(`${icon} ${npc.name}`, npc.dialogue, icon);
      } else {
        alert(`💬 [${npc.name}]\n\n"${npc.dialogue}"`);
      }
    } else if (target.type === 'mascot') {
      this.handleMascotInteraction();
    } else if (
      target.type === 'teacher_desk' ||
      target.type === 'gather_wood' ||
      target.type === 'gather_herb' ||
      target.type === 'gather_forsythia' ||
      target.type === 'gather_ginkgo' ||
      target.type === 'ginkgo' ||
      target.type === 'forsythia'
    ) {
      if (target.name && target.name.includes('전광판')) {
        const boardMsg = '🖥️ [1학년 3반 학급 알림 & 영어 타자 훈련실]\n\n' +
          '• 담임교사: 오예슉 선생님 (가정) 👩‍🏫\n' +
          '• 학급 급훈: "따뜻한 밥심으로 바르게 배우고 행복하게 성장하자! 🍱✨"\n\n' +
          '🎮 [산성비 영어 타자 방어전 이용 안내]\n' +
          '중앙의 산성비 타자 컴퓨터 앞에서 SPACE를 누르면 하늘에서 떨어지는 영단어 방어전이 시작됩니다.\n' +
          '정확한 타이핑으로 방화벽을 지키고 골드와 경험치를 획득하세요!';
        if (window.RPGDialog) {
          window.RPGDialog.show('🖥️ 1학년 3반 전광판', boardMsg, '🖥️');
        } else {
          alert(boardMsg);
        }
        return;
      }
      if (target.name && target.name.includes('서버')) {
        this.onComputerServerInspected();
        const serverMsg = '🎛️ [1학년 3반 컴퓨터실 메인 서버]\n\n' +
          '"오예슉 선생님 교탁 옆 전산망 관리 시스템입니다.\n' +
          '숭실 인트라넷 전산망 및 정보 실습 시스템이 정상 가동 중입니다. (PING 1ms / 상태: 최적)"';
        if (window.RPGDialog) {
          window.RPGDialog.show('🎛️ 컴퓨터실 메인 서버', serverMsg, '🎛️');
        } else {
          alert(serverMsg);
        }
        return;
      }
      const gatherReqLv = (target.data && target.data.requiredLevel)
        || ((target.type === 'gather_forsythia' || target.type === 'forsythia') ? 5
          : ((target.type === 'gather_ginkgo' || target.type === 'ginkgo') ? 10 : 0));
      const curPlayerLv = (this.playerData && this.playerData.level) || 1;
      if (gatherReqLv > 0 && !(this.playerData && this.playerData.isTeacher) && curPlayerLv < gatherReqLv) {
        if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
        this.showToast(`🔒 [${target.name}] 채집은 Lv.${gatherReqLv} 이상부터 가능합니다! (현재: Lv.${curPlayerLv})`, 'warning');
        return;
      }
      this.quizManager.triggerQuiz(target.name, target.type, target.data);
    } else if (target.type === 'board' || target.type === 'career_board' || target.type === 'wee_board' || target.type === 'alchemy_board') {
      if (target.type === 'career_board') {
        this.showGameDialog('진로상담실 안내판', '"5층 진로상담실입니다. 적성 탐색과 1:1 진로 상담을 통해 나만의 목표를 세워보세요!"', '🧭');
      } else if (target.type === 'wee_board') {
        this.showGameDialog('Wee클래스 안내판', '"3층 Wee클래스입니다. 고민이 있을 땐 언제든 편안하게 이야기를 나눌 수 있어요."', '💬');
      } else if (target.type === 'alchemy_board') {
        this.showGameDialog('1학년 5반 연금술 연구실 안내', '"골드로 기초 재료(목재·허브·개나리 꽃잎)를 연성할 수 있는 공간입니다. 품목별 1일 최대 5개까지 연성 가능합니다."', '⚗️');
      } else {
        this.showGameDialog('복도 게시판', '"숭실중학교 학생 공지사항이 게시되어 있습니다."', '📋');
      }
    } else if (target.type === 'craft') {
      const cat = (target.data && target.data.category) || target.category || (target.name && target.name.includes('포션') ? 'potion' : 'equipment');
      this.craftingManager.open(cat);
    } else if (target.type === 'boss_raid') {
      const bData = target.data || target;
      const bName = (bData && bData.name) || (window.BOSS_CONFIG && window.BOSS_CONFIG.active && window.BOSS_CONFIG.name) || '';
      const isSoccerSpecialBoss = (bData && bData.id === 'boss_bronze_dragon') ||
        bName.includes('드래곤') || bName.includes('dragon') ||
        bName.includes('대마왕') || bName.includes('중간고사') || bName.includes('demon') ||
        bName.includes('케르베로스') || bName.includes('3두마수') || bName.includes('cerberus') ||
        bName.includes('파멸신') || bName.includes('기말고사') || bName.includes('final_god') || bName.includes('finalgod') ||
        bName.includes('나태') || bName.includes('방학') || bName.includes('sloth');
      if (isSoccerSpecialBoss && window.BOSS_CONFIG && window.BOSS_CONFIG.active && this.engine && this.engine.player && this.engine.player.room === 'playground' && typeof this.engine.triggerDragonRaidBreath === 'function') {
        this.engine.triggerDragonRaidBreath(() => {
          this.openBossRaid(target.data);
        }, bName);
        return;
      }
      this.openBossRaid(target.data);
    } else if (target.type === 'treasure_chest') {
      this.handleTreasureChestInteraction(target.data || target);
    } else if (target.type === 'leaderboard') {
      this.openLeaderboard(target.data && target.data.tab);
    } else if (target.type === 'elevator') {
      this.handleElevatorInteraction();
    } else if (target.type === 'history_vitrine') {
      this.handleHistoryVitrineInteraction(target.data || target);
    } else if (target.type === 'history_altar') {
      this.handleHistoryAltarInteraction();
    } else if (target.type === 'history_hall') {
      const playerLv = Number(this.playerData && this.playerData.level) || 1;
      const isTeacher = !!(this.playerData && this.playerData.isTeacher);
      if (playerLv < 8 && !isTeacher) {
        this.showGameDialog(
          '숭실역사관 입장 제한',
          `"🏛️ 숭실역사관은 Lv.8 이상부터 입장할 수 있습니다!\n\n• 현재 레벨: Lv.${playerLv}\n• 필요 레벨: Lv.8 이상\n\n교내 교실·농구장·풋살장에서 성장해 Lv.8을 달성한 뒤 다시 찾아와 주세요!"`,
          '🔒'
        );
        return;
      }
      if (!isTeacher) {
        const hasLegacyProof = !!(
          (Array.isArray(this.playerData.historyVitrines) && this.playerData.historyVitrines.some(Boolean)) ||
          this.playerData.secretHistoryRoomUnlocked ||
          this.hasItem('item_history_essence') ||
          this.hasItem('item_unyielding_stone') ||
          ['equip_heritage_blade', 'equip_heritage_helmet', 'equip_heritage_armor', 'equip_heritage_boots', 'equip_immortal_blade', 'equip_immortal_helmet', 'equip_immortal_armor', 'equip_immortal_shoes']
            .some((id) => this.hasItem(id) || this.isItemEquipped(id))
        );
        if (this.playerData.hasHistoryHallUnlocked || hasLegacyProof) {
          if (!this.playerData.hasHistoryHallUnlocked) {
            this.playerData.hasHistoryHallUnlocked = true;
            try {
              if (this.playerData.studentId) localStorage.setItem('soongsil_history_unlocked_' + this.playerData.studentId, 'true');
            } catch (e) {}
            this.saveProgress(true);
          }
        } else {
          const hasSword = this.isItemEquipped('equip_bronze_sword');
          const hasHelmet = this.isItemEquipped('equip_bronze_helmet');
          const hasArmor = this.isItemEquipped('equip_bronze_armor');
          if (!(hasSword && hasHelmet && hasArmor)) {
            this.showGameDialog(
              '🔒 숭실역사관 최초 입장 조건',
              `🏛️ 숭실역사관에 처음 입장하려면 3티어 [청동 장비 3종 세트]를 모두 장착해야 합니다!\n(최초 1회 입장 후에는 장비를 바꿔도 자유롭게 출입할 수 있습니다.)\n\n• ${hasSword ? '✅' : '⬜'} 청동검 (무기)\n• ${hasHelmet ? '✅' : '⬜'} 청동투구 (투구)\n• ${hasArmor ? '✅' : '⬜'} 청동갑옷 (갑옷)\n\n운동장 청동 드래곤 레이드 또는 6층 교무실 퀘스트로 [❤️‍🔥 청동 드래곤의 심장]을 모아 7층 제작대에서 제작·장착해 보세요!`,
              '🛡️'
            );
            return;
          }
          this.playerData.hasHistoryHallUnlocked = true;
          try {
            if (this.playerData.studentId) localStorage.setItem('soongsil_history_unlocked_' + this.playerData.studentId, 'true');
          } catch (e) {}
          this.saveProgress(true);
          this.showToast('🏛️ 3티어 청동 세트 인증 완료! 이제부터 숭실역사관에 자유롭게 입장할 수 있습니다!', 'success');
        }
      }
      this.engine.triggerFadeWarp(() => {
        this.engine.warpToRoom('room_history', '🏛️ 숭실역사관', 15 * 32, 13 * 32);
      });
    } else if (target.type === 'gym_gate') {
      const playerLv = Number(this.playerData && this.playerData.level) || 1;
      if (playerLv < 10 && !this.playerData.isTeacher) {
        this.showGameDialog(
          '숭실 체육관 구역 입장 제한',
          `"🏛️ 숭실 체육관 및 주차장 구역은 Lv.10 이상부터 입장할 수 있습니다!\n\n• 현재 레벨: Lv.${playerLv}\n• 필요 레벨: Lv.10 이상"`,
          '🔒'
        );
        return;
      }
      this.engine.triggerFadeWarp(() => {
        const gymYOff = (typeof WORLD_DATA !== 'undefined' && WORLD_DATA.GYM_PLAZA_Y_OFFSET) || 14;
        this.engine.warpToRoom('playground_gym', '🏛️ 숭실 체육관 & 주차장', 50 * 32, (30 + gymYOff) * 32);
      });
    } else if (target.type === 'gym_exit_gate') {
      this.engine.triggerFadeWarp(() => {
        this.engine.warpToRoom('playground', '숭실 운동장', 4 * 32, 48 * 32);
      });
    } else if (target.type === 'hilltop_lock') {
      if (target.id === 'hilltop_overlook_telescope') {
        this.openTelescopeView();
        return;
      }
      if (target.id === 'hilltop_memorial_path') {
        const playerLv = Number(this.playerData && this.playerData.level) || 1;
        const isTeacher = !!(this.playerData && (this.playerData.isTeacher || this.playerData.studentId === '교사'));
        const hasLv = playerLv >= 15;
        const hasCerberus = !!(this.playerData && this.playerData.hasClearedCerberusRaid);
        const hasFinalGod = !!(this.playerData && this.playerData.hasClearedFinalGodRaid);
        if (!isTeacher && !(hasLv && hasCerberus && hasFinalGod)) {
          this.showGameDialog(
            '🔒 100주년 기념관 언덕길 입장 제한',
            `100주년 기념관 언덕길은 상급 모험가 전용 구역입니다!\n아래 3가지 조건을 모두 달성해야 입장할 수 있습니다.\n\n• ${hasLv ? '✅' : '⬜'} 레벨 Lv.15 이상 (현재 Lv.${playerLv})\n• ${hasCerberus ? '✅' : '⬜'} 🐕 케르베로스 협동 레이드 토벌\n• ${hasFinalGod ? '✅' : '⬜'} 💀 기말고사 파멸신 협동 레이드 토벌`,
            '🔒'
          );
          return;
        }
        this.engine.trigger3DTiltWarp('enter', () => {
          this.engine.warpToRoom('playground_memorial', '🏛️ 100주년 기념관 언덕길', 27.0 * 32, 46.2 * 32);
        });
        return;
      }
      this.showGameDialog(
        target.dialogTitle || target.name || '🔒 출입 통제',
        target.dialogBody || '현재 출입이 통제되어 있습니다.',
        target.icon || '🔒'
      );
    } else if (target.type === 'memorial_return_gate') {
      this.engine.trigger3DTiltWarp('exit', () => {
        this.engine.warpToRoom('playground_gym', '🏔️ 언덕 위 (숭실고 · 전망대)', 3.6 * 32, 7.9 * 32);
      });
    } else if (target.type === 'memorial_gazebo_rest') {
      const stats = this.getCombatStats();
      const maxHp = stats.maxHp || 100;
      const wasLow = (this.playerData.hp || 0) < maxHp;
      this.playerData.hp = maxHp;
      this.playerData.isFallen = false;
      if (this.engine && this.engine.player) {
        this.engine.player.hp = maxHp;
        this.engine.player.maxHp = maxHp;
        this.engine.player.isFallen = false;
        if (typeof this.engine.spawnHealBurst === 'function') {
          this.engine.spawnHealBurst(this.engine.player.x + 12, this.engine.player.y);
        }
        if (typeof this.engine.addFloatingText === 'function') {
          this.engine.addFloatingText('🏯 HP 100% 회복!', this.engine.player.x + 12, this.engine.player.y - 26, '#4ade80', 16);
        }
      }
      this.clearFallenAftereffect(true);
      this.updateHpBar();
      this.saveProgress(true);
      if (window.AudioManager && typeof window.AudioManager.playHeal === 'function') {
        window.AudioManager.playHeal();
      } else if (window.AudioManager && typeof window.AudioManager.playPotion === 'function') {
        window.AudioManager.playPotion();
      }
      this.showGameDialog(
        '🏯 하늘쉼터 · 안전 휴식지대',
        wasLow
          ? '시원한 언덕 바람이 부는 하늘쉼터에서 잠시 숨을 돌렸습니다!\n\n✨ 체력이 100% 완전히 회복되었고, 기절 후유증도 말끔히 사라졌습니다.'
          : '시원한 언덕 바람이 부는 하늘쉼터입니다.\n이미 체력이 가득 차 있어 상쾌하게 다음 모험을 이어갈 수 있습니다! ✨',
        '🏯'
      );
    } else if (target.type === 'memorial_sky_telescope') {
      this.openSkyShelterPanorama();
    } else if (target.type === 'memorial_mid_boss') {
      this.handleMemorialMidBossInteraction();
    } else if (target.type === 'memorial_gazebo_warp_npc') {
      const npcName = target.name || '🧭 쉼터 안내인';
      const doWarp7F = () => {
        this.engine.triggerFadeWarp(() => {
          this.engine.player.floor = 7;
          const f7 = WORLD_DATA.floors && WORLD_DATA.floors[7];
          this.engine.warpToRoom('hallway', f7 ? f7.name : '7층 복도', 15 * 32, 10 * 32);
        });
        this.showToast('🌀 하늘쉼터에서 7층 복도로 순간이동했습니다!', 'success');
      };
      if (window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
        window.RPGDialog.confirm(
          npcName,
          '가파른 100주년 언덕길을 올라오느라 고생 많았어!\n\n지금 바로 🏫 7층 복도로 편하게 순간이동해 줄까?',
          '🧭',
          () => doWarp7F(),
          null,
          '7층 복도로 이동 🌀',
          '더 둘러보기'
        );
      } else {
        doWarp7F();
      }
    } else if (target.type === 'memorial_hall_entrance') {
      this.showGameDialog(
        '🏛️ 숭실 100주년 기념관 정문',
        '순백의 대리석 석주가 하늘을 향해 웅장하게 솟아 있는 숭실 100주년 기념관 정문입니다.\n\n현재 대강당 내부 개방 및 최종 시즌 콘텐츠를 준비 중입니다!',
        '🏛️'
      );
    } else if (target.type === 'memorial_skybridge_9f') {
      this.showGameDialog(
        '🌉 구름다리 · 특별관 9층 입구',
        '특별관 9층으로 바로 이어지는 캠퍼스 구름다리 출입구입니다.\n\n추후 특별관 구역이 개방되면 이곳을 통해 이동할 수 있습니다!',
        '🌉'
      );
    } else if (target.type === 'gym_entrance') {
      const playerLv = Number(this.playerData && this.playerData.level) || 1;
      const isTeacher = !!(this.playerData && (this.playerData.isTeacher || this.playerData.studentId === '교사'));
      if (playerLv < 12 && !isTeacher) {
        this.showGameDialog(
          '체육관 입장 제한',
          `"🏛️ 숭실 체육관 실내는 상급 모험가 심화 구역입니다!\n\n입장 조건: Lv.12 이상 & 체육관 열쇠 보유 (현재 Lv.${playerLv})\n먼저 12레벨을 달성하고 교무실 20번 자리에서 체육관 열쇠를 찾아오세요!"`,
          '🔒'
        );
        return;
      }
      const hasGymKey = typeof this.hasItem === 'function' && this.hasItem('item_gym_key');
      const qErrand = this.playerData && this.playerData.quests && this.playerData.quests['quest_pe_errand'];
      const isErrandDone = !!(qErrand && qErrand.status === 'done');
      if (!isTeacher && !hasGymKey && !isErrandDone) {
        this.showGameDialog(
          '🔒 체육관 문 잠김',
          '체육관 출입문이 굳게 잠겨 있습니다!\n\n6층 교무실 20번 자리(2학년 체육선생님 자리)에 선생님이 두고 가신 🔑 [2학년 체육관 열쇠]를 먼저 챙겨오세요!',
          '🔑'
        );
        return;
      }
      if (!isTeacher && hasGymKey && !isErrandDone) {
        this.showToast('🔑 2학년 체육관 열쇠로 체육관 문을 열었습니다! 무대 위의 선생님께 열쇠를 전해드리세요.', 'success');
      }
      this.engine.triggerFadeWarp(() => {
        this.engine.warpToRoom('room_gym', '🏛️ 숭실 체육관', 29 * 32, 22 * 32);
      });
    } else if (target.type === 'gym_stage_podium') {
      const q3 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_hope_broadcast'];
      if (q3 && q3.status === 'in_progress' && !q3.stageSpeechDone) {
        if (!q3.nurseCoopConfirmed) {
          this.showGameDialog(
            '🎤 강연 무대 (스피치 준비 중)',
            '아직 3층 보건실 [보건 선생님]의 합동 치유 비약 결정을 인증받지 못했습니다!\n먼저 3층 보건실로 가서 보건 선생님의 인증을 받아온 뒤 무대에 올라주세요. 🩺',
            '🎤'
          );
          return;
        }
        this.openAdventureQuizModal({
          title: '🎤 강연 무대 — 전교생 희망 스피치',
          question: '방송 마이크가 켜졌습니다! 전교생에게 용기를 전할 핵심 영어 문장을 완성하세요!\n\n"Never lose _____, because every challenge makes you stronger!"\n(절대 희망을 잃지 마세요, 모든 도전은 여러분을 더 강하게 만드니까요!)',
          options: ['1. Sleep (잠)', '2. Hope (희망)', '3. Homework (숙제)', '4. Doubt (의심)'],
          answerPrefix: '2. Hope',
          successFeedback: '🎤 ✨ "Never lose HOPE!"\n전교생의 마음속에 따뜻한 희망의 종소리가 울려 퍼졌습니다!\n이제 3층 Wee클래스로 돌아가 [🫖 허브차 테이블]에서 마무리 다과를 가지세요!',
          onSolved: () => {
            q3.stageSpeechDone = true;
            this.saveProgress();
            this.updateQuestTracker();
            if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') window.AudioManager.playFanfare();
            if (this.engine && typeof this.engine.addFloatingText === 'function') {
              this.engine.addFloatingText('🎤✨ HOPE BROADCAST ON AIR!', this.engine.player.x + 16, this.engine.player.y - 24, '#facc15', 16);
            }
            this.showToast('🎉 강연 무대 희망 영어 스피치 선포 완료!', 'success');
          }
        });
        return;
      }
      this.showGameDialog(
        '🎤 강연 무대',
        `"농구 코트 정면을 바라보는 아늑한 강연 무대입니다.\n학교 행사나 영어 발표회, 영어 특별 강연이 진행되는 숭실 체육관의 상징적인 단상입니다."`,
        '🎤'
      );
    } else if (target.type === 'gym_broadcast_storage') {
      const q2 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_heart_signal'];
      if (q2 && q2.status === 'in_progress' && !q2.broadcastFixed) {
        this.openAdventureQuizModal({
          title: '🎛️ 체육관 방송실 콘솔 복구',
          question: '음향 믹서 콘솔의 잠금 해제 비밀번호를 입력하세요!\n"마음을 다독이고 다시 시작하게 해주는 \'격려\'를 뜻하는 영어 단어는?"',
          options: ['1. Criticism (비판)', '2. Encouragement (격려)', '3. Silence (침묵)', '4. Argument (다툼)'],
          answerPrefix: '2. Encouragement',
          successFeedback: '🎛️ ⚡ 콘솔의 녹색 신호등이 점등되며 희망 주파수가 복구되었습니다!\n전교 방송 라인이 무대 마이크와 정상 연결되었습니다!',
          onSolved: () => {
            q2.broadcastFixed = true;
            this.saveProgress();
            this.updateQuestTracker();
            this.showToast('🎛️ 체육관 방송실 희망 주파수 복구 완료!', 'success');
          }
        });
        return;
      }
      this.showGameDialog(
        '🎛️ 체육관 방송실',
        `"강연 무대 위쪽 체육관 방송실입니다.\n대형 음향 믹서 콘솔, 무선 마이크 세트, 앰프 랙과 고출력 스피커가 행사에 대비해 깔끔하게 정돈되어 있습니다."`,
        '🎛️'
      );
    } else if (target.type === 'gym_equipment_storage') {
      const q2 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_heart_signal'];
      if (q2 && q2.status === 'in_progress' && !q2.storageClueFound) {
        this.openAdventureQuizModal({
          title: '📦 체육관 창고 — 잃어버린 꿈의 메모',
          question: '공 보관 카트 구석에서 땀방울이 밴 연습공과 메모를 발견했습니다!\n메모 속 지워진 영어 단어를 채워 용기를 되찾아주세요:\n\n"Don\'t give up! Have _____ and try one more time." (포기하지 마! 용기를 내어 한 번 더 도전해 봐.)',
          options: ['1. Fear (두려움)', '2. Regret (후회)', '3. Courage (용기)', '4. Fatigue (피로)'],
          answerPrefix: '3. Courage',
          successFeedback: '📦 💖 메모 속 지워진 단어 [Courage(용기)]를 복원했습니다!\n누군가 숨겨뒀던 소중한 꿈의 쪽지를 회수했습니다!',
          onSolved: () => {
            q2.storageClueFound = true;
            this.saveProgress();
            this.updateQuestTracker();
            this.showToast('📦 체육관 창고 잃어버린 꿈의 메모 해독 완료!', 'success');
          }
        });
        return;
      }
      const qClean = this.playerData && this.playerData.quests && this.playerData.quests['quest_jawsdong_cleanup'];
      if (qClean && qClean.status === 'in_progress' && !qClean.storageSorted) {
        if (!qClean.ballRecovered || !qClean.vestsRecovered) {
          const missing = [];
          if (!qClean.ballRecovered) missing.push('• 체육관 야외 광장: 🏀 [분실된 수업용 농구공]');
          if (!qClean.vestsRecovered) missing.push('• 실내 농구장 상단 관람석 앞: 🦺 [땀에 젖은 팀 조끼 다발]');
          this.showGameDialog(
            '📦 공·체육복 창고 선반 (용구 부족)',
            `아직 흩어진 체육 용구를 모두 회수하지 못했습니다!\n먼저 아래 용구를 모두 찾아온 뒤 선반을 정돈해 주세요:\n\n${missing.join('\n')}`,
            '📦'
          );
          return;
        }
        const u8Q = (this.quizManager && typeof this.quizManager.getRandomQuestion === 'function')
          ? this.quizManager.getRandomQuestion('8단원')
          : null;
        const quizTitle = '📦 체육관 용구 분류 퀴즈';
        const quizQuestion = u8Q
          ? `문제를 맞히고 회수한 농구공과 팀 조끼를 창고 선반에 정돈하세요!\n\n${u8Q.question}`
          : '다음 핵심 문장의 빈칸에 알맞은 단어는?\n\n"Let\'s _____ a helping hand to our neighbors in need!"';
        const quizOptions = (u8Q && Array.isArray(u8Q.options) && u8Q.options.length >= 2)
          ? u8Q.options
          : ['1. give', '2. break', '3. hide', '4. forget'];
        const quizAnswer = (u8Q && u8Q.answer) ? u8Q.answer : '1. give';
        this.openAdventureQuizModal({
          title: quizTitle,
          question: quizQuestion,
          options: quizOptions,
          answerPrefix: quizAnswer,
          successFeedback: '📦 ✨ 정답입니다! 회수해 온 수업용 농구공과 팀 조끼, 라바콘을 종목별로 반듯하게 분류·정돈했습니다!\n이제 바로 옆 [죠스동] 선생님께 완료 보고를 드리세요!',
          onSolved: () => {
            qClean.storageSorted = true;
            this.saveProgress(true);
            this.updateQuestTracker();
            if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
              window.AudioManager.playFanfare();
            }
            this.showToast('🎉 [체육관 정돈 완료] 창고 선반 재정비 성공! 죠스동 선생님께 보고하세요!', 'success');
          }
        });
        return;
      }
      this.showGameDialog(
        '📦 창고',
        `"강연 무대 아래쪽 창고입니다.\n농구공·배구공·피구공 보관함과 팀 조끼(유니폼), 접이식 체조 매트가 종목별로 정갈하게 수납되어 있습니다."`,
        '📦'
      );
    } else if (target.type === 'gym_pe_teacher') {
      this.handlePETeacherInteraction();
    } else if (target.type === 'gym_guard_teacher') {
      this.handleGuardTeacherInteraction();
    } else if (target.type === 'gym_teacher_car') {
      this.handleTeacherCarEasterEgg();
    } else if (target.type === 'gym_school_bus') {
      this.handleSchoolBusEasterEgg();
    } else if (target.type === 'gym_ev_charger') {
      this.handleEVChargerEasterEgg();
    } else if (target.type === 'cafeteria') {
      this.handleCafeteriaEntranceInteraction();
    } else if (target.type === 'cafeteria_serving') {
      if (this.isMysteryMenuClueActive(1)) {
        this.handleMysteryMenuClue1();
        return;
      }
      const msg = `"위생적인 스테인리스 온장 배식대에서 김이 모락모락 피어오릅니다.\n따끈따끈한 쌀밥과 얼큰한 국, 노릇노릇하게 갓 튀겨진 돈까스와 신선한 샐러드가 식욕을 돋웁니다."`;
      if (window.RPGDialog) window.RPGDialog.show('급식 배부대', msg, '🍱');
      else alert(msg);
    } else if (target.type === 'cafeteria_teacher_desk') {
      const msg = `"학생들의 질서 있는 배식과 식사 지도를 위한 안내 책상입니다.\n오늘의 식단표와 위생 점검 일지, 알레르기 유발 물질 안내문이 정갈하게 놓여 있습니다."`;
      if (window.RPGDialog) window.RPGDialog.show('급식 지도석 & 영양사실 책상', msg, '📋');
      else alert(msg);
    } else if (target.type === 'cafeteria_student_table') {
      const msg = `"칸막이 없이 넓고 쾌적하게 정돈된 세로형 대형 식탁입니다.\n친구들과 둘러앉아 따뜻하고 즐거운 점심 식사를 나눌 수 있도록 깨끗하게 소독되어 있습니다."`;
      if (window.RPGDialog) window.RPGDialog.show('학생 식당 좌석', msg, '🍽️');
      else alert(msg);
    } else if (target.type === 'cafeteria_tray_return') {
      const msg = `"식사를 마친 식판과 수저를 분리하여 반납하는 퇴식구입니다.\n잔반 수거통과 수저 분리함이 청결하게 정돈되어 있습니다."`;
      if (window.RPGDialog) window.RPGDialog.show('퇴식구 & 잔반 버리는 곳', msg, '🥣');
      else alert(msg);
    } else if (target.type === 'cafeteria_kitchen') {
      const msg = `"위생적인 조리 환경을 위해 대형 조리용 솥과 가스레인지가 청결하게 관리되고 있습니다.\n조리사 선생님들이 정성껏 학생들의 점심 식사를 준비하는 공간입니다."`;
      if (window.RPGDialog) window.RPGDialog.show('조리실', msg, '🍳');
      else alert(msg);
    } else if (target.type === 'cafeteria_teacher_room') {
      const msg = `"학생 급식실과 분리된 교직원 전용 식사 공간입니다.\n학생 식당과 동일한 규격의 식탁이 정갈하게 놓여 있어 선생님들이 조용히 식사를 하실 수 있습니다."`;
      if (window.RPGDialog) window.RPGDialog.show('교사 급식실', msg, '📋');
      else alert(msg);
    } else if (target.type === 'cafeteria_water') {
      const msg = `"시원하고 깨끗한 물이 나오는 대용량 정수기입니다.\n식사 전후로 시원한 물을 마실 수 있습니다."`;
      if (window.RPGDialog) window.RPGDialog.show('급식실 음수대', msg, '🚰');
      else alert(msg);
    } else if (target.type === 'cafeteria_key_safe') {
      this.handleCafeteriaKeySafeInteraction();
    } else if (target.type === 'alchemy_cauldron') {
      this.openAlchemyModal();
    } else if (target.type === 'alchemy_shelf') {
      if (window.RPGDialog) {
        window.RPGDialog.show('🧪 비전 시약 선반', '졍경슉 선생님이 엄선한 신비로운 연금술 시약들이 가지런히 정돈되어 있습니다.\n\n골드의 마력 파동과 공명하여 목재, 허브, 개나리 꽃잎을 완벽하게 재구성할 수 있는 비전 촉매가 푸른빛으로 은은하게 빛납니다.', '🧪');
      } else {
        alert('🧪 [비전 시약 선반]\n\n"졍경슉 선생님이 엄선한 신비로운 연금술 시약들이 보관되어 있습니다. 골드를 목재, 허브, 개나리로 연성할 때 필수적인 촉매들이 은은하게 빛납니다."');
      }
    } else if (target.type === 'alchemy_tome') {
      if (window.RPGDialog) {
        window.RPGDialog.show('📚 연금술 비전서', '『골드는 단순한 재물이 아니라 자연 만물의 근원적인 힘과 연결되어 있다. 순수한 마력의 도가니 속에서 골드는 굳건한 목재가 되고, 싱그러운 생명의 허브가 되며, 영원한 숭실의 개나리 꽃잎으로 승화된다.』\n\n- 1학년 5반 담임 연금술사 졍경슉 선생님 집필 -', '📚');
      } else {
        alert('📚 [연금술 비전서]\n\n"『골드는 자연의 힘과 공명하여 굳건한 목재가 되고, 생명의 허브가 되며, 영원한 개나리 꽃잎이 된다.』\n\n- 1학년 5반 담임 졍경슉 선생님 -');
      }
    } else if (target.type === 'alchemy_workbench') {
      if (window.RPGDialog) {
        window.RPGDialog.show('🔬 정밀 연금술 실험대', '다채로운 화학 유리 플라스크와 증류관, 보랏빛 룬 마력 수정구가 정밀하게 연결되어 있습니다.\n\n불꽃 위에서 보글보글 거품을 내며 순수한 황금 파편이 자연 원소로 분해·재조합되는 신비한 연금과학의 현장입니다.', '🔬');
      } else {
        alert('🔬 [정밀 연금술 실험대]\n\n"유리 플라스크와 증류관, 보랏빛 룬 수정구가 반응하며 순수한 황금이 자연의 원소로 연성되는 과학 실험대입니다."');
      }
    } else if (target.type === 'store') {
      this.openStoreModal();
    } else if (target.type === 'title_exchange') {
      this.openTitleExchangeModal();
    } else if (target.type === 'secret_locker') {
      this.handleSecretLocker();
    } else if (target.type === 'career_clue') {
      this.handleCareerClueInteraction(target.data);
    } else if (target.type === 'career_exit_keypad') {
      this.openCareerKeypadModal();
    } else if (target.type === 'brawl_coach') {
      if (window.BrawlBall) {
        window.BrawlBall.openQueueModal();
      }
    } else if (target.type === 'moral_desk' || target.type === 'moral_board') {
      this.handleMoralClassroomInteraction();
    } else if (target.type === 'drum_kit') {
      this.handleDrumKitInteraction(target);
    } else if (target.type === 'field_monster') {
      this.startFieldMonsterBattle(target.data);
    } else if (target.type === 'acid_rain') {
      if (!this.networkManager) {
        if (window.AcidRain) window.AcidRain.open();
        return;
      }
      this.networkManager.requestAcidRainSeat(
        {
          studentId: this.playerData.studentId,
          name: this.playerData.name,
          isTeacher: !!this.playerData.isTeacher
        },
        (res) => {
          if (!res || !res.allowed) {
            this.showGameDialog(
              '컴퓨터실 이용 안내',
              res && res.message ? res.message : '현재 1학년 3반 컴퓨터실의 모든 좌석(4석)에서 친구들이 산성비 타자 연습을 진행 중입니다!\n\n다른 친구가 게임을 마칠 때까지 잠시만 기다려주세요!',
              '🖥️'
            );
            return;
          }
          if (window.AcidRain) {
            window.AcidRain.open();
          }
        }
      );
    } else if (target.type === 'water_purifier') {
      this.handleWaterPurifier();
    } else if (target.type === 'costume_boutique') {
      const cat = (target.data && target.data.defaultCategory) || 'head';
      this.openCostumeBoutiqueModal(cat);
    } else if (target.type === 'mirror') {
      this.handleMirrorInteraction();
    } else if (target.type === 'recycle_bin') {
      this.handleRecycleBinInteraction();
    } else if (target.type === 'time_capsule') {
      this.handleTimeCapsuleInteraction();
    } else if (target.type === 'capsule_clue') {
      this.handleCapsuleClue(target.data || target);
    } else if (target.type === 'lost_box') {
      this.handleLostBoxInteraction();
    } else if (target.type === 'locked_door') {
      this.handleLockedDoor(target.data);
    } else if (target.type === 'club_board') {
      this.handleClubBoardInteraction();
    } else if (target.type === 'plant_zone') {
      this.handlePlantZoneInteraction(target);
    } else if (target.type === 'dev_note') {
      this.handleDevNoteInteraction();
    } else if (target.type === 'dev_note_2') {
      this.handleDevNote2Interaction();
    } else if (target.type === 'dev_note_library') {
      this.handleDevNoteLibraryInteraction();
    } else if (target.type === 'dev_note_3') {
      this.handleDevNote3Interaction();
    } else if (target.type === 'dev_note_4') {
      this.handleDevNote4Interaction();
    } else if (target.type === 'dev_note_5') {
      this.handleDevNote5Interaction();
    } else if (target.type === 'dev_note_7') {
      this.handleDevNote7Interaction();
    } else if (target.type === 'dev_note_8') {
      this.handleDevNote8Interaction();
    } else if (target.type === 'quest_memo') {
      this.handleQuestMemoPickup(target.data || target);
    } else if (target.type === 'quest_okchohan_book') {
      this.handleQuestSocialBookPickup(target.data || target);
    } else if (target.type === 'quest_kimmijin_book') {
      this.handleQuestSketchbookPickup(target.data || target);
    } else if (target.type === 'quest_yosunyu_usb') {
      this.handleQuestUsbPickup(target.data || target);
    } else if (target.type === 'quest_career_book') {
      this.handleQuestCareerBookPickup(target.data || target);
    } else if (target.type === 'quest_gym_key') {
      this.handleStaffGymKeyInteraction(target.data || target);
    } else if (target.type === 'quest_lost_gym_ball') {
      this.handleQuestGymBallPickup(target.data || target);
    } else if (target.type === 'quest_gym_team_vests') {
      this.handleQuestGymVestsPickup(target.data || target);
    } else if (target.type === 'desk_juncheol') {
      this.handleJuncheolDeskInteraction();
    } else if (target.type === 'desk_sangdae') {
      this.handleSangdaeDeskInteraction();
    } else if (target.type === 'desk_hangangwoo') {
      this.handleHangangwooDeskInteraction();
    } else if (target.type === 'desk_career_counsel_1') {
      this.handleCareerCounsel1Interaction();
    } else if (target.type === 'desk_career_counsel_2') {
      this.handleCareerCounsel2Interaction();
    } else if (target.type === 'desk_kyungsuk') {
      this.handleKyungsukDeskInteraction();
    } else if (target.type === 'desk_hunihuni') {
      this.handleHunihuniDeskInteraction();
    } else if (target.type === 'desk_oyesook') {
      this.handleOyesookDeskInteraction();
    } else if (target.type === 'magic_gem_exchange') {
      this.handleMagicGemAltarInteraction();
    } else if (target.type === 'weapon_forge') {
      this.openWeaponForgeModal();
    } else if (target.type === 'wisdom_book') {
      this.handleWisdomBookInteraction();
    } else if (target.type === 'library_reading_desk') {
      this.handleLibraryReadingDeskInteraction();
    } else if (target.type === 'library_pc') {
      this.handleLibraryPcInteraction();
    } else if (target.type === 'bookshelf_lit') {
      this.handleBookshelfLitInteraction();
    } else if (target.type === 'bookshelf_sci') {
      this.handleBookshelfSciInteraction();
    } else if (target.type === 'bookshelf_eng') {
      this.handleBookshelfEngInteraction();
    } else if (target.type === 'bookshelf_his') {
      this.handleBookshelfHisInteraction();
    } else if (target.type === 'bookshelf_art') {
      this.handleBookshelfArtInteraction();
    } else if (target.type === 'bookshelf_mag') {
      this.handleBookshelfMagInteraction();
    } else if (target.type === 'bookshelf_comic') {
      this.handleBookshelfComicInteraction();
    } else if (target.type === 'library_dibut') {
      this.handleLibraryDibutInteraction();
    } else if (target.type === 'quest_library_book_pg') {
      this.handleLibraryBookPickup('pg');
    } else if (target.type === 'quest_library_book_of') {
      this.handleLibraryBookPickup('of');
    } else if (target.type === 'quest_library_book_hi') {
      this.handleLibraryBookPickup('hi');
    } else if (target.type === 'door_secret_history') {
      this.handleSecretHistoryDoor();
    } else if (target.type === 'chest_secret_history') {
      this.handleSecretHistoryChest();
    } else if (target.type === 'secret_history_book') {
      this.handleSecretHistoryBook(target.data || target);
    } else if (target.type === 'health_bed') {
      this.handleHealthBedInteraction(target.data || target);
    } else if (target.type === 'health_cabinet') {
      this.handleHealthCabinetInteraction();
    } else if (target.type === 'health_scale') {
      this.handleHealthScaleInteraction();
    } else if (target.type === 'health_eye_chart') {
      this.handleHealthEyeChartInteraction();
    } else if (target.type === 'health_board') {
      this.handleHealthBoardInteraction();
    } else if (target.type === 'wee_cushion_lounge') {
      this.handleWeeCushionInteraction();
    } else if (target.type === 'wee_tea_table') {
      this.handleWeeTeaTableInteraction();
    } else if (target.type === 'wee_mailbox') {
      this.handleWeeMailboxInteraction();
    } else if (target.type === 'wee_emotion_board') {
      this.handleWeeEmotionBoardInteraction();
    } else if (target.type === 'mystery_menu_clue2') {
      this.handleMysteryMenuClue2();
    } else if (target.type === 'mystery_menu_clue3') {
      this.handleMysteryMenuClue3();
    } else if (target.type === 'mystery_letter_clue2') {
      this.handleMysteryLetterClue2();
    } else if (target.type === 'mystery_letter_clue3') {
      this.handleMysteryLetterClue3();
    } else if (target.type === 'weather_puddle') {
      this.handleWeatherPuddleInteraction(target.data);
    }
  }

  // =========================================================================
  // 🏥 3층 보건실 & 🕊️ Wee클래스 상호작용
  // =========================================================================

  // 1. 보건실 회복 침대 (HP 100% 완전 회복)
  handleHealthBedInteraction(target) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const maxHp = this.playerData.maxHp || 100;
    const wasFull = (this.playerData.hp >= maxHp);

    this.playerData.hp = maxHp;
    this.playerData.isFallen = false;
    this.saveProgress();
    this.updateHpBar();
    const hadAftereffect = this.isFallenAftereffectActive();
    if (hadAftereffect) {
      this.clearFallenAftereffect(true);
    }

    if (window.AudioManager && typeof window.AudioManager.playLevelUp === 'function') {
      window.AudioManager.playLevelUp();
    }

    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      this.engine.addFloatingText('❤️ HP 100% FULL RECOVERY! ✨', this.engine.player.x, this.engine.player.y - 25, '#22c55e');
    }

    if (wasFull) {
      this.showToast('🛏️ 보건실 포근한 침대에서 잠시 눈을 붙였습니다. 컨디션 최고! ✨', 'info');
    } else {
      this.showToast('🛏️ 보건실 침대에서 푹 쉬어 체력이 100% 완전 회복되었습니다! (HP 완충) ❤️', 'success');
    }
  }

  // 2. 응급 구급약 & 약초 캐비닛 (비상 물약/허브 최초 1회 지급)
  handleHealthCabinetInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const cabinetKey = 'soongsil_health_cabinet_' + studentId;
    let alreadyClaimed = !!(this.playerData && this.playerData.healthCabinetClaimed);
    try {
      if (!alreadyClaimed && studentId && localStorage.getItem(cabinetKey) === 'true') {
        alreadyClaimed = true;
      }
    } catch (e) {}

    if (!alreadyClaimed) {
      this.playerData.healthCabinetClaimed = true;
      try {
        localStorage.setItem(cabinetKey, 'true');
      } catch (e) {}
      this.addItem('item_red_potion', '빨간 물약', 1, '🧪', { type: 'consumable', effect: 'HP +10 회복' });
      this.addItem('item_herb', '향긋한 허브', 2, '🌿', { type: 'material', effect: '물약 및 허브티 제작 재료' });
      this.saveProgress();

      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      const msg = "💊 [응급 구급약 & 약초 캐비닛]\n\n소독약, 멸균 붕대, 해열 진통제와 깨끗하게 건조된 약초들이 가지런히 정리되어 있습니다.\n\n비상 응급용으로 [🧪 빨간 물약 1개]와 [🌿 향긋한 허브 2개]를 챙겼습니다!\n\n(가방(🎒)에 안전하게 보관되었습니다.)";
      if (window.RPGDialog) {
        window.RPGDialog.show('💊 보건실 구급약장', msg, '💊');
      } else {
        alert(msg);
      }
      return;
    }

    const q1 = this.playerData && this.playerData.quests && this.playerData.quests['quest_health_emergency'];
    if (q1 && q1.status === 'in_progress' && !q1.cabinetChecked) {
      this.openAdventureQuizModal({
        title: '💊 약초 캐비닛의 낡은 처방전 해독',
        question: '캐비닛 안쪽 서랍에서 1897년부터 내려온 낡은 의학 처방전을 발견했습니다!\n질병과 피로로부터 우리 몸을 지켜주는 \'면역력\'을 뜻하는 영어 단어는 무엇일까요?',
        options: ['1. Exhaustion (탈진)', '2. Immunity (면역력)', '3. Obstacle (장애물)', '4. Mystery (신비)'],
        answerPrefix: '2. Immunity',
        successFeedback: '💊 📜 "Immunity — 몸을 지키는 방패"\n처방전의 핵심 암호를 정확히 해독했습니다!\n이제 2층 도서관 [🔬 자연과학·연금 서가]에서 고대 조제법을 확인해 보세요!',
        onSolved: () => {
          q1.cabinetChecked = true;
          this.saveProgress();
          this.updateQuestTracker();
          this.showToast('💊 보건실 구급약 캐비닛 처방 해독 완료!', 'success');
        }
      });
      return;
    }

    const msg = "💊 [응급 구급약 & 약초 캐비닛]\n\n상처 소독약, 멸균 거즈, 체온계와 비상약들이 상시 구비되어 있습니다.\n\n\"몸이 아프거나 다쳤을 때는 언제든 보건 선생님께 말씀드리세요!\"";
    if (window.RPGDialog) {
      window.RPGDialog.show('💊 보건실 구급약장', msg, '💊');
    } else {
      alert(msg);
    }
  }

  // 3. 자동 신장·체중 측정기
  handleHealthScaleInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const msg = "⚖️ [자동 신장·체중 측정기]\n\n삑-! 측정이 정확하게 완료되었습니다.\n\n• 신장(키): 173.5 cm\n• 체중: 58.6 kg\n• 체질량 지수(BMI): 19.5 (정상/건강 표준 체형)\n• 신체 활력도: 최상 (S등급)\n\n💡 보건 팁: '청소년기 규칙적인 스트레칭과 균형 잡힌 학교 급식은 건강한 성장의 지름길입니다!'";
    if (window.RPGDialog) {
      window.RPGDialog.show('⚖️ 신체 검사 측정기', msg, '⚖️');
    } else {
      alert(msg);
    }
  }

  // 4. 한미 시력 검사표
  handleHealthEyeChartInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const msg = "👁️ [한미 시력 검사표]\n\n숟가락 가리개로 한쪽 눈을 가리고 측정합니다...\n\n• 좌안(왼쪽 눈): 1.5 🟢\n• 우안(오른쪽 눈): 1.5 🟢\n• 판정: 맑고 선명한 독수리의 눈빛! 🦅\n\n💡 눈 건강 팁: '스마트폰이나 디벗 화면을 50분 본 뒤에는 창밖의 먼 산이나 푸른 나무를 1분간 바라보며 눈 근육을 풀어주세요!'";
    if (window.RPGDialog) {
      window.RPGDialog.show('👁️ 시력 검사표', msg, '👁️');
    } else {
      alert(msg);
    }
  }

  // 5. 3층 건강·마음 힐링 게시판
  handleHealthBoardInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const msg = "📋 [3층 건강 증진 & 마음 힐링 게시판]\n\n1. 올바른 손 씻기 6단계: 흐르는 물에 비누로 30초 이상 뽀득뽀득!\n2. 기침 예절: 기침할 땐 손이 아닌 옷소매 안쪽으로 가리기\n3. 하루 수분 섭취: 복도 정수기 물 8잔(1.5L) 이상 마시기\n4. 마음 건강: 힘든 고민이 있을 땐 혼자 끙끙 앓지 말고 Wee클래스 문을 두드리세요. 💖";
    if (window.RPGDialog) {
      window.RPGDialog.show('📋 3층 힐링 게시판', msg, '📋');
    } else {
      alert(msg);
    }
  }

  // 1학년 2반 담임 한강우 선생님 (가죽 골렘 1:1 상시 레이드 안내 & 나무 세트 3종 연화 비책 기믹)
  handleTeacherKangwooInteraction(npc) {
    const isWoodSwordEquipped = this.isItemEquipped('equip_wood_sword');
    const isWoodHelmetEquipped = this.isItemEquipped('equip_wood_helmet');
    const isWoodArmorEquipped = this.isItemEquipped('equip_wood_armor');
    const isFullWoodSet = isWoodSwordEquipped && isWoodHelmetEquipped && isWoodArmorEquipped;

    const hasScroll = this.hasItem('item_golem_weakness_scroll') || (this.playerData && this.playerData.inventory && this.playerData.inventory['item_golem_weakness_scroll'] > 0);

    if (isFullWoodSet) {
      if (!hasScroll) {
        this.addItem('item_golem_weakness_scroll', '📜 한강우의 골렘 연화 비책', 1, '📜', {
          type: 'quest',
          effect: '나무 세트 3종 착용 제자에게 전수된 비책 · 가죽 골렘과의 결투 시 골렘의 거친 외피를 크게 약화시킴'
        });
        this.saveProgress(true);

        const title = '👨‍🏫 한강우 선생님';
        const msg = `오! 자네는 1-1반에서 직접 목재를 수집해 목검, 목제 투구, 목제 흉갑까지 [나무 세트 3종]을 완벽하게 착용했군! 👏\n\n기본기를 충실히 닦은 자만이 거목의 영혼과 공명할 수 있는 법이지. 옛 고서에서 전해 내려오는 이 [📜 골렘 연화 비책]을 자네에게 전수하겠네!\n\n✨ [비책 효과]\n이 비책을 품고 1-2반으로 들어가 [🪵 가죽 골렘]과 1:1 결투를 치르면, 골렘의 거친 외피가 부드럽게 연화되어 단단한 갑옷과 체력이 크게 약화된단다!\n\n어서 2반 문을 열고 들어가 1:1 레이드에서 승리를 쟁취해보렴!`;
        if (window.RPGDialog) {
          window.RPGDialog.show(title, msg, '👨‍🏫');
        } else {
          alert(`💬 [${title}]\n\n${msg}`);
        }
        if (typeof this.showItemToast === 'function') {
          this.showItemToast('📜 [한강우의 골렘 연화 비책] 획득! (가죽 골렘 약화 효과)');
        }
      } else {
        const title = '👨‍🏫 한강우 선생님';
        const msg = `자네가 품고 있는 [📜 한강우의 골렘 연화 비책]이 이미 1-2반 가죽 골렘의 거친 기운을 크게 약화시키고 있단다!\n\n나무 세트 3종을 갖춘 자네의 실력이라면 10문제 내외로 충분히 승리할 수 있을 걸세. 1-2반 교실로 들어가 당당하게 1:1 레이드에 도전해보렴!`;
        if (window.RPGDialog) {
          window.RPGDialog.show(title, msg, '👨‍🏫');
        } else {
          alert(`💬 [${title}]\n\n${msg}`);
        }
      }
      return;
    }

    // Wood set is NOT fully equipped:
    const hasSwordInInv = this.hasItem('equip_wood_sword');
    const hasHelmetInInv = this.hasItem('equip_wood_helmet');
    const hasArmorInInv = this.hasItem('equip_wood_armor');
    const ownsAllThree = hasSwordInInv && hasHelmetInInv && hasArmorInInv;

    const title = '👨‍🏫 한강우 선생님';
    let msg = `안녕! 1학년 2반 담임 한강우 선생님이란다. 👨‍🏫\n\n🪵 [1-2반 1:1 가죽 골렘 레이드 상시 개방]\n이 2반 문으로 들어가면 1차 관문 보스 '가죽 골렘'과 언제든 1:1 단판 승부를 겨룰 수 있단다!\n\n`;

    if (ownsAllThree) {
      msg += `💡 [선생님의 조언: 장비 착용 필요!]\n가방을 보니 나무검, 나무투구, 나무갑옷을 모두 제작해 두었구나!\n하지만 아직 직접 몸에 [착용]하지 않았단다.\n\n우측 가방(🎒)을 열어 3개 장비를 모두 착용한 상태로 나에게 다시 말을 걸면, 골렘의 거친 갑옷을 크게 약화시키는 특수 비책을 전수해주마!`;
    } else {
      msg += `⚔️ [선생님의 비책: 골렘 연화 비책]\n가죽 골렘의 거친 외피가 너무 단단해 버겁다면... 1-1반 교실 화단과 복도에서 목재를 모아 [나무검], [나무투구], [나무갑옷] (나무 세트 3종)을 모두 제작하여 직접 [착용]한 뒤 나를 찾아오렴!\n골렘을 크게 약화시키는 [📜 골렘 연화 비책]을 전수해 주겠네!\n\n🐲 [청동 드래곤 협동 레이드]\n참고로 2차 보스 '청동 드래곤'은 운동장 천연잔디 축구장에 나타나는 협동 레이드 전용 보스란다! 선생님이 레이드를 열면 친구들과 함께 힘을 합쳐 토벌해보렴!`;
    }

    if (window.RPGDialog) {
      window.RPGDialog.show(title, msg, '👨‍🏫');
    } else {
      alert(`💬 [${title}]\n\n${msg}`);
    }
  }

  // 1897 헤리티지 3종 세트 착용 검증 (부츠 제외, 4티어 투구·갑옷·소드 전용)
  is1897HeritageSetEquipped(allowOmrWand = false) {
    const isHelm = this.isItemEquipped('equip_heritage_helmet');
    const isArmor = this.isItemEquipped('equip_heritage_armor');
    const isBoots = this.isItemEquipped('equip_heritage_boots');
    const isBlade = this.isItemEquipped('equip_heritage_blade');
    const isOmr = !!(allowOmrWand && this.isItemEquipped('equip_omr_wand'));
    const isWep = isBlade || isOmr;
    const isComplete = isHelm && isArmor && isWep;
    const weaponName = isOmr ? '컴싸 마법봉' : (isBlade ? '1897 숭실 헤리티지 소드' : null);
    return { isComplete, isHelm, isArmor, isBoots, isWep, isOmr, isBlade, weaponName };
  }

  // 6층 교무실 소회의실: 급식실 열쇠 획득 퀘스트 보관함 상호작용
  handleCafeteriaKeySafeInteraction() {
    const pLevel = (this.playerData && this.playerData.level) || 1;
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);

    // 1. 레벨 10 미만 차단
    if (pLevel < 10 && !isTeacher) {
      const msg = `🚫 [소회의실 비밀 보관함 - 접근 제한]\n\n"이 보관함은 10레벨 이상부터 조사할 수 있습니다!\n\n• 현재 레벨: Lv.${pLevel}\n• 필요 레벨: Lv.10 이상\n\n모험을 더 진행하여 10레벨을 달성한 뒤 다시 조사해주세요."`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🚫 접근 제한', msg, '🔒');
      } else {
        alert(msg);
      }
      return;
    }

    // 2. 이미 열쇠 획득 여부
    const hasKey = this.hasItem('item_cafeteria_key') || (this.playerData && this.playerData.hasCafeteriaKey);
    if (hasKey) {
      const msg = `🗝️ [소회의실 비밀 보관함]\n\n"보관함 안쪽은 이미 비어 있습니다.\n\n획득하신 [🔑 급식실 열쇠]를 소지하고 운동장 북동쪽의 [학생 급식실] 정문으로 이동하세요!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🗝️ 소회의실 문서 보관함', msg, '🔑');
      } else {
        alert(msg);
      }
      return;
    }

    // 3. 1897 3종 세트 착용 검증 (부츠 제외, 4티어 투구·갑옷·소드 전용)
    const check = this.is1897HeritageSetEquipped(false);

    if (!check.isComplete) {
      const statusLines = [
        `• 투구: ${check.isHelm ? '✅ [착용 중] 1897 숭실 헤리티지 투구' : '❌ [미착용] 1897 숭실 헤리티지 투구 필요'}`,
        `• 갑옷: ${check.isArmor ? '✅ [착용 중] 1897 숭실 헤리티지 갑옷' : '❌ [미착용] 1897 숭실 헤리티지 갑옷 필요'}`,
        `• 무기: ${check.isWep ? `✅ [착용 중] ${check.weaponName}` : '❌ [미착용] 1897 숭실 헤리티지 소드 필요'}`
      ].join('\n');

      const msg = `🔒 [봉인된 문서 보관함 - 1897 숭실의 문양]\n\n보관함 전면에 1897년 평양 숭실학당의 고대 문양이 마법 결계로 붉게 빛나고 있습니다!\n\n"오직 숭실의 역사와 사명을 온전히 계승한 자만이 이 보관함을 열 수 있다."\n(4티어 1897 헤리티지 3종 세트: 투구·갑옷·소드 착용 필요)\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n📋 [현재 1897 장비 착용 검증]:\n${statusLines}\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n💡 힌트: 역사관 제단에서 제작한 4티어 1897 3종 장비를 가방(I)에서 모두 [착용]한 후 다시 조사하세요!`;

      if (window.RPGDialog) {
        window.RPGDialog.show('🔒 봉인된 문서 보관함', msg, '🔒');
      } else {
        alert(msg);
      }
      return;
    }

    const onSafeSuccess = () => {
      if (window.AudioManager) {
        if (typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        } else if (typeof window.AudioManager.playLevelUp === 'function') {
          window.AudioManager.playLevelUp();
        }
      }

      const usedWep = '1897 숭실 헤리티지 소드';
      const successMsg = `✨ [1897 숭실 헤리티지 결계 해제!]\n\n착용 중인 1897 헤리티지 장비(투구·갑옷 및 ${usedWep})가 보관함의 고대 문양과 장엄하게 공명합니다!\n\n"철컥! 찰칵!"\n\n육중한 잠금장치가 해제되며, 안쪽에서 찬란하게 빛나는 [🔑 급식실 열쇠]를 발견했습니다!\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n🔑 [획득 아이템] 급식실 열쇠 x1\n• 용도: 학생 급식실 정문 개방\n• 위치: 야외 운동장 북동쪽 (중앙 엘리베이터 우측)\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n"숭실의 진정한 용사여, 이제 운동장의 학생 급식실로 당당히 나아가세요!"`;

      if (window.RPGDialog) {
        window.RPGDialog.show('✨ 급식실 열쇠 획득!', successMsg, '🔑');
      } else {
        alert(successMsg);
      }
      this.showToast('✨ [입장 퀘스트 완료] 1897 세트 공명으로 [급식실 열쇠]를 획득했습니다!', 'success');
    };

    if (typeof this.canUseAuthoritativeServerApi === 'function' && this.canUseAuthoritativeServerApi()) {
      this._unlockCafeteriaKeySafeOnServer(onSafeSuccess);
      return;
    }

    // 4. 모든 조건 충족: 급식실 열쇠 획득! (오프라인/교사/단위테스트 폴백)
    this.playerData.hasCafeteriaKey = true;
    this.addItem('item_cafeteria_key', '급식실 열쇠', 1, '🔑', {
      type: 'quest',
      effect: '급식실 정문 출입용 황금 열쇠'
    });
    this.saveProgress(true);
    onSafeSuccess();
  }

  async _unlockCafeteriaKeySafeOnServer(onSuccess) {
    if (this._safeTxnBusy) return;
    this._safeTxnBusy = true;
    try {
      await this.flushProgressSync();
      const res = await fetch('/api/safe/cafeteria-key', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({ studentId: this.playerData.studentId })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '보관함을 열 수 없습니다. 조건을 다시 확인해 주세요.', 'warning');
        return;
      }
      this.applyAuthoritativeServerState(data);
      if (typeof onSuccess === 'function') onSuccess();
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 보관함을 열지 못했습니다. 잠시 후 다시 시도하세요.', 'error');
    } finally {
      this._safeTxnBusy = false;
    }
  }

  // 야외 운동장: 학생 급식실 정문 상호작용 (10레벨 이상 & 급식실 열쇠 검증)
  handleCafeteriaEntranceInteraction() {
    const pLevel = (this.playerData && this.playerData.level) || 1;
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const hasKey = this.hasItem('item_cafeteria_key') || (this.playerData && this.playerData.hasCafeteriaKey);

    // 1. 레벨 10 미만인 경우
    if (pLevel < 10 && !isTeacher) {
      const msg = `🚫 [학생 급식실 - 10레벨 출입 제한]\n\n"학생 급식실은 10레벨 이상부터 입장할 수 있습니다!\n\n• 현재 레벨: Lv.${pLevel}\n• 필요 레벨: Lv.10 이상\n\n더 많은 퀘스트와 몬스터 토벌을 통해 10레벨을 달성하고 다시 찾아오세요!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🚫 학생 급식실 입장 불가', msg, '🍱');
      } else {
        alert(msg);
      }
      return;
    }

    // 2. 10레벨 이상이지만 열쇠가 없는 경우
    if (!hasKey && !isTeacher) {
      const msg = `🔒 [학생 급식실 - 정문 잠김]\n\n"철컥... 급식실 정문이 굳게 잠겨 있습니다!\n\n급식실에 입장하려면 [🔑 급식실 열쇠]를 찾아야 합니다.\n학교 안 어딘가에 숨겨진 급식실 열쇠를 찾아오세요!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🔒 급식실 열쇠 필요', msg, '🔑');
      } else {
        alert(msg);
      }
      return;
    }

    // 3. 10레벨 이상이며 열쇠 보유 완료!
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const welcomeMsg = `🍱 [학생 급식실 - 정문 개방 성공!]\n\n"철컥! 🔑 [급식실 열쇠]가 자물쇠에 꼭 들어맞으며 육중한 자동문이 경쾌한 멜로디와 함께 활짝 열립니다!"\n\n따끈따끈하고 맛있는 점심 식사의 고소한 냄새가 코끝을 스칩니다.`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🍱 학생 급식실 입장 성공!', welcomeMsg, '🎉');
    } else {
      alert(welcomeMsg);
    }
    this.showToast('🍱 [급식실 열쇠 사용!] 학생 급식실 정문이 활짝 열렸습니다!', 'success');

    if (this.engine) {
      if (typeof this.engine.triggerFadeWarp === 'function') {
        this.engine.triggerFadeWarp(() => {
          this.engine.warpToRoom('room_cafeteria', '🍱 학생 급식실', 24 * 32, 20 * 32);
        });
      } else {
        this.engine.warpToRoom('room_cafeteria', '🍱 학생 급식실', 24 * 32, 20 * 32);
      }
    }
  }

  // ========================================================
  // 🍱 학생 급식실 퀘스트 & 상호작용 시스템
  // 1단계: 반찬 더 달라고 조르는 학생 1:1 퀴즈 대결로 진정시키기
  // 2단계: 식탁에서 떠들며 먹는 학생 1:1 퀴즈 대결로 진정시키기
  // ========================================================
  handleCafeteriaTeacherInteraction(npc) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    if (!this.playerData.quests) this.playerData.quests = {};

    const q1 = this.playerData.quests['quest_cafeteria_order'];
    const q2 = this.playerData.quests['quest_cafeteria_manners'];

    // Case 1: Quest 1 미시작
    if (!q1) {
      const msg = "반가워요, 학생! 마침 도움이 절실하던 참이었어요. 🍱\n\n배식대 쪽을 좀 보세요. 정량 배식이 급식실 규칙인데, 몇몇 학생들이 맛있는 소시지와 고기반찬만 잔뜩 더 달라고 떼를 쓰며 배식 줄을 멈춰 세우고 있어요!\n\n배식대 앞에 서 있는 [🍖 반찬 더 달라는 학생]에게 가서, 1:1 영어 퀴즈 대결로 정량 배식과 양보의 미덕을 일깨워주고 진정시켜 줄 수 있나요?";
      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          '🍱 급식지도 선생님',
          msg,
          '👨‍🏫',
          () => {
            this.playerData.quests['quest_cafeteria_order'] = { status: 'in_progress', targetCalmed: false };
            this.showToast('🍱 [급식실 퀘스트 시작] 배부대의 반찬 조르는 학생을 1:1 퀴즈로 진정시키세요!', 'info');
            this.saveProgress();
            this.updateQuestTracker();
          },
          () => {},
          '선생님, 제가 설득해 볼게요! (수락)',
          '나중에 하기'
        );
      } else {
        this.showAlertDialog(msg);
      }
      return;
    }

    // Case 2: Quest 1 진행 중 (학생 진정 전)
    if (q1.status === 'in_progress' && !q1.targetCalmed) {
      const msg = '"아직 [🍖 반찬 더 달라는 학생]이 배식대 앞에서 떼를 쓰고 있어요!\n\n배부대 앞으로 가서 1:1 영어 퀴즈 대결을 펼쳐 학생을 진정시켜 주세요!"';
      if (window.RPGDialog) window.RPGDialog.show('🍱 급식지도 선생님', msg, '👨‍🏫');
      else alert(msg);
      return;
    }

    // Case 3: Quest 1 목표 달성 -> 완료 및 Quest 2 연계 수주
    if (q1.status === 'in_progress' && q1.targetCalmed) {
      q1.status = 'done';
      this.addGold(150);
      this.addExp(200);
      this.saveProgress();
      this.updateQuestTracker();
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      const completeMsg = "오! 학생 덕분에 배식대 앞이 다시 질서정연해졌어요! 👏\n규칙을 지키며 사이좋게 식판을 들고 가는 모습을 보니 정말 안심이네요.\n\n수고비로 [🪙 150 G]와 [🌟 200 EXP]를 지급합니다!\n\n그런데... 이번엔 식당 좌석 쪽이 문제예요!\n\n학생 식당 좌석에서 밥을 입에 물고 큰 소리로 떠들며 장난치는 학생들이 있어요. 음식물이 튀거나 기도로 넘어가면 큰 사고로 이어지거든요.\n\n우측 구석 식탁 좌석에 있는 [🗣️ 식탁에서 떠드는 학생]에게 가서, 1:1 영어 퀴즈 대결로 올바른 식사 예절을 지도해 줄 수 있나요?";

      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          '🍱 급식지도 선생님 (1단계 완료!)',
          completeMsg,
          '🎉',
          () => {
            this.playerData.quests['quest_cafeteria_manners'] = { status: 'in_progress', targetCalmed: false };
            this.showToast('🍽️ [연계 퀘스트 시작] 식탁에서 떠드는 학생을 1:1 퀴즈로 진정시키세요!', 'info');
            this.saveProgress();
            this.updateQuestTracker();
          },
          () => {},
          '네, 식사 예절도 지도할게요! (수락)',
          '잠시 쉬었다가 하기'
        );
      } else {
        this.showAlertDialog(completeMsg);
      }
      return;
    }

    // Case 4: Quest 2 미시작 (Quest 1만 완료된 상태)
    if (!q2) {
      const offerMsg = "배식대는 정돈되었는데 이번엔 식당 좌석 쪽이 문제예요!\n\n학생 식당 좌석에서 밥을 입에 물고 큰 소리로 떠들며 장난치는 학생들이 있어요. 음식물이 튀거나 기도로 넘어가면 큰 사고로 이어지거든요.\n\n우측 구석 식탁 좌석에 있는 [🗣️ 식탁에서 떠드는 학생]에게 가서, 1:1 영어 퀴즈 대결로 올바른 식사 예절을 일깨워주고 진정시켜 주세요!";
      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          '🍱 급식지도 선생님',
          offerMsg,
          '👨‍🏫',
          () => {
            this.playerData.quests['quest_cafeteria_manners'] = { status: 'in_progress', targetCalmed: false };
            this.showToast('🍽️ [연계 퀘스트 시작] 식탁에서 떠드는 학생을 1:1 퀴즈로 진정시키세요!', 'info');
            this.saveProgress();
            this.updateQuestTracker();
          },
          () => {},
          '제가 진정시킬게요! (수락)',
          '나중에 하기'
        );
      } else {
        this.showAlertDialog(offerMsg);
      }
      return;
    }

    // Case 5: Quest 2 진행 중 (학생 진정 전)
    if (q2.status === 'in_progress' && !q2.targetCalmed) {
      const msg = '"우측 구석 식탁 좌석에서 [🗣️ 식탁에서 떠드는 학생]이 아직도 시끄럽게 장난치고 있어요!\n\n어서 가서 1:1 영어 퀴즈 대결로 조용히 식사하도록 지도해 주세요!"';
      if (window.RPGDialog) window.RPGDialog.show('🍱 급식지도 선생님', msg, '👨‍🏫');
      else alert(msg);
      return;
    }

    // Case 6: Quest 2 목표 달성 -> 최종 완료 및 5티어 재료 보상 지급!
    if (q2.status === 'in_progress' && q2.targetCalmed) {
      q2.status = 'done';
      this.addGold(100);
      this.addExp(200);
      this.updateQuestTracker();
      this.addItem('item_nutrition_essence', '정제된 영양의 정수', 2, '🍱', {
        type: 'material',
        effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료'
      });
      this.addItem('item_stainless_shard', '특수 강화 스텐 조각', 1, '✨', {
        type: 'material',
        effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료'
      });
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      const finalMsg = "와! 정말 대단해요, 학생! 🎉\n\n학생들이 자리에 조용히 앉아 친구들과 배려하며 맛있게 식사하고 있어요!\n우리 숭실 급식실의 평화와 질서를 되찾아 준 훌륭한 학생에게, 영양교사가 특별히 준비한 최고급 5티어 제작 재료와 보상을 선물할게요!\n\n🎁 [보상 지급 완료]\n• 🪙 100 골드 & 🌟 200 경험치\n• 🍱 정제된 영양의 정수 x2개\n• ✨ 특수 강화 스텐 조각 x1개\n\n🕵️ 참! 그런데 방금 '오늘의 특식 메뉴표'가 감쪽같이 사라지는 사건이 발생했어요!\n조금 뒤 다시 말을 걸어 사건 의뢰를 확인해 주세요!";
      if (window.RPGDialog) window.RPGDialog.show('🎉 급식실 퀘스트 최종 완료!', finalMsg, '🏆');
      else alert(finalMsg);
      this.showToast('🏆 [급식실 퀘스트 완료] 급식실 질서 확립 완료! 5티어 재료 보상 획득!', 'success');
      this.saveProgress();
      return;
    }

    // Case 7: 미스터리 사건 A (Lv.10+, 급식실 1·2단계 완료 후 연계)
    const q3 = this.playerData.quests['quest_mystery_menu'];
    if (!q3) {
      const playerLv = Number(this.playerData.level) || 1;
      const isTeacher = !!this.playerData.isTeacher;
      if (!isTeacher && playerLv < 10) {
        const lockMsg = `어라, 점심시간 직전인데 '오늘의 특식 메뉴표'가 감쪽같이 사라졌어요! 😱\n\n(※ Lv.10 이상부터 특식 메뉴표 사건 의뢰를 받을 수 있습니다. 현재 Lv.${playerLv})`;
        if (window.RPGDialog) window.RPGDialog.show('🕵️ 급식지도 선생님', lockMsg, '👨‍🏫');
        else alert(lockMsg);
        return;
      }

      const mysteryOffer = "큰일이에요, 학생! 점심시간 직전인데 '오늘의 특식(수제 돈까스) 메뉴표'가 통째로 사라졌어요! 😱\n\n누군가 특식 냄새를 맡고 메뉴표를 물고 달아난 것 같아요!\n학교 곳곳에 남은 3가지 단서를 조사해서 진짜 범인을 찾아줄 수 있나요?\n\n1. 🍱 급식실 [급식 배부대]에서 찢어진 메뉴표 조각 조사 (단서 1)\n2. 🎧 운동장 [매점 앞]에서 목격자 음성 메모 듣기 (단서 2)\n3. 📜 본관 [7층 복도 중앙]에서 떨어진 메뉴표 귀퉁이 조사 (단서 3)\n\n🎁 [해결 보상]: 🌟 250 EXP + 🪙 180 G + 🍱 영양의 정수 x2 + ✨ 스텐 조각 x1";
      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          '🕵️ 사라진 오늘의 특식 메뉴표',
          mysteryOffer,
          '🕵️',
          () => {
            this.playerData.quests['quest_mystery_menu'] = {
              status: 'in_progress',
              clue1Found: false,
              clue2Found: false,
              clue3Found: false
            };
            this.showToast('🕵️ [사건 수사 시작] 급식 배부대(단서 1)부터 조사해 보세요!', 'info');
            this.saveProgress();
            this.updateQuestTracker();
          },
          () => {},
          '제가 범인을 찾아볼게요! (수락)',
          '나중에 하기'
        );
      } else {
        this.showAlertDialog(mysteryOffer);
      }
      return;
    }

    // Case 8: 미스터리 A 진행 중 (단서 3개 미완)
    if (q3.status === 'in_progress' && (!q3.clue1Found || !q3.clue2Found || !q3.clue3Found)) {
      const c1 = q3.clue1Found ? '✅' : '⬜';
      const c2 = q3.clue2Found ? '✅' : '⬜';
      const c3 = q3.clue3Found ? '✅' : '⬜';
      const progMsg = `아직 특식 메뉴표 사건의 단서가 다 모이지 않았어요! 🕵️\n\n${c1} [단서 1] 급식실 [🍱 급식 배부대] 메뉴표 조각 조사\n${c2} [단서 2] 운동장 [🎧 매점 앞] 목격자 음성 단서 듣기\n${c3} [단서 3] 본관 [📜 7층 복도] 메뉴표 귀퉁이 확인\n\n3가지 단서를 모두 모은 뒤 다시 오시면 범인을 지목할 수 있어요!`;
      if (window.RPGDialog) window.RPGDialog.show('🕵️ 특식 메뉴표 단서 현황', progMsg, '👨‍🏫');
      else alert(progMsg);
      return;
    }

    // Case 9: 미스터리 A 단서 3개 모두 확보 -> 최종 범인 지목 추리!
    if (q3.status === 'in_progress' && q3.clue1Found && q3.clue2Found && q3.clue3Found) {
      this.openMysteryMenuDeductionModal(q3);
      return;
    }

    // Case 10: 모든 퀘스트 + 미스터리 A 완료 후 일반 대화
    const doneMsg = '"숭실이가 돌려준 특식 메뉴표 덕분에 오늘 급식도 모두 맛있게 먹었답니다! 🐶🍱\n\n전교 최고의 명탐정 덕분에 우리 급식실은 언제나 평화롭고 질서정연하답니다. 👍"';
    if (window.RPGDialog) window.RPGDialog.show('🍱 급식지도 선생님', doneMsg, '👨‍🏫');
    else alert(doneMsg);
  }

  handleDemandingStudentInteraction(npc) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const q1 = this.playerData && this.playerData.quests && this.playerData.quests['quest_cafeteria_order'];

    if (!q1) {
      const msg = '"고기반찬 더 줘요! 햄 더 달라고요! 떼쓰면 더 주겠지?!"\n\n(※ 급식지도석의 급식지도 선생님과 먼저 대화하여 퀘스트를 받아보세요.)';
      if (window.RPGDialog) window.RPGDialog.show('🍖 반찬 더 달라는 학생', msg, '🍖');
      else alert(msg);
      return;
    }

    if (q1.status === 'done' || q1.targetCalmed) {
      const msg = '"욕심부리지 않고 정량 배식 받아서 골고루 맛있게 먹는 중이에요.\n1:1 영어 퀴즈에서 지고 나니 반찬 투정 안 하기로 결심했어요!"';
      if (window.RPGDialog) window.RPGDialog.show('🍖 반찬 더 달라는 학생', msg, '🍖');
      else alert(msg);
      return;
    }

    // Quest in progress and not calmed -> Start 1:1 Quiz Battle!
    const challengeMsg = '"고기반찬 더 줘요! 소시지 세 개 더 달란 말이에요! 정량 배식이 어디 있어요?!\n\n뭐라고요? 규칙을 지키라고요?\n그럼 저랑 [1:1 영어 퀴즈 대결]을 해서 날 이겨보시든가요!"';
    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '🍖 반찬 더 달라는 학생',
        challengeMsg,
        '🍖',
        () => {
          const studentMob = {
            id: 'battle_demanding_student',
            name: '반찬 더 달라는 학생',
            icon: '🍖',
            court: 'cafeteria',
            isStudent: true,
            questId: 'quest_cafeteria_order',
            hp: 100,
            maxHp: 100,
            atk: 14,
            def: 4,
            counterDmg: 20,
            goldReward: 25,
            expReward: 50
          };
          this.startFieldMonsterBattle(studentMob);
        },
        () => {},
        '⚔️ 1:1 식사 예절 퀴즈 대결 시작!',
        '물러서기'
      );
    } else {
      this.showAlertDialog(challengeMsg);
    }
  }

  handleNoisyStudentInteraction(npc) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const q2 = this.playerData && this.playerData.quests && this.playerData.quests['quest_cafeteria_manners'];

    if (!q2) {
      const msg = '"와하하! 숟가락으로 젓가락 치는 마술 보여줄까? 밥 먹으면서 떠드는 게 제일 신나!"\n\n(※ 급식실 질서 퀘스트 1단계를 완료한 뒤 급식지도 선생님에게 2단계를 의뢰받으세요.)';
      if (window.RPGDialog) window.RPGDialog.show('🗣️ 식탁에서 떠드는 학생', msg, '🗣️');
      else alert(msg);
      return;
    }

    if (q2.status === 'done' || q2.targetCalmed) {
      const msg = '"쉿! 밥 먹을 땐 음식물 안 튀게 조용히 꼭꼭 씹어 먹어야죠.\n식사 예절을 지키니까 밥이 훨씬 맛있어요!"';
      if (window.RPGDialog) window.RPGDialog.show('🗣️ 식탁에서 떠드는 학생', msg, '🗣️');
      else alert(msg);
      return;
    }

    // Quest in progress and not calmed -> Start 1:1 Quiz Battle!
    const challengeMsg = '"우하하! 야 너 이거 봤어? 밥 먹으면서 떠드는 게 왜 민폐라는 거야?!\n\n조용히 먹으라고요? 내가 왜 그래야 하는데요?\n억울하면 저랑 [1:1 영어 퀴즈 대결]로 승부해요!"';
    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '🗣️ 식탁에서 떠드는 학생',
        challengeMsg,
        '🗣️',
        () => {
          const studentMob = {
            id: 'battle_noisy_student',
            name: '식탁에서 떠드는 학생',
            icon: '🗣️',
            court: 'cafeteria',
            isStudent: true,
            questId: 'quest_cafeteria_manners',
            hp: 110,
            maxHp: 110,
            atk: 15,
            def: 5,
            counterDmg: 20,
            goldReward: 30,
            expReward: 60
          };
          this.startFieldMonsterBattle(studentMob);
        },
        () => {},
        '⚔️ 1:1 식사 예절 퀴즈 대결 시작!',
        '물러서기'
      );
    } else {
      this.showAlertDialog(challengeMsg);
    }
  }

  // 6. 보건 선생님 대화 & 퀴즈
  handleNurseInteraction(npc) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    // 장편 제3막 진행 중: 보건 선생님 합동 치유 비약 결정 인증 단계
    const q3 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_hope_broadcast'];
    if (q3 && q3.status === 'in_progress' && !q3.nurseCoopConfirmed) {
      q3.nurseCoopConfirmed = true;
      this.saveProgress();
      this.updateQuestTracker();
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }
      if (this.engine && typeof this.engine.addFloatingText === 'function') {
        this.engine.addFloatingText('💖 합동 치유 비약 결정 획득!', this.engine.player.x + 16, this.engine.player.y - 20, '#f472b6', 16);
      }
      const coopMsg = `"오오! Wee클래스 상담 선생님과 체육관 방송실 주파수를 모두 복구해 왔구나! 👏✨\n\n네가 보건실에서 찾아온 활력 비약과 상담실의 치유 에너지를 하나로 엮은 [💖 합동 치유 비약 결정]을 인증해 주마!\n\n이제 야외 체육관으로 내려가 [🎤 강연 무대] 단상에 올라 전교생에게 희망의 영어 스피치를 선포하고 오렴!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🩺 보건 선생님 (합동 치유 인증)', coopMsg, '💖');
      } else {
        alert(coopMsg);
      }
      this.showToast('💖 보건 선생님 합동 치유 인증 완료! 체육관 [강연 무대]로 이동하세요!', 'success');
      return;
    }

    this.openQuestDispatchModal('quest_health_emergency');
  }

  closeCareerClueModal() {
    const modal = document.getElementById('modal-career-clue');
    const audioBox = document.getElementById('career-clue-audio-box');
    if (window.ListeningTTS && typeof window.ListeningTTS.stop === 'function') {
      window.ListeningTTS.stop();
    }
    if (audioBox) {
      audioBox.classList.add('hidden');
      audioBox.innerHTML = '';
    }
    if (modal) modal.classList.add('hidden');
  }

  openAdventureQuizModal({ title, question, options, answerPrefix, answerExact, successFeedback, wrongFeedback, ttsText, ttsBadge, singleColumn, onSolved }) {
    const modal = document.getElementById('modal-career-clue');
    if (!modal) return;
    const titleEl = document.getElementById('career-clue-title');
    const descEl = document.getElementById('career-clue-desc');
    const audioBox = document.getElementById('career-clue-audio-box');
    const optsEl = document.getElementById('career-clue-options');
    const feedEl = document.getElementById('career-clue-feedback');
    const feedTextEl = document.getElementById('career-clue-feedback-text');
    const btnConfirm = document.getElementById('btn-confirm-career-clue');
    const btnCloseX = document.getElementById('btn-close-career-clue-x');

    if (window.ListeningTTS) window.ListeningTTS.stop();
    if (titleEl) titleEl.innerText = title || '🗺️ 모험 탐험 단서';
    if (descEl) descEl.innerHTML = String(question || '').replace(/\n/g, '<br>');
    if (feedEl) feedEl.classList.add('hidden');
    if (optsEl) {
      optsEl.style.gridTemplateColumns = singleColumn ? '1fr' : '1fr 1fr';
    }
    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => this.closeCareerClueModal());
    }
    if (btnConfirm && !btnConfirm._bound) {
      btnConfirm._bound = true;
      btnConfirm.addEventListener('click', () => this.closeCareerClueModal());
    }

    if (audioBox) {
      if (ttsText) {
        audioBox.classList.remove('hidden');
        audioBox.innerHTML = `
          <div class="listening-bar-top">
            <span class="listening-badge">${ttsBadge || '🎧 목격자 음성 메모'}</span>
          </div>
          <div class="listening-btn-row">
            <button type="button" class="btn-listen-play">🔊 영어 단서 듣기</button>
            <button type="button" class="btn-listen-slow">🐢 느리게 (0.85x)</button>
            <span class="listening-status">재생 버튼을 눌러 들어보세요</span>
          </div>
        `;
        const statusEl = audioBox.querySelector('.listening-status');
        const setStatus = (msg) => {
          if (statusEl) statusEl.innerText = msg;
        };
        const btnPlay = audioBox.querySelector('.btn-listen-play');
        const btnSlow = audioBox.querySelector('.btn-listen-slow');
        if (btnPlay) btnPlay.addEventListener('click', () => window.ListeningTTS && window.ListeningTTS.speak(ttsText, 0.95, setStatus));
        if (btnSlow) btnSlow.addEventListener('click', () => window.ListeningTTS && window.ListeningTTS.speak(ttsText, 0.85, setStatus));
        setTimeout(() => {
          if (!modal.classList.contains('hidden') && !audioBox.classList.contains('hidden') && window.ListeningTTS) {
            window.ListeningTTS.speak(ttsText, 0.95, setStatus);
          }
        }, 180);
      } else {
        audioBox.classList.add('hidden');
        audioBox.innerHTML = '';
      }
    }

    let solvedOnce = false;
    if (optsEl) {
      optsEl.innerHTML = '';
      (options || []).forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'btn-primary';
        btn.style.cssText = `width: 100%; font-size: 13px; font-weight: 800; padding: 10px 10px; background: #0284c7; border-color: #0369a1; text-align: ${singleColumn ? 'left' : 'center'};`;
        btn.innerText = opt;
        btn.addEventListener('click', () => {
          if (solvedOnce) return;
          const isCorrect = answerExact !== undefined
            ? (String(opt).trim() === String(answerExact).trim())
            : String(opt).startsWith(String(answerPrefix || ''));
          if (isCorrect) {
            solvedOnce = true;
            if (window.ListeningTTS) window.ListeningTTS.stop();
            if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
              window.AudioManager.playCorrect();
            }
            btn.style.background = '#16a34a';
            btn.style.borderColor = '#15803d';
            if (feedEl && feedTextEl) {
              feedEl.classList.remove('hidden');
              feedEl.style.borderColor = '#22c55e';
              feedEl.style.background = '#f0fdf4';
              feedTextEl.innerHTML = String(successFeedback || '🎉 정답입니다!').replace(/\n/g, '<br>');
            }
            if (typeof onSolved === 'function') onSolved();
          } else {
            if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
              window.AudioManager.playWrong();
            }
            if (feedEl && feedTextEl) {
              feedEl.classList.remove('hidden');
              feedEl.style.borderColor = '#ef4444';
              feedEl.style.background = '#fef2f2';
              feedTextEl.innerHTML = String(wrongFeedback || '💔 아쉽네요! 힌트를 다시 읽고 정답을 골라보세요! (패널티 없음 😊)').replace(/\n/g, '<br>');
            }
          }
        });
        optsEl.appendChild(btn);
      });
    }
    modal.classList.remove('hidden');
  }

  // =========================================================================
  // 🔍 미스터리 사건 A: 「사라진 오늘의 특식 메뉴표」 (Lv.10+)
  // =========================================================================
  isMysteryMenuClueActive(clueNum) {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_menu'];
    if (!q || q.status !== 'in_progress') return false;
    return !q['clue' + clueNum + 'Found'];
  }

  handleMysteryMenuClue1() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_menu'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '🔎 [단서 1] 배식대 아래 찢어진 특식 메뉴표',
      question: '배식대 아래에서 찢어진 오늘의 특식 메뉴표 조각을 발견했습니다!\n\n"Today\'s Special Lunch: Crispy Pork Cutlet! It is very [ delicious ]!"\n\n메뉴표 조각에 적힌 영어 단어 delicious 의 뜻은 무엇일까요?',
      options: ['1. 맛있는', '2. 시끄러운', '3. 차가운', '4. 어려운'],
      answerPrefix: '1.',
      successFeedback: '🔎 📜 [단서 1 확보!] "delicious = 맛있는"\n바삭한 돈까스 냄새가 급식실 창문 밖 운동장 매점 방향까지 이어져 있네요!\n다음 단서를 찾으러 🌳 [운동장 매점 앞]으로 가 봅시다!',
      onSolved: () => {
        if (q.clue1Found) return;
        q.clue1Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('🔎 [단서 1 확보] 다음 단서: 운동장 매점 앞(🎧)을 조사해 보세요!', 'success');
      }
    });
  }

  handleMysteryMenuClue2() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_menu'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '🎧 [단서 2] 매점 앞 목격자의 영어 음성 증언',
      question: '매점 앞에서 급식실 쪽을 보고 있던 학생이 녹음해 둔 음성 메모입니다!\n아래 재생 버튼을 눌러 영어 문장을 듣고, 어떤 내용인지 골라보세요.',
      ttsText: 'A small brown dog ran to the building.',
      ttsBadge: '🎧 단서 2 · 쉬운 영어 듣기',
      singleColumn: true,
      options: [
        '1. 작은 갈색 강아지가 건물 쪽으로 뛰어갔다.',
        '2. 큰 검은 고양이가 축구장으로 뛰어갔다.',
        '3. 키 큰 학생이 정문 밖으로 걸어갔다.',
        '4. 작은 노란 새가 하늘로 날아갔다.'
      ],
      answerPrefix: '1.',
      wrongFeedback: '🎧 "small brown dog" (작은 갈색 강아지)와 "building" (건물) 부분을 다시 한 번 들어보세요! (패널티 없음 😊)',
      successFeedback: '🎧 ✨ [단서 2 확보!] "A small brown dog ran to the building."\n작은 갈색 강아지가 본관 건물 쪽으로 달려갔대요!\n본관 🏫 [7층 복도 중앙]에 단서가 떨어져 있을지도 몰라요!',
      onSolved: () => {
        if (q.clue2Found) return;
        q.clue2Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('🎧 [단서 2 확보] 본관 7층 복도를 조사해 보세요!', 'success');
      }
    });
  }

  handleMysteryMenuClue3() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_menu'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '📜 [단서 3] 7층 복도의 메뉴표 귀퉁이 & 영어 메모',
      question: '7층 복도 바닥에서 살짝 씹힌 메뉴표 귀퉁이와 영어 메모를 발견했습니다!\n\n"The puppy is sleeping on the seventh floor."\n\n이 영어 문장의 뜻으로 알맞은 것은 무엇일까요?',
      singleColumn: true,
      options: [
        '1. 강아지가 7층에서 자고 있다.',
        '2. 강아지가 1층에서 밥을 먹고 있다.',
        '3. 고양이가 7층에서 책을 읽고 있다.',
        '4. 학생이 7층에서 공부를 하고 있다.'
      ],
      answerPrefix: '1.',
      wrongFeedback: '📜 "puppy" (강아지), "sleeping" (자고 있는), "seventh floor" (7층)을 연결해 보세요! (패널티 없음 😊)',
      successFeedback: '📜 🎯 [단서 3 확보!] 3가지 결정적 단서를 모두 모았습니다!\n이제 🍱 [학생 급식실] 급식지도 선생님께 돌아가 범인을 지목하세요!',
      onSolved: () => {
        if (q.clue3Found) return;
        q.clue3Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('📜 [단서 3 확보] 모든 단서 수집 완료! 급식실 선생님께 범인을 지목하세요!', 'success');
      }
    });
  }

  openMysteryMenuDeductionModal(q3) {
    if (!q3 || q3.status === 'done') return;
    this.openAdventureQuizModal({
      title: '🕵️ 최종 추리: 오늘의 특식 메뉴표 범인은?',
      question: '지금까지 모은 3가지 단서를 종합해 봅시다!\n• 단서 1: 맛있는(delicious) 수제 돈까스 특식 메뉴표 🍱\n• 단서 2: 작은 갈색 강아지가 본관 건물로 뛰어감 🎧\n• 단서 3: 강아지가 7층에서 낮잠을 자고 있음 📜\n\n특식 메뉴표를 물고 사라진 범인은 누구일까요?',
      singleColumn: true,
      options: [
        '1. 🍚 배식대 앞 욕심쟁이 학생',
        '2. 🏀 농구장 덩크 고블린',
        '3. 🐶 7층 마스코트 숭실이',
        '4. 🧹 방과 후 청소 당번 학생'
      ],
      answerPrefix: '3.',
      wrongFeedback: '🤔 음, 단서 2(작은 갈색 강아지)와 단서 3(7층에서 자고 있는 강아지)을 다시 떠올려 보세요! (패널티 없음 😊)',
      successFeedback: '🎉 정답입니다! 범인은 바로 🐶 7층 마스코트 숭실이였어요!\n\n특식 돈까스 냄새에 홀린 숭실이가 메뉴표를 물고 7층 복도에서 행복한 낮잠을 자고 있었답니다! 🐶💤\n\n🎁 [보상 지급 완료]\n• 🌟 250 EXP & 🪙 180 G\n• 🍱 정제된 영양의 정수 x2\n• ✨ 특수 강화 스텐 조각 x1',
      onSolved: () => {
        if (q3.status === 'done') return;
        q3.status = 'done';
        this.addExp(250);
        this.addGold(180);
        this.addItem('item_nutrition_essence', '정제된 영양의 정수', 2, '🍱', {
          type: 'material',
          effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료'
        });
        this.addItem('item_stainless_shard', '특수 강화 스텐 조각', 1, '✨', {
          type: 'material',
          effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료'
        });
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.updateQuestTracker();
        this.saveProgress();
        this.showToast('🕵️ [사건 해결!] 특식 메뉴표 사건 완료! 보상을 획득했습니다!', 'success');
      }
    });
  }

  // =========================================================================
  // 💌 미스터리 사건 B: 「도서관 자정의 암호 편지」 (Lv.8+)
  // =========================================================================
  isMysteryLetterClueActive(clueNum) {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_letter'];
    if (!q || q.status !== 'in_progress') return false;
    return !q['clue' + clueNum + 'Found'];
  }

  handleLibrarianInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    if (!this.playerData.quests) this.playerData.quests = {};
    const qLib = this.playerData.quests['quest_library_missing_books'];
    if (!qLib || qLib.status !== 'done') {
      this.openQuestDispatchModal('quest_library_missing_books');
      return;
    }

    const qB = this.playerData.quests['quest_mystery_letter'];
    if (!qB) {
      const playerLv = Number(this.playerData.level) || 1;
      const isTeacher = !!this.playerData.isTeacher;
      if (!isTeacher && playerLv < 8) {
        const lockMsg = `어머, 지난밤 자정에 누군가 도서관 반납함 위에 영문 암호 편지를 두고 사라졌어요! 💌\n\n(※ Lv.8 이상부터 자정의 암호 편지 의뢰를 받을 수 있단다. 현재 Lv.${playerLv})`;
        if (window.RPGDialog) window.RPGDialog.show('💌 2층 도서관 사서 선생님', lockMsg, '👩‍🏫');
        else alert(lockMsg);
        return;
      }

      const offerMsg = "어머, 학생! 지난밤 자정에 누군가 도서관 반납함 위에 영문 암호 편지를 남기고 갔어요! 💌\n\n보낸 사람 이름이 지워져 있는데, 후배들을 위한 비밀 선물을 숨겨두었다고 적혀 있네요!\n학교 곳곳의 단서 3가지를 모아서 이 따뜻한 편지의 주인공을 찾아볼까요?\n\n1. 📜 2층 도서관 [역사·사회 서가]에서 암호 편지 첫 조각 해독 (단서 1)\n2. 🎧 [숭실역사관] 전시실에 남은 목격자 음성 기록 듣기 (단서 2)\n3. ✉️ 운동장 [타임캡슐 앞]에서 편지 마지막 조각 조사 (단서 3)\n\n🎁 [해결 보상]: 🌟 220 EXP + 🪙 150 G + 🏛️ 역사의 정수 x2 + 💎 사명석 x1";
      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          '💌 도서관 자정의 암호 편지',
          offerMsg,
          '💌',
          () => {
            this.playerData.quests['quest_mystery_letter'] = {
              status: 'in_progress',
              clue1Found: false,
              clue2Found: false,
              clue3Found: false
            };
            this.showToast('💌 [사건 수사 시작] 도서관 역사·사회 서가(단서 1)부터 확인해 보세요!', 'info');
            this.saveProgress();
            this.updateQuestTracker();
          },
          () => {},
          '제가 편지의 주인공을 찾아볼게요! (수락)',
          '나중에 하기'
        );
      } else {
        this.showAlertDialog(offerMsg);
      }
      return;
    }

    if (qB.status === 'in_progress' && (!qB.clue1Found || !qB.clue2Found || !qB.clue3Found)) {
      const c1 = qB.clue1Found ? '✅' : '⬜';
      const c2 = qB.clue2Found ? '✅' : '⬜';
      const c3 = qB.clue3Found ? '✅' : '⬜';
      const progMsg = `아직 자정의 암호 편지 단서가 다 모이지 않았어요! 💌\n\n${c1} [단서 1] 2층 도서관 [📜 역사·사회 서가] 암호 편지 해독\n${c2} [단서 2] [🎧 숭실역사관] 전시실 음성 기록 듣기\n${c3} [단서 3] 운동장 [✉️ 타임캡슐 앞] 편지 조각 확인\n\n3가지 단서를 모두 모은 뒤 돌아오시면 편지의 주인공을 지목할 수 있어요!`;
      if (window.RPGDialog) window.RPGDialog.show('💌 암호 편지 단서 현황', progMsg, '👩‍🏫');
      else alert(progMsg);
      return;
    }

    if (qB.status === 'in_progress' && qB.clue1Found && qB.clue2Found && qB.clue3Found) {
      this.openMysteryLetterDeductionModal(qB);
      return;
    }

    const doneMsg = '"졸업생 선배가 남긴 따뜻한 응원 편지는 도서관 명예의 서가에 소중히 간직해 두었답니다! 💌✨\n오늘도 도서관에서 지혜와 용기를 얻어가렴!"';
    if (window.RPGDialog) window.RPGDialog.show('📚 2층 도서관 사서 선생님', doneMsg, '👩‍🏫');
    else alert(doneMsg);
  }

  handleMysteryLetterClue1() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_letter'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '💌 [단서 1] 역사·사회 서가에 꽂힌 암호 편지 조각',
      question: '오래된 숭실 역사책 사이에서 자정에 남겨진 영문 편지 첫 조각을 발견했습니다!\n\n"I hid a [ secret ] gift for you!"\n\n편지에 적힌 영어 단어 secret 의 뜻은 무엇일까요?',
      options: ['1. 비밀의', '2. 무거운', '3. 빠른', '4. 시끄러운'],
      answerPrefix: '1.',
      successFeedback: '💌 📜 [단서 1 확보!] "secret = 비밀의"\n후배들을 위한 비밀 선물을 숭실의 역사가 담긴 장소에 남겼나 봐요!\n다음 단서를 찾으러 🏛️ [숭실역사관 전시실]로 가 봅시다!',
      onSolved: () => {
        if (q.clue1Found) return;
        q.clue1Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('💌 [단서 1 확보] 다음 단서: 숭실역사관 전시실(🎧)을 조사해 보세요!', 'success');
      }
    });
  }

  handleMysteryLetterClue2() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_letter'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '🎧 [단서 2] 숭실역사관 전시실의 음성 기록',
      question: '숭실역사관 전시실에 남아 있는 짧은 영어 음성 기록입니다!\n아래 재생 버튼을 눌러 문장을 듣고, 어떤 내용인지 골라보세요.',
      ttsText: 'He wore a black hat and smiled.',
      ttsBadge: '🎧 단서 2 · 쉬운 영어 듣기',
      singleColumn: true,
      options: [
        '1. 그는 검은 모자를 쓰고 웃었다.',
        '2. 그녀는 빨간 신발을 신고 달렸다.',
        '3. 강아지가 공을 물고 짖었다.',
        '4. 선생님이 칠판에 글씨를 썼다.'
      ],
      answerPrefix: '1.',
      wrongFeedback: '🎧 "black hat" (검은 모자)과 "smiled" (웃었다) 부분을 다시 들어보세요! (패널티 없음 😊)',
      successFeedback: '🎧 ✨ [단서 2 확보!] "He wore a black hat and smiled."\n검은 학사모를 쓰고 다정하게 웃던 누군가가 다녀갔군요!\n이제 🏟️ [운동장 스탠드 타임캡슐 앞]에서 마지막 편지 조각을 찾아봅시다!',
      onSolved: () => {
        if (q.clue2Found) return;
        q.clue2Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('🎧 [단서 2 확보] 운동장 타임캡슐 앞을 조사해 보세요!', 'success');
      }
    });
  }

  handleMysteryLetterClue3() {
    const q = this.playerData && this.playerData.quests && this.playerData.quests['quest_mystery_letter'];
    if (!q || q.status !== 'in_progress') return;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.openAdventureQuizModal({
      title: '✉️ [단서 3] 운동장 타임캡슐 앞 편지 마지막 조각',
      question: '운동장 스탠드 타임캡슐 앞에서 바람에 날린 편지 마지막 조각을 발견했습니다!\n\n"I was a student here long ago. Good luck!"\n\n이 영어 문장의 뜻으로 알맞은 것은 무엇일까요?',
      singleColumn: true,
      options: [
        '1. 나는 오래전에 이곳의 학생이었어. 행운을 빌어!',
        '2. 나는 내일 처음 이 학교에 입학할 거야!',
        '3. 나는 급식실에서 점심을 먹고 있어!',
        '4. 나는 체육관에서 농구를 하고 있어!'
      ],
      answerPrefix: '1.',
      wrongFeedback: '✉️ "was a student here long ago" (오래전에 이곳의 학생이었다)와 "Good luck!" (행운을 빌어!)을 연결해 보세요! (패널티 없음 😊)',
      successFeedback: '✉️ 🎯 [단서 3 확보!] 3가지 단서를 모두 모았습니다!\n이제 📚 [2층 도서관] 사서 선생님께 돌아가 편지의 주인공을 지목하세요!',
      onSolved: () => {
        if (q.clue3Found) return;
        q.clue3Found = true;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast('✉️ [단서 3 확보] 모든 단서 수집 완료! 2층 도서관 사서 선생님께 보고하세요!', 'success');
      }
    });
  }

  openMysteryLetterDeductionModal(qB) {
    if (!qB || qB.status === 'done') return;
    this.openAdventureQuizModal({
      title: '💌 최종 추리: 자정의 암호 편지를 남긴 주인공은?',
      question: '지금까지 모은 3가지 단서를 종합해 봅시다!\n• 단서 1: 후배들을 위한 비밀(secret) 선물 편지 💌\n• 단서 2: 검은 모자(학사모)를 쓰고 웃던 사람 🎧\n• 단서 3: 오래전 숭실의 학생이었고 행운을 빌어줌 ✉️\n\n자정에 도서관에 따뜻한 암호 편지를 남긴 주인공은 누구일까요?',
      singleColumn: true,
      options: [
        '1. 👨‍🏫 6층 교무실 조슈아 선생님',
        '2. 🎓 7층 복도 졸업생 선배',
        '3. 🧪 1학년 5반 연금술사 졍경슉 선생님',
        '4. 🐶 7층 마스코트 숭실이'
      ],
      answerPrefix: '2.',
      wrongFeedback: '🤔 단서 2(검은 학사모)와 단서 3(오래전 숭실의 학생)을 다시 떠올려 보세요! (패널티 없음 😊)',
      successFeedback: '🎉 정답입니다! 편지의 주인공은 바로 🎓 7층 복도 졸업생 선배였어요!\n\n공부와 모험에 힘쓰는 후배들을 응원하려고 자정에 몰래 도서관에 따뜻한 응원 편지와 선물을 남기고 갔답니다! 💖\n\n🎁 [보상 지급 완료]\n• 🌟 220 EXP & 🪙 150 G\n• 🏛️ 숭실 역사의 정수 x2\n• 💎 꺾이지 않는 사명석 x1',
      onSolved: () => {
        if (qB.status === 'done') return;
        if (typeof this.canUseAuthoritativeServerApi === 'function' && this.canUseAuthoritativeServerApi() && typeof QUEST_DEFINITIONS !== 'undefined' && QUEST_DEFINITIONS['quest_mystery_letter']) {
          this._completeQuestOnServer('quest_mystery_letter', QUEST_DEFINITIONS['quest_mystery_letter']);
          return;
        }
        qB.status = 'done';
        this.addExp(220);
        this.addGold(150);
        this.addItem('item_history_essence', '숭실 역사의 정수', 2, '🏛️', {
          type: 'material',
          effect: '숭실역사관 몬스터 전리품 · 4티어 숭실 유산 장비 제작 핵심 재료'
        });
        this.addItem('item_unyielding_stone', '꺾이지 않는 사명석', 1, '💎', {
          type: 'material',
          effect: '숭실역사관 몬스터 전리품 · 4티어 숭실 유산 장비 제작 필수 재료'
        });
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.updateQuestTracker();
        this.saveProgress();
        this.showToast('💌 [사건 해결!] 자정의 암호 편지 사건 완료! 유산 제작 재료를 획득했습니다!', 'success');
      }
    });
  }

  // =========================================================================
  // 🌦️ 실시간 캠퍼스 날씨 보상 헬퍼 & 🌧️ 소나기 빗물 웅덩이 보물
  // =========================================================================
  grantWeatherBonusPotion() {
    if (Math.random() < 0.65) {
      this.addItem('item_red_potion', '빨간 물약', 1, '🧪', {
        type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복'
      });
      return { id: 'item_red_potion', name: '빨간 물약', icon: '🧪' };
    }
    this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', {
      type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복'
    });
    return { id: 'item_orange_potion', name: '주홍 물약', icon: '🧪' };
  }

  handleWeatherPuddleInteraction(puddle) {
    if (!puddle || !window.CampusWeather) return;
    if (window.CampusWeather.getRemainingPuddleCount() <= 0) {
      this.showToast('💧 이번 소나기에서는 이미 최대 2회 보물을 찾았습니다!', 'info');
      return;
    }
    const pool = window.CampusWeather.PUDDLE_QUIZ_POOL || [];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const rollIdx = Math.floor(Math.random() * 5);
    let rewardLine = '';
    const applyPuddleReward = () => {
      if (rollIdx === 0) {
        const g = 45 + Math.floor(Math.random() * 31);
        this.addGold(g);
        rewardLine = `🪙 골드 +${g} G`;
      } else if (rollIdx === 1) {
        this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
        rewardLine = '🧪 주홍 물약 x1';
      } else if (rollIdx === 2) {
        this.addItem('item_forsythia', '노란 개나리 꽃잎', 2, '🌼', { type: 'material', effect: '개나리 반지 및 주홍 물약 재료' });
        rewardLine = '🌼 노란 개나리 꽃잎 x2';
      } else if (rollIdx === 3) {
        this.addItem('item_herb', '향긋한 허브', 3, '🌿', { type: 'material', effect: '물약 제작 재료' });
        rewardLine = '🌿 향긋한 허브 x3';
      } else {
        this.addItem('item_wood', '단단한 목재', 4, '🪵', { type: 'material', effect: '기본 장비 제작 재료' });
        rewardLine = '🪵 단단한 목재 x4';
      }
      this.addExp(20);
      rewardLine += ' + 🌟 20 EXP';
      window.CampusWeather.markPuddleClaimed(puddle.id);
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }
      this.saveProgress();
      this.showToast(`💧 [빗물 웅덩이 보물 획득!] ${rewardLine}`, 'success');
    };

    const openedWeather = window.CampusWeather.getCurrent();
    const openedCycleId = openedWeather && openedWeather.cycleId;
    const puddleTitle = `💧 반짝이는 빗물 웅덩이 (${puddle.label || '운동장'})`;
    let granted = false;
    this.openAdventureQuizModal({
      title: puddleTitle,
      question: pick.q,
      options: pick.opts,
      answerPrefix: pick.ans,
      singleColumn: false,
      successFeedback: '💧 ✨ 정답입니다! 반짝이는 빗물 웅덩이 속 보물을 발견했습니다!\n(남은 소나기 보물은 상단 날씨 아이콘에서 확인할 수 있습니다)',
      onSolved: () => {
        if (granted) return;
        const curWeather = window.CampusWeather ? window.CampusWeather.getCurrent() : null;
        if (!curWeather || curWeather.id !== 'rain' || curWeather.cycleId !== openedCycleId) {
          this.showToast('🌦️ 소나기가 그치거나 날씨가 바뀌어 웅덩이가 사라졌습니다.', 'info');
          return;
        }
        granted = true;
        applyPuddleReward();
        const feedTextEl = document.getElementById('career-clue-feedback-text');
        if (feedTextEl) {
          feedTextEl.innerHTML = `💧 ✨ <b>정답입니다!</b> 웅덩이 속 보물을 건졌습니다!<br><span style="color:#0369a1; font-weight:900;">🎁 획득: ${rewardLine}</span>`;
        }
      }
    });
  }

  // 7. Wee클래스 토닥토닥 힐링 쿠션 & 빈백 라운지
  handleWeeCushionInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const maxHp = this.playerData.maxHp || 100;
    this.playerData.hp = Math.min(maxHp, this.playerData.hp + 20);
    this.saveProgress();
    this.updateHpBar();

    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      this.engine.addFloatingText('💖 마음의 평온 (+20 HP) ✨', this.engine.player.x, this.engine.player.y - 25, '#f472b6');
    }

    const msg = "🧸 [토닥토닥 힐링 쿠션 & 빈백 라운지]\n\n폭신하고 큼직한 빈백 쿠션에 온몸을 깊숙이 파묻고 곰인형을 안은 채 눈을 감습니다.\n(3초간 깊게 심호흡... 들이마시고... 내쉬고...)\n\n가슴속을 짓누르던 스트레스와 긴장감이 봄눈 녹듯 사르르 풀려납니다... ☁️💖\n\n[효과]: 마음의 평온 상태 달성! (체력 +20 회복!)";
    if (window.RPGDialog) {
      window.RPGDialog.show('🧸 토닥토닥 힐링 라운지', msg, '🧸');
    } else {
      alert(msg);
    }
  }

  // 8. 따뜻한 캐모마일 허브차 테이블
  handleWeeTeaTableInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const maxHp = this.playerData.maxHp || 100;
    this.playerData.hp = Math.min(maxHp, this.playerData.hp + 15);

    const q3 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_hope_broadcast'];
    let extraNote = '';
    if (q3 && q3.status === 'in_progress' && !q3.teaCeremonyDone) {
      q3.teaCeremonyDone = true;
      if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') window.AudioManager.playFanfare();
      this.showToast('🫖 캐모마일 허브차 마음 마무리 다과 완료!', 'success');
      extraNote = '\n\n✨ [마음 다과 의식 완료!]\n따뜻한 캐모마일 차와 함께 모험의 여운이 마음 깊이 스며들었습니다. 이제 상담 선생님께 보고하세요!';
    }

    this.saveProgress();
    this.updateHpBar();

    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      this.engine.addFloatingText('🫖 따뜻한 차 한 모금 (+15 HP) 🍵', this.engine.player.x, this.engine.player.y - 25, '#f59e0b');
    }

    const msg = `🫖 [따뜻한 캐모마일 허브차]\n\n상담 선생님께서 은은한 사과 향이 감도는 따뜻한 캐모마일 차를 찻잔에 따라주셨습니다.\n\n조심스레 한 모금 마시자 향긋한 온기가 온몸 구석구석 퍼져나갑니다. 🍵\n\n"몸도 마음도 따뜻해졌으니, 남은 하루도 힘차게 보낼 수 있을 것 같습니다!"\n(체력 +15 회복)${extraNote}`;
    if (window.RPGDialog) {
      window.RPGDialog.show('🫖 따뜻한 허브차 테이블', msg, '🫖');
    } else {
      alert(msg);
    }
  }

  // 9. 익명 고민 & 따뜻한 응원 우체통
  handleWeeMailboxInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const q2 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_heart_signal'];
    if (q2 && q2.status === 'in_progress' && !q2.mailboxChecked) {
      q2.mailboxChecked = true;
      this.saveProgress();
      if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
      if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') window.AudioManager.playCollect();
      this.showToast('📬 우체통에서 찢어진 비밀 편지 단서 발견!', 'success');
      const clueMsg = `📬 [우체통 비밀 편지 발견]\n\n우체통 맨 아래에서 찢어진 편지 조각 하나를 조심스레 꺼냈습니다.\n\n📜 "힘들 때마다 혼자 울다가... 체육관 아래쪽 [📦 창고] 구석에 내 잃어버린 연습공과 꿈을 숨겨두었어. 위쪽 [🎛️ 체육관 방송실] 소리마저 꺼져버린 지금, 누군가 희망의 소리를 다시 켜줄 수 있을까?"\n\n✨ 단서 획득! 야외 [체육관] 실내로 들어가 [📦 창고]와 [🎛️ 체육관 방송실]을 조사하세요!`;
      if (window.RPGDialog) {
        window.RPGDialog.show('📬 비밀 편지 단서 발견!', clueMsg, '📜');
      } else {
        alert(clueMsg);
      }
      return;
    }

    const notes = [
      "💌 \"시험 점수가 조금 아쉽더라도 너무 자책하지 마. 네가 흘린 땀방울과 노력은 절대 사라지지 않고 더 큰 너를 만드는 밑거름이 될 거야!\" - 3학년 선배가",
      "💌 \"친구와 다퉈서 마음이 무거웠는데, 먼저 솔직하게 '미안해'라고 말했더니 더 단단한 우정이 되었어. 용기를 내봐!\" - 2학년 친구가",
      "💌 \"내가 어떤 사람이 될지 아직 몰라도 괜찮아. 지금 매일 성실하게 배우고 성장하는 너의 모습 그 자체로 이미 충분히 빛나고 있어. 🌟\" - 숭실 교직원 일동"
    ];
    const chosenNote = notes[Math.floor(Math.random() * notes.length)];
    const msg = `📬 [익명 고민 & 따뜻한 응원 우체통]\n\n우체통 안에서 숭실 친구들과 선배들이 남긴 따뜻한 손편지 하나를 꺼내 읽었습니다.\n\n${chosenNote}\n\n(마음 한구석이 뭉클해지며 새로운 용기가 솟아납니다!)`;
    if (window.RPGDialog) {
      window.RPGDialog.show('📬 마음 우체통', msg, '📬');
    } else {
      alert(msg);
    }
  }

  // 10. 오늘 나의 감정 날씨판
  async handleWeeEmotionBoardInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const dialog = window.RPGDialog;
    const msg = "오늘 당신의 마음 날씨는 어떤가요?\n현재 자신의 감정을 들여다보고 스스로를 다독여주세요.";
    const opts = [
      { value: '1', label: '1. ☀️ 맑음 (에너지 넘치고 활기참!)' },
      { value: '2', label: '2. ⛅ 구름 (차분하고 생각이 많음)' },
      { value: '3', label: '3. 🌧️ 비 (조금 지치고 위로가 필요함)' },
      { value: '4', label: '4. 🌈 무지개 (희망차고 가슴 설렘!)' }
    ];

    const promptAns = (dialog && typeof dialog.choice === 'function')
      ? await dialog.choice('🌈 감정 날씨판', msg, '🌈', opts)
      : prompt(`🌈 [오늘 나의 감정 날씨판]\n\n${msg}\n\n번호(1~4)를 입력하세요:`, '1');
    if (!promptAns) return;

    let response = "";
    if (promptAns.trim() === '1') {
      response = "☀️ [오늘의 마음 날씨: 맑음!]\n\n반짝이는 햇살처럼 긍정적인 에너지가 가득하군요! 오늘 만나는 친구들에게도 당신의 밝은 미소를 나누어주세요! 😊✨";
    } else if (promptAns.trim() === '2') {
      response = "⛅ [오늘의 마음 날씨: 구름]\n\n구름이 낀 날은 나 자신을 차분하게 돌아보기에 가장 좋은 날이랍니다. 조급해하지 말고 나만의 페이스대로 걸어가세요! 🌿";
    } else if (promptAns.trim() === '3') {
      response = "🌧️ [오늘의 마음 날씨: 비]\n\n비가 내리는 날이 있어야 메마른 땅에 꽃이 피어난답니다. 오늘 하루 고생 많았어요. 잠시 쉬어가도 괜찮아요, 토닥토닥... 💖";
    } else {
      response = "🌈 [오늘의 마음 날씨: 무지개]\n\n비 온 뒤에 뜨는 영롱한 무지개처럼 기분 좋은 설렘이 가득하네요! 당신의 소중한 꿈을 향해 멋지게 도약해보세요! 🚀";
    }

    if (dialog) {
      dialog.show('🌈 감정 날씨판', response, '🌈');
    } else {
      this.showAlertDialog(response);
    }
  }

  // 11. Wee클래스 전문상담 선생님
  handleWeeCounselorInteraction(npc) {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    const q1 = this.playerData && this.playerData.quests && this.playerData.quests['quest_health_emergency'];
    if (!q1 || q1.status !== 'done') {
      const msg = `"안녕 학생! Wee클래스에 잘 왔단다. 🕊️\n\n학교생활을 하다 보면 학업, 교우 관계, 진로 때문에 마음이 무겁고 지칠 때가 있지.\n\n언제든 기댈 곳이 필요하거나 따뜻한 대화가 고플 땐 주저 말고 찾아오렴. 폭신한 빈백에 기대어 쉬거나 따뜻한 허브차 한 잔 마시고 가렴! 💖\n\n💡 [연계 모험 안내]\n먼저 3층 복도 건너편 🏥 [보건실]의 보건 선생님과 [사라진 활력의 비약] 의뢰를 마친 뒤 다시 찾아오면 Wee클래스의 특별한 이야기가 이어집니다!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('🕊️ Wee클래스 전문상담 선생님', msg, '🕊️');
      } else {
        alert(msg);
      }
      return;
    }

    const q2 = this.playerData && this.playerData.quests && this.playerData.quests['quest_wee_heart_signal'];
    if (!q2 || q2.status !== 'done') {
      this.openQuestDispatchModal('quest_wee_heart_signal');
    } else {
      this.openQuestDispatchModal('quest_wee_hope_broadcast');
    }
  }

  handleWaterPurifier() {
    this.waterPurifierCooldown = this.waterPurifierCooldown || 0;
    const now = Date.now();
    if (now < this.waterPurifierCooldown) {
      const remainingSec = Math.ceil((this.waterPurifierCooldown - now) / 1000);
      this.showToast(`⏳ 복도 정수기 냉수 충전 중입니다... (${remainingSec}초 후 사용 가능)`, 'warning');
      return;
    }

    const hadAftereffect = this.isFallenAftereffectActive();
    if (this.playerData.hp >= this.playerData.maxHp && !hadAftereffect) {
      this.showToast('🚰 이미 체력이 100% 가득 차 있어 물을 마실 필요가 없습니다!', 'info');
      return;
    }

    const healAmount = Math.max(1, Math.floor(this.playerData.maxHp * 0.5));
    const prevHp = this.playerData.hp;
    this.playerData.hp = Math.min(this.playerData.maxHp, this.playerData.hp + healAmount);
    const actualHealed = this.playerData.hp - prevHp;
    this.waterPurifierCooldown = now + 90000; // 90초 (1분 30초 쿨타임)

    this.updateHpBar();
    this.saveProgress();
    if (hadAftereffect) {
      this.clearFallenAftereffect(true);
    }

    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 14 : undefined;
      this.engine.addFloatingText(`+${actualHealed} HP 💚`, px, py, '#4ade80', 18);
    }

    if (actualHealed > 0) {
      if (this.modalFieldBattle && !this.modalFieldBattle.classList.contains('hidden')) {
        this.triggerBattleJuice('field', 'player', `+${actualHealed} HP ✨`, { isHeal: true, shake: false });
      } else if (this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
        this.triggerBattleJuice('raid', 'player', `+${actualHealed} HP ✨`, { isHeal: true, shake: false });
      }
    }

    if (window.AudioManager) {
      window.AudioManager.playRevive();
    }

    this.showToast(`🚰 시원한 정수기 냉수를 마셨습니다! HP +${actualHealed} 회복 (${this.playerData.hp}/${this.playerData.maxHp}) [재사용 대기: 1분 30초]`, 'success');
  }

  // =========================================================================
  // 🌟 5층 진로 방탈출 시스템 & 6대 직업 패시브 아카데미
  // =========================================================================
  handleCareerClueInteraction(clueData) {
    if (!clueData) return;
    const clueIndex = clueData.clueIndex || 1;
    const clue = this.CAREER_ESCAPE_CLUES.find(c => c.index === clueIndex) || this.CAREER_ESCAPE_CLUES[0];
    const isAlreadyFound = !!(this.playerData.careerClues && this.playerData.careerClues[clueIndex - 1]);

    const modal = document.getElementById('modal-career-clue');
    if (!modal) return;

    const titleEl = document.getElementById('career-clue-title');
    const descEl = document.getElementById('career-clue-desc');
    const audioBox = document.getElementById('career-clue-audio-box');
    const optsEl = document.getElementById('career-clue-options');
    const feedEl = document.getElementById('career-clue-feedback');
    const feedTextEl = document.getElementById('career-clue-feedback-text');
    const btnConfirm = document.getElementById('btn-confirm-career-clue');
    const btnCloseX = document.getElementById('btn-close-career-clue-x');

    if (window.ListeningTTS) window.ListeningTTS.stop();
    if (audioBox) {
      audioBox.classList.add('hidden');
      audioBox.innerHTML = '';
    }
    if (optsEl) optsEl.style.gridTemplateColumns = '1fr 1fr';
    if (titleEl) titleEl.innerText = clue.title;
    if (descEl) descEl.innerHTML = clue.question.replace(/\n/g, '<br>');
    if (feedEl) feedEl.classList.add('hidden');

    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => this.closeCareerClueModal());
    }
    if (btnConfirm && !btnConfirm._bound) {
      btnConfirm._bound = true;
      btnConfirm.addEventListener('click', () => this.closeCareerClueModal());
    }

    if (optsEl) {
      optsEl.innerHTML = '';
      if (isAlreadyFound) {
        if (feedEl && feedTextEl) {
          feedEl.classList.remove('hidden');
          feedEl.style.borderColor = '#22c55e';
          feedEl.style.background = '#f0fdf4';
          feedTextEl.innerHTML = `✨ <b>[해독 완료]</b> 이미 이 단서를 완벽하게 풀었습니다!<br><span style="font-size:16px; color:#15803d; font-weight:900;">획득한 알파벳: [ ${clue.letter} ]</span>`;
        }
      } else {
        clue.options.forEach(opt => {
          const btn = document.createElement('button');
          btn.className = 'btn-primary';
          btn.style.cssText = 'width: 100%; font-size: 13px; font-weight: 800; padding: 10px 4px; background: #0284c7; border-color: #0369a1; text-align: center;';
          btn.innerText = opt;
          btn.addEventListener('click', () => {
            const isCorrect = (opt === clue.answer);
            if (isCorrect) {
              if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
                window.AudioManager.playCorrect();
              }
              if (!Array.isArray(this.playerData.careerClues)) {
                this.playerData.careerClues = [false, false, false, false, false, false, false, false];
              }
              this.playerData.careerClues[clueIndex - 1] = true;
              this.saveProgress();

              const solvedCount = this.playerData.careerClues.slice(0, 6).filter(Boolean).length;

              if (feedEl && feedTextEl) {
                feedEl.classList.remove('hidden');
                feedEl.style.borderColor = '#22c55e';
                feedEl.style.background = '#f0fdf4';
                feedTextEl.innerHTML = `🎉 <b>정답입니다!</b> 훌륭해요!<br><span style="font-size:15px; color:#15803d; font-weight:900;">${clue.clueReveal}</span><br><span style="font-size:12px; color:#64748b;">(현재 수집한 단서: ${solvedCount} / 6개)</span>`;
              }
              btn.style.background = '#16a34a';
              btn.style.borderColor = '#15803d';

              if (solvedCount >= 6) {
                setTimeout(() => {
                  if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
                    window.AudioManager.playFanfare();
                  }
                  this.showToast('🎉 6개 단서를 모두 모았습니다! 모은 단서로 탈출 도어락을 해제하세요!', 'success');
                }, 400);
              }
            } else {
              if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
                window.AudioManager.playWrong();
              }
              if (feedEl && feedTextEl) {
                feedEl.classList.remove('hidden');
                feedEl.style.borderColor = '#ef4444';
                feedEl.style.background = '#fef2f2';
                feedTextEl.innerHTML = `💔 아쉽네요! 다시 한번 힌트를 읽고 정답을 찾아보세요! 😊<br><span style="font-size:12px; color:#dc2626;">(패널티 0: 친절한 방탈출입니다)</span>`;
              }
            }
          });
          optsEl.appendChild(btn);
        });
      }
    }

    modal.classList.remove('hidden');
  }

  openCareerKeypadModal() {
    const modal = document.getElementById('modal-career-keypad');
    if (!modal) return;

    if (!Array.isArray(this.playerData.careerClues)) {
      this.playerData.careerClues = [false, false, false, false, false, false];
    }
    const clues = this.playerData.careerClues;
    const letters = ['D', 'R', 'E', 'A', 'M', 'S'];
    const solvedCount = clues.slice(0, 6).filter(Boolean).length;
    const allSolved = clues.slice(0, 6).every(Boolean);
    const hasEscaped = !!this.playerData.hasEscapedCareerRoom;

    for (let i = 1; i <= 6; i++) {
      const txtEl = document.getElementById('txt-clue-' + i);
      const slotEl = document.getElementById('slot-clue-' + i);
      const isFound = !!clues[i - 1];
      if (txtEl) {
        txtEl.innerText = isFound ? letters[i - 1] : '?';
        txtEl.style.color = isFound ? '#15803d' : '#94a3b8';
      }
      if (slotEl) {
        slotEl.style.borderColor = isFound ? '#22c55e' : '#64748b';
        slotEl.style.background = isFound ? '#f0fdf4' : '#f8fafc';
      }
    }

    const unlockBanner = document.getElementById('keypad-all-unlocked-banner');
    const manualBox = document.getElementById('keypad-manual-input-box');
    const hintText = document.getElementById('keypad-hint-text');
    const inputPwd = document.getElementById('input-career-password');
    const btnSubmit = document.getElementById('btn-submit-career-password');

    if (hasEscaped) {
      if (unlockBanner) {
        unlockBanner.classList.remove('hidden');
        unlockBanner.innerHTML = `
          <p style="font-size: 14px; font-weight: 900; color: #15803d; margin: 0 0 6px;">
            🎉 탈출 도어락이 열려 있습니다!
          </p>
          <p style="font-size: 12px; color: #475569; margin: 0 0 10px;">
            6대 직업 중 원하는 직업을 선택하여 고유 패시브 스킬을 습득/변경하세요!
          </p>
          <button id="btn-open-job-select" class="btn-primary" style="width: 100%; font-size: 14px; font-weight: 900; padding: 10px 0; background: linear-gradient(135deg, #16a34a, #15803d); border-color: #14532d;">
            🔓 6대 직업 전직하기 ➔
          </button>
        `;
        const btnOpenJob = document.getElementById('btn-open-job-select');
        if (btnOpenJob) {
          btnOpenJob.addEventListener('click', () => {
            modal.classList.add('hidden');
            this.openCareerJobSelectModal();
          });
        }
      }
      if (manualBox) manualBox.classList.add('hidden');
    } else {
      if (unlockBanner) unlockBanner.classList.add('hidden');
      if (manualBox) manualBox.classList.remove('hidden');

      if (allSolved) {
        if (hintText) {
          hintText.innerHTML = '🎉 <b>6개의 직업 단서를 모두 발견했습니다!</b><br>단서들의 첫 글자를 조합한 6자리 최종 탈출 암호를 입력하세요:';
          hintText.style.color = '#15803d';
        }
        if (inputPwd) {
          inputPwd.disabled = false;
          inputPwd.placeholder = '6자리 영단어 입력 (대소문자 무관)';
          setTimeout(() => inputPwd.focus(), 100);
        }
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.style.opacity = '1.0';
          btnSubmit.innerText = '탈출 암호 입력 ➔';
        }
      } else {
        if (hintText) {
          hintText.innerHTML = `🔒 <b>아직 6개 단서를 모두 모으지 못했습니다! (현재 발견: ${solvedCount} / 6개)</b><br>진로실 안 6개의 직업 가구를 모두 조사해야 암호를 입력할 수 있습니다!`;
          hintText.style.color = '#b91c1c';
        }
        if (inputPwd) {
          inputPwd.disabled = true;
          inputPwd.value = '';
          inputPwd.placeholder = `단서 ${6 - solvedCount}개 더 수집 필요`;
        }
        if (btnSubmit) {
          btnSubmit.disabled = true;
          btnSubmit.style.opacity = '0.5';
          btnSubmit.innerText = `단서 수집 중 (${solvedCount}/6)`;
        }
      }
    }

    if (!this._careerKeypadInitialized) {
      this._careerKeypadInitialized = true;
      const btnCloseX = document.getElementById('btn-close-career-keypad-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));

      if (btnSubmit && inputPwd) {
        btnSubmit.addEventListener('click', () => {
          const curClues = this.playerData.careerClues || [];
          const curSolved = curClues.slice(0, 6).filter(Boolean).length;
          if (curSolved < 6) {
            this.showAlertDialog(`🔒 아직 6개의 직업 단서를 모두 찾지 못했습니다! (현재 발견: ${curSolved} / 6개)\n방 안의 가구들을 조사하여 부족한 단서를 먼저 모아오세요!`);
            return;
          }

          const val = (inputPwd.value || '').trim().toUpperCase();
          if (val === 'DREAMS') {
            modal.classList.add('hidden');
            this.playerData.hasEscapedCareerRoom = true;
            this.saveProgress(true);
            this.showToast('🔓 비밀번호 DREAMS 일치! 탈출 도어락이 열렸습니다!', 'success');
            if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
              window.AudioManager.playFanfare();
            }
            setTimeout(() => this.openCareerJobSelectModal(), 300);
          } else {
            this.showAlertDialog('🔒 비밀번호가 일치하지 않습니다!\n방 안에서 찾은 6가지 직업 단서(Doctor, Researcher, Engineer, Artist, Mentor, Scientist)의 첫 글자를 조합해보세요!');
          }
        });

        inputPwd.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            btnSubmit.click();
          }
        });
      }
    }

    modal.classList.remove('hidden');
  }

  openCareerJobSelectModal() {
    const modal = document.getElementById('modal-career-job-select');
    if (!modal) return;

    const grid = document.getElementById('grid-career-jobs');
    if (grid) {
      grid.innerHTML = '';
      this.JOB_PASSIVE_DEFINITIONS.forEach(job => {
        const isCurrentJob = (this.playerData.job === job.id || this.playerData.job === job.legacyId);
        const card = document.createElement('div');
        card.style.cssText = `
          background: ${isCurrentJob ? '#f0fdf4' : '#ffffff'};
          border: 2.5px solid ${isCurrentJob ? '#22c55e' : '#cbd5e1'};
          border-radius: 12px;
          padding: 12px 8px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: center;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        `;

        card.innerHTML = `
          <div>
            <div style="font-size: 34px; margin-bottom: 4px;">${job.icon}</div>
            <div style="font-size: 14px; font-weight: 900; color: #0f172a;">${job.name}</div>
            <div style="font-size: 11.5px; font-weight: 800; color: #4338ca; margin: 2px 0 6px;">${job.title}</div>
            <div style="font-size: 12px; font-weight: 800; color: #166534; background: #dcfce7; border-radius: 6px; padding: 4px; margin-bottom: 6px;">
              ⚡ ${job.skillName}
            </div>
            <div style="font-size: 11px; color: #475569; line-height: 1.4; margin-bottom: 8px;">
              ${job.effect}
            </div>
          </div>
          <button class="btn-primary btn-select-this-job" style="width: 100%; font-size: 12px; font-weight: 800; padding: 7px 0; background: ${isCurrentJob ? '#15803d' : '#4338ca'}; border-color: ${isCurrentJob ? '#14532d' : '#3730a3'};">
            ${isCurrentJob ? '✅ 현재 전직 중' : '전직하기 ➔'}
          </button>
        `;

        const btn = card.querySelector('.btn-select-this-job');
        if (btn) {
          btn.addEventListener('click', () => {
            if (isCurrentJob) {
              this.showToast(`이미 [${job.name}] 직업을 장착 중입니다!`, 'info');
              return;
            }
            if (window.RPGDialog) {
              window.RPGDialog.confirm(
                '🌟 진로 전직 선택',
                `[${job.icon} ${job.name}] 직업으로 전직하시겠습니까?\n\n고유 패시브 스킬: [${job.skillName}]\n효과: ${job.effect}`,
                job.icon,
                () => {
                  this.selectCareerJob(job.id);
                  modal.classList.add('hidden');
                },
                null,
                '전직하기',
                '취소'
              );
            } else {
              if (confirm(`[${job.name}] 직업으로 전직하시겠습니까?`)) {
                this.selectCareerJob(job.id);
                modal.classList.add('hidden');
              }
            }
          });
        }
        grid.appendChild(card);
      });
    }

    if (!this._careerJobModalInitialized) {
      this._careerJobModalInitialized = true;
      const btnCloseX = document.getElementById('btn-close-career-job-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
    }

    modal.classList.remove('hidden');
  }

  resetCareerEscapeProgress() {
    if (!this.playerData) return;
    if (this.playerData.hasEscapedCareerRoom) return; // 이미 방탈출 및 전직 완료한 학생은 진행도 보존
    this.playerData.careerClues = [false, false, false, false, false, false];
    this.saveProgress(true);
  }

  selectCareerJob(jobId) {
    const job = this.JOB_PASSIVE_DEFINITIONS.find(j => j.id === jobId);
    if (!job) return;

    this.playerData.job = job.id;
    this.playerData.hasEscapedCareerRoom = true;

    // 호칭 자동 등록 및 장착
    if (!Array.isArray(this.playerData.titles)) {
      this.playerData.titles = [];
    }
    if (!this.playerData.titles.includes(job.title)) {
      this.playerData.titles.push(job.title);
    }
    this.playerData.equippedTitle = job.title;

    this.recalcCombatStats();
    this.updatePlayerNameDisplay();
    this.saveProgress(true);

    if (this.networkManager && this.networkManager.sendTitleUpdate) {
      this.networkManager.sendTitleUpdate(job.title);
    }

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🌟 진로 선생님',
        `"축하한다! 5층 진로 방탈출을 완파하고 너만의 멋진 꿈인 [${job.icon} ${job.name}]에 당당히 전직했단다! 👏\n\n고유 패시브 스킬 [${job.skillName}]이 항상 너를 든든하게 보호해줄 거야!\n\n(언제든 진로실에 오면 다른 직업의 스킬을 경험해볼 수 있단다! 🌟)"`,
        job.icon
      );
    } else {
      this.showAlertDialog(`🎉 축하합니다! [${job.name}] 직업에 전직하고 패시브 스킬 [${job.skillName}]을 습득했습니다!`);
    }
  }

  // 🥁 1학년 4반 후니후니 선생님 & 학생 의자 상호작용 (20문항 도덕 비트 퀴즈)
  handleMoralClassroomInteraction() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절 상태에서는 상호작용할 수 없습니다!', 'error');
      return;
    }

    if (this.playerData.hasClearedClass704) {
      if (window.RPGDialog) {
        window.RPGDialog.show(
          '🥁 후니후니 선생님',
          `"오! [${this.playerData.name}] 학생이구나! 👏\n\n넌 이미 1학년 4반의 20문제 도덕 비트를 모두 마스터하고 [🥁 영혼의 드러머] 칭호를 획득했단다!\n\n더 이상 시험을 치를 필요는 없으니 교실 뒤 드럼 세트를 치며 신나게 락스피릿을 즐기렴! 🤘"`,
          '🥁'
        );
      } else {
        this.showAlertDialog(`🥁 [후니후니 선생님]\n\n"와우! 넌 이미 20문제를 모두 마스터했단다! 언제든 드럼 세트를 치러 놀러오렴!"`);
      }
      return;
    }

    const solvedIds = this.playerData.solvedMoralQuestionIds || [];
    const solvedCount = solvedIds.length;

    if (solvedCount >= 20) {
      this.openMoralRewardModal();
      return;
    }

    const msg = `"안녕! 1학년 4반 담임이자 드럼 치는 도덕쌤 후니후니 선생님이다! 🥁🎸\n\n우리 반에서는 영어 지혜 명언과 바른 인성을 다루는 [20문제 도덕 비트 퀴즈]를 수련한단다.\n\n정답을 맞힌 문제는 다시 나오지 않으며, 20문제를 모두 맞히면 특별한 호칭과 핵심 재료 보상을 선물로 준단다!\n\n현재 수련 진행도: [ ${solvedCount} / 20 문제 ]\n\n지금 도덕 비트 퀴즈에 도전해볼래?"`;

    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '🥁 후니후니 선생님',
        msg,
        '🥁',
        () => {
          if (this.quizManager) {
            this.quizManager.startMoralDrumQuiz();
          }
        },
        null,
        '도전하기 ➔',
        '다음에 하기'
      );
    } else {
      if (confirm('🥁 1학년 4반 후니후니 선생님의 도덕 비트 퀴즈(20문항)에 도전하시겠습니까?')) {
        if (this.quizManager) {
          this.quizManager.startMoralDrumQuiz();
        }
      }
    }
  }

  // 🎁 1학년 4반 20문항 완파 1회성 보상 수령 모달 (호칭 자동지급 + 재료 10개 선택)
  openMoralRewardModal() {
    const modal = document.getElementById('modal-moral-reward');
    if (!modal) return;

    if (this.playerData.hasClearedClass704) {
      this.showToast('이미 1학년 4반 도덕 수련 보상을 수령하셨습니다!', 'info');
      return;
    }

    modal.classList.remove('hidden');

    if (!this._moralRewardModalInitialized) {
      this._moralRewardModalInitialized = true;

      const btnCloseX = document.getElementById('btn-close-moral-reward-x');
      if (btnCloseX) {
        btnCloseX.addEventListener('click', () => {
          modal.classList.add('hidden');
        });
      }

      const claimReward = (itemKey, itemName, icon) => {
        if (this.playerData.hasClearedClass704) return;
        this.playerData.hasClearedClass704 = true;

        // 1. 재료 10개 지급
        this.addItem(itemKey, itemName, 10, icon, { type: 'material' });

        // 2. 호칭 지급 및 자동 장착
        const titleName = '🥁 영혼의 드러머';
        if (!Array.isArray(this.playerData.titles)) {
          this.playerData.titles = [];
        }
        if (!this.playerData.titles.includes(titleName)) {
          this.playerData.titles.push(titleName);
        }
        this.playerData.equippedTitle = titleName;
        this.updatePlayerNameDisplay();
        if (this.networkManager && this.networkManager.sendTitleUpdate) {
          this.networkManager.sendTitleUpdate(titleName);
        }

        // 3. 영구 저장
        const studentId = this.playerData.studentId;
        if (studentId && studentId !== '교사') {
          try {
            localStorage.setItem('soongsil_class704_cleared_' + studentId, 'true');
          } catch (e) {}
        }
        this.saveProgress(true);

        // 4. 모달 닫기
        modal.classList.add('hidden');

        // 5. 팡파레 & 축하 대사
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }

        if (window.RPGDialog) {
          window.RPGDialog.show(
            '🥁 후니후니 선생님',
            `"축하한다! 20문제를 완벽하게 마스터하고 [${titleName}] 호칭과 [${icon} ${itemName} 10개]를 획득했단다! 👏\n\n너의 멋진 도덕적 인성과 비트 감각이 앞으로의 숭실 모험을 더욱 빛나게 해줄 거야!\n\n이제 1학년 4반의 모든 수련을 마쳤으니 더 이상 시험을 치르러 오지 않아도 된단다. 드럼 치러 언제든 편하게 놀러오렴! 🥁"`,
            '🥁'
          );
        } else {
          this.showAlertDialog(`🥁 [후니후니 선생님]\n\n"축하한다! [${titleName}] 호칭과 [${icon} ${itemName} 10개]를 획득했단다!"`);
        }
      };

      const btnWood = document.getElementById('btn-claim-moral-wood');
      if (btnWood) btnWood.addEventListener('click', () => claimReward('item_wood', '단단한 목재', '🪵'));

      const btnHerb = document.getElementById('btn-claim-moral-herb');
      if (btnHerb) btnHerb.addEventListener('click', () => claimReward('item_herb', '향긋한 허브', '🌿'));

      const btnBasket = document.getElementById('btn-claim-moral-basket');
      if (btnBasket) btnBasket.addEventListener('click', () => claimReward('item_basketball_leather', '농구공 겉가죽', '🏀'));

      const btnFutsal = document.getElementById('btn-claim-moral-futsal');
      if (btnFutsal) btnFutsal.addEventListener('click', () => claimReward('item_futsal_leather', '탄력있는 풋살공 가죽', '⚽'));
    }
  }

  // 🥁 1학년 4반 도덕&락앤롤 드럼 세트 연주 (신디사이저 비트 사운드 + 멘탈 회복)
  handleDrumKitInteraction(target) {
    if (window.AudioManager && typeof window.AudioManager.playDrumBeat === 'function') {
      window.AudioManager.playDrumBeat();
    }

    const curHp = this.playerData.hp || 0;
    const maxHp = this.playerData.maxHp || 100;
    let healed = 0;
    if (curHp < maxHp) {
      healed = Math.min(maxHp - curHp, 15);
      this.playerData.hp += healed;
      this.updateHpBar();
      this.saveProgress();
    }

    const healMsg = healed > 0 ? ` (🎵 신나는 드럼 비트로 멘탈 회복! HP +${healed})` : '';
    this.showToast(`🥁 쿵-치-따-치! 1학년 4반 도덕쌤의 락스피릿이 온몸에 울려 퍼집니다!${healMsg}`, 'success');
  }

  // 🪞 복도 전신 거울 (최초 1회 골드 20, 경험치 20)
  handleMirrorInteraction() {
    const studentId = this.playerData.studentId || 'default';
    const mirrorKey = 'soongsil_mirror_' + studentId;
    const alreadyChecked = !!(this.playerData.hasCheckedMirror || (studentId && localStorage.getItem(mirrorKey) === 'true'));

    if (alreadyChecked) {
      if (window.AudioManager) window.AudioManager.playSelect();
      const mirrorPhrases = [
        `"✨ 흠... 오늘따라 교복 핏과 헤어스타일이 완벽한걸? 거울을 보며 찡긋 윙크를 지어봅니다."`,
        `"🌟 '공부도, 퀴즈 배틀도 1등! 숭실 최고의 모험가가 바로 나야!' 거울 속 나와 하이파이브를 나눕니다."`,
        `"😎 '티끌 하나 없는 완벽한 옷매무새!' 거울을 보고 나니 자신감이 200% 충전됩니다."`,
        `"🍀 '오늘 왠지 좋은 일만 가득 일어날 것 같아!' 거울에 비친 미소가 눈부시게 빛납니다."`,
        `"💪 '어떤 어려운 영어 문제나 보스 레이드도 두렵지 않아!' 거울 속 나에게 당당하게 파이팅을 외칩니다."`
      ];
      const randomMsg = mirrorPhrases[Math.floor(Math.random() * mirrorPhrases.length)];
      this.showAlertDialog(`🪞 [복도 전신 거울]\n\n${randomMsg}`);
      return;
    }

    // 최초 1회 보상: 20G, 20 EXP
    this.playerData.hasCheckedMirror = true;
    try {
      localStorage.setItem(mirrorKey, 'true');
    } catch (e) {}

    this.addGold(20);
    this.addExp(20);
    this.saveProgress();

    if (window.AudioManager) {
      window.AudioManager.playFanfare();
    }

    this.showAlertDialog(
      `🪞 [복도 전신 거울 - 용모 단정 체크!]\n\n` +
      `"거울 속에 비친 단정하고 늠름한 숭실중 1학년 학생의 모습!\n` +
      `카라를 바로잡고 옷매무새를 가다듬으니 자신감이 샘솟습니다! ✨"\n\n` +
      `🎁 [최초 1회 용모 단정 보너스]\n` +
      `• 🪙 골드 +20G 획득!\n` +
      `• 🌟 경험치 +20 EXP 획득!\n\n` +
      `"오늘도 활기차고 당당하게 숭실 모험을 시작하자!"`
    );
  }

  // 📦 운동장 비밀 분실물 상자 (최초 1회 50골드, 30경험치, 주홍물약 2개, 빨간물약 2개)
  handleClubBoardInteraction() {
    this.showAlertDialog("🎸 [숭실 동아리 홍보 게시판]\n\n\"2026학년도 1학년 동아리 신입 부원 대모집!\"\n\n🥁 [스쿨 밴드부 '소리마루']\n• 드럼, 전자기타, 베이스, 보컬 등 열정 가득한 1학년 대환영!\n\n⚽ [축구 & 풋살 동아리]\n• 점심시간 지상 운동장을 함께 누빌 미래의 숭실 에이스 모집!\n\n💻 [코딩 & 영어 RPG 개발부]\n• 게임 속 버그를 잡고 숭실 월드를 함께 만들어갈 모험가 환영!\n\n🎨 [웹툰 & 일러스트 창작부]\n• 나만의 개성 넘치는 캐릭터와 숭실 만화를 그릴 부원 모집!");
  }

  async handlePlantZoneInteraction(target) {
    const curCount = (this.engine && this.engine.plantWaterCount) || 0;
    const curGoal = this.engine ? this.engine.getNextPlantWaterGoal() : { current: curCount, target: 100, stage: 0, name: '🌱 아기 새싹' };

    // Teacher shortcut for rapid testing of all 3 growth stages
    if (this.playerData && this.playerData.isTeacher) {
      const promptMsg =
        "현재 누적 물주기: " + curCount + "회 (" + curGoal.name + ")\n\n" +
        "• 원하는 물주기 횟수를 입력하여 즉시 특정 성장 단계로 변경할 수 있습니다.\n" +
        "  - 0 ~ 99: 0단계 아기 새싹\n" +
        "  - 100 ~ 999: 1단계 무럭무럭 식물 (1차 성장)\n" +
        "  - 1000 ~ 2999: 2단계 거대 생명수 (2차 성장)\n" +
        "  - 3000 이상: 3단계 최종 만개목 (3차 만개 성장)\n\n" +
        "• 일반 물주기(+1회)를 하려면 빈칸으로 [확인]을 누르세요:";
      const input = (window.RPGDialog && typeof window.RPGDialog.prompt === 'function')
        ? await window.RPGDialog.prompt("💧 식물존 물주기 & 성장 관리 (교사)", promptMsg, "💧", { defaultValue: String(curCount), inputMode: "numeric", confirmText: "적용", cancelText: "취소" })
        : prompt("💧 [교사 권한: 식물존 물주기 & 성장 관리]\n\n" + promptMsg, curCount);

      if (input !== null) {
        const trimmed = input.trim();
        if (trimmed !== '' && !isNaN(Number(trimmed))) {
          const setCount = Math.max(0, parseInt(trimmed, 10));
          if (this.engine) this.engine.setPlantWaterCount(setCount);
          if (this.networkManager && this.networkManager.setPlantWaterCountTeacher) {
            this.networkManager.setPlantWaterCountTeacher(setCount);
          }
          const newG = this.engine ? this.engine.getNextPlantWaterGoal() : { name: '' };
          this.showToast("💧 식물존 물주기가 " + setCount + "회 (" + newG.name + ")로 설정되었습니다!", "success");
          return;
        }
      } else {
        return; // cancelled
      }
    }

    // 10분 쿨타임 검사 (학생 대상, 현실시간 기준 10분 = 600,000ms)
    const now = Date.now();
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const waterCooldownKey = 'soongsil_plant_water_time_' + studentId;
    const cooldownMs = 10 * 60 * 1000;

    if (!this.playerData || !this.playerData.isTeacher) {
      let lastWaterTime = 0;
      try {
        lastWaterTime = parseInt(localStorage.getItem(waterCooldownKey) || '0', 10);
      } catch (e) {}

      if (now - lastWaterTime < cooldownMs) {
        const remainingMs = cooldownMs - (now - lastWaterTime);
        const remMin = Math.floor(remainingMs / 60000);
        const remSec = Math.ceil((remainingMs % 60000) / 1000);
        const timeStr = remMin > 0 ? (remMin + '분 ' + remSec + '초') : (remSec + '초');
        this.showToast('💧 화분의 흙이 아직 촉촉합니다! (' + timeStr + ' 뒤에 다시 물을 줄 수 있습니다.)', 'warning');
        return;
      }
    }

    try {
      localStorage.setItem(waterCooldownKey, String(now));
    } catch (e) {}

    // Normal student watering interaction (+1)
    const prevCount = curCount;
    const newCount = prevCount + 1;
    if (this.engine) {
      this.engine.setPlantWaterCount(newCount);
    }
    if (this.networkManager && this.networkManager.waterPlant) {
      this.networkManager.waterPlant(1);
    }

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    // Check Milestone Celebrations
    if (prevCount < 100 && newCount >= 100) {
      this.showAlertDialog("🎉 [식물존 1단계 성장 달성! (1/3)]\n\n모두가 정성껏 물을 준 덕분에 식물이 [🌿 1단계 무럭무럭 식물]로 자라났습니다! 🌱✨");
    } else if (prevCount < 1000 && newCount >= 1000) {
      this.showAlertDialog("🎉 [식물존 2단계 성장 달성! (2/3)]\n\n식물이 거대하고 울창한 [🌳 2단계 거대 생명수]로 크게 성장했습니다! 🌲✨");
    } else if (prevCount < 3000 && newCount >= 3000) {
      this.showAlertDialog("🌟 [식물존 최종 3단계 만개 달성! (3/3)]\n\n식물이 황금빛 꽃을 활짝 피운 [🌸 3단계 숭실 생명의 만개목]으로 최종 진화했습니다! 🌸✨");
    } else {
      const nextG = this.engine ? this.engine.getNextPlantWaterGoal() : { target: 100 };
      const targetText = nextG.max ? "만개 완료!" : nextG.target + "회";
      if (this.playerData && this.playerData.isTeacher) {
        this.showToast("💧 [교사 확인] 물주기 완료! (누적: " + newCount + "회 / 다음: " + targetText + ")", "info");
      } else {
        this.showToast("💧 식물에 정성껏 맑은 물을 주었습니다! 촉촉하게 자라납니다. 🌱", "success");
      }
    }
  }

  handleLockedDoor(room) {
    if (!room) return;
    const msg = room.lockMessage || "지금은 스포츠(체육) 시간입니다. 타반 학생은 출입금지입니다! ⚽";
    if (this.playerData && this.playerData.isTeacher) {
      if (window.RPGDialog) {
        window.RPGDialog.confirm(
          room.name,
          `"${msg}"\n\n(교사 권한으로 교실 내부에 입장하시겠습니까?)`,
          '🚪',
          () => {
            this.engine.triggerFadeWarp(() => {
              this.engine.warpToRoom(room.id, room.name, room.targetX * 32, room.targetY * 32);
            });
          }
        );
      } else if (confirm(`🚪 [${room.name}]\n\n"${msg}"\n\n(교사 권한으로 교실 내부에 입장하시겠습니까?)`)) {
        this.engine.triggerFadeWarp(() => {
          this.engine.warpToRoom(room.id, room.name, room.targetX * 32, room.targetY * 32);
        });
      }
    } else {
      this.showAlertDialog(`🚪 [${room.name}]\n\n"${msg}"`);
    }
  }

  handleLostBoxInteraction() {
    const studentId = this.playerData.studentId || 'default';
    const boxKey = 'soongsil_lost_box_' + studentId;
    const alreadyOpened = !!(this.playerData.hasOpenedLostBox || (studentId && localStorage.getItem(boxKey) === 'true'));

    if (alreadyOpened) {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.showAlertDialog(
        `📦 [낡은 철제 분실물 상자]\n\n` +
        `"상자 안은 비어 있지만, 뚜껑 안쪽에 새겨진 선배의 따뜻한 글귀가 은은하게 남아있습니다.\n\n` +
        `'포기하지 않고 끝까지 달리는 자에게 승리의 영광이 있으리라! 🏃‍♂️'"`
      );
      return;
    }

    // 최초 1회 보상: 50G, 30 EXP, 주홍물약 x2, 빨간물약 x2
    this.playerData.hasOpenedLostBox = true;
    try {
      localStorage.setItem(boxKey, 'true');
    } catch (e) {}

    this.addGold(50);
    this.addExp(30);
    this.addItem('item_orange_potion', '주홍 물약', 2, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
    this.addItem('item_red_potion', '빨간 물약', 2, '🧪', { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' });
    this.saveProgress();

    if (window.AudioManager) {
      window.AudioManager.playFanfare();
    }

    this.showAlertDialog(
      `📦 [스탠드 구석 비밀 분실물 상자 발견!]\n\n` +
      `"관람석 스탠드 구석, 덤불 사이에 조심스레 숨겨져 있던 낡은 철제 분실물 상자의 자물쇠를 풀었습니다!\n` +
      `안에는 누군가 남겨둔 따뜻한 응원의 손편지와 비상 물품들이 가지런히 놓여 있습니다."\n\n` +
      `📜 [선배의 비밀 쪽지]:\n` +
      `'숭실 운동장에서 땀 흘리며 달리는 후배들아!\n` +
      `지치고 힘들 때 이 비상 물약과 용돈을 쓰고 힘내라! - 숭실 졸업생 선배가'\n\n` +
      `🎁 [최초 1회 보상 획득!]\n` +
      `• 🪙 골드 +50G 획득!\n` +
      `• 🌟 경험치 +30 EXP 획득!\n` +
      `• 🧪 주홍 물약 x2개 획득! (HP +25 회복)\n` +
      `• 🧪 빨간 물약 x2개 획득! (HP +10 회복)\n\n` +
      `(우측 상단 가방(🎒)을 열어 획득한 물약을 확인할 수 있습니다.)`
    );
  }

  // 👮 숭실 정문 배움터 지킴이 선생님 (언덕길 등교 챌린지)
  handleGuardTeacherInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    let topRecs = (this.playerData && Array.isArray(this.playerData.uphillTopRecords)) ? this.playerData.uphillTopRecords : [];
    if (topRecs.length === 0 && this.playerData && this.playerData.uphillBestTime) {
      topRecs = [this.playerData.uphillBestTime];
    }
    const rec1 = topRecs[0] ? `${(topRecs[0] / 1000).toFixed(2)}초` : '기록 없음';
    const rec2 = topRecs[1] ? `${(topRecs[1] / 1000).toFixed(2)}초` : '-';
    const rec3 = topRecs[2] ? `${(topRecs[2] / 1000).toFixed(2)}초` : '-';

    const dialogText = `"허허, 안녕 학생! 여기가 바로 숭실중학교의 명물, '전설의 등교 언덕길'이란다!\n\n지각 위기일 때 전력으로 뛰어 올라가던 선배들의 기상을 이어받아, 위에서 쏟아지는 장애물을 요리조리 피해서 언덕길 꼭대기까지 가장 빠른 시간 안에 주파해 보겠니?\n\n📊 [개인 최고 기록 TOP 3]:\n• 🥇 1위: ${rec1}\n• 🥈 2위: ${rec2}\n• 🥉 3위: ${rec3}\n\n💡 조작법: [A / D] 좌우 이동 · [Space / W] 점프 · [Shift] 질주 (태블릿은 하단 버튼 터치)\n⚡ 팁: 도로 위 초록빛 부스터 패드를 밟으면 초음속으로 질주하고, 하트(💖)를 먹으면 체력이 회복된단다!"`;

    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '👮 배움터 지킴이 선생님 (언덕길 등교 챌린지)',
        dialogText,
        '👮',
        () => {
          const game = window.UphillRush || window.UphillRushGame;
          if (game && typeof game.open === 'function') {
            game.open();
          }
        },
        () => {},
        '🏃 언덕길 등교 챌린지 도전! (Enter)',
        '다음에 하기 (ESC)'
      );
    } else {
      if (confirm(dialogText)) {
        const game = window.UphillRush || window.UphillRushGame;
        if (game && typeof game.open === 'function') game.open();
      }
    }
  }

  // 🚗 교직원 럭셔리 세단 이스터에그 (감히 선생님 차에 손을 대다니! 1초 마비 + HP -20)
  // ========================================================
  // 🏃 숭실고 체육선생님 "주차장 1분 체력장" (제자리 점프 5회)
  // ========================================================
  handlePETeacherInteraction() {
    const dialogText = `"어이 학생! 실내 코트가 수리 중이라고 기초 체력 단련을 쉴 순 없지! 나와 함께 제자리 점프 5회 도전해볼 텐가?"`;

    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '👨‍🏫 숭실고 체육선생님',
        dialogText,
        '👨‍🏫',
        () => {
          this.openPEJumpMiniGameModal();
        },
        () => {},
        '도전하기 (Enter)',
        '다음에 하기 (ESC)'
      );
    } else {
      this.openPEJumpMiniGameModal();
    }
  }

  openPEJumpMiniGameModal() {
    const modal = document.getElementById('modal-pe-jump-challenge');
    if (!modal) return;

    const btnCloseX = document.getElementById('btn-close-pe-jump-x');
    const btnTrigger = document.getElementById('btn-pe-jump-trigger');
    const btnComplete = document.getElementById('btn-pe-jump-complete');
    const victoryOverlay = document.getElementById('pe-jump-victory-overlay');
    const dotsContainer = document.getElementById('pe-jump-dots');
    const speechEl = document.getElementById('pe-teacher-speech');
    const judgmentEl = document.getElementById('pe-jump-judgment');
    const stageTeacher = document.getElementById('pe-stage-teacher');
    const stagePlayer = document.getElementById('pe-stage-player');
    const trackEl = document.getElementById('pe-rhythm-track');
    const indicatorEl = document.getElementById('pe-rhythm-indicator');

    if (typeof this.cleanupPeJumpMiniGame === 'function') {
      this.cleanupPeJumpMiniGame();
    }

    // Reset overlay
    if (victoryOverlay) victoryOverlay.classList.add('hidden');

    let jumpCount = 0;
    const maxJumps = 5;
    let isJumpingCooldown = false;
    let isGameOver = false;

    // Speeds for 5 rounds (gets slightly faster and more exciting each round!)
    const roundSpeeds = [1900, 1650, 1450, 1250, 1050];
    const roundSpeeches = [
      "어이 학생! 호흡 가다듬고... 하나, 둘, 점프!!",
      "좋아! 첫 번째 점프 완벽해! 다음 점프 준비!",
      "헛둘! 무릎을 부드럽게 굽히고 리듬을 타라!",
      "오호라! 체력이 제법인데? 4번째 점프 간다!",
      "마지막 파이널 점프!! 온 힘을 다해 높게 뛰어올라라!!"
    ];

    const updateDots = () => {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      for (let i = 0; i < maxJumps; i++) {
        const dot = document.createElement('span');
        dot.style.display = 'inline-flex';
        dot.style.alignItems = 'center';
        dot.style.justifyContent = 'center';
        dot.style.width = '24px';
        dot.style.height = '24px';
        dot.style.borderRadius = '50%';
        dot.style.fontSize = '12px';
        dot.style.fontWeight = '900';
        if (i < jumpCount) {
          dot.style.background = '#22c55e';
          dot.style.color = '#ffffff';
          dot.style.border = '1.5px solid #86efac';
          dot.innerText = '✓';
        } else if (i === jumpCount) {
          dot.style.background = '#2563eb';
          dot.style.color = '#ffffff';
          dot.style.border = '2px solid #60a5fa';
          dot.style.boxShadow = '0 0 8px #38bdf8';
          dot.innerText = (i + 1);
        } else {
          dot.style.background = '#334155';
          dot.style.color = '#94a3b8';
          dot.style.border = '1px solid #475569';
          dot.innerText = (i + 1);
        }
        dotsContainer.appendChild(dot);
      }
    };

    updateDots();
    if (speechEl) speechEl.innerText = roundSpeeches[0];

    // Rhythm animation loop
    let startTime = performance.now();
    let currentLeftPercent = 0; // 0 to 100

    const renderLoop = (now) => {
      if (isGameOver) return;
      const speed = roundSpeeds[Math.min(jumpCount, roundSpeeds.length - 1)];
      const elapsed = now - startTime;
      const cycle = (elapsed % speed) / speed;
      // Ping-pong between 0 and 1
      const t = Math.abs((cycle * 2) - 1);
      currentLeftPercent = t * 100;

      if (trackEl && indicatorEl) {
        const trackW = trackEl.clientWidth || 400;
        const indW = 28;
        const maxPx = Math.max(0, trackW - indW);
        const px = (t * maxPx);
        indicatorEl.style.transform = `translateX(${px}px)`;
      }

      this._peJumpAnimId = requestAnimationFrame(renderLoop);
    };

    this._peJumpAnimId = requestAnimationFrame(renderLoop);

    // Jump trigger handler
    const doJump = () => {
      if (isJumpingCooldown || isGameOver) return;
      isJumpingCooldown = true;
      setTimeout(() => { isJumpingCooldown = false; }, 260);

      // Perfect zone reduced to 1/3 size (centered between 44.5% and 55.5%)
      const isHit = (currentLeftPercent >= 44.5 && currentLeftPercent <= 55.5);

      if (isHit) {
        if (window.AudioManager && typeof window.AudioManager.playWhistle === 'function') {
          window.AudioManager.playWhistle();
        }

        // Animate Jump on sprites
        if (stageTeacher) stageTeacher.style.transform = 'translateY(-26px) scale(1.1)';
        if (stagePlayer) stagePlayer.style.transform = 'translateY(-26px) scale(1.1)';
        setTimeout(() => {
          if (stageTeacher) stageTeacher.style.transform = 'translateY(0) scale(1)';
          if (stagePlayer) stagePlayer.style.transform = 'translateY(0) scale(1)';
        }, 220);

        // Flash judgment
        if (judgmentEl) {
          judgmentEl.innerText = `✨ PERFECT JUMP! (${jumpCount + 1}/${maxJumps})`;
          judgmentEl.style.color = '#fef08a';
          judgmentEl.style.opacity = '1';
          judgmentEl.style.transform = 'scale(1.15)';
          setTimeout(() => {
            judgmentEl.style.opacity = '0';
            judgmentEl.style.transform = 'scale(0.7)';
          }, 320);
        }

        jumpCount++;
        updateDots();

        if (jumpCount >= maxJumps) {
          // Victory!
          isGameOver = true;
          if (this._peJumpAnimId) {
            cancelAnimationFrame(this._peJumpAnimId);
            this._peJumpAnimId = null;
          }
          if (speechEl) speechEl.innerText = "와하하! 5회 완주 대성공이다! 훌륭하군!";

          if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
            window.AudioManager.playFanfare();
          }

          setTimeout(() => {
            if (victoryOverlay) victoryOverlay.classList.remove('hidden');
          }, 350);
        } else {
          if (speechEl) speechEl.innerText = roundSpeeches[jumpCount];
        }
      } else {
        // Missed timing: reset progress to 0!
        if (window.AudioManager && typeof window.AudioManager.playTextBlip === 'function') {
          window.AudioManager.playTextBlip();
        }

        jumpCount = 0;
        updateDots();

        if (judgmentEl) {
          judgmentEl.innerText = '💦 타이밍 실패! 0회로 리셋!';
          judgmentEl.style.color = '#f87171';
          judgmentEl.style.opacity = '1';
          judgmentEl.style.transform = 'scale(0.95)';
          setTimeout(() => {
            judgmentEl.style.opacity = '0';
            judgmentEl.style.transform = 'scale(0.7)';
          }, 350);
        }

        if (stagePlayer) {
          stagePlayer.style.transform = 'translateX(-8px) scale(0.95)';
          setTimeout(() => {
            if (stagePlayer) stagePlayer.style.transform = 'translateX(8px) scale(0.95)';
            setTimeout(() => {
              if (stagePlayer) stagePlayer.style.transform = 'translateX(0) scale(1)';
            }, 80);
          }, 80);
        }

        if (speechEl) {
          speechEl.innerText = "아깝다! 박자가 빗나가서 처음(0회)부터 다시 도전이다! 집중해라, 학생!";
        }
      }
    };

    // Button click
    btnTrigger.onclick = (e) => {
      e.preventDefault();
      doJump();
    };

    // Keyboard listener for Space/Enter and ESC (capture phase + stopImmediatePropagation)
    const keyHandler = (e) => {
      if (modal.classList.contains('hidden')) return;
      if (e.code === 'Space' || e.key === ' ' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (isGameOver) {
          if (btnComplete) btnComplete.click();
        } else {
          doJump();
        }
      } else if (e.code === 'Escape' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        closeModal();
      }
    };

    const closeModal = () => {
      isGameOver = true;
      this.cleanupPeJumpMiniGame();
    };

    this._peJumpKeyHandler = keyHandler;
    window.addEventListener('keydown', keyHandler, true);

    if (btnCloseX) {
      btnCloseX.onclick = closeModal;
    }

    if (btnComplete) {
      btnComplete.onclick = () => {
        closeModal();

        const studentId = (this.playerData && this.playerData.studentId) || 'default';
        const peJumpKey = 'soongsil_pe_jump_' + studentId;
        let alreadyCleared = !!(this.playerData && this.playerData.hasClearedPEJump);
        try {
          if (!alreadyCleared && studentId && localStorage.getItem(peJumpKey) === 'true') {
            alreadyCleared = true;
          }
        } catch (e) {}

        if (alreadyCleared) {
          this.showToast('🏃 제자리 점프 5회 완주 성공! (최초 1회 보상 물약은 이미 수령했습니다)', 'info');
          return;
        }

        // 최초 1회 보상: 빨간회복물약 10개
        this.playerData.hasClearedPEJump = true;
        try {
          localStorage.setItem(peJumpKey, 'true');
        } catch (e) {}

        this.addItem('item_red_potion', '빨간 물약', 10, '🧪', {
          type: 'consumable',
          slot: 'consumable',
          heal: 10,
          effect: '체력 +10 회복'
        });

        this.saveProgress(true);

        this.showToast('🧪 숭실고 체육선생님께 빨간 물약 10개를 받았습니다! (최초 1회 보상)', 'success');
      };
    }

    modal.classList.remove('hidden');
  }

  cleanupPeJumpMiniGame() {
    if (this._peJumpAnimId) {
      cancelAnimationFrame(this._peJumpAnimId);
      this._peJumpAnimId = null;
    }
    if (this._peJumpKeyHandler) {
      window.removeEventListener('keydown', this._peJumpKeyHandler, true);
      this._peJumpKeyHandler = null;
    }
    const modal = document.getElementById('modal-pe-jump-challenge');
    if (modal) modal.classList.add('hidden');
  }

  handleTeacherCarEasterEgg() {
    if (this.playerData.isTeacher) {
      if (window.RPGDialog) {
        window.RPGDialog.show(
          '🚗 교직원 럭셔리 세단',
          `"삑-삑- 🎵 스마트키 인식 완료!"\n\n『교직원 전용 스마트키가 정상 감지되었습니다.\n오늘도 학생들을 위해 열정 넘치는 하루 보내십시오, 선생님!』`,
          '🚗'
        );
      } else {
        this.showAlertDialog('🚗 [교직원 럭셔리 세단]\n\n"삑-삑- 🎵 스마트키 인식 완료!\n오늘도 안전운전 하십시오, 선생님!"');
      }
      return;
    }

    if (window.AudioManager && typeof window.AudioManager.playElectricShock === 'function') {
      window.AudioManager.playElectricShock();
    }

    if (this.engine) {
      if (typeof this.engine.triggerElectricZapEffect === 'function') {
        this.engine.triggerElectricZapEffect();
      }
      this.engine.player.stunnedUntil = Date.now() + 1000;
    }

    const prevHp = this.playerData.hp;
    this.playerData.hp = Math.max(1, this.playerData.hp - 20);
    const damageDealt = prevHp - this.playerData.hp;
    this.updateHpBar();
    this.saveProgress(true);

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🚨 교직원 전용 차량 보안 경보',
        `"삐요- 삐요- 삐요-!! 📢⚡"\n\n『감히 선생님의 차에 손을 대다니!!』\n\n최첨단 방범 전기 충격 장치가 격렬하게 작동했습니다!\n\n⚡ [패널티 발동]\n• ⚡ 1초간 온몸이 마비되어 움직일 수 없습니다!\n• 💔 체력(HP) -${damageDealt} 감소 (${this.playerData.hp}/${this.playerData.maxHp})`,
        '🚨'
      );
    } else {
      this.showAlertDialog(`🚨 [보안 경보 발동!]\n\n"감히 선생님의 차에 손을 대다니!!"\n1초간 마비되며 HP가 ${damageDealt} 감소했습니다!`);
    }
  }

  // 🚌 숭실 축구부 버스 (클랙슨 빵빵! & 축구부 기사님의 달콤한 믹스커피 - 최초 1회 보상)
  handleSchoolBusEasterEgg() {
    const studentId = this.playerData.studentId || 'default';
    const busKey = 'soongsil_bus_egg_' + studentId;
    const alreadyFound = !!(this.playerData.hasCheckedSchoolBus || (studentId && localStorage.getItem(busKey) === 'true'));

    if (window.AudioManager && typeof window.AudioManager.playBusHorn === 'function') {
      window.AudioManager.playBusHorn();
    }

    if (this.engine && typeof this.engine.triggerBusHornEffect === 'function') {
      this.engine.triggerBusHornEffect();
    }

    if (alreadyFound) {
      if (window.RPGDialog) {
        window.RPGDialog.show(
          '🚌 숭실 축구부 버스',
          `"🚨 빵! 빵~~!!"\n\n친절한 기사님이 창문을 내리고 껄껄 웃으시며 손을 흔드십니다.\n\n"하하! 우리 숭실 학생이구나! 믹스커피는 맛있게 마셨니?\n숭실 축구부 선수들 태우고 원정 경기 가기 전에 점검 중이란다. 언제든 비상문 쪽 조심해서 안전하게 학교생활 하렴~ (빵빵!)"`,
          '🚌'
        );
      } else {
        this.showAlertDialog(`🚌 [숭실 축구부 버스]\n\n"🚨 빵! 빵~~!!"\n\n"하하! 우리 숭실 학생이구나! 오늘도 안전하게 학교생활 잘하렴~!"`);
      }
      return;
    }

    // 최초 1회 보상: 50 Gold, 50 EXP, 주황 포션 2개, 초록 포션 1개
    this.playerData.hasCheckedSchoolBus = true;
    try {
      localStorage.setItem(busKey, 'true');
    } catch (e) {}

    this.addGold(50);
    this.addExp(50);
    this.addItem('item_orange_potion', '주황 포션', 2, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
    this.addItem('item_green_potion', '초록 포션', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 기본 이동속도 +10% 증가' });
    this.saveProgress(true);

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🚌 숭실 축구부 버스 (비상탈출문)',
        `숭실 축구부 버스 뒤편의 빨간색 비상탈출문(EXIT) 손잡이를 살짝 만졌더니...\n\n"🚨 빵! 빵~~!!"\n우렁찬 클랙슨 경적이 온 주차장에 울려 퍼집니다!\n\n운전석 창문 너머로 친절한 축구부 버스 기사님이 껄껄 웃으시며 손을 흔드십니다.\n"하하! 비상문 점검 중이었니? 우리 숭실 학생, 오늘도 수고가 많다!\n숭실 축구부 선수들의 원정과 훈련을 책임지는 25인승 버스란다.\n이거 기사님이 아껴둔 비장의 달달한 믹스커피(신속 초록 포션)인데 마시고 힘내렴~!"\n\n🎁 [보상 획득!]\n• 🪙 골드 +50G & 🌟 경험치 +50 EXP\n• 🧪 주황 포션 x2 (체력 +25 회복)\n• 🧪 초록 포션 x1 (1분간 이동속도 +10%)`,
        '🚌'
      );
    } else {
      this.showAlertDialog(`🚌 [숭실 축구부 버스 비상문 보상 획득!]\n\n"🚨 빵! 빵~~!!"\n\n축구부 버스 기사님이 달달한 믹스커피(물약들)와 50G, 50 EXP를 선물해주셨습니다!`);
    }
  }

  // ⚡ 100kW DC 전기차 급속 충전기 (짜릿한 정전기 감전 & 번개 스파크 - 최초 1회 보상)
  handleEVChargerEasterEgg() {
    const studentId = this.playerData.studentId || 'default';
    const evKey = 'soongsil_ev_egg_' + studentId;
    const alreadyShocked = !!(this.playerData.hasShockedEVCharger || (studentId && localStorage.getItem(evKey) === 'true'));

    if (window.AudioManager && typeof window.AudioManager.playElectricShock === 'function') {
      window.AudioManager.playElectricShock();
    }

    if (this.engine && typeof this.engine.triggerElectricZapEffect === 'function') {
      this.engine.triggerElectricZapEffect();
    }

    if (alreadyShocked) {
      if (window.RPGDialog) {
        window.RPGDialog.show(
          '⚡ 100kW DC 초급속 충전기',
          `"찌릿! ⚡⚡"\n\n손끝에서 작은 정전기 스파크가 파지직 튀었습니다!\n\n[⚠️ 고전압 주의]\n"한 번 감전되었던 짜릿한 전율이 손끝에 아직 남아있습니다. 손잡이를 조심해서 다루세요!"`,
          '⚡'
        );
      } else {
        this.showAlertDialog(`⚡ [초급속 충전기]\n\n"찌릿! ⚡⚡"\n\n손끝에서 파란 정전기 스파크가 파지직 튀었습니다!`);
      }
      return;
    }

    // 최초 1회 보상: 100 Gold, 100 EXP, 용기의 물약 1개
    this.playerData.hasShockedEVCharger = true;
    try {
      localStorage.setItem(evKey, 'true');
    } catch (e) {}

    this.addGold(100);
    this.addExp(100);
    this.addItem('item_courage_potion', '용기의 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 0, effect: '1분간 공격력(ATK) +5 증가' });
    this.saveProgress(true);

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '⚡ 100kW DC 초급속 충전기',
        `충전 건 손잡이에 손을 대자마자 강력한 고압 정전기가 온몸으로 흘렀습니다!\n\n"⚡⚡ 지지직!! 파지직~~!!" ⚡⚡\n머리카락이 쭈뼛 곤두서고 손가락 끝에서 푸른 번개 스파크가 튀었습니다!\n\n[⚠️ 겨울철 초급속 충전소 안전 주의]\n"100kW 초급속 충전 중에는 고전압 유도 전류로 정전기가 튈 수 있습니다!"\n\n...하지만 온몸에 짜릿한 전율이 감돌며 온몸의 마나와 용기가 가득 차올랐습니다!\n\n🎁 [보상 획득!]\n• 🪙 골드 +100G & 🌟 경험치 +100 EXP\n• 🧪 용기의 물약 x1 (1분간 공격력 +5)`,
        '⚡'
      );
    } else {
      this.showAlertDialog(`⚡ [전기차 충전소 보상 획득!]\n\n"⚡⚡ 지지직!! 파지직~~!!" ⚡⚡\n\n짜릿한 정전기 감전과 함께 100G, 100 EXP, 용기의 물약을 획득했습니다!`);
    }
  }

  hasItem(itemId) {
    return (this.playerData.inventory || []).some(i => i.item === itemId && (i.count === undefined || i.count > 0));
  }

  isElevatorUnlocked() {
    if (this.playerData.isTeacher) return true;
    if (this.playerData.hasClearedFirstBoss) return true;
    const studentId = this.playerData.studentId || '';
    if (studentId && localStorage.getItem('soongsil_first_boss_cleared_' + studentId) === 'true') {
      this.playerData.hasClearedFirstBoss = true;
      return true;
    }
    return false;
  }

  isElevatorPassEquipped() {
    if (this.playerData.isTeacher) return true;
    return this.hasItem('equip_elevator_pass') || this.isItemEquipped('equip_elevator_pass');
  }

  migrateLegacyElevatorPassSlot() {
    if (!this.playerData) return false;
    let changed = false;
    const eq = this.playerData.equipment;
    if (eq) {
      for (const slot of ['accessory', 'accessory2']) {
        if (eq[slot] && eq[slot].item === 'equip_elevator_pass') {
          eq[slot] = null;
          changed = true;
        }
      }
    }
    const invItem = Array.isArray(this.playerData.inventory)
      ? this.playerData.inventory.find(i => i && i.item === 'equip_elevator_pass')
      : null;
    if (invItem) {
      if (invItem.type !== 'quest') {
        invItem.type = 'quest';
        invItem.slot = null;
        invItem.effect = '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)';
        changed = true;
      }
    } else if (changed) {
      this.addItem('equip_elevator_pass', '엘리베이터 작동권', 1, '🪪', {
        type: 'quest',
        isQuestItem: true,
        effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)'
      });
    }
    return changed;
  }

  isDragonCleared() {
    return this.isElevatorUnlocked();
  }

  // 🛗 중앙 엘리베이터 층 선택 모달
  openElevatorModal() {
    const modal = document.getElementById('modal-elevator');
    if (!modal) return;

    modal.classList.remove('hidden');

    const curFloor = this.engine.player.floor;
    const curRoom = this.engine.player.room;

    const floorButtons = modal.querySelectorAll('.btn-elevator-floor');
    floorButtons.forEach(btn => {
      const target = btn.dataset.target;
      const tag = btn.querySelector('.elevator-tag');

      let isCurrent = false;
      if (target === 'floor_6' && curRoom === 'hallway' && curFloor === 6) isCurrent = true;
      if (target === 'floor_5' && curRoom === 'hallway' && curFloor === 5) isCurrent = true;
      if (target === 'floor_3' && curRoom === 'hallway' && curFloor === 3) isCurrent = true;
      if (target === 'floor_2' && curRoom === 'hallway' && curFloor === 2) isCurrent = true;
      if ((target === 'floor_7' || target === 'floor_1') && curRoom === 'hallway' && curFloor === 7) isCurrent = true;
      if (target === 'playground' && curRoom === 'playground') isCurrent = true;

      if (isCurrent) {
        btn.style.opacity = '0.55';
        btn.style.pointerEvents = 'none';
        if (tag) {
          tag.innerText = '현재 위치';
          tag.style.background = '#334155';
          tag.style.color = '#94a3b8';
        }
      } else {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        if (tag) {
          tag.innerText = (this.playerData && this.playerData.isTeacher) ? '이동 (무료)' : '15G 소모 ➔';
        }
      }

      // Rebind click
      if (!btn._bound) {
        btn._bound = true;
        btn.addEventListener('click', () => {
          modal.classList.add('hidden');
          const target = btn.getAttribute('data-target') || btn.dataset.target;
          this.travelToElevatorFloor(target);
        });
      }
    });

    const btnClose = document.getElementById('btn-close-elevator-modal');
    if (btnClose && !btnClose._bound) {
      btnClose._bound = true;
      btnClose.addEventListener('click', () => modal.classList.add('hidden'));
    }
  }

  travelToElevatorFloor(target) {
    if (this._isElevatorTraveling) return;
    if (this.engine && this.engine.fade && this.engine.fade.phase === 'none') {
      this.engine.fade.active = false;
    }
    if (this.engine && this.engine.fade && this.engine.fade.active) return;
    this._isElevatorTraveling = true;
    setTimeout(() => { this._isElevatorTraveling = false; }, 800);

    // 엘리베이터 이용료 (무조건 1회 이용 시 15G 지출, 교사는 무료)
    if (!this.playerData.isTeacher) {
      if (this.playerData.gold < 15) {
        if (window.AudioManager && window.AudioManager.playDeny) window.AudioManager.playDeny();
        this.showToast(`🪙 엘리베이터 이용료 15G가 부족합니다! (보유: ${this.playerData.gold}G)`, 'error');
        return;
      }
      this.addGold(-15);
      this.showToast('🛗 엘리베이터 이용료 15G를 지불했습니다.', 'info');
    }

    if (target === 'floor_7' || target === 'floor_1') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 7;
        this.engine.warpToRoom('hallway', '7층 복도 (1학년 구역)', 56 * 32, 6 * 32);
        this.saveProgress();
      });
    } else if (target === 'floor_6') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 6;
        this.engine.warpToRoom('hallway', '6층 복도 (교무실 & 2학년 구역)', 56 * 32, 6 * 32);
        this.saveProgress();
      });
    } else if (target === 'floor_5') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 5;
        this.engine.warpToRoom('hallway', '5층 복도 (진로 & 선배 구역)', 56 * 32, 6 * 32);
        this.saveProgress();
      });
    } else if (target === 'floor_3') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 3;
        this.engine.warpToRoom('hallway', '3층 복도 (보건실 & Wee클래스)', 25 * 32, 6 * 32);
        this.saveProgress();
      });
    } else if (target === 'floor_2') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 2;
        this.engine.warpToRoom('hallway', '2층 도서관', 16 * 32, 5 * 32);
        this.saveProgress();
      });
    } else if (target === 'playground') {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground', '숭실 운동장', 80 * 32, 6 * 32);
        this.saveProgress();
      });
    }
  }

  handleElevatorInteraction() {
    // 1. Anti-spam & interaction debounce (prevents double triggers on mobile/spacebar)
    if (this._elevatorCooldown && Date.now() - this._elevatorCooldown < 1500) {
      return;
    }
    this._elevatorCooldown = Date.now();

    const dialog = window.RPGDialog;

    // 교사는 통행권 및 퀘스트 검사 없이 즉시 전 층 엘리베이터 모달 오픈
    if (this.playerData && this.playerData.isTeacher) {
      this.openElevatorModal();
      return;
    }

    // 1. 1차 관문 보스(가죽 골렘) 토벌 여부 검사 (운동장이나 복도 어디서든)
    if (!this.isElevatorUnlocked()) {
      this.showAlertDialog(
        '⚠️ [엘리베이터 점검 중]\n\n"현재 중앙 엘리베이터는 [점검 중]이라 탑승할 수 없습니다!\n\n1학년 2반 교실로 들어가 1차 관문 보스 [👾 가죽 골렘]을 먼저 토벌하고 [🪪 엘리베이터 작동권]을 획득해야 엘리베이터를 가동할 수 있습니다!"'
      );
      return;
    }

    // 2. 엘리베이터 작동권 소지 여부 검사 (장신구 슬롯 착용 불필요 · 소지 시 자동 작동)
    if (typeof this.migrateLegacyElevatorPassSlot === 'function') {
      const migrated = this.migrateLegacyElevatorPassSlot();
      if (migrated) this.saveProgress();
    }
    if (!this.hasItem('equip_elevator_pass')) {
      this.addItem('equip_elevator_pass', '엘리베이터 작동권', 1, '🪪', {
        type: 'quest',
        isQuestItem: true,
        effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)'
      });
      this.showToast('🪪 골렘 토벌 기록이 확인되어 [엘리베이터 작동권]이 지급되었습니다! (소지 시 자동 작동)', 'success');
    }

    // 3. 전 층 선택 모달 오픈
    this.openElevatorModal();
  }

  handleSecretLocker() {
    const lockerKey = 'soongsil_secret_locker_' + (this.playerData.studentId || 'default');
    const alreadyFound = !!(this.playerData.hasOpenedSecretLocker || localStorage.getItem(lockerKey) === 'true');

    if (alreadyFound) {
      this.showAlertDialog('🤫 [철제 사물함]\n\n사물함 구석이 텅 비어 있습니다.');
      return;
    }

    // 4대 학교 기본 제작 재료 아이템 풀
    const materials = [
      { id: 'item_wood', name: '단단한 목재', icon: '🪵', meta: { type: 'material', effect: '장비 제작 기본 재료' } },
      { id: 'item_herb', name: '향긋한 허브', icon: '🌿', meta: { type: 'material', effect: '물약 및 주문서 제작 재료' } },
      { id: 'item_forsythia', name: '노란 개나리 꽃잎', icon: '🌼', meta: { type: 'material', effect: '교화 개나리 장신구 및 주홍 물약 재료' } },
      { id: 'item_ginkgo', name: '황금 은행잎', icon: '🍂', meta: { type: 'material', effect: '교목 은행나무 부적 및 부활 주문서 재료' } }
    ];

    const chosen = materials[Math.floor(Math.random() * materials.length)];
    const count = Math.floor(Math.random() * 5) + 1; // 1~5개

    this.addItem(chosen.id, chosen.name, count, chosen.icon, chosen.meta);
    this.playerData.hasOpenedSecretLocker = true;
    try {
      localStorage.setItem(lockerKey, 'true');
    } catch (e) {}
    this.saveProgress();

    if (window.AudioManager) window.AudioManager.playFanfare();

    this.showAlertDialog(
      `🤫 [비밀의 철제 사물함 발견!]\n\n누군가 1학년 2반 구석 사물함에 깜빡 두고 간\n[${chosen.icon} ${chosen.name} x${count}개]를 찾았습니다!\n\n(가방에 안전하게 보관되었습니다.)`
    );
  }

  // 🏛️ 숭실역사관 4대 전시관 상호작용 및 특별 칭호 지급
  handleHistoryVitrineInteraction(target) {
    if (!target) return;
    const idx = parseInt(target.vitrineIndex) || 1;
    this.playerData.historyVitrines = this.playerData.historyVitrines || [false, false, false, false];

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const exhibits = [
      {
        title: '🏛️ [제1전시관] 1897 평양 창립관',
        desc: '1897년 10월 10일, 미국 선교사 윌리엄 베어드(W. M. Baird, 배위량) 박사가 평양 신양동 사택에서 13명의 학생으로 숭실학당을 설립했습니다.\n\n• 건학 이념: \'진리와 봉사 (Truth and Service)\'\n• 한국 근대 교육의 요람이자 최초의 근대 대학 교육의 출발점입니다.'
      },
      {
        title: '🕊️ [제2전시관] 1938 민족신앙 수호관',
        desc: '1938년 일제의 강압적인 신사참배 요구에 끝까지 굴복하지 않고, 기독교 신앙과 민족의 자주정기를 지키기 위해 숭실은 스스로 학교 문을 닫는 \'자진 폐교\'를 결단했습니다.\n\n• 신사참배 거부: 일제의 우상숭배 강요를 단호히 배격한 숭고한 신앙의 절개\n• 자진 폐교의 결단: 불의에 타협하지 않고 학교 문을 닫는 비장한 결단을 내렸으나, 숭실의 굳은 신념은 1954년 서울 재건으로 부활했습니다.'
      },
      {
        title: '🌱 [제3전시관] 1954 서울 재건관',
        desc: '광복 후 1954년 서울 용산구 청파동에서 숭실대학을 재건하고, 은평구 신사동 교정으로 터를 옮겨 숭실중·고등학교가 새롭게 웅비했습니다.\n\n• 민족의 폐허 속에서 다시 일어선 불굴의 부활과 도약의 역사입니다.'
      },
      {
        title: '🌟 [제4전시관] 숭실의 위인관',
        desc: '민족의 시인 윤동주, 독립운동가 조만식 선생, 애국가를 작곡한 안익태 등 수많은 겨레의 등불들이 숭실의 교정에서 꿈을 키웠습니다.\n\n• \'죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를...\' 숭실의 선배들이 남긴 고귀한 뜻이 오늘날 우리 가슴에 살아 숨쉽니다.'
      }
    ];

    const currentExhibit = exhibits[idx - 1] || exhibits[0];
    const wasExplored = !!this.playerData.historyVitrines[idx - 1];
    this.playerData.historyVitrines[idx - 1] = true;
    this.playerData.visitedMuseumHistory = true;

    // 1차 퀘스트 완료 후 2차 퀘스트 [지(智)] 역사관 덕목 진행 인정
    if (this.playerData.timeCapsuleRewardClaimed) {
      this.playerData.virtueWisdomMuseum = true;
      if (this.playerData.virtueWisdomLibrary) {
        if (!this.playerData.virtueWisdomDone) {
          this.playerData.virtueWisdomDone = true;
          this.showToast('📚 [숭실 3대 덕목 - 지(智)] 도서관 & 역사관 사료 열람 완료! 지혜 증명 완료!', 'success');
        }
      } else {
        this.showToast('🏛️ [숭실 3대 덕목 - 지(智)] 운동장 남동쪽 숭실 역사관 열람 완료! (2층 도서관 역사 서가도 방문하세요)', 'info');
      }
    }

    const totalExplored = this.playerData.historyVitrines.filter(Boolean).length;
    this.saveProgress();

    const titleName = '🏛️ 역사를 기억하는 자';
    this.playerData.titles = this.playerData.titles || [];
    const alreadyHasTitle = this.playerData.titles.includes(titleName);

    if (totalExplored >= 4 && !alreadyHasTitle) {
      this.playerData.titles.push(titleName);
      this.equipTitle(titleName);
      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }
      this.showAlertDialog(
        `${currentExhibit.title}\n\n"${currentExhibit.desc}"\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🎉 [숭실역사관 4대 전시관 완벽 답사 달성!]\n` +
        `숭실 130년의 유구한 역사와 숭고한 정신을 모두 마음에 새겼습니다!\n\n` +
        `🏛️ 특별 한정 칭호 [${titleName}]를 획득 및 자동 착용했습니다!\n` +
        `• 숭실 130년의 역사를 가슴에 새긴 명예 칭호입니다!`
      );
      return;
    }

    if (!wasExplored) {
      this.showAlertDialog(
        `${currentExhibit.title}\n\n"${currentExhibit.desc}"\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🏛️ [전시관 답사 기록 완료]\n` +
        `(현재 답사 현황: ${totalExplored} / 4개)\n` +
        `💡 4대 전시관을 모두 조사하면 특별 칭호 [${titleName}]를 획득할 수 있습니다!`
      );
    } else {
      this.showAlertDialog(
        `${currentExhibit.title}\n\n"${currentExhibit.desc}"\n\n` +
        `(현재 답사 현황: ${totalExplored} / 4개)`
      );
    }
  }

  // 🗝️ 숭실역사관 서쪽 비밀의 방 결계 봉인 해제 시스템
  async handleSecretHistoryDoor() {
    if (!this.playerData) return;

    // 이미 영구 해제된 경우: 즉시 자유 입장
    if (this.playerData.secretHistoryRoomUnlocked) {
      if (window.AudioManager && typeof window.AudioManager.playWarp === 'function') {
        window.AudioManager.playWarp();
      }
      this.showToast('🗝️ [숭실 비밀의 서고] 130년 역사의 비전이 잠든 비밀의 방으로 입장합니다.', 'success');
      this.engine.teleportTo(0, 'room_secret_history', 8 * 32, 14 * 32);
      return;
    }

    // 4가지 조건 검증:
    // 조건 1. 4대 전시관 모두 조사
    const vitrines = Array.isArray(this.playerData.historyVitrines)
      ? this.playerData.historyVitrines
      : (Array.isArray(this.playerData.historyClues) ? this.playerData.historyClues : [false, false, false, false]);
    const vitrinesCount = vitrines.filter(Boolean).length;
    const cond1Met = (vitrinesCount >= 4);

    // 조건 3. 갓준철에게 메시지 남기기 (6층 교무실 26번 책상 방명록)
    const studentId = this.playerData.studentId || '';
    let localJuncheolNote = '';
    if (studentId) {
      try {
        localJuncheolNote = localStorage.getItem('soongsil_juncheol_guestbook_' + studentId) || '';
      } catch (e) {}
    }
    const currentNote = (this.playerData && this.playerData.juncheolGuestbookNote) || localJuncheolNote || '';
    const cond3Met = (typeof currentNote === 'string' && currentNote.trim().length > 0);

    // 조건 4. 사명석 1개와 역사의 정수 5개 바치기
    const stoneCount = this.getItemCount('item_unyielding_stone');
    const essenceCount = this.getItemCount('item_history_essence');
    const cond4Met = (stoneCount >= 1 && essenceCount >= 5);

    // 사전 조건(조건 1, 3, 4) 미충족 시 현황 안내창 출력
    if (!cond1Met || !cond3Met || !cond4Met) {
      if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
        window.AudioManager.playSelect();
      }
      const status1 = cond1Met ? '✅ 완수 (4/4개 완료)' : `❌ 미완수 (${vitrinesCount}/4개 조사됨)`;
      const status2 = '🔒 봉인 중 (조건 1, 3, 4 충족 시 교훈 암호 입력 가능)';
      const status3 = cond3Met ? '✅ 완수' : '❌ 미완수';
      const status4 = cond4Met
        ? `✅ 완수 (사명석 ${stoneCount}/1개, 정수 ${essenceCount}/5개 보유)`
        : `❌ 미완수 (사명석 ${stoneCount}/1개, 정수 ${essenceCount}/5개 보유 중)`;

      this.showAlertDialog(
        `🔒 [숭실역사관 비밀의 방 결계 봉인]\n\n` +
        `단단한 서쪽 석벽 틈새에 고대 룬 결계가 서려 있습니다.\n` +
        `비밀의 방에 입장하려면 아래 4가지 사명의 조건을 모두 완수해야 합니다!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `[조건 1] 🏛️ 4대 전시관 모두 조사: ${status1}\n` +
        `[조건 2] 📜 숭실 교훈 암호 입력: ${status2}\n` +
        `[조건 3] ✍️ 가장 존경하는 선생님에게 메시지 남기기: ${status3}\n` +
        `[조건 4] 💎 결계 봉인 제물 바치기: ${status4}\n` +
        `   • 💎 꺾이지 않는 사명석 1개 (${stoneCount}/1)\n` +
        `   • 🏛️ 숭실 역사의 정수 5개 (${essenceCount}/5)`
      );
      return;
    }

    // 조건 1, 3, 4 충족 완료 -> 조건 2. 숭실 교훈 입력 프롬프트
    const doorPromptText =
      `4대 전시관 완벽 답사, 가장 존경하는 선생님 응원 메시지, 그리고 봉인 제물(사명석 1개, 역사의 정수 5개)이 모두 갖추어졌습니다!\n\n` +
      `비밀의 문을 열기 위해 숭실의 숭고한 교훈 문구를 입력하세요:\n\n` +
      `⚠️ [주의] 결계 해제 시 사명석 1개와 역사의 정수 5개가 제단에 바쳐집니다.\n` +
      `💡 힌트: 복도 중앙이나 교실 칠판 상단에 걸린 숭실의 교훈 액자를 확인해 보세요!`;
    const inputPw = (window.RPGDialog && typeof window.RPGDialog.prompt === 'function')
      ? await window.RPGDialog.prompt('✨ 숭실역사관 비밀의 방 결계 해제 의식', doorPromptText, '🗝️', { placeholder: '숭실 교훈 문구를 입력하세요', confirmText: '결계 해제', cancelText: '취소' })
      : prompt(`✨ [숭실역사관 비밀의 방 결계 해제 의식]\n\n${doorPromptText}`);

    if (inputPw === null) {
      return; // 취소 버튼 클릭 시 종료
    }

    const cleanInput = (inputPw || '').trim().replace(/\s+/g, '');
    if (cleanInput !== '참과사랑에사는사명인') {
      this.showAlertDialog(
        `❌ [결계 봉인 해제 실패]\n\n` +
        `입력하신 교훈 문구가 일치하지 않습니다.\n\n` +
        `💡 힌트: 복도 중앙이나 교실 칠판 상단에 걸린 숭실의 교훈 액자를 다시 확인해 보세요!`
      );
      return;
    }

    // 4가지 조건 모두 최종 달성!
    // 제물 공양 (아이템 소모)
    this.removeItem('item_unyielding_stone', 1);
    this.removeItem('item_history_essence', 5);

    // 영구 개방 플래그 저장
    this.playerData.secretHistoryRoomUnlocked = true;
    if (studentId) {
      try {
        localStorage.setItem('soongsil_secret_history_unlocked_' + studentId, 'true');
      } catch (e) {}
    }
    this.saveProgress(true);

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    this.showAlertDialog(
      `🎉 [숭실역사관 비밀의 방 결계 전면 해제!]\n\n` +
      `"참과 사랑에 사는 사명인의 정신과 선생님을 향한 진심이 공명하며,\n` +
      `굳게 닫혀 있던 서쪽 석벽이 열리고 비밀의 통로가 드러났습니다!"\n\n` +
      `💎 꺾이지 않는 사명석 1개와 🏛️ 숭실 역사의 정수 5개가 결계에 바쳐졌습니다.\n` +
      `이제부터 비밀의 방을 언제든 자유롭게 드나들 수 있습니다!`
    );

    this.showToast('🗝️ [비밀의 봉인 해제!] 숭실 130년 비밀의 서고에 입장합니다!', 'success');
    this.engine.teleportTo(0, 'room_secret_history', 8 * 32, 14 * 32);
  }

  async handleSecretHistoryChest() {
    if (!this.playerData) return;
    if (this.playerData.openedSecretHistoryChest) {
      this.showAlertDialog('✨ [숭실 고대 비전의 보물함]\n\n"이미 130년 역사의 비전이 담긴 전설의 보물을 모두 획득했습니다. 사명을 가슴에 품고 전진하세요!"');
      return;
    }

    // 비밀의 방에서 보상 획득을 위한 마지막 퀴즈 조건 5: 1897
    const chestPromptText =
      `비밀의 보물함을 열기 위한 마지막 5번째 조건입니다!\n\n` +
      `"평양 신양리에서 윌리엄 M. 베어드 박사에 의해 시작된 숭실학당!\n` +
      `숭실이 처음 창립된 역사적인 연도(4자리 숫자)를 입력하세요:"`;
    const quizAnswer = (window.RPGDialog && typeof window.RPGDialog.prompt === 'function')
      ? await window.RPGDialog.prompt('✨ 숭실 고대 비전의 보물함 개방 퀴즈', chestPromptText, '🎁', { placeholder: '창립 연도 4자리 숫자', inputMode: 'numeric', confirmText: '열기', cancelText: '취소' })
      : prompt(`✨ [숭실 고대 비전의 보물함 개방 퀴즈 (마지막 관문)]\n\n${chestPromptText}`);

    if (quizAnswer === null) return;

    if (quizAnswer.trim() !== '1897') {
      this.showAlertDialog(
        `❌ [보물함 봉인 해제 실패]\n\n` +
        `입력하신 연도 [${quizAnswer.trim()}]는 올바르지 않습니다.\n\n` +
        `숭실의 창립 연도 4자리를 다시 확인해보세요!`
      );
      return;
    }

    this.playerData.openedSecretHistoryChest = true;
    const studentId = this.playerData.studentId;
    if (studentId) {
      try {
        localStorage.setItem('soongsil_secret_history_chest_' + studentId, 'true');
      } catch (e) {}
    }

    // 보상 1: 골드 500 G
    this.addGold(500);

    // 보상 2: 경험치 500 EXP
    this.addExp(500);

    // 보상 3: 3티어 신발 획득 (🥉 청동 스파이크: 공+5, 방+5, 체+10, 질주 4.75)
    this.addItem('equip_bronze_shoes', '🥉 청동 스파이크', 1, '👟', {
      type: 'equipment',
      slot: 'shoes',
      requiredLevel: 5,
      stats: { atk: 5, def: 5, hp: 10 },
      effect: '3티어 신발 · 숭실 역사관 보물 (Lv.5 이상)'
    });

    this.recalcCombatStats();
    this.saveProgress(true);

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    this.showAlertDialog(
      `🎉 [비밀의 방 최종 관문 통과! 고대 보물함 개방]\n\n` +
      `"1897년 평양 창립의 역사를 증명하고 마침내 숭실 130년 역사의 비전을 손에 넣었습니다!"\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🪙 +500 G (골드 획득)\n` +
      `🌟 +500 EXP (경험치 획득)\n` +
      `👟 [3티어 신발] 🥉 청동 스파이크 획득!\n` +
      `   • 능력치: 공격력 +5, 방어력 +5, 체력 +10\n` +
      `   • 특수 효과: 질주(+18%) 활성화!\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━`
    );
    this.showToast('🎉 [보물함 개방!] 500 G, 500 EXP, 3티어 청동 스파이크를 획득했습니다!', 'success');
  }

  handleSecretHistoryBook(target) {
    const isFirst = (target && target.bookIndex === 1);
    if (isFirst) {
      this.showAlertDialog('📜 [숭실 독립운동 비화록 (평양편)]\n\n"1897년 평양 신양리에서 윌리엄 M. 베어드(W. M. Baird) 박사에 의해 설립된 숭실학당.\n일제의 신사참배 강요에 맞서 1938년 자진 폐교를 선택하며 민족의 신앙과 자주성을 지켜낸 불멸의 사명과 역사가 여기에 기록되어 있다."');
    } else {
      this.showAlertDialog(`📜 [숭실 130년 비전 사명록 (서울편)]\n\n"1954년 서울 상도동 언덕에서 재건되어 오늘에 이르기까지, 수많은 민족의 지도자와 애국지사를 배출한 숭실.\n\n'진리와 봉사(Truth & Service)'의 교훈 아래 배움과 모험을 이어가는 후배들을 축복하노라!"`);
    }
  }

  handleHistoryAltarInteraction() {
    if (this.craftingManager) {
      this.craftingManager.open('heritage');
    }
  }

  // 마스코트 숭실이 첫 대화 입학 축하 선물 이벤트
  handleMascotInteraction() {
    const giftKey = 'soongsil_gift_' + (this.playerData.studentId || 'default');
    const alreadyReceived = !!(this.playerData.hasReceivedSoongsilGift || localStorage.getItem(giftKey) === 'true');

    if (!alreadyReceived && !this.playerData.isTeacher) {
      this.openSoongsilGiftModal();
    } else {
      const page1 = `"멍멍! 안녕! 기본 이동과 상호작용 방법을 알려줄게! 🐾\n\n🎮 [이동 & 질주]\n• 키보드: WASD 또는 방향키 (Shift/B 1회 터치 시 3초 자동 질주)\n• 태블릿: 화면 왼쪽 아래 조이스틱 패드\n\n🟢 [상호작용 / 대화 / 입장]\n• 화면 우측 초록색 [SPACE] 버튼 터치 또는 Space 키\n• 문·책상·게시판·선생님·제단 앞에서 눌러봐!"`;
      const page2 = `⌨️ [키보드 단축키 안내]\n\n• [Enter] 채팅창 입력 · 전송  ·  [I] 가방  ·  [E] 장비창\n• [M] 캠퍼스 지도  ·  [G] 진행 매뉴얼  ·  [K] 백과사전\n• [V] 음소거  ·  [F] 전체화면 전환 (종료도 [F] 또는 버튼!)\n• [ESC] 창 닫기/취소  ·  퀴즈/전투: [1~4] 선택, [Enter] 다음 턴  ·  [Q] 브롤볼 스킬\n\n💡 제작은 7층 제작대·체육관 방송실·역사관 제단·100주년 언덕에서 직접 열 수 있어 멍!\n언제든 [G] 매뉴얼 → [⌨️ 조작법 & 단축키] 탭에서 다시 볼 수 있어!"`;
      if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
        window.RPGDialog.show('🐶 마스코트 숭실이 (1/2)', page1, '🐶');
        window.RPGDialog.show('🐶 마스코트 숭실이 (2/2)', page2, '⌨️');
      } else {
        alert(`${page1}\n\n${page2}`);
      }
    }
  }

  openSoongsilGiftModal() {
    const modal = document.getElementById('modal-soongsil-gift');
    if (modal) modal.classList.remove('hidden');
  }

  claimSoongsilGift(type) {
    let chosenItem = null;
    if (type === 'sword') {
      chosenItem = {
        id: 'equip_wood_sword',
        name: '나무검',
        icon: '🗡️',
        meta: { type: 'equipment', slot: 'weapon', stats: { atk: 15, def: 0, hp: 0 }, effect: '공격력 +15' }
      };
    } else if (type === 'armor') {
      chosenItem = {
        id: 'equip_wood_armor',
        name: '나무갑옷',
        icon: '🛡️',
        meta: { type: 'equipment', slot: 'armor', stats: { atk: 0, def: 12, hp: 15 }, effect: '방어력 +12, 체력 +15' }
      };
    } else if (type === 'helmet') {
      chosenItem = {
        id: 'equip_wood_helmet',
        name: '나무투구',
        icon: '🪖',
        meta: { type: 'equipment', slot: 'helmet', stats: { atk: 0, def: 8, hp: 25 }, effect: '방어력 +8, 체력 +25' }
      };
    }

    if (!chosenItem) return;

    this.addItem(chosenItem.id, chosenItem.name, 1, chosenItem.icon, chosenItem.meta);
    this.playerData.hasReceivedSoongsilGift = true;
    try {
      localStorage.setItem('soongsil_gift_' + (this.playerData.studentId || 'default'), 'true');
    } catch (e) {}
    this.saveProgress();

    const modal = document.getElementById('modal-soongsil-gift');
    if (modal) modal.classList.add('hidden');

    if (window.AudioManager) window.AudioManager.playFanfare();

    this.showAlertDialog(
      `🎉 [숭실이의 입학 축하 선물 지급 완료!]\n\n숭실이가 준 [${chosenItem.icon} ${chosenItem.name}]을(를) 받았습니다!\n\n🎒 가방([I])을 열어 터치하면 즉시 장착해 공격력/방어력을 올릴 수 있어 멍!\n💡 단축키 팁: 가방[I] · 장비창[E] · 지도[M] · 매뉴얼[G] · 백과사전[K] · 전체화면[F] (궁금하면 나한테 다시 말 걸어 멍!)`
    );
  }

  initModals() {
    const checkIsTeacher = document.getElementById('check-is-teacher');
    const teacherPwdField = document.getElementById('teacher-pwd-field');
    const studentCustomBox = document.getElementById('student-customization-box');
    const groupStudentId = document.getElementById('group-student-id');
    const groupStudentNickname = document.getElementById('group-student-nickname');
    const teacherNoticeBanner = document.getElementById('teacher-notice-banner');
    const teacherPwdInput = document.getElementById('input-teacher-pwd');

    if (checkIsTeacher && teacherPwdField) {
      checkIsTeacher.addEventListener('change', () => {
        if (checkIsTeacher.checked) {
          teacherPwdField.classList.remove('hidden');
          if (teacherNoticeBanner) teacherNoticeBanner.classList.remove('hidden');
          if (groupStudentId) groupStudentId.style.display = 'none';
          if (groupStudentNickname) groupStudentNickname.style.display = 'none';
          if (studentCustomBox) studentCustomBox.style.display = 'none';
          if (teacherPwdInput) {
            teacherPwdInput.focus();
            teacherPwdInput.select();
          }
        } else {
          teacherPwdField.classList.add('hidden');
          if (teacherNoticeBanner) teacherNoticeBanner.classList.add('hidden');
          if (groupStudentId) groupStudentId.style.display = 'flex';
          if (groupStudentNickname) groupStudentNickname.style.display = 'flex';
          if (studentCustomBox) studentCustomBox.style.display = 'block';
        }
        this.updateAuthModeUI();
      });
    }

    // Enter 키로 즉시 게임 시작
    const handleLoginEnter = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const startBtn = document.getElementById('btn-start-game');
        if (startBtn) startBtn.click();
      }
    };
    if (teacherPwdInput) teacherPwdInput.addEventListener('keydown', handleLoginEnter);
    const studentEmailInput = document.getElementById('input-student-email');
    if (studentEmailInput) {
      studentEmailInput.addEventListener('blur', () => {
        const domain = (this.allowedEmailDomain || 'senedu.kr').toLowerCase();
        const suffix = '@' + domain;
        const val = studentEmailInput.value.trim();
        if (val.toLowerCase().endsWith(suffix)) {
          studentEmailInput.value = val.slice(0, -suffix.length);
        }
      });
      studentEmailInput.addEventListener('keydown', handleLoginEnter);
    }
    const studentPinInput = document.getElementById('input-student-pin');
    const studentPinToggleBtn = document.getElementById('btn-toggle-student-pin');
    const setStudentPinVisible = (visible) => {
      if (!studentPinInput) return;
      studentPinInput.type = visible ? 'text' : 'password';
      if (studentPinToggleBtn) {
        studentPinToggleBtn.innerText = visible ? '🙈 숨김' : '👁️ 보기';
        studentPinToggleBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
        studentPinToggleBtn.classList.toggle('is-visible', !!visible);
      }
    };
    if (studentPinInput) {
      studentPinInput.addEventListener('input', () => {
        studentPinInput.value = studentPinInput.value.replace(/\D/g, '').slice(0, 4);
      });
      studentPinInput.addEventListener('keydown', handleLoginEnter);
    }
    if (studentPinToggleBtn && studentPinInput) {
      studentPinToggleBtn.addEventListener('click', () => {
        const nextVisible = studentPinInput.type === 'password';
        setStudentPinVisible(nextVisible);
        studentPinInput.focus();
      });
    }

    // 캐릭터 커스터마이징 (머리색 3종, 옷 색상 3종 & 실시간 미리보기)
    let selectedHair = 'black';
    let selectedOutfit = 'red';

    const previewCanvas = document.getElementById('custom-char-preview');
    const updatePreview = () => {
      try {
        if (!previewCanvas || !this.engine) return;
        const ctx = previewCanvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        // Soft round shadow at the feet
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        if (ctx.ellipse) {
          ctx.ellipse(28, 67, 18, 5, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(28, 67, 12, 0, Math.PI * 2);
        }
        ctx.fill();

        // Draw crisp character sprite (48x64)
        const spr = this.engine.getCharacterSprite({
          dir: 'down',
          frame: 0,
          teacher: false,
          hairColor: selectedHair,
          outfitColor: selectedOutfit,
          blink: false,
          ko: false,
          gear: {}
        });
        if (spr) {
          ctx.drawImage(spr, 4, 5);
        }
      } catch (err) {
        console.warn('Character preview render warning:', err);
      }
    };

    const hairGroup = document.getElementById('hair-color-options');
    if (hairGroup) {
      hairGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-custom-pill');
        if (!btn) return;
        hairGroup.querySelectorAll('.btn-custom-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedHair = btn.dataset.hair || 'black';
        updatePreview();
      });
    }

    const outfitGroup = document.getElementById('outfit-color-options');
    if (outfitGroup) {
      outfitGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-custom-pill');
        if (!btn) return;
        outfitGroup.querySelectorAll('.btn-custom-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedOutfit = btn.dataset.outfit || 'red';
        updatePreview();
      });
    }

    // 학생 마지막 학번 및 세이브 데이터 자동 완성 (서버 + 로컬 동기화)
    const studentIdInput = document.getElementById('input-student-id');
    const syncBadge = document.getElementById('student-id-sync-badge');

    const syncStudentIdUI = async (sId) => {
      sId = (sId || '').trim();
      if (!sId || sId === '교사' || sId.length < 2) {
        if (syncBadge) syncBadge.innerHTML = '';
        return;
      }
      if (syncBadge) {
        syncBadge.innerHTML = `<span style="color:#94a3b8;">🔍 서버 연동 상태 확인 중...</span>`;
      }
      const saved = await this.getBestProgress(sId);
      if (saved) {
        if (saved.name) {
          const nicknameInput = document.getElementById('input-nickname');
          if (nicknameInput) nicknameInput.value = saved.name;
        }
        if (saved.hairColor && hairGroup) {
          selectedHair = saved.hairColor;
          hairGroup.querySelectorAll('.btn-custom-pill').forEach(b => {
            b.classList.toggle('active', b.dataset.hair === selectedHair);
          });
        }
        if (saved.outfitColor && outfitGroup) {
          selectedOutfit = saved.outfitColor;
          outfitGroup.querySelectorAll('.btn-custom-pill').forEach(b => {
            b.classList.toggle('active', b.dataset.outfit === selectedOutfit);
          });
        }
        updatePreview();
        if (syncBadge) {
          const saveDateStr = saved.updatedAt ? new Date(saved.updatedAt).toLocaleDateString() : '최근';
          const pinTag = saved.hasPinSet ? ' · 🔐 PIN 설정됨' : ' · 🔓 PIN 미설정';
          syncBadge.innerHTML = `<span style="color:#4ade80; font-weight:700;">✨ [누적 세이브 확인] Lv.${saved.level || 1} ${this.escapeHtml(saved.name || '')} · ${saved.gold || 0}G (${saveDateStr}${pinTag})</span>`;
        }
        const pinBadge = document.getElementById('student-pin-mode-badge');
        if (pinBadge) {
          if (saved.hasPinSet) {
            pinBadge.innerHTML = `<span style="color:#38bdf8;">🔐 기존 계정의 4자리 PIN을 입력해 주세요. (분실 시 선생님께 PIN 초기화 요청)</span>`;
          } else {
            pinBadge.innerHTML = `<span style="color:#fde047;">🔓 PIN 미설정/초기화 상태: 앞으로 사용할 숫자 4자리 PIN을 입력해 등록하세요!</span>`;
          }
        }
      } else {
        if (syncBadge) {
          syncBadge.innerHTML = `<span style="color:#93c5fd;">🔐 학번·이름·이메일·4자리 PIN 입력 후 [입장하기]를 눌러주세요.</span>`;
        }
        const pinBadge = document.getElementById('student-pin-mode-badge');
        if (pinBadge) {
          pinBadge.innerHTML = `<span style="color:#94a3b8;">🔑 처음 접속이면 입력한 4자리 숫자가 비밀번호로 저장되고, 기존 학생은 본인 PIN으로 로그인됩니다.</span>`;
        }
      }
    };
    this._syncStudentIdUI = syncStudentIdUI;

    if (studentIdInput) {
      studentIdInput.addEventListener('blur', () => syncStudentIdUI(studentIdInput.value));
      studentIdInput.addEventListener('input', () => {
        const val = studentIdInput.value.trim();
        if (val.length >= 4) {
          syncStudentIdUI(val);
        }
      });
      studentIdInput.addEventListener('keydown', handleLoginEnter);
    }

    const nicknameInput = document.getElementById('input-nickname');
    if (nicknameInput) {
      nicknameInput.addEventListener('keydown', handleLoginEnter);
    }

    try {
      const lastStudentId = localStorage.getItem('soongsil_last_student_id');
      if (lastStudentId) {
        if (studentIdInput) studentIdInput.value = lastStudentId;
        syncStudentIdUI(lastStudentId);
      }
      const lastEmail = localStorage.getItem('soongsil_last_student_email');
      if (lastEmail && studentEmailInput && !studentEmailInput.value) {
        const domain = this.allowedEmailDomain || 'senedu.kr';
        const suffix = '@' + domain.toLowerCase();
        studentEmailInput.value = lastEmail.toLowerCase().endsWith(suffix)
          ? lastEmail.slice(0, -suffix.length)
          : lastEmail;
      }
    } catch (e) {
      console.warn('LocalStorage access warning:', e);
    }

    // 초기 캐릭터 실시간 미리보기 렌더링 (안정적인 렌더링을 위해 즉시 및 지연 렌더링 보장)
    updatePreview();
    setTimeout(updatePreview, 60);
    setTimeout(updatePreview, 250);

    // 🚀 버전 갱신에 따른 1회성 자동 로컬스토리지 정리 (학생 데이터 일괄 초기화 요청 반영)
    try {
      const PURGE_KEY = 'soongsil_storage_purge_v215';
      if (!localStorage.getItem(PURGE_KEY)) {
        const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('soongsil_'));
        keysToRemove.forEach(k => localStorage.removeItem(k));
        localStorage.setItem(PURGE_KEY, 'done');
        console.log('[Storage] Automatically purged old local student data for clean v215 start.');
      }
    } catch (e) {}

    document.getElementById('btn-start-game').addEventListener('click', async () => {
      if (this._isLoggingIn) return;
      this._isLoggingIn = true;
      const startBtn = document.getElementById('btn-start-game');

      try {
        const checkFs = document.getElementById('check-auto-fullscreen');
        if (checkFs && checkFs.checked) {
          this.requestFullscreenSafe();
        }

        const pwdInput = document.getElementById('input-teacher-pwd');
        const enteredPwd = (pwdInput ? pwdInput.value : '').trim();
        // 교사 체크박스 활성화 또는 교사 암호 입력 시 교사 접속 검증 (평문 비밀번호는 서버 API로만 검증)
        const isTeacher = (checkIsTeacher && checkIsTeacher.checked) || (enteredPwd.length > 0);
        let name = document.getElementById('input-nickname').value.trim();
        let studentId = document.getElementById('input-student-id').value.trim();
        const grade = parseInt(document.querySelector('input[name="server-grade"]:checked').value) || 1;

        if (!isTeacher) {
          if (startBtn) {
            startBtn.disabled = true;
            startBtn.innerText = '🔐 로그인 확인 중...';
          }
          try {
            const gateRes = await fetch('/api/server-status', { method: 'GET', cache: 'no-store' });
            if (gateRes.ok) {
              this.isServerOnline = true;
              const gateData = await gateRes.json();
              if (gateData && typeof gateData.isOpen === 'boolean') {
                this.onServerStateSync(gateData);
              }
            }
          } catch (_) {}
        }

        if (!this.isServerOnline && !isTeacher) {
          const proceed = await this.confirmGameDialog(
            '서버 연결 지연',
            '현재 서버 응답이 지연되거나 오프라인 상태입니다.\n\n계속 입장하시겠습니까?',
            '⚠️',
            '계속 입장',
            '취소'
          );
          if (!proceed) return;
        }

        // 🔒 Server Gate Check: Block students when server is closed
        if (!this.isServerOpen && !isTeacher) {
          const msg = '⚠️ [서버 점검 및 수업 대기 안내]\n\n' + (this.serverClosedMessage || '지금은 서버 점검 및 수업 준비 중입니다.\n선생님께서 서버를 개방하실 때까지 잠시 대기해주세요!');
          this.showAlertDialog(msg);
          return;
        }

        if (isTeacher) {
          let verifiedToken = '';
          let verifiedOffline = false;
          let hadTransientError = false;
          const maxAttempts = 5;
          const retryDelays = [2000, 3500, 5000, 6500];

          if (startBtn) {
            startBtn.disabled = true;
            startBtn.innerText = '🔐 교사 인증 중...';
          }

          for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
            const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;
            try {
              const authRes = await fetch('/api/teacher-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: enteredPwd }),
                signal: controller ? controller.signal : undefined
              });
              if (authRes.ok) {
                const authData = await authRes.json().catch(() => ({}));
                verifiedToken = (authData && authData.token) || '';
                this.isServerOnline = true;
                break;
              }
              if (authRes.status === 401) {
                this.showAlertDialog('🔒 교사 인증 암호가 일치하지 않습니다.');
                if (pwdInput) {
                  pwdInput.focus();
                  pwdInput.select();
                }
                return;
              }
              if (authRes.status >= 500 || authRes.status === 429) {
                hadTransientError = true;
              } else {
                this.showAlertDialog('🔒 교사 인증 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
                if (pwdInput) {
                  pwdInput.focus();
                  pwdInput.select();
                }
                return;
              }
            } catch (_) {
              hadTransientError = true;
            } finally {
              if (timeoutId) clearTimeout(timeoutId);
            }

            if (attempt < maxAttempts) {
              if (startBtn) {
                startBtn.innerText = `⏳ 서버 기동 대기 중... (${attempt}/${maxAttempts - 1} 재시도)`;
              }
              await new Promise(resolve => setTimeout(resolve, retryDelays[attempt - 1] || 3000));
            }
          }

          if (!verifiedToken) {
            // Render 콜드 스타트 지연/오프라인 시 SHA-256 다이제스트로 로컬 확인 (평문 미보관)
            verifiedOffline = await this.verifyTeacherPasswordOffline(enteredPwd);
            if (verifiedOffline) {
              if (typeof this.showToast === 'function') {
                this.showToast('⏳ 서버가 깨어나는 중입니다. 연결되면 자동으로 동기화됩니다.', 'info');
              }
            } else if (hadTransientError) {
              this.showAlertDialog('⏳ 학교 서버를 준비하는 중입니다.\n10~20초 후 다시 [입장하기]를 눌러 주세요. (또는 암호를 확인해 주세요)');
              if (pwdInput) pwdInput.focus();
              return;
            } else {
              this.showAlertDialog('🔒 교사 인증 암호가 일치하지 않습니다.');
              if (pwdInput) {
                pwdInput.focus();
                pwdInput.select();
              }
              return;
            }
          }

        // 교사 계정 접속: 학번과 이름을 완전히 무시하고 마스터 프로필('교사', '갓준철') 적용
        name = '갓준철';
        studentId = '교사';

        this.playerData.isTeacher = true;
        this.playerData.teacherToken = verifiedToken;
        this.playerData.teacherPwd = verifiedOffline ? enteredPwd : '';
        this.playerData.baseHp = 9999;
        this.playerData.hp = 9999;
        this.playerData.maxHp = 9999;
        this.playerData.baseAtk = 9999;
        this.playerData.atk = 9999;
        this.playerData.baseDef = 9999;
        this.playerData.def = 9999;
        this.playerData.gold = 999999;

        // 교사에게 구현된 모든 아이템 9999개씩 지급!
        this.playerData.inventory = [];
        for (const [key, itemInfo] of Object.entries(ALL_GAME_ITEMS)) {
          this.addItem(key, itemInfo.name, 9999, itemInfo.icon, itemInfo.meta);
        }

        this.engine.player.isTeacher = true;
        this.engine.player.hasRunningShoes = true;
        this.engine.player.speed = 4.0; // 교사 기본 이동속도 4.0 (Shift 시 7.6)
        this.engine.player.name = name;
        this.playerData.teacherAuraEnabled = true;
        this.playerData.teacherGroundAuraEnabled = true;
        this.playerData.teacherAuraStyle = 'teacher';
        this.playerData.teacherGroundAuraStyle = 'teacher';
        this.engine.player.magicGemAura = true;
        this.engine.player.magicGemGroundAura = true;
        this.engine.player.teacherAuraStyle = 'teacher';
        this.engine.player.teacherGroundAuraStyle = 'teacher';

        const gmPanel = document.getElementById('gm-panel');
        if (gmPanel) gmPanel.classList.remove('hidden');
      } else {
        // 일반 학생 접속: 학번/이름 + (@senedu.kr 이메일 + 4자리 PIN 또는 비상 모드) 검증
        const emailInput = document.getElementById('input-student-email');
        const pinInput = document.getElementById('input-student-pin');
        const domain = this.allowedEmailDomain || 'senedu.kr';
        const rawEmailInput = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const emailVal = rawEmailInput
          ? (rawEmailInput.includes('@') ? rawEmailInput : `${rawEmailInput}@${domain}`)
          : '';
        const pinVal = pinInput ? pinInput.value.trim() : '';

        if (!studentId) {
          this.showAlertDialog('학번을 입력해 주세요! (예: 10101)');
          document.getElementById('input-student-id').focus();
          return;
        }
        if (!name) {
          this.showAlertDialog('이름을 입력해 주세요! (예: 홍길동)');
          document.getElementById('input-nickname').focus();
          return;
        }

        const shouldUsePinAuth = !this.allowEmergencyStudentLogin || rawEmailInput.length > 0 || pinVal.length > 0;
        if (shouldUsePinAuth) {
          if (!rawEmailInput || !emailVal.endsWith('@' + domain) || emailVal.startsWith('@')) {
            this.showAlertDialog(`@${domain} 학교 이메일 아이디를 정확히 입력해 주세요! (예: hong123)`);
            if (emailInput) emailInput.focus();
            return;
          }
          if (!/^\d{4}$/.test(pinVal)) {
            this.showAlertDialog('4자리 숫자 PIN을 입력해 주세요! (예: 1234)');
            if (pinInput) pinInput.focus();
            return;
          }
          try {
            const authRes = await fetch('/api/auth/student-login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                studentId,
                name,
                email: emailVal,
                pin: pinVal,
                hairColor: selectedHair,
                outfitColor: selectedOutfit
              })
            });
            const authData = await authRes.json();
            if (!authRes.ok || !authData || !authData.success) {
              if (authData && authData.serverClosed) {
                this.isServerOpen = false;
                this.serverClosedMessage = authData.error || '';
                this.updateServerGateUI();
              }
              this.showAlertDialog((authData && authData.error) || '학생 로그인 인증에 실패했습니다.');
              return;
            }
            this.playerData.studentAuthToken = authData.studentAuthToken || '';
            try { localStorage.setItem('soongsil_last_student_email', emailVal); } catch (e) {}
          } catch (authErr) {
            this.showAlertDialog('지금은 학교 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
            return;
          }
        } else {
          // 임시 비상 로그인 모드 (이메일/PIN 생략 시)
          if (this.isServerOnline) {
            try {
              const emRes = await fetch('/api/auth/emergency-student', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentId, name })
              });
              const emData = await emRes.json();
              if (!emRes.ok || !emData || !emData.success) {
                if (emData && emData.serverClosed) {
                  this.isServerOpen = false;
                  this.serverClosedMessage = emData.error || '';
                  this.updateServerGateUI();
                }
                this.showAlertDialog((emData && emData.error) || '입장에 실패했습니다. 학번과 이름을 다시 확인해 주세요.');
                return;
              }
              this.playerData.studentAuthToken = emData.studentAuthToken || '';
            } catch (emErr) {
              this.playerData.studentAuthToken = '';
            }
          } else {
            this.playerData.studentAuthToken = '';
          }
        }

        this.playerData.isTeacher = false;
        this.playerData.teacherPwd = '';
        this.engine.player.isTeacher = false;
        const gmPanel = document.getElementById('gm-panel');
        if (gmPanel) gmPanel.classList.add('hidden');

        // 이전 테스트 잔여 글로벌 플래그 초기화 (학생별 개별 계정 검증 보장)
        try {
          localStorage.removeItem('soongsil_first_boss_cleared_global');
          localStorage.removeItem('soongsil_dragon_cleared_global');
          localStorage.removeItem('soongsil_cerberus_cleared_global');
        } catch (e) {}

        // 학생 세이브 데이터 복구 (서버 & 로컬 이중 동기화)
        if (startBtn) {
          startBtn.disabled = true;
          startBtn.innerText = '🎒 학습 기록 불러오는 중...';
        }
        setStudentPinVisible(false);
        const saved = await this.getBestProgress(studentId);
        if (saved) {
          name = saved.name || name;
          this.playerData.level = saved.level || 1;
          this.playerData.exp = saved.exp || 0;
          this.playerData.gold = saved.gold !== undefined ? saved.gold : 10;
          this.playerData.baseHp = saved.baseHp || 100;
          if (saved.hp !== undefined && saved.hp !== null) {
            this.playerData.hp = Math.max(0, Math.min(saved.maxHp || 9999, saved.hp));
          } else {
            this.playerData.hp = saved.baseHp || 100;
          }
          this.playerData.isFallen = !!(saved.isFallen || this.playerData.hp <= 0);
          if (this.engine && this.engine.player) {
            this.engine.player.isFallen = this.playerData.isFallen;
          }
          this.playerData.baseAtk = saved.baseAtk || 10;
          this.playerData.baseDef = saved.baseDef || 2;
          this.playerData.inventory = Array.isArray(saved.inventory) ? saved.inventory : [];
          this.playerData.equipment = saved.equipment || { weapon: null, helmet: null, armor: null, shoes: null, accessory: null, accessory2: null };
          if (!('shoes' in this.playerData.equipment)) {
            this.playerData.equipment.shoes = null;
          }
          if (!('accessory2' in this.playerData.equipment)) {
            this.playerData.equipment.accessory2 = null;
          }
          this.playerData.isAccessory2Unlocked = !!saved.isAccessory2Unlocked;
          this.playerData.ownedCostumes = Array.isArray(saved.ownedCostumes) ? [...saved.ownedCostumes] : [];
          this.playerData.equippedCostume = (saved.equippedCostume && typeof saved.equippedCostume === 'object')
            ? { head: saved.equippedCostume.head || null, outfit: saved.equippedCostume.outfit || null }
            : { head: null, outfit: null };
          this.playerData.hasMagicGemAura = !!saved.hasMagicGemAura;
          this.playerData.magicGemAuraEnabled = saved.hasMagicGemAura
            ? (saved.magicGemAuraEnabled !== undefined ? !!saved.magicGemAuraEnabled : true)
            : false;
          this.playerData.magicGemGroundAuraEnabled = saved.hasMagicGemAura
            ? (saved.magicGemGroundAuraEnabled !== undefined ? !!saved.magicGemGroundAuraEnabled : true)
            : false;
          this.playerData.weaponEnhancements = (saved.weaponEnhancements && typeof saved.weaponEnhancements === 'object')
            ? {
                equip_immortal_blade: Math.max(0, Math.min(9, Math.floor(Number(saved.weaponEnhancements.equip_immortal_blade) || 0))),
                equip_omr_wand: Math.max(0, Math.min(9, Math.floor(Number(saved.weaponEnhancements.equip_omr_wand) || 0)))
              }
            : { equip_immortal_blade: 0, equip_omr_wand: 0 };
          this.playerData.alchemyDaily = (saved.alchemyDaily && typeof saved.alchemyDaily === 'object')
            ? saved.alchemyDaily
            : null;

          // Filter out deleted items (용의 심장, 아이스 물약, 백호 수호 부적, 고목의 핵, 종강의 황금 월계관)
          const DELETED_IDS = ['item_dragon_heart', 'item_ice_potion', 'equip_tiger_amulet', 'item_golem_core', 'equip_laurel_crown'];
          this.playerData.inventory = (this.playerData.inventory || []).filter(i => i && !DELETED_IDS.includes(i.item));
          if (this.playerData.equipment) {
            for (const sKey of Object.keys(this.playerData.equipment)) {
              if (this.playerData.equipment[sKey] && DELETED_IDS.includes(this.playerData.equipment[sKey].item)) {
                this.playerData.equipment[sKey] = null;
              }
            }
          }
          if (saved.hairColor) selectedHair = saved.hairColor;
          if (saved.outfitColor) selectedOutfit = saved.outfitColor;
          this.playerData.hasReceivedSoongsilGift = !!(saved.hasReceivedSoongsilGift || (studentId && localStorage.getItem('soongsil_gift_' + studentId) === 'true'));
          this.playerData.hasTalkedGraduate = !!(saved.hasTalkedGraduate || (studentId && localStorage.getItem('soongsil_talked_graduate_' + studentId) === 'true'));
          this.playerData.hasOpenedSecretLocker = !!(saved.hasOpenedSecretLocker || (studentId && localStorage.getItem('soongsil_secret_locker_' + studentId) === 'true'));
          this.playerData.hasCheckedMirror = !!(saved.hasCheckedMirror || (studentId && localStorage.getItem('soongsil_mirror_' + studentId) === 'true'));
          this.playerData.hasOpenedLostBox = !!(saved.hasOpenedLostBox || (studentId && localStorage.getItem('soongsil_lost_box_' + studentId) === 'true'));
          this.playerData.hasCheckedSchoolBus = !!(saved.hasCheckedSchoolBus || (studentId && localStorage.getItem('soongsil_bus_egg_' + studentId) === 'true'));
          this.playerData.hasShockedEVCharger = !!(saved.hasShockedEVCharger || (studentId && localStorage.getItem('soongsil_ev_egg_' + studentId) === 'true'));
          this.playerData.hasClearedPEJump = !!(saved.hasClearedPEJump || (studentId && localStorage.getItem('soongsil_pe_jump_' + studentId) === 'true'));
          this.playerData.healthCabinetClaimed = !!(saved.healthCabinetClaimed || (studentId && localStorage.getItem('soongsil_health_cabinet_' + studentId) === 'true'));
          this.playerData.hasReadDevNote = !!(saved.hasReadDevNote || saved.hasReadDevNote1 || (studentId && localStorage.getItem('soongsil_dev_note_1_' + studentId) === 'true'));
          this.playerData.hasReadDevNote1 = this.playerData.hasReadDevNote;
          this.playerData.hasReadDevNote2 = !!(saved.hasReadDevNote2 || (studentId && localStorage.getItem('soongsil_dev_note_2_' + studentId) === 'true'));
          this.playerData.hasReadDevNote3 = !!(saved.hasReadDevNote3 || (studentId && localStorage.getItem('soongsil_dev_note_3_' + studentId) === 'true'));
          this.playerData.hasReadDevNote4 = !!(saved.hasReadDevNote4 || (studentId && localStorage.getItem('soongsil_dev_note_4_' + studentId) === 'true'));
          this.playerData.hasReadDevNote5 = !!(saved.hasReadDevNote5 || (studentId && localStorage.getItem('soongsil_dev_note_5_' + studentId) === 'true'));
          this.playerData.hasReadDevNote7 = !!(saved.hasReadDevNote7 || (studentId && localStorage.getItem('soongsil_dev_note_7_' + studentId) === 'true'));
          this.playerData.hasReadDevNote8 = !!(saved.hasReadDevNote8 || (studentId && localStorage.getItem('soongsil_dev_note_8_' + studentId) === 'true'));
          this.playerData.hasReadDevNoteLibrary = !!(saved.hasReadDevNoteLibrary || (studentId && localStorage.getItem('soongsil_dev_note_library_' + studentId) === 'true'));
          this.playerData.hasOpenedTimeCapsule = !!(saved.hasOpenedTimeCapsule || (studentId && localStorage.getItem('soongsil_time_capsule_opened_' + studentId) === 'true'));
          this.playerData.timeCapsuleUnlocked = !!(saved.timeCapsuleUnlocked || this.playerData.hasOpenedTimeCapsule);
          this.playerData.timeCapsuleRewardClaimed = !!(saved.timeCapsuleRewardClaimed || (studentId && localStorage.getItem('soongsil_time_capsule_claimed_' + studentId) === 'true'));
          this.playerData.timeCapsuleClues = Array.isArray(saved.timeCapsuleClues) ? saved.timeCapsuleClues : [false, false, false, false];
          this.playerData.timeCapsuleStarted = !!(saved.timeCapsuleStarted || this.playerData.hasOpenedTimeCapsule || this.playerData.timeCapsuleClues.some(Boolean) || (studentId && localStorage.getItem('soongsil_time_capsule_started_' + studentId) === 'true'));
          this.playerData.virtuePhysiqueDone = !!saved.virtuePhysiqueDone;
          this.playerData.virtueMannerDone = !!saved.virtueMannerDone;
          this.playerData.virtueWisdomDone = !!saved.virtueWisdomDone;
          this.playerData.virtueWisdomLibrary = !!saved.virtueWisdomLibrary;
          this.playerData.virtueWisdomMuseum = !!saved.virtueWisdomMuseum;
          this.playerData.virtuesQuestCompleted = !!saved.virtuesQuestCompleted;
          this.playerData.hasClearedFirstBoss = !!(saved.hasClearedFirstBoss || (studentId && localStorage.getItem('soongsil_first_boss_cleared_' + studentId) === 'true'));
          this.playerData.hasClearedDragonRaid = !!(saved.hasClearedDragonRaid || (studentId && localStorage.getItem('soongsil_dragon_cleared_' + studentId) === 'true'));
          this.playerData.hasClearedCerberusRaid = !!(saved.hasClearedCerberusRaid || (studentId && localStorage.getItem('soongsil_cerberus_cleared_' + studentId) === 'true'));
          this.playerData.hasClearedFinalGodRaid = !!(saved.hasClearedFinalGodRaid || (studentId && localStorage.getItem('soongsil_final_god_cleared_' + studentId) === 'true'));
          this.playerData.hasClearedMemorialMidBoss = !!(saved.hasClearedMemorialMidBoss || (Array.isArray(saved.titles) && (saved.titles.includes('🏛️ 백년의 수호자') || saved.titles.includes('title_centennial_guardian'))));
          this.playerData.hasClearedClass704 = !!(saved.hasClearedClass704 || (studentId && localStorage.getItem('soongsil_class704_cleared_' + studentId) === 'true'));
          this.playerData.job = saved.job || (studentId ? localStorage.getItem('soongsil_job_' + studentId) : null) || null;
          if (this.playerData.job === 'wrestler' || this.playerData.job === 'guardian' || this.playerData.job === 'mentor') {
            this.playerData.job = 'fighter';
          } else if (this.playerData.job === 'scout' || this.playerData.job === 'artist') {
            this.playerData.job = null;
          }
          this.playerData.hasEscapedCareerRoom = !!(saved.hasEscapedCareerRoom || (studentId && localStorage.getItem('soongsil_career_escaped_' + studentId) === 'true'));
          this.playerData.careerClues = Array.isArray(saved.careerClues) ? saved.careerClues : [false, false, false, false, false, false];
          if (!this.playerData.careerClues.some(Boolean) && studentId) {
            try {
              const localClues = localStorage.getItem('soongsil_career_clues_' + studentId);
              if (localClues) this.playerData.careerClues = JSON.parse(localClues);
            } catch (e) {}
          }
          this.playerData.historyVitrines = Array.isArray(saved.historyVitrines) ? saved.historyVitrines : [false, false, false, false];
          this.playerData.solvedMoralQuestionIds = Array.isArray(saved.solvedMoralQuestionIds) ? saved.solvedMoralQuestionIds : [];
          if (this.playerData.solvedMoralQuestionIds.length === 0 && studentId) {
            try {
              const localSolved = localStorage.getItem('soongsil_class704_solved_' + studentId);
              if (localSolved) this.playerData.solvedMoralQuestionIds = JSON.parse(localSolved);
            } catch (e) {}
          }
          const LEGACY_TITLE_MAP = {
            '🩺 생명을 살리는 의사': '🩺 수호의 메딕',
            '💻 미래를 코딩하는 엔지니어': '⚡ 질주의 러너',
            '🔬 진리를 밝히는 연구원': '📚 지혜의 스칼라',
            '🔭 미래를 여는 과학자': '🪙 황금의 뱅커',
            '🎨 영감을 주는 디자이너': null,
            '🍀 행운의 스카우트': null,
            '🤝 마음을 보듬는 멘토': '🥊 불패의 파이터',
            '🛡️ 철벽의 가디언': '🥊 불패의 파이터',
            '🤼 투지의 레슬러': '🥊 불패의 파이터'
          };
          this.playerData.titles = Array.isArray(saved.titles)
            ? [...new Set(saved.titles.map(t => (t in LEGACY_TITLE_MAP ? LEGACY_TITLE_MAP[t] : t)).filter(Boolean))]
            : [];
          this.playerData.equippedTitle = saved.equippedTitle
            ? (saved.equippedTitle in LEGACY_TITLE_MAP ? LEGACY_TITLE_MAP[saved.equippedTitle] : saved.equippedTitle)
            : null;
          this.playerData.quests = (saved.quests && typeof saved.quests === 'object') ? saved.quests : {};
          if (Object.keys(this.playerData.quests).length === 0 && studentId) {
            try {
              const localQuests = localStorage.getItem('soongsil_quests_' + studentId);
              if (localQuests) this.playerData.quests = JSON.parse(localQuests);
            } catch (e) {}
          }
          this.playerData.secretHistoryRoomUnlocked = !!saved.secretHistoryRoomUnlocked;
          if (!this.playerData.secretHistoryRoomUnlocked && studentId) {
            this.playerData.secretHistoryRoomUnlocked = (localStorage.getItem('soongsil_secret_history_unlocked_' + studentId) === 'true');
          }
          this.playerData.openedSecretHistoryChest = !!saved.openedSecretHistoryChest;
          if (!this.playerData.openedSecretHistoryChest && studentId) {
            this.playerData.openedSecretHistoryChest = (localStorage.getItem('soongsil_secret_history_chest_' + studentId) === 'true');
          }
          this.playerData.hiddenQuestCareer1 = saved.hiddenQuestCareer1 || (studentId ? localStorage.getItem('soongsil_hidden_career_1_' + studentId) : null) || null;
          this.playerData.hasHangangwooBookmark = !!(saved.hasHangangwooBookmark || (studentId && localStorage.getItem('soongsil_hangangwoo_bookmark_' + studentId) === 'true'));
          this.playerData.hiddenQuestCareer2 = saved.hiddenQuestCareer2 || (studentId ? localStorage.getItem('soongsil_hidden_career_2_' + studentId) : null) || null;
          this.playerData.uphillTopRecords = Array.isArray(saved.uphillTopRecords) ? saved.uphillTopRecords : [];
          this.playerData.uphillBestTime = saved.uphillBestTime || null;
          this.playerData.uphillCleared = !!(saved.uphillCleared || (studentId && localStorage.getItem('soongsil_uphill_cleared_' + studentId) === 'true'));
          this.playerData.visitedBookshelves = Array.isArray(saved.visitedBookshelves) ? saved.visitedBookshelves : [];
          this.playerData.juncheolGuestbookNote = saved.juncheolGuestbookNote || (studentId ? (localStorage.getItem('soongsil_juncheol_guestbook_' + studentId) || localStorage.getItem('soongsil_juncheol_note_' + studentId)) : '') || '';
          this.playerData.acidRainBestScore = Math.max(0, Number(saved.acidRainBestScore) || 0, Number(this.playerData.quests && this.playerData.quests.quest_okchohan_social && this.playerData.quests.quest_okchohan_social.acidRainScore) || 0);
          console.log(`[Storage] 학생(${studentId}) 누적 영구 데이터 복구 완료: Lv.${this.playerData.level}, ${this.playerData.gold}G, 인벤토리 ${this.playerData.inventory.length}종, 호칭: ${this.playerData.equippedTitle || '없음'}, 1차골렘클리어: ${this.playerData.hasClearedFirstBoss}, 704클리어: ${this.playerData.hasClearedClass704}`);
        } else {
          this.playerData.hasReceivedSoongsilGift = (studentId && localStorage.getItem('soongsil_gift_' + studentId) === 'true');
          this.playerData.hasTalkedGraduate = (studentId && localStorage.getItem('soongsil_talked_graduate_' + studentId) === 'true');
          this.playerData.hasOpenedSecretLocker = (studentId && localStorage.getItem('soongsil_secret_locker_' + studentId) === 'true');
          this.playerData.hasCheckedMirror = (studentId && localStorage.getItem('soongsil_mirror_' + studentId) === 'true');
          this.playerData.hasOpenedLostBox = (studentId && localStorage.getItem('soongsil_lost_box_' + studentId) === 'true');
          this.playerData.hasCheckedSchoolBus = (studentId && localStorage.getItem('soongsil_bus_egg_' + studentId) === 'true');
          this.playerData.hasShockedEVCharger = (studentId && localStorage.getItem('soongsil_ev_egg_' + studentId) === 'true');
          this.playerData.hasClearedPEJump = (studentId && localStorage.getItem('soongsil_pe_jump_' + studentId) === 'true');
          this.playerData.healthCabinetClaimed = (studentId && localStorage.getItem('soongsil_health_cabinet_' + studentId) === 'true');
          this.playerData.hasReadDevNote = (studentId && localStorage.getItem('soongsil_dev_note_1_' + studentId) === 'true');
          this.playerData.hasReadDevNote1 = this.playerData.hasReadDevNote;
          this.playerData.hasReadDevNote2 = (studentId && localStorage.getItem('soongsil_dev_note_2_' + studentId) === 'true');
          this.playerData.hasReadDevNote3 = (studentId && localStorage.getItem('soongsil_dev_note_3_' + studentId) === 'true');
          this.playerData.hasReadDevNote4 = (studentId && localStorage.getItem('soongsil_dev_note_4_' + studentId) === 'true');
          this.playerData.hasReadDevNote5 = (studentId && localStorage.getItem('soongsil_dev_note_5_' + studentId) === 'true');
          this.playerData.hasReadDevNote7 = (studentId && localStorage.getItem('soongsil_dev_note_7_' + studentId) === 'true');
          this.playerData.hasReadDevNote8 = (studentId && localStorage.getItem('soongsil_dev_note_8_' + studentId) === 'true');
          this.playerData.hasReadDevNoteLibrary = (studentId && localStorage.getItem('soongsil_dev_note_library_' + studentId) === 'true');
          this.playerData.hasOpenedTimeCapsule = (studentId && localStorage.getItem('soongsil_time_capsule_opened_' + studentId) === 'true');
          this.playerData.timeCapsuleUnlocked = this.playerData.hasOpenedTimeCapsule;
          this.playerData.timeCapsuleRewardClaimed = (studentId && localStorage.getItem('soongsil_time_capsule_claimed_' + studentId) === 'true');
          this.playerData.timeCapsuleClues = [false, false, false, false];
          this.playerData.timeCapsuleStarted = !!(this.playerData.hasOpenedTimeCapsule || (studentId && localStorage.getItem('soongsil_time_capsule_started_' + studentId) === 'true'));
          this.playerData.hasClearedFirstBoss = !!(studentId && localStorage.getItem('soongsil_first_boss_cleared_' + studentId) === 'true');
          this.playerData.hasClearedDragonRaid = !!(studentId && localStorage.getItem('soongsil_dragon_cleared_' + studentId) === 'true');
          this.playerData.hasClearedCerberusRaid = !!(studentId && localStorage.getItem('soongsil_cerberus_cleared_' + studentId) === 'true');
          this.playerData.hasClearedFinalGodRaid = !!(studentId && localStorage.getItem('soongsil_final_god_cleared_' + studentId) === 'true');
          this.playerData.hasClearedMemorialMidBoss = false;
          this.playerData.hasClearedClass704 = !!(studentId && localStorage.getItem('soongsil_class704_cleared_' + studentId) === 'true');
          this.playerData.job = studentId ? localStorage.getItem('soongsil_job_' + studentId) : null;
          this.playerData.hasEscapedCareerRoom = !!(studentId && localStorage.getItem('soongsil_career_escaped_' + studentId) === 'true');
          this.playerData.careerClues = [false, false, false, false, false, false];
          if (studentId) {
            try {
              const localClues = localStorage.getItem('soongsil_career_clues_' + studentId);
              if (localClues) this.playerData.careerClues = JSON.parse(localClues);
            } catch (e) {}
          }
          this.playerData.historyVitrines = [false, false, false, false];
          this.playerData.solvedMoralQuestionIds = [];
          if (studentId) {
            try {
              const localSolved = localStorage.getItem('soongsil_class704_solved_' + studentId);
              if (localSolved) this.playerData.solvedMoralQuestionIds = JSON.parse(localSolved);
            } catch (e) {}
          }
          this.playerData.titles = [];
          this.playerData.equippedTitle = null;
          this.playerData.secretHistoryRoomUnlocked = (studentId && localStorage.getItem('soongsil_secret_history_unlocked_' + studentId) === 'true');
          this.playerData.openedSecretHistoryChest = (studentId && localStorage.getItem('soongsil_secret_history_chest_' + studentId) === 'true');
          this.playerData.acidRainBestScore = 0;
          this.playerData.hiddenQuestCareer1 = studentId ? localStorage.getItem('soongsil_hidden_career_1_' + studentId) : null;
          this.playerData.hasHangangwooBookmark = !!(studentId && localStorage.getItem('soongsil_hangangwoo_bookmark_' + studentId) === 'true');
          this.playerData.hiddenQuestCareer2 = studentId ? localStorage.getItem('soongsil_hidden_career_2_' + studentId) : null;
          this.playerData.uphillTopRecords = [];
          this.playerData.uphillBestTime = null;
          this.playerData.uphillCleared = !!(studentId && localStorage.getItem('soongsil_uphill_cleared_' + studentId) === 'true');
          this.playerData.visitedBookshelves = [];
          this.playerData.juncheolGuestbookNote = (studentId ? (localStorage.getItem('soongsil_juncheol_guestbook_' + studentId) || localStorage.getItem('soongsil_juncheol_note_' + studentId)) : '') || '';
          this.playerData.quests = {};
          if (studentId) {
            try {
              const localQuests = localStorage.getItem('soongsil_quests_' + studentId);
              if (localQuests) this.playerData.quests = JSON.parse(localQuests);
            } catch (e) {}
          }
        }
        try {
          localStorage.setItem('soongsil_last_student_id', studentId);
        } catch (e) {}

        this.playerData.hasCafeteriaKey = !!((saved && saved.hasCafeteriaKey) || this.hasItem('item_cafeteria_key'));
        this.playerData.hasHistoryHallUnlocked = !!(
          (saved && saved.hasHistoryHallUnlocked) ||
          (studentId && localStorage.getItem('soongsil_history_unlocked_' + studentId) === 'true')
        );
        this.playerData.retroGrantedCareerBronzeHeart = !!(saved && saved.retroGrantedCareerBronzeHeart);

        // 골렘 클리어 학생 엘리베이터 작동권 소급 보장 및 기존 장신구 슬롯 점유 해제
        if (this.playerData.hasClearedFirstBoss && !this.hasItem('equip_elevator_pass') && !this.isItemEquipped('equip_elevator_pass')) {
          this.addItem('equip_elevator_pass', '엘리베이터 작동권', 1, '🪪', {
            type: 'quest',
            isQuestItem: true,
            effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)'
          });
        }
        if (typeof this.migrateLegacyElevatorPassSlot === 'function') {
          this.migrateLegacyElevatorPassSlot();
        }
      }

      this.playerData.name = name;
      this.playerData.studentId = isTeacher ? '교사' : studentId;
      this.playerData.grade = grade;
      this.playerData.avatar = 'student_m1';
      this.playerData.hairColor = isTeacher ? 'teacher' : selectedHair;
      this.playerData.outfitColor = isTeacher ? 'gold' : selectedOutfit;
      this.engine.player.hairColor = this.playerData.hairColor;
      this.engine.player.outfitColor = this.playerData.outfitColor;
      this.engine.player.hp = this.playerData.hp;
      this.engine.player.maxHp = this.playerData.maxHp;

      this.updatePlayerNameDisplay();
      this.hudLevel.innerText = `Lv.${this.playerData.level}`;
      this.hudGold.innerText = this.playerData.gold;
      const studentIdEl = document.getElementById('side-student-id');
      if (studentIdEl) studentIdEl.innerText = isTeacher ? '교사' : studentId;
      this.recalcCombatStats();
      this.enforceEquipmentLevelRequirements({ silent: false, save: true });
      this.updateExpBar();

      // 시작 시점 프로필 즉시 영구 저장 동기화 (일반 학생만 저장)
      if (!isTeacher) {
        this.saveProgress();
      }

      this.quizManager.loadQuestions(grade);
      this.craftingManager.loadRecipes(grade);

      this.networkManager.connect(this.playerData);
      if (window.CampusWeather && typeof window.CampusWeather.fetchInitial === 'function') {
        window.CampusWeather.fetchInitial();
      }
      this.modalLogin.classList.add('hidden');
      this.updateDashButtonUI();
      this.startLoop();
      this.initAutoHpRegen();

      // 60초 주기 자동 저장 (서버 부하 최소화 스마트 감지) & 브라우저 닫기/새로고침 시 비콘 백업
      if (!this.autoSaveInterval) {
        this.autoSaveInterval = setInterval(() => this.saveProgress(), 60000);
      }
      if (!this.keepAliveInterval) {
        this.keepAliveInterval = setInterval(() => {
          fetch('/api/health').catch(() => {});
        }, 4 * 60 * 1000);
      }
      if (!window.__soongsilBeforeUnloadBound) {
        window.__soongsilBeforeUnloadBound = true;
        window.addEventListener('beforeunload', () => {
          if (this.playerData && !this.playerData.isTeacher && this.playerData.studentId && this.playerData.studentId !== '교사') {
            const saveData = this.buildProgressSavePayload();
            try {
              localStorage.setItem('soongsil_save_' + this.playerData.studentId, JSON.stringify(saveData));
              if (navigator.sendBeacon) {
                navigator.sendBeacon('/api/save-progress', JSON.stringify({
                  studentId: saveData.studentId,
                  studentAuthToken: this.playerData.studentAuthToken || '',
                  progress: saveData
                }));
              }
            } catch (e) {}
          }
        });
      }
      } finally {
        this._isLoggingIn = false;
        if (startBtn) {
          startBtn.disabled = false;
          startBtn.innerText = '입장하기 🚀';
        }
      }
    });

    // 🗺️ Campus Map, 🧭 Roadmap & 📖 Codex Top Quick Buttons
    const btnCampusMap = document.getElementById('btn-open-campus-map');
    if (btnCampusMap) {
      btnCampusMap.addEventListener('click', () => this.openCampusMapModal());
    }
    const btnRoadmap = document.getElementById('btn-open-roadmap');
    if (btnRoadmap) {
      btnRoadmap.addEventListener('click', () => this.openRoadmapModal());
    }
    const btnCodex = document.getElementById('btn-open-codex');
    if (btnCodex) {
      btnCodex.addEventListener('click', () => this.openCodexModal());
    }

    // Sound Toggle Button
    const btnToggleSound = document.getElementById('btn-toggle-sound');
    if (btnToggleSound && window.AudioManager) {
      window.AudioManager.updateMuteButtonUI();
      btnToggleSound.addEventListener('click', () => {
        window.AudioManager.toggleMute();
      });
    }

    // Mobile Virtual Gamepad (D-Pad + Action Buttons) Toggle Button
    const btnToggleGamepad = document.getElementById('btn-toggle-gamepad');
    const updateGamepadUI = (enabled) => {
      const container = document.getElementById('canvas-wrapper');
      if (container) {
        if (enabled) {
          container.classList.remove('gamepad-hidden');
        } else {
          container.classList.add('gamepad-hidden');
        }
      }
      if (btnToggleGamepad) {
        const gpSw = document.getElementById('header-gamepad-switch');
        if (enabled) {
          btnToggleGamepad.classList.add('gamepad-active');
          btnToggleGamepad.title = '가상 게임패드 끄기 (D-패드 & A/B 버튼 숨김)';
        } else {
          btnToggleGamepad.classList.remove('gamepad-active');
          btnToggleGamepad.title = '가상 게임패드 켜기 (D-패드 & A/B 버튼 표시)';
        }
        if (gpSw) {
          gpSw.textContent = enabled ? 'ON' : 'OFF';
          gpSw.classList.toggle('is-off', !enabled);
        }
      }
    };

    // Header More (⋯) Popover Menu
    const btnHeaderMore = document.getElementById('btn-header-more');
    const headerMorePopover = document.getElementById('header-more-popover');
    const closeHeaderMorePopover = () => {
      if (headerMorePopover) headerMorePopover.classList.add('hidden');
      if (btnHeaderMore) {
        btnHeaderMore.classList.remove('open');
        btnHeaderMore.setAttribute('aria-expanded', 'false');
      }
    };
    if (btnHeaderMore && headerMorePopover) {
      btnHeaderMore.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.AudioManager) window.AudioManager.playSelect();
        const willOpen = headerMorePopover.classList.contains('hidden');
        headerMorePopover.classList.toggle('hidden', !willOpen);
        btnHeaderMore.classList.toggle('open', willOpen);
        btnHeaderMore.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest || !e.target.closest('#header-more-wrap')) {
          closeHeaderMorePopover();
        }
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeHeaderMorePopover();
      });
    }

    const isTouchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 768);
    const savedGamepad = localStorage.getItem('soongsil_virtual_gamepad');
    let gamepadEnabled = savedGamepad !== null ? (savedGamepad === 'true') : isTouchDevice;
    updateGamepadUI(gamepadEnabled);

    if (btnToggleGamepad) {
      btnToggleGamepad.addEventListener('click', () => {
        gamepadEnabled = !gamepadEnabled;
        localStorage.setItem('soongsil_virtual_gamepad', gamepadEnabled ? 'true' : 'false');
        updateGamepadUI(gamepadEnabled);
        if (window.AudioManager) window.AudioManager.playSelect();
      });
    }

    // Tablet & Desktop Fullscreen Toggle Button (상단 탭/주소창 숨기기)
    const btnToggleFs = document.getElementById('btn-toggle-fullscreen');
    const updateFsIcon = () => {
      const isFs = this.isFullscreenActive();
      if (isFs) {
        this.lockFullscreenEscapeKey();
      } else {
        this.unlockFullscreenEscapeKey();
      }
      if (btnToggleFs) {
        btnToggleFs.innerHTML = isFs
          ? '🗗 창모드 <kbd class="kbd-hint">F</kbd>'
          : '⛶ 전체화면 <kbd class="kbd-hint">F</kbd>';
        btnToggleFs.title = isFs ? '전체화면 종료 (F)' : '전체화면 전환 (F)';
      }
    };

    if (btnToggleFs) {
      btnToggleFs.addEventListener('click', () => {
        this.toggleFullscreen();
      });
    }

    document.addEventListener('fullscreenchange', updateFsIcon);
    document.addEventListener('webkitfullscreenchange', updateFsIcon);
    document.addEventListener('mozfullscreenchange', updateFsIcon);
    document.addEventListener('MSFullscreenChange', updateFsIcon);

    // Inventory Modal
    this.currentInvTab = 'all';
    document.getElementById('btn-inventory').addEventListener('click', () => {
      if (window.AudioManager) window.AudioManager.playSelect();
      this.openInventory();
    });
    document.getElementById('btn-close-inv-x').addEventListener('click', () => this.modalInventory.classList.add('hidden'));

    // Inventory Category Filter Tabs
    const invTabContainer = document.getElementById('inv-tab-container');
    if (invTabContainer) {
      invTabContainer.querySelectorAll('.inv-tab-btn[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (window.AudioManager) window.AudioManager.playSelect();
          invTabContainer.querySelectorAll('.inv-tab-btn[data-tab]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentInvTab = btn.getAttribute('data-tab') || 'all';
          this.openInventory();
        });
      });
    }

    // Inventory Auto-Sort Button
    const btnSortInv = document.getElementById('btn-sort-inventory');
    if (btnSortInv) {
      btnSortInv.addEventListener('click', (e) => {
        e.stopPropagation();
        this.sortInventory();
      });
    }

    // Switch between Inventory and Equipment Modals
    const btnSwitchToEquip = document.getElementById('btn-switch-to-equip');
    if (btnSwitchToEquip) {
      btnSwitchToEquip.addEventListener('click', () => {
        if (window.AudioManager) window.AudioManager.playSelect();
        this.modalInventory.classList.add('hidden');
        this.openEquipmentModal();
      });
    }
    const btnSwitchToInv = document.getElementById('btn-switch-to-inv');
    if (btnSwitchToInv) {
      btnSwitchToInv.addEventListener('click', () => {
        if (window.AudioManager) window.AudioManager.playSelect();
        this.modalEquipment.classList.add('hidden');
        this.openInventory();
      });
    }

    // Equipment Modal
    const btnEquipment = document.getElementById('btn-equipment');
    if (btnEquipment) {
      btnEquipment.addEventListener('click', () => {
        if (window.AudioManager) window.AudioManager.playSelect();
        this.openEquipmentModal();
      });
    }
    const btnCloseEquipX = document.getElementById('btn-close-equip-x');
    if (btnCloseEquipX) {
      btnCloseEquipX.addEventListener('click', () => this.modalEquipment.classList.add('hidden'));
    }

    // Soongsil Mascot Gift Modal
    const modalSoongsil = document.getElementById('modal-soongsil-gift');
    const btnCloseSoongsilX = document.getElementById('btn-close-soongsil-x');
    if (btnCloseSoongsilX && modalSoongsil) {
      btnCloseSoongsilX.addEventListener('click', () => modalSoongsil.classList.add('hidden'));
    }
    const btnClaimSword = document.getElementById('btn-claim-sword');
    if (btnClaimSword) {
      btnClaimSword.addEventListener('click', () => this.claimSoongsilGift('sword'));
    }
    const btnClaimArmor = document.getElementById('btn-claim-armor');
    if (btnClaimArmor) {
      btnClaimArmor.addEventListener('click', () => this.claimSoongsilGift('armor'));
    }
    const btnClaimHelmet = document.getElementById('btn-claim-helmet');
    if (btnClaimHelmet) {
      btnClaimHelmet.addEventListener('click', () => this.claimSoongsilGift('helmet'));
    }

    // Boss Raid Modal
    const btnCloseBossX = document.getElementById('btn-close-boss-x');
    if (btnCloseBossX) {
      btnCloseBossX.addEventListener('click', () => {
        this.closeBossRaidModal({ resetMechanics: false });
      });
    }

    const btnBannerRespawn = document.getElementById('btn-banner-respawn');
    if (btnBannerRespawn) {
      btnBannerRespawn.addEventListener('click', () => {
        this.respawnAtHallway();
      });
    }
    const btnRaidNextTurn = document.getElementById('btn-raid-next-turn');
    if (btnRaidNextTurn) {
      btnRaidNextTurn.addEventListener('click', () => this.loadNextBossQuestion());
    }
    const combatPotions = [
      { btnSuffix: 'red-potion', itemId: 'item_red_potion' },
      { btnSuffix: 'orange-potion', itemId: 'item_orange_potion' },
      { btnSuffix: 'clear-potion', itemId: 'item_clear_potion' },
      { btnSuffix: 'elixir', itemId: 'item_elixir' }
    ];
    combatPotions.forEach(({ btnSuffix, itemId }) => {
      const btn = document.getElementById(`btn-raid-use-${btnSuffix}`);
      if (btn) {
        btn.addEventListener('click', () => {
          if (window.BattleMechanics && typeof window.BattleMechanics.isRaidPotionSealed === 'function' && window.BattleMechanics.isRaidPotionSealed()) {
            this.showToast('🌀 집중 방해로 물약이 봉인되어 있습니다!', 'warning');
            return;
          }
          if (this.usePotion(itemId)) {
            this.updateBossRaidUI();
            if (window.BattleMechanics && typeof window.BattleMechanics.renderBar === 'function') {
              window.BattleMechanics.renderBar('raid');
            }
          }
        });
      }
    });

    const btnReviveScroll = document.getElementById('btn-raid-use-revive-scroll');
    if (btnReviveScroll) {
      btnReviveScroll.addEventListener('click', () => {
        this.attemptUseReviveScroll();
      });
    }

    // Revival Offer Modal buttons (부활 주문서 수락 / 대기 유지)
    const btnAcceptRevive = document.getElementById('btn-accept-revive');
    if (btnAcceptRevive) {
      btnAcceptRevive.addEventListener('click', () => this.acceptReviveOffer());
    }
    const btnDeclineRevive = document.getElementById('btn-decline-revive');
    if (btnDeclineRevive) {
      btnDeclineRevive.addEventListener('click', () => this.declineReviveOffer());
    }

    // 1:1 Field Monster Battle Modal buttons
    const requestBattleFlee = async () => {
      if (this._fieldVictoryTimer) return;
      if (this.currentFieldMob && this.currentFieldMob.hp > 0 && this.playerData && this.playerData.hp > 0) {
        const flee = await this.confirmGameDialog(
          '도망치기',
          '몬스터와의 대결을 중단하고 전투에서 물러나시겠습니까?',
          '🏃',
          '도망치기',
          '계속 싸우기'
        );
        if (!flee) return;
      }
      this.closeFieldBattleModal();
    };
    const btnCloseBattleX = document.getElementById('btn-close-battle-x');
    if (btnCloseBattleX && this.modalFieldBattle) {
      btnCloseBattleX.addEventListener('click', requestBattleFlee);
    }
    const btnBattleFlee = document.getElementById('btn-battle-flee');
    if (btnBattleFlee && this.modalFieldBattle) {
      btnBattleFlee.addEventListener('click', requestBattleFlee);
    }
    const btnBattleNextTurn = document.getElementById('btn-battle-next-turn');
    if (btnBattleNextTurn) {
      btnBattleNextTurn.addEventListener('click', () => this.loadNextFieldBattleQuestion());
    }
    [
      { btnSuffix: 'red-potion', itemId: 'item_red_potion' },
      { btnSuffix: 'orange-potion', itemId: 'item_orange_potion' },
      { btnSuffix: 'clear-potion', itemId: 'item_clear_potion' },
      { btnSuffix: 'elixir', itemId: 'item_elixir' }
    ].forEach(({ btnSuffix, itemId }) => {
      const btn = document.getElementById(`btn-battle-use-${btnSuffix}`);
      if (btn) {
        btn.addEventListener('click', () => {
          if (this.usePotion(itemId)) {
            this.updateFieldBattleUI();
            if (window.BattleMechanics && typeof window.BattleMechanics.renderBar === 'function') {
              window.BattleMechanics.renderBar('field');
            }
          }
        });
      }
    });

    // Leaderboard Modal Close
    const btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');
    if (btnCloseLeaderboard) {
      btnCloseLeaderboard.addEventListener('click', () => {
        document.getElementById('modal-leaderboard').classList.add('hidden');
      });
    }
    const btnCloseLeaderboardX = document.getElementById('btn-close-leaderboard-x');
    if (btnCloseLeaderboardX) {
      btnCloseLeaderboardX.addEventListener('click', () => {
        document.getElementById('modal-leaderboard').classList.add('hidden');
      });
    }

    // Teacher GM Panel
    const btnNoclip = document.getElementById('btn-gm-noclip');
    if (btnNoclip) {
      btnNoclip.addEventListener('click', () => {
        this.engine.player.noclip = !this.engine.player.noclip;
        if (this.engine.player.noclip) {
          btnNoclip.innerText = '⚡ 공간돌파(벽통과): ON';
          btnNoclip.classList.add('active-noclip');
        } else {
          btnNoclip.innerText = '⚡ 공간돌파(벽통과): OFF';
          btnNoclip.classList.remove('active-noclip');
        }
      });
    }

    const btnSpawnTreasure = document.getElementById('btn-gm-spawn-treasure');
    if (btnSpawnTreasure) {
      btnSpawnTreasure.addEventListener('click', async () => {
        try {
          const res = await fetch('/api/admin/treasure/spawn', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' })
          });
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || !data.success) {
            this.showToast((data && data.error) || '보물상자 소환 실패', 'error');
            return;
          }
          this.onTreasureChestUpdate(data);
          const tBadge = document.getElementById('teacher-treasure-status-badge');
          if (tBadge) {
            tBadge.dataset.chestId = data.chestId || '';
            tBadge.innerText = `🎁 출현중 · 위치: ${data.spotLabel}`;
            tBadge.style.background = 'rgba(245, 158, 11, 0.18)';
            tBadge.style.borderColor = '#fbbf24';
            tBadge.style.color = '#fef08a';
          }
          this.showToast(`🎁 비밀 보물상자 소환 완료! (교사 확인 위치: ${data.spotLabel})`, 'success');
        } catch (e) {
          this.showToast('보물상자 소환 중 오류가 발생했습니다.', 'error');
        }
      });
    }

    const btnClearTreasure = document.getElementById('btn-gm-clear-treasure');
    if (btnClearTreasure) {
      btnClearTreasure.addEventListener('click', async () => {
        try {
          const res = await fetch('/api/admin/treasure/clear', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' })
          });
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || !data.success) {
            this.showToast((data && data.error) || '보물상자 회수 실패', 'error');
            return;
          }
          this.onTreasureChestUpdate({ active: false });
          this.showToast('🧹 출현 중인 비밀 보물상자를 회수했습니다.', 'info');
        } catch (e) {
          this.showToast('보물상자 회수 중 오류가 발생했습니다.', 'error');
        }
      });
    }

    // Fallback sync for active even-hour secret treasure chest
    fetch('/api/treasure-status')
      .then(r => r.json())
      .then(data => {
        if (data && data.success) this.onTreasureChestUpdate(data);
      })
      .catch(() => {});

    const selectWarp = document.getElementById('select-gm-warp');
    if (selectWarp) {
      selectWarp.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!val) return;
        const parts = val.split('_');
        const floor = parseInt(parts[0]);
        const room = parts.slice(1).join('_');
        this.engine.teleportTo(floor, room);
        selectWarp.value = '';
      });
    }


    const btnTeacher = document.getElementById('btn-teacher');
    if (btnTeacher) {
      btnTeacher.addEventListener('click', () => {
        this.modalTeacher.classList.remove('hidden');
        this.requestStudentList();
        if (this.loadSavedStudentsForEditor) {
          this.loadSavedStudentsForEditor();
        }
      });
    }

    // 🔒 Teacher Server Gate buttons
    const btnToggleServer = document.getElementById('btn-teacher-toggle-server');
    if (btnToggleServer) {
      btnToggleServer.addEventListener('click', () => this.handleTeacherToggleServer());
    }
    const btnHudServerToggle = document.getElementById('btn-teacher-hud-server-toggle');
    if (btnHudServerToggle) {
      btnHudServerToggle.addEventListener('click', () => this.handleTeacherToggleServer());
    }
    document.getElementById('btn-close-teacher-x').addEventListener('click', () => {
      this.modalTeacher.classList.add('hidden');
    });

    // Teacher Item & Gold Grant Button
    const btnGrant = document.getElementById('btn-admin-grant-item');
    if (btnGrant) {
      btnGrant.addEventListener('click', () => {
        const targetSocketId = document.getElementById('admin-grant-target').value;
        const itemKey = document.getElementById('admin-grant-item').value;
        const count = Math.max(1, parseInt(document.getElementById('admin-grant-count').value) || 1);
        const reason = (document.getElementById('admin-grant-reason').value || '').trim();

        if (this.networkManager.socket) {
          this.networkManager.socket.emit('teacher_grant_item', {
            token: this.playerData.teacherToken || '',
            targetSocketId,
            itemKey,
            count,
            reason
          });
        } else {
          this.showAlertDialog('서버에 연결되어 있지 않습니다.');
        }
      });
    }
  }

  openTeacherTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => {
      if (b.getAttribute('data-tab') === tabId) b.classList.add('active');
      else b.classList.remove('active');
    });
    document.querySelectorAll('.tab-pane').forEach(p => {
      if (p.id === tabId) p.classList.remove('hidden');
      else p.classList.add('hidden');
    });
    this.modalTeacher.classList.remove('hidden');
  }

  // =========================================================================
  // COMBAT STATS (Lv.1 ~ 100: Lv 1당 체력+1, 공격력+1, 방어력+1 / 교사는 9999 고정)
  // =========================================================================
  // =========================================================================
  // GEAR VISUAL SYNC (착용 장비를 캐릭터 외형에 반영 + 다른 학생에게 동기화)
  // =========================================================================
  syncGearVisual(force = false) {
    const eq = this.playerData.equipment || {};
    const gear = {
      weapon: eq.weapon ? eq.weapon.item : null,
      helmet: eq.helmet ? eq.helmet.item : null,
      armor: eq.armor ? eq.armor.item : null,
      shoes: eq.shoes ? eq.shoes.item : null,
      accessory: eq.accessory ? eq.accessory.item : null,
      accessory2: eq.accessory2 ? eq.accessory2.item : null
    };
    this.playerData.gear = gear;
    if (this.engine && this.engine.player) this.engine.player.gear = gear;
    this.renderHudAvatarPortrait();

    const sig = JSON.stringify(gear);
    if (!force && sig === this._lastGearSig) return;
    this._lastGearSig = sig;

    const sock = this.networkManager && this.networkManager.socket;
    if (sock && sock.connected) sock.emit('player_gear_update', gear);
  }

  renderHudAvatarPortrait() {
    const canvas = document.getElementById('hud-avatar-canvas');
    if (!canvas || !this.engine || typeof this.engine.getCharacterSprite !== 'function' || !this.playerData) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const isTeacher = !!this.playerData.isTeacher;
    const gearSrc = (this.engine.player && this.engine.player.gear) || this.playerData.gear || {};
    const costumeSrc = (!isTeacher && this.playerData.equippedCostume && typeof this.playerData.equippedCostume === 'object')
      ? this.playerData.equippedCostume
      : null;
    const spr = this.engine.getCharacterSprite({
      dir: 'down',
      frame: 0,
      teacher: isTeacher,
      blink: false,
      ko: !!this.playerData.isFallen,
      hairColor: this.playerData.hairColor || (isTeacher ? 'teacher' : 'black'),
      outfitColor: this.playerData.outfitColor || (isTeacher ? 'gold' : 'red'),
      gear: gearSrc,
      costume: costumeSrc
    });
    if (!spr) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const scale = 2.4;
    const drawW = Math.round(spr.width * scale);
    const drawH = Math.round(spr.height * scale);
    const dx = Math.round((canvas.width - drawW) / 2);
    const dy = Math.round((canvas.height - drawH) / 2) + 4;
    ctx.drawImage(spr, dx, dy, drawW, drawH);
  }

  recalcCombatStats() {
    this.syncGearVisual();
    if (this.playerData.isTeacher) {
      this.playerData.atk = 9999;
      this.playerData.def = 9999;
      this.playerData.maxHp = 9999;
      this.playerData.hp = 9999;
      if (this.hudAtk) this.hudAtk.innerText = 9999;
      if (this.hudDef) this.hudDef.innerText = 9999;
      this.updateHpBar();
      this.updateInventoryEquipBadge();
      return;
    }

    if (this.engine && this.engine.player) {
      this.engine.player.hasRunningShoes = !!(this.playerData.equipment && this.playerData.equipment.shoes) || !!this.playerData.isTeacher;
      this.engine.setDashing(!!this.engine.player.isDashing);
    }

    const lvBonus = Math.max(0, (this.playerData.level || 1) - 1);
    let bonusAtk = 0;
    let bonusDef = 0;
    let bonusHp = 0;

    if (this.playerData.equipment) {
      // 장신구 1, 2 동일 아이템 중복 착용 방지 안전 정리
      if (this.playerData.equipment.accessory && this.playerData.equipment.accessory2) {
        if (this.playerData.equipment.accessory.item === this.playerData.equipment.accessory2.item) {
          this.playerData.equipment.accessory2 = null;
        }
      }
      Object.values(this.playerData.equipment).forEach(eq => {
        if (eq) {
          if (eq.item && window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[eq.item]?.meta?.stats) {
            eq.stats = window.ALL_GAME_ITEMS[eq.item].meta.stats;
            eq.effect = window.ALL_GAME_ITEMS[eq.item].meta.effect;
          }
          if (eq.stats) {
            bonusAtk += (eq.stats.atk || 0);
            bonusDef += (eq.stats.def || 0);
            bonusHp += (eq.stats.hp || 0);
          }
          if (eq.item && (eq.item === 'equip_immortal_blade' || eq.item === 'equip_omr_wand')) {
            bonusAtk += this.getWeaponEnhanceLevel(eq.item);
          }
        }
      });
    }
    if (Array.isArray(this.playerData.inventory) && window.ALL_GAME_ITEMS) {
      this.playerData.inventory.forEach(inv => {
        if (inv && inv.item && window.ALL_GAME_ITEMS[inv.item]?.meta) {
          const canonMeta = window.ALL_GAME_ITEMS[inv.item].meta;
          if (canonMeta.stats) inv.stats = canonMeta.stats;
          if (canonMeta.effect) inv.effect = canonMeta.effect;
        }
      });
    }

        // 🌟 진로 직업 패시브 스킬 스탯 보너스 (각 직업은 고유 특수 기능만 적용)

    // 🔥 용기의 물약 버프 (공격력 +5 증가)
    if (this.isBuffActive && this.isBuffActive('courage_boost')) {
      bonusAtk += 5;
    }

    // 🛡️ 수호의 물약 버프 (방어력 +3 증가)
    if (this.isBuffActive && this.isBuffActive('protection_boost')) {
      bonusDef += 3;
    }

    this.playerData.atk = this.playerData.baseAtk + lvBonus + bonusAtk;
    this.playerData.def = this.playerData.baseDef + lvBonus + bonusDef;
    this.playerData.maxHp = this.playerData.baseHp + bonusHp;
    if (this.playerData.hp > this.playerData.maxHp) {
      this.playerData.hp = this.playerData.maxHp;
    }

    if (this.hudAtk) this.hudAtk.innerText = this.playerData.atk;
    if (this.hudDef) this.hudDef.innerText = this.playerData.def;
    this.updateHpBar();
    this.syncStatsToServer();
    this.updateInventoryEquipBadge();
  }

  getUpgradeableEquipCount() {
    if (!this.playerData || this.playerData.isTeacher) return 0;
    const inv = Array.isArray(this.playerData.inventory) ? this.playerData.inventory : [];
    const eq = this.playerData.equipment || {};
    const playerLv = this.playerData.level || 1;
    const catalog = window.ALL_GAME_ITEMS || {};

    const getEquipScore = (itemId, fallbackStats, slot) => {
      const cMeta = (catalog[itemId] && catalog[itemId].meta) || {};
      const st = cMeta.stats || fallbackStats || {};
      return (st.atk || 0) + (st.def || 0) + (st.hp || 0) + (slot === 'shoes' ? 50 : 0);
    };

    const equippedIds = new Set();
    Object.values(eq).forEach((cur) => {
      if (cur && cur.item) equippedIds.add(cur.item);
    });

    const upgradeSlots = new Set();
    let accessoryUpgradeCount = 0;
    const acc1 = eq.accessory || null;
    const acc2Unlocked = !!this.playerData.isAccessory2Unlocked;
    const acc2 = acc2Unlocked ? (eq.accessory2 || null) : null;
    const emptyAccSlots = (!acc1 ? 1 : 0) + (acc2Unlocked && !acc2 ? 1 : 0);
    const equippedAccScores = [];
    if (acc1 && acc1.item) equippedAccScores.push(getEquipScore(acc1.item, acc1.stats, 'accessory'));
    if (acc2Unlocked && acc2 && acc2.item) equippedAccScores.push(getEquipScore(acc2.item, acc2.stats, 'accessory'));
    const minAccScore = equippedAccScores.length > 0 ? Math.min(...equippedAccScores) : -1;

    for (const entry of inv) {
      if (!entry || !entry.item || (entry.count || 0) <= 0) continue;
      if (entry.item === 'equip_elevator_pass') continue;
      if (equippedIds.has(entry.item)) continue;

      const canon = catalog[entry.item];
      const meta = (canon && canon.meta) || {};
      const itemType = meta.type || entry.type;
      const slot = meta.slot || entry.slot;
      if (itemType !== 'equipment' || !slot) continue;
      if (!['weapon', 'helmet', 'armor', 'shoes', 'accessory'].includes(slot)) continue;

      const reqLv = meta.requiredLevel || 0;
      if (reqLv > playerLv) continue;

      const score = getEquipScore(entry.item, entry.stats, slot);
      if (slot === 'accessory') {
        if (emptyAccSlots > 0 || (minAccScore >= 0 && score > minAccScore)) {
          accessoryUpgradeCount++;
        }
      } else {
        const cur = eq[slot];
        if (!cur || !cur.item) {
          upgradeSlots.add(slot);
        } else {
          const curScore = getEquipScore(cur.item, cur.stats, slot);
          if (score > curScore) {
            upgradeSlots.add(slot);
          }
        }
      }
    }

    const maxAccSlots = acc2Unlocked ? 2 : 1;
    return upgradeSlots.size + Math.min(maxAccSlots, accessoryUpgradeCount);
  }

  updateInventoryEquipBadge() {
    const btn = document.getElementById('btn-inventory');
    const badge = document.getElementById('inv-equip-badge');
    if (!btn || !badge) return;
    const count = this.getUpgradeableEquipCount();
    if (count > 0) {
      badge.innerText = `⬆️ ${count}`;
      badge.classList.remove('hidden');
      btn.classList.add('has-equip-upgrade');
      btn.title = `가방 열기/닫기 (I) — 착용 가능한 새/상위 장비 ${count}종 있음!`;
    } else {
      badge.classList.add('hidden');
      btn.classList.remove('has-equip-upgrade');
      btn.title = '가방 열기/닫기 (I)';
    }
  }

  updateHpBar() {
    if (this.engine && this.engine.player) {
      this.engine.player.hp = this.playerData.hp;
      this.engine.player.maxHp = this.playerData.maxHp;
    }
    const pct = Math.max(0, Math.min(100, Math.floor((this.playerData.hp / this.playerData.maxHp) * 100)));
    const txt = document.getElementById('side-hp-text');
    const fill = document.getElementById('side-hp-fill');
    if (txt) txt.innerText = `${this.playerData.hp} / ${this.playerData.maxHp}`;
    if (fill) fill.style.width = `${pct}%`;
    this.updateFallenBannerUI();
  }

  updateFallenBannerUI() {
    const banner = document.getElementById('fallen-respawn-banner');
    const wrapper = document.getElementById('canvas-wrapper');
    const isFallen = !!(this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0));
    if (wrapper) {
      wrapper.classList.toggle('player-fallen', isFallen);
    }
    if (!banner) return;
    if (isFallen) {
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  isFallenAftereffectActive() {
    return !!(
      this.playerData &&
      !this.playerData.isTeacher &&
      this.playerData.aftereffectUntil &&
      Date.now() < this.playerData.aftereffectUntil
    );
  }

  triggerPlayerFallenEffects() {
    if (this.engine && typeof this.engine.triggerKoFx === 'function') {
      this.engine.triggerKoFx();
    }
    if (window.AudioManager && typeof window.AudioManager.playKO === 'function') {
      window.AudioManager.playKO();
    } else if (window.AudioManager && typeof window.AudioManager.playHit === 'function') {
      window.AudioManager.playHit();
    }
    this.updateFallenBannerUI();
  }

  updateFallenAftereffectUI() {
    const badge = document.getElementById('aftereffect-hud-badge');
    const timerEl = document.getElementById('aftereffect-timer-text');
    if (!this.isFallenAftereffectActive()) {
      if (badge) badge.classList.add('hidden');
      if (this._aftereffectTimer) {
        clearInterval(this._aftereffectTimer);
        this._aftereffectTimer = null;
      }
      if (this.playerData) this.playerData.aftereffectUntil = 0;
      if (this.engine && this.engine.player) this.engine.player.aftereffectUntil = 0;
      return;
    }
    const remSec = Math.max(0, Math.ceil((this.playerData.aftereffectUntil - Date.now()) / 1000));
    if (timerEl) {
      const m = Math.floor(remSec / 60);
      const s = String(remSec % 60).padStart(2, '0');
      timerEl.innerText = `${m}:${s}`;
    }
    if (badge) badge.classList.remove('hidden');
  }

  applyFallenAftereffect(durationMs = 30000) {
    if (!this.playerData || this.playerData.isTeacher) return;
    const until = Date.now() + Math.max(1000, durationMs);
    this.playerData.aftereffectUntil = until;
    if (this.engine && this.engine.player) {
      this.engine.player.aftereffectUntil = until;
      if (this.engine.player.isDashing) {
        this.engine.setDashing(false);
      }
    }
    if (this.dashState && this.dashState.isDashing && typeof this.stopDash === 'function') {
      this.stopDash(false);
    }
    this.updateFallenAftereffectUI();
    if (this._aftereffectTimer) clearInterval(this._aftereffectTimer);
    this._aftereffectTimer = setInterval(() => {
      if (!this.isFallenAftereffectActive()) {
        this.clearFallenAftereffect(false);
      } else {
        this.updateFallenAftereffectUI();
      }
    }, 500);
    const secLabel = Math.round(durationMs / 1000);
    this.showToast(`🤕 기절 후유증 (${secLabel}초) — 이동속도 -25% · 달리기 불가 (보건실·정수기·물약으로 즉시 해제!)`, 'warning');
  }

  clearFallenAftereffect(showHealFeedback = false) {
    const wasActive = !!(this.playerData && this.playerData.aftereffectUntil && Date.now() < this.playerData.aftereffectUntil);
    if (this.playerData) this.playerData.aftereffectUntil = 0;
    if (this.engine && this.engine.player) this.engine.player.aftereffectUntil = 0;
    if (this._aftereffectTimer) {
      clearInterval(this._aftereffectTimer);
      this._aftereffectTimer = null;
    }
    const badge = document.getElementById('aftereffect-hud-badge');
    if (badge) badge.classList.add('hidden');

    if (showHealFeedback && wasActive) {
      if (this.engine && typeof this.engine.spawnHealBurst === 'function') {
        this.engine.spawnHealBurst(this.engine.player.x + 12, this.engine.player.y);
      }
      if (this.engine && typeof this.engine.addFloatingText === 'function') {
        this.engine.addFloatingText('✨ 후유증 회복!', this.engine.player.x + 12, this.engine.player.y - 28, '#4ade80', 16);
      }
      this.showToast('✨ 기절 후유증이 완전히 회복되었습니다!', 'success');
    }
  }

  // =========================================================================
  // AUTOMATIC HP REGENERATION SYSTEM (평상시 3초당 1 HP 자연 치유)
  // =========================================================================
  initAutoHpRegen() {
    if (this.hpRegenInterval) {
      clearInterval(this.hpRegenInterval);
    }
    this.hpRegenInterval = setInterval(() => {
      this.tickAutoHpRegen();
    }, 3000);
  }

  tickAutoHpRegen() {
    // 1. 로그인 여부 확인
    if (!this.playerData || !this.playerData.name) return;

    // 2. 기절(체력 0 또는 쓰러짐) 상태면 자동 회복 불가
    if (this.playerData.isFallen || this.playerData.hp <= 0) return;

    // 3. 이미 최대 체력인 경우 회복 불필요
    if (this.playerData.hp >= this.playerData.maxHp) return;

    // 4. 전투 중에는 시간끌기 꼼수 방지를 위해 회복 정지 (보스 레이드 · 1학년 2반 보스 교실 · 1:1 필드 배틀 중)
    const isBossRaidOpen = this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden');
    const isFieldBattleOpen = this.modalFieldBattle && !this.modalFieldBattle.classList.contains('hidden');
    const isInBossRoom = this.engine && this.engine.player && this.engine.player.room === 'room_702';
    if (isBossRaidOpen || isFieldBattleOpen || isInBossRoom) return;

    // 5. 체력 자연 회복 및 UI 동기화 (메딕 직업은 3초당 3 HP 회복 + 별똥별 밤하늘 5배)
    const baseRegen = (this.playerData.job === 'doctor' || this.playerData.job === 'medic') ? 3 : 1;
    const weatherRegenMult = (window.CampusWeather && typeof window.CampusWeather.getRegenMult === 'function') ? window.CampusWeather.getRegenMult() : 1;
    const regenAmount = baseRegen * weatherRegenMult;
    this.playerData.hp = Math.min(this.playerData.maxHp, this.playerData.hp + regenAmount);
    this.updateHpBar();

    const equipHp = document.getElementById('equip-total-hp');
    if (equipHp && this.modalEquipment && !this.modalEquipment.classList.contains('hidden')) {
      equipHp.innerText = `${this.playerData.hp} / ${this.playerData.maxHp}`;
    }

    // 자연 회복 시 매 3초마다 서버를 폭격하지 않도록 로컬 스냅샷만 갱신하고,
    // 체력이 가득 찬 시점에만 기존 변경 감지(dirty-check)로 조용히 동기화합니다.
    try {
      const sid = this.playerData.studentId;
      if (sid && sid !== '교사') {
        const snapshot = { ...(JSON.parse(localStorage.getItem('soongsil_save_' + sid) || '{}')), hp: this.playerData.hp, maxHp: this.playerData.maxHp, updatedAt: Date.now() };
        localStorage.setItem('soongsil_save_' + sid, JSON.stringify(snapshot));
      }
    } catch (_) {}
    if (this.playerData.hp >= this.playerData.maxHp) {
      this.saveProgress(false);
    }
  }

  takeQuizDamage(amount) {
    if (!this.playerData || this.playerData.hp <= 0 || this.playerData.isFallen) return 0;

    let penalty = Math.max(1, amount || 1);
    // 🩺 메딕 직업: 퀴즈 오답 체력 데미지 10% 감소
    if (this.playerData.job === 'medic' || this.playerData.job === 'doctor') {
      penalty = Math.max(1, Math.round(penalty * 0.9));
    }
    this.playerData.hp = Math.max(0, this.playerData.hp - penalty);
    if (this.playerData.hp <= 0) {
      this.playerData.hp = 0;
      this.playerData.isFallen = true;
      if (this.engine && this.engine.player) {
        this.engine.player.isFallen = true;
      }
    }
    this.updateHpBar();

    const equipHp = document.getElementById('equip-total-hp');
    if (equipHp && this.modalEquipment && !this.modalEquipment.classList.contains('hidden')) {
      equipHp.innerText = `${this.playerData.hp} / ${this.playerData.maxHp}`;
    }

    // 퀴즈 오답 피격 시 재접속 만피 꼼수 방지를 위해 로컬 및 서버에 즉시 동기화
    this.saveProgress(true);

    // 체력이 0이 되어 탈진한 경우 안전하게 복도로 귀환
    if (this.playerData.hp <= 0) {
      this.triggerPlayerFallenEffects();
      if (this.quizManager && this.quizManager.modal) {
        this.quizManager.closeQuiz();
      }

      if (this.networkManager.socket) {
        this.networkManager.socket.emit('player_fallen', { name: this.playerData.name });
      }

      if (window.RPGDialog) {
        window.RPGDialog.show(
          '💀 체력 소진 (탈진)',
          '오답 누적 패널티로 체력이 모두 소진되어 쓰러졌습니다!\n안전을 위해 복도로 이동하며 체력이 15% 회복됩니다.',
          '😵',
          () => {
            this.respawnAtHallway();
          }
        );
      } else {
        this.respawnAtHallway();
      }
    }

    return penalty;
  }

  isItemEquipped(itemId) {
    return Object.values(this.playerData.equipment).some(eq => eq && eq.item === itemId);
  }

  equipItem(itemId) {
    if (itemId === 'equip_elevator_pass') {
      this.showToast('🪪 엘리베이터 작동권은 장착하지 않아도 가방에 소지하면 자동 작동합니다!', 'info');
      return;
    }
    const invItem = this.playerData.inventory.find(i => i.item === itemId);
    if (!invItem) return;

    const reqLevel = invItem.requiredLevel || invItem.meta?.requiredLevel || (ALL_GAME_ITEMS[itemId] && ALL_GAME_ITEMS[itemId].meta && ALL_GAME_ITEMS[itemId].meta.requiredLevel);
    if (reqLevel && this.playerData.level < reqLevel && !this.playerData.isTeacher) {
      if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
      this.showToast(`🔒 Lv.${reqLevel} 이상부터 착용할 수 있습니다! (현재: Lv.${this.playerData.level})`, 'error');
      return;
    }

    let slot = invItem.slot || 'weapon';
    if (slot === 'accessory') {
      if (this.playerData.equipment.accessory && this.playerData.equipment.accessory.item === itemId) {
        this.unequipSlot('accessory');
        return;
      }
      if (this.playerData.equipment.accessory2 && this.playerData.equipment.accessory2.item === itemId) {
        this.unequipSlot('accessory2');
        return;
      }
      if (!this.playerData.equipment.accessory) {
        slot = 'accessory';
      } else if (this.playerData.isAccessory2Unlocked && !this.playerData.equipment.accessory2) {
        slot = 'accessory2';
      } else {
        slot = 'accessory';
      }

      // 동일한 장신구 중복 착용 차단 검사 (같은 장신구 2개 동시 착용 불가)
      const otherSlot = (slot === 'accessory') ? 'accessory2' : 'accessory';
      if (this.playerData.equipment[otherSlot] && this.playerData.equipment[otherSlot].item === itemId) {
        if (window.AudioManager && window.AudioManager.playDeny) window.AudioManager.playDeny();
        this.showToast('⚠️ 동일한 장신구는 동시에 중복 착용할 수 없습니다!', 'warning');
        return;
      }
    } else {
      if (this.playerData.equipment[slot] && this.playerData.equipment[slot].item === itemId) {
        this.unequipSlot(slot);
        return;
      }
    }

    this.playerData.equipment[slot] = {
      item: invItem.item,
      name: invItem.name,
      icon: invItem.icon || '🗡️',
      slot: slot,
      stats: invItem.stats || { atk: 5, def: 0, hp: 0 },
      effect: invItem.effect || ''
    };

    if (slot === 'shoes') {
      this.engine.player.hasRunningShoes = true;
      this.updateDashButtonUI();
    }

    this.recalcCombatStats();
    if (this.playerData.isFallen || this.playerData.hp <= 0) {
      this.playerData.hp = 0;
    } else {
      this.playerData.hp = Math.min(this.playerData.maxHp, this.playerData.hp);
    }
    this.updateHpBar();
    this.saveProgress();
    if (this.modalInventory && !this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    if (this.modalEquipment && !this.modalEquipment.classList.contains('hidden')) {
      this.openEquipmentModal();
    }
  }

  unequipSlot(slotKey) {
    if (!this.playerData.equipment[slotKey]) return;
    this.playerData.equipment[slotKey] = null;
    if (slotKey === 'shoes') {
      if (this.dashState && this.dashState.isDashing && typeof this.stopDash === 'function') {
        this.stopDash(false, { skipCooldown: true });
      }
      this.engine.player.hasRunningShoes = false;
      this.updateDashButtonUI();
    }
    this.recalcCombatStats();
    this.saveProgress();
    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    if (!this.modalEquipment.classList.contains('hidden')) {
      this.openEquipmentModal();
    }
  }

  enforceEquipmentLevelRequirements({ silent = false, save = true } = {}) {
    if (!this.playerData || this.playerData.isTeacher || this.playerData.studentId === '교사' || !this.playerData.equipment) {
      return [];
    }
    const slots = ['weapon', 'helmet', 'armor', 'shoes', 'accessory', 'accessory2'];
    const pLv = Math.max(1, Number(this.playerData.level) || 1);
    const removed = [];
    for (const slotKey of slots) {
      const eq = this.playerData.equipment[slotKey];
      if (!eq || !eq.item) continue;
      const canon = ALL_GAME_ITEMS[eq.item];
      const reqLv = (canon && canon.meta && canon.meta.requiredLevel) || eq.requiredLevel || (eq.meta && eq.meta.requiredLevel) || 0;
      if (reqLv > 0 && pLv < reqLv) {
        if (!Array.isArray(this.playerData.inventory)) this.playerData.inventory = [];
        if (!this.playerData.inventory.some(it => it && it.item === eq.item)) {
          this.addItem(
            eq.item,
            (canon && canon.name) || eq.name || eq.item,
            1,
            (canon && canon.icon) || eq.icon || '💍',
            (canon && canon.meta) || { type: 'equipment', slot: slotKey, requiredLevel: reqLv, stats: eq.stats || {} }
          );
        }
        this.playerData.equipment[slotKey] = null;
        removed.push({ name: (canon && canon.name) || eq.name || eq.item, reqLv });
      }
    }
    if (removed.length > 0) {
      this.recalcCombatStats();
      if (this.playerData.isFallen || this.playerData.hp <= 0) {
        this.playerData.hp = 0;
      } else {
        this.playerData.hp = Math.min(this.playerData.maxHp, this.playerData.hp);
      }
      this.updateHpBar();
      if (!silent && typeof this.showToast === 'function') {
        const label = removed.map(r => `${r.name}(Lv.${r.reqLv}+)`).join(', ');
        this.showToast(`⚠️ 레벨 제한 변경으로 [${label}] 장착이 해제되어 가방에 보관되었습니다.`, 'warning');
      }
      if (save && typeof this.saveProgress === 'function') {
        this.saveProgress();
      }
    }
    return removed;
  }

  usePotion(itemId = 'item_red_potion') {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절한 상태에서는 스스로 물약을 마실 수 없습니다!', 'error');
      return false;
    }
    if (
      this.modalBossRaid &&
      !this.modalBossRaid.classList.contains('hidden') &&
      window.BattleMechanics &&
      typeof window.BattleMechanics.isRaidPotionSealed === 'function' &&
      window.BattleMechanics.isRaidPotionSealed()
    ) {
      this.showToast('🌀 집중 방해로 물약이 봉인되어 있습니다!', 'warning');
      return false;
    }

    const pot = this.playerData.inventory.find(i => i.item === itemId);
    if (!pot || pot.count <= 0) {
      this.showToast('🧪 보유한 물약이 없습니다.', 'error');
      return false;
    }

    if (this.playerData.hp >= this.playerData.maxHp) {
      this.showToast(`💚 이미 체력이 최대치입니다! (${this.playerData.hp} / ${this.playerData.maxHp})`, 'info');
      return false;
    }

    const catalogMeta = (ALL_GAME_ITEMS[itemId] && ALL_GAME_ITEMS[itemId].meta) || {};
    const baseHeal = catalogMeta.heal || pot.heal || (pot.meta && pot.meta.heal) || 10;
    const isMedic = !!(this.playerData && (this.playerData.job === 'medic' || this.playerData.job === 'doctor'));
    const healAmount = isMedic ? Math.round(baseHeal * 1.2) : baseHeal;
    this.removeItem(itemId, 1);
    const beforeHp = this.playerData.hp;
    this.playerData.hp = Math.min(this.playerData.maxHp, this.playerData.hp + healAmount);
    const actualHealed = this.playerData.hp - beforeHp;
    if (this.playerData.hp > 0) {
      this.playerData.isFallen = false;
      if (this.engine && this.engine.player) {
        this.engine.player.isFallen = false;
      }
    }
    this.updateHpBar();
    this.saveProgress();
    if (this.isFallenAftereffectActive()) {
      this.clearFallenAftereffect(true);
    }

    if (window.AudioManager && typeof window.AudioManager.playPotion === 'function') {
      window.AudioManager.playPotion();
    }
    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 14 : undefined;
      this.engine.addFloatingText(`+${actualHealed} HP 💚`, px, py, '#4ade80', 18);
    }

    if (actualHealed > 0) {
      if (this.modalFieldBattle && !this.modalFieldBattle.classList.contains('hidden')) {
        this.triggerBattleJuice('field', 'player', `+${actualHealed} HP ✨`, { isHeal: true, shake: false });
      } else if (this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
        this.triggerBattleJuice('raid', 'player', `+${actualHealed} HP ✨`, { isHeal: true, shake: false });
      }
    }

    this.showToast(`🧪 [${pot.name}] 체력 +${actualHealed} 회복!${isMedic ? ' (🩺 메딕 +20%)' : ''} (${this.playerData.hp} / ${this.playerData.maxHp})`, 'success');

    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    return true;
  }

  // 가방 아이템 자동 정렬 (장비 -> 소비/물약 -> 재료 -> 퀘스트 순, 세부 티어/이름순)
  sortInventory() {
    if (!this.playerData || !this.playerData.inventory) return;

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const isQuestEntry = (item) => {
      const catalogMeta = (item && item.item && ALL_GAME_ITEMS[item.item] && ALL_GAME_ITEMS[item.item].meta) || {};
      return !!(item && (item.type === 'quest' || item.isQuestItem || catalogMeta.type === 'quest' || catalogMeta.isQuestItem || item.item === 'equip_elevator_pass'));
    };

    const getCategoryRank = (item) => {
      if (isQuestEntry(item)) return 4;
      const isEquip = (item.type === 'equipment' || (item.item && item.item.startsWith('equip_')));
      const isConsumable = (item.type === 'consumable' || (item.item && (item.item.includes('potion') || item.item.includes('scroll') || item.item.includes('elixir'))));
      if (isEquip) return 1;
      if (isConsumable) return 2;
      return 3; // Materials & other
    };

    const getEquipSlotRank = (slot, itemId = '') => {
      const resolvedSlot = slot || (ALL_GAME_ITEMS[itemId] && ALL_GAME_ITEMS[itemId].meta && ALL_GAME_ITEMS[itemId].meta.slot) || '';
      switch (resolvedSlot) {
        case 'weapon': return 1;
        case 'armor': return 2;
        case 'head': case 'helmet': return 3;
        case 'boots': case 'shoes': return 4;
        case 'accessory': return 5;
        default: return 6;
      }
    };

    const getEquipTier = (item) => {
      if (item && Number(item.tier) > 0) return Number(item.tier);
      const id = (item && item.item) || '';
      if (id.includes('immortal') || id === 'equip_victory_medal' || id === 'equip_omr_wand') return 5;
      if (id.includes('heritage')) return 4;
      if (id.includes('bronze') || id === 'equip_ginkgo_talisman') return 3;
      if (id.includes('leather') || id === 'equip_forsythia_ring') return 2;
      if (id.includes('wood') || id === 'equip_shoes_samdidas' || id === 'equip_vintage_armband') return 1;
      return 0;
    };

    const getConsumableRank = (itemId) => {
      if (itemId === 'item_elixir' || itemId.includes('elixir')) return 1;
      if (itemId === 'item_clear_potion') return 2;
      if (itemId === 'item_orange_potion') return 3;
      if (itemId === 'item_red_potion') return 4;
      if (itemId === 'item_courage_potion') return 5;
      if (itemId === 'item_protection_potion') return 6;
      if (itemId.includes('potion')) return 7;
      if (itemId.includes('scroll')) return 8;
      return 9;
    };

    this.playerData.inventory.sort((a, b) => {
      const catA = getCategoryRank(a);
      const catB = getCategoryRank(b);
      if (catA !== catB) return catA - catB;

      // Same category: Equipment
      if (catA === 1) {
        const slotA = getEquipSlotRank(a.slot, a.item);
        const slotB = getEquipSlotRank(b.slot, b.item);
        if (slotA !== slotB) return slotA - slotB;
        const tierA = getEquipTier(a);
        const tierB = getEquipTier(b);
        if (tierA !== tierB) return tierB - tierA; // Higher tier first
      }

      // Same category: Consumables
      if (catA === 2) {
        const rankA = getConsumableRank(a.item || '');
        const rankB = getConsumableRank(b.item || '');
        if (rankA !== rankB) return rankA - rankB;
      }

      // Fallback: Name locale compare
      const nameA = a.name || a.item || '';
      const nameB = b.name || b.item || '';
      return nameA.localeCompare(nameB, 'ko');
    });

    this.saveProgress();
    this.openInventory();
    this.showToast('🎒 가방 아이템을 깔끔하게 자동 정렬했습니다!', 'info');
  }

  openInventory() {
    this.recalcCombatStats();
    this.invGoldDisplay.innerText = `${this.playerData.gold} G`;
    if (this.invAtkDisplay) this.invAtkDisplay.innerText = this.playerData.atk;
    if (this.invDefDisplay) this.invDefDisplay.innerText = this.playerData.def;
    this.invGrid.innerHTML = '';

    const currentTab = this.currentInvTab || 'all';

    const classifyItem = (item) => {
      const catalogMeta = (item && item.item && ALL_GAME_ITEMS[item.item] && ALL_GAME_ITEMS[item.item].meta) || {};
      const isQuest = !!(item && (item.type === 'quest' || item.isQuestItem || catalogMeta.type === 'quest' || catalogMeta.isQuestItem || item.item === 'equip_elevator_pass'));
      const isEquip = !isQuest && !!(item && (item.type === 'equipment' || (item.item && item.item.startsWith('equip_'))));
      const isPotion = !isQuest && !isEquip && !!(item && (item.type === 'consumable' || (item.item && (item.item.includes('potion') || item.item.includes('scroll') || item.item.includes('elixir')))));
      const isMaterial = !isQuest && !isEquip && !isPotion;
      return { catalogMeta, isQuest, isEquip, isPotion, isMaterial };
    };

    // Update category tab counts dynamically
    const tabCounts = { all: 0, equipment: 0, consumable: 0, material: 0, quest: 0 };
    (this.playerData.inventory || []).forEach(item => {
      if (!item) return;
      tabCounts.all++;
      const c = classifyItem(item);
      if (c.isEquip) tabCounts.equipment++;
      else if (c.isPotion) tabCounts.consumable++;
      else if (c.isQuest) tabCounts.quest++;
      else tabCounts.material++;
    });
    const invTabContainerEl = document.getElementById('inv-tab-container');
    if (invTabContainerEl) {
      const tabLabelMap = {
        all: `전체 (${tabCounts.all})`,
        equipment: `⚔️ 장비 (${tabCounts.equipment})`,
        consumable: `🧪 소비품 (${tabCounts.consumable})`,
        material: `📦 재료 (${tabCounts.material})`,
        quest: `📜 퀘스트 (${tabCounts.quest})`
      };
      invTabContainerEl.querySelectorAll('.inv-tab-btn[data-tab]').forEach(btn => {
        const key = btn.getAttribute('data-tab');
        if (tabLabelMap[key]) btn.textContent = tabLabelMap[key];
      });
    }

    // Filter items based on current category tab
    const filteredItems = this.playerData.inventory.filter(item => {
      const { isQuest, isEquip, isPotion, isMaterial } = classifyItem(item);
      if (currentTab === 'equipment') return isEquip;
      if (currentTab === 'consumable') return isPotion;
      if (currentTab === 'material') return isMaterial;
      if (currentTab === 'quest') return isQuest;
      return true; // 'all'
    });

    if (filteredItems.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.style.padding = '42px 16px';
      emptyMsg.style.textAlign = 'center';
      emptyMsg.style.color = '#94a3b8';
      emptyMsg.style.fontWeight = '700';
      emptyMsg.style.fontSize = '14.5px';
      let tabName = '아이템';
      if (currentTab === 'equipment') tabName = '장비 아이템';
      else if (currentTab === 'consumable') tabName = '소비 아이템';
      else if (currentTab === 'material') tabName = '재료 아이템';
      else if (currentTab === 'quest') tabName = '퀘스트 아이템';
      emptyMsg.innerText = `🎒 보유 중인 ${tabName}이 없습니다.`;
      this.invGrid.appendChild(emptyMsg);
    } else {
      filteredItems.forEach(item => {
        const { catalogMeta, isQuest, isEquip, isPotion } = classifyItem(item);
        const isScroll = (item.item === 'item_revive_scroll');
        const isReturnScroll = (item.item === 'item_return_scroll');
        const isTeleportScroll = (item.item === 'item_teleport_scroll');
        const isGreenPotion = (item.item === 'item_green_potion');
        const isCouragePotion = (item.item === 'item_courage_potion');
        const isProtectionPotion = (item.item === 'item_protection_potion');
        const isTinyExpPotion = (item.item === 'item_tiny_exp_potion');
        const isClearPotion = (item.item === 'item_clear_potion');
        const equippedNow = isEquip && this.isItemEquipped(item.item);

        const card = document.createElement('div');
        card.className = 'inv-item-row' + (equippedNow ? ' is-equipped' : '');

        // Determine item stats & effect text badge
        let statBadgeHtml = '';
        let compareHtml = '';
        let statusPillHtml = equippedNow ? '<span class="inv-equipped-pill">E 장착중</span>' : '';
        const stats = item.stats || item.meta?.stats || catalogMeta.stats;
        const effect = catalogMeta.effect || item.effect || item.meta?.effect;
        const heal = catalogMeta.heal || item.heal || item.meta?.heal;

        if (isEquip) {
          const enhLv = this.getWeaponEnhanceLevel(item.item);
          const parts = [];
          if (stats) {
            if (stats.atk) parts.push(enhLv > 0 ? `⚔️ ATK +${stats.atk + enhLv} (+${enhLv})` : `⚔️ ATK +${stats.atk}`);
            if (stats.def) parts.push(`🛡️ DEF +${stats.def}`);
            if (stats.hp) parts.push(`❤️ HP +${stats.hp}`);
          }
          const statText = parts.length > 0 ? parts.join(' · ') : (effect || '능력치 상승');
          statBadgeHtml = `<span class="inv-item-stat-badge">${statText}</span>`;

          if (!equippedNow) {
            const slot = item.slot || item.meta?.slot || catalogMeta.slot || 'weapon';
            const eq = this.playerData.equipment || {};
            let curEq = null;
            if (slot === 'accessory') {
              if (!eq.accessory || (this.playerData.isAccessory2Unlocked && !eq.accessory2)) {
                curEq = null;
              } else {
                curEq = eq.accessory;
              }
            } else {
              curEq = eq[slot] || null;
            }
            const curCatalogMeta = (curEq && window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[curEq.item]?.meta) || {};
            const curStats = (curEq && (curEq.stats || curEq.meta?.stats || curCatalogMeta.stats)) || {};
            const itemAtk = (Number(stats?.atk) || 0) + enhLv;
            const itemDef = Number(stats?.def) || 0;
            const itemHp = Number(stats?.hp) || 0;
            const curEnhLv = curEq ? this.getWeaponEnhanceLevel(curEq.item) : 0;
            const curAtk = (Number(curStats.atk) || 0) + curEnhLv;
            const curDef = Number(curStats.def) || 0;
            const curHp = Number(curStats.hp) || 0;
            const dAtk = itemAtk - curAtk;
            const dDef = itemDef - curDef;
            const dHp = itemHp - curHp;

            const reqLevel = item.requiredLevel || item.meta?.requiredLevel || catalogMeta.requiredLevel || 0;
            const isLevelLocked = !this.playerData.isTeacher && reqLevel > 0 && (this.playerData.level || 1) < reqLevel;
            const isUpgrade = !isLevelLocked && (
              (!curEq && (itemAtk + itemDef + itemHp) > 0) ||
              (dAtk >= 0 && dDef >= 0 && dHp >= 0 && (dAtk + dDef + dHp) > 0) ||
              ((dAtk * 3 + dDef * 3 + dHp) > 0 && (dAtk > 0 || dDef > 0 || dHp > 0))
            );

            const diffChips = [];
            if (dAtk > 0) diffChips.push(`<span class="inv-stat-diff up">▲ ATK +${dAtk}</span>`);
            else if (dAtk < 0) diffChips.push(`<span class="inv-stat-diff down">▼ ATK ${dAtk}</span>`);
            if (dDef > 0) diffChips.push(`<span class="inv-stat-diff up">▲ DEF +${dDef}</span>`);
            else if (dDef < 0) diffChips.push(`<span class="inv-stat-diff down">▼ DEF ${dDef}</span>`);
            if (dHp > 0) diffChips.push(`<span class="inv-stat-diff up">▲ HP +${dHp}</span>`);
            else if (dHp < 0) diffChips.push(`<span class="inv-stat-diff down">▼ HP ${dHp}</span>`);
            if (diffChips.length === 0) {
              diffChips.push('<span class="inv-stat-diff same">＝ 현재 장착과 동일</span>');
            }

            const targetLabel = curEq ? `vs ${this.escapeHtml(this.getCleanItemDisplayName(curEq))}` : '빈 슬롯';
            compareHtml = `<div class="inv-stat-compare-row"><span class="inv-compare-label">${targetLabel}</span>${diffChips.join('')}</div>`;

            if (isLevelLocked) {
              statusPillHtml = `<span class="inv-locked-pill">🔒 Lv.${reqLevel}</span>`;
            } else if (isUpgrade) {
              statusPillHtml = `<span class="inv-upgrade-pill">${curEq ? '✨ 업그레이드' : '✨ 장착 가능'}</span>`;
            }
          }
        } else if (isPotion) {
          if (isTeleportScroll) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#c084fc;">🌀 복도 및 운동장 구역으로 공간 이동</span>`;
          } else if (isReturnScroll) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#38bdf8;">🌀 7층 복도로 즉시 공간 이동</span>`;
          } else if (isScroll) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#c084fc;">💫 쓰러진 친구 50% 체력 부활</span>`;
          } else if (isGreenPotion) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#4ade80;">⚡ 1분간 기본 이동속도 +10%</span>`;
          } else if (isCouragePotion) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#c084fc;"><span class="icon-purple-potion">🧪</span> 1분간 공격력(ATK) +5</span>`;
          } else if (isProtectionPotion) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#38bdf8;"><span class="icon-blue-potion">🧪</span> 1분간 방어력(DEF) +3</span>`;
          } else if (isTinyExpPotion) {
            statBadgeHtml = `<span class="inv-item-stat-badge potion" style="color:#fbbf24;">✨ 경험치(EXP) +50 즉시 상승</span>`;
          } else {
            const healAmount = heal || 10;
            statBadgeHtml = `<span class="inv-item-stat-badge potion">🧪 체력 +${healAmount} 즉시 회복</span>`;
          }
        } else if (item.item === 'item_soongsil_secret_gem') {
          const gemDesc = effect || '비밀 보물상자에서 드물게 발견되는 신비한 마력 조각';
          statBadgeHtml = `<span class="inv-item-stat-badge material" style="color:#f9a8d4;">✨ ${gemDesc}</span>`;
        } else if (isQuest) {
          const questDesc = effect || '퀘스트 진행 및 특수 인가 아이템';
          statBadgeHtml = `<span class="inv-item-stat-badge material" style="color:#fde047;">🔑 ${questDesc}</span>`;
        } else {
          // Material
          const matDesc = effect || '장비 제작 및 상위 합성 재료';
          statBadgeHtml = `<span class="inv-item-stat-badge material">📦 ${matDesc}</span>`;
        }

        const potionCss = isCouragePotion
          ? 'icon-purple-potion'
          : (isProtectionPotion
            ? 'icon-blue-potion'
            : (isClearPotion ? 'icon-clear-potion' : ''));
        const iconHtml = window.renderItemIconHtml(item.item, item.icon || '📦', potionCss);

        card.innerHTML = `
          <div class="inv-item-icon-box">
            ${iconHtml}
          </div>
          <div class="inv-item-details">
            <div class="inv-item-title-row">
              <span class="inv-item-name">${this.escapeHtml(this.getCleanItemDisplayName(item))}</span>
              <span class="inv-item-qty-pill">${item.count}개</span>
              ${statusPillHtml}
            </div>
            ${statBadgeHtml}
            ${compareHtml}
          </div>
          <div class="inv-item-action-area"></div>
        `;

        const actionArea = card.querySelector('.inv-item-action-area');

        if (isEquip) {
          const btn = document.createElement('button');
          btn.className = 'btn-inv-action ' + (equippedNow ? 'btn-inv-equip-off' : 'btn-inv-equip-on');
          btn.innerText = equippedNow ? '해제' : '장착';
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.AudioManager) window.AudioManager.playSelect();
            this.equipItem(item.item);
          });
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            if (window.AudioManager) window.AudioManager.playSelect();
            this.equipItem(item.item);
          });
          actionArea.appendChild(btn);
        } else if (isPotion) {
          const btn = document.createElement('button');
          let btnClass = 'btn-inv-potion';
          let btnText = '마시기';

          if (isTeleportScroll) {
            btnClass = 'btn-inv-teleport';
            btnText = '순간이동';
          } else if (isReturnScroll) {
            btnClass = 'btn-inv-return';
            btnText = '귀환';
          } else if (isScroll) {
            btnClass = 'btn-inv-scroll';
            btnText = '사용';
          } else if (isTinyExpPotion) {
            btnClass = 'btn-inv-potion';
            btnText = '1개';
          } else if (isCouragePotion) {
            btnClass = 'btn-inv-courage';
            btnText = '마시기';
          } else if (isProtectionPotion) {
            btnClass = 'btn-inv-protection';
            btnText = '마시기';
          }

          btn.className = 'btn-inv-action ' + btnClass;
          btn.innerText = btnText;

          const handleUse = (qty = 1) => {
            if (isTeleportScroll) this.useTeleportScroll();
            else if (isReturnScroll) this.useReturnScroll();
            else if (isScroll) this.attemptUseReviveScroll();
            else if (isGreenPotion) this.useGreenPotion();
            else if (isCouragePotion) this.useCouragePotion();
            else if (isProtectionPotion) this.useProtectionPotion();
            else if (isTinyExpPotion) this.useExpPotion('item_tiny_exp_potion', qty);
            else this.usePotion(item.item);
          };

          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleUse(1);
          });
          card.style.cursor = 'pointer';
          card.addEventListener('click', () => {
            handleUse(1);
          });
          actionArea.appendChild(btn);

          if (isTinyExpPotion && item.count > 1) {
            if (item.count >= 10) {
              const btn10 = document.createElement('button');
              btn10.className = 'btn-inv-action btn-inv-return';
              btn10.innerText = '10개';
              btn10.addEventListener('click', (e) => {
                e.stopPropagation();
                handleUse(10);
              });
              actionArea.appendChild(btn10);
            }
            const btnAll = document.createElement('button');
            btnAll.className = 'btn-inv-action btn-inv-courage';
            btnAll.innerText = '전체';
            btnAll.addEventListener('click', (e) => {
              e.stopPropagation();
              handleUse(item.count);
            });
            actionArea.appendChild(btnAll);
          }
        } else {
          const tag = document.createElement('span');
          tag.className = 'inv-material-tag';
          tag.innerText = isQuest ? '퀘스트' : '재료';
          actionArea.appendChild(tag);
        }

        this.invGrid.appendChild(card);
      });
    }

    this.modalInventory.classList.remove('hidden');
  }

  getCleanItemDisplayName(itemObj) {
    const id = itemObj && itemObj.item;
    let baseName = '';
    if (id && ALL_GAME_ITEMS[id] && ALL_GAME_ITEMS[id].name) {
      baseName = ALL_GAME_ITEMS[id].name;
    } else {
      baseName = String((itemObj && itemObj.name) || '')
        .replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u200D]+\s*/u, '')
        .trim();
    }
    const enhLv = this.getWeaponEnhanceLevel(id);
    return enhLv > 0 ? `+${enhLv} ${baseName}` : baseName;
  }

  formatConciseEquipEffect(itemObj) {
    const id = itemObj && itemObj.item;
    const catalogMeta = (id && ALL_GAME_ITEMS[id] && ALL_GAME_ITEMS[id].meta) || {};
    const stats = (itemObj && (itemObj.stats || (itemObj.meta && itemObj.meta.stats))) || catalogMeta.stats || {};
    const slot = (itemObj && (itemObj.slot || (itemObj.meta && itemObj.meta.slot))) || catalogMeta.slot || '';
    const enhLv = this.getWeaponEnhanceLevel(id);
    const parts = [];
    if (stats.atk) parts.push(enhLv > 0 ? `⚔️ ATK +${stats.atk + enhLv} (+${enhLv})` : `⚔️ ATK +${stats.atk}`);
    if (stats.def) parts.push(`🛡️ DEF +${stats.def}`);
    if (stats.hp) parts.push(`❤️ HP +${stats.hp}`);
    if (id === 'equip_vintage_armband') parts.push('✨ EXP +10%');
    if (slot === 'shoes') {
      const dashPctMap = {
        equip_shoes_samdidas: 10,
        equip_leather_shoes: 14,
        equip_bronze_shoes: 18,
        equip_heritage_boots: 22,
        equip_immortal_shoes: 26
      };
      const pct = dashPctMap[id] || 10;
      parts.push(`🏃 질주 +${pct}%`);
    }
    if (parts.length > 0) return parts.join(' · ');
    return (itemObj && itemObj.effect) || catalogMeta.effect || '';
  }

  openEquipmentModal() {
    this.recalcCombatStats();
    document.getElementById('equip-total-hp').innerText = `${this.playerData.hp} / ${this.playerData.maxHp}`;
    document.getElementById('equip-total-atk').innerText = this.playerData.atk;
    document.getElementById('equip-total-def').innerText = this.playerData.def;

    const container = document.getElementById('equip-slots-container');
    container.innerHTML = '';

    const isAcc2Unlocked = !!this.playerData.isAccessory2Unlocked;

    const slotDefinitions = [
      { key: 'helmet', title: '🪖 투구', emptyIcon: '🪖' },
      { key: 'armor', title: '🛡️ 갑옷', emptyIcon: '🛡️' },
      { key: 'weapon', title: '🗡️ 무기', emptyIcon: '🗡️' },
      { key: 'shoes', title: '👟 신발', emptyIcon: '👟' },
      { key: 'accessory', title: '💍 장신구 1', emptyIcon: '💍' },
      { 
        key: 'accessory2', 
        title: '💍 장신구 2', 
        emptyIcon: isAcc2Unlocked ? '💍' : '🔒',
        isLocked: !isAcc2Unlocked,
        lockMsg: '퀘스트로 해금'
      }
    ];

    slotDefinitions.forEach(sDef => {
      const card = document.createElement('div');

      if (sDef.isLocked) {
        card.className = 'equip-slot-card locked';
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <div class="equip-slot-header">
            <span>${sDef.title}</span>
            <span style="color:#f87171; font-size:11px; font-weight:800; background:rgba(239,68,68,0.15); padding:2px 6px; border-radius:4px; border:1px solid rgba(239,68,68,0.3);">🔒 잠김</span>
          </div>
          <div class="equip-slot-body">
            <span class="equip-slot-icon" style="opacity:0.35;">🔒</span>
            <div class="equip-slot-info">
              <span class="equip-slot-name" style="color:#94a3b8; font-size:14px;">잠긴 슬롯</span>
              <span class="equip-slot-effect" style="color:#f87171; font-size:11.5px;">🔒 ${sDef.lockMsg}</span>
            </div>
          </div>
        `;
        card.addEventListener('click', () => {
          if (window.AudioManager && window.AudioManager.playDeny) window.AudioManager.playDeny();
          this.showAlertDialog('🔒 장신구 2번 슬롯은 현재 잠겨 있습니다.\n\n6층 교무실 교감선생님의 [숭실 3대 덕목 검증: 지·덕·체 모범 학생 인증] 퀘스트를 완료하면 영구 해금됩니다!');
        });
        container.appendChild(card);
        return;
      }

      const equipped = this.playerData.equipment && this.playerData.equipment[sDef.key];
      card.className = 'equip-slot-card' + (equipped ? ' equipped' : '');

      if (equipped) {
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <div class="equip-slot-header">
            <span>${sDef.title}</span>
            <span style="color:#4ade80;">장착중</span>
          </div>
          <div class="equip-slot-body">
            <span class="equip-slot-icon">${equipped.icon}</span>
            <div class="equip-slot-info">
              <span class="equip-slot-name">${this.escapeHtml(this.getCleanItemDisplayName(equipped))}</span>
              <span class="equip-slot-effect">${this.formatConciseEquipEffect(equipped)}</span>
            </div>
          </div>
        `;
        const btnUnequip = document.createElement('button');
        btnUnequip.className = 'btn-item-action btn-equip-off';
        btnUnequip.innerText = '해제';
        btnUnequip.addEventListener('click', (e) => {
          e.stopPropagation();
          this.unequipSlot(sDef.key);
        });
        card.addEventListener('click', () => this.unequipSlot(sDef.key));
        card.appendChild(btnUnequip);
      } else {
        card.style.cursor = 'pointer';
        card.innerHTML = `
          <div class="equip-slot-header">
            <span>${sDef.title}</span>
            <span style="color:#60a5fa; font-size:11px; font-weight:700;">+ 착용하기</span>
          </div>
          <div class="equip-slot-body">
            <span class="equip-slot-icon" style="opacity:0.35;">${sDef.emptyIcon}</span>
            <div class="equip-slot-info">
              <span class="equip-slot-name" style="color:#64748b;">(비어 있음)</span>
              <span class="equip-slot-effect" style="color:#93c5fd; font-size:11.5px;">클릭하여 가방에서 장착</span>
            </div>
          </div>
        `;
        card.addEventListener('click', () => {
          if (window.AudioManager) window.AudioManager.playSelect();
          this.modalEquipment.classList.add('hidden');
          this.currentInvTab = 'equipment';
          const tabContainer = document.getElementById('inv-tab-container');
          if (tabContainer) {
            tabContainer.querySelectorAll('.inv-tab-btn').forEach(b => {
              b.classList.toggle('active', b.getAttribute('data-tab') === 'equipment');
            });
          }
          this.openInventory();
        });
      }

      container.appendChild(card);
    });

    // ✨ 전설 오라 2종 구분 슬롯 (✨ 캐릭터 오라 / ⭕ 발밑 오라)
    if (this.playerData.isTeacher || this.playerData.hasMagicGemAura) {
      const isTeacher = !!this.playerData.isTeacher;
      const bodyOn = isTeacher
        ? (this.playerData.teacherAuraEnabled !== false)
        : (this.playerData.magicGemAuraEnabled !== false);
      const groundOn = isTeacher
        ? (this.playerData.teacherGroundAuraEnabled !== false)
        : (this.playerData.magicGemGroundAuraEnabled !== false);
      const bodyStyle = (this.playerData.teacherAuraStyle === 'prism') ? 'prism' : 'teacher';
      const groundStyle = (this.playerData.teacherGroundAuraStyle === 'prism') ? 'prism' : 'teacher';

      const auraSlots = isTeacher
        ? [
            {
              part: 'body',
              title: '✨ 캐릭터 오라 (교사)',
              on: bodyOn,
              style: bodyStyle,
              choices: [
                { id: 'teacher', icon: '💎', short: '아메시스트', name: '아메시스트 다이아', effect: '공전 다이아 파편 · 별빛 글리터' },
                { id: 'prism', icon: '❄️', short: '프리즘', name: '프리즘 크리스탈', effect: '교차 궤도 링 · 스파클' }
              ]
            },
            {
              part: 'ground',
              title: '⭕ 발밑 오라 (교사)',
              on: groundOn,
              style: groundStyle,
              choices: [
                { id: 'teacher', icon: '🔮', short: '아메시스트', name: '아메시스트 마법진', effect: '발밑 3중 회전 마법진 링' },
                { id: 'prism', icon: '🌀', short: '프리즘', name: '프리즘 바닥 링', effect: '발밑 시안·라벤더 발광 링' }
              ]
            }
          ]
        : [
            {
              part: 'body',
              title: '✨ 캐릭터 오라',
              icon: '❄️',
              name: '프리즘 크리스탈',
              effect: '교차 궤도 링 · 스파클 · 이름표 💎',
              on: bodyOn
            },
            {
              part: 'ground',
              title: '⭕ 발밑 오라',
              icon: '🌀',
              name: '프리즘 바닥 링',
              effect: '발밑 시안·라벤더 발광 링',
              on: groundOn
            }
          ];

      auraSlots.forEach(aDef => {
        const auraCard = document.createElement('div');
        auraCard.className = 'equip-slot-card' + (aDef.on ? ' equipped' : '');
        auraCard.style.cursor = 'pointer';

        if (isTeacher && Array.isArray(aDef.choices)) {
          const curChoice = aDef.choices.find(c => c.id === aDef.style) || aDef.choices[0];
          const otherChoice = aDef.choices.find(c => c.id !== curChoice.id) || aDef.choices[1];
          if (aDef.on) {
            auraCard.innerHTML = `
              <div class="equip-slot-header">
                <span>${aDef.title}</span>
                <span style="color:#4ade80; font-weight:800;">장착중</span>
              </div>
              <div class="equip-slot-body">
                <span class="equip-slot-icon">${curChoice.icon}</span>
                <div class="equip-slot-info">
                  <span class="equip-slot-name">${curChoice.name}</span>
                  <span class="equip-slot-effect">${curChoice.effect}</span>
                </div>
              </div>
            `;
            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:grid; grid-template-columns: 1.35fr 1fr; gap:6px; width:100%; margin-top:6px;';

            const btnSwitch = document.createElement('button');
            btnSwitch.className = 'btn-item-action btn-equip-on';
            btnSwitch.style.cssText = 'width:100%; margin-top:0; padding:6px 8px; white-space:nowrap; background:#7c3aed;';
            btnSwitch.innerText = `🔄 ${otherChoice.icon} ${otherChoice.short}`;
            btnSwitch.addEventListener('click', (e) => {
              e.stopPropagation();
              this.toggleLegendaryAura(aDef.part, otherChoice.id);
            });

            const btnOff = document.createElement('button');
            btnOff.className = 'btn-item-action btn-equip-off';
            btnOff.style.cssText = 'width:100%; margin-top:0; padding:6px 8px; white-space:nowrap;';
            btnOff.innerText = '해제';
            btnOff.addEventListener('click', (e) => {
              e.stopPropagation();
              this.toggleLegendaryAura(aDef.part, null);
            });

            btnRow.appendChild(btnSwitch);
            btnRow.appendChild(btnOff);
            auraCard.appendChild(btnRow);
            auraCard.addEventListener('click', () => this.toggleLegendaryAura(aDef.part, null));
          } else {
            auraCard.innerHTML = `
              <div class="equip-slot-header">
                <span>${aDef.title}</span>
                <span style="color:#60a5fa; font-size:11px; font-weight:700;">+ 착용하기</span>
              </div>
              <div class="equip-slot-body">
                <span class="equip-slot-icon" style="opacity:0.35">${curChoice.icon}</span>
                <div class="equip-slot-info">
                  <span class="equip-slot-name" style="color:#64748b;">(비어 있음)</span>
                  <span class="equip-slot-effect" style="color:#93c5fd; font-size:11.5px;">착용할 오라를 선택하세요</span>
                </div>
              </div>
            `;
            const btnRow = document.createElement('div');
            btnRow.style.cssText = 'display:grid; grid-template-columns: 1fr 1fr; gap:6px; width:100%; margin-top:6px;';
            aDef.choices.forEach((c, idx) => {
              const btnPick = document.createElement('button');
              btnPick.className = 'btn-item-action btn-equip-on';
              btnPick.style.cssText = `width:100%; margin-top:0; padding:6px 8px; white-space:nowrap; background:${idx === 0 ? '#7c3aed' : '#0284c7'};`;
              btnPick.innerText = `${c.icon} ${c.short}`;
              btnPick.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLegendaryAura(aDef.part, c.id);
              });
              btnRow.appendChild(btnPick);
            });
            auraCard.appendChild(btnRow);
          }
        } else {
          if (aDef.on) {
            auraCard.innerHTML = `
              <div class="equip-slot-header">
                <span>${aDef.title}</span>
                <span style="color:#4ade80; font-weight:800;">장착중</span>
              </div>
              <div class="equip-slot-body">
                <span class="equip-slot-icon">${aDef.icon}</span>
                <div class="equip-slot-info">
                  <span class="equip-slot-name">${aDef.name}</span>
                  <span class="equip-slot-effect">${aDef.effect}</span>
                </div>
              </div>
            `;
            const btnToggleAura = document.createElement('button');
            btnToggleAura.className = 'btn-item-action btn-equip-off';
            btnToggleAura.innerText = '해제';
            btnToggleAura.addEventListener('click', (e) => {
              e.stopPropagation();
              this.toggleLegendaryAura(aDef.part);
            });
            auraCard.appendChild(btnToggleAura);
          } else {
            auraCard.innerHTML = `
              <div class="equip-slot-header">
                <span>${aDef.title}</span>
                <span style="color:#64748b">+ 착용하기</span>
              </div>
              <div class="equip-slot-body">
                <span class="equip-slot-icon" style="opacity:0.35">${aDef.icon}</span>
                <div class="equip-slot-info">
                  <span class="equip-slot-name empty">(비어 있음)</span>
                  <span class="equip-slot-effect">클릭하여 ${aDef.name} 장착</span>
                </div>
              </div>
            `;
          }
          auraCard.addEventListener('click', () => this.toggleLegendaryAura(aDef.part));
        }
        container.appendChild(auraCard);
      });
    }

    this.modalEquipment.classList.remove('hidden');
  }

  // =========================================================================
  // SEASON 1 BOSS RAID SYSTEM (1학년 2반 보스 레이드 & 교사 이벤트 연동)
  // =========================================================================
  getActiveRaidConfig() {
    return this.activeRaidConfig || window.BOSS_CONFIG || {};
  }

  startBossTimerLoop() {
    if (this.bossTimerInterval) clearInterval(this.bossTimerInterval);
    this.updateBossRaidTimerOnly();
    this.bossTimerInterval = setInterval(() => {
      if (this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
        this.updateBossRaidTimerOnly();
      } else {
        clearInterval(this.bossTimerInterval);
        this.bossTimerInterval = null;
      }
    }, 500);
  }

  closeBossRaidModal({ resetMechanics = false } = {}) {
    if (this._raidNextCooldownTimer) {
      clearTimeout(this._raidNextCooldownTimer);
      this._raidNextCooldownTimer = null;
    }
    if (this._soloBossClearTimer) {
      clearTimeout(this._soloBossClearTimer);
      this._soloBossClearTimer = null;
    }
    this.clearBossQuestionTimer({ hideBar: true });
    if (window.BattleMechanics) {
      if (resetMechanics) {
        this._persistedCoopSeal = null;
        window.BattleMechanics.resetBattle('raid');
      } else {
        const cfg = this.getActiveRaidConfig();
        const turnCtx = typeof window.BattleMechanics.getBossTurnContext === 'function'
          ? window.BattleMechanics.getBossTurnContext()
          : null;
        if (cfg && cfg.mode === 'coop' && turnCtx && turnCtx.potionSealTurns > 0) {
          this._persistedCoopSeal = {
            startedAt: cfg.startedAt || 0,
            turns: turnCtx.potionSealTurns
          };
        }
        window.BattleMechanics.clearParryTimer('raid');
      }
    }
    if (resetMechanics) {
      this.activeRaidConfig = null;
    }
    if (window.ListeningTTS) {
      window.ListeningTTS.hideBar(document.getElementById('raid-listening-bar'));
    }
    if (this.modalBossRaid) {
      this.saveProgress(true);
      this.modalBossRaid.classList.add('hidden');
    }
    if (this.bossTimerInterval) {
      clearInterval(this.bossTimerInterval);
      this.bossTimerInterval = null;
    }
    if (typeof this.updateFallenBannerUI === 'function') {
      this.updateFallenBannerUI();
    }
  }

  async openBossRaid(bossData) {
    this.recalcCombatStats();

    const isLeatherGolemRaid = (
      (this.engine && this.engine.player && this.engine.player.room === 'room_702') ||
      (bossData && (bossData.id === 'boss_leather_golem' || bossData.id === 'boss_s1_treegolem' || (bossData.name && bossData.name.includes('골렘'))))
    );

    // ========================================================
    // 🪵 1학년 2반: 가죽 골렘 1:1 솔로 상시 토벌 (교사 협동 레이드와 완전 분리)
    // ========================================================
    if (isLeatherGolemRaid) {
      const startLeatherGolemRaidWithScroll = (useWeaknessScroll) => {
        const finalHp = useWeaknessScroll ? 200 : 2000;
        const finalDef = useWeaknessScroll ? 5 : 14;
        this.activeRaidConfig = {
          name: '🪵 가죽 골렘',
          title: '1-2반 1:1 솔로 상시 토벌',
          level: 10,
          active: true,
          mode: 'solo', // 무조건 1:1 솔로 레이드로 고정 (전역 window.BOSS_CONFIG 미오염)
          unitFilter: 'ALL',
          maxHp: finalHp,
          currentHp: finalHp,
          atk: 35,
          hitPower: 14,
          def: finalDef,
          rewardGold: 100,
          rewardExp: 200,
          isWeakened: useWeaknessScroll,
          durationSec: 180,
          expiresAt: Date.now() + 180 * 1000
        };

        this.bossState.currentHp = finalHp;
        this.bossState.maxHp = finalHp;
        this.bossState.hasAttacked = false;
        this.bossState.damageDealt = 0;
        this.bossState.correctHits = 0;

        const badgeEl = document.getElementById('boss-raid-badge');
        if (badgeEl) badgeEl.innerText = '⚔️ 1:1 토벌';
        document.getElementById('boss-raid-title').innerText = '🪵 가죽 골렘';
        document.getElementById('boss-name-label').innerText = '❤️ 보스 체력';

        const weaknessBanner = document.getElementById('raid-weakness-alert-banner');
        if (weaknessBanner) {
          if (useWeaknessScroll) {
            weaknessBanner.style.display = 'block';
            weaknessBanner.classList.remove('hidden');
            weaknessBanner.innerText = '✨ [골렘 연화 비책 발동] 한강우 선생님의 비책으로 가죽 골렘의 갑옷이 크게 약화되었습니다!';
          } else {
            weaknessBanner.style.display = 'none';
            weaknessBanner.classList.add('hidden');
          }
        }

        const logEl = document.getElementById('raid-battle-log');
        if (logEl) {
          if (logEl.style) logEl.style.display = 'none';
          logEl.innerHTML = '';
        }

        if (window.BattleMechanics) {
          window.BattleMechanics.resetBattle('raid');
          if (typeof window.BattleMechanics.configureBossRaid === 'function') {
            window.BattleMechanics.configureBossRaid({
              name: this.activeRaidConfig.name,
              maxHp: this.activeRaidConfig.maxHp,
              totalHealed: 0,
              maxHealCap: Math.round((this.activeRaidConfig.maxHp || 2000) * 0.50)
            });
          }
        }
        this.updateBossRaidUI();
        this.loadNextBossQuestion();
        this.modalBossRaid.classList.remove('hidden');
        this.startBossTimerLoop();
      };

      const hasWeaknessScroll = this.hasItem('item_golem_weakness_scroll') || (this.playerData && this.playerData.inventory && this.playerData.inventory['item_golem_weakness_scroll'] > 0);
      if (hasWeaknessScroll) {
        const promptText = "📜 [골렘 연화 비책 사용]\n\n가방에 '📜 한강우의 골렘 연화 비책'을 소지하고 있습니다.\n가죽 골렘을 대폭 약화시키는 비책을 사용하시겠습니까?\n\n[📜 비책 사용]: 비책 사용 (가죽 골렘 HP 2,000 ➔ 200 / DEF 14 ➔ 5)\n[⚔️ 그냥 도전]: 비책을 사용하지 않고 도전 (HP 2,000 / DEF 14 유지)";
        if (window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
          window.RPGDialog.confirm(
            '골렘 연화 비책 사용',
            promptText,
            '📜',
            () => startLeatherGolemRaidWithScroll(true),
            () => startLeatherGolemRaidWithScroll(false),
            '📜 비책 사용',
            '⚔️ 그냥 도전'
          );
          return;
        }
        const confirmUse = confirm(promptText);
        startLeatherGolemRaidWithScroll(!!confirmUse);
        return;
      }

      const warnText = "가죽 골렘의 외피가 매우 단단해 [📜 골렘 연화 비책] 없이는 3분 안에 쓰러뜨리기 어렵습니다.\n\n💡 나무 장비 3종(검·투구·갑옷)을 모두 착용한 뒤, 복도의 한강우 선생님께 말을 걸어 비책을 받아보세요!\n\n비책 없이 그대로 도전하시겠습니까?";
      if (window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
        window.RPGDialog.confirm(
          '⚠️ 가죽 골렘 경고',
          warnText,
          '⚠️',
          () => startLeatherGolemRaidWithScroll(false),
          null,
          '⚔️ 그냥 도전',
          '🔙 준비하고 오기'
        );
        return;
      }
      if (confirm(warnText)) {
        startLeatherGolemRaidWithScroll(false);
      }
      return;
    }

    // ========================================================
    // 🏟️ 운동장/외부 보스 레이드 (교사 협동 레이드 전용)
    // ========================================================
    const isDragonRaid = (
      (this.engine && this.engine.player && this.engine.player.room === 'playground' && bossData && (bossData.id === 'boss_bronze_dragon' || (bossData.name && bossData.name.includes('드래곤')))) ||
      (bossData && bossData.id === 'boss_bronze_dragon')
    );

    if (!window.BOSS_CONFIG.active) {
      if (this.playerData.isTeacher) {
        const goSetup = await this.confirmGameDialog(
          '보스레이드 대기 중',
          '현재 보스레이드 이벤트가 [대기 중]입니다.\n\n[설정창 열기]: 보스레이드 이벤트 시작/옵션 설정창 열기\n[테스트 입장]: 교사 계정으로 즉시 테스트 전투 입장',
          '⏳',
          '설정창 열기',
          '테스트 입장'
        );
        if (goSetup) {
          this.openTeacherTab('tab-boss-raid');
          return;
        }
        this.activeRaidConfig = {
          ...window.BOSS_CONFIG,
          name: (bossData && bossData.name) || window.BOSS_CONFIG.name || '🐲 청동 드래곤',
          level: (bossData && bossData.level) || window.BOSS_CONFIG.level || 15,
          mode: 'solo',
          maxHp: (bossData && bossData.maxHp) || window.BOSS_CONFIG.maxHp || 2500,
          atk: (bossData && bossData.atk) || window.BOSS_CONFIG.atk || 45,
          def: (bossData && bossData.def) || window.BOSS_CONFIG.def || 15,
          expiresAt: Date.now() + 240 * 1000
        };
      } else {
        this.showToast(
          isDragonRaid
            ? '🐲 청동 드래곤은 협동 보스 레이드 전용입니다! 선생님이 레이드를 시작하면 입장할 수 있습니다.'
            : '⏳ 현재 진행 중인 보스레이드 이벤트가 없습니다. 선생님이 시작하면 입장할 수 있습니다!',
          'info'
        );
        return;
      }
    } else {
      this.activeRaidConfig = {
        ...window.BOSS_CONFIG,
        mode: window.BOSS_CONFIG.mode || 'coop'
      };
    }

    const raidCfg = this.getActiveRaidConfig();
    if (raidCfg.mode === 'coop' && raidCfg.active && Number.isFinite(Number(raidCfg.currentHp))) {
      this.bossState.currentHp = Number(raidCfg.currentHp);
    } else if (this.bossState.currentHp <= 0 || !window.BOSS_CONFIG.active) {
      this.bossState.currentHp = raidCfg.maxHp;
    }
    this.bossState.maxHp = raidCfg.maxHp;
    this.bossState.hasAttacked = false;
    this.bossState.damageDealt = 0;
    this.bossState.correctHits = 0;

    const badgeEl = document.getElementById('boss-raid-badge');
    if (badgeEl) badgeEl.innerText = raidCfg.mode === 'coop' ? '⚔️ 협동 레이드' : '⚔️ 1:1 토벌';
    document.getElementById('boss-raid-title').innerText = raidCfg.name;
    document.getElementById('boss-name-label').innerText = '❤️ 보스 체력';

    // 전투창 상단 비책 발동 점등 알림
    const weaknessBanner = document.getElementById('raid-weakness-alert-banner');
    if (weaknessBanner) {
      if (raidCfg.isWeakened) {
        weaknessBanner.style.display = 'block';
        weaknessBanner.classList.remove('hidden');
        weaknessBanner.innerText = '✨ [골렘 연화 비책 발동] 한강우 선생님의 비책으로 가죽 골렘의 갑옷이 크게 약화되었습니다!';
      } else {
        weaknessBanner.style.display = 'none';
        weaknessBanner.classList.add('hidden');
      }
    }

    const logEl = document.getElementById('raid-battle-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'none';
      logEl.innerHTML = '';
    }

    if (window.BattleMechanics) {
      window.BattleMechanics.resetBattle('raid');
      if (typeof window.BattleMechanics.configureBossRaid === 'function') {
        window.BattleMechanics.configureBossRaid({
          name: raidCfg.name,
          maxHp: raidCfg.maxHp,
          totalHealed: raidCfg.totalHealed || 0,
          maxHealCap: raidCfg.maxHealCap || Math.round((raidCfg.maxHp || 2000) * 0.50)
        });
      }
      if (
        raidCfg.mode === 'coop' &&
        this._persistedCoopSeal &&
        this._persistedCoopSeal.startedAt === (raidCfg.startedAt || 0) &&
        this._persistedCoopSeal.turns > 0
      ) {
        window.BattleMechanics.applyPotionSeal(this._persistedCoopSeal.turns + 1, true);
      }
    }
    this.updateBossRaidUI();
    this.loadNextBossQuestion();
    this.modalBossRaid.classList.remove('hidden');
    this.startBossTimerLoop();
  }

  updateBossRaidTimerOnly() {
    const headerTimer = document.getElementById('boss-raid-header-timer');
    const headerTimerVal = document.getElementById('boss-raid-header-timer-val');
    if (!headerTimerVal) return;
    const raidCfg = this.getActiveRaidConfig();
    if (raidCfg && raidCfg.expiresAt) {
      const remainingMs = Math.max(0, raidCfg.expiresAt - Date.now());
      const totalSec = Math.floor(remainingMs / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;
      headerTimerVal.innerText = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

      const durSec = Math.max(1, Number(raidCfg.durationSec) || 180);
      const urgentThreshold = (durSec <= 60) ? 15 : 30;
      const warnThreshold = Math.floor(durSec * 0.5);
      const isUrgent = totalSec <= urgentThreshold;
      const isWarn = !isUrgent && totalSec <= warnThreshold;

      if (headerTimer) {
        headerTimer.classList.toggle('urgent', isUrgent);
        headerTimer.classList.toggle('warning', isWarn);
      }

      if (raidCfg.mode === 'solo' && remainingMs <= 0 && this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
        const limitLabel = (raidCfg.durationSec && raidCfg.durationSec < 120)
          ? `${raidCfg.durationSec}초`
          : `${Math.round((raidCfg.durationSec || 180) / 60)}분`;
        this.closeBossRaidModal({ resetMechanics: true });
        if (window.AudioManager) window.AudioManager.playHit();
        this.showGameDialog('솔로 레이드 시간 초과', `${limitLabel} 제한 시간이 초과되어 보스전에서 물러났습니다!`, '⏳');
      }
    } else {
      headerTimerVal.innerText = '03:00';
      if (headerTimer) headerTimer.classList.remove('urgent', 'warning');
    }
  }

  onBossRaidTimeout(data) {
    if (this.activeRaidConfig && this.activeRaidConfig.mode === 'solo' && this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
      return;
    }
    if (this.engine && this.engine.dragonFx) {
      this.engine.dragonFx.breathActive = false;
      this.engine.dragonFx.breathCallback = null;
    }
    this.closeBossRaidModal({ resetMechanics: true });
    if (window.AudioManager) {
      window.AudioManager.playHit();
    }
    this.showGameDialog(
      '레이드 시간 초과',
      data && data.message ? data.message : '제한시간이 초과되어 보스가 격노하고 학생들을 복도로 밀어냈습니다!',
      '⏳'
    );
  }

  onBossRaidWiped(data) {
    if (this.activeRaidConfig && this.activeRaidConfig.mode === 'solo' && this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden')) {
      return;
    }
    this._persistedCoopSeal = null;
    if (window.AudioManager) {
      window.AudioManager.playHit();
    }
    this.bossState.currentHp = this.bossState.maxHp;
    if (window.BattleMechanics && typeof window.BattleMechanics.syncBossHealCap === 'function') {
      window.BattleMechanics.syncBossHealCap({ totalHealed: 0 });
    }
    this.updateBossRaidUI();
    const logEl = document.getElementById('raid-battle-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'block';
      logEl.innerHTML = `<span style="color:#ef4444; font-weight:bold;">💀 [전원 기절 전멸] 보스가 체력을 100% 회복했습니다!</span>`;
    }
  }

  onBossRaidStateUpdate(state) {
    if (!state) return;
    const isSoloOpen = !!(
      this.activeRaidConfig &&
      this.activeRaidConfig.mode === 'solo' &&
      this.modalBossRaid &&
      !this.modalBossRaid.classList.contains('hidden')
    );
    if (state.active && !isSoloOpen) {
      this.bossState.hasAttacked = false;
      this.bossState.damageDealt = 0;
      this.bossState.correctHits = 0;
    }
    window.BOSS_CONFIG = {
      ...window.BOSS_CONFIG,
      ...state,
      isWeakened: !!state.isWeakened,
      leaderboard: Array.isArray(state.leaderboard)
        ? state.leaderboard
        : Object.values((state && state.participants) || {})
            .filter(p => p && (Number(p.damage) || 0) > 0)
            .sort((a, b) => (b.damage || 0) - (a.damage || 0))
    };
    if (this.engine && this.engine.dragonFx) {
      if (!state.active && state.stoppedByTeacher) {
        this.engine.dragonFx.landingActive = false;
        this.engine.dragonFx.breathActive = false;
        this.engine.dragonFx.breathCallback = null;
        this.engine.dragonFx.bannerUntil = 0;
        this.engine.dragonFx.shakePower = 0;
        this.engine.dragonFx.flashAlpha = 0;
        this.engine.dragonFx.shockwaves = [];
        this.engine.dragonFx.particles = [];
        this.engine.dragonFx.auraParticles = [];
      } else if (state.active) {
        this.engine.dragonFx.landingReady = true;
      }
    }
    if (!isSoloOpen) {
      this.bossState.maxHp = state.maxHp || 3000;
      this.bossState.currentHp = state.currentHp !== undefined ? state.currentHp : this.bossState.maxHp;
      if (this.activeRaidConfig && this.activeRaidConfig.mode === 'coop') {
        this.activeRaidConfig = { ...this.activeRaidConfig, ...state };
      }
    }

// 1학년 2반은 가죽 골렘 상시 토벌로 완전 분리 유지 (교사 협동 레이드와 비연동)

    const badge = document.getElementById('admin-boss-status-badge');
    if (badge) {
      if (state.active) {
        badge.style.background = '#991b1b';
        badge.style.color = '#fef08a';
        badge.innerText = `🔥 레이드 진행중 (HP ${state.currentHp !== undefined ? state.currentHp : (state.maxHp || 3000)} / ${state.maxHp || 3000})`;
      } else {
        badge.style.background = '#334155';
        badge.style.color = '#cbd5e1';
        badge.innerText = '⏳ 대기중 (비활성)';
      }
    }

    if (!isSoloOpen && !this.modalBossRaid.classList.contains('hidden')) {
      if (!state.active) {
        this.closeBossRaidModal({ resetMechanics: true });
      } else {
        if (window.BattleMechanics && typeof window.BattleMechanics.syncBossHealCap === 'function' && state.totalHealed !== undefined) {
          window.BattleMechanics.syncBossHealCap(state);
        }
        this.updateBossRaidUI();
      }
    }
  }

  onBossRaidHpSync(data) {
    if (!data) return;
    window.BOSS_CONFIG.currentHp = data.currentHp;
    window.BOSS_CONFIG.maxHp = data.maxHp;
    if (data.totalHealed !== undefined) window.BOSS_CONFIG.totalHealed = data.totalHealed;
    if (data.maxHealCap !== undefined) window.BOSS_CONFIG.maxHealCap = data.maxHealCap;
    if (Array.isArray(data.leaderboard)) window.BOSS_CONFIG.leaderboard = data.leaderboard;

    const badge = document.getElementById('admin-boss-status-badge');
    if (badge && window.BOSS_CONFIG.active) {
      badge.innerText = `🔥 레이드 진행중 (HP ${data.currentHp} / ${data.maxHp})`;
    }

    const isSoloOpen = !!(
      this.activeRaidConfig &&
      this.activeRaidConfig.mode === 'solo' &&
      this.modalBossRaid &&
      !this.modalBossRaid.classList.contains('hidden')
    );
    if (isSoloOpen) return;

    this.bossState.currentHp = data.currentHp;
    this.bossState.maxHp = data.maxHp;
    if (this.activeRaidConfig) {
      this.activeRaidConfig.currentHp = data.currentHp;
      this.activeRaidConfig.maxHp = data.maxHp;
      if (data.totalHealed !== undefined) this.activeRaidConfig.totalHealed = data.totalHealed;
      if (data.maxHealCap !== undefined) this.activeRaidConfig.maxHealCap = data.maxHealCap;
    }

    if (window.BattleMechanics && typeof window.BattleMechanics.syncBossHealCap === 'function' && data.totalHealed !== undefined) {
      window.BattleMechanics.syncBossHealCap(data);
    }

    if (!this.modalBossRaid.classList.contains('hidden')) {
      this.updateBossRaidUI();
      if (data.healed > 0) {
        this.showToast(`🧪 [${data.bossName || '보스'} HP 회복!] +${data.healed} HP 회복!`, 'warning');
      }
    }
  }

  onBossRaidCleared(data) {
    const isSoloClear = !!(data && data.isSoloClear);
    const isSoloOpen = !!(
      this.activeRaidConfig &&
      this.activeRaidConfig.mode === 'solo' &&
      this.modalBossRaid &&
      !this.modalBossRaid.classList.contains('hidden')
    );
    if (!isSoloClear && isSoloOpen) {
      // 솔로 골렘 진행 중 타 구역 협동 레이드 클리어 시 솔로 전투 유지 및 무임승차 보상 차단
      if (window.BOSS_CONFIG) window.BOSS_CONFIG.active = false;
      return;
    }
    if (this.engine && this.engine.dragonFx) {
      this.engine.dragonFx.breathActive = false;
      this.engine.dragonFx.breathCallback = null;
    }
    const wasModalOpen = !!(this.modalBossRaid && !this.modalBossRaid.classList.contains('hidden'));
    this.closeBossRaidModal({ resetMechanics: true });
    if (!isSoloClear) {
      window.BOSS_CONFIG.active = false;
    }
    const bName = data.bossName || window.BOSS_CONFIG.name || '';
    const myId = (this.networkManager && this.networkManager.socket) ? this.networkManager.socket.id : null;
    const myStudentId = this.playerData ? this.playerData.studentId : null;

    const isTeacherUser = !!(this.playerData && this.playerData.isTeacher);
    const minHits = Number(data && data.minHitsRequired) || 2;
    const serverHits = Math.max(
      Number(data && data.participantHitsByStudentId && myStudentId ? data.participantHitsByStudentId[myStudentId] : 0) || 0,
      Number(data && data.participantHitsBySocketId && myId ? data.participantHitsBySocketId[myId] : 0) || 0
    );
    const localHits = Number(this.bossState && this.bossState.correctHits) || 0;
    const myHits = Math.max(serverHits, localHits);

    // 참가 여부 판정 (솔로/교사 즉시 인정, 협동 레이드는 최소 2회 이상 정답 유효 타격 필요)
    const hasParticipated = isSoloClear || isTeacherUser || (
      (myHits >= minHits) ||
      (data.participantIds && myId && data.participantIds.includes(myId)) ||
      (data.participantStudentIds && myStudentId && data.participantStudentIds.includes(myStudentId))
    );

    const isInBossRoom = this.engine && this.engine.player && this.engine.player.room === 'room_702';

    // 1차 관문 보스(가죽 골렘): 반드시 직접 레이드에 참가하여 최소 유효 타격을 입힌 학생만 엘리베이터 해금 & 보상 수령!
    if (bName.includes('골렘') || bName.includes('golem')) {
      if (!hasParticipated) {
        if (isInBossRoom || wasModalOpen) {
          this.showGameDialog(
            '가죽 골렘 토벌 알림',
            `급우들이 1차 관문 보스 [가죽 골렘]을 격파했습니다!\n\n※ 직접 골렘 레이드에 참가하여 최소 ${minHits}문제 이상 정답을 맞혀 유효 타격을 입혀야 중앙 엘리베이터 점검이 완료되어 운동장으로 갈 수 있습니다.\n(이번 레이드 내 정답 횟수: ${myHits}회 · 1학년 2반에서 언제든 다시 도전할 수 있습니다!)`,
            '👾'
          );
        }
        return;
      }
    } else if (!hasParticipated) {
      if (myHits > 0 || (this.bossState && this.bossState.hasAttacked) || wasModalOpen) {
        this.showGameDialog(
          `[${data.bossName}] 토벌 완료 (보상 미지급)`,
          `협동 보스 레이드 보상은 최소 ${minHits}문제 이상 정답을 맞혀 공격한 학생에게 지급됩니다.\n(이번 레이드 내 정답 횟수: ${myHits}회)\n\n다음 레이드에서는 빠르게 ${minHits}문제 이상 맞혀 보상을 챙겨보세요!`,
          '⚔️'
        );
      }
      return;
    }

    if (hasParticipated) {
      const cw = window.CampusWeather;
      const wGoldMult = (cw && typeof cw.getGoldMult === 'function') ? cw.getGoldMult() : 1;
      const wExpMult = (cw && typeof cw.getExpMult === 'function') ? cw.getExpMult() : 1;
      const bossFinalGold = Math.round((data.rewardGold || 100) * wGoldMult);
      const bossFinalExp = Math.round((data.rewardExp || 200) * wExpMult);
      this.addGold(bossFinalGold);
      this.addExp(bossFinalExp);

      const rewardItemsList = [];
      const isSlothBoss = bName.includes('나태') || bName.includes('거인') || bName.includes('sloth');
      const pickWeighted12 = () => (Math.random() < 0.65 ? 1 : 2); // 1(65%) / 2(35%)
      const pickWeighted13 = () => { const r = Math.random(); return r < 0.45 ? 1 : (r < 0.83 ? 2 : 3); }; // 1(45%) / 2(38%) / 3(17%)
      const pickWeighted15 = () => { const r = Math.random(); return r < 0.25 ? 1 : (r < 0.55 ? 2 : (r < 0.80 ? 3 : (r < 0.93 ? 4 : 5))); }; // 1(25%) / 2(30%) / 3(25%) / 4(13%) / 5(7%)
      const pickWeighted25 = () => { const r = Math.random(); return r < 0.35 ? 2 : (r < 0.70 ? 3 : (r < 0.90 ? 4 : 5)); }; // 2(35%) / 3(35%) / 4(20%) / 5(10%)

      if (!isSlothBoss) {
        // 1. 체력회복 포션 (2~3개 확정 드랍: 빨간물약/주홍물약 랜덤 조합)
        const potCount = Math.floor(Math.random() * 2) + 2; // 2 or 3
        let droppedRed = 0, droppedOrange = 0;
        for (let i = 0; i < potCount; i++) {
          if (Math.random() < 0.5) {
            droppedRed++;
            this.addItem('item_red_potion', '빨간 물약', 1, '🧪', { type: 'consumable', heal: 10, effect: '체력 +10 회복' });
          } else {
            droppedOrange++;
            this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', { type: 'consumable', heal: 25, effect: '체력 +25 회복' });
          }
        }

        if (droppedRed > 0) rewardItemsList.push(`🧪 빨간 물약 x${droppedRed}`);
        if (droppedOrange > 0) rewardItemsList.push(`🧪 주홍 물약 x${droppedOrange}`);

        // 2. 개나리 반지 (15% 확률)
        if (Math.random() * 100 < 15) {
          this.addItem('equip_forsythia_ring', '성실의 개나리 반지', 1, '🌼', {
            type: 'equipment', slot: 'accessory', requiredLevel: 5, stats: { atk: 10, def: 5, hp: 10 }, effect: '공격력 +10, 방어력 +5, 체력 +10 (Lv.5 이상)'
          });
          rewardItemsList.push('🌼 성실의 개나리 반지');
        }
      }

      // 3. 가죽 골렘 전용 드랍 (엘리베이터 해금, 100% 작동권 지급, 100% 질긴 보스의 가죽, 25% 나무장비 1종)
      if (bName.includes('골렘') || bName.includes('golem')) {
        this.playerData.hasClearedFirstBoss = true;
        const studentId = this.playerData.studentId || '';
        if (studentId) {
          localStorage.setItem('soongsil_first_boss_cleared_' + studentId, 'true');
        }
        this.saveProgress(true);

        // 100% 확정 엘리베이터 작동권 지급 (중복 미소지 시, 소지 시 자동 작동)
        if (!this.hasItem('equip_elevator_pass') && !this.isItemEquipped('equip_elevator_pass')) {
          this.addItem('equip_elevator_pass', '엘리베이터 작동권', 1, '🪪', {
            type: 'quest',
            isQuestItem: true,
            effect: '🛗 중앙 엘리베이터 가동 인가증 (소지 시 자동 작동)'
          });
          rewardItemsList.push('🪪 엘리베이터 작동권 (소지 시 중앙 엘리베이터 자동 작동!)');
        }

        // 확정 재료 가변 드랍 (1~2개 가죽 장비 제작 핵심)
        const bossLeatherCount = Math.floor(Math.random() * 2) + 1; // 1 or 2개 가변
        this.addItem('item_boss_leather', '질긴 보스의 가죽', bossLeatherCount, '🥋', { type: 'material', effect: '2티어 가죽 장비 핵심 제작 재료' });
        rewardItemsList.push(`🥋 질긴 보스의 가죽 x${bossLeatherCount}`);

        // 👟 신발 특별 드랍: 삼디다스 실내화 (낮은 확률 15%), 가죽운동화 (낮은 확률 5%)
        const shoesRoll = Math.random() * 100;
        if (shoesRoll < 5) {
          this.addItem('equip_leather_shoes', '날렵한 가죽 운동화', 1, '👟', {
            type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)'
          });
          rewardItemsList.push('👟 날렵한 가죽 운동화 (희귀 전리품 획득!)');
        } else if (shoesRoll < 20) {
          this.addItem('equip_shoes_samdidas', '삼디다스 실내화', 1, '👟', {
            type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.'
          });
          rewardItemsList.push('👟 삼디다스 실내화 (특별 신발 획득!)');
        }

        const roll = Math.random() * 100;
        if (roll < 25) {
          const woodGears = [
            { item: 'equip_wood_sword', name: '나무검', icon: '🗡️', slot: 'weapon', stats: { atk: 15, def: 0, hp: 0 }, effect: '공격력 +15' },
            { item: 'equip_wood_helmet', name: '나무투구', icon: '🪖', slot: 'helmet', stats: { atk: 0, def: 8, hp: 25 }, effect: '방어력 +8, 체력 +25' },
            { item: 'equip_wood_armor', name: '나무갑옷', icon: '🛡️', slot: 'armor', stats: { atk: 0, def: 12, hp: 15 }, effect: '방어력 +12, 체력 +15' }
          ];
          const chosen = woodGears[Math.floor(Math.random() * woodGears.length)];
          this.addItem(chosen.item, chosen.name, 1, chosen.icon, { type: 'equipment', slot: chosen.slot, stats: chosen.stats, effect: chosen.effect });
          rewardItemsList.push(`${chosen.icon} ${chosen.name}`);
        }
      }

      // 4. 숭실 청동 드래곤 전용 드랍 (100% 심장 1~2개 가중치 + 주홍물약 x2 + 맑은물약 x1, 25% 가죽운동화, 25% 삼디다스 실내화, 20% 가죽 장비 완제품)
      if (bName.includes('드래곤') || bName.includes('dragon')) {
        this.playerData.hasClearedDragonRaid = true;
        const studentId = this.playerData.studentId || '';
        if (studentId) {
          localStorage.setItem('soongsil_dragon_cleared_' + studentId, 'true');
        }
        this.saveProgress(true);

        // 확정 재료 드랍 (3티어 청동 장비 제작 핵심: 1~2개 가중치 랜덤) + 주홍물약 2개 + 맑은 물약 1개
        const heartCount = pickWeighted12();
        this.addItem('item_bronze_heart', '청동 드래곤의 심장', heartCount, '❤️‍🔥', { type: 'material', effect: '3티어 청동 장비 제작 핵심 재료' });
        rewardItemsList.push(`❤️‍🔥 청동 드래곤의 심장 x${heartCount}`);

        this.addItem('item_orange_potion', '주홍 물약', 2, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
        rewardItemsList.push('🧪 주홍 물약 x2');

        this.addItem('item_clear_potion', '맑은 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' });
        rewardItemsList.push('🧪 맑은 물약 x1');

        // 👟 신발 특별 드랍: 삼디다스 실내화 (25% 확률), 가죽운동화 (25% 확률)
        const dragonShoesRoll = Math.random() * 100;
        if (dragonShoesRoll < 25) {
          this.addItem('equip_leather_shoes', '날렵한 가죽 운동화', 1, '👟', {
            type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)'
          });
          rewardItemsList.push('👟 날렵한 가죽 운동화 (희귀 신발 획득!)');
        } else if (dragonShoesRoll < 50) {
          this.addItem('equip_shoes_samdidas', '삼디다스 실내화', 1, '👟', {
            type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.'
          });
          rewardItemsList.push('👟 삼디다스 실내화 (특별 신발 획득!)');
        }

        // 2티어 가죽 장비 완제품 드랍 (20% 확률)
        const roll = Math.random() * 100;
        if (roll < 20) {
          const leatherGears = [
            { item: 'equip_leather_sword', name: '가죽손잡이 세이버', icon: '🗡️', slot: 'weapon', stats: { atk: 22, def: 0, hp: 0 }, effect: '공격력 +22' },
            { item: 'equip_leather_helmet', name: '가죽투구', icon: '⛑️', slot: 'helmet', stats: { atk: 0, def: 12, hp: 28 }, effect: '방어력 +12, 체력 +28' },
            { item: 'equip_leather_armor', name: '가죽갑옷', icon: '🥋', slot: 'armor', stats: { atk: 0, def: 15, hp: 20 }, effect: '방어력 +15, 체력 +20' }
          ];
          const chosen = leatherGears[Math.floor(Math.random() * leatherGears.length)];
          this.addItem(chosen.item, chosen.name, 1, chosen.icon, { type: 'equipment', slot: chosen.slot, stats: chosen.stats, effect: chosen.effect });
          rewardItemsList.push(`${chosen.icon} ${chosen.name} (완제품 획득!)`);
        }
      }

      // 5. 중간고사 대마왕 전용 드랍 (주홍물약 3개, 맑은물약 2개, 황금 은행잎 1~3개 가중치, 💯 백점만점 시험지 100% + 25% 청동 무기/방어구 1종)
      if (bName.includes('대마왕') || bName.includes('demon') || bName.includes('중간고사')) {
        this.addItem('item_orange_potion', '주홍 물약', 3, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
        rewardItemsList.push('🧪 주홍 물약 x3');

        this.addItem('item_clear_potion', '맑은 물약', 2, '🧪', { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' });
        rewardItemsList.push('🧪 맑은 물약 x2');

        const demonGinkgoCount = pickWeighted13();
        this.addItem('item_ginkgo', '황금 은행잎', demonGinkgoCount, '🍂', { type: 'material', effect: '교목 은행나무 부적 및 부활 주문서 재료' });
        rewardItemsList.push(`🍂 황금 은행잎 x${demonGinkgoCount}`);

        this.addItem('item_perfect_exam', '💯 백점만점 시험지', 1, '💯', { type: 'material', effect: '중간고사 대마왕 토벌 전리품 · 📚 시험의 제왕 호칭 교환 재료' });
        rewardItemsList.push('💯 백점만점 시험지 (호칭 교환소에서 📚 시험의 제왕 교환!)');

        // 청동 장비 (청동검, 청동투구, 청동갑옷 중 1종): 25% 확률 드랍
        const roll = Math.random() * 100;
        if (roll < 25) {
          const bronzeGears = [
            { item: 'equip_bronze_sword', name: '청동검', icon: '⚔️', slot: 'weapon', stats: { atk: 30, def: 0, hp: 0 }, effect: '공격력 +30' },
            { item: 'equip_bronze_helmet', name: '청동투구', icon: '🪖', slot: 'helmet', stats: { atk: 0, def: 14, hp: 35 }, effect: '방어력 +14, 체력 +35' },
            { item: 'equip_bronze_armor', name: '청동갑옷', icon: '🛡️', slot: 'armor', stats: { atk: 0, def: 20, hp: 25 }, effect: '방어력 +20, 체력 +25' }
          ];
          const chosen = bronzeGears[Math.floor(Math.random() * bronzeGears.length)];
          this.addItem(chosen.item, chosen.name, 1, chosen.icon, { type: 'equipment', slot: chosen.slot, stats: chosen.stats, effect: chosen.effect });
          rewardItemsList.push(`${chosen.icon} ${chosen.name} (청동 장비 획득 성공!)`);
        } else {
          rewardItemsList.push('💨 청동 장비 획득 실패 (다음 레이드 또는 제작대 도전!)');
        }
      }

      // 6. 케르베로스 (3두마수) 전용 드랍 — 4티어 역사관 전용 파밍 보스
      if (bName.includes('케르베로스') || bName.includes('cerberus') || bName.includes('3두마수') || bName.includes('삼두마수')) {
        this.playerData.hasClearedCerberusRaid = true;
        const studentId = this.playerData.studentId || '';
        if (studentId) {
          localStorage.setItem('soongsil_cerberus_cleared_' + studentId, 'true');
        }
        localStorage.setItem('soongsil_cerberus_cleared_global', 'true');
        this.saveProgress();

        this.addItem('item_eval_paper', 'A+ 만점 수행평가지', 1, '📜', { type: 'material', effect: '케르베로스 전리품 · 수행평가 만점의 증표' });
        rewardItemsList.push('📜 A+ 만점 수행평가지 (확정 전리품)');

        this.addItem('item_ginkgo', '황금 은행잎', 1, '🍂', { type: 'material', effect: '교목 은행나무 부적 및 부활 주문서 재료' });
        rewardItemsList.push('🍂 황금 은행잎 x1');

        const cerbClearPotCount = pickWeighted13() + 2; // 3(45%) / 4(38%) / 5(17%)
        this.addItem('item_clear_potion', '맑은 물약', cerbClearPotCount, '🧪', { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력(HP) +40 대량 즉시 회복' });
        rewardItemsList.push(`🧪 맑은 물약 x${cerbClearPotCount}`);

        this.addItem('item_teleport_scroll', '순간이동 주문서', 1, '📜', {
          type: 'consumable',
          effect: '등록된 주요 장소로 즉시 공간이동'
        });
        rewardItemsList.push('📜 순간이동 주문서 x1');

        // 역사관 제작 재료 (100% 가중치 랜덤: 역사의 정수 3~7개, 사명석 2~5개)
        const cerbHistoryCount = pickWeighted15() + 2;
        this.addItem('item_history_essence', '숭실 역사의 정수', cerbHistoryCount, '🏛️', { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료' });
        rewardItemsList.push(`🏛️ 숭실 역사의 정수 x${cerbHistoryCount}`);

        const cerbStoneCount = pickWeighted25();
        this.addItem('item_unyielding_stone', '꺾이지 않는 사명석', cerbStoneCount, '💎', { type: 'material', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 핵심 재료' });
        rewardItemsList.push(`💎 꺾이지 않는 사명석 x${cerbStoneCount}`);

        // 👟 신발 특별 드랍: 가죽운동화 (15% 확률), 삼디다스 실내화 (20% 확률)
        const beastShoesRoll = Math.random() * 100;
        if (beastShoesRoll < 15) {
          this.addItem('equip_leather_shoes', '날렵한 가죽 운동화', 1, '👟', {
            type: 'equipment', slot: 'shoes', requiredLevel: 3, stats: { atk: 3, def: 3, hp: 10 }, effect: '2티어 고급 신발 (Lv.3 이상)'
          });
          rewardItemsList.push('👟 날렵한 가죽 운동화 (희귀 신발 획득!)');
        } else if (beastShoesRoll < 35) {
          this.addItem('equip_shoes_samdidas', '삼디다스 실내화', 1, '👟', {
            type: 'equipment', slot: 'shoes', stats: { atk: 2, def: 2, hp: 10 }, effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.'
          });
          rewardItemsList.push('👟 삼디다스 실내화 (특별 신발 획득!)');
        }
      }

      // 7. 기말고사 파멸신 전용 드랍 테이블 — 5티어 급식실 전용 파밍 보스:
      // • 순간이동 주문서 1~3개 (100% 가중치)
      // • 황금 은행잎 1개 (100%)
      // • 정제된 영양의 정수 4~8개 (100% 가중치) & 특수 강화 스텐 조각 3~6개 (100% 가중치)
      // • 4티어 헤리티지 부츠 (15% 확률)
      // • 합심의 황금 은행잎 부적 (10% 확률)
      if (bName.includes('파멸신') || bName.includes('기말고사')) {
        this.playerData.hasClearedFinalGodRaid = true;
        const studentId = this.playerData.studentId || '';
        if (studentId) {
          localStorage.setItem('soongsil_final_god_cleared_' + studentId, 'true');
        }
        // 순간이동 주문서 1~3개 (100% 가중치 랜덤)
        const tpCount = pickWeighted13();
        this.addItem('item_teleport_scroll', '순간이동 주문서', tpCount, '📜', {
          type: 'consumable',
          effect: '등록된 주요 장소로 즉시 공간이동'
        });
        rewardItemsList.push(`📜 순간이동 주문서 x${tpCount} (확정 전리품)`);

        this.addItem('item_ginkgo', '황금 은행잎', 1, '🍂', { type: 'material', effect: '교목 은행나무 부적 및 부활 주문서 재료' });
        rewardItemsList.push('🍂 황금 은행잎 x1');

        // 급식실 제작 재료 드랍 (100% 가중치 랜덤: 영양의 정수 4~8개, 스텐 조각 3~6개)
        const finalNutritionCount = pickWeighted15() + 3;
        this.addItem('item_nutrition_essence', '정제된 영양의 정수', finalNutritionCount, '🍱', { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' });
        rewardItemsList.push(`🍱 정제된 영양의 정수 x${finalNutritionCount}`);

        const finalShardCount = pickWeighted25() + 1;
        this.addItem('item_stainless_shard', '특수 강화 스텐 조각', finalShardCount, '✨', { type: 'material', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료' });
        rewardItemsList.push(`✨ 특수 강화 스텐 조각 x${finalShardCount}`);

        // 4티어 헤리티지 부츠 (15% 확률)
        if (Math.random() * 100 < 15) {
          this.addItem('equip_heritage_boots', '👑 1897 숭실 헤리티지 부츠', 1, '👟', {
            type: 'equipment',
            slot: 'shoes',
            requiredLevel: 10,
            stats: { atk: 6, def: 6, hp: 15 },
            effect: '4티어 신발 (Lv.10 이상)'
          });
          rewardItemsList.push('👟 👑 1897 숭실 헤리티지 부츠 (전설 신발 획득!)');
        }

        // 합심의 황금 은행잎 부적 (10% 확률)
        if (Math.random() * 100 < 10) {
          this.addItem('equip_ginkgo_talisman', '합심의 황금 은행잎 부적', 1, '🍂', {
            type: 'equipment',
            slot: 'accessory',
            requiredLevel: 10,
            stats: { atk: 15, def: 5, hp: 15 },
            effect: '공격력 +15, 방어력 +5, 체력 +15 (Lv.10 이상)'
          });
          rewardItemsList.push('🍂 합심의 황금 은행잎 부적 (전설 장신구 대박 획득!)');
        }

      }

      // 8. 나태의 거인 / 방학 직전 나태신 — 시즌 1 피날레 축포 연출
      if (isSlothBoss) {
        if (this.engine && typeof this.engine.triggerSlothGrandFinale === 'function') {
          this.engine.triggerSlothGrandFinale();
        }
      }

      // 9. 숭실 백호 성수 전용 드랍
      if (bName.includes('백호') || bName.includes('성수')) {
        this.addGold(100);
      rewardItemsList.push('🪙 특별 토벌 상금 +100G');
      }

      const dropText = rewardItemsList.length > 0 ? `\n🎁 획득 아이템:\n• ${rewardItemsList.join('\n• ')}` : '';
      const mvpText = data.mvp ? `\n\n👑 최고 기여(MVP): ${data.mvp.name} (누적 데미지 ${data.mvp.damage})` : '';

      let clearNotice = '';
      if (bName.includes('골렘') || bName.includes('golem')) {
        clearNotice = '\n\n🎉 1차 관문 보스 가죽 골렘을 토벌하여 [🪪 엘리베이터 작동권]을 획득했습니다! 가방에 소지하기만 하면 중앙 엘리베이터를 가동할 수 있습니다!';
      } else if (bName.includes('드래곤') || bName.includes('dragon')) {
        clearNotice = '\n\n🎉 숭실 청동 드래곤을 토벌하여 3티어 청동 장비의 핵심 재료를 획득했습니다!';
      } else if (bName.includes('케르베로스') || bName.includes('cerberus')) {
        clearNotice = '\n\n🎉 [100주년 언덕 입장 조건] 3두마수 케르베로스를 토벌했습니다! (Lv.15+ 및 케르베로스 · 기말고사 파멸신 모두 토벌 시 100주년 기념관 언덕길 입장 가능)';
      } else if (bName.includes('파멸신') || bName.includes('기말고사')) {
        clearNotice = '\n\n🎉 [100주년 언덕 입장 조건] 기말고사 파멸신을 토벌했습니다! (Lv.15+ 및 케르베로스 · 기말고사 파멸신 모두 토벌 시 100주년 기념관 언덕길 입장 가능)';
      } else if (bName.includes('나태') || bName.includes('거인') || bName.includes('sloth')) {
        clearNotice = '\n\n🎆 👑 [SEASON 1 GRAND CLEAR] 방학 직전 나태신을 물리치고 운동장에 진짜 여름방학이 개막했습니다!! 🏖️ 전교생에게 무한 방학의 축포가 쏟아집니다!';
      }

      this.saveProgress(true);
      this.modalBossRaid.classList.add('hidden');
      const raidIcon = (bName.includes('나태') || bName.includes('거인') || bName.includes('sloth')) ? '🎆' : '🏆';
      const weatherNote = (wGoldMult !== 1 || wExpMult !== 1) && cw ? ` (${cw.getMeta().icon} 날씨 적용!)` : '';
      this.showGameDialog(
        `[${data.bossName}] 협동 토벌 성공!`,
        `🪙 골드 +${bossFinalGold}G, 🌟 경험치 +${bossFinalExp} EXP${weatherNote}${dropText}${mvpText}${clearNotice}`,
        raidIcon
      );
    }
  }

  updateBossRaidUI() {
    this.recalcCombatStats();
    const bossPct = Math.max(0, Math.min(100, Math.floor((this.bossState.currentHp / this.bossState.maxHp) * 100)));
    const bossHpText = document.getElementById('boss-hp-text');
    if (bossHpText) bossHpText.innerText = `HP ${this.bossState.currentHp.toLocaleString()} / ${this.bossState.maxHp.toLocaleString()}`;

    const weaknessBanner = document.getElementById('raid-weakness-alert-banner');
    const raidCfg = this.getActiveRaidConfig();
    const isEnragedColossus = !!(
      raidCfg &&
      raidCfg.isMemorialMidBoss &&
      this.bossState &&
      this.bossState.currentHp <= Math.floor((this.bossState.maxHp || 1000) * 0.5)
    );
    if (raidCfg && raidCfg.isMemorialMidBoss) {
      const nameLabelEl = document.getElementById('boss-name-label');
      if (nameLabelEl) {
        nameLabelEl.innerText = isEnragedColossus ? '🔥 2페이즈 광폭화 · 보스 체력' : '❤️ 보스 체력';
      }
    }
    if (weaknessBanner) {
      if (raidCfg && raidCfg.isWeakened) {
        weaknessBanner.style.display = 'block';
        weaknessBanner.classList.remove('hidden');
        weaknessBanner.innerText = '✨ [골렘 연화 비책 발동] 한강우 선생님의 비책으로 가죽 골렘의 갑옷이 크게 약화되었습니다!';
      } else if (isEnragedColossus) {
        weaknessBanner.style.display = 'block';
        weaknessBanner.classList.remove('hidden');
        weaknessBanner.innerText = '🔥 [2페이즈 광폭화] 백년의 대리석 수호거상이 격노합니다! 반격 피해 +25% 상승!';
      } else {
        weaknessBanner.style.display = 'none';
        weaknessBanner.classList.add('hidden');
      }
    }
    const bossHpFill = document.getElementById('boss-hp-fill');
    if (bossHpFill) bossHpFill.style.width = `${bossPct}%`;
    const bossHpTrail = document.getElementById('boss-hp-trail');
    if (bossHpTrail) bossHpTrail.style.width = `${bossPct}%`;
    this.renderBossRaidDpsStrip();

    const playerNameLabel = document.getElementById('raid-player-name-label');
    if (playerNameLabel) {
      playerNameLabel.innerText = this.playerData.name || '내 체력';
    }

    const playerHpText = document.getElementById('raid-player-hp');
    if (playerHpText) playerHpText.innerText = `HP ${this.playerData.hp} / ${this.playerData.maxHp}`;

    const playerPct = Math.max(0, Math.min(100, Math.floor((this.playerData.hp / this.playerData.maxHp) * 100)));
    const playerHpFill = document.getElementById('raid-player-hp-fill');
    if (playerHpFill) {
      playerHpFill.style.width = `${playerPct}%`;
      if (playerPct > 50) {
        playerHpFill.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
      } else if (playerPct > 20) {
        playerHpFill.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
      } else {
        playerHpFill.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
      }
    }
    const playerHpTrail = document.getElementById('raid-player-hp-trail');
    if (playerHpTrail) playerHpTrail.style.width = `${playerPct}%`;

    const cw = window.CampusWeather;
    const effRaidAtk = Math.round(this.playerData.atk * ((cw && typeof cw.getAtkMult === 'function') ? cw.getAtkMult() : 1));
    const effRaidDef = Math.round(this.playerData.def * ((cw && typeof cw.getDefMult === 'function') ? cw.getDefMult() : 1));
    const playerAtkEl = document.getElementById('raid-player-atk');
    if (playerAtkEl) playerAtkEl.innerText = effRaidAtk;
    const playerDefEl = document.getElementById('raid-player-def');
    if (playerDefEl) playerDefEl.innerText = effRaidDef;

    this.updateCombatPotionButtons('raid');

    const scroll = this.playerData.inventory.find(i => i.item === 'item_revive_scroll');
    const scrollCount = scroll ? (scroll.count || 0) : 0;
    const btnScroll = document.getElementById('btn-raid-use-revive-scroll');
    if (btnScroll) {
      const isSoloMode = !!(raidCfg && raidCfg.mode === 'solo');
      const potionGroup = btnScroll.closest('.raid-potion-group');
      btnScroll.classList.toggle('hidden', isSoloMode);
      if (potionGroup) {
        potionGroup.classList.toggle('raid-potion-grid-4', isSoloMode);
        potionGroup.classList.toggle('raid-potion-grid-5', !isSoloMode);
      }
      const emptyCls = scrollCount <= 0 ? ' is-empty' : '';
      btnScroll.innerHTML =
        `<span class="potion-slot-top"><span class="potion-slot-icon">📜</span><span class="potion-slot-qty${emptyCls}">${scrollCount}개</span></span>` +
        `<span class="potion-slot-meta">부활 주문서</span>`;
      btnScroll.title = `부활 주문서 (${scrollCount}개 보유 · 쓰러진 친구 부활)`;
      btnScroll.disabled = (scrollCount <= 0 || this.playerData.isFallen);
    }

    this.updateBossRaidTimerOnly();
    if (window.BattleMechanics && typeof window.BattleMechanics.renderBar === 'function') {
      window.BattleMechanics.renderBar('raid');
    }
  }

  updateCombatPotionButtons(prefix) {
    const inv = (this.playerData && Array.isArray(this.playerData.inventory)) ? this.playerData.inventory : [];
    const hpFullOrFallen = !this.playerData || this.playerData.hp >= this.playerData.maxHp || this.playerData.isFallen;
    const isSealed = (prefix === 'raid' && window.BattleMechanics && typeof window.BattleMechanics.isRaidPotionSealed === 'function' && window.BattleMechanics.isRaidPotionSealed());
    const potionDefs = [
      { id: 'item_red_potion', suffix: 'red-potion', iconHtml: '<span class="icon-red-potion">🧪</span>', shortName: '빨간', healText: '+10', fullName: '빨간 물약 (+10)' },
      { id: 'item_orange_potion', suffix: 'orange-potion', iconHtml: '<span class="icon-orange-potion">🧪</span>', shortName: '주홍', healText: '+25', fullName: '주홍 물약 (+25)' },
      { id: 'item_clear_potion', suffix: 'clear-potion', iconHtml: '<span class="icon-clear-potion">🧪</span>', shortName: '맑은', healText: '+40', fullName: '맑은 물약 (+40)' },
      {
        id: 'item_elixir',
        suffix: 'elixir',
        iconHtml: (typeof window.renderItemIconHtml === 'function')
          ? window.renderItemIconHtml('item_elixir', '⚗️')
          : '<span class="icon-elixir">⚗️</span>',
        shortName: '엘릭서',
        healText: '+80',
        fullName: '엘릭서 (+80)'
      }
    ];
    potionDefs.forEach(p => {
      const btn = document.getElementById(`btn-${prefix}-use-${p.suffix}`);
      if (!btn) return;
      const entry = inv.find(i => i && i.item === p.id);
      const count = entry ? (entry.count || 0) : 0;
      const emptyCls = count <= 0 ? ' is-empty' : '';
      const qtyLabel = isSealed ? '🔒 봉인' : `${count}개`;
      btn.innerHTML =
        `<span class="potion-slot-top"><span class="potion-slot-icon">${p.iconHtml}</span><span class="potion-slot-qty${emptyCls}">${qtyLabel}</span></span>` +
        `<span class="potion-slot-meta">${p.shortName} <span class="potion-slot-heal">${p.healText}</span></span>`;
      btn.title = isSealed ? `${p.fullName} · 집중 방해로 봉인됨` : `${p.fullName} · ${count}개 보유`;
      btn.disabled = (count <= 0 || hpFullOrFallen || isSealed);
    });
  }

  _isSlothTitanRaid(raidCfg) {
    const cfg = raidCfg || this.getActiveRaidConfig();
    const bName = String((cfg && cfg.name) || '').toLowerCase();
    return bName.includes('나태') || bName.includes('방학') || bName.includes('거인') || bName.includes('sloth');
  }

  clearBossQuestionTimer({ hideBar = true } = {}) {
    if (this._bossQuestionTimer) {
      clearInterval(this._bossQuestionTimer);
      this._bossQuestionTimer = null;
    }
    if (hideBar) {
      const wrap = document.getElementById('raid-turn-timer-wrap');
      if (wrap) wrap.classList.add('hidden');
    }
  }

  startBossQuestionTimer(durationMs, pattern, payload) {
    this.clearBossQuestionTimer({ hideBar: false });
    this._bossQuestionTurnToken = (this._bossQuestionTurnToken || 0) + 1;
    this._bossQuestionResolved = false;
    const token = this._bossQuestionTurnToken;
    let remMs = durationMs;
    let lastTick = Date.now();

    const wrap = document.getElementById('raid-turn-timer-wrap');
    const fill = document.getElementById('raid-turn-timer-fill');
    const secEl = document.getElementById('raid-turn-timer-sec');
    if (wrap) wrap.classList.remove('hidden');
    if (fill) {
      fill.style.width = '100%';
      fill.classList.remove('urgent');
    }
    if (secEl) {
      secEl.textContent = `${(durationMs / 1000).toFixed(1)}초`;
      secEl.classList.remove('urgent');
    }

    this._bossQuestionTimer = setInterval(() => {
      if (
        token !== this._bossQuestionTurnToken ||
        this._bossQuestionResolved ||
        !this.modalBossRaid ||
        this.modalBossRaid.classList.contains('hidden')
      ) {
        this.clearBossQuestionTimer({ hideBar: false });
        return;
      }
      const now = Date.now();
      const dt = now - lastTick;
      lastTick = now;
      if (window.RPGDialog && window.RPGDialog.isOpen) {
        return;
      }
      remMs = Math.max(0, remMs - dt);
      const pct = Math.max(0, Math.min(100, (remMs / durationMs) * 100));
      const isUrgent = remMs <= 3500;
      if (fill) {
        fill.style.width = `${pct.toFixed(1)}%`;
        fill.classList.toggle('urgent', isUrgent);
      }
      if (secEl) {
        secEl.textContent = `${(remMs / 1000).toFixed(1)}초`;
        secEl.classList.toggle('urgent', isUrgent);
      }
      if (remMs <= 0) {
        this.handleBossQuestionTimeout(pattern, payload);
      }
    }, 80);
  }

  handleBossQuestionTimeout(pattern, payload) {
    if (this._bossQuestionResolved || !this.modalBossRaid || this.modalBossRaid.classList.contains('hidden')) return;
    this._bossQuestionResolved = true;
    this.clearBossQuestionTimer({ hideBar: false });

    const fill = document.getElementById('raid-turn-timer-fill');
    const secEl = document.getElementById('raid-turn-timer-sec');
    if (fill) {
      fill.style.width = '0%';
      fill.classList.add('urgent');
    }
    if (secEl) {
      secEl.textContent = '⏰ 초과!';
      secEl.classList.add('urgent');
    }

    if (window.ListeningTTS) window.ListeningTTS.stop();

    const optionsEl = document.getElementById('raid-quiz-options');
    if (pattern === 'mc4') {
      if (optionsEl) {
        const allBtns = optionsEl.querySelectorAll('.quiz-opt-btn');
        allBtns.forEach(b => {
          b.disabled = true;
          if (payload && (b.dataset.optionValue || b.innerText) === payload.answer) {
            b.classList.add('correct');
          }
        });
      }
    } else if (pattern === 'irreg_subjective') {
      if (payload && typeof payload._forceTimeout === 'function') {
        payload._forceTimeout();
      } else if (optionsEl) {
        optionsEl.querySelectorAll('.iv-sub-input, .iv-sub-submit').forEach(el => { el.disabled = true; });
      }
    } else if (pattern === 'scramble') {
      if (optionsEl && typeof optionsEl._forceTimeout === 'function') {
        optionsEl._forceTimeout();
      } else if (optionsEl) {
        optionsEl.querySelectorAll('button').forEach(el => { el.disabled = true; });
      }
    }

    if (window.AudioManager) window.AudioManager.playWrong();
    if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
      window.BattleMechanics.onWrong('raid');
    }

    const raidCfg = this.getActiveRaidConfig();
    const bossAtk = (raidCfg && raidCfg.atk) || 35;
    let expectedInfo = '';
    if (pattern === 'irreg_subjective' || (pattern === 'mc4' && payload && payload.isIrregularVerb)) {
      expectedInfo = `📖 ${this.escapeHtml((payload && payload.verbSummary) || '')}`;
    } else if (pattern === 'scramble') {
      expectedInfo = `정답: ${this.escapeHtml((payload && payload.full) || '')}`;
    } else {
      expectedInfo = `정답: ${this.escapeHtml((payload && payload.answer) || '')}`;
    }

    this._resolveBossIntentOutcome({
      isCorrect: false,
      pattern,
      myBaseDmg: 0,
      effDef: this._computeBossBaseDamage().effDef,
      bossAtk,
      wrongLeadHtml: `🦥 <b>게으름 피우다 당했다! 시간 초과!</b> (${expectedInfo})`
    });
  }

  loadNextBossQuestion() {
    if (this._raidNextCooldownTimer) {
      clearTimeout(this._raidNextCooldownTimer);
      this._raidNextCooldownTimer = null;
    }
    this.clearBossQuestionTimer({ hideBar: true });
    this._bossQuestionResolved = false;
    const raidCfg = this.getActiveRaidConfig();
    let uFilter = (raidCfg.unitFilter && raidCfg.unitFilter !== 'ALL' && raidCfg.unitFilter !== 'AUTO')
      ? raidCfg.unitFilter
      : null;

    if (!uFilter) {
      const bName = (raidCfg.name || '').toLowerCase();
      if (bName.includes('골렘') || bName.includes('golem') || bName.includes('드래곤') || bName.includes('dragon')) {
        // 골렘, 드래곤: 1~4단원 출제
        uFilter = ['1단원', '2단원', '3단원', '4단원'];
      } else if (bName.includes('대마왕') || bName.includes('중간고사') || bName.includes('demon')) {
        // 중간고사 대마왕: 1~5단원 출제
        uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원'];
      } else if (bName.includes('케르베로스') || bName.includes('cerberus') || bName.includes('수행평가')) {
        // 케르베로스: 1~6단원 출제
        uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원', '6단원'];
      } else if (bName.includes('파멸신') || bName.includes('기말고사') || bName.includes('final_god') || bName.includes('finalgod')) {
        // 기말고사 파멸신: 5~8단원 출제
        uFilter = ['5단원', '6단원', '7단원', '8단원'];
      } else if (bName.includes('나태') || bName.includes('거인') || bName.includes('sloth')) {
        // 방학 직전 나태신: 1~8단원 전범위 출제
        uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원', '6단원', '7단원', '8단원'];
      } else {
        uFilter = ['1단원', '2단원', '3단원', '4단원'];
      }
    } else if (uFilter === '1~4') {
      uFilter = ['1단원', '2단원', '3단원', '4단원'];
    } else if (uFilter === '1~5') {
      uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원'];
    } else if (uFilter === '1~6') {
      uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원', '6단원'];
    } else if (uFilter === '5~8') {
      uFilter = ['5단원', '6단원', '7단원', '8단원'];
    } else if (uFilter === '1~8') {
      uFilter = ['1단원', '2단원', '3단원', '4단원', '5단원', '6단원', '7단원', '8단원'];
    }

    const logEl = document.getElementById('raid-battle-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'none';
      logEl.innerHTML = '';
    }

    const raidListenBar = document.getElementById('raid-listening-bar');
    const questionEl = document.getElementById('raid-quiz-question');
    const optionsEl = document.getElementById('raid-quiz-options');
    if (questionEl) questionEl.classList.remove('burst-strike-armed');
    if (optionsEl) {
      optionsEl._forceTimeout = null;
      optionsEl.classList.remove('battle-mini-options');
      optionsEl.innerHTML = '';
    }
    const btnRaidNext = document.getElementById('btn-raid-next-turn');
    if (btnRaidNext) {
      btnRaidNext.classList.add('hidden');
      btnRaidNext.disabled = false;
      btnRaidNext.innerText = '다음 턴 ➔';
      btnRaidNext.style.opacity = '1';
      btnRaidNext.style.cursor = 'pointer';
    }

    const bm = window.BattleMechanics;
    const raidCfgNow = this.getActiveRaidConfig();
    if (raidCfgNow && raidCfgNow.isMemorialMidBoss && window.IrregularVerbQuiz) {
      if (window.ListeningTTS) window.ListeningTTS.hideBar(raidListenBar);
      const q = window.IrregularVerbQuiz.pickQuestion({ mobId: 'all', mode: 'subjective' });
      this.bossState.currentQuestion = q;
      if (bm) {
        if (typeof bm.prepareBossTurn === 'function') bm.prepareBossTurn('irreg_subjective');
        bm.startTurn('raid', 'irreg_subjective');
      }
      if (questionEl) {
        questionEl.innerHTML = window.IrregularVerbQuiz.renderQuestionCardHTML(q);
      }
      if (optionsEl) {
        optionsEl.classList.add('battle-mini-options');
        window.IrregularVerbQuiz.renderSubjectiveUI({
          ctx: 'raid',
          q,
          optionsEl,
          onResolve: ({ isCorrect }) => this.handleBossSubjectiveResult(q, isCorrect)
        });
      }
      return;
    }

    const isSlothTitan = this._isSlothTitanRaid(raidCfgNow);
    const rawUnitFilter = String((raidCfgNow && raidCfgNow.unitFilter) || 'AUTO').trim();
    const allowSlothIrregular = isSlothTitan && (!rawUnitFilter || rawUnitFilter === 'AUTO' || rawUnitFilter === 'ALL' || rawUnitFilter === '1~8');

    if (allowSlothIrregular && window.IrregularVerbQuiz && Math.random() < 0.35) {
      if (window.ListeningTTS) window.ListeningTTS.hideBar(raidListenBar);
      const q = window.IrregularVerbQuiz.pickQuestion({ mobId: 'all', mode: 'mixed' });
      this.bossState.currentQuestion = q;
      if (q.isSubjective) {
        if (bm) {
          if (typeof bm.prepareBossTurn === 'function') bm.prepareBossTurn('irreg_subjective');
          bm.startTurn('raid', 'irreg_subjective');
        }
        if (questionEl) {
          questionEl.innerHTML = window.IrregularVerbQuiz.renderQuestionCardHTML(q);
        }
        if (optionsEl) {
          optionsEl.classList.add('battle-mini-options');
          window.IrregularVerbQuiz.renderSubjectiveUI({
            ctx: 'raid',
            q,
            optionsEl,
            onResolve: ({ isCorrect }) => this.handleBossSubjectiveResult(q, isCorrect)
          });
        }
        this.startBossQuestionTimer(15000, 'irreg_subjective', q);
      } else {
        if (bm) {
          if (typeof bm.prepareBossTurn === 'function') bm.prepareBossTurn('mc4');
          bm.startTurn('raid', 'mc4');
        }
        if (questionEl) {
          questionEl.innerHTML = window.IrregularVerbQuiz.renderQuestionCardHTML(q);
        }
        if (optionsEl && Array.isArray(q.options)) {
          q.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-opt-btn has-choice-num';
            btn.dataset.optionValue = opt;
            btn.innerHTML = `<span class="quiz-choice-num">${idx + 1}</span><span class="quiz-choice-text">${this.escapeHtml(opt)}</span>`;
            btn.addEventListener('click', () => this.handleBossRaidAnswer(opt, btn));
            optionsEl.appendChild(btn);
          });
        }
        this.startBossQuestionTimer(10000, 'mc4', q);
      }
      return;
    }

    const turnPick = bm ? bm.pickTurnPattern('raid', uFilter, { disableParry: false }) : { type: 'mc4' };
    if ((turnPick.type === 'scramble' || turnPick.type === 'ox_parry') && bm && questionEl && optionsEl) {
      this.bossState.currentQuestion = null;
      if (window.ListeningTTS) window.ListeningTTS.hideBar(raidListenBar);
      if (typeof bm.prepareBossTurn === 'function') bm.prepareBossTurn(turnPick.type);
      bm.startTurn('raid', turnPick.type);
      if (turnPick.type === 'scramble') {
        bm.renderScrambleUI({
          ctx: 'raid',
          item: turnPick.item,
          questionEl,
          optionsEl,
          onResolve: (res) => this.resolveBossMiniTurn('scramble', res)
        });
        if (isSlothTitan) {
          this.startBossQuestionTimer(10000, 'scramble', turnPick.item);
        }
      } else {
        bm.renderOxParryUI({
          ctx: 'raid',
          item: turnPick.item,
          questionEl,
          optionsEl,
          onResolve: (res) => this.resolveBossMiniTurn('ox_parry', res)
        });
      }
      return;
    }

    const q = this.quizManager.getRandomQuestion(uFilter);
    if (!q) {
      this.showAlertDialog('출제할 영어 문제가 없습니다.');
      return;
    }
    this.bossState.currentQuestion = q;
    if (bm) {
      if (typeof bm.prepareBossTurn === 'function') bm.prepareBossTurn('mc4');
      bm.startTurn('raid', 'mc4');
    }

    if (questionEl) {
      if (typeof window.formatQuizQuestionHTML === 'function') {
        questionEl.innerHTML = window.formatQuizQuestionHTML(q.question);
      } else {
        questionEl.innerText = q.question;
      }
    }
    if (window.ListeningTTS) {
      if (q.isListening) {
        window.ListeningTTS.mountBar(raidListenBar, q, true);
      } else {
        window.ListeningTTS.mountPronunciationBar(raidListenBar, q, { revealAnswer: false });
      }
    }
    if (!optionsEl) return;

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn has-choice-num';
      btn.dataset.optionValue = opt;
      btn.innerHTML = `<span class="quiz-choice-num">${idx + 1}</span><span class="quiz-choice-text">${this.escapeHtml(opt)}</span>`;
      btn.addEventListener('click', () => this.handleBossRaidAnswer(opt, btn));
      optionsEl.appendChild(btn);
    });
    if (isSlothTitan) {
      this.startBossQuestionTimer(q.isListening ? 12000 : 10000, 'mc4', q);
    }
  }

  triggerBattleJuice(modalType, target, text, opts = {}) {
    const isRaid = (modalType === 'raid');
    const cardEl = isRaid
      ? (this.modalBossRaid && this.modalBossRaid.querySelector('.modal-card'))
      : document.getElementById('battle-modal-card');
    const boxId = isRaid
      ? (target === 'enemy' ? 'raid-boss-status-box' : 'raid-player-status-box')
      : (target === 'enemy' ? 'battle-mob-status-box' : 'battle-player-status-box');
    const boxEl = document.getElementById(boxId);

    if (cardEl && opts.shake !== false) {
      cardEl.classList.remove('battle-card-shake');
      void cardEl.offsetWidth;
      cardEl.classList.add('battle-card-shake');
    }
    if (boxEl) {
      const flashCls = opts.isHeal ? 'battle-flash-heal' : 'battle-flash-hit';
      boxEl.classList.remove('battle-flash-hit', 'battle-flash-heal');
      void boxEl.offsetWidth;
      boxEl.classList.add(flashCls);
      setTimeout(() => boxEl.classList.remove(flashCls), 280);

      if (text) {
        const numEl = document.createElement('div');
        numEl.className = 'battle-float-num';
        numEl.textContent = text;
        numEl.style.color = opts.isHeal ? '#4ade80' : (opts.isCrit ? '#fde047' : (target === 'player' ? '#f87171' : '#fb923c'));
        numEl.style.fontSize = opts.isCrit ? '21px' : '18px';
        boxEl.appendChild(numEl);
        setTimeout(() => { if (numEl.parentNode) numEl.remove(); }, 1280);
      }
    }
  }

  renderBossRaidDpsStrip() {
    const strip = document.getElementById('raid-dps-strip');
    const ranksEl = document.getElementById('raid-dps-ranks');
    const meEl = document.getElementById('raid-dps-me');
    if (!strip || !ranksEl || !meEl) return;

    const raidCfg = this.getActiveRaidConfig();
    if (!raidCfg || raidCfg.mode !== 'coop' || !raidCfg.active) {
      strip.classList.add('hidden');
      return;
    }

    let list = Array.isArray(window.BOSS_CONFIG && window.BOSS_CONFIG.leaderboard)
      ? window.BOSS_CONFIG.leaderboard
      : [];
    if (list.length === 0 && window.BOSS_CONFIG && window.BOSS_CONFIG.participants && typeof window.BOSS_CONFIG.participants === 'object') {
      list = Object.values(window.BOSS_CONFIG.participants)
        .filter(p => p && (Number(p.damage) || 0) > 0)
        .sort((a, b) => (b.damage || 0) - (a.damage || 0));
    }

    strip.classList.remove('hidden');
    if (list.length === 0) {
      ranksEl.innerHTML = '<span style="color:#94a3b8;">🏆 실시간 기여도 TOP 3 · 첫 공격을 성공시켜 1위에 올라보세요!</span>';
      meEl.textContent = '';
      return;
    }

    const mySid = this.playerData && this.playerData.studentId;
    const mySockId = this.networkManager && this.networkManager.socket && this.networkManager.socket.id;
    const myName = this.playerData && this.playerData.name;
    const isMeEntry = (entry) => {
      if (!entry) return false;
      if (mySid && mySid !== '교사' && entry.studentId && entry.studentId === mySid) return true;
      if (mySockId && entry.socketId && entry.socketId === mySockId) return true;
      return !!(myName && entry.name === myName);
    };

    const medals = ['🥇', '🥈', '🥉'];
    const top3 = list.slice(0, 3);
    ranksEl.innerHTML = top3.map((p, idx) => {
      const cls = `raid-dps-chip${idx === 0 ? ' rank-1' : ''}${isMeEntry(p) ? ' is-me' : ''}`;
      return `<span class="${cls}">${medals[idx]} ${this.escapeHtml(p.name || '학생')} ${(Number(p.damage) || 0).toLocaleString()}</span>`;
    }).join('');

    const myIdx = list.findIndex(isMeEntry);
    if (myIdx >= 0) {
      meEl.textContent = `내 딜량 ${(Number(list[myIdx].damage) || 0).toLocaleString()} (${myIdx + 1}위)`;
    } else {
      meEl.textContent = `내 딜량 ${(Number(this.bossState && this.bossState.damageDealt) || 0).toLocaleString()}`;
    }
  }

  _applyBossAttackDamage(myDmg, opts = {}) {
    this.bossState.hasAttacked = true;
    this.bossState.damageDealt = (this.bossState.damageDealt || 0) + myDmg;
    this.bossState.correctHits = (this.bossState.correctHits || 0) + 1;

    const raidCfg = this.getActiveRaidConfig();
    if (raidCfg.active && raidCfg.mode === 'coop' && this.networkManager.socket) {
      this.networkManager.socket.emit('boss_raid_attack', { damage: myDmg });
      return false;
    }
    this.bossState.currentHp = Math.max(0, this.bossState.currentHp - myDmg);
    if (this.bossState.currentHp <= 0) {
      this.clearBossQuestionTimer({ hideBar: true });
      this.updateBossRaidUI();
      const isCrit = !!opts.isCrit;
      this.triggerBattleJuice('raid', 'enemy', isCrit ? `⚡ 치명타 -${myDmg}!` : `-${myDmg}!`, { isCrit });
      if (raidCfg && raidCfg.isMemorialMidBoss) {
        const snapCfg = { ...raidCfg };
        if (this._soloBossClearTimer) clearTimeout(this._soloBossClearTimer);
        this._soloBossClearTimer = setTimeout(() => {
          this._soloBossClearTimer = null;
          this.claimMemorialMidBossVictory(snapCfg);
        }, 450);
        return true;
      }
      const clearedSnapshot = {
        bossName: raidCfg.name,
        rewardGold: raidCfg.rewardGold,
        rewardExp: raidCfg.rewardExp,
        isSoloClear: true,
        participantIds: (this.networkManager && this.networkManager.socket) ? [this.networkManager.socket.id] : [],
        participantStudentIds: this.playerData.studentId ? [this.playerData.studentId] : []
      };
      if (this._soloBossClearTimer) clearTimeout(this._soloBossClearTimer);
      this._soloBossClearTimer = setTimeout(() => {
        this._soloBossClearTimer = null;
        this.bossState.currentHp = this.bossState.maxHp;
        this.onBossRaidCleared(clearedSnapshot);
      }, 450);
      return true;
    }
    return false;
  }

  _computeBossBaseDamage() {
    const raidCfg = this.getActiveRaidConfig();
    const cw = window.CampusWeather;
    const wAtkMult = (cw && typeof cw.getAtkMult === 'function') ? cw.getAtkMult() : 1;
    const wDefMult = (cw && typeof cw.getDefMult === 'function') ? cw.getDefMult() : 1;
    const effAtk = Math.round(this.playerData.atk * wAtkMult);
    const effDef = Math.round(this.playerData.def * wDefMult);
    let baseDmg = Math.max(5, effAtk - (raidCfg.def || 0));
    if (this.playerData && (this.playerData.job === 'fighter' || this.playerData.job === 'wrestler')) {
      baseDmg = Math.round(baseDmg * 1.10);
    }
    return { cw, wAtkMult, wDefMult, effAtk, effDef, baseDmg };
  }

  _applyBossWrongPenalty() {
    const raidCfg = this.getActiveRaidConfig();
    const cw = window.CampusWeather;
    const wCounterMult = (cw && typeof cw.getCounterDmgMult === 'function') ? cw.getCounterDmgMult() : 1;
    const wDefMult = (cw && typeof cw.getDefMult === 'function') ? cw.getDefMult() : 1;
    const effDef = Math.max(0, Math.round((this.playerData.def || 0) * wDefMult));
    let incomingDmg = this.playerData.isTeacher ? 0 : Math.max(5, Math.round((raidCfg.atk || 35) * 100 / (100 + effDef)));
    const isMedic = !!(this.playerData && (this.playerData.job === 'medic' || this.playerData.job === 'doctor'));
    if (incomingDmg > 0 && isMedic) {
      incomingDmg = Math.max(1, Math.round(incomingDmg * 0.9));
    }
    if (incomingDmg > 0 && wCounterMult !== 1) {
      incomingDmg = Math.max(1, Math.round(incomingDmg * wCounterMult));
    }
    this.playerData.hp = Math.max(0, this.playerData.hp - incomingDmg);
    this.updateBossRaidUI();
    this.saveProgress(true);
    const wTag = (wCounterMult !== 1 && cw)
      ? (wCounterMult > 1 ? ` · ${cw.getMeta().icon} 반격 ${wCounterMult}배!` : ` · ${cw.getMeta().icon} 반격 ${Math.round((wCounterMult - 1) * 100)}%`)
      : '';
    return { incomingDmg, isMedic, wTag };
  }

  _finalizeBossTurnResult(isCorrect) {
    const logEl = document.getElementById('raid-battle-log');
    if (this.playerData.hp <= 0) {
      this.clearBossQuestionTimer({ hideBar: true });
      this.playerData.hp = 0;
      this.playerData.isFallen = true;
      this.engine.player.isFallen = true;
      this.updateHpBar();
      this.updateBossRaidUI();
      this.saveProgress(true);

      if (this.networkManager.socket) {
        this.networkManager.socket.emit('player_fallen', { name: this.playerData.name });
      }
      this.triggerPlayerFallenEffects();
      if (logEl) {
        logEl.innerHTML = `<b style="color:#ef4444; font-size:14px;">💀 쓰러졌습니다!</b><br><span style="color:#fde047; font-size:12px;">부활 방식을 선택하세요: 복도에서 부활(15%)하거나, 교실에서 친구의 부활 주문서(50%)를 기다릴 수 있습니다.</span>`;
      }
      if (window.ListeningTTS) {
        window.ListeningTTS.hideBar(document.getElementById('raid-listening-bar'));
      }
      const qEl = document.getElementById('raid-quiz-question');
      if (qEl) qEl.innerText = '💀 전투 불능 상태입니다. 부활 방식을 선택해 주세요.';

      const optionsEl = document.getElementById('raid-quiz-options');
      if (optionsEl) {
        optionsEl.classList.remove('battle-mini-options');
        optionsEl.innerHTML = `
          <div class="respawn-choice-container">
            <button id="btn-respawn-hallway" class="btn-respawn-choice btn-respawn-hallway">
              🏛️ 복도(출발지) 부활
              <span style="font-size:11.5px; opacity:0.9; font-weight:normal; margin-top:3px;">(체력 15% 회복 · 로비 귀환)</span>
            </button>
            <button id="btn-wait-revive" class="btn-respawn-choice btn-wait-revive">
              ⏳ 교실에서 대기하기
              <span style="font-size:11.5px; opacity:0.9; font-weight:normal; margin-top:3px;">(주문서 사용 시 체력 50% 복귀)</span>
            </button>
          </div>
        `;
      }
      document.getElementById('btn-raid-next-turn').classList.add('hidden');

      const btnRespawn = document.getElementById('btn-respawn-hallway');
      if (btnRespawn) btnRespawn.addEventListener('click', () => this.respawnAtHallway());
      const btnWait = document.getElementById('btn-wait-revive');
      if (btnWait) btnWait.addEventListener('click', () => this.showWaitingReviveState());
      return;
    }

    const nextBtn = document.getElementById('btn-raid-next-turn');
    if (this._raidNextCooldownTimer) {
      clearTimeout(this._raidNextCooldownTimer);
      this._raidNextCooldownTimer = null;
    }
    if (nextBtn) {
      nextBtn.classList.remove('hidden');
      if (!isCorrect) {
        nextBtn.disabled = true;
        nextBtn.innerHTML = this._renderCooldownClockHTML();
        nextBtn.style.opacity = '0.88';
        nextBtn.style.cursor = 'not-allowed';
        this._raidNextCooldownTimer = setTimeout(() => {
          this._raidNextCooldownTimer = null;
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.innerText = '다음 턴 ➔';
            nextBtn.style.opacity = '1';
            nextBtn.style.cursor = 'pointer';
          }
        }, 1500);
      } else {
        nextBtn.disabled = false;
        nextBtn.innerText = '다음 턴 ➔';
        nextBtn.style.opacity = '1';
        nextBtn.style.cursor = 'pointer';
      }
    }
  }

  _triggerBossHealEffect(bm, turnCtx) {
    if (turnCtx && turnCtx.healCapped) {
      return '🧪 회복 영창 발동 (누적 50% 상한 도달로 회복 없음)';
    }
    const raidCfg = this.getActiveRaidConfig();
    if (raidCfg && raidCfg.active && raidCfg.mode === 'coop' && this.networkManager && this.networkManager.socket) {
      this.networkManager.socket.emit('boss_raid_heal');
      return '🧪 저지 실패! 보스 HP 회복 영창 발동! (+2%)';
    }
    const maxHp = Math.max(50, this.bossState.maxHp || raidCfg.maxHp || 2000);
    const cap = (turnCtx && turnCtx.bossHealCap) || Math.round(maxHp * 0.50);
    const healedSoFar = (turnCtx && turnCtx.bossHealTotal) || 0;
    const remCap = Math.max(0, cap - healedSoFar);
    const rawHeal = Math.max(25, Math.round(maxHp * 0.05));
    const healAmt = Math.min(rawHeal, remCap, Math.max(0, maxHp - this.bossState.currentHp));
    if (healAmt > 0) {
      this.bossState.currentHp = Math.min(maxHp, this.bossState.currentHp + healAmt);
      if (this.activeRaidConfig) this.activeRaidConfig.currentHp = this.bossState.currentHp;
      if (bm && typeof bm.addLocalBossHeal === 'function') bm.addLocalBossHeal(healAmt);
      return `🧪 저지 실패! 보스가 <b>+${healAmt} HP</b> 회복했습니다!`;
    }
    return '🧪 회복 영창 (보스 체력 최대/상한)';
  }

  _resolveBossIntentOutcome({ isCorrect, pattern, myBaseDmg, effDef, bossAtk, wAtkNote, wDefNote, comboTag, burstTag, attackVerbHtml, wrongLeadHtml }) {
    const logEl = document.getElementById('raid-battle-log');
    const bm = window.BattleMechanics;
    const turnCtx = (bm && typeof bm.getBossTurnContext === 'function') ? bm.getBossTurnContext() : { tier: 0, intent: null, stance: 'attack' };
    const tier = turnCtx.tier || 0;
    const intentId = (turnCtx.intent && turnCtx.intent.id) || 'normal';
    const stance = turnCtx.stance || 'attack';
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const activeCfgForEnrage = this.getActiveRaidConfig();
    const isEnragedColossus = !!(
      activeCfgForEnrage &&
      activeCfgForEnrage.isMemorialMidBoss &&
      this.bossState &&
      this.bossState.currentHp <= Math.floor((this.bossState.maxHp || 1000) * 0.5)
    );
    const effBossAtk = isEnragedColossus ? Math.round((bossAtk || 75) * 1.25) : bossAtk;
    // 정답 시 반격 세기(hitPower = ATK × 0.40) · 오답 응징(A안: ATK × 100/(100+effDef)) 모두 방어력 비율 경감 적용
    const baseHitPower = (activeCfgForEnrage && Number(activeCfgForEnrage.hitPower) > 0)
      ? Number(activeCfgForEnrage.hitPower)
      : Math.max(5, Math.round((bossAtk || 35) * 0.40));
    const effHitPower = isEnragedColossus ? Math.round(baseHitPower * 1.25) : baseHitPower;
    const cw = window.CampusWeather;
    const wDefMult = (cw && typeof cw.getDefMult === 'function') ? cw.getDefMult() : 1;
    const resolvedEffDef = (Number(effDef) > 0)
      ? Number(effDef)
      : Math.max(0, Math.round((this.playerData.def || 0) * wDefMult));
    const hitDmg = (mult = 1) => Math.max(1, Math.round(effHitPower * mult * 100 / (100 + resolvedEffDef)));
    const wCounterMult = (cw && typeof cw.getCounterDmgMult === 'function') ? cw.getCounterDmgMult() : 1;
    const isMedic = !!(this.playerData && (this.playerData.job === 'medic' || this.playerData.job === 'doctor'));

    const calcWrongDmg = (mult = 1) => {
      if (isTeacher) return 0;
      let d = Math.max(5, Math.round(effBossAtk * 100 / (100 + resolvedEffDef)));
      if (d > 0 && isMedic) d = Math.max(1, Math.round(d * 0.9));
      if (d > 0 && wCounterMult !== 1) d = Math.max(1, Math.round(d * wCounterMult));
      if (mult !== 1) d = Math.max(1, Math.round(d * mult));
      return d;
    };
    const wWrongTag = (wCounterMult !== 1 && cw)
      ? (wCounterMult > 1 ? ` · ${cw.getMeta().icon} 반격 ${wCounterMult}배!` : ` · ${cw.getMeta().icon} 반격 ${Math.round((wCounterMult - 1) * 100)}%`)
      : '';
    const normalCorrectDmg = isTeacher ? 0 : hitDmg(1);

    if (isCorrect) {
      let finalDmg = myBaseDmg;
      let incomingDmg = normalCorrectDmg;
      const extraNotes = [];

      if (tier >= 1) {
        if (intentId === 'heavy_strike') {
          const rawHeavy = isTeacher ? 0 : hitDmg(3);
          if (stance === 'defend') {
            finalDmg = myBaseDmg;
            incomingDmg = isTeacher ? 0 : Math.round(rawHeavy * 0.20);
            extraNotes.push('🛡️ 완벽 방어! 강공격 피해 80% 감소 + 1배 반사!');
          } else {
            incomingDmg = rawHeavy;
            extraNotes.push('💥 강공격 방어 실패 (3배 피해 피격)!');
          }
        } else if (intentId === 'thorn_shield') {
          if (stance === 'interrupt') {
            finalDmg = myBaseDmg;
            extraNotes.push('⚡ 가시 보호막 파괴!');
          } else if (stance === 'attack') {
            finalDmg = Math.max(5, Math.round(myBaseDmg * 0.5));
            incomingDmg = isTeacher ? 0 : Math.max(Math.round(hitDmg(1) * 0.6), hitDmg(2));
            extraNotes.push('🛡️ 가시 보호막에 딜 반감 & 2배 강한 반격!');
          } else {
            finalDmg = Math.max(3, Math.round(myBaseDmg * 0.25));
            incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 0.20);
            extraNotes.push('🛡️ 방어 태세로 가시 회피 (피해 80% 감소)');
          }
        } else if (intentId === 'heal_cast') {
          if (stance === 'interrupt') {
            extraNotes.push('⚡ 회복 영창 차단 성공!');
          } else {
            if (stance === 'defend') {
              finalDmg = Math.max(3, Math.round(myBaseDmg * 0.5));
              incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 0.20);
            }
            extraNotes.push(this._triggerBossHealEffect(bm, turnCtx));
          }
        } else if (intentId === 'overload') {
          if (stance === 'attack') {
            finalDmg = Math.max(5, Math.round(myBaseDmg * 1.5));
            incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 1.5);
            extraNotes.push('🔥 마력 과부하 맞딜! (공격·피격 1.5배)');
          } else if (stance === 'defend') {
            finalDmg = Math.max(3, Math.round(myBaseDmg * 0.5));
            incomingDmg = 0;
            extraNotes.push('🛡️ 과부하 안전 회피! (받는 피해 0)');
          } else {
            incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 1.5);
            extraNotes.push('🔥 과부하 1.5배 피격!');
          }
        } else if (intentId === 'potion_seal') {
          if (stance === 'interrupt') {
            extraNotes.push('⚡ 집중 방해 차단 성공!');
          } else {
            if (stance === 'defend') {
              finalDmg = Math.max(3, Math.round(myBaseDmg * 0.5));
              incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 0.20);
            }
            if (bm && typeof bm.applyPotionSeal === 'function') bm.applyPotionSeal(2);
            extraNotes.push('🌀 저지 실패! 다음 2턴 물약 봉인 🔒');
          }
        } else {
          if (stance === 'defend') {
            finalDmg = Math.max(3, Math.round(myBaseDmg * 0.5));
            incomingDmg = isTeacher ? 0 : Math.round(normalCorrectDmg * 0.20);
            extraNotes.push('🛡️ 방어 태세 (피해 80% 감소)');
          } else if (stance === 'interrupt') {
            finalDmg = Math.max(5, Math.round(myBaseDmg * 0.85));
          }
        }
      }

      const isRaidCrit = !!(burstTag && burstTag.length > 0);
      if (this._applyBossAttackDamage(finalDmg, { isCrit: isRaidCrit })) return;

      this.playerData.hp = Math.max(0, this.playerData.hp - incomingDmg);
      this.updateBossRaidUI();
      this.saveProgress(true);

      this.triggerBattleJuice('raid', 'enemy', isRaidCrit ? `⚡ 치명타 -${finalDmg}!` : `-${finalDmg}!`, { isCrit: isRaidCrit });
      if (incomingDmg > 0) {
        this.triggerBattleJuice('raid', 'player', `-${incomingDmg} HP`, { shake: false });
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        const noteLine = extraNotes.length > 0 ? `<br><span style="color:#fde047; font-size:12px;">${extraNotes.join(' · ')}</span>` : '';
        const counterText = incomingDmg > 0
          ? `/ 💥 보스 반격 <b>-${incomingDmg} HP</b>${wDefNote}`
          : `/ 🛡️ 피해 0 (${effDef > 0 ? `방어${wDefNote}` : '회피'})!`;
        logEl.innerHTML = `${attackVerbHtml} <b>-${finalDmg} HP</b>${wAtkNote}${comboTag}${burstTag} ${counterText}${noteLine}`;
      }
    } else {
      let mult = 1;
      const failNotes = [];
      if (tier >= 1) {
        if (intentId === 'heavy_strike') {
          mult = 3;
          failNotes.push('💥 3배 강공격 피격!');
        } else if (intentId === 'thorn_shield') {
          mult = 2;
          failNotes.push('🛡️ 2배 가시 반격 피격!');
        } else if (intentId === 'overload') {
          mult = 1.5;
          failNotes.push('🔥 과부하 1.5배 피격!');
        } else if (intentId === 'heal_cast') {
          failNotes.push(this._triggerBossHealEffect(bm, turnCtx));
        } else if (intentId === 'potion_seal') {
          if (bm && typeof bm.applyPotionSeal === 'function') bm.applyPotionSeal(2);
          failNotes.push('🌀 다음 2턴 물약 봉인 🔒!');
        }
      }

      const incomingDmg = calcWrongDmg(mult);
      this.playerData.hp = Math.max(0, this.playerData.hp - incomingDmg);
      this.updateBossRaidUI();
      this.saveProgress(true);
      if (incomingDmg > 0) {
        this.triggerBattleJuice('raid', 'player', `-${incomingDmg} HP`);
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        const noteLine = failNotes.length > 0 ? `<br><span style="color:#fca5a5; font-size:12px;">${failNotes.join(' · ')}</span>` : '';
        logEl.innerHTML = `${wrongLeadHtml} / 🚨 <b>보스 반격 -${incomingDmg} HP</b> (${isMedic ? '🛡️ 방어력 경감 · 🩺 메딕 -10%' : '🛡️ 방어력 경감'}${wWrongTag})${noteLine}`;
      }
    }

    this._finalizeBossTurnResult(isCorrect);
  }

  resolveBossMiniTurn(pattern, res) {
    if (!res || this._bossQuestionResolved) return;
    this._bossQuestionResolved = true;
    this.clearBossQuestionTimer({ hideBar: false });
    const logEl = document.getElementById('raid-battle-log');
    const raidCfg = this.getActiveRaidConfig();
    const bossAtk = raidCfg.atk || 35;

    if (pattern === 'ox_parry') {
      if (res.isCorrect) {
        if (window.AudioManager) window.AudioManager.playCorrect();
        const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
          ? window.BattleMechanics.onCorrect('raid')
          : null;
        const { baseDmg } = this._computeBossBaseDamage();
        const myDmg = Math.max(5, Math.round(baseDmg * 1.20 * (bmRes ? bmRes.totalMult : 1)));
        const isParryCrit = !!(bmRes && bmRes.burstUsed);
        if (this._applyBossAttackDamage(myDmg, { isCrit: isParryCrit })) return;

        this.updateBossRaidUI();
        this.saveProgress(true);
        this.triggerBattleJuice('raid', 'enemy', isParryCrit ? `⚡ 치명타 -${myDmg}!` : `🛡️ 패링 -${myDmg}!`, { isCrit: isParryCrit });
        if (logEl) {
          if (logEl.style) logEl.style.display = 'block';
          const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
          const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';
          logEl.innerHTML = `🛡️ <b>완벽 패링 성공!</b> 피해 0 + 보스 반격 <b>-${myDmg} HP</b>${comboTag}${burstTag}<br><span style="color:#93c5fd; font-size:11.5px;">💡 ${res.explanation || ''}</span>`;
        }
      } else {
        if (window.AudioManager) window.AudioManager.playWrong();
        if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
          window.BattleMechanics.onWrong('raid');
        }
        const { incomingDmg, isMedic, wTag } = this._applyBossWrongPenalty();
        if (incomingDmg > 0) {
          this.triggerBattleJuice('raid', 'player', `-${incomingDmg} HP`);
        }
        if (logEl) {
          if (logEl.style) logEl.style.display = 'block';
          const reasonLabel = res.timedOut ? '⏰ 시간 초과! 패링 실패!' : '💥 패링 실패!';
          logEl.innerHTML = `${reasonLabel} (정답: <b>${res.expectedAnswer}</b> · ${res.explanation || ''}) / 🚨 <b>보스 강타 -${incomingDmg} HP</b> (${isMedic ? '🛡️ 방어력 경감 · 🩺 메딕 -10%' : '🛡️ 방어력 경감'}${wTag})`;
        }
      }
      this._finalizeBossTurnResult(res.isCorrect);
      return;
    }

    // 'scramble' mini-turn integrates cleanly with Boss Intents & Stances
    if (res.isCorrect) {
      if (window.AudioManager) window.AudioManager.playCorrect();
      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('raid')
        : null;
      const { cw, wAtkMult, wDefMult, effDef, baseDmg } = this._computeBossBaseDamage();
      const myBaseDmg = Math.max(5, Math.round(baseDmg * 1.10 * (bmRes ? bmRes.totalMult : 1)));
      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';
      const wAtkNote = wAtkMult > 1 && cw ? ` (${cw.getMeta().icon} ATK +${Math.round((wAtkMult - 1) * 100)}%)` : '';
      const wDefNote = wDefMult > 1 && cw ? ` · ${cw.getMeta().icon} DEF +${Math.round((wDefMult - 1) * 100)}%` : '';
      this._resolveBossIntentOutcome({
        isCorrect: true,
        pattern,
        myBaseDmg,
        effDef,
        bossAtk,
        wAtkNote,
        wDefNote,
        comboTag,
        burstTag,
        attackVerbHtml: '🧩 <b>어순 완성 (+10%)!</b> 보스에게'
      });
    } else {
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('raid');
      }
      this._resolveBossIntentOutcome({
        isCorrect: false,
        pattern,
        myBaseDmg: 0,
        effDef: this._computeBossBaseDamage().effDef,
        bossAtk,
        wrongLeadHtml: `😢 어순 오답 (정답: <b>${res.expectedText}</b>)`
      });
    }
  }

  handleBossRaidAnswer(selectedOpt, btnEl) {
    if (!btnEl || btnEl.disabled || this._bossQuestionResolved) return;
    const q = this.bossState.currentQuestion;
    if (!q) return;
    this._bossQuestionResolved = true;
    this.clearBossQuestionTimer({ hideBar: false });
    if (window.ListeningTTS) {
      window.ListeningTTS.stop();
      if (!q.isListening && !q.isIrregularVerb) {
        window.ListeningTTS.mountPronunciationBar(document.getElementById('raid-listening-bar'), q, { revealAnswer: true });
      }
    }
    const isCorrect = (selectedOpt === q.answer);
    const allBtns = document.getElementById('raid-quiz-options').querySelectorAll('.quiz-opt-btn');
    allBtns.forEach(b => b.disabled = true);

    const raidCfg = this.getActiveRaidConfig();
    const bossAtk = raidCfg.atk || 35;
    const verbNote = (q.isIrregularVerb && q.verbSummary)
      ? `<br><span style="color:#fde047;">📖 ${this.escapeHtml(q.verbSummary)}</span>`
      : '';

    if (isCorrect) {
      btnEl.classList.add('correct');
      if (window.AudioManager) window.AudioManager.playCorrect();
      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('raid')
        : null;
      const { cw, wAtkMult, wDefMult, effDef, baseDmg } = this._computeBossBaseDamage();
      const myBaseDmg = Math.max(5, Math.round(baseDmg * (bmRes ? bmRes.totalMult : 1)));
      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';
      const wAtkNote = wAtkMult > 1 && cw ? ` (${cw.getMeta().icon} ATK +${Math.round((wAtkMult - 1) * 100)}%)` : '';
      const wDefNote = wDefMult > 1 && cw ? ` · ${cw.getMeta().icon} DEF +${Math.round((wDefMult - 1) * 100)}%` : '';
      this._resolveBossIntentOutcome({
        isCorrect: true,
        pattern: 'mc4',
        myBaseDmg,
        effDef,
        bossAtk,
        wAtkNote,
        wDefNote,
        comboTag,
        burstTag,
        attackVerbHtml: verbNote ? `⚔️ 정답!${verbNote} 보스에게` : '⚔️ 보스에게'
      });
    } else {
      btnEl.classList.add('wrong');
      allBtns.forEach(b => {
        if ((b.dataset.optionValue || b.innerText) === q.answer) b.classList.add('correct');
      });
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('raid');
      }
      this._resolveBossIntentOutcome({
        isCorrect: false,
        pattern: 'mc4',
        myBaseDmg: 0,
        effDef: this._computeBossBaseDamage().effDef,
        bossAtk,
        wrongLeadHtml: `😢 오답 (정답: ${this.escapeHtml(q.answer)})${verbNote}`
      });
    }
  }

  handleBossSubjectiveResult(q, isCorrect) {
    if (!q || this._bossQuestionResolved) return;
    this._bossQuestionResolved = true;
    this.clearBossQuestionTimer({ hideBar: false });
    const raidCfg = this.getActiveRaidConfig();
    const bossAtk = raidCfg.atk || 35;
    const verbNote = q.verbSummary ? `<br><span style="color:#fde047;">📖 ${this.escapeHtml(q.verbSummary)}</span>` : '';

    if (isCorrect) {
      if (window.AudioManager) window.AudioManager.playCorrect();
      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('raid')
        : null;
      const { cw, wAtkMult, wDefMult, effDef, baseDmg } = this._computeBossBaseDamage();
      const myBaseDmg = Math.max(5, Math.round(baseDmg * (bmRes ? bmRes.totalMult : 1)));
      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';
      const wAtkNote = wAtkMult > 1 && cw ? ` (${cw.getMeta().icon} ATK +${Math.round((wAtkMult - 1) * 100)}%)` : '';
      const wDefNote = wDefMult > 1 && cw ? ` · ${cw.getMeta().icon} DEF +${Math.round((wDefMult - 1) * 100)}%` : '';
      this._resolveBossIntentOutcome({
        isCorrect: true,
        pattern: 'irreg_subjective',
        myBaseDmg,
        effDef,
        bossAtk,
        wAtkNote,
        wDefNote,
        comboTag,
        burstTag,
        attackVerbHtml: `✍️ 정답!${verbNote} 보스에게`
      });
    } else {
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('raid');
      }
      this._resolveBossIntentOutcome({
        isCorrect: false,
        pattern: 'irreg_subjective',
        myBaseDmg: 0,
        effDef: this._computeBossBaseDamage().effDef,
        bossAtk,
        wrongLeadHtml: `😢 오답!${verbNote}`
      });
    }
  }

  // ========================================================
  // 1:1 FIELD MONSTER BATTLE (농구장 1:1 퀴즈 대결)
  // ========================================================
  startFieldMonsterBattle(mob) {
    if (!mob) return;
    if (this.playerData.hp <= 0 || this.playerData.isFallen) {
      this.showAlertDialog('😵 [체력 고갈]\n\n현재 체력이 0입니다! 가방(🎒)에서 물약을 마시거나 안전한 곳에서 휴식을 취한 뒤 도전하세요!');
      return;
    }
    this.currentFieldMob = mob;
    this.fieldBattleListeningBonus = false;
    mob.inBattle = true;
    const isMemorialStart = !!(mob && (mob.court === 'memorial' || (mob.id && mob.id.startsWith('mem_mob_')) || (this.engine && this.engine.player && this.engine.player.room === 'playground_memorial')));
    if (isMemorialStart && window.IrregularVerbQuiz && mob && mob.id) {
      window.IrregularVerbQuiz.resetBattleFormat(mob.id);
    }
    this.modalFieldBattle.classList.remove('hidden');
    this.updateFieldBattleUI();
    if (window.BattleMechanics) window.BattleMechanics.resetBattle('field');
    this.loadNextFieldBattleQuestion();
  }

  closeFieldBattleModal() {
    if (this._fieldNextCooldownTimer) {
      clearTimeout(this._fieldNextCooldownTimer);
      this._fieldNextCooldownTimer = null;
    }
    if (this._fieldVictoryTimer) {
      clearTimeout(this._fieldVictoryTimer);
      this._fieldVictoryTimer = null;
    }
    if (this._fieldDefeatTimer) {
      clearTimeout(this._fieldDefeatTimer);
      this._fieldDefeatTimer = null;
    }
    const btnNext = document.getElementById('btn-battle-next-turn');
    if (btnNext) {
      btnNext.disabled = false;
      btnNext.innerText = '다음 턴 ➔';
      btnNext.style.opacity = '1';
      btnNext.style.cursor = 'pointer';
    }
    if (window.BattleMechanics) window.BattleMechanics.resetBattle('field');
    if (window.ListeningTTS) {
      window.ListeningTTS.hideBar(document.getElementById('battle-listening-bar'));
    }
    if (this.currentFieldMob) {
      if (!this.currentFieldMob.defeated && this.currentFieldMob.maxHp) {
        this.currentFieldMob.hp = this.currentFieldMob.maxHp;
      }
      this.currentFieldMob.inBattle = false;
      this.currentFieldMob = null;
    }
    if (this.modalFieldBattle) {
      this.modalFieldBattle.classList.add('hidden');
    }
  }

  updateFieldBattleUI() {
    if (!this.currentFieldMob) return;
    this.recalcCombatStats();

    const mob = this.currentFieldMob;
    const mobPct = Math.max(0, Math.min(100, Math.floor((mob.hp / mob.maxHp) * 100)));
    const titleEl = document.getElementById('battle-monster-title');
    if (titleEl) titleEl.innerText = `${mob.icon} ${mob.name} [1:1 배틀]`;

    const mobLabel = document.getElementById('battle-mob-name-label');
    if (mobLabel) mobLabel.innerText = `${mob.icon} ${mob.name}`;

    const mobHpText = document.getElementById('battle-mob-hp-text');
    if (mobHpText) mobHpText.innerText = `HP ${mob.hp} / ${mob.maxHp}`;

    const mobHpFill = document.getElementById('battle-mob-hp-fill');
    if (mobHpFill) mobHpFill.style.width = `${mobPct}%`;
    const mobHpTrail = document.getElementById('battle-mob-hp-trail');
    if (mobHpTrail) mobHpTrail.style.width = `${mobPct}%`;

    const pName = document.getElementById('battle-player-name-label');
    if (pName) pName.innerText = this.playerData.name || '내 체력';

    const cwField = window.CampusWeather;
    const effFieldAtk = Math.round(this.playerData.atk * ((cwField && typeof cwField.getAtkMult === 'function') ? cwField.getAtkMult() : 1));
    const effFieldDef = Math.round(this.playerData.def * ((cwField && typeof cwField.getDefMult === 'function') ? cwField.getDefMult() : 1));
    const pAtk = document.getElementById('battle-player-atk');
    if (pAtk) pAtk.innerText = effFieldAtk;

    const pDef = document.getElementById('battle-player-def');
    if (pDef) pDef.innerText = effFieldDef;

    const pHpText = document.getElementById('battle-player-hp');
    if (pHpText) pHpText.innerText = `HP ${this.playerData.hp} / ${this.playerData.maxHp}`;

    const pPct = Math.max(0, Math.min(100, Math.floor((this.playerData.hp / this.playerData.maxHp) * 100)));
    const pHpFill = document.getElementById('battle-player-hp-fill');
    if (pHpFill) {
      pHpFill.style.width = `${pPct}%`;
      if (pPct > 50) pHpFill.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
      else if (pPct > 20) pHpFill.style.background = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
      else pHpFill.style.background = 'linear-gradient(90deg, #ef4444, #f87171)';
    }
    const pHpTrail = document.getElementById('battle-player-hp-trail');
    if (pHpTrail) pHpTrail.style.width = `${pPct}%`;

    this.updateCombatPotionButtons('battle');

    const isHistory = !!(mob && (mob.court === 'history' || (mob.id && mob.id.startsWith('hist_')) || (this.engine && this.engine.player && this.engine.player.room === 'room_history')));
    const isFutsal = !!(mob && mob.court === 'futsal');
    const isCafeteria = !!(mob && (mob.court === 'cafeteria' || (mob.id && (mob.id.startsWith('caf_') || mob.id.startsWith('battle_'))) || (this.engine && this.engine.player && this.engine.player.room === 'room_cafeteria')));
    const isGym = !!(mob && (mob.court === 'gym' || (mob.id && mob.id.startsWith('gym_mob_')) || (this.engine && this.engine.player && this.engine.player.room === 'room_gym')));
    const isMemorial = !!(mob && (mob.court === 'memorial' || (mob.id && mob.id.startsWith('mem_mob_')) || (this.engine && this.engine.player && this.engine.player.room === 'playground_memorial')));
    const unitName = isMemorial
      ? (window.IrregularVerbQuiz ? `불규칙동사 · ${window.IrregularVerbQuiz.getStageLabel(mob)}` : '불규칙동사 86종 (100주년 기념관 언덕)')
      : (isGym
        ? '8단원 (L8. Give Your Hand, Give Your Heart)'
        : (isCafeteria
          ? '7단원 (L7. Tasty World)'
          : (isHistory
            ? '5~6단원 (Walk into Korea · The Beauty of Art)'
            : (isFutsal
              ? '6단원 (L6. The Beauty of Art)'
              : '5단원 (Walk into Korea)'))));

    const badgeEl = document.getElementById('battle-quiz-unit-badge');
    const headerEl = document.getElementById('battle-modal-header');
    const cardEl = document.getElementById('battle-modal-card');

    if (badgeEl) {
      if (isMemorial) {
        badgeEl.innerText = window.IrregularVerbQuiz
          ? `🏛️ 100주년 언덕 · ${window.IrregularVerbQuiz.getStageLabel(mob)}`
          : '🏛️ 100주년 기념관 언덕 1:1 배틀 · 불규칙동사';
        badgeEl.style.background = '#b45309';
      } else if (isGym) {
        badgeEl.innerText = '🏛️ 숭실 체육관 1:1 배틀 · 8단원 (L8. Give Your Hand, Give Your Heart)';
        badgeEl.style.background = '#0284c7';
      } else if (isCafeteria) {
        badgeEl.innerText = mob.isStudent ? '🍱 식사 예절 1:1 지도 배틀 · 7단원 (L7. Tasty World)' : '🍱 학생 급식실 1:1 배틀 · 7단원 (L7. Tasty World)';
        badgeEl.style.background = '#059669';
      } else if (isHistory) {
        badgeEl.innerText = '🏛️ 숭실 역사관 1:1 배틀 · 5~6단원 (Walk into Korea · The Beauty of Art)';
        badgeEl.style.background = '#7e22ce';
      } else if (isFutsal) {
        badgeEl.innerText = '⚽ 풋살장 1:1 배틀 · 6단원 (L6. The Beauty of Art)';
        badgeEl.style.background = '#059669';
      } else {
        badgeEl.innerText = '🏀 농구장 1:1 배틀 · 5단원 (L5. Walk into Korea)';
        badgeEl.style.background = '#ea580c';
      }
    }

    if (headerEl) {
      if (isMemorial) {
        headerEl.style.background = 'linear-gradient(135deg, #334155, #78350f)';
        headerEl.style.borderBottom = '2px solid #facc15';
      } else if (isGym) {
        headerEl.style.background = 'linear-gradient(135deg, #0c4a6e, #0369a1)';
        headerEl.style.borderBottom = '2px solid #38bdf8';
      } else if (isCafeteria) {
        headerEl.style.background = 'linear-gradient(135deg, #065f46, #047857)';
        headerEl.style.borderBottom = '2px solid #34d399';
      } else if (isHistory) {
        headerEl.style.background = 'linear-gradient(135deg, #4c1d95, #6b21a8)';
        headerEl.style.borderBottom = '2px solid #a855f7';
      } else if (isFutsal) {
        headerEl.style.background = 'linear-gradient(135deg, #064e3b, #047857)';
        headerEl.style.borderBottom = '2px solid #10b981';
      } else {
        headerEl.style.background = 'linear-gradient(135deg, #7c2d12, #c2410c)';
        headerEl.style.borderBottom = '2px solid #ea580c';
      }
    }

    if (cardEl) {
      if (isMemorial) {
        cardEl.style.border = '2.5px solid #facc15';
      } else if (isGym) {
        cardEl.style.border = '2.5px solid #0ea5e9';
      } else if (isCafeteria) {
        cardEl.style.border = '2.5px solid #10b981';
      } else if (isHistory) {
        cardEl.style.border = '2.5px solid #a855f7';
      } else if (isFutsal) {
        cardEl.style.border = '2.5px solid #10b981';
      } else {
        cardEl.style.border = '2.5px solid #f97316';
      }
    }
    if (window.BattleMechanics && typeof window.BattleMechanics.renderBar === 'function') {
      window.BattleMechanics.renderBar('field');
    }
  }

  _getFieldCourtKey(mob) {
    const room = this.engine && this.engine.player && this.engine.player.room;
    if ((mob && (mob.court === 'memorial' || (mob.id && mob.id.startsWith('mem_mob_')))) || room === 'playground_memorial') {
      return 'memorial';
    }
    if ((mob && (mob.court === 'history' || (mob.id && mob.id.startsWith('hist_')))) || room === 'room_history') {
      return 'history';
    }
    if ((mob && (mob.court === 'cafeteria' || (mob.id && (mob.id.startsWith('caf_') || mob.id.startsWith('battle_'))))) || room === 'room_cafeteria') {
      return 'cafeteria';
    }
    if ((mob && (mob.court === 'gym' || (mob.id && mob.id.startsWith('gym_mob_')))) || room === 'room_gym') {
      return 'gym';
    }
    if (mob && mob.court === 'futsal') {
      return 'futsal';
    }
    return 'basketball';
  }

  _recordFieldRevenge(courtKey, q, isCorrect) {
    if (!courtKey || courtKey === 'memorial' || !q) return;
    const key = q.subId || q.id;
    if (!key) return;
    if (!this._fieldRevengeQueues) this._fieldRevengeQueues = {};
    if (!Array.isArray(this._fieldRevengeQueues[courtKey])) {
      this._fieldRevengeQueues[courtKey] = [];
    }
    const queue = this._fieldRevengeQueues[courtKey].filter(entry => entry && entry.key !== key);
    if (!isCorrect) {
      queue.push({
        key,
        q: { ...q, isRevenge: false },
        dueIn: 2
      });
      if (queue.length > 12) queue.shift();
    }
    this._fieldRevengeQueues[courtKey] = queue;
  }

  _popDueFieldRevenge(courtKey) {
    if (!courtKey || courtKey === 'memorial' || !this._fieldRevengeQueues) return null;
    const queue = this._fieldRevengeQueues[courtKey];
    if (!Array.isArray(queue) || queue.length === 0) return null;
    queue.forEach(entry => {
      if (entry) entry.dueIn -= 1;
    });
    const idx = queue.findIndex(entry => entry && entry.dueIn <= 0);
    if (idx < 0) return null;
    const picked = queue.splice(idx, 1)[0];
    if (!picked || !picked.q) return null;
    const baseQ = picked.q;
    const out = { ...baseQ, isRevenge: true };
    if (Array.isArray(baseQ.options)) {
      const opts = baseQ.options.slice();
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = opts[i];
        opts[i] = opts[j];
        opts[j] = tmp;
      }
      out.options = opts;
    }
    return out;
  }

  loadNextFieldBattleQuestion() {
    const mob = this.currentFieldMob;
    const isHistory = !!(mob && (mob.court === 'history' || (mob.id && mob.id.startsWith('hist_')) || (this.engine && this.engine.player && this.engine.player.room === 'room_history')));
    const isFutsal = !!(mob && mob.court === 'futsal');
    const isCafeteria = !!(mob && (mob.court === 'cafeteria' || (mob.id && (mob.id.startsWith('caf_') || mob.id.startsWith('battle_'))) || (this.engine && this.engine.player && this.engine.player.room === 'room_cafeteria')));
    const isGym = !!(mob && (mob.court === 'gym' || (mob.id && mob.id.startsWith('gym_mob_')) || (this.engine && this.engine.player && this.engine.player.room === 'room_gym')));
    const isMemorial = !!(mob && (mob.court === 'memorial' || (mob.id && mob.id.startsWith('mem_mob_')) || (this.engine && this.engine.player && this.engine.player.room === 'playground_memorial')));
    const unitFilter = isMemorial
      ? ['5단원', '6단원', '7단원', '8단원']
      : (isGym
        ? '8단원'
        : (isCafeteria
          ? '7단원'
          : (isHistory
            ? ['5단원', '6단원']
            : (isFutsal ? '6단원' : '5단원'))));

    const logEl = document.getElementById('battle-action-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'none';
      logEl.innerHTML = '';
    }

    const battleListenBar = document.getElementById('battle-listening-bar');
    const qEl = document.getElementById('battle-quiz-question');
    const optEl = document.getElementById('battle-quiz-options');
    if (qEl) qEl.classList.remove('burst-strike-armed');
    if (optEl) {
      optEl.classList.remove('battle-mini-options');
      optEl.innerHTML = '';
    }
    if (this._fieldNextCooldownTimer) {
      clearTimeout(this._fieldNextCooldownTimer);
      this._fieldNextCooldownTimer = null;
    }
    const btnNext = document.getElementById('btn-battle-next-turn');
    if (btnNext) {
      btnNext.classList.add('hidden');
      btnNext.disabled = false;
      btnNext.innerText = '다음 턴 ➔';
      btnNext.style.opacity = '1';
      btnNext.style.cursor = 'pointer';
    }

    const bm = window.BattleMechanics;
    if (isMemorial && window.IrregularVerbQuiz) {
      if (window.ListeningTTS) window.ListeningTTS.hideBar(battleListenBar);
      const q = window.IrregularVerbQuiz.pickQuestion({ mobId: (mob && mob.id) || 'all', mode: 'mixed' });
      this.fieldBattleQuestion = q;
      if (qEl) {
        qEl.innerHTML = window.IrregularVerbQuiz.renderQuestionCardHTML(q);
      }
      if (q.isSubjective) {
        if (bm) bm.startTurn('field', 'irreg_subjective');
        if (optEl) {
          optEl.classList.add('battle-mini-options');
          window.IrregularVerbQuiz.renderSubjectiveUI({
            ctx: 'field',
            q,
            optionsEl: optEl,
            onResolve: ({ isCorrect }) => this.handleFieldSubjectiveResult(q, isCorrect)
          });
        }
        return;
      }
      if (bm) bm.startTurn('field', 'mc4');
      if (!optEl) return;
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt-btn has-choice-num';
        btn.dataset.optionValue = opt;
        btn.innerHTML = `<span class="quiz-choice-num">${idx + 1}</span><span class="quiz-choice-text">${this.escapeHtml(opt)}</span>`;
        btn.addEventListener('click', () => this.handleFieldBattleAnswer(opt, btn));
        optEl.appendChild(btn);
      });
      return;
    }

    const courtKey = this._getFieldCourtKey(mob);
    const revengeQ = this._popDueFieldRevenge(courtKey);
    if (revengeQ) {
      if (revengeQ.isHistorySubjective && window.HistorySubjectiveQuiz && window.IrregularVerbQuiz) {
        if (window.ListeningTTS) window.ListeningTTS.hideBar(battleListenBar);
        this.fieldBattleQuestion = revengeQ;
        if (qEl) {
          qEl.innerHTML = window.HistorySubjectiveQuiz.renderQuestionCardHTML(revengeQ);
        }
        if (bm) bm.startTurn('field', 'irreg_subjective');
        if (optEl) {
          optEl.classList.add('battle-mini-options');
          window.IrregularVerbQuiz.renderSubjectiveUI({
            ctx: 'field',
            q: revengeQ,
            optionsEl: optEl,
            onResolve: ({ isCorrect }) => this.handleFieldSubjectiveResult(revengeQ, isCorrect)
          });
        }
        return;
      }
      this.fieldBattleQuestion = revengeQ;
      if (bm) bm.startTurn('field', 'mc4');
      if (window.ListeningTTS) {
        if (revengeQ.isListening) {
          window.ListeningTTS.mountBar(battleListenBar, revengeQ, true);
        } else {
          window.ListeningTTS.mountPronunciationBar(battleListenBar, revengeQ, { revealAnswer: false });
        }
      }
      if (qEl) {
        const qBody = (typeof window.formatQuizQuestionHTML === 'function')
          ? window.formatQuizQuestionHTML(revengeQ.question)
          : this.escapeHtml(revengeQ.question);
        qEl.innerHTML = `<div class="field-revenge-bar"><span class="iv-revenge-badge">🔁 오답 복수전</span></div>${qBody}`;
      }
      if (!optEl) return;
      (revengeQ.options || []).forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt-btn has-choice-num';
        btn.dataset.optionValue = opt;
        btn.innerHTML = `<span class="quiz-choice-num">${idx + 1}</span><span class="quiz-choice-text">${this.escapeHtml(opt)}</span>`;
        btn.addEventListener('click', () => this.handleFieldBattleAnswer(opt, btn));
        optEl.appendChild(btn);
      });
      return;
    }

    if (isHistory && window.HistorySubjectiveQuiz && window.IrregularVerbQuiz) {
      this._historyTurnCounter = (this._historyTurnCounter || 0) + 1;
      if (this._historyTurnCounter % 5 === 2 || this._historyTurnCounter % 5 === 4) {
        if (window.ListeningTTS) window.ListeningTTS.hideBar(battleListenBar);
        const sq = window.HistorySubjectiveQuiz.pickQuestion();
        this.fieldBattleQuestion = sq;
        if (qEl) {
          qEl.innerHTML = window.HistorySubjectiveQuiz.renderQuestionCardHTML(sq);
        }
        if (bm) bm.startTurn('field', 'irreg_subjective');
        if (optEl) {
          optEl.classList.add('battle-mini-options');
          window.IrregularVerbQuiz.renderSubjectiveUI({
            ctx: 'field',
            q: sq,
            optionsEl: optEl,
            onResolve: ({ isCorrect }) => this.handleFieldSubjectiveResult(sq, isCorrect)
          });
        }
        return;
      }
    }

    const disableParry = !!(mob && mob.hp <= Math.max(10, Math.round((mob.maxHp || 60) * 0.15)));
    const turnPick = bm ? bm.pickTurnPattern('field', unitFilter, { disableParry }) : { type: 'mc4' };
    if ((turnPick.type === 'scramble' || turnPick.type === 'ox_parry') && bm && qEl && optEl) {
      this.fieldBattleQuestion = null;
      if (window.ListeningTTS) window.ListeningTTS.hideBar(battleListenBar);
      bm.startTurn('field', turnPick.type);
      if (turnPick.type === 'scramble') {
        bm.renderScrambleUI({
          ctx: 'field',
          item: turnPick.item,
          questionEl: qEl,
          optionsEl: optEl,
          onResolve: (res) => this.resolveFieldMiniTurn('scramble', res)
        });
      } else {
        bm.renderOxParryUI({
          ctx: 'field',
          item: turnPick.item,
          questionEl: qEl,
          optionsEl: optEl,
          onResolve: (res) => this.resolveFieldMiniTurn('ox_parry', res)
        });
      }
      return;
    }

    const q = this.quizManager.getRandomQuestion(unitFilter, { allowListening: true });
    if (!q) {
      const unitLabel = Array.isArray(unitFilter) ? unitFilter.join(', ') : unitFilter;
      this.showAlertDialog(`출제할 ${unitLabel} 영어 문제가 없습니다.`);
      return;
    }
    this.fieldBattleQuestion = q;
    if (bm) bm.startTurn('field', 'mc4');

    if (window.ListeningTTS) {
      if (q.isListening) {
        window.ListeningTTS.mountBar(battleListenBar, q, true);
      } else {
        window.ListeningTTS.mountPronunciationBar(battleListenBar, q, { revealAnswer: false });
      }
    }

    if (qEl) {
      if (typeof window.formatQuizQuestionHTML === 'function') {
        qEl.innerHTML = window.formatQuizQuestionHTML(q.question);
      } else {
        qEl.innerText = q.question;
      }
    }
    if (!optEl) return;

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn has-choice-num';
      btn.dataset.optionValue = opt;
      btn.innerHTML = `<span class="quiz-choice-num">${idx + 1}</span><span class="quiz-choice-text">${this.escapeHtml(opt)}</span>`;
      btn.addEventListener('click', () => this.handleFieldBattleAnswer(opt, btn));
      optEl.appendChild(btn);
    });
  }

  _computeFieldAttackDamage(mob, extraMult = 1) {
    const cw = window.CampusWeather;
    const wAtkMult = (cw && typeof cw.getAtkMult === 'function') ? cw.getAtkMult() : 1;
    const effAtk = Math.round(this.playerData.atk * wAtkMult);
    let myDmg = Math.max(8, effAtk - mob.def);
    if (this.playerData && (this.playerData.job === 'fighter' || this.playerData.job === 'wrestler')) {
      myDmg = Math.round(myDmg * 1.10);
    }
    if (extraMult !== 1) {
      myDmg = Math.max(8, Math.round(myDmg * extraMult));
    }
    const weatherAtkTag = (wAtkMult > 1 && cw) ? ` (${cw.getMeta().icon} ATK +${Math.round((wAtkMult - 1) * 100)}%)` : '';
    return { myDmg, weatherAtkTag };
  }

  _applyFieldWrongPenalty(mob) {
    const cw = window.CampusWeather;
    const wCounterMult = (cw && typeof cw.getCounterDmgMult === 'function') ? cw.getCounterDmgMult() : 1;
    const wDefMult = (cw && typeof cw.getDefMult === 'function') ? cw.getDefMult() : 1;
    const rawCounterDmg = mob.counterDmg || Math.round(this.playerData.maxHp * 0.20);
    const effFieldDef = Math.max(0, Math.round((this.playerData.def || 0) * wDefMult));
    let counterDmg = Math.max(5, Math.round(rawCounterDmg * (100 / (100 + effFieldDef))));
    const isMedic = !!(this.playerData && (this.playerData.job === 'medic' || this.playerData.job === 'doctor'));
    if (counterDmg > 0 && isMedic) {
      counterDmg = Math.max(1, Math.round(counterDmg * 0.9));
    }
    if (counterDmg > 0 && wCounterMult !== 1) {
      counterDmg = Math.max(1, Math.round(counterDmg * wCounterMult));
    }
    this.playerData.hp = Math.max(0, this.playerData.hp - counterDmg);
    this.updateFieldBattleUI();
    this.updateHpBar();
    this.saveProgress(true);
    const wCounterTag = (wCounterMult !== 1 && cw)
      ? (wCounterMult > 1 ? ` · ${cw.getMeta().icon} 반격 ${wCounterMult}배!` : ` · ${cw.getMeta().icon} 반격 ${Math.round((wCounterMult - 1) * 100)}%`)
      : '';
    return { counterDmg, isMedic, wCounterTag };
  }

  _finalizeFieldWrongEnd(mob) {
    if (this.playerData.hp <= 0) {
      this.playerData.isFallen = true;
      if (this.engine && this.engine.player) {
        this.engine.player.isFallen = true;
      }
      if (this.networkManager && this.networkManager.socket) {
        this.networkManager.socket.emit('player_fallen', { name: this.playerData.name });
      }
      this.saveProgress(true);
      this.triggerPlayerFallenEffects();
      if (this._fieldDefeatTimer) {
        clearTimeout(this._fieldDefeatTimer);
        this._fieldDefeatTimer = null;
      }
      this._fieldDefeatTimer = setTimeout(() => {
        this._fieldDefeatTimer = null;
        if (!this.playerData.isFallen && this.playerData.hp > 0) return;
        this.closeFieldBattleModal();
        if (window.RPGDialog) {
          window.RPGDialog.confirm(
            '😵 전투 패배',
            `${mob.name}의 강력한 일격에 쓰러졌습니다!\n\n7층 복도(안전 구역)로 귀환하시겠습니까?\n(취소 시 현 위치에서 동료의 부활 주문서를 기다립니다)`,
            '💀',
            () => {
              this.respawnAtHallway();
            },
            null,
            '귀환하기',
            '현 위치 대기'
          );
        } else {
          const respawn = confirm(
            `😵 [전투 패배]\n\n${mob.name}의 강력한 일격에 쓰러졌습니다!\n\n7층 복도(안전 구역)로 귀환하시겠습니까?\n(취소 시 현 위치에서 동료의 부활 주문서를 기다립니다)`
          );
          if (respawn) {
            this.respawnAtHallway();
          }
        }
      }, 500);
      return;
    }

    if (this._fieldNextCooldownTimer) {
      clearTimeout(this._fieldNextCooldownTimer);
      this._fieldNextCooldownTimer = null;
    }
    const btnNext = document.getElementById('btn-battle-next-turn');
    if (btnNext) {
      btnNext.classList.remove('hidden');
      btnNext.disabled = true;
      btnNext.innerHTML = this._renderCooldownClockHTML();
      btnNext.style.opacity = '0.88';
      btnNext.style.cursor = 'not-allowed';
      this._fieldNextCooldownTimer = setTimeout(() => {
        this._fieldNextCooldownTimer = null;
        if (btnNext) {
          btnNext.disabled = false;
          btnNext.innerText = '다음 턴 ➔';
          btnNext.style.opacity = '1';
          btnNext.style.cursor = 'pointer';
        }
      }, 1500);
    }
  }

  _renderCooldownClockHTML() {
    return '<span class="battle-cooldown-clock" aria-label="1.5초 대기"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#fbbf24" stroke-width="2"></circle><line class="battle-clock-hand" x1="12" y1="12" x2="12" y2="5.2" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"></line><circle cx="12" cy="12" r="1.6" fill="#fde047"></circle></svg></span>';
  }

  resolveFieldMiniTurn(pattern, res) {
    const mob = this.currentFieldMob;
    if (!mob || !res) return;
    const logEl = document.getElementById('battle-action-log');

    if (res.isCorrect) {
      if (window.AudioManager) window.AudioManager.playCorrect();
      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('field')
        : null;
      const patternMult = (pattern === 'scramble') ? 1.10 : 1.20;
      const bmMult = bmRes ? bmRes.totalMult : 1;
      const { myDmg, weatherAtkTag } = this._computeFieldAttackDamage(mob, patternMult * bmMult);
      mob.hp = Math.max(0, mob.hp - myDmg);
      this.updateFieldBattleUI();
      const isMiniCrit = !!(bmRes && bmRes.burstUsed);
      this.triggerBattleJuice('field', 'enemy', isMiniCrit ? `⚡ 치명타 -${myDmg}!` : `-${myDmg}!`, { isCrit: isMiniCrit });

      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';

      if (mob.hp <= 0) {
        if (logEl) {
          if (logEl.style) logEl.style.display = 'block';
          logEl.innerHTML = pattern === 'ox_parry'
            ? `🛡️ <b>완벽 패링 결정타!</b> 피해 0 + 반격 <b>-${myDmg} HP</b>${comboTag}${burstTag}로 승리했습니다!`
            : `🧩 <b>어순 완성 결정타 (+10%)!</b> <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag}로 승리했습니다!`;
        }
        if (this._fieldVictoryTimer) clearTimeout(this._fieldVictoryTimer);
        this._fieldVictoryTimer = setTimeout(() => {
          this._fieldVictoryTimer = null;
          if (!this.currentFieldMob || this.currentFieldMob !== mob) return;
          this.handleFieldBattleVictory(mob);
        }, 400);
        return;
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        if (pattern === 'ox_parry') {
          logEl.innerHTML = `🛡️ <b>완벽 패링 성공!</b> 피해 0 + <b>${mob.name}</b> 반격 <b>-${myDmg} HP</b>${comboTag}${burstTag} (남은 HP: ${mob.hp})<br><span style="color:#93c5fd; font-size:11.5px;">💡 ${res.explanation || ''}</span>`;
        } else {
          logEl.innerHTML = `🧩 <b>어순 완성 (+10%)!</b> <b>${mob.name}</b>에게 <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag} 피해를 입혔습니다! (남은 HP: ${mob.hp})`;
        }
      }
      const btnNext = document.getElementById('btn-battle-next-turn');
      if (btnNext) {
        if (this._fieldNextCooldownTimer) {
          clearTimeout(this._fieldNextCooldownTimer);
          this._fieldNextCooldownTimer = null;
        }
        btnNext.disabled = false;
        btnNext.innerText = '다음 턴 ➔';
        btnNext.style.opacity = '1';
        btnNext.style.cursor = 'pointer';
        btnNext.classList.remove('hidden');
      }
    } else {
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('field');
      }
      const { counterDmg, isMedic, wCounterTag } = this._applyFieldWrongPenalty(mob);
      if (counterDmg > 0) {
        this.triggerBattleJuice('field', 'player', `-${counterDmg} HP`);
      }
      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        if (pattern === 'ox_parry') {
          const reasonLabel = res.timedOut ? '⏰ 시간 초과! 패링 실패!' : '💥 패링 실패!';
          logEl.innerHTML = `${reasonLabel} (정답: <b>${res.expectedAnswer}</b> · ${res.explanation || ''})<br>🚨 <b>${mob.name}</b>의 일격으로 <b>-${counterDmg} HP${isMedic ? ' (🩺 메딕 -10% 경감)' : ''}${wCounterTag}</b> 피해를 입었습니다!`;
        } else {
          logEl.innerHTML = `💥 <b>어순 오답!</b> 정답은 [<b>${res.expectedText}</b>]입니다.<br>🚨 <b>${mob.name}</b>의 반격으로 <b>-${counterDmg} HP${isMedic ? ' (🩺 메딕 -10% 경감)' : ''}${wCounterTag}</b> 피해를 입었습니다!`;
        }
      }
      this._finalizeFieldWrongEnd(mob);
    }
  }

  handleFieldBattleAnswer(selectedOpt, btnEl) {
    if (!btnEl || btnEl.disabled) return;
    const q = this.fieldBattleQuestion;
    const mob = this.currentFieldMob;
    if (!q || !mob) return;
    if (window.ListeningTTS) {
      window.ListeningTTS.stop();
      if (!q.isListening) {
        window.ListeningTTS.mountPronunciationBar(document.getElementById('battle-listening-bar'), q, { revealAnswer: true });
      }
    }

    const isCorrect = (selectedOpt === q.answer);
    if (q.isIrregularVerb && mob && mob.id && window.IrregularVerbQuiz && typeof window.IrregularVerbQuiz.recordResult === 'function') {
      window.IrregularVerbQuiz.recordResult(mob.id, q, isCorrect);
    } else if (!q.isIrregularVerb) {
      this._recordFieldRevenge(this._getFieldCourtKey(mob), q, isCorrect);
    }
    const allBtns = document.getElementById('battle-quiz-options').querySelectorAll('.quiz-opt-btn');
    allBtns.forEach(b => b.disabled = true);

    const logEl = document.getElementById('battle-action-log');

    if (isCorrect) {
      btnEl.classList.add('correct');
      if (window.AudioManager) window.AudioManager.playCorrect();
      if (q.isListening) {
        this.fieldBattleListeningBonus = true;
      }

      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('field')
        : null;
      const { myDmg, weatherAtkTag } = this._computeFieldAttackDamage(mob, bmRes ? bmRes.totalMult : 1);
      mob.hp = Math.max(0, mob.hp - myDmg);
      this.updateFieldBattleUI();
      const isFieldCrit = !!(bmRes && bmRes.burstUsed);
      this.triggerBattleJuice('field', 'enemy', isFieldCrit ? `⚡ 치명타 -${myDmg}!` : `-${myDmg}!`, { isCrit: isFieldCrit });

      const listenLogTag = q.isListening
        ? '<br><span style="color:#38bdf8; font-weight:800;">🎧 리스닝 정답! 승리 시 EXP·골드 1.2배 적용!</span>'
        : '';
      const verbLogTag = q.verbSummary
        ? `<br><span style="color:#fde047; font-weight:800;">📖 ${this.escapeHtml(q.verbSummary)}</span>`
        : '';
      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';

      if (mob.hp <= 0) {
        if (logEl) {
          if (logEl.style) logEl.style.display = 'block';
          logEl.innerHTML = `⚔️ 정답! <b>${mob.name}</b>에게 <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag} 결정타를 날려 승리했습니다!${verbLogTag}${listenLogTag}`;
        }
        if (this._fieldVictoryTimer) clearTimeout(this._fieldVictoryTimer);
        this._fieldVictoryTimer = setTimeout(() => {
          this._fieldVictoryTimer = null;
          if (!this.currentFieldMob || this.currentFieldMob !== mob) return;
          this.handleFieldBattleVictory(mob);
        }, 400);
        return;
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        logEl.innerHTML = `⚔️ <b>정답!</b> <b>${mob.name}</b>에게 <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag} 피해를 입혔습니다! (남은 HP: ${mob.hp})${verbLogTag}${listenLogTag}`;
      }
      const btnNext = document.getElementById('btn-battle-next-turn');
      if (btnNext) {
        if (this._fieldNextCooldownTimer) {
          clearTimeout(this._fieldNextCooldownTimer);
          this._fieldNextCooldownTimer = null;
        }
        btnNext.disabled = false;
        btnNext.innerText = '다음 턴 ➔';
        btnNext.style.opacity = '1';
        btnNext.style.cursor = 'pointer';
        btnNext.classList.remove('hidden');
      }
    } else {
      btnEl.classList.add('wrong');
      allBtns.forEach(b => {
        if ((b.dataset.optionValue || b.innerText) === q.answer) b.classList.add('correct');
      });
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('field');
      }

      const { counterDmg, isMedic, wCounterTag } = this._applyFieldWrongPenalty(mob);
      if (counterDmg > 0) {
        this.triggerBattleJuice('field', 'player', `-${counterDmg} HP`);
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        const verbWrongTag = q.verbSummary ? `<br><span style="color:#fde047; font-weight:800;">📖 ${this.escapeHtml(q.verbSummary)}</span>` : '';
        logEl.innerHTML = `💥 <b>오답!</b> 정답은 [<b>${this.escapeHtml(q.answer)}</b>]입니다.${verbWrongTag}<br>🚨 <b>${mob.name}</b>의 반격으로 <b>-${counterDmg} HP${isMedic ? ' (🩺 메딕 -10% 경감)' : ''}${wCounterTag}</b> 피해를 입었습니다!`;
      }

      this._finalizeFieldWrongEnd(mob);
    }
  }

  handleFieldSubjectiveResult(q, isCorrect) {
    const mob = this.currentFieldMob;
    if (!q || !mob) return;
    if (q.isIrregularVerb && mob.id && window.IrregularVerbQuiz && typeof window.IrregularVerbQuiz.recordResult === 'function') {
      window.IrregularVerbQuiz.recordResult(mob.id, q, isCorrect);
    } else if (q.isHistorySubjective) {
      this._recordFieldRevenge(this._getFieldCourtKey(mob), q, isCorrect);
    }
    const logEl = document.getElementById('battle-action-log');
    const verbNote = q.verbSummary ? `<br><span style="color:#fde047; font-weight:800;">📖 ${this.escapeHtml(q.verbSummary)}</span>` : '';

    if (isCorrect) {
      if (window.AudioManager) window.AudioManager.playCorrect();
      const bmRes = (window.BattleMechanics && typeof window.BattleMechanics.onCorrect === 'function')
        ? window.BattleMechanics.onCorrect('field')
        : null;
      const { myDmg, weatherAtkTag } = this._computeFieldAttackDamage(mob, bmRes ? bmRes.totalMult : 1);
      mob.hp = Math.max(0, mob.hp - myDmg);
      this.updateFieldBattleUI();
      const isFieldCrit = !!(bmRes && bmRes.burstUsed);
      this.triggerBattleJuice('field', 'enemy', isFieldCrit ? `⚡ 치명타 -${myDmg}!` : `-${myDmg}!`, { isCrit: isFieldCrit });

      const comboTag = (bmRes && bmRes.comboPct > 0) ? ` · ${bmRes.comboLabel}` : '';
      const burstTag = (bmRes && bmRes.burstUsed) ? ' · ⚡ 일격필살 2배!' : '';

      if (mob.hp <= 0) {
        if (logEl) {
          if (logEl.style) logEl.style.display = 'block';
          logEl.innerHTML = `✍️ <b>정답!</b> <b>${mob.name}</b>에게 <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag} 결정타를 날려 승리했습니다!${verbNote}`;
        }
        if (this._fieldVictoryTimer) clearTimeout(this._fieldVictoryTimer);
        this._fieldVictoryTimer = setTimeout(() => {
          this._fieldVictoryTimer = null;
          if (!this.currentFieldMob || this.currentFieldMob !== mob) return;
          this.handleFieldBattleVictory(mob);
        }, 400);
        return;
      }

      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        logEl.innerHTML = `✍️ <b>정답!</b> <b>${mob.name}</b>에게 <b>-${myDmg} HP</b>${weatherAtkTag}${comboTag}${burstTag} 피해를 입혔습니다! (남은 HP: ${mob.hp})${verbNote}`;
      }
      const btnNext = document.getElementById('btn-battle-next-turn');
      if (btnNext) {
        if (this._fieldNextCooldownTimer) {
          clearTimeout(this._fieldNextCooldownTimer);
          this._fieldNextCooldownTimer = null;
        }
        btnNext.disabled = false;
        btnNext.innerText = '다음 턴 ➔';
        btnNext.style.opacity = '1';
        btnNext.style.cursor = 'pointer';
        btnNext.classList.remove('hidden');
      }
    } else {
      if (window.AudioManager) window.AudioManager.playWrong();
      if (window.BattleMechanics && typeof window.BattleMechanics.onWrong === 'function') {
        window.BattleMechanics.onWrong('field');
      }
      const { counterDmg, isMedic, wCounterTag } = this._applyFieldWrongPenalty(mob);
      if (counterDmg > 0) {
        this.triggerBattleJuice('field', 'player', `-${counterDmg} HP`);
      }
      if (logEl) {
        if (logEl.style) logEl.style.display = 'block';
        logEl.innerHTML = `💥 <b>오답!</b>${verbNote}<br>🚨 <b>${mob.name}</b>의 반격으로 <b>-${counterDmg} HP${isMedic ? ' (🩺 메딕 -10% 경감)' : ''}${wCounterTag}</b> 피해를 입었습니다!`;
      }
      this._finalizeFieldWrongEnd(mob);
    }
  }

  handleFieldBattleVictory(mob) {
    mob.defeated = true;
    mob.respawnAt = Date.now() + (mob.respawnSec || 15) * 1000;

    // 다른 모든 플레이어에게 몬스터 처치 및 사라짐 실시간 동기화 브로드캐스트
    if (this.networkManager && this.networkManager.socket) {
      this.networkManager.socket.emit('field_monster_defeat', {
        mobId: mob.id,
        respawnSec: mob.respawnSec || 15
      });
    }

    // 1. Gold & EXP (직업 패시브 + 리스닝 1.2배 보너스 반영, 드랍률 동일)
    let finalGold = mob.goldReward || 12;
    let finalExp = mob.expReward || 35;
    if (this.playerData && (this.playerData.job === 'scholar' || this.playerData.job === 'researcher')) {
      finalExp += Math.round(finalExp * 0.15); // 스칼라: 경험치 +15%
    }
    if (this.playerData && (this.playerData.job === 'banker' || this.playerData.job === 'scientist')) {
      finalGold += finalGold > 0 ? Math.max(1, Math.round(finalGold * 0.10)) : 0; // 뱅커: 모든 골드 +10% (최소 +1G)
    }
    const hadListeningBonus = Boolean(this.fieldBattleListeningBonus);
    this.fieldBattleListeningBonus = false;
    if (hadListeningBonus) {
      finalGold = Math.round(finalGold * 1.2);
      finalExp = Math.round(finalExp * 1.2);
    }
    const cw = window.CampusWeather;
    const wGoldMult = (cw && typeof cw.getGoldMult === 'function') ? cw.getGoldMult() : 1;
    const wExpMult = (cw && typeof cw.getExpMult === 'function') ? cw.getExpMult() : 1;
    if (wGoldMult !== 1) finalGold = Math.round(finalGold * wGoldMult);
    if (wExpMult !== 1) finalExp = Math.round(finalExp * wExpMult);
    let fieldExpScale = 1;
    if (!mob.isStudent && !(this.playerData && this.playerData.isTeacher)) {
      const pLv = (this.playerData && this.playerData.level) || 1;
      if (mob.court === 'basketball' || !mob.court) {
        if (pLv >= 10) fieldExpScale = 0.2;
        else if (pLv >= 8) fieldExpScale = 0.5;
      } else if (mob.court === 'futsal') {
        if (pLv >= 11) fieldExpScale = 0.2;
        else if (pLv >= 9) fieldExpScale = 0.5;
      } else if (mob.court === 'history') {
        if (pLv >= 15) fieldExpScale = 0.2;
        else if (pLv >= 13) fieldExpScale = 0.5;
      } else if (mob.court === 'cafeteria') {
        if (pLv >= 17) fieldExpScale = 0.2;
        else if (pLv >= 15) fieldExpScale = 0.5;
      } else if (mob.court === 'gym') {
        if (pLv >= 20) fieldExpScale = 0.2;
        else if (pLv >= 18) fieldExpScale = 0.5;
      }
      if (fieldExpScale < 1) {
        finalExp = Math.max(1, Math.round(finalExp * fieldExpScale));
      }
    }
    this._lastFieldExpScale = fieldExpScale;
    this.addGold(finalGold);
    this.addExp(finalExp);

    const dropsList = [];

    // 2. Drops based on field court
    if (mob.court === 'cafeteria') {
      if (!mob.isStudent) {
        // 1. 정제된 영양의 정수 (65% 확률, 1~2개)
        if (Math.random() * 100 < 65) {
          const essenceCount = Math.floor(Math.random() * 2) + 1; // 1~2개
          this.addItem('item_nutrition_essence', '정제된 영양의 정수', essenceCount, '🍱', {
            type: 'material',
            effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료'
          });
          dropsList.push(`🍱 정제된 영양의 정수 x${essenceCount}개`);
        }

        // 2. 특수 강화 스텐 조각 (35% 확률)
        if (Math.random() * 100 < 35) {
          this.addItem('item_stainless_shard', '특수 강화 스텐 조각', 1, '✨', {
            type: 'material',
            effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 핵심 재료'
          });
          dropsList.push('✨ 특수 강화 스텐 조각 1개 (행운 전리품!)');
        }

        // 3. 빨간 / 주홍 / 맑은 물약 (20% 확률)
        if (Math.random() * 100 < 20) {
          const potRoll = Math.floor(Math.random() * 3);
          if (potRoll === 0) {
            this.addItem('item_red_potion', '빨간 물약', 1, '🧪', {
              type: 'consumable',
              slot: 'consumable',
              heal: 10,
              effect: '체력 +10 회복'
            });
            dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
          } else if (potRoll === 1) {
            this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', {
              type: 'consumable',
              slot: 'consumable',
              heal: 25,
              effect: '체력 +25 회복'
            });
            dropsList.push('🧪 주홍 물약 1개 (추가 전리품!)');
          } else {
            this.addItem('item_clear_potion', '맑은 물약', 1, '🧪', {
              type: 'consumable',
              slot: 'consumable',
              heal: 40,
              effect: '사용 시 체력 +40 대량 즉시 회복'
            });
            dropsList.push('🧪 맑은 물약 1개 (추가 전리품!)');
          }
        }
      } else {
        // Quest students calm down
        if (mob.questId === 'quest_cafeteria_order') {
          if (!this.playerData.quests) this.playerData.quests = {};
          if (!this.playerData.quests['quest_cafeteria_order']) {
            this.playerData.quests['quest_cafeteria_order'] = { status: 'in_progress', targetCalmed: false };
          }
          this.playerData.quests['quest_cafeteria_order'].targetCalmed = true;
          this.showToast('✅ [반찬 조르는 학생 진정 완료!] 급식지도 선생님에게 돌아가 보고하세요!', 'success');
          if (window.RPGDialog) {
            window.RPGDialog.show('🍖 반찬 더 달라는 학생', '"으윽... 영어 퀴즈에서 완패했어... 알겠어, 욕심부리지 않고 정량 배식 받아서 맛있게 먹을게!"', '🍖');
          }
        } else if (mob.questId === 'quest_cafeteria_manners') {
          if (!this.playerData.quests) this.playerData.quests = {};
          if (!this.playerData.quests['quest_cafeteria_manners']) {
            this.playerData.quests['quest_cafeteria_manners'] = { status: 'in_progress', targetCalmed: false };
          }
          this.playerData.quests['quest_cafeteria_manners'].targetCalmed = true;
          this.showToast('✅ [식탁에서 떠드는 학생 진정 완료!] 급식지도 선생님에게 돌아가 보고하세요!', 'success');
          if (window.RPGDialog) {
            window.RPGDialog.show('🗣️ 식탁에서 떠드는 학생', '"아야야... 말문이 막히네... 밥 먹을 땐 음식물 안 튀게 조용히 꼭꼭 씹어 먹어야지. 조용히 식사할게!"', '🗣️');
          }
        }
      }
    } else if (mob.court === 'gym') {
      // 1. Lv.15 장신구 제작 재료 (일반 15% 1개 / 엘리트 25% 1개, 완제품 미드랍)
      const laurelRate = mob.type === 'elite' ? 25 : 15;
      if (Math.random() * 100 < laurelRate) {
        const laurelCount = 1;
        this.addItem('item_golden_laurel', '황금 월계수 잎', laurelCount, '🏵️', {
          type: 'material',
          effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료'
        });
        dropsList.push(`🏵️ 황금 월계수 잎 x${laurelCount}개 (특별 전리품!)`);
      }

      // 2. 초소형 경험치 물약 (25% 확률)
      if (Math.random() * 100 < 25) {
        this.addItem('item_tiny_exp_potion', '초소형 경험치 물약', 1, '🧪', {
          type: 'consumable',
          slot: 'consumable',
          expGain: 50,
          effect: '사용 시 경험치 +50 상승'
        });
        dropsList.push('🧪 초소형 경험치 물약 1개 (추가 전리품!)');
      }

      // 3. 빨간 / 주홍 / 맑은 물약 랜덤 1종 (20% 확률)
      if (Math.random() * 100 < 20) {
        const gymPotRoll = Math.floor(Math.random() * 3);
        if (gymPotRoll === 0) {
          this.addItem('item_red_potion', '빨간 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' });
          dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
        } else if (gymPotRoll === 1) {
          this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
          dropsList.push('🧪 주홍 물약 1개 (추가 전리품!)');
        } else {
          this.addItem('item_clear_potion', '맑은 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력 +40 대량 즉시 회복' });
          dropsList.push('🧪 맑은 물약 1개 (추가 전리품!)');
        }
      }

      // 4. 5티어 신발 완제품 (일반몹 드랍 제외, 엘리트 5%) — 엘릭서는 제작 전용으로 드랍 삭제
      if (mob.type === 'elite' && Math.random() * 100 < 5) {
        this.addItem('equip_immortal_shoes', '불멸의 에어 농구화', 1, '👟', {
          type: 'equipment',
          slot: 'shoes',
          requiredLevel: 15,
          stats: { atk: 8, def: 8, hp: 20 },
          effect: '5티어 신발 · 공격력 +8, 방어력 +8, 체력 +20, 질주 +26%'
        });
        dropsList.push('👟 불멸의 에어 농구화 (전설 신발 획득!)');
      }

      // 6. 2학년 체육선생님 2차 본 퀘스트 (quest_pe_court_clear) 토벌 카운트 반영
      if (this.playerData && this.playerData.quests && this.playerData.quests['quest_pe_court_clear']) {
        const qCourt = this.playerData.quests['quest_pe_court_clear'];
        if (qCourt.status === 'in_progress') {
          const prevKills = Number(qCourt.gymKillCount) || 0;
          qCourt.gymKillCount = prevKills + 1;
          this.updateQuestTracker();
          if (qCourt.gymKillCount >= 3 && prevKills < 3) {
            setTimeout(() => {
              this.showToast('🎉 [2학년 체육선생님 퀘스트] 폭주 농구 몬스터 3마리 토벌 완료! 무대 위 선생님께 보고하세요!', 'success');
            }, 400);
          } else if (qCourt.gymKillCount < 3) {
            this.showToast(`🏀 [폭주 농구 몬스터 토벌] 진행도: ${qCourt.gymKillCount} / 3`, 'info');
          }
        }
      }
    } else if (mob.court === 'memorial') {
      const isElite = mob.type === 'elite';
      const isAdv = mob.type === 'advanced';

      // 1. 백년 대리석 조각 (25% 확률: 일반/상급 1개 / 정예 1~2개)
      if (Math.random() * 100 < 25) {
        const marbleCount = isElite
          ? (Math.floor(Math.random() * 2) + 1)
          : 1;
        this.addItem('item_centennial_marble', '백년 대리석 조각', marbleCount, '🪨', {
          type: 'material',
          effect: '100주년 기념관 언덕길 몬스터 전리품'
        });
        dropsList.push(`🪨 백년 대리석 조각 x${marbleCount}개`);
      }

      // 2. 백년 기념 주화 (일반 5% / 상급 10% / 정예 15% — 150G 환금템)
      const coinRate = isElite ? 15 : (isAdv ? 10 : 5);
      if (Math.random() * 100 < coinRate) {
        this.addItem('item_centennial_coin', '백년 기념 주화', 1, '💰', {
          type: 'material',
          effect: '100주년 기념관 언덕길 몬스터 전리품'
        });
        dropsList.push('💰 백년 기념 주화 1개 (희귀 환금 전리품! 150G)');
      }

      // 3. 빨간 / 주홍 / 맑은 물약 랜덤 1종 (20% 확률)
      if (Math.random() * 100 < 20) {
        const memPotRoll = Math.floor(Math.random() * 3);
        if (memPotRoll === 0) {
          this.addItem('item_red_potion', '빨간 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 10, effect: '체력 +10 회복' });
          dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
        } else if (memPotRoll === 1) {
          this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 25, effect: '체력 +25 회복' });
          dropsList.push('🧪 주홍 물약 1개 (추가 전리품!)');
        } else {
          this.addItem('item_clear_potion', '맑은 물약', 1, '🧪', { type: 'consumable', slot: 'consumable', heal: 40, effect: '사용 시 체력 +40 대량 즉시 회복' });
          dropsList.push('🧪 맑은 물약 1개 (추가 전리품!)');
        }
      }

      // 4. 초소형 경험치 물약 (+50 EXP, 25% 확률)
      if (Math.random() * 100 < 25) {
        this.addItem('item_tiny_exp_potion', '초소형 경험치 물약', 1, '🧪', {
          type: 'consumable',
          slot: 'consumable',
          expGain: 50,
          effect: '사용 시 경험치 +50 상승'
        });
        dropsList.push('🧪 초소형 경험치 물약 1개 (추가 전리품!)');
      }

      // 5. 주문서류 랜덤 드랍 (일반 10% / 상급 15% / 정예 20%)
      const scrollRate = isElite ? 20 : (isAdv ? 15 : 10);
      if (Math.random() * 100 < scrollRate) {
        const scrollPool = [
          { id: 'item_revive_scroll', name: '부활 주문서', effect: '쓰러진 친구를 50% 체력으로 부활' },
          { id: 'item_return_scroll', name: '귀환 주문서', effect: '사용 시 모든 장소에서 7층 복도로 즉시 공간 이동' },
          { id: 'item_teleport_scroll', name: '순간이동 주문서', effect: '사용 시 각 층 복도 및 운동장으로 즉시 공간 이동' }
        ];
        const pick = scrollPool[Math.floor(Math.random() * scrollPool.length)];
        this.addItem(pick.id, pick.name, 1, '📜', {
          type: 'consumable',
          slot: 'consumable',
          heal: 0,
          effect: pick.effect
        });
        dropsList.push(`📜 ${pick.name} 1개 (희귀 주문서 획득!)`);
      }
    } else if (mob.court === 'history') {
      // 1. 숭실 역사의 정수 (70% 확률, 1~2개)
      if (Math.random() * 100 < 70) {
        const essenceCount = Math.floor(Math.random() * 2) + 1; // 1~2개
        this.addItem('item_history_essence', '🏛️ 숭실 역사의 정수', essenceCount, '🏛️', {
          type: 'material',
          effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료'
        });
        dropsList.push(`🏛️ 숭실 역사의 정수 x${essenceCount}개`);
      }

      // 35% chance to drop unyielding stone
      if (Math.random() * 100 < 35) {
        this.addItem('item_unyielding_stone', '💎 꺾이지 않는 사명석', 1, '💎', {
          type: 'material',
          effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 핵심 재료'
        });
        dropsList.push('💎 꺾이지 않는 사명석 1개 (행운 전리품!)');
      }

      // 4티어 1897 숭실 헤리티지 부츠 (5% 희귀 신발 드랍!)
      if (Math.random() * 100 < 5) {
        this.addItem('equip_heritage_boots', '1897 숭실 헤리티지 부츠', 1, '👟', {
          type: 'equipment',
          slot: 'shoes',
          requiredLevel: 10,
          stats: { atk: 6, def: 6, hp: 15 },
          effect: '4티어 신발 (Lv.10 이상)'
        });
        dropsList.push('👟 1897 숭실 헤리티지 부츠 (4티어 희귀 신발 획득!)');
      }

      // 18% chance for random potion (빨간 / 주홍 물약)
      if (Math.random() * 100 < 18) {
        const potRoll = Math.floor(Math.random() * 2);
        if (potRoll === 0) {
          this.addItem('item_red_potion', '빨간 물약', 1, '🧪', {
            type: 'consumable',
            slot: 'consumable',
            heal: 10,
            effect: '체력 +10 회복'
          });
          dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
        } else {
          this.addItem('item_orange_potion', '주홍 물약', 1, '🧪', {
            type: 'consumable',
            slot: 'consumable',
            heal: 25,
            effect: '체력 +25 회복'
          });
          dropsList.push('🧪 주홍 물약 1개 (추가 전리품!)');
        }
      }
    } else if (mob.court === 'futsal') {
      // 탄력있는 풋살공 가죽 (75% 확률)
      if (Math.random() * 100 < 75) {
        const fLeatherCount = Math.floor(Math.random() * ((mob.leatherMax || 3) - (mob.leatherMin || 1) + 1)) + (mob.leatherMin || 1);
        this.addItem('item_futsal_leather', '탄력있는 풋살공 가죽', fLeatherCount, '⚽', {
          type: 'material',
          effect: '풋살장 몬스터 전리품 · 고급 방어구 및 장비 재료'
        });
        dropsList.push(`⚽ 탄력있는 풋살공 가죽 x${fLeatherCount}개`);
      }

      // 빨간 물약 (+10 HP, 15% 확률)
      if (Math.random() * 100 < 15) {
        this.addItem('item_red_potion', '빨간 물약', 1, '🧪', {
          type: 'consumable',
          slot: 'consumable',
          heal: 10,
          effect: '체력 +10 회복'
        });
        dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
      }

      // Forsythia Petal (20% drop rate for futsal monsters)
      if (Math.random() * 100 < 20) {
        this.addItem('item_forsythia', '노란 개나리 꽃잎', 1, '🌼', {
          type: 'material',
          effect: '개나리 반지 및 주홍 물약 재료'
        });
        dropsList.push('🌼 노란 개나리 꽃잎 1개 (행운 전리품!)');
      }

      // Elite Leather Helmet Drop (8% 대박 완제품 드랍!)
      if (mob.armorDropRate && Math.random() * 100 < mob.armorDropRate) {
        this.addItem('equip_leather_helmet', '가죽투구', 1, '⛑️', {
          type: 'equipment',
          slot: 'helmet',
          requiredLevel: 3,
          stats: { atk: 0, def: 12, hp: 28 },
          effect: '방어력 +12, 체력 +28'
        });
        dropsList.push('⛑️ 가죽투구 (희귀 장비 획득!)');
      }

      // Elite 2-Tier Leather Saber Drop (거미손 골키퍼 전용 5% 대박 완제품 드랍!)
      if (mob.type === 'elite' && Math.random() * 100 < 5) {
        this.addItem('equip_leather_sword', '가죽손잡이 세이버', 1, '🗡️', {
          type: 'equipment',
          slot: 'weapon',
          requiredLevel: 3,
          stats: { atk: 22, def: 0, hp: 0 },
          effect: '공격력 +22'
        });
        dropsList.push('🗡️ 가죽손잡이 세이버 (희귀 무기 획득!)');
      }

      // 2-Tier Leather Shoes Drop (거미손 골키퍼 15% 완제품 드랍)
      if (mob.type === 'elite' && Math.random() * 100 < 15) {
        this.addItem('equip_leather_shoes', '날렵한 가죽 운동화', 1, '👟', {
          type: 'equipment',
          slot: 'shoes',
          requiredLevel: 3,
          stats: { atk: 3, def: 3, hp: 10 },
          effect: '2티어 고급 신발 (Lv.3 이상)'
        });
        dropsList.push('👟 날렵한 가죽 운동화 (희귀 신발 획득!)');
      }
    } else {
      // Basketball Court Standard Drops (75% 확률)
      if (Math.random() * 100 < 75) {
        const leatherCount = Math.floor(Math.random() * ((mob.leatherMax || 2) - (mob.leatherMin || 1) + 1)) + (mob.leatherMin || 1);
        this.addItem('item_basketball_leather', '농구공 가죽 조각', leatherCount, '🏀', {
          type: 'material',
          effect: '농구장 몬스터 전리품 · 가죽 장비 제작 재료'
        });
        dropsList.push(`🏀 농구공 가죽 조각 x${leatherCount}개`);
      }

      // 빨간 물약 (+10 HP, 15% 확률)
      if (Math.random() * 100 < 15) {
        this.addItem('item_red_potion', '빨간 물약', 1, '🧪', {
          type: 'consumable',
          slot: 'consumable',
          heal: 10,
          effect: '체력 +10 회복'
        });
        dropsList.push('🧪 빨간 물약 1개 (추가 전리품!)');
      }

      // Forsythia Petal (20% drop rate for basketball monsters)
      if (Math.random() * 100 < 20) {
        this.addItem('item_forsythia', '노란 개나리 꽃잎', 1, '🌼', {
          type: 'material',
          effect: '개나리 반지 및 주홍 물약 재료'
        });
        dropsList.push('🌼 노란 개나리 꽃잎 1개 (행운 전리품!)');
      }

      // 2-Tier Leather Shoes Drop (림 가디언 15% 완제품 드랍)
      if (mob.type === 'elite' && Math.random() * 100 < 15) {
        this.addItem('equip_leather_shoes', '날렵한 가죽 운동화', 1, '👟', {
          type: 'equipment',
          slot: 'shoes',
          requiredLevel: 3,
          stats: { atk: 3, def: 3, hp: 10 },
          effect: '2티어 고급 신발 (Lv.3 이상)'
        });
        dropsList.push('👟 날렵한 가죽 운동화 (희귀 신발 획득!)');
      }

      if (mob.armorDropRate && Math.random() * 100 < mob.armorDropRate) {
        this.addItem('equip_leather_armor', '가죽갑옷', 1, '🥋', {
          type: 'equipment',
          slot: 'armor',
          requiredLevel: 3,
          stats: { atk: 0, def: 15, hp: 20 },
          effect: '방어력 +15, 체력 +20'
        });
        dropsList.push('🥋 가죽갑옷 (희귀 장비 획득!)');
      }
    }

    if (!mob.isStudent && cw) {
      const extraMatChance = (typeof cw.getExtraMaterialChance === 'function') ? cw.getExtraMaterialChance() : 0;
      if (extraMatChance > 0 && Math.random() < extraMatChance) {
        let extraMat = { id: 'item_basketball_leather', name: '농구공 가죽 조각', icon: '🏀', effect: '농구장 몬스터 전리품 · 가죽 장비 제작 재료' };
        if (mob.court === 'cafeteria') extraMat = { id: 'item_nutrition_essence', name: '정제된 영양의 정수', icon: '🍱', effect: '급식실 몬스터 전리품 · 5티어 최고급 장비 제작 필수 재료' };
        else if (mob.court === 'gym') extraMat = { id: 'item_golden_laurel', name: '황금 월계수 잎', icon: '🏵️', effect: '체육관 실내 농구장 몬스터 전리품 · [승리의 월계관 메달] 제작 핵심 재료' };
        else if (mob.court === 'memorial') extraMat = { id: 'item_centennial_marble', name: '백년 대리석 조각', icon: '🪨', effect: '100주년 기념관 언덕길 몬스터 전리품' };
        else if (mob.court === 'history') extraMat = { id: 'item_history_essence', name: '🏛️ 숭실 역사의 정수', icon: '🏛️', effect: '역사관 몬스터 전리품 · 4티어 헤리티지 무기 필수 재료' };
        else if (mob.court === 'futsal') extraMat = { id: 'item_futsal_leather', name: '탄력있는 풋살공 가죽', icon: '⚽', effect: '풋살장 몬스터 전리품 · 고급 방어구 및 장비 재료' };
        this.addItem(extraMat.id, extraMat.name, 1, extraMat.icon, { type: 'material', effect: extraMat.effect });
        dropsList.push(`${cw.getMeta().icon} [날씨 추가 +1!] ${extraMat.icon} ${extraMat.name} x1개`);
      }
      const potChance = (typeof cw.getPotionDropChance === 'function') ? cw.getPotionDropChance() : 0;
      if (potChance > 0 && Math.random() < potChance) {
        const bp = this.grantWeatherBonusPotion();
        dropsList.push(`🌈 [쌍무지개 행운 발견!] ${bp.icon} ${bp.name} x1개`);
      }
    }

    if (window.AudioManager) window.AudioManager.playFanfare();

    this.saveProgress();
    this.closeFieldBattleModal();

    if (!mob.isStudent) {
      const dropsSection = dropsList.length > 0 ? `\n\n🎁 획득 아이템:\n• ${dropsList.join('\n• ')}` : '';
      const listenTag = hadListeningBonus ? '\n🎧 [리스닝 보너스: EXP · 골드 1.2배 적용!]' : '';
      const weatherTag = (wGoldMult !== 1 || wExpMult !== 1) && cw ? `\n${cw.getMeta().icon} [날씨: ${cw.getMeta().name} 보너스 적용!]` : '';
      const softCapTag = (this._lastFieldExpScale && this._lastFieldExpScale < 1)
        ? `\n⚠️ [저레벨 구역 EXP ${Math.round(this._lastFieldExpScale * 100)}% 적용 — 역사관·급식실·협동 보스 레이드 등 상위 구역 도전 추천!]`
        : '';
      this.showAlertDialog(
        `🏆 [${mob.name}] 1:1 대결 승리!${listenTag}${weatherTag}${softCapTag}\n\n🪙 골드 +${finalGold}G, 🌟 경험치 +${finalExp} EXP${dropsSection}`
      );
    }
  }

  _getAllFieldMobList() {
    if (!window.WORLD_DATA) return [];
    const pg = WORLD_DATA.playground || {};
    return [
      ...(pg.basketballMonsters || []),
      ...(pg.futsalMonsters || []),
      ...((WORLD_DATA.classroom_gym && WORLD_DATA.classroom_gym.gymMonsters) || []),
      ...((WORLD_DATA.playground_memorial && WORLD_DATA.playground_memorial.memorialMonsters) || []),
      ...((WORLD_DATA.classroom_history && WORLD_DATA.classroom_history.historyMonsters) || []),
      ...((WORLD_DATA.classroom_cafeteria && WORLD_DATA.classroom_cafeteria.cafeteriaMonsters) || [])
    ];
  }

  onFieldMonstersState(state) {
    if (!state || !window.WORLD_DATA) return;
    const now = Date.now();
    this._getAllFieldMobList().forEach(m => {
      if (state[m.id] && now < state[m.id]) {
        m.defeated = true;
        m.respawnAt = state[m.id];
      }
    });
  }

  onFieldMonsterDefeatedSync(data) {
    if (!data || !data.mobId || !window.WORLD_DATA) return;
    const targetMob = this._getAllFieldMobList().find(m => m.id === data.mobId);
    if (targetMob) {
      targetMob.defeated = true;
      targetMob.respawnAt = data.respawnAt || (Date.now() + 15000);
      targetMob.hp = targetMob.maxHp;
    }

    // 만약 내가 지금 이 몬스터와 대결 중이었다면, 다른 친구가 먼저 잡았으므로 배틀 모달 닫기
    if (this.currentFieldMob && this.currentFieldMob.id === data.mobId) {
      this.closeFieldBattleModal();
      if (window.AudioManager && window.AudioManager.playHit) {
        window.AudioManager.playHit();
      }
      this.showToast(`💨 ${data.defeatedBy || '다른 친구'}가 몬스터를 먼저 처치했습니다!`, 'info');
    }
  }

  respawnAtHallway() {
    this.playerData.isFallen = false;
    this.engine.player.isFallen = false;
    this.playerData.hp = Math.max(1, Math.floor(this.playerData.maxHp * 0.15));
    this.updateHpBar();
    this.updateBossRaidUI();

    // Close Boss Raid Modal cleanly
    this.closeBossRaidModal({ resetMechanics: true });

    // Warp player to 7th floor hallway center (15*32, 10*32)
    if (this.engine) {
      this.engine.triggerFadeWarp(() => {
        this.engine.warpToFloor(7, 15 * 32, 10 * 32);
      }, { force: true });
    }

    if (!this.playerData.isTeacher) {
      this.applyFallenAftereffect(30000);
    }

    if (this.networkManager.socket) {
      this.networkManager.socket.emit('player_respawn_hallway');
    }

    this.saveProgress(true);

    if (window.AudioManager) {
      window.AudioManager.playRevive();
    }

    if (window.RPGDialog) {
      window.RPGDialog.show('🏛️ 복도 부활', '안전하게 1학년 복도로 귀환했습니다.\n(현재 체력 15% 상태이므로 물약을 마시거나 재정비 후 다시 도전해보세요!)', '✨');
    }
  }

  showWaitingReviveState() {
    const logEl = document.getElementById('raid-battle-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'block';
      logEl.innerHTML = `<b style="color:#fbbf24; font-size:14px;">⏳ 친구의 부활 주문서를 기다리는 중...</b><br><span style="color:#cbd5e1; font-size:12px;">파티원이 부활 주문서를 사용하면 [부활 수락] 알림창이 나타납니다.</span>`;
    }
    if (window.ListeningTTS) {
      window.ListeningTTS.hideBar(document.getElementById('raid-listening-bar'));
    }
    const qEl = document.getElementById('raid-quiz-question');
    if (qEl) {
      qEl.innerText = '💀 1학년 2반에서 대기 중입니다.';
    }
    const optionsEl = document.getElementById('raid-quiz-options');
    if (optionsEl) {
      optionsEl.innerHTML = `
        <div class="waiting-revive-box">
          <div style="font-size:32px;">⏳💫</div>
          <p style="color:#fde047; font-size:14px; font-weight:800; margin:0;">
            동료의 [📜 부활 주문서] 사용을 기다리고 있습니다
          </p>
          <p style="color:#cbd5e1; font-size:12px; margin:0; line-height:1.5;">
            친구가 주문서를 써주면 <b>[부활 수락]</b> 버튼이 화면에 즉시 나타납니다.
          </p>
          <button id="btn-fallback-respawn" class="btn-respawn-choice btn-respawn-hallway" style="padding:10px 16px; font-size:13px; margin-top:8px; width:auto;">
            🏛️ 기다리지 않고 복도에서 부활하기 (체력 15%)
          </button>
        </div>
      `;
      const btnFallback = document.getElementById('btn-fallback-respawn');
      if (btnFallback) {
        btnFallback.addEventListener('click', () => this.respawnAtHallway());
      }
    }
  }

  attemptUseReviveScroll() {
    const scroll = this.playerData.inventory.find(i => i.item === 'item_revive_scroll');
    if (!scroll || scroll.count <= 0) {
      this.showAlertDialog('📜 보유 중인 부활 주문서가 없습니다.\n소비품 제작대에서 제작할 수 있습니다.');
      return;
    }

    // 현재 보스방/전투방에서 쓰러진 다른 플레이어 찾기
    const curRoom = (this.engine && this.engine.player && this.engine.player.room) || 'room_702';
    const fallenOthers = Object.values(this.engine.otherPlayers).filter(p => p.isFallen && p.room === curRoom);
    if (fallenOthers.length === 0) {
      this.showAlertDialog('현재 위치한 전장에 쓰러진 친구가 없습니다.');
      return;
    }

    const target = fallenOthers[0];
    const sendRevive = () => {
      this.removeItem('item_revive_scroll', 1);
      if (this.networkManager.socket) {
        this.networkManager.socket.emit('use_revive_scroll', {
          targetSocketId: target.id,
          targetName: target.name
        });
      }
      this.updateBossRaidUI();
    };

    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '📜 부활 주문서',
        `'${target.name}' 친구에게 부활 주문서를 전달하시겠습니까?\n(상대방이 수락 시 즉시 HP 50% 상태로 전장에 복귀합니다!)`,
        '✨',
        () => sendRevive(),
        null,
        '주문서 전달',
        '취소'
      );
    } else if (confirm(`'${target.name}' 친구에게 부활 주문서를 전달하시겠습니까? (상대방이 수락 시 HP 50% 복귀)`)) {
      sendRevive();
    }
  }

  useReturnScroll() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절 상태에서는 귀환 주문서를 사용할 수 없습니다!', 'error');
      return;
    }

    const scroll = this.playerData.inventory.find(i => i.item === 'item_return_scroll');
    if (!scroll || scroll.count <= 0) {
      this.showToast('📜 보유 중인 귀환 주문서가 없습니다. (소비품 제작대에서 제작 가능)', 'error');
      return;
    }

    const executeReturn = () => {
      if (this.engine && this.engine.fade && this.engine.fade.active) return;
      this.removeItem('item_return_scroll', 1);

      // Close inventory modal
      if (this.modalInventory) {
        this.modalInventory.classList.add('hidden');
      }
      // Close active field battle modal if in combat
      if (this.closeFieldBattleModal) {
        this.closeFieldBattleModal();
      }
      // Close active boss raid modal if in raid
      this.closeBossRaidModal({ resetMechanics: true });

      // Play teleport sound
      if (window.AudioManager) {
        if (window.AudioManager.playRevive) {
          window.AudioManager.playRevive();
        } else if (window.AudioManager.playSelect) {
          window.AudioManager.playSelect();
        }
      }

      // Warp player to 7th floor hallway (center: 15 * 32, 10 * 32)
      if (this.engine) {
        this.engine.triggerFadeWarp(() => {
          this.engine.warpToFloor(7, 15 * 32, 10 * 32);
        });
      }

      this.saveProgress();

      if (window.RPGDialog) {
        window.RPGDialog.show(
          '📜 귀환 주문서',
          '🌀 귀환 주문서의 마력이 발동하여\n7층 본관 복도로 즉시 공간 이동했습니다!',
          '✨'
        );
      } else {
        this.showAlertDialog('🌀 7층 복도로 귀환했습니다!');
      }

      this.showToast('🌀 7층 복도로 즉시 귀환했습니다!', 'success');
    };

    if (window.RPGDialog) {
      window.RPGDialog.confirm(
        '📜 귀환 주문서 사용',
        '귀환 주문서를 사용하여 7층 복도로 즉시 공간 이동하시겠습니까?',
        '🌀',
        () => executeReturn(),
        null,
        '귀환하기',
        '취소'
      );
    } else if (confirm('귀환 주문서를 사용하여 7층 복도로 즉시 공간 이동하시겠습니까?')) {
      executeReturn();
    }
  }

  // 🌀 순간이동 주문서 사용 (목적지 선택 모달 오픈)
  useTeleportScroll() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절 상태에서는 순간이동 주문서를 사용할 수 없습니다!', 'error');
      return;
    }

    const scroll = this.playerData.inventory.find(i => i.item === 'item_teleport_scroll');
    if (!scroll || scroll.count <= 0) {
      this.showToast('📜 보유 중인 순간이동 주문서가 없습니다. (소비품 제작대에서 제작 가능)', 'error');
      return;
    }

    this.openTeleportModal();
  }

  openTeleportModal() {
    const modal = document.getElementById('modal-teleport');
    if (!modal) return;

    modal.classList.remove('hidden');

    const scroll = (this.playerData && this.playerData.inventory)
      ? this.playerData.inventory.find(i => i.item === 'item_teleport_scroll')
      : null;
    const countBadge = document.getElementById('teleport-scroll-count-badge');
    if (countBadge) {
      countBadge.innerText = `보유 ${(scroll && scroll.count) || 0}장`;
    }

    const mountEl = document.getElementById('teleport-campus-map-mount');
    if (mountEl && window.CampusMapUI && typeof window.CampusMapUI.render === 'function') {
      window.CampusMapUI.render(mountEl, this, {
        mode: 'teleport',
        onTeleport: (target) => this.executeTeleport(target)
      });
    }

    const btnClose = document.getElementById('btn-close-teleport-modal');
    if (btnClose && !btnClose._bound) {
      btnClose._bound = true;
      btnClose.addEventListener('click', () => this.closeTeleportModal());
    }

    if (!modal._bgBound) {
      modal._bgBound = true;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeTeleportModal();
      });
    }
  }

  closeTeleportModal() {
    const modal = document.getElementById('modal-teleport');
    if (modal) modal.classList.add('hidden');
  }

  executeTeleport(target) {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showToast('💀 기절 상태에서는 순간이동 주문서를 사용할 수 없습니다!', 'error');
      this.closeTeleportModal();
      return;
    }

    const scroll = this.playerData.inventory.find(i => i.item === 'item_teleport_scroll');
    if (!scroll || scroll.count <= 0) {
      this.showToast('📜 보유 중인 순간이동 주문서가 없습니다. (소비품 제작대에서 제작 가능)', 'error');
      this.closeTeleportModal();
      return;
    }

    if (this.engine && this.engine.fade && this.engine.fade.active) return;

    // 구역별 순간이동 레벨 제한 검증 (역사관·급식실·체육관 실내는 불가)
    const TELEPORT_LEVEL_REQUIREMENTS = {
      floor_7: 1,
      floor_6: 1,
      floor_5: 1,
      floor_3: 1,
      floor_2: 1,
      field_soccer: 5,
      court_basketball: 5,
      court_futsal: 5,
      gym_plaza: 10,
      hilltop: 10,
      memorial_hill: 15
    };
    if (!Object.prototype.hasOwnProperty.call(TELEPORT_LEVEL_REQUIREMENTS, target)) {
      this.showToast('🚫 이 구역은 순간이동 주문서로 이동할 수 없습니다. (직접 이동 전용)', 'warning');
      return;
    }
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const curLv = (this.playerData && Number(this.playerData.level)) || 1;
    const reqLv = TELEPORT_LEVEL_REQUIREMENTS[target];
    if (!isTeacher && curLv < reqLv) {
      this.showToast(`🔒 해당 구역은 Lv.${reqLv} 이상부터 순간이동할 수 있습니다! (현재 Lv.${curLv})`, 'warning');
      return;
    }
    if (!isTeacher && target === 'memorial_hill' && (!this.playerData.hasClearedCerberusRaid || !this.playerData.hasClearedFinalGodRaid)) {
      this.showToast('🔒 100주년 기념관 언덕은 🐕 케르베로스 & 💀 기말고사 파멸신 레이드를 모두 토벌해야 이동할 수 있습니다!', 'warning');
      return;
    }

    // 1장 차감
    this.removeItem('item_teleport_scroll', 1);

    // 모달창 닫기
    this.closeTeleportModal();
    if (this.modalInventory) this.modalInventory.classList.add('hidden');
    if (this.closeFieldBattleModal) this.closeFieldBattleModal();
    this.closeBossRaidModal({ resetMechanics: true });

    // 사운드
    if (window.AudioManager) {
      if (window.AudioManager.playLevelUp) {
        window.AudioManager.playLevelUp();
      } else if (window.AudioManager.playSelect) {
        window.AudioManager.playSelect();
      }
    }

    let targetName = '목적지';
    if (target === 'floor_7') {
      targetName = '🏫 7층 복도';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 7;
        this.engine.warpToRoom('hallway', '7층 복도', 56 * 32, 6 * 32);
      });
    } else if (target === 'floor_6') {
      targetName = '🏛️ 6층 복도';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 6;
        this.engine.warpToRoom('hallway', '6층 복도', 56 * 32, 6 * 32);
      });
    } else if (target === 'floor_5') {
      targetName = '🌟 5층 복도';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 5;
        this.engine.warpToRoom('hallway', '5층 복도', 56 * 32, 6 * 32);
      });
    } else if (target === 'floor_3') {
      targetName = '🏥 3층 복도';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 3;
        this.engine.warpToRoom('hallway', '3층 복도', 25 * 32, 6 * 32);
      });
    } else if (target === 'floor_2') {
      targetName = '📚 2층 도서관';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 2;
        this.engine.warpToRoom('hallway', '2층 도서관', 16 * 32, 5 * 32);
      });
    } else if (target === 'court_basketball') {
      targetName = '🏀 농구장';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground', '숭실 운동장 (농구장)', 74 * 32, 16 * 32);
      });
    } else if (target === 'court_futsal') {
      targetName = '⚽ 풋살장';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground', '숭실 운동장 (풋살장)', 74 * 32, 40 * 32);
      });
    } else if (target === 'field_soccer') {
      targetName = '🏟️ 축구장';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground', '숭실 운동장 (축구장)', 31 * 32, 35 * 32);
      });
    } else if (target === 'gym_plaza') {
      targetName = '🚗 체육관 광장';
      const gymYOff = (window.WORLD_DATA && WORLD_DATA.GYM_PLAZA_Y_OFFSET) || 14;
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground_gym', '🏛️ 숭실 체육관 & 주차장', 50 * 32, (30 + gymYOff) * 32);
      });
    } else if (target === 'hilltop') {
      targetName = '🏔️ 언덕 위';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground_gym', '🏔️ 언덕 위 (숭실고 · 전망대)', 58 * 32, 9.2 * 32);
      });
    } else if (target === 'memorial_hill') {
      targetName = '🏛️ 100주년 기념관 언덕';
      this.engine.triggerFadeWarp(() => {
        this.engine.player.floor = 1;
        this.engine.warpToRoom('playground_memorial', '🏛️ 100주년 기념관 언덕길', 27.0 * 32, 45.8 * 32);
      });
    }

    this.saveProgress();
    this.showToast(`🌀 순간이동 주문서 발동! ${targetName}(으)로 즉시 공간 이동했습니다.`, 'success');
  }

  isBuffActive(buffKey) {
    if (!this.activeBuffs || !this.activeBuffs[buffKey]) return false;
    if (Date.now() > this.activeBuffs[buffKey].expireAt) {
      delete this.activeBuffs[buffKey];
      this.recalcCombatStats();
      if (this.engine && this.engine.player) {
        this.engine.setDashing(this.engine.player.isDashing);
      }
      this.updateBuffBar();
      return false;
    }
    return true;
  }

  getBuffRemainingSec(buffKey) {
    if (!this.isBuffActive(buffKey)) return 0;
    return Math.max(0, Math.ceil((this.activeBuffs[buffKey].expireAt - Date.now()) / 1000));
  }

  applyBuff(buffKey, durationMs, buffName, icon = '✨') {
    if (!this.activeBuffs) this.activeBuffs = {};
    this.activeBuffs[buffKey] = {
      name: buffName,
      icon: icon,
      expireAt: Date.now() + durationMs
    };

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const durationSec = Math.round(durationMs / 1000);
    this.showToast(`${icon} [${buffName}] 효과 발동! (${durationSec}초 지속)`, 'success');

    this.recalcCombatStats();
    if (this.engine && this.engine.player) {
      this.engine.setDashing(this.engine.player.isDashing);
    }
    this.updateBuffBar();

    if (!this.buffInterval) {
      this.buffInterval = setInterval(() => {
        this.tickBuffs();
      }, 1000);
    }
  }

  tickBuffs() {
    if (!this.activeBuffs) return;
    const keys = Object.keys(this.activeBuffs);
    if (keys.length === 0) {
      if (this.buffInterval) {
        clearInterval(this.buffInterval);
        this.buffInterval = null;
      }
      this.updateBuffBar();
      return;
    }

    let changed = false;
    keys.forEach(k => {
      if (Date.now() > this.activeBuffs[k].expireAt) {
        const b = this.activeBuffs[k];
        delete this.activeBuffs[k];
        changed = true;
        this.showToast(`⌛ [${b.name}] 지속시간이 만료되었습니다.`, 'info');
      }
    });

    if (changed) {
      this.recalcCombatStats();
      if (this.engine && this.engine.player) {
        this.engine.setDashing(this.engine.player.isDashing);
      }
    }
    this.updateBuffBar();
  }

  updateBuffBar() {
    const el = document.getElementById('hud-active-buffs');
    if (!el) return;
    if (!this.activeBuffs || Object.keys(this.activeBuffs).length === 0) {
      el.innerHTML = '';
      el.style.display = 'none';
      return;
    }

    el.style.display = 'flex';
    el.innerHTML = '';
    Object.keys(this.activeBuffs).forEach(k => {
      const b = this.activeBuffs[k];
      const remSec = Math.max(0, Math.ceil((b.expireAt - Date.now()) / 1000));
      const badge = document.createElement('span');
      badge.className = 'hud-buff-pill';
      badge.style.cssText = 'font-size:11px; font-weight:800; padding:2px 7px; border-radius:10px; background:rgba(30,41,59,0.9); border:1px solid #38bdf8; color:#38bdf8; display:inline-flex; align-items:center; gap:3px;';
      if (k === 'speed_boost') {
        badge.style.borderColor = '#4ade80';
        badge.style.color = '#4ade80';
      } else if (k === 'courage_boost') {
        badge.style.borderColor = '#c084fc';
        badge.style.color = '#c084fc';
      } else if (k === 'protection_boost') {
        badge.style.borderColor = '#38bdf8';
        badge.style.color = '#38bdf8';
      }
      const iconHtml = (k === 'courage_boost')
        ? `<span class="icon-purple-potion">🧪</span>`
        : (k === 'protection_boost')
          ? `<span class="icon-blue-potion">🧪</span>`
          : b.icon;
      badge.innerHTML = `${iconHtml} ${b.name} ${remSec}s`;
      el.appendChild(badge);
    });
  }

  useGreenPotion() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showAlertDialog('💀 기절한 상태에서는 물약을 마실 수 없습니다!');
      return false;
    }
    const pot = this.playerData.inventory.find(i => i.item === 'item_green_potion');
    if (!pot || pot.count <= 0) {
      this.showAlertDialog('보유 중인 초록 물약이 없습니다.');
      return false;
    }
    this.removeItem('item_green_potion', 1);
    this.applyBuff('speed_boost', 60000, '기본 이속 (+10%)', '⚡');
    this.saveProgress();
    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    return true;
  }

  useCouragePotion() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showAlertDialog('💀 기절한 상태에서는 물약을 마실 수 없습니다!');
      return false;
    }
    const pot = this.playerData.inventory.find(i => i.item === 'item_courage_potion');
    if (!pot || pot.count <= 0) {
      this.showAlertDialog('보유 중인 용기의 물약이 없습니다.');
      return false;
    }
    this.removeItem('item_courage_potion', 1);
    this.applyBuff('courage_boost', 60000, '용기의 투지 (+5 ATK)', '🧪');
    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 14 : undefined;
      this.engine.addFloatingText('+5 ATK ⚔️', px, py, '#c084fc', 18);
    }
    this.saveProgress();
    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    this.updateBossRaidUI();
    this.updateFieldBattleUI();
    return true;
  }

  useProtectionPotion() {
    if (this.playerData && (this.playerData.isFallen || this.playerData.hp <= 0)) {
      this.showAlertDialog('💀 기절한 상태에서는 물약을 마실 수 없습니다!');
      return false;
    }
    const pot = this.playerData.inventory.find(i => i.item === 'item_protection_potion');
    if (!pot || pot.count <= 0) {
      this.showAlertDialog('보유 중인 수호의 물약이 없습니다.');
      return false;
    }
    this.removeItem('item_protection_potion', 1);
    this.applyBuff('protection_boost', 60000, '수호의 가호 (+3 DEF)', '🧪');
    if (this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 14 : undefined;
      this.engine.addFloatingText('+3 DEF 🛡️', px, py, '#38bdf8', 18);
    }
    this.saveProgress();
    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    this.updateBossRaidUI();
    this.updateFieldBattleUI();
    return true;
  }

  async useExpPotion(itemId = 'item_tiny_exp_potion', count = 1) {
    if (!this.playerData || !Array.isArray(this.playerData.inventory)) return false;
    const pot = this.playerData.inventory.find(i => i.item === itemId);
    if (!pot || pot.count <= 0) {
      this.showToast('보유 중인 경험치 물약이 없습니다.', 'warning');
      return false;
    }
    const prevLv = Number(this.playerData.level) || 1;
    if (prevLv >= MAX_LEVEL) {
      this.showToast(`이미 최고 레벨(Lv.${MAX_LEVEL})에 도달하여 경험치 물약을 사용할 수 없습니다!`, 'info');
      return false;
    }

    const reqCount = Math.max(1, Math.min(Math.floor(Number(count) || 1), Number(pot.count) || 1, 100));
    const px = this.engine && this.engine.player ? this.engine.player.x + 16 : undefined;
    const py = this.engine && this.engine.player ? this.engine.player.y - 14 : undefined;

    if (this.playerData.isTeacher || this.playerData.studentId === '교사' || !this.playerData.studentId) {
      let used = 0;
      let totalExp = 0;
      while (used < reqCount && (Number(this.playerData.level) || 1) < MAX_LEVEL) {
        this.addExp(50);
        totalExp += 50;
        used++;
      }
      if (used > 0) this.removeItem(itemId, used);
      if (this.engine && typeof this.engine.addFloatingText === 'function' && totalExp > 0) {
        this.engine.addFloatingText(`+${totalExp} EXP ✨`, px, py, '#fbbf24', 18);
      }
      this.showToast(`🧪 초소형 경험치 물약${used > 1 ? ` x${used}` : ''} 사용! 경험치 +${totalExp} EXP 상승`, 'success');
      this.saveProgress(true);
      if (!this.modalInventory.classList.contains('hidden')) {
        this.openInventory();
      }
      return used > 0;
    }

    if (this._expPotionBusy) return false;
    this._expPotionBusy = true;
    try {
      await this.flushProgressSync();
      const res = await fetch('/api/item/use-exp-potion', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: this.playerData.studentId,
          itemId,
          count: reqCount
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '경험치 물약을 사용하지 못했습니다.', 'warning');
        return false;
      }
      this.applyAuthoritativeServerState(data);
      this.updatePlayerNameDisplay();
      if (typeof this.updateStatsUI === 'function') this.updateStatsUI();
      const gained = Number(data.expGained) || 50;
      const usedCount = Number(data.usedCount) || reqCount;
      const qtyLabel = usedCount > 1 ? ` x${usedCount}` : '';
      if (this.engine && typeof this.engine.addFloatingText === 'function') {
        this.engine.addFloatingText(`+${gained} EXP ✨`, px, py, '#fbbf24', 18);
      }
      if ((Number(data.level) || prevLv) > prevLv) {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast(`🎉 레벨 업! Lv.${data.level} 달성! (경험치 물약${qtyLabel} +${gained} EXP)`, 'success');
      } else {
        if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
          window.AudioManager.playCollect();
        }
        this.showToast(`🧪 초소형 경험치 물약${qtyLabel} 사용! 경험치 +${gained} EXP 상승`, 'success');
      }
      if (!this.modalInventory.classList.contains('hidden')) {
        this.openInventory();
      }
      return true;
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 경험치 물약을 사용하지 못했습니다.', 'error');
      return false;
    } finally {
      this._expPotionBusy = false;
    }
  }

  onPlayerReviveOffered(data) {
    const senderName = (data && data.revivedBy) ? data.revivedBy : '친구';
    const senderEl = document.getElementById('revive-offer-sender');
    if (senderEl) {
      senderEl.innerText = senderName;
    }
    const modal = document.getElementById('modal-revive-offer');
    if (modal) {
      modal.classList.remove('hidden');
    }
    if (window.AudioManager) {
      window.AudioManager.playFanfare();
    }
  }

  onPlayerRevived(data) {
    this.onPlayerReviveOffered(data);
  }

  acceptReviveOffer() {
    const modal = document.getElementById('modal-revive-offer');
    if (modal) {
      modal.classList.add('hidden');
    }

    this.playerData.isFallen = false;
    this.engine.player.isFallen = false;
    this.clearFallenAftereffect(false);
    this.playerData.hp = Math.max(1, Math.floor(this.playerData.maxHp * 0.5));
    this.updateHpBar();
    this.updateBossRaidUI();
    this.saveProgress(true);

    if (this.networkManager.socket) {
      this.networkManager.socket.emit('player_revive_accepted', {
        name: this.playerData.name
      });
    }

    if (window.AudioManager) {
      window.AudioManager.playRevive();
    }

    const resumeBossRaidIfApplicable = () => {
      const activeCfg = this.getActiveRaidConfig();
      const curRoom = this.engine && this.engine.player ? this.engine.player.room : '';
      const isBossRoom = (curRoom === 'room_702' || curRoom === 'playground' || curRoom === 'playground_memorial');
      if (isBossRoom && activeCfg && (activeCfg.active || activeCfg.mode === 'solo')) {
        if (!this.activeRaidConfig && window.BOSS_CONFIG && window.BOSS_CONFIG.active) {
          this.activeRaidConfig = {
            mode: 'coop',
            ...window.BOSS_CONFIG
          };
          if (window.BattleMechanics && typeof window.BattleMechanics.configureBossRaid === 'function') {
            window.BattleMechanics.configureBossRaid({
              name: this.activeRaidConfig.name,
              maxHp: this.activeRaidConfig.maxHp,
              totalHealed: this.activeRaidConfig.totalHealed || 0,
              maxHealCap: this.activeRaidConfig.maxHealCap
            });
          }
        }
        if (this.modalBossRaid) {
          this.modalBossRaid.classList.remove('hidden');
        }
        this.startBossTimerLoop();
        this.loadNextBossQuestion();
      }
    };

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '✨ 부활 수락 완료!',
        '동료의 부활 주문서를 수락하여 체력 50%로 전투에 복귀했습니다!\n힘을 합쳐 보스를 공략해보세요!',
        '💫',
        resumeBossRaidIfApplicable
      );
    } else {
      resumeBossRaidIfApplicable();
    }
  }

  declineReviveOffer() {
    const modal = document.getElementById('modal-revive-offer');
    if (modal) {
      modal.classList.add('hidden');
    }
    if (window.RPGDialog) {
      window.RPGDialog.show('대기 유지', '부활을 보류하고 대기 상태를 유지합니다.\n언제든 복도 부활을 선택할 수 있습니다.', '⏳');
    }
  }

  // =========================================================================
  // TEACHER ADMIN CONTROLS (보스레이드 이벤트 / 돌발 퀴즈 / 학생 관리 / 채팅 / 공지 / 문제 관리)
  // =========================================================================
  initTeacherAdmin() {
    const chatLogContainer = document.getElementById('admin-chat-logs');

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));

        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');
        const pane = document.getElementById(tabId);
        if (pane) pane.classList.remove('hidden');

        if (tabId === 'tab-students' || tabId === 'tab-item-grant') {
          this.requestStudentList();
          if (tabId === 'tab-students' && this.loadSavedStudentsForEditor) {
            this.loadSavedStudentsForEditor();
          }
        } else if (tabId === 'tab-homework' && typeof this.loadHomeworkDashboardData === 'function') {
          this.loadHomeworkDashboardData(true);
        }
      });
    });

    // 보스 프리셋 자동 입력
    const presetSelect = document.getElementById('admin-boss-preset');
    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        const val = presetSelect.value;
        const nameEl = document.getElementById('admin-boss-name');
        const hpEl = document.getElementById('admin-boss-hp');
        const atkEl = document.getElementById('admin-boss-atk');
        const defEl = document.getElementById('admin-boss-def');
        const goldEl = document.getElementById('admin-boss-gold');
        const expEl = document.getElementById('admin-boss-exp');

        if (val === 'golem') {
          nameEl.value = '👾 가죽 골렘';
          hpEl.value = 2000;
          atkEl.value = 35;
          defEl.value = 14;
          goldEl.value = 50;
          expEl.value = 100;
        } else if (val === 'dragon') {
          nameEl.value = '🐲 청동 드래곤';
          hpEl.value = 3300;
          atkEl.value = 45;
          defEl.value = 15;
          goldEl.value = 250;
          expEl.value = 400;
        } else if (val === 'demon') {
          nameEl.value = '😈 중간고사 대마왕';
          hpEl.value = 6000;
          atkEl.value = 86;
          defEl.value = 28;
          goldEl.value = 450;
          expEl.value = 750;
        } else if (val === 'cerberus') {
          nameEl.value = '🐕 수행평가 3두마수 케르베로스';
          hpEl.value = 8000;
          atkEl.value = 93;
          defEl.value = 28;
          goldEl.value = 550;
          expEl.value = 900;
        } else if (val === 'final_god') {
          nameEl.value = '💀 기말고사 파멸신';
          hpEl.value = 10000;
          atkEl.value = 105;
          defEl.value = 35;
          goldEl.value = 700;
          expEl.value = 1200;
        } else if (val === 'sloth_titan') {
          nameEl.value = '🦥 방학 직전 나태신';
          hpEl.value = 15000;
          atkEl.value = 120;
          defEl.value = 35;
          goldEl.value = 1000;
          expEl.value = 1800;
        } else if (val === 'custom') {
          nameEl.value = '⚙️ 커스텀 보스';
        }

        const summonLabel = document.getElementById('admin-boss-summon-label');
        if (summonLabel) {
          if (val === 'golem') {
            summonLabel.innerText = '🚀 접속 중인 학생 전원 1학년 2반으로 즉시 소환';
          } else {
            summonLabel.innerText = '🚀 접속 중인 학생 전원 운동장(축구장 서쪽 골대)으로 즉시 소환';
          }
        }

        const metaPreview = document.getElementById('admin-boss-meta-preview');
        if (metaPreview) {
          const unitRangeText = {
            golem: '1~4단원',
            dragon: '1~4단원',
            demon: '1~5단원',
            cerberus: '1~6단원',
            final_god: '5~8단원',
            sloth_titan: '1~8단원 + 불규칙동사 (혼합 · 턴 제한시간 10~15초)',
            custom: '직접 지정'
          }[val] || '1~4단원';
          const spawnLocText = (val === 'golem') ? '1학년 2반 교실' : '운동장 천연잔디 축구장';
          metaPreview.innerText = `📍 소환 위치: ${spawnLocText}  |  📚 AUTO 기본 출제 범위: ${unitRangeText}`;
        }
      });
    }

    // 보스레이드 이벤트 시작 버튼
    const btnStartBoss = document.getElementById('btn-start-boss-event');
    if (btnStartBoss) {
      btnStartBoss.addEventListener('click', () => {
        const opts = {
          name: document.getElementById('admin-boss-name').value.trim() || '👾 가죽 골렘',
          mode: document.getElementById('admin-boss-mode').value || 'coop',
          unitFilter: document.getElementById('admin-boss-unit').value || 'ALL',
          maxHp: Math.max(50, parseInt(document.getElementById('admin-boss-hp').value) || 2000),
          atk: Math.max(1, parseInt(document.getElementById('admin-boss-atk').value) || 30),
          def: Math.max(0, parseInt(document.getElementById('admin-boss-def').value) || 14),
          rewardGold: Math.max(0, parseInt(document.getElementById('admin-boss-gold').value) || 50),
          rewardExp: Math.max(0, parseInt(document.getElementById('admin-boss-exp').value) || 100),
          announce: document.getElementById('admin-boss-announce').checked,
          summonAll: document.getElementById('admin-boss-summon').checked
        };

        if (this.networkManager.socket) {
          this.networkManager.socket.emit('teacher_start_boss_raid', opts);
        } else {
          this.onBossRaidStateUpdate({ ...opts, active: true, stoppedByTeacher: false, currentHp: opts.maxHp });
        }

        this.showAlertDialog(`🔥 [보스레이드 이벤트 개시]\n• 보스: ${opts.name}\n• 체력: ${opts.maxHp} HP (ATK ${opts.atk} / DEF ${opts.def})\n• 출제 범위: ${opts.unitFilter === 'ALL' ? '전체 단원' : opts.unitFilter}`);
      });
    }

    // 보스레이드 이벤트 종료 버튼
    const btnStopBoss = document.getElementById('btn-stop-boss-event');
    if (btnStopBoss) {
      btnStopBoss.addEventListener('click', () => {
        if (this.networkManager.socket && this.networkManager.socket.connected) {
          this.networkManager.socket.emit('teacher_stop_boss_raid');
        }
        this.onBossRaidStateUpdate({ ...window.BOSS_CONFIG, active: false, stoppedByTeacher: true });
        this.showAlertDialog('⏹️ 보스레이드 이벤트를 종료(보스 철수 및 대기 상태 전환)했습니다.');
      });
    }

    // 🗿 100주년 광장 중간보스 (백년의 대리석 수호거상) 교사 제어 버튼
    const btnMemSpawn = document.getElementById('btn-admin-memorial-spawn');
    if (btnMemSpawn) {
      btnMemSpawn.addEventListener('click', () => this.controlMemorialMidBossAdmin('spawn'));
    }
    const btnMemReset = document.getElementById('btn-admin-memorial-reset');
    if (btnMemReset) {
      btnMemReset.addEventListener('click', () => this.controlMemorialMidBossAdmin('reset'));
    }

    const btnSendBroadcast = document.getElementById('btn-send-broadcast');
    if (btnSendBroadcast) {
      btnSendBroadcast.addEventListener('click', () => {
        const input = document.getElementById('input-broadcast');
        const msg = input ? input.value.trim() : '';

        if (!msg) {
          this.showAlertDialog('전송할 공지 내용을 입력해 주세요.');
          return;
        }

        if (this.networkManager && this.networkManager.socket) {
          this.networkManager.socket.emit('teacher_broadcast', { message: msg });
          this.showAlertDialog(`📢 [공지 전송 완료]\n전교생에게 긴급 공지사항이 전송되었습니다:\n\n"${msg}"`);
          input.value = '';
        }
      });
    }

    const btnSummonNow = document.getElementById('btn-summon-all-now');
    if (btnSummonNow) {
      btnSummonNow.addEventListener('click', async () => {
        const roomName = this.engine.player.roomName || '현재 위치';
        const floor = this.engine.player.floor || 7;
        const input = document.getElementById('input-broadcast');
        const customMsg = input ? input.value.trim() : '';

        const confirmMsg = customMsg
          ? `🌀 현재 교사 위치 (${floor}층 ${roomName})로 접속 중인 모든 학생을 소환하시겠습니까?\n\n📢 함께 전달할 공지:\n"${customMsg}"`
          : `🌀 현재 교사 위치 (${floor}층 ${roomName})로 접속 중인 모든 학생을 즉시 소환하시겠습니까?`;

        if (!(await this.confirmGameDialog('전원 소환', confirmMsg, '🌀', '소환하기', '취소'))) {
          return;
        }

        if (this.networkManager && this.networkManager.socket) {
          const summonMsg = customMsg || '선생님께서 여러분을 현재 위치로 소환하셨습니다!';
          this.networkManager.socket.emit('teacher_summon_all_to_me', {
            floor: this.engine.player.floor,
            room: this.engine.player.room,
            x: this.engine.player.x,
            y: this.engine.player.y,
            message: summonMsg
          });
          this.showAlertDialog(`🌀 [전원 소환 완료]\n접속 중인 모든 학생을 현재 교사 위치(${floor}층 ${roomName})로 소환했습니다!${customMsg ? `\n(공지 내용: "${customMsg}")` : ''}`);
        }
      });
    }

    // 학생 누적 백업 JSON 다운로드 (교사 토큰 헤더 인증 적용)
    const btnExportProgress = document.getElementById('btn-admin-export-progress');
    if (btnExportProgress) {
      btnExportProgress.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
          const res = await fetch('/api/admin/export-progress', { headers: this.getAdminHeaders() });
          if (!res.ok) {
            this.showAlertDialog('🔒 교사 인증이 필요하거나 백업 다운로드에 실패했습니다.');
            return;
          }
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'students_progress_backup.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        } catch (err) {
          this.showAlertDialog('백업 다운로드 오류: ' + err.message);
        }
      });
    }

    // 엑셀 드랍테이블 다운로드 (교사 토큰 헤더 인증 적용)
    document.querySelectorAll('a[href="/api/admin/download-item-drops-excel"]').forEach((linkEl) => {
      linkEl.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
          const res = await fetch('/api/admin/download-item-drops-excel', { headers: this.getAdminHeaders() });
          if (!res.ok) {
            this.showAlertDialog('🔒 교사 인증이 필요하거나 엑셀 다운로드에 실패했습니다.');
            return;
          }
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = linkEl.getAttribute('download') || '숭실중_영어RPG_아이템획득경로_드랍테이블.xlsx';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        } catch (err) {
          this.showAlertDialog('엑셀 다운로드 오류: ' + err.message);
        }
      });
    });

    // 학생 누적 백업 JSON 파일 복원 (업로드)
    const btnRestore = document.getElementById('btn-trigger-restore-progress');
    const inputRestore = document.getElementById('input-restore-progress');
    if (btnRestore && inputRestore) {
      btnRestore.addEventListener('click', () => inputRestore.click());
      inputRestore.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (!(await this.confirmGameDialog('백업 데이터 복원', `선택한 백업 파일("${file.name}")로 서버의 모든 학생 데이터를 복원하시겠습니까?`, '📥', '복원하기', '취소'))) {
          inputRestore.value = '';
          return;
        }
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const res = await fetch('/api/admin/restore-progress', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ allData: parsed })
          });
          const data = await res.json();
          if (data && data.success) {
            this.showAlertDialog(`✅ 성공! 총 ${data.count}명 학생의 데이터가 서버에 안전하게 복원되었습니다.`);
          } else {
            this.showAlertDialog('복원 실패: 올바른 백업 파일 형식이 아닙니다.');
          }
        } catch (err) {
          this.showAlertDialog('복원 중 오류 발생: ' + err.message);
        }
        inputRestore.value = '';
      });
    }

    // ========================================================
    // TEACHER DIRECT STUDENT DATA EDITOR (학생 데이터 직접 조정기)
    // ========================================================
    const selectEditStudent = document.getElementById('admin-edit-student-select');
    const formEditStudent = document.getElementById('admin-edit-student-form');
    const btnRefreshSaved = document.getElementById('btn-refresh-saved-students');
    const btnSaveEdit = document.getElementById('btn-save-student-progress-edit');
    const btnDeleteStudent = document.getElementById('btn-delete-student-progress');

    this.populateEditStudentForm = (sId) => {
      if (!sId || !this._allSavedStudentsData || !this._allSavedStudentsData[sId]) {
        if (formEditStudent) formEditStudent.classList.add('hidden');
        return;
      }
      const s = this._allSavedStudentsData[sId];
      if (formEditStudent) formEditStudent.classList.remove('hidden');

      document.getElementById('admin-edit-student-id').value = sId;
      const newIdEl = document.getElementById('admin-edit-new-student-id');
      if (newIdEl) newIdEl.value = sId;
      const emailEl = document.getElementById('admin-edit-student-email');
      if (emailEl) emailEl.value = s.email || '';
      const newPinEl = document.getElementById('admin-edit-new-pin');
      if (newPinEl) newPinEl.value = '';
      document.getElementById('admin-edit-student-name').value = s.name || '';
      document.getElementById('admin-edit-student-level').value = s.level || 1;
      document.getElementById('admin-edit-student-gold').value = s.gold !== undefined ? s.gold : 10;
      document.getElementById('admin-edit-student-exp').value = s.exp || 0;
      document.getElementById('admin-edit-gift').checked = !!s.hasReceivedSoongsilGift;
      document.getElementById('admin-edit-locker').checked = !!s.hasOpenedSecretLocker;
      const lostBoxEl = document.getElementById('admin-edit-lostbox');
      if (lostBoxEl) lostBoxEl.checked = !!s.hasOpenedLostBox;
      const mirrorEl = document.getElementById('admin-edit-mirror');
      if (mirrorEl) mirrorEl.checked = !!s.hasCheckedMirror;
      const devNoteEl = document.getElementById('admin-edit-devnote');
      if (devNoteEl) devNoteEl.checked = !!s.hasReadDevNote;
      const golemEl = document.getElementById('admin-edit-golem');
      if (golemEl) golemEl.checked = !!s.hasClearedFirstBoss;
      const dragonEl = document.getElementById('admin-edit-dragon');
      if (dragonEl) dragonEl.checked = !!s.hasClearedDragonRaid;
      const cerberusEl = document.getElementById('admin-edit-cerberus');
      if (cerberusEl) cerberusEl.checked = !!s.hasClearedCerberusRaid;
    };

    this.loadSavedStudentsForEditor = async (selectedIdToKeep = null) => {
      if (selectEditStudent) {
        selectEditStudent.innerHTML = '<option value="">-- 불러오는 중... --</option>';
      }
      try {
        const res = await fetch('/api/admin/all-students-progress', { headers: this.getAdminHeaders() });
        const data = await res.json();
        if (typeof this.loadGoogleSheetsConfigAdmin === 'function') this.loadGoogleSheetsConfigAdmin();
        if (!res.ok || !data || !data.success) {
          if (selectEditStudent) {
            selectEditStudent.innerHTML = (res.status === 401)
              ? '<option value="">🔒 교사 인증이 만료되었습니다 (새로고침 후 교사 재로그인 필요)</option>'
              : `<option value="">❌ 목록 불러오기 실패 (${(data && data.error) || res.status})</option>`;
          }
          if (formEditStudent) formEditStudent.classList.add('hidden');
          return;
        }
        const all = data.students || {};
        this._allSavedStudentsData = all;
        if (typeof this.renderHomeworkDashboard === 'function') {
          this.renderHomeworkDashboard();
        }

        const ids = Object.keys(all).sort();
        if (selectEditStudent) {
          if (ids.length === 0) {
            selectEditStudent.innerHTML = '<option value="">(서버에 등록된 학생 기록이 없습니다)</option>';
            if (formEditStudent) formEditStudent.classList.add('hidden');
            return;
          }

          const escOpt = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
          let html = '<option value="">-- 학생을 선택하세요 (' + ids.length + '명 등록됨) --</option>';
          ids.forEach(id => {
            const s = all[id];
            const name = escOpt(s.name || '무명');
            const safeId = escOpt(id);
            const lv = Number(s.level) || 1;
            const g = Number(s.gold !== undefined ? s.gold : 0) || 0;
            html += `<option value="${safeId}">${safeId} - ${name} (Lv.${lv} · ${g}G)</option>`;
          });
          selectEditStudent.innerHTML = html;

          if (selectedIdToKeep && all[selectedIdToKeep]) {
            selectEditStudent.value = selectedIdToKeep;
            this.populateEditStudentForm(selectedIdToKeep);
          } else if (!selectEditStudent.value && formEditStudent) {
            formEditStudent.classList.add('hidden');
          }
        }
      } catch (err) {
        if (selectEditStudent) {
          selectEditStudent.innerHTML = '<option value="">(목록 로딩 실패)</option>';
        }
      }
    };

    if (btnRefreshSaved) {
      btnRefreshSaved.addEventListener('click', () => {
        this.loadSavedStudentsForEditor(selectEditStudent ? selectEditStudent.value : null);
      });
    }

    if (selectEditStudent) {
      selectEditStudent.addEventListener('change', () => {
        const sId = selectEditStudent.value;
        this.populateEditStudentForm(sId);
      });
    }

    if (btnSaveEdit) {
      btnSaveEdit.addEventListener('click', async () => {
        const sId = document.getElementById('admin-edit-student-id').value;
        const newStudentIdEl = document.getElementById('admin-edit-new-student-id');
        const targetId = (newStudentIdEl ? newStudentIdEl.value.trim() : sId) || sId;
        if (!sId || !this._allSavedStudentsData || !this._allSavedStudentsData[sId]) {
          this.showAlertDialog('수정할 학생을 먼저 선택해 주세요.');
          return;
        }
        const prev = this._allSavedStudentsData[sId];
        const newName = document.getElementById('admin-edit-student-name').value.trim() || prev.name || '학생';
        const emailEditEl = document.getElementById('admin-edit-student-email');
        const newEmail = emailEditEl ? emailEditEl.value.trim().toLowerCase() : (prev.email || '');
        const newLevel = Math.max(1, parseInt(document.getElementById('admin-edit-student-level').value) || 1);
        const newGold = Math.max(0, parseInt(document.getElementById('admin-edit-student-gold').value) || 0);
        const newExp = Math.max(0, parseInt(document.getElementById('admin-edit-student-exp').value) || 0);
        const newGift = document.getElementById('admin-edit-gift').checked;
        const newLocker = document.getElementById('admin-edit-locker').checked;
        const lostBoxEl = document.getElementById('admin-edit-lostbox');
        const newLostBox = lostBoxEl ? lostBoxEl.checked : !!prev.hasOpenedLostBox;
        const mirrorEl = document.getElementById('admin-edit-mirror');
        const newMirror = mirrorEl ? mirrorEl.checked : !!prev.hasCheckedMirror;
        const devNoteEl = document.getElementById('admin-edit-devnote');
        const newDevNote = devNoteEl ? devNoteEl.checked : !!prev.hasReadDevNote;
        const golemEl = document.getElementById('admin-edit-golem');
        const newGolem = golemEl ? golemEl.checked : !!prev.hasClearedFirstBoss;
        const dragonEl = document.getElementById('admin-edit-dragon');
        const newDragon = dragonEl ? dragonEl.checked : !!prev.hasClearedDragonRaid;
        const cerberusEl = document.getElementById('admin-edit-cerberus');
        const newCerberus = cerberusEl ? cerberusEl.checked : !!prev.hasClearedCerberusRaid;

        if (targetId !== sId) {
          try {
            const renRes = await fetch('/api/admin/rename-student-id', {
              method: 'POST',
              headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
              body: JSON.stringify({ oldStudentId: sId, newStudentId: targetId, newName })
            });
            const renData = await renRes.json();
            if (!renRes.ok || !renData || !renData.success) {
              this.showAlertDialog((renData && renData.error) || '학번 변경에 실패했습니다.');
              return;
            }
          } catch (renErr) {
            this.showAlertDialog('학번 변경 요청 중 오류: ' + renErr.message);
            return;
          }
        }

        const updatedProgress = {
          ...prev,
          studentId: targetId,
          name: newName,
          email: newEmail,
          level: newLevel,
          gold: newGold,
          exp: newExp,
          hasReceivedSoongsilGift: newGift,
          hasOpenedSecretLocker: newLocker,
          hasOpenedLostBox: newLostBox,
          hasCheckedMirror: newMirror,
          hasReadDevNote: newDevNote,
          hasClearedFirstBoss: newGolem,
          hasClearedDragonRaid: newDragon,
          hasClearedCerberusRaid: newCerberus,
          updatedAt: Date.now()
        };

        try {
          const res = await fetch('/api/save-progress', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              studentId: targetId,
              progress: updatedProgress,
              fromAdmin: true
            })
          });
          const data = await res.json();
          if (data && data.success) {
            if (targetId !== sId) delete this._allSavedStudentsData[sId];
            this._allSavedStudentsData[targetId] = updatedProgress;
            this.showAlertDialog(`✅ [${targetId} ${newName}] 학생의 정보가 서버에 성공적으로 저장되었습니다!\n(Lv.${newLevel}, ${newGold}G)`);
            this.loadSavedStudentsForEditor(targetId);
          } else {
            this.showAlertDialog('저장 실패: 서버 응답 오류');
          }
        } catch (e) {
          this.showAlertDialog('저장 중 오류: ' + e.message);
        }
      });
    }

    // 관제탑: 이 기기 로컬 데이터 초기화
    const btnAdminClearDevice = document.getElementById('btn-admin-clear-device-storage');
    if (btnAdminClearDevice) {
      btnAdminClearDevice.addEventListener('click', async () => {
        if (await this.confirmGameDialog('로컬 데이터 초기화', '현재 이 PC/브라우저에 저장된 모든 학생 플레이 기록과 로컬 데이터를 초기화(삭제)하시겠습니까?\n\n초기화 후 브라우저가 새로고침되며 초기 상태로 시작합니다.', '🧹', '초기화', '취소')) {
          try {
            const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('soongsil_'));
            keysToRemove.forEach(k => localStorage.removeItem(k));
            localStorage.setItem('soongsil_storage_purge_v216', 'done');
          } catch (e) {}
          location.reload();
        }
      });
    }

    // 관제탑: 전교생 서버 데이터 일괄 초기화
    const btnAdminWipeAll = document.getElementById('btn-admin-wipe-all-students');
    if (btnAdminWipeAll) {
      btnAdminWipeAll.addEventListener('click', async () => {
        if (!(await this.confirmGameDialog('전교생 데이터 일괄 초기화', '정말로 서버에 누적 저장된 모든 학생의 플레이 데이터(레벨, 골드, 인벤토리 등)를 완전히 삭제하시겠습니까?\n\n이 작업은 절대 되돌릴 수 없습니다!', '⚠️', '계속 진행', '취소'))) {
          return;
        }
        const confirmText = (window.RPGDialog && typeof window.RPGDialog.prompt === 'function')
          ? await window.RPGDialog.prompt('⚠️ 전교생 데이터 초기화 확인', '정말 전교생 데이터를 초기화하려면 아래에 "초기화"를 정확히 입력해 주세요:', '⚠️', { placeholder: '초기화', confirmText: '초기화 실행', cancelText: '취소' })
          : prompt('정말 전교생 데이터를 초기화하려면 확인란에 "초기화"를 정확히 입력해 주세요:');
        if (confirmText !== '초기화') {
          alert('초기화가 취소되었습니다.');
          return;
        }
        try {
          const res = await fetch('/api/admin/clear-all-students-progress', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' })
          });
          const data = await res.json();
          if (data && data.success) {
            this.showAlertDialog('✅ 서버의 전교생 플레이 데이터가 성공적으로 전체 초기화되었습니다.');
            if (typeof this.loadSavedStudentsForEditor === 'function') {
              this.loadSavedStudentsForEditor();
            }
          } else {
            this.showAlertDialog('전체 초기화 실패: 서버 오류');
          }
        } catch (e) {
          this.showAlertDialog('초기화 요청 중 오류: ' + e.message);
        }
      });
    }

    if (btnDeleteStudent) {
      btnDeleteStudent.addEventListener('click', async () => {
        const sId = document.getElementById('admin-edit-student-id').value;
        if (!sId) return;
        if (!(await this.confirmGameDialog('학생 데이터 삭제', `정말로 [${sId}] 학생의 영구 세이브 기록을 서버에서 완전히 삭제(초기화)하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`, '⚠️', '삭제하기', '취소'))) {
          return;
        }
        try {
          const res = await fetch('/api/admin/delete-student-progress', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ studentId: sId })
          });
          const data = await res.json();
          if (data && data.success) {
            this.showAlertDialog(`🗑️ [${sId}] 학생의 데이터가 서버에서 삭제되었습니다.`);
            if (this._allSavedStudentsData) delete this._allSavedStudentsData[sId];
            if (formEditStudent) formEditStudent.classList.add('hidden');
            this.loadSavedStudentsForEditor();
          } else {
            this.showAlertDialog('삭제 실패: 서버 오류');
          }
        } catch (e) {
          this.showAlertDialog('삭제 중 오류: ' + e.message);
        }
      });
    }

    const updateStudentPinAdmin = async (newPin = '') => {
      const sId = document.getElementById('admin-edit-student-id').value;
      if (!sId) return;
      const isAssign = /^\d{4}$/.test(newPin);
      if (newPin && !isAssign) {
        this.showAlertDialog('PIN은 정확히 4자리 숫자(예: 0000)로 입력해 주세요.');
        return;
      }
      const confirmMsg = isAssign
        ? `🔑 [${sId}] 학생의 PIN을 [${newPin}]으로 직접 변경하시겠습니까?`
        : `🔓 [${sId}] 학생의 PIN을 초기화하시겠습니까?\n초기화 후 학생이 로그인할 때 새 4자리 PIN을 직접 설정하게 됩니다.`;
      if (!(await this.confirmGameDialog('학생 PIN 변경', confirmMsg, '🔑', '변경하기', '취소'))) return;
      try {
        const res = await fetch('/api/admin/reset-student-pin', {
          method: 'POST',
          headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ studentId: sId, newPin: isAssign ? newPin : '' })
        });
        const data = await res.json();
        if (res.ok && data && data.success) {
          this.showAlertDialog(isAssign ? `🔑 [${sId}] 학생의 PIN이 [${newPin}]으로 설정되었습니다.` : `🔓 [${sId}] 학생의 PIN이 초기화되었습니다.`);
          const pinInputEl = document.getElementById('admin-edit-new-pin');
          if (pinInputEl) pinInputEl.value = '';
          this.loadSavedStudentsForEditor(sId);
        } else {
          this.showAlertDialog((data && data.error) || 'PIN 변경 실패');
        }
      } catch (e) {
        this.showAlertDialog('PIN 변경 중 오류: ' + e.message);
      }
    };

    const btnResetStudentPin = document.getElementById('btn-reset-student-pin');
    if (btnResetStudentPin) {
      btnResetStudentPin.addEventListener('click', () => updateStudentPinAdmin(''));
    }

    const btnSetStudentPin = document.getElementById('btn-set-student-pin');
    if (btnSetStudentPin) {
      btnSetStudentPin.addEventListener('click', () => {
        const pinInputEl = document.getElementById('admin-edit-new-pin');
        const val = pinInputEl ? pinInputEl.value.trim() : '';
        if (!val) {
          this.showAlertDialog('직접 지정할 4자리 숫자 PIN을 입력해 주세요!');
          if (pinInputEl) pinInputEl.focus();
          return;
        }
        updateStudentPinAdmin(val);
      });
    }

    // 📊 구글 스프레드시트 계정 · 평문 PIN 양방향 연동 컨트롤
    const sheetsIdEl = document.getElementById('admin-sheets-id-input');
    const sheetsTabEl = document.getElementById('admin-sheets-tab-input');
    const sheetsSecretEl = document.getElementById('admin-sheets-secret-input');
    const sheetsUrlEl = document.getElementById('admin-sheets-webapp-url');
    const sheetsLoginChk = document.getElementById('admin-sheets-sync-on-login');
    const sheetsAutoPushChk = document.getElementById('admin-sheets-auto-push');
    const sheetsBadgeEl = document.getElementById('admin-sheets-status-badge');
    const sheetsLogEl = document.getElementById('admin-sheets-last-log');
    const sheetsSetupDetailsEl = document.getElementById('admin-sheets-setup-details');
    let sheetsDetailsInitialized = false;

    const applySheetsStatusUi = (cfg, codeGs) => {
      if (!cfg) return;
      this._latestAppsScriptCode = codeGs || this._latestAppsScriptCode || '';
      if (sheetsIdEl) sheetsIdEl.value = cfg.spreadsheetId || '';
      if (sheetsTabEl) sheetsTabEl.value = cfg.sheetName || '학생계정';
      if (sheetsSecretEl) sheetsSecretEl.value = cfg.syncSecret || '';
      if (sheetsUrlEl) sheetsUrlEl.value = cfg.webAppUrl || '';
      if (sheetsLoginChk) sheetsLoginChk.checked = cfg.syncPinOnLogin !== false;
      if (sheetsAutoPushChk) sheetsAutoPushChk.checked = cfg.autoPushChanges !== false;
      if (sheetsSetupDetailsEl && !sheetsDetailsInitialized) {
        sheetsSetupDetailsEl.open = !cfg.isReady;
        sheetsDetailsInitialized = true;
      }
      if (sheetsBadgeEl) {
        if (cfg.isReady) {
          sheetsBadgeEl.innerText = '✅ 연동 설정됨';
          sheetsBadgeEl.style.background = 'rgba(16, 185, 129, 0.18)';
          sheetsBadgeEl.style.borderColor = '#10b981';
          sheetsBadgeEl.style.color = '#4ade80';
        } else {
          sheetsBadgeEl.innerText = '미연결 (URL 미설정)';
          sheetsBadgeEl.style.background = 'rgba(100, 116, 139, 0.2)';
          sheetsBadgeEl.style.borderColor = '#64748b';
          sheetsBadgeEl.style.color = '#cbd5e1';
        }
      }
      if (sheetsLogEl) {
        const timeStr = cfg.lastSyncAt ? new Date(cfg.lastSyncAt).toLocaleString('ko-KR') : '-';
        sheetsLogEl.innerText = `최근 상태: ${cfg.lastSyncMessage || '대기 중'} (${timeStr})`;
      }
    };

    this.loadGoogleSheetsConfigAdmin = async () => {
      try {
        const res = await fetch('/api/admin/sheets/config', { headers: this.getAdminHeaders() });
        const data = await res.json();
        if (res.ok && data && data.success) {
          applySheetsStatusUi(data.config, data.codeGs);
        }
      } catch (e) {}
    };

    const callAdminSheetsPost = async (url, bodyPayload = null) => {
      const res = await fetch(url, {
        method: 'POST',
        headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
        ...(bodyPayload !== null ? { body: JSON.stringify(bodyPayload) } : {})
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        throw new Error((data && data.error) || `요청 실패 (${res.status})`);
      }
      return data;
    };

    const saveSheetsSettingsPayload = () => ({
      spreadsheetId: sheetsIdEl ? sheetsIdEl.value.trim() : '',
      sheetName: sheetsTabEl ? sheetsTabEl.value.trim() : '학생계정',
      syncSecret: sheetsSecretEl ? sheetsSecretEl.value.trim() : '',
      webAppUrl: sheetsUrlEl ? sheetsUrlEl.value.trim() : '',
      syncPinOnLogin: sheetsLoginChk ? !!sheetsLoginChk.checked : true,
      autoPushChanges: sheetsAutoPushChk ? !!sheetsAutoPushChk.checked : true
    });

    const btnSheetsSave = document.getElementById('btn-admin-sheets-save');
    if (btnSheetsSave) {
      btnSheetsSave.addEventListener('click', async () => {
        try {
          const data = await callAdminSheetsPost('/api/admin/sheets/config', saveSheetsSettingsPayload());
          applySheetsStatusUi(data.config, data.codeGs);
          this.showAlertDialog('✅ 구글 스프레드시트 연동 설정이 저장되었습니다.');
        } catch (err) {
          this.showAlertDialog('설정 저장 실패: ' + err.message);
        }
      });
    }

    const btnSheetsTest = document.getElementById('btn-admin-sheets-test');
    if (btnSheetsTest) {
      btnSheetsTest.addEventListener('click', async () => {
        try {
          await callAdminSheetsPost('/api/admin/sheets/config', saveSheetsSettingsPayload());
          const data = await callAdminSheetsPost('/api/admin/sheets/test');
          await this.loadGoogleSheetsConfigAdmin();
          this.showAlertDialog(`✅ 구글 시트 연결 성공!\n시트 탭: ${(data.result && data.result.sheetName) || '학생계정'}`);
        } catch (err) {
          await this.loadGoogleSheetsConfigAdmin();
          this.showAlertDialog('❌ 연결 테스트 실패: ' + err.message);
        }
      });
    }

    const btnSheetsCopyCode = document.getElementById('btn-admin-sheets-copy-code');
    if (btnSheetsCopyCode) {
      btnSheetsCopyCode.addEventListener('click', async () => {
        try {
          const data = await callAdminSheetsPost('/api/admin/sheets/config', saveSheetsSettingsPayload());
          applySheetsStatusUi(data.config, data.codeGs);
          const code = data.codeGs || this._latestAppsScriptCode || '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(code);
            this.showAlertDialog('📋 Apps Script 코드가 클립보드에 복사되었습니다!\n\n구글 시트 상단 [확장 프로그램] -> [Apps Script]에 붙여넣고 웹 앱으로 배포하세요.');
          } else {
            prompt('아래 Apps Script 코드를 전체 복사(Ctrl+C)하세요:', code);
          }
        } catch (err) {
          this.showAlertDialog('코드 생성 실패: ' + err.message);
        }
      });
    }

    const btnSheetsPushAll = document.getElementById('btn-admin-sheets-push');
    if (btnSheetsPushAll) {
      btnSheetsPushAll.addEventListener('click', async () => {
        if (!(await this.confirmGameDialog('구글 시트 내보내기', '현재 게임 서버의 모든 학생 계정(학번·이름·이메일·평문 PIN·레벨·골드)을 구글 시트로 내보내시겠습니까?', '⬆️', '내보내기', '취소'))) return;
        try {
          const data = await callAdminSheetsPost('/api/admin/sheets/push-all');
          await this.loadGoogleSheetsConfigAdmin();
          this.showAlertDialog(`✅ 시트 내보내기 완료!\n총 ${data.pushedCount || 0}명 처리 (기존 갱신 ${data.updatedCount || 0}명 / 신규 추가 ${data.appendedCount || 0}명)`);
        } catch (err) {
          await this.loadGoogleSheetsConfigAdmin();
          this.showAlertDialog('❌ 시트 내보내기 실패: ' + err.message);
        }
      });
    }

    const btnSheetsPull = document.getElementById('btn-admin-sheets-pull');
    if (btnSheetsPull) {
      btnSheetsPull.addEventListener('click', async () => {
        try {
          const data = await callAdminSheetsPost('/api/admin/sheets/sync-from-sheet');
          await this.loadGoogleSheetsConfigAdmin();
          this.loadSavedStudentsForEditor();
          this.showAlertDialog(`✅ 구글 시트 동기화 완료!\n• 시트 행: ${data.totalRows || 0}건\n• 신규 계정 생성: ${data.createdCount || 0}명\n• 계정 정보 갱신: ${data.updatedCount || 0}명\n• 진행상태 풀 복원: ${data.snapshotRestoredCount || 0}명\n• PIN 변경 반영: ${data.pinUpdatedCount || 0}명\n• PIN 초기화 반영: ${data.pinClearedCount || 0}명`);
        } catch (err) {
          await this.loadGoogleSheetsConfigAdmin();
          this.showAlertDialog('❌ 시트 가져오기 실패: ' + err.message);
        }
      });
    }

    const btnToggleEmergencyLogin = document.getElementById('btn-teacher-toggle-emergency-login');
    if (btnToggleEmergencyLogin) {
      btnToggleEmergencyLogin.addEventListener('click', async () => {
        const nextAllow = !this.allowEmergencyStudentLogin;
        const msg = nextAllow
          ? '🆘 [임시 비상 로그인 켜기]\n\n이메일/PIN 입력 없이도 학번+이름만으로 임시 접속을 허용하시겠습니까?\n(로그인 장애/수업 시작 직전 비상용)'
          : '🔐 [@senedu.kr 이메일 + PIN 모드로 전환]\n\n임시 학번+이름 로그인을 끄고 @senedu.kr 이메일과 4자리 PIN을 필수로 요구하시겠습니까?';
        if (!(await this.confirmGameDialog('로그인 모드 전환', msg, '🔐', '전환하기', '취소'))) return;
        try {
          const res = await fetch('/api/admin/auth-settings', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ allowEmergencyStudentLogin: nextAllow })
          });
          const data = await res.json();
          if (res.ok && data && data.success) {
            this.applyAuthConfig(data);
            this.showAlertDialog(nextAllow ? '🆘 임시 비상 로그인(학번+이름)이 허용되었습니다.' : '🔐 @senedu.kr 이메일 + 4자리 PIN 필수 모드로 전환되었습니다.');
          } else {
            this.showAlertDialog((data && data.error) || '설정 변경 실패');
          }
        } catch (e) {
          this.showAlertDialog('설정 변경 중 오류: ' + e.message);
        }
      });
    }

    const btnToggleRosterWhitelist = document.getElementById('btn-teacher-toggle-roster-whitelist');
    if (btnToggleRosterWhitelist) {
      btnToggleRosterWhitelist.addEventListener('click', async () => {
        const nextRoster = !this.requireRosterWhitelist;
        const msg = nextRoster
          ? '📋 [명단(Whitelist) 제한 켜기]\n\n교사 명단에 등록된 학생(학번/이름/이메일 일치)만 가입·접속할 수 있도록 제한하시겠습니까?\n(명단이 비어 있으면 아무도 신규 접속할 수 없으므로 먼저 명단을 등록해 주세요!)'
          : '📋 [명단 제한 끄기]\n\n명단에 없어도 @senedu.kr 이메일 + 학번 + 이름 + PIN으로 자유롭게 가입할 수 있게 허용하시겠습니까?';
        if (!(await this.confirmGameDialog('명단 제한 설정', msg, '📋', '적용하기', '취소'))) return;
        try {
          const res = await fetch('/api/admin/auth-settings', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ requireRosterWhitelist: nextRoster })
          });
          const data = await res.json();
          if (res.ok && data && data.success) {
            this.applyAuthConfig(data);
            this.showAlertDialog(nextRoster ? '📋 명단(Whitelist) 제한이 활성화되었습니다.' : '📋 명단 제한이 해제되어 자유 가입이 가능합니다.');
          } else {
            this.showAlertDialog((data && data.error) || '설정 변경 실패');
          }
        } catch (e) {
          this.showAlertDialog('설정 변경 중 오류: ' + e.message);
        }
      });
    }

    this.initAdminLoginNoticeEditor();
    this.initHomeworkDashboardAdmin();
  }

  // =========================================================================
  // 📊 반별 20레벨 방학 과제 달성률 대시보드 (관제탑 전용)
  // =========================================================================
  initHomeworkDashboardAdmin() {
    this._hwSelectedClass = 'all';
    this._hwSelectedStatus = 'all';

    const hwFilterSelect = document.getElementById('hw-status-filter');
    if (hwFilterSelect && !hwFilterSelect._bound) {
      hwFilterSelect._bound = true;
      hwFilterSelect.addEventListener('change', () => {
        this._hwSelectedStatus = hwFilterSelect.value || 'all';
        this.renderHomeworkDashboard();
      });
    }

    const btnHwRefresh = document.getElementById('btn-hw-refresh');
    if (btnHwRefresh && !btnHwRefresh._bound) {
      btnHwRefresh._bound = true;
      btnHwRefresh.addEventListener('click', () => {
        this.loadHomeworkDashboardData(true);
      });
    }

    const btnHwExport = document.getElementById('btn-hw-export-csv');
    if (btnHwExport && !btnHwExport._bound) {
      btnHwExport._bound = true;
      btnHwExport.addEventListener('click', () => {
        this.exportHomeworkCsv();
      });
    }
  }

  _getNormalizedHomeworkStudents() {
    const raw = this._allSavedStudentsData || {};
    const now = Date.now();
    const rows = [];
    for (const [sid, rec] of Object.entries(raw)) {
      if (!rec || sid === '교사' || rec.isTeacher) continue;
      const cleanId = String(sid).trim();
      const m = cleanId.match(/^10([1-6])\d{2}$/);
      const clsKey = m ? m[1] : 'other';
      const lv = Math.max(1, Number(rec.level) || 1);
      const gold = Math.max(0, Number(rec.gold) || 0);
      const updatedAt = Number(rec.updatedAt) || 0;
      const daysAgo = updatedAt > 0 ? Math.max(0, Math.floor((now - updatedAt) / 86400000)) : 999;
      rows.push({
        id: cleanId,
        clsKey,
        clsLabel: clsKey === 'other' ? '기타' : `1-${clsKey}반`,
        name: String(rec.name || '무명').trim(),
        lv,
        gold,
        updatedAt,
        daysAgo
      });
    }
    rows.sort((a, b) => a.id.localeCompare(b.id, 'ko'));
    return rows;
  }

  _getFilteredHomeworkRows(allRows, targetLevel = 20) {
    return allRows.filter((s) => {
      if (this._hwSelectedClass !== 'all' && s.clsKey !== this._hwSelectedClass) return false;
      if (this._hwSelectedStatus === 'done') return s.lv >= targetLevel;
      if (this._hwSelectedStatus === 'mid') return s.lv >= 10 && s.lv < targetLevel;
      if (this._hwSelectedStatus === 'low') return s.lv < 10;
      if (this._hwSelectedStatus === 'inactive') return s.daysAgo >= 3;
      return true;
    });
  }

  async loadHomeworkDashboardData(forceFetch = true) {
    const tbody = document.getElementById('hw-student-tbody');
    if (forceFetch) {
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:18px; color:#94a3b8;">🔄 학생 과제 현황을 불러오는 중...</td></tr>';
      }
      try {
        const res = await fetch('/api/admin/all-students-progress', { headers: this.getAdminHeaders() });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.success) {
          this._allSavedStudentsData = data.students || {};
        } else if (tbody) {
          tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px; color:#fca5a5;">❌ 데이터를 불러오지 못했습니다 (${this.escapeHtml((data && data.error) || String(res.status))})</td></tr>`;
          return;
        }
      } catch (err) {
        if (tbody) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:18px; color:#fca5a5;">❌ 서버 연결 오류로 목록을 불러오지 못했습니다.</td></tr>';
        }
        return;
      }
    }
    this.renderHomeworkDashboard();
  }

  renderHomeworkDashboard() {
    const grid = document.getElementById('hw-class-grid');
    const tbody = document.getElementById('hw-student-tbody');
    if (!grid || !tbody) return;

    const targetLevel = 20;
    const allRows = this._getNormalizedHomeworkStudents();
    const hasOther = allRows.some((s) => s.clsKey === 'other');
    if (this._hwSelectedClass === 'other' && !hasOther) {
      this._hwSelectedClass = 'all';
    }

    grid.innerHTML = '';
    const appendClassCard = (key, title, subset) => {
      const total = subset.length;
      const done = subset.filter((s) => s.lv >= targetLevel).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const avg = total > 0 ? (subset.reduce((acc, s) => acc + s.lv, 0) / total).toFixed(1) : '0.0';
      const barColor = pct >= 60 ? '#22c55e' : (pct >= 40 ? '#38bdf8' : '#f59e0b');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hw-class-card${this._hwSelectedClass === key ? ' active' : ''}`;
      btn.innerHTML = `
        <div class="hw-class-card-top">
          <span>${this.escapeHtml(title)}</span>
          <span>${pct}%</span>
        </div>
        <div class="hw-class-bar-track">
          <div class="hw-class-bar-fill" style="width:${pct}%; background:${this._hwSelectedClass === key ? '#fde047' : barColor};"></div>
        </div>
        <div class="hw-class-card-sub">
          <span>${done}/${total}명</span>
          <span>평균 ${avg}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        this._hwSelectedClass = key;
        this.renderHomeworkDashboard();
      });
      grid.appendChild(btn);
    };

    appendClassCard('all', '전체', allRows);
    for (let c = 1; c <= 6; c++) {
      const k = String(c);
      appendClassCard(k, `1-${c}반`, allRows.filter((s) => s.clsKey === k));
    }
    if (hasOther) {
      appendClassCard('other', '기타', allRows.filter((s) => s.clsKey === 'other'));
    }

    const scopeRows = this._hwSelectedClass === 'all'
      ? allRows
      : allRows.filter((s) => s.clsKey === this._hwSelectedClass);
    const doneCnt = scopeRows.filter((s) => s.lv >= targetLevel).length;
    const donePct = scopeRows.length > 0 ? Math.round((doneCnt / scopeRows.length) * 100) : 0;
    const avgLv = scopeRows.length > 0
      ? (scopeRows.reduce((acc, s) => acc + s.lv, 0) / scopeRows.length).toFixed(1)
      : '0.0';
    const inactiveCnt = scopeRows.filter((s) => s.daysAgo >= 3).length;

    const elTotal = document.getElementById('hw-kpi-total');
    const elDone = document.getElementById('hw-kpi-done');
    const elAvg = document.getElementById('hw-kpi-avg');
    const elInactive = document.getElementById('hw-kpi-inactive');
    if (elTotal) elTotal.innerText = `${scopeRows.length}명`;
    if (elDone) elDone.innerText = `${doneCnt}명 (${donePct}%)`;
    if (elAvg) elAvg.innerText = `Lv.${avgLv}`;
    if (elInactive) elInactive.innerText = `${inactiveCnt}명`;

    const filtered = this._getFilteredHomeworkRows(allRows, targetLevel);
    tbody.innerHTML = '';
    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:18px; color:#94a3b8;">해당 조건에 맞는 학생 기록이 없습니다.</td></tr>';
      return;
    }

    const formatLastSeen = (s) => {
      if (!s.updatedAt) return '기록 없음';
      if (s.daysAgo === 0) return '오늘';
      if (s.daysAgo === 1) return '어제';
      return `${s.daysAgo}일 전`;
    };

    filtered.forEach((s) => {
      const pct = Math.min(100, Math.round((s.lv / targetLevel) * 100));
      const isDone = s.lv >= targetLevel;
      const pillHtml = isDone
        ? '<span class="hw-status-pill hw-status-done">✅ 완료</span>'
        : (s.daysAgo >= 3
          ? '<span class="hw-status-pill hw-status-inactive">💤 독려</span>'
          : `<span class="hw-status-pill hw-status-progress">⏳ ${pct}%</span>`);

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-family:monospace; color:#94a3b8; font-weight:700;">${this.escapeHtml(s.id)}</td>
        <td style="font-weight:800; color:#f8fafc;">${this.escapeHtml(s.name)}</td>
        <td style="font-family:monospace; font-weight:900; color:${isDone ? '#4ade80' : '#f8fafc'};">Lv.${s.lv}</td>
        <td>
          <span class="hw-prog-track"><span class="hw-prog-fill" style="width:${pct}%; background:${isDone ? '#22c55e' : '#38bdf8'};"></span></span>
        </td>
        <td style="color:${s.daysAgo >= 3 ? '#fbbf24' : '#94a3b8'}; font-weight:${s.daysAgo >= 3 ? '700' : '500'};">${formatLastSeen(s)}</td>
        <td style="text-align:right;">${pillHtml}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  exportHomeworkCsv() {
    const targetLevel = 20;
    const allRows = this._getNormalizedHomeworkStudents();
    const rows = this._getFilteredHomeworkRows(allRows, targetLevel);
    if (rows.length === 0) {
      this.showToast('⚠️ 내보낼 학생 데이터가 없습니다.', 'warning');
      return;
    }
    const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['학번', '반', '이름', '현재레벨', '목표달성률(%)', '과제판정', '골드', '최근접속일'];
    const lines = [header.map(csvEsc).join(',')];
    rows.forEach((s) => {
      const pct = Math.min(100, Math.round((s.lv / targetLevel) * 100));
      const verdict = s.lv >= targetLevel ? '완료' : (s.daysAgo >= 3 ? '미접속 독려' : '진행 중');
      const dateStr = s.updatedAt ? new Date(s.updatedAt).toLocaleDateString('ko-KR') : '기록 없음';
      lines.push([s.id, s.clsLabel, s.name, `Lv.${s.lv}`, `${pct}%`, verdict, s.gold, dateStr].map(csvEsc).join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const clsTag = this._hwSelectedClass === 'all' ? '전체' : (this._hwSelectedClass === 'other' ? '기타' : `1-${this._hwSelectedClass}반`);
    a.href = url;
    a.download = `숭실중_과제달성률_${clsTag}_${ymd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.showToast(`📥 [${clsTag}] ${rows.length}명 과제표 CSV 다운로드 완료!`, 'success');
  }

  syncAdminLoginNoticeEditor(notice) {
    const n = notice || this.loginNotice;
    if (!n) return;
    const enabledEl = document.getElementById('admin-login-notice-enabled');
    const titleEl = document.getElementById('admin-notice-title');
    const bodyEl = document.getElementById('admin-notice-body');
    const maintInput = document.getElementById('admin-notice-maint-time');
    const maintBox = document.getElementById('admin-notice-maint-box');

    this._adminSelectedNoticeBadge = n.badge || '📢 공지사항';
    if (!this._adminNoticeDrafts) {
      const defaultMaint = n.maintTime || '16:00 ~ 16:30';
      this._adminNoticeDrafts = {
        '📢 공지사항': {
          title: '🏫 숭실중학교 영어 RPG에 오신 것을 환영합니다!',
          body: '안녕하세요, 숭실중학교 학생 여러분! 😊\n\n• 숭실 캠퍼스 곳곳을 탐험하며 1학년 영어 교과 어휘·문장·듣기를 재미있게 복습해 보세요.\n• 학번(5자리), 이름, 학교 이메일(@senedu.kr), 4자리 개인 PIN으로 로그인하면 학습 기록이 자동 저장됩니다.\n• 오늘도 즐겁고 알찬 영어 모험을 시작해 볼까요?'
        },
        '🎉 이벤트': {
          title: '🎉 겨울방학 영어 탐구 챌린지 안내',
          body: '• 방학 동안 교과서 핵심 문장과 어휘를 즐겁게 복습해 보세요!\n• 20단계(Lv.20) 달성 시 자동으로 학습 인증이 기록됩니다.'
        },
        '🔧 점검 안내': {
          title: '🔧 서버 정기 점검 안내',
          body: this.buildMaintenanceNoticeBody(defaultMaint)
        }
      };
    }
    this._adminNoticeDrafts[this._adminSelectedNoticeBadge] = {
      title: n.title || '',
      body: n.body || ''
    };

    if (enabledEl) enabledEl.checked = !!n.enabled;
    if (maintInput) maintInput.value = n.maintTime || '16:00 ~ 16:30';
    if (titleEl) titleEl.value = n.title || '';
    if (bodyEl) bodyEl.value = n.body || '';
    if (maintBox) {
      maintBox.classList.toggle('hidden', this._adminSelectedNoticeBadge !== '🔧 점검 안내');
      maintBox.style.display = (this._adminSelectedNoticeBadge === '🔧 점검 안내') ? 'flex' : 'none';
    }
    this.updateAdminNoticeBadgePills();
  }

  updateAdminNoticeBadgePills() {
    const activeBadge = this._adminSelectedNoticeBadge || '📢 공지사항';
    document.querySelectorAll('.admin-notice-badge-pill').forEach((btn) => {
      const isSel = btn.getAttribute('data-badge') === activeBadge;
      btn.style.borderColor = isSel ? '#f59e0b' : '';
      btn.style.background = isSel ? 'rgba(245, 158, 11, 0.24)' : '';
      btn.style.color = isSel ? '#fde68a' : '';
    });
  }

  // =========================================================================
  // ✨ Lv.15 개방 1학년 6반 · 골드 코스튬 부티크 (모자 6종 · 의상 6종 · 오라/펫 잠금)
  // =========================================================================
  getCostumeCatalog() {
    return {
      head: [
        { id: 'glasses_cool', cat: 'head', name: '🕶️ 시크 선글라스', price: 800, desc: '깔끔한 올블랙 선글라스' },
        { id: 'hat_cap',      cat: 'head', name: '🧢 스트릿 볼캡',   price: 850, desc: '네이비·화이트 캐주얼 캡모자' },
        { id: 'hat_headset',  cat: 'head', name: '🎧 게이밍 헤드셋', price: 1150, desc: '네온 블루 포인트 헤드셋' },
        { id: 'hat_grad',     cat: 'head', name: '🎓 숭실 학사모',   price: 1450, desc: '황금 술 달린 우등생 학사모' },
        { id: 'hat_fedora',   cat: 'head', name: '🤠 탐험가 중절모', price: 1750, desc: '모험가 감성 브라운 페도라' },
        { id: 'hat_crown',    cat: 'head', name: '👑 황금 미니 왕관', price: 2400, desc: '코스튬 상점 최고급 반짝 왕관' }
      ],
      outfit: [
        { id: 'out_soccer',   cat: 'outfit', name: '⚽ 숭실 축구부 저지', price: 900, desc: '화이트·블루 학교 축구 유니폼' },
        { id: 'out_varsity',  cat: 'outfit', name: '🧥 숭실 과잠',       price: 1300, desc: '네이비·골드 캠퍼스 야구점퍼' },
        { id: 'out_hoodie',   cat: 'outfit', name: '👕 스트릿 네온 후드', price: 1600, desc: '차콜·민트 라인 힙한 후드티' },
        { id: 'out_labcoat',  cat: 'outfit', name: '🥼 천재 연구원 가운', price: 1900, desc: '화이트 랩코트 + 네이비 넥타이' },
        { id: 'out_ninja',    cat: 'outfit', name: '🥷 다크 닌자 복장',   price: 2250, desc: '붉은 머플러 + 올블랙 닌자복' },
        { id: 'out_royal',    cat: 'outfit', name: '🎩 로열 턱시도 정장', price: 2700, desc: '버건디·골드 최고급 정장' }
      ]
    };
  }

  findCostumeItemById(id) {
    if (!id) return null;
    const cat = this.getCostumeCatalog();
    return cat.head.find(i => i.id === id) || cat.outfit.find(i => i.id === id) || null;
  }

  isCostumeOwned(id) {
    if (!id) return false;
    if (this.playerData && this.playerData.isTeacher) return true;
    const list = (this.playerData && Array.isArray(this.playerData.ownedCostumes)) ? this.playerData.ownedCostumes : [];
    return list.includes(id);
  }

  openCostumeBoutiqueModal(defaultCat = 'head') {
    const modal = document.getElementById('modal-costume-boutique');
    if (!modal) return;
    const eq = (this.playerData && this.playerData.equippedCostume) || { head: null, outfit: null };
    this._costumeCat = (defaultCat === 'outfit') ? 'outfit' : 'head';
    this._costumePreview = { head: eq.head || null, outfit: eq.outfit || null };
    this._costumeSelectedId = this._costumePreview[this._costumeCat] || null;
    this._costumeDirIdx = 0; // 0: down, 1: left, 2: up, 3: right
    this._costumeWalk = true;
    this._costumeBusy = false;

    this._bindCostumeBoutiqueEvents();
    modal.classList.remove('hidden');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.renderCostumeBoutiqueUI();
    this._startCostumePreviewLoop();
  }

  closeCostumeBoutiqueModal() {
    const modal = document.getElementById('modal-costume-boutique');
    if (modal) modal.classList.add('hidden');
    if (this._costumePreviewRaf) {
      cancelAnimationFrame(this._costumePreviewRaf);
      this._costumePreviewRaf = null;
    }
  }

  _bindCostumeBoutiqueEvents() {
    if (this._costumeEventsBound) return;
    this._costumeEventsBound = true;

    const btnClose = document.getElementById('btn-close-costume-x');
    if (btnClose) btnClose.addEventListener('click', () => this.closeCostumeBoutiqueModal());

    const btnRotate = document.getElementById('btn-costume-rotate');
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        this._costumeDirIdx = ((this._costumeDirIdx || 0) + 1) % 4;
        if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
      });
    }

    const btnWalk = document.getElementById('btn-costume-walk');
    if (btnWalk) {
      btnWalk.addEventListener('click', () => {
        this._costumeWalk = !this._costumeWalk;
        btnWalk.innerText = this._costumeWalk ? '🚶 걷기' : '🧍 정지';
      });
    }

    const btnReset = document.getElementById('btn-costume-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this._costumePreview = { head: null, outfit: null };
        this._costumeSelectedId = null;
        this.renderCostumeBoutiqueUI();
        this._applyCostumeEquipToServer({ head: null, outfit: null });
      });
    }

    const btnAction = document.getElementById('btn-costume-action');
    if (btnAction) {
      btnAction.addEventListener('click', () => this._handleCostumePrimaryAction());
    }

    document.querySelectorAll('.costume-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCat = btn.getAttribute('data-cat') || 'head';
        this._costumeCat = nextCat;
        if (nextCat === 'aura' || nextCat === 'pet') {
          if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
          const label = nextCat === 'aura' ? '✨ 발밑 오라' : '🐾 미니 펫';
          this.showToast(`🔒 [${label}] 업데이트 예정입니다!`, 'info');
        }
        this.renderCostumeBoutiqueUI();
      });
    });
  }

  renderCostumeBoutiqueUI() {
    const goldEl = document.getElementById('costume-gold-display');
    if (goldEl) goldEl.innerText = (Number(this.playerData && this.playerData.gold) || 0).toLocaleString();

    const activeCat = this._costumeCat || 'head';
    document.querySelectorAll('.costume-cat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-cat') === activeCat);
    });

    const grid = document.getElementById('costume-item-grid');
    const lockedPane = document.getElementById('costume-locked-pane');
    const lockedTitle = document.getElementById('costume-locked-title');
    const footerMsg = document.getElementById('costume-footer-msg');

    const isLocked = (activeCat === 'aura' || activeCat === 'pet');
    if (isLocked) {
      if (grid) grid.classList.add('hidden');
      if (lockedPane) lockedPane.classList.remove('hidden');
      const label = activeCat === 'aura' ? '✨ 발밑 오라' : '🐾 따라다니는 미니 펫';
      if (lockedTitle) lockedTitle.innerText = `🔒 [${label}] 업데이트 예정입니다!`;
      if (footerMsg) footerMsg.innerHTML = `<span style="color:#fbbf24; font-weight:800;">🔒 [${label}] 기능은 추후 업데이트 예정입니다! 조금만 기다려 주세요 ✨</span>`;
    } else {
      if (grid) grid.classList.remove('hidden');
      if (lockedPane) lockedPane.classList.add('hidden');
      if (grid) {
        const catalog = this.getCostumeCatalog();
        const items = catalog[activeCat] || [];
        const eq = (this.playerData && this.playerData.equippedCostume) || {};
        grid.innerHTML = '';
        items.forEach((item) => {
          const owned = this.isCostumeOwned(item.id);
          const isEq = eq[activeCat] === item.id;
          const isPrev = this._costumePreview && this._costumePreview[activeCat] === item.id;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `costume-item-card${isPrev ? ' previewing' : ''}`;
          const statusHtml = isEq
            ? '<span class="costume-badge-equipped">착용 중</span>'
            : (owned
              ? '<span class="costume-badge-owned">보유</span>'
              : `<span class="costume-price-tag">🪙 ${item.price.toLocaleString()}G</span>`);
          card.innerHTML = `
            <div class="costume-item-name">${this.escapeHtml(item.name)}</div>
            <div class="costume-item-desc">${this.escapeHtml(item.desc)}</div>
            <div class="costume-item-foot">
              ${statusHtml}
              <span style="color:#94a3b8; font-weight:700;">${isPrev ? '👀 시착 중' : '입어보기'}</span>
            </div>
          `;
          card.addEventListener('click', () => {
            if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
            if (!this._costumePreview) this._costumePreview = { head: null, outfit: null };
            if (this._costumePreview[activeCat] === item.id) {
              this._costumePreview[activeCat] = null;
              this._costumeSelectedId = null;
            } else {
              this._costumePreview[activeCat] = item.id;
              this._costumeSelectedId = item.id;
            }
            this.renderCostumeBoutiqueUI();
          });
          grid.appendChild(card);
        });
      }
      if (footerMsg) {
        footerMsg.innerHTML = '💡 카드를 클릭하면 전신 거울에 먼저 입어볼 수 있습니다. 전투 스탯은 그대로 유지되며, 같은 방 친구들에게도 실시간으로 보입니다!';
      }
    }

    // Update mirror summary & primary action button
    const prev = this._costumePreview || { head: null, outfit: null };
    const headItem = this.findCostumeItemById(prev.head);
    const outItem = this.findCostumeItemById(prev.outfit);
    const summaryEl = document.getElementById('costume-equipped-summary');
    if (summaryEl) {
      summaryEl.innerHTML = `<div>👒 ${this.escapeHtml(headItem ? headItem.name : '없음')}</div><div>🧥 ${this.escapeHtml(outItem ? outItem.name : '기본 복장')}</div>`;
    }

    const selItem = this.findCostumeItemById(this._costumeSelectedId);
    const unownedHead = (headItem && !this.isCostumeOwned(headItem.id)) ? headItem : null;
    const unownedOut = (outItem && !this.isCostumeOwned(outItem.id)) ? outItem : null;
    const buyTarget = (selItem && !this.isCostumeOwned(selItem.id)) ? selItem : (unownedHead || unownedOut);

    const btnAction = document.getElementById('btn-costume-action');
    const statusTag = document.getElementById('costume-preview-status-tag');
    if (buyTarget) {
      if (btnAction) {
        btnAction.innerText = `🪙 ${buyTarget.price.toLocaleString()}G 구매`;
        btnAction.style.background = '#facc15';
        btnAction.style.color = '#0f172a';
      }
      if (statusTag) {
        statusTag.innerText = '시착 중 (미보유)';
        statusTag.style.borderColor = '#f59e0b';
        statusTag.style.color = '#fde047';
      }
    } else {
      if (btnAction) {
        btnAction.innerText = '✅ 착용 적용';
        btnAction.style.background = '#22c55e';
        btnAction.style.color = '#052e16';
      }
      if (statusTag) {
        statusTag.innerText = '보유 중 · 착용 가능';
        statusTag.style.borderColor = '#4ade80';
        statusTag.style.color = '#86efac';
      }
    }
  }

  async _handleCostumePrimaryAction() {
    if (this._costumeBusy) return;
    const prev = this._costumePreview || { head: null, outfit: null };
    const headItem = this.findCostumeItemById(prev.head);
    const outItem = this.findCostumeItemById(prev.outfit);
    const selItem = this.findCostumeItemById(this._costumeSelectedId);
    const unownedHead = (headItem && !this.isCostumeOwned(headItem.id)) ? headItem : null;
    const unownedOut = (outItem && !this.isCostumeOwned(outItem.id)) ? outItem : null;
    const buyTarget = (selItem && !this.isCostumeOwned(selItem.id)) ? selItem : (unownedHead || unownedOut);

    if (buyTarget) {
      const curGold = Number(this.playerData && this.playerData.gold) || 0;
      if (!this.playerData.isTeacher && curGold < buyTarget.price) {
        this.showToast(`🪙 골드가 부족합니다! (필요: ${buyTarget.price.toLocaleString()}G, 보유: ${curGold.toLocaleString()}G)`, 'warning');
        return;
      }
      const ok = await this.confirmGameDialog(
        '코스튬 구매 확인',
        `[${buyTarget.name}]을(를) ${buyTarget.price.toLocaleString()}G에 영구 소장하시겠습니까?\n\n(구매 즉시 착용되며 언제든 자유롭게 갈아입을 수 있습니다 ✨)`,
        '✨',
        `🪙 ${buyTarget.price.toLocaleString()}G 구매`,
        '취소'
      );
      if (!ok) return;

      this._costumeBusy = true;
      try {
        if (this.canUseAuthoritativeServerApi()) {
          await this.flushProgressSync();
          const res = await fetch('/api/costume/buy', {
            method: 'POST',
            headers: this.getStudentAuthHeaders(),
            body: JSON.stringify({
              studentId: this.playerData.studentId,
              costumeId: buyTarget.id
            })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data || !data.success) {
            this.showToast((data && data.error) || '코스튬 구매에 실패했습니다.', 'error');
            return;
          }
          if (typeof data.gold === 'number') {
            this.playerData.gold = data.gold;
            if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
          }
          if (Array.isArray(data.ownedCostumes)) this.playerData.ownedCostumes = data.ownedCostumes;
          if (data.equippedCostume) this.playerData.equippedCostume = data.equippedCostume;
        } else {
          if (!this.playerData.isTeacher) {
            this.playerData.gold = Math.max(0, curGold - buyTarget.price);
            if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
          }
          if (!Array.isArray(this.playerData.ownedCostumes)) this.playerData.ownedCostumes = [];
          if (!this.playerData.ownedCostumes.includes(buyTarget.id)) this.playerData.ownedCostumes.push(buyTarget.id);
          this.playerData.equippedCostume = {
            ...(this.playerData.equippedCostume || { head: null, outfit: null }),
            [buyTarget.cat]: buyTarget.id
          };
          this.saveProgress(true);
        }
        this._syncCostumeToSocket();
        if (window.AudioManager && window.AudioManager.playFanfare) window.AudioManager.playFanfare();
        this.showToast(`🎉 [${buyTarget.name}] 영구 해금 & 즉시 착용 완료!`, 'success');
        this.renderCostumeBoutiqueUI();
      } finally {
        this._costumeBusy = false;
      }
      return;
    }

    const nextEquip = {
      head: (prev.head && this.isCostumeOwned(prev.head)) ? prev.head : null,
      outfit: (prev.outfit && this.isCostumeOwned(prev.outfit)) ? prev.outfit : null
    };
    await this._applyCostumeEquipToServer(nextEquip);
  }

  async _applyCostumeEquipToServer(nextEquip) {
    this.playerData.equippedCostume = {
      head: nextEquip && nextEquip.head ? nextEquip.head : null,
      outfit: nextEquip && nextEquip.outfit ? nextEquip.outfit : null
    };
    if (this.canUseAuthoritativeServerApi()) {
      try {
        const res = await fetch('/api/costume/equip', {
          method: 'POST',
          headers: this.getStudentAuthHeaders(),
          body: JSON.stringify({
            studentId: this.playerData.studentId,
            equippedCostume: this.playerData.equippedCostume
          })
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.success && data.equippedCostume) {
          this.playerData.equippedCostume = data.equippedCostume;
        }
      } catch (_) {}
    } else {
      this.saveProgress(true);
    }
    this._syncCostumeToSocket();
    if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
    this.showToast('✨ 코스튬 코디가 적용되었습니다!', 'success');
    this.renderCostumeBoutiqueUI();
  }

  _syncCostumeToSocket() {
    const sock = this.networkManager && this.networkManager.socket;
    if (sock && sock.connected && this.playerData) {
      sock.emit('player_costume_update', this.playerData.equippedCostume || { head: null, outfit: null });
    }
    this.renderHudAvatarPortrait();
  }

  _startCostumePreviewLoop() {
    if (this._costumePreviewRaf) cancelAnimationFrame(this._costumePreviewRaf);
    const dirs = ['down', 'left', 'up', 'right'];
    const drawFrame = (now) => {
      const modal = document.getElementById('modal-costume-boutique');
      if (!modal || modal.classList.contains('hidden')) {
        this._costumePreviewRaf = null;
        return;
      }
      const canvas = document.getElementById('costume-preview-canvas');
      if (canvas && this.engine && typeof this.engine.getCharacterSprite === 'function') {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          // Red carpet boutique pedestal
          ctx.fillStyle = '#312e81';
          ctx.fillRect(0, 142, canvas.width, 42);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(24, 144, canvas.width - 48, 36);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(24, 144, canvas.width - 48, 2);
          ctx.fillRect(24, 178, canvas.width - 48, 2);

          // Floor shadow
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath();
          ctx.ellipse(canvas.width / 2, 152, 26, 7, 0, 0, Math.PI * 2);
          ctx.fill();

          const frame = this._costumeWalk ? (Math.floor(now / 170) % 4) : 0;
          const dir = dirs[(this._costumeDirIdx || 0) % 4];
          const gearSrc = (this.engine.player && this.engine.player.gear) || {};
          const spr = this.engine.getCharacterSprite({
            dir,
            frame,
            teacher: false, // 학생 코스튬 시착 프리뷰 (교사도 실제 학생 착용 모습 확인 가능)
            blink: false,
            ko: false,
            hairColor: (this.playerData && !this.playerData.isTeacher && this.playerData.hairColor) || 'black',
            outfitColor: (this.playerData && !this.playerData.isTeacher && this.playerData.outfitColor) || 'red',
            gear: gearSrc,
            costume: this._costumePreview || { head: null, outfit: null }
          });
          if (spr) {
            ctx.imageSmoothingEnabled = false;
            const drawW = 24 * 3.8;
            const drawH = 32 * 3.8;
            ctx.drawImage(spr, Math.round((canvas.width - drawW) / 2), Math.round(154 - drawH + 14), drawW, drawH);
          }
        }
      }
      this._costumePreviewRaf = requestAnimationFrame(drawFrame);
    };
    this._costumePreviewRaf = requestAnimationFrame(drawFrame);
  }

  initAdminLoginNoticeEditor() {
    const enabledEl = document.getElementById('admin-login-notice-enabled');
    const titleEl = document.getElementById('admin-notice-title');
    const bodyEl = document.getElementById('admin-notice-body');
    const maintBox = document.getElementById('admin-notice-maint-box');
    const maintInput = document.getElementById('admin-notice-maint-time');
    const bumpEl = document.getElementById('admin-notice-bump-version');
    const btnPreview = document.getElementById('btn-admin-notice-preview');
    const btnSave = document.getElementById('btn-admin-notice-save');

    if (this.loginNotice) {
      this.syncAdminLoginNoticeEditor(this.loginNotice);
    }

    document.querySelectorAll('.admin-notice-badge-pill').forEach((btn) => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener('click', () => {
        if (!this._adminNoticeDrafts) this.syncAdminLoginNoticeEditor(this.loginNotice || {});
        const prevBadge = this._adminSelectedNoticeBadge || '📢 공지사항';
        if (this._adminNoticeDrafts && titleEl && bodyEl) {
          this._adminNoticeDrafts[prevBadge] = {
            title: titleEl.value,
            body: bodyEl.value
          };
        }
        const nextBadge = btn.getAttribute('data-badge') || '📢 공지사항';
        this._adminSelectedNoticeBadge = nextBadge;
        const draft = (this._adminNoticeDrafts && this._adminNoticeDrafts[nextBadge]) || { title: '', body: '' };
        if (titleEl) titleEl.value = draft.title;
        if (bodyEl) bodyEl.value = draft.body;
        if (maintBox) {
          maintBox.classList.toggle('hidden', nextBadge !== '🔧 점검 안내');
          maintBox.style.display = (nextBadge === '🔧 점검 안내') ? 'flex' : 'none';
        }
        this.updateAdminNoticeBadgePills();
      });
    });

    const applyMaintTimeTemplate = (val) => {
      if (titleEl) titleEl.value = '🔧 서버 정기 점검 안내';
      if (bodyEl) bodyEl.value = this.buildMaintenanceNoticeBody(val);
      if (this._adminNoticeDrafts) {
        this._adminNoticeDrafts['🔧 점검 안내'] = {
          title: titleEl ? titleEl.value : '🔧 서버 정기 점검 안내',
          body: bodyEl ? bodyEl.value : ''
        };
      }
    };

    if (maintInput && !maintInput._bound) {
      maintInput._bound = true;
      maintInput.addEventListener('input', () => applyMaintTimeTemplate(maintInput.value));
    }

    document.querySelectorAll('.admin-maint-preset').forEach((btn) => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-preset') || '';
        if (maintInput) maintInput.value = preset;
        applyMaintTimeTemplate(preset);
      });
    });

    if (btnPreview && !btnPreview._bound) {
      btnPreview._bound = true;
      btnPreview.addEventListener('click', () => {
        const previewNotice = {
          enabled: enabledEl ? enabledEl.checked : true,
          badge: this._adminSelectedNoticeBadge || '📢 공지사항',
          title: titleEl ? titleEl.value.trim() : '',
          body: bodyEl ? bodyEl.value.trim() : '',
          version: (this.loginNotice && this.loginNotice.version) || 1
        };
        this.openLoginNoticeModal(previewNotice, { previewOnly: true });
      });
    }

    if (btnSave && !btnSave._bound) {
      btnSave._bound = true;
      btnSave.addEventListener('click', async () => {
        const payload = {
          enabled: enabledEl ? enabledEl.checked : true,
          badge: this._adminSelectedNoticeBadge || '📢 공지사항',
          title: titleEl ? titleEl.value.trim() : '',
          body: bodyEl ? bodyEl.value.trim() : '',
          maintTime: maintInput ? maintInput.value.trim() : '',
          bumpVersion: bumpEl ? bumpEl.checked : false
        };
        if (payload.enabled && (!payload.title || !payload.body)) {
          this.showAlertDialog('공지 제목과 내용을 모두 입력해 주세요.');
          return;
        }
        try {
          const res = await fetch('/api/admin/login-notice', {
            method: 'POST',
            headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(payload)
          });
          const data = await res.json().catch(() => null);
          if (res.ok && data && data.success && data.notice) {
            this.loginNotice = data.notice;
            this.syncAdminLoginNoticeEditor(data.notice);
            this.showToast(
              data.notice.enabled
                ? '📢 로그인 전 공지사항이 저장되어 즉시 반영되었습니다!'
                : '🔕 로그인 전 공지 팝업이 비활성화되었습니다.',
              'success'
            );
          } else {
            this.showAlertDialog((data && data.error) || '공지 저장에 실패했습니다.');
          }
        } catch (e) {
          this.showAlertDialog('공지 저장 중 오류: ' + e.message);
        }
      });
    }
  }

  requestStudentList() {
    if (this.networkManager.socket) {
      this.networkManager.socket.emit('teacher_get_students');
    }
  }

  formatRoomKoreanName(room, short = false) {
    if (!room || room === 'hallway') return '복도';
    const fullMap = {
      playground: '숭실 운동장',
      playground_gym: '체육관 광장 · 언덕 위',
      playground_memorial: '100주년 기념관 언덕',
      room_gym: '숭실 체육관 실내',
      room_cafeteria: '학생 급식실',
      room_history: '숭실역사관',
      room_secret_history: '역사관 비밀의 방',
      room_health: '보건실',
      room_wee: 'Wee클래스',
      room_career: '진로상담실',
      room_staff_office: '교무실',
      room_701: '1학년 1반',
      room_702: '1학년 2반',
      room_703: '1학년 3반',
      room_704: '1학년 4반',
      room_705: '1학년 5반',
      room_706: '1학년 6반',
      room_501: '2학년 1반',
      room_502: '2학년 2반',
      room_503: '2학년 3반',
      room_505: '3학년 5반',
      room_506: '3학년 6반',
      room_204: '2학년 4반',
      room_205: '2학년 5반',
      room_206: '2학년 6반'
    };
    const shortMap = {
      playground: '운동장',
      playground_gym: '체육관 광장',
      playground_memorial: '100주년 언덕',
      room_gym: '체육관',
      room_cafeteria: '급식실',
      room_history: '역사관',
      room_secret_history: '비밀 서고',
      room_health: '보건실',
      room_wee: 'Wee클래스',
      room_career: '진로실',
      room_staff_office: '교무실',
      room_701: '1-1',
      room_702: '1-2',
      room_703: '1-3',
      room_704: '1-4',
      room_705: '1-5',
      room_706: '1-6',
      room_501: '2-1',
      room_502: '2-2',
      room_503: '2-3',
      room_505: '3-5',
      room_506: '3-6',
      room_204: '2-4',
      room_205: '2-5',
      room_206: '2-6'
    };
    return (short ? shortMap[room] : fullMap[room]) || fullMap[room] || room;
  }

  renderTeacherStudentList(list = []) {
    const container = document.getElementById('admin-student-list');
    const badge = document.getElementById('admin-student-count-badge');
    const grantTargetSelect = document.getElementById('admin-grant-target');

    // Update grant target select options
    if (grantTargetSelect) {
      const prevVal = grantTargetSelect.value;
      grantTargetSelect.innerHTML = '<option value="ALL">📢 [전체 학생] 접속 중인 모든 학생에게 일괄 지급</option>';
      list.forEach(std => {
        const opt = document.createElement('option');
        opt.value = std.id;
        const loc = this.formatRoomKoreanName(std.room, true);
        opt.innerText = `👤 [${std.studentId}] ${std.name} (${loc})`;
        grantTargetSelect.appendChild(opt);
      });
      if (prevVal) grantTargetSelect.value = prevVal;
    }

    if (!container) return;

    if (badge) {
      badge.innerText = `접속자 ${list.length}명`;
    }

    if (list.length === 0) {
      container.innerHTML = '<p style="color:#64748b; font-size:12px; text-align:center; padding:15px;">현재 접속 중인 학생이 없습니다.</p>';
      return;
    }

    container.innerHTML = '';
    list.forEach(std => {
      const row = document.createElement('div');
      row.style.display = 'flex';
      row.style.justifyContent = 'space-between';
      row.style.alignItems = 'center';
      row.style.padding = '8px 12px';
      row.style.background = '#18181b';
      row.style.border = '1px solid #27272a';
      row.style.borderRadius = '6px';

      const locName = this.formatRoomKoreanName(std.room, false);
      const muteStatus = std.isMuted
        ? '<span style="color:#ef4444; font-size:11px; font-weight:bold; margin-left:6px;">[채팅금지중]</span>'
        : '<span style="color:#22c55e; font-size:11px; margin-left:6px;">[정상]</span>';

      row.innerHTML = `
        <div>
          <span style="color:#60a5fa; font-weight:bold;">[${this.escapeHtml(std.studentId)}]</span>
          <b style="color:#fff; margin-left:4px;">${this.escapeHtml(std.name)}</b>
          <span style="color:#a1a1aa; font-size:11.5px; margin-left:6px;">(${this.escapeHtml(locName)})</span>
          ${muteStatus}
        </div>
        <div style="display:flex; gap:6px;">
          <button class="btn-row-grant" style="background:#0284c7; color:#fff; font-weight:bold; border:none; padding:3px 8px; border-radius:4px; font-size:11.5px; cursor:pointer;">🎁 지급</button>
          <button class="btn-row-mute" style="background:${std.isMuted ? '#059669' : '#eab308'}; color:${std.isMuted ? '#fff' : '#000'}; font-weight:${std.isMuted ? 'normal' : 'bold'}; border:none; padding:3px 8px; border-radius:4px; font-size:11.5px; cursor:pointer;">${std.isMuted ? '채금 해제' : '채팅 금지'}</button>
          <button class="btn-row-kick" style="background:#dc2626; color:#fff; font-weight:bold; border:none; padding:3px 8px; border-radius:4px; font-size:11.5px; cursor:pointer;">서버 강퇴</button>
        </div>
      `;
      row.querySelector('.btn-row-grant').addEventListener('click', () => this.selectGrantTarget(std.id));
      row.querySelector('.btn-row-mute').addEventListener('click', () => std.isMuted ? this.unmuteStudent(std.name) : this.muteStudent(std.name));
      row.querySelector('.btn-row-kick').addEventListener('click', () => this.kickStudent(std.id, std.name));
      container.appendChild(row);
    });
  }

  deleteChat(chatId) {
    if (this.networkManager.socket) {
      this.networkManager.socket.emit('teacher_delete_message', { chatId });
      const el = document.getElementById(`admin_${chatId}`);
      if (el) el.remove();
    }
  }

  onTeacherChatLog(item) {
    if (!item || !this.playerData || !this.playerData.isTeacher) return;
    const chatLogContainer = document.getElementById('admin-chat-logs');
    if (!chatLogContainer) return;

    const row = document.createElement('div');
    row.className = 'admin-chat-item';
    row.id = `admin_${item.id}`;

    const infoDiv = document.createElement('div');
    const tagSpan = document.createElement('span');
    tagSpan.style.color = '#60a5fa';
    tagSpan.style.fontWeight = 'bold';
    tagSpan.textContent = `[${item.grade}학년 / ${item.floor}F] `;
    const senderB = document.createElement('b');
    senderB.textContent = `${item.senderName} (${item.studentId})`;
    const msgText = document.createTextNode(`: ${item.text || ''} `);
    const timeSmall = document.createElement('small');
    timeSmall.style.color = '#71717a';
    timeSmall.style.marginLeft = '6px';
    timeSmall.textContent = item.time || '';
    infoDiv.appendChild(tagSpan);
    infoDiv.appendChild(senderB);
    infoDiv.appendChild(msgText);
    infoDiv.appendChild(timeSmall);

    const btnsDiv = document.createElement('div');
    btnsDiv.className = 'admin-action-btns';

    const btnDel = document.createElement('button');
    btnDel.className = 'btn-del';
    btnDel.textContent = '삭제';
    btnDel.addEventListener('click', () => this.deleteChat(item.id));

    const btnMute = document.createElement('button');
    btnMute.className = 'btn-mute';
    btnMute.textContent = '채금';
    btnMute.addEventListener('click', () => this.muteStudent(item.senderName));

    const btnKick = document.createElement('button');
    btnKick.className = 'btn-kick';
    btnKick.style.cssText = 'background:#dc2626; color:#fff; border:none; padding:2px 6px; border-radius:4px; font-size:11px; cursor:pointer;';
    btnKick.textContent = '강퇴';
    btnKick.addEventListener('click', () => this.kickStudent(item.senderId, item.senderName));

    btnsDiv.appendChild(btnDel);
    btnsDiv.appendChild(btnMute);
    btnsDiv.appendChild(btnKick);

    row.appendChild(infoDiv);
    row.appendChild(btnsDiv);
    chatLogContainer.appendChild(row);
    chatLogContainer.scrollTop = chatLogContainer.scrollHeight;
  }

  async muteStudent(studentName) {
    if (await this.confirmGameDialog('채팅 금지', `'${studentName}' 학생의 채팅을 10분간 금지하시겠습니까?`, '🔇', '채팅 금지', '취소')) {
      if (this.networkManager.socket) {
        this.networkManager.socket.emit('teacher_mute', { studentName, durationMinutes: 10 });
      }
    }
  }

  async unmuteStudent(studentName) {
    if (await this.confirmGameDialog('채팅 금지 해제', `'${studentName}' 학생의 채팅 금지를 해제하시겠습니까?`, '🔊', '해제하기', '취소')) {
      if (this.networkManager.socket) {
        this.networkManager.socket.emit('teacher_unmute', { studentName });
      }
    }
  }

  async kickStudent(socketId, studentName) {
    if (await this.confirmGameDialog('강제 퇴장', `정말로 '${studentName}' 학생을 서버에서 강제 퇴장(강퇴)시키겠습니까?`, '⚠️', '강퇴하기', '취소')) {
      if (this.networkManager.socket) {
        this.networkManager.socket.emit('teacher_kick_player', { targetSocketId: socketId, studentName });
      }
    }
  }

  selectStudentForEdit(studentId) {
    const select = document.getElementById('admin-edit-student-select');
    if (select) {
      select.value = studentId;
      this.populateEditStudentForm(studentId);
      const form = document.getElementById('admin-edit-student-form');
      if (form) {
        form.classList.remove('hidden');
        form.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }

  async quickDeleteStudent(studentId, name) {
    if (await this.confirmGameDialog('학생 데이터 영구 삭제', `정말로 학번 [${studentId}] '${name}' 학생의 저장 데이터를 영구 삭제(초기화)하시겠습니까?`, '⚠️', '영구 삭제', '취소')) {
      fetch('/api/admin/delete-student-progress', {
        method: 'POST',
        headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ studentId })
      })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          this.showToast(`🗑️ [${studentId}] ${name} 학생 데이터가 삭제되었습니다.`, 'success');
          if (this.loadSavedStudentsForEditor) {
            this.loadSavedStudentsForEditor();
          }
        } else {
          this.showAlertDialog('삭제 실패: ' + (data.error || '알 수 없는 오류'));
        }
      })
      .catch(err => this.showAlertDialog('삭제 요청 중 오류가 발생했습니다.'));
    }
  }

  getInventory() {
    return this.playerData.inventory;
  }

  addGold(amount) {
    this.playerData.gold += amount;
    this.hudGold.innerText = this.playerData.gold;
    if (amount > 0 && this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 28 : undefined;
      this.engine.addFloatingText(`+${amount} G 🪙`, px, py, '#fbbf24', 16);
    }
    this.saveProgress();
    this.syncStatsToServer();
  }

  setGold(amount) {
    this.playerData.gold = amount;
    this.hudGold.innerText = this.playerData.gold;
    this.saveProgress();
  }

  // Lv.1 ~ Lv.100 성장 (1레벨당 공격력 +1, 방어력 +1 증가 - HP 상승 삭제)
  addExp(amount) {
    if (this.playerData.level >= MAX_LEVEL) {
      this.playerData.exp = 0;
      this.updateExpBar();
      return;
    }

    let finalAmount = amount;
    // 1번 구현: 도서관 '오늘의 지혜 명언' 독서 버프 (경험치 +15%)
    if ((this.playerData.readingExpBuffUntil && Date.now() < this.playerData.readingExpBuffUntil) || (this.isBuffActive && this.isBuffActive('reading_exp'))) {
      finalAmount = Math.max(1, Math.round(finalAmount * 1.15));
    }

    // 🎗️ 선배의 낡은 승리 완장 장착 효과: 폭풍 성장 부스터 (모든 획득 경험치 +10% 보너스)
    const hasVintageArmband = this.playerData.equipment && (
      (this.playerData.equipment.accessory && this.playerData.equipment.accessory.item === 'equip_vintage_armband') ||
      (this.playerData.equipment.accessory2 && this.playerData.equipment.accessory2.item === 'equip_vintage_armband')
    );
    if (hasVintageArmband && amount > 0) {
      finalAmount += Math.max(1, Math.round(amount * 0.10));
    }

    this.playerData.exp += finalAmount;
    let leveledUp = false;

    if (finalAmount > 0 && this.engine && typeof this.engine.addFloatingText === 'function') {
      const px = this.engine.player ? this.engine.player.x + 16 : undefined;
      const py = this.engine.player ? this.engine.player.y - 42 : undefined;
      this.engine.addFloatingText(`+${finalAmount} EXP ⭐`, px, py, '#38bdf8', 16);
    }

    while (this.playerData.level < MAX_LEVEL && this.playerData.exp >= this.playerData.level * 100) {
      this.playerData.exp -= this.playerData.level * 100;
      this.playerData.level++;
      leveledUp = true;
    }

    if (this.playerData.level >= MAX_LEVEL) {
      this.playerData.exp = 0;
    }

    if (leveledUp) {
      this.hudLevel.innerText = `Lv.${this.playerData.level}`;
      this.recalcCombatStats();
      this.updateHpBar();
      this.showLevelUpBanner(this.playerData.level);


    }

    this.saveProgress();
    this.updateExpBar();
    this.syncStatsToServer();
  }

  updateExpBar() {
    if (this.playerData.level >= MAX_LEVEL) {
      const txt = document.getElementById('side-exp-text');
      const fill = document.getElementById('side-exp-fill');
      if (txt) txt.innerText = 'MAX (Lv.100)';
      if (fill) fill.style.width = '100%';
      return;
    }
    const maxExp = this.playerData.level * 100;
    const pct = Math.min(100, Math.floor((this.playerData.exp / maxExp) * 100));
    const txt = document.getElementById('side-exp-text');
    const fill = document.getElementById('side-exp-fill');
    if (txt) txt.innerText = `${this.playerData.exp} / ${maxExp}`;
    if (fill) fill.style.width = `${pct}%`;
  }

  showLevelUpBanner(level) {
    if (this.engine && this.engine.player && typeof this.engine.triggerLevelUpEffect === 'function') {
      this.engine.triggerLevelUpEffect(this.engine.player, level);
    }
    const sock = this.networkManager && this.networkManager.socket;
    if (sock && sock.connected) {
      sock.emit('player_level_up', {
        level: Number(level) || (this.playerData && this.playerData.level) || 1
      });
    }

    const banner = document.getElementById('level-up-banner');
    const title = document.getElementById('level-up-title');
    if (!banner) return;

    if (title) title.innerText = `Lv.${level} 달성!`;
    if (window.AudioManager) window.AudioManager.playFanfare();

    if (this._levelUpTimer) clearTimeout(this._levelUpTimer);
    if (this._levelUpFadeTimer) clearTimeout(this._levelUpFadeTimer);

    banner.classList.remove('hidden', 'fade-out');

    this._levelUpFadeTimer = setTimeout(() => {
      banner.classList.add('fade-out');
    }, 3200);

    this._levelUpTimer = setTimeout(() => {
      banner.classList.add('hidden');
      banner.classList.remove('fade-out');
    }, 3700);
  }

  showToast(message, type = 'info') {
    const toast = document.getElementById('game-toast');
    const toastText = document.getElementById('game-toast-text');
    const toastIcon = document.getElementById('game-toast-icon');
    if (!toast || !toastText) {
      console.log(`[Toast] ${message}`);
      return;
    }

    if (this._toastTimer) clearTimeout(this._toastTimer);
    if (this._toastFadeTimer) clearTimeout(this._toastFadeTimer);

    toast.className = `game-toast toast-${type}`;
    if (toastIcon) {
      if (type === 'success') toastIcon.innerText = '✨';
      else if (type === 'warning') toastIcon.innerText = '⏳';
      else toastIcon.innerText = '🚰';
    }
    toastText.innerText = message;
    toast.classList.remove('hidden', 'fade-out');

    this._toastFadeTimer = setTimeout(() => {
      toast.classList.add('fade-out');
    }, 2800);

    this._toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('fade-out');
    }, 3200);
  }

  getItemCount(itemId) {
    if (!this.playerData || !Array.isArray(this.playerData.inventory)) return 0;
    return this.playerData.inventory.reduce((sum, i) => sum + ((i && i.item === itemId) ? (Number(i.count) || 0) : 0), 0);
  }

  addItem(itemId, name, count = 1, icon = '📦', meta = {}) {
    const prevCount = this.getItemCount(itemId);
    const canon = (window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[itemId]) ? window.ALL_GAME_ITEMS[itemId] : null;
    const canonMeta = (canon && canon.meta) ? canon.meta : {};
    const resolvedStats = canonMeta.stats || meta.stats || null;
    const resolvedEffect = canonMeta.effect || meta.effect || '';
    const existing = this.playerData.inventory.find(i => i.item === itemId);
    if (existing) {
      existing.count += count;
      if (resolvedStats) existing.stats = resolvedStats;
      if (resolvedEffect) existing.effect = resolvedEffect;
    } else {
      this.playerData.inventory.push({
        item: itemId,
        name: (canon && canon.name) || name,
        count,
        icon: (canon && canon.icon) || icon,
        type: canonMeta.type || meta.type || (itemId.startsWith('equip_') ? 'equipment' : 'material'),
        slot: canonMeta.slot || meta.slot || null,
        stats: resolvedStats,
        heal: canonMeta.heal || meta.heal || 0,
        effect: resolvedEffect
      });
    }
    if (itemId === 'item_forsythia' && this.playerData && this.playerData.quests && this.playerData.quests['quest_kimmijin_art']) {
      const q = this.playerData.quests['quest_kimmijin_art'];
      if (q.status === 'in_progress' && prevCount < 3) {
        const curFlowers = this.getItemCount('item_forsythia');
        if (curFlowers >= 3) {
          if (q.sketchbookCollected) {
            setTimeout(() => {
              if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
                window.AudioManager.playFanfare();
              }
              this.showToast('🎉 [김진믜 선생님의 미술 프로젝트] 모든 목표 달성! 김진믜 선생님께 돌아가 의뢰를 완료하세요!', 'success');
            }, 500);
          } else {
            this.showToast('🌼 [김진믜 선생님의 미술 프로젝트] 개나리 꽃잎 3송이 수집 완료! (스케치북 회수 필요)', 'info');
          }
        }
      }
    }
    if (itemId === 'item_herb' && this.playerData && this.playerData.quests && this.playerData.quests['quest_health_emergency']) {
      const q = this.playerData.quests['quest_health_emergency'];
      if (q.status === 'in_progress' && prevCount < 10) {
        const curHerbs = this.getItemCount('item_herb');
        if (curHerbs >= 10) {
          if (q.cabinetChecked && q.libRecipeFound) {
            setTimeout(() => {
              if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
                window.AudioManager.playFanfare();
              }
              this.showToast('🎉 [보건실 긴급 처방] 모든 목표 달성! 3층 보건 선생님께 돌아가 의뢰를 완료하세요!', 'success');
            }, 500);
          } else {
            this.showToast('🌿 [보건실 긴급 처방] 향긋한 허브 10개 수집 완료!', 'info');
          }
        }
      }
    }
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
    this.updateInventoryEquipBadge();
    this.saveProgress();
  }

  removeItem(itemId, count = 1) {
    const existing = this.playerData.inventory.find(i => i.item === itemId);
    if (existing) {
      existing.count -= count;
      if (existing.count <= 0) {
        Object.keys(this.playerData.equipment).forEach(slot => {
          if (this.playerData.equipment[slot] && this.playerData.equipment[slot].item === itemId) {
            this.playerData.equipment[slot] = null;
          }
        });
        this.playerData.inventory = this.playerData.inventory.filter(i => i.item !== itemId);
        this.recalcCombatStats();
      }
    }
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
    this.updateInventoryEquipBadge();
    this.saveProgress();
  }

  // =========================================================================
  // PERSISTENCE (LocalStorage + 서버 영구 저장 이중화)
  // =========================================================================
  // ========================================================
  // 📚 2층 도서관 (독립 전용층) 상호작용 및 퀘스트 시스템
  // ========================================================

  isQuestLibBookPgCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_lib_book_pg')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_library_missing_books'];
    return !!(q && (q.bookPgCollected || q.status === 'done'));
  }

  isQuestLibBookOfCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_lib_book_of')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_library_missing_books'];
    return !!(q && (q.bookOfCollected || q.status === 'done'));
  }

  isQuestLibBookHiCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_lib_book_hi')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_library_missing_books'];
    return !!(q && (q.bookHiCollected || q.status === 'done'));
  }

  // 💎 2층 도서관 마력 교환소 상호작용 (마력 조각 미보유 시 차단 · 보유 시 인게임 발동 이펙트 후 오픈)
  handleMagicGemAltarInteraction() {
    const pd = this.playerData || {};
    const isTeacher = !!pd.isTeacher;
    const inv = Array.isArray(pd.inventory) ? pd.inventory : [];
    const gemSlot = inv.find(i => i && i.item === 'item_soongsil_secret_gem');
    const gemCount = gemSlot ? (Number(gemSlot.count) || 0) : 0;

    if (!isTeacher && gemCount < 1) {
      if (window.AudioManager && typeof window.AudioManager.playDeny === 'function') {
        window.AudioManager.playDeny();
      }
      this.showToast('💎 신비한 마력 조각이 없어 제단이 반응하지 않습니다.', 'warning');
      return;
    }

    if (this.engine && typeof this.engine.triggerMagicAltarActivation === 'function') {
      this.engine.triggerMagicAltarActivation(() => this.openMagicGemExchangeModal());
    } else {
      this.openMagicGemExchangeModal();
    }
  }

  // 💎 2층 도서관 마력 교환소 모달
  openMagicGemExchangeModal() {
    const modal = document.getElementById('modal-magic-gem-exchange');
    if (!modal) return;
    const closeModal = () => {
      if (this._forgeRitualRaf) {
        cancelAnimationFrame(this._forgeRitualRaf);
        this._forgeRitualRaf = null;
      }
      this._forgeRitualRunning = false;
      modal.classList.add('hidden');
      modal.style.display = 'none';
    };
    const btnX = document.getElementById('btn-close-magic-gem-x');
    const btnClose = document.getElementById('btn-close-magic-gem');
    if (btnX) btnX.onclick = closeModal;
    if (btnClose) btnClose.onclick = closeModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
    this.renderMagicGemExchangeModal();
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }

  renderMagicGemExchangeModal() {
    const balEl = document.getElementById('magic-gem-balance');
    const listEl = document.getElementById('magic-gem-exchange-list');
    if (!listEl) return;

    const pd = this.playerData || {};
    const inv = Array.isArray(pd.inventory) ? pd.inventory : [];
    const gemSlot = inv.find(i => i && i.item === 'item_soongsil_secret_gem');
    const gemCount = gemSlot ? (Number(gemSlot.count) || 0) : 0;
    const hasAura = !!pd.hasMagicGemAura;
    const isTeacher = !!pd.isTeacher;
    const hasWand = inv.some(i => i && i.item === 'equip_omr_wand' && (Number(i.count) || 0) > 0)
      || !!(pd.equipment && pd.equipment.weapon && pd.equipment.weapon.item === 'equip_omr_wand');

    if (balEl) balEl.innerText = `${gemCount}개`;

    listEl.innerHTML = '';

    const wandCard = document.createElement('div');
    wandCard.style.cssText = 'background:#27272a; border:1px solid #3f3f46; border-radius:12px; padding:14px; display:flex; align-items:center; justify-content:space-between; gap:12px;';
    const wandBtnHtml = hasWand
      ? `<button class="btn-secondary" style="padding:8px 14px; font-size:13px; white-space:nowrap; opacity:0.65; cursor:not-allowed;" disabled>교환 완료</button>`
      : `<button data-action="wand" class="${gemCount >= 1 || isTeacher ? 'btn-primary' : 'btn-secondary'}" style="padding:8px 14px; font-size:13px; white-space:nowrap;" ${gemCount < 1 && !isTeacher ? 'disabled' : ''}>💎 1개 교환</button>`;
    wandCard.innerHTML = `
      <div>
        <div style="font-size:15px; font-weight:800; color:#f4f4f5;">🖊️ 컴싸 마법봉</div>
        <div style="font-size:12.5px; color:#a1a1aa; margin-top:4px;">공격력 +60 · 방어력 +5 · HP +20 · Lv.12+</div>
      </div>
      ${wandBtnHtml}
    `;
    listEl.appendChild(wandCard);

    const auraCard = document.createElement('div');
    auraCard.style.cssText = 'background:#27272a; border:1px solid #3f3f46; border-radius:12px; padding:14px; display:flex; align-items:center; justify-content:space-between; gap:12px;';
    const auraBtnHtml = (isTeacher || hasAura)
      ? `<button class="btn-secondary" style="padding:8px 14px; font-size:13px; white-space:nowrap; opacity:0.65; cursor:not-allowed;" disabled>교환 완료</button>`
      : `<button data-action="aura" class="${gemCount >= 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:8px 14px; font-size:13px; white-space:nowrap;" ${gemCount < 1 ? 'disabled' : ''}>💎 1개 교환</button>`;
    auraCard.innerHTML = `
      <div>
        <div style="font-size:15px; font-weight:800; color:#f4f4f5;">❄️ 프리즘 크리스탈 전설 오라</div>
        <div style="font-size:12.5px; color:#a1a1aa; margin-top:4px;">영구 해금 · 장비창(E)에서 착용/해제</div>
      </div>
      ${auraBtnHtml}
    `;
    listEl.appendChild(auraCard);

    const btnWand = wandCard.querySelector('[data-action="wand"]');
    if (btnWand) btnWand.onclick = () => this.performMagicGemExchange('wand');
    const btnAura = auraCard.querySelector('[data-action="aura"]');
    if (btnAura) btnAura.onclick = () => this.performMagicGemExchange('aura');
  }

  async toggleLegendaryAura(part = 'body', style = undefined) {
    if (!this.playerData) return;
    const targetPart = part === 'ground' ? 'ground' : 'body';
    if (this.playerData.isTeacher) {
      const hasExplicitStyle = (style === 'teacher' || style === 'prism');
      if (targetPart === 'ground') {
        if (hasExplicitStyle) {
          this.playerData.teacherGroundAuraStyle = style;
          this.playerData.teacherGroundAuraEnabled = true;
          this.showToast(`⭕ ${style === 'prism' ? '프리즘 바닥 링' : '아메시스트 마법진'}을 장착했습니다.`);
        } else if (style === null) {
          this.playerData.teacherGroundAuraEnabled = false;
          this.showToast('발밑 오라를 해제했습니다.');
        } else {
          const next = !(this.playerData.teacherGroundAuraEnabled !== false);
          this.playerData.teacherGroundAuraEnabled = next;
          this.showToast(next ? '⭕ 발밑 오라를 장착했습니다.' : '발밑 오라를 해제했습니다.');
        }
      } else {
        if (hasExplicitStyle) {
          this.playerData.teacherAuraStyle = style;
          this.playerData.teacherAuraEnabled = true;
          this.showToast(`✨ ${style === 'prism' ? '프리즘 크리스탈' : '아메시스트 다이아'}을 장착했습니다.`);
        } else if (style === null) {
          this.playerData.teacherAuraEnabled = false;
          this.showToast('캐릭터 오라를 해제했습니다.');
        } else {
          const next = !(this.playerData.teacherAuraEnabled !== false);
          this.playerData.teacherAuraEnabled = next;
          this.showToast(next ? '✨ 캐릭터 오라를 장착했습니다.' : '캐릭터 오라를 해제했습니다.');
        }
      }
      const bodyOn = this.playerData.teacherAuraEnabled !== false;
      const groundOn = this.playerData.teacherGroundAuraEnabled !== false;
      const bodyStyle = (this.playerData.teacherAuraStyle === 'prism') ? 'prism' : 'teacher';
      const groundStyle = (this.playerData.teacherGroundAuraStyle === 'prism') ? 'prism' : 'teacher';
      if (this.engine && this.engine.player) {
        this.engine.player.magicGemAura = bodyOn;
        this.engine.player.magicGemGroundAura = groundOn;
        this.engine.player.teacherAuraStyle = bodyStyle;
        this.engine.player.teacherGroundAuraStyle = groundStyle;
      }
      const sock = this.networkManager && this.networkManager.socket;
      if (sock && sock.connected) {
        sock.emit('player_teacher_aura_toggle', { body: bodyOn, ground: groundOn, bodyStyle, groundStyle });
      }
      if (this.modalEquipment && !this.modalEquipment.classList.contains('hidden')) {
        this.openEquipmentModal();
      }
      const exModal = document.getElementById('modal-magic-gem-exchange');
      if (exModal && !exModal.classList.contains('hidden')) {
        this.renderMagicGemExchangeModal();
      }
      return;
    }
    if (!this.playerData.hasMagicGemAura) return;
    await this.performMagicGemExchange('toggle', { part: targetPart });
    if (this.modalEquipment && !this.modalEquipment.classList.contains('hidden')) {
      this.openEquipmentModal();
    }
  }

  getWeaponEnhanceLevel(itemId) {
    if (itemId !== 'equip_immortal_blade' && itemId !== 'equip_omr_wand') return 0;
    const map = this.playerData && this.playerData.weaponEnhancements;
    if (!map || typeof map !== 'object') return 0;
    return Math.max(0, Math.min(9, Math.floor(Number(map[itemId]) || 0)));
  }

  openWeaponForgeModal() {
    const modal = document.getElementById('modal-weapon-forge');
    if (!modal) return;
    const closeModal = () => {
      if (this._forgeRitualRaf) {
        cancelAnimationFrame(this._forgeRitualRaf);
        this._forgeRitualRaf = null;
      }
      this._forgeRitualRunning = false;
      modal.classList.add('hidden');
      modal.style.display = 'none';
    };
    const btnX = document.getElementById('btn-close-weapon-forge-x');
    const btnClose = document.getElementById('btn-close-weapon-forge');
    if (btnX) btnX.onclick = closeModal;
    if (btnClose) btnClose.onclick = closeModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
    this.renderWeaponForgeModal();
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
  }

  renderWeaponForgeModal(resultBanner = null, keepStage = false) {
    const balEl = document.getElementById('weapon-forge-marble-balance');
    const listEl = document.getElementById('weapon-forge-weapon-list');
    const stageEl = document.getElementById('weapon-forge-stage');
    if (!listEl || !stageEl) return;

    const pd = this.playerData || {};
    const inv = Array.isArray(pd.inventory) ? pd.inventory : [];
    const marbleSlot = inv.find(i => i && i.item === 'item_centennial_marble');
    const marbleCount = marbleSlot ? (Number(marbleSlot.count) || 0) : 0;
    const isTeacher = !!pd.isTeacher;
    if (balEl) balEl.innerText = isTeacher ? '무제한 (교사)' : `${marbleCount}개`;

    const rates = [100, 90, 80, 70, 60, 50, 35, 20, 10];
    const weapons = [
      { id: 'equip_immortal_blade', name: '불멸의 열정 대검', icon: '⚔️', baseAtk: 60 },
      { id: 'equip_omr_wand', name: '컴싸 마법봉', icon: '🖊️', baseAtk: 60 }
    ];

    listEl.innerHTML = '';
    if (resultBanner) {
      const banner = document.createElement('div');
      banner.style.cssText = `grid-column: 1 / -1; padding:8px 12px; border-radius:10px; font-size:13px; font-weight:800; border:1.5px solid ${resultBanner.color}; background:${resultBanner.bg}; color:#f8fafc;`;
      banner.innerText = resultBanner.text;
      listEl.appendChild(banner);
    }

    weapons.forEach(w => {
      const owned = isTeacher ||
        (pd.equipment && pd.equipment.weapon && pd.equipment.weapon.item === w.id) ||
        inv.some(i => i && i.item === w.id && (Number(i.count) || 0) > 0);
      const curLv = this.getWeaponEnhanceLevel(w.id);
      const isMax = curLv >= 9;
      const needMarble = curLv + 1;
      const rate = rates[curLv] || 0;
      const canTry = owned && !isMax && (isTeacher || marbleCount >= needMarble);

      const card = document.createElement('div');
      card.style.cssText = 'background:#27272a; border:1px solid #3f3f46; border-radius:12px; padding:10px 12px; display:flex; align-items:center; justify-content:space-between; gap:8px;';
      const lvBadge = curLv > 0 ? `<span style="color:#fbbf24;">+${curLv}</span> ` : '';
      const subText = !owned
        ? '<span style="color:#a1a1aa;">미보유 무기</span>'
        : isMax
          ? `<span style="color:#4ade80;">최고 강화 달성! (ATK ${w.baseAtk + 9})</span>`
          : `+${curLv} → <b style="color:#fef08a;">+${curLv + 1}</b> · ATK ${w.baseAtk + curLv} → <b style="color:#4ade80;">${w.baseAtk + curLv + 1}</b> · 🏛️ ${needMarble}개`;

      card.innerHTML = `
        <div>
          <div style="font-size:15px; font-weight:800; color:#f4f4f5;">${w.icon} ${lvBadge}${w.name}</div>
          <div style="font-size:12.5px; color:#d4d4d8; margin-top:4px;">${subText}</div>
        </div>
        <button data-weapon="${w.id}" class="${canTry ? 'btn-primary' : 'btn-secondary'}" style="padding:8px 14px; font-size:13px; white-space:nowrap;" ${canTry ? '' : 'disabled'}>
          ${isMax ? 'MAX' : (owned ? '🔥 강화 도전' : '미보유')}
        </button>
      `;
      const btn = card.querySelector('button[data-weapon]');
      if (btn && canTry) {
        btn.onclick = () => {
          if (this._forgeRitualRunning) return;
          this.startWeaponForgeQuiz(w.id);
        };
      }
      listEl.appendChild(card);
    });

    if (!this._activeForgeQuiz && !keepStage) {
      stageEl.style.display = 'none';
      stageEl.innerHTML = '';
    }
  }

  startWeaponForgeQuiz(weaponId) {
    const stageEl = document.getElementById('weapon-forge-stage');
    if (!stageEl || !window.IrregularVerbQuiz) return;

    const rates = [100, 90, 80, 70, 60, 50, 35, 20, 10];
    const curLv = this.getWeaponEnhanceLevel(weaponId);
    const rate = rates[curLv] || 0;
    const needMarble = curLv + 1;

    if (!this._activeForgeQuiz || this._activeForgeQuiz.weaponId !== weaponId) {
      const q = window.IrregularVerbQuiz.pickQuestion({ mobId: 'mem_boss_guardian', mode: 'subjective' });
      this._activeForgeQuiz = { weaponId, q };
    }
    const { q } = this._activeForgeQuiz;

    stageEl.style.display = 'flex';
    stageEl.innerHTML = `
      <div>${window.IrregularVerbQuiz.renderQuestionCardHTML(q)}</div>
      <div data-forge-options="1"></div>
      <div data-forge-action="1"></div>
    `;

    const optsEl = stageEl.querySelector('[data-forge-options="1"]');
    const actEl = stageEl.querySelector('[data-forge-action="1"]');
    window.IrregularVerbQuiz.renderSubjectiveUI({
      ctx: this,
      q,
      optionsEl: optsEl,
      onResolve: ({ isCorrect }) => {
        if (!isCorrect) {
          if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') {
            window.AudioManager.playWrong();
          }
          this._activeForgeQuiz = null;
          this.submitWeaponForgeAttempt(weaponId, false);
          return;
        }
        if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
          window.AudioManager.playCorrect();
        }
        if (actEl) {
          actEl.innerHTML = '';
          const goBtn = document.createElement('button');
          goBtn.className = 'btn-primary';
          goBtn.style.cssText = 'width:100%; font-size:14px; font-weight:800; padding:11px 14px;';
          goBtn.innerText = `🔥 정답! 즉시 강화 시도하기 (+${curLv} → +${curLv + 1})`;
          goBtn.onclick = () => {
            goBtn.disabled = true;
            this._activeForgeQuiz = null;
            this.submitWeaponForgeAttempt(weaponId, true);
          };
          actEl.appendChild(goBtn);
        }
      }
    });
  }

  playWeaponForgeRitualAnimation(weaponId, resultPromise, explicitFromLv = null) {
    const stageEl = document.getElementById('weapon-forge-stage');
    if (!stageEl) return Promise.resolve();
    const startLv = (typeof explicitFromLv === 'number') ? explicitFromLv : this.getWeaponEnhanceLevel(weaponId);

    if (this._forgeRitualRaf) {
      cancelAnimationFrame(this._forgeRitualRaf);
      this._forgeRitualRaf = null;
    }
    this._forgeRitualRunning = true;

    stageEl.style.display = 'flex';
    stageEl.innerHTML = '';
    const W = 540;
    const H = 260;
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.cssText = 'width:auto; max-width:100%; max-height:215px; height:auto; display:block; margin:0 auto; border-radius:10px; border:1px solid #3f3f46; background:#090d16;';
    stageEl.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextLv = Math.min(9, startLv + 1);
    const isMythicTier = nextLv >= 6; // +1~+5강: 일반 룬 응축 시네마틱 / +6~+9강: 신화 망치 단조 시네마틱

    // 단계별 전용 사운드 (1~5강 일반 vs 6~9강 신화 대장간)
    if (window.AudioManager && typeof window.AudioManager.playForgeBuildup === 'function') {
      window.AudioManager.playForgeBuildup(isMythicTier ? 'mythic' : 'normal');
    }

    let resolved = null;
    resultPromise.then(r => { resolved = r; }).catch(() => { resolved = { outcome: 'error', message: '⚠️ 통신 오류' }; });

    const BUILDUP_MS = isMythicTier ? 4100 : 2800;
    const REVEAL_MS = isMythicTier ? 1650 : 1200;
    const STRIKE_TIMES = isMythicTier ? [950, 1800, 2550] : [950, 1600, 2200];
    const CRIT_START_MS = isMythicTier ? 2650 : 2200;
    const BREATH_START_MS = isMythicTier ? 3920 : 2740;
    const startAt = performance.now();
    let prevNow = startAt;
    let revealStart = null;
    let soundPlayed = false;
    let lastStrikeIdx = -1;
    let climaxSpawned = false;
    let hitStopUntil = 0;

    // 실시간 물리 파티클 풀 (바닥 바운스 불티, 연기 구름, 파편, 3D 충격파)
    const sparks = [];
    const smokes = [];
    const shards = [];
    const shockwaves = [];

    const spawnSparks = (x, y, count, palette, speedMul = 1, upwardBias = -3.8) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.random() * Math.PI * 2);
        const spd = (2.2 + Math.random() * 6.8) * speedMul;
        sparks.push({
          x, y, px: x, py: y,
          vx: Math.cos(ang) * spd * 1.25,
          vy: Math.sin(ang) * spd * 0.75 + upwardBias * (0.4 + Math.random() * 0.8),
          life: 0,
          maxLife: 0.45 + Math.random() * 0.55,
          size: 1.4 + Math.random() * 2.2,
          color: palette[i % palette.length],
          star: Math.random() < 0.25
        });
      }
    };

    const spawnSmoke = (x, y, count, dark = true) => {
      for (let i = 0; i < count; i++) {
        smokes.push({
          x: x + (Math.random() - 0.5) * 38,
          y: y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -(0.7 + Math.random() * 1.5),
          r: 8 + Math.random() * 12,
          grow: 18 + Math.random() * 20,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
          dark
        });
      }
    };

    const spawnShards = (x, y, count) => {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI + Math.random() * Math.PI;
        const spd = 2.6 + Math.random() * 6.4;
        shards.push({
          x, y,
          vx: Math.cos(ang) * spd * 1.35,
          vy: Math.sin(ang) * spd - 1.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.35,
          size: 3 + Math.random() * 5,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.55,
          col: i % 3 === 0 ? '#f87171' : (i % 3 === 1 ? '#e2e8f0' : '#94a3b8')
        });
      }
    };

    const drawDiamond = (x, y, rx, ry, fill, stroke) => {
      ctx.beginPath();
      ctx.moveTo(x, y - ry);
      ctx.lineTo(x + rx, y);
      ctx.lineTo(x, y + ry);
      ctx.lineTo(x - rx, y);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
    };

    const drawFourPointStar = (x, y, r, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const embers = Array.from({ length: 28 }, (_, i) => ({
      x: 24 + ((i * 89) % (W - 48)),
      speed: 14 + (i % 6) * 5,
      phase: (i * 0.37) % 1,
      size: 1.0 + (i % 3) * 0.75,
      sway: 6 + (i % 4) * 3.5
    }));

    // 성광 대장간 망치 모델링 (예비 동작 → 강타 슬램 + 가산 광궤적)
    const drawAstralHammer = (pivotX, pivotY, angle, alpha, swingBlur) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // 내려칠 때 가산 광궤적(Motion Smear Arc)
      if (swingBlur > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(253, 224, 71, ${swingBlur * 0.75})`;
        ctx.lineWidth = 22 * swingBlur;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 64, angle - 0.95, angle - 0.05);
        ctx.stroke();
        ctx.strokeStyle = `rgba(103, 232, 249, ${swingBlur * 0.6})`;
        ctx.lineWidth = 9 * swingBlur;
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 64, angle - 0.75, angle);
        ctx.stroke();
        ctx.restore();
      }

      ctx.translate(pivotX, pivotY);
      ctx.rotate(angle);

      // 자루 (티타늄 다크 스틸 + 금빛 링)
      const hG = ctx.createLinearGradient(-4, 0, 4, 0);
      hG.addColorStop(0, '#334155');
      hG.addColorStop(0.5, '#94a3b8');
      hG.addColorStop(1, '#1e293b');
      ctx.fillStyle = hG;
      ctx.beginPath(); ctx.roundRect(-3.5, -62, 7, 66, 3); ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-4.5, -18, 9, 3.5);
      ctx.fillRect(-4.5, -48, 9, 3.5);

      // 신화 망치 헤드 (이중 베벨 + 황금 테두리 + 각인 룬)
      const headG = ctx.createLinearGradient(-24, -78, 24, -54);
      headG.addColorStop(0, '#fef08a');
      headG.addColorStop(0.3, '#f59e0b');
      headG.addColorStop(0.7, '#475569');
      headG.addColorStop(1, '#1e293b');
      ctx.fillStyle = headG;
      ctx.beginPath();
      ctx.moveTo(-22, -77);
      ctx.lineTo(18, -77);
      ctx.lineTo(24, -66);
      ctx.lineTo(18, -55);
      ctx.lineTo(-22, -55);
      ctx.lineTo(-26, -66);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // 타격면 백열 하이라이트 + 중앙 시안 룬
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-25, -72, 3, 12);
      drawFourPointStar(-2, -66, 5.5, '#67e8f9');
      ctx.restore();
    };

    // 고디테일 무기 모델링 (가열 열기 heat 0..1, 성공 광택 웨이브, 실패 냉각 회색화)
    const drawTargetWeaponHD = (cx, cy, rot, heat, isOk, isFail, sheenProg = -1) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      if (weaponId === 'equip_omr_wand') {
        if (heat > 0.05 || isOk) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = isOk ? 'rgba(253,224,71,0.75)' : `rgba(103,232,249,${0.25 + heat * 0.65})`;
          ctx.lineWidth = 4 + heat * 3;
          ctx.beginPath();
          ctx.moveTo(0, -52); ctx.lineTo(14, -30); ctx.lineTo(0, -11); ctx.lineTo(-14, -30); ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = isFail ? '#1e293b' : '#090d16';
        ctx.beginPath(); ctx.roundRect(-6.5, -10, 13, 46, 3.5); ctx.fill();
        const barrelG = ctx.createLinearGradient(-6.5, 0, 6.5, 0);
        barrelG.addColorStop(0, isFail ? '#475569' : '#cbd5e1');
        barrelG.addColorStop(0.35, isFail ? '#94a3b8' : '#ffffff');
        barrelG.addColorStop(0.75, isFail ? '#64748b' : '#e2e8f0');
        barrelG.addColorStop(1, '#334155');
        ctx.fillStyle = barrelG;
        ctx.fillRect(-6.5, -2, 13, 25);
        ctx.fillStyle = isFail ? '#7f1d1d' : '#dc2626';
        ctx.fillRect(-6.5, -8, 13, 5);
        ctx.fillStyle = isFail ? '#78716c' : '#fbbf24';
        ctx.fillRect(-7, -3, 14, 1.8);
        ctx.fillRect(-7, 23, 14, 2);

        const guardG = ctx.createLinearGradient(-18, -16, 18, -10);
        guardG.addColorStop(0, isFail ? '#57534e' : '#b45309');
        guardG.addColorStop(0.5, isFail ? '#a8a29e' : '#fef08a');
        guardG.addColorStop(1, isFail ? '#44403c' : '#b45309');
        ctx.fillStyle = guardG;
        ctx.beginPath();
        ctx.moveTo(-18, -15);
        ctx.quadraticCurveTo(-8, -9, 0, -11);
        ctx.quadraticCurveTo(8, -9, 18, -15);
        ctx.lineTo(14, -18);
        ctx.quadraticCurveTo(0, -14, -14, -18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isFail ? '#78716c' : '#fde047';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, -50); ctx.lineTo(12, -30); ctx.lineTo(0, -13); ctx.closePath();
        ctx.fillStyle = isFail ? '#475569' : (heat > 0.7 ? '#fef08a' : '#38bdf8');
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -50); ctx.lineTo(-12, -30); ctx.lineTo(0, -13); ctx.closePath();
        ctx.fillStyle = isFail ? '#64748b' : (heat > 0.7 ? '#ffffff' : '#bae6fd');
        ctx.fill();
        ctx.strokeStyle = isFail ? '#94a3b8' : '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -50); ctx.lineTo(12, -30); ctx.lineTo(0, -13); ctx.lineTo(-12, -30); ctx.closePath();
        ctx.stroke();
        if (!isFail) drawFourPointStar(0, -30, 5.5 + heat * 4, isOk ? '#fef08a' : '#ffffff');
      } else {
        if (heat > 0.05 || isOk) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = isOk ? 'rgba(253,224,71,0.8)' : (heat > 0.65 ? `rgba(254,240,138,${0.35 + heat * 0.55})` : `rgba(251,146,60,${0.25 + heat * 0.5})`);
          ctx.lineWidth = 4.5 + heat * 4;
          ctx.beginPath();
          ctx.moveTo(0, -58); ctx.lineTo(11, -36); ctx.lineTo(9.5, 11); ctx.lineTo(-9.5, 11); ctx.lineTo(-11, -36);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }

        const leftG = ctx.createLinearGradient(-9, -56, 0, 12);
        leftG.addColorStop(0, isFail ? '#94a3b8' : '#ffffff');
        leftG.addColorStop(0.42, isFail ? '#64748b' : (heat > 0.65 ? '#fef08a' : '#fda4af'));
        leftG.addColorStop(1, isFail ? '#334155' : (heat > 0.65 ? '#f97316' : '#e11d48'));
        ctx.beginPath();
        ctx.moveTo(0, -56); ctx.lineTo(-9.5, -36); ctx.lineTo(-8, 12); ctx.lineTo(0, 12);
        ctx.closePath();
        ctx.fillStyle = leftG;
        ctx.fill();

        const rightG = ctx.createLinearGradient(0, -56, 9, 12);
        rightG.addColorStop(0, isFail ? '#64748b' : '#fde047');
        rightG.addColorStop(0.45, isFail ? '#475569' : (heat > 0.65 ? '#fb923c' : '#e11d48'));
        rightG.addColorStop(1, isFail ? '#1e293b' : '#881337');
        ctx.beginPath();
        ctx.moveTo(0, -56); ctx.lineTo(9.5, -36); ctx.lineTo(8, 12); ctx.lineTo(0, 12);
        ctx.closePath();
        ctx.fillStyle = rightG;
        ctx.fill();

        ctx.strokeStyle = isFail ? '#94a3b8' : '#fef9c3';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -56); ctx.lineTo(9.5, -36); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.lineTo(-9.5, -36);
        ctx.closePath();
        ctx.stroke();

        // 성공 시 검날을 대각선으로 훑고 지나가는 백금 광택 웨이브
        if (isOk && sheenProg >= 0 && sheenProg <= 1) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(0, -56); ctx.lineTo(9.5, -36); ctx.lineTo(8, 12); ctx.lineTo(-8, 12); ctx.lineTo(-9.5, -36);
          ctx.closePath();
          ctx.clip();
          const sy = 20 - sheenProg * 86;
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.beginPath();
          ctx.moveTo(-14, sy + 8); ctx.lineTo(14, sy - 6); ctx.lineTo(14, sy + 3); ctx.lineTo(-14, sy + 17);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        const fullerG = ctx.createLinearGradient(0, -44, 0, 8);
        fullerG.addColorStop(0, isFail ? '#cbd5e1' : '#ffffff');
        fullerG.addColorStop(1, isFail ? 'rgba(148,163,184,0.2)' : 'rgba(253, 224, 71, 0.5)');
        ctx.fillStyle = fullerG;
        ctx.fillRect(-1.6, -44, 3.2, 51);

        const guardG = ctx.createLinearGradient(-23, 9, 23, 17);
        guardG.addColorStop(0, isFail ? '#475569' : '#b45309');
        guardG.addColorStop(0.35, isFail ? '#94a3b8' : '#fef08a');
        guardG.addColorStop(0.65, isFail ? '#64748b' : '#f59e0b');
        guardG.addColorStop(1, isFail ? '#334155' : '#92400e');
        ctx.fillStyle = guardG;
        ctx.beginPath();
        ctx.moveTo(-23, 8);
        ctx.quadraticCurveTo(-10, 13, 0, 11);
        ctx.quadraticCurveTo(10, 13, 23, 8);
        ctx.lineTo(19, 17);
        ctx.quadraticCurveTo(0, 19.5, -19, 17);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isFail ? '#64748b' : '#fde047';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        drawDiamond(0, 14, 5.2, 5.2, isFail ? '#7f1d1d' : '#f43f5e', isFail ? '#94a3b8' : '#fef08a');
        if (!isFail) drawDiamond(-1, 13, 2, 2, 'rgba(255,255,255,0.9)', null);

        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(-4, 17, 8, 15);
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1;
        for (let g = 19; g <= 29; g += 4) {
          ctx.beginPath(); ctx.moveTo(-4, g); ctx.lineTo(4, g + 2); ctx.stroke();
        }
        drawDiamond(0, 35, 6, 5, isFail ? '#64748b' : '#fbbf24', isFail ? '#94a3b8' : '#fef08a');
      }
      ctx.restore();
    };

    return new Promise((done) => {
      const frame = (now) => {
        const dtSec = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
        prevNow = now;
        const elapsed = now - startAt;
        const cx = W / 2, cy = 150;
        const floorY = cy + 42;

        const inBuildup = elapsed < BUILDUP_MS || !resolved;
        const bProg = Math.min(1, elapsed / BUILDUP_MS);
        const inCritical = inBuildup && elapsed >= CRIT_START_MS;
        const critProg = inCritical ? Math.min(1, (elapsed - CRIT_START_MS) / (BUILDUP_MS - CRIT_START_MS)) : 0;
        const inBreathHold = inBuildup && elapsed >= BREATH_START_MS;

        // 3연속 타격/펄스 트리거 (1~5강: 룬 응축 펄스 / 6~9강: 신화 망치 단조 + 히트스톱)
        let strikePulse = 0;
        let strikeShake = 0;
        let heatLevel = 0;
        STRIKE_TIMES.forEach((st, idx) => {
          if (elapsed >= st) {
            heatLevel = isMythicTier ? ((idx + 1) / 3) : ((idx + 1) / 4);
            if (idx > lastStrikeIdx && inBuildup) {
              lastStrikeIdx = idx;
              if (isMythicTier) {
                hitStopUntil = now + 45; // +6~+9강 전용 45ms 액션 히트스톱!
                const sparkPalette = idx === 0
                  ? ['#fef08a', '#fb923c', '#ffffff']
                  : (idx === 1 ? ['#fef08a', '#38bdf8', '#fb923c', '#ffffff'] : ['#ffffff', '#67e8f9', '#fde047', '#e879f9']);
                spawnSparks(cx, cy - 22, 28 + idx * 9, sparkPalette, 1.05 + idx * 0.24, -4.4);
                spawnSmoke(cx, cy + 4, 4, false);
                shockwaves.push({ x: cx, y: cy - 16, r: 14, maxR: 136 + idx * 26, life: 0, maxLife: 0.48, col: idx === 2 ? '#fef08a' : '#67e8f9', flat: true });
              } else {
                // +1~+5강 일반 단조: 시안·바이올렛 룬 불꽃
                spawnSparks(cx, cy - 26, 12 + idx * 4, ['#67e8f9', '#e9d5ff', '#ffffff'], 0.78 + idx * 0.12, -2.6);
                shockwaves.push({ x: cx, y: cy - 20, r: 12, maxR: 105 + idx * 18, life: 0, maxLife: 0.38, col: '#67e8f9', flat: true });
              }
            }
          }
          const dt = elapsed - st;
          const pulseWin = isMythicTier ? 340 : 280;
          if (dt >= 0 && dt < pulseWin) {
            const k = 1 - dt / pulseWin;
            strikePulse = Math.max(strikePulse, k * (isMythicTier ? (0.68 + idx * 0.2) : (0.5 + idx * 0.16)));
            strikeShake = Math.max(strikeShake, k * (isMythicTier ? (3.5 + idx * 1.9) : (2.0 + idx * 1.1)));
          }
        });
        if (inCritical) heatLevel = isMythicTier ? Math.min(1, 0.85 + critProg * 0.15) : (0.6 + critProg * 0.25);

        if (!inBuildup && revealStart === null) {
          revealStart = now;
          if (!soundPlayed) {
            soundPlayed = true;
            if (resolved.outcome === 'enhanced') {
              if (window.AudioManager && typeof window.AudioManager.playForgeSuccess === 'function') window.AudioManager.playForgeSuccess();
              else if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') window.AudioManager.playFanfare();
            } else {
              if (window.AudioManager && typeof window.AudioManager.playForgeFail === 'function') window.AudioManager.playForgeFail();
              else if (window.AudioManager && typeof window.AudioManager.playWrong === 'function') window.AudioManager.playWrong();
            }
          }
        }
        const rProg = revealStart !== null ? Math.min(1, (now - revealStart) / REVEAL_MS) : 0;
        const isOk = !inBuildup && resolved && resolved.outcome === 'enhanced';
        const isFail = !inBuildup && !isOk;

        if (!inBuildup && !climaxSpawned) {
          climaxSpawned = true;
          if (isOk) {
            spawnSparks(cx, cy - 34, 62, ['#ffffff', '#fef08a', '#67e8f9', '#4ade80', '#f472b6'], 1.45, -5.2);
            shockwaves.push({ x: cx, y: cy - 28, r: 16, maxR: 220, life: 0, maxLife: 0.72, col: '#ffffff', flat: true });
            shockwaves.push({ x: cx, y: cy - 28, r: 10, maxR: 195, life: -0.09, maxLife: 0.78, col: '#fde047', flat: true });
            shockwaves.push({ x: cx, y: cy - 28, r: 8, maxR: 170, life: -0.18, maxLife: 0.84, col: '#38bdf8', flat: true });
          } else {
            spawnShards(cx, cy - 18, 36);
            spawnSmoke(cx, cy + 4, 18, true);
            spawnSparks(cx, cy - 18, 22, ['#f87171', '#fb923c', '#94a3b8'], 1.1, -2.5);
            shockwaves.push({ x: cx, y: cy - 12, r: 16, maxR: 175, life: 0, maxLife: 0.62, col: '#ef4444', flat: true });
          }
        }

        // 물리 파티클 업데이트 (히트스톱 동안 일시정지 → 강렬한 타격감!)
        const inHitStop = now < hitStopUntil;
        const simStep = inHitStop ? 0.12 : 1.0;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.life += dtSec * simStep;
          if (p.life >= p.maxLife) { sparks.splice(i, 1); continue; }
          p.px = p.x; p.py = p.y;
          p.vx *= 0.982;
          p.vy += 12.5 * dtSec * simStep;
          p.x += p.vx * (dtSec * 60) * simStep;
          p.y += p.vy * (dtSec * 60) * simStep;
          if (p.y > floorY) {
            p.y = floorY;
            p.vy = -Math.abs(p.vy) * 0.45;
            p.vx *= 0.78;
          }
        }
        for (let i = smokes.length - 1; i >= 0; i--) {
          const s = smokes[i];
          s.life += dtSec;
          if (s.life >= s.maxLife) { smokes.splice(i, 1); continue; }
          s.x += s.vx * (dtSec * 60);
          s.y += s.vy * (dtSec * 60);
          s.vx *= 0.96;
        }
        for (let i = shards.length - 1; i >= 0; i--) {
          const sh = shards[i];
          sh.life += dtSec;
          if (sh.life >= sh.maxLife) { shards.splice(i, 1); continue; }
          sh.vy += 15.5 * dtSec;
          sh.x += sh.vx * (dtSec * 60);
          sh.y += sh.vy * (dtSec * 60);
          sh.rot += sh.vRot;
          if (sh.y > floorY) {
            sh.y = floorY;
            sh.vy = -Math.abs(sh.vy) * 0.36;
            sh.vx *= 0.65;
            sh.vRot *= 0.6;
          }
        }
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.life += dtSec;
          if (sw.life >= sw.maxLife) shockwaves.splice(i, 1);
        }

        // 동적 카메라 줌 (+6~+9강만 1.00 → 1.22x 강렬한 클로즈업, 1~5강은 안정적인 1.00 → 1.04x)
        let camZoom = 1.0;
        if (isMythicTier) {
          if (inBuildup) {
            camZoom = 1.0 + bProg * 0.14 + critProg * 0.08 + strikePulse * 0.025;
          } else {
            camZoom = 1.0 + Math.max(0, 1 - rProg * 3.5) * 0.16;
          }
        } else if (inBuildup) {
          camZoom = 1.0 + bProg * 0.04;
        }

        let shakeX = 0, shakeY = 0;
        if (inBuildup && !inBreathHold) {
          const tot = strikeShake + (inCritical ? critProg * 3.4 : 0);
          if (tot > 0) {
            shakeX = Math.sin(now * 0.24) * tot;
            shakeY = Math.cos(now * 0.31) * tot * 0.7;
          }
        } else if (isFail && rProg < 0.48) {
          const damp = 1 - rProg / 0.48;
          shakeX = Math.sin(now * 0.17) * 11 * damp;
          shakeY = Math.cos(now * 0.21) * 7 * damp;
        } else if (isOk && rProg < 0.22) {
          const damp = 1 - rProg / 0.22;
          shakeX = Math.sin(now * 0.22) * 5 * damp;
          shakeY = Math.cos(now * 0.26) * 3.5 * damp;
        }

        ctx.save();
        ctx.translate(cx + shakeX, (cy - 18) + shakeY);
        ctx.scale(camZoom, camZoom);
        ctx.translate(-cx, -(cy - 18));

        // 1. 신화 대장간 석조 챔버 배경 + 좌우 화로 림라이트
        const bg = ctx.createRadialGradient(cx, cy - 26, 12, cx, cy, 310);
        if (inBreathHold) {
          bg.addColorStop(0, '#0f172a');
          bg.addColorStop(0.5, '#030712');
          bg.addColorStop(1, '#000000');
        } else if (isOk) {
          bg.addColorStop(0, '#1e3a5f');
          bg.addColorStop(0.5, '#0f172a');
          bg.addColorStop(1, '#050811');
        } else if (isFail) {
          bg.addColorStop(0, '#3b0e18');
          bg.addColorStop(0.52, '#11111b');
          bg.addColorStop(1, '#04060b');
        } else {
          bg.addColorStop(0, inCritical ? '#311a4f' : '#1b263f');
          bg.addColorStop(0.56, '#0d1424');
          bg.addColorStop(1, '#050811');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(-40, -40, W + 80, H + 80);

        // 원경 대장간 석조 기둥 실루엣 & 양옆 화로 잔광 (+6~+9강 신화 단조 전용)
        if (isMythicTier && !inBreathHold) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.fillRect(42, 0, 26, H);
          ctx.fillRect(W - 68, 0, 26, H);
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.22)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy + 10, 210, Math.PI * 1.08, Math.PI * 1.92);
          ctx.stroke();

          // 양옆 화로 따뜻한 주황 잔광
          const fAlpha = isFail ? 0.06 : (0.14 + heatLevel * 0.14);
          [26, W - 26].forEach((fx) => {
            const fg = ctx.createRadialGradient(fx, cy + 30, 4, fx, cy + 30, 95);
            fg.addColorStop(0, `rgba(249, 115, 22, ${fAlpha})`);
            fg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = fg;
            ctx.beginPath(); ctx.arc(fx, cy + 30, 95, 0, Math.PI * 2); ctx.fill();
          });
        }

        // 부유 불씨
        if (!inBreathHold) {
          embers.forEach((em, idx) => {
            const t = ((elapsed * 0.001 * em.speed * 0.06) + em.phase) % 1;
            const ex = em.x + Math.sin(elapsed * 0.002 + idx) * em.sway;
            const ey = (H - 30) - t * (H - 40);
            const ea = Math.sin(t * Math.PI) * 0.72;
            ctx.fillStyle = isOk
              ? `rgba(253, 224, 71, ${ea})`
              : (isFail ? `rgba(248, 113, 113, ${ea * 0.6})` : (heatLevel > 0.5 ? `rgba(251, 146, 60, ${ea})` : `rgba(103, 232, 249, ${ea})`));
            ctx.beginPath(); ctx.arc(ex, ey, em.size, 0, Math.PI * 2); ctx.fill();
          });
        }

        // 2. 원근 투영 3D 신화 마법진
        const spin = elapsed * 0.004 * (1 + bProg * 3.0 + critProg * 2.2);
        const ringScale = inBreathHold ? 0.55 : (inBuildup
          ? (1.16 - bProg * 0.22 - critProg * 0.22 + strikePulse * 0.09)
          : (isOk ? 1.05 + rProg * 0.45 : 0.92));

        ctx.save();
        ctx.translate(cx, cy + 40);
        ctx.scale(1, 0.30);

        const circleCol = isFail ? '239, 68, 68' : (isOk ? '250, 204, 21' : (inCritical ? '245, 158, 11' : (heatLevel >= 0.6 ? '251, 146, 60' : '56, 189, 248')));
        const accentCol = isFail ? '148, 163, 184' : (isOk ? '74, 222, 128' : '192, 132, 252');

        const floorGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 142 * ringScale);
        floorGlow.addColorStop(0, `rgba(${circleCol}, ${inBreathHold ? 0.15 : (inBuildup ? 0.28 + bProg * 0.34 + strikePulse * 0.25 : 0.48 * (1 - rProg * 0.35))})`);
        floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = floorGlow;
        ctx.beginPath(); ctx.arc(0, 0, 142 * ringScale, 0, Math.PI * 2); ctx.fill();

        if (!inBreathHold) {
          ctx.strokeStyle = `rgba(${accentCol}, ${inBuildup ? 0.52 + bProg * 0.46 : 0.8 * (1 - rProg * 0.25)})`;
          ctx.lineWidth = 3.2 + strikePulse * 2;
          ctx.beginPath(); ctx.arc(0, 0, 126 * ringScale, 0, Math.PI * 2); ctx.stroke();

          ctx.save();
          ctx.rotate(-spin * 0.95);
          ctx.strokeStyle = `rgba(${circleCol}, ${inBuildup ? 0.58 + bProg * 0.42 : 0.88 * (1 - rProg * 0.2)})`;
          ctx.lineWidth = 2.6;
          ctx.setLineDash([12, 8]);
          ctx.beginPath(); ctx.arc(0, 0, 98 * ringScale, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.save();
          ctx.rotate(spin * 0.72);
          ctx.strokeStyle = `rgba(${circleCol}, ${inBuildup ? 0.32 + bProg * 0.5 : (isOk ? 0.78 * (1 - rProg * 0.35) : 0.28)})`;
          ctx.lineWidth = 2.2;
          for (let tri = 0; tri < 2; tri++) {
            ctx.beginPath();
            for (let v = 0; v < 3; v++) {
              const a = (tri * Math.PI / 3) + (v * Math.PI * 2 / 3);
              const vx = Math.cos(a) * 94 * ringScale;
              const vy = Math.sin(a) * 94 * ringScale;
              if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.stroke();
          }
          ctx.restore();

          for (let m = 0; m < 12; m++) {
            const ma = spin + (m * Math.PI / 6);
            const mx = Math.cos(ma) * 126 * ringScale;
            const my = Math.sin(ma) * 126 * ringScale;
            ctx.fillStyle = m % 2 === 0 ? `rgba(${circleCol}, 0.95)` : `rgba(${accentCol}, 0.9)`;
            ctx.beginPath(); ctx.arc(mx, my, 4.4 + strikePulse * 1.8, 0, Math.PI * 2); ctx.fill();
          }

          // 실패 시 마법진 위 붉은 균열 웹
          if (isFail) {
            ctx.strokeStyle = `rgba(248, 113, 113, ${Math.max(0.28, 1 - rProg * 0.55)})`;
            ctx.lineWidth = 3;
            for (let cr = 0; cr < 7; cr++) {
              const ca = cr * (Math.PI * 2 / 7) + 0.2;
              const crLen = (62 + (cr % 2) * 44) * Math.min(1, rProg * 3.5);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(ca + 0.16) * crLen * 0.45, Math.sin(ca + 0.16) * crLen * 0.45);
              ctx.lineTo(Math.cos(ca - 0.08) * crLen * 0.78, Math.sin(ca - 0.08) * crLen * 0.78);
              ctx.lineTo(Math.cos(ca) * crLen, Math.sin(ca) * crLen);
              ctx.stroke();
            }
          }
        }
        ctx.restore();

        // 3. 성공 시 가산 블렌딩 대성당 오로라 빛기둥 + 12줄 회전 성광
        if (isOk) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const beamAlpha = Math.sin(Math.min(1, rProg * 1.05) * Math.PI) * 0.9;
          const beamW = 80 + rProg * 68;
          const beamG = ctx.createLinearGradient(cx, cy + 36, cx, -20);
          beamG.addColorStop(0, `rgba(253, 224, 71, ${beamAlpha})`);
          beamG.addColorStop(0.42, `rgba(56, 189, 248, ${beamAlpha * 0.65})`);
          beamG.addColorStop(0.78, `rgba(192, 132, 252, ${beamAlpha * 0.35})`);
          beamG.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = beamG;
          ctx.fillRect(cx - beamW / 2, -20, beamW, cy + 56);

          ctx.translate(cx, cy - 36);
          ctx.rotate(rProg * 1.15);
          for (let ray = 0; ray < 12; ray++) {
            ctx.rotate(Math.PI / 6);
            const rayG = ctx.createLinearGradient(0, 0, 0, -140);
            rayG.addColorStop(0, `rgba(254, 240, 138, ${0.42 * (1 - rProg * 0.45)})`);
            rayG.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = rayG;
            ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(3.5, 0); ctx.lineTo(13, -140); ctx.lineTo(-13, -140); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        }

        // 4. 3단 조각 대리석 제단 + 정통 대장간 모루 (열기 반영)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 44, 68, 11.5, 0, 0, Math.PI * 2); ctx.fill();

        const plinthG = ctx.createLinearGradient(cx - 60, cy + 24, cx + 60, cy + 44);
        plinthG.addColorStop(0, '#f8fafc');
        plinthG.addColorStop(0.45, '#e2e8f0');
        plinthG.addColorStop(1, '#64748b');
        ctx.fillStyle = plinthG;
        ctx.beginPath();
        ctx.moveTo(cx - 54, cy + 24); ctx.lineTo(cx + 54, cy + 24);
        ctx.lineTo(cx + 62, cy + 40); ctx.lineTo(cx - 62, cy + 40);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = isFail ? '#64748b' : '#f59e0b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.fillRect(cx - 50, cy + 25.5, 100, 2.5);

        const anvilG = ctx.createLinearGradient(cx, cy - 2, cx, cy + 24);
        anvilG.addColorStop(0, heatLevel > 0.6 && !isFail ? '#cbd5e1' : '#94a3b8');
        anvilG.addColorStop(0.35, '#475569');
        anvilG.addColorStop(1, '#1e293b');
        ctx.fillStyle = anvilG;
        ctx.beginPath();
        ctx.moveTo(cx - 40, cy + 2);
        ctx.lineTo(cx + 36, cy + 1);
        ctx.lineTo(cx + 36, cy + 9);
        ctx.quadraticCurveTo(cx + 17, cy + 12, cx + 23, cy + 24);
        ctx.lineTo(cx - 23, cy + 24);
        ctx.quadraticCurveTo(cx - 17, cy + 13, cx - 25, cy + 10);
        ctx.quadraticCurveTo(cx - 32, cy + 6, cx - 40, cy + 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = isFail ? '#64748b' : (heatLevel > 0.6 ? '#fef08a' : '#cbd5e1');
        ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.fillRect(cx - 31, cy + 2.2, 63, 2);
        drawFourPointStar(cx, cy + 14, 4.5 + strikePulse * 3, isFail ? '#ef4444' : (isOk ? '#fde047' : (heatLevel > 0.6 ? '#fb923c' : '#38bdf8')));

        // 5. Phase 1~3 가산 플라즈마 소용돌이 + 고전압 번개
        if (inBuildup && !inBreathHold) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let r = 0; r < 3; r++) {
            ctx.strokeStyle = r === 0
              ? `rgba(103, 232, 249, ${0.32 + bProg * 0.45})`
              : (r === 1 ? `rgba(192, 132, 252, ${0.28 + bProg * 0.45})` : `rgba(251, 146, 60, ${0.2 + heatLevel * 0.5})`);
            ctx.lineWidth = 2.4 + critProg * 1.8;
            ctx.beginPath();
            for (let s = 0; s <= 14; s++) {
              const sp = s / 14;
              const ang = spin * 1.65 + (r * Math.PI * 2 / 3) - sp * 2.5;
              const dist = (1 - sp * 0.74) * (132 * (1 - critProg * 0.62));
              const rx = cx + Math.cos(ang) * dist;
              const ry = (cy - 34) + Math.sin(ang) * dist * 0.36 + (1 - sp) * 26;
              if (s === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
            }
            ctx.stroke();
          }

          // +1~+5강 일반 단조 전용: 수렴하는 6개 백년 대리석 룬 파편 나선
          if (!isMythicTier) {
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            for (let i = 0; i < 6; i++) {
              for (let tr = 3; tr >= 0; tr--) {
                const tProg = Math.max(0, bProg - tr * 0.032);
                const tSpin = spin * 1.6 - tr * 0.14;
                const ang = tSpin + (i * Math.PI / 3);
                const dist = (1 - tProg * 0.86) * 126;
                const mx = cx + Math.cos(ang) * dist;
                const my = cy - 30 + Math.sin(ang) * dist * 0.4;
                const alpha = tr === 0 ? 0.95 : (tr === 1 ? 0.45 : (tr === 2 ? 0.22 : 0.1));
                const sz = tr === 0 ? 6.8 : (tr === 1 ? 4.8 : (tr === 2 ? 3.2 : 2));
                drawDiamond(mx, my, sz, sz * 1.3, i % 2 === 0 ? `rgba(248,250,252,${alpha})` : `rgba(103,232,249,${alpha})`, tr === 0 ? '#ffffff' : null);
              }
            }
            ctx.restore();
          }

          if (bProg > 0.18) {
            ctx.strokeStyle = inCritical ? 'rgba(254, 240, 138, 0.95)' : `rgba(103, 232, 249, ${0.45 + bProg * 0.5})`;
            ctx.lineWidth = 1.6 + strikePulse * 1.8;
            for (let a = -1; a <= 1; a += 2) {
              ctx.beginPath();
              ctx.moveTo(cx + a * 16, cy + 2);
              for (let seg = 1; seg <= 4; seg++) {
                const sp = seg / 5;
                const jitter = Math.sin(elapsed * 0.09 + seg * 9 + a) * (11 + strikePulse * 9);
                ctx.lineTo(cx + a * (16 * (1 - sp)) + jitter, (cy + 2) - sp * 40);
              }
              ctx.lineTo(cx, cy - 34);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 6. 무기 뒤 마력 헤일로 + 고디테일 무기 본체 (+ 임계점 RGB 색수차 떨림)
        const glowR = inBreathHold ? 22 : (inBuildup ? (46 + bProg * 58 + strikePulse * 28) : (isOk ? 118 : 34));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(cx, cy - 34, 4, cx, cy - 34, glowR);
        g.addColorStop(0, inBreathHold ? 'rgba(255,255,255,0.95)' : (inBuildup ? (inCritical ? 'rgba(254,240,138,0.9)' : `rgba(56,189,248,${0.38 + bProg * 0.52})`) : (isOk ? 'rgba(250,204,21,0.85)' : 'rgba(239,68,68,0.42)')));
        g.addColorStop(0.5, inBuildup ? `rgba(168,85,247,${0.2 + bProg * 0.3})` : (isOk ? 'rgba(56,189,248,0.38)' : 'rgba(153,27,27,0.14)'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy - 34, glowR, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        const weaponHoverY = inBuildup
          ? Math.sin(elapsed * 0.009) * 3 - bProg * 4 + strikePulse * 5
          : (isOk ? -14 - Math.sin(Math.min(1, rProg * 1.35) * Math.PI) * 7 : 6);
        const weaponRot = inBuildup && !inBreathHold
          ? Math.sin(elapsed * (inCritical ? 0.095 : 0.04)) * (0.04 * bProg + critProg * 0.045)
          : (isFail && rProg < 0.45 ? Math.sin(elapsed * 0.08) * 0.14 * (1 - rProg / 0.45) : (isFail ? 0.06 : 0));

        // 임계점 / 실패 순간 RGB 색수차 고스트
        if ((inCritical && !inBreathHold) || (isFail && rProg < 0.28)) {
          const splitPx = inCritical ? (1.5 + critProg * 3.5) : (5 * (1 - rProg / 0.28));
          ctx.save();
          ctx.globalAlpha = 0.34;
          ctx.globalCompositeOperation = 'lighter';
          drawTargetWeaponHD(cx - splitPx, cy - 34 + weaponHoverY, weaponRot, heatLevel, isOk, isFail, -1);
          drawTargetWeaponHD(cx + splitPx, cy - 34 + weaponHoverY, weaponRot, heatLevel, isOk, isFail, -1);
          ctx.restore();
        }
        const sheenProg = isOk ? ((rProg - 0.12) / 0.55) : -1;
        drawTargetWeaponHD(cx, cy - 34 + weaponHoverY, weaponRot, heatLevel, isOk, isFail, sheenProg);

        // 7. +6~+9강 신화 전용: 성광 대장간 망치 3연속 내려치기 애니메이션
        if (isMythicTier && inBuildup && elapsed < 2720) {
          let hammerAng = 0.65;
          let hammerAlpha = 0;
          let swingBlur = 0;
          for (let i = 0; i < STRIKE_TIMES.length; i++) {
            const st = STRIKE_TIMES[i];
            const winStart = st - 440;
            const winEnd = st + 170;
            if (elapsed >= winStart && elapsed <= winEnd) {
              hammerAlpha = Math.min(1, (elapsed - winStart) / 110) * (elapsed > st + 75 ? Math.max(0, 1 - (elapsed - st - 75) / 95) : 1);
              if (elapsed < st - 85) {
                const wp = (elapsed - winStart) / 355;
                hammerAng = 0.25 + Math.sin(wp * Math.PI * 0.5) * 0.95;
              } else if (elapsed <= st) {
                const sp = (elapsed - (st - 85)) / 85;
                hammerAng = 1.20 - (sp * sp) * 2.02;
                swingBlur = sp;
              } else {
                const rp = (elapsed - st) / 170;
                hammerAng = -0.82 + Math.sin(rp * Math.PI * 0.5) * 0.36;
                swingBlur = Math.max(0, 1 - rp * 2.1);
              }
              break;
            }
          }
          if (hammerAlpha > 0.01) {
            drawAstralHammer(cx + 66, cy - 12, hammerAng, hammerAlpha, swingBlur);
          }
        }

        // 타격 순간 가로 360px 슬래시 플레어
        if (inBuildup && strikePulse > 0.1) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const flW = 140 + strikePulse * 220;
          const flG = ctx.createLinearGradient(cx - flW / 2, cy - 22, cx + flW / 2, cy - 22);
          flG.addColorStop(0, 'rgba(255,255,255,0)');
          flG.addColorStop(0.5, `rgba(255,255,255,${strikePulse * 0.95})`);
          flG.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = flG;
          ctx.fillRect(cx - flW / 2, cy - 25, flW, 6);
          drawFourPointStar(cx, cy - 22, 18 + strikePulse * 30, `rgba(254, 240, 138, ${strikePulse})`);
          ctx.restore();
        }

        // 8. Phase 3 임계점 진공 압축: 40줄 집중선 + 백금 특이점 + 0.08초 정적 점광
        if (inCritical) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (!inBreathHold) {
            for (let ln = 0; ln < 40; ln++) {
              const ang = (ln / 40) * Math.PI * 2 + (elapsed * 0.0025);
              const rOuter = 290;
              const rInner = 70 - critProg * 42 + (ln % 3) * 8;
              ctx.strokeStyle = ln % 2 === 0
                ? `rgba(255, 255, 255, ${0.18 + critProg * 0.58})`
                : `rgba(103, 232, 249, ${0.14 + critProg * 0.48})`;
              ctx.lineWidth = 1.1 + critProg * 1.6;
              ctx.beginPath();
              ctx.moveTo(cx + Math.cos(ang) * rOuter, (cy - 30) + Math.sin(ang) * rOuter * 0.65);
              ctx.lineTo(cx + Math.cos(ang) * rInner, (cy - 30) + Math.sin(ang) * rInner * 0.65);
              ctx.stroke();
            }
            const coreR = 7 + critProg * 18;
            const cG = ctx.createRadialGradient(cx, cy - 34, 1, cx, cy - 34, coreR * 2.4);
            cG.addColorStop(0, `rgba(255,255,255,${0.55 + critProg * 0.45})`);
            cG.addColorStop(0.5, `rgba(103,232,249,${0.3 + critProg * 0.45})`);
            cG.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = cG;
            ctx.beginPath(); ctx.arc(cx, cy - 34, coreR * 2.4, 0, Math.PI * 2); ctx.fill();
          } else {
            // 0.08초 숨 멈춤 — 어두운 화면 중앙의 날카로운 백금 점광!
            drawFourPointStar(cx, cy - 34, 24, '#ffffff');
          }
          ctx.restore();
        }

        // 9. 물리 파티클 렌더링 (충격파 링, 연기, 파편, 바운스 용융 불티)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        shockwaves.forEach((sw) => {
          if (sw.life < 0) return;
          const p = Math.min(1, sw.life / sw.maxLife);
          const rad = sw.r + (sw.maxR - sw.r) * (1 - Math.pow(1 - p, 2.2));
          ctx.strokeStyle = sw.col;
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.lineWidth = 3.5 * (1 - p);
          ctx.beginPath();
          ctx.ellipse(sw.x, sw.y, rad, sw.flat ? rad * 0.36 : rad, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.restore();

        // 연기 구름 (일반 블렌딩)
        smokes.forEach((s) => {
          const p = s.life / s.maxLife;
          const r = s.r + s.grow * p;
          const alpha = Math.sin(p * Math.PI) * (s.dark ? 0.36 : 0.22);
          ctx.fillStyle = s.dark ? `rgba(51, 65, 85, ${alpha})` : `rgba(226, 232, 240, ${alpha})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
        });

        // 실패 시 회전 파편
        shards.forEach((sh) => {
          const p = sh.life / sh.maxLife;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p);
          ctx.translate(sh.x, sh.y);
          ctx.rotate(sh.rot);
          ctx.fillStyle = sh.col;
          ctx.beginPath();
          ctx.moveTo(0, -sh.size); ctx.lineTo(sh.size * 0.7, 0); ctx.lineTo(-sh.size * 0.6, sh.size * 0.8);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        });

        // 용융 불티 (가산 모션블러 궤적)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        sparks.forEach((p) => {
          const t = p.life / p.maxLife;
          const alpha = Math.max(0, 1 - t * t);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          if (p.star && t < 0.7) {
            drawFourPointStar(p.x, p.y, p.size * 2.2, p.color);
          }
        });
        ctx.restore();

        // 실패 시 화면 모서리 균열 오버레이 + 냉각 수증기
        if (isFail) {
          ctx.save();
          ctx.strokeStyle = `rgba(248, 113, 113, ${Math.max(0.2, 0.85 - rProg * 0.55)})`;
          ctx.lineWidth = 2;
          // 좌상단 & 우하단 유리 균열
          [[0, 0, 56, 38], [W, H, W - 64, H - 44]].forEach(([x0, y0, x1, y1]) => {
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo((x0 + x1) * 0.5 + 8, (y0 + y1) * 0.5 - 6);
            ctx.lineTo(x1, y1);
            ctx.stroke();
          });
          ctx.restore();
        }

        // 성공 시 거대 화이트아웃 플래시 + 대각선 렌즈 플레어 + "+N" 황금 각성 스탬프
        if (!inBuildup) {
          if (rProg < 0.18) {
            ctx.fillStyle = isOk
              ? `rgba(255,255,255,${(1 - rProg / 0.18) * 0.86})`
              : `rgba(220,38,38,${(1 - rProg / 0.18) * 0.44})`;
            ctx.fillRect(-40, -40, W + 80, H + 80);
          }
          if (isOk && rProg < 0.65) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const flA = (1 - rProg / 0.65) * 0.85;
            const flG = ctx.createLinearGradient(cx - 210, cy - 34, cx + 210, cy - 34);
            flG.addColorStop(0, 'rgba(255,255,255,0)');
            flG.addColorStop(0.5, `rgba(255,255,255,${flA})`);
            flG.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = flG;
            ctx.fillRect(cx - 210, cy - 37, 420, 6);
            ctx.restore();
          }
        }

        ctx.restore(); // 카메라 줌/쉐이크 해제 (UI·레터박스는 화면 고정)

        // 10. 시네마틱 레터박스 & 외곽 비네트
        if (inBuildup) {
          const vigA = Math.min(0.75, Math.max(0, bProg - 0.25) * 0.48 + critProg * 0.42 + (inBreathHold ? 0.25 : 0));
          const vig = ctx.createRadialGradient(cx, cy - 18, 92 - critProg * 42, cx, cy - 18, 300);
          vig.addColorStop(0, 'rgba(0,0,0,0)');
          vig.addColorStop(1, `rgba(2, 6, 23, ${vigA})`);
          ctx.fillStyle = vig;
          ctx.fillRect(0, 0, W, H);
        }
        const barH = isMythicTier
          ? (inBuildup ? Math.round(bProg * 7 + critProg * 11) : Math.round(Math.max(0, 1 - rProg * 3.8) * 16))
          : 0;
        if (barH > 0) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, W, barH);
          ctx.fillRect(0, H - barH, W, barH);
        }

        // 11. +6~+9강 성공 시 우측 "+N" 황금 스탬프 슬램 임팩트
        if (isMythicTier && isOk && rProg > 0.06) {
          const sp = Math.min(1, (rProg - 0.06) / 0.22);
          const sc = 2.1 - (1 - Math.pow(1 - sp, 3)) * 1.1;
          ctx.save();
          ctx.translate(cx + 96, cy - 42);
          ctx.scale(sc, sc);
          ctx.shadowColor = 'rgba(250, 204, 21, 0.9)';
          ctx.shadowBlur = 16;
          ctx.fillStyle = '#fef08a';
          ctx.font = '900 32px "Pretendard", "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`+${resolved.newLv}`, 0, 10);
          ctx.restore();
        }

        // 12. 하단 그라데이션 게이지 바
        const bw = 340, bh = 12, bx = (W - bw) / 2, by = 228;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill();

        const barRatio = inBuildup ? (inCritical ? Math.min(0.99, bProg + Math.sin(elapsed * 0.12) * 0.015) : bProg) : 1;
        const fillW = Math.max(14, bw * barRatio);
        const barG = ctx.createLinearGradient(bx, by, bx + bw, by);
        if (inBuildup) {
          barG.addColorStop(0, '#0284c7');
          barG.addColorStop(0.55, '#8b5cf6');
          barG.addColorStop(1, '#f59e0b');
        } else if (isOk) {
          barG.addColorStop(0, '#16a34a');
          barG.addColorStop(0.6, '#4ade80');
          barG.addColorStop(1, '#fde047');
        } else {
          barG.addColorStop(0, '#991b1b');
          barG.addColorStop(1, '#ef4444');
        }
        ctx.fillStyle = barG;
        ctx.beginPath(); ctx.roundRect(bx, by, fillW, bh, 6); ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.fillRect(bx + 6, by + 2, Math.max(0, fillW - 12), 2.5);
        if (inBuildup) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(bx + fillW - 4, by + bh / 2, 4.5 + strikePulse * 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = isOk ? '#86efac' : (isFail ? '#f87171' : (inCritical ? '#fde047' : '#475569'));
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.stroke();

        if (inBuildup) {
          ctx.fillStyle = inCritical ? '#fde047' : '#e2e8f0';
          ctx.font = '800 12.5px "Pretendard", "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          const statusMsg = inBreathHold
            ? '✦ 운명의 순간...'
            : (inCritical
              ? (isMythicTier ? '⚡ 신화 마력 임계점 압축 중!' : '⚡ 마력 임계점 도달! 결과 판정 중...')
              : (isMythicTier ? '🔥 신화 대장간 가열 중...' : '🌌 대리석 마력 응축 중...'));
          ctx.fillText(statusMsg, cx, by - 9);
        }

        // 13. 상단 상태 타이틀
        ctx.save();
        ctx.textAlign = 'center';
        if (inBuildup) {
          ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = inCritical ? '#fde047' : '#fef08a';
          ctx.font = '900 18px "Pretendard", "Malgun Gothic", sans-serif';
          ctx.fillText(`🔥 +${startLv} → +${Math.min(9, startLv + 1)} 강화 중`, cx, 32);
        } else {
          ctx.shadowColor = isOk ? 'rgba(74, 222, 128, 0.85)' : 'rgba(239, 68, 68, 0.8)';
          ctx.shadowBlur = 14;
          ctx.fillStyle = isOk ? '#4ade80' : '#f87171';
          ctx.font = '900 21px "Pretendard", "Malgun Gothic", sans-serif';
          ctx.fillText(isOk ? `✨ 강화 성공! +${resolved.newLv}` : '💨 강화 실패...', cx, 33);
        }
        ctx.restore();

        if (revealStart !== null && rProg >= 1) {
          this._forgeRitualRaf = null;
          this._forgeRitualRunning = false;
          done(resolved);
          return;
        }
        this._forgeRitualRaf = requestAnimationFrame(frame);
      };
      this._forgeRitualRaf = requestAnimationFrame(frame);
    });
  }

  async submitWeaponForgeAttempt(weaponId, quizPassed) {
    const rates = [100, 90, 80, 70, 60, 50, 35, 20, 10];
    if (this.playerData && this.playerData.isTeacher) {
      const curLv = this.getWeaponEnhanceLevel(weaponId);
      const rate = rates[curLv] || 0;
      if (!quizPassed) {
        this.renderWeaponForgeModal({ text: '❌ [교사 테스트] 오답!', color: '#ef4444', bg: 'rgba(127,29,29,0.55)' });
        return;
      }
      const p = new Promise(resolve => {
        const ok = (Math.random() * 100) < rate;
        if (ok) {
          if (!this.playerData.weaponEnhancements) this.playerData.weaponEnhancements = { equip_immortal_blade: 0, equip_omr_wand: 0 };
          this.playerData.weaponEnhancements[weaponId] = curLv + 1;
          resolve({ outcome: 'enhanced', newLv: curLv + 1, message: `🔥 [교사 테스트] 강화 성공! +${curLv + 1} 달성!` });
        } else {
          resolve({ outcome: 'failed', newLv: curLv, message: `💨 [교사 테스트] 강화 실패...` });
        }
      });
      const res = await this.playWeaponForgeRitualAnimation(weaponId, p, curLv);
      if (res && res.outcome === 'enhanced') {
        this.recalcCombatStats();
        this.renderWeaponForgeModal({ text: res.message, color: '#4ade80', bg: 'rgba(20,83,45,0.55)' }, true);
      } else if (res) {
        this.renderWeaponForgeModal({ text: res.message, color: '#f59e0b', bg: 'rgba(120,53,15,0.55)' }, true);
      }
      return;
    }

    if (!this.canUseAuthoritativeServerApi()) {
      this.showToast('⚠️ 서버 연결 및 로그인 후 이용할 수 있습니다.');
      return;
    }
    if (!quizPassed) {
      try {
        const res = await fetch('/api/weapon/enhance', {
          method: 'POST',
          headers: this.getAuthoritativeApiHeaders(),
          body: JSON.stringify({ studentId: this.playerData.studentId, weaponId, quizPassed: false })
        });
        const data = await res.json();
        if (res.ok && data && data.success) {
          this.applyAuthoritativeServerState(data);
          this.renderWeaponForgeModal({ text: data.message, color: '#ef4444', bg: 'rgba(127,29,29,0.65)' });
        } else {
          this.showToast((data && data.error) ? data.error : '강화 요청에 실패했습니다.');
          this.renderWeaponForgeModal();
        }
      } catch (err) {
        console.error('[WeaponForge] failed:', err);
        this.showToast('⚠️ 서버 통신 중 오류가 발생했습니다.');
      }
      return;
    }

    const reqPromise = fetch('/api/weapon/enhance', {
      method: 'POST',
      headers: this.getAuthoritativeApiHeaders(),
      body: JSON.stringify({ studentId: this.playerData.studentId, weaponId, quizPassed: true })
    }).then(async res => {
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        return { outcome: 'error', error: (data && data.error) || '강화 요청에 실패했습니다.' };
      }
      return data;
    });

    const data = await this.playWeaponForgeRitualAnimation(weaponId, reqPromise);
    if (!data || data.outcome === 'error') {
      this.showToast((data && data.error) ? data.error : '강화 요청에 실패했습니다.');
      this.renderWeaponForgeModal();
      return;
    }
    this.applyAuthoritativeServerState(data);
    if (data.outcome === 'enhanced') {
      this.renderWeaponForgeModal({ text: data.message, color: '#4ade80', bg: 'rgba(20,83,45,0.65)' }, true);
    } else {
      this.renderWeaponForgeModal({ text: data.message, color: '#f59e0b', bg: 'rgba(120,53,15,0.65)' }, true);
    }
  }

  async performMagicGemExchange(action, extraBody = {}) {
    if (this.playerData && this.playerData.isTeacher) {
      if (action === 'wand') {
        const wandMeta = ALL_GAME_ITEMS['equip_omr_wand'];
        this.addItem('equip_omr_wand', wandMeta.name, 1, wandMeta.icon, wandMeta.meta);
        this.showToast('🖊️ [교사 테스트] 컴싸 마법봉을 지급했습니다!');
      }
      this.renderMagicGemExchangeModal();
      return;
    }
    if (!this.canUseAuthoritativeServerApi()) {
      this.showToast('⚠️ 서버 연결 및 로그인 후 이용할 수 있습니다.');
      return;
    }
    try {
      const res = await fetch('/api/magic-gem/exchange', {
        method: 'POST',
        headers: this.getAuthoritativeApiHeaders(),
        body: JSON.stringify({ studentId: this.playerData.studentId, action, ...(extraBody || {}) })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) ? data.error : '교환에 실패했습니다.');
        return;
      }
      this.applyAuthoritativeServerState(data);
      if (data.message) this.showToast(data.message);
      this.renderMagicGemExchangeModal();
    } catch (err) {
      console.error('[MagicGemExchange] failed:', err);
      this.showToast('⚠️ 서버 통신 중 오류가 발생했습니다.');
    }
  }

  // 1번 구현: '오늘의 지혜 명언' 독서대 (일일 명언 감상 및 30분간 경험치 +15% 버프 활성화)
  handleWisdomBookInteraction() {
    if (this._wisdomBookCooldown && Date.now() - this._wisdomBookCooldown < 1500) return;
    this._wisdomBookCooldown = Date.now();

    const quotes = [
      {
        quote: "별을 노래하는 마음으로 모든 죽어가는 것을 사랑해야지. 그리고 나한테 주어진 길을 걸어가야겠다.",
        author: "윤동주 시인, <서시>",
        context: "일제강점기 숭실의 맑고 순결한 민족시인 윤동주의 영혼이 깃든 불멸의 명문장"
      },
      {
        quote: "내가 남들보다 조금 더 멀리 볼 수 있었다면, 그것은 거인들의 어깨 위에 올라서 있었기 때문이다.",
        author: "아이작 뉴턴 (Isaac Newton)",
        context: "앞선 탐구자들의 지식과 진리에 대한 겸손과 끊임없는 지적 호기심"
      },
      {
        quote: "성찰하지 않는 삶은 살 가치가 없다. 너 자신을 알라.",
        author: "소크라테스 (Socrates)",
        context: "지혜의 시작은 내가 모른다는 것을 인정하고 성찰의 질문을 던지는 것"
      },
      {
        quote: "진리는 반드시 따르는 자가 있고, 정의는 반드시 이루는 날이 있다. 낙심치 말고 굳세게 나아가라.",
        author: "도산 안창호 선생",
        context: "숭실의 민족 지도자 안창호 선생이 이 나라 청년들에게 전하는 불멸의 희망"
      },
      {
        quote: "책 없는 방은 영혼이 없는 육체와 같다.",
        author: "키케로 (Cicero)",
        context: "독서는 영혼을 깨우고 생각의 지평을 넓히는 가장 위대한 여행"
      },
      {
        quote: "배우고 때로 익히면 또한 기쁘지 아니한가. 벗이 먼 곳에서 찾아오면 또한 즐겁지 아니한가.",
        author: "공자 (Confucius), <논어>",
        context: "새로운 앎을 깨닫는 배움의 순수한 희열과 함께 성장하는 벗의 소중함"
      }
    ];

    const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % quotes.length;
    const q = quotes[dayIndex] || quotes[0];

    // 5분 경험치 버프 발동 (+15%)
    this.applyBuff('reading_exp', 5 * 60 * 1000, '오늘의 지혜 (경험치 +15%)', '📖');
    this.playerData.readingExpBuffUntil = Date.now() + 5 * 60 * 1000;
    this.saveProgress();

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    const story = `📜 《오늘의 지혜 명언 독서대》\n\n"${q.quote}"\n\n— ${q.author} —\n\n💡 [사색의 길잡이]:\n${q.context}\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━\n✨ [오늘의 독서 축복 활성화!]\n• 📖 [오늘의 지혜]: 앞으로 5분 동안 모든 경험치 획득량 +15% 증가!\n• 🌟 가슴속에 깊은 영감과 지혜의 빛이 환하게 피어오릅니다!`;

    if (window.RPGDialog) {
      window.RPGDialog.show('📖 오늘의 지혜 명언 독서대', story, '📖');
    } else {
      alert(story);
    }
  }

  // 중앙 독서 열람석 (책상 & 의자 - 착석 및 독서 사색)
  handleLibraryReadingDeskInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    // 의자 방향에 맞춰 플레이어 시선 테이블을 향하도록 정렬
    if (this.engine && this.engine.player) {
      this.engine.player.direction = (this.engine.player.y > 11 * 32) ? 'up' : 'down';
    }

    const story = `🪑 《도서관 중앙 독서 열람석》\n\n"고풍스러운 오크 원목 책상과 편안한 앤틱 의자에 몸을 기댑니다.\n\n책상 위 은은한 초록빛 뱅커스 램프 아래에서 책장을 조용히 넘깁니다. 도서관 특유의 고요한 침묵과 차분한 종이 내음이 마음을 편안하게 감싸 안습니다.\n\n바쁜 학교 일상에서 잠시 벗어나 활자 속 깊은 지혜와 마주하자, 머리가 맑아지고 마음속에 깊은 안정과 집중력이 깃듭니다."\n\n✨ [독서의 평온함]: 마음에 평화로운 사색의 여유가 가득합니다.`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🪑 중앙 독서 열람석', story, '📖');
    } else {
      alert(story);
    }
  }

  // 도서 검색기 컴퓨터 (종합 도서 자료 검색대)
  handleLibraryPcInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `🖥️ 《숭실 도서관 종합 도서 검색 시스템 (OPAC)》\n\n"도서관 디지털 학습존(디벗 단말기 옆) 자료 검색 단말기가 부드러운 블루스크린 불빛을 비추고 있습니다."\n\n📊 [실시간 소장 도서 현황]:\n• 총 보유 도서: 25,480권 (대출 가능: 23,120권)\n\n📂 [주요 분류별 서가 위치 안내]:\n• 📚 문학·철학 (000/100): 북서쪽 서가 (윤동주 전집, 세계문학)\n• 🔬 자연과학·기술 (400/500): 북쪽 서가 (과학 비전서, 상대성이론)\n• 🇬🇧 외국어·어학 (700): 서쪽 통로 1열 (Joshua 영단어 비법전서)\n• 📜 역사·사회 (300/900): 서쪽 통로 2열 (1897 숭실 독립운동사)\n• 🎨 예술·체육 (600): 서남쪽 서가 (세계 명화 도록, 스포츠 교본)\n• 📰 정기간행물 (050): 동쪽 벽면 서가 (과학동아, 최신 시사 잡지)\n• 💬 교양 그래픽노블: 동남쪽 서가 (Why? 시리즈, 세계 역사 만화)\n\n🔍 [분실 도서 긴급 회수 수배 안내]:\n• 📘 [세계문학 전집]: 운동장 관람석 스탠드 벤치 제보\n• 📗 [최신 과학 잡지]: 6층 교무실 연구석 책상 제보\n• 📕 [숭실 역사 고문서]: 1897 숭실역사관 안쪽 전시실 제보`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🖥️ 도서 검색용 컴퓨터', story, '🖥️');
    } else {
      alert(story);
    }
  }

  // 📚 도서관 7대 테마 서가 완독 기록 및 [📖 다독왕] 칭호 지급
  recordBookshelfVisit(shelfId) {
    if (!this.playerData) return;
    if (!this.playerData.visitedBookshelves) {
      this.playerData.visitedBookshelves = [];
    }

    const allShelves = [
      'bookshelf_lit',
      'bookshelf_sci',
      'bookshelf_eng',
      'bookshelf_his',
      'bookshelf_art',
      'bookshelf_mag',
      'bookshelf_comic'
    ];

    const isNew = !this.playerData.visitedBookshelves.includes(shelfId);
    if (isNew) {
      this.playerData.visitedBookshelves.push(shelfId);
      this.saveProgress();
    }

    const visitedCount = allShelves.filter(s => this.playerData.visitedBookshelves.includes(s)).length;

    const titleName = '📖 다독왕';
    const titleId = 'title_avid_reader';
    if (!this.playerData.titles) this.playerData.titles = [];

    const alreadyHasTitle = this.playerData.titles.includes(titleId) || this.playerData.titles.includes(titleName);

    if (visitedCount >= 7 && !alreadyHasTitle) {
      this.playerData.titles.push(titleId);
      this.playerData.titles.push(titleName);
      this.saveProgress();

      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      this.showToast('🏅 [도서관 대업적 완수!] 7대 테마 서가를 모두 완독하여 칭호 [📖 다독왕]을 획득했습니다!', 'success');
    } else if (isNew && visitedCount < 7) {
      this.showToast(`📚 [서가 탐독 기록]: ${visitedCount}/7 서가 완독! (7곳 완독 시 '다독왕' 칭호 획득)`, 'info');
    }
  }

  // 2번 구현-A: 문학·철학 서가 (윤동주 시집 & 고전문학)
  handleBookshelfLitInteraction() {
    this.recordBookshelfVisit('bookshelf_lit');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `📚 [문학·철학 대형 서가]\n\n"서가 중앙에 숭실의 자랑이자 민족시인인 윤동주의 유고 시집 <하늘과 바람과 별과 시>가 단정히 놓여 있습니다.\n\n조심스레 책장을 넘기자, '별 헤는 밤', '자화상', '서시' 등 시대를 뛰어넘는 서정적인 문장들이 가슴을 뭉클하게 적십니다.\n그 곁으로 김소월의 <진달래꽃>, 헤르만 헤세의 <데미안> 등 시대를 밝힌 동서양 명작들이 가지런히 꽂혀 있습니다."\n\n✨ [숭실 문학의 향기]:\n"책장을 덮자 맑고 고결한 시인의 마음이 마음속에 온화하게 머뭅니다."`;

    if (window.RPGDialog) {
      window.RPGDialog.show('📚 [문학·철학 서가] 윤동주 시집 & 고전문학', story, '📚');
    } else {
      alert(story);
    }
  }

  // 2번 구현-B: 자연과학·연금 서가 (졍경슉 비전서 & 실험일지)
  handleBookshelfSciInteraction() {
    this.recordBookshelfVisit('bookshelf_sci');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const q1 = this.playerData && this.playerData.quests && this.playerData.quests['quest_health_emergency'];
    if (q1 && q1.status === 'in_progress' && !q1.libRecipeFound) {
      this.openAdventureQuizModal({
        title: '🔬 자연과학 서가 — 고대 활력 비약 조제법',
        question: '두툼한 연금술 실험일지 사이에서 [1897 활력 비약 조제법] 페이지를 찾아냈습니다!\n자연의 치유와 활력을 다시 회복시키는 \'생기 · 활력\'을 뜻하는 영어 단어는?',
        options: ['1. Drowsiness (졸음)', '2. Vitality (활력)', '3. Confusion (혼란)', '4. Hunger (허기)'],
        answerPrefix: '2. Vitality',
        successFeedback: '🔬 ✨ "Vitality — 꺼지지 않는 생명의 불꽃!"\n고대 약초 조제법을 완벽하게 기록했습니다!\n([🌿 향긋한 허브] 10개 이상을 모아 3층 보건실로 돌아가세요!)',
        onSolved: () => {
          q1.libRecipeFound = true;
          this.saveProgress();
          this.updateQuestTracker();
          this.showToast('🔬 도서관 자연과학 서가 고대 조제법 발견 완료!', 'success');
        }
      });
      return;
    }

    const story = `🔬 [자연과학·연금 대형 서가]\n\n"1학년 5반 과학 졍경슉 선생님께서 정성껏 작성하신 <신비한 과학 실험 비전서>와 두툼한 백과사전들이 꽂혀 있습니다!\n\n손글씨로 적힌 연구 일지에는 주홍 물약과 용기 물약의 핵심 촉매 반응비, 화학 주기율표의 비밀, 그리고 중간고사 과학 시험에 꼭 출제될 주요 실험 법칙들이 흥미진진하게 정리되어 있습니다!"\n\n🧪 [과학 선생님의 비전 메모]:\n'관찰하고 의문을 품어라! 과학은 자연이 들려주는 가장 아름다운 규칙이란다. - 졍경슉 선생님'`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🔬 [자연과학·연금 서가] 졍경슉 비전서 & 실험일지', story, '🔬');
    } else {
      alert(story);
    }
  }

  // 2번 구현-C: 외국어·어학 서가 (Joshua 영단어 비법전서)
  handleBookshelfEngInteraction() {
    this.recordBookshelfVisit('bookshelf_eng');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `🇬🇧 [외국어·어학 대형 서가]\n\n"3학년 영어 Joshua 선생님의 특급 비법이 담긴 <초강력 영단어 암기 비전서>와 원서 소설들이 서가를 채우고 있습니다!\n\n'접두사(Prefix)와 어근(Root)만 알면 모르는 단어도 한눈에 뜻이 보인다!'\n외국어 공부를 두려워하지 않고 세계와 소통하는 글로벌 숭실인이 되기 위한 꿀팁들이 빼곡합니다!"\n\n👨‍🏫 [Joshua 선생님의 응원 한마디]:\n"Don't be afraid to make mistakes! Practice makes perfect! Keep going, my student!"`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🇬🇧 [외국어·어학 서가] Joshua 영단어 비법전서', story, '🇬🇧');
    } else {
      alert(story);
    }
  }

  // 추가 서가-D: 역사·사회 서가 (1897 숭실 독립사 & 인문고전)
  handleBookshelfHisInteraction() {
    this.recordBookshelfVisit('bookshelf_his');
    this.playerData.visitedLibraryHistory = true;

    // 1차 퀘스트 완료 후 2차 퀘스트 [지(智)] 도서관 역사 서가 덕목 진행 인정
    if (this.playerData.timeCapsuleRewardClaimed) {
      this.playerData.virtueWisdomLibrary = true;
      if (this.playerData.virtueWisdomMuseum) {
        if (!this.playerData.virtueWisdomDone) {
          this.playerData.virtueWisdomDone = true;
          this.showToast('📚 [숭실 3대 덕목 - 지(智)] 도서관 & 역사관 사료 열람 완료! 지혜 증명 완료!', 'success');
        }
      } else {
        this.showToast('📖 [숭실 3대 덕목 - 지(智)] 2층 도서관 역사 서가 열람 완료! 운동장 남동쪽 숭실역사관도 방문해 보세요.', 'info');
      }
    }
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    if (this.isMysteryLetterClueActive(1)) {
      this.saveProgress();
      this.handleMysteryLetterClue1();
      return;
    }

    const story = `📜 [역사·사회 대형 서가]\n\n"1897년 평양에서 시작된 숭실학당의 웅장한 역사와 일제강점기 신사참배 거부 및 자진 폐교의 결의를 담은 독립운동 사료들이 보존되어 있습니다.\n\n민족의 수난기 속에서도 신앙과 민족혼을 지켜낸 숭실 선배들의 의로운 발자취와 근현대 인문사회학 명저들이 깊은 울림을 전해줍니다."\n\n🏛️ [숭실의 역사 정신]:\n'진리와 봉사(Truth and Service) — 어둠을 밝히는 등불이 되리라.'`;

    if (window.RPGDialog) {
      window.RPGDialog.show('📜 [역사·사회 서가] 1897 숭실 역사 & 인문고전', story, '📜');
    } else {
      alert(story);
    }
  }

  // 추가 서가-E: 예술·체육 대형 서가 (명화 도록 & 스포츠 교본)
  handleBookshelfArtInteraction() {
    this.recordBookshelfVisit('bookshelf_art');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `🎨 [예술·체육 대형 서가]\n\n"르네상스 명화부터 현대 미술에 이르는 대형 미술 도록과 바흐, 모차르트, 베토벤의 클래식 명곡 악보 전집이 정갈하게 꽂혀 있습니다.\n\n그 곁으로는 축구, 농구, 배구, 육상, 수영 등 다양한 종목의 스포츠 경기 규칙 가이드와 기초 체력 단련, 스포츠 과학을 다룬 건강 운동 교본들이 가지런히 진열되어 있습니다."\n\n🏃 [건전한 신체와 풍요로운 감성]:\n"아름다운 예술은 영혼을 풍요롭게 하고, 땀방울이 깃든 건강한 체육 활동은 활기찬 삶의 원동력이 됩니다!"`;

    if (window.RPGDialog) {
      window.RPGDialog.show('🎨 [예술·체육 서가] 명화 도록 & 스포츠 교본', story, '🎨');
    } else {
      alert(story);
    }
  }

  // 추가 서가-F: 정기간행물 서가 (최신 과학 잡지 & 시사 교지)
  handleBookshelfMagInteraction() {
    this.recordBookshelfVisit('bookshelf_mag');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `📰 [정기간행물·잡지 서가]\n\n"최신호 <과학동아>, <내셔널 지오그래픽>, 시사 월간지, 그리고 학생들이 직접 엮은 숭실 교지들이 깔끔하게 진열되어 있습니다.\n\n인공지능과 우주 탐사의 최신 트렌드부터 이번 달 학교 소식까지 다채롭고 생생한 지식이 가득합니다."\n\n💡 [세상을 보는 창]:\n"매달 새롭게 쏟아지는 지식의 파도를 타고 넓은 세상으로 시야를 넓힙니다."`;

    if (window.RPGDialog) {
      window.RPGDialog.show('📰 [정기간행물 서가] 과학동아 & 최신 잡지', story, '📰');
    } else {
      alert(story);
    }
  }

  // 추가 서가-G: 교양만화 서가 (세계 역사 & 과학 그래픽노블)
  handleBookshelfComicInteraction() {
    this.recordBookshelfVisit('bookshelf_comic');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `💬 [청소년 교양만화 서가]\n\n"손때 묻은 <먼나라 이웃나라>, <그리스 로마 신화>, <Why? 인공지능과 미래과학>, <만화 조선왕조실록> 전권이 서가에 빼곡합니다!\n\n어려운 역사와 과학 개념도 재미있는 그림과 연출로 머리에 쏙쏙 들어와, 쉬는 시간마다 학생들의 손길이 끊이지 않는 인기 만점 구역입니다!"\n\n😄 [즐거운 상상력]:\n"만화책을 넘기며 상상력의 날개를 활짝 폅니다!"`;

    if (window.RPGDialog) {
      window.RPGDialog.show('💬 [교양만화 서가] 세계 역사 & 과학 그래픽노블', story, '💬');
    } else {
      alert(story);
    }
  }

  // 4번 구현: 스마트 디벗 거치대 존 (디지털 학습 단말기 - 체력회복 기능 제거됨)
  handleLibraryDibutInteraction() {
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }

    const story = `📱 [도서관 스마트 디벗 단말기 존]\n\n"책상 위에 은은한 충전 불빛과 함께 5대의 최신 디벗(Dibut) 태블릿이 가지런히 정렬되어 있습니다.\n숭실 e-Library 및 전자도서관 디지털 시스템에 상시 연결되어 있습니다."\n\n💡 [디지털 학습 리소스]:\n• 🔍 숭실 소장 도서 25,000권 e-Book 전자책 열람 지원\n• 📖 이번 주 추천 전자책:\n  1위: <하늘과 바람과 별과 시> (윤동주)\n  2위: <코스모스> (칼 세이건)\n  3위: <데미안> (헤르만 헤세)\n• 🌐 디지털 교과서 및 교과 연계 멀티미디어 탐구 자료 상시 이용 가능!`;

    if (window.RPGDialog) {
      window.RPGDialog.show('📱 스마트 디벗 학습 단말기', story, '📱');
    } else {
      alert(story);
    }
  }

  // 3번 구현: 분실된 대출도서 3권 회수 핸들러
  handleLibraryBookPickup(bookType) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_library_missing_books'];

    const bookConfig = {
      pg: {
        flag: 'bookPgCollected',
        itemKey: 'item_lib_book_pg',
        itemName: '소설책 (세계문학 전집)',
        icon: '📘',
        desc: '운동장 관람석 스탠드에 떨어져 있던 도서관 대출도서',
        placeName: '운동장 관람석 스탠드'
      },
      of: {
        flag: 'bookOfCollected',
        itemKey: 'item_lib_book_of',
        itemName: '과학 잡지 (최신 뉴턴 매거진)',
        icon: '📗',
        desc: '6층 교무실 연구석 책상 위에 놓여 있던 도서관 대출도서',
        placeName: '6층 교무실 연구석'
      },
      hi: {
        flag: 'bookHiCollected',
        itemKey: 'item_lib_book_hi',
        itemName: '역사 고문서 도록 (1897 숭실)',
        icon: '📕',
        desc: '숭실역사관 전시실에 놓여 있던 귀중한 역사 도록 대출도서',
        placeName: '숭실역사관 전시실'
      }
    };

    const cfg = bookConfig[bookType];
    if (!cfg) return;

    if (!quest || quest.status !== 'in_progress') {
      const msg = `"2층 도서관 사서 선생님이 애타게 찾으시던 분실도서 같습니다.\n먼저 2층 도서관 사서 선생님을 찾아가 의뢰를 수락하세요!"`;
      if (window.RPGDialog) {
        window.RPGDialog.show(cfg.itemName, msg, cfg.icon);
      } else {
        alert(msg);
      }
      return;
    }

    if (quest[cfg.flag]) {
      this.showToast(`이미 ${cfg.itemName}을(를) 회수했습니다.`, 'info');
      return;
    }

    quest[cfg.flag] = true;
    this.addItem(cfg.itemKey, cfg.itemName, 1, cfg.icon, {
      type: 'quest',
      effect: cfg.desc
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast(`${cfg.icon} ${cfg.placeName}에서 [${cfg.itemName}]을(를) 회수했습니다!`, 'success');

    if (quest.bookPgCollected && quest.bookOfCollected && quest.bookHiCollected) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [도서관 의뢰] 3권의 도서를 모두 회수했습니다! 2층 도서관 사서 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  saveProgress(forceServerSync = false) {
    if (!this.playerData || this.playerData.isTeacher) return;
    if (!this.playerData.studentId || this.playerData.studentId === '교사') return;

    try {
      const saveData = this.buildProgressSavePayload();
      localStorage.setItem('soongsil_save_' + this.playerData.studentId, JSON.stringify(saveData));
      if (this.playerData.quests) {
        try { localStorage.setItem('soongsil_quests_' + this.playerData.studentId, JSON.stringify(this.playerData.quests)); } catch (e) {}
      }
      if (this.playerData.hasClearedClass704) {
        try { localStorage.setItem('soongsil_class704_cleared_' + this.playerData.studentId, 'true'); } catch (e) {}
      }
      if (this.playerData.job) {
        try { localStorage.setItem('soongsil_job_' + this.playerData.studentId, this.playerData.job); } catch (e) {}
      }
      if (this.playerData.hasEscapedCareerRoom) {
        try { localStorage.setItem('soongsil_career_escaped_' + this.playerData.studentId, 'true'); } catch (e) {}
      }
      if (Array.isArray(this.playerData.careerClues)) {
        try { localStorage.setItem('soongsil_career_clues_' + this.playerData.studentId, JSON.stringify(this.playerData.careerClues)); } catch (e) {}
      }
      if (Array.isArray(this.playerData.solvedMoralQuestionIds)) {
        try { localStorage.setItem('soongsil_class704_solved_' + this.playerData.studentId, JSON.stringify(this.playerData.solvedMoralQuestionIds)); } catch (e) {}
      }
      if (this.playerData.secretHistoryRoomUnlocked) {
        try { localStorage.setItem('soongsil_secret_history_unlocked_' + this.playerData.studentId, 'true'); } catch (e) {}
      }
      if (this.playerData.openedSecretHistoryChest) {
        try { localStorage.setItem('soongsil_secret_history_chest_' + this.playerData.studentId, 'true'); } catch (e) {}
      }

      // 무료 서버 트래픽 최소화: 데이터 변경 감지 (Dirty Check)
      // 인벤토리 개별 수량(item:count) 변경도 정확히 감지해 누적 재료 파밍 누락을 방지합니다.
      const dataHash = this.computeProgressDataHash(saveData);
      if (!forceServerSync && (this._lastSavedDataHash === dataHash || this._inFlightSyncHash === dataHash)) {
        return;
      }
      this._inFlightSyncHash = dataHash;

      this._pendingSyncPromise = this.syncProgressToServer(saveData, dataHash);
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  }

  buildProgressSavePayload() {
    return {
      name: this.playerData.name,
      studentId: this.playerData.studentId,
      grade: this.playerData.grade,
      level: this.playerData.level,
      exp: this.playerData.exp,
      gold: this.playerData.gold,
      hp: (this.playerData.hp !== undefined && this.playerData.hp !== null) ? this.playerData.hp : 100,
      maxHp: this.playerData.maxHp || 100,
      isFallen: !!this.playerData.isFallen,
      baseHp: this.playerData.baseHp,
      baseAtk: this.playerData.baseAtk,
      baseDef: this.playerData.baseDef,
      atk: this.playerData.atk,
      def: this.playerData.def,
      inventory: this.playerData.inventory,
      equipment: this.playerData.equipment,
      isAccessory2Unlocked: !!this.playerData.isAccessory2Unlocked,
      ownedCostumes: Array.isArray(this.playerData.ownedCostumes) ? this.playerData.ownedCostumes : [],
      equippedCostume: this.playerData.equippedCostume || { head: null, outfit: null },
      hasMagicGemAura: !!this.playerData.hasMagicGemAura,
      magicGemAuraEnabled: !!this.playerData.magicGemAuraEnabled,
      magicGemGroundAuraEnabled: !!this.playerData.magicGemGroundAuraEnabled,
      weaponEnhancements: this.playerData.weaponEnhancements || { equip_immortal_blade: 0, equip_omr_wand: 0 },
      hairColor: this.playerData.hairColor,
      outfitColor: this.playerData.outfitColor,
      hasReceivedSoongsilGift: !!this.playerData.hasReceivedSoongsilGift,
      hasTalkedGraduate: !!this.playerData.hasTalkedGraduate,
      hasOpenedSecretLocker: !!this.playerData.hasOpenedSecretLocker,
      hasCheckedMirror: !!this.playerData.hasCheckedMirror,
      hasOpenedLostBox: !!this.playerData.hasOpenedLostBox,
      hasCheckedSchoolBus: !!this.playerData.hasCheckedSchoolBus,
      hasShockedEVCharger: !!this.playerData.hasShockedEVCharger,
      hasClearedPEJump: !!this.playerData.hasClearedPEJump,
      healthCabinetClaimed: !!this.playerData.healthCabinetClaimed,
      hasReadDevNote: !!(this.playerData.hasReadDevNote || this.playerData.hasReadDevNote1),
      hasReadDevNote1: !!(this.playerData.hasReadDevNote || this.playerData.hasReadDevNote1),
      hasReadDevNote2: !!this.playerData.hasReadDevNote2,
      hasReadDevNote3: !!this.playerData.hasReadDevNote3,
      hasReadDevNote4: !!this.playerData.hasReadDevNote4,
      hasReadDevNote5: !!this.playerData.hasReadDevNote5,
      hasReadDevNote7: !!this.playerData.hasReadDevNote7,
      hasReadDevNote8: !!this.playerData.hasReadDevNote8,
      hasReadDevNoteLibrary: !!this.playerData.hasReadDevNoteLibrary,
      hasOpenedTimeCapsule: !!this.playerData.hasOpenedTimeCapsule,
      timeCapsuleUnlocked: !!this.playerData.timeCapsuleUnlocked,
      timeCapsuleRewardClaimed: !!this.playerData.timeCapsuleRewardClaimed,
      timeCapsuleClues: Array.isArray(this.playerData.timeCapsuleClues) ? this.playerData.timeCapsuleClues : [false, false, false, false],
      timeCapsuleStarted: !!this.playerData.timeCapsuleStarted,
      virtuePhysiqueDone: !!this.playerData.virtuePhysiqueDone,
      virtueMannerDone: !!this.playerData.virtueMannerDone,
      virtueWisdomDone: !!this.playerData.virtueWisdomDone,
      virtueWisdomLibrary: !!this.playerData.virtueWisdomLibrary,
      virtueWisdomMuseum: !!this.playerData.virtueWisdomMuseum,
      virtuesQuestCompleted: !!this.playerData.virtuesQuestCompleted,
      hasClearedFirstBoss: !!this.playerData.hasClearedFirstBoss,
      hasClearedDragonRaid: !!this.playerData.hasClearedDragonRaid,
      hasClearedCerberusRaid: !!this.playerData.hasClearedCerberusRaid,
      hasClearedFinalGodRaid: !!this.playerData.hasClearedFinalGodRaid,
      hasClearedMemorialMidBoss: !!this.playerData.hasClearedMemorialMidBoss,
      hasClearedClass704: !!this.playerData.hasClearedClass704,
      hasCafeteriaKey: !!this.playerData.hasCafeteriaKey,
      hasHistoryHallUnlocked: !!this.playerData.hasHistoryHallUnlocked,
      retroGrantedCareerBronzeHeart: !!this.playerData.retroGrantedCareerBronzeHeart,
      job: this.playerData.job || null,
      hasEscapedCareerRoom: !!this.playerData.hasEscapedCareerRoom,
      careerClues: Array.isArray(this.playerData.careerClues) ? this.playerData.careerClues : [false, false, false, false, false, false],
      historyVitrines: Array.isArray(this.playerData.historyVitrines) ? this.playerData.historyVitrines : [false, false, false, false],
      solvedMoralQuestionIds: Array.isArray(this.playerData.solvedMoralQuestionIds) ? this.playerData.solvedMoralQuestionIds : [],
      titles: this.playerData.titles || [],
      equippedTitle: this.playerData.equippedTitle || null,
      quests: this.playerData.quests || {},
      secretHistoryRoomUnlocked: !!this.playerData.secretHistoryRoomUnlocked,
      openedSecretHistoryChest: !!this.playerData.openedSecretHistoryChest,
      hiddenQuestCareer1: this.playerData.hiddenQuestCareer1 || null,
      hasHangangwooBookmark: !!this.playerData.hasHangangwooBookmark,
      hiddenQuestCareer2: this.playerData.hiddenQuestCareer2 || null,
      uphillTopRecords: Array.isArray(this.playerData.uphillTopRecords) ? this.playerData.uphillTopRecords : [],
      uphillBestTime: this.playerData.uphillBestTime || null,
      uphillCleared: !!this.playerData.uphillCleared,
      visitedBookshelves: Array.isArray(this.playerData.visitedBookshelves) ? this.playerData.visitedBookshelves : [],
      juncheolGuestbookNote: this.playerData.juncheolGuestbookNote || '',
      acidRainBestScore: Math.max(0, Number(this.playerData.acidRainBestScore) || 0),
      alchemyDaily: this.playerData.alchemyDaily || null,
      updatedAt: Date.now()
    };
  }

  computeProgressDataHash(data) {
    if (!data) return '';
    const invSig = (data.inventory || []).map(i => `${i && i.item}:${(i && i.count) || 0}`).join(',');
    return [
      data.level, data.exp, data.gold, data.hp, data.isFallen, invSig, JSON.stringify(data.equipment),
      data.isAccessory2Unlocked, (data.ownedCostumes || []).join(','), JSON.stringify(data.equippedCostume || {}), data.hasMagicGemAura, data.magicGemAuraEnabled, data.magicGemGroundAuraEnabled, JSON.stringify(data.weaponEnhancements || {}), data.hasReceivedSoongsilGift, data.hasTalkedGraduate, data.hasOpenedSecretLocker, data.hasCheckedMirror,
      data.hasOpenedLostBox, data.hasCheckedSchoolBus, data.hasShockedEVCharger, data.hasClearedPEJump,
      data.healthCabinetClaimed, data.hasReadDevNote, data.hasReadDevNote2, data.hasReadDevNote3, data.hasReadDevNote4,
      data.hasReadDevNote5, data.hasReadDevNoteLibrary, data.hasOpenedTimeCapsule, data.timeCapsuleUnlocked, data.timeCapsuleRewardClaimed, data.timeCapsuleStarted,
      (data.timeCapsuleClues || []).join(','), data.virtuePhysiqueDone, data.virtueMannerDone, data.virtueWisdomDone,
      data.virtueWisdomLibrary, data.virtueWisdomMuseum, data.virtuesQuestCompleted, data.hasClearedFirstBoss,
      data.hasClearedDragonRaid, data.hasClearedCerberusRaid, data.hasClearedFinalGodRaid, data.hasClearedMemorialMidBoss, data.hasClearedClass704, data.hasCafeteriaKey, data.hasHistoryHallUnlocked,
      (data.solvedMoralQuestionIds || []).length, data.job, data.hasEscapedCareerRoom,
      (data.careerClues || []).join(','), (data.historyVitrines || []).join(','), (data.titles || []).join(','),
      data.equippedTitle, data.secretHistoryRoomUnlocked, data.openedSecretHistoryChest,
      data.hiddenQuestCareer1, data.hasHangangwooBookmark, data.hiddenQuestCareer2,
      (data.uphillTopRecords || []).join(','), data.uphillBestTime, data.uphillCleared, data.acidRainBestScore,
      (data.visitedBookshelves || []).join(','), data.juncheolGuestbookNote,
      JSON.stringify(data.quests || {})
    ].join('_');
  }

  getStudentAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.playerData && this.playerData.studentAuthToken) {
      headers['X-Student-Token'] = this.playerData.studentAuthToken;
    }
    return headers;
  }

  getAuthoritativeApiHeaders() {
    const headers = this.getStudentAuthHeaders();
    if (this.playerData && this.playerData.teacherToken) {
      headers['x-teacher-token'] = this.playerData.teacherToken;
    }
    return headers;
  }

  canUseAuthoritativeServerApi() {
    return !!(
      this.playerData &&
      !this.playerData.isTeacher &&
      this.playerData.studentId &&
      this.playerData.studentId !== '교사' &&
      this.playerData.studentAuthToken &&
      this.isServerOnline
    );
  }

  async flushProgressSync() {
    if (this._pendingSyncPromise) {
      try { await this._pendingSyncPromise; } catch (e) {}
    }
    this.saveProgress(true);
    if (this._pendingSyncPromise) {
      try { await this._pendingSyncPromise; } catch (e) {}
    }
  }

  applyAuthoritativeServerState(data) {
    if (!data || !this.playerData) return;
    const prevLevel = this.playerData.level || 1;
    if (typeof data.gold === 'number') this.playerData.gold = data.gold;
    if (typeof data.level === 'number') this.playerData.level = data.level;
    if (typeof data.exp === 'number') this.playerData.exp = data.exp;
    if (Array.isArray(data.inventory)) this.playerData.inventory = data.inventory;
    if (data.equipment && typeof data.equipment === 'object') this.playerData.equipment = data.equipment;
    if (data.quests && typeof data.quests === 'object') this.playerData.quests = data.quests;
    if (Array.isArray(data.titles)) this.playerData.titles = data.titles;
    if (data.hasCafeteriaKey !== undefined) this.playerData.hasCafeteriaKey = !!data.hasCafeteriaKey;
    if (data.hasHistoryHallUnlocked !== undefined) this.playerData.hasHistoryHallUnlocked = !!data.hasHistoryHallUnlocked;
    if (data.retroGrantedCareerBronzeHeart !== undefined) this.playerData.retroGrantedCareerBronzeHeart = !!data.retroGrantedCareerBronzeHeart;
    if (data.hasClearedMemorialMidBoss !== undefined) this.playerData.hasClearedMemorialMidBoss = !!data.hasClearedMemorialMidBoss;
    if (data.hasMagicGemAura !== undefined) this.playerData.hasMagicGemAura = !!data.hasMagicGemAura;
    if (data.magicGemAuraEnabled !== undefined) this.playerData.magicGemAuraEnabled = !!data.magicGemAuraEnabled;
    if (data.magicGemGroundAuraEnabled !== undefined) this.playerData.magicGemGroundAuraEnabled = !!data.magicGemGroundAuraEnabled;
    if (data.weaponEnhancements && typeof data.weaponEnhancements === 'object') {
      this.playerData.weaponEnhancements = {
        equip_immortal_blade: Math.max(0, Math.min(9, Math.floor(Number(data.weaponEnhancements.equip_immortal_blade) || 0))),
        equip_omr_wand: Math.max(0, Math.min(9, Math.floor(Number(data.weaponEnhancements.equip_omr_wand) || 0)))
      };
    }

    if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    if (this.hudLevel) this.hudLevel.innerText = `Lv.${this.playerData.level}`;
    if (typeof this.enforceEquipmentLevelRequirements === 'function') this.enforceEquipmentLevelRequirements({ silent: false, save: true });
    if (typeof this.recalcCombatStats === 'function') this.recalcCombatStats();
    if (typeof this.updateExpBar === 'function') this.updateExpBar();
    if (typeof this.updateHpBar === 'function') this.updateHpBar();
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
    if ((this.playerData.level || 1) > prevLevel && typeof this.showLevelUpBanner === 'function') {
      this.showLevelUpBanner(this.playerData.level);
    }
    try {
      const sid = this.playerData.studentId;
      if (sid && sid !== '교사') {
        const snapshot = { ...(JSON.parse(localStorage.getItem('soongsil_save_' + sid) || '{}')), ...this.playerData, studentAuthToken: undefined, teacherPwd: undefined, teacherToken: undefined, updatedAt: Date.now() };
        localStorage.setItem('soongsil_save_' + sid, JSON.stringify(snapshot));
        this._lastSavedDataHash = this.computeProgressDataHash(snapshot);
        if (this.playerData.quests) {
          localStorage.setItem('soongsil_quests_' + sid, JSON.stringify(this.playerData.quests));
        }
      }
    } catch (e) {}
  }

  async syncProgressToServer(saveData, dataHash = null) {
    if (!saveData || !saveData.studentId || saveData.studentId === '교사') {
      if (dataHash && this._inFlightSyncHash === dataHash) this._inFlightSyncHash = null;
      return;
    }
    try {
      const res = await fetch('/api/save-progress', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: saveData.studentId,
          progress: saveData
        })
      });
      if (res.ok) {
        if (dataHash) this._lastSavedDataHash = dataHash;
      } else {
        console.warn('[Sync] Server rejected progress sync:', res.status);
      }
    } catch (err) {
      console.warn('[Sync] Server progress sync failed:', err);
    } finally {
      if (dataHash && this._inFlightSyncHash === dataHash) {
        this._inFlightSyncHash = null;
      }
    }
  }

  loadProgress(studentId) {
    if (!studentId || studentId === '교사') return null;
    try {
      const raw = localStorage.getItem('soongsil_save_' + studentId);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn('LocalStorage load failed:', e);
    }
    return null;
  }

  async fetchProgressFromServer(studentId) {
    if (!studentId || studentId === '교사') return null;
    try {
      const headers = {};
      if (this.playerData && this.playerData.studentAuthToken) {
        headers['x-student-token'] = this.playerData.studentAuthToken;
      }
      if (this.playerData && this.playerData.teacherToken) {
        headers['x-teacher-token'] = this.playerData.teacherToken;
      }
      const res = await fetch(`/api/load-progress?studentId=${encodeURIComponent(studentId)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && data.progress) {
          return data.progress;
        }
      }
    } catch (e) {
      console.warn('[Storage] Server progress fetch failed:', e);
    }
    return null;
  }

  clearLocalStudentData(studentId) {
    if (!studentId || studentId === '교사') return;
    try {
      localStorage.removeItem('soongsil_save_' + studentId);
      localStorage.removeItem('soongsil_gift_' + studentId);
      localStorage.removeItem('soongsil_secret_locker_' + studentId);
      localStorage.removeItem('soongsil_mirror_' + studentId);
      localStorage.removeItem('soongsil_lost_box_' + studentId);
      localStorage.removeItem('soongsil_bus_egg_' + studentId);
      localStorage.removeItem('soongsil_ev_egg_' + studentId);
      localStorage.removeItem('soongsil_pe_jump_' + studentId);
      localStorage.removeItem('soongsil_health_cabinet_' + studentId);
      localStorage.removeItem('soongsil_dev_note_1_' + studentId);
      localStorage.removeItem('soongsil_dev_note_2_' + studentId);
      localStorage.removeItem('soongsil_dev_note_3_' + studentId);
      localStorage.removeItem('soongsil_dev_note_4_' + studentId);
      localStorage.removeItem('soongsil_dev_note_5_' + studentId);
      localStorage.removeItem('soongsil_dev_note_7_' + studentId);
      localStorage.removeItem('soongsil_dev_note_8_' + studentId);
      localStorage.removeItem('soongsil_dev_note_library_' + studentId);
      localStorage.removeItem('soongsil_time_capsule_opened_' + studentId);
      localStorage.removeItem('soongsil_time_capsule_started_' + studentId);
      localStorage.removeItem('soongsil_time_capsule_claimed_' + studentId);
      localStorage.removeItem('soongsil_first_boss_cleared_' + studentId);
      localStorage.removeItem('soongsil_dragon_cleared_' + studentId);
      localStorage.removeItem('soongsil_cerberus_cleared_' + studentId);
      localStorage.removeItem('soongsil_final_god_cleared_' + studentId);
      localStorage.removeItem('soongsil_class704_cleared_' + studentId);
      localStorage.removeItem('soongsil_class704_solved_' + studentId);
      localStorage.removeItem('soongsil_job_' + studentId);
      localStorage.removeItem('soongsil_career_escaped_' + studentId);
      localStorage.removeItem('soongsil_career_clues_' + studentId);
      localStorage.removeItem('soongsil_quests_' + studentId);
      localStorage.removeItem('soongsil_secret_history_unlocked_' + studentId);
      localStorage.removeItem('soongsil_secret_history_chest_' + studentId);
      localStorage.removeItem('soongsil_hidden_career_1_' + studentId);
      localStorage.removeItem('soongsil_hangangwoo_bookmark_' + studentId);
      localStorage.removeItem('soongsil_hidden_career_2_' + studentId);
      localStorage.removeItem('soongsil_uphill_cleared_' + studentId);
      localStorage.removeItem('soongsil_juncheol_note_' + studentId);
      console.log(`[Storage] 학생(${studentId}) 로컬 브라우저 세이브 초기화 완료`);
    } catch (e) {
      console.warn('Failed to clear local student data', e);
    }
  }

  onAdminProgressSynced(updatedProgress) {
    if (!this.playerData || !updatedProgress) return;
    const incomingStudentId = updatedProgress.studentId || this.playerData.studentId;
    const isRenameForMe = !!(updatedProgress.previousStudentId && updatedProgress.previousStudentId === this.playerData.studentId);
    if (this.playerData.studentId && incomingStudentId !== this.playerData.studentId && !isRenameForMe) return;
    if (isRenameForMe) {
      this.playerData.studentId = incomingStudentId;
      if (updatedProgress.studentAuthToken) {
        this.playerData.studentAuthToken = updatedProgress.studentAuthToken;
      }
    }
    this.playerData.level = updatedProgress.level || this.playerData.level;
    this.playerData.gold = updatedProgress.gold !== undefined ? updatedProgress.gold : this.playerData.gold;
    this.playerData.exp = updatedProgress.exp !== undefined ? updatedProgress.exp : this.playerData.exp;
    this.playerData.name = updatedProgress.name || this.playerData.name;
    this.playerData.hasReceivedSoongsilGift = !!updatedProgress.hasReceivedSoongsilGift;
    this.playerData.hasOpenedSecretLocker = !!updatedProgress.hasOpenedSecretLocker;
    this.playerData.hasCheckedMirror = !!updatedProgress.hasCheckedMirror;
    this.playerData.hasOpenedLostBox = !!updatedProgress.hasOpenedLostBox;
    this.playerData.hasCheckedSchoolBus = !!updatedProgress.hasCheckedSchoolBus;
    this.playerData.hasShockedEVCharger = !!updatedProgress.hasShockedEVCharger;
    this.playerData.hasReadDevNote = !!updatedProgress.hasReadDevNote;
    this.playerData.hasClearedFirstBoss = !!updatedProgress.hasClearedFirstBoss;
    this.playerData.hasClearedDragonRaid = !!updatedProgress.hasClearedDragonRaid;
    this.playerData.hasClearedCerberusRaid = !!updatedProgress.hasClearedCerberusRaid;
    this.playerData.hasClearedFinalGodRaid = !!updatedProgress.hasClearedFinalGodRaid;
    this.playerData.hasClearedMemorialMidBoss = !!updatedProgress.hasClearedMemorialMidBoss;
    if (Array.isArray(updatedProgress.inventory)) this.playerData.inventory = updatedProgress.inventory;
    if (updatedProgress.equipment && typeof updatedProgress.equipment === 'object') this.playerData.equipment = updatedProgress.equipment;
    if (updatedProgress.quests && typeof updatedProgress.quests === 'object') this.playerData.quests = updatedProgress.quests;
    if (Array.isArray(updatedProgress.titles)) this.playerData.titles = updatedProgress.titles;
    if (updatedProgress.equippedTitle !== undefined) this.playerData.equippedTitle = updatedProgress.equippedTitle;
    if (updatedProgress.job !== undefined) this.playerData.job = updatedProgress.job;
    if (updatedProgress.isAccessory2Unlocked !== undefined) this.playerData.isAccessory2Unlocked = !!updatedProgress.isAccessory2Unlocked;
    if (updatedProgress.acidRainBestScore !== undefined) this.playerData.acidRainBestScore = Math.max(0, Number(updatedProgress.acidRainBestScore) || 0);

    const sId = this.playerData.studentId;
    if (sId) {
      if (this.playerData.hasReceivedSoongsilGift) localStorage.setItem('soongsil_gift_' + sId, 'true'); else localStorage.removeItem('soongsil_gift_' + sId);
      if (this.playerData.hasOpenedSecretLocker) localStorage.setItem('soongsil_secret_locker_' + sId, 'true'); else localStorage.removeItem('soongsil_secret_locker_' + sId);
      if (this.playerData.hasCheckedMirror) localStorage.setItem('soongsil_mirror_' + sId, 'true'); else localStorage.removeItem('soongsil_mirror_' + sId);
      if (this.playerData.hasOpenedLostBox) localStorage.setItem('soongsil_lost_box_' + sId, 'true'); else localStorage.removeItem('soongsil_lost_box_' + sId);
      if (this.playerData.hasCheckedSchoolBus) localStorage.setItem('soongsil_bus_egg_' + sId, 'true'); else localStorage.removeItem('soongsil_bus_egg_' + sId);
      if (this.playerData.hasShockedEVCharger) localStorage.setItem('soongsil_ev_egg_' + sId, 'true'); else localStorage.removeItem('soongsil_ev_egg_' + sId);
      if (this.playerData.hasReadDevNote) localStorage.setItem('soongsil_dev_note_1_' + sId, 'true'); else localStorage.removeItem('soongsil_dev_note_1_' + sId);
      if (this.playerData.hasClearedFirstBoss) localStorage.setItem('soongsil_first_boss_cleared_' + sId, 'true'); else localStorage.removeItem('soongsil_first_boss_cleared_' + sId);
      if (this.playerData.hasClearedDragonRaid) localStorage.setItem('soongsil_dragon_cleared_' + sId, 'true'); else localStorage.removeItem('soongsil_dragon_cleared_' + sId);
      if (this.playerData.hasClearedCerberusRaid) localStorage.setItem('soongsil_cerberus_cleared_' + sId, 'true'); else localStorage.removeItem('soongsil_cerberus_cleared_' + sId);
      if (this.playerData.hasClearedFinalGodRaid) localStorage.setItem('soongsil_final_god_cleared_' + sId, 'true'); else localStorage.removeItem('soongsil_final_god_cleared_' + sId);
    }
    try {
      localStorage.setItem('soongsil_save_' + this.playerData.studentId, JSON.stringify(updatedProgress));
    } catch (e) {}
    this.recalcCombatStats();
    this.updateExpBar();
    this.updatePlayerNameDisplay();
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();
    if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    if (this.hudLevel) this.hudLevel.innerText = 'Lv.' + this.playerData.level;
    this.showToast(`선생님께서 학생 정보를 갱신하셨습니다! (Lv.${this.playerData.level}, ${this.playerData.gold}G)`, 'info');
  }

  onAdminProgressReset(data) {
    if (this.playerData && this.playerData.studentId === data.studentId) {
      this.clearLocalStudentData(data.studentId);
      this.showGameDialog(
        '데이터 초기화 안내',
        '선생님에 의해 플레이 세이브 데이터가 완전히 초기화(삭제)되었습니다.\n처음 화면으로 돌아갑니다.',
        '⚠️',
        () => window.location.reload()
      );
    }
  }

  async getBestProgress(studentId) {
    if (!studentId || studentId === '교사') return null;
    const local = this.loadProgress(studentId);
    let server = null;
    let deletedAt = 0;
    try {
      const headers = {};
      if (this.playerData && this.playerData.studentAuthToken) {
        headers['x-student-token'] = this.playerData.studentAuthToken;
      }
      if (this.playerData && this.playerData.teacherToken) {
        headers['x-teacher-token'] = this.playerData.teacherToken;
      }
      const res = await fetch(`/api/load-progress?studentId=${encodeURIComponent(studentId)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success) {
          server = data.progress;
          deletedAt = data.deletedAt || 0;
        }
      }
    } catch (e) {
      console.warn('[Storage] Server progress fetch failed:', e);
    }

    // 교사가 서버에서 삭제(초기화)한 경우: 브라우저 localStorage의 옛날 데이터로 부활하지 못하도록 영구 제거
    if (deletedAt > 0) {
      const localTime = (local && local.updatedAt) || 0;
      if (deletedAt >= localTime) {
        console.log(`[Storage] 학생(${studentId}) 데이터가 교사에 의해 삭제(초기화)되었습니다. 로컬 세이브를 클리어합니다.`);
        this.clearLocalStudentData(studentId);
        return null;
      }
    }

    if (server && local) {
      const serverTime = server.updatedAt || 0;
      const localTime = local.updatedAt || 0;
      if (serverTime >= localTime) {
        try { localStorage.setItem('soongsil_save_' + studentId, JSON.stringify(server)); } catch (e) {}
        return server;
      } else {
        this.syncProgressToServer(local);
        return local;
      }
    }
    if (server) {
      try { localStorage.setItem('soongsil_save_' + studentId, JSON.stringify(server)); } catch (e) {}
      return server;
    }
    if (local) {
      this.syncProgressToServer(local);
      return local;
    }
    return null;
  }

  // =========================================================================
  // TEACHER ITEM GRANT & HANDLERS
  // =========================================================================
  onItemGranted(data) {
    if (!data) return;
    if (this.playerData && this.playerData.isTeacher) return;
    if (data.itemKey === 'gold') {
      this.addGold(data.count || 1);
    } else {
      this.addItem(data.itemKey, data.name, data.count, data.icon, data.meta);
    }
    if (!this.modalInventory.classList.contains('hidden')) {
      this.openInventory();
    }
    this.saveProgress();

    const reasonText = data.reason ? `\n\n💡 선생님 말씀: "${data.reason}"` : '';
    this.showAlertDialog(`🎁 [선생님 특별 선물 도착!]\n\n선생님께서 [${data.icon || '🎁'} ${data.name} x${data.count}개]를 지급해 주셨습니다!${reasonText}`);
  }

  setGrantCount(n) {
    const el = document.getElementById('admin-grant-count');
    if (el) el.value = n;
  }

  addGrantCount(n) {
    const el = document.getElementById('admin-grant-count');
    if (el) {
      const cur = parseInt(el.value) || 0;
      el.value = Math.max(1, Math.min(9999, cur + n));
    }
  }

  syncStatsToServer() {
    if (!this.networkManager || !this.networkManager.socket || !this.networkManager.socket.connected) return;
    if (!this.playerData) return;
    this.networkManager.socket.emit('player_stats_sync', {
      level: this.playerData.level,
      exp: this.playerData.exp,
      gold: this.playerData.gold,
      baseAtk: this.playerData.baseAtk,
      baseDef: this.playerData.baseDef,
      atk: this.playerData.atk,
      def: this.playerData.def,
      equipment: this.playerData.equipment
    });
  }

  // ========================================================
  // REAL-TIME LEADERBOARD TOP 10 (ONLINE + OFFLINE)
  // ========================================================
  formatClassBadgeHtml(studentId) {
    const sid = String(studentId || '').trim();
    if (/^\d{5}$/.test(sid)) {
      const grade = Number(sid[0]);
      const cls = Number(sid.slice(1, 3));
      const clsStyle = (cls >= 1 && cls <= 6) ? `cls-${cls}` : '';
      return `<span class="lb-class-badge ${clsStyle}">${grade}-${cls}반</span>`;
    }
    return sid ? `<span class="lb-class-badge">${this.escapeHtml(sid)}</span>` : '';
  }

  openLeaderboard(initialTab = null) {
    const modal = document.getElementById('modal-leaderboard');
    if (!modal) return;

    const validTabs = ['personal', 'class', 'acid_rain', 'uphill'];
    if (initialTab && validTabs.includes(initialTab)) {
      this._leaderboardTab = initialTab;
    } else if (!this._leaderboardTab || !validTabs.includes(this._leaderboardTab)) {
      this._leaderboardTab = 'personal';
    }

    if (!this._leaderboardTabsBound) {
      this._leaderboardTabsBound = true;
      for (const tabKey of validTabs) {
        const btn = document.getElementById(`btn-lb-tab-${tabKey}`);
        if (btn) {
          btn.addEventListener('click', () => {
            this._leaderboardTab = tabKey;
            if (window.AudioManager) window.AudioManager.playSelect();
            this.syncLeaderboardTabButtons();
            this.renderLeaderboardActiveTab();
          });
        }
      }
    }
    this.syncLeaderboardTabButtons();

    if (window.AudioManager) window.AudioManager.playSelect();

    const listEl = document.getElementById('leaderboard-list-container');
    if (listEl) {
      listEl.innerHTML = '<div style="text-align:center; padding:24px; color:#94a3b8;">⏳ 랭킹 데이터를 불러오는 중...</div>';
    }

    if (this._leaderboardTab === 'acid_rain' || this._leaderboardTab === 'uphill') {
      this.renderLeaderboardActiveTab();
    }

    if (this.networkManager && this.networkManager.socket && this.networkManager.socket.connected) {
      this.syncStatsToServer();
      this.networkManager.socket.emit('get_leaderboard');
    } else if (!this.playerData.isTeacher) {
      this.onLeaderboardData({
        list: [{
          name: this.playerData.name,
          studentId: this.playerData.studentId,
          level: this.playerData.level || 1,
          exp: this.playerData.exp || 0,
          gold: this.playerData.gold || 0,
          atk: this.playerData.atk || 10,
          def: this.playerData.def || 2,
          isOnline: true
        }],
        myRank: 1,
        totalCount: 1
      });
    } else {
      this.onLeaderboardData({ list: [], myRank: -1, totalCount: 0 });
    }

    modal.classList.remove('hidden');
  }

  syncLeaderboardTabButtons() {
    const validTabs = ['personal', 'class', 'acid_rain', 'uphill'];
    const tab = validTabs.includes(this._leaderboardTab) ? this._leaderboardTab : 'personal';
    for (const k of validTabs) {
      const btn = document.getElementById(`btn-lb-tab-${k}`);
      if (btn) btn.classList.toggle('active', tab === k);
    }
  }

  onLeaderboardData(payload) {
    this._lastLeaderboardPayload = payload || { list: [], classRanking: [], myRank: -1, totalCount: 0 };
    if (payload && payload.dailyChampions) {
      this.dailyChatChampions = payload.dailyChampions;
    }
    if (this._leaderboardTab === 'personal' || this._leaderboardTab === 'class') {
      this.renderLeaderboardActiveTab();
    }
  }

  renderLeaderboardActiveTab() {
    const payload = this._lastLeaderboardPayload;
    if (this._leaderboardTab === 'class') {
      if (payload) this.renderClassLeaderboard(payload);
    } else if (this._leaderboardTab === 'acid_rain') {
      this.renderMinigameLeaderboardTab('acid_rain');
    } else if (this._leaderboardTab === 'uphill') {
      this.renderMinigameLeaderboardTab('uphill');
    } else {
      if (payload) this.renderPersonalLeaderboard(payload);
    }
  }

  async renderMinigameLeaderboardTab(mode) {
    const listEl = document.getElementById('leaderboard-list-container');
    if (!listEl) return;

    const isAcid = mode === 'acid_rain';
    const endpoint = isAcid ? '/api/acid-rain-leaderboard' : '/api/uphill-leaderboard';
    const emptyMsg = isAcid ? '아직 산성비 기록이 없습니다.' : '아직 등교 러시 기록이 없습니다.';
    const metricTitle = isAcid ? '최고 점수' : '최단 완주';

    listEl.innerHTML = '<div style="text-align:center; padding:24px; color:#94a3b8;">⏳ 랭킹 데이터를 불러오는 중...</div>';

    try {
      const mySid = String((this.playerData && this.playerData.studentId) || '').trim();
      const res = await fetch(`${endpoint}?studentId=${encodeURIComponent(mySid)}`);
      const data = await res.json().catch(() => null);
      if (this._leaderboardTab !== mode) return;
      if (!res.ok || !data || !data.success) {
        listEl.innerHTML = `<div style="text-align:center; padding:24px; color:#94a3b8;">${emptyMsg}</div>`;
        return;
      }

      const list = Array.isArray(data.list) ? data.list.slice(0, 10) : [];
      if (list.length === 0) {
        const championBannerHtml = this.renderDailyChampionsBanner(this._lastLeaderboardPayload && this._lastLeaderboardPayload.dailyChampions);
        listEl.innerHTML = `<div style="text-align:center; padding:24px; color:#94a3b8;">${emptyMsg}</div>${championBannerHtml}`;
        return;
      }

      const fmtMetric = (entry) => {
        if (isAcid) return `${(Number(entry.bestScore) || 0).toLocaleString()}점`;
        const ms = Number(entry.bestMs) || 0;
        return ms > 0 ? `${(ms / 1000).toFixed(2)}초` : '-';
      };

      const isEntryMe = (entry) => !this.playerData.isTeacher && (
        mySid ? String(entry.studentId || '').trim() === mySid : (entry.name && entry.name === this.playerData.name)
      );

      const podiumOrder = [
        { idx: 1, rankNum: 2, medalHtml: '<span class="lb-medal-pill lb-medal-2">🥈 2위</span>', sheenHtml: '<div class="lb-sheen-silver"></div>' },
        { idx: 0, rankNum: 1, medalHtml: '<span class="lb-medal-pill lb-medal-1"><span class="lb-crown-float">👑</span> 1위</span>', sheenHtml: '<div class="lb-sheen-gold"></div>' },
        { idx: 2, rankNum: 3, medalHtml: '<span class="lb-medal-pill lb-medal-3">🥉 3위</span>', sheenHtml: '<div class="lb-sheen-bronze"></div>' }
      ];

      const podiumHtml = podiumOrder.map((cfg) => {
        const entry = list[cfg.idx];
        if (!entry) return `<div class="lb-podium-card empty-slot">${cfg.rankNum}위 공석</div>`;
        const isMe = isEntryMe(entry);
        const isOnline = entry.isOnline !== false;
        const isFirst = cfg.rankNum === 1;
        const safeName = this.escapeHtml(entry.name || '학생');
        const clsBadge = this.formatClassBadgeHtml(entry.studentId);
        return `
          <div class="lb-podium-card rank-${cfg.rankNum}${isMe ? ' is-me' : ''}">
            ${cfg.sheenHtml}
            <div class="lb-podium-top">${cfg.medalHtml}${clsBadge}</div>
            <div class="lb-podium-name">
              ${isFirst ? '<span class="lb-sparkle-a">✦</span>' : ''}
              <span>${isOnline ? '🟢' : '⚫'} ${safeName}</span>
              ${isFirst ? '<span class="lb-sparkle-b">✦</span>' : ''}
              ${isMe ? '<span class="lb-me-tag">나</span>' : ''}
            </div>
            <div class="lb-podium-lv">Lv.${entry.level || 1}</div>
            <div class="lb-podium-stats">${metricTitle} ${fmtMetric(entry)}</div>
          </div>
        `;
      }).join('');

      const restCards = list.slice(3).map((entry, idx) => {
        const rankNum = idx + 4;
        const isMe = isEntryMe(entry);
        const isOnline = entry.isOnline !== false;
        const safeName = this.escapeHtml(entry.name || '학생');
        const clsBadge = this.formatClassBadgeHtml(entry.studentId);
        return `
          <div class="lb-rest-card${isOnline ? '' : ' offline'}${isMe ? ' is-me' : ''}">
            <div class="lb-rest-left">
              <span class="lb-rank-num">${rankNum}위</span>
              <span>${isOnline ? '🟢' : '⚫'}</span>
              <span class="lb-rest-name">${safeName}</span>
              ${clsBadge}
              ${isMe ? '<span class="lb-me-tag">나</span>' : ''}
            </div>
            <div class="lb-rest-right">
              <span class="lb-rest-lv">Lv.${entry.level || 1}</span>
              <span class="lb-rest-combat">${fmtMetric(entry)}</span>
            </div>
          </div>
        `;
      });

      const totalCount = Number(data.totalCount) || list.length;
      const myRank = Number(data.myRank) || -1;
      const myVal = isAcid
        ? `${(Number(data.myBestScore) || (this.playerData && Number(this.playerData.acidRainBestScore)) || 0).toLocaleString()}점`
        : ((Number(data.myBestMs) || (this.playerData && Number(this.playerData.uphillBestTime)) || 0) > 0
          ? `${((Number(data.myBestMs) || Number(this.playerData.uphillBestTime)) / 1000).toFixed(2)}초`
          : '-');
      const rankLabel = this.playerData.isTeacher
        ? '👩‍🏫 교사 (순위 제외)'
        : (myRank > 0 ? `📍 내 순위 ${myRank}위` : '📍 기록 없음');

      restCards.push(`
        <div class="lb-myrank-card">
          <div class="lb-rest-left">
            <span class="lb-myrank-title">${rankLabel}</span>
            <span class="lb-myrank-total">/ ${totalCount}명</span>
          </div>
          <div class="lb-rest-right">
            <span class="lb-rest-combat">${metricTitle} ${myVal}</span>
          </div>
        </div>
      `);

      const championBannerHtml = this.renderDailyChampionsBanner(this._lastLeaderboardPayload && this._lastLeaderboardPayload.dailyChampions);
      listEl.innerHTML = `
        <div class="lb-podium-grid">${podiumHtml}</div>
        <div class="lb-rest-grid">${restCards.join('')}</div>
        ${championBannerHtml}
      `;
    } catch (_) {
      listEl.innerHTML = `<div style="text-align:center; padding:24px; color:#94a3b8;">${emptyMsg}</div>`;
    }
  }

  renderClassLeaderboard(payload) {
    const listEl = document.getElementById('leaderboard-list-container');
    if (!listEl) return;

    const classList = Array.isArray(payload && payload.classRanking) ? payload.classRanking : [];
    if (classList.length === 0) {
      listEl.innerHTML = '<div style="text-align:center; padding:24px; color:#94a3b8;">현재 등록된 학반 랭킹 데이터가 없습니다.</div>';
      return;
    }

    const mySid = String((this.playerData && this.playerData.studentId) || '').trim();
    const sidMatch = mySid.match(/^(\d)(\d{2})(\d{2})$/);
    const myClassKey = (payload && payload.myClassKey) || (sidMatch ? `${Number(sidMatch[1])}-${Number(sidMatch[2])}` : null);
    const maxAvgPower = Math.max(1, Number(classList[0] && classList[0].avgPower) || 1);

    const cardsHtml = classList.map((c) => {
      const rankNum = Number(c.rank) || 1;
      const isMine = !!(myClassKey && c.classKey === myClassKey && !(this.playerData && this.playerData.isTeacher));
      const avgPower = Number(c.avgPower) || 0;
      const avgLevel = Number(c.avgLevel) || 1;
      const pct = Math.min(100, Math.max(8, Math.round((avgPower / maxAvgPower) * 100)));
      const medal = rankNum === 1 ? '🥇' : (rankNum === 2 ? '🥈' : (rankNum === 3 ? '🥉' : `${rankNum}위`));
      const rankBadgeHtml = rankNum <= 3
        ? `<span class="lb-class-pill r${rankNum}">${medal} ${rankNum}위</span>`
        : `<span style="font-size:13px; font-weight:900; color:#94a3b8; min-width:34px; text-align:center;">${medal}</span>`;
      const barColor = rankNum === 1
        ? '#fbbf24'
        : (rankNum === 2 ? '#cbd5e1' : (rankNum === 3 ? '#fb923c' : (isMine ? '#38bdf8' : '#34d399')));
      const powerColor = rankNum === 1
        ? '#fbbf24'
        : (rankNum === 2 ? '#e2e8f0' : (rankNum === 3 ? '#fdba74' : '#f8fafc'));

      return `
        <div class="lb-class-card${rankNum <= 3 ? ` rank-${rankNum}` : ''}${isMine ? ' is-mine' : ''}">
          <div class="lb-class-row-top">
            <div class="lb-class-left">
              ${rankBadgeHtml}
              <span class="lb-class-name">${this.escapeHtml(c.label || c.shortLabel || '')}</span>
              ${isMine ? '<span class="lb-class-mine-tag">우리 반</span>' : ''}
              <span class="lb-class-meta">· ${Number(c.memberCount) || 0}명 · 평균 Lv.${avgLevel.toFixed(1)}</span>
            </div>
            <div class="lb-class-right">
              <span>평균 전투력</span>
              <span class="lb-class-power" style="color:${powerColor};">${avgPower.toFixed(1)}</span>
            </div>
          </div>
          <div class="lb-class-bar-track">
            <div class="lb-class-bar-fill" style="width:${pct}%; background:${barColor};"></div>
          </div>
        </div>
      `;
    }).join('');

    const championBannerHtml = this.renderDailyChampionsBanner(payload && payload.dailyChampions);
    listEl.innerHTML = `<div class="lb-class-list">${cardsHtml}</div>${championBannerHtml}`;
  }

  renderPersonalLeaderboard(payload) {
    const listEl = document.getElementById('leaderboard-list-container');
    if (!listEl) return;

    const list = Array.isArray(payload) ? payload : (payload && Array.isArray(payload.list) ? payload.list : []);
    const totalCount = (payload && typeof payload.totalCount === 'number') ? payload.totalCount : list.length;

    if (list.length === 0) {
      listEl.innerHTML = '<div style="text-align:center; padding:24px; color:#94a3b8;">현재 등록된 학생 랭킹 데이터가 없습니다.</div>';
      return;
    }

    const top10 = list.slice(0, 10);
    const mySid = String(this.playerData.studentId || '').trim();
    const isEntryMe = (entry) => !this.playerData.isTeacher && (
      mySid ? String(entry.studentId || '').trim() === mySid : (entry.name && entry.name === this.playerData.name)
    );

    let myRank = (payload && typeof payload.myRank === 'number') ? payload.myRank : -1;
    if (myRank <= 0) {
      const idxInTop = top10.findIndex(isEntryMe);
      if (idxInTop >= 0) myRank = idxInTop + 1;
    }

    const podiumOrder = [
      { idx: 1, rankNum: 2, medalHtml: '<span class="lb-medal-pill lb-medal-2">🥈 2위</span>', sheenHtml: '<div class="lb-sheen-silver"></div>' },
      { idx: 0, rankNum: 1, medalHtml: '<span class="lb-medal-pill lb-medal-1"><span class="lb-crown-float">👑</span> 1위</span>', sheenHtml: '<div class="lb-sheen-gold"></div>' },
      { idx: 2, rankNum: 3, medalHtml: '<span class="lb-medal-pill lb-medal-3">🥉 3위</span>', sheenHtml: '<div class="lb-sheen-bronze"></div>' }
    ];

    const podiumHtml = podiumOrder.map((cfg) => {
      const entry = top10[cfg.idx];
      if (!entry) {
        return `<div class="lb-podium-card empty-slot">${cfg.rankNum}위 공석</div>`;
      }
      const isMe = isEntryMe(entry);
      const isOnline = entry.isOnline !== false;
      const isFirst = cfg.rankNum === 1;
      const atkVal = Number.isFinite(Number(entry.atk)) ? Number(entry.atk) : (10 + Math.max(0, (entry.level || 1) - 1));
      const defVal = Number.isFinite(Number(entry.def)) ? Number(entry.def) : (2 + Math.max(0, (entry.level || 1) - 1));
      const powerVal = atkVal + defVal;
      const safeName = this.escapeHtml(entry.name || '학생');
      const clsBadge = this.formatClassBadgeHtml(entry.studentId);

      return `
        <div class="lb-podium-card rank-${cfg.rankNum}${isMe ? ' is-me' : ''}">
          ${cfg.sheenHtml}
          <div class="lb-podium-top">
            ${cfg.medalHtml}
            ${clsBadge}
          </div>
          <div class="lb-podium-name">
            ${isFirst ? '<span class="lb-sparkle-a">✦</span>' : ''}
            <span>${isOnline ? '🟢' : '⚫'} ${safeName}</span>
            ${isFirst ? '<span class="lb-sparkle-b">✦</span>' : ''}
            ${isMe ? '<span class="lb-me-tag">나</span>' : ''}
          </div>
          <div class="lb-podium-lv">Lv.${entry.level || 1}</div>
          <div class="lb-podium-stats">전투력 ${powerVal}</div>
        </div>
      `;
    }).join('');

    const restCards = top10.slice(3).map((entry, idx) => {
      const rankNum = idx + 4;
      const isMe = isEntryMe(entry);
      const isOnline = entry.isOnline !== false;
      const atkVal = Number.isFinite(Number(entry.atk)) ? Number(entry.atk) : (10 + Math.max(0, (entry.level || 1) - 1));
      const defVal = Number.isFinite(Number(entry.def)) ? Number(entry.def) : (2 + Math.max(0, (entry.level || 1) - 1));
      const powerVal = atkVal + defVal;
      const safeName = this.escapeHtml(entry.name || '학생');
      const clsBadge = this.formatClassBadgeHtml(entry.studentId);

      return `
        <div class="lb-rest-card${isOnline ? '' : ' offline'}${isMe ? ' is-me' : ''}">
          <div class="lb-rest-left">
            <span class="lb-rank-num">${rankNum}위</span>
            <span>${isOnline ? '🟢' : '⚫'}</span>
            <span class="lb-rest-name">${safeName}</span>
            ${clsBadge}
            ${isMe ? '<span class="lb-me-tag">나</span>' : ''}
          </div>
          <div class="lb-rest-right">
            <span class="lb-rest-lv">Lv.${entry.level || 1}</span>
            <span class="lb-rest-combat">전투력 ${powerVal}</span>
          </div>
        </div>
      `;
    });

    // 8th slot in the 4x2 grid: My Rank Card
    let myRankLeftHtml = '';
    let myRankRightHtml = '';
    if (this.playerData.isTeacher) {
      myRankLeftHtml = `<span class="lb-myrank-title">👩‍🏫 교사 (순위 제외)</span>`;
      myRankRightHtml = `<span class="lb-myrank-total">전체 ${totalCount}명</span>`;
    } else {
      const inTop10 = myRank > 0 && myRank <= 10;
      const rankLabel = inTop10
        ? `🏆 TOP 10 (${myRank}위)`
        : (myRank > 0 ? `📍 내 순위 ${myRank}위` : '📍 순위권 밖');
      const myPower = (this.playerData.atk || 10) + (this.playerData.def || 2);
      myRankLeftHtml = `
        <span class="lb-myrank-title">${rankLabel}</span>
        <span class="lb-myrank-total">/ ${totalCount}명</span>
      `;
      myRankRightHtml = `
        <span class="lb-rest-lv">Lv.${this.playerData.level || 1}</span>
        <span class="lb-rest-combat">전투력 ${myPower}</span>
      `;
    }
    restCards.push(`
      <div class="lb-myrank-card">
        <div class="lb-rest-left">${myRankLeftHtml}</div>
        <div class="lb-rest-right">${myRankRightHtml}</div>
      </div>
    `);

    const championBannerHtml = this.renderDailyChampionsBanner(payload && payload.dailyChampions);

    listEl.innerHTML = `
      <div class="lb-podium-grid">${podiumHtml}</div>
      <div class="lb-rest-grid">${restCards.join('')}</div>
      ${championBannerHtml}
    `;
  }

  renderDailyChampionsBanner(dailyChampions) {
    const dc = dailyChampions || this.dailyChatChampions;
    if (!dc) return '';
    const srvName = dc.serverRank1 && dc.serverRank1.name ? this.escapeHtml(dc.serverRank1.name) : '공석';
    const arName = dc.acidRainRank1 && dc.acidRainRank1.name ? this.escapeHtml(dc.acidRainRank1.name) : '공석';
    const arScore = dc.acidRainRank1 && dc.acidRainRank1.bestScore ? ` (${Number(dc.acidRainRank1.bestScore).toLocaleString()}점)` : '';
    const upName = dc.uphillRank1 && dc.uphillRank1.name ? this.escapeHtml(dc.uphillRank1.name) : '공석';
    const clsName = dc.classRank1 && (dc.classRank1.label || dc.classRank1.shortLabel) ? this.escapeHtml(dc.classRank1.label || dc.classRank1.shortLabel) : '공석';
    const cycleLabel = dc.cycleKey ? this.escapeHtml(dc.cycleKey) : '';

    return `
      <div style="margin-top: 10px; padding: 9px 12px; border-radius: 10px; background: rgba(15, 23, 42, 0.78); border: 1.5px solid #334155; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; font-size: 11.5px;">
        <span style="color: #cbd5e1; font-weight: 800;">💬 매일 08:00 챔피언${cycleLabel ? ` (${cycleLabel})` : ''}</span>
        <span style="display: inline-flex; flex-wrap: wrap; gap: 10px; color: #e2e8f0; font-weight: 700;">
          <span>👑 학반 1위: <b style="color:#fbbf24;">${clsName}</b></span>
          <span>🔥 서버 1위: <b style="color:#fb923c;">${srvName}</b></span>
          <span>⚡ 산성비 1위: <b style="color:#38bdf8;">${arName}${arScore}</b></span>
          <span>🌈 등교 1위: <b style="color:#c084fc;">${upName}</b></span>
        </span>
      </div>
    `;
  }

  selectGrantTarget(socketId) {
    const sel = document.getElementById('admin-grant-target');
    if (sel) {
      sel.value = socketId;
      sel.focus();
    }
    const reasonInput = document.getElementById('admin-grant-reason');
    if (reasonInput) reasonInput.focus();
  }

  // =========================================================================
  // 🏷️ PLAYER NAME & TITLE DISPLAY HELPER
  // =========================================================================
  updatePlayerNameDisplay() {
    const removedEggTitles = ['🚌 숭실 축구부 버스 우수 승객', '🚌 숭실 통학버스 우수 승객', '⚡ 찌릿찌릿 썬더볼트', '📚 지혜의 탐구자', 'title_wisdom_seeker'];
    if (removedEggTitles.includes(this.playerData.equippedTitle)) {
      this.playerData.equippedTitle = null;
    }
    if (Array.isArray(this.playerData.titles)) {
      this.playerData.titles = this.playerData.titles.filter(t => !removedEggTitles.includes(t));
    }
    const title = this.playerData.equippedTitle;
    const name = this.playerData.name || '학생';
    const fullDisplayName = title ? `[${title}] ${name}` : name;
        const jobBadge = document.getElementById('hud-job-badge');
    if (jobBadge) {
      if (this.playerData.job) {
        const jobDef = this.JOB_PASSIVE_DEFINITIONS ? this.JOB_PASSIVE_DEFINITIONS.find(j => j.id === this.playerData.job || j.legacyId === this.playerData.job) : null;
        jobBadge.style.display = 'inline-block';
        jobBadge.innerText = jobDef ? `${jobDef.icon} ${jobDef.name}` : `직업: ${this.playerData.job}`;
      } else {
        jobBadge.style.display = 'none';
      }
    }
    if (this.hudName) {
      this.hudName.innerText = fullDisplayName;
    }
    if (this.engine && this.engine.player) {
      this.engine.player.name = name;
      this.engine.player.equippedTitle = title;
    }
    this.updateQuestTracker();
  }

  // =========================================================================

  // 🏪 매점 (CANTEEN STORE) - 아이템 및 장비 매각 시스템
  // =========================================================================
  openStoreModal() {
    const modal = document.getElementById('modal-store');
    if (!modal) return;

    this.storeMode = this.storeMode || 'buy';
    this.currentStoreTab = this.currentStoreTab || 'all';

    const btnBuy = document.getElementById('btn-store-mode-buy');
    const btnSell = document.getElementById('btn-store-mode-sell');
    const tabContainer = document.getElementById('store-tab-container');
    const tipText = document.getElementById('store-mode-tip');

    const updateModeUI = () => {
      if (this.storeMode === 'buy') {
        if (btnBuy) btnBuy.classList.add('active');
        if (btnSell) btnSell.classList.remove('active');
        if (tabContainer) tabContainer.style.display = 'none';
        if (tipText) tipText.innerText = '';
      } else {
        if (btnBuy) btnBuy.classList.remove('active');
        if (btnSell) btnSell.classList.add('active');
        if (tabContainer) tabContainer.style.display = 'flex';
        if (tipText) tipText.innerText = '💡 착용 중인 장비 및 소비품(물약/주문서)은 매각할 수 없습니다.';
      }
    };

    updateModeUI();
    this.renderStoreModal();
    modal.classList.remove('hidden');

    if (!this._storeTabsInitialized) {
      this._storeTabsInitialized = true;

      if (btnBuy) {
        btnBuy.addEventListener('click', () => {
          this.storeMode = 'buy';
          updateModeUI();
          this.renderStoreModal();
        });
      }

      if (btnSell) {
        btnSell.addEventListener('click', () => {
          this.storeMode = 'sell';
          updateModeUI();
          this.renderStoreModal();
        });
      }

      if (tabContainer) {
        tabContainer.querySelectorAll('.inv-tab-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            tabContainer.querySelectorAll('.inv-tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            this.currentStoreTab = btn.dataset.tab;
            this.renderStoreModal();
          });
        });
      }
      const btnCloseX = document.getElementById('btn-close-store-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
      const btnClose = document.getElementById('btn-close-store');
      if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));
    }
  }

  buyStoreItem(itemDef, quantity = 1) {
    const playerLv = Math.max(1, Number(this.playerData && this.playerData.level) || 1);
    if (!this.playerData.isTeacher && itemDef.requiredLevel && playerLv < itemDef.requiredLevel) {
      this.showToast(`🔒 Lv.${itemDef.requiredLevel} 이상부터 구매할 수 있습니다! (현재: Lv.${playerLv})`, 'warning');
      return;
    }

    const unitPrice = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
      ? window.CampusWeather.getDiscountedPrice(itemDef.price)
      : itemDef.price;
    const totalCost = unitPrice * quantity;
    const currentGold = this.playerData.gold || 0;

    if (currentGold < totalCost) {
      this.showToast(`골드가 부족합니다! (필요: ${totalCost} G / 보유: ${currentGold} G)`, 'warning');
      return;
    }

    if (typeof this.canUseAuthoritativeServerApi === 'function' && this.canUseAuthoritativeServerApi()) {
      this._buyStoreItemOnServer(itemDef, quantity);
      return;
    }

    this.playerData.gold -= totalCost;
    const catalogItem = (window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[itemDef.id]) || {};
    const meta = { ...(catalogItem.meta || {}), ...(itemDef.meta || {}) };

    this.addItem(itemDef.id, itemDef.name, quantity, itemDef.icon, meta);

    if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    const goldDisplay = document.getElementById('store-gold-display');
    if (goldDisplay) goldDisplay.innerText = `${this.playerData.gold} G`;
    const invGoldDisplay = document.getElementById('inv-gold-display');
    if (invGoldDisplay) invGoldDisplay.innerText = `${this.playerData.gold} G`;

    this.showToast(`🛍️ [매점 구매 완료] ${itemDef.name} x${quantity}개 획득! (-${totalCost} G)`, 'success');
    this.saveProgress();
    this.renderStoreModal();

    const modalInv = document.getElementById('modal-inventory');
    if (modalInv && !modalInv.classList.contains('hidden')) {
      this.openInventory();
    }
  }

  async _buyStoreItemOnServer(itemDef, quantity = 1) {
    if (this._storeTxnBusy) return;
    this._storeTxnBusy = true;
    try {
      await this.flushProgressSync();
      const res = await fetch('/api/store/buy', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: this.playerData.studentId,
          itemId: itemDef.id,
          quantity
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '매점 구매 검증에 실패했습니다.', 'warning');
        return;
      }
      this.applyAuthoritativeServerState(data);
      const goldDisplay = document.getElementById('store-gold-display');
      if (goldDisplay) goldDisplay.innerText = `${this.playerData.gold} G`;
      const invGoldDisplay = document.getElementById('inv-gold-display');
      if (invGoldDisplay) invGoldDisplay.innerText = `${this.playerData.gold} G`;

      this.showToast(`🛍️ [매점 구매 완료] ${itemDef.name} x${quantity}개 획득! (-${data.totalCost} G)`, 'success');
      this.renderStoreModal();
      const modalInv = document.getElementById('modal-inventory');
      if (modalInv && !modalInv.classList.contains('hidden')) {
        this.openInventory();
      }
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 구매를 완료하지 못했습니다.', 'error');
    } finally {
      this._storeTxnBusy = false;
    }
  }

  getItemSellPrice(itemId) {
    let basePrice = 1;
    if (this.ITEM_SELL_PRICES && this.ITEM_SELL_PRICES[itemId] !== undefined) {
      basePrice = this.ITEM_SELL_PRICES[itemId];
    } else if (itemId.startsWith('equip_bronze')) basePrice = 10;
    else if (itemId.startsWith('equip_leather')) basePrice = 8;
    else if (itemId.startsWith('equip_wood')) basePrice = 3;
    else if (itemId.startsWith('item_')) basePrice = 2;

    return basePrice;
  }

  renderStoreModal() {
    const goldDisplay = document.getElementById('store-gold-display');
    if (goldDisplay) goldDisplay.innerText = `${this.playerData.gold} G`;

    const listContainer = document.getElementById('store-items-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    // =========================================================
    // 1. 매점 구매 모드 (BUY)
    // =========================================================
    if (this.storeMode === 'buy') {
      const currentGold = this.playerData.gold || 0;
      const playerLv = Math.max(1, Number(this.playerData && this.playerData.level) || 1);
      const inv = this.playerData.inventory || [];

      const isAutumnDiscount = !!(window.CampusWeather && typeof window.CampusWeather.isDiscountActive === 'function' && window.CampusWeather.isDiscountActive());
      STORE_BUY_ITEMS.forEach(item => {
        const ownedItem = inv.find(i => i.item === item.id);
        const ownedCount = ownedItem ? ownedItem.count : 0;
        const unitPrice = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
          ? window.CampusWeather.getDiscountedPrice(item.price)
          : item.price;
        const isLevelLocked = !this.playerData.isTeacher && !!item.requiredLevel && playerLv < item.requiredLevel;
        const canBuy1 = !isLevelLocked && currentGold >= unitPrice;
        const canBuy5 = !isLevelLocked && currentGold >= (unitPrice * 5);

        const potionCss = item.id === 'item_red_potion'
          ? 'icon-red-potion'
          : (item.id === 'item_orange_potion'
            ? 'icon-orange-potion'
            : (item.id === 'item_clear_potion'
              ? 'icon-clear-potion'
              : (item.id === 'item_green_potion' ? 'icon-green-potion' : '')));
        const itemIconHtml = (typeof window.renderItemIconHtml === 'function')
          ? window.renderItemIconHtml(item.id, item.icon, potionCss)
          : item.icon;
        const levelBadgeHtml = item.requiredLevel
          ? `<span style="font-size:10.5px; font-weight:700; padding:2px 6px; border-radius:4px; ${isLevelLocked ? 'background:rgba(239,68,68,0.2); color:#fca5a5; border:1px solid rgba(239,68,68,0.45);' : 'background:#334155; color:#cbd5e1;'}">${isLevelLocked ? `🔒 Lv.${item.requiredLevel}+` : `Lv.${item.requiredLevel}+`}</span>`
          : '';

        const card = document.createElement('div');
        card.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: ${isLevelLocked ? 'rgba(30, 41, 59, 0.55)' : '#1e293b'};
          border: 1.5px solid ${isLevelLocked ? '#475569' : '#334155'};
          border-radius: 8px;
          padding: 10px 14px;
          transition: border-color 0.15s;
        `;

        card.innerHTML = `
          <div style="display:flex; align-items:center; gap: 12px;">
            <div style="font-size: 28px; line-height: 1;">${itemIconHtml}</div>
            <div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                <span style="font-weight: 800; font-size: 14px; color: ${isLevelLocked ? '#94a3b8' : '#f8fafc'};">${item.name}</span>
                <span style="font-size:10.5px; font-weight:700; background:${item.badgeColor}; color:#fff; padding:2px 6px; border-radius:4px;">${item.badge}</span>
                ${levelBadgeHtml}
                <span style="font-size: 11.5px; color: #94a3b8; font-weight: 600;">(보유: <b style="color:#38bdf8;">${ownedCount}</b>개)</span>
              </div>
              <div style="font-size: 11.5px; color: #94a3b8; margin-top: 2px;">${item.desc}</div>
              <div style="font-size: 12px; color: #fbbf24; font-weight: 700; margin-top: 3px;">
                개당 구매가: ${isAutumnDiscount && unitPrice < item.price ? `<s style="color:#94a3b8;">${item.price} G</s> <b>${unitPrice} G</b> <span style="color:#fb923c;">(🍁 -10%)</span>` : `<b>${unitPrice} G</b>`}
              </div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap: 6px;">
            <button class="btn-buy-1 btn-primary" ${!canBuy1 ? 'disabled style="padding: 6px 11px; font-size: 11.5px; font-weight: 700; background: #334155; border-color: #475569; color: #64748b; cursor: not-allowed;"' : 'style="padding: 6px 11px; font-size: 11.5px; font-weight: 800; background: #059669; border-color: #10b981; color: #fff; cursor: pointer;"'}>
              ${isLevelLocked ? `🔒 Lv.${item.requiredLevel} 필요` : `1개 구매 (${unitPrice}G)`}
            </button>
            <button class="btn-buy-5 btn-secondary" ${!canBuy5 ? 'disabled style="padding: 6px 11px; font-size: 11.5px; font-weight: 700; background: #1e293b; border-color: #334155; color: #475569; cursor: not-allowed;"' : 'style="padding: 6px 11px; font-size: 11.5px; font-weight: 800; border-color: #f59e0b; color: #fbbf24; cursor: pointer;"'}>
              5개 구매 (${unitPrice * 5}G)
            </button>
          </div>
        `;

        const btn1 = card.querySelector('.btn-buy-1');
        if (btn1 && canBuy1) {
          btn1.addEventListener('click', () => {
            this.buyStoreItem(item, 1);
          });
        }
        const btn5 = card.querySelector('.btn-buy-5');
        if (btn5 && canBuy5) {
          btn5.addEventListener('click', () => {
            this.buyStoreItem(item, 5);
          });
        }

        listContainer.appendChild(card);
      });
      return;
    }

    // =========================================================
    // 2. 매점 매각 모드 (SELL)
    // =========================================================
    const inv = this.playerData.inventory || [];
    const equippedItemIds = new Set(
      Object.values(this.playerData.equipment || {})
        .filter(eq => eq && eq.item)
        .map(eq => eq.item)
    );

    const filtered = inv.filter(invItem => {
      const def = (window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[invItem.item]) || {};
      const type = (def.meta && def.meta.type) || (invItem.item.startsWith('equip_') ? 'equipment' : 'material');

      // 소비품(물약, 주문서 등) 및 작동권/퀘스트 아이템은 매점 매각 금지
      if (type === 'consumable' || type === 'quest' || invItem.type === 'quest' || invItem.isQuestItem || invItem.item.includes('potion') || invItem.item.includes('scroll') || invItem.item.includes('elixir') || invItem.item === 'equip_elevator_pass' || invItem.item === 'equip_vintage_armband' || def.meta?.isQuestItem || this.getItemSellPrice(invItem.item) <= 0) {
        return false;
      }

      if (this.currentStoreTab === 'all') return true;
      if (this.currentStoreTab === 'equipment') return type === 'equipment' || invItem.item.startsWith('equip_');
      if (this.currentStoreTab === 'material') return type === 'material' || (!invItem.item.startsWith('equip_'));
      return true;
    });

    if (filtered.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align:center; padding: 36px 12px; color: #64748b;">
          <div style="font-size: 32px; margin-bottom: 6px;">📦</div>
          <div style="font-size: 13.5px; font-weight:700;">해당 분류에 판매 가능한 아이템이 없습니다.</div>
          <div style="font-size: 11.5px; margin-top: 4px;">퀴즈를 풀거나 몬스터를 사냥하여 재료와 장비를 획득해보세요!</div>
        </div>
      `;
      return;
    }

    filtered.forEach(invItem => {
      const def = (window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[invItem.item]) || {};
      const icon = def.icon || invItem.icon || '📦';
      const name = def.name || invItem.name || invItem.item;
      const isEquipped = equippedItemIds.has(invItem.item);
      const unitPrice = this.getItemSellPrice(invItem.item);
      const count = invItem.count || 1;
      const isStackable = count > 1;

      const itemCard = document.createElement('div');
      itemCard.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: ${isEquipped ? 'rgba(30, 41, 59, 0.5)' : '#1e293b'};
        border: 1.5px solid ${isEquipped ? '#475569' : '#334155'};
        border-radius: 8px;
        padding: 8px 12px;
        transition: border-color 0.15s;
      `;

      itemCard.innerHTML = `
        <div style="display:flex; align-items:center; gap: 10px;">
          <div style="font-size: 26px; line-height: 1;">${icon}</div>
          <div>
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-weight: 800; font-size: 13.5px; color: ${isEquipped ? '#94a3b8' : '#f8fafc'};">${name}</span>
              ${isEquipped ? '<span style="font-size:10.5px; font-weight:700; background:#0284c7; color:#fff; padding:2px 6px; border-radius:4px;">🛡️ 착용 중</span>' : ''}
              <span style="font-size: 12px; color: #38bdf8; font-weight: 700;">x${count}</span>
            </div>
            <div style="font-size: 11.5px; color: #fbbf24; margin-top: 2px;">
              개당 판매가: <b>${unitPrice} G</b> ${isStackable ? `<span style="color:#94a3b8;">(전체: ${unitPrice * count} G)</span>` : ''}
            </div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap: 6px;">
          ${isEquipped ? `
            <button disabled style="padding: 6px 12px; font-size: 11.5px; font-weight: 700; background: #334155; color: #64748b; border: 1px solid #475569; border-radius: 6px; cursor: not-allowed;">
              착용 중
            </button>
          ` : `
            ${isStackable ? `
              <button class="btn-sell-one btn-secondary" style="padding: 5px 10px; font-size: 11.5px; font-weight: 700; border-color: #f59e0b; color: #fef08a;">
                1개 판매 (+${unitPrice}G)
              </button>
              <button class="btn-sell-all btn-primary" style="padding: 5px 10px; font-size: 11.5px; font-weight: 800; background: #d97706; border-color: #b45309;">
                전체 판매 (+${unitPrice * count}G)
              </button>
            ` : `
              <button class="btn-sell-one btn-primary" style="padding: 6px 12px; font-size: 12px; font-weight: 800; background: #d97706; border-color: #b45309;">
                판매 (+${unitPrice}G)
              </button>
            `}
          `}
        </div>
      `;

      if (!isEquipped) {
        const btnOne = itemCard.querySelector('.btn-sell-one');
        if (btnOne) {
          btnOne.addEventListener('click', () => {
            this.sellItem(invItem.item, 1, name, unitPrice);
          });
        }
        const btnAll = itemCard.querySelector('.btn-sell-all');
        if (btnAll) {
          btnAll.addEventListener('click', () => {
            this.sellItem(invItem.item, count, name, unitPrice * count);
          });
        }
      }

      listContainer.appendChild(itemCard);
    });
  }

  sellItem(itemId, count, itemName, totalGold) {
    const def = (window.ALL_GAME_ITEMS && window.ALL_GAME_ITEMS[itemId]) || {};
    const type = (def.meta && def.meta.type) || '';
    if (itemId === 'equip_vintage_armband' || itemId === 'equip_elevator_pass' || this.getItemSellPrice(itemId) <= 0) {
      this.showToast('이 유물/특수 아이템은 매점에서 매각할 수 없습니다!', 'warning');
      return;
    }
    if (type === 'consumable' || itemId.includes('potion') || itemId.includes('scroll') || itemId.includes('elixir')) {
      this.showToast('소비품(물약 및 주문서)은 매점에서 매각할 수 없습니다!', 'warning');
      return;
    }

    const existing = (this.playerData.inventory || []).find(i => i.item === itemId);
    if (!existing || existing.count < count) {
      this.showToast('보유 수량이 부족합니다.', 'error');
      return;
    }

    const equippedItemIds = new Set(
      Object.values(this.playerData.equipment || {})
        .filter(eq => eq && eq.item)
        .map(eq => eq.item)
    );
    if (equippedItemIds.has(itemId)) {
      this.showToast('착용 중인 장비는 판매할 수 없습니다!', 'warning');
      return;
    }

    if (typeof this.canUseAuthoritativeServerApi === 'function' && this.canUseAuthoritativeServerApi()) {
      this._sellItemOnServer(itemId, count, itemName);
      return;
    }

    this.removeItem(itemId, count);
    this.playerData.gold = (this.playerData.gold || 0) + totalGold;
    if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    const invGoldDisplay = document.getElementById('inv-gold-display');
    if (invGoldDisplay) invGoldDisplay.innerText = `${this.playerData.gold} G`;

    this.showToast(`🪙 ${itemName} x${count}개 매각 완료! (+${totalGold} G)`, 'success');
    this.saveProgress();
    this.renderStoreModal();

    const modalInv = document.getElementById('modal-inventory');
    if (modalInv && !modalInv.classList.contains('hidden')) {
      this.openInventory();
    }
  }

  async _sellItemOnServer(itemId, count, itemName) {
    if (this._storeTxnBusy) return;
    this._storeTxnBusy = true;
    try {
      await this.flushProgressSync();
      const res = await fetch('/api/store/sell', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: this.playerData.studentId,
          itemId,
          count
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '매점 판매 검증에 실패했습니다.', 'warning');
        return;
      }
      this.applyAuthoritativeServerState(data);
      const invGoldDisplay = document.getElementById('inv-gold-display');
      if (invGoldDisplay) invGoldDisplay.innerText = `${this.playerData.gold} G`;

      this.showToast(`🪙 ${itemName} x${data.soldCount}개 매각 완료! (+${data.earnedGold} G)`, 'success');
      this.renderStoreModal();

      const modalInv = document.getElementById('modal-inventory');
      if (modalInv && !modalInv.classList.contains('hidden')) {
        this.openInventory();
      }
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 매각을 완료하지 못했습니다.', 'error');
    } finally {
      this._storeTxnBusy = false;
    }
  }

  // =========================================================================
  // 🏅 호칭 교환소 (TITLE EXCHANGE)
  // =========================================================================
  openTitleExchangeModal() {
    const modal = document.getElementById('modal-title-exchange');
    if (!modal) return;

    this.renderTitleExchangeModal();
    modal.classList.remove('hidden');

    if (!this._titleExchangeInitialized) {
      this._titleExchangeInitialized = true;
      const btnCloseX = document.getElementById('btn-close-title-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
      const btnClose = document.getElementById('btn-close-title');
      if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));
      const btnUnequip = document.getElementById('btn-unequip-title');
      if (btnUnequip) {
        btnUnequip.addEventListener('click', () => {
          this.unequipTitle();
        });
      }
    }
  }

  renderTitleExchangeModal() {
    const badge = document.getElementById('current-equipped-title-badge');
    const btnUnequip = document.getElementById('btn-unequip-title');
    const equipped = this.playerData.equippedTitle;

    if (badge) {
      badge.innerText = equipped ? `[${equipped}]` : '없음';
      badge.style.color = equipped ? '#fef08a' : '#94a3b8';
    }
    if (btnUnequip) {
      btnUnequip.style.display = equipped ? 'inline-block' : 'none';
    }

    const listContainer = document.getElementById('title-exchange-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    const titles = this.TITLE_DEFINITIONS || [];
    const ownedTitles = this.playerData.titles || [];

    
    // [특별 이벤트] 숭실 삼디다스 실내화 교환 카드 (호칭 카드와 100% 동일한 좌우 정렬 UI 구조)
    const hasShoes = (this.playerData.inventory || []).some(i => i && i.item === 'equip_shoes_samdidas') ||
                    (this.playerData.equipment && this.playerData.equipment.shoes && this.playerData.equipment.shoes.item === 'equip_shoes_samdidas');
    const examItem = (this.playerData.inventory || []).find(i => i && i.item === 'item_perfect_exam');
    const examCount = examItem ? examItem.count : 0;
    const evalItem = (this.playerData.inventory || []).find(i => i && i.item === 'item_eval_paper');
    const evalCount = evalItem ? evalItem.count : 0;
    const canAffordShoes = !hasShoes && (examCount >= 1 || evalCount >= 1);

    const eventCard = document.createElement('div');
    eventCard.style.cssText = `
      background: ${hasShoes ? 'rgba(30, 41, 59, 0.7)' : '#1e293b'};
      border: 2px solid ${hasShoes ? '#10b981' : '#334155'};
      border-radius: 10px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 10px;
    `;

    eventCard.innerHTML = `
      <div style="flex: 1;">
        <div style="display:flex; align-items:center; gap: 8px;">
          <span style="font-size: 16px; font-weight: 900; color: #fef08a;">👟 삼디다스 실내화</span>
          ${hasShoes ? '<span style="font-size:11px; font-weight:800; background:#059669; color:#fff; padding:2px 8px; border-radius:12px;">보유/착용 중</span>' : '<span style="font-size:11px; font-weight:800; background:#0284c7; color:#fff; padding:2px 8px; border-radius:12px;">이벤트 장비</span>'}
        </div>
        <div style="font-size: 12px; color: #cbd5e1; margin-top: 4px;">
          누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화.<br>뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다.<br><span style="color:#67e8f9; font-weight:bold;">[특수 효과] Shift 키를 누르면 3초간 자동 질주(속도 10% 증가 · 쿨타임 4초)가 가능합니다.</span>
        </div>
        ${!hasShoes ? `
          <div style="font-size: 11.5px; margin-top: 6px; color: ${canAffordShoes ? '#4ade80' : '#f87171'}; font-weight: 700;">
            필요: 💯 백점만점 시험지 1개 또는 📜 A+ 만점 수행평가지 1개 <span style="font-weight:400; color:#94a3b8;">(보유: 백점만점 시험지 ${examCount}개, A+ 만점 수행평가지 ${evalCount}개)</span>
          </div>
        ` : ''}
      </div>
      <div style="flex-shrink: 0;">
        ${hasShoes ? `
          <button class="btn-primary" disabled style="font-size: 12px; padding: 7px 16px; font-weight:800; background:#334155; border-color:#475569; color:#64748b; cursor:default;">
            보유 중
          </button>
        ` : `
          <button class="btn-exchange-shoes btn-primary" ${!canAffordShoes ? 'disabled' : ''} style="font-size: 12px; padding: 7px 16px; font-weight:800; ${!canAffordShoes ? 'background:#334155; border-color:#475569; color:#64748b; cursor:not-allowed;' : 'background:#d97706; border-color:#b45309; cursor:pointer;'}">
            교환하기
          </button>
        `}
      </div>
    `;

    const btnExchangeShoes = eventCard.querySelector('.btn-exchange-shoes');
    if (btnExchangeShoes && canAffordShoes) {
      btnExchangeShoes.addEventListener('click', () => {
        const useExam = (evalCount < 1 && examCount >= 1);
        const costItemId = useExam ? 'item_perfect_exam' : 'item_eval_paper';
        const costItemName = useExam ? '💯 백점만점 시험지' : '📜 A+ 만점 수행평가지';
        
        const doExchange = () => {
          this.removeItem(costItemId, 1);
          this.addItem('equip_shoes_samdidas', '👟 삼디다스 실내화', 1, '👟', {
            type: 'equipment',
            slot: 'shoes',
            stats: { atk: 2, def: 2, hp: 10 },
            effect: '누구나 한 번쯤 사 신어봤다는 전설의 국민 실내화. 뒤축을 살짝 꺾어 신으면 복도 끝까지 쏜살같이 질주할 수 있을 것만 같다. [특수 효과] Shift 키를 누르면 질주가 가능합니다.'
          });
          this.equipItem('equip_shoes_samdidas');
          this.updateDashButtonUI();
          if (window.AudioManager && window.AudioManager.playFanfare) {
            window.AudioManager.playFanfare();
          }
          this.showAlertDialog('🎉 [이벤트 신발 교환 완료!]\n\n[👟 삼디다스 실내화]를 획득하여 장착했습니다!\n이제 Shift 키를 누르면 가볍게 질주할 수 있습니다! 🏃💨');
          this.renderTitleExchangeModal();
        };

        if (window.RPGDialog) {
          window.RPGDialog.confirm(
            '신발 교환',
            `[${costItemName}] 1개를 소모하여 [👟 삼디다스 실내화]를 교환하시겠습니까?`,
            '👟',
            doExchange
          );
        } else if (confirm(`👟 [${costItemName}] 1개를 소모하여 [👟 삼디다스 실내화]를 교환하시겠습니까?`)) {
          doExchange();
        }
      });
    }
    listContainer.appendChild(eventCard);

    titles.forEach(t => {
      const isOwned = ownedTitles.includes(t.name);
      const isEquipped = (this.playerData.equippedTitle === t.name);

      let canAfford = false;
      let costText = '';
      let progressText = '';

      if (t.costType === 'item') {
        const myItem = (this.playerData.inventory || []).find(i => i.item === t.costItem);
        const myCount = myItem ? myItem.count : 0;
        canAfford = (myCount >= t.costAmount);
        costText = `${t.costItemName} ${t.costAmount}개`;
        progressText = `(보유: ${myCount} / ${t.costAmount})`;
      } else if (t.costType === 'gold') {
        const myGold = this.playerData.gold || 0;
        canAfford = (myGold >= t.costAmount);
        costText = `황금 ${t.costAmount} G`;
        progressText = `(보유: ${myGold} / ${t.costAmount} G)`;
      } else if (t.costType === 'quest') {
        canAfford = false;
        costText = '특별 퀘스트 달성 필요';
        if (t.id === 'title_history_bearer') {
          progressText = '(숭실역사관 4대 전시관 답사)';
        } else if (t.id === 'title_drummer') {
          progressText = '(1학년 4반 도덕 비트 20문제 완파)';
        } else if (t.id === 'title_avid_reader') {
          const visitedCount = (this.playerData.visitedBookshelves || []).length;
          progressText = `(도서관 7대 서가 완독: ${visitedCount}/7)`;
        } else if (t.id && t.id.startsWith('title_job_')) {
          progressText = '(5층 진로상담실 방탈출 & 전직)';
        } else if (t.id === 'title_centennial_guardian') {
          progressText = '(100주년 광장 백년의 대리석 수호거상 토벌)';
        } else {
          progressText = '(특별 퀘스트 달성 시 자동 지급)';
        }
      }

      const card = document.createElement('div');
      card.style.cssText = `
        background: ${isEquipped ? 'rgba(56, 189, 248, 0.12)' : (isOwned ? 'rgba(30, 41, 59, 0.7)' : '#1e293b')};
        border: 2px solid ${isEquipped ? '#38bdf8' : (isOwned ? '#10b981' : '#334155')};
        border-radius: 10px;
        padding: 12px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      `;

      card.innerHTML = `
        <div style="flex: 1;">
          <div style="display:flex; align-items:center; gap: 8px;">
            <span style="font-size: 16px; font-weight: 900; color: #fef08a;">${t.name}</span>
            ${isEquipped ? '<span style="font-size:11px; font-weight:800; background:#0284c7; color:#fff; padding:2px 8px; border-radius:12px;">착용 중</span>' : ''}
            ${isOwned && !isEquipped ? '<span style="font-size:11px; font-weight:800; background:#059669; color:#fff; padding:2px 8px; border-radius:12px;">보유 중</span>' : ''}
          </div>
          <div style="font-size: 12px; color: #cbd5e1; margin-top: 4px;">${t.desc}</div>
          ${!isOwned ? `
            <div style="font-size: 11.5px; margin-top: 6px; color: ${canAfford ? '#4ade80' : '#f87171'}; font-weight: 700;">
              필요: ${costText} <span style="font-weight:400; color:#94a3b8;">${progressText}</span>
            </div>
          ` : ''}
        </div>
        <div style="flex-shrink: 0;">
          ${isEquipped ? `
            <button class="btn-unequip-card btn-secondary" style="font-size: 12px; padding: 7px 14px; font-weight:700;">
              해제하기
            </button>
          ` : (isOwned ? `
            <button class="btn-equip-card btn-primary" style="font-size: 12px; padding: 7px 16px; font-weight:800; background:#0284c7; border-color:#0369a1;">
              착용하기
            </button>
          ` : (t.requiresQuest && !this.hasQuestDone(t.requiresQuest) ? `
            <span style="font-size:11.5px; color:#fbbf24; font-weight:800; padding:6px 10px;">🔒 미획득 (퀘스트 필요)</span>
          ` : `
            <button class="btn-exchange-card btn-primary" ${!canAfford ? 'disabled' : ''} style="font-size: 12px; padding: 7px 16px; font-weight:800; ${!canAfford ? 'background:#334155; border-color:#475569; color:#64748b; cursor:not-allowed;' : 'background:#d97706; border-color:#b45309;'}">
              교환하기
            </button>
          `))}
        </div>
      `;

      const btnEquip = card.querySelector('.btn-equip-card');
      if (btnEquip) {
        btnEquip.addEventListener('click', () => {
          this.equipTitle(t.name);
        });
      }
      const btnUnequipCard = card.querySelector('.btn-unequip-card');
      if (btnUnequipCard) {
        btnUnequipCard.addEventListener('click', () => {
          this.unequipTitle();
        });
      }
      const btnExchange = card.querySelector('.btn-exchange-card');
      if (btnExchange && canAfford) {
        btnExchange.addEventListener('click', () => {
          this.exchangeTitle(t);
        });
      }

      listContainer.appendChild(card);
    });
  }

  exchangeTitle(titleDef) {
    if (!titleDef) return;
    this.playerData.titles = this.playerData.titles || [];
    if (this.playerData.titles.includes(titleDef.name)) {
      this.showToast('이미 보유한 호칭입니다!', 'info');
      return;
    }

    if (titleDef.costType === 'item') {
      const myItem = (this.playerData.inventory || []).find(i => i.item === titleDef.costItem);
      if (!myItem || myItem.count < titleDef.costAmount) {
        this.showToast(`${titleDef.costItemName}이(가) 부족합니다!`, 'error');
        return;
      }
      this.removeItem(titleDef.costItem, titleDef.costAmount);
    } else if (titleDef.costType === 'gold') {
      if ((this.playerData.gold || 0) < titleDef.costAmount) {
        this.showToast('골드가 부족합니다!', 'error');
        return;
      }
      this.playerData.gold -= titleDef.costAmount;
      if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    }

    this.playerData.titles.push(titleDef.name);
    this.equipTitle(titleDef.name);
    this.showToast(`🎉 새로운 호칭 [${titleDef.name}] 획득 및 착용 완료!`, 'success');
    this.saveProgress();
    this.renderTitleExchangeModal();
  }

  equipTitle(titleName) {
    this.playerData.equippedTitle = titleName;
    this.updatePlayerNameDisplay();
    if (this.networkManager && this.networkManager.sendTitleUpdate) {
      this.networkManager.sendTitleUpdate(titleName);
    }
    this.showToast(`🏷️ [${titleName}] 호칭을 착용했습니다!`, 'info');
    this.saveProgress();
    this.renderTitleExchangeModal();
  }

  unequipTitle() {
    this.playerData.equippedTitle = null;
    this.updatePlayerNameDisplay();
    if (this.networkManager && this.networkManager.sendTitleUpdate) {
      this.networkManager.sendTitleUpdate(null);
    }
    this.showToast('호칭을 해제했습니다.', 'info');
    this.saveProgress();
    this.renderTitleExchangeModal();
  }

  // =========================================================================
  // ⚗️ 졍경슉 선생님의 연금술 연구실 (1학년 5반) - 일일 5개 제한 · 매회 2배 가격 · 매일 오전 8시(KST) 초기화
  // =========================================================================
  getAlchemyResetDayKey(nowMs = Date.now()) {
    const shifted = new Date(nowMs + 1 * 60 * 60 * 1000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  getNormalizedAlchemyDaily() {
    const dayKey = this.getAlchemyResetDayKey();
    const raw = this.playerData && this.playerData.alchemyDaily;
    const counts = { item_wood: 0, item_herb: 0, item_forsythia: 0 };
    if (raw && typeof raw === 'object' && raw.date === dayKey && raw.counts && typeof raw.counts === 'object') {
      Object.keys(counts).forEach(k => {
        counts[k] = Math.max(0, Math.min(5, Math.floor(Number(raw.counts[k]) || 0)));
      });
    }
    const normalized = { date: dayKey, counts };
    if (this.playerData) this.playerData.alchemyDaily = normalized;
    return normalized;
  }

  openAlchemyModal() {
    const modal = document.getElementById('modal-alchemy');
    if (!modal) return;

    this.renderAlchemyModal();
    modal.classList.remove('hidden');

    if (!this._alchemyInitialized) {
      this._alchemyInitialized = true;
      const btnCloseX = document.getElementById('btn-close-alchemy-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
      const btnClose = document.getElementById('btn-close-alchemy');
      if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));

      modal.querySelectorAll('.btn-alchemy-transmute').forEach(btn => {
        btn.addEventListener('click', () => {
          const itemKey = btn.dataset.item;
          this.transmuteAlchemyItem(itemKey);
        });
      });
    }
  }

  renderAlchemyModal() {
    const goldDisplay = document.getElementById('alchemy-player-gold');
    if (goldDisplay) goldDisplay.innerText = `${this.playerData.gold || 0} G`;

    const getInvCount = (k) => {
      const it = (this.playerData.inventory || []).find(i => i.item === k);
      return it ? it.count : 0;
    };

    const daily = this.getNormalizedAlchemyDaily();
    const limit = 5;
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const pLv = (this.playerData && this.playerData.level) || 1;
    const defs = [
      { key: 'item_wood', short: 'wood', base: 10, requiredLevel: 1 },
      { key: 'item_herb', short: 'herb', base: 20, requiredLevel: 1 },
      { key: 'item_forsythia', short: 'forsythia', base: 50, requiredLevel: 5 }
    ];

    defs.forEach(d => {
      const cntEl = document.getElementById(`alchemy-count-${d.short}`);
      if (cntEl) cntEl.innerText = getInvCount(d.key);

      const bought = daily.counts[d.key] || 0;
      const isLvLocked = Boolean(!isTeacher && d.requiredLevel && pLv < d.requiredLevel);
      const soldOut = bought >= limit;
      const curCost = d.base * Math.pow(2, bought);
      const nextCost = d.base * Math.pow(2, bought + 1);

      const dailyEl = document.getElementById(`alchemy-daily-${d.short}`);
      if (dailyEl) {
        if (isLvLocked) {
          dailyEl.textContent = `🔒 Lv.${d.requiredLevel}+ 해금`;
          dailyEl.style.opacity = '0.75';
        } else {
          dailyEl.textContent = soldOut ? `오늘 완료 (${limit}/${limit})` : `오늘 ${bought} / ${limit}`;
          dailyEl.style.opacity = soldOut ? '0.65' : '1';
        }
      }

      const priceEl = document.getElementById(`alchemy-price-${d.short}`);
      if (priceEl) {
        const ladderChips = [];
        for (let stepIdx = 0; stepIdx < limit; stepIdx++) {
          const stepCost = d.base * Math.pow(2, stepIdx);
          const isDone = stepIdx < bought;
          const isCur = !soldOut && stepIdx === bought;
          const isHigh = stepIdx >= 3;
          const cls = `alchemy-step-chip${isDone ? ' is-done' : ''}${isCur ? ' is-current' : ''}${!isDone && isHigh ? ' is-high' : ''}`;
          const prefix = isDone ? '✓ ' : (isCur ? '🔥 ' : '');
          ladderChips.push(`<span class="${cls}">${prefix}${stepCost}G</span>`);
          if (stepIdx < limit - 1) {
            const arrCls = `alchemy-step-arrow${isCur ? ' is-next' : ''}`;
            ladderChips.push(`<span class="${arrCls}">➔</span>`);
          }
        }
        priceEl.innerHTML = `<div class="alchemy-price-ladder">${ladderChips.join('')}</div>`;
      }

      const btn = document.getElementById(`btn-alchemy-buy-${d.short}`);
      if (btn) {
        btn.disabled = isLvLocked || soldOut;
        btn.textContent = isLvLocked
          ? `🔒 Lv.${d.requiredLevel}+ 필요`
          : (soldOut ? '🔒 오늘 완료' : `⚗️ +1개 (${curCost}G)`);
        btn.style.opacity = (isLvLocked || soldOut) ? '0.45' : '1';
        btn.style.cursor = (isLvLocked || soldOut) ? 'not-allowed' : 'pointer';
      }
    });
  }

  async transmuteAlchemyItem(itemKey) {
    if (this._alchemyBusy) return;
    const defs = {
      item_wood: { name: '단단한 목재', icon: '🪵', base: 10, requiredLevel: 1, effect: '단단한 목재 · 기본 장비 제작 재료' },
      item_herb: { name: '향긋한 허브', icon: '🌿', base: 20, requiredLevel: 1, effect: '향긋한 허브 · 포션 조제 재료' },
      item_forsythia: { name: '노란 개나리 꽃잎', icon: '🌼', base: 50, requiredLevel: 5, effect: '노란 개나리 꽃잎 · 개나리 반지 및 주홍 물약 재료' }
    };
    const def = defs[itemKey];
    if (!def) return;

    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const pLv = (this.playerData && this.playerData.level) || 1;
    if (!isTeacher && def.requiredLevel && pLv < def.requiredLevel) {
      this.showToast(`🔒 [${def.name}]은(는) Lv.${def.requiredLevel} 이상부터 구매할 수 있습니다! (현재: Lv.${pLv})`, 'warning');
      if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
      return;
    }

    const daily = this.getNormalizedAlchemyDaily();
    const boughtToday = daily.counts[itemKey] || 0;
    if (boughtToday >= 5) {
      this.showToast(`🔒 [${def.name}] 오늘은 이미 5개를 모두 구매했습니다! (매일 오전 8시 초기화)`, 'warning');
      if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
      return;
    }

    const expectedCost = def.base * Math.pow(2, boughtToday);
    if (!isTeacher && (this.playerData.gold || 0) < expectedCost) {
      this.showToast(`골드가 부족합니다! (필요: ${expectedCost}G / 보유: ${this.playerData.gold || 0}G)`, 'error');
      if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
      return;
    }

    if (this.canUseAuthoritativeServerApi()) {
      this._alchemyBusy = true;
      try {
        if (typeof this.flushProgressSync === 'function') {
          await this.flushProgressSync();
        }
        const res = await fetch('/api/alchemy/transmute', {
          method: 'POST',
          headers: this.getAuthoritativeApiHeaders(),
          body: JSON.stringify({
            studentId: this.playerData.studentId,
            itemId: itemKey
          })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.success) {
          if (data && data.alchemyDaily) {
            this.playerData.alchemyDaily = data.alchemyDaily;
            this.renderAlchemyModal();
          }
          this.showToast((data && data.error) || '연금술 연성에 실패했습니다.', 'error');
          if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
          return;
        }
        if (data.alchemyDaily) this.playerData.alchemyDaily = data.alchemyDaily;
        this.applyAuthoritativeServerState(data);
        this.renderAlchemyModal();
        if (window.AudioManager && window.AudioManager.playCollect) window.AudioManager.playCollect();
        const usedCost = Number(data.cost) || expectedCost;
        const nextIdx = Number(data.boughtCount) || (boughtToday + 1);
        this.showToast(`⚗️ [연금술 성공] ${def.icon} ${def.name} +1개 연성! (-${usedCost}G · 오늘 ${nextIdx}/5)`, 'success');
      } catch (err) {
        this.showToast('잠시 연결이 불안정해 연성에 실패했습니다.', 'error');
      } finally {
        this._alchemyBusy = false;
      }
      return;
    }

    if (!isTeacher) {
      this.playerData.gold -= expectedCost;
      if (this.hudGold) this.hudGold.innerText = this.playerData.gold;
    }
    daily.counts[itemKey] = boughtToday + 1;
    this.playerData.alchemyDaily = daily;
    this.addItem(itemKey, def.name, 1, def.icon, { type: 'material', effect: def.effect });
    this.saveProgress();
    this.renderAlchemyModal();

    if (window.AudioManager && window.AudioManager.playCollect) {
      window.AudioManager.playCollect();
    }
    this.showToast(`⚗️ [연금술 성공] ${def.icon} ${def.name} +1개 연성! (-${expectedCost}G · 오늘 ${daily.counts[itemKey]}/5)`, 'success');
  }

  startLoop() {
    if (this._loopRafId) {
      cancelAnimationFrame(this._loopRafId);
      this._loopRafId = null;
    }
    // 60Hz 기준 델타 타임 정규화 (120Hz/144Hz/240Hz 고주사율 모니터에서도 이동속도 일정 유지)
    let lastErrLog = 0;
    let lastTimestamp = 0;
    const loop = (now) => {
      const ts = (typeof now === 'number' && now > 0) ? now : performance.now();
      const dtMs = lastTimestamp ? Math.min(50, Math.max(0, ts - lastTimestamp)) : (1000 / 60);
      lastTimestamp = ts;
      const dtScale = Math.min(2.0, Math.max(0.1, dtMs / (1000 / 60)));

      try {
        this.engine.update(dtScale);
      } catch (err) {
        if (Date.now() - lastErrLog > 3000) { lastErrLog = Date.now(); console.error('[Loop] update error:', err); }
      }
      try {
        this.engine.render();
      } catch (err) {
        if (Date.now() - lastErrLog > 3000) { lastErrLog = Date.now(); console.error('[Loop] render error:', err); }
        // 렌더 도중 중단되어 쌓인 save()/transform 상태 초기화
        try {
          const c = this.engine.ctx;
          if (c) {
            for (let i = 0; i < 20; i++) c.restore();
            c.setTransform(1, 0, 0, 1, 0, 0);
          }
        } catch (_) { /* ignore */ }
      }
      this._loopRafId = requestAnimationFrame(loop);
    };
    this._loopRafId = requestAnimationFrame(loop);
  }

  updateDashButtonUI() {
    const btnB = document.getElementById('btn-action-b');
    const mobileBtnB = document.getElementById('btn-mobile-b');
    const canDash = this.engine && this.engine.player && (this.engine.player.hasRunningShoes || this.engine.player.isTeacher);
    if (canDash) {
      if (btnB) {
        btnB.classList.remove('btn-b-locked');
        btnB.title = (this.engine && this.engine.player && this.engine.player.isTeacher)
          ? '달리기 (Shift를 누른 채 이동)'
          : '질주 (Shift 또는 클릭으로 3초 자동 질주 · 쿨타임 4초)';
        const sub = btnB.querySelector('.btn-sub');
        if (sub && !(this.dashState && this.dashState.isDashing)) sub.textContent = '달리기';
      }
      if (mobileBtnB) {
        mobileBtnB.classList.remove('btn-b-locked');
        mobileBtnB.title = (this.engine && this.engine.player && this.engine.player.isTeacher)
          ? '질주 (SHIFT)'
          : '질주 (터치로 3초 자동 질주 · 쿨타임 4초)';
        const label = mobileBtnB.querySelector('.mobile-btn-label');
        if (label && !(this.dashState && this.dashState.isDashing)) label.textContent = '질주';
      }
    } else {
      if (btnB) {
        btnB.classList.add('btn-b-locked');
        btnB.title = '특별한 신발을 얻어야 달릴 수 있습니다';
        const sub = btnB.querySelector('.btn-sub');
        if (sub) sub.textContent = '🔒 달리기 (잠김)';
      }
      if (mobileBtnB) {
        mobileBtnB.classList.add('btn-b-locked');
        mobileBtnB.title = '특별한 신발을 얻어야 달릴 수 있습니다';
        const label = mobileBtnB.querySelector('.mobile-btn-label');
        if (label) label.textContent = '🔒';
      }
    }
  }

  // 📜 2층 도서관 떨어진 개발자노트 (제3편)
  handleDevNoteLibraryInteraction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_library_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNoteLibrary);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제3편: 조용한 도서관의 책장 넘기는 소리]\n\n" +
      "\"스테인드글라스 창문 너머로 따뜻한 햇살이 스며드는 2층 도서관.\n" +
      "쉬는 시간과 방과 후, 조용히 책장을 넘기며 낯선 영어 문장 하나를 끝내 읽어내던\n" +
      "여러분의 진지한 눈빛을 볼 때마다 선생님은 큰 감동을 받곤 했습니다.\n\n" +
      "처음에는 길고 어렵게만 느껴지던 글귀들도 하루에 한 줄씩 소리 내어 읽다 보면,\n" +
      "어느새 머리가 아닌 마음으로 문장의 뜻이 자연스럽게 다가오는 순간이 찾아옵니다.\n\n" +
      "오늘 여러분이 도서관에서 만나는 작은 단어와 이야기 한 편이,\n" +
      "더 넓은 세상을 향해 나아가는 튼튼하고 다정한 디딤돌이 되기를 응원합니다.\n\n" +
      "— 스테인드글라스 햇살 아래 책장을 넘기며, 개발자 갓준철 올림 📚✨—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNoteLibrary = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(80);
      this.addExp(80);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 따뜻한 응원의 메시지가 마음에 와닿습니다!\n" +
        "• 🪙 골드 +80G 획득!\n" +
        "• 🌟 경험치 +80 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // 📜 교무실 소회의실 떨어진 개발자노트 (제4편, 구 제3편)
  handleDevNote3Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_3_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote3);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제4편: 소회의실의 따뜻한 아침 온기]\n\n" +
      "\"이른 아침 고요한 교무실 소회의실. 은은하게 퍼지는 커피 향기 속에\n" +
      "선생님들이 아이들을 맞이하기 위해 분주히 수업을 준비하던 모습이 떠오릅니다.\n\n" +
      "단어 암기와 문법 공부가 지루했던 아이들이 게임 속에서 활짝 웃으며 뛰놀 수 있도록,\n" +
      "복도와 교실, 소회의실 구석구석에 비밀스런 이스터에그와 따뜻한 애정을 숨겨두었습니다.\n\n" +
      "숭실의 모든 꿈들이 교무실의 불빛처럼 언제나 밝고 따스하게 빛나기를 바랍니다.\n\n" +
      "— 소회의실 커피 한 잔의 온기를 전하며, 개발자 갓준철 올림 ☕✨—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote3 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(100);
      this.addExp(100);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 따스한 커피 한 잔 같은 온기가 전해집니다!\n" +
        "• 🪙 골드 +100G 획득!\n" +
        "• 🌟 경험치 +100 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // ♻️ 6층 복도 분리수거함 퀴즈 시스템 (분리수거왕 칭호 획득)
  handleRecycleBinInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const modal = document.getElementById('modal-recycle-quiz');
    if (!modal) return;

    const qEl = document.getElementById('recycle-quiz-question');
    const optsEl = document.getElementById('recycle-quiz-options');
    const feedEl = document.getElementById('recycle-quiz-feedback');
    const feedTitle = document.getElementById('recycle-quiz-feedback-title');
    const feedDesc = document.getElementById('recycle-quiz-feedback-desc');
    const btnRetry = document.getElementById('btn-recycle-quiz-retry');
    const btnClose = document.getElementById('btn-recycle-quiz-close');
    const btnCloseX = document.getElementById('btn-close-recycle-quiz-x');

    const RECYCLE_QUESTIONS = [
      {
        question: "🍜 라면 국물이 배어 빨갛게 물든 스티로폼 컵라면 용기는 어떻게 분리배출해야 할까요?",
        options: [
          "깨끗이 씻기지 않고 이물질 얼룩이 남았다면 종량제 일반쓰레기로 배출한다.",
          "빨간 얼룩이 있어도 무조건 스티로폼 수거함에 넣는다.",
          "비닐류 수거함에 구겨서 버린다.",
          "플라스틱 수거함에 다른 플라스틱과 겹쳐서 버린다."
        ],
        answer: 0,
        explanation: "음식물로 오염되어 색이나 기름기가 지워지지 않는 스티로폼은 재활용 공정에서 불량을 일으키므로 종량제 일반쓰레기로 배출해야 합니다!"
      },
      {
        question: "🥤 생수나 음료를 다 마신 '투명 페트병'의 올바른 분리배출 3단계 순서는?",
        options: [
          "내용물 비우기 → 라벨 제거 → 찌그러뜨려 뚜껑 닫고 투명 페트병 전용함에 배출",
          "음료가 남아있어도 라벨만 떼서 바로 배출한다.",
          "비닐 라벨을 붙인 채로 발로 밟아 플라스틱함에 배출한다.",
          "가위로 조각조각 잘라서 종량제 봉투에 버린다."
        ],
        answer: 0,
        explanation: "투명 페트병은 고품질 재생 섬유의 원료가 됩니다! 라벨을 뜯고 속을 비운 뒤 찌그러뜨려 뚜껑을 닫아 배출하는 것이 올바른 방법입니다."
      },
      {
        question: "📦 택배 종이 상자를 분리수거할 때 반드시 떼어내서 제거해야 하는 것은?",
        options: [
          "상자에 붙은 비닐 테이프와 택배 송장 스티커",
          "상자의 네 모서리 부분",
          "상자에 적힌 브랜드 로고 인쇄면",
          "상자 겉면의 얇은 펄프 표면"
        ],
        answer: 0,
        explanation: "종이박스에 붙은 비닐 테이프와 택배 송장은 재활용을 방해하는 대표적인 이물질이므로 반드시 떼어내고 상자를 납작하게 접어서 배출해야 합니다!"
      },
      {
        question: "🔨 실수로 바닥에 떨어뜨려 와장창 깨진 유리병은 어떻게 처리해야 할까요?",
        options: [
          "신문지에 싸서 수거원이 다치지 않게 종량제 봉투나 특수규격 마대에 배출한다.",
          "깨진 조각을 유리병 분리수거함에 그대로 쏟아 붓는다.",
          "플라스틱 수거함 안쪽에 몰래 숨겨서 버린다.",
          "물에 깨끗이 씻어서 투명 비닐봉투에 담아 버린다."
        ],
        answer: 0,
        explanation: "깨진 유리는 재활용이 불가능하며 수거 작업자의 안전을 위협할 수 있습니다. 신문지 등으로 여러 겹 감싸 안전하게 종량제 봉투나 불연성 마대에 배출해야 합니다."
      },
      {
        question: "📓 다 쓴 철제 스프링 공책(노트)을 올바르게 분리배출하는 방법은?",
        options: [
          "철제 스프링을 종이와 분리하여 스프링은 고철류, 종이는 종이류에 배출한다.",
          "스프링이 달린 채로 통째로 종이류 수거함에 버린다.",
          "통째로 고철류 수거함에 버린다.",
          "분리하기 귀찮으니 무조건 일반쓰레기 종량제 봉투에 버린다."
        ],
        answer: 0,
        explanation: "서로 다른 재질(철과 종이)이 결합된 물품은 반드시 재질별로 분리해서 각각 고철류와 종이류에 배출해야 재활용할 수 있습니다!"
      }
    ];

    const loadQuestion = () => {
      feedEl.classList.add('hidden');
      btnRetry.classList.add('hidden');

      const q = RECYCLE_QUESTIONS[Math.floor(Math.random() * RECYCLE_QUESTIONS.length)];
      qEl.innerText = q.question;
      optsEl.innerHTML = '';

      // Shuffle options while keeping correct answer flag
      const list = q.options.map((opt, idx) => ({ text: opt, isCorrect: idx === q.answer }));
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }

      const numEmojis = ['①', '②', '③', '④'];
      list.forEach((item, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.cssText = 'width: 100%; text-align: left; padding: 12px 14px; background: rgba(30, 41, 59, 0.85); border: 1.5px solid #334155; border-radius: 9px; color: #f8fafc; font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all 0.18s; line-height: 1.45; display: flex; align-items: flex-start; gap: 8px;';
        btn.innerHTML = '<span style="color:#38bdf8; font-weight:800; font-size:15px; line-height:1;">' + (numEmojis[index] || (index + 1)) + '</span> <span>' + item.text + '</span>';

        btn.onmouseover = () => { btn.style.background = '#1e3a8a'; btn.style.borderColor = '#60a5fa'; };
        btn.onmouseout = () => {
          if (!btn.disabled) {
            btn.style.background = 'rgba(30, 41, 59, 0.85)';
            btn.style.borderColor = '#334155';
          }
        };

        btn.onclick = () => {
          // Disable all choice buttons
          Array.from(optsEl.children).forEach(b => {
            b.disabled = true;
            b.style.cursor = 'default';
          });

          if (item.isCorrect) {
            btn.style.background = '#065f46';
            btn.style.borderColor = '#34d399';

            if (window.AudioManager && window.AudioManager.playFanfare) {
              window.AudioManager.playFanfare();
            }

            if (!this.playerData.titles) this.playerData.titles = [];
            const tId = 'title_recycle_king';
            const tName = '♻️ 분리수거왕';
            const isFirst = !this.playerData.titles.includes(tId) && !this.playerData.titles.includes(tName);

            if (!this.playerData.titles.includes(tId)) this.playerData.titles.push(tId);
            if (!this.playerData.titles.includes(tName)) this.playerData.titles.push(tName);
            this.playerData.recycleQuizCleared = true;

            // 1차 퀘스트 완료 후 2차 퀘스트 [덕(德)] 분리수거 품성 덕목 진행 인정
            if (this.playerData.timeCapsuleRewardClaimed) {
              if (!this.playerData.virtueMannerDone) {
                this.playerData.virtueMannerDone = true;
                this.showToast('♻️ [숭실 3대 덕목 - 덕(德)] 6층 분리수거 퀴즈 통과! 품성 증명 완료!', 'success');
              }
            }

            let bonusText = '';
            if (isFirst) {
              this.addGold(30);
              this.addExp(30);
              bonusText = '<br><br>━━━━━━━━━━━━━━━━━━━━<br>🎁 <b>[분리수거왕 보너스 달성!]</b><br>• 칭호: <b>[♻️ 분리수거왕]</b> 획득!<br>• 🪙 골드 +30G 획득!<br>• 🌟 경험치 +30 EXP 획득!';
              this.showToast('🎉 [♻️ 분리수거왕] 칭호를 획득했습니다! (+30G, +30 EXP)', 'success');
            } else {
              bonusText = '<br><br><i>(이미 [♻️ 분리수거왕] 칭호를 획득하셨습니다! 에코 환경 지킴이 최고! 👍)</i>';
            }

            this.saveProgress();
            if (typeof this.renderTitles === 'function') this.renderTitles();

            feedEl.classList.remove('hidden');
            feedEl.style.borderColor = '#22c55e';
            feedEl.style.background = 'rgba(6, 78, 59, 0.4)';
            feedTitle.innerHTML = '🎉 딩동댕! 정답입니다!';
            feedTitle.style.color = '#4ade80';
            feedDesc.innerHTML = '💡 <b>[올바른 분리배출 상식]</b><br>' + q.explanation + bonusText;
            btnRetry.classList.add('hidden');
          } else {
            btn.style.background = '#7f1d1d';
            btn.style.borderColor = '#f87171';

            if (window.AudioManager && window.AudioManager.playSelect) {
              window.AudioManager.playSelect();
            }

            feedEl.classList.remove('hidden');
            feedEl.style.borderColor = '#ef4444';
            feedEl.style.background = 'rgba(127, 29, 29, 0.4)';
            feedTitle.innerHTML = '❌ 앗, 아쉽게 틀렸습니다!';
            feedTitle.style.color = '#f87171';
            feedDesc.innerHTML = '💡 <b>[다시 생각해보기]</b><br>' + q.explanation + '<br><br>다시 도전하여 <b>[♻️ 분리수거왕]</b> 칭호를 획득해보세요!';
            btnRetry.classList.remove('hidden');
          }
        };

        optsEl.appendChild(btn);
      });
    };

    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
    }
    if (btnClose && !btnClose._bound) {
      btnClose._bound = true;
      btnClose.addEventListener('click', () => modal.classList.add('hidden'));
    }
    if (btnRetry && !btnRetry._bound) {
      btnRetry._bound = true;
      btnRetry.addEventListener('click', () => loadQuestion());
    }

    loadQuestion();
    modal.classList.remove('hidden');
  }

  // 📜 언덕 위 등교 언덕길 정상 떨어진 개발자노트 (제5편, 구 제4편)
  handleDevNote4Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_4_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote4);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제5편: 헐떡이는 숨소리와 전설의 등교 언덕길]\n\n" +
      "\"매일 아침 숭실 정문 급경사 언덕길을 올려다보며,\n" +
      "가방을 질끈 메고 전력으로 질주하던 우리 학생들의 거친 숨소리가 떠오릅니다.\n\n" +
      "8시 20분, 종소리가 울리고 온 힘을 다해 몸을 날리던 그 순간의 심장 박동!\n" +
      "힘들고 가파른 오르막길 같았던 수많은 시험과 고민들도,\n" +
      "친구와 어깨를 나란히 하고 뛰다 보면 어느새 정상의 교문에 도달해 있던 것처럼 말입니다.\n\n" +
      "넘어져도 다시 털고 일어나는 이 언덕길의 뜀박질이,\n" +
      "먼 훗날 여러분이 마주할 더 큰 세상의 오르막에서도 지치지 않는 튼튼한 날개가 되어주길 바랍니다.\n\n" +
      "— 등굣길 언덕 바람을 함께 맞으며, 개발자 갓준철 올림 🏃‍♂️✨—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote4 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(130);
      this.addExp(150);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 따뜻한 응원의 메시지가 마음에 와닿습니다!\n" +
        "• 🪙 골드 +130G 획득!\n" +
        "• 🌟 경험치 +150 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // 📜 체육관 실내 농구장 관람석 우측 떨어진 개발자노트 (제6편, 구 제5편)
  handleDevNote5Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_5_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote5);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제6편: 코트 위의 땀방울과 뜨거운 함성]\n\n" +
      "\"체육관 마룻바닥을 울리는 농구공의 경쾌한 바운스 소리와 운동화 마찰음,\n" +
      "그리고 관람석이 떠나가라 친구의 이름을 외치던 너희들의 뜨거운 함성이 귓가에 맴돈다.\n\n" +
      "경기에 이겨서 다 함께 부둥켜안고 기뻐하던 순간도,\n" +
      "아쉽게 빗나간 슛 하나에 코트 위에 주저앉아 아쉬워하던 순간도,\n" +
      "돌아보면 모두가 눈부시게 빛나던 우리들의 청춘이었단다.\n\n" +
      "코트 위에서 흘린 땀방울이 결코 너희를 배신하지 않듯,\n" +
      "오늘 너희가 쌓아가는 작은 노력들이 언젠가 인생의 가장 멋진 버저비터가 되어줄 거야.\n\n" +
      "— 체육관 관람석 구석에서 너희의 멋진 슛을 응원하며, 개발자 갓준철 올림 🏀✨—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote5 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(180);
      this.addExp(200);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 뜨거운 응원 메시지가 가슴을 뛰게 합니다!\n" +
        "• 🪙 골드 +180G 획득!\n" +
        "• 🌟 경험치 +200 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // 📜 학생 급식실 떨어진 개발자노트 (제7편)
  handleDevNote7Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_7_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote7);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제7편: 점심시간 급식실의 웃음소리]\n\n" +
      "\"4교시 종이 울리자마자 '오늘 메뉴 뭐야!' 외치며 급식실로 달려오던 너희들의 밝은 얼굴이 떠오른단다.\n" +
      "따뜻한 밥과 국을 식판에 가득 담고 친구들과 마주 앉아 재잘거리던 그 짧은 점심시간이,\n" +
      "사실은 학교생활에서 가장 든든하고 소중한 충전의 시간이었지.\n\n" +
      "오늘도 열심히 공부하고 뛰놀며 배가 고파진 너희를 위해,\n" +
      "이른 아침부터 정성껏 식사를 준비해 주시는 급식실 선생님들께 감사하는 마음도 잊지 말자.\n\n" +
      "든든하게 밥 한 끼 잘 챙겨 먹고 다시 웃으며 일어나는 힘!\n" +
      "그 건강한 에너지가 앞으로 어떤 어려운 문제도 거뜬히 이겨내는 원동력이 되어줄 거야.\n\n" +
      "— 맛있는 점심 냄새가 퍼지는 급식실에서, 개발자 갓준철 올림 🍱✨—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote7 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(200);
      this.addExp(250);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 따뜻한 급식실 응원 메시지가 마음을 든든하게 채워줍니다!\n" +
        "• 🪙 골드 +200G 획득!\n" +
        "• 🌟 경험치 +250 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // 📜 100주년 기념관 언덕길 하늘쉼터 옆 떨어진 개발자노트 (제8편)
  handleDevNote8Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_8_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote8);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제8편: 100주년 언덕 위에서 내려다본 세상]\n\n" +
      "\"여기 100주년 기념관 언덕 꼭대기까지 올라오느라 정말 수고 많았어!\n" +
      "처음 7층 복도에서 나무검 하나를 들고 두근거리며 모험을 시작하던 때가 엊그제 같은데,\n" +
      "어느새 불규칙동사까지 거뜬히 풀어내는 멋진 모험가가 되어 이 정상에 섰구나.\n\n" +
      "잠시 망원경 너머로 펼쳐진 숭실 캠퍼스와 하늘을 바라보며 숨을 고르렴.\n" +
      "지금까지 네가 풀어낸 수백 개의 영어 문제와 끝까지 포기하지 않은 끈기는\n" +
      "게임 속 레벨보다 훨씬 더 단단한 진짜 실력이 되어 네 안에 남아 있을 거야.\n\n" +
      "언제나 너희의 모든 도전을 진심으로 응원한다. 너희는 이미 최고의 숭실인이야!\n\n" +
      "— 하늘쉼터 시원한 바람을 맞으며, 개발자 갓준철 올림 ⛰️🌟—\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote8 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(250);
      this.addExp(300);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 마지막 응원 편지가 깊은 감동을 전합니다!\n" +
        "• 🪙 골드 +250G 획득!\n" +
        "• 🌟 경험치 +300 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // =========================================================================
  // 👑 6층 교무실 갓준철 선생님 연구 책상 (26번 좌석) 인터랙션 시스템
  // =========================================================================
  // 📐 6층 교무실 30번 좌석 이상대 수학선생님 연구석 인터랙션
  // 💬 5층 진로상담실 [1:1 상담실 1] 진로 심층 상담석 & 히든 퀘스트: 10년 전 선배의 진로 고민
  handleCareerCounsel1Interaction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const quest1State = this.playerData ? this.playerData.hiddenQuestCareer1 : null;
    const hasBookmark = !!(this.playerData && this.playerData.hasHangangwooBookmark);

    // 1. 이미 히든 퀘스트 완료
    if (quest1State === 'completed') {
      const msg = '10년 전 선배의 고민 편지와 한강우 국어선생님의 격려 책갈피가 파일철에 나란히 보관되어 있습니다.\n\n' +
        '📝 [보관된 답장]\n"어떤 꿈이든 진심을 다해 쓴 글은 누군가의 어두운 밤을 비추는 등불이 된단다. 네 꿈을 결코 의심하지 마라. - 국어교사 한강우"\n\n' +
        '꿈을 향해 걸어갈 수 있는 따뜻한 온기가 마음 깊이 전해집니다. (이야기 완료됨)';
      if (window.RPGDialog) {
        window.RPGDialog.show('💬 [1:1 상담실 1] 진로 심층 상담석', msg, '🍂');
      } else {
        alert(msg);
      }
      return;
    }

    // 2. 한강우 선생님 연구석에서 격려 책갈피를 찾아온 경우 -> 퀘스트 완료!
    if (hasBookmark) {
      const completeMsg = '한강우 국어선생님 연구석에서 찾은 [격려의 책갈피]를 10년 전 선배의 고민 편지 옆에 소중히 꽂았습니다!\n\n' +
        '📝 [에필로그]\n놀랍게도 편지 속 10년 전 학생은 훗날 아름다운 시집을 펴낸 작가가 되어, 모교 숭실의 후배들에게 따뜻한 응원을 보내고 있습니다!\n\n' +
        '시간을 넘어 맺어진 사제 간의 마음에 깊은 감동이 차오릅니다.\n\n' +
        '🎁 [보상 획득]\n🍂 황금 은행잎 1개를 획득했습니다!';

      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      this.addItem('item_ginkgo', '황금 은행잎', 1, '🍂', {
        type: 'material',
        effect: '부활 주문서 및 합심의 황금 은행잎 부적 제작 재료'
      });
      this.playerData.hiddenQuestCareer1 = 'completed';
      const studentId = this.playerData.studentId;
      if (studentId) {
        try {
          localStorage.setItem('soongsil_hidden_career_1_' + studentId, 'completed');
        } catch (e) {}
      }
      this.saveProgress(true);
      if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();

      if (window.RPGDialog) {
        window.RPGDialog.show('🎉 [특별 의뢰 완료] 10년 전 선배의 고민', completeMsg, '🍂');
      } else {
        alert(completeMsg);
      }
      this.showToast('🎉 [특별 의뢰 완료] 10년 전 선배의 고민 해결! 보상: 🍂 황금 은행잎 1개 획득!', 'success');
      return;
    }

    // 3. 퀘스트 진행 중 (책갈피를 아직 못 찾음)
    if (quest1State === 'in_progress') {
      const hintMsg = '파일철 사이에 끼워진 10년 전 선배의 빛바랜 고민 편지입니다.\n\n' +
        '"선생님, 저는 글을 쓰고 시를 읽는 것이 가장 행복하지만... 문학으로는 살아가기 힘들다는 말에 가슴이 무너집니다. 제 꿈을 믿고 가도 될까요? - 10년 전 어느 학생"\n\n' +
        '🔍 [추적 힌트]\n쪽지 뒤편 메모: "교무실 한강우 국어선생님 자리에 제 소중한 시집과 메모를 두고 온 것 같아요..."\n\n' +
        '6층 교무실 한강우 선생님 연구석을 확인해보세요!';
      if (window.RPGDialog) {
        window.RPGDialog.show('💬 [1:1 상담실 1] 10년 전 선배의 고민 쪽지', hintMsg, '📜');
      } else {
        alert(hintMsg);
      }
      return;
    }

    // 4. 최초 발견 -> 퀘스트 시작!
    const startMsg = '맞춤형 진로 파일철을 넘기던 중, 맨 뒷장에 끼워진 낡고 바랜 양면 편지 한 장을 발견했습니다!\n\n' +
      '📜 [10년 전 숭실 선배의 편지]\n"선생님, 저는 글을 쓰고 시를 읽는 것이 세상에서 가장 행복하지만... 제 꿈을 믿고 계속 걸어가도 될까요? 문학으로는 성공하기 어렵다는 말에 밤마다 눈물이 납니다."\n\n' +
      '쪽지 뒷면에 작은 손글씨가 적혀 있습니다:\n"추신: 교무실 한강우 국어선생님 자리에 제 소중한 시집과 메모를 두고 온 것 같아요..."\n\n' +
      '✨ [특별한 인연 시작!] 6층 교무실 한강우 선생님 연구석을 확인해보자!';

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    this.playerData.hiddenQuestCareer1 = 'in_progress';
    const sId = this.playerData.studentId;
    if (sId) {
      try {
        localStorage.setItem('soongsil_hidden_career_1_' + sId, 'in_progress');
      } catch (e) {}
    }
    this.saveProgress(true);
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();

    if (window.RPGDialog) {
      window.RPGDialog.show('✨ [특별한 편지 발견] 10년 전 선배의 진로 고민', startMsg, '📜');
    } else {
      alert(startMsg);
    }
    this.showToast('✨ [특별 의뢰] 10년 전 선배의 고민 발견! 6층 교무실 한강우 선생님 자리를 확인하세요.', 'info');
  }

  // 💬 5층 진로상담실 [1:1 상담실 2] 학습·진학 코칭석 & 히든 퀘스트: 마음 치유의 특제 허브티
  handleCareerCounsel2Interaction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const quest2State = this.playerData ? this.playerData.hiddenQuestCareer2 : null;

    // 1. 이미 완료한 경우
    if (quest2State === 'completed') {
      const msg = '향긋한 개나리와 약초 허브티 향기가 방 안에 은은하게 감돌고 있습니다.\n\n' +
        '📝 [코칭 포스트잇]\n"마음이 지칠 때는 잠시 따뜻한 차 한 잔과 함께 숨을 고르자. 포기하지 않고 걸어가는 모든 걸음이 너의 찬란한 미래가 될 거야!"\n\n' +
        '머릿속이 맑아지고 마음이 한결 차분해집니다. (이야기 완료됨)';
      if (window.RPGDialog) {
        window.RPGDialog.show('💬 [1:1 상담실 2] 학습·진학 코칭석', msg, '🍵');
      } else {
        alert(msg);
      }
      return;
    }

    // 2. 퀘스트 진행 중인 경우 -> 재료 확인 및 달이기
    if (quest2State === 'in_progress') {
      const herbCount = (typeof this.getItemCount === 'function' ? this.getItemCount('item_herb') : 0) || 0;
      const forsythiaCount = (typeof this.getItemCount === 'function' ? this.getItemCount('item_forsythia') : 0) || 0;

      // 재료 충족: 향긋한 허브 5개 + 노란 개나리 꽃잎 2개
      if (herbCount >= 5 && forsythiaCount >= 2) {
        this.removeItem('item_herb', 5);
        this.removeItem('item_forsythia', 2);

        const completeMsg = '모아온 [향긋한 허브 5개]와 [노란 개나리 꽃잎 2개]를 찻주전자에 넣고 따뜻한 온수를 부었습니다!\n\n' +
          '은은한 황금빛 김과 함께 달콤하고 향긋한 허브티가 완성되었습니다.\n' +
          '한 모금 마시자 가슴을 짓누르던 시험 스트레스와 불안감이 눈 녹듯 사르르 풀려납니다.\n\n' +
          '찻잔 받침대 아래에 감사의 징표로 반짝이는 황금 은행잎이 놓여 있습니다.\n\n' +
          '🎁 [보상 획득]\n🍂 황금 은행잎 1개를 획득했습니다!';

        if (window.AudioManager && window.AudioManager.playFanfare) {
          window.AudioManager.playFanfare();
        }

        this.addItem('item_ginkgo', '황금 은행잎', 1, '🍂', {
          type: 'material',
          effect: '부활 주문서 및 합심의 황금 은행잎 부적 제작 재료'
        });
        this.playerData.hiddenQuestCareer2 = 'completed';
        const studentId = this.playerData.studentId;
        if (studentId) {
          try {
            localStorage.setItem('soongsil_hidden_career_2_' + studentId, 'completed');
          } catch (e) {}
        }
        this.saveProgress(true);
        if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();

        if (window.RPGDialog) {
          window.RPGDialog.show('🎉 [특별 의뢰 완료] 마음 치유의 특제 허브티', completeMsg, '🍂');
        } else {
          alert(completeMsg);
        }
        this.showToast('🎉 [특별 의뢰 완료] 특제 허브티 달이기 성공! 보상: 🍂 황금 은행잎 1개 획득!', 'success');
        return;
      }

      // 재료 부족 안내
      const needMsg = '따뜻한 찻잔 옆에 찻주전자가 정갈하게 준비되어 있습니다.\n\n' +
        '📜 [허브티에 필요한 재료]\n' +
        `• 🌿 향긋한 허브: ${herbCount} / 5개\n` +
        `• 🌼 노란 개나리 꽃잎: ${forsythiaCount} / 2개\n\n` +
        '향긋한 허브 5개와 노란 개나리 꽃잎 2개를 모아오면 따뜻한 허브티를 달일 수 있습니다.';
      if (window.RPGDialog) {
        window.RPGDialog.show('🍵 [1:1 상담실 2] 특제 허브티 재료 준비 중', needMsg, '🌿');
      } else {
        alert(needMsg);
      }
      return;
    }

    // 3. 최초 발견 -> 퀘스트 시작!
    const startMsg = '자기주도학습 플래너를 살펴보던 중, 뒤표지에 손글씨로 적힌 특별한 메모를 발견했습니다!\n\n' +
      '📜 [마음 치유의 특제 허브티 레시피]\n"시험과 진로에 대한 불안감으로 마음이 턱 막힐 때는, [향긋한 허브 5개]와 [노란 개나리 꽃잎 2개]를 달여 마셔보렴. 굳었던 마음이 사르르 녹아내린단다."\n\n' +
      '✨ [특별한 레시피 발견!] 향긋한 허브 5개와 노란 개나리 꽃잎 2개를 모아와 따뜻한 허브티를 달여보자!';

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    this.playerData.hiddenQuestCareer2 = 'in_progress';
    const sId = this.playerData.studentId;
    if (sId) {
      try {
        localStorage.setItem('soongsil_hidden_career_2_' + sId, 'in_progress');
      } catch (e) {}
    }
    this.saveProgress(true);
    if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();

    if (window.RPGDialog) {
      window.RPGDialog.show('✨ [특별한 레시피 발견] 마음 치유의 특제 허브티', startMsg, '🍵');
    } else {
      alert(startMsg);
    }
    this.showToast('✨ [특별 의뢰] 특제 허브티 레시피 발견! 향긋한 허브 5개와 노란 개나리 꽃잎 2개를 모아오세요.', 'info');
  }

  handleHangangwooDeskInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    // 히든 퀘스트 1 진행 중이고 책갈피를 아직 얻지 않은 경우
    if (this.playerData && this.playerData.hiddenQuestCareer1 === 'in_progress' && !this.playerData.hasHangangwooBookmark) {
      const bookmarkMsg = '한강우 선생님 책상 위 두꺼운 한국 현대 문학 전집을 살펴보던 중, 책장 사이에 단정하게 꽂힌 원목 책갈피를 발견했습니다!\n\n' +
        '🔖 [한강우 선생님의 답장 책갈피]\n"어떤 꿈이든 진심을 다해 쓴 글은 누군가의 어두운 밤을 비추는 등불이 된단다. 네 꿈을 결코 의심하지 마라. - 국어교사 한강우"\n\n' +
        '10년 전 방황하던 제자에게 건네려 했던 따뜻한 격려의 말씀입니다.\n\n' +
        '이 책갈피를 가지고 5층 [1:1 상담실 1]로 돌아가자!';

      this.playerData.hasHangangwooBookmark = true;
      const sId = this.playerData.studentId;
      if (sId) {
        try {
          localStorage.setItem('soongsil_hangangwoo_bookmark_' + sId, 'true');
        } catch (e) {}
      }
      this.saveProgress(true);
      if (typeof this.updateQuestTracker === 'function') this.updateQuestTracker();

      if (window.AudioManager && window.AudioManager.playCollect) {
        window.AudioManager.playCollect();
      }

      if (window.RPGDialog) {
        window.RPGDialog.show('📖 한강우 선생님 연구석 - 숨겨진 책갈피', bookmarkMsg, '🔖');
      } else {
        alert(bookmarkMsg);
      }
      this.showToast('🔖 [단서 획득] 한강우 선생님의 격려 책갈피를 찾았습니다! 5층 1:1 상담실 1로 돌아가세요.', 'success');
      return;
    }

    if (window.RPGDialog) {
      window.RPGDialog.show(
        '📖 한강우 선생님 연구석',
        '국어를 가르치시는 한강우 선생님의 자리입니다.\n\n' +
        '책상 위에 두꺼운 국어 교재와 한국 현대 문학 전집, 단정한 국어 학습 유인물, 그리고 따뜻한 차 한 잔이 가지런히 놓여 있습니다.\n\n' +
        '📝 [모니터 포스트잇]\n"말과 글은 그 사람의 얼과 품격을 담는 그릇이다. 아름다운 우리말을 사랑하고 가꾸자. (국어 한강우)"',
        '👨‍🏫'
      );
    } else {
      this.showAlertDialog('📖 [한강우 선생님 연구석]\n\n국어를 가르치시는 한강우 선생님의 자리입니다.\n책상 위에 국어 교재와 현대 문학 전집, 따뜻한 차 한 잔이 가지런히 정돈되어 있습니다.');
    }
  }

  handleSangdaeDeskInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }
    if (window.RPGDialog) {
      window.RPGDialog.show(
        '📐 이상대 선생님 연구석',
        '1학년 1반 담임이자 수학을 가르치시는 이상대 선생님의 자리입니다.\n\n' +
        '책상 위에 커다란 노란색 아크릴 삼각자와 각도기, 공학용 계산기, 두꺼운 수학 교재 더미가 자로 잰 듯 반듯하게 정돈되어 있습니다.\n\n' +
        '📝 [모니터 포스트잇]\n"수학은 단순 공식 암기가 아니라 생각의 길을 찾는 아름다운 학문이다! (1-1 학생들 파이팅!)"',
        '👨‍🏫'
      );
    } else {
      this.showAlertDialog('📐 [이상대 선생님 연구석]\n\n1학년 1반 담임 이상대 수학선생님의 자리입니다.\n책상 위에 삼각자와 계산기, 수학 교재가 반듯하게 놓여 있습니다.');
    }
  }

  // 🧪 6층 교무실 23번 좌석 졍경슉 과학/연금술선생님 연구석 인터랙션
  handleKyungsukDeskInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }
    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🧪 졍경슉 선생님 연구석',
        '1학년 5반 담임이자 과학과 신비한 연금을 가르치시는 졍경슉 선생님의 자리입니다.\n\n' +
        '책상 위에 에메랄드빛 삼각 플라스크와 3구 시험관 꽂이, 미니 정밀 현미경, 초록색 과학 관찰 일지가 가지런히 놓여 있습니다.\n\n' +
        '📝 [모니터 메모]\n"자연의 원리를 탐구하고 새로운 물질을 창조하는 호기심이 세상을 바꾼다! 🧪✨"',
        '👩‍🔬'
      );
    } else {
      this.showAlertDialog('🧪 [졍경슉 선생님 연구석]\n\n1학년 5반 담임 졍경슉 과학선생님의 자리입니다.\n책상 위에 플라스크와 시험관, 현미경이 놓여 있습니다.');
    }
  }

  // 🥁 6층 교무실 27번 좌석 후니후니 도덕선생님 연구석 인터랙션
  handleHunihuniDeskInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }
    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🥁 후니후니 선생님 연구석',
        '1학년 4반 담임이자 도덕과 바른 인성을 가르치시는 후니후니 선생님의 자리입니다.\n\n' +
        '책상 위에 붉은색 윤리/도덕 교재와 한 쌍의 원목 드럼스틱, 클래식 템포 메트로놈, 락앤롤 머그컵이 놓여 있습니다.\n\n' +
        '📝 [모니터 메모]\n"인생은 멋진 리듬이고, 도덕은 세상과 맞추는 최고의 하모니다! 🥁🤘"',
        '👨‍🏫'
      );
    } else {
      this.showAlertDialog('🥁 [후니후니 선생님 연구석]\n\n1학년 4반 담임 후니후니 도덕선생님의 자리입니다.\n책상 위에 드럼스틱과 도덕 교재, 메트로놈이 놓여 있습니다.');
    }
  }

  // 🧵 6층 교무실 28번 좌석 1학년 3반 담임 오예슉 가정선생님 연구석 인터랙션
  handleOyesookDeskInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }
    if (window.RPGDialog) {
      window.RPGDialog.show(
        '🧵 오예슉 선생님 연구석',
        '1학년 3반 담임이자 가정을 가르치시는 오예슉 선생님의 자리입니다.\n\n' +
        '책상 위에 알록달록 고운 색상의 실타래와 토마토 바늘꽂이, 갓 구워낸 듯 향긋한 수제 컵케이크, 그리고 두꺼운 [가정과 기술] 교재가 아기자기하게 정돈되어 있습니다.\n\n' +
        '📝 [모니터 포스트잇]\n"정성껏 지은 따뜻한 한 끼와 바른 생활 습관이 행복한 삶의 가장 단단한 밑바탕이란다! (1-3 학생들 오늘도 밥 꼭 챙겨먹기! 🍱💖)"',
        '👩‍🏫'
      );
    } else {
      this.showAlertDialog('🧵 [오예슉 선생님 연구석]\n\n1학년 3반 담임 오예슉 가정선생님의 자리입니다.\n책상 위에 알록달록 실타래와 바늘꽂이, 맛있는 수제 디저트와 가정 교재가 아기자기하게 놓여 있습니다.');
    }
  }

  handleJuncheolDeskInteraction() {
    const modal = document.getElementById('modal-juncheol-desk');
    if (!modal) return;

    if (!this._juncheolDeskModalInitialized) {
      this._juncheolDeskModalInitialized = true;

      // 닫기 버튼들
      const btnCloseX = document.getElementById('btn-close-juncheol-desk-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => this.closeJuncheolDeskModal());

      const btnCloseBottom = document.getElementById('btn-close-juncheol-desk-bottom');
      if (btnCloseBottom) btnCloseBottom.addEventListener('click', () => this.closeJuncheolDeskModal());

      const btnCloseGuestBottom = document.getElementById('btn-close-juncheol-guestbook-bottom');
      if (btnCloseGuestBottom) btnCloseGuestBottom.addEventListener('click', () => this.closeJuncheolDeskModal());

      const btnCloseInboxBottom = document.getElementById('btn-close-juncheol-inbox-bottom');
      if (btnCloseInboxBottom) btnCloseInboxBottom.addEventListener('click', () => this.closeJuncheolDeskModal());

      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeJuncheolDeskModal();
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
          this.closeJuncheolDeskModal();
        }
      });

      // 탭 전환 (둘러보기 vs 방명록 남기기 vs [교사 전용] 학생 쪽지함)
      const tabInspect = document.getElementById('btn-tab-juncheol-inspect');
      if (tabInspect) tabInspect.addEventListener('click', () => this.switchJuncheolDeskTab('inspect'));

      const tabGuestbook = document.getElementById('btn-tab-juncheol-guestbook');
      if (tabGuestbook) tabGuestbook.addEventListener('click', () => this.switchJuncheolDeskTab('guestbook'));

      const tabInbox = document.getElementById('btn-tab-juncheol-inbox');
      if (tabInbox) tabInbox.addEventListener('click', () => this.switchJuncheolDeskTab('inbox'));

      const btnGotoGuestbook = document.getElementById('btn-goto-guestbook-from-inspect');
      if (btnGotoGuestbook) btnGotoGuestbook.addEventListener('click', () => this.switchJuncheolDeskTab('guestbook'));

      const btnGotoInspect = document.getElementById('btn-goto-inspect-from-guestbook');
      if (btnGotoInspect) btnGotoInspect.addEventListener('click', () => this.switchJuncheolDeskTab('inspect'));

      const btnGotoInspectFromInbox = document.getElementById('btn-goto-inspect-from-inbox');
      if (btnGotoInspectFromInbox) btnGotoInspectFromInbox.addEventListener('click', () => this.switchJuncheolDeskTab('inspect'));

      const btnRefreshInbox = document.getElementById('btn-refresh-juncheol-inbox');
      if (btnRefreshInbox) btnRefreshInbox.addEventListener('click', () => this.loadJuncheolInboxNotes(true));

      const inputInboxSearch = document.getElementById('input-juncheol-inbox-search');
      if (inputInboxSearch) {
        inputInboxSearch.addEventListener('input', () => this.renderJuncheolInboxList(this._juncheolInboxCache || []));
      }

      // 추천 응원 쪽지 버튼 클릭
      const presetButtons = modal.querySelectorAll('.btn-preset-note');
      presetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const note = btn.getAttribute('data-note');
          if (note) this.saveJuncheolGuestbookNote(note);
        });
      });

      // 직접 응원 메시지 적기
      const btnSubmitCustom = document.getElementById('btn-submit-juncheol-custom-note');
      const inputCustom = document.getElementById('input-juncheol-custom-note');
      if (btnSubmitCustom && inputCustom) {
        btnSubmitCustom.addEventListener('click', () => {
          const text = inputCustom.value.trim();
          if (!text) {
            this.showToast('메시지를 입력해주세요!', 'warning');
            return;
          }
          this.saveJuncheolGuestbookNote(text);
          inputCustom.value = '';
        });
        inputCustom.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            btnSubmitCustom.click();
          }
        });
      }
    }

    // UI에 현재 남겨둔 쪽지 반영
    this.refreshJuncheolDeskNoteDisplay();

    // 교사 전용 [💌 학생 쪽지함] 탭 표시 제어 (학생에게는 완전히 숨김)
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const tabInboxBtn = document.getElementById('btn-tab-juncheol-inbox');
    if (tabInboxBtn) {
      tabInboxBtn.style.display = isTeacher ? 'inline-block' : 'none';
    }
    if (isTeacher) {
      this.loadJuncheolInboxNotes(false);
    }

    // 기본 둘러보기 탭으로 오픈 (교사는 쪽지함 탭 바로 확인 가능)
    this.switchJuncheolDeskTab(isTeacher ? 'inbox' : 'inspect');

    modal.classList.remove('hidden');

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
  }

  closeJuncheolDeskModal() {
    const modal = document.getElementById('modal-juncheol-desk');
    if (modal) modal.classList.add('hidden');
  }

  switchJuncheolDeskTab(tab) {
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    if (tab === 'inbox' && !isTeacher) tab = 'inspect';

    const viewInspect = document.getElementById('juncheol-desk-view-inspect');
    const viewGuestbook = document.getElementById('juncheol-desk-view-guestbook');
    const viewInbox = document.getElementById('juncheol-desk-view-inbox');
    const tabInspect = document.getElementById('btn-tab-juncheol-inspect');
    const tabGuestbook = document.getElementById('btn-tab-juncheol-guestbook');
    const tabInbox = document.getElementById('btn-tab-juncheol-inbox');

    const setTabStyle = (el, active) => {
      if (!el) return;
      if (active) {
        el.style.background = 'linear-gradient(135deg, #b45309, #d97706)';
        el.style.color = '#ffffff';
        el.style.borderColor = '#f59e0b';
      } else {
        el.style.background = '#1e293b';
        el.style.color = '#94a3b8';
        el.style.borderColor = '#475569';
      }
    };

    if (viewInspect) viewInspect.style.display = tab === 'inspect' ? 'block' : 'none';
    if (viewGuestbook) viewGuestbook.style.display = tab === 'guestbook' ? 'block' : 'none';
    if (viewInbox) viewInbox.style.display = (tab === 'inbox' && isTeacher) ? 'block' : 'none';

    setTabStyle(tabInspect, tab === 'inspect');
    setTabStyle(tabGuestbook, tab === 'guestbook');
    setTabStyle(tabInbox, tab === 'inbox');

    if (tab === 'inbox' && isTeacher) {
      this.loadJuncheolInboxNotes(false);
    }

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
  }

  async loadJuncheolInboxNotes(showToastOnRefresh = false) {
    if (!this.playerData || !this.playerData.isTeacher) return;
    const listEl = document.getElementById('juncheol-inbox-list');
    if (listEl && !this._juncheolInboxCache) {
      listEl.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: #94a3b8; font-size: 12.5px; padding: 22px 0;">💌 학생들의 응원 쪽지를 불러오는 중입니다...</div>';
    }
    try {
      const res = await fetch('/api/admin/juncheol-notes', {
        method: 'GET',
        headers: this.getAdminHeaders()
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        if (listEl) {
          listEl.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: #fca5a5; font-size: 12.5px; padding: 22px 0;">⚠️ 교사 인증이 필요하거나 쪽지를 불러오지 못했습니다.</div>';
        }
        return;
      }
      const notes = Array.isArray(data.notes) ? data.notes : [];
      this._juncheolInboxCache = notes;
      const badge = document.getElementById('juncheol-inbox-count-badge');
      if (badge) badge.textContent = String(notes.length);
      const totalLabel = document.getElementById('juncheol-inbox-total-label');
      if (totalLabel) totalLabel.textContent = `${notes.length}통`;
      this.renderJuncheolInboxList(notes);
      if (showToastOnRefresh) {
        this.showToast(`💌 학생 응원 쪽지 ${notes.length}통을 새로고침했습니다.`, 'success');
      }
    } catch (e) {
      if (listEl) {
        listEl.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: #fca5a5; font-size: 12.5px; padding: 22px 0;">⚠️ 네트워크 오류로 쪽지함을 불러오지 못했습니다.</div>';
      }
    }
  }

  renderJuncheolInboxList(notes = []) {
    const listEl = document.getElementById('juncheol-inbox-list');
    if (!listEl) return;
    const qInput = document.getElementById('input-juncheol-inbox-search');
    const q = (qInput ? qInput.value : '').trim().toLowerCase();
    const filtered = q
      ? notes.filter(n =>
          String(n.studentId || '').toLowerCase().includes(q) ||
          String(n.name || '').toLowerCase().includes(q) ||
          String(n.note || '').toLowerCase().includes(q)
        )
      : notes;

    if (filtered.length === 0) {
      listEl.innerHTML = `<div style="grid-column: 1 / -1; text-align: center; color: #94a3b8; font-size: 12.5px; padding: 26px 0;">${q ? '검색 결과에 해당하는 쪽지가 없습니다.' : '아직 학생들이 붙여둔 응원 쪽지가 없습니다.'}</div>`;
      return;
    }

    const stickyThemes = [
      { bg: 'linear-gradient(135deg, #fef9c3, #fef08a)', border: '#eab308', text: '#713f12', meta: '#a16207' },
      { bg: 'linear-gradient(135deg, #fce7f3, #fbcfe8)', border: '#ec4899', text: '#831843', meta: '#be185d' },
      { bg: 'linear-gradient(135deg, #dcfce7, #bbf7d0)', border: '#22c55e', text: '#14532d', meta: '#15803d' },
      { bg: 'linear-gradient(135deg, #e0f2fe, #bae6fd)', border: '#38bdf8', text: '#0c4a6e', meta: '#0369a1' }
    ];

    listEl.innerHTML = filtered.map((item, idx) => {
      const th = stickyThemes[idx % stickyThemes.length];
      let dateStr = '';
      if (item.updatedAt && Number.isFinite(item.updatedAt)) {
        const d = new Date(item.updatedAt);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        const mi = String(d.getMinutes()).padStart(2, '0');
        dateStr = `${mm}/${dd} ${hh}:${mi}`;
      }
      return `
        <div style="background: ${th.bg}; border: 2px solid ${th.border}; border-radius: 10px; padding: 10px 12px; color: ${th.text}; box-shadow: 0 4px 10px rgba(0,0,0,0.22); display: flex; flex-direction: column; justify-content: space-between; gap: 8px;">
          <div style="font-size: 13px; font-weight: 900; line-height: 1.45; word-break: break-word;">📌 "${this.escapeHtml(item.note)}"</div>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 800; color: ${th.meta}; border-top: 1px dashed rgba(0,0,0,0.16); padding-top: 6px;">
            <span>[${this.escapeHtml(item.studentId)}] ${this.escapeHtml(item.name)} (Lv.${item.level})</span>
            <span style="opacity: 0.85;">${this.escapeHtml(dateStr)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  refreshJuncheolDeskNoteDisplay() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    let currentNote = (this.playerData && this.playerData.juncheolGuestbookNote) || '';
    if (!currentNote && studentId) {
      try {
        currentNote = localStorage.getItem('soongsil_juncheol_guestbook_' + studentId) || '';
      } catch (e) {}
    }

    const inspectContainer = document.getElementById('juncheol-inspect-current-note-container');
    const inspectText = document.getElementById('juncheol-inspect-current-note-text');
    const guestbookText = document.getElementById('juncheol-guestbook-my-note-text');

    if (currentNote) {
      if (inspectContainer) inspectContainer.style.display = 'block';
      if (inspectText) inspectText.innerText = '"' + currentNote + '"';
      if (guestbookText) guestbookText.innerText = '"' + currentNote + '"';
    } else {
      if (inspectContainer) inspectContainer.style.display = 'none';
      if (guestbookText) guestbookText.innerText = '아직 남긴 쪽지가 없습니다. 아래에서 쪽지를 골라보세요!';
    }
  }

  saveJuncheolGuestbookNote(noteText) {
    if (!this.playerData) return;
    const cleanNote = (noteText || '').trim();
    if (!cleanNote) return;

    const studentId = this.playerData.studentId || 'default';
    this.playerData.juncheolGuestbookNote = cleanNote;

    try {
      localStorage.setItem('soongsil_juncheol_guestbook_' + studentId, cleanNote);
    } catch (e) {}

    this.saveProgress();
    this.refreshJuncheolDeskNoteDisplay();

    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    } else if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('💖 갓준철 선생님 책상에 [' + cleanNote + '] 쪽지를 살포시 붙였습니다!', 'success');
  }

// 📜 진로실 떨어진 개발자노트 (제2편)
  handleDevNote2Interaction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_2_' + studentId;
    let alreadyRead = !!(this.playerData && this.playerData.hasReadDevNote2);
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제2편: 저마다의 별을 향하여]\n\n" +
      "\"새벽 3시의 교정. 교실 창밖으로 고요한 별빛들이 쏟아지고 있었다.\n" +
      "진로실의 텅 빈 의자들을 바라보며, 문득 우리 아이들의 꿈을 떠올렸다.\n\n" +
      "의사, 과학자, 공학자, 디자이너, 멘토...\n" +
      "너희가 꿈꾸는 미래의 모습은 저마다 다르겠지만, 그 어떤 꿈도 결코 작거나 가볍지 않단다.\n\n" +
      "비록 지금은 서툴고 실수를 하더라도 괜찮아.\n" +
      "이곳에서의 모험이 언젠가 너희가 마주할 진짜 세상에서 가장 든든한 날개가 되어줄 테니까.\n\n" +
      "너희의 찬란한 모든 꿈을 온 마음으로 응원한다.\n\n" +
      "— 진로실 밤하늘을 올려다보며, 개발자 갓준철 올림 —\"";

    if (!alreadyRead) {
      if (this.playerData) this.playerData.hasReadDevNote2 = true;
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(60);
      this.addExp(60);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 따뜻한 응원이 가슴을 뭉클하게 채웁니다!\n" +
        "• 🪙 골드 +60G 획득!\n" +
        "• 🌟 경험치 +60 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }

  // 📜 복도 떨어진 개발자노트 (제1편)
  handleDevNoteInteraction() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    const noteKey = 'soongsil_dev_note_1_' + studentId;
    let alreadyRead = !!(this.playerData && (this.playerData.hasReadDevNote || this.playerData.hasReadDevNote1));
    try {
      if (!alreadyRead && studentId && localStorage.getItem(noteKey) === 'true') {
        alreadyRead = true;
      }
    } catch (e) {}

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    const noteStory =
      "📜 [떨어진 개발자노트 — 제1편: 교무실의 불이 꺼지지 않던 밤]\n\n" +
      "\"밤 11시 42분. 모두가 퇴근하고 칠흑같이 어두워진 교무실,\n" +
      "오직 모니터 푸른 불빛 하나만이 낡은 책상을 비추고 있었다.\n" +
      "책상 위에는 차갑게 식어버린 믹스커피 종이컵, 그리고 끝없이 이어지는 자바스크립트 코드와 타일 좌표들...\n\n" +
      "'선생님, 영어 단어 외우는 거 너무 지루하고 딱딱해요...'\n" +
      "낮에 교실 복도 뒤편에서 무심코 들려왔던 제자의 한마디가 가슴 한구석을 쿵 하고 울렸다.\n\n" +
      "'어떻게 하면 우리 숭실 아이들이 책상에 억지로 묶여있지 않고,\n" +
      "모험을 떠나는 용사가 되어 신나게 웃으며 영어를 배울 수 있을까?'\n\n" +
      "그 질문 하나가 머릿속을 떠나지 않아 밤낮을 잊은 채 키보드를 두드리기 시작했다.\n" +
      "복도 타일 한 장, 교실 문 하나, 몬스터의 스탯과 보상 테이블까지...\n" +
      "마우스를 쥔 손가락 끝마디가 뻐근하고 눈이 시려왔지만,\n" +
      "내일 아침 교실 문을 열며 눈을 반짝일 아이들의 얼굴을 떠올리면 피로 따윈 아무것도 아니었다.\n\n" +
      "'얘들아, 이 세상은 너희를 위한 모험의 무대란다.\n" +
      "어려운 영어도, 거대한 보스도 결코 너희를 꺾을 수 없어.\n" +
      "너희가 쓰러질 때마다 언제든 다시 일어설 수 있도록 내가 이 세계를 든든하게 지켜줄게.'\n\n" +
      "— 숭실의 밤을 지새우며, 개발자 갓준철 올림 —\n" +
      "(※ 빛바랜 양피지 귀퉁이에 적힌 글귀... 제2편으로 이어집니다.)\"";

    if (!alreadyRead) {
      if (this.playerData) {
        this.playerData.hasReadDevNote = true;
        this.playerData.hasReadDevNote1 = true;
      }
      try {
        localStorage.setItem(noteKey, 'true');
      } catch (e) {}

      this.addGold(50);
      this.addExp(50);
      this.saveProgress();

      if (window.AudioManager && window.AudioManager.playFanfare) {
        window.AudioManager.playFanfare();
      }

      this.showAlertDialog(
        noteStory + "\n\n" +
        "━━━━━━━━━━━━━━━━━━━━━━━━━━\n" +
        "🎁 [보상 획득!]\n" +
        "• 갓준철 선생님의 뜨거운 열정이 가슴 깊이 전해집니다!\n" +
        "• 🪙 골드 +50G 획득!\n" +
        "• 🌟 경험치 +50 EXP 획득!"
      );
    } else {
      this.showAlertDialog(noteStory);
    }
  }


// =========================================================================
  // 🧭 PROGRESSION ROADMAP MODAL (진행 매뉴얼)
  // =========================================================================
  openTelescopeView() {
    if (!this.engine || typeof this.engine.enterTelescopeMode !== 'function') return;
    const hud = document.getElementById('telescope-hud-bar');
    if (hud && !hud._bound) {
      hud._bound = true;
      const btnClose = document.getElementById('btn-telescope-close');
      if (btnClose) btnClose.addEventListener('click', () => this.closeTelescopeView());
    }
    if (hud) hud.classList.remove('hidden');
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.engine.enterTelescopeMode({
      onExit: () => {
        if (hud) hud.classList.add('hidden');
      }
    });
  }

  closeTelescopeView() {
    const hud = document.getElementById('telescope-hud-bar');
    if (hud) hud.classList.add('hidden');
    if (this.engine && typeof this.engine.exitTelescopeMode === 'function') {
      this.engine.exitTelescopeMode(false);
    }
  }

  openSkyShelterPanorama() {
    if (!window.SkyShelterPanorama || typeof window.SkyShelterPanorama.open !== 'function') return;
    if (this.engine && typeof this.engine.resetInputState === 'function') {
      this.engine.resetInputState();
    }
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    window.SkyShelterPanorama.open({
      onClose: () => {
        if (this.engine && typeof this.engine.resetInputState === 'function') {
          this.engine.resetInputState();
        }
      }
    });
  }

  closeSkyShelterPanorama() {
    if (window.SkyShelterPanorama && typeof window.SkyShelterPanorama.close === 'function') {
      window.SkyShelterPanorama.close();
    }
  }

  openCampusMapModal() {
    const modal = document.getElementById('modal-campus-map');
    if (!modal) return;
    modal.classList.remove('hidden');

    const mountEl = document.getElementById('campus-map-mount');
    if (mountEl && window.CampusMapUI && typeof window.CampusMapUI.render === 'function') {
      const res = window.CampusMapUI.render(mountEl, this, { mode: 'view' });
      const questPill = document.getElementById('campus-map-quest-pill');
      if (questPill) {
        if (res && res.questData && res.questData.activeTitle) {
          questPill.innerText = `❗ ${res.questData.activeTitle}`;
          questPill.style.display = 'inline-block';
        } else {
          questPill.style.display = 'none';
        }
      }
    }

    const btnClose = document.getElementById('btn-close-campus-map');
    if (btnClose && !btnClose._bound) {
      btnClose._bound = true;
      btnClose.addEventListener('click', () => this.closeCampusMapModal());
    }

    if (!modal._bgBound) {
      modal._bgBound = true;
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeCampusMapModal();
      });
    }
  }

  closeCampusMapModal() {
    const modal = document.getElementById('modal-campus-map');
    if (modal) modal.classList.add('hidden');
  }

  getRecommendedRoadmapStep(level) {
    const lv = Math.max(1, Number(level) || 1);
    if (lv >= 15) return 8;
    if (lv >= 12) return 7;
    if (lv >= 10) return 6;
    if (lv >= 8) return 5;
    if (lv >= 5) return 4;
    if (lv >= 4) return 3;
    if (lv >= 3) return 2;
    return 1;
  }

  getRoadmapPlayerLevel() {
    return Math.max(1, Number(this.playerData && this.playerData.level) || 1);
  }

  openRoadmapModal(defaultTab = 'steps') {
    const modal = document.getElementById('modal-roadmap');
    if (!modal) return;
    modal.classList.remove('hidden');

    const myLv = this.getRoadmapPlayerLevel();
    const recStep = this.getRecommendedRoadmapStep(myLv);
    const levelPill = document.getElementById('roadmap-my-level-pill');
    if (levelPill) levelPill.textContent = `📍 내 레벨 Lv.${myLv} · STEP ${recStep} 추천`;

    this.currentRoadmapStep = recStep;
    this.showRoadmapStep(this.currentRoadmapStep);
    this.switchRoadmapTab(defaultTab === 'shortcuts' ? 'shortcuts' : 'steps');

    if (!this._roadmapModalInitialized) {
      this._roadmapModalInitialized = true;
      const btnJumpRec = document.getElementById('btn-roadmap-jump-rec');
      if (btnJumpRec) {
        btnJumpRec.addEventListener('click', () => {
          this.showRoadmapStep(this.getRecommendedRoadmapStep(this.getRoadmapPlayerLevel()));
        });
      }
      const btnCloseX = document.getElementById('btn-close-roadmap-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
      const btnClose = document.getElementById('btn-close-roadmap');
      if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));

      const btnTabSteps = document.getElementById('btn-roadmap-tab-steps');
      const btnTabShortcuts = document.getElementById('btn-roadmap-tab-shortcuts');
      if (btnTabSteps) btnTabSteps.addEventListener('click', () => this.switchRoadmapTab('steps'));
      if (btnTabShortcuts) btnTabShortcuts.addEventListener('click', () => this.switchRoadmapTab('shortcuts'));

      // Next / Prev button listeners
      const btnPrev = document.getElementById('btn-roadmap-prev');
      const btnNext = document.getElementById('btn-roadmap-next');
      if (btnPrev) {
        btnPrev.addEventListener('click', () => {
          if (this.currentRoadmapStep > 1) {
            this.showRoadmapStep(this.currentRoadmapStep - 1);
          }
        });
      }
      if (btnNext) {
        btnNext.addEventListener('click', () => {
          if (this.currentRoadmapStep < 8) {
            this.showRoadmapStep(this.currentRoadmapStep + 1);
          } else {
            modal.classList.add('hidden');
          }
        });
      }

      // Step pills click
      document.querySelectorAll('.roadmap-step-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          const step = parseInt(pill.dataset.step) || 1;
          this.showRoadmapStep(step);
        });
      });
    }
  }

  switchRoadmapTab(tab = 'steps') {
    const isShortcuts = (tab === 'shortcuts');
    const btnSteps = document.getElementById('btn-roadmap-tab-steps');
    const btnShortcuts = document.getElementById('btn-roadmap-tab-shortcuts');
    const paneSteps = document.getElementById('roadmap-pane-steps');
    const paneShortcuts = document.getElementById('roadmap-pane-shortcuts');

    if (btnSteps) btnSteps.classList.toggle('active', !isShortcuts);
    if (btnShortcuts) btnShortcuts.classList.toggle('active', isShortcuts);
    if (paneSteps) paneSteps.style.display = isShortcuts ? 'none' : 'block';
    if (paneShortcuts) paneShortcuts.style.display = isShortcuts ? 'block' : 'none';
  }

  showRoadmapStep(step) {
    this.currentRoadmapStep = Math.max(1, Math.min(8, step));
    const recStep = this.getRecommendedRoadmapStep(this.getRoadmapPlayerLevel());

    // Toggle card visibility + status badge
    for (let i = 1; i <= 8; i++) {
      const card = document.getElementById('roadmap-card-' + i);
      if (!card) continue;
      const isCur = (i === this.currentRoadmapStep);
      card.style.display = isCur ? 'block' : 'none';
      const badge = card.querySelector('.roadmap-status-badge');
      if (badge) {
        badge.classList.remove('is-rec', 'is-done');
        if (i === recStep) {
          badge.classList.add('is-rec');
          badge.textContent = '📍 지금 추천';
          badge.style.display = '';
        } else if (i < recStep) {
          badge.classList.add('is-done');
          badge.textContent = '✅ 통과 구간';
          badge.style.display = '';
        } else {
          badge.textContent = '';
          badge.style.display = 'none';
        }
      }
    }

    // Update step indicator
    const indicator = document.getElementById('roadmap-step-indicator');
    if (indicator) {
      indicator.innerText = `STEP ${this.currentRoadmapStep} / 8`;
    }

    // Update Prev / Next / Jump buttons
    const btnPrev = document.getElementById('btn-roadmap-prev');
    const btnNext = document.getElementById('btn-roadmap-next');
    const btnJumpRec = document.getElementById('btn-roadmap-jump-rec');
    if (btnPrev) btnPrev.disabled = (this.currentRoadmapStep === 1);
    if (btnNext) {
      const isLast = (this.currentRoadmapStep === 8);
      btnNext.innerHTML = isLast ? '확인 완료 ➔' : '다음 단계 ▶';
      btnNext.classList.toggle('is-finish', isLast);
    }
    if (btnJumpRec) btnJumpRec.style.display = (this.currentRoadmapStep === recStep) ? 'none' : '';

    // Update 2x4 stepper grid
    document.querySelectorAll('.roadmap-step-pill').forEach(pill => {
      const pStep = parseInt(pill.dataset.step) || 1;
      const isActive = (pStep === this.currentRoadmapStep);
      const isRec = (pStep === recStep);
      const isDone = (pStep < recStep);
      pill.classList.toggle('is-active', isActive);
      pill.classList.toggle('is-rec', !isActive && isRec);
      pill.classList.toggle('is-done', !isActive && !isRec && isDone);

      const nameEl = pill.querySelector('.roadmap-pill-name');
      if (nameEl) {
        const prefix = isDone ? '✅' : (isRec ? '📍' : `${pStep}.`);
        nameEl.textContent = `${prefix} ${pill.dataset.name || ''}`;
      }
      const lvEl = pill.querySelector('.roadmap-pill-lv');
      if (lvEl) {
        if (!lvEl.dataset.lv) lvEl.dataset.lv = lvEl.textContent.trim();
        lvEl.innerHTML = `<span>${lvEl.dataset.lv}</span>${isRec ? '<span class="roadmap-pill-rec">추천</span>' : ''}`;
      }
    });
  }

  // =========================================================================
  // 📖 ITEM CODEX MODAL (아이템 도감)
  // =========================================================================
  openCodexModal() {
    const modal = document.getElementById('modal-codex');
    if (!modal) return;

    this.currentCodexTab = this.currentCodexTab || 'all';
    this.renderCodexItems();
    modal.classList.remove('hidden');

    if (!this._codexModalInitialized) {
      this._codexModalInitialized = true;
      const btnCloseX = document.getElementById('btn-close-codex-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
      const btnClose = document.getElementById('btn-close-codex');
      if (btnClose) btnClose.addEventListener('click', () => modal.classList.add('hidden'));
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
      });

      const tabContainer = document.getElementById('codex-tab-container');
      if (tabContainer) {
        tabContainer.querySelectorAll('.codex-tab-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            tabContainer.querySelectorAll('.codex-tab-btn').forEach(b => {
              b.classList.remove('active');
            });
            btn.classList.add('active');
            this.currentCodexTab = btn.dataset.tab;
            this.renderCodexItems();
          });
        });
      }
    }
  }

  renderCodexItems() {
    const grid = document.getElementById('grid-codex-items');
    if (!grid) return;
    grid.innerHTML = '';

    const db = window.ITEM_CODEX_DATABASE || [];
    const inv = (this.playerData && this.playerData.inventory) ? this.playerData.inventory : [];
    const equip = (this.playerData && this.playerData.equipment) ? this.playerData.equipment : {};

    const checkInInv = (itemId) => {
      if (Array.isArray(inv)) {
        return inv.some(i => i && (i.item === itemId || i.id === itemId) && i.count > 0);
      }
      return !!(inv[itemId] && inv[itemId].count > 0);
    };
    const checkIsEquipped = (itemId) => {
      return Object.values(equip).some(eq => eq && (eq.item === itemId || eq.id === itemId));
    };
    const isGymKeyQuestDone = !!(this.playerData && this.playerData.quests && this.playerData.quests['quest_pe_errand'] && (this.playerData.quests['quest_pe_errand'].status === 'done' || this.playerData.quests['quest_pe_errand'].status === 'completed'));
    const checkOwned = (itemId) => {
      if (checkInInv(itemId) || checkIsEquipped(itemId)) return true;
      if (itemId === 'item_gym_key' && isGymKeyQuestDone) return true;
      return false;
    };

    // Count collected items
    let collectedCount = 0;
    db.forEach(item => {
      if (checkOwned(item.id)) collectedCount++;
    });

    const pct = db.length > 0 ? Math.round((collectedCount / db.length) * 100) : 0;
    const countEl = document.getElementById('codex-collect-count');
    const fillEl = document.getElementById('codex-progress-fill');
    const pctEl = document.getElementById('codex-percent-text');
    if (countEl) countEl.innerText = `${collectedCount} / ${db.length}종`;
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (pctEl) pctEl.innerText = `${pct}%`;

    // Filter by tab (전체 / 무기·방어구 / 신발 / 장신구 / 재료 / 소비품)
    const tab = this.currentCodexTab || 'all';
    let filtered = db;
    if (tab === 'all') {
      filtered = db;
    } else if (tab === 'weapon_armor') {
      filtered = db.filter(item => item.category === 'weapon_armor' || item.subCategory === 'weapon_armor' || (item.category === 'equip' && !item.id.includes('shoes') && !item.id.includes('boots') && !item.id.includes('ring') && !item.id.includes('talisman') && !item.id.includes('pass')));
    } else if (tab === 'shoes') {
      filtered = db.filter(item => item.category === 'shoes' || item.subCategory === 'shoes' || item.id.includes('shoes') || item.id.includes('boots'));
      const shoeOrder = ['equip_shoes_samdidas', 'equip_leather_shoes', 'equip_bronze_shoes', 'equip_heritage_boots', 'equip_immortal_shoes'];
      filtered.sort((a, b) => {
        const idxA = shoeOrder.indexOf(a.id);
        const idxB = shoeOrder.indexOf(b.id);
        return (idxA !== -1 ? idxA : 99) - (idxB !== -1 ? idxB : 99);
      });
    } else if (tab === 'accessory') {
      filtered = db.filter(item => item.category === 'accessory' || item.subCategory === 'accessory' || item.id.includes('ring') || item.id.includes('talisman'));
    } else if (tab === 'equip') {
      filtered = db.filter(item => item.category === 'equip' || ['weapon_armor', 'shoes', 'accessory'].includes(item.category));
    } else if (tab === 'material') {
      filtered = db.filter(item => item.category === 'material');
    } else if (tab === 'consumable') {
      filtered = db.filter(item => item.category === 'consumable');
    } else {
      filtered = db.filter(item => item.category === tab);
    }

    filtered.forEach(item => {
      const isOwned = checkOwned(item.id);

      const card = document.createElement('div');
      card.style.cssText = `
        background: ${isOwned ? 'linear-gradient(180deg, #132038, #0f1a2e)' : '#0f172a'};
        border: 1.5px solid ${isOwned ? 'rgba(52, 211, 153, 0.65)' : '#263554'};
        border-radius: 10px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        box-shadow: ${isOwned ? '0 4px 12px rgba(16, 185, 129, 0.14)' : 'none'};
        opacity: ${isOwned ? '1.0' : '0.8'};
        position: relative;
      `;

      const potionCss = (item.id === 'item_courage_potion')
        ? 'icon-purple-potion'
        : (item.id === 'item_protection_potion')
          ? 'icon-blue-potion'
          : (item.id === 'item_orange_potion')
            ? 'icon-orange-potion'
            : (item.id === 'item_red_potion')
              ? 'icon-red-potion'
              : (item.id === 'item_green_potion')
                ? 'icon-green-potion'
                : (item.id === 'item_clear_potion' ? 'icon-clear-potion' : '');
      const iconDisplay = window.renderItemIconHtml(item.id, item.icon, potionCss);

      card.innerHTML = `
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
            <div style="font-size: 28px; line-height: 1;">${iconDisplay}</div>
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 3px;">
              <span style="font-size: 10px; font-weight: 800; background: ${item.tierColor}; color: #ffffff; border: 1px solid rgba(255,255,255,0.22); border-radius: 4px; padding: 1px 6px; text-shadow: 0 1px 1px rgba(0,0,0,0.35);">
                ${item.tierBadge}
              </span>
              <span style="font-size: 10px; font-weight: 800; color: ${isOwned ? '#4ade80' : '#64748b'};">
                ${isOwned ? '✅ 보유 중' : '🔒 미보유'}
              </span>
            </div>
          </div>

          <div style="font-size: 13.5px; font-weight: 900; color: ${isOwned ? '#f8fafc' : '#cbd5e1'}; margin-bottom: 5px;">
            ${item.name}
          </div>

          <div style="font-size: 11px; font-weight: 800; color: #7dd3fc; background: rgba(14, 165, 233, 0.14); border: 1px solid rgba(56, 189, 248, 0.28); padding: 4px 6px; border-radius: 6px; margin-bottom: 6px;">
            ⚡ ${item.effect}
          </div>

          <div style="font-size: 11px; color: #cbd5e1; line-height: 1.4; background: rgba(15, 23, 42, 0.72); border: 1px solid #263554; border-radius: 6px; padding: 6px; margin-bottom: 4px;">
            <div style="font-weight: 800; color: #94a3b8; margin-bottom: 2px;">📍 획득 경로:</div>
            <div>${item.source}</div>
          </div>
        </div>

        ${item.recipe ? `
        <div style="font-size: 10.5px; color: #94a3b8; text-align: right; margin-top: 4px;">
          재료: <span style="font-weight: 800; color: #fde68a;">${item.recipe}</span>
        </div>` : ''}
      `;

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // 🔒 교사 전용 서버 개방/차단 게이트 시스템 (Server Gate System)
  // =========================================================================
  async handleTeacherToggleServer() {
    const nextOpen = !this.isServerOpen;
    const promptMsg = nextOpen
      ? "🟢 서버를 개방하고 수업을 시작하시겠습니까?\n\n• 대기 중인 모든 학생이 즉시 입장할 수 있게 됩니다."
      : "🔴 정말로 서버를 닫고 수업을 종료하시겠습니까?\n\n• 현재 접속 중인 모든 학생의 경험치/아이템/진행도가 안전하게 저장됩니다.\n• 학생들은 대기 화면으로 이동되며 추가 입장이 차단됩니다.\n• 교사는 계속 서버에 남아 맵 점검 및 수업 준비를 진행할 수 있습니다.";
    if (!(await this.confirmGameDialog('서버 개방/차단', promptMsg, nextOpen ? '🟢' : '🔴', nextOpen ? '서버 개방' : '서버 닫기', '취소'))) return;

    try {
      const res = await fetch('/api/admin/server-gate', {
        method: 'POST',
        headers: this.getAdminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ isOpen: nextOpen })
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        this.showAlertDialog('🔒 교사 인증이 만료되었습니다. 새로고침(F5) 후 교사로 다시 로그인해 주세요.');
        return;
      }
      if (!res.ok || !data || !data.success) {
        throw new Error((data && data.error) || '서버 상태 변경 실패');
      }
      this.onServerStateSync(data);
      if (!nextOpen && data.sheetBackup) {
        if (data.sheetBackup.success) {
          this.showToast(`📊 서버 닫기 완료 · 구글 시트에 전체 ${data.sheetBackup.pushedCount}명 안전 백업 완료!`, 'success');
        } else if (data.sheetBackup.error) {
          this.showToast(`⚠️ 서버는 닫혔으나 구글 시트 자동 백업 실패: ${data.sheetBackup.error}`, 'warning');
        }
      }
    } catch (err) {
      if (this.networkManager && this.networkManager.socket && this.networkManager.socket.connected) {
        this.networkManager.toggleServerState(nextOpen);
      } else {
        this.showAlertDialog('❌ 서버 상태를 변경할 수 없습니다: ' + (err && err.message ? err.message : '연결 끊김'));
      }
    }
  }

  updateServerGateUI() {
    // 1. Update Login Modal Server Box & Badge
    const box = document.getElementById('login-server-box');
    const dot = document.getElementById('login-server-dot');
    const title = document.getElementById('login-server-title');
    const badge = document.getElementById('login-server-badge');
    const alertBox = document.getElementById('login-server-closed-alert');

    if (!this.isServerOnline) {
      if (box) {
        box.style.borderColor = '#ef4444';
        box.style.background = 'rgba(239, 68, 68, 0.1)';
      }
      if (dot) {
        dot.style.background = '#ef4444';
        dot.style.boxShadow = '0 0 8px #ef4444';
      }
      if (title) {
        title.innerText = '🌱 1학년 서버 (오프라인)';
        title.style.color = '#f87171';
      }
      if (badge) {
        badge.innerText = '접속 불가';
        badge.style.color = '#ef4444';
        badge.style.background = 'rgba(239, 68, 68, 0.2)';
        badge.style.borderColor = '#ef4444';
      }
      if (alertBox) alertBox.classList.add('hidden');
    } else if (this.isLocalTeacherOnly) {
      if (box) {
        box.style.borderColor = '#f59e0b';
        box.style.background = 'rgba(245, 158, 11, 0.12)';
      }
      if (dot) {
        dot.style.background = '#f59e0b';
        dot.style.boxShadow = '0 0 8px #f59e0b';
      }
      if (title) {
        title.innerText = '🔒 로컬 테스트 서버 (교사 전용)';
        title.style.color = '#fbbf24';
      }
      if (badge) {
        badge.innerText = '학생 차단 🔒';
        badge.style.color = '#fbbf24';
        badge.style.background = 'rgba(245, 158, 11, 0.2)';
        badge.style.borderColor = '#f59e0b';
      }
      if (alertBox) {
        alertBox.classList.remove('hidden');
        alertBox.innerText = '🔒 로컬 서버는 교사 전용 모드입니다. (학생 로그인·학생 정보·구글 시트 연동 차단)';
      }
    } else if (!this.isServerOpen) {
      if (box) {
        box.style.borderColor = '#ef4444';
        box.style.background = 'rgba(239, 68, 68, 0.12)';
      }
      if (dot) {
        dot.style.background = '#ef4444';
        dot.style.boxShadow = '0 0 8px #ef4444';
      }
      if (title) {
        title.innerText = '🔒 1학년 서버 (수업 대기 중)';
        title.style.color = '#f87171';
      }
      if (badge) {
        badge.innerText = '서버 닫힘 🔴';
        badge.style.color = '#ef4444';
        badge.style.background = 'rgba(239, 68, 68, 0.2)';
        badge.style.borderColor = '#ef4444';
      }
      if (alertBox) alertBox.classList.remove('hidden');
    } else {
      if (box) {
        box.style.borderColor = '#22c55e';
        box.style.background = 'rgba(34, 197, 94, 0.1)';
      }
      if (dot) {
        dot.style.background = '#22c55e';
        dot.style.boxShadow = '0 0 8px #22c55e';
      }
      if (title) {
        title.innerText = '🌱 1학년 서버';
        title.style.color = '#4ade80';
      }
      if (badge) {
        badge.innerText = '접속 가능 🟢';
        badge.style.color = '#22c55e';
        badge.style.background = 'rgba(34, 197, 94, 0.2)';
        badge.style.borderColor = '#22c55e';
      }
      if (alertBox) alertBox.classList.add('hidden');
    }

    // 2. Update Teacher Modal Controller Bar & HUD Button
    const teacherBadge = document.getElementById('teacher-server-gate-badge');
    const teacherBtn = document.getElementById('btn-teacher-toggle-server');
    const hudBtn = document.getElementById('btn-teacher-hud-server-toggle');

    if (this.isLocalTeacherOnly) {
      if (teacherBadge) {
        teacherBadge.innerText = '🔒 로컬 교사 전용 (학생 차단 고정)';
        teacherBadge.style.background = 'rgba(245, 158, 11, 0.2)';
        teacherBadge.style.borderColor = '#f59e0b';
        teacherBadge.style.color = '#fbbf24';
      }
      if (teacherBtn) {
        teacherBtn.innerText = '🔒 로컬 학생 차단됨';
        teacherBtn.style.background = '#334155';
        teacherBtn.style.borderColor = '#64748b';
      }
      if (hudBtn) {
        hudBtn.innerText = '🔒 교사전용';
        hudBtn.style.background = '#92400e';
        hudBtn.style.borderColor = '#fbbf24';
      }
    } else if (this.isServerOpen) {
      if (teacherBadge) {
        teacherBadge.innerText = '🟢 서버 정상 개방 중';
        teacherBadge.style.background = 'rgba(34, 197, 94, 0.2)';
        teacherBadge.style.borderColor = '#22c55e';
        teacherBadge.style.color = '#4ade80';
      }
      if (teacherBtn) {
        teacherBtn.innerText = '🔴 서버 닫기 (수업 종료)';
        teacherBtn.style.background = 'linear-gradient(135deg, #dc2626, #b91c1c)';
        teacherBtn.style.borderColor = '#f87171';
      }
      if (hudBtn) {
        hudBtn.innerText = '🟢 서버 열림';
        hudBtn.style.background = '#15803d';
        hudBtn.style.borderColor = '#4ade80';
      }
    } else {
      if (teacherBadge) {
        teacherBadge.innerText = '🔴 서버 닫힘 (교사 전용)';
        teacherBadge.style.background = 'rgba(239, 68, 68, 0.2)';
        teacherBadge.style.borderColor = '#ef4444';
        teacherBadge.style.color = '#f87171';
      }
      if (teacherBtn) {
        teacherBtn.innerText = '🟢 서버 열기 (수업 시작)';
        teacherBtn.style.background = 'linear-gradient(135deg, #15803d, #16a34a)';
        teacherBtn.style.borderColor = '#86efac';
      }
      if (hudBtn) {
        hudBtn.innerText = '🔴 서버 닫힘';
        hudBtn.style.background = '#991b1b';
        hudBtn.style.borderColor = '#f87171';
      }
    }
  }

  onServerStateSync(data) {
    if (!data) return;
    if (typeof data.localTeacherOnly === 'boolean') this.isLocalTeacherOnly = data.localTeacherOnly;
    this.isServerOpen = !!data.isOpen;
    if (data.closedMessage) this.serverClosedMessage = data.closedMessage;
    this.updateServerGateUI();
    this.applyAuthConfig(data);
  }

  onServerStateChanged(data) {
    if (!data) return;
    if (typeof data.localTeacherOnly === 'boolean') this.isLocalTeacherOnly = data.localTeacherOnly;
    this.isServerOpen = !!data.isOpen;
    if (data.closedMessage) this.serverClosedMessage = data.closedMessage;
    this.updateServerGateUI();
    this.applyAuthConfig(data);
    const text = data.isOpen ? '🟢 선생님께서 서버를 개방했습니다! (수업 시작)' : '🔴 선생님께서 서버를 닫았습니다. (수업 종료/점검)';
    if (this.showToast) {
      this.showToast(text, data.isOpen ? 'success' : 'warning');
    }
  }

  onServerEntryRejected(data) {
    if (this._loopRafId) {
      cancelAnimationFrame(this._loopRafId);
      this._loopRafId = null;
    }
    if (this.autoSaveInterval) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
    }
    if (this.keepAliveInterval) {
      clearInterval(this.keepAliveInterval);
      this.keepAliveInterval = null;
    }
    if (this.hpRegenInterval) {
      clearInterval(this.hpRegenInterval);
      this.hpRegenInterval = null;
    }
    if (this.networkManager && this.networkManager.socket) {
      try { this.networkManager.socket.disconnect(); } catch (_) {}
    }
    const msg = (data && data.message) ? data.message : '현재 서버가 닫혀 있습니다.';
    const isServerClosedReason = !!(data && data.reason === 'server_closed');
    if (isServerClosedReason) {
      this.isServerOpen = false;
      this.serverClosedMessage = msg;
      this.updateServerGateUI();
    }
    if (this.modalLogin) this.modalLogin.classList.remove('hidden');
    this.initServerStatusMonitor();
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.innerText = '입장하기 🚀';
    }
    const rejectTitle = isServerClosedReason ? '🔒 [서버 닫힘 안내]' : '🔐 [인증 세션 안내]';
    this.showAlertDialog(`${rejectTitle}\n\n${msg}`);
  }

  async onForceSaveAndExit(data) {
    if (this.keepAliveInterval) {
      clearInterval(this.keepAliveInterval);
      this.keepAliveInterval = null;
    }
    try {
      await this.flushProgressSync();
    } catch (_) {
      this.saveProgress(true);
    }
    const msg = (data && data.message) ? data.message : '선생님께서 수업을 종료하여 서버를 닫았습니다.\n모든 진행 상황이 안전하게 저장되었습니다.';
    this.showGameDialog(
      '📢 [수업 종료 안내]',
      msg,
      '📢',
      () => window.location.reload()
    );
  }

  // =========================================================================
  // 🏛️ 6층 교무실 교사 퀘스트 시스템 & 의뢰서 모달 메서드
  // =========================================================================
  getTeacherQuestStatus(id) {
    let questId = id;
    if (id === 'npc_cafeteria_teacher') {
      const q1 = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_cafeteria_order'] : null;
      const q2 = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_cafeteria_manners'] : null;
      if (!q1 || q1.status !== 'done') {
        questId = 'quest_cafeteria_order';
      } else if (!q2 || q2.status !== 'done') {
        questId = 'quest_cafeteria_manners';
      } else {
        questId = 'quest_mystery_menu';
      }
    }
    if (id === 'npc_nurse') {
      const q3 = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_wee_hope_broadcast'] : null;
      if (q3 && q3.status === 'in_progress' && !q3.nurseCoopConfirmed) {
        return 'completed';
      }
      questId = 'quest_health_emergency';
    }
    if (id === 'npc_counselor_wee') {
      const q2 = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_wee_heart_signal'] : null;
      if (!q2 || q2.status !== 'done') {
        questId = 'quest_wee_heart_signal';
      } else {
        questId = 'quest_wee_hope_broadcast';
      }
    }
    if (id === 'npc_teacher_joshua') questId = 'quest_joshua_intro';
    if (id === 'npc_teacher_okchohan') questId = 'quest_okchohan_social';
    if (id === 'npc_teacher_kimmijin') questId = 'quest_kimmijin_art';
    if (id === 'npc_teacher_yosunyu') questId = 'quest_yosunyu_info';
    if (id === 'npc_teacher_kwimjinsyong') questId = 'quest_kwimjinsyong_career';
    if (id === 'npc_librarian') {
      const qLib = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_library_missing_books'] : null;
      questId = (!qLib || qLib.status !== 'done') ? 'quest_library_missing_books' : 'quest_mystery_letter';
    }
    if (id === 'npc_teacher_pe_grade3') questId = 'quest_jawsdong_cleanup';
    if (id === 'npc_teacher_pe_grade2') {
      const q1 = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_pe_errand'] : null;
      if (!q1 || q1.status !== 'done') {
        questId = 'quest_pe_errand';
      } else {
        questId = 'quest_pe_court_clear';
      }
    }
    if (!QUEST_DEFINITIONS[questId]) {
      const found = Object.values(QUEST_DEFINITIONS).find(q => q.teacherId === id);
      if (found) questId = found.id;
    }
    const qDef = QUEST_DEFINITIONS[questId];
    if (!qDef) return null;

    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests[questId];

    if (questId === 'quest_pe_errand' && !quest) {
      return null;
    }

    if (!quest) {
      if (this.playerData && this.playerData.isTeacher) return 'available';
      const pLevel = (this.playerData && this.playerData.level) || 1;
      const minLevel = qDef.minLevel || 1;
      if (pLevel < minLevel) return 'locked';
      if (qDef.requiresDone) {
        const pre = this.playerData.quests[qDef.requiresDone];
        if (!pre || pre.status !== 'done') return 'prereq_locked';
      }
      return 'available';
    }
    if (quest.status === 'done') return 'done';
    if (quest.status === 'in_progress' || quest.status === 'completed') {
      const allDone = qDef.objectives.every(obj => obj.getCount(quest) >= obj.targetCount);
      if (allDone) {
        return 'completed';
      }
      quest.status = 'in_progress';
      return 'in_progress';
    }
    return 'available';
  }

  isQuestSocialBookCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_okchohan_textbook')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_okchohan_social'];
    if (!q) return false;
    return !!(q.textbookCollected || q.status === 'done');
  }

  isQuestUsbCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_yosunyu_usb')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_yosunyu_info'];
    if (!q) return false;
    return !!(q.usbCollected || q.status === 'done');
  }

  isQuestCareerBookCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_career_guidebook')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_kwimjinsyong_career'];
    if (!q) return false;
    return !!(q.guidebookCollected || q.status === 'done');
  }

  isQuestGymKeyCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_gym_key')) return true;
    const q = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_pe_errand'] : null;
    return !!(q && (q.keyCollected || q.status === 'done'));
  }

  isQuestGymBallCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_lost_pe_ball')) return true;
    const q = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_jawsdong_cleanup'] : null;
    return !!(q && (q.ballRecovered || q.status === 'done'));
  }

  isQuestGymVestsCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_wet_team_vests')) return true;
    const q = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_jawsdong_cleanup'] : null;
    return !!(q && (q.vestsRecovered || q.status === 'done'));
  }

  handleQuestGymBallPickup() {
    if (!this.playerData) return;
    if (!this.playerData.quests) this.playerData.quests = {};
    const q = this.playerData.quests['quest_jawsdong_cleanup'];
    if (!q || q.status !== 'in_progress') {
      this.showGameDialog(
        '🏀 분실된 수업용 농구공',
        '누군가 체육관 밖 광장까지 굴려버린 수업용 농구공입니다.\n\n체육관 안쪽 공·체육복 창고의 👨‍🏫 [죠스동] 선생님께 먼저 의뢰를 수락하세요!',
        '🏀'
      );
      return;
    }
    if (q.ballRecovered) {
      this.showToast('이미 분실된 수업용 농구공을 회수했습니다.', 'info');
      return;
    }
    q.ballRecovered = true;
    this.addItem('item_lost_pe_ball', '분실된 수업용 농구공', 1, '🏀', {
      type: 'quest',
      isQuestItem: true,
      effect: '죠스동 선생님의 체육관 정돈 의뢰용 수업 농구공'
    });
    this.saveProgress(true);
    this.updateQuestTracker();
    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }
    this.showToast('🏀 체육관 야외 광장에서 [분실된 수업용 농구공]을 회수했습니다!', 'success');
  }

  handleQuestGymVestsPickup() {
    if (!this.playerData) return;
    if (!this.playerData.quests) this.playerData.quests = {};
    const q = this.playerData.quests['quest_jawsdong_cleanup'];
    if (!q || q.status !== 'in_progress') {
      this.showGameDialog(
        '🦺 땀에 젖은 팀 조끼 다발',
        '관람석 앞에 아무렇게나 벗어둔 팀 조끼 다발입니다.\n\n체육관 안쪽 공·체육복 창고의 👨‍🏫 [죠스동] 선생님께 먼저 의뢰를 수락하세요!',
        '🦺'
      );
      return;
    }
    if (q.vestsRecovered) {
      this.showToast('이미 팀 조끼 다발을 회수했습니다.', 'info');
      return;
    }
    q.vestsRecovered = true;
    this.addItem('item_wet_team_vests', '땀에 젖은 팀 조끼 다발', 1, '🦺', {
      type: 'quest',
      isQuestItem: true,
      effect: '죠스동 선생님의 체육관 정돈 의뢰용 팀 조끼 다발'
    });
    this.saveProgress(true);
    this.updateQuestTracker();
    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }
    this.showToast('🦺 실내 농구장 관람석 앞에서 [땀에 젖은 팀 조끼 다발]을 회수했습니다!', 'success');
  }

  handleStaffGymKeyInteraction() {
    if (!this.playerData) return;
    if (!this.playerData.quests) this.playerData.quests = {};

    const existingQuest = this.playerData.quests['quest_pe_errand'];
    if (this.isQuestGymKeyCollected() || (existingQuest && existingQuest.status === 'done')) {
      this.showToast('이미 2학년 체육관 열쇠를 챙겼습니다.', 'info');
      return;
    }

    const playerLv = Number(this.playerData.level) || 1;
    const isTeacher = !!(this.playerData.isTeacher || this.playerData.studentId === '교사');
    if (playerLv < 12 && !isTeacher) {
      this.showGameDialog(
        '🔑 2학년 체육관 열쇠 (교무실 20번 자리)',
        `교무실 20번 자리(2학년 체육선생님 자리) 위에 선생님이 두고 가신 체육관 열쇠가 놓여 있습니다.\n\n습득 가능 레벨: Lv.12 이상 (현재 Lv.${playerLv})\n먼저 12레벨을 달성한 뒤 다시 찾아와 주세요!`,
        '🔒'
      );
      return;
    }

    this.playerData.quests['quest_pe_errand'] = {
      status: 'in_progress',
      keyCollected: true,
      acceptedAt: Date.now()
    };
    this.addItem('item_gym_key', '2학년 체육관 열쇠', 1, '🔑', {
      type: 'quest',
      isQuestItem: true,
      effect: '교무실 20번 자리에서 찾은 2학년 체육선생님의 체육관 열쇠'
    });
    this.saveProgress(true);
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showGameDialog(
      '🔑 체육선생님의 심부름 퀘스트 시작!',
      '교무실 20번 자리(2학년 체육선생님 자리)에서 🔑 [2학년 체육관 열쇠]를 챙겼습니다!\n\n이제 체육관 문을 열고 들어가, 체육관 안쪽 강연 무대 위에 계신 👨‍🏫 [2학년 체육선생님]께 열쇠를 가져다 드리세요!',
      '🔑'
    );
  }

  handleQuestCareerBookPickup(itemData) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_kwimjinsyong_career'];
    if (!quest || quest.status !== 'in_progress') {
      const msg = '"진로 귐즨숑 선생님의 진로 적성 검사 안내서 같습니다.\n먼저 교무실의 귐즨숑 선생님을 찾아가 의뢰를 수락하세요!"';
      if (window.RPGDialog) {
        window.RPGDialog.show('진로 적성 검사 안내서', msg, '📘');
      } else {
        alert(msg);
      }
      return;
    }

    if (quest.guidebookCollected) {
      this.showToast('이미 진로 적성 검사 안내서를 회수했습니다.', 'info');
      return;
    }

    quest.guidebookCollected = true;
    this.addItem('item_career_guidebook', '진로 적성 검사 안내서', 1, '📘', {
      type: 'quest',
      effect: '진로 귐즨숑 선생님의 진로 적성 검사 안내서'
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('📘 5층 1:1 상담실 1 구석에서 [진로 적성 검사 안내서]를 회수했습니다!', 'success');

    if (quest.studentComforted) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [귐즨숑 선생님의 진로 의뢰] 모든 목표 달성! 귐즨숑 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  handleWorriedStudentInteraction(npc) {
    const quest = (this.playerData && this.playerData.quests) ? this.playerData.quests['quest_kwimjinsyong_career'] : null;

    // Case 1: Quest is in progress and player has the guidebook
    if (quest && quest.status === 'in_progress' && quest.guidebookCollected && !quest.studentComforted) {
      const emotionalDialog = `"어...? 귐즨숑 선생님께서 나를 위해 이런 편지를...?!\n\n『누구나 처음부터 완벽한 길을 알 수는 없단다. 작은 호기심과 좋아하는 일부터 시작하면 그것이 너만의 멋진 길이 되는 거야. 선생님은 언제나 너의 가능성을 믿는단다.』\n\n...정말 고마워! 나만 뒤처진 것 같아 두려웠는데 큰 용기가 생겼어. 나도 용기를 내서 진로상담실에 가볼게!"`;

      if (window.RPGDialog) {
        window.RPGDialog.show('진로를 고민하는 학생', emotionalDialog, '✨');
      } else {
        alert(`💬 [진로를 고민하는 학생]\n\n${emotionalDialog}`);
      }

      quest.studentComforted = true;
      this.removeItem('item_career_guidebook', 1);
      this.saveProgress();
      this.updateQuestTracker();

      if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
        window.AudioManager.playFanfare();
      }

      setTimeout(() => {
        this.showToast('🎉 [진로를 고민하는 학생]에게 격려 편지와 안내서를 전달했습니다! 귐즨숑 선생님께 보고하세요!', 'success');
      }, 600);
      return;
    }

    // Case 2: Quest is in progress but hasn't collected guidebook yet
    if (quest && quest.status === 'in_progress' && !quest.guidebookCollected) {
      const text = `"하아... 다들 자기가 하고 싶은 게 뚜렷한 것 같은데... 난 내가 뭘 잘하는지, 앞으로 뭐가 되고 싶은지 정말 모르겠어... 😔\n\n(💡 5층 진로상담실 책상에서 [진로 적성 검사 안내서]를 먼저 회수해야 귐즨숑 선생님의 격려 편지와 함께 전달할 수 있습니다.)"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('진로를 고민하는 학생', text, '😔');
      } else {
        alert(`💬 [진로를 고민하는 학생]\n\n${text}`);
      }
      return;
    }

    // Case 3: Already comforted or quest done
    if (quest && (quest.studentComforted || quest.status === 'done' || quest.status === 'completed')) {
      const text = `"귐즨숑 선생님의 편지 덕분에 큰 용기가 생겼어! 나도 용기를 내서 5층 진로상담실에 가볼 생각이야. 전해줘서 정말 고마워 친구야! 😊"`;
      if (window.RPGDialog) {
        window.RPGDialog.show('진로를 고민하는 학생', text, '😊');
      } else {
        alert(`💬 [진로를 고민하는 학생]\n\n${text}`);
      }
      return;
    }

    // Case 4: Default dialogue (quest not yet started)
    if (window.RPGDialog) {
      window.RPGDialog.show('진로를 고민하는 학생', npc.dialogue, '😔');
    } else {
      alert(`💬 [${npc.name}]\n\n"${npc.dialogue}"`);
    }
  }

  onComputerServerInspected() {
    if (!this.playerData || !this.playerData.quests) return;
    const quest = this.playerData.quests['quest_yosunyu_info'];
    if (!quest || quest.status !== 'in_progress') return;

    if (!quest.serverInspected) {
      quest.serverInspected = true;
      this.saveProgress();
      this.updateQuestTracker();
      this.showToast('💻 [요션유 선생님의 정보 과제] 1학년 3반 컴퓨터실 메인 서버 점검 완료! (1/1)', 'info');

      if (quest.usbCollected) {
        setTimeout(() => {
          if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
            window.AudioManager.playFanfare();
          }
          this.showToast('🎉 [요션유 선생님의 정보 과제] 모든 목표 달성! 요션유 선생님께 돌아가 의뢰를 완료하세요!', 'success');
        }, 500);
      }
    }
  }

  handleQuestUsbPickup(itemData) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_yosunyu_info'];
    if (!quest || quest.status !== 'in_progress') {
      const msg = '"정보 요션유 선생님의 파이썬 코딩 강의 자료가 담긴 고속 USB 같습니다.\n먼저 교무실의 요션유 선생님을 찾아가 의뢰를 수락하세요!"';
      if (window.RPGDialog) {
        window.RPGDialog.show('요션유의 알고리즘 USB', msg, '💾');
      } else {
        alert(msg);
      }
      return;
    }

    if (quest.usbCollected) {
      this.showToast('이미 알고리즘 USB를 회수했습니다.', 'info');
      return;
    }

    quest.usbCollected = true;
    this.addItem('item_yosunyu_usb', '요션유의 알고리즘 USB', 1, '💾', {
      type: 'quest',
      effect: '정보 요션유 선생님의 파이썬 코딩과 알고리즘 강의 자료가 담긴 고속 USB'
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('💾 1-2교실 구석에서 [요션유의 알고리즘 USB]를 회수했습니다!', 'success');

    if (quest.serverInspected) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [요션유 선생님의 정보 과제] 모든 목표 달성! 요션유 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  isQuestSketchbookCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_kimmijin_sketchbook')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_kimmijin_art'];
    if (!q) return false;
    return !!(q.sketchbookCollected || q.status === 'done');
  }

  isQuestMemoCollected() {
    if (typeof this.hasItem === 'function' && this.hasItem('item_joshua_memo')) return true;
    if (!this.playerData || !this.playerData.quests) return false;
    const q = this.playerData.quests['quest_joshua_intro'];
    if (!q) return false;
    return !!(q.memoCollected || q.status === 'done');
  }

  openQuestDispatchModal(questId, opts = {}) {
    const readOnly = !!(opts && opts.readOnly);
    const qDef = QUEST_DEFINITIONS[questId] || QUEST_DEFINITIONS['quest_joshua_intro'];
    if (!qDef) return;

    const modal = document.getElementById('modal-quest-dispatch');
    if (!modal) return;

    const status = this.getTeacherQuestStatus(qDef.id);
    const quest = (this.playerData && this.playerData.quests) ? this.playerData.quests[qDef.id] : null;

    // Teacher Profile
    const avatarEl = document.getElementById('quest-teacher-avatar');
    if (avatarEl) avatarEl.innerText = qDef.teacherAvatar || '👨‍🏫';

    const roleEl = document.getElementById('quest-teacher-role');
    if (roleEl) roleEl.innerText = qDef.teacherRole || '교사';

    const seatEl = document.getElementById('quest-teacher-seat');
    if (seatEl) {
      const seat = qDef.teacherSeat || '';
      if (seat && !seat.includes('번')) {
        seatEl.style.display = 'inline-block';
        seatEl.innerText = seat;
      } else {
        seatEl.style.display = 'none';
      }
    }

    const nameEl = document.getElementById('quest-teacher-name');
    if (nameEl) nameEl.innerText = qDef.teacherName;

    // Status Badge
    const badgeEl = document.getElementById('quest-status-badge');
    if (badgeEl) {
      if (status === 'locked') {
        badgeEl.style.background = '#fee2e2';
        badgeEl.style.color = '#dc2626';
        badgeEl.style.borderColor = '#f87171';
        badgeEl.innerText = '🔒 최소 Lv.' + (qDef.minLevel || 1) + ' 달성 필요';
      } else if (status === 'available') {
        badgeEl.style.background = '#fef08a';
        badgeEl.style.color = '#854d0e';
        badgeEl.style.borderColor = '#eab308';
        badgeEl.innerText = '⭐ 의뢰 가능';
      } else if (status === 'in_progress') {
        badgeEl.style.background = '#e2e8f0';
        badgeEl.style.color = '#334155';
        badgeEl.style.borderColor = '#94a3b8';
        badgeEl.innerText = '⏳ 진행 중';
      } else if (status === 'completed') {
        badgeEl.style.background = '#dcfce7';
        badgeEl.style.color = '#15803d';
        badgeEl.style.borderColor = '#22c55e';
        badgeEl.innerText = '🎉 의뢰 완수 (보고 가능)';
      } else if (status === 'done') {
        badgeEl.style.background = '#f1f5f9';
        badgeEl.style.color = '#64748b';
        badgeEl.style.borderColor = '#cbd5e1';
        badgeEl.innerText = '✅ 완료된 의뢰';
      }
    }

    // Quest Title
    const titleEl = document.getElementById('quest-modal-title');
    if (titleEl) titleEl.innerText = qDef.title;

    // Story Text
    const storyEl = document.getElementById('quest-modal-story');
    if (storyEl) {
      if (status === 'locked') {
        const pLevel = (this.playerData && this.playerData.level) || 1;
        storyEl.innerText = `반갑다! ${qDef.teacherName}이란다. 😊\n\n하지만 이 과제는 어느 정도 학교 생활과 모험에 익숙해진 학생에게 맡기고 싶단다.\n먼저 학교 곳곳을 모험하며 레벨 Lv.${qDef.minLevel} 이상을 달성한 뒤에 다시 나를 찾아와 주렴!\n\n(현재 나의 레벨: Lv.${pLevel} / 필요 레벨: Lv.${qDef.minLevel})`;
      } else if (status === 'available') storyEl.innerText = qDef.story || '';
      else if (status === 'in_progress') storyEl.innerText = qDef.inProgressStory || qDef.story || '';
      else if (status === 'completed') storyEl.innerText = qDef.completeStory || qDef.doneStory || qDef.story || '';
      else if (status === 'done') storyEl.innerText = qDef.doneStory || qDef.completeStory || qDef.story || '';
    }

    // Objectives List
    const objContainer = document.getElementById('quest-objectives-container');
    if (objContainer) {
      objContainer.innerHTML = '';
      qDef.objectives.forEach(obj => {
        const cur = obj.getCount(quest);
        const isDone = (status === 'done') || (cur >= obj.targetCount);
        const card = document.createElement('div');
        card.style.cssText = `
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 9px 12px;
          border-radius: 8px;
          background: ${isDone ? '#f0fdf4' : '#fffbeb'};
          border: 1.5px solid ${isDone ? '#86efac' : '#fcd34d'};
          font-size: 13px;
        `;
        card.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 16px;">${isDone ? '✅' : '📌'}</span>
            <span style="font-weight: 700; color: ${isDone ? '#166534' : '#78350f'};">${obj.text}</span>
          </div>
          <div style="font-weight: 800; font-size: 12px; color: ${isDone ? '#15803d' : '#b45309'}; background: ${isDone ? '#dcfce7' : '#fef3c7'}; border: 1px solid ${isDone ? '#22c55e' : '#f59e0b'}; padding: 2px 8px; border-radius: 6px; white-space: nowrap;">
            ${isDone ? '완료' : `${cur.toLocaleString()} / ${obj.targetCount.toLocaleString()}${obj.unit || ''}`}
          </div>
        `;
        objContainer.appendChild(card);
      });
    }

    // Rewards List
    const rewContainer = document.getElementById('quest-rewards-container');
    if (rewContainer) {
      rewContainer.innerHTML = '';
      qDef.rewards.forEach(r => {
        const pill = document.createElement('div');
        pill.style.cssText = `
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: #ffffff;
          border: 1.5px solid #f59e0b;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 800;
          color: #78350f;
          box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        `;
        pill.innerText = r.label;
        rewContainer.appendChild(pill);
      });
    }

    // Actions Buttons
    const actContainer = document.getElementById('quest-actions-container');
    if (actContainer) {
      actContainer.innerHTML = '';

      if (status === 'locked' || status === 'prereq_locked') {
        const pLevel = (this.playerData && this.playerData.level) || 1;
        const btnLocked = document.createElement('button');
        btnLocked.disabled = true;
        btnLocked.style.cssText = 'padding: 8px 20px; font-size: 13px; font-weight: 800; background: #64748b; color: #cbd5e1; border: 1.5px solid #475569; border-radius: 8px; cursor: not-allowed;';
        if (status === 'prereq_locked') {
          const preDef = qDef.requiresDone && QUEST_DEFINITIONS[qDef.requiresDone];
          btnLocked.innerText = preDef ? `🔒 선행 의뢰 [${preDef.title}] 완료 후 수락 가능` : '🔒 선행 의뢰 완료 후 수락 가능';
        } else {
          btnLocked.innerText = `🔒 Lv.${qDef.minLevel} 달성 후 수락 가능 (현재 Lv.${pLevel})`;
        }
        actContainer.appendChild(btnLocked);

        const btnClose = document.createElement('button');
        btnClose.className = 'btn-secondary';
        btnClose.style.cssText = 'padding: 8px 18px; font-size: 13px; border-radius: 8px; cursor: pointer;';
        btnClose.innerText = '닫기';
        btnClose.addEventListener('click', () => this.closeQuestDispatchModal());
        actContainer.appendChild(btnClose);

      } else if (status === 'available') {
        if (readOnly) {
          const btnNpcInfo = document.createElement('button');
          btnNpcInfo.disabled = true;
          btnNpcInfo.style.cssText = 'padding: 8px 18px; font-size: 12.5px; font-weight: 800; background: #334155; color: #cbd5e1; border: 1.5px solid #475569; border-radius: 8px; cursor: not-allowed;';
          btnNpcInfo.innerText = '📍 해당 NPC를 직접 찾아가 수락하세요';
          actContainer.appendChild(btnNpcInfo);

          const btnClose = document.createElement('button');
          btnClose.className = 'btn-secondary';
          btnClose.style.cssText = 'padding: 8px 18px; font-size: 13px; border-radius: 8px; cursor: pointer;';
          btnClose.innerText = '닫기';
          btnClose.addEventListener('click', () => this.closeQuestDispatchModal());
          actContainer.appendChild(btnClose);
        } else {
          const btnReject = document.createElement('button');
          btnReject.className = 'btn-secondary';
          btnReject.style.cssText = 'padding: 8px 18px; font-size: 13px; border-radius: 8px; cursor: pointer;';
          btnReject.innerText = '❌ 나중에 하기';
          btnReject.addEventListener('click', () => this.closeQuestDispatchModal());
          actContainer.appendChild(btnReject);

          const btnAccept = document.createElement('button');
          btnAccept.className = 'btn-primary';
          btnAccept.style.cssText = 'padding: 8px 22px; font-size: 13.5px; font-weight: 900; background: linear-gradient(135deg, #15803d, #16a34a); border: 2px solid #86efac; color: #fff; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 10px rgba(22, 163, 74, 0.3);';
          btnAccept.innerText = '📜 의뢰 수락하기 (Accept)';
          btnAccept.addEventListener('click', () => this.acceptQuest(qDef.id));
          actContainer.appendChild(btnAccept);
        }

      } else if (status === 'in_progress') {
        const btnClose = document.createElement('button');
        btnClose.className = 'btn-primary';
        btnClose.style.cssText = 'padding: 8px 22px; font-size: 13.5px; font-weight: 900; background: linear-gradient(135deg, #0369a1, #0284c7); border: 2px solid #7dd3fc; color: #fff; border-radius: 8px; cursor: pointer;';
        btnClose.innerText = '🧭 계속 모험하기 (닫기)';
        btnClose.addEventListener('click', () => this.closeQuestDispatchModal());
        actContainer.appendChild(btnClose);

      } else if (status === 'completed') {
        if (readOnly) {
          const btnNpcTurnIn = document.createElement('button');
          btnNpcTurnIn.disabled = true;
          btnNpcTurnIn.style.cssText = 'padding: 8px 18px; font-size: 12.5px; font-weight: 800; background: #1e293b; color: #86efac; border: 1.5px solid #22c55e; border-radius: 8px; cursor: not-allowed;';
          btnNpcTurnIn.innerText = '📍 해당 NPC에게 가서 보상을 수령하세요!';
          actContainer.appendChild(btnNpcTurnIn);

          const btnClose = document.createElement('button');
          btnClose.className = 'btn-secondary';
          btnClose.style.cssText = 'padding: 8px 18px; font-size: 13px; border-radius: 8px; cursor: pointer;';
          btnClose.innerText = '닫기';
          btnClose.addEventListener('click', () => this.closeQuestDispatchModal());
          actContainer.appendChild(btnClose);
        } else {
          const btnTurnIn = document.createElement('button');
          btnTurnIn.className = 'btn-primary';
          btnTurnIn.style.cssText = 'padding: 10px 24px; font-size: 14px; font-weight: 900; background: linear-gradient(135deg, #16a34a, #22c55e); border: 2px solid #bbf7d0; color: #fff; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 14px rgba(34, 197, 94, 0.45); animation: pulse 1.5s infinite;';
          btnTurnIn.innerText = '🎁 의뢰 완료 보고 & 특별 보상 수령하기!';
          btnTurnIn.addEventListener('click', () => this.completeQuest(qDef.id));
          actContainer.appendChild(btnTurnIn);
        }

      } else if (status === 'done') {
        const btnDone = document.createElement('button');
        btnDone.className = 'btn-secondary';
        btnDone.style.cssText = 'padding: 8px 20px; font-size: 13px; border-radius: 8px; cursor: pointer;';
        btnDone.innerText = '확인 (닫기)';
        btnDone.addEventListener('click', () => this.closeQuestDispatchModal());
        actContainer.appendChild(btnDone);
      }
    }

    modal.classList.remove('hidden');

    if (!this._questDispatchModalInitialized) {
      this._questDispatchModalInitialized = true;
      const btnCloseX = document.getElementById('btn-close-quest-dispatch-x');
      if (btnCloseX) btnCloseX.addEventListener('click', () => this.closeQuestDispatchModal());
      modal.addEventListener('click', (e) => {
        if (e.target === modal) this.closeQuestDispatchModal();
      });
    }

    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
  }

  closeQuestDispatchModal() {
    const modal = document.getElementById('modal-quest-dispatch');
    if (modal) modal.classList.add('hidden');
  }

  acceptQuest(questId) {
    const qDef = (typeof QUEST_DEFINITIONS !== 'undefined') ? QUEST_DEFINITIONS[questId] : null;
    if (qDef && qDef.minLevel) {
      const pLevel = (this.playerData && this.playerData.level) || 1;
      if (pLevel < qDef.minLevel) {
        if (window.AudioManager && window.AudioManager.playDeny) window.AudioManager.playDeny();
        this.showToast(`🔒 최소 레벨 Lv.${qDef.minLevel} 이상 필요합니다! (현재: Lv.${pLevel})`, 'warning');
        return;
      }
    }
    if (qDef && qDef.requiresDone) {
      const pre = this.playerData.quests && this.playerData.quests[qDef.requiresDone];
      if (!pre || pre.status !== 'done') {
        if (window.AudioManager && window.AudioManager.playDeny) window.AudioManager.playDeny();
        this.showToast('🔒 이전 연계 모험 의뢰를 먼저 완료해야 수락할 수 있습니다!', 'warning');
        return;
      }
    }
    if (!this.playerData.quests) this.playerData.quests = {};
    this.playerData.quests[questId] = {
      status: 'in_progress',
      quizCount: 0,
      memoCollected: false,
      textbookCollected: false,
      acidRainScore: 0,
      sketchbookCollected: false,
      jumpSuccess: false,
      serverInspected: false,
      usbCollected: false,
      guidebookCollected: false,
      studentComforted: false,
      acceptedAt: Date.now()
    };
    this.saveProgress();
    this.updateQuestTracker();
    this.closeQuestDispatchModal();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    if (questId === 'quest_joshua_intro') {
      this.showToast('📜 [Joshua 선생님의 특별 지령] 수락 완료! 1-1 교실 교탁(영어 퀴즈 2회)과 6층 탕비실(단어 메모)을 조사하세요.', 'success');
    } else if (questId === 'quest_okchohan_social') {
      this.showToast('📜 [옥촣한 선생님의 사회 과제] 수락 완료! 1-3 컴퓨터실(산성비 1,000점)과 교무실 인쇄실(사회 교재)을 확인하세요.', 'success');
    } else if (questId === 'quest_kimmijin_art') {
      this.showToast('🎨 [김진믜 선생님의 미술 프로젝트] 수락 완료! 운동장 스탠드 파란 벤치(스케치북)와 개나리 꽃잎(3송이)을 모아오세요.', 'success');
    } else if (questId === 'quest_yosunyu_info') {
      this.showToast('💻 [요션유 선생님의 정보 과제] 수락 완료! 1-3 컴퓨터실(메인 서버 점검)과 1-2 교실 구석(알고리즘 USB)을 확인하세요.', 'success');
    } else if (questId === 'quest_kwimjinsyong_career') {
      this.showToast('🌟 [귐즨숑 선생님의 진로 의뢰] 수락 완료! 5층 진로상담실(안내서 회수) 후 6층 창가의 학생에게 전달하세요.', 'success');
    } else if (questId === 'quest_library_missing_books') {
      this.showToast('📚 [사서 선생님의 의뢰] 수락 완료! 운동장 스탠드, 교무실, 역사관의 분실도서 3권을 찾아오세요.', 'success');
    } else if (questId === 'quest_health_emergency') {
      this.showToast('🩺 [사라진 활력의 비약] 수락 완료! 보건실 구급약 캐비닛 → 2층 도서관 자연과학 서가 → 허브 10개를 모아오세요.', 'success');
    } else if (questId === 'quest_wee_heart_signal') {
      this.showToast('🕊️ [체육관의 신호] 수락 완료! Wee클래스 우체통 → 체육관 [📦 창고] & [🎛️ 체육관 방송실]을 탐험하세요.', 'success');
    } else if (questId === 'quest_wee_hope_broadcast') {
      this.showToast('💖 [희망의 종소리] 수락 완료! 보건 선생님 인증 → 체육관 [🎤 강연 무대] 스피치 → Wee클래스 허브차 다과!', 'success');
    } else {
      this.showToast(`📜 [${(qDef && qDef.title) ? qDef.title : '의뢰'}] 수락 완료!`, 'success');
    }
  }

  completeQuest(questId) {
    const qDef = QUEST_DEFINITIONS[questId];
    if (!qDef) return;
    const quest = this.playerData.quests && this.playerData.quests[questId];
    if (!quest || (quest.status !== 'in_progress' && quest.status !== 'completed')) return;

    const allDone = qDef.objectives.every(obj => obj.getCount(quest) >= obj.targetCount);
    if (!allDone) {
      this.showToast('⚠️ 아직 의뢰 목표를 모두 달성하지 못했습니다!', 'warning');
      return;
    }

    if (typeof this.canUseAuthoritativeServerApi === 'function' && this.canUseAuthoritativeServerApi()) {
      this._completeQuestOnServer(questId, qDef);
      return;
    }

    quest.status = 'done';
    quest.completedAt = Date.now();

    // Grant configured rewards
    if (Array.isArray(qDef.rewards)) {
      qDef.rewards.forEach(r => {
        if (r.type === 'gold') this.addGold(r.amount);
        else if (r.type === 'exp') this.addExp(r.amount);
        else if (r.type === 'item') {
          this.addItem(r.itemKey, r.itemName, r.count || 1, r.icon || '📦', r.meta || { type: 'material' });
        }
      });
    }

    // Cleanup turn-in quest items
    if (qDef.cleanupItem) {
      this.removeItem(qDef.cleanupItem, 1);
    } else if (questId === 'quest_joshua_intro') {
      this.removeItem('item_joshua_memo', 1);
    } else if (questId === 'quest_pe_errand') {
      this.removeItem('item_gym_key', 1);
    } else if (questId === 'quest_jawsdong_cleanup') {
      this.removeItem('item_lost_pe_ball', 1);
      this.removeItem('item_wet_team_vests', 1);
    } else if (questId === 'quest_library_missing_books') {
      this.removeItem('item_lib_book_pg', 1);
      this.removeItem('item_lib_book_of', 1);
      this.removeItem('item_lib_book_hi', 1);
    } else if (questId === 'quest_health_emergency') {
      this.removeItem('item_herb', 10);
    }

    if (qDef.unlockTitle) {
      if (!Array.isArray(this.playerData.titles)) this.playerData.titles = [];
      if (!this.playerData.titles.includes(qDef.unlockTitle)) {
        this.playerData.titles.push(qDef.unlockTitle);
      }
    }

    this.recalcCombatStats();
    this.updatePlayerNameDisplay();

    this.saveProgress();
    this.updateQuestTracker();
    this.closeQuestDispatchModal();
    this._notifyQuestCompleted(questId, qDef);
  }

  _notifyQuestCompleted(questId, qDef) {
    if (questId === 'quest_library_missing_books') {
      this.showToast('📚 [도서관 의뢰 완료] 분실도서 3권을 모두 반납하고 보상을 획득했습니다!', 'success');
    } else if (questId === 'quest_health_emergency') {
      this.showToast('🩺 [사라진 활력의 비약 완수!] 복도 맞은편 [🕊️ Wee클래스 전문상담 선생님]에게 이야기가 이어집니다!', 'success');
    } else if (questId === 'quest_wee_heart_signal') {
      this.showToast('🕊️ [체육관의 신호 완수!] 상담 선생님과 대화를 이어 마지막 여정을 시작해 보세요!', 'success');
    } else if (questId === 'quest_wee_hope_broadcast') {
      this.showToast('💖 [희망의 종소리 대완결!] [✨ 특수 강화 스텐 조각 x2] & [🍱 정제된 영양의 정수 x4] 등 최종 보상을 획득했습니다!', 'success');
    }
    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }
    this.showToast(`🎉 [${qDef.title}] 완료! 특별 보상을 획득했습니다!`, 'success');
  }

  async _completeQuestOnServer(questId, qDef) {
    if (this._questTxnBusy) return;
    this._questTxnBusy = true;
    try {
      await this.flushProgressSync();
      const res = await fetch('/api/quest/complete', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: this.playerData.studentId,
          questId
        })
      });
      const data = await res.json();
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '의뢰 완료 검증에 실패했습니다.', 'warning');
        return;
      }
      this.applyAuthoritativeServerState(data);
      this.updatePlayerNameDisplay();
      this.updateQuestTracker();
      this.closeQuestDispatchModal();
      this._notifyQuestCompleted(questId, qDef);
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 의뢰를 완료하지 못했습니다.', 'error');
    } finally {
      this._questTxnBusy = false;
    }
  }

  handleQuestSocialBookPickup(itemData) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_okchohan_social'];
    if (!quest || quest.status !== 'in_progress') {
      const msg = '"사회 옥촣한 선생님의 핵심 사회 탐구 수업 교재 같습니다.\n먼저 옥촣한 선생님을 찾아가 의뢰를 수락하세요!"';
      if (window.RPGDialog) {
        window.RPGDialog.show('옥촣한의 사회 탐구 교재', msg, '📘');
      } else {
        alert(msg);
      }
      return;
    }

    if (quest.textbookCollected) {
      this.showToast('이미 사회 교재를 회수했습니다.', 'info');
      return;
    }

    quest.textbookCollected = true;
    this.addItem('item_okchohan_textbook', '옥촣한의 사회 탐구 교재', 1, '📘', {
      type: 'quest',
      effect: '사회 옥촣한 선생님의 핵심 사회 탐구 수업 교재'
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('📘 교무실 인쇄실 근처에서 [옥촣한의 사회 탐구 교재]를 회수했습니다!', 'success');

    if ((quest.acidRainScore || 0) >= 1000) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [옥촣한 선생님의 사회 과제] 모든 목표 달성! 옥촣한 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  handleQuestSketchbookPickup(itemData) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_kimmijin_art'];
    if (!quest || quest.status !== 'in_progress') {
      const msg = '"미술 김진믜 선생님의 섬세한 풍경화 스케치북 같습니다.\n먼저 미술 김진믜 선생님을 찾아가 의뢰를 수락하세요!"';
      if (window.RPGDialog) {
        window.RPGDialog.show('김진믜의 풍경화 스케치북', msg, '🎨');
      } else {
        alert(msg);
      }
      return;
    }

    if (quest.sketchbookCollected) {
      this.showToast('이미 스케치북을 회수했습니다.', 'info');
      return;
    }

    quest.sketchbookCollected = true;
    this.addItem('item_kimmijin_sketchbook', '김진믜의 풍경화 스케치북', 1, '🎨', {
      type: 'quest',
      effect: '미술 김진믜 선생님의 섬세한 풍경화 스케치북'
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('🎨 운동장 스탠드 파란색 벤치에서 [김진믜의 풍경화 스케치북]을 회수했습니다!', 'success');

    const curFlowers = (this.getItemCount('item_forsythia') || 0);
    if (curFlowers >= 3) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [김진믜 선생님의 미술 프로젝트] 모든 목표 달성! 김진믜 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  handleQuestMemoPickup(itemData) {
    if (!this.playerData.quests) this.playerData.quests = {};
    const quest = this.playerData.quests['quest_joshua_intro'];
    if (!quest || quest.status !== 'in_progress') {
      const msg = '"Joshua 선생님의 핵심 영단어 시험 필기 메모 같습니다.\n먼저 Joshua 선생님을 찾아가 의뢰를 수락하세요!"';
      if (window.RPGDialog) {
        window.RPGDialog.show('Joshua의 영단어 메모', msg, '📝');
      } else {
        alert(msg);
      }
      return;
    }

    if (quest.memoCollected) {
      this.showToast('이미 단어 메모를 회수했습니다.', 'info');
      return;
    }

    quest.memoCollected = true;
    this.addItem('item_joshua_memo', 'Joshua의 단어 메모', 1, '📝', {
      type: 'quest',
      effect: 'Joshua 선생님이 탕비실에 떨어뜨린 3학년 영어 핵심 단어장 메모'
    });
    this.saveProgress();
    this.updateQuestTracker();

    if (window.AudioManager && typeof window.AudioManager.playCollect === 'function') {
      window.AudioManager.playCollect();
    }

    this.showToast('📝 탕비실 구석에서 [Joshua의 단어 메모]를 회수했습니다!', 'success');

    if ((quest.quizCount || 0) >= 2) {
      setTimeout(() => {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast('🎉 [Joshua의 특별 지령] 모든 목표 달성! 6층 교무실 Joshua 선생님께 돌아가 의뢰를 완료하세요!', 'success');
      }, 500);
    }
  }

  onQuizSolved(sourceType, room) {
    if (!this.playerData || !this.playerData.quests) return;

    // 1. Joshua 퀘스트 진행도 체크 (1-1 교실)
    const questJoshua = this.playerData.quests['quest_joshua_intro'];
    if (questJoshua && questJoshua.status === 'in_progress' && room === 'room_701') {
      const prevCount = questJoshua.quizCount || 0;
      if (prevCount < 2) {
        questJoshua.quizCount = prevCount + 1;
        this.saveProgress();
        this.updateQuestTracker();
        this.showToast(`📜 [Joshua의 특별 지령] 1학년 1반 영어 퀴즈 완수! (${questJoshua.quizCount}/2)`, 'info');

        if (questJoshua.quizCount >= 2 && questJoshua.memoCollected) {
          setTimeout(() => {
            if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
              window.AudioManager.playFanfare();
            }
            this.showToast('🎉 [Joshua의 특별 지령] 모든 목표 달성! 6층 교무실 Joshua 선생님께 돌아가 의뢰를 완료하세요!', 'success');
          }, 600);
        }
      }
    }
  }

  onAcidRainScore(score, isFinal = false) {
    if (!this.playerData) return;
    const numericScore = Math.max(0, Math.floor(Number(score) || 0));
    let dirty = false;

    if (!this.playerData.isTeacher && numericScore > (Number(this.playerData.acidRainBestScore) || 0)) {
      this.playerData.acidRainBestScore = numericScore;
      dirty = true;
      if (isFinal) {
        this.showToast(`⚡ [산성비 최고기록 갱신!] ${numericScore.toLocaleString()}점! (매일 08:00 1위에게 번개 오라·말풍선!)`, 'success');
      }
    }

    const quest = this.playerData.quests && this.playerData.quests['quest_okchohan_social'];
    if (quest && quest.status === 'in_progress') {
      const prevScore = quest.acidRainScore || 0;
      if (numericScore > prevScore) {
        quest.acidRainScore = numericScore;
        dirty = true;
        this.updateQuestTracker();

        if (numericScore >= 1000 && prevScore < 1000) {
          if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
            window.AudioManager.playFanfare();
          }
          this.showToast(`🎉 [옥촣한 선생님의 사회 과제] 산성비 타자 ${numericScore.toLocaleString()}점 달성! (1,000점 돌파!)`, 'success');

          if (quest.textbookCollected) {
            setTimeout(() => {
              this.showToast('🎉 [옥촣한 선생님의 사회 과제] 모든 목표 달성! 옥촣한 선생님께 돌아가 의뢰를 완료하세요!', 'success');
            }, 600);
          }
        }
      }
    }

    if (dirty) {
      this.saveProgress();
    }
  }

  // =========================================================================
  // 🎁 평일 짝수 정각(08~16시) 비밀 보물상자 (위치 비공개 · 10% 신비한 마력 조각)
  // =========================================================================
  onTreasureChestUpdate(state) {
    if (this._treasureTimerInterval) {
      clearInterval(this._treasureTimerInterval);
      this._treasureTimerInterval = null;
    }

    const offsetMs = (state && typeof state.serverNow === 'number') ? (state.serverNow - Date.now()) : 0;
    this._treasureClockOffsetMs = offsetMs;

    if (!state || !state.active || !state.chestId) {
      this.activeTreasureChest = null;
      if (this.engine && typeof this.engine.setActiveTreasureChest === 'function') {
        this.engine.setActiveTreasureChest(null);
      }
      const banner = document.getElementById('treasure-alert-banner');
      if (banner) banner.classList.add('hidden');
      const tBadge = document.getElementById('teacher-treasure-status-badge');
      if (tBadge) {
        delete tBadge.dataset.chestId;
        tBadge.innerText = '🎁 보물상자 대기중 (평일 짝수 정각)';
        tBadge.style.background = 'rgba(148, 163, 184, 0.15)';
        tBadge.style.borderColor = '#64748b';
        tBadge.style.color = '#cbd5e1';
      }

      if (state && state.expired && state.hourLabel) {
        this.showToast(`⌛ [${state.hourLabel}] 비밀 보물상자 제한시간(15분)이 종료되어 사라졌습니다.`, 'info');
      }
      return;
    }

    const prevId = this.activeTreasureChest ? this.activeTreasureChest.chestId : null;
    this.activeTreasureChest = state;
    if (this.engine && typeof this.engine.setActiveTreasureChest === 'function') {
      this.engine.setActiveTreasureChest(state);
    }

    const textEl = document.getElementById('treasure-alert-text');
    if (textEl) {
      const tag = state.hourLabel ? `[${state.hourLabel}] ` : '';
      textEl.innerText = `${tag}비밀 보물상자 출현!`;
    }
    const tBadge = document.getElementById('teacher-treasure-status-badge');
    if (tBadge && tBadge.dataset.chestId !== state.chestId) {
      tBadge.dataset.chestId = state.chestId;
      tBadge.innerText = `🎁 보물상자 출현중 (${state.hourLabel || '진행중'})`;
      tBadge.style.background = 'rgba(245, 158, 11, 0.18)';
      tBadge.style.borderColor = '#fbbf24';
      tBadge.style.color = '#fef08a';
    }

    this.updateTreasureAlertBanner();
    this._treasureTimerInterval = setInterval(() => this.updateTreasureAlertBanner(), 1000);

    if (prevId !== state.chestId && (!this.modalLogin || this.modalLogin.classList.contains('hidden'))) {
      if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
        window.AudioManager.playSelect();
      }
    }
  }

  updateTreasureAlertBanner() {
    const banner = document.getElementById('treasure-alert-banner');
    const timerEl = document.getElementById('treasure-alert-timer');
    const tc = this.activeTreasureChest;
    if (!tc || !tc.active) {
      if (banner) banner.classList.add('hidden');
      if (this._treasureTimerInterval) {
        clearInterval(this._treasureTimerInterval);
        this._treasureTimerInterval = null;
      }
      return;
    }

    const serverNow = Date.now() + (Number(this._treasureClockOffsetMs) || 0);
    const remainMs = Math.max(0, (Number(tc.expiresAt) || 0) - serverNow);
    if (remainMs <= 0) {
      this.onTreasureChestUpdate({ active: false });
      return;
    }

    if (banner) banner.classList.remove('hidden');
    if (timerEl) {
      const totalSec = Math.ceil(remainMs / 1000);
      const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const ss = String(totalSec % 60).padStart(2, '0');
      timerEl.innerText = `${mm}:${ss}`;
    }
  }

  onTreasureChestClaimed(info) {
    this.onTreasureChestUpdate({ active: false });
    if (!info) return;
    const mySid = String((this.playerData && this.playerData.studentId) || '').trim();
    if (mySid && info.winnerStudentId && mySid === String(info.winnerStudentId)) {
      return;
    }
    const extraNote = (info.tier === 'legend' || info.tier === 'rare')
      ? ` (${info.tierBadge || ''} ${info.rewardText || ''})`
      : (info.wonGem ? ` (💎 ${info.gemName || '신비한 마력 조각'} 획득!)` : '');
    this.showToast(`🎉 [${info.winnerName || '학생'}] 님이 비밀 보물상자를 가장 먼저 찾았습니다!${extraNote}`, 'info');
  }

  handleTreasureChestInteraction(chest) {
    if (!this.playerData || !this.playerData.studentId) return;
    const tc = (chest && chest.chestId) ? chest : this.activeTreasureChest;
    if (!tc || !tc.active) {
      this.showToast('이미 사라진 보물상자입니다!', 'info');
      return;
    }

    if (this.playerData.isTeacher) {
      if (window.TreasureGiftWheel && typeof window.TreasureGiftWheel.open === 'function') {
        window.TreasureGiftWheel.open({ previewMode: true });
      } else {
        this.showGameDialog(
          '👑 교사 확인',
          `"비밀 보물상자(${tc.hourLabel || ''})가 정상 배치되어 있습니다!\n교사 계정은 비밀 보물상자를 소모하지 않습니다."`,
          '🎁'
        );
      }
      return;
    }

    let q = (this.quizManager && typeof this.quizManager.getRandomQuestion === 'function')
      ? this.quizManager.getRandomQuestion(['1단원', '2단원', '3단원', '4단원', '5단원', '6단원'], { allowListening: false })
      : null;
    if (!q || !Array.isArray(q.options) || q.options.length === 0) {
      q = {
        question: '"harmonious"의 뜻으로 알맞은 것은?',
        options: ['조화로운', '이기적인', '어색한', '시끄러운'],
        answer: '조화로운'
      };
    }

    const chestId = tc.chestId;
    this.openAdventureQuizModal({
      title: '🎁 비밀 보물상자 봉인 해제',
      question: q.question,
      options: q.options,
      answerExact: q.answer,
      singleColumn: false,
      successFeedback: '🔓 봉인 해제 성공! 서버에서 보상을 확인하는 중...',
      onSolved: () => this.claimTreasureChestFromServer(chestId)
    });
  }

  async claimTreasureChestFromServer(chestId) {
    if (this._treasureClaimBusy || !this.playerData || !this.playerData.studentId) return;
    this._treasureClaimBusy = true;
    const feedEl = document.getElementById('career-clue-feedback');
    const feedTextEl = document.getElementById('career-clue-feedback-text');
    try {
      const res = await fetch('/api/treasure/claim', {
        method: 'POST',
        headers: this.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: this.playerData.studentId,
          chestId
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        const errMsg = (data && (data.error || data.message)) || '아쉽지만 다른 친구가 먼저 보물상자를 열었거나 시간이 종료되었습니다!';
        this.onTreasureChestUpdate({ active: false });
        if (feedEl && feedTextEl) {
          feedEl.classList.remove('hidden');
          feedEl.style.borderColor = '#f59e0b';
          feedEl.style.background = '#fffbeb';
          feedTextEl.innerHTML = this.escapeHtml(errMsg);
        }
        this.showToast(errMsg, 'warning');
        return;
      }

      const authPayload = (data.progress && typeof data.progress === 'object') ? data.progress : data;
      this.applyAuthoritativeServerState(authPayload);
      this.updatePlayerNameDisplay();
      if (typeof this.updateStatsUI === 'function') this.updateStatsUI();

      this.onTreasureChestUpdate({ active: false });

      // 봉인 해제 퀴즈 창을 닫고 바로 선물 원판 팝업 오픈!
      const quizModal = document.getElementById('modal-career-clue');
      if (quizModal) quizModal.classList.add('hidden');

      const rewardLine = `🪙 +${data.goldGained || 200}G · ✨ +${data.expGained || 200} EXP`;
      if (window.TreasureGiftWheel && typeof window.TreasureGiftWheel.open === 'function') {
        window.TreasureGiftWheel.open({
          serverData: data,
          onDone: () => {
            this.showToast(
              data.wheel && data.wheel.rewardText
                ? `🎁 보물상자 획득 완료! (${rewardLine} · ${data.wheel.rewardText})`
                : `🎁 보물상자 보상 획득! (${rewardLine})`,
              'success'
            );
          }
        });
      } else {
        if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        }
        this.showToast(`🎁 보물상자 보상 획득! (${rewardLine})`, 'success');
      }
    } catch (err) {
      this.showToast('잠시 연결이 불안정해 보물상자 보상을 받지 못했습니다.', 'error');
    } finally {
      this._treasureClaimBusy = false;
    }
  }

  // =========================================================================
  // 📜 TOP-LEFT FLOATING QUEST TRACKER HUD
  // =========================================================================
  initQuestTracker() {
    const trackerEl = document.getElementById('quest-tracker-hud');
    if (!trackerEl) return;

    const header = document.getElementById('quest-tracker-header');
    const toggleBtn = document.getElementById('btn-toggle-quest-tracker');
    if (header) {
      header.addEventListener('click', (e) => {
        trackerEl.classList.toggle('collapsed');
        if (toggleBtn) {
          toggleBtn.innerText = trackerEl.classList.contains('collapsed') ? '▲' : '▼';
        }
      });
    }

    const body = document.getElementById('quest-tracker-body');
    if (body) {
      body.addEventListener('click', () => {
        const active = this.getActiveQuest();
        if (!active) return;
        if (active.isHiddenCareer) {
          if (active.id === 'hidden_career_1') {
            const hasBm = !!(this.playerData && this.playerData.hasHangangwooBookmark);
            const msg = hasBm
              ? '한강우 선생님 연구석에서 [격려의 책갈피]를 찾았습니다!\n\n5층 진로상담실 우측 [1:1 상담실 1]로 돌아가 편지 옆에 책갈피를 꽂아주세요. (보상: 🍂 황금 은행잎 1개)'
              : '6층 교무실 [한강우 선생님 연구석]을 조사해 10년 전 선배의 메모와 책갈피를 찾아보세요!\n\n완료 시 5층 진로실 [1:1 상담실 1]에서 🍂 황금 은행잎 1개를 받을 수 있습니다.';
            if (window.RPGDialog) window.RPGDialog.show('📜 [특별 의뢰] 10년 전 선배의 고민', msg, '📜');
          } else if (active.id === 'hidden_career_2') {
            const hCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_herb') : 0) || 0;
            const fCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_forsythia') : 0) || 0;
            const ready = hCnt >= 5 && fCnt >= 2;
            const msg = ready
              ? `재료가 모두 모였습니다!\n• 🌿 향긋한 허브: ${hCnt} / 5개\n• 🌼 노란 개나리 꽃잎: ${fCnt} / 2개\n\n5층 진로상담실 우측 [1:1 상담실 2]로 돌아가 특제 허브티를 달여보세요! (보상: 🍂 황금 은행잎 1개)`
              : `따뜻한 허브티를 달이기 위해 아래 재료를 모아오세요.\n• 🌿 향긋한 허브: ${hCnt} / 5개\n• 🌼 노란 개나리 꽃잎: ${fCnt} / 2개\n\n모아온 뒤 5층 진로실 [1:1 상담실 2]에서 완료할 수 있습니다. (보상: 🍂 황금 은행잎 1개)`;
            if (window.RPGDialog) window.RPGDialog.show('🍵 [특별 의뢰] 마음 치유의 특제 허브티', msg, '🍵');
          }
          return;
        }
        this.openQuestDispatchModal(active.id, { readOnly: true });
      });
    }

    this.updateQuestTracker();
  }

  getHiddenCareerQuestStatus(slotNum) {
    if (!this.playerData) return 'available';
    if (slotNum === 1) {
      const st = this.playerData.hiddenQuestCareer1;
      if (st === 'completed') return 'done';
      if (st === 'in_progress') return this.playerData.hasHangangwooBookmark ? 'completed' : 'in_progress';
      return 'available';
    }
    if (slotNum === 2) {
      const st = this.playerData.hiddenQuestCareer2;
      if (st === 'completed') return 'done';
      if (st === 'in_progress') {
        const hCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_herb') : 0) || 0;
        const fCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_forsythia') : 0) || 0;
        return (hCnt >= 5 && fCnt >= 2) ? 'completed' : 'in_progress';
      }
      return 'available';
    }
    return 'done';
  }

  getHiddenCareerQuestEntries() {
    if (!this.playerData) return [];
    const list = [];
    if (this.playerData.hiddenQuestCareer1 === 'in_progress') {
      list.push({
        id: 'hidden_career_1',
        isHiddenCareer: true,
        data: { status: this.playerData.hasHangangwooBookmark ? 'completed' : 'in_progress' },
        def: {
          title: '📜 10년 전 선배의 고민',
          teacherName: '1:1 상담실 1',
          teacherSeat: '5층 진로상담실',
          returnLocation: '5층 진로실',
          progressHint: '6층 교무실 한강우 선생님 연구석을 조사하세요.',
          objectives: [
            {
              id: 'bookmark',
              text: '한강우 선생님 연구석 책갈피 회수',
              targetCount: 1,
              getCount: () => (this.playerData && this.playerData.hasHangangwooBookmark ? 1 : 0)
            }
          ]
        }
      });
    }
    if (this.playerData.hiddenQuestCareer2 === 'in_progress') {
      const hCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_herb') : 0) || 0;
      const fCnt = (typeof this.getItemCount === 'function' ? this.getItemCount('item_forsythia') : 0) || 0;
      list.push({
        id: 'hidden_career_2',
        isHiddenCareer: true,
        data: { status: (hCnt >= 5 && fCnt >= 2) ? 'completed' : 'in_progress' },
        def: {
          title: '🍵 마음 치유의 특제 허브티',
          teacherName: '1:1 상담실 2',
          teacherSeat: '5층 진로상담실',
          returnLocation: '5층 진로실',
          progressHint: '허브 5개와 개나리 꽃잎 2개를 모아 상담실 2로!',
          objectives: [
            {
              id: 'herb',
              text: '🌿 향긋한 허브 수집',
              targetCount: 5,
              getCount: () => Math.min(5, (typeof this.getItemCount === 'function' ? this.getItemCount('item_herb') : 0) || 0)
            },
            {
              id: 'forsythia',
              text: '🌼 노란 개나리 꽃잎 수집',
              targetCount: 2,
              getCount: () => Math.min(2, (typeof this.getItemCount === 'function' ? this.getItemCount('item_forsythia') : 0) || 0)
            }
          ]
        }
      });
    }
    return list;
  }

  getActiveQuest() {
    if (this.playerData && this.playerData.quests) {
      for (const qId of Object.keys(this.playerData.quests)) {
        const q = this.playerData.quests[qId];
        if (q && (q.status === 'in_progress' || q.status === 'completed')) {
          const qDef = QUEST_DEFINITIONS[qId];
          if (qDef) return { id: qId, def: qDef, data: q };
        }
      }
    }
    const hiddenList = this.getHiddenCareerQuestEntries();
    if (hiddenList.length > 0) return hiddenList[0];
    return null;
  }

  updateQuestTracker() {
    const trackerEl = document.getElementById('quest-tracker-hud');
    if (!trackerEl) return;

    const active = this.getActiveQuest();
    if (!active) {
      trackerEl.classList.add('hidden');
      return;
    }

    const { id, def, data } = active;
    trackerEl.classList.remove('hidden');

    // Check completion of all objectives
    let allDone = true;
    for (const obj of def.objectives) {
      const cur = obj.getCount ? obj.getCount(data) : 0;
      if (cur < obj.targetCount) {
        allDone = false;
        break;
      }
    }

    if (allDone && data.status === 'in_progress') {
      data.status = 'completed';
    } else if (!allDone && data.status === 'completed') {
      data.status = 'in_progress';
    }

    // Badge
    const badgeEl = document.getElementById('quest-tracker-badge');
    if (badgeEl) {
      if (allDone) {
        badgeEl.innerText = '완수 가능! 🎁';
        badgeEl.className = 'quest-tracker-badge completed';
      } else {
        badgeEl.innerText = '진행 중';
        badgeEl.className = 'quest-tracker-badge in-progress';
      }
    }

    // Quest Name
    const nameEl = document.getElementById('quest-tracker-quest-name');
    if (nameEl) nameEl.innerText = def.title;

    // Meta (Teacher Role & Location)
    const metaEl = document.getElementById('quest-tracker-meta');
    if (metaEl) {
      const seatText = (def.teacherSeat && !def.teacherSeat.includes('번')) ? def.teacherSeat : '';
      metaEl.innerText = `의뢰인: ${def.teacherName}${seatText ? ` (${seatText})` : ''}`;
    }

    // Objectives List
    const objListEl = document.getElementById('quest-tracker-objectives');
    if (objListEl) {
      objListEl.innerHTML = '';
      def.objectives.forEach(obj => {
        const cur = obj.getCount ? obj.getCount(data) : 0;
        const isDone = cur >= obj.targetCount;
        const row = document.createElement('div');
        row.className = `quest-tracker-obj-item ${isDone ? 'done' : ''}`;
        row.innerHTML = `
          <div style="display:flex; align-items:center; gap:6px; overflow:hidden;">
            <span style="font-size:11px;">${isDone ? '✅' : '📌'}</span>
            <span style="font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:165px; font-weight:${isDone ? '700' : '500'};">${obj.text}</span>
          </div>
          <span style="font-size:10px; font-weight:800; padding:1px 5px; border-radius:4px; margin-left:4px; white-space:nowrap; ${isDone ? 'background:#dcfce7; color:#15803d;' : 'background:#fef3c7; color:#b45309;'}">
            ${isDone ? '완료' : `${cur}/${obj.targetCount}`}
          </span>
        `;
        objListEl.appendChild(row);
      });
    }

    // Hint
    const hintEl = document.getElementById('quest-tracker-hint');
    if (hintEl) {
      if (allDone) {
        const returnLoc = def.returnLocation || def.teacherSeat || '6층 교무실';
        hintEl.innerHTML = active.isHiddenCareer
          ? `🎁 <b>모든 목표 완수!</b> ${returnLoc} <b>${def.teacherName}</b>로 돌아가 완료하세요!`
          : `🎁 <b>모든 목표 완수!</b> ${returnLoc} <b>${def.teacherName}</b>께 돌아가 보상을 받으세요!`;
        hintEl.style.background = 'rgba(22, 101, 52, 0.25)';
        hintEl.style.borderColor = 'rgba(34, 197, 94, 0.4)';
        hintEl.style.color = '#bbf7d0';
      } else {
        const nextObj = (def.objectives || []).find(obj => (obj.getCount ? obj.getCount(data) : 0) < obj.targetCount);
        const hintText = def.progressHint || (nextObj ? nextObj.text : '목표를 진행하세요.');
        hintEl.innerHTML = `💡 ${hintText}`;
        hintEl.style.background = 'rgba(245, 158, 11, 0.12)';
        hintEl.style.borderColor = 'rgba(245, 158, 11, 0.25)';
        hintEl.style.color = '#fbbf24';
      }
    }

    // Extra active 1:1 counseling quests (shown cleanly beneath main quest if another quest is primary)
    const extraBox = document.getElementById('quest-tracker-extra-hidden');
    if (extraBox) {
      const extraHidden = this.getHiddenCareerQuestEntries().filter(item => item.id !== id);
      if (extraHidden.length === 0) {
        extraBox.classList.add('hidden');
        extraBox.style.display = 'none';
        extraBox.innerHTML = '';
      } else {
        extraBox.classList.remove('hidden');
        extraBox.style.display = 'flex';
        extraBox.innerHTML = extraHidden.map(item => {
          const objs = item.def.objectives || [];
          const doneAll = objs.every(o => (o.getCount ? o.getCount(item.data) : 0) >= o.targetCount);
          const summary = doneAll
            ? '🎁 5층 상담실 완료 가능!'
            : objs.map(o => `${o.text.replace(/^[^\s]+\s/, '')} ${o.getCount ? o.getCount(item.data) : 0}/${o.targetCount}`).join(' · ');
          return `<div style="font-size:10.5px; background:rgba(15,23,42,0.55); border:1px solid ${doneAll ? 'rgba(34,197,94,0.45)' : 'rgba(251,191,36,0.28)'}; border-radius:6px; padding:4px 7px;">
            <div style="font-weight:800; color:${doneAll ? '#86efac' : '#fde68a'};">${item.def.title}</div>
            <div style="font-size:10px; color:#cbd5e1; margin-top:1px;">${summary}</div>
          </div>`;
        }).join('');
      }
    }
  }

  // =========================================================================
  // 🗿 100주년 기념관 평지 광장 중간보스 [백년의 대리석 수호거상] 시스템
  // =========================================================================
  getMemorialMidBossClientState(now = Date.now()) {
    const offset = Number(this._memorialClockOffset) || 0;
    const adjNow = now + offset;
    const srv = this.memorialMidBossState;

    if (srv && typeof srv === 'object') {
      if (srv.isForced && srv.endsAt > adjNow && srv.status !== 'defeated') {
        return { ...srv, active: true, status: 'active' };
      }
      if (srv.status === 'defeated' && srv.nextSpawnAt > adjNow) {
        return { ...srv, active: false, status: 'defeated' };
      }
      if (srv.active && srv.endsAt > adjNow) {
        return { ...srv, active: true, status: 'active' };
      }
    }

    // Fallback KST :30~:50 schedule calculation
    const KST_OFFSET = 9 * 3600000;
    const kst = new Date(adjNow + KST_OFFSET);
    const y = kst.getUTCFullYear();
    const m = String(kst.getUTCMonth() + 1).padStart(2, '0');
    const d = String(kst.getUTCDate()).padStart(2, '0');
    const h = kst.getUTCHours();
    const min = kst.getUTCMinutes();
    const kstHourStartUtc = Date.UTC(y, kst.getUTCMonth(), kst.getUTCDate(), h, 0, 0, 0) - KST_OFFSET;
    const naturalWindowKey = `${y}-${m}-${d}-${String(h).padStart(2, '0')}`;
    const naturalStartAt = kstHourStartUtc + 30 * 60000;
    const naturalEndAt = kstHourStartUtc + 50 * 60000;
    const nextHourSpawnAt = kstHourStartUtc + 90 * 60000;

    const isDefeated = !!(srv && srv.status === 'defeated' && srv.windowKey === naturalWindowKey);
    const inWindow = (min >= 30 && min < 50);
    const active = inWindow && !isDefeated;
    return {
      id: 'boss_centennial_colossus',
      name: '백년의 대리석 수호거상',
      icon: '🗿',
      active,
      status: active ? 'active' : (isDefeated ? 'defeated' : 'waiting'),
      windowKey: naturalWindowKey,
      endsAt: active ? naturalEndAt : 0,
      nextSpawnAt: (min < 30 && !isDefeated) ? naturalStartAt : nextHourSpawnAt,
      defeatedBy: isDefeated && srv ? srv.defeatedBy : null,
      myAttempted: !!(srv && srv.windowKey === naturalWindowKey && srv.myAttempted),
      maxHp: 1000,
      atk: 75,
      def: 55,
      durationSec: 180,
      rewardGold: 200,
      rewardExp: 500
    };
  }

  onMemorialMidBossSync(state) {
    if (!state || typeof state !== 'object') return;
    if (state.serverNow) {
      this._memorialClockOffset = Number(state.serverNow) - Date.now();
    }
    const prev = this.memorialMidBossState;
    const keepAttempted = !!(prev && prev.windowKey === state.windowKey && prev.myAttempted && !state.myAttempted);
    this.memorialMidBossState = { ...state, ...(keepAttempted ? { myAttempted: true } : {}) };
    this.updateAdminMemorialBossBadge();
  }

  onMemorialMidBossSpawned(state) {
    this.onMemorialMidBossSync(state);
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const pLv = (this.playerData && Number(this.playerData.level)) || 1;
    if (isTeacher || pLv >= 15) {
      this.showToast('⚡ [중간보스 출현] 100주년 기념관 평지 광장에 [🗿 백년의 대리석 수호거상]이 20분간 강림했습니다!', 'info');
    }
  }

  onMemorialMidBossDefeated(data) {
    if (data && data.state) this.onMemorialMidBossSync(data.state);
    const winnerName = (data && data.winnerName) || '모험가';
    const isMe = !!(data && data.winnerStudentId && this.playerData && this.playerData.studentId === data.winnerStudentId);
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const pLv = (this.playerData && Number(this.playerData.level)) || 1;
    if (!isMe) {
      if (isTeacher || pLv >= 15) {
        this.showToast(`🏆 [선착순 토벌!] ${winnerName} 학생이 [🗿 백년의 대리석 수호거상]을 격파했습니다!`, 'success');
      }
      const isFightingColossus = !!(
        this.activeRaidConfig &&
        this.activeRaidConfig.isMemorialMidBoss &&
        this.modalBossRaid &&
        !this.modalBossRaid.classList.contains('hidden')
      );
      if (isFightingColossus && !(this.playerData && this.playerData.isTeacher)) {
        this.closeBossRaidModal({ resetMechanics: true });
        this.showGameDialog(
          '🗿 수호거상 선착순 토벌 종료',
          `⚡ 방금 [${winnerName}] 학생이 먼저 [🗿 백년의 대리석 수호거상]을 토벌했습니다!\n\n다음 출현 시각(:30)에 다시 도전해 보세요!`,
          '🏆'
        );
      }
    }
  }

  updateAdminMemorialBossBadge() {
    const badge = document.getElementById('admin-memorial-boss-badge');
    if (!badge) return;
    const st = this.getMemorialMidBossClientState();
    if (st.active) {
      badge.style.background = '#991b1b';
      badge.style.color = '#fef08a';
      badge.innerText = st.isForced ? '🔥 강제 출현 중' : '🔥 자동 출현 중 (:30~:50)';
    } else if (st.status === 'defeated') {
      badge.style.background = '#065f46';
      badge.style.color = '#a7f3d0';
      const who = st.defeatedBy && st.defeatedBy.name ? ` (${st.defeatedBy.name})` : '';
      badge.innerText = `✅ 토벌 완료${who}`;
    } else {
      badge.style.background = '#334155';
      badge.style.color = '#cbd5e1';
      badge.innerText = '⏳ 대기 중 (:30~:50 자동 출현)';
    }
  }

  async controlMemorialMidBossAdmin(action) {
    try {
      const res = await fetch('/api/admin/memorial-midboss/control', {
        method: 'POST',
        headers: this.getAuthoritativeApiHeaders(),
        body: JSON.stringify({ action })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.success) {
        this.showToast((data && data.error) || '수호거상 제어에 실패했습니다.', 'error');
        return;
      }
      if (data.state) this.onMemorialMidBossSync(data.state);
      this.showToast(data.message || '완료되었습니다.', 'success');
    } catch (e) {
      this.showToast('서버 통신 오류가 발생했습니다.', 'error');
    }
  }

  async handleMemorialMidBossInteraction() {
    if (this._memorialEnterBusy) return;
    this.recalcCombatStats();
    const isTeacher = !!(this.playerData && this.playerData.isTeacher);
    const sid = (this.playerData && this.playerData.studentId) || '';

    // 최신 서버 상태 동기화
    try {
      const q = sid ? `?studentId=${encodeURIComponent(sid)}` : '';
      const r = await fetch(`/api/memorial-midboss/state${q}`);
      const d = await r.json().catch(() => null);
      if (d && d.success && d.state) this.onMemorialMidBossSync(d.state);
    } catch (e) {}

    const st = this.getMemorialMidBossClientState();
    const fmtKst = (ts) => {
      const k = new Date((ts || Date.now()) + 9 * 3600000);
      return `${String(k.getUTCHours()).padStart(2, '0')}:${String(k.getUTCMinutes()).padStart(2, '0')}`;
    };

    if (!st.active) {
      const adjNow = Date.now() + (Number(this._memorialClockOffset) || 0);
      if (st.status === 'defeated') {
        const who = st.defeatedBy && st.defeatedBy.name ? st.defeatedBy.name : '선착순 영웅';
        const waitSec = Math.max(0, Math.ceil(((st.nextSpawnAt || adjNow) - adjNow) / 1000));
        const mm = String(Math.floor(waitSec / 60)).padStart(2, '0');
        const ss = String(waitSec % 60).padStart(2, '0');
        this.showGameDialog(
          '🗿 백년의 대리석 수호거상 · 정화된 제단',
          `🏆 이번 시간 선착순 정복자: [${who}] 학생\n\n거상의 대리석 봉인이 정화되어 다음 출현 시각까지 평온히 잠들어 있습니다.\n⏳ 다음 출현까지: 약 ${mm}분 ${ss}초 (매시각 30분~50분)`,
          '🏆'
        );
      } else {
        const waitSec = Math.max(0, Math.ceil(((st.nextSpawnAt || adjNow) - adjNow) / 1000));
        const mm = String(Math.floor(waitSec / 60)).padStart(2, '0');
        const ss = String(waitSec % 60).padStart(2, '0');
        this.showGameDialog(
          '🗿 백년의 대리석 수호거상',
          `⏳ 아직 수호거상이 깨어나지 않았습니다.\n\n• 출현 시간: 매시각 30분 ~ 50분 (20분간)\n• 다음 출현: ${fmtKst(st.nextSpawnAt)} (약 ${mm}분 ${ss}초 후)`,
          '⏳'
        );
      }
      return;
    }

    const pLv = (this.playerData && Number(this.playerData.level)) || 1;
    if (!isTeacher && pLv < 20) {
      this.showGameDialog(
        '🔒 입장 레벨 제한 (Lv.20 이상)',
        `⚠️ [🗿 백년의 대리석 수호거상] 전투는 Lv.20 이상 모험가만 도전할 수 있습니다!\n(현재 레벨: Lv.${pLv})\n\n100주년 기념관 언덕길 몬스터를 사냥해 Lv.20을 달성한 뒤 도전해 보세요!`,
        '🔒'
      );
      return;
    }

    if (!isTeacher && st.myAttempted) {
      this.showGameDialog(
        '🗿 도전 기회 소진',
        `⚠️ 이번 출현 시간대에는 이미 도전했습니다! (출현당 1회 제한)\n\n다음 출현 시각(${fmtKst(st.nextSpawnAt)})에 다시 도전해 주세요!`,
        '🔒'
      );
      return;
    }

    const curPct = Math.round(((this.playerData.hp || 0) / Math.max(1, this.playerData.maxHp || 100)) * 100);
    if (!isTeacher && curPct < 70) {
      this.showGameDialog(
        '체력 부족 (최소 70% 필요)',
        `⚠️ [🗿 백년의 대리석 수호거상]에게 도전하려면 체력이 최소 70% 이상이어야 합니다!\n(현재 체력: ${curPct}%)\n\n바로 옆 [🏯 하늘쉼터]에서 체력을 100% 회복하고 물약을 챙긴 뒤 도전해 보세요!`,
        '❤️'
      );
      return;
    }

    const startNow = async () => {
      if (this._memorialEnterBusy) return;
      this._memorialEnterBusy = true;
      try {
        const res = await fetch('/api/memorial-midboss/enter', {
          method: 'POST',
          headers: this.getAuthoritativeApiHeaders(),
          body: JSON.stringify({ studentId: sid })
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || !data.success) {
          if (data && data.state) this.onMemorialMidBossSync(data.state);
          this.showGameDialog('도전 불가', (data && data.error) || '지금은 도전할 수 없습니다.', '⚠️');
          return;
        }
        if (data.state) this.onMemorialMidBossSync(data.state);
        this.openMemorialMidBossRaid(data.state || st);
      } catch (e) {
        this.showToast('서버 통신 오류가 발생했습니다.', 'error');
      } finally {
        this._memorialEnterBusy = false;
      }
    };

    const confirmMsg = isTeacher
      ? '백년의 대리석 수호거상 전투를 시작할까요?\n• 출제: 불규칙동사 86종 100% 주관식 총복습\n(교사 테스트 처치는 학생 선착순 슬롯을 소모하지 않습니다.)'
      : '백년의 대리석 수호거상에게 도전할까요?\n\n• 출제: 불규칙동사 86종 100% 주관식 총복습\n• 서버 공용 선착순 1명 · 출현당 1회만 도전 가능!\n• 물약을 충분히 준비했다면 지금 도전해 보세요!';

    if (window.RPGDialog && typeof window.RPGDialog.confirm === 'function') {
      window.RPGDialog.confirm('🗿 백년의 대리석 수호거상', confirmMsg, '🗿', () => startNow(), null, '⚔️ 지금 도전!', '준비 더 하기');
    } else {
      startNow();
    }
  }

  openMemorialMidBossRaid(serverState) {
    this.recalcCombatStats();
    const maxHp = (serverState && serverState.maxHp) || 1000;
    const durationSec = (serverState && serverState.durationSec) || 180;
    this.activeRaidConfig = {
      id: 'boss_centennial_colossus',
      name: '🗿 백년의 대리석 수호거상',
      title: '100주년 기념관 평지 광장 중간보스',
      level: 18,
      active: true,
      mode: 'solo',
      isMemorialMidBoss: true,
      windowKey: (serverState && serverState.windowKey) || '',
      unitFilter: '5~8',
      maxHp,
      currentHp: maxHp,
      atk: (serverState && serverState.atk) || 105,
      hitPower: 42,
      def: (serverState && serverState.def) || 55,
      rewardGold: (serverState && serverState.rewardGold) || 200,
      rewardExp: (serverState && serverState.rewardExp) || 500,
      isWeakened: false,
      durationSec,
      expiresAt: Date.now() + durationSec * 1000
    };

    this.bossState.currentHp = maxHp;
    this.bossState.maxHp = maxHp;
    this.bossState.hasAttacked = false;
    this.bossState.damageDealt = 0;
    this.bossState.correctHits = 0;

    const badgeEl = document.getElementById('boss-raid-badge');
    if (badgeEl) badgeEl.innerText = '🏛️ 중간 보스';
    const titleEl = document.getElementById('boss-raid-title');
    if (titleEl) titleEl.innerText = '🗿 백년의 대리석 수호거상';
    const nameEl = document.getElementById('boss-name-label');
    if (nameEl) nameEl.innerText = '❤️ 보스 체력';

    const logEl = document.getElementById('raid-battle-log');
    if (logEl) {
      if (logEl.style) logEl.style.display = 'none';
      logEl.innerHTML = '';
    }

    if (window.BattleMechanics) {
      window.BattleMechanics.resetBattle('raid');
      if (typeof window.BattleMechanics.configureBossRaid === 'function') {
        window.BattleMechanics.configureBossRaid({
          name: this.activeRaidConfig.name,
          maxHp: this.activeRaidConfig.maxHp,
          totalHealed: 0,
          maxHealCap: Math.round(maxHp * 0.35)
        });
      }
    }

    this.updateBossRaidUI();
    this.loadNextBossQuestion();
    if (this.modalBossRaid) this.modalBossRaid.classList.remove('hidden');
    this.startBossTimerLoop();
  }

  async claimMemorialMidBossVictory(raidCfg) {
    this.closeBossRaidModal({ resetMechanics: true });
    const sid = (this.playerData && this.playerData.studentId) || '';
    const myName = (this.playerData && this.playerData.name) || '학생';

    let claimRes = null;
    try {
      const res = await fetch('/api/memorial-midboss/claim', {
        method: 'POST',
        headers: this.getAuthoritativeApiHeaders(),
        body: JSON.stringify({
          studentId: sid,
          name: myName,
          windowKey: raidCfg && raidCfg.windowKey ? raidCfg.windowKey : ''
        })
      });
      claimRes = await res.json().catch(() => null);
    } catch (e) {
      claimRes = null;
    }

    if (claimRes && claimRes.state) {
      this.onMemorialMidBossSync(claimRes.state);
    }

    if (!claimRes || !claimRes.success) {
      const errMsg = (claimRes && claimRes.error) || '아쉽게도 다른 학생이 조금 먼저 수호거상을 토벌했습니다!';
      this.showGameDialog('🗿 선착순 토벌 종료', errMsg, '⏳');
      return;
    }

    const rInfo = (claimRes && claimRes.rewards) || {
      isFirstEverClear: !this.playerData.hasClearedMemorialMidBoss,
      rewardGold: !this.playerData.hasClearedMemorialMidBoss ? 500 : 150,
      rewardExp: !this.playerData.hasClearedMemorialMidBoss ? 1000 : 300,
      coinCount: 2,
      marbleCount: !this.playerData.hasClearedMemorialMidBoss ? 3 : 1,
      droppedOmrWand: false
    };

    const titleId = 'title_centennial_guardian';
    const titleName = '🏛️ 백년의 수호자';
    const existingTitles = Array.isArray(this.playerData.titles) ? this.playerData.titles : [];
    const titleNew = !existingTitles.includes(titleId) && !existingTitles.includes(titleName);

    if (claimRes.serverCredited && claimRes.progress) {
      this.applyAuthoritativeServerState(claimRes.progress);
      this.playerData.hasClearedMemorialMidBoss = true;
    } else {
      this.addGold(rInfo.rewardGold);
      this.addExp(rInfo.rewardExp);
      this.addItem('item_centennial_coin', '백년 기념 주화', rInfo.coinCount, '💰', {
        type: 'material',
        effect: '100주년 기념관 언덕길 몬스터 전리품'
      });
      this.addItem('item_centennial_marble', '백년 대리석 조각', rInfo.marbleCount, '🪨', {
        type: 'material',
        effect: '100주년 기념관 언덕길 몬스터 전리품'
      });
      if (rInfo.droppedOmrWand) {
        this.addItem('equip_omr_wand', '컴싸 마법봉', 1, '🖊️', {
          type: 'equipment',
          slot: 'weapon',
          requiredLevel: 12,
          stats: { atk: 60, def: 5, hp: 20 },
          effect: '2층 도서관 마력 교환소 · 공격력 +60, 방어력 +5, 체력 +20 (Lv.12 이상)'
        });
      }
      this.playerData.hasClearedMemorialMidBoss = true;
      if (!Array.isArray(this.playerData.titles)) this.playerData.titles = [];
      if (!this.playerData.titles.includes(titleId)) this.playerData.titles.push(titleId);
      if (!this.playerData.titles.includes(titleName)) this.playerData.titles.push(titleName);
      this.saveProgress(true);
    }
    if (window.AudioManager && typeof window.AudioManager.playFanfare === 'function') {
      window.AudioManager.playFanfare();
    }

    const teacherNote = claimRes.isTeacherTest ? '\n\n(👑 교사 테스트 처치 — 학생 선착순 슬롯은 유지됩니다)' : '';
    const titleLine = titleNew ? '\n• 🏅 한정 호칭 [🏛️ 백년의 수호자] 최초 해금!' : '\n• 🏅 [🏛️ 백년의 수호자] (보유 중)';
    const wandLine = rInfo.droppedOmrWand ? '\n• 🖊️ [초희귀 5티어] 컴싸 마법봉 ×1 당첨!!' : '';
    const clearTierLabel = rInfo.isFirstEverClear ? '🌟 [최초 격파 대박 보상]' : '🔁 [반복 토벌 보상]';
    this.showGameDialog(
      '🏆 선착순 토벌 성공!',
      `🗿 [백년의 대리석 수호거상]을 완벽하게 격파했습니다!\n\n${clearTierLabel}\n• 🪙 ${rInfo.rewardGold} G\n• 🌟 ${rInfo.rewardExp} EXP\n• 💰 백년 기념 주화 ×${rInfo.coinCount}\n• 🪨 백년 대리석 조각 ×${rInfo.marbleCount}${wandLine}${titleLine}${teacherNote}`,
      '🏆'
    );
  }

  // =========================================================================
  // 🕰️ 야외 스탠드 [2004년 선배들의 비밀 타임캡슐] 4단계 추리 퀘스트 시스템
  // =========================================================================

  isCapsuleClueUnlocked(clueIndex) {
    const idx = Number(clueIndex) || 1;
    if (!this.playerData) return false;
    const clues = Array.isArray(this.playerData.timeCapsuleClues) ? this.playerData.timeCapsuleClues : [false, false, false, false];
    if (this.playerData.hasOpenedTimeCapsule || clues[idx - 1]) return true;
    if (idx === 1) return !!(this.playerData.timeCapsuleStarted || clues.some(Boolean));
    return !!clues[idx - 2];
  }

  handleCapsuleClue(clueData) {
    if (!clueData) return;
    const clueIndex = clueData.clueIndex || 1;

    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    if (!this.playerData.timeCapsuleClues) {
      this.playerData.timeCapsuleClues = [false, false, false, false];
    }
    this.playerData.timeCapsuleStarted = true;
    const sid = this.playerData.studentId || this.playerData.id;
    if (sid) localStorage.setItem('soongsil_time_capsule_started_' + sid, 'true');

    const isFirstFind = !this.playerData.timeCapsuleClues[clueIndex - 1];
    this.playerData.timeCapsuleClues[clueIndex - 1] = true;
    this.saveProgress();

    const CLUE_STORIES = [
      {
        title: '📜 [단서 1] 찢어진 스탠드 쪽지 (스탠드 서쪽 끝 구석)',
        icon: '⚽',
        text: '우리가 구령대 앞 결승전에서 마지막 휘슬이 울릴 때까지 온 힘을 다해 몰아쳤던 그날!\n전광판에 새겨진 우리 숭실의 최종 득점 수... 바로 그 승리의 골 수가 [첫 번째 비밀번호]다!\n\n(💡 힌트: 축구대회 결승전 3:1 역전승의 숭실 득점 수 ➔ 첫 번째 자리: 3)\n\n🧭 [다음 단서 힌트] 두 번째 쪽지는 축구장 남서쪽, 붉은 트랙 바깥 모래 구석에 숨겨 두었어!'
      },
      {
        title: '📜 [단서 2] 빛바랜 응원 일기 (축구장 남서쪽 트랙 바깥)',
        icon: '📣',
        text: '체육대회 응원전 때 스탠드가 떠나가라 목청껏 교가를 부르며 단합했던 우리 반!\n담임선생님이 매점 아이스크림 30개를 쏘셨던 전설의 우리 학급 번호가 [두 번째 비밀번호]다!\n\n(💡 힌트: 타임캡슐 표시에 적힌 학급 ➔ 3학년 5반의 5 ➔ 두 번째 자리: 5)\n\n🧭 [다음 단서 힌트] 세 번째 쪽지는 농구장 너머, 급식실 앞 북동쪽 구석에 숨겨 두었어!'
      },
      {
        title: '📜 [단서 3] 낡은 졸업 사진 쪽지 (농구장 북동쪽 구석)',
        icon: '🎓',
        text: '우리가 스탠드에서 교복 단추를 던지며 눈물과 웃음으로 졸업했던 해, 2004년!\n4자리 연도에서 \'십의 자리\' 숫자가 [세 번째 비밀번호]다!\n\n(💡 힌트: 2004년의 십의 자리 ➔ 세 번째 자리: 0)\n\n🧭 [다음 단서 힌트] 마지막 네 번째 쪽지는 풋살장 남쪽, 숭실역사관으로 향하는 모래 구석에 있어!'
      },
      {
        title: '📜 [단서 4] 약속의 맹세 쪽지 (풋살장 남쪽 모래 구석)',
        icon: '🤝',
        text: '20년 뒤 어른이 되어 다시 이 언덕길 스탠드에서 만나자고 손가락 걸었던 그 약속!\n2004년 연도의 마지막 \'일의 자리\' 숫자가 [네 번째 비밀번호]다!\n\n(💡 힌트: 2004년의 일의 자리 ➔ 네 번째 자리: 4)\n\n🎉 [모든 단서 수집 완료!] 이제 야외 스탠드 중앙의 2004 타임캡슐로 돌아가 비밀번호를 풀어 보자!'
      }
    ];

    const c = CLUE_STORIES[clueIndex - 1] || CLUE_STORIES[0];

    if (window.RPGDialog) {
      window.RPGDialog.show(c.title, c.text, c.icon);
    } else {
      alert(`[${c.title}]\n\n${c.text}`);
    }

    if (isFirstFind) {
      const foundCount = this.playerData.timeCapsuleClues.filter(Boolean).length;
      if (foundCount < 4) {
        this.showToast(`🧭 [타임캡슐 단서 ${foundCount}/4 발견!] 다음 단서(${Math.min(4, clueIndex + 1)}번)가 운동장 어딘가에 나타났습니다!`, 'success');
      } else {
        this.showToast('🎉 [타임캡슐 단서 4/4 모두 발견!] 야외 스탠드 타임캡슐로 돌아가 자물쇠를 풀어보세요!', 'success');
      }
    }
  }

  handleTimeCapsuleInteraction() {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    if (!this.playerData.timeCapsuleClues) {
      this.playerData.timeCapsuleClues = [false, false, false, false];
    }

    // 이미 타임캡슐을 열었다면 바로 개봉 편지 & 롤링페이퍼 모달 오픈
    if (this.playerData.hasOpenedTimeCapsule) {
      this.openTimeCapsuleOpenedModal();
      return;
    }

    if (!this.playerData.timeCapsuleStarted) {
      this.playerData.timeCapsuleStarted = true;
      const sid = this.playerData.studentId || this.playerData.id;
      if (sid) localStorage.setItem('soongsil_time_capsule_started_' + sid, 'true');
      this.saveProgress();
      this.showToast('🧭 [타임캡슐 보물찾기 시작!] 1번 단서가 [야외 스탠드 서쪽 끝 구석]에 나타났습니다!', 'info');
    }

    // 아직 자물쇠를 풀지 않았다면 다이얼 자물쇠 모달 오픈
    this.openTimeCapsuleLockModal();
  }

  openTimeCapsuleLockModal() {
    const modal = document.getElementById('modal-time-capsule-lock');
    if (!modal) return;

    const clueBadges = [
      document.getElementById('capsule-clue-badge-1'),
      document.getElementById('capsule-clue-badge-2'),
      document.getElementById('capsule-clue-badge-3'),
      document.getElementById('capsule-clue-badge-4')
    ];

    const clueTexts = ['1번: 골 수 (3)', '2번: 학급 (5)', '3번: 십의자리 (0)', '4번: 일의자리 (4)'];
    const trackingHints = [
      '🔎 1번 추적: 스탠드 서쪽 끝 구석',
      '🔎 2번 추적: 축구장 남서쪽 트랙 바깥',
      '🔎 3번 추적: 농구장 위 급식실 앞 구석',
      '🔎 4번 추적: 풋살장 남쪽 모래 구석'
    ];
    clueBadges.forEach((b, idx) => {
      if (!b) return;
      const isFound = !!(this.playerData.timeCapsuleClues && this.playerData.timeCapsuleClues[idx]);
      const isUnlocked = this.isCapsuleClueUnlocked(idx + 1);
      if (isFound) {
        b.style.borderColor = '#10b981';
        b.style.background = 'rgba(16, 185, 129, 0.2)';
        b.style.color = '#34d399';
        b.innerHTML = '✅ ' + clueTexts[idx];
      } else if (isUnlocked) {
        b.style.borderColor = '#f59e0b';
        b.style.background = 'rgba(245, 158, 11, 0.18)';
        b.style.color = '#fde68a';
        b.innerHTML = trackingHints[idx];
      } else {
        b.style.borderColor = '#475569';
        b.style.background = 'rgba(30, 41, 59, 0.5)';
        b.style.color = '#94a3b8';
        b.innerHTML = '🔒 ' + (idx + 1) + '번 · 이전 단서 해독 후 추적';
      }
    });

    this._capsuleDials = [0, 0, 0, 0];
    const dialEls = [
      document.getElementById('capsule-dial-1'),
      document.getElementById('capsule-dial-2'),
      document.getElementById('capsule-dial-3'),
      document.getElementById('capsule-dial-4')
    ];

    dialEls.forEach((el, idx) => {
      if (el) el.innerText = this._capsuleDials[idx];
    });

    const bindDialBtn = (btnId, dialIdx, delta) => {
      const btn = document.getElementById(btnId);
      if (btn && !btn._bound) {
        btn._bound = true;
        btn.addEventListener('click', () => {
          if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
          if (!Array.isArray(this._capsuleDials)) this._capsuleDials = [0, 0, 0, 0];
          this._capsuleDials[dialIdx] = (this._capsuleDials[dialIdx] + delta + 10) % 10;
          const curEl = document.getElementById(`capsule-dial-${dialIdx + 1}`);
          if (curEl) curEl.innerText = this._capsuleDials[dialIdx];
        });
      }
    };

    bindDialBtn('btn-capsule-up-1', 0, 1);
    bindDialBtn('btn-capsule-dn-1', 0, -1);
    bindDialBtn('btn-capsule-up-2', 1, 1);
    bindDialBtn('btn-capsule-dn-2', 1, -1);
    bindDialBtn('btn-capsule-up-3', 2, 1);
    bindDialBtn('btn-capsule-dn-3', 2, -1);
    bindDialBtn('btn-capsule-up-4', 3, 1);
    bindDialBtn('btn-capsule-dn-4', 3, -1);

    const btnCloseX = document.getElementById('btn-close-capsule-lock-x');
    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
    }

    const btnUnlock = document.getElementById('btn-capsule-unlock');
    if (btnUnlock && !btnUnlock._bound) {
      btnUnlock._bound = true;
      btnUnlock.addEventListener('click', () => {
        const dials = this._capsuleDials || [0, 0, 0, 0];
        // 정답 비밀번호: 3 - 5 - 0 - 4
        if (dials[0] === 3 && dials[1] === 5 && dials[2] === 0 && dials[3] === 4) {
          modal.classList.add('hidden');
          if (!this.playerData.timeCapsuleUnlocked) {
            this.playerData.timeCapsuleUnlocked = true;
            this.playerData.hasOpenedTimeCapsule = true;
            const studentId = (this.playerData && this.playerData.studentId) || 'default';
            try {
              localStorage.setItem('soongsil_time_capsule_opened_' + studentId, 'true');
            } catch (e) {}
            this.saveProgress();
          }
          if (window.AudioManager && window.AudioManager.playFanfare) {
            window.AudioManager.playFanfare();
          }
          this.showToast('🎉 [2004년 타임캡슐] 해금 성공! 6층 교무실 교감선생님께 발굴 소식을 전하세요!', 'success');
          this.openTimeCapsuleOpenedModal(true);
        } else {
          if (window.AudioManager && window.AudioManager.playWrong) window.AudioManager.playWrong();
          const lockCard = modal.querySelector('.modal-card');
          if (lockCard) {
            lockCard.classList.add('shake-anim');
            setTimeout(() => lockCard.classList.remove('shake-anim'), 400);
          }
          this.showToast('⚠️ 자물쇠가 열리지 않습니다! 운동장 스탠드의 단서를 다시 확인해 보세요.', 'error');
        }
      });
    }

    modal.classList.remove('hidden');
  }

  claimTimeCapsuleSuccess() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    if (this.playerData.timeCapsuleRewardClaimed) {
      this.openTimeCapsuleOpenedModal(true);
      return;
    }
    this.playerData.hasOpenedTimeCapsule = true;
    this.playerData.timeCapsuleRewardClaimed = true;
    try {
      localStorage.setItem('soongsil_time_capsule_opened_' + studentId, 'true');
      localStorage.setItem('soongsil_time_capsule_claimed_' + studentId, 'true');
    } catch (e) {}

    if (!this.playerData.titles) this.playerData.titles = [];
    const tId = 'title_time_connector';
    const tName = '🕰️ 시간을 잇는 자';
    if (!this.playerData.titles.includes(tId)) this.playerData.titles.push(tId);
    if (!this.playerData.titles.includes(tName)) this.playerData.titles.push(tName);

    // 유물 장비: 선배의 낡은 승리 완장 (장신구 / 공+3, 방+3)
    this.addItem('equip_vintage_armband', '선배의 낡은 승리 완장', 1, '🎗️', {
      type: 'equipment',
      slot: 'accessory',
      stats: { atk: 3, def: 3 },
      effect: '2004년 축구 우승 선배들의 땀과 혼이 깃든 완장 · 공격력 +3, 방어력 +3 (매각 불가)'
    });

    // 골드 & 경험치 보상
    this.addGold(100);
    this.addExp(100);
    this.saveProgress();

    if (typeof this.renderTitles === 'function') this.renderTitles();
    if (window.AudioManager && window.AudioManager.playFanfare) {
      window.AudioManager.playFanfare();
    }

    this.showToast('🎉 [2004년 타임캡슐] 해금 성공! [🕰️ 시간을 잇는 자] 칭호와 유물 완장을 획득했습니다!', 'success');
    this.openTimeCapsuleOpenedModal(true);
  }

  openTimeCapsuleOpenedModal(isJustUnlocked = false) {
    const modal = document.getElementById('modal-time-capsule-open');
    if (!modal) return;

    const btnCloseX = document.getElementById('btn-close-capsule-open-x');
    const btnCloseBottom = document.getElementById('btn-close-capsule-open-bottom');

    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
    }
    if (btnCloseBottom && !btnCloseBottom._bound) {
      btnCloseBottom._bound = true;
      btnCloseBottom.addEventListener('click', () => modal.classList.add('hidden'));
    }

    this.renderCapsuleGuestbook();

    const btnSubmit = document.getElementById('btn-submit-capsule-msg');
    const inputMsg = document.getElementById('input-capsule-msg');
    if (btnSubmit && !btnSubmit._bound) {
      btnSubmit._bound = true;
      btnSubmit.addEventListener('click', () => {
        const text = (inputMsg && inputMsg.value.trim()) || '';
        if (!text) {
          this.showToast('후배들에게 남길 메시지를 입력해주세요!', 'warning');
          return;
        }

        const authorName = (this.playerData && this.playerData.name) || '숭실 후배';
        let notes = [];
        try {
          notes = JSON.parse(localStorage.getItem('soongsil_capsule_notes') || '[]');
        } catch(e) {}

        notes.unshift({
          author: authorName,
          date: new Date().toLocaleDateString('ko-KR'),
          text: text
        });

        try {
          localStorage.setItem('soongsil_capsule_notes', JSON.stringify(notes.slice(0, 30)));
        } catch(e) {}

        if (inputMsg) inputMsg.value = '';
        if (window.AudioManager && window.AudioManager.playSelect) window.AudioManager.playSelect();
        this.showToast('💌 타임캡슐에 당신의 따뜻한 편지가 보관되었습니다!', 'success');
        this.renderCapsuleGuestbook();
      });
    }

    modal.classList.remove('hidden');
  }

  renderCapsuleGuestbook() {
    const listEl = document.getElementById('capsule-notes-list');
    if (!listEl) return;

    let notes = [];
    try {
      notes = JSON.parse(localStorage.getItem('soongsil_capsule_notes') || '[]');
    } catch(e) {}

    const defaultNotes = [
      { author: '2004년 3-5 반장 민호', date: '2004.10.15', text: '우리가 묻은 이 편지를 20년 뒤 누군가 읽는다면... 숭실의 교정은 여전히 푸르고 활기차겠지?' },
      { author: '2004년 3-5 등번호 10번 성진', date: '2004.10.15', text: '결승골 넣고 스탠드로 뛰어올라가 다 같이 얼싸안았던 순간을 평생 잊지 못할 거야. 후배들아 사랑한다!' },
      { author: '2004년 3-5 정훈', date: '2004.10.15', text: '선생님들 말씀 잘 듣고, 친구들이랑 좋은 추억 많이 만들어라 후배들아! 숭실 파이팅!' }
    ];

    const allNotes = [...notes, ...defaultNotes];
    listEl.innerHTML = '';

    allNotes.forEach(n => {
      const card = document.createElement('div');
      card.style.cssText = 'background: rgba(30, 41, 59, 0.7); border: 1px solid #3b82f6; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; text-align: left;';
      const escText = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-weight: 800; font-size: 13px; color: #93c5fd;">✉️ ${escText(n.author)}</span>
          <span style="font-size: 11px; color: #94a3b8;">${escText(n.date)}</span>
        </div>
        <div style="font-size: 13px; color: #f8fafc; line-height: 1.45;">${escText(n.text)}</div>
      `;
      listEl.appendChild(card);
    });
  }

  handleVicePrincipalInteraction(npc) {
    if (window.AudioManager && window.AudioManager.playSelect) {
      window.AudioManager.playSelect();
    }

    if (!this.playerData.timeCapsuleUnlocked && !this.playerData.hasOpenedTimeCapsule) {
      const introMsg = '허허, 어서 오렴! 숭실의 교감선생님이란다. 🏫\n\n운동장 야외 스탠드 관람석 틈새에 아주 오래전 선배들이 묻어둔 [비밀 타임캡슐]이 있다는 전설을 알고 있니?\n\n스탠드 주변에 흩어진 4개의 단서 쪽지를 찾아 자물쇠 비밀번호를 풀면 20년 전 우리 학교의 뜨거운 감동과 마주할 수 있을 거란다.\n\n캡슐의 자물쇠를 열게 되거든 꼭 내게 찾아와 그 소식을 전해주렴!';
      if (window.RPGDialog) {
        window.RPGDialog.show('🏫 교감선생님', introMsg, '👨‍🏫');
      } else {
        alert('💬 [교감선생님]\n\n' + introMsg);
      }
      return;
    }

    this.openVicePrincipalCapsuleModal();
  }

  openVicePrincipalCapsuleModal() {
    const modal = document.getElementById('modal-vice-principal-capsule');
    if (!modal) return;

    const isRewardClaimed = !!(this.playerData && this.playerData.timeCapsuleRewardClaimed);
    const isAcc2Unlocked = !!(this.playerData && this.playerData.isAccessory2Unlocked);

    const btnCloseX = document.getElementById('btn-close-vp-modal-x');
    const btnCloseBottom = document.getElementById('btn-close-vp-modal-bottom');

    if (btnCloseX && !btnCloseX._bound) {
      btnCloseX._bound = true;
      btnCloseX.addEventListener('click', () => modal.classList.add('hidden'));
    }
    if (btnCloseBottom && !btnCloseBottom._bound) {
      btnCloseBottom._bound = true;
      btnCloseBottom.addEventListener('click', () => modal.classList.add('hidden'));
    }

    const rewardSection = document.getElementById('vp-reward-action-section');
    const claimedSection = document.getElementById('vp-reward-claimed-section');

    if (rewardSection && claimedSection) {
      if (isRewardClaimed) {
        rewardSection.style.display = 'none';
        claimedSection.style.display = 'block';
      } else {
        rewardSection.style.display = 'block';
        claimedSection.style.display = 'none';
      }
    }

    this.updateVicePrincipalDialogue();
    this.renderVicePrincipalGuestbook();
    this.renderVicePrincipalVirtuesQuest();

    const btnSubmit = document.getElementById('btn-submit-vp-capsule');
    const inputMsg = document.getElementById('input-vp-capsule-msg');
    if (btnSubmit && !btnSubmit._bound) {
      btnSubmit._bound = true;
      btnSubmit.addEventListener('click', () => {
        const text = (inputMsg && inputMsg.value.trim()) || '';
        if (!text) {
          this.showToast('미래의 후배들에게 남길 따뜻한 한마디를 입력해주세요!', 'warning');
          return;
        }

        const authorName = (this.playerData && this.playerData.name) || '숭실 후배';
        let notes = [];
        try {
          notes = JSON.parse(localStorage.getItem('soongsil_capsule_notes') || '[]');
        } catch(e) {}

        notes.unshift({
          author: authorName,
          date: new Date().toLocaleDateString('ko-KR'),
          text: text
        });

        try {
          localStorage.setItem('soongsil_capsule_notes', JSON.stringify(notes.slice(0, 30)));
        } catch(e) {}

        if (inputMsg) inputMsg.value = '';

        // 최종 보상 지급
        this.claimTimeCapsuleFromVicePrincipal();
        this.renderVicePrincipalGuestbook();

        if (rewardSection && claimedSection) {
          rewardSection.style.display = 'none';
          claimedSection.style.display = 'block';
        }

        // 후속 퀘스트 (3대 덕목 검증) 렌더링 및 대화문 전환
        this.updateVicePrincipalDialogue();
        this.renderVicePrincipalVirtuesQuest();
        this.showToast('📜 [후속 퀘스트 오픈!] 교감선생님의 [숭실 3대 덕목 인증] 퀘스트가 해금되었습니다!', 'info');
      });
    }

    modal.classList.remove('hidden');
  }

  updateVicePrincipalDialogue() {
    const dialogueEl = document.getElementById('vp-dialogue-content');
    if (!dialogueEl) return;

    const isRewardClaimed = !!(this.playerData && this.playerData.timeCapsuleRewardClaimed);
    const isAcc2Unlocked = !!(this.playerData && this.playerData.isAccessory2Unlocked);

    if (isAcc2Unlocked) {
      dialogueEl.innerHTML = `
        <p style="margin: 0 0 10px 0; color: #a78bfa; font-weight: 700;">
          "허허, 어서 오게나! 지·덕·체(智·德·體)를 모두 완벽히 겸비한 우리 숭실의 진정한 모범 학생! 🌟"
        </p>
        <p style="margin: 0 0 10px 0;">
          2004년 선배들의 땀이 어린 승리 완장과 함께 자네가 보여준 체력, 품성, 지혜는 후배들에게도 크나큰 귀감이 될 걸세.
        </p>
        <p style="margin: 0;">
          두 개의 장신구를 당당히 착용하고, 숭실의 넓은 배움터를 종횡무진 활약하길 교감선생님이 언제나 힘차게 응원하마! 👍
        </p>
      `;
    } else if (isRewardClaimed) {
      dialogueEl.innerHTML = `
        <p style="margin: 0 0 10px 0; color: #c4b5fd; font-weight: 700;">
          "어서 오게나! 2004년 선배들의 뜻을 아름답게 이어받은 자랑스러운 학생이로군. 🏫"
        </p>
        <p style="margin: 0 0 10px 0;">
          방금 수여한 [선배의 낡은 승리 완장]은 숭실의 긍지가 담긴 귀한 유물 장신구란다.
          하지만 우리 학교에서는 <b>3대 덕목(지·덕·체)</b>을 몸소 증명하고 <b>레벨 10</b>에 도달한 모범 학생에게만 <b>[💍 장신구 2중 착용 자격]</b>을 정식으로 인가하고 있지!
        </p>
        <p style="margin: 0;">
          체력(언덕길 등교 챌린지), 품성(분리수거 상식), 지혜(도서관 & 역사관 열람)를 모두 증명하고 나의 역사 구술 시험에 통과해보렴. 자네의 도전을 기다리마!
        </p>
      `;
    } else {
      dialogueEl.innerHTML = `
        <p style="margin: 0 0 10px 0; color: #fef08a; font-weight: 700;">
          "오오, 자네가 운동장 스탠드 틈새의 그 타임캡슐을 풀고 편지를 찾아냈단 말인가! 정말 감격스럽구나...!"
        </p>
        <p style="margin: 0 0 10px 0;">
          2004년 그해 가을은 우리 숭실의 역사에 영원히 남을 눈부신 계절이었단다.
          교내 축구대회 결승전 날, 스탠드가 떠나가라 울려 퍼지던 전교생의 함성과 교가 소리... 3:1로 역전승을 거두고 마지막 휘슬이 울렸을 때, 아이들과 선생님들이 서로 얼싸안고 눈물을 흘렸지!
        </p>
        <p style="margin: 0;">
          졸업을 앞둔 3학년 5반 학생들이 자신들의 청춘과 승리의 기쁨, 그리고 주장의 승리 완장을 캡슐에 넣으며 <i>'20년 뒤 후배들아, 지치지 말고 힘차게 날아올라라!'</i>라고 다짐했던 그 순간이 지금도 눈앞에 선하구나.
          자네가 20년 만에 그 약속을 이어받았어. 정말 고맙고 자랑스럽구나!
        </p>
      `;
    }
  }

  claimTimeCapsuleFromVicePrincipal() {
    const studentId = (this.playerData && this.playerData.studentId) || 'default';
    let alreadyClaimed = !!(this.playerData && this.playerData.timeCapsuleRewardClaimed);
    try {
      if (!alreadyClaimed && studentId && localStorage.getItem('soongsil_time_capsule_claimed_' + studentId) === 'true') {
        alreadyClaimed = true;
      }
    } catch (e) {}
    if (alreadyClaimed) {
      this.playerData.timeCapsuleRewardClaimed = true;
      return;
    }
    this.playerData.timeCapsuleRewardClaimed = true;
    try {
      localStorage.setItem('soongsil_time_capsule_claimed_' + studentId, 'true');
    } catch (e) {}

    if (!this.playerData.titles) this.playerData.titles = [];
    const tId = 'title_time_connector';
    const tName = '🕰️ 시간을 잇는 자';
    if (!this.playerData.titles.includes(tId)) this.playerData.titles.push(tId);
    if (!this.playerData.titles.includes(tName)) this.playerData.titles.push(tName);

    // 유물 장비: 선배의 낡은 승리 완장 (장신구 / 공격력 +3, 방어력 +3, 매각 불가)
    this.addItem('equip_vintage_armband', '선배의 낡은 승리 완장', 1, '🎗️', {
      type: 'equipment',
      slot: 'accessory',
      stats: { atk: 3, def: 3 },
      effect: '2004년 축구 우승 선배들의 땀과 혼이 깃든 완장 · 공격력 +3, 방어력 +3 (매각 불가)'
    });

    // 골드 & 경험치 보상
    this.addGold(100);
    this.addExp(100);
    this.saveProgress();

    if (typeof this.renderTitles === 'function') this.renderTitles();
    if (window.AudioManager && window.AudioManager.playFanfare) {
      window.AudioManager.playFanfare();
    }

    this.showToast('🎉 [타임캡슐 최종 완료] 교감선생님께 칭호 [🕰️ 시간을 잇는 자]와 선배의 낡은 승리 완장을 수령했습니다!', 'success');
  }

  renderVicePrincipalGuestbook() {
    const listEl = document.getElementById('vp-capsule-notes-list');
    if (!listEl) return;

    let notes = [];
    try {
      notes = JSON.parse(localStorage.getItem('soongsil_capsule_notes') || '[]');
    } catch(e) {}

    const defaultNotes = [
      { author: '2004년 3-5 반장 민호', date: '2004.10.15', text: '우리가 묻은 이 편지를 20년 뒤 누군가 읽는다면... 숭실의 교정은 여전히 푸르고 활기차겠지?' },
      { author: '2004년 3-5 등번호 10번 성진', date: '2004.10.15', text: '결승골 넣고 스탠드로 뛰어올라가 다 같이 얼싸안았던 순간을 평생 잊지 못할 거야. 후배들아 사랑한다!' },
      { author: '2004년 3-5 정훈', date: '2004.10.15', text: '선생님들 말씀 잘 듣고, 친구들이랑 좋은 추억 많이 만들어라 후배들아! 숭실 파이팅!' }
    ];

    const allNotes = [...notes, ...defaultNotes];
    listEl.innerHTML = '';

    allNotes.forEach(n => {
      const card = document.createElement('div');
      card.style.cssText = 'background: rgba(15, 23, 42, 0.7); border: 1px solid #3b82f6; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; text-align: left;';
      const safeAuthor = this.escapeHtml(String(n.author || ''));
      const safeDate = this.escapeHtml(String(n.date || ''));
      const safeText = this.escapeHtml(String(n.text || ''));
      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <span style="font-weight: 800; font-size: 13px; color: #93c5fd;">✉️ ${safeAuthor}</span>
          <span style="font-size: 11px; color: #94a3b8;">${safeDate}</span>
        </div>
        <div style="font-size: 13px; color: #f8fafc; line-height: 1.45;">${safeText}</div>
      `;
      listEl.appendChild(card);
    });
  }

  renderVicePrincipalVirtuesQuest() {
    const isTimeCapsuleClaimed = !!(this.playerData && this.playerData.timeCapsuleRewardClaimed);
    const section = document.getElementById('vp-virtues-quest-section');
    if (!section) return;

    if (!isTimeCapsuleClaimed) {
      section.style.display = 'none';
      return;
    }
    section.style.display = 'block';

    const pLevel = (this.playerData && this.playerData.level) || 1;
    const isLevel10 = pLevel >= 10;
    const isAcc2Unlocked = !!(this.playerData && this.playerData.isAccessory2Unlocked);

    const completedView = document.getElementById('vp-virtues-completed-view');
    const inProgressView = document.getElementById('vp-virtues-inprogress-view');

    if (isAcc2Unlocked) {
      if (completedView) completedView.style.display = 'block';
      if (inProgressView) inProgressView.style.display = 'none';
      return;
    }

    if (completedView) completedView.style.display = 'none';
    if (inProgressView) inProgressView.style.display = 'block';

    // Level badge
    const levelEl = document.getElementById('vp-virtues-level-badge');
    if (levelEl) {
      if (isLevel10) {
        levelEl.innerHTML = '✅ 레벨 조건 달성 (Lv.' + pLevel + ' / 최소 필요: Lv.10)';
        levelEl.style.borderColor = '#10b981';
        levelEl.style.color = '#34d399';
        levelEl.style.background = 'rgba(16, 185, 129, 0.15)';
      } else {
        levelEl.innerHTML = '🔒 레벨 부족 (Lv.' + pLevel + ' / 최소 필요: Lv.10)';
        levelEl.style.borderColor = '#ef4444';
        levelEl.style.color = '#f87171';
        levelEl.style.background = 'rgba(239, 68, 68, 0.15)';
      }
    }

    // 3대 덕목 상태 확인 (1차 퀘스트를 완료해야만 2차 퀘스트가 진행 및 인정됨)
    const isPhysiqueDone = Boolean(this.playerData.timeCapsuleRewardClaimed && this.playerData.virtuePhysiqueDone);
    const isVirtueDone = Boolean(this.playerData.timeCapsuleRewardClaimed && this.playerData.virtueMannerDone);
    const isWisdomDone = Boolean(
      this.playerData.timeCapsuleRewardClaimed &&
      (this.playerData.virtueWisdomDone || (this.playerData.virtueWisdomLibrary && this.playerData.virtueWisdomMuseum))
    );

    const badgePhysique = document.getElementById('vp-badge-physique');
    if (badgePhysique) {
      if (isPhysiqueDone) {
        badgePhysique.innerHTML = '✅ 완주 완료 (체력 증명)';
        badgePhysique.style.color = '#34d399';
        badgePhysique.style.borderColor = '#10b981';
        badgePhysique.style.background = 'rgba(16, 185, 129, 0.2)';
      } else {
        badgePhysique.innerHTML = '🔒 미완료 (정문 언덕길 챌린지)';
        badgePhysique.style.color = '#f87171';
        badgePhysique.style.borderColor = '#ef4444';
        badgePhysique.style.background = 'rgba(239, 68, 68, 0.15)';
      }
    }

    const badgeVirtue = document.getElementById('vp-badge-virtue');
    if (badgeVirtue) {
      if (isVirtueDone) {
        badgeVirtue.innerHTML = '✅ 통과 완료 (품성 증명)';
        badgeVirtue.style.color = '#34d399';
        badgeVirtue.style.borderColor = '#10b981';
        badgeVirtue.style.background = 'rgba(16, 185, 129, 0.2)';
      } else {
        badgeVirtue.innerHTML = '🔒 미완료 (6층 분리수거 퀴즈)';
        badgeVirtue.style.color = '#f87171';
        badgeVirtue.style.borderColor = '#ef4444';
        badgeVirtue.style.background = 'rgba(239, 68, 68, 0.15)';
      }
    }

    const badgeWisdom = document.getElementById('vp-badge-wisdom');
    if (badgeWisdom) {
      if (isWisdomDone) {
        badgeWisdom.innerHTML = '✅ 열람 완료 (지혜 증명)';
        badgeWisdom.style.color = '#34d399';
        badgeWisdom.style.borderColor = '#10b981';
        badgeWisdom.style.background = 'rgba(16, 185, 129, 0.2)';
      } else {
        badgeWisdom.innerHTML = '🔒 미완료 (도서관 & 역사관)';
        badgeWisdom.style.color = '#f87171';
        badgeWisdom.style.borderColor = '#ef4444';
        badgeWisdom.style.background = 'rgba(239, 68, 68, 0.15)';
      }
    }

    const allVirtuesDone = isLevel10 && isPhysiqueDone && isVirtueDone && isWisdomDone;

    const quizBox = document.getElementById('vp-virtues-quiz-box');
    const lockNotice = document.getElementById('vp-virtues-lock-notice');

    if (allVirtuesDone) {
      if (quizBox) quizBox.style.display = 'block';
      if (lockNotice) lockNotice.style.display = 'none';
    } else {
      if (quizBox) quizBox.style.display = 'none';
      if (lockNotice) {
        lockNotice.style.display = 'block';
        if (!isLevel10) {
          lockNotice.innerHTML = '⚠️ <b>최소 레벨 10 이상</b> 달성해야 교감선생님의 최종 역사 시험에 응시할 수 있습니다. (현재: Lv.' + pLevel + ')';
        } else {
          lockNotice.innerHTML = '⚠️ <b>[체(體) · 덕(德) · 지(智)]</b> 3대 덕목을 모두 완수하면 교감선생님의 역사 시험이 해금됩니다.';
        }
      }
    }

    // Bind Quiz submit button
    const btnSubmitQuiz = document.getElementById('btn-submit-vp-quiz');
    if (btnSubmitQuiz && !btnSubmitQuiz._bound) {
      btnSubmitQuiz._bound = true;
      btnSubmitQuiz.addEventListener('click', () => {
        if (!this.playerData || !this.playerData.timeCapsuleRewardClaimed) {
          this.showToast('1차 퀘스트(타임캡슐 롤링페이퍼 및 선배 완장 수령)를 먼저 완료해야 2차 퀘스트를 진행할 수 있습니다!', 'warning');
          return;
        }

        const q1Val = (document.querySelector('input[name="vp-q1"]:checked') || {}).value;
        const q2Val = (document.querySelector('input[name="vp-q2"]:checked') || {}).value;

        if (!q1Val || !q2Val) {
          this.showToast('1번과 2번 문제의 정답을 모두 선택해주세요!', 'warning');
          return;
        }

        // Q1 정답: 3번 (베어드 박사), Q2 정답: 2번 (진실을 숭상한다)
        // 두 문제 모두 정답이 1번이 아님!
        if (q1Val === '3' && q2Val === '2') {
          // 정답 통과!
          this.playerData.isAccessory2Unlocked = true;
          this.playerData.virtuesQuestCompleted = true;

          // [지·덕·체 모범생] 칭호 및 골드 보상은 요청에 따라 삭제 (EXP +300만 지급)

          this.addExp(300);
          this.saveProgress();

          if (typeof this.renderTitles === 'function') this.renderTitles();
          if (typeof this.renderInventory === 'function') this.renderInventory();
          if (window.AudioManager && window.AudioManager.playFanfare) {
            window.AudioManager.playFanfare();
          }

          this.showToast('🎉 [지·덕·체 인증 성공!] 💍 장신구 2번째 칸이 영구 개방되었습니다! (+300 EXP)', 'success');
          this.updateVicePrincipalDialogue();
          this.renderVicePrincipalVirtuesQuest();
        } else {
          if (window.AudioManager && window.AudioManager.playWrong) {
            window.AudioManager.playWrong();
          }
          let wrongMsg = '⚠️ 오답이 있습니다! 교감선생님의 질문과 도서관·역사관 자료를 다시 확인해보세요.\n\n';
          if (q1Val !== '3') wrongMsg += '• 1번 문제 (설립자) 오답\n';
          if (q2Val !== '2') wrongMsg += '• 2번 문제 (숭실의 의미) 오답\n';
          this.showAlertDialog(wrongMsg);
        }
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  

  window.MainApp = new MainApp();
});


if (typeof window !== 'undefined') {
  window.MainAppClass = MainApp;
}
if (typeof globalThis !== 'undefined') {
  globalThis.MainApp = MainApp;
}
