/* Order page: personal details from the intake, treatment and plan choice, timer, and the way to checkout. */
(function () {
  "use strict";
  var STC = window.STC, cfg = STC.config, money = STC.money;
  function each(sel, fn) { document.querySelectorAll(sel).forEach(fn); }
  function put(sel, text) { each(sel, function (n) { n.textContent = text; }); }

  function showPerson() {
    var a = (STC.store.get("intake") || {}).answers || {};
    var name = String(a.customer_first_name || "").trim(), now = Number(a.weight_lbs) || null, goal = Number(a.weight_goal) || null;
    if (goal && now && goal >= now) goal = null;
    if (name) put("[data-possessive]", name + "’s");
    if (now) put("[data-start]", now + " lbs");
    if (goal) {
      put("[data-goal]", goal + " lbs");
      put("[data-aim-goal]", goal + " lbs");
    }
    if (goal && now) {
      var diff = Math.round(now - goal) + " lbs";
      put("[data-lose]", diff);
      put("[data-aim]", "Lose " + diff);
      put("[data-diff]", "-" + diff);
      put("[data-range]", " for " + now + "–" + goal + " lbs");
    } else {
      // Without both weights there is nothing to draw, so the goal line stays hidden, as on staging.
      each(".goal-line, .curve-from, .curve-to", function (n) { n.hidden = true; });
    }
  }

  function savings(product, plan) {
    var base = product.plans.find(function (p) { return p.months === 1; }).total;
    var amount = base * plan.months - plan.total;
    return { amount: amount, percent: Math.round(amount / (base * plan.months) * 100), perMonth: base - plan.monthly };
  }
  function reasons(product, plan) {
    if (plan.months === 1) return ["Lowest first payment"];
    var featured = product.plans[0], out = [];
    if (plan.badge === "Best Value") {
      var lower = Math.round((1 - plan.monthly / featured.monthly) * 100);
      if (lower > 0) out.push(lower + "% lower monthly price vs. the " + featured.months + "-month plan");
      out.push("Lowest monthly rate for " + plan.months + " months");
    } else {
      var s = savings(product, plan);
      if (s.perMonth >= 1) out.push("Save " + money(s.perMonth) + " per month vs. the 1-month plan");
    }
    return out;
  }

  var choice;
  function drawPlans() {
    var box = document.querySelector("[data-plans]");
    box.innerHTML = choice.product.plans.map(function (p) {
      var s = savings(choice.product, p), sub = p.months === 1 ? "Billed monthly" : s.amount >= 1 ? "Save " + money(s.amount) + " (" + s.percent + "% off)" : p.supply;
      var more = reasons(choice.product, p);
      return '<label class="plan"><input type="radio" name="plan" value="' + p.months + '">' +
        '<span class="box dot" aria-hidden="true">' + STC.icon("check") + "</span>" +
        '<span class="plan-name"><b>' + p.months + "-Month Plan</b>" + (p.badge ? '<span class="badge">' + p.badge + "</span>" : "") + "</span>" +
        '<span class="plan-sub' + (s.amount >= 1 && p.months > 1 ? " is-saving" : "") + '">' + sub + "</span>" +
        '<span class="plan-price num"><b>' + money(p.monthly) + "</b>/mo</span>" +
        '<span class="plan-total num">' + money(p.total) + " total</span>" +
        '<span class="plan-more">' + (p.months === 1 ? "<b>" + money(p.total) + "</b> billed monthly" : "Single payment of <b>" + money(p.total) + "</b>") +
        (more.length ? ". " + more.join(". ") + "." : ".") + "</span></label>";
    }).join("");
  }
  function sync() {
    var p = choice.plan, once = p.months > 1;
    document.querySelector('[name="med"][value="' + choice.med + '"]').checked = true;
    document.querySelector('[name="plan"][value="' + p.months + '"]').checked = true;
    var pic = document.querySelector("[data-total-pic]");
    pic.className = "total-pic " + choice.product.tint;
    pic.firstElementChild.src = "../assets/images/" + choice.product.image;
    put("[data-total-name]", choice.product.name);
    put("[data-total-plan]", choice.label);
    put("[data-total-lead]", once ? "Single payment of" : "");
    put("[data-total-amount]", money(p.total));
    put("[data-total-trail]", once ? "" : "billed monthly");
    put("[data-total-short]", choice.product.short + ", " + choice.label);
    put("[data-total-bar]", money(p.total) + (once ? " single payment" : " billed monthly"));
  }
  function pick(med, months) {
    STC.store.set("choice", { med: med, months: months });
    choice = STC.selection();
  }

  function initTimer() {
    if (!cfg.approvalTimer) { each("[data-hold]", function (n) { n.hidden = true; }); return; }
    STC.countdown(Date.now() + cfg.approvalMinutes * 60000, function (t) {
      put("[data-timer]", (Number(t.h) ? t.h + ":" : "") + t.m + ":" + t.s);
    });
  }

  // On phones the bar follows the choice and leaves when the full summary is on screen.
  function initBuyBar() {
    var bar = document.querySelector("[data-buy-bar]"), seen = { select: false, button: false };
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { seen[e.target.id === "select" ? "select" : "button"] = e.isIntersecting; });
      bar.classList.toggle("is-off", !seen.select || seen.button);
    });
    io.observe(document.getElementById("select"));
    io.observe(document.querySelector("[data-continue]"));
  }

  document.addEventListener("DOMContentLoaded", function () {
    showPerson();
    choice = STC.selection();
    drawPlans(); sync(); initTimer(); initBuyBar();
    var form = document.getElementById("order-form"), gate = document.querySelector("[data-gate]");
    form.addEventListener("change", function (e) {
      if (e.target.name === "med") { pick(e.target.value, STC.DEFAULT_MONTHS); drawPlans(); }
      if (e.target.name === "plan") pick(choice.med, Number(e.target.value));
      sync();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!STC.store.get("intake_done")) { gate.hidden = false; gate.scrollIntoView({ block: "center" }); return; }
      pick(choice.med, choice.plan.months);
      location.href = "checkout.html";
    });
  });
})();
