/* ===== درس ۶: از تعداد تا معنا — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var P0 = { f2: .6, f3: .4, s1: .97, s2: .96, s3: .93, s4: .85 };
  var MID = [7.5, 22.5, 37.5, 52.5, 67.5];
  var FOC = [0, 15, 30, 45, 60];
  var SPEC = {
    a: { e: 1 }, b: { beta: "a" }, c: { beta: "b" }, d: { pi: 1 }, g: { mix: "d" }, h: { mix: "g" },
    m: { mix: "a" }, n: { beta: "d" }, p: { mix: "b", beta: "m" }, q: { beta: "n" },
    r: { mix: "m" }, s: { mix: "n", beta: "g" }, t: { mix: "p", beta: "r" }, v: { mix: "q", beta: "s" }
  };
  var ORDER = "abcdghmnpqrstv";
  var GROUPS = [
    ["مادر", "d", 1], ["مادربزرگ", "g", 1], ["دختران", "a"], ["نوه‌ها", "b"], ["خواهران", "mn"], ["خواهرزاده‌ها", "pq"],
    ["خاله‌ها", "rs"], ["دخترخاله‌ها", "tv"], ["درجه‌ی یک", "ad"], ["درجه‌ی دو", "bgmn"], ["درجه‌ی سه", "hcrspq"], ["همه‌ی خویشاوندان", ORDER]
  ];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function box() { return h("div"); }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function zeros() { return [0, 0, 0, 0, 0]; }
  function tot(v) { return KC.sum(v); }
  function rowTex(v, d) { return "\\begin{pmatrix}" + v.map(function (x) { return fmt(x, d === undefined ? 3 : d); }).join(" & ") + "\\end{pmatrix}"; }
  function colTex(v, d) { return "\\begin{pmatrix}" + v.map(function (x) { return fmt(x, d === undefined ? 3 : d); }).join("\\\\") + "\\end{pmatrix}"; }
  function buildA(p) { return [[0, p.f2, p.f3, 0, 0], [p.s1, 0, 0, 0, 0], [0, p.s2, 0, 0, 0], [0, 0, p.s3, 0, 0], [0, 0, 0, p.s4, 0]]; }
  function qOf(p) { return [1 - p.s1, 1 - p.s2, 1 - p.s3, 1 - p.s4, 1]; }
  function stablePi(p) {
    var A = buildA(p), v = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var w = KC.matVec(A, v), s = KC.sum(w); if (!(s > 0)) break; v = w.map(function (x) { return x / s; }); }
    var b = [0, p.f2 * v[1], p.f3 * v[2], 0, 0], t = KC.sum(b);
    return b.map(function (x) { return t ? x / t : 0; });
  }
  function kin(p) {
    var U = buildA(p); U[0] = zeros();
    var F = [[0, p.f2, p.f3, 0, 0], zeros(), zeros(), zeros(), zeros()], pi = stablePi(p), K = {};
    ORDER.split("").forEach(function (k) {
      var sp = SPEC[k], k0 = zeros();
      if (sp.pi) k0 = pi.slice();
      if (sp.mix) pi.forEach(function (w, i) { if (w) k0 = KC.addV(k0, K[sp.mix][i].map(function (x) { return w * x; })); });
      var L = [k0];
      for (var x = 0; x < 4; x++) L.push(KC.addV(KC.matVec(U, L[x]), sp.e ? KC.matVec(F, KC.e(5, x)) : sp.beta ? KC.matVec(F, K[sp.beta][x]) : zeros()));
      K[k] = L;
    });
    return K;
  }
  function grp(K, ks, x) { var v = zeros(); ks.split("").forEach(function (k) { v = KC.addV(v, K[k][x]); }); return v; }

  function slider(p, k, lab, min, max, onChange) { return KC.slider(lab, min, max, .01, p[k], function (v) { p[k] = v; onChange(); }); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function cards(list) { return h("div", { class: "stats" }, list.map(function (c) { var v = h("div", { class: "sv" }); var e = h("div", { class: "stat" }, [h("div", { class: "sl", html: c }), v]); e.v = v; return e; })); }

  /* =========================================================
     عینک Ψ: تعداد، شیوع، وابستگی، سن
     ========================================================= */
  var LENSES = ["تعداد", "شیوع بیماری", "وابستگی", "میانگین و انحراف معیار سن"];
  function lensWidget(defLens, defGroup, defX) {
    return function (b) {
      var p = Object.assign({}, P0, { pr4: .02, pr5: .15 }), L = defLens, gi = defGroup, x = defX;
      var lr = btnRow(LENSES, function (k) { L = k; upd(); });
      var gr = btnRow(GROUPS.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
      var fr = btnRow(FOC.map(function (f) { return "فرد کانونی " + fa(f); }), function (k) { x = k; upd(); });
      var prs = h("div", { class: "sliders" }, [slider(p, "pr4", "شیوع در ۴۵ تا ۵۹ سالگی", 0, .3, upd), slider(p, "pr5", "شیوع در ۶۰ تا ۷۴ سالگی", 0, .6, upd)]);
      var line = h("div", { class: "eqline" }), line2 = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
      b.appendChild(h("div", { class: "w-cap", text: "عینک (Ψ):" })); b.appendChild(lr);
      b.appendChild(h("div", { class: "w-cap", text: "خویشاوند:" })); b.appendChild(gr);
      b.appendChild(h("div", { class: "w-cap", text: "سن فرد کانونی:" })); b.appendChild(fr);
      b.appendChild(prs); b.appendChild(line); b.appendChild(line2); b.appendChild(tb); b.appendChild(out);
      function apply(v) {
        if (L === 0) return [tot(v)];
        if (L === 1) return [p.pr4 * v[3] + p.pr5 * v[4]];
        if (L === 2) return [v[0], v[1] + v[2] + v[3], v[4]];
        var t = tot(v); if (t < 1e-9) return [null, null];
        var m1 = KC.sum(v.map(function (y, i) { return y * MID[i]; })) / t, m2 = KC.sum(v.map(function (y, i) { return y * MID[i] * MID[i]; })) / t;
        return [m1, Math.sqrt(Math.max(0, m2 - m1 * m1))];
      }
      function upd() {
        lr.pick(L); gr.pick(gi); fr.pick(x);
        prs.hidden = L !== 1;
        var K = kin(p), G = GROUPS[gi], v = grp(K, G[1], x), res = apply(v), k = "\\cl{" + colTex(v) + "}";
        line2.innerHTML = "";
        if (L === 0) line.innerHTML = KC.tex("\\hl{y} = \\rw{" + rowTex([1, 1, 1, 1, 1], 0) + "}\\," + k + " = \\hl{" + fmt(res[0], 3) + "}");
        else if (L === 1) line.innerHTML = KC.tex("\\hl{y} = \\rw{" + rowTex([0, 0, 0, p.pr4, p.pr5], 2) + "}\\," + k + " = \\rw{" + fmt(p.pr4, 2) + "}\\times " + fmt(v[3], 3) + " + \\rw{" + fmt(p.pr5, 2) + "}\\times " + fmt(v[4], 3) + " = \\hl{" + fmt(res[0], 4) + "}");
        else if (L === 2) line.innerHTML = KC.tex("\\hl{y} = \\rw{\\begin{pmatrix}1&0&0&0&0\\\\0&1&1&1&0\\\\0&0&0&0&1\\end{pmatrix}}\\," + k + " = \\hl{" + colTex(res) + "}\\begin{matrix}\\lb{\\leftarrow\\ \\text{young}}\\\\\\lb{\\leftarrow\\ \\text{working}}\\\\\\lb{\\leftarrow\\ \\text{old}}\\end{matrix}");
        else if (res[0] === null) line.innerHTML = KC.tex("\\mathbf 1^{\\mathsf T}k = 0") + " — این خویشاوند در این سن وجود ندارد.";
        else {
          line.innerHTML = KC.tex("\\mu_1 = \\frac{\\rw{c_1^{\\mathsf T}}" + k + "}{\\mathbf 1^{\\mathsf T}k} = \\hl{" + fmt(res[0], 1) + "}");
          line2.innerHTML = KC.tex("\\text{SD} = \\sqrt{\\mu_2 - \\mu_1^2} = \\hl{" + fmt(res[1], 1) + "}\\ \\text{years}");
        }
        var heads = L === 2 ? ["جوان", "فعال", "سالمند"] : L === 3 ? ["میانگین سن", "انحراف معیار"] : [L === 0 ? "تعداد" : "تعداد مبتلا"];
        tb.innerHTML = "<table><thead><tr><th>سن فرد کانونی</th>" + heads.map(function (t) { return "<th>" + t + "</th>"; }).join("") + "</tr></thead><tbody>" +
          FOC.map(function (f, j) {
            var r = apply(grp(K, G[1], j));
            return "<tr" + (j === x ? ' class="selrow"' : "") + "><td>" + fa(f) + "</td>" + r.map(function (y) { return "<td>" + (y === null ? "–" : fa(y, L === 3 ? 1 : 3)) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table>";
        var msg = [
          "عینک یک‌ها همه‌ی خانه‌ها را با وزن ۱ جمع می‌زند: تعداد مورد انتظار " + G[0] + ".",
          "هر گروه سنی در شیوع همان گروه ضرب می‌شود. اسلایدرها را تکان بده: شیوع بالاتر در سنین بالا، بار مراقبت از نیاکان را بیشتر می‌کند.",
          "سه سطر، سه دسته. هر سطر گروه‌های همان دسته را جمع می‌زند. نسبت وابستگی = (جوان + سالمند) ÷ فعال.",
          "سن وسط گروه‌ها (۷٫۵ تا ۶۷٫۵) با وزن تعداد میانگین گرفته می‌شود. انحراف معیار صفر یعنی همه در یک گروه‌اند (اثر گروه‌های ۱۵ ساله)."
        ][L];
        if (L === 2 && res[1] > 1e-9) msg += "<br>اینجا: " + span("c-red", fa((res[0] + res[2]) / res[1], 2)) + " وابسته به ازای هر خویشاوند فعال.";
        if (G[2] && L === 0) msg += '<div class="w-hint">هر کس حداکثر یک ' + G[0] + " دارد؛ پس این عدد همان احتمال زنده بودن اوست.</div>";
        out.innerHTML = msg;
      }
      upd();
    };
  }
  W.lens = lensWidget(0, 1, 0);
  W.prev = lensWidget(1, 0, 2);
  W.dep = lensWidget(2, 11, 2);
  W.age = lensWidget(3, 0, 1);

  /* =========================================================
     مرگ خویشاوندان
     ========================================================= */
  W.deaths = function (b) {
    var p = Object.assign({}, P0), gi = 0, x = 0, cum = 0;
    var DG = GROUPS.filter(function (g, i) { return i < 8 || i === 11; });
    var gr = btnRow(DG.map(function (g) { return g[0]; }), function (k) { gi = k; upd(); });
    var ir = btnRow(["۰ تا ۱۵", "۱۵ تا ۳۰", "۳۰ تا ۴۵", "۴۵ تا ۶۰"].map(function (t) { return "دوره‌ی " + t; }), function (k) { x = k; upd(); });
    var mr = btnRow(["مرگ در همین دوره", "مرگ تجمعی"], function (k) { cum = k; upd(); });
    var SL = [["s1", "احتمال زنده ماندن ۰ تا ۱۴ ← ۱۵ تا ۲۹"], ["s2", "احتمال زنده ماندن ۱۵ تا ۲۹ ← ۳۰ تا ۴۴"], ["s3", "احتمال زنده ماندن ۳۰ تا ۴۴ ← ۴۵ تا ۵۹"], ["s4", "احتمال زنده ماندن ۴۵ تا ۵۹ ← ۶۰ تا ۷۴"]].map(function (d) { return slider(p, d[0], d[1], 0, 1, upd); });
    var sl = h("div", { class: "sliders" }, SL);
    var line = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), c = cards(["مرگ مورد انتظار", "احتمال دست‌کم یک مرگ"]), out = h("div", { class: "w-out" });
    b.appendChild(gr); b.appendChild(ir); b.appendChild(mr); b.appendChild(sl);
    b.appendChild(line); b.appendChild(c); b.appendChild(tb); b.appendChild(out);
    b.appendChild(h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { ["s1", "s2", "s3", "s4"].forEach(function (k, i) { p[k] = P0[k]; SL[i].setValue(P0[k]); }); upd(); } })]));
    function upd() {
      gr.pick(gi); ir.pick(x); mr.pick(cum);
      var K = kin(p), q = qOf(p), G = DG[gi];
      var per = [0, 1, 2, 3].map(function (j) { var v = grp(K, G[1], j); return v.map(function (y, i) { return y * q[i]; }); });
      var acc = [], run = 0; per.forEach(function (v) { run += tot(v); acc.push(run); });
      var v = grp(K, G[1], x), dv = per[x], val = cum ? acc[x] : tot(dv);
      line.innerHTML = KC.tex("\\htmlClass{c-orange}{k_{\\text{dead}}(" + FOC[x + 1] + ")} = \\htmlClass{c-orange}{\\mathrm{D}(q)}\\,\\cl{" + colTex(v) + "} = \\htmlClass{c-orange}{" + colTex(dv) + "},\\quad q = " + rowTex(q, 2) + (cum ? ",\\quad \\text{cumulative} = \\hl{" + fmt(acc[x], 3) + "}" : ""));
      c.children[0].v.textContent = fmt(val, 3);
      c.children[1].v.textContent = G[2] ? fmt(Math.min(1, val), 3) : fmt(1 - Math.exp(-val), 3) + " (تقریبی)";
      tb.innerHTML = "<table><thead><tr><th>دوره (سن فرد کانونی)</th><th>مرگ در همین دوره</th><th>مرگ تجمعی</th></tr></thead><tbody>" +
        per.map(function (pv, j) { return "<tr" + (j === x ? ' class="selrow"' : "") + "><td>" + fa(FOC[j]) + " تا " + fa(FOC[j + 1]) + "</td><td>" + fa(tot(pv), 3) + "</td><td>" + fa(acc[j], 3) + "</td></tr>"; }).join("") + "</tbody></table>";
      out.innerHTML = span("c-orange", "نارنجی") + ": مرده‌ها به تفکیک سنی که در آن مردند. " + span("c-green", "سبز") + ": " + G[0] + "ِ زنده در اول دوره. هر خانه ضرب در احتمال مرگ همان گروه." +
        (G[2] ? '<div class="w-hint">برای ' + G[0] + " (یک نفر) عدد مورد انتظار خودش احتمال است.</div>" : '<div class="w-hint">احتمال دست‌کم یک مرگ با تقریب پواسون: ۱ − e^(−تعداد مرگ) (درس ۱۰ و ۱۱).</div>') +
        '<div class="w-hint">احتمال زنده ماندن را کم کن: مرگ‌ها زودتر و بیشتر می‌شوند؛ همان فرق ژاپن ۱۹۴۷ و ۲۰۱۴.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۶
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "کدام عینک Ψ تعداد کل خویشاوندان یک نوع را می‌دهد؟"; },
      mc: function () { return [{ q: "", correct: 0, options: [KC.tex("(1,\\ 1,\\ 1,\\ 1,\\ 1)"), KC.tex("(0,\\ 0,\\ 0,\\ 0.02,\\ 0.15)"), KC.tex("(7.5,\\ 22.5,\\ 37.5,\\ 52.5,\\ 67.5)"), KC.tex("\\mathrm{D}(q)")] }]; },
      hint: function () { return "می‌خواهیم همه‌ی گروه‌های سنی را با وزن برابر جمع بزنیم."; },
      solution: function () { return "بردار یک‌ها (1ᵀ). شیوع وزن بیماری می‌دهد، سن‌های وسط برای میانگین سن است و D(q) برای مرگ."; }
    },
    {
      id: "q2", level: "آسان", regen: true,
      gen: function (first) { return first ? { a: .436, b: .123 } : { a: rndf(.1, .6, 3), b: rndf(.05, .4, 3) }; },
      prompt: function (s) { return "مادربزرگ نوزاد " + KC.tex("(0,\\ 0,\\ 0.352,\\ " + fmt(s.a, 3) + ",\\ " + fmt(s.b, 3) + ")") + " است و شیوع بیماری " + KC.tex("(0,\\ 0,\\ 0,\\ 0.02,\\ 0.15)") + ". نوزاد چند مادربزرگ مبتلا دارد؟"; },
      fields: function (s) { return [{ label: "y =", answer: .02 * s.a + .15 * s.b, tol: .0006 }]; },
      hint: function () { return "سطر شیوع ضرب در ستون مادربزرگ؛ فقط دو خانه‌ی آخر صفر نیستند."; },
      solution: function (s) { return KC.tex("\\rw{0.02}\\times " + fmt(s.a, 3) + " + \\rw{0.15}\\times " + fmt(s.b, 3) + " = \\hl{" + fmt(.02 * s.a + .15 * s.b, 4) + "}", true); }
    },
    {
      id: "q3", level: "آسان", regen: true,
      gen: function (first) { return first ? { v: [0, 0, .216, .451, .174] } : { v: [0, rndf(0, .3, 3), rndf(.1, .5, 3), rndf(.1, .5, 3), rndf(.05, .3, 3)] }; },
      prompt: function (s) { return "خواهران فرد کانونی " + KC.tex(rowTex(s.v)) + " هستند. با عینک وابستگی (جوان ۰ تا ۱۴، فعال ۱۵ تا ۵۹، سالمند ۶۰ تا ۷۴) سه عدد را بنویس."; },
      fields: function (s) { return [{ label: "جوان =", answer: s.v[0], tol: .002 }, { label: "فعال =", answer: s.v[1] + s.v[2] + s.v[3], tol: .002 }, { label: "سالمند =", answer: s.v[4], tol: .002 }]; },
      hint: function () { return "سطر وسط سه خانه‌ی میانی را جمع می‌زند."; },
      solution: function (s) { return "جوان " + fa(s.v[0], 3) + "، فعال " + fa(s.v[1] + s.v[2] + s.v[3], 3) + "، سالمند " + fa(s.v[4], 3) + "."; }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "خویشاوندان درجه‌ی دو در مقاله‌ی کسول کدام‌اند؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["مادر و دختران", "نوه‌ها، مادربزرگ و خواهران", "خاله‌ها و خواهرزاده‌ها", "دخترخاله‌ها"] }]; },
      hint: function () { return "معادله‌ی ۴۷ مقاله: b + g + m + n."; },
      solution: function () { return KC.tex("\\text{second degree} = b + g + m + n", true) + "نوه‌ها، مادربزرگ، و خواهران بزرگ‌تر و کوچک‌تر."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { a: .388, b: .559 } : { a: rndf(.1, .6, 3), b: rndf(.1, .6, 3) }; },
      prompt: function (s) { return "دختران فرد کانونی " + KC.tex("(0,\\ " + fmt(s.a, 3) + ",\\ " + fmt(s.b, 3) + ",\\ 0,\\ 0)") + " هستند. میانگین سنشان چقدر است؟ (سن وسط گروه‌ها ۲۲٫۵ و ۳۷٫۵)"; },
      fields: function (s) { return [{ label: "میانگین سن =", answer: (22.5 * s.a + 37.5 * s.b) / (s.a + s.b), tol: .15 }]; },
      hint: function () { return "سن وسط × تعداد، جمع، تقسیم بر جمع تعداد."; },
      solution: function (s) { return KC.tex("\\frac{22.5\\times " + fmt(s.a, 3) + " + 37.5\\times " + fmt(s.b, 3) + "}{" + fmt(s.a + s.b, 3) + "} = \\hl{" + fmt((22.5 * s.a + 37.5 * s.b) / (s.a + s.b), 1) + "}", true); }
    },
    {
      id: "q6", level: "متوسط", regen: true,
      gen: function (first) { return first ? { a: .581, b: .367 } : { a: rndf(.2, .7, 3), b: rndf(.1, .5, 3) }; },
      prompt: function (s) { return "مادر فرد کانونی ۱۵ ساله " + KC.tex("(0,\\ 0,\\ " + fmt(s.a, 3) + ",\\ " + fmt(s.b, 3) + ",\\ 0)") + " است و احتمال مرگ " + KC.tex("q = (0.03,\\ 0.04,\\ 0.07,\\ 0.15,\\ 1)") + ". در ۱۵ سال بعد چند مرگ مادر انتظار می‌رود؟"; },
      fields: function (s) { return [{ label: "مرگ =", answer: .07 * s.a + .15 * s.b, tol: .002 }]; },
      hint: function () { return KC.tex("\\mathbf 1^{\\mathsf T}\\mathrm{D}(q)\\,d(15)") + ": هر خانه ضرب در احتمال مرگ همان گروه."; },
      solution: function (s) { return KC.tex("0.07\\times " + fmt(s.a, 3) + " + 0.15\\times " + fmt(s.b, 3) + " = \\htmlClass{c-orange}{" + fmt(.07 * s.a + .15 * s.b, 3) + "}", true) + "همان کاهش احتمال زنده بودن مادر در این ۱۵ سال."; }
    },
    {
      id: "q7", level: "متوسط",
      prompt: function () { return "در " + KC.tex("\\tilde U") + " برای شمردن مرگ‌های <b>تجمعی</b>، گوشه‌ی پایین راست چیست؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["صفر", "ماتریس همانی I", "U", "M"] }]; },
      hint: function () { return "مرده‌ها باید در حالت مرده بمانند تا جمع شوند."; },
      solution: function () { return "I. با صفر، مرده‌ها بعد از یک دوره پاک می‌شوند و فقط مرگ‌های همان دوره را می‌بینیم."; }
    },
    {
      id: "q8", level: "سخت", regen: true,
      gen: function (first) { return { k: first ? .552 : rndf(.1, 1.5, 3) }; },
      prompt: function (s) { return "فرد کانونی تا ۶۰ سالگی به‌طور متوسط " + fa(s.k, 3) + " مرگ خاله دیده است. با تقریب پواسون، احتمال اینکه دست‌کم یک خاله را از دست داده باشد چقدر است؟"; },
      fields: function (s) { return [{ label: "احتمال =", answer: 1 - Math.exp(-s.k), tol: .005 }]; },
      hint: function () { return KC.tex("1 - e^{-k_D}"); },
      solution: function (s) { return KC.tex("1 - e^{-" + fmt(s.k, 3) + "} = \\hl{" + fmt(1 - Math.exp(-s.k), 3) + "}", true) + "تعداد مورد انتظار با احتمال یکی نیست، مگر برای مادر و نیاکان."; }
    },
    {
      id: "q9", level: "سخت",
      prompt: function () { return "خویشاوندان فرد کانونی ۳۰ ساله: جوان ۱٫۳۳۷، فعال ۲٫۳۶۶، سالمند ۰٫۶۵۹. نسبت وابستگی خویشاوندی چقدر است؟"; },
      fields: function () { return [{ label: "نسبت =", answer: (1.337 + .659) / 2.366, tol: .005 }]; },
      hint: function () { return "(جوان + سالمند) ÷ فعال."; },
      solution: function () { return KC.tex("\\frac{1.337 + 0.659}{2.366} = \\hl{0.84}", true) + "یک تابع غیرخطی از k؛ از جمع‌ها ساخته می‌شود، نه از میانگین نسبت‌ها."; }
    },
    {
      id: "q10", level: "سخت",
      prompt: function () { return "در مقاله‌ی ۲۰۱۹، چرا فرد کانونی با نرخ‌های ۲۰۱۴ ژاپن حدود ۷ برابر بیشتر مادر مبتلا به زوال عقل دارد؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["چون شیوع زوال عقل در ۲۰۱۴ بیشتر فرض شده است.", "چون باروری کمتر شده است.", "چون مادران بیشتر زنده می‌مانند و به سنین بالا می‌رسند؛ شیوع برای هر دو سال یکسان فرض شده.", "چون فرد کانونی دیرتر به دنیا می‌آید."] }]; },
      hint: function () { return "کسول برای هر دو سال یک برنامه‌ی شیوع (۲۰۱۵) به کار برده است."; },
      solution: function () { return "عینک Ψ یکسان است؛ فرق از بردار k می‌آید. با مرگ‌ومیر ۲۰۱۴ مادران خیلی بیشتر به سنین بالای ۶۰ می‌رسند، جایی که شیوع زیاد است."; }
    }
  ];

  KC.bootLesson("l6", W, QUESTIONS);
})();
