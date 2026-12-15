(() => {
  const GOALS_2027_META = {
    title: "Goals List (Till April 2027)",
    notionUrl: "https://app.notion.com/p/433b4add4b298148b89cc42d2de9a530",
    objective:
      "Build real engineering depth in Python, backend, and AI without vibe-coding, merge genuine open-source PRs, land a remote AI/backend startup internship, and push 4th-sem SGPA to 8.7–9.0+.",
    rules: [
      {
        title: "One Stack Only",
        text: "Pure Python -> WSL2/Linux + Git -> FastAPI + PostgreSQL + Docker -> AI Engineering (RAG, Evals, Local Inference).",
      },
      {
        title: "Zero Vibe-Coding Rule",
        text: "Write and debug every line yourself from official docs and tracebacks until fundamentals are solid.",
      },
      {
        title: "CGPA Rule",
        text: "Show up 3–4 days/week for internals & labs, sync topics to PYQs, and lock in before midsems & endsems.",
      },
    ],
  };

  const GOALS_2027_CATEGORIES = ["Learn", "Build", "OSS / PR", "Internship / Career", "CGPA / College"];

  const GOALS_2027_SEED = [
    { id: "g27-1", order: 1, category: "CGPA / College", defaultStatus: "Not Started", title: "Grab 4th Sem Syllabus & Last 3–4 Years PYQs", doneCriteria: "Collected all 4th sem subject syllabi + past 3-4 years PYQ papers from seniors/university portal." },
    { id: "g27-2", order: 2, category: "Learn", defaultStatus: "Not Started", title: "Set Up WSL2 (Ubuntu) + Terminal + Python Tooling on LOQ", doneCriteria: "Ubuntu WSL2 + VS Code Remote + Python 3.12+ + Git SSH working cleanly." },
    { id: "g27-3", order: 3, category: "Learn", defaultStatus: "Not Started", title: "Master Git & GitHub Workflow in Terminal (Zero GUI)", doneCriteria: "Can branch, resolve conflicts, rebase, and open clean GitHub PRs via CLI." },
    { id: "g27-4", order: 4, category: "Learn", defaultStatus: "Not Started", title: "Pure Python Deep Dive (No AI Code-Gen)", doneCriteria: "Built CLI scripts from docs using types, OOP, decorators, pathlib, logging & exceptions without AI code-gen." },
    { id: "g27-5", order: 5, category: "CGPA / College", defaultStatus: "Not Started", title: "Map 80/20 Repeating PYQ Topics for Heavy 4th Sem Subjects", doneCriteria: "Created crisp 80/20 PYQ topic maps for the 2 heaviest 4th sem subjects." },
    { id: "g27-6", order: 6, category: "Learn", defaultStatus: "Not Started", title: "Learn Unit Testing with pytest & Debugging Tracebacks", doneCriteria: "Written 10+ pytest unit tests with fixtures/mocking and debugged tracebacks independently." },
    { id: "g27-7", order: 7, category: "Learn", defaultStatus: "Not Started", title: "Learn Relational SQL, PostgreSQL & Schema Design", doneCriteria: "Comfortable writing JOINs, indexes, constraints, and Alembic migrations from scratch." },
    { id: "g27-8", order: 8, category: "Learn", defaultStatus: "Not Started", title: "Learn FastAPI, Pydantic Validation & Async Python", doneCriteria: "Understand FastAPI request lifecycle, Pydantic validation, async/await, and JWT auth." },
    { id: "g27-9", order: 9, category: "Learn", defaultStatus: "Not Started", title: "Learn Docker & Docker Compose Fundamentals", doneCriteria: "Can write clean Dockerfiles and run FastAPI + PostgreSQL together via docker compose." },
    { id: "g27-10", order: 10, category: "Build", defaultStatus: "Not Started", title: "Build Project #1: Production Backend API (Zero Vibe-Coding)", doneCriteria: "FastAPI + Postgres + JWT + Alembic + Docker Compose + 10+ passing pytest tests pushed to GitHub." },
    { id: "g27-11", order: 11, category: "Learn", defaultStatus: "Not Started", title: "Learn Production AI Engineering Patterns (Beyond Notebooks)", doneCriteria: "Understand structured outputs, chunking, vector search, streaming APIs, and retrieval eval metrics." },
    { id: "g27-12", order: 12, category: "Learn", defaultStatus: "Not Started", title: "Learn Local/CUDA Inference Profiling on RTX 3050 6GB", doneCriteria: "Benchmarked VRAM usage, quantization tradeoffs, and tokens/sec in pure Python on RTX 3050." },
    { id: "g27-13", order: 13, category: "Build", defaultStatus: "Not Started", title: "Build Project #2: Codebase RAG + Automated Eval Harness", doneCriteria: "Containerized RAG + eval harness logging hit-rate, p95 latency & token cost with benchmarks in README." },
    { id: "g27-14", order: 14, category: "Learn", defaultStatus: "Not Started", title: "Learn How to Read Multi-File Open-Source Codebases", doneCriteria: "Cloned 2 active Python/AI repos, mapped architecture, and ran full local pytest suites in WSL2." },
    { id: "g27-15", order: 15, category: "OSS / PR", defaultStatus: "Not Started", title: "Submit First 1–2 Genuine Upstream Open-Source PRs", doneCriteria: "Submitted 1-2 genuine upstream PRs (bug fix, edge-case test, or typing fix) with clean tests." },
    { id: "g27-16", order: 16, category: "Build", defaultStatus: "Not Started", title: "Overhaul GitHub Profile + Write 1 Technical LinkedIn Post", doneCriteria: "Pinned both real repos with benchmarks/architecture READMEs; published 1 concise technical teardown on LinkedIn." },
    { id: "g27-17", order: 17, category: "CGPA / College", defaultStatus: "Not Started", title: "Lock 3–4 Days/Week Attendance + Internal Marks System", doneCriteria: "Consistent 3-4 days/wk attendance, all labs/assignments on time, and weekly 3-4 hr PYQ syncs." },
    { id: "g27-18", order: 18, category: "Learn", defaultStatus: "In Progress", title: "Daily LeetCode Consistency (DSA Maintenance & Growth)", doneCriteria: "Consistent daily DSA practice across break and Sem 4 covering Trees, Graphs, DP & core patterns." },
    { id: "g27-19", order: 19, category: "OSS / PR", defaultStatus: "Not Started", title: "Lock 1 Primary Python/AI Open-Source Org (3+ Merged PRs)", doneCriteria: "Committed to 1 active Python/AI OSS org, joined community channels, and merged 3+ real PRs." },
    { id: "g27-20", order: 20, category: "OSS / PR", defaultStatus: "Not Started", title: "Study GSoC, LFX & C4GT Org Lists (For 5th Sem / 2028)", doneCriteria: "Reviewed GSoC 2027 org list (Feb 18) + LFX/C4GT tracks and bookmarked 3-5 Python/AI target orgs for 5th sem/2028." },
    { id: "g27-21", order: 21, category: "Internship / Career", defaultStatus: "Not Started", title: "Build 1-Page ATS Resume + Record 45s Project Demo Looms", doneCriteria: "1-page ATS resume finalized + two 45-sec Loom technical demos ready for founder cold outreach." },
    { id: "g27-22", order: 22, category: "Internship / Career", defaultStatus: "Not Started", title: "Curate List of 40–50 Remote Early-Stage AI/Backend Startups", doneCriteria: "Curated list of 40-50 seed/early AI startups with verified engineering leads/founders & contact links." },
    { id: "g27-23", order: 23, category: "CGPA / College", defaultStatus: "Not Started", title: "Midsem 2-Week Academic Lockdown Sprint", doneCriteria: "Completed 2-week pre-midsem lockdown sprint and scored strongly across all midsem papers." },
    { id: "g27-24", order: 24, category: "OSS / PR", defaultStatus: "Not Started", title: "Reach 5–8 Merged Upstream PRs + Issue Triage in Primary Org", doneCriteria: "Reached 5-8 cumulative merged PRs in primary Python/AI org plus active issue triage/community help." },
    { id: "g27-25", order: 25, category: "Internship / Career", defaultStatus: "Not Started", title: "Execute Cold Outreach Campaign (40+ Founder DMs/Emails)", doneCriteria: "Sent 40+ tailored 4-line founder DMs/emails with Loom demos & proof-of-work links; tracked follow-ups." },
    { id: "g27-26", order: 26, category: "Build", defaultStatus: "Not Started", title: "Ship Weekend Mini-Fix/Integration for Top 3 Target Startups", doneCriteria: "Shipped a weekend mini-integration or public SDK bug fix for top 1-3 dream startups before outreach." },
    { id: "g27-27", order: 27, category: "Internship / Career", defaultStatus: "Not Started", title: "Clear Startup Take-Homes & Interviews -> Sign Summer 2027 Offer", doneCriteria: "Completed startup take-home assignments/interviews and signed a May–Aug 2027 remote internship offer." },
    { id: "g27-28", order: 28, category: "CGPA / College", defaultStatus: "Not Started", title: "Sem 4 Practicals/Vivas + Endsem Lockdown (8.7–9.0+ SGPA Target)", doneCriteria: "Completed all Sem 4 vivas/submissions and executed full PYQ revision for 8.7–9.0+ SGPA endsems." },
  ];

  function safeHttpUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    try {
      const u = new URL(raw);
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
    } catch {
      return "";
    }
  }

  function buildGoals2027List(state) {
    const store = state?.goals2027 || {};
    const statuses = store.statuses || {};
    const links = store.links || {};
    const notes = store.notes || {};
    const custom = Array.isArray(store.custom) ? store.custom : [];

    const seeded = GOALS_2027_SEED.map((g) => ({
      ...g,
      isCustom: false,
      status: statuses[g.id] || g.defaultStatus || "Not Started",
      link: links[g.id] || "",
      note: notes[g.id] || "",
    }));

    const extra = custom
      .filter((g) => g && typeof g === "object" && g.id && g.title)
      .map((g, idx) => ({
        id: String(g.id),
        order: Number(g.order) || GOALS_2027_SEED.length + idx + 1,
        category: GOALS_2027_CATEGORIES.includes(g.category) ? g.category : "Build",
        defaultStatus: "Not Started",
        title: String(g.title),
        doneCriteria: String(g.doneCriteria || ""),
        isCustom: true,
        status: statuses[g.id] || g.status || "Not Started",
        link: links[g.id] || g.link || "",
        note: notes[g.id] || g.note || "",
      }));

    return [...seeded, ...extra].sort((a, b) => a.order - b.order);
  }

  function getGoals2027Stats(state) {
    const items = buildGoals2027List(state);
    const done = items.filter((x) => x.status === "Done").length;
    const inProgress = items.filter((x) => x.status === "In Progress").length;
    const notStarted = items.length - done - inProgress;
    return { total: items.length, done, inProgress, notStarted };
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function isoOffset(daysDelta) {
    const d = new Date();
    d.setDate(d.getDate() + daysDelta);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function weekStartIso() {
    const d = new Date();
    const day = d.getDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day; // Monday start
    d.setDate(d.getDate() + diff);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function fmtStudy(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s === 0) return "0m";
    if (s < 60) return `${s}s`;
    const mins = Math.floor(s / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remM = mins % 60;
    return remM ? `${hrs}h ${remM}m` : `${hrs}h`;
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function computeStudyStats(sessions, today) {
    const wStart = weekStartIso();
    const mPrefix = today.slice(0, 7);
    const yPrefix = today.slice(0, 4);
    let todaySec = 0;
    let weekSec = 0;
    let monthSec = 0;
    let yearSec = 0;
    let totalSec = 0;
    const byDate = {};

    (sessions || []).forEach((item) => {
      const sec = Math.max(0, Number(item.seconds) || 0);
      const dt = String(item.date || "");
      totalSec += sec;
      if (dt) byDate[dt] = (byDate[dt] || 0) + sec;
      if (dt === today) todaySec += sec;
      if (dt >= wStart && dt <= today) weekSec += sec;
      if (dt.startsWith(mPrefix)) monthSec += sec;
      if (dt.startsWith(yPrefix)) yearSec += sec;
    });

    return { todaySec, weekSec, monthSec, yearSec, totalSec, byDate };
  }

  function countHealthTargetsMet(cfg, log) {
    const c = cfg || { mealsTarget: 2, waterTargetL: 3, sleepTargetH: 7.5, exerciseEnabled: true };
    const l = log || { meals: 0, waterL: 0, sleepH: 0, exerciseDone: false };
    let total = 3;
    let met = 0;
    if ((l.meals || 0) >= (c.mealsTarget || 2)) met++;
    if ((l.waterL || 0) >= (c.waterTargetL || 3)) met++;
    if ((l.sleepH || 0) >= (c.sleepTargetH || 7.5)) met++;
    if (c.exerciseEnabled) {
      total++;
      if (l.exerciseDone) met++;
    }
    return { met, total };
  }

  function renderSectionsController(ctx) {
    const {
      getState,
      setState,
      saveLocalMirror,
      saveHttpState,
      getQuery,
      getActiveSection,
      todayStr,
      showToast,
      isDesktop,
      isHttp,
      renderBadges,
      refreshHeaderStats,
      setQuestionTrack,
      toggleSolved,
      openNotesDrawer,
      setSrsEnabled,
      advanceSrsReview,
      setProblemConfidence,
      setTimerSoundEnabled,
      toggleRestDay,
      isProblemDue,
      navigateTo,
      timer,
      cloud,
    } = ctx;

    let dailyBucketFilter = "all";
    let dailyStatusFilter = "all";
    let ltHorizonFilter = "all";
    let ltStatusFilter = "active";
    let g27CatFilter = "all";
    let g27StatusFilter = "all";
    let g27GroupMode = "ordered";
    let g27EditingId = null;
    let activeProjectId = null;
    let activeScratchId = null;
    let lcSkipOffset = 0;
    let lbSortBy = "honor_total";
    let lbSelectedId = null;
    let lbState = { loading: false, fetchedAt: 0, players: [], currentUserId: null, error: "" };
    let chatState = {
      selectedId: null,
      search: "",
      mobileOpen: false,
      inboxLoading: false,
      inboxFetchedAt: 0,
      inboxMap: {},
      pollTimer: null,
      drafts: {},
    };
    let dmState = { buddyId: null, loading: false, messages: [], error: "", sending: false };
    let lbFetchToken = 0;
    let dmFetchToken = 0;
    let healthCfgOpen = false;
    let scratchSaveTimer = null;
    let projectNoteTimer = null;
    let flushPendingScratch = null;
    let flushPendingProjectNotes = null;

    function sync(methodName, ...args) {
      if (typeof refreshHeaderStats === "function") refreshHeaderStats();
      if (isDesktop && window.lcDesktop && typeof window.lcDesktop[methodName] === "function") {
        return window.lcDesktop[methodName](...args)
          .then((updated) => {
            if (updated) setState(updated);
            return updated;
          })
          .catch(() => null);
      }
      if (isHttp && typeof saveHttpState === "function") {
        return saveHttpState();
      }
      return Promise.resolve(null);
    }

    async function patchHealth(logDate, patch) {
      const s = getState();
      const cur = s.healthLogs[logDate] || {
        meals: 0,
        waterL: 0,
        sleepH: 0,
        exerciseDone: false,
        exerciseNote: "",
      };
      const next = {
        ...cur,
        ...patch,
      };
      next.meals = Math.max(0, Math.round(Number(next.meals) || 0));
      next.waterL = Math.max(0, Math.round((Number(next.waterL) || 0) * 100) / 100);
      next.sleepH = Math.max(0, Math.round((Number(next.sleepH) || 0) * 10) / 10);
      s.healthLogs[logDate] = next;
      saveLocalMirror();
      renderBadges();
      await sync("upsertHealthLog", logDate, next);
      renderBadges();
    }

    function pickTodayProblems(s, today) {
      const quota = Math.max(1, Math.min(5, Number(s.dailyLcQuota) || 2));
      const { topics, problems: allProblems } = window.LEETCODE_DATA;
      const problems = s.questionTrack === "250" ? allProblems.filter((p) => p.core250) : allProblems;
      const topicOrder = new Map(topics.map((t, idx) => [t.id, idx]));

      const solvedToday = problems
        .filter((p) => s.solved[String(p.id)] === today)
        .sort((a, b) => a.id - b.id);

      const dueReviews =
        s.srsEnabled !== false && typeof isProblemDue === "function"
          ? problems.filter((p) => isProblemDue(p.id, today)).slice(0, 3)
          : [];

      const candidates = problems
        .filter((p) => !s.solved[String(p.id)])
        .sort((a, b) => {
          const ta = topicOrder.get(a.topicId) ?? 999;
          const tb = topicOrder.get(b.topicId) ?? 999;
          if (ta !== tb) return ta - tb;
          return (a.order ?? a.id) - (b.order ?? b.id);
        });

      const slotsLeft = Math.max(0, quota - solvedToday.length);
      const picked = [];
      if (slotsLeft > 0 && candidates.length > 0) {
        const start = (lcSkipOffset * slotsLeft) % candidates.length;
        for (let i = 0; i < Math.min(slotsLeft, candidates.length); i++) {
          picked.push(candidates[(start + i) % candidates.length]);
        }
      }

      return { quota, solvedToday, dueReviews, upcoming: picked };
    }

    // 0. TODAY (Command Center: Timer + Today's 1-2 LC + Daily Goals + Health Targets)
    function renderToday(sidebarEl, mainEl) {
      const s = getState();
      const today = todayStr();
      const study = computeStudyStats(s.studySessions, today);
      const tState = timer.getStatus();

      const hCfg = s.healthConfig || {
        mealsTarget: 2,
        waterTargetL: 3.0,
        sleepTargetH: 7.5,
        exerciseEnabled: true,
        exerciseLabel: "Workout / Walk",
      };
      const hLog = s.healthLogs?.[today] || {
        meals: 0,
        waterL: 0,
        sleepH: 0,
        exerciseDone: false,
        exerciseNote: "",
      };
      const hScore = countHealthTargetsMet(hCfg, hLog);

      const { quota, solvedToday, dueReviews, upcoming } = pickTodayProblems(s, today);
      const lcTodayMet = Math.min(quota, solvedToday.length);
      const isRestToday = Array.isArray(s.restDates) && s.restDates.includes(today);
      const srsOn = s.srsEnabled !== false;
      const soundOn = s.timerSoundEnabled !== false;

      const daily = s.dailyTasks || [];
      const tonightTasks = daily.filter((t) => t.bucket === "Today" || t.dueDate === today);
      const tonightDone = tonightTasks.filter((t) => t.done).length;

      const checksTotal = 1 + (tonightTasks.length > 0 ? 1 : 0) + 1;
      const checksDone =
        (lcTodayMet >= quota ? 1 : 0) +
        (tonightTasks.length > 0 && tonightDone === tonightTasks.length ? 1 : 0) +
        (hScore.met === hScore.total ? 1 : 0);
      const readyPct = Math.round((checksDone / checksTotal) * 100);

      sidebarEl.innerHTML = "";

      const shownClockSec = tState.mode === "countdown" ? tState.remainingSec : tState.elapsedSec;
      const totalBlockSec = tState.mode === "countdown" ? Math.max(1, tState.presetMin * 60) : 3600;
      const doneFrac =
        tState.mode === "countdown"
          ? Math.min(1, Math.max(0, (totalBlockSec - tState.remainingSec) / totalBlockSec))
          : Math.min(1, (tState.elapsedSec % 3600) / 3600);
      const timerModeLabel =
        tState.mode === "countdown"
          ? tState.presetMin === 5
            ? "5m Break"
            : `${tState.presetMin}m Focus Block`
          : "Open Stopwatch";

      mainEl.innerHTML = `
        <div class="view-meta">
          <h1 class="view-title">Study room</h1>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <button id="todayRestBtn" type="button" class="chip ${isRestToday ? "active" : ""}" style="font-size:11.5px;" title="Use 1 planned rest day per week without breaking your streak">
              ${isRestToday ? "✓ Rest Day Active (1/wk)" : "Take Rest Day (1/wk)"}
            </button>
            <span class="view-count mono">${today} · ${esc(s.username || "Holder")}</span>
          </div>
        </div>

        <section class="today-cockpit-grid">
          <div class="today-col">
            <!-- Study Timer -->
            <div class="cockpit-card timer-shell">
              <div class="cockpit-head" style="flex-wrap:wrap;">
                <div class="cockpit-title">
                  <span id="todayTimerDot" class="timer-dot ${tState.running ? "running" : ""}"></span>
                  <span>Study Timer</span>
                </div>
                <div class="timer-presets">
                  <button type="button" class="chip ${tState.mode === "countdown" && tState.presetMin === 5 ? "active" : ""}" data-tpreset="5" title="5 minute break">5m Break</button>
                  ${[25, 45, 60]
                    .map(
                      (m) =>
                        `<button type="button" class="chip ${tState.mode === "countdown" && tState.presetMin === m ? "active" : ""}" data-tpreset="${m}">${m}m</button>`
                    )
                    .join("")}
                  <button type="button" class="chip ${tState.mode === "stopwatch" ? "active" : ""}" data-tpreset="0">Free</button>
                  <button type="button" id="todayTimerSoundBtn" class="chip ${soundOn ? "active" : ""}" title="${soundOn ? "Mute completion chime" : "Enable completion chime"}" style="padding:4px 8px;">${soundOn ? "🔔" : "🔕"}</button>
                </div>
              </div>
              <div class="cockpit-body">
                <div class="timer-top-row">
                  <div style="display:flex;align-items:center;gap:14px;">
                    <div class="timer-ring-box" aria-hidden="true">
                      <svg class="timer-ring-svg" viewBox="0 0 70 70">
                        <circle class="timer-ring-track" cx="35" cy="35" r="30"></circle>
                        <circle id="todayTimerRingBar" class="timer-ring-bar ${tState.running ? "running" : ""}" cx="35" cy="35" r="30" style="stroke-dashoffset:${188.5 * (1 - doneFrac)}"></circle>
                      </svg>
                      <span id="todayTimerRingPct" class="timer-ring-pct">${tState.mode === "countdown" ? `${Math.round(doneFrac * 100)}%` : "LIVE"}</span>
                    </div>
                    <div>
                      <div id="todayTimerClock" class="timer-display">${fmtClock(shownClockSec)}</div>
                      <div id="todayTimerMeta" class="timer-mode-sub mono">${timerModeLabel} · unsaved ${fmtStudy(tState.sessionSec)}</div>
                    </div>
                  </div>
                  <div class="timer-controls">
                    <button id="todayTimerToggleBtn" type="button" class="btn btn-primary">
                      ${tState.running ? "Pause" : tState.sessionSec > 0 ? "Resume" : "Start"}
                    </button>
                    <button id="todayTimerSaveBtn" type="button" class="btn btn-ghost" title="Save studied time to vault">
                      Log Time
                    </button>
                    <button id="todayTimerResetBtn" type="button" class="btn btn-ghost">Reset</button>
                  </div>
                </div>
                <input id="todayTimerLabel" class="timer-label-input" type="text" maxlength="60" value="${esc(tState.label)}" placeholder="Focusing on... (optional note)" />
                <div class="study-inline-meta mono">
                  <span>Today: <strong>${fmtStudy(study.todaySec)}</strong></span>
                  <span>All Time: <strong>${fmtStudy(study.totalSec)}</strong></span>
                </div>
              </div>
            </div>

            <!-- Today's Daily Goals -->
            <div class="cockpit-card">
              <div class="cockpit-head">
                <div class="cockpit-title">Daily Goals <span class="mono" style="font-size:12px;color:var(--text-muted);font-weight:500;">(${tonightDone}/${tonightTasks.length})</span></div>
                <button type="button" class="link-btn" data-today-link="daily">All →</button>
              </div>
              <div class="cockpit-body">
                <form id="todayQuickGoalForm" style="display:flex;gap:8px;">
                  <input id="todayQuickGoalInput" class="compose-input compose-grow" type="text" placeholder="Add goal for today..." required />
                  <button type="submit" class="btn btn-primary">+ Add</button>
                </form>
                ${
                  tonightTasks.length === 0
                    ? `<div style="font-size:12.5px;color:var(--text-dim);padding:4px 2px;">No goals for today yet.</div>`
                    : `<div class="problem-list" style="border:1px solid var(--border);border-radius:8px;overflow:hidden;">
                        ${tonightTasks
                          .slice(0, 7)
                          .map(
                            (t) => `
                          <div class="task-row ${t.done ? "is-solved" : ""}" style="grid-template-columns:28px 1fr auto;padding:9px 12px;">
                            <button type="button" class="check-btn ${t.done ? "checked" : ""}" data-tdaily-toggle="${esc(t.id)}">${t.done ? "✓" : ""}</button>
                            <div class="prob-main">
                              <span class="task-title">${esc(t.title)}</span>
                              ${t.done ? `<span class="elim-tag">✕ Done</span>` : ""}
                            </div>
                            <span class="prio-pill prio-${esc(t.priority)}">${t.priority === "High" ? "High" : t.priority === "Low" ? "Low" : "Med"}</span>
                          </div>`
                          )
                          .join("")}
                      </div>`
                }
              </div>
            </div>
          </div>

          <div class="today-col">
            <!-- Today's 1-3 LeetCode Targets + Optional Revision -->
            <div class="cockpit-card">
              <div class="cockpit-head" style="flex-wrap:wrap;">
                <div class="cockpit-title">Next LeetCode Targets <span class="mono" style="font-size:12px;color:var(--text-muted);font-weight:500;">(${lcTodayMet}/${quota})</span></div>
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  ${["250", "450"]
                    .map(
                      (tr) =>
                        `<button type="button" class="chip ${(s.questionTrack || "450") === tr ? "active" : ""}" data-today-track="${tr}" style="padding:3px 8px;font-size:11px;">${tr}</button>`
                    )
                    .join("")}
                  <span style="font-size:11px;color:var(--text-dim);margin-left:2px;">Daily:</span>
                  ${[1, 2, 3]
                    .map(
                      (qNum) =>
                        `<button type="button" class="chip ${quota === qNum ? "active" : ""}" data-lc-quota="${qNum}" style="padding:3px 8px;font-size:11px;">${qNum}</button>`
                    )
                    .join("")}
                  <button type="button" id="toggleSrsBtn" class="chip ${srsOn ? "active" : ""}" style="padding:3px 8px;font-size:11px;" title="Toggle optional spaced repetition revision">
                    ${srsOn ? "Rev: On" : "Rev: Off"}
                  </button>
                  <button type="button" class="chip" id="swapTodayLcBtn" style="padding:3px 8px;font-size:11px;" title="Cycle next problems">↻</button>
                </div>
              </div>
              <div class="cockpit-body" style="padding:0;">
                ${
                  srsOn && dueReviews.length > 0
                    ? `<div class="srs-due-block">
                        <div class="srs-due-head mono">Due for Revision (${dueReviews.length})</div>
                        <div class="problem-list">
                          ${dueReviews
                            .map((p) => {
                              const conf = s.problemConfidence?.[String(p.id)] || "";
                              const confBadge = conf === "redo" ? `<span class="conf-pill conf-redo">Redo</span>` : conf === "hint" ? `<span class="conf-pill conf-hint">Hint</span>` : conf === "cold" ? `<span class="conf-pill conf-cold">Cold</span>` : "";
                              return `
                                <div class="problem-row" style="grid-template-columns:46px 1fr auto auto;">
                                  <span class="prob-id">#${p.id}</span>
                                  <div class="prob-main">
                                    <a class="problem-link" href="https://leetcode.com/problems/${esc(p.slug)}/" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a>
                                    ${confBadge}
                                  </div>
                                  <button type="button" class="row-action-btn" data-tlc-note="${p.id}">Note</button>
                                  <button type="button" class="btn btn-ghost srs-rev-btn" data-srs-done="${p.id}">✓ Revised</button>
                                </div>`;
                            })
                            .join("")}
                        </div>
                      </div>`
                    : ""
                }
                <div class="problem-list">
                  ${solvedToday
                    .map(
                      (p) => `
                    <div class="problem-row is-solved" style="grid-template-columns:28px 46px 1fr auto auto;">
                      <button type="button" class="check-btn checked" data-tlc-toggle="${p.id}">✓</button>
                      <span class="prob-id">#${p.id}</span>
                      <div class="prob-main">
                        <a class="problem-link" href="https://leetcode.com/problems/${esc(p.slug)}/" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a>
                        <span class="elim-tag">✕ Done today</span>
                      </div>
                      <span class="diff-pill diff-${p.difficulty}">${p.difficulty}</span>
                      <button type="button" class="row-action-btn ${s.notes?.[String(p.id)] ? "has-note" : ""}" data-tlc-note="${p.id}">+ Note</button>
                    </div>`
                    )
                    .join("")}
                  ${upcoming
                    .map(
                      (p) => `
                    <div class="problem-row" style="grid-template-columns:28px 46px 1fr auto auto;">
                      <button type="button" class="check-btn" data-tlc-toggle="${p.id}" title="Mark solved"></button>
                      <span class="prob-id">#${p.id}</span>
                      <div class="prob-main">
                        <a class="problem-link" href="https://leetcode.com/problems/${esc(p.slug)}/" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a>
                        <span class="prob-topic-tag">${esc((p.topic || "").replace(/^\d+\.\s*/, ""))}</span>
                      </div>
                      <span class="diff-pill diff-${p.difficulty}">${p.difficulty}</span>
                      <button type="button" class="row-action-btn ${s.notes?.[String(p.id)] ? "has-note" : ""}" data-tlc-note="${p.id}">+ Note</button>
                    </div>`
                    )
                    .join("")}
                  ${
                    solvedToday.length === 0 && upcoming.length === 0
                      ? `<div class="empty-state" style="padding:20px;"><p>All ${s.questionTrack === "250" ? "250" : "450"} LeetCode targets completed!</p></div>`
                      : ""
                  }
                </div>
              </div>
            </div>

            <!-- Today's Health Targets -->
            <div class="cockpit-card">
              <div class="cockpit-head">
                <div class="cockpit-title">Today's Health <span class="mono" style="font-size:12px;color:var(--text-muted);font-weight:500;">(${hScore.met}/${hScore.total})</span></div>
                <button type="button" class="link-btn" data-today-link="health">Targets →</button>
              </div>
              <div class="cockpit-body">
                <div class="health-quick-list">
                  <div class="health-quick-row ${hLog.meals >= hCfg.mealsTarget ? "met" : ""}">
                    <div>
                      <div style="font-weight:600;font-size:13px;">Meals</div>
                      <div class="mono" style="font-size:11.5px;color:var(--text-muted);">${hLog.meals} / ${hCfg.mealsTarget}</div>
                    </div>
                    <div class="bar-track"><div class="bar-fill ${hLog.meals >= hCfg.mealsTarget ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (hLog.meals / Math.max(1, hCfg.mealsTarget)) * 100)}%"></div></div>
                    <div class="health-stepper">
                      <button type="button" class="step-btn" data-th-meal="-1">-1</button>
                      <button type="button" class="step-btn" data-th-meal="1">+1</button>
                    </div>
                  </div>

                  <div class="health-quick-row ${hLog.waterL >= hCfg.waterTargetL ? "met" : ""}">
                    <div>
                      <div style="font-weight:600;font-size:13px;">Water</div>
                      <div class="mono" style="font-size:11.5px;color:var(--text-muted);">${hLog.waterL.toFixed(1)}L / ${hCfg.waterTargetL}L</div>
                    </div>
                    <div class="bar-track"><div class="bar-fill ${hLog.waterL >= hCfg.waterTargetL ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (hLog.waterL / Math.max(0.5, hCfg.waterTargetL)) * 100)}%"></div></div>
                    <div class="health-stepper">
                      <button type="button" class="step-btn" data-th-water="-0.25">-</button>
                      <button type="button" class="step-btn" data-th-water="0.5">+0.5L</button>
                    </div>
                  </div>

                  <div class="health-quick-row ${hLog.sleepH >= hCfg.sleepTargetH ? "met" : ""}">
                    <div>
                      <div style="font-weight:600;font-size:13px;">Sleep</div>
                      <div class="mono" style="font-size:11.5px;color:var(--text-muted);">${hLog.sleepH}h / ${hCfg.sleepTargetH}h</div>
                    </div>
                    <div class="bar-track"><div class="bar-fill ${hLog.sleepH >= hCfg.sleepTargetH ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (hLog.sleepH / Math.max(1, hCfg.sleepTargetH)) * 100)}%"></div></div>
                    <div class="health-stepper">
                      <button type="button" class="step-btn" data-th-sleep="-0.5">-0.5h</button>
                      <button type="button" class="step-btn" data-th-sleep="0.5">+0.5h</button>
                    </div>
                  </div>

                  ${
                    hCfg.exerciseEnabled
                      ? `<div class="health-quick-row ${hLog.exerciseDone ? "met" : ""}">
                          <div>
                            <div style="font-weight:600;font-size:13px;">Exercise</div>
                            <div style="font-size:11px;color:var(--text-muted);">${esc(hCfg.exerciseLabel || "Optional")}</div>
                          </div>
                          <div style="font-size:12px;color:${hLog.exerciseDone ? "var(--easy)" : "var(--text-dim)"};">
                            ${hLog.exerciseDone ? "Completed today" : "Optional target"}
                          </div>
                          <button type="button" class="step-btn" id="todayExToggleBtn">${hLog.exerciseDone ? "✓ Done" : "Mark Done"}</button>
                        </div>`
                      : ""
                  }
                </div>
              </div>
            </div>
          </div>
        </section>
      `;

      // Rest Day, Chime & Revision toggles
      const restBtn = mainEl.querySelector("#todayRestBtn");
      if (restBtn) {
        restBtn.addEventListener("click", async () => {
          if (typeof toggleRestDay === "function") await toggleRestDay(today);
        });
      }
      const soundBtn = mainEl.querySelector("#todayTimerSoundBtn");
      if (soundBtn) {
        soundBtn.addEventListener("click", async () => {
          if (typeof setTimerSoundEnabled === "function") {
            await setTimerSoundEnabled(!(getState().timerSoundEnabled !== false));
            renderToday(sidebarEl, mainEl);
          }
        });
      }
      const srsBtn = mainEl.querySelector("#toggleSrsBtn");
      if (srsBtn) {
        srsBtn.addEventListener("click", async () => {
          if (typeof setSrsEnabled === "function") {
            await setSrsEnabled(!(getState().srsEnabled !== false));
          }
        });
      }
      mainEl.querySelectorAll("[data-srs-done]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (typeof advanceSrsReview === "function") {
            await advanceSrsReview(Number(btn.dataset.srsDone));
          }
        });
      });

      // Timer controls
      mainEl.querySelectorAll("[data-tpreset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          timer.setPreset(Number(btn.dataset.tpreset));
          renderToday(sidebarEl, mainEl);
        });
      });
      mainEl.querySelector("#todayTimerToggleBtn").addEventListener("click", () => {
        if (timer.getStatus().running) timer.pause();
        else timer.start();
        renderToday(sidebarEl, mainEl);
      });
      mainEl.querySelector("#todayTimerResetBtn").addEventListener("click", () => {
        timer.reset();
        renderToday(sidebarEl, mainEl);
      });
      mainEl.querySelector("#todayTimerSaveBtn").addEventListener("click", async () => {
        const saved = await timer.saveCurrentSession();
        if (saved) renderToday(sidebarEl, mainEl);
      });
      mainEl.querySelector("#todayTimerLabel").addEventListener("input", (e) => {
        timer.setLabel(e.target.value);
      });

      // Today's LC track (250/450), quota & actions
      mainEl.querySelectorAll("[data-today-track]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          lcSkipOffset = 0;
          if (typeof setQuestionTrack === "function") {
            await setQuestionTrack(btn.dataset.todayTrack);
          }
        });
      });
      mainEl.querySelectorAll("[data-lc-quota]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const q = Number(btn.dataset.lcQuota);
          const cur = getState();
          cur.dailyLcQuota = q;
          lcSkipOffset = 0;
          saveLocalMirror();
          renderToday(sidebarEl, mainEl);
          await sync("setDailyLcQuota", q);
        });
      });
      mainEl.querySelector("#swapTodayLcBtn").addEventListener("click", () => {
        lcSkipOffset++;
        renderToday(sidebarEl, mainEl);
      });
      mainEl.querySelectorAll("[data-tlc-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await toggleSolved(Number(btn.dataset.tlcToggle));
        });
      });
      mainEl.querySelectorAll("[data-tlc-note]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openNotesDrawer(Number(btn.dataset.tlcNote));
        });
      });

      // Today's Quick Daily Goal
      mainEl.querySelector("#todayQuickGoalForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = mainEl.querySelector("#todayQuickGoalInput");
        const title = input.value.trim();
        if (!title) return;
        const cur = getState();
        const task = {
          id: uid("dt"),
          title,
          bucket: "Today",
          priority: "Normal",
          dueDate: today,
          done: false,
          doneDate: "",
          createdAt: new Date().toISOString(),
        };
        cur.dailyTasks.unshift(task);
        saveLocalMirror();
        renderBadges();
        renderToday(sidebarEl, mainEl);
        await sync("upsertDailyTask", task);
        renderBadges();
      });
      mainEl.querySelectorAll("[data-tdaily-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cur = getState();
          const t = cur.dailyTasks.find((x) => x.id === btn.dataset.tdailyToggle);
          if (!t) return;
          t.done = !t.done;
          t.doneDate = t.done ? todayStr() : "";
          saveLocalMirror();
          renderBadges();
          renderToday(sidebarEl, mainEl);
          await sync("upsertDailyTask", t);
          renderBadges();
        });
      });

      // Today's Quick Health
      mainEl.querySelectorAll("[data-th-meal]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curMeals = getState().healthLogs?.[today]?.meals || 0;
          await patchHealth(today, { meals: curMeals + Number(btn.dataset.thMeal) });
          renderToday(sidebarEl, mainEl);
        });
      });
      mainEl.querySelectorAll("[data-th-water]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curWater = getState().healthLogs?.[today]?.waterL || 0;
          await patchHealth(today, { waterL: curWater + Number(btn.dataset.thWater) });
          renderToday(sidebarEl, mainEl);
        });
      });
      mainEl.querySelectorAll("[data-th-sleep]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curSleep = getState().healthLogs?.[today]?.sleepH || 0;
          await patchHealth(today, { sleepH: curSleep + Number(btn.dataset.thSleep) });
          renderToday(sidebarEl, mainEl);
        });
      });
      const exBtn = mainEl.querySelector("#todayExToggleBtn");
      if (exBtn) {
        exBtn.addEventListener("click", async () => {
          const curEx = Boolean(getState().healthLogs?.[today]?.exerciseDone);
          await patchHealth(today, { exerciseDone: !curEx });
          renderToday(sidebarEl, mainEl);
        });
      }

      mainEl.querySelectorAll("[data-today-link]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.todayLink));
      });
    }

    // 1. DASHBOARD (Study Charts, Overall Improvements & Analytics)
    function renderDashboardView(sidebarEl, mainEl) {
      const s = getState();
      const today = todayStr();
      const { topics: lcTopics, problems: allLcProblems } = window.LEETCODE_DATA;
      const trackLabel = s.questionTrack === "250" ? "Core 250" : "Full 450";
      const lcProblems = s.questionTrack === "250" ? allLcProblems.filter((p) => p.core250) : allLcProblems;

      const lcDone = lcProblems.filter((p) => Boolean(s.solved[String(p.id)])).length;
      const lcPct = lcProblems.length ? Math.round((lcDone / lcProblems.length) * 100) : 0;

      const daily = s.dailyTasks || [];
      const dailyDone = daily.filter((t) => t.done).length;
      const dailyPct = daily.length ? Math.round((dailyDone / daily.length) * 100) : 0;

      const ltGoals = s.longTermGoals || [];
      const ltDone = ltGoals.filter((g) => g.done).length;
      const ltPct = ltGoals.length ? Math.round((ltDone / ltGoals.length) * 100) : 0;

      const projects = s.projects || [];
      const pTasks = s.projectTasks || [];
      const pTasksDone = pTasks.filter((t) => t.done).length;

      const hCfg = s.healthConfig || { mealsTarget: 2, waterTargetL: 3, sleepTargetH: 7.5, exerciseEnabled: true };
      const hToday = countHealthTargetsMet(hCfg, s.healthLogs?.[today]);

      const study = computeStudyStats(s.studySessions, today);

      const overallDone = lcDone + dailyDone + ltDone + pTasksDone;
      const overallTotal = lcProblems.length + daily.length + ltGoals.length + pTasks.length;
      const overallPct = overallTotal ? Math.round((overallDone / overallTotal) * 100) : 0;

      // 84-day activity heatmap across LeetCode, Daily Goals, Long-Term, Projects & Study Sessions
      const dayCounts = {};
      const addDate = (d) => {
        if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
          dayCounts[d] = (dayCounts[d] || 0) + 1;
        }
      };
      Object.values(s.solved || {}).forEach(addDate);
      daily.forEach((t) => t.done && addDate(t.doneDate));
      ltGoals.forEach((g) => g.done && addDate(g.doneDate));
      pTasks.forEach((t) => t.done && addDate(t.doneDate));
      (s.studySessions || []).forEach((ss) => addDate(ss.date));

      const cells = [];
      let streak = 0;
      let streakBroken = false;
      let activeDays = 0;
      for (let i = 0; i < 84; i++) {
        const iso = isoOffset(-i);
        const cnt = dayCounts[iso] || 0;
        if (cnt > 0) activeDays++;
        if (i === 0) {
          if (cnt > 0) streak = 1;
        } else if (!streakBroken) {
          if (cnt > 0) streak++;
          else if (streak > 0) streakBroken = true;
        }
        const level = cnt === 0 ? 0 : cnt === 1 ? 1 : cnt <= 3 ? 2 : cnt <= 6 ? 3 : 4;
        cells.unshift({ iso, cnt, level });
      }

      // 14-day study bar chart data
      const barDays = [];
      let maxStudyDay = 1800; // minimum 30m scale so tiny sessions remain proportional
      for (let i = 13; i >= 0; i--) {
        const iso = isoOffset(-i);
        const sec = study.byDate[iso] || 0;
        if (sec > maxStudyDay) maxStudyDay = sec;
        barDays.push({ iso, label: iso.slice(5), sec });
      }

      // Upcoming long-term deadlines
      const activeLongTerm = ltGoals
        .filter((g) => !g.done)
        .slice()
        .sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"));

      sidebarEl.innerHTML = "";

      mainEl.innerHTML = `
        <div class="view-meta">
          <h1 class="view-title">Analytics</h1>
          <span class="view-count mono">${esc(s.username || "Holder")} · ${fmtStudy(study.totalSec)} studied</span>
        </div>

        <section class="study-kpi-5">
          <div class="dash-kpi-card" style="cursor:default;">
            <span class="dash-kpi-label">Today Studied</span>
            <div class="dash-kpi-val mono">${fmtStudy(study.todaySec)}</div>
          </div>
          <div class="dash-kpi-card" style="cursor:default;">
            <span class="dash-kpi-label">This Week</span>
            <div class="dash-kpi-val mono">${fmtStudy(study.weekSec)}</div>
          </div>
          <div class="dash-kpi-card" style="cursor:default;">
            <span class="dash-kpi-label">This Month</span>
            <div class="dash-kpi-val mono">${fmtStudy(study.monthSec)}</div>
          </div>
          <div class="dash-kpi-card" style="cursor:default;">
            <span class="dash-kpi-label">This Year</span>
            <div class="dash-kpi-val mono">${fmtStudy(study.yearSec)}</div>
          </div>
          <div class="dash-kpi-card" style="cursor:default;">
            <span class="dash-kpi-label">All Time</span>
            <div class="dash-kpi-val mono">${fmtStudy(study.totalSec)}</div>
          </div>
        </section>

        <section class="topic-section corner-ornate">
          <div class="topic-section-header" style="cursor:default;">
            <div class="topic-section-title"><span>Study Time · Last 14 Days</span></div>
            <div class="topic-section-meta mono"><span>${(s.studySessions || []).length} logged blocks</span></div>
          </div>
          <div class="study-bars-chart">
            ${barDays
              .map((b) => {
                const pct = Math.round((b.sec / maxStudyDay) * 100);
                return `
                  <div class="study-bar-col" title="${b.iso}: ${fmtStudy(b.sec)}">
                    <div class="study-bar-track">
                      <div class="study-bar-fill" style="height:${b.sec > 0 ? Math.max(8, pct) : 0}%"></div>
                    </div>
                    <span class="study-bar-day">${b.label.slice(3)}</span>
                  </div>`;
              })
              .join("")}
          </div>
        </section>

        <section class="dash-kpi-grid">
          <button class="dash-kpi-card corner-ornate" data-dash-go="leetcode" type="button">
            <div class="dash-kpi-top">
              <span class="dash-kpi-label">LeetCode · ${trackLabel}</span>
              <span class="dash-kpi-pct mono">${lcPct}%</span>
            </div>
            <div class="dash-kpi-val mono">${lcDone}<span> / ${lcProblems.length}</span></div>
            <div class="bar-track"><div class="bar-fill easy-bg" style="width:${lcPct}%"></div></div>
          </button>

          <button class="dash-kpi-card corner-ornate" data-dash-go="daily" type="button">
            <div class="dash-kpi-top">
              <span class="dash-kpi-label">Daily Goals</span>
              <span class="dash-kpi-pct mono">${dailyPct}%</span>
            </div>
            <div class="dash-kpi-val mono">${dailyDone}<span> / ${daily.length}</span></div>
            <div class="bar-track"><div class="bar-fill hard-bg" style="width:${dailyPct}%"></div></div>
          </button>

          <button class="dash-kpi-card corner-ornate" data-dash-go="longterm" type="button">
            <div class="dash-kpi-top">
              <span class="dash-kpi-label">Long-Term</span>
              <span class="dash-kpi-pct mono">${ltPct}%</span>
            </div>
            <div class="dash-kpi-val mono">${ltDone}<span> / ${ltGoals.length}</span></div>
            <div class="bar-track"><div class="bar-fill medium-bg" style="width:${ltPct}%"></div></div>
          </button>

          <button class="dash-kpi-card corner-ornate" data-dash-go="health" type="button">
            <div class="dash-kpi-top">
              <span class="dash-kpi-label">Health Today</span>
              <span class="dash-kpi-pct mono">${hToday.met}/${hToday.total}</span>
            </div>
            <div class="dash-kpi-val mono">${Math.round((hToday.met / hToday.total) * 100)}<span>% met</span></div>
            <div class="bar-track"><div class="bar-fill easy-bg" style="width:${(hToday.met / hToday.total) * 100}%"></div></div>
          </button>
        </section>

        <section class="topic-section corner-ornate">
          <div class="topic-section-header" style="cursor:default;">
            <div class="topic-section-title"><span>Blood Ink Activity (Last 12 Weeks)</span></div>
            <div class="topic-section-meta mono"><span>${activeDays} active days · ${streak}d streak</span></div>
          </div>
          <div class="heatmap-wrap">
            <div class="heatmap-grid">
              ${cells
                .map((c) => `<div class="hm-cell hm-l${c.level}" title="${c.iso}: ${c.cnt} actions"></div>`)
                .join("")}
            </div>
          </div>
        </section>

        <section class="dash-two-col">
          <div class="topic-section">
            <div class="topic-section-header" style="cursor:default;">
              <div class="topic-section-title"><span>LeetCode Chapter Mastery (${trackLabel})</span></div>
              <div class="topic-section-meta mono"><span>${lcDone}/${lcProblems.length}</span></div>
            </div>
            <div class="dash-bars-list">
              ${lcTopics
                .map((t) => {
                  const items = lcProblems.filter((p) => p.topicId === t.id);
                  const d = items.filter((p) => Boolean(s.solved[String(p.id)])).length;
                  const p = Math.round((d / items.length) * 100);
                  return `
                    <button class="dash-bar-row" data-dash-lc-topic="${t.id}" type="button">
                      <div class="dash-bar-meta">
                        <span>${esc(t.name)}</span>
                        <span class="mono">${d}/${items.length} (${p}%)</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill ${p === 100 ? "easy-bg" : "hard-bg"}" style="width:${p}%"></div></div>
                    </button>`;
                })
                .join("")}
            </div>
          </div>

          <div class="dash-right-stack">
            <div class="topic-section">
              <div class="topic-section-header" style="cursor:default;">
                <div class="topic-section-title"><span>Upcoming Long-Term Deadlines</span></div>
                <span class="topic-section-meta mono">${activeLongTerm.length} open</span>
              </div>
              <div class="problem-list">
                ${
                  activeLongTerm.length === 0
                    ? `<div class="empty-state" style="padding:20px;"><p>No active long-term deadlines.</p></div>`
                    : activeLongTerm
                        .slice(0, 6)
                        .map(
                          (g) => `
                        <div class="dash-recent-row">
                          <span class="horizon-pill">${esc(g.horizon)}</span>
                          <span class="dash-recent-name">${esc(g.title)}</span>
                          <span class="deadline-pill">${esc(g.deadline || "No date")}</span>
                        </div>`
                        )
                        .join("")
                }
              </div>
            </div>

            <div class="topic-section">
              <div class="topic-section-header" style="cursor:default;">
                <div class="topic-section-title"><span>Recent Study Sessions</span></div>
              </div>
              <div class="problem-list">
                ${
                  (s.studySessions || []).length === 0
                    ? `<div class="empty-state" style="padding:20px;"><p>Use the Study Timer in Today to log study blocks.</p></div>`
                    : (s.studySessions || [])
                        .slice(0, 6)
                        .map(
                          (ss) => `
                        <div class="dash-recent-row">
                          <span class="elim-tag">${fmtStudy(ss.seconds)}</span>
                          <span class="dash-recent-name">${esc(ss.label || "Focus Session")}</span>
                          <span class="bucket-tag">${esc(ss.date)}</span>
                        </div>`
                        )
                        .join("")
                }
              </div>
            </div>
          </div>
        </section>
      `;

      mainEl.querySelectorAll("[data-dash-go]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.dashGo));
      });
      mainEl.querySelectorAll("[data-dash-lc-topic]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo("leetcode", { topicId: btn.dataset.dashLcTopic }));
      });
    }

    // 2. DAILY GOALS (renamed from Hit List)
    function renderDaily(sidebarEl, mainEl) {
      const s = getState();
      const tasks = s.dailyTasks || [];
      const q = getQuery().trim().toLowerCase();

      const counts = {
        all: tasks.length,
        Today: tasks.filter((t) => t.bucket === "Today").length,
        Upcoming: tasks.filter((t) => t.bucket === "Upcoming").length,
        Backlog: tasks.filter((t) => t.bucket === "Backlog").length,
        done: tasks.filter((t) => t.done).length,
      };

      const bucketLabels = {
        all: "All Daily Goals",
        Today: "Today",
        Upcoming: "Upcoming",
        Backlog: "Later",
      };

      sidebarEl.innerHTML = "";

      const filtered = tasks.filter((t) => {
        if (dailyBucketFilter !== "all" && t.bucket !== dailyBucketFilter) return false;
        if (dailyStatusFilter === "alive" && t.done) return false;
        if (dailyStatusFilter === "done" && !t.done) return false;
        if (q && !`${t.title} ${t.bucket} ${t.priority}`.toLowerCase().includes(q)) return false;
        return true;
      });

      mainEl.innerHTML = `
        <form id="dailyCreateForm" class="compose-card">
          <input id="dailyTitleInput" class="compose-input compose-grow" type="text" placeholder="Add a daily goal..." required />
          <select id="dailyBucketInput" class="compose-select">
            <option value="Today" ${dailyBucketFilter === "Today" || dailyBucketFilter === "all" ? "selected" : ""}>Today</option>
            <option value="Upcoming" ${dailyBucketFilter === "Upcoming" ? "selected" : ""}>Upcoming</option>
            <option value="Backlog" ${dailyBucketFilter === "Backlog" ? "selected" : ""}>Later</option>
          </select>
          <select id="dailyPrioInput" class="compose-select">
            <option value="High">High</option>
            <option value="Normal" selected>Medium</option>
            <option value="Low">Low</option>
          </select>
          <input id="dailyDueInput" class="compose-input" type="date" title="Target date" />
          <button type="submit" class="btn btn-primary">+ Add Goal</button>
        </form>

        <section class="filters-bar">
          <div class="filter-group">
            ${["all", "Today", "Upcoming", "Backlog"]
              .map(
                (b) =>
                  `<button class="chip ${dailyBucketFilter === b ? "active" : ""}" data-daily-bucket="${b}">${b === "all" ? "All" : bucketLabels[b]} (${counts[b]})</button>`
              )
              .join("")}
          </div>
          <div class="filter-group">
            <button class="chip ${dailyStatusFilter === "all" ? "active" : ""}" data-dstatus="all">Any</button>
            <button class="chip ${dailyStatusFilter === "alive" ? "active" : ""}" data-dstatus="alive">Open (${counts.all - counts.done})</button>
            <button class="chip ${dailyStatusFilter === "done" ? "active" : ""}" data-dstatus="done">Done (${counts.done})</button>
          </div>
        </section>

        <div class="view-meta">
          <h1 class="view-title">${dailyBucketFilter === "all" ? "Daily Goals" : bucketLabels[dailyBucketFilter]}</h1>
          <span class="view-count mono">${filtered.length} entr${filtered.length === 1 ? "y" : "ies"}</span>
        </div>

        <section class="topic-section">
          ${
            filtered.length === 0
              ? `<div class="empty-state"><p><strong>No daily goals in this filter.</strong></p><p>Add one above to start tracking.</p></div>`
              : `<div class="problem-list">
                  ${filtered
                    .map(
                      (t) => `
                    <div class="task-row ${t.done ? "is-solved" : ""}" data-task-id="${esc(t.id)}">
                      <button class="check-btn ${t.done ? "checked" : ""}" data-daily-toggle="${esc(t.id)}" aria-label="Toggle ${esc(t.title)}">
                        ${t.done ? "✓" : ""}
                      </button>
                      <div class="prob-main">
                        <span class="task-title">${esc(t.title)}</span>
                        ${t.done ? `<span class="elim-tag">✕ ${esc(t.doneDate || "Done")}</span>` : ""}
                      </div>
                      ${t.dueDate ? `<span class="mono" style="font-size:11.5px;color:var(--text-muted)">${esc(t.dueDate)}</span>` : `<span></span>`}
                      <span class="bucket-tag">${esc(bucketLabels[t.bucket] || t.bucket)}</span>
                      <span class="prio-pill prio-${esc(t.priority)}">${t.priority === "High" ? "High" : t.priority === "Low" ? "Low" : "Medium"}</span>
                      <button class="icon-del-btn" data-daily-del="${esc(t.id)}" title="Delete">✕</button>
                    </div>`
                    )
                    .join("")}
                </div>`
          }
        </section>
      `;

      mainEl.querySelector("#dailyCreateForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = mainEl.querySelector("#dailyTitleInput").value.trim();
        if (!title) return;
        const cur = getState();
        const task = {
          id: uid("dt"),
          title,
          bucket: mainEl.querySelector("#dailyBucketInput").value,
          priority: mainEl.querySelector("#dailyPrioInput").value,
          dueDate: mainEl.querySelector("#dailyDueInput").value,
          done: false,
          doneDate: "",
          createdAt: new Date().toISOString(),
        };
        cur.dailyTasks.unshift(task);
        saveLocalMirror();
        renderBadges();
        renderDaily(sidebarEl, mainEl);
        await sync("upsertDailyTask", task);
        renderBadges();
      });

      mainEl.querySelectorAll("[data-daily-bucket]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dailyBucketFilter = btn.dataset.dailyBucket;
          renderDaily(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-dstatus]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dailyStatusFilter = btn.dataset.dstatus;
          renderDaily(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-daily-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cur = getState();
          const t = cur.dailyTasks.find((x) => x.id === btn.dataset.dailyToggle);
          if (!t) return;
          t.done = !t.done;
          t.doneDate = t.done ? todayStr() : "";
          saveLocalMirror();
          renderBadges();
          renderDaily(sidebarEl, mainEl);
          await sync("upsertDailyTask", t);
          renderBadges();
        });
      });

      mainEl.querySelectorAll("[data-daily-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.dailyDel;
          const cur = getState();
          cur.dailyTasks = cur.dailyTasks.filter((x) => x.id !== id);
          saveLocalMirror();
          renderBadges();
          renderDaily(sidebarEl, mainEl);
          await sync("deleteDailyTask", id);
          renderBadges();
        });
      });
    }

    // 3. LONG-TERM GOALS (Weekly / Monthly / 6 Months / 1 Year + Custom Deadlines)
    function renderLongTerm(sidebarEl, mainEl) {
      const s = getState();
      const goals = s.longTermGoals || [];
      const today = todayStr();
      const q = getQuery().trim().toLowerCase();

      const horizons = ["all", "Weekly", "Monthly", "6 Months", "1 Year", "Custom"];
      const doneTotal = goals.filter((g) => g.done).length;

      sidebarEl.innerHTML = "";

      const defaultDeadlineForHorizon = (h) => {
        if (h === "Weekly") return isoOffset(7);
        if (h === "Monthly") return isoOffset(30);
        if (h === "6 Months") return isoOffset(180);
        if (h === "1 Year") return isoOffset(365);
        return isoOffset(14);
      };

      const filtered = goals
        .filter((g) => {
          if (ltHorizonFilter !== "all" && g.horizon !== ltHorizonFilter) return false;
          if (ltStatusFilter === "active" && g.done) return false;
          if (ltStatusFilter === "done" && !g.done) return false;
          if (q && !`${g.title} ${g.horizon} ${g.notes}`.toLowerCase().includes(q)) return false;
          return true;
        })
        .slice()
        .sort((a, b) => {
          if (a.done !== b.done) return a.done ? 1 : -1;
          return (a.deadline || "9999").localeCompare(b.deadline || "9999");
        });

      const formatDeadlineBadge = (g) => {
        if (g.done) return `<span class="deadline-pill">Sealed ${esc(g.doneDate || "Done")}</span>`;
        if (!g.deadline) return `<span class="deadline-pill">No deadline</span>`;
        const ms = new Date(`${g.deadline}T00:00:00`) - new Date(`${today}T00:00:00`);
        const days = Math.round(ms / 86400000);
        if (days < 0) return `<span class="deadline-pill overdue">Overdue ${Math.abs(days)}d (${g.deadline})</span>`;
        if (days === 0) return `<span class="deadline-pill urgent">Due today</span>`;
        if (days <= 7) return `<span class="deadline-pill urgent">${days}d left · ${g.deadline}</span>`;
        return `<span class="deadline-pill">${days}d left · ${g.deadline}</span>`;
      };

      const initialHorizon = ltHorizonFilter === "all" ? "Monthly" : ltHorizonFilter;

      mainEl.innerHTML = `
        <form id="ltCreateForm" class="compose-card">
          <input id="ltTitleInput" class="compose-input compose-grow" type="text" placeholder="Create a long-term goal (e.g. Finish DP, Ship v2, Reach 70kg)..." required />
          <select id="ltHorizonInput" class="compose-select">
            ${["Weekly", "Monthly", "6 Months", "1 Year", "Custom"]
              .map((h) => `<option value="${h}" ${initialHorizon === h ? "selected" : ""}>${h}</option>`)
              .join("")}
          </select>
          <input id="ltDeadlineInput" class="compose-input" type="date" value="${defaultDeadlineForHorizon(initialHorizon)}" title="Custom deadline" />
          <input id="ltTargetInput" class="compose-input" type="number" min="1" max="1000" value="1" style="width:84px;" title="Milestone steps (optional, 1 = single goal)" />
          <button type="submit" class="btn btn-primary">+ Create Goal</button>
        </form>

        <section class="filters-bar">
          <div class="filter-group">
            ${horizons
              .map(
                (h) =>
                  `<button class="chip ${ltHorizonFilter === h ? "active" : ""}" data-lt-hor="${h}">${h === "all" ? "All Horizons" : h}</button>`
              )
              .join("")}
          </div>
          <div class="filter-group">
            <button class="chip ${ltStatusFilter === "active" ? "active" : ""}" data-lt-status="active">Active (${goals.length - doneTotal})</button>
            <button class="chip ${ltStatusFilter === "done" ? "active" : ""}" data-lt-status="done">Completed (${doneTotal})</button>
            <button class="chip ${ltStatusFilter === "all" ? "active" : ""}" data-lt-status="all">All (${goals.length})</button>
          </div>
        </section>

        <div class="view-meta">
          <h1 class="view-title">Long-Term Goals · Deadlines</h1>
          <span class="view-count mono">${filtered.length} goal${filtered.length === 1 ? "" : "s"}</span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state"><p><strong>No long-term goals yet.</strong></p><p>Pick Weekly, Monthly, 6 Months, 1 Year, or any Custom deadline above.</p></div>`
            : `<section class="lt-grid">
                ${filtered
                  .map((g) => {
                    const target = Math.max(1, Number(g.progressTarget) || 1);
                    const cur = Math.min(target, Math.max(0, Number(g.progressCur) || 0));
                    const pct = Math.round((cur / target) * 100);
                    return `
                      <article class="lt-card ${g.done ? "done" : ""}">
                        <div class="lt-card-head">
                          <div class="lt-title-wrap">
                            <button type="button" class="check-btn ${g.done ? "checked" : ""}" data-lt-toggle="${esc(g.id)}">${g.done ? "✓" : ""}</button>
                            <span class="lt-title">${esc(g.title)}</span>
                          </div>
                          <button type="button" class="icon-del-btn" data-lt-del="${esc(g.id)}" title="Burn goal">✕</button>
                        </div>
                        <div class="lt-badges">
                          <span class="horizon-pill">${esc(g.horizon)}</span>
                          ${formatDeadlineBadge(g)}
                        </div>
                        ${
                          target > 1
                            ? `<div>
                                <div class="diff-bar-head" style="margin-bottom:5px;">
                                  <span style="font-size:12px;color:var(--text-muted);">Milestones</span>
                                  <span class="mono" style="font-size:12px;">${cur} / ${target} (${pct}%)</span>
                                </div>
                                <div class="bar-track" style="margin-bottom:8px;"><div class="bar-fill ${g.done ? "easy-bg" : "medium-bg"}" style="width:${pct}%"></div></div>
                                <div class="health-stepper">
                                  <button type="button" class="step-btn" data-lt-step="${esc(g.id)}" data-delta="-1">-1</button>
                                  <button type="button" class="step-btn" data-lt-step="${esc(g.id)}" data-delta="1">+1 Step</button>
                                </div>
                              </div>`
                            : ""
                        }
                      </article>`;
                  })
                  .join("")}
              </section>`
        }
      `;

      const horizonSel = mainEl.querySelector("#ltHorizonInput");
      const deadlineInp = mainEl.querySelector("#ltDeadlineInput");
      horizonSel.addEventListener("change", () => {
        deadlineInp.value = defaultDeadlineForHorizon(horizonSel.value);
      });

      mainEl.querySelector("#ltCreateForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = mainEl.querySelector("#ltTitleInput").value.trim();
        if (!title) return;
        const cur = getState();
        const target = Math.max(1, parseInt(mainEl.querySelector("#ltTargetInput").value, 10) || 1);
        const goal = {
          id: uid("lt"),
          title,
          horizon: horizonSel.value,
          deadline: deadlineInp.value,
          progressCur: 0,
          progressTarget: target,
          done: false,
          doneDate: "",
          notes: "",
          createdAt: new Date().toISOString(),
        };
        cur.longTermGoals.unshift(goal);
        saveLocalMirror();
        renderBadges();
        renderLongTerm(sidebarEl, mainEl);
        await sync("upsertLongTermGoal", goal);
        renderBadges();
      });

      mainEl.querySelectorAll("[data-lt-hor]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ltHorizonFilter = btn.dataset.ltHor;
          renderLongTerm(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-lt-status]").forEach((btn) => {
        btn.addEventListener("click", () => {
          ltStatusFilter = btn.dataset.ltStatus;
          renderLongTerm(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-lt-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cur = getState();
          const g = cur.longTermGoals.find((x) => x.id === btn.dataset.ltToggle);
          if (!g) return;
          g.done = !g.done;
          g.doneDate = g.done ? todayStr() : "";
          if (g.done && (g.progressTarget || 1) > 1) {
            g.progressCur = g.progressTarget;
          }
          saveLocalMirror();
          renderBadges();
          renderLongTerm(sidebarEl, mainEl);
          await sync("upsertLongTermGoal", g);
          renderBadges();
        });
      });

      mainEl.querySelectorAll("[data-lt-step]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cur = getState();
          const g = cur.longTermGoals.find((x) => x.id === btn.dataset.ltStep);
          if (!g) return;
          const delta = Number(btn.dataset.delta);
          g.progressCur = Math.max(0, Math.min(g.progressTarget || 1, (g.progressCur || 0) + delta));
          if (g.progressCur >= (g.progressTarget || 1)) {
            g.done = true;
            g.doneDate = todayStr();
          } else {
            g.done = false;
            g.doneDate = "";
          }
          saveLocalMirror();
          renderBadges();
          renderLongTerm(sidebarEl, mainEl);
          await sync("upsertLongTermGoal", g);
          renderBadges();
        });
      });

        mainEl.querySelectorAll("[data-lt-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.ltDel;
          const cur = getState();
          cur.longTermGoals = cur.longTermGoals.filter((x) => x.id !== id);
          saveLocalMirror();
          renderBadges();
          renderLongTerm(sidebarEl, mainEl);
          await sync("deleteLongTermGoal", id);
          renderBadges();
        });
      });
    }

    // 3B. GOALS LIST (TILL APRIL 2027 Roadmap)
    function ensureGoals2027Store(cur) {
      if (!cur.goals2027 || typeof cur.goals2027 !== "object") {
        cur.goals2027 = { statuses: {}, links: {}, notes: {}, custom: [] };
      }
      if (!cur.goals2027.statuses || typeof cur.goals2027.statuses !== "object") cur.goals2027.statuses = {};
      if (!cur.goals2027.links || typeof cur.goals2027.links !== "object") cur.goals2027.links = {};
      if (!cur.goals2027.notes || typeof cur.goals2027.notes !== "object") cur.goals2027.notes = {};
      if (!Array.isArray(cur.goals2027.custom)) cur.goals2027.custom = [];
      return cur.goals2027;
    }

    function catCssClass(category) {
      if (category === "Learn") return "cat-learn";
      if (category === "Build") return "cat-build";
      if (category === "OSS / PR") return "cat-oss";
      if (category === "Internship / Career") return "cat-career";
      return "cat-cgpa";
    }

    function renderGoals2027(sidebarEl, mainEl) {
      const s = getState();
      const items = buildGoals2027List(s);
      const stats = getGoals2027Stats(s);
      const q = getQuery().trim().toLowerCase();
      sidebarEl.innerHTML = "";

      const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

      const filtered = items.filter((item) => {
        if (g27CatFilter !== "all" && item.category !== g27CatFilter) return false;
        if (g27StatusFilter === "todo" && item.status === "Done") return false;
        if (g27StatusFilter === "not_started" && item.status !== "Not Started") return false;
        if (g27StatusFilter === "in_progress" && item.status !== "In Progress") return false;
        if (g27StatusFilter === "done" && item.status !== "Done") return false;
        if (q && !`${item.title} ${item.category} ${item.doneCriteria} ${item.note}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });

      const renderCard = (item) => {
        const isDone = item.status === "Done";
        const isProg = item.status === "In Progress";
        const isEditing = g27EditingId === item.id;
        const safeUrl = safeHttpUrl(item.link);
        const orderLabel = `#${String(item.order).padStart(2, "0")}`;

        return `
          <article class="g27-card ${isDone ? "done" : ""} ${isProg ? "in-progress" : ""}">
            <div class="g27-card-top">
              <div class="g27-title-row">
                <button type="button" class="check-btn ${isDone ? "checked" : ""}" data-g27-check="${esc(item.id)}" title="${isDone ? "Mark Not Started" : "Mark Done"}">${isDone ? "✓" : ""}</button>
                <span class="g27-order mono">${esc(orderLabel)}</span>
                <span class="g27-cat-pill ${catCssClass(item.category)}">${esc(item.category)}</span>
                <h3 class="g27-card-title">${esc(item.title)}</h3>
              </div>
              <div class="g27-card-actions">
                <div class="g27-status-switch" role="group" aria-label="Goal status">
                  ${["Not Started", "In Progress", "Done"]
                    .map(
                      (st) =>
                        `<button type="button" class="g27-st-btn ${item.status === st ? "active" : ""} ${st === "Done" ? "st-done" : st === "In Progress" ? "st-prog" : ""}" data-g27-set="${esc(item.id)}" data-st="${esc(st)}">${st === "Not Started" ? "To Do" : st}</button>`
                    )
                    .join("")}
                </div>
                <button type="button" class="btn btn-ghost g27-meta-btn ${isEditing ? "active" : ""}" data-g27-edit="${esc(item.id)}" title="Add or edit proof link / notes">${item.link || item.note ? "Edit Note" : "+ Note / Link"}</button>
                ${item.isCustom ? `<button type="button" class="icon-del-btn" data-g27-del="${esc(item.id)}" title="Remove custom goal">✕</button>` : ""}
              </div>
            </div>

            ${item.doneCriteria ? `<p class="g27-criteria">${esc(item.doneCriteria)}</p>` : ""}

            ${
              safeUrl || item.note
                ? `<div class="g27-saved-meta">
                    ${safeUrl ? `<a class="g27-link-pill" href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer">Proof Link ↗</a>` : ""}
                    ${item.note ? `<span class="g27-note-text">${esc(item.note)}</span>` : ""}
                  </div>`
                : ""
            }

            ${
              isEditing
                ? `<form class="g27-edit-form" data-g27-form="${esc(item.id)}">
                    <input type="url" class="compose-input g27-link-inp" placeholder="Proof / Repo / PR URL (https://...)" value="${esc(item.link)}" />
                    <input type="text" class="compose-input g27-note-inp" placeholder="Quick progress note..." value="${esc(item.note)}" />
                    <div class="g27-edit-btns">
                      <button type="submit" class="btn btn-primary">Save</button>
                      <button type="button" class="btn btn-ghost" data-g27-cancel="1">Cancel</button>
                    </div>
                  </form>`
                : ""
            }
          </article>
        `;
      };

      let listHtml = "";
      if (filtered.length === 0) {
        listHtml = `<div class="empty-state"><p><strong>No matching April 2027 goals.</strong></p><p>Try changing the category, status filter, or search text.</p></div>`;
      } else if (g27GroupMode === "grouped") {
        const categoriesToShow =
          g27CatFilter === "all" ? GOALS_2027_CATEGORIES : GOALS_2027_CATEGORIES.filter((c) => c === g27CatFilter);
        listHtml = categoriesToShow
          .map((cat) => {
            const catItems = filtered.filter((x) => x.category === cat);
            if (!catItems.length) return "";
            const catAll = items.filter((x) => x.category === cat);
            const catDone = catAll.filter((x) => x.status === "Done").length;
            return `
              <section class="g27-cat-group">
                <div class="g27-cat-head">
                  <div class="g27-cat-head-left">
                    <span class="g27-cat-pill ${catCssClass(cat)}">${esc(cat)}</span>
                    <span class="mono g27-cat-count">${catDone}/${catAll.length} done</span>
                  </div>
                </div>
                <div class="g27-list">
                  ${catItems.map(renderCard).join("")}
                </div>
              </section>
            `;
          })
          .join("");
      } else {
        listHtml = `<section class="g27-list">${filtered.map(renderCard).join("")}</section>`;
      }

      mainEl.innerHTML = `
        <section class="cockpit-card corner-ornate g27-mission-card">
          <div class="g27-mission-head">
            <div>
              <span class="g27-eyebrow mono">ROADMAP TARGET · TILL APRIL 2027</span>
              <h1 class="g27-title">🎯 ${esc(GOALS_2027_META.title)}</h1>
            </div>
            <div class="g27-mission-stats">
              <div class="g27-stat-chips">
                <span class="g27-stat-pill done mono">${stats.done}/${stats.total} Done (${pct}%)</span>
                <span class="g27-stat-pill prog mono">${stats.inProgress} In Progress</span>
                <span class="g27-stat-pill todo mono">${stats.notStarted} Not Started</span>
              </div>
              <a class="btn btn-ghost" href="${esc(GOALS_2027_META.notionUrl)}" target="_blank" rel="noopener noreferrer">Open Notion ↗</a>
            </div>
          </div>

          <div class="bar-track g27-overall-bar">
            <div class="bar-fill easy-bg" style="width:${pct}%"></div>
          </div>

          <div class="g27-objective-box">
            <strong>Core Objective:</strong> ${esc(GOALS_2027_META.objective)}
          </div>

          <div class="g27-rules-grid">
            ${GOALS_2027_META.rules
              .map(
                (r) => `
                <div class="g27-rule-card">
                  <div class="g27-rule-title">${esc(r.title)}</div>
                  <div class="g27-rule-text">${esc(r.text)}</div>
                </div>`
              )
              .join("")}
          </div>
        </section>

        <form id="g27CreateForm" class="compose-card">
          <input id="g27NewTitle" class="compose-input compose-grow" type="text" placeholder="Add another milestone to April 2027 list..." required />
          <select id="g27NewCat" class="compose-select">
            ${GOALS_2027_CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
          </select>
          <input id="g27NewCriteria" class="compose-input compose-grow" type="text" placeholder="Done criteria (optional)..." />
          <button type="submit" class="btn btn-primary">+ Add Goal</button>
        </form>

        <section class="filters-bar g27-filters">
          <div class="filter-group">
            <button type="button" class="chip ${g27CatFilter === "all" ? "active" : ""}" data-g27-cat="all">All Categories (${items.length})</button>
            ${GOALS_2027_CATEGORIES.map((c) => {
              const subset = items.filter((x) => x.category === c);
              const doneN = subset.filter((x) => x.status === "Done").length;
              return `<button type="button" class="chip ${g27CatFilter === c ? "active" : ""}" data-g27-cat="${esc(c)}">${esc(c)} (${doneN}/${subset.length})</button>`;
            }).join("")}
          </div>
          <div class="filter-group">
            <button type="button" class="chip ${g27StatusFilter === "all" ? "active" : ""}" data-g27-status="all">All Statuses</button>
            <button type="button" class="chip ${g27StatusFilter === "todo" ? "active" : ""}" data-g27-status="todo">To Do (${stats.total - stats.done})</button>
            <button type="button" class="chip ${g27StatusFilter === "in_progress" ? "active" : ""}" data-g27-status="in_progress">In Progress (${stats.inProgress})</button>
            <button type="button" class="chip ${g27StatusFilter === "done" ? "active" : ""}" data-g27-status="done">Done (${stats.done})</button>
          </div>
          <div class="filter-group">
            <button type="button" class="chip ${g27GroupMode === "ordered" ? "active" : ""}" data-g27-mode="ordered">Ordered (#1–${items.length})</button>
            <button type="button" class="chip ${g27GroupMode === "grouped" ? "active" : ""}" data-g27-mode="grouped">By Category</button>
          </div>
        </section>

        <div class="view-meta">
          <h2 class="view-title">April 2027 Milestones</h2>
          <span class="view-count mono">${filtered.length} shown · ${stats.done} done</span>
        </div>

        ${listHtml}
      `;

      mainEl.querySelector("#g27CreateForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = mainEl.querySelector("#g27NewTitle").value.trim();
        if (!title) return;
        const category = mainEl.querySelector("#g27NewCat").value;
        const doneCriteria = mainEl.querySelector("#g27NewCriteria").value.trim();
        const cur = getState();
        const store = ensureGoals2027Store(cur);
        const allCur = buildGoals2027List(cur);
        const maxOrder = allCur.reduce((mx, x) => Math.max(mx, Number(x.order) || 0), 28);
        const id = uid("g27c");
        store.custom.push({
          id,
          order: maxOrder + 1,
          category,
          title,
          doneCriteria,
          status: "Not Started",
          createdAt: new Date().toISOString(),
        });
        store.statuses[id] = "Not Started";
        saveLocalMirror();
        renderBadges();
        renderGoals2027(sidebarEl, mainEl);
        await sync("setGoals2027", store);
        renderBadges();
        showToast("Added milestone to April 2027");
      });

      mainEl.querySelectorAll("[data-g27-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          g27CatFilter = btn.dataset.g27Cat;
          renderGoals2027(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-g27-status]").forEach((btn) => {
        btn.addEventListener("click", () => {
          g27StatusFilter = btn.dataset.g27Status;
          renderGoals2027(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-g27-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          g27GroupMode = btn.dataset.g27Mode;
          renderGoals2027(sidebarEl, mainEl);
        });
      });

      const updateGoalStatus = async (goalId, nextStatus) => {
        const cur = getState();
        const store = ensureGoals2027Store(cur);
        store.statuses[goalId] = nextStatus;
        const customItem = store.custom.find((x) => x.id === goalId);
        if (customItem) customItem.status = nextStatus;
        saveLocalMirror();
        renderBadges();
        renderGoals2027(sidebarEl, mainEl);
        await sync("setGoals2027", store);
        renderBadges();
      };

      mainEl.querySelectorAll("[data-g27-check]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.g27Check;
          const item = buildGoals2027List(getState()).find((x) => x.id === id);
          if (!item) return;
          const nextStatus = item.status === "Done" ? "Not Started" : "Done";
          updateGoalStatus(id, nextStatus);
        });
      });

      mainEl.querySelectorAll("[data-g27-set]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateGoalStatus(btn.dataset.g27Set, btn.dataset.st);
        });
      });

      mainEl.querySelectorAll("[data-g27-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.g27Edit;
          g27EditingId = g27EditingId === id ? null : id;
          renderGoals2027(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-g27-cancel]").forEach((btn) => {
        btn.addEventListener("click", () => {
          g27EditingId = null;
          renderGoals2027(sidebarEl, mainEl);
        });
      });

      mainEl.querySelectorAll("[data-g27-form]").forEach((form) => {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const id = form.dataset.g27Form;
          const rawUrl = form.querySelector(".g27-link-inp").value.trim();
          const link = rawUrl ? safeHttpUrl(rawUrl) : "";
          if (rawUrl && !link) {
            showToast("Enter a valid http:// or https:// URL");
            return;
          }
          const note = form.querySelector(".g27-note-inp").value.trim();
          const cur = getState();
          const store = ensureGoals2027Store(cur);
          if (link) store.links[id] = link;
          else delete store.links[id];
          if (note) store.notes[id] = note;
          else delete store.notes[id];
          g27EditingId = null;
          saveLocalMirror();
          renderGoals2027(sidebarEl, mainEl);
          await sync("setGoals2027", store);
          showToast("Saved milestone note & link");
        });
      });

      mainEl.querySelectorAll("[data-g27-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.g27Del;
          const cur = getState();
          const store = ensureGoals2027Store(cur);
          store.custom = store.custom.filter((x) => x.id !== id);
          delete store.statuses[id];
          delete store.links[id];
          delete store.notes[id];
          if (g27EditingId === id) g27EditingId = null;
          saveLocalMirror();
          renderBadges();
          renderGoals2027(sidebarEl, mainEl);
          await sync("setGoals2027", store);
          renderBadges();
        });
      });
    }

    // 4. HEALTH (Meals, Water L, Sleep hrs, Optional Exercise + Daily Targets)
    function renderHealth(sidebarEl, mainEl) {
      const s = getState();
      const today = todayStr();
      const cfg = s.healthConfig || {
        mealsTarget: 2,
        waterTargetL: 3.0,
        sleepTargetH: 7.5,
        exerciseEnabled: true,
        exerciseLabel: "Workout / Walk",
      };
      const log = s.healthLogs?.[today] || {
        meals: 0,
        waterL: 0,
        sleepH: 0,
        exerciseDone: false,
        exerciseNote: "",
      };
      const score = countHealthTargetsMet(cfg, log);
      const pct = Math.round((score.met / score.total) * 100);

      sidebarEl.innerHTML = "";

      const historyDays = [];
      for (let i = 0; i < 14; i++) {
        const dt = isoOffset(-i);
        historyDays.push({
          date: dt,
          entry: s.healthLogs?.[dt] || null,
        });
      }

      mainEl.innerHTML = `
        <div class="view-meta">
          <h1 class="view-title">Health · ${today}</h1>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="view-count mono">${score.met}/${score.total} targets met</span>
            <button type="button" id="toggleHealthCfgBtn" class="btn btn-ghost" style="padding:5px 11px;font-size:12px;">
              ${healthCfgOpen ? "Hide Targets" : "Edit Targets"}
            </button>
          </div>
        </div>

        <form id="healthCfgForm" class="compose-card" ${healthCfgOpen ? "" : "hidden"}>
          <label class="field" style="min-width:110px;">
            <span>Meals / Day</span>
            <input id="cfgMeals" class="compose-input" type="number" min="1" max="8" step="1" value="${cfg.mealsTarget}" />
          </label>
          <label class="field" style="min-width:110px;">
            <span>Water (L)</span>
            <input id="cfgWater" class="compose-input" type="number" min="0.5" max="10" step="0.25" value="${cfg.waterTargetL}" />
          </label>
          <label class="field" style="min-width:110px;">
            <span>Sleep (Hrs)</span>
            <input id="cfgSleep" class="compose-input" type="number" min="3" max="14" step="0.5" value="${cfg.sleepTargetH}" />
          </label>
          <label class="field compose-grow" style="min-width:150px;">
            <span>Exercise Goal</span>
            <input id="cfgExLabel" class="compose-input" type="text" placeholder="Exercise label..." value="${esc(cfg.exerciseLabel || "Workout / Walk")}" />
          </label>
          <label style="display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--text-muted);cursor:pointer;align-self:flex-end;padding-bottom:8px;">
            <input id="cfgExEnabled" type="checkbox" ${cfg.exerciseEnabled ? "checked" : ""} />
            <span>Track Exercise</span>
          </label>
          <button type="submit" class="btn btn-primary" style="align-self:flex-end;">Save Targets</button>
        </form>

        <section class="health-pillars-grid">
          <div class="health-card corner-ornate ${log.meals >= cfg.mealsTarget ? "met" : ""}">
            <div class="health-card-top">
              <span class="health-pillar-name">Meals</span>
              <span class="health-pillar-val">${log.meals} / ${cfg.mealsTarget}</span>
            </div>
            <div class="bar-track" style="height:8px;">
              <div class="bar-fill ${log.meals >= cfg.mealsTarget ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (log.meals / Math.max(1, cfg.mealsTarget)) * 100)}%"></div>
            </div>
            <div class="health-stepper">
              <button type="button" class="step-btn" data-h-meal="-1">-1</button>
              <button type="button" class="step-btn" data-h-meal="1">+1 Meal</button>
              <button type="button" class="step-btn" data-h-meal="2">+2 Meals</button>
            </div>
          </div>

          <div class="health-card corner-ornate ${log.waterL >= cfg.waterTargetL ? "met" : ""}">
            <div class="health-card-top">
              <span class="health-pillar-name">Water</span>
              <span class="health-pillar-val">${log.waterL.toFixed(2).replace(/\.00$/, ".0")}L / ${cfg.waterTargetL}L</span>
            </div>
            <div class="bar-track" style="height:8px;">
              <div class="bar-fill ${log.waterL >= cfg.waterTargetL ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (log.waterL / Math.max(0.5, cfg.waterTargetL)) * 100)}%"></div>
            </div>
            <div class="health-stepper">
              <button type="button" class="step-btn" data-h-water="-0.25">-0.25L</button>
              <button type="button" class="step-btn" data-h-water="0.25">+0.25L</button>
              <button type="button" class="step-btn" data-h-water="0.5">+0.5L</button>
              <button type="button" class="step-btn" data-h-water="1">+1L</button>
            </div>
          </div>

          <div class="health-card corner-ornate ${log.sleepH >= cfg.sleepTargetH ? "met" : ""}">
            <div class="health-card-top">
              <span class="health-pillar-name">Sleep</span>
              <span class="health-pillar-val">${log.sleepH}h / ${cfg.sleepTargetH}h</span>
            </div>
            <div class="bar-track" style="height:8px;">
              <div class="bar-fill ${log.sleepH >= cfg.sleepTargetH ? "easy-bg" : "medium-bg"}" style="width:${Math.min(100, (log.sleepH / Math.max(1, cfg.sleepTargetH)) * 100)}%"></div>
            </div>
            <div class="health-stepper">
              <button type="button" class="step-btn" data-h-sleep="-0.5">-0.5h</button>
              <button type="button" class="step-btn" data-h-sleep="0.5">+0.5h</button>
              <button type="button" class="step-btn" data-h-sleep="1">+1h</button>
              <button type="button" class="step-btn" id="setSleepTargetBtn">Set ${cfg.sleepTargetH}h</button>
            </div>
          </div>

          ${
            cfg.exerciseEnabled
              ? `<div class="health-card corner-ornate ${log.exerciseDone ? "met" : ""}">
                  <div class="health-card-top">
                    <span class="health-pillar-name">Exercise (Optional)</span>
                    <span class="health-pillar-val">${log.exerciseDone ? "Completed" : "Pending"}</span>
                  </div>
                  <div style="font-size:12.5px;color:var(--text-muted);">${esc(cfg.exerciseLabel || "Workout / Walk")}</div>
                  <div class="health-stepper">
                    <button type="button" class="btn ${log.exerciseDone ? "btn-ghost" : "btn-primary"}" id="toggleExBtn">
                      ${log.exerciseDone ? "✓ Marked Done (Undo)" : "Mark Exercise Done"}
                    </button>
                  </div>
                </div>`
              : ""
          }
        </section>

        <section class="topic-section">
          <div class="topic-section-header" style="cursor:default;">
            <div class="topic-section-title"><span>14-Day Health Ledger</span></div>
            <span class="topic-section-meta mono">Targets: ${cfg.mealsTarget} meals · ${cfg.waterTargetL}L · ${cfg.sleepTargetH}h</span>
          </div>
          <div class="problem-list">
            ${historyDays
              .map(({ date, entry }) => {
                if (!entry) {
                  return `
                    <div class="dash-recent-row" style="grid-template-columns:100px 1fr auto;color:var(--text-dim);">
                      <span class="mono">${date === today ? "Today" : date}</span>
                      <span>No log recorded</span>
                      <span class="mono">—</span>
                    </div>`;
                }
                const ds = countHealthTargetsMet(cfg, entry);
                return `
                  <div class="dash-recent-row" style="grid-template-columns:100px 1fr auto;">
                    <span class="mono" style="color:var(--text);">${date === today ? "Today" : date}</span>
                    <span class="mono" style="font-size:12px;color:var(--text-muted);">
                      Meals ${entry.meals}/${cfg.mealsTarget} · Water ${entry.waterL}L · Sleep ${entry.sleepH}h${cfg.exerciseEnabled ? ` · Ex ${entry.exerciseDone ? "✓" : "—"}` : ""}
                    </span>
                    <span class="bucket-tag">${ds.met}/${ds.total} met</span>
                  </div>`;
              })
              .join("")}
          </div>
        </section>
      `;

      mainEl.querySelector("#toggleHealthCfgBtn").addEventListener("click", () => {
        healthCfgOpen = !healthCfgOpen;
        renderHealth(sidebarEl, mainEl);
      });

      mainEl.querySelector("#healthCfgForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const cur = getState();
        const nextCfg = {
          mealsTarget: Math.max(1, parseInt(mainEl.querySelector("#cfgMeals").value, 10) || 2),
          waterTargetL: Math.max(0.5, parseFloat(mainEl.querySelector("#cfgWater").value) || 3),
          sleepTargetH: Math.max(1, parseFloat(mainEl.querySelector("#cfgSleep").value) || 7.5),
          exerciseEnabled: mainEl.querySelector("#cfgExEnabled").checked,
          exerciseLabel: mainEl.querySelector("#cfgExLabel").value.trim() || "Workout / Walk",
        };
        cur.healthConfig = nextCfg;
        healthCfgOpen = false;
        saveLocalMirror();
        renderBadges();
        renderHealth(sidebarEl, mainEl);
        await sync("setHealthConfig", nextCfg);
        showToast("Health targets updated");
      });

      mainEl.querySelectorAll("[data-h-meal]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curMeals = getState().healthLogs?.[today]?.meals || 0;
          await patchHealth(today, { meals: curMeals + Number(btn.dataset.hMeal) });
          renderHealth(sidebarEl, mainEl);
        });
      });
      mainEl.querySelectorAll("[data-h-water]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curWater = getState().healthLogs?.[today]?.waterL || 0;
          await patchHealth(today, { waterL: curWater + Number(btn.dataset.hWater) });
          renderHealth(sidebarEl, mainEl);
        });
      });
      mainEl.querySelectorAll("[data-h-sleep]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const curSleep = getState().healthLogs?.[today]?.sleepH || 0;
          await patchHealth(today, { sleepH: curSleep + Number(btn.dataset.hSleep) });
          renderHealth(sidebarEl, mainEl);
        });
      });
      mainEl.querySelector("#setSleepTargetBtn").addEventListener("click", async () => {
        const targetSleep = getState().healthConfig?.sleepTargetH || cfg.sleepTargetH;
        await patchHealth(today, { sleepH: targetSleep });
        renderHealth(sidebarEl, mainEl);
      });
      const exBtn = mainEl.querySelector("#toggleExBtn");
      if (exBtn) {
        exBtn.addEventListener("click", async () => {
          const curEx = Boolean(getState().healthLogs?.[today]?.exerciseDone);
          await patchHealth(today, { exerciseDone: !curEx });
          renderHealth(sidebarEl, mainEl);
        });
      }
    }

    // 5. PROJECTS
    function renderProjects(sidebarEl, mainEl) {
      const s = getState();
      const projects = s.projects || [];
      const pTasks = s.projectTasks || [];
      const q = getQuery().trim().toLowerCase();

      if (!activeProjectId || !projects.some((p) => p.id === activeProjectId)) {
        activeProjectId = projects[0]?.id || null;
      }

      sidebarEl.innerHTML = `
        <div class="topics-header">
          <span>Projects (${projects.length})</span>
        </div>
        <form id="newProjectForm" class="compose-card" style="padding:10px;gap:8px;">
          <input id="newProjName" class="compose-input" style="width:100%;" type="text" placeholder="Project name..." required />
          <input id="newProjStack" class="compose-input" style="width:100%;" type="text" placeholder="Tech stack (e.g. Electron, Rust)" />
          <button type="submit" class="btn btn-primary" style="width:100%;">+ New Project</button>
        </form>
        <nav class="topic-nav">
          ${
            projects.length === 0
              ? `<div style="font-size:12px;color:var(--text-dim);padding:6px;">No projects yet.</div>`
              : projects
                  .map((p) => {
                    const items = pTasks.filter((t) => t.projectId === p.id);
                    const done = items.filter((t) => t.done).length;
                    const pct = items.length ? (done / items.length) * 100 : 0;
                    return `
                      <button class="topic-item ${activeProjectId === p.id ? "active" : ""}" data-select-proj="${esc(p.id)}">
                        <div class="topic-item-top">
                          <span class="topic-item-name">${esc(p.name)}</span>
                          <span class="topic-item-count">${done}/${items.length}</span>
                        </div>
                        <div class="topic-mini-bar">
                          <div class="topic-mini-fill ${items.length && done === items.length ? "complete" : ""}" style="width:${pct}%"></div>
                        </div>
                      </button>`;
                  })
                  .join("")
          }
        </nav>
      `;

      sidebarEl.querySelector("#newProjectForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = sidebarEl.querySelector("#newProjName").value.trim();
        if (!name) return;
        if (typeof flushPendingProjectNotes === "function") await flushPendingProjectNotes();
        const cur = getState();
        const proj = {
          id: uid("proj"),
          name,
          status: "Active",
          stack: sidebarEl.querySelector("#newProjStack").value.trim(),
          repoUrl: "",
          notes: "",
          createdAt: new Date().toISOString(),
        };
        cur.projects.unshift(proj);
        activeProjectId = proj.id;
        saveLocalMirror();
        renderBadges();
        renderProjects(sidebarEl, mainEl);
        await sync("upsertProject", proj);
        renderBadges();
      });

      sidebarEl.querySelectorAll("[data-select-proj]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (typeof flushPendingProjectNotes === "function") await flushPendingProjectNotes();
          activeProjectId = btn.dataset.selectProj;
          renderProjects(sidebarEl, mainEl);
        });
      });

      const activeProj = projects.find((p) => p.id === activeProjectId);
      if (!activeProj) {
        flushPendingProjectNotes = null;
        mainEl.innerHTML = `
          <div class="empty-state">
            <p><strong>No projects created yet.</strong></p>
            <p>Create a project in the sidebar to track features, bugs, and milestones.</p>
          </div>
        `;
        return;
      }
      const activeProjId = activeProj.id;

      const projItems = pTasks.filter((t) => {
        if (t.projectId !== activeProj.id) return false;
        if (q && !`${t.title} ${t.kind}`.toLowerCase().includes(q)) return false;
        return true;
      });

      mainEl.innerHTML = `
        <section class="project-hero corner-ornate">
          <div class="project-hero-top">
            <div>
              <h1 class="view-title">${esc(activeProj.name)}</h1>
              <div style="font-size:12.5px;color:var(--text-muted);margin-top:4px;">
                ${activeProj.stack ? `Stack: <span class="mono">${esc(activeProj.stack)}</span>` : "Project Ledger"}
              </div>
            </div>
            <div class="project-meta-row">
              <select id="projStatusSelect" class="compose-select">
                ${["Active", "Shipped", "Paused"]
                  .map((st) => `<option value="${st}" ${activeProj.status === st ? "selected" : ""}>${st}</option>`)
                  .join("")}
              </select>
              <button id="deleteProjBtn" class="btn btn-ghost danger-hover" type="button">Burn Project</button>
            </div>
          </div>
          <textarea id="projNotesBox" class="project-notes-box" rows="2" placeholder="Architecture notes, repo path, or checklist...">${esc(activeProj.notes)}</textarea>
        </section>

        <form id="projTaskForm" class="compose-card">
          <input id="projTaskTitle" class="compose-input compose-grow" type="text" placeholder="Add feature, bug, or milestone..." required />
          <select id="projTaskKind" class="compose-select">
            <option value="Feature">Feature</option>
            <option value="Bug">Bug</option>
            <option value="Milestone">Milestone</option>
          </select>
          <button type="submit" class="btn btn-primary">+ Add Item</button>
        </form>

        <section class="topic-section">
          ${
            projItems.length === 0
              ? `<div class="empty-state"><p><strong>No items in ${esc(activeProj.name)}.</strong></p></div>`
              : `<div class="problem-list">
                  ${projItems
                    .map(
                      (t) => `
                    <div class="task-row ${t.done ? "is-solved" : ""}">
                      <button class="check-btn ${t.done ? "checked" : ""}" data-ptask-toggle="${esc(t.id)}">${t.done ? "✓" : ""}</button>
                      <div class="prob-main">
                        <span class="task-title">${esc(t.title)}</span>
                        ${t.done ? `<span class="elim-tag">✕ ${esc(t.doneDate || "Done")}</span>` : ""}
                      </div>
                      <span></span>
                      <span class="bucket-tag">${esc(t.kind)}</span>
                      <span></span>
                      <button class="icon-del-btn" data-ptask-del="${esc(t.id)}" title="Delete">✕</button>
                    </div>`
                    )
                    .join("")}
                </div>`
          }
        </section>
      `;

      const notesBox = mainEl.querySelector("#projNotesBox");
      const getLiveProj = () => (getState().projects || []).find((p) => p.id === activeProjId);

      flushPendingProjectNotes = async () => {
        if (projectNoteTimer) {
          clearTimeout(projectNoteTimer);
          projectNoteTimer = null;
          const liveP = getLiveProj();
          if (liveP) {
            liveP.notes = notesBox.value;
            saveLocalMirror();
            await sync("upsertProject", liveP);
          }
        }
      };

      mainEl.querySelector("#projStatusSelect").addEventListener("change", async (e) => {
        const liveP = getLiveProj();
        if (!liveP) return;
        liveP.status = e.target.value;
        saveLocalMirror();
        await sync("upsertProject", liveP);
        showToast(`Project marked ${liveP.status}`);
      });

      notesBox.addEventListener("input", (e) => {
        const liveP = getLiveProj();
        if (!liveP) return;
        liveP.notes = e.target.value;
        saveLocalMirror();
        clearTimeout(projectNoteTimer);
        projectNoteTimer = setTimeout(() => {
          projectNoteTimer = null;
          const targetP = getLiveProj();
          if (targetP) sync("upsertProject", targetP);
        }, 300);
      });
      notesBox.addEventListener("blur", () => {
        if (typeof flushPendingProjectNotes === "function") flushPendingProjectNotes();
      });

      mainEl.querySelector("#deleteProjBtn").addEventListener("click", async () => {
        const liveP = getLiveProj();
        if (!liveP) return;
        if (!confirm(`Burn project "${liveP.name}" and all its items?`)) return;
        clearTimeout(projectNoteTimer);
        projectNoteTimer = null;
        flushPendingProjectNotes = null;
        const cur = getState();
        cur.projects = cur.projects.filter((p) => p.id !== activeProjId);
        cur.projectTasks = cur.projectTasks.filter((t) => t.projectId !== activeProjId);
        activeProjectId = cur.projects[0]?.id || null;
        saveLocalMirror();
        renderBadges();
        renderProjects(sidebarEl, mainEl);
        await sync("deleteProject", activeProjId);
        renderBadges();
      });

      mainEl.querySelector("#projTaskForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const title = mainEl.querySelector("#projTaskTitle").value.trim();
        if (!title) return;
        const cur = getState();
        const item = {
          id: uid("pt"),
          projectId: activeProjId,
          title,
          kind: mainEl.querySelector("#projTaskKind").value,
          done: false,
          doneDate: "",
          createdAt: new Date().toISOString(),
        };
        cur.projectTasks.unshift(item);
        saveLocalMirror();
        renderProjects(sidebarEl, mainEl);
        await sync("upsertProjectTask", item);
      });

      mainEl.querySelectorAll("[data-ptask-toggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const cur = getState();
          const t = cur.projectTasks.find((x) => x.id === btn.dataset.ptaskToggle);
          if (!t) return;
          t.done = !t.done;
          t.doneDate = t.done ? todayStr() : "";
          saveLocalMirror();
          renderProjects(sidebarEl, mainEl);
          await sync("upsertProjectTask", t);
        });
      });

      mainEl.querySelectorAll("[data-ptask-del]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.ptaskDel;
          const cur = getState();
          cur.projectTasks = cur.projectTasks.filter((x) => x.id !== id);
          saveLocalMirror();
          renderProjects(sidebarEl, mainEl);
          await sync("deleteProjectTask", id);
        });
      });
    }

    // 6. BLACK PAGES (Freeform Ruled Notebook)
    function renderScratchpad(sidebarEl, mainEl) {
      const s = getState();
      const pages = s.scratchPages || [];
      if (!activeScratchId || !pages.some((p) => p.id === activeScratchId)) {
        activeScratchId = pages[0]?.id || null;
      }

      sidebarEl.innerHTML = `
        <div class="topics-header">
          <span>Black Pages (${pages.length})</span>
        </div>
        <button id="newScratchBtn" class="btn btn-primary" type="button" style="width:100%;">+ Blank Page</button>
        <nav class="topic-nav">
          ${pages
            .map(
              (pg) => `
            <button class="topic-item ${activeScratchId === pg.id ? "active" : ""}" data-scratch-id="${esc(pg.id)}">
              <div class="topic-item-top">
                <span class="topic-item-name">${esc(pg.title || "Untitled Page")}</span>
              </div>
            </button>`
            )
            .join("")}
        </nav>
      `;

      sidebarEl.querySelector("#newScratchBtn").addEventListener("click", async () => {
        if (typeof flushPendingScratch === "function") await flushPendingScratch();
        const cur = getState();
        const page = {
          id: uid("page"),
          title: `Page ${(cur.scratchPages || []).length + 1}`,
          content: "",
          updatedAt: new Date().toISOString(),
        };
        cur.scratchPages.unshift(page);
        activeScratchId = page.id;
        saveLocalMirror();
        renderBadges();
        renderScratchpad(sidebarEl, mainEl);
        await sync("upsertScratchPage", page);
        renderBadges();
      });

      sidebarEl.querySelectorAll("[data-scratch-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (typeof flushPendingScratch === "function") await flushPendingScratch();
          activeScratchId = btn.dataset.scratchId;
          renderScratchpad(sidebarEl, mainEl);
        });
      });

      const activePage = pages.find((p) => p.id === activeScratchId);
      if (!activePage) {
        flushPendingScratch = null;
        mainEl.innerHTML = `<div class="empty-state"><p>No pages in this notebook yet.</p></div>`;
        return;
      }
      const activePageId = activePage.id;

      const words = activePage.content.trim() ? activePage.content.trim().split(/\s+/).length : 0;

      mainEl.innerHTML = `
        <section class="scratch-shell">
          <div class="scratch-head">
            <input id="scratchTitleInput" class="scratch-title-input" type="text" value="${esc(activePage.title)}" placeholder="Page heading..." />
            <button id="deleteScratchBtn" class="btn btn-ghost danger-hover" type="button">Burn Page</button>
          </div>
          <textarea id="scratchBodyInput" class="scratch-editor" placeholder="Write in the dark... raw ideas, formulas, plans, logs...">${esc(activePage.content)}</textarea>
          <div class="scratch-foot mono">
            <span id="scratchCounts">${words} words · ${activePage.content.length} chars</span>
            <span id="scratchSaveState">Sealed</span>
          </div>
        </section>
      `;

      const titleInput = mainEl.querySelector("#scratchTitleInput");
      const bodyInput = mainEl.querySelector("#scratchBodyInput");
      const countsEl = mainEl.querySelector("#scratchCounts");
      const saveStateEl = mainEl.querySelector("#scratchSaveState");
      const getLivePage = () => (getState().scratchPages || []).find((p) => p.id === activePageId);

      const applyScratchInputs = () => {
        const livePg = getLivePage();
        if (!livePg) return null;
        livePg.title = titleInput.value.trim() || "Untitled Page";
        livePg.content = bodyInput.value;
        livePg.updatedAt = new Date().toISOString();
        const w = livePg.content.trim() ? livePg.content.trim().split(/\s+/).length : 0;
        countsEl.textContent = `${w} words · ${livePg.content.length} chars`;
        saveLocalMirror();
        const activeBtn = sidebarEl.querySelector(`[data-scratch-id="${livePg.id}"] .topic-item-name`);
        if (activeBtn) activeBtn.textContent = livePg.title;
        return livePg;
      };

      flushPendingScratch = async () => {
        if (scratchSaveTimer) {
          clearTimeout(scratchSaveTimer);
          scratchSaveTimer = null;
          const livePg = applyScratchInputs();
          if (livePg) {
            await sync("upsertScratchPage", livePg);
            saveStateEl.textContent = isDesktop ? "Sealed in vault" : "Saved locally";
          }
        }
      };

      const scheduleSave = () => {
        const livePg = applyScratchInputs();
        if (!livePg) return;
        saveStateEl.textContent = "Inscribing...";

        clearTimeout(scratchSaveTimer);
        scratchSaveTimer = setTimeout(async () => {
          scratchSaveTimer = null;
          const targetPg = getLivePage();
          if (targetPg) {
            await sync("upsertScratchPage", targetPg);
            saveStateEl.textContent = isDesktop ? "Sealed in vault" : "Saved locally";
          }
        }, 250);
      };

      titleInput.addEventListener("input", scheduleSave);
      bodyInput.addEventListener("input", scheduleSave);
      titleInput.addEventListener("blur", () => {
        if (typeof flushPendingScratch === "function") flushPendingScratch();
      });
      bodyInput.addEventListener("blur", () => {
        if (typeof flushPendingScratch === "function") flushPendingScratch();
      });

      mainEl.querySelector("#deleteScratchBtn").addEventListener("click", async () => {
        const cur = getState();
        if ((cur.scratchPages || []).length <= 1) {
          showToast("At least one page remains bound to the notebook");
          return;
        }
        clearTimeout(scratchSaveTimer);
        scratchSaveTimer = null;
        flushPendingScratch = null;
        cur.scratchPages = cur.scratchPages.filter((p) => p.id !== activePageId);
        activeScratchId = cur.scratchPages[0]?.id || null;
        saveLocalMirror();
        renderBadges();
        renderScratchpad(sidebarEl, mainEl);
        await sync("deleteScratchPage", activePageId);
        renderBadges();
      });
    }

    function stopChatPolling() {
      if (chatState.pollTimer) {
        clearInterval(chatState.pollTimer);
        chatState.pollTimer = null;
      }
    }

    function getInitials(name) {
      const words = String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (!words.length) return "?";
      if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }

    function formatChatTime(iso) {
      if (!iso) return "";
      try {
        return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      } catch {
        return "";
      }
    }

    function formatChatDay(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      const localDay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const today = todayStr();
      const yObj = new Date(`${today}T00:00:00`);
      yObj.setDate(yObj.getDate() - 1);
      const yesterday = `${yObj.getFullYear()}-${String(yObj.getMonth() + 1).padStart(2, "0")}-${String(yObj.getDate()).padStart(2, "0")}`;
      if (localDay === today) return "Today";
      if (localDay === yesterday) return "Yesterday";
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    }

    // 7. LEADERBOARD & DETAILED BUDDY HONOR PROFILES
    async function refreshLeaderboardData(sidebarEl, mainEl, alsoPush = false) {
      if (!cloud || lbState.loading) return;
      const myToken = ++lbFetchToken;
      lbState.loading = true;
      lbState.error = "";
      try {
        if (alsoPush && cloud.syncNow) {
          await cloud.syncNow();
        }
        const res = await cloud.fetchLeaderboard();
        lbState.loading = false;
        lbState.fetchedAt = Date.now();
        if (res?.ok) {
          lbState.players = res.players || [];
          lbState.currentUserId = res.currentUserId || null;
          if (!lbSelectedId || !lbState.players.some((p) => p.user_id === lbSelectedId)) {
            const firstBuddy = lbState.players.find((p) => p.user_id !== lbState.currentUserId);
            lbSelectedId = (firstBuddy || lbState.players[0])?.user_id || null;
          }
        } else {
          lbState.error = res?.message || "";
        }
      } catch (err) {
        lbState.loading = false;
        lbState.error = err?.message || "Failed to load leaderboard";
      }
      if ((typeof getActiveSection === "function" && getActiveSection() !== "leaderboard") || myToken !== lbFetchToken) {
        return;
      }
      renderLeaderboard(sidebarEl, mainEl, true);
    }

    function renderLeaderboard(sidebarEl, mainEl, skipAutoFetch = false) {
      const s = getState();
      const auth = cloud?.getAuth ? cloud.getAuth() : { signedIn: false };
      const localHonor = cloud?.computeLocalHonor ? cloud.computeLocalHonor() : { honorTotal: 0 };

      if (!skipAutoFetch && auth.signedIn && Date.now() - lbState.fetchedAt > 15000 && !lbState.loading) {
        queueMicrotask(() => {
          if (!getActiveSection || getActiveSection() === "leaderboard") {
            refreshLeaderboardData(sidebarEl, mainEl, true);
          }
        });
      }

      const sorters = [
        { id: "honor_total", label: "Total Honor" },
        { id: "honor_week", label: "Weekly Honor" },
        { id: "study_week_sec", label: "Study Time (7d)" },
        { id: "lc_week", label: "LeetCode (7d)" },
        { id: "health_week_score", label: "Health Consistency" },
      ];

      const players = (lbState.players || []).slice().sort((a, b) => {
        const av = Number(a?.[lbSortBy]) || 0;
        const bv = Number(b?.[lbSortBy]) || 0;
        if (bv !== av) return bv - av;
        return (Number(b?.honor_total) || 0) - (Number(a?.honor_total) || 0);
      });

      const me = players.find((p) => p.user_id === lbState.currentUserId);

      sidebarEl.innerHTML = `
        <div class="topics-header">
          <span>Sort Standings</span>
          <span class="mono">${me ? me.honor_total : localHonor.honorTotal} pts</span>
        </div>
        <nav class="topic-nav">
          ${sorters
            .map(
              (sr) => `
            <button class="topic-item ${lbSortBy === sr.id ? "active" : ""}" data-lb-sort="${sr.id}">
              <div class="topic-item-top">
                <span class="topic-item-name">${sr.label}</span>
              </div>
            </button>`
            )
            .join("")}
        </nav>
      `;

      sidebarEl.querySelectorAll("[data-lb-sort]").forEach((btn) => {
        btn.addEventListener("click", () => {
          lbSortBy = btn.dataset.lbSort;
          renderLeaderboard(sidebarEl, mainEl, true);
        });
      });

      if (!auth.signedIn) {
        mainEl.innerHTML = `
          <div class="view-meta">
            <h1 class="view-title">Task Force · Leaderboard</h1>
          </div>
          <div class="empty-state">
            <p><strong>Sign in with Email &amp; Password to join the Honor Standings.</strong></p>
            <p>Track Study Hours, LeetCode, Health Targets, and Missed Days transparently alongside your buddies.</p>
            <button id="lbSignInBtn" type="button" class="btn btn-primary" style="margin-top:10px;">Sign In / Connect Cloud</button>
          </div>
        `;
        mainEl.querySelector("#lbSignInBtn").addEventListener("click", () => {
          if (cloud?.openAuthModal) cloud.openAuthModal();
        });
        return;
      }

      const selected = players.find((p) => p.user_id === lbSelectedId) || players[0] || null;
      const otherBuddy =
        selected && selected.user_id !== lbState.currentUserId
          ? selected
          : players.find((p) => p.user_id !== lbState.currentUserId) || null;
      const weekRows = Array.isArray(selected?.week_breakdown) ? selected.week_breakdown : [];
      const missedDates = Array.isArray(selected?.missed_dates_7) ? selected.missed_dates_7 : [];
      const recentActs = Array.isArray(selected?.recent_activity) ? selected.recent_activity : [];

      const myTodayLc = Array.isArray(me?.week_breakdown) ? me.week_breakdown[me.week_breakdown.length - 1]?.lcCount || 0 : 0;
      const buddyTodayLc = Array.isArray(otherBuddy?.week_breakdown)
        ? otherBuddy.week_breakdown[otherBuddy.week_breakdown.length - 1]?.lcCount || 0
        : 0;

      mainEl.innerHTML = `
        <div class="view-meta">
          <h1 class="view-title">Task Force · Honor Standings</h1>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="view-count mono">${players.length} holder${players.length === 1 ? "" : "s"}</span>
            <button id="lbRefreshBtn" type="button" class="btn btn-ghost" style="padding:5px 11px;font-size:12px;">
              ${lbState.loading ? "Syncing..." : "↻ Sync & Refresh"}
            </button>
          </div>
        </div>

        <div class="lb-formula-bar">
          <span><strong>Equal-Point Honor (100/day):</strong> LeetCode (25) · Study 60m (25) · Health (25) · Goals (25) · 1 Rest Day/wk allowed</span>
          <span class="mono" style="color:var(--accent-2);">Prior solves = 0 pts · Missed days shown openly</span>
        </div>

        ${
          me && otherBuddy
            ? `<section class="cockpit-card corner-ornate">
                <div class="cockpit-head">
                  <div class="cockpit-title">Today · ${esc(me.username || "You")} vs ${esc(otherBuddy.username || "Buddy")}</div>
                  <span class="mono" style="font-size:11.5px;color:var(--text-muted);">Live Head-to-Head</span>
                </div>
                <div class="cockpit-body">
                  <div class="lb-h2h-grid">
                    <div class="lb-h2h-cell">
                      <span class="study-mini-lbl">Study Today</span>
                      <span class="mono"><strong>${fmtStudy(me.study_today_sec)}</strong> vs <strong>${fmtStudy(otherBuddy.study_today_sec)}</strong></span>
                    </div>
                    <div class="lb-h2h-cell">
                      <span class="study-mini-lbl">LC Today / 7d</span>
                      <span class="mono"><strong>${myTodayLc}/${me.lc_week || 0}</strong> vs <strong>${buddyTodayLc}/${otherBuddy.lc_week || 0}</strong></span>
                    </div>
                    <div class="lb-h2h-cell">
                      <span class="study-mini-lbl">Health Today</span>
                      <span class="mono"><strong>${me.health_today_met || 0}/${me.health_today_total || 4}</strong> vs <strong>${otherBuddy.health_today_met || 0}/${otherBuddy.health_today_total || 4}</strong></span>
                    </div>
                    <div class="lb-h2h-cell">
                      <span class="study-mini-lbl">Streak</span>
                      <span class="mono"><strong>${me.streak_days || 0}d</strong> vs <strong>${otherBuddy.streak_days || 0}d</strong></span>
                    </div>
                  </div>
                </div>
              </section>`
            : ""
        }

        ${
          lbState.error
            ? `<div class="dn-auth-err">${esc(lbState.error)} — Ensure supabase/schema.sql has been run in Supabase SQL Editor.</div>`
            : ""
        }

        <section class="topic-section corner-ornate">
          <div class="lb-row lb-row-head">
            <span>#</span>
            <span>Holder</span>
            <span>Total Honor</span>
            <span>7d Honor</span>
            <span class="lb-hide-sm">Study (Day/Wk)</span>
            <span class="lb-hide-sm">LC (Wk/Tot)</span>
            <span class="lb-hide-sm">Health</span>
            <span class="lb-hide-sm">Missed (7d)</span>
          </div>
          ${
            players.length === 0
              ? `<div class="empty-state" style="border:none;padding:26px;"><p>${lbState.loading ? "Loading Task Force standings..." : "Click Sync & Refresh to publish your Honor profile."}</p></div>`
              : players
                  .map((p, idx) => {
                    const isMe = p.user_id === lbState.currentUserId;
                    const isSel = selected && p.user_id === selected.user_id;
                    return `
                      <button type="button" class="lb-row ${isSel ? "selected" : ""}" data-lb-pick="${esc(p.user_id)}">
                        <span class="lb-rank-badge">#${idx + 1}</span>
                        <div>
                          <div style="font-weight:700;font-size:13.5px;">
                            ${esc(p.username || "Unnamed Holder")}
                            ${isMe ? `<span class="horizon-pill" style="margin-left:6px;font-size:10px;">YOU</span>` : ""}
                          </div>
                          <div class="mono" style="font-size:11px;color:var(--text-muted);">${esc(p.honor_rank || "Investigator")} · ${p.streak_days || 0}d streak</div>
                        </div>
                        <span class="mono" style="font-weight:700;color:var(--accent-2);">${p.honor_total || 0}</span>
                        <span class="mono">${p.honor_week || 0}</span>
                        <span class="mono lb-hide-sm">${fmtStudy(p.study_today_sec)} / ${fmtStudy(p.study_week_sec)}</span>
                        <span class="mono lb-hide-sm">${p.lc_week || 0} / ${p.lc_total || 0}</span>
                        <span class="mono lb-hide-sm">${p.health_today_met || 0}/${p.health_today_total || 4}</span>
                        <span class="mono lb-hide-sm" style="color:${(p.missed_days_7 || 0) === 0 ? "var(--easy)" : "var(--hard)"};">
                          ${(p.missed_days_7 || 0) === 0 ? "0 ✓" : `${p.missed_days_7}d`}
                        </span>
                      </button>`;
                  })
                  .join("")
          }
        </section>

        ${
          selected
            ? `<section class="cockpit-card corner-ornate">
                <div class="cockpit-head" style="flex-wrap:wrap;">
                  <div class="cockpit-title">
                    <span>Profile · ${esc(selected.username || "Unnamed Holder")}</span>
                    <span class="horizon-pill">${esc(selected.honor_rank || "Investigator")}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <span class="mono" style="font-size:11.5px;color:var(--text-muted);">
                      ${selected.question_track === "250" ? "Core 250" : "Full 450"} · Active ${selected.active_days_7 || 0}/7d · Health ${selected.health_week_score || 0}%
                    </span>
                    ${
                      selected.user_id !== lbState.currentUserId
                        ? `<button id="lbOpenChatBtn" type="button" class="btn btn-primary" style="padding:5px 12px;font-size:12px;">💬 Message</button>`
                        : ""
                    }
                  </div>
                </div>
                <div class="cockpit-body">
                  <div class="study-totals-strip" style="border-top:none;padding-top:0;">
                    <div class="study-mini-tile">
                      <span class="study-mini-lbl">Study Today</span>
                      <span class="study-mini-val">${fmtStudy(selected.study_today_sec)}</span>
                    </div>
                    <div class="study-mini-tile">
                      <span class="study-mini-lbl">Study Week</span>
                      <span class="study-mini-val">${fmtStudy(selected.study_week_sec)}</span>
                    </div>
                    <div class="study-mini-tile">
                      <span class="study-mini-lbl">Study Month</span>
                      <span class="study-mini-val">${fmtStudy(selected.study_month_sec)}</span>
                    </div>
                    <div class="study-mini-tile">
                      <span class="study-mini-lbl">LC E / M / H</span>
                      <span class="study-mini-val">${selected.lc_easy || 0}/${selected.lc_medium || 0}/${selected.lc_hard || 0}</span>
                    </div>
                    <div class="study-mini-tile">
                      <span class="study-mini-lbl">Goals Done</span>
                      <span class="study-mini-val">${selected.goals_done_total || 0}</span>
                    </div>
                  </div>

                  <div>
                    <div class="diff-bar-head" style="margin-bottom:8px;">
                      <span style="font-weight:600;">Last 7 Days · Honest Breakdown</span>
                      <span class="mono" style="color:${missedDates.length === 0 ? "var(--easy)" : "var(--hard)"};">
                        ${missedDates.length === 0 ? "0 missed days (7/7 active!)" : `Missed: ${missedDates.join(", ")}`}
                      </span>
                    </div>
                    <div class="lb-week-grid">
                      ${weekRows
                        .map(
                          (d) => `
                        <div class="lb-day-box ${d.rest ? "rest" : d.missed ? "missed" : d.honor >= 75 ? "strong" : ""}">
                          <div class="lb-day-head">
                            <span>${esc((d.date || "").slice(5))}</span>
                            ${d.rest ? `<span class="lb-rest-tag">REST</span>` : d.missed ? `<span class="lb-missed-tag">MISSED</span>` : `<span style="color:var(--accent-2);font-weight:700;">${d.honor}p</span>`}
                          </div>
                          <div>Study: <span class="mono">${fmtStudy(d.studySec)}</span></div>
                          <div>LC: <span class="mono">${d.lcCount || 0}</span> · Goals: <span class="mono">${d.goalsDone || 0}</span></div>
                          <div>Health: <span class="mono">${d.healthMet || 0}/${d.healthTotal || 4}</span></div>
                        </div>`
                        )
                        .join("")}
                    </div>
                  </div>

                  ${
                    recentActs.length > 0
                      ? `<div>
                          <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:6px;">Recent Logged Proof</div>
                          <div class="problem-list" style="border:1px solid var(--border);border-radius:8px;overflow:hidden;">
                            ${recentActs
                              .slice(0, 6)
                              .map(
                                (ev) => `
                              <div class="dash-recent-row">
                                <span class="elim-tag">${esc(ev.date)}</span>
                                <span class="dash-recent-name">${esc(ev.label)}</span>
                                <span class="bucket-tag">${esc(ev.type)}</span>
                              </div>`
                              )
                              .join("")}
                          </div>
                        </div>`
                      : ""
                  }
                </div>
              </section>`
            : ""
        }
      `;

      const refreshBtn = mainEl.querySelector("#lbRefreshBtn");
      if (refreshBtn) {
        refreshBtn.addEventListener("click", () => refreshLeaderboardData(sidebarEl, mainEl, true));
      }
      const openChatBtn = mainEl.querySelector("#lbOpenChatBtn");
      if (openChatBtn && selected && typeof navigateTo === "function") {
        openChatBtn.addEventListener("click", () => {
          navigateTo("chats", { chatUserId: selected.user_id });
        });
      }
      mainEl.querySelectorAll("[data-lb-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          lbSelectedId = btn.dataset.lbPick;
          renderLeaderboard(sidebarEl, mainEl, true);
        });
      });
    }

    // 8. WHATSAPP-STYLE TASK FORCE CHATS (Open Member-to-Member Messaging)
    function getSortedChatMembers() {
      const meId = lbState.currentUserId || cloud?.getAuth?.()?.user?.id || "";
      const members = (lbState.players || []).filter((p) => p.user_id && p.user_id !== meId);
      const q = chatState.search.trim().toLowerCase();
      const filtered = q
        ? members.filter(
            (p) =>
              (p.username || "").toLowerCase().includes(q) ||
              (p.honor_rank || "").toLowerCase().includes(q)
          )
        : members;

      return filtered.slice().sort((a, b) => {
        const ma = chatState.inboxMap[a.user_id];
        const mb = chatState.inboxMap[b.user_id];
        const ta = ma?.created_at ? Date.parse(ma.created_at) || 0 : 0;
        const tb = mb?.created_at ? Date.parse(mb.created_at) || 0 : 0;
        if (tb !== ta) return tb - ta;
        return (Number(b?.honor_total) || 0) - (Number(a?.honor_total) || 0);
      });
    }

    function buildMembersListHtml(members) {
      const meId = lbState.currentUserId || cloud?.getAuth?.()?.user?.id || "";
      if (!members.length) {
        return `
          <div style="padding:26px 16px;text-align:center;color:var(--text-muted);font-size:12.5px;">
            ${
              chatState.search.trim()
                ? "No members match that search."
                : chatState.inboxLoading || lbState.loading
                  ? "Loading Task Force members..."
                  : "No other signed-up members yet. Share the site link with a buddy to chat!"
            }
          </div>`;
      }
      return members
        .map((m) => {
          const isSel = chatState.selectedId === m.user_id;
          const last = chatState.inboxMap[m.user_id];
          const preview = last
            ? `${last.sender_id === meId ? "You: " : ""}${last.body}`
            : `${m.honor_rank || "Investigator"} · ${m.honor_total || 0} pts`;
          const timeLbl = last?.created_at ? formatChatTime(last.created_at) : `${m.streak_days || 0}d`;
          return `
            <button type="button" class="wa-member-row ${isSel ? "active" : ""}" data-chat-member="${esc(m.user_id)}">
              <div class="wa-avatar">${esc(getInitials(m.username || "Holder"))}</div>
              <div class="wa-member-meta">
                <div class="wa-member-top">
                  <span class="wa-member-name">${esc(m.username || "Unnamed Holder")}</span>
                  <span class="wa-member-time mono">${esc(timeLbl)}</span>
                </div>
                <div class="wa-member-preview">${esc(preview)}</div>
              </div>
            </button>`;
        })
        .join("");
    }

    function buildChatFeedHtml(messages, selectedMember) {
      const meId = lbState.currentUserId || cloud?.getAuth?.()?.user?.id || "";
      if (dmState.loading && (!messages || messages.length === 0)) {
        return `<div class="wa-empty-thread"><span>Loading conversation...</span></div>`;
      }
      if (!messages || messages.length === 0) {
        return `
          <div class="wa-empty-thread">
            <div style="font-weight:600;color:var(--text);">Start chatting with ${esc(selectedMember?.username || "this member")}</div>
            <div style="font-size:12.5px;">Send a message, streak nudge, or study check-in below.</div>
          </div>`;
      }

      let lastDay = "";
      return messages
        .map((msg) => {
          const dayLbl = formatChatDay(msg.created_at);
          const sepHtml = dayLbl && dayLbl !== lastDay ? `<div class="wa-date-sep mono">${esc(dayLbl)}</div>` : "";
          lastDay = dayLbl || lastDay;
          const mine = msg.sender_id === meId;
          return `
            ${sepHtml}
            <div class="wa-bubble ${mine ? "mine" : "theirs"} ${msg.kind && msg.kind !== "text" ? "is-ping" : ""}">
              <div class="wa-bubble-body">${esc(msg.body)}</div>
              <div class="wa-bubble-meta mono">${esc(formatChatTime(msg.created_at))}</div>
            </div>`;
        })
        .join("");
    }

    async function loadActiveChatThread(buddyId, mainEl, { background = false } = {}) {
      if (!cloud?.fetchMessages || !buddyId) return;
      const myToken = ++dmFetchToken;
      dmState.buddyId = buddyId;
      if (!background) {
        dmState.loading = true;
        dmState.error = "";
      }
      try {
        const res = await cloud.fetchMessages(buddyId);
        if (myToken !== dmFetchToken || (typeof getActiveSection === "function" && getActiveSection() !== "chats")) {
          return;
        }
        dmState.loading = false;
        if (res?.ok) {
          const nextMsgs = res.messages || [];
          const prevLast = dmState.messages[dmState.messages.length - 1]?.id;
          const nextLast = nextMsgs[nextMsgs.length - 1]?.id;
          const changed = nextMsgs.length !== dmState.messages.length || prevLast !== nextLast;
          dmState.messages = nextMsgs;
          dmState.error = "";
          if (nextMsgs.length > 0) {
            chatState.inboxMap[buddyId] = nextMsgs[nextMsgs.length - 1];
          }
          const feedEl = mainEl.querySelector("#waMessagesFeed");
          const membersListEl = mainEl.querySelector("#waMembersList");
          const sel = (lbState.players || []).find((p) => p.user_id === buddyId);
          if (feedEl && (!background || changed)) {
            const wasNearBottom = feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 90;
            feedEl.innerHTML = buildChatFeedHtml(dmState.messages, sel);
            if (!background || wasNearBottom) {
              feedEl.scrollTop = feedEl.scrollHeight;
            }
          }
          if (membersListEl && (!background || changed)) {
            membersListEl.innerHTML = buildMembersListHtml(getSortedChatMembers());
          }
        } else {
          dmState.error = res?.message || "";
        }
      } catch (err) {
        if (myToken !== dmFetchToken) return;
        dmState.loading = false;
        dmState.error = err?.message || "Failed to load messages";
      }
      if (!background) {
        const errBox = mainEl.querySelector("#waChatError");
        if (errBox) {
          const needsSql =
            dmState.error &&
            (dmState.error.includes("row-level security") ||
              dmState.error.includes("buddy_requests") ||
              dmState.error.includes("42501"));
          errBox.textContent = dmState.error
            ? `${dmState.error}${needsSql ? " — Run the updated supabase/schema.sql in Supabase SQL Editor to enable open chats without requests." : ""}`
            : "";
          errBox.hidden = !dmState.error;
        }
      }
    }

    async function refreshChatsData(sidebarEl, mainEl, { background = false } = {}) {
      if (!cloud || chatState.inboxLoading) return;
      chatState.inboxLoading = true;
      try {
        const needPlayers = !background || Date.now() - lbState.fetchedAt > 15000 || (lbState.players || []).length === 0;
        const [lbRes, inboxRes] = await Promise.all([
          needPlayers ? cloud.fetchLeaderboard() : Promise.resolve(null),
          cloud.fetchInboxMessages ? cloud.fetchInboxMessages() : Promise.resolve({ ok: true, messages: [] }),
        ]);
        chatState.inboxFetchedAt = Date.now();
        if (lbRes?.ok) {
          lbState.players = lbRes.players || [];
          lbState.currentUserId = lbRes.currentUserId || null;
          lbState.fetchedAt = Date.now();
        }
        if (inboxRes?.ok) {
          const meId = inboxRes.currentUserId || lbState.currentUserId || cloud?.getAuth?.()?.user?.id || "";
          if (!lbState.currentUserId && meId) lbState.currentUserId = meId;
          const nextMap = {};
          for (const msg of inboxRes.messages || []) {
            const partner = msg.sender_id === meId ? msg.recipient_id : msg.sender_id;
            if (partner && !nextMap[partner]) {
              nextMap[partner] = msg;
            }
          }
          chatState.inboxMap = nextMap;
        }
      } finally {
        chatState.inboxLoading = false;
      }

      if (typeof getActiveSection === "function" && getActiveSection() !== "chats") return;

      const members = getSortedChatMembers();
      if (!chatState.selectedId || !members.some((m) => m.user_id === chatState.selectedId)) {
        chatState.selectedId = members[0]?.user_id || null;
      }

      if (background) {
        const listEl = mainEl.querySelector("#waMembersList");
        if (listEl) listEl.innerHTML = buildMembersListHtml(getSortedChatMembers());
        if (chatState.selectedId) {
          await loadActiveChatThread(chatState.selectedId, mainEl, { background: true });
        }
        return;
      }

      renderChats(sidebarEl, mainEl, true);
    }

    function ensureChatPolling(sidebarEl, mainEl) {
      if (chatState.pollTimer) return;
      chatState.pollTimer = setInterval(() => {
        if (document.visibilityState !== "visible") return;
        if (typeof getActiveSection === "function" && getActiveSection() !== "chats") {
          stopChatPolling();
          return;
        }
        const auth = cloud?.getAuth ? cloud.getAuth() : { signedIn: false };
        if (auth.signedIn && !dmState.sending) {
          refreshChatsData(sidebarEl, mainEl, { background: true }).catch(() => {});
        }
      }, 5000);
    }

    function renderChats(sidebarEl, mainEl, skipAutoFetch = false) {
      sidebarEl.innerHTML = "";
      const auth = cloud?.getAuth ? cloud.getAuth() : { signedIn: false };
      if (!auth.signedIn) {
        stopChatPolling();
        mainEl.innerHTML = `
          <div class="view-meta">
            <h1 class="view-title">Task Force · Chats</h1>
          </div>
          <div class="empty-state">
            <p><strong>Sign in with Email &amp; Password to message Task Force members.</strong></p>
            <p>See every signed-up member in one place and message anyone directly like WhatsApp.</p>
            <button id="chatsSignInBtn" type="button" class="btn btn-primary" style="margin-top:10px;">Sign In / Connect Cloud</button>
          </div>
        `;
        mainEl.querySelector("#chatsSignInBtn")?.addEventListener("click", () => {
          if (cloud?.openAuthModal) cloud.openAuthModal();
        });
        return;
      }

      ensureChatPolling(sidebarEl, mainEl);

      if (!skipAutoFetch && (Date.now() - chatState.inboxFetchedAt > 10000 || (lbState.players || []).length === 0)) {
        queueMicrotask(() => {
          if (!getActiveSection || getActiveSection() === "chats") {
            refreshChatsData(sidebarEl, mainEl, { background: false });
          }
        });
      }

      const members = getSortedChatMembers();
      if (!chatState.selectedId || !members.some((m) => m.user_id === chatState.selectedId)) {
        chatState.selectedId = members[0]?.user_id || null;
      }
      const selected = members.find((m) => m.user_id === chatState.selectedId) || null;
      const draftVal = selected ? chatState.drafts[selected.user_id] || "" : "";

      if (selected && dmState.buddyId !== selected.user_id && !dmState.loading) {
        dmState.messages = [];
        queueMicrotask(() => {
          if (!getActiveSection || getActiveSection() === "chats") {
            loadActiveChatThread(selected.user_id, mainEl, { background: false });
          }
        });
      }

      const showRlsHint =
        dmState.error &&
        (dmState.error.includes("row-level security") ||
          dmState.error.includes("buddy_requests") ||
          dmState.error.includes("42501"));

      mainEl.innerHTML = `
        <div class="wa-shell ${chatState.mobileOpen && selected ? "mobile-thread" : ""}">
          <aside class="wa-members-col" aria-label="Task Force Members">
            <div class="wa-members-top">
              <div class="wa-members-head">
                <span class="wa-members-title">Chats <span class="mono" style="font-size:11.5px;color:var(--text-muted);font-weight:500;">(${members.length})</span></span>
                <button id="waRefreshBtn" type="button" class="chip" title="Refresh members and messages">
                  ${chatState.inboxLoading ? "..." : "↻ Refresh"}
                </button>
              </div>
              <input id="waMemberSearch" class="wa-search-input" type="search" value="${esc(chatState.search)}" placeholder="Search member..." />
            </div>
            <div id="waMembersList" class="wa-members-list">
              ${buildMembersListHtml(members)}
            </div>
          </aside>

          <section class="wa-thread-col" aria-label="Direct Conversation">
            ${
              selected
                ? `<header class="wa-thread-head">
                    <div class="wa-thread-user">
                      <button id="waBackBtn" type="button" class="btn btn-ghost wa-back-btn">← Members</button>
                      <div class="wa-avatar">${esc(getInitials(selected.username || "Holder"))}</div>
                      <div style="min-width:0;">
                        <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                          ${esc(selected.username || "Unnamed Holder")}
                        </div>
                        <div class="mono" style="font-size:11px;color:var(--text-muted);">
                          ${esc(selected.honor_rank || "Investigator")} · ${selected.honor_total || 0} pts · ${selected.streak_days || 0}d streak
                        </div>
                      </div>
                    </div>
                    <div class="wa-thread-actions">
                      <button type="button" class="chip" data-wa-quick="nudge" data-wa-text="⚡ Quick nudge — lock in for today!">⚡ Nudge</button>
                      <button type="button" class="chip" data-wa-quick="respect" data-wa-text="👏 Respect — solid grind today!">👏 Respect</button>
                      <button id="waThreadRefreshBtn" type="button" class="chip">↻</button>
                    </div>
                  </header>
                  <div id="waChatError" class="dn-auth-err" style="margin:10px 14px 0;" ${dmState.error ? "" : "hidden"}>
                    ${esc(dmState.error)}${showRlsHint ? " — Run the updated supabase/schema.sql in Supabase SQL Editor to enable open chats without requests." : ""}
                  </div>
                  <div id="waMessagesFeed" class="wa-feed">
                    ${buildChatFeedHtml(dmState.messages, selected)}
                  </div>
                  <form id="waChatForm" class="wa-composer">
                    <input id="waChatInput" class="compose-input compose-grow" type="text" maxlength="1000" value="${esc(draftVal)}" placeholder="Message ${esc(selected.username || "member")}..." required />
                    <button id="waSendBtn" type="submit" class="btn btn-primary" ${dmState.sending ? "disabled" : ""}>Send</button>
                  </form>`
                : `<div class="wa-empty-thread">
                    <div style="font-size:15px;font-weight:700;color:var(--text);">Task Force Direct Chats</div>
                    <div style="font-size:13px;">Select any member from the left to start messaging directly.</div>
                  </div>`
            }
          </section>
        </div>
      `;

      const feedEl = mainEl.querySelector("#waMessagesFeed");
      if (feedEl) feedEl.scrollTop = feedEl.scrollHeight;

      mainEl.querySelector("#waRefreshBtn")?.addEventListener("click", () => {
        dmState.buddyId = null;
        refreshChatsData(sidebarEl, mainEl, { background: false });
      });

      const searchEl = mainEl.querySelector("#waMemberSearch");
      if (searchEl) {
        searchEl.addEventListener("input", () => {
          chatState.search = searchEl.value;
          const listEl = mainEl.querySelector("#waMembersList");
          if (listEl) listEl.innerHTML = buildMembersListHtml(getSortedChatMembers());
        });
      }

      const membersListEl = mainEl.querySelector("#waMembersList");
      if (membersListEl) {
        membersListEl.addEventListener("click", (e) => {
          const row = e.target.closest("[data-chat-member]");
          if (!row) return;
          const pickedId = row.dataset.chatMember;
          chatState.selectedId = pickedId;
          chatState.mobileOpen = true;
          dmState = { buddyId: null, loading: false, messages: [], error: "", sending: false };
          renderChats(sidebarEl, mainEl, true);
          const inp = mainEl.querySelector("#waChatInput");
          if (inp) inp.focus();
        });
      }

      mainEl.querySelector("#waBackBtn")?.addEventListener("click", () => {
        chatState.mobileOpen = false;
        renderChats(sidebarEl, mainEl, true);
      });

      mainEl.querySelector("#waThreadRefreshBtn")?.addEventListener("click", () => {
        if (selected) loadActiveChatThread(selected.user_id, mainEl, { background: false });
      });

      const sendChatMessage = async (bodyText, kind = "text") => {
        if (!selected || !cloud?.sendMessage || dmState.sending) return;
        const txt = String(bodyText || "").trim();
        if (!txt) return;
        dmState.sending = true;
        const sendBtn = mainEl.querySelector("#waSendBtn");
        if (sendBtn) sendBtn.disabled = true;
        try {
          const res = await cloud.sendMessage(selected.user_id, txt, kind);
          if (res?.ok && res.messageRow) {
            dmState.messages = [...(dmState.messages || []), res.messageRow];
            chatState.inboxMap[selected.user_id] = res.messageRow;
            dmState.error = "";
            if (kind === "text") chatState.drafts[selected.user_id] = "";
            const feed = mainEl.querySelector("#waMessagesFeed");
            if (feed) {
              feed.innerHTML = buildChatFeedHtml(dmState.messages, selected);
              feed.scrollTop = feed.scrollHeight;
            }
            const list = mainEl.querySelector("#waMembersList");
            if (list) list.innerHTML = buildMembersListHtml(getSortedChatMembers());
            const errBox = mainEl.querySelector("#waChatError");
            if (errBox) {
              errBox.textContent = "";
              errBox.hidden = true;
            }
          } else {
            dmState.error = res?.message || "Failed to send message";
            const errBox = mainEl.querySelector("#waChatError");
            if (errBox) {
              const needsSql =
                dmState.error.includes("row-level security") ||
                dmState.error.includes("buddy_requests") ||
                dmState.error.includes("42501");
              errBox.textContent = `${dmState.error}${needsSql ? " — Run the updated supabase/schema.sql in Supabase SQL Editor to enable open chats without requests." : ""}`;
              errBox.hidden = false;
            }
            showToast(dmState.error);
          }
        } finally {
          dmState.sending = false;
          if (sendBtn) sendBtn.disabled = false;
        }
      };

      const chatInputEl = mainEl.querySelector("#waChatInput");
      if (chatInputEl && selected) {
        chatInputEl.addEventListener("input", () => {
          chatState.drafts[selected.user_id] = chatInputEl.value;
        });
      }

      mainEl.querySelector("#waChatForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!chatInputEl) return;
        const val = chatInputEl.value.trim();
        if (!val) return;
        chatInputEl.value = "";
        await sendChatMessage(val, "text");
        chatInputEl.focus();
      });

      mainEl.querySelectorAll("[data-wa-quick]").forEach((btn) => {
        btn.addEventListener("click", () => sendChatMessage(btn.dataset.waText, btn.dataset.waQuick));
      });
    }

    const academy = window.createAcademy(ctx, { esc, isoOffset, fmtStudy, fmtClock, pickTodayProblems, buildGoals2027List });

    function render(section, sidebarEl, mainEl) {
      if (section !== "chats") stopChatPolling();
      if (academy.render(section, sidebarEl, mainEl)) return;
      if (section === "today") renderToday(sidebarEl, mainEl);
      else if (section === "dashboard") renderDashboardView(sidebarEl, mainEl);
      else if (section === "daily") renderDaily(sidebarEl, mainEl);
      else if (section === "longterm") renderLongTerm(sidebarEl, mainEl);
      else if (section === "goals2027") renderGoals2027(sidebarEl, mainEl);
      else if (section === "health") renderHealth(sidebarEl, mainEl);
      else if (section === "projects") renderProjects(sidebarEl, mainEl);
      else if (section === "scratchpad") renderScratchpad(sidebarEl, mainEl);
      else if (section === "leaderboard") renderLeaderboard(sidebarEl, mainEl);
      else if (section === "chats") renderChats(sidebarEl, mainEl);
    }

    function selectChatBuddy(buddyId) {
      if (!buddyId) return;
      chatState.selectedId = buddyId;
      chatState.mobileOpen = true;
      dmState = { buddyId: null, loading: false, messages: [], error: "", sending: false };
    }

    function resetCloudViewState() {
      stopChatPolling();
      lbState = { loading: false, fetchedAt: 0, players: [], currentUserId: null, error: "" };
      chatState = {
        selectedId: null,
        search: "",
        mobileOpen: false,
        inboxLoading: false,
        inboxFetchedAt: 0,
        inboxMap: {},
        pollTimer: null,
        drafts: {},
      };
      dmState = { buddyId: null, loading: false, messages: [], error: "", sending: false };
      lbSelectedId = null;
    }

    return { render, academy, computeStudyStats, fmtStudy, fmtClock, countHealthTargetsMet, selectChatBuddy, resetCloudViewState };
  }

  window.DeathNoteSections = {
    createController: renderSectionsController,
    getGoals2027Stats,
  };
})();
