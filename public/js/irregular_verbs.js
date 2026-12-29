// ============================================================================
// ⛰️ 100주년 기념관 언덕길 전용: 2026 숭실중 1학년 겨울방학 불규칙동사 86종
// - 과제1 (A-A-A, A-B-A, A-B-B①) / 과제2 (A-B-B②, A-B-B③) / 과제3 (A-B-C①, A-B-C②)
// - 언덕길 몬스터 3종(5마리): 과제1(26종) / 과제2(24종) / 과제3(36종) 단계별 객관식:주관식 1:1 교차 출제
// - 정상 중간보스(백년의 대리석 수호거상): 86종 전체 주관식 총복습
// ============================================================================
(function (global) {
  'use strict';

  const V = (group, base, past, pp, meaning, trapsPast = [], trapsPp = [], acceptPast = null, acceptPp = null) => ({
    group,
    base,
    past,
    pp,
    meaning,
    trapsPast,
    trapsPp,
    acceptPast: acceptPast || [past],
    acceptPp: acceptPp || [pp]
  });

  const IRREGULAR_VERBS_DB = [
    // Group 1 (mem_mob_hill_1): 과제1 · A-A-A형 (11) + A-B-A형 (3) = 14개
    V(1, 'cost', 'cost', 'cost', '비용이 들다', ['costed', 'cast', 'coast'], ['costed', 'costen', 'cast']),
    V(1, 'cut', 'cut', 'cut', '자르다', ['cutted', 'cat', 'cute'], ['cutted', 'cutten', 'cat']),
    V(1, 'hit', 'hit', 'hit', '치다', ['hitted', 'hat', 'hot'], ['hitted', 'hitten', 'hat']),
    V(1, 'hurt', 'hurt', 'hurt', '아프다', ['hurted', 'hart', 'hurtied'], ['hurted', 'hurten', 'hart']),
    V(1, 'let', 'let', 'let', '하게 하다', ['letted', 'lat', 'lot'], ['letted', 'letten', 'lat']),
    V(1, 'put', 'put', 'put', '놓다', ['putted', 'pat', 'pot'], ['putted', 'putten', 'pat']),
    V(1, 'quit', 'quit', 'quit', '그만두다', ['quitted', 'quat', 'quet'], ['quitted', 'quitten', 'quat']),
    V(1, 'read', 'read', 'read', '읽다', ['readed', 'red', 'rode'], ['readed', 'readen', 'red']),
    V(1, 'set', 'set', 'set', '(해가)지다, 설치하다', ['setted', 'sat', 'sot'], ['setted', 'setten', 'sat']),
    V(1, 'shut', 'shut', 'shut', '닫다', ['shutted', 'shat', 'shot'], ['shutted', 'shutten', 'shot']),
    V(1, 'spread', 'spread', 'spread', '펼치다, 퍼지다', ['spreaded', 'sprad', 'spred'], ['spreaded', 'spreaden', 'sprad']),
    V(1, 'become', 'became', 'become', '되다', ['becomed', 'become', 'becomen'], ['became', 'becomed', 'becomen']),
    V(1, 'come', 'came', 'come', '오다', ['comed', 'come', 'cam'], ['came', 'comed', 'comen']),
    V(1, 'run', 'ran', 'run', '달리다', ['runned', 'run', 'rain'], ['ran', 'runned', 'runnen']),

    // Group 2 (mem_mob_book_2): 과제1 · A-B-B형 ① = 12개
    V(2, 'bring', 'brought', 'brought', '가져오다', ['bringed', 'brang', 'bought'], ['bringed', 'brung', 'bought']),
    V(2, 'build', 'built', 'built', '짓다', ['builded', 'bild', 'bult'], ['builded', 'builden', 'bult']),
    V(2, 'buy', 'bought', 'bought', '사다', ['buyed', 'brought', 'thought'], ['buyed', 'brought', 'boughten']),
    V(2, 'catch', 'caught', 'caught', '붙잡다', ['catched', 'cought', 'taught'], ['catched', 'cought', 'taught']),
    V(2, 'feed', 'fed', 'fed', '먹이를 주다', ['feeded', 'fead', 'fod'], ['feeded', 'fedden', 'fead']),
    V(2, 'feel', 'felt', 'felt', '느끼다', ['feeled', 'fell', 'fellt'], ['feeled', 'fell', 'felten']),
    V(2, 'fight', 'fought', 'fought', '싸우다', ['fighted', 'faught', 'caught'], ['fighted', 'faught', 'foughten']),
    V(2, 'find', 'found', 'found', '발견하다', ['finded', 'founded', 'fand'], ['finded', 'founded', 'founden']),
    V(2, 'get', 'got', 'got', '얻다', ['getted', 'gat', 'get'], ['getted', 'getten', 'gat'], ['got'], ['got', 'gotten']),
    V(2, 'hang', 'hung', 'hung', '걸다', ['hanged', 'hang', 'hong'], ['hanged', 'hangen', 'hong']),
    V(2, 'have', 'had', 'had', '갖다, 먹다', ['haved', 'has', 'hed'], ['haved', 'hadden', 'hed']),
    V(2, 'hear', 'heard', 'heard', '듣다', ['heared', 'heerd', 'hard'], ['heared', 'hearden', 'hard']),

    // Group 3 (mem_mob_magpie_3): 과제2 · A-B-B형 ② = 12개
    V(3, 'hold', 'held', 'held', '들다, 쥐다', ['holded', 'hald', 'hild'], ['holded', 'holden', 'hald']),
    V(3, 'understand', 'understood', 'understood', '이해하다', ['understanded', 'understook', 'understond'], ['understanded', 'understook', 'understanden']),
    V(3, 'keep', 'kept', 'kept', '지키다', ['keeped', 'keep', 'keapt'], ['keeped', 'kepten', 'keapt']),
    V(3, 'lay', 'laid', 'laid', '놓다, 두다, (알을)낳다', ['layed', 'lay', 'lain'], ['layed', 'lain', 'laden']),
    V(3, 'lead', 'led', 'led', '인도하다', ['leaded', 'lead', 'lad'], ['leaded', 'leaden', 'lad']),
    V(3, 'leave', 'left', 'left', '떠나다', ['leaved', 'leaft', 'lift'], ['leaved', 'leaven', 'leaft']),
    V(3, 'lose', 'lost', 'lost', '잃다, 지다', ['losed', 'loosed', 'last'], ['losed', 'loosed', 'losen']),
    V(3, 'make', 'made', 'made', '만들다', ['maked', 'mad', 'maid'], ['maked', 'maden', 'mad']),
    V(3, 'mean', 'meant', 'meant', '의미하다', ['meaned', 'mant', 'meent'], ['meaned', 'meanten', 'mant']),
    V(3, 'meet', 'met', 'met', '만나다', ['meeted', 'meet', 'mat'], ['meeted', 'metten', 'mat']),
    V(3, 'pay', 'paid', 'paid', '지불하다', ['payed', 'pad', 'peid'], ['payed', 'paiden', 'pad']),
    V(3, 'say', 'said', 'said', '말하다', ['sayed', 'sad', 'seid'], ['sayed', 'saiden', 'sad']),

    // Group 4 (mem_mob_knight_4): 과제2 · A-B-B형 ③ = 12개
    V(4, 'sell', 'sold', 'sold', '팔다', ['selled', 'seld', 'sald'], ['selled', 'solden', 'seld']),
    V(4, 'send', 'sent', 'sent', '보내다', ['sended', 'send', 'sand'], ['sended', 'senten', 'sand']),
    V(4, 'sit', 'sat', 'sat', '앉다', ['sitted', 'sit', 'set'], ['sitted', 'sitten', 'set']),
    V(4, 'sleep', 'slept', 'slept', '잠자다', ['sleeped', 'slapt', 'slep'], ['sleeped', 'sleepen', 'slapt']),
    V(4, 'spend', 'spent', 'spent', '(시간)보내다, (돈)쓰다', ['spended', 'spand', 'spend'], ['spended', 'spenten', 'spand']),
    V(4, 'stand', 'stood', 'stood', '일어서다', ['standed', 'stook', 'stond'], ['standed', 'stook', 'standen']),
    V(4, 'shine', 'shone', 'shone', '빛나다', ['shined', 'shane', 'shun'], ['shined', 'shonen', 'shane']),
    V(4, 'shoot', 'shot', 'shot', '(총 등을)쏘다, 촬영하다', ['shooted', 'shat', 'shut'], ['shooted', 'shotten', 'shut']),
    V(4, 'teach', 'taught', 'taught', '가르치다', ['teached', 'thought', 'caught'], ['teached', 'thought', 'caught']),
    V(4, 'tell', 'told', 'told', '말하다', ['telled', 'tald', 'teld'], ['telled', 'tolden', 'tald']),
    V(4, 'think', 'thought', 'thought', '생각하다', ['thinked', 'thank', 'taught'], ['thinked', 'thank', 'taught']),
    V(4, 'win', 'won', 'won', '이기다', ['winned', 'wan', 'win'], ['winned', 'winnen', 'wan']),

    // Group 5 (mem_mob_clock_5): 과제3 · A-B-C형 ① = 18개
    V(5, 'be', 'was, were', 'been', '이다, 있다', ['beed', 'is, are', 'been'], ['beed', 'was', 'were'], ['was', 'were', 'was, were', 'was,were', 'was/were', 'was / were'], ['been']),
    V(5, 'bear', 'bore', 'born', '낳다', ['beared', 'bar', 'born'], ['beared', 'bore', 'boren']),
    V(5, 'begin', 'began', 'begun', '시작하다', ['begined', 'begun', 'begin'], ['begined', 'began', 'begin']),
    V(5, 'bite', 'bit', 'bitten', '(이빨로)물다', ['bited', 'bite', 'bitten'], ['bited', 'bit', 'bittened']),
    V(5, 'blow', 'blew', 'blown', '불다', ['blowed', 'blaw', 'blown'], ['blowed', 'blew', 'blewn']),
    V(5, 'break', 'broke', 'broken', '부수다', ['breaked', 'braked', 'broken'], ['breaked', 'broke', 'broked']),
    V(5, 'choose', 'chose', 'chosen', '선택하다', ['choosed', 'chased', 'chosen'], ['choosed', 'chose', 'chosed']),
    V(5, 'do', 'did', 'done', '하다', ['doed', 'does', 'done'], ['doed', 'did', 'doen']),
    V(5, 'draw', 'drew', 'drawn', '그리다', ['drawed', 'drow', 'drawn'], ['drawed', 'drew', 'drewn']),
    V(5, 'drink', 'drank', 'drunk', '마시다', ['drinked', 'drunk', 'drink'], ['drinked', 'drank', 'drunken']),
    V(5, 'drive', 'drove', 'driven', '운전하다', ['drived', 'drave', 'driven'], ['drived', 'drove', 'droven']),
    V(5, 'eat', 'ate', 'eaten', '먹다', ['eated', 'eat', 'eaten'], ['eated', 'ate', 'aten']),
    V(5, 'fall', 'fell', 'fallen', '떨어지다', ['falled', 'felt', 'fallen'], ['falled', 'fell', 'felten']),
    V(5, 'fly', 'flew', 'flown', '날다', ['flied', 'flaw', 'flown'], ['flied', 'flew', 'flowed']),
    V(5, 'forget', 'forgot', 'forgotten', '잊다', ['forgetted', 'forgat', 'forgotten'], ['forgetted', 'forgot', 'forgetten']),
    V(5, 'give', 'gave', 'given', '주다', ['gived', 'giv', 'given'], ['gived', 'gave', 'gaved']),
    V(5, 'go', 'went', 'gone', '가다', ['goed', 'want', 'gone'], ['goed', 'went', 'goned']),
    V(5, 'grow', 'grew', 'grown', '자라다', ['growed', 'graw', 'grown'], ['growed', 'grew', 'grewn']),

    // Group 6 (mem_mob_lion_elite): 과제3 · A-B-C형 ② = 18개
    V(6, 'hide', 'hid', 'hidden', '숨다', ['hided', 'hade', 'hidden'], ['hided', 'hid', 'hiddened']),
    V(6, 'know', 'knew', 'known', '알다', ['knowed', 'knaw', 'known'], ['knowed', 'knew', 'knawn']),
    V(6, 'lie', 'lay', 'lain', '눕다', ['lied', 'laid', 'lain'], ['lied', 'laid', 'lay']),
    V(6, 'mistake', 'mistook', 'mistaken', '오해하다', ['mistaked', 'mistoak', 'mistaken'], ['mistaked', 'mistook', 'mistooken']),
    V(6, 'ride', 'rode', 'ridden', '타다', ['rided', 'rad', 'ridden'], ['rided', 'rode', 'roden']),
    V(6, 'ring', 'rang', 'rung', '울리다', ['ringed', 'rung', 'ring'], ['ringed', 'rang', 'rungen']),
    V(6, 'rise', 'rose', 'risen', '오르다', ['rised', 'rase', 'risen'], ['rised', 'rose', 'rosen']),
    V(6, 'see', 'saw', 'seen', '보다', ['seed', 'sew', 'seen'], ['seed', 'saw', 'sawed']),
    V(6, 'shake', 'shook', 'shaken', '흔들다', ['shaked', 'shoke', 'shaken'], ['shaked', 'shook', 'shooken']),
    V(6, 'show', 'showed', 'shown', '보여주다', ['shew', 'shaw', 'shown'], ['showed', 'shewn', 'shaw']),
    V(6, 'sing', 'sang', 'sung', '노래하다', ['singed', 'sung', 'sing'], ['singed', 'sang', 'sungen']),
    V(6, 'speak', 'spoke', 'spoken', '말하다', ['speaked', 'spake', 'spoken'], ['speaked', 'spoke', 'spoked']),
    V(6, 'swim', 'swam', 'swum', '수영하다', ['swimmed', 'swum', 'swim'], ['swimmed', 'swam', 'swummen']),
    V(6, 'take', 'took', 'taken', '가지고 가다', ['taked', 'toke', 'taken'], ['taked', 'took', 'tooken']),
    V(6, 'tear', 'tore', 'torn', '찢다, 뜯어지다', ['teared', 'tar', 'torn'], ['teared', 'tore', 'toren']),
    V(6, 'throw', 'threw', 'thrown', '던지다', ['throwed', 'thraw', 'thrown'], ['throwed', 'threw', 'threwn']),
    V(6, 'wear', 'wore', 'worn', '입다', ['weared', 'war', 'worn'], ['weared', 'wore', 'woren']),
    V(6, 'write', 'wrote', 'written', '쓰다', ['writed', 'writ', 'written'], ['writed', 'wrote', 'wroten'])
  ];

  const MOB_TO_STAGE = {
    mem_mob_hill_1: 1,
    mem_mob_hill_2: 1,
    mem_mob_knight_1: 2,
    mem_mob_knight_2: 2,
    mem_mob_lion_elite: 3
  };

  const STAGE_GROUPS = {
    1: [1, 2],
    2: [3, 4],
    3: [5, 6]
  };

  const STAGE_LABELS = {
    1: '과제1 · A-A-A / A-B-A / A-B-B① (26종)',
    2: '과제2 · A-B-B②③ (24종)',
    3: '과제3 · A-B-C (36종)'
  };

  const decks = {};
  const turnParity = {};
  const revengeQueues = {};

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeAns(str) {
    return String(str == null ? '' : str).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function getGroupForMob(mob) {
    const id = typeof mob === 'string' ? mob : (mob && mob.id);
    return MOB_TO_STAGE[id] || null;
  }

  function getStageKey(mob) {
    const stage = getGroupForMob(mob);
    return stage ? `stage_${stage}` : 'all';
  }

  function getStageLabel(mob) {
    const stage = getGroupForMob(mob);
    return stage ? STAGE_LABELS[stage] : '불규칙동사 주관식';
  }

  function drawVerb(key, stageNum) {
    const allowedGroups = stageNum && STAGE_GROUPS[stageNum] ? STAGE_GROUPS[stageNum] : null;
    const pool = allowedGroups
      ? IRREGULAR_VERBS_DB.filter(v => allowedGroups.includes(v.group))
      : IRREGULAR_VERBS_DB;
    if (!decks[key] || decks[key].length === 0) {
      decks[key] = shuffle(pool);
    }
    return decks[key].pop();
  }

  function buildUniqueOptions(correct, candidates, fallbackPool) {
    const opts = [correct];
    const seen = new Set([correct]);
    for (const c of candidates) {
      if (opts.length >= 4) break;
      if (c && !seen.has(c)) {
        seen.add(c);
        opts.push(c);
      }
    }
    if (opts.length < 4 && Array.isArray(fallbackPool)) {
      for (const f of shuffle(fallbackPool)) {
        if (opts.length >= 4) break;
        if (f && !seen.has(f)) {
          seen.add(f);
          opts.push(f);
        }
      }
    }
    return shuffle(opts);
  }

  function buildMc4Question(v) {
    const subtypes = ['past', 'pp', 'pair', 'meaning'];
    const subtype = subtypes[Math.floor(Math.random() * subtypes.length)];
    const verbSummary = `${v.base} - ${v.past} - ${v.pp} (${v.meaning})`;

    if (subtype === 'past') {
      const answer = v.past;
      const fallback = IRREGULAR_VERBS_DB.map(x => x.past);
      const options = buildUniqueOptions(answer, v.trapsPast, fallback);
      return {
        isIrregularVerb: true,
        isSubjective: false,
        format: 'mc4',
        subtype,
        verb: v,
        verbSummary,
        prompt: `'${v.base}' (${v.meaning})의 알맞은 과거형은?`,
        blankCols: ['past'],
        options,
        answer
      };
    }

    if (subtype === 'pp') {
      const answer = v.pp;
      const fallback = IRREGULAR_VERBS_DB.map(x => x.pp);
      const options = buildUniqueOptions(answer, v.trapsPp, fallback);
      return {
        isIrregularVerb: true,
        isSubjective: false,
        format: 'mc4',
        subtype,
        verb: v,
        verbSummary,
        prompt: `'${v.base}' (${v.meaning})의 알맞은 과거분사형은?`,
        blankCols: ['pp'],
        options,
        answer
      };
    }

    if (subtype === 'pair') {
      const answer = `${v.past} - ${v.pp}`;
      const pairCandidates = [];
      for (let i = 0; i < 3; i++) {
        const p = v.trapsPast[i] || v.past;
        const pp = v.trapsPp[i] || v.pp;
        pairCandidates.push(`${p} - ${pp}`);
      }
      if (v.past !== v.pp) {
        pairCandidates.push(`${v.pp} - ${v.past}`);
      }
      const fallback = IRREGULAR_VERBS_DB.map(x => `${x.past} - ${x.pp}`);
      const options = buildUniqueOptions(answer, pairCandidates, fallback);
      return {
        isIrregularVerb: true,
        isSubjective: false,
        format: 'mc4',
        subtype,
        verb: v,
        verbSummary,
        prompt: `'${v.base}' (${v.meaning})의 과거형 - 과거분사형 짝은?`,
        blankCols: ['past', 'pp'],
        options,
        answer
      };
    }

    // meaning
    const answer = v.meaning;
    const sameGroupMeanings = IRREGULAR_VERBS_DB.filter(x => x.base !== v.base).map(x => x.meaning);
    const options = buildUniqueOptions(answer, [], sameGroupMeanings);
    return {
      isIrregularVerb: true,
      isSubjective: false,
      format: 'mc4',
      subtype: 'meaning',
      verb: v,
      verbSummary,
      prompt: `불규칙동사 '${v.base} - ${v.past} - ${v.pp}'의 뜻은?`,
      blankCols: ['meaning'],
      options,
      answer
    };
  }

  function buildSubjectiveQuestion(v) {
    const subtypes = ['past', 'pp', 'pair'];
    const subtype = subtypes[Math.floor(Math.random() * subtypes.length)];
    const verbSummary = `${v.base} - ${v.past} - ${v.pp} (${v.meaning})`;

    if (subtype === 'past') {
      return {
        isIrregularVerb: true,
        isSubjective: true,
        format: 'subjective',
        subtype,
        verb: v,
        verbSummary,
        prompt: `'${v.base}' (${v.meaning})의 과거형을 영어로 입력하세요!`,
        blankCols: ['past'],
        fields: [
          {
            key: 'past',
            label: '과거형',
            placeholder: v.base === 'be' ? 'was 또는 were' : '과거형 영어 철자',
            expectedDisplay: v.past,
            accepted: v.acceptPast.map(normalizeAns)
          }
        ]
      };
    }

    if (subtype === 'pp') {
      return {
        isIrregularVerb: true,
        isSubjective: true,
        format: 'subjective',
        subtype,
        verb: v,
        verbSummary,
        prompt: `'${v.base}' (${v.meaning})의 과거분사형을 영어로 입력하세요!`,
        blankCols: ['pp'],
        fields: [
          {
            key: 'pp',
            label: '과거분사형',
            placeholder: '과거분사 영어 철자',
            expectedDisplay: v.pp,
            accepted: v.acceptPp.map(normalizeAns)
          }
        ]
      };
    }

    return {
      isIrregularVerb: true,
      isSubjective: true,
      format: 'subjective',
      subtype: 'pair',
      verb: v,
      verbSummary,
      prompt: `'${v.base}' (${v.meaning})의 과거형과 과거분사형을 모두 입력하세요!`,
      blankCols: ['past', 'pp'],
      fields: [
        {
          key: 'past',
          label: '과거형',
          placeholder: v.base === 'be' ? 'was 또는 were' : '과거형',
          expectedDisplay: v.past,
          accepted: v.acceptPast.map(normalizeAns)
        },
        {
          key: 'pp',
          label: '과거분사형',
          placeholder: '과거분사형',
          expectedDisplay: v.pp,
          accepted: v.acceptPp.map(normalizeAns)
        }
      ]
    };
  }

  function resetBattleFormat(mobId) {
    const key = getStageKey(mobId);
    turnParity[key] = Math.random() < 0.5 ? 0 : 1;
  }

  function recordResult(mobId, q, isCorrect) {
    const key = getStageKey(mobId);
    if (!key || key === 'all' || !q || !q.verb) return;
    if (!Array.isArray(revengeQueues[key])) {
      revengeQueues[key] = [];
    }
    const baseKey = q.verb.base;
    revengeQueues[key] = revengeQueues[key].filter(entry => entry && entry.verb && entry.verb.base !== baseKey);
    if (!isCorrect) {
      revengeQueues[key].push({ verb: q.verb, dueIn: 2 });
    }
  }

  function pickQuestion({ mobId = 'all', mode = 'mixed' } = {}) {
    const stageNum = getGroupForMob(mobId);
    const key = getStageKey(mobId);
    let verb = null;
    let isRevenge = false;

    if (mode === 'mixed' && key !== 'all' && Array.isArray(revengeQueues[key]) && revengeQueues[key].length > 0) {
      revengeQueues[key].forEach(entry => {
        if (entry) entry.dueIn -= 1;
      });
      const dueIdx = revengeQueues[key].findIndex(entry => entry && entry.dueIn <= 0);
      if (dueIdx >= 0) {
        const picked = revengeQueues[key].splice(dueIdx, 1)[0];
        if (picked && picked.verb) {
          verb = picked.verb;
          isRevenge = true;
        }
      }
    }

    if (!verb) {
      verb = drawVerb(key, stageNum);
    }

    let qObj;
    if (mode === 'subjective') {
      qObj = buildSubjectiveQuestion(verb);
    } else {
      if (typeof turnParity[key] !== 'number') {
        resetBattleFormat(mobId);
      }
      const useSubjective = (turnParity[key] % 2 === 1);
      turnParity[key] += 1;
      qObj = useSubjective ? buildSubjectiveQuestion(verb) : buildMc4Question(verb);
    }
    qObj.isRevenge = isRevenge;
    return qObj;
  }

  function renderQuestionCardHTML(q) {
    if (!q || !q.verb) return '';
    const v = q.verb;
    const blanks = new Set(q.blankCols || []);
    const modeLabel = q.isSubjective ? '✍️ 주관식' : '🔘 객관식';
    const modeCls = q.isSubjective ? 'is-sub' : 'is-mc';
    const revengeBadge = q.isRevenge ? '<span class="iv-revenge-badge">🔁 오답 복수전</span>' : '';

    const cell = (colKey, label, val) => {
      const isBlank = blanks.has(colKey);
      return `
        <div class="iv-cell${isBlank ? ' is-blank' : ''}">
          <span class="iv-cell-label">${label}</span>
          <span class="iv-cell-val">${isBlank ? '<span class="iv-cell-blank">?</span>' : esc(val)}</span>
        </div>
      `;
    };

    return `
      <div class="iv-card">
        <div class="iv-header">
          <span class="iv-mode-badge ${modeCls}">${modeLabel}</span>
          ${revengeBadge}
          <span class="iv-task-text">${esc(q.prompt)}</span>
        </div>
        <div class="iv-table-grid">
          ${cell('base', '원형', v.base)}
          ${cell('past', '과거형', v.past)}
          ${cell('pp', '과거분사', v.pp)}
          ${cell('meaning', '의미', v.meaning)}
        </div>
      </div>
    `;
  }

  function renderSubjectiveUI({ ctx, q, optionsEl, onResolve }) {
    if (!optionsEl || !q || !Array.isArray(q.fields)) return;
    optionsEl.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'iv-sub-form';

    const inputsRow = document.createElement('div');
    inputsRow.className = `iv-sub-inputs${q.fields.length === 1 ? ' is-single' : ''}`;

    const inputEls = q.fields.map((f, idx) => {
      const fieldBox = document.createElement('div');
      fieldBox.className = 'iv-sub-field';

      const lbl = document.createElement('label');
      lbl.className = 'iv-sub-label';
      lbl.textContent = f.label;

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'iv-sub-input';
      inp.placeholder = f.placeholder || '영어 입력';
      inp.autocomplete = 'off';
      inp.setAttribute('autocorrect', 'off');
      inp.setAttribute('autocapitalize', 'off');
      inp.spellcheck = false;
      inp.setAttribute('inputmode', 'latin');
      inp.dataset.fieldIdx = String(idx);

      fieldBox.appendChild(lbl);
      fieldBox.appendChild(inp);
      inputsRow.appendChild(fieldBox);
      return inp;
    });

    const hintBox = document.createElement('div');
    hintBox.className = 'iv-sub-hint-box hidden';

    const resultBox = document.createElement('div');
    resultBox.className = 'iv-sub-result hidden';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'iv-sub-submit';
    submitBtn.textContent = '⚔️ 정답 제출 (Enter)';

    wrap.appendChild(inputsRow);
    wrap.appendChild(hintBox);
    wrap.appendChild(submitBtn);
    wrap.appendChild(resultBox);
    optionsEl.appendChild(wrap);

    let submitted = false;

    q._revealHint = () => {
      const hints = q.fields.map(f => {
        const primary = normalizeAns((Array.isArray(f.accepted) && f.accepted[0]) || f.expectedDisplay).split(',')[0].trim();
        const words = primary.split(/\s+/).filter(Boolean);
        const showTwo = Boolean(q.isHistorySubjective && q.clue && q.clue.includes('로 시작'));
        const maskedWords = words.map(w => {
          const revealLen = showTwo && w.length > 2 ? 2 : 1;
          if (w.length <= revealLen) return w;
          return `${w.slice(0, revealLen)} ${'_ '.repeat(w.length - revealLen).trim()}`;
        });
        const meta = words.length > 1
          ? `${words.length}단어 · ${primary.replace(/\s+/g, '').length}글자`
          : `${primary.length}글자`;
        return `${f.label}: <b>${esc(maskedWords.join(' / '))}</b> (${meta})`;
      });
      hintBox.innerHTML = `💡 ${q.isHistorySubjective ? '철자 힌트' : '첫 글자 힌트'}: ${hints.join(' · ')}`;
      hintBox.classList.remove('hidden');
    };

    q._forceTimeout = () => {
      if (submitted) return false;
      submitted = true;
      submitBtn.disabled = true;
      submitBtn.classList.add('hidden');
      inputEls.forEach(inp => {
        inp.disabled = true;
        inp.blur();
        inp.classList.add('is-wrong');
      });
      resultBox.classList.remove('hidden');
      resultBox.classList.add('is-wrong');
      resultBox.innerHTML = `⏰ <b>시간 초과!</b> 정답: <b>${esc(q.verbSummary)}</b>`;
      return true;
    };

    const doSubmit = () => {
      if (submitted) return;

      for (let i = 0; i < inputEls.length; i++) {
        const inp = inputEls[i];
        if (!normalizeAns(inp.value)) {
          inp.classList.remove('iv-shake');
          void inp.offsetWidth;
          inp.classList.add('iv-shake');
          inp.focus();
          if (global.AudioManager && typeof global.AudioManager.playWrong === 'function') {
            global.AudioManager.playWrong();
          }
          if (global.MainApp && typeof global.MainApp.showToast === 'function') {
            global.MainApp.showToast('⚠️ 빈칸에 영어 단어를 직접 입력해야 제출할 수 있습니다!', 'warning');
          }
          return;
        }
      }

      submitted = true;
      submitBtn.disabled = true;
      submitBtn.classList.add('hidden');

      let allCorrect = true;
      const answers = {};
      q.fields.forEach((f, idx) => {
        const inp = inputEls[idx];
        const val = normalizeAns(inp.value);
        answers[f.key] = val;
        const ok = f.accepted.includes(val);
        inp.disabled = true;
        inp.blur();
        inp.classList.add(ok ? 'is-correct' : 'is-wrong');
        if (!ok) allCorrect = false;
      });

      resultBox.classList.remove('hidden');
      resultBox.classList.add(allCorrect ? 'is-correct' : 'is-wrong');
      resultBox.innerHTML = allCorrect
        ? `✅ <b>정답!</b> ${esc(q.verbSummary)}`
        : `❌ <b>오답!</b> 정답: <b>${esc(q.verbSummary)}</b>`;

      if (typeof onResolve === 'function') {
        onResolve({ isCorrect: allCorrect, q, answers });
      }
    };

    submitBtn.addEventListener('click', doSubmit);
    inputEls.forEach((inp, idx) => {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (idx < inputEls.length - 1 && !normalizeAns(inputEls[idx + 1].value)) {
            inputEls[idx + 1].focus();
            return;
          }
          doSubmit();
        }
      });
    });

    setTimeout(() => {
      if (inputEls[0] && !submitted) {
        inputEls[0].focus();
        if (typeof inputEls[0].scrollIntoView === 'function') {
          try { inputEls[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
        }
      }
    }, 60);
    inputEls.forEach(inp => {
      inp.addEventListener('focus', () => {
        if (typeof inp.scrollIntoView === 'function') {
          setTimeout(() => {
            try { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) {}
          }, 220);
        }
      });
    });
  }

  global.IRREGULAR_VERBS_DB = IRREGULAR_VERBS_DB;
  global.IrregularVerbQuiz = {
    DB: IRREGULAR_VERBS_DB,
    getGroupForMob,
    getStageLabel,
    resetBattleFormat,
    recordResult,
    pickQuestion,
    renderQuestionCardHTML,
    renderSubjectiveUI
  };
})(typeof window !== 'undefined' ? window : globalThis);
