/* ============================================================================
 * 🏛️ 숭실역사관 5·6단원 서술형(주관식) 문제 은행
 *    - 1학년 5단원(어휘 + There is/are + 동명사) & 6단원(어휘 + 접속사 that + to부정사)
 *    - window.IrregularVerbQuiz.renderSubjectiveUI 와 호환되는 포맷 제공
 * ============================================================================ */
(function (global) {
  'use strict';

  function norm(s) {
    return String(s == null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const HISTORY_SUBJECTIVE_DB = [
    // --- 5단원 어휘 서술형 (8문항) ---
    {
      subId: 'hs_5v_1', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'Yi Sun-sin was a great _______.',
      translation: '이순신은 위대한 해군 대장이었다.',
      clue: '힌트: a로 시작 (해군 대장)',
      answer: 'admiral',
      accepted: ['admiral'],
      explanation: "admiral은 '해군 대장'을 뜻합니다."
    },
    {
      subId: 'hs_5v_2', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'They won the _______ against the enemy.',
      translation: '그들은 적과의 전투에서 승리했다.',
      clue: '힌트: b로 시작 (전투)',
      answer: 'battle',
      accepted: ['battle'],
      explanation: "battle은 '전투, 싸움'을 뜻합니다."
    },
    {
      subId: 'hs_5v_3', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'There is a _______ of a lion in the park.',
      translation: '공원에는 사자 조각상이 하나 있다.',
      clue: '힌트: s로 시작 (조각상)',
      answer: 'statue',
      accepted: ['statue'],
      explanation: "statue는 '조각상'을 뜻합니다."
    },
    {
      subId: 'hs_5v_4', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'I made gimbap with _______ vegetables.',
      translation: '나는 다양한 채소로 김밥을 만들었다.',
      clue: '힌트: v로 시작 (다양한)',
      answer: 'various',
      accepted: ['various'],
      explanation: "various는 '다양한'이라는 뜻의 형용사입니다."
    },
    {
      subId: 'hs_5v_5', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'The park is very _______ and quiet.',
      translation: '그 공원은 매우 평화롭고 조용하다.',
      clue: '힌트: p로 시작 (평화로운)',
      answer: 'peaceful',
      accepted: ['peaceful'],
      explanation: "peaceful은 '평화로운'을 뜻합니다."
    },
    {
      subId: 'hs_5v_6', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'This _______ is very high and dangerous.',
      translation: '이 절벽은 매우 높고 위험하다.',
      clue: '힌트: c로 시작 (절벽)',
      answer: 'cliff',
      accepted: ['cliff'],
      explanation: "cliff는 '절벽'을 뜻합니다."
    },
    {
      subId: 'hs_5v_7', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'They drove along the _______ this morning.',
      translation: '그들은 오늘 아침에 해안을 따라 운전했다.',
      clue: '힌트: c로 시작 (해안)',
      answer: 'coast',
      accepted: ['coast'],
      explanation: "coast는 '해안, 해안가'를 뜻합니다."
    },
    {
      subId: 'hs_5v_8', unit: '5단원', tag: '5단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'Taking a dance class was a fun _______.',
      translation: '댄스 수업을 듣는 것은 재미있는 경험이었다.',
      clue: '힌트: e로 시작 (경험)',
      answer: 'experience',
      accepted: ['experience'],
      explanation: "experience는 '경험'을 뜻합니다."
    },

    // --- 5단원 문법 서술형 (6문항: 동명사 & There is/are) ---
    {
      subId: 'hs_5g_1', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: '괄호 안의 동사(make)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'Lucy finished _______ a robot.',
      translation: 'Lucy는 로봇 만드는 것을 끝냈다.',
      clue: 'finish + 동명사(-ing)',
      answer: 'making',
      accepted: ['making'],
      explanation: 'finish는 목적어로 동명사(-ing)를 쓰므로 making이 정답입니다.'
    },
    {
      subId: 'hs_5g_2', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: '괄호 안의 동사(get)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'My good habit is _______ up early.',
      translation: '나의 좋은 습관은 일찍 일어나는 것이다.',
      clue: '보어 역할 동명사 (단모음+단자음 주의)',
      answer: 'getting',
      accepted: ['getting'],
      explanation: 'get은 t를 한 번 더 쓰고 -ing를 붙여 getting이 됩니다.'
    },
    {
      subId: 'hs_5g_3', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: '괄호 안의 동사(climb)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: '_______ the tree is dangerous.',
      translation: '그 나무에 오르는 것은 위험하다.',
      clue: '문장 첫머리 주어 역할 동명사 (대소문자 무관)',
      answer: 'Climbing',
      accepted: ['climbing'],
      explanation: '주어 자리에는 동명사 Climbing을 씁니다.'
    },
    {
      subId: 'hs_5g_4', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: '괄호 안의 동사(invite)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'Thank you for _______ me.',
      translation: '나를 초대해 주셔서 감사합니다.',
      clue: '전치사 for + 동명사(-ing)',
      answer: 'inviting',
      accepted: ['inviting'],
      explanation: '전치사 for 뒤에는 동명사 inviting을 씁니다.'
    },
    {
      subId: 'hs_5g_5', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: '괄호 안의 동사(take)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'We enjoyed _______ a walk.',
      translation: '우리는 산책하는 것을 즐겼다.',
      clue: 'enjoy + 동명사(-ing)',
      answer: 'taking',
      accepted: ['taking'],
      explanation: 'enjoy는 목적어로 동명사 taking을 취합니다.'
    },
    {
      subId: 'hs_5g_6', unit: '5단원', tag: '5단원 문법 서술형',
      prompt: "'~가 있다' 구문의 빈칸에 알맞은 단어를 입력하세요!",
      sentence: '_______ are three pens under the desk.',
      translation: '책상 아래에 펜 세 자루가 있다.',
      clue: 'There is/are ~ 구문',
      answer: 'There',
      accepted: ['there'],
      explanation: "'~가 있다'는 There is / There are 구문으로 표현합니다."
    },

    // --- 6단원 어휘 서술형 (7문항) ---
    {
      subId: 'hs_6v_1', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'This _______ is very famous in the museum.',
      translation: '이 예술 작품은 박물관에서 매우 유명하다.',
      clue: '힌트: a로 시작 (예술 작품)',
      answer: 'artwork',
      accepted: ['artwork'],
      explanation: "artwork는 '예술 작품'을 뜻합니다."
    },
    {
      subId: 'hs_6v_2', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'The _______ is about traditional arts.',
      translation: '그 전시회는 전통 예술에 관한 것이다.',
      clue: '힌트: e로 시작 (전시회)',
      answer: 'exhibition',
      accepted: ['exhibition'],
      explanation: "exhibition은 '전시회'를 뜻합니다."
    },
    {
      subId: 'hs_6v_3', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'These potatoes look _______.',
      translation: '이 감자들은 독특해 보인다.',
      clue: '힌트: u로 시작 (독특한)',
      answer: 'unique',
      accepted: ['unique'],
      explanation: "unique는 '독특한, 유일무이한'을 뜻합니다."
    },
    {
      subId: 'hs_6v_4', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'The poems _______ his love for nature.',
      translation: '그 시들은 자연에 대한 그의 사랑을 표현한다.',
      clue: '힌트: e로 시작 (표현하다)',
      answer: 'express',
      accepted: ['express'],
      explanation: "express는 '표현하다'를 뜻합니다."
    },
    {
      subId: 'hs_6v_5', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: "Her face didn't show any _______.",
      translation: '그녀의 얼굴은 어떤 감정도 보이지 않았다.',
      clue: '힌트: e로 시작 (감정)',
      answer: 'emotion',
      accepted: ['emotion'],
      explanation: "emotion은 '감정'을 뜻합니다."
    },
    {
      subId: 'hs_6v_6', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'The garden is in the _______ of a heart.',
      translation: '그 정원은 하트 모양이다.',
      clue: '힌트: s로 시작 (모양)',
      answer: 'shape',
      accepted: ['shape'],
      explanation: "shape는 '모양, 형태'를 뜻합니다."
    },
    {
      subId: 'hs_6v_7', unit: '6단원', tag: '6단원 어휘 서술형',
      prompt: '빈칸에 알맞은 영어 단어를 입력하세요!',
      sentence: 'She heard a _______ sound outside.',
      translation: '그녀는 밖에서 이상한 소리를 들었다.',
      clue: '힌트: s로 시작 (이상한)',
      answer: 'strange',
      accepted: ['strange'],
      explanation: "strange는 '이상한, 낯선'을 뜻합니다."
    },

    // --- 6단원 문법 서술형 (7문항: 접속사 that & to부정사 vs 동명사) ---
    {
      subId: 'hs_6g_1', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '빈칸에 알맞은 접속사를 입력하세요!',
      sentence: 'I know _______ you went camping yesterday.',
      translation: '나는 네가 어제 캠핑 갔다는 것을 안다.',
      clue: '명사절을 이끄는 접속사 (4글자)',
      answer: 'that',
      accepted: ['that'],
      explanation: 'know, think, believe 뒤에 완전한 절을 이끌 때는 접속사 that을 씁니다.'
    },
    {
      subId: 'hs_6g_2', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(be)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'She hopes _______ a famous pianist.',
      translation: '그녀는 유명한 피아니스트가 되기를 바란다.',
      clue: 'hope + to부정사 (2단어)',
      answer: 'to be',
      accepted: ['to be'],
      explanation: 'hope는 목적어로 to부정사(to + 동사원형)를 취하므로 to be가 정답입니다.'
    },
    {
      subId: 'hs_6g_3', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(buy)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'Mom promised _______ me a new computer.',
      translation: '엄마는 나에게 새 컴퓨터를 사 주기로 약속하셨다.',
      clue: 'promise + to부정사 (2단어)',
      answer: 'to buy',
      accepted: ['to buy'],
      explanation: 'promise는 목적어로 to부정사를 취하므로 to buy가 정답입니다.'
    },
    {
      subId: 'hs_6g_4', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(drink)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'They wanted _______ some water.',
      translation: '그들은 물을 좀 마시고 싶어 했다.',
      clue: 'want + to부정사 (2단어)',
      answer: 'to drink',
      accepted: ['to drink'],
      explanation: 'want는 목적어로 to부정사를 쓰므로 to drink가 정답입니다.'
    },
    {
      subId: 'hs_6g_5', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(leave)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'She decided _______ the party early.',
      translation: '그녀는 파티를 일찍 떠나기로 결심했다.',
      clue: 'decide + to부정사 (2단어)',
      answer: 'to leave',
      accepted: ['to leave'],
      explanation: 'decide는 목적어로 to부정사를 취하므로 to leave가 정답입니다.'
    },
    {
      subId: 'hs_6g_6', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(go)를 이용해 to부정사의 부정형을 입력하세요!',
      sentence: 'I decided _______ to the party.',
      translation: '나는 파티에 가지 않기로 결심했다.',
      clue: 'not + to부정사 (3단어)',
      answer: 'not to go',
      accepted: ['not to go'],
      explanation: 'to부정사의 부정은 to 앞에 not을 붙여 not to go로 씁니다.'
    },
    {
      subId: 'hs_6g_7', unit: '6단원', tag: '6단원 문법 서술형',
      prompt: '괄호 안의 동사(swim)를 알맞은 형태로 바꿔 입력하세요!',
      sentence: 'They enjoyed _______ in the pool.',
      translation: '그들은 수영장에서 수영하는 것을 즐겼다.',
      clue: 'enjoy + 동명사 (단모음+단자음 주의)',
      answer: 'swimming',
      accepted: ['swimming'],
      explanation: 'enjoy는 동명사를 목적어로 취하며 swim은 m을 한 번 더 써서 swimming이 됩니다.'
    }
  ];

  let deck = [];
  let lastSubId = null;

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function toQuestionObj(raw) {
    const completed = raw.sentence.replace('_______', raw.answer);
    return {
      isHistorySubjective: true,
      isSubjective: true,
      subId: raw.subId,
      unit: raw.unit,
      tag: raw.tag,
      prompt: raw.prompt,
      sentence: raw.sentence,
      translation: raw.translation,
      clue: raw.clue,
      verbSummary: `${completed} — ${raw.explanation}`,
      fields: [
        {
          key: 'ans',
          label: '영어 정답 입력',
          placeholder: '영어 단어/표현 입력',
          expectedDisplay: raw.answer,
          accepted: raw.accepted.map(norm)
        }
      ]
    };
  }

  function pickQuestion() {
    if (deck.length === 0) {
      deck = shuffle(HISTORY_SUBJECTIVE_DB);
      if (deck.length > 1 && lastSubId && deck[deck.length - 1].subId === lastSubId) {
        const swapIdx = 0;
        const tmp = deck[swapIdx];
        deck[swapIdx] = deck[deck.length - 1];
        deck[deck.length - 1] = tmp;
      }
    }
    const raw = deck.pop();
    lastSubId = raw.subId;
    return toQuestionObj(raw);
  }

  function renderQuestionCardHTML(q) {
    if (!q) return '';
    const revengeBadge = q.isRevenge ? '<span class="iv-revenge-badge">🔁 오답 복수전</span>' : '';
    const sentenceHtml = esc(q.sentence).replace(
      '_______',
      '<span class="hs-blank-pill">?</span>'
    );
    return `
      <div class="iv-card hs-card">
        <div class="iv-header">
          <span class="iv-mode-badge is-sub">✍️ ${esc(q.tag || '서술형')}</span>
          ${revengeBadge}
          <span class="iv-task-text">${esc(q.prompt)}</span>
        </div>
        <div class="hs-sentence">${sentenceHtml}</div>
        <div class="hs-meta-row">
          <span class="hs-translation">💬 ${esc(q.translation)}</span>
          ${q.clue ? `<span class="hs-clue">${esc(q.clue)}</span>` : ''}
        </div>
      </div>
    `;
  }

  global.HistorySubjectiveQuiz = {
    DB: HISTORY_SUBJECTIVE_DB,
    pickQuestion,
    renderQuestionCardHTML
  };
})(typeof window !== 'undefined' ? window : globalThis);
