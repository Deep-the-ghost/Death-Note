const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { createClient } = require("@supabase/supabase-js");
const {
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  computeHonorMetrics,
  getHonorRank,
  createCloudService,
} = require("../cloud-shared");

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

class CloudManager {
  constructor({ userDataDir, appDir, db }) {
    this.userDataDir = userDataDir;
    this.appDir = appDir;
    this.db = db;
    this.sessionPath = path.join(userDataDir, "supabase-session.json");
    this.problemMeta = loadProblemMeta(appDir);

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

    this.service = createCloudService({
      supabase: this.supabase,
      getProblemMeta: () => this.problemMeta,
      getState: () => this.db.getState(),
      replaceState: (snapshot, reason) => this.db.replaceState(snapshot, reason),
      setUsername: (name) => this.db.setUiPref("username", String(name || "").trim()),
      getCloudMeta: () => ({
        cloudUserId: this.db.getUiPref("cloudUserId", "") || "",
        lastSyncAt: this.db.getUiPref("cloudLastSyncAt", "") || "",
        localDirty: Boolean(this.db.getUiPref("cloudLocalDirty", false)),
      }),
      setCloudMeta: (meta) => {
        if (meta.cloudUserId !== undefined) this.db.setUiPref("cloudUserId", String(meta.cloudUserId || ""));
        if (meta.lastSyncAt !== undefined) this.db.setUiPref("cloudLastSyncAt", String(meta.lastSyncAt || ""));
        if (meta.localDirty !== undefined) this.db.setUiPref("cloudLocalDirty", Boolean(meta.localDirty));
      },
      backupBeforeSwitch: () => this.db.createBackup("before-account-switch"),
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

  getAuthStatus() {
    return this.service.getAuthStatus();
  }
  signInWithEmail(email, password) {
    return this.service.signInWithEmail(email, password);
  }
  signUpWithEmail(email, password) {
    return this.service.signUpWithEmail(email, password);
  }
  signOut() {
    return this.service.signOut();
  }
  scheduleSync() {
    return this.service.scheduleSync();
  }
  hasPendingSync() {
    return this.service.hasPendingSync();
  }
  flushPendingSync() {
    return this.service.flushPendingSync();
  }
  pushNow(knownUser = null) {
    return this.service.pushNow(knownUser);
  }
  syncSmart(knownUser = null) {
    return this.service.syncSmart(knownUser);
  }
  fetchLeaderboard() {
    return this.service.fetchLeaderboard();
  }
  fetchBuddyRequests() {
    return this.service.fetchBuddyRequests();
  }
  sendBuddyRequest(buddyUserId) {
    return this.service.sendBuddyRequest(buddyUserId);
  }
  respondBuddyRequest(requestId, decision) {
    return this.service.respondBuddyRequest(requestId, decision);
  }
  removeBuddyRequest(buddyUserId) {
    return this.service.removeBuddyRequest(buddyUserId);
  }
  fetchPrivateMessages(buddyUserId) {
    return this.service.fetchPrivateMessages(buddyUserId);
  }
  sendPrivateMessage(buddyUserId, body, kind = "text") {
    return this.service.sendPrivateMessage(buddyUserId, body, kind);
  }
}

module.exports = { CloudManager, computeHonorMetrics, getHonorRank };
