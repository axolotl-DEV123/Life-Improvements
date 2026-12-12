// 02-12-2026 mobile bridge. in the native app (Capacitor) window.liaApp offers what the page needs from the phone.
// desktop-only features are left out on purpose, so the page hides them: no corner mode (liaApp.corner missing), no share codes yet (liaApp.relay missing).
// in a normal browser nothing is defined and the page uses its own fallbacks.
(function () {
  const cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform()) return;
  const LN = cap.Plugins && cap.Plugins.LocalNotifications;
  let nid = 1, asked = false;
  async function notify(text, mode, labels) {
    if (!LN) return;
    try {
      if (!asked) { asked = true; await LN.requestPermissions(); }
      const body = labels && labels.desc ? labels.desc : '';
      await LN.schedule({ notifications: [{ id: nid++ % 2147483000, title: text, body: body || (labels && labels.title) || 'Life-Improvements', schedule: { at: new Date(Date.now() + 300) } }] });
    } catch { /* no permission: nothing to show */ }
  }
  window.liaApp = {
    lock: function () {}, unlock: function () {},      // meditation lock is desktop only
    popupDone: function () {},
    remind: notify                                   // pop-up and notification both become a phone notification
  };
})();
