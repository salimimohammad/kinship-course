/* ===== درس ۵: شبکه‌ی کامل خویشاوندی — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};
  var P0 = { f2: .6, f3: .4, s1: .97, s2: .96, s3: .93, s4: .85 };
  var MID = [7.5, 22.5, 37.5, 52.5, 67.5];
  var FOC = [0, 15, 30, 45, 60];

  /* جدول ۱ کسول: شرط اولیه (pi یا مخلوط از نوع دیگر) و یارانه (زایمان نوع دیگر) */
  var SPEC = {
    a: { e: 1 }, b: { beta: "a" }, c: { beta: "b" },
    d: { pi: 1 }, g: { mix: "d" }, h: { mix: "g" },
    m: { mix: "a" }, n: { beta: "d" },
    p: { mix: "b", beta: "m" }, q: { beta: "n" },
    r: { mix: "m" }, s: { mix: "n", beta: "g" },
    t: { mix: "p", beta: "r" }, v: { mix: "q", beta: "s" }
  };
  var ORDER = "abcdghmnpqrstv".split("");
  var NAME = { a: "دختران", b: "نوه‌ها", c: "نتیجه‌ها", d: "مادر", g: "مادربزرگ", h: "مادرِ مادربزرگ", m: "خواهران بزرگ‌تر", n: "خواهران کوچک‌تر", p: "دختران خواهران بزرگ‌تر", q: "دختران خواهران کوچک‌تر", r: "خاله‌های بزرگ‌تر از مادر", s: "خاله‌های کوچک‌تر از مادر", t: "دخترخاله‌ها از خاله‌های بزرگ‌تر", v: "دخترخاله‌ها از خاله‌های کوچک‌تر" };
  var SHORT = { a: "دختران", b: "نوه‌ها", c: "نتیجه‌ها", d: "مادر", g: "مادربزرگ", h: "مادرِ مادربزرگ", m: "خواهر بزرگ‌تر", n: "خواهر کوچک‌تر", p: "خواهرزاده (ب)", q: "خواهرزاده (ک)", r: "خاله (ب)", s: "خاله (ک)", t: "دخترخاله (ب)", v: "دخترخاله (ک)" };
  var GROUPS = [["نیاکان (d+g+h)", "dgh"], ["نوادگان (a+b+c)", "abc"], ["خواهران (m+n)", "mn"], ["خواهرزاده‌ها (p+q)", "pq"], ["خاله‌ها (r+s)", "rs"], ["دخترخاله‌ها (t+v)", "tv"]];

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function box() { return h("div"); }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function pmTex(v, d) { return "\\begin{pmatrix}" + v.map(function (x) { return fmt(x, d === undefined ? 3 : d); }).join("\\\\") + "\\end{pmatrix}"; }
  function zeros() { return [0, 0, 0, 0, 0]; }
  function tot(v) { return KC.sum(v); }
  function mean(v) { var t = KC.sum(v); return t > 1e-9 ? KC.sum(v.map(function (x, i) { return x * MID[i]; })) / t : null; }
  function buildA(p) { return [[0, p.f2, p.f3, 0, 0], [p.s1, 0, 0, 0, 0], [0, p.s2, 0, 0, 0], [0, 0, p.s3, 0, 0], [0, 0, 0, p.s4, 0]]; }
  function stablePi(p) {
    var A = buildA(p), v = [.2, .2, .2, .2, .2];
    for (var it = 0; it < 3000; it++) { var w = KC.matVec(A, v), s = KC.sum(w); if (!(s > 0)) break; v = w.map(function (x) { return x / s; }); }
    var b = [0, p.f2 * v[1], p.f3 * v[2], 0, 0], t = KC.sum(b);
    return b.map(function (x) { return t ? x / t : 0; });
  }

  /* همه‌ی ۱۴ نوع برای سن‌های ۰ تا ۶۰ فرد کانونی، با یارانه‌ها */
  function kin(p) {
    var U = buildA(p); U[0] = zeros();
    var F = [[0, p.f2, p.f3, 0, 0], zeros(), zeros(), zeros(), zeros()];
    var pi = stablePi(p), K = { U: U, F: F, pi: pi, beta: {} };
    ORDER.forEach(function (k) {
      var sp = SPEC[k], k0 = zeros();
      if (sp.pi) k0 = pi.slice();
      if (sp.mix) pi.forEach(function (w, i) { if (w) k0 = KC.addV(k0, K[sp.mix][i].map(function (x) { return w * x; })); });
      var L = [k0], B = [];
      for (var x = 0; x < 4; x++) {
        var be = sp.e ? KC.matVec(F, KC.e(5, x)) : sp.beta ? KC.matVec(F, K[sp.beta][x]) : zeros();
        B.push(be); L.push(KC.addV(KC.matVec(U, L[x]), be));
      }
      K[k] = L; K.beta[k] = B;
    });
    return K;
  }
  function k0Tex(k) { var sp = SPEC[k]; return sp.pi ? "\\pi" : sp.mix ? "\\sum_i \\pi_i\\," + sp.mix + "(i)" : "0"; }
  function betaTex(k) { var sp = SPEC[k]; return sp.e ? "F\\,e_x" : sp.beta ? "F\\," + sp.beta + "(x)" : "0"; }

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
  function outTable(M, sel) {
    var s = '<table class="kin-out"><thead><tr><th class="corner">سن خویشاوند ↓ / سن فرد کانونی ←</th>' +
      FOC.map(function (f, j) { return '<th data-j="' + j + '"' + (j === sel ? ' class="sel"' : "") + ">" + fa(f) + "</th>"; }).join("") + "</tr></thead><tbody>";
    for (var i = 0; i < 5; i++) {
      s += "<tr><th>" + KC.ages[i] + "</th>";
      for (var j = 0; j < 5; j++) { var v = M[j][i]; s += '<td data-j="' + j + '" class="' + (j === sel ? "sel" : "") + (v < 5e-4 ? " z" : "") + '">' + fa(v, 3) + "</td>"; }
      s += "</tr>";
    }
    return s + '<tr class="tot"><th>جمع</th>' + FOC.map(function (f, j) { return '<td data-j="' + j + '"' + (j === sel ? ' class="sel"' : "") + ">" + fa(KC.sum(M[j]), 3) + "</td>"; }).join("") + "</tr></tbody></table>";
  }

  /* =========================================================
     بخش ۲: شجره‌نامه‌ی ۱۴ نوع
     ========================================================= */
  var COLX = { A: 490, B1: 375, B2: 270, C1: 160, C2: 55 };
  var POS = { h: ["A", 0], g: ["A", 1], d: ["A", 2], F: ["A", 3], a: ["A", 4], b: ["A", 5], c: ["A", 6], m: ["B1", 3], n: ["B2", 3], p: ["B1", 4], q: ["B2", 4], r: ["C1", 2], s: ["C2", 2], t: ["C1", 3], v: ["C2", 3] };
  var BIRTH = [["h", "g"], ["g", "d"], ["g", "r"], ["g", "s"], ["d", "F"], ["d", "m"], ["d", "n"], ["F", "a"], ["a", "b"], ["b", "c"], ["m", "p"], ["n", "q"], ["r", "t"], ["s", "v"]];
  function xy(k) { var p = POS[k]; return [COLX[p[0]], 34 + p[1] * 64]; }

  W.tree = function (b) {
    var K = kin(P0), sel = "s", fsel = 2, NS = "http://www.w3.org/2000/svg";
    var wrap = h("div", { class: "kin-tree" }), info = h("div", { class: "w-out" }), tb = h("div", { class: "tbl" });
    b.appendChild(h("div", { class: "w-cap", text: "روی هر خویشاوند بزن. سبز: چه کسی او را می‌زاید (یارانه). آبی: شرط اولیه از کدام خویشاوندِ مادر می‌آید." }));
    b.appendChild(wrap); b.appendChild(info); b.appendChild(tb);
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 545 450"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "شجره‌نامه‌ی چهارده نوع خویشاوند");
    wrap.appendChild(svg);
    function el(tag, at) { var e = document.createElementNS(NS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
    var defs = el("defs", {});
    ["g", "b"].forEach(function (c) { var m = el("marker", { id: "ar-" + c, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }); m.appendChild(el("path", { d: "M0,0 L10,5 L0,10 z", class: "ar-" + c })); defs.appendChild(m); });
    svg.appendChild(defs);
    var gl = el("g", {}), ghl = el("g", {}), gn = el("g", {});
    svg.appendChild(gl); svg.appendChild(ghl); svg.appendChild(gn);
    BIRTH.forEach(function (pr) { var A = xy(pr[0]), B = xy(pr[1]); gl.appendChild(el("path", { d: "M" + A[0] + "," + (A[1] + 16) + " L" + B[0] + "," + (B[1] - 16), class: "kt-line" })); });
    var nodes = {};
    Object.keys(POS).forEach(function (k) {
      var p = xy(k), g = el("g", { class: "kt-node" + (k === "F" ? " focal" : ""), transform: "translate(" + p[0] + "," + p[1] + ")", tabindex: k === "F" ? -1 : 0 });
      g.appendChild(el("rect", { x: -50, y: -16, width: 100, height: 32, rx: 9 }));
      var t = el("text", { x: 0, y: 5, "text-anchor": "middle" }); t.textContent = k === "F" ? "فرد کانونی" : SHORT[k] + " " + k; g.appendChild(t);
      if (k !== "F") { g.addEventListener("click", function () { sel = k; draw(); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel = k; draw(); } }); }
      gn.appendChild(g); nodes[k] = g;
    });
    tb.addEventListener("click", function (ev) { var c = ev.target.closest("[data-j]"); if (c) { fsel = +c.getAttribute("data-j"); draw(); } });
    function curve(a, c, cls, mk) {
      var A = xy(a), B = xy(c), mx = (A[0] + B[0]) / 2 + (A[1] === B[1] ? 0 : 18), my = (A[1] + B[1]) / 2 - (A[1] === B[1] ? 34 : 0);
      ghl.appendChild(el("path", { d: "M" + A[0] + "," + A[1] + " Q" + mx + "," + my + " " + B[0] + "," + B[1], class: cls, "marker-end": "url(#ar-" + mk + ")" }));
    }
    function draw() {
      var sp = SPEC[sel], src = sp.e ? "F" : sp.beta;
      Object.keys(nodes).forEach(function (k) { nodes[k].classList.toggle("sel", k === sel); nodes[k].classList.toggle("src-g", k === src); nodes[k].classList.toggle("src-b", !!(k === sp.mix || (sp.pi && k === "d"))); });
      ghl.innerHTML = "";
      if (src) curve(src, sel, "kt-g", "g");
      if (sp.mix) curve(sp.mix, sel, "kt-b", "b");
      var who = sp.e ? "خود فرد کانونی" : sp.beta ? NAME[sp.beta] : null;
      info.innerHTML = '<div class="eqline">' + KC.tex("\\hl{" + sel + "(x+1)} = \\rw{U\\," + sel + "(x)} + \\cl{" + betaTex(sel) + "},\\qquad " + sel + "(0) = " + k0Tex(sel)) + "</div>" +
        "<b>" + NAME[sel] + "</b>: " +
        (who ? "یارانه از زایمان " + span("c-green", who) + "؛ " : "یارانه ندارد (بعد از تولد فرد کانونی کسی از این نوع اضافه نمی‌شود)؛ ") +
        (sp.pi ? "شرط اولیه " + span("c-blue", "π") + " است." : sp.mix ? "شرط اولیه: " + span("c-blue", NAME[sp.mix]) + "ِ مادر، وقتی مادر i ساله بود، با وزن π." : "شرط اولیه صفر است (هنگام تولد فرد کانونی هنوز به دنیا نیامده).");
      tb.innerHTML = outTable(K[sel], fsel);
    }
    draw();
  };

  /* =========================================================
     شرط اولیه با مخلوط: k(0) = Σ π_i j(i)
     ========================================================= */
  function mixWidget(def) {
    var LIST = ["m", "r", "s", "t", "p"];
    return function (b) {
      var p = Object.assign({}, P0), t = LIST.indexOf(def);
      var sl = ruleSliders(p, ["f2", "f3", "s1", "s2", "s3"], upd);
      var tr = btnRow(LIST.map(function (k) { return NAME[k] + " " + k; }), function (k) { t = k; upd(); });
      var line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" }), c = cards(["جمع (هنگام تولد فرد کانونی)", "میانگین سن"]);
      b.appendChild(tr); b.appendChild(sl); b.appendChild(line); b.appendChild(c); b.appendChild(out); b.appendChild(resetBtn(sl));
      function upd() {
        tr.pick(t);
        var k = LIST[t], j = SPEC[k].mix, K = kin(p), terms = [];
        K.pi.forEach(function (w, i) { if (w > 1e-6) terms.push("\\cl{" + fmt(w, 3) + "}\\,\\rw{" + pmTex(K[j][i]) + "}"); });
        line.innerHTML = KC.tex("\\hl{" + k + "(0)} = " + terms.join(" + ") + " = \\hl{" + pmTex(K[k][0]) + "}");
        c.children[0].v.textContent = fmt(tot(K[k][0]), 3);
        var m = mean(K[k][0]); c.children[1].v.textContent = m === null ? "–" : fmt(m, 1) + " سال";
        out.innerHTML = span("c-green", "سبز") + ": احتمال اینکه مادر هنگام تولد فرد کانونی در هر گروه سنی باشد (π). " +
          span("c-blue", "آبی") + ": " + NAME[j] + "ِ مادر وقتی مادر به همان گروه سنی رسیده بود، یعنی " + KC.tex(j + "(15)") + " و " + KC.tex(j + "(30)") + ". مادر خودش یک «فرد کانونی» با همین نرخ‌هاست؛ پس این بردارها را از قبل داریم." +
          (k === "m" ? '<div class="w-hint">مادرِ ۱۵ تا ۲۹ ساله تازه به این گروه رسیده و هنوز دختری ندارد؛ برای همین فقط جمله‌ی دوم سهم دارد.</div>' : "");
      }
      upd();
    };
  }
  W.mixM = mixWidget("m");
  W.mixAunt = mixWidget("s");

  /* =========================================================
     یک حرکت با یارانه: k(x+1) = U k(x) + F j(x)
     ========================================================= */
  function stepWidget(def, defx) {
    var LIST = ["n", "p", "q", "s", "t", "v"];
    return function (b) {
      var p = Object.assign({}, P0), t = LIST.indexOf(def), x = defx;
      var sl = ruleSliders(p, ["f2", "f3", "s1", "s2"], upd);
      var tr = btnRow(LIST.map(function (k) { return NAME[k] + " " + k; }), function (k) { t = k; upd(); });
      var steps = btnRow(["۰ ← ۱۵", "۱۵ ← ۳۰", "۳۰ ← ۴۵", "۴۵ ← ۶۰"].map(function (s) { return "فرد کانونی " + s; }), function (k) { x = k; upd(); });
      var l1 = h("div", { class: "eqline" }), l2 = h("div", { class: "eqline" }), bars = box(), out = h("div", { class: "w-out" });
      b.appendChild(tr); b.appendChild(sl);
      b.appendChild(h("div", { class: "w-cap", style: "margin-top:.6rem", text: "حرکت فرد کانونی به گروه سنی بعدی (۱۵ سال بعد):" }));
      b.appendChild(steps); b.appendChild(l1); b.appendChild(l2);
      b.appendChild(h("div", { class: "w-row" }, [h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "نتیجه به تفکیک سن خویشاوند" }), bars]), h("div", { class: "w-col grow" }, [out])]));
      b.appendChild(resetBtn(sl));
      var B = new KC.Bars(bars, KC.ages, { digits: 3 });
      function upd() {
        tr.pick(t); steps.pick(x);
        var k = LIST[t], j = SPEC[k].beta, K = kin(p), cur = K[k][x], nxt = K[k][x + 1], Uk = KC.matVec(K.U, cur), be = K.beta[k][x], jv = K[j][x];
        var f0 = FOC[x], f1 = FOC[x + 1];
        l1.innerHTML = KC.tex("\\cl{F\\," + j + "(" + f0 + ")} = \\rw{" + fmt(p.f2) + "}\\times " + fmt(jv[1], 3) + " + \\rw{" + fmt(p.f3) + "}\\times " + fmt(jv[2], 3) + " = \\cl{" + fmt(be[0], 3) + "}");
        l2.innerHTML = KC.tex("\\hl{" + k + "(" + f1 + ")} = \\rw{" + pmTex(Uk) + "} + \\cl{" + pmTex(be) + "} = \\hl{" + pmTex(nxt) + "}");
        B.set(nxt, Math.max(.6, Math.max.apply(null, nxt)));
        var m = mean(nxt);
        out.innerHTML = "یارانه‌ی " + NAME[k] + " زایمان " + span("c-green", NAME[j]) + " است. فقط " + NAME[j] + "ِ ۱۵ تا ۴۴ ساله در آن سهم دارند (خط اول)." +
          (be[0] < 1e-6 ? '<div class="w-hint">در این حرکت هیچ‌کدام از ' + NAME[j] + " در سن باروری نیستند؛ پس یارانه صفر است.</div>" : "") +
          "<br>جمع: " + span("c-red", fa(tot(nxt), 3)) + (m === null ? "" : " — میانگین سن: " + span("c-red", fa(m, 1)) + " سال");
      }
      upd();
    };
  }
  W.stepN = stepWidget("n", 1);
  W.stepNiece = stepWidget("q", 2);
  W.stepCousin = stepWidget("v", 0);

  /* =========================================================
     بخش ۸: کل شبکه
     ========================================================= */
  W.network = function (b) {
    var p = Object.assign({}, P0), mode = 0;
    var sl = ruleSliders(p, ["f2", "f3", "s1", "s2", "s3", "s4"], upd);
    var mr = btnRow(["تعداد", "میانگین سن", "اگر باروری نصف شود (نسبت)"], function (k) { mode = k; upd(); });
    var tb = h("div", { class: "tbl" }), bars = box(), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(mr); b.appendChild(tb);
    b.appendChild(h("div", { class: "w-cap", text: "کل شبکه (هر ۱۴ نوع) در هر سن فرد کانونی" })); b.appendChild(bars);
    b.appendChild(out); b.appendChild(resetBtn(sl));
    var B = new KC.Bars(bars, FOC.map(function (f) { return "فرد کانونی " + fa(f); }), { digits: 2 });
    function grp(K, ks, x) { var v = zeros(); ks.split("").forEach(function (k) { v = KC.addV(v, K[k][x]); }); return v; }
    function upd() {
      mr.pick(mode);
      var K = kin(p), H = kin(Object.assign({}, p, { f2: p.f2 / 2, f3: p.f3 / 2 }));
      tb.innerHTML = "<table><thead><tr><th>گروه</th>" + FOC.map(function (f) { return "<th>" + fa(f) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        GROUPS.map(function (g) {
          return "<tr><td>" + g[0] + "</td>" + FOC.map(function (f, x) {
            var v = grp(K, g[1], x), s = tot(v);
            if (mode === 0) return "<td" + (s < 5e-4 ? ' class="c-gray"' : "") + ">" + fa(s, 2) + "</td>";
            if (mode === 1) { var m = mean(v); return "<td" + (m === null ? ' class="c-gray"' : "") + ">" + (m === null ? "–" : fa(m, 1)) + "</td>"; }
            var hs = tot(grp(H, g[1], x)); return "<td" + (s < 5e-3 ? ' class="c-gray">–' : ">" + fa(hs / s, 2)) + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody></table>";
      var all = FOC.map(function (f, x) { return ORDER.reduce(function (a, k) { return a + tot(K[k][x]); }, 0); });
      B.set(all, Math.max(5, Math.max.apply(null, all)));
      out.innerHTML = mode === 2 ?
        "هر خانه: تعداد با باروری نصف ÷ تعداد فعلی. خواهران و خاله‌ها حدود " + span("c-red", "نصف") + " می‌شوند (یک بار باروری)، خواهرزاده‌ها و دخترخاله‌ها حدود " + span("c-red", "یک‌چهارم") + " (دو بار باروری)." :
        "اندازه‌ی کل شبکه در طول عمر تقریباً ثابت است (حدود " + fa(Math.min.apply(null, all), 1) + " تا " + fa(Math.max.apply(null, all), 1) + ")، اما ترکیبش عوض می‌شود: در کودکی بیشتر نیاکان و خاله‌ها، در پیری بیشتر نوادگان، خواهرزاده‌ها و دخترخاله‌ها.";
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۵
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "شرط اولیه‌ی خواهران بزرگ‌تر (m) کدام است؟"; },
      mc: function () { return [{ q: "", correct: 2, options: [KC.tex("0"), KC.tex("\\pi"), KC.tex("\\sum_i \\pi_i\\,a(i)"), KC.tex("\\sum_i \\pi_i\\,d(i)")] }]; },
      hint: function () { return "خواهران بزرگ‌تر فرد کانونی همان دختران مادرند، وقتی مادر او را به دنیا آورد."; },
      solution: function () { return "دخترانِ مادر وقتی مادر i ساله بود همان a(i) است (مادر هم یک فرد کانونی با همین نرخ‌هاست)؛ با وزن π میانگین می‌گیریم."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "یارانه‌ی خواهران کوچک‌تر (n) کدام است؟"; },
      mc: function () { return [{ q: "", correct: 1, options: [KC.tex("F\\,e_x"), KC.tex("F\\,d(x)"), KC.tex("F\\,m(x)"), "صفر"] }]; },
      hint: function () { return "چه کسی خواهران کوچک‌تر را به دنیا می‌آورد؟"; },
      solution: function () { return "مادر. پس بردار مادر d(x) در F ضرب می‌شود."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .605, f: .6 } : { p: rndf(.3, .9, 2), f: rndf(.3, .9, 2) }; },
      prompt: function (s) { return "توزیع سن مادران " + KC.tex("\\pi = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + " است. مادرِ ۱۵ تا ۲۹ ساله هنوز دختری ندارد و مادرِ ۳۰ تا ۴۴ ساله " + fa(s.f) + " دختر ۰ تا ۱۴ ساله دارد. فرد کانونی هنگام تولد چند خواهر بزرگ‌تر دارد؟"; },
      fields: function (s) { return [{ label: KC.tex("\\mathbf 1^{\\mathsf T} m(0) ="), answer: (1 - s.p) * s.f, tol: .003 }]; },
      hint: function () { return KC.tex("m(0) = \\pi_2\\,a(15) + \\pi_3\\,a(30)"); },
      solution: function (s) { return KC.tex("m(0) = \\cl{" + fmt(s.p) + "}\\times\\rw{0} + \\cl{" + fmt(1 - s.p) + "}\\times\\rw{" + fmt(s.f) + "} = \\hl{" + fmt((1 - s.p) * s.f, 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return first ? { p: .605, f2: .6, f3: .4 } : { p: rndf(.3, .9, 2), f2: rndf(.3, .9, 2), f3: rndf(.2, .7, 2) }; },
      prompt: function (s) { return "مادر هنگام تولد فرد کانونی " + KC.tex("d(0) = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + " است و باروری (دختر) " + KC.tex("F(1,:) = (0,\\ " + fmt(s.f2) + ",\\ " + fmt(s.f3) + ",\\ 0,\\ 0)") + ". فرد کانونی ۱۵ ساله چند خواهر کوچک‌تر دارد؟"; },
      fields: function (s) { return [{ label: KC.tex("\\mathbf 1^{\\mathsf T} n(15) ="), answer: s.f2 * s.p + s.f3 * (1 - s.p), tol: .003 }]; },
      hint: function () { return KC.tex("n(15) = F\\,d(0)") + "؛ باروری هر گروه ضرب در احتمال بودن مادر در آن گروه."; },
      solution: function (s) { return KC.tex("n(15) = \\rw{" + fmt(s.f2) + "}\\times " + fmt(s.p) + " + \\rw{" + fmt(s.f3) + "}\\times " + fmt(1 - s.p) + " = \\hl{" + fmt(s.f2 * s.p + s.f3 * (1 - s.p), 3) + "}", true); }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { f2: .6, f3: .4 } : { f2: rndf(.3, .9, 2), f3: rndf(.2, .7, 2) }; },
      prompt: function (s) { return "خواهران کوچک‌تر فرد کانونی ۳۰ ساله " + KC.tex("n(30) = (0.232,\\ 0.505,\\ 0,\\ 0,\\ 0)") + " هستند و " + KC.tex("F(1,:) = (0,\\ " + fmt(s.f2) + ",\\ " + fmt(s.f3) + ",\\ 0,\\ 0)") + ". یارانه‌ی خواهرزاده‌های q در حرکت به ۴۵ سالگی چقدر است؟"; },
      fields: function (s) { return [{ label: KC.tex("F\\,n(30) ="), answer: s.f2 * .505, tol: .003 }]; },
      hint: function () { return "فقط خواهرانِ ۱۵ تا ۴۴ ساله بارورند. گروه ۰ تا ۱۴ سهمی ندارد."; },
      solution: function (s) { return KC.tex("F\\,n(30) = 0\\times 0.232 + \\rw{" + fmt(s.f2) + "}\\times 0.505 + \\rw{" + fmt(s.f3) + "}\\times 0 = \\hl{" + fmt(s.f2 * .505, 3) + "}", true); }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "کدام نوع خویشاوند هم شرط اولیه‌ی غیرصفر دارد و هم یارانه؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["خواهران بزرگ‌تر m", "خاله‌های بزرگ‌تر r", "خاله‌های کوچک‌تر s", "خواهران کوچک‌تر n"] }]; },
      hint: function () { return "کدام دسته بعضی‌شان پیش از تولد فرد کانونی به دنیا آمده‌اند و بعضی بعد؟"; },
      solution: function () { return "خاله‌های کوچک‌تر از مادر: بعضی پیش از تولد فرد کانونی هستند (شرط اولیه از n مادر) و مادربزرگ ممکن است بعد از آن هم بزاید (یارانه F g)."; }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) { return { p: first ? .605 : rndf(.3, .9, 2) }; },
      prompt: function (s) { return "فرض کن " + KC.tex("n(15) = (0.521,\\ 0,\\ 0,\\ 0,\\ 0)") + "، " + KC.tex("n(30) = (0.232,\\ 0.505,\\ 0,\\ 0,\\ 0)") + " و " + KC.tex("\\pi = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + ". نوزاد چند خاله‌ی کوچک‌تر از مادر دارد؟"; },
      fields: function (s) { return [{ label: KC.tex("\\mathbf 1^{\\mathsf T} s(0) ="), answer: s.p * .521 + (1 - s.p) * .737, tol: .003 }]; },
      hint: function () { return KC.tex("s(0) = \\pi_2\\,n(15) + \\pi_3\\,n(30)") + "؛ بعد خانه‌ها را جمع بزن."; },
      solution: function (s) { return KC.tex("\\mathbf 1^{\\mathsf T}s(0) = \\cl{" + fmt(s.p) + "}\\times\\rw{0.521} + \\cl{" + fmt(1 - s.p) + "}\\times\\rw{0.737} = \\hl{" + fmt(s.p * .521 + (1 - s.p) * .737, 3) + "}", true); }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "اگر باروری همه‌ی سنین نصف شود، کدام گروه نسبت به حالت فعلی بیشتر کوچک می‌شود؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["مادر", "خواهران", "خاله‌ها", "دخترخاله‌ها"] }]; },
      hint: function () { return "شمار کن: برای ساختن هر گروه چند بار F به کار رفته است؟"; },
      solution: function () { return "دخترخاله‌ها دو بار به باروری وابسته‌اند (مادربزرگ خاله را می‌زاید، خاله دخترخاله را)؛ پس حدود یک‌چهارم می‌شوند. خواهران و خاله‌ها یک بار، پس حدود نصف. مادر تقریباً عوض نمی‌شود. آزمایشگاه بخش ۸ را ببین."; }    },
    {
      id: "q9", level: "متوسط", regen: true,
      gen: function (first) { return { p: first ? .605 : rndf(.3, .9, 2) }; },
      prompt: function (s) { return "خواهران بزرگ‌ترِ مادر وقتی مادر ۱۵ تا ۲۹ ساله بود " + KC.tex("m(15) = (0,\\ 0.230,\\ 0,\\ 0,\\ 0)") + " و وقتی ۳۰ تا ۴۴ ساله بود " + KC.tex("m(30) = (0,\\ 0,\\ 0.221,\\ 0,\\ 0)") + " است. با " + KC.tex("\\pi = (0,\\ " + fmt(s.p) + ",\\ " + fmt(1 - s.p) + ",\\ 0,\\ 0)") + "، نوزاد چند خاله‌ی بزرگ‌تر از مادر دارد؟"; },
      fields: function (s) { return [{ label: KC.tex("\\mathbf 1^{\\mathsf T} r(0) ="), answer: s.p * .23 + (1 - s.p) * .221, tol: .003 }]; },
      hint: function () { return KC.tex("r(0) = \\pi_2\\,m(15) + \\pi_3\\,m(30)"); },
      solution: function (s) { return KC.tex("\\mathbf 1^{\\mathsf T}r(0) = \\cl{" + fmt(s.p) + "}\\times\\rw{0.230} + \\cl{" + fmt(1 - s.p) + "}\\times\\rw{0.221} = \\hl{" + fmt(s.p * .23 + (1 - s.p) * .221, 3) + "}", true); }
    },
    {
      id: "q10", level: "متوسط",
      prompt: function () { return "چرا در جمعیت نمونه فرد کانونی هنگام تولد خواهرزاده ندارد " + KC.tex("(p(0) = 0)") + "؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["چون یارانه‌ی p صفر است.", "چون مادرِ ۱۵ تا ۴۴ ساله هنوز نوه‌ای ندارد؛ b(15) و b(30) صفرند.", "چون خواهرزاده‌ها همیشه بعد از تولد فرد کانونی به دنیا می‌آیند.", "چون π صفر است."] }]; },
      hint: function () { return "شرط اولیه‌ی p مخلوطِ نوه‌های مادر است. زن در جمعیت نمونه از چه سنی نوه دارد؟"; },
      solution: function () { return KC.tex("p(0) = \\sum_i \\pi_i\\,b(i)", true) + "در درس ۴ دیدیم نوه‌ها فقط از ۶۰ سالگی پیدا می‌شوند؛ پس مادرِ ۱۵ تا ۴۴ ساله هنوز نوه ندارد. در جمعیتی با زایمان زودتر این عدد صفر نیست."; }
    },
    {
      id: "q11", level: "سخت",
      prompt: function () { return "خواهران کوچک‌تر فرد کانونی ۳۰ ساله " + KC.tex("n(30) = (0.232,\\ 0.505,\\ 0,\\ 0,\\ 0)") + " هستند. سن وسط گروه‌ها ۷٫۵ و ۲۲٫۵ است. میانگین سن آن‌ها چقدر است؟"; },
      fields: function () { return [{ label: "میانگین سن =", answer: (.232 * 7.5 + .505 * 22.5) / .737, tol: .15 }]; },
      hint: function () { return "هر خانه ضرب در سن وسط گروه، جمع، تقسیم بر جمع بردار."; },
      solution: function () { return KC.tex("\\frac{7.5\\times 0.232 + 22.5\\times 0.505}{0.737} = \\hl{" + fmt((.232 * 7.5 + .505 * 22.5) / .737, 1) + "}", true) + "حدود ۱۸ سال؛ یعنی خواهران کوچک‌تر حدود ۲۰ سال از فرد کانونی کوچک‌ترند (در گروه‌های درشت ۱۵ ساله)."; }
    }
  ];

  KC.bootLesson("l5", W, QUESTIONS);
})();
