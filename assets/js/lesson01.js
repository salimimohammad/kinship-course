/* ===== درس ۱: ویجت‌ها و آزمون =====
   هر ویجت در صفحه با  <div class="widget" data-w="نام" data-title="عنوان"></div>  ساخته می‌شود. */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt, col = KC.col, uncol = KC.uncol;
  var W = {};

  /* ---- کمکی‌ها ---- */
  function q(root, sel) { return root.querySelector(sel); }
  function span(cls, txt, ref) { return '<span class="' + cls + '"' + (ref ? ' data-ref="' + ref + '"' : "") + ">" + txt + "</span>"; }
  function sub(x) { return "<sub>" + x + "</sub>"; }
  function pmTex(v, wrap) { return "\\begin{pmatrix}" + v.map(function (x, i) { var s = fmt(x); return wrap ? wrap(s, i) : s; }).join("\\\\") + "\\end{pmatrix}"; }
  function matTex(M, wrap) { return "\\begin{pmatrix}" + M.map(function (r, i) { return r.map(function (x, j) { var s = fmt(x); return wrap ? wrap(s, i, j) : s; }).join("&"); }).join("\\\\") + "\\end{pmatrix}"; }
  function op(t) { return h("span", { class: "op", html: t }); }
  function tex(t) { return h("span", { class: "mx-name", html: KC.tex(t) }); }
  function box() { return h("div"); }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  var ageW = function (i) { return KC.ages[i] + " ساله"; };

  /* =========================================================
     بخش ۲: بردار
     ========================================================= */
  W.vector = function (b) {
    var def = [40, 30, 20, 10, 5];
    var a = box(), d = box(), c = box(), out = h("div", { class: "w-out" }), note = h("div", { class: "w-hint" });
    b.appendChild(h("div", { class: "w-row" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "بردار جمعیت (عددها را عوض کن)" }), a]),
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "بردار توزیع (سهم هر گروه)" }), d]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "سهم هر گروه سنی" }), c])
    ]));
    b.appendChild(out);
    var mv = new KC.Matrix(a, { id: "n2", data: col(def), name: "n", editable: true, onEdit: upd, cw: "3.8rem" });
    var md = new KC.Matrix(d, { data: col(def), name: "n / \\lVert n \\rVert", digits: 3, cw: "3.8rem" });
    var bars = new KC.Bars(c, KC.ages, { pct: true });
    function upd() {
      var v = uncol(mv.data), t = KC.sum(v);
      var sh = v.map(function (x) { return t ? x / t : 0; });
      md.set(col(sh)); bars.set(sh);
      out.innerHTML = '<div class="eqline">' + KC.tex("\\mathbf{1}^{\\mathsf T} n = " + v.map(fmt).join(" + ") + " = \\hl{" + fmt(t) + "}") + "</div>" +
        "کل جمعیت " + span("c-red", fa(t)) + " نفر است. مثلاً خانه‌ی سوم، " + KC.tex("n_3 = " + fmt(v[2])) + "، یعنی " + fa(v[2]) + " زن " + ageW(2) + "." +
        (t ? " سهم این گروه از کل: " + fa(100 * v[2] / t, 1) + " درصد. جمع بردار توزیع همیشه ۱ است." : "");
    }
    var presets = [
      ["جمعیت نمونه", def, ""],
      ["بردار e₃", [0, 0, 1, 0, 0], "بردار " + KC.tex("e_3") + ": فقط یک نفر، در گروه ۳ (۳۰ تا ۴۴ ساله). در مدل خویشاوندی، فرد کانونی همین بردار است."],
      ["بردار یک‌ها", [1, 1, 1, 1, 1], "بردار " + KC.tex("\\mathbf{1}") + ": همه‌ی خانه‌ها ۱. ابزار جمع زدن است (بخش ۹)."],
      ["بردار صفر", [0, 0, 0, 0, 0], "بردار صفر: هیچ‌کس. مثل دختران یک نوزاد."]
    ];
    var btns = h("div", { class: "w-btns" });
    presets.forEach(function (p) {
      btns.appendChild(h("button", { class: "btn ghost small", type: "button", text: p[0], onclick: function () { mv.set(col(p[1])); note.innerHTML = p[2]; upd(); } }));
    });
    b.appendChild(btns); b.appendChild(note);
    upd();
  };

  /* =========================================================
     بخش ۳: از معادله به ماتریس
     ========================================================= */
  W.equations = function (b) {
    var p = { f2: .6, f3: .4, s1: .97, s2: .96, s3: .93, s4: .85 }, full = false;
    function A() { return [[0, p.f2, p.f3, 0, 0], [p.s1, 0, 0, 0, 0], [0, p.s2, 0, 0, 0], [0, 0, p.s3, 0, 0], [0, 0, 0, p.s4, 0]]; }
    var sl = h("div", { class: "sliders" });
    [["f2", "باروری ۱۵ تا ۲۹ ساله‌ها", 0, 1.5], ["f3", "باروری ۳۰ تا ۴۴ ساله‌ها", 0, 1.5], ["s1", "بقا از گروه ۱ به ۲", 0, 1], ["s2", "بقا از گروه ۲ به ۳", 0, 1], ["s3", "بقا از گروه ۳ به ۴", 0, 1], ["s4", "بقا از گروه ۴ به ۵", 0, 1]].forEach(function (s) {
      sl.appendChild(KC.slider(s[1], s[2], s[3], 0.01, p[s[0]], function (v) { p[s[0]] = v; upd(); }));
    });
    var eq = h("div", { class: "eqline" }), mx = box();
    var tg = h("button", { class: "btn ghost small", type: "button", text: "نمایش همه‌ی جمله‌ها (با صفرها)" });
    tg.addEventListener("click", function () { full = !full; tg.textContent = full ? "فقط جمله‌های غیرصفر" : "نمایش همه‌ی جمله‌ها (با صفرها)"; upd(); });
    b.appendChild(h("div", { class: "w-cap", text: "قانون‌ها را با اسلایدر عوض کن:" }));
    b.appendChild(sl);
    b.appendChild(h("div", { class: "w-row", style: "margin-top:1rem" }, [
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "پنج معادله (روی هر ضریب برو)" }), eq, tg]),
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "ماتریس A (روی هر خانه برو)" }), mx])
    ]));
    var m = new KC.Matrix(mx, { id: "A3", data: A(), name: "A", labels: true, cw: "3.1rem" });
    m.mark("hl-b", m.rowCells(0));
    function upd() {
      var M = A(); m.set(M);
      var lines = M.map(function (row, i) {
        var terms = [];
        row.forEach(function (x, j) {
          if (!(full || i === 0 || x !== 0)) return;
          var c = (i === 0 ? "c-blue " : "") + "ref" + (x === 0 && i !== 0 ? " z" : "");
          terms.push(span(c, fmt(x), "A3:" + (i + 1) + ":" + (j + 1)) + "&thinsp;n" + sub(j + 1) + "(t)");
        });
        return "n" + sub(i + 1) + "(t+1) = " + terms.join(" + ");
      });
      eq.innerHTML = lines.join("<br>");
    }
    upd();
  };

  /* =========================================================
     بخش ۴: خواندن ماتریس + نمودار چرخه‌ی زندگی
     ========================================================= */
  function cellMeaning(i, j, v) {
    var head = "خانه‌ی " + KC.tex("a_{" + (i + 1) + (j + 1) + "} = " + fmt(v)) + " — سطر " + fa(i + 1) + "، ستون " + fa(j + 1) + "؛ «از گروه " + fa(j + 1) + " به گروه " + fa(i + 1) + "». ";
    if (v === 0) return head + "این خانه صفر است: از گروه " + fa(j + 1) + " هیچ‌کس به گروه " + fa(i + 1) + " اضافه نمی‌شود، و در نمودار هم فلشی ندارد.";
    if (i === 0) return head + "هر زن " + ageW(j) + " به‌طور متوسط " + span("c-red", fa(v)) + " دختر نوزاد به گروه ۱ اضافه می‌کند (باروری).";
    if (i === j + 1) return head + "زن " + ageW(j) + " با احتمال " + span("c-red", fa(v)) + " زنده می‌ماند و " + ageW(i) + " می‌شود (بقا).";
    return head + "از هر نفر گروه " + fa(j + 1) + "، ۱۵ سال بعد " + span("c-red", fa(v)) + " نفر به گروه " + fa(i + 1) + " اضافه می‌شود.";
  }
  W.read = function (b) {
    var mx = box(), lc = box(), info = h("div", { class: "w-out" });
    b.appendChild(h("div", { class: "w-row" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "روی هر خانه بزن یا عددش را عوض کن" }), mx]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "نمودار چرخه‌ی زندگی: هر خانه‌ی غیرصفر یک فلش" }), lc])
    ]));
    b.appendChild(info);
    var sel = [1, 0];
    var m = new KC.Matrix(mx, {
      id: "A4", data: KC.toyA(), name: "A", labels: true, editable: true, cw: "3.3rem",
      onEdit: function () { g.set(m.data); show(); },
      onCell: function (i, j) { sel = [i, j]; show(); }
    });
    m.mark("hl-r", [[1, 0]]); m.mark("hl-b", [[0, 1]]);
    var g = new KC.LifeCycle(lc, { id: "lc4", data: KC.toyA(), mirror: "A4", labels: KC.ages });
    function show() {
      var i = sel[0], j = sel[1];
      info.innerHTML = cellMeaning(i, j, m.data[i][j]);
      var nz = 0; m.data.forEach(function (r) { r.forEach(function (x) { if (x) nz++; }); });
      info.innerHTML += '<div class="w-hint">از ۲۵ خانه، ' + fa(nz) + " خانه غیرصفر است؛ پس نمودار " + fa(nz) + " فلش دارد. یک عدد در یک خانه‌ی صفر بنویس تا فلش تازه ظاهر شود.</div>";
    }
    var btns = h("div", { class: "w-btns" }, [h("button", { class: "btn ghost small", type: "button", text: "بازگشت به جمعیت نمونه", onclick: function () { m.set(KC.toyA()); g.set(KC.toyA()); sel = [1, 0]; show(); } })]);
    b.appendChild(btns);
    show();
  };

  /* =========================================================
     بخش ۵: ضرب ماتریس در بردار
     ========================================================= */
  W.matvec = function (b) {
    var s = 0, ma = box(), mn = box(), mr = box(), line = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(h("div", { class: "eqrow scroll" }, [ma, mn, op("="), mr]));
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.6rem", text: "روی هر خانه‌ی نتیجه (قرمز) بزن تا ببینی از کدام سطر ساخته می‌شود:" }));
    b.appendChild(line); b.appendChild(out);
    var A = new KC.Matrix(ma, { id: "A5", data: KC.toyA(), name: "A", editable: true, cw: "3.2rem", onEdit: upd, onCell: function (i) { s = i; upd(); } });
    var N = new KC.Matrix(mn, { id: "n5", data: col([40, 30, 20, 10, 5]), editable: true, cw: "3.2rem", onEdit: upd });
    var Rv = new KC.Matrix(mr, { id: "r5", data: col([0, 0, 0, 0, 0]), cw: "3.6rem", onCell: function (i) { s = i; upd(); } });
    function upd() {
      var M = A.data, n = uncol(N.data), r = KC.matVec(M, n);
      Rv.set(col(r));
      A.mark("hl-b", A.rowCells(s)); N.mark("hl-g", N.allCells()); Rv.mark("hl-r", [[s, 0]]);
      var terms = [], prods = [];
      M[s].forEach(function (x, j) {
        var z = (x === 0 || n[j] === 0) ? " z" : "";
        terms.push('<span class="ref' + z + '" data-ref="A5:' + (s + 1) + ":" + (j + 1) + " n5:" + (j + 1) + ':1">' + span("c-blue", fmt(x)) + " × " + span("c-green", fmt(n[j])) + "</span>");
        prods.push(fmt(x * n[j]));
      });
      line.innerHTML = "(An)" + sub(s + 1) + " = " + terms.join(" + ") + " = " + prods.join(" + ") + " = " + span("c-red", fmt(r[s]));
      var parts = [];
      M[s].forEach(function (x, j) { if (x * n[j]) parts.push(fa(x * n[j]) + " از گروه " + fa(j + 1) + " (" + KC.ages[j] + ")"); });
      out.innerHTML = "خانه‌ی " + fa(s + 1) + " نتیجه: تعداد زنان " + ageW(s) + " پانزده سال بعد = " + span("c-red", fa(r[s])) + "." +
        (parts.length ? " این تعداد از این‌ها آمده: " + parts.join("، ") + "." : " همه‌ی جمله‌ها صفرند.") +
        (s === 0 ? " (سطر اول، باروری است: این‌ها نوزادان‌اند.)" : "") +
        '<div class="w-hint">کل جمعیت: ' + fa(KC.sum(n)) + " ← " + fa(KC.sum(r)) + "</div>";
    }
    var btns = h("div", { class: "w-btns" }, [
      h("button", { class: "btn small", type: "button", text: "سطر قبل", onclick: function () { s = (s + 4) % 5; upd(); } }),
      h("button", { class: "btn small", type: "button", text: "سطر بعد", onclick: function () { s = (s + 1) % 5; upd(); } }),
      h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { A.set(KC.toyA()); N.set(col([40, 30, 20, 10, 5])); s = 0; upd(); } })
    ]);
    b.appendChild(btns);
    upd();
  };

  /* =========================================================
     بخش ۶: پیش‌بینی
     ========================================================= */
  W.project = function (b) {
    var A = KC.toyA(), hist = [], timer = null, MAX = 12;
    var mn = box(), bars = box(), tb = h("div", { class: "tbl" }), tl = h("div", { class: "w-cap" });
    b.appendChild(h("div", { class: "w-row" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "جمعیت شروع (عوض کن)" }), mn]),
      h("div", { class: "w-col grow" }, [tl, bars])
    ]));
    var N = new KC.Matrix(mn, { data: col([100, 0, 0, 0, 0]), name: "n(0)", editable: true, cw: "3.6rem", onEdit: reset });
    var B = new KC.Bars(bars, KC.ages, { digits: 1 });
    var bStep = h("button", { class: "btn", type: "button", text: "۱۵ سال بعد" });
    var bPlay = h("button", { class: "btn ghost", type: "button", text: "▶ پخش" });
    var bReset = h("button", { class: "btn ghost", type: "button", text: "از نو" });
    b.appendChild(h("div", { class: "w-btns" }, [bStep, bPlay, bReset]));
    b.appendChild(tb);
    function reset() { stop(); hist = [uncol(N.data)]; draw(); }
    function step() { if (hist.length > MAX) { stop(); return; } hist.push(KC.matVec(A, hist[hist.length - 1])); draw(); }
    function stop() { if (timer) clearInterval(timer); timer = null; bPlay.textContent = "▶ پخش"; }
    function draw() {
      var t = hist.length - 1, cur = hist[t];
      var mx = Math.max.apply(null, hist.reduce(function (a, v) { return a.concat(v); }, [1]));
      tl.innerHTML = "زمان: " + (t === 0 ? "امروز" : fa(15 * t) + " سال بعد") + " — " + KC.tex("n(" + t + ") = A\\,n(" + Math.max(0, t - 1) + ")") + "، کل: " + span("c-red", fa(KC.sum(cur), 1));
      B.set(cur, mx);
      var rows = hist.map(function (v, k) {
        return "<tr" + (k === t ? ' style="outline:2px solid var(--coral)"' : "") + "><td>" + (k === 0 ? "امروز" : fa(15 * k) + " سال بعد") + "</td>" + v.map(function (x) { return "<td>" + fa(x, 1) + "</td>"; }).join("") + "<td><b>" + fa(KC.sum(v), 1) + "</b></td></tr>";
      });
      tb.innerHTML = "<table><thead><tr><th>زمان</th>" + KC.ages.map(function (a) { return "<th>" + a + "</th>"; }).join("") + "<th>کل</th></tr></thead><tbody>" + rows.join("") + "</tbody></table>";
      bStep.disabled = hist.length > MAX;
    }
    bStep.addEventListener("click", function () { stop(); step(); });
    bPlay.addEventListener("click", function () {
      if (timer) { stop(); return; }
      if (hist.length > MAX) reset();
      bPlay.textContent = "❚❚ توقف"; timer = setInterval(step, 900);
    });
    bReset.addEventListener("click", function () { N.set(col([100, 0, 0, 0, 0])); reset(); });
    reset();
  };

  /* =========================================================
     بخش ۷: جدا کردن U و F
     ========================================================= */
  W.uf = function (b) {
    var ma = box(), mu = box(), mf = box(), info = h("div", { class: "w-out", text: "روی یک خانه برو تا ببینی جزو کدام تکه است." });
    var split = h("div", { class: "eqrow scroll", style: "margin-top:.6rem" }, [op("="), mu, op("+"), mf]);
    split.hidden = true;
    b.appendChild(h("div", { class: "eqrow scroll" }, [ma]));
    var tg = h("button", { class: "btn", type: "button", text: "جدا کن: A = U + F" });
    b.appendChild(h("div", { class: "w-btns" }, [tg]));
    b.appendChild(split); b.appendChild(info);
    function say(i, j, on) {
      if (!on) return;
      var v = Am.data[i][j];
      info.innerHTML = i === 0
        ? "سطر اول ← " + span("c-red", "جزو F (باروری)") + ": " + (v ? "نوزادانی که هر زن " + ageW(j) + " به دنیا می‌آورد: " + fa(v) : "این گروه بچه نمی‌آورد (صفر).")
        : span("c-blue", "جزو U (بقا)") + ": " + (v ? "احتمال اینکه زن " + ageW(j) + " زنده بماند و به گروه " + fa(i + 1) + " برود: " + fa(v) : "صفر؛ از گروه " + fa(j + 1) + " کسی به گروه " + fa(i + 1) + " نمی‌رود.");
    }
    var Am = new KC.Matrix(ma, { id: "A7", data: KC.toyA(), name: "A", editable: true, cw: "3.2rem", link: ["U7", "F7"], onEdit: upd, onHover: say });
    var Um = new KC.Matrix(mu, { id: "U7", data: KC.toyU(), name: "U", cw: "3.1rem", link: ["A7"], onHover: say });
    var Fm = new KC.Matrix(mf, { id: "F7", data: KC.toyF(), name: "F", cw: "3.1rem", link: ["A7"], onHover: say });
    function upd() {
      var A = Am.data, U = A.map(function (r, i) { return i === 0 ? r.map(function () { return 0; }) : r.slice(); }), F = A.map(function (r, i) { return i === 0 ? r.slice() : r.map(function () { return 0; }); });
      Um.set(U); Fm.set(F);
      var uc = [], fc = [];
      A.forEach(function (r, i) { r.forEach(function (x, j) { if (x) (i === 0 ? fc : uc).push([i, j]); }); });
      Am.mark("hl-b", uc); Am.mark("hl-r", fc); Um.mark("hl-b", uc); Fm.mark("hl-r", fc);
    }
    tg.addEventListener("click", function () { split.hidden = !split.hidden; tg.textContent = split.hidden ? "جدا کن: A = U + F" : "دوباره یکی کن"; });
    upd();
  };

  /* =========================================================
     بخش ۸: A به توان دو در برابر ضرب خانه‌به‌خانه
     ========================================================= */
  W.square = function (b) {
    var si = 2, sj = 0;
    var me = box(), ml = box(), mr = box(), ms = box(), mh = box();
    var parts = h("div", { class: "eqline", style: "font-size:1.1rem" });
    var terms = h("div", { class: "eqline" }), out = h("div", { class: "w-out" });
    b.appendChild(h("div", { class: "w-row" }, [
      h("div", { class: "w-col" }, [h("div", { class: "w-cap", text: "ماتریس A (می‌توانی عوض کنی)" }), me]),
      h("div", { class: "w-col grow" }, [h("div", { class: "w-cap", text: "اجزای فرمول (روی هر جزء برو):" }), parts])
    ]));
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.8rem", text: "ضرب ماتریسی: روی هر خانه‌ی A² بزن" }));
    b.appendChild(h("div", { class: "eqrow scroll" }, [ml, op("×"), mr, op("="), ms]));
    b.appendChild(terms);
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.8rem", text: "ضرب خانه‌به‌خانه (غلط برای ۳۰ سال):" }));
    b.appendChild(h("div", { class: "eqrow scroll" }, [mh]));
    b.appendChild(out);
    var pick = function (i, j) { si = i; sj = j; upd(); };
    var E = new KC.Matrix(me, { id: "A8", data: KC.toyA(), name: "A", labels: true, editable: true, cw: "3.1rem", onEdit: upd });
    var L = new KC.Matrix(ml, { id: "A8L", data: KC.toyA(), name: "A", labels: true, cw: "2.9rem" });
    var R = new KC.Matrix(mr, { id: "A8R", data: KC.toyA(), labels: true, cw: "2.9rem" });
    var S = new KC.Matrix(ms, { id: "A8S", data: KC.toyA(), labels: true, cw: "3.4rem", digits: 4, onCell: pick, link: ["A8H"] });
    var H = new KC.Matrix(mh, { id: "A8H", data: KC.toyA(), name: "A \\circ A", labels: true, cw: "3.4rem", digits: 4, onCell: pick, link: ["A8S"] });
    S.el.querySelector(".mx").insertBefore(h("span", { class: "mx-name", html: KC.tex("A^2") }), S.el.querySelector(".mx-frame"));

    parts.innerHTML =
      '<span class="pt" data-p="res">' + KC.tex("\\hl{(A^2)_{ij}}") + "</span> = " +
      '<span class="pt" data-p="sum">' + KC.tex("\\sum_k") + "</span> " +
      '<span class="pt" data-p="row">' + KC.tex("\\rw{a_{ik}}") + "</span>&thinsp;" +
      '<span class="pt" data-p="col">' + KC.tex("\\cl{a_{kj}}") + "</span>";
    parts.querySelectorAll(".pt").forEach(function (el) {
      el.classList.add("ref");
      var p = el.getAttribute("data-p"), cells = function () {
        if (p === "res") return [[S, [[si, sj]]]];
        if (p === "row") return [[L, L.rowCells(si)]];
        if (p === "col") return [[R, R.colCells(sj)]];
        return [[L, L.rowCells(si)], [R, R.colCells(sj)]];
      };
      el.addEventListener("mouseenter", function () { cells().forEach(function (x) { x[1].forEach(function (c) { x[0].glow(c[0], c[1], true); }); }); });
      el.addEventListener("mouseleave", function () { cells().forEach(function (x) { x[1].forEach(function (c) { x[0].glow(c[0], c[1], false); }); }); });
    });

    function upd() {
      var A = E.data, A2 = KC.matMul(A, A), AH = KC.had(A, A);
      L.set(A); R.set(A); S.set(A2); H.set(AH);
      L.mark("hl-b", L.rowCells(si)); R.mark("hl-g", R.colCells(sj)); S.mark("hl-r", [[si, sj]]); H.mark("hl-r", [[si, sj]]);
      var t = [], paths = [];
      for (var k = 0; k < A.length; k++) {
        var x = A[si][k], y = A[k][sj], z = (x * y) === 0 ? " z" : "";
        t.push('<span class="ref' + z + '" data-ref="A8L:' + (si + 1) + ":" + (k + 1) + " A8R:" + (k + 1) + ":" + (sj + 1) + '">' + span("c-blue", fmt(x)) + " × " + span("c-green", fmt(y)) + "</span>");
        if (x * y) paths.push("از گروه " + fa(sj + 1) + " به گروه " + fa(k + 1) + "، بعد از گروه " + fa(k + 1) + " به گروه " + fa(si + 1) + " (" + KC.tex("k = " + (k + 1)) + "): " + KC.tex("\\cl{" + fmt(y) + "} \\times \\rw{" + fmt(x) + "} = \\hl{" + fmt(x * y) + "}"));
      }
      terms.innerHTML = "(A²)" + sub("" + (si + 1) + (sj + 1)) + " = " + t.join(" + ") + " = " + span("c-red", fmt(A2[si][sj]));
      out.innerHTML =
        "<b>ضرب ماتریسی:</b> " + KC.tex("(A^2)_{" + (si + 1) + (sj + 1) + "} = " + fmt(A2[si][sj])) + "؛ " +
        (paths.length ? "مسیرهای ۳۰ ساله: <br>" + paths.join("<br>") : "هیچ مسیر ۳۰ ساله‌ای از گروه " + fa(sj + 1) + " به گروه " + fa(si + 1) + " نیست.") +
        "<br><b>ضرب خانه‌به‌خانه:</b> " + KC.tex("(A\\circ A)_{" + (si + 1) + (sj + 1) + "} = a_{" + (si + 1) + (sj + 1) + "}^2 = " + fmt(AH[si][sj])) + "؛ " +
        (KC.round(AH[si][sj], 6) === KC.round(A2[si][sj], 6)
          ? "اینجا اتفاقی هر دو یکی شدند، ولی روش غلط است."
          : span("c-red", "غلط") + ". فقط به خود خانه‌ی " + KC.tex("a_{" + (si + 1) + (sj + 1) + "}") + " نگاه می‌کند و فراموش می‌کند که بعد از ۱۵ سال اول، آدم در گروه دیگری است.");
    }
    var sample = h("div", { class: "w-btns" });
    [[2, 0], [0, 1], [0, 0], [1, 1]].forEach(function (c) {
      sample.appendChild(h("button", { class: "btn ghost small", type: "button", html: KC.tex("(A^2)_{" + (c[0] + 1) + (c[1] + 1) + "}"), onclick: function () { pick(c[0], c[1]); } }));
    });
    sample.appendChild(h("button", { class: "btn ghost small", type: "button", text: "بازگشت به عددهای درس", onclick: function () { E.set(KC.toyA()); upd(); } }));
    b.insertBefore(sample, b.children[1]);
    upd();
  };

  /* =========================================================
     بخش ۹: ضرب هادامارد و بردار یک‌ها
     ========================================================= */
  W.hadamard = function (b) {
    var mf = box(), mn = box(), mr = box(), out = h("div", { class: "w-out" });
    b.appendChild(h("div", { class: "eqrow scroll" }, [mf, op("∘"), mn, op("="), mr]));
    b.appendChild(out);
    var F = new KC.Matrix(mf, { id: "f9", data: col([0, .6, .4, 0, 0]), name: "F(1,:)^{\\mathsf T}", editable: true, cw: "3.2rem", onEdit: upd });
    var N = new KC.Matrix(mn, { id: "n9", data: col([40, 30, 20, 10, 5]), name: "n", editable: true, cw: "3.2rem", onEdit: upd });
    var Rm = new KC.Matrix(mr, { id: "r9", data: col([0, 0, 0, 0, 0]), cw: "3.4rem", link: ["f9", "n9"] });
    F.o.link = ["n9", "r9"]; N.o.link = ["f9", "r9"];
    function upd() {
      var f = uncol(F.data), n = uncol(N.data), r = f.map(function (x, i) { return x * n[i]; }), t = KC.sum(r);
      Rm.set(col(r)); F.mark("hl-b", F.allCells()); N.mark("hl-g", N.allCells()); Rm.mark("hl-r", Rm.allCells());
      var sh = r.map(function (x, i) { return x ? fa(100 * x / t, 0) + " درصد از مادران " + ageW(i) : null; }).filter(Boolean);
      out.innerHTML = "جمع نوزادان: " + KC.tex("\\mathbf 1^{\\mathsf T}(F(1,:)^{\\mathsf T}\\circ n) = " + r.map(fmt).join("+") + " = \\hl{" + fmt(t) + "}") +
        (t ? "<br>سهم مادران: " + sh.join("؛ ") + ". در مدل خویشاوندی همین سهم‌ها می‌گویند مادر فرد کانونی هنگام تولد او چند ساله بوده است." : "");
    }
    upd();
  };

  /* =========================================================
     پیوند با خویشاوندی: دختران و نوه‌های فرد کانونی
     ========================================================= */
  W.kin = function (b) {
    var f2 = .6, f3 = .4, x = 3;
    var sl = h("div", { class: "sliders" }, [
      KC.slider("باروری ۱۵ تا ۲۹ ساله‌ها", 0, 1.5, .01, f2, function (v) { f2 = v; upd(); }),
      KC.slider("باروری ۳۰ تا ۴۴ ساله‌ها", 0, 1.5, .01, f3, function (v) { f3 = v; upd(); })
    ]);
    var ages = h("div", { class: "w-btns" });
    var abtn = [0, 15, 30, 45, 60].map(function (a, k) {
      var bt = h("button", { class: "btn ghost small", type: "button", text: "فرد کانونی " + fa(a) + " ساله", onclick: function () { x = k; upd(); } });
      ages.appendChild(bt); return bt;
    });
    var sym1 = h("div", { class: "eqline" }), num1 = h("div", { class: "eqrow scroll" });
    var sym2 = h("div", { class: "eqline" }), num2 = h("div", { class: "eqrow scroll" });
    var out = h("div", { class: "w-out" }), tb = h("div", { class: "tbl" });
    b.appendChild(h("div", { class: "w-cap", text: "سن فرد کانونی را انتخاب کن:" }));
    b.appendChild(ages);
    b.appendChild(h("h4", { text: "دختران (a)", style: "margin:.8rem 0 0;color:var(--mint-ink)" }));
    b.appendChild(sym1); b.appendChild(num1);
    b.appendChild(h("h4", { text: "نوه‌ها (b)", style: "margin:.8rem 0 0;color:var(--mint-ink)" }));
    b.appendChild(sym2); b.appendChild(num2);
    b.appendChild(out);
    b.appendChild(h("div", { class: "w-cap", style: "margin-top:.8rem", text: "باروری را عوض کن و ببین شبکه چطور تغییر می‌کند:" }));
    b.appendChild(sl); b.appendChild(tb);
    var vec = function (v, cls) { var e = box(); var m = new KC.Matrix(e, { data: col(v), cw: "3.4rem" }); m.mark(cls, m.allCells()); return e; };
    function upd() {
      var U = KC.toyU(), F = [[0, f2, f3, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
      var a = [[0, 0, 0, 0, 0]], bb = [[0, 0, 0, 0, 0]];
      for (var k = 0; k < 4; k++) {
        a.push(KC.addV(KC.matVec(U, a[k]), KC.matVec(F, KC.e(5, k))));
        bb.push(KC.addV(KC.matVec(U, bb[k]), KC.matVec(F, a[k])));
      }
      abtn.forEach(function (bt, k) { bt.className = "btn small" + (k === x ? "" : " ghost"); });
      var A = 15 * x, P = 15 * (x - 1);
      num1.innerHTML = ""; num2.innerHTML = "";
      if (x === 0) {
        sym1.innerHTML = KC.tex("a(0) = 0"); sym2.innerHTML = KC.tex("b(0) = 0");
        out.innerHTML = "فرد کانونی تازه به دنیا آمده است؛ نه دختری دارد، نه نوه‌ای. بردار شروع هر دو صفر است.";
      } else {
        sym1.innerHTML = KC.tex("\\hl{a(" + A + ")} = \\rw{U\\,a(" + P + ")} + \\cl{F\\,e_{" + x + "}}");
        sym2.innerHTML = KC.tex("\\hl{b(" + A + ")} = \\rw{U\\,b(" + P + ")} + \\cl{F\\,a(" + P + ")}");
        [num1, vec(a[x], "hl-r"), op("="), vec(KC.matVec(U, a[x - 1]), "hl-b"), op("+"), vec(KC.matVec(F, KC.e(5, x - 1)), "hl-g")].slice(1).forEach(function (e) { num1.appendChild(e); });
        [vec(bb[x], "hl-r"), op("="), vec(KC.matVec(U, bb[x - 1]), "hl-b"), op("+"), vec(KC.matVec(F, a[x - 1]), "hl-g")].forEach(function (e) { num2.appendChild(e); });
        out.innerHTML = "فرد کانونی " + fa(A) + " ساله، به‌طور متوسط " + span("c-red", fa(KC.sum(a[x]), 3)) + " دختر و " + span("c-red", fa(KC.sum(bb[x]), 3)) + " نوه دارد." +
          '<br><span class="c-blue">آبی:</span> دختران (یا نوه‌های) ۱۵ سال پیش که با ' + KC.tex("U") + " یک گروه پیر شدند و بعضی مردند. " +
          '<span class="c-green">سبز:</span> نوزادان تازه. برای دختران، زایمان خود فرد کانونی در ' + KC.ages[x - 1] + " سالگی؛ برای نوه‌ها، زایمان دخترانش.";
      }
      tb.innerHTML = "<table><thead><tr><th>سن فرد کانونی</th>" + [0, 15, 30, 45, 60].map(function (g, k) { return "<th" + (k === x ? ' style="background:var(--peach)"' : "") + ">" + fa(g) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        "<tr><td>تعداد دختران</td>" + a.map(function (v) { return "<td>" + fa(KC.sum(v), 3) + "</td>"; }).join("") + "</tr>" +
        "<tr><td>تعداد نوه‌ها</td>" + bb.map(function (v) { return "<td>" + fa(KC.sum(v), 3) + "</td>"; }).join("") + "</tr></tbody></table>";
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۱
     ========================================================= */
  var A0 = KC.toyA();
  var randVec = function () { return [rnd(5, 40), rnd(5, 40), rnd(5, 30), rnd(2, 20), rnd(1, 10)]; };
  var QUESTIONS = [
    {
      id: "q1", level: "آسان", regen: true,
      gen: function (first) { return { m: first ? [10, 20, 10, 5, 2] : randVec() }; },
      prompt: function (s) { return "بردار جمعیت:" + KC.tex("m = " + pmTex(s.m), true) + "خانه‌ی " + KC.tex("m_3") + " چقدر است؟ کل جمعیت " + KC.tex("\\mathbf 1^{\\mathsf T} m") + " چقدر است؟"; },
      fields: function (s) { return [{ label: KC.tex("m_3 ="), answer: s.m[2] }, { label: KC.tex("\\mathbf 1^{\\mathsf T} m ="), answer: KC.sum(s.m) }]; },
      hint: function () { return "خانه‌ی " + KC.tex("m_3") + " عدد سوم بردار است، از بالا. برای کل، همه‌ی خانه‌ها را جمع بزن."; },
      solution: function (s) { return KC.tex("m = " + pmTex(s.m, function (x, i) { return i === 2 ? "\\hl{" + x + "}" : x; }), true) + "خانه‌ی سوم " + fa(s.m[2]) + " است؛ یعنی " + fa(s.m[2]) + " زن ۳۰ تا ۴۴ ساله." + KC.tex("\\mathbf 1^{\\mathsf T} m = " + s.m.join(" + ") + " = \\hl{" + KC.sum(s.m) + "}", true); }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "معنی دو خانه‌ی ماتریس " + KC.tex("A") + " را انتخاب کن." + KC.tex("A = " + matTex(A0, function (x, i, j) { return (i === 1 && j === 0) ? "\\hl{" + x + "}" : (i === 0 && j === 1) ? "\\rw{" + x + "}" : x; }), true); },
      mc: function () {
        return [
          { q: "خانه‌ی قرمز " + KC.tex("a_{21} = 0.97") + " یعنی:", correct: 0, options: ["زن ۰ تا ۱۴ ساله با احتمال ۰٫۹۷ زنده می‌ماند و ۱۵ تا ۲۹ ساله می‌شود.", "هر زن ۱۵ تا ۲۹ ساله ۰٫۹۷ دختر به گروه ۱ اضافه می‌کند.", "۹۷ درصد زنان ۱۵ تا ۲۹ ساله به گروه ۱ برمی‌گردند.", "۹۷ درصد کل جمعیت در گروه ۲ است."] },
          { q: "خانه‌ی آبی " + KC.tex("a_{12} = 0.6") + " یعنی:", correct: 1, options: ["زن ۰ تا ۱۴ ساله با احتمال ۰٫۶ زنده می‌ماند.", "هر زن ۱۵ تا ۲۹ ساله به‌طور متوسط ۰٫۶ دختر نوزاد به گروه ۱ اضافه می‌کند.", "۶۰ درصد نوزادان به گروه ۲ می‌رسند.", "سهم گروه ۲ از نوزادان ۶۰ درصد است."] }
        ];
      },
      hint: function () { return "قانون خواندن: " + span("c-red", "ستون = از کجا، سطر = به کجا") + ". " + KC.tex("a_{21}") + " یعنی از گروه ۱ به گروه ۲."; },
      solution: function () { return KC.tex("a_{21}") + " (سطر ۲، ستون ۱): از گروه ۱ به گروه ۲؛ بقا. " + KC.tex("a_{12}") + " (سطر ۱، ستون ۲): از گروه ۲ به گروه ۱؛ زایمان، چون هر چه وارد گروه ۱ شود نوزاد است."; }
    },
    {
      id: "q3", level: "آسان", regen: true,
      gen: function (first) { return { i: first ? 3 : rnd(0, 4) }; },
      prompt: function (s) { return "بردار " + KC.tex("e_" + (s.i + 1)) + " را بنویس (پنج خانه) و بگو چه کسی را نشان می‌دهد."; },
      fields: function (s) { return [0, 1, 2, 3, 4].map(function (k) { return { label: "خانه‌ی " + fa(k + 1), answer: k === s.i ? 1 : 0, tol: 0 }; }); },
      mc: function (s) { return [{ q: "این بردار چه کسی است؟", correct: s.i, options: KC.ages.map(function (a) { return "یک زن " + a + " ساله"; }) }]; },
      hint: function (s) { return "بردار " + KC.tex("e_i") + " همه‌جا صفر است، جز خانه‌ی " + KC.tex("i") + " که ۱ است. اینجا " + KC.tex("i = " + (s.i + 1)) + "."; },
      solution: function (s) { return KC.tex("e_" + (s.i + 1) + " = " + pmTex(KC.e(5, s.i), function (x, k) { return k === s.i ? "\\hl{1}" : x; }), true) + "یک نفر در گروه " + fa(s.i + 1) + " (" + KC.ages[s.i] + " ساله). در مدل خویشاوندی، فرد کانونی همین بردار است."; }
    },
    {
      id: "q4", level: "متوسط", regen: true,
      gen: function (first) { return { m: first ? [10, 20, 10, 5, 2] : randVec() }; },
      prompt: function (s) { return "حاصل " + KC.tex("A\\,m") + " را خانه به خانه حساب کن. بعد کل جمعیت ۱۵ سال بعد را بنویس." + KC.tex("m = " + pmTex(s.m), true); },
      fields: function (s) { var r = KC.matVec(A0, s.m); return r.map(function (x, k) { return { label: KC.tex("(Am)_" + (k + 1) + " ="), answer: x }; }).concat([{ label: "کل =", answer: KC.sum(r) }]); },
      hint: function () { return "برای خانه‌ی " + KC.tex("i") + " نتیجه، " + span("c-blue", "سطر i ماتریس") + " را بردار، هر عددش را در عدد هم‌ردیفش در " + span("c-green", "بردار") + " ضرب کن و جمع بزن. سطر اول دو جمله‌ی غیرصفر دارد: " + KC.tex("0.6\\,m_2 + 0.4\\,m_3") + "."; },
      solution: function (s) {
        var m = s.m, r = KC.matVec(A0, m);
        return KC.tex("\\begin{aligned}(Am)_1 &= \\rw{0.6}\\times\\cl{" + m[1] + "} + \\rw{0.4}\\times\\cl{" + m[2] + "} = \\hl{" + fmt(r[0]) + "}\\\\(Am)_2 &= \\rw{0.97}\\times\\cl{" + m[0] + "} = \\hl{" + fmt(r[1]) + "}\\\\(Am)_3 &= \\rw{0.96}\\times\\cl{" + m[1] + "} = \\hl{" + fmt(r[2]) + "}\\\\(Am)_4 &= \\rw{0.93}\\times\\cl{" + m[2] + "} = \\hl{" + fmt(r[3]) + "}\\\\(Am)_5 &= \\rw{0.85}\\times\\cl{" + m[3] + "} = \\hl{" + fmt(r[4]) + "}\\end{aligned}", true) +
          "کل: " + fa(KC.sum(m)) + " ← " + fa(KC.sum(r)) + ".";
      }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) {
        var sc = [
          { t: "باروری زنان ۳۰ تا ۴۴ ساله از ۰٫۴ به ۰٫۵ برسد", c: 0, uf: 1, cell: [0, 2], v: .5 },
          { t: "باروری زنان ۱۵ تا ۲۹ ساله از ۰٫۶ به ۰٫۷ برسد", c: 2, uf: 1, cell: [0, 1], v: .7 },
          { t: "بقای زنان ۳۰ تا ۴۴ ساله (رسیدن به ۴۵ تا ۵۹) از ۰٫۹۳ به ۰٫۹ برسد", c: 3, uf: 0, cell: [3, 2], v: .9 },
          { t: "بقای دختران ۰ تا ۱۴ ساله از ۰٫۹۷ به ۰٫۹۹ برسد", c: 1, uf: 0, cell: [1, 0], v: .99 }
        ];
        return first ? sc[0] : sc[rnd(0, 3)];
      },
      prompt: function (s) { return "اگر " + s.t + "، کدام خانه‌ی " + KC.tex("A") + " عوض می‌شود؟ این خانه جزو " + KC.tex("U") + " است یا " + KC.tex("F") + "؟"; },
      mc: function (s) {
        return [
          { q: "کدام خانه؟", correct: s.c, options: ["a_{13}", "a_{21}", "a_{12}", "a_{43}"].map(function (t) { return KC.tex(t); }) },
          { q: "جزو کدام تکه؟", correct: s.uf, options: [KC.tex("U") + " (بقا)", KC.tex("F") + " (باروری)"] }
        ];
      },
      hint: function () { return "ستون = گروهی که تغییر از آن شروع می‌شود؛ سطر = گروهی که آدم‌ها به آن می‌روند. هر چه به گروه ۱ (سطر اول) برود، نوزاد است."; },
      solution: function (s) {
        var M = KC.clone(A0); M[s.cell[0]][s.cell[1]] = s.v;
        return "خانه‌ی " + KC.tex("a_{" + (s.cell[0] + 1) + (s.cell[1] + 1) + "}") + " (سطر " + fa(s.cell[0] + 1) + "، ستون " + fa(s.cell[1] + 1) + "). " + (s.uf ? "جزو " + KC.tex("F") + " است، چون در سطر اول است و نوزاد می‌سازد." : "جزو " + KC.tex("U") + " است، چون همان آدم‌ها زنده می‌مانند و یک گروه جلو می‌روند.") +
          KC.tex("A = " + matTex(M, function (x, i, j) { return (i === s.cell[0] && j === s.cell[1]) ? "\\hl{" + x + "}" : x; }), true);
      }
    },
    {
      id: "q6", level: "متوسط", regen: true,
      gen: function (first) { return { v: first ? [100, 50, 20] : [rnd(20, 120), rnd(10, 80), rnd(5, 50)] }; },
      prompt: function (s) { return "یک جمعیت سه‌گروهی داریم: از گروه ۱ به ۲، ۹۰ درصد زنده می‌مانند؛ از گروه ۲ به ۳، ۸۰ درصد. گروه ۲ به ازای هر زن ۰٫۵ دختر و گروه ۳، ۰٫۳ دختر می‌آورد؛ گروه ۳ گروه سنی بعدی ندارد و بیرون می‌رود. ماتریس " + KC.tex("B") + " را بساز و حاصل این ضرب را حساب کن:" + KC.tex("B\\," + pmTex(s.v), true); },
      fields: function (s) { var r = KC.matVec([[0, .5, .3], [.9, 0, 0], [0, .8, 0]], s.v); return r.map(function (x, k) { return { label: "خانه‌ی " + fa(k + 1), answer: x }; }); },
      hint: function () { return "اول ماتریس را بنویس: باروری‌ها در سطر اول، بقاها زیر قطر اصلی." + KC.tex("B = \\begin{pmatrix} 0 & ? & ? \\\\ ? & 0 & 0 \\\\ 0 & ? & 0 \\end{pmatrix}", true); },
      solution: function (s) {
        var v = s.v, r = KC.matVec([[0, .5, .3], [.9, 0, 0], [0, .8, 0]], v);
        return KC.tex("B = \\begin{pmatrix} 0 & 0.5 & 0.3 \\\\ 0.9 & 0 & 0 \\\\ 0 & 0.8 & 0 \\end{pmatrix}", true) +
          KC.tex("B\\," + pmTex(v, function (x) { return "\\cl{" + x + "}"; }) + " = \\begin{pmatrix} \\rw{0.5}\\times\\cl{" + v[1] + "} + \\rw{0.3}\\times\\cl{" + v[2] + "} \\\\ \\rw{0.9}\\times\\cl{" + v[0] + "} \\\\ \\rw{0.8}\\times\\cl{" + v[1] + "} \\end{pmatrix} = " + pmTex(r, function (x) { return "\\hl{" + x + "}"; }), true);
      }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) {
        var A2 = KC.matMul(A0, A0), nz = [];
        A2.forEach(function (r, i) { r.forEach(function (x, j) { if (x) nz.push([i, j]); }); });
        var c = first ? [0, 1] : nz[rnd(0, nz.length - 1)];
        return { i: c[0], j: c[1], v: A2[c[0]][c[1]] };
      },
      prompt: function (s) { var i = s.i + 1, j = s.j + 1; return "خانه‌ی " + KC.tex("(A^2)_{" + i + j + "}") + " را خودت حساب کن (سطر " + fa(i) + "، ستون " + fa(j) + ")." + KC.tex("A = " + matTex(A0), true); },
      fields: function (s) { return [{ label: KC.tex("(A^2)_{" + (s.i + 1) + (s.j + 1) + "} ="), answer: s.v, tol: 0.0006 }]; },
      mc: function (s) {
        var a = A0[s.i][s.j];
        return [{ q: "کسی می‌گوید «کافی است " + KC.tex("a_{" + (s.i + 1) + (s.j + 1) + "}") + " را به توان دو برسانیم» (یعنی " + fmt(a * a) + "). چرا این درست نیست؟", correct: 0, options: [
          "چون بعد از ۱۵ سال اول، آدم در گروه دیگری است؛ باید همه‌ی گروه‌های وسط راه (" + KC.tex("k") + ") را امتحان کرد و جمع زد.",
          "چون به جای توان دو باید جذر گرفت.",
          "چون باید سطر و ستون را جابه‌جا کرد.",
          "درست است؛ دو روش همیشه یکی‌اند."] }];
      },
      hint: function (s) { return span("c-blue", "سطر " + fa(s.i + 1)) + " از " + KC.tex("A") + " را در " + span("c-green", "ستون " + fa(s.j + 1)) + " از " + KC.tex("A") + " ضرب کن: اولی در اولی، دومی در دومی، و جمع بزن." + KC.tex("(A^2)_{ij} = \\sum_k \\rw{a_{ik}}\\,\\cl{a_{kj}}", true); },
      solution: function (s) {
        var i = s.i, j = s.j, terms = [], paths = [];
        for (var k = 0; k < 5; k++) { terms.push("\\rw{" + fmt(A0[i][k]) + "}\\times\\cl{" + fmt(A0[k][j]) + "}"); if (A0[i][k] * A0[k][j]) paths.push("از گروه " + fa(j + 1) + " به گروه " + fa(k + 1) + "، بعد به گروه " + fa(i + 1)); }
        return KC.tex("A = " + matTex(A0, function (x, r, c) { return r === i ? "\\rw{" + x + "}" : c === j ? "\\cl{" + x + "}" : x; }), true) +
          KC.tex(terms.join(" + ") + " = \\hl{" + fmt(s.v) + "}", true) + "مسیر: " + paths.join("؛ ") + ". به توان دو رساندن خود خانه این مسیر را نمی‌بیند.";
      }
    },
    {
      id: "q8", level: "سخت", regen: true,
      gen: function (first) { return { m: first ? [10, 20, 10, 5, 2] : randVec() }; },
      prompt: function (s) { return "بردار " + KC.tex("F(1,:)^{\\mathsf T}\\circ m") + " را حساب کن. چند درصد نوزادان ۱۵ سال بعد مادری ۱۵ تا ۲۹ ساله دارند؟" + KC.tex("F(1,:)^{\\mathsf T} = " + pmTex([0, .6, .4, 0, 0]) + ",\\quad m = " + pmTex(s.m), true); },
      fields: function (s) {
        var r = [0, .6 * s.m[1], .4 * s.m[2], 0, 0];
        return r.map(function (x, k) { return { label: "خانه‌ی " + fa(k + 1), answer: x }; }).concat([{ label: "درصد =", answer: 100 * r[1] / (r[1] + r[2]), tol: 0.6 }]);
      },
      hint: function () { return "ضرب هادامارد " + KC.tex("\\circ") + " یعنی خانه‌ها را جفت‌جفت ضرب کن (اولی در اولی، …). بعد خانه‌ی دوم را بر جمع همه تقسیم کن."; },
      solution: function (s) {
        var m = s.m, r = [0, .6 * m[1], .4 * m[2], 0, 0], t = r[1] + r[2];
        return KC.tex(pmTex([0, .6, .4, 0, 0], function (x) { return "\\rw{" + x + "}"; }) + "\\circ" + pmTex(m, function (x) { return "\\cl{" + x + "}"; }) + " = " + pmTex(r, function (x) { return "\\hl{" + x + "}"; }), true) +
          fa(r[1]) + " از " + fa(t) + " نوزاد؛ یعنی " + fa(100 * r[1] / t, 1) + " درصد. جمع این بردار (" + fa(t) + ") همان خانه‌ی اول " + KC.tex("A\\,m") + " است.";
      }
    }
  ];

  /* ---- راه‌اندازی ---- */
  document.addEventListener("DOMContentLoaded", function () {
    KC.renderMath(document.body);
    document.querySelectorAll(".widget[data-w]").forEach(function (el) {
      var name = el.getAttribute("data-w");
      var hd = h("div", { class: "wh", text: el.getAttribute("data-title") || "آزمایشگاه" }), bd = h("div", { class: "wb" });
      el.appendChild(hd); el.appendChild(bd);
      if (W[name]) { try { W[name](bd); } catch (e) { bd.textContent = "خطا در ساختن این بخش."; console.error(e); } }
    });
    KC.initQuickChecks();
    var qz = document.getElementById("quiz");
    if (qz) new KC.Quiz(qz, "l1", QUESTIONS);
    KC.initLesson("l1");
  });
})();
