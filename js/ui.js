/* Shared behaviour: icons, storage, header menu, dialogs, countdowns and reviewer tools. */
(function () {
  "use strict";
  var STC = window.STC;

  /* Icons: <i data-icon="check"></i> becomes an inline SVG */
  var PATHS = {
    check: '<path d="m4.5 10.5 3.6 3.6 7.4-8"/>',
    plus: '<path d="M10 4.5v11M4.5 10h11"/>',
    close: '<path d="m5 5 10 10M15 5 5 15"/>',
    menu: '<path d="M3 6h14M3 10h14M3 14h14"/>',
    phone: '<path d="M6.6 3H4.4C3.6 3 3 3.7 3 4.5 3.4 11.2 8.8 16.6 15.5 17c.8 0 1.5-.6 1.5-1.4v-2.2l-3.5-1.3-1.4 1.6a11 11 0 0 1-5.8-5.8l1.6-1.4z"/>',
    left: '<path d="m12 4.5-5.5 5.5 5.5 5.5"/>',
    right: '<path d="m8 4.5 5.5 5.5-5.5 5.5"/>',
    down: '<path d="m4.5 8 5.5 5.5L15.5 8"/>',
    star: '<path d="m10 2.6 2.3 4.7 5.2.7-3.8 3.6.9 5.1L10 14.3l-4.6 2.4.9-5.1L2.5 8l5.2-.7z"/>',
    play: '<path d="M7 4.8v10.4l8.3-5.2z" fill="currentColor"/>',
    lock: '<path d="M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9"/>',
    camera: '<path d="M3 6.5h3L7.3 4.5h5.4L14 6.5h3v9.5H3z"/><circle cx="10" cy="11" r="2.8"/>',
    file: '<path d="M5 3h6.5L15 6.5V17H5zM11.5 3v3.5H15"/>',
    drag: '<path d="M7.5 6 3.5 10l4 4M12.5 6l4 4-4 4"/>'
  };
  STC.icon = function (name) {
    return '<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">' + (PATHS[name] || "") + "</svg>";
  };
  STC.drawIcons = function (root) {
    (root || document).querySelectorAll("i[data-icon]").forEach(function (el) {
      var box = document.createElement("template");
      box.innerHTML = STC.icon(el.dataset.icon);
      var svg = box.content.firstChild;
      el.classList.forEach(function (c) { svg.classList.add(c); });
      el.replaceWith(svg);
    });
  };

  STC.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  STC.money = function (n, cents) {
    return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  };

  /* Storage. Card numbers, SSN digits and uploaded files are never stored. */
  STC.store = {
    get: function (key) { try { return JSON.parse(localStorage.getItem("stc_" + key)); } catch (e) { return null; } },
    set: function (key, value) { try { localStorage.setItem("stc_" + key, JSON.stringify(value)); } catch (e) { /* storage is off */ } },
    clear: function () {
      try { Object.keys(localStorage).filter(function (k) { return k.indexOf("stc_") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { /* storage is off */ }
    }
  };
  STC.param = function (name) { return new URLSearchParams(location.search).get(name); };

  /* Countdown: calls draw({d,h,m,s,left}) once a second */
  STC.countdown = function (end, draw, done) {
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    function step() {
      var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      draw({ d: pad(Math.floor(left / 86400)), h: pad(Math.floor(left % 86400 / 3600)), m: pad(Math.floor(left % 3600 / 60)), s: pad(left % 60), left: left });
      if (left <= 0) { clearInterval(id); if (done) done(); }
    }
    var id = setInterval(step, 1000);
    step();
  };

  STC.openDialog = function (dialog) {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    if (!dialog.dataset.wired) {
      dialog.dataset.wired = "1";
      dialog.addEventListener("click", function (e) {
        if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
      });
    }
  };

  function initMenu() {
    var btn = document.querySelector("[data-menu-button]"), menu = document.getElementById("menu");
    if (!btn || !menu) return;
    function set(open) {
      menu.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = STC.icon(open ? "close" : "menu") + '<span class="sr-only">Menu</span>';
    }
    btn.addEventListener("click", function () { set(!menu.classList.contains("is-open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) { set(false); btn.focus(); }
    });
  }

  function initPolicyLinks() {
    document.querySelectorAll("a[data-site]").forEach(function (a) {
      a.href = STC.config.siteUrl + a.dataset.site;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  /* Reviewer strip. Pages add their own button by setting STC.fillSample. */
  function initReviewerTools() {
    if (!STC.config.reviewerTools) return;
    var root = document.body.dataset.root || "";
    var bar = document.createElement("aside");
    bar.className = "proto";
    bar.setAttribute("aria-label", "Prototype tools");
    bar.innerHTML = '<div class="wrap"><span>Prototype. Nothing you enter leaves this browser.</span>' +
      (STC.fillSample ? '<button type="button" class="link" data-fill>Fill sample details</button>' : "") +
      '<button type="button" class="link" data-reset>Start over</button></div>';
    document.body.appendChild(bar);
    bar.addEventListener("click", function (e) {
      if (e.target.closest("[data-fill]")) STC.fillSample();
      if (e.target.closest("[data-reset]")) { STC.store.clear(); location.href = root + "index.html"; }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    STC.drawIcons();
    initMenu();
    initPolicyLinks();
    initReviewerTools();
  });
})();
