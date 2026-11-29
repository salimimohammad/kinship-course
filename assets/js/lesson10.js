/* ===== درس ۱۰: سوگ و علت مرگ — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var WA = 5, A = 3, N = WA + A * WA;
  var CAUSES = ["بیماری قلبی", "سرطان", "حوادث"], CC = ["cz0", "cz1", "cz2"];
  var Q = [.03, .04, .07, .15, 1];
  var SH = [[.25, .15, .60], [.20, .25, .55], [.30, .40, .30], [.45, .45, .10], [.60, .35, .05]];
  var FROW = [0, .6, .4, 0, 0], FOC = [0, 15, 30, 45, 60];
  var GROUPS = [["مادر", "d", 2], ["مادربزرگ", "g", 4], ["خواهران", "mn", 2], ["خاله‌ها", "rs", 4], ["دختران", "a", 2]];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function Z(n) { return new Array(n).fill(0); }
  function sum(v) { return KC.sum(v); }
  function sq(n) { var M = []; for (var i = 0; i < n; i++) M.push(Z(n)); return M; }

  /* c = ضریب خطر هر علت (۱ = همان، ۰ = حذف) */
  function rates(c) {
    var q = [], M = [];
    for (var j = 0; j < WA; j++) {
      var col;
      if (Q[j] >= 1) { var w = SH[j].map(function (s, i) { return s * c[i]; }), t = sum(w); col = w.map(function (x) { return t ? x / t : 0; }); q.push(t ? 1 : 0); }
      else {
        var ht = -Math.log(1 - Q[j]), hh = SH[j].map(function (s, i) { return s * ht * c[i]; }), H = sum(hh), qq = 1 - Math.exp(-H);
        col = hh.map(function (x) { return H ? x / H * qq : 0; }); q.push(qq);
      }
      M.push(col);
    }
    return { q: q, M: M };
  }
  function model(c, cum) {
    var R = rates(c), T = sq(N), i, j;
    for (i = 0; i < 4; i++) T[i + 1][i] = 1 - R.q[i];
    for (j = 0; j < WA; j++) for (i = 0; i < A; i++) T[WA + j * A + i][j] = R.M[j][i];
    if (cum) for (i = WA; i < N; i++) T[i][i] = 1;
    var F = sq(N); for (j = 0; j < WA; j++) F[0][j] = FROW[j];
    var U5 = T.slice(0, WA).map(function (r) { return r.slice(0, WA); }), AA = U5.map(function (r, k) { return k ? r : FROW; }), w = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var n = KC.matVec(AA, w), s = sum(n); w = n.map(function (x) { return x / s; }); }
    var bb = FROW.map(function (f, k) { return f * w[k]; }), tb = sum(bb), pi = bb.map(function (x) { return x / tb; });
    function run(k0, beta) { var L = [k0]; for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(T, L[x]), beta(x))); return L; }
    function liv(v) { return v.slice(0, WA).concat(Z(A * WA)); }
    function mix(L) { return pi.reduce(function (s, p, k) { return p ? KC.addV(s, liv(L[k]).map(function (x) { return x * p; })) : s; }, Z(N)); }
    function z() { return Z(N); }
    var K = {};
    K.a = run(Z(N), function (x) { return KC.matVec(F, KC.e(N, x)); });
    K.d = run(pi.concat(Z(A * WA)), z);
    K.g = run(mix(K.d), z);
    K.m = run(mix(K.a), z);
    K.n = run(Z(N), function (x) { return KC.matVec(F, K.d[x]); });
    K.r = run(mix(K.m), z);
    K.s = run(mix(K.n), function (x) { return KC.matVec(F, K.g[x]); });
    return { K: K, R: R, pi: pi };
  }
  function dead(K, ks, x) { var v = [0, 0, 0]; ks.split("").forEach(function (k) { for (var j = 0; j < WA; j++) for (var i = 0; i < A; i++) v[i] += K[k][x][WA + j * A + i]; }); return v; }
  function deadAge(K, ks, x) { var v = Z(WA); ks.split("").forEach(function (k) { for (var j = 0; j < WA; j++) for (var i = 0; i < A; i++) v[j] += K[k][x][WA + j * A + i]; }); return v; }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function causeBar(v, tot) {
    var t = sum(v); if (t < 1e-9) return '<div class="pbar3 empty">—</div>';
    return '<div class="pbar3" style="width:' + Math.max(6, Math.min(100, 100 * t / tot)) + '%">' + v.map(function (x, i) { return '<i class="' + CC[i] + '" style="width:' + (100 * x / t) + '%" title="' + CAUSES[i] + '"></i>'; }).join("") + "</div>";
  }
  var LEG = '<div class="legend">' + CAUSES.map(function (c, i) { return '<span><i class="sw ' + CC[i] + '"></i> ' + c + "</span>"; }).join("") + "</div>";

  /* =========================================================
     ماتریس M و بلوک‌های Ũ
     ========================================================= */
  W.mat = function (b) {
    var mode = 1;
    var mr = btnRow(["بلوک I (انباشته)", "بلوک ۰ (همین دوره)"], function (k) { mode = 1 - k; upd(); });
    var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(tb); b.appendChild(mr); b.appendChild(line); b.appendChild(out);
    var R = rates([1, 1, 1]);
    tb.innerHTML = "<table class=\"agepar\"><thead><tr><th>علت ↓ / سن مرگ ←</th>" + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "</tr></thead><tbody>" +
      CAUSES.map(function (c, i) { return '<tr><th><i class="sw ' + CC[i] + '"></i> ' + c + "</th>" + R.M.map(function (col) { return '<td class="nz">' + fa(col[i], 4) + "</td>"; }).join("") + "</tr>"; }).join("") +
      '<tr class="mg"><th>جمع = q</th>' + R.q.map(function (x) { return "<td>" + fa(x, 2) + "</td>"; }).join("") + "</tr></tbody></table>";
    function upd() {
      mr.pick(1 - mode);
      line.innerHTML = KC.tex("\\tilde U = \\begin{pmatrix} \\rw{U} & \\htmlClass{c-orange}{0} \\\\ \\hat M & " + (mode ? "I" : "0") + "\\end{pmatrix}", true);
      var M1 = model([1, 1, 1], mode).K, s = [1, 2, 3, 4].map(function (x) { return fa(sum(dead(M1, "d", x)), 3); });
      out.innerHTML = (mode ? "با I مرده‌ها در بردار <b>می‌مانند</b>: عدد سن x یعنی همه‌ی مرگ‌ها تا آن سن." : "با ۰ مرده‌ها هر بار <b>پاک می‌شوند</b>: عدد سن x فقط مرگ‌های دوره‌ی ۱۵ ساله‌ی منتهی به آن سن است.") +
        " مرگ مادر در ۱۵، ۳۰، ۴۵ و ۶۰ سالگی فرد کانونی: " + span("c-red", s.join("، ")) + "." +
        '<div class="w-hint">ستون‌های M زیر هم روی قطر M̂ می‌نشینند تا سن مرگ هم ثبت شود. جمع هر ستون همان q درس ۲ است.</div>';
    }
    upd();
  };

  /* =========================================================
     مرگ خویشاوندان به تفکیک علت
     ========================================================= */
  W.deaths = function (b) {
    var gi = 0, cum = 1;
    var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var mr = btnRow(["انباشته", "همین دوره"], function (k) { cum = 1 - k; upd(); });
    var box = h("div"), out = h("div", { class: "w-out" });
    b.appendChild(gr); b.appendChild(mr); b.appendChild(box); b.appendChild(out);
    function upd() {
      gr.pick(gi); mr.pick(1 - cum);
      var K = model([1, 1, 1], cum).K, g = GROUPS[gi][1], mx = 0;
      FOC.forEach(function (_, x) { mx = Math.max(mx, sum(dead(K, g, x))); });
      var s = '<table class="parbars"><thead><tr><th>سن فرد کانونی</th><th>مرگ‌ها و علت</th><th>قلبی / سرطان / حوادث</th><th>جمع</th><th>سهم حوادث</th></tr></thead><tbody>';
      FOC.forEach(function (f, x) {
        var v = dead(K, g, x), t = sum(v);
        s += "<tr><td>" + fa(f) + "</td><td>" + causeBar(v, mx || 1) + "</td><td>" + v.map(function (y) { return fa(y, 3); }).join(" / ") + "</td><td>" + fa(t, 3) + "</td><td>" + (t > 1e-6 ? span("c-red", fa(100 * v[2] / t, 0) + "٪") : "—") + "</td></tr>";
      });
      box.innerHTML = LEG + '<div class="tbl">' + s + "</tbody></table></div>";
      out.innerHTML = (cum ? "مرگ‌های انباشته تا هر سن فرد کانونی." : "مرگ‌های دوره‌ی ۱۵ ساله‌ی منتهی به هر سن.") + " این عددها فقط خط زنانه‌اند؛ برای همه‌ی " + GROUPS[gi][0] + " (زن و مرد) با ضریب GKP در " + fa(GROUPS[gi][2]) + " ضرب کن." +
        '<div class="w-hint">مادر و خاله‌ها را با دختران مقایسه کن: مرگ خویشاوندان پیر بیشتر از بیماری قلبی و سرطان است و مرگ دختران بیشتر از حوادث.</div>';
    }
    upd();
  };

  /* =========================================================
     احتمال سوگ: پواسون و دوجمله‌ای
     ========================================================= */
  W.prob = function (b) {
    var gi = 0;
    var GR = [["والدین", "d", 2], ["پدربزرگ و مادربزرگ", "g", 4]];
    var gr = btnRow(GR.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(gr); b.appendChild(tb); b.appendChild(line); b.appendChild(out);
    function upd() {
      gr.pick(gi);
      var K = model([1, 1, 1], 1).K, g = GR[gi], Nn = g[2];
      var s = "<table><thead><tr><th>سن فرد کانونی</th><th>میانگین مرده (" + fa(Nn) + " × خط زنانه)</th><th>پواسون</th><th>دوجمله‌ای (N = " + fa(Nn) + ")</th></tr></thead><tbody>", last;
      [1, 2, 3].forEach(function (x) {
        var one = sum(dead(K, g[1], x)), mean = Nn * one, po = 1 - Math.exp(-mean), bi = 1 - Math.pow(1 - one, Nn);
        s += "<tr><td>" + fa(FOC[x]) + "</td><td>" + fa(mean, 3) + "</td><td>" + fa(po, 3) + "</td><td>" + span("c-red", fa(bi, 3)) + "</td></tr>";
        last = { x: x, one: one, mean: mean, po: po, bi: bi };
      });
      tb.innerHTML = s + "</tbody></table>";
      line.innerHTML = KC.tex("\\text{age " + FOC[last.x] + ": } 1 - (1 - " + fmt(last.one, 3) + ")^{" + Nn + "} = \\hl{" + fmt(last.bi, 3) + "}, \\qquad 1 - e^{-" + fmt(last.mean, 3) + "} = " + fmt(last.po, 3));
      out.innerHTML = "دوجمله‌ای می‌داند که فقط " + fa(Nn) + " نفر از این خویشاوندان وجود دارد؛ پواسون نه. هرچه میانگین بزرگ‌تر شود، پواسون احتمال سوگ را بیشتر کم برآورد می‌کند." +
        '<div class="w-hint">میانگین مرده‌ی خط زنانه همان احتمال مرده بودن هر کدام است؛ چون مادر فقط یکی است.</div>';
    }
    upd();
  };

  /* =========================================================
     خطرهای رقیب: کم یا زیاد کردن یک علت
     ========================================================= */
  W.compete = function (b) {
    var ci = 2, f = 0;
    var cr = btnRow(CAUSES, function (k) { ci = k; upd(); });
    var sl = h("div", { class: "sliders" }, [KC.slider("ضریب خطر این علت (۰ = حذف، ۱ = همان، ۲ = دو برابر)", 0, 2, .05, 0, function (v) { f = v; upd(); })]);
    var qline = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(cr); b.appendChild(sl); b.appendChild(qline); b.appendChild(tb); b.appendChild(out);
    function upd() {
      cr.pick(ci);
      var c = [1, 1, 1]; c[ci] = f;
      var B = model([1, 1, 1], 1), X = model(c, 1);
      qline.innerHTML = KC.tex("q = (" + X.R.q.slice(0, 4).map(function (x) { return fmt(x, 3); }).join(",\\ ") + ",\\ 1) \\quad (\\text{before } 0.03,\\ 0.04,\\ 0.07,\\ 0.15)");
      var rows = [["مادر، تا ۳۰ سالگی", "d", 2], ["مادر، تا ۶۰ سالگی", "d", 4], ["خواهران، تا ۶۰", "mn", 4], ["خاله‌ها، تا ۶۰", "rs", 4], ["دختران، تا ۶۰", "a", 4]];
      var s = "<table><thead><tr><th>مرگ انباشته</th><th>پیش از تغییر</th><th>بعد از تغییر</th><th>تغییر</th><th>مرگ از " + CAUSES[(ci + 1) % 3] + " و " + CAUSES[(ci + 2) % 3] + "</th></tr></thead><tbody>";
      rows.forEach(function (r) {
        var vb = dead(B.K, r[1], r[2]), vx = dead(X.K, r[1], r[2]), tb0 = sum(vb), tx = sum(vx), ch = tb0 ? 100 * (tx - tb0) / tb0 : 0;
        var ob = tb0 - vb[ci], ox = tx - vx[ci];
        s += "<tr><td>" + r[0] + "</td><td>" + fa(tb0, 3) + "</td><td>" + fa(tx, 3) + "</td><td>" + (Math.abs(ch) < .5 ? "۰" : span(ch < 0 ? "c-green" : "c-red", (ch > 0 ? "+" : "−") + fa(Math.abs(ch), 0) + "٪")) + "</td><td>" + fa(ob, 3) + " ← " + span(ox > ob + 1e-4 ? "c-orange" : "", fa(ox, 3)) + "</td></tr>";
      });
      tb.innerHTML = s + "</tbody></table>";
      out.innerHTML = "علت‌ها رقیب‌اند: خطر " + CAUSES[ci] + " را که کم کنی، مرگ از دو علت دیگر " + span("c-orange", "بیشتر") + " می‌شود؛ چون کسانی که نمی‌میرند در معرض آن‌ها می‌مانند. برای خویشاوندان جوان سوگ واقعاً کم می‌شود؛ برای خویشاوندان پیر فقط عقب می‌افتد." +
        '<div class="w-hint">محاسبه از خطرها: H = M D(q)⁻¹ D(h̃)، ضرب خطر یک علت در ضریب، و دوباره M و q. q تازه U را هم عوض می‌کند.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۱۰
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "بلوک پایین راست " + KC.tex("\\tilde U") + " اگر " + KC.tex("I") + " باشد، " + KC.tex("\\hat k_D(x)") + " چه را نشان می‌دهد؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["همه‌ی مرگ‌ها تا سن x", "فقط مرگ‌های دوره‌ی آخر", "خویشاوندان زنده", "احتمال سوگ"] }]; },
      hint: function () { return "I یعنی مرده‌ها می‌مانند."; },
      solution: function () { return "با I مرده‌ها در بردار می‌مانند و جمع می‌شوند: مرگ‌های انباشته. با ۰ فقط مرگ‌های همین دوره."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "جمع هر ستون ماتریس M (علت × سن) چیست؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["۱", "احتمال زنده ماندن", "احتمال مرگ همان سن، q", "تعداد مرده‌ها"] }]; },
      hint: function () { return "مرگ از همه‌ی علت‌ها با هم."; },
      solution: function () { return "جمع احتمال مرگ از همه‌ی علت‌ها در یک سن، همان " + KC.tex("q_j") + " درس ۲ است."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { a: .581, b: .367, m3: .028, m4: .0675 } : { a: rndf(.3, .7, 3), b: rndf(.1, .4, 3), m3: rndf(.01, .04, 3), m4: rndf(.03, .09, 3) }; },
      prompt: function (s) { return "مادر وقتی فرد کانونی ۱۵ ساله است " + KC.tex("d(15) = (0,\\ 0,\\ " + fmt(s.a) + ",\\ " + fmt(s.b) + ",\\ 0)") + " است. احتمال مرگ از سرطان در ۳۰ تا ۴۴ سالگی " + fa(s.m3) + " و در ۴۵ تا ۵۹ سالگی " + fa(s.m4) + " است. مرگ مادر از سرطان در ۱۵ سال بعد؟"; },
      fields: function (s) { return [{ label: "عدد =", answer: s.a * s.m3 + s.b * s.m4, tol: .0015 }]; },
      hint: function () { return "هر سن مادر × احتمال مرگ از این علت در همان سن."; },
      solution: function (s) { return KC.tex("\\rw{" + fmt(s.a) + "}\\times " + fmt(s.m3) + " + \\rw{" + fmt(s.b) + "}\\times " + fmt(s.m4) + " = \\hl{" + fmt(s.a * s.m3 + s.b * s.m4, 4) + "}", true); }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "چرا در " + KC.tex("\\tilde F") + " بلوک‌های مربوط به مرده‌ها صفرند؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["چون مرده‌ها شمرده نمی‌شوند", "چون مرده‌ها بچه نمی‌آورند و نوزاد هم مرده به دنیا نمی‌آید", "چون α = ۰٫۵", "چون F فقط سطر اول دارد"] }]; },
      hint: function () { return "دو چیز: چه کسی می‌زاید و نوزاد کجا می‌نشیند."; },
      solution: function () { return "باروری فقط از زنده‌ها به زنده‌هاست: مرده‌ها نمی‌زایند و نوزاد در بخش زنده قرار می‌گیرد."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { d: .541 } : { d: rndf(.1, .8, 3) }; },
      prompt: function (s) { return "میانگین مادران مرده‌ی فرد کانونی " + fa(s.d) + " است. با GKP و تقریب دوجمله‌ای (N = ۲)، احتمال اینکه دست‌کم یکی از والدین را از دست داده باشد؟"; },
      fields: function (s) { return [{ label: "احتمال =", answer: 1 - Math.pow(1 - s.d, 2), tol: .003 }]; },
      hint: function () { return "میانگین والد مرده = ۲d؛ پس هر والد با احتمال ۲d ÷ ۲ = d مرده است."; },
      solution: function (s) { return KC.tex("1 - (1 - " + fmt(s.d) + ")^2 = \\hl{" + fmt(1 - Math.pow(1 - s.d, 2), 3) + "}", true); }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "مرگ کدام خویشاوندان بیشتر از حوادث است؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["مادر", "مادربزرگ", "خاله‌ها", "فرزندان و نوه‌ها"] }]; },
      hint: function () { return "کدام خویشاوندان در سنین جوانی‌اند؟"; },
      solution: function () { return "فرزندان، نوه‌ها و نتیجه‌ها جوان‌اند و در سنین جوانی حوادث علت غالب است؛ مقاله هم همین را می‌گوید."; }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "برای حذف یک علت مرگ، چرا نمی‌شود فقط سطر آن را در M صفر کرد؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["چون علت‌ها رقیب‌اند و باید از خطرها (H) رفت و M و q را دوباره ساخت", "چون M مربعی نیست", "چون بلوک I تغییر می‌کند", "می‌شود؛ هیچ اشکالی ندارد"] }]; },
      hint: function () { return "کسی که از آن علت نمی‌میرد چه می‌شود؟"; },
      solution: function () { return "کسی که از آن علت نمی‌میرد در معرض علت‌های دیگر می‌ماند. پیوست A مقاله: " + KC.tex("H = M\\,\\mathcal D(q)^{-1}\\mathcal D(\\tilde h)") + "، تغییر خطر، و ساختن دوباره‌ی M و q (و U)."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "در جمعیت نمونه، حذف کامل حوادث مرگ انباشته‌ی مادر تا ۶۰ سالگی فرد کانونی را چقدر کم می‌کند؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["حدود ۲۵٪", "حدود ۹٪", "اصلاً؛ فقط زمان و علت مرگ عوض می‌شود", "به صفر می‌رساند"] }]; },
      hint: function () { return "در جمعیت نمونه هر کس به ۶۰ تا ۷۴ برسد، ۱۵ سال بعد زنده نیست."; },
      solution: function () { return "مرگ مادر تا ۶۰ سالگی همچنان ۱ است؛ فقط دیرتر رخ می‌دهد و سهم بیماری قلبی و سرطان بیشتر می‌شود. سوگ عقب می‌افتد."; }
    }
  ];

  KC.bootLesson("l10", W, QUESTIONS);
})();
