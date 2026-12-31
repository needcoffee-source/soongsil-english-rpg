/**
 * Network Manager for Soongsil Open World RPG
 * Socket.IO Multiplayer Sync, Chat Bubbles, 1:1 Trade, and Teacher Moderation
 */

class NetworkManager {
  constructor(engine) {
    this.engine = engine;
    this.socket = null;
    this.activeTradePartnerId = null;

    // Chat DOM
    this.chatMessagesEl = document.getElementById('chat-messages');
    this.chatNoticeLogsEl = document.getElementById('chat-notice-logs');
    this.chatNoticeUnreadEl = document.getElementById('chat-notice-unread');
    this.chatNoticeCapHintEl = document.getElementById('chat-notice-cap-hint');
    this.noticeHistory = [];
    this.noticeUnread = 0;
    this.activeChatTab = 'chat';
    this._initChatNoticeTabs();
    this.chatInput = document.getElementById('chat-input');
    this.btnSendChat = document.getElementById('btn-send-chat');

    // Announcement Banner
    this.announcementBanner = document.getElementById('announcement-banner');
    this.announcementIcon = document.getElementById('announcement-icon');
    this.announcementBadge = document.getElementById('announcement-badge');
    this.announcementText = document.getElementById('announcement-text');
    this.btnCloseAnnouncement = document.getElementById('btn-close-announcement');
    if (this.btnCloseAnnouncement) {
      this.btnCloseAnnouncement.addEventListener('click', () => {
        if (this._announcementTimer) {
          clearTimeout(this._announcementTimer);
          this._announcementTimer = null;
        }
        if (this.announcementBanner) this.announcementBanner.classList.add('hidden');
        document.body.classList.remove('has-global-announcement');
      });
    }

    // Trade DOM
    this.modalTrade = document.getElementById('modal-trade');
    this.tradeMyName = document.getElementById('trade-my-name');
    this.tradePartnerName = document.getElementById('trade-partner-name');
    this.tradeMyBox = document.getElementById('trade-my-box');
    this.tradePartnerBox = document.getElementById('trade-partner-box');
    this.tradeMyGoldInput = document.getElementById('trade-my-gold');
    this.tradePartnerGoldDisplay = document.getElementById('trade-partner-gold');
    this.btnConfirmTrade = document.getElementById('btn-confirm-trade');
    this.btnCancelTrade = document.getElementById('btn-cancel-trade');
    this.btnCloseTradeX = document.getElementById('btn-close-trade-x');

    this.initChatEvents();
    this.initTradeEvents();
    window.networkManager = this;
  }

