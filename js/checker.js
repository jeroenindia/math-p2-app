/*
 * checker.js — "check my workbook": the child types a sum from the book and
 * the answer they wrote; the app marks it and explains every step.
 * Reads: a + b (+ c), a − b (− c), a × b, a ÷ b, (a ? b) ? c, a ? (b ? c)
 */
"use strict";

(function () {
  const { b, L, n, ui: U, explain: X, art: A } = MP;
  let C = { sum: "", ans: "", rem: "", at: "sum", out: null };

  /** Explain a typed sum, or return { error }. */
  MP.solve = (text) => {
    const err = (th, en) => ({ error: b(th, en) }), t = text.replace(/\s/g, "");
    const badStep = (a, s, c) => (s === "−" && c > a ? err("ตัวลบมากกว่าตัวตั้ง ลองดูตัวเลขในหนังสืออีกครั้ง", "The second number is bigger than the first. Check the book again") : s === "÷" && c === 0 ? err("หารด้วย 0 ไม่ได้", "You cannot divide by 0") : null);
    const calc = (a, s, c) => ({ "+": a + c, "−": a - c, "×": a * c, "÷": a / c })[s];
    let m;
    if (!t) return err("พิมพ์โจทย์ก่อนนะ", "Type the sum first");
    if ((t.match(/\d+/g) || []).some((x) => +x > 1000)) return err("ใช้จำนวนไม่เกิน 1,000", "Use numbers up to 1,000");
    if ((m = t.match(/^(\d+)([+−×÷])(\d+)$/))) {
      const [, a, s, c] = m, bad = badStep(+a, s, +c);
      if (bad) return bad;
      if (s === "×" && (Math.min(+a, +c) > 9 || Math.max(+a, +c) > 99)) return err("ป.2 คูณ 1 หลักกับไม่เกิน 2 หลัก", "In Pathom 2 you multiply one digit by up to two digits");
      if (s === "÷" && (+c > 9 || +a / +c >= 10)) return err("ป.2 หารด้วย 1 หลัก และผลหารมี 1 หลัก", "In Pathom 2 you divide by one digit and the answer has one digit");
      return { text: `${a} ${s} ${c}`, ...X.op(+a, s, +c) };
    }
    if ((m = t.match(/^(\d+)\+(\d+)\+(\d+)$/))) return { text: m.slice(1).join(" + "), ...X.add(m.slice(1).map(Number)) };
    let a, s1, x, s2, c, right = false;
    if ((m = t.match(/^\((\d+)([+−×÷])(\d+)\)([+−×÷])(\d+)$/)) || (m = t.match(/^(\d+)(−)(\d+)(−)(\d+)$/))) [, a, s1, x, s2, c] = m;
    else if ((m = t.match(/^(\d+)([+−×÷])\((\d+)([+−×÷])(\d+)\)$/))) { [, a, s1, x, s2, c] = m; right = true; }
    else return err("อ่านโจทย์ไม่ออก ลองพิมพ์แบบ 436 + 247 หรือ (10 × 2) ÷ 5", "I cannot read that. Try something like 436 + 247 or (10 × 2) ÷ 5");
    [a, x, c] = [+a, +x, +c];
    const inner = right ? [x, s2, c] : [a, s1, x], bad = badStep(...inner);
    if (bad) return bad;
    const mid = calc(...inner), outer = right ? [a, s1, mid] : [mid, s2, c], bad2 = badStep(...outer);
    if (bad2) return bad2;
    if (!Number.isInteger(mid) || !Number.isInteger(calc(...outer))) return err("โจทย์นี้หารไม่ลงตัว ลองทำทีละขั้น", "This does not divide exactly. Try one step at a time");
    return X.mixed(a, s1, x, s2, c, right);
  };

  MP.checker = {
    render(el) {
      const r = C.out;
      el.innerHTML = `
        <h1>${L(b("ตรวจการบ้าน", "Check my workbook"))}</h1>
        <p class="lead">${L(b("พิมพ์โจทย์จากแบบฝึกหัด แล้วใส่คำตอบที่เขียนไว้ เราจะตรวจและบอกวิธีคิดให้", "Type a sum from the workbook and the answer you wrote. We check it and show how it is done."))}</p>
        <section class="card checker">
          <div class="typed">
            <button class="field wide ${C.at === "sum" ? "at" : ""}" data-at="sum">${C.sum ? MP.esc(C.sum) : `<em>436 + 247</em>`}</button><span>=</span>
            <button class="field ${C.at === "ans" ? "at" : ""}" data-at="ans">${C.ans || `<em>?</em>`}</button>
            ${/÷/.test(C.sum) && !/\(/.test(C.sum) ? `<span>${L(b("เศษ", "remainder"))}</span><button class="field ${C.at === "rem" ? "at" : ""}" data-at="rem">${C.rem || `<em>0</em>`}</button>` : ""}
          </div>
          ${U.pad(true)}
          <div class="row">${U.btn(L(b("เริ่มใหม่", "Clear")), 'id="clearC"', "ghost")}${U.btn(L(b("ตรวจเลย", "Check it")), 'id="goC"', "go")}</div>
        </section>
        <div id="outC">${!r ? `<p class="lead tip">${L(b("ลองโจทย์ตัวอย่าง:", "Try one of these:"))} ${["19×3", "841−406", "22÷9", "(18÷2)×3"].map((x) => `<button class="chip" data-try="${x}">${x.replace(/([+−×÷])/g, " $1 ")}</button>`).join("")}</p>` : result(r)}</div>`;
      U.$$("[data-key]", el).forEach((x) => (x.onclick = () => key(x.dataset.key)));
      U.$$("[data-at]", el).forEach((x) => (x.onclick = () => { C.at = x.dataset.at; MP.app.redraw(); }));
      U.$$("[data-try]", el).forEach((x) => (x.onclick = () => { C = { sum: x.dataset.try, ans: "", rem: "", at: "ans" }; go(); }));
      U.$("#clearC").onclick = () => { C = { sum: "", ans: "", rem: "", at: "sum", out: null }; MP.app.redraw(); };
      U.$("#goC").onclick = go;
      const ex = U.$("[data-say-ex]", el); if (ex) ex.onclick = () => U.sayExplain(r);
    },
    key(k) { k === "enter" ? (C.at === "sum" && C.sum ? ((C.at = "ans"), MP.app.redraw()) : go()) : key(k); },
  };

  function key(k) {
    if (C.at !== "sum" && !/^\d$|^del$/.test(k)) return;
    C[C.at] = U.press(C[C.at], k, C.at === "sum" ? 16 : 4);
    C.out = null;
    MP.play("tap");
    MP.app.redraw();
  }
  function go() {
    C.out = MP.solve(C.sum);
    if (!C.out.error) { C.out.typed = C.ans; C.out.good = +C.ans === C.out.ans && +(C.rem || 0) === (C.out.rem || 0); if (C.ans) MP.play(C.out.good ? "good" : "bad"); }
    MP.app.redraw();
    U.$("#outC").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function result(r) {
    if (r.error) return `<div class="verdict oops"><div class="friend">${A.turtle("think")}</div><h2>${L(r.error)}</h2></div>`;
    const full = `${n(r.ans)}${r.rem ? ` ${L(b("เศษ", "remainder"))} ${r.rem}` : ""}`;
    return `
      <div class="verdict ${!r.typed || r.good ? "good" : "oops"}"><div class="friend">${!r.typed ? A.chick() : r.good ? A.cat("wow") : A.turtle("think")}</div>
      <div><h2>${L(!r.typed ? b("คำตอบคือ", "The answer is") : r.good ? b("ถูกต้อง", "Correct!") : b("ยังไม่ถูก แก้ในสมุดได้เลย", "Not quite. You can fix it in the book"))}</h2><p><b class="ans">${r.text} = ${full}</b></p></div></div>
      ${U.explain({ steps: r.steps, exArt: r.art })}`;
  }
})();
