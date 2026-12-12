# Life Improvements

Free, offline life dashboard: score with positive/negative actions, habits (train + quit), todos with endless sub-tasks, daily routine, goals, reminders, meditation lock, password manager, idea collector, payment manager, recommended tips. No account, no tracking, data stays on your device.

## Why it is useful
- Everything you want to change in one place, working without internet.
- Streaks, ice streaks, quit counters and an "about to slip" helper keep you going.
- Your own tips, texts and configs, saved privately and exportable.
- Main menu is yours: move, resize, recolor (gradients `#RRGGBB -> #RRGGBB`, up to 8 colors), hide blocks.

## Download
Download page: the `site/` folder (no GitHub needed). Run `npm run dist` then `npm run site`, then put the whole `site/` folder on any web host (or share the `.exe` directly). Links are relative: `downloads/Life-Improvements.exe`.
- Windows: `Life-Improvements.exe` – single file, copy to desktop, double-click. Installer: `Life-Improvements-Setup.exe`.
- Linux: `Life-Improvements.AppImage` (`chmod +x`, run).
- Android (Samsung etc.): `Life-Improvements.apk`. See `mobile/README.md`.
Not code-signed: on Windows click More info -> Run anyway.

## How to use
- **Home**: score and your menu. Settings -> `✎ Edit main menu`: drag blocks anywhere like in PowerPoint, drag the corner to resize, optional snap to grid, 🎨 gradient with a color picker. The `↺` button top right always resets the menu.
- **Score**: tap a positive or negative button to add or remove points. Edit them under Config.
- **Todos / goals / ideas / expenses**: optional due date (`dd.mm.yyyy hh:mm`, partial ok: year, month+year, only a time). 📂 button opens sub-tasks (endless depth). Priority I-X, sort.
- **Habits**: train (streak, ice streaks) or quit (time clean). Unit button switches weeks/days/hours/minutes/seconds. "About to slip" shows a tip; add your own texts.
- **Config**: premade setups, share codes, and "My configs" (private, quick import/export). Choose what is saved/used: groups, main menu layout, hotkeys.
- **Recommended**: daily tips; add your own tips and texts.
- **Calendar**: month view. Add todos or reminders to any day: this day only, every year, or every X days (e.g. pills). Reminders pop up at their time (08:00 if none). Todos with a full due date show up too.
- **Friends**: send a friend request by username; they must accept. After that you see each other's score and last actions, only what each person chooses to share (off by default, encrypted for just the two of you). Desktop app only. Compare the safety code with your friend.
- **Hotkeys**: custom buttons (with gradients); add more slots to the main menu or the extra menu.
- **Settings**: theme, language, time format (24h or 12h AM/PM), corner mode, menu, backups.
- **Passwords**: encrypted vault (AES-GCM), optional recovery key, generator.



## Build (developers)
1. Install Node.js LTS. `npm install`, then `npm start`.
2. `npm run dist` -> `dist/Life-Improvements.exe` + `Life-Improvements-Setup.exe` (Windows). `npm run dist:linux` -> AppImage (on Linux).
3. `npm run site` copies the built files into `site/downloads/`.

## Files
`main.js`, `preload.js`, `index.html`, `style.css`, `app.js`, `features.js`, `menu.js`, `calendar.js`, `friends.js`, `configs.js`, `relay.js`, `appconfig.json`, `site/` (download page), `scripts/make-site.js`, `mobile/` (Capacitor skeleton), `PROGRESS.md`.

## Data
Windows: `%APPDATA%\life-improvements\lia-data.json`. Copy to back up. Plain browser: localStorage; meditation lock is not real.
