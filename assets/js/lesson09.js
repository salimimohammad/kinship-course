/* ===== درس ۹: مدل چندحالته (سن × پاریته) — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var S = 3, WA = 5, N = 15;
  var PAR = ["۰", "۱", "۲+"], FOC = [0, 15, 30, 45, 60];
  var SURV = [.97, .96, .93, .85, 0];
  /* t[a] = [۰→۱، ۰→۲+، ۱→۲+] ؛ b[a] = فرزند (دختر و پسر) در دوره از پاریته‌ی ۰، ۱، ۲+ */
  var HI = { t: [[0, 0, 0], [.35, .45, .5], [.3, .15, .45], [0, 0, 0], [0, 0, 0]], b: [[0, 0, 0], [1.35, .7, 1.0], [.6, .6, .8], [0, 0, 0], [0, 0, 0]] };
  var LO = { t: [[0, 0, 0], [.45, .2, .3], [.3, .05, .25], [0, 0, 0], [0, 0, 0]], b: [[0, 0, 0], [.85, .3, .4], [.4, .25, .3], [0, 0, 0], [0, 0, 0]] };
  var GROUPS = [["دختران", "a"], ["مادر", "d"], ["خواهران", "mn"], ["خاله‌ها", "rs"], ["مادربزرگ", "g"], ["خود فرد کانونی", "phi"]];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function Z(n) { return new Array(n || N).fill(0); }
  function sum(v) { return KC.sum(v); }
  function idx(a, j) { return a * S + j; }
  function sq(n) { var M = []; for (var i = 0; i < n; i++) M.push(Z(n)); return M; }
  function blend(m) { /* m = ۰ باروری پایین، ۱ باروری بالا */
    function mix(A, B) { return A.map(function (r, i) { return r.map(function (x, j) { return KC.round((1 - m) * x + m * B[i][j], 4); }); }); }
    return { t: mix(LO.t, HI.t), b: mix(LO.b, HI.b), s: SURV };
  }
  function tfr(R) {
    var p = [1, 0, 0], T = 0;
    for (var a = 0; a < WA; a++) {
      var t = R.t[a], b = R.b[a]; T += p[0] * b[0] + p[1] * b[1] + p[2] * b[2];
      p = [p[0] * (1 - t[0] - t[1]), p[0] * t[0] + p[1] * (1 - t[2]), p[0] * t[1] + p[1] * t[2] + p[2]];
    }
    return T;
  }
  function build(R, paperRule) {
    var U = sq(N), F = sq(N), G = sq(N), a, i, j;
    for (a = 0; a < WA; a++) {
      var t = R.t[a], T = [[1 - t[0] - t[1], 0, 0], [t[0], 1 - t[2], 0], [t[1], t[2], 1]];
      for (j = 0; j < S; j++) {
        for (i = 0; i < S; i++) if (a < WA - 1) { U[idx(a + 1, i)][idx(a, j)] = R.s[a] * T[i][j]; G[idx(a + 1, i)][idx(a, j)] = T[i][j]; }
        F[0][idx(a, j)] = .5 * R.b[a][j];
      }
    }
    var A = KC.matAdd(U, F), w = Z().map(function () { return 1 / N; });
    for (var it = 0; it < 3000; it++) { var n = KC.matVec(A, w), s = sum(n); w = n.map(function (x) { return x / s; }); }
    var bb = F[0].map(function (f, k) { return f * w[k]; }), tb = sum(bb), pit = bb.map(function (x) { return x / tb; });
    var d0 = Z();
    if (paperRule) { /* قاعده‌ی مقاله: پاریته‌ی ۰ حذف، دوباره نرمال */
      pit.forEach(function (p, k) { if (k % S) d0[k] = p; });
      var sd = sum(d0); d0 = d0.map(function (x) { return sd ? x / sd : 0; });
    } else for (a = 0; a < WA; a++) for (j = 0; j < S; j++) d0[idx(a, Math.min(j + 1, 2))] += pit[idx(a, j)];
    var piage = [0, 1, 2, 3, 4].map(function (k) { return pit[idx(k, 0)] + pit[idx(k, 1)] + pit[idx(k, 2)]; });
    if (paperRule) piage = [0, 1, 2, 3, 4].map(function (k) { return d0[idx(k, 0)] + d0[idx(k, 1)] + d0[idx(k, 2)]; });
    return { U: U, F: F, G: G, w: w, pit: pit, d0: d0, piage: piage, R: R };
  }
  function kin(M) {
    var U = M.U, F = M.F, K = {};
    function run(k0, beta) { var L = [k0]; for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(U, L[x]), beta(x))); return L; }
    function mix(L) { return M.piage.reduce(function (s, p, i) { return p ? KC.addV(s, L[i].map(function (x) { return p * x; })) : s; }, Z()); }
    var phi = [KC.e(N, 0)]; for (var x = 0; x < 4; x++) phi.push(KC.matVec(M.G, phi[x])); K.phi = phi;
    function z() { return Z(); }
    K.a = run(Z(), function (x) { return KC.matVec(F, phi[x]); });
    K.b = run(Z(), function (x) { return KC.matVec(F, K.a[x]); });
    K.d = run(M.d0.slice(), z);
    K.g = run(mix(K.d), z);
    K.m = run(mix(K.a), z);
    K.n = run(Z(), function (x) { return KC.matVec(F, K.d[x]); });
    K.r = run(mix(K.m), z);
    K.s = run(mix(K.n), function (x) { return KC.matVec(F, K.g[x]); });
    /* مادر، زنده و مرده: مرده در پاریته‌ای که مرده می‌ماند */
    var Dm = [M.d0.slice()], Dd = [[0, 0, 0]];
    for (x = 0; x < 4; x++) {
      var dead = Dd[x].slice();
      for (var i = 0; i < N; i++) { var sv = 0; for (var r = 0; r < N; r++) sv += U[r][i]; dead[i % S] += Dm[x][i] * (1 - sv); }
      Dm.push(KC.matVec(U, Dm[x])); Dd.push(dead);
    }
    K.sib = [0, 1, 2, 3, 4].map(function (x) { var p = par(Dm[x]); return p.map(function (v, j) { return v + Dd[x][j]; }); });
    return K;
  }
  function par(v) { return [0, 1, 2].map(function (j) { var s = 0; for (var a = 0; a < WA; a++) s += v[idx(a, j)]; return s; }); }
  function ageM(v) { return [0, 1, 2, 3, 4].map(function (a) { return v[idx(a, 0)] + v[idx(a, 1)] + v[idx(a, 2)]; }); }
  function grp(K, g, x) { return g.split(g === "phi" ? "|" : "").reduce(function (s, k) { return KC.addV(s, K[k][x]); }, Z()); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function parBar(p, tot) {
    var t = sum(p); if (t < 1e-9) return '<div class="pbar3 empty">—</div>';
    return '<div class="pbar3" style="width:' + Math.max(6, Math.min(100, 100 * t / tot)) + '%">' + p.map(function (v, j) { return '<i class="p' + j + '" style="width:' + (100 * v / t) + '%" title="پاریته‌ی ' + PAR[j] + '"></i>'; }).join("") + "</div>";
  }
  var LEG = '<div class="legend"><span><i class="sw p0"></i> پاریته‌ی ۰</span><span><i class="sw p1"></i> پاریته‌ی ۱</span><span><i class="sw p2"></i> پاریته‌ی ۲+</span></div>';

  /* =========================================================
     بردار سن × پاریته و دو توزیع حاشیه‌ای
     ========================================================= */
  W.vec = function (b) {
    var gi = 2, xi = 4, K = kin(build(blend(1)));
    var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var ar = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(gr); b.appendChild(ar); b.appendChild(tb); b.appendChild(line); b.appendChild(out);
    function upd() {
      gr.pick(gi); ar.pick(xi);
      var v = grp(K, GROUPS[gi][1], xi), pa = par(v), ag = ageM(v), tot = sum(v);
      var s = '<table class="agepar"><thead><tr><th>سن خویشاوند ↓ / پاریته ←</th>' + PAR.map(function (p) { return "<th>" + p + "</th>"; }).join("") + '<th class="mg">جمع سن (k<sup>age</sup>)</th></tr></thead><tbody>';
      KC.ages.forEach(function (lab, a) {
        s += "<tr><th>" + lab + "</th>" + [0, 1, 2].map(function (j) { var x = v[idx(a, j)]; return '<td class="' + (x > 1e-6 ? "nz" : "") + '">' + (x > 1e-6 ? fa(x, 3) : "·") + "</td>"; }).join("") + '<td class="mg">' + fa(ag[a], 3) + "</td></tr>";
      });
      s += '<tr class="mg"><th>جمع پاریته (k<sup>stage</sup>)</th>' + pa.map(function (x) { return "<td>" + fa(x, 3) + "</td>"; }).join("") + "<td><b>" + fa(tot, 3) + "</b></td></tr></tbody></table>";
      tb.innerHTML = s;
      line.innerHTML = KC.tex("k^{\\text{stage}} = (" + pa.map(function (x) { return fmt(x, 3); }).join(",\\ ") + ")" + (tot > 1e-6 ? "\\quad \\Rightarrow \\quad \\text{distribution} = (" + pa.map(function (x) { return fmt(x / tot, 2); }).join(",\\ ") + ")" : ""));
      out.innerHTML = "هر خانه = تعداد " + GROUPS[gi][0] + " در یک سن و یک پاریته. ستون آخر همان بردار سنی درس ۴ است؛ سطر آخر چیزی است که این درس اضافه می‌کند." +
        (tot > 1e-6 ? " سهم کم‌پاریته (۰ یا ۱): " + span("c-red", fa(100 * (pa[0] + pa[1]) / tot, 0) + "٪") + "." : "") +
        '<div class="w-hint">در بردار ۱۵ تایی k̃ این جدول سطر به سطر کنار هم چیده می‌شود: اول سه پاریته‌ی گروه ۰ تا ۱۴، بعد سه پاریته‌ی ۱۵ تا ۲۹ و …</div>';
    }
    upd();
  };

  /* =========================================================
     یک حرکت با Ũ
     ========================================================= */
  W.move = function (b) {
    var a = 1, j = 0, sc = 1;
    var ar = btnRow(["۱۵ تا ۲۹", "۳۰ تا ۴۴"], function (k) { a = k + 1; upd(); });
    var pr = btnRow(PAR.map(function (p) { return "پاریته‌ی " + p; }), function (k) { j = k; upd(); });
    var sr = btnRow(["باروری بالا", "باروری پایین"], function (k) { sc = 1 - k; upd(); });
    var line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(sr); b.appendChild(ar); b.appendChild(pr); b.appendChild(line); b.appendChild(out);
    function upd() {
      ar.pick(a - 1); pr.pick(j); sr.pick(1 - sc);
      var R = sc ? HI : LO, t = R.t[a], T = [[1 - t[0] - t[1], 0, 0], [t[0], 1 - t[2], 0], [t[1], t[2], 1]], p = SURV[a];
      var col = [T[0][j], T[1][j], T[2][j]], res = col.map(function (x) { return p * x; });
      line.innerHTML = KC.tex("\\hl{\\tilde k(\\text{age " + (FOC[a] + 15) + "–" + (FOC[a] + 29) + "})} = \\rw{" + fmt(p) + "}\\times\\begin{pmatrix}" + col.map(function (x, i) { return i < j ? "\\htmlClass{c-orange}{" + fmt(x, 2) + "}" : fmt(x, 2); }).join("\\\\") + "\\end{pmatrix} = \\hl{\\begin{pmatrix}" + res.map(function (x) { return fmt(x, 3); }).join("\\\\") + "\\end{pmatrix}}", true);
      out.innerHTML = "یک زن " + KC.ages[a] + " ساله با پاریته‌ی " + PAR[j] + ": اول در همین گروه سنی پاریته‌اش عوض می‌شود (ستون " + PAR[j] + " از U<sub>i</sub>)، بعد با احتمال " + fa(p) + " زنده می‌ماند و یک گروه سنی جلو می‌رود. " +
        (j ? span("c-orange", "خانه‌های نارنجی") + " صفرند: پاریته به عقب برنمی‌گردد." : "") +
        " فرزندانی که در این دوره می‌آورد: " + fa(R.b[a][j], 2) + " (یعنی " + fa(.5 * R.b[a][j], 3) + " دختر، همه در پاریته‌ی ۰ و سن ۰ تا ۱۴).";
    }
    upd();
  };

  /* =========================================================
     مادر: π̃ و قید «پاریته‌ی ۰ نه»
     ========================================================= */
  W.mother = function (b) {
    var rule = 0;
    var rr = btnRow(["پاریته‌ی مادر بعد از تولد (جمعیت نمونه)", "حذف پاریته‌ی ۰ (قاعده‌ی مقاله)"], function (k) { rule = k; upd(); });
    var tb = h("div", { class: "tbl" }), tb2 = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(rr); b.appendChild(tb); b.appendChild(tb2); b.appendChild(out);
    function upd() {
      rr.pick(rule);
      var M = build(blend(1), !!rule), K = kin(M);
      var s = "<table><thead><tr><th>سن مادر</th><th colspan=3>π̃ (پیش از تولد): ۰ / ۱ / ۲+</th><th colspan=3>" + span("c-red", "d̃(0)") + ": ۰ / ۱ / ۲+</th></tr></thead><tbody>";
      [1, 2].forEach(function (a) {
        s += "<tr><td>" + KC.ages[a] + "</td>" + [0, 1, 2].map(function (j) { return "<td>" + fa(M.pit[idx(a, j)], 3) + "</td>"; }).join("") + [0, 1, 2].map(function (j) { return "<td>" + fa(M.d0[idx(a, j)], 3) + "</td>"; }).join("") + "</tr>";
      });
      tb.innerHTML = s + "</tbody></table>";
      var s2 = "<table><thead><tr><th>سن فرد کانونی</th><th>مادر زنده</th><th>مادر با پاریته‌ی ۱</th><th>مادر با پاریته‌ی ۲+</th><th>سن مادر (میانگین گروه)</th></tr></thead><tbody>";
      [0, 1, 2, 3].forEach(function (x) {
        var p = par(K.d[x]), ag = ageM(K.d[x]), t = sum(ag), ma = t ? ag.reduce(function (q, v, k) { return q + v * (7.5 + 15 * k); }, 0) / t : 0;
        s2 += "<tr><td>" + fa(FOC[x]) + "</td><td>" + fa(sum(p), 3) + "</td><td>" + fa(p[1], 3) + "</td><td>" + fa(p[2], 3) + "</td><td>" + fa(ma, 1) + "</td></tr>";
      });
      tb2.innerHTML = s2 + "</tbody></table>";
      var lost = M.pit[idx(1, 0)] + M.pit[idx(2, 0)];
      out.innerHTML = rule ? "قاعده‌ی مقاله همه‌ی مادرانی را که پیش از تولد فرد کانونی پاریته‌ی ۰ داشتند کنار می‌گذارد: " + span("c-orange", fa(100 * lost, 0) + "٪") + " مادران، از جمله همه‌ی مادران ۱۵ تا ۲۹ ساله. با داده‌ی یک‌ساله‌ی مقاله این سهم کوچک است؛ اما با گروه‌های ۱۵ ساله‌ی جمعیت نمونه سن مادر را به‌شدت بالا می‌برد. ببین ستون سن مادر چقدر عوض شد." :
        "مادری که پیش از تولد فرد کانونی پاریته‌ی ۰ داشت، بعد از تولد او پاریته‌ی ۱ دارد؛ ۱ به ۲+ می‌رود و ۲+ در ۲+ می‌ماند. پس هیچ مادری پاریته‌ی ۰ ندارد و سن مادر همان " + KC.tex("\\pi^{\\text{age}}") + " است." +
        '<div class="w-hint">دکمه‌ی دوم را بزن تا ببینی قاعده‌ی مقاله در جمعیتی با دوره‌های ۱۵ ساله چه می‌کند.</div>';
    }
    upd();
  };

  /* =========================================================
     ترکیب پاریته‌ی خویشاوندان: دو سناریو
     ========================================================= */
  W.parity = function (b) {
    var gi = 3, m = 1;
    var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var sl = h("div", { class: "sliders" }, [KC.slider("باروری (۰ = سناریوی پایین، ۱ = سناریوی بالا)", 0, 1, .05, 1, function (v) { m = v; upd(); })]);
    var tfrl = h("div", { class: "eqline" }), box = h("div"), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(gr); b.appendChild(tfrl); b.appendChild(box); b.appendChild(out);
    function upd() {
      gr.pick(gi);
      var KH = kin(build(blend(1))), KL = kin(build(blend(0))), KM = kin(build(blend(m))), g = GROUPS[gi][1];
      tfrl.innerHTML = KC.tex("\\text{TFR} = " + fmt(tfr(blend(m)), 2) + "\\qquad(\\text{high } " + fmt(tfr(HI), 2) + ",\\ \\text{low } " + fmt(tfr(LO), 2) + ")");
      var mx = 0; [KH, KM, KL].forEach(function (K) { FOC.forEach(function (_, x) { mx = Math.max(mx, sum(grp(K, g, x))); }); });
      var s = '<table class="parbars"><thead><tr><th>سن فرد کانونی</th><th>تعداد و ترکیب پاریته</th><th>۰ / ۱ / ۲+</th><th>کم‌پاریته</th><th>در سناریوی بالا</th></tr></thead><tbody>';
      FOC.forEach(function (f, x) {
        var p = par(grp(KM, g, x)), t = sum(p), ph = par(grp(KH, g, x)), th = sum(ph);
        s += "<tr><td>" + fa(f) + "</td><td>" + parBar(p, mx) + "</td><td>" + p.map(function (v) { return fa(v, 2); }).join(" / ") + "</td><td>" + (t > 1e-6 ? span("c-red", fa(100 * (p[0] + p[1]) / t, 0) + "٪") : "—") + "</td><td>" + (th > 1e-6 ? fa(100 * (ph[0] + ph[1]) / th, 0) + "٪" : "—") + "</td></tr>";
      });
      box.innerHTML = LEG + '<div class="tbl">' + s + "</tbody></table></div>";
      out.innerHTML = "طول نوار = تعداد " + GROUPS[gi][0] + "؛ رنگ‌ها = سهم هر پاریته. لغزنده را به سمت باروری پایین ببر: نوار کوتاه‌تر می‌شود و آبیِ پاریته‌ی ۲+ جایش را به پاریته‌ی ۰ و ۱ می‌دهد." +
        '<div class="w-hint">ستون «کم‌پاریته» سهم پاریته‌ی ۰ یا ۱ است. کسول برای اسلواکی همین را رسم کرده (شکل ۱۸ و ۱۹ مقاله) و می‌بیند حدود ۱۹۹۰ ناگهان بالا رفته.</div>';
    }
    upd();
  };

  /* =========================================================
     اندازه‌ی خواهر و برادری فرد کانونی
     ========================================================= */
  W.sib = function (b) {
    var m = 1;
    var sl = h("div", { class: "sliders" }, [KC.slider("باروری (۰ = سناریوی پایین، ۱ = سناریوی بالا)", 0, 1, .05, 1, function (v) { m = v; upd(); })]);
    var tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(tb); b.appendChild(out);
    function upd() {
      var K = kin(build(blend(m))), KH = kin(build(blend(1)));
      var s = "<table class=\"parbars\"><thead><tr><th>سن فرد کانونی</th><th>اندازه‌ی خانواده</th><th>تک‌فرزند</th><th>دو و بیشتر</th><th>مادر زنده</th></tr></thead><tbody>";
      FOC.slice(0, 4).forEach(function (f, x) {
        var p = K.sib[x], alive = sum(K.d[x]);
        s += "<tr><td>" + fa(f) + "</td><td>" + parBar(p, 1) + "</td><td>" + span("c-red", fa(p[1], 3)) + "</td><td>" + fa(p[2], 3) + "</td><td>" + fa(alive, 3) + "</td></tr>";
      });
      tb.innerHTML = s + "</tbody></table>";
      var r = K.sib[2][1] / KH.sib[2][1];
      out.innerHTML = "پاریته‌ی مادر، زنده یا مرده، همان اندازه‌ی خانواده‌ی فرد کانونی است. از ۳۰ سالگی عدد ثابت می‌ماند، چون مادر دیگر بچه نمی‌آورد. احتمال تک‌فرزند بودن در ۳۰ سالگی " +
        span("c-red", fa(K.sib[2][1], 3)) + " است؛ " + fa(r, 2) + " برابر سناریوی بالا." +
        '<div class="w-hint">ستون «مادر زنده» کم می‌شود اما اندازه‌ی خانواده نه: مادرِ مرده هم حساب است. اگر فقط مادران زنده را بشماریم، در ۴۵ سالگی نیمی از خانواده‌ها گم می‌شوند.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۹
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "در بردار " + KC.tex("\\tilde k") + "ِ کسول با ۵ گروه سنی و ۳ پاریته، خانه‌ی چهارم کدام است؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["سن ۴۵ تا ۵۹، پاریته‌ی ۰", "سن ۱۵ تا ۲۹، پاریته‌ی ۰", "سن ۰ تا ۱۴، پاریته‌ی ۱", "سن ۰ تا ۱۴، پاریته‌ی ۲+"] }]; },
      hint: function () { return "اول همه‌ی حالت‌های یک سن، بعد سن بعدی."; },
      solution: function () { return "سه خانه‌ی اول حالت‌های گروه ۰ تا ۱۴ است؛ خانه‌ی چهارم اولین حالتِ گروه ۱۵ تا ۲۹ یعنی پاریته‌ی ۰."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return KC.tex("k^{\\text{stage}} = (\\mathbf 1_\\omega^{\\mathsf T} \\otimes I_s)\\,\\tilde k") + " به زبان ساده چه می‌کند؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["در هر سن حالت‌ها را جمع می‌کند", "بردار را مرتب می‌کند", "در هر حالت سن‌ها را جمع می‌کند", "توزیع را نرمال می‌کند"] }]; },
      hint: function () { return "خروجی s خانه دارد."; },
      solution: function () { return "در هر حالت (پاریته) همه‌ی سن‌ها را جمع می‌کند؛ نتیجه s عدد است: چند خویشاوند در پاریته‌ی ۰، ۱ و ۲+."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .96, u1: .35, u2: .45 } : { p: rndf(.9, .99, 2), u1: rndf(.2, .5, 2), u2: rndf(.1, .45, 2) }; },
      prompt: function (s) { return "زنی ۱۵ تا ۲۹ ساله با پاریته‌ی ۰ است. احتمال رفتن به پاریته‌ی ۱ برابر " + fa(s.u1) + "، به ۲+ برابر " + fa(s.u2) + " و احتمال زنده ماندن " + fa(s.p) + " است. سهم او در «۳۰ تا ۴۴ ساله، پاریته‌ی ۰» چقدر است؟"; },
      fields: function (s) { return [{ label: "عدد =", answer: s.p * (1 - s.u1 - s.u2), tol: .003 }]; },
      hint: function () { return "اول احتمال ماندن در پاریته‌ی ۰، بعد ضرب در بقا."; },
      solution: function (s) { return KC.tex("\\rw{" + fmt(s.p) + "}\\times(1 - " + fmt(s.u1) + " - " + fmt(s.u2) + ") = \\hl{" + fmt(s.p * (1 - s.u1 - s.u2), 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "چرا " + KC.tex("\\tilde F") + " در مدل سن × پاریته فقط یک سطر غیرصفر دارد؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["چون همه‌ی نوزادان در سن ۰ و پاریته‌ی ۰ به دنیا می‌آیند", "چون فقط زنان ۱۵ تا ۲۹ ساله می‌زایند", "چون بقا به پاریته بستگی ندارد", "چون α = ۰٫۵ است"] }]; },
      hint: function () { return "نوزاد در کدام خانه‌ی k̃ می‌نشیند؟"; },
      solution: function () { return "نوزاد همیشه در خانه‌ی (سن ۰ تا ۱۴، پاریته‌ی ۰) است. ستون‌ها فرق دارند (مادر در هر سن و پاریته)، اما سطر مقصد یکی است."; }
    },
    {
      id: "q5", level: "متوسط",
      prompt: function () { return "شرط اولیه‌ی مادر، " + KC.tex("\\tilde d(0)") + "، چه قید اضافه‌ای دارد؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["باید زیر ۳۰ سال باشد", "باید متأهل باشد", "جمعش باید ۲ باشد", "نمی‌تواند پاریته‌ی ۰ داشته باشد"] }]; },
      hint: function () { return "مادر دست‌کم یک فرزند دارد."; },
      solution: function () { return "مادر نمی‌تواند بی‌فرزند باشد. مقاله پاریته‌ی ۰ را از " + KC.tex("\\tilde\\pi") + " حذف و دوباره نرمال می‌کند؛ در جمعیت نمونه مادر را با پاریته‌ی بعد از تولد فرد کانونی می‌گذاریم."; }
    },
    {
      id: "q6", level: "متوسط", regen: true,
      gen: function (first) { return first ? { a: .3, c: .224 } : { a: rndf(.2, .5, 3), c: rndf(.1, .3, 3) }; },
      prompt: function (s) { return "سهم مادران ۳۰ تا ۴۴ ساله در " + KC.tex("\\pi^{\\text{age}}") + " برابر " + fa(s.a) + " است و یک زن ۳۰ ساله " + fa(s.c) + " دختر ۰ تا ۱۴ ساله دارد. مادران ۱۵ تا ۲۹ ساله دختر قبلی ندارند. " + KC.tex("\\tilde m(0)") + " (خواهران بزرگ‌تر) چقدر است؟"; },
      fields: function (s) { return [{ label: "عدد =", answer: s.a * s.c, tol: .002 }]; },
      hint: function () { return "مخلوط با وزن سن مادر."; },
      solution: function (s) { return KC.tex("\\cl{" + fmt(s.a) + "}\\times\\rw{" + fmt(s.c) + "} = \\hl{" + fmt(s.a * s.c, 3) + "}", true); }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "توزیع اندازه‌ی خانواده‌ی نوه‌های فرد کانونی از کدام می‌آید؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["پاریته‌ی خود فرد کانونی", "پاریته‌ی دختران فرد کانونی، زنده و مرده", "پاریته‌ی دختران زنده‌ی فرد کانونی", "پاریته‌ی مادربزرگ"] }]; },
      hint: function () { return "مادرِ نوه‌ها کیست؟ و اگر مرده باشد؟"; },
      solution: function () { return "مادر نوه‌ها دختر فرد کانونی است. پاریته‌ی او، چه زنده چه مرده، اندازه‌ی خانواده‌ی نوه‌هاست (بخش ۷ مقاله)."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "در مدل سن × وضع زناشویی (هرگز ازدواج‌نکرده، متأهل، مطلقه یا بیوه)، کدام جمله درست است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["U_i مثل پاریته فقط زیر قطر پر دارد", "نوزادان در حالت «متأهل» به دنیا می‌آیند", "حرکت برگشتی (مطلقه به متأهل) ممکن است، اما برگشت به «هرگز ازدواج‌نکرده» نه", "مادر نمی‌تواند هرگز ازدواج‌نکرده باشد"] }]; },
      hint: function () { return "ازدواج دوباره."; },
      solution: function () { return "ازدواج دوباره خانه‌های بالای قطر را پر می‌کند؛ اما هیچ‌کس به «هرگز ازدواج‌نکرده» برنمی‌گردد. نوزادان در حالت «هرگز ازدواج‌نکرده» به دنیا می‌آیند."; }
    }
  ];

  KC.bootLesson("l9", W, QUESTIONS);
})();
