/* ===== درس ۸: مدل دوجنسی — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var ORDER = "abcdghmnpqrstv".split("");
  /* جدول ۱ مقاله: شرط اولیه و یارانه برای هر نوع
     pi: d̃(0) = π̃ ؛ mix: وزن πf یا πf+πm ؛ beta: F̃ روی نوع دیگر ؛ star: F̃* روی نوع دیگر */
  var SPEC = {
    a: { e: 1 }, b: { beta: "a" }, c: { beta: "b" }, d: { pi: 1 },
    g: { mix: "d", w: "fm" }, h: { mix: "g", w: "fm" }, m: { mix: "a", w: "f" }, n: { star: "d" },
    p: { mix: "b", w: "f", beta: "m" }, q: { beta: "n" }, r: { mix: "m", w: "fm" }, s: { mix: "n", w: "fm", star: "g" },
    t: { mix: "p", w: "fm", beta: "r" }, v: { mix: "q", w: "fm", beta: "s" }
  };
  var GROUPS = [["فرزندان", "a"], ["نوه‌ها", "b"], ["والدین", "d"], ["پدربزرگ و مادربزرگ", "g"], ["خواهر و برادر", "mn"], ["فرزندان خواهر و برادر", "pq"], ["عمه، عمو، خاله، دایی", "rs"], ["عموزاده و خاله‌زاده", "tv"]];
  var SF = [.97, .96, .93, .85], SM = [.96, .94, .89, .78], FF = [0, 1.2, .8, 0, 0], FMT = [0, .4, 1.2, .4, 0];
  var FOC = [0, 15, 30, 45, 60], MID = [7.5, 22.5, 37.5, 52.5, 67.5];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function Z(n) { return new Array(n || 10).fill(0); }
  function sum(v) { return KC.sum(v); }
  function sub(v, s) { return s === "f" ? v.slice(0, 5) : v.slice(5); }
  function sq(n) { var M = []; for (var i = 0; i < n; i++) M.push(Z(n)); return M; }

  /* نرخ‌ها: gap = فاصله‌ی بقای مردان (۰ = مثل زنان، ۱ = جمعیت درس)، del = تأخیر پدری (۰ = مثل زنان، ۱ = درس) */
  function rates(o) {
    var sm = SF.map(function (s, i) { return Math.max(0, Math.min(1, s - o.gap * (s - SM[i]))); });
    var fm = FF.map(function (f, i) { return Math.max(0, (1 - o.del) * f + o.del * FMT[i]); });
    return { sf: SF.slice(), sm: o.uf ? SF.slice() : sm, ff: FF.slice(), fm: o.ff ? FF.slice() : fm, al: .5 };
  }
  function model(P) {
    var U = sq(10), F = sq(10), Fs = sq(10), ab = 1 - P.al, i, j;
    for (i = 0; i < 4; i++) { U[i + 1][i] = P.sf[i]; U[6 + i][5 + i] = P.sm[i]; }
    for (j = 0; j < 5; j++) {
      F[0][j] = ab * P.ff[j]; F[0][5 + j] = ab * P.fm[j]; F[5][j] = P.al * P.ff[j]; F[5][5 + j] = P.al * P.fm[j];
      Fs[0][j] = ab * P.ff[j]; Fs[5][j] = P.al * P.ff[j];
    }
    var A = KC.matAdd(U, Fs), w = Z().map(function () { return .1; });
    for (var it = 0; it < 3000; it++) { var n = KC.matVec(A, w), t = sum(n); w = n.map(function (x) { return x / t; }); }
    function pd(f, off) { var b = f.map(function (x, k) { return x * w[off + k]; }), s = sum(b); return b.map(function (x) { return s ? x / s : 0; }); }
    var pf = pd(P.ff, 0), pm = pd(P.fm, 5);
    return { U: U, F: F, Fs: Fs, w: w, pf: pf, pm: pm, P: P };
  }
  function kin(M, male) {
    var K = {}, wf = M.pf, wfm = M.pf.map(function (x, i) { return x + M.pm[i]; });
    function mix(wt, L) { var r = Z(); wt.forEach(function (p, i) { if (p) r = KC.addV(r, L[i].map(function (x) { return p * x; })); }); return r; }
    ORDER.forEach(function (k) {
      var sp = SPEC[k], k0 = sp.pi ? M.pf.concat(M.pm) : sp.mix ? mix(sp.w === "f" ? wf : wfm, K[sp.mix]) : Z(), L = [k0];
      for (var x = 0; x < 4; x++) {
        var b = sp.e ? KC.matVec(M.F, KC.e(10, (male ? 5 : 0) + x)) : sp.beta ? KC.matVec(M.F, K[sp.beta][x]) : sp.star ? KC.matVec(M.Fs, K[sp.star][x]) : Z();
        L.push(KC.addV(KC.matVec(M.U, L[x]), b));
      }
      K[k] = L;
    });
    return K;
  }
  /* مدل یک‌جنسی درس ۴ و ۵ (فقط زنان، نرخ‌های زنان) برای ضرایب GKP */
  var SPEC1 = { a: { e: 1 }, b: { beta: "a" }, c: { beta: "b" }, d: { pi: 1 }, g: { mix: "d" }, h: { mix: "g" }, m: { mix: "a" }, n: { beta: "d" }, p: { mix: "b", beta: "m" }, q: { beta: "n" }, r: { mix: "m" }, s: { mix: "n", beta: "g" }, t: { mix: "p", beta: "r" }, v: { mix: "q", beta: "s" } };
  function oneSex(P) {
    var U = KC.buildU(P.sf), f = P.ff.map(function (x) { return x * (1 - P.al); }), F = [f, Z(5), Z(5), Z(5), Z(5)], K = {};
    var A = U.map(function (r, i) { return i ? r : f; }), w = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var n = KC.matVec(A, w), t = sum(n); w = n.map(function (x) { return x / t; }); }
    var bb = f.map(function (x, i) { return x * w[i]; }), tb = sum(bb), pi = bb.map(function (x) { return x / tb; });
    function mix(L) { var r = Z(5); pi.forEach(function (p, i) { if (p) r = KC.addV(r, L[i].map(function (x) { return p * x; })); }); return r; }
    ORDER.forEach(function (k) {
      var sp = SPEC1[k], L = [sp.pi ? pi.slice() : sp.mix ? mix(K[sp.mix]) : Z(5)];
      for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(U, L[x]), sp.e ? KC.matVec(F, KC.e(5, x)) : sp.beta ? KC.matVec(F, K[sp.beta][x]) : Z(5)));
      K[k] = L;
    });
    return K;
  }
  function gs(K, ks, x, s) { return ks.split("").reduce(function (a, k) { return a + (s ? sum(sub(K[k][x], s)) : sum(K[k][x])); }, 0); }
  function meanAge(p) { return sum(p.map(function (x, i) { return x * MID[i]; })); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function sexSliders(o, upd) {
    var b = h("div", { class: "sliders" }), sl = [
      KC.slider("فاصله‌ی بقای مردان (۰ = مثل زنان، ۱ = جمعیت درس، ۲ = دو برابر)", 0, 2, .05, o.gap, function (v) { o.gap = v; upd(); }),
      KC.slider("تأخیر پدر شدن (۰ = مثل زنان، ۱ = جمعیت درس)", 0, 1.5, .05, o.del, function (v) { o.del = v; upd(); })
    ];
    sl.forEach(function (s) { b.appendChild(s); });
    b.reset = function () { o.gap = 1; o.del = 1; sl[0].setValue(1); sl[1].setValue(1); upd(); };
    return b;
  }
  function resetBtn(sl) { return h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به جمعیت درس", onclick: function () { sl.reset(); } })]); }

  /* =========================================================
     ماتریس‌های بلوکی Ũ، F̃ و F̃*
     ========================================================= */
  W.blocks = function (b) {
    var which = 0, M = model(rates({ gap: 1, del: 1 }));
    var br = btnRow(["Ũ (بقا)", "F̃ (باروری)", "F̃* (غلبه‌ی زن)"], function (k) { which = k; upd(); });
    var tb = h("div", { class: "tbl", style: "direction:ltr" }), out = h("div", { class: "w-out" });
    b.appendChild(br); b.appendChild(tb); b.appendChild(out);
    var lab = ["ز۱", "ز۲", "ز۳", "ز۴", "ز۵", "م۱", "م۲", "م۳", "م۴", "م۵"];
    function upd() {
      br.pick(which);
      var A = [M.U, M.F, M.Fs][which];
      var s = '<table class="blockmat"><thead><tr><th class="corner">به ↓ / از ←</th>';
      lab.forEach(function (l, j) { s += "<th" + (j === 5 ? ' class="bsep"' : "") + ">" + l + "</th>"; });
      s += "</tr></thead><tbody>";
      for (var i = 0; i < 10; i++) {
        s += "<tr" + (i === 5 ? ' class="bsep"' : "") + "><th>" + lab[i] + "</th>";
        for (var j = 0; j < 10; j++) {
          var blk = (i < 5 ? 0 : 2) + (j < 5 ? 0 : 1), zeroBlk = (which === 0 && (blk === 1 || blk === 2)) || (which === 2 && (blk === 1 || blk === 3));
          var cls = [zeroBlk ? "zb" : which === 0 ? "ub" : "fb"]; if (j === 5) cls.push("bsep");
          s += '<td class="' + cls.join(" ") + '">' + (A[i][j] ? fa(A[i][j], 2) : "·") + "</td>";
        }
        s += "</tr>";
      }
      tb.innerHTML = s + "</tbody></table>";
      var txt = [
        "سطر = گروه سنی بعد، ستون = گروه سنی الان. ز = زن، م = مرد. بلوک بالا چپ " + KC.tex("U_f") + " و بلوک پایین راست " + KC.tex("U_m") + " است. دو بلوک " + span("c-orange", "نارنجی") + " صفرند: کسی جنسش را عوض نمی‌کند.",
        "سطر ز۱ دختران تازه و سطر م۱ پسران تازه‌اند. ستون‌های ز از مادرها و ستون‌های م از پدرها. هر عدد = باروری × ۰٫۵. مثلاً مرد ۳۰ تا ۴۴ ساله ۱٫۲ × ۰٫۵ = ۰٫۶ دختر و ۰٫۶ پسر می‌آورد. برای فرزندان، نوه‌ها و هر کسی که «تنها» بچه‌دار می‌شود.",
        "ستون‌های مردان " + span("c-orange", "صفر") + " شده‌اند. تولدهای یک زوج فقط یک بار، از طرف مادر، شمرده می‌شود. فقط برای خواهر و برادر کوچک‌تر " + KC.tex("(\\tilde n = \\tilde F^{*}\\tilde d)") + " و عمه/عمو/خاله/دایی کوچک‌تر " + KC.tex("(\\tilde s:\\ \\tilde F^{*}\\tilde g)") + "، و برای جمعیت پایدار " + KC.tex("\\tilde A = \\tilde U + \\tilde F^{*}") + "."
      ][which];
      out.innerHTML = txt;
    }
    upd();
  };

  /* =========================================================
     سن مادر و سن پدر: πf و πm
     ========================================================= */
  W.pi8 = function (b) {
    var o = { gap: 1, del: 1 }, sl = sexSliders(o, upd);
    var line = h("div", { class: "eqline" }), line2 = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(tb); b.appendChild(line); b.appendChild(line2); b.appendChild(out); b.appendChild(resetBtn(sl));
    function vt(v, d) { return "(" + v.map(function (x) { return fmt(x, d); }).join(",\\ ") + ")"; }
    function upd() {
      var M = model(rates(o)), K = kin(M), P = M.P;
      tb.innerHTML = "<table><thead><tr><th></th>" + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "<th>میانگین سن</th></tr></thead><tbody>" +
        "<tr><td>باروری مردان Fm</td>" + P.fm.map(function (x) { return "<td>" + fa(x, 2) + "</td>"; }).join("") + "<td>TFR " + fa(sum(P.fm), 2) + "</td></tr>" +
        "<tr><td>بقای مردان (به گروه بعد)</td>" + P.sm.map(function (x) { return "<td>" + fa(x, 2) + "</td>"; }).join("") + "<td>—</td><td></td></tr>" +
        '<tr class="selrow"><td>' + span("c-green", "πf سن مادر") + "</td>" + M.pf.map(function (x) { return "<td>" + fa(x, 3) + "</td>"; }).join("") + "<td>" + fa(meanAge(M.pf), 1) + "</td></tr>" +
        '<tr class="selrow"><td>' + span("c-green", "πm سن پدر") + "</td>" + M.pm.map(function (x) { return "<td>" + fa(x, 3) + "</td>"; }).join("") + "<td>" + fa(meanAge(M.pm), 1) + "</td></tr></tbody></table>";
      var d15 = sub(K.d[1], "m"), f15 = sub(K.d[1], "f");
      line.innerHTML = KC.tex("\\hl{d_m(15)} = \\rw{U_m}\\,\\cl{\\pi_m} = " + vt(d15, 3) + ",\\quad \\text{sum} = \\hl{" + fmt(sum(d15), 3) + "}");
      var fx = [1, 2, 3].map(function (x) { return sum(sub(K.d[x], "m")) / sum(sub(K.d[x], "f")); });
      line2.innerHTML = KC.tex("\\text{mother: } " + fmt(sum(f15), 3) + "\\qquad \\frac{\\text{fathers}}{\\text{mothers}}:\\ 15 \\to " + fmt(fx[0], 2) + ",\\ 30 \\to " + fmt(fx[1], 2) + ",\\ 45 \\to " + fmt(fx[2], 2));
      out.innerHTML = "پدر به طور میانگین " + span("c-red", fa(meanAge(M.pm) - meanAge(M.pf), 1) + " سال") + " بزرگ‌تر از مادر است. " +
        '<div class="w-hint">لغزنده‌ی اول را صفر کن: نسبت پدر به مادر هنوز کمتر از ۱ است؛ چون پدر بزرگ‌تر است. حالا لغزنده‌ی دوم را هم صفر کن: نسبت ۱ می‌شود. دو دلیل جدا: سن و مرگ.</div>';
    }
    upd();
  };

  /* =========================================================
     خویشاوندان زن و مرد و نسبت جنسی
     ========================================================= */
  W.sexkin = function (b) {
    var o = { gap: 1, del: 1 }, gi = 2, male = false, sl = sexSliders(o, upd);
    var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var fr = btnRow(["فرد کانونی زن", "فرد کانونی مرد"], function (k) { male = !!k; upd(); });
    var tb = h("div", { class: "tbl" }), bars = h("div"), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(fr); b.appendChild(gr); b.appendChild(tb); b.appendChild(bars); b.appendChild(out); b.appendChild(resetBtn(sl));
    function upd() {
      gr.pick(gi); fr.pick(male ? 1 : 0);
      var M = model(rates(o)), K = kin(M, male), G = GROUPS[gi][1];
      var s = "<table><thead><tr><th>سن فرد کانونی</th><th>زن</th><th>مرد</th><th>جمع</th><th>نسبت جنسی (مرد/زن)</th></tr></thead><tbody>";
      var rs = [];
      FOC.forEach(function (age, x) {
        var f = gs(K, G, x, "f"), m = gs(K, G, x, "m"), r = f > 1e-6 ? m / f : NaN; rs.push(r);
        s += "<tr><td>" + fa(age) + "</td><td>" + fa(f, 3) + "</td><td>" + fa(m, 3) + "</td><td>" + fa(f + m, 3) + "</td><td>" + (isFinite(r) ? span(r < .95 ? "c-red" : "", fa(r, 2)) : "—") + "</td></tr>";
      });
      tb.innerHTML = s + "</tbody></table>";
      var ok = rs.filter(isFinite), last = ok.length ? ok[ok.length - 1] : NaN, first = ok.length ? ok[0] : NaN;
      out.innerHTML = GROUPS[gi][0] + "ِ فرد کانونی " + (male ? "مرد" : "زن") + ": " + (ok.length ? "نسبت جنسی از " + fa(first, 2) + " به " + span("c-red", fa(last, 2)) + " می‌رسد." : "در این سنین صفر است.") +
        '<div class="w-hint">اجداد (والدین، پدربزرگ و مادربزرگ) نسبت جنسی تند می‌افتد؛ نوادگان (فرزندان، نوه‌ها) کند. فرد کانونی مرد را هم امتحان کن: فقط فرزندان و نوه‌ها عوض می‌شوند، چون اجداد و خواهر و برادرها به جنس فرد کانونی ربطی ندارند.</div>';
    }
    upd();
  };

  /* =========================================================
     چهار تقریب و ضرایب GKP
     ========================================================= */
  W.models = function (b) {
    var o = { gap: 1, del: 1 }, xi = 4, sl = sexSliders(o, upd);
    var ar = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(ar); b.appendChild(tb); b.appendChild(out); b.appendChild(resetBtn(sl));
    var GKP = { a: 2, b: 4, d: 2, g: 4, mn: 2, pq: 4, rs: 4, tv: 8 };
    function upd() {
      ar.pick(xi);
      var R = rates(o), K1 = oneSex(R), Ks = [kin(model(R)), kin(model(Object.assign({}, R, { fm: R.ff }))), kin(model(Object.assign({}, R, { sm: R.sf }))), kin(model(Object.assign({}, R, { fm: R.ff, sm: R.sf })))];
      var s = "<table><thead><tr><th>خویشاوند</th><th>مدل ۱ (کامل)</th><th>مدل ۲ (Ff)</th><th>مدل ۳ (Uf)</th><th>مدل ۴ (بی‌جنسیت)</th><th>GKP: یک‌جنسی × ضریب</th><th>خطای مدل ۴</th></tr></thead><tbody>";
      var worst = 0, wn = "";
      GROUPS.forEach(function (g) {
        var v = Ks.map(function (K) { return gs(K, g[1], xi); });
        var os = gs(K1, g[1], xi), err = v[3] - v[0];
        if (Math.abs(err) > Math.abs(worst)) { worst = err; wn = g[0]; }
        s += "<tr><td>" + g[0] + "</td>" + v.map(function (x, k) { return "<td" + (k === 0 ? ' class="c-red"' : "") + ">" + fa(x, 2) + "</td>"; }).join("") +
          "<td>" + fa(os, 3) + " × " + fa(GKP[g[1]]) + " = " + fa(os * GKP[g[1]], 2) + "</td><td>" + (Math.abs(err) < .005 ? "۰" : span(err > 0 ? "c-orange" : "c-blue", (err > 0 ? "+" : "−") + fa(Math.abs(err), 2))) + "</td></tr>";
      });
      tb.innerHTML = s + "</tbody></table>";
      out.innerHTML = "بیشترین خطای مدل ۴ در این سن: " + (wn ? span("c-red", wn + " (" + (worst > 0 ? "+" : "−") + fa(Math.abs(worst), 2) + ")") : "ندارد") + ". " +
        span("c-orange", "نارنجی") + " = بیش‌برآورد، " + span("c-blue", "آبی") + " = کم‌برآورد." +
        '<div class="w-hint">مدل ۲ فقط باروری مردان را عوض می‌کند و مدل ۳ فقط مرگ آن‌ها را. هر کدام که به مدل ۱ نزدیک‌تر است، یعنی آن عامل خطای کمتری می‌سازد. ستون GKP همیشه دقیقاً با مدل ۴ برابر است.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۸
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "در مدل دوجنسی، دو بلوک کنار قطر " + KC.tex("\\tilde U") + " چرا صفرند؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["چون مردان نمی‌میرند", "چون هیچ‌کس جنسش را عوض نمی‌کند", "چون α = ۰٫۵ است", "چون فقط زنان بچه‌دار می‌شوند"] }]; },
      hint: function () { return "Ũ فقط پیر شدن و زنده ماندن است."; },
      solution: function () { return "بلوک بالا راست یعنی «مرد امروز، زن ۱۵ سال بعد» و بلوک پایین چپ برعکس. چنین حرکتی نداریم."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "یارانه‌ی خواهر و برادر کوچک‌تر " + KC.tex("\\tilde n") + " با کدام ماتریس ساخته می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 2, options: [KC.tex("\\tilde F\\,\\tilde d"), KC.tex("\\tilde F\\,\\tilde a"), KC.tex("\\tilde F^{*}\\tilde d"), KC.tex("\\tilde U\\,\\tilde d")] }]; },
      hint: function () { return "مادر و پدر با هم بچه‌دار می‌شوند."; },
      solution: function () { return "با " + KC.tex("\\tilde F^{*}") + "؛ اگر " + KC.tex("\\tilde F") + " بزنیم، هر خواهر یک بار از راه مادر و یک بار از راه پدر شمرده می‌شود."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: [.211, .606, .183], s: [.94, .89, .78] } : { p: (function () { var a = rndf(.1, .4, 3), c = rndf(.05, .3, 3); return [a, KC.round(1 - a - c, 3), c]; })(), s: [rndf(.9, .97, 2), rndf(.82, .93, 2), rndf(.7, .85, 2)] }; },
      prompt: function (s) { return "سن پدر هنگام تولد: " + KC.tex("\\pi_m = (0,\\ " + s.p.join(",\\ ") + ",\\ 0)") + ". احتمال زنده ماندن مردان از گروه ۲، ۳ و ۴ به گروه بعد " + s.s.map(function (x) { return fa(x); }).join("، ") + " است. احتمال زنده بودن پدر وقتی فرد کانونی ۱۵ ساله است؟"; },
      fields: function (s) { return [{ label: "احتمال =", answer: s.p[0] * s.s[0] + s.p[1] * s.s[1] + s.p[2] * s.s[2], tol: .003 }]; },
      hint: function () { return "هر سن پدر در احتمال زنده ماندن همان سن ضرب می‌شود؛ بعد جمع."; },
      solution: function (s) { var v = s.p[0] * s.s[0] + s.p[1] * s.s[1] + s.p[2] * s.s[2]; return KC.tex(s.p.map(function (p, i) { return fmt(p) + "\\times" + fmt(s.s[i]); }).join(" + ") + " = \\hl{" + fmt(v, 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "شرط اولیه‌ی خواهر و برادر بزرگ‌تر، " + KC.tex("\\tilde m(0)") + "، با کدام وزن ساخته می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 0, options: [KC.tex("\\pi_f"), KC.tex("\\pi_m"), KC.tex("\\pi_f + \\pi_m"), KC.tex("\\tfrac12(\\pi_f + \\pi_m)")] }]; },
      hint: function () { return "همه‌ی خواهر و برادرها یک مادر دارند."; },
      solution: function () { return KC.tex("\\tilde m(0) = \\sum_i \\pi_f(i)\\,\\tilde a(i)", true) + "فقط از طرف مادر؛ با " + KC.tex("\\pi_m") + " هم، هر خواهر دو بار شمرده می‌شد."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { g: .91 } : { g: rndf(.5, 1.4, 2) }; },
      prompt: function (s) { return "مدل یک‌جنسی می‌گوید فرد کانونی هنگام تولد " + fa(s.g) + " مادربزرگ مادری دارد. ضریب GKP برای همه‌ی پدربزرگ‌ها و مادربزرگ‌ها چه عددی می‌دهد؟"; },
      fields: function (s) { return [{ label: "تعداد =", answer: 4 * s.g, tol: .01 }]; },
      hint: function () { return "مادربزرگ‌ها × ۴."; },
      solution: function (s) { return KC.tex(fmt(s.g) + "\\times 4 = \\hl{" + fmt(4 * s.g, 2) + "}", true) + "این عدد مدل ۴ است، نه مدل کامل. در جمعیت درس مدل کامل ۳٫۰۵ می‌دهد و GKP ۳٫۶۴."; }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "در مقاله، نسبت جنسی کدام خویشاوندان با سن فرد کانونی تندتر کم می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["فرزندان و نوه‌ها", "والدین و پدربزرگ‌ها و مادربزرگ‌ها", "فرزندان خواهر و برادر", "همه یکسان"] }]; },
      hint: function () { return "فرق مرگ زن و مرد کجا بیشتر است؟"; },
      solution: function () { return "اجداد پیرترند و فرق مرگ زن و مرد در سنین بالا بیشتر است. نوادگان جوان‌اند و نسبتشان کم عوض می‌شود."; }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "پژوهشگری بقای زن و مرد را دارد اما باروری مردان را ندارد. کدام مدل را به کار ببرد و برای کدام خویشاوند فرد کانونی زن خطایش صفر است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["مدل ۳؛ نوه‌ها", "مدل ۴؛ همه", "مدل ۲؛ خواهر و برادر", "مدل ۲؛ پدربزرگ‌ها"] }]; },
      hint: function () { return "کدام خویشاوند اصلاً به باروری مردان وابسته نیست؟"; },
      solution: function () { return "مدل ۲ (Ff برای هر دو جنس). خواهر و برادر با " + KC.tex("\\tilde F^{*}") + " از مادر ساخته می‌شوند و باروری مردان در آن نیست؛ فرزندان فرد کانونی زن هم همین‌طور. اما سن پدر (πm) و هر چه از آن می‌آید خطا دارد."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "کدام جمله درباره‌ی ضرایب GKP درست است؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["همیشه با مدل کامل برابرند.", "نسبت جنسی خویشاوندان را می‌دهند.", "فقط برای سنگال کار می‌کنند.", "دقیقاً عددهای مدل ۴ را می‌دهند و شیوع جنسی را نمی‌توانند بدهند."] }]; },
      hint: function () { return "بخش ۵.۲ مقاله."; },
      solution: function () { return "کسول نشان می‌دهد GKP دقیقاً مدل ۴ است. پس خطای GKP همان خطای مدل ۴ است و چون فقط یک عدد کل می‌دهد، نسبت جنسی یا شیوع جنسی از آن درنمی‌آید."; }
    }
  ];

  KC.bootLesson("l8", W, QUESTIONS);
})();
