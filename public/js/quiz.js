/**
 * Quiz Manager for Soongsil Open World RPG — Season 1
 * - 목재(gather_wood): 1~4단원(L1~L4) 통합 출제 (225문항 비복원 셔플 덱)
 * - 허브(gather_herb): 1단원(L1) 문제 출제 (60문항 비복원 셔플 덱)
 * - 개나리(gather_forsythia): 2단원(L2) 문제 출제 (55문항 비복원 셔플 덱)
 * - 교목 은행나무(gather_ginkgo): 3단원(L3) 문제 출제 (55문항 비복원 셔플 덱)
 * - 교탁(teacher_desk): 4단원(L4) 문제 출제 (55문항 비복원 셔플 덱, 골드 2배)
 * - 객관식 4지선다 보기는 매 출제 시마다 Fisher-Yates 셔플로 무작위 배치
 * - 드랍 테이블 및 확률은 화면에 노출하지 않음
 */

window.ECONOMY_CONFIG = {
  minGold: 1,
  maxGold: 3,
  baseExp: 5,
  itemDropRatePercent: 25, // 기본 드랍률: 15% -> 25% (+10% 상향)
  dropAmount: 1,
  spotDropRates: {
    gather_wood: 45, // 목재: 35% -> 45% (+10% 상향)
    gather_herb: 35, // 허브: 25% -> 35% (+10% 상향)
    gather_forsythia: 20, // 개나리: 10% -> 20% (+10% 상향)
    gather_ginkgo: 17 // 교목 은행나무: 7% -> 17% (+10% 상향)
  }
};

window.formatQuizQuestionHTML = function(rawText) {
  const str = String(rawText == null ? '' : rawText).trim();
  if (!str) return '';
  const esc = (s) => String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  const formatInline = (s) => {
    let out = esc(s).replace(/_{3,}/g, '<span class="qq-blank" aria-label="빈칸">?</span>');
    if (str.includes('밑줄')) {
      out = out.replace(/\[([^\]]+)\]/g, '<u class="qq-underline" style="text-decoration:underline;text-decoration-color:#facc15;text-underline-offset:4px;text-decoration-thickness:2px;color:#fef08a;font-weight:800;">$1</u>');
    }
    return out;
  };
  const stripOuterQuotes = (s) => {
    const t = s.trim();
    if (t.length >= 2 && ((t[0] === "'" && t[t.length - 1] === "'") || (t[0] === '"' && t[t.length - 1] === '"'))) {
      return t.slice(1, -1);
    }
    return t;
  };
  const extractTrailingTranslation = (s) => {
    const m = s.match(/\s*\(([가-힣][^()]{1,})\)\s*$/);
    if (!m) return { body: s.trim(), trans: '' };
    return {
      body: s.slice(0, m.index).trim(),
      trans: m[1].trim()
    };
  };

  const lines = str.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length >= 2) {
    const first = lines[0];
    const isSpeakerFirst = /^([A-Za-z가-힣0-9]{1,12}):\s+/.test(first);
    const hasKoreanPrompt = /[가-힣]/.test(first) && !isSpeakerFirst;
    const promptText = hasKoreanPrompt ? first : '';
    const bodyLines = hasKoreanPrompt ? lines.slice(1) : lines;

    let transText = '';
    const lastIdx = bodyLines.length - 1;
    if (lastIdx >= 0) {
      const parsedLast = extractTrailingTranslation(bodyLines[lastIdx]);
      if (parsedLast.trans) {
        bodyLines[lastIdx] = parsedLast.body;
        transText = parsedLast.trans;
      }
    }

    const isDialogue = bodyLines.length >= 2 && bodyLines.every(l => /^([A-Za-z가-힣0-9]{1,12}):\s*/.test(l));
    let passageHtml = '';
    if (isDialogue) {
      passageHtml = bodyLines.map(l => {
        const dm = l.match(/^([A-Za-z가-힣0-9]{1,12}):\s*(.*)$/);
        if (!dm) return `<div>${formatInline(l)}</div>`;
        const speaker = esc(dm[1]);
        const spoken = formatInline(stripOuterQuotes(dm[2]));
        return `<div class="qq-dialogue-line"><span class="qq-speaker">${speaker}</span><span class="qq-dialogue-text">${spoken}</span></div>`;
      }).join('');
    } else {
      passageHtml = bodyLines.map(l => formatInline(stripOuterQuotes(l))).join('<br>');
    }

    let html = '';
    if (promptText) html += `<div class="qq-prompt">${formatInline(promptText)}</div>`;
    if (passageHtml) html += `<div class="qq-passage">${passageHtml}</div>`;
    if (transText) html += `<div class="qq-translation">💬 ${esc(transText)}</div>`;
    return html || `<div class="qq-single">${formatInline(str)}</div>`;
  }

  const singleParsed = extractTrailingTranslation(str);
  let html = `<div class="qq-single">${formatInline(stripOuterQuotes(singleParsed.body))}</div>`;
  if (singleParsed.trans) {
    html += `<div class="qq-translation">💬 ${esc(singleParsed.trans)}</div>`;
  }
  return html;
};

const ITEM_ICON_MAP = {
  item_wood: '🪵',
  item_herb: '🌿',
  item_forsythia: '🌼',
  item_ginkgo: '🍂',
  item_basketball_leather: '🏀',
  equip_leather_armor: '🥋',
  item_hp_potion: '🧪',
  item_red_potion: '🍷',
  item_orange_potion: '🧪',
  item_boss_leather: '🥋',
  item_bronze_heart: '❤️‍🔥',
  item_revive_scroll: '📜'
};

