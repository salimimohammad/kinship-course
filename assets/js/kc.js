/* ===== هسته‌ی مشترک سایت: محاسبه، نمایش ماتریس، روشن کردن خانه‌ها، فرمول‌ها، پیشرفت =====
   همه‌ی درس‌ها از همین فایل استفاده می‌کنند. ویجت‌های هر درس در فایل جدای همان درس‌اند. */
(function () {
  "use strict";
  var KC = (window.KC = {});
  KC.views = {};

  /* ---------- عدد ---------- */
  var FA = "۰۱۲۳۴۵۶۷۸۹";
  KC.round = function (x, d) { d = d === undefined ? 4 : d; var p = Math.pow(10, d); var r = Math.round(x * p) / p; return r === 0 ? 0 : r; };
  KC.fmt = function (x, d) { if (typeof x !== "number" || !isFinite(x)) return "?"; return String(KC.round(x, d)); };
  KC.fa = function (x, d) {
    var s = typeof x === "number" ? KC.fmt(x, d) : String(x);
    return s.replace(/[0-9]/g, function (c) { return FA[c]; }).replace(/\./g, "٫").replace(/-/g, "−");
  };
  KC.parse = function (s) {
    s = String(s).trim().replace(/[۰-۹]/g, function (c) { return FA.indexOf(c); }).replace(/[٫,]/g, ".").replace(/−/g, "-");
    if (s === "" || s === "-" || s === "." || s === "-.") return NaN;
    return Number(s);
  };
  KC.close = function (a, b, tol) { tol = tol === undefined ? 0.011 : tol; return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b) < 1 ? 1 : 1); };

  /* ---------- جبر خطی کوچک ---------- */
  KC.clone = function (M) { return M.map(function (r) { return Array.isArray(r) ? r.slice() : r; }); };
  KC.matVec = function (A, v) { return A.map(function (row) { var s = 0; for (var j = 0; j < row.length; j++) s += row[j] * v[j]; return s; }); };
  KC.matMul = function (A, B) {
    return A.map(function (row) { return B[0].map(function (_, j) { var s = 0; for (var k = 0; k < row.length; k++) s += row[k] * B[k][j]; return s; }); });
  };
  KC.had = function (A, B) { return A.map(function (r, i) { return Array.isArray(r) ? r.map(function (x, j) { return x * B[i][j]; }) : r * B[i]; }); };
  KC.addV = function (a, b) { return a.map(function (x, i) { return x + b[i]; }); };
  KC.sum = function (v) { return v.reduce(function (a, b) { return a + b; }, 0); };
  KC.col = function (v) { return v.map(function (x) { return [x]; }); };
  KC.uncol = function (M) { return M.map(function (r) { return r[0]; }); };
  KC.e = function (n, i) { var v = new Array(n).fill(0); if (i >= 0 && i < n) v[i] = 1; return v; };


  KC.identity = function (n) { var I = []; for (var i = 0; i < n; i++) I.push(KC.e(n, i)); return I; };
  KC.matPow = function (A, k) { var R = KC.identity(A.length); for (var i = 0; i < k; i++) R = KC.matMul(R, A); return R; };
  KC.matAdd = function (A, B) { return A.map(function (r, i) { return r.map(function (x, j) { return x + B[i][j]; }); }); };
  KC.inverse = function (M) {
    var n = M.length, A = M.map(function (r, i) { return r.concat(KC.e(n, i)); });
    for (var c = 0; c < n; c++) {
      var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      var t = A[c]; A[c] = A[p]; A[p] = t; var d = A[c][c];
      for (var j = 0; j < 2 * n; j++) A[c][j] /= d;
      for (var r2 = 0; r2 < n; r2++) if (r2 !== c) { var f = A[r2][c]; for (var j2 = 0; j2 < 2 * n; j2++) A[r2][j2] -= f * A[c][j2]; }
    }
    return A.map(function (r) { return r.slice(n); });
  };
  /* U از روی چهار احتمال بقا */
  KC.buildU = function (s) { var U = KC.identity(5).map(function (r) { return r.map(function () { return 0; }); }); for (var i = 0; i < 4; i++) U[i + 1][i] = s[i]; return U; };
  KC.colSums = function (M) { return M[0].map(function (_, j) { var t = 0; for (var i = 0; i < M.length; i++) t += M[i][j]; return t; }); };

  /* جمعیت نمونه‌ی همه‌ی درس‌ها */
  KC.ages = ["۰ تا ۱۴", "۱۵ تا ۲۹", "۳۰ تا ۴۴", "۴۵ تا ۵۹", "۶۰ تا ۷۴"];
  /* برچسب گروه سنی برای سطر و ستون ماتریس‌های جمعیت نمونه */
  KC.ageLabels = function (n) {
    var a = ["0–14", "15–29", "30–44", "45–59", "60–74", "dead"];
    return (n === 5 || n === 6) ? a : null;
  };
  KC.toyA = function () { return [[0, .6, .4, 0, 0], [.97, 0, 0, 0, 0], [0, .96, 0, 0, 0], [0, 0, .93, 0, 0], [0, 0, 0, .85, 0]]; };
  KC.toyU = function () { var A = KC.toyA(); A[0] = [0, 0, 0, 0, 0]; return A; };
  KC.toyF = function () { var A = KC.toyA(); return A.map(function (r, i) { return i === 0 ? r : [0, 0, 0, 0, 0]; }); };

  /* ---------- ساختن عنصر ---------- */
  KC.h = function (tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") el.className = attrs[k];
      else if (k === "html") el.innerHTML = attrs[k];
      else if (k === "text") el.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  };

  /* ---------- فرمول (KaTeX) ----------
     ماکروهای رنگ: \hl{} قرمز، \rw{} آبی (سطر)، \cl{} سبز (ستون/بردار)، \lb{} خاکستری (برچسب) */
  KC.macros = {
    "\\hl": "\\htmlClass{c-red}{#1}",
    "\\rw": "\\htmlClass{c-blue}{#1}",
    "\\cl": "\\htmlClass{c-green}{#1}",
    "\\lb": "\\htmlClass{c-gray}{#1}"
  };
  KC.tex = function (s, display) {
    if (!window.katex) return s;
    try { return katex.renderToString(s, { displayMode: !!display, throwOnError: false, trust: true, strict: false, macros: Object.assign({}, KC.macros) }); }
    catch (e) { return s; }
  };
  KC.renderMath = function (root) {
    if (!window.renderMathInElement) return;
    renderMathInElement(root || document.body, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false, trust: true, strict: false, macros: Object.assign({}, KC.macros),
      ignoredClasses: ["widget", "no-math"]
    });
  };

  /* ---------- نمایش ماتریس ----------
     new KC.Matrix(el, { id, data, name (TeX), labels, editable, digits, cw, onEdit, onCell, link: [viewIds] }) */
  function Matrix(el, o) {
    this.el = el;
    this.o = Object.assign({ labels: false, editable: false, digits: 4, name: null, cw: null }, o);
    this.data = KC.clone(o.data);
    this.cls = {};
    if (o.id) KC.views[o.id] = this;
    this.render();
  }
  Matrix.prototype.rows = function () { return this.data.length; };
  Matrix.prototype.cols = function () { return this.data[0].length; };
  Matrix.prototype.isEditable = function (i, j) {
    var e = this.o.editable; return typeof e === "function" ? e(i, j) : !!e;
  };
  Matrix.prototype.render = function () {
    var self = this, o = this.o, R = this.rows(), C = this.cols();
    this.el.innerHTML = "";
    var wrap = KC.h("div", { class: "mx" + (o.onCell ? " clickable" : "") });
    if (o.cw) wrap.style.setProperty("--cw", o.cw);
    if (o.name) wrap.appendChild(KC.h("span", { class: "mx-name", html: KC.tex(o.name) + " <span class='op'>=</span>" }));
    var frame = KC.h("div", { class: "mx-frame" });
    if (o.labels) {
      var cl = KC.h("div", { class: "mx-cl" });
      var ag = (o.labels === "num") ? null : KC.ageLabels(Math.max(R, C));
      for (var j = 0; j < C; j++) cl.appendChild(KC.h("div", { html: "<b>" + (j + 1) + "</b>" + (ag ? "<small>" + ag[j] + "</small>" : "") }));
      var rl = KC.h("div", { class: "mx-rl" + (ag ? " ages" : "") });
      for (var i = 0; i < R; i++) rl.appendChild(KC.h("div", { html: (ag ? "<small>" + ag[i] + "</small>" : "") + "<b>" + (i + 1) + "</b>" }));
      cl.style.gap = rl.style.gap = "2px";
      frame.appendChild(KC.h("div")); frame.appendChild(cl); frame.appendChild(rl);
    }
    var br = KC.h("div", { class: "mx-br" });
    var grid = KC.h("div", { class: "mx-grid" });
    grid.style.gridTemplateColumns = "repeat(" + C + ", auto)";
    this.cells = [];
    for (var r = 0; r < R; r++) {
      this.cells.push([]);
      for (var c = 0; c < C; c++) (function (r, c) {
        var cell = KC.h("div", { class: "mx-cell" });
        if (self.o.id) cell.setAttribute("data-cell", self.o.id + ":" + (r + 1) + ":" + (c + 1));
        if (self.isEditable(r, c)) {
          var inp = KC.h("input", { type: "text", inputmode: "decimal", "aria-label": "سطر " + (r + 1) + " ستون " + (c + 1) });
          inp.value = KC.fmt(self.data[r][c], self.o.digits);
          inp.addEventListener("input", function () {
            var v = KC.parse(inp.value);
            if (isNaN(v)) { inp.classList.add("bad"); return; }
            inp.classList.remove("bad");
            self.data[r][c] = v;
            cell.classList.toggle("zero", v === 0);
            if (self.o.onEdit) self.o.onEdit(r, c, v, self);
          });
          cell.appendChild(inp);
        } else {
          cell.textContent = KC.fmt(self.data[r][c], self.o.digits);
        }
        cell.classList.toggle("zero", self.data[r][c] === 0);
        cell.addEventListener("mouseenter", function () { self.hover(r, c, true); });
        cell.addEventListener("mouseleave", function () { self.hover(r, c, false); });
        if (self.o.onCell) cell.addEventListener("click", function () { self.o.onCell(r, c, self); });
        self.cells[r].push(cell);
        grid.appendChild(cell);
      })(r, c);
    }
    br.appendChild(grid);
    frame.appendChild(br);
    wrap.appendChild(frame);
    if (o.after) wrap.appendChild(KC.h("span", { class: "mx-name", html: o.after }));
    this.el.appendChild(wrap);
    Object.keys(this.cls).forEach(function (k) { self.mark(k, self.cls[k]); });
  };
  /* مقدارها را عوض کن (بدون ساختن دوباره، مگر اندازه عوض شده باشد) */
  Matrix.prototype.set = function (data) {
    var same = data.length === this.rows() && data[0].length === this.cols();
    this.data = KC.clone(data);
    if (!same) { this.render(); return; }
    for (var r = 0; r < this.rows(); r++) for (var c = 0; c < this.cols(); c++) {
      var cell = this.cells[r][c], v = this.data[r][c], inp = cell.querySelector("input");
      if (inp) { if (document.activeElement !== inp) { inp.value = KC.fmt(v, this.o.digits); inp.classList.remove("bad"); } }
      else cell.textContent = KC.fmt(v, this.o.digits);
      cell.classList.toggle("zero", v === 0);
    }
  };
  /* رنگ کردن: cls یکی از hl-r / hl-b / hl-g / dim ؛ list آرایه‌ای از [i,j] (از صفر) */
  Matrix.prototype.mark = function (cls, list) {
    this.cls[cls] = list || [];
    for (var r = 0; r < this.rows(); r++) for (var c = 0; c < this.cols(); c++) this.cells[r][c].classList.remove(cls);
    var self = this;
    (list || []).forEach(function (p) { var row = self.cells[p[0]]; if (row && row[p[1]]) row[p[1]].classList.add(cls); });
  };
  Matrix.prototype.rowCells = function (i) { var l = []; for (var c = 0; c < this.cols(); c++) l.push([i, c]); return l; };
  Matrix.prototype.colCells = function (j) { var l = []; for (var r = 0; r < this.rows(); r++) l.push([r, j]); return l; };
  Matrix.prototype.allCells = function () { var l = []; for (var r = 0; r < this.rows(); r++) for (var c = 0; c < this.cols(); c++) l.push([r, c]); return l; };
  Matrix.prototype.glow = function (i, j, on) {
    var row = this.cells[i]; if (row && row[j]) row[j].classList.toggle("glow", !!on);
  };
  Matrix.prototype.hover = function (i, j, on) {
    var key = this.o.id + ":" + (i + 1) + ":" + (j + 1);
    if (this.o.id) KC.lightRefs(key, on);
    var self = this;
    (this.o.link || []).forEach(function (id) { var v = KC.views[id]; if (v && v.glow) v.glow(i, j, on); });
    if (this.o.onHover) this.o.onHover(i, j, on, self);
  };
  KC.Matrix = Matrix;

  /* ---------- ارجاع از متن به خانه ----------
     <span class="ref" data-ref="A4:2:1 lc:2:1">…</span>  (سطر و ستون از ۱) */
  KC.lightRefs = function (key, on) {
    document.querySelectorAll('[data-ref~="' + key + '"]').forEach(function (el) { el.classList.toggle("on", !!on); });
  };
  function refTargets(el) {
    return (el.getAttribute("data-ref") || "").split(/\s+/).filter(Boolean).map(function (t) {
      var p = t.split(":"); return { v: KC.views[p[0]], i: +p[1] - 1, j: +p[2] - 1 };
    });
  }
  function refOn(el, on) {
    refTargets(el).forEach(function (t) { if (t.v && t.v.glow) t.v.glow(t.i, t.j, on); });
    el.classList.toggle("on", on);
  }
  document.addEventListener("mouseover", function (e) {
    var el = e.target.closest && e.target.closest("[data-ref]"); if (!el || el._on) return; el._on = true; refOn(el, true);
  });
  document.addEventListener("mouseout", function (e) {
    var el = e.target.closest && e.target.closest("[data-ref]"); if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    el._on = false; refOn(el, false);
  });
  /* لمسی: با زدن روی ارجاع، روشن/خاموش */
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest(".ref[data-ref]"); if (!el) return;
    el._on = !el._on; refOn(el, el._on);
  });

  /* ---------- نمودار میله‌ای ساده ---------- */
  KC.Bars = function (el, labels, opts) {
    this.el = el; this.o = opts || {};
    el.classList.add("bars"); el.innerHTML = "";
    this.fl = []; this.vv = [];
    var self = this;
    labels.forEach(function (lab) {
      var fl = KC.h("div", { class: "fl" }), v = KC.h("span", { class: "v" });
      el.appendChild(KC.h("div", { class: "bar" }, [KC.h("span", { text: lab }), KC.h("div", { class: "tr" }, [fl]), v]));
      self.fl.push(fl); self.vv.push(v);
    });
  };
  KC.Bars.prototype.set = function (vals, max) {
    var m = max || Math.max.apply(null, vals.map(Math.abs).concat([1e-9])), d = this.o.digits === undefined ? 1 : this.o.digits;
    var self = this;
    vals.forEach(function (x, i) { self.fl[i].style.width = Math.max(0, Math.min(100, 100 * x / m)) + "%"; self.vv[i].textContent = self.o.pct ? KC.fmt(100 * x, 1) + "%" : KC.fmt(x, d); });
  };

  /* ---------- نمودار چرخه‌ی زندگی (از روی هر ماتریس) ---------- */
  KC.LifeCycle = function (el, o) {
    this.el = el; this.o = o; this.data = KC.clone(o.data);
    if (o.id) KC.views[o.id] = this;
    this.render();
  };
  KC.LifeCycle.prototype.render = function () {
    var n = this.data.length, W = 600, H = 250, y = 150, R = 24, dx = (W - 80) / (n - 1), self = this;
    var X = function (k) { return 40 + k * dx; };
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "نمودار چرخه‌ی زندگی");
    svg.innerHTML = '<defs><marker id="ah-' + this.o.id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>';
    this.arrows = {};
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var v = this.data[i][j]; if (!v) continue;
      var from = X(j), to = X(i), d, lx, ly;
      if (i === j) { d = "M" + (from - 10) + "," + (y - R + 2) + " C" + (from - 34) + "," + (y - 80) + " " + (from + 34) + "," + (y - 80) + " " + (from + 10) + "," + (y - R + 2); lx = from; ly = y - 70; }
      else if (i === j + 1) { d = "M" + (from + R + 2) + "," + y + " L" + (to - R - 4) + "," + y; lx = (from + to) / 2; ly = y - 8; }
      else {
        var up = i < j, h = Math.min(130, 32 + Math.abs(i - j) * 30), cy = up ? y - h * 1.6 : y + h * 0.9;
        var sy = up ? y - R + 4 : y + R - 4, cx = (from + to) / 2;
        d = "M" + from + "," + sy + " Q" + cx + "," + cy + " " + to + "," + sy;
        lx = cx; ly = 0.25 * sy + 0.5 * cy + 0.25 * sy + (up ? -4 : 14);
      }
      var g = document.createElementNS(ns, "g");
      g.setAttribute("class", "arr" + (i === 0 && j > 0 ? " fert" : ""));
      g.setAttribute("data-ref", this.o.mirror ? this.o.mirror + ":" + (i + 1) + ":" + (j + 1) : "");
      g.innerHTML = '<path d="' + d + '" marker-end="url(#ah-' + this.o.id + ')"/><text x="' + lx + '" y="' + ly + '" text-anchor="middle" direction="ltr">' + KC.fmt(v, 3) + "</text>";
      svg.appendChild(g);
      this.arrows[i + ":" + j] = g;
    }
    for (var k = 0; k < n; k++) {
      var g2 = document.createElementNS(ns, "g");
      g2.setAttribute("class", "node");
      g2.innerHTML = '<circle cx="' + X(k) + '" cy="' + y + '" r="' + R + '"/><text x="' + X(k) + '" y="' + (y + 6) + '" text-anchor="middle" font-size="17" font-weight="700">' + KC.fa(k + 1) + '</text><text x="' + X(k) + '" y="' + (y + R + 22) + '" text-anchor="middle" font-size="12" fill="#5d6b63" direction="rtl">' + (this.o.labels ? this.o.labels[k] : "") + "</text>";
      svg.appendChild(g2);
    }
    this.el.innerHTML = ""; this.el.classList.add("lc"); this.el.appendChild(svg);
  };
  KC.LifeCycle.prototype.set = function (data) { this.data = KC.clone(data); this.render(); };
  KC.LifeCycle.prototype.glow = function (i, j, on) { var g = this.arrows[i + ":" + j]; if (g) g.classList.toggle("glow", !!on); };

  /* ---------- اسلایدر ---------- */
  KC.slider = function (label, min, max, step, val, onInput) {
    var inp = KC.h("input", { type: "range", min: min, max: max, step: step, value: val, "aria-label": label });
    var out = KC.h("output", { text: KC.fmt(val, 3) });
    inp.addEventListener("input", function () { out.textContent = KC.fmt(+inp.value, 3); onInput(+inp.value); });
    var row = KC.h("label", { class: "slider" }, [KC.h("span", { html: label }), inp, out]);
    row.setValue = function (v) { inp.value = v; out.textContent = KC.fmt(v, 3); };
    return row;
  };

  /* ---------- ذخیره‌ی پیشرفت (فقط در مرورگر خود دانشجو) ---------- */
  KC.store = {
    get: function (k, d) { try { var v = localStorage.getItem("kc:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("kc:" + k, JSON.stringify(v)); } catch (e) { } }
  };

  /* ---------- بررسی سریع درون متن ----------
     <div class="qc" data-answer="18.6" data-tol="0.01" data-show="توضیح پاسخ">پرسش…</div> */
  KC.initQuickChecks = function (root) {
    (root || document).querySelectorAll(".qc[data-answer]").forEach(function (box) {
      var ans = +box.getAttribute("data-answer"), tol = +(box.getAttribute("data-tol") || 0.011);
      var q = KC.h("div", { class: "qq", html: box.innerHTML }); box.innerHTML = "";
      var inp = KC.h("input", { type: "text", inputmode: "decimal", "aria-label": "پاسخ" });
      var res = KC.h("span", { class: "res" });
      var chk = KC.h("button", { class: "btn small", text: "بررسی", type: "button" });
      var show = KC.h("button", { class: "btn small ghost", text: "نمایش پاسخ", type: "button" });
      var check = function () {
        var v = KC.parse(inp.value);
        if (isNaN(v)) { res.textContent = "یک عدد بنویس"; res.className = "res no"; return; }
        var ok = Math.abs(v - ans) <= tol;
        res.textContent = ok ? "✓ درست است" : "✗ دوباره امتحان کن";
        res.className = "res " + (ok ? "ok" : "no");
      };
      chk.addEventListener("click", check);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
      show.addEventListener("click", function () { res.innerHTML = "پاسخ: <span class='ltr'>" + KC.fmt(ans) + "</span>" + (box.getAttribute("data-show") ? " — " + box.getAttribute("data-show") : ""); res.className = "res"; });
      [q, inp, chk, show, res].forEach(function (x) { box.appendChild(x); });
    });
  };

  /* ---------- پیشرفت بخش‌ها و فهرست ---------- */
  KC.initLesson = function (lessonId) {
    var key = "progress:" + lessonId, done = KC.store.get(key, {});
    var secs = Array.prototype.slice.call(document.querySelectorAll("section.sec[id]"));
    var toc = document.querySelector(".toc ol"), bar = document.querySelector(".progressbar i");
    var links = {};
    function refresh() {
      var n = secs.filter(function (s) { return done[s.id]; }).length;
      if (bar) bar.style.width = (secs.length ? 100 * n / secs.length : 0) + "%";
      secs.forEach(function (s) { if (links[s.id]) links[s.id].querySelector(".ck").textContent = done[s.id] ? "✓" : ""; });
      KC.store.set("summary:" + lessonId, { done: n, total: secs.length });
    }
    secs.forEach(function (s) {
      var h = s.querySelector("h2");
      if (toc && h) {
        var a = KC.h("a", { href: "#" + s.id }, [KC.h("span", { class: "ck" }), KC.h("span", { text: h.getAttribute("data-short") || h.textContent })]);
        links[s.id] = a; toc.appendChild(KC.h("li", null, [a]));
      }
      if (!s.hasAttribute("data-nodone")) {
        var b = KC.h("button", { class: "done-btn", type: "button" });
        var paint = function () { b.classList.toggle("on", !!done[s.id]); b.textContent = done[s.id] ? "✓ این بخش را فهمیدم" : "این بخش را فهمیدم"; };
        b.addEventListener("click", function () { done[s.id] = !done[s.id]; KC.store.set(key, done); paint(); refresh(); });
        paint(); s.appendChild(b);
      }
    });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && links[e.target.id]) {
            Object.keys(links).forEach(function (k) { links[k].classList.remove("active"); });
            links[e.target.id].classList.add("active");
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      secs.forEach(function (s) { io.observe(s); });
    }
    refresh();
  };

  /* ---------- راه‌اندازی یک درس: ویجت‌ها، بررسی‌های سریع، آزمون، پیشرفت ---------- */
  KC.bootLesson = function (lessonId, W, questions) {
    document.addEventListener("DOMContentLoaded", function () {
      KC.renderMath(document.body);
      document.querySelectorAll(".widget[data-w]").forEach(function (el) {
        var name = el.getAttribute("data-w");
        var hd = KC.h("div", { class: "wh", text: el.getAttribute("data-title") || "آزمایشگاه" }), bd = KC.h("div", { class: "wb" });
        el.appendChild(hd); el.appendChild(bd);
        if (W[name]) { try { W[name](bd); } catch (e) { bd.textContent = "خطا در ساختن این بخش."; console.error(e); } }
      });
      KC.initQuickChecks();
      var qz = document.getElementById("quiz");
      if (qz && questions) new KC.Quiz(qz, lessonId, questions);
      KC.initLesson(lessonId);
    });
  };
})();
