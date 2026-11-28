/* ===== درس ۲: زندگی و مرگ با ماتریس — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt, col = KC.col, uncol = KC.uncol;
  var W = {};
  var S0 = [.97, .96, .93, .85];
  var AGES6 = KC.ages.concat(["مرده"]);

  function span(cls, txt, ref) { return '<span class="' + cls + '"' + (ref ? ' data-ref="' + ref + '"' : "") + ">" + txt + "</span>"; }
  function op(t) { return h("span", { class: "op", html: t }); }
  function box() { return h("div"); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pmTex(v, wrap) { return "\\begin{pmatrix}" + v.map(function (x, i) { var s = fmt(x); return wrap ? wrap(s, i) : s; }).join("\\\\") + "\\end{pmatrix}"; }
  function ageW(i) { return KC.ages[i] + " ساله"; }
  function deathVec(U) { return KC.colSums(U).map(function (x) { return KC.round(1 - x, 6); }); }
  function Nof(U) { return KC.inverse(KC.matAdd(KC.identity(5), U.map(function (r) { return r.map(function (x) { return -x; }); }))).map(function (r) { return r.map(function (x) { return KC.round(x, 8); }); }); }

  /* چهار اسلایدر بقا؛ onChange(s) */
  function survSliders(s, onChange) {
    var box = h("div", { class: "sliders" });
    ["بقا از گروه ۱ به ۲ (۰ تا ۱۴ ← ۱۵ تا ۲۹)", "بقا از گروه ۲ به ۳ (۱۵ تا ۲۹ ← ۳۰ تا ۴۴)", "بقا از گروه ۳ به ۴ (۳۰ تا ۴۴ ← ۴۵ تا ۵۹)", "بقا از گروه ۴ به ۵ (۴۵ تا ۵۹ ← ۶۰ تا ۷۴)"].forEach(function (lab, k) {
      var sl = KC.slider(lab, 0, 1, .01, s[k], function (v) { s[k] = v; onChange(s); });
      box.appendChild(sl); box["s" + k] = sl;
    });
    box.reset = function () { for (var k = 0; k < 4; k++) { s[k] = S0[k]; box["s" + k].setValue(S0[k]); } onChange(s); };
    return box;
  }

  /* =========================================================
     بخش ۱: U و احتمال مرگ
     ========================================================= */
  W.udeath = function (b) {
    var s = S0.slice(), sel = 2;
    var mx = box(), bars = box(), out = h("div", { class: "w-out" });
    var sl = survSliders(s, upd);
    b.appendChild(h("div", { class: "w-cap", text: "احتمال‌های بقا را عوض کن، یا روی یک ستون U بزن:" }));
    b.appendChild(sl);
    b.appendChild(h("div", { class: "w-row", style: "margin-top:.8rem" }, [
      h("div", { class: "w-col" }, [mx]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "احتمال مرگ پیش از رسیدن به گروه سنی بعدی (m)" }), bars])
    ]));
    b.appendChild(out);
    var M = new KC.Matrix(mx, { id: "U1", data: KC.buildU(s), name: "U", labels: true, cw: "3.1rem", onCell: function (i, j) { sel = j; upd(); } });
    var B = new KC.Bars(bars, KC.ages, { digits: 2 });
    function upd() {
      var U = KC.buildU(s), m = deathVec(U), cs = KC.colSums(U);
      M.set(U);
      var surv = []; U.forEach(function (r, i) { r.forEach(function (x, j) { if (x && j !== sel) surv.push([i, j]); }); });
      M.mark("hl-b", surv); M.mark("hl-g", M.colCells(sel));
      B.set(m, 1);
      out.innerHTML = '<div class="eqline">' + KC.tex("m_" + (sel + 1) + " = 1 - (\\cl{" + U.map(function (r) { return fmt(r[sel]); }).join(" + ") + "}) = 1 - " + fmt(cs[sel]) + " = \\hl{" + fmt(m[sel]) + "}") + "</div>" +
        "زن " + ageW(sel) + " با احتمال " + span("c-green", fa(cs[sel])) + " تا ۱۵ سال بعد زنده می‌ماند و با احتمال " + span("c-red", fa(m[sel])) + " پیش از رسیدن به گروه سنی بعدی می‌میرد." +
        (sel === 4 ? " ستون آخر همه صفر است؛ این گروه، گروه سنی بعدی ندارد و هر کس در آن است از مدل بیرون می‌رود." : "");
    }
    b.appendChild(h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { sl.reset(); } })]));
    upd();
  };

  /* =========================================================
     بخش ۲: دنبال کردن یک نفر
     ========================================================= */
  W.follow = function (b) {
    var U = KC.buildU(S0), start = 0, hist = [];
    var mu = box(), mz = box(), mr = box(), tb = h("div", { class: "tbl" }), bars = box(), cap = h("div", { class: "w-cap" });
    var starts = h("div", { class: "w-btns" });
    var sb = KC.ages.map(function (a, k) {
      var bt = h("button", { class: "btn ghost small", type: "button", text: "شروع: " + a + " ساله", onclick: function () { start = k; reset(); } });
      starts.appendChild(bt); return bt;
    });
    b.appendChild(h("div", { class: "w-cap", text: "یک نفر را از یک گروه سنی شروع کن:" }));
    b.appendChild(starts);
    b.appendChild(cap);
    b.appendChild(h("div", { class: "eqrow scroll" }, [mu, mz, op("="), mr]));
    var bStep = h("button", { class: "btn", type: "button", text: "۱۵ سال بعد (گروه سنی بعدی)" });
    var bReset = h("button", { class: "btn ghost", type: "button", text: "از نو" });
    b.appendChild(h("div", { class: "w-btns" }, [bStep, bReset]));
    b.appendChild(h("div", { class: "w-row" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "احتمال زنده بودن در هر سن" }), bars]), h("div", { class: "w-col grow" }, [tb])]));
    var Mu = new KC.Matrix(mu, { data: U, name: "U", cw: "3rem" });
    Mu.mark("hl-b", [[1, 0], [2, 1], [3, 2], [4, 3]]);
    var Mz = new KC.Matrix(mz, { data: col(KC.e(5, 0)), cw: "3.3rem" });
    var Mr = new KC.Matrix(mr, { data: col(KC.e(5, 0)), cw: "3.6rem" });
    var Bb = new KC.Bars(bars, ["امروز", "۱۵ سال بعد", "۳۰ سال بعد", "۴۵ سال بعد", "۶۰ سال بعد", "۷۵ سال بعد"], { digits: 3 });
    function reset() { hist = [KC.e(5, start)]; draw(); }
    function draw() {
      sb.forEach(function (bt, k) { bt.className = "btn small" + (k === start ? "" : " ghost"); });
      var t = hist.length - 1, z = hist[t], nz = KC.matVec(U, z);
      Mz.set(col(z)); Mz.mark("hl-g", Mz.allCells());
      Mr.set(col(nz)); Mr.mark("hl-r", Mr.allCells());
      cap.innerHTML = "از " + fa(15 * (start + t)) + " سالگی به " + fa(15 * (start + t + 1)) + " سالگی: " + KC.tex("\\rw{U}\\,\\cl{z(" + t + ")} = \\hl{z(" + (t + 1) + ")}") + "؛ احتمال زنده بودن در " + fa(15 * (start + t + 1)) + " سالگی: " + span("c-red", fa(KC.sum(nz), 4));
      var ell = hist.map(KC.sum); while (ell.length < 6) ell.push(NaN);
      Bb.set(ell.map(function (x) { return isNaN(x) ? 0 : x; }), 1);
      tb.innerHTML = "<table><thead><tr><th>سال بعد</th><th>سن</th><th>احتمال زنده بودن</th></tr></thead><tbody>" +
        hist.map(function (v, k) { return "<tr" + (k === t ? ' style="outline:2px solid var(--coral)"' : "") + "><td>" + fa(15 * k) + "</td><td>" + fa(15 * (start + k)) + "</td><td>" + fa(KC.sum(v), 4) + "</td></tr>"; }).join("") + "</tbody></table>";
      bStep.disabled = KC.sum(z) === 0;
    }
    bStep.addEventListener("click", function () { hist.push(KC.matVec(U, hist[hist.length - 1])); draw(); });
    bReset.addEventListener("click", reset);
    reset();
  };

  /* =========================================================
     بخش ۳: توان‌های U
     ========================================================= */
  W.powers = function (b) {
    var U = KC.buildU(S0), N = Nof(U), x = 4, sel = null;
    var CLS = { 1: "hl-b", 2: "hl-g", 3: "hl-o", 4: "hl-r" };
    var pb = h("div", { class: "w-btns" }), mx = box(), out = h("div", { class: "w-out" });
    var btns = [0, 1, 2, 3, 4, 5].map(function (k) {
      var bt = h("button", { class: "btn ghost small", type: "button", html: k ? KC.tex("U^{" + k + "}") : "تصویر کامل", onclick: function () { x = k; sel = null; upd(); } });
      pb.appendChild(bt); return bt;
    });
    b.appendChild(h("div", { class: "w-cap", text: "این تصویر ثابت است: ستون = سن امروز (شروع)، سطر = سن بعدی (پایان). یک توان را انتخاب کن تا فقط قطر خودش روشن شود:" }));
    b.appendChild(pb); b.appendChild(mx); b.appendChild(out);
    var M = new KC.Matrix(mx, { data: N, labels: true, cw: "3.4rem", onCell: function (i, j) { if (i > j) { x = i - j; sel = [i, j]; upd(); } } });
    function upd() {
      btns.forEach(function (bt, k) { bt.className = "btn small" + (k === x ? "" : " ghost"); });
      var marks = { "hl-b": [], "hl-g": [], "hl-o": [], "hl-r": [], "hl-k": [], "dim": [] };
      for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
        var d = i - j;
        if (d < 0) { marks.dim.push([i, j]); continue; }
        if (d === 0) { (x === 0 ? marks["hl-k"] : marks.dim).push([i, j]); continue; }
        if (x === 0 || x === d) marks[CLS[d]].push([i, j]); else marks.dim.push([i, j]);
      }
      Object.keys(marks).forEach(function (c) { M.mark(c, marks[c]); });
      M.mark("pick", sel ? [sel] : []);
      if (x === 0) {
        out.innerHTML = "هر قطر رنگی یک توان U است: " + span("c-blue", "آبی U") + "، " + span("c-green", "سبز U²") + "، " + span("c-orange", "نارنجی U³") + "، " + span("c-red", "قرمز U⁴") + ". قطر اصلی (خاکستری) یعنی همان جای خودت، بدون حرکت. بالای قطر غیرممکن است؛ کسی جوان‌تر نمی‌شود. روی هر خانه‌ی رنگی بزن.";
        return;
      }
      if (x === 5) {
        out.innerHTML = "U⁵ یعنی ۵ بار حرکت به گروه سنی بعدی (۷۵ سال). در این تصویر هیچ خانه‌ای ۵ گروه با هم فاصله ندارد؛ حتی نوزاد ۷۵ سال بعد از گروه ۵ بیرون رفته است. پس U⁵ همه صفر است.";
        return;
      }
      var cells = []; for (var j2 = 0; j2 + x < 5; j2++) cells.push([j2 + x, j2]);
      if (!sel) sel = cells[0];
      M.mark("pick", [sel]);
      var i0 = sel[0], j0 = sel[1], v = N[i0][j0], path = [];
      for (var k = j0; k < i0; k++) path.push(fmt(U[k + 1][k]));
      var cols = cells.map(function (c) { return fa(c[1] + 1); }).join("، ");
      out.innerHTML = KC.tex("U^{" + x + "}") + " یعنی " + fa(x) + " بار حرکت به گروه سنی بعدی (" + fa(15 * x) + " سال). فقط این قطر عدد دارد و بقیه‌ی خانه‌های " + KC.tex("U^{" + x + "}") + " صفرند. ستون‌هایی که عدد دارند: " + cols + "؛ چون فقط کسی که از این گروه‌ها شروع کند، " + fa(15 * x) + " سال بعد هنوز در مدل است." +
        "<div class=\"eqline\">" + KC.tex("(U^{" + x + "})_{" + (i0 + 1) + (j0 + 1) + "} = " + path.map(function (p) { return "\\rw{" + p + "}"; }).join(" \\times ") + " = \\hl{" + fmt(v) + "}") + "</div>" +
        "زنی که امروز " + ageW(j0) + " است، " + fa(15 * x) + " سال بعد با احتمال " + span("c-red", fa(v)) + " زنده و " + ageW(i0) + " است.";
    }
    upd();
  };

  /* =========================================================
     بخش ۴: زنجیره‌ی مارکوف با حالت مرده
     ========================================================= */
  W.markov = function (b) {
    var s = S0.slice();
    var mx = box(), lc = box(), sums = h("div", { class: "w-out" }), life = h("div", { class: "w-out" });
    var sl = survSliders(s, upd);
    b.appendChild(sl);
    b.appendChild(h("div", { class: "w-row", style: "margin-top:.8rem" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "ماتریس انتقال P (روی هر خانه برو)" }), mx]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "نمودار: حالت ۶ «مرده» است" }), lc])
    ]));
    b.appendChild(sums);
    var bLife = h("button", { class: "btn", type: "button", text: "یک زندگی تصادفی بساز" });
    b.appendChild(h("div", { class: "w-btns" }, [bLife]));
    b.appendChild(life);
    function P6(U) {
      var m = deathVec(U), P = [];
      for (var i = 0; i < 6; i++) { P.push([]); for (var j = 0; j < 6; j++) P[i].push(i < 5 && j < 5 ? U[i][j] : (i === 5 && j < 5 ? m[j] : (i === 5 && j === 5 ? 1 : 0))); }
      return P;
    }
    var M = new KC.Matrix(mx, { id: "P4", data: P6(KC.buildU(s)), name: "P", labels: true, cw: "2.9rem" });
    var G = new KC.LifeCycle(lc, { id: "lcP", data: P6(KC.buildU(s)), mirror: "P4", labels: AGES6 });
    function upd() {
      var P = P6(KC.buildU(s)); M.set(P); G.set(P);
      var ub = [], mr = [];
      P.forEach(function (r, i) { r.forEach(function (v, j) { if (!v) return; if (i < 5 && j < 5) ub.push([i, j]); else if (i === 5 && j < 5) mr.push([i, j]); }); });
      M.mark("hl-b", ub); M.mark("hl-r", mr);
      var cs = KC.colSums(P);
      sums.innerHTML = "جمع هر ستون P: " + '<span class="ltr">' + KC.tex(cs.map(function (x) { return fmt(x); }).join(",\\;")) + "</span>" + " — همه ۱ است؛ هر کس یا زنده می‌ماند (" + span("c-blue", "آبی") + ") یا می‌میرد (" + span("c-red", "قرمز") + ").";
    }
    bLife.addEventListener("click", function () {
      var U = KC.buildU(s), m = deathVec(U), g = 0, path = [KC.ages[0]];
      while (true) {
        if (Math.random() < m[g]) { path.push("مرده"); break; }
        g++; path.push(KC.ages[g]);
      }
      life.innerHTML = "یک نوزاد: " + path.map(function (p, k) { return k === path.length - 1 ? span("c-red", p) : p; }).join(" ← ") +
        "<br>تعداد گروه‌های سنی‌ای که زنده گذراند: " + span("c-red", fa(path.length - 2 >= 0 ? path.length - 1 : 0)) + " گروه سنی (هر کدام ۱۵ سال). دوباره بزن: با همان P، زندگی دیگری می‌سازد. این همان «تصادفی بودن فردی» است.";
    });
    b.appendChild(h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { sl.reset(); } })]));
    upd();
  };

  /* =========================================================
     بخش ۵: ساختن N با جمع توان‌ها
     ========================================================= */
  W.fundamental = function (b) {
    var U = KC.buildU(S0), k = 0;
    var mx = box(), out = h("div", { class: "w-out" }), sym = h("div", { class: "eqline", style: "font-size:1.1rem" });
    var bAdd = h("button", { class: "btn", type: "button", text: "جمله‌ی بعد را اضافه کن" });
    var bReset = h("button", { class: "btn ghost", type: "button", text: "از نو" });
    b.appendChild(sym);
    b.appendChild(h("div", { class: "w-btns" }, [bAdd, bReset]));
    b.appendChild(mx); b.appendChild(out);
    var cls = ["hl-k", "hl-b", "hl-g", "hl-o", "hl-v"];
    var names = ["I", "U", "U^2", "U^3", "U^4"];
    var M = new KC.Matrix(mx, { id: "N5", data: KC.identity(5), labels: true, cw: "3.4rem", onCell: info });
    M.el.querySelector(".mx").insertBefore(h("span", { class: "mx-name" }), M.el.querySelector(".mx-frame"));
    var picked = [4, 0];
    function info(i, j) { picked = [i, j]; upd(); }
    function upd() {
      var S = KC.identity(5).map(function (r) { return r.map(function () { return 0; }); });
      for (var p = 0; p <= k; p++) S = KC.matAdd(S, KC.matPow(U, p));
      S = S.map(function (r) { return r.map(function (v) { return KC.round(v, 6); }); });
      M.set(S);
      M.el.querySelector(".mx-name").innerHTML = KC.tex(k === 4 ? "N" : "\\text{sum}") + " <span class='op'>=</span>";
      var byCls = { "hl-k": [], "hl-b": [], "hl-g": [], "hl-o": [], "hl-v": [] };
      for (var p2 = 0; p2 <= k; p2++) for (var i = p2; i < 5; i++) byCls[cls[p2]].push([i, i - p2]);
      Object.keys(byCls).forEach(function (c) { M.mark(c, byCls[c]); });
      M.mark("pick", [picked]);
      sym.innerHTML = KC.tex(names.slice(0, k + 1).map(function (n, p) { return ["\\htmlClass{c-gray}{", "\\rw{", "\\cl{", "\\htmlClass{c-orange}{", "\\htmlClass{c-violet}{"][p] + n + "}"; }).join(" + ") + (k === 4 ? " = N" : ""));
      var i = picked[0], j = picked[1], v = S[i][j];
      out.innerHTML = (k < 4 ? "هر جمله یک قطر را پر می‌کند. " + fa(4 - k) + " جمله‌ی دیگر مانده است. " : span("c-red", "تمام شد: این ماتریس بنیادی N است. ") + "از U⁵ به بعد همه صفرند، پس چیزی اضافه نمی‌شود. ") +
        "<br>خانه‌ی انتخاب‌شده " + KC.tex("N_{" + (i + 1) + (j + 1) + "}") + ": احتمال اینکه کسی که امروز در گروه " + fa(j + 1) + " است، زنده به گروه " + fa(i + 1) + " برسد: " + span("c-red", fa(v, 4)) + (i < j ? " (صفر: کسی به گروه جوان‌تر برنمی‌گردد)." : ".");
      bAdd.disabled = k >= 4;
    }
    bAdd.addEventListener("click", function () { if (k < 4) { k++; upd(); } });
    bReset.addEventListener("click", function () { k = 0; upd(); });
    upd();
  };

  /* =========================================================
     بخش ۶: امید زندگی
     ========================================================= */
  W.lifeexp = function (b) {
    var s = S0.slice(), sel = 0;
    var mx = box(), bars = box(), out = h("div", { class: "w-out" }), tb = h("div", { class: "tbl" });
    var sl = survSliders(s, upd);
    b.appendChild(sl);
    b.appendChild(h("div", { class: "w-row", style: "margin-top:.8rem" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "روی یک ستون N بزن" }), mx]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "امید زندگی باقی‌مانده (سال، تقریبی)" }), bars])
    ]));
    b.appendChild(out); b.appendChild(tb);
    var M = new KC.Matrix(mx, { data: Nof(KC.buildU(s)), name: "N", labels: true, cw: "3.3rem", onCell: function (i, j) { sel = j; upd(); } });
    var B = new KC.Bars(bars, KC.ages.map(function (a) { return "از " + a.split(" ")[0]; }), { digits: 1 });
    function upd() {
      var N = Nof(KC.buildU(s)), eta = KC.colSums(N), yrs = eta.map(function (e) { return 15 * (e - .5); });
      M.set(N); M.mark("hl-g", M.colCells(sel));
      B.set(yrs, 75);
      out.innerHTML = '<div class="eqline">' + KC.tex("\\eta_" + (sel + 1) + " = \\cl{" + N.map(function (r) { return fmt(r[sel]); }).join(" + ") + "} = \\hl{" + fmt(eta[sel]) + "}\\ \\text{steps}") + "</div>" +
        '<div class="eqline">' + KC.tex("e \\approx 15 \\times (" + fmt(eta[sel]) + " - 0.5) = \\hl{" + fmt(yrs[sel], 1) + "}\\ \\text{years}") + "</div>" +
        "زنی که امروز " + ageW(sel) + " است، به‌طور متوسط حدود " + span("c-red", fa(yrs[sel], 1)) + " سال دیگر زنده است.";
      tb.innerHTML = "<table><thead><tr><th>شروع از</th>" + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "</tr></thead><tbody><tr><td>η (دوره‌ی ۱۵ ساله)</td>" + eta.map(function (e) { return "<td>" + fa(e, 3) + "</td>"; }).join("") + "</tr><tr><td>سال (تقریبی)</td>" + yrs.map(function (e) { return "<td>" + fa(e, 1) + "</td>"; }).join("") + "</tr></tbody></table>";
    }
    b.appendChild(h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { sl.reset(); } })]));
    upd();
  };

  /* =========================================================
     بخش ۷: توزیع سن مرگ
     ========================================================= */
  W.deathdist = function (b) {
    var U = KC.buildU(S0), j = 0;
    var sb = h("div", { class: "w-btns" }), mm = box(), mn = box(), mb = box(), bars = box(), out = h("div", { class: "w-out" });
    var btns = KC.ages.map(function (a, k) { var bt = h("button", { class: "btn ghost small", type: "button", text: "شروع: " + a, onclick: function () { j = k; upd(); } }); sb.appendChild(bt); return bt; });
    b.appendChild(sb);
    b.appendChild(h("div", { class: "eqrow scroll" }, [mm, op("∘"), mn, op("="), mb]));
    b.appendChild(h("div", { class: "w-row" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "احتمال مردن در هر گروه سنی" }), bars])]));
    b.appendChild(out);
    var m = deathVec(U), N = Nof(U);
    var Mm = new KC.Matrix(mm, { id: "m7", data: col(m), name: "m", cw: "3.2rem", link: ["n7", "b7"] });
    var Mn = new KC.Matrix(mn, { id: "n7", data: col(N.map(function (r) { return r[0]; })), cw: "3.4rem", link: ["m7", "b7"] });
    var Mb = new KC.Matrix(mb, { id: "b7", data: col(m), cw: "3.6rem", link: ["m7", "n7"] });
    var Bb = new KC.Bars(bars, KC.ages, { pct: true });
    var mid = [7.5, 22.5, 37.5, 52.5, 67.5];
    function upd() {
      btns.forEach(function (bt, k) { bt.className = "btn small" + (k === j ? "" : " ghost"); });
      var nc = N.map(function (r) { return r[j]; }), bc = nc.map(function (x, i) { return KC.round(x * m[i], 6); });
      Mn.set(col(nc)); Mb.set(col(bc));
      Mm.mark("hl-g", Mm.allCells()); Mn.mark("hl-b", Mn.allCells()); Mb.mark("hl-r", Mb.allCells());
      Bb.set(bc);
      var mean = KC.sum(bc.map(function (x, i) { return x * mid[i]; }));
      var eta = KC.sum(nc);
      out.innerHTML = "جمع بردار قرمز: " + span("c-red", fa(KC.sum(bc), 4)) + " — همه بالاخره می‌میرند." +
        "<br>میانگین سن مرگ (با سن وسط هر گروه): " + span("c-red", fa(mean, 1)) + " سال. از راه امید زندگی: " + fa(15 * j, 0) + " + " + fa(15 * (eta - .5), 1) + " = " + fa(15 * j + 15 * (eta - .5), 1) + " سال. دو راه، یک جواب.";
    }
    upd();
  };

  /* =========================================================
     بخش ۸: شبیه‌سازی زندگی‌ها و پراکندگی
     ========================================================= */
  W.variance = function (b) {
    var U = KC.buildU(S0), m = deathVec(U), counts = [0, 0, 0, 0, 0], n = 0, sum = 0, sum2 = 0;
    var bars = box(), out = h("div", { class: "w-out" });
    var b1 = h("button", { class: "btn", type: "button", text: "۱ زندگی" });
    var b100 = h("button", { class: "btn", type: "button", text: "۱۰۰ زندگی" });
    var b1000 = h("button", { class: "btn", type: "button", text: "۱۰٬۰۰۰ زندگی" });
    var b0 = h("button", { class: "btn ghost", type: "button", text: "پاک کن" });
    b.appendChild(h("div", { class: "w-cap", text: "نوزادهایی با همان U به دنیا بیاور و ببین کجا می‌میرند:" }));
    b.appendChild(h("div", { class: "w-btns" }, [b1, b100, b1000, b0]));
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.6rem", text: "سهم مرگ در هر گروه سنی (شبیه‌سازی)" }));
    b.appendChild(bars); b.appendChild(out);
    var B = new KC.Bars(bars, KC.ages, { pct: true });
    var N = Nof(U), eta1 = KC.colSums(N), eta2;
    /* η2ᵀ = η1ᵀ (2N − I) */
    var T = KC.matAdd(N.map(function (r) { return r.map(function (x) { return 2 * x; }); }), KC.identity(5).map(function (r) { return r.map(function (x) { return -x; }); }));
    eta2 = T[0].map(function (_, j) { var t = 0; for (var i = 0; i < 5; i++) t += eta1[i] * T[i][j]; return t; });
    var V = eta2[0] - eta1[0] * eta1[0], SD = Math.sqrt(V);
    function sim(k) {
      for (var r = 0; r < k; r++) {
        var g = 0; while (Math.random() >= m[g]) g++;
        counts[g]++; n++; var L = g + 1; sum += L; sum2 += L * L;
      }
      draw();
    }
    function draw() {
      B.set(counts.map(function (c) { return n ? c / n : 0; }), 1);
      if (!n) { out.innerHTML = "هنوز زندگی‌ای ساخته نشده."; return; }
      var mean = sum / n, sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
      out.innerHTML = "تعداد زندگی‌ها: " + fa(n) + "<br>میانگین طول عمر: " + span("c-red", fa(mean, 3)) + " دوره‌ی ۱۵ ساله (فرمول: " + fa(eta1[0], 3) + ")" +
        "<br>انحراف معیار: " + span("c-red", fa(sd, 3)) + " دوره (فرمول: " + fa(SD, 3) + "، یعنی حدود " + fa(15 * SD, 1) + " سال)" +
        '<div class="w-hint">هر چه زندگی بیشتری بسازی، عددهای شبیه‌سازی به عددهای فرمول نزدیک‌تر می‌شوند. فرمول همان چیزی را حساب می‌کند که میلیون‌ها زندگی تصادفی نشان می‌دهند.</div>';
    }
    b1.addEventListener("click", function () { sim(1); });
    b100.addEventListener("click", function () { sim(100); });
    b1000.addEventListener("click", function () { sim(10000); });
    b0.addEventListener("click", function () { counts = [0, 0, 0, 0, 0]; n = sum = sum2 = 0; draw(); });
    draw();
  };

  /* =========================================================
     بخش ۹: مادر فرد کانونی
     ========================================================= */
  W.mother = function (b) {
    var f2 = .6, f3 = .4, x = 2, s = S0.slice();
    var ages = h("div", { class: "w-btns" });
    var abtn = [0, 15, 30, 45, 60].map(function (a, k) {
      var bt = h("button", { class: "btn ghost small", type: "button", text: "فرد کانونی " + fa(a) + " ساله", onclick: function () { x = k; upd(); } });
      ages.appendChild(bt); return bt;
    });
    var sym = h("div", { class: "eqline" }), num = h("div", { class: "eqrow scroll" }), out = h("div", { class: "w-out" }), tb = h("div", { class: "tbl" });
    var sl = h("div", { class: "sliders" }, [
      KC.slider("باروری ۱۵ تا ۲۹ ساله‌ها", 0, 1.5, .01, f2, function (v) { f2 = v; upd(); }),
      KC.slider("باروری ۳۰ تا ۴۴ ساله‌ها", 0, 1.5, .01, f3, function (v) { f3 = v; upd(); })
    ]);
    var ss = survSliders(s, upd);
    b.appendChild(h("div", { class: "w-cap", text: "سن فرد کانونی را انتخاب کن:" }));
    b.appendChild(ages); b.appendChild(sym); b.appendChild(num); b.appendChild(out);
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.8rem", text: "باروری (سن مادران) و بقا را عوض کن:" }));
    b.appendChild(sl); b.appendChild(ss); b.appendChild(tb);
    var vec = function (v, cls) { var e = box(); var m = new KC.Matrix(e, { data: col(v), cw: "3.4rem" }); m.mark(cls, m.allCells()); return e; };
    var mat = function (M) { var e = box(); var mm = new KC.Matrix(e, { data: M, cw: "2.8rem" }); var nz = []; M.forEach(function (r, i) { r.forEach(function (v, j) { if (v) nz.push([i, j]); }); }); mm.mark("hl-b", nz); return e; };
    function upd() {
      var U = KC.buildU(s), births = [0, f2 * 30, f3 * 20, 0, 0], tot = KC.sum(births);
      var pi = births.map(function (v) { return tot ? v / tot : 0; });
      var mv = [pi]; for (var k = 0; k < 4; k++) mv.push(KC.matVec(U, mv[k]));
      abtn.forEach(function (bt, k) { bt.className = "btn small" + (k === x ? "" : " ghost"); });
      num.innerHTML = "";
      if (x === 0) {
        sym.innerHTML = KC.tex("m(0) = \\cl{\\pi}");
        [vec(pi, "hl-g")].forEach(function (e) { num.appendChild(e); });
        out.innerHTML = "هنگام تولد فرد کانونی مادرش حتماً زنده است. بردار سبز π سن او را نشان می‌دهد: " + fa(100 * pi[1], 0) + " درصد ۱۵ تا ۲۹ ساله، " + fa(100 * pi[2], 0) + " درصد ۳۰ تا ۴۴ ساله (از نسبت زایمان‌ها: " + KC.tex("F(1,:)^{\\mathsf T}\\circ n") + " در درس ۱).";
      } else {
        sym.innerHTML = KC.tex("\\hl{m(" + 15 * x + ")} = \\rw{U}\\,\\cl{m(" + 15 * (x - 1) + ")}");
        [vec(mv[x], "hl-r"), op("="), mat(U), vec(mv[x - 1], "hl-g")].forEach(function (e) { num.appendChild(e); });
        var p = KC.sum(mv[x]);
        out.innerHTML = "احتمال اینکه مادر فرد کانونی " + fa(15 * x) + " ساله زنده باشد: " + KC.tex("\\mathbf 1^{\\mathsf T} m(" + 15 * x + ") = \\hl{" + fmt(p, 4) + "}") +
          (p > 0 ? "<br>اگر زنده باشد، سنش: " + mv[x].map(function (v, i) { return v ? fa(100 * v / p, 0) + " درصد " + KC.ages[i] : null; }).filter(Boolean).join("، ") + " ساله." : "<br>در این مدل کسی بیش از ۷۵ سال زنده نیست؛ پس مادر دیگر زنده نیست.");
      }
      var N = Nof(U), Npi = KC.sum(KC.matVec(N, pi));
      tb.innerHTML = "<table><thead><tr><th>سن فرد کانونی</th>" + [0, 15, 30, 45, 60].map(function (g, k) { return "<th" + (k === x ? ' style="background:var(--peach)"' : "") + ">" + fa(g) + "</th>"; }).join("") + "</tr></thead><tbody><tr><td>مادر زنده است</td>" + mv.map(function (v) { return "<td>" + fa(KC.sum(v), 3) + "</td>"; }).join("") + "</tr></tbody></table>" +
        '<div class="w-out">' + "فرد کانونی به‌طور متوسط " + KC.tex("\\mathbf 1^{\\mathsf T}N\\pi = " + fmt(Npi, 3)) + " دوره‌ی ۱۵ ساله مادر زنده دارد؛ یعنی حدود " + span("c-red", fa(15 * (Npi - .5), 0)) + " سال.</div>";
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۲
     ========================================================= */
  var U0 = KC.buildU(S0), N0 = Nof(U0), m0 = deathVec(U0);
  var QUESTIONS = [
    {
      id: "q1", level: "آسان", regen: true,
      gen: function (first) { return { j: first ? 1 : rnd(0, 3) }; },
      prompt: function (s) { return "احتمال مرگ زنان " + ageW(s.j) + " (گروه " + fa(s.j + 1) + ") پیش از رسیدن به گروه سنی بعدی چقدر است؟" + KC.tex("U = \\begin{pmatrix}0&0&0&0&0\\\\0.97&0&0&0&0\\\\0&0.96&0&0&0\\\\0&0&0.93&0&0\\\\0&0&0&0.85&0\\end{pmatrix}", true); },
      fields: function (s) { return [{ label: KC.tex("m_" + (s.j + 1) + " ="), answer: m0[s.j] }]; },
      hint: function (s) { return "ستون " + fa(s.j + 1) + " را جمع بزن و از ۱ کم کن. ستون = «از کجا»."; },
      solution: function (s) { return KC.tex("m_" + (s.j + 1) + " = 1 - \\cl{" + fmt(S0[s.j]) + "} = \\hl{" + fmt(m0[s.j]) + "}", true) + "ستون " + fa(s.j + 1) + " فقط یک عدد غیرصفر دارد: احتمال زنده ماندن و رفتن به گروه بعد. بقیه می‌میرند."; }
    },
    {
      id: "q2", level: "آسان", regen: true,
      gen: function (first) { return { j: first ? 1 : rnd(0, 4) }; },
      prompt: function (s) { return "حاصل " + KC.tex("U\\,e_" + (s.j + 1)) + " را بنویس (پنج خانه)."; },
      fields: function (s) { var r = KC.matVec(U0, KC.e(5, s.j)); return r.map(function (x, k) { return { label: "خانه‌ی " + fa(k + 1), answer: x }; }); },
      hint: function (s) { return "ضرب در " + KC.tex("e_" + (s.j + 1)) + " یعنی ستون " + fa(s.j + 1) + " ماتریس را بردار."; },
      solution: function (s) { var r = KC.matVec(U0, KC.e(5, s.j)); return KC.tex("U\\,e_" + (s.j + 1) + " = " + pmTex(r, function (x) { return x === "0" ? x : "\\hl{" + x + "}"; }), true) + (s.j < 4 ? "زن " + ageW(s.j) + "، ۱۵ سال بعد با احتمال " + fa(S0[s.j]) + " زنده و " + ageW(s.j + 1) + " است." : "ستون آخر همه صفر است: گروه ۶۰ تا ۷۴ گروه سنی بعدی ندارد."); }
    },
    {
      id: "q3", level: "آسان", regen: true,
      gen: function (first) { return { i: first ? 4 : rnd(2, 4) }; },
      prompt: function (s) { return "احتمال اینکه یک نوزاد به گروه " + ageW(s.i) + " برسد (زنده بماند تا سن " + fa(15 * s.i) + ") چقدر است؟"; },
      fields: function (s) { return [{ label: KC.tex("\\ell(" + 15 * s.i + ") ="), answer: N0[s.i][0], tol: 0.0006 }]; },
      hint: function () { return "باید با هر حرکت به گروه سنی بعدی زنده بماند: احتمال‌های بقای این حرکت‌ها را در هم ضرب کن."; },
      solution: function (s) { return KC.tex(S0.slice(0, s.i).map(fmt).map(function (x) { return "\\rw{" + x + "}"; }).join("\\times") + " = \\hl{" + fmt(N0[s.i][0]) + "} = (U^{" + s.i + "})_{" + (s.i + 1) + "1} = N_{" + (s.i + 1) + "1}", true); }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { var j = first ? 1 : rnd(0, 2); return { j: j, i: j + 2 }; },
      prompt: function (s) { return "خانه‌ی " + KC.tex("(U^2)_{" + (s.i + 1) + (s.j + 1) + "}") + " را حساب کن (سطر " + fa(s.i + 1) + "، ستون " + fa(s.j + 1) + ")."; },
      fields: function (s) { return [{ label: KC.tex("(U^2)_{" + (s.i + 1) + (s.j + 1) + "} ="), answer: S0[s.j] * S0[s.j + 1], tol: 0.0006 }]; },
      mc: function (s) { return [{ q: "معنی این عدد:", correct: 0, options: ["زن " + ageW(s.j) + "، ۳۰ سال بعد زنده و " + ageW(s.i) + " است.", "زن " + ageW(s.i) + "، ۳۰ سال بعد زنده و " + ageW(s.j) + " است.", "احتمال مرگ در ۳۰ سال.", "سهم گروه " + fa(s.i + 1) + " از جمعیت."] }]; },
      hint: function (s) { return span("c-blue", "سطر " + fa(s.i + 1)) + " از U را در " + span("c-green", "ستون " + fa(s.j + 1)) + " از U ضرب کن. فقط یک جفت غیرصفر است."; },
      solution: function (s) { return KC.tex("(U^2)_{" + (s.i + 1) + (s.j + 1) + "} = \\rw{" + fmt(S0[s.j + 1]) + "}\\times\\cl{" + fmt(S0[s.j]) + "} = \\hl{" + fmt(S0[s.j] * S0[s.j + 1]) + "}", true) + "دو بار پشت سر هم زنده ماندن و حرکت به گروه سنی بعدی."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return { j: first ? 2 : rnd(0, 3) }; },
      prompt: function (s) { return "ستون " + fa(s.j + 1) + " ماتریس N را بنویس. بعد امید زندگی زنی که امروز " + ageW(s.j) + " است را به تعداد دوره‌ی ۱۵ ساله و به سال (تقریبی) بنویس."; },
      fields: function (s) { var c = N0.map(function (r) { return r[s.j]; }), e = KC.sum(c); return c.map(function (x, k) { return { label: KC.tex("N_{" + (k + 1) + (s.j + 1) + "}"), answer: x, tol: 0.0006 }; }).concat([{ label: KC.tex("\\eta ="), answer: e, tol: 0.002 }, { label: "سال ≈", answer: 15 * (e - .5), tol: 0.2 }]); },
      hint: function (s) { return "خانه‌های بالای قطر صفرند، قطر ۱ است، زیر قطر حاصل‌ضرب بقاهاست. امید زندگی جمع ستون است؛ برای سال: " + KC.tex("15\\times(\\eta-0.5)") + "."; },
      solution: function (s) { var c = N0.map(function (r) { return r[s.j]; }), e = KC.sum(c); return KC.tex("N_{\\cdot " + (s.j + 1) + "} = " + pmTex(c, function (x) { return "\\cl{" + x + "}"; }) + ",\\quad \\eta_" + (s.j + 1) + " = \\hl{" + fmt(e) + "},\\quad 15\\times(" + fmt(e) + "-0.5) \\approx \\hl{" + fmt(15 * (e - .5), 1) + "}", true); }
    },
    {
      id: "q6", level: "متوسط", regen: true,
      gen: function (first) { return { j: first ? 3 : rnd(0, 4) }; },
      prompt: function (s) { return "ستون " + fa(s.j + 1) + " ماتریس انتقال P (با حالت ششم «مرده») را بنویس."; },
      fields: function (s) { var c = U0.map(function (r) { return r[s.j]; }).concat([m0[s.j]]); return c.map(function (x, k) { return { label: k < 5 ? "خانه‌ی " + fa(k + 1) : "مرده", answer: x }; }); },
      hint: function () { return "پنج خانه‌ی اول همان ستون U است (آبی). خانه‌ی ششم احتمال مرگ است؛ آن‌قدر که جمع ستون ۱ شود."; },
      solution: function (s) { var c = U0.map(function (r) { return r[s.j]; }); return KC.tex("P_{\\cdot " + (s.j + 1) + "} = (\\rw{" + c.map(fmt).join(",\\,") + "},\\, \\hl{" + fmt(m0[s.j]) + "})^{\\mathsf T}", true) + "جمع: " + fa(KC.sum(c)) + " + " + fa(m0[s.j]) + " = ۱."; }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) { return { j: first ? 1 : rnd(0, 3) }; },
      prompt: function (s) { return "توزیع سن مرگ را برای زنی که امروز " + ageW(s.j) + " است حساب کن (ستون " + fa(s.j + 1) + " از " + KC.tex("B = \\mathrm D(m)\\,N") + ")."; },
      fields: function (s) { return N0.map(function (r, k) { return { label: "مرگ در گروه " + fa(k + 1), answer: m0[k] * r[s.j], tol: 0.0006 }; }); },
      hint: function () { return "احتمال مرگ هر گروه (m) را در احتمال رسیدن به آن گروه (ستون N) ضرب کن؛ خانه به خانه."; },
      solution: function (s) { var c = N0.map(function (r) { return r[s.j]; }), bc = c.map(function (x, k) { return x * m0[k]; }); return KC.tex(pmTex(m0, function (x) { return "\\cl{" + x + "}"; }) + "\\circ" + pmTex(c, function (x) { return "\\rw{" + x + "}"; }) + " = " + pmTex(bc, function (x) { return "\\hl{" + x + "}"; }), true) + "جمع: " + fa(KC.sum(bc), 4) + "؛ همه بالاخره می‌میرند."; }
    },
    {
      id: "q8", level: "سخت", regen: true,
      gen: function (first) { return { j: first ? 1 : rnd(1, 2) }; },
      prompt: function (s) { return "فرض کن همه‌ی مادران هنگام تولد فرد کانونی " + ageW(s.j) + " باشند " + KC.tex("(\\pi = e_" + (s.j + 1) + ")") + ". احتمال زنده بودن مادر وقتی فرد کانونی ۳۰ ساله و ۴۵ ساله است چقدر است؟"; },
      fields: function (s) { var a = KC.sum(KC.matVec(KC.matPow(U0, 2), KC.e(5, s.j))), c = KC.sum(KC.matVec(KC.matPow(U0, 3), KC.e(5, s.j))); return [{ label: "در ۳۰ سالگی", answer: a, tol: 0.0006 }, { label: "در ۴۵ سالگی", answer: c, tol: 0.0006 }]; },
      hint: function () { return "مادر از " + KC.tex("e_j") + " شروع می‌کند و هر ۱۵ سال در U ضرب می‌شود. ۳۰ سالگی یعنی دو بار حرکت به گروه سنی بعدی: " + KC.tex("U^2 e_j") + "؛ جمع بردار را بگیر."; },
      solution: function (s) {
        var a = KC.matVec(KC.matPow(U0, 2), KC.e(5, s.j)), c = KC.matVec(KC.matPow(U0, 3), KC.e(5, s.j));
        return KC.tex("m(30) = U^2 e_" + (s.j + 1) + " = " + pmTex(a, function (x) { return x === "0" ? x : "\\hl{" + x + "}"; }) + ",\\quad m(45) = U^3 e_" + (s.j + 1) + " = " + pmTex(c, function (x) { return x === "0" ? x : "\\hl{" + x + "}"; }), true) +
          "مادران مسن‌تر زودتر می‌میرند؛ پس هر چه سن فرزندآوری بالاتر برود، فرد کانونی زودتر مادرش را از دست می‌دهد.";
      }
    },
    {
      id: "q9", level: "مفهومی",
      prompt: function () { return "خانه‌ی " + KC.tex("u_{21} = 0.97") + " است. کسی می‌گوید " + KC.tex("N_{21} = 1/(1-0.97) = 33.3") + ". چرا این غلط است؟"; },
      mc: function () {
        return [{ q: "", correct: 1, options: [
          "درست است؛ N همیشه از فرمول ۱ تقسیم بر (۱ − u) خانه‌به‌خانه درمی‌آید.",
          "وارون ماتریس خانه‌به‌خانه نیست. اینجا کسی در گروه ۲ «نمی‌ماند»؛ فقط یک بار و با احتمال ۰٫۹۷ به آن می‌رسد. پس N₂₁ = ۰٫۹۷.",
          "چون باید ۰٫۹۷ را به توان دو رساند.",
          "چون N فقط قطر اصلی دارد."] }];
      },
      hint: function () { return "یاد A² در درس ۱ بیفت: عمل ماتریسی را نمی‌شود روی تک‌تک خانه‌ها انجام داد."; },
      solution: function () { return "فرمول ۱/(۱ − u) برای کسی است که در هر دوره با احتمال u «همان‌جا بماند». در U سنی، هر ۱۵ سال به گروه سنی بعدی حرکت می‌کنیم؛ برای همین " + KC.tex("N_{21} = 0.97") + ". اشتباه همان " + KC.tex("A\\circ A") + " به جای " + KC.tex("A^2") + " است."; }
    }
  ];

  KC.bootLesson("l2", W, QUESTIONS);
})();
