/* Chapters 3, 4 and 5: length, weight, multiplication. */
"use strict";

(function () {
  const { b, n, rnd, q: Q, art: A, explain: X } = MP;
  const SIGNS = [b(">"), b("<"), b("=")];
  const signOf = (x, y) => (x > y ? SIGNS[0] : x < y ? SIGNS[1] : SIGNS[2]);

  /* ---------- Two-unit sums: metres + centimetres, kilograms + khit, kilograms + grams ---------- */

  const UNITS = {
    m: { per: 100, big: b("เมตร", "m"), small: b("เซนติเมตร", "cm") },
    kh: { per: 10, big: b("กิโลกรัม", "kg"), small: b("ขีด", "khit") },
    g: { per: 1000, big: b("กิโลกรัม", "kg"), small: b("กรัม", "g") },
  };
  const split = (total, U) => [Math.floor(total / U.per), total % U.per];
  const say = (total, U) => { const [B, s] = split(total, U); const f = (l) => [B || !s ? `${n(B)} ${U.big[l]}` : "", s ? `${s} ${U.small[l]}` : ""].filter(Boolean).join(" "); return b(f("th"), f("en")); };
  const pairQ = (total, U, rest) => { const [B, s] = split(total, U); return Q.pair({ vals: [B, s], units: [{ post: U.big }, { post: U.small }], wrong: [[B, (s + U.per / 10) % U.per], [B + 1, s], [Math.max(B - 1, 0), s], [B, (s + U.per / 2) % U.per], [B + 2, s]], ...rest }); };

  /** Steps for adding / subtracting two amounts given in the small unit. */
  const addSteps = (x, y, U) => {
    const [B1, s1] = split(x, U), [B2, s2] = split(y, U), s = s1 + s2, B = B1 + B2, sum = say(x + y, U);
    const steps = [b(`บวก${U.small.th}กับ${U.small.th}: ${s1} + ${s2} = ${n(s)} ${U.small.th}`, `Add the ${U.small.en}: ${s1} + ${s2} = ${n(s)} ${U.small.en}`), b(`บวก${U.big.th}กับ${U.big.th}: ${B1} + ${B2} = ${B} ${U.big.th}`, `Add the ${U.big.en}: ${B1} + ${B2} = ${B} ${U.big.en}`)];
    if (s >= U.per) steps.push(b(`${n(s)} ${U.small.th} คือ ${say(s, U).th} จึงรวมเป็น ${sum.th}`, `${n(s)} ${U.small.en} is ${say(s, U).en}, so the total is ${sum.en}`));
    else steps.push(b(`รวมเป็น ${sum.th}`, `The total is ${sum.en}`));
    return steps;
  };
  const subSteps = (x, y, U) => {
    const [B1, s1] = split(x, U), [B2, s2] = split(y, U), borrow = s1 < s2, S = borrow ? s1 + U.per : s1, B = borrow ? B1 - 1 : B1, d = say(x - y, U);
    return [
      ...(borrow ? [b(`${s1} ${U.small.th} น้อยกว่า ${s2} ${U.small.th} จึงเปลี่ยน 1 ${U.big.th} เป็น ${n(U.per)} ${U.small.th} ได้ ${n(S)} ${U.small.th}`, `${s1} ${U.small.en} is less than ${s2} ${U.small.en}, so change 1 ${U.big.en} into ${n(U.per)} ${U.small.en}. Now there are ${n(S)} ${U.small.en}`)] : []),
      b(`ลบ${U.small.th}: ${n(S)} − ${s2} = ${S - s2} ${U.small.th}`, `Subtract the ${U.small.en}: ${n(S)} − ${s2} = ${S - s2} ${U.small.en}`),
      b(`ลบ${U.big.th}: ${B} − ${B2} = ${B - B2} ${U.big.th}`, `Subtract the ${U.big.en}: ${B} − ${B2} = ${B - B2} ${U.big.en}`),
      b(`ได้ ${d.th}`, `The answer is ${d.en}`),
    ];
  };
  /** Bare sum in two units. draw() gives an amount in small units. */
  const twoUnitSum = (U, draw) => [
    () => { const [x, y] = rnd.until(() => [draw(), draw()], ([p, q]) => (p + q) % U.per), s = pairQ(x + y, U, { ask: b(`${say(x, U).th} รวมกับ ${say(y, U).th} เท่ากับเท่าไร`, `${say(x, U).en} and ${say(y, U).en} together make how much?`), steps: addSteps(x, y, U) }); return s; },
    () => { const [x, y] = rnd.until(() => [draw(), draw()], ([p, q]) => p - q >= U.per / 10 && (p - q) % U.per); return pairQ(x - y, U, { ask: b(`${say(x, U).th} มากกว่า ${say(y, U).th} อยู่เท่าไร`, `How much more is ${say(x, U).en} than ${say(y, U).en}?`), steps: subSteps(x, y, U) }); },
  ];
  /** Two-unit story explained in the book's order. */
  const twoUnitStory = (U, told, ask, x, op, y, art) => {
    const ans = op === "+" ? x + y : x - y, steps = [b(`โจทย์ถาม: ${ask.th}`, `The question asks: ${ask.en}`), b(op === "+" ? "ใช้วิธีบวก หน่วยเดียวกันบวกกัน" : "ใช้วิธีลบ หน่วยเดียวกันลบกัน", op === "+" ? "Add. Put the same units together" : "Subtract. Keep the same units together"), ...(op === "+" ? addSteps : subSteps)(x, y, U)];
    return pairQ(ans, U, { ask: b(`${told.th} ${ask.th}`, `${told.en} ${ask.en}`), art, steps });
  };

  /* ================= Chapter 3: length ================= */

  const CM = b("เซนติเมตร", "cm");
  const cmDraw = () => rnd.int(1, 9) * 100 + rnd.int(1, 19) * 5;

  MP.topic("c3measure", "3.1–3.2", b("วัดความยาวเป็นเมตรและเซนติเมตร", "Measuring in metres and centimetres"), [26], [
    () => { const len = rnd.int(3, 10), from = rnd.pick([0, rnd.int(1, 4)]), c = rnd.pick(A.COLORS); return Q.num({ ask: b("ริบบิ้นยาวกี่เซนติเมตร", "How many centimetres long is the ribbon?"), tag: `${from}-${len}`, art: () => A.ruler(from, from + len, c), ans: len, unit: CM, wrong: [from + len, len + 1], steps: from ? [b(`ริบบิ้นเริ่มที่ ${from} ไม่ใช่ 0 และจบที่ ${from + len}`, `The ribbon starts at ${from}, not at 0, and ends at ${from + len}`), b(`ยาว ${from + len} − ${from} = ${len} เซนติเมตร`, `Its length is ${from + len} − ${from} = ${len} cm`)] : [b("ปลายข้างหนึ่งอยู่ที่ 0", "One end is at 0"), b(`อีกข้างอยู่ที่ ${len} จึงยาว ${len} เซนติเมตร`, `The other end is at ${len}, so it is ${len} cm long`)] }); },
    () => { const items = [["✏️", "ความยาวของดินสอ", "the length of a pencil", 0], ["🎋", "ความสูงของต้นไผ่", "the height of a bamboo plant", 1], ["🚌", "ความยาวของรถบัส", "the length of a bus", 1], ["🥄", "ความยาวของช้อน", "the length of a spoon", 0], ["📕", "ความกว้างของหนังสือ", "the width of a book", 0], ["🏠", "ความสูงของบ้าน", "the height of a house", 1]], it = rnd.pick(items), keep = [b("เซนติเมตร", "centimetres"), b("เมตร", "metres"), b("กิโลกรัม", "kilograms")]; return Q.pick({ ask: b(`ควรใช้หน่วยใดบอก${it[1]}`, `Which unit is best for ${it[2]}?`), art: () => `<div class="bigpic">${it[0]}</div>`, ans: keep[it[3]], wrong: keep, keep, steps: [it[3] ? b("ของที่ยาวหรือสูงมากใช้หน่วยเมตร", "Use metres for things that are long or tall") : b("ของที่สั้นใช้หน่วยเซนติเมตร", "Use centimetres for short things"), b("กิโลกรัมใช้บอกน้ำหนัก ไม่ใช่ความยาว", "Kilograms measure weight, not length")] }); },
  ]);

  MP.topic("c3convert", "3.3", b("เมตรกับเซนติเมตร", "Metres and centimetres"), [27], [
    () => { const x = rnd.int(1, 9) * 100 + rnd.int(1, 19) * 5, [m, c] = split(x, UNITS.m); return Q.num({ ask: b(`${m} เมตร ${c} เซนติเมตร เท่ากับกี่เซนติเมตร`, `How many centimetres are in ${m} m ${c} cm?`), ans: x, unit: CM, wrong: [m * 10 + c, m + c, +`${m}${c}`], steps: [b(`1 เมตร = 100 เซนติเมตร ดังนั้น ${m} เมตร = ${m * 100} เซนติเมตร`, `1 m = 100 cm, so ${m} m = ${m * 100} cm`), b(`${m * 100} + ${c} = ${x} เซนติเมตร`, `${m * 100} + ${c} = ${x} cm`)] }); },
    () => { const x = rnd.int(1, 9) * 100 + rnd.int(1, 19) * 5, [m, c] = split(x, UNITS.m); return pairQ(x, UNITS.m, { ask: b(`${x} เซนติเมตร เท่ากับกี่เมตร กี่เซนติเมตร`, `${x} cm is how many metres and centimetres?`), steps: [b("100 เซนติเมตร = 1 เมตร", "100 cm = 1 m"), b(`${x} คือ ${m * 100} + ${c} จึงได้ ${m} เมตร ${c} เซนติเมตร`, `${x} is ${m * 100} + ${c}, which makes ${m} m ${c} cm`)] }); },
    () => { const m = rnd.int(1, 5); return Q.num({ ask: b(`${m} เมตรครึ่ง เท่ากับกี่เซนติเมตร`, `How many centimetres are in ${m} and a half metres?`), ans: m * 100 + 50, unit: CM, wrong: [m * 100 + 5, m * 10 + 5, m * 100], steps: [b("ครึ่งเมตร = 50 เซนติเมตร", "Half a metre = 50 cm"), b(`${m} เมตร = ${m * 100} เซนติเมตร รวมเป็น ${m * 100 + 50} เซนติเมตร`, `${m} m = ${m * 100} cm, so the total is ${m * 100 + 50} cm`)] }); },
  ]);

  MP.topic("c3estimate", "3.4", b("คาดคะเนความยาว", "Estimating length"), [], [
    () => { const big = [["🚗", "รถยนต์", "a car"], ["🐘", "ช้าง", "an elephant"], ["🛏️", "เตียงนอน", "a bed"], ["🚌", "รถบัส", "a bus"]], small = [["✏️", "ดินสอ", "a pencil"], ["🥄", "ช้อน", "a spoon"], ["📱", "โทรศัพท์มือถือ", "a mobile phone"], ["🍌", "กล้วยหอม", "a banana"], ["👟", "รองเท้า", "a shoe"]], isBig = rnd.chance(0.5), it = rnd.pick(isBig ? big : small), keep = [b("ยาวกว่า 1 เมตร", "longer than 1 metre"), b("สั้นกว่า 1 เมตร", "shorter than 1 metre")]; return Q.pick({ ask: b(`${it[1]}ของจริงน่าจะยาวเท่าไร`, `How long is ${it[2]} in real life?`), art: () => `<div class="bigpic">${it[0]}</div>`, ans: keep[isBig ? 0 : 1], wrong: keep, keep, steps: [b("1 เมตร ยาวประมาณความกว้างของประตูห้อง หรือก้าวยาว ๆ ของผู้ใหญ่ 1 ก้าว", "1 metre is about one long step of a grown-up"), b(`${it[1]}${keep[isBig ? 0 : 1].th}`, `${it[2][0].toUpperCase() + it[2].slice(1)} is ${keep[isBig ? 0 : 1].en}`)] }); },
    () => { const it = rnd.pick([["🧒", "ความสูงของนักเรียน ป.2", "The height of a Pathom 2 pupil", "1 เมตร 25 เซนติเมตร", "1 m 25 cm", ["12 เซนติเมตร", "12 cm"], ["5 เมตร", "5 m"]], ["🚪", "ความสูงของประตูบ้าน", "The height of a house door", "2 เมตร", "2 m", ["20 เซนติเมตร", "20 cm"], ["9 เมตร", "9 m"]], ["✏️", "ความยาวของดินสอ", "The length of a pencil", "18 เซนติเมตร", "18 cm", ["2 เมตร", "2 m"], ["1 เซนติเมตร", "1 cm"]], ["🪥", "ความยาวของแปรงสีฟัน", "The length of a toothbrush", "15 เซนติเมตร", "15 cm", ["1 เมตร 50 เซนติเมตร", "1 m 50 cm"], ["1 เซนติเมตร", "1 cm"]]]); return Q.pick({ ask: b(`${it[1]} น่าจะเป็นเท่าใด`, `${it[2]} is about how much?`), art: () => `<div class="bigpic">${it[0]}</div>`, ans: b(it[3], it[4]), wrong: [b(...it[5]), b(...it[6])], steps: [b("ลองนึกเทียบกับไม้บรรทัด 30 เซนติเมตร และไม้เมตร", "Picture it next to a 30 cm ruler and a metre stick"), b(`คำตอบที่เป็นไปได้คือ ${it[3]}`, `The answer that makes sense is ${it[4]}`)] }); },
  ]);

  const RIB = [b("สีแดง", "Red"), b("สีฟ้า", "Blue"), b("สีเหลือง", "Yellow"), b("สีเขียว", "Green")], RIBC = ["#ff7b86", "#7fd0f5", "#ffd84a", "#93d970"];
  MP.topic("c3compare", "3.5–3.7", b("เปรียบเทียบความยาว ความสูง ระยะทาง", "Comparing length, height and distance"), [28, 29, 30], [
    () => { const vs = rnd.until(() => [0, 1, 2].map(() => rnd.int(2, 6) * 100 + rnd.int(1, 19) * 5), (v) => new Set(v).size === 3 && Math.max(...v) - Math.min(...v) < 200), long = rnd.chance(0.5), ans = vs.indexOf(Math[long ? "max" : "min"](...vs)), txt = vs.map((v, i) => (i === 1 ? b(`${v} ซม.`, `${v} cm`) : say(v, UNITS.m))); return Q.pick({ ask: b(`ริบบิ้นเส้นใด${long ? "ยาว" : "สั้น"}ที่สุด ${RIB.slice(0, 3).map((r, i) => `${r.th} ${txt[i].th}`).join(", ")}`, `Which ribbon is the ${long ? "longest" : "shortest"}? ${RIB.slice(0, 3).map((r, i) => `${r.en} ${txt[i].en}`).join(", ")}`), ans: RIB[ans], wrong: RIB.slice(0, 3), keep: RIB.slice(0, 3), steps: [b("เปลี่ยนให้เป็นหน่วยเดียวกันก่อน", "Change them all to the same unit first"), b(RIB.slice(0, 3).map((r, i) => `${r.th} ${vs[i]} ซม.`).join(", "), RIB.slice(0, 3).map((r, i) => `${r.en} ${vs[i]} cm`).join(", ")), b(`${RIB[ans].th}${long ? "ยาว" : "สั้น"}ที่สุด`, `${RIB[ans].en} is the ${long ? "longest" : "shortest"}`)], exArt: () => A.ribbons(vs.map((v, i) => ({ name: RIB[i], v, t: b(`${v} ซม.`, `${v} cm`), c: RIBC[i] }))) }); },
    () => { const [p, q] = Q.kids(2), [x, y] = rnd.until(() => [rnd.int(105, 145), rnd.int(100, 140)], ([s, t]) => s - t > 2), c = X.sub(x, y); return Q.num({ ask: b(`${p.th}สูง ${x} เซนติเมตร ${q.th}สูง ${y} เซนติเมตร ${p.th}สูงกว่า${q.th}กี่เซนติเมตร`, `${p.en} is ${x} cm tall. ${q.en} is ${y} cm tall. How much taller is ${p.en}?`), ans: x - y, unit: CM, wrong: [x + y], steps: [b("“สูงกว่ากี่เซนติเมตร” หาได้โดยการลบ", "“How much taller” means subtract"), ...c.steps], exArt: c.art }); },
    () => { const [x, y] = rnd.until(() => [rnd.int(120, 480), rnd.int(120, 480)], ([s, t]) => s !== t), c = X.add([x, y]), who = rnd.pick(Q.KIDS); return Q.num({ ask: b(`${who.th}เดินจากบ้านไปวัด ${x} เมตร แล้วเดินต่อไปโรงเรียน ${y} เมตร ${who.th}เดินทั้งหมดกี่เมตร`, `${who.en} walks ${x} m from home to the temple, then ${y} m to school. How far is that altogether?`), art: () => A.numberLineRoad(x, y), ans: x + y, unit: b("เมตร", "m"), wrong: [Math.abs(x - y)], steps: [b("รวมระยะทางสองช่วงเข้าด้วยกัน", "Put the two parts of the walk together"), ...c.steps], exArt: c.art }); },
  ]);
  /** Little map: home - temple - school. */
  A.numberLineRoad = (x, y) => A.svg(420, 84, `<path d="M36 52 H384" stroke="#8a8f9c" stroke-width="14" stroke-linecap="round"/><path d="M40 52 H380" stroke="#fff" stroke-width="2" stroke-dasharray="10 8"/><text x="30" y="44" font-size="32" text-anchor="middle">🏠</text><text x="205" y="44" font-size="32" text-anchor="middle">🛕</text><text x="388" y="44" font-size="32" text-anchor="middle">🏫</text><g font-size="14" font-weight="700" text-anchor="middle" fill="#3b1f4a"><text x="118" y="78">${x} ${MP.L(b("เมตร", "m"))}</text><text x="296" y="78">${y} ${MP.L(b("เมตร", "m"))}</text></g>`);

  MP.topic("c3addsub", "3.8", b("บวก ลบ ความยาว", "Adding and subtracting lengths"), [31], twoUnitSum(UNITS.m, cmDraw));

  MP.topic("c3word", "3.9–3.10", b("โจทย์ปัญหาความยาว", "Word problems: length"), [32, 33], [
    () => { const [x, y] = rnd.until(() => [cmDraw(), cmDraw()], ([p, q]) => (p + q) % 100), who = rnd.pick(Q.KIDS); return twoUnitStory(UNITS.m, b(`${who.th}ใช้ริบบิ้นสีแดง ${say(x, UNITS.m).th} และริบบิ้นสีฟ้า ${say(y, UNITS.m).th}`, `${who.en} uses ${say(x, UNITS.m).en} of red ribbon and ${say(y, UNITS.m).en} of blue ribbon.`), b("ใช้ริบบิ้นทั้งหมดเท่าไร", "How much ribbon is that altogether?"), x, "+", y); },
    () => { const [x, y] = rnd.until(() => [cmDraw(), cmDraw()], ([p, q]) => p - q > 40 && (p - q) % 100); return twoUnitStory(UNITS.m, b(`เชือกยาว ${say(x, UNITS.m).th} ตัดไปใช้ ${say(y, UNITS.m).th}`, `A rope is ${say(x, UNITS.m).en} long. ${say(y, UNITS.m).en} is cut off.`), b("เหลือเชือกยาวเท่าไร", "How long is the rope that is left?"), x, "−", y); },
    () => { const x = rnd.int(110, 175), y = rnd.int(12, 48), c = X.add([x, y]); return Q.story({ told: b(`ชั้นวางของสูง ${x} เซนติเมตร วางแจกันสูง ${y} เซนติเมตรไว้บนชั้น`, `A shelf is ${x} cm tall. A vase ${y} cm tall is put on top.`), ask: b("จากพื้นถึงปากแจกันสูงกี่เซนติเมตร", "How high is it from the floor to the top of the vase?"), calc: c, text: `${x} + ${y}`, nums: [x, y], unit: CM, wrong: [x - y] }); },
  ]);

  /* ================= Chapter 4: weight ================= */

  const FOOD = [["🍉", "แตงโม", "The watermelon"], ["🥬", "ผักกาด", "The cabbage"], ["🐟", "ปลา", "The fish"], ["🍍", "สับปะรด", "The pineapple"], ["🥕", "แคร์รอต", "The carrots"], ["🍇", "องุ่น", "The grapes"], ["🍚", "ข้าวสาร", "The rice"], ["🎃", "ฟักทอง", "The pumpkin"]];
  const KH = UNITS.kh, KG = UNITS.g;
  const khitDraw = () => rnd.int(1, 8) * 10 + rnd.int(1, 9), gramDraw = () => rnd.int(1, 8) * 1000 + rnd.int(1, 9) * 100;

  MP.topic("c4read", "4.1–4.4", b("อ่านเครื่องชั่ง กิโลกรัม ขีด กรัม", "Reading scales: kg, khit and g"), [34, 35, 36], [
    () => { const x = rnd.int(1, 4) * 10 + rnd.int(1, 9), f = rnd.pick(FOOD), [k, h] = split(x, KH); return pairQ(x, KH, { ask: b(`${f[1]}หนักเท่าไร`, `What weight does the scale show for ${f[2].toLowerCase()}? (1 khit = 100 g)`), tag: x, art: () => A.scale(x * 100, f[0]), steps: [b(`เข็มผ่านเลข ${k} มาแล้ว จึงหนัก ${k} กิโลกรัมกว่า`, `The needle is past ${k}, so it is more than ${k} kg`), b(`ช่องเล็ก 1 ช่องคือ 1 ขีด นับต่อจาก ${k} ได้ ${h} ช่อง คือ ${h} ขีด`, `Each small space is 1 khit. Count ${h} spaces after ${k}: ${h} khit`), b(`หนัก ${k} กิโลกรัม ${h} ขีด`, `It weighs ${k} kg ${h} khit`)] }); },
    () => { const x = rnd.int(1, 4) * 1000 + rnd.int(1, 9) * 100, f = rnd.pick(FOOD), [k, g] = split(x, KG); return pairQ(x, KG, { ask: b(`${f[1]}หนักกี่กิโลกรัม กี่กรัม`, `What weight does the scale show for ${f[2].toLowerCase()}, in kilograms and grams?`), tag: x, art: () => A.scale(x, f[0]), steps: [b(`เข็มผ่านเลข ${k} มา ${g / 100} ช่องเล็ก`, `The needle is ${g / 100} small spaces past ${k}`), b(`ช่องเล็ก 1 ช่องคือ 100 กรัม ได้ ${g} กรัม`, `Each small space is 100 g, so that is ${g} g`), b(`หนัก ${k} กิโลกรัม ${g} กรัม`, `It weighs ${k} kg ${g} g`)] }); },
    () => { const x = rnd.int(1, 9) * 100, f = rnd.pick(FOOD); return Q.num({ ask: b(`${f[1]}หนักกี่กรัม`, `What weight does the scale show for ${f[2].toLowerCase()}, in grams?`), tag: x, art: () => A.scale(x, f[0]), ans: x, unit: b("กรัม", "g"), wrong: [x / 100, x / 10, x + 100], steps: [b("เข็มยังไม่ถึง 1 กิโลกรัม", "The needle has not reached 1 kg"), b(`นับได้ ${x / 100} ช่องเล็ก ช่องละ 100 กรัม คือ ${x} กรัม`, `Count ${x / 100} small spaces of 100 g each: ${x} g`)] }); },
  ]);

  MP.topic("c4convert", "4.5", b("กิโลกรัม ขีด กรัม เปลี่ยนหน่วย", "Changing between kg, khit and g"), [37], [
    () => { const x = khitDraw(), [k, h] = split(x, KH); return Q.num({ ask: b(`${k} กิโลกรัม ${h} ขีด เท่ากับกี่ขีด`, `How many khit are in ${k} kg ${h} khit? (1 kg = 10 khit)`), ans: x, unit: KH.small, wrong: [k + h, k * 100 + h], steps: [b(`1 กิโลกรัม = 10 ขีด ดังนั้น ${k} กิโลกรัม = ${k * 10} ขีด`, `1 kg = 10 khit, so ${k} kg = ${k * 10} khit`), b(`${k * 10} + ${h} = ${x} ขีด`, `${k * 10} + ${h} = ${x} khit`)] }); },
    () => { const x = khitDraw(), [k, h] = split(x, KH); return pairQ(x * 100, KG, { ask: b(`${x} ขีด เท่ากับกี่กิโลกรัม กี่กรัม`, `${x} khit is how many kilograms and grams? (1 khit = 100 g)`), steps: [b(`10 ขีด = 1 กิโลกรัม ดังนั้น ${x} ขีด คือ ${k} กิโลกรัม ${h} ขีด`, `10 khit = 1 kg, so ${x} khit is ${k} kg ${h} khit`), b(`1 ขีด = 100 กรัม ดังนั้น ${h} ขีด = ${h * 100} กรัม`, `1 khit = 100 g, so ${h} khit = ${h * 100} g`)] }); },
    () => { const h = rnd.int(2, 9); return Q.num({ ask: b(`${h} ขีด เท่ากับกี่กรัม`, `How many grams are in ${h} khit?`), ans: h * 100, unit: KG.small, wrong: [h * 10, h * 1000, h], steps: [b("1 ขีด = 100 กรัม", "1 khit = 100 g"), b(`${h} × 100 = ${h * 100} กรัม`, `${h} × 100 = ${h * 100} g`)] }); },
    () => { const k = rnd.int(1, 6); return pairQ(k * 1000 + 500, KG, { ask: b(`${k} กิโลกรัมครึ่ง เท่ากับกี่กิโลกรัม กี่กรัม`, `${k} and a half kilograms is how many kilograms and grams?`), steps: [b("1 กิโลกรัม = 1,000 กรัม ครึ่งกิโลกรัมจึงเท่ากับ 500 กรัม", "1 kg = 1,000 g, so half a kilogram is 500 g"), b(`ได้ ${k} กิโลกรัม 500 กรัม`, `That makes ${k} kg 500 g`)] }); },
  ]);

  MP.topic("c4compare", "4.6–4.7", b("เปรียบเทียบน้ำหนัก", "Comparing weights"), [38, 39], [
    () => { const [f, g] = rnd.sample(FOOD, 2), x = khitDraw(), y = rnd.pick([x, x + rnd.pick([-4, -2, 3, 5]), khitDraw()]), keep = [b("หนักกว่า", "is heavier than"), b("เบากว่า", "is lighter than"), b("หนักเท่ากับ", "weighs the same as")], ans = keep[x > y ? 0 : x < y ? 1 : 2]; return Q.pick({ ask: b(`${f[1]}หนัก ${say(x, KH).th} ${g[1]}หนัก ${y} ขีด ${f[1]} □ ${g[1]}`, `${f[2]}: ${say(x, KH).en}. ${g[2]}: ${y} khit. ${f[2]} □ ${g[2].toLowerCase()}`), ans, wrong: keep, keep, steps: [b(`เปลี่ยนเป็นขีดก่อน: ${say(x, KH).th} = ${x} ขีด`, `Change to khit first: ${say(x, KH).en} = ${x} khit`), b(`${x} ${signOf(x, y).th} ${y} ดังนั้น ${f[1]}${ans.th}${g[1]}`, `${x} ${signOf(x, y).th} ${y}, so ${f[2].toLowerCase()} ${ans.en} ${g[2].toLowerCase()}`)], exArt: () => A.balance(f[0], g[0], x === y ? 0 : x > y ? -1 : 1) }); },
    () => { const fs = rnd.sample(FOOD, 3), v = rnd.until(() => [gramDraw(), gramDraw(), khitDraw() * 100], (w) => new Set(w).size === 3), heavy = rnd.chance(0.5), i = v.indexOf(Math[heavy ? "max" : "min"](...v)), t = [say(v[0], KG), say(v[1], KG), b(`${v[2] / 100} ขีด`, `${v[2] / 100} khit`)], opts = fs.map((f) => b(`${f[0]} ${f[1]}`, `${f[0]} ${f[2]}`)); return Q.pick({ ask: b(`อะไร${heavy ? "หนัก" : "เบา"}ที่สุด: ${fs.map((f, k) => `${f[1]} ${t[k].th}`).join(", ")}`, `Which is the ${heavy ? "heaviest" : "lightest"}? ${fs.map((f, k) => `${f[2]}: ${t[k].en}`).join(". ")}.`), ans: opts[i], wrong: opts, keep: opts, steps: [b(`เปลี่ยนเป็นหน่วยเดียวกัน: ${v[2] / 100} ขีด = ${say(v[2], KG).th}`, `Use the same units: ${v[2] / 100} khit = ${say(v[2], KG).en}`), b(`เทียบกิโลกรัมก่อน แล้วเทียบกรัม ${fs[i][1]}${heavy ? "หนัก" : "เบา"}ที่สุด`, `Compare the kilograms, then the grams. ${fs[i][2]} ${/carrots|grapes/.test(fs[i][2]) ? "are" : "is"} the ${heavy ? "heaviest" : "lightest"}`)] }); },
  ]);

  MP.topic("c4addsub", "4.8–4.9", b("บวก ลบ น้ำหนัก", "Adding and subtracting weights"), [40, 41], [...twoUnitSum(KH, khitDraw), ...twoUnitSum(KG, gramDraw)]);

  MP.topic("c4word", "4.10–4.11", b("โจทย์ปัญหาน้ำหนัก", "Word problems: weight"), [42, 43], [
    () => { const [x, y] = rnd.until(() => [khitDraw(), khitDraw()], ([p, q]) => (p + q) % 10), who = Q.adult(); return twoUnitStory(KH, b(`${who.th}ซื้อมะม่วง ${say(x, KH).th} และเงาะ ${say(y, KH).th}`, `${who.en} buys ${say(x, KH).en} of mangoes and ${say(y, KH).en} of rambutans.`), b("ซื้อผลไม้ทั้งหมดหนักเท่าไร", "How heavy is the fruit altogether?"), x, "+", y); },
    () => { const [x, y] = rnd.until(() => [gramDraw(), gramDraw()], ([p, q]) => p - q >= 300 && (p - q) % 1000), who = Q.adult(); return twoUnitStory(KG, b(`${who.th}มีข้าวสาร ${say(x, KG).th} ใช้ไป ${say(y, KG).th}`, `${who.en} has ${say(x, KG).en} of rice and uses ${say(y, KG).en}.`), b("เหลือข้าวสารเท่าไร", "How much rice is left?"), x, "−", y); },
    () => { const [x, y] = rnd.until(() => [rnd.int(120, 480), rnd.int(110, 430)], ([p, q]) => p + q <= 900), c = X.add([x, y]); return Q.story({ told: b(`ตะกร้าหนัก ${y} กรัม ใส่องุ่นหนัก ${x} กรัมลงไป`, `A basket weighs ${y} g. Grapes weighing ${x} g are put in it.`), ask: b("ตะกร้าที่มีองุ่นหนักกี่กรัม", "How heavy is the basket with the grapes?"), calc: c, text: `${y} + ${x}`, nums: [x, y], unit: KG.small, wrong: [Math.abs(x - y)] }); },
  ]);

  /* ================= Chapter 5: multiplication ================= */

  const mulQ = (p, q, wrong = []) => { const c = X.mul(p, q); return Q.num({ ask: b(`${p} × ${q} = □`), ans: c.ans, wrong, steps: c.steps, exArt: c.art }); };

  MP.topic("c5mean", "5.1–5.2", b("ความหมายของการคูณ", "What multiplying means"), [44, 45], [
    () => { const g = rnd.int(2, 6), k = rnd.until(() => rnd.int(2, 7), (v) => v !== g), t = Q.thing(); return Q.pick({ ask: b("ภาพนี้เขียนเป็นประโยคสัญลักษณ์การคูณได้อย่างไร", "Which multiplication matches the picture?"), tag: `${g}x${k}`, art: () => A.groups(g, k, t.pic), ans: b(`${g} × ${k} = ${g * k}`), wrong: [b(`${g} + ${k} = ${g + k}`), b(`${g} × ${k + 1} = ${g * (k + 1)}`), b(`${g + 1} × ${k} = ${(g + 1) * k}`)], steps: [b(`มี ${g} กลุ่ม กลุ่มละ ${k} ${t.unit.th}`, `There are ${g} groups with ${k} in each`), b(`${g} กลุ่มของ ${k} เขียนเป็น ${g} × ${k} = ${g * k}`, `${g} groups of ${k} is written ${g} × ${k} = ${g * k}`)] }); },
    () => { const g = rnd.int(3, 6), k = rnd.int(2, 9); return Q.pick({ ask: b(`${Array(g).fill(k).join(" + ")} เขียนในรูปการคูณได้ตามข้อใด`, `Which multiplication is the same as ${Array(g).fill(k).join(" + ")}?`), ans: b(`${g} × ${k}`), wrong: [b(`${g + 1} × ${k}`), b(`${k} × ${k === g ? k + 2 : k}`), b(`${g} + ${k}`), b(`${g - 1} × ${k}`)], steps: [b(`มี ${k} บวกกัน ${g} ครั้ง คือ ${g} กลุ่มของ ${k}`, `${k} is added ${g} times: that is ${g} groups of ${k}`), b(`เขียนเป็น ${g} × ${k} = ${g * k}`, `Write it as ${g} × ${k} = ${g * k}`)], exArt: () => A.array(g, k) }); },
    () => { const r = rnd.int(2, 6), c = rnd.int(3, 9), t = Q.thing(); return Q.num({ ask: b(`จัด${t.name.th}เป็นแถว มีทั้งหมดกี่${t.unit.th}`, `The ${t.name.en} are in rows. How many are there?`), tag: `${r}x${c}`, art: () => A.array(r, c, t.pic), ans: r * c, unit: t.unit, wrong: [r + c, r * c + c], steps: [b(`มี ${r} แถว แถวละ ${c} ${t.unit.th}`, `There are ${r} rows of ${c}`), b(`${r} × ${c} = ${r * c} หรือสลับที่เป็น ${c} × ${r} = ${r * c} ก็ได้เท่ากัน`, `${r} × ${c} = ${r * c}. Swapped round, ${c} × ${r} = ${r * c} is the same`)] }); },
  ]);
  MP.topic("c5onezero", "5.3", b("หนึ่งและศูนย์กับการคูณ", "Multiplying by one and zero"), [46], [
    () => { const x = rnd.int(2, 99), z = rnd.chance(0.5); return rnd.chance(0.5) ? mulQ(x, z ? 0 : 1, [z ? x : 1, z ? 1 : x + 1, 0]) : mulQ(z ? 0 : 1, x, [z ? x : 1, z ? 1 : x + 1, 0]); },
    () => { const x = rnd.int(3, 60), z = rnd.chance(0.5); return Q.num({ ask: b(`${x} × □ = ${z ? 0 : x}`), ans: z ? 0 : 1, wrong: [z ? 1 : 0, x, 10], steps: X.mul(x, z ? 0 : 1).steps }); },
  ]);
  MP.topic("c5table", "5.4–5.7", b("สูตรคูณแม่ 2 ถึงแม่ 9", "Times tables 2 to 9"), [47, 48, 49, 50], [2, 3, 4, 5, 6, 7, 8, 9].map((p) => () => { const q = rnd.int(2, 9); return mulQ(p, q, [p * (q + 1), p * (q - 1), p + q]); }));
  MP.topic("c5tens", "5.8", b("คูณกับ 10 20 30 … 90", "Multiplying by 10, 20, 30 … 90"), [51], [
    () => { const p = rnd.int(2, 9), t = rnd.int(1, 9) * 10; return rnd.chance(0.5) ? mulQ(p, t, [p * t / 10, p * t * 10, p * t + t]) : mulQ(t, p, [p * t / 10, p * t + 10]); },
  ]);
  MP.topic("c5two", "5.9–5.10", b("คูณหนึ่งหลักกับสองหลัก", "One digit times two digits"), [52, 53], [
    () => { const [p, q] = rnd.until(() => [rnd.int(2, 4), rnd.int(11, 43)], ([x, y]) => x * (y % 10) < 10 && y % 10 > 0); return mulQ(p, q, [p * q + 10, p + q]); },
    () => { const [p, q] = rnd.until(() => [rnd.int(2, 9), rnd.int(12, 98)], ([x, y]) => x * (y % 10) >= 10 && x * y < 1000), lost = p * q - Math.floor((p * (q % 10)) / 10) * 10; return mulQ(p, q, [lost, p * q + 10]); },
  ]);
  MP.topic("c5sense", "5.11", b("เปรียบเทียบผลคูณโดยไม่ต้องคำนวณ", "Comparing products without working them out"), [], [
    () => { const a = rnd.int(11, 89), c = rnd.int(2, 8), d = rnd.until(() => rnd.int(2, 9), (v) => v !== c), same = rnd.chance(0.25), left = `${a} × ${c}`, right = same ? `${c} × ${a}` : `${a} × ${d}`, ans = signOf(a * c, same ? a * c : a * d); return Q.pick({ ask: b(`เติมเครื่องหมาย   ${left} □ ${right}`, `Which sign goes in the box?   ${left} □ ${right}`), ans, wrong: SIGNS, keep: SIGNS, steps: same ? [b("สลับที่การคูณ ผลคูณเท่ากัน", "Swapping the numbers does not change the product")] : [b(`ทั้งสองข้างมี ${a} เหมือนกัน จึงดูแค่ ${c} กับ ${d}`, `Both sides have ${a}, so just compare ${c} and ${d}`), b(`${c} ${signOf(c, d).th} ${d} ดังนั้น ${left} ${ans.th} ${right}`, `${c} ${signOf(c, d).th} ${d}, so ${left} ${ans.th} ${right}`)] }); },
  ]);
  MP.topic("c5unknown", "5.12", b("หาค่า □ ในการคูณ", "Find □ in a multiplication"), [54], [
    () => { const p = rnd.int(2, 9), q = rnd.int(2, 9), first = rnd.chance(0.5), c = first ? X.unknown(null, "×", p, p * q) : X.unknown(p, "×", null, p * q); return Q.num({ ask: b(first ? `□ × ${p} = ${p * q}` : `${p} × □ = ${p * q}`), ans: q, wrong: [q + 1, q - 1, p * q - p], steps: c.steps }); },
    () => { const p = rnd.int(2, 9), t = rnd.int(2, 9); return Q.num({ ask: b(`${p} × □ = ${p * t * 10}`), ans: t * 10, wrong: [t, t * 10 + 10, t * 100], steps: [b(`${p * t * 10} คือ ${p * t} สิบ และ ${p} × ${t} = ${p * t}`, `${p * t * 10} is ${p * t} tens, and ${p} × ${t} = ${p * t}`), b(`ดังนั้น ${p} × ${t * 10} = ${p * t * 10}`, `So ${p} × ${t * 10} = ${p * t * 10}`)] }); },
  ]);
  const mulStory = (told, ask, p, q, unit, art) => Q.story({ told, ask, calc: X.mul(p, q), text: `${p} × ${q}`, nums: [p, q], unit, wrong: [p + q, p * q + q, p * q - q], art });
  MP.topic("c5word", "5.13–5.16", b("โจทย์ปัญหาการคูณ", "Word problems: multiplying"), [55], [
    () => { const p = rnd.int(3, 9), q = rnd.int(3, 9), t = Q.thing(); return mulStory(b(`มี${t.name.th} ${p} ถุง ถุงละ ${q} ${t.unit.th}`, `There are ${p} bags with ${q} ${t.name.en} in each.`), b(`มี${t.name.th}ทั้งหมดกี่${t.unit.th}`, `How many ${t.name.en} are there altogether?`), p, q, t.unit, p * q <= 40 ? () => A.groups(p, q, t.pic) : null); },
    () => { const p = rnd.int(2, 9), q = rnd.int(12, 48), who = rnd.pick(Q.KIDS); return mulStory(b(`${who.th}ซื้อสมุด ${p} เล่ม ราคาเล่มละ ${q} บาท`, `${who.en} buys ${p} notebooks for ${q} baht each.`), b("ต้องจ่ายเงินทั้งหมดกี่บาท", "How much does that cost altogether?"), p, q, b("บาท", "baht")); },
    () => { const p = rnd.int(2, 9), q = rnd.int(1, 5) * 10, who = Q.adult(); return mulStory(b(`${who.th}ปลูกพริก ${p} แถว แถวละ ${q} ต้น`, `${who.en} plants ${p} rows of chilli with ${q} plants in each row.`), b("ปลูกพริกทั้งหมดกี่ต้น", "How many chilli plants is that?"), p, q, b("ต้น", "plants")); },
    () => { const p = rnd.int(3, 9), who = rnd.pick(Q.KIDS); return mulStory(b(`${who.th}อ่านหนังสือวันละ ${p} หน้า ทุกวัน`, `${who.en} reads ${p} pages every day.`), b("1 สัปดาห์อ่านได้กี่หน้า (1 สัปดาห์มี 7 วัน)", "How many pages is that in one week (7 days)?"), 7, p, b("หน้า", "pages")); },
  ]);
})();
