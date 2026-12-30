/* Checkout: contact and shipping unlock payment, then a simulated payment. No card detail is stored or sent. */
(function () {
  "use strict";
  var STC = window.STC, $ = function (id) { return document.getElementById(id); };
  var choice, discount = 0, saved = false, dirty = false;

  function put(sel, text) { document.querySelectorAll(sel).forEach(function (n) { n.textContent = text; }); }
  function digits(v, max) { return v.replace(/\D/g, "").slice(0, max); }
  function total() { return choice.plan.total - discount; }

  function drawTotals() {
    var m = choice.plan.months, term = m === 1 ? "1 month" : m + " months";
    put("[data-name]", choice.product.name);
    put("[data-plan]", choice.label);
    put("[data-price]", STC.money(choice.plan.total, true));
    put("[data-total]", STC.money(total(), true));
    put("[data-term]", term);
    put("[data-term-plan]", m === 1 ? "monthly plan" : m + "-month plan");
    put("[data-monthly]", "$" + (total() / m).toFixed(0));
    put("[data-discount]", "-" + STC.money(discount, true));
    document.querySelector("[data-discount-row]").hidden = !discount;
    var pic = document.querySelector("[data-pic]");
    pic.classList.add(choice.product.tint);
    pic.firstElementChild.src = "../assets/images/" + choice.product.image;
  }

  /* Validation: same rules and messages as staging */
  function expiryPassed(v) {
    var now = new Date(), m = Number(v.slice(0, 2)), y = 2000 + Number(v.slice(3));
    return y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1);
  }
  function problem(input) {
    var label = input.dataset.label || input.closest(".field").querySelector("label").firstChild.textContent.trim();
    if (!input.required) return "";
    if (!input.value.trim()) return label + " is required.";
    if (input.name === "cardExpiry" && input.validity.valid && expiryPassed(input.value)) return "Enter a valid expiry date.";
    if (!input.validity.valid) return input.dataset.error || "Enter a valid " + label.toLowerCase() + ".";
    return "";
  }
  function mark(input, message) {
    var slot = input.closest(".field").querySelector(".error");
    slot.textContent = message; slot.hidden = !message;
    if (message) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", slot.id); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
  }
  function check(inputs) {
    var first = null;
    inputs.forEach(function (i) { var p = problem(i); mark(i, p); if (p && !first) first = i; });
    if (first) { first.focus({ preventScroll: true }); first.closest(".field").scrollIntoView({ block: "center" }); }
    return !first;
  }
  function inputs(sel) { return Array.from(document.querySelectorAll(sel)).filter(function (i) { return !i.matches(":disabled"); }); }
  var CONTACT = "[data-contact] .input", CARD = "[data-card] .input, #billing .input";

  function readContact() { var o = {}; inputs(CONTACT).forEach(function (i) { o[i.name] = i.value.trim(); }); return o; }
  function saveContact() {
    if (!check(inputs(CONTACT))) return false;
    $("save-error").hidden = STC.param("simulate") !== "save";
    if (!$("save-error").hidden) return false;
    STC.store.set("contact", readContact());
    saved = true; dirty = false;
    showSaved();
    return true;
  }
  function showSaved() {
    $("saved").textContent = !saved ? "" : dirty ? "Unsaved changes" : "Saved";
    $("saved").classList.toggle("is-dirty", dirty);
    $("payment-fields").hidden = !saved;
    $("payment-sub").textContent = saved ? "All transactions are secure and encrypted" : "Save your contact and shipping details to continue.";
    $("save").classList.toggle("btn-quiet", saved); $("save").classList.toggle("btn-primary", !saved);
  }

  function brand(v) { return /^4/.test(v) ? "visa" : /^(5[1-5]|2[2-7])/.test(v) ? "mc" : ""; }

  function initFields() {
    var states = STC.schema.steps.reduce(function (all, s) { return all.concat(s.fields); }, []).find(function (f) { return f.key === "state"; }).typeConfig.options;
    document.querySelectorAll("[data-states]").forEach(function (s) { states.forEach(function (o) { s.add(new Option(o.label, o.value)); }); });
    document.querySelectorAll(".pay .input").forEach(function (i) {
      var p = document.createElement("p");
      p.className = "error"; p.id = "err-" + i.id; p.hidden = true;
      i.closest(".field").appendChild(p);
      if (i.required) i.setAttribute("aria-required", "true");
    });
    var a = (STC.store.get("intake") || {}).answers || {}, c = STC.store.get("contact") || {};
    var start = Object.assign({ email: a.customer_email, firstName: a.customer_first_name, lastName: a.customer_last_name, phone: a.customer_phone, state: a.state }, c);
    Object.keys(start).forEach(function (k) { if ($(k) && start[k]) $(k).value = start[k]; });

    $("pay").addEventListener("input", function (e) {
      var i = e.target, v = i.value;
      if (i.name === "phone") i.value = STC.engineMask(v);
      if (/zip$/i.test(i.name)) i.value = digits(v, 5);
      if (i.name === "cardCvv") i.value = digits(v, 4);
      if (i.name === "cardNumber") {
        i.value = digits(v, 16).replace(/(.{4})(?=.)/g, "$1 ");
        document.querySelectorAll("[data-brand]").forEach(function (b) { b.classList.toggle("is-on", b.dataset.brand === brand(v)); });
      }
      if (i.name === "cardExpiry") { var d = digits(v, 4); i.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; }
      if (i.classList.contains("input")) mark(i, "");
      if (i.closest("[data-contact]") && saved) { dirty = true; showSaved(); }
      $("pay-error").hidden = true;
    });
    $("cardExpiry").addEventListener("blur", function () { if (this.value.length === 5 && expiryPassed(this.value)) mark(this, "Enter a valid expiry date."); });
    $("same").addEventListener("change", function () { $("billing").hidden = $("billing").disabled = this.checked; });
    $("consent").addEventListener("change", function () { if (this.checked) showConsentError(false); });
  }
  STC.engineMask = function (v) {
    var d = v.replace(/\D/g, "");
    if (d.length === 11 && d[0] === "1") d = d.slice(1);
    d = d.slice(0, 10);
    return d.length > 6 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : d.length > 3 ? "(" + d.slice(0, 3) + ") " + d.slice(3) : d ? "(" + d : "";
  };
  function showConsentError(on) {
    $("consent-error").hidden = !on;
    $("consent-box").classList.toggle("has-error", on);
    if (on) { $("consent").setAttribute("aria-invalid", "true"); $("consent").setAttribute("aria-describedby", "consent-error"); $("consent").focus(); }
    else { $("consent").removeAttribute("aria-invalid"); $("consent").removeAttribute("aria-describedby"); }
  }

  /* Promo code. SAMPLE20 is made up for this prototype. */
  function initCoupon() {
    var msg = $("coupon-msg"), field = $("coupon");
    function say(text, bad) { msg.textContent = text; msg.className = text ? (bad ? "error" : "good") : ""; field.toggleAttribute("aria-invalid", false); if (bad) field.setAttribute("aria-invalid", "true"); }
    $("coupon-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (discount) { discount = 0; field.value = ""; field.readOnly = false; $("coupon-btn").textContent = "Apply"; say(""); }
      else if (!field.value.trim()) say("Please enter a coupon code.", true);
      else if (field.value.trim().toUpperCase() !== "SAMPLE20") say("Invalid coupon code.", true);
      else { discount = 20; field.readOnly = true; $("coupon-btn").textContent = "Remove"; say("Coupon applied! −$20.00 off"); }
      drawTotals();
    });
  }

  function pay(e) {
    e.preventDefault();
    if (!saved) { saveContact(); return; }
    if (dirty && !saveContact()) return;
    if (!check(inputs(CARD))) return;
    if (!$("consent").checked) { showConsentError(true); return; }
    var btn = $("pay-btn");
    btn.disabled = true; btn.textContent = "Submitting order";
    setTimeout(function () {
      btn.disabled = false; btn.textContent = "Continue";
      if (STC.param("simulate") === "declined") { $("pay-error").hidden = false; return; }
      var c = readContact(), b = c;
      if (!$("same").checked) {
        b = {};
        inputs("#billing .input").forEach(function (i) { var k = i.name.slice(7); b[k[0].toLowerCase() + k.slice(1)] = i.value.trim(); });
      }
      STC.store.set("order", { number: "SAMPLE-1001", name: choice.product.name, plan: choice.label, image: choice.product.image, tint: choice.product.tint, subtotal: choice.plan.total, discount: discount, total: total(), shipping: c, billing: b });
      location.replace("thank-you.html");
    }, 900);
  }

  STC.fillSample = function () {
    var v = { email: "test@example.com", firstName: "Test", lastName: "Example", phone: "(202) 555-0143", street: "100 Sample Street", city: "Miami", zip: "33101", state: "FL" };
    if (saved) {
      v = { cardNumber: "4242 4242 4242 4242", cardName: "Test Example", cardExpiry: "12/" + String(new Date().getFullYear() + 3).slice(2), cardCvv: "123" };
      if (!$("same").checked) Object.assign(v, { billingFirstName: "Test", billingLastName: "Example", billingStreet: "200 Sample Street", billingCity: "Tampa", billingZip: "33601", billingState: "FL" });
    }
    Object.keys(v).forEach(function (k) { $(k).value = v[k]; mark($(k), ""); });
  };

  document.addEventListener("DOMContentLoaded", function () {
    choice = STC.selection();
    drawTotals(); initFields(); initCoupon(); showSaved();
    if (matchMedia("(max-width: 60rem)").matches) $("summary").open = false;
    $("save").addEventListener("click", function () {
      if (saveContact()) { $("payment").scrollIntoView({ block: "start" }); $("cardNumber").focus({ preventScroll: true }); }
    });
    $("pay").addEventListener("submit", pay);
  });
})();
