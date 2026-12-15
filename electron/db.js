const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const MAX_BACKUPS = 14;

const DEFAULT_HEALTH_CONFIG = {
  mealsTarget: 2,
  waterTargetL: 3.0,
  sleepTargetH: 7.5,
  exerciseEnabled: true,
  exerciseLabel: "Workout / Walk",
};

class TrackerDatabase {
  constructor({ userDataDir, documentsDir, appDir, resourcesDir }) {
    this.userDataDir = userDataDir;
    this.appDir = appDir;
    this.resourcesDir = resourcesDir;
    this.dbPath = path.join(userDataDir, "lc450.db");
    this.backupsDir = path.join(userDataDir, "backups");
    this.externalBackupDir = path.join(documentsDir, "LC450-Backups");
    this.externalHistoryDir = path.join(this.externalBackupDir, "history");
    this.externalLatestDb = path.join(this.externalBackupDir, "lc450-latest.db");
    this.externalLatestJson = path.join(this.externalBackupDir, "lc450-latest.json");
    this.SQL = null;
    this.db = null;
  }

  async init() {
    fs.mkdirSync(this.userDataDir, { recursive: true });
    fs.mkdirSync(this.backupsDir, { recursive: true });
    fs.mkdirSync(this.externalBackupDir, { recursive: true });
    fs.mkdirSync(this.externalHistoryDir, { recursive: true });

    const wasmPath = require.resolve("sql.js/dist/sql-wasm.wasm");
    this.SQL = await initSqlJs({
      locateFile: () => wasmPath,
    });

    const isFirstRun = !fs.existsSync(this.dbPath);
    if (isFirstRun) {
      if (fs.existsSync(this.externalLatestDb)) {
        const restoredBuf = fs.readFileSync(this.externalLatestDb);
        this.db = new this.SQL.Database(restoredBuf);
        this._createSchema();
        this._ensureDefaultScratchPage();
        this._setMeta("restored_from", this.externalLatestDb);
        this._setMeta("restored_at", new Date().toISOString());
        this._persist();
        this.createBackup("restored");
      } else {
        this.db = new this.SQL.Database();
        this._createSchema();
        this._seedInitialData();
        this._ensureDefaultScratchPage();
        this._persist();
        this.createBackup("initial");
      }
    } else {
      const fileBuffer = fs.readFileSync(this.dbPath);
      this.db = new this.SQL.Database(fileBuffer);
      this._createSchema();
      this._ensureDefaultScratchPage();
      this._syncExternalLatest();
      this._ensureDailyBackup();
    }
  }

