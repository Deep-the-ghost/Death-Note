# Death Note — 450 Targets Desktop Software

A standalone full-screen Windows **Electron Desktop Application** (`Death Note`) backed by **SQLite (`lc450.db`)** with uninstall-proof automatic backups in `Documents\LC450-Backups`.

## Launching & Controls
- **Installer (Recommended):** Run `dist\Death Note Setup 1.0.0.exe` to install **Death Note** with Start Menu and Desktop shortcuts.
- **Portable `.exe`:** Run `dist\Death Note 1.0.0.exe` directly with no installation required.
- **Terminal Command (`leet`):** Run `leet` in any terminal (PowerShell or CMD) to launch the desktop application immediately.
- **Shortcuts:** `F11` toggles full screen, `/` focuses search, `Ctrl+S` creates an instant backup, `Ctrl+E` exports JSON.
- **Themes:** Click the theme icon to cycle between **Death Note** (`📓`), **Emerald Terminal** (`🌲`), and **Warm Carbon** (`🔥`).
- **Owner Username:** Signed directly on the Death Note startup cover (click `Owner: ...` in the sidebar anytime to rename).

## Uninstall-Safe SQLite Storage & Auto-Backups
- **Primary Database:** `%APPDATA%\lc450-tracker\lc450.db`
- **Uninstall-Safe Mirror & History:** `%USERPROFILE%\Documents\LC450-Backups\`
  - Every change automatically mirrors `lc450-latest.db` and `lc450-latest.json` into `Documents\LC450-Backups\`.
  - Daily and pre-reset/import snapshots are stored in `Documents\LC450-Backups\history\`.
  - If you uninstall and reinstall **Death Note**, your progress, owner username, dates, notes, and review flags are **automatically restored** from `Documents\LC450-Backups\` on first launch.
