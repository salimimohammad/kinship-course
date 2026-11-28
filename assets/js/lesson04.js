/* ===== درس ۴: خویشاوندان یک جمعیت‌اند — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt, col = KC.col;
  var W = {};
  var P0 = { f2: .6, f3: .4, s1: .97, s2: .96, s3: .93, s4: .85 };
  var MID = [7.5, 22.5, 37.5, 52.5, 67.5];
  var FOC = [0, 15, 30, 45, 60];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function op(t) { return h("span", { class: "op", html: t }); }
  function box() { return h("div"); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function pmTex(v, wrap, d) { return "\\begin{pmatrix}" + v.map(function (x) { var s = fmt(x, d === undefined ? 3 : d); return wrap ? wrap + "{" + s + "}" : s; }).join("\\\\") + "\\end{pmatrix}"; }
  function buildA(p) { return [[0, p.f2, p.f3, 0, 0], [p.s1, 0, 0, 0, 0], [0, p.s2, 0, 0, 0], [0, 0, p.s3, 0, 0], [0, 0, 0, p.s4, 0]]; }
  function splitUF(A) { return { U: A.map(function (r, i) { return i === 0 ? [0, 0, 0, 0, 0] : r.slice(); }), F: A.map(function (r, i) { return i === 0 ? r.slice() : [0, 0, 0, 0, 0]; }) }; }
  function dominant(A) {
    var v = [.2, .2, .2, .2, .2], lam = 1;
    for (var it = 0; it < 3000; it++) { var w = KC.matVec(A, v), s = KC.sum(w); if (!(s > 0)) return { lambda: 0, w: v }; lam = s / KC.sum(v); v = w.map(function (x) { return x / s; }); }
    var w2 = KC.matVec(A, v), s2 = KC.sum(w2);
    return { lambda: Math.sqrt(lam * (s2 / KC.sum(v))), w: v.map(function (x, i) { return (x + w2[i] / s2) / 2; }) };
  }
  function piOf(F, w) { var b = F[0].map(function (f, i) { return f * w[i]; }), t = KC.sum(b); return b.map(function (x) { return t ? x / t : 0; }); }
  function zeros() { return [0, 0, 0, 0, 0]; }
  function mean(v) { var t = KC.sum(v); return t > 1e-9 ? KC.sum(v.map(function (x, i) { return x * MID[i]; })) / t : null; }
  function wsum(pi, list) { var r = zeros(); pi.forEach(function (p, i) { if (p) r = KC.addV(r, list[i].map(function (x) { return p * x; })); }); return r; }

  /* همه‌ی خویشاوندان برای سن‌های ۰، ۱۵، ۳۰، ۴۵، ۶۰ فرد کانونی */
  function kin(p) {
    var A = buildA(p), sp = splitUF(A), U = sp.U, F = sp.F, pi = piOf(F, dominant(A).w);
    var K = { a: [zeros()], b: [zeros()], c: [zeros()], d: [pi], betaA: [], betaB: [], betaC: [] };
    for (var x = 0; x < 4; x++) {
      var bA = KC.matVec(F, KC.e(5, x)), bB = KC.matVec(F, K.a[x]), bC = KC.matVec(F, K.b[x]);
      K.betaA.push(bA); K.betaB.push(bB); K.betaC.push(bC);
      K.a.push(KC.addV(KC.matVec(U, K.a[x]), bA));
      K.b.push(KC.addV(KC.matVec(U, K.b[x]), bB));
      K.c.push(KC.addV(KC.matVec(U, K.c[x]), bC));
      K.d.push(KC.matVec(U, K.d[x]));
    }
    K.g = [wsum(pi, K.d)]; for (x = 0; x < 4; x++) K.g.push(KC.matVec(U, K.g[x]));
    K.h = [wsum(pi, K.g)]; for (x = 0; x < 4; x++) K.h.push(KC.matVec(U, K.h[x]));
    K.U = U; K.F = F; K.pi = pi;
    return K;
  }
  var TYPES = [
    { k: "a", fa: "دختران", one: "دختر" },
    { k: "b", fa: "نوه‌ها", one: "نوه" },
    { k: "d", fa: "مادر", one: "مادر" },
    { k: "g", fa: "مادربزرگ", one: "مادربزرگ" },
    { k: "h", fa: "مادرِ مادربزرگ", one: "مادرِ مادربزرگ" }
  ];

  function ruleSliders(p, keys, onChange) {
    var lab = { f2: ["باروری ۱۵ تا ۲۹ ساله‌ها (دختر)", 0, 1.5], f3: ["باروری ۳۰ تا ۴۴ ساله‌ها (دختر)", 0, 1.5], s1: ["احتمال زنده ماندن ۰ تا ۱۴ ← ۱۵ تا ۲۹", 0, 1], s2: ["احتمال زنده ماندن ۱۵ تا ۲۹ ← ۳۰ تا ۴۴", 0, 1], s3: ["احتمال زنده ماندن ۳۰ تا ۴۴ ← ۴۵ تا ۵۹", 0, 1], s4: ["احتمال زنده ماندن ۴۵ تا ۵۹ ← ۶۰ تا ۷۴", 0, 1] };
    var b = h("div", { class: "sliders" }), sl = {};
    keys.forEach(function (k) { sl[k] = KC.slider(lab[k][0], lab[k][1], lab[k][2], .01, p[k], function (v) { p[k] = v; onChange(); }); b.appendChild(sl[k]); });
    b.reset = function () { keys.forEach(function (k) { p[k] = P0[k]; sl[k].setValue(P0[k]); }); onChange(); };
    return b;
  }
  function resetBtn(sl) { return h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { sl.reset(); } })]); }
  function cards(list) { return h("div", { class: "stats" }, list.map(function (c) { var v = h("div", { class: "sv" }); var e = h("div", { class: "stat" }, [h("div", { class: "sl", html: c }), v]); e.v = v; return e; })); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }

  /* جدول خروجی: سطر = سن خویشاوند، ستون = سن فرد کانونی */
  function outTable(M, sel, digits) {
    var s = '<table class="kin-out"><thead><tr><th class="corner">سن خویشاوند ↓ / سن فرد کانونی ←</th>' +
      FOC.map(function (f, j) { return '<th data-j="' + j + '"' + (j === sel ? ' class="sel"' : "") + ">" + fa(f) + "</th>"; }).join("") + "</tr></thead><tbody>";
    for (var i = 0; i < 5; i++) {
      s += "<tr><th>" + KC.ages[i] + "</th>";
      for (var j = 0; j < 5; j++) { var v = M[j][i]; s += '<td data-j="' + j + '" class="' + (j === sel ? "sel" : "") + (v < 5e-4 ? " z" : "") + '">' + fa(v, digits || 3) + "</td>"; }
      s += "</tr>";
    }
    s += '<tr class="tot"><th>جمع</th>' + FOC.map(function (f, j) { return '<td data-j="' + j + '"' + (j === sel ? ' class="sel"' : "") + ">" + fa(KC.sum(M[j]), 3) + "</td>"; }).join("") + "</tr></tbody></table>";
    return s;
  }

  /* =========================================================
     بخش ۲: دو سن — جدول خروجی
     ========================================================= */
  W.twoages = function (b) {
    var K = kin(P0), t = 0, sel = 3;
    var tr = btnRow(TYPES.map(function (x) { return x.fa; }), function (k) { t = k; draw(); });
    var tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(h("div", { class: "w-cap", text: "نوع خویشاوند را انتخاب کن؛ بعد روی یک ستون (سن فرد کانونی) بزن:" }));
    b.appendChild(tr); b.appendChild(tb); b.appendChild(out);
    tb.addEventListener("click", function (ev) { var c = ev.target.closest("[data-j]"); if (c) { sel = +c.getAttribute("data-j"); draw(); } });
    function draw() {
      tr.pick(t);
      var T = TYPES[t], M = K[T.k], v = M[sel], tot = KC.sum(v), m = mean(v);
      tb.innerHTML = outTable(M, sel);
      out.innerHTML = "ستون قرمز: فرد کانونیِ " + span("c-red", fa(FOC[sel]) + " ساله") + ". این ستون را از بالا به پایین بخوان: در هر سطر، تعداد مورد انتظار " + T.one + " در آن گروه سنی." +
        "<br>جمع ستون: " + span("c-red", fa(tot, 3)) + (m === null ? " — هیچ " + T.one + " زنده‌ای در این سن نیست." : " — میانگین سن " + T.one + ": " + span("c-red", fa(m, 1)) + " سال.") +
        (T.k === "d" || T.k === "g" || T.k === "h" ? '<div class="w-hint">هر کس حداکثر یک ' + T.one + " دارد؛ پس جمع ستون همان احتمال زنده بودن اوست.</div>" : "");
    }
    draw();
  };

  /* =========================================================
     بخش ۴ تا ۶: یک حرکت معادله‌ی کسول
     k(x+1) = U k(x) + β(x)
     ========================================================= */
  function stepWidget(kind) {
    return function (b) {
      var p = Object.assign({}, P0), x = kind === "b" ? 3 : 2;
      var sl = ruleSliders(p, kind === "d" ? ["f2", "f3", "s2", "s3", "s4"] : ["f2", "f3", "s1", "s2"], upd);
      var steps = btnRow(["۰ ← ۱۵", "۱۵ ← ۳۰", "۳۰ ← ۴۵", "۴۵ ← ۶۰"].map(function (t) { return "فرد کانونی " + t; }), function (k) { x = k; upd(); });
      var mr = box(), mu = box(), mk = box(), mb = box(), lab0 = op(""), lab1 = op(""), lab2 = op("");
      var line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" }), bars = box();
      b.appendChild(sl);
      b.appendChild(h("div", { class: "w-cap", style: "margin-top:.6rem", text: "حرکت فرد کانونی به گروه سنی بعدی (۱۵ سال بعد):" }));
      b.appendChild(steps);
      var row = [lab0, mr, op("="), mu, mk];
      if (kind !== "d") row.push(op("+"), lab2, mb);
      b.appendChild(h("div", { class: "eqrow scroll", style: "margin-top:.6rem" }, row));
      b.appendChild(line);
      b.appendChild(h("div", { class: "w-row" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", html: "نتیجه به تفکیک سن خویشاوند" }), bars]), h("div", { class: "w-col grow" }, [out])]));
      b.appendChild(resetBtn(sl));
      var MR = new KC.Matrix(mr, { data: col(zeros()), cw: "3.3rem", digits: 3 });
      var MU = new KC.Matrix(mu, { data: KC.toyU(), labels: true, cw: "2.7rem" });
      var MK = new KC.Matrix(mk, { data: col(zeros()), cw: "3.3rem", digits: 3 });
      var MB = kind !== "d" ? new KC.Matrix(mb, { data: col(zeros()), cw: "3.3rem", digits: 3 }) : null;
      var B = new KC.Bars(bars, KC.ages, { digits: 3 });
      var L = { a: "a", b: "b", d: "d" }[kind];
      function upd() {
        steps.pick(x);
        var K = kin(p), cur = K[kind][x], nxt = K[kind][x + 1], Uk = KC.matVec(K.U, cur);
        var beta = kind === "a" ? K.betaA[x] : kind === "b" ? K.betaB[x] : zeros();
        var f0 = FOC[x], f1 = FOC[x + 1];
        MR.set(col(nxt)); MU.set(K.U); MK.set(col(cur));
        MR.mark("hl-r", MR.allCells()); MU.mark("hl-b", [[1, 0], [2, 1], [3, 2], [4, 3]]);
        lab0.innerHTML = KC.tex("\\hl{" + L + "(" + f1 + ")}");
        if (MB) {
          MB.set(col(beta)); MB.mark("hl-g", MB.allCells());
          lab2.innerHTML = KC.tex(kind === "a" ? "\\cl{F\\,e_{" + (x + 1) + "}}" : "\\cl{F\\,a(" + f0 + ")}");
        }
        line.innerHTML = KC.tex("\\hl{" + L + "(" + f1 + ")} = \\rw{" + pmTex(Uk) + "}" + (kind !== "d" ? " + \\cl{" + pmTex(beta) + "}" : "") + " = \\hl{" + pmTex(nxt) + "}");
        B.set(nxt, kind === "d" ? 1 : Math.max(.7, Math.max.apply(null, nxt)));
        var tot = KC.sum(nxt), m = mean(nxt), txt;
        if (kind === "a") txt = x === 0 ? "فرد کانونی در ۰ تا ۱۴ سالگی نمی‌زاید (خانه‌ی اول سطر اول F صفر است)؛ پس یارانه صفر است و در ۱۵ سالگی دختری ندارد." :
          "آبی: دخترانی که داشت، ۱۵ سال پیرتر شده‌اند (" + KC.tex("\\rw{U\\,a(" + f0 + ")}") + "). سبز: دخترانی که در گروه سنی " + KC.ages[x] + " به دنیا آورده (" + KC.tex("\\cl{F\\,e_{" + (x + 1) + "}}") + ")، همه در گروه ۰ تا ۱۴.";
        else if (kind === "b") txt = KC.sum(beta) < 1e-6 ? "دختران فرد کانونی در " + fa(f0) + " سالگی او هنوز بارور نیستند؛ پس یارانه‌ی نوه‌ها صفر است." :
          "یارانه‌ی نوه‌ها زایمان دختران است: بردار دختران " + KC.tex("a(" + f0 + ")") + " در F ضرب می‌شود. فقط دختران ۱۵ تا ۴۴ ساله در آن سهم دارند.";
        else txt = "مادر یارانه ندارد؛ فقط پیر می‌شود. هر عدد یک خانه پایین می‌رود و در احتمال زنده ماندن ضرب می‌شود. از " + fa(f0) + " تا " + fa(f1) + " سالگی فرد کانونی، احتمال زنده بودن مادر از " + fa(KC.sum(cur), 3) + " به " + fa(tot, 3) + " می‌رسد.";
        out.innerHTML = txt + "<br>جمع: " + span("c-red", fa(tot, 3)) + (m === null ? "" : " — میانگین سن: " + span("c-red", fa(m, 1)) + " سال");
      }
      upd();
    };
  }
  W.daughters = stepWidget("a");
  W.grand = stepWidget("b");
  W.mother4 = stepWidget("d");

  /* =========================================================
     بخش ۷: مادربزرگ با میانگین‌گیری روی π
     ========================================================= */
  W.grandma = function (b) {
    var p = Object.assign({}, P0);
    var sl = ruleSliders(p, ["f2", "f3", "s2", "s3", "s4"], upd);
    var line = h("div", { class: "eqline" }), c = cards(["مادربزرگ زنده هنگام تولد", "میانگین سن مادربزرگ", "مادرِ مادربزرگ زنده هنگام تولد"]), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(line); b.appendChild(c); b.appendChild(out); b.appendChild(resetBtn(sl));
    function upd() {
      var K = kin(p), terms = [];
      K.pi.forEach(function (w, i) { if (w > 1e-6) terms.push("\\cl{" + fmt(w, 3) + "}\\,\\rw{" + pmTex(K.d[i]) + "}"); });
      line.innerHTML = KC.tex("\\hl{g(0)} = " + terms.join(" + ") + " = \\hl{" + pmTex(K.g[0]) + "}");
      c.children[0].v.textContent = fmt(KC.sum(K.g[0]), 3);
      var m = mean(K.g[0]); c.children[1].v.textContent = m === null ? "–" : fmt(m, 1) + " سال";
      c.children[2].v.textContent = fmt(KC.sum(K.h[0]), 3);
      out.innerHTML = "سبز: احتمال اینکه مادر هنگام تولد فرد کانونی در هر گروه سنی باشد (π). آبی: بردار مادرِ «مادر» وقتی مادر همان سن را داشت، یعنی d(15) و d(30)." +
        '<div class="w-hint">باروری ۳۰ تا ۴۴ ساله‌ها را بالا ببر: مادران مسن‌تر می‌شوند، مادربزرگ هم مسن‌تر، و احتمال زنده بودنش کم می‌شود.</div>';
    }
    upd();
  };

  /* =========================================================
     بخش ۸: خلاصه‌ی همه‌ی خویشاوندان
     ========================================================= */
  W.summary = function (b) {
    var p = Object.assign({}, P0), mode = 0;
    var sl = ruleSliders(p, ["f2", "f3", "s1", "s2", "s3", "s4"], upd);
    var mr = btnRow(["تعداد (جمع ستون)", "میانگین سن"], function (k) { mode = k; upd(); });
    var tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(mr); b.appendChild(tb); b.appendChild(out); b.appendChild(resetBtn(sl));
    function upd() {
      mr.pick(mode);
      var K = kin(p);
      tb.innerHTML = "<table><thead><tr><th>سن فرد کانونی</th>" + TYPES.map(function (t) { return "<th>" + t.fa + "</th>"; }).join("") + "</tr></thead><tbody>" +
        FOC.map(function (f, x) {
          return "<tr><td><b>" + fa(f) + "</b></td>" + TYPES.map(function (t) {
            var v = K[t.k][x];
            if (mode === 0) { var s = KC.sum(v); return "<td" + (s < 5e-4 ? ' class="c-gray"' : "") + ">" + fa(s, 3) + "</td>"; }
            var m = mean(v); return "<td" + (m === null ? ' class="c-gray"' : "") + ">" + (m === null ? "–" : fa(m, 1)) + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table>";
      out.innerHTML = "با پیر شدن فرد کانونی، نیاکان یکی‌یکی از شبکه بیرون می‌روند (اول مادرِ مادربزرگ، بعد مادربزرگ، بعد مادر) و نوادگان وارد می‌شوند." +
        "<br>در ۶۰ سالگی: " + span("c-red", fa(KC.sum(K.a[4]), 2)) + " دختر و " + span("c-red", fa(KC.sum(K.b[4]), 2)) + " نوه." +
        '<div class="w-hint">باروری را نصف کن و ببین کدام ستون‌ها بیشتر تغییر می‌کنند. نوه‌ها با مجذور باروری عوض می‌شوند (دو بار F).</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۴
     ========================================================= */
  var K0 = kin(P0);
  var QUESTIONS = [
    {
      id: "q1", level: "آسان", regen: true,
      gen: function (first) { return first ? { f2: .6, f3: .4 } : { f2: rndf(.3, .9, 2), f3: rndf(.2, .7, 2) }; },
      prompt: function (s) { return "باروری (دختر) زنان ۱۵ تا ۲۹ ساله " + fa(s.f2) + " و ۳۰ تا ۴۴ ساله " + fa(s.f3) + " است؛ احتمال زنده ماندن ۰ تا ۱۴ ← ۱۵ تا ۲۹ برابر ۰٫۹۷. فرد کانونی ۳۰ ساله است و " + KC.tex("a(30) = (" + fmt(s.f2) + ",\\ 0,\\ 0,\\ 0,\\ 0)") + ". دو خانه‌ی اول " + KC.tex("a(45)") + " را حساب کن."; },
      fields: function (s) { return [{ label: "دختران ۰ تا ۱۴ ساله =", answer: s.f3, tol: .002 }, { label: "دختران ۱۵ تا ۲۹ ساله =", answer: .97 * s.f2, tol: .002 }]; },
      hint: function () { return "آبی: دختران قبلی یک خانه پایین می‌روند و در ۰٫۹۷ ضرب می‌شوند. سبز: زایمان فرد کانونی در گروه ۳۰ تا ۴۴ به خانه‌ی اول اضافه می‌شود."; },
      solution: function (s) { return KC.tex("a(45) = \\rw{\\begin{pmatrix}0\\\\" + fmt(.97 * s.f2, 3) + "\\\\0\\\\0\\\\0\\end{pmatrix}} + \\cl{\\begin{pmatrix}" + fmt(s.f3) + "\\\\0\\\\0\\\\0\\\\0\\end{pmatrix}} = \\hl{\\begin{pmatrix}" + fmt(s.f3) + "\\\\" + fmt(.97 * s.f2, 3) + "\\\\0\\\\0\\\\0\\end{pmatrix}}", true); }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "یارانه‌ی (β) نوه‌ها در معادله‌ی کسول کدام است؟"; },
      mc: function () { return [{ q: "", correct: 1, options: [KC.tex("F\\,b(x)"), KC.tex("F\\,a(x)"), KC.tex("U\\,a(x)"), "صفر"] }]; },
      hint: function () { return "نوه‌ها را چه کسی به دنیا می‌آورد؟"; },
      solution: function () { return "نوه‌ها را دختران فرد کانونی می‌زایند؛ پس بردار دختران a(x) در F ضرب می‌شود. هر نسل از زایمان نسل قبل ساخته می‌شود."; }
    },
    {
      id: "q3", level: "آسان",
      prompt: function () { return "شرط اولیه و یارانه‌ی مادر کدام است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["شرط اولیه صفر، یارانه F e_x", "شرط اولیه صفر، یارانه π", "شرط اولیه π، یارانه صفر", "شرط اولیه π، یارانه F d(x)"] }]; },
      hint: function () { return "مادر پیش از تولد فرد کانونی وجود دارد و مادر تازه‌ای به دنیا نمی‌آید."; },
      solution: function () { return "d(0) = π و β = 0. مادر از اول هست (با سنی از توزیع π) و فقط با U پیر می‌شود."; }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return { p: first ? .605 : rndf(.3, .9, 2) }; },
      prompt: function (s) { return "اگر " + KC.tex("d(0) = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + " باشد، احتمال زنده بودن مادر وقتی فرد کانونی ۱۵ ساله است چقدر است؟ (احتمال‌های زنده ماندن ۰٫۹۶ و ۰٫۹۳)"; },
      fields: function (s) { return [{ label: "احتمال =", answer: .96 * s.p + .93 * (1 - s.p), tol: .002 }]; },
      hint: function () { return "هر عدد یک خانه پایین می‌رود و در احتمال زنده ماندن همان گروه ضرب می‌شود؛ بعد جمع بزن."; },
      solution: function (s) { return KC.tex("\\mathbf 1^{\\mathsf T} d(15) = \\rw{0.96}\\times " + fmt(s.p) + " + \\rw{0.93}\\times " + fmt(1 - s.p) + " = \\hl{" + fmt(.96 * s.p + .93 * (1 - s.p), 3) + "}", true); }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return { f2: first ? .6 : rndf(.3, .9, 2) }; },
      prompt: function (s) { return "باروری ۱۵ تا ۲۹ ساله‌ها " + fa(s.f2) + " و ۳۰ تا ۴۴ ساله‌ها ۰٫۴ است و احتمال زنده ماندن ۰ تا ۱۴ ← ۱۵ تا ۲۹ برابر ۰٫۹۷. فرد کانونی ۶۰ ساله چند نوه‌ی ۰ تا ۱۴ ساله دارد؟"; },
      fields: function (s) { return [{ label: "نوه‌ها =", answer: s.f2 * .97 * s.f2, tol: .003 }]; },
      hint: function () { return "اول a(45) را بساز (دختران ۱۵ تا ۲۹ ساله = ۰٫۹۷ × باروری ۱۵ تا ۲۹). بعد فقط این دختران بارورند: b(60) = F a(45)."; },
      solution: function (s) { return KC.tex("b(60) = \\cl{F\\,a(45)} = " + fmt(s.f2) + "\\times(0.97\\times " + fmt(s.f2) + ") = \\hl{" + fmt(s.f2 * .97 * s.f2, 3) + "}", true) + "باروری دو بار در حساب آمده است؛ برای همین نوه‌ها با مجذور باروری عوض می‌شوند."; }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "در جدول خروجی دختران، خانه‌ی «سطر ۲، ستون فرد کانونی ۴۵ ساله» برابر ۰٫۵۸۲ است. این عدد چه می‌گوید؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["فرد کانونی ۴۵ ساله به‌طور متوسط ۰٫۵۸۲ دختر ۱۵ تا ۲۹ ساله دارد.", "فرد کانونی ۱۵ تا ۲۹ ساله ۰٫۵۸۲ دختر ۴۵ ساله دارد.", "احتمال اینکه دختر ۴۵ سالگی را ببیند ۰٫۵۸۲ است.", "۵۸٫۲ درصد فرد‌های کانونی ۴۵ ساله دختر دارند."] }]; },
      hint: function () { return "ستون = سن فرد کانونی، سطر = سن خویشاوند. ستون را از بالا به پایین بخوان."; },
      solution: function () { return "ستون سن فرد کانونی است (۴۵) و سطر سن دختر (گروه ۲ = ۱۵ تا ۲۹). عدد، تعداد مورد انتظار است، نه احتمال؛ چون یک زن می‌تواند بیش از یک دختر داشته باشد."; }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) { return { p: first ? .605 : rndf(.3, .9, 2) }; },
      prompt: function (s) { return "توزیع سن مادران " + KC.tex("\\pi = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + " است و احتمال‌های زنده ماندن ۰٫۹۶، ۰٫۹۳ و ۰٫۸۵. احتمال اینکه نوزاد مادربزرگ زنده داشته باشد چقدر است؟"; },
      fields: function (s) { var q = 1 - s.p, d15 = .96 * s.p + .93 * q, d30 = .96 * .93 * s.p + .93 * .85 * q; return [{ label: KC.tex("\\mathbf 1^{\\mathsf T} g(0) ="), answer: s.p * d15 + q * d30, tol: .003 }]; },
      hint: function () { return KC.tex("g(0) = \\pi_2\\,d(15) + \\pi_3\\,d(30)") + "؛ جمع d(15) و d(30) را از همین π با یک و دو حرکت به گروه سنی بعدی حساب کن."; },
      solution: function (s) { var q = 1 - s.p, d15 = .96 * s.p + .93 * q, d30 = .96 * .93 * s.p + .93 * .85 * q; return KC.tex("\\mathbf 1^{\\mathsf T}d(15) = " + fmt(d15, 3) + ",\\qquad \\mathbf 1^{\\mathsf T}d(30) = " + fmt(d30, 3), true) + KC.tex("\\mathbf 1^{\\mathsf T}g(0) = \\cl{" + fmt(s.p) + "}\\times\\rw{" + fmt(d15, 3) + "} + \\cl{" + fmt(q) + "}\\times\\rw{" + fmt(d30, 3) + "} = \\hl{" + fmt(s.p * d15 + q * d30, 3) + "}", true); }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "در جمعیت نمونه، فرد کانونی تا ۴۵ سالگی هیچ نوه‌ای ندارد و یکباره در ۶۰ سالگی ۰٫۳۴۹ نوه پیدا می‌کند. چرا؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["چون یارانه‌ی نوه‌ها F b است.", "چون نوه‌ها شرط اولیه دارند.", "چون در مدل کسول نوه‌ها فقط بعد از ۶۰ سالگی شمرده می‌شوند.", "چون گروه‌های سنی ۱۵ ساله درشت‌اند؛ با سن‌های یک‌ساله نوه‌ها کم‌کم از حدود ۴۰ سالگی ظاهر می‌شوند."] }]; },
      hint: function () { return "دختر فرد کانونی کی به دنیا می‌آید و خودش کی بارور می‌شود؟ در گروه‌های ۱۵ ساله این زمان‌ها چطور گرد می‌شوند؟"; },
      solution: function () { return "در مدل ۱۵ ساله، اولین دختران در ۳۰ سالگی فرد کانونی ثبت می‌شوند و ۱۵ سال بعد به گروه بارور می‌رسند. با سن‌های یک‌ساله همین فرایند پیوسته است و نوه‌ها از حدود ۴۰ سالگی ظاهر می‌شوند."; }
    }
  ];

  KC.bootLesson("l4", W, QUESTIONS);
})();
