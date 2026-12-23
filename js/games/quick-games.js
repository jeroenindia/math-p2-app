/*
 * quick-games.js — games about quick thinking: balloons, memory pairs,
 * frog jumps, number train, shape hunt, number detective.
 *
 * MP.game(id, info, start): start(el, api) draws the game.
 *   api.point(good)          count an answer and play its sound
 *   api.explain(text, good)  show why, under the game (always after an answer)
 *   api.end(score, of)       show the end screen
 */
"use strict";

(function () {
  const { b, L, n, rnd, ui: U, art: A } = MP;
  MP.gameList = [];
  MP.game = (id, ch, color, icon, name, how, start) => MP.gameList.push({ id, ch, color, icon, name, how, start });

  /* ---------- Balloons ---------- */
  MP.game("balloon", 5, "#e8336d", "🎈", b("ยิงลูกโป่งสูตรคูณ", "Balloon tables"), b("แตะลูกโป่งที่เป็นคำตอบ ก่อนลอยหายไป", "Tap the balloon with the answer before it floats away"), (el, api) => {
    const ROUNDS = 10;
    let round = 0, score = 0, waiting = false;
    const draw = () => {
      if (round === ROUNDS) return api.end(score, ROUNDS);
      waiting = false;
      const div = rnd.chance(0.3), p = rnd.int(2, 9), q = rnd.int(2, 9), ans = div ? q : p * q, text = div ? `${p * q} ÷ ${p}` : `${p} × ${q}`;
      const wrong = rnd.shuffle([...new Set((div ? [q + 1, q - 1, q + 2, p] : [p * (q + 1), p * (q - 1), (p + 1) * q, p * q + 1, p * q - 2]).filter((x) => x > 0 && x !== ans))]).slice(0, 3), all = rnd.shuffle([ans, ...wrong]);
      const why = div ? b(`${p} × ${q} = ${p * q} ดังนั้น ${text} = ${q}`, `${p} × ${q} = ${p * q}, so ${text} = ${q}`) : b(`${text} = ${ans} คือ ${p} กลุ่มของ ${q}`, `${text} = ${ans}: that is ${p} groups of ${q}`);
      el.innerHTML = `<div class="game-ask">${text} = <span class="hole"></span><small>${round + 1}/${ROUNDS}</small></div><div class="sky">${all.map((v, i) => `<button class="balloon" data-v="${v}" style="left:${4 + i * 24}%;--c:${A.COLORS[(i + round) % 6]};--d:${10 + rnd.int(0, 30) / 10}s;--s:${rnd.int(0, 8) / 10}s">${v}</button>`).join("")}</div>`;
      const settle = (btn) => {
        if (waiting) return; waiting = true;
        const good = btn && +btn.dataset.v === ans;
        if (good) { score++; btn.classList.add("burst"); MP.play("pop"); }
        U.$$(".balloon", el).forEach((x) => { x.style.animationPlayState = "paused"; if (+x.dataset.v === ans) x.classList.add("hit"); });
        api.point(good); api.explain(why, good);
        round++; api.next(draw);
      };
      U.$$(".balloon", el).forEach((x) => { x.onclick = () => settle(x); });
      U.$$(".balloon", el).find((x) => +x.dataset.v === ans).addEventListener("animationend", () => settle(null));
    };
    draw();
  });

  /* ---------- Memory pairs ---------- */
  MP.game("memory", 7, "#7048c4", "🃏", b("จับคู่ความจำ", "Memory pairs"), b("เปิดการ์ด 2 ใบให้เข้าคู่กัน", "Turn over two cards that belong together"), (el, api) => {
    const kinds = [
      () => { const h = rnd.int(1, 12), m = rnd.pick([0, 15, 30, 45, 5, 20, 40]); return [`c${h}:${m}`, A.clock(h, m), A.digital(h, m), b(`เข็มสั้นที่ ${h}${m ? " กว่า" : ""} เข็มยาวบอก ${m} นาที คือ ${A.hhmm(h, m)}`, `Short hand ${m ? "past" : "at"} ${h}, long hand shows ${m} minutes: ${A.hhmm(h, m)}`)]; },
      () => { const p = rnd.int(2, 9), q = rnd.int(2, 9); return [`m${p * q}`, `${p} × ${q}`, `${p * q}`, b(`${p} × ${q} = ${p * q}`)]; },
      () => { const x = rnd.int(101, 999); return [`t${x}`, MP.thaiDigits(x), `${x}`, b(`${MP.thaiDigits(x)} คือ ${x}`, `${MP.thaiDigits(x)} is ${x}`)]; },
    ];
    const pairs = [], ids = new Set();
    while (pairs.length < 6) { const p = kinds[pairs.length % 3](); if (!ids.has(p[0])) { ids.add(p[0]); pairs.push(p); } }
    const cards = rnd.shuffle(pairs.flatMap((p) => [{ id: p[0], face: p[1], why: p[3] }, { id: p[0], face: p[2], why: p[3] }]));
    let open = [], found = 0, tries = 0;
    el.innerHTML = `<div class="cards">${cards.map((_, i) => `<button class="mcard" data-i="${i}" aria-label="${i + 1}"><span class="front">★</span></button>`).join("")}</div>`;
    U.$$(".mcard", el).forEach((x) => (x.onclick = () => {
      const i = +x.dataset.i;
      if (open.length === 2 || open.includes(i) || x.classList.contains("found")) return;
      x.classList.add("up"); x.innerHTML = `<span class="face">${cards[i].face}</span>`; open.push(i); MP.play("tap");
      if (open.length < 2) return;
      tries++;
      const [p, q] = open, good = cards[p].id === cards[q].id, both = [p, q].map((k) => U.$(`[data-i="${k}"]`, el));
      api.point(good);
      if (good) { both.forEach((y) => y.classList.add("found")); api.explain(cards[p].why, true); open = []; if (++found === 6) api.later(() => api.end(Math.max(4, 10 - Math.max(0, tries - 9)), 10), 1500); }
      else { api.explain(b("สองใบนี้ไม่ใช่คู่กัน จำที่ไว้นะ", "These two do not match. Remember where they are!"), false); api.later(() => { both.forEach((y) => { y.classList.remove("up"); y.innerHTML = '<span class="front">★</span>'; }); open = []; }, 1300); }
    }));
  });

  /* ---------- Frog ---------- */
  MP.game("frog", 1, "#3fa84a", "🐸", b("กบกระโดดนับข้าม", "Skip-counting frog"), b("พากบไปใบบัวถัดไปตามแบบรูป", "Help the frog to the next lily pad in the pattern"), (el, api) => {
    const HOPS = 10; let hop = 0, score = 0, k, up, at;
    const fresh = () => { k = rnd.pick([2, 5, 10, 100]); up = rnd.chance(0.65); at = k === 100 ? (up ? rnd.int(1, 40) * 10 : rnd.int(60, 99) * 10) : up ? rnd.int(0, 80) * 5 : rnd.int(50, 180) * 5; };
    fresh();
    const draw = () => {
      if (hop === HOPS) return api.end(score, HOPS);
      if (hop === 5) fresh();
      const s = up ? 1 : -1, ans = at + s * k, opts = rnd.shuffle([ans, ans + 1, at + s * k * 2 === ans ? ans + 3 : at + s * k * 2]);
      el.innerHTML = `<div class="game-ask">${L(b(`${up ? "เพิ่มขึ้น" : "ลดลง"}ทีละ ${k}`, `${up ? "Up" : "Down"} in ${k}s`))}<small>${hop + 1}/${HOPS}</small></div><div class="pond"><div class="lily me"><span class="frogger">🐸</span><b>${n(at)}</b></div><div class="lilies">${opts.map((v) => `<button class="lily" data-v="${v}"><b>${n(v)}</b></button>`).join("")}</div></div>`;
      U.$$("button.lily", el).forEach((x) => (x.onclick = () => {
        if (el.dataset.busy) return; el.dataset.busy = 1;
        const good = +x.dataset.v === ans;
        if (good) score++;
        x.classList.add(good ? "right" : "wrong"); U.$(`[data-v="${ans}"]`, el).classList.add("right");
        U.$(".frogger", el).classList.add("jump");
        api.point(good); api.explain(b(`${n(at)} ${up ? "+" : "−"} ${k} = ${n(ans)}`), good);
        at = ans; hop++; api.next(() => { delete el.dataset.busy; draw(); });
      }));
    };
    draw();
  });

  /* ---------- Number train ---------- */
  MP.game("train", 1, "#2b7fd9", "🚂", b("รถไฟเรียงจำนวน", "Number train"), b("แตะตู้รถไฟตามลำดับที่บอก", "Tap the wagons in the right order"), (el, api) => {
    const ROUNDS = 5; let round = 0, score = 0;
    const draw = () => {
      if (round === ROUNDS) return api.end(score, ROUNDS);
      const h = rnd.int(1, 8) * 100, xs = rnd.until(() => [h + rnd.int(1, 99), h + rnd.int(1, 99), rnd.int(100, 999), rnd.int(100, 999), rnd.int(10, 99)], (v) => new Set(v).size === 5), up = round % 2 === 0, right = [...xs].sort((p, q) => (up ? p - q : q - p));
      let i = 0, slip = false;
      const show = () => {
        el.innerHTML = `<div class="game-ask">${L(up ? b("จากน้อยไปมาก", "Smallest to greatest") : b("จากมากไปน้อย", "Greatest to smallest"))}<small>${round + 1}/${ROUNDS}</small></div><div class="rail"><span class="engine">🚂</span>${right.map((v, k) => `<span class="wagon ${k < i ? "" : "empty"}">${k < i ? v : "?"}</span>`).join("")}</div><div class="yard">${xs.map((v) => `<button class="wagon" data-v="${v}" ${right.indexOf(v) < i ? "disabled" : ""}>${v}</button>`).join("")}</div>`;
        U.$$("button.wagon", el).forEach((x) => (x.onclick = () => {
          if (i >= right.length) return;
          const v = +x.dataset.v, good = v === right[i];
          MP.play(good ? "tap" : "bad");
          if (!good) { slip = true; x.classList.add("wrong"); return api.explain(b(`ยังไม่ใช่ ${v} ยังมี ${right[i]} ที่${up ? "น้อย" : "มาก"}กว่า เทียบหลักร้อยก่อน แล้วหลักสิบ หลักหน่วย`, `Not ${v} yet: ${right[i]} is ${up ? "smaller" : "greater"}. Compare hundreds first, then tens, then ones`), false); }
          i++; show();
          if (i === right.length) { if (!slip) score++; api.point(!slip); api.explain(b(`เรียงได้ ${right.join(up ? " < " : " > ")}`, `The order is ${right.join(up ? " < " : " > ")}`), true); round++; api.next(draw); }
        }));
      };
      show();
    };
    draw();
  });

  /* ---------- Shape hunt ---------- */
  MP.game("shapes", 9, "#e09a00", "🔍", b("ล่ารูปเรขาคณิต", "Shape hunt"), b("แตะรูปที่บอกให้ครบทุกรูป", "Tap every shape of the kind asked for"), (el, api) => {
    const ROUNDS = 5; let round = 0, score = 0;
    const draw = () => {
      if (round === ROUNDS) return api.end(score, ROUNDS);
      const want = rnd.pick([3, 4, 5, 6, 7, 8, "circle", "oval"]), others = rnd.sample([3, 4, 5, 6, 7, 8, "circle", "oval"].filter((k) => k !== want), 4), count = rnd.int(3, 5);
      const items = rnd.shuffle([...Array(count).fill(want), ...Array.from({ length: 12 - count }, () => rnd.pick(others))]), name = A.SHAPE_NAMES[want];
      let left = count, slip = false;
      el.innerHTML = `<div class="game-ask">${L(b(`หา${name.th} ${count} รูป`, `Find ${count} ${name.en}s`))}<small>${round + 1}/${ROUNDS}</small></div><div class="hunt">${items.map((k, i) => `<button data-k="${k}">${A.shape(k, rnd.pick(A.COLORS), { rot: k === 4 ? Math.PI / 4 : i / 5 })}</button>`).join("")}</div>`;
      U.$$(".hunt button", el).forEach((x) => (x.onclick = () => {
        if (x.className || !left) return;
        const good = x.dataset.k === String(want), nm = A.SHAPE_NAMES[x.dataset.k];
        x.className = good ? "right" : "wrong"; MP.play(good ? "tap" : "bad");
        if (!good) { slip = true; return api.explain(typeof want === "number" ? b(`รูปนี้คือ${nm.th} แต่${name.th}มี ${want} ด้าน`, `That is a ${nm.en}. A ${name.en} has ${want} sides`) : b(`รูปนี้คือ${nm.th} ไม่ใช่${name.th}`, `That is a ${nm.en}, not a ${name.en}`), false); }
        if (--left) return;
        if (!slip) score++;
        api.point(!slip);
        api.explain(typeof want === "number" ? b(`${name.th}มี ${want} ด้าน และ ${want} มุม`, `A ${name.en} has ${want} sides and ${want} corners`) : want === "circle" ? b("วงกลมกลมเท่ากันทุกทิศ", "A circle is equally round every way") : b("วงรียาวกว่าทางเดียว", "An oval is longer one way"), true);
        round++; api.next(draw);
      }));
    };
    draw();
  });

  /* ---------- Number detective ---------- */
  MP.game("detective", 1, "#d6409f", "🕵️", b("นักสืบจำนวน", "Number detective"), b("ใช้คำใบ้หาจำนวนที่ซ่อนอยู่", "Use the clues to find the secret number"), (el, api) => {
    const ROUNDS = 5; let round = 0, score = 0;
    const draw = () => {
      if (round === ROUNDS) return api.end(score, ROUNDS);
      const base = rnd.int(1, 8) * 100 + rnd.int(0, 8) * 10, all = Array.from({ length: 12 }, (_, i) => base + i * 3 + rnd.int(0, 2)), secret = rnd.pick(all.slice(2, -2));
      const clues = [];
      let live = all;
      const use = (text, ok) => { const rest = live.filter(ok); if (rest.length < live.length) { clues.push({ text, ok }); live = rest; } };
      use(secret % 2 ? b("ฉันเป็นจำนวนคี่", "I am odd") : b("ฉันเป็นจำนวนคู่", "I am even"), (x) => x % 2 === secret % 2);
      const lo = secret - rnd.int(2, 7), hi = secret + rnd.int(2, 7);
      use(b(`ฉันมากกว่า ${lo}`, `I am more than ${lo}`), (x) => x > lo);
      use(b(`ฉันน้อยกว่า ${hi}`, `I am less than ${hi}`), (x) => x < hi);
      const ones = secret % 10; use(b(`หลักหน่วยของฉันคือ ${ones}`, `My ones digit is ${ones}`), (x) => x % 10 === ones);
      let shown = 1, slip = false, over = false;
      const show = () => {
        el.innerHTML = `<div class="game-ask">${L(b("ฉันคือจำนวนใด", "Which number am I?"))}<small>${round + 1}/${ROUNDS}</small></div><ul class="clues">${clues.slice(0, shown).map((c) => `<li>${L(c.text)}</li>`).join("")}</ul>${shown < clues.length ? U.btn(L(b("ขอคำใบ้อีก", "One more clue")), 'id="clue"') : ""}<div class="hundred">${all.map((v) => `<button data-v="${v}">${v}</button>`).join("")}</div>`;
        const c = U.$("#clue"); if (c) c.onclick = () => { shown++; show(); };
        U.$$("[data-v]", el).forEach((x) => (x.onclick = () => {
          if (over) return;
          const v = +x.dataset.v, miss = clues.find((k) => !k.ok(v));
          if (v !== secret) { MP.play("bad"); slip = true; x.disabled = true; return api.explain(miss ? b(`ไม่ใช่ ${v} เพราะคำใบ้บอกว่า “${miss.text.th}”`, `Not ${v}, because one clue says “${miss.text.en}”`) : b(`${v} ก็เข้ากับคำใบ้ที่เห็น แต่ยังไม่ใช่ ขอคำใบ้เพิ่มนะ`, `${v} fits the clues so far, but it is another number. Ask for more clues`), false); }
          over = true; x.classList.add("right"); if (!slip) score++;
          api.point(true); api.explain(b(`${secret} ตรงทุกคำใบ้: ${clues.map((k) => k.text.th).join(", ")}`, `${secret} fits every clue: ${clues.map((k) => k.text.en).join(", ")}`), true);
          round++; api.next(draw);
        }));
      };
      show();
    };
    draw();
  });
})();