// ========================================================
// 1학년 4반 후니후니 선생님의 도덕 & 비트 20문항 문제은행
// ========================================================
window.MORAL_DRUM_QUESTIONS = [
  {
    id: "q_moral_1",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "4단원 본문 이야기에서 백성들이 굶주리는데도 쌀을 곳간에 쌓아두고 나누지 않은 왕의 성격으로 알맞은 영어 단어는?\n\"Long ago, there lived a _______ king. He didn't share his rice with his people.\"",
    options: ["kind", "greedy", "honest", "polite"],
    answer: "greedy",
    explanation: "백성들에게 쌀을 나누지 않은 이기적인 왕이므로 '탐욕스러운, 욕심 많은'을 뜻하는 greedy가 알맞습니다."
  },
  {
    id: "q_moral_2",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "떨어진 쌀을 바구니에 담아 정직하게 왕에게 돌려준 라니에게 왕이 감탄하며 한 말입니다. 빈칸에 알맞은 말은?\n\"_______ honest you are! I want to reward you.\"",
    options: ["Where", "What", "How", "When"],
    answer: "How",
    explanation: "How + 형용사(honest) + 주어(you) + 동사(are)! 감탄문 공식입니다."
  },
  {
    id: "q_moral_3",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "지혜롭게 쌀 한 톨을 30일 동안 두 배씩 늘려 백성들을 구한 라니를 칭찬하는 감탄문입니다. 빈칸에 알맞은 말은?\n\"_______ a wise girl Rani was!\"",
    options: ["What", "How", "Why", "Who"],
    answer: "What",
    explanation: "What + a/an + 형용사(wise) + 명사(girl) + 주어 + 동사! 감탄문 공식입니다."
  },
  {
    id: "q_moral_4",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "자신의 욕심을 반성한 왕이 마침내 백성들과 쌀을 나누었습니다. 빈칸에 알맞은 과거형 동사는?\n\"The king learned a lesson and _______ his rice with everyone.\"",
    options: ["share", "shares", "shared", "sharing"],
    answer: "shared",
    explanation: "과거 사실을 서술하는 문맥이므로 규칙 과거형 동사 shared가 알맞습니다."
  },
  {
    id: "q_moral_5",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "라니의 이야기에서 우리가 배울 수 있는 도덕적 교훈으로 가장 알맞은 영어 속담은?",
    options: ["Sharing brings true happiness.", "Money is everything.", "Never trust anyone.", "Keep all things for yourself."],
    answer: "Sharing brings true happiness.",
    explanation: "4단원 본문이 전하는 핵심 도덕 가치는 나눔이 가져다주는 진정한 행복입니다."
  },
  {
    id: "q_moral_6",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "복도를 걷다가 친구가 실수로 교과서와 필통을 와르르 쏟았습니다. 도덕적으로 가장 올바른 나의 행동과 영어 표현은?",
    options: ["I will laugh at him loudly.", "I will help him pick up the books.", "I will run away fast.", "I will kick the pencil case."],
    answer: "I will help him pick up the books.",
    explanation: "곤경에 처한 친구를 따뜻하게 돕는 배려의 표현이 정답입니다."
  },
  {
    id: "q_moral_7",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "시험 시간, 옆자리 친구가 쪽지로 답을 알려달라고 합니다. 도덕적으로 정직하게 대처하는 올바른 말은?",
    options: ["I will say no and solve my test honestly.", "I will give him all the answers.", "I will ask the teacher for answers.", "I will tear up my test paper."],
    answer: "I will say no and solve my test honestly.",
    explanation: "정직(Honesty)은 부정행위를 거절하고 공정하게 임하는 태도입니다."
  },
  {
    id: "q_moral_8",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "운동장에서 주인이 없는 잃어버린 지갑을 발견했습니다. 도덕적으로 가장 올바른 행동은?",
    options: ["I will take the money inside.", "I will hide it under the grass.", "I will bring it to the teacher.", "I will throw it in the trash bin."],
    answer: "I will bring it to the teacher.",
    explanation: "습득물은 즉시 선생님이나 교무실로 전달하는 것이 바른 인성입니다."
  },
  {
    id: "q_moral_9",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "방과 후 교실에서 혼자 땀 흘리며 힘들게 청소하는 친구를 보았을 때, 도덕적으로 가장 알맞은 말은?",
    options: ["Let's clean the classroom together!", "Clean faster, my friend!", "It's not my job, bye!", "Make the floor dirty!"],
    answer: "Let's clean the classroom together!",
    explanation: "협동과 배려의 마음으로 함께 돕는 표현입니다."
  },
  {
    id: "q_moral_10",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "친구와 사소한 일로 오해가 생겨 다투었습니다. 화해를 위해 먼저 용기를 내어 할 수 있는 말은?",
    options: ["It's all your fault!", "I will never talk to you again.", "I'm sorry. Let's listen to each other.", "You must give me your snacks."],
    answer: "I'm sorry. Let's listen to each other.",
    explanation: "자신의 잘못을 인정하고 경청하며 평화롭게 화해하는 올바른 태도입니다."
  },
  {
    id: "q_moral_11",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "\"정직은 최고의 정책이다(가장 좋은 방책이다).\"라는 유명한 명언입니다. 빈칸에 알맞은 단어는?\n\"_______ is the best policy.\"",
    options: ["Anger", "Honesty", "Laziness", "Jealousy"],
    answer: "Honesty",
    explanation: "정직의 중요성을 강조하는 세계적인 명언 속 핵심 어휘는 Honesty입니다."
  },
  {
    id: "q_moral_12",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "선생님과 친구들을 서로 아끼고 '존중'해야 함을 나타내는 문장입니다. 빈칸에 알맞은 단어는?\n\"We should always _______ our teachers and friends.\"",
    options: ["respect", "ignore", "tease", "fight"],
    answer: "respect",
    explanation: "상대를 존중하고 공경함을 뜻하는 도덕 필수 어휘는 respect입니다."
  },
  {
    id: "q_moral_13",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "자신이 맡은 역할과 행동에 대해 '책임'을 져야 한다는 문장입니다. 빈칸에 알맞은 말은?\n\"Take _______ for your actions.\"",
    options: ["holiday", "responsibility", "excuse", "lie"],
    answer: "responsibility",
    explanation: "Take responsibility for ~는 '~에 책임을 지다'라는 표현입니다."
  },
  {
    id: "q_moral_14",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "작은 '친절' 하나도 결코 헛되지 않는다는 명언입니다. 빈칸에 알맞은 단어는?\n\"No act of _______, no matter how small, is ever wasted.\"",
    options: ["cruelty", "sadness", "kindness", "hurry"],
    answer: "kindness",
    explanation: "이솝 우화의 유명한 교훈으로 kindness(친절)가 정답입니다."
  },
  {
    id: "q_moral_15",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "모든 사람을 편견 없이 공평하고 '정의'롭게 대해야 함을 나타내는 단어는?\n\"A good society needs fairness and _______.\"",
    options: ["justice", "greed", "violence", "darkness"],
    answer: "justice",
    explanation: "사회적 미덕인 공정과 정의를 뜻하는 어휘는 justice입니다."
  },
  {
    id: "q_moral_16",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "남에게 대접받고 싶은 대로 남을 대하라는 도덕의 원칙인 '황금률(Golden Rule)' 명언의 빈칸은?\n\"Treat others as you want to be _______.\"",
    options: ["treated", "pushed", "blamed", "forgotten"],
    answer: "treated",
    explanation: "Treat others as you want to be treated는 도덕의 황금률입니다."
  },
  {
    id: "q_moral_17",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "말만 앞세우기보다 실천과 '행동'이 훨씬 더 중요하다는 4단원 지혜의 명언은?\n\"Actions speak _______ than words.\"",
    options: ["softer", "louder", "slower", "worse"],
    answer: "louder",
    explanation: "Actions speak louder than words 속담입니다."
  },
  {
    id: "q_moral_18",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "혼자 가면 빨리 가지만, 친구와 '함께' 가면 멀리 간다는 지혜 격언입니다. 빈칸에 알맞은 단어는?\n\"If you want to go fast, go alone. If you want to go far, go _______.\"",
    options: ["together", "back", "late", "nowhere"],
    answer: "together",
    explanation: "협동과 연대의 가치를 담은 명언으로 together가 알맞습니다."
  },
  {
    id: "q_moral_19",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "실패를 두려워하지 않고 배움으로 삼는 마음에 관한 명언입니다. 빈칸에 알맞은 단어는?\n\"Failure is simply the opportunity to begin again with more _______.\"",
    options: ["wisdom", "fear", "tears", "silence"],
    answer: "wisdom",
    explanation: "4단원 핵심 테마인 wisdom(지혜)을 배움의 과정과 연결한 명언입니다."
  },
  {
    id: "q_moral_20",
    grade: 1,
    unit: "4단원 (Words of Wisdom)",
    question: "1학년 4반 드럼 치는 도덕쌤이 학생들에게 강조하는 인생의 락스피릿 명언입니다! 빈칸에 알맞은 말은?\n\"Life is like rhythm. Live in _______ with everyone around you!\"",
    options: ["conflict", "harmony", "chaos", "noise"],
    answer: "harmony",
    explanation: "음악의 비트와 인성의 도덕을 관통하는 핵심 단어인 harmony(조화)가 정답입니다."
  }
];

