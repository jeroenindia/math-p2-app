/*
 * ui.js — small pieces shared by all screens: texts, answer fields,
 * the number pad, the explanation panel, pop-ups and stars.
 */
"use strict";

(function () {
  const { b, L, n } = MP;
  const U = {};
  MP.ui = U;

  /** Words used on buttons and headings. */
  const T = {
    app: b("งานวัดคณิต ป.2", "Math Fair P2"),
    home: b("หน้าแรก", "Home"), games: b("เกม", "Games"), tests: b("ข้อสอบ", "Tests"), check: b("ตรวจการบ้าน", "Check work"), prizes: b("รางวัล", "Prizes"),
    back: b("กลับ", "Back"), next: b("ข้อต่อไป", "Next"), finish: b("ดูผล", "See result"), again: b("เล่นอีกครั้ง", "Play again"), ok: b("ตรวจคำตอบ", "Check answer"),
    read: b("ฟังโจทย์", "Read aloud"), readEx: b("ฟังคำอธิบาย", "Hear the explanation"), how: b("วิธีคิด", "How to work it out"), answer: b("คำตอบ", "Answer"),
    settings: b("ตั้งค่า", "Settings"), stop: b("หยุดเสียง", "Stop"), close: b("ปิด", "Close"), chapter: b("บทที่", "Chapter"),
  };
  U.T = T;
  U.t = (k) => L(T[k]);

  U.$ = (sel, root = document) => root.querySelector(sel);
  U.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /** Line icons, so buttons look the same on every phone. */
  const PATHS = {
    home: "M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4z", games: "M7 8 h10 a5 5 0 0 1 5 5 v1 a3.5 3.5 0 0 1 -6 2 l-1 -1 h-6 l-1 1 a3.5 3.5 0 0 1 -6 -2 v-1 a5 5 0 0 1 5 -5z M7.5 11 v3.4 M5.8 12.7 h3.4 M16 12.7 h.1 M18 11.6 h.1",
    tests: "M6 3 h9 l4 4 v14 H6z M9 11 l1.5 1.5 3 -3.5 M9 17 h6", check: "M4 5 h16 v14 H4z M8 12 l3 3 5 -6", prizes: "M12 4 l2.4 5 5.6 .7 -4 3.8 1 5.5 -5 -2.7 -5 2.7 1 -5.5 -4 -3.8 5.6 -.7z",
    sound: "M4 9 h4 l5 -4 v14 l-5 -4 H4z M16 9 q2.5 3 0 6 M18.5 6.5 q5 5.5 0 11", back: "M14 5 l-7 7 7 7", play: "M7 4 l13 8 -13 8z", pause: "M7 5 v14 M16 5 v14", gear: "M12 8.5 a3.5 3.5 0 1 0 .01 0 M12 2.5 v3 M12 18.5 v3 M2.5 12 h3 M18.5 12 h3 M5.3 5.3 l2.1 2.1 M16.6 16.6 l2.1 2.1 M18.7 5.3 l-2.1 2.1 M7.4 16.6 l-2.1 2.1",
    close: "M5 5 l14 14 M19 5 L5 19", del: "M9 6 h12 v12 H9 l-6 -6z M12.5 9.5 l5 5 M17.5 9.5 l-5 5", flag: "M6 21 V4 h12 l-3 4 3 4 H6", film: "M3 6 h18 v12 H3z M8 6 v12 M16 6 v12 M3 12 h18", replay: "M5 12 a7 7 0 1 0 2.4 -5.3 M5 4 v4.5 h4.5",
  };
  U.icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}" fill="${name === "play" ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  U.btn = (label, attrs = "", cls = "") => `<button class="btn ${cls}" ${attrs}>${label}</button>`;
  U.stars = (k, of = 3) => `<span class="stars" aria-label="${k}/${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < k ? "on" : ""}">★</i>`).join("")}</span>`;

  /** Question text: keeps "□" and sums big and unbroken. */
  U.text = (x) => MP.esc(L(x)).replace(/□/g, '<span class="hole"></span>');

  /** A long question sentence, or a bare sum shown extra large. */
  U.ask = (q) => { const t = L(q.ask); return `<p class="ask ${t.length < 26 && /□/.test(t) ? "sum" : ""}">${U.text(q.ask)}</p>`; };

  U.option = (o) => (o.html ? o.html() : U.text(o));

  /** The right answer as text, for the explanation panel. */
  U.answerHtml = (q) => {
    if (q.kind === "choice") return U.option(q.options[q.answer]);
    if (q.kind === "order") return q.answer.map(n).join(", ");
    if (q.kind === "work") return `${q.expr.text} = ${n(q.ans)} ${L(q.unit)}`;
    return q.fields.map((f) => `${L(f.pre)} ${n(f.ans)} ${L(f.post)}`).join(" ");
  };

  /* ---------- Explanation: shown after EVERY answer ---------- */

  U.explain = (q) => `
    <section class="explain">
      <header><h3>${U.t("how")}</h3>${U.btn(`${U.icon("sound")}<span>${U.t("readEx")}</span>`, 'data-say-ex', "small ghost")}</header>
      <div class="explain-body">
        <ol>${q.steps.map((s) => `<li>${U.text(s)}</li>`).join("")}</ol>
        ${q.exArt ? `<div class="ex-art">${q.exArt()}</div>` : ""}
      </div>
    </section>`;
  U.sayExplain = (q) => MP.say(b(q.steps.map((s) => s.th).join(". "), q.steps.map((s) => s.en).join(". ")));

  /* ---------- Number pad ---------- */

  /** signs = true adds + − × ÷ ( ). Keys carry data-key. */
  U.pad = (signs = false) => `
    <div class="pad ${signs ? "with-signs" : ""}">
      ${["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => `<button data-key="${k}">${k}</button>`).join("")}
      <button data-key="0" class="zero">0</button><button data-key="del" aria-label="${L(b("ลบ", "Delete"))}">${U.icon("del")}</button>
      ${signs ? `<div class="signs">${["+", "−", "×", "÷", "(", ")"].map((k) => `<button data-key="${k}">${k}</button>`).join("")}</div>` : ""}
    </div>`;

  /** Apply a key to a text; returns the new text. */
  U.press = (text, key, max = 5) => (key === "del" ? text.slice(0, -1) : text.length < max ? text + key : text);

  /** Letter keys of a real keyboard -> pad keys. */
  U.keyOf = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return null;
    if (/^\d$/.test(e.key) || e.key === "(" || e.key === ")" || e.key === "+") return e.key;
    return { "-": "−", "*": "×", x: "×", "/": "÷", Backspace: "del", Enter: "enter" }[e.key] || null;
  };

  /* ---------- Pop-ups ---------- */

  U.popup = (html, cls = "") => {
    const layer = U.$("#layer");
    layer.innerHTML = `<div class="veil"><div class="popup ${cls}" role="dialog" aria-modal="true">${html}</div></div>`;
    const close = () => { layer.innerHTML = ""; };
    layer.onclick = (e) => { if (e.target.classList.contains("veil") || e.target.closest("[data-close]")) close(); };
    U.$(".popup button", layer)?.focus();
    return close;
  };

  /** Ask before something that cannot be undone. */
  U.confirm = (text, yes, no, onYes) => {
    const close = U.popup(`<div class="friend">${MP.art.cat("think")}</div><p class="ask">${L(text)}</p><div class="row">${U.btn(L(no), "data-close", "ghost")}${U.btn(L(yes), 'id="popYes"', "go")}</div>`);
    U.$("#popYes").onclick = () => { close(); onYes(); };
  };

  U.confetti = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "confetti";
    box.innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${MP.art.COLORS[i % 6]};animation-delay:${Math.random() * 0.5}s;rotate:${Math.random() * 360}deg"></i>`).join("");
    document.body.append(box);
    setTimeout(() => box.remove(), 3200);
  };

  /** Give stars; shows a pop-up when a new prize is won. */
  U.reward = (k) => {
    if (!k) return;
    const won = MP.addStars(k);
    MP.app.drawTop();
    if (won) {
      const i = Math.floor(MP.state.stars / MP.PRIZE_COST) - 1, p = MP.PRIZES[i % MP.PRIZES.length];
      setTimeout(() => { MP.play("win"); U.confetti(); U.popup(`<div class="new-prize">${p.pic}</div><h2>${L(b("ได้รางวัลใหม่", "New prize!"))}</h2><p>${L(p.name)}</p>${U.btn(L(b("เย้", "Hooray")), "data-close", "go")}`, "prize-pop"); }, 700);
    }
  };

  /** Prizes from the fair's stalls. */
  MP.PRIZES = [["🧸", "ตุ๊กตาหมี", "Teddy bear"], ["🎈", "ลูกโป่ง", "Balloon"], ["🍭", "อมยิ้ม", "Lollipop"], ["🐠", "ปลาทอง", "Goldfish"], ["🪁", "ว่าว", "Kite"], ["🍡", "ลูกชิ้นปิ้ง", "Grilled meatballs"], ["🎠", "ม้าหมุน", "Merry-go-round"], ["🦖", "ไดโนเสาร์", "Dinosaur"], ["🍧", "น้ำแข็งไส", "Shaved ice"], ["🚂", "รถไฟ", "Train"], ["👑", "มงกุฎ", "Crown"], ["🪅", "ปิญาตา", "Piñata"], ["🐘", "ช้างน้อย", "Little elephant"], ["🎡", "ชิงช้าสวรรค์", "Ferris wheel"], ["🥁", "กลอง", "Drum"], ["🦄", "ยูนิคอร์น", "Unicorn"], ["🌟", "ดาวทอง", "Gold star"], ["🚀", "จรวด", "Rocket"], ["🏮", "โคมไฟ", "Lantern"], ["🐼", "แพนด้า", "Panda"], ["🎨", "ชุดสี", "Paint set"], ["🛶", "เรือยาว", "Longboat"], ["🎆", "พลุ", "Fireworks"], ["🏆", "ถ้วยแชมป์", "Champion's cup"]].map(([pic, th, en]) => ({ pic, name: b(th, en) }));
})();
