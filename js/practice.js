/*
 * practice.js — ten questions on one topic. After every answer, right or
 * wrong, the child sees the answer and the full explanation.
 */
"use strict";

(function () {
  const { b, L, n, ui: U, art: A } = MP;
  const COUNT = 10;
  let S = null; // the set being done now

  MP.practice = {
    start(id) { S = { id, qs: MP.makeSet(MP.topicById(id), COUNT), i: 0, right: 0, results: [], input: [], at: 0, picked: [], done: false }; },
    current: () => S && S.id,
    render,
    key(k) { if (S && !S.over) press(k); },
  };

  const q = () => S.qs[S.i];

  function render(el) {
    const t = MP.topicById(S.id), c = MP.chapter(t.ch);
    if (S.over) return renderEnd(el, t, c);
    el.innerHTML = `
      <div class="quiz" style="--c:${c.color}">
        <h1 class="quiz-title">${L(t.name)}</h1>
        <div class="lamps">${S.qs.map((_, i) => `<i class="${S.results[i] === true ? "yes" : S.results[i] === false ? "no" : i === S.i ? "now" : ""}"></i>`).join("")}</div>
        <section class="card">
          ${U.btn(`${U.icon("sound")}<span>${U.t("read")}</span>`, 'data-say', "small ghost read")}
          ${U.ask(q())}
          ${q().art ? `<div class="q-art">${q().art()}</div>` : ""}
          <div id="answer">${answerHtml()}</div>
        </section>
        <div id="after">${S.done ? afterHtml() : ""}</div>
      </div>`;
    bind(el);
  }

  function answerHtml() {
    const x = q(), k = x.kind;
    if (k === "choice") return `<div class="options ${x.options.some((o) => o.html) ? "pics" : ""} ${x.options.every((o) => !o.html && L(o).length < 9) ? "short" : ""}">${x.options.map((o, i) => `<button data-opt="${i}" ${S.done ? "disabled" : ""} class="${S.done ? (i === x.answer ? "right" : i === S.choice ? "wrong" : "dim") : ""}">${U.option(o)}</button>`).join("")}</div>`;
    if (k === "order") return `
      <div class="slots">${x.answer.map((_, i) => `<button class="numbox ${S.picked[i] === undefined ? "gap" : ""} ${S.done ? (S.picked[i] === x.answer[i] ? "right" : "wrong") : ""}" data-unpick="${i}">${S.picked[i] === undefined ? i + 1 : n(S.picked[i])}</button>`).join("<small>▸</small>")}</div>
      ${S.done ? "" : `<div class="slots pool">${x.items.map((v) => `<button class="numbox" data-take="${v}" ${S.picked.includes(v) ? "disabled" : ""}>${n(v)}</button>`).join("")}</div>`}`;
    return `
      <div class="fields">${x.fields.map((f, i) => `<label>${L(f.pre)}<button class="field ${!S.done && S.at === i ? "at" : ""} ${S.done ? (+S.input[i] === f.ans && S.input[i] ? "right" : "wrong") : ""}" data-field="${i}">${S.input[i] || "&nbsp;"}</button>${L(f.post)}</label>`).join("")}</div>
      ${S.done ? "" : `${U.pad()}<div class="row">${U.btn(U.t("ok"), 'id="okBtn"', "go")}</div>`}`;
  }

  function afterHtml() {
    const good = S.results[S.i], last = S.i === COUNT - 1;
    return `
      <div class="verdict ${good ? "good" : "oops"}">
        <div class="friend">${good ? A.cat("wow") : A.turtle("think")}</div>
        <div><h2>${good ? L(S.cheer) : L(b("ยังไม่ใช่ ลองดูวิธีคิดกัน", "Not yet. Let's see how it works"))}</h2>
        <p>${U.t("answer")}: <b class="ans">${U.answerHtml(q())}</b></p></div>
      </div>
      ${U.explain(q())}
      <div class="row sticky">${U.btn(last ? U.t("finish") : U.t("next"), 'id="nextBtn"', "go big")}</div>`;
  }

  const CHEERS = [b("ถูกต้อง เก่งมาก", "Correct! Well done"), b("ใช่เลย", "Yes, that's it!"), b("ยอดเยี่ยม", "Brilliant!"), b("แม่นมาก", "Spot on!")];

  function settle(good) {
    S.done = true; S.results[S.i] = good; S.cheer = CHEERS[S.i % CHEERS.length];
    if (good) S.right++;
    MP.play(good ? "good" : "bad");
    MP.app.redraw();
    U.$("#after")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    U.$("#nextBtn")?.focus({ preventScroll: true });
  }

  function press(k) {
    if (S.done) { if (k === "enter") next(); return; }
    if (q().kind !== "fill") return;
    if (k === "enter") return checkFill();
    if (!/^\d$|^del$/.test(k)) return;
    S.input[S.at] = U.press(S.input[S.at] || "", k, 4);
    MP.play("tap");
    U.$("#answer").innerHTML = answerHtml();
    bindAnswer();
  }
  function checkFill() {
    const f = q().fields, empty = f.findIndex((_, i) => !S.input[i]);
    if (empty >= 0) { S.at = empty; U.$("#answer").innerHTML = answerHtml(); return bindAnswer(); }
    settle(f.every((x, i) => +S.input[i] === x.ans));
  }
  function next() {
    MP.hush();
    Object.assign(S, { done: false, input: [], at: 0, picked: [], choice: null });
    if (S.i === COUNT - 1) finish(); else S.i++;
    MP.app.redraw();
    scrollTo({ top: 0 });
    if (!S.over && MP.state.autoRead) MP.say(q().ask);
  }
  function finish() {
    S.over = true;
    S.stars = S.right === COUNT ? 3 : S.right >= 8 ? 2 : S.right >= 5 ? 1 : 0;
    MP.state.topics[S.id] = Math.max(MP.state.topics[S.id] || 0, S.stars);
    MP.save();
    MP.play("win");
    if (S.stars === 3) U.confetti();
    U.reward(Math.max(1, S.stars)); // finishing always earns a star
  }

  function bindAnswer() {
    const el = U.$("#answer");
    U.$$("[data-opt]", el).forEach((x) => (x.onclick = () => { S.choice = +x.dataset.opt; settle(S.choice === q().answer); }));
    U.$$("[data-key]", el).forEach((x) => (x.onclick = () => press(x.dataset.key)));
    U.$$("[data-field]", el).forEach((x) => (x.onclick = () => { if (S.done) return; S.at = +x.dataset.field; el.innerHTML = answerHtml(); bindAnswer(); }));
    U.$$("[data-take]", el).forEach((x) => (x.onclick = () => { S.picked.push(+x.dataset.take); MP.play("tap"); if (S.picked.length === q().answer.length) return settle(S.picked.join() === q().answer.join()); el.innerHTML = answerHtml(); bindAnswer(); }));
    U.$$("[data-unpick]", el).forEach((x) => (x.onclick = () => { if (S.done) return; S.picked.splice(+x.dataset.unpick, 1); el.innerHTML = answerHtml(); bindAnswer(); }));
    const ok = U.$("#okBtn"); if (ok) ok.onclick = checkFill;
  }
  function bind(el) {
    bindAnswer();
    U.$("[data-say]", el).onclick = () => MP.say(q().ask);
    const ex = U.$("[data-say-ex]", el); if (ex) ex.onclick = () => U.sayExplain(q());
    const nb = U.$("#nextBtn"); if (nb) nb.onclick = next;
  }

  function renderEnd(el, t, c) {
    const wrong = S.qs.filter((_, i) => !S.results[i]);
    el.innerHTML = `
      <div class="quiz end" style="--c:${c.color}">
        <div class="friend big">${S.right >= 5 ? A.cat("wow") : A.turtle("happy")}</div>
        <h1>${L(b(`ทำถูก ${S.right} จาก ${COUNT} ข้อ`, `${S.right} out of ${COUNT} right`))}</h1>
        ${U.stars(S.stars)}
        <p>${L(S.stars === 3 ? b("ถูกหมดทุกข้อเลย", "Every single one!") : S.stars ? b("ใกล้ครบแล้ว ลองอีกรอบได้", "Nearly there. Have another go!") : b("ดูการ์ตูนบทนี้ก่อน แล้วลองใหม่นะ", "Watch this chapter's cartoon, then try again"))}</p>
        <div class="row">${U.btn(L(b("ทำชุดใหม่", "New set")), `data-new="${t.id}"`, "go")}${S.stars ? "" : U.btn(`${U.icon("film")} ${L(b("ดูการ์ตูน", "Watch the cartoon"))}`, `data-go="video-${t.ch}"`)}${U.btn(L(b("กลับไปบทเรียน", "Back to chapter")), `data-go="ch-${t.ch}"`, "ghost")}</div>
        ${wrong.length ? `<h2>${L(b("ข้อที่ควรดูอีกครั้ง", "Look at these again"))}</h2>${wrong.map((x) => `<details class="review"><summary>${U.text(x.ask)}</summary>${x.art ? `<div class="q-art">${x.art()}</div>` : ""}<p>${U.t("answer")}: <b class="ans">${U.answerHtml(x)}</b></p>${U.explain(x)}</details>`).join("")}` : ""}
      </div>`;
    U.$("[data-new]", el).onclick = () => { MP.practice.start(t.id); MP.app.redraw(); scrollTo(0, 0); };
    U.$$("details", el).forEach((d, i) => (U.$("[data-say-ex]", d).onclick = () => U.sayExplain(wrong[i])));
  }
})();
