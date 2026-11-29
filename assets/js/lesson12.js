/* ===== درس ۱۲: نسل‌ها و دودمان — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var S = [.97, .96, .93, .85, 0], FC = [0, 1.2, .8, 0, 0];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function Z() { return [0, 0, 0, 0, 0]; }

  /* تعداد مورد انتظار در هر نسل؛ mult = ۱ دوجنسی، ۰٫۵ یک‌جنسی؛ r ضریب هر نسل */
  function proj(G, T, mult, r) {
    var k = [], g, a, t, out = [];
    for (g = 0; g < G; g++) k.push(Z());
    k[0][0] = 1; out.push(k.map(KC.sum));
    for (t = 0; t < T; t++) {
      var n = []; for (g = 0; g < G; g++) n.push(Z());
      for (g = 0; g < G; g++) for (a = 0; a < 5; a++) {
        var x = k[g][a]; if (!x) continue;
        if (a < 4) n[g][a + 1] += S[a] * x;
        if (g + 1 < G) n[g + 1][0] += mult * FC[a] * Math.pow(r, g) * x;
      }
      k = n; out.push(k.map(KC.sum));
    }
    return out;
  }
  /* احتمال انقراض دودمانِ یک نوزاد در نسل ۱؛ تولدها پواسون یا دوجمله‌ای */
  function ext(G, T, mult, r, persist, binom) {
    var q = [], g, a, t, res = [0];
    for (g = 0; g < G; g++) q.push(Z());
    for (t = 0; t < T; t++) {
      var n = [];
      for (g = 0; g < G; g++) {
        n.push(Z());
        for (a = 0; a < 5; a++) {
          var surv = a < 4 ? (1 - S[a]) + S[a] * q[g][a + 1] : 1;
          var f = mult * FC[a] * Math.pow(r, g);
          var qb = g + 1 < G ? q[g + 1][0] : (persist ? 0 : 1);
          var gen = binom ? 1 - Math.min(f, 1) + Math.min(f, 1) * qb : Math.exp(f * (qb - 1));
          n[g][a] = surv * gen;
        }
      }
      q = n; res.push(q[0][0]);
    }
    return res;
  }
  function R0(mult, r) { var l = [1, .97, .97 * .96, .97 * .96 * .93, .97 * .96 * .93 * .85]; return l.reduce(function (s, x, i) { return s + x * FC[i] * mult; }, 0) * (r || 1); }

  /* =========================================================
     هم‌پوشانی نسل‌ها
     ========================================================= */
  var GCOL = ["#1f5fd1", "#0b8a43", "#c00000", "#d9730d", "#7a4fb8", "#6b7280"];
  W.gens = function (b) {
    var two = 1, r = 1, T = 10, G = 6;
    var sr = btnRow(["دودمان دوجنسی (F)", "دودمان یک‌جنسی (۰٫۵F)"], function (k) { two = k ? 0 : 1; upd(); });
    var sl = h("div", { class: "sliders" }, [KC.slider("ضریب باروری هر نسل r (نسل g با F × r^(g−1))", .5, 1.3, .05, r, function (v) { r = v; upd(); })]);
    var bars = h("div", { class: "genbars" }), tb = h("div", { class: "tbl", style: "direction:ltr" }), out = h("div", { class: "w-out" });
    b.appendChild(sr); b.appendChild(sl); b.appendChild(bars); b.appendChild(tb); b.appendChild(out);
    function upd() {
      sr.pick(two ? 0 : 1);
      var P = proj(G, T, two ? 1 : .5, r), mx = 0, t, g;
      P.forEach(function (row) { mx = Math.max(mx, KC.sum(row)); });
      var html = "";
      for (t = 0; t <= T; t++) {
        var tot = KC.sum(P[t]), seg = "";
        for (g = 0; g < G; g++) if (P[t][g] > 1e-4) seg += '<i style="height:' + (100 * P[t][g] / mx) + "%;background:" + GCOL[g] + '" title="نسل ' + fa(g + 1) + ": " + fa(P[t][g], 3) + '"></i>';
        html += '<div class="gb"><div class="stack">' + seg + "</div><span>" + fa(15 * t) + "</span></div>";
      }
      bars.innerHTML = html;
      var head = "<tr><th>سال</th>" + P[0].map(function (_, g) { return '<th style="color:' + GCOL[g] + '">نسل ' + fa(g + 1) + "</th>"; }).join("") + "<th>نسل‌های زنده</th></tr>";
      var body = "";
      for (t = 0; t <= 8; t++) {
        var live = P[t].filter(function (x) { return x > 1e-6; }).length;
        body += "<tr><td>" + fa(15 * t) + "</td>" + P[t].map(function (x) { return "<td>" + (x > 1e-6 ? fa(x, 3) : '<span class="c-gray">۰</span>') + "</td>"; }).join("") + "<td>" + span("c-red", fa(live)) + "</td></tr>";
      }
      tb.innerHTML = "<table><thead>" + head + "</thead><tbody>" + body + "</tbody></table>";
      var R = R0(two ? 1 : .5, 1);
      out.innerHTML = "ستون‌ها تعداد مورد انتظار نوادگان زنده در هر زمان است؛ هر رنگ یک نسل (آبی: بنیان‌گذار). R₀ نسل اول = " + span("c-red", fa(R, 2)) +
        (r !== 1 ? "؛ نسل g در r^(g−1) ضرب می‌شود، پس R₀ نسل ۴ = " + fa(R * Math.pow(r, 3), 2) : "") + ". در هر زمان حداکثر سه نسل هم‌زمان زنده‌اند." +
        '<div class="w-hint">یک‌جنسی را ببین: نسل ۳ در ۶۰ سال ۰٫۳۳۹ است؛ در درس ۴ نوه‌های فرد کانونی ۶۰ ساله ۰٫۳۴۹ بود. فرق: اینجا بنیان‌گذار ممکن است زود مرده باشد.</div>';
    }
    upd();
  };

  /* =========================================================
     احتمال انقراض
     ========================================================= */
  var YEARS = [15, 30, 60, 90, 150, 300, 600, 900, 1200];
  W.ext = function (b) {
    var G = 20, persist = 0, T = 80;
    var mr = btnRow(["با سد انقراض (نسل آخر بی‌فرزند)", "با حالت ماندگار بعد از نسل آخر"], function (k) { persist = k; upd(); });
    var sl = h("div", { class: "sliders" }, [KC.slider("تعداد نسل‌ها G", 2, 30, 1, G, function (v) { G = v; upd(); })]);
    var chart = h("div"), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(mr); b.appendChild(sl); b.appendChild(chart); b.appendChild(tb); b.appendChild(out);
    function upd() {
      mr.pick(persist);
      var two = ext(G, T, 1, 1, !!persist, false), one = ext(G, T, .5, 1, !!persist, false);
      var Wd = 540, Ht = 230, L = 40, Bt = 30, Rt = 12;
      function X(t) { return L + t * (Wd - L - Rt) / T; }
      function Y(v) { return Ht - Bt - v * (Ht - Bt - 10); }
      var svg = '<svg viewBox="0 0 ' + Wd + " " + Ht + '" class="lagchart extchart" role="img" aria-label="نمودار احتمال انقراض دودمان در طول زمان">';
      [0, .25, .5, .75, 1].forEach(function (v) { svg += '<line x1="' + L + '" x2="' + (Wd - Rt) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="grid"/><text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" class="ax" text-anchor="end">' + fmt(v, 2) + "</text>"; });
      for (var t = 0; t <= T; t += 10) svg += '<text x="' + X(t) + '" y="' + (Ht - 10) + '" class="ax" text-anchor="middle">' + (15 * t) + "</text>";
      svg += '<polyline points="' + one.map(function (v, t) { return X(t) + "," + Y(v); }).join(" ") + '" class="l-one"/>';
      svg += '<polyline points="' + two.map(function (v, t) { return X(t) + "," + Y(v); }).join(" ") + '" class="l-two"/>';
      chart.innerHTML = svg + "</svg>" + '<div class="legend lag-legend"><span><i class="sw r"></i> دوجنسی (R₀ = ۱٫۹۱)</span><span><i class="sw b"></i> یک‌جنسی (R₀ = ۰٫۹۵)</span><span class="c-gray">محور افقی: سال</span></div>';
      tb.innerHTML = "<table><thead><tr><th>سال</th>" + YEARS.map(function (y) { return "<th>" + fa(y) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        "<tr><td>دوجنسی</td>" + YEARS.map(function (y) { return "<td>" + span("c-red", fa(two[y / 15], 3)) + "</td>"; }).join("") + "</tr>" +
        "<tr><td>یک‌جنسی</td>" + YEARS.map(function (y) { return "<td>" + span("c-blue", fa(one[y / 15], 3)) + "</td>"; }).join("") + "</tr></tbody></table>";
      var msg;
      if (persist) msg = "با حالت ماندگار، دوجنسی به مجانب " + span("c-red", fa(two[T], 3)) + " می‌رسد؛ این احتمال واقعی انقراض است (λ > ۱). یک‌جنسی به " + fa(one[T], 3) + " می‌رسد؛ اما این ساختگی است: R₀ < ۱ و انقراض حتمی است.";
      else msg = "با سد انقراض، هر دو منحنی دیر یا زود به ۱ می‌پرند؛ چون نسل " + fa(G) + " فرزندی به حساب نمی‌آورد. با نسل‌های کم (مثلاً ۵) این پرش زود رخ می‌دهد؛ با ۲۰ نسل دوجنسی بین ۳۰۰ تا ۶۰۰ سال روی ۰٫۲۵۶ می‌ماند.";
      out.innerHTML = msg + '<div class="w-hint">G را از ۲۰ به ۵ ببر و دوباره به ۳۰؛ بعد حالت ماندگار را بزن.</div>';
    }
    upd();
  };

  /* =========================================================
     احتمال انقراض با دست
     ========================================================= */
  W.hand = function (b) {
    var p1 = .97, d2 = .04, f2 = 1.2, binom = 0;
    var br = btnRow(["تولدها پواسون (جمعیت نمونه)", "تولدها دوجمله‌ای (مقاله)"], function (k) { binom = k; upd(); });
    var sl = h("div", { class: "sliders" }, [
      KC.slider("بقای ۰ تا ۱۴ سالگی", .8, 1, .01, p1, function (v) { p1 = v; upd(); }),
      KC.slider("احتمال مرگ در ۱۵ تا ۲۹ سالگی", 0, .3, .01, d2, function (v) { d2 = v; upd(); }),
      KC.slider("فرزند در ۱۵ تا ۲۹ سالگی (۱٫۲ دوجنسی، ۰٫۶ یک‌جنسی)", 0, 2.4, .05, f2, function (v) { f2 = v; upd(); })
    ]);
    var line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(br); b.appendChild(sl); b.appendChild(line); b.appendChild(out);
    function upd() {
      br.pick(binom);
      var fe = binom ? Math.min(f2, 1) : f2, z = binom ? 1 - fe : Math.exp(-f2), q15 = 1 - p1, q30 = q15 + p1 * d2 * z;
      line.innerHTML = KC.tex("q_1(15) = 1 - " + fmt(p1) + " = \\hl{" + fmt(q15, 3) + "}", true) +
        KC.tex("q_1(30) = " + fmt(q15, 3) + " + " + fmt(p1) + "\\times\\big[" + fmt(d2) + "\\times " + (binom ? "(1-" + fmt(fe, 2) + ")" : "e^{-" + fmt(f2, 2) + "}") + "\\big] = " + fmt(q15, 3) + " + " + fmt(p1) + "\\times" + fmt(d2 * z, 5) + " = \\hl{" + fmt(q30, 4) + "}", true);
      out.innerHTML = "احتمال «بدون فرزند» در ۱۵ تا ۲۹ سالگی: " + span("c-red", fa(z, 3)) + (binom && f2 > 1 ? " (با دوجمله‌ای احتمال تولد بیش از ۱ نمی‌شود؛ پس ۱ گرفته شد)" : "") +
        ". دودمان تا ۳۰ سال منقرض است اگر بنیان‌گذار پیش از ۱۵ سالگی بمیرد، یا به ۱۵ برسد و پیش از ۳۰ بدون فرزند بمیرد." +
        '<div class="w-hint">مقدارهای درس: دوجنسی ۰٫۰۴۱۷ و یک‌جنسی (اسلایدر سوم روی ۰٫۶) ۰٫۰۵۱۳.</div>';
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۱۲
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "در ماتریس سن × نسل، " + KC.tex("F") + " کجای " + KC.tex("\\tilde F") + " قرار می‌گیرد؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["روی قطر", "زیر قطر", "بالای قطر", "در ستون آخر"] }]; },
      hint: function () { return "تولدهای نسل g به نسل g + ۱ می‌روند."; },
      solution: function () { return "زیر قطر: باروری نسل g نوزادان نسل g + ۱ را می‌سازد. U روی قطر " + KC.tex("\\tilde U") + " است."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "R₀ دودمان یک‌جنسی در جمعیت نمونه ۰٫۹۵ و دوجنسی ۱٫۹۱ است. کدام قطعاً منقرض می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["یک‌جنسی", "دوجنسی", "هر دو", "هیچ‌کدام"] }]; },
      hint: function () { return "λ ≤ ۱ یعنی انقراض حتمی."; },
      solution: function () { return "یک‌جنسی: R₀ < ۱ پس λ < ۱ و q → ۱. دوجنسی با احتمال حدود ۰٫۲۵۶ منقرض می‌شود."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { f: 1.2 } : { f: rndf(.6, 2.4, 2) }; },
      prompt: function (s) { return "باروری دوجنسی ۱۵ تا ۲۹ سالگی " + fa(s.f) + " فرزند و ۳۰ تا ۴۴ سالگی ۰٫۸ است. R₀ دودمان یک‌جنسی؟ (بقا ۰٫۹۷ و ۰٫۹۶)"; },
      fields: function (s) { return [{ label: "R₀ =", answer: .5 * (.97 * s.f + .97 * .96 * .8), tol: .005 }]; },
      hint: function () { return "۰٫۵ × (۰٫۹۷ × f₂ + ۰٫۹۷ × ۰٫۹۶ × ۰٫۸)"; },
      solution: function (s) { var v = .5 * (.97 * s.f + .97 * .96 * .8); return KC.tex("0.5\\times(0.97\\times" + fmt(s.f) + " + 0.745) = \\hl{" + fmt(v, 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .97 } : { p: rndf(.85, .99, 2) }; },
      prompt: function (s) { return "بقای ۰ تا ۱۴ سالگی " + fa(s.p) + " است. احتمال انقراض دودمان یک نوزاد تا ۱۵ سال؟"; },
      fields: function (s) { return [{ label: "q(15) =", answer: 1 - s.p, tol: .002 }]; },
      hint: function () { return "در ۱۵ سال اول کسی بچه ندارد."; },
      solution: function (s) { return KC.tex("1 - " + fmt(s.p) + " = \\hl{" + fmt(1 - s.p, 2) + "}", true); }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { f: 1.2 } : { f: rndf(.4, 2, 2) }; },
      prompt: function (s) { return "تعداد فرزندان در یک دوره پواسون با میانگین " + fa(s.f) + " است. احتمال اینکه هیچ فرزندی نیاید؟"; },
      fields: function (s) { return [{ label: "P(0) =", answer: Math.exp(-s.f), tol: .003 }]; },
      hint: function () { return KC.tex("g(0) = e^{-f}"); },
      solution: function (s) { return KC.tex("e^{-" + fmt(s.f) + "} = \\hl{" + fmt(Math.exp(-s.f), 3) + "}", true); }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "چرا با ۲۰ نسل، q دودمان دوجنسی حدود ۹۰۰ سال بعد ناگهان به ۱ می‌پرد؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["چون λ کمتر از ۱ است", "چون باروری در زمان کم می‌شود", "چون نسل آخر فرزندی به حساب نمی‌آورد (سد انقراض)", "چون تولدها پواسون‌اند"] }]; },
      hint: function () { return "بعد از نسل ۲۰ چه می‌شود؟"; },
      solution: function () { return "سد انقراض: مدل بعد از نسل آخر ادامه ندارد. وقتی افراد نسل ۲۰ بمیرند، دودمان به حساب مدل منقرض است. این اثر مدل است، نه جمعیت."; }
    },
    {
      id: "q7", level: "سخت",
      prompt: function () { return "حالت ماندگار بعد از نسل آخر کِی مجانب درست را می‌دهد؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["همیشه", "وقتی λ > ۱", "وقتی λ < ۱", "فقط برای یک‌جنسی"] }]; },
      hint: function () { return "قضیه‌ی هریس: دودمان یا منقرض می‌شود یا به بی‌نهایت می‌رود."; },
      solution: function () { return "وقتی λ > ۱: دودمانی که به نسل‌های دور برسد آن‌قدر بزرگ است که انقراضش تقریباً ناممکن است. با λ ≤ ۱ انقراض حتمی است و مجانب حالت ماندگار ساختگی است."; }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "در ژاپن ۲۰۱۹، دودمان دوجنسی q < ۱ دارد و یک‌جنسی q → ۱. دلیل؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["امید زندگی بالاتر مردان", "TFR بالاتر از ۲", "تولدهای دوجمله‌ای", "R₀ یک‌جنسی زیر ۱ و R₀ دوجنسی، دو برابر آن، بالای ۱ است"] }]; },
      hint: function () { return "R₀ = ۰٫۷ یک‌جنسی."; },
      solution: function () { return "R₀ یک‌جنسی ۰٫۷ است (λ < ۱)؛ دودمان دوجنسی هر دو جنس فرزند را می‌شمارد و R₀ آن حدود ۱٫۴ است (λ > ۱). به تعبیر کسول، «در نظر گرفتن هر دو جنس دودمان را نجات می‌دهد»."; }
    }
  ];

  KC.bootLesson("l12", W, QUESTIONS);
})();
