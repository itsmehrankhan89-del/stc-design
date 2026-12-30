/* Quiz rules: visibility, follow-ups, calculated answers, validation, safety stops and navigation.
   A plain JavaScript port of the staging intake engine. No DOM code lives here, so it can be tested on its own. */
(function (root) {
  "use strict";

  function isEmpty(v) { return v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0); }
  function parseList(s) {
    if (Array.isArray(s)) return s;
    if (s == null) return [];
    return String(s).split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  }

  /* ---- Conditions ---- */
  function compare(op, left, right) {
    var list;
    switch (op) {
      case "equals": return String(left) === String(right);
      case "not_equals": return String(left) !== String(right);
      case "less_than": return Number(left) < Number(right);
      case "greater_than": return Number(left) > Number(right);
      case "less_than_or_equal": return Number(left) <= Number(right);
      case "greater_than_or_equal": return Number(left) >= Number(right);
      case "contains": return Array.isArray(left) ? left.includes(right) : String(left).indexOf(String(right)) >= 0;
      case "not_contains": return Array.isArray(left) ? !left.includes(right) : String(left).indexOf(String(right)) < 0;
      case "is_one_of":
        list = parseList(right);
        return Array.isArray(left) ? left.some(function (x) { return list.includes(String(x)); }) : list.includes(String(left));
      case "is_none_of":
        list = parseList(right);
        return Array.isArray(left) ? !left.some(function (x) { return list.includes(String(x)); }) : !list.includes(String(left));
      default: return false;
    }
  }
  // An unanswered parent makes any condition false, "is not" included.
  function isVisible(field, answers) {
    var rule = field.conditionalRule;
    if (!rule || !rule.conditions || !rule.conditions.length) return true;
    var results = rule.conditions.map(function (c) {
      var left = answers[c.parentKey];
      return isEmpty(left) ? false : compare(c.operator, left, c.value);
    });
    return rule.logic === "OR" ? results.some(Boolean) : results.every(Boolean);
  }
  function isStepVisible(step, answers) {
    if (!step.fields || !step.fields.length) return !!(step.htmlContent && step.htmlContent.trim());
    return step.fields.some(function (f) { return isVisible(f, answers); });
  }

  /* ---- Formulas: a small parser for the expressions the schema uses ---- */
  var TOKEN = /\s*(?:(\d+(?:\.\d+)?)|"((?:[^"\\]|\\.)*)"|([A-Za-z_]\w*)|(==|!=|<=|>=|\|\||[-+*\/()<>?:,]))/y;
  function tokenize(src) {
    var out = [], m;
    TOKEN.lastIndex = 0;
    while (TOKEN.lastIndex < src.length) {
      if (/^\s*$/.test(src.slice(TOKEN.lastIndex))) break;
      var at = TOKEN.lastIndex;
      m = TOKEN.exec(src);
      if (!m) throw new Error("Cannot read formula at " + at);
      if (m[1] !== undefined) out.push({ t: "num", v: Number(m[1]) });
      else if (m[2] !== undefined) out.push({ t: "str", v: m[2].replace(/\\(.)/g, "$1") });
      else if (m[3] !== undefined) out.push({ t: m[3] === "or" || m[3] === "and" ? "op" : "id", v: m[3] });
      else out.push({ t: "op", v: m[4] });
    }
    return out;
  }
  function evaluate(src, vars) {
    var tokens = tokenize(src), i = 0;
    function is(v) { return tokens[i] && tokens[i].t === "op" && tokens[i].v === v; }
    function eat(v) { if (!is(v)) throw new Error("Expected " + v); i++; }
    function binary(next, ops) {
      return function (live) {
        var left = next(live);
        while (tokens[i] && tokens[i].t === "op" && ops[tokens[i].v]) {
          var fn = ops[tokens[i++].v], right = next(live);
          if (live) left = fn(left, right);
        }
        return left;
      };
    }
    function primary(live) {
      var tok = tokens[i++];
      if (!tok) throw new Error("Formula ended early");
      if (tok.t === "num" || tok.t === "str") return tok.v;
      if (tok.t === "op" && tok.v === "(") { var inner = ternary(live); eat(")"); return inner; }
      if (tok.t === "op" && tok.v === "-") return -primary(live);
      if (tok.t !== "id") throw new Error("Unexpected " + tok.v);
      if (is("(")) {
        eat("(");
        var args = [];
        if (!is(")")) { args.push(ternary(live)); while (is(",")) { i++; args.push(ternary(live)); } }
        eat(")");
        if (!live) return undefined;
        var fn = FUNCTIONS[tok.v];
        if (!fn) throw new Error("undefined variable: " + tok.v);
        return fn.apply(null, args);
      }
      if (live && !(tok.v in vars)) throw new Error("undefined variable: " + tok.v);
      return vars[tok.v];
    }
    var times = binary(primary, { "*": function (a, b) { return a * b; }, "/": function (a, b) { return a / b; } });
    var plus = binary(times, {
      "+": function (a, b) { return Number(a) + Number(b); },
      "-": function (a, b) { return a - b; },
      "||": function (a, b) { return Array.isArray(a) && Array.isArray(b) ? a.concat(b) : "" + a + b; }
    });
    var relation = binary(plus, {
      "==": function (a, b) { return a === b; }, "!=": function (a, b) { return a !== b; },
      "<": function (a, b) { return a < b; }, ">": function (a, b) { return a > b; },
      "<=": function (a, b) { return a <= b; }, ">=": function (a, b) { return a >= b; }
    });
    function and(live) { var v = relation(live); while (is("and")) { i++; var r = relation(live && !!v); v = !!(v && r); } return v; }
    function or(live) { var v = and(live); while (is("or")) { i++; var r = and(live && !v); v = !!(v || r); } return v; }
    function ternary(live) {
      var test = or(live);
      if (!is("?")) return test;
      i++;
      var yes = ternary(live && !!test); eat(":");
      var no = ternary(live && !test);
      return test ? yes : no;
    }
    var result = ternary(true);
    if (i < tokens.length) throw new Error("Unexpected " + tokens[i].v);
    return result;
  }
  var FUNCTIONS = {
    round: Math.round,
    indexOf: function (item, list) { return list.indexOf(item); },
    join: function (sep, list) { return list.join(sep); },
    days_between: function (a, b) {
      var t1 = Date.parse(a), t2 = Date.parse(b);
      return isNaN(t1) || isNaN(t2) ? 0 : Math.floor((t2 - t1) / 86400000);
    }
  };
  function pad(n) { return String(n).padStart(2, "0"); }
  function localToday() { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function calculate(field, answers) {
    var cfg = field.typeConfig || {}, subs = cfg.subFields || [], vars = {}, missing = null;
    subs.forEach(function (sf) {
      if (sf.type === "ref") {
        var v = answers[sf.refKey];
        if (isEmpty(v)) { missing = sf.label || sf.refKey || ""; return; }
        var n = Number(v);
        vars[sf.refKey] = Number.isFinite(n) && typeof v !== "string" ? n : v;
      } else if (!isEmpty(answers[sf.key])) {
        vars[sf.key] = sf.type === "date" ? answers[sf.key] : Number(answers[sf.key]);
      }
    });
    if (missing) return { ok: false };
    if (subs.some(function (sf) { return sf.type !== "ref" && isEmpty(answers[sf.key]); })) return { ok: false };
    vars.today_date = localToday();
    try { return { ok: true, value: evaluate(cfg.formula || "0", vars) }; } catch (e) { return { ok: false, error: e.message }; }
  }

  /* ---- Dates ---- */
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function parseIso(iso) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(iso || "")); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  function isoToUs(iso) { var p = parseIso(iso); return p ? pad(p.m) + "/" + pad(p.d) + "/" + p.y : ""; }
  function usToIso(us) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(us || "").trim());
    if (!m) return null;
    var mo = +m[1], d = +m[2], y = +m[3], dt = new Date(y, mo - 1, d);
    return dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d ? null : y + "-" + pad(mo) + "-" + pad(d);
  }
  function shortDate(iso) { var p = parseIso(iso); return p ? MONTHS[p.m - 1] + " " + pad(p.d) + ", " + p.y : String(iso || ""); }
  function dateBound(b) {
    if (!b || typeof b === "number") return null;
    if (b.mode === "fixed") return b.value || null;
    var d = new Date(), off = (b.offset || 0) * (b.direction === "before" ? -1 : 1);
    if (b.unit === "days") d.setDate(d.getDate() + off);
    else if (b.unit === "months") d.setMonth(d.getMonth() + off);
    else d.setFullYear(d.getFullYear() + off);
    return d.toISOString().slice(0, 10);
  }
  function dateParts(raw) {
    var s = String(raw == null ? "" : raw).split("/");
    function n(x) { x = parseInt(x, 10); return Number.isFinite(x) ? String(x) : ""; }
    return { month: n(s[0]), day: n(s[1]), year: n(s[2]) };
  }
  function daysInMonth(month, year) {
    var m = Number(month), y = Number(year);
    if (!(m >= 1 && m <= 12)) return 31;
    if (m !== 2) return [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
    return !y || (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28;
  }
  function yearOptions(min, max) {
    var now = new Date().getFullYear(), a = parseIso(dateBound(min)), b = parseIso(dateBound(max));
    var hi = b ? b.y : now, lo = a ? a.y : Math.min(hi, now) - 100, out = [];
    for (var y = hi; y >= lo; y--) out.push(y);
    return out;
  }
  function maskDate(raw) {
    var d = raw.replace(/\D/g, "").slice(0, 8);
    return d.length > 4 ? d.slice(0, 2) + "/" + d.slice(2, 4) + "/" + d.slice(4) : d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  }
  function maskPhone(raw) {
    var d = raw.replace(/\D/g, "");
    if (d.length > 10 && d[0] === "1") d = d.slice(1);
    d = d.slice(0, 10);
    if (!d) return "";
    return d.length < 4 ? "(" + d : d.length < 7 ? "(" + d.slice(0, 3) + ") " + d.slice(3) : "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }

  /* ---- Text with answers in it ---- */
  function show(v) {
    if (v == null) return "";
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, "");
    return Array.isArray(v) ? v.join(", ") : String(v);
  }
  function fill(text, answers, escape) {
    function rep(_, key) { var s = show(answers[key]); return escape ? escape(s) : s; }
    return String(text || "").replace(/\{\{\s*([a-zA-Z_]\w*)\s*\}\}/g, rep).replace(/\$([a-z][a-z0-9_]*)/g, rep);
  }

  /* ---- Reading a screen's answers ---- */
  function collect(step, answers) {
    var out = {};
    step.fields.forEach(function (f) {
      if (f.type === "content") return;
      if (!isVisible(f, answers)) { out[f.key] = null; return; }
      if (f.type === "composite") {
        (f.typeConfig.subFields || []).forEach(function (sf) {
          if (sf.type === "ref") return;
          var v = answers[sf.key];
          out[sf.key] = v === "" || v == null ? null : sf.type === "date" ? v : Number(v);
        });
      } else if (f.type === "radio" && f.typeConfig.displayAs === "checkbox") {
        out[f.key] = answers[f.key] == null ? f.typeConfig.options[1].value : answers[f.key];
      } else out[f.key] = answers[f.key] == null ? null : answers[f.key];
    });
    return out;
  }

  /* ---- Validation. Keys are the field id, or "id.part" for one box inside a field ---- */
  var REQUIRED = "This field is required.";
  function validate(step, stepAnswers, answers, rawDates) {
    var errors = {};
    step.fields.forEach(function (f) {
      if (f.type === "content" || !isVisible(f, answers)) return;
      var v = stepAnswers[f.key], c = f.typeConfig || {};
      if (f.type === "composite") {
        (c.subFields || []).forEach(function (sf) {
          if (sf.type === "ref") { if (isEmpty(answers[sf.refKey])) errors[f.id + "." + sf.refKey] = "Please complete " + (sf.label || sf.refKey) + " first."; return; }
          var key = f.id + "." + sf.key, sv = stepAnswers[sf.key];
          if (isEmpty(sv)) { if (f.required) errors[key] = REQUIRED; return; }
          if (sf.type === "number") {
            var n = Number(sv), name = sf.label || sf.key;
            if (sf.min != null && n < sf.min) errors[key] = name + " must be ≥ " + sf.min;
            if (sf.max != null && n > sf.max) errors[key] = name + " must be ≤ " + sf.max;
            if (sf.decimals === false && !Number.isInteger(n)) errors[key] = name + " must be an integer";
          }
        });
        return;
      }
      if (f.type === "date" && isEmpty(v)) {
        var raw = rawDates[f.id];
        if (c.displayFormat === "us" && String(raw || "").trim()) { errors[f.id] = "Please enter a valid date (MM/DD/YYYY)."; return; }
        var parts = dateParts(raw), any = parts.month || parts.day || parts.year;
        if (c.displayFormat === "dropdown" && (f.required || any)) {
          var gaps = ["month", "day", "year"].filter(function (p) { return !parts[p]; });
          if (!gaps.length) errors[f.id] = "Please select a valid date.";
          gaps.forEach(function (p) { errors[f.id + "." + p] = REQUIRED; });
          return;
        }
      }
      if (isEmpty(v)) { if (f.required) errors[f.id] = REQUIRED; return; }

      if (f.type === "text" || f.type === "textarea") {
        var s = String(v);
        if (c.minLength != null && s.length < c.minLength) errors[f.id] = "Must be at least " + c.minLength + " characters.";
        else if (c.maxLength != null && s.length > c.maxLength) errors[f.id] = "Must be at most " + c.maxLength + " characters.";
        else if (c.pattern && !new RegExp(c.pattern).test(s)) errors[f.id] = c.patternMessage || "Invalid format.";
      } else if (f.type === "number") {
        var num = Number(v);
        if (!Number.isFinite(num)) errors[f.id] = "Must be a number.";
        else {
          if (typeof c.min === "number" && num < c.min) errors[f.id] = c.minMessage || "Must be ≥ " + c.min;
          if (typeof c.max === "number" && num > c.max) errors[f.id] = c.maxMessage || "Must be ≤ " + c.max;
          if (c.decimals === false && !Number.isInteger(num)) errors[f.id] = "Must be an integer.";
        }
      } else if (f.type === "multi-select") {
        var arr = Array.isArray(v) ? v : [];
        if (c.minSelections != null && arr.length < c.minSelections) errors[f.id] = "Select at least " + c.minSelections + ".";
        if (c.maxSelections != null && arr.length > c.maxSelections) errors[f.id] = "Select at most " + c.maxSelections + ".";
      } else if (f.type === "date") {
        var fmt = c.displayFormat === "us" ? isoToUs : c.displayFormat === "dropdown" ? shortDate : String;
        var lo = dateBound(c.min), hi = dateBound(c.max);
        if (lo && String(v) < lo) errors[f.id] = "Date must be on or after " + fmt(lo) + ".";
        if (hi && String(v) > hi) errors[f.id] = "Date must be on or before " + fmt(hi) + ".";
      } else if (f.type === "file") {
        var mb = c.maxSizeMb || 5;
        if (v.size != null && v.size > mb * 1048576) { errors[f.id] = (v.name || "File") + " exceeds " + mb + " MB"; return; }
        if ((c.allowedCategories || []).includes("image") && String(v.type || "").indexOf("image/") !== 0) { errors[f.id] = (v.name || "File") + ": file type not allowed"; return; }
      }

      var rule = f.validationRule;
      if (rule && rule.message && !errors[f.id]) {
        var ref = /^\s*\{\{\s*([^}\s]+)\s*\}\}\s*$/.exec(String(rule.value == null ? "" : rule.value));
        var right = ref ? answers[ref[1]] : rule.value;
        if (!isEmpty(right) && compare(rule.operator, v, right)) errors[f.id] = rule.message;
      }
    });
    return errors;
  }

  /* ---- Safety stops ---- */
  function stops(field, answers) {
    var r = field.disqualificationRule;
    if (field.type === "content" || !r || !r.operator || !isVisible(field, answers)) return false;
    var left = answers[field.type === "composite" ? field.typeConfig.resultKey : field.key];
    return !isEmpty(left) && compare(r.operator, left, r.value);
  }
  function warnings(step, answers) {
    var out = [];
    step.fields.forEach(function (f) {
      if (stops(f, answers) && out.indexOf(f.disqualificationRule.message) < 0) out.push(f.disqualificationRule.message);
    });
    return out;
  }
  function hasStop(step, answers) { return step.fields.some(function (f) { return stops(f, answers); }); }

  /* ---- One visitor's run through the quiz ---- */
  var STOP_MESSAGE = "Your safety is our number one priority. We’re sorry we couldn’t approve you for a prescription today.";
  function Engine(schema, saved) {
    this.schema = schema;
    this.steps = schema.steps;
    this.answers = {};
    this.completed = [];
    this.rawDates = {};
    this.errors = {};
    this.stopped = null;
    this.index = 0;
    if (saved && saved.version === schema.version) {
      this.answers = Object.assign({}, saved.answers);
      this.completed = (saved.completed || []).slice();
    }
    var self = this;
    this.steps.forEach(function (st) {
      st.fields.forEach(function (f) {
        if (f.type === "radio" && f.typeConfig.displayAs === "checkbox" && isEmpty(self.answers[f.key])) {
          self.answers[f.key] = f.typeConfig.options[f.typeConfig.defaultChecked ? 0 : 1].value;
        }
      });
    });
  }
  Engine.prototype = {
    step: function () { return this.steps[this.index]; },
    indexOf: function (slug) { return this.steps.findIndex(function (s) { return s.slug === slug; }); },
    visibleFrom: function (i, dir) {
      for (; i >= 0 && i < this.steps.length; i += dir) if (isStepVisible(this.steps[i], this.answers)) return i;
      return -1;
    },
    recompute: function () {
      var a = this.answers, fields = this.step().fields;
      fields.forEach(function (f) { if (f.conditionalRule && !isVisible(f, a)) a[f.key] = null; });
      fields.forEach(function (f) {
        if (f.type !== "composite" || !isVisible(f, a)) return;
        var r = calculate(f, a);
        if (r.ok && f.typeConfig.resultKey) a[f.typeConfig.resultKey] = r.value == null ? null : r.value;
      });
    },
    go: function (i) { this.index = i; this.stopped = null; this.errors = {}; this.recompute(); },
    // Opens a screen by name, but never past the first unfinished one.
    open: function (slug) {
      var target = Math.max(0, this.indexOf(slug));
      for (var i = 0; i < target; i++) if (this.completed.indexOf(this.steps[i].slug) < 0) { target = i; break; }
      this.go(Math.max(0, this.visibleFrom(target, 1)));
    },
    set: function (key, value) {
      this.answers[key] = value;
      this.recompute();
      if (Object.keys(this.errors).length) this.errors = this.check();
    },
    check: function () { return validate(this.step(), collect(this.step(), this.answers), this.answers, this.rawDates); },
    // Returns "errors", "stopped", "moved" (sent back to an earlier safety question) or "ok".
    submit: function () {
      Object.assign(this.answers, collect(this.step(), this.answers));
      this.recompute();
      this.errors = this.check();
      if (Object.keys(this.errors).length) return "errors";
      if (hasStop(this.step(), this.answers)) { this.stopped = STOP_MESSAGE; return "stopped"; }
      for (var i = 0; i < this.index; i++) if (hasStop(this.steps[i], this.answers)) { this.go(i); return "moved"; }
      if (this.completed.indexOf(this.step().slug) < 0) this.completed.push(this.step().slug);
      return "ok";
    },
    // Moves on after submit() says "ok". Returns false when the quiz is finished.
    advance: function () {
      var next = this.visibleFrom(this.index + 1, 1);
      if (next < 0) return false;
      for (var i = this.index + 1; i < next; i++) if (this.completed.indexOf(this.steps[i].slug) < 0) this.completed.push(this.steps[i].slug);
      this.go(next);
      return true;
    },
    back: function () { var p = this.visibleFrom(this.index - 1, -1); if (p >= 0) this.go(p); return p >= 0; },
    canGoBack: function () { return this.visibleFrom(this.index - 1, -1) >= 0; },
    save: function () { return { version: this.schema.version, answers: this.answers, completed: this.completed }; }
  };

  var api = {
    Engine: Engine, isEmpty: isEmpty, isVisible: isVisible, isStepVisible: isStepVisible, compare: compare, evaluate: evaluate,
    calculate: calculate, validate: validate, collect: collect, warnings: warnings, hasStop: hasStop, fill: fill, show: show,
    dateParts: dateParts, daysInMonth: daysInMonth, yearOptions: yearOptions, usToIso: usToIso, isoToUs: isoToUs, parseIso: parseIso,
    maskDate: maskDate, maskPhone: maskPhone
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.STC = root.STC || {}; root.STC.engine = api; }
})(typeof window === "undefined" ? globalThis : window);
