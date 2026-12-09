(() => {
  if (window.lcDesktop?.isDesktop) return;
  const shared = window.LCCloudShared;
  if (!shared || !window.supabase?.createClient) return;

  const CLOUD_META_KEY = "lc450_cloud_meta_v1";
  const PRE_SWITCH_BACKUP_KEY = "lc450_pre_switch_backup_v1";

  let stateBridge = {
    getState: () => ({}),
    replaceState: (s) => s,
    setUsername: () => {},
    getProblemMeta: () => new Map(),
  };

  function readCloudMeta() {
    try {
      const raw = localStorage.getItem(CLOUD_META_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeCloudMeta(next) {
    try {
      localStorage.setItem(CLOUD_META_KEY, JSON.stringify(next || {}));
    } catch {
      // Ignore storage quota issues
    }
  }

  const supabaseClient = window.supabase.createClient(
    shared.SUPABASE_URL,
    shared.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        flowType: "pkce",
        storage: window.localStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }
  );

  const service = shared.createCloudService({
    supabase: supabaseClient,
    getProblemMeta: () => stateBridge.getProblemMeta(),
    getState: () => stateBridge.getState(),
    replaceState: (snap, reason) => stateBridge.replaceState(snap, reason),
    setUsername: (name) => stateBridge.setUsername(name),
    getCloudMeta: readCloudMeta,
    setCloudMeta: writeCloudMeta,
    backupBeforeSwitch: () => {
      try {
        localStorage.setItem(
          PRE_SWITCH_BACKUP_KEY,
          JSON.stringify({ savedAt: new Date().toISOString(), state: stateBridge.getState() })
        );
      } catch {
        // Ignore storage quota issues
      }
    },
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && service.hasPendingSync()) {
      service.flushPendingSync().catch(() => {});
    }
  });

  window.addEventListener("pagehide", () => {
    if (service.hasPendingSync()) {
      service.flushPendingSync().catch(() => {});
    }
  });

  window.lcWebCloud = {
    isWebCloud: true,
    setStateBridge: (bridge) => {
      stateBridge = { ...stateBridge, ...bridge };
    },
    getAuthStatus: () => service.getAuthStatus(),
    signInWithEmail: (email, password) => service.signInWithEmail(email, password),
    signUpWithEmail: (email, password) => service.signUpWithEmail(email, password),
    signOut: () => service.signOut(),
    syncNow: () => service.syncSmart(),
    pushNow: () => service.pushNow(),
    scheduleSync: () => service.scheduleSync(),
    markLocalDirty: () => service.markLocalDirty(),
    fetchLeaderboard: () => service.fetchLeaderboard(),
    fetchBuddyRequests: () => service.fetchBuddyRequests(),
    sendBuddyRequest: (buddyUserId) => service.sendBuddyRequest(buddyUserId),
    respondBuddyRequest: (requestId, decision) => service.respondBuddyRequest(requestId, decision),
    removeBuddyRequest: (buddyUserId) => service.removeBuddyRequest(buddyUserId),
    fetchPrivateMessages: (buddyUserId) => service.fetchPrivateMessages(buddyUserId),
    sendPrivateMessage: (buddyUserId, body, kind) => service.sendPrivateMessage(buddyUserId, body, kind),
  };
})();