  _createSchema() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS solved_problems (
        problem_id INTEGER PRIMARY KEY,
        solved_date TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS review_flags (
        problem_id INTEGER PRIMARY KEY,
        flagged_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS problem_notes (
        problem_id INTEGER PRIMARY KEY,
        time_complexity TEXT NOT NULL DEFAULT '',
        space_complexity TEXT NOT NULL DEFAULT '',
        pattern TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS ui_prefs (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS daily_tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        bucket TEXT NOT NULL DEFAULT 'Today',
        priority TEXT NOT NULL DEFAULT 'Normal',
        due_date TEXT NOT NULL DEFAULT '',
        done INTEGER NOT NULL DEFAULT 0,
        done_date TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Active',
        stack TEXT NOT NULL DEFAULT '',
        repo_url TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS project_tasks (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        title TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'Feature',
        done INTEGER NOT NULL DEFAULT 0,
        done_date TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS scratch_pages (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS health_logs (
        log_date TEXT PRIMARY KEY,
        meals INTEGER NOT NULL DEFAULT 0,
        water_l REAL NOT NULL DEFAULT 0,
        sleep_h REAL NOT NULL DEFAULT 0,
        exercise_done INTEGER NOT NULL DEFAULT 0,
        exercise_note TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS long_term_goals (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        horizon TEXT NOT NULL DEFAULT 'Monthly',
        deadline TEXT NOT NULL DEFAULT '',
        progress_cur INTEGER NOT NULL DEFAULT 0,
        progress_target INTEGER NOT NULL DEFAULT 1,
        done INTEGER NOT NULL DEFAULT 0,
        done_date TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS study_sessions (
        id TEXT PRIMARY KEY,
        session_date TEXT NOT NULL,
        seconds INTEGER NOT NULL DEFAULT 0,
        label TEXT NOT NULL DEFAULT 'Focus Session',
        created_at TEXT NOT NULL
      );
    `);
  }

  _ensureDefaultScratchPage() {
    const stmt = this.db.prepare(`SELECT COUNT(*) AS cnt FROM scratch_pages`);
    const cnt = stmt.step() ? Number(stmt.getAsObject().cnt) : 0;
    stmt.free();
    if (cnt === 0) {
      const now = new Date().toISOString();
      this.db.run(
        `INSERT INTO scratch_pages (id, title, content, updated_at) VALUES (?, ?, ?, ?)`,
        [
          "page-welcome",
          "Quick Notes",
          "Write down ideas, study notes, formulas, or plans here.",
          now,
        ]
      );
    }
  }

  _findSeedJsonPath() {
    return fs.existsSync(this.externalLatestJson) ? this.externalLatestJson : null;
  }

  _loadBaselineFromDataJs() {
    return { solved: {}, review: {}, notes: {}, collapsedTopics: {} };
  }

  _seedInitialData() {
    const seedPath = this._findSeedJsonPath();
    let seed = null;
    if (seedPath) {
      try {
        seed = JSON.parse(fs.readFileSync(seedPath, "utf-8"));
      } catch {
        seed = null;
      }
    }
    if (!seed || typeof seed.solved !== "object") {
      seed = this._loadBaselineFromDataJs();
    }
    this._applyFullState(seed);
    this._setMeta("migrated_from", seedPath || "fresh-install");
    this._setMeta("created_at", new Date().toISOString());
  }

  _setMeta(key, value) {
    this.db.run(
      `INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [String(key), String(value)]
    );
  }

  _getMeta(key) {
    const stmt = this.db.prepare(`SELECT value FROM meta WHERE key = ?`);
    stmt.bind([String(key)]);
    const row = stmt.step() ? stmt.getAsObject() : null;
    stmt.free();
    return row ? row.value : null;
  }

  _atomicWrite(targetPath, data) {
    const tmpPath = `${targetPath}.tmp`;
    fs.writeFileSync(tmpPath, data);
    fs.renameSync(tmpPath, targetPath);
  }

  _syncExternalLatest(binaryBuffer = null) {
    try {
      fs.mkdirSync(this.externalBackupDir, { recursive: true });
      const buf = binaryBuffer || Buffer.from(this.db.export());
      this._atomicWrite(this.externalLatestDb, buf);
      this._atomicWrite(this.externalLatestJson, JSON.stringify(this.getState(), null, 2) + "\n");
    } catch {
      // Best-effort external mirror
    }
  }

  _persist() {
    const binary = Buffer.from(this.db.export());
    this._atomicWrite(this.dbPath, binary);
    this._syncExternalLatest(binary);
  }

  _todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  _ensureDailyBackup() {
    const today = this._todayIso();
    const lastBackupDay = this._getMeta("last_daily_backup");
    if (lastBackupDay !== today) {
      this.createBackup("daily");
      this._setMeta("last_daily_backup", today);
      this._persist();
    }
  }

  createBackup(reason = "manual") {
    fs.mkdirSync(this.backupsDir, { recursive: true });
    fs.mkdirSync(this.externalHistoryDir, { recursive: true });

    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeReason = String(reason).replace(/[^a-zA-Z0-9_-]/g, "");
    const baseName = `lc450-${stamp}-${safeReason}`;
    const dbBytes = fs.existsSync(this.dbPath)
      ? fs.readFileSync(this.dbPath)
      : Buffer.from(this.db.export());
    const jsonText = JSON.stringify(this.getState(), null, 2) + "\n";

    fs.writeFileSync(path.join(this.backupsDir, `${baseName}.db`), dbBytes);
    fs.writeFileSync(path.join(this.backupsDir, `${baseName}.json`), jsonText, "utf-8");

    const extDbPath = path.join(this.externalHistoryDir, `${baseName}.db`);
    const extJsonPath = path.join(this.externalHistoryDir, `${baseName}.json`);
    fs.writeFileSync(extDbPath, dbBytes);
    fs.writeFileSync(extJsonPath, jsonText, "utf-8");

    this._setMeta("last_backup_at", new Date().toISOString());
    if (reason === "daily") {
      this._setMeta("last_daily_backup", this._todayIso());
    }
    this._persist();
    this._pruneDir(this.backupsDir);
    this._pruneDir(this.externalHistoryDir);

    return {
      dbBackupPath: extDbPath,
      jsonBackupPath: extJsonPath,
      timestamp: new Date().toISOString(),
    };
  }

  _pruneDir(dirPath) {
    const entries = fs
      .readdirSync(dirPath)
      .filter((f) => f.endsWith(".db"))
      .sort()
      .reverse();
    for (const oldDb of entries.slice(MAX_BACKUPS)) {
      const base = oldDb.slice(0, -3);
      try {
        fs.unlinkSync(path.join(dirPath, oldDb));
      } catch {}
      try {
        fs.unlinkSync(path.join(dirPath, `${base}.json`));
      } catch {}
    }
  }

  _queryAll(sql) {
    const stmt = this.db.prepare(sql);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject());
    stmt.free();
    return rows;
  }

  getState() {
    const solved = {};
    for (const r of this._queryAll(`SELECT problem_id, solved_date FROM solved_problems`)) {
      solved[String(r.problem_id)] = r.solved_date;
    }

    const review = {};
    for (const r of this._queryAll(`SELECT problem_id FROM review_flags`)) {
      review[String(r.problem_id)] = true;
    }

    const notes = {};
    for (const r of this._queryAll(
      `SELECT problem_id, time_complexity, space_complexity, pattern, body FROM problem_notes`
    )) {
      notes[String(r.problem_id)] = {
        time: r.time_complexity || "",
        space: r.space_complexity || "",
        pattern: r.pattern || "",
        body: r.body || "",
      };
    }

    const collapsedTopics = this.getUiPref("collapsedTopics", {}) || {};
    const username = this.getUiPref("username", "") || "";
    const theme = this.getUiPref("theme", "deathnote") || "deathnote";
    const rawTrack = this.getUiPref("questionTrack", "450");
    const questionTrack = rawTrack === "250" ? "250" : "450";
    const dailyLcQuota = Number(this.getUiPref("dailyLcQuota", 2)) || 2;
    const srsEnabledRaw = this.getUiPref("srsEnabled", true);
    const srsEnabled = srsEnabledRaw !== false;
    const srsData = this.getUiPref("srsData", {}) || {};
    const problemConfidence = this.getUiPref("problemConfidence", {}) || {};
    const restDatesRaw = this.getUiPref("restDates", []);
    const restDates = Array.isArray(restDatesRaw) ? restDatesRaw : [];
    const timerSoundRaw = this.getUiPref("timerSoundEnabled", true);
    const timerSoundEnabled = timerSoundRaw !== false;
    const healthConfig = {
      ...DEFAULT_HEALTH_CONFIG,
      ...(this.getUiPref("healthConfig", {}) || {}),
    };
    const rawG27 = this.getUiPref("goals2027", {});
    const goals2027 = {
      statuses: rawG27 && typeof rawG27.statuses === "object" && rawG27.statuses ? rawG27.statuses : {},
      links: rawG27 && typeof rawG27.links === "object" && rawG27.links ? rawG27.links : {},
      notes: rawG27 && typeof rawG27.notes === "object" && rawG27.notes ? rawG27.notes : {},
      custom: Array.isArray(rawG27?.custom) ? rawG27.custom : [],
    };

    const dailyTasks = this._queryAll(
      `SELECT id, title, bucket, priority, due_date, done, done_date, created_at FROM daily_tasks ORDER BY done ASC, created_at DESC`
    ).map((r) => ({
      id: r.id,
      title: r.title,
      bucket: r.bucket,
      priority: r.priority,
      dueDate: r.due_date || "",
      done: Boolean(r.done),
      doneDate: r.done_date || "",
      createdAt: r.created_at,
    }));

    const projects = this._queryAll(
      `SELECT id, name, status, stack, repo_url, notes, created_at FROM projects ORDER BY created_at DESC`
    ).map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      stack: r.stack || "",
      repoUrl: r.repo_url || "",
      notes: r.notes || "",
      createdAt: r.created_at,
    }));

    const projectTasks = this._queryAll(
      `SELECT id, project_id, title, kind, done, done_date, created_at FROM project_tasks ORDER BY done ASC, created_at DESC`
    ).map((r) => ({
      id: r.id,
      projectId: r.project_id,
      title: r.title,
      kind: r.kind || "Feature",
      done: Boolean(r.done),
      doneDate: r.done_date || "",
      createdAt: r.created_at,
    }));

    const scratchPages = this._queryAll(
      `SELECT id, title, content, updated_at FROM scratch_pages ORDER BY updated_at DESC`
    ).map((r) => ({
      id: r.id,
      title: r.title,
      content: r.content || "",
      updatedAt: r.updated_at,
    }));

    const healthLogs = {};
    for (const r of this._queryAll(
      `SELECT log_date, meals, water_l, sleep_h, exercise_done, exercise_note FROM health_logs ORDER BY log_date DESC`
    )) {
      healthLogs[r.log_date] = {
        meals: Number(r.meals) || 0,
        waterL: Number(r.water_l) || 0,
        sleepH: Number(r.sleep_h) || 0,
        exerciseDone: Boolean(r.exercise_done),
        exerciseNote: r.exercise_note || "",
      };
    }

    const longTermGoals = this._queryAll(
      `SELECT id, title, horizon, deadline, progress_cur, progress_target, done, done_date, notes, created_at FROM long_term_goals ORDER BY done ASC, deadline ASC, created_at DESC`
    ).map((r) => ({
      id: r.id,
      title: r.title,
      horizon: r.horizon || "Monthly",
      deadline: r.deadline || "",
      progressCur: Number(r.progress_cur) || 0,
      progressTarget: Math.max(1, Number(r.progress_target) || 1),
      done: Boolean(r.done),
      doneDate: r.done_date || "",
      notes: r.notes || "",
      createdAt: r.created_at,
    }));

    const studySessions = this._queryAll(
      `SELECT id, session_date, seconds, label, created_at FROM study_sessions ORDER BY created_at DESC`
    ).map((r) => ({
      id: r.id,
      date: r.session_date,
      seconds: Number(r.seconds) || 0,
      label: r.label || "Focus Session",
      createdAt: r.created_at,
    }));

    return {
      solved,
      review,
      notes,
      collapsedTopics,
      username,
      theme,
      questionTrack,
      dailyLcQuota,
      srsEnabled,
      srsData,
      problemConfidence,
      restDates,
      timerSoundEnabled,
      healthConfig,
      healthLogs,
      longTermGoals,
      goals2027,
      studySessions,
      dailyTasks,
      projects,
      projectTasks,
      scratchPages,
    };
  }

  _applyFullState(rawState) {
    const now = new Date().toISOString();
    const solvedIn = rawState && typeof rawState.solved === "object" ? rawState.solved : {};
    const reviewIn = rawState && typeof rawState.review === "object" ? rawState.review : {};
    const notesIn = rawState && typeof rawState.notes === "object" ? rawState.notes : {};
    const collapsedIn =
      rawState && typeof rawState.collapsedTopics === "object" ? rawState.collapsedTopics : {};

    this.db.run("BEGIN TRANSACTION");
    try {
      this.db.run("DELETE FROM solved_problems");
      this.db.run("DELETE FROM review_flags");
      this.db.run("DELETE FROM problem_notes");

      const sIns = this.db.prepare(
        `INSERT INTO solved_problems (problem_id, solved_date, updated_at) VALUES (?, ?, ?)`
      );
      for (const [k, v] of Object.entries(solvedIn)) {
        const pid = Number(k);
        if (Number.isInteger(pid) && pid > 0 && v) sIns.run([pid, String(v), now]);
      }
      sIns.free();

      const rIns = this.db.prepare(`INSERT INTO review_flags (problem_id, flagged_at) VALUES (?, ?)`);
      for (const [k, v] of Object.entries(reviewIn)) {
        const pid = Number(k);
        if (Number.isInteger(pid) && pid > 0 && v) rIns.run([pid, now]);
      }
      rIns.free();

      const nIns = this.db.prepare(
        `INSERT INTO problem_notes (problem_id, time_complexity, space_complexity, pattern, body, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
      );
      for (const [k, v] of Object.entries(notesIn)) {
        const pid = Number(k);
        if (!Number.isInteger(pid) || pid <= 0 || !v || typeof v !== "object") continue;
        const time = String(v.time || "");
        const space = String(v.space || "");
        const pattern = String(v.pattern || "");
        const body = String(v.body || "");
        if ([time, space, pattern, body].some((x) => x.trim().length > 0)) {
          nIns.run([pid, time, space, pattern, body, now]);
        }
      }
      nIns.free();

      const cleanCollapsed = {};
      for (const [k, v] of Object.entries(collapsedIn)) {
        if (v) cleanCollapsed[String(k)] = true;
      }
      this.db.run(
        `INSERT INTO ui_prefs (key, value) VALUES ('collapsedTopics', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [JSON.stringify(cleanCollapsed)]
      );

      if (rawState && typeof rawState.username === "string" && rawState.username.trim()) {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('username', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.username.trim())]
        );
      }

      if (rawState && typeof rawState.theme === "string" && rawState.theme.trim()) {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('theme', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.theme.trim())]
        );
      }

      if (rawState?.questionTrack === "250" || rawState?.questionTrack === "450") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('questionTrack', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.questionTrack)]
        );
      }

      if (Number(rawState?.dailyLcQuota) > 0) {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('dailyLcQuota', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(Number(rawState.dailyLcQuota))]
        );
      }

      if (typeof rawState?.srsEnabled === "boolean") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('srsEnabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.srsEnabled)]
        );
      }

      if (rawState?.srsData && typeof rawState.srsData === "object") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('srsData', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.srsData)]
        );
      }

      if (rawState?.problemConfidence && typeof rawState.problemConfidence === "object") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('problemConfidence', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.problemConfidence)]
        );
      }

      if (Array.isArray(rawState?.restDates)) {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('restDates', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.restDates)]
        );
      }

      if (typeof rawState?.timerSoundEnabled === "boolean") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('timerSoundEnabled', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.timerSoundEnabled)]
        );
      }

      if (rawState?.healthConfig && typeof rawState.healthConfig === "object") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('healthConfig', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify({ ...DEFAULT_HEALTH_CONFIG, ...rawState.healthConfig })]
        );
      }

      if (rawState?.goals2027 && typeof rawState.goals2027 === "object") {
        this.db.run(
          `INSERT INTO ui_prefs (key, value) VALUES ('goals2027', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
          [JSON.stringify(rawState.goals2027)]
        );
      }

      if (Array.isArray(rawState?.dailyTasks)) {
        this.db.run("DELETE FROM daily_tasks");
        const ins = this.db.prepare(
          `INSERT INTO daily_tasks (id, title, bucket, priority, due_date, done, done_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        );
        for (const t of rawState.dailyTasks) {
          if (!t?.id || !t?.title) continue;
          ins.run([
            String(t.id),
            String(t.title),
            String(t.bucket || "Today"),
            String(t.priority || "Normal"),
            String(t.dueDate || ""),
            t.done ? 1 : 0,
            String(t.doneDate || ""),
            String(t.createdAt || now),
          ]);
        }
        ins.free();
      }

      if (Array.isArray(rawState?.projects)) {
        this.db.run("DELETE FROM projects");
        const ins = this.db.prepare(
          `INSERT INTO projects (id, name, status, stack, repo_url, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        for (const p of rawState.projects) {
          if (!p?.id || !p?.name) continue;
          ins.run([
            String(p.id),
            String(p.name),
            String(p.status || "Active"),
            String(p.stack || ""),
            String(p.repoUrl || ""),
            String(p.notes || ""),
            String(p.createdAt || now),
          ]);
        }
        ins.free();
      }

      if (Array.isArray(rawState?.projectTasks)) {
        this.db.run("DELETE FROM project_tasks");
        const ins = this.db.prepare(
          `INSERT INTO project_tasks (id, project_id, title, kind, done, done_date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        for (const t of rawState.projectTasks) {
          if (!t?.id || !t?.projectId || !t?.title) continue;
          ins.run([
            String(t.id),
            String(t.projectId),
            String(t.title),
            String(t.kind || "Feature"),
            t.done ? 1 : 0,
            String(t.doneDate || ""),
            String(t.createdAt || now),
          ]);
        }
        ins.free();
      }

      if (rawState?.healthLogs && typeof rawState.healthLogs === "object") {
        this.db.run("DELETE FROM health_logs");
        const ins = this.db.prepare(
          `INSERT INTO health_logs (log_date, meals, water_l, sleep_h, exercise_done, exercise_note, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
        );
        for (const [dt, v] of Object.entries(rawState.healthLogs)) {
          if (!v || typeof v !== "object") continue;
          ins.run([
            String(dt),
            Number(v.meals) || 0,
            Number(v.waterL) || 0,
            Number(v.sleepH) || 0,
            v.exerciseDone ? 1 : 0,
            String(v.exerciseNote || ""),
            now,
          ]);
        }
        ins.free();
      }

      if (Array.isArray(rawState?.longTermGoals)) {
        this.db.run("DELETE FROM long_term_goals");
        const ins = this.db.prepare(
          `INSERT INTO long_term_goals (id, title, horizon, deadline, progress_cur, progress_target, done, done_date, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        for (const g of rawState.longTermGoals) {
          if (!g?.id || !g?.title) continue;
          ins.run([
            String(g.id),
            String(g.title),
            String(g.horizon || "Monthly"),
            String(g.deadline || ""),
            Number(g.progressCur) || 0,
            Math.max(1, Number(g.progressTarget) || 1),
            g.done ? 1 : 0,
            String(g.doneDate || ""),
            String(g.notes || ""),
            String(g.createdAt || now),
          ]);
        }
        ins.free();
      }

      if (Array.isArray(rawState?.studySessions)) {
        this.db.run("DELETE FROM study_sessions");
        const ins = this.db.prepare(
          `INSERT INTO study_sessions (id, session_date, seconds, label, created_at) VALUES (?, ?, ?, ?, ?)`
        );
        for (const s of rawState.studySessions) {
          if (!s?.id || !s?.date) continue;
          ins.run([
            String(s.id),
            String(s.date),
            Number(s.seconds) || 0,
            String(s.label || "Focus Session"),
            String(s.createdAt || now),
          ]);
        }
        ins.free();
      }

      if (Array.isArray(rawState?.scratchPages)) {
        this.db.run("DELETE FROM scratch_pages");
        const ins = this.db.prepare(
          `INSERT INTO scratch_pages (id, title, content, updated_at) VALUES (?, ?, ?, ?)`
        );
        for (const s of rawState.scratchPages) {
          if (!s?.id || !s?.title) continue;
          ins.run([String(s.id), String(s.title), String(s.content || ""), String(s.updatedAt || now)]);
        }
        ins.free();
      }

      this.db.run("COMMIT");
    } catch (err) {
      this.db.run("ROLLBACK");
      throw err;
    }
  }

  updateProblem(id, patch) {
    const pid = Number(id);
    if (!Number.isInteger(pid) || pid <= 0) throw new Error("Invalid problem id");
    const now = new Date().toISOString();

    if (Object.prototype.hasOwnProperty.call(patch, "solved")) {
      if (patch.solved) {
        const dateVal = String(patch.date || this._todayIso());
        this.db.run(
          `INSERT INTO solved_problems (problem_id, solved_date, updated_at) VALUES (?, ?, ?) ON CONFLICT(problem_id) DO UPDATE SET solved_date = excluded.solved_date, updated_at = excluded.updated_at`,
          [pid, dateVal, now]
        );
      } else {
        this.db.run(`DELETE FROM solved_problems WHERE problem_id = ?`, [pid]);
      }
    }

    if (Object.prototype.hasOwnProperty.call(patch, "review")) {
      if (patch.review) {
        this.db.run(
          `INSERT INTO review_flags (problem_id, flagged_at) VALUES (?, ?) ON CONFLICT(problem_id) DO NOTHING`,
          [pid, now]
        );
      } else {
        this.db.run(`DELETE FROM review_flags WHERE problem_id = ?`, [pid]);
      }
    }

    if (Object.prototype.hasOwnProperty.call(patch, "note")) {
      const n = patch.note;
      const hasContent =
        n &&
        typeof n === "object" &&
        [n.time, n.space, n.pattern, n.body].some((x) => String(x || "").trim().length > 0);
      if (hasContent) {
        this.db.run(
          `INSERT INTO problem_notes (problem_id, time_complexity, space_complexity, pattern, body, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(problem_id) DO UPDATE SET time_complexity = excluded.time_complexity, space_complexity = excluded.space_complexity, pattern = excluded.pattern, body = excluded.body, updated_at = excluded.updated_at`,
          [pid, String(n.time || ""), String(n.space || ""), String(n.pattern || ""), String(n.body || ""), now]
        );
      } else {
        this.db.run(`DELETE FROM problem_notes WHERE problem_id = ?`, [pid]);
      }
    }

    this._persist();
    return this.getState();
  }

  // Daily Goals CRUD
  upsertDailyTask(task) {
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO daily_tasks (id, title, bucket, priority, due_date, done, done_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         bucket = excluded.bucket,
         priority = excluded.priority,
         due_date = excluded.due_date,
         done = excluded.done,
         done_date = excluded.done_date`,
      [
        String(task.id),
        String(task.title),
        String(task.bucket || "Today"),
        String(task.priority || "Normal"),
        String(task.dueDate || ""),
        task.done ? 1 : 0,
        task.done ? String(task.doneDate || this._todayIso()) : "",
        String(task.createdAt || now),
      ]
    );
    this._persist();
    return this.getState();
  }

  deleteDailyTask(id) {
    this.db.run(`DELETE FROM daily_tasks WHERE id = ?`, [String(id)]);
    this._persist();
    return this.getState();
  }

  // Projects & Project Tasks CRUD
  upsertProject(proj) {
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO projects (id, name, status, stack, repo_url, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         status = excluded.status,
         stack = excluded.stack,
         repo_url = excluded.repo_url,
         notes = excluded.notes`,
      [
        String(proj.id),
        String(proj.name),
        String(proj.status || "Active"),
        String(proj.stack || ""),
        String(proj.repoUrl || ""),
        String(proj.notes || ""),
        String(proj.createdAt || now),
      ]
    );
    this._persist();
    return this.getState();
  }

  deleteProject(id) {
    this.db.run(`DELETE FROM project_tasks WHERE project_id = ?`, [String(id)]);
    this.db.run(`DELETE FROM projects WHERE id = ?`, [String(id)]);
    this._persist();
    return this.getState();
  }

  upsertProjectTask(task) {
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO project_tasks (id, project_id, title, kind, done, done_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         kind = excluded.kind,
         done = excluded.done,
         done_date = excluded.done_date`,
      [
        String(task.id),
        String(task.projectId),
        String(task.title),
        String(task.kind || "Feature"),
        task.done ? 1 : 0,
        task.done ? String(task.doneDate || this._todayIso()) : "",
        String(task.createdAt || now),
      ]
    );
    this._persist();
    return this.getState();
  }

  deleteProjectTask(id) {
    this.db.run(`DELETE FROM project_tasks WHERE id = ?`, [String(id)]);
    this._persist();
    return this.getState();
  }

  // Health Config & Daily Log
  setHealthConfig(cfg) {
    const merged = { ...DEFAULT_HEALTH_CONFIG, ...(cfg || {}) };
    this.setUiPref("healthConfig", merged);
    return this.getState();
  }

  upsertHealthLog(logDate, entry) {
    const now = new Date().toISOString();
    const dt = String(logDate || this._todayIso());
    this.db.run(
      `INSERT INTO health_logs (log_date, meals, water_l, sleep_h, exercise_done, exercise_note, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(log_date) DO UPDATE SET
         meals = excluded.meals,
         water_l = excluded.water_l,
         sleep_h = excluded.sleep_h,
         exercise_done = excluded.exercise_done,
         exercise_note = excluded.exercise_note,
         updated_at = excluded.updated_at`,
      [
        dt,
        Math.max(0, Number(entry.meals) || 0),
        Math.max(0, Math.round((Number(entry.waterL) || 0) * 100) / 100),
        Math.max(0, Math.round((Number(entry.sleepH) || 0) * 10) / 10),
        entry.exerciseDone ? 1 : 0,
        String(entry.exerciseNote || ""),
        now,
      ]
    );
    this._persist();
    return this.getState();
  }

  // Long-Term Goals CRUD
  upsertLongTermGoal(goal) {
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO long_term_goals (id, title, horizon, deadline, progress_cur, progress_target, done, done_date, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         horizon = excluded.horizon,
         deadline = excluded.deadline,
         progress_cur = excluded.progress_cur,
         progress_target = excluded.progress_target,
         done = excluded.done,
         done_date = excluded.done_date,
         notes = excluded.notes`,
      [
        String(goal.id),
        String(goal.title),
        String(goal.horizon || "Monthly"),
        String(goal.deadline || ""),
        Math.max(0, Number(goal.progressCur) || 0),
        Math.max(1, Number(goal.progressTarget) || 1),
        goal.done ? 1 : 0,
        goal.done ? String(goal.doneDate || this._todayIso()) : "",
        String(goal.notes || ""),
        String(goal.createdAt || now),
      ]
    );
    this._persist();
    return this.getState();
  }

  deleteLongTermGoal(id) {
    this.db.run(`DELETE FROM long_term_goals WHERE id = ?`, [String(id)]);
    this._persist();
    return this.getState();
  }

  // Study Timer Sessions
  addStudySession(session) {
    const now = new Date().toISOString();
    const secs = Math.max(1, Math.round(Number(session.seconds) || 0));
    this.db.run(
      `INSERT INTO study_sessions (id, session_date, seconds, label, created_at) VALUES (?, ?, ?, ?, ?)`,
      [
        String(session.id || `ss-${Date.now()}`),
        String(session.date || this._todayIso()),
        secs,
        String(session.label || "Focus Session"),
        String(session.createdAt || now),
      ]
    );
    this._persist();
    return this.getState();
  }

  // Scratchpad CRUD
  upsertScratchPage(page) {
    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO scratch_pages (id, title, content, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         content = excluded.content,
         updated_at = excluded.updated_at`,
      [String(page.id), String(page.title || "Untitled Page"), String(page.content || ""), now]
    );
    this._persist();
    return this.getState();
  }

  deleteScratchPage(id) {
    this.db.run(`DELETE FROM scratch_pages WHERE id = ?`, [String(id)]);
    this._ensureDefaultScratchPage();
    this._persist();
    return this.getState();
  }

  setCollapsedTopics(collapsedTopics) {
    const clean = {};
    if (collapsedTopics && typeof collapsedTopics === "object") {
      for (const [k, v] of Object.entries(collapsedTopics)) {
        if (v) clean[String(k)] = true;
      }
    }
    this.db.run(
      `INSERT INTO ui_prefs (key, value) VALUES ('collapsedTopics', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [JSON.stringify(clean)]
    );
    this._persist();
    return this.getState();
  }

  getUiPref(key, fallback = null) {
    const stmt = this.db.prepare(`SELECT value FROM ui_prefs WHERE key = ?`);
    stmt.bind([String(key)]);
    const row = stmt.step() ? stmt.getAsObject() : null;
    stmt.free();
    if (!row) return fallback;
    try {
      return JSON.parse(row.value);
    } catch {
      return row.value;
    }
  }

  setUiPref(key, value) {
    this.db.run(
      `INSERT INTO ui_prefs (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [String(key), JSON.stringify(value)]
    );
    this._persist();
  }

  replaceState(nextState, reason = "import") {
    this.createBackup(`before-${reason}`);
    this._applyFullState(nextState);
    this._ensureDefaultScratchPage();
    this._persist();
    return this.getState();
  }

  resetToBaseline() {
    this.createBackup("before-reset");
    const baseline = this._loadBaselineFromDataJs();
    baseline.srsData = {};
    baseline.problemConfidence = {};
    this._applyFullState(baseline);
    this._persist();
    return this.getState();
  }

  getInfo() {
    const backups = fs
      .readdirSync(this.externalHistoryDir)
      .filter((f) => f.endsWith(".db"))
      .sort()
      .reverse();
    const state = this.getState();
    return {
      engine: "SQLite (sql.js) + Uninstall-Safe Mirror",
      dbPath: this.dbPath,
      backupsDir: this.externalBackupDir,
      backupCount: backups.length,
      latestBackup: backups[0] || null,
      lastBackupAt: this._getMeta("last_backup_at"),
      solvedCount: Object.keys(state.solved).length,
      notesCount: Object.keys(state.notes).length,
      reviewCount: Object.keys(state.review).length,
    };
  }

  close() {
    if (this.db) {
      this._persist();
      this.db.close();
      this.db = null;
    }
  }
}

module.exports = { TrackerDatabase };
