/* Draws the intake from data/intake-schema.js and runs it with js/engine.js.
   Each screen is built once, then updated in place so typing never loses focus. */
(function () {
  "use strict";
  var STC = window.STC, E = STC.engine, esc = STC.esc;
  var engine, screen, form, nextBtn, backBtn, stateBox, parts = [], busy = false;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // How answers are laid out. Everything else becomes a full-width row.
  var CHIPS = {
    customer_gender: 2, glp1_side_effects: 2, glp1_label_available: 2, thyroid_consent: 2, gallstones_consent: 2, cholecystectomy_consent: 2,
    glp1_goal_response: 3, glp1_symptoms_ongoing: 3, glp1_current_med: 3, glp1_current_med_tirzepatide: 3, glp1_form: 4
  };
  var UNITS = { height_feet: "ft", height_inches: "in", weight_lbs: "lb", weight_goal: "lb" };
  var AUTOFILL = {
    customer_first_name: ["given-name", "text"], customer_last_name: ["family-name", "text"],
    customer_email: ["email", "email"], customer_phone: ["tel-national", "tel"], state: ["address-level1", ""]
  };

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]); });
    if (html != null) n.innerHTML = html;
    return n;
  }
  function text(s) { return E.fill(s, engine.answers); }
  function html(s) { return E.fill(s, engine.answers, esc); }

  /* ---- Pieces shared by the field types ---- */
  function errorSlot(id) { return el("p", { class: "error", id: "err-" + id, hidden: true }); }
  function showError(slot, input, message, describedBy) {
    slot.hidden = !message;
    slot.textContent = message || "";
    (Array.isArray(input) ? input : [input]).forEach(function (i) {
      if (!i) return;
      if (message) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid");
      var ids = [describedBy, message ? slot.id : ""].filter(Boolean).join(" ");
      if (ids) i.setAttribute("aria-describedby", ids); else i.removeAttribute("aria-describedby");
    });
  }
  function help(f, box) {
    var id = "help-" + f.id, out = "";
    if (f.helperText) out += "<p>" + esc(f.helperText) + "</p>";
    if (!out) return null;
    var n = el("div", { class: "help", id: id }, out);
    box.appendChild(n);
    return id;
  }
  // Note headings sit directly under the page heading, so h3 becomes h2.
  function helperBlock(f) { return el("div", { class: "helper-html" }, f.helperHtml.replace(/<(\/?)h3/g, "<$1h2")); }
  function helpBelow(f, box) {
    if (!f.helperHtmlBelow) return null;
    var id = "below-" + f.id;
    box.appendChild(el("div", { class: "help", id: id }, f.helperHtmlBelow));
    return id;
  }
  function counter(input, max) {
    var n = el("p", { class: "counter num", "aria-hidden": "true" });
    function draw() { n.textContent = input.value.length + " / " + max; n.hidden = input.value.length < max * 0.7; }
    input.addEventListener("input", draw);
    draw();
    return { node: n, draw: draw };
  }

  /* ---- Field types. Each returns { node, update } ---- */
  var build = {
    content: function (f) {
      var node = el("div", { class: "content" }), last = null;
      return { node: node, update: function () { var h = html(f.typeConfig.html); if (h !== last) { node.innerHTML = last = h; } }, empty: !String(f.typeConfig.html || "").trim() };
    },

    choices: function (f, multi) {
      var c = f.typeConfig, cols = CHIPS[f.key], box = el("fieldset", { class: "field choices" + (cols ? " chips chips-" + cols : "") });
      var hidden = f.showLabelInUi === false;
      box.appendChild(el("legend", { class: hidden ? "sr-only" : "label" }, esc(f.label || engine.step().title)));
      if (f.helperHtml) box.appendChild(helperBlock(f));
      var helpId = help(f, box), list = el("div", { class: "choice-list" }), err = errorSlot(f.id);
      var inputs = c.options.map(function (o, i) {
        var label = el("label", { class: "choice" }), lines = o.label.split("\n");
        var input = el("input", { type: multi ? "checkbox" : "radio", name: f.key, value: o.value, id: f.id + "-" + i });
        label.appendChild(input);
        label.appendChild(el("span", { class: "choice-text" }, "<span></span>" + (lines[1] ? "<small>" + esc(lines[1]) + "</small>" : "")));
        label.appendChild(el("span", { class: "box" + (multi ? "" : " dot"), "aria-hidden": "true" }, STC.icon("check")));
        list.appendChild(label);
        input.addEventListener("change", function () {
          if (!multi) return engine.set(f.key, o.value), refresh();
          var now = (engine.answers[f.key] || []).slice(), only = c.exclusiveValues || [];
          if (!input.checked) now = now.filter(function (v) { return v !== o.value; });
          else if (only.indexOf(o.value) >= 0) now = [o.value];
          else now = now.filter(function (v) { return only.indexOf(v) < 0; }).concat(o.value);
          engine.set(f.key, now);
          refresh();
        });
        return { input: input, title: label.querySelector(".choice-text span"), text: lines[0], value: o.value };
      });
      box.appendChild(list);
      box.appendChild(err);
      var belowId = helpBelow(f, box);
      return {
        node: box,
        update: function (errors) {
          var v = engine.answers[f.key];
          inputs.forEach(function (o) {
            o.title.textContent = text(o.text);
            o.input.checked = multi ? Array.isArray(v) && v.indexOf(o.value) >= 0 : v === o.value;
          });
          showError(err, inputs[0].input, errors[f.id], [helpId, belowId].filter(Boolean).join(" "));
        }
      };
    },
    radio: function (f) { return f.typeConfig.displayAs === "checkbox" ? build.single(f) : build.choices(f, false); },
    "multi-select": function (f) { return f.typeConfig.options.length === 1 ? build.single(f) : build.choices(f, true); },

    // One tick box: "I'm not sure of my dose", text message consent, final consent
    single: function (f) {
      var c = f.typeConfig, multi = f.type === "multi-select", on = c.options[0].value;
      var box = el("div", { class: "field single is-" + f.key }), err = errorSlot(f.id);
      if (f.helperHtml) box.appendChild(helperBlock(f));
      var label = el("label", { class: "tick" }), input = el("input", { type: "checkbox", id: f.id + "-0", name: f.key });
      label.appendChild(input);
      label.appendChild(el("span", { class: "box", "aria-hidden": "true" }, STC.icon("check")));
      label.appendChild(el("span", {}, esc(c.options[0].label)));
      box.appendChild(label);
      box.appendChild(err);
      input.addEventListener("change", function () {
        engine.set(f.key, multi ? (input.checked ? [on] : []) : input.checked ? on : c.options[1].value);
        refresh();
      });
      return { node: box, update: function (errors) {
        var v = engine.answers[f.key];
        input.checked = multi ? Array.isArray(v) && v.indexOf(on) >= 0 : v === on;
        label.classList.toggle("has-error", !!errors[f.id]);
        showError(err, input, errors[f.id]);
      } };
    },

    text: function (f) {
      var c = f.typeConfig, area = f.type === "textarea", auto = AUTOFILL[f.key] || [], phone = f.key === "customer_phone";
      var box = el("div", { class: "field is-" + f.key });
      box.appendChild(el("label", { for: f.id }, esc(f.label)));
      var helpId = help(f, box);
      var input = el(area ? "textarea" : "input", { class: "input", id: f.id, name: f.key, placeholder: f.placeholder, maxlength: phone ? 18 : c.maxLength, autocomplete: auto[0] || "off", type: area ? null : auto[1] || "text", rows: area ? 3 : null, inputmode: phone ? "tel" : null, "aria-required": f.required ? "true" : null });
      box.appendChild(input);
      var err = errorSlot(f.id);
      box.appendChild(err);
      var action = el("p", { class: "error-action", hidden: true });
      box.appendChild(action);
      var belowId = helpBelow(f, box), count = c.maxLength ? counter(input, c.maxLength) : null;
      if (count) box.appendChild(count.node);
      input.addEventListener("input", function () {
        if (phone) input.value = E.maskPhone(input.value);
        accountNote = f.key === "customer_email" ? null : accountNote;
        engine.set(f.key, input.value === "" ? null : input.value);
        refresh();
      });
      return { node: box, input: input, update: function (errors) {
        var v = engine.answers[f.key];
        if (document.activeElement !== input && input.value !== E.show(v)) { input.value = E.show(v); if (count) count.draw(); }
        var note = f.key === "customer_email" ? accountNote : null;
        showError(err, input, errors[f.id] || (note && note.message), [helpId, belowId].filter(Boolean).join(" "));
        action.hidden = !note || !!errors[f.id];
        action.innerHTML = note ? note.action : "";
      } };
    },
    textarea: function (f) { return build.text(f); },

    number: function (f) { return numberBox(f.id, f.id, f.key, f.label, f.placeholder, f.typeConfig, "is-" + f.key); },

    "single-select": function (f) {
      var box = el("div", { class: "field" });
      box.appendChild(el("label", { for: f.id }, esc(f.label)));
      var select = el("select", { class: "input", id: f.id, name: f.key, autocomplete: (AUTOFILL[f.key] || [])[0] },
        '<option value="">' + esc(f.placeholder || "Choose") + "</option>" + f.typeConfig.options.map(function (o) { return '<option value="' + esc(o.value) + '">' + esc(o.label) + "</option>"; }).join(""));
      box.appendChild(select);
      var err = errorSlot(f.id);
      box.appendChild(err);
      var belowId = helpBelow(f, box);
      select.addEventListener("change", function () { engine.set(f.key, select.value || null); refresh(); });
      return { node: box, update: function (errors) { select.value = engine.answers[f.key] || ""; showError(err, select, errors[f.id], belowId); } };
    },

    composite: function (f) {
      var own = (f.typeConfig.subFields || []).filter(function (s) { return s.type !== "ref"; });
      if (!own.length) return null;
      // Height is one question with two boxes. Weight gets its own label.
      var box = el("div", { class: "body-measures" }), pair = el("fieldset", { class: "field" }), row = el("div", { class: "pair" });
      pair.appendChild(el("legend", { class: "label" }, esc(f.label)));
      pair.appendChild(row);
      box.appendChild(pair);
      var boxes = own.map(function (sf) {
        var b = numberBox(f.id + "." + sf.key, f.id + "-" + sf.key, sf.key, sf.label, sf.placeholder, sf, "");
        (sf.key.indexOf("height") === 0 ? row : box).appendChild(b.node);
        return b;
      });
      return { node: box, update: function (errors) { boxes.forEach(function (b) { b.update(errors); }); } };
    },

    date: function (f) { return f.typeConfig.displayFormat === "dropdown" ? dateMenus(f) : dateText(f); },

    file: function (f) {
      var box = el("div", { class: "field upload" });
      box.appendChild(el("p", { class: "label", id: "lab-" + f.id }, esc(f.label)));
      help(f, box);
      var label = el("label", { class: "btn btn-quiet upload-btn" }, STC.icon("camera") + "<span>Add a photo</span>");
      var input = el("input", { type: "file", accept: "image/*", id: f.id, class: "sr-only", "aria-labelledby": "lab-" + f.id });
      var row = el("div", { class: "upload-row" }), done = el("div", { class: "upload-done", hidden: true }), err = errorSlot(f.id);
      label.appendChild(input);
      row.appendChild(label);
      row.appendChild(el("span", { class: "help" }, "Images, max " + (f.typeConfig.maxSizeMb || 5) + " MB"));
      box.appendChild(row); box.appendChild(done); box.appendChild(err);
      // Only the name, type and size are kept. The photo itself is never read.
      input.addEventListener("change", function () {
        var file = input.files[0];
        engine.set(f.key, file ? { name: file.name, type: file.type, size: file.size } : null);
        input.value = "";
        var found = engine.check()[f.id];
        if (found) engine.errors[f.id] = found; else delete engine.errors[f.id];
        refresh();
      });
      done.addEventListener("click", function (e) { if (e.target.closest("button")) { engine.set(f.key, null); delete engine.errors[f.id]; refresh(); input.focus(); } });
      return { node: box, update: function (errors) {
        var v = engine.answers[f.key];
        done.hidden = !v; row.hidden = !!v;
        done.innerHTML = v ? STC.icon("file") + "<span>" + esc(v.name) + '</span><button type="button" class="link">Remove</button>' : "";
        showError(err, input, errors[f.id], "help-" + f.id);
      } };
    }
  };

  function numberBox(errKey, id, key, label, placeholder, c, cls) {
    var box = el("div", { class: "field " + cls }), wrap = el("div", { class: "unit-input" });
    box.appendChild(el("label", { for: id }, esc(label)));
    var input = el("input", { class: "input num", id: id, name: key, type: "text", inputmode: c.decimals ? "decimal" : "numeric", placeholder: placeholder, autocomplete: "off", "aria-required": "true" });
    wrap.appendChild(input);
    wrap.appendChild(el("span", { "aria-hidden": "true" }, UNITS[key] || ""));
    box.appendChild(wrap);
    var err = errorSlot(id);
    box.appendChild(err);
    input.addEventListener("input", function () {
      var v = input.value.replace(c.decimals ? /[^\d.]/g : /\D/g, "").replace(/(\..*)\./g, "$1").slice(0, 6);
      if (v !== input.value) input.value = v;
      engine.set(key, v === "" || v === "." ? null : Number(v));
      refresh();
    });
    return { node: box, input: input, update: function (errors) {
      var v = engine.answers[key];
      if (document.activeElement !== input) input.value = E.isEmpty(v) ? "" : String(v);
      showError(err, input, errors[errKey]);
    } };
  }

  function dateMenus(f) {
    var box = el("fieldset", { class: "field" }), row = el("div", { class: "date-row" }), selects = {}, slots = {};
    box.appendChild(el("legend", { class: "label" }, esc(f.label)));
    if (!engine.rawDates[f.id] && engine.answers[f.key]) {
      var p = E.parseIso(engine.answers[f.key]);
      if (p) engine.rawDates[f.id] = p.m + "/" + p.d + "/" + p.y;
    }
    var years = E.yearOptions(f.typeConfig.min, f.typeConfig.max);
    ["month", "day", "year"].forEach(function (part) {
      var id = f.id + "-" + part, cell = el("div", { class: "field" }), name = part[0].toUpperCase() + part.slice(1);
      cell.appendChild(el("label", { for: id }, name));
      var s = el("select", { class: "input", id: id, autocomplete: "bday-" + part });
      cell.appendChild(s);
      slots[part] = errorSlot(id);
      cell.appendChild(slots[part]);
      row.appendChild(cell);
      selects[part] = s;
      s.addEventListener("change", function () {
        var v = { month: selects.month.value, day: selects.day.value, year: selects.year.value };
        if (v.day && Number(v.day) > E.daysInMonth(v.month, v.year)) v.day = "";
        engine.rawDates[f.id] = v.month + "/" + v.day + "/" + v.year;
        engine.set(f.key, E.usToIso(engine.rawDates[f.id]));
        refresh();
      });
    });
    function options(list, first) { return '<option value="">' + first + "</option>" + list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + "</option>"; }).join(""); }
    selects.month.innerHTML = options(MONTHS.map(function (m, i) { return [i + 1, m]; }), "Month");
    selects.year.innerHTML = options(years.map(function (y) { return [y, y]; }), "Year");
    box.appendChild(row);
    var err = errorSlot(f.id);
    box.appendChild(err);
    var dayCount = 0;
    return { node: box, update: function (errors) {
      var v = E.dateParts(engine.rawDates[f.id]), n = E.daysInMonth(v.month, v.year);
      if (n !== dayCount) { dayCount = n; selects.day.innerHTML = options(Array.from({ length: n }, function (_, i) { return [i + 1, i + 1]; }), "Day"); }
      Object.keys(selects).forEach(function (part) { selects[part].value = v[part]; showError(slots[part], selects[part], errors[f.id + "." + part], errors[f.id] ? err.id : ""); });
      err.hidden = !errors[f.id]; err.textContent = errors[f.id] || "";
    } };
  }

  function dateText(f) {
    var box = el("div", { class: "field is-date" });
    box.appendChild(el("label", { for: f.id }, esc(f.label)));
    var input = el("input", { class: "input num", id: f.id, inputmode: "numeric", placeholder: "MM/DD/YYYY", maxlength: 10, autocomplete: "off" });
    box.appendChild(input);
    var err = errorSlot(f.id);
    box.appendChild(err);
    input.addEventListener("input", function () {
      if (input.selectionStart === input.value.length) input.value = E.maskDate(input.value);
      engine.rawDates[f.id] = input.value;
      engine.set(f.key, E.usToIso(input.value));
      refresh();
    });
    return { node: box, update: function (errors) {
      if (document.activeElement !== input) input.value = engine.answers[f.key] ? E.isoToUs(engine.answers[f.key]) : engine.rawDates[f.id] || "";
      showError(err, input, errors[f.id]);
    } };
  }

  /* ---- Screen ---- */
  var accountNote = null, warnBox, titleBox, introBox;

  function drawScreen(focus) {
    var step = engine.step();
    form.hidden = false; stateBox.hidden = true;
    screen.textContent = "";
    screen.className = "screen-body on-" + step.slug;
    var ownHeading = /<h1/.test(step.htmlContent || "") || step.fields.some(function (f) { return f.type === "content" && /<h1/.test(f.typeConfig.html || ""); });
    titleBox = ownHeading ? null : el("h1", {}, esc(step.title));
    if (titleBox) screen.appendChild(titleBox);
    introBox = step.htmlContent ? el("div", { class: "intro" }) : null;
    if (introBox) screen.appendChild(introBox);
    parts = [];
    step.fields.forEach(function (f) {
      var made = build[f.type] && build[f.type](f);
      if (!made || made.empty) return;
      made.field = f;
      made.node.dataset.field = f.key;
      parts.push(made);
      screen.appendChild(made.node);
    });
    warnBox = el("div", { class: "alert", role: "alert", hidden: true });
    screen.appendChild(warnBox);
    nextBtn.textContent = step.nextLabel || "Continue";
    backBtn.hidden = !engine.canGoBack();
    refresh();
    drawProgress();
    document.title = (screen.querySelector("h1") || {}).textContent + " | AbundRX";
    scrollTo(0, 0);
    if (focus) { var h = Array.from(screen.querySelectorAll("h1")).find(function (n) { return n.offsetParent; }); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  }

  var warned = "";
  function refresh() {
    var step = engine.step();
    if (introBox) { var h = html(step.htmlContent); if (introBox.dataset.h !== h) { introBox.dataset.h = h; introBox.innerHTML = h; } }
    parts.forEach(function (p) {
      var on = E.isVisible(p.field, engine.answers);
      p.node.hidden = !on;
      if (on) p.update(engine.errors);
    });
    var w = E.warnings(step, engine.answers).join("");
    if (w !== warned || (w && !warnBox.innerHTML)) { warnBox.innerHTML = w; warned = w; }
    warnBox.hidden = !w;
    save();
  }
  function save() { STC.store.set("intake", engine.save()); }

  /* ---- Progress: four parts beside a measuring scale ---- */
  function drawProgress() {
    var schema = STC.schema, now = engine.step(), done = 0, total = 0, starts = [];
    schema.parts.forEach(function (_, p) {
      var seen = schema.steps.filter(function (s) { return s.part === p && E.isStepVisible(s, engine.answers); });
      var at = seen.indexOf(now);
      starts.push(p < now.part ? 1 : p > now.part ? 0 : at < 0 ? 1 : (at + 1) / seen.length);
    });
    starts.forEach(function (x) { done += x; total++; });
    var share = done / total, part = now.part;
    var box = document.getElementById("progress");
    if (!box.firstChild) {
      box.innerHTML = '<p class="progress-now" aria-live="polite"></p><div class="tape" role="progressbar" aria-label="Intake progress" aria-valuemin="0" aria-valuemax="100"><span class="tape-mark"></span></div>' +
        '<ol class="part-list" aria-hidden="true">' + schema.parts.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ol>";
    }
    box.querySelector(".progress-now").innerHTML = "<b>" + esc(schema.parts[part]) + "</b><span>Part " + (part + 1) + " of " + schema.parts.length + "</span>";
    var tape = box.querySelector(".tape");
    tape.style.setProperty("--share", share);
    tape.setAttribute("aria-valuenow", Math.round(share * 100));
    tape.setAttribute("aria-valuetext", "Part " + (part + 1) + " of " + schema.parts.length + ", " + schema.parts[part]);
    box.querySelectorAll(".part-list li").forEach(function (li, i) { li.className = i < part ? "is-done" : i === part ? "is-now" : ""; });
  }

  /* ---- Moving between screens ---- */
  function setHash(replace) {
    var url = "#" + engine.step().slug;
    if (location.hash === url) return;
    if (replace) history.replaceState(null, "", location.search + url); else history.pushState(null, "", location.search + url);
  }
  function focusFirstError() {
    var bad = screen.querySelector('[aria-invalid="true"]');
    if (!bad) return;
    bad.focus({ preventScroll: true });
    (bad.closest(".field") || bad).scrollIntoView({ block: "center" });
  }

  function next() {
    if (busy) return;
    var result = engine.submit();
    if (result === "errors") { refresh(); focusFirstError(); return; }
    if (result === "stopped") { save(); showStop(); return; }
    if (result === "moved") { setHash(); drawScreen(true); return; }
    // Staging creates the customer record here. The prototype only imitates the "already registered" reply.
    if (engine.step().slug === "register" && String(engine.answers.customer_email).toLowerCase() === "existing@example.com") {
      accountNote = {
        message: "This email address is already associated with an existing account. Please use a different email address or",
        action: '<a class="link" href="portal.html?from=login">sign in to continue</a>'
      };
      refresh(); focusFirstError(); return;
    }
    if (!engine.advance()) { finish(); return; }
    save(); setHash(); drawScreen(true);
  }
  function back() { if (engine.back()) { save(); setHash(); drawScreen(true); } }

  function showState(html) {
    form.hidden = true;
    stateBox.hidden = false;
    stateBox.innerHTML = html;
    scrollTo(0, 0);
    stateBox.focus({ preventScroll: true });
  }
  function showStop() {
    showState('<p class="state-message">' + esc(engine.stopped) + '</p><button type="button" class="btn btn-primary" data-act="return">Go Back</button>');
  }

  // Add ?simulate=offline, session, account or error to the address to see each failure.
  var FAILURES = {
    offline: ["We can’t connect right now", "Your answers are still here. Please check your connection, wait a moment and try again.", "Try again"],
    session: ["Please sign in to finish", "Your answers are still here.", "Sign in"],
    account: ["You’re signed in to a different account", "Your answers are still here.", "Sign in"],
    error: ["We couldn’t save your responses", "Something went wrong on our side. Your answers are still here, so please try again.", "Try again"]
  };
  function finish() {
    save();
    busy = true;
    showState('<p class="state-message" role="status">Submitting your information…</p>');
    setTimeout(function () {
      busy = false;
      var fail = FAILURES[STC.param("simulate")];
      if (fail) {
        showState("<h1>" + fail[0] + '</h1><p class="lead">' + fail[1] + '</p><button type="button" class="btn btn-primary" data-act="' + (fail[2] === "Sign in" ? "login" : "retry") + '">' + fail[2] + "</button>");
        return;
      }
      STC.store.set("intake_done", true);
      location.href = "order.html";
    }, 900);
  }

  /* Reviewer button: fills the current screen with made-up answers */
  var SAMPLE = {
    main_goal: "Lose weight", height_feet: 5, height_inches: 6, weight_lbs: 220, weight_goal: 170, goal_reason: "Better long-term health",
    customer_first_name: "Test", customer_last_name: "Example", customer_email: "test@example.com", customer_phone: "(202) 555-0143", state: "FL",
    customer_dob: "1985-06-15", customer_gender: "female", pregnancy_status: "No", glp1_recent_use: "None of these",
    health_history_1: ["None of these"], health_history_2: ["None of these"], allergies: ["None of these"]
  };
  STC.fillSample = function () {
    if (form.hidden) return;
    for (var pass = 0; pass < 6; pass++) {
      engine.step().fields.forEach(function (f) {
        if (!E.isVisible(f, engine.answers)) return;
        var c = f.typeConfig;
        if (f.type === "composite") return c.subFields.forEach(function (s) { if (s.type !== "ref") engine.set(s.key, SAMPLE[s.key]); });
        if (f.type === "content" || f.type === "file" || c.displayAs === "checkbox" || !f.required) return;
        if (!E.isEmpty(engine.answers[f.key])) return;
        var v = SAMPLE[f.key];
        if (v === undefined) v = f.type === "radio" ? c.options[0].value : f.type === "multi-select" ? [c.options[0].value] : "Sample answer";
        engine.set(f.key, v);
        if (f.type === "date" && c.displayFormat === "dropdown") { var d = E.parseIso(v); engine.rawDates[f.id] = d.m + "/" + d.d + "/" + d.y; }
      });
    }
    engine.errors = {};
    refresh();
  };

  document.addEventListener("DOMContentLoaded", function () {
    screen = document.getElementById("screen"); form = document.getElementById("form"); stateBox = document.getElementById("state");
    nextBtn = document.getElementById("next"); backBtn = document.getElementById("back");
    engine = new E.Engine(STC.schema, STC.store.get("intake"));
    STC.intakeEngine = engine;
    engine.open(location.hash.slice(1) || "goal");
    setHash(true);
    drawScreen(false);
    form.addEventListener("submit", function (e) { e.preventDefault(); next(); });
    backBtn.addEventListener("click", back);
    stateBox.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "return") { engine.stopped = null; drawScreen(true); }
      if (b.dataset.act === "retry") finish();
      if (b.dataset.act === "login") location.href = "portal.html?from=login";
    });
    addEventListener("popstate", function () { engine.open(location.hash.slice(1)); setHash(true); drawScreen(true); });
  });
})();