  connect(userData) {
    if (this.socket) {
      try {
        this.socket.removeAllListeners();
        this.socket.disconnect();
      } catch (_) {}
      this.socket = null;
    }
    this._hasReceivedWeather = false;
    this.socket = io();

    this.socket.on('connect', () => {
      console.log('[Network] Connected to server! Socket ID:', this.socket.id);
      if (window.MainApp && typeof window.MainApp.setServerStatus === 'function') {
        window.MainApp.setServerStatus(true);
      }
      const joinPayload = { ...userData };
      if (window.MainApp && window.MainApp.playerData) {
        const pd = window.MainApp.playerData;
        if (pd.name) joinPayload.name = pd.name;
        if (pd.studentId) joinPayload.studentId = pd.studentId;
        if (pd.grade) joinPayload.grade = pd.grade;
        if (pd.avatar) joinPayload.avatar = pd.avatar;
        if (pd.hairColor) joinPayload.hairColor = pd.hairColor;
        if (pd.outfitColor) joinPayload.outfitColor = pd.outfitColor;
        if (pd.equipment) joinPayload.equipment = pd.equipment;
        if (pd.studentAuthToken) joinPayload.studentAuthToken = pd.studentAuthToken;
        if (pd.teacherToken) joinPayload.teacherToken = pd.teacherToken;
        if (pd.equippedTitle !== undefined) joinPayload.equippedTitle = pd.equippedTitle;
        if (pd.equippedCostume) joinPayload.equippedCostume = pd.equippedCostume;
      }
      if (this.engine && this.engine.player) {
        joinPayload.floor = this.engine.player.floor;
        joinPayload.room = this.engine.player.room;
        joinPayload.x = Math.round(this.engine.player.x);
        joinPayload.y = Math.round(this.engine.player.y);
        joinPayload.direction = this.engine.player.direction;
        if (this.engine.player.gear) joinPayload.gear = this.engine.player.gear;
      }
      this.socket.emit('player_join', joinPayload);

      // Render 콜드 스타트 중 오프라인 입장으로 퀴즈/레시피 풀이 비어 있으면 재조회
      const app = window.MainApp;
      if (app && app.playerData) {
        const g = app.playerData.grade || 1;
        if (app.quizManager && (!app.quizManager.questions || app.quizManager.questions.length === 0)) {
          app.quizManager.loadQuestions(g);
        }
        if (app.craftingManager && (!app.craftingManager.recipes || app.craftingManager.recipes.length === 0)) {
          app.craftingManager.loadRecipes(g);
        }
      }
      if (window.CampusWeather && typeof window.CampusWeather.fetchInitial === 'function') {
        window.CampusWeather.fetchInitial();
      }
    });

    this.socket.on('disconnect', () => {
      console.warn('[Network] Disconnected from server');
      if (this.engine) {
        this.engine.otherPlayers = {};
      }
      this.activeTradePartnerId = null;
      this._hasReceivedWeather = false;
      if (this.modalTrade && !this.modalTrade.classList.contains('hidden')) {
        this.closeTradeModal();
      }
      if (window.BrawlBall) {
        if (typeof window.BrawlBall.resetOnDisconnect === 'function') {
          window.BrawlBall.resetOnDisconnect();
        } else {
          window.BrawlBall.match = null;
          window.BrawlBall.inQueue = false;
        }
      }
      if (window.GymPvpArena && typeof window.GymPvpArena.resetOnDisconnect === 'function') {
        window.GymPvpArena.resetOnDisconnect();
      }
      if (window.MainApp && typeof window.MainApp.setServerStatus === 'function') {
        window.MainApp.setServerStatus(false);
      }
    });

    this.socket.on('connect_error', () => {
      if (window.MainApp && typeof window.MainApp.setServerStatus === 'function') {
        window.MainApp.setServerStatus(false);
      }
    });

    this.socket.on('server_state_sync', (data) => {
      if (window.MainApp && typeof window.MainApp.onServerStateSync === 'function') {
        window.MainApp.onServerStateSync(data);
      }
    });

    this.socket.on('gym2f_pvp_state', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.syncStateFromServer === 'function') {
        window.GymPvpArena.syncStateFromServer(data);
      }
    });
    this.socket.on('gym2f_arena_reset', () => {
      if (window.GymPvpArena && typeof window.GymPvpArena.resetLocalArena === 'function') {
        window.GymPvpArena.resetLocalArena(true);
      }
    });
    this.socket.on('pvp_action', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.handleRemoteAction === 'function') {
        window.GymPvpArena.handleRemoteAction(data);
      }
    });
    this.socket.on('showdown_announcement', (data) => {
      if (data && data.message) {
        this.showGlobalAnnouncement(data.message, { title: '⚔️ 쇼다운 공지', durationMs: 10000 });
      }
    });
    this.socket.on('notice_history_sync', (list) => {
      if (!Array.isArray(list)) return;
      list.slice(-20).forEach(entry => {
        if (entry && entry.text) {
          this.appendNoticeLog({
            kind: entry.kind || 'notice',
            badge: entry.badge || '📢 서버 공지',
            text: entry.text,
            ts: entry.ts || Date.now(),
            silent: true
          });
        }
      });
    });
    this.socket.on('showdown_enter_ring', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.enterRingCorner === 'function') {
        window.GymPvpArena.enterRingCorner(data && data.corner);
      }
    });
    this.socket.on('showdown_match_begin', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onMatchBegin === 'function') {
        window.GymPvpArena.onMatchBegin(data);
      }
    });
    this.socket.on('showdown_hp_update', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onHpUpdate === 'function') {
        window.GymPvpArena.onHpUpdate(data);
      }
    });
    this.socket.on('showdown_match_end', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onMatchEnd === 'function') {
        window.GymPvpArena.onMatchEnd(data);
      }
    });
    this.socket.on('showdown_force_exit', () => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onForceExit === 'function') {
        window.GymPvpArena.onForceExit();
      }
    });
    this.socket.on('showdown_crates_sync', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onCratesSync === 'function') {
        window.GymPvpArena.onCratesSync(data);
      }
    });
    this.socket.on('showdown_crate_quiz', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onCrateQuiz === 'function') {
        window.GymPvpArena.onCrateQuiz(data);
      }
    });
    this.socket.on('showdown_crate_steal', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onCrateSteal === 'function') {
        window.GymPvpArena.onCrateSteal(data);
      }
    });
    this.socket.on('showdown_crate_resolved', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onCrateResolved === 'function') {
        window.GymPvpArena.onCrateResolved(data);
      }
    });
    this.socket.on('showdown_cheer', (data) => {
      if (window.GymPvpArena && typeof window.GymPvpArena.onCheer === 'function') {
        window.GymPvpArena.onCheer(data);
      }
    });

    this.socket.on('server_state_changed', (data) => {
      if (window.MainApp && typeof window.MainApp.onServerStateChanged === 'function') {
        window.MainApp.onServerStateChanged(data);
      }
    });

    this.socket.on('login_notice_updated', (notice) => {
      if (window.MainApp && typeof window.MainApp.onLoginNoticeUpdated === 'function') {
        window.MainApp.onLoginNoticeUpdated(notice);
      }
    });

    this.socket.on('campus_weather_update', (data) => {
      if (window.CampusWeather && typeof window.CampusWeather.applyServerState === 'function') {
        const shouldAnnounce = Boolean(this._hasReceivedWeather);
        this._hasReceivedWeather = true;
        window.CampusWeather.applyServerState(data, shouldAnnounce);
      }
    });

    this.socket.on('server_entry_rejected', (data) => {
      if (window.MainApp && typeof window.MainApp.onServerEntryRejected === 'function') {
        window.MainApp.onServerEntryRejected(data);
      }
    });

    this.socket.on('force_save_and_exit', (data) => {
      if (window.MainApp && typeof window.MainApp.onForceSaveAndExit === 'function') {
        window.MainApp.onForceSaveAndExit(data);
      }
    });

    this.socket.on('init_self', (selfData) => {
      console.log('[Network] Self initialized:', selfData);
      this.engine.player.x = selfData.x;
      this.engine.player.y = selfData.y;
      this.engine.player.floor = selfData.floor;
      this.engine.player.room = selfData.room;
      this.engine.player.name = selfData.name;
      if (selfData.hairColor) this.engine.player.hairColor = selfData.hairColor;
      if (selfData.outfitColor) this.engine.player.outfitColor = selfData.outfitColor;
      if (selfData.isTeacher !== undefined) {
        this.engine.player.isTeacher = selfData.isTeacher;
      }
      if (selfData.teacherToken && window.MainApp && window.MainApp.playerData) {
        window.MainApp.playerData.teacherToken = selfData.teacherToken;
        window.MainApp.playerData.teacherPwd = '';
        if (userData && typeof userData === 'object') {
          delete userData.teacherPwd;
        }
      }
    });

    this.socket.on('current_room_players', (playersList) => {
      this.engine.otherPlayers = {};
      playersList.forEach(p => {
        this.engine.otherPlayers[p.id] = p;
      });
    });

    this.socket.on('player_joined', (p, opts) => {
      if (!p || !p.id) return;
      this.engine.otherPlayers[p.id] = p;
      if (!opts || !opts.silent) {
        this.addSystemChat(`[입장] ${p.name} 님이 들어왔습니다.`);
      }
    });

    this.socket.on('player_moved', (data) => {
      if (!data || typeof data.x !== 'number' || typeof data.y !== 'number') return;
      const p = this.engine.otherPlayers[data.id];
      if (p) {
        if (p.x !== data.x || p.y !== data.y) {
          p.lastMoveAt = Date.now(); // 다른 학생 걷기 애니메이션용
        }
        p.x = data.x;
        p.y = data.y;
        if (data.direction) p.direction = data.direction;
        p.isDashing = !!data.isDashing;
      }
    });

    // 다른 학생이 장비를 바꾸면 외형 갱신
    this.socket.on('player_gear_updated', ({ id, gear }) => {
      const p = this.engine.otherPlayers[id];
      if (p) p.gear = gear;
    });

    // 다른 학생이 코스튬을 바꾸면 외형 갱신
    this.socket.on('player_costume_updated', ({ id, costume }) => {
      const p = this.engine.otherPlayers[id];
      if (p) p.equippedCostume = costume || null;
    });

    // 다른 학생이 호칭을 바꾸면 외형 갱신
    this.socket.on('player_title_updated', ({ id, equippedTitle }) => {
      const p = this.engine.otherPlayers[id];
      if (p) p.equippedTitle = equippedTitle;
    });

    this.socket.on('player_aura_updated', ({ id, magicGemAura, magicGemGroundAura, teacherAuraStyle, teacherGroundAuraStyle }) => {
      const p = this.engine.otherPlayers[id];
      if (p) {
        if (typeof magicGemAura === 'boolean') p.magicGemAura = magicGemAura;
        if (typeof magicGemGroundAura === 'boolean') p.magicGemGroundAura = magicGemGroundAura;
        if (teacherAuraStyle === 'teacher' || teacherAuraStyle === 'prism') p.teacherAuraStyle = teacherAuraStyle;
        if (teacherGroundAuraStyle === 'teacher' || teacherGroundAuraStyle === 'prism') p.teacherGroundAuraStyle = teacherGroundAuraStyle;
      }
    });

    this.socket.on('player_enhance_updated', ({ id, weaponEnhancements }) => {
      const p = this.engine.otherPlayers[id];
      if (p && weaponEnhancements && typeof weaponEnhancements === 'object') {
        p.weaponEnhancements = weaponEnhancements;
      }
    });

    // 다른 학생이 레벨업하면 황금 빛기둥 연출 표시
    this.socket.on('player_level_up_effect', ({ id, level }) => {
      const p = this.engine.otherPlayers[id];
      if (!p) return;
      if (typeof level === 'number' && level > 0) p.level = level;
      if (typeof this.engine.triggerLevelUpEffect === 'function') {
        this.engine.triggerLevelUpEffect(p, level || p.level || 1);
      }
    });

    this.socket.on('player_left', (socketId, opts) => {
      const p = this.engine.otherPlayers[socketId];
      if (p) {
        if (!opts || !opts.silent) {
          this.addSystemChat(`[퇴장] ${p.name} 님이 나갔습니다.`);
        }
        delete this.engine.otherPlayers[socketId];
      }
    });

    // Chat
    this.socket.on('new_chat', (chatItem) => {
      this.renderChat(chatItem);

      const style = chatItem.bubbleStyle || (chatItem.isTeacher ? 'crown' : 'default');
      const now = Date.now();
      // Attach speech bubble over player
      if (chatItem.senderId === this.socket.id) {
        this.engine.player.chatBubble = chatItem.text;
        this.engine.player.chatBubbleStyle = style;
        this.engine.player.chatBubbleCreatedAt = now;
        this.engine.player.chatBubbleExpires = now + 4500;
      } else if (this.engine.otherPlayers[chatItem.senderId]) {
        const op = this.engine.otherPlayers[chatItem.senderId];
        op.chatBubble = chatItem.text;
        op.chatBubbleStyle = style;
        op.chatBubbleCreatedAt = now;
        op.chatBubbleExpires = now + 4500;
      }
    });

    this.socket.on('daily_champions_update', (snapshot) => {
      if (snapshot && window.MainApp) {
        window.MainApp.dailyChatChampions = snapshot;
      }
    });

    this.socket.on('treasure_chest_update', (state) => {
      if (window.MainApp && typeof window.MainApp.onTreasureChestUpdate === 'function') {
        window.MainApp.onTreasureChestUpdate(state);
      }
    });

    this.socket.on('treasure_chest_claimed', (info) => {
      if (window.MainApp && typeof window.MainApp.onTreasureChestClaimed === 'function') {
        window.MainApp.onTreasureChestClaimed(info);
      }
    });

    this.socket.on('chat_deleted', ({ chatId } = {}) => {
      if (typeof chatId !== 'string' || !chatId.startsWith('chat_')) return;
      const el = document.getElementById(chatId);
      if (el && (!this.chatMessagesEl || this.chatMessagesEl.contains(el))) el.remove();
    });

    this.socket.on('chat_message', (data) => {
      if (!data) return;
      if (data.system || !data.senderName) {
        if (data.message || data.text) this.addSystemChat(data.message || data.text);
      } else {
        this.renderChat({
          ...data,
          id: data.id || ('chat_' + Date.now()),
          text: data.text !== undefined ? data.text : (data.message || '')
        });
      }
    });

    this.socket.on('chat_muted', ({ message }) => {
      if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
        window.RPGDialog.show('채팅 제한 안내', message, '⚠️');
      } else {
        alert(`⚠️ ${message}`);
      }
    });

    // Teacher Announcements
    this.socket.on('teacher_announcement_popup', (payload) => {
      const msg = (payload && typeof payload === 'object') ? payload.message : String(payload || '');
      this.showGlobalAnnouncement(msg, (payload && typeof payload === 'object') ? payload : {});
    });

    this.socket.on('teacher_action_alert', ({ message }) => {
      this.addSystemChat(message);
    });

    this.socket.on('abuse_warning_popup', ({ message } = {}) => {
      const warnMsg = `⚠️ ${message || '어뷰징 활동이 발견되었습니다. 관리자에게 문의하세요'}`;
      setTimeout(() => {
        if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') {
          window.RPGDialog.showAlert(warnMsg);
        } else {
          alert(warnMsg);
        }
      }, 450);
    });

    this.socket.on('player_kicked', ({ message }) => {
      const kickMsg = `⛔ ${message || '선생님에 의해 서버에서 강퇴되었습니다.'}`;
      if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') {
        window.RPGDialog.showAlert(kickMsg, () => window.location.reload());
      } else {
        alert(kickMsg);
        window.location.reload();
      }
    });

    this.socket.on('teacher_student_list', (list) => {
      if (window.MainApp && window.MainApp.renderTeacherStudentList) {
        window.MainApp.renderTeacherStudentList(list);
      }
    });

    this.socket.on('teacher_chat_log', (item) => {
      if (window.MainApp && typeof window.MainApp.onTeacherChatLog === 'function') {
        window.MainApp.onTeacherChatLog(item);
      }
    });

    // Real-Time Student Progress Sync & Reset by Teacher
    this.socket.on('student_progress_sync_from_admin', (progress) => {
      if (progress && progress.studentAuthToken && window.MainApp && window.MainApp.playerData) {
        window.MainApp.playerData.studentAuthToken = progress.studentAuthToken;
      }
      if (window.MainApp && window.MainApp.onAdminProgressSynced) {
        window.MainApp.onAdminProgressSynced(progress);
      }
    });

    this.socket.on('revive_scroll_inventory_sync', (data) => {
      if (data && Array.isArray(data.inventory) && window.MainApp && window.MainApp.playerData) {
        window.MainApp.playerData.inventory = data.inventory;
        if (typeof window.MainApp.saveProgress === 'function') {
          window.MainApp.saveProgress(false);
        }
        if (window.MainApp.modalInventory && !window.MainApp.modalInventory.classList.contains('hidden') && typeof window.MainApp.openInventory === 'function') {
          window.MainApp.openInventory();
        }
      }
    });

    this.socket.on('student_progress_reset_by_admin', (data) => {
      if (window.MainApp && window.MainApp.onAdminProgressReset) {
        window.MainApp.onAdminProgressReset(data);
      }
    });

    // Boss Raid Event Sync
    this.socket.on('boss_raid_state', (state) => {
      if (window.MainApp && window.MainApp.onBossRaidStateUpdate) {
        window.MainApp.onBossRaidStateUpdate(state);
      }
    });

    // Memorial Plaza Mid-Boss (백년의 대리석 수호거상) Sync
    this.socket.on('memorial_midboss_sync', (state) => {
      if (window.MainApp && typeof window.MainApp.onMemorialMidBossSync === 'function') {
        window.MainApp.onMemorialMidBossSync(state);
      }
    });

    this.socket.on('memorial_midboss_spawned', (state) => {
      if (window.MainApp && typeof window.MainApp.onMemorialMidBossSpawned === 'function') {
        window.MainApp.onMemorialMidBossSpawned(state);
      }
    });

    this.socket.on('memorial_midboss_defeated', (data) => {
      if (window.MainApp && typeof window.MainApp.onMemorialMidBossDefeated === 'function') {
        window.MainApp.onMemorialMidBossDefeated(data);
      }
    });

    this.socket.on('boss_raid_hp_sync', (data) => {
      if (window.MainApp && window.MainApp.onBossRaidHpSync) {
        window.MainApp.onBossRaidHpSync(data);
      }
    });

    this.socket.on('boss_raid_force_warp', ({ floor, room, x, y }) => {
      if (this.engine) {
        if (x !== undefined && y !== undefined) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 16 + Math.random() * 36;
          const targetX = Math.round(x + Math.cos(angle) * radius);
          const targetY = Math.round(y + Math.sin(angle) * radius);
          if (this.engine.player) {
            this.engine.player.floor = floor !== undefined ? floor : 1;
          }
          this.engine.warpToRoom(room || 'playground', room === 'playground' ? '숭실 운동장' : (room || '1학년 2반'), targetX, targetY);
        } else {
          this.engine.teleportTo(floor || 7, room || 'room_702');
        }
      }
    });

    this.socket.on('teacher_summon_all', ({ floor, room, x, y, teacherName }) => {
      if (this.engine && !this.engine.player.isTeacher) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 24 + Math.random() * 48;
        const targetX = Math.round((x !== undefined ? x : 15 * 32) + Math.cos(angle) * radius);
        const targetY = Math.round((y !== undefined ? y : 10 * 32) + Math.sin(angle) * radius);

        this.engine.teleportTo(floor, room, targetX, targetY);
        this.addSystemChat(`🌀 ${teacherName || '선생님'}의 위치로 전원 소환되었습니다!`);
      }
    });

    this.socket.on('boss_raid_cleared', (data) => {
      if (window.MainApp && window.MainApp.onBossRaidCleared) {
        window.MainApp.onBossRaidCleared(data);
      }
    });

    this.socket.on('boss_raid_timeout', (data) => {
      if (window.MainApp && window.MainApp.onBossRaidTimeout) {
        window.MainApp.onBossRaidTimeout(data);
      }
    });

    this.socket.on('boss_raid_wiped', (data) => {
      if (window.MainApp && window.MainApp.onBossRaidWiped) {
        window.MainApp.onBossRaidWiped(data);
      }
    });

    this.socket.on('boss_raid_force_warp_hallway', (data = {}) => {
      const app = window.MainApp;
      const isTeacher = !!(
        (app && app.playerData && app.playerData.isTeacher) ||
        (this.engine && this.engine.player && this.engine.player.isTeacher)
      );
      if (isTeacher) return;

      const isSoloOpen = !!(
        app &&
        app.activeRaidConfig &&
        app.activeRaidConfig.mode === 'solo' &&
        app.modalBossRaid &&
        !app.modalBossRaid.classList.contains('hidden')
      );
      if (isSoloOpen) return;

      const targetRoom = (data && data.targetRoom) || 'room_702';
      if (this.engine && this.engine.player && this.engine.player.room === targetRoom) {
        if (targetRoom === 'playground') {
          const inBrawl = !!(window.BrawlBall && (window.BrawlBall.match || window.BrawlBall.inQueue));
          const inFieldMob = !!(app && app.currentFieldMob);
          const inCoopBossModal = !!(app && app.modalBossRaid && !app.modalBossRaid.classList.contains('hidden'));
          const attackedBoss = !!(app && app.bossState && app.bossState.hasAttacked);
          if (inBrawl || inFieldMob || (!inCoopBossModal && !attackedBoss)) {
            return;
          }
        }
        if (app && typeof app.closeBossRaidModal === 'function') {
          app.closeBossRaidModal({ resetMechanics: true });
        } else if (app && app.modalBossRaid) {
          app.modalBossRaid.classList.add('hidden');
        }
        if (window.BattleMechanics && typeof window.BattleMechanics.resetBattle === 'function') {
          window.BattleMechanics.resetBattle('raid');
        }
        this.engine.teleportTo(7, 'hallway', 15 * 32, 10 * 32);
        this.addSystemChat('💨 보스전에서 복도로 튕겨져 나왔습니다!');
      }
    });

    this.socket.on('field_monsters_state', (state) => {
      if (window.MainApp && window.MainApp.onFieldMonstersState) {
        window.MainApp.onFieldMonstersState(state);
      }
    });

    // 3v3 Brawl Ball Listeners
    this.socket.on('brawl_queue_updated', (data) => {
      if (window.BrawlBall && window.BrawlBall.onQueueUpdated) {
        window.BrawlBall.onQueueUpdated(data);
      }
    });

    this.socket.on('brawl_match_started', (data) => {
      if (data && data.match && window.BrawlBall && window.BrawlBall.onMatchStarted) {
        window.BrawlBall.onMatchStarted(data.match);
      }
    });

    this.socket.on('brawl_match_tick', (data) => {
      if (window.BrawlBall && window.BrawlBall.onMatchTick) {
        window.BrawlBall.onMatchTick(data);
      }
    });

    this.socket.on('brawl_ball_kicked', (data) => {
      if (window.BrawlBall && window.BrawlBall.onBallKicked) {
        window.BrawlBall.onBallKicked(data);
      }
    });

    this.socket.on('brawl_player_tackled', (data) => {
      if (window.BrawlBall && window.BrawlBall.onPlayerTackled) {
        window.BrawlBall.onPlayerTackled(data);
      }
    });

    this.socket.on('brawl_tackle_hit_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onTackleHit) {
        window.BrawlBall.onTackleHit(data);
      }
    });

    this.socket.on('brawl_shield_deflect_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onShieldDeflect) {
        window.BrawlBall.onShieldDeflect(data);
      }
    });

    this.socket.on('brawl_super_shot_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onSuperShot) {
        window.BrawlBall.onSuperShot(data);
      }
    });

    this.socket.on('brawl_mega_tackle_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onMegaTackle) {
        window.BrawlBall.onMegaTackle(data);
      }
    });

    this.socket.on('brawl_obstacle_break_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onObstacleBroken) {
        window.BrawlBall.onObstacleBroken(data);
      }
    });

    this.socket.on('brawl_powerup_spawned_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onPowerupSpawned) {
        window.BrawlBall.onPowerupSpawned(data);
      }
    });

    this.socket.on('brawl_powerup_collected_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onPowerupCollected) {
        window.BrawlBall.onPowerupCollected(data);
      }
    });

    this.socket.on('brawl_ball_synced', (data) => {
      if (window.BrawlBall && window.BrawlBall.onBallSynced) {
        window.BrawlBall.onBallSynced(data);
      }
    });

    this.socket.on('brawl_goal_scored_event', (data) => {
      if (window.BrawlBall && window.BrawlBall.onGoalScored) {
        window.BrawlBall.onGoalScored(data);
      }
    });

    this.socket.on('brawl_ball_reset', (data) => {
      if (window.BrawlBall && window.BrawlBall.onBallReset) {
        window.BrawlBall.onBallReset(data.ball, data.kickoffUntil);
      }
    });

    this.socket.on('brawl_match_rewards', (data) => {
      if (window.BrawlBall && window.BrawlBall.onMatchRewards) {
        window.BrawlBall.onMatchRewards(data);
      }
    });

    this.socket.on('brawl_match_ended', (data) => {
      if (window.BrawlBall && window.BrawlBall.onMatchEnded) {
        window.BrawlBall.onMatchEnded(data);
      }
    });

    this.socket.on('field_monster_defeated_sync', (data) => {
      if (window.MainApp && window.MainApp.onFieldMonsterDefeatedSync) {
        window.MainApp.onFieldMonsterDefeatedSync(data);
      }
    });

    this.socket.on('player_status_updated', (data) => {
      if (this.engine.otherPlayers[data.id]) {
        this.engine.otherPlayers[data.id].isFallen = data.isFallen;
      }
    });

    this.socket.on('revive_requested', (data) => {
      if (data && data.name && window.MainApp && typeof window.MainApp.showToast === 'function') {
        window.MainApp.showToast(`🆘 [${data.name}]님이 쓰러져 부활을 요청하고 있습니다! (부활 주문서로 도와주세요)`, 'warning');
      }
    });

    this.socket.on('player_revive_offered', (data) => {
      if (window.MainApp && window.MainApp.onPlayerReviveOffered) {
        window.MainApp.onPlayerReviveOffered(data);
      }
    });

    // Item granted by Teacher
    this.socket.on('item_granted', (data) => {
      if (window.MainApp && window.MainApp.onItemGranted) {
        window.MainApp.onItemGranted(data);
      }
    });

    // Plant Water Count Synchronization
    this.socket.on('plant_water_sync', (data) => {
      if (this.engine && this.engine.setPlantWaterCount) {
        this.engine.setPlantWaterCount(data.waterCount);
      }
      if (window.MainApp && window.MainApp.onPlantWaterSynced) {
        window.MainApp.onPlantWaterSynced(data);
      }
    });

    // Real-Time Leaderboard TOP 5
    this.socket.on('leaderboard_data', (data) => {
      if (window.MainApp && window.MainApp.onLeaderboardData) {
        window.MainApp.onLeaderboardData(data);
      }
    });

    // 1:1 Trade (Disabled)
    this.socket.on('trade_requested', ({ requesterId, requesterName }) => {
      const msg = `[알림] '${requesterName}' 학생이 교환을 시도했으나 현재 학생 간 교환은 비활성화 상태입니다.`;
      if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') {
        window.RPGDialog.showAlert(msg);
      } else {
        alert(msg);
      }
    });

    this.socket.on('trade_started', ({ partnerId, partnerName }) => {
      this.activeTradePartnerId = partnerId;
      this.openTradeModal(partnerName);
    });

    this.socket.on('trade_partner_offer', (offer) => {
      this.tradePartnerGoldDisplay.innerText = `${offer.gold || 0} G`;
      this.tradePartnerBox.innerHTML = '';
      if (offer.items && offer.items.length > 0) {
        offer.items.forEach(i => {
          const itemEl = document.createElement('div');
          itemEl.innerText = `${i.name} x${i.count}`;
          this.tradePartnerBox.appendChild(itemEl);
        });
      } else {
        this.tradePartnerBox.innerHTML = '<p>등록된 아이템 없음</p>';
      }
    });

    this.socket.on('trade_complete', ({ newGold }) => {
      const msg = '🎉 1:1 친구 교환이 성공적으로 완료되었습니다!';
      if (window.RPGDialog && typeof window.RPGDialog.showAlert === 'function') {
        window.RPGDialog.showAlert(msg);
      } else {
        alert(msg);
      }
      if (window.MainApp && newGold !== undefined) {
        window.MainApp.setGold(newGold);
      }
      this.closeTradeModal();
    });
  }

  sendMove(dataOrX, y, direction) {
    if (!this.socket || !this.socket.connected) return;
    const payload = (typeof dataOrX === 'object' && dataOrX !== null)
      ? dataOrX
      : { x: dataOrX, y, direction: direction || 'down' };
    if (typeof payload.x === 'number' && typeof payload.y === 'number') {
      this.socket.emit('player_move', payload);
    }
  }

  changeLocation(data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('change_location', data);
    }
  }

  sendTitleUpdate(title) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('player_title_update', title);
    }
  }

  initChatEvents() {
    if (this.btnSendChat) {
      this.btnSendChat.addEventListener('click', () => this.sendChatMessage());
    }
    if (this.chatInput) {
      this.chatInput.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          this.sendChatMessage();
          this.chatInput.blur();
        }
      });
    }

    // Quick Phrases
    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-text');
        if (text && this.socket && this.socket.connected) {
          this.socket.emit('send_chat', text);
        }
      });
    });
  }

  sendChatMessage() {
    if (!this.chatInput) return;
    const text = this.chatInput.value.trim();
    if (!text || !this.socket || !this.socket.connected) return;
    this.socket.emit('send_chat', text);
    this.chatInput.value = '';
  }

  renderChat(item) {
    const row = document.createElement('div');
    const style = item.bubbleStyle || (item.isTeacher ? 'crown' : 'default');
    row.className = 'chat-bubble-row' + (style && style !== 'default' ? ` chat-style-${style}` : '');
    row.id = item.id;
    const isTeacher = Boolean(item.isTeacher);
    const senderSpan = document.createElement('span');
    senderSpan.className = 'chat-sender';
    if (isTeacher || style === 'crown') {
      senderSpan.style.color = '#fbbf24';
      senderSpan.style.fontWeight = 'bold';
      senderSpan.textContent = `👑 [교사 ${item.senderName || '갓준철'}]:`;
    } else if (style === 'flame') {
      senderSpan.style.color = '#fb923c';
      senderSpan.style.fontWeight = 'bold';
      senderSpan.textContent = `🔥 [${item.senderName || '학생'}]:`;
    } else if (style === 'lightning') {
      senderSpan.style.color = '#38bdf8';
      senderSpan.style.fontWeight = 'bold';
      senderSpan.textContent = `⚡ [${item.senderName || '학생'}]:`;
    } else if (style === 'rainbow') {
      senderSpan.style.color = '#c084fc';
      senderSpan.style.fontWeight = 'bold';
      senderSpan.textContent = `🌈 [${item.senderName || '학생'}]:`;
    } else {
      senderSpan.textContent = `[${item.senderName || '학생'}]:`;
    }
    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = item.text || '';
    row.appendChild(senderSpan);
    if (!isTeacher && item.classBadge) {
      const clsBadgeSpan = document.createElement('span');
      clsBadgeSpan.className = 'chat-class-gold-badge';
      clsBadgeSpan.textContent = `👑 ${item.classBadge}`;
      row.insertBefore(clsBadgeSpan, senderSpan);
      row.insertBefore(document.createTextNode(' '), senderSpan);
    }
    row.appendChild(document.createTextNode(' '));
    row.appendChild(textSpan);
    this.chatMessagesEl.appendChild(row);
    while (this.chatMessagesEl.children.length > 150) {
      this.chatMessagesEl.removeChild(this.chatMessagesEl.firstChild);
    }
    this.chatMessagesEl.scrollTop = this.chatMessagesEl.scrollHeight;
    if (window.MainApp && typeof window.MainApp.notifyMobileChatUnread === 'function') {
      window.MainApp.notifyMobileChatUnread();
    }
  }

  addSystemChat(text) {
    const row = document.createElement('div');
    row.className = 'chat-bubble-row';
    row.style.color = '#fbbf24';
    row.style.fontStyle = 'italic';
    row.innerText = text;
    this.chatMessagesEl.appendChild(row);
    while (this.chatMessagesEl.children.length > 150) {
      this.chatMessagesEl.removeChild(this.chatMessagesEl.firstChild);
    }
    this.chatMessagesEl.scrollTop = this.chatMessagesEl.scrollHeight;
  }

  // 1:1 Trade Methods (Disabled per teacher policy)
  requestTrade(targetId, targetName) {
    const msg = '학생 간 1:1 교환 기능은 현재 비활성화되어 있습니다.\n아이템이나 골드가 필요하면 선생님께 요청하세요!';
    if (window.RPGDialog && typeof window.RPGDialog.show === 'function') {
      window.RPGDialog.show('거래 안내', msg, '🤝');
    } else {
      alert(`🤝 ${msg}`);
    }
    return;
  }

  initTradeEvents() {
    this.btnConfirmTrade.addEventListener('click', () => {
      const myGold = parseInt(this.tradeMyGoldInput.value) || 0;
      if (this.socket && this.activeTradePartnerId) {
        this.socket.emit('trade_execute', {
          targetId: this.activeTradePartnerId,
          myOffer: { gold: myGold, items: [] },
          partnerOffer: { gold: 0, items: [] }
        });
      }
    });

    this.tradeMyGoldInput.addEventListener('input', () => {
      const myGold = parseInt(this.tradeMyGoldInput.value) || 0;
      if (this.socket && this.activeTradePartnerId) {
        this.socket.emit('trade_offer_update', {
          targetId: this.activeTradePartnerId,
          offer: { gold: myGold, items: [] }
        });
      }
    });

    this.btnCancelTrade.addEventListener('click', () => this.closeTradeModal());
    this.btnCloseTradeX.addEventListener('click', () => this.closeTradeModal());
  }

  openTradeModal(partnerName) {
    this.tradeMyName.innerText = this.engine.player.name || '나';
    this.tradePartnerName.innerText = partnerName || '친구';
    this.tradeMyGoldInput.value = '0';
    this.tradePartnerGoldDisplay.innerText = '0 G';
    this.modalTrade.classList.remove('hidden');
  }

  closeTradeModal() {
    this.modalTrade.classList.add('hidden');
    this.activeTradePartnerId = null;
  }

  waterPlant(amt = 1) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('water_plant', amt);
    }
  }

  setPlantWaterCountTeacher(count) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('teacher_set_plant_water', { count });
    }
  }

  requestAcidRainSeat(studentData, callback) {
    if (!this.socket || !this.socket.connected) {
      if (callback) callback({ allowed: true, seatIndex: 0 });
      return;
    }
    this.socket.emit('request_acid_rain_seat', studentData, (res) => {
      if (callback) callback(res);
    });
  }

  leaveAcidRainSeat() {
    if (this.socket && this.socket.connected) {
      this.socket.emit('leave_acid_rain_seat');
    }
  }

  // 3v3 Brawl Ball Emitters
  joinBrawlQueue(userData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_queue_join', userData);
    }
  }

  leaveBrawlQueue() {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_queue_leave');
    }
  }

  startBrawlTest(userData = {}) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_queue_start_test', userData);
    }
  }

  sendBrawlKick(kickData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_ball_kick', kickData);
    }
  }

  sendBrawlTackle(tackleData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_player_tackle', tackleData);
    }
  }

  sendBrawlTackleHit(hitData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_tackle_hit', hitData);
    }
  }

  sendBrawlShieldDeflect(deflectData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_shield_deflect', deflectData);
    }
  }

  sendBrawlBallSync(ballData) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_ball_sync', ballData);
    }
  }

  notifyBrawlGoal(team, scorerName, ballX, ballY) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_goal_scored', { team, scorerName, ballX, ballY });
    }
  }

  sendBrawlSuperShot(data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_super_shot', data);
    }
  }

  sendBrawlMegaTackle(data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_mega_tackle', data);
    }
  }

  sendBrawlObstacleBreak(data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_obstacle_break', data);
    }
  }

  sendBrawlPowerupCollected(data) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('brawl_powerup_collected', data);
    }
  }

  showGlobalAnnouncement(message, opts = {}) {
    if (!this.announcementBanner || !this.announcementText) return;
    const text = String(message || '').trim();
    if (!text) return;
    const isBoss = opts.variant === 'boss' || /보스|출현|강림|레이드/.test(text);
    const badgeLabel = opts.title || (isBoss ? '보스 출현 경보' : '선생님 전체 공지');
    this.appendNoticeLog({
      kind: isBoss ? 'boss' : 'notice',
      badge: (isBoss ? '🔥 ' : '📢 ') + badgeLabel,
      text,
      ts: Date.now(),
      silent: false
    });
    this.announcementBanner.classList.toggle('is-boss-alert', isBoss);
    if (this.announcementIcon) {
      this.announcementIcon.textContent = isBoss ? '🔥' : '📢';
    }
    if (this.announcementBadge) {
      this.announcementBadge.textContent = badgeLabel;
    }
    this.announcementText.innerText = text;
    this.announcementBanner.classList.remove('hidden');
    document.body.classList.add('has-global-announcement');
    // 등장 애니메이션 재시작
    this.announcementBanner.style.animation = 'none';
    void this.announcementBanner.offsetWidth;
    this.announcementBanner.style.animation = '';

    if (window.AudioManager) {
      try {
        if (isBoss && typeof window.AudioManager.playFanfare === 'function') {
          window.AudioManager.playFanfare();
        } else if (typeof window.AudioManager.playSelect === 'function') {
          window.AudioManager.playSelect();
        }
      } catch (e) {}
    }

    const durationMs = Number(opts.durationMs) > 0 ? Number(opts.durationMs) : (isBoss ? 12000 : 10000);
    if (this._announcementTimer) clearTimeout(this._announcementTimer);
    this._announcementTimer = setTimeout(() => {
      this._announcementTimer = null;
      if (this.announcementBanner) this.announcementBanner.classList.add('hidden');
      document.body.classList.remove('has-global-announcement');
    }, durationMs);
  }

  _initChatNoticeTabs() {
    const btnAll = document.getElementById('btn-chat-tab-all');
    const btnNotice = document.getElementById('btn-chat-tab-notice');
    const quickEl = document.getElementById('quick-phrases');
    const inputRow = document.getElementById('chat-input-row');
    if (!btnAll || !btnNotice) return;

    const setTab = (mode) => {
      this.activeChatTab = mode;
      const isNotice = (mode === 'notice');
      btnAll.classList.toggle('active', !isNotice);
      btnNotice.classList.toggle('active', isNotice);
      if (this.chatMessagesEl) this.chatMessagesEl.classList.toggle('hidden', isNotice);
      if (this.chatNoticeLogsEl) this.chatNoticeLogsEl.classList.toggle('hidden', !isNotice);
      if (quickEl) quickEl.classList.toggle('hidden', isNotice);
      if (inputRow) inputRow.classList.toggle('hidden', isNotice);
      if (this.chatNoticeCapHintEl) this.chatNoticeCapHintEl.classList.toggle('hidden', !isNotice);
      if (isNotice) {
        this.noticeUnread = 0;
        if (this.chatNoticeUnreadEl) this.chatNoticeUnreadEl.classList.add('hidden');
        if (this.chatNoticeLogsEl) this.chatNoticeLogsEl.scrollTop = this.chatNoticeLogsEl.scrollHeight;
      }
    };

    btnAll.addEventListener('click', () => setTab('chat'));
    btnNotice.addEventListener('click', () => setTab('notice'));
  }

  appendNoticeLog({ kind = 'notice', badge = '📢 알림', text = '', ts = Date.now(), silent = false } = {}) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return;
    const last = this.noticeHistory[this.noticeHistory.length - 1];
    if (last && last.text === cleanText && Math.abs((ts || Date.now()) - last.ts) < 1500) return;

    this.noticeHistory.push({ kind, badge, text: cleanText, ts: Number(ts) || Date.now() });
    if (this.noticeHistory.length > 20) {
      this.noticeHistory = this.noticeHistory.slice(-20);
    }

    if (!silent && this.activeChatTab !== 'notice') {
      this.noticeUnread = Math.min(20, (this.noticeUnread || 0) + 1);
      if (this.chatNoticeUnreadEl) {
        this.chatNoticeUnreadEl.textContent = String(this.noticeUnread);
        this.chatNoticeUnreadEl.classList.remove('hidden');
      }
      if (window.MainApp && typeof window.MainApp.notifyMobileChatUnread === 'function') {
        window.MainApp.notifyMobileChatUnread();
      }
    }

    if (!this.chatNoticeLogsEl) return;
    const esc = (s) => String(s || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const fmtTime = (t) => {
      const d = new Date(t);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      return `${hh}:${mm}`;
    };

    this.chatNoticeLogsEl.innerHTML = this.noticeHistory.map(item => `
      <div class="chat-notice-card kind-${esc(item.kind)}">
        <div class="chat-notice-head">
          <span class="chat-notice-badge">${esc(item.badge)}</span>
          <span class="chat-notice-time">${fmtTime(item.ts)}</span>
        </div>
        <div class="chat-notice-text">${esc(item.text)}</div>
      </div>
    `).join('');
    this.chatNoticeLogsEl.scrollTop = this.chatNoticeLogsEl.scrollHeight;
  }

  toggleServerState(isOpen, message) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('teacher_toggle_server_state', {
        isOpen,
        message,
        token: (window.MainApp && window.MainApp.playerData && window.MainApp.playerData.teacherToken) || ''
      });
    }
  }

}

window.NetworkManager = NetworkManager;
