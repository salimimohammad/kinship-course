/* ===== درس ۳: ماتریس لزلی و جمعیت پایدار — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt, col = KC.col, uncol = KC.uncol;
  var W = {};
  var P0 = { f2: .6, f3: .4, s1: .97, s2: .96, s3: .93, s4: .85 };
  var MID = [7.5, 22.5, 37.5, 52.5, 67.5];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function op(t) { return h("span", { class: "op", html: t }); }
  function box() { return h("div"); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function ageW(i) { return KC.ages[i] + " ساله"; }
  function pmTex(v, wrap) { return "\\begin{pmatrix}" + v.map(function (x, i) { var s = fmt(x); return wrap ? wrap(s, i) : s; }).join("\\\\") + "\\end{pmatrix}"; }
  function buildA(p) { return [[0, p.f2, p.f3, 0, 0], [p.s1, 0, 0, 0, 0], [0, p.s2, 0, 0, 0], [0, 0, p.s3, 0, 0], [0, 0, 0, p.s4, 0]]; }
  function splitUF(A) { var U = A.map(function (r, i) { return i === 0 ? [0, 0, 0, 0, 0] : r.slice(); }); var F = A.map(function (r, i) { return i === 0 ? r.slice() : [0, 0, 0, 0, 0]; }); return { U: U, F: F }; }
  /* بزرگ‌ترین مقدار ویژه و بردار پایدار با ضرب‌های پشت سر هم */
  function dominant(A) {
    var v = [.2, .2, .2, .2, .2], lam = 1;
    for (var it = 0; it < 3000; it++) {
      var w = KC.matVec(A, v), s = KC.sum(w);
      if (!(s > 0)) return { lambda: 0, w: v };
      lam = s / KC.sum(v); v = w.map(function (x) { return x / s; });
    }
    /* میانگین دو تکرار آخر برای ماتریس‌های نوسانی */
    var w2 = KC.matVec(A, v), s2 = KC.sum(w2);
    return { lambda: Math.sqrt(lam * (s2 / KC.sum(v))), w: v.map(function (x, i) { return (x + w2[i] / s2) / 2; }) };
  }
  function Nof(U) { return KC.inverse(KC.matAdd(KC.identity(5), U.map(function (r) { return r.map(function (x) { return -x; }); }))); }
  function R0of(p) { var l = [1, p.s1, p.s1 * p.s2]; return p.f2 * l[1] + p.f3 * l[2]; }
  function piOf(F, w) { var b = F[0].map(function (f, i) { return f * w[i]; }), t = KC.sum(b); return b.map(function (x) { return t ? x / t : 0; }); }

  /* اسلایدرهای قانون‌ها */
  function ruleSliders(p, keys, onChange) {
    var lab = { f2: ["باروری ۱۵ تا ۲۹ ساله‌ها (دختر)", 0, 1.5], f3: ["باروری ۳۰ تا ۴۴ ساله‌ها (دختر)", 0, 1.5], s1: ["بقا ۰ تا ۱۴ ← ۱۵ تا ۲۹", 0, 1], s2: ["بقا ۱۵ تا ۲۹ ← ۳۰ تا ۴۴", 0, 1], s3: ["بقا ۳۰ تا ۴۴ ← ۴۵ تا ۵۹", 0, 1], s4: ["بقا ۴۵ تا ۵۹ ← ۶۰ تا ۷۴", 0, 1] };
    var b = h("div", { class: "sliders" }), sl = {};
    keys.forEach(function (k) { sl[k] = KC.slider(lab[k][0], lab[k][1], lab[k][2], .01, p[k], function (v) { p[k] = v; onChange(); }); b.appendChild(sl[k]); });
    b.reset = function () { keys.forEach(function (k) { p[k] = P0[k]; sl[k].setValue(P0[k]); }); onChange(); };
    return b;
  }
  function resetBtn(sl) { return h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { sl.reset(); } })]); }
  function cards(list) {
    return h("div", { class: "stats" }, list.map(function (c) { var v = h("div", { class: "sv" }); var e = h("div", { class: "stat" }, [h("div", { class: "sl", html: c }), v]); e.v = v; return e; }));
  }

  /* =========================================================
     بخش ۱: ساختن F از نرخ باروری
     ========================================================= */
  W.fbuild = function (b) {
    var q = { a2: .0836, a3: .0558, g: .488, s0: .98 };
    var sl = h("div", { class: "sliders" });
    var defs = [["a2", "ASFR ۱۵ تا ۲۹ ساله‌ها (در سال)", 0, .2, .001], ["a3", "ASFR ۳۰ تا ۴۴ ساله‌ها (در سال)", 0, .2, .001], ["g", "سهم دختر از نوزادان", .4, .55, .001], ["s0", "بقای نوزاد تا شمارش بعد", .8, 1, .01]];
    defs.forEach(function (d) { sl.appendChild(KC.slider(d[1], d[2], d[3], d[4], q[d[0]], function (v) { q[d[0]] = v; upd(); })); });
    var f1 = h("div", { class: "eqline" }), f2 = h("div", { class: "eqline" }), mx = box(), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(f1); b.appendChild(f2);
    b.appendChild(h("div", { class: "eqrow scroll" }, [mx])); b.appendChild(out);
    var M = new KC.Matrix(mx, { data: buildA(P0), name: "A", labels: true, cw: "3.2rem" });
    function upd() {
      var ff2 = q.a2 * 15 * q.g * q.s0, ff3 = q.a3 * 15 * q.g * q.s0;
      f1.innerHTML = KC.tex("f_2 = " + fmt(q.a2, 4) + "\\times 15 \\times " + fmt(q.g, 3) + " \\times " + fmt(q.s0, 2) + " = \\hl{" + fmt(ff2, 3) + "}");
      f2.innerHTML = KC.tex("f_3 = " + fmt(q.a3, 4) + "\\times 15 \\times " + fmt(q.g, 3) + " \\times " + fmt(q.s0, 2) + " = \\hl{" + fmt(ff3, 3) + "}");
      var A = buildA({ f2: KC.round(ff2, 3), f3: KC.round(ff3, 3), s1: .97, s2: .96, s3: .93, s4: .85 });
      M.set(A); M.mark("hl-r", [[0, 1], [0, 2]]); M.mark("hl-b", [[1, 0], [2, 1], [3, 2], [4, 3]]);
      var tfr = 15 * (q.a2 + q.a3);
      out.innerHTML = "نرخ باروری کل (دختر و پسر): " + KC.tex("\\text{TFR} = 15\\times(" + fmt(q.a2, 4) + "+" + fmt(q.a3, 4) + ") = \\hl{" + fmt(tfr, 2) + "}") +
        "<br>خانه‌های قرمز سطر اول A همین دو عدد بالا هستند. ASFR را تغییر بده و ببین سطر اول F چطور عوض می‌شود.";
    }
    upd();
  };

  /* =========================================================
     بخش ۲: نوسان و آرام شدن
     ========================================================= */
  W.converge = function (b) {
    var A = buildA(P0), st = dominant(A), hist = [], timer = null, MAX = 20;
    var starts = [["۱۰۰ نوزاد", [100, 0, 0, 0, 0]], ["جمعیت درس ۱", [40, 30, 20, 10, 5]], ["همه مسن", [0, 0, 0, 20, 80]], ["همه ۱۵ تا ۲۹", [0, 100, 0, 0, 0]]];
    var sb = h("div", { class: "w-btns" }), cur = 0;
    var sbtn = starts.map(function (s, k) { var bt = h("button", { class: "btn ghost small", type: "button", text: s[0], onclick: function () { cur = k; reset(); } }); sb.appendChild(bt); return bt; });
    var cap = h("div", { class: "w-cap" }), bars = box(), wb = box(), tb = h("div", { class: "tbl" });
    var bStep = h("button", { class: "btn", type: "button", text: "۱۵ سال بعد" });
    var bPlay = h("button", { class: "btn ghost", type: "button", text: "▶ پخش" });
    b.appendChild(h("div", { class: "w-cap", text: "جمعیت شروع را انتخاب کن:" })); b.appendChild(sb);
    b.appendChild(h("div", { class: "w-btns" }, [bStep, bPlay]));
    b.appendChild(cap);
    b.appendChild(h("div", { class: "w-row" }, [
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "سهم هر گروه، الان" }), bars]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "شکل پایدار w (مقصد)" }), wb])
    ]));
    b.appendChild(tb);
    var B = new KC.Bars(bars, KC.ages, { pct: true }), BW = new KC.Bars(wb, KC.ages, { pct: true });
    BW.set(st.w, .5);
    function reset() { stop(); hist = [starts[cur][1].slice()]; draw(); }
    function stop() { if (timer) clearInterval(timer); timer = null; bPlay.textContent = "▶ پخش"; }
    function step() { if (hist.length > MAX) { stop(); return; } hist.push(KC.matVec(A, hist[hist.length - 1])); draw(); }
    function draw() {
      sbtn.forEach(function (bt, k) { bt.className = "btn small" + (k === cur ? "" : " ghost"); });
      var t = hist.length - 1, n = hist[t], tot = KC.sum(n), sh = n.map(function (x) { return x / tot; });
      var dist = KC.sum(sh.map(function (x, i) { return Math.abs(x - st.w[i]); })) / 2;
      B.set(sh, .5);
      cap.innerHTML = (t ? fa(15 * t) + " سال بعد" : "امروز") + " — کل: " + span("c-red", fa(tot, 1)) + (t ? "؛ نسبت به ۱۵ سال قبل: " + span("c-red", fa(tot / KC.sum(hist[t - 1]), 3)) : "") + " — فاصله تا شکل پایدار: " + span("c-red", fa(100 * dist, 1) + " درصد");
      tb.innerHTML = "<table><thead><tr><th>زمان</th>" + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "<th>کل</th><th>نسبت به قبل</th></tr></thead><tbody>" +
        hist.map(function (v, k) { var s = KC.sum(v); return "<tr" + (k === t ? ' style="outline:2px solid var(--coral)"' : "") + "><td>" + (k ? fa(15 * k) + " سال بعد" : "امروز") + "</td>" + v.map(function (x) { return "<td>" + fa(x / s, 3) + "</td>"; }).join("") + "<td>" + fa(s, 1) + "</td><td>" + (k ? fa(s / KC.sum(hist[k - 1]), 3) : "–") + "</td></tr>"; }).join("") +
        '<tr style="background:var(--green-bg)"><td><b>w</b></td>' + st.w.map(function (x) { return "<td><b>" + fa(x, 3) + "</b></td>"; }).join("") + "<td></td><td><b>λ = " + fa(st.lambda, 4) + "</b></td></tr></tbody></table>";
    }
    bStep.addEventListener("click", function () { stop(); step(); });
    bPlay.addEventListener("click", function () { if (timer) { stop(); return; } if (hist.length > MAX) reset(); bPlay.textContent = "❚❚ توقف"; timer = setInterval(step, 700); });
    reset();
  };

  /* =========================================================
     بخش ۳ و ۴: A w = λ w
     ========================================================= */
  W.eigen = function (b) {
    var p = Object.assign({}, P0);
    var sl = ruleSliders(p, ["f2", "f3", "s1", "s2", "s3", "s4"], upd);
    var ma = box(), mw = box(), mr = box(), ml = box(), mw2 = box();
    var c = cards(["λ (ضریب هر ۱۵ سال)", "نرخ رشد سالانه r", "وضعیت"]);
    b.appendChild(sl);
    b.appendChild(h("div", { class: "eqrow scroll", style: "margin-top:.8rem" }, [ma, mw, op("="), mr, op("="), ml, mw2]));
    b.appendChild(c); b.appendChild(resetBtn(sl));
    var MA = new KC.Matrix(ma, { data: buildA(p), name: "A", cw: "2.9rem" });
    var MW = new KC.Matrix(mw, { data: col([0, 0, 0, 0, 0]), cw: "3.6rem", digits: 4 });
    var MR = new KC.Matrix(mr, { data: col([0, 0, 0, 0, 0]), cw: "3.6rem", digits: 4 });
    var MW2 = new KC.Matrix(mw2, { data: col([0, 0, 0, 0, 0]), cw: "3.6rem", digits: 4 });
    function upd() {
      var A = buildA(p), st = dominant(A), Aw = KC.matVec(A, st.w);
      MA.set(A); MW.set(col(st.w)); MR.set(col(Aw)); MW2.set(col(st.w));
      MW.mark("hl-g", MW.allCells()); MR.mark("hl-r", MR.allCells()); MW2.mark("hl-g", MW2.allCells());
      ml.innerHTML = '<span class="mx-name">' + KC.tex("\\hl{" + fmt(st.lambda, 4) + "}\\times") + "</span>";
      var r = Math.log(st.lambda) / 15;
      c.children[0].v.textContent = fmt(st.lambda, 4);
      c.children[1].v.textContent = (r >= 0 ? "+" : "") + fmt(100 * r, 2) + "%";
      c.children[2].v.textContent = st.lambda > 1.0005 ? "رشد" : st.lambda < .9995 ? "کاهش" : "ثابت";
    }
    upd();
  };

  /* =========================================================
     بخش ۵: R0
     ========================================================= */
  W.r0 = function (b) {
    var p = Object.assign({}, P0);
    var sl = ruleSliders(p, ["f2", "f3", "s1", "s2"], upd);
    var line = h("div", { class: "eqline" }), mf = box(), mn = box();
    var c = cards(["R₀ (دختر به ازای هر دختر)", "λ", "TFR تقریبی (دختر و پسر)"]);
    b.appendChild(sl);
    b.appendChild(h("div", { class: "eqrow scroll", style: "margin-top:.8rem" }, [mf, mn]));
    b.appendChild(line); b.appendChild(c); b.appendChild(resetBtn(sl));
    var MF = new KC.Matrix(mf, { data: [[0, .6, .4, 0, 0]], name: "F(1,:)", cw: "2.9rem" });
    var MN = new KC.Matrix(mn, { data: col([1, .97, .9312, .866, .736]), name: "N(:,1)", cw: "3.4rem" });
    function upd() {
      var A = buildA(p), sp = splitUF(A), N = Nof(sp.U), nc = N.map(function (r) { return KC.round(r[0], 4); });
      MF.set([sp.F[0]]); MN.set(col(nc)); MF.mark("hl-b", MF.allCells()); MN.mark("hl-g", MN.allCells());
      var R0 = KC.sum(sp.F[0].map(function (f, i) { return f * nc[i]; }));
      line.innerHTML = KC.tex("R_0 = " + sp.F[0].map(function (f, i) { return "\\rw{" + fmt(f) + "}\\times\\cl{" + fmt(nc[i], 4) + "}"; }).join(" + ") + " = \\hl{" + fmt(R0, 4) + "}");
      c.children[0].v.textContent = fmt(R0, 3);
      c.children[1].v.textContent = fmt(dominant(A).lambda, 4);
      c.children[2].v.textContent = fmt((p.f2 + p.f3) / (.488 * .98), 2);
    }
    upd();
  };

  /* =========================================================
     بخش ۶: توزیع سن مادران π
     ========================================================= */
  W.pi = function (b) {
    var p = Object.assign({}, P0);
    var sl = ruleSliders(p, ["f2", "f3"], upd);
    var mf = box(), mw = box(), mb = box(), mp = box(), out = h("div", { class: "w-out" });
    b.appendChild(sl);
    b.appendChild(h("div", { class: "eqrow scroll", style: "margin-top:.8rem" }, [mf, op("∘"), mw, op("="), mb, op("→"), mp]));
    b.appendChild(out); b.appendChild(resetBtn(sl));
    var MF = new KC.Matrix(mf, { data: col([0, .6, .4, 0, 0]), name: "F(1,:)^{\\mathsf T}", cw: "3rem" });
    var MW = new KC.Matrix(mw, { data: col([0, 0, 0, 0, 0]), name: "w", cw: "3.6rem", digits: 4 });
    var MB = new KC.Matrix(mb, { data: col([0, 0, 0, 0, 0]), cw: "3.6rem", digits: 4 });
    var MP = new KC.Matrix(mp, { data: col([0, 0, 0, 0, 0]), name: "\\pi", cw: "3.4rem", digits: 3 });
    function upd() {
      var A = buildA(p), st = dominant(A), sp = splitUF(A), bth = sp.F[0].map(function (f, i) { return f * st.w[i]; }), pi = piOf(sp.F, st.w);
      MF.set(col(sp.F[0])); MW.set(col(st.w)); MB.set(col(bth)); MP.set(col(pi));
      MF.mark("hl-b", MF.allCells()); MW.mark("hl-g", MW.allCells()); MP.mark("hl-r", MP.allCells());
      var mean = KC.sum(pi.map(function (x, i) { return x * MID[i]; }));
      out.innerHTML = "جمع بردار وسط (زایمان‌ها): " + fa(KC.sum(bth), 4) + "؛ هر خانه بر این جمع تقسیم می‌شود تا π به دست بیاید." +
        "<br>مادران نوزادان: " + span("c-red", fa(100 * pi[1], 1) + " درصد") + " ۱۵ تا ۲۹ ساله و " + span("c-red", fa(100 * pi[2], 1) + " درصد") + " ۳۰ تا ۴۴ ساله. میانگین سن مادران هنگام زایمان: " + span("c-red", fa(mean, 1)) + " سال." +
        '<div class="w-hint">باروری ۳۰ تا ۴۴ ساله‌ها را زیاد کن: π به سمت مادران مسن‌تر می‌رود و میانگین سن مادران بالا می‌رود.</div>';
    }
    upd();
  };

  /* =========================================================
     بخش ۷: مادر فرد کانونی با π پایدار
     ========================================================= */
  W.mother3 = function (b) {
    var p = Object.assign({}, P0);
    var sl = ruleSliders(p, ["f2", "f3", "s2", "s3", "s4"], upd);
    var tb = h("div", { class: "tbl" }), bars = box(), out = h("div", { class: "w-out" });
    b.appendChild(sl);
    b.appendChild(h("div", { class: "w-row", style: "margin-top:.8rem" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "احتمال زنده بودن مادر (π پایدار)" }), bars]), h("div", { class: "w-col grow" }, [tb])]));
    b.appendChild(out); b.appendChild(resetBtn(sl));
    var B = new KC.Bars(bars, ["فرد کانونی ۰", "۱۵ ساله", "۳۰ ساله", "۴۵ ساله", "۶۰ ساله"], { digits: 3 });
    function run(U, pi) { var m = [pi], out = []; for (var k = 0; k < 4; k++) m.push(KC.matVec(U, m[k])); return m.map(KC.sum); }
    function upd() {
      var A = buildA(p), sp = splitUF(A), st = dominant(A), piS = piOf(sp.F, st.w), piN = piOf(sp.F, [40, 30, 20, 10, 5]);
      var a = run(sp.U, piS), c = run(sp.U, piN);
      B.set(a, 1);
      tb.innerHTML = "<table><thead><tr><th>سن فرد کانونی</th><th>π پایدار (کسول)</th><th>π از جمعیت امروز (درس ۲)</th></tr></thead><tbody>" +
        [0, 15, 30, 45, 60].map(function (g, k) { return "<tr><td>" + fa(g) + "</td><td><b>" + fa(a[k], 3) + "</b></td><td>" + fa(c[k], 3) + "</td></tr>"; }).join("") + "</tbody></table>";
      var NS = KC.sum(a), NN = KC.sum(c);
      out.innerHTML = "فرد کانونی به‌طور متوسط حدود " + span("c-red", fa(15 * (NS - .5), 0)) + " سال مادر زنده دارد (با π پایدار)؛ با π درس ۲ حدود " + fa(15 * (NN - .5), 0) + " سال." +
        "<br>سهم مادران ۳۰ تا ۴۴ ساله: π پایدار " + fa(100 * piS[2], 1) + " درصد، π جمعیت امروز " + fa(100 * piN[2], 1) + " درصد. مادر مسن‌تر یعنی احتمال زنده بودن کمتر.";
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۳
     ========================================================= */
  var A0 = buildA(P0), ST0 = dominant(A0), SP0 = splitUF(A0), PI0 = piOf(SP0.F, ST0.w);
  var QUESTIONS = [
    {
      id: "q1", level: "آسان", regen: true,
      gen: function (first) { return { l: first ? .9807 : rndf(.9, 1.12, 4) }; },
      prompt: function (s) { return "مقدار λ برای یک جمعیت (هر دوره ۱۵ سال) " + KC.tex("\\lambda = " + fmt(s.l, 4)) + " است. نرخ رشد سالانه را به درصد بنویس و بگو جمعیت رشد می‌کند یا کوچک می‌شود."; },
      fields: function (s) { return [{ label: "r (درصد در سال) =", answer: 100 * Math.log(s.l) / 15, tol: .02 }]; },
      mc: function (s) { return [{ q: "", correct: s.l > 1 ? 0 : 1, options: ["رشد می‌کند", "کوچک می‌شود"] }]; },
      hint: function () { return KC.tex("r = \\ln\\lambda / 15") + "؛ بعد در ۱۰۰ ضرب کن. λ بزرگ‌تر از ۱ یعنی رشد."; },
      solution: function (s) { return KC.tex("r = \\frac{\\ln " + fmt(s.l, 4) + "}{15} = \\hl{" + fmt(Math.log(s.l) / 15, 5) + "}", true) + "یعنی " + fa(100 * Math.log(s.l) / 15, 2) + " درصد در سال؛ " + (s.l > 1 ? "جمعیت رشد می‌کند." : "جمعیت کوچک می‌شود."); }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "در جمعیت پایدار، چند درصد زنان ۶۰ تا ۷۴ ساله‌اند؟" + KC.tex("w = " + pmTex(ST0.w.map(function (x) { return KC.round(x, 4); })), true); },
      fields: function () { return [{ label: "درصد =", answer: 100 * ST0.w[4], tol: .3 }]; },
      hint: function () { return "خانه‌ی پنجم w سهم گروه ۶۰ تا ۷۴ است؛ در ۱۰۰ ضرب کن."; },
      solution: function () { return "خانه‌ی آخر w: " + fa(ST0.w[4], 4) + "؛ یعنی " + fa(100 * ST0.w[4], 1) + " درصد."; }
    },
    {
      id: "q3", level: "آسان",
      prompt: function () { return "اگر به جای ۱۰۰ نوزاد، از جمعیت درس ۱ (۴۰، ۳۰، ۲۰، ۱۰، ۵) شروع کنیم، بعد از مدتی طولانی سهم گروه‌ها چه می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["همان سهم‌های جمعیت شروع می‌ماند.", "به شکل دیگری می‌رسد که به جمعیت شروع بستگی دارد.", "به همان w می‌رسد؛ شکل بلندمدت فقط از نرخ‌ها می‌آید.", "هیچ‌وقت ثابت نمی‌شود."] }]; },
      hint: function () { return "در آزمایشگاه بخش ۲ جمعیت شروع را عوض کن و ببین به کجا می‌رسد."; },
      solution: function () { return "به همان w می‌رسد (ارگودیک بودن). فقط کل جمعیت به جمعیت شروع بستگی دارد، نه شکل آن."; }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return { f3: first ? .5 : rndf(.2, .8, 2) }; },
      prompt: function (s) { return "اگر باروری زنان ۳۰ تا ۴۴ ساله از ۰٫۴ به " + fa(s.f3) + " برسد (بقیه‌ی عددها همان)، R₀ چقدر می‌شود؟"; },
      fields: function (s) { return [{ label: KC.tex("R_0 ="), answer: .6 * .97 + s.f3 * .9312, tol: .002 }]; },
      mc: function (s) { var r = .6 * .97 + s.f3 * .9312; return [{ q: "جمعیت در بلندمدت:", correct: r > 1 ? 0 : 1, options: ["رشد می‌کند", "کوچک می‌شود"] }]; },
      hint: function () { return KC.tex("R_0 = 0.6\\times 0.97 + f_3 \\times 0.9312") + "؛ احتمال رسیدن به هر سن در باروری همان سن."; },
      solution: function (s) { var r = .6 * .97 + s.f3 * .9312; return KC.tex("R_0 = \\rw{0.6}\\times\\cl{0.97} + \\rw{" + fmt(s.f3) + "}\\times\\cl{0.9312} = \\hl{" + fmt(r, 4) + "}", true) + (r > 1 ? "از ۱ بیشتر است؛ جمعیت رشد می‌کند." : "کمتر از ۱ است؛ جمعیت کوچک می‌شود."); }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return { a: first ? .07 : rndf(.03, .12, 3) }; },
      prompt: function (s) { return "ASFR زنان ۱۵ تا ۲۹ ساله " + fa(s.a) + " در سال است. سهم دختر از نوزادان ۰٫۴۸۸ و بقای نوزاد تا شمارش بعد ۰٫۹۸ است. خانه‌ی مربوط در F چقدر می‌شود؟"; },
      fields: function (s) { return [{ label: KC.tex("f_2 ="), answer: s.a * 15 * .488 * .98, tol: .003 }]; },
      hint: function () { return "نرخ باروری × طول دوره (۱۵ سال) × سهم دختر × بقای نوزاد."; },
      solution: function (s) { return KC.tex("f_2 = " + fmt(s.a) + "\\times 15 \\times 0.488 \\times 0.98 = \\hl{" + fmt(s.a * 15 * .488 * .98, 3) + "}", true); }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "سهم مادران ۱۵ تا ۲۹ ساله در π را حساب کن." + KC.tex("F(1,:) = (0,\\ 0.6,\\ 0.4,\\ 0,\\ 0),\\qquad w_2 = " + fmt(ST0.w[1], 4) + ",\\quad w_3 = " + fmt(ST0.w[2], 4), true); },
      fields: function () { return [{ label: KC.tex("\\pi_2 ="), answer: PI0[1], tol: .002 }]; },
      hint: function () { return "زایمان‌های هر گروه = باروری × سهم آن گروه. بعد سهم گروه ۲ از کل زایمان‌ها."; },
      solution: function () { var b2 = .6 * ST0.w[1], b3 = .4 * ST0.w[2]; return KC.tex("\\pi_2 = \\frac{\\rw{0.6}\\times\\cl{" + fmt(ST0.w[1], 4) + "}}{\\rw{0.6}\\times\\cl{" + fmt(ST0.w[1], 4) + "} + \\rw{0.4}\\times\\cl{" + fmt(ST0.w[2], 4) + "}} = \\frac{" + fmt(b2, 4) + "}{" + fmt(b2 + b3, 4) + "} = \\hl{" + fmt(PI0[1], 3) + "}", true); }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) { return { x: first ? 2 : rnd(1, 3) }; },
      prompt: function (s) { return "با π پایدار " + KC.tex("\\pi = (0,\\ " + fmt(PI0[1], 3) + ",\\ " + fmt(PI0[2], 3) + ",\\ 0,\\ 0)") + "، احتمال زنده بودن مادر وقتی فرد کانونی " + fa(15 * s.x) + " ساله است چقدر است؟"; },
      fields: function (s) { var m = PI0; for (var k = 0; k < s.x; k++) m = KC.matVec(SP0.U, m); return [{ label: "احتمال =", answer: KC.sum(m), tol: .003 }]; },
      hint: function (s) { return "مادر " + fa(s.x) + " بار به گروه سنی بعدی حرکت می‌کند: " + KC.tex("U^{" + s.x + "}\\pi") + "، بعد خانه‌ها را جمع بزن."; },
      solution: function (s) { var m = PI0; for (var k = 0; k < s.x; k++) m = KC.matVec(SP0.U, m); return KC.tex("U^{" + s.x + "}\\pi = " + pmTex(m.map(function (v) { return KC.round(v, 4); })) + ",\\quad \\mathbf 1^{\\mathsf T}U^{" + s.x + "}\\pi = \\hl{" + fmt(KC.sum(m), 3) + "}", true); }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "در این جمعیت TFR حدود ۲٫۰۹ است اما R₀ حدود ۰٫۹۵۴. کدام جمله فاصله را درست توضیح می‌دهد؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["چون R₀ پسرها را هم می‌شمارد.", "چون R₀ فقط دختران را می‌شمارد و مرگ زن پیش از سنین باروری را هم حساب می‌کند.", "چون TFR مرگ‌ومیر را حساب می‌کند و R₀ نه.", "چون R₀ همان λ است."] }]; },
      hint: function () { return "جدول بخش ۵ را ببین: هر کدام چه کسی را می‌شمارد و مرگ را حساب می‌کند یا نه؟"; },
      solution: function () { return "TFR دختر و پسر را می‌شمارد و فرض می‌کند زن تا آخر سنین باروری زنده است. R₀ فقط دختران را می‌شمارد (حدود نیم) و با احتمال رسیدن به هر سن وزن می‌دهد. برای همین TFR ۲٫۱ در جمعیتی با مرگ پیش از سنین باروری کافی نیست."; }
    }
  ];

  KC.bootLesson("l3", W, QUESTIONS);
})();
