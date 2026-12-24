// =========================================================================
// ⚔️ 턴제 전투 고도화 시스템: 연속 정답 콤보 & 필살기 3종 + 터치 미니 턴(어순/패링)
// =========================================================================
(function () {
  const SCRAMBLE_POOL = [
    // 1단원
    { id: 'sc_u1_1', unit: '1단원', ko: '나는 축구하는 것을 좋아해요.', chunks: ['I', 'like', 'playing', 'soccer.'], full: 'I like playing soccer.' },
    { id: 'sc_u1_2', unit: '1단원', ko: '너는 어느 반이니?', chunks: ['What', 'class', 'are', 'you in?'], full: 'What class are you in?' },
    { id: 'sc_u1_3', unit: '1단원', ko: '나의 가장 좋아하는 과목은 영어예요.', chunks: ['My favorite', 'subject', 'is', 'English.'], full: 'My favorite subject is English.' },
    { id: 'sc_u1_4', unit: '1단원', ko: '여기서 만나서 정말 반가워요.', chunks: ['Nice', 'to meet', 'you', 'here.'], full: 'Nice to meet you here.' },
    // 2단원 (L2. I Love My School — 현재진행형 be + -ing)
    { id: 'sc_u2_1', unit: '2단원', ko: '나는 지금 영어 책을 읽고 있어요.', chunks: ['I am', 'reading', 'an English', 'book now.'], full: 'I am reading an English book now.' },
    { id: 'sc_u2_2', unit: '2단원', ko: '그녀는 음악실에서 피아노를 치고 있어요.', chunks: ['She is', 'playing', 'the piano', 'now.'], full: 'She is playing the piano now.' },
    { id: 'sc_u2_3', unit: '2단원', ko: '우리는 교실에서 점심을 먹고 있어요.', chunks: ['We are', 'eating', 'lunch', 'in class.'], full: 'We are eating lunch in class.' },
    { id: 'sc_u2_4', unit: '2단원', ko: '그는 운동장에서 달리고 있지 않아요.', chunks: ['He is', 'not running', 'on the', 'field.'], full: 'He is not running on the field.' },
    // 3단원 (L3. Let's Go Green! — 환경 보호, 명령문, can/will)
    { id: 'sc_u3_1', unit: '3단원', ko: '우리는 플라스틱 병을 재활용해야 해요.', chunks: ['We should', 'recycle', 'plastic', 'bottles.'], full: 'We should recycle plastic bottles.' },
    { id: 'sc_u3_2', unit: '3단원', ko: '교실을 나갈 때 불을 끄세요.', chunks: ['Turn off', 'the lights', 'when you', 'leave.'], full: 'Turn off the lights when you leave.' },
    { id: 'sc_u3_3', unit: '3단원', ko: '일회용 컵을 사용하지 마세요.', chunks: ['Do not', 'use', 'plastic', 'cups.'], full: 'Do not use plastic cups.' },
    { id: 'sc_u3_4', unit: '3단원', ko: '우리는 함께 지구를 구할 수 있어요.', chunks: ['We can', 'save', 'the Earth', 'together.'], full: 'We can save the Earth together.' },
    // 4단원
    { id: 'sc_u4_1', unit: '4단원', ko: '네가 얼마나 정직한지!', chunks: ['How', 'honest', 'you', 'are!'], full: 'How honest you are!' },
    { id: 'sc_u4_2', unit: '4단원', ko: '그 왕은 백성들과 쌀을 나누었어요.', chunks: ['The king', 'shared', 'his rice', 'with people.'], full: 'The king shared his rice with people.' },
    { id: 'sc_u4_3', unit: '4단원', ko: '라니는 정말 지혜로운 소녀였어요!', chunks: ['What', 'a wise', 'girl', 'she was!'], full: 'What a wise girl she was!' },
    { id: 'sc_u4_4', unit: '4단원', ko: '우리는 서로를 존중해야 해요.', chunks: ['We', 'should', 'respect', 'each other.'], full: 'We should respect each other.' },
    // 5단원 (L5. Walk into Korea — There is/are, be going to, 동명사)
    { id: 'sc_u5_1', unit: '5단원', ko: '서울에는 아름다운 궁전이 많이 있어요.', chunks: ['There are', 'many', 'palaces', 'in Seoul.'], full: 'There are many palaces in Seoul.' },
    { id: 'sc_u5_2', unit: '5단원', ko: '나는 이번 주말에 경주에 갈 거예요.', chunks: ['I am', 'going to', 'visit', 'Gyeongju.'], full: 'I am going to visit Gyeongju.' },
    { id: 'sc_u5_3', unit: '5단원', ko: '전통 음식을 맛보는 것은 즐거워요.', chunks: ['Tasting', 'Korean food', 'is', 'fun.'], full: 'Tasting Korean food is fun.' },
    { id: 'sc_u5_4', unit: '5단원', ko: '나는 내년에 한옥 마을에 가고 싶어요.', chunks: ['We are', 'going to', 'walk into', 'Korea.'], full: 'We are going to walk into Korea.' },
    // 6단원 (L6. The Beauty of Art — 접속사 that, to부정사)
    { id: 'sc_u6_1', unit: '6단원', ko: '나는 네가 어제 캠핑 갔다는 것을 알아요.', chunks: ['I know', 'that you', 'went', 'camping.'], full: 'I know that you went camping.' },
    { id: 'sc_u6_2', unit: '6단원', ko: '그녀는 유명한 화가가 되기를 바라요.', chunks: ['She hopes', 'to be', 'a famous', 'painter.'], full: 'She hopes to be a famous painter.' },
    { id: 'sc_u6_3', unit: '6단원', ko: '이 미술관에는 많은 작품이 있어요.', chunks: ['I want', 'to see', 'his cool', 'artworks.'], full: 'I want to see his cool artworks.' },
    { id: 'sc_u6_4', unit: '6단원', ko: '그녀는 꿈을 포기하지 않기로 결심했어요.', chunks: ['She decided', 'not to', 'give up', 'her dream.'], full: 'She decided not to give up her dream.' },
    // 7단원
    { id: 'sc_u7_1', unit: '7단원', ko: '점심 메뉴로 비빔밥은 어때요?', chunks: ['How about', 'bibimbap', 'for', 'lunch?'], full: 'How about bibimbap for lunch?' },
    { id: 'sc_u7_2', unit: '7단원', ko: '이 수프는 정말 맛있어 보여요.', chunks: ['This', 'soup', 'looks', 'delicious.'], full: 'This soup looks delicious.' },
    { id: 'sc_u7_3', unit: '7단원', ko: '급식을 감사한 마음으로 먹어요.', chunks: ['Eat', 'your meal', 'with', 'thanks.'], full: 'Eat your meal with thanks.' },
    { id: 'sc_u7_4', unit: '7단원', ko: '과일과 채소는 우리 몸에 좋아요.', chunks: ['Fruits', 'are', 'good for', 'your health.'], full: 'Fruits are good for your health.' },
    // 8단원
    { id: 'sc_u8_1', unit: '8단원', ko: '그녀의 무거운 가방을 옮기는 걸 도와주자.', chunks: ['Let us', 'help', 'carry', 'her bag.'], full: 'Let us help carry her bag.' },
    { id: 'sc_u8_2', unit: '8단원', ko: '친절한 말 한마디가 친구들을 웃게 해요.', chunks: ['Kind words', 'make', 'our friends', 'smile.'], full: 'Kind words make our friends smile.' },
    { id: 'sc_u8_3', unit: '8단원', ko: '네가 우리를 도와주어서 정말 고마워.', chunks: ['Thank you', 'for', 'helping', 'us.'], full: 'Thank you for helping us.' },
    { id: 'sc_u8_4', unit: '8단원', ko: '누군가를 돕기 위해 지금 손을 내밀어요.', chunks: ['Give', 'a warm', 'hand', 'today.'], full: 'Give a warm hand today.' }
  ];

  const OX_PARRY_POOL = [
    // 1단원
    { id: 'ox_u1_1', unit: '1단원', statement: '문장 "She am a middle school student." 는 문법상 옳은 문장이다.', answer: 'X', explanation: '주어가 3인칭 단수(She)이므로 am이 아니라 is를 써야 합니다.' },
    { id: 'ox_u1_2', unit: '1단원', statement: '문장 "Are you in Class 1?" 에 대한 알맞은 긍정 대답은 "Yes, I am." 이다.', answer: 'O', explanation: 'Are you ~? 로 물었을 때는 Yes, I am. / No, I\'m not. 으로 대답합니다.' },
    { id: 'ox_u1_3', unit: '1단원', statement: '단어 "favorite" 는 \'가장 싫어하는\' 이라는 뜻이다.', answer: 'X', explanation: 'favorite은 \'가장 좋아하는\'을 뜻합니다.' },
    { id: 'ox_u1_4', unit: '1단원', statement: '문장 "We are good friends." 는 주어와 be동사가 알맞게 짝지어졌다.', answer: 'O', explanation: '복수 주어 We 뒤에는 are가 옵니다.' },
    // 2단원 (L2. I Love My School — 현재진행형)
    { id: 'ox_u2_1', unit: '2단원', statement: '문장 "He is runing on the playground." 는 올바른 현재진행형 문장이다.', answer: 'X', explanation: 'run은 단모음+단자음으로 끝나므로 n을 한 번 더 써서 running이 됩니다.' },
    { id: 'ox_u2_2', unit: '2단원', statement: '문장 "Are they studying English now?" 는 올바른 현재진행형 의문문이다.', answer: 'O', explanation: '현재진행형 의문문은 Be동사 + 주어 + V-ing 순서입니다.' },
    { id: 'ox_u2_3', unit: '2단원', statement: '문장 "She is makeing a poster." 는 철자가 올바르다.', answer: 'X', explanation: '-e로 끝나는 동사는 e를 빼고 -ing를 붙여 making이 됩니다.' },
    { id: 'ox_u2_4', unit: '2단원', statement: '"cafeteria" 는 학교 안의 \'급식실, 구내식당\' 을 뜻한다.', answer: 'O', explanation: 'school cafeteria는 학교 급식실을 의미합니다.' },
    // 3단원 (L3. Let's Go Green! — 환경·명령문·조동사)
    { id: 'ox_u3_1', unit: '3단원', statement: '단어 "recycle" 은 \'재활용하다\' 라는 뜻의 환경 동사이다.', answer: 'O', explanation: 'reuse(재사용하다), reduce(줄이다), recycle(재활용하다)는 3단원 핵심 어휘입니다.' },
    { id: 'ox_u3_2', unit: '3단원', statement: '부정 명령문 "Don\'t wasting water!" 는 문법상 올바른 문장이다.', answer: 'X', explanation: 'Don\'t 뒤에는 반드시 동사원형(waste)을 써야 합니다.' },
    { id: 'ox_u3_3', unit: '3단원', statement: '문장 "We can save energy by turning off lights." 는 올바른 표현이다.', answer: 'O', explanation: '조동사 can 뒤에는 동사원형(save)이 오고, by + V-ing는 \'~함으로써\'를 뜻합니다.' },
    { id: 'ox_u3_4', unit: '3단원', statement: '표현 "throw away" 는 \'소중히 간직하다\' 라는 뜻이다.', answer: 'X', explanation: 'throw away는 \'버리다\'라는 뜻입니다.' },
    // 4단원
    { id: 'ox_u4_1', unit: '4단원', statement: '감탄문 "How wise she is!" 는 올바른 어순이다.', answer: 'O', explanation: 'How + 형용사(wise) + 주어(she) + 동사(is) 공식에 맞습니다.' },
    { id: 'ox_u4_2', unit: '4단원', statement: '동사 "give" 의 과거형은 "gived" 이다.', answer: 'X', explanation: 'give는 불규칙 동사이므로 과거형은 gave입니다.' },
    { id: 'ox_u4_3', unit: '4단원', statement: '단어 "honest" 는 \'정직한\' 이라는 뜻이며 발음할 때 h 소리가 나지 않는다.', answer: 'O', explanation: 'honest는 묵음 h로 시작하며 \'정직한\'을 뜻합니다.' },
    { id: 'ox_u4_4', unit: '4단원', statement: '감탄문 "How a nice boy he is!" 는 올바른 문장이다.', answer: 'X', explanation: 'a + 형용사 + 명사가 있을 때는 How가 아니라 What을 써야 합니다.' },
    // 5단원 (L5. Walk into Korea — There is/are, 동명사)
    { id: 'ox_u5_1', unit: '5단원', statement: '문장 "There are an old stone tower in the temple." 는 올바른 문장이다.', answer: 'X', explanation: 'an old stone tower는 단수이므로 There are가 아니라 There is를 써야 합니다.' },
    { id: 'ox_u5_2', unit: '5단원', statement: '동명사구 "Speaking Spanish" 가 주어일 때는 단수 취급하여 is를 쓴다.', answer: 'O', explanation: '동명사 주어는 항상 단수 취급합니다.' },
    { id: 'ox_u5_3', unit: '5단원', statement: '단어 "traditional" 은 \'전통적인\' 이라는 뜻이다.', answer: 'O', explanation: 'traditional food(전통 음식), traditional clothes(전통 의상) 등에 쓰입니다.' },
    { id: 'ox_u5_4', unit: '5단원', statement: '문장 "Lucy finished to make a robot." 는 문법상 올바르다.', answer: 'X', explanation: 'finish는 목적어로 to부정사가 아니라 동명사(making)를 씁니다.' },
    // 6단원 (L6. The Beauty of Art — 접속사 that, to부정사)
    { id: 'ox_u6_1', unit: '6단원', statement: '동사 know, think, believe 뒤에 오는 목적어절 접속사 that은 생략할 수 있다.', answer: 'O', explanation: '타동사의 목적어 역할을 하는 명사절 접속사 that은 생략 가능합니다.' },
    { id: 'ox_u6_2', unit: '6단원', statement: '문장 "She hopes to is a famous pianist." 는 올바른 표현이다.', answer: 'X', explanation: 'to부정사는 \'to + 동사원형(to be)\' 형태로 씁니다.' },
    { id: 'ox_u6_3', unit: '6단원', statement: '단어 "exhibition" 은 \'전시회\' 라는 뜻이다.', answer: 'O', explanation: 'art exhibition(미술 전시회)에서 자주 쓰이는 핵심 어휘입니다.' },
    { id: 'ox_u6_4', unit: '6단원', statement: 'to부정사의 부정형은 "to not + 동사원형" 순서로 쓴다.', answer: 'X', explanation: 'to부정사의 부정은 to 앞에 not을 붙여 "not to + 동사원형"으로 씁니다.' },
    // 7단원
    { id: 'ox_u7_1', unit: '7단원', statement: '제안 표현 "How about pizza?" 는 \'피자 어때?\' 라는 뜻이다.', answer: 'O', explanation: 'How about + 명사/동명사(-ing)? 는 제안을 나타내는 표현입니다.' },
    { id: 'ox_u7_2', unit: '7단원', statement: '단어 "delicious" 는 \'매우 짠\' 이라는 뜻이다.', answer: 'X', explanation: 'delicious는 \'아주 맛있는\'이라는 뜻입니다. (짠 = salty)' },
    { id: 'ox_u7_3', unit: '7단원', statement: '표현 "be famous for ~" 는 \'~로 유명하다\' 라는 뜻이다.', answer: 'O', explanation: 'Italy is famous for pizza. 처럼 유명한 이유를 나타낼 때 씁니다.' },
    { id: 'ox_u7_4', unit: '7단원', statement: '문장 "There is many vegetables in the bowl." 는 올바른 문장이다.', answer: 'X', explanation: 'many vegetables는 복수이므로 There is가 아닌 There are를 써야 합니다.' },
    // 8단원
    { id: 'ox_u8_1', unit: '8단원', statement: '단어 "volunteer" 는 \'자원봉사하다 / 자원봉사자\' 라는 뜻이다.', answer: 'O', explanation: '8단원 봉사와 배려의 핵심 단어입니다.' },
    { id: 'ox_u8_2', unit: '8단원', statement: '표현 "Thank you for help me." 는 문법상 올바르다.', answer: 'X', explanation: '전치사 for 뒤에는 동명사(helping)를 써야 합니다.' },
    { id: 'ox_u8_3', unit: '8단원', statement: '"give a hand" 는 \'도움을 주다, 거들다\' 라는 뜻의 관용 표현이다.', answer: 'O', explanation: '손을 내밀어 남을 돕는다는 따뜻한 표현입니다.' },
    { id: 'ox_u8_4', unit: '8단원', statement: '단어 "greedy" 는 \'배려심 깊은, 친절한\' 이라는 뜻이다.', answer: 'X', explanation: 'greedy는 \'욕심 많은\', 배려심 깊은은 caring 또는 thoughtful입니다.' }
  ];

  const BOSS_INTENTS = {
    normal: {
      id: 'normal',
      icon: '⚔️',
      title: '일반 공격 예정',
      desc: '보스가 기본 공격을 준비합니다. ⚔️ 공격으로 정면 승부하세요!',
      tone: 'normal',
      weight: 30
    },
    heavy_strike: {
      id: 'heavy_strike',
      icon: '💥',
      title: '강공격 예고! (피해 3배 준비 중)',
      desc: '🛡️ 방어 후 정답 시 피해 80% 감소 + 1배 반사!',
      tone: 'danger',
      weight: 20
    },
    thorn_shield: {
      id: 'thorn_shield',
      icon: '🛡️',
      title: '가시 강철 보호막 전개',
      desc: '⚔️ 공격 시 딜 반감 + 2배 강한 반격! ⚡ 저지로 파괴하세요!',
      tone: 'shield',
      weight: 18
    },
    heal_cast: {
      id: 'heal_cast',
      icon: '🧪',
      title: 'HP 회복 영창 중!',
      desc: '⚡ 저지로 차단하세요! 실패 시 보스 HP가 회복됩니다!',
      tone: 'heal',
      weight: 16
    },
    overload: {
      id: 'overload',
      icon: '🔥',
      title: '마력 과부하 (피해 1.5배 맞딜!)',
      desc: '서로 피해 1.5배! ⚔️ 공격으로 폭딜하거나 🛡️ 방어로 안전 회피!',
      tone: 'overload',
      weight: 14
    },
    potion_seal: {
      id: 'potion_seal',
      icon: '🌀',
      title: '집중 방해 (물약 2턴 봉인 예고)',
      desc: '⚡ 저지로 차단하세요! 실패 시 다음 2턴 동안 물약 잠금!',
      tone: 'seal',
      weight: 12
    }
  };

  const BOSS_TIER_POOLS = {
    1: ['normal', 'heavy_strike'],
    2: ['normal', 'heavy_strike', 'thorn_shield'],
    3: ['normal', 'heavy_strike', 'thorn_shield', 'heal_cast'],
    4: ['normal', 'heavy_strike', 'thorn_shield', 'heal_cast', 'overload'],
    5: ['normal', 'heavy_strike', 'thorn_shield', 'heal_cast', 'overload', 'potion_seal']
  };

  function getBossTier(bossName = '', maxHp = 0) {
    const name = String(bossName || '').toLowerCase();
    if (name.includes('골렘') || name.includes('golem')) return 0;
    if (name.includes('나태') || name.includes('거인') || name.includes('sloth')) return 5;
    if (name.includes('파멸신') || name.includes('기말고사') || name.includes('final_god') || name.includes('finalgod')) return 4;
    if (name.includes('케르베로스') || name.includes('수행평가') || name.includes('cerberus')) return 3;
    if (name.includes('대마왕') || name.includes('중간고사') || name.includes('demon')) return 2;
    if (name.includes('드래곤') || name.includes('청동') || name.includes('dragon')) return 1;
    const hp = Number(maxHp) || 0;
    if (hp >= 12000) return 5;
    if (hp >= 9500) return 4;
    if (hp >= 7800) return 3;
    if (hp >= 6500) return 2;
    return 1;
  }

  function createContextState() {
    return {
      combo: 0,
      gauge: 0,
      burstArmed: null,
      turnCount: 0,
      lastPattern: 'mc4',
      currentPattern: 'mc4',
      answered: false,
      hintUsedThisTurn: false,
      insightShieldActive: false,
      insightUsedInBattle: false,
      burstScrollUsedInBattle: false,
      parryTimer: null,
      usedScrambleIds: new Set(),
      usedOxIds: new Set(),
      bossTier: 0,
      bossIntent: null,
      lastBossIntentId: null,
      bossStance: 'attack',
      potionSealTurns: 0,
      bossHealTotal: 0,
      bossHealCap: 0
    };
  }

  const contexts = {
    field: createContextState(),
    raid: createContextState()
  };

  function getCtx(ctx) {
    return contexts[ctx] || contexts.field;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffleDifferent(arr) {
    const copy = arr.map((text, idx) => ({ text, origIdx: idx }));
    for (let attempt = 0; attempt < 5; attempt++) {
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      const sameOrder = copy.every((item, idx) => item.origIdx === idx);
      if (!sameOrder || copy.length <= 1) break;
    }
    if (copy.length > 1 && copy.every((item, idx) => item.origIdx === idx)) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
  }

  function getDomRefs(ctx) {
    if (ctx === 'raid') {
      return {
        barEl: document.getElementById('raid-combo-bar'),
        questionEl: document.getElementById('raid-quiz-question'),
        optionsEl: document.getElementById('raid-quiz-options'),
        logEl: document.getElementById('raid-battle-log')
      };
    }
    return {
      barEl: document.getElementById('battle-combo-bar'),
      questionEl: document.getElementById('battle-quiz-question'),
      optionsEl: document.getElementById('battle-quiz-options'),
      logEl: document.getElementById('battle-action-log')
    };
  }

  function clearParryTimer(ctx) {
    const s = getCtx(ctx);
    if (s.parryTimer) {
      clearInterval(s.parryTimer);
      s.parryTimer = null;
    }
  }

  function getComboInfo(combo) {
    if (combo >= 5) return { mult: 1.10, pct: 10, label: '🔥 5+ COMBO (+10%)', tier: 'gold' };
    if (combo >= 3) return { mult: 1.05, pct: 5, label: '🔥 3+ COMBO (+5%)', tier: 'orange' };
    return { mult: 1.00, pct: 0, label: '', tier: combo >= 1 ? 'sky' : 'none' };
  }

  function resetBattle(ctx) {
    const s = getCtx(ctx);
    clearParryTimer(ctx);
    s.combo = 0;
    s.gauge = 0;
    s.burstArmed = null;
    s.turnCount = 0;
    s.lastPattern = 'mc4';
    s.currentPattern = 'mc4';
    s.answered = false;
    s.hintUsedThisTurn = false;
    s.insightShieldActive = false;
    s.insightUsedInBattle = false;
    s.burstScrollUsedInBattle = false;
    s.usedScrambleIds.clear();
    s.usedOxIds.clear();
    if (ctx === 'raid') {
      s.bossTier = 0;
      s.bossIntent = null;
      s.lastBossIntentId = null;
      s.bossStance = 'attack';
      s.potionSealTurns = 0;
      s.bossHealTotal = 0;
      s.bossHealCap = 0;
    }
    const { questionEl, optionsEl } = getDomRefs(ctx);
    if (questionEl) questionEl.classList.remove('burst-strike-armed');
    if (optionsEl) optionsEl.classList.remove('battle-mini-options');
    renderBar(ctx);
    if (ctx === 'raid') renderBossIntentBar();
  }

  function configureBossRaid({ name, maxHp, totalHealed = 0, maxHealCap } = {}) {
    const s = getCtx('raid');
    const hpNum = Math.max(50, Number(maxHp) || 2000);
    s.bossTier = getBossTier(name, hpNum);
    s.bossHealTotal = Math.max(0, Number(totalHealed) || 0);
    s.bossHealCap = Math.max(0, Number(maxHealCap) || Math.round(hpNum * 0.50));
    s.bossIntent = null;
    s.lastBossIntentId = null;
    s.bossStance = 'attack';
    s.potionSealTurns = 0;
    renderBossIntentBar();
  }

  function syncBossHealCap({ totalHealed, maxHealCap } = {}) {
    const s = getCtx('raid');
    if (typeof totalHealed === 'number') s.bossHealTotal = Math.max(0, totalHealed);
    if (typeof maxHealCap === 'number' && maxHealCap > 0) s.bossHealCap = maxHealCap;
    renderBossIntentBar();
  }

  function addLocalBossHeal(amount) {
    const s = getCtx('raid');
    s.bossHealTotal = Math.max(0, (s.bossHealTotal || 0) + Math.max(0, Number(amount) || 0));
    renderBossIntentBar();
  }

  function prepareBossTurn(pattern = 'mc4') {
    const s = getCtx('raid');
    if (s.potionSealTurns > 0) {
      s.potionSealTurns = Math.max(0, s.potionSealTurns - 1);
      if (window.MainApp && typeof window.MainApp.updateCombatPotionButtons === 'function') {
        window.MainApp.updateCombatPotionButtons('raid');
      }
    }
    s.bossStance = 'attack';

    if (s.bossTier <= 0) {
      s.bossIntent = null;
      renderBossIntentBar();
      return null;
    }

    if (pattern === 'ox_parry') {
      s.bossIntent = {
        id: 'ox_parry_special',
        icon: '⚡',
        title: '긴급 패링 발동! (3초 제한)',
        desc: '3초 안에 O/X로 막아내면 피해 0 + 1.2배 반격!',
        tone: 'danger'
      };
      renderBossIntentBar();
      return s.bossIntent;
    }

    if (s.turnCount === 0) {
      s.bossIntent = BOSS_INTENTS.normal;
      s.lastBossIntentId = 'normal';
      renderBossIntentBar();
      return s.bossIntent;
    }

    const basePool = BOSS_TIER_POOLS[s.bossTier] || BOSS_TIER_POOLS[1];
    const healCapped = s.bossHealCap > 0 && s.bossHealTotal >= s.bossHealCap;
    let allowedIds = basePool.filter(id => {
      if (id === 'heal_cast' && healCapped) return false;
      if (s.lastBossIntentId && s.lastBossIntentId !== 'normal' && id === s.lastBossIntentId) return false;
      return true;
    });
    if (allowedIds.length === 0) allowedIds = ['normal'];

    const items = allowedIds.map(id => BOSS_INTENTS[id]).filter(Boolean);
    const totalWeight = items.reduce((acc, it) => acc + (it.weight || 10), 0);
    let roll = Math.random() * totalWeight;
    let picked = items[0] || BOSS_INTENTS.normal;
    for (const it of items) {
      roll -= (it.weight || 10);
      if (roll <= 0) {
        picked = it;
        break;
      }
    }
    s.bossIntent = picked;
    s.lastBossIntentId = picked.id;
    renderBossIntentBar();
    return picked;
  }

  function setBossStance(stance) {
    const s = getCtx('raid');
    if (s.bossTier <= 0 || s.answered || s.currentPattern === 'ox_parry') return;
    if (!['attack', 'defend', 'interrupt'].includes(stance)) return;
    s.bossStance = stance;
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    renderBossIntentBar();
  }

  function applyPotionSeal(turns = 2, exact = false) {
    const s = getCtx('raid');
    const targetTurns = exact ? Math.max(0, Number(turns) || 0) : ((Number(turns) || 0) + 1);
    s.potionSealTurns = Math.max(s.potionSealTurns, targetTurns);
    if (window.MainApp && typeof window.MainApp.updateCombatPotionButtons === 'function') {
      window.MainApp.updateCombatPotionButtons('raid');
    }
    renderBossIntentBar();
  }

  function isRaidPotionSealed() {
    return getCtx('raid').potionSealTurns > 0;
  }

  function getBossTurnContext() {
    const s = getCtx('raid');
    return {
      tier: s.bossTier,
      intent: s.bossIntent,
      stance: s.bossStance,
      potionSealTurns: s.potionSealTurns,
      bossHealTotal: s.bossHealTotal,
      bossHealCap: s.bossHealCap,
      healCapped: s.bossHealCap > 0 && s.bossHealTotal >= s.bossHealCap
    };
  }

  function renderBossIntentBar() {
    const barEl = document.getElementById('raid-intent-bar');
    if (!barEl) return;
    const s = getCtx('raid');
    if (s.bossTier <= 0 || !s.bossIntent) {
      barEl.className = 'raid-intent-bar hidden';
      barEl.innerHTML = '';
      return;
    }

    const intent = s.bossIntent;
    const isParry = (s.currentPattern === 'ox_parry' || intent.id === 'ox_parry_special');
    const stanceLocked = s.answered || isParry;
    const sealLeft = Math.min(2, Math.max(0, s.potionSealTurns));
    const sealBadge = sealLeft > 0
      ? `<span class="potion-seal-pill">🔒 물약 봉인 (${sealLeft}턴)</span>`
      : '';
    const healCapNote = (intent.id === 'heal_cast' && s.bossHealCap > 0)
      ? `<span class="intent-heal-cap">누적 회복 ${s.bossHealTotal}/${s.bossHealCap}</span>`
      : '';

    const stanceRowHtml = isParry
      ? ''
      : `
        <div class="stance-btn-row">
          <button type="button" class="btn-stance stance-attack${s.bossStance === 'attack' ? ' active' : ''}" data-stance="attack" ${stanceLocked ? 'disabled' : ''}>⚔️ 공격</button>
          <button type="button" class="btn-stance stance-defend${s.bossStance === 'defend' ? ' active' : ''}" data-stance="defend" ${stanceLocked ? 'disabled' : ''}>🛡️ 방어</button>
          <button type="button" class="btn-stance stance-interrupt${s.bossStance === 'interrupt' ? ' active' : ''}" data-stance="interrupt" ${stanceLocked ? 'disabled' : ''}>⚡ 저지</button>
        </div>
      `;

    barEl.className = `raid-intent-bar tone-${intent.tone || 'normal'}`;
    barEl.innerHTML = `
      <div class="intent-top-row">
        <div class="intent-title-wrap">
          <span class="intent-tier-pill">보스 패턴 ${s.bossTier}단계</span>
          <span class="intent-title">${intent.icon} ${escapeHtml(intent.title)}</span>
        </div>
        <div class="intent-meta-wrap">${healCapNote}${sealBadge}</div>
      </div>
      <div class="intent-desc">${escapeHtml(intent.desc)}</div>
      ${stanceRowHtml}
    `;

    barEl.querySelectorAll('.btn-stance').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = btn.getAttribute('data-stance');
        if (st) setBossStance(st);
      });
    });
  }

  function startTurn(ctx, pattern = 'mc4') {
    const s = getCtx(ctx);
    clearParryTimer(ctx);
    s.turnCount += 1;
    s.lastPattern = pattern;
    s.currentPattern = pattern;
    s.answered = false;
    s.hintUsedThisTurn = false;
    const { questionEl } = getDomRefs(ctx);
    if (questionEl) {
      questionEl.classList.toggle('burst-strike-armed', s.burstArmed === 'strike' && pattern !== 'ox_parry');
    }
    renderBar(ctx);
  }

  function onCorrect(ctx) {
    const s = getCtx(ctx);
    clearParryTimer(ctx);
    s.answered = true;
    s.combo += 1;
    s.gauge = Math.min(5, s.gauge + 1);

    const comboInfo = getComboInfo(s.combo);
    let burstUsed = false;
    let burstMult = 1.0;
    if (s.burstArmed === 'strike') {
      burstUsed = true;
      burstMult = 2.0;
      s.burstArmed = null;
    }

    const { questionEl } = getDomRefs(ctx);
    if (questionEl) questionEl.classList.remove('burst-strike-armed');

    renderBar(ctx);
    if (ctx === 'raid') renderBossIntentBar();
    return {
      combo: s.combo,
      gauge: s.gauge,
      comboMult: comboInfo.mult,
      comboPct: comboInfo.pct,
      comboLabel: comboInfo.label,
      burstUsed,
      burstMult,
      totalMult: comboInfo.mult * burstMult
    };
  }

  function activateInsightShield(ctx) {
    const s = getCtx(ctx);
    if (s.insightShieldActive || s.insightUsedInBattle) return false;
    s.insightShieldActive = true;
    s.insightUsedInBattle = true;
    renderBar(ctx);
    return true;
  }

  function consumeInsightShield(ctx) {
    const s = getCtx(ctx);
    if (!s.insightShieldActive) return false;
    clearParryTimer(ctx);
    s.insightShieldActive = false;
    s.answered = true;
    s.burstArmed = null;
    const { questionEl } = getDomRefs(ctx);
    if (questionEl) questionEl.classList.remove('burst-strike-armed');
    renderBar(ctx);
    if (ctx === 'raid') renderBossIntentBar();
    return true;
  }

  function canUseWisdomTeaHint(ctx) {
    const s = getCtx(ctx);
    return !s.answered && !s.hintUsedThisTurn && (s.currentPattern === 'mc4' || s.currentPattern === 'irreg_subjective');
  }

  function applyWisdomTeaHint(ctx) {
    const s = getCtx(ctx);
    const app = window.MainApp;
    const { optionsEl } = getDomRefs(ctx);
    if (s.answered || s.hintUsedThisTurn || !optionsEl || !app) {
      return { ok: false, reason: '이미 힌트를 사용했거나 답안을 제출했습니다.' };
    }
    if (s.currentPattern !== 'mc4' && s.currentPattern !== 'irreg_subjective') {
      return { ok: false, reason: '객관식 또는 주관식 문제에서만 사용할 수 있습니다.' };
    }
    const curQ = (ctx === 'raid') ? (app.bossState && app.bossState.currentQuestion) : app.fieldBattleQuestion;
    if (s.currentPattern === 'irreg_subjective') {
      if (!curQ || typeof curQ._revealHint !== 'function') {
        return { ok: false, reason: '현재 문제에는 첫 글자 힌트를 적용할 수 없습니다.' };
      }
      curQ._revealHint();
      s.hintUsedThisTurn = true;
      renderBar(ctx);
      return { ok: true, mode: 'subjective' };
    }
    if (!curQ || !curQ.answer) {
      return { ok: false, reason: '현재 문제 정보를 찾을 수 없습니다.' };
    }
    const btns = Array.from(optionsEl.querySelectorAll('.quiz-opt-btn'));
    const expectedAns = String(curQ.answer || '').trim();
    const wrongBtns = btns.filter(b => !b.disabled && (b.dataset.optionValue || b.innerText || '').trim() !== expectedAns);
    if (wrongBtns.length === 0) {
      return { ok: false, reason: '제거할 수 있는 오답 보기가 없습니다.' };
    }
    for (let i = wrongBtns.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrongBtns[i], wrongBtns[j]] = [wrongBtns[j], wrongBtns[i]];
    }
    wrongBtns.slice(0, 2).forEach(b => {
      b.disabled = true;
      b.classList.add('quiz-opt-eliminated');
    });
    s.hintUsedThisTurn = true;
    renderBar(ctx);
    return { ok: true, mode: 'mc4' };
  }

  function chargeBurstGauge(ctx, amount = 3) {
    const s = getCtx(ctx);
    if (s.burstScrollUsedInBattle || s.gauge >= 5) return { ok: false, gained: 0, gauge: s.gauge };
    const before = s.gauge;
    s.gauge = Math.min(5, s.gauge + Math.max(1, Number(amount) || 3));
    s.burstScrollUsedInBattle = true;
    renderBar(ctx);
    return { ok: true, gained: s.gauge - before, gauge: s.gauge };
  }

  function onWrong(ctx) {
    const s = getCtx(ctx);
    clearParryTimer(ctx);
    s.answered = true;
    s.combo = 0;
    s.burstArmed = null;

    const { questionEl } = getDomRefs(ctx);
    if (questionEl) questionEl.classList.remove('burst-strike-armed');

    renderBar(ctx);
    if (ctx === 'raid') renderBossIntentBar();
    return { combo: 0, gauge: s.gauge };
  }

  function useBurstSkill(ctx, skill) {
    const s = getCtx(ctx);
    const app = window.MainApp;
    const { questionEl, optionsEl, logEl } = getDomRefs(ctx);

    if (skill === 'strike') {
      if (s.gauge < 5 || s.answered || s.burstArmed === 'strike' || s.currentPattern === 'ox_parry') return;
      s.gauge = Math.max(0, s.gauge - 5);
      s.burstArmed = 'strike';
      if (questionEl) questionEl.classList.add('burst-strike-armed');
      if (window.AudioManager) {
        if (typeof window.AudioManager.playFanfare === 'function') window.AudioManager.playFanfare();
        else if (typeof window.AudioManager.playSelect === 'function') window.AudioManager.playSelect();
      }
      if (app && typeof app.showToast === 'function') {
        app.showToast('⚡ [일격필살 장전!] 이번 턴 정답 시 데미지 2배!', 'success');
      }
      renderBar(ctx);
      return;
    }

    if (skill === 'hint') {
      if (s.gauge < 5 || s.answered || s.hintUsedThisTurn || (s.currentPattern !== 'mc4' && s.currentPattern !== 'irreg_subjective') || !optionsEl || !app) return;
      const curQ = (ctx === 'raid') ? (app.bossState && app.bossState.currentQuestion) : app.fieldBattleQuestion;
      if (s.currentPattern === 'irreg_subjective') {
        if (!curQ || typeof curQ._revealHint !== 'function') return;
        curQ._revealHint();
        s.gauge = Math.max(0, s.gauge - 5);
        s.hintUsedThisTurn = true;
        if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
          window.AudioManager.playSelect();
        }
        if (app && typeof app.showToast === 'function') {
          app.showToast('🔍 [첫 글자 힌트 발동!] 빈칸 단어의 첫 글자와 글자 수를 표시했습니다!', 'info');
        }
        renderBar(ctx);
        return;
      }
      if (!curQ || !curQ.answer) return;
      const btns = Array.from(optionsEl.querySelectorAll('.quiz-opt-btn'));
      const expectedAns = String(curQ.answer || '').trim();
      const wrongBtns = btns.filter(b => !b.disabled && (b.dataset.optionValue || b.innerText || '').trim() !== expectedAns);
      if (wrongBtns.length === 0) return;

      // Shuffle and eliminate up to 2 wrong choices
      for (let i = wrongBtns.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongBtns[i], wrongBtns[j]] = [wrongBtns[j], wrongBtns[i]];
      }
      wrongBtns.slice(0, 2).forEach(b => {
        b.disabled = true;
        b.classList.add('quiz-opt-eliminated');
      });

      s.gauge = Math.max(0, s.gauge - 5);
      s.hintUsedThisTurn = true;
      if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
        window.AudioManager.playSelect();
      }
      if (app && typeof app.showToast === 'function') {
        app.showToast('🔍 [50:50 힌트 발동!] 오답 보기 2개를 제거했습니다!', 'info');
      }
      renderBar(ctx);
      return;
    }

    if (skill === 'heal') {
      if (s.gauge < 5 || !app || !app.playerData) return;
      if (app.playerData.hp <= 0 || app.playerData.isFallen || app.playerData.hp >= app.playerData.maxHp) return;

      const prevLogDisplay = logEl && logEl.style ? logEl.style.display : 'none';
      const prevLogHtml = logEl ? logEl.innerHTML : '';

      const healAmt = Math.max(15, Math.round(app.playerData.maxHp * 0.30));
      app.playerData.hp = Math.min(app.playerData.maxHp, app.playerData.hp + healAmt);
      if (app.engine && app.engine.player) {
        app.engine.player.hp = app.playerData.hp;
      }
      s.gauge = Math.max(0, s.gauge - 5);

      if (typeof app.updateHpBar === 'function') app.updateHpBar();
      if (ctx === 'raid' && typeof app.updateBossRaidUI === 'function') {
        app.updateBossRaidUI();
      } else if (ctx === 'field' && typeof app.updateFieldBattleUI === 'function') {
        app.updateFieldBattleUI();
        if (logEl && prevLogHtml && prevLogDisplay !== 'none') {
          logEl.style.display = prevLogDisplay;
          logEl.innerHTML = prevLogHtml;
        }
      }
      if (typeof app.saveProgress === 'function') app.saveProgress(true);
      if (window.AudioManager) {
        if (typeof window.AudioManager.playRevive === 'function') window.AudioManager.playRevive();
        else if (typeof window.AudioManager.playCorrect === 'function') window.AudioManager.playCorrect();
      }
      if (typeof app.showToast === 'function') {
        app.showToast(`💚 [응급 치유!] 체력 +${healAmt} HP 회복!`, 'success');
      }
      renderBar(ctx);
    }
  }

  function renderBar(ctx) {
    const { barEl } = getDomRefs(ctx);
    if (!barEl) return;

    const s = getCtx(ctx);
    const app = window.MainApp;
    const comboInfo = getComboInfo(s.combo);
    const gaugeFull = s.gauge >= 5;
    const canHealHp = !!(app && app.playerData && !app.playerData.isFallen && app.playerData.hp > 0 && app.playerData.hp < app.playerData.maxHp);

    const canStrike = gaugeFull && !s.answered && s.burstArmed !== 'strike' && s.currentPattern !== 'ox_parry';
    const canHint = gaugeFull && !s.answered && !s.hintUsedThisTurn && (s.currentPattern === 'mc4' || s.currentPattern === 'irreg_subjective');
    const canHeal = gaugeFull && canHealHp;
    const hintBtnLabel = s.currentPattern === 'irreg_subjective' ? '🔍 첫 글자 힌트' : '🔍 50:50 힌트';

    const comboBadgeText = s.combo >= 3
      ? comboInfo.label
      : (s.combo >= 1 ? `✨ ${s.combo} COMBO` : '콤보 0 (3연속 정답 시 +5%)');

    let pipsHtml = '';
    const pipTierCls = gaugeFull ? ' max' : (s.gauge >= 3 ? ' tier-mid' : '');
    for (let i = 1; i <= 5; i++) {
      const filled = i <= s.gauge;
      pipsHtml += `<span class="gauge-pip${filled ? ' filled' + pipTierCls : ''}"></span>`;
    }

    const isArmed = s.burstArmed === 'strike';
    barEl.classList.toggle('is-burst-ready', gaugeFull && !isArmed);
    barEl.classList.toggle('is-burst-armed', isArmed);

    if (gaugeFull && !isArmed && !s._burstMaxAnnounced) {
      s._burstMaxAnnounced = true;
      if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
        try { window.AudioManager.playSelect(); } catch (e) {}
      }
    } else if (!gaugeFull) {
      s._burstMaxAnnounced = false;
    }

    const gaugeLabel = isArmed
      ? '<span class="gauge-status-armed">⚡ 장전 완료 (2x)!</span>'
      : (gaugeFull
        ? '<span class="gauge-status-max">MAX! READY</span>'
        : `<span class="gauge-status-num">${s.gauge}/5</span>`);

    const shieldBadgeHtml = s.insightShieldActive
      ? '<span class="insight-shield-pill">🍃 오답 방패 대기</span>'
      : '';

    barEl.innerHTML = `
      <div class="combo-bar-top">
        <span class="combo-pill combo-tier-${comboInfo.tier}">${comboBadgeText}</span>
        ${shieldBadgeHtml}
        <div class="gauge-wrap">
          <span class="gauge-label">⚡ 필살기</span>
          <div class="gauge-pips">${pipsHtml}</div>
          ${gaugeLabel}
        </div>
      </div>
      <div class="burst-ready-banner">⚡ 필살기 준비 완료! 아래 3가지 스킬 중 하나를 지금 눌러 사용하세요!</div>
      <div class="burst-skill-row">
        <button type="button" class="btn-burst-skill skill-strike${isArmed ? ' armed' : ''}" data-skill="strike" ${canStrike ? '' : 'disabled'}>${isArmed ? '🔥 2배 공격 장전!' : '⚡ 일격필살 2x'}</button>
        <button type="button" class="btn-burst-skill skill-hint" data-skill="hint" ${canHint ? '' : 'disabled'}>${hintBtnLabel}</button>
        <button type="button" class="btn-burst-skill skill-heal" data-skill="heal" ${canHeal ? '' : 'disabled'}>💚 응급치유 +30%</button>
      </div>
    `;

    barEl.querySelectorAll('.btn-burst-skill').forEach(btn => {
      btn.addEventListener('click', () => {
        const skill = btn.getAttribute('data-skill');
        if (skill) useBurstSkill(ctx, skill);
      });
    });

    if (app && typeof app.updateCombatTeaButtons === 'function') {
      app.updateCombatTeaButtons(ctx === 'raid' ? 'raid' : 'battle');
    }
  }

  function matchUnitPool(pool, unitFilter, usedSet) {
    let candidates = pool;
    if (unitFilter) {
      const filters = (Array.isArray(unitFilter) ? unitFilter : [unitFilter])
        .map(f => String(f || '').trim().replace(/^L([1-8])$/i, '$1단원'));
      const matched = pool.filter(item => filters.some(f => item.unit && item.unit.includes(f)));
      if (matched.length > 0) candidates = matched;
    }
    let fresh = candidates.filter(item => !usedSet.has(item.id));
    if (fresh.length === 0) {
      candidates.forEach(item => usedSet.delete(item.id));
      fresh = candidates;
    }
    const picked = fresh[Math.floor(Math.random() * fresh.length)];
    if (picked) usedSet.add(picked.id);
    return picked;
  }

  function pickTurnPattern(ctx, unitFilter, opts = {}) {
    const s = getCtx(ctx);
    if (s.turnCount === 0 || s.lastPattern !== 'mc4') {
      s.lastPattern = 'mc4';
      return { type: 'mc4' };
    }
    const r = Math.random();
    if (r < 0.14) {
      const item = matchUnitPool(SCRAMBLE_POOL, unitFilter, s.usedScrambleIds);
      if (item) {
        s.lastPattern = 'scramble';
        return { type: 'scramble', item };
      }
    } else if (r < 0.26 && !opts.disableParry) {
      const item = matchUnitPool(OX_PARRY_POOL, unitFilter, s.usedOxIds);
      if (item) {
        s.lastPattern = 'ox_parry';
        return { type: 'ox_parry', item };
      }
    }
    s.lastPattern = 'mc4';
    return { type: 'mc4' };
  }

  function renderScrambleUI({ ctx, item, questionEl, optionsEl, onResolve }) {
    if (!item || !questionEl || !optionsEl) return;
    questionEl.innerHTML = `
      <div class="mini-turn-badge mini-badge-scramble">🧩 단어 블록 어순 맞추기 · 정답 시 공격력 +10%</div>
      <div class="mini-turn-prompt">${escapeHtml(item.ko)}</div>
      <div class="mini-turn-sub">아래 단어 블록을 순서대로 톡톡 탭해 문장을 완성하세요!</div>
    `;

    optionsEl.classList.add('battle-mini-options');
    optionsEl.innerHTML = '';

    const bank = shuffleDifferent(item.chunks);
    const placed = [null, null, null, null];
    let resolved = false;

    const trayEl = document.createElement('div');
    trayEl.className = 'scramble-tray';

    const bankEl = document.createElement('div');
    bankEl.className = 'scramble-bank';

    const actionsEl = document.createElement('div');
    actionsEl.className = 'scramble-actions';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-scramble-reset';
    resetBtn.innerText = '↺ 다시 놓기';

    const hintNote = document.createElement('span');
    hintNote.className = 'scramble-progress-note';
    hintNote.innerText = '0 / 4 선택됨';

    actionsEl.appendChild(hintNote);
    actionsEl.appendChild(resetBtn);

    optionsEl.appendChild(trayEl);
    optionsEl.appendChild(bankEl);
    optionsEl.appendChild(actionsEl);

    const syncUI = () => {
      const filledCount = placed.filter(v => v !== null).length;
      if (!resolved) {
        hintNote.innerText = `${filledCount} / 4 선택됨 (넣은 블록을 누르면 취소)`;
      }

      trayEl.innerHTML = '';
      placed.forEach((bankIdx, slotIdx) => {
        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = 'scramble-slot' + (bankIdx !== null ? ' filled' : '');
        slotBtn.innerText = bankIdx !== null ? bank[bankIdx].text : `${slotIdx + 1}`;
        slotBtn.disabled = resolved || bankIdx === null;
        slotBtn.addEventListener('click', () => {
          if (resolved || placed[slotIdx] === null) return;
          if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
            window.AudioManager.playSelect();
          }
          placed[slotIdx] = null;
          syncUI();
        });
        trayEl.appendChild(slotBtn);
      });

      bankEl.innerHTML = '';
      bank.forEach((chip, bankIdx) => {
        const isUsed = placed.includes(bankIdx);
        const chipBtn = document.createElement('button');
        chipBtn.type = 'button';
        chipBtn.className = 'scramble-chip' + (isUsed ? ' used' : '');
        chipBtn.innerText = chip.text;
        chipBtn.disabled = resolved || isUsed;
        chipBtn.addEventListener('click', () => {
          if (resolved || placed.includes(bankIdx)) return;
          const emptyIdx = placed.indexOf(null);
          if (emptyIdx === -1) return;
          if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
            window.AudioManager.playSelect();
          }
          placed[emptyIdx] = bankIdx;
          syncUI();

          if (!placed.includes(null)) {
            resolved = true;
            resetBtn.disabled = true;
            const built = placed.map(bi => bank[bi].text).join(' ');
            const isCorrect = (built === item.chunks.join(' '));
            trayEl.querySelectorAll('.scramble-slot').forEach(el => {
              el.disabled = true;
              el.classList.add(isCorrect ? 'slot-correct' : 'slot-wrong');
            });
            bankEl.querySelectorAll('.scramble-chip').forEach(el => {
              el.disabled = true;
            });
            hintNote.innerHTML = isCorrect
              ? '<span style="color:#4ade80; font-weight:900;">✨ 문장 완성! (공격력 +10%)</span>'
              : `<span style="color:#fca5a5; font-weight:800;">정답: ${escapeHtml(item.full)}</span>`;
            if (typeof onResolve === 'function') {
              onResolve({ isCorrect, expectedText: item.full, bonusDmgMult: 1.10 });
            }
          }
        });
        bankEl.appendChild(chipBtn);
      });
    };

    resetBtn.addEventListener('click', () => {
      if (resolved) return;
      for (let i = 0; i < placed.length; i++) placed[i] = null;
      syncUI();
    });

    optionsEl._forceTimeout = () => {
      if (resolved) return false;
      resolved = true;
      resetBtn.disabled = true;
      trayEl.querySelectorAll('.scramble-slot').forEach(el => {
        el.disabled = true;
        el.classList.add('slot-wrong');
      });
      bankEl.querySelectorAll('.scramble-chip').forEach(el => {
        el.disabled = true;
      });
      hintNote.innerHTML = `<span style="color:#fca5a5; font-weight:800;">⏰ 시간 초과! 정답: ${escapeHtml(item.full)}</span>`;
      return true;
    };

    syncUI();
    try {
      if (typeof optionsEl.scrollIntoView === 'function') {
        optionsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (_) {}
  }

  function renderOxParryUI({ ctx, item, questionEl, optionsEl, durationMs = 3000, onResolve }) {
    if (!item || !questionEl || !optionsEl) return;
    const s = getCtx(ctx);
    clearParryTimer(ctx);

    questionEl.innerHTML = `
      <div class="mini-turn-badge mini-badge-parry">⚡ 긴급 패링! (${Math.round(durationMs / 1000)}초 제한)</div>
      <div class="mini-turn-sub" style="margin-bottom:6px;">몬스터의 강공격을 O / X로 막아내면 <b>피해 0 + 반격!</b></div>
      <div class="mini-turn-prompt">${escapeHtml(item.statement)}</div>
    `;

    optionsEl.classList.add('battle-mini-options');
    optionsEl.innerHTML = `
      <div class="parry-timer-wrap">
        <div class="parry-timer-track"><div class="parry-timer-fill" style="width:100%;"></div></div>
        <span class="parry-timer-sec">${(durationMs / 1000).toFixed(1)}초</span>
      </div>
      <div class="ox-parry-grid">
        <button type="button" class="btn-ox-choice btn-ox-o" data-choice="O">⭕ O (맞다)</button>
        <button type="button" class="btn-ox-choice btn-ox-x" data-choice="X">❌ X (틀리다)</button>
      </div>
    `;

    try {
      if (typeof optionsEl.scrollIntoView === 'function') {
        optionsEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (_) {}

    const fillEl = optionsEl.querySelector('.parry-timer-fill');
    const secEl = optionsEl.querySelector('.parry-timer-sec');
    const oxBtns = Array.from(optionsEl.querySelectorAll('.btn-ox-choice'));
    let remMs = durationMs;
    let lastTick = Date.now();
    let resolved = false;

    const finishParry = (chosen, timedOut) => {
      if (resolved) return;
      resolved = true;
      clearParryTimer(ctx);
      const isCorrect = !timedOut && chosen === item.answer;
      oxBtns.forEach(b => {
        b.disabled = true;
        const val = b.getAttribute('data-choice');
        if (val === item.answer) b.classList.add('correct');
        else if (!timedOut && val === chosen) b.classList.add('wrong');
      });
      if (typeof onResolve === 'function') {
        onResolve({
          isCorrect,
          timedOut,
          expectedAnswer: item.answer,
          explanation: item.explanation
        });
      }
    };

    oxBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-choice');
        finishParry(choice, false);
      });
    });

    s.parryTimer = setInterval(() => {
      const parentModal = questionEl.closest('.modal-overlay');
      if (resolved || !questionEl.isConnected || (parentModal && parentModal.classList.contains('hidden'))) {
        clearParryTimer(ctx);
        return;
      }
      const now = Date.now();
      const dt = Math.min(250, Math.max(0, now - lastTick));
      lastTick = now;
      if (window.RPGDialog && window.RPGDialog.isOpen) {
        return;
      }
      remMs = Math.max(0, remMs - dt);
      const pct = Math.max(0, Math.min(100, (remMs / durationMs) * 100));
      if (fillEl) {
        fillEl.style.width = `${pct.toFixed(1)}%`;
        fillEl.classList.toggle('urgent', remMs <= 1200);
      }
      if (secEl) {
        secEl.innerText = `${(remMs / 1000).toFixed(1)}초`;
      }
      if (remMs <= 0) {
        finishParry(null, true);
      }
    }, 100);
  }

  window.BattleMechanics = {
    resetBattle,
    clearParryTimer,
    startTurn,
    onCorrect,
    onWrong,
    activateInsightShield,
    consumeInsightShield,
    canUseWisdomTeaHint,
    applyWisdomTeaHint,
    chargeBurstGauge,
    useBurstSkill,
    renderBar,
    pickTurnPattern,
    renderScrambleUI,
    renderOxParryUI,
    getComboInfo,
    getBossTier,
    configureBossRaid,
    syncBossHealCap,
    addLocalBossHeal,
    prepareBossTurn,
    setBossStance,
    applyPotionSeal,
    isRaidPotionSealed,
    getBossTurnContext,
    renderBossIntentBar,
    getState: (ctx) => getCtx(ctx)
  };
})();
