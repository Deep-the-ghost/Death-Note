const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("lcDesktop", {
  isDesktop: true,
  getState: () => ipcRenderer.invoke("db:getState"),
  updateProblem: (id, patch) => ipcRenderer.invoke("db:updateProblem", id, patch),
  setCollapsedTopics: (collapsedTopics) => ipcRenderer.invoke("db:setCollapsedTopics", collapsedTopics),
  setUsername: (username) => ipcRenderer.invoke("db:setUsername", username),
  setTheme: (theme) => ipcRenderer.invoke("db:setTheme", theme),
  setQuestionTrack: (track) => ipcRenderer.invoke("db:setQuestionTrack", track),
  setDailyLcQuota: (quota) => ipcRenderer.invoke("db:setDailyLcQuota", quota),
  upsertDailyTask: (task) => ipcRenderer.invoke("db:upsertDailyTask", task),
  deleteDailyTask: (id) => ipcRenderer.invoke("db:deleteDailyTask", id),
  upsertProject: (proj) => ipcRenderer.invoke("db:upsertProject", proj),
  deleteProject: (id) => ipcRenderer.invoke("db:deleteProject", id),
  upsertProjectTask: (task) => ipcRenderer.invoke("db:upsertProjectTask", task),
  deleteProjectTask: (id) => ipcRenderer.invoke("db:deleteProjectTask", id),
  setHealthConfig: (cfg) => ipcRenderer.invoke("db:setHealthConfig", cfg),
  upsertHealthLog: (logDate, entry) => ipcRenderer.invoke("db:upsertHealthLog", logDate, entry),
  upsertLongTermGoal: (goal) => ipcRenderer.invoke("db:upsertLongTermGoal", goal),
  deleteLongTermGoal: (id) => ipcRenderer.invoke("db:deleteLongTermGoal", id),
  addStudySession: (session) => ipcRenderer.invoke("db:addStudySession", session),
  upsertScratchPage: (page) => ipcRenderer.invoke("db:upsertScratchPage", page),
  deleteScratchPage: (id) => ipcRenderer.invoke("db:deleteScratchPage", id),
  replaceState: (state, reason) => ipcRenderer.invoke("db:replaceState", state, reason),
  resetState: () => ipcRenderer.invoke("db:resetState"),
  getDbInfo: () => ipcRenderer.invoke("db:getInfo"),
  backupNow: () => ipcRenderer.invoke("db:backupNow"),
  openBackupsFolder: () => ipcRenderer.invoke("app:openBackupsFolder"),
  cloudGetAuth: () => ipcRenderer.invoke("cloud:getAuth"),
  cloudSignInGoogle: () => ipcRenderer.invoke("cloud:signInGoogle"),
  cloudSignInEmail: (email, password) => ipcRenderer.invoke("cloud:signInEmail", email, password),
  cloudSignUpEmail: (email, password) => ipcRenderer.invoke("cloud:signUpEmail", email, password),
  cloudSignOut: () => ipcRenderer.invoke("cloud:signOut"),
  cloudSyncNow: () => ipcRenderer.invoke("cloud:syncNow"),
  cloudFetchLeaderboard: () => ipcRenderer.invoke("cloud:fetchLeaderboard"),
  getAppVersion: () => ipcRenderer.invoke("app:getVersion"),
  checkForUpdates: () => ipcRenderer.invoke("app:checkForUpdates"),
  installUpdate: () => ipcRenderer.invoke("app:installUpdate"),
  onUpdateStatus: (cb) => {
    const listener = (_evt, payload) => cb(payload);
    ipcRenderer.on("updater:status", listener);
    return () => ipcRenderer.removeListener("updater:status", listener);
  },
  openExternal: (url) => ipcRenderer.invoke("app:openExternal", url),
  onTriggerExport: (cb) => {
    const listener = () => cb();
    ipcRenderer.on("menu:export", listener);
    return () => ipcRenderer.removeListener("menu:export", listener);
  },
  onBackupDone: (cb) => {
    const listener = (_evt, info) => cb(info);
    ipcRenderer.on("menu:backup-done", listener);
    return () => ipcRenderer.removeListener("menu:backup-done", listener);
  },
});
