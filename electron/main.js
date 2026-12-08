const path = require("path");
const { app, BrowserWindow, ipcMain, Menu, shell } = require("electron");
const { autoUpdater } = require("electron-updater");
const { TrackerDatabase } = require("./db");
const { CloudManager } = require("./cloud");

let mainWindow = null;
let db = null;
let cloud = null;
let isFlushingBeforeQuit = false;

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function createWindow() {
  const appDir = path.resolve(__dirname, "..");
  const savedBounds = db.getUiPref("windowBounds", { width: 1320, height: 840 });

  mainWindow = new BrowserWindow({
    width: savedBounds.width || 1320,
    height: savedBounds.height || 840,
    x: typeof savedBounds.x === "number" ? savedBounds.x : undefined,
    y: typeof savedBounds.y === "number" ? savedBounds.y : undefined,
    minWidth: 940,
    minHeight: 660,
    title: "Death Note",
    backgroundColor: "#030305",
    icon: path.join(appDir, "assets", "icon.ico"),
    fullscreen: false,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  if (savedBounds.maximized) {
    mainWindow.maximize();
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  // Keyboard shortcuts without an application menu bar
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    const ctrlOrCmd = input.control || input.meta;

    if (input.key === "F11") {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    } else if (input.key === "F12") {
      event.preventDefault();
      mainWindow.webContents.toggleDevTools();
    } else if (ctrlOrCmd && input.key.toLowerCase() === "s") {
      event.preventDefault();
      if (db) {
        const res = db.createBackup("manual");
        mainWindow.webContents.send("menu:backup-done", res);
      }
    } else if (ctrlOrCmd && input.key.toLowerCase() === "e") {
      event.preventDefault();
      mainWindow.webContents.send("menu:export");
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    const fileUrl = `file://${path.join(appDir, "index.html").replace(/\\/g, "/")}`;
    if (!url.startsWith(fileUrl)) {
      event.preventDefault();
      if (url.startsWith("https://") || url.startsWith("http://")) {
        shell.openExternal(url);
      }
    }
  });

  const saveBounds = () => {
    if (!mainWindow || mainWindow.isDestroyed() || !db) return;
    const maximized = mainWindow.isMaximized();
    const bounds = maximized ? db.getUiPref("windowBounds", {}) : mainWindow.getBounds();
    db.setUiPref("windowBounds", {
      width: bounds.width || 1320,
      height: bounds.height || 840,
      x: bounds.x,
      y: bounds.y,
      maximized,
    });
  };

  mainWindow.on("close", saveBounds);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  mainWindow.loadFile(path.join(appDir, "index.html"));
}

function withSync(result) {
  if (cloud) cloud.scheduleSync();
  return result;
}

function registerIpc() {
  ipcMain.handle("db:getState", () => db.getState());
  ipcMain.handle("db:updateProblem", (_evt, id, patch) => withSync(db.updateProblem(id, patch)));
  ipcMain.handle("db:setCollapsedTopics", (_evt, collapsedTopics) =>
    withSync(db.setCollapsedTopics(collapsedTopics))
  );
  ipcMain.handle("db:setUsername", (_evt, username) => {
    db.setUiPref("username", String(username || "").trim());
    return withSync(db.getState());
  });
  ipcMain.handle("db:setTheme", (_evt, theme) => {
    db.setUiPref("theme", String(theme || "deathnote").trim());
    return withSync(db.getState());
  });
  ipcMain.handle("db:setQuestionTrack", (_evt, track) => {
    db.setUiPref("questionTrack", track === "250" ? "250" : "450");
    return withSync(db.getState());
  });
  ipcMain.handle("db:setDailyLcQuota", (_evt, quota) => {
    db.setUiPref("dailyLcQuota", Math.max(1, Math.min(10, Number(quota) || 2)));
    return withSync(db.getState());
  });
  ipcMain.handle("db:setSrsEnabled", (_evt, enabled) => {
    db.setUiPref("srsEnabled", Boolean(enabled));
    return withSync(db.getState());
  });
  ipcMain.handle("db:setSrsData", (_evt, srsData) => {
    db.setUiPref("srsData", srsData && typeof srsData === "object" ? srsData : {});
    return withSync(db.getState());
  });
  ipcMain.handle("db:setProblemConfidence", (_evt, problemConfidence) => {
    db.setUiPref("problemConfidence", problemConfidence && typeof problemConfidence === "object" ? problemConfidence : {});
    return withSync(db.getState());
  });
  ipcMain.handle("db:setRestDates", (_evt, restDates) => {
    db.setUiPref("restDates", Array.isArray(restDates) ? restDates : []);
    return withSync(db.getState());
  });
  ipcMain.handle("db:setTimerSoundEnabled", (_evt, enabled) => {
    db.setUiPref("timerSoundEnabled", Boolean(enabled));
    return withSync(db.getState());
  });
  ipcMain.handle("db:upsertDailyTask", (_evt, task) => withSync(db.upsertDailyTask(task)));
  ipcMain.handle("db:deleteDailyTask", (_evt, id) => withSync(db.deleteDailyTask(id)));
  ipcMain.handle("db:upsertProject", (_evt, proj) => withSync(db.upsertProject(proj)));
  ipcMain.handle("db:deleteProject", (_evt, id) => withSync(db.deleteProject(id)));
  ipcMain.handle("db:upsertProjectTask", (_evt, task) => withSync(db.upsertProjectTask(task)));
  ipcMain.handle("db:deleteProjectTask", (_evt, id) => withSync(db.deleteProjectTask(id)));
  ipcMain.handle("db:setHealthConfig", (_evt, cfg) => withSync(db.setHealthConfig(cfg)));
  ipcMain.handle("db:upsertHealthLog", (_evt, logDate, entry) => withSync(db.upsertHealthLog(logDate, entry)));
  ipcMain.handle("db:upsertLongTermGoal", (_evt, goal) => withSync(db.upsertLongTermGoal(goal)));
  ipcMain.handle("db:deleteLongTermGoal", (_evt, id) => withSync(db.deleteLongTermGoal(id)));
  ipcMain.handle("db:addStudySession", (_evt, session) => withSync(db.addStudySession(session)));
  ipcMain.handle("db:upsertScratchPage", (_evt, page) => withSync(db.upsertScratchPage(page)));
  ipcMain.handle("db:deleteScratchPage", (_evt, id) => withSync(db.deleteScratchPage(id)));
  ipcMain.handle("db:replaceState", (_evt, state, reason) => withSync(db.replaceState(state, reason)));
  ipcMain.handle("db:resetState", () => withSync(db.resetToBaseline()));

  // Cloud Auth, Sync & Leaderboard IPC
  ipcMain.handle("cloud:getAuth", () => cloud.getAuthStatus());
  ipcMain.handle("cloud:signInEmail", (_evt, email, password) => cloud.signInWithEmail(email, password));
  ipcMain.handle("cloud:signUpEmail", (_evt, email, password) => cloud.signUpWithEmail(email, password));
  ipcMain.handle("cloud:signOut", () => cloud.signOut());
  ipcMain.handle("cloud:syncNow", () => cloud.pushNow());
  ipcMain.handle("cloud:fetchLeaderboard", () => cloud.fetchLeaderboard());
  ipcMain.handle("cloud:fetchBuddyRequests", () => cloud.fetchBuddyRequests());
  ipcMain.handle("cloud:sendBuddyRequest", (_evt, buddyUserId) => cloud.sendBuddyRequest(buddyUserId));
  ipcMain.handle("cloud:respondBuddyRequest", (_evt, requestId, decision) =>
    cloud.respondBuddyRequest(requestId, decision)
  );
  ipcMain.handle("cloud:removeBuddyRequest", (_evt, buddyUserId) => cloud.removeBuddyRequest(buddyUserId));
  ipcMain.handle("cloud:fetchMessages", (_evt, buddyUserId) => cloud.fetchPrivateMessages(buddyUserId));
  ipcMain.handle("cloud:sendMessage", (_evt, buddyUserId, body, kind) => cloud.sendPrivateMessage(buddyUserId, body, kind));
  ipcMain.handle("db:getInfo", () => db.getInfo());
  ipcMain.handle("db:backupNow", () => {
    const res = db.createBackup("manual");
    return { ...res, info: db.getInfo() };
  });
  ipcMain.handle("app:openBackupsFolder", () => shell.openPath(db.externalBackupDir));
  ipcMain.handle("app:getVersion", () => app.getVersion());
  ipcMain.handle("app:checkForUpdates", async () => {
    if (!app.isPackaged) {
      return {
        ok: false,
        devMode: true,
        version: app.getVersion(),
        message: "Dev build — auto-updates run in packaged Windows Setup installs.",
      };
    }
    try {
      const res = await autoUpdater.checkForUpdates();
      return {
        ok: true,
        version: app.getVersion(),
        updateVersion: res?.updateInfo?.version || null,
      };
    } catch (err) {
      return {
        ok: false,
        version: app.getVersion(),
        message: err?.message || "Update check failed",
      };
    }
  });
  ipcMain.handle("app:installUpdate", () => {
    if (app.isPackaged) {
      autoUpdater.quitAndInstall(false, true);
    }
  });
  ipcMain.handle("app:openExternal", (_evt, url) => {
    if (typeof url === "string" && (url.startsWith("https://") || url.startsWith("http://"))) {
      return shell.openExternal(url);
    }
    return false;
  });
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("updater:status", payload);
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on("checking-for-update", () => {
    sendUpdateStatus({ status: "checking", version: app.getVersion() });
  });
  autoUpdater.on("update-available", (info) => {
    sendUpdateStatus({ status: "available", version: info?.version || "" });
  });
  autoUpdater.on("update-not-available", () => {
    sendUpdateStatus({ status: "up-to-date", version: app.getVersion() });
  });
  autoUpdater.on("download-progress", (p) => {
    sendUpdateStatus({ status: "downloading", percent: Math.round(p?.percent || 0) });
  });
  autoUpdater.on("update-downloaded", (info) => {
    sendUpdateStatus({ status: "downloaded", version: info?.version || "" });
  });
  autoUpdater.on("error", (err) => {
    sendUpdateStatus({ status: "error", message: err?.message || "Update error" });
  });

  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdatesAndNotify().catch(() => {});
    }, 3500);
  }
}

app.whenReady().then(async () => {
  app.setAppUserModelId("com.lc450.tracker");
  app.setName("Death Note");
  Menu.setApplicationMenu(null);
  const appDir = path.resolve(__dirname, "..");
  db = new TrackerDatabase({
    userDataDir: app.getPath("userData"),
    documentsDir: app.getPath("documents"),
    appDir,
    resourcesDir: process.resourcesPath,
  });
  await db.init();
  cloud = new CloudManager({
    userDataDir: app.getPath("userData"),
    appDir,
    db,
  });
  registerIpc();
  setupAutoUpdater();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("before-quit", async (e) => {
  if (cloud && cloud.syncTimer && !isFlushingBeforeQuit) {
    e.preventDefault();
    isFlushingBeforeQuit = true;
    clearTimeout(cloud.syncTimer);
    cloud.syncTimer = null;
    try {
      await Promise.race([
        cloud.pushNow(),
        new Promise((r) => setTimeout(r, 2500)),
      ]);
    } catch {}
    if (db) db.close();
    app.quit();
    return;
  }
  if (db) {
    db.close();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
