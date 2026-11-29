/* ===== درس ۱۱: شانس و واریانس — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var WA = 5, N = WA + WA * WA, FOC = [0, 15, 30, 45, 60];
  var S = [.97, .96, .93, .85], FR = [0, .6, .4, 0, 0];
  /* [نام، کد، ضریب GKP، دوجمله‌ای؟] */
  var KINS = [["دختران → فرزندان", "a", 2, 0], ["مادر → والدین", "d", 2, 1], ["مادربزرگ → پدربزرگ و مادربزرگ", "g", 4, 1], ["خواهران بزرگ‌تر", "m", 2, 0], ["خواهران کوچک‌تر", "n", 2, 0], ["نوه‌ها", "b", 4, 0], ["خاله‌های بزرگ‌تر از مادر", "r", 4, 0], ["خاله‌های کوچک‌تر از مادر", "s", 4, 0]];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function Z(n) { return new Array(n).fill(0); }
  function sum(v) { return KC.sum(v); }
  function sq(n) { var M = []; for (var i = 0; i < n; i++) M.push(Z(n)); return M; }
  function kron(A, B) {
    var n = A.length, m = B.length, R = sq(n * m);
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (A[i][j]) for (var k = 0; k < m; k++) for (var l = 0; l < m; l++) R[i * m + k][j * m + l] = A[i][j] * B[k][l];
    return R;
  }
  /* بردار k̃ = (میانگین، vec کوواریانس)؛ vec ستونی: خانه‌ی (a, b) در جای a + b·ω */
  function mean(v) { return v.slice(0, WA); }
  function cov(v) { var C = []; for (var a = 0; a < WA; a++) { C.push([]); for (var b = 0; b < WA; b++) C[a].push(v[WA + a + b * WA]); } return C; }
  function pack(m, C) { var v = m.slice(); for (var b = 0; b < WA; b++) for (var a = 0; a < WA; a++) v.push(C[a][b]); return v; }
  function build() {
    var U = sq(WA), F = sq(WA), i, j, a, b;
    for (i = 0; i < 4; i++) U[i + 1][i] = S[i];
    F[0] = FR.slice();
    var Ut = sq(N), Ft = sq(N), UU = kron(U, U), FF = kron(F, F);
    for (i = 0; i < WA; i++) for (j = 0; j < WA; j++) { Ut[i][j] = U[i][j]; Ft[i][j] = F[i][j]; }
    for (j = 0; j < WA; j++) {
      for (a = 0; a < WA; a++) for (b = 0; b < WA; b++) {
        Ut[WA + a + b * WA][j] = (a === b ? U[a][j] : 0) - U[a][j] * U[b][j];
        Ft[WA + a + b * WA][j] = a === b ? F[a][j] * (1 - F[a][j]) : 0;
      }
    }
    for (i = 0; i < WA * WA; i++) for (j = 0; j < WA * WA; j++) { Ut[WA + i][WA + j] = UU[i][j]; Ft[WA + i][WA + j] = FF[i][j]; }
    var A = U.map(function (r, k) { return k ? r : FR; }), w = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var n = KC.matVec(A, w), s = sum(n); w = n.map(function (x) { return x / s; }); }
    var bb = FR.map(function (f, k) { return f * w[k]; }), tb = sum(bb);
    return { Ut: Ut, Ft: Ft, pi: bb.map(function (x) { return x / tb; }) };
  }
  function mixIC(pi, L) {
    var m = Z(WA), C = sq(WA);
    pi.forEach(function (p, i) {
      if (!p) return;
      var mi = mean(L[i]), Ci = cov(L[i]);
      m = KC.addV(m, mi.map(function (x) { return x * p; }));
      for (var a = 0; a < WA; a++) for (var b = 0; b < WA; b++) C[a][b] += p * (Ci[a][b] + mi[a] * mi[b]);
    });
    for (var a = 0; a < WA; a++) for (var b = 0; b < WA; b++) C[a][b] -= m[a] * m[b];
    return pack(m, C);
  }
  var MOD = (function () {
    var M = build(), Ut = M.Ut, Ft = M.Ft, pi = M.pi, K = {};
    function run(k0, beta) { var L = [k0]; for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(Ut, L[x]), beta(x))); return L; }
    function z() { return Z(N); }
    function phi(x) { var m = Z(WA); m[x] = 1; return pack(m, sq(WA)); }
    var D0 = sq(WA).map(function (r, a) { return r.map(function (_, b) { return (a === b ? pi[a] : 0) - pi[a] * pi[b]; }); });
    K.a = run(Z(N), function (x) { return KC.matVec(Ft, phi(x)); });
    K.b = run(Z(N), function (x) { return KC.matVec(Ft, K.a[x]); });
    K.d = run(pack(pi, D0), z);
    K.g = run(mixIC(pi, K.d), z);
    K.m = run(mixIC(pi, K.a), z);
    K.n = run(Z(N), function (x) { return KC.matVec(Ft, K.d[x]); });
    K.r = run(mixIC(pi, K.m), z);
    K.s = run(mixIC(pi, K.n), function (x) { return KC.matVec(Ft, K.g[x]); });
    return { K: K, pi: pi };
  })();
  function tot(v) { var m = sum(mean(v)), C = cov(v), V = 0; C.forEach(function (r) { V += sum(r); }); return [m, V]; }
  function poisPmf(l, n) { var p = Math.exp(-l); for (var i = 1; i <= n; i++) p *= l / i; return p; }
  function binPmf(N2, p, n) { var c = 1; for (var j = 0; j < n; j++) c *= (N2 - j) / (j + 1); return c * Math.pow(p, n) * Math.pow(1 - p, N2 - n); }
  function dist(mu, Nb) { var out = [], cap = Nb || Math.max(6, Math.ceil(mu + 4 * Math.sqrt(mu + .5))); for (var n = 0; n <= cap; n++) out.push(Nb ? binPmf(Nb, mu / Nb, n) : poisPmf(mu, n)); return out; }
  function quant(pm, q) { var c = 0; for (var n = 0; n < pm.length; n++) { c += pm[n]; if (c >= q - 1e-12) return n; } return pm.length - 1; }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }

  /* =========================================================
     کوواریانس مادر
     ========================================================= */
  W.cov = function (b) {
    var xi = 1;
    var ar = btnRow(FOC.slice(0, 4).map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var tb = h("div", { class: "tbl", style: "direction:ltr" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(ar); b.appendChild(tb); b.appendChild(line); b.appendChild(out);
    function upd() {
      ar.pick(xi);
      var v = MOD.K.d[xi], m = mean(v), C = cov(v), t = tot(v);
      var s = '<table class="covmat"><thead><tr><th class="corner">C(d)</th>' + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "</tr></thead><tbody>";
      for (var a = 0; a < WA; a++) {
        s += "<tr><th>" + KC.ages[a] + "</th>";
        for (var c = 0; c < WA; c++) { var x = C[a][c], cl = Math.abs(x) < 1e-6 ? "" : a === c ? "dg" : x < 0 ? "ng" : "ps"; s += '<td class="' + cl + '">' + (Math.abs(x) < 1e-6 ? "·" : fa(x, 4)) + "</td>"; }
        s += "</tr>";
      }
      tb.innerHTML = s + "</tbody></table>";
      var diag = 0; for (a = 0; a < WA; a++) diag += C[a][a];
      line.innerHTML = KC.tex("E(\\text{mother}) = " + fmt(t[0], 3) + ",\\quad V = \\sum_{a,b} C_{ab} = " + fmt(t[1], 4) + " = " + fmt(t[0], 3) + "\\times" + fmt(1 - t[0], 3) + "\\ (\\text{Bernoulli})");
      out.innerHTML = "میانگین مادر به تفکیک سن: " + m.map(function (x) { return fa(x, 3); }).join("، ") + ". روی قطر " + span("c-blue", "واریانس") + " هر گروه سنی است؛ بیرون قطر " + span("c-orange", "کوواریانس منفی") + ": مادر یا در این گروه است یا در آن." +
        (diag > t[1] + 1e-4 ? ' اگر کوواریانس را نادیده بگیریم، واریانس ' + span("c-red", fa(diag, 3)) + " می‌شد که غلط است." : "") +
        '<div class="w-hint">هر حرکت: کوواریانس قبلی با U ⊗ U جلو می‌رود و شانس تازه‌ی زنده ماندن (D<sub>U</sub>) به آن اضافه می‌شود.</div>';
    }
    upd();
  };

  /* =========================================================
     توزیع تعداد خویشاوندان
     ========================================================= */
  W.dist = function (b) {
    var ki = 0, xi = 3, gkp = true;
    var kr = btnRow(KINS.map(function (k) { return k[0]; }), function (k) { ki = k; upd(); });
    var ar = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var gr = btnRow(["دوجنسی (GKP)", "فقط خط زنانه"], function (k) { gkp = !k; upd(); });
    var tb = h("div", { class: "tbl" }), bars = h("div", { class: "distbars" }), out = h("div", { class: "w-out" });
    b.appendChild(kr); b.appendChild(ar); b.appendChild(gr); b.appendChild(tb); b.appendChild(bars); b.appendChild(out);
    function upd() {
      kr.pick(ki); ar.pick(xi); gr.pick(gkp ? 0 : 1);
      var K = KINS[ki], t = tot(MOD.K[K[1]][xi]), c = gkp ? K[2] : 1, mu = c * t[0], V = c * t[1];
      if (mu < 1e-6) { tb.innerHTML = ""; bars.innerHTML = ""; out.innerHTML = "در این سن فرد کانونی، این خویشاوند وجود ندارد (میانگین صفر)."; return; }
      var Nb = K[3] ? (gkp ? K[2] : 1) : 0, pm = dist(mu, Nb), lo = quant(pm, .05), hi = quant(pm, .95), q1 = quant(pm, .25), q3 = quant(pm, .75);
      tb.innerHTML = "<table><thead><tr><th>میانگین</th><th>واریانس</th><th>انحراف معیار</th><th>واریانس ÷ میانگین</th><th>توزیع</th><th>بازه‌ی ۹۰٪</th><th>بازه‌ی ۵۰٪</th><th>دست‌کم یک</th><th>دست‌کم دو</th></tr></thead><tbody><tr>" +
        "<td>" + fa(mu, 3) + "</td><td>" + fa(V, 3) + "</td><td>" + fa(Math.sqrt(V), 3) + "</td><td>" + span(V / mu < .7 ? "c-orange" : "c-blue", fa(V / mu, 2)) + "</td><td>" + (Nb ? "دوجمله‌ای، N = " + fa(Nb) : "پواسون") + "</td><td>" + fa(lo) + " تا " + fa(hi) + "</td><td>" + fa(q1) + " تا " + fa(q3) + "</td><td>" + span("c-red", fa(1 - pm[0], 3)) + "</td><td>" + fa(1 - pm[0] - (pm[1] || 0), 3) + "</td></tr></tbody></table>";
      var mx = Math.max.apply(null, pm);
      bars.innerHTML = pm.map(function (p, n) { return '<div class="db' + (n >= lo && n <= hi ? " in" : "") + '"><i style="height:' + (100 * p / mx) + '%"></i><span>' + fa(n) + "</span></div>"; }).join("");
      out.innerHTML = "ستون‌ها احتمال داشتن ۰، ۱، ۲ … " + K[0].split(" → ").pop() + " است؛ ستون‌های پررنگ داخل بازه‌ی ۹۰٪. " +
        (Nb ? "اجداد کم‌پراکنده‌اند: تعدادشان از " + fa(Nb) + " بیشتر نمی‌شود." : "در مقاله برای این خویشاوندان واریانس تقریباً برابر میانگین است (پواسون). در جمعیت نمونه کمتر است، چون هر زن در هر دوره‌ی ۱۵ ساله حداکثر یک دختر دارد.") +
        (gkp ? '<div class="w-hint">با GKP میانگین و واریانس هر دو در ' + fa(c) + " ضرب شده‌اند، نه واریانس در " + fa(c * c) + "؛ چون دودمان‌ها مستقل‌اند.</div>" : "");
    }
    upd();
  };

  /* =========================================================
     شیوع ثابت یا تصادفی
     ========================================================= */
  W.prev = function (b) {
    var ki = 1, xi = 3, w5 = .3;
    var PK = [["مادر", "d"], ["مادربزرگ", "g"], ["خاله‌های کوچک‌تر", "s"], ["دختران", "a"]];
    var kr = btnRow(PK.map(function (k) { return k[0]; }), function (k) { ki = k; upd(); });
    var ar = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var sl = h("div", { class: "sliders" }, [KC.slider("شیوع در ۶۰ تا ۷۴ سالگی (بقیه‌ی سنین: ۰، ۰٫۰۱، ۰٫۰۵، ۰٫۱۵)", 0, 1, .01, w5, function (v) { w5 = v; upd(); })]);
    var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(kr); b.appendChild(ar); b.appendChild(sl); b.appendChild(tb); b.appendChild(line); b.appendChild(out);
    function upd() {
      kr.pick(ki); ar.pick(xi);
      var w = [0, .01, .05, .15, w5], v = MOD.K[PK[ki][1]][xi], m = mean(v), C = cov(v), E = 0, Vf = 0, Vr, a, c;
      for (a = 0; a < WA; a++) E += w[a] * m[a];
      for (a = 0; a < WA; a++) for (c = 0; c < WA; c++) Vf += w[a] * w[c] * C[a][c];
      Vr = Vf; for (a = 0; a < WA; a++) Vr += w[a] * (1 - w[a]) * m[a];
      tb.innerHTML = "<table><thead><tr><th></th><th>میانگین بیمار</th><th>واریانس</th></tr></thead><tbody><tr><td>شیوع ثابت (نسبت)</td><td>" + fa(E, 4) + "</td><td>" + fa(Vf, 4) + "</td></tr><tr><td>شیوع تصادفی (احتمال)</td><td>" + fa(E, 4) + "</td><td>" + span("c-red", fa(Vr, 4)) + "</td></tr></tbody></table>";
      line.innerHTML = KC.tex("V_{\\text{random}} = w^{\\mathsf T}C\\,w + \\sum_j w_j(1-w_j)E(k_j) = " + fmt(Vf, 4) + " + " + fmt(Vr - Vf, 4));
      out.innerHTML = "میانگین در هر دو تفسیر یکی است؛ اما واریانس تفسیر احتمالی " + (Vf > 1e-9 ? fa(Vr / Vf, 1) + " برابر" : "بیشتر") + " است. با شیوع‌های کوچک، واریانس تفسیر احتمالی به میانگین نزدیک می‌شود (پواسون)." +
        '<div class="w-hint">مادر را در ۴۵ سالگی فرد کانونی با شیوع ۰٫۳۰ ببین: عددها همان مثال درس‌نامه است.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۱۱
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "این درس درباره‌ی کدام نوع تصادف است؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["تصادف فردی", "تصادف جمعیتی", "تصادف محیطی", "عدم قطعیت پارامتر"] }]; },
      hint: function () { return "نرخ‌ها ثابت‌اند، اما زنده ماندن و بچه‌دار شدن هر فرد شانسی است."; },
      solution: function () { return "تصادف جمعیتی: نرخ‌ها ثابت و معلوم‌اند؛ شانس زنده ماندن و تولد هر فرد باعث می‌شود جمعیت‌های کوچک خویشاوندان با هم فرق کنند."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "طول بردار " + KC.tex("\\tilde k") + " با ۵ گروه سنی چند است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["۵", "۱۰", "۳۰", "۲۵"] }]; },
      hint: function () { return KC.tex("\\omega + \\omega^2"); },
      solution: function () { return "۵ خانه میانگین + ۲۵ خانه کوواریانس = ۳۰."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .852 } : { p: rndf(.2, .98, 3) }; },
      prompt: function (s) { return "مادر با احتمال " + fa(s.p) + " زنده است. واریانس تعداد مادر زنده چقدر است؟"; },
      fields: function (s) { return [{ label: "V =", answer: s.p * (1 - s.p), tol: .002 }]; },
      hint: function () { return "برنولی: p(1 − p)."; },
      solution: function (s) { return KC.tex(fmt(s.p) + "\\times" + fmt(1 - s.p, 3) + " = \\hl{" + fmt(s.p * (1 - s.p), 4) + "}", true); }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "در " + KC.tex("\\tilde U") + "، بلوک " + KC.tex("U \\otimes U") + " چه می‌کند؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["کوواریانس قبلی را با U جلو می‌برد", "شانس تازه‌ی زنده ماندن را اضافه می‌کند", "میانگین را جلو می‌برد", "تولدها را می‌شمارد"] }]; },
      hint: function () { return KC.tex("\\operatorname{vec}(UCU^{\\mathsf T}) = (U\\otimes U)\\operatorname{vec}C"); },
      solution: function () { return "کوواریانس قبلی را جلو می‌برد. شانس تازه را " + KC.tex("D_U") + " اضافه می‌کند."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { m: .982, v: .483 } : { m: rndf(.3, 1.5, 3), v: rndf(.1, .8, 3) }; },
      prompt: function (s) { return "در خط زنانه، دختران یک زن میانگین " + fa(s.m) + " و واریانس " + fa(s.v) + " دارند. با GKP، واریانس همه‌ی فرزندان (دختر و پسر)؟"; },
      fields: function (s) { return [{ label: "V =", answer: 2 * s.v, tol: .003 }]; },
      hint: function () { return "دو دودمان مستقل: واریانس در c ضرب می‌شود، نه c²."; },
      solution: function (s) { return KC.tex("2 \\times " + fmt(s.v) + " = \\hl{" + fmt(2 * s.v, 3) + "}", true) + "نه " + fa(4 * s.v, 3) + "."; }
    },
    {
      id: "q6", level: "متوسط", regen: true,
      gen: function (first) { return first ? { m: 1.5 } : { m: rndf(.5, 3, 2) }; },
      prompt: function (s) { return "میانگین خواهر و برادر " + fa(s.m) + " است. با پواسون، احتمال اینکه فرد کانونی دست‌کم یک خواهر یا برادر داشته باشد؟"; },
      fields: function (s) { return [{ label: "P =", answer: 1 - Math.exp(-s.m), tol: .003 }]; },
      hint: function () { return KC.tex("1 - e^{-k}"); },
      solution: function (s) { return KC.tex("1 - e^{-" + fmt(s.m) + "} = \\hl{" + fmt(1 - Math.exp(-s.m), 3) + "}", true); }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "شیوع یک بیماری را به جای «نسبت ثابت» «احتمال» بگیریم. چه عوض می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["میانگین و واریانس هر دو", "فقط میانگین", "هیچ‌کدام", "فقط واریانس؛ و بزرگ‌تر می‌شود"] }]; },
      hint: function () { return "شانس دوم: بیمار بودن هر خویشاوند."; },
      solution: function () { return "میانگین یکی است؛ واریانس با " + KC.tex("\\sum_j w_j(1-w_j)E(k_j)") + " بزرگ‌تر می‌شود. مقاله می‌گوید چند مرتبه‌ی بزرگی."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "چرا تعداد والدین زنده با دوجمله‌ای توصیف می‌شود و نه پواسون؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["چون میانگینش بزرگ است", "چون از ۲ بیشتر نمی‌شود و فقط کم می‌شود (کم‌پراکنده)", "چون واریانسش از میانگین بیشتر است", "چون پدر و مادر وابسته‌اند"] }]; },
      hint: function () { return "واریانس ÷ میانگین را برای والدین ببین."; },
      solution: function () { return "والدین هنگام تولد دقیقاً ۲ نفرند و فقط می‌میرند؛ تعدادشان دوجمله‌ای با N = ۲ است و واریانس از میانگین خیلی کمتر است."; }
    }
  ];

  KC.bootLesson("l11", W, QUESTIONS);
})();
