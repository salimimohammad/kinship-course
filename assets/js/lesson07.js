/* ===== درس ۷: نرخ‌های متغیر در زمان — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var SPEC = {
    a: { e: 1 }, b: { beta: "a" }, c: { beta: "b" }, d: { pi: 1 }, g: { mix: "d" }, h: { mix: "g" },
    m: { mix: "a" }, n: { beta: "d" }, p: { mix: "b", beta: "m" }, q: { beta: "n" },
    r: { mix: "m" }, s: { mix: "n", beta: "g" }, t: { mix: "p", beta: "r" }, v: { mix: "q", beta: "s" }
  };
  var ORDER = "abcdghmnpqrstv".split("");
  var GROUPS = [["دختران", "a"], ["مادر", "d"], ["مادربزرگ", "g"], ["خواهران", "mn"], ["خاله‌ها", "rs"], ["دخترخاله‌ها", "tv"], ["نوه‌ها", "b"]];
  var OLD = { f2: 1.0, f3: .7, s: [.9, .9, .85, .75] };
  var BEST = [.98, .98, .96, .9];
  var FOC = [0, 15, 30, 45, 60];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function box() { return h("div"); }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function zeros() { return [0, 0, 0, 0, 0]; }
  function tot(v) { return KC.sum(v); }
  function mats(r) {
    var U = [zeros(), [r.s[0], 0, 0, 0, 0], [0, r.s[1], 0, 0, 0], [0, 0, r.s[2], 0, 0], [0, 0, 0, r.s[3], 0]];
    return { U: U, F: [[0, r.f2, r.f3, 0, 0], zeros(), zeros(), zeros(), zeros()] };
  }
  function stable(M) {
    var A = M.U.map(function (r, i) { return i ? r : M.F[0]; }), v = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var w = KC.matVec(A, v), s = KC.sum(w); v = w.map(function (x) { return x / s; }); }
    return v;
  }
  function piOf(F, z) { var b = F[0].map(function (f, i) { return f * z[i]; }), t = KC.sum(b); return b.map(function (x) { return t ? x / t : 0; }); }
  function mix(pi, L) { var r = zeros(); pi.forEach(function (w, i) { if (w) r = KC.addV(r, L[i].map(function (x) { return w * x; })); }); return r; }
  function invariant(M, P) {
    var K = {};
    ORDER.forEach(function (k) {
      var sp = SPEC[k], k0 = sp.pi ? P.slice() : sp.mix ? mix(P, K[sp.mix]) : zeros(), L = [k0];
      for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(M.U, L[x]), sp.e ? KC.matVec(M.F, KC.e(5, x)) : sp.beta ? KC.matVec(M.F, K[sp.beta][x]) : zeros()));
      K[k] = L;
    });
    return K;
  }
  /* مدل نرخ متغیر: نرخ قدیم تا زمان ۰ (شرط مرزی)، نرخ جدید از زمان ۰ */
  function run(NEW, T) {
    var M0 = mats(OLD), w = stable(M0), MN = mats(NEW);
    var KT = [invariant(M0, piOf(M0.F, w))], z = [w], P = [], UK = [null], BE = [null];
    for (var t = 0; t < T - 1; t++) {
      P[t] = piOf(MN.F, z[t]);
      z.push(KC.matVec(MN.U.map(function (r, i) { return i ? r : MN.F[0]; }), z[t]));
      var Kn = {}, uk = {}, be = {};
      ORDER.forEach(function (k) {
        var sp = SPEC[k], k0 = sp.pi ? P[t].slice() : sp.mix ? mix(P[t], KT[t][sp.mix]) : zeros(), L = [k0], UL = [null], BL = [null];
        for (var x = 0; x < 4; x++) {
          var u = KC.matVec(MN.U, KT[t][k][x]), b = sp.e ? KC.matVec(MN.F, KC.e(5, x)) : sp.beta ? KC.matVec(MN.F, KT[t][sp.beta][x]) : zeros();
          UL.push(u); BL.push(b); L.push(KC.addV(u, b));
        }
        Kn[k] = L; uk[k] = UL; be[k] = BL;
      });
      KT.push(Kn); UK.push(uk); BE.push(be);
    }
    return { KT: KT, z: z, P: P, UK: UK, BE: BE, STAB: invariant(MN, piOf(MN.F, stable(MN))), OLDK: KT[0] };
  }
  function gsum(K, ks, x) { return ks.split("").reduce(function (a, k) { return a + tot(K[k][x]); }, 0); }
  function newRates(q) { return { f2: q.f2, f3: q.f3, s: OLD.s.map(function (s, i) { return s + q.imp * (BEST[i] - s); }) }; }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function scenario(q, upd) {
    var b = h("div", { class: "sliders" }), sl = [
      KC.slider("باروری جدید ۱۵ تا ۲۹ ساله‌ها (قدیم ۱٫۰)", 0, 1.5, .01, q.f2, function (v) { q.f2 = v; upd(); }),
      KC.slider("باروری جدید ۳۰ تا ۴۴ ساله‌ها (قدیم ۰٫۷)", 0, 1.5, .01, q.f3, function (v) { q.f3 = v; upd(); }),
      KC.slider("بهبود احتمال زنده ماندن (۰ = قدیم، ۱ = جدید درس)", 0, 1, .01, q.imp, function (v) { q.imp = v; upd(); })
    ];
    sl.forEach(function (s) { b.appendChild(s); });
    b.reset = function () { q.f2 = .5; q.f3 = .3; q.imp = 1; sl[0].setValue(.5); sl[1].setValue(.3); sl[2].setValue(1); upd(); };
    return b;
  }
  function resetBtn(sl) { return h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به سناریوی درس", onclick: function () { sl.reset(); } })]); }

  /* =========================================================
     جدول سن × زمان (لکسیس)
     ========================================================= */
  function gridWidget(defMode, defG) {
    return function (b) {
      var q = { f2: .5, f3: .3, imp: 1 }, T = 9, gi = defG, mode = defMode, sx = 4, st = 2;
      var sl = scenario(q, upd);
      var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
      var mr = btnRow(["حرکت یک خانه (مورب)", "نگاه دوره (ستون)", "نگاه نسل (مورب)", "نگاه سن (سطر)"], function (k) { mode = k; upd(); });
      var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
      b.appendChild(sl); b.appendChild(gr); b.appendChild(mr);
      b.appendChild(h("div", { class: "w-cap", text: "روی یک خانه بزن. سطر = سن فرد کانونی، ستون = زمان (هر ستون ۱۵ سال)." }));
      b.appendChild(tb); b.appendChild(line); b.appendChild(out); b.appendChild(resetBtn(sl));
      tb.addEventListener("click", function (ev) { var c = ev.target.closest("td[data-x]"); if (c) { sx = +c.getAttribute("data-x"); st = +c.getAttribute("data-t"); upd(); } });
      function inMode(x, t) {
        if (mode === 1) return t === st;
        if (mode === 3) return x === sx;
        if (mode === 2) return x - t === sx - st;
        return false;
      }
      function upd() {
        gr.pick(gi); mr.pick(mode);
        var R = run(newRates(q), T), G = GROUPS[gi][1];
        var s = '<table class="lexis"><thead><tr><th class="corner">سن ↓ / زمان ←</th>';
        for (var t = 0; t < T; t++) s += "<th" + (t === 0 ? ' class="bd"' : "") + ">" + fa(t) + "</th>";
        s += '<th class="stab">ثابت، نرخ جدید</th></tr></thead><tbody>';
        for (var x = 0; x < 5; x++) {
          s += "<tr><th>" + fa(FOC[x]) + "</th>";
          for (t = 0; t < T; t++) {
            var cls = [];
            if (t === 0 || x === 0) cls.push("bd");
            if (inMode(x, t)) cls.push("band");
            if (mode === 0 && x === sx - 1 && t === st - 1) cls.push("prev");
            if (x === sx && t === st) cls.push("sel");
            s += '<td data-x="' + x + '" data-t="' + t + '" class="' + cls.join(" ") + '">' + fa(gsum(R.KT[t], G, x), 2) + "</td>";
          }
          s += '<td class="stab">' + fa(gsum(R.STAB, G, x), 2) + "</td></tr>";
        }
        tb.innerHTML = s + "</tbody></table>";
        var val = gsum(R.KT[st], G, sx), nm = GROUPS[gi][0];
        if (st === 0) {
          line.innerHTML = KC.tex("\\htmlClass{c-orange}{k(" + FOC[sx] + ",\\ 0)} = " + fmt(val, 3));
          out.innerHTML = span("c-orange", "مرز زمان ۰") + ": این ستون از مدل نرخ ثابت با نرخ‌های قدیم (درس ۴ و ۵) پر می‌شود.";
        } else if (sx === 0) {
          line.innerHTML = KC.tex("\\htmlClass{c-orange}{k(0,\\ " + st + ")} = " + fmt(val, 3));
          out.innerHTML = span("c-orange", "مرز سن ۰") + ": یا صفر (نوادگان، کوچک‌ترها)، یا مخلوط با " + KC.tex("\\pi(" + (st - 1) + ")") + "؛ مثلاً مادر: " + KC.tex("d(0,\\ t+1) = \\pi(t)") + ".";
        } else {
          var u = G.split("").reduce(function (a, k) { return a + tot(R.UK[st][k][sx]); }, 0), be = G.split("").reduce(function (a, k) { return a + tot(R.BE[st][k][sx]); }, 0);
          line.innerHTML = KC.tex("\\hl{k(" + FOC[sx] + ",\\ " + st + ")} = \\rw{U_{" + (st - 1) + "}\\,k(" + FOC[sx - 1] + ",\\ " + (st - 1) + ")} + \\cl{\\beta(" + FOC[sx - 1] + ",\\ " + (st - 1) + ")} = \\rw{" + fmt(u, 3) + "} + \\cl{" + fmt(be, 3) + "} = \\hl{" + fmt(val, 3) + "}");
          out.innerHTML = "خانه‌ی قرمز از خانه‌ی " + span("c-blue", "آبی") + " (یک سطر بالاتر، یک ستون عقب‌تر) ساخته می‌شود: " + nm + " ۱۵ سال پیر می‌شوند با احتمال زنده ماندن زمان " + fa(st - 1) + "، و یارانه‌ی همان زمان اضافه می‌شود.";
        }
        if (mode === 1) out.innerHTML += '<div class="w-hint">ستون رنگی = نگاه دوره: پیمایشی در زمان ' + fa(st) + " که زنان همه‌ی سنین را می‌پرسد.</div>";
        if (mode === 2) out.innerHTML += '<div class="w-hint">مورب رنگی = نگاه نسل: یک فرد کانونی واقعی که هر ۱۵ سال یک سطر پایین و یک ستون جلو می‌رود.</div>';
        if (mode === 3) out.innerHTML += '<div class="w-hint">سطر رنگی = نگاه سن: زنان ' + fa(FOC[sx]) + " ساله از زمانی به زمان دیگر.</div>";
        out.innerHTML += '<div class="w-hint">ستون آخر: مدل نرخ ثابت با نرخ‌های جدید. ببین هر سطر بعد از چند ستون به آن می‌رسد.</div>';
      }
      upd();
    };
  }
  W.grid = gridWidget(0, 0);
  W.views = gridWidget(1, 3);

  /* =========================================================
     π(t) از جمعیت واقعی
     ========================================================= */
  W.pi7 = function (b) {
    var q = { f2: .5, f3: .3, imp: 1 }, t = 0, T = 9;
    var sl = scenario(q, upd);
    var tr = btnRow([0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return "زمان " + fa(k); }), function (k) { t = k; upd(); });
    var line = h("div", { class: "eqline" }), line2 = h("div", { class: "eqline" }), bars = box(), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(tr); b.appendChild(line); b.appendChild(line2);
    b.appendChild(h("div", { class: "w-row" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "هرم سنی جمعیت واقعی z(t) (سهم هر گروه)" }), bars]), h("div", { class: "w-col grow" }, [tb])]));
    b.appendChild(out); b.appendChild(resetBtn(sl));
    var B = new KC.Bars(bars, KC.ages, { pct: true });
    function vtex(v, d) { return "(" + v.map(function (x) { return fmt(x, d); }).join(",\\ ") + ")"; }
    function upd() {
      tr.pick(t);
      var NR = newRates(q), R = run(NR, T), z = R.z[t], sz = KC.sum(z), zn = z.map(function (x) { return x / sz; }), pi = R.P[t];
      line.innerHTML = KC.tex("z(" + t + ") = " + vtex(zn, 3) + (t === 0 ? "\\quad(\\text{old stable})" : ""));
      line2.innerHTML = KC.tex("F_" + t + "(1,:)^{\\mathsf T}\\circ z(" + t + ") \\Rightarrow \\cl{\\pi(" + t + ")} = " + vtex(pi, 3));
      B.set(zn, .4);
      tb.innerHTML = "<table><thead><tr><th>زمان</th><th>سهم مادران ۱۵ تا ۲۹</th><th>سهم مادران ۳۰ تا ۴۴</th></tr></thead><tbody>" +
        R.P.slice(0, 8).map(function (p, k) { return "<tr" + (k === t ? ' class="selrow"' : "") + "><td>" + fa(k) + "</td><td>" + fa(p[1], 3) + "</td><td>" + fa(p[2], 3) + "</td></tr>"; }).join("") +
        '<tr><td>پایدار جدید</td><td colspan="2">' + fa(piOf(mats(NR).F, stable(mats(NR)))[1], 3) + " و " + fa(piOf(mats(NR).F, stable(mats(NR)))[2], 3) + "</td></tr></tbody></table>";
      out.innerHTML = "π از زایمان‌های امسال ساخته می‌شود: باروری هر گروه ضرب در تعداد زنان آن گروه در جمعیت واقعی. هرم سنی بعد از تغییر نرخ‌ها نوسان می‌کند (درس ۳)، پس سن مادران هم بالا و پایین می‌رود تا کم‌کم به π پایدار جدید برسد.";
    }
    upd();
  };

  /* =========================================================
     تأخیر شبکه: نرخ متغیر در برابر نرخ ثابت
     ========================================================= */
  W.lag = function (b) {
    var q = { f2: .5, f3: .3, imp: 1 }, gi = 3, xi = 4, T = 13;
    var sl = scenario(q, upd);
    var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var ar = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { xi = k; upd(); });
    var chart = box(), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(gr); b.appendChild(ar); b.appendChild(chart); b.appendChild(out); b.appendChild(resetBtn(sl));
    function upd() {
      gr.pick(gi); ar.pick(xi);
      var R = run(newRates(q), T), G = GROUPS[gi][1];
      var tv = R.KT.map(function (K) { return gsum(K, G, xi); }), st = gsum(R.STAB, G, xi), old = gsum(R.OLDK, G, xi);
      var mx = Math.max.apply(null, tv.concat([st, old, .1])) * 1.15, Wd = 520, Ht = 220, L = 40, Bt = 30;
      function X(t) { return L + t * (Wd - L - 10) / (T - 1); }
      function Y(v) { return Ht - Bt - v / mx * (Ht - Bt - 10); }
      var svg = '<svg viewBox="0 0 ' + Wd + " " + Ht + '" class="lagchart" role="img" aria-label="نمودار تعداد خویشاوند در طول زمان">';
      [0, .5, 1].forEach(function (f) { var v = mx * f / 1.15; svg += '<line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="grid"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" class="ax" text-anchor="end">' + fmt(v, 2) + "</text>"; });
      for (var t = 0; t < T; t++) svg += '<text x="' + X(t) + '" y="' + (Ht - 10) + '" class="ax" text-anchor="middle">' + t + "</text>";
      svg += '<line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + Y(st) + '" y2="' + Y(st) + '" class="ref-new"/>';
      svg += '<line x1="' + L + '" x2="' + (Wd - 10) + '" y1="' + Y(old) + '" y2="' + Y(old) + '" class="ref-old"/>';
      svg += '<polyline points="' + tv.map(function (v, t) { return X(t) + "," + Y(v); }).join(" ") + '" class="tvline"/>';
      tv.forEach(function (v, t) { svg += '<circle cx="' + X(t) + '" cy="' + Y(v) + '" r="3.5" class="tvdot"/>'; });
      chart.innerHTML = svg + "</svg>" + '<div class="legend lag-legend"><span><i class="sw r"></i> نرخ متغیر (درس ۷)</span><span><i class="sw b"></i> ثابت با نرخ جدید</span><span><i class="sw k"></i> ثابت با نرخ قدیم</span></div>';
      var hit = -1; for (t = 0; t < T; t++) { var ok = true; for (var u = t; u < T; u++) if (Math.abs(tv[u] - st) > .03 * Math.max(st, .05)) ok = false; if (ok) { hit = t; break; } }
      out.innerHTML = "محور افقی: زمان (هر واحد ۱۵ سال بعد از تغییر نرخ‌ها). " + GROUPS[gi][0] + "ِ فرد کانونی " + fa(FOC[xi]) + " ساله " +
        (hit >= 0 ? "بعد از حدود " + span("c-red", fa(hit) + " دوره (" + fa(15 * hit) + " سال)") + " به مقدار مدل ثابتِ نرخ جدید می‌رسد." : "در این بازه هنوز به مقدار مدل ثابتِ نرخ جدید نرسیده است.") +
        '<div class="w-hint">در زمان ۱، ۲ و ۳ فاصله‌ی خط قرمز و آبی خطای مدل نرخ ثابت با نرخ‌های امروز است. خویشاوندان مسن‌ترها و دخترخاله‌ها دیرتر از همه می‌رسند.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۷
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "در مدل نرخ متغیر، " + KC.tex("k(x+1,\\ t+1)") + " با کدام ماتریس بقا ساخته می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 0, options: [KC.tex("U_t"), KC.tex("U_{t+1}"), KC.tex("U_x"), "میانگین همه‌ی U ها"] }]; },
      hint: function () { return "حرکت از زمان t شروع می‌شود."; },
      solution: function () { return KC.tex("k(x+1,\\ t+1) = U_t\\,k(x,\\ t) + \\beta(x,\\ t)", true) + "نرخ‌های زمانِ شروع حرکت به کار می‌رود."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "در جدول سن × زمان، نگاه <b>نسل</b> کدام برش است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["یک ستون", "یک سطر", "یک مورب", "کل جدول"] }]; },
      hint: function () { return "یک فرد واقعی هم پیر می‌شود و هم زمان برایش جلو می‌رود."; },
      solution: function () { return "مورب: هر ۱۵ سال یک سطر پایین و یک ستون جلو. ستون = دوره، سطر = سن."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { a: .7, b: .9, s: .98 } : { a: rndf(.3, 1, 2), b: rndf(.3, 1, 2), s: rndf(.9, .99, 2) }; },
      prompt: function (s) { return "زن ۴۵ ساله در زمان ۰ دختران " + KC.tex("a(45,0) = (" + fmt(s.a) + ",\\ " + fmt(s.b) + ",\\ 0,\\ 0,\\ 0)") + " دارد. احتمال زنده ماندن جدید برای دو گروه اول " + fa(s.s) + " است و زن ۴۵ تا ۵۹ ساله نمی‌زاید. جمع " + KC.tex("a(60,1)") + " چقدر است؟"; },
      fields: function (s) { return [{ label: "جمع =", answer: s.s * (s.a + s.b), tol: .003 }]; },
      hint: function () { return "فقط بخش آبی: هر خانه یک گروه پایین می‌رود و در احتمال زنده ماندن ضرب می‌شود."; },
      solution: function (s) { return KC.tex("\\rw{" + fmt(s.s) + "}\\times(" + fmt(s.a) + " + " + fmt(s.b) + ") = \\hl{" + fmt(s.s * (s.a + s.b), 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return first ? { z2: .251, z3: .192, f2: .5, f3: .3 } : { z2: rndf(.15, .35, 3), z3: rndf(.1, .3, 3), f2: rndf(.3, .9, 2), f3: rndf(.1, .6, 2) }; },
      prompt: function (s) { return "در زمان ۰ سهم زنان ۱۵ تا ۲۹ ساله " + fa(s.z2) + " و ۳۰ تا ۴۴ ساله " + fa(s.z3) + " است و باروری " + KC.tex("(0,\\ " + fmt(s.f2) + ",\\ " + fmt(s.f3) + ",\\ 0,\\ 0)") + ". سهم مادران ۱۵ تا ۲۹ ساله در " + KC.tex("\\pi(0)") + " چقدر است؟"; },
      fields: function (s) { return [{ label: KC.tex("\\pi_2(0) ="), answer: s.f2 * s.z2 / (s.f2 * s.z2 + s.f3 * s.z3), tol: .003 }]; },
      hint: function () { return "زایمان هر گروه = باروری × تعداد. بعد سهم گروه ۲ از کل زایمان‌ها."; },
      solution: function (s) { var b2 = s.f2 * s.z2, b3 = s.f3 * s.z3; return KC.tex("\\frac{" + fmt(b2, 4) + "}{" + fmt(b2, 4) + " + " + fmt(b3, 4) + "} = \\hl{" + fmt(b2 / (b2 + b3), 3) + "}", true); }
    },
    {
      id: "q5", level: "متوسط",
      prompt: function () { return "ستون زمان ۰ جدول، " + KC.tex("k(x,0)") + "، چطور پر می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["همه صفر", "با مدل نرخ ثابت و اولین نرخ‌های موجود", "با مدل نرخ ثابت و آخرین نرخ‌ها", "از داده‌ی سرشماری"] }]; },
      hint: function () { return "بخش ۲.۱ مقاله: فرض می‌کنیم اولین نرخ‌ها مدتی طولانی برقرار بوده‌اند."; },
      solution: function () { return "با مدل نرخ ثابت درس ۴ و ۵ و اولین نرخ‌های موجود؛ چون فرض می‌کنیم آن نرخ‌ها مدتی طولانی برقرار بوده‌اند."; }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "در سناریوی درس، دختران زن ۶۰ ساله در زمان ۱ (۱٫۵۷) از زمان ۰ (۱٫۴۴) بیشترند، با اینکه باروری نصف شده. چرا؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["خطای محاسبه است.", "چون π عوض شده است.", "چون این دختران با نرخ قدیم به دنیا آمده‌اند و فقط احتمال زنده ماندنشان بهتر شده.", "چون زن ۶۰ ساله دوباره زاییده."] }]; },
      hint: function () { return "دختران زن ۶۰ ساله کی به دنیا آمده‌اند؟"; },
      solution: function () { return "دختران زن ۶۰ ساله ۱۵ تا ۴۵ سال پیش، با نرخ قدیم، به دنیا آمده‌اند. از زمان ۰ فقط بقای بهتر به آن‌ها رسیده؛ اثر کاهش باروری ۴۵ سال بعد به این سطر می‌رسد."; }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "پیمایشی در یک سال، تعداد خواهران زنان ۲۰ تا ۸۰ ساله را می‌پرسد. نتیجه با کدام نگاه مدل مقایسه می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["دوره", "نسل", "سن", "مدل نرخ ثابت با نرخ همان سال"] }]; },
      hint: function () { return "یک سال، سنین مختلف."; },
      solution: function () { return "نگاه دوره (یک ستون جدول). کسول و سونگ می‌گویند این نگاه آسان‌تر از همه با داده‌ی مقطعی مقایسه می‌شود."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "کدام خویشاوند فرد کانونی ۶۰ ساله دیرتر از همه به مقدار مدل ثابتِ نرخ جدید می‌رسد؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["مادر", "دختران", "خواهران", "دخترخاله‌ها"] }]; },
      hint: function () { return "میان فرد کانونی و این خویشاوند چند نسل باروری فاصله است؟ آزمایشگاه بخش ۶ را ببین."; },
      solution: function () { return "دخترخاله‌ها: مادربزرگ خاله را زاییده و خاله دخترخاله را؛ دو نسل باروری قدیم باید از شبکه بیرون برود. در سناریوی درس حدود ۹ دوره (۱۳۵ سال) طول می‌کشد."; }
    }
  ];

  KC.bootLesson("l7", W, QUESTIONS);
})();
