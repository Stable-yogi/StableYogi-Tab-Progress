/*
 * StableYogi Tab Progress + Notify
 * Keeps your generation progress in the browser tab title (so you can work in another tab and glance
 * up), and adds a one-click "🔔 Notify when done" checkbox to the top bar that pings you with a desktop
 * notification when a run finishes while you've switched away.
 * Built by Stable Yogi — https://stableyogi.com
 *
 * Why it can't break your setup: pure front-end JavaScript. It only wraps the Web UI's own progress-
 * title hook (setTitle) and writes document.title — it never touches Python, your models, samplers or
 * settings, and adds no server load. If a future Web UI update renames things, it simply stops updating;
 * it can never interrupt or break a generation. Works whether the UI polls progress via fetch or XHR.
 *
 * MIT licensed.
 */
(function () {
  "use strict";
  if (window.__syTabProgress) return;
  window.__syTabProgress = true;

  var LS_KEY = "sy_notify_done";                 // "1" = notifications on
  var baseTitle = null;
  var active = false;
  var restoreTimer = null;

  function notifyOn() { return localStorage.getItem(LS_KEY) === "1"; }     // default OFF (opt-in)
  function setNotifyOn(v) { localStorage.setItem(LS_KEY, v ? "1" : "0"); }

  function ping() {
    if (!notifyOn()) return;
    if (document.visibilityState !== "hidden") return;   // no nag while you're watching this tab
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        var n = new Notification("StableYogi — generation finished", {
          body: "Your images are ready.", tag: "sy-tab-progress"
        });
        setTimeout(function () { try { n.close(); } catch (e) {} }, 8000);
      }
    } catch (e) {}
  }

  function onDone() {
    document.title = "✅ Done";
    if (restoreTimer) clearTimeout(restoreTimer);
    restoreTimer = setTimeout(function () { if (baseTitle != null) document.title = baseTitle; }, 5000);
    ping();
  }

  // Wrap the Web UI's global setTitle(progress). It's called on every progress tick with the progress
  // text (e.g. "45% ETA: 12s") regardless of the "show progress in title" setting, so this makes the tab
  // status work out of the box, and lets us detect when a run finishes (setTitle called empty again).
  function installTitleHook() {
    if (typeof window.setTitle !== "function" || window.__sySetTitleWrapped) return;
    baseTitle = document.title;
    var orig = window.setTitle;
    window.setTitle = function (progress) {
      try {
        if (progress) {
          if (!active) { active = true; if (baseTitle == null) baseTitle = document.title; }
          document.title = "[" + String(progress).trim() + "] " + baseTitle;
          return;
        } else if (active) {
          active = false;
          onDone();
          return;
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    window.__sySetTitleWrapped = true;
  }

  // Add the "🔔 Notify when done" checkbox to the top quick-settings bar.
  function addToggle() {
    try {
      var root = (typeof gradioApp === "function") ? gradioApp() : document;
      var bar = root.querySelector("#quicksettings") || document.querySelector("#quicksettings");
      if (!bar || bar.querySelector("#sy_notify_toggle")) return;
      var label = document.createElement("label");
      label.id = "sy_notify_toggle";
      label.title = "Desktop notification when a generation finishes (and you've switched tabs). By Stable Yogi — stableyogi.com";
      label.style.cssText = "display:inline-flex;align-items:center;gap:6px;margin:0 10px;font-size:12px;cursor:pointer;white-space:nowrap;user-select:none";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = notifyOn();
      cb.style.cssText = "cursor:pointer;margin:0";
      cb.addEventListener("change", function () {
        setNotifyOn(cb.checked);
        if (cb.checked && "Notification" in window && Notification.permission === "default") {
          try { Notification.requestPermission(); } catch (e) {}
        }
      });
      var span = document.createElement("span");
      span.textContent = "🔔 Notify when done";
      label.appendChild(cb);
      label.appendChild(span);
      bar.appendChild(label);
    } catch (e) {}
  }

  function boot() { installTitleHook(); addToggle(); }

  if (typeof onUiLoaded === "function") onUiLoaded(boot);
  // Retry for a while in case onUiLoaded already fired or the quick-settings bar mounts late.
  var tries = 0;
  var iv = setInterval(function () {
    boot();
    if (++tries > 60 || (window.__sySetTitleWrapped && document.querySelector("#sy_notify_toggle"))) clearInterval(iv);
  }, 500);

  console.log("[StableYogi Tab Progress + Notify] active — https://stableyogi.com");
})();
