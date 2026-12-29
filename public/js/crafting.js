/**
 * Crafting & Sentence Unscramble Manager for Soongsil Open World RPG
 * Students assemble English sentences to craft gear and equipment.
 */

class CraftingManager {
  constructor() {
    this.recipes = [];
    this.selectedRecipe = null;
    this.placedWords = [];
    this.availableWords = [];
    this.currentPotionSubTab = 'all';

    // DOM Elements
    this.modal = document.getElementById('modal-crafting');
    this.recipeListEl = document.getElementById('recipe-list');
    this.potionSubtabsEl = document.getElementById('craft-potion-subtabs');
    this.craftIcon = document.getElementById('craft-icon');
    this.craftName = document.getElementById('craft-name');
    this.craftDesc = document.getElementById('craft-desc');
    this.materialsEl = document.getElementById('craft-materials');
    this.koreanTargetEl = document.getElementById('target-korean-sentence');
    this.ttsBarEl = document.getElementById('craft-listening-bar');
    this.slotsContainer = document.getElementById('unscramble-slots');
    this.wordBank = document.getElementById('unscramble-word-bank');
    this.btnCheckCraft = document.getElementById('btn-check-craft');
    this.btnCheckCraftBulk = document.getElementById('btn-check-craft-bulk');
    this.btnClose = document.getElementById('btn-close-craft-x');

    this.btnClose.addEventListener('click', () => this.close());
    if (this.btnCheckCraft) {
      this.btnCheckCraft.addEventListener('click', () => this.attemptCraft(1));
    }
    if (this.btnCheckCraftBulk) {
      this.btnCheckCraftBulk.addEventListener('click', () => this.attemptCraft(5));
    }
    if (this.potionSubtabsEl) {
      this.potionSubtabsEl.querySelectorAll('.craft-subtab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const tab = btn.getAttribute('data-subtab') || 'all';
          this.setPotionSubTab(tab);
        });
      });
    }
  }

  getPotionSubCategory(recipe) {
    if (!recipe || !recipe.id) return 'potion';
    if (['recipe_insight_tea', 'recipe_wisdom_tea', 'recipe_burst_scroll'].includes(recipe.id)) {
      return 'combat';
    }
    if (['recipe_revive_scroll', 'recipe_return_scroll', 'recipe_teleport_scroll', 'recipe_self_revive_scroll'].includes(recipe.id)) {
      return 'scroll';
    }
    return 'potion';
  }

  setPotionSubTab(tab) {
    this.currentPotionSubTab = tab || 'all';
    if (this.potionSubtabsEl) {
      this.potionSubtabsEl.querySelectorAll('.craft-subtab-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-subtab') === this.currentPotionSubTab);
      });
    }
    if (window.AudioManager && typeof window.AudioManager.playSelect === 'function') {
      window.AudioManager.playSelect();
    }
    this.renderRecipeList();
    const available = this.getFilteredRecipes();
    if (available.length > 0 && (!this.selectedRecipe || !available.some(r => r.id === this.selectedRecipe.id))) {
      this.selectRecipe(available[0]);
    }
  }

  async loadRecipes(grade) {
    try {
      const res = await fetch(`/api/craft-recipes?grade=${grade || 1}`);
      this.recipes = await res.json();
      console.log(`[Crafting] Loaded ${this.recipes.length} recipes`);
    } catch (e) {
      console.error('[Crafting] Failed to load recipes', e);
    }
  }

  sortHeritageTier4First(list) {
    if (!Array.isArray(list)) return [];
    const tierRank = (r) => {
      if (!r || !r.id) return 99;
      if (r.id.startsWith('recipe_heritage_')) return 1;
      if (r.id.startsWith('recipe_immortal_')) return 2;
      return 0;
    };
    const indexed = list.map((r, idx) => ({ r, idx }));
    indexed.sort((a, b) => {
      const ra = tierRank(a.r);
      const rb = tierRank(b.r);
      // Keep Tier 4 heritage before Tier 5 immortal whenever both appear
      if (ra > 0 && rb > 0 && ra !== rb) return ra - rb;
      return a.idx - b.idx;
    });
    return indexed.map(item => item.r);
  }

  getFilteredRecipes() {
    if (!this.recipes) return [];
    if (!this.currentCategory) return this.sortHeritageTier4First(this.recipes);
    if (this.currentCategory === 'heritage' || this.currentCategory === 'history_altar') {
      // 🏛️ 숭실 역사관 신비한 제단: 1897 헤리티지(4티어) 위 -> 불멸의 열정(5티어) 아래
      const filtered = this.recipes.filter(r => r.category === 'heritage' || r.id.startsWith('recipe_heritage_') || r.id.startsWith('recipe_immortal_'));
      return this.sortHeritageTier4First(filtered);
    }
    if (this.currentCategory === 'equipment') {
      // 🔨 복도 장비 제작대: 나무, 가죽, 청동 장비(1~3티어)만 제작 가능
      return this.recipes.filter(r => (r.category === 'equipment' || r.category === 'heritage') && !r.id.startsWith('recipe_heritage_') && !r.id.startsWith('recipe_immortal_'));
    }
    if (this.currentCategory === 'potion') {
      const allPotions = this.recipes.filter(r => r.category === 'potion');
      if (this.currentPotionSubTab && this.currentPotionSubTab !== 'all') {
        return allPotions.filter(r => this.getPotionSubCategory(r) === this.currentPotionSubTab);
      }
      return allPotions;
    }
    return this.recipes.filter(r => r.category === this.currentCategory);
  }

  showNotice(title, message, icon = '🔨', callback = null) {
    if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
      window.RPGDialog.show(title, message, icon, callback);
    } else {
      alert(message);
      if (typeof callback === 'function') callback();
    }
  }

  async open(category = null) {
    this.currentCategory = category;
    this.currentPotionSubTab = 'all';
    if (this.potionSubtabsEl) {
      this.potionSubtabsEl.classList.toggle('hidden', category !== 'potion');
      this.potionSubtabsEl.querySelectorAll('.craft-subtab-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-subtab') === 'all');
      });
    }
    const headerTitle = this.modal.querySelector('.modal-header h3');
    if (headerTitle) {
      if (category === 'equipment') {
        headerTitle.innerHTML = '🔨 숭실 장비 제작대';
      } else if (category === 'heritage' || category === 'history_altar') {
        headerTitle.innerHTML = '🏛️ 숭실 역사관 신비한 제단';
      } else if (category === 'potion') {
        headerTitle.innerHTML = '🧪 숭실 소비품 제작대';
      } else if (category === 'accessory') {
        headerTitle.innerHTML = '💍 교화·교목 장신구 세공대';
      } else {
        headerTitle.innerHTML = '🔨 숭실 제작대';
      }
    }

    let available = this.getFilteredRecipes();
    if ((!available || available.length === 0) && (!this.recipes || this.recipes.length === 0)) {
      await this.loadRecipes(this.grade || 1);
      available = this.getFilteredRecipes();
    }
    if (!available || available.length === 0) {
      this.showNotice('제작대 안내', '해당 제작대에서 제작 가능한 레시피가 없습니다.', '🔨');
      return;
    }
    this.renderRecipeList();
    this.selectRecipe(available[0]);
    this.modal.classList.remove('hidden');
  }

  close() {
    if (window.ListeningTTS) {
      window.ListeningTTS.stop();
    }
    this.modal.classList.add('hidden');
  }

  getPotionClass(recipe) {
    if (!recipe) return '';
    const id = recipe.id || (recipe.result ? recipe.result.item : '');
    if (id === 'recipe_red_potion' || id === 'item_red_potion') return 'icon-red-potion';
    if (id === 'recipe_orange_potion' || id === 'item_orange_potion') return 'icon-orange-potion';
    if (id === 'recipe_green_potion' || id === 'item_green_potion') return 'icon-green-potion';
    if (id === 'recipe_super_green_potion' || id === 'item_super_green_potion') return 'icon-super-green-potion';
    if (id === 'recipe_courage_potion' || id === 'item_courage_potion') return 'icon-purple-potion';
    if (id === 'recipe_protection_potion' || id === 'item_protection_potion') return 'icon-blue-potion';
    if (id === 'recipe_clear_potion' || id === 'item_clear_potion') return 'icon-clear-potion';
    if (id === 'recipe_elixir' || id === 'item_elixir') return 'icon-elixir';
    return '';
  }

  isTeacherAccount() {
    const pd = window.MainApp && window.MainApp.playerData;
    return !!(pd && (pd.isTeacher || pd.studentId === '교사'));
  }

  isRecipeElevatorLocked(recipe) {
    if (!recipe || !recipe.requiresElevatorPass || this.isTeacherAccount()) return false;
    const app = window.MainApp;
    if (!app) return true;
    const hasPass = (typeof app.isElevatorPassEquipped === 'function' && app.isElevatorPassEquipped())
      || (typeof app.isElevatorUnlocked === 'function' && app.isElevatorUnlocked());
    return !hasPass;
  }

  renderRecipeList() {
    const prevTop = this.recipeListEl ? this.recipeListEl.scrollTop : 0;
    this.recipeListEl.innerHTML = '';
    const available = this.getFilteredRecipes();
    const inv = window.MainApp ? window.MainApp.getInventory() : [];
    const playerGold = (window.MainApp && window.MainApp.playerData) ? window.MainApp.playerData.gold : 0;
    const isTeacher = this.isTeacherAccount();

    available.forEach(r => {
      const item = document.createElement('div');
      item.className = 'recipe-item' + (this.selectedRecipe && this.selectedRecipe.id === r.id ? ' active' : '');

      // Check level & elevator pass locks (teachers bypass)
      const pLevel = (window.MainApp && window.MainApp.playerData) ? (window.MainApp.playerData.level || 1) : 1;
      const isLevelLocked = Boolean(!isTeacher && r.requiredLevel && pLevel < r.requiredLevel);
      const isElevatorLocked = this.isRecipeElevatorLocked(r);
      const isLocked = isLevelLocked || isElevatorLocked;

      // Check if player has all materials & gold to craft this recipe
      const singleCraftGold = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
        ? window.CampusWeather.getDiscountedPrice(r.requiredGold || 0)
        : (r.requiredGold || 0);
      let canCraft = !isLocked && (playerGold >= singleCraftGold);
      if (canCraft) {
        for (const req of r.requiredItems) {
          const cur = inv.find(i => i.item === req.item);
          if (!cur || cur.count < req.count) {
            canCraft = false;
            break;
          }
        }
      }

      // 한글과 (English)를 깔끔하게 분리하여 두 줄로 표시
      let nameKo = r.name;
      let nameEn = '';
      const match = r.name.match(/^(.*?)\s*(\([^\)]+\))$/);
      if (match) {
        nameKo = match[1].trim();
        nameEn = match[2].trim();
      }
      // Remove redundant leading emoji in nameKo if present
      nameKo = nameKo.replace(/^[\uD800-\uDBFF][\uDC00-\uDFFF]\s*/, '').replace(/^[^\w\s\uAC00-\uD7A3]+\s*/, '');

      const potionClass = this.getPotionClass(r);
      const itemIdForIcon = (r.result && r.result.item) || r.id;
      const iconMarkup = (typeof window.renderItemIconHtml === 'function')
        ? window.renderItemIconHtml(itemIdForIcon, r.icon, potionClass)
        : (potionClass ? `<span class="${potionClass}">${r.icon}</span>` : r.icon);
      item.innerHTML = `
        <span class="recipe-item-icon">${iconMarkup}</span>
        <div class="recipe-item-info">
          <div class="recipe-name-ko" style="display:flex; align-items:center; gap:4px; min-width:0;">
            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${nameKo}</span>
            ${r.requiredLevel ? `<span class="recipe-level-req-badge" style="font-size:10px; font-weight:800; padding:1px 5px; border-radius:4px; flex-shrink:0; ${isLevelLocked ? 'background:#7f1d1d; color:#fca5a5;' : 'background:#065f46; color:#6ee7b7;'}">Lv.${r.requiredLevel}</span>` : ''}
          </div>
          ${nameEn ? `<div class="recipe-name-en">${nameEn}</div>` : ''}
        </div>
        ${isLevelLocked ? '<span class="recipe-lock-icon" title="레벨 제한 (Lv.' + r.requiredLevel + ' 필요)" style="font-size:13px; flex-shrink:0;">🔒</span>' : (isElevatorLocked ? '<span class="recipe-lock-icon" title="잠김" style="font-size:13px; flex-shrink:0;">🔒</span>' : (canCraft ? '<span class="recipe-can-craft-icon" title="지금 제작 가능" style="flex-shrink:0;">🔨</span>' : ''))}
      `;
      item.addEventListener('click', () => {
        this.selectRecipe(r);
      });
      this.recipeListEl.appendChild(item);
    });
    if (this.recipeListEl && prevTop > 0) {
      this.recipeListEl.scrollTop = prevTop;
    }
  }

  selectRecipe(recipe) {
    if (this._craftBusy) return;
    this.selectedRecipe = recipe;
    this.renderRecipeList();

    const potionClass = this.getPotionClass(recipe);
    const itemIdForIcon = (recipe.result && recipe.result.item) || recipe.id;
    this.craftIcon.className = 'recipe-detail-icon';
    if (typeof window.renderItemIconHtml === 'function') {
      this.craftIcon.innerHTML = window.renderItemIconHtml(itemIdForIcon, recipe.icon, potionClass);
    } else {
      this.craftIcon.innerText = recipe.icon;
      if (potionClass) {
        this.craftIcon.classList.add(potionClass);
      }
    }
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rawDesc = String(recipe.description || '').trim();
    const rawEffect = String((recipe.result && recipe.result.effect) || '').trim();
    let tagLabel = '';
    let flavorText = rawDesc;
    const tagMatch = rawDesc.match(/^\[([^\]]+)\]\s*/);
    if (tagMatch) {
      tagLabel = tagMatch[1].trim();
      flavorText = rawDesc.slice(tagMatch[0].length).trim();
    }
    flavorText = flavorText.replace(/\s*\(Lv\.\d+\s*(?:이상|\+)\)\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    const lvBadgeHtml = (recipe.requiredLevel && recipe.requiredLevel > 0)
      ? `<span class="craft-lv-badge">Lv.${recipe.requiredLevel}+</span>`
      : '';
    const tagBadgeHtml = tagLabel
      ? `<span class="craft-tag-badge">${esc(tagLabel)}</span>`
      : '';
    this.craftName.innerHTML = `<span>${esc(recipe.name)}</span>${tagBadgeHtml}${lvBadgeHtml}`;
    const effectHtml = rawEffect
      ? `<div class="craft-effect-box"><span class="craft-effect-label">⚡ 효과</span><span class="craft-effect-text">${esc(rawEffect).replace(/([+\-]\d+%?|\d+%)/g, '<span class="craft-effect-num">$1</span>')}</span></div>`
      : '';
    const flavorHtml = flavorText
      ? `<div class="craft-desc-flavor">${esc(flavorText)}</div>`
      : '';
    this.craftDesc.innerHTML = `${flavorHtml}${effectHtml}`;

    // Check player inventory for materials
    const inv = window.MainApp ? window.MainApp.getInventory() : [];
    this.materialsEl.innerHTML = '';
    recipe.requiredItems.forEach(req => {
      const current = inv.find(i => i.item === req.item);
      const count = current ? current.count : 0;
      const isEnough = count >= req.count;

      const badge = document.createElement('div');
      badge.className = `mat-status-badge ${isEnough ? 'enough' : 'lack'}`;
      badge.innerHTML = `
        <span class="mat-status-name">${req.name}</span>
        <span class="mat-status-count">${count} / ${req.count}개</span>
        <span class="mat-status-tag">${isEnough ? '충족 ✔️' : '부족 ❌'}</span>
      `;
      this.materialsEl.appendChild(badge);
    });

    // Check gold requirement
    const baseCraftGold = recipe.requiredGold || 0;
    const isAutumnDiscount = !!(window.CampusWeather && typeof window.CampusWeather.isDiscountActive === 'function' && window.CampusWeather.isDiscountActive());
    const requiredGold = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
      ? window.CampusWeather.getDiscountedPrice(baseCraftGold)
      : baseCraftGold;
    const playerGold = (window.MainApp && window.MainApp.playerData) ? window.MainApp.playerData.gold : 0;
    if (baseCraftGold > 0) {
      const isGoldEnough = playerGold >= requiredGold;
      const goldBadge = document.createElement('div');
      goldBadge.className = `mat-status-badge gold ${isGoldEnough ? 'enough' : 'lack'}`;
      const goldText = isAutumnDiscount && requiredGold < baseCraftGold
        ? `${playerGold} / <s style="color:#94a3b8;">${baseCraftGold}</s> ${requiredGold} G <span style="color:#fb923c;">(🍁 -10%)</span>`
        : `${playerGold} / ${requiredGold} G`;
      goldBadge.innerHTML = `
        <span class="mat-status-name">🪙 필요 골드</span>
        <span class="mat-status-count">${goldText}</span>
        <span class="mat-status-tag">${isGoldEnough ? '충족 ✔️' : '부족 ❌'}</span>
      `;
      this.materialsEl.appendChild(goldBadge);
    }

    // Check level requirement (teachers bypass)
    if (recipe.requiredLevel) {
      const isTeacher = this.isTeacherAccount();
      const pLevel = (window.MainApp && window.MainApp.playerData) ? (window.MainApp.playerData.level || 1) : 1;
      const isLevelEnough = isTeacher || (pLevel >= recipe.requiredLevel);
      const levelBadge = document.createElement('div');
      levelBadge.className = `mat-status-badge level ${isLevelEnough ? 'enough' : 'lack'}`;
      levelBadge.style.cssText = `border: 1px solid ${isLevelEnough ? '#10b981' : '#ef4444'};`;
      levelBadge.innerHTML = `
        <span class="mat-status-name">🎓 필요 레벨</span>
        <span class="mat-status-count">${isTeacher ? `👑 교사 / Lv.${recipe.requiredLevel}` : `Lv.${pLevel} / Lv.${recipe.requiredLevel}`}</span>
        <span class="mat-status-tag">${isLevelEnough ? '해금 완료 ✔️' : '레벨 부족 🔒'}</span>
      `;
      this.materialsEl.appendChild(levelBadge);
    }

    const isElevatorLocked = this.isRecipeElevatorLocked(recipe);
    if (this.btnCheckCraft) {
      if (isElevatorLocked) {
        this.btnCheckCraft.disabled = true;
        this.btnCheckCraft.innerText = '🔒 잠김';
      } else {
        this.btnCheckCraft.disabled = false;
        this.btnCheckCraft.innerText = '제작 완성하기! ✨';
      }
    }

    // Toggle 5x bulk craft button for consumables/potions
    if (this.btnCheckCraftBulk) {
      const isConsumable = recipe.category === 'potion' || (recipe.result && recipe.result.type === 'consumable');
      if (isConsumable && !isElevatorLocked) {
        this.btnCheckCraftBulk.disabled = false;
        this.btnCheckCraftBulk.classList.remove('hidden');
        const bulkBase = (recipe.requiredGold || 0) * 5;
        const bulkCost = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
          ? window.CampusWeather.getDiscountedPrice(bulkBase)
          : bulkBase;
        this.btnCheckCraftBulk.innerText = bulkCost > 0 ? `🧪 5개 한꺼번에 제작 (${bulkCost}G)` : '🧪 5개 한꺼번에 제작';
      } else {
        this.btnCheckCraftBulk.disabled = isElevatorLocked;
        this.btnCheckCraftBulk.classList.add('hidden');
      }
    }

    // Setup Unscramble Puzzle
    this.koreanTargetEl.innerText = `"${recipe.unscramble.korean}"`;
    if (window.ListeningTTS && this.ttsBarEl) {
      const targetSentence = recipe.unscramble && recipe.unscramble.correct ? recipe.unscramble.correct : '';
      window.ListeningTTS.mountTextBar(this.ttsBarEl, targetSentence, {
        playLabel: '원어민 문장 듣기 (1.0x)',
        slowLabel: '천천히 (0.75x)',
        hint: '발음을 들으며 단어 블록을 조립해 보세요',
        extraClass: 'craft-tts-bar'
      });
    }
    this.placedWords = [];

    // Fisher-Yates shuffle avoiding starting already solved
    const origWords = Array.isArray(recipe.unscramble.words) ? recipe.unscramble.words : [];
    const shuffled = [...origWords];
    for (let attempt = 0; attempt < 5 && shuffled.length > 1; attempt++) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.some((w, idx) => w !== origWords[idx])) break;
    }
    if (shuffled.length > 1 && shuffled.every((w, idx) => w === origWords[idx])) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    this.availableWords = shuffled.map((w, idx) => ({ id: `w_${idx}_${w}`, text: w }));

    this.renderUnscramble();
  }

  refreshPriceUI() {
    const recipe = this.selectedRecipe;
    if (!recipe || !this.materialsEl) return;
    const baseCraftGold = recipe.requiredGold || 0;
    const isAutumnDiscount = !!(window.CampusWeather && typeof window.CampusWeather.isDiscountActive === 'function' && window.CampusWeather.isDiscountActive());
    const requiredGold = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
      ? window.CampusWeather.getDiscountedPrice(baseCraftGold)
      : baseCraftGold;
    const playerGold = (window.MainApp && window.MainApp.playerData) ? window.MainApp.playerData.gold : 0;
    const goldBadge = this.materialsEl.querySelector('.mat-status-badge.gold');
    if (goldBadge && baseCraftGold > 0) {
      const isGoldEnough = playerGold >= requiredGold;
      goldBadge.className = `mat-status-badge gold ${isGoldEnough ? 'enough' : 'lack'}`;
      const countEl = goldBadge.querySelector('.mat-status-count');
      const tagEl = goldBadge.querySelector('.mat-status-tag');
      if (countEl) {
        countEl.innerHTML = isAutumnDiscount && requiredGold < baseCraftGold
          ? `${playerGold} / <s style="color:#94a3b8;">${baseCraftGold}</s> ${requiredGold} G <span style="color:#fb923c;">(🍁 -10%)</span>`
          : `${playerGold} / ${requiredGold} G`;
      }
      if (tagEl) {
        tagEl.innerText = isGoldEnough ? '충족 ✔️' : '부족 ❌';
      }
    }
    if (this.btnCheckCraftBulk && !this.btnCheckCraftBulk.classList.contains('hidden')) {
      const bulkBase = baseCraftGold * 5;
      const bulkCost = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
        ? window.CampusWeather.getDiscountedPrice(bulkBase)
        : bulkBase;
      this.btnCheckCraftBulk.innerText = bulkCost > 0 ? `🧪 5개 한꺼번에 제작 (${bulkCost}G)` : '🧪 5개 한꺼번에 제작';
    }
  }

  renderUnscramble() {
    // 1. Render Placed Slots
    this.slotsContainer.innerHTML = '';
    if (this.placedWords.length === 0) {
      this.slotsContainer.innerHTML = '<span style="color:#71717a; font-size:13px; padding:6px;">아래 단어 블록을 터치하여 여기에 문장을 조립하세요.</span>';
    } else {
      this.placedWords.forEach((wObj, idx) => {
        const block = document.createElement('button');
        block.type = 'button';
        block.className = 'word-block';
        block.style.background = '#2563eb';
        block.style.touchAction = 'manipulation';
        block.innerText = wObj.text;
        block.title = '터치하면 원래 자리로 되돌아갑니다';
        block.addEventListener('click', () => {
          if (window.AudioManager) window.AudioManager.playSelect();
          // Return to available bank
          this.placedWords.splice(idx, 1);
          this.availableWords.push(wObj);
          this.renderUnscramble();
        });
        this.slotsContainer.appendChild(block);
      });
    }

    // 2. Render Available Word Bank
    this.wordBank.innerHTML = '';
    this.availableWords.forEach((wObj, idx) => {
      const block = document.createElement('button');
      block.type = 'button';
      block.className = 'word-block';
      block.style.touchAction = 'manipulation';
      block.innerText = wObj.text;
      block.addEventListener('click', () => {
        if (window.AudioManager) window.AudioManager.playSelect();
        // Place in slot
        this.availableWords.splice(idx, 1);
        this.placedWords.push(wObj);
        this.renderUnscramble();
      });
      this.wordBank.appendChild(block);
    });
  }

  attemptCraft(multiplier = 1) {
    if (!this.selectedRecipe || this._craftBusy) return;

    // Check level requirement (teachers bypass)
    const isTeacher = this.isTeacherAccount();
    const pLevel = (window.MainApp && window.MainApp.playerData) ? (window.MainApp.playerData.level || 1) : 1;
    if (!isTeacher && this.selectedRecipe.requiredLevel && pLevel < this.selectedRecipe.requiredLevel) {
      if (window.AudioManager) window.AudioManager.playWrong();
      this.showNotice(
        '레벨 부족',
        `레벨이 부족하여 아직 제작할 수 없습니다!\n\n이 비전 레시피는 [Lv.${this.selectedRecipe.requiredLevel}] 이상부터 제작 가능합니다.\n(현재 나의 레벨: Lv.${pLevel})\n\n교실 퀴즈와 몬스터 사냥으로 경험치를 쌓아 레벨을 올려보세요!`,
        '🔒'
      );
      return;
    }
    if (this.isRecipeElevatorLocked(this.selectedRecipe)) {
      if (window.AudioManager) window.AudioManager.playWrong();
      this.showNotice(
        '엘리베이터 작동권 필요',
        '이 주문서를 제작하려면 먼저 1학년 2반 [가죽 골렘]을 토벌하고 🪪 [엘리베이터 작동권]을 획득해야 합니다!',
        '🔒'
      );
      return;
    }

    // Check sentence order
    const assembled = this.placedWords.map(w => w.text).join(' ');
    const correct = this.selectedRecipe.unscramble.correct;

    if (assembled !== correct) {
      if (window.AudioManager) window.AudioManager.playWrong();
      this.showNotice(
        '어순 확인',
        `문장의 어순이 올바르지 않습니다!\n\n현재 완성한 문장: "${assembled}"\n우리말 뜻을 생각하며 다시 순서를 맞춰보세요!`,
        '💡'
      );
      return;
    }
    if (this.isRecipeElevatorLocked(this.selectedRecipe)) {
      if (window.AudioManager) window.AudioManager.playWrong();
      return;
    }

    // Check materials (scaled by multiplier)
    const inv = window.MainApp ? window.MainApp.getInventory() : [];
    for (const req of this.selectedRecipe.requiredItems) {
      const current = inv.find(i => i.item === req.item);
      const count = current ? current.count : 0;
      const needCount = req.count * multiplier;
      if (count < needCount) {
        const prefix = multiplier > 1 ? `[${multiplier}개 일괄 제작] ` : '';
        if (window.AudioManager) window.AudioManager.playWrong();
        this.showNotice(
          '재료 부족',
          `재료가 부족합니다!\n${prefix}필요한 '${req.name}'이(가) 부족합니다. (필요: ${needCount}개, 보유: ${count}개)\n교실과 복도에서 퀴즈를 풀어 재료를 모아보세요.`,
          '🎒'
        );
        return;
      }
    }

    // Check gold (scaled by multiplier + autumn weather discount)
    const rawGold = (this.selectedRecipe.requiredGold || 0) * multiplier;
    const requiredGold = (window.CampusWeather && typeof window.CampusWeather.getDiscountedPrice === 'function')
      ? window.CampusWeather.getDiscountedPrice(rawGold)
      : rawGold;
    const currentGold = (window.MainApp && window.MainApp.playerData) ? window.MainApp.playerData.gold : 0;
    if (currentGold < requiredGold) {
      const prefix = multiplier > 1 ? `[${multiplier}개 일괄 제작] ` : '';
      if (window.AudioManager) window.AudioManager.playWrong();
      this.showNotice(
        '골드 부족',
        `골드가 부족합니다!\n${prefix}제작 비용으로 ${requiredGold} G가 필요합니다. (현재 보유: ${currentGold} G)\n교실에서 영어 퀴즈를 풀거나 몬스터를 잡아 골드를 모아보세요!`,
        '🪙'
      );
      return;
    }

    if (window.MainApp && typeof window.MainApp.canUseAuthoritativeServerApi === 'function' && window.MainApp.canUseAuthoritativeServerApi()) {
      this._attemptCraftOnServer(this.selectedRecipe, multiplier, assembled);
      return;
    }

    // Deduct materials & gold & Grant item (오프라인/교사/단위테스트 폴백)
    this.selectedRecipe.requiredItems.forEach(req => {
      window.MainApp.removeItem(req.item, req.count * multiplier);
    });

    if (requiredGold > 0 && window.MainApp && window.MainApp.playerData) {
      window.MainApp.playerData.gold -= requiredGold;
      if (window.MainApp.hudGold) {
        window.MainApp.hudGold.innerText = window.MainApp.playerData.gold;
      }
      window.MainApp.saveProgress();
    }

    const res = this.selectedRecipe.result;
    window.MainApp.addItem(res.item, res.name, multiplier, res.icon || this.selectedRecipe.icon, {
      type: res.type || 'equipment',
      slot: res.slot || 'accessory',
      stats: res.stats || { atk: 0, def: 0, hp: 0 },
      heal: res.heal || 0,
      effect: res.effect || ''
    });
    window.MainApp.addExp(50 * multiplier);

    const completedSentence = (this.selectedRecipe.unscramble && this.selectedRecipe.unscramble.correct) || '';
    this.close();
    if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
      window.AudioManager.playCorrect();
    }
    if (window.ListeningTTS && completedSentence) {
      window.ListeningTTS.speak(completedSentence, 1.0);
    }
    const sentenceNote = completedSentence ? `\n\n🔊 완성 문장: "${completedSentence}"` : '';
    const doneMsg = multiplier > 1
      ? `[${res.name}] ${multiplier}개 일괄 제작 완료! (+${50 * multiplier} EXP)${sentenceNote}`
      : `[${res.name}] 제작 완료! (+50 EXP)${sentenceNote}`;
    this.showNotice('제작 완료', doneMsg, '🎉', () => {
      if (window.ListeningTTS) window.ListeningTTS.stop();
    });
  }

  async _attemptCraftOnServer(recipe, multiplier, assembled) {
    if (this._craftBusy) return;
    this._craftBusy = true;
    if (this.btnCheckCraft) this.btnCheckCraft.disabled = true;
    if (this.btnCheckCraftBulk) this.btnCheckCraftBulk.disabled = true;
    try {
      await window.MainApp.flushProgressSync();
      const res = await fetch('/api/craft', {
        method: 'POST',
        headers: window.MainApp.getStudentAuthHeaders(),
        body: JSON.stringify({
          studentId: window.MainApp.playerData.studentId,
          recipeId: recipe.id,
          multiplier,
          assembled
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data || !data.success) {
        if (window.AudioManager) window.AudioManager.playWrong();
        this.showNotice('제작 오류', (data && data.error) || '제작을 완료할 수 없습니다. 잠시 후 다시 시도해 주세요.', '⚠️');
        return;
      }
      window.MainApp.applyAuthoritativeServerState(data);
      const itemName = (data.craftedItem && data.craftedItem.name) || recipe.result.name;
      const gainedExp = data.expGained || (50 * multiplier);
      const completedSentence = (recipe.unscramble && recipe.unscramble.correct) || '';
      this.close();
      if (window.MainApp && typeof window.MainApp.triggerRareCelebrationIfMatch === 'function') {
        window.MainApp.triggerRareCelebrationIfMatch(recipe.result.item, itemName, recipe.result.icon || recipe.icon);
      }
      if (window.AudioManager && typeof window.AudioManager.playCorrect === 'function') {
        window.AudioManager.playCorrect();
      }
      if (window.ListeningTTS && completedSentence) {
        window.ListeningTTS.speak(completedSentence, 1.0);
      }
      const sentenceNote = completedSentence ? `\n\n🔊 완성 문장: "${completedSentence}"` : '';
      const doneMsg = multiplier > 1
        ? `[${itemName}] ${multiplier}개 일괄 제작 완료! (+${gainedExp} EXP)${sentenceNote}`
        : `[${itemName}] 제작 완료! (+${gainedExp} EXP)${sentenceNote}`;
      this.showNotice('제작 완료', doneMsg, '🎉', () => {
        if (window.ListeningTTS) window.ListeningTTS.stop();
      });
    } catch (err) {
      this.showNotice('연결 오류', '잠시 연결이 불안정해 제작을 완료하지 못했습니다. 다시 시도해 주세요.', '⚠️');
    } finally {
      this._craftBusy = false;
      const lockedNow = this.isRecipeElevatorLocked(this.selectedRecipe);
      if (this.btnCheckCraft) this.btnCheckCraft.disabled = lockedNow;
      if (this.btnCheckCraftBulk) this.btnCheckCraftBulk.disabled = lockedNow;
    }
  }
}

window.CraftingManager = CraftingManager;
