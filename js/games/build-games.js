/*
 * build-games.js — games where the child makes something: pay at a shop, cut
 * a ribbon, load a scale, share fruit, set a clock, pour water, make a
 * number, draw a picture graph. (See quick-games.js for the api.)
 */
"use strict";

(function () {
  const { b, L, n, rnd, ui: U, art: A } = MP;

  /** Frame for "build it, then press Check" games. */
  const rounds = (el, api, ROUNDS, make) => {
    let round = 0, score = 0;
    const next = () => {
      if (round === ROUNDS) return api.end(score, ROUNDS);
      let slip = false, over = false;
      const g = make(round), show = () => {
        el.innerHTML = `<div class="game-ask">${L(g.ask)}<small>${round + 1}/${ROUNDS}</small></div>${g.html()}<div class="row">${g.noCheck ? "" : U.btn(U.t("ok"), 'id="chk"', "go")}</div>`;
        g.bind(show, finish);
        const c = U.$("#chk"); if (c) c.onclick = () => finish(g.good());
      };
      const finish = (good) => {
        if (over) return;
        if (!good) { slip = true; api.point(false); return api.explain(g.hint(), false); }
        over = true; if (!slip) score++;
        api.point(true); api.explain(g.why(), true); const c = U.$("#chk"); if (c) c.disabled = true;
        round++; api.next(next);
      };
      show();
    };
    next();
  };

  /* ---------- Shop ---------- */
  MP.game("shop", 2, "#f5b400", "🛍️", b("ร้านของเล่น", "Toy shop"), b("หยิบเงินให้พอดีราคา", "Pay the exact price"), (el, api) => {
    const GOODS = [["🧸", "ตุ๊กตาหมี", "Teddy"], ["🪀", "โยโย่", "Yo-yo"], ["🚗", "รถของเล่น", "Toy car"], ["🪁", "ว่าว", "Kite"], ["🎨", "ชุดสี", "Paints"], ["⚽", "ลูกบอล", "Ball"], ["🤖", "หุ่นยนต์", "Robot"], ["🎺", "แตร", "Trumpet"]];
    rounds(el, api, 6, (r) => {
      const two = r >= 2, its = rnd.sample(GOODS, two ? 2 : 1), ps = its.map(() => (r < 2 ? rnd.int(21, 99) : r < 4 ? rnd.int(45, 240) : rnd.int(120, 480))), total = ps.reduce((x, y) => x + y, 0);
      let paid = [];
      const sum = () => paid.reduce((x, y) => x + y, 0), best = () => { let t = total; const o = []; for (const v of A.MONEY) while (t >= v) { o.push(v); t -= v; } return o; };
      return {
        ask: two ? b("ซื้อ 2 อย่างนี้ ต้องจ่ายเท่าไร", "Buy both of these. Pay the exact money") : b("ซื้อชิ้นนี้ ต้องจ่ายเท่าไร", "Buy this. Pay the exact money"),
        html: () => `<div class="goods">${its.map((g, i) => `<div><span>${g[0]}</span><b>${ps[i]} ${L(b("บาท", "baht"))}</b><small>${L(b(g[1], g[2]))}</small></div>`).join("")}</div>
          <div class="till"><b>${n(sum())} ${L(b("บาท", "baht"))}</b><div>${paid.map((v, i) => `<button data-back="${i}" aria-label="${v}">${A.money(v)}</button>`).join("") || `<em>${L(b("แตะเงินด้านล่าง", "Tap the money below"))}</em>`}</div></div>
          <div class="purse">${A.MONEY.map((v) => `<button data-m="${v}" aria-label="${v}">${A.money(v)}</button>`).join("")}</div>`,
        bind: (show) => { U.$$("[data-m]", el).forEach((x) => (x.onclick = () => { if (paid.length < 24) paid.push(+x.dataset.m); paid.sort((p, q) => q - p); MP.play("tap"); show(); })); U.$$("[data-back]", el).forEach((x) => (x.onclick = () => { paid.splice(+x.dataset.back, 1); show(); })); },
        good: () => sum() === total,
        hint: () => (sum() > total ? b(`จ่ายมา ${n(sum())} บาท มากเกินไป แตะเงินที่วางไว้เพื่อเอาคืน${two ? ` ราคารวมคือ ${ps.join(" + ")}` : ""}`, `You paid ${n(sum())} baht. That is too much. Tap money on the counter to take it back${two ? `. The total is ${ps.join(" + ")}` : ""}`) : b(`จ่ายมา ${n(sum())} บาท ยังไม่พอ${two ? ` ราคารวมคือ ${ps.join(" + ")}` : ""}`, `You paid ${n(sum())} baht. That is not enough yet${two ? `. The total is ${ps.join(" + ")}` : ""}`)),
        why: () => b(`${two ? `${ps.join(" + ")} = ${n(total)} ` : ""}จ่ายด้วย ${best().join(" + ")} = ${n(total)} บาท`, `${two ? `${ps.join(" + ")} = ${n(total)}. ` : ""}Fewest notes and coins: ${best().join(" + ")} = ${n(total)} baht`),
      };
    });
  });

  /* ---------- Ribbon ---------- */
  MP.game("ribbon", 3, "#d6409f", "✂️", b("ตัดริบบิ้น", "Cut the ribbon"), b("เลื่อนกรรไกรไปตัดให้ได้ความยาวที่ต้องการ", "Slide the scissors to cut the right length"), (el, api) => rounds(el, api, 6, (r) => {
    const from = r < 2 ? 0 : rnd.int(1, 5), len = rnd.int(3, 9); let to = 15;
    return {
      ask: b(`ตัดให้ยาว ${len} เซนติเมตร`, `Cut a piece ${len} cm long`),
      html: () => `<div class="bench">${A.ruler(from, to, A.COLORS[r % 6])}<input type="range" id="cut" min="${from + 1}" max="15" step="1" value="${to}" aria-label="${L(b("ตำแหน่งที่ตัด", "Where to cut"))}"><p>✂️ ${L(b(`ตัดที่ ${to}`, `Cut at ${to}`))}</p></div>`,
      bind: (show) => { const c = U.$("#cut", el); c.oninput = () => { to = +c.value; U.$(".bench svg", el).outerHTML = A.ruler(from, to, A.COLORS[r % 6]); U.$(".bench p", el).textContent = "✂️ " + L(b(`ตัดที่ ${to}`, `Cut at ${to}`)); }; },
      good: () => to - from === len,
      hint: () => b(`ตอนนี้ยาว ${to} − ${from} = ${to - from} เซนติเมตร ต้อง${to - from > len ? "สั้น" : "ยาว"}กว่านี้`, `Now it is ${to} − ${from} = ${to - from} cm. Make it ${to - from > len ? "shorter" : "longer"}`),
      why: () => b(`ริบบิ้นเริ่มที่ ${from} จบที่ ${to} ยาว ${to} − ${from} = ${len} เซนติเมตร`, `The ribbon goes from ${from} to ${to}: ${to} − ${from} = ${len} cm`),
    };
  }));

  /* ---------- Scale ---------- */
  MP.game("scale", 4, "#3fa84a", "⚖️", b("ตลาดชั่งน้ำหนัก", "Market scale"), b("ใส่ลูกตุ้มให้ได้น้ำหนักตามสั่ง", "Add weights to reach the right weight"), (el, api) => rounds(el, api, 6, () => {
    const goal = rnd.int(1, 4) * 1000 + rnd.int(1, 9) * 100, khit = rnd.chance(0.5); let g = 0;
    const kg = Math.floor(goal / 1000), rest = (goal % 1000) / 100, say = khit ? b(`${kg} กิโลกรัม ${rest} ขีด`, `${kg} kg ${rest} khit`) : b(`${kg} กิโลกรัม ${rest * 100} กรัม`, `${kg} kg ${rest * 100} g`);
    const W = [[1000, b("1 กก.", "1 kg")], [500, b("ครึ่ง กก.", "½ kg")], [100, b("1 ขีด", "1 khit")]];
    const now = () => b(`${Math.floor(g / 1000)} กิโลกรัม ${(g % 1000) / 100} ขีด`, `${Math.floor(g / 1000)} kg ${(g % 1000) / 100} khit`);
    return {
      ask: b(`ชั่งให้ได้ ${say.th}`, `Weigh ${say.en}`),
      html: () => `<div class="weigh">${A.scale(g, g ? "🧺" : "")}<div class="weights">${W.map(([w, t]) => `<div><button data-w="${-w}" aria-label="−">−</button><b>${L(t)}</b><button data-w="${w}" aria-label="+">+</button></div>`).join("")}</div></div>`,
      bind: (show) => U.$$("[data-w]", el).forEach((x) => (x.onclick = () => { const v = g + +x.dataset.w; if (v < 0 || v > 4900) return; g = v; MP.play("tap"); show(); })),
      good: () => g === goal,
      hint: () => b(`ตอนนี้ได้ ${now().th} ${g < goal ? "ยังเบาไป" : "หนักไป"} (1 ขีด = 100 กรัม)`, `Now it shows ${now().en}: too ${g < goal ? "light" : "heavy"} (1 khit = 100 g)`),
      why: () => b(`${kg} กิโลกรัม กับอีก ${rest} ช่องเล็ก ช่องละ 1 ขีด (100 กรัม)`, `${kg} kg and ${rest} small spaces of 1 khit (100 g) each`),
    };
  }));

  /* ---------- Sharing ---------- */
  MP.game("share", 6, "#2b7fd9", "🐵", b("แบ่งผลไม้ให้ลิง", "Feed the monkeys"), b("แบ่งให้เท่ากันทุกตัว แล้วดูว่าเหลือเศษไหม", "Share equally. Is anything left over?"), (el, api) => rounds(el, api, 6, (r) => {
    const d = rnd.int(2, 5), q = rnd.int(2, 6), rem = r < 2 ? 0 : rnd.int(0, d - 1), total = d * q + rem, pic = rnd.pick(["🍌", "🍎", "🥭", "🍇"]); let each = 0;
    return {
      ask: b(`มีผลไม้ ${total} ผล ลิง ${d} ตัว ให้ตัวละเท่า ๆ กันมากที่สุด`, `${total} pieces of fruit, ${d} monkeys. Give each the same, as many as you can`),
      html: () => `<div class="monkeys">${Array.from({ length: d }, () => `<div>🐵<span>${`<i>${pic}</i>`.repeat(each)}</span></div>`).join("")}</div><div class="basket">🧺 <span>${`<i>${pic}</i>`.repeat(total - each * d)}</span><b>${L(b(`เหลือ ${total - each * d}`, `${total - each * d} left`))}</b></div><div class="row">${U.btn(L(b("เอาคืนตัวละ 1", "Take 1 back from each")), 'data-e="-1"', "ghost")}${U.btn(L(b("แจกตัวละ 1", "Give 1 to each")), 'data-e="1"')}</div>`,
      bind: (show) => U.$$("[data-e]", el).forEach((x) => (x.onclick = () => { const v = each + +x.dataset.e; if (v < 0) return; if (v * d > total) return api.explain(b(`ในตะกร้าเหลือ ${total - each * d} ไม่พอแจก ${d} ตัว นั่นคือเศษ`, `Only ${total - each * d} left in the basket, not enough for ${d} monkeys. That is the remainder`), false); each = v; MP.play("tap"); show(); })),
      good: () => each === q,
      hint: () => b(`ในตะกร้ายังเหลือ ${total - each * d} ผล พอแจก ${d} ตัวอีกรอบ`, `There are still ${total - each * d} left, enough to give ${d} monkeys one more each`),
      why: () => b(`${total} ÷ ${d} = ${q}${rem ? ` เศษ ${rem}` : ""} เพราะ ${d} × ${q} = ${d * q}`, `${total} ÷ ${d} = ${q}${rem ? ` remainder ${rem}` : ""} because ${d} × ${q} = ${d * q}`),
    };
  }));

  /* ---------- Clock ---------- */
  MP.game("clock", 7, "#7048c4", "⏰", b("หมุนนาฬิกา", "Set the clock"), b("หมุนเข็มให้ตรงกับเวลาที่บอก", "Turn the hands to the time"), (el, api) => rounds(el, api, 6, (r) => {
    const h = r < 2 ? rnd.int(1, 11) : rnd.int(13, 23), m = r === 0 ? 0 : rnd.int(1, 11) * 5; let t = 12 * 60;
    const H = () => Math.floor(t / 60) % 12, M = () => t % 60;
    return {
      ask: b(`ตั้งนาฬิกาให้เป็น ${h} นาฬิกา${m ? ` ${m} นาที` : ""}`, `Set the clock to ${A.hhmm(h, m)}`),
      html: () => `<div class="setter">${A.clock(H(), M())}<div class="turns"><div><b style="color:#1766c2">${L(b("เข็มสั้น (ชั่วโมง)", "Short hand (hours)"))}</b><button data-t="-60" aria-label="−">↺</button><button data-t="60" aria-label="+">↻</button></div><div><b style="color:#e0183f">${L(b("เข็มยาว (นาที)", "Long hand (minutes)"))}</b><button data-t="-5" aria-label="−">↺</button><button data-t="5" aria-label="+">↻</button></div></div></div>`,
      bind: (show) => U.$$("[data-t]", el).forEach((x) => (x.onclick = () => { const s = +x.dataset.t; t = Math.abs(s) === 5 ? Math.floor(t / 60) * 60 + ((t % 60) + s + 60) % 60 : (t + s + 720) % 720; MP.play("tap"); show(); })),
      good: () => H() === h % 12 && M() === m,
      hint: () => (M() !== m ? b(`เข็มยาวต้องบอก ${m} นาที: ${m} คือนับทีละ 5 ได้ ${m / 5} ครั้ง จึงชี้เลข ${m / 5 || 12}`, `The long hand must show ${m} minutes. Count in 5s: that is number ${m / 5 || 12}`) : b(`เข็มสั้นยังไม่ใช่ ${h > 12 ? `${h} − 12 = ${h - 12}` : h} นาฬิกา`, `The short hand is not at ${h > 12 ? `${h} − 12 = ${h - 12}` : h} yet`)),
      why: () => b(`${h > 12 ? `${h} นาฬิกา คือ ${h} − 12 = ${h - 12} บนหน้าปัด ` : `เข็มสั้นอยู่ที่ ${h} `}เข็มยาวชี้เลข ${m / 5 || 12} คือ ${m} นาที`, `${h > 12 ? `${h}:00 is ${h} − 12 = ${h - 12} on the clock face. ` : `The short hand is at ${h}. `}The long hand at ${m / 5 || 12} means ${m} minutes`),
    };
  }));

  /* ---------- Water jugs (the challenge at the end of chapter 8) ---------- */
  MP.game("pour", 8, "#d93a3a", "💧", b("ปริศนาตวงน้ำ", "Water puzzle"), b("ใช้โถ 2 ใบตวงน้ำให้ได้พอดี", "Use two jugs to measure the exact amount"), (el, api) => {
    const LEVELS = [
      [3, 5, 2, b("เติมโถ 5 ลิตรให้เต็ม แล้วเทใส่โถ 3 ลิตรจนเต็ม เหลือ 5 − 3 = 2 ลิตร", "Fill the 5, pour into the 3 until it is full. 5 − 3 = 2 litres are left")],
      [2, 5, 3, b("เติมโถ 5 ลิตร แล้วเทใส่โถ 2 ลิตร เหลือ 5 − 2 = 3 ลิตร", "Fill the 5, pour into the 2. 5 − 2 = 3 litres are left")],
      [3, 5, 1, b("เติมโถ 3 ลิตรเทใส่โถ 5 ลิตร 2 ครั้ง ครั้งที่สองใส่ได้อีกแค่ 2 ลิตร จึงเหลือ 1 ลิตร", "Pour a full 3 into the 5, twice. The second time only 2 more fit, so 1 litre stays in the 3")],
      [3, 5, 4, b("ทำให้ได้ 2 ลิตรในโถ 5 ก่อน เทไปไว้โถ 3 แล้วเติมโถ 5 ให้เต็ม เทเติมโถ 3 อีก 1 ลิตร เหลือ 4 ลิตร", "First make 2 litres in the 5 and move them to the 3. Fill the 5 again and top up the 3 with 1 litre. 5 − 1 = 4 litres")],
    ];
    rounds(el, api, 4, (r) => {
      const [p, q, goal, why] = LEVELS[r]; let v = [0, 0], moves = 0, log = "";
      return {
        ask: b(`ตวงน้ำให้ได้ ${goal} ลิตร`, `Measure exactly ${goal} litre${goal > 1 ? "s" : ""}`), noCheck: true,
        html: () => `<div class="jugs">${[p, q].map((cap, i) => `<div>${A.jar(v[i], cap, "blue", `${cap} ${L(b("ลิตร", "L"))}`)}<b>${v[i]}</b><button data-d="fill${i}">${L(b("เติมเต็ม", "Fill"))}</button><button data-d="pour${i}">${L(i ? b("◀ เทไปโถซ้าย", "◀ Pour left") : b("เทไปโถขวา ▶", "Pour right ▶"))}</button><button data-d="empty${i}">${L(b("เททิ้ง", "Empty"))}</button></div>`).join("")}</div><p class="lead">${log || L(b(`ทำไปแล้ว ${moves} ครั้ง`, `Moves: ${moves}`))}</p>`,
        bind: (show, finish) => U.$$("[data-d]", el).forEach((x) => (x.onclick = () => {
          const i = +x.dataset.d.slice(-1), o = 1 - i, cap = [p, q], act = x.dataset.d.slice(0, -1);
          if (act === "fill") v[i] = cap[i]; else if (act === "empty") v[i] = 0; else { const k = Math.min(v[i], cap[o] - v[o]); v[i] -= k; v[o] += k; }
          moves++; MP.play("tap"); show();
          if (v.includes(goal)) return finish(true);
          if (moves % 8 === 0) api.explain(b(`ใบ้ให้: ${why.th}`, `Hint: ${why.en}`), false);
        })),
        hint: () => why, why: () => why,
      };
    });
  });

  /* ---------- Make the number (the challenge at the end of chapter 10) ---------- */
  MP.game("target", 10, "#d11f8a", "🎯", b("ปาเป้าสร้างจำนวน", "Hit the target"), b("แตะเลข เครื่องหมาย แล้วแตะเลข ให้ได้เป้าหมาย", "Tap a number, a sign, then a number to reach the target"), (el, api) => {
    const f = { "+": (x, y) => x + y, "−": (x, y) => (x >= y ? x - y : null), "×": (x, y) => x * y, "÷": (x, y) => (y && x % y === 0 ? x / y : null) }, SG = Object.keys(f);
    rounds(el, api, 5, () => {
      let cards, goal, way;
      rnd.until(() => {
        cards = rnd.sample([2, 3, 4, 5, 6, 7, 8, 9], 4); const [x, y, z] = cards, s1 = rnd.pick(SG), s2 = rnd.pick(SG), m = f[s1](x, y);
        goal = m === null ? null : f[s2](m, z); way = `(${x} ${s1} ${y}) ${s2} ${z}`; return goal;
      }, (g) => g !== null && g > 0 && g <= 60 && !cards.includes(g));
      let hand = cards.map((v) => ({ v, t: String(v) })), a = null, s = null, past = [];
      return {
        ask: b(`ทำให้ได้ ${goal}`, `Make ${goal}`), noCheck: true,
        html: () => `<div class="target">${goal}</div><div class="tiles">${hand.map((c, i) => `<button data-c="${i}" aria-pressed="${a === i}">${c.v}</button>`).join("")}</div><div class="tiles signs">${SG.map((x) => `<button data-s="${x}" aria-pressed="${s === x}">${x}</button>`).join("")}</div><div class="row">${U.btn(L(b("เริ่มใหม่", "Start again")), 'id="undo"', "ghost")}${U.btn(L(b("ดูวิธีทำ", "Show me")), 'id="tell"', "ghost")}</div>`,
        bind: (show, finish) => {
          U.$("#undo").onclick = () => { hand = cards.map((v) => ({ v, t: String(v) })); a = s = null; past = []; show(); };
          U.$("#tell").onclick = () => finish(false);
          U.$$("[data-s]", el).forEach((x) => (x.onclick = () => { s = x.dataset.s; MP.play("tap"); show(); }));
          U.$$("[data-c]", el).forEach((x) => (x.onclick = () => {
            const i = +x.dataset.c; MP.play("tap");
            if (a === null || s === null || a === i) { a = a === i ? null : i; return show(); }
            const p = hand[a], q = hand[i], v = f[s](p.v, q.v);
            if (v === null) return api.explain(s === "−" ? b(`${p.v} − ${q.v} ลบไม่ได้ ตัวตั้งต้องมากกว่า`, `${p.v} − ${q.v} does not work: the first number must be bigger`) : b(`${p.v} ÷ ${q.v} หารไม่ลงตัว`, `${p.v} ÷ ${q.v} does not divide exactly`), false);
            past.push(`${p.v} ${s} ${q.v} = ${v}`);
            hand = hand.filter((_, k) => k !== a && k !== i).concat({ v }); a = s = null; show();
            if (v === goal) finish(true); else api.explain(b(past.join(" , ")), null);
          }));
        },
        hint: () => b(`วิธีหนึ่งคือ ${way} = ${goal}`, `One way is ${way} = ${goal}`),
        why: () => b(`${past.join(" แล้ว ")} ได้เป้าหมาย ${goal}`, `${past.join(", then ")}. That hits ${goal}!`),
      };
    });
  });

  /* ---------- Picture graph ---------- */
  MP.game("graph", 11, "#1f8a5b", "🍦", b("วาดแผนภูมิไอศกรีม", "Ice cream graph"), b("ใส่รูปให้ตรงกับจำนวนที่ขายได้", "Add pictures to match how many were sold"), (el, api) => rounds(el, api, 5, (r) => {
    const per = [2, 5, 10, 5, 10][r], days = [b("จันทร์", "Mon"), b("อังคาร", "Tue"), b("พุธ", "Wed")], want = rnd.sample([1, 2, 3, 4, 5, 6, 7, 8], 3), have = [0, 0, 0];
    return {
      ask: b(`1 รูปแทน ${per} ถ้วย`, `Each picture stands for ${per} cups`),
      html: () => `<table class="plan">${days.map((d, i) => `<tr><th>${L(d)}<small>${L(b(`ขายได้ ${want[i] * per} ถ้วย`, `${want[i] * per} cups sold`))}</small></th><td>${"<i>🍨</i>".repeat(have[i])}</td><td><button data-g="-${i}" aria-label="−">−</button><button data-g="+${i}" aria-label="+">+</button></td></tr>`).join("")}</table>`,
      bind: (show) => U.$$("[data-g]", el).forEach((x) => (x.onclick = () => { const i = +x.dataset.g[1], v = have[i] + (x.dataset.g[0] === "+" ? 1 : -1); if (v < 0 || v > 9) return; have[i] = v; MP.play("tap"); show(); })),
      good: () => have.join() === want.join(),
      hint: () => { const i = have.findIndex((v, k) => v !== want[k]); return b(`วัน${days[i].th}มี ${have[i]} รูป แทน ${have[i]} × ${per} = ${have[i] * per} ถ้วย แต่ขายได้ ${want[i] * per} ถ้วย`, `${days[i].en} has ${have[i]} pictures, which is ${have[i]} × ${per} = ${have[i] * per} cups, but ${want[i] * per} were sold`); },
      why: () => b(days.map((d, i) => `${d.th} ${want[i] * per} ÷ ${per} = ${want[i]} รูป`).join(", "), days.map((d, i) => `${d.en}: ${want[i] * per} ÷ ${per} = ${want[i]}`).join(", ")),
    };
  }));
})();
