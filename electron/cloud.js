const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = "https://rjimwsgvpfjjzcrbjeiv.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_g7_0TwLCPyZwJ6dxTe_pfA_yIUNu9D1";

function localIsoOffset(daysDelta = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysDelta);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getHonorRank(honorTotal) {
  if (honorTotal >= 10000) return "Kira";
  if (honorTotal >= 6000) return "Shinigami";
  if (honorTotal >= 3000) return "L's Successor";
  if (honorTotal >= 1500) return "Near's Equal";
  if (honorTotal >= 800) return "Task Force";
  if (honorTotal >= 300) return "Investigator";
  return "Suspect";
}

function loadProblemMeta(appDir) {
  const map = new Map();
  try {
    const dataPath = path.join(appDir, "data.js");
    if (!fs.existsSync(dataPath)) return map;
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(dataPath, "utf-8"), ctx);
    for (const p of ctx.window?.LEETCODE_DATA?.problems || []) {
      map.set(String(p.id), p);
    }
  } catch {
    // Fallback empty metadata
  }
  return map;
}

function computeHonorMetrics(state, problemMeta) {
  const today = localIsoOffset(0);
  const monthPrefix = today.slice(0, 7);
  const quota = Math.max(1, Math.min(5, Number(state?.dailyLcQuota) || 2));
  const hCfg = state?.healthConfig || {
    mealsTarget: 2,
    waterTargetL: 3.0,
    sleepTargetH: 7.5,
    exerciseEnabled: true,
  };
  const healthTotal = hCfg.exerciseEnabled ? 4 : 3;

  const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

  const dayMap = {};
  const ensureDay = (dt) => {
    if (!dayMap[dt]) {
      dayMap[dt] = { lc: 0, studySec: 0, healthMet: 0, goals: 0 };
    }
    return dayMap[dt];
  };

  let preExistingLc = 0;
  let lcTotal = 0;
  let lcCore250 = 0;
  let lcEasy = 0;
  let lcMedium = 0;
  let lcHard = 0;
  let lcWeek = 0;
  const weekStart = localIsoOffset(-6);

  const recentActivity = [];

  for (const [pid, dt] of Object.entries(state?.solved || {})) {
    lcTotal++;
    const meta = problemMeta.get(String(pid));
    if (meta?.core250) lcCore250++;
    if (meta?.difficulty === "Easy") lcEasy++;
    else if (meta?.difficulty === "Medium") lcMedium++;
    else if (meta?.difficulty === "Hard") lcHard++;

    if (isDate(dt)) {
      ensureDay(dt).lc++;
      if (dt >= weekStart && dt <= today) lcWeek++;
      recentActivity.push({
        date: dt,
        type: "LeetCode",
        label: meta ? `#${meta.id} ${meta.title}` : `Problem #${pid}`,
      });
    } else if (dt) {
      preExistingLc++;
    }
  }

  let studyTodaySec = 0;
  let studyWeekSec = 0;
  let studyMonthSec = 0;
  let studyTotalSec = 0;

  for (const ss of state?.studySessions || []) {
    const sec = Math.max(0, Number(ss?.seconds) || 0);
    const dt = String(ss?.date || "");
    studyTotalSec += sec;
    if (isDate(dt)) {
      ensureDay(dt).studySec += sec;
      if (dt === today) studyTodaySec += sec;
      if (dt >= weekStart && dt <= today) studyWeekSec += sec;
      if (dt.startsWith(monthPrefix)) studyMonthSec += sec;
      recentActivity.push({
        date: dt,
        type: "Study",
        label: `${Math.max(1, Math.round(sec / 60))}m · ${ss?.label || "Focus Session"}`,
      });
    }
  }

  for (const [dt, entry] of Object.entries(state?.healthLogs || {})) {
    if (!isDate(dt) || !entry) continue;
    let met = 0;
    if ((Number(entry.meals) || 0) >= (hCfg.mealsTarget || 2)) met++;
    if ((Number(entry.waterL) || 0) >= (hCfg.waterTargetL || 3)) met++;
    if ((Number(entry.sleepH) || 0) >= (hCfg.sleepTargetH || 7.5)) met++;
    if (hCfg.exerciseEnabled && entry.exerciseDone) met++;
    ensureDay(dt).healthMet = Math.max(ensureDay(dt).healthMet, met);
  }

  let goalsDoneTotal = 0;
  for (const t of state?.dailyTasks || []) {
    if (t?.done) {
      goalsDoneTotal++;
      if (isDate(t.doneDate)) {
        ensureDay(t.doneDate).goals++;
        recentActivity.push({ date: t.doneDate, type: "Daily Goal", label: t.title });
      }
    }
  }
  for (const g of state?.longTermGoals || []) {
    if (g?.done) {
      goalsDoneTotal++;
      if (isDate(g.doneDate)) {
        ensureDay(g.doneDate).goals++;
        recentActivity.push({ date: g.doneDate, type: "Long-Term", label: g.title });
      }
    }
  }
  for (const pt of state?.projectTasks || []) {
    if (pt?.done) {
      goalsDoneTotal++;
      if (isDate(pt.doneDate)) {
        ensureDay(pt.doneDate).goals++;
        recentActivity.push({ date: pt.doneDate, type: "Project", label: pt.title });
      }
    }
  }

  const scoreDay = (d) => {
    const lcPts = Math.min(1, d.lc / quota) * 25;
    const studyPts = Math.min(1, d.studySec / 3600) * 25;
    const healthPts = Math.min(1, d.healthMet / Math.max(1, healthTotal)) * 25;
    const goalPts = d.goals >= 1 ? 25 : 0;
    return Math.round(lcPts + studyPts + healthPts + goalPts);
  };

  let datedHonor = 0;
  for (const dt of Object.keys(dayMap)) {
    datedHonor += scoreDay(dayMap[dt]);
  }
  // Pre-existing solves never grant Honor points so buddies always compete on a fair start.
  const honorTotal = datedHonor;
  const honorRank = getHonorRank(honorTotal);

  const weekBreakdown = [];
  const missedDates7 = [];
  let honorWeek = 0;
  let activeDays7 = 0;
  let healthWeekMetSum = 0;

  // Weekly Rest Day helper: max 1 planned rest day allowed per ISO week (Mon-Sun)
  const getWeekKey = (iso) => {
    const dtObj = new Date(`${iso}T00:00:00`);
    const day = dtObj.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    dtObj.setDate(dtObj.getDate() + diff);
    const y = dtObj.getFullYear();
    const m = String(dtObj.getMonth() + 1).padStart(2, "0");
    const dNum = String(dtObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${dNum}`;
  };
  const validRestSet = new Set();
  const restWeekUsed = new Set();
  const sortedRestDates = Array.isArray(state?.restDates)
    ? [...new Set(state.restDates.filter(isDate))].sort()
    : [];
  for (const rIso of sortedRestDates) {
    const wk = getWeekKey(rIso);
    if (!restWeekUsed.has(wk)) {
      restWeekUsed.add(wk);
      validRestSet.add(rIso);
    }
  }

  for (let i = -6; i <= 0; i++) {
    const dt = localIsoOffset(i);
    const d = dayMap[dt] || { lc: 0, studySec: 0, healthMet: 0, goals: 0 };
    const dayHonor = scoreDay(d);
    const isRest = validRestSet.has(dt);
    const missed = !isRest && dayHonor < 15 && d.lc === 0 && d.studySec < 300 && d.healthMet === 0 && d.goals === 0;
    if (missed) {
      missedDates7.push(dt);
    } else {
      activeDays7++;
    }
    honorWeek += dayHonor;
    healthWeekMetSum += d.healthMet;
    weekBreakdown.push({
      date: dt,
      studySec: d.studySec,
      lcCount: d.lc,
      healthMet: d.healthMet,
      healthTotal,
      goalsDone: d.goals,
      honor: dayHonor,
      missed,
      rest: isRest,
    });
  }

  const todayEntry = dayMap[today] || { healthMet: 0 };
  const healthWeekScore = Math.round((healthWeekMetSum / (7 * Math.max(1, healthTotal))) * 100);

  let streakDays = 0;
  for (let i = 0; i < 60; i++) {
    const dt = localIsoOffset(-i);
    const d = dayMap[dt];
    const hasActivity =
      validRestSet.has(dt) ||
      (d && (d.lc > 0 || d.studySec >= 300 || d.healthMet > 0 || d.goals > 0));
    if (hasActivity) {
      streakDays++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  recentActivity.sort((a, b) => b.date.localeCompare(a.date));

  return {
    honor_total: honorTotal,
    honor_week: honorWeek,
    honor_rank: honorRank,
    study_today_sec: studyTodaySec,
    study_week_sec: studyWeekSec,
    study_month_sec: studyMonthSec,
    study_total_sec: studyTotalSec,
    lc_total: lcTotal,
    lc_core250: lcCore250,
    lc_week: lcWeek,
    lc_easy: lcEasy,
    lc_medium: lcMedium,
    lc_hard: lcHard,
    health_today_met: todayEntry.healthMet || 0,
    health_today_total: healthTotal,
    health_week_score: healthWeekScore,
    goals_done_total: goalsDoneTotal,
    active_days_7: activeDays7,
    missed_days_7: missedDates7.length,
    missed_dates_7: missedDates7,
    rest_dates: [...validRestSet],
    streak_days: streakDays,
    week_breakdown: weekBreakdown,
    recent_activity: recentActivity.slice(0, 10),
  };
}

class CloudManager {
  constructor({ userDataDir, appDir, db }) {
    this.userDataDir = userDataDir;
    this.appDir = appDir;
    this.db = db;
    this.sessionPath = path.join(userDataDir, "supabase-session.json");
    this.problemMeta = loadProblemMeta(appDir);
    this.syncTimer = null;
    this.oauthServer = null;

    const storage = this._createFileStorage();
    this.supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        flowType: "pkce",
        storage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }

  _createFileStorage() {
    const readStore = () => {
      try {
        if (!fs.existsSync(this.sessionPath)) return {};
        return JSON.parse(fs.readFileSync(this.sessionPath, "utf-8")) || {};
      } catch {
        return {};
      }
    };
    const writeStore = (obj) => {
      try {
        fs.mkdirSync(this.userDataDir, { recursive: true });
        const tmp = `${this.sessionPath}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), "utf-8");
        fs.renameSync(tmp, this.sessionPath);
      } catch {
        // Ignore write error
      }
    };
    return {
      getItem: (key) => {
        const s = readStore();
        return Object.prototype.hasOwnProperty.call(s, key) ? s[key] : null;
      },
      setItem: (key, value) => {
        const s = readStore();
        s[key] = value;
        writeStore(s);
      },
      removeItem: (key) => {
        const s = readStore();
        delete s[key];
        writeStore(s);
      },
    };
  }

  async getAuthStatus() {
    try {
      const { data, error } = await this.supabase.auth.getUser();
      if (error || !data?.user) {
        return { signedIn: false, user: null };
      }
      return {
        signedIn: true,
        user: {
          id: data.user.id,
          email: data.user.email || "",
        },
      };
    } catch {
      return { signedIn: false, user: null };
    }
  }

  async signInWithEmail(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: String(email || "").trim(),
        password: String(password || ""),
      });
      if (error) return { ok: false, message: error.message };
      const syncRes = await this.reconcileOnLogin(data.user);
      return { ok: true, user: { id: data.user.id, email: data.user.email || "" }, ...syncRes };
    } catch (err) {
      return { ok: false, message: err?.message || "Network error during sign in." };
    }
  }

  async signUpWithEmail(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email: String(email || "").trim(),
        password: String(password || ""),
      });
      if (error) return { ok: false, message: error.message };
      if (!data.session) {
        return {
          ok: true,
          needsEmailConfirm: true,
          message: "Account created! Check your Gmail inbox to confirm, then click Sign In.",
        };
      }
      const syncRes = await this.reconcileOnLogin(data.user);
      return { ok: true, user: { id: data.user.id, email: data.user.email || "" }, ...syncRes };
    } catch (err) {
      return { ok: false, message: err?.message || "Network error during sign up." };
    }
  }

  async signOut() {
    if (this.syncTimer) {
      clearTimeout(this.syncTimer);
      this.syncTimer = null;
    }
    await this.supabase.auth.signOut();
    return { ok: true };
  }

  _hasMeaningfulData(state) {
    return (
      Object.keys(state?.solved || {}).length > 0 ||
      (state?.dailyTasks || []).length > 0 ||
      (state?.longTermGoals || []).length > 0 ||
      (state?.studySessions || []).length > 0 ||
      (state?.projects || []).length > 0 ||
      Object.keys(state?.healthLogs || {}).length > 0
    );
  }

  async reconcileOnLogin(user) {
    if (!user?.id) return { state: this.db.getState(), needsUsername: false };
    const prevCloudUser = this.db.getUiPref("cloudUserId", "") || "";
    const localState = this.db.getState();

    const [{ data: snapRow }, { data: profRow }] = await Promise.all([
      this.supabase.from("user_snapshots").select("snapshot, updated_at").eq("user_id", user.id).maybeSingle(),
      this.supabase.from("profiles").select("username").eq("user_id", user.id).maybeSingle(),
    ]);

    const cloudSnapshot = snapRow?.snapshot && typeof snapRow.snapshot === "object" ? snapRow.snapshot : null;
    const cloudHasData = this._hasMeaningfulData(cloudSnapshot);
    const localHasData = this._hasMeaningfulData(localState);

    let activeState = localState;
    let restoredFromCloud = false;

    if (cloudHasData && (prevCloudUser !== user.id || !localHasData)) {
      if (localHasData && prevCloudUser !== user.id) {
        this.db.createBackup("before-account-switch");
      }
      activeState = this.db.replaceState(cloudSnapshot, "cloud-sync");
      restoredFromCloud = true;
    }

    if (!activeState.username && profRow?.username) {
      this.db.setUiPref("username", profRow.username);
      activeState = this.db.getState();
    }

    this.db.setUiPref("cloudUserId", user.id);

    if (!cloudHasData || !restoredFromCloud) {
      await this.pushNow(user);
    }

    return {
      state: activeState,
      restoredFromCloud,
      needsUsername: !String(activeState.username || "").trim(),
    };
  }

  scheduleSync() {
    if (this.syncTimer) clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => {
      this.syncTimer = null;
      this.pushNow().catch(() => {});
    }, 1200);
  }

  async pushNow(knownUser = null) {
    let user = knownUser;
    if (!user) {
      const { data } = await this.supabase.auth.getUser();
      user = data?.user || null;
    }
    if (!user?.id) return { ok: false, offline: true };

    const state = this.db.getState();
    const metrics = computeHonorMetrics(state, this.problemMeta);
    const nowIso = new Date().toISOString();

    const profileRow = {
      user_id: user.id,
      username: String(state.username || "").trim(),
      theme: String(state.theme || "deathnote"),
      question_track: state.questionTrack === "250" ? "250" : "450",
      ...metrics,
      updated_at: nowIso,
    };

    const snapRow = {
      user_id: user.id,
      snapshot: state,
      updated_at: nowIso,
    };

    const [pRes, sRes] = await Promise.all([
      this.supabase.from("profiles").upsert(profileRow, { onConflict: "user_id" }),
      this.supabase.from("user_snapshots").upsert(snapRow, { onConflict: "user_id" }),
    ]);

    if (pRes.error || sRes.error) {
      return { ok: false, message: pRes.error?.message || sRes.error?.message };
    }
    return { ok: true, syncedAt: nowIso, honor: metrics };
  }

  async fetchLeaderboard() {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn) {
      return { ok: false, signedIn: false, players: [] };
    }

    const { data, error } = await this.supabase
      .from("profiles")
      .select("*")
      .order("honor_total", { ascending: false })
      .order("honor_week", { ascending: false });

    if (error) {
      return { ok: false, signedIn: true, message: error.message, players: [] };
    }

    return {
      ok: true,
      signedIn: true,
      currentUserId: auth.user.id,
      players: data || [],
    };
  }

  async fetchBuddyRequests() {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn) {
      return { ok: false, requests: [] };
    }
    const me = auth.user.id;
    try {
      const { data, error } = await this.supabase
        .from("buddy_requests")
        .select("id, requester_id, addressee_id, status, created_at, updated_at")
        .or(`requester_id.eq.${me},addressee_id.eq.${me}`)
        .order("updated_at", { ascending: false });
      if (error) {
        return { ok: false, message: error.message, requests: [] };
      }
      return { ok: true, currentUserId: me, requests: data || [] };
    } catch (err) {
      return { ok: false, message: err?.message || "Failed to load requests", requests: [] };
    }
  }

  async sendBuddyRequest(buddyUserId) {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn) {
      return { ok: false, message: "Sign in first to send a DM request." };
    }
    const me = auth.user.id;
    const target = String(buddyUserId || "").trim();
    if (!target || target === me) {
      return { ok: false, message: "Invalid recipient." };
    }
    try {
      const { data: existing } = await this.supabase
        .from("buddy_requests")
        .select("id, requester_id, addressee_id, status")
        .or(`and(requester_id.eq.${me},addressee_id.eq.${target}),and(requester_id.eq.${target},addressee_id.eq.${me})`)
        .maybeSingle();

      if (existing) {
        if (existing.status === "accepted") {
          return { ok: true, requestRow: existing, message: "Already connected." };
        }
        if (existing.status === "pending") {
          return { ok: true, requestRow: existing, message: "Request already pending." };
        }
        if (existing.status === "declined") {
          await this.supabase.from("buddy_requests").delete().eq("id", existing.id);
        }
      }

      const { data, error } = await this.supabase
        .from("buddy_requests")
        .insert({
          requester_id: me,
          addressee_id: target,
          status: "pending",
        })
        .select("id, requester_id, addressee_id, status, created_at, updated_at")
        .single();
      if (error) {
        return { ok: false, message: error.message };
      }
      return { ok: true, requestRow: data };
    } catch (err) {
      return { ok: false, message: err?.message || "Could not send request" };
    }
  }

  async respondBuddyRequest(requestId, decision) {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn) {
      return { ok: false, message: "Sign in required." };
    }
    const cleanDecision = decision === "accepted" ? "accepted" : "declined";
    try {
      const { data, error } = await this.supabase
        .from("buddy_requests")
        .update({ status: cleanDecision, updated_at: new Date().toISOString() })
        .eq("id", String(requestId))
        .eq("addressee_id", auth.user.id)
        .select("id, requester_id, addressee_id, status, created_at, updated_at")
        .single();
      if (error) {
        return { ok: false, message: error.message };
      }
      return { ok: true, requestRow: data };
    } catch (err) {
      return { ok: false, message: err?.message || "Could not update request" };
    }
  }

  async removeBuddyRequest(buddyUserId) {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn || !buddyUserId) {
      return { ok: false };
    }
    const me = auth.user.id;
    const buddy = String(buddyUserId).trim();
    try {
      const { error } = await this.supabase
        .from("buddy_requests")
        .delete()
        .or(`and(requester_id.eq.${me},addressee_id.eq.${buddy}),and(requester_id.eq.${buddy},addressee_id.eq.${me})`);
      if (error) {
        return { ok: false, message: error.message };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || "Failed to remove connection" };
    }
  }

  async fetchPrivateMessages(buddyUserId) {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn || !buddyUserId) {
      return { ok: false, messages: [] };
    }
    const me = auth.user.id;
    const buddy = String(buddyUserId).trim();
    if (!buddy || buddy === me) {
      return { ok: true, messages: [] };
    }
    try {
      const { data, error } = await this.supabase
        .from("private_messages")
        .select("id, sender_id, recipient_id, kind, body, created_at")
        .or(`and(sender_id.eq.${me},recipient_id.eq.${buddy}),and(sender_id.eq.${buddy},recipient_id.eq.${me})`)
        .order("created_at", { ascending: true })
        .limit(80);
      if (error) {
        return { ok: false, message: error.message, messages: [] };
      }
      return { ok: true, currentUserId: me, messages: data || [] };
    } catch (err) {
      return { ok: false, message: err?.message || "Failed to load messages", messages: [] };
    }
  }

  async sendPrivateMessage(buddyUserId, body, kind = "text") {
    const auth = await this.getAuthStatus();
    if (!auth.signedIn) {
      return { ok: false, message: "Sign in first to send private messages." };
    }
    const me = auth.user.id;
    const recipient = String(buddyUserId || "").trim();
    const cleanBody = String(body || "").trim().slice(0, 1000);
    const cleanKind = ["text", "nudge", "respect"].includes(kind) ? kind : "text";
    if (!recipient || recipient === me || !cleanBody) {
      return { ok: false, message: "Invalid recipient or empty message." };
    }
    try {
      const { data, error } = await this.supabase
        .from("private_messages")
        .insert({
          sender_id: me,
          recipient_id: recipient,
          kind: cleanKind,
          body: cleanBody,
        })
        .select("id, sender_id, recipient_id, kind, body, created_at")
        .single();
      if (error) {
        return { ok: false, message: error.message };
      }
      return { ok: true, messageRow: data };
    } catch (err) {
      return { ok: false, message: err?.message || "Failed to send message" };
    }
  }
}

module.exports = { CloudManager, computeHonorMetrics, getHonorRank };
