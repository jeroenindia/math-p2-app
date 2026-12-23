/*
 * explain.js — step-by-step explanations, worded the way the IPST book does
 * (หลักหน่วย, ทด, กระจาย, สูตรคูณ ...). Used by the exercises, the tests AND
 * the homework checker, so the child always sees the same method.
 *
 * Every function returns { ans, steps: [bilingual], art: () => html }.
 */
"use strict";

(function () {
  const { b, n, art: A } = MP;
  const X = {};
  MP.explain = X;

  const PLACE = [b("หลักหน่วย", "Ones"), b("หลักสิบ", "Tens"), b("หลักร้อย", "Hundreds"), b("หลักพัน", "Thousands")];
  const NEXT = [b("หลักสิบ", "tens"), b("หลักร้อย", "hundreds"), b("หลักพัน", "thousands")];
  const digit = (x, p) => Math.floor(x / 10 ** p) % 10;
  const len = (x) => String(x).length;

  /** Column addition of 2 or 3 numbers. */
  X.add = (list) => {
    const total = list.reduce((a, x) => a + x, 0);
    const width = Math.max(...list.map(len));
    const steps = [], notes = {};
    let carry = 0;
    for (let p = 0; p < width; p++) {
      const ds = list.filter((x) => p < len(x)).map((x) => digit(x, p));
      const sum = ds.reduce((a, d) => a + d, 0) + carry;
      const parts = ds.join(" + ") + (carry ? ` + ${carry}` : "");
      const withCarry = carry ? b(" (รวมที่ทดมา)", " (with the carry)") : b("");
      const isSum = ds.length + (carry ? 1 : 0) > 1;
      const show = isSum ? `${parts} = ${sum}` : `${sum}`;
      if (sum >= 10 && p < width - 1) {
        carry = Math.floor(sum / 10);
        notes[p + 1] = carry;
        steps.push(b(`${PLACE[p].th}: ${show}${withCarry.th} เขียน ${sum % 10} ทด ${carry} ไป${NEXT[p].th}`, `${PLACE[p].en}: ${show}${withCarry.en}. Write ${sum % 10}, carry ${carry} to the ${NEXT[p].en}`));
      } else {
        carry = 0;
        steps.push(b(`${PLACE[p].th}: ${show}${withCarry.th}`, `${PLACE[p].en}: ${show}${withCarry.en}`));
      }
    }
    steps.push(b(`ดังนั้น ${list.join(" + ")} = ${n(total)}`, `So ${list.join(" + ")} = ${n(total)}`));
    return { ans: total, steps, art: () => A.column(list, "+", total, notes) };
  };

  /** Column subtraction a − c, with regrouping (การกระจาย). */
  X.sub = (a, c) => {
    const width = len(a), top = Array.from({ length: width }, (_, p) => digit(a, p));
    const steps = [], notes = {}, struck = [];
    for (let p = 0; p < width; p++) {
      const d = p < len(c) ? digit(c, p) : 0;
      if (top[p] < d) {
        const had = top[p];
        let q = p + 1;
        while (top[q] === 0) q++;
        for (let k = q; k > p; k--) { top[k] -= 1; top[k - 1] += 10; notes[k] = top[k]; notes[k - 1] = top[k - 1]; struck.push(k, k - 1); }
        steps.push(q === p + 1
          ? b(`${PLACE[p].th}: ${had} น้อยกว่า ${d} ลบไม่ได้ กระจายจาก${NEXT[p].th}มา 1 เป็น ${top[p]} แล้ว ${top[p]} − ${d} = ${top[p] - d}`, `${PLACE[p].en}: ${had} is less than ${d}, so take 1 from the ${NEXT[p].en} to make ${top[p]}. Then ${top[p]} − ${d} = ${top[p] - d}`)
          : b(`${PLACE[p].th}: ${had} น้อยกว่า ${d} และ${NEXT[p].th}เป็น 0 จึงกระจายจาก${NEXT[q - 1].th}ต่อกันมา เป็น ${top[p]} แล้ว ${top[p]} − ${d} = ${top[p] - d}`, `${PLACE[p].en}: ${had} is less than ${d} and the ${NEXT[p].en} digit is 0, so regroup from the ${NEXT[q - 1].en} down to make ${top[p]}. Then ${top[p]} − ${d} = ${top[p] - d}`));
      } else if (p < len(c) || top[p] > 0) {
        steps.push(p < len(c)
          ? b(`${PLACE[p].th}: ${top[p]} − ${d} = ${top[p] - d}`, `${PLACE[p].en}: ${top[p]} − ${d} = ${top[p] - d}`)
          : b(`${PLACE[p].th}: เหลือ ${top[p]}`, `${PLACE[p].en}: ${top[p]} left`));
      }
      top[p] -= d;
    }
    steps.push(b(`ดังนั้น ${n(a)} − ${n(c)} = ${n(a - c)}`, `So ${n(a)} − ${n(c)} = ${n(a - c)}`));
    steps.push(b(`ตรวจคำตอบ: ${n(a - c)} + ${n(c)} = ${n(a)} ถูกต้อง`, `Check: ${n(a - c)} + ${n(c)} = ${n(a)}. Correct!`));
    return { ans: a - c, steps, art: () => A.column([a, c], "−", a - c, notes, struck) };
  };

  /** Multiplication. Times tables, tens, and one digit × two digits. */
  X.mul = (p, q) => {
    const ans = p * q;
    if (p === 0 || q === 0) return { ans, steps: [b(`จำนวนใดคูณกับ 0 ได้ 0 เสมอ ดังนั้น ${p} × ${q} = 0`, `Any number times 0 is 0. So ${p} × ${q} = 0`)], art: null };
    if (p === 1 || q === 1) return { ans, steps: [b(`จำนวนใดคูณกับ 1 ได้จำนวนนั้น ดังนั้น ${p} × ${q} = ${ans}`, `Any number times 1 stays the same. So ${p} × ${q} = ${ans}`)], art: null };
    const small = Math.min(p, q), big = Math.max(p, q);
    if (big < 10 || (small < 10 && big === 10)) {
      const row = Array.from({ length: q }, (_, i) => p * (i + 1));
      return {
        ans,
        steps: [
          b(`${p} × ${q} คือ ${p} กลุ่มของ ${q} เท่ากับ ${Array(p).fill(q).join(" + ")} = ${ans}`, `${p} × ${q} means ${p} groups of ${q}: ${Array(p).fill(q).join(" + ")} = ${ans}`),
          b(`หรือท่องสูตรคูณแม่ ${p}: ${row.join(", ")}`, `Or say the ${p} times table: ${row.join(", ")}`),
        ],
        art: ans <= 60 ? () => A.array(p, q) : null,
      };
    }
    if (small < 10 && big % 10 === 0 && big < 1000) {
      const t = big / 10;
      return { ans, steps: [b(`${big} คือ ${t} สิบ`, `${big} is ${t} tens`), b(`${small} × ${t} สิบ = ${small * t} สิบ`, `${small} × ${t} tens = ${small * t} tens`), b(`${small * t} สิบ คือ ${n(ans)} ดังนั้น ${p} × ${q} = ${n(ans)}`, `${small * t} tens is ${n(ans)}. So ${p} × ${q} = ${n(ans)}`)], art: null };
    }
    if (small < 10 && big < 100) {
      const u = big % 10, t = Math.floor(big / 10), first = small * u, carry = Math.floor(first / 10);
      const steps = [
        b(`หลักหน่วย: ${small} คูณ ${u} หน่วย ได้ ${first} ${carry ? `เขียน ${first % 10} ทด ${carry} ไปหลักสิบ` : "หน่วย"}`, `Ones: ${small} × ${u} = ${first}${carry ? `. Write ${first % 10}, carry ${carry} to the tens` : ""}`),
        b(`หลักสิบ: ${small} คูณ ${t} สิบ ได้ ${small * t} สิบ${carry ? ` รวมกับที่ทดอีก ${carry} สิบ เป็น ${small * t + carry} สิบ` : ""}`, `Tens: ${small} × ${t} tens = ${small * t} tens${carry ? `, plus the carried ${carry} makes ${small * t + carry} tens` : ""}`),
        b(`ดังนั้น ${p} × ${q} = ${n(ans)}`, `So ${p} × ${q} = ${n(ans)}`),
      ];
      return { ans, steps, art: () => A.column([big, small], "×", ans, carry ? { 1: carry } : {}) };
    }
    return { ans, steps: [b(`${p} × ${q} = ${n(ans)}`)], art: null };
  };

  /** Division with or without a remainder, using the times table. */
  X.div = (a, d) => {
    const q = Math.floor(a / d), r = a % d, steps = [];
    steps.push(b(`ใช้สูตรคูณแม่ ${d}: ${d} คูณอะไรได้ ${a}${r ? " หรือใกล้ที่สุดแต่ไม่เกิน" : ""}`, `Use the ${d} times table: ${d} times what makes ${a}${r ? ", or gets closest without going over" : ""}?`));
    if (r) {
      steps.push(b(`${d} × ${q} = ${d * q} แต่ ${d} × ${q + 1} = ${d * (q + 1)} ซึ่งเกิน ${a}`, `${d} × ${q} = ${d * q}, but ${d} × ${q + 1} = ${d * (q + 1)} is more than ${a}`));
      steps.push(b(`เหลือเศษ ${a} − ${d * q} = ${r}`, `Left over: ${a} − ${d * q} = ${r}`));
      steps.push(b(`ดังนั้น ${a} ÷ ${d} ได้ ${q} เศษ ${r} (เศษต้องน้อยกว่าตัวหาร)`, `So ${a} ÷ ${d} = ${q} remainder ${r} (the remainder is always less than ${d})`));
    } else {
      steps.push(b(`${d} × ${q} = ${a} ดังนั้น ${a} ÷ ${d} = ${q}`, `${d} × ${q} = ${a}, so ${a} ÷ ${d} = ${q}`));
    }
    return { ans: q, rem: r, steps, art: a <= 50 && q > 0 ? () => A.groups(q, d, "🔵", r) : null };
  };

  /** One calculation, chosen by its sign. */
  X.op = (a, sign, c) => ({ "+": () => X.add([a, c]), "−": () => X.sub(a, c), "×": () => X.mul(a, c), "÷": () => X.div(a, c) })[sign]();

  /** (a op b) op c, or a op (b op c) when right = true. Brackets first. */
  X.mixed = (a, s1, m, s2, c, right = false) => {
    const inner = right ? X.op(m, s2, c) : X.op(a, s1, m);
    const text = right ? `${a} ${s1} (${m} ${s2} ${c})` : `(${a} ${s1} ${m}) ${s2} ${c}`;
    const inText = right ? `${m} ${s2} ${c}` : `${a} ${s1} ${m}`;
    const rest = right ? `${a} ${s1} ${inner.ans}` : `${inner.ans} ${s2} ${c}`;
    const outer = right ? X.op(a, s1, inner.ans) : X.op(inner.ans, s2, c);
    return {
      ans: outer.ans, text,
      steps: [
        b(`ทำในวงเล็บก่อน: ${inText} = ${n(inner.ans)}`, `Work out the brackets first: ${inText} = ${n(inner.ans)}`),
        b(`แล้วทำต่อ: ${rest} = ${n(outer.ans)}`, `Then finish: ${rest} = ${n(outer.ans)}`),
        b(`ดังนั้น ${text} = ${n(outer.ans)}`, `So ${text} = ${n(outer.ans)}`),
      ],
      art: outer.art && ["+", "−"].includes(right ? s1 : s2) ? outer.art : inner.art,
    };
  };

  /** Missing number: finds □ in "a sign □ = c" or "□ sign a = c". */
  X.unknown = (left, sign, right, total) => {
    const known = left ?? right, hiddenFirst = left == null;
    let sum, why;
    if (sign === "+") { sum = [total, "−", known]; why = b("การบวกกับการลบเป็นของคู่กัน เอาผลบวกลบด้วยจำนวนที่รู้", "Adding and subtracting undo each other: take the known number from the total"); }
    else if (sign === "−" && hiddenFirst) { sum = [total, "+", known]; why = b("ตัวตั้งคือผลลบบวกกับตัวลบ", "The first number is the answer plus the number taken away"); }
    else if (sign === "−") { sum = [known, "−", total]; why = b("ตัวลบคือตัวตั้งลบด้วยผลลบ", "The number taken away is the first number minus the answer"); }
    else if (sign === "×") { sum = [total, "÷", known]; why = b(`คิดจากสูตรคูณแม่ ${known}: ${known} คูณอะไรได้ ${total}`, `Think of the ${known} times table: ${known} times what is ${total}?`); }
    else if (hiddenFirst) { sum = [total, "×", known]; why = b("ตัวตั้งคือผลหารคูณกับตัวหาร", "The first number is the answer times the divisor"); }
    else { sum = [known, "÷", total]; why = b(`คิดจากสูตรคูณ: ${total} คูณอะไรได้ ${known}`, `Think of the times table: ${total} times what is ${known}?`); }
    const inner = X.op(...sum), ans = inner.ans;
    const back = hiddenFirst ? `${ans} ${sign} ${right}` : `${left} ${sign} ${ans}`;
    return { ans, steps: [why, b(`${sum.join(" ")} = ${n(ans)}`), b(`ตรวจคำตอบ: ${back} = ${n(total)} ถูกต้อง`, `Check: ${back} = ${n(total)}. Correct!`)], art: ["+", "−"].includes(sum[1]) ? inner.art : null };
  };
})();
