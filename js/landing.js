/* Landing page: sale bar, comparison, weight scale, video note, reviews and FAQ. */
(function () {
  "use strict";
  var STC = window.STC, cfg = STC.config;
  function $(s) { return document.querySelector(s); }

  function initSale() {
    var bar = $("#sale"), offer = $("#offer"), clocks = document.querySelectorAll("[data-clock]");
    if (cfg.saleCountdown === "off") clocks.forEach(function (c) { c.hidden = true; });
    else {
      var end = new Date(cfg.saleEnds).getTime();
      if (cfg.saleCountdown === "evergreen") {
        var start = STC.store.get("sale_start") || Date.now();
        STC.store.set("sale_start", start);
        end = start + cfg.saleHours * 3600000;
      }
      if (end <= Date.now() && !STC.param("promo")) { bar.remove(); return; }
      STC.countdown(end, function (t) {
        clocks.forEach(function (c) { c.textContent = t.d + "d " + t.h + "h " + t.m + "m " + t.s + "s"; });
      }, function () { bar.remove(); });
    }
    document.querySelectorAll("[data-sale-open]").forEach(function (b) { b.addEventListener("click", function () { STC.openDialog(offer); }); });

    // Off by default. Staging shows the offer by itself once a day.
    var seen = STC.store.get("sale_seen") || 0, due = Date.now() - seen > 86400000;
    if (STC.param("promo") || (cfg.saleOpensItself && due)) {
      setTimeout(function () { STC.store.set("sale_seen", Date.now()); STC.openDialog(offer); }, STC.param("promo") ? 0 : 10000);
    }
  }

  function initCompare() {
    var box = $("[data-compare]"), range = box.querySelector("input");
    range.addEventListener("input", function () { box.style.setProperty("--at", range.value + "%"); });
  }

  function initScale() {
    var range = $("#weight"), now = $("[data-weight]"), loss = $("[data-loss]");
    function draw() {
      var w = Number(range.value);
      now.textContent = w + " lbs";
      loss.textContent = Math.round(w * 0.2) + " lbs";
      range.setAttribute("aria-valuetext", w + " pounds");
    }
    range.addEventListener("input", draw);
    draw();
  }

  function initFilm() {
    var note = $("[data-film-note]");
    $("[data-film]").addEventListener("click", function () {
      note.hidden = false;
      note.textContent = "The video plays from an outside service on the live page, so it is not loaded in this prototype.";
    });
  }

  function initReviews() {
    var row = $("[data-reviews]"), prev = $("[data-prev]"), next = $("[data-next]");
    row.querySelectorAll("[data-stars]").forEach(function (el) {
      var n = Number(el.dataset.stars), html = "";
      for (var i = 1; i <= 5; i++) html += STC.icon("star").replace('class="icon"', 'class="icon' + (i > n ? " is-part" : "") + '"');
      el.innerHTML = html;
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", n + " out of 5 stars");
    });
    function move(dir) {
      var card = row.firstElementChild.getBoundingClientRect().width + 24;
      row.scrollBy({ left: dir * card, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    function sync() {
      prev.setAttribute("aria-disabled", String(row.scrollLeft < 8));
      next.setAttribute("aria-disabled", String(row.scrollLeft > row.scrollWidth - row.clientWidth - 8));
    }
    prev.addEventListener("click", function () { move(-1); });
    next.addEventListener("click", function () { move(1); });
    row.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSale(); initCompare(); initScale(); initFilm(); initReviews();
  });
})();
