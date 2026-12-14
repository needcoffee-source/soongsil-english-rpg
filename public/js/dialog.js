/**
 * Retro GBC In-Game Dialogue Box Manager for Soongsil Open World RPG
 * Replaces intrusive browser alert() & confirm() with an authentic Pokemon/GBC style dialogue box
 */

class RPGDialogManager {
  constructor() {
    this.overlay = null;
    this.box = null;
    this.avatarEl = null;
    this.speakerEl = null;
    this.textEl = null;
    this.indicatorEl = null;
    this.btnClose = null;
    this.choicesEl = null;
    this.btnConfirm = null;
    this.btnCancel = null;

    this.isOpen = false;
    this.isTyping = false;
    this.fullText = '';
    this.typewriterTimer = null;
    this.currentCallback = null;

    // Confirm / Prompt / Choice mode support
    this.isConfirmMode = false;
    this.isPromptMode = false;
    this.isChoiceMode = false;
    this.onConfirmCallback = null;
    this.onCancelCallback = null;
    this.onPromptResolve = null;
    this.onChoiceResolve = null;
    this.inputWrap = null;
    this.inputEl = null;
    this.optionsEl = null;

    // Anti-spam & duplicate prevention
    this.queue = [];
    this.lastShownText = '';
    this.lastShownTime = 0;

    // Bind DOM when loaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.initDOM());
    } else {
      this.initDOM();
    }
  }

  initDOM() {
    this.overlay = document.getElementById('rpg-dialog-overlay');
    this.box = document.querySelector('.rpg-dialog-box');
    this.avatarEl = document.getElementById('rpg-dialog-avatar');
    this.speakerEl = document.getElementById('rpg-dialog-speaker');
    this.textEl = document.getElementById('rpg-dialog-text');
    this.indicatorEl = document.querySelector('.rpg-dialog-indicator');
    this.btnClose = document.getElementById('btn-close-rpg-dialog');
    this.choicesEl = document.getElementById('rpg-dialog-choices');
    this.btnConfirm = document.getElementById('btn-rpg-confirm');
    this.btnCancel = document.getElementById('btn-rpg-cancel');
    this.hintEl = document.querySelector('.rpg-dialog-hint');
    this.inputWrap = document.getElementById('rpg-dialog-input-wrap');
    this.inputEl = document.getElementById('rpg-dialog-input');
    this.optionsEl = document.getElementById('rpg-dialog-options');

    if (!this.overlay) return;

    // Advance / Dismiss on click
    this.overlay.addEventListener('click', (e) => {
      if (
        e.target.closest('#rpg-dialog-choices') ||
        e.target.closest('#btn-close-rpg-dialog') ||
        e.target.closest('#rpg-dialog-input-wrap') ||
        e.target.closest('#rpg-dialog-options')
      ) {
        return;
      }
      e.stopPropagation();
      this.advance(true);
    });

    // Choices
    if (this.btnConfirm) {
      this.btnConfirm.addEventListener('click', (e) => {
        e.stopPropagation();
        this.resolveChoice(true);
      });
    }

    if (this.btnCancel) {
      this.btnCancel.addEventListener('click', (e) => {
        e.stopPropagation();
        this.resolveChoice(false);
      });
    }

    // Explicit 'X' button: Dismiss AND empty queue to prevent repeated alert loops
    if (this.btnClose) {
      this.btnClose.addEventListener('click', (e) => {
        e.stopPropagation();
        this.queue = []; // Clear queue so repeated alerts never pop up again!
        if (this.isPromptMode) {
          this.resolvePrompt(false);
        } else if (this.isChoiceMode) {
          this.resolveOptionChoice(null);
        } else if (this.isConfirmMode) {
          this.resolveChoice(false);
        } else {
          this.close();
        }
      });
    }

    // Keyboard support: Space/Enter = 확인(진행), ESC = 취소(닫기)
    window.addEventListener('keydown', (e) => {
      if (!this.isOpen) return;

      // 1. ESC / Escape -> 취소
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (this.isPromptMode) {
          this.resolvePrompt(false);
        } else if (this.isChoiceMode) {
          this.resolveOptionChoice(null);
        } else if (this.isConfirmMode) {
          this.resolveChoice(false);
        } else {
          this.close();
        }
        return;
      }

      if (this.isPromptMode) {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (this.isTyping) {
            this.finishTypewriter();
            if (this.inputEl) this.inputEl.focus();
          } else {
            this.resolvePrompt(true);
          }
        }
        return; // Allow typing spaces normally inside prompt input
      }

      if (this.isChoiceMode) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          if (this.isTyping) this.finishTypewriter();
        }
        return;
      }

      // 2. Space / Enter -> 확인 / 넘기기
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (this.isTyping) {
          this.finishTypewriter();
          return;
        }
        if (this.isConfirmMode) {
          this.resolveChoice(true);
        } else {
          this.advance();
        }
        return;
      }
    }, true);
  }

  /**
   * Helper to clean body text: remove duplicated bracket header lines and extra quotes
   */
  cleanBodyText(speaker, text, avatar) {
    let clean = (text || '').trim();

    // 1. Remove bracketed header line at the start (e.g. "📗 [바닥에 놓인 대출도서: 과학 잡지]\n\n..." or "💬 [이상대 선생님]\n\n...")
    const firstLineMatch = clean.match(/^([^\n]+)\n+([\s\S]*)$/);
    if (firstLineMatch) {
      const firstLine = firstLineMatch[1].trim();
      const rest = firstLineMatch[2].trim();
      const isBracketHeader = /^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|[\uD83C-\uD83E][\uDF00-\uDFFF]|[\u{1F300}-\u{1F9FF}])?\s*\[[^\]]+\]$/u.test(firstLine);
      if (isBracketHeader && rest.length > 0) {
        clean = rest;
      }
    }

    // 2. Strip surrounding quotes if the entire body is quoted
    if (clean.startsWith('"') && clean.endsWith('"') && clean.length > 2) {
      clean = clean.slice(1, -1).trim();
    }

    return clean;
  }

  /**
   * Main Dialogue Display
   */
  show(speaker = '안내', text = '', avatar = '💬', callback = null) {
    let cleanSpeaker = (speaker || '안내').trim();
    if (avatar && cleanSpeaker.startsWith(avatar)) {
      cleanSpeaker = cleanSpeaker.slice(avatar.length).trim();
    }
    const cleanText = this.cleanBodyText(cleanSpeaker, text, avatar);

    // 1. Debounce rapid duplicate messages (e.g., player standing on trigger or rapid tap)
    const now = Date.now();
    if (this.lastShownText === cleanText && (now - this.lastShownTime) < 1000) {
      return;
    }

    if (this.isOpen) {
      // If currently showing identical text, ignore
      if (this.fullText.trim() === cleanText) {
        return;
      }
      // If queue already contains this message, ignore
      if (this.queue.some(q => (q.text || '').trim() === cleanText)) {
        return;
      }
      // Prevent queue bloat
      if (this.queue.length >= 2) {
        return;
      }
      // Queue next message
      this.queue.push({ speaker: cleanSpeaker, text: cleanText, avatar, callback, isConfirm: false });
      return;
    }

    this.isOpen = true;
    this.isConfirmMode = false;
    this.isPromptMode = false;
    this.isChoiceMode = false;
    this.currentCallback = callback;
    this.fullText = cleanText;
    this.lastShownText = cleanText;
    this.lastShownTime = now;

    const isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    if (this.choicesEl) this.choicesEl.classList.add('hidden');
    if (this.inputWrap) this.inputWrap.classList.add('hidden');
    if (this.optionsEl) { this.optionsEl.classList.add('hidden'); this.optionsEl.innerHTML = ''; }
    if (this.avatarEl) this.avatarEl.innerText = avatar || '💬';
    if (this.speakerEl) this.speakerEl.innerText = cleanSpeaker || '안내';
    if (this.textEl) this.textEl.innerText = '';
    if (this.indicatorEl) this.indicatorEl.classList.add('hidden');
    if (this.hintEl) this.hintEl.innerText = isTouch ? '화면 터치: 넘기기' : '스페이스바 / Enter: 넘기기 ｜ ESC: 닫기';

    if (this.overlay) {
      // 🌟 Check if any modal is currently visible (Login, Inventory, Teacher Admin, etc.)
      const isModalActive = !!document.querySelector('.modal-overlay:not(.hidden)');
      if (isModalActive) {
        this.overlay.classList.add('modal-active-centered');
      } else {
        this.overlay.classList.remove('modal-active-centered');
      }
      this.overlay.classList.remove('hidden');
    }

    // Audio cue
    if (window.AudioManager) {
      if (text.includes('제작 완료') || text.includes('토벌') || text.includes('선물')) {
        window.AudioManager.playFanfare();
      } else if (text.includes('마셨습니다') || text.includes('물약')) {
        window.AudioManager.playPotion();
      } else {
        window.AudioManager.playDialogOpen();
      }
    }

    this.startTypewriter();
  }

  /**
   * In-Game Confirmation Dialog (No native browser confirm -> NEVER drops fullscreen)
   */
  showConfirm(speaker, text, avatar, onConfirm, onCancel, confirmText, cancelText) {
    return this.confirm(speaker, text, avatar, onConfirm, onCancel, confirmText, cancelText);
  }

  confirm(speaker = '안내', text = '', avatar = '❓', onConfirm = null, onCancel = null, confirmText = '확인', cancelText = '취소') {
    let cleanSpeaker = (speaker || '안내').trim();
    if (avatar && cleanSpeaker.startsWith(avatar)) {
      cleanSpeaker = cleanSpeaker.slice(avatar.length).trim();
    }
    const cleanText = this.cleanBodyText(cleanSpeaker, text, avatar);
    const now = Date.now();

    if (this.lastShownText === cleanText && (now - this.lastShownTime) < 1000) {
      if (typeof onCancel === 'function') {
        try { onCancel(); } catch (e) { console.error(e); }
      }
      return;
    }

    if (this.isOpen) {
      if (this.fullText.trim() === cleanText || this.queue.some(q => (q.text || '').trim() === cleanText)) {
        if (typeof onCancel === 'function') {
          try { onCancel(); } catch (e) { console.error(e); }
        }
        return;
      }
      if (this.queue.length >= 2) {
        if (typeof onCancel === 'function') {
          try { onCancel(); } catch (e) { console.error(e); }
        }
        return;
      }
      this.queue.push({
        speaker: cleanSpeaker,
        text: cleanText,
        avatar,
        onConfirm,
        onCancel,
        confirmText,
        cancelText,
        isConfirm: true
      });
      return;
    }

    this.isOpen = true;
    this.isConfirmMode = true;
    this.isPromptMode = false;
    this.isChoiceMode = false;
    this.onConfirmCallback = onConfirm;
    this.onCancelCallback = onCancel;
    this.currentCallback = null;
    this.fullText = cleanText;
    this.lastShownText = cleanText;
    this.lastShownTime = now;

    const isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    if (this.inputWrap) this.inputWrap.classList.add('hidden');
    if (this.optionsEl) { this.optionsEl.classList.add('hidden'); this.optionsEl.innerHTML = ''; }
    if (this.avatarEl) this.avatarEl.innerText = avatar || '❓';
    if (this.speakerEl) this.speakerEl.innerText = cleanSpeaker || '안내';
    if (this.textEl) this.textEl.innerText = '';
    if (this.indicatorEl) this.indicatorEl.classList.add('hidden');

    if (this.btnConfirm) this.btnConfirm.innerText = confirmText;
    if (this.btnCancel) this.btnCancel.innerText = cancelText;
    if (this.choicesEl) this.choicesEl.classList.remove('hidden');
    if (this.hintEl) this.hintEl.innerText = isTouch ? '버튼을 터치해 선택하세요' : '스페이스바 / Enter: 확인 ｜ ESC: 취소';

    if (this.overlay) {
      // 🌟 Check if any modal is currently visible (Login, Inventory, Teacher Admin, etc.)
      const isModalActive = !!document.querySelector('.modal-overlay:not(.hidden)');
      if (isModalActive) {
        this.overlay.classList.add('modal-active-centered');
      } else {
        this.overlay.classList.remove('modal-active-centered');
      }
      this.overlay.classList.remove('hidden');
    }

    if (window.AudioManager) {
      window.AudioManager.playDialogOpen();
    }

    this.startTypewriter();
  }

  resolveChoice(accepted) {
    if (this.isPromptMode) {
      return this.resolvePrompt(accepted);
    }
    if (window.AudioManager) window.AudioManager.playSelect();

    const onConf = this.onConfirmCallback;
    const onCanc = this.onCancelCallback;
    this.onConfirmCallback = null;
    this.onCancelCallback = null;
    this.isConfirmMode = false;

    if (this.choicesEl) this.choicesEl.classList.add('hidden');

    this.close();

    if (accepted && typeof onConf === 'function') {
      try { onConf(); } catch (e) { console.error(e); }
    } else if (!accepted && typeof onCanc === 'function') {
      try { onCanc(); } catch (e) { console.error(e); }
    }
  }

  /**
   * In-Game Text Prompt Modal (Replaces native window.prompt without leaving fullscreen)
   */
  prompt(speaker = '입력', text = '', avatar = '✏️', opts = {}) {
    return new Promise((resolve) => {
      if (!this.overlay || !this.inputEl) {
        const res = typeof window.prompt === 'function' ? window.prompt(text, opts.defaultValue || '') : null;
        resolve(res);
        return;
      }
      if (this.isOpen) {
        this.queue = [];
        this.close();
      }
      let cleanSpeaker = (speaker || '입력').trim();
      if (avatar && cleanSpeaker.startsWith(avatar)) {
        cleanSpeaker = cleanSpeaker.slice(avatar.length).trim();
      }
      const cleanText = this.cleanBodyText(cleanSpeaker, text, avatar);

      this.isOpen = true;
      this.isConfirmMode = false;
      this.isPromptMode = true;
      this.isChoiceMode = false;
      this.onPromptResolve = resolve;
      this.currentCallback = null;
      this.fullText = cleanText;
      this.lastShownText = '';

      if (this.avatarEl) this.avatarEl.innerText = avatar || '✏️';
      if (this.speakerEl) this.speakerEl.innerText = cleanSpeaker || '입력';
      if (this.textEl) this.textEl.innerText = cleanText;
      if (this.indicatorEl) this.indicatorEl.classList.add('hidden');
      if (this.optionsEl) { this.optionsEl.classList.add('hidden'); this.optionsEl.innerHTML = ''; }
      if (this.inputWrap) this.inputWrap.classList.remove('hidden');
      this.inputEl.value = (opts.defaultValue !== undefined && opts.defaultValue !== null) ? String(opts.defaultValue) : '';
      this.inputEl.placeholder = opts.placeholder || '여기에 입력하세요...';
      this.inputEl.inputMode = opts.inputMode || 'text';

      if (this.btnConfirm) this.btnConfirm.innerText = opts.confirmText || '확인';
      if (this.btnCancel) this.btnCancel.innerText = opts.cancelText || '취소';
      if (this.choicesEl) this.choicesEl.classList.remove('hidden');

      const isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
      if (this.hintEl) this.hintEl.innerText = isTouch ? '입력 후 확인 버튼을 터치하세요' : 'Enter: 확인 ｜ ESC: 취소';

      const isModalActive = !!document.querySelector('.modal-overlay:not(.hidden)');
      this.overlay.classList.toggle('modal-active-centered', isModalActive);
      this.overlay.classList.remove('hidden');
      this.isTyping = false;
      if (window.AudioManager) window.AudioManager.playDialogOpen();
      setTimeout(() => {
        try {
          this.inputEl.focus();
          if (this.inputEl.value) this.inputEl.select();
        } catch (_) {}
      }, 40);
    });
  }

  resolvePrompt(accepted) {
    if (window.AudioManager) window.AudioManager.playSelect();
    const resFn = this.onPromptResolve;
    const val = accepted && this.inputEl ? this.inputEl.value : null;
    this.onPromptResolve = null;
    this.isPromptMode = false;
    if (this.inputWrap) this.inputWrap.classList.add('hidden');
    if (this.choicesEl) this.choicesEl.classList.add('hidden');
    this.close();
    if (typeof resFn === 'function') {
      try { resFn(val); } catch (e) { console.error(e); }
    }
  }

  /**
   * In-Game Multi-Button Choice Modal
   */
  choice(speaker = '선택', text = '', avatar = '💬', options = []) {
    return new Promise((resolve) => {
      if (!this.overlay || !this.optionsEl) {
        resolve(null);
        return;
      }
      if (this.isOpen) {
        this.queue = [];
        this.close();
      }
      let cleanSpeaker = (speaker || '선택').trim();
      if (avatar && cleanSpeaker.startsWith(avatar)) {
        cleanSpeaker = cleanSpeaker.slice(avatar.length).trim();
      }
      const cleanText = this.cleanBodyText(cleanSpeaker, text, avatar);

      this.isOpen = true;
      this.isConfirmMode = false;
      this.isPromptMode = false;
      this.isChoiceMode = true;
      this.onChoiceResolve = resolve;
      this.currentCallback = null;
      this.fullText = cleanText;
      this.lastShownText = '';

      if (this.avatarEl) this.avatarEl.innerText = avatar || '💬';
      if (this.speakerEl) this.speakerEl.innerText = cleanSpeaker || '선택';
      if (this.textEl) this.textEl.innerText = cleanText;
      if (this.indicatorEl) this.indicatorEl.classList.add('hidden');
      if (this.inputWrap) this.inputWrap.classList.add('hidden');
      if (this.choicesEl) this.choicesEl.classList.add('hidden');

      this.optionsEl.innerHTML = '';
      (Array.isArray(options) ? options : []).forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rpg-dialog-opt-btn';
        btn.innerText = opt.label || String(opt.value || '');
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.resolveOptionChoice(opt.value);
        });
        this.optionsEl.appendChild(btn);
      });
      this.optionsEl.classList.remove('hidden');

      const isTouch = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
      if (this.hintEl) this.hintEl.innerText = isTouch ? '원하는 항목을 터치하세요' : '항목을 클릭하세요 ｜ ESC: 취소';

      const isModalActive = !!document.querySelector('.modal-overlay:not(.hidden)');
      this.overlay.classList.toggle('modal-active-centered', isModalActive);
      this.overlay.classList.remove('hidden');
      this.isTyping = false;
      if (window.AudioManager) window.AudioManager.playDialogOpen();
    });
  }

  resolveOptionChoice(val) {
    if (window.AudioManager) window.AudioManager.playSelect();
    const resFn = this.onChoiceResolve;
    this.onChoiceResolve = null;
    this.isChoiceMode = false;
    if (this.optionsEl) {
      this.optionsEl.classList.add('hidden');
      this.optionsEl.innerHTML = '';
    }
    this.close();
    if (typeof resFn === 'function') {
      try { resFn(val); } catch (e) { console.error(e); }
    }
  }

  startTypewriter() {
    this.isTyping = true;
    let charIdx = 0;
    clearInterval(this.typewriterTimer);

    // Fast, responsive retro typewriter speed (14ms per char)
    this.typewriterTimer = setInterval(() => {
      if (charIdx < this.fullText.length) {
        const nextChar = this.fullText[charIdx];
        this.textEl.innerText += nextChar;
        charIdx++;

        // Chirp sound every 3 characters to avoid sound saturation
        if (charIdx % 3 === 0 && nextChar.trim() !== '' && window.AudioManager) {
          window.AudioManager.playTextBlip();
        }
      } else {
        this.finishTypewriter();
      }
    }, 14);
  }

  finishTypewriter() {
    clearInterval(this.typewriterTimer);
    this.isTyping = false;
    if (this.textEl) this.textEl.innerText = this.fullText;
    if (!this.isConfirmMode && !this.isPromptMode && !this.isChoiceMode && this.indicatorEl) {
      this.indicatorEl.classList.remove('hidden');
    }
    if ((this.isConfirmMode || this.isPromptMode) && this.choicesEl) {
      this.choicesEl.classList.remove('hidden');
    }
  }

  advance(fromBackdropClick = false) {
    if (this.isTyping) {
      // Fast forward to full text immediately
      this.finishTypewriter();
    } else if (this.isPromptMode || this.isChoiceMode) {
      return;
    } else if (this.isConfirmMode) {
      // Backdrop taps outside buttons must NEVER silently accept confirmation
      if (fromBackdropClick) return;
      // Confirm mode: pressing advance (Space, Enter, Touch action button) confirms choice!
      this.resolveChoice(true);
    } else {
      // Close or next message
      this.close();
    }
  }

  close() {
    clearInterval(this.typewriterTimer);
    this.isTyping = false;
    this.isOpen = false;
    this.isConfirmMode = false;
    this.isPromptMode = false;
    this.isChoiceMode = false;

    if (this.choicesEl) {
      this.choicesEl.classList.add('hidden');
    }
    if (this.inputWrap) {
      this.inputWrap.classList.add('hidden');
    }
    if (this.optionsEl) {
      this.optionsEl.classList.add('hidden');
      this.optionsEl.innerHTML = '';
    }

    if (this.overlay) {
      this.overlay.classList.add('hidden');
      this.overlay.classList.remove('modal-active-centered');
    }

    if (window.AudioManager) {
      window.AudioManager.playSelect();
    }

    const cb = this.currentCallback;
    this.currentCallback = null;
    if (typeof cb === 'function') {
      try { cb(); } catch (e) {}
    }

    // Process queued message if any
    if (this.queue.length > 0) {
      const next = this.queue.shift();
      setTimeout(() => {
        if (next.isConfirm) {
          this.confirm(
            next.speaker,
            next.text,
            next.avatar,
            next.onConfirm,
            next.onCancel,
            next.confirmText,
            next.cancelText
          );
        } else {
          this.show(next.speaker, next.text, next.avatar, next.callback);
        }
      }, 100);
    }
  }

  /**
   * Helper to parse legacy string messages
   */
  parseAlertMessage(msg) {
    if (typeof msg !== 'string') msg = String(msg);

    let speaker = '숭실 알림';
    let avatar = '🏫';
    let body = msg;

    // 1. Emoji + [Bracket Speaker] e.g. "📖 [한강우 선생님 연구석]\n\n..."
    const matchWithSpeaker = msg.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|[\uD83C-\uD83E][\uDF00-\uDFFF]|[\u{1F300}-\u{1F9FF}])\uFE0F?\s*\[([^\]]{1,60})\]\s*\n*([\s\S]*)$/u);
    // 2. Bracket only e.g. "[복도 게시판]\n\n..."
    const matchBracketOnly = !matchWithSpeaker && msg.match(/^\[([^\]]{1,60})\]\s*\n*([\s\S]*)$/);

    if (matchWithSpeaker) {
      if (matchWithSpeaker[1]) avatar = matchWithSpeaker[1].trim();
      if (matchWithSpeaker[2]) {
        let rawSpeaker = matchWithSpeaker[2].trim();
        if (rawSpeaker.includes(':')) {
          rawSpeaker = rawSpeaker.split(':').pop().trim();
        }
        speaker = rawSpeaker;
      }
      if (matchWithSpeaker[3] !== undefined) body = matchWithSpeaker[3].trim();
    } else if (matchBracketOnly) {
      if (matchBracketOnly[1]) {
        let rawSpeaker = matchBracketOnly[1].trim();
        if (rawSpeaker.includes(':')) {
          rawSpeaker = rawSpeaker.split(':').pop().trim();
        }
        speaker = rawSpeaker;
      }
      if (matchBracketOnly[2] !== undefined) body = matchBracketOnly[2].trim();
    } else {
      const matchLeadingEmoji = msg.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|[\uD83C-\uD83E][\uDF00-\uDFFF]|[\u{1F300}-\u{1F9FF}])\uFE0F?\s*([\s\S]+)$/u);
      if (matchLeadingEmoji) {
        avatar = matchLeadingEmoji[1];
        body = matchLeadingEmoji[2].trim();
        speaker = '숭실 알림';
      } else if (msg.includes('멘토')) {
        speaker = '1학년 멘토';
        avatar = '🎓';
      } else if (msg.includes('숭실이')) {
        speaker = '마스코트 숭실이';
        avatar = '🐶';
      } else if (msg.includes('물약') || msg.includes('포션')) {
        speaker = '포션 알림';
        avatar = '🧪';
      } else if (msg.includes('제작')) {
        speaker = '제작대';
        avatar = '🔨';
      } else if (msg.includes('선물')) {
        speaker = '선생님 선물';
        avatar = '🎁';
      } else if (msg.includes('엘리베이터')) {
        speaker = '중앙 엘리베이터';
        avatar = '🛗';
      }
    }

    body = this.cleanBodyText(speaker, body, avatar);

    return { speaker, body, avatar };
  }

  showFromAlert(msg, callback = null) {
    const parsed = this.parseAlertMessage(msg);
    this.show(parsed.speaker, parsed.body, parsed.avatar, callback);
  }

  showAlert(rawMessage, onClose = null) {
    return this.showFromAlert(rawMessage, onClose);
  }

  confirmFromAlert(msg, onConfirm, onCancel, confirmText = '확인', cancelText = '취소') {
    const parsed = this.parseAlertMessage(msg);
    this.confirm(parsed.speaker, parsed.body, parsed.avatar, onConfirm, onCancel, confirmText, cancelText);
  }
}

window.RPGDialog = new RPGDialogManager();

// =========================================================================
// REPLACE BROWSER alert() SEAMLESSLY ACROSS ENTIRE CODEBASE
// =========================================================================
window.alert = function(message) {
  if (window.RPGDialog) {
    window.RPGDialog.showFromAlert(message);
  } else {
    console.log('[RPG Dialog Fallback]', message);
  }
};
