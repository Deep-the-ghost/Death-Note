(() => {
  const STORAGE_KEY = "lc450_tracker_state_v1";
  const THEME_KEY = "lc450_tracker_theme_v1";
  const { topics, problems } = window.LEETCODE_DATA;
  const IS_DESKTOP = Boolean(window.lcDesktop && window.lcDesktop.isDesktop);
  const WEB_CLOUD = !IS_DESKTOP && window.lcWebCloud ? window.lcWebCloud : null;
  const IS_LOCAL_API_HOST = ["localhost", "127.0.0.1", "0.0.0.0", "[::1]", "::1"].includes(
    window.location.hostname
  );
  const FORCE_STATIC_WEB = new URLSearchParams(window.location.search).has("web");
  const IS_HTTP = !IS_DESKTOP && window.location.protocol.startsWith("http") && IS_LOCAL_API_HOST && !FORCE_STATIC_WEB;

  const problemMap = new Map(problems.map((p) => [p.id, p]));

  function buildInitialState() {
    return {
      solved: {},
      review: {},
      notes: {},
      collapsedTopics: {},
      username: "",
      theme: "deathnote",
      questionTrack: "450",
      dailyLcQuota: 2,
      srsEnabled: true,
      srsData: {},
      problemConfidence: {},
      restDates: [],
      timerSoundEnabled: true,
      healthConfig: {
        mealsTarget: 2,
        waterTargetL: 3.0,
        sleepTargetH: 7.5,
        exerciseEnabled: true,
        exerciseLabel: "Workout / Walk",
      },
      healthLogs: {},
      longTermGoals: [],
      goals2027: { statuses: {}, links: {}, notes: {}, custom: [] },
      studySessions: [],
      dailyTasks: [],
      projects: [],
      projectTasks: [],
      scratchPages: [
        {
          id: "page-welcome",
          title: "Quick Notes",
          content: "",
          updatedAt: new Date().toISOString(),
        },
      ],
    };
  }

  function normalizeState(parsed, fallbackUsername = "") {
    const uname =
      parsed && typeof parsed.username === "string" ? parsed.username.trim() : fallbackUsername;
    const rawCfg = parsed && typeof parsed.healthConfig === "object" && parsed.healthConfig ? parsed.healthConfig : {};
    const qRaw = Number(parsed?.dailyLcQuota);
    return {
      solved: parsed && typeof parsed.solved === "object" && parsed.solved ? parsed.solved : {},
      review: parsed && typeof parsed.review === "object" && parsed.review ? parsed.review : {},
      notes: parsed && typeof parsed.notes === "object" && parsed.notes ? parsed.notes : {},
      collapsedTopics:
        parsed && typeof parsed.collapsedTopics === "object" && parsed.collapsedTopics
          ? parsed.collapsedTopics
          : {},
      username: uname,
      theme:
        parsed && typeof parsed.theme === "string" && parsed.theme.trim()
          ? parsed.theme.trim()
          : "deathnote",
      questionTrack: parsed?.questionTrack === "250" ? "250" : "450",
      dailyLcQuota: Number.isFinite(qRaw) && qRaw >= 1 && qRaw <= 5 ? Math.round(qRaw) : 2,
      srsEnabled: parsed?.srsEnabled !== undefined ? Boolean(parsed.srsEnabled) : true,
      srsData: parsed && typeof parsed.srsData === "object" && parsed.srsData ? parsed.srsData : {},
      problemConfidence:
        parsed && typeof parsed.problemConfidence === "object" && parsed.problemConfidence
          ? parsed.problemConfidence
          : {},
      restDates: Array.isArray(parsed?.restDates) ? parsed.restDates : [],
      timerSoundEnabled: parsed?.timerSoundEnabled !== undefined ? Boolean(parsed.timerSoundEnabled) : true,
      healthConfig: {
        mealsTarget: Number(rawCfg.mealsTarget) > 0 ? Number(rawCfg.mealsTarget) : 2,
        waterTargetL: Number(rawCfg.waterTargetL) > 0 ? Number(rawCfg.waterTargetL) : 3.0,
        sleepTargetH: Number(rawCfg.sleepTargetH) > 0 ? Number(rawCfg.sleepTargetH) : 7.5,
        exerciseEnabled: rawCfg.exerciseEnabled !== undefined ? Boolean(rawCfg.exerciseEnabled) : true,
        exerciseLabel: typeof rawCfg.exerciseLabel === "string" ? rawCfg.exerciseLabel : "Workout / Walk",
      },
      healthLogs: parsed && typeof parsed.healthLogs === "object" && parsed.healthLogs ? parsed.healthLogs : {},
      longTermGoals: Array.isArray(parsed?.longTermGoals) ? parsed.longTermGoals : [],
      goals2027: (() => {
        const raw = parsed && typeof parsed.goals2027 === "object" && parsed.goals2027 ? parsed.goals2027 : {};
        const statuses = {};
        if (raw.statuses && typeof raw.statuses === "object") {
          for (const [k, v] of Object.entries(raw.statuses)) {
            if (v === "Not Started" || v === "In Progress" || v === "Done") {
              statuses[String(k)] = v;
            }
          }
        }
        const links = {};
        if (raw.links && typeof raw.links === "object") {
          for (const [k, v] of Object.entries(raw.links)) {
            if (typeof v === "string" && v.trim()) links[String(k)] = v.trim();
          }
        }
        const notes = {};
        if (raw.notes && typeof raw.notes === "object") {
          for (const [k, v] of Object.entries(raw.notes)) {
            if (typeof v === "string" && v.trim()) notes[String(k)] = v.trim();
          }
        }
        const custom = Array.isArray(raw.custom)
          ? raw.custom.filter((item) => item && typeof item === "object" && item.id && item.title)
          : [];
        return { statuses, links, notes, custom };
      })(),
      studySessions: Array.isArray(parsed?.studySessions) ? parsed.studySessions : [],
      dailyTasks: Array.isArray(parsed?.dailyTasks) ? parsed.dailyTasks : [],
      projects: Array.isArray(parsed?.projects) ? parsed.projects : [],
      projectTasks: Array.isArray(parsed?.projectTasks) ? parsed.projectTasks : [],
      scratchPages:
        Array.isArray(parsed?.scratchPages) && parsed.scratchPages.length
          ? parsed.scratchPages
          : [
              {
                id: "page-welcome",
                title: "Quick Notes",
                content: "",
                updatedAt: new Date().toISOString(),
              },
            ],
    };
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildInitialState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return buildInitialState();
    }
  }

  let state = loadLocalState();
  let backendConnected = false;
  let cloudAuth = { signedIn: false, user: null, skippedOffline: false };
  let activeSection = "home";
  let activeTopicId = "all";
  let statusFilter = "all";
  let diffFilter = "all";
  let sortMode = "default";
  let searchQuery = "";
  let activeDrawerId = null;
  let noteSaveTimer = null;
  let justEliminatedId = null;
  let introDismissTimer = null;

  function saveLocalMirror(opts = {}) {
    const markDirty = opts.markDirty !== false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
    if (!IS_DESKTOP && markDirty && WEB_CLOUD && cloudAuth.signedIn) {
      WEB_CLOUD.scheduleSync();
    }
  }

  function setSyncIndicator(online) {
    backendConnected = online;
  }

  async function apiRequest(url, options = {}) {
    if (!IS_HTTP) return null;
    const resp = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      ...options,
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return resp.json();
  }

  if (WEB_CLOUD) {
    WEB_CLOUD.setStateBridge({
      getProblemMeta: () => problemMap,
      getState: () => state,
      replaceState: (snap) => {
        state = normalizeState(snap, state.username);
        if (state.theme) applyTheme(state.theme, false, false);
        saveLocalMirror({ markDirty: false });
        renderAll();
        if (activeDrawerId) syncDrawerButtons();
        return state;
      },
      setUsername: (name) => {
        state.username = String(name || "").trim();
        saveLocalMirror({ markDirty: false });
        renderAll();
      },
    });
  }

  async function hydrateFromBackend() {
    if (IS_DESKTOP) {
      try {
        const [dbState, auth] = await Promise.all([
          window.lcDesktop.getState(),
          window.lcDesktop.cloudGetAuth ? window.lcDesktop.cloudGetAuth() : Promise.resolve({ signedIn: false, user: null }),
        ]);
        state = normalizeState(dbState, state.username);
        if (state.theme) applyTheme(state.theme, false, false);
        cloudAuth = { signedIn: Boolean(auth?.signedIn), user: auth?.user || null, skippedOffline: false };
        saveLocalMirror({ markDirty: false });
        setSyncIndicator(true);
        renderAll();
        if (activeDrawerId) syncDrawerButtons();
        if (cloudAuth.signedIn && window.lcDesktop.cloudSyncNow) {
          window.lcDesktop
            .cloudSyncNow()
            .then((syncRes) => {
              if (syncRes?.pulledFromCloud && syncRes.state) {
                state = normalizeState(syncRes.state, state.username);
                if (state.theme) applyTheme(state.theme, false, false);
                saveLocalMirror({ markDirty: false });
                renderAll();
                if (activeDrawerId) syncDrawerButtons();
                showToast("Synced latest progress from cloud");
              }
            })
            .catch(() => {});
        }
      } catch {
        setSyncIndicator(false);
      }
      return;
    }

    let localHttpOk = false;
    if (IS_HTTP) {
      try {
        const serverState = await apiRequest("/api/state");
        state = normalizeState(serverState, state.username);
        if (state.theme) applyTheme(state.theme, false, false);
        saveLocalMirror({ markDirty: false });
        localHttpOk = true;
      } catch {
        localHttpOk = false;
      }
    }

    if (WEB_CLOUD) {
      try {
        const auth = await WEB_CLOUD.getAuthStatus();
        if (auth?.signedIn) {
          cloudAuth = { signedIn: true, user: auth.user || null, skippedOffline: false };
          const syncRes = await WEB_CLOUD.syncNow().catch(() => null);
          if (syncRes?.pulledFromCloud && syncRes.state) {
            state = normalizeState(syncRes.state, state.username);
            if (state.theme) applyTheme(state.theme, false, false);
            saveLocalMirror({ markDirty: false });
          }
        }
      } catch {
        // Keep local browser vault
      }
    }

    const online = cloudAuth.signedIn || localHttpOk;
    setSyncIndicator(online);
    renderAll();
    if (activeDrawerId) syncDrawerButtons();
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function daysAgoStr(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  let authMode = "signin"; // "signin" | "signup"

  // DOM refs
  const els = {
    authOverlay: document.getElementById("authOverlay"),
    authTabSignIn: document.getElementById("authTabSignIn"),
    authTabSignUp: document.getElementById("authTabSignUp"),
    authGateForm: document.getElementById("authGateForm"),
    authEmailInput: document.getElementById("authEmailInput"),
    authPassInput: document.getElementById("authPassInput"),
    authConfirmWrap: document.getElementById("authConfirmWrap"),
    authConfirmInput: document.getElementById("authConfirmInput"),
    togglePassVisBtn: document.getElementById("togglePassVisBtn"),
    authFeedbackMsg: document.getElementById("authFeedbackMsg"),
    authSubmitBtn: document.getElementById("authSubmitBtn"),
    continueOfflineBtn: document.getElementById("continueOfflineBtn"),
    sidebarCloudEmail: document.getElementById("sidebarCloudEmail"),
    openDataModalBtn: document.getElementById("openDataModalBtn"),
    sidebarSignOutBtn: document.getElementById("sidebarSignOutBtn"),
    sidebarSignInBtn: document.getElementById("sidebarSignInBtn"),
    ambientBgCanvas: document.getElementById("ambientBgCanvas"),
    introOverlay: document.getElementById("introOverlay"),
    introOwnerStatic: document.getElementById("introOwnerStatic"),
    introOwnerName: document.getElementById("introOwnerName"),
    introOwnerForm: document.getElementById("introOwnerForm"),
    introOwnerInput: document.getElementById("introOwnerInput"),
    ownerSubBtn: document.getElementById("ownerSubBtn"),
    ownerNameDisplay: document.getElementById("ownerNameDisplay"),
    sectionNav: document.getElementById("sectionNav"),
    secBadgeToday: document.getElementById("secBadgeToday"),
    secBadgeDash: document.getElementById("secBadgeDash"),
    secBadgeLeetcode: document.getElementById("secBadgeLeetcode"),
    secBadgeDaily: document.getElementById("secBadgeDaily"),
    secBadgeLongterm: document.getElementById("secBadgeLongterm"),
    secBadgeLeaderboard: document.getElementById("secBadgeLeaderboard"),
    secBadgeChats: document.getElementById("secBadgeChats"),
    sidebarLeetcodeContext: document.getElementById("sidebarLeetcodeContext"),
    sidebarSectionContext: document.getElementById("sidebarSectionContext"),
    leetcodeWorkspace: document.getElementById("leetcodeWorkspace"),
    sectionWorkspace: document.getElementById("sectionWorkspace"),
    rankBadge: document.getElementById("rankBadge"),
    sidebar: document.getElementById("sidebar"),
    sidebarOverlay: document.getElementById("sidebarOverlay"),
    openSidebarBtn: document.getElementById("openSidebarBtn"),
    closeSidebarBtn: document.getElementById("closeSidebarBtn"),
    overallRingBar: document.getElementById("overallRingBar"),
    overallPct: document.getElementById("overallPct"),
    solvedCount: document.getElementById("solvedCount"),
    trackTotalDenom: document.getElementById("trackTotalDenom"),
    remainingCount: document.getElementById("remainingCount"),
    reviewCount: document.getElementById("reviewCount"),
    easyStats: document.getElementById("easyStats"),
    mediumStats: document.getElementById("mediumStats"),
    hardStats: document.getElementById("hardStats"),
    easyBar: document.getElementById("easyBar"),
    mediumBar: document.getElementById("mediumBar"),
    hardBar: document.getElementById("hardBar"),
    topicsDoneBadge: document.getElementById("topicsDoneBadge"),
    topicNav: document.getElementById("topicNav"),
    searchInput: document.getElementById("searchInput"),
    randomBtn: document.getElementById("randomBtn"),
    updateReadyBtn: document.getElementById("updateReadyBtn"),
    themePickerWrap: document.getElementById("themePickerWrap"),
    themeBtn: document.getElementById("themeBtn"),
    themeNameLabel: document.getElementById("themeNameLabel"),
    themePopover: document.getElementById("themePopover"),
    exportBtn: document.getElementById("exportBtn"),
    importInput: document.getElementById("importInput"),
    resetBtn: document.getElementById("resetBtn"),
    todaySolved: document.getElementById("todaySolved"),
    todayStudyStrip: document.getElementById("todayStudyStrip"),
    weekSolved: document.getElementById("weekSolved"),
    suggestionPill: document.getElementById("suggestionPill"),
    suggestedTopicBtn: document.getElementById("suggestedTopicBtn"),
    sortSelect: document.getElementById("sortSelect"),
    viewTitle: document.getElementById("viewTitle"),
    viewCount: document.getElementById("viewCount"),
    problemContainer: document.getElementById("problemContainer"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    notesDrawer: document.getElementById("notesDrawer"),
    closeDrawerBtn: document.getElementById("closeDrawerBtn"),
    drawerMeta: document.getElementById("drawerMeta"),
    drawerTitle: document.getElementById("drawerTitle"),
    drawerLink: document.getElementById("drawerLink"),
    drawerSolvedBtn: document.getElementById("drawerSolvedBtn"),
    drawerReviewBtn: document.getElementById("drawerReviewBtn"),
    drawerConfidenceRow: document.getElementById("drawerConfidenceRow"),
    dueFilterBtn: document.getElementById("dueFilterBtn"),
    drawerComplexityGrid: document.getElementById("drawerComplexityGrid"),
    drawerPatternField: document.getElementById("drawerPatternField"),
    drawerBodyLabel: document.getElementById("drawerBodyLabel"),
    noteTime: document.getElementById("noteTime"),
    noteSpace: document.getElementById("noteSpace"),
    notePattern: document.getElementById("notePattern"),
    noteBody: document.getElementById("noteBody"),
    noteSavedStatus: document.getElementById("noteSavedStatus"),
    dbModalBackdrop: document.getElementById("dbModalBackdrop"),
    closeDbModalBtn: document.getElementById("closeDbModalBtn"),
    dbEngineVal: document.getElementById("dbEngineVal"),
    dbPathVal: document.getElementById("dbPathVal"),
    dbBackupsDirVal: document.getElementById("dbBackupsDirVal"),
    dbBackupCountVal: document.getElementById("dbBackupCountVal"),
    dbLastBackupVal: document.getElementById("dbLastBackupVal"),
    dbUpdateStatusVal: document.getElementById("dbUpdateStatusVal"),
    dbCloudEmailVal: document.getElementById("dbCloudEmailVal"),
    cloudSignOutBtn: document.getElementById("cloudSignOutBtn"),
    backupNowBtn: document.getElementById("backupNowBtn"),
    checkUpdatesBtn: document.getElementById("checkUpdatesBtn"),
    openBackupsFolderBtn: document.getElementById("openBackupsFolderBtn"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  // Curated Theme Vault (Dark & Light themes)
  const THEMES = [
    { id: "parchment", label: "Death Note Paper", mode: "light", colors: ["#f4efe4", "#b91c1c", "#1c1917"] },
    { id: "daylight", label: "L's Daylight", mode: "light", colors: ["#f3f6fa", "#0284c7", "#0f172a"] },
    { id: "ivory", label: "Clean Minimal", mode: "light", colors: ["#ffffff", "#18181b", "#4b5563"] },
    { id: "babypink", label: "Baby Pink", mode: "light", colors: ["#fff0f5", "#ec4899", "#fbcfe8"] },
    { id: "blossom-babypink", label: "Baby Pink · Blossoms", mode: "light", colors: ["#fff0f5", "#f472b6", "#fbcfe8"] },
    { id: "sakura", label: "Cherry Blossom", mode: "light", colors: ["#fcf4f3", "#e11d48", "#fda4af"] },
    { id: "blossom-sakura", label: "Cherry Blossom · Blossoms", mode: "light", colors: ["#fcf4f3", "#fb7185", "#fecdd3"] },
    { id: "matrix-light", label: "Matrix Rain (White)", mode: "light", colors: ["#f3fbf5", "#16a34a", "#072012"] },
    { id: "lavender", label: "Lavender + Baby Pink", mode: "dark", colors: ["#17112e", "#a855f7", "#f472b6"] },
    { id: "blossom-lavender", label: "Lavender + Pink · Blossoms", mode: "dark", colors: ["#17112e", "#ec4899", "#e9d5ff"] },
    { id: "matrix-dark", label: "Matrix Rain (Blood Red)", mode: "dark", colors: ["#080102", "#dc2626", "#ff4d5e"] },
    { id: "deathnote", label: "Ascent", mode: "dark", colors: ["#0c0c14", "#8560ff", "#b8a4ff"] },
    { id: "shinigami", label: "Shinigami Crimson", mode: "dark", colors: ["#12080d", "#e11d48", "#fda4af"] },
    { id: "forest", label: "Emerald Terminal", mode: "dark", colors: ["#0d1713", "#10b981", "#5eead4"] },
    { id: "amber", label: "Warm Carbon", mode: "dark", colors: ["#181411", "#f59e0b", "#fcd34d"] },
    { id: "midnight", label: "L's Midnight", mode: "dark", colors: ["#0b1220", "#0ea5e9", "#7dd3fc"] },
    { id: "kiragold", label: "Kira Gold", mode: "dark", colors: ["#110f0b", "#ca9a2e", "#f0d27a"] },
    { id: "abyss", label: "Abyssal Violet", mode: "dark", colors: ["#110d1b", "#9333ea", "#d8b4fe"] },
  ];

  const MATRIX_CHARS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF$+-/*<>";
  const MATRIX_BLOOD_KATAKANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
  const MATRIX_BLOOD_KANJI = "死血神闇夜影魂赤滅刃裁罪罰鬼零無呪獄黒紅殺";
  const MATRIX_BLOOD_CHARS = MATRIX_BLOOD_KATAKANA + MATRIX_BLOOD_KATAKANA + MATRIX_BLOOD_KANJI;
  const BLOSSOM_PALETTES = {
    "blossom-lavender": [
      ["#f9a8d4", "#fdf2f8"],
      ["#f472b6", "#fbcfe8"],
      ["#e9d5ff", "#faf5ff"],
      ["#f5d0fe", "#fff1f7"],
    ],
    "blossom-babypink": [
      ["#ec4899", "#fbcfe8"],
      ["#f472b6", "#fce7f3"],
      ["#db2777", "#f9a8d4"],
      ["#f472b6", "#ffe4f2"],
    ],
    "blossom-sakura": [
      ["#e11d48", "#fecdd3"],
      ["#fb7185", "#ffe4e6"],
      ["#f43f5e", "#fda4af"],
      ["#fb7185", "#fff1f2"],
    ],
  };

  const ambientBgCtrl = (() => {
    let rafId = null;
    let activeEffect = null; // null | "matrix-dark" | "matrix-light" | "blossom-*"
    let drops = [];
    let dropTicks = [];
    let petals = [];
    let lastTs = 0;
    let windClock = 0;

    function getMatrixMetrics() {
      const isBlood = activeEffect === "matrix-dark";
      return {
        isBlood,
        fontSize: isBlood ? 16 : 15,
        colStep: isBlood ? 18 : 15,
      };
    }

    function resizeCanvas() {
      const cv = els.ambientBgCanvas;
      if (!cv) return false;
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      return true;
    }

    function setupMatrix() {
      if (!resizeCanvas()) return;
      const cv = els.ambientBgCanvas;
      const { fontSize, colStep } = getMatrixMetrics();
      const cols = Math.max(12, Math.floor(cv.width / colStep));
      const rows = Math.ceil(cv.height / fontSize);
      drops = Array.from({ length: cols }, () => Math.floor(Math.random() * rows));
      dropTicks = Array.from({ length: cols }, () => (Math.random() < 0.35 ? 2 : 1));
    }

    function drawMatrixStep() {
      const cv = els.ambientBgCanvas;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const isLight = activeEffect === "matrix-light";
      const { isBlood, fontSize, colStep } = getMatrixMetrics();
      const chars = isBlood ? MATRIX_BLOOD_CHARS : MATRIX_CHARS;

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = isLight ? "rgba(0, 0, 0, 0.10)" : "rgba(0, 0, 0, 0.068)";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.restore();

      ctx.save();
      ctx.font = isBlood
        ? `700 ${fontSize}px "Yu Gothic UI", "Meiryo", "MS Gothic", "Hiragino Kaku Gothic ProN", "Noto Sans JP", monospace`
        : `600 ${fontSize}px ui-monospace, "JetBrains Mono", monospace`;
      const rows = cv.height / fontSize;
      for (let i = 0; i < drops.length; i++) {
        const speedMod = dropTicks[i] || 1;
        if (isBlood && speedMod === 2 && Math.random() < 0.38) continue;

        const ch = chars[Math.floor(Math.random() * chars.length)];
        const x = i * colStep;
        const y = drops[i] * fontSize;
        if (isLight) {
          ctx.shadowBlur = 0;
          ctx.fillStyle = Math.random() > 0.85 ? "#15803d" : "rgba(22, 163, 74, 0.72)";
        } else {
          const glow = Math.random();
          if (glow > 0.92) {
            ctx.shadowColor = "rgba(255, 24, 52, 0.78)";
            ctx.shadowBlur = 8;
            ctx.fillStyle = "#fda4af";
          } else if (glow > 0.72) {
            ctx.shadowColor = "rgba(220, 38, 38, 0.55)";
            ctx.shadowBlur = 4;
            ctx.fillStyle = "#ef4444";
          } else if (glow > 0.28) {
            ctx.shadowBlur = 0;
            ctx.fillStyle = "#b91c1c";
          } else {
            ctx.shadowBlur = 0;
            ctx.fillStyle = "#69121a";
          }
        }
        ctx.fillText(ch, x, y);
        if (drops[i] > rows && Math.random() > 0.965) {
          drops[i] = 0;
        } else {
          drops[i]++;
        }
      }
      ctx.restore();
    }

    function spawnPetal(cv, palette, randomSpread = false) {
      const depth = 0.35 + Math.random() * 0.65; // 0.35 far, 1.0 near
      const isLightBlossom = activeEffect !== "blossom-lavender";
      const colors = palette[Math.floor(Math.random() * palette.length)];
      const fromLeft = !randomSpread && Math.random() < 0.32;
      return {
        x: randomSpread ? Math.random() * cv.width : fromLeft ? -24 : Math.random() * cv.width,
        y: randomSpread ? Math.random() * cv.height : fromLeft ? Math.random() * cv.height * 0.75 : -24,
        vx: 10 + Math.random() * 18,
        vy: 14 + Math.random() * 16,
        size: (isLightBlossom ? 7.5 : 6.5) + depth * 6.8,
        depth,
        alpha: (isLightBlossom ? 0.34 : 0.24) + depth * (isLightBlossom ? 0.38 : 0.44),
        rot: Math.random() * Math.PI * 2,
        rotVel: (Math.random() - 0.5) * 0.9,
        tilt: Math.random() * Math.PI * 2,
        tiltVel: 0.8 + Math.random() * 1.4,
        swayPhase: Math.random() * Math.PI * 2,
        cBase: colors[0],
        cTip: colors[1],
      };
    }

    function setupPetals() {
      if (!resizeCanvas()) return;
      const cv = els.ambientBgCanvas;
      const palette = BLOSSOM_PALETTES[activeEffect] || BLOSSOM_PALETTES["blossom-sakura"];
      const count = Math.max(18, Math.min(30, Math.round(cv.width / 52)));
      petals = Array.from({ length: count }, () => spawnPetal(cv, palette, true));
    }

    function drawPetalShape(ctx, p) {
      const w = p.size;
      const h = p.size * 1.38;
      const squash = 0.42 + 0.58 * Math.abs(Math.cos(p.tilt));

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, squash);
      ctx.globalAlpha = p.alpha;

      const grad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
      grad.addColorStop(0, p.cTip);
      grad.addColorStop(1, p.cBase);
      ctx.fillStyle = grad;

      // Natural sakura petal silhouette with delicate top notch
      ctx.beginPath();
      ctx.moveTo(0, h * 0.46);
      ctx.bezierCurveTo(-w * 0.72, h * 0.22, -w * 0.68, -h * 0.34, -w * 0.16, -h * 0.46);
      ctx.lineTo(0, -h * 0.32);
      ctx.lineTo(w * 0.16, -h * 0.46);
      ctx.bezierCurveTo(w * 0.68, -h * 0.34, w * 0.72, h * 0.22, 0, h * 0.46);
      ctx.closePath();
      ctx.fill();
      if (activeEffect !== "blossom-lavender") {
        ctx.strokeStyle = activeEffect === "blossom-sakura" ? "rgba(190, 18, 60, 0.20)" : "rgba(219, 39, 119, 0.20)";
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }
      ctx.restore();
    }

    function stepAndDrawPetals(dt) {
      const cv = els.ambientBgCanvas;
      if (!cv) return;
      const ctx = cv.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, cv.width, cv.height);
      windClock += dt;

      // Ambient wind field: slow gusts + spatial eddies + soft air updrafts
      const baseGust = 22 + Math.sin(windClock * 0.24) * 19 + Math.sin(windClock * 0.61 + 1.2) * 9;
      const palette = BLOSSOM_PALETTES[activeEffect] || BLOSSOM_PALETTES["blossom-sakura"];

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const swirl =
          Math.sin(p.y * 0.0045 + windClock * 0.7 + p.swayPhase) * 15 +
          Math.cos(p.x * 0.0032 - windClock * 0.42) * 10;
        const targetVx = (baseGust + swirl) * (0.55 + p.depth * 0.55);
        const updraft = Math.max(-10, (baseGust - 26) * 0.26) + Math.sin(windClock * 1.1 + p.swayPhase) * 7;
        const targetVy = (15 + p.depth * 14) - updraft * (1.25 - p.depth * 0.4);

        const blend = Math.min(1, dt * 2.4);
        p.vx += (targetVx - p.vx) * blend;
        p.vy += (targetVy - p.vy) * blend;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += (p.rotVel + (p.vx - 18) * 0.012) * dt;
        p.tilt += p.tiltVel * dt;

        if (p.y > cv.height + 28 || p.x > cv.width + 36 || p.x < -36) {
          petals[i] = spawnPetal(cv, palette, false);
        }
        drawPetalShape(ctx, petals[i]);
      }
    }

    function loop(ts) {
      if (!activeEffect) return;
      rafId = window.requestAnimationFrame(loop);
      if (document.hidden) {
        lastTs = ts;
        return;
      }
      if (!lastTs) lastTs = ts;
      const elapsedMs = ts - lastTs;

      if (activeEffect === "matrix-dark" || activeEffect === "matrix-light") {
        const minStepMs = activeEffect === "matrix-dark" ? 96 : 46;
        if (elapsedMs < minStepMs) return;
        lastTs = ts;
        drawMatrixStep();
      } else if (activeEffect.startsWith("blossom-")) {
        const dt = Math.min(0.05, Math.max(0.001, elapsedMs / 1000));
        lastTs = ts;
        stepAndDrawPetals(dt);
      }
    }

    function stop() {
      activeEffect = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      const cv = els.ambientBgCanvas;
      if (cv) {
        const ctx = cv.getContext("2d");
        if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
      }
    }

    function syncTheme(themeId) {
      const isMatrix = themeId === "matrix-dark" || themeId === "matrix-light";
      const isBlossom = typeof themeId === "string" && themeId.startsWith("blossom-");
      if (!isMatrix && !isBlossom) {
        stop();
        return;
      }
      const changed = activeEffect !== themeId;
      activeEffect = themeId;
      if (!els.ambientBgCanvas) return;

      if (isMatrix && (!drops.length || changed)) {
        setupMatrix();
        for (let k = 0; k < 14; k++) drawMatrixStep();
      }
      if (isBlossom && (!petals.length || changed)) setupPetals();

      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduced) {
        if (!isMatrix) stepAndDrawPetals(0.016);
        return;
      }
      if (!rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(loop);
      }
    }

    window.addEventListener("resize", () => {
      if (!activeEffect) return;
      if (activeEffect.startsWith("matrix-")) setupMatrix();
      else if (activeEffect.startsWith("blossom-")) setupPetals();
    });

    return { syncTheme };
  })();

  function renderThemePopover(activeId) {
    if (!els.themePopover) return;
    const renderItem = (t) => `
      <button type="button" class="theme-option ${t.id === activeId ? "active" : ""}" data-pick-theme="${t.id}" role="menuitem">
        <span class="theme-option-left">
          <span class="theme-swatches">
            <span style="background:${t.colors[0]}"></span>
            <span style="background:${t.colors[1]}"></span>
            <span style="background:${t.colors[2]}"></span>
          </span>
          <span>${t.label}</span>
        </span>
        <span style="font-size:11px;color:var(--accent-2);">${t.id === activeId ? "✓" : ""}</span>
      </button>`;
    const lightList = THEMES.filter((t) => t.mode === "light").map(renderItem).join("");
    const darkList = THEMES.filter((t) => t.mode === "dark").map(renderItem).join("");
    els.themePopover.innerHTML = `
      <div class="theme-popover-head">Light Themes</div>
      ${lightList}
      <div class="theme-popover-head" style="margin-top:4px;">Dark Themes</div>
      ${darkList}
    `;
  }

  function applyTheme(themeId, announce = false, persistRemote = true) {
    const found = THEMES.find((t) => t.id === themeId) || THEMES[0];
    document.documentElement.setAttribute("data-theme", found.id);
    els.themeBtn.title = `Theme: ${found.label}`;
    if (els.themeNameLabel) els.themeNameLabel.textContent = found.label;
    localStorage.setItem(THEME_KEY, found.id);
    if (state) {
      state.theme = found.id;
      saveLocalMirror({ markDirty: Boolean(persistRemote) });
    }
    renderThemePopover(found.id);
    ambientBgCtrl.syncTheme(found.id);
    if (persistRemote) {
      if (IS_DESKTOP && window.lcDesktop?.setTheme) {
        window.lcDesktop.setTheme(found.id).catch(() => {});
      } else if (IS_HTTP) {
        apiRequest("/api/ui", {
          method: "PATCH",
          body: JSON.stringify({ theme: found.id }),
        }).catch(() => {});
      }
    }
    if (announce) {
      showToast(`Theme · ${found.label}`);
    }
  }
  applyTheme(state.theme || localStorage.getItem(THEME_KEY) || "deathnote", false, false);

  // Startup Death Note Splash & Owner Username
  function closeIntroSplash() {
    clearTimeout(introDismissTimer);
    introDismissTimer = null;
    if (els.introOverlay.classList.contains("is-hidden")) return;
    els.introOverlay.classList.add("is-closing");
    setTimeout(() => {
      els.introOverlay.classList.add("is-hidden");
      els.introOverlay.classList.remove("is-closing");
      els.introOverlay.setAttribute("aria-hidden", "true");
    }, 420);
  }

  function setAuthFeedback(msg, isOk = false) {
    if (!els.authFeedbackMsg) return;
    if (!msg) {
      els.authFeedbackMsg.hidden = true;
      els.authFeedbackMsg.textContent = "";
      return;
    }
    els.authFeedbackMsg.textContent = msg;
    els.authFeedbackMsg.className = `auth-feedback ${isOk ? "is-ok" : "is-err"}`;
    els.authFeedbackMsg.hidden = false;
  }

  function setAuthMode(mode) {
    authMode = mode === "signup" ? "signup" : "signin";
    const isSignup = authMode === "signup";
    if (els.authTabSignIn) {
      els.authTabSignIn.classList.toggle("active", !isSignup);
      els.authTabSignIn.setAttribute("aria-selected", String(!isSignup));
    }
    if (els.authTabSignUp) {
      els.authTabSignUp.classList.toggle("active", isSignup);
      els.authTabSignUp.setAttribute("aria-selected", String(isSignup));
    }
    if (els.authConfirmWrap) els.authConfirmWrap.hidden = !isSignup;
    if (els.authPassInput) els.authPassInput.autocomplete = isSignup ? "new-password" : "current-password";
    if (els.authSubmitBtn) els.authSubmitBtn.textContent = isSignup ? "Create Account" : "Sign In";
    setAuthFeedback("");
  }

  function hideAuthSplash() {
    if (els.authOverlay) {
      els.authOverlay.hidden = true;
      els.authOverlay.setAttribute("aria-hidden", "true");
    }
  }

  function showAuthSplash(mode = "signin") {
    clearTimeout(introDismissTimer);
    els.introOverlay.classList.add("is-hidden");
    els.introOverlay.setAttribute("aria-hidden", "true");
    setAuthMode(mode);
    if (els.authOverlay) {
      els.authOverlay.hidden = false;
      els.authOverlay.setAttribute("aria-hidden", "false");
    }
    setTimeout(() => els.authEmailInput?.focus(), 60);
  }

  function showOwnerClaimSplash(prefill = "") {
    clearTimeout(introDismissTimer);
    hideAuthSplash();
    els.introOverlay.classList.remove("is-hidden", "is-closing");
    els.introOverlay.setAttribute("aria-hidden", "false");
    els.introOwnerStatic.hidden = true;
    els.introOwnerForm.hidden = false;
    els.introOwnerInput.value = prefill;
    setTimeout(() => els.introOwnerInput.focus(), 80);
  }

  function runStartupIntro() {
    if (!cloudAuth.signedIn && !cloudAuth.skippedOffline && els.authOverlay) {
      showAuthSplash("signin");
      return;
    }

    hideAuthSplash();
    const owner = (state.username || "").trim();
    if (!owner) {
      showOwnerClaimSplash("");
      return;
    }

    els.introOverlay.classList.add("is-hidden");
    els.introOverlay.setAttribute("aria-hidden", "true");
  }

  async function handleCloudAuthResult(res) {
    if (!res?.ok) {
      setAuthFeedback(res?.message || "Authentication failed", false);
      return;
    }
    if (res.needsEmailConfirm) {
      setAuthMode("signin");
      setAuthFeedback(res.message, true);
      showToast("Verification email sent");
      return;
    }
    cloudAuth = { signedIn: true, user: res.user || null, skippedOffline: false };
    if (res.state) {
      state = normalizeState(res.state, state.username);
      if (state.theme) applyTheme(state.theme, false, false);
      saveLocalMirror({ markDirty: false });
    }
    setSyncIndicator(true);
    renderAll();
    hideAuthSplash();

    if (res.needsUsername || !String(state.username || "").trim()) {
      showOwnerClaimSplash("");
      showToast("Signed in — claim your Holder name!");
    } else {
      runStartupIntro();
      showToast(res.restoredFromCloud ? `Cloud synced · Welcome back, ${state.username}` : `Signed in as ${state.username}`);
    }
  }

  async function saveUsername(name) {
    const clean = name.trim();
    if (!clean) return;
    state.username = clean;
    saveLocalMirror();
    renderAll();
    if (IS_DESKTOP) {
      try {
        const updated = await window.lcDesktop.setUsername(clean);
        state = normalizeState(updated, clean);
        saveLocalMirror({ markDirty: false });
        renderAll();
      } catch {
        // Keep local mirror
      }
    } else {
      if (IS_HTTP) {
        try {
          const updated = await apiRequest("/api/ui", {
            method: "PATCH",
            body: JSON.stringify({ username: clean }),
          });
          if (updated) {
            state = normalizeState(updated, clean);
            saveLocalMirror({ markDirty: false });
            setSyncIndicator(true);
            renderAll();
          }
        } catch {}
      }
      if (cloudAuth.signedIn && WEB_CLOUD) {
        WEB_CLOUD.pushNow().catch(() => {});
      }
    }
  }

  function renderOwnerName() {
    els.ownerNameDisplay.textContent = state.username ? state.username : "Set Name";
    if (els.sidebarCloudEmail) {
      const em = cloudAuth.signedIn ? cloudAuth.user?.email || "" : "";
      els.sidebarCloudEmail.hidden = !em;
      els.sidebarCloudEmail.textContent = em;
    }
    if (els.sidebarSignOutBtn) els.sidebarSignOutBtn.hidden = !cloudAuth.signedIn;
    if (els.sidebarSignInBtn) els.sidebarSignInBtn.hidden = cloudAuth.signedIn;
  }

  async function performSignOut() {
    if (IS_DESKTOP && window.lcDesktop?.cloudSignOut) {
      await window.lcDesktop.cloudSignOut().catch(() => {});
    } else if (WEB_CLOUD) {
      await WEB_CLOUD.signOut().catch(() => {});
    }
    cloudAuth = { signedIn: false, user: null, skippedOffline: false };
    sectionsController?.resetCloudViewState?.();
    setSyncIndicator(IS_DESKTOP || IS_HTTP);
    renderOwnerName();
    closeDbModal();
    showAuthSplash("signin");
    showToast("Signed out");
  }

  function fmtStudyShort(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s === 0) return "0m";
    if (s < 60) return `${s}s`;
    const mins = Math.floor(s / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remM = mins % 60;
    return remM ? `${hrs}h ${remM}m` : `${hrs}h`;
  }

  function fmtClockShort(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function getTrackProblems() {
    return state.questionTrack === "250" ? problems.filter((p) => p.core250) : problems;
  }

  async function setQuestionTrack(nextTrack) {
    const clean = nextTrack === "250" ? "250" : "450";
    if (state.questionTrack === clean) return;
    state.questionTrack = clean;
    saveLocalMirror();
    renderAll();
    showToast(`Question Set · ${clean === "250" ? "Core 250" : "Full 450"}`);
    if (IS_DESKTOP && window.lcDesktop?.setQuestionTrack) {
      try {
        const updated = await window.lcDesktop.setQuestionTrack(clean);
        if (updated) {
          state = normalizeState(updated, state.username);
          saveLocalMirror();
        }
      } catch {}
    } else if (IS_HTTP) {
      try {
        await apiRequest("/api/ui", {
          method: "PATCH",
          body: JSON.stringify({ questionTrack: clean }),
        });
      } catch {}
    }
  }

  // Daily visibility is a projection. Backups, sync and historical activity retain the full records.
  const dailyLifetime = 24 * 60 * 60 * 1000;
  let expiryTimer, nextExpiry = Infinity;
  function dailyExpiry(task) {
    const created = typeof task.createdAt === 'number' ? task.createdAt : Date.parse(task.createdAt);
    // A legacy entry without a creation timestamp has no reliable expiry.
    return Number.isFinite(created) ? created + dailyLifetime : Infinity;
  }
  function activeDailyGoals(snapshot, now = Date.now()) {
    return (snapshot.dailyTasks || []).filter(task => dailyExpiry(task) > now);
  }
  function scheduleDailyExpiry(tasks) {
    clearTimeout(expiryTimer);
    nextExpiry = tasks.reduce((first, task) => Math.min(first, dailyExpiry(task)), Infinity);
    if (Number.isFinite(nextExpiry)) {
      expiryTimer = setTimeout(refreshExpiredGoals, Math.min(2147483647, Math.max(0, nextExpiry - Date.now())));
    }
  }
  function refreshExpiredGoals() {
    if (Date.now() < nextExpiry) {
      scheduleDailyExpiry(activeDailyGoals(state));
      return;
    }
    renderSectionBadges();
    if (!['daily','home','today','dashboard'].includes(activeSection)) return;
    const form = document.querySelector('#dailyCreateForm, #todayQuickGoalForm');
    const fields = form ? Array.from(form.elements).filter(el => el.id).map(el => [el.id, el.value]) : [];
    const focused = document.activeElement;
    const editing = form?.contains(focused);
    const start = editing ? focused.selectionStart : null;
    const end = editing ? focused.selectionEnd : null;
    renderActiveSection();
    for (const [id, value] of fields) {
      const input = document.getElementById(id);
      if (input) input.value = value;
    }
    if (editing) {
      const input = document.getElementById(focused.id);
      input?.focus({ preventScroll: true });
      if (input && start != null) input.setSelectionRange(start, end);
    }
  }
  function checkDailyExpiry() {
    if (Date.now() >= nextExpiry) refreshExpiredGoals();
  }
  document.addEventListener('visibilitychange', checkDailyExpiry);
  window.addEventListener('pageshow', checkDailyExpiry);
  window.addEventListener('focus', checkDailyExpiry);

  function renderSectionBadges() {
    const today = todayStr();
    const trackList = getTrackProblems();
    const lcDone = trackList.filter((p) => Boolean(state.solved[String(p.id)])).length;
    const daily = activeDailyGoals(state);
    scheduleDailyExpiry(daily);
    const dailyAlive = daily.filter(t => !t.done).length;
    const dailyDone = daily.length - dailyAlive;
    const ltOpen = (state.longTermGoals || []).filter((g) => !g.done).length;
    const ltDone = (state.longTermGoals || []).filter((g) => g.done).length;
    const todayStudySec = (state.studySessions || [])
      .filter((ss) => ss.date === today)
      .reduce((acc, ss) => acc + (Number(ss.seconds) || 0), 0);

    const totalDone = lcDone + dailyDone + ltDone;
    const totalAll = trackList.length + daily.length + (state.longTermGoals || []).length;

    els.secBadgeToday.textContent = fmtStudyShort(todayStudySec);
    els.secBadgeDash.textContent = `${totalAll ? Math.round((totalDone / totalAll) * 100) : 0}%`;
    els.secBadgeLeetcode.textContent = `${lcDone}/${trackList.length}`;
    els.secBadgeDaily.textContent = String(dailyAlive);
    els.secBadgeLongterm.textContent = String(ltOpen);
    if (els.secBadgeLeaderboard) {
      els.secBadgeLeaderboard.textContent = `${computeLocalHonorSummary(state).honorTotal} pts`;
    }
    if (els.secBadgeChats) {
      els.secBadgeChats.textContent = cloudAuth.signedIn ? "Open" : "DM";
    }
  }

  function computeLocalHonorSummary(s) {
    if (window.LCCloudShared?.computeHonorMetrics) {
      const m = window.LCCloudShared.computeHonorMetrics(s, problemMap);
      return {
        honorTotal: Number(m?.honor_total) || 0,
        validRestSet: new Set(Array.isArray(m?.rest_dates) ? m.rest_dates : []),
      };
    }
    return { honorTotal: 0, validRestSet: new Set() };
  }

  function isoAddDays(baseIso, deltaDays) {
    const d = baseIso ? new Date(`${baseIso}T00:00:00`) : new Date();
    d.setDate(d.getDate() + deltaDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function isProblemDue(pid, today = todayStr()) {
    if (state.srsEnabled === false) return false;
    const key = String(pid);
    if (!state.solved?.[key]) return false;
    const entry = state.srsData?.[key];
    return Boolean(entry && entry.nextDue && entry.nextDue <= today);
  }

  async function setSrsEnabled(enabled) {
    state.srsEnabled = Boolean(enabled);
    if (!state.srsEnabled && statusFilter === "due") statusFilter = "all";
    saveLocalMirror();
    renderAll();
    showToast(state.srsEnabled ? "Spaced Revision: On" : "Spaced Revision: Off");
    if (IS_DESKTOP && window.lcDesktop?.setSrsEnabled) {
      window.lcDesktop.setSrsEnabled(state.srsEnabled).catch(() => {});
    } else if (IS_HTTP) {
      apiRequest("/api/ui", {
        method: "PATCH",
        body: JSON.stringify({ srsEnabled: state.srsEnabled }),
      }).catch(() => {});
    }
  }

  async function advanceSrsReview(id) {
    const key = String(id);
    const today = todayStr();
    const cur = state.srsData?.[key] || { interval: 3, reps: 0 };
    const nextReps = (Number(cur.reps) || 0) + 1;
    const ladder = [3, 7, 21, 45];
    const nextInterval = ladder[Math.min(ladder.length - 1, nextReps)];
    state.srsData[key] = {
      interval: nextInterval,
      reps: nextReps,
      lastReviewed: today,
      nextDue: isoAddDays(today, nextInterval),
    };
    saveLocalMirror();
    renderAll();
    showToast(`Revised! Next review in ${nextInterval}d`);
    if (IS_DESKTOP && window.lcDesktop?.setSrsData) {
      window.lcDesktop.setSrsData(state.srsData).catch(() => {});
    } else if (IS_HTTP) {
      apiRequest("/api/ui", {
        method: "PATCH",
        body: JSON.stringify({ srsData: state.srsData }),
      }).catch(() => {});
    }
  }

  async function setProblemConfidence(id, level) {
    const key = String(id);
    const cur = state.problemConfidence?.[key];
    const next = cur === level ? "" : level;
    if (next) {
      state.problemConfidence[key] = next;
      if (state.srsEnabled !== false && state.solved?.[key]) {
        const nextInt = next === "redo" ? 1 : next === "hint" ? 3 : 7;
        state.srsData[key] = {
          ...(state.srsData?.[key] || { reps: 0 }),
          interval: nextInt,
          lastReviewed: todayStr(),
          nextDue: isoAddDays(todayStr(), nextInt),
        };
      }
    } else {
      delete state.problemConfidence[key];
    }
    saveLocalMirror();
    renderAll();
    if (activeDrawerId === id) syncDrawerButtons();
    if (IS_DESKTOP && window.lcDesktop?.setProblemConfidence) {
      window.lcDesktop.setProblemConfidence(state.problemConfidence).catch(() => {});
      if (state.srsData?.[key]) window.lcDesktop.setSrsData(state.srsData).catch(() => {});
    } else if (IS_HTTP) {
      apiRequest("/api/ui", {
        method: "PATCH",
        body: JSON.stringify({ problemConfidence: state.problemConfidence, srsData: state.srsData }),
      }).catch(() => {});
    }
  }

  async function setTimerSoundEnabled(enabled) {
    state.timerSoundEnabled = Boolean(enabled);
    saveLocalMirror();
    showToast(state.timerSoundEnabled ? "Timer Chime: On" : "Timer Chime: Muted");
    if (IS_DESKTOP && window.lcDesktop?.setTimerSoundEnabled) {
      window.lcDesktop.setTimerSoundEnabled(state.timerSoundEnabled).catch(() => {});
    } else if (IS_HTTP) {
      apiRequest("/api/ui", {
        method: "PATCH",
        body: JSON.stringify({ timerSoundEnabled: state.timerSoundEnabled }),
      }).catch(() => {});
    }
  }

  async function toggleRestDay(targetIso = todayStr()) {
    const dt = new Date(`${targetIso}T00:00:00`);
    const day = dt.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    dt.setDate(dt.getDate() + diff);
    const wkStart = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    const list = Array.isArray(state.restDates) ? [...state.restDates] : [];
    const idx = list.indexOf(targetIso);
    if (idx >= 0) {
      list.splice(idx, 1);
      state.restDates = list;
      showToast("Rest day removed");
    } else {
      const usedThisWeek = list.some((r) => {
        const rd = new Date(`${r}T00:00:00`);
        const rday = rd.getDay();
        const rdiff = rday === 0 ? -6 : 1 - rday;
        rd.setDate(rd.getDate() + rdiff);
        const rw = `${rd.getFullYear()}-${String(rd.getMonth() + 1).padStart(2, "0")}-${String(rd.getDate()).padStart(2, "0")}`;
        return rw === wkStart;
      });
      if (usedThisWeek) {
        showToast("Weekly limit reached (1 planned rest day per week)");
        return false;
      }
      list.push(targetIso);
      state.restDates = list.sort();
      showToast("Rest Day active — streak protected today (1/1 this week)");
    }
    saveLocalMirror();
    renderAll();
    if (IS_DESKTOP && window.lcDesktop?.setRestDates) {
      window.lcDesktop.setRestDates(state.restDates).catch(() => {});
    } else if (IS_HTTP) {
      apiRequest("/api/ui", {
        method: "PATCH",
        body: JSON.stringify({ restDates: state.restDates }),
      }).catch(() => {});
    }
    return true;
  }

  function playTimerChime() {
    if (state.timerSoundEnabled === false) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ac.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
      setTimeout(() => ac.close().catch(() => {}), 1400);
    } catch {}
  }

  function notifyTimerDone(title, body) {
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification(title, { body });
      }
    } catch {}
  }

  // Persistent Lightweight Focus Timer (only runs an interval while active)
  const timerState = {
    running: false,
    mode: "countdown", // "countdown" | "stopwatch"
    presetMin: 25,
    remainingSec: 25 * 60,
    elapsedSec: 0,
    sessionSec: 0,
    label: "",
    intervalId: null,
  };

  function updateTimerDomOnly() {
    sectionsController.academy.tick();
    const clockEl = document.getElementById("todayTimerClock");
    const metaEl = document.getElementById("todayTimerMeta");
    const dotEl = document.getElementById("todayTimerDot");
    const ringBar = document.getElementById("todayTimerRingBar");
    const ringPct = document.getElementById("todayTimerRingPct");

    if (clockEl) {
      const sec = timerState.mode === "countdown" ? timerState.remainingSec : timerState.elapsedSec;
      clockEl.textContent = fmtClockShort(sec);
    }
    if (timerState.running) {
      const sec = timerState.mode === "countdown" ? timerState.remainingSec : timerState.elapsedSec;
      document.title = `${fmtClockShort(sec)} · Death Note`;
    } else {
      document.title = "Death Note";
    }
    if (metaEl) {
      const mLabel =
        timerState.mode === "countdown"
          ? timerState.presetMin === 5
            ? "5m Break"
            : `${timerState.presetMin}m Focus Block`
          : "Open Stopwatch";
      metaEl.textContent = `${mLabel} · unsaved ${fmtStudyShort(timerState.sessionSec)}`;
    }
    if (dotEl) {
      dotEl.classList.toggle("running", timerState.running);
    }
    if (ringBar) {
      const total = timerState.mode === "countdown" ? Math.max(1, timerState.presetMin * 60) : 3600;
      const doneFrac =
        timerState.mode === "countdown"
          ? Math.min(1, Math.max(0, (total - timerState.remainingSec) / total))
          : Math.min(1, (timerState.elapsedSec % 3600) / 3600);
      ringBar.style.strokeDashoffset = String(188.5 * (1 - doneFrac));
      ringBar.classList.toggle("running", timerState.running);
      if (ringPct) {
        ringPct.textContent = timerState.mode === "countdown" ? `${Math.round(doneFrac * 100)}%` : "LIVE";
      }
    }
  }

  const timerController = {
    getStatus: () => ({
      running: timerState.running,
      mode: timerState.mode,
      presetMin: timerState.presetMin,
      remainingSec: timerState.remainingSec,
      elapsedSec: timerState.elapsedSec,
      sessionSec: timerState.sessionSec,
      label: timerState.label,
    }),
    setLabel: (val) => {
      timerState.label = String(val || "");
    },
    setPreset: (minutes) => {
      timerController.pause();
      if (!minutes) {
        timerState.mode = "stopwatch";
        timerState.presetMin = 0;
        timerState.elapsedSec = 0;
        timerState.remainingSec = 0;
      } else {
        timerState.mode = "countdown";
        timerState.presetMin = minutes;
        timerState.remainingSec = minutes * 60;
        timerState.elapsedSec = 0;
      }
      timerState.sessionSec = 0;
    },
    start: () => {
      if (timerState.running) return;
      try {
        if (typeof Notification !== "undefined" && Notification.permission === "default") {
          Notification.requestPermission().catch(() => {});
        }
      } catch {}
      timerState.running = true;
      let lastTick = Date.now();
      timerState.intervalId = setInterval(() => {
        const elapsed = Math.floor((Date.now() - lastTick) / 1000);
        if (elapsed < 1) return;
        lastTick += elapsed * 1000;
        timerState.sessionSec += timerState.mode === "countdown" ? Math.min(elapsed, timerState.remainingSec) : elapsed;
        if (timerState.mode === "countdown") {
          timerState.remainingSec = Math.max(0, timerState.remainingSec - elapsed);
          if (timerState.remainingSec === 0) {
            const isBreak = timerState.presetMin === 5;
            timerController.pause();
            playTimerChime();
            if (isBreak) {
              timerState.sessionSec = 0;
              timerState.remainingSec = 5 * 60;
              updateTimerDomOnly();
              renderAll();
              showToast("5m Break finished — back to work!");
              notifyTimerDone("5m Break Complete", "Ready for your next focus block.");
            } else {
              notifyTimerDone("Focus Block Complete", "Session logged to Death Note.");
              timerController.saveCurrentSession(true);
            }
            return;
          }
        } else {
          timerState.elapsedSec += elapsed;
        }
        updateTimerDomOnly();
      }, 1000);
      updateTimerDomOnly();
    },
    pause: () => {
      timerState.running = false;
      if (timerState.intervalId) {
        clearInterval(timerState.intervalId);
        timerState.intervalId = null;
      }
      updateTimerDomOnly();
    },
    reset: () => {
      timerController.pause();
      timerState.sessionSec = 0;
      timerState.elapsedSec = 0;
      timerState.remainingSec = timerState.mode === "countdown" ? timerState.presetMin * 60 : 0;
      updateTimerDomOnly();
    },
    saveCurrentSession: async (autoCompleted = false) => {
      const sec = timerState.sessionSec;
      if (sec < 10) {
        if (!autoCompleted) showToast("Study at least 10 seconds before logging");
        return false;
      }
      timerController.pause();
      const entry = {
        id: `ss-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        date: todayStr(),
        seconds: sec,
        label: timerState.label.trim() || "Focus Session",
        createdAt: new Date().toISOString(),
      };
      state.studySessions.unshift(entry);
      timerState.sessionSec = 0;
      timerState.elapsedSec = 0;
      timerState.remainingSec = timerState.mode === "countdown" ? timerState.presetMin * 60 : 0;
      saveLocalMirror();
      renderSectionBadges();
      showToast(
        autoCompleted
          ? `Focus block finished · ${fmtStudyShort(sec)} logged`
          : `Logged ${fmtStudyShort(sec)} study session`
      );
      if (IS_DESKTOP && window.lcDesktop?.addStudySession) {
        try {
          const updated = await window.lcDesktop.addStudySession(entry);
          if (updated) {
            state = normalizeState(updated, state.username);
            saveLocalMirror({ markDirty: false });
          }
        } catch {}
      } else if (IS_HTTP) {
        try {
          const updated = await apiRequest("/api/state", {
            method: "PUT",
            body: JSON.stringify(state),
          });
          if (updated) {
            state = normalizeState(updated, state.username);
            saveLocalMirror({ markDirty: false });
            setSyncIndicator(true);
          }
        } catch {}
      }
      renderAll();
      return true;
    },
  };

  let httpSavePromise = null;
  let httpSaveQueued = false;

  async function saveHttpState() {
    if (!IS_HTTP) return null;
    if (httpSavePromise) {
      httpSaveQueued = true;
      return httpSavePromise;
    }
    httpSavePromise = (async () => {
      let lastUpdated = null;
      try {
        do {
          httpSaveQueued = false;
          const updated = await apiRequest("/api/state", {
            method: "PUT",
            body: JSON.stringify(state),
          });
          if (updated) {
            lastUpdated = updated;
            saveLocalMirror({ markDirty: false });
            setSyncIndicator(true);
          }
        } while (httpSaveQueued);
      } catch {} finally {
        httpSavePromise = null;
      }
      return lastUpdated;
    })();
    return httpSavePromise;
  }

  const sectionsController = window.DeathNoteSections.createController({
    getState: () => state,
    setState: (next) => {
      const norm = normalizeState(next, state.username);
      Object.assign(state, norm);
      saveLocalMirror({ markDirty: false });
    },
    saveLocalMirror,
    saveHttpState,
    getQuery: () => searchQuery,
    getActiveSection: () => activeSection,
    todayStr,
    activeDailyGoals,
    dailyExpiry,
    showToast,
    isDesktop: IS_DESKTOP,
    isHttp: IS_HTTP,
    renderBadges: renderSectionBadges,
    refreshHeaderStats: renderDashboard,
    setQuestionTrack,
    toggleSolved,
    openNotesDrawer,
    setSrsEnabled,
    advanceSrsReview,
    setProblemConfidence,
    setTimerSoundEnabled,
    toggleRestDay,
    isProblemDue,
    isoAddDays,
    timer: timerController,
    cloud: {
      getAuth: () => cloudAuth,
      openAuthModal: () => showAuthSplash(),
      syncNow: async () => {
        if (IS_DESKTOP && window.lcDesktop?.cloudSyncNow) return window.lcDesktop.cloudSyncNow();
        if (WEB_CLOUD) return WEB_CLOUD.syncNow();
        return { ok: false };
      },
      fetchLeaderboard: async () => {
        if (IS_DESKTOP && window.lcDesktop?.cloudFetchLeaderboard) return window.lcDesktop.cloudFetchLeaderboard();
        if (WEB_CLOUD) return WEB_CLOUD.fetchLeaderboard();
        return { ok: false, signedIn: false, players: [] };
      },
      fetchInboxMessages: async () => {
        if (IS_DESKTOP && window.lcDesktop?.cloudFetchInbox) return window.lcDesktop.cloudFetchInbox();
        if (WEB_CLOUD) return WEB_CLOUD.fetchInboxMessages();
        return { ok: false, messages: [] };
      },
      fetchMessages: async (buddyUserId) => {
        if (IS_DESKTOP && window.lcDesktop?.cloudFetchMessages) {
          return window.lcDesktop.cloudFetchMessages(buddyUserId);
        }
        if (WEB_CLOUD) return WEB_CLOUD.fetchPrivateMessages(buddyUserId);
        return { ok: false, messages: [] };
      },
      sendMessage: async (buddyUserId, body, kind = "text") => {
        if (IS_DESKTOP && window.lcDesktop?.cloudSendMessage) {
          return window.lcDesktop.cloudSendMessage(buddyUserId, body, kind);
        }
        if (WEB_CLOUD) return WEB_CLOUD.sendPrivateMessage(buddyUserId, body, kind);
        return { ok: false, message: "Sign in to send messages." };
      },
      computeLocalHonor: () => computeLocalHonorSummary(state),
    },
    navigateTo: (section, opts = {}) => {
      activeSection = section;
      if (opts.topicId) activeTopicId = opts.topicId;
      if (opts.chatUserId && sectionsController?.selectChatBuddy) {
        sectionsController.selectChatBuddy(opts.chatUserId);
      }
      searchQuery = "";
      els.searchInput.value = "";
      window.scrollTo(0, 0);
      renderAll();
    },
  });

  function isSolved(id) {
    return Boolean(state.solved[String(id)]);
  }

  async function persistProblemPatch(id, patch) {
    if (IS_DESKTOP) {
      return window.lcDesktop.updateProblem(id, patch);
    }
    if (IS_HTTP) {
      return apiRequest(`/api/problems/${String(id)}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
    }
    return null;
  }

  async function toggleSolved(id) {
    const key = String(id);
    const nextSolved = !Boolean(state.solved[key]);
    const prevValue = state.solved[key];
    const today = todayStr();

    if (nextSolved) {
      state.solved[key] = today;
      justEliminatedId = id;
      if (state.srsEnabled !== false && !state.srsData?.[key]) {
        state.srsData[key] = {
          interval: 3,
          reps: 0,
          lastReviewed: today,
          nextDue: isoAddDays(today, 3),
        };
      }
    } else {
      delete state.solved[key];
      if (state.srsData?.[key]) delete state.srsData[key];
      if (justEliminatedId === id) justEliminatedId = null;
    }
    const pendingSrsSnapshot = { ...(state.srsData || {}) };
    saveLocalMirror();
    renderAll();
    if (activeDrawerId === id) syncDrawerButtons();

    if (!IS_DESKTOP && !IS_HTTP) return;

    try {
      const updated = await persistProblemPatch(id, {
        solved: nextSolved,
        date: nextSolved ? today : null,
      });
      if (updated) {
        Object.assign(state, normalizeState(updated, state.username));
        state.srsData = pendingSrsSnapshot;
        saveLocalMirror({ markDirty: false });
        setSyncIndicator(true);
        renderAll();
        if (activeDrawerId === id) syncDrawerButtons();
      }
      if (IS_DESKTOP && window.lcDesktop?.setSrsData) {
        window.lcDesktop.setSrsData(state.srsData).catch(() => {});
      } else if (IS_HTTP) {
        apiRequest("/api/ui", {
          method: "PATCH",
          body: JSON.stringify({ srsData: state.srsData }),
        }).catch(() => {});
      }
    } catch {
      if (backendConnected) {
        if (prevValue) state.solved[key] = prevValue;
        else delete state.solved[key];
        saveLocalMirror();
        renderAll();
        if (activeDrawerId === id) syncDrawerButtons();
        setSyncIndicator(false);
        showToast("Could not save to database — change reverted");
      }
    }
  }

  async function toggleReview(id) {
    const key = String(id);
    const nextReview = !Boolean(state.review[key]);
    const prevValue = state.review[key];

    if (nextReview) {
      state.review[key] = true;
    } else {
      delete state.review[key];
    }
    saveLocalMirror();
    renderAll();
    if (activeDrawerId === id) syncDrawerButtons();

    if (!IS_DESKTOP && !IS_HTTP) return;

    try {
      const updated = await persistProblemPatch(id, { review: nextReview });
      if (updated) {
        state = normalizeState(updated, state.username);
        saveLocalMirror({ markDirty: false });
        setSyncIndicator(true);
        renderAll();
        if (activeDrawerId === id) syncDrawerButtons();
      }
    } catch {
      if (backendConnected) {
        if (prevValue) state.review[key] = prevValue;
        else delete state.review[key];
        saveLocalMirror();
        renderAll();
        if (activeDrawerId === id) syncDrawerButtons();
        showToast("Could not save review flag");
      }
    }
  }

  function getRankTitle(solvedTotal, trackTotal) {
    const pct = trackTotal ? solvedTotal / trackTotal : 0;
    if (pct >= 1) return "Shinigami";
    if (pct >= 0.78) return "Successor";
    if (pct >= 0.5) return "L's Equal";
    if (pct >= 0.22) return "Task Force";
    return "Investigator";
  }

  function renderDashboard() {
    const trackList = getTrackProblems();
    const total = trackList.length;
    const solvedTotal = trackList.filter((p) => isSolved(p.id)).length;
    const pct = total ? Math.round((solvedTotal / total) * 100) : 0;
    const circumference = 263.89;

    renderOwnerName();
    renderSectionBadges();
    document.querySelectorAll("[data-track]").forEach((b) => {
      b.classList.toggle("active", b.dataset.track === state.questionTrack);
    });
    if (els.trackTotalDenom) els.trackTotalDenom.textContent = ` / ${total}`;
    els.overallRingBar.style.strokeDashoffset = String(circumference * (1 - (total ? solvedTotal / total : 0)));
    els.overallPct.textContent = `${pct}%`;
    els.solvedCount.textContent = String(solvedTotal);
    els.remainingCount.textContent = String(total - solvedTotal);
    els.reviewCount.textContent = String(trackList.filter((p) => Boolean(state.review[String(p.id)])).length);
    els.rankBadge.textContent = `Rank: ${getRankTitle(solvedTotal, total)}`;

    ["Easy", "Medium", "Hard"].forEach((diff) => {
      const subset = trackList.filter((p) => p.difficulty === diff);
      const done = subset.filter((p) => isSolved(p.id)).length;
      const ratio = subset.length ? (done / subset.length) * 100 : 0;
      const key = diff.toLowerCase();
      els[`${key}Stats`].textContent = `${done} / ${subset.length}`;
      els[`${key}Bar`].style.width = `${ratio}%`;
    });

    // Combined Today & Last 7 Days eliminations across LeetCode + Daily + Long-Term + Project Tasks
    const today = todayStr();
    const weekAgo = daysAgoStr(6);
    let tCount = 0;
    let wCount = 0;
    const countDate = (dateStr) => {
      if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return;
      if (dateStr === today) tCount++;
      if (dateStr >= weekAgo) wCount++;
    };
    Object.values(state.solved).forEach(countDate);
    (state.dailyTasks || []).forEach((t) => t.done && countDate(t.doneDate));
    (state.longTermGoals || []).forEach((g) => g.done && countDate(g.doneDate));
    (state.projectTasks || []).forEach((t) => t.done && countDate(t.doneDate));

    if (els.todaySolved) els.todaySolved.textContent = `${tCount} written`;
    if (els.weekSolved) els.weekSolved.textContent = `${wCount} written`;
    if (els.todayStudyStrip) {
      const todayStudySec = (state.studySessions || [])
        .filter((ss) => ss.date === today)
        .reduce((acc, ss) => acc + (Number(ss.seconds) || 0), 0);
      els.todayStudyStrip.textContent = fmtStudyShort(todayStudySec);
    }

    const priorityOrder = [
      "topic-5", "topic-6", "topic-7", "topic-9", "topic-10",
      "topic-11", "topic-12", "topic-13", "topic-3", "topic-14",
      "topic-1", "topic-2", "topic-4", "topic-8", "topic-15", "topic-16",
    ];
    let suggested = topics[0];
    for (const tid of priorityOrder) {
      const hasTodo = trackList.some((p) => p.topicId === tid && !isSolved(p.id));
      if (hasTodo) {
        suggested = topics.find((t) => t.id === tid);
        break;
      }
    }
    if (suggested) {
      els.suggestedTopicBtn.textContent = suggested.name;
      els.suggestedTopicBtn.dataset.topicId = suggested.id;
    }
  }

  function renderTopicNav() {
    let completedTopics = 0;
    const trackList = getTrackProblems();
    const totalSolved = trackList.filter((p) => isSolved(p.id)).length;

    const allBtn = `
      <button class="topic-item ${activeTopicId === "all" ? "active" : ""}" data-topic="all">
        <div class="topic-item-top">
          <span class="topic-item-name">All Chapters</span>
          <span class="topic-item-count">${totalSolved}/${trackList.length}</span>
        </div>
        <div class="topic-mini-bar">
          <div class="topic-mini-fill ${totalSolved === trackList.length ? "complete" : ""}" style="width: ${trackList.length ? (totalSolved / trackList.length) * 100 : 0}%"></div>
        </div>
      </button>
    `;

    const itemsHtml = topics
      .map((t) => {
        const list = trackList.filter((p) => p.topicId === t.id);
        const done = list.filter((p) => isSolved(p.id)).length;
        if (list.length && done === list.length) completedTopics++;
        const pct = list.length ? (done / list.length) * 100 : 0;
        return `
          <button class="topic-item ${activeTopicId === t.id ? "active" : ""}" data-topic="${t.id}">
            <div class="topic-item-top">
              <span class="topic-item-name">${t.name}</span>
              <span class="topic-item-count">${done}/${list.length}</span>
            </div>
            <div class="topic-mini-bar">
              <div class="topic-mini-fill ${done === list.length ? "complete" : ""}" style="width: ${pct}%"></div>
            </div>
          </button>
        `;
      })
      .join("");

    els.topicsDoneBadge.textContent = `${completedTopics}/${topics.length} sealed`;
    els.topicNav.innerHTML = allBtn + itemsHtml;
  }

  function getFilteredProblems() {
    const q = searchQuery.trim().toLowerCase();

    let list = getTrackProblems().filter((p) => {
      if (activeTopicId !== "all" && p.topicId !== activeTopicId) return false;
      if (diffFilter !== "all" && p.difficulty !== diffFilter) return false;
      if (statusFilter === "solved" && !isSolved(p.id)) return false;
      if (statusFilter === "todo" && isSolved(p.id)) return false;
      if (statusFilter === "review" && !state.review[String(p.id)]) return false;
      if (statusFilter === "due" && !isProblemDue(p.id)) return false;
      if (q) {
        const hay = `${p.id} ${p.title} ${p.topic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === "id-asc") {
      list = [...list].sort((a, b) => a.id - b.id);
    } else if (sortMode === "todo-first") {
      list = [...list].sort((a, b) => Number(isSolved(a.id)) - Number(isSolved(b.id)) || (a.order || a.id) - (b.order || b.id));
    } else {
      list = [...list].sort((a, b) => (a.order || a.id) - (b.order || b.id));
    }
    return list;
  }

  function formatElimDate(val) {
    if (!val) return "";
    if (val === "pre-existing") return "Written";
    return `✕ ${val}`;
  }

  function problemRowHtml(p, showTopicTag) {
    const key = String(p.id);
    const solved = isSolved(p.id);
    const flashClass = solved && justEliminatedId === p.id ? "just-eliminated" : "";
    const rev = Boolean(state.review[key]);
    const note = state.notes[key];
    const hasNote = Boolean(note && (note.body || note.pattern || note.time || note.space));
    const conf = state.problemConfidence?.[key] || "";
    const confLabel = conf === "cold" ? "Cold" : conf === "hint" ? "Hint" : conf === "redo" ? "Redo" : "";
    const dueNow = isProblemDue(p.id);

    return `
      <div class="problem-row ${solved ? "is-solved" : ""} ${flashClass}" data-prob-id="${p.id}">
        <button class="check-btn ${solved ? "checked" : ""}" data-action="toggle-solved" data-id="${p.id}" aria-pressed="${solved}" aria-label="Toggle eliminated for ${p.title}">
          ${solved ? "✓" : ""}
        </button>
        <span class="prob-id">#${p.id}</span>
        <div class="prob-main">
          <a class="problem-link" href="https://leetcode.com/problems/${p.slug}/" target="_blank" rel="noopener noreferrer">${p.title}</a>
          ${solved ? `<span class="elim-tag">${formatElimDate(state.solved[key])}</span>` : ""}
          ${confLabel ? `<span class="conf-pill conf-${conf}">${confLabel}</span>` : ""}
          ${dueNow ? `<span class="due-pill">Due Review</span>` : ""}
          ${showTopicTag ? `<span class="prob-topic-tag">${p.topic.replace(/^\d+\.\s*/, "")}</span>` : ""}
        </div>
        <span class="diff-pill diff-${p.difficulty}">${p.difficulty}</span>
        <button class="row-action-btn ${rev ? "review-active" : ""}" data-action="toggle-review" data-id="${p.id}" title="Flag to revisit">
          <svg class="row-ico" viewBox="0 0 24 24" fill="${rev ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8L3.6 9.1l5.8-.8z"/></svg>
        </button>
        <button class="row-action-btn ${hasNote ? "has-note" : ""}" data-action="open-notes" data-id="${p.id}" title="Margin notes">
          <svg class="row-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>
          <span>${hasNote ? "Note" : "Inscribe"}</span>
        </button>
      </div>
    `;
  }

  function renderProblems() {
    if (els.dueFilterBtn) {
      const srsOn = state.srsEnabled !== false;
      els.dueFilterBtn.hidden = !srsOn;
      if (srsOn) {
        const dueCnt = getTrackProblems().filter((p) => isProblemDue(p.id)).length;
        els.dueFilterBtn.textContent = dueCnt > 0 ? `Due (${dueCnt})` : "Due";
      }
    }
    const filtered = getFilteredProblems();
    const topicObj = topics.find((t) => t.id === activeTopicId);
    els.viewTitle.textContent = topicObj ? topicObj.name : "All Chapters";
    els.viewCount.textContent = `${filtered.length} entr${filtered.length === 1 ? "y" : "ies"}`;

    if (filtered.length === 0) {
      els.problemContainer.innerHTML = `
        <div class="empty-state">
          <p><strong>No targets match your current filters.</strong></p>
          <p>Try clearing the search box or switching status/difficulty filters.</p>
        </div>
      `;
      return;
    }

    const useFlatList = sortMode !== "default" || searchQuery.trim().length > 0;
    if (useFlatList) {
      els.problemContainer.innerHTML = `
        <section class="topic-section">
          <div class="problem-list">
            ${filtered.map((p) => problemRowHtml(p, activeTopicId === "all")).join("")}
          </div>
        </section>
      `;
      if (justEliminatedId) justEliminatedId = null;
      return;
    }

    const visibleTopics = activeTopicId === "all" ? topics : topics.filter((t) => t.id === activeTopicId);
    const sections = visibleTopics
      .map((t) => {
        const items = filtered.filter((p) => p.topicId === t.id);
        if (!items.length) return "";
        const solvedInTopic = items.filter((p) => isSolved(p.id)).length;
        const collapsed = Boolean(state.collapsedTopics[t.id]) && activeTopicId === "all";
        const sortedItems = [...items].sort((a, b) => (a.order || a.id) - (b.order || b.id));

        return `
          <section class="topic-section">
            <div class="topic-section-header" data-collapse-topic="${t.id}">
              <div class="topic-section-title">
                <span>${collapsed ? "▸" : "▾"}</span>
                <span>${t.name}</span>
              </div>
              <div class="topic-section-meta mono">
                <span>${solvedInTopic}/${items.length} written</span>
              </div>
            </div>
            ${collapsed ? "" : `<div class="problem-list">${sortedItems.map((p) => problemRowHtml(p, false)).join("")}</div>`}
          </section>
        `;
      })
      .join("");

    els.problemContainer.innerHTML = sections;
    if (justEliminatedId) justEliminatedId = null;
  }

  function renderActiveSection() {
    const isLc = activeSection === "leetcode";
    els.sidebarLeetcodeContext.hidden = !isLc;
    els.leetcodeWorkspace.hidden = !isLc;
    els.sectionWorkspace.hidden = isLc;

    if (els.randomBtn) els.randomBtn.hidden = !isLc;
    if (els.suggestionPill) els.suggestionPill.hidden = !isLc;

    els.sectionNav.querySelectorAll("[data-section]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.section === activeSection);
    });

    if (isLc) {
      sectionsController.academy.header(activeSection);
      els.sidebarSectionContext.hidden = true;
      renderTopicNav();
      renderProblems();
    } else {
      sectionsController.render(activeSection, els.sidebarSectionContext, els.sectionWorkspace);
      els.sidebarSectionContext.hidden = !els.sidebarSectionContext.innerHTML.trim();
    }
  }

  function renderAll() {
    renderDashboard();
    renderActiveSection();
  }

  // Notes Drawer (LeetCode)
  function syncDrawerButtons() {
    if (!activeDrawerId) return;
    const key = String(activeDrawerId);
    const solved = isSolved(activeDrawerId);
    const rev = Boolean(state.review[key]);
    els.drawerSolvedBtn.textContent = solved ? "✓ Written" : "Write Name";
    els.drawerSolvedBtn.classList.toggle("active-toggle", solved);
    els.drawerReviewBtn.textContent = rev ? "Flagged to Revisit" : "Revisit";
    els.drawerReviewBtn.classList.toggle("active-toggle", rev);
    if (els.drawerConfidenceRow) {
      const conf = state.problemConfidence?.[key] || "";
      els.drawerConfidenceRow.querySelectorAll("[data-conf]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.conf === conf);
      });
    }
  }

  function openNotesDrawer(id) {
    const p = problemMap.get(id);
    if (!p) return;
    activeDrawerId = id;
    const note = state.notes[String(id)] || { time: "", space: "", pattern: "", body: "" };

    els.drawerLink.hidden = false;
    els.drawerComplexityGrid.hidden = false;
    els.drawerPatternField.hidden = false;
    els.drawerBodyLabel.textContent = "Cause & Conditions";

    els.drawerMeta.textContent = `#${p.id} · ${p.difficulty} · ${p.topic.replace(/^\d+\.\s*/, "")}`;
    els.drawerTitle.textContent = p.title;
    els.drawerLink.href = `https://leetcode.com/problems/${p.slug}/`;
    els.noteTime.value = note.time || "";
    els.noteSpace.value = note.space || "";
    els.notePattern.value = note.pattern || "";
    els.noteBody.value = note.body || "";
    els.noteSavedStatus.textContent = backendConnected
      ? IS_DESKTOP
        ? "Synced with SQLite"
        : "Synced with backend"
      : "Saved locally";
    syncDrawerButtons();

    els.drawerBackdrop.classList.add("open");
    els.notesDrawer.classList.add("open");
    els.notesDrawer.setAttribute("aria-hidden", "false");
  }

  async function flushDrawerNote(id) {
    if (!id) return;
    const key = String(id);
    const note = state.notes[key] || null;
    if (!IS_DESKTOP && !IS_HTTP) return;
    try {
      const updated = await persistProblemPatch(id, { note });
      if (updated) {
        state = normalizeState(updated, state.username);
        saveLocalMirror({ markDirty: false });
        setSyncIndicator(true);
        if (activeDrawerId === id) {
          els.noteSavedStatus.textContent = IS_DESKTOP ? "Saved to lc450.db" : "Saved to progress.json";
        }
        renderActiveSection();
      }
    } catch {
      if (activeDrawerId === id) {
        els.noteSavedStatus.textContent = "Saved locally (sync error)";
      }
    }
  }

  function closeNotesDrawer() {
    if (noteSaveTimer && activeDrawerId) {
      clearTimeout(noteSaveTimer);
      noteSaveTimer = null;
      flushDrawerNote(activeDrawerId);
    }
    activeDrawerId = null;
    els.drawerBackdrop.classList.remove("open");
    els.notesDrawer.classList.remove("open");
    els.notesDrawer.setAttribute("aria-hidden", "true");
  }

  function persistDrawerNote() {
    if (!activeDrawerId) return;
    const id = activeDrawerId;
    const key = String(id);
    const time = els.noteTime.value.trim();
    const space = els.noteSpace.value.trim();
    const pattern = els.notePattern.value.trim();
    const body = els.noteBody.value;

    if (!time && !space && !pattern && !body.trim()) {
      delete state.notes[key];
    } else {
      state.notes[key] = { time, space, pattern, body };
    }
    saveLocalMirror();
    renderActiveSection();

    if (IS_DESKTOP || IS_HTTP) {
      els.noteSavedStatus.textContent = "Saving...";
      clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => {
        noteSaveTimer = null;
        flushDrawerNote(id);
      }, 250);
    } else {
      els.noteSavedStatus.textContent = cloudAuth.signedIn && WEB_CLOUD ? "Saved locally + Cloud" : "Saved locally";
    }
  }

  // Storage & Backups Modal
  async function openDbModal() {
    if (!IS_DESKTOP) {
      els.dbEngineVal.textContent = IS_HTTP
        ? "Python HTTP Server + Cloud"
        : WEB_CLOUD
          ? "Browser LocalStorage + Supabase Cloud"
          : "Browser LocalStorage (Offline)";
      els.dbPathVal.textContent = IS_HTTP ? "leetcode-tracker/progress.json" : "window.localStorage";
      els.dbBackupsDirVal.textContent = "Use Export JSON / Import JSON below";
      els.dbBackupCountVal.textContent = `${Object.keys(state.solved || {}).length} LeetCode entries tracked`;
      els.dbLastBackupVal.textContent = "Manual JSON export";
      if (els.dbUpdateStatusVal) {
        els.dbUpdateStatusVal.textContent = "Web Edition · Always up to date";
      }
      if (els.dbCloudEmailVal) {
        els.dbCloudEmailVal.textContent = cloudAuth.signedIn
          ? `${cloudAuth.user?.email || "Signed in"} (Synced)`
          : "Not signed in";
      }
      if (els.backupNowBtn) els.backupNowBtn.hidden = true;
      if (els.checkUpdatesBtn) els.checkUpdatesBtn.hidden = true;
      if (els.openBackupsFolderBtn) els.openBackupsFolderBtn.hidden = true;
      if (els.cloudSignOutBtn) els.cloudSignOutBtn.hidden = !cloudAuth.signedIn;
      els.dbModalBackdrop.classList.add("open");
      els.dbModalBackdrop.setAttribute("aria-hidden", "false");
      return;
    }
    try {
      if (els.backupNowBtn) els.backupNowBtn.hidden = false;
      if (els.checkUpdatesBtn) els.checkUpdatesBtn.hidden = false;
      if (els.openBackupsFolderBtn) els.openBackupsFolderBtn.hidden = false;
      const info = await window.lcDesktop.getDbInfo();
      els.dbEngineVal.textContent = info.engine;
      els.dbPathVal.textContent = info.dbPath;
      els.dbBackupsDirVal.textContent = info.backupsDir;
      els.dbBackupCountVal.textContent = `${info.backupCount} snapshots (auto-daily + pre-reset)`;
      els.dbLastBackupVal.textContent = info.lastBackupAt
        ? new Date(info.lastBackupAt).toLocaleString()
        : "—";
      if (els.dbUpdateStatusVal && window.lcDesktop?.getAppVersion) {
        const ver = await window.lcDesktop.getAppVersion();
        els.dbUpdateStatusVal.textContent = `v${ver} · github.com/Deep-the-ghost/Death-Note`;
      }
      if (els.dbCloudEmailVal) {
        els.dbCloudEmailVal.textContent = cloudAuth.signedIn
          ? `${cloudAuth.user?.email || "Signed in"} (Synced)`
          : "Not signed in";
      }
      if (els.cloudSignOutBtn) els.cloudSignOutBtn.hidden = !cloudAuth.signedIn;
      els.dbModalBackdrop.classList.add("open");
      els.dbModalBackdrop.setAttribute("aria-hidden", "false");
    } catch {
      showToast("Unable to read database info");
    }
  }

  function closeDbModal() {
    els.dbModalBackdrop.classList.remove("open");
    els.dbModalBackdrop.setAttribute("aria-hidden", "true");
  }

  function triggerExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `death-note-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Full notebook exported as JSON");
  }

  // Event Listeners
  els.introOwnerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = els.introOwnerInput.value.trim();
    if (!val) return;
    await saveUsername(val);
    if (IS_DESKTOP && cloudAuth.signedIn && window.lcDesktop?.cloudSyncNow) {
      window.lcDesktop.cloudSyncNow().catch(() => {});
    }
    closeIntroSplash();
    showToast(`Welcome, ${val}`);
  });

  [els.authTabSignIn, els.authTabSignUp].forEach((tab) => {
    if (!tab) return;
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authTab));
  });

  if (els.togglePassVisBtn) {
    els.togglePassVisBtn.addEventListener("click", () => {
      const currentlyVisible = els.authPassInput?.type === "text";
      const nextType = currentlyVisible ? "password" : "text";
      if (els.authPassInput) els.authPassInput.type = nextType;
      if (els.authConfirmInput) els.authConfirmInput.type = nextType;
      els.togglePassVisBtn.textContent = currentlyVisible ? "Show" : "Hide";
    });
  }

  if (els.authGateForm) {
    els.authGateForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setAuthFeedback("");
      const email = (els.authEmailInput?.value || "").trim();
      const pass = els.authPassInput?.value || "";
      const confirmPass = els.authConfirmInput?.value || "";

      if (!email || !email.includes("@")) {
        setAuthFeedback("Please enter a valid email address.", false);
        els.authEmailInput?.focus();
        return;
      }
      if (pass.length < 6) {
        setAuthFeedback("Password must be at least 6 characters.", false);
        els.authPassInput?.focus();
        return;
      }
      if (authMode === "signup" && pass !== confirmPass) {
        setAuthFeedback("Passwords do not match.", false);
        els.authConfirmInput?.focus();
        return;
      }

      if (els.authSubmitBtn) {
        els.authSubmitBtn.disabled = true;
        els.authSubmitBtn.textContent = authMode === "signup" ? "Creating Account..." : "Signing In...";
      }

      try {
        let res;
        if (IS_DESKTOP && window.lcDesktop?.cloudSignInEmail) {
          res =
            authMode === "signup"
              ? await window.lcDesktop.cloudSignUpEmail(email, pass)
              : await window.lcDesktop.cloudSignInEmail(email, pass);
        } else if (WEB_CLOUD) {
          res =
            authMode === "signup"
              ? await WEB_CLOUD.signUpWithEmail(email, pass)
              : await WEB_CLOUD.signInWithEmail(email, pass);
        } else {
          res = { ok: false, message: "Cloud SDK unavailable." };
        }
        await handleCloudAuthResult(res);
      } finally {
        if (els.authSubmitBtn) {
          els.authSubmitBtn.disabled = false;
          els.authSubmitBtn.textContent = authMode === "signup" ? "Create Account" : "Sign In";
        }
      }
    });
  }

  if (els.continueOfflineBtn) {
    els.continueOfflineBtn.addEventListener("click", () => {
      cloudAuth.skippedOffline = true;
      renderAll();
      hideAuthSplash();
      runStartupIntro();
    });
  }

  els.ownerSubBtn.addEventListener("click", () => {
    showOwnerClaimSplash(state.username || "");
  });

  els.sectionNav.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-section]");
    if (!btn) return;
    activeSection = btn.dataset.section;
    searchQuery = "";
    els.searchInput.value = "";
    els.sidebar.classList.remove("open");
    els.sidebarOverlay.classList.remove("open");
    window.scrollTo(0, 0);
    renderAll();
  });

  els.topicNav.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-topic]");
    if (!btn) return;
    activeTopicId = btn.dataset.topic;
    els.sidebar.classList.remove("open");
    els.sidebarOverlay.classList.remove("open");
    renderAll();
  });

  els.suggestedTopicBtn.addEventListener("click", () => {
    const tid = els.suggestedTopicBtn.dataset.topicId;
    if (!tid) return;
    activeTopicId = tid;
    renderAll();
  });

  document.querySelectorAll("[data-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-status]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      statusFilter = btn.dataset.status;
      renderProblems();
    });
  });

  document.querySelectorAll("[data-diff]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-diff]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      diffFilter = btn.dataset.diff;
      renderProblems();
    });
  });

  document.querySelectorAll("[data-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setQuestionTrack(btn.dataset.track);
    });
  });

  els.sortSelect.addEventListener("change", (e) => {
    sortMode = e.target.value;
    renderProblems();
  });

  els.searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderActiveSection();
  });

  els.problemContainer.addEventListener("click", async (e) => {
    const collapseHeader = e.target.closest("[data-collapse-topic]");
    if (collapseHeader) {
      const tid = collapseHeader.dataset.collapseTopic;
      state.collapsedTopics[tid] = !state.collapsedTopics[tid];
      saveLocalMirror();
      renderProblems();
      if (IS_DESKTOP) {
        window.lcDesktop.setCollapsedTopics(state.collapsedTopics).catch(() => {});
      } else if (IS_HTTP) {
        apiRequest("/api/ui", {
          method: "PATCH",
          body: JSON.stringify({ collapsedTopics: state.collapsedTopics }),
        }).catch(() => {});
      }
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const id = Number(actionBtn.dataset.id);
    const action = actionBtn.dataset.action;

    if (action === "toggle-solved") await toggleSolved(id);
    else if (action === "toggle-review") await toggleReview(id);
    else if (action === "open-notes") openNotesDrawer(id);
  });

  els.randomBtn.addEventListener("click", () => {
    const candidates = getFilteredProblems().filter((p) => !isSolved(p.id));
    if (!candidates.length) {
      showToast("No living targets in this filter!");
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (state.collapsedTopics[pick.topicId]) {
      delete state.collapsedTopics[pick.topicId];
      saveLocalMirror();
      renderProblems();
    }
    const row = els.problemContainer.querySelector(`[data-prob-id="${pick.id}"]`);
    if (row) {
      row.scrollIntoView({ behavior: "smooth", block: "center" });
      row.classList.remove("highlight-pick");
      void row.offsetWidth;
      row.classList.add("highlight-pick");
    }
    showToast(`Drawn: #${pick.id} ${pick.title} (${pick.difficulty})`);
  });

  els.themeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = els.themePopover.hidden;
    els.themePopover.hidden = !open;
    els.themeBtn.setAttribute("aria-expanded", String(open));
  });

  els.themePopover.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-pick-theme]");
    if (!opt) return;
    applyTheme(opt.dataset.pickTheme, true, true);
    els.themePopover.hidden = true;
    els.themeBtn.setAttribute("aria-expanded", "false");
  });

  document.addEventListener("click", (e) => {
    if (els.themePopover && !els.themePopover.hidden && !els.themePickerWrap.contains(e.target)) {
      els.themePopover.hidden = true;
      els.themeBtn.setAttribute("aria-expanded", "false");
    }
  });

  els.exportBtn.addEventListener("click", triggerExportJson);

  els.importInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed.solved !== "object") throw new Error("Invalid format");
        const nextState = normalizeState(parsed, state.username);
        if (IS_DESKTOP) {
          const saved = await window.lcDesktop.replaceState(nextState, "import");
          Object.assign(state, normalizeState(saved, state.username));
          setSyncIndicator(true);
        } else if (IS_HTTP) {
          const saved = await apiRequest("/api/state", {
            method: "PUT",
            body: JSON.stringify(nextState),
          });
          Object.assign(state, normalizeState(saved, state.username));
          setSyncIndicator(true);
        } else {
          Object.assign(state, nextState);
        }
        saveLocalMirror();
        renderAll();
        showToast("Backup imported (previous DB auto-backed up)!");
      } catch {
        showToast("Invalid backup JSON file");
      }
      els.importInput.value = "";
    };
    reader.readAsText(file);
  });

  els.resetBtn.addEventListener("click", async () => {
    if (!confirm("Reset LeetCode progress to 0 and clear LeetCode notes? (A backup will be saved first.)")) {
      return;
    }
    try {
      if (IS_DESKTOP) {
        const saved = await window.lcDesktop.resetState();
        Object.assign(state, normalizeState(saved, state.username));
        setSyncIndicator(true);
      } else if (IS_HTTP) {
        const saved = await apiRequest("/api/state", {
          method: "PUT",
          body: JSON.stringify({ reset: true }),
        });
        Object.assign(state, normalizeState(saved, state.username));
        setSyncIndicator(true);
      } else {
        Object.assign(state, buildInitialState());
      }
      saveLocalMirror();
      renderAll();
      showToast("LeetCode ledger reset to 0");
    } catch {
      showToast("Failed to reset database");
    }
  });

  // DB Modal listeners
  if (els.openDataModalBtn) {
    els.openDataModalBtn.addEventListener("click", openDbModal);
  }
  els.closeDbModalBtn.addEventListener("click", closeDbModal);
  els.dbModalBackdrop.addEventListener("click", (e) => {
    if (e.target === els.dbModalBackdrop) closeDbModal();
  });
  els.backupNowBtn.addEventListener("click", async () => {
    if (!IS_DESKTOP) return;
    try {
      const res = await window.lcDesktop.backupNow();
      els.dbBackupCountVal.textContent = `${res.info.backupCount} snapshots (auto-daily + pre-reset)`;
      els.dbLastBackupVal.textContent = new Date(res.timestamp).toLocaleString();
      showToast("Manual SQLite & JSON backup created");
    } catch {
      showToast("Backup failed");
    }
  });
  els.openBackupsFolderBtn.addEventListener("click", () => {
    if (IS_DESKTOP) window.lcDesktop.openBackupsFolder();
  });

  if (els.sidebarSignInBtn) {
    els.sidebarSignInBtn.addEventListener("click", () => showAuthSplash("signin"));
  }
  if (els.sidebarSignOutBtn) {
    els.sidebarSignOutBtn.addEventListener("click", performSignOut);
  }

  if (els.cloudSignOutBtn) {
    els.cloudSignOutBtn.addEventListener("click", performSignOut);
  }

  if (els.checkUpdatesBtn) {
    els.checkUpdatesBtn.addEventListener("click", async () => {
      if (!IS_DESKTOP || !window.lcDesktop?.checkForUpdates) return;
      els.checkUpdatesBtn.disabled = true;
      els.checkUpdatesBtn.textContent = "Checking...";
      try {
        const res = await window.lcDesktop.checkForUpdates();
        if (res?.devMode) {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `v${res.version} · ${res.message}`;
          showToast(res.message);
        } else if (res?.ok && res.updateVersion && res.updateVersion !== res.version) {
          showToast(`Downloading Death Note v${res.updateVersion}...`);
        } else if (res?.ok) {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `v${res.version} · Up to date`;
          showToast(`Death Note v${res.version} is up to date`);
        } else if (res?.message) {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = res.message;
          showToast(res.message);
        }
      } catch {
        showToast("Update check failed");
      } finally {
        els.checkUpdatesBtn.disabled = false;
        els.checkUpdatesBtn.textContent = "Check Updates";
      }
    });
  }

  if (els.updateReadyBtn) {
    els.updateReadyBtn.addEventListener("click", () => {
      if (IS_DESKTOP && window.lcDesktop?.installUpdate) {
        window.lcDesktop.installUpdate();
      }
    });
  }

  if (IS_DESKTOP) {
    window.lcDesktop.onTriggerExport(triggerExportJson);
    window.lcDesktop.onBackupDone(() => {
      showToast("Database backup saved");
    });
    if (window.lcDesktop.onUpdateStatus) {
      window.lcDesktop.onUpdateStatus((payload) => {
        if (!payload) return;
        if (payload.status === "available") {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `Downloading v${payload.version}...`;
          showToast(`Update v${payload.version} found — downloading...`);
        } else if (payload.status === "downloading") {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `Downloading update... ${payload.percent}%`;
        } else if (payload.status === "downloaded") {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `v${payload.version} ready to install`;
          if (els.updateReadyBtn) {
            els.updateReadyBtn.textContent = `↻ Install v${payload.version}`;
            els.updateReadyBtn.hidden = false;
          }
          showToast(`Death Note v${payload.version} ready — click Install in header`);
        } else if (payload.status === "up-to-date") {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = `v${payload.version} · Up to date`;
        } else if (payload.status === "error") {
          if (els.dbUpdateStatusVal) els.dbUpdateStatusVal.textContent = payload.message || "Update error";
        }
      });
    }
  }

  // Drawer listeners
  els.closeDrawerBtn.addEventListener("click", closeNotesDrawer);
  els.drawerBackdrop.addEventListener("click", closeNotesDrawer);
  els.drawerSolvedBtn.addEventListener("click", async () => {
    if (!activeDrawerId) return;
    await toggleSolved(activeDrawerId);
  });
  els.drawerReviewBtn.addEventListener("click", async () => {
    if (!activeDrawerId) return;
    await toggleReview(activeDrawerId);
  });
  if (els.drawerConfidenceRow) {
    els.drawerConfidenceRow.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-conf]");
      if (!btn || !activeDrawerId) return;
      await setProblemConfidence(activeDrawerId, btn.dataset.conf);
    });
  }
  [els.noteTime, els.noteSpace, els.notePattern, els.noteBody].forEach((input) => {
    input.addEventListener("input", persistDrawerNote);
  });

  // Mobile sidebar
  els.openSidebarBtn.addEventListener("click", () => {
    els.sidebar.classList.add("open");
    els.sidebarOverlay.classList.add("open");
  });
  [els.closeSidebarBtn, els.sidebarOverlay].forEach((el) => {
    el.addEventListener("click", () => {
      els.sidebar.classList.remove("open");
      els.sidebarOverlay.classList.remove("open");
    });
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (e.key === "/" && activeSection !== "home" && document.activeElement !== els.searchInput && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      e.preventDefault();
      els.searchInput.focus();
    } else if (e.key === "Escape") {
      if (els.themePopover && !els.themePopover.hidden) {
        els.themePopover.hidden = true;
        els.themeBtn.setAttribute("aria-expanded", "false");
      } else if (els.dbModalBackdrop.classList.contains("open")) closeDbModal();
      else if (activeDrawerId) closeNotesDrawer();
    }
  });

  renderAll();
  hydrateFromBackend().then(() => {
    runStartupIntro();
  });
})();
