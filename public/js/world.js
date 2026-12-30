/**
 * Soongsil World Map & Floor Data — Season 1
 * - 1학년 복도 (hallway): 제작
 * - 1학년 1반 (room_701): 채집 (목재=1단원, 허브=2단원, 개나리=3단원, 교목=4단원)
 * - 1학년 2반 (room_702): 보스 레이드
 */

const WORLD_DATA = {
  TILE_SIZE: 32,
  MAP_WIDTH: 30,
  HALLWAY_WIDTH: 60,
  CAREER_WIDTH: 60,
  CAREER_HEIGHT: 20,
  SECRET_HISTORY_WIDTH: 16, // 역사관 절반 사이즈 비밀의 방 (16 x 20 타일)
  SECRET_HISTORY_HEIGHT: 20,
  LIBRARY_WIDTH: 20, // 2층 도서관 (독립 전용층, 7층 복도의 1/3인 20 x 20 타일)
  LIBRARY_HEIGHT: 20,
  HALLWAY_FLOOR_3_WIDTH: 30, // 3층 복도 가로폭 절반 축소 (30 x 15 타일)
  HALLWAY_FLOOR_3_HEIGHT: 15, // 3층 복도 세로 높이 축소 (15 타일)
  HEALTH_WEE_WIDTH: 20, // 3층 보건실 & Wee클래스 독립공간 (도서관 규격과 동일한 20 x 20 타일)
  HEALTH_WEE_HEIGHT: 20,
  STAFF_OFFICE_WIDTH: 106, // 교실 3.5개 사이즈 대형 본관 교무실 (106 x 26 타일)
  STAFF_OFFICE_HEIGHT: 26, // 상단 부속실(소회의실·탕비실·인쇄실·교1~3·상담실) + 중앙 통로 + 하단 교4~25 6분단 수용
  PLAYGROUND_WIDTH: 90, // 복도 면적의 2배가 넘는 대형 숭실 야외 운동장 (90 x 54 타일)
  PLAYGROUND_HEIGHT: 54,
  GYM_PLAZA_WIDTH: 76, // 언덕 위 숭실고 앞길 + 동쪽 전망 도로 + 하단 체육관·주차장 광장 (76 x 50 타일)
  GYM_PLAZA_HEIGHT: 50, // 상단 14타일 언덕 확장 + 하단 36타일 체육관 & 주차장
  GYM_PLAZA_Y_OFFSET: 14, // 하단 체육관 광장 시작 Y 타일 오프셋
  MEMORIAL_WIDTH: 60, // 100주년 기념관 언덕길 · 구름다리(9층) · 보행광장/주차장 · 하늘쉼터 (60 x 50 타일)
  MEMORIAL_HEIGHT: 50,
  ADMIN_9F_WIDTH: 42, // 행정동 9층 (안전 정비 공간: 42 x 20 타일)
  ADMIN_9F_HEIGHT: 20,
  ADMIN_8F_WIDTH: 44, // 행정동 8층 (제1전투구역: 44 x 22 타일)
  ADMIN_8F_HEIGHT: 22,
  CAFETERIA_WIDTH: 42, // 학생 급식실 대형 식음 공간 (42 x 24 타일)
  CAFETERIA_HEIGHT: 24,
  GYM_WIDTH: 44, // 숭실 체육관 실내 공간 (농구코트 + 좌측 절반 강연무대 + 상하 창고, 44 x 26 타일)
  GYM_HEIGHT: 26,
  GYM_2F_WIDTH: 44, // 체육관 2층 쇼다운 (1.3배 확장 · 관람석 + 중앙 1:1 프로 링 + 1층 계단)
  GYM_2F_HEIGHT: 28,
  MAP_HEIGHT: 20,

  floors: {
    // 2층: 숭실 도서관 (독립 전용층: 20 x 20 타일)
    2: {
      name: "2층 도서관",
      rooms: [],
      elevator: { x: 16, y: 3 },
      interactive: [
        { id: "library_magic_gem_exchange", type: "magic_gem_exchange", x: 10, y: 10, name: "💎 마력 교환소", prompt: "마력 교환하기" },
        { id: "library_pc", type: "library_pc", x: 8, y: 17, name: "🖥️ 도서 검색기", prompt: "도서 및 자료 검색하기" },
        { id: "bookshelf_lit", type: "bookshelf_lit", x: 3, y: 4, name: "📚 [문학·철학 서가] 윤동주 시집 & 고전문학", prompt: "서가 둘러보기" },
        { id: "bookshelf_sci", type: "bookshelf_sci", x: 8, y: 4, name: "🔬 [자연과학·연금 서가] 졍경슉 비전서 & 실험일지", prompt: "서가 둘러보기" },
        { id: "bookshelf_eng", type: "bookshelf_eng", x: 2, y: 9, name: "🇬🇧 [외국어·어학 서가] Joshua 영단어 비법전서", prompt: "서가 둘러보기" },
        { id: "bookshelf_his", type: "bookshelf_his", x: 5, y: 9, name: "📜 [역사·사회 서가] 1897 숭실 독립사 & 인문고전", prompt: "서가 둘러보기" },
        { id: "bookshelf_art", type: "bookshelf_art", x: 3, y: 14, name: "🎨 [예술·체육 서가] 명화 도록 & 스포츠 교본", prompt: "서가 둘러보기" },
        { id: "bookshelf_mag", type: "bookshelf_mag", x: 17, y: 10, name: "📰 [정기간행물 서가] 최신 과학 잡지 & 시사 교지", prompt: "잡지 읽기" },
        { id: "bookshelf_comic", type: "bookshelf_comic", x: 17, y: 14, name: "💬 [교양만화 서가] 세계 역사 & 과학 그래픽노블", prompt: "만화책 넘겨보기" },
        { id: "library_dibut", type: "library_dibut", x: 4, y: 17, name: "📱 도서관 스마트 디벗 단말기 (디지털 학습존)", prompt: "디벗 단말기 확인" },
        { id: "note_developer_library", type: "dev_note_library", x: 14, y: 16, name: "📜 떨어진 개발자노트 (제3편)", prompt: "개발자노트 3편 읽기" },
        { id: "note_developer_secret_void", type: "dev_note_9", x: -10, y: 13, name: "📜 떨어진 개발자노트 (제9편)", prompt: "개발자노트 9편 읽기" }
      ],
      npcs: [
        {
          id: "npc_librarian",
          name: "사서 선생님",
          role: "2층 도서관",
          x: 13,
          y: 4,
          avatar: "teacher",
          questId: "quest_library_missing_books",
          dialogue: "쉿! 도서관에선 정숙해야 한단다. 📚 학교 곳곳에 흩어진 분실도서 3권을 찾아주면 도서관 보상을 선물할게!"
        }
      ]
    },

    // 3층: 보건실 & Wee클래스 (가로형 복도, 기존 60타일의 절반인 30타일로 최적화)
    3: {
      name: "3층 복도",
      rooms: [
        { id: "room_health", name: "🏥 보건실", doorX: 8, doorY: 5, targetX: 10, targetY: 15, locked: false },
        { id: "room_wee", name: "🕊️ Wee클래스", doorX: 16, doorY: 5, targetX: 10, targetY: 15, locked: false }
      ],
      elevator: { x: 25, y: 3 },
      interactive: [
        { id: "water_purifier_hallway_3", type: "water_purifier", x: 21, y: 12, name: "🚰 복도 정수기", prompt: "시원한 물 마시기 (체력 50% 회복)" }
      ],
      npcs: []
    },

    // 4층: 준비 중 복도 (교사 전용 · 학생 입장 불가, 60 x 20 표준 복도)
    4: {
      name: "4층 복도",
      teacherOnly: true,
      rooms: [],
      elevator: { x: 56, y: 3 },
      interactive: [],
      npcs: []
    },

    // 5층: 테스트 구역 (교실 제외한 순수 복도 공간)
    5: {
      name: "5층 복도",
      rooms: [
        { id: "room_career", name: "🌟 진로상담실", doorX: 13, doorY: 5, targetX: 30, targetY: 13, locked: false },
        { id: "room_501", name: "2학년 1반", doorX: 25, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 1반 자율학습 시간입니다." },
        { id: "room_502", name: "2학년 2반", doorX: 32, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 2반 수업 시간입니다." },
        { id: "room_503", name: "2학년 3반", doorX: 39, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 3반 수업 시간입니다." },
        { id: "room_505", name: "3학년 5반", doorX: 46, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "3학년 5반 선배들의 심화 입시 수업 중입니다." },
        { id: "room_506", name: "3학년 6반", doorX: 51, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "3학년 6반 선배들의 심화 입시 수업 중입니다." }
      ],
      elevator: { x: 56, y: 3 },
      interactive: [
        { id: "board_leaderboard_5", type: "leaderboard", x: 3, y: 6, name: "랭킹보드", prompt: "랭킹보드 확인" },
        { id: "mirror_hallway_5", type: "mirror", x: 56, y: 16, name: "🪞 복도 전신 거울", prompt: "외모 단정 체크" },
        { id: "water_purifier_hallway_5", type: "water_purifier", x: 43, y: 17, name: "🚰 복도 정수기", prompt: "시원한 물 마시기 (체력 50% 회복)" },
        { id: "board_club_5", type: "club_board", x: 27, y: 17, name: "🎸 동아리 홍보 게시판", prompt: "동아리 공지 확인" },
        { id: "plant_hallway_5_1", type: "plant_zone", subType: "monstera", x: 35, y: 17, name: "🪴 복도 식물존", prompt: "물 주기 💧" },
        { id: "portal_secret_bloom_5", type: "portal_secret_bloom", x: 36.5, y: 17, returnFloor: 5, name: "🌸 만개목의 비밀 포탈", prompt: "만개목 비밀의 길로 들어가기" },
        { id: "plant_hallway_5_2", type: "plant_zone", subType: "areca", x: 38, y: 17, name: "🪴 복도 식물존", prompt: "물 주기 💧" }
      ],
      npcs: []
    },

    // 6층: 교무실 및 2학년 구역
    6: {
      name: "6층 복도",
      rooms: [
        { id: "room_staff_office", doorId: "west", name: "🏛️ 교무실", plaqueName: "🏛️ 교무실 (앞문)", doorX: 9, doorY: 5, targetX: 6, targetY: 12, locked: false },
        { id: "room_staff_office", doorId: "east", name: "🏛️ 교무실", plaqueName: "🏛️ 교무실 (뒷문)", doorX: 20, doorY: 5, targetX: 99, targetY: 12, locked: false },
        { id: "room_204", name: "2학년 4반", doorX: 30, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 4반 수업 시간입니다." },
        { id: "room_205", name: "2학년 5반", doorX: 38, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 5반 수업 시간입니다." },
        { id: "room_206", name: "2학년 6반", doorX: 46, doorY: 5, targetX: 15, targetY: 14, locked: true, lockMessage: "지금은 2학년 6반 수업 시간입니다." }
      ],
      elevator: { x: 56, y: 3 },
      interactive: [
        { id: "board_leaderboard_6", type: "leaderboard", x: 3, y: 6, name: "랭킹보드", prompt: "랭킹보드 확인" },
        { id: "dibut_repair_box_6", type: "dibut_repair_box", x: 8, y: 16, name: "📱 디벗 수리함", noInteract: true },
        { id: "recycle_bin_6", type: "recycle_bin", x: 14, y: 16, name: "♻️ 분리수거함", prompt: "분리수거 퀴즈 풀기" },
        { id: "mirror_hallway_6", type: "mirror", x: 56, y: 16, name: "🪞 복도 전신 거울", prompt: "외모 단정 체크" },
        { id: "water_purifier_hallway_6", type: "water_purifier", x: 43, y: 17, name: "🚰 복도 정수기", prompt: "시원한 물 마시기 (체력 50% 회복)" }
      ],
      npcs: [
        {
          id: "npc_student_worried",
          name: "진로를 고민하는 학생",
          x: 58,
          y: 10,
          avatar: "student_m1",
          dialogue: "하아... 다들 자기가 하고 싶은 게 뚜렷한 것 같은데... 난 내가 뭘 잘하는지, 앞으로 뭐가 되고 싶은지 정말 모르겠어... 😔"
        }
      ]
    },

    7: {
      name: "7층 복도",
      rooms: [
        { id: "room_701", name: "1학년 1반", doorX: 10, doorY: 5, targetX: 15, targetY: 14 },
        { id: "room_702", name: "1학년 2반", doorX: 20, doorY: 5, targetX: 15, targetY: 14 },
        { id: "room_703", name: "1학년 3반", doorX: 30, doorY: 5, targetX: 15, targetY: 14 },
        { id: "room_704", name: "1학년 4반", doorX: 37, doorY: 5, targetX: 15, targetY: 14, locked: false },
        { id: "room_705", name: "1학년 5반", doorX: 43, doorY: 5, targetX: 15, targetY: 14, locked: false },
        { id: "room_706", name: "1학년 6반", doorX: 49, doorY: 5, targetX: 15, targetY: 14, locked: true, requiredLevel: 15, lockMessage: "🔒 Lv.15 달성 시 [✨ 1학년 6반 · 코스튬 상점]이 개방됩니다!\n(골드로 모자·안경·스페셜 의상을 영구 소장할 수 있어요)" }
      ],
      elevator: { x: 56, y: 3 },
      interactive: [
        { id: "board_leaderboard", type: "leaderboard", x: 3, y: 6, name: "랭킹보드", prompt: "랭킹보드 확인" },
        { id: "mirror_hallway", type: "mirror", x: 56, y: 16, name: "🪞 복도 전신 거울", prompt: "외모 단정 체크" },
        { id: "craft_equip_7", type: "craft", category: "equipment", x: 6, y: 14, name: "장비 제작대", prompt: "장비 제작하기" },
        { id: "craft_potion_7", type: "craft", category: "potion", x: 12, y: 14, name: "소비품 제작대", prompt: "소비품(포션·주문서) 제작하기" },
        { id: "craft_accessory_7", type: "craft", category: "accessory", x: 18, y: 14, name: "장신구 세공대", prompt: "장신구 세공하기" },
        { id: "board_club", type: "club_board", x: 27, y: 17, name: "🎸 동아리 홍보 게시판", prompt: "동아리 공지 확인" },
        { id: "plant_hallway_1", type: "plant_zone", subType: "monstera", x: 33, y: 17, name: "🪴 복도 식물존", prompt: "물 주기 💧" },
        { id: "portal_secret_bloom_7", type: "portal_secret_bloom", x: 35.5, y: 17, returnFloor: 7, name: "🌸 만개목의 비밀 포탈", prompt: "만개목 비밀의 길로 들어가기" },
        { id: "plant_hallway_2", type: "plant_zone", subType: "areca", x: 38, y: 17, name: "🪴 복도 식물존", prompt: "물 주기 💧" },
        { id: "water_purifier_hallway", type: "water_purifier", x: 43, y: 17, name: "🚰 복도 정수기", prompt: "시원한 물 마시기 (체력 50% 회복)" },
        { id: "note_developer_hallway", type: "dev_note", x: 50, y: 17, name: "📜 떨어진 개발자노트 (제1편)", prompt: "개발자노트 읽기" },
        { id: "mystery_menu_clue3", type: "mystery_menu_clue3", x: 25, y: 11, name: "📜 [단서 3] 떨어진 특식 메뉴표 귀퉁이", prompt: "메뉴표 귀퉁이 조사하기" }
      ],
      npcs: [
        {
          id: "npc_g1_helper",
          name: "졸업생",
          x: 14,
          y: 9,
          avatar: "graduate",
          dialogue: "안녕! 숭실중학교 영어 RPG에 온 후배들을 환영해! 🎓\n선배로서 모험을 위한 핵심 가이드를 알려줄게!\n\n📝 [1단계: 퀴즈 풀기 & 4대 채집 스팟]\n• [1학년 1반] 교실에서 교탁·목재·허브(Lv.1+), 개나리(Lv.5+), 교목 은행나무(Lv.10+) 앞에서 Space를 눌러봐.\n• 영어 문제를 풀면 장비·포션·장신구 재료와 골드를 얻을 수 있어!\n• (주의: 오답을 고르면 1~2 HP의 패널티를 입으니 문제를 신중히 읽어봐!)\n\n🔨 [2단계: 3종 제작대 활용]\n• [7층 복도]의 '장비 제작대'와 '소비품 제작대', '장신구 세공대'를 찾아가 봐.\n• 영어 문장 퍼즐을 맞추고 재료와 골드로 무기, 방어구, 물약, 장신구를 직접 만들 수 있어!\n\n🎒 [꿀팁 1: 장비 착용법]\n• 제작한 무기나 방어구는 우측 [가방(🎒)]에서 직접 터치해 '착용'해야 공격력과 방어력, 체력이 올라가!\n\n❤️ [꿀팁 2: 체력 회복 & 부활]\n• 다쳤을 땐 언제든 [가방(🎒)]을 열어 빨간/주홍 물약을 마실 수 있어!\n• 복도나 1반 교실에서 안전하게 쉬면 3초마다 1 HP씩 서서히 자연 회복돼!\n• 친구가 쓰러지면 [부활 주문서]를 사용해서 75% 체력으로 살려줄 수도 있어!\n\n✨ [선배의 조언]\n모든 장비 준비가 완료되면 1학년 2반 앞의 한강우 선생님에게 찾아가 봐!"
        },
        {
          id: "npc_teacher_kangwoo",
          name: "한강우 선생님",
          x: 22,
          y: 5,
          avatar: "teacher",
          dialogue: "안녕! 1학년 2반 담임 한강우 선생님이란다. 👨‍🏫\n\n🪵 [1-2반 가죽 골렘 1:1 레이드 상시 개방]\n이 2반 문으로 들어가면 1차 관문 수호 거수 '가죽 골렘'이 기다리고 있단다!\n\n⚔️ [선생님의 골렘 연화 비책]\n가죽 골렘의 두터운 외피를 연화시키고 싶다면, 1-1반 화단과 나무에서 재료를 모아 [나무검], [나무투구], [나무갑옷] (나무 세트 3종)을 모두 제작하여 직접 [착용]한 뒤 나에게 말을 걸어보렴. 골렘의 갑옷을 크게 약화시켜주는 특별한 비책을 전수해 주마!\n\n🐲 [청동 드래곤 협동 레이드]\n참고로 2차 보스 '청동 드래곤'은 지상 운동장 천연잔디 축구장에 나타나는 선생님 개방 협동 레이드 전용 보스란다! 선생님이 레이드를 시작하면 친구들과 함께 입장해 토벌해보렴!"
        },
        {
          id: "npc_teacher_sangdae",
          name: "이상대 선생님",
          x: 54,
          y: 5,
          avatar: "teacher",
          dialogue: "안녕! 1학년 1반 담임 이상대 선생님이다. 👨‍🏫\n\n⚠️ [엘리베이터 점검 안내]\n지금은 엘리베이터 점검 중이라 지상 운동장으로 내려갈 수 없단다!\n1학년 2반 교실의 1차 관문 보스 [가죽 골렘]을 토벌해야 점검이 완료되어 운동장으로 갈 수 있단다."
        }
      ]
    }
  },

  // 5층 대형 진로상담실 (진로 방탈출 6대 단서 & 직업 패시브 아카데미)
  classroom_career: {
    name: "🌟 진로상담실",
    exitDoor: { x: 30, y: 17 },
    blackboard: {
      type: "career_board",
      x: 30,
      y: 2,
      name: "🌟 진로 비전 보드",
      prompt: "비전 보드 확인"
    },
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [],
    interactive: [
      // === 좌측: 진로 방탈출 6대 단서 & 2대 페이크 단서 ===
      { id: "career_clue_1", type: "career_clue", clueIndex: 1, letter: "D", x: 6, y: 6, name: "🏥 적성검사 PC (의료/생명)", prompt: "단서 조사" },
      { id: "career_clue_2", type: "career_clue", clueIndex: 2, letter: "R", x: 14, y: 6, name: "🔬 과학 연구대 (학술/탐구)", prompt: "단서 조사" },
      { id: "career_clue_5", type: "career_clue", clueIndex: 5, letter: "M", x: 22, y: 6, name: "🤝 멘토링 데스크 (교육/리더십)", prompt: "단서 조사" },
      { id: "career_clue_3", type: "career_clue", clueIndex: 3, letter: "E", x: 6, y: 10, name: "💻 공학 작업대 (IT/기술)", prompt: "단서 조사" },
      { id: "career_clue_4", type: "career_clue", clueIndex: 4, letter: "A", x: 14, y: 10, name: "🎨 예술 이젤 (문화/창작)", prompt: "단서 조사" },
      { id: "career_clue_6", type: "career_clue", clueIndex: 6, letter: "S", x: 22, y: 10, name: "🔭 우주 탐구관 (자연/천문)", prompt: "단서 조사" },
      { id: "career_clue_7", type: "career_clue", clueIndex: 7, isDecoy: true, letter: "P", x: 10, y: 14, name: "💼 골동품 서류가방 (미지의 단서)", prompt: "단서 조사" },
      { id: "career_clue_8", type: "career_clue", clueIndex: 8, isDecoy: true, letter: "K", x: 18, y: 14, name: "🎙️ 방송 마이크 부스 (미디어/음향)", prompt: "단서 조사" },
      { id: "career_exit_keypad", type: "career_exit_keypad", x: 30, y: 6, name: "🔐 진로실 탈출 도어락", prompt: "탈출 도어락 조작" },
      { id: "note_developer_career", type: "dev_note_2", x: 4, y: 16, name: "📜 떨어진 개발자노트 (제2편)", prompt: "개발자노트 2편 읽기" },
      // === 우측: 1:1 상담실 1 & 1:1 상담실 2 전용 상담석 (가로 14타일 중심: x: 50) ===
      { id: "desk_career_counsel_1", type: "desk_career_counsel_1", x: 50, y: 6, name: "💬 [1:1 상담실 1] 진로 심층 상담석", prompt: "1:1 심층 상담석 살펴보기" },
      { id: "quest_career_guidebook", type: "quest_career_book", x: 55, y: 5, name: "📘 진로 적성 검사 안내서", prompt: "진로 적성 검사 안내서 회수하기" },
      { id: "desk_career_counsel_2", type: "desk_career_counsel_2", x: 50, y: 13, name: "💬 [1:1 상담실 2] 학습·진학 코칭석", prompt: "1:1 코칭 상담석 살펴보기" }
    ]
  },

  // 🏥 보건실 (Health Care Room - 30 x 20)
  classroom_health: {
    name: "🏥 보건실",
    exitDoor: { x: 10, y: 17 },
    blackboard: {
      type: "health_board",
      x: 10,
      y: 2,
      name: "🏥 숭실 건강 증진 게시판",
      prompt: "보건 게시판 확인"
    },
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      {
        id: "npc_nurse",
        name: "보건 선생님",
        role: "보건실",
        x: 6,
        y: 5,
        avatar: "teacher",
        questId: "quest_health_emergency",
        dialogue: "어디 아픈 곳은 없니? 숭실의 모험도 건강이 최우선이란다! 아프거나 지쳤을 땐 언제든 보건실 침대에서 쉬어가렴. (침대에서 휴식 시 HP 100% 완전 회복!)"
      }
    ],
    interactive: [
      { id: "health_bed_1", type: "health_bed", bedIndex: 1, x: 15, y: 6, name: "🛏️ 보건실 회복 침대 1번", prompt: "침대에 누워 휴식하기 · 체력 회복" },
      { id: "health_bed_2", type: "health_bed", bedIndex: 2, x: 15, y: 11, name: "🛏️ 보건실 회복 침대 2번", prompt: "침대에 누워 휴식하기 · 체력 회복" },
      { id: "health_cabinet", type: "health_cabinet", x: 10, y: 4, name: "💊 응급 구급약 & 약초 캐비닛", prompt: "구급약품 살펴보기" },
      { id: "health_scale", type: "health_scale", x: 3, y: 6, name: "⚖️ 자동 신장·체중 측정기", prompt: "신체 검사 측정하기" },
      { id: "health_eye_chart", type: "health_eye_chart", x: 3, y: 11, name: "👁️ 한미 시력 검사표", prompt: "시력 검사하기" }
    ]
  },

  // 🕊️ Wee클래스 (Student Counseling & Healing Room - 도서관 규격 20 x 20 독립공간)
  classroom_wee: {
    name: "🕊️ Wee클래스",
    exitDoor: { x: 10, y: 17 },
    blackboard: {
      type: "wee_board",
      x: 10,
      y: 2,
      name: "🕊️ Wee클래스 따뜻한 마음 나눔터",
      prompt: "마음 나눔 보드 확인"
    },
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      {
        id: "npc_counselor_wee",
        name: "Wee클래스 전문상담 선생님",
        role: "Wee클래스",
        x: 6,
        y: 5,
        avatar: "teacher",
        questId: "quest_wee_heart_signal",
        dialogue: "안녕! 마음에 무거운 짐이나 걱정거리가 있다면 언제든 편하게 털어놓으렴. 너는 이미 존재 자체로 소중하고 빛나는 사람이란다. ✨"
      }
    ],
    interactive: [
      { id: "wee_cushion_lounge", type: "wee_cushion_lounge", x: 15, y: 6, name: "🧸 토닥토닥 힐링 쿠션 & 빈백 라운지", prompt: "폭신한 쿠션에 기대어 쉬기" },
      { id: "wee_tea_table", type: "wee_tea_table", x: 15, y: 11, name: "🫖 따뜻한 캐모마일 허브차 테이블", prompt: "따뜻한 차 마시기" },
      { id: "wee_mailbox", type: "wee_mailbox", x: 3, y: 6, name: "📬 익명 고민 & 따뜻한 응원 우체통", prompt: "마음 우체통 열어보기" },
      { id: "wee_emotion_board", type: "wee_emotion_board", x: 3, y: 11, name: "🌈 오늘 나의 감정 날씨판", prompt: "오늘의 마음 날씨 체크" }
    ]
  },

  // 🏛️ 숭실역사관 (Soongsil History Museum - 1-1반 크기: 30 x 20)
  classroom_history: {
    name: "🏛️ 숭실역사관",
    exitDoor: { x: 15, y: 17, name: "🚪 운동장 출구", prompt: "운동장으로 나가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [],
    interactive: [
      { id: "door_secret_history", type: "door_secret_history", x: 1, y: 10, name: "", prompt: "비밀의 방 들어가기" },
      { id: "hist_vitrine_1", type: "history_vitrine", vitrineIndex: 1, x: 6, y: 7, name: "🏛️ [제1전시관] 1897 평양 창립관", prompt: "전시관 관람" },
      { id: "hist_vitrine_2", type: "history_vitrine", vitrineIndex: 2, x: 6, y: 13, name: "🕊️ [제2전시관] 1938 민족신앙 수호관", prompt: "전시관 관람" },
      { id: "hist_vitrine_3", type: "history_vitrine", vitrineIndex: 3, x: 24, y: 7, name: "🌱 [제3전시관] 1954 서울 재건관", prompt: "전시관 관람" },
      { id: "hist_vitrine_4", type: "history_vitrine", vitrineIndex: 4, x: 24, y: 13, name: "🌟 [제4전시관] 숭실의 위인관", prompt: "전시관 관람" },
      { id: "hist_craft_altar", type: "history_altar", x: 15, y: 4, name: "✨ 숭실 역사관 신비한 제단", prompt: "헤리티지 · 5티어 불멸 세트 제작" },
      { id: "quest_library_book_history", type: "quest_library_book_hi", x: 27, y: 4, name: "📕 [대출도서] 숭실역사관에 놓인 고문서 도록", prompt: "고문서 도록 회수하기" },
      { id: "mystery_letter_clue2", type: "mystery_letter_clue2", x: 15, y: 10, name: "🎧 [단서 2] 역사관 전시실 음성 기록", prompt: "목격자 음성 단서 듣기" }
    ],
    historyMonsters: [
      {
        id: "hist_mob_1",
        name: "시간의 수호석상",
        court: "history",
        type: "regular",
        avatar: "history_guardian",
        icon: "🏛️",
        x: 10,
        y: 8,
        roam: true,
        hp: 200,
        maxHp: 200,
        atk: 18,
        def: 10,
        counterDmg: 50,
        goldReward: 40,
        expReward: 85,
        respawnSec: 15
      },
      {
        id: "hist_mob_2",
        name: "불멸의 파수병",
        court: "history",
        type: "regular",
        avatar: "history_sentinel",
        icon: "🕊️",
        x: 20,
        y: 8,
        roam: true,
        hp: 200,
        maxHp: 200,
        atk: 18,
        def: 10,
        counterDmg: 50,
        goldReward: 40,
        expReward: 85,
        respawnSec: 15
      },
      {
        id: "hist_mob_3",
        name: "기록관 골렘",
        court: "history",
        type: "regular",
        avatar: "archive_golem",
        icon: "📜",
        x: 10,
        y: 14,
        roam: true,
        hp: 240,
        maxHp: 240,
        atk: 19,
        def: 12,
        counterDmg: 58,
        goldReward: 48,
        expReward: 100,
        respawnSec: 15
      },
      {
        id: "hist_mob_4",
        name: "사명의 기사",
        court: "history",
        type: "regular",
        avatar: "mission_knight",
        icon: "⚔️",
        x: 20,
        y: 14,
        roam: true,
        hp: 240,
        maxHp: 240,
        atk: 19,
        def: 12,
        counterDmg: 58,
        goldReward: 48,
        expReward: 100,
        respawnSec: 15
      },
      {
        id: "hist_mob_5",
        name: "시간의 수호석상",
        court: "history",
        type: "regular",
        avatar: "history_guardian",
        icon: "🏛️",
        x: 15,
        y: 7,
        roam: true,
        hp: 200,
        maxHp: 200,
        atk: 18,
        def: 10,
        counterDmg: 50,
        goldReward: 40,
        expReward: 85,
        respawnSec: 15
      },
      {
        id: "hist_mob_6",
        name: "사명의 기사",
        court: "history",
        type: "regular",
        avatar: "mission_knight",
        icon: "⚔️",
        x: 15,
        y: 14,
        roam: true,
        hp: 240,
        maxHp: 240,
        atk: 19,
        def: 12,
        counterDmg: 58,
        goldReward: 48,
        expReward: 100,
        respawnSec: 15
      }
    ]
  },

  // 🗝️ 숭실역사관 서쪽 비밀의 방 (이스터에그 - 역사관 절반 사이즈: 16 x 20)
  classroom_secret_history: {
    name: "🗝️ 숭실 비밀의 서고",
    exitDoor: { x: 8, y: 17, name: "🚪 숭실역사관 출구", prompt: "숭실역사관으로 나가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [],
    interactive: [
      {
        id: "chest_secret_history",
        type: "chest_secret_history",
        x: 8,
        y: 5,
        name: "✨ 숭실 고대 비전의 보물함",
        prompt: "비밀 보물함 열기"
      },
      {
        id: "bookshelf_secret_1",
        type: "secret_history_book",
        bookIndex: 1,
        x: 3,
        y: 6,
        name: "📚 숭실 독립운동 비화록 (평양편)",
        prompt: "고문서 읽기"
      },
      {
        id: "bookshelf_secret_2",
        type: "secret_history_book",
        bookIndex: 2,
        x: 12,
        y: 6,
        name: "📚 숭실 130년 비전 사명록 (서울편)",
        prompt: "고문서 읽기"
      }
    ]
  },

  // 🌸 만개목의 비밀 정원 (물주기 3,000+ 달성 시 개방)
  classroom_secret_bloom: {
    name: "🌸 만개목의 비밀 정원",
    exitDoor: { x: 8, y: 17, name: "🚪 복도로 나가기", prompt: "복도로 나가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [],
    interactive: [
      {
        id: "note_developer_secret_bloom",
        type: "dev_note_10",
        x: 8,
        y: 6,
        name: "📜 떨어진 개발자노트 (제10편)",
        prompt: "개발자노트 10편 읽기"
      }
    ]
  },

  // 6층 대형 교무실 (106 x 26) & 2학년 교실
  classroom_staff_office: {
    name: "🏛️ 교무실",
    exitDoor: { x: 2, y: 12 },
    exitDoorEast: { x: 103, y: 12 },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      {
        id: "npc_teacher_joshua",
        name: "Joshua 선생님",
        role: "3학년 영어",
        seatId: 3,
        seatLabel: "3",
        x: 8.1875,
        y: 17.6,
        avatar: "teacher",
        questId: "quest_joshua_intro",
        dialogue: "Hello! 3학년 영어를 담당하는 Joshua 선생님이란다. 👨‍🏫"
      },
      {
        id: "npc_teacher_okchohan",
        name: "옥촣한 선생님",
        role: "사회",
        seatId: 10,
        seatLabel: "10",
        x: 26.0,
        y: 20.875,
        avatar: "teacher",
        questId: "quest_okchohan_social",
        dialogue: "반갑다! 사회를 가르치는 옥촣한 선생님이란다. 👨‍🏫"
      },
      {
        id: "npc_teacher_kimmijin",
        name: "김진믜 선생님",
        role: "미술",
        seatId: 15,
        seatLabel: "15",
        x: 55.1875,
        y: 15.4375,
        avatar: "teacher",
        questId: "quest_kimmijin_art",
        dialogue: "반갑다! 미술을 가르치는 김진믜 선생님이란다. 🎨"
      },
      {
        id: "npc_teacher_yosunyu",
        name: "요션유 선생님",
        role: "정보",
        seatId: 17,
        seatLabel: "17",
        x: 55.1875,
        y: 17.5625,
        avatar: "teacher",
        questId: "quest_yosunyu_info",
        dialogue: "반갑다! 미래를 여는 코딩과 알고리즘을 가르치는 정보 요션유 선생님이란다. 💻"
      },
      {
        id: "npc_teacher_kwimjinsyong",
        name: "귐즨숑 선생님",
        role: "진로",
        seatId: 24,
        seatLabel: "24",
        x: 74.0,
        y: 20.875,
        avatar: "teacher",
        questId: "quest_kwimjinsyong_career",
        dialogue: "반갑다! 숭실 학생들의 꿈과 진로를 밝혀주는 진로 귐즨숑 선생님이란다. 🌟"
      },
      {
        id: "npc_teacher_kkwong",
        name: "꿩쮱웡 선생님",
        role: "2학년 과학 · 배드민턴",
        seatId: 1,
        seatLabel: "1",
        x: 10.0,
        y: 15.0,
        avatar: "teacher",
        questId: "quest_kkwong_badminton",
        dialogue: "안녕! 2학년 과학과 배드민턴 동아리를 맡고 있는 꿩쮱웡 선생님이다! 🏸🔬"
      },
      {
        id: "npc_teacher_vice_principal",
        name: "교감선생님",
        role: "교감",
        seatId: 14,
        seatLabel: "14",
        x: 41.0,
        y: 20.875,
        avatar: "teacher",
        dialogue: "허허, 어서 오렴! 숭실의 교감선생님이란다. 🏫"
      }
    ],
    interactive: [
      { id: "safe_cafeteria_key", type: "cafeteria_key_safe", x: 17, y: 6, name: "🗝️ 소회의실 비밀 보관함", prompt: "문서 보관함 조사하기" },
      { id: "note_developer_staff_office", type: "dev_note_3", x: 8, y: 3, name: "📜 떨어진 개발자노트 (제4편)", prompt: "개발자노트 4편 읽기" },
      { id: "quest_joshua_memo", type: "quest_memo", x: 51, y: 4, name: "📝 Joshua의 영단어 메모", prompt: "단어 메모 회수하기" },
      { id: "quest_okchohan_textbook", type: "quest_okchohan_book", x: 42, y: 8, name: "📘 옥촣한의 사회 탐구 교재", prompt: "사회 교재 회수하기" },
      { id: "desk_developer_juncheol", type: "desk_juncheol", x: 91, y: 15, name: "👑 갓준철의 연구 책상", prompt: "갓준철 선생님 책상" },
      { id: "desk_teacher_sangdae", type: "desk_sangdae", x: 90, y: 19.5, name: "📐 이상대 선생님 연구석", prompt: "수학 연구석 살펴보기" },
      { id: "desk_teacher_hangangwoo", type: "desk_hangangwoo", x: 88, y: 19.5, name: "📖 한강우 선생님 연구석", prompt: "국어 연구석 살펴보기" },
      { id: "desk_teacher_kyungsuk", type: "desk_kyungsuk", x: 75, y: 17.5, name: "🧪 졍경슉 선생님 연구석", prompt: "과학 연구석 살펴보기" },
      { id: "desk_teacher_hunihuni", type: "desk_hunihuni", x: 88, y: 17.5, name: "🥁 후니후니 선생님 연구석", prompt: "도덕 연구석 살펴보기" },
      { id: "desk_teacher_oyesook", type: "desk_oyesook", x: 91, y: 17.5, name: "🧵 오예슉 선생님 연구석", prompt: "가정 연구석 살펴보기" },
      { id: "quest_library_book_office", type: "quest_library_book_of", x: 76, y: 15.5, name: "📗 [대출도서] 교무실 연구석에 놓인 과학 잡지", prompt: "과학 잡지 회수하기" },
      { id: "quest_staff_gym_key", type: "quest_gym_key", x: 73, y: 15.5, name: "🔑 2학년 체육관 열쇠", prompt: "2학년 체육관 열쇠 챙기기" }
    ],
    // 1 ~ 33번 좌석 정의 (교사 NPC 배치용 - 좌측 1번부터 우측 33번까지 순차 정리)
    seats: [
      { id: 1, label: "1", x: 10, y: 15, facing: "right", group: "cluster_1" },
      { id: 2, label: "2", x: 13, y: 15, facing: "left", group: "cluster_1" },
      { id: 3, label: "3", x: 10, y: 18, facing: "right", group: "cluster_1" },
      { id: 4, label: "4", x: 13, y: 18, facing: "left", group: "cluster_1" },
      { id: 5, label: "5", x: 12, y: 21, facing: "up", group: "cluster_1" },

      { id: 6, label: "6", x: 25, y: 15, facing: "right", group: "cluster_2" },
      { id: 7, label: "7", x: 28, y: 15, facing: "left", group: "cluster_2" },
      { id: 8, label: "8", x: 25, y: 18, facing: "right", group: "cluster_2" },
      { id: 9, label: "9", x: 28, y: 18, facing: "left", group: "cluster_2" },
      { id: 10, label: "10", x: 27, y: 21, facing: "up", group: "cluster_2" },

      { id: 11, label: "11", x: 41, y: 15, facing: "down", group: "cluster_3" },
      { id: 12, label: "12", x: 40, y: 17, facing: "right", group: "cluster_3" },
      { id: 13, label: "13", x: 43, y: 17, facing: "left", group: "cluster_3" },
      { id: 14, label: "14", x: 41, y: 20, facing: "up", group: "cluster_3" },

      { id: 15, label: "15", x: 57, y: 15, facing: "right", group: "cluster_4" },
      { id: 16, label: "16", x: 60, y: 15, facing: "left", group: "cluster_4" },
      { id: 17, label: "17", x: 57, y: 18, facing: "right", group: "cluster_4" },
      { id: 18, label: "18", x: 60, y: 18, facing: "left", group: "cluster_4" },
      { id: 19, label: "19", x: 59, y: 21, facing: "up", group: "cluster_4" },

      { id: 20, label: "20", x: 73, y: 15, facing: "right", group: "cluster_5" },
      { id: 21, label: "21", x: 76, y: 15, facing: "left", group: "cluster_5" },
      { id: 22, label: "22", x: 73, y: 18, facing: "right", group: "cluster_5" },
      { id: 23, label: "23", x: 76, y: 18, facing: "left", group: "cluster_5" },
      { id: 24, label: "24", x: 75, y: 21, facing: "up", group: "cluster_5" },

      { id: 25, label: "25", x: 88, y: 15, facing: "right", group: "cluster_6" },
      { id: 26, label: "26", x: 91, y: 15, facing: "left", group: "cluster_6" },
      { id: 27, label: "27", x: 88, y: 18, facing: "right", group: "cluster_6" },
      { id: 28, label: "28", x: 91, y: 18, facing: "left", group: "cluster_6" },
      { id: 29, label: "29", x: 88, y: 20, facing: "right", group: "cluster_6" },
      { id: 30, label: "30", x: 91, y: 20, facing: "left", group: "cluster_6" },

      { id: 31, label: "31", x: 67, y: 5, facing: "down", group: "top" },
      { id: 32, label: "32", x: 66, y: 7, facing: "right", group: "top" },
      { id: 33, label: "33", x: 68, y: 7, facing: "left", group: "top" }
    ]
  },

  // 🍱 학생 급식실 (Cafeteria - 42 x 24 타일 대형 식당 공간)
  classroom_cafeteria: {
    name: "🍱 학생 급식실",
    width: 42,
    height: 24,
    exitDoor: { x: 24, y: 22, name: "🚪 운동장 출구", prompt: "운동장으로 나가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      { id: "npc_cafeteria_teacher", name: "급식지도 선생님", avatar: "teacher", role: "영양 및 급식지도", x: 14, y: 19.3, questId: "quest_cafeteria_order" },
      { id: "npc_demanding_student", name: "반찬 더 달라는 학생", avatar: "student", icon: "🍖", x: 3.5, y: 18.2, prompt: "대화하기" },
      { id: "npc_noisy_student", name: "식탁에서 떠드는 학생", avatar: "student", icon: "🗣️", x: 28, y: 6, prompt: "대화하기" },
      { id: "npc_eating_student_1", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 13.1, y: 5.1, noNameplate: true, shirtColor: "#0f766e", prompt: "대화하기" },
      { id: "npc_eating_student_2", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 15.7, y: 7.9, noNameplate: true, shirtColor: "#0369a1", prompt: "대화하기" },
      { id: "npc_eating_student_3", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 13.1, y: 10.7, noNameplate: true, shirtColor: "#6d28d9", prompt: "대화하기" },
      { id: "npc_eating_student_4", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 21.7, y: 6.5, noNameplate: true, shirtColor: "#b45309", prompt: "대화하기" },
      { id: "npc_eating_student_5", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 19.1, y: 9.3, noNameplate: true, shirtColor: "#be123c", prompt: "대화하기" },
      { id: "npc_eating_student_6", name: "급식 먹는 학생", avatar: "student", icon: "🍱", x: 25.1, y: 10.7, noNameplate: true, shirtColor: "#15803d", prompt: "대화하기" }
    ],
    cafeteriaMonsters: [
      {
        id: "caf_mob_kitchen_1",
        name: "눌어붙은 누룽지 슬라임",
        court: "cafeteria",
        zone: "kitchen",
        type: "regular",
        avatar: "cafeteria_slime",
        icon: "🥘",
        x: 5,
        y: 6,
        spawnX: 5,
        spawnY: 6,
        roam: true,
        hp: 280,
        maxHp: 280,
        atk: 32,
        def: 16,
        counterDmg: 58,
        goldReward: 46,
        expReward: 95,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_kitchen_2",
        name: "눌어붙은 누룽지 슬라임",
        court: "cafeteria",
        zone: "kitchen",
        type: "regular",
        avatar: "cafeteria_slime",
        icon: "🥘",
        x: 8,
        y: 11,
        spawnX: 8,
        spawnY: 11,
        roam: true,
        hp: 280,
        maxHp: 280,
        atk: 32,
        def: 16,
        counterDmg: 58,
        goldReward: 46,
        expReward: 95,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_table_1",
        name: "바닥에 흘린 밥풀 골렘",
        court: "cafeteria",
        zone: "tables",
        type: "regular",
        avatar: "cafeteria_rice_golem",
        icon: "🍙",
        x: 18,
        y: 8,
        spawnX: 18,
        spawnY: 8,
        roam: true,
        hp: 280,
        maxHp: 280,
        atk: 32,
        def: 16,
        counterDmg: 58,
        goldReward: 46,
        expReward: 95,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_table_2",
        name: "바닥에 흘린 밥풀 골렘",
        court: "cafeteria",
        zone: "tables",
        type: "regular",
        avatar: "cafeteria_rice_golem",
        icon: "🍙",
        x: 24,
        y: 11,
        spawnX: 24,
        spawnY: 11,
        roam: true,
        hp: 280,
        maxHp: 280,
        atk: 32,
        def: 16,
        counterDmg: 58,
        goldReward: 46,
        expReward: 95,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_tray",
        name: "쏟아진 잔반 괴물",
        court: "cafeteria",
        zone: "tray_return",
        type: "regular",
        avatar: "cafeteria_waste",
        icon: "🥣",
        x: 36,
        y: 18,
        spawnX: 36,
        spawnY: 18,
        roam: true,
        hp: 330,
        maxHp: 330,
        atk: 36,
        def: 19,
        counterDmg: 66,
        goldReward: 54,
        expReward: 115,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_teacher_1",
        name: "남겨진 샐러드 골렘",
        court: "cafeteria",
        zone: "teacher_room",
        type: "regular",
        avatar: "cafeteria_salad",
        icon: "🥗",
        x: 36,
        y: 4,
        spawnX: 36,
        spawnY: 4,
        roam: true,
        hp: 300,
        maxHp: 300,
        atk: 34,
        def: 17,
        counterDmg: 62,
        goldReward: 48,
        expReward: 105,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      },
      {
        id: "caf_mob_teacher_2",
        name: "남겨진 샐러드 골렘",
        court: "cafeteria",
        zone: "teacher_room",
        type: "regular",
        avatar: "cafeteria_salad",
        icon: "🥗",
        x: 36,
        y: 12,
        spawnX: 36,
        spawnY: 12,
        roam: true,
        hp: 300,
        maxHp: 300,
        atk: 34,
        def: 17,
        counterDmg: 62,
        goldReward: 48,
        expReward: 105,
        respawnSec: 15,
        itemId: "item_nutrition_essence"
      }
    ],
    interactive: [
      { id: "cafeteria_serving_counter", type: "cafeteria_serving", x: 6, y: 17, name: "🍱 급식 배부대", prompt: "급식 배부대 둘러보기" },
      { id: "cafeteria_kitchen_door", type: "cafeteria_kitchen", x: 6, y: 8, name: "🍳 조리실", prompt: "조리실 둘러보기" },
      { id: "cafeteria_teacher_desk", type: "cafeteria_teacher_desk", x: 14, y: 19, name: "📋 급식 지도석", prompt: "급식 지도석 살펴보기" },
      { id: "cafeteria_student_tables", type: "cafeteria_student_table", x: 20, y: 10, name: "🍽️ 학생 식당 좌석", prompt: "식탁 둘러보기" },
      { id: "cafeteria_teacher_dining", type: "cafeteria_teacher_room", x: 35, y: 8, name: "📋 교사 급식실", prompt: "교사 급식실 둘러보기" },
      { id: "cafeteria_tray_return", type: "cafeteria_tray_return", x: 35, y: 17, name: "🥣 퇴식구 & 잔반 버리는 곳", prompt: "퇴식구 둘러보기" },
      { id: "note_developer_cafeteria", type: "dev_note_7", x: 39.5, y: 21.5, name: "📜 떨어진 개발자노트 (제5편)", prompt: "개발자노트 5편 읽기" }
    ]
  },
  classroom_gym: {
    name: "🏛️ 숭실 체육관",
    exitDoor: { x: 29, y: 24, name: "🚪 체육관 광장 출구", prompt: "체육관 광장으로 나가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      { id: "npc_teacher_pe_grade2", name: "리졍놤 선생님", avatar: "teacher", role: "2학년 체육", x: 8, y: 6, questId: "quest_pe_errand", prompt: "대화하기" },
      { id: "npc_teacher_pe_grade1", name: "쪙용환 선생님", avatar: "teacher", role: "1학년 체육", x: 8, y: 12, prompt: "대화하기" },
      { id: "npc_teacher_pe_grade3", name: "죠스동 선생님", avatar: "teacher", role: "3학년 체육", x: 10, y: 19.5, questId: "quest_jawsdong_cleanup", prompt: "대화하기", dialogue: "체육관 공·체육복 창고에 온 걸 환영한다! 3학년 체육을 담당하는 죠스동 선생님이다! 🏀🏐" }
    ],
    gymMonsters: [
      {
        id: "gym_mob_dunk_1",
        name: "불멸의 덩크 머신",
        court: "gym",
        zone: "left_court",
        type: "regular",
        avatar: "gym_dunk_machine",
        icon: "🏀",
        x: 23,
        y: 9,
        spawnX: 23,
        spawnY: 9,
        roam: true,
        hp: 360,
        maxHp: 360,
        atk: 48,
        def: 22,
        counterDmg: 70,
        goldReward: 50,
        expReward: 120,
        respawnSec: 15
      },
      {
        id: "gym_mob_dunk_3",
        name: "불멸의 덩크 머신",
        court: "gym",
        zone: "right_court",
        type: "regular",
        avatar: "gym_dunk_machine",
        icon: "🏀",
        x: 35,
        y: 9,
        spawnX: 35,
        spawnY: 9,
        roam: true,
        hp: 360,
        maxHp: 360,
        atk: 48,
        def: 22,
        counterDmg: 70,
        goldReward: 50,
        expReward: 120,
        respawnSec: 15
      },
      {
        id: "gym_mob_dunk_2",
        name: "불멸의 백보드 분쇄기",
        court: "gym",
        zone: "right_court",
        type: "regular",
        avatar: "gym_backboard_crusher",
        icon: "🏀",
        x: 36,
        y: 17,
        spawnX: 36,
        spawnY: 17,
        roam: true,
        hp: 360,
        maxHp: 360,
        atk: 48,
        def: 22,
        counterDmg: 70,
        goldReward: 50,
        expReward: 120,
        respawnSec: 15
      },
      {
        id: "gym_mob_whistle_1",
        name: "심연의 심판 골렘",
        court: "gym",
        zone: "mid_top",
        type: "regular",
        avatar: "gym_referee_golem",
        icon: "📯",
        x: 29,
        y: 8,
        spawnX: 29,
        spawnY: 8,
        roam: true,
        hp: 380,
        maxHp: 380,
        atk: 54,
        def: 25,
        counterDmg: 76,
        goldReward: 50,
        expReward: 140,
        respawnSec: 18
      },
      {
        id: "gym_mob_captain_elite",
        name: "불멸의 실내 코트 제왕",
        court: "gym",
        zone: "center_court",
        type: "elite",
        avatar: "gym_court_king",
        icon: "🏆",
        x: 29.5,
        y: 13.5,
        spawnX: 29.5,
        spawnY: 13.5,
        roam: true,
        hp: 480,
        maxHp: 480,
        atk: 62,
        def: 28,
        counterDmg: 88,
        goldReward: 50,
        expReward: 180,
        respawnSec: 25
      }
    ],
    interactive: [
      { id: "gym_stage_podium", type: "gym_stage_podium", x: 11, y: 13, name: "🎤 강연 무대", prompt: "강연 무대 살펴보기" },
      { id: "gym_broadcast_storage", type: "gym_broadcast_storage", x: 4.5, y: 5.5, name: "🎛️ 체육관 방송실", prompt: "체육관 방송실 살펴보기" },
      { id: "craft_potion_gym", type: "craft", category: "potion", x: 10, y: 8, name: "🧪 소비품 제작대", prompt: "소비품(포션·주문서) 제작하기" },
      { id: "gym_equipment_storage", type: "gym_equipment_storage", x: 6, y: 20, name: "📦 창고", prompt: "창고 선반 정돈·살펴보기" },
      { id: "quest_gym_team_vests", type: "quest_gym_team_vests", x: 29, y: 4.5, name: "🦺 땀에 젖은 팀 조끼 다발", prompt: "팀 조끼 다발 회수하기" },
      { id: "note_developer_gym", type: "dev_note_5", x: 41.5, y: 3.5, name: "📜 떨어진 개발자노트 (제7편)", prompt: "개발자노트 7편 읽기" },
      { id: "gym_stairs_up", type: "gym_stairs_up", x: 1.5, y: 13, name: "⚔️ 2층 쇼다운 입구", prompt: "2층 쇼다운으로 올라가기" }
    ]
  },
  classroom_gym_2f: {
    name: "⚔️ 체육관 2층 쇼다운",
    exitDoor: { x: 39.5, y: 4.5, name: "🪜 1층 출구", prompt: "1층 체육관으로 내려가기" },
    blackboard: null,
    teacherDesk: null,
    gatherSpots: [],
    desks: [],
    npcs: [
      { id: "npc_pvp_referee_2f", name: "쇼다운 관리인", avatar: "teacher", role: "쇼다운 관리", x: 35, y: 4.8, prompt: "대화하기" }
    ],
    interactive: [
      { id: "showdown_hall_of_fame", type: "showdown_hall_of_fame", x: 3.3, y: 3.2, name: "🏆 쇼다운 명예의 전당", prompt: "쇼다운 승패 기록 보기" }
    ]
  },
  classroom_204: { name: "2학년 4반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_205: { name: "2학년 5반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_206: { name: "2학년 6반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },

  // 5층 잠김 교실 (내부 비어있음)
  classroom_501: { name: "2학년 1반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_502: { name: "2학년 2반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_503: { name: "2학년 3반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_505: { name: "3학년 5반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },
  classroom_506: { name: "3학년 6반", exitDoor: { x: 15, y: 17 }, blackboard: { x: 15, y: 2, name: "칠판", prompt: "" }, teacherDesk: null, gatherSpots: [], desks: [], npcs: [], interactive: [] },

  classroom_701: {
    name: "1학년 1반",
    exitDoor: { x: 15, y: 17 },
    blackboard: {
      x: 15,
      y: 2,
      name: "교실 칠판",
      prompt: "칠판 확인"
    },
    teacherDesk: {
      x: 15,
      y: 4,
      name: "교탁(골드)",
      prompt: "골드 문제 풀기"
    },
    gatherSpots: [
      {
        id: "spot_wood_1",
        type: "gather_wood",
        x: 6,
        y: 6,
        name: "🪵 목재",
        prompt: "문제 풀기",
        dropItem: "item_wood",
        dropName: "단단한 목재",
        dropIcon: "🪵",
        dropRate: 45
      },
      {
        id: "spot_herb_1",
        type: "gather_herb",
        x: 24,
        y: 6,
        name: "🌿 허브",
        prompt: "문제 풀기",
        dropItem: "item_herb",
        dropName: "향긋한 허브",
        dropIcon: "🌿",
        dropRate: 35
      },
      {
        id: "spot_forsythia_1",
        type: "gather_forsythia",
        x: 6,
        y: 12,
        name: "🌼 개나리",
        prompt: "문제 풀기",
        requiredLevel: 5,
        dropItem: "item_forsythia",
        dropName: "노란 개나리 꽃잎",
        dropIcon: "🌼",
        dropRate: 20
      },
      {
        id: "spot_ginkgo_1",
        type: "gather_ginkgo",
        x: 24,
        y: 12,
        name: "🍂 교목 은행나무",
        prompt: "문제 풀기",
        requiredLevel: 10,
        dropItem: "item_ginkgo",
        dropName: "황금 은행잎",
        dropIcon: "🍂",
        dropRate: 17
      }
    ],
    desks: [
      { x: 11, y: 8 }, { x: 15, y: 8 }, { x: 19, y: 8 },
      { x: 11, y: 11 }, { x: 15, y: 11 }, { x: 19, y: 11 }
    ]
  },

  // 1학년 2반: 보스 레이드
  classroom_702: {
    name: "1학년 2반",
    exitDoor: { x: 15, y: 17 },
    boss: {
      id: "boss_leather_golem",
      type: "boss_raid",
      x: 15,
      y: 8,
      name: "🪵 가죽 골렘",
      title: "1-2반 1:1 솔로 레이드 수호 거수",
      prompt: "1:1 가죽 골렘 레이드 도전",
      level: 10,
      maxHp: 2000,
      atk: 35,
      def: 14
    },
    desks: [],
    interactive: [
      { id: "quest_yosunyu_usb", type: "quest_yosunyu_usb", x: 2, y: 4, name: "💾 요션유의 알고리즘 USB", prompt: "알고리즘 USB 회수하기" }
    ]
  },

  // 1학년 3반: 영어 타자 컴퓨터실 (산성비 단어 방어전)
  classroom_703: {
    name: "1학년 3반",
    exitDoor: { x: 15, y: 17 },
    blackboard: {
      x: 15,
      y: 2,
      name: "1학년 3반 전광판",
      prompt: "컴퓨터실 규칙 및 학급 알림 확인"
    },
    acidRain: {
      id: "acid_rain_terminal",
      type: "acid_rain",
      x: 15,
      y: 5,
      name: "🖥️ 산성비 타자 컴퓨터",
      prompt: "산성비 게임 시작"
    },
    leaderboardBoard: {
      id: "board_leaderboard_acid_rain",
      type: "leaderboard",
      tab: "acid_rain",
      x: 21,
      y: 5,
      name: "⚡ 산성비 랭킹보드",
      prompt: "산성비 랭킹 확인"
    },
    teacherDesk: {
      x: 8,
      y: 4,
      name: "선생님 메인 서버",
      prompt: "서버 확인"
    },
    desks: [
      { x: 11, y: 9 }, { x: 19, y: 9 },
      { x: 11, y: 13 }, { x: 19, y: 13 }
    ],
    npcs: [
      {
        id: "npc_teacher_computer",
        name: "오예슉 선생님",
        role: "1학년 3반 담임 / 가정",
        x: 11,
        y: 5,
        avatar: "teacher",
        prompt: "대화하기",
        dialogue: "안녕! 1학년 3반 담임이자 가정을 가르치는 오예슉 선생님이란다. 👩‍🏫\n\n이곳은 우리 반 교실 겸 하늘에서 떨어지는 영어 단어를 타이핑으로 막아내는 [산성비 영어 타자 방어전] 훈련장이란다!\n\n단어를 빠르고 정확하게 타이핑하면 타자 속도도 빨라지고 1학년 영어 교과서 핵심 어휘도 쏙쏙 외워진단다!\n\n초급, 중급, 고급 난이도가 준비되어 있으니 자유롭게 자리에 앉아 산성비 게임을 시작해보렴!\n\n✨ [오예슉 선생님의 특별 보너스]\n산성비 게임에서 고득점을 돌파하면 귀한 선물을 준단다! 오늘도 밥 든든하게 챙겨 먹고 힘내렴! 🍱💖"
      }
    ]
  },

  // 1학년 4반: 후니후니 선생님의 도덕 & 락스피릿 교실 (가로 의자 4개)
  classroom_704: {
    name: "1학년 4반",
    exitDoor: { x: 15, y: 17 },
    blackboard: {
      x: 15,
      y: 2,
      name: "도덕 명언 칠판",
      prompt: "도덕 명언 확인"
    },
    drumKit: {
      x: 19,
      y: 5,
      name: "🥁 숭실 락앤롤 드럼 세트",
      prompt: "드럼 연주하기"
    },
    desks: [
      { x: 9, y: 10, seatIndex: 1 },
      { x: 13, y: 10, seatIndex: 2 },
      { x: 17, y: 10, seatIndex: 3 },
      { x: 21, y: 10, seatIndex: 4 }
    ],
    npcs: [
      {
        id: "npc_teacher_moral_drum",
        name: "후니후니 선생님",
        x: 12,
        y: 5,
        avatar: "teacher",
        dialogue: "안녕! 1학년 4반 담임이자 드럼 치는 후니후니 선생님이란다! 🥁👨‍🏫\n\n'인생은 리듬이고, 도덕은 세상과 맞추는 하모니다!'\n\n교실 의자에 앉아 20문제를 모두 맞히면 특별한 호칭과 핵심 재료 보상을 선물로 준단다! ✨"
      }
    ]
  },

  // 1학년 5반: 연금술 연구실 (담임: 졍경슉 선생님)
  classroom_705: {
    name: "1학년 5반",
    exitDoor: { x: 15, y: 17 },
    blackboard: {
      type: "alchemy_board",
      x: 15,
      y: 2,
      name: "⚗️ 연금술 비전 레시피 칠판",
      prompt: "칠판 확인"
    },
    desks: [],
    interactive: [
      { id: "alch_cauldron", type: "alchemy_cauldron", x: 15, y: 7, name: "⚗️ 끓어오르는 연금술 가마솥", prompt: "골드로 재료 연성하기" },
      { id: "alch_shelf", type: "alchemy_shelf", x: 7, y: 4, name: "🧪 신비한 비전 시약 선반", prompt: "시약 관찰하기" },
      { id: "alch_tome", type: "alchemy_tome", x: 23, y: 4, name: "📚 졍경슉 선생님의 연금술 비전서", prompt: "비전서 읽기" },
      { id: "alch_workbench_left", type: "alchemy_workbench", x: 6, y: 11, name: "🔬 정밀 과학 증류 실험대", prompt: "실험대 살펴보기" },
      { id: "alch_workbench_right", type: "alchemy_workbench", x: 24, y: 11, name: "✨ 마법 룬 촉매 반응대", prompt: "반응대 살펴보기" }
    ],
    npcs: [
      {
        id: "npc_teacher_kyungsook",
        name: "졍경슉 선생님",
        x: 19,
        y: 7,
        avatar: "teacher",
        prompt: "연금술 재료 연성하기",
        dialogue: "어머, 안녕! 1학년 5반 담임이자 신비한 연금술을 연구하는 졍경슉 선생님이란다! ⚗️✨\n\n모험 중에 목재, 허브, 개나리 꽃잎이 부족하면 언제든 선생님의 연금술 솥에서 골드로 연성해 가렴!"
      }
    ]
  },

  // 1학년 6반: Lv.15 개방 숭실 골드 코스튬 상점
  classroom_706: {
    name: "1학년 6반 · 코스튬 상점",
    exitDoor: { x: 15, y: 17 },
    blackboard: null,
    teacherDesk: null,
    desks: [],
    interactive: [
      { id: "boutique_mirror_706", type: "costume_boutique", defaultCategory: "head", x: 15, y: 5, name: "🪞 전신 거울 (코스튬 상점)", prompt: "코스튬 입어보기 & 구매하기 ✨" },
      { id: "boutique_case_head", type: "costume_boutique", defaultCategory: "head", x: 7, y: 10, name: "👒 모자·안경 쇼케이스", prompt: "모자·안경 구경하기" },
      { id: "boutique_case_outfit", type: "costume_boutique", defaultCategory: "outfit", x: 23, y: 10, name: "🧥 스페셜 의상 쇼케이스", prompt: "스페셜 의상 구경하기" }
    ],
    npcs: [
      {
        id: "npc_stylist_706",
        name: "스타일리스트",
        x: 10,
        y: 5,
        avatar: "stylist",
        dialogue: "어서 와! Lv.15 이상 모험가만 입장할 수 있는 [✨ 1학년 6반 · 코스튬 상점]이야!"
      }
    ]
  },

  classroom: {
    name: "교실 내부",
    exitDoor: { x: 15, y: 17 },
    blackboard: { x: 15, y: 2, name: "교실 칠판", prompt: "문제 풀기" },
    teacherDesk: {
      x: 15,
      y: 4,
      name: "교탁(골드)",
      prompt: "골드 문제 풀기"
    },
    desks: [
      { x: 11, y: 8 }, { x: 15, y: 8 }, { x: 19, y: 8 },
      { x: 11, y: 11 }, { x: 15, y: 11 }, { x: 19, y: 11 }
    ]
  },

  // 숭실 야외 종합 체육공간 (축구장, 농구장, 신규 인조잔디 풋살장, 관람석 스탠드)
    // 🏛️ 숭실 7층 종합 체육관 & 지상 주차장 광장 + 언덕 위 숭실고 앞길 확장 (76 x 50 타일)
  playground_gym: {
    name: "숭실 체육관 & 주차장",
    width: 76,
    height: 50,
    yOffset: 14,
    exitGate: {
      id: "gym_exit_gate",
      type: "gym_exit_gate",
      x: 53,
      y: 44,
      name: "[운동장 ➡️]",
      prompt: "운동장으로 나가기"
    },
    gymEntrance: {
      id: "gym_entrance",
      type: "gym_entrance",
      x: 46.5,
      y: 24,
      name: "🏛️ 숭실 체육관 메인 로비",
      prompt: "🏛️ 체육관 입장"
    },
    teacherCar: {
      id: "gym_teacher_car",
      type: "gym_teacher_car",
      x: 13,
      y: 30,
      name: "🚗 교직원 럭셔리 세단",
      prompt: ""
    },
    schoolBus: {
      id: "gym_school_bus",
      type: "gym_school_bus",
      x: 53.2,
      y: 30,
      name: "🚌 숭실 축구부 버스",
      prompt: ""
    },
    evCharger: {
      id: "gym_ev_charger",
      type: "gym_ev_charger",
      x: 38,
      y: 30,
      name: "⚡ 전기차 급속 충전소",
      prompt: ""
    },
    peTeacher: {
      id: "gym_pe_teacher",
      type: "gym_pe_teacher",
      x: 44,
      y: 29,
      name: "👨‍🏫 숭실고 체육선생님",
      prompt: "체력 단련 도전하기"
    },
    guardTeacher: {
      id: "gym_guard_teacher",
      type: "gym_guard_teacher",
      x: 10,
      y: 47,
      name: "👮 배움터 지킴이 선생님",
      role: "숭실 정문 지킴이",
      avatar: "teacher",
      prompt: "언덕길 오르기"
    },
    leaderboardBoard: {
      id: "board_leaderboard_uphill",
      type: "leaderboard",
      tab: "uphill",
      x: 13.5,
      y: 47,
      name: "🌈 등교 랭킹보드",
      prompt: "등교 러시 랭킹 확인"
    },
    lostGymBall: {
      id: "quest_lost_gym_ball",
      type: "quest_lost_gym_ball",
      x: 54.8,
      y: 30,
      name: "🏀 분실된 수업용 농구공",
      prompt: "분실된 수업용 농구공 회수하기"
    },
    devNote4: {
      id: "note_developer_uphill",
      type: "dev_note_4",
      x: 12,
      y: 9.5,
      name: "📜 떨어진 개발자노트 (제6편)",
      prompt: "개발자노트 6편 읽기"
    },
    hilltopLocks: [
      {
        id: "hilltop_memorial_path",
        x: 2.0,
        y: 7.9,
        icon: "🏛️",
        name: "100주년 기념관 언덕길",
        prompt: "100주년 기념관으로 이동",
        dialogTitle: "🏛️ 100주년 기념관 언덕길",
        dialogBody: "Lv.15 이상 및 케르베로스 · 기말고사 파멸신 레이드를 모두 토벌해야 100주년 기념관 언덕길에 오를 수 있습니다!"
      },
      {
        id: "hilltop_memorial_3f_path",
        x: 2.38,
        y: 10.87,
        icon: "🔒",
        name: "행정동 3층 가는 길",
        prompt: "행정동 3층 가는 길 확인",
        dialogTitle: "🔒 행정동 3층 가는 길",
        dialogBody: "서쪽 도로 모퉁이에서 남서쪽(-45도)으로 이어지는 행정동 3층 연결로입니다.\n현재 화강암 볼라드로 이동이 제한되어 있습니다."
      },
      {
        id: "hilltop_hiking_trail",
        x: 7.7,
        y: 6.1,
        icon: "🥾",
        name: "등산로",
        prompt: "등산로 입구 확인",
        dialogTitle: "🥾 숭실 뒷산 등산로",
        dialogBody: "화강암 옹벽 사이로 자연석 디딤돌이 이어지는 뒷산 오솔길 입구입니다.\n현재 화강암 돌기둥으로 출입이 통제되어 있습니다."
      },
      {
        id: "hilltop_highschool_lock",
        x: 31.8,
        y: 6.8,
        icon: "🏫",
        name: "숭실고 본관",
        prompt: "숭실고 출입구 확인",
        dialogTitle: "🔒 숭실고등학교 본관",
        dialogBody: "언덕 위 숭실고 앞길을 따라 넓게 자리한 숭실고등학교 본관입니다.\n현재 수업 및 자율학습 중이라 출입이 잠겨 있습니다."
      },
      {
        id: "hilltop_middle_4f_lock",
        x: 71.8,
        y: 4.0,
        icon: "🔒",
        name: "숭실중 4층 연결통로",
        prompt: "숭실중 4층 연결통로 확인",
        dialogTitle: "🔒 숭실중 4층 연결통로",
        dialogBody: "동쪽 전망 도로 끝 위층에 자리한 숭실중학교 4층 연결 통로입니다.\n현재 출입이 제한되어 있습니다."
      },
      {
        id: "hilltop_overlook_telescope",
        x: 60.9,
        y: 10.0,
        icon: "🔭",
        name: "캠퍼스 망원경",
        prompt: "캠퍼스 망원경으로 조망하기",
        dialogTitle: "🔭 캠퍼스 망원경",
        dialogBody: "맑은 렌즈 너머로 숭실 종합체육관과 푸른 천연잔디 축구장이 한눈에 펼쳐집니다!\n\n“Every hill you climb gives you a wider view.”\n(오르는 언덕마다 더 넓은 시야가 열립니다.)"
      },
      {
        id: "hilltop_led_board",
        x: 70.1,
        y: 6.1,
        icon: "📺",
        name: "캠퍼스 LED 안내판",
        prompt: "오늘의 영어 안내판 보기",
        dialogTitle: "📺 숭실 캠퍼스 LED 안내판",
        dialogBody: "✨ [오늘의 캠퍼스 영어 한 문장]\n\n“Small actions make a big difference.”\n(작은 실천이 큰 차이를 만듭니다.)\n\n언덕 위 산책로에서 오늘도 활기찬 하루를 보내세요!"
      }
    ]
  },

  // 🏛️ 100주년 기념관 언덕길 · 구름다리(특별관 9층) · 보행광장/주차장 · 하늘쉼터 (Lv.15+ 개방)
  playground_memorial: {
    name: "🏛️ 100주년 기념관 언덕길",
    width: 60,
    height: 50,
    requiredLevel: 15,
    returnGate: {
      id: "memorial_return_gate",
      type: "memorial_return_gate",
      x: 27.2,
      y: 48.2,
      name: "⬇️ 내려가는 길",
      prompt: "내려가는 길 (숭실고 앞길)"
    },
    gazeboRest: {
      id: "memorial_gazebo_rest",
      type: "memorial_gazebo_rest",
      x: 33.45,
      y: 36.75,
      name: "🏯 하늘쉼터",
      prompt: "하늘쉼터에서 휴식하기 (HP 100% 회복)"
    },
    teleportNpc: {
      id: "memorial_gazebo_warp_npc",
      type: "memorial_gazebo_warp_npc",
      x: 37.6,
      y: 36.8,
      name: "🧭 쉼터 안내인",
      prompt: "7층 복도로 순간이동하기"
    },
    skyTelescope: {
      id: "memorial_sky_telescope",
      type: "memorial_sky_telescope",
      x: 57.2,
      y: 41.2,
      name: "🔭 하늘쉼터 전망 망원경",
      prompt: "동쪽 캠퍼스 전경 자동 감상하기"
    },
    devNote8: {
      id: "note_developer_memorial",
      type: "dev_note_8",
      x: 41.5,
      y: 39.5,
      name: "📜 떨어진 개발자노트 (제8편)",
      prompt: "개발자노트 8편 읽기"
    },
    weaponForge: {
      id: "memorial_weapon_forge",
      type: "weapon_forge",
      x: 33.5,
      y: 31.0,
      name: "🔥 장비 강화대",
      prompt: "장비 강화하기"
    },
    craftPotion: {
      id: "craft_potion_memorial",
      type: "craft",
      category: "potion",
      x: 29.5,
      y: 31.5,
      name: "🧪 소비품 제작대",
      prompt: "소비품 제작하기"
    },
    craftAccessory: {
      id: "craft_accessory_memorial",
      type: "craft",
      category: "accessory",
      x: 37.5,
      y: 31.5,
      name: "💍 장신구 세공대",
      prompt: "장신구 세공하기"
    },
    midBoss: {
      id: "boss_centennial_colossus",
      type: "memorial_mid_boss",
      x: 49.4,
      y: 32.8,
      name: "🗿 백년의 대리석 수호거상",
      prompt: "백년의 대리석 수호거상에게 도전하기"
    },
    hallEntrance: {
      id: "memorial_hall_entrance",
      type: "memorial_hall_entrance",
      x: 40.35,
      y: 9.8,
      name: "🏛️ 숭실 100주년 기념관 정문",
      prompt: "100주년 기념관 정문 살펴보기"
    },
    skybridge9f: {
      id: "memorial_skybridge_9f",
      type: "memorial_skybridge_9f",
      x: 18.5,
      y: 7.4,
      name: "🌉 구름다리 · 행정동 9층",
      prompt: "구름다리 건너 행정동 9층 입장"
    },
    memorialMonsters: [
      {
        id: "mem_mob_hill_1",
        name: "급경사 언덕 정령",
        court: "memorial",
        type: "regular",
        level: 15,
        avatar: "mem_hill_spirit",
        icon: "⛰️",
        roadIdx: 12,
        x: 22.5,
        y: 38.0,
        spawnX: 22.5,
        spawnY: 38.0,
        roam: true,
        hp: 440,
        maxHp: 440,
        atk: 72,
        def: 32,
        counterDmg: 102,
        goldReward: 50,
        expReward: 160,
        respawnSec: 8
      },
      {
        id: "mem_mob_hill_2",
        name: "급경사 언덕 정령",
        court: "memorial",
        type: "regular",
        level: 15,
        avatar: "mem_hill_spirit",
        icon: "⛰️",
        roadIdx: 24,
        x: 17.0,
        y: 26.0,
        spawnX: 17.0,
        spawnY: 26.0,
        roam: true,
        hp: 440,
        maxHp: 440,
        atk: 72,
        def: 32,
        counterDmg: 102,
        goldReward: 50,
        expReward: 160,
        respawnSec: 8
      },
      {
        id: "mem_mob_knight_1",
        name: "대리석 회랑 기사",
        court: "memorial",
        type: "advanced",
        level: 16,
        avatar: "mem_marble_knight",
        icon: "⚔️",
        roadIdx: 42,
        x: 14.5,
        y: 12.5,
        spawnX: 14.5,
        spawnY: 12.5,
        roam: true,
        hp: 540,
        maxHp: 540,
        atk: 82,
        def: 38,
        counterDmg: 116,
        goldReward: 50,
        expReward: 210,
        respawnSec: 10
      },
      {
        id: "mem_mob_knight_2",
        name: "대리석 회랑 기사",
        court: "memorial",
        type: "advanced",
        level: 16,
        avatar: "mem_marble_knight",
        icon: "⚔️",
        roadIdx: 60,
        x: 21.0,
        y: 17.5,
        spawnX: 21.0,
        spawnY: 17.5,
        roam: true,
        hp: 540,
        maxHp: 540,
        atk: 82,
        def: 38,
        counterDmg: 116,
        goldReward: 50,
        expReward: 210,
        respawnSec: 10
      },
      {
        id: "mem_mob_lion_elite",
        name: "백년 기념관 대리석 사자상",
        court: "memorial",
        type: "elite",
        level: 18,
        avatar: "mem_marble_lion",
        icon: "🦁",
        roadIdx: 79,
        x: 25.4,
        y: 26.8,
        spawnX: 25.4,
        spawnY: 26.8,
        roam: true,
        hp: 680,
        maxHp: 680,
        atk: 94,
        def: 44,
        counterDmg: 132,
        goldReward: 50,
        expReward: 280,
        respawnSec: 15
      }
    ]
  },
  playground: {
    name: "숭실 운동장",
    width: 90,
    height: 54,
    boss: {
      id: "boss_bronze_dragon",
      type: "boss_raid",
      x: 18,
      y: 35,
      name: "🐲 청동 드래곤",
      title: "숭실 운동장 천연잔디 축구장 수호룡",
      prompt: "청동 드래곤 레이드",
      level: 15,
      maxHp: 3300,
      atk: 45,
      def: 15
    },
    elevator: { x: 80, y: 3 },
    cafeteria: { x: 86, y: 3, name: "학생 급식실", prompt: "급식실 입장" },
    historyHall: {
      id: "entrance_history_hall",
      type: "history_hall",
      x: 88.2,
      y: 52,
      name: "🏛️ 숭실역사관",
      prompt: "🏛️ 숭실역사관"
    },
    gymGate: {
      id: "gym_gate",
      type: "gym_gate",
      x: 2,
      y: 48,
      name: "🚗 체육관 & 주차장 진입 게이트",
      prompt: "체육관 & 주차장 진입"
    },
    store: {
      id: "store_canteen",
      type: "store",
      x: 72,
      y: 4,
      name: "매점",
      prompt: "매점 이용하기 (구매 · 매각)"
    },
    titleExchange: {
      id: "title_exchange",
      type: "title_exchange",
      x: 30,
      y: 15,
      name: "🏅 호칭 교환소",
      prompt: "호칭 교환소 이용하기"
    },
    brawlCoach: {
      id: "npc_brawl_ball_coach",
      type: "brawl_coach",
      x: 43,
      y: 19,
      name: "⚽ 브롤볼 코치",
      prompt: "3v3 브롤볼 참가 신청",
      dialogue: "안녕! 이곳은 숭실 3v3 브롤볼 전용 하프코트란다! ⚽🔥\n\n공을 몰고 상대 골대에 슛을 꽂아 넣거나, B키로 시원한 슬라이딩 태클을 날려 공을 빼앗아보렴!\n\n6명이 모이면 3명씩 블루/레드팀으로 랜덤 배정되어 2골 선승제 경기가 시작된단다!"
    },
    lostBox: {
      id: "lost_found_box",
      type: "lost_box",
      x: 4,
      y: 6
    },
    sketchbook: {
      id: "quest_kimmijin_sketchbook",
      type: "quest_kimmijin_book",
      x: 16,
      y: 7,
      name: "🎨 김진믜의 풍경화 스케치북",
      prompt: "스케치북 회수하기"
    },
    libraryBook: {
      id: "quest_library_book_playground",
      type: "quest_library_book_pg",
      x: 38,
      y: 7,
      name: "📘 [대출도서] 운동장 스탠드에 떨어진 소설책",
      prompt: "소설책 회수하기"
    },
    mysteryMenuClue2: {
      id: "mystery_menu_clue2",
      type: "mystery_menu_clue2",
      x: 74,
      y: 6,
      name: "🎧 [단서 2] 매점 앞 목격자의 음성 메모",
      prompt: "목격자 음성 단서 듣기"
    },
    mysteryLetterClue3: {
      id: "mystery_letter_clue3",
      type: "mystery_letter_clue3",
      x: 29,
      y: 8,
      name: "✉️ [단서 3] 스탠드 타임캡슐 앞 편지 조각",
      prompt: "편지 마지막 조각 조사하기"
    },
    timeCapsule: {
      id: "time_capsule_bleachers",
      type: "time_capsule",
      x: 27,
      y: 7,
      name: "🕰️ [2004년] 선배들의 비밀 타임캡슐",
      prompt: "타임캡슐 조사"
    },
    capsuleClue1: {
      id: "capsule_clue_1",
      type: "capsule_clue",
      clueIndex: 1,
      x: 8,
      y: 14,
      name: "📜 [단서 1] 찢어진 스탠드 쪽지",
      prompt: "단서 쪽지 읽기"
    },
    capsuleClue2: {
      id: "capsule_clue_2",
      type: "capsule_clue",
      clueIndex: 2,
      x: 6,
      y: 52,
      name: "📜 [단서 2] 빛바랜 응원 일기",
      prompt: "단서 쪽지 읽기"
    },
    capsuleClue3: {
      id: "capsule_clue_3",
      type: "capsule_clue",
      clueIndex: 3,
      x: 84,
      y: 7,
      name: "📜 [단서 3] 낡은 졸업 사진 쪽지",
      prompt: "단서 쪽지 읽기"
    },
    capsuleClue4: {
      id: "capsule_clue_4",
      type: "capsule_clue",
      clueIndex: 4,
      x: 62,
      y: 52,
      name: "📜 [단서 4] 약속의 맹세 쪽지",
      prompt: "단서 쪽지 읽기"
    },
    basketballMonsters: [
      {
        id: "bb_mob_1",
        name: "덩크 고블린",
        type: "regular",
        avatar: "dunk_goblin",
        icon: "🏀",
        x: 67,
        y: 11,
        roam: true,
        hp: 60,
        maxHp: 60,
        atk: 11,
        def: 2,
        counterDmg: 25, // 오답 시 피해량 (~15%)
        goldReward: 12,
        expReward: 35,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 15
      },
      {
        id: "bb_mob_2",
        name: "덩크 고블린",
        type: "regular",
        avatar: "dunk_goblin",
        icon: "🏀",
        x: 81,
        y: 12,
        roam: true,
        hp: 60,
        maxHp: 60,
        atk: 11,
        def: 2,
        counterDmg: 25,
        goldReward: 12,
        expReward: 35,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 15
      },
      {
        id: "bb_mob_3",
        name: "덩크 고블린",
        type: "regular",
        avatar: "dunk_goblin",
        icon: "🏀",
        x: 68,
        y: 22,
        roam: true,
        hp: 60,
        maxHp: 60,
        atk: 11,
        def: 2,
        counterDmg: 25,
        goldReward: 12,
        expReward: 35,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 15
      },
      {
        id: "bb_mob_4",
        name: "덩크 고블린",
        type: "regular",
        avatar: "dunk_goblin",
        icon: "🏀",
        x: 82,
        y: 21,
        roam: true,
        hp: 60,
        maxHp: 60,
        atk: 11,
        def: 2,
        counterDmg: 25,
        goldReward: 12,
        expReward: 35,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 15
      },
      {
        id: "bb_mob_5",
        name: "불꽃 드리블러",
        type: "mid",
        avatar: "flame_dribbler",
        icon: "🔥",
        x: 73,
        y: 10,
        roam: true,
        hp: 90,
        maxHp: 90,
        atk: 14,
        def: 3,
        counterDmg: 32, // 오답 시 피해량 (풀피 135의 정확히 20%!)
        goldReward: 18,
        expReward: 40,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 20
      },
      {
        id: "bb_mob_6",
        name: "불꽃 드리블러",
        type: "mid",
        avatar: "flame_dribbler",
        icon: "🔥",
        x: 76,
        y: 23,
        roam: true,
        hp: 90,
        maxHp: 90,
        atk: 14,
        def: 3,
        counterDmg: 32,
        goldReward: 18,
        expReward: 40,
        leatherMin: 1,
        leatherMax: 2,
        respawnSec: 20
      },
      {
        id: "bb_mob_7",
        name: "림 가디언",
        type: "elite",
        avatar: "rim_guardian",
        icon: "👑",
        x: 63,
        y: 16,
        fixed: true, // 사진 속 왼쪽 농구대 옆 고정 수호신!
        hp: 160,
        maxHp: 160,
        atk: 18,
        def: 5,
        counterDmg: 42, // 오답 시 피해량 (~26%)
        goldReward: 35,
        expReward: 50,
        leatherMin: 3,
        leatherMax: 5,
        armorDropRate: 8, // 8% 가죽갑옷 완제품 드랍
        respawnSec: 45
      }
    ],
    futsalMonsters: [
      {
        id: "ft_mob_1",
        name: "태클 고블린",
        court: "futsal",
        type: "regular",
        avatar: "tackle_goblin",
        icon: "⚽",
        x: 67,
        y: 35,
        roam: true,
        hp: 95,
        maxHp: 95,
        atk: 16,
        def: 4,
        counterDmg: 34,
        goldReward: 16,
        expReward: 42,
        leatherMin: 1,
        leatherMax: 3,
        respawnSec: 15
      },
      {
        id: "ft_mob_2",
        name: "태클 고블린",
        court: "futsal",
        type: "regular",
        avatar: "tackle_goblin",
        icon: "⚽",
        x: 81,
        y: 36,
        roam: true,
        hp: 95,
        maxHp: 95,
        atk: 16,
        def: 4,
        counterDmg: 34,
        goldReward: 16,
        expReward: 42,
        leatherMin: 1,
        leatherMax: 3,
        respawnSec: 15
      },
      {
        id: "ft_mob_3",
        name: "태클 고블린",
        court: "futsal",
        type: "regular",
        avatar: "tackle_goblin",
        icon: "⚽",
        x: 68,
        y: 45,
        roam: true,
        hp: 95,
        maxHp: 95,
        atk: 16,
        def: 4,
        counterDmg: 34,
        goldReward: 16,
        expReward: 42,
        leatherMin: 1,
        leatherMax: 3,
        respawnSec: 15
      },
      {
        id: "ft_mob_4",
        name: "태클 고블린",
        court: "futsal",
        type: "regular",
        avatar: "tackle_goblin",
        icon: "⚽",
        x: 82,
        y: 44,
        roam: true,
        hp: 95,
        maxHp: 95,
        atk: 16,
        def: 4,
        counterDmg: 34,
        goldReward: 16,
        expReward: 42,
        leatherMin: 1,
        leatherMax: 3,
        respawnSec: 15
      },
      {
        id: "ft_mob_5",
        name: "불꽃 스트라이커",
        court: "futsal",
        type: "mid",
        avatar: "flame_striker",
        icon: "🔥",
        x: 73,
        y: 34,
        roam: true,
        hp: 120,
        maxHp: 120,
        atk: 22,
        def: 6,
        counterDmg: 44,
        goldReward: 24,
        expReward: 50,
        leatherMin: 2,
        leatherMax: 4,
        respawnSec: 20
      },
      {
        id: "ft_mob_6",
        name: "불꽃 스트라이커",
        court: "futsal",
        type: "mid",
        avatar: "flame_striker",
        icon: "🔥",
        x: 77,
        y: 46,
        roam: true,
        hp: 120,
        maxHp: 120,
        atk: 22,
        def: 6,
        counterDmg: 44,
        goldReward: 24,
        expReward: 50,
        leatherMin: 2,
        leatherMax: 4,
        respawnSec: 20
      },
      {
        id: "ft_mob_7",
        name: "거미손 골키퍼",
        court: "futsal",
        type: "elite",
        avatar: "spider_keeper",
        icon: "🧤",
        x: 63,
        y: 40,
        fixed: true,
        hp: 190,
        maxHp: 190,
        atk: 28,
        def: 8,
        counterDmg: 56,
        goldReward: 50,
        expReward: 80,
        leatherMin: 4,
        leatherMax: 6,
        armorDropRate: 8,
        respawnSec: 45
      }
    ]
  },

  // 🏰 행정동 9층: 안전 정비 공간 (몬스터 없음 · 심연 감청 + 촛불 야간)
  room_admin_9f: {
    name: "🏰 행정동 9층",
    width: 42,
    height: 20,
    interactive: [
      { id: "admin9f_stairs_8f", type: "tower_stairs_8f", x: 3.4, y: 10.5, name: "🌑 8층 내려가는 계단", prompt: "어둠의 통로로 행정동 8층 하강하기" },
      { id: "admin9f_checkpoint", type: "tower_checkpoint", floor: 9, x: 21.0, y: 7.4, name: "✨ 9층 체크포인트 비석", prompt: "체크포인트 비석 확인 (해금 · 30G 이동)" },
      { id: "admin9f_enhance", type: "weapon_forge", x: 9.6, y: 7.8, name: "🔥 장비 강화대", prompt: "장비 강화하기" },
      { id: "admin9f_craft_potion", type: "craft", category: "potion", x: 13.4, y: 7.4, name: "🧪 소비품 제작대", prompt: "소비품(포션·주문서) 제작하기" },
      { id: "admin9f_craft_accessory", type: "craft", category: "accessory", x: 17.0, y: 7.4, name: "💍 장신구 세공대", prompt: "장신구 세공하기" },
      { id: "admin9f_shop", type: "store", x: 28.1, y: 7.6, name: "🏪 매점", prompt: "매점 이용하기 (구매 · 매각)" },
      { id: "admin9f_ranking", type: "leaderboard", x: 34.0, y: 7.3, name: "🏆 랭킹보드", prompt: "랭킹보드 확인" },
      { id: "admin9f_fountain", type: "tower_fountain_9f", x: 13.6, y: 14.6, name: "⛲ 치유의 샘", prompt: "치유의 샘에서 체력 회복" },
      { id: "admin9f_npc_kelly", type: "tower_npc_kelly", x: 28.1, y: 14.3, name: "👩‍🏫 Kelly 선생님", prompt: "Kelly 선생님과 대화하기" },
      { id: "admin9f_bridge_exit", type: "tower_bridge_exit", x: 39.2, y: 10.5, name: "🌉 구름다리", prompt: "구름다리 건너기" }
    ]
  },

  // 🌑 행정동 8층: 제1전투구역 (짙은 흑암 · Lv.20~22 · 보스 결계 & 7층 봉인 해제 기믹)
  room_admin_8f: {
    name: "🌑 행정동 8층 (제1전투구역)",
    width: 44,
    height: 22,
    interactive: [
      { id: "admin8f_stairs_9f", type: "tower_stairs_9f", x: 40.5, y: 11.0, name: "⬆️ 9층 올라가는 계단", prompt: "행정동 9층 안전 거점으로 올라가기" },
      { id: "admin8f_checkpoint", type: "tower_checkpoint", floor: 8, x: 33.4, y: 7.4, name: "✨ 8층 체크포인트 비석", prompt: "8층 체크포인트 비석 점화 / 30G 이동" },
      { id: "admin8f_rune_candle_north", type: "tower_8f_candle", candleIdx: 0, x: 24.4, y: 6.2, name: "🕯️ 북쪽 룬 촛대", prompt: "고대 룬 촛대 점화하기 (보스 결계 해제)" },
      { id: "admin8f_rune_candle_south", type: "tower_8f_candle", candleIdx: 1, x: 24.4, y: 17.6, name: "🕯️ 남쪽 룬 촛대", prompt: "고대 룬 촛대 점화하기 (보스 결계 해제)" },
      { id: "admin8f_stairs_7f", type: "tower_stairs_7f", x: 3.6, y: 11.0, name: "🔒 7층 내려가는 계단", prompt: "7층 하강 통로 확인" }
    ],
    monsters: [
      {
        id: "tower8_mob_wisp_1", name: "저주받은 촛불 위습", court: "admin_8f", type: "regular", kind: "wisp", level: 20, icon: "🕯️",
        x: 28.4, y: 13.4, baseX: 28.4, baseY: 13.4, rx: 1.4, ry: 1.3, spd: 0.9, ph: 0.0,
        hp: 580, maxHp: 580, atk: 88, def: 38, counterDmg: 118, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower8_mob_wisp_2", name: "저주받은 촛불 위습", court: "admin_8f", type: "regular", kind: "wisp", level: 20, icon: "🕯️",
        x: 26.2, y: 8.2, baseX: 26.2, baseY: 8.2, rx: 1.5, ry: 0.8, spd: 1.05, ph: 2.1,
        hp: 580, maxHp: 580, atk: 88, def: 38, counterDmg: 118, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower8_mob_tome_1", name: "폭주한 고대 문법서", court: "admin_8f", type: "regular", kind: "tome", level: 20, icon: "📚",
        x: 21.8, y: 8.6, baseX: 21.8, baseY: 8.6, rx: 2.0, ry: 0.9, spd: 1.15, ph: 0.8,
        hp: 620, maxHp: 620, atk: 92, def: 40, counterDmg: 124, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower8_mob_tome_2", name: "폭주한 고대 문법서", court: "admin_8f", type: "regular", kind: "tome", level: 20, icon: "📚",
        x: 21.0, y: 15.8, baseX: 21.0, baseY: 15.8, rx: 2.4, ry: 1.0, spd: 0.95, ph: 3.4,
        hp: 620, maxHp: 620, atk: 92, def: 40, counterDmg: 124, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower8_mob_sentinel_1", name: "상아 갑옷 파수꾼", court: "admin_8f", type: "elite", kind: "sentinel", level: 21, icon: "🛡️",
        x: 15.2, y: 8.6, baseX: 15.2, baseY: 8.6, rx: 0.8, ry: 1.2, spd: 0.65, ph: 0.6,
        hp: 760, maxHp: 760, atk: 102, def: 48, counterDmg: 138, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower8_mob_sentinel_2", name: "상아 갑옷 파수꾼", court: "admin_8f", type: "elite", kind: "sentinel", level: 21, icon: "🛡️",
        x: 15.2, y: 14.8, baseX: 15.2, baseY: 14.8, rx: 0.8, ry: 1.2, spd: 0.65, ph: 3.7,
        hp: 760, maxHp: 760, atk: 102, def: 48, counterDmg: 138, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower8_mob_boss", name: "심연의 감시자 석상", court: "admin_8f", type: "boss", isTowerBoss: true, towerFloor: 8, kind: "boss", level: 22, icon: "👁️",
        x: 8.4, y: 11.0, baseX: 8.4, baseY: 11.0, rx: 0.0, ry: 0.35, spd: 0.85, ph: 0.0,
        hp: 1050, maxHp: 1050, atk: 118, def: 56, counterDmg: 158, goldReward: 0, expReward: 0, respawnSec: 30
      }
    ]
  },

  // 🔥 행정동 7층: 타오르는 룬 용광로 (파편 3개 수집 + 중앙 모루 단조 + 용암 분출 + 과열 맞딜)
  room_admin_7f: {
    name: "🔥 행정동 7층 (룬 용광로)",
    width: 44,
    height: 22,
    interactive: [
      { id: "admin7f_stairs_8f", type: "tower_stairs_8f_up", x: 40.5, y: 10.5, name: "⬆️ 8층 올라가는 계단", prompt: "행정동 8층으로 올라가기" },
      { id: "admin7f_checkpoint", type: "tower_checkpoint", floor: 7, x: 33.4, y: 7.4, name: "✨ 7층 체크포인트 비석", prompt: "7층 체크포인트 비석 점화 / 30G 이동" },
      { id: "admin7f_anvil", type: "tower_7f_anvil", x: 22.0, y: 10.5, name: "⚒️ 용광로 모루", prompt: "달궈진 룬 파편 3개로 화염 열쇠 단조" },
      { id: "admin7f_gate", type: "tower_7f_gate", x: 12.6, y: 10.5, name: "🔒 용광로 철창 문", prompt: "철창 문 확인" },
      { id: "admin7f_stairs_6f", type: "tower_stairs_6f", x: 3.4, y: 10.5, name: "🔒 6층 내려가는 계단", prompt: "6층 하강 통로 확인" }
    ],
    monsters: [
      {
        id: "tower7_mob_imp_1", name: "용광로 불꽃 임프", court: "admin_7f", type: "regular", kind: "imp", level: 22, icon: "🔥",
        x: 27.2, y: 6.8, baseX: 27.2, baseY: 6.8, rx: 0.9, ry: 1.0, spd: 1.0, ph: 0.0,
        hp: 660, maxHp: 660, atk: 98, def: 42, counterDmg: 132, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower7_mob_imp_2", name: "용광로 불꽃 임프", court: "admin_7f", type: "regular", kind: "imp", level: 22, icon: "🔥",
        x: 27.2, y: 15.2, baseX: 27.2, baseY: 15.2, rx: 0.9, ry: 1.0, spd: 1.05, ph: 2.1,
        hp: 660, maxHp: 660, atk: 98, def: 42, counterDmg: 132, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower7_mob_guard_1", name: "달궈진 철갑 파수꾼", court: "admin_7f", type: "regular", kind: "anvil_guard", level: 22, icon: "🛡️",
        x: 19.2, y: 6.8, baseX: 19.2, baseY: 6.8, rx: 1.3, ry: 0.5, spd: 0.9, ph: 0.8,
        hp: 710, maxHp: 710, atk: 104, def: 46, counterDmg: 140, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower7_mob_guard_2", name: "달궈진 철갑 파수꾼", court: "admin_7f", type: "regular", kind: "anvil_guard", level: 22, icon: "🛡️",
        x: 19.2, y: 15.2, baseX: 19.2, baseY: 15.2, rx: 1.3, ry: 0.5, spd: 0.95, ph: 3.1,
        hp: 710, maxHp: 710, atk: 104, def: 46, counterDmg: 140, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower7_mob_golem_1", name: "마그마 룬 골렘", court: "admin_7f", type: "elite", kind: "magma_golem", level: 23, icon: "🌋",
        x: 15.0, y: 7.4, baseX: 15.0, baseY: 7.4, rx: 0.5, ry: 0.9, spd: 0.65, ph: 0.6,
        hp: 820, maxHp: 820, atk: 112, def: 52, counterDmg: 150, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower7_mob_golem_2", name: "마그마 룬 골렘", court: "admin_7f", type: "elite", kind: "magma_golem", level: 23, icon: "🌋",
        x: 15.0, y: 14.6, baseX: 15.0, baseY: 14.6, rx: 0.5, ry: 0.9, spd: 0.65, ph: 3.7,
        hp: 820, maxHp: 820, atk: 112, def: 52, counterDmg: 150, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower7_mob_boss", name: "심연의 대장장이 거상", court: "admin_7f", type: "boss", isTowerBoss: true, towerFloor: 7, kind: "boss_forge", level: 24, icon: "⚒️",
        x: 8.2, y: 10.5, baseX: 8.2, baseY: 10.5, rx: 0.0, ry: 0.35, spd: 0.85, ph: 0.0,
        hp: 1180, maxHp: 1180, atk: 128, def: 60, counterDmg: 170, goldReward: 0, expReward: 0, respawnSec: 30
      }
    ]
  },

  // ❄️ 행정동 6층: 봉인된 서리 회랑 (3문양 순서 발판 + 화톳불 해동 + 서리 보호막)
  room_admin_6f: {
    name: "❄️ 행정동 6층 (서리 회랑)",
    width: 44,
    height: 22,
    interactive: [
      { id: "admin6f_stairs_7f", type: "tower_stairs_7f_up", x: 40.5, y: 10.5, name: "⬆️ 7층 올라가는 계단", prompt: "행정동 7층으로 올라가기" },
      { id: "admin6f_checkpoint", type: "tower_checkpoint", floor: 6, x: 33.4, y: 7.4, name: "✨ 6층 체크포인트 비석", prompt: "6층 체크포인트 비석 점화 / 30G 이동" },
      { id: "admin6f_tablet", type: "tower_6f_tablet", x: 29.0, y: 10.5, name: "🪨 얼음 순서 석판", prompt: "얼음 발판 순서 확인하기" },
      { id: "admin6f_plate_1", type: "tower_6f_plate", plateIdx: 1, x: 23.0, y: 6.2, name: "🔷 1번 발판", prompt: "🔷 얼음 발판 공명하기" },
      { id: "admin6f_plate_2", type: "tower_6f_plate", plateIdx: 2, x: 18.2, y: 15.8, name: "❄️ 2번 발판", prompt: "❄️ 얼음 발판 공명하기" },
      { id: "admin6f_plate_3", type: "tower_6f_plate", plateIdx: 3, x: 14.5, y: 6.8, name: "💎 3번 발판", prompt: "💎 얼음 발판 공명하기" },
      { id: "admin6f_fire_1", type: "tower_6f_fire", x: 26.5, y: 14.5, name: "🔥 동쪽 화톳불", prompt: "화톳불로 냉기 해동하기" },
      { id: "admin6f_fire_2", type: "tower_6f_fire", x: 14.8, y: 13.8, name: "🔥 서쪽 화톳불", prompt: "화톳불로 냉기 해동하기" },
      { id: "admin6f_stairs_5f", type: "tower_stairs_5f", x: 3.4, y: 10.5, name: "🔒 5층 내려가는 계단", prompt: "5층 하강 통로 확인" }
    ],
    monsters: [
      {
        id: "tower6_mob_wisp_1", name: "서리 조각 정령", court: "admin_6f", type: "regular", kind: "frost_wisp", level: 24, icon: "❄️",
        x: 25.0, y: 8.6, baseX: 25.0, baseY: 8.6, rx: 0.7, ry: 0.9, spd: 1.0, ph: 0.0,
        hp: 740, maxHp: 740, atk: 108, def: 48, counterDmg: 144, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower6_mob_wisp_2", name: "서리 조각 정령", court: "admin_6f", type: "regular", kind: "frost_wisp", level: 24, icon: "❄️",
        x: 23.0, y: 15.8, baseX: 23.0, baseY: 15.8, rx: 0.9, ry: 0.7, spd: 1.05, ph: 2.0,
        hp: 740, maxHp: 740, atk: 108, def: 48, counterDmg: 144, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower6_mob_knight_1", name: "빙결 갑옷 기사", court: "admin_6f", type: "regular", kind: "ice_knight", level: 24, icon: "🧊",
        x: 19.8, y: 7.8, baseX: 19.8, baseY: 7.8, rx: 1.2, ry: 0.5, spd: 0.85, ph: 0.9,
        hp: 800, maxHp: 800, atk: 114, def: 52, counterDmg: 152, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower6_mob_knight_2", name: "빙결 갑옷 기사", court: "admin_6f", type: "regular", kind: "ice_knight", level: 24, icon: "🧊",
        x: 19.8, y: 12.6, baseX: 19.8, baseY: 12.6, rx: 1.2, ry: 0.5, spd: 0.9, ph: 3.3,
        hp: 800, maxHp: 800, atk: 114, def: 52, counterDmg: 152, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower6_mob_wraith_1", name: "설원 거울 망령", court: "admin_6f", type: "elite", kind: "mirror_wraith", level: 25, icon: "🪞",
        x: 14.2, y: 9.2, baseX: 14.2, baseY: 9.2, rx: 0.4, ry: 0.8, spd: 0.75, ph: 0.5,
        hp: 910, maxHp: 910, atk: 122, def: 56, counterDmg: 162, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower6_mob_wraith_2", name: "설원 거울 망령", court: "admin_6f", type: "elite", kind: "mirror_wraith", level: 25, icon: "🪞",
        x: 16.2, y: 16.0, baseX: 16.2, baseY: 16.0, rx: 0.6, ry: 0.6, spd: 0.75, ph: 2.9,
        hp: 910, maxHp: 910, atk: 122, def: 56, counterDmg: 162, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower6_mob_boss", name: "동토의 문지기", court: "admin_6f", type: "boss", isTowerBoss: true, towerFloor: 6, kind: "boss_frost", level: 26, icon: "👑",
        x: 8.2, y: 10.5, baseX: 8.2, baseY: 10.5, rx: 0.0, ry: 0.35, spd: 0.85, ph: 0.0,
        hp: 1320, maxHp: 1320, atk: 138, def: 64, counterDmg: 182, goldReward: 0, expReward: 0, respawnSec: 30
      }
    ]
  },

  // 🌿 행정동 5층: 뒤틀린 온실 회랑 (달빛 거울 회전 퍼즐 + 재생 봉인)
  room_admin_5f: {
    name: "🌿 행정동 5층 (뒤틀린 온실)",
    width: 44,
    height: 22,
    interactive: [
      { id: "admin5f_stairs_6f", type: "tower_stairs_6f_up", x: 40.5, y: 10.5, name: "⬆️ 6층 올라가는 계단", prompt: "행정동 6층으로 올라가기" },
      { id: "admin5f_checkpoint", type: "tower_checkpoint", floor: 5, x: 33.4, y: 7.4, name: "✨ 5층 체크포인트 비석", prompt: "5층 체크포인트 비석 점화 / 30G 이동" },
      { id: "admin5f_sun", type: "tower_5f_sun", x: 28.0, y: 4.5, name: "☀️ 천장 달빛 투사구", prompt: "달빛 줄기 방향 확인하기" },
      { id: "admin5f_mirror_1", type: "tower_5f_mirror", mirrorIdx: 0, x: 22.0, y: 4.5, name: "🪞 1번 수정 거울", prompt: "수정 거울 90° 회전하기" },
      { id: "admin5f_mirror_2", type: "tower_5f_mirror", mirrorIdx: 1, x: 22.0, y: 17.5, name: "🪞 2번 수정 거울", prompt: "수정 거울 90° 회전하기" },
      { id: "admin5f_mirror_3", type: "tower_5f_mirror", mirrorIdx: 2, x: 14.5, y: 17.5, name: "🪞 3번 수정 거울", prompt: "수정 거울 90° 회전하기" },
      { id: "admin5f_vine_gate", type: "tower_5f_vine_gate", x: 14.5, y: 10.5, name: "🌿 가시 덩굴 장벽", prompt: "가시 덩굴 장벽 확인" },
      { id: "admin5f_stairs_4f", type: "tower_stairs_4f", x: 3.4, y: 10.5, name: "🔒 4층 내려가는 계단", prompt: "4층 하강 통로 확인" }
    ],
    monsters: [
      {
        id: "tower5_mob_bat_1", name: "발광 포자 박쥐", court: "admin_5f", type: "regular", kind: "spore_bat", level: 26, icon: "🦇",
        x: 26.8, y: 8.0, baseX: 26.8, baseY: 8.0, rx: 0.7, ry: 0.9, spd: 1.15, ph: 0.0,
        hp: 820, maxHp: 820, atk: 118, def: 52, counterDmg: 156, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower5_mob_bat_2", name: "발광 포자 박쥐", court: "admin_5f", type: "regular", kind: "spore_bat", level: 26, icon: "🦇",
        x: 26.8, y: 14.2, baseX: 26.8, baseY: 14.2, rx: 0.7, ry: 0.9, spd: 1.1, ph: 2.3,
        hp: 820, maxHp: 820, atk: 118, def: 52, counterDmg: 156, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower5_mob_vine_1", name: "가시 덩굴 파수꾼", court: "admin_5f", type: "regular", kind: "vine_guard", level: 26, icon: "🌿",
        x: 18.6, y: 7.4, baseX: 18.6, baseY: 7.4, rx: 1.1, ry: 0.4, spd: 0.85, ph: 0.7,
        hp: 880, maxHp: 880, atk: 124, def: 56, counterDmg: 164, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower5_mob_vine_2", name: "가시 덩굴 파수꾼", court: "admin_5f", type: "regular", kind: "vine_guard", level: 26, icon: "🌿",
        x: 18.6, y: 13.6, baseX: 18.6, baseY: 13.6, rx: 1.1, ry: 0.4, spd: 0.9, ph: 3.4,
        hp: 880, maxHp: 880, atk: 124, def: 56, counterDmg: 164, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower5_mob_shroom_1", name: "독안개 버섯 정령", court: "admin_5f", type: "elite", kind: "shroom_spirit", level: 27, icon: "🍄",
        x: 12.0, y: 6.8, baseX: 12.0, baseY: 6.8, rx: 0.4, ry: 0.7, spd: 0.65, ph: 0.4,
        hp: 990, maxHp: 990, atk: 132, def: 60, counterDmg: 174, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower5_mob_shroom_2", name: "독안개 버섯 정령", court: "admin_5f", type: "elite", kind: "shroom_spirit", level: 27, icon: "🍄",
        x: 12.0, y: 15.0, baseX: 12.0, baseY: 15.0, rx: 0.4, ry: 0.7, spd: 0.65, ph: 3.1,
        hp: 990, maxHp: 990, atk: 132, def: 60, counterDmg: 174, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower5_mob_boss", name: "고대 온실의 수호목", court: "admin_5f", type: "boss", isTowerBoss: true, towerFloor: 5, kind: "boss_treant", level: 28, icon: "🌳",
        x: 8.2, y: 10.5, baseX: 8.2, baseY: 10.5, rx: 0.0, ry: 0.35, spd: 0.85, ph: 0.0,
        hp: 1460, maxHp: 1460, atk: 148, def: 68, counterDmg: 194, goldReward: 0, expReward: 0, respawnSec: 30
      }
    ]
  },

  // 🧟 행정동 4층: 봉쇄된 좀비 구역 (보안팀장 키카드 + 5초 사이렌 + 감염 해독)
  room_admin_4f: {
    name: "🧟 행정동 4층 (좀비 구역)",
    width: 44,
    height: 22,
    interactive: [
      { id: "admin4f_stairs_5f", type: "tower_stairs_5f_up", x: 40.5, y: 10.5, name: "⬆️ 5층 올라가는 계단", prompt: "행정동 5층으로 올라가기" },
      { id: "admin4f_checkpoint", type: "tower_checkpoint", floor: 4, x: 33.4, y: 7.4, name: "✨ 4층 체크포인트 비석", prompt: "4층 체크포인트 비석 점화 / 30G 이동" },
      { id: "admin4f_terminal", type: "tower_4f_terminal", x: 12.6, y: 10.5, name: "📟 방폭문 단말기", prompt: "보안 키카드로 5초 비상 사이렌 가동" },
      { id: "admin4f_stairs_3f", type: "tower_stairs_3f", x: 3.4, y: 10.5, name: "🔒 3층 내려가는 격리문", prompt: "3층 하강 통로 확인" }
    ],
    monsters: [
      {
        id: "tower4_mob_guard_1", name: "감염된 야간 경비원", court: "admin_4f", type: "regular", kind: "z_guard", level: 28, icon: "🔦",
        x: 26.8, y: 6.8, baseX: 26.8, baseY: 6.8, rx: 0.8, ry: 0.9, spd: 1.0, ph: 0.0,
        hp: 910, maxHp: 910, atk: 128, def: 58, counterDmg: 168, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower4_mob_guard_2", name: "감염된 야간 경비원", court: "admin_4f", type: "regular", kind: "z_guard", level: 28, icon: "🔦",
        x: 26.8, y: 15.2, baseX: 26.8, baseY: 15.2, rx: 0.8, ry: 0.9, spd: 1.05, ph: 2.4,
        hp: 910, maxHp: 910, atk: 128, def: 58, counterDmg: 168, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower4_mob_captain", name: "감염된 보안팀장", court: "admin_4f", type: "elite", isCaptain: true, kind: "z_captain", level: 29, icon: "💳",
        x: 21.0, y: 7.4, baseX: 21.0, baseY: 7.4, rx: 1.8, ry: 0.4, spd: 1.0, ph: 0.5,
        hp: 1080, maxHp: 1080, atk: 138, def: 64, counterDmg: 182, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower4_mob_mutant_1", name: "폭주한 실험체 좀비", court: "admin_4f", type: "regular", kind: "z_mutant", level: 28, icon: "🧟",
        x: 19.8, y: 14.8, baseX: 19.8, baseY: 14.8, rx: 1.5, ry: 0.5, spd: 1.2, ph: 3.2,
        hp: 960, maxHp: 960, atk: 134, def: 58, counterDmg: 176, goldReward: 0, expReward: 0, respawnSec: 12
      },
      {
        id: "tower4_mob_hazmat_1", name: "방호복 언데드", court: "admin_4f", type: "elite", kind: "z_hazmat", level: 29, icon: "☣️",
        x: 15.6, y: 7.4, baseX: 15.6, baseY: 7.4, rx: 0.5, ry: 0.9, spd: 0.75, ph: 0.8,
        hp: 1040, maxHp: 1040, atk: 136, def: 62, counterDmg: 178, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower4_mob_hazmat_2", name: "방호복 언데드", court: "admin_4f", type: "elite", kind: "z_hazmat", level: 29, icon: "☣️",
        x: 15.6, y: 14.6, baseX: 15.6, baseY: 14.6, rx: 0.5, ry: 0.9, spd: 0.75, ph: 3.6,
        hp: 1040, maxHp: 1040, atk: 136, def: 62, counterDmg: 178, goldReward: 0, expReward: 0, respawnSec: 18
      },
      {
        id: "tower4_mob_boss", name: "환자 제로 · 역병 군주", court: "admin_4f", type: "boss", isTowerBoss: true, towerFloor: 4, kind: "boss_zombie", level: 30, icon: "☠️",
        x: 8.2, y: 10.5, baseX: 8.2, baseY: 10.5, rx: 0.0, ry: 0.35, spd: 0.85, ph: 0.0,
        hp: 1620, maxHp: 1620, atk: 158, def: 72, counterDmg: 206, goldReward: 0, expReward: 0, respawnSec: 30
      }
    ]
  }
};

window.WORLD_DATA = WORLD_DATA;
