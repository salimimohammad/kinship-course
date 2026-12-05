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


  /* ---------- پیوند جمله‌ی فرمول با سطر/خانه‌ی جدول: با رفتن روی هر کدام، هر دو پررنگ می‌شوند ---------- */
  function linkHover(root) {
    function els(k) { return root.querySelectorAll(".tk-" + k + ', [data-k="' + k + '"]'); }
    function on(k, v) { els(k).forEach(function (e) { e.classList.toggle("hot", v); }); }
    root.querySelectorAll("[class*='tk-'], [data-k]").forEach(function (e) {
      var k = e.getAttribute("data-k"); if (k === null) { var m = (e.getAttribute("class") || "").match(/tk-(\w+)/); if (!m) return; k = m[1]; }
      e.addEventListener("mouseenter", function () { on(k, true); });
      e.addEventListener("mouseleave", function () { on(k, false); });
      e.addEventListener("click", function () { var hot = e.classList.contains("hot"); root.querySelectorAll(".hot").forEach(function (x) { x.classList.remove("hot"); }); if (!hot) on(k, true); });
    });
  }
  function tk(k, tex) { return "\\htmlClass{tk tk-" + k + "}{" + tex + "}"; }


  /* =========================================================
     ۱-الف. از شمردن نوزادها تا احتمال (شبیه‌سازی)
     ========================================================= */
  /* ---------- ردیابی: هر خانه‌ی حساب‌شده نشان می‌دهد از کدام خانه‌ها آمده ---------- */
  function traceCells(root) {
    var all = root.querySelectorAll("[data-id]"), map = {}, kids = {};
    all.forEach(function (e) { map[e.getAttribute("data-id")] = e; });
    all.forEach(function (e) { (e.getAttribute("data-from") || "").split(",").forEach(function (id) { if (id) (kids[id] = kids[id] || []).push(e.getAttribute("data-id")); }); });
    function boxOf(e) { var t = e.closest(".tbl"), nx = t && t.nextElementSibling; return nx && nx.classList.contains("tracebox") ? nx : root.querySelector(".tracebox"); }
    function clear() { root.querySelectorAll(".src, .anc, .hot, .dep").forEach(function (x) { x.classList.remove("src", "anc", "hot", "dep"); }); }
    function show(e) {
      clear(); e.classList.add("hot");
      var seen = {}, first = true;
      (function up(ids, lvl) { ids.forEach(function (id) { if (!id || seen[id] || !map[id]) return; seen[id] = 1; map[id].classList.add(lvl ? "anc" : "src"); up((map[id].getAttribute("data-from") || "").split(","), lvl + 1); }); })((e.getAttribute("data-from") || "").split(","), 0);
      (kids[e.getAttribute("data-id")] || []).forEach(function (id) { if (map[id]) map[id].classList.add("dep"); });
      var bx = boxOf(e);
      bx.innerHTML = (e.getAttribute("data-f") || "این عدد ورودی است؛ از چیزی حساب نشده.") +
        '<div class="w-hint">قاب آبی پررنگ: عددهایی که مستقیم در این حساب آمده‌اند. آبی کم‌رنگ: ریشه‌های قبلی‌شان، تا خود ماتریس U. قاب سبز: عددهایی که از این عدد ساخته می‌شوند.</div>';
    }
    all.forEach(function (e) { e.addEventListener("mouseenter", function () { show(e); }); e.addEventListener("click", function () { show(e); }); });
    root.querySelectorAll(".tracebox").forEach(function (bx) { if (!bx.innerHTML) bx.innerHTML = "موس را روی هر خانه ببر (در گوشی: لمس کن). خانه زرد می‌شود؛ عددهایی که از آن‌ها حساب شده، تا ریشه در ماتریس U، آبی می‌شوند."; });
  }
  function cell(id, txt, from, f, cls) { return '<td data-id="' + id + '"' + (from ? ' data-from="' + from + '"' : "") + (f ? ' data-f="' + f.replace(/"/g, "&quot;") + '"' : "") + (cls ? ' class="' + cls + '"' : "") + ">" + txt + "</td>"; }

  /* =========================================================
     ۱-الف. از شمردن نوزادها تا احتمال (شبیه‌سازی)
     ========================================================= */
  W.sim = function (b) {
    var n = 20, lives = [], NB = 10000;
    var sl = survSliders();
    var lt = h("div", { class: "tbl" }), ltBox = h("div", { class: "w-out tracebox" });
    var nr = btnRow([4, 20, 100, 1000, 10000].map(function (x) { return fa(x) + " نوزاد"; }), function (k) { n = [4, 20, 100, 1000, 10000][k]; roll(); });
    var again = h("button", { class: "btn ghost small", type: "button", text: "دوباره، با نوزادهای تازه", onclick: function () { roll(); } });
    var tb = h("div", { class: "tbl" }), tbBox = h("div", { class: "w-out tracebox" }), out = h("div", { class: "w-out" });
    var uM = h("div", { class: "tbl", style: "direction:ltr" }), uBox = h("div", { class: "w-out tracebox" });
    b.appendChild(h("h4", { text: "نقطه‌ی شروع: ماتریس بقا U (تنها ورودی)" }));
    b.appendChild(h("p", { class: "w-hint", text: "همه‌ی عددهای این آزمایشگاه از خانه‌های زیر قطر همین ماتریس ساخته می‌شوند. با اسلایدرها عوضشان کن." }));
    b.appendChild(sl); b.appendChild(uM); b.appendChild(uBox);
    b.appendChild(h("h4", { text: "الف) احتمال از جدول عمر: ۱۰٬۰۰۰ نوزاد را دنبال کن" }));
    b.appendChild(lt); b.appendChild(ltBox);
    b.appendChild(h("h4", { text: "ب) شبیه‌سازی: چند نوزاد واقعاً به دنیا بیاور و بشمار" }));
    var vc = h("div", { class: "tbl" }), vcBox = h("div", { class: "w-out tracebox" }), vpT = h("div", { class: "tbl" }), vpBox = h("div", { class: "w-out tracebox" });
    b.appendChild(nr); b.appendChild(h("div", { class: "w-btns" }, [again])); b.appendChild(tb); b.appendChild(tbBox);
    b.appendChild(h("h4", { text: "ج) واریانس با شمردن (همان فرمول بخش ۱): همه‌ی محاسبه‌ها" })); b.appendChild(h("p", { class: "w-hint", text: "k = طول عمر بر حسب دوره‌ی ۱۵ ساله. «k × تعداد» = کل دوره‌هایی که این نوزادها روی هم زندگی کرده‌اند (از جنس نفر-سال)؛ جمعش ÷ تعداد نوزادها = میانگین طول عمر (امید زندگی شمرده‌شده). بعد فاصله‌ی هر طول عمر از این میانگین، مربع، و میانگینِ مربع‌ها = واریانس." })); b.appendChild(vc); b.appendChild(vcBox);
    b.appendChild(h("h4", { text: "د) واریانس با احتمال (فرمول بخش ۳): همه‌ی محاسبه‌ها" }));
    var fx = h("div", { class: "eqline fxline" });
    fx.innerHTML = KC.tex("\\htmlClass{fx fx-Tb}{\\bar T} = \\htmlClass{fx fx-s1}{\\sum_{k=1}^{5}} \\htmlClass{fx fx-kP}{\\htmlClass{fx fx-k}{k} \\cdot \\htmlClass{fx fx-P}{P(T = k)}}", true) +
      KC.tex("\\htmlClass{fx fx-V}{V} = \\htmlClass{fx fx-s2}{\\sum_{k=1}^{5}} \\htmlClass{fx fx-pr}{\\htmlClass{fx fx-sq}{\\big(\\htmlClass{fx fx-dv}{\\htmlClass{fx fx-k}{k} - \\htmlClass{fx fx-Tb}{\\bar T}}\\big)^2} \\cdot \\htmlClass{fx fx-P}{P(T = k)}}", true);
    var fxHelp = h("div", { class: "w-out tracebox" });
    b.appendChild(fx); b.appendChild(fxHelp); b.appendChild(vpT);
    (function () {
      var ids = function (pre) { return [0, 1, 2, 3, 4].map(function (k) { return pre + k; }); };
      var PARTS = {
        k: [ids("Kk"), "طول عمر ممکن، k (۱ تا ۵ دوره): ستون اول جدول."],
        P: [ids("P"), "احتمال، P(T = k): سهم نوزادانی که k دوره عمر می‌کنند؛ ستون «احتمال»، از جدول الف."],
        kP: [ids("KP"), "حاصل‌ضرب k در احتمال: ستون «k × احتمال»."],
        s1: [ids("KP").concat(["Pm"]), "Σ اول: جمع ستون «k × احتمال» روی هر پنج سطر؛ نتیجه‌اش میانگین است."],
        Tb: [["Pm"], "میانگین طول عمر، T̄: خانه‌ی جمع ستون «k × احتمال»."],
        dv: [ids("DP"), "فاصله‌ی هر طول عمر از میانگین، k − T̄: ستون «k − میانگین»."],
        sq: [ids("D2P"), "مربع فاصله، (k − T̄)²: ستون «مربع»."],
        pr: [ids("WP"), "هر جمله‌ی واریانس، مربع فاصله × احتمال: ستون «مربع × احتمال»."],
        s2: [ids("WP").concat(["Pv"]), "Σ دوم: جمع ستون «مربع × احتمال» روی هر پنج سطر؛ نتیجه‌اش واریانس است."],
        V: [["Pv"], "واریانس، V: خانه‌ی جمع ستون «مربع × احتمال»."]
      };
      function off() { b.querySelectorAll(".fx.hot, td.hot, td.src").forEach(function (x) { x.classList.remove("hot", "src"); }); }
      function on(name) {
        off(); var pt = PARTS[name]; if (!pt) return;
        fx.querySelectorAll(".fx-" + name).forEach(function (e) { e.classList.add("hot"); });
        pt[0].forEach(function (id) { var c = b.querySelector('[data-id="' + id + '"]'); if (c) c.classList.add("hot"); });
        fxHelp.innerHTML = pt[1];
      }
      fx.querySelectorAll(".fx").forEach(function (e) {
        var m = (e.getAttribute("class") || "").match(/fx-(\w+)/); if (!m) return;
        e.addEventListener("mouseenter", function (ev) { ev.stopPropagation(); on(m[1]); });
        e.addEventListener("click", function (ev) { ev.stopPropagation(); on(m[1]); });
      });
      fxHelp.innerHTML = "موس را روی هر بخش فرمول ببر (در گوشی: لمس کن): همان بخش و ستون یا خانه‌ی مربوطش در جدول زیر زرد می‌شود.";
    })(); b.appendChild(vpBox);
    b.appendChild(out);
    function one() { for (var k = 0; k < 4; k++) if (Math.random() > S[k]) return k + 1; return 5; }
    function roll() { lives = []; for (var i = 0; i < n; i++) lives.push(one()); upd(); }
    function lifeTable() {
      var SUB = ["₂₁", "₃₂", "₄₃", "₅₄"], uh = '<table class="vmat"><thead><tr><th class="corner">U</th>' + AGES.map(function (a) { return "<th>از " + a + "</th>"; }).join("") + "</tr></thead><tbody>";
      for (var i = 0; i < 5; i++) {
        uh += "<tr><th>به " + AGES[i] + "</th>";
        for (var j = 0; j < 5; j++) {
          if (i === j + 1) uh += '<td data-id="U' + j + '" class="bc" data-f="خانه‌ی u' + SUB[j] + ' ماتریس U = احتمال اینکه کسی که در گروه ' + AGES[j] + ' است، ۱۵ سال بعد زنده باشد و به گروه ' + AGES[i] + ' برسد = ' + fa(S[j], 2) + '. این ورودی است (از جدول عمر جمعیت نمونه).">' + fa(S[j], 2) + "</td>";
          else uh += '<td class="z">۰</td>';
        }
        uh += "</tr>";
      }
      uM.innerHTML = uh + "</tbody></table>";
      var reach = NB, rows = "", P = [];
      for (var k = 0; k < 5; k++) {
        var s = k < 4 ? S[k] : 0, q = 1 - s, die = reach * q, p = die / NB, nxt = reach - die;
        var fS = k < 4 ? "" : "در گروه آخر کسی به گروه بعد نمی‌رود، پس بقا ۰ است.";
        var fR = k === 0 ? "شروع: ۱۰٬۰۰۰ نوزاد به دنیا می‌آیند." : "رسیدن به " + AGES[k] + " = رسیده‌های گروه قبل − مرده‌های گروه قبل = " + fa(Math.round(reach + P[k - 1].die)) + " − " + fa(Math.round(P[k - 1].die)) + " = " + fa(Math.round(reach));
        rows += "<tr><td>" + fa(k + 1) + "</td><td>" + AGES[k] + "</td>" +
          cell("s" + k, fa(s, 2), k < 4 ? "U" + k : "", k < 4 ? "بقا از این گروه به گروه بعد = خانه‌ی u" + SUB[k] + " ماتریس U (زیر قطر، ستون " + AGES[k] + ") = " + fa(s, 2) : fS, "c-blue") +
          cell("q" + k, fa(q, 2), "s" + k, "مرگ در این گروه = ۱ − بقا = ۱ − " + fa(s, 2) + " = " + fa(q, 2)) +
          cell("r" + k, fa(Math.round(reach)), k ? "r" + (k - 1) + ",d" + (k - 1) : "", fR) +
          cell("d" + k, fa(Math.round(die)), "r" + k + ",q" + k, "می‌میرند = رسیده‌ها × مرگ = " + fa(Math.round(reach)) + " × " + fa(q, 2) + " = " + fa(Math.round(die))) +
          cell("p" + k, fa(p, 4), "d" + k, "احتمال = می‌میرند ÷ ۱۰٬۰۰۰ = " + fa(Math.round(die)) + " ÷ ۱۰٬۰۰۰ = " + fa(p, 4), "c-green") + "</tr>";
        P.push({ die: die, p: p }); reach = nxt;
      }
      lt.innerHTML = "<table><thead><tr><th>k</th><th>گروه سنی</th><th>بقا (به گروه بعد)</th><th>مرگ در این گروه</th><th>چند نفر می‌رسند</th><th>چند نفر می‌میرند</th><th>احتمال P(T = k)</th></tr></thead><tbody>" + rows +
        "<tr><td></td><td><b>جمع</b></td><td></td><td></td><td></td>" + cell("dsum", fa(NB), "d0,d1,d2,d3,d4", "جمع مرده‌ها = همه‌ی ۱۰٬۰۰۰ نوزاد؛ هر نوزاد بالاخره در یکی از گروه‌ها می‌میرد.") + cell("psum", fa(1), "p0,p1,p2,p3,p4", "جمع احتمال‌ها = ۱") + "</tr></tbody></table>";
      return P.map(function (x) { return x.p; });
    }
    function upd() {
      var P = lifeTable();
      nr.pick([4, 20, 100, 1000, 10000].indexOf(n));
      var cnt = [0, 0, 0, 0, 0]; lives.forEach(function (x) { cnt[x - 1]++; });
      var m = KC.sum(lives) / n, Vo = 0; lives.forEach(function (x) { Vo += (x - m) * (x - m); }); Vo /= n;
      var mp = 0, Vp = 0; P.forEach(function (p, k) { mp += (k + 1) * p; }); P.forEach(function (p, k) { Vp += (k + 1 - mp) * (k + 1 - mp) * p; });
      tb.innerHTML = "<table><thead><tr><th>k (طول عمر، دوره)</th><th>چند نوزاد</th><th>سهم شمرده‌شده = تعداد ÷ " + fa(n) + "</th><th>فقط برای مقایسه: احتمال از جدول الف</th></tr></thead><tbody>" +
        cnt.map(function (c, k) {
          return "<tr><td>" + fa(k + 1) + "</td>" +
            cell("c" + k, fa(c), "", "از " + fa(n) + " نوزاد شبیه‌سازی‌شده، " + fa(c) + " نفر در گروه " + AGES[k] + " مردند (شمرده شده، نه حساب).") +
            cell("o" + k, fa(c / n, 4), "c" + k, "سهم شمرده‌شده = تعداد ÷ کل نوزادها = " + fa(c) + " ÷ " + fa(n) + " = " + fa(c / n, 4), "c-blue") +
            cell("pp" + k, fa(P[k], 4), "p" + k, "این ستون در حساب جدول ب به کار نمی‌رود؛ فقط کنار سهم شمرده‌شده آمده تا ببینی چقدر به هم نزدیک‌اند. از جدول الف، ستون «احتمال»، سطر k = " + fa(k + 1) + ": " + fa(P[k], 4), "c-green") + "</tr>";
        }).join("") +
        "<tr><td><b>واریانس</b></td><td></td>" +
        cell("vo", fa(Vo, 4), "c0,c1,c2,c3,c4", "واریانس با شمردن = " + fa(Vo, 4) + ". همه‌ی محاسبه‌اش در جدول ج (پایین‌تر) آمده؛ از ستون «چند نوزاد» شروع می‌شود.", "c-blue") +
        cell("vp", fa(Vp, 4), "pp0,pp1,pp2,pp3,pp4", "واریانس با احتمال = " + fa(Vp, 4) + ". همه‌ی محاسبه‌اش در جدول د (پایین‌تر) آمده؛ از ستون «احتمال» شروع می‌شود.", "c-red") + "</tr></tbody></table>";
      /* جدول ج: واریانس با شمردن */
      var sk = 0, rowsC = "", sq = 0;
      cnt.forEach(function (c, k) { sk += (k + 1) * c; });
      var mC = sk / n;
      cnt.forEach(function (c, k) {
        var t = k + 1, d = t - mC, d2 = d * d, w = d2 * c; sq += w;
        rowsC += "<tr><td>" + fa(t) + "</td>" +
          cell("C" + k, fa(c), "c" + k, "از جدول ب: " + fa(c) + " نوزاد " + fa(t) + " دوره عمر کردند (شمرده شده).") +
          cell("KC" + k, fa(t * c), "C" + k, "دوره‌های زندگی‌شده = k × تعداد = " + fa(t) + " × " + fa(c) + " = " + fa(t * c) + " (" + fa(c) + " نوزاد، هر کدام " + fa(t) + " دوره)") +
          cell("DC" + k, fa(d, 4), "Cm", "k − میانگین = " + fa(t) + " − " + fa(mC, 4) + " = " + fa(d, 4)) +
          cell("D2C" + k, fa(d2, 4), "DC" + k, "مربع = (" + fa(d, 4) + ")² = " + fa(d2, 4)) +
          cell("WC" + k, fa(w, 4), "D2C" + k + ",C" + k, "مربع × تعداد = " + fa(d2, 4) + " × " + fa(c) + " = " + fa(w, 4) + " (این طول عمر " + fa(c) + " بار تکرار شده)") + "</tr>";
      });
      vc.innerHTML = "<table><thead><tr><th>k</th><th>چند نوزاد</th><th>k × تعداد = دوره‌های زندگی‌شده</th><th>k − میانگین</th><th>مربع</th><th>مربع × تعداد</th></tr></thead><tbody>" + rowsC +
        "<tr><td><b>جمع</b></td>" + cell("Cn", fa(n), "C0,C1,C2,C3,C4", "جمع نوزادها = " + fa(n)) +
        cell("Cs", fa(sk), "KC0,KC1,KC2,KC3,KC4", "جمع طول عمرها = " + cnt.map(function (c, k) { return fa((k + 1) * c); }).join(" + ") + " = " + fa(sk)) + "<td></td><td></td>" +
        cell("Cq", fa(sq, 4), "WC0,WC1,WC2,WC3,WC4", "جمع مربع‌ها = " + fa(sq, 4)) + "</tr>" +
        "<tr><td><b>میانگین</b></td><td></td>" + cell("Cm", fa(mC, 4), "Cs,Cn", "میانگین طول عمر = جمع طول عمرها ÷ تعداد نوزادها = " + fa(sk) + " ÷ " + fa(n) + " = " + fa(mC, 4), "c-blue") + "<td></td><td></td><td></td></tr>" +
        "<tr><td><b>واریانس</b></td><td></td><td></td><td></td><td></td>" + cell("Cv", fa(sq / n, 4), "Cq,Cn", "واریانس = جمع مربع‌ها ÷ تعداد نوزادها = " + fa(sq, 4) + " ÷ " + fa(n) + " = " + fa(sq / n, 4), "c-blue") + "</tr></tbody></table>";
      /* جدول د: واریانس با احتمال */
      var rowsP = "", sP = 0;
      P.forEach(function (p, k) {
        var t = k + 1, d = t - mp, d2 = d * d, w = d2 * p; sP += w;
        rowsP += "<tr>" + cell("Kk" + k, fa(t), "", "طول عمر " + fa(t) + " دوره: نوزادی که در گروه " + AGES[k] + " می‌میرد، " + fa(t) + " دوره عمر کرده.") +
          cell("P" + k, fa(p, 4), "p" + k, "از جدول الف، ستون «احتمال»، سطر k = " + fa(t) + ": " + fa(p, 4)) +
          cell("KP" + k, fa(t * p, 4), "P" + k, "k × احتمال = " + fa(t) + " × " + fa(p, 4) + " = " + fa(t * p, 4)) +
          cell("DP" + k, fa(d, 4), "Pm", "k − میانگین = " + fa(t) + " − " + fa(mp, 4) + " = " + fa(d, 4)) +
          cell("D2P" + k, fa(d2, 4), "DP" + k, "مربع = (" + fa(d, 4) + ")² = " + fa(d2, 4)) +
          cell("WP" + k, fa(w, 4), "D2P" + k + ",P" + k, "مربع × احتمال = " + fa(d2, 4) + " × " + fa(p, 4) + " = " + fa(w, 4)) + "</tr>";
      });
      vpT.innerHTML = "<table><thead><tr><th>k</th><th>احتمال P(T = k)</th><th>k × احتمال</th><th>k − میانگین</th><th>مربع</th><th>مربع × احتمال</th></tr></thead><tbody>" + rowsP +
        "<tr><td><b>جمع</b></td>" + cell("Ps", fa(1), "P0,P1,P2,P3,P4", "جمع احتمال‌ها = ۱؛ جای «تعداد نوزادها» را گرفته، پس تقسیم لازم نیست") +
        cell("Pm", fa(mp, 4), "KP0,KP1,KP2,KP3,KP4", "میانگین طول عمر = جمع k × احتمال = " + P.map(function (p, k) { return fa((k + 1) * p, 4); }).join(" + ") + " = " + fa(mp, 4), "c-blue") + "<td></td><td></td>" +
        cell("Pv", fa(sP, 4), "WP0,WP1,WP2,WP3,WP4", "واریانس = جمع (مربع × احتمال) = " + P.map(function (p, k) { var d = k + 1 - mp; return fa(d * d * p, 4); }).join(" + ") + " = " + fa(sP, 4), "c-red") + "</tr></tbody></table>";
      [uBox, ltBox, tbBox, vcBox, vpBox].forEach(function (x) { x.innerHTML = ""; });
      traceCells(b);
      out.innerHTML = "با " + fa(n) + " نوزاد، سهم شمرده‌شده‌ها " + (n <= 20 ? "هنوز با احتمال فاصله دارد و با هر بار تکرار عوض می‌شود." : "به احتمال نزدیک است.") +
        " هرچه نوزاد بیشتر، ستون آبی به ستون سبز نزدیک‌تر. پس احتمال یعنی «سهمی که اگر خیلی زیاد نوزاد داشتیم می‌شمردیم»؛ جدول الف همین را برای ۱۰٬۰۰۰ نوزاد بدون شانس حساب می‌کند.";
    }
    subs.push(roll); roll();
  };

  /* =========================================================
     ۱-ب. احتمال به جای «تقسیم بر n»
     ========================================================= */
  W.wts = function (b) {
    var mode = 1, X = [2, 4, 5, 5], sel = 3;
    var mr = btnRow(["چند نوزاد (سهم)", "جدول عمر (احتمال)"], function (k) { mode = k; upd(); });
    var ctr = h("div", { class: "w-btns lifes" }), sl = survSliders(), tb = h("div", { class: "tbl" }), line = h("div", { class: "eqline" }), det = h("div", { class: "w-out termbox" }), out = h("div", { class: "w-out" });
    b.appendChild(mr); b.appendChild(ctr); b.appendChild(sl); b.appendChild(tb); b.appendChild(line); b.appendChild(det); b.appendChild(out);
    function rowsFromX() {
      var n = X.length, cnt = [0, 0, 0, 0, 0]; X.forEach(function (x) { cnt[x - 1]++; });
      var R = []; cnt.forEach(function (c, k) { if (c) R.push({ t: k + 1, w: c / n, lab: fa(c) + " از " + fa(n) }); }); return R;
    }
    function rowsFromS() { return dist().map(function (r, k) { return { t: k + 1, w: r.p, lab: fa(r.l, 4) + " × " + fa(r.q, 2) }; }); }
    function upd() {
      mr.pick(mode);
      ctr.style.display = mode ? "none" : ""; sl.style.display = mode ? "" : "none";
      if (!mode) {
        ctr.innerHTML = "";
        X.forEach(function (x, i) {
          ctr.appendChild(h("span", { class: "life" }, [
            h("button", { class: "btn ghost small", type: "button", text: "−", onclick: function () { if (X[i] > 1) { X[i]--; upd(); } } }),
            h("b", { text: "نوزاد " + fa(i + 1) + ": " + fa(x) }),
            h("button", { class: "btn ghost small", type: "button", text: "+", onclick: function () { if (X[i] < 5) { X[i]++; upd(); } } })
          ]));
        });
        ctr.appendChild(h("button", { class: "btn ghost small", type: "button", text: "+ نوزاد", onclick: function () { if (X.length < 8) { X.push(5); upd(); } } }));
        ctr.appendChild(h("button", { class: "btn ghost small", type: "button", text: "− نوزاد", onclick: function () { if (X.length > 2) { X.pop(); upd(); } } }));
      }
      var R = mode ? rowsFromS() : rowsFromX(), m = 0; R.forEach(function (r) { m += r.t * r.w; });
      var V = 0; R.forEach(function (r) { r.d = r.t - m; r.sq = r.d * r.d; r.c = r.sq * r.w; V += r.c; });
      tb.innerHTML = "<table><thead><tr><th>طول عمر T</th><th>" + (mode ? "احتمال P(T) = رسیدن × مرگ" : "سهم از نوزادها") + "</th><th>T − میانگین</th><th>مربع</th><th>مربع × " + (mode ? "احتمال" : "سهم") + "</th></tr></thead><tbody>" +
        R.map(function (r) { return '<tr data-k="' + r.t + '"><td>' + fa(r.t) + "</td><td>" + r.lab + " = " + span("c-green", fa(r.w, 4)) + "</td><td>" + fa(r.d, 3) + "</td><td>" + fa(r.sq, 3) + "</td><td>" + span("c-red", fa(r.c, 4)) + "</td></tr>"; }).join("") +
        "<tr><td><b>جمع</b></td><td>" + fa(1) + "</td><td></td><td></td><td>" + span("c-red", "<b>V = " + fa(V, 4) + "</b>") + "</td></tr></tbody></table>";
      line.innerHTML = KC.tex("\\bar T = " + R.map(function (r) { return tk(r.t, r.t + "(\\cl{" + fmt(r.w, 4) + "})"); }).join(" + ") + " = \\rw{" + fmt(m, 4) + "}", true) +
        KC.tex((function () { var ts = R.map(function (r) { return tk(r.t, "(" + r.t + " - \\rw{" + fmt(m, 3) + "})^2(\\cl{" + fmt(r.w, 4) + "})"); }); return ts.length > 3 ? "\\begin{aligned} V = {} & " + ts.slice(0, 3).join(" + ") + " \\\\ & + " + ts.slice(3).join(" + ") + "\\end{aligned}" : "V = " + ts.join(" + "); })(), true) +
        KC.tex("V = " + R.map(function (r) { return tk(r.t, fmt(r.c, 4)); }).join(" + ") + " = \\hl{" + fmt(V, 4) + "}", true);
      out.innerHTML = (mode ? "سهم هر طول عمر حالا احتمال آن است: احتمال رسیدن به آن گروه × احتمال مرگ در آن گروه. بقا را با اسلایدر عوض کن." : "دو نوزاد با طول عمر یکسان در یک سطر جمع می‌شوند و سهمشان روی هم می‌رود. جواب همان «جمع مربع‌ها تقسیم بر n» است.") +
        '<div class="w-hint">موس را روی هر جمله‌ی فرمول یا هر سطر جدول ببر (در گوشی: لمس کن) تا ببینی آن عدد از کدام سطر آمده.</div>';
      linkHover(b);
      function show(k) {
        var r = R.filter(function (x) { return x.t === k; })[0]; if (!r) r = R[R.length - 1]; sel = r.t;
        var src = mode ? "رسیدن به گروه " + AGES[r.t - 1] + " × مرگ در همان گروه = " + r.lab + " = " + fa(r.w, 4) : "سهم نوزادهایی که " + fa(r.t) + " دوره عمر کرده‌اند = " + r.lab + " = " + fa(r.w, 4);
        det.innerHTML = "<b>جمله‌ی k = " + fa(r.t) + "</b> (روی سطر یا جمله‌ی دیگری برو تا عوض شود)" +
          KC.tex("\\underbrace{(" + r.t + "}_{k} - \\underbrace{\\rw{" + fmt(m, 3) + "}}_{\\bar T})^2 \\times \\underbrace{\\cl{" + fmt(r.w, 4) + "}}_{P(T=" + r.t + ")} = " + fmt(r.sq, 3) + " \\times " + fmt(r.w, 4) + " = \\hl{" + fmt(r.c, 4) + "}", true) +
          "<ul><li><b>k = " + fa(r.t) + ":</b> یعنی نوزاد در گروه " + AGES[r.t - 1] + " می‌میرد.</li><li><b>P(T = " + fa(r.t) + "):</b> " + src + ".</li><li><b>T̄ = " + fa(m, 3) + ":</b> میانگین طول عمر؛ جمع k × P همه‌ی سطرها (خط اول فرمول).</li><li><b>مربع فاصله:</b> (" + fa(r.t) + " − " + fa(m, 3) + ")² = " + fa(r.sq, 3) + ".</li><li><b>سهم این جمله در V:</b> " + fa(r.c, 4) + " از " + fa(V, 4) + " (" + fa(100 * r.c / (V || 1), 0) + " درصد).</li></ul>";
        KC.renderMath(det);
      }
      b.querySelectorAll("[data-k], [class*='tk-']").forEach(function (e) {
        var k = e.getAttribute("data-k"); if (k === null) { var mm = (e.getAttribute("class") || "").match(/tk-(\w+)/); if (!mm) return; k = mm[1]; }
        e.addEventListener("mouseenter", function () { show(+k); }); e.addEventListener("click", function () { show(+k); });
      });
      show(sel);
    }
    subs.push(function () { if (mode) upd(); }); upd();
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
      s += "<tr><th>" + AGES[i] + "</th>" + r.map(function (x, j) { var cls = j === opt.col ? (x ? "gc" : "gz") : (x ? "" : "z"); return '<td class="' + cls + '"' + (opt.tag && j === opt.col ? ' data-k="' + opt.tag + i + '"' : '') + '>' + fa(x, 4) + "</td>"; }).join("") + "</tr>";
    });
    if (opt.foot) s += '<tr class="foot"><th>' + opt.foot[0] + "</th>" + opt.foot[1].map(function (x, j) { return '<td class="' + (j === opt.col ? "rc" : "bc") + '">' + fa(x, 4) + "</td>"; }).join("") + "</tr>";
    return s + "</tbody></table>";
  }
  var SB = "₀₁₂₃₄₅₆₇₈₉";
  function L(x) { return '<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">' + x + "</span>"; }
  function sub(i, j) { return SB[i] + SB[j]; }
  /* ماتریس با خانه‌های قابل ردیابی: f(i, j) → [متن, data-from, توضیح, کلاس] */
  function tMat(M, corner, col, f, rowLab, colLab) {
    var s = '<table class="vmat"><thead><tr><th class="corner">' + corner + "</th>" + AGES.map(function (a, j) { return "<th" + (j === col ? ' class="selc"' : "") + ">" + (colLab ? colLab(a) : a) + "</th>"; }).join("") + "</tr></thead><tbody>";
    M.forEach(function (r, i) {
      s += "<tr><th>" + (rowLab ? rowLab(AGES[i]) : AGES[i]) + "</th>" + r.map(function (x, j) {
        var c = f(i, j, x), cls = (c[3] || "") + (j === col ? (x ? " gc" : " gz") : (x ? "" : " z"));
        return cell(c[4], fa(x, 4), c[1], c[2], cls.trim());
      }).join("") + "</tr>";
    });
    return s + "</tbody></table>";
  }
  W.mat = function (b) {
    var col = 0;
    var sl = survSliders();
    var cr = btnRow(AGES.map(function (a) { return "سن شروع " + a; }), function (k) { col = k; upd(); });
    function tbox() { return h("div", { class: "w-out tracebox" }); }
    var uBox = h("div", { class: "tbl", style: "direction:ltr" }), uT = tbox();
    var nBox = h("div", { class: "tbl", style: "direction:ltr" }), nT = tbox();
    var mBox = h("div", { class: "tbl", style: "direction:ltr" }), mT = tbox();
    var line = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), tT = tbox(), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(cr);
    b.appendChild(h("h4", { html: "نقطه‌ی شروع: ماتریس U" })); b.appendChild(uBox); b.appendChild(uT);
    b.appendChild(h("h4", { html: "جزء ۱ و ۲: ماتریس N و η₁ (جمع هر ستون)" }));
    b.appendChild(h("p", { class: "w-hint", text: "در ماتریس سنی، معکوس (I − U) ساده است: هر خانه‌ی N حاصل‌ضرب احتمال‌های بقای زیر قطر U از گروه شروع تا گروه مقصد است. موس را روی هر خانه ببر تا ببینی." }));
    b.appendChild(nBox); b.appendChild(nT);
    b.appendChild(h("h4", { html: "جزء ۳: ماتریس 2N − I و ضرب η₁ در ستون انتخاب‌شده" })); b.appendChild(mBox); b.appendChild(mT); b.appendChild(line);
    b.appendChild(h("h4", { html: "شکل نهایی برای همه‌ی سن‌های شروع" })); b.appendChild(tb); b.appendChild(tT); b.appendChild(out);
    function upd() {
      cr.pick(col);
      var R = calcN(), i, j;
      var U = [0, 1, 2, 3, 4].map(function (r) { return [0, 1, 2, 3, 4].map(function (c) { return r === c + 1 ? S[c] : 0; }); });
      uBox.innerHTML = tMat(U, "U", -1, function (r, c, x) {
        if (r === c + 1) return [0, "", "خانه‌ی " + L("u" + sub(r + 1, c + 1)) + " ماتریس U: احتمال اینکه کسی که در گروه " + AGES[c] + " است، ۱۵ سال بعد زنده باشد و به گروه " + AGES[r] + " برسد؛ برابر " + fa(x, 2) + ". این ورودی است (اسلایدر).", "bc", "U" + c];
        return [0, "", "خانه‌ی " + L("u" + sub(r + 1, c + 1)) + " صفر است: از گروه " + AGES[c] + " نمی‌شود ۱۵ سال بعد در گروه " + AGES[r] + " بود.", "", "Uz" + r + c];
      }, function (a) { return "به " + a; }, function (a) { return "از " + a; });
      nBox.innerHTML = tMat(R.N, "N", col, function (r, c, x) {
        var id = "N" + r + "_" + c;
        if (r < c) return [0, "", "خانه‌ی " + L("n" + sub(r + 1, c + 1)) + " صفر است: کسی که از گروه " + AGES[c] + " شروع می‌کند، هرگز به گروه جوان‌تر " + AGES[r] + " برنمی‌گردد.", "", id];
        if (r === c) return [0, "", "خانه‌ی " + L("n" + sub(r + 1, c + 1)) + " یک است: کسی که از گروه " + AGES[c] + " شروع می‌کند، حتماً یک دوره در همین گروه است.", "", id];
        var fr = [], tx = [];
        for (var k = c; k < r; k++) { fr.push("U" + k); tx.push(fa(S[k], 2)); }
        return [0, fr.join(","), "خانه‌ی " + L("n" + sub(r + 1, c + 1)) + ": احتمال اینکه کسی که از گروه " + AGES[c] + " شروع می‌کند به گروه " + AGES[r] + " برسد (و یک دوره آنجا بماند). برابر است با حاصل‌ضرب بقاهای زیر قطر U در مسیر:<br>" + L(tx.join(" × ") + " = " + fa(x, 4)), "", id];
      });
      nBox.innerHTML += '<table class="vmat"><tbody><tr><th class="corner">η₁ = جمع ستون</th>' + R.e1.map(function (x, c) {
        var fr = [0, 1, 2, 3, 4].map(function (r) { return "N" + r + "_" + c; }).join(","), tx = [0, 1, 2, 3, 4].map(function (r) { return fa(R.N[r][c], 4); });
        return cell("E" + c, fa(x, 4), fr, "میانگین طول عمر از سن شروع " + AGES[c] + " (η₁): جمع ستون «" + AGES[c] + "» ماتریس N:<br>" + L(tx.join(" + ") + " = " + fa(x, 4)) + " دوره", c === col ? "rc" : "bc");
      }).join("") + "</tr></tbody></table>";
      mBox.innerHTML = '<table class="vmat"><thead><tr><th class="corner">η₁ᵀ</th>' + AGES.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "</tr></thead><tbody><tr><th></th>" +
        R.e1.map(function (x, k) { return cell("R" + k, fa(x, 4), "E" + k, "همان η₁ گروه " + AGES[k] + "، از زیر ماتریس N (جمع ستون «" + AGES[k] + "»)؛ برابر " + fa(x, 4), "bc").replace("<td ", '<td data-k="m' + k + '" '); }).join("") + "</tr></tbody></table>" +
        tMat(R.M, "2N − I", col, function (r, c, x) {
          var id = "M" + r + "_" + c, nv = R.N[r][c], d = r === c ? 1 : 0;
          return [0, "N" + r + "_" + c, "خانه‌ی سطر " + AGES[r] + "، ستون " + AGES[c] + " در ماتریس " + L("2N − I") + ": دو برابر خانه‌ی هم‌جایش در N، منهای خانه‌ی هم‌جایش در I " + (d ? "(روی قطر است، پس I اینجا ۱ است)" : "(بیرون قطر است، پس I اینجا ۰ است)") + ":<br>" + L("2 × n" + sub(r + 1, c + 1) + " − " + fa(d) + " = 2 × " + fa(nv, 4) + " − " + fa(d) + " = " + fa(x, 4)), "", id];
        });
      /* data-k برای پیوند جمله‌های فرمول با ستون انتخاب‌شده */
      for (i = 0; i < 5; i++) { var cm = mBox.querySelector('[data-id="M' + i + "_" + col + '"]'); if (cm) cm.setAttribute("data-k", "m" + i); }
      var terms = [];
      for (i = 0; i < 5; i++) if (R.M[i][col]) terms.push(tk("m" + i, "\\rw{" + fmt(R.e1[i], 4) + "}(\\cl{" + fmt(R.M[i][col], 4) + "})"));
      line.innerHTML = KC.tex("\\htmlClass{c-orange}{\\eta_{2}}\\ (" + LAT[col] + ") = " + terms.join(" + ") + " = \\htmlClass{c-orange}{" + fmt(R.e2[col], 4) + "}", true) +
        KC.tex("V = \\htmlClass{c-orange}{" + fmt(R.e2[col], 4) + "} - \\rw{" + fmt(R.e1[col], 4) + "}^2 = \\hl{" + fmt(R.V[col], 4) + "}", true);
      tb.innerHTML = "<table><thead><tr><th>سن شروع</th>" + AGES.map(function (a, j) { return "<th" + (j === col ? ' class="selc"' : "") + ">" + a + "</th>"; }).join("") + "</tr></thead><tbody>" +
        "<tr><td>η₁ (میانگین، دوره)</td>" + R.e1.map(function (x, c) { return cell("F1_" + c, span("c-blue", fa(x, 4)), "E" + c, "همان η₁، از زیر ماتریس N (جمع ستون «" + AGES[c] + "»)؛ برابر " + fa(x, 4)); }).join("") + "</tr>" +
        "<tr><td>η₂ (میانگین T²)</td>" + R.e2.map(function (x, c) {
          var fr = [], tx = [];
          for (var r = 0; r < 5; r++) if (R.M[r][c]) { fr.push("R" + r, "M" + r + "_" + c); tx.push(fa(R.e1[r], 4) + " × " + fa(R.M[r][c], 4)); }
          return cell("F2_" + c, span("c-orange", fa(x, 3)), fr.join(","), "میانگین مربع طول عمر از سن شروع " + AGES[c] + " (η₂): سطر η₁ ضربدر ستون «" + AGES[c] + "» ماتریس " + L("2N − I") + "، خانه‌به‌خانه و جمع:<br>" + L(tx.join(" + ") + " = " + fa(x, 4)));
        }).join("") + "</tr>" +
        "<tr><td>V</td>" + R.V.map(function (x, c) { return cell("FV_" + c, span("c-red", fa(x, 3)), "F2_" + c + ",F1_" + c, "واریانس: میانگین مربع‌ها منهای مربع میانگین:<br>" + L("V = η₂ − η₁² = " + fa(R.e2[c], 4) + " − " + fa(R.e1[c], 4) + "² = " + fa(R.e2[c], 4) + " − " + fa(R.e1[c] * R.e1[c], 4) + " = " + fa(x, 4))); }).join("") + "</tr>" +
        "<tr><td>انحراف معیار (سال)</td>" + R.V.map(function (x, c) { return cell("FS_" + c, fa(15 * Math.sqrt(x), 1), "FV_" + c, "انحراف معیار به سال (هر دوره ۱۵ سال است):<br>" + L("15 × √V = 15 × √" + fa(x, 4) + " = " + fa(15 * Math.sqrt(x), 1)) + " سال"); }).join("") + "</tr></tbody></table>";
      var P = dist(), e2t = 0; P.forEach(function (r, k) { e2t += (k + 1) * (k + 1) * r.p; });
      out.innerHTML = "ستون سبز در N می‌گوید کسی که از «" + AGES[col] + "» شروع می‌کند، چند دوره در هر گروه می‌ماند؛ جمعش η₁ است. برای η₂ سطر آبی (η₁) خانه‌به‌خانه در ستون سبز 2N − I ضرب و جمع می‌شود." +
        '<div class="w-hint">موس را روی هر خانه‌ی هر ماتریس یا جدول ببر (در گوشی: لمس کن): زیر همان جدول نوشته می‌شود از کجا آمده، و خانه‌های ریشه‌اش تا ماتریس U آبی می‌شوند. روی جمله‌های فرمول η₂ هم که بروی، خانه‌ی η₁ و خانه‌ی ستون سبز آن پررنگ می‌شوند.</div>' +
        '<div class="w-hint">کنترل: η₂ نوزاد از راه جدول آزمایشگاه قبل = ' + fa(e2t, 3) + "؛ از راه ماتریس = " + fa(R.e2[0], 3) + ". دو راه، یک جواب.</div>";
      [uT, nT, mT, tT].forEach(function (x) { x.innerHTML = ""; });
      traceCells(b); linkHover(b);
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