const BASIC_GRIND_POOL = [
  { item: 'item_wood', name: '단단한 목재', icon: '🪵' },
  { item: 'item_herb', name: '향긋한 허브', icon: '🌿' },
  { item: 'item_forsythia', name: '노란 개나리 꽃잎', icon: '🌼' },
  { item: 'item_ginkgo', name: '황금 은행잎', icon: '🍂' }
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

window.ListeningTTS = {
  _voices: [],
  _activeUtter: null,
  _voicesBound: false,
  _ensureVoicesListener() {
    if (this._voicesBound || !('speechSynthesis' in window)) return;
    this._voicesBound = true;
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices() || [];
        if (list.length) this._voices = list;
      } catch (e) {}
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
    } catch (e) {}
  },
  _pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    this._ensureVoicesListener();
    const all = (this._voices && this._voices.length) ? this._voices : (window.speechSynthesis.getVoices() || []);
    if (!all.length) return null;
    const rank = (v) => {
      const l = (v.lang || '').toLowerCase();
      if (!l.startsWith('en')) return -1;
      const n = (v.name || '').toLowerCase();
      let score = l === 'en-us' ? 40 : 15;
      if (n.includes('natural') || n.includes('neural')) score += 50;
      if (n.includes('google us english') || n.includes('aria') || n.includes('jenny') || n.includes('guy')) score += 40;
      if (n.includes('microsoft') || n.includes('samantha') || n.includes('david') || n.includes('zira')) score += 20;
      return score;
    };
    const best = all
      .map(v => ({ v, s: rank(v) }))
      .filter(x => x.s >= 0)
      .sort((a, b) => b.s - a.s);
    return best[0] ? best[0].v : null;
  },
  stop() {
    if (this._autoPlayTimer) {
      clearTimeout(this._autoPlayTimer);
      this._autoPlayTimer = null;
    }
    if (this._speakDelayTimer) {
      clearTimeout(this._speakDelayTimer);
      this._speakDelayTimer = null;
    }
    this._activeUtter = null;
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) {}
  },
  speak(text, rate = 1.0, onStatus = null) {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      if (onStatus) onStatus('⚠️ 이 브라우저는 음성 재생을 지원하지 않습니다.');
      return;
    }
    try {
      if (this._speakDelayTimer) {
        clearTimeout(this._speakDelayTimer);
        this._speakDelayTimer = null;
      }
      const wasBusy = !!(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'en-US';
      utter.rate = rate;
      utter.pitch = 1.0;
      const v = this._pickVoice();
      if (v) {
        utter.voice = v;
        utter.lang = v.lang || 'en-US';
      }
      utter.onstart = () => {
        if (onStatus) onStatus(rate < 1 ? '🐢 천천히 발음 재생 중...' : '🔊 원어민 발음 재생 중...');
      };
      utter.onend = () => {
        if (this._activeUtter === utter) this._activeUtter = null;
        if (onStatus) onStatus('재생 완료 (버튼을 눌러 다시 듣기)');
      };
      utter.onerror = () => {
        if (this._activeUtter === utter) this._activeUtter = null;
        if (onStatus) onStatus('버튼을 눌러 다시 들어보세요');
      };
      this._activeUtter = utter;
      if (wasBusy) {
        this._speakDelayTimer = setTimeout(() => {
          this._speakDelayTimer = null;
          if (this._activeUtter === utter) window.speechSynthesis.speak(utter);
        }, 40);
      } else {
        window.speechSynthesis.speak(utter);
      }
    } catch (e) {
      if (onStatus) onStatus('음성 재생 오류');
    }
  },
  hideBar(el) {
    this.stop();
    if (this._autoPlayTimer) {
      clearTimeout(this._autoPlayTimer);
      this._autoPlayTimer = null;
    }
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('pronounce-mode', 'pronounce-pending', 'craft-tts-bar');
    el.innerHTML = '';
  },
  _cleanAnswerForSpeech(ans) {
    let s = String(ans || '').trim();
    if (!s || !/[A-Za-z]/.test(s)) return '';
    s = s.replace(/\([A-C]\)\s*/g, '');
    s = s.replace(/\([^)]*[가-힣][^)]*\)/g, '');
    s = s.replace(/\s*[-—–]\s*[가-힣][^A-Za-z]*$/g, '');
    s = s.replace(/[가-힣]+/g, ' ');
    s = s.replace(/[①②③④⑤•➔→]/g, ' ');
    s = s.replace(/\s*—\s*/g, ', ').replace(/\s*\/\s*/g, ', ');
    s = s.replace(/\s+/g, ' ').replace(/^[\s,.;:\-']+/, '').replace(/[\s,\-]+$/, '').trim();
    return /[A-Za-z]/.test(s) ? s : '';
  },
  _fillBlanksWithAnswer(text, answerRaw) {
    const ans = this._cleanAnswerForSpeech(answerRaw);
    if (!ans) return text;
    const blankGroups = text.match(/_{2,}(?:\s+_{2,})*/g) || [];
    if (blankGroups.length === 0) return text;
    if (blankGroups.length === 1) {
      return text.replace(/_{2,}(?:\s+_{2,})*/, ans);
    }
    const sepParts = String(answerRaw || '')
      .split(/\s*(?:\/|—|–|\s-\s|,)\s*/)
      .map(p => this._cleanAnswerForSpeech(p))
      .filter(Boolean);
    if (sepParts.length === blankGroups.length) {
      let i = 0;
      return text.replace(/_{2,}(?:\s+_{2,})*/g, () => sepParts[i++] || ans);
    }
    return text.replace(/_{2,}(?:\s+_{2,})*/g, ans);
  },
  _stripQuotes(s) {
    return String(s || '').trim().replace(/^['"]+|['"]+$/g, '').trim();
  },
  extractEnglishText(q, opts = {}) {
    if (!q) return '';
    const revealAnswer = !!opts.revealAnswer;
    if (q.audioText && String(q.audioText).trim()) {
      return String(q.audioText).trim();
    }
    const rawQ = String(q.question || '');
    const cleanAns = this._cleanAnswerForSpeech(q.answer);
    const lines = rawQ.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    const engChunks = [];
    for (const line of lines) {
      let l = line.replace(/\([^)]*[가-힣][^)]*\)/g, '').trim();
      if (/[➔→]/.test(l)) {
        const parts = l.split(/[➔→]/).map(p => this._stripQuotes(p)).filter(Boolean);
        const engParts = parts.filter(p => /[A-Za-z]{2,}/.test(p) && !/[가-힣]/.test(p));
        if (engParts.length > 0) {
          l = revealAnswer ? engParts[engParts.length - 1] : engParts.join(' ');
        } else {
          l = parts[parts.length - 1] || '';
        }
      }

      const koCount = (l.match(/[가-힣]/g) || []).length;
      const enCount = (l.match(/[A-Za-z]/g) || []).length;

      if (koCount > 0 && enCount > 0) {
        const quoted = [];
        const qRegex = /'([^']*?[A-Za-z][^']*?)'|"([^"]*?[A-Za-z][^"]*?)"/g;
        let m;
        while ((m = qRegex.exec(l)) !== null) {
          const seg = (m[1] || m[2] || '').trim();
          if (/[A-Za-z]{2,}/.test(seg) && !/[가-힣]/.test(seg)) {
            quoted.push(seg);
          }
        }
        if (quoted.length > 0) engChunks.push(quoted.join(' '));
        continue;
      }

      if (enCount >= 2 && koCount === 0) {
        engChunks.push(this._stripQuotes(l));
      }
    }

    let text = engChunks.join(' ').trim();
    text = text
      .replace(/\([A-C]\)\s*/g, '')
      .replace(/\(\s*[A-Za-z][A-Za-z\s\/,'-]{0,28}\s*\)/g, '')
      .replace(/[①②③④⑤•]/g, ' ')
      .replace(/(?:^|\s)[A-Za-z]{1,12}\s*:\s*/g, ' ')
      .replace(/\[([^\]]+)\]/g, '$1')
      .replace(/^['"\s]+|['"\s]+$/g, '')
      .replace(/(^|\s)['"](?=[A-Za-z_])/g, '$1')
      .replace(/([A-Za-z0-9.!?])['"](?=\s|$)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

    const hasBlank = /_{2,}/.test(text);
    if (hasBlank) {
      if (revealAnswer && cleanAns) {
        text = this._fillBlanksWithAnswer(text, q.answer);
      } else {
        text = text.replace(/_{2,}(?:\s+_{2,})*/g, 'blank');
      }
    } else if (text) {
      if (revealAnswer && cleanAns && !text.toLowerCase().includes(cleanAns.toLowerCase())) {
        if (/[.!?]$/.test(cleanAns)) {
          text = cleanAns;
        } else if (cleanAns.length <= 28) {
          text = `${cleanAns}. ${text}`;
        }
      }
    } else if (revealAnswer && cleanAns) {
      text = cleanAns;
    }

    text = text.replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim();
    return /[A-Za-z]/.test(text) ? text : '';
  },
  mountBar(el, q, autoPlay = true) {
    if (!el || !q || !q.isListening) {
      this.hideBar(el);
      return;
    }
    el.classList.remove('hidden', 'pronounce-mode', 'pronounce-pending', 'craft-tts-bar');
    const typeLabel = q.listeningType === 'sentence' ? '문장 듣기' : '단어 듣기';
    el.innerHTML = `
      <div class="listening-bar-top">
        <span class="listening-badge">🎧 리스닝 보너스 (${typeLabel})</span>
        <span class="listening-bonus-pill">✨ 정답 시 EXP · 골드 1.2배</span>
      </div>
      <div class="listening-btn-row">
        <button type="button" class="btn-listen-play">🔊 듣기 (1.0x)</button>
        <button type="button" class="btn-listen-slow">🐢 천천히 (0.75x)</button>
        <span class="listening-status">음성 준비 중...</span>
      </div>
    `;
    const statusEl = el.querySelector('.listening-status');
    const setStatus = (msg) => {
      if (statusEl) statusEl.innerText = msg;
    };
    const btnPlay = el.querySelector('.btn-listen-play');
    const btnSlow = el.querySelector('.btn-listen-slow');
    const speakText = q.audioText || '';
    if (btnPlay) btnPlay.addEventListener('click', () => this.speak(speakText, 1.0, setStatus));
    if (btnSlow) btnSlow.addEventListener('click', () => this.speak(speakText, 0.75, setStatus));
    if (this._autoPlayTimer) {
      clearTimeout(this._autoPlayTimer);
      this._autoPlayTimer = null;
    }
    if (autoPlay && speakText) {
      this._autoPlayTimer = setTimeout(() => {
        this._autoPlayTimer = null;
        if (!el.classList.contains('hidden')) {
          this.speak(speakText, 1.0, setStatus);
        }
      }, 180);
    } else {
      setStatus('🔊 듣기 버튼을 눌러주세요');
    }
  },
  mountTextBar(el, text, opts = {}) {
    if (!el) return;
    if (this._autoPlayTimer) {
      clearTimeout(this._autoPlayTimer);
      this._autoPlayTimer = null;
    }
    el.classList.remove('craft-tts-bar');
    if (!text) {
      if (opts.pendingMessage) {
        el.classList.remove('hidden');
        el.classList.add('pronounce-mode', 'pronounce-pending');
        if (opts.extraClass) el.classList.add(opts.extraClass);
        el.innerHTML = `<div class="listening-btn-row"><span class="listening-status">🔊 ${opts.pendingMessage}</span></div>`;
      } else {
        this.hideBar(el);
      }
      return;
    }
    el.classList.remove('hidden', 'pronounce-pending');
    el.classList.add('pronounce-mode');
    if (opts.extraClass) el.classList.add(opts.extraClass);
    const playLabel = opts.playLabel || '발음 듣기 (1.0x)';
    const slowLabel = opts.slowLabel || '천천히 (0.75x)';
    const hintText = opts.hint || '';
    el.innerHTML = `
      <div class="listening-btn-row">
        <button type="button" class="btn-listen-play">🔊 ${playLabel}</button>
        <button type="button" class="btn-listen-slow">🐢 ${slowLabel}</button>
        ${hintText ? `<span class="listening-status">${hintText}</span>` : '<span class="listening-status"></span>'}
      </div>
    `;
    const statusEl = el.querySelector('.listening-status');
    const setStatus = (msg) => {
      if (statusEl) statusEl.innerText = msg;
    };
    const btnPlay = el.querySelector('.btn-listen-play');
    const btnSlow = el.querySelector('.btn-listen-slow');
    if (btnPlay) {
      btnPlay.addEventListener('click', (e) => {
        e.stopPropagation();
        this.speak(text, 1.0, setStatus);
      });
    }
    if (btnSlow) {
      btnSlow.addEventListener('click', (e) => {
        e.stopPropagation();
        this.speak(text, 0.75, setStatus);
      });
    }
  },
  mountPronunciationBar(el, q, { revealAnswer = false } = {}) {
    if (!el || !q) {
      this.hideBar(el);
      return;
    }
    if (q.isListening) {
      this.mountBar(el, q, !revealAnswer);
      return;
    }
    const text = this.extractEnglishText(q, { revealAnswer });
    if (!text) {
      if (!revealAnswer && this.extractEnglishText(q, { revealAnswer: true })) {
        this.mountTextBar(el, '', { pendingMessage: '정답 선택 후 원어민 발음(🔊)을 들을 수 있어요' });
      } else {
        this.hideBar(el);
      }
      return;
    }
    const hasBlankInQ = /_{2,}/.test(String(q.question || ''));
    const playLabel = revealAnswer
      ? (hasBlankInQ ? '완성 문장 듣기 (1.0x)' : '정답 발음 듣기 (1.0x)')
      : '예문 발음 (1.0x)';
    const hint = revealAnswer
      ? '원어민 발음으로 복습해 보세요'
      : (hasBlankInQ ? '빈칸은 blank로 읽습니다' : '버튼을 눌러 원어민 발음 듣기');
    this.mountTextBar(el, text, { playLabel, slowLabel: '천천히 (0.75x)', hint });
  }
};

class QuizManager {
  constructor() {
    this.questions = [];
    this.unitDecks = {};
    this.listeningDecks = {};
    this.lastQuestionIdByDeck = {};
    this._unansweredBySource = {};
    this.currentQuestion = null;
    this.currentSourceName = '영어 문제';
    this.currentSourceType = 'board';
    this.currentSpotData = null;
    this.playerGrade = 1;

    // DOM Elements
    this.modal = document.getElementById('modal-quiz');
    this.titleEl = document.getElementById('quiz-title');
    this.unitEl = document.getElementById('quiz-unit');
    this.questionEl = document.getElementById('quiz-question');
    this.listeningBarEl = document.getElementById('quiz-listening-bar');
    this.optionsGrid = document.getElementById('quiz-options');
    this.feedbackEl = document.getElementById('quiz-feedback');
    this.feedbackIcon = document.getElementById('feedback-icon');
    this.feedbackText = document.getElementById('feedback-text');
    this.feedbackExp = document.getElementById('feedback-explanation');
    this.btnClose = document.getElementById('btn-close-quiz');
    this.btnNext = document.getElementById('btn-next-quiz');
    this.btnCloseX = document.getElementById('btn-close-quiz-x');
    this.streakBadgeEl = document.getElementById('quiz-streak-badge');
    this.quizStreak = 0;

    if (this.btnClose) {
      this.btnClose.addEventListener('click', () => this.closeQuiz());
    }
    if (this.btnCloseX) {
      this.btnCloseX.addEventListener('click', () => this.closeQuiz());
    }
    if (this.btnNext) {
      this.btnNext.addEventListener('click', () => this.nextQuiz());
    }
  }

  async loadQuestions(grade) {
    this.playerGrade = grade || 1;
    try {
      const res = await fetch(`/api/quiz?grade=${this.playerGrade}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid quiz array');
      this.questions = data;
      this.unitDecks = {};
      this.listeningDecks = {};
      this._unansweredBySource = {};
    } catch (e) {
      console.error('[Quiz] Failed to load questions', e);
    }
  }

  _matchUnitFilter(q, unitFilter) {
    if (!unitFilter) return true;
    if (!q || !q.unit) return false;
    if (Array.isArray(unitFilter)) {
      return unitFilter.some(u => q.unit.includes(u));
    }
    return q.unit.includes(unitFilter);
  }

  /**
   * 단원별 비복원 셔플 덱(Deck)에서 다음 문제를 꺼내어 같은 문제가 연속으로 나오지 않게 보장
   * unitFilter: 단일 문자열 ('1단원', 'L1') 또는 단원 배열 (['1단원', '2단원', '3단원', '4단원'])
   * opts.allowListening: true인 경우 22% 확률로 단어/문장 리스닝 문제 출제
   */
  getRandomQuestion(unitFilter = null, opts = {}) {
    if (!this.questions || this.questions.length === 0) return null;

    let deckKey = 'ALL';
    if (Array.isArray(unitFilter)) {
      deckKey = unitFilter.slice().sort().join(',');
    } else if (unitFilter) {
      deckKey = String(unitFilter);
    }

    const useListening = Boolean(opts && opts.allowListening && Math.random() < 0.22);
    if (useListening) {
      const lPoolAll = this.questions.filter(q => q.isListening && this._matchUnitFilter(q, unitFilter));
      if (lPoolAll.length > 0) {
        const lKey = 'L_' + deckKey;
        if (!this.listeningDecks[lKey] || this.listeningDecks[lKey].length === 0) {
          let lShuffled = shuffleArray(lPoolAll);
          if (lShuffled.length > 1 && this.lastQuestionIdByDeck[lKey] && lShuffled[0].id === this.lastQuestionIdByDeck[lKey]) {
            [lShuffled[0], lShuffled[lShuffled.length - 1]] = [lShuffled[lShuffled.length - 1], lShuffled[0]];
          }
          this.listeningDecks[lKey] = lShuffled;
        }
        const lRaw = this.listeningDecks[lKey].shift();
        this.lastQuestionIdByDeck[lKey] = lRaw.id;
        return {
          ...lRaw,
          options: shuffleArray(lRaw.options || [])
        };
      }
    }

    if (!this.unitDecks[deckKey] || this.unitDecks[deckKey].length === 0) {
      const regularOnly = this.questions.filter(q => !q.isListening);
      let pool = regularOnly.length > 0 ? regularOnly : this.questions;
      if (unitFilter) {
        const filtered = pool.filter(q => this._matchUnitFilter(q, unitFilter));
        if (filtered.length > 0) pool = filtered;
      }
      let shuffled = shuffleArray(pool);
      // 덱을 새로 섞었을 때 직전 마지막 문제와 첫 문제가 겹치면 한 칸 뒤로 스왑
      if (shuffled.length > 1 && this.lastQuestionIdByDeck[deckKey] && shuffled[0].id === this.lastQuestionIdByDeck[deckKey]) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      this.unitDecks[deckKey] = shuffled;
    }

    const rawQ = this.unitDecks[deckKey].shift();
    this.lastQuestionIdByDeck[deckKey] = rawQ.id;

    // 출제할 때마다 객관식 선지 4개를 다시 셔플해서 반환
    return {
      ...rawQ,
      options: shuffleArray(rawQ.options || [])
    };
  }

  getUnitFilterForSource(sourceType) {
    // 목재: 1~4단원
    if (sourceType === 'gather_wood') return ['1단원', '2단원', '3단원', '4단원'];
    // 허브: 1단원
    if (sourceType === 'gather_herb') return '1단원';
    // 개나리: 2단원
    if (sourceType === 'gather_forsythia' || sourceType === 'forsythia') return '2단원';
    // 은행나무: 3단원
    if (sourceType === 'gather_ginkgo' || sourceType === 'ginkgo') return '3단원';
    // 교탁(골드): 4단원
    if (sourceType === 'teacher_desk' || sourceType === 'board') return '4단원';
    // 필드 몬스터
    if (sourceType === 'basketball' || sourceType === 'basketball_monster') return '5단원';
    if (sourceType === 'futsal' || sourceType === 'futsal_monster') return '6단원';
    if (sourceType === 'field_monster') return Math.random() < 0.5 ? '5단원' : '6단원';
    return ['1단원', '2단원', '3단원', '4단원'];
  }

  nextQuiz() {
    if (!this.isHandlingAnswer) return;
    if (this.wrongCooldownUntil && Date.now() < this.wrongCooldownUntil) return;
    if (this.currentSourceType === 'moral_drum') {
      const app = window.MainApp;
      const solvedIds = (app && app.playerData && app.playerData.solvedMoralQuestionIds) || [];
      if (solvedIds.length >= 20) {
        this.closeQuiz();
        if (app && typeof app.openMoralRewardModal === 'function') {
          app.openMoralRewardModal();
        }
        return;
      }
      this.startMoralDrumQuiz();
      return;
    }
    this.triggerQuiz(this.currentSourceName, this.currentSourceType, this.currentSpotData);
  }

  _clearNextCooldownTimer() {
    if (this._nextCooldownTimer) {
      clearTimeout(this._nextCooldownTimer);
      this._nextCooldownTimer = null;
    }
  }

  _renderCooldownClockHTML() {
    return '<span class="battle-cooldown-clock" aria-label="1.5초 대기"><svg width="22" height="22" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#fbbf24" stroke-width="2"></circle><line class="battle-clock-hand" x1="12" y1="12" x2="12" y2="5.2" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"></line><circle cx="12" cy="12" r="1.6" fill="#fde047"></circle></svg></span>';
  }

  showNotice(title, message, icon = '💬') {
    if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
      window.RPGDialog.show(title, message, icon);
    } else {
      alert(message);
    }
  }

  triggerQuiz(sourceName, sourceType = 'board', spotData = null) {
    if (!this.questions || this.questions.length === 0) {
      this.showNotice('퀴즈 안내', '출제 가능한 문제가 없습니다.', '📚');
      return;
    }
    this._clearNextCooldownTimer();

    // 🛑 오답 쿨타임 (1초 광클 방지)
    if (this.wrongCooldownUntil && Date.now() < this.wrongCooldownUntil) {
      const remainMs = this.wrongCooldownUntil - Date.now();
      const remainSec = (remainMs / 1000).toFixed(1);
      if (window.MainApp && window.MainApp.showToast) {
        window.MainApp.showToast(`⏳ 오답 패널티: ${remainSec}초 후 다시 채집할 수 있습니다.`, 'warning');
      }
      return;
    }

    this.isHandlingAnswer = false;
    this.currentSourceName = sourceName || '영어 문제';
    this.currentSourceType = sourceType || 'board';
    this.currentSpotData = spotData || null;

    // 단원별 필터링 (미응답 문제 재사용으로 나가기/재입장 스킵 노가다 차단)
    const pendingKey = this.currentSourceType || 'board';
    let q = this._unansweredBySource[pendingKey];
    if (q) {
      q = { ...q, options: shuffleArray(q.options || []) };
    } else {
      const unitKey = this.getUnitFilterForSource(this.currentSourceType);
      q = this.getRandomQuestion(unitKey, { allowListening: true });
      this._unansweredBySource[pendingKey] = q;
    }
    this.currentQuestion = q;

    // 단원명 및 제목 표시
    this.titleEl.innerText = q.isListening ? `🎧 ${this.currentSourceName} [리스닝]` : this.currentSourceName;
    this.unitEl.innerText = q.unit || `Grade ${q.grade}`;
    if (typeof window.formatQuizQuestionHTML === 'function') {
      this.questionEl.innerHTML = window.formatQuizQuestionHTML(q.question);
    } else {
      this.questionEl.innerText = q.question;
    }
    if (window.ListeningTTS) {
      if (q.isListening) {
        window.ListeningTTS.mountBar(this.listeningBarEl, q, true);
      } else {
        window.ListeningTTS.mountPronunciationBar(this.listeningBarEl, q, { revealAnswer: false });
      }
    }

    this.feedbackEl.classList.add('hidden');
    this.btnClose.classList.remove('hidden');
    this.btnClose.innerText = '나가기';
    if (this.btnNext) {
      this.btnNext.classList.add('hidden');
      this.btnNext.disabled = true;
      this.btnNext.innerText = '다음 문제 ➔';
      this.btnNext.style.opacity = '1';
      this.btnNext.style.cursor = 'pointer';
    }
    this.optionsGrid.innerHTML = '';

    // 0.35초 입력 디바운스: 문제가 나타나자마자 화면 연타로 찍기 방지
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    this.optionsClickable = false;
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      this.optionsClickable = true;
    }, 350);

    const optsList = Array.isArray(q.options) ? q.options : [];
    if (optsList.length === 0) return;
    optsList.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.innerText = opt;
      btn.addEventListener('click', () => {
        if (!this.optionsClickable) return;
        this.handleAnswer(opt, btn);
      });
      this.optionsGrid.appendChild(btn);
    });

    this.modal.classList.remove('hidden');
  }

  startMoralDrumQuiz() {
    if (!window.MORAL_DRUM_QUESTIONS || window.MORAL_DRUM_QUESTIONS.length === 0) {
      this.showNotice('퀴즈 안내', '출제 가능한 1학년 4반 도덕 문제가 없습니다.', '🥁');
      return;
    }

    const app = window.MainApp;
    if (!app || !app.playerData) return;

    if (app.playerData.hasClearedClass704) {
      this.showNotice(
        '🥁 후니후니 선생님',
        `"와우! [${app.playerData.name}] 학생! 넌 이미 20문제를 모두 마스터하고 [🥁 영혼의 드러머] 칭호를 획득했단다! 👏\n\n더 이상 시험을 치를 필요는 없으니 교실 뒤 드럼 세트를 치며 신나게 락스피릿을 즐기렴! 🤘"`,
        '🥁'
      );
      return;
    }

    const solvedIds = app.playerData.solvedMoralQuestionIds || [];
    const remaining = window.MORAL_DRUM_QUESTIONS.filter(q => !solvedIds.includes(q.id));

    if (remaining.length === 0 || solvedIds.length >= 20) {
      if (!app.playerData.hasClearedClass704) {
        if (typeof app.openMoralRewardModal === 'function') {
          app.openMoralRewardModal();
        }
      }
      return;
    }

    // 오답 쿨타임 체크 (1초)
    if (this.wrongCooldownUntil && Date.now() < this.wrongCooldownUntil) {
      const remainMs = this.wrongCooldownUntil - Date.now();
      const remainSec = (remainMs / 1000).toFixed(1);
      if (app.showToast) {
        app.showToast(`⏳ 오답 패널티: ${remainSec}초 후 다시 도전할 수 있습니다.`, 'warning');
      }
      return;
    }

    this.isHandlingAnswer = false;
    this._clearNextCooldownTimer();
    this.currentSourceName = '🥁 1학년 4반 도덕 & 비트 퀴즈';
    this.currentSourceType = 'moral_drum';
    this.currentSpotData = null;

    // 미응답 문제 재사용 (나가기 후 재입장 스킵 방지), 없으면 랜덤 1문항 선택
    const cachedMoral = this._unansweredBySource['moral_drum'];
    const rawQ = (cachedMoral && !solvedIds.includes(cachedMoral.id))
      ? cachedMoral
      : remaining[Math.floor(Math.random() * remaining.length)];
    this._unansweredBySource['moral_drum'] = rawQ;
    this.currentQuestion = {
      ...rawQ,
      options: shuffleArray(rawQ.options || [])
    };

    const solvedCount = solvedIds.length;
    this.titleEl.innerText = this.currentSourceName;
    this.unitEl.innerText = `진행도: ${solvedCount}/20 완파 (${20 - solvedCount}문제 남음) | ${rawQ.unit || '4단원 Words of Wisdom'}`;
    if (typeof window.formatQuizQuestionHTML === 'function') {
      this.questionEl.innerHTML = window.formatQuizQuestionHTML(rawQ.question);
    } else {
      this.questionEl.innerText = rawQ.question;
    }
    if (window.ListeningTTS) {
      window.ListeningTTS.mountPronunciationBar(this.listeningBarEl, this.currentQuestion, { revealAnswer: false });
    }

    this.feedbackEl.classList.add('hidden');
    this.btnClose.classList.remove('hidden');
    this.btnClose.innerText = '나가기';
    if (this.btnNext) {
      this.btnNext.classList.add('hidden');
      this.btnNext.disabled = true;
      this.btnNext.innerText = '다음 문제 ➔';
      this.btnNext.style.opacity = '1';
      this.btnNext.style.cursor = 'pointer';
    }
    this.optionsGrid.innerHTML = '';

    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    this.optionsClickable = false;
    this._debounceTimer = setTimeout(() => {
      this._debounceTimer = null;
      this.optionsClickable = true;
    }, 350);

    this.currentQuestion.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.innerText = opt;
      btn.addEventListener('click', () => {
        if (!this.optionsClickable) return;
        this.handleAnswer(opt, btn);
      });
      this.optionsGrid.appendChild(btn);
    });

    this.modal.classList.remove('hidden');
  }

  resolveTargetDropInfo() {
    const cfg = window.ECONOMY_CONFIG;
    const scoutBonus = 0; // 스카우트 직업 삭제
    if (this.currentSpotData && this.currentSpotData.dropItem) {
      const baseRate = cfg.spotDropRates[this.currentSourceType] || this.currentSpotData.dropRate || cfg.itemDropRatePercent;
      return {
        item: this.currentSpotData.dropItem,
        name: this.currentSpotData.dropName,
        icon: this.currentSpotData.dropIcon || ITEM_ICON_MAP[this.currentSpotData.dropItem] || '📦',
        rate: Math.min(95, baseRate + scoutBonus)
      };
    }

    if (this.currentSourceType === 'gather_wood') {
      return { item: 'item_wood', name: '단단한 목재', icon: '🪵', rate: Math.min(95, (cfg.spotDropRates.gather_wood || 45) + scoutBonus) };
    }
    if (this.currentSourceType === 'gather_herb') {
      return { item: 'item_herb', name: '향긋한 허브', icon: '🌿', rate: Math.min(95, (cfg.spotDropRates.gather_herb || 35) + scoutBonus) };
    }
    if (this.currentSourceType === 'gather_forsythia' || this.currentSourceType === 'forsythia') {
      return { item: 'item_forsythia', name: '노란 개나리 꽃잎', icon: '🌼', rate: Math.min(95, (cfg.spotDropRates.gather_forsythia || 20) + scoutBonus) };
    }
    if (this.currentSourceType === 'gather_ginkgo' || this.currentSourceType === 'ginkgo') {
      return { item: 'item_ginkgo', name: '황금 은행잎', icon: '🍂', rate: Math.min(95, (cfg.spotDropRates.gather_ginkgo || 17) + scoutBonus) };
    }

    const randMat = BASIC_GRIND_POOL[Math.floor(Math.random() * BASIC_GRIND_POOL.length)];
    return {
      item: randMat.item,
      name: randMat.name,
      icon: randMat.icon,
      rate: Math.min(95, (cfg.spotDropRates.board || cfg.itemDropRatePercent || 25) + scoutBonus)
    };
  }

  handleAnswer(selectedOption, buttonEl) {
    if (!this.optionsClickable) return;
    if (this.isHandlingAnswer) return;
    this.isHandlingAnswer = true;
    if (window.ListeningTTS) window.ListeningTTS.stop();

    const isCorrect = (selectedOption === this.currentQuestion.answer);

    const allBtns = this.optionsGrid.querySelectorAll('.quiz-opt-btn');
    allBtns.forEach(b => b.disabled = true);

    // 🥁 1학년 4반 도덕&비트 퀴즈 전용 정답/오답 및 20문제 소거 판정
    if (this.currentSourceType === 'moral_drum') {
      delete this._unansweredBySource['moral_drum'];
      if (isCorrect) {
        this.wrongCooldownUntil = 0;
        this._clearNextCooldownTimer();
        if (this.btnNext) {
          this.btnNext.disabled = false;
          this.btnNext.style.opacity = '1';
          this.btnNext.style.cursor = 'pointer';
        }
        if (window.AudioManager) {
          if (typeof window.AudioManager.playDrumBeat === 'function') {
            window.AudioManager.playDrumBeat();
          } else if (typeof window.AudioManager.playCorrect === 'function') {
            window.AudioManager.playCorrect();
          }
        }
        buttonEl.classList.add('correct');

        const app = window.MainApp;
        if (app && app.playerData) {
          if (!Array.isArray(app.playerData.solvedMoralQuestionIds)) {
            app.playerData.solvedMoralQuestionIds = [];
          }
          if (!app.playerData.solvedMoralQuestionIds.includes(this.currentQuestion.id)) {
            app.playerData.solvedMoralQuestionIds.push(this.currentQuestion.id);
          }
          let moralGold = 50;
          let moralExp = 30;
          if (app.playerData.job === 'researcher' || app.playerData.job === 'scholar') {
            moralExp += Math.round(moralExp * 0.15);
          }
          if (app.playerData.job === 'scientist' || app.playerData.job === 'banker') {
            moralGold += Math.max(1, Math.round(moralGold * 0.10));
          }
          app.addGold(moralGold);
          app.addExp(moralExp);
          app.saveProgress();
        }

        this.quizStreak = (this.quizStreak || 0) + 1;
        this.updateStreakBadge();
        const solvedCount = (app && app.playerData && app.playerData.solvedMoralQuestionIds ? app.playerData.solvedMoralQuestionIds.length : 0);

        if (solvedCount >= 20) {
          this.feedbackIcon.innerText = '🥁';
          this.feedbackText.innerText = '🏆 20문항 전원 정답 달성! 영혼의 드러머 등극!';
          this.feedbackEl.style.borderColor = '#e11d48';
          this.feedbackExp.innerText = `${this.currentQuestion.explanation || ''}\n\n🎉 대단합니다! 후니후니 선생님의 도덕 & 비트 20문제를 모두 맞혔습니다!\n아래 [보상 재료 선택하기] 버튼을 눌러 특별 한정 호칭 [🥁 영혼의 드러머]와 핵심 재료 10개를 수령하세요!`;
          if (this.btnNext) {
            this.btnNext.innerText = '🎁 보상 재료 선택하기 ➔';
          }
        } else {
          this.feedbackIcon.innerText = '🥁';
          this.feedbackText.innerText = `정답입니다! 🥁 [진행도: ${solvedCount}/20 완파]`;
          this.feedbackEl.style.borderColor = '#16a34a';
          this.feedbackExp.innerText = `${this.currentQuestion.explanation || ''}\n\n🪙 골드 +50G, 경험치 +30 EXP 획득!\n(소거 완료: 앞으로 ${20 - solvedCount}문제 남았습니다!)`;
          if (this.btnNext) {
            this.btnNext.innerText = '다음 문제 ➔';
          }
        }
      } else {
        this.quizStreak = 0;
        this.updateStreakBadge();
        const penalty = Math.floor(Math.random() * 2) + 1;
        let currentHp = 100;
        let maxHp = 100;
        const app = window.MainApp;
        if (app) {
          app.takeQuizDamage(penalty);
          if (!this.currentQuestion || (app.playerData && app.playerData.hp <= 0)) return;
          currentHp = app.playerData.hp;
          maxHp = app.playerData.maxHp;
        }
        if (window.AudioManager) {
          window.AudioManager.playWrong();
          setTimeout(() => {
            if (window.AudioManager) window.AudioManager.playHit();
          }, 120);
        }
        buttonEl.classList.add('wrong');
        this.feedbackIcon.innerText = '💔';
        this.feedbackText.innerText = `오답입니다! (체력 -${penalty} HP)`;
        this.feedbackEl.style.borderColor = '#dc2626';

        const expText = this.currentQuestion.explanation ? `\n해설: ${this.currentQuestion.explanation}` : '';
        this.feedbackExp.innerText = `정답: '${this.currentQuestion.answer}'${expText}\n\n⚠️ 오답 패널티: 체력 -${penalty} HP (현재 HP: ${currentHp} / ${maxHp})\n(틀린 문제는 소거되지 않으며 다시 출제됩니다!)`;

        this.wrongCooldownUntil = Date.now() + 1500;
        this._clearNextCooldownTimer();
        if (this.btnNext) {
          this.btnNext.disabled = true;
          this.btnNext.style.opacity = '0.88';
          this.btnNext.style.cursor = 'not-allowed';
          this.btnNext.innerHTML = this._renderCooldownClockHTML();
          this._nextCooldownTimer = setTimeout(() => {
            this._nextCooldownTimer = null;
            this.wrongCooldownUntil = 0;
            if (this.btnNext && !this.modal.classList.contains('hidden')) {
              this.btnNext.disabled = false;
              this.btnNext.style.opacity = '1';
              this.btnNext.style.cursor = 'pointer';
              this.btnNext.innerText = '다음 문제 ➔';
            }
          }, 1500);
        }
      }

      if (window.ListeningTTS && this.currentQuestion && !this.currentQuestion.isListening) {
      window.ListeningTTS.mountPronunciationBar(this.listeningBarEl, this.currentQuestion, { revealAnswer: true });
    }
    this.feedbackEl.classList.remove('hidden');
      this.btnClose.classList.remove('hidden');
      this.btnClose.innerText = '나가기';
      if (this.btnNext) {
        this.btnNext.classList.remove('hidden');
      }
      return;
    }

    delete this._unansweredBySource[this.currentSourceType || 'board'];

    if (isCorrect) {
      this.quizStreak = (this.quizStreak || 0) + 1;
      this.updateStreakBadge();
      this.wrongCooldownUntil = 0;
      this._clearNextCooldownTimer();
      if (this.btnNext) {
        this.btnNext.disabled = false;
        this.btnNext.style.opacity = '1';
        this.btnNext.style.cursor = 'pointer';
        this.btnNext.innerText = '다음 문제 ➔';
      }
      if (window.AudioManager) window.AudioManager.playCorrect();
      buttonEl.classList.add('correct');

      const cfg = window.ECONOMY_CONFIG;
      const isDesk = (this.currentSourceType === 'teacher_desk');
      const isListening = Boolean(this.currentQuestion && this.currentQuestion.isListening);
      const multiplier = isDesk ? 2 : 1; // 💡 교탁 퀴즈: 골드 2배 + EXP 2배 보너스!

      const rawGold = Math.floor(Math.random() * (cfg.maxGold - cfg.minGold + 1)) + cfg.minGold;
      let earnedGold = rawGold * multiplier;
      let earnedExp = cfg.baseExp * multiplier;
      if (isListening) {
        earnedGold = Math.ceil(earnedGold * 1.2);
        earnedExp = Math.round(earnedExp * 1.2);
      }

      // 🌟 진로 직업 패시브 스킬 보너스 적용
      let jobBonusNotice = '';
      if (window.MainApp && window.MainApp.playerData) {
        if (window.MainApp.playerData.job === 'researcher' || window.MainApp.playerData.job === 'scholar') {
          const extraExp = Math.round(earnedExp * 0.15);
          earnedExp += extraExp;
          jobBonusNotice += ' (📚 스칼라: EXP +15% 적용!)';
        }
        if (window.MainApp.playerData.job === 'scientist' || window.MainApp.playerData.job === 'banker') {
          const extraGold = earnedGold > 0 ? Math.max(1, Math.round(earnedGold * 0.10)) : 0;
          earnedGold += extraGold;
          jobBonusNotice += ' (🪙 뱅커: 골드 +10% 적용!)';
        }
      }

      // 🌦️ 실시간 캠퍼스 날씨 보너스 적용
      const cw = window.CampusWeather;
      const wGoldMult = (cw && typeof cw.getGoldMult === 'function') ? cw.getGoldMult() : 1;
      const wExpMult = (cw && typeof cw.getExpMult === 'function') ? cw.getExpMult() : 1;
      if (wGoldMult !== 1) earnedGold = Math.round(earnedGold * wGoldMult);
      if (wExpMult !== 1) earnedExp = Math.round(earnedExp * wExpMult);

      // 📉 저레벨 채집/교탁 구역 과레벨 EXP 감쇠 (골드·재료 드랍은 100% 유지)
      let grindExpScale = 1;
      const grindSources = ['gather_wood', 'gather_herb', 'gather_forsythia', 'gather_ginkgo', 'forsythia', 'ginkgo', 'teacher_desk', 'board'];
      const isTeacherUser = !!(window.MainApp && window.MainApp.playerData && window.MainApp.playerData.isTeacher);
      if (!isTeacherUser && grindSources.includes(this.currentSourceType)) {
        const pLv = (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.level) || 1;
        if (pLv >= 8) grindExpScale = 0.2;
        else if (pLv >= 5) grindExpScale = 0.5;
        if (grindExpScale < 1) {
          earnedExp = Math.max(1, Math.round(earnedExp * grindExpScale));
        }
      }

      const dropInfo = this.resolveTargetDropInfo();
      const roll = Math.random() * 100;
      const isItemDropped = roll < dropInfo.rate;
      let finalDropAmount = cfg.dropAmount;
      let extraMatDropped = false;
      if (isItemDropped && cw && typeof cw.getExtraMaterialChance === 'function') {
        const extraChance = cw.getExtraMaterialChance();
        if (extraChance > 0 && Math.random() < extraChance) {
          finalDropAmount += 1;
          extraMatDropped = true;
        }
      }
      let bonusPotion = null;
      if (cw && typeof cw.getPotionDropChance === 'function' && window.MainApp && typeof window.MainApp.grantWeatherBonusPotion === 'function') {
        const potChance = cw.getPotionDropChance();
        if (potChance > 0 && Math.random() < potChance) {
          bonusPotion = window.MainApp.grantWeatherBonusPotion();
        }
      }

      if (window.MainApp) {
        window.MainApp.addGold(earnedGold);
        window.MainApp.addExp(earnedExp);
        if (isItemDropped) {
          window.MainApp.addItem(dropInfo.item, dropInfo.name, finalDropAmount, dropInfo.icon, {
            type: 'material'
          });
        }
        if (typeof window.MainApp.onQuizSolved === 'function') {
          window.MainApp.onQuizSolved(this.currentSourceType, window.MainApp.engine ? window.MainApp.engine.player.room : '');
        }
      }

      let rewardMsg = isDesk
        ? `⭐ [교탁 퀴즈 보너스: 골드 2배 & EXP 2배!]\n🪙 골드 +${earnedGold}G (2배), 경험치 +${earnedExp} EXP (2배)`
        : `🪙 골드 +${earnedGold}G, 경험치 +${earnedExp} EXP`;
      if (isListening) {
        rewardMsg = `🎧 [리스닝 보너스: EXP · 골드 1.2배!]\n` + rewardMsg;
      }
      if (jobBonusNotice) {
        rewardMsg += `\n💼${jobBonusNotice}`;
      }
      if (cw && (wGoldMult !== 1 || wExpMult !== 1 || extraMatDropped || bonusPotion)) {
        const wMeta = cw.getMeta();
        rewardMsg += `\n${wMeta.icon} [날씨: ${wMeta.name}] 보너스 적용!`;
      }
      if (grindExpScale < 1) {
        rewardMsg += `\n⚠️ [저레벨 구역 EXP ${Math.round(grindExpScale * 100)}% 적용] 상위 구역에서 더 많은 경험치를 얻으세요!`;
      }

      if (isItemDropped) {
        this.feedbackIcon.innerText = '🌟';
        this.feedbackText.innerText = isDesk ? '정답입니다! (교탁 2배 보너스 + 아이템)' : '정답입니다! (아이템 획득)';
        this.feedbackEl.style.borderColor = '#eab308';
        rewardMsg += `\n🎁 아이템 획득: ${dropInfo.icon} ${dropInfo.name} x${finalDropAmount}${extraMatDropped ? ' (날씨 추가 +1!)' : ''}`;
      } else {
        this.feedbackIcon.innerText = isDesk ? '🏆' : '🎉';
        this.feedbackText.innerText = isDesk ? '정답입니다! (골드·EXP 2배 보너스!)' : '정답입니다!';
        this.feedbackEl.style.borderColor = isDesk ? '#eab308' : '#16a34a';
      }
      if (bonusPotion) {
        rewardMsg += `\n🌈 [쌍무지개 행운 드랍!] ${bonusPotion.icon} ${bonusPotion.name} x1 획득!`;
      }

      this.feedbackExp.innerText = `${this.currentQuestion.explanation || ''}\n\n${rewardMsg}`;
    } else {
      this.quizStreak = 0;
      this.updateStreakBadge();
      const penalty = Math.floor(Math.random() * 2) + 1; // 1 or 2 HP penalty
      let currentHp = 100;
      let maxHp = 100;

      if (window.MainApp) {
        window.MainApp.takeQuizDamage(penalty);
        if (!this.currentQuestion || (window.MainApp.playerData && window.MainApp.playerData.hp <= 0)) return;
        currentHp = window.MainApp.playerData.hp;
        maxHp = window.MainApp.playerData.maxHp;
      }

      if (window.AudioManager) {
        window.AudioManager.playWrong();
        setTimeout(() => {
          if (window.AudioManager) window.AudioManager.playHit();
        }, 120);
      }

      buttonEl.classList.add('wrong');
      this.feedbackIcon.innerText = '💔';
      this.feedbackText.innerText = `오답입니다! (체력 -${penalty} HP)`;
      this.feedbackEl.style.borderColor = '#dc2626';

      const expText = this.currentQuestion.explanation ? `\n해설: ${this.currentQuestion.explanation}` : '';
      this.feedbackExp.innerText = `정답: '${this.currentQuestion.answer}'${expText}\n\n⚠️ 오답 패널티: 체력 -${penalty} HP (현재 HP: ${currentHp} / ${maxHp})`;

      // 🛑 틀렸을 때 1.5초간 회전 시계 쿨타임 (광클 방지)
      this.wrongCooldownUntil = Date.now() + 1500;
      this._clearNextCooldownTimer();
      if (this.btnNext) {
        this.btnNext.disabled = true;
        this.btnNext.style.opacity = '0.88';
        this.btnNext.style.cursor = 'not-allowed';
        this.btnNext.innerHTML = this._renderCooldownClockHTML();
        this._nextCooldownTimer = setTimeout(() => {
          this._nextCooldownTimer = null;
          this.wrongCooldownUntil = 0;
          if (this.btnNext && !this.modal.classList.contains('hidden')) {
            this.btnNext.disabled = false;
            this.btnNext.style.opacity = '1';
            this.btnNext.style.cursor = 'pointer';
            this.btnNext.innerText = '다음 문제 ➔';
          }
        }, 1500);
      }
    }

    if (window.ListeningTTS && this.currentQuestion && !this.currentQuestion.isListening) {
      window.ListeningTTS.mountPronunciationBar(this.listeningBarEl, this.currentQuestion, { revealAnswer: true });
    }
    this.feedbackEl.classList.remove('hidden');
    this.btnClose.classList.remove('hidden');
    this.btnClose.innerText = '나가기';
    if (this.btnNext) {
      this.btnNext.classList.remove('hidden');
    }
  }

  updateStreakBadge() {
    if (!this.streakBadgeEl) return;
    const s = this.quizStreak || 0;
    if (s < 1) {
      this.streakBadgeEl.classList.add('hidden');
      this.streakBadgeEl.classList.remove('is-hot');
      return;
    }
    this.streakBadgeEl.textContent = `🔥 ${s}연속 정답`;
    this.streakBadgeEl.classList.remove('hidden');
    this.streakBadgeEl.classList.toggle('is-hot', s >= 3);
  }

  closeQuiz() {
    this.quizStreak = 0;
    this.updateStreakBadge();
    this._clearNextCooldownTimer();
    if (this._debounceTimer) {
      clearTimeout(this._debounceTimer);
      this._debounceTimer = null;
    }
    if (window.ListeningTTS) {
      if (window.ListeningTTS._autoPlayTimer) {
        clearTimeout(window.ListeningTTS._autoPlayTimer);
        window.ListeningTTS._autoPlayTimer = null;
      }
      window.ListeningTTS.hideBar(this.listeningBarEl);
    }
    this.modal.classList.add('hidden');
    this.currentQuestion = null;
    this.isHandlingAnswer = false;
  }
}

window.QuizManager = QuizManager;
