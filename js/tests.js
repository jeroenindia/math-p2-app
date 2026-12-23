/*
 * tests.js — the test section: choosing a paper, sitting the test with a
 * clock, marking it, and the full answer key with explanations.
 */
"use strict";

(function () {
  const { b, L, n, ui: U, art: A, exam: E } = MP;
  let choice = { size: "full", chapters: [6, 7, 8], endWhole: false };
  let R = null;      // the running test: { build, a (answers), at, deadline }
  let view = null;   // a finished test being looked at
  let field = "expr", tick = null;

  const LETTERS = { th: ["ก", "ข", "ค", "ง"], en: ["A", "B", "C", "D"] };
  const nameOf = (o) => (o.paper === "custom" ? b(`ข้อสอบเลือกเอง: บทที่ ${o.chapters.join(", ")}`, `My own test: chapters ${o.chapters.join(", ")}`) : E.PAPERS[o.paper].name);
  const paperNo = (o) => b(`ชุดที่ ${o.seed}`, `Paper ${o.seed}`);

  /* ================= Choosing a test ================= */

  MP.tests = {
    render(el) {
      const run = MP.state.running, big = (id, pic, extra = "") => `
        <article class="paper-card ${id === "mid" ? "mid" : "last"}">
          <div class="paper-pic">${pic}</div>
          <h2>${L(E.PAPERS[id].name)}</h2><p>${L(E.PAPERS[id].scope)}</p>${extra}
          <div class="papers">${[1, 2, 3, 4, 5].map((s) => { const best = MP.state.exams.filter((x) => x.paper === id && x.seed === s && x.size === choice.size).reduce((m, x) => Math.max(m, x.score / x.total), -1); return `<button data-paper="${id}" data-seed="${s}"><small>${L(b("ชุดที่", "Paper"))}</small><b>${s}</b>${best >= 0 ? `<em>${Math.round(best * 100)}%</em>` : ""}</button>`; }).join("")}</div>
        </article>`;
      el.innerHTML = `
        <h1>${L(b("ห้องสอบ", "Test room"))}</h1>
        <p class="lead">${L(b("ข้อสอบรูปแบบเดียวกับข้อสอบ ป.2 จริง มีตัวเลือก ก ข ค และข้อเขียนแสดงวิธีคิด ทำเสร็จแล้วดูเฉลยพร้อมคำอธิบายได้ทุกข้อ", "Tests set out like real Pathom 2 papers: three-choice questions, then written problems. Afterwards, every answer is explained."))}</p>
        ${run ? `<div class="card resume"><div><h3>${L(b("ยังทำข้อสอบไม่เสร็จ", "You have an unfinished test"))}</h3><p>${L(nameOf(run.opts))} ${L(paperNo(run.opts))}</p></div>${U.btn(L(b("ทำต่อ", "Continue")), 'id="resume"', "go")}</div>` : ""}
        <div class="seg" role="group">${[["full", b("เต็มชุด 30 คะแนน 60 นาที", "Full: 30 points, 60 min")], ["short", b("ชุดสั้น 15 คะแนน 30 นาที", "Short: 15 points, 30 min")]].map(([k, t]) => `<button data-size="${k}" aria-pressed="${choice.size === k}">${L(t)}</button>`).join("")}</div>
        <div class="paper-cards">
          ${big("mid", A.blocks(243))}
          ${big(choice.endWhole ? "year" : "end", A.clock(9, 20), `<label class="tick"><input type="checkbox" id="whole" ${choice.endWhole ? "checked" : ""}> ${L(b("รวมเนื้อหาเทอม 1 ด้วย", "Include term 1 as well"))}</label>`)}
        </div>
        <h2>${L(b("สอบกลางภาค และข้อสอบเลือกบทเอง", "Midterms, or choose the chapters"))}</h2>
        <section class="card own">
          <div class="chips">${[["half1", [1, 2]], ["half2", [6, 7, 8]]].map(([id]) => `<button class="chip strong" data-paper="${id}" data-seed="0">${L(E.PAPERS[id].name)} (${L(E.PAPERS[id].scope)})</button>`).join("")}</div>
          <p>${L(b("หรือเลือกบทที่คุณครูบอกว่าจะสอบ", "Or tick the chapters the teacher said will be tested"))}</p>
          <div class="chips">${MP.chapters.map((c) => `<button class="chip" data-ch="${c.n}" aria-pressed="${choice.chapters.includes(c.n)}">${c.n}. ${L(c.name)}</button>`).join("")}</div>
          <div class="row">${U.btn(L(b("เริ่มสอบบทที่เลือก", "Start this test")), `id="ownBtn" ${choice.chapters.length ? "" : "disabled"}`, "go")}</div>
        </section>
        ${MP.state.exams.length ? `<h2>${L(b("ผลสอบที่ผ่านมา", "Past results"))}</h2><div class="history">${MP.state.exams.slice(0, 12).map((x, i) => `<button data-old="${i}"><span>${L(nameOf(x))}<small>${L(paperNo(x))}, ${new Date(x.when).toLocaleDateString(MP.state.lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</small></span><b>${x.score}/${x.total}</b></button>`).join("")}</div>` : ""}`;
      U.$$("[data-size]", el).forEach((x) => (x.onclick = () => { choice.size = x.dataset.size; MP.app.redraw(); }));
      U.$$("[data-ch]", el).forEach((x) => (x.onclick = () => { const c = +x.dataset.ch; choice.chapters = choice.chapters.includes(c) ? choice.chapters.filter((k) => k !== c) : [...choice.chapters, c].sort((p, q) => p - q); MP.app.redraw(); }));
      U.$("#whole", el).onchange = (e) => { choice.endWhole = e.target.checked; MP.app.redraw(); };
      U.$$("[data-paper]", el).forEach((x) => (x.onclick = () => cover({ paper: x.dataset.paper, seed: +x.dataset.seed || newSeed(), size: choice.size })));
      U.$("#ownBtn").onclick = () => cover({ paper: "custom", seed: newSeed(), size: choice.size, chapters: choice.chapters });
      U.$$("[data-old]", el).forEach((x) => (x.onclick = () => { const o = MP.state.exams[+x.dataset.old]; view = { ...o, build: E.build(o) }; MP.app.go("result"); }));
      const rs = U.$("#resume"); if (rs) rs.onclick = resume;
    },
  };
  /** New random papers are numbered from 6 up, so they never clash with papers 1-5. */
  const newSeed = () => 6 + Math.floor(Math.random() * 990);

  /** Front page of the paper, with the instructions. */
  function cover(opts) {
    const build = E.build(opts), mc = build.questions.filter((q) => q.kind === "choice").length, wr = build.questions.length - mc;
    const start = () => {
      const go = () => { R = { build, a: [], at: 0, deadline: Date.now() + build.minutes * 60000 }; keep(); MP.app.go("exam"); };
      go();
    };
    U.popup(`
      <div class="cover">
        <h2>${L(b("ข้อสอบคณิตศาสตร์ ชั้นประถมศึกษาปีที่ 2", "Mathematics test, Pathom 2"))}</h2>
        <h3>${L(nameOf(opts))}</h3><p>${L(paperNo(opts))}</p>
        <table><tr><td>${L(b("คะแนนเต็ม", "Total"))}</td><td><b>${build.total}</b> ${L(b("คะแนน", "points"))}</td></tr><tr><td>${L(b("เวลา", "Time"))}</td><td><b>${build.minutes}</b> ${L(b("นาที", "minutes"))}</td></tr></table>
        <ul><li>${L(b(`ตอนที่ 1 เลือกคำตอบที่ถูกต้อง ${mc} ข้อ ข้อละ 1 คะแนน`, `Part 1: choose the right answer. ${mc} questions, 1 point each`))}</li>
        ${wr ? `<li>${L(b(`ตอนที่ 2 แสดงวิธีคิด ${wr} ข้อ ข้อละ 5 คะแนน`, `Part 2: show your working. ${wr} problem${wr > 1 ? "s" : ""}, 5 points each`))}</li>` : ""}
        <li>${L(b("เตรียมดินสอกับกระดาษทดไว้ ใช้ได้เหมือนสอบจริง", "Have a pencil and rough paper ready, as in a real test"))}</li></ul>
        ${MP.state.running ? `<p class="warn">${L(b("ข้อสอบที่ทำค้างไว้จะถูกลบ", "The unfinished test will be thrown away"))}</p>` : ""}
        <div class="row">${U.btn(L(b("ยังไม่พร้อม", "Not yet")), "data-close", "ghost")}${MP.app.canPrint() ? U.btn(L(b("พิมพ์", "Print")), 'id="printP"') : ""}${U.btn(L(b("เริ่มทำข้อสอบ", "Start the test")), 'id="startP"', "go")}</div>
      </div>`, "wide");
    U.$("#startP").onclick = () => { U.$("#layer").innerHTML = ""; start(); };
    const pr = U.$("#printP"); if (pr) pr.onclick = () => { U.$("#layer").innerHTML = ""; printPaper(build); };
  }

  /* ================= Sitting the test ================= */

  const keep = () => { MP.state.running = R ? { opts: { paper: R.build.paper, seed: R.build.seed, size: R.build.size, chapters: R.build.chapters }, a: R.a, at: R.at, deadline: R.deadline } : null; MP.save(); };
  function resume() {
    const r = MP.state.running;
    R = { build: E.build(r.opts), a: r.a.map((x) => (x === null ? undefined : x)), at: r.at, deadline: r.deadline };
    MP.app.go("exam");
  }
  const clock = () => { const s = Math.max(0, Math.round((R.deadline - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  MP.examView = {
    ready: () => { if (!R && MP.state.running) resume(); return !!R; },
    leave: () => clearInterval(tick),
    render(el) {
      const qs = R.build.questions, q = qs[R.at], a = R.a[R.at], letters = LETTERS[MP.state.lang], first2 = qs.findIndex((x) => x.kind === "work");
      el.innerHTML = `
        <div class="sheet">
          <header class="sheet-top"><div><b>${L(nameOf(R.build))}</b><span>${L(paperNo(R.build))}</span></div><div class="timer" id="timer">${clock()}</div></header>
          <p class="part">${L(q.kind === "work" ? b("ตอนที่ 2 แสดงวิธีคิด (ข้อละ 5 คะแนน)", "Part 2: show your working (5 points each)") : b("ตอนที่ 1 เลือกคำตอบที่ถูกต้อง (ข้อละ 1 คะแนน)", "Part 1: choose the right answer (1 point each)"))}</p>
          <div class="exam-q"><span class="no">${R.at + 1}.</span><div>${U.ask(q)}${q.art ? `<div class="q-art">${q.art()}</div>` : ""}</div></div>
          ${q.kind === "choice" ? `<div class="letters ${q.options.some((o) => o.html) ? "pics" : ""}">${q.options.map((o, i) => `<button data-opt="${i}" aria-pressed="${a === i}"><i>${letters[i]}</i><span>${U.option(o)}</span></button>`).join("")}</div>` : workHtml(q, a || {})}
          <div class="row spread">${U.btn(L(b("ข้อก่อน", "Previous")), `id="pq" ${R.at ? "" : "disabled"}`, "ghost")}${U.btn(`${U.icon("sound")}`, `data-say aria-label="${U.t("read")}"`, "small ghost")}${R.at < qs.length - 1 ? U.btn(U.t("next"), 'id="nq"', "go") : U.btn(L(b("ส่งข้อสอบ", "Hand in")), 'id="send"', "go")}</div>
        </div>
        <nav class="qmap" aria-label="${L(b("สารบัญข้อ", "Questions"))}">${qs.map((x, i) => `${i === first2 ? "<span></span>" : ""}<button data-q="${i}" class="${i === R.at ? "now" : ""} ${E.answered(x, R.a[i]) ? "done" : ""}">${i + 1}</button>`).join("")}</nav>
        <div class="row">${R.at < qs.length - 1 ? U.btn(L(b("ส่งข้อสอบ", "Hand in")), 'id="send"') : ""}</div>`;
      U.$$("[data-opt]", el).forEach((x) => (x.onclick = () => { R.a[R.at] = +x.dataset.opt; MP.play("tap"); keep(); MP.app.redraw(); }));
      U.$$("[data-q]", el).forEach((x) => (x.onclick = () => move(+x.dataset.q)));
      U.$$("[data-key]", el).forEach((x) => (x.onclick = () => key(x.dataset.key)));
      U.$$("[data-w]", el).forEach((x) => (x.onclick = () => { field = x.dataset.w; MP.app.redraw(); }));
      U.$$("[data-unit]", el).forEach((x) => (x.onclick = () => { R.a[R.at] = { ...(R.a[R.at] || {}), unit: +x.dataset.unit }; keep(); MP.app.redraw(); }));
      U.$("[data-say]", el).onclick = () => MP.say(q.ask);
      const pq = U.$("#pq"), nq = U.$("#nq"), send = U.$("#send");
      pq.onclick = () => move(R.at - 1); if (nq) nq.onclick = () => move(R.at + 1);
      send.onclick = handIn;
      clearInterval(tick);
      tick = setInterval(() => { const t = U.$("#timer"); if (!t || !R) return clearInterval(tick); t.textContent = clock(); t.classList.toggle("late", R.deadline - Date.now() < 300000); if (Date.now() >= R.deadline) finish(true); }, 1000);
    },
    key(k) { if (R && k !== "enter" && R.build.questions[R.at].kind === "work") key(k); },
  };

  function workHtml(q, a) {
    return `
      <div class="working">
        <label><b>${L(b("ประโยคสัญลักษณ์", "Number sentence"))}</b><button class="field wide ${field === "expr" ? "at" : ""}" data-w="expr">${a.expr ? MP.esc(a.expr) : "&nbsp;"}</button></label>
        <label><b>${L(b("ตอบ", "Answer"))}</b><button class="field ${field === "ans" ? "at" : ""}" data-w="ans">${a.ans || "&nbsp;"}</button><span class="units">${q.units.map((u, i) => `<button class="chip" data-unit="${i}" aria-pressed="${a.unit === i}">${L(u)}</button>`).join("")}</span></label>
      </div>${U.pad(field === "expr")}`;
  }
  function key(k) {
    if (field === "ans" && !/^\d$|^del$/.test(k)) return;
    const a = { ...(R.a[R.at] || {}) };
    a[field] = U.press(a[field] || "", k, field === "expr" ? 18 : 4);
    R.a[R.at] = a;
    MP.play("tap"); keep(); MP.app.redraw();
  }
  function move(i) { MP.hush(); R.at = i; field = "expr"; keep(); MP.app.redraw(); }

  function handIn() {
    const open = R.build.questions.map((q, i) => (E.answered(q, R.a[i]) ? 0 : i + 1)).filter(Boolean);
    U.confirm(open.length ? b(`ยังไม่ได้ตอบ ${open.length} ข้อ (ข้อ ${open.join(", ")}) จะส่งเลยไหม`, `${open.length} question${open.length > 1 ? "s have" : " has"} no answer (${open.join(", ")}). Hand in anyway?`) : b("ตอบครบแล้ว ส่งข้อสอบเลยไหม", "All answered. Hand in your test?"), b("ส่งข้อสอบ", "Hand in"), b("ทำต่อ", "Keep working"), () => finish(false));
  }

  function finish(late) {
    clearInterval(tick);
    const qs = R.build.questions, score = qs.reduce((s, q, i) => s + E.mark(q, R.a[i]).points, 0);
    const rec = { paper: R.build.paper, seed: R.build.seed, size: R.build.size, chapters: R.build.chapters, a: R.a, score, total: R.build.total, when: Date.now(), late };
    MP.state.exams.unshift(rec);
    MP.state.exams.length = Math.min(MP.state.exams.length, 30);
    view = { ...rec, build: R.build, fresh: true };
    R = null; keep();
    U.$("#layer").innerHTML = "";
    MP.app.go("result");
    const pc = (score / rec.total) * 100;
    MP.play("win"); if (pc >= 80) U.confetti();
    U.reward(pc >= 80 ? 5 : pc >= 50 ? 3 : 2);
  }

  /* ================= Result and answer key ================= */

  MP.resultView = {
    ready: () => !!view,
    render(el) {
      const qs = view.build.questions, marks = qs.map((q, i) => E.mark(q, view.a[i])), pc = Math.round((view.score / view.total) * 100), letters = LETTERS[MP.state.lang];
      const per = {}, weak = {};
      qs.forEach((q, i) => { const ch = MP.topicById(q.topic).ch, p = (per[ch] = per[ch] || { got: 0, of: 0 }); p.got += marks[i].points; p.of += q.points; if (marks[i].points < q.points) weak[q.topic] = (weak[q.topic] || 0) + 1; });
      const weakList = Object.keys(weak).sort((x, y) => weak[y] - weak[x]).slice(0, 5);
      el.innerHTML = `
        <section class="card score">
          <div class="friend big">${pc >= 50 ? A.cat("wow") : A.turtle("happy")}</div>
          <div><h1>${L(b(`ได้ ${view.score} จาก ${view.total} คะแนน`, `${view.score} out of ${view.total} points`))}</h1>
          <p>${L(nameOf(view))} ${L(paperNo(view))}${view.late ? ` (${L(b("หมดเวลา", "time ran out"))})` : ""}</p>
          <p class="grade">${pc}% ${L(b("เกรด", "Grade"))} <b>${E.grade(pc)}</b></p></div>
        </section>
        <h2>${L(b("คะแนนแต่ละบท", "Points per chapter"))}</h2>
        <div class="per">${Object.entries(per).map(([c, p]) => `<div><span>${c}. ${L(MP.chapter(c).name)}</span><i><u style="width:${(p.got / p.of) * 100}%;background:${MP.chapter(c).color}"></u></i><b>${p.got}/${p.of}</b></div>`).join("")}</div>
        ${weakList.length ? `<h2>${L(b("ฝึกเรื่องนี้เพิ่ม", "Practise these next"))}</h2><div class="chips">${weakList.map((id) => `<button class="chip strong" data-go="practice-${id}">${L(MP.topicById(id).name)}</button>`).join("")}</div>` : ""}
        <h2>${L(b("เฉลยและคำอธิบาย", "Answers and explanations"))}</h2>
        ${qs.map((q, i) => { const m = marks[i], a = view.a[i], ok = m.points === q.points; return `
          <details class="review ${ok ? "ok" : "no"}"><summary><b>${ok ? "✓" : "✗"} ${i + 1}.</b> ${U.text(q.ask)} <em>${m.points}/${q.points}</em></summary>
            ${q.art ? `<div class="q-art">${q.art()}</div>` : ""}
            ${q.kind === "choice"
    ? `<div class="letters done ${q.options.some((o) => o.html) ? "pics" : ""}">${q.options.map((o, k) => `<div class="${k === q.answer ? "right" : k === a ? "wrong" : ""}"><i>${letters[k]}</i><span>${U.option(o)}</span></div>`).join("")}</div>${a === undefined || a === null ? `<p>${L(b("ไม่ได้ตอบ", "No answer given"))}</p>` : ""}`
    : `<table class="marks"><tr><th></th><th>${L(b("ที่เขียน", "You wrote"))}</th><th>${L(b("เฉลย", "Answer"))}</th><th></th></tr>
              <tr><td>${L(b("ประโยคสัญลักษณ์", "Number sentence"))}</td><td>${(a && a.expr && MP.esc(a.expr)) || "–"}</td><td>${q.expr.text}</td><td>${m.parts.expr}/2</td></tr>
              <tr><td>${L(b("คำตอบ", "Answer"))}</td><td>${(a && a.ans) || "–"}</td><td>${n(q.ans)}</td><td>${m.parts.ans}/2</td></tr>
              <tr><td>${L(b("หน่วย", "Unit"))}</td><td>${a && a.unit !== undefined ? L(q.units[a.unit]) : "–"}</td><td>${L(q.unit)}</td><td>${m.parts.unit}/1</td></tr></table>`}
            ${U.explain(q)}
          </details>`; }).join("")}
        <div class="row">${U.btn(L(b("กลับห้องสอบ", "Back to test room")), 'data-go="tests"', "go")}</div>`;
      U.$$("details", el).forEach((d, i) => (U.$("[data-say-ex]", d).onclick = () => U.sayExplain(qs[i])));
      const firstWrong = U.$("details.no", el); if (firstWrong) firstWrong.open = true;
    },
  };

  /* ================= Paper version ================= */

  function printPaper(build) {
    const letters = LETTERS[MP.state.lang], qs = build.questions, div = document.createElement("div");
    div.id = "print";
    div.innerHTML = `
      <header><h1>${L(b("ข้อสอบคณิตศาสตร์ ชั้นประถมศึกษาปีที่ 2", "Mathematics test, Pathom 2"))}</h1><p>${L(nameOf(build))} ${L(paperNo(build))}</p><p>${L(b(`คะแนนเต็ม ${build.total} คะแนน เวลา ${build.minutes} นาที`, `Total ${build.total} points, ${build.minutes} minutes`))}</p><p>${L(b("ชื่อ ................................................ ชั้น ............ เลขที่ ............", "Name ................................................ Class ............ No. ............"))}</p></header>
      ${qs.map((q, i) => `<div class="pq"><b>${i + 1}.</b><div>${U.ask(q)}${q.art ? q.art() : ""}${q.kind === "choice" ? `<div class="po">${q.options.map((o, k) => `<span>${letters[k]}. ${U.option(o)}</span>`).join("")}</div>` : `<p>${L(b("ประโยคสัญลักษณ์", "Number sentence"))} ............................................</p><p>${L(b("วิธีทำ", "Working"))}</p><div class="lines"></div><p>${L(b("ตอบ", "Answer"))} ....................................</p>`}</div></div>`).join("")}
      <section class="key"><h1>${L(b("เฉลย", "Answers"))}</h1>${qs.map((q, i) => `<div class="pq"><b>${i + 1}.</b><div>${q.kind === "choice" ? letters[q.answer] + ". " : ""}${U.answerHtml(q)}<small>${q.steps.map((s) => U.text(s)).join(" / ")}</small></div></div>`).join("")}</section>`;
    document.body.append(div);
    window.print();
    setTimeout(() => div.remove(), 500);
  }
})();
