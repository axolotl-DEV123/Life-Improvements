# Life-Improvements mobile (Android / iOS)

## Easiest: install it as an app from the website (no APK, no store)
`npm run pwa` (or `npm run site` in the main folder) builds `site/app/`. Put the `site/` folder on an https web host. On the Samsung phone open `.../app/` in Chrome or Samsung Internet, menu -> Install app / Add to Home screen. It then starts from the home screen full screen, offline, like a normal app. Same on iPhone via Safari -> Share -> Add to Home Screen. Data stays on that phone/browser profile. Notifications: only in-app pop-ups while the app is open (no background alerts).

## APK (Capacitor)

Same web code as the desktop app (`../app.js`, `../features.js`, `../configs.js`, `../style.css`), wrapped with Capacitor.
Data is saved on the phone (WebView storage). Accounts and data are NOT shared with the PC version.

## What works / what is left out
- Works: score, groups, routine per weekday, habits (ice streaks, quit counter, about to slip), goals, todos (sub-tasks, roman priority), ideas, passwords (encrypted vault), payments, recommended, hotlines, help, German UI.
- Reminders and routine alerts become normal phone notifications. They fire while the app is running. Notifications while the app is closed are NOT done yet (phase 2: schedule them with the notification plugin).
- Left out on purpose: corner mode, meditation screen lock, always-on-top pop-ups.
- Not done yet: share codes and friends (they need the relay code ported from Node to the phone, phase 2). Those screens show "not available".

## Build an Android APK (Windows is fine)
1. Install Node 22 LTS and Android Studio (it brings the Android SDK).
2. In this folder: `npm install`
3. `npm run build:www` then `npx cap add android` then `npx cap sync`
4. Optional icon: `npx @capacitor/assets generate --android` (uses `../icon.png`, put a copy at `assets/icon.png` first).
5. Quick way: `npm run apk` (runs sync + gradle) -> `mobile/Life-Improvements.apk` (debug-signed). Or `npx cap open android` and Build > Build APK(s).
6. Copy the `.apk` to the phone and open it. Samsung: allow "install unknown apps" for the app you open it from (My Files / Chrome); turn off Settings > Security > Auto Blocker if it blocks the install; Play Protect may warn because the app is not from the store - choose Install anyway. An APK installed this way behaves like any other app (icon, full screen, notifications, offline). Updating: install a newer APK with the same signing key over the old one (debug builds from the same PC share one key; keep it).
   For the Play Store you need a signed bundle (Build > Generate Signed Bundle) and a Google Play developer account (one-time fee).

## iOS
Apple only allows iOS builds from a Mac with Xcode. On the Mac: same steps with `npx cap add ios`, then `npx cap open ios`.
Installing on your own iPhone works with a free Apple ID (app expires after 7 days), the App Store needs the paid Apple developer account (99 USD per year).
There is no free way to build iOS from Windows.

## Status
Nothing in this folder has been built or run on a real phone yet (no Android SDK / Mac in the build sandbox). The web part was tested in a phone-sized browser window.
