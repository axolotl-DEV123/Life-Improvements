# Progress (v1.2.1 -> v1.3.0)

## Objective
Stage-by-stage update of the Life Improvements app (base: attached v1.2.1). No more languages / tasks this round, no chat.

## Stages
1. [ ] setup + base
2. [x] moving gradient on all buttons (incl. positive / negative)
3. [x] delete-popup bug (native confirm -> in-app, typing works again)
4. [x] routine: different steps per weekday
5. [x] recommended: positive text on top, more variety
6. [x] configs: no public posting, 4 premade configs (1 empty), quick code (6 digits, 60 s) + permanent code (100 chars), disable / delete codes, auto cleanup
7. [x] help: suggestions / make configs public line
8. [x] reminders: description button + app background
9. [x] icon + Windows message name "Life-Improvements"
10. [x] habit trainer (train positive / quit negative)
11. [~] test, version 1.3.0, zip

## Key decisions
- Base = v1.2.1 (the newest project the user attached), not the older v1.1 zip.
- relay.js (tested, free ntfy + jsonblob, end-to-end encrypted) carries codes between computers.

## Unverified
- Electron-only behaviour (focus fix, windows notifications, installer) cannot run in the build sandbox.

## Next action
Stage 11: zip + deliver.

## v1.4.0 (23/24-11-2026)
12 dev account removed, Premium/Patron screen (test mode, click activates)
13 idea collector  14 password manager (vault password, AES-GCM, PBKDF2 250k)  15 todos: due time, endless sub-tasks, priority, sort
16 payment manager  17 corner mode (400x600 bottom-right, always on top)  18 tests + zip
Known test notes: s4 (routine) depends on weekday, s16 family expectation was wrong; app code fine.
Unverified: corner mode window placement, everything Electron-only, live relay services.

## v1.4.1 (24-11-2026)
19 goals (short/long term, target date, progress) + routine step alerts (pop-up/notification/off, once per day, up to 10 min late)

## v1.5.0 (01/02-12-2026)
20 premium removed (patron stays)  21 ideas behind a button, todo priority I-X  22 habits: about to slip, ice streaks, set start, units weeks..seconds
23 vault v2 (data key, password off, recovery key, generator 1-5)  24 corner mode size/position presets + preview, zoom reset after leaving
25 permanent code pool 5000 (batched refresh)  26 mobile skeleton (mobile/)  27 tests + zip
Unverified: Electron-only behaviour (corner mode placement + the shrinking-buttons fix, popups, notifications, installer), live ntfy/jsonblob, the whole mobile build.
Not possible here: saving into Documents\Coding\AI\Claude (file tool gone this session).

## v1.6.0 (03/04-12-2026)
28 time format 24h/12h  29 todos: partial due date (y / m.y / d.m.y / time only), sub-tasks behind 📂 button  30 My configs (private, import/export)  31 own tips + texts in recommended
32 habits: set start/units for both kinds, own "about to slip" texts  33 patron removed  34 customizable main menu (menu.js: move, resize, hide/add back, gradients 2-8 colors, more hotkey slots, undeletable ↺ reset)
35 site/index.html download page, README rewrite, Linux AppImage target, GitHub release workflow; stable file names (Life-Improvements.exe)
Unverified: Electron-only behaviour, .exe/AppImage builds (cannot build here), release workflow, site buttons until REPO is set, mobile build, live relay.
Not possible here: saving into Documents\Coding\AI\Claude (file tool gone).

## v1.7.0 (04-12-2026)
36 calendar (calendar.js): month grid, entries todo/reminder, this day / yearly / every X days, per-date tick, pop-up at time, shows todo-list due days, menu block + hotkey target. test s36.

## v1.8.0 (04-12-2026)
37 menu: free drag/resize like slides, optional snap grid, selected-block tools  38 gradient colour picker (square + hue bar + hex, up to 8 stops)  39 hotkeys: add slots to main or extra menu, per-slot gradient
40 website without GitHub: relative downloads/ links, npm run site; GitHub workflow removed

## v1.8.1 (05-12-2026)
menu blocks no longer cut off (button padding, hotkey rows, ideas card), bigger resize handle, hint about full-width blocks; site greys out missing downloads.

## v1.8.2 (05-12-2026)
menu blocks can be moved across the whole window (not only the centre column); kept on screen, pulled back on resize. test s37.

## v1.9.0 (05-12-2026)
41 My configs: choose parts (groups / main menu / hotkeys), use-dialog picks parts, hotkeys stored by task name, codes keep parts  42 friends (friends.js, relay ops friendPublish/friendFetch on ntfy; opt-in, public by username, first sender trusted)
43 phone: installable web app (site/app via npm run pwa, sw offline, manifest) + npm run apk helper for Capacitor. tests s38 s39 s40.
Unverified: live ntfy friends (tested with fake relay only), APK never built (no Android SDK here), PWA install prompt on a real Samsung, Samsung Auto Blocker/Play Protect behaviour (from general knowledge).

## v1.10.0 (05-12-2026)
44 flexible due date (year / month.year / day / time) now also on goals (replaces target), ideas, expenses; calendar shows goal/idea due days
45 friends v2: requests must be accepted; ECDH shared secret per friendship, encrypted status on a topic only the two can compute, safety code, decline/remove/resend, inbox polled every 10 min
46 site/config.js for external download links, HOWTO-PUBLISH.md. tests s39 (real relay.js, 4 app instances, fake ntfy), s41.
Unverified: live ntfy for friends, APK build, Netlify CLI with the real exe size, real Samsung install.

## v1.11.0 (05-12-2026)
47 download site: source browser under the buttons (all project files viewable + source .zip, built by npm run site into site/src and site/downloads)  48 macOS: dist:mac (universal .dmg), site button, README
Unverified: site page in a browser (local server was blocked), .dmg build (needs a Mac), mac behaviour of the app.

## 12-12-2026
49 built Life-Improvements.exe + Setup, npm run site. source zip now made with windows tar.exe ('/' paths). win-unpacked app starts.
portable exe starts; site checked locally (source viewer, downloads, app/ loads).
Unverified: installer, live deploy, APK (no Android SDK), .dmg (needs a Mac).
50 email removed, discord thomasdercoole12. mac support dropped (undoes 48). exe + site rebuilt, no email in them.
Open: APK (needs Android SDK).
51 APK built (debug, JDK17 + SDK 34 in %LOCALAPPDATA%\Android), on the site. build-apk.js gradlew path fixed, make-site skips mobile/node_modules.
Unverified: APK on a real phone.
52 download site only: phone web app buttons + site/app removed. local git repo.
53 pushed to github.com/axolotl-DEV123/Life-Improvements (public), site buttons point at its latest release.
Open: upload release files, host the site.
54 release v1.11.0 assets ok. download page live: https://axolotl-dev123.github.io/Life-Improvements/ (gh-pages branch, pushed by hand).
Unverified: installer, APK on a phone.
