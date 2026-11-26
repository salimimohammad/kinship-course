/* ===== موتور آزمون: پاسخ فوری، راهنما، نمایش پاسخ تشریحی، سؤال تازه =====
   هر سؤال یک شیء است:
   { id, level, gen()→state, prompt(s)→html, fields(s)→[{label, answer, tol}],
     mc(s)→[{q, options:[…], correct}], hint(s)→html, solution(s)→html, regen: true/false } */
(function () {
  "use strict";
  var KC = window.KC;

  KC.Quiz = function (el, lessonId, questions) {
    this.el = el; this.key = "quiz:" + lessonId; this.done = KC.store.get(this.key, {});
    var self = this;
    el.classList.add("quiz");
    questions.forEach(function (q, n) { self.renderQ(q, n); });
  };

  KC.Quiz.prototype.renderQ = function (q, n) {
    var self = this, s = q.gen ? q.gen(true) : {};
    var box = KC.h("div", { class: "q", id: "q-" + q.id });
    this.el.appendChild(box);

    function build() {
      box.innerHTML = "";
      var st = KC.h("span", { class: "q-st" });
      box.appendChild(KC.h("div", { class: "q-h" }, [
        KC.h("span", { class: "q-n", text: "تمرین " + KC.fa(n + 1) }),
        KC.h("span", { class: "q-lvl", text: q.level || "" }), st
      ]));
      box.appendChild(KC.h("div", { class: "q-p", html: q.prompt(s) }));

      var fields = q.fields ? q.fields(s) : [], inputs = [];
      if (fields.length) {
        var fw = KC.h("div", { class: "q-fields" });
        fields.forEach(function (f) {
          var inp = KC.h("input", { type: "text", inputmode: "decimal", "aria-label": f.aria || "پاسخ" });
          inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
          var mk = KC.h("span", { class: "mk" });
          var wrap = KC.h("label", { class: "q-f" }, [KC.h("span", { html: f.label }), inp, mk]);
          fw.appendChild(wrap); inputs.push({ f: f, inp: inp, wrap: wrap, mk: mk });
        });
        box.appendChild(fw);
      }
      var mcs = q.mc ? q.mc(s) : [], groups = [];
      mcs.forEach(function (m, gi) {
        var g = KC.h("div", { class: "q-mc" });
        if (m.q) g.appendChild(KC.h("div", { html: m.q }));
        var name = "mc-" + q.id + "-" + gi + "-" + Math.random().toString(36).slice(2, 7);
        var labs = m.options.map(function (op, oi) {
          var r = KC.h("input", { type: "radio", name: name, value: oi });
          var l = KC.h("label", null, [r, KC.h("span", { html: op })]);
          g.appendChild(l); return { r: r, l: l };
        });
        box.appendChild(g); groups.push({ m: m, labs: labs });
      });

      var fb = KC.h("div");
      var bCheck = KC.h("button", { class: "btn", type: "button", text: "بررسی پاسخ" });
      var bHint = KC.h("button", { class: "btn ghost", type: "button", text: "راهنمایی" });
      var bSol = KC.h("button", { class: "btn ghost", type: "button", text: "نمایش پاسخ درست" });
      var btns = KC.h("div", { class: "w-btns" }, [bCheck, q.hint ? bHint : null, bSol]);
      if (q.regen) {
        btns.appendChild(KC.h("button", { class: "btn ghost", type: "button", text: "سؤال دیگر با عددهای تازه", onclick: function () { s = q.gen(false); build(); } }));
      }
      box.appendChild(btns); box.appendChild(fb);

      function paintStatus() {
        var ok = !!self.done[q.id];
        st.textContent = ok ? "✓ حل شد" : ""; st.className = "q-st" + (ok ? " ok" : "");
        box.classList.toggle("ok", ok);
      }
      function show(cls, html) { fb.className = "q-fb " + cls; fb.innerHTML = html; KC.renderMath(fb); }
      var tries = 0;
      function check() {
        var all = true, any = false;
        inputs.forEach(function (it) {
          var v = KC.parse(it.inp.value);
          it.wrap.classList.remove("right", "wrong"); it.mk.textContent = "";
          if (isNaN(v)) { all = false; return; }
          any = true;
          var ok = Math.abs(v - it.f.answer) <= (it.f.tol === undefined ? 0.011 : it.f.tol);
          it.wrap.classList.add(ok ? "right" : "wrong"); it.mk.textContent = ok ? "✓" : "✗";
          if (!ok) all = false;
        });
        groups.forEach(function (g) {
          var pick = -1;
          g.labs.forEach(function (x, oi) { x.l.classList.remove("right", "wrong"); if (x.r.checked) pick = oi; });
          if (pick < 0) { all = false; return; }
          any = true;
          var ok = pick === g.m.correct;
          g.labs[pick].l.classList.add(ok ? "right" : "wrong");
          if (!ok) all = false;
        });
        if (!any) { show("hint", "اول پاسخ را بنویس یا یک گزینه را انتخاب کن."); return; }
        tries++;
        if (all) {
          self.done[q.id] = true; KC.store.set(self.key, self.done); paintStatus();
          show("good", "<b>آفرین، درست است.</b> " + (q.solution ? "<br>" + q.solution(s) : ""));
        } else if (q.hint) {
          show("hint", "<b>هنوز نه.</b> " + (tries > 1 ? "یک بار دیگر با این راهنما امتحان کن، یا پاسخ درست را ببین." : "") + "<br>" + q.hint(s));
        } else show("hint", "<b>هنوز نه.</b> دوباره امتحان کن.");
      }
      bCheck.addEventListener("click", check);
      bHint.addEventListener("click", function () { show("hint", q.hint(s)); });
      bSol.addEventListener("click", function () {
        inputs.forEach(function (it) { it.inp.value = KC.fmt(it.f.answer); });
        groups.forEach(function (g) { g.labs.forEach(function (x, oi) { x.l.classList.toggle("right", oi === g.m.correct); x.l.classList.remove("wrong"); }); });
        show("sol", "<b>پاسخ تشریحی:</b><br>" + q.solution(s));
      });
      paintStatus();
      KC.renderMath(box);
    }
    build();
  };
})();
