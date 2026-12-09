/**
 * 羽球爐石 · 酒館排場神器
 * Main application state, setup editor, mutual A<->B player binding,
 * auto/manual start on 4/4 full, pre-schedule queue (預排上場),
 * 4 thematic scenes with side-wing ornaments, Hearthstone hand fanning,
 * pointer drag-and-drop, smart matchmaking, timers, and 2x voice announcer.
 */
(() => {
  const STORAGE_KEY = 'badminton_hearthstone_session_v1';
  const SCENE_STORAGE_KEY = 'badminton_hearthstone_scene_v1';
  const { LEVEL_MIN, LEVEL_MAX, PRESETS, DEFAULT_NAMES, getTierInfo, getAvatarSVG } = window.BadmintonData;
  const { SCENES, getSceneArt } = window.BadmintonScenes;
  const sound = window.TavernSound;
  const announcer = window.TavernAnnouncer;

  let draftTempSeq = 1;
  let preQueueIdSeq = 1;

  // =========================================================================
  // STATE
  // =========================================================================
  const setupDraft = {
    courtCount: 2,
    courtModes: ['fun', 'fun', 'fun', 'fun', 'fun', 'fun'], // 'fun' | 'competitive'
    playerCount: 12,
    preset: 'intermediate',
    minLevel: 5,
    maxLevel: 10,
    roster: [], // [{ tempId, name, level, avatarIndex, boundToTempId }]
  };

  function createEmptyPreQueue() {
    return { id: `pq_${Date.now()}_${preQueueIdSeq++}`, slots: [null, null, null, null] };
  }

  let state = {
    started: false,
    courtCount: 2,
    players: [], // [{ id, name, level, gamesPlayed, avatarIndex, resting, lastMatchSeq, boundToId }]
    courts: [],  // [{ id, name, slots: [id|null,...], isPlaying, startedAt, lastAnnouncedSig }]
    preQueues: [createEmptyPreQueue()],
    activePreQueueIdx: 0,
    preQueueOpen: true,
    autoStartWhenFull: true,
    autoPromotePreQueue: true,
    optimizeComboTime: true,
    avoidBackToBack: true,
    preferMixedDoubles: false,
    feePerPlayer: 200,
    shuttleCount: 0,
    comboStats: { matchups: {}, pairs: {} },
    scene: 'tavern',
    matchHistory: [],
    matchSeq: 0,
    sortMode: 'played',
    selectedPlayerId: null,
  };

  let activeComboTab = 'matchups';
  let pendingFinishCourtId = null;
  const undoStack = []; // [{ label, snapshot }]
  const MAX_UNDO = 15;

  const drag = {
    active: false,
    pending: false,
    pointerId: null,
    pointerType: 'mouse',
    playerId: null,
    sourceType: null, // 'hand' | 'slot' | 'prequeue'
    sourceCourtId: null,
    sourceQueueIdx: null,
    sourceSlotIdx: null,
    sourceEl: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    tilt: 0,
    ghostEl: null,
    hoveredTargetEl: null,
    hoveredHandDock: false,
  };

  function isCompactMobile() {
    return window.innerWidth <= 900 || window.innerHeight <= 540;
  }

  let lastHoverSoundAt = 0;
  let timerInterval = null;
  let portraitDismissed = false;

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const els = {
    portraitHint: document.getElementById('portraitHint'),
    dismissPortraitBtn: document.getElementById('dismissPortraitBtn'),

    setupScreen: document.getElementById('setupScreen'),
    resumeSessionBtn: document.getElementById('resumeSessionBtn'),
    courtCountPicker: document.getElementById('courtCountPicker'),
    setupCourtModes: document.getElementById('setupCourtModes'),
    playerCountInput: document.getElementById('playerCountInput'),
    decPlayerBtn: document.getElementById('decPlayerBtn'),
    incPlayerBtn: document.getElementById('incPlayerBtn'),
    presetPicker: document.getElementById('presetPicker'),
    minLevelRange: document.getElementById('minLevelRange'),
    maxLevelRange: document.getElementById('maxLevelRange'),
    minLevelVal: document.getElementById('minLevelVal'),
    maxLevelVal: document.getElementById('maxLevelVal'),
    randomizeLevelsBtn: document.getElementById('randomizeLevelsBtn'),
    uniformLevelBtn: document.getElementById('uniformLevelBtn'),
    rosterCountBadge: document.getElementById('rosterCountBadge'),
    setupRosterList: document.getElementById('setupRosterList'),
    toggleImportBtn: document.getElementById('toggleImportBtn'),
    importBox: document.getElementById('importBox'),
    importTextarea: document.getElementById('importTextarea'),
    cancelImportBtn: document.getElementById('cancelImportBtn'),
    applyImportBtn: document.getElementById('applyImportBtn'),
    setupSummaryText: document.getElementById('setupSummaryText'),
    startArenaBtn: document.getElementById('startArenaBtn'),

    arenaApp: document.getElementById('arenaApp'),
    hudCourts: document.getElementById('hudCourts'),
    hudTotal: document.getElementById('hudTotal'),
    hudWaiting: document.getElementById('hudWaiting'),
    hudMatches: document.getElementById('hudMatches'),
    hudShuttles: document.getElementById('hudShuttles'),
    hudShuttleBtn: document.getElementById('hudShuttleBtn'),
    hudHistoryCount: document.getElementById('hudHistoryCount'),
    hudPreQueueCount: document.getElementById('hudPreQueueCount'),
    hamburgerMenuBtn: document.getElementById('hamburgerMenuBtn'),
    sideMenuBackdrop: document.getElementById('sideMenuBackdrop'),
    sideMenuDrawer: document.getElementById('sideMenuDrawer'),
    closeSideMenuBtn: document.getElementById('closeSideMenuBtn'),
    sceneSelect: document.getElementById('sceneSelect'),
    togglePreQueueBtn: document.getElementById('togglePreQueueBtn'),
    autoFillAllBtn: document.getElementById('autoFillAllBtn'),
    undoBtn: document.getElementById('undoBtn'),
    manageRosterBtn: document.getElementById('manageRosterBtn'),
    historyBtn: document.getElementById('historyBtn'),
    voiceToggleBtn: document.getElementById('voiceToggleBtn'),
    soundToggleBtn: document.getElementById('soundToggleBtn'),
    fullscreenBtn: document.getElementById('fullscreenBtn'),
    backToSetupBtn: document.getElementById('backToSetupBtn'),

    sceneWingLeft: document.getElementById('sceneWingLeft'),
    sceneWingRight: document.getElementById('sceneWingRight'),

    preQueueBar: document.getElementById('preQueueBar'),
    preQueueTabs: document.getElementById('preQueueTabs'),
    addPreQueueBtn: document.getElementById('addPreQueueBtn'),
    preQueueSubHint: document.getElementById('preQueueSubHint'),
    preQueueSlots: document.getElementById('preQueueSlots'),
    autoFillPreQueueBtn: document.getElementById('autoFillPreQueueBtn'),
    deployPreQueueBtn: document.getElementById('deployPreQueueBtn'),
    clearPreQueueBtn: document.getElementById('clearPreQueueBtn'),

    courtsGrid: document.getElementById('courtsGrid'),
    handDock: document.getElementById('handDock'),
    handCountNum: document.getElementById('handCountNum'),
    sortPills: document.getElementById('sortPills'),
    handViewport: document.getElementById('handViewport'),
    handCards: document.getElementById('handCards'),
    handScrollLeft: document.getElementById('handScrollLeft'),
    handScrollRight: document.getElementById('handScrollRight'),
    selectedHintBox: document.getElementById('selectedHintBox'),

    dragLayer: document.getElementById('dragLayer'),
    fxLayer: document.getElementById('fxLayer'),
    broadcastBanner: document.getElementById('broadcastBanner'),
    broadcastPassBadge: document.getElementById('broadcastPassBadge'),
    broadcastText: document.getElementById('broadcastText'),
    stopBroadcastBtn: document.getElementById('stopBroadcastBtn'),
    toastContainer: document.getElementById('toastContainer'),

    rosterModal: document.getElementById('rosterModal'),
    autoStartAutoBtn: document.getElementById('autoStartAutoBtn'),
    autoStartManualBtn: document.getElementById('autoStartManualBtn'),
    autoPromoteOnBtn: document.getElementById('autoPromoteOnBtn'),
    autoPromoteOffBtn: document.getElementById('autoPromoteOffBtn'),
    optComboTimeOnBtn: document.getElementById('optComboTimeOnBtn'),
    optComboTimeOffBtn: document.getElementById('optComboTimeOffBtn'),
    avoidB2BOnBtn: document.getElementById('avoidB2BOnBtn'),
    avoidB2BOffBtn: document.getElementById('avoidB2BOffBtn'),
    mixedPrefOnBtn: document.getElementById('mixedPrefOnBtn'),
    mixedPrefOffBtn: document.getElementById('mixedPrefOffBtn'),
    feePerPlayerInput: document.getElementById('feePerPlayerInput'),
    feeSummaryText: document.getElementById('feeSummaryText'),
    decShuttleBtn: document.getElementById('decShuttleBtn'),
    incShuttleBtn: document.getElementById('incShuttleBtn'),
    modalShuttleCount: document.getElementById('modalShuttleCount'),
    copyLineReportMgrBtn: document.getElementById('copyLineReportMgrBtn'),
    activeBindingsBar: document.getElementById('activeBindingsBar'),
    addPlayerForm: document.getElementById('addPlayerForm'),
    newPlayerName: document.getElementById('newPlayerName'),
    newPlayerGender: document.getElementById('newPlayerGender'),
    newPlayerLevel: document.getElementById('newPlayerLevel'),
    modalRosterList: document.getElementById('modalRosterList'),

    historyModal: document.getElementById('historyModal'),
    copyLineReportHistBtn: document.getElementById('copyLineReportHistBtn'),
    statsSummaryList: document.getElementById('statsSummaryList'),
    comboStatsTabs: document.getElementById('comboStatsTabs'),
    comboTimeList: document.getElementById('comboTimeList'),
    matchHistoryList: document.getElementById('matchHistoryList'),

    finishMatchModal: document.getElementById('finishMatchModal'),
    finishModalTitle: document.getElementById('finishModalTitle'),
    finishTeamANames: document.getElementById('finishTeamANames'),
    finishTeamBNames: document.getElementById('finishTeamBNames'),
    finishScoreA: document.getElementById('finishScoreA'),
    finishScoreB: document.getElementById('finishScoreB'),
    finishSkipScoreBtn: document.getElementById('finishSkipScoreBtn'),
    finishConfirmScoreBtn: document.getElementById('finishConfirmScoreBtn'),
  };

  // =========================================================================
  // HELPERS
  // =========================================================================
  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function randomInt(min, max) {
    const lo = Math.min(min, max);
    const hi = Math.max(min, max);
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    els.toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 2650);
  }

  function saveSession() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadSavedScene() {
    try {
      const saved = localStorage.getItem(SCENE_STORAGE_KEY);
      if (saved && SCENES.some((s) => s.id === saved)) return saved;
    } catch (_) {}
    return 'tavern';
  }

  function loadSavedSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.started && Array.isArray(parsed.players) && Array.isArray(parsed.courts)) {
        parsed.players.forEach((p, idx) => {
          if (typeof p.boundToId === 'undefined') p.boundToId = null;
          if (typeof p.totalPlaySec !== 'number') p.totalPlaySec = 0;
          if (p.gender !== 'M' && p.gender !== 'F') p.gender = idx % 2 === 0 ? 'M' : 'F';
          if (typeof p.paid !== 'boolean') p.paid = false;
          if (typeof p.wins !== 'number') p.wins = 0;
          if (typeof p.losses !== 'number') p.losses = 0;
          if (typeof p.lastFinishedAt === 'undefined') p.lastFinishedAt = null;
        });
        parsed.courts.forEach((c) => {
          if (typeof c.lastAnnouncedSig === 'undefined') c.lastAnnouncedSig = '';
          if (c.mode !== 'fun' && c.mode !== 'competitive') c.mode = 'fun';
        });
        if (!Array.isArray(parsed.preQueues) || !parsed.preQueues.length) {
          parsed.preQueues = [createEmptyPreQueue()];
        }
        if (typeof parsed.activePreQueueIdx !== 'number' || parsed.activePreQueueIdx >= parsed.preQueues.length) {
          parsed.activePreQueueIdx = 0;
        }
        if (typeof parsed.preQueueOpen === 'undefined') parsed.preQueueOpen = true;
        if (typeof parsed.autoStartWhenFull === 'undefined') parsed.autoStartWhenFull = true;
        if (typeof parsed.autoPromotePreQueue === 'undefined') parsed.autoPromotePreQueue = true;
        if (typeof parsed.optimizeComboTime === 'undefined') parsed.optimizeComboTime = true;
        if (typeof parsed.avoidBackToBack === 'undefined') parsed.avoidBackToBack = true;
        if (typeof parsed.preferMixedDoubles === 'undefined') parsed.preferMixedDoubles = false;
        if (typeof parsed.feePerPlayer !== 'number') parsed.feePerPlayer = 200;
        if (typeof parsed.shuttleCount !== 'number') parsed.shuttleCount = 0;
        if (!parsed.comboStats || typeof parsed.comboStats !== 'object') {
          parsed.comboStats = { matchups: {}, pairs: {} };
        }
        if (!parsed.comboStats.matchups) parsed.comboStats.matchups = {};
        if (!parsed.comboStats.pairs) parsed.comboStats.pairs = {};
        if (!parsed.scene || !SCENES.some((s) => s.id === parsed.scene)) {
          parsed.scene = loadSavedScene();
        }
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function getPlayerById(id) {
    return state.players.find((p) => p.id === id) || null;
  }

  function getBoundPartner(player) {
    if (!player || !player.boundToId) return null;
    const partner = getPlayerById(player.boundToId);
    if (!partner || partner.id === player.id) return null;
    return partner;
  }

  function setPlayerBinding(idA, idB) {
    const playerA = getPlayerById(idA);
    if (!playerA) return;

    if (playerA.boundToId) {
      const prevA = getPlayerById(playerA.boundToId);
      if (prevA && prevA.boundToId === playerA.id) prevA.boundToId = null;
      playerA.boundToId = null;
    }

    if (!idB || idB === idA) return;
    const playerB = getPlayerById(idB);
    if (!playerB) return;

    if (playerB.boundToId) {
      const prevB = getPlayerById(playerB.boundToId);
      if (prevB && prevB.boundToId === playerB.id) prevB.boundToId = null;
      playerB.boundToId = null;
    }

    playerA.boundToId = playerB.id;
    playerB.boundToId = playerA.id;
  }

  function getActiveBoundPairs() {
    const seen = new Set();
    const pairs = [];
    state.players.forEach((p) => {
      if (!p.boundToId || seen.has(p.id)) return;
      const partner = getBoundPartner(p);
      if (partner && !seen.has(partner.id)) {
        seen.add(p.id);
        seen.add(partner.id);
        pairs.push([p, partner]);
      }
    });
    return pairs;
  }

  function findCourtOfPlayer(playerId) {
    for (const court of state.courts) {
      const idx = court.slots.indexOf(playerId);
      if (idx !== -1) return { court, slotIdx: idx };
    }
    return null;
  }

  function findPreQueueOfPlayer(playerId) {
    for (let qi = 0; qi < state.preQueues.length; qi++) {
      const idx = state.preQueues[qi].slots.indexOf(playerId);
      if (idx !== -1) return { queueIdx: qi, slotIdx: idx };
    }
    return null;
  }

  function removePlayerFromAllPreQueues(playerId) {
    state.preQueues.forEach((q) => {
      q.slots = q.slots.map((id) => (id === playerId ? null : id));
    });
  }

  function getOnCourtPlayerIds() {
    const set = new Set();
    state.courts.forEach((c) => c.slots.forEach((pid) => { if (pid) set.add(pid); }));
    return set;
  }

  function getPreQueuePlayerIds() {
    const set = new Set();
    state.preQueues.forEach((q) => q.slots.forEach((pid) => { if (pid) set.add(pid); }));
    return set;
  }

  // =========================================================================
  // UNDO STACK & HEARTHSTONE PARTICLE FX + ANTI-FATIGUE HELPERS
  // =========================================================================
  function pushUndo(label) {
    try {
      undoStack.push({
        label,
        snapshot: JSON.parse(JSON.stringify(state)),
      });
      if (undoStack.length > MAX_UNDO) undoStack.shift();
      updateUndoButton();
    } catch (_) {}
  }

  function updateUndoButton() {
    if (!els.undoBtn) return;
    els.undoBtn.disabled = undoStack.length === 0;
    els.undoBtn.title = undoStack.length
      ? `復原上一步：${undoStack[undoStack.length - 1].label} (Ctrl+Z)`
      : '目前無可復原的操作 (Ctrl+Z)';
  }

  function performUndo() {
    if (!undoStack.length) {
      showToast('沒有可復原的操作');
      return;
    }
    const entry = undoStack.pop();
    state = entry.snapshot;
    state.selectedPlayerId = null;
    sound.playReturn();
    showToast(`↩️ 已復原：${entry.label}`);
    applyScene(state.scene);
    renderAll();
    updateUndoButton();
  }

  function spawnParticlesAtElement(targetEl, colors = ['#ffe58a', '#ffb830', '#ffffff'], count = 16) {
    if (!els.fxLayer || !targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    spawnParticles(cx, cy, colors, count);
  }

  function spawnParticles(cx, cy, colors = ['#ffe58a', '#ffb830', '#ffffff'], count = 16) {
    if (!els.fxLayer) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'fx-particle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 34 + Math.random() * 76;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 14;
      const size = 5 + Math.random() * 6;
      const color = colors[i % colors.length];
      p.style.left = `${cx - size / 2}px`;
      p.style.top = `${cy - size / 2}px`;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.background = color;
      p.style.boxShadow = `0 0 10px ${color}`;
      p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      els.fxLayer.appendChild(p);
      setTimeout(() => p.remove(), 720);
    }
  }

  function isPlayerCoolingDown(p) {
    if (!p || p.gamesPlayed <= 0) return false;
    const justFinishedSeq = state.matchSeq > 0 && p.lastMatchSeq === state.matchSeq;
    const recentlyFinished = Boolean(p.lastFinishedAt && (Date.now() - p.lastFinishedAt) < 180000);
    return justFinishedSeq || recentlyFinished;
  }

  function formatRestStatus(player) {
    if (player.gamesPlayed <= 0) {
      return { text: '尚未上場', cls: 'fresh' };
    }
    const restSec = player.lastFinishedAt ? Math.max(0, Math.floor((Date.now() - player.lastFinishedAt) / 1000)) : null;
    if (isPlayerCoolingDown(player)) {
      return {
        text: restSec !== null ? `剛下場 休${formatDuration(restSec)}` : '剛打完下場',
        cls: 'cooling',
      };
    }
    if (restSec !== null) {
      return {
        text: `已休 ${formatDuration(restSec)}`,
        cls: restSec >= 240 ? 'fresh' : '',
      };
    }
    const waitMatches = state.matchSeq - player.lastMatchSeq;
    return { text: `已休 ${waitMatches} 場`, cls: waitMatches >= 2 ? 'fresh' : '' };
  }

  function buildLineReportText() {
    const today = new Date().toLocaleDateString('zh-TW');
    const activePlayers = state.players.filter((p) => !p.resting);
    const paidPlayers = state.players.filter((p) => p.paid);
    const unpaidPlayers = state.players.filter((p) => !p.paid);
    const collected = paidPlayers.length * (state.feePerPlayer || 0);
    const expected = state.players.length * (state.feePerPlayer || 0);

    const ranked = [...state.players].sort(
      (a, b) => (b.wins || 0) - (a.wins || 0) || b.gamesPlayed - a.gamesPlayed || (b.totalPlaySec || 0) - (a.totalPlaySec || 0)
    );
    const topMvp = ranked.find((p) => (p.wins || 0) > 0);

    const lines = [
      `🏸【羽球爐石 場次結算報表】${today}`,
      `━━━━━━━━━━━━━━`,
      `🏟️ 球場數：${state.courts.length} 場｜👥 總人數：${state.players.length} 人（活躍 ${activePlayers.length}）`,
      `🏆 總完賽場數：${state.matchHistory.length} 場｜🏸 本場用球：${state.shuttleCount || 0} 顆`,
      `💰 場費收款（每人 $${state.feePerPlayer || 0}）：已收 $${collected.toLocaleString()} / 應收 $${expected.toLocaleString()}（${paidPlayers.length}/${state.players.length}人）`,
    ];

    if (unpaidPlayers.length) {
      lines.push(`⚠️ 未繳費名單：${unpaidPlayers.map((p) => p.name).join('、')}`);
    } else {
      lines.push(`✅ 全員皆已完成繳費！`);
    }

    if (topMvp) {
      const mvpTotal = (topMvp.wins || 0) + (topMvp.losses || 0);
      const mvpRate = mvpTotal ? Math.round(((topMvp.wins || 0) / mvpTotal) * 100) : 0;
      lines.push(`👑 本場 MVP：${topMvp.name}（${topMvp.wins}勝 ${topMvp.losses}敗・勝率 ${mvpRate}%）`);
    }

    lines.push(``, `📊 個人上場與戰績：`);
    ranked.forEach((p, idx) => {
      const g = p.gender === 'F' ? '♀' : '♂';
      const wl = (p.wins || 0) + (p.losses || 0) > 0 ? `｜${p.wins}勝${p.losses}敗` : '';
      const paidMark = p.paid ? '✓已繳' : '未繳';
      lines.push(`${idx + 1}. ${p.name}(${g}Lv.${p.level})：${p.gamesPlayed}場 (${formatDuration(p.totalPlaySec || 0)})${wl} [${paidMark}]`);
    });

    const topCombos = Object.values(state.comboStats.matchups || {})
      .sort((a, b) => b.totalSec - a.totalSec)
      .slice(0, 3);
    if (topCombos.length) {
      lines.push(``, `⏱️ 同場最久組合 Top 3：`);
      topCombos.forEach((c, i) => {
        lines.push(`${i + 1}. ${c.names.join('・')}（${c.matches}場・${formatDuration(c.totalSec)}）`);
      });
    }

    return lines.join('\n');
  }

  async function copyLineReport() {
    const text = buildLineReportText();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('fallback');
      }
      sound.playClick();
      showToast('📋 已複製 LINE 結算報表，可直接貼到群組！');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        sound.playClick();
        showToast('📋 已複製 LINE 結算報表！');
      } catch (__) {
        showToast('複製失敗，請允許瀏覽器剪貼簿權限');
      }
      ta.remove();
    }
  }

  // =========================================================================
  // COMBINATION PLAY-TIME TRACKING HELPERS (每種組合對打時間記錄)
  // =========================================================================
  function makeComboKey(ids) {
    return [...ids].filter(Boolean).sort().join('|');
  }

  function getMatchupPlaySec(ids) {
    const key = makeComboKey(ids);
    return (state.comboStats.matchups[key] && state.comboStats.matchups[key].totalSec) || 0;
  }

  function getPairPlaySec(idA, idB) {
    if (!idA || !idB) return 0;
    const key = makeComboKey([idA, idB]);
    return (state.comboStats.pairs[key] && state.comboStats.pairs[key].totalSec) || 0;
  }

  function recordComboDuration(playersOnCourt, teamA, teamB, durationSec) {
    const sec = Math.max(0, Math.round(durationSec));
    const nowStr = new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });

    if (playersOnCourt.length >= 2) {
      const mIds = playersOnCourt.map((p) => p.id);
      const mKey = makeComboKey(mIds);
      const existing = state.comboStats.matchups[mKey] || {
        key: mKey,
        playerIds: [...mIds].sort(),
        names: playersOnCourt.map((p) => p.name),
        matches: 0,
        totalSec: 0,
        lastPlayedAt: nowStr,
      };
      existing.names = playersOnCourt.map((p) => p.name);
      existing.matches += 1;
      existing.totalSec += sec;
      existing.lastPlayedAt = nowStr;
      state.comboStats.matchups[mKey] = existing;
    }

    [teamA, teamB].forEach((team) => {
      if (team.length === 2) {
        const pIds = team.map((p) => p.id);
        const pKey = makeComboKey(pIds);
        const existing = state.comboStats.pairs[pKey] || {
          key: pKey,
          playerIds: [...pIds].sort(),
          names: team.map((p) => p.name),
          matches: 0,
          totalSec: 0,
          lastPlayedAt: nowStr,
        };
        existing.names = team.map((p) => p.name);
        existing.matches += 1;
        existing.totalSec += sec;
        existing.lastPlayedAt = nowStr;
        state.comboStats.pairs[pKey] = existing;
      }
    });
  }

  function getWaitingPlayers() {
    const onCourt = getOnCourtPlayerIds();
    const inPreQueue = getPreQueuePlayerIds();
    const list = state.players.filter((p) => !p.resting && !onCourt.has(p.id) && !inPreQueue.has(p.id));
    list.sort((a, b) => {
      if (state.sortMode === 'levelDesc') {
        return b.level - a.level || a.gamesPlayed - b.gamesPlayed || a.id.localeCompare(b.id);
      }
      if (state.sortMode === 'levelAsc') {
        return a.level - b.level || a.gamesPlayed - b.gamesPlayed || a.id.localeCompare(b.id);
      }
      return (
        a.gamesPlayed - b.gamesPlayed ||
        a.lastMatchSeq - b.lastMatchSeq ||
        b.level - a.level
      );
    });
    return list;
  }

  // =========================================================================
  // SCENE SWITCHER (經典酒館 / 宇宙銀河 / 賽博龐克 / 羅馬競技場)
  // =========================================================================
  function applyScene(sceneId, { announceToast = false } = {}) {
    const valid = SCENES.find((s) => s.id === sceneId) || SCENES[0];
    state.scene = valid.id;
    document.body.dataset.scene = valid.id;
    els.sceneSelect.value = valid.id;

    const art = getSceneArt(valid.id);
    els.sceneWingLeft.innerHTML = art.left;
    els.sceneWingRight.innerHTML = art.right;

    try {
      localStorage.setItem(SCENE_STORAGE_KEY, valid.id);
    } catch (_) {}
    if (state.started) saveSession();
    if (announceToast) {
      showToast(`${valid.icon} 已切換場景：${valid.name}`);
    }
  }

  // =========================================================================
  // VOICE ANNOUNCER & AUTO-START HELPERS
  // =========================================================================
  function getCourtLineupSignature(court) {
    const ids = court.slots.filter(Boolean);
    if (!ids.length) return '';
    return [...ids].sort().join('|');
  }

  function getCourtPlayerNames(court) {
    return court.slots
      .map((id) => getPlayerById(id))
      .filter(Boolean)
      .map((p) => p.name);
  }

  function getCourtModeInfo(mode) {
    return mode === 'competitive'
      ? { id: 'competitive', label: '競技', fullLabel: '競技場', icon: '🔥' }
      : { id: 'fun', label: '歡樂', fullLabel: '歡樂場', icon: '🎉' };
  }

  function announceCourtExplicit(court, { force = false } = {}) {
    const names = getCourtPlayerNames(court);
    if (!names.length) {
      showToast(`${court.name} 目前沒有球員可播報`);
      return;
    }
    const modeInfo = getCourtModeInfo(court.mode);
    court.lastAnnouncedSig = getCourtLineupSignature(court);
    announcer.announceCourt(court.id, court.name, names, { force, modeLabel: modeInfo.fullLabel });
  }

  /**
   * Called whenever a court lineup changes:
   * - If court has 4/4 players and autoStartWhenFull is true -> automatically starts match!
   * - Announces the 4-player lineup 2x if newly formed.
   */
  function checkAutoStartAndAnnounce(court) {
    const filledCount = court.slots.filter(Boolean).length;
    if (filledCount < 4) return;

    const sig = getCourtLineupSignature(court);
    const modeInfo = getCourtModeInfo(court.mode);
    let autoStarted = false;

    if (state.autoStartWhenFull && !court.isPlaying) {
      court.isPlaying = true;
      court.startedAt = Date.now();
      autoStarted = true;
      sound.playMatchStart();
      showToast(`⚔️ ${court.name}（${modeInfo.icon}${modeInfo.label}）已滿 4 人自動開打！`);
      renderAll();
    }

    if (sig && sig !== court.lastAnnouncedSig) {
      court.lastAnnouncedSig = sig;
      const names = getCourtPlayerNames(court);
      announcer.announceCourt(court.id, court.name, names, { modeLabel: modeInfo.fullLabel });
    } else if (autoStarted) {
      saveSession();
    }
  }

  // =========================================================================
  // PRE-GAME SETUP LOGIC
  // =========================================================================
  function setDraftBinding(idxA, targetTempId) {
    const itemA = setupDraft.roster[idxA];
    if (!itemA) return;

    if (itemA.boundToTempId) {
      const prevA = setupDraft.roster.find((r) => r.tempId === itemA.boundToTempId);
      if (prevA && prevA.boundToTempId === itemA.tempId) prevA.boundToTempId = null;
      itemA.boundToTempId = null;
    }

    if (!targetTempId || targetTempId === itemA.tempId) return;
    const itemB = setupDraft.roster.find((r) => r.tempId === targetTempId);
    if (!itemB) return;

    if (itemB.boundToTempId) {
      const prevB = setupDraft.roster.find((r) => r.tempId === itemB.boundToTempId);
      if (prevB && prevB.boundToTempId === itemB.tempId) prevB.boundToTempId = null;
      itemB.boundToTempId = null;
    }

    itemA.boundToTempId = itemB.tempId;
    itemB.boundToTempId = itemA.tempId;
  }

  function syncDraftRosterLength() {
    const target = clamp(Number(setupDraft.playerCount) || 12, 4, 36);
    setupDraft.playerCount = target;

    while (setupDraft.roster.length < target) {
      const idx = setupDraft.roster.length;
      const defaultName = DEFAULT_NAMES[idx] || `球友${idx + 1}`;
      setupDraft.roster.push({
        tempId: `d_${draftTempSeq++}`,
        name: defaultName,
        gender: idx % 2 === 0 ? 'M' : 'F',
        level: randomInt(setupDraft.minLevel, setupDraft.maxLevel),
        avatarIndex: idx,
        boundToTempId: null,
      });
    }
    if (setupDraft.roster.length > target) {
      setupDraft.roster.length = target;
      const validIds = new Set(setupDraft.roster.map((r) => r.tempId));
      setupDraft.roster.forEach((r) => {
        if (r.boundToTempId && !validIds.has(r.boundToTempId)) {
          r.boundToTempId = null;
        }
      });
    }
  }

  function renderSetupRoster() {
    els.rosterCountBadge.textContent = String(setupDraft.roster.length);
    els.playerCountInput.value = String(setupDraft.playerCount);

    const frag = document.createDocumentFragment();
    setupDraft.roster.forEach((p, idx) => {
      const tier = getTierInfo(p.level);
      const row = document.createElement('div');
      row.className = `roster-row ${p.boundToTempId ? 'is-bound' : ''}`;

      let lvOptionsHtml = '';
      for (let lv = LEVEL_MIN; lv <= LEVEL_MAX; lv++) {
        lvOptionsHtml += `<option value="${lv}" ${lv === p.level ? 'selected' : ''}>Lv.${lv}</option>`;
      }

      let bindOptionsHtml = `<option value="">🔗 無綁定</option>`;
      setupDraft.roster.forEach((other) => {
        if (other.tempId === p.tempId) return;
        const selected = other.tempId === p.boundToTempId ? 'selected' : '';
        bindOptionsHtml += `<option value="${other.tempId}" ${selected}>🔗 ${escapeHtml(other.name)}</option>`;
      });

      const gender = p.gender === 'F' ? 'F' : 'M';
      row.innerHTML = `
        <span class="roster-idx">${idx + 1}</span>
        <button type="button" class="btn-gender-toggle ${gender}" data-toggle-gender-idx="${idx}" title="點擊切換男／女">${gender === 'F' ? '♀' : '♂'}</button>
        <input type="text" class="roster-name-input" data-idx="${idx}" value="${escapeHtml(p.name)}" maxlength="10" aria-label="球員${idx + 1}姓名" />
        <div class="roster-level-wrap">
          <span class="lv-dot ${tier.rarity}" title="${tier.tierName}"></span>
          <select class="roster-level-select" data-idx="${idx}" aria-label="球員${idx + 1}等級">
            ${lvOptionsHtml}
          </select>
        </div>
        <select class="roster-bind-select ${p.boundToTempId ? 'has-bind' : ''}" data-idx="${idx}" title="設定雙人綁定（排 A 自動帶 B 上場）" aria-label="球員${idx + 1}綁定對象">
          ${bindOptionsHtml}
        </select>
      `;
      frag.appendChild(row);
    });

    els.setupRosterList.innerHTML = '';
    els.setupRosterList.appendChild(frag);
    updateSetupSummary();
  }

  function renderSetupCourtModes() {
    els.setupCourtModes.innerHTML = '';
    for (let i = 0; i < setupDraft.courtCount; i++) {
      const mode = setupDraft.courtModes[i] || 'fun';
      const info = getCourtModeInfo(mode);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `setup-court-mode-chip mode-${mode}`;
      chip.dataset.courtIdx = String(i);
      chip.title = '點擊切換歡樂／競技模式';
      chip.textContent = `第${i + 1}場：${info.icon} ${info.label}`;
      chip.addEventListener('click', () => {
        sound.playClick();
        setupDraft.courtModes[i] = mode === 'fun' ? 'competitive' : 'fun';
        renderSetupCourtModes();
        updateSetupSummary();
      });
      els.setupCourtModes.appendChild(chip);
    }
  }

  function updateSetupSummary() {
    const levels = setupDraft.roster.map((p) => p.level);
    const minLv = Math.min(...levels);
    const maxLv = Math.max(...levels);
    const avgLv = (levels.reduce((a, b) => a + b, 0) / levels.length).toFixed(1);
    const boundPairsCount = setupDraft.roster.filter((p) => p.boundToTempId).length / 2;
    const compCount = setupDraft.courtModes.slice(0, setupDraft.courtCount).filter((m) => m === 'competitive').length;
    const funCount = setupDraft.courtCount - compCount;
    const modeSummary = compCount > 0 ? `（${funCount}歡樂/${compCount}競技）` : '';
    const bindSuffix = boundPairsCount > 0 ? `・已綁定 ${boundPairsCount} 組` : '';
    els.setupSummaryText.textContent =
      `${setupDraft.courtCount} 面球場${modeSummary}・${setupDraft.playerCount} 位球友・等級 ${minLv}–${maxLv} 級（均 ${avgLv}）${bindSuffix}`;
  }

  function applyPreset(presetKey) {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    setupDraft.preset = presetKey;
    setupDraft.minLevel = preset.min;
    setupDraft.maxLevel = preset.max;
    els.minLevelRange.value = String(preset.min);
    els.maxLevelRange.value = String(preset.max);
    els.minLevelVal.textContent = String(preset.min);
    els.maxLevelVal.textContent = String(preset.max);

    els.presetPicker.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === presetKey);
    });

    setupDraft.roster.forEach((p) => {
      p.level = randomInt(setupDraft.minLevel, setupDraft.maxLevel);
    });
    renderSetupRoster();
  }

  function parseImportedList(rawText) {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) return [];

    const parsed = [];
    lines.forEach((line, idx) => {
      let cleaned = line.replace(/^\s*\d+\s*[\.、\)）\-:]\s*/, '').trim();
      if (!cleaned) return;

      let level = null;
      const lvMatch = cleaned.match(/(?:lv\.?\s*|等級\s*|級\s*)?(\d{1,2})\s*(?:級)?\s*[\)）]?\s*$/i);
      if (lvMatch) {
        const candidate = parseInt(lvMatch[1], 10);
        if (candidate >= LEVEL_MIN && candidate <= LEVEL_MAX) {
          level = candidate;
          cleaned = cleaned.slice(0, lvMatch.index).replace(/[\(（\s\-:：]+$/, '').trim();
        }
      }

      if (!cleaned) cleaned = `球友${idx + 1}`;
      parsed.push({
        tempId: `d_${draftTempSeq++}`,
        name: cleaned.slice(0, 10),
        gender: idx % 2 === 0 ? 'M' : 'F',
        level: level ?? randomInt(setupDraft.minLevel, setupDraft.maxLevel),
        avatarIndex: idx,
        boundToTempId: null,
      });
    });
    return parsed.slice(0, 36);
  }

  function startNewSession() {
    sound.playMatchStart();
    announcer.stopAll();

    const baseTs = Date.now();
    const tempToRealId = new Map();
    setupDraft.roster.forEach((p, idx) => {
      tempToRealId.set(p.tempId, `p_${baseTs}_${idx}`);
    });

    const preferredScene = loadSavedScene();

    undoStack.length = 0;

    state = {
      started: true,
      courtCount: setupDraft.courtCount,
      players: setupDraft.roster.map((p, idx) => ({
        id: tempToRealId.get(p.tempId),
        name: p.name.trim() || `球友${idx + 1}`,
        gender: p.gender === 'F' ? 'F' : 'M',
        level: clamp(Number(p.level) || 6, LEVEL_MIN, LEVEL_MAX),
        gamesPlayed: 0,
        totalPlaySec: 0,
        wins: 0,
        losses: 0,
        paid: false,
        lastFinishedAt: null,
        avatarIndex: p.avatarIndex ?? idx,
        resting: false,
        lastMatchSeq: 0,
        boundToId: p.boundToTempId ? (tempToRealId.get(p.boundToTempId) || null) : null,
      })),
      courts: Array.from({ length: setupDraft.courtCount }, (_, i) => ({
        id: `court_${i + 1}`,
        name: `第 ${i + 1} 場`,
        mode: setupDraft.courtModes[i] === 'competitive' ? 'competitive' : 'fun',
        slots: [null, null, null, null],
        isPlaying: false,
        startedAt: null,
        lastAnnouncedSig: '',
      })),
      preQueues: [createEmptyPreQueue()],
      activePreQueueIdx: 0,
      preQueueOpen: !isCompactMobile(),
      autoStartWhenFull: true,
      autoPromotePreQueue: true,
      optimizeComboTime: true,
      avoidBackToBack: true,
      preferMixedDoubles: false,
      feePerPlayer: 200,
      shuttleCount: 0,
      comboStats: { matchups: {}, pairs: {} },
      scene: preferredScene,
      matchHistory: [],
      matchSeq: 0,
      sortMode: 'played',
      selectedPlayerId: null,
    };
    saveSession();
    enterArenaView();
  }

  function enterArenaView() {
    if (window.innerHeight <= 520) {
      state.preQueueOpen = false;
    }
    els.setupScreen.classList.add('hidden');
    els.arenaApp.classList.remove('hidden');
    applyScene(state.scene);
    renderAll();
    startTimerLoop();
  }

  function openSetupView() {
    stopTimerLoop();
    announcer.stopAll();
    const saved = loadSavedSession();
    els.resumeSessionBtn.classList.toggle('hidden', !saved);
    els.arenaApp.classList.add('hidden');
    els.setupScreen.classList.remove('hidden');
  }

  // =========================================================================
  // CARD & MINION BUILDERS
  // =========================================================================
  function highlightPartnerCardInHand(partnerId, active) {
    if (!partnerId) return;
    const partnerCard = els.handCards.querySelector(`.hs-card[data-player-id="${partnerId}"]`);
    if (partnerCard && !partnerCard.classList.contains('is-selected')) {
      partnerCard.classList.toggle('is-partner-highlight', active);
    }
  }

  function buildHandCardElement(player, index, total) {
    const tier = getTierInfo(player.level);
    const partner = getBoundPartner(player);
    const selectedPlayer = state.selectedPlayerId ? getPlayerById(state.selectedPlayerId) : null;

    const card = document.createElement('div');
    card.className = `hs-card rarity-${tier.rarity}`;
    if (state.selectedPlayerId === player.id) {
      card.classList.add('is-selected');
    } else if (selectedPlayer && selectedPlayer.boundToId === player.id) {
      card.classList.add('is-partner-highlight');
    }
    card.dataset.playerId = player.id;

    const mid = (total - 1) / 2;
    const offset = index - mid;
    const compact = isCompactMobile();
    const useFan = !compact && total <= 14;
    const maxAngle = total <= 6 ? 2.4 : total <= 10 ? 1.8 : 1.15;
    const rot = useFan ? clamp(offset * maxAngle, -11, 11) : 0;
    const archY = useFan ? Math.min(18, Math.abs(offset) * Math.abs(offset) * 0.75) : 0;
    const overlap = compact ? 15 : (total <= 7 ? 4 : total <= 11 ? -10 : total <= 16 ? -18 : -14);

    card.style.setProperty('--fan-rot', `${rot.toFixed(2)}deg`);
    card.style.setProperty('--fan-y', `${archY.toFixed(1)}px`);
    card.style.setProperty('--card-overlap', `${overlap}px`);
    card.style.setProperty('--base-z', String(index + 1));

    const restInfo = formatRestStatus(player);
    const g = player.gender === 'F' ? 'F' : 'M';
    const gSymbol = g === 'F' ? '♀' : '♂';

    card.innerHTML = `
      <div class="hs-card-frame">
        ${tier.rarity === 'legendary' ? '<div class="legendary-crest" aria-hidden="true"></div>' : ''}
        <div class="card-badge-level" title="羽球等級：${player.level} 級">
          <span class="badge-val">${player.level}</span>
          <span class="badge-tiny">級</span>
        </div>
        <div class="card-badge-played" title="已上場次數：${player.gamesPlayed} 場">
          <span class="badge-val">${player.gamesPlayed}</span>
          <span class="badge-tiny">場</span>
        </div>
        <div class="card-portrait-wrap">
          ${getAvatarSVG(player.avatarIndex, player.name)}
        </div>
        <div class="card-rarity-gem" style="background:${tier.gemColor}"></div>
        <div class="card-name-ribbon">
          <div class="card-name-text"><span class="gender-tag ${g}">${gSymbol}</span>${escapeHtml(player.name)}</div>
        </div>
        <div class="card-parchment">
          <div class="card-tier-label">${tier.shortTier}・Lv.${player.level}</div>
          <div class="card-wait-label ${restInfo.cls}" data-rest-player="${player.id}">${restInfo.text}</div>
        </div>
        ${partner ? `<div class="card-bind-pill" title="已綁定 ${escapeHtml(partner.name)}，排上場時會一同上場">🔗 綁 ${escapeHtml(partner.name)}</div>` : ''}
      </div>
    `;

    card.addEventListener('pointerenter', () => {
      if (!drag.active) {
        const now = Date.now();
        if (now - lastHoverSoundAt > 90) {
          sound.playHover();
          lastHoverSoundAt = now;
        }
        if (partner) highlightPartnerCardInHand(partner.id, true);
      }
    });

    card.addEventListener('pointerleave', () => {
      if (partner && state.selectedPlayerId !== player.id) {
        highlightPartnerCardInHand(partner.id, false);
      }
    });

    card.addEventListener('pointerdown', (ev) => onCardPointerDown(ev, player.id, 'hand', null, null, null, card));
    return card;
  }

  function buildBoardMinionElement(player, courtId, slotIdx) {
    const tier = getTierInfo(player.level);
    const partner = getBoundPartner(player);
    const el = document.createElement('div');
    el.className = `board-minion rarity-${tier.rarity}`;
    el.dataset.playerId = player.id;
    el.dataset.courtId = courtId;
    el.dataset.slotIdx = String(slotIdx);

    const g = player.gender === 'F' ? 'F' : 'M';
    const gSymbol = g === 'F' ? '♀' : '♂';

    el.innerHTML = `
      <div class="minion-badge-lv" title="羽球等級 ${player.level}">${player.level}</div>
      <div class="minion-badge-played" title="已上場 ${player.gamesPlayed} 次">${player.gamesPlayed}</div>
      <div class="minion-avatar">
        ${getAvatarSVG(player.avatarIndex, player.name)}
      </div>
      <div class="minion-info">
        <div class="minion-name">
          <span class="gender-tag ${g}">${gSymbol}</span>${escapeHtml(player.name)}${partner ? `<span class="minion-bind-tag" title="綁定：${escapeHtml(partner.name)}">🔗${escapeHtml(partner.name)}</span>` : ''}
        </div>
        <div class="minion-sub">${tier.shortTier} Lv.${player.level}・已打${player.gamesPlayed}場</div>
      </div>
      <button type="button" class="minion-remove-btn" title="移回手牌" aria-label="將 ${escapeHtml(player.name)} 移回手牌">✕</button>
    `;

    const removeBtn = el.querySelector('.minion-remove-btn');
    removeBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removePlayerFromSlot(courtId, slotIdx);
    });

    el.addEventListener('pointerdown', (ev) => onCardPointerDown(ev, player.id, 'slot', courtId, null, slotIdx, el));
    return el;
  }

  function buildPreQueueChipElement(player, queueIdx, slotIdx) {
    const partner = getBoundPartner(player);
    const el = document.createElement('div');
    el.className = 'pq-chip';
    el.dataset.playerId = player.id;

    el.innerHTML = `
      <span class="pq-lv-dot" title="Lv.${player.level} / 已打${player.gamesPlayed}場">${player.level}</span>
      <span class="pq-name" title="${escapeHtml(player.name)}${partner ? ` (綁定 ${escapeHtml(partner.name)})` : ''}">${escapeHtml(player.name)}${partner ? '🔗' : ''}</span>
      <button type="button" class="pq-remove" title="退回手牌" aria-label="退回 ${escapeHtml(player.name)}">✕</button>
    `;

    const rm = el.querySelector('.pq-remove');
    rm.addEventListener('pointerdown', (e) => e.stopPropagation());
    rm.addEventListener('click', (e) => {
      e.stopPropagation();
      removePlayerFromPreQueue(queueIdx, slotIdx);
    });

    el.addEventListener('pointerdown', (ev) => onCardPointerDown(ev, player.id, 'prequeue', null, queueIdx, slotIdx, el));
    return el;
  }

  // =========================================================================
  // RENDERING ARENA, PRE-QUEUE, COURTS & HAND
  // =========================================================================
  function renderAll() {
    renderHud();
    renderPreQueue();
    renderCourts();
    renderHand();
    updateSelectedHint();
    saveSession();
  }

  function renderHud() {
    const waiting = getWaitingPlayers();
    const activePlayers = state.players.filter((p) => !p.resting).length;
    const readyPreQueues = state.preQueues.filter((q) => q.slots.some(Boolean)).length;

    els.hudCourts.textContent = String(state.courts.length);
    els.hudTotal.textContent = String(activePlayers);
    els.hudWaiting.textContent = String(waiting.length);
    els.hudMatches.textContent = String(state.matchHistory.length);
    els.hudShuttles.textContent = String(state.shuttleCount || 0);
    els.hudHistoryCount.textContent = String(state.matchHistory.length);
    els.hudPreQueueCount.textContent = String(readyPreQueues);
    els.handCountNum.textContent = String(waiting.length);
    updateUndoButton();

    els.togglePreQueueBtn.classList.toggle('is-open', state.preQueueOpen);

    els.sortPills.querySelectorAll('.sort-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sort === state.sortMode);
    });
  }

  function renderPreQueue() {
    els.preQueueBar.classList.toggle('hidden', !state.preQueueOpen);
    if (!state.preQueueOpen) return;

    if (!state.preQueues.length) state.preQueues.push(createEmptyPreQueue());
    state.activePreQueueIdx = clamp(state.activePreQueueIdx, 0, state.preQueues.length - 1);
    const activeQueue = state.preQueues[state.activePreQueueIdx];
    const filledCount = activeQueue.slots.filter(Boolean).length;
    const highlightTarget = Boolean(state.selectedPlayerId || drag.active);

    // Group Tabs
    els.preQueueTabs.innerHTML = '';
    state.preQueues.forEach((q, idx) => {
      const cnt = q.slots.filter(Boolean).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `pq-tab ${idx === state.activePreQueueIdx ? 'active' : ''} ${cnt === 4 ? 'is-ready' : ''}`;
      btn.textContent = `組${idx + 1} (${cnt}/4)`;
      btn.addEventListener('click', () => {
        sound.playClick();
        state.activePreQueueIdx = idx;
        renderPreQueue();
      });
      els.preQueueTabs.appendChild(btn);
    });

    els.addPreQueueBtn.disabled = state.preQueues.length >= 5;

    // Subtitle balance hint
    const p0 = getPlayerById(activeQueue.slots[0]);
    const p1 = getPlayerById(activeQueue.slots[1]);
    const p2 = getPlayerById(activeQueue.slots[2]);
    const p3 = getPlayerById(activeQueue.slots[3]);
    const sumA = (p0 ? p0.level : 0) + (p1 ? p1.level : 0);
    const sumB = (p2 ? p2.level : 0) + (p3 ? p3.level : 0);
    els.preQueueSubHint.textContent = filledCount > 0
      ? `藍 ${sumA} vs 紅 ${sumB}｜${state.autoPromotePreQueue ? '完賽自動遞補上場' : '點選「立即上場」派場'}`
      : `拖曳手牌到此預排下一場（${state.autoPromotePreQueue ? '完賽將自動遞補' : '手動派場'}）`;

    // 4 Pre-Queue Slots (0,1 | VS | 2,3)
    els.preQueueSlots.innerHTML = '';
    const order = [0, 1, 'VS', 2, 3];
    order.forEach((item) => {
      if (item === 'VS') {
        const vs = document.createElement('span');
        vs.className = 'pq-vs';
        vs.textContent = 'VS';
        els.preQueueSlots.appendChild(vs);
        return;
      }
      const slotIdx = item;
      const isTeamA = slotIdx < 2;
      const slotEl = document.createElement('div');
      slotEl.className = `prequeue-slot ${isTeamA ? 'team-a' : 'team-b'}`;
      slotEl.dataset.queueIdx = String(state.activePreQueueIdx);
      slotEl.dataset.slotIdx = String(slotIdx);

      const player = getPlayerById(activeQueue.slots[slotIdx]);
      if (player) {
        slotEl.classList.add('has-player');
        slotEl.appendChild(buildPreQueueChipElement(player, state.activePreQueueIdx, slotIdx));
      } else {
        if (highlightTarget) slotEl.classList.add('is-targetable');
        slotEl.innerHTML = `<span class="slot-placeholder">${highlightTarget ? '放開預排' : (isTeamA ? '預排藍' : '預排紅')}</span>`;
      }

      slotEl.addEventListener('click', () => {
        if (state.selectedPlayerId) {
          placePlayerInPreQueue(state.selectedPlayerId, state.activePreQueueIdx, slotIdx);
        }
      });

      els.preQueueSlots.appendChild(slotEl);
    });

    els.autoFillPreQueueBtn.disabled = filledCount >= 4;
    els.deployPreQueueBtn.disabled = filledCount < 2;
    els.clearPreQueueBtn.textContent = filledCount === 0 && state.preQueues.length > 1 ? '刪除此組' : '清空';
    els.clearPreQueueBtn.disabled = filledCount === 0 && state.preQueues.length <= 1;
  }

  function renderCourts() {
    els.courtsGrid.dataset.courts = String(state.courts.length);
    const frag = document.createDocumentFragment();
    const highlightTarget = Boolean(state.selectedPlayerId || drag.active);

    state.courts.forEach((court) => {
      const courtMode = court.mode === 'competitive' ? 'competitive' : 'fun';
      const board = document.createElement('article');
      board.className = `court-board mode-${courtMode} ${court.isPlaying ? 'is-playing' : ''}`;
      board.dataset.courtId = court.id;

      const p0 = getPlayerById(court.slots[0]);
      const p1 = getPlayerById(court.slots[1]);
      const p2 = getPlayerById(court.slots[2]);
      const p3 = getPlayerById(court.slots[3]);
      const filledCount = [p0, p1, p2, p3].filter(Boolean).length;
      const sumA = (p0 ? p0.level : 0) + (p1 ? p1.level : 0);
      const sumB = (p2 ? p2.level : 0) + (p3 ? p3.level : 0);

      const elapsed = court.isPlaying && court.startedAt ? (Date.now() - court.startedAt) / 1000 : 0;

      board.innerHTML = `
        <header class="court-header">
          <div class="court-title-group">
            <span class="court-name">🏟️ ${escapeHtml(court.name)}</span>
            <div class="court-mode-switch" role="group" aria-label="${escapeHtml(court.name)}對打模式">
              <button type="button" class="court-mode-btn fun ${courtMode === 'fun' ? 'active' : ''}" data-set-mode="fun" data-court="${court.id}" title="歡樂模式：少場次優先、輕鬆混打">🎉歡樂</button>
              <button type="button" class="court-mode-btn competitive ${courtMode === 'competitive' ? 'active' : ''}" data-set-mode="competitive" data-court="${court.id}" title="競技模式：優先配對高階相近實力">🔥競技</button>
            </div>
            <span class="court-status-badge">${court.isPlaying ? '激戰中' : filledCount === 4 ? '已就緒' : `${filledCount}/4 人`}</span>
          </div>
          <div class="court-meta">
            <span class="balance-chip" title="雙方羽球等級總和">
              <span class="team-a">藍 ${sumA}</span> : <span class="team-b">紅 ${sumB}</span>
            </span>
            <span class="court-timer" data-timer-court="${court.id}">${court.isPlaying ? formatDuration(elapsed) : '00:00'}</span>
          </div>
        </header>

        <div class="court-surface">
          <div class="team-side side-a"></div>
          <div class="court-net"><span class="net-vs">VS</span></div>
          <div class="team-side side-b"></div>
        </div>

        <footer class="court-footer">
          <div class="court-btn-group">
            ${
              court.isPlaying
                ? `<button type="button" class="btn-court" data-action="cancel" data-court="${court.id}">取消開打</button>`
                : `
                  <button type="button" class="btn-court" data-action="autofill" data-court="${court.id}" ${filledCount >= 4 ? 'disabled' : ''}>✨ 一鍵補位</button>
                  <button type="button" class="btn-court" data-action="clear" data-court="${court.id}" ${filledCount === 0 ? 'disabled' : ''}>清空</button>
                `
            }
            <button type="button" class="btn-court btn-court-announce" data-action="announce" data-court="${court.id}" ${filledCount === 0 ? 'disabled' : ''} title="語音播報兩次本場人員名單">📢 播報×2</button>
          </div>
          <div class="court-btn-group">
            ${
              court.isPlaying
                ? `<button type="button" class="btn-court btn-court-finish" data-action="finish" data-court="${court.id}">🏆 完賽下場 (+1場)</button>`
                : `<button type="button" class="btn-court btn-court-start" data-action="start" data-court="${court.id}" ${filledCount < 2 ? 'disabled' : ''}>⚔️ 開打！</button>`
            }
          </div>
        </footer>
      `;

      const sideA = board.querySelector('.side-a');
      const sideB = board.querySelector('.side-b');

      court.slots.forEach((pid, slotIdx) => {
        const slotEl = document.createElement('div');
        const isTeamA = slotIdx < 2;
        slotEl.className = `court-slot ${isTeamA ? 'team-a' : 'team-b'}`;
        slotEl.dataset.courtId = court.id;
        slotEl.dataset.slotIdx = String(slotIdx);

        const player = getPlayerById(pid);
        if (player) {
          slotEl.classList.add('has-player');
          slotEl.appendChild(buildBoardMinionElement(player, court.id, slotIdx));
        } else {
          if (highlightTarget) slotEl.classList.add('is-targetable');
          slotEl.innerHTML = `<span class="slot-placeholder">${highlightTarget ? '點擊或放開上場' : (isTeamA ? '藍方空位' : '紅方空位')}</span>`;
        }

        slotEl.addEventListener('click', () => {
          if (state.selectedPlayerId) {
            placePlayerOnSlot(state.selectedPlayerId, court.id, slotIdx);
          }
        });

        (isTeamA ? sideA : sideB).appendChild(slotEl);
      });

      board.querySelectorAll('[data-set-mode]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setCourtMode(btn.dataset.court, btn.dataset.setMode);
        });
      });

      board.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleCourtAction(btn.dataset.action, btn.dataset.court);
        });
      });

      frag.appendChild(board);
    });

    els.courtsGrid.innerHTML = '';
    els.courtsGrid.appendChild(frag);
  }

  function renderHand() {
    const waiting = getWaitingPlayers();
    els.handCards.innerHTML = '';

    if (waiting.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'hand-empty-msg';
      empty.textContent = '所有可用球友皆已上場或進入預排！完賽後卡牌將回到手牌區';
      els.handCards.appendChild(empty);
    } else {
      const frag = document.createDocumentFragment();
      waiting.forEach((player, idx) => {
        frag.appendChild(buildHandCardElement(player, idx, waiting.length));
      });
      els.handCards.appendChild(frag);
    }

    requestAnimationFrame(updateHandScrollButtons);
  }

  function updateHandScrollButtons() {
    const vp = els.handViewport;
    const hasOverflow = vp.scrollWidth > vp.clientWidth + 8;
    els.handScrollLeft.classList.toggle('hidden', !hasOverflow || vp.scrollLeft <= 4);
    els.handScrollRight.classList.toggle(
      'hidden',
      !hasOverflow || vp.scrollLeft + vp.clientWidth >= vp.scrollWidth - 4
    );
  }

  function updateSelectedHint() {
    if (state.selectedPlayerId) {
      const p = getPlayerById(state.selectedPlayerId);
      if (p) {
        const partner = getBoundPartner(p);
        els.selectedHintBox.classList.add('active');
        els.selectedHintBox.textContent = partner
          ? `已選【${p.name}】🔗綁定【${partner.name}】— 點球場或預排空位`
          : `已選擇【${p.name}】Lv.${p.level} — 點球場或預排空位`;
        return;
      }
      state.selectedPlayerId = null;
    }
    els.selectedHintBox.classList.remove('active');
    els.selectedHintBox.textContent = state.autoStartWhenFull
      ? '滿 4 人自動開打・拖曳卡牌上場或預排'
      : '手動開打模式・拖曳卡牌上場或預排';
  }

  // =========================================================================
  // POINTER DRAG-AND-DROP (Hand <-> Courts <-> Pre-Schedule Queue)
  // =========================================================================
  function onCardPointerDown(ev, playerId, sourceType, sourceCourtId, sourceQueueIdx, sourceSlotIdx, sourceEl) {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;

    drag.pending = true;
    drag.active = false;
    drag.pointerId = ev.pointerId;
    drag.pointerType = ev.pointerType || 'mouse';
    drag.playerId = playerId;
    drag.sourceType = sourceType;
    drag.sourceCourtId = sourceCourtId;
    drag.sourceQueueIdx = sourceQueueIdx;
    drag.sourceSlotIdx = sourceSlotIdx;
    drag.sourceEl = sourceEl;
    drag.startX = ev.clientX;
    drag.startY = ev.clientY;
    drag.lastX = ev.clientX;
    drag.tilt = 0;
  }

  function beginDragVisual(ev) {
    const player = getPlayerById(drag.playerId);
    if (!player) return;

    drag.active = true;
    drag.pending = false;
    state.selectedPlayerId = null;
    sound.playPickup();

    if (drag.sourceEl) {
      drag.sourceEl.classList.add('is-dragging-source');
    }

    const partner = getBoundPartner(player);
    if (partner) highlightPartnerCardInHand(partner.id, true);

    const ghost = buildHandCardElement(player, 0, 1);
    ghost.className = `hs-card rarity-${getTierInfo(player.level).rarity} drag-ghost`;
    ghost.style.removeProperty('--fan-rot');
    ghost.style.removeProperty('--fan-y');
    ghost.style.removeProperty('--card-overlap');

    els.dragLayer.innerHTML = '';
    els.dragLayer.appendChild(ghost);
    els.dragLayer.classList.remove('hidden');
    drag.ghostEl = ghost;

    document.querySelectorAll('.court-slot, .prequeue-slot').forEach((slot) => {
      if (!slot.classList.contains('has-player')) {
        slot.classList.add('is-targetable');
      }
    });
    if (drag.sourceType === 'slot' || drag.sourceType === 'prequeue') {
      els.handDock.classList.add('is-return-target');
    }

    positionGhost(ev.clientX, ev.clientY, 0);
  }

  function positionGhost(x, y, vx) {
    if (!drag.ghostEl) return;
    const cardW = drag.ghostEl.offsetWidth || 112;
    const cardH = drag.ghostEl.offsetHeight || 156;
    const targetTilt = clamp(vx * 0.9, -18, 18);
    drag.tilt = drag.tilt * 0.68 + targetTilt * 0.32;

    const tx = x - cardW / 2;
    const touchLift = drag.pointerType === 'touch' ? cardH * 0.38 : 14;
    const ty = y - cardH / 2 - touchLift;
    const scale = drag.pointerType === 'touch' ? 1.16 : 1.22;
    drag.ghostEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotate(${drag.tilt.toFixed(1)}deg)`;
  }

  function onGlobalPointerMove(ev) {
    if (!drag.pending && !drag.active) return;
    if (drag.pointerId !== null && ev.pointerId !== drag.pointerId) return;

    const dx = ev.clientX - drag.startX;
    const dy = ev.clientY - drag.startY;

    if (drag.pending) {
      if (drag.pointerType === 'touch' && drag.sourceType === 'hand') {
        // Horizontal swipe in hand -> let browser scroll hand natively!
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          resetDragState();
          return;
        }
        // Upward pull from hand -> pick up card into drag mode!
        if (dy < -12 && Math.abs(dy) >= Math.abs(dx) * 0.85) {
          beginDragVisual(ev);
        }
      } else if (Math.hypot(dx, dy) > 7) {
        beginDragVisual(ev);
      }
    }

    if (!drag.active) return;

    const vx = ev.clientX - drag.lastX;
    drag.lastX = ev.clientX;
    positionGhost(ev.clientX, ev.clientY, vx);

    // On touch, probe both exact fingertip and slightly above fingertip for forgiving drop targeting
    let hitEl = document.elementFromPoint(ev.clientX, ev.clientY);
    let targetEl = hitEl ? hitEl.closest('.court-slot, .prequeue-slot') : null;
    if (!targetEl && drag.pointerType === 'touch') {
      const aboveEl = document.elementFromPoint(ev.clientX, Math.max(0, ev.clientY - 26));
      targetEl = aboveEl ? aboveEl.closest('.court-slot, .prequeue-slot') : null;
    }

    if (drag.hoveredTargetEl && drag.hoveredTargetEl !== targetEl) {
      drag.hoveredTargetEl.classList.remove('is-drag-over');
    }
    drag.hoveredTargetEl = targetEl;
    if (targetEl) {
      targetEl.classList.add('is-drag-over');
    }

    drag.hoveredHandDock = Boolean(hitEl && hitEl.closest('#handDock'));
  }

  function onGlobalPointerUp(ev) {
    if (!drag.pending && !drag.active) return;
    if (drag.pointerId !== null && ev.pointerId !== drag.pointerId) return;

    // Click / Tap without drag
    if (drag.pending && !drag.active) {
      const clickedPlayerId = drag.playerId;
      const srcType = drag.sourceType;
      resetDragState();

      if (srcType === 'hand') {
        if (state.selectedPlayerId === clickedPlayerId) {
          state.selectedPlayerId = null;
          sound.playReturn();
        } else {
          state.selectedPlayerId = clickedPlayerId;
          sound.playPickup();
        }
        renderAll();
      }
      return;
    }

    const dropTarget = drag.hoveredTargetEl;
    const droppedOnHand = drag.hoveredHandDock;
    const { playerId, sourceType, sourceCourtId, sourceQueueIdx, sourceSlotIdx } = drag;

    resetDragState();

    if (dropTarget && dropTarget.classList.contains('court-slot')) {
      const targetCourtId = dropTarget.dataset.courtId;
      const targetSlotIdx = Number(dropTarget.dataset.slotIdx);
      if (sourceType === 'slot') {
        moveOrSwapSlotPlayer(sourceCourtId, sourceSlotIdx, targetCourtId, targetSlotIdx);
      } else {
        // From 'hand' OR 'prequeue'
        placePlayerOnSlot(playerId, targetCourtId, targetSlotIdx);
      }
    } else if (dropTarget && dropTarget.classList.contains('prequeue-slot')) {
      const targetQueueIdx = Number(dropTarget.dataset.queueIdx);
      const targetSlotIdx = Number(dropTarget.dataset.slotIdx);
      if (sourceType === 'prequeue') {
        moveOrSwapPreQueuePlayer(sourceQueueIdx, sourceSlotIdx, targetQueueIdx, targetSlotIdx);
      } else {
        placePlayerInPreQueue(playerId, targetQueueIdx, targetSlotIdx);
      }
    } else if (droppedOnHand) {
      if (sourceType === 'slot') {
        removePlayerFromSlot(sourceCourtId, sourceSlotIdx);
      } else if (sourceType === 'prequeue') {
        removePlayerFromPreQueue(sourceQueueIdx, sourceSlotIdx);
      } else {
        renderAll();
      }
    } else {
      sound.playReturn();
      renderAll();
    }
  }

  function resetDragState() {
    if (drag.hoveredTargetEl) {
      drag.hoveredTargetEl.classList.remove('is-drag-over');
    }
    if (drag.sourceEl) {
      drag.sourceEl.classList.remove('is-dragging-source');
    }
    els.handDock.classList.remove('is-return-target');
    els.dragLayer.classList.add('hidden');
    els.dragLayer.innerHTML = '';

    drag.active = false;
    drag.pending = false;
    drag.pointerId = null;
    drag.playerId = null;
    drag.sourceType = null;
    drag.sourceCourtId = null;
    drag.sourceQueueIdx = null;
    drag.sourceSlotIdx = null;
    drag.sourceEl = null;
    drag.ghostEl = null;
    drag.hoveredTargetEl = null;
    drag.hoveredHandDock = false;
  }

  // =========================================================================
  // PRE-SCHEDULE QUEUE LOGIC (預排上場)
  // =========================================================================
  function bringBoundPartnerToPreQueue(player, queue, anchorSlotIdx) {
    const partner = getBoundPartner(player);
    if (!partner) return null;
    if (queue.slots.includes(partner.id)) return null;

    if (partner.resting) {
      showToast(`⚠️ 綁定對象【${partner.name}】暫休中，僅先預排【${player.name}】`);
      return null;
    }

    const partnerCourt = findCourtOfPlayer(partner.id);
    if (partnerCourt && partnerCourt.court.isPlaying) {
      showToast(`⚠️ 綁定對象【${partner.name}】正在 ${partnerCourt.court.name} 激戰中`);
      return null;
    }

    if (partnerCourt) {
      partnerCourt.court.slots[partnerCourt.slotIdx] = null;
      partnerCourt.court.lastAnnouncedSig = '';
    }
    removePlayerFromAllPreQueues(partner.id);

    const teammateIdx = anchorSlotIdx ^ 1;
    let targetIdx = -1;
    if (!queue.slots[teammateIdx]) {
      targetIdx = teammateIdx;
    } else {
      targetIdx = queue.slots.findIndex((id, i) => i !== anchorSlotIdx && !id);
      if (targetIdx === -1) targetIdx = teammateIdx;
    }

    queue.slots[targetIdx] = partner.id;
    return partner;
  }

  function placePlayerInPreQueue(playerId, queueIdx, slotIdx) {
    const queue = state.preQueues[queueIdx];
    const player = getPlayerById(playerId);
    if (!queue || !player) return;

    pushUndo(`預排 ${player.name}`);
    state.courts.forEach((c) => {
      if (c.slots.includes(playerId)) {
        c.slots = c.slots.map((id) => (id === playerId ? null : id));
        c.lastAnnouncedSig = '';
      }
    });
    removePlayerFromAllPreQueues(playerId);

    queue.slots[slotIdx] = playerId;
    state.selectedPlayerId = null;

    const brought = bringBoundPartnerToPreQueue(player, queue, slotIdx);
    sound.playDrop();
    if (brought) {
      showToast(`🔗 已自動綁定【${player.name}】與【${brought.name}】一同預排至組${queueIdx + 1}`);
    }
    renderAll();
  }

  function moveOrSwapPreQueuePlayer(srcQIdx, srcSlotIdx, dstQIdx, dstSlotIdx) {
    if (srcQIdx === dstQIdx && srcSlotIdx === dstSlotIdx) {
      renderAll();
      return;
    }
    const srcQ = state.preQueues[srcQIdx];
    const dstQ = state.preQueues[dstQIdx];
    if (!srcQ || !dstQ) return;

    const srcPid = srcQ.slots[srcSlotIdx];
    const dstPid = dstQ.slots[dstSlotIdx];
    dstQ.slots[dstSlotIdx] = srcPid;
    srcQ.slots[srcSlotIdx] = dstPid;

    sound.playDrop();
    renderAll();
  }

  function removePlayerFromPreQueue(queueIdx, slotIdx) {
    const queue = state.preQueues[queueIdx];
    if (!queue || !queue.slots[slotIdx]) return;
    queue.slots[slotIdx] = null;
    sound.playReturn();
    renderAll();
  }

  function autoFillPreQueue(queueIdx) {
    const queue = state.preQueues[queueIdx];
    if (!queue) return;
    const filled = fillSlotsSmartly(queue.slots);
    if (!filled) {
      showToast('手牌區目前沒有可預排的等候球友');
      return;
    }
    sound.playDrop();
    showToast(`⏳ 已智慧預排組${queueIdx + 1}！`);
    renderAll();
  }

  function deployPreQueueToCourt(queueIdx, specificCourt = null) {
    const queue = state.preQueues[queueIdx];
    if (!queue) return false;
    const members = queue.slots.filter(Boolean);
    if (members.length < 2) {
      showToast('預排組別至少需 2 位球友才能派上場');
      return false;
    }

    let targetCourt = specificCourt;
    if (!targetCourt) {
      targetCourt = state.courts.find((c) => !c.isPlaying && c.slots.every((s) => !s));
    }
    if (!targetCourt) {
      showToast('目前沒有全空的球場，待有球場完賽將自動遞補！');
      return false;
    }

    if (!specificCourt) pushUndo(`預排派上 ${targetCourt.name}`);

    targetCourt.slots = [...queue.slots];
    targetCourt.isPlaying = false;
    targetCourt.startedAt = null;
    targetCourt.lastAnnouncedSig = '';

    // Remove this queue group (keep at least 1 empty group)
    state.preQueues.splice(queueIdx, 1);
    if (!state.preQueues.length) {
      state.preQueues.push(createEmptyPreQueue());
    }
    state.activePreQueueIdx = clamp(state.activePreQueueIdx, 0, state.preQueues.length - 1);

    sound.playDrop();
    showToast(`🚀 預排組別已上場至 ${targetCourt.name}！`);
    renderAll();

    // Auto-start if 4/4 & autoStartWhenFull enabled, plus 2x announcement
    if (targetCourt.slots.filter(Boolean).length === 4) {
      checkAutoStartAndAnnounce(targetCourt);
    } else {
      announceCourtExplicit(targetCourt);
    }
    return true;
  }

  // =========================================================================
  // COURT PLACEMENT, AUTO-BINDING (A <-> B) & SMART MATCHMAKING
  // =========================================================================
  function bringBoundPartnerToCourt(player, court, anchorSlotIdx) {
    const partner = getBoundPartner(player);
    if (!partner) return null;
    if (court.slots.includes(partner.id)) return null;

    if (partner.resting) {
      showToast(`⚠️ 綁定對象【${partner.name}】目前暫休中，僅先排入【${player.name}】`);
      return null;
    }

    const partnerLoc = findCourtOfPlayer(partner.id);
    if (partnerLoc && partnerLoc.court.isPlaying) {
      showToast(`⚠️ 綁定對象【${partner.name}】正在 ${partnerLoc.court.name} 激戰中`);
      return null;
    }

    if (partnerLoc) {
      partnerLoc.court.slots[partnerLoc.slotIdx] = null;
      partnerLoc.court.lastAnnouncedSig = '';
    }
    removePlayerFromAllPreQueues(partner.id);

    const teammateSlotIdx = anchorSlotIdx ^ 1;
    let targetIdx = -1;
    if (!court.slots[teammateSlotIdx]) {
      targetIdx = teammateSlotIdx;
    } else {
      targetIdx = court.slots.findIndex((id, i) => i !== anchorSlotIdx && !id);
      if (targetIdx === -1) targetIdx = teammateSlotIdx;
    }

    court.slots[targetIdx] = partner.id;
    return partner;
  }

  function placePlayerOnSlot(playerId, courtId, slotIdx) {
    const court = state.courts.find((c) => c.id === courtId);
    const player = getPlayerById(playerId);
    if (!court || !player) return;

    pushUndo(`排入 ${player.name} 至 ${court.name}`);

    state.courts.forEach((c) => {
      if (c.slots.includes(playerId)) {
        c.slots = c.slots.map((id) => (id === playerId ? null : id));
        c.lastAnnouncedSig = '';
      }
    });
    removePlayerFromAllPreQueues(playerId);

    const displacedId = court.slots[slotIdx];
    court.slots[slotIdx] = playerId;
    court.lastAnnouncedSig = '';
    state.selectedPlayerId = null;

    const broughtPartner = bringBoundPartnerToCourt(player, court, slotIdx);

    sound.playDrop();
    if (broughtPartner) {
      showToast(`🔗 已自動綁定【${player.name}】與【${broughtPartner.name}】一同排入 ${court.name}！`);
    } else if (displacedId && displacedId !== playerId) {
      const displaced = getPlayerById(displacedId);
      if (displaced) showToast(`${player.name} 替換了 ${displaced.name}`);
    }

    renderAll();

    // Hearthstone golden/rarity particle burst on the target court slot!
    const placedSlotEl = document.querySelector(`.court-slot[data-court-id="${courtId}"][data-slot-idx="${slotIdx}"]`);
    if (placedSlotEl) {
      const tier = getTierInfo(player.level);
      spawnParticlesAtElement(placedSlotEl, ['#ffe58a', tier.gemColor, '#ffffff'], 16);
    }

    checkAutoStartAndAnnounce(court);
  }

  function moveOrSwapSlotPlayer(srcCourtId, srcSlotIdx, dstCourtId, dstSlotIdx) {
    if (srcCourtId === dstCourtId && srcSlotIdx === dstSlotIdx) {
      renderAll();
      return;
    }
    const srcCourt = state.courts.find((c) => c.id === srcCourtId);
    const dstCourt = state.courts.find((c) => c.id === dstCourtId);
    if (!srcCourt || !dstCourt) return;

    const srcPid = srcCourt.slots[srcSlotIdx];
    const dstPid = dstCourt.slots[dstSlotIdx];
    dstCourt.slots[dstSlotIdx] = srcPid;
    srcCourt.slots[srcSlotIdx] = dstPid;

    srcCourt.lastAnnouncedSig = '';
    dstCourt.lastAnnouncedSig = '';

    if (srcCourtId !== dstCourtId && srcPid) {
      const movedPlayer = getPlayerById(srcPid);
      if (movedPlayer) {
        const brought = bringBoundPartnerToCourt(movedPlayer, dstCourt, dstSlotIdx);
        if (brought) {
          showToast(`🔗 已自動將綁定的【${brought.name}】一同移至 ${dstCourt.name}`);
        }
      }
    }

    sound.playDrop();
    renderAll();
    checkAutoStartAndAnnounce(dstCourt);
    if (srcCourtId !== dstCourtId) {
      checkAutoStartAndAnnounce(srcCourt);
    }
  }

  function removePlayerFromSlot(courtId, slotIdx) {
    const court = state.courts.find((c) => c.id === courtId);
    if (!court) return;
    if (court.slots[slotIdx]) {
      court.slots[slotIdx] = null;
      court.lastAnnouncedSig = '';
      sound.playReturn();
      const remain = court.slots.filter(Boolean).length;
      if (court.isPlaying && remain < 2) {
        court.isPlaying = false;
        court.startedAt = null;
      }
      renderAll();
    }
  }

  function setCourtMode(courtId, mode) {
    const court = state.courts.find((c) => c.id === courtId);
    if (!court) return;
    const nextMode = mode === 'competitive' ? 'competitive' : 'fun';
    if (court.mode === nextMode) return;
    court.mode = nextMode;
    sound.playClick();
    const info = getCourtModeInfo(nextMode);
    showToast(
      nextMode === 'competitive'
        ? `${info.icon} ${court.name} 已設為【競技模式】— 補位優先配對高階相近實力`
        : `${info.icon} ${court.name} 已設為【歡樂模式】— 補位優先少場次輕鬆混打`
    );
    renderAll();
  }

  function handleCourtAction(action, courtId) {
    const court = state.courts.find((c) => c.id === courtId);
    if (!court) return;

    if (action === 'autofill') {
      autoFillCourt(court);
      return;
    }
    if (action === 'clear') {
      pushUndo(`清空 ${court.name}`);
      court.slots = [null, null, null, null];
      court.isPlaying = false;
      court.startedAt = null;
      court.lastAnnouncedSig = '';
      sound.playReturn();
      renderAll();
      return;
    }
    if (action === 'announce') {
      announceCourtExplicit(court, { force: true });
      return;
    }
    if (action === 'start') {
      const count = court.slots.filter(Boolean).length;
      if (count < 2) {
        showToast('至少需要 2 位球友才能開打');
        return;
      }
      court.isPlaying = true;
      court.startedAt = Date.now();
      state.selectedPlayerId = null;
      sound.playMatchStart();
      showToast(`${court.name} 開打！`);
      renderAll();

      const sig = getCourtLineupSignature(court);
      if (sig && sig !== court.lastAnnouncedSig) {
        announceCourtExplicit(court);
      }
      return;
    }
    if (action === 'cancel') {
      court.isPlaying = false;
      court.startedAt = null;
      sound.playClick();
      renderAll();
      return;
    }
    if (action === 'finish') {
      openFinishMatchModal(court);
    }
  }

  function openFinishMatchModal(court) {
    const playersOnCourt = court.slots.map((id) => getPlayerById(id)).filter(Boolean);
    if (!playersOnCourt.length) return;
    pendingFinishCourtId = court.id;

    const teamA = [court.slots[0], court.slots[1]].map((id) => getPlayerById(id)).filter(Boolean);
    const teamB = [court.slots[2], court.slots[3]].map((id) => getPlayerById(id)).filter(Boolean);

    const modeInfo = getCourtModeInfo(court.mode);
    els.finishModalTitle.textContent = `🏆 ${court.name}（${modeInfo.icon}${modeInfo.label}）完賽記分`;
    els.finishTeamANames.textContent = teamA.map((p) => p.name).join(' + ') || '—';
    els.finishTeamBNames.textContent = teamB.map((p) => p.name).join(' + ') || '—';
    els.finishScoreA.value = '21';
    els.finishScoreB.value = '18';

    sound.playClick();
    els.finishMatchModal.classList.remove('hidden');
  }

  function finishCourtMatch(court, scoreData = null) {
    const playersOnCourt = court.slots.map((id) => getPlayerById(id)).filter(Boolean);
    if (!playersOnCourt.length) return;

    pushUndo(`${court.name} 完賽下場`);

    const courtEl = document.querySelector(`.court-board[data-court-id="${court.id}"]`);
    if (courtEl) {
      spawnParticlesAtElement(courtEl, ['#ffe58a', '#52e39a', '#ffae34', '#ffffff'], 28);
    }

    state.matchSeq += 1;
    const finishedAtMs = Date.now();
    const durationSec = court.startedAt ? Math.max(1, Math.round((finishedAtMs - court.startedAt) / 1000)) : 0;

    const teamA = [court.slots[0], court.slots[1]].map((id) => getPlayerById(id)).filter(Boolean);
    const teamB = [court.slots[2], court.slots[3]].map((id) => getPlayerById(id)).filter(Boolean);

    let scoreA = null;
    let scoreB = null;
    let winner = null;
    if (scoreData && Number.isFinite(scoreData.scoreA) && Number.isFinite(scoreData.scoreB)) {
      scoreA = clamp(Math.round(scoreData.scoreA), 0, 99);
      scoreB = clamp(Math.round(scoreData.scoreB), 0, 99);
      if (scoreA > scoreB) {
        winner = 'A';
        teamA.forEach((p) => { p.wins = (p.wins || 0) + 1; });
        teamB.forEach((p) => { p.losses = (p.losses || 0) + 1; });
      } else if (scoreB > scoreA) {
        winner = 'B';
        teamB.forEach((p) => { p.wins = (p.wins || 0) + 1; });
        teamA.forEach((p) => { p.losses = (p.losses || 0) + 1; });
      }
    }

    playersOnCourt.forEach((p) => {
      p.gamesPlayed += 1;
      p.totalPlaySec = (p.totalPlaySec || 0) + durationSec;
      p.lastMatchSeq = state.matchSeq;
      p.lastFinishedAt = finishedAtMs;
    });

    recordComboDuration(playersOnCourt, teamA, teamB, durationSec);

    state.matchHistory.unshift({
      seq: state.matchSeq,
      courtName: court.name,
      courtMode: court.mode === 'competitive' ? 'competitive' : 'fun',
      teamA: teamA.map((p) => `${p.name}(${p.level})`),
      teamB: teamB.map((p) => `${p.name}(${p.level})`),
      scoreA,
      scoreB,
      winner,
      durationSec,
      finishedAt: new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }),
    });

    court.slots = [null, null, null, null];
    court.isPlaying = false;
    court.startedAt = null;
    court.lastAnnouncedSig = '';

    sound.playMatchFinish();
    const scoreSuffix = scoreA !== null ? `（${scoreA}:${scoreB}）` : '';
    showToast(`🏆 ${court.name} 完賽${scoreSuffix}！${playersOnCourt.length} 位球友上場次數 +1`);
    renderAll();

    if (state.autoPromotePreQueue) {
      const readyIdx = state.preQueues.findIndex((q) => q.slots.filter(Boolean).length >= 2);
      if (readyIdx !== -1) {
        setTimeout(() => {
          if (court.slots.every((s) => !s) && !court.isPlaying && state.preQueues[readyIdx]) {
            deployPreQueueToCourt(readyIdx, court);
          }
        }, 420);
      }
    }
  }

  /**
   * Shared smart 4-slot filler for both Courts and Pre-Queue groups.
   * - mode === 'competitive': prioritizes high-level & close-skill players (within fair games-played window)
   * - mode === 'fun': prioritizes fewest games played & longest rest for relaxed balanced rallies
   * Always respects mutual A<->B binding and 2v2 level balance.
   */
  function fillSlotsSmartly(slotsArray, mode = 'fun') {
    const emptyIndices = [];
    slotsArray.forEach((id, idx) => {
      if (!id) emptyIndices.push(idx);
    });
    if (!emptyIndices.length) return false;

    const waiting = getWaitingPlayers();
    if (!waiting.length) return false;

    let candidates;
    const useTimeOpt = Boolean(state.optimizeComboTime);
    const useAvoidB2B = Boolean(state.avoidBackToBack);
    const useMixed = Boolean(state.preferMixedDoubles);

    if (mode === 'competitive') {
      const minPlayed = Math.min(...waiting.map((p) => p.gamesPlayed));
      const minSec = Math.min(...waiting.map((p) => p.totalPlaySec || 0));
      candidates = [...waiting].sort((a, b) => {
        const aCool = useAvoidB2B && isPlayerCoolingDown(a) ? 1 : 0;
        const bCool = useAvoidB2B && isPlayerCoolingDown(b) ? 1 : 0;
        if (aCool !== bCool) return aCool - bCool;
        const aTier = a.gamesPlayed <= minPlayed + 1 && (!useTimeOpt || (a.totalPlaySec || 0) <= minSec + 420) ? 0 : 1;
        const bTier = b.gamesPlayed <= minPlayed + 1 && (!useTimeOpt || (b.totalPlaySec || 0) <= minSec + 420) ? 0 : 1;
        if (useTimeOpt) {
          return aTier - bTier || b.level - a.level || (a.totalPlaySec || 0) - (b.totalPlaySec || 0) || a.gamesPlayed - b.gamesPlayed;
        }
        return aTier - bTier || b.level - a.level || a.gamesPlayed - b.gamesPlayed || a.lastMatchSeq - b.lastMatchSeq;
      });
    } else {
      candidates = [...waiting].sort((a, b) => {
        const aCool = useAvoidB2B && isPlayerCoolingDown(a) ? 1 : 0;
        const bCool = useAvoidB2B && isPlayerCoolingDown(b) ? 1 : 0;
        if (aCool !== bCool) return aCool - bCool;
        if (useTimeOpt) {
          return (a.totalPlaySec || 0) - (b.totalPlaySec || 0) || a.gamesPlayed - b.gamesPlayed || a.lastMatchSeq - b.lastMatchSeq;
        }
        return a.gamesPlayed - b.gamesPlayed || a.lastMatchSeq - b.lastMatchSeq || a.level - b.level;
      });
    }

    const waitingMap = new Map(candidates.map((p) => [p.id, p]));

    // Helper to evaluate a 2v2 split of 4 players
    const evaluateSplit = (fourPlayers, split) => {
      const a0 = fourPlayers[split[0][0]];
      const a1 = fourPlayers[split[0][1]];
      const b0 = fourPlayers[split[1][0]];
      const b1 = fourPlayers[split[1][1]];
      const levelDiff = Math.abs((a0.level + a1.level) - (b0.level + b1.level));
      let cost = levelDiff * 95;

      if (useAvoidB2B) {
        fourPlayers.forEach((p) => {
          if (isPlayerCoolingDown(p)) cost += 380;
        });
      }

      if (useMixed) {
        const teamAMixed = a0.gender !== a1.gender;
        const teamBMixed = b0.gender !== b1.gender;
        if (teamAMixed) cost -= 160;
        if (teamBMixed) cost -= 160;
      }

      if (useTimeOpt) {
        const matchupSec = getMatchupPlaySec([a0.id, a1.id, b0.id, b1.id]);
        const pairASec = a0.boundToId === a1.id ? 0 : getPairPlaySec(a0.id, a1.id);
        const pairBSec = b0.boundToId === b1.id ? 0 : getPairPlaySec(b0.id, b1.id);
        const totalIndivSec = (a0.totalPlaySec || 0) + (a1.totalPlaySec || 0) + (b0.totalPlaySec || 0) + (b1.totalPlaySec || 0);
        cost += matchupSec * 6 + (pairASec + pairBSec) * 3 + totalIndivSec * 0.45;
        if (mode === 'competitive') {
          const lvs = [a0.level, a1.level, b0.level, b1.level];
          const spread = Math.max(...lvs) - Math.min(...lvs);
          const avgLv = (lvs[0] + lvs[1] + lvs[2] + lvs[3]) / 4;
          cost += spread * 45 - avgLv * 40;
        }
      }
      return cost;
    };

    const keepsBindingsTogether = (fourPlayers, pair) => {
      const teamA = [fourPlayers[pair[0][0]], fourPlayers[pair[0][1]]];
      const teamB = [fourPlayers[pair[1][0]], fourPlayers[pair[1][1]]];
      for (const p of fourPlayers) {
        if (!p.boundToId) continue;
        const partnerInPicked = fourPlayers.find((x) => x.id === p.boundToId);
        if (!partnerInPicked) continue;
        const sameA = teamA.includes(p) && teamA.includes(partnerInPicked);
        const sameB = teamB.includes(p) && teamB.includes(partnerInPicked);
        if (!sameA && !sameB) return false;
      }
      return true;
    };

    const combos = [
      [[0, 1], [2, 3]],
      [[0, 2], [1, 3]],
      [[0, 3], [1, 2]],
    ];

    // If full 4-slot fill AND (time optimization OR mixed doubles OR anti-back-to-back) is enabled, search top pool!
    if (emptyIndices.length === 4 && (useTimeOpt || useMixed || useAvoidB2B) && candidates.length >= 4) {
      // Build atomic units: either [A, B] for waiting bound pairs or [A] for solo waiting players
      const units = [];
      const usedUnitIds = new Set();
      for (const c of candidates) {
        if (usedUnitIds.has(c.id)) continue;
        const partner = c.boundToId ? waitingMap.get(c.boundToId) : null;
        if (partner && !usedUnitIds.has(partner.id)) {
          units.push([c, partner]);
          usedUnitIds.add(c.id);
          usedUnitIds.add(partner.id);
        } else {
          units.push([c]);
          usedUnitIds.add(c.id);
        }
        if (units.length >= 8) break;
      }

      const candidateGroups = [];
      const dfs = (startIdx, acc) => {
        if (acc.length === 4) {
          candidateGroups.push([...acc]);
          return;
        }
        if (acc.length > 4 || candidateGroups.length >= 45) return;
        for (let i = startIdx; i < units.length; i++) {
          if (acc.length + units[i].length <= 4) {
            dfs(i + 1, acc.concat(units[i]));
          }
        }
      };
      dfs(0, []);

      if (candidateGroups.length) {
        let bestGroup = null;
        let bestSplit = combos[0];
        let bestScore = Infinity;

        candidateGroups.forEach((grp) => {
          const validSplits = combos.filter((s) => keepsBindingsTogether(grp, s));
          const pool = validSplits.length ? validSplits : combos;
          pool.forEach((s) => {
            const score = evaluateSplit(grp, s);
            if (score < bestScore) {
              bestScore = score;
              bestGroup = grp;
              bestSplit = s;
            }
          });
        });

        if (bestGroup) {
          slotsArray[0] = bestGroup[bestSplit[0][0]].id;
          slotsArray[1] = bestGroup[bestSplit[0][1]].id;
          slotsArray[2] = bestGroup[bestSplit[1][0]].id;
          slotsArray[3] = bestGroup[bestSplit[1][1]].id;
          return true;
        }
      }
    }

    const picked = [];
    const pickedIds = new Set();
    let slotsLeft = emptyIndices.length;

    for (const cand of candidates) {
      if (slotsLeft <= 0) break;
      if (pickedIds.has(cand.id)) continue;

      const partner = cand.boundToId ? waitingMap.get(cand.boundToId) : null;
      if (partner && !pickedIds.has(partner.id)) {
        if (slotsLeft >= 2) {
          picked.push(cand, partner);
          pickedIds.add(cand.id);
          pickedIds.add(partner.id);
          slotsLeft -= 2;
        }
      } else {
        picked.push(cand);
        pickedIds.add(cand.id);
        slotsLeft -= 1;
      }
    }

    if (slotsLeft > 0) {
      for (const cand of candidates) {
        if (slotsLeft <= 0) break;
        if (pickedIds.has(cand.id)) continue;
        picked.push(cand);
        pickedIds.add(cand.id);
        slotsLeft -= 1;
      }
    }

    if (!picked.length) return false;

    if (emptyIndices.length === 4 && picked.length === 4) {
      const validCombos = combos.filter((s) => keepsBindingsTogether(picked, s));
      const pool = validCombos.length ? validCombos : combos;

      let best = pool[0];
      let bestCost = Infinity;
      pool.forEach((pair) => {
        const cost = evaluateSplit(picked, pair);
        if (cost < bestCost) {
          bestCost = cost;
          best = pair;
        }
      });

      slotsArray[0] = picked[best[0][0]].id;
      slotsArray[1] = picked[best[0][1]].id;
      slotsArray[2] = picked[best[1][0]].id;
      slotsArray[3] = picked[best[1][1]].id;
    } else {
      const remainingSlots = [...emptyIndices];
      const remainingPicked = [...picked];
      const teamPairs = [[0, 1], [2, 3]].filter(([a, b]) => remainingSlots.includes(a) && remainingSlots.includes(b));

      for (const [sA, sB] of teamPairs) {
        const pairIdx = remainingPicked.findIndex((p, idx) =>
          p.boundToId && remainingPicked.some((q, j) => j !== idx && q.id === p.boundToId)
        );
        if (pairIdx === -1) break;
        const pA = remainingPicked[pairIdx];
        const pB = remainingPicked.find((q) => q.id === pA.boundToId);
        slotsArray[sA] = pA.id;
        slotsArray[sB] = pB.id;
        remainingSlots.splice(remainingSlots.indexOf(sA), 1);
        remainingSlots.splice(remainingSlots.indexOf(sB), 1);
        remainingPicked.splice(remainingPicked.indexOf(pA), 1);
        remainingPicked.splice(remainingPicked.indexOf(pB), 1);
      }

      remainingPicked.forEach((p, i) => {
        if (remainingSlots[i] !== undefined) {
          slotsArray[remainingSlots[i]] = p.id;
        }
      });
    }

    return true;
  }

  function autoFillCourt(court, silent = false) {
    if (court.isPlaying) return false;
    if (!silent) pushUndo(`${court.name} 一鍵補位`);
    const mode = court.mode === 'competitive' ? 'competitive' : 'fun';
    const filled = fillSlotsSmartly(court.slots, mode);
    if (!filled) {
      if (!silent) {
        undoStack.pop();
        updateUndoButton();
        showToast('手牌區目前沒有等候中的球友');
      }
      return false;
    }

    court.lastAnnouncedSig = '';
    if (!silent) {
      const info = getCourtModeInfo(mode);
      sound.playDrop();
      showToast(`✨ ${court.name}（${info.icon}${info.label}）已智慧補位完成`);
      renderAll();
      const boardEl = document.querySelector(`.court-board[data-court-id="${court.id}"]`);
      if (boardEl) spawnParticlesAtElement(boardEl, ['#ffe58a', '#67e8f9', '#ffffff'], 18);
      checkAutoStartAndAnnounce(court);
    }
    return true;
  }

  function autoFillAllCourts() {
    pushUndo('智慧排場');
    const filledCourts = [];
    const orderedCourts = [...state.courts].sort((a, b) => {
      const aComp = a.mode === 'competitive' ? 0 : 1;
      const bComp = b.mode === 'competitive' ? 0 : 1;
      return aComp - bComp;
    });
    orderedCourts.forEach((court) => {
      if (!court.isPlaying) {
        if (autoFillCourt(court, true)) {
          filledCourts.push(court);
        }
      }
    });
    if (filledCourts.length) {
      sound.playDrop();
      showToast(`✨ 已依各場地模式為 ${filledCourts.length} 面空場智慧排入球友！`);
      renderAll();
      filledCourts.forEach((c) => checkAutoStartAndAnnounce(c));
    } else {
      undoStack.pop();
      updateUndoButton();
      showToast('目前沒有可補位的空場或等候球友');
    }
  }

  // =========================================================================
  // LIVE TIMERS
  // =========================================================================
  function startTimerLoop() {
    stopTimerLoop();
    timerInterval = setInterval(() => {
      state.courts.forEach((court) => {
        if (!court.isPlaying || !court.startedAt) return;
        const timerEl = document.querySelector(`[data-timer-court="${court.id}"]`);
        if (timerEl) {
          timerEl.textContent = formatDuration((Date.now() - court.startedAt) / 1000);
        }
      });

      // Live update resting/cooldown timers on hand cards
      document.querySelectorAll('[data-rest-player]').forEach((el) => {
        const p = getPlayerById(el.dataset.restPlayer);
        if (!p || !p.lastFinishedAt) return;
        const info = formatRestStatus(p);
        el.textContent = info.text;
        el.className = `card-wait-label ${info.cls}`;
      });
    }, 1000);
  }

  function stopTimerLoop() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  // =========================================================================
  // MODALS: MANAGEMENT (AUTO-START / PRE-QUEUE / BINDINGS / ROSTER) & HISTORY
  // =========================================================================
  function renderManagerSettings() {
    els.autoStartAutoBtn.classList.toggle('active', state.autoStartWhenFull);
    els.autoStartManualBtn.classList.toggle('active', !state.autoStartWhenFull);
    els.autoPromoteOnBtn.classList.toggle('active', state.autoPromotePreQueue);
    els.autoPromoteOffBtn.classList.toggle('active', !state.autoPromotePreQueue);
    els.optComboTimeOnBtn.classList.toggle('active', state.optimizeComboTime);
    els.optComboTimeOffBtn.classList.toggle('active', !state.optimizeComboTime);
    els.avoidB2BOnBtn.classList.toggle('active', state.avoidBackToBack);
    els.avoidB2BOffBtn.classList.toggle('active', !state.avoidBackToBack);
    els.mixedPrefOnBtn.classList.toggle('active', state.preferMixedDoubles);
    els.mixedPrefOffBtn.classList.toggle('active', !state.preferMixedDoubles);
    renderFinanceBar();
  }

  function renderFinanceBar() {
    const fee = state.feePerPlayer || 0;
    const paidCount = state.players.filter((p) => p.paid).length;
    const totalCount = state.players.length;
    els.feePerPlayerInput.value = String(fee);
    els.feeSummaryText.textContent = `已繳 ${paidCount}/${totalCount} 人（$${(paidCount * fee).toLocaleString()} / $${(totalCount * fee).toLocaleString()}）`;
    els.modalShuttleCount.textContent = String(state.shuttleCount || 0);
  }

  function openRosterModal() {
    renderManagerSettings();
    renderRosterModalList();
    els.rosterModal.classList.remove('hidden');
  }

  function renderRosterModalList() {
    const pairs = getActiveBoundPairs();
    if (pairs.length) {
      els.activeBindingsBar.classList.remove('hidden');
      els.activeBindingsBar.innerHTML =
        `<span>🔗 目前已綁定（${pairs.length} 組）：</span>` +
        pairs
          .map(
            ([a, b]) =>
              `<span class="bind-pair-chip">${escapeHtml(a.name)} ↔ ${escapeHtml(b.name)} <button type="button" data-unbind="${a.id}" title="解除綁定">✕</button></span>`
          )
          .join('');
      els.activeBindingsBar.querySelectorAll('[data-unbind]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setPlayerBinding(btn.dataset.unbind, null);
          sound.playClick();
          renderRosterModalList();
          renderAll();
        });
      });
    } else {
      els.activeBindingsBar.classList.add('hidden');
      els.activeBindingsBar.innerHTML = '';
    }

    const onCourt = getOnCourtPlayerIds();
    const inPreQueue = getPreQueuePlayerIds();
    const frag = document.createDocumentFragment();

    state.players.forEach((p) => {
      const isPlayingNow = onCourt.has(p.id);
      const isPreQueued = inPreQueue.has(p.id);
      const row = document.createElement('div');
      row.className = `mgr-row ${p.resting ? 'is-resting' : ''} ${p.boundToId ? 'is-bound' : ''}`;

      let lvOpts = '';
      for (let lv = LEVEL_MIN; lv <= LEVEL_MAX; lv++) {
        lvOpts += `<option value="${lv}" ${lv === p.level ? 'selected' : ''}>Lv.${lv}</option>`;
      }

      let bindOpts = `<option value="">🔗 無綁定</option>`;
      state.players.forEach((other) => {
        if (other.id === p.id) return;
        const sel = other.id === p.boundToId ? 'selected' : '';
        bindOpts += `<option value="${other.id}" ${sel}>🔗 ${escapeHtml(other.name)}</option>`;
      });

      let statusHtml = `<button type="button" class="btn-wood-sm mgr-rest-btn">${p.resting ? '回歸' : '暫休'}</button>`;
      if (isPlayingNow) {
        statusHtml = `<span class="mgr-status-tag on-court">場上</span>`;
      } else if (isPreQueued) {
        statusHtml = `<span class="mgr-status-tag" style="background:rgba(247,215,130,0.2);color:#ffe49c;">預排中</span>`;
      }

      const g = p.gender === 'F' ? 'F' : 'M';
      row.innerHTML = `
        <button type="button" class="btn-gender-toggle ${g} mgr-gender" title="點擊切換男／女">${g === 'F' ? '♀' : '♂'}</button>
        <input type="text" class="roster-name-input mgr-name" value="${escapeHtml(p.name)}" maxlength="10" />
        <select class="roster-level-select mgr-lv">${lvOpts}</select>
        <select class="roster-bind-select mgr-bind ${p.boundToId ? 'has-bind' : ''}" title="雙人綁定對象">${bindOpts}</select>
        <button type="button" class="btn-pay-pill ${p.paid ? 'paid' : 'unpaid'} mgr-pay" title="切換繳費簽到狀態">${p.paid ? '💰已繳' : '未繳'}</button>
        <span class="mgr-meta">${p.gamesPlayed}場・${formatDuration(p.totalPlaySec || 0)}</span>
        ${statusHtml}
      `;

      row.querySelector('.mgr-gender').addEventListener('click', () => {
        p.gender = p.gender === 'F' ? 'M' : 'F';
        sound.playClick();
        renderRosterModalList();
        renderAll();
      });

      row.querySelector('.mgr-pay').addEventListener('click', () => {
        p.paid = !p.paid;
        sound.playClick();
        renderFinanceBar();
        renderRosterModalList();
        saveSession();
      });

      row.querySelector('.mgr-name').addEventListener('change', (e) => {
        const val = e.target.value.trim();
        if (val) {
          p.name = val;
          renderRosterModalList();
          renderAll();
        }
      });

      row.querySelector('.mgr-lv').addEventListener('change', (e) => {
        p.level = clamp(Number(e.target.value), LEVEL_MIN, LEVEL_MAX);
        renderAll();
      });

      row.querySelector('.mgr-bind').addEventListener('change', (e) => {
        const targetId = e.target.value || null;
        setPlayerBinding(p.id, targetId);
        sound.playClick();
        if (targetId) {
          const partner = getPlayerById(targetId);
          if (partner) showToast(`🔗 已綁定【${p.name}】↔【${partner.name}】`);
        }
        renderRosterModalList();
        renderAll();
      });

      const restBtn = row.querySelector('.mgr-rest-btn');
      if (restBtn) {
        restBtn.addEventListener('click', () => {
          p.resting = !p.resting;
          if (state.selectedPlayerId === p.id && p.resting) state.selectedPlayerId = null;
          sound.playClick();
          renderRosterModalList();
          renderAll();
        });
      }

      frag.appendChild(row);
    });

    els.modalRosterList.innerHTML = '';
    els.modalRosterList.appendChild(frag);
  }

  function renderComboTimeList() {
    els.comboStatsTabs.querySelectorAll('.combo-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.comboTab === activeComboTab);
    });

    // Clone stored stats and overlay live elapsed seconds for currently playing courts
    const sourceMap = activeComboTab === 'pairs' ? state.comboStats.pairs : state.comboStats.matchups;
    const merged = {};
    Object.values(sourceMap).forEach((rec) => {
      merged[rec.key] = { ...rec, liveSec: 0 };
    });

    state.courts.forEach((court) => {
      if (!court.isPlaying || !court.startedAt) return;
      const liveElapsed = Math.max(1, Math.round((Date.now() - court.startedAt) / 1000));
      const playersOnCourt = court.slots.map((id) => getPlayerById(id)).filter(Boolean);
      if (activeComboTab === 'matchups' && playersOnCourt.length >= 2) {
        const key = makeComboKey(playersOnCourt.map((p) => p.id));
        if (!merged[key]) {
          merged[key] = {
            key,
            names: playersOnCourt.map((p) => p.name),
            matches: 0,
            totalSec: 0,
            liveSec: 0,
            lastPlayedAt: '進行中',
          };
        }
        merged[key].liveSec += liveElapsed;
      } else if (activeComboTab === 'pairs') {
        const teams = [
          [court.slots[0], court.slots[1]].map((id) => getPlayerById(id)).filter(Boolean),
          [court.slots[2], court.slots[3]].map((id) => getPlayerById(id)).filter(Boolean),
        ];
        teams.forEach((team) => {
          if (team.length !== 2) return;
          const key = makeComboKey(team.map((p) => p.id));
          if (!merged[key]) {
            merged[key] = {
              key,
              names: team.map((p) => p.name),
              matches: 0,
              totalSec: 0,
              liveSec: 0,
              lastPlayedAt: '進行中',
            };
          }
          merged[key].liveSec += liveElapsed;
        });
      }
    });

    const list = Object.values(merged).sort((a, b) => (b.totalSec + b.liveSec) - (a.totalSec + a.liveSec));
    if (!list.length) {
      els.comboTimeList.innerHTML = `<div class="combo-item" style="color:#bfa780">尚無組合對打時間紀錄，開打後即會即時累計！</div>`;
      return;
    }

    const maxSec = Math.max(1, list[0].totalSec + list[0].liveSec);
    els.comboTimeList.innerHTML = list
      .map((item) => {
        const total = item.totalSec + item.liveSec;
        const pct = Math.min(100, Math.round((total / maxSec) * 100));
        const liveTag = item.liveSec > 0 ? `<span style="color:#6dfbb4;font-weight:800">● 進行中</span>` : `上次 ${item.lastPlayedAt}`;
        return `
          <div class="combo-item">
            <div class="combo-item-top">
              <span class="combo-names">${escapeHtml(item.names.join('・'))}</span>
              <span class="combo-time-pill">⏱ ${formatDuration(total)}</span>
            </div>
            <div class="combo-sub">
              <span>已同組 ${item.matches} 場${item.liveSec > 0 ? ' (+1場進行中)' : ''}</span>
              <span>${liveTag}</span>
            </div>
            <div class="combo-bar-track"><div class="combo-bar-fill" style="width:${pct}%"></div></div>
          </div>`;
      })
      .join('');
  }

  function openHistoryModal() {
    const sorted = [...state.players].sort((a, b) => {
      const aRate = (a.wins || 0) + (a.losses || 0) > 0 ? (a.wins || 0) / ((a.wins || 0) + (a.losses || 0)) : -1;
      const bRate = (b.wins || 0) + (b.losses || 0) > 0 ? (b.wins || 0) / ((b.wins || 0) + (b.losses || 0)) : -1;
      return (b.wins || 0) - (a.wins || 0) || bRate - aRate || (b.totalPlaySec || 0) - (a.totalPlaySec || 0) || b.gamesPlayed - a.gamesPlayed;
    });

    const mvpId = sorted.length && (sorted[0].wins || 0) > 0 ? sorted[0].id : null;

    els.statsSummaryList.innerHTML = sorted
      .map((p) => {
        const totalScored = (p.wins || 0) + (p.losses || 0);
        const rateText = totalScored > 0 ? `${p.wins}W-${p.losses}L (${Math.round(((p.wins || 0) / totalScored) * 100)}%)` : '';
        const crown = p.id === mvpId ? `<span class="mvp-crown">👑 MVP</span>` : '';
        const g = p.gender === 'F' ? '♀' : '♂';
        return `
        <div class="stat-row">
          <span>${crown}<span class="gender-tag ${p.gender === 'F' ? 'F' : 'M'}">${g}</span><strong>${escapeHtml(p.name)}</strong> <small style="color:#8cd8ff">Lv.${p.level}</small>${rateText ? ` <small style="color:#95f7c2">${rateText}</small>` : ''}</span>
          <span style="color:#ffd873;font-weight:900">${p.gamesPlayed} 場 <small style="color:#8ce2ff;margin-left:4px">${formatDuration(p.totalPlaySec || 0)}</small></span>
        </div>`;
      })
      .join('');

    renderComboTimeList();

    if (!state.matchHistory.length) {
      els.matchHistoryList.innerHTML = `<div class="match-item" style="color:#bfa780">尚無完賽紀錄，點選球場「完賽下場」後即會自動累計！</div>`;
    } else {
      els.matchHistoryList.innerHTML = state.matchHistory
        .map((m) => {
          const modeInfo = getCourtModeInfo(m.courtMode);
          const scoreTag = m.scoreA !== null && m.scoreA !== undefined
            ? `<span class="match-score-pill">${m.scoreA} : ${m.scoreB}</span>`
            : '';
          return `
          <div class="match-item">
            <div class="match-item-top">
              <span>#${m.seq} ${escapeHtml(m.courtName)}<span class="history-mode-tag ${modeInfo.id}">${modeInfo.icon} ${modeInfo.label}</span>${scoreTag}</span>
              <span>${m.finishedAt}（${formatDuration(m.durationSec)}）</span>
            </div>
            <div class="match-teams">
              <span style="color:#72d2ff">${m.winner === 'A' ? '👑 ' : ''}${escapeHtml(m.teamA.join(' + ') || '—')}</span>
              <span style="color:#c9963b;margin:0 6px">VS</span>
              <span style="color:#ff9285">${m.winner === 'B' ? '👑 ' : ''}${escapeHtml(m.teamB.join(' + ') || '—')}</span>
            </div>
          </div>`;
        })
        .join('');
    }

    els.historyModal.classList.remove('hidden');
  }

  // =========================================================================
  // ORIENTATION CHECK (Both Portrait & Landscape are now first-class!)
  // =========================================================================
  function checkOrientation() {
    els.portraitHint.classList.add('hidden');
  }

  // =========================================================================
  // EVENT WIRING
  // =========================================================================
  function bindEvents() {
    announcer.onStatusChange((status) => {
      if (!status || !status.active) {
        els.broadcastBanner.classList.add('hidden');
        return;
      }
      els.broadcastPassBadge.textContent = `第 ${status.passNum}/${status.totalPasses} 次`;
      els.broadcastText.textContent = status.text;
      els.broadcastBanner.classList.remove('hidden');
    });

    els.stopBroadcastBtn.addEventListener('click', () => announcer.stopAll());

    // Orientation hint
    els.dismissPortraitBtn.addEventListener('click', () => {
      portraitDismissed = true;
      els.portraitHint.classList.add('hidden');
    });
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      checkOrientation();
      updateHandScrollButtons();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.started) renderHand();
      }, 140);
    });

    // Setup: Court count pills
    els.courtCountPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('.pick-pill');
      if (!btn) return;
      sound.playClick();
      setupDraft.courtCount = Number(btn.dataset.courts);
      els.courtCountPicker.querySelectorAll('.pick-pill').forEach((b) => b.classList.toggle('active', b === btn));
      renderSetupCourtModes();
      updateSetupSummary();
    });

    // Setup: Player count stepper & quick chips
    const setPlayerCount = (val) => {
      setupDraft.playerCount = clamp(Number(val) || 4, 4, 36);
      syncDraftRosterLength();
      renderSetupRoster();
    };
    els.decPlayerBtn.addEventListener('click', () => { sound.playClick(); setPlayerCount(setupDraft.playerCount - 1); });
    els.incPlayerBtn.addEventListener('click', () => { sound.playClick(); setPlayerCount(setupDraft.playerCount + 1); });
    els.playerCountInput.addEventListener('change', (e) => setPlayerCount(e.target.value));
    document.querySelectorAll('.mini-chip').forEach((chip) => {
      chip.addEventListener('click', () => { sound.playClick(); setPlayerCount(chip.dataset.count); });
    });

    // Setup: Level presets & range sliders
    els.presetPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('.preset-btn');
      if (!btn) return;
      sound.playClick();
      applyPreset(btn.dataset.preset);
    });

    els.minLevelRange.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      setupDraft.minLevel = val;
      if (setupDraft.maxLevel < val) {
        setupDraft.maxLevel = val;
        els.maxLevelRange.value = String(val);
        els.maxLevelVal.textContent = String(val);
      }
      els.minLevelVal.textContent = String(val);
    });

    els.maxLevelRange.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      setupDraft.maxLevel = val;
      if (setupDraft.minLevel > val) {
        setupDraft.minLevel = val;
        els.minLevelRange.value = String(val);
        els.minLevelVal.textContent = String(val);
      }
      els.maxLevelVal.textContent = String(val);
    });

    els.randomizeLevelsBtn.addEventListener('click', () => {
      sound.playClick();
      setupDraft.roster.forEach((p) => {
        p.level = randomInt(setupDraft.minLevel, setupDraft.maxLevel);
      });
      renderSetupRoster();
      showToast(`已依 ${setupDraft.minLevel}–${setupDraft.maxLevel} 級隨機分配`);
    });

    els.uniformLevelBtn.addEventListener('click', () => {
      sound.playClick();
      const mid = Math.round((setupDraft.minLevel + setupDraft.maxLevel) / 2);
      setupDraft.roster.forEach((p) => { p.level = mid; });
      renderSetupRoster();
      showToast(`全部球友已設為 Lv.${mid}`);
    });

    // Setup: Inline roster edits (gender toggle, name, level, binding)
    els.setupRosterList.addEventListener('click', (e) => {
      const gBtn = e.target.closest('[data-toggle-gender-idx]');
      if (!gBtn) return;
      const idx = Number(gBtn.dataset.toggleGenderIdx);
      if (setupDraft.roster[idx]) {
        setupDraft.roster[idx].gender = setupDraft.roster[idx].gender === 'F' ? 'M' : 'F';
        sound.playClick();
        renderSetupRoster();
      }
    });

    els.setupRosterList.addEventListener('input', (e) => {
      if (e.target.classList.contains('roster-name-input')) {
        const idx = Number(e.target.dataset.idx);
        if (setupDraft.roster[idx]) setupDraft.roster[idx].name = e.target.value;
      }
    });

    els.setupRosterList.addEventListener('change', (e) => {
      const idx = Number(e.target.dataset.idx);
      if (e.target.classList.contains('roster-name-input')) {
        renderSetupRoster();
        return;
      }
      if (e.target.classList.contains('roster-level-select')) {
        const lv = clamp(Number(e.target.value), LEVEL_MIN, LEVEL_MAX);
        if (setupDraft.roster[idx]) {
          setupDraft.roster[idx].level = lv;
          const dot = e.target.previousElementSibling;
          if (dot) dot.className = `lv-dot ${getTierInfo(lv).rarity}`;
          updateSetupSummary();
        }
        return;
      }
      if (e.target.classList.contains('roster-bind-select')) {
        setDraftBinding(idx, e.target.value || null);
        sound.playClick();
        renderSetupRoster();
      }
    });

    // Setup: LINE Roster Import
    els.toggleImportBtn.addEventListener('click', () => {
      sound.playClick();
      els.importBox.classList.toggle('hidden');
      if (!els.importBox.classList.contains('hidden')) els.importTextarea.focus();
    });
    els.cancelImportBtn.addEventListener('click', () => els.importBox.classList.add('hidden'));
    els.applyImportBtn.addEventListener('click', () => {
      const list = parseImportedList(els.importTextarea.value);
      if (list.length < 4) {
        showToast('請至少匯入 4 位球友（每行一位）');
        return;
      }
      setupDraft.playerCount = list.length;
      setupDraft.roster = list;
      els.importBox.classList.add('hidden');
      sound.playDrop();
      renderSetupRoster();
      showToast(`已成功匯入 ${list.length} 位球友名單！`);
    });

    // Start & Resume buttons
    els.startArenaBtn.addEventListener('click', startNewSession);
    els.resumeSessionBtn.addEventListener('click', () => {
      const saved = loadSavedSession();
      if (saved) {
        state = saved;
        state.selectedPlayerId = null;
        sound.playMatchStart();
        enterArenaView();
      }
    });

    // Hamburger Sidebar Menu (漢堡選單直列側邊欄：再點擊漢堡按鈕可收合)
    const openSideMenu = () => {
      sound.playClick();
      els.sideMenuBackdrop.classList.remove('hidden');
      requestAnimationFrame(() => {
        els.sideMenuBackdrop.classList.add('is-open');
        els.sideMenuDrawer.classList.add('is-open');
      });
      els.hamburgerMenuBtn.classList.add('is-open');
      els.hamburgerMenuBtn.setAttribute('aria-expanded', 'true');
      els.sideMenuDrawer.setAttribute('aria-hidden', 'false');
    };

    const closeSideMenu = () => {
      els.sideMenuBackdrop.classList.remove('is-open');
      els.sideMenuDrawer.classList.remove('is-open');
      els.hamburgerMenuBtn.classList.remove('is-open');
      els.hamburgerMenuBtn.setAttribute('aria-expanded', 'false');
      els.sideMenuDrawer.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        if (!els.sideMenuDrawer.classList.contains('is-open')) {
          els.sideMenuBackdrop.classList.add('hidden');
        }
      }, 240);
    };

    els.hamburgerMenuBtn.addEventListener('click', () => {
      if (els.sideMenuDrawer.classList.contains('is-open')) {
        sound.playClick();
        closeSideMenu();
      } else {
        openSideMenu();
      }
    });
    els.closeSideMenuBtn.addEventListener('click', () => { sound.playClick(); closeSideMenu(); });
    els.sideMenuBackdrop.addEventListener('click', closeSideMenu);

    // Arena HUD Controls (inside Vertical Sidebar)
    els.hudShuttleBtn.addEventListener('click', () => {
      state.shuttleCount = (state.shuttleCount || 0) + 1;
      sound.playClick();
      showToast(`🏸 本場用球數 +1（目前累計 ${state.shuttleCount} 顆）`);
      renderHud();
      saveSession();
    });

    els.sceneSelect.addEventListener('change', (e) => {
      sound.playClick();
      applyScene(e.target.value, { announceToast: true });
    });

    els.togglePreQueueBtn.addEventListener('click', () => {
      sound.playClick();
      state.preQueueOpen = !state.preQueueOpen;
      renderAll();
      closeSideMenu();
    });

    els.autoFillAllBtn.addEventListener('click', () => {
      closeSideMenu();
      autoFillAllCourts();
    });
    els.undoBtn.addEventListener('click', performUndo);
    els.manageRosterBtn.addEventListener('click', () => {
      sound.playClick();
      closeSideMenu();
      openRosterModal();
    });
    els.historyBtn.addEventListener('click', () => {
      sound.playClick();
      closeSideMenu();
      openHistoryModal();
    });
    els.voiceToggleBtn.addEventListener('click', () => {
      const on = announcer.toggle();
      els.voiceToggleBtn.innerHTML = on ? '<span>📢 語音播報：開</span>' : '<span>🔇 語音播報：關</span>';
      els.voiceToggleBtn.classList.toggle('btn-voice-on', on);
      els.voiceToggleBtn.classList.toggle('btn-voice-off', !on);
      showToast(on ? '📢 已開啟排場自動播報兩次' : '🔇 已關閉自動語音播報');
    });
    els.soundToggleBtn.addEventListener('click', () => {
      const on = sound.toggle();
      els.soundToggleBtn.innerHTML = on ? '<span>🔊 遊戲音效：開</span>' : '<span>🔇 遊戲音效：關</span>';
    });
    els.fullscreenBtn.addEventListener('click', () => {
      sound.playClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
      closeSideMenu();
    });
    document.addEventListener('fullscreenchange', () => {
      els.fullscreenBtn.innerHTML = document.fullscreenElement
        ? '<span>🗗 退出全螢幕</span>'
        : '<span>⛶ 進入全螢幕</span>';
    });
    els.backToSetupBtn.addEventListener('click', () => {
      sound.playClick();
      closeSideMenu();
      openSetupView();
    });

    // Global Keyboard Shortcuts (Ctrl+Z Undo, Esc close sidebar)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.sideMenuDrawer.classList.contains('is-open')) {
        closeSideMenu();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (state.started && undoStack.length) {
          e.preventDefault();
          performUndo();
        }
      }
    });

    // Pre-Queue Bar Controls
    els.addPreQueueBtn.addEventListener('click', () => {
      if (state.preQueues.length >= 5) return;
      sound.playClick();
      state.preQueues.push(createEmptyPreQueue());
      state.activePreQueueIdx = state.preQueues.length - 1;
      renderAll();
    });

    els.autoFillPreQueueBtn.addEventListener('click', () => {
      autoFillPreQueue(state.activePreQueueIdx);
    });

    els.deployPreQueueBtn.addEventListener('click', () => {
      deployPreQueueToCourt(state.activePreQueueIdx);
    });

    els.clearPreQueueBtn.addEventListener('click', () => {
      const q = state.preQueues[state.activePreQueueIdx];
      if (!q) return;
      sound.playReturn();
      if (q.slots.every((s) => !s) && state.preQueues.length > 1) {
        state.preQueues.splice(state.activePreQueueIdx, 1);
        state.activePreQueueIdx = clamp(state.activePreQueueIdx, 0, state.preQueues.length - 1);
      } else {
        q.slots = [null, null, null, null];
      }
      renderAll();
    });

    // Management Modal Settings Toggles
    els.autoStartAutoBtn.addEventListener('click', () => {
      state.autoStartWhenFull = true;
      sound.playClick();
      renderManagerSettings();
      updateSelectedHint();
      saveSession();
      showToast('⚔️ 已切換為：滿 4 人自動開打');
    });
    els.autoStartManualBtn.addEventListener('click', () => {
      state.autoStartWhenFull = false;
      sound.playClick();
      renderManagerSettings();
      updateSelectedHint();
      saveSession();
      showToast('🖐️ 已切換為：手動點擊「開打！」');
    });

    els.autoPromoteOnBtn.addEventListener('click', () => {
      state.autoPromotePreQueue = true;
      sound.playClick();
      renderManagerSettings();
      renderPreQueue();
      saveSession();
      showToast('🚀 已開啟：完賽後自動遞補預排上場');
    });
    els.autoPromoteOffBtn.addEventListener('click', () => {
      state.autoPromotePreQueue = false;
      sound.playClick();
      renderManagerSettings();
      renderPreQueue();
      saveSession();
      showToast('⏸️ 已切換為：手動點選預排「立即上場」');
    });

    els.optComboTimeOnBtn.addEventListener('click', () => {
      state.optimizeComboTime = true;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('⏱️ 已開啟：智慧最佳化每組上場時間與組合多樣性');
    });
    els.optComboTimeOffBtn.addEventListener('click', () => {
      state.optimizeComboTime = false;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('⏱️ 已關閉：每組上場時間最佳化');
    });

    els.avoidB2BOnBtn.addEventListener('click', () => {
      state.avoidBackToBack = true;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('🛡️ 已開啟：避免連打保護（剛下場者優先休息）');
    });
    els.avoidB2BOffBtn.addEventListener('click', () => {
      state.avoidBackToBack = false;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('🛡️ 已關閉：避免連打保護');
    });

    els.mixedPrefOnBtn.addEventListener('click', () => {
      state.preferMixedDoubles = true;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('💑 已開啟：智慧排場優先組成 1男1女 混雙');
    });
    els.mixedPrefOffBtn.addEventListener('click', () => {
      state.preferMixedDoubles = false;
      sound.playClick();
      renderManagerSettings();
      saveSession();
      showToast('💑 已關閉：混雙偏好配對');
    });

    // Finance & Shuttle controls
    els.feePerPlayerInput.addEventListener('change', (e) => {
      state.feePerPlayer = clamp(Number(e.target.value) || 0, 0, 5000);
      renderFinanceBar();
      saveSession();
    });
    els.decShuttleBtn.addEventListener('click', () => {
      state.shuttleCount = Math.max(0, (state.shuttleCount || 0) - 1);
      sound.playClick();
      renderFinanceBar();
      renderHud();
      saveSession();
    });
    els.incShuttleBtn.addEventListener('click', () => {
      state.shuttleCount = (state.shuttleCount || 0) + 1;
      sound.playClick();
      renderFinanceBar();
      renderHud();
      saveSession();
    });
    els.copyLineReportMgrBtn.addEventListener('click', copyLineReport);
    els.copyLineReportHistBtn.addEventListener('click', copyLineReport);

    // Finish Match Quick Score Modal controls
    els.finishMatchModal.querySelectorAll('[data-quick-score]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [a, b] = btn.dataset.quickScore.split(',');
        els.finishScoreA.value = a;
        els.finishScoreB.value = b;
        sound.playClick();
      });
    });

    els.finishSkipScoreBtn.addEventListener('click', () => {
      const court = state.courts.find((c) => c.id === pendingFinishCourtId);
      els.finishMatchModal.classList.add('hidden');
      pendingFinishCourtId = null;
      if (court) finishCourtMatch(court, null);
    });

    els.finishConfirmScoreBtn.addEventListener('click', () => {
      const court = state.courts.find((c) => c.id === pendingFinishCourtId);
      const scoreA = Number(els.finishScoreA.value);
      const scoreB = Number(els.finishScoreB.value);
      els.finishMatchModal.classList.add('hidden');
      pendingFinishCourtId = null;
      if (court) finishCourtMatch(court, { scoreA, scoreB });
    });

    els.comboStatsTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.combo-tab');
      if (!btn) return;
      sound.playClick();
      activeComboTab = btn.dataset.comboTab;
      renderComboTimeList();
    });

    // Hand Sorting & Scrolling
    els.sortPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.sort-pill');
      if (!btn) return;
      sound.playClick();
      state.sortMode = btn.dataset.sort;
      renderAll();
    });

    els.handScrollLeft.addEventListener('click', () => {
      els.handViewport.scrollBy({ left: -260, behavior: 'smooth' });
    });
    els.handScrollRight.addEventListener('click', () => {
      els.handViewport.scrollBy({ left: 260, behavior: 'smooth' });
    });
    els.handViewport.addEventListener('scroll', updateHandScrollButtons);
    els.handViewport.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        els.handViewport.scrollLeft += e.deltaY;
      }
    }, { passive: true });

    // Deselect card when clicking empty arena space
    document.getElementById('arenaStage').addEventListener('click', (e) => {
      if (!e.target.closest('.court-slot') && !e.target.closest('.prequeue-slot') && !e.target.closest('button') && state.selectedPlayerId) {
        state.selectedPlayerId = null;
        renderAll();
      }
    });

    // Global Pointer Drag Handlers + iOS touchmove lock during active card drag
    window.addEventListener('pointermove', onGlobalPointerMove);
    window.addEventListener('pointerup', onGlobalPointerUp);
    window.addEventListener('touchmove', (e) => {
      if (drag.active) e.preventDefault();
    }, { passive: false });
    window.addEventListener('pointercancel', () => {
      if (drag.active || drag.pending) {
        resetDragState();
        renderAll();
      }
    });

    // Modals close & Add Player Form
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.add('hidden');
      });
    });
    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.add('hidden');
      });
    });

    els.addPlayerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = els.newPlayerName.value.trim();
      const gender = els.newPlayerGender.value === 'F' ? 'F' : 'M';
      const level = clamp(Number(els.newPlayerLevel.value) || 7, LEVEL_MIN, LEVEL_MAX);
      if (!name) return;

      state.players.push({
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: name.slice(0, 10),
        gender,
        level,
        gamesPlayed: 0,
        totalPlaySec: 0,
        wins: 0,
        losses: 0,
        paid: false,
        lastFinishedAt: null,
        avatarIndex: state.players.length,
        resting: false,
        lastMatchSeq: 0,
        boundToId: null,
      });

      els.newPlayerName.value = '';
      sound.playDrop();
      showToast(`已將【${name}】(${gender === 'F' ? '♀' : '♂'} Lv.${level}) 加入等候手牌！`);
      renderFinanceBar();
      renderRosterModalList();
      renderAll();
    });
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  function init() {
    syncDraftRosterLength();
    renderSetupCourtModes();
    renderSetupRoster();
    bindEvents();
    checkOrientation();
    applyScene(loadSavedScene());

    const saved = loadSavedSession();
    if (saved) {
      els.resumeSessionBtn.classList.remove('hidden');
    }
  }

  init();
})();
