/* ===== درس ۱۳: از نظریه به داده — آزمایشگاه‌ها و آزمون ===== */
(function () {
  "use strict";
  var KC = window.KC, h = KC.h, fa = KC.fa, fmt = KC.fmt;
  var W = {};

  function span(cls, txt) { return '<span class="' + cls + '">' + txt + "</span>"; }
  function rndf(a, b, d) { return KC.round(a + Math.random() * (b - a), d); }
  function btnRow(labels, onPick) {
    var row = h("div", { class: "w-btns" }), bs = [];
    labels.forEach(function (t, k) { var bt = h("button", { class: "btn ghost small", type: "button", html: t, onclick: function () { onPick(k); } }); bs.push(bt); row.appendChild(bt); });
    row.pick = function (k) { bs.forEach(function (bt, j) { bt.className = "btn small" + (j === k ? "" : " ghost"); }); };
    return row;
  }
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  /* [کد DemoKin، حرف کسول، نام، ضریب GKP، سن نمونه‌ی سوئد ۳۵ ساله: تعداد، میانگین سن] */
  var CODES = [
    ["d", "a", "دختران", 2, .70, 5.5], ["gd", "b", "نوه‌ها", 4, 0, null], ["ggd", "c", "نتیجه‌ها", 8, 0, null],
    ["m", "d", "مادر", 2, .93, 65.4], ["gm", "g", "مادربزرگ", 4, .18, 88.6], ["ggm", "h", "مادرِ مادربزرگ", 8, 0, null],
    ["os", "m", "خواهران بزرگ‌تر", 2, .43, 40.2], ["ys", "n", "خواهران کوچک‌تر", 2, .47, 28.5],
    ["nos", "p", "خواهرزاده از خواهر بزرگ‌تر", 4, .36, 9.7], ["nys", "q", "خواهرزاده از خواهر کوچک‌تر", 4, .16, 3.8],
    ["oa", "r", "خاله‌ی بزرگ‌تر از مادر", 4, .37, 70.0], ["ya", "s", "خاله‌ی کوچک‌تر از مادر", 4, .45, 58.9],
    ["coa", "t", "دخترخاله از خاله‌ی بزرگ‌تر", 8, .38, 39.2], ["cya", "v", "دخترخاله از خاله‌ی کوچک‌تر", 8, .42, 27.6]
  ];

  /* =========================================================
     مترجم کدها
     ========================================================= */
  W.codes = function (b) {
    var ki = 0, dir = 0;
    var dr = btnRow(["از کد DemoKin", "از حرف کسول"], function (k) { dir = k; upd(); });
    var kr = h("div", { class: "w-btns codegrid" }), out = h("div", { class: "w-out" });
    b.appendChild(dr); b.appendChild(kr); b.appendChild(out);
    function upd() {
      dr.pick(dir);
      kr.innerHTML = "";
      CODES.forEach(function (c, k) {
        kr.appendChild(h("button", { class: "btn small ltr" + (k === ki ? "" : " ghost"), type: "button", text: dir ? c[1] : c[0], onclick: function () { ki = k; upd(); } }));
      });
      var c = CODES[ki], clash = CODES.filter(function (x) { return dir ? x[0] === c[1] : x[1] === c[0]; })[0];
      out.innerHTML = '<div class="tbl"><table><thead><tr><th>DemoKin</th><th>کسول</th><th>خویشاوند</th><th>ضریب GKP</th><th>سوئد ۲۰۱۵، زن ۳۵ ساله</th></tr></thead><tbody><tr>' +
        '<td class="ltr">' + span("c-orange", c[0]) + "</td><td>" + c[1] + "</td><td>" + c[2] + "</td><td>" + fa(c[3]) + "</td><td>" +
        (c[4] ? span("c-red", fa(c[4], 2)) + " نفر، میانگین سن " + fa(c[5], 1) : "تقریباً ۰") + "</td></tr></tbody></table></div>" +
        (clash ? '<div class="w-hint">مراقب باش: «' + (dir ? c[1] : c[0]) + "» در " + (dir ? "DemoKin" : "مقاله‌ی کسول") + " یعنی «" + clash[2] + "».</div>" : "") +
        (c[4] ? '<div class="w-hint">با GKP (هر دو جنس): ' + fa(c[3]) + " × " + fa(c[4], 2) + " = " + fa(c[3] * c[4], 2) + "</div>" : "");
    }
    upd();
  };

  /* =========================================================
     birth_female
     ========================================================= */
  W.conv = function (b) {
    var tfr = 1.65, srb = 1.05, wrong = 0;
    var sl = h("div", { class: "sliders" }, [
      KC.slider("TFR (همه‌ی فرزندان)", .8, 6, .05, tfr, function (v) { tfr = v; upd(); }),
      KC.slider("SRB (پسر به ازای هر دختر)", .95, 1.15, .01, srb, function (v) { srb = v; upd(); })
    ]);
    var wr = btnRow(["f = همه‌ی فرزندان (درست)", "f = دختران، باز هم birth_female پیش‌فرض (اشتباه)"], function (k) { wrong = k; upd(); });
    var line = h("div", { class: "eqline" }), tb = h("div", { class: "tbl" }), out = h("div", { class: "w-out" });
    b.appendChild(sl); b.appendChild(wr); b.appendChild(line); b.appendChild(tb); b.appendChild(out);
    function upd() {
      wr.pick(wrong);
      var bf = 1 / (1 + srb), dau = tfr * bf, used = wrong ? dau * (1 / 2.04) : dau, r = used / dau;
      line.innerHTML = KC.tex("\\text{birth\\_female} = \\frac{1}{1+" + fmt(srb) + "} = " + fmt(bf, 4) + "", true) + KC.tex("\\sum_x F_{1,x} = " + (wrong ? fmt(dau, 3) + "\\times\\frac{1}{2.04}" : fmt(tfr) + "\\times" + fmt(bf, 4)) + " = \\hl{" + fmt(used, 3) + "}", true);
      tb.innerHTML = "<table><thead><tr><th></th><th>دختران (d)</th><th>نوه‌ها (gd)</th><th>نتیجه‌ها (ggd)</th></tr></thead><tbody><tr><td>نسبت به مقدار درست</td><td>" +
        span(wrong ? "c-red" : "c-green", fa(r, 2)) + "</td><td>" + span(wrong ? "c-red" : "c-green", fa(r * r, 2)) + "</td><td>" + span(wrong ? "c-red" : "c-green", fa(r * r * r, 3)) + "</td></tr></tbody></table>";
      out.innerHTML = wrong ? "باروری دو بار تقسیم شده؛ هر نسل نوادگان یک ضریب " + fa(r, 2) + " دیگر می‌خورد. درست: birth_female = 1." :
        "جمع سطر اول F تعداد دختران هر زن بدون اثر مرگ است (نرخ ناخالص تجدید نسل). در جمعیت نمونه: ۲٫۰۴ × (۰٫۶ + ۰٫۴) = ۲٫۰۴ فرزند.";
    }
    upd();
  };

  /* =========================================================
     سازنده‌ی کد R
     ========================================================= */
  var MODELS = ["یک‌جنسی، نرخ ثابت (درس ۴ تا ۶)", "نرخ متغیر (درس ۷)", "دوجنسی (درس ۸)", "پاریته (درس ۹)", "علت مرگ (درس ۱۰)"];
  W.build = function (b) {
    var mi = 0, yr = 2015, coh = 1960, look = 0, age = 35;
    var mr = btnRow(MODELS, function (k) { mi = k; upd(); });
    var sy = KC.slider("سال نرخ‌ها (سوئد)", 1900, 2015, 1, yr, function (v) { yr = v; upd(); });
    var sc = KC.slider("سال تولد یا سال دوره", 1900, 2015, 1, coh, function (v) { coh = v; upd(); });
    var sa = KC.slider("سن فرد کانونی برای جدول", 0, 100, 1, age, function (v) { age = v; upd(); });
    var lr = btnRow(["نگاه نسلی (output_cohort)", "نگاه دوره‌ای (output_period)"], function (k) { look = k; upd(); });
    var pre = h("pre", { class: "rcode" }), cp = h("button", { class: "btn small", type: "button", text: "کپی کد" }), out = h("div", { class: "w-out" });
    b.appendChild(mr); b.appendChild(h("div", { class: "sliders" }, [sy, sc, sa])); b.appendChild(lr); b.appendChild(pre); b.appendChild(h("div", { class: "w-btns" }, [cp])); b.appendChild(out);
    cp.onclick = function () {
      var t = pre.textContent;
      var done = function () { cp.textContent = "کپی شد"; setTimeout(function () { cp.textContent = "کپی کد"; }, 1500); };
      try { navigator.clipboard.writeText(t).then(done, sel); } catch (e) { sel(); }
      function sel() { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = "متن انتخاب شد؛ Ctrl+C"; }
    };
    function upd() {
      mr.pick(mi); lr.pick(look);
      sy.style.display = mi === 0 ? "" : "none"; sc.style.display = mi === 1 ? "" : "none"; lr.style.display = mi === 1 ? "" : "none";
      var L = ["library(DemoKin)", "library(dplyr)", ""], note;
      if (mi === 0) {
        L.push('p <- swe_px[, "' + yr + '"]', 'f <- swe_asfr[, "' + yr + '"]', "", "res <- kin(p = p, f = f, time_invariant = TRUE)", "",
          "res$kin_summary %>%", "  filter(age_focal == " + age + ") %>%", "  select(kin, count_living, mean_age, count_cum_dead)");
        note = "سوئد " + fa(yr) + "؛ فرد کانونی و همه‌ی خویشاوندان تمام عمر با نرخ‌های همین سال. f همه‌ی فرزندان است، پس birth_female پیش‌فرض (۱ ÷ ۲٫۰۴) درست است.";
      } else if (mi === 1) {
        var arg = look ? "output_period = " + coh : "output_cohort = " + coh;
        L.push("res <- kin(p = swe_px, f = swe_asfr, n = swe_pop,", "           time_invariant = FALSE,", "           " + arg + ",", '           output_kin = c("d", "gd", "m", "gm", "os", "ys"))', "",
          "res$kin_summary %>%", "  filter(age_focal == " + age + ")");
        note = look ? "همه‌ی افراد کانونی در سال " + fa(coh) + "، در هر سنی (نگاه دوره‌ای)." : "زن متولد " + fa(coh) + " در طول عمرش (نگاه نسلی). اگر سن " + fa(age) + " بعد از ۲۰۱۵ باشد، در خروجی نیست.";
      } else if (mi === 2) {
        L.push('pf <- fra_surv_sex[, "pf"]; pm <- fra_surv_sex[, "pm"]', 'ff <- fra_asfr_sex[, "ff"]; fm <- fra_asfr_sex[, "fm"]', "",
          "res <- kin2sex(pf = pf, pm = pm, ff = ff, fm = fm,", '               time_invariant = TRUE, sex_focal = "f", birth_female = .5)', "",
          "res$kin_summary %>%", "  filter(age_focal == " + age + ") %>%", "  select(kin, sex_kin, count_living)");
        note = "فرانسه ۲۰۱۲ (کسول ۲۰۲۲). در خروجی، m یعنی والد و d یعنی فرزند؛ جنس را از ستون sex_kin بخوان.";
      } else if (mi === 3) {
        L.push("res <- kin_multi_stage(U = svk_Uxs, f = svk_fxs, D = svk_pxs, H = svk_Hxs,", "                       birth_female = 1, parity = TRUE)", "", "head(res)");
        note = "اسلواکی (کسول ۲۰۲۰). باروری داده شده مال دختران است، پس birth_female = 1.";
      } else {
        L.push('pf <- fra_surv_sex[, "pf"]; pm <- fra_surv_sex[, "pm"]', 'ff <- fra_asfr_sex[, "ff"]; fm <- fra_asfr_sex[, "fm"]', "",
          "# relative risk of 2 causes by age (rows = causes, columns = ages)", "Hf <- matrix(c(.5, 1), nrow = 2, ncol = length(pf))", "Hm <- matrix(c(.33, 1), nrow = 2, ncol = length(pf))", "Hf[, 1:50] <- Hm[, 1:50] <- 1", "",
          "res <- kin2sex(pf, pm, ff, fm, Hf = Hf, Hm = Hm, time_invariant = TRUE)", "", "head(res)");
        note = "فقط در نسخه‌ی GitHub بسته. خروجی ستون‌های deadcause1، deadcause2 و … دارد (مرگ خویشاوندان به تفکیک علت، درس ۱۰).";
      }
      pre.innerHTML = esc(L.join("\n"));
      out.innerHTML = note;
    }
    upd();
  };

  /* =========================================================
     آزمون درس ۱۳
     ========================================================= */
  var QUESTIONS = [
    {
      id: "q1", level: "آسان",
      prompt: function () { return "در DemoKin کد «d» یعنی کدام خویشاوند؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["مادر", "دختر", "مادربزرگ", "خواهر بزرگ‌تر"] }]; },
      hint: function () { return "کدهای بسته از نام انگلیسی می‌آیند (daughter)."; },
      solution: function () { return "دختر. در مقاله‌ی کسول d مادر است؛ این مهم‌ترین تله‌ی ترجمه است."; }
    },
    {
      id: "q2", level: "آسان",
      prompt: function () { return "بردار p در kin() چیست؟"; },
      mc: function () { return [{ q: "", correct: 2, options: ["احتمال مرگ qx", "امید زندگی", "احتمال زنده ماندن از x به x+1", "تعداد بازماندگان lx"] }]; },
      hint: function () { return "زیرقطر U."; },
      solution: function () { return "احتمال زنده ماندن px = 1 − qx؛ زیرقطر U می‌شود."; }
    },
    {
      id: "q3", level: "متوسط", regen: true,
      gen: function (first) { return first ? { t: 1.65, s: 1.05 } : { t: rndf(1, 5, 2), s: rndf(1.02, 1.12, 2) }; },
      prompt: function (s) { return "TFR = " + fa(s.t) + " و SRB = " + fa(s.s) + ". جمع سطر اول F (دختران هر زن) چقدر است؟"; },
      fields: function (s) { return [{ label: "دختران =", answer: s.t / (1 + s.s), tol: .003 }]; },
      hint: function () { return "TFR ÷ (1 + SRB)"; },
      solution: function (s) { return KC.tex(fmt(s.t) + "\\div" + fmt(1 + s.s) + " = \\hl{" + fmt(s.t / (1 + s.s), 3) + "}", true); }
    },
    {
      id: "q4", level: "متوسط",
      prompt: function () { return "باروری دختران را به kin() داده‌ای ولی birth_female را عوض نکرده‌ای. نوه‌ها تقریباً چند برابر مقدار درست می‌شوند؟"; },
      mc: function () { return [{ q: "", correct: 1, options: ["۰٫۴۹", "۰٫۲۴", "۲", "تغییری نمی‌کنند"] }]; },
      hint: function () { return "نوه‌ها دو بار از F رد می‌شوند."; },
      solution: function () { return "هر بار عبور از F ضریب ۱ ÷ ۲٫۰۴ ≈ ۰٫۴۹ می‌خورد؛ دو بار: حدود ۰٫۲۴."; }
    },
    {
      id: "q5", level: "متوسط", regen: true,
      gen: function (first) { return first ? { k: 4 } : { k: 1 + Math.floor(Math.random() * 13) }; },
      prompt: function (s) { var c = CODES[s.k]; return "کد DemoKin «" + c[0] + "» در نمادگذاری کسول کدام حرف است؟"; },
      mc: function (s) { var c = CODES[s.k], opts = [c[1]], pool = CODES.map(function (x) { return x[1]; }).filter(function (x) { return x !== c[1]; }); while (opts.length < 4) { var p = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; opts.push(p); } var sh = opts.slice().sort(); return [{ q: "", correct: sh.indexOf(c[1]), options: sh }]; },
      hint: function () { return "جدول کدها در بخش ۴."; },
      solution: function (s) { var c = CODES[s.k]; return c[0] + " = " + c[1] + " (" + c[2] + ")."; }
    },
    {
      id: "q6", level: "متوسط",
      prompt: function () { return "پیام «Assuming stable population before 1900» یعنی چه؟"; },
      mc: function () { return [{ q: "", correct: 0, options: ["پیش از اولین سال داده، نرخ‌ها ثابت فرض شده‌اند", "خطا؛ داده ناقص است", "جمعیت سوئد پایدار است", "مدل دوجنسی اجرا نمی‌شود"] }]; },
      hint: function () { return "مادران و مادربزرگ‌های اولین نسل‌ها پیش از ۱۹۰۰ به دنیا آمده‌اند."; },
      solution: function () { return "شرط اولیه‌ی مدل نرخ متغیر (درس ۷): برای سال‌های پیش از داده، جمعیت پایدار با نرخ‌های سال اول فرض می‌شود."; }
    },
    {
      id: "q7", level: "سخت", regen: true,
      gen: function (first) { return first ? { x: .37, y: .45 } : { x: rndf(.1, .8, 2), y: rndf(.1, .8, 2) }; },
      prompt: function (s) { return "oa = " + fa(s.x) + " و ya = " + fa(s.y) + ". تعداد همه‌ی خاله‌ها، عمه‌ها، عموها و دایی‌ها با GKP؟"; },
      fields: function (s) { return [{ label: "تعداد =", answer: 4 * (s.x + s.y), tol: .005 }]; },
      hint: function () { return "ضریب ۴."; },
      solution: function (s) { return KC.tex("4\\times(" + fmt(s.x) + "+" + fmt(s.y) + ") = \\hl{" + fmt(4 * (s.x + s.y), 2) + "}", true); }
    },
    {
      id: "q8", level: "سخت",
      prompt: function () { return "کدام مدل این دوره هنوز تابع آماده در DemoKin ندارد؟"; },
      mc: function () { return [{ q: "", correct: 3, options: ["دوجنسی", "پاریته", "نرخ متغیر", "واریانس (درس ۱۱) و انقراض دودمان (درس ۱۲)"] }]; },
      hint: function () { return "جدول بخش «کجای داستان»."; },
      solution: function () { return "مدل تصادفی و مدل دودمان هنوز در بسته نیستند؛ باید ماتریس‌ها را خودت بسازی (کسول می‌گوید شباهت ریاضی افزودنشان را آسان می‌کند)."; }
    }
  ];

  KC.bootLesson("l13", W, QUESTIONS);
})();
