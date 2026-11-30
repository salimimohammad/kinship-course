/* ===== درس ویژه‌ی ۱: واریانس طول عمر — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var AGES = KC.ages; /* ۰ تا ۱۴ … ۶۰ تا ۷۴ */
  var S0 = [.97, .96, .93, .85], LAT = ["0\\text{–}14", "15\\text{–}29", "30\\text{–}44", "45\\text{–}59", "60\\text{–}74"];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }

  /* ---------- حالت مشترک: بقای چهار گروه سنی (هر تغییر همه‌ی آزمایشگاه‌ها را به‌روز می‌کند) ---------- */
  var S = S0.slice(), subs = [], sliderSets = [];
  function setS(i, v) { S[i] = v; sliderSets.forEach(function (ss) { ss[i].setValue(v); }); subs.forEach(function (f) { f(); }); }
  function survSliders() {
    var ss = S.map(function (v, i) { return KC.slider("بقای " + AGES[i] + " → " + AGES[i + 1], .5, 1, .01, v, function (x) { setS(i, x); }); });
    sliderSets.push(ss);
    var reset = h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { S0.forEach(function (v, i) { S[i] = v; }); sliderSets.forEach(function (s2) { s2.forEach(function (sl, i) { sl.setValue(S[i]); }); }); subs.forEach(function (f) { f(); }); } });
    return h("div", {}, [h("div", { class: "sliders" }, ss), h("div", { class: "w-btns" }, [reset])]);
  }

  /* ---------- حساب: توزیع T، ماتریس N و η ---------- */
  function dist() {
    var P = [], l = 1, k;
    for (k = 0; k < 5; k++) { var q = k < 4 ? 1 - S[k] : 1; P.push({ l: l, q: q, p: l * q }); if (k < 4) l *= S[k]; }
    return P;
  }
  function calcN() {
    var N = [], i, j;
    for (i = 0; i < 5; i++) { N.push([0, 0, 0, 0, 0]); }
    for (j = 0; j < 5; j++) { var v = 1; for (i = j; i < 5; i++) { N[i][j] = v; if (i < 4) v *= S[i]; } }
    var e1 = [0, 1, 2, 3, 4].map(function (c) { var t = 0; for (var r = 0; r < 5; r++) t += N[r][c]; return t; });
    var M = N.map(function (r, i) { return r.map(function (x, j) { return 2 * x - (i === j ? 1 : 0); }); });
    var e2 = [0, 1, 2, 3, 4].map(function (c) { var t = 0; for (var r = 0; r < 5; r++) t += e1[r] * M[r][c]; return t; });
    var V = e2.map(function (x, c) { return Math.max(0, x - e1[c] * e1[c]); });
    return { N: N, M: M, e1: e1, e2: e2, V: V };
  }
  function lt(x) { return '<span class="ltr">' + x + "</span>"; }

  /* =========================================================
     ۱. واریانس چند عدد (جبری)
     ========================================================= */
  W.alg = function (b) {
    var X = [2, 4, 5, 5];
    var ctr = h("div", { class: "w-btns lifes" }), tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    var addrm = h("div", { class: "w-btns" }, [
      h("button", { class: "btn ghost small", type: "button", text: "یک نوزاد دیگر", onclick: function () { if (X.length < 8) { X.push(3); upd(); } } }),
      h("button", { class: "btn ghost small", type: "button", text: "حذف آخرین نوزاد", onclick: function () { if (X.length > 2) { X.pop(); upd(); } } }),
      h("button", { class: "btn ghost small", type: "button", text: "همه ۵ دوره", onclick: function () { X = X.map(function () { return 5; }); upd(); } }),
      h("button", { class: "btn ghost small", type: "button", text: "مثال درس (۲، ۴، ۵، ۵)", onclick: function () { X = [2, 4, 5, 5]; upd(); } })
    ]);
    b.appendChild(h("p", { class: "w-hint", text: "طول عمر هر نوزاد (بر حسب دوره‌ی ۱۵ ساله) را با + و − عوض کن." }));
    b.appendChild(ctr); b.appendChild(addrm); b.appendChild(tb); b.appendChild(line); b.appendChild(out);
    function upd() {
      ctr.innerHTML = "";
      X.forEach(function (x, i) {
        ctr.appendChild(h("span", { class: "life" }, [
          h("button", { class: "btn ghost small", type: "button", text: "−", onclick: function () { if (X[i] > 1) { X[i]--; upd(); } } }),
          h("b", { text: "نوزاد " + fa(i + 1) + ": " + fa(x) }),
          h("button", { class: "btn ghost small", type: "button", text: "+", onclick: function () { if (X[i] < 5) { X[i]++; upd(); } } })
        ]));
      });
      var n = X.length, m = KC.sum(X) / n, dev = X.map(function (x) { return x - m; }), sq = dev.map(function (d) { return d * d; }), x2 = X.map(function (x) { return x * x; });
      var V = KC.sum(sq) / n, mx2 = KC.sum(x2) / n;
      tb.innerHTML = "<table><thead><tr><th>نوزاد</th><th>طول عمر x</th><th>انحراف x − x̄</th><th>مربع انحراف</th><th>x²</th></tr></thead><tbody>" +
        X.map(function (x, i) { return "<tr><td>" + fa(i + 1) + "</td><td>" + fa(x) + "</td><td>" + span("c-blue", fa(dev[i], 3)) + "</td><td>" + fa(sq[i], 3) + "</td><td>" + span("c-orange", fa(x2[i])) + "</td></tr>"; }).join("") +
        "<tr><td><b>جمع</b></td><td>" + fa(KC.sum(X)) + "</td><td>" + span("c-blue", fa(KC.round(KC.sum(dev), 6))) + "</td><td><b>" + fa(KC.sum(sq), 3) + "</b></td><td>" + span("c-orange", fa(KC.sum(x2))) + "</td></tr></tbody></table>";
      line.innerHTML = KC.tex("\\bar x = \\frac{" + X.join("+") + "}{" + n + "} = \\rw{" + fmt(m, 3) + "}", true) +
        KC.tex("V = \\frac{" + sq.map(function (s) { return fmt(s, 3); }).join("+") + "}{" + n + "} = \\hl{" + fmt(V, 4) + "}", true) +
        KC.tex("V = \\underbrace{\\frac{" + x2.join("+") + "}{" + n + "}}_{\\text{mean of squares}} - \\underbrace{" + fmt(m, 3) + "^2}_{\\text{square of mean}} = " + fmt(mx2, 4) + " - " + fmt(m * m, 4) + " = \\hl{" + fmt(V, 4) + "}", true);
      out.innerHTML = "جمع ستون انحراف همیشه " + span("c-blue", "۰") + " است؛ برای همین انحراف‌ها را به توان ۲ می‌رسانیم. هر دو شکل فرمول یک جواب می‌دهند. انحراف معیار = √V = " + fa(Math.sqrt(V), 3) + " دوره، حدود " + fa(15 * Math.sqrt(V), 1) + " سال." +
        (V < 1e-9 ? '<div class="w-hint">همه یک‌اندازه عمر کرده‌اند: میانگین مربع‌ها = مربع میانگین، پس واریانس صفر است.</div>' : "");
    }
    upd();
  };

  /* =========================================================
     ۲. توزیع طول عمر و η₁، η₂
     ========================================================= */
  W.dist = function (b) {
    var sl = survSliders(), tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), bars = h("div", { class: "distbars" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(tb); b.appendChild(bars); b.appendChild(line); b.appendChild(out);
    function upd() {
      var P = dist(), e1 = 0, e2 = 0;
      P.forEach(function (r, k) { e1 += (k + 1) * r.p; e2 += (k + 1) * (k + 1) * r.p; });
      var V = e2 - e1 * e1;
      tb.innerHTML = "<table><thead><tr><th>T</th><th>گروه مرگ</th><th>رسیدن</th><th>مرگ در آن گروه</th><th>P(T)</th><th>T × P</th><th>T² × P</th><th>(T − η₁)² × P</th></tr></thead><tbody>" +
        P.map(function (r, k) { var t = k + 1; return "<tr><td>" + fa(t) + "</td><td>" + AGES[k] + "</td><td>" + fa(r.l, 4) + "</td><td>" + fa(r.q, 2) + "</td><td>" + fa(r.p, 4) + "</td><td>" + span("c-blue", fa(t * r.p, 4)) + "</td><td>" + span("c-orange", fa(t * t * r.p, 3)) + "</td><td>" + fa((t - e1) * (t - e1) * r.p, 3) + "</td></tr>"; }).join("") +
        "<tr><td><b>جمع</b></td><td></td><td></td><td></td><td>" + fa(1) + "</td><td>" + span("c-blue", "η₁ = " + fa(e1, 4)) + "</td><td>" + span("c-orange", "η₂ = " + fa(e2, 3)) + "</td><td>" + span("c-red", "V = " + fa(V, 3)) + "</td></tr></tbody></table>";
      var mx = Math.max.apply(null, P.map(function (r) { return r.p; }));
      bars.innerHTML = P.map(function (r, k) { return '<div class="db in"><i style="height:' + (100 * r.p / mx) + '%"></i><span>T = ' + fa(k + 1) + "</span></div>"; }).join("");
      line.innerHTML = KC.tex("V = \\htmlClass{c-orange}{\\eta_2} - \\rw{\\eta_1}^2 = " + fmt(e2, 3) + " - " + fmt(e1, 4) + "^2 = " + fmt(e2, 3) + " - " + fmt(e1 * e1, 3) + " = \\hl{" + fmt(V, 3) + "}", true);
      out.innerHTML = "ستون آخر همان فرمول اصلی است (مربع فاصله از میانگین، ضربدر احتمال)؛ جمعش با η₂ − η₁² یکی است. انحراف معیار " + fa(Math.sqrt(V), 2) + " دوره، حدود " + span("c-red", fa(15 * Math.sqrt(V), 1) + " سال") + "." +
        '<div class="w-hint">بقای ۰ تا ۱۴ سالگی را پایین بیاور: مرگ‌های زود بیشتر می‌شود، فاصله‌ها بزرگ‌تر و واریانس بیشتر.</div>';
    }
    subs.push(upd); upd();
  };

  /* =========================================================
     ۳. ایده‌ی ۵ + ۳ + ۱
     ========================================================= */
  W.odd = function (b) {
    var T = 3;
    var tr = btnRow([1, 2, 3, 4, 5].map(function (t) { return "T = " + fa(t); }), function (k) { T = k + 1; upd(); });
    var tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" });
    b.appendChild(tr); b.appendChild(tb); b.appendChild(line);
    function upd() {
      tr.pick(T - 1);
      var rows = "", parts = [];
      for (var d = 1; d <= T; d++) { var r = T - d + 1, v = 2 * r - 1; parts.push(v); rows += "<tr><td>" + AGES[d - 1] + "</td><td>" + fa(r) + "</td><td>" + span("c-orange", fa(v)) + "</td></tr>"; }
      tb.innerHTML = "<table><thead><tr><th>دوره‌ای که زنده است</th><th>دوره‌های مانده (با همین دوره)</th><th>۲ × مانده − ۱</th></tr></thead><tbody>" + rows + "</tbody></table>";
      line.innerHTML = KC.tex(parts.join(" + ") + " = \\hl{" + T * T + "} = " + T + "^2", true);
    }
    upd();
  };

  /* =========================================================
     ۴. روی ماتریس: N، η₁، 2N − I، η₂، V
     ========================================================= */
  function matHTML(M, opt) {
    var s = '<table class="vmat"><thead><tr><th class="corner">' + (opt.corner || "") + "</th>" + AGES.map(function (a, j) { return "<th" + (j === opt.col ? ' class="selc"' : "") + ">" + a + "</th>"; }).join("") + "</tr></thead><tbody>";
    M.forEach(function (r, i) {
      s += "<tr><th>" + AGES[i] + "</th>" + r.map(function (x, j) { var cls = j === opt.col ? (x ? "gc" : "gz") : (x ? "" : "z"); return '<td class="' + cls + '">' + fa(x, 4) + "</td>"; }).join("") + "</tr>";
    });
    if (opt.foot) s += '<tr class="foot"><th>' + opt.foot[0] + "</th>" + opt.foot[1].map(function (x, j) { return '<td class="' + (j === opt.col ? "rc" : "bc") + '">' + fa(x, 4) + "</td>"; }).join("") + "</tr>";
    return s + "</tbody></table>";
  }
  W.mat = function (b) {
    var col = 0;
    var sl = survSliders();
    var cr = btnRow(AGES.map(function (a) { return "سن شروع " + a; }), function (k) { col = k; upd(); });
    var nBox = h("div", { class: "tbl", style: "direction:ltr" }), mBox = h("div", { class: "tbl", style: "direction:ltr" }), line = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(cr);
    b.appendChild(h("h4", { html: "جزء ۱ و ۲: ماتریس N و η₁ (جمع هر ستون)" })); b.appendChild(nBox);
    b.appendChild(h("h4", { html: "جزء ۳: ماتریس 2N − I و ضرب η₁ در ستون انتخاب‌شده" })); b.appendChild(mBox); b.appendChild(line);
    b.appendChild(h("h4", { html: "شکل نهایی برای همه‌ی سن‌های شروع" })); b.appendChild(tb); b.appendChild(out);
    function upd() {
      cr.pick(col);
      var R = calcN();
      nBox.innerHTML = matHTML(R.N, { col: col, corner: "N", foot: ["η₁ = جمع ستون", R.e1] });
      mBox.innerHTML = '<table class="vmat"><thead><tr><th class="corner">η₁ᵀ</th>' + AGES.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "</tr></thead><tbody><tr><th></th>" + R.e1.map(function (x) { return '<td class="bc">' + fa(x, 4) + "</td>"; }).join("") + "</tr></tbody></table>" +
        matHTML(R.M, { col: col, corner: "2N − I" });
      var terms = [], i;
      for (i = 0; i < 5; i++) if (R.M[i][col]) terms.push("\\rw{" + fmt(R.e1[i], 4) + "}(\\cl{" + fmt(R.M[i][col], 4) + "})");
      line.innerHTML = KC.tex("\\htmlClass{c-orange}{\\eta_{2}}\\ (" + LAT[col] + ") = " + terms.join(" + ") + " = \\htmlClass{c-orange}{" + fmt(R.e2[col], 4) + "}", true) +
        KC.tex("V = \\htmlClass{c-orange}{" + fmt(R.e2[col], 4) + "} - \\rw{" + fmt(R.e1[col], 4) + "}^2 = \\hl{" + fmt(R.V[col], 4) + "}", true);
      tb.innerHTML = "<table><thead><tr><th>سن شروع</th>" + AGES.map(function (a, j) { return "<th" + (j === col ? ' class="selc"' : "") + ">" + a + "</th>"; }).join("") + "</tr></thead><tbody>" +
        "<tr><td>η₁ (میانگین، دوره)</td>" + R.e1.map(function (x) { return "<td>" + span("c-blue", fa(x, 4)) + "</td>"; }).join("") + "</tr>" +
        "<tr><td>η₂ (میانگین T²)</td>" + R.e2.map(function (x) { return "<td>" + span("c-orange", fa(x, 3)) + "</td>"; }).join("") + "</tr>" +
        "<tr><td>V</td>" + R.V.map(function (x) { return "<td>" + span("c-red", fa(x, 3)) + "</td>"; }).join("") + "</tr>" +
        "<tr><td>انحراف معیار (سال)</td>" + R.V.map(function (x) { return "<td>" + fa(15 * Math.sqrt(x), 1) + "</td>"; }).join("") + "</tr></tbody></table>";
      var P = dist(), e2t = 0; P.forEach(function (r, k) { e2t += (k + 1) * (k + 1) * r.p; });
      out.innerHTML = "ستون سبز در N می‌گوید کسی که از «" + AGES[col] + "» شروع می‌کند، چند دوره در هر گروه می‌ماند؛ جمعش η₁ است. برای η₂ سطر آبی (η₁) خانه‌به‌خانه در ستون سبز 2N − I ضرب و جمع می‌شود." +
        '<div class="w-hint">کنترل: η₂ نوزاد از راه جدول آزمایشگاه قبل = ' + fa(e2t, 3) + "؛ از راه ماتریس = " + fa(R.e2[0], 3) + ". دو راه، یک جواب. صفرهای بالای قطر یعنی کسی به گروه جوان‌تر برنمی‌گردد.</div>";
    }
    subs.push(upd); upd();
  };

  /* =========================================================
     آزمون
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان", regen: true,
      gen: function (first) { if (first) return { x: [3, 3, 5, 5] }; var x = []; for (var i = 0; i < 4; i++) x.push(1 + Math.floor(Math.random() * 5)); return { x: x }; },
      prompt: function (s) { return "چهار نوزاد " + s.x.map(function (v) { return fa(v); }).join("، ") + " دوره عمر می‌کنند. واریانس؟"; },
      fields: function (s) { var m = KC.sum(s.x) / 4; return [{ label: "V =", answer: KC.sum(s.x.map(function (v) { return (v - m) * (v - m); })) / 4, tol: .01 }]; },
      hint: function () { return "میانگین، انحراف‌ها، مربع، جمع، تقسیم بر ۴."; },
      solution: function (s) { var m = KC.sum(s.x) / 4, sq = s.x.map(function (v) { return (v - m) * (v - m); }); return KC.tex("\\bar x = " + fmt(m, 2) + ",\\quad V = \\frac{" + sq.map(function (q) { return fmt(q, 3); }).join("+") + "}{4} = \\hl{" + fmt(KC.sum(sq) / 4, 4) + "}", true); }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "جمع انحراف‌ها از میانگین (بدون مربع) همیشه چقدر است؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["صفر", "برابر واریانس", "برابر میانگین", "برابر n"] }]; },
      hint: function () { return "مثبت‌ها و منفی‌ها."; },
      solution: function () { return "صفر؛ مثبت‌ها و منفی‌ها همدیگر را خنثی می‌کنند. برای همین به توان ۲ می‌رسانیم."; }
    },
    {
      id: "q3", level: "متوسط",
      prompt: function () { return "η₂ یعنی چه؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["η₁ به توان ۲", "واریانس", "میانگین T²", "امید زندگی دو گروه سنی"] }]; },
      hint: function () { return "اندیس، توان T است، نه توان η."; },
      solution: function () { return "میانگین مربع طول عمر (گشتاور دوم). η₁² مربع میانگین است، چیز دیگری."; }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .85 } : { p: rndf(.5, .98, 2) }; },
      prompt: function (s) { return "زن ۴۵ تا ۵۹ ساله با احتمال " + fa(KC.round(1 - s.p, 2)) + " در همین گروه می‌میرد (T = ۱) و با احتمال " + fa(s.p) + " در گروه بعد (T = ۲). واریانس؟"; },
      fields: function (s) { var e1 = 1 + s.p, e2 = 1 + 3 * s.p; return [{ label: "η₁ =", answer: e1, tol: .003 }, { label: "η₂ =", answer: e2, tol: .003 }, { label: "V =", answer: e2 - e1 * e1, tol: .003 }]; },
      hint: function () { return "η₁ = ۱(۱−p) + ۲p؛ η₂ = ۱(۱−p) + ۴p."; },
      solution: function (s) { var e1 = 1 + s.p, e2 = 1 + 3 * s.p; return KC.tex("\\eta_1 = " + fmt(e1, 3) + ",\\ \\eta_2 = " + fmt(e2, 3) + ",\\ V = " + fmt(e2, 3) + " - " + fmt(e1, 3) + "^2 = \\hl{" + fmt(e2 - e1 * e1, 4) + "}", true); }
    },
    {
      id: "q5", level: "متوسط",
      prompt: function () { return "اگر همه دقیقاً ۵ دوره عمر کنند، V چقدر است؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["۵", "۰", "۲۵", "۲۰"] }]; },
      hint: function () { return "η₂ = ۲۵ و η₁² = ۲۵."; },
      solution: function () { return "۲۵ − ۲۵ = ۰. وقتی همه یکسان‌اند پراکندگی نیست."; }
    },
    {
      id: "q6", level: "سخت",
      prompt: function () { return "در " + KC.tex("\\eta_2^{\\mathsf T} = \\eta_1^{\\mathsf T}(2N - I)") + "، عدد η₂ برای سن شروع ۴۵ تا ۵۹ از کدام ضرب می‌آید؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["سطر چهارم N در η₁", "قطر 2N − I", "جمع همه‌ی خانه‌های N", "سطر η₁ ضربدر ستون چهارم 2N − I"] }]; },
      hint: function () { return "هر ستون یک سن شروع است."; },
      solution: function () { return "سطر η₁ در ستون «۴۵ تا ۵۹» ماتریس 2N − I: " + KC.tex("1.85(1) + 1(1.7) = 3.55") + "."; }
    }
  ];

  KC.bootLesson("s1", W, QUESTIONS);
})();
