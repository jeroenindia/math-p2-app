/* Chapters 1 and 2: numbers to 1,000; adding and subtracting. */
"use strict";

(function () {
  const { b, n, rnd, q: Q, art: A, explain: X } = MP;
  const list = (xs) => xs.map(n).join(", ");
  const SIGNS = [b(">"), b("<"), b("=")];
  const sign = (x, y) => (x > y ? SIGNS[0] : x < y ? SIGNS[1] : SIGNS[2]);

  /* ================= Chapter 1 ================= */

  MP.topic("c1count", "1.1–1.2", b("นับทีละ 2 ทีละ 5 ทีละ 10", "Counting in 2s, 5s and 10s"), [1], [2, 5, 10].map((k) => () => {
    const g = rnd.int(3, k === 2 ? 12 : k === 5 ? 8 : 5), left = rnd.chance(0.35) ? rnd.int(1, k - 1) : 0, t = Q.thing(), ans = g * k + left;
    return Q.num({
      ask: b(`นับทีละ ${k} มี${t.name.th}ทั้งหมดกี่${t.unit.th}`, `Count in ${k}s. How many ${t.name.en} are there?`),
      art: () => A.groups(g, k, t.pic, left), ans, unit: t.unit, wrong: [ans - k, ans + k, g + k],
      steps: [
        b(`นับทีละ ${k}: ${Array.from({ length: g }, (_, i) => (i + 1) * k).join(" ")}`, `Count in ${k}s: ${Array.from({ length: g }, (_, i) => (i + 1) * k).join(", ")}`),
        left ? b(`แล้วนับที่เหลืออีก ${left} ได้ ${g * k} + ${left} = ${ans}`, `Then add the ${left} left over: ${g * k} + ${left} = ${ans}`) : b(`มีทั้งหมด ${ans} ${t.unit.th}`, `There are ${ans} ${t.name.en}`),
      ],
    });
  }));

  const swap = (x) => { const s = String(x).padStart(3, "0"); return [+(s[0] + s[2] + s[1]), +(s[2] + s[1] + s[0]), +(s[1] + s[0] + s[2])]; };
  const hard = () => rnd.pick([rnd.int(101, 999), rnd.int(1, 9) * 100 + rnd.int(1, 9), rnd.int(1, 9) * 110, rnd.int(1, 9) * 100 + rnd.pick([11, 21, 31, 12, 20])]);
  const wordSteps = (x) => {
    const h = Math.floor(x / 100), t = Math.floor((x % 100) / 10), u = x % 10;
    return [b(`${h} อยู่ในหลักร้อย, ${t} อยู่ในหลักสิบ, ${u} อยู่ในหลักหน่วย`, `${h} is in the hundreds place, ${t} in the tens, ${u} in the ones`), b(`${x} อ่านว่า ${MP.thaiWords(x)} เขียนเลขไทยว่า ${MP.thaiDigits(x)}`, `${x} is read "${MP.englishWords(x)}" (Thai: ${MP.thaiWords(x)}, ${MP.thaiDigits(x)})`)];
  };

  MP.topic("c1read", "1.3–1.4", b("อ่านและเขียนจำนวนถึง 1,000", "Reading and writing numbers to 1,000"), [2, 3], [
    () => { const x = hard(); return Q.num({ ask: b("ภาพนี้แสดงจำนวนใด", "Which number do the blocks show?"), art: () => A.blocks(x), ans: x, wrong: swap(x), steps: [b("แผ่นใหญ่ 1 แผ่นคือ 100 แท่งยาว 1 แท่งคือ 10 ชิ้นเล็กคือ 1", "A big square is 100, a rod is 10, a small cube is 1"), b(`${Math.floor(x / 100)} ร้อย ${Math.floor((x % 100) / 10)} สิบ ${x % 10} หน่วย คือ ${x}`, `${Math.floor(x / 100)} hundreds, ${Math.floor((x % 100) / 10)} tens and ${x % 10} ones make ${x}`)], tag: x }); },
    () => { const x = hard(); return Q.num({ ask: b(`${MP.thaiDigits(x)} เขียนเป็นตัวเลขฮินดูอารบิกได้ตามข้อใด`, `Write the Thai number ${MP.thaiDigits(x)} in ordinary (Hindu-Arabic) digits`), ans: x, wrong: swap(x), steps: [b("เลขไทย ๐ ๑ ๒ ๓ ๔ ๕ ๖ ๗ ๘ ๙ คือ 0 1 2 3 4 5 6 7 8 9", "Thai digits ๐ ๑ ๒ ๓ ๔ ๕ ๖ ๗ ๘ ๙ are 0 1 2 3 4 5 6 7 8 9"), ...wordSteps(x)] }); },
    () => { const x = hard(); return Q.num({ ask: b(`“${MP.thaiWords(x)}” เขียนเป็นตัวเลขได้อย่างไร`, `Write “${MP.englishWords(x)}” in digits`), ans: x, wrong: [Math.floor(x / 100) * 1000 + (x % 100), ...swap(x)], steps: wordSteps(x) }); },
    () => { const x = hard(), w = (y) => b(MP.thaiWords(y), MP.englishWords(y)); return Q.pick({ ask: b(`${x} อ่านว่าอย่างไร`, `How do you read ${x}?`), ans: w(x), wrong: rnd.shuffle(swap(x).filter((y) => y !== x)).concat(x + 10, x > 100 ? x - 100 : x + 100).filter((y) => y > 0 && y < 1000).map(w), steps: wordSteps(x) }); },
    () => { const x = hard(); return Q.pick({ ask: b(`${x} เขียนเป็นตัวเลขไทยได้ตามข้อใด`, `Which shows ${x} in Thai digits?`), ans: b(MP.thaiDigits(x)), wrong: Q.near(x, swap(x)).map((y) => b(MP.thaiDigits(y))), steps: wordSteps(x) }); },
  ]);

  const PLACES = [b("หลักร้อย", "hundreds"), b("หลักสิบ", "tens"), b("หลักหน่วย", "ones")];
  const parts = (x) => [Math.floor(x / 100) * 100, Math.floor((x % 100) / 10) * 10, x % 10];
  const spread = (p) => b(p.join(" + "));
  MP.topic("c1place", "1.5", b("หลักและค่าของเลขโดด รูปกระจาย", "Place value and expanded form"), [4], [
    () => { const x = rnd.until(() => rnd.int(111, 987), (v) => new Set(String(v)).size === 3 && !String(v).includes("0")), i = rnd.int(0, 2), d = +String(x)[i], v = d * [100, 10, 1][i]; return Q.num({ ask: b(`ตัวเลข ${d} ใน ${x} มีค่าเท่าใด`, `What is the digit ${d} worth in ${x}?`), art: () => A.placeTable(x, i), ans: v, wrong: [d, d * 10, d * 100], steps: [b(`${d} อยู่ใน${PLACES[i].th}`, `${d} is in the ${PLACES[i].en} place`), b(`จึงมีค่า ${v}`, `So it is worth ${v}`)], exArt: () => A.placeTable(x, i) }); },
    () => { const x = hard(), p = parts(x), d = String(x).split("").map(Number); return Q.pick({ ask: b(`${x} เขียนในรูปกระจายได้ตามข้อใด`, `Which is ${x} in expanded form?`), ans: spread(p), wrong: [[p[0], d[2] * 10, d[1]], d, [p[0], d[1], d[2]], [p[0] + 100, p[1], p[2]], [p[0], p[1] + 10, p[2]]].map(spread), steps: [b(`${x} มี ${d[0]} ร้อย ${d[1]} สิบ ${d[2]} หน่วย`, `${x} has ${d[0]} hundreds, ${d[1]} tens and ${d[2]} ones`), b(`${x} = ${p.join(" + ")}`)], exArt: () => A.blocks(x) }); },
    () => { const x = hard(), p = parts(x); return Q.num({ ask: b(`${p.join(" + ")} คือจำนวนใด`, `Which number is ${p.join(" + ")}?`), ans: x, wrong: swap(x), steps: [b(`หลักร้อยคือ ${p[0] / 100} หลักสิบคือ ${p[1] / 10} หลักหน่วยคือ ${p[2]}`, `Hundreds: ${p[0] / 100}, tens: ${p[1] / 10}, ones: ${p[2]}`), b(`ได้ ${x}`, `That makes ${x}`)], exArt: () => A.placeTable(x) }); },
    () => { const x = hard(), d = String(x).split(""), o = rnd.shuffle([0, 1, 2]); return Q.num({ ask: b(o.map((i) => `${d[i]} อยู่ใน${PLACES[i].th}`).join(" ") + " คือจำนวนใด", o.map((i) => `${d[i]} is in the ${PLACES[i].en} place`).join(", ") + ". What is the number?"), ans: x, wrong: [+o.map((i) => d[i]).join(""), ...swap(x)], steps: [b("เรียงจากหลักร้อย หลักสิบ แล้วหลักหน่วย ไม่ใช่ตามลำดับที่โจทย์บอก", "Put them in the order hundreds, tens, ones, not in the order of the sentence"), b(`ได้ ${x}`, `That makes ${x}`)], exArt: () => A.placeTable(x) }); },
  ]);

  /** Why x is more or less than y, comparing the places from the left. */
  const why = (x, y) => {
    if (String(x).length !== String(y).length) { const [big, small] = x > y ? [x, y] : [y, x]; return b(`${n(big)} มี ${String(big).length} หลัก แต่ ${n(small)} มี ${String(small).length} หลัก จำนวนที่มีหลักมากกว่าจะมากกว่า`, `${n(big)} has ${String(big).length} digits and ${n(small)} has ${String(small).length}. The number with more digits is bigger`); }
    const i = [...String(x)].findIndex((c, k) => c !== String(y)[k]);
    if (i < 0) return b("ทุกหลักเท่ากัน จำนวนจึงเท่ากัน", "Every digit is the same, so the numbers are equal");
    const name = PLACES[3 - String(x).length + i];
    return b(`เทียบจากหลักซ้ายสุด: ${i ? "หลักก่อนหน้าเท่ากัน " : ""}ดูที่${name.th} ${String(x)[i]} กับ ${String(y)[i]}`, `Compare from the left: ${i ? "the digits before are the same, so " : ""}look at the ${name.en}: ${String(x)[i]} and ${String(y)[i]}`);
  };
  const closePair = () => { const x = rnd.int(100, 990); return rnd.pick([[x, rnd.int(100, 999)], [x, Math.floor(x / 100) * 100 + rnd.int(0, 99)], [x, Math.floor(x / 10) * 10 + rnd.int(0, 9)], [x, rnd.int(11, 99)], [rnd.int(11, 99), x]]); };
  MP.topic("c1compare", "1.6–1.7", b("เปรียบเทียบจำนวน > < =", "Comparing numbers > < ="), [5, 6], [
    () => { const [x, y] = closePair(); return Q.pick({ ask: b(`เครื่องหมายใดเติมใน □ ได้ถูกต้อง   ${x} □ ${y}`, `Which sign goes in the box?   ${x} □ ${y}`), ans: sign(x, y), wrong: SIGNS, keep: SIGNS, steps: [why(x, y), b(`ดังนั้น ${x} ${sign(x, y).th} ${y} (ปากกว้างหันไปหาจำนวนที่มากกว่า)`, `So ${x} ${sign(x, y).th} ${y} (the open mouth faces the bigger number)`)] }); },
    () => { const base = rnd.int(1, 8) * 100, xs = rnd.until(() => [0, 1, 2, 3].map(() => base + rnd.int(1, 199)).slice(0, MP.mode === "practice" ? 4 : 3), (v) => new Set(v).size === v.length), most = rnd.chance(0.5), ans = Math[most ? "max" : "min"](...xs); return Q.pick({ ask: b(`จำนวนใด${most ? "มาก" : "น้อย"}ที่สุด`, `Which number is the ${most ? "greatest" : "smallest"}?`), ans: b(n(ans)), wrong: xs.map((x) => b(n(x))), steps: [b("เทียบหลักร้อยก่อน ถ้าเท่ากันดูหลักสิบ แล้วดูหลักหน่วย", "Compare the hundreds first, then the tens, then the ones"), b(`เรียงจากน้อยไปมาก: ${list([...xs].sort((p, q) => p - q))} จึงตอบ ${ans}`, `From smallest to greatest: ${list([...xs].sort((p, q) => p - q))}. The answer is ${ans}`)] }); },
    () => { const good = rnd.until(closePair, ([x, y]) => x !== y), bads = [closePair(), closePair(), closePair()].filter(([x, y]) => x !== y); while (bads.length < 3) bads.push([rnd.int(100, 499), rnd.int(500, 999)]); return Q.pick({ ask: b("ข้อใดถูกต้อง", "Which one is true?"), ans: b(`${good[0]} ${sign(...good).th} ${good[1]}`), wrong: bads.map(([x, y]) => b(`${x} ${x > y ? "<" : ">"} ${y}`)), steps: [why(...good), b(`${good[0]} ${sign(...good).th} ${good[1]} ถูกต้อง ข้ออื่นใส่เครื่องหมายกลับด้าน`, `${good[0]} ${sign(...good).th} ${good[1]} is true. In the others the sign points the wrong way`)] }); },
  ]);

  const orderQ = () => {
    const h = rnd.int(1, 8) * 100, xs = rnd.until(() => [h + rnd.int(1, 99), h + rnd.int(1, 99), rnd.int(100, 999), rnd.int(100, 999)], (v) => new Set(v).size === 4), up = rnd.chance(0.5);
    const right = [...xs].sort((x, y) => (up ? x - y : y - x));
    while (xs.join() === right.join()) xs.push(xs.shift()); // never show them already in order
    const ask = b(`เรียงลำดับจำนวนจาก${up ? "น้อยไปมาก" : "มากไปน้อย"}`, `Put the numbers in order from ${up ? "smallest to greatest" : "greatest to smallest"}`);
    const steps = [b("เทียบหลักร้อยก่อน ถ้าหลักร้อยเท่ากันให้เทียบหลักสิบ แล้วหลักหน่วย", "Compare the hundreds first. If they are the same, compare the tens, then the ones"), b(`เรียงได้ ${list(right)}`, `The order is ${list(right)}`)];
    if (MP.mode === "practice" && rnd.chance(0.7)) return { kind: "order", ask, items: xs, answer: right, steps };
    const other = [right[0], right[2], right[1], right[3]];
    return Q.pick({ ask: b(`${ask.th}: ${list(xs)}`, `${ask.en}: ${list(xs)}`), ans: b(list(right)), wrong: [[...right].reverse(), other, [right[1], right[0], right[2], right[3]]].map((v) => b(list(v))), steps });
  };
  MP.topic("c1order", "1.8–1.9", b("เรียงลำดับจำนวน", "Putting numbers in order"), [7, 8], [orderQ]);

  const parity = (x) => (x % 2 ? b("จำนวนคี่", "odd") : b("จำนวนคู่", "even"));
  const evenRule = b("จำนวนคู่ลงท้ายด้วย 0 2 4 6 8 จำนวนคี่ลงท้ายด้วย 1 3 5 7 9", "Even numbers end in 0, 2, 4, 6, 8. Odd numbers end in 1, 3, 5, 7, 9");
  MP.topic("c1even", "1.10", b("จำนวนคู่ จำนวนคี่", "Even and odd numbers"), [9], [
    () => { const even = rnd.chance(0.5), draw = (e) => rnd.int(5, 499) * 2 + (e ? 0 : 1), ans = draw(even); return Q.pick({ ask: b(`จำนวนใดเป็น${even ? "จำนวนคู่" : "จำนวนคี่"}`, `Which number is ${even ? "even" : "odd"}?`), ans: b(n(ans)), wrong: [draw(!even), draw(!even), draw(!even), draw(!even)].map((x) => b(n(x))), steps: [evenRule, b(`${ans} ลงท้ายด้วย ${ans % 10} จึงเป็น${parity(ans).th}`, `${ans} ends in ${ans % 10}, so it is ${parity(ans).en}`)] }); },
    () => { const x = rnd.int(7, 20), t = Q.thing(), keep = [b("จำนวนคู่", "even"), b("จำนวนคี่", "odd")]; return Q.pick({ ask: b(`มี${t.name.th} ${x} ${t.unit.th} จำนวนนี้เป็นจำนวนคู่หรือจำนวนคี่`, `There are ${x} ${t.name.en}. Is this number even or odd?`), art: () => A.groups(Math.floor(x / 2), 2, t.pic, x % 2), ans: parity(x), wrong: keep, keep, steps: [b(`จับคู่ทีละ 2 ${x % 2 ? "เหลือเศษ 1" : "หมดพอดี ไม่เหลือเศษ"}`, `Put them in pairs: ${x % 2 ? "one is left over" : "none are left over"}`), b(`ดังนั้น ${x} เป็น${parity(x).th}`, `So ${x} is ${parity(x).en}`)] }); },
    () => { const even = rnd.chance(0.5), xs = rnd.until(() => Array.from({ length: 6 }, () => rnd.int(10, 99)), (v) => new Set(v).size === 6), hit = xs.filter((x) => (x % 2 === 0) === even); return Q.num({ ask: b(`มี${even ? "จำนวนคู่" : "จำนวนคี่"}กี่จำนวน: ${xs.join(", ")}`, `How many of these numbers are ${even ? "even" : "odd"}: ${xs.join(", ")}?`), ans: hit.length, unit: b("จำนวน", "numbers"), wrong: [6 - hit.length], steps: [evenRule, hit.length ? b(`${even ? "จำนวนคู่" : "จำนวนคี่"}คือ ${hit.join(", ")} มี ${hit.length} จำนวน`, `The ${even ? "even" : "odd"} numbers are ${hit.join(", ")}: ${hit.length} in all`) : b("ไม่มีเลย จึงตอบ 0", "There are none, so the answer is 0")] }); },
  ]);

  const pattern = (k) => { const up = rnd.chance(0.5), len = 5, a = k === 100 ? rnd.int(0, 9) * 10 + rnd.int(0, 9) + (up ? rnd.int(0, 4) : rnd.int(5, 9)) * 100 : (k === 2 ? rnd.int(30, 960) : rnd.int(8, 180) * 5 + rnd.pick([0, 0, 2])); return { up, k, xs: Array.from({ length: len }, (_, i) => a + (up ? 1 : -1) * k * i) }; };
  const rule = (p) => b(`${p.up ? "เพิ่มขึ้น" : "ลดลง"}ทีละ ${p.k}`, `goes ${p.up ? "up" : "down"} by ${p.k}`);
  MP.topic("c1pattern", "1.11–1.13", b("แบบรูปเพิ่มขึ้น ลดลง ทีละ 2 5 100", "Patterns going up or down by 2, 5, 100"), [10, 11, 12], [
    ...[2, 5, 100].map((k) => () => { const p = pattern(k), i = rnd.int(1, 4), ans = p.xs[i], s = p.up ? "+" : "−"; return Q.num({ ask: b("จำนวนใดหายไปจากแบบรูป", "Which number is missing from the pattern?"), tag: p.xs.join(), art: () => A.numberRow(p.xs.map((x, j) => (j === i ? null : x))), ans, wrong: [ans + 1, ans - 1, ans + 10, ans + k], steps: [b(`ดูจำนวนที่อยู่ติดกัน แบบรูปนี้${rule(p).th}`, `Look at numbers next to each other: the pattern ${rule(p).en}`), b(`${p.xs[i - 1]} ${s} ${k} = ${ans}`)], exArt: () => A.numberRow(p.xs, `${s}${k}`) }); }),
    () => { const p = pattern(rnd.pick([2, 5, 100])), all = [2, 5, 10, 100].flatMap((k) => [{ up: true, k }, { up: false, k }]).map(rule); return Q.pick({ ask: b(`${p.xs.join("  ")}  เป็นแบบรูปอย่างไร`, `${p.xs.join(", ")}: what is the rule?`), ans: rule(p), wrong: [rule({ ...p, up: !p.up }), ...rnd.shuffle(all)], steps: [b(`${p.xs[0]} กับ ${p.xs[1]} ต่างกัน ${p.k} และจำนวน${p.up ? "มากขึ้น" : "น้อยลง"}`, `${p.xs[0]} and ${p.xs[1]} are ${p.k} apart, and the numbers get ${p.up ? "bigger" : "smaller"}`), b(`แบบรูปนี้${rule(p).th}`, `The pattern ${rule(p).en}`)], exArt: () => A.numberRow(p.xs, `${p.up ? "+" : "−"}${p.k}`) }); },
  ]);

  /* ================= Chapter 2 ================= */

  const calcQ = (text, calc, wrong) => Q.num({ ask: b(`${text} = □`), ans: calc.ans, wrong, steps: calc.steps, exArt: calc.art });
  /** Common mistakes: forgetting the carry, or always taking small from big. */
  const noCarry = (x, y) => +String(x).padStart(3, "0").split("").map((d, i) => (+d + +String(y).padStart(3, "0")[i]) % 10).join("");
  const lazySub = (x, y) => +String(x).padStart(3, "0").split("").map((d, i) => Math.abs(d - String(y).padStart(3, "0")[i])).join("");

  MP.topic("c2add", "2.1–2.5", b("การบวกจำนวนไม่เกิน 1,000", "Adding numbers up to 1,000"), [13, 14, 15, 16], [
    () => { const [x, y] = rnd.until(() => [rnd.int(101, 899), rnd.int(101, 899)], ([p, q]) => p + q < 1000 && noCarry(p, q) === p + q); return calcQ(`${x} + ${y}`, X.add([x, y]), [x + y + 100]); },
    () => { const [x, y] = rnd.until(() => [rnd.int(101, 899), rnd.int(101, 899)], ([p, q]) => p + q <= 1000 && noCarry(p, q) !== p + q); return calcQ(`${x} + ${y}`, X.add([x, y]), [noCarry(x, y), x + y - 10]); },
    () => { const x = rnd.int(125, 899), y = rnd.int(15, 99); return calcQ(`${x} + ${y}`, X.add([x, y]), [noCarry(x, y), x + y + 10]); },
  ]);
  MP.topic("c2add3", "2.6–2.7", b("การบวกสามจำนวน", "Adding three numbers"), [16], [
    () => { const u = rnd.int(1, 9), x = rnd.int(1, 8) * 10 + u, z = rnd.int(1, 8) * 10 + 10 - u, y = rnd.int(11, 89), sum = x + z; return Q.num({ ask: b(`${x} + ${y} + ${z} = □`), ans: sum + y, wrong: [sum + y - 10], steps: [b(`จับคู่จำนวนที่บวกกันง่ายก่อน: ${x} + ${z} = ${sum}`, `Pair the easy numbers first: ${x} + ${z} = ${sum}`), b(`แล้วบวกอีกจำนวน: ${sum} + ${y} = ${sum + y}`, `Then add the other number: ${sum} + ${y} = ${sum + y}`)] }); },
    () => { const v = rnd.until(() => [rnd.int(100, 500), rnd.int(20, 400), rnd.int(20, 400)], (w) => w[0] + w[1] + w[2] <= 1000), c = X.add(v); return calcQ(v.join(" + "), c, [c.ans - 10, c.ans - 100]); },
  ]);
  MP.topic("c2sub", "2.8–2.12", b("การลบจำนวนไม่เกิน 1,000", "Subtracting numbers up to 1,000"), [17, 18, 19, 20], [
    () => { const [x, y] = rnd.until(() => [rnd.int(211, 999), rnd.int(101, 899)], ([p, q]) => p - q > 20 && lazySub(p, q) === p - q); return calcQ(`${x} − ${y}`, X.sub(x, y), [x - y + 100]); },
    () => { const [x, y] = rnd.until(() => [rnd.int(211, 999), rnd.int(12, 899)], ([p, q]) => p - q > 20 && lazySub(p, q) !== p - q); return calcQ(`${x} − ${y}`, X.sub(x, y), [lazySub(x, y), x - y + 10]); },
    () => { const x = rnd.pick([rnd.int(2, 9) * 100, rnd.int(2, 9) * 100 + rnd.int(1, 8), 1000]), y = rnd.int(101, x - 25); return calcQ(`${n(x)} − ${y}`, X.sub(x, y), [x - y + 10, x - y + 100]); },
  ]);
  MP.topic("c2sub3", "2.13", b("การลบสามจำนวน", "Subtracting two numbers in a row"), [20], [
    () => { const [x, y, z] = rnd.until(() => [rnd.int(300, 1000), rnd.int(50, 450), rnd.int(20, 400)], ([p, q, r]) => p - q - r > 15), first = X.sub(x, y), last = X.sub(first.ans, z); return Q.num({ ask: b(`${n(x)} − ${y} − ${z} = □`), ans: last.ans, wrong: [x - y, x - y + z, last.ans + 100], steps: [b(`ลบทีละจำนวนจากซ้ายไปขวา: ${n(x)} − ${y} = ${first.ans}`, `Take away one number at a time: ${n(x)} − ${y} = ${first.ans}`), b(`แล้วลบอีกครั้ง: ${first.ans} − ${z} = ${last.ans}`, `Then take away again: ${first.ans} − ${z} = ${last.ans}`)], exArt: last.art }); },
  ]);
  MP.topic("c2rel", "2.14–2.15", b("ความสัมพันธ์ของบวกกับลบ หาค่า □", "Adding and subtracting are partners: find □"), [21, 22], [
    () => { const x = rnd.int(120, 600), y = rnd.int(105, 390), first = rnd.chance(0.5), k = first ? y : x, c = X.unknown(first ? null : x, "+", first ? y : null, x + y); return Q.num({ ask: b(first ? `□ + ${k} = ${x + y}` : `${k} + □ = ${x + y}`), ans: c.ans, wrong: [x + y + k, c.ans + 10], steps: c.steps, exArt: c.art }); },
    () => { const x = rnd.int(120, 500), y = rnd.int(105, 390), first = rnd.chance(0.5), c = first ? X.unknown(null, "−", y, x) : X.unknown(x + y, "−", null, x); return Q.num({ ask: b(first ? `□ − ${y} = ${x}` : `${x + y} − □ = ${x}`), ans: c.ans, wrong: [first ? Math.abs(x - y) : x + y + x, c.ans + 100], steps: c.steps, exArt: c.art }); },
    () => { const x = rnd.int(120, 500), y = rnd.until(() => rnd.int(105, 390), (v) => v !== x), s = x + y; return Q.num({ ask: b(`ถ้า ${x} + ${y} = ${s} แล้ว ${s} − ${y} = □`, `If ${x} + ${y} = ${s}, then ${s} − ${y} = □`), ans: x, wrong: [y, s], steps: [b("ผลบวกลบด้วยจำนวนหนึ่ง จะเหลืออีกจำนวนหนึ่ง ไม่ต้องคำนวณใหม่", "Take one number from the sum and the other one is left. No new sum is needed"), b(`${s} − ${y} = ${x}`)], exArt: () => A.bars([{ v: x, t: x }, { v: y, t: y }], s) }); },
  ]);

  const BAHT = b("บาท", "baht");
  const nums2 = (lo, hi, max = 1000) => rnd.until(() => [rnd.int(lo, hi), rnd.int(lo, hi)], ([x, y]) => x + y <= max && x !== y);
  MP.topic("c2word", "2.16–2.21", b("โจทย์ปัญหาการบวก การลบ", "Word problems: adding and subtracting"), [23, 24, 25], [
    () => { const [x, y] = nums2(110, 520), t = Q.thing(), who = Q.adult(); return Q.story({ told: b(`${who.th}มี${t.name.th} ${x} ${t.unit.th} ซื้อมาเพิ่มอีก ${y} ${t.unit.th}`, `${who.en} has ${x} ${t.name.en} and buys ${y} more.`), ask: b(`${who.th}มี${t.name.th}ทั้งหมดกี่${t.unit.th}`, `How many ${t.name.en} are there altogether?`), calc: X.add([x, y]), text: `${x} + ${y}`, nums: [x, y], unit: t.unit, wrong: [noCarry(x, y), Math.abs(x - y)] }); },
    () => { const [x, y] = rnd.until(() => [rnd.int(250, 980), rnd.int(110, 600)], ([p, q]) => p - q > 30); return Q.story({ told: b(`ร้านค้ามีไข่ไก่ ${x} ฟอง ขายไป ${y} ฟอง`, `A shop has ${x} eggs and sells ${y} of them.`), ask: b("เหลือไข่ไก่กี่ฟอง", "How many eggs are left?"), calc: X.sub(x, y), text: `${x} − ${y}`, nums: [x, y], unit: b("ฟอง", "eggs"), wrong: [lazySub(x, y), x + y] }); },
    () => { const [x, y] = rnd.until(() => [rnd.int(250, 980), rnd.int(110, 700)], ([p, q]) => p - q > 30), [p, q] = Q.kids(2); return Q.story({ told: b(`${p.th}มีเงิน ${x} บาท ${q.th}มีเงิน ${y} บาท`, `${p.en} has ${x} baht. ${q.en} has ${y} baht.`), ask: b(`${p.th}มีเงินมากกว่า${q.th}กี่บาท`, `How much more money does ${p.en} have than ${q.en}?`), calc: X.sub(x, y), text: `${x} − ${y}`, nums: [x, y], unit: BAHT, wrong: [x + y, lazySub(x, y)] }); },
    () => { const [x, y] = nums2(110, 480); return Q.story({ told: b(`สวนแห่งหนึ่งปลูกเงาะ ${x} ต้น ปลูกเงาะน้อยกว่าทุเรียน ${y} ต้น`, `An orchard has ${x} rambutan trees. That is ${y} fewer than its durian trees.`), ask: b("สวนนี้ปลูกทุเรียนกี่ต้น", "How many durian trees are there?"), calc: X.add([x, y]), text: `${x} + ${y}`, nums: [x, y], unit: b("ต้น", "trees"), wrong: [Math.abs(x - y), noCarry(x, y)] }); },
    () => { const goal = rnd.int(4, 10) * 100, x = rnd.int(120, goal - 60), who = rnd.pick(Q.KIDS); return Q.story({ told: b(`${who.th}มีเงิน ${x} บาท อยากซื้อของเล่นราคา ${n(goal)} บาท`, `${who.en} has ${x} baht and wants a toy that costs ${n(goal)} baht.`), ask: b("ต้องเก็บเงินเพิ่มอีกกี่บาท", "How many more baht are needed?"), calc: X.sub(goal, x), text: `${n(goal)} − ${x}`, nums: [goal, x], unit: BAHT, wrong: [goal - x + 10, goal + x <= 1000 ? goal + x : goal - x + 100] }); },
    () => { const [x, y] = rnd.until(() => [rnd.int(250, 900), rnd.int(110, 700)], ([p, q]) => p - q > 30), who = rnd.pick(Q.KIDS); return Q.story({ told: b(`${who.th}มีเงิน ${x} บาท ซื้อหนังสือแล้วเหลือเงิน ${y} บาท`, `${who.en} had ${x} baht. After buying a book, ${y} baht is left.`), ask: b("หนังสือราคากี่บาท", "How much was the book?"), calc: X.sub(x, y), text: `${x} − ${y}`, nums: [x, y], unit: BAHT, wrong: [x + y, x - y + 10] }); },
  ]);
})();
