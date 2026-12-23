/*
 * questions.js — the building blocks for questions.
 *
 * A question is a plain object:
 *   kind    "choice" | "fill" | "order" | "work"
 *   ask     bilingual question text
 *   art     () => html, picture with the question (optional)
 *   options [text or {html}] and answer (index)          for "choice"
 *   fields  [{pre, post, ans}]                           for "fill"
 *   items, answer (sorted list)                          for "order"
 *   expr    {nums, text}, ans, unit                      for "work" (show your working)
 *   steps   [bilingual] the explanation: every question must have one
 *   exArt   () => html, picture with the explanation (optional)
 *
 * MP.mode decides the form: "practice" mixes typing and choosing,
 * "exam" gives three choices (ก ข ค) like the real papers, and
 * "work" gives the written part (ประโยคสัญลักษณ์ + คำตอบ).
 */
"use strict";

(function () {
  const { b, n, rnd, explain: X } = MP;
  const Q = {};
  MP.q = Q;
  MP.mode = "practice";

  const key = (o) => JSON.stringify(o && o.id ? o.id : o);

  /** Choice question. wrong = list of wrong options, the most tempting first. */
  Q.pick = ({ ans, wrong, count, keep, ...rest }) => {
    const seen = new Set([key(ans)]), bad = [];
    for (const w of wrong) if (!seen.has(key(w))) { seen.add(key(w)); bad.push(w); }
    const max = count || (MP.mode === "practice" ? 4 : 3);
    const list = keep ? keep : rnd.shuffle([ans, ...bad.slice(0, max - 1)]);
    return { kind: "choice", options: list, answer: list.findIndex((o) => key(o) === key(ans)), ...rest };
  };

  /** Wrong numbers that look believable. */
  Q.near = (ans, first = []) => {
    const list = first.filter((x) => Number.isInteger(x) && x >= 0 && x !== ans);
    const steps = ans >= 100 ? [10, -10, 100, -100, 1, -1, 20] : ans >= 20 ? [10, -10, 1, -1, 2, -2] : [1, -1, 2, -2, 3, 4];
    for (const s of rnd.shuffle(steps)) if (ans + s >= 0) list.push(ans + s);
    return list;
  };

  /** English unit for one thing: "3 glasses" but "1 glass". */
  Q.one = (v, en) => {
    if (v !== 1 || !/s$/.test(en)) return en;
    if (en === "cookies") return "cookie";
    return en.replace(/ies$/, "y").replace(/(ch|ss|x|o)es$/, "$1").replace(/([^s])s$/, "$1");
  };

  /** Question with one whole number as answer. */
  Q.num = ({ ans, wrong = [], unit, fill, ...rest }) => {
    if (MP.mode === "practice" && fill !== false && rnd.chance(0.5)) {
      return { kind: "fill", fields: [{ pre: rest.pre || "", post: unit || "", ans }], ...rest };
    }
    const text = (v) => (unit ? b(`${n(v)} ${unit.th}`, `${n(v)} ${Q.one(v, unit.en)}`) : b(n(v)));
    return Q.pick({ ans: text(ans), wrong: Q.near(ans, wrong).map(text), ...rest });
  };

  /** Question with two answers, such as metres and centimetres. vals and each wrong are arrays. */
  Q.pair = ({ vals, units, wrong, joiner = b(" "), ...rest }) => {
    if (MP.mode === "practice" && rnd.chance(0.6)) {
      return { kind: "fill", fields: vals.map((v, i) => ({ pre: units[i].pre || "", post: units[i].post || "", ans: v })), ...rest };
    }
    const say = (v, i, lang) => `${units[i].pre && units[i].pre[lang] ? units[i].pre[lang] + " " : ""}${v}${units[i].post ? " " + units[i].post[lang] : ""}`;
    const text = (vs) => b(vs.map((v, i) => say(v, i, "th")).join(joiner.th), vs.map((v, i) => say(v, i, "en")).join(joiner.en));
    return Q.pick({ ans: text(vals), wrong: wrong.filter((w) => w.every((v) => v >= 0)).map(text), ...rest });
  };

  /**
   * Word problem, explained in the book's four steps:
   * โจทย์ถาม, โจทย์บอก, ประโยคสัญลักษณ์, ตอบ.
   *   told, ask   bilingual sentences
   *   calc        result of an MP.explain function
   *   text        the number sentence without "= □", nums = numbers used in it
   */
  Q.story = ({ told, ask, calc, text, nums, unit, wrong = [], art }) => {
    const ans = calc.ans;
    const steps = [
      b(`โจทย์ถาม: ${ask.th}`, `The question asks: ${ask.en}`),
      b(`โจทย์บอก: ${told.th}`, `The story tells us: ${told.en}`),
      b(`ประโยคสัญลักษณ์: ${text} = □`, `Number sentence: ${text} = □`),
      ...calc.steps,
      b(`ตอบ ${n(ans)} ${unit.th}`, `Answer: ${n(ans)} ${unit.en}`),
    ];
    const base = { ask: b(`${told.th} ${ask.th}`, `${told.en} ${ask.en}`), art, steps, exArt: calc.art };
    if (MP.mode === "work") return { kind: "work", ...base, expr: { nums, text }, ans, unit };
    return Q.num({ ...base, ans, unit, wrong });
  };

  /* ---------- People and things for stories ---------- */

  Q.KIDS = [b("มะลิ", "Mali"), b("ภูผา", "Phupha"), b("ข้าวหอม", "Khaohom"), b("ใบเตย", "Baitoei"), b("ก้อง", "Kong"), b("น้ำฝน", "Namfon"), b("ต้นน้ำ", "Tonnam"), b("ปาล์ม", "Palm")];
  Q.kids = (k) => rnd.sample(Q.KIDS, k);
  Q.ADULTS = [b("แม่", "Mum"), b("พ่อ", "Dad"), b("ยาย", "Grandma"), b("ลุง", "Uncle"), b("ป้า", "Auntie")];
  Q.adult = () => rnd.pick(Q.ADULTS);

  /** [picture, name, counting word] */
  const thing = (pic, th, en, unitTh) => ({ pic, name: b(th, en), unit: b(unitTh, en) });
  Q.THINGS = [
    thing("🥭", "มะม่วง", "mangoes", "ผล"), thing("🍊", "ส้ม", "oranges", "ผล"), thing("🥚", "ไข่ไก่", "eggs", "ฟอง"),
    thing("🌹", "ดอกกุหลาบ", "roses", "ดอก"), thing("🍬", "ลูกอม", "sweets", "เม็ด"), thing("🧁", "คัพเค้ก", "cupcakes", "ชิ้น"),
    thing("🎈", "ลูกโป่ง", "balloons", "ลูก"), thing("✏️", "ดินสอ", "pencils", "แท่ง"), thing("🍓", "สตรอว์เบอร์รี", "strawberries", "ผล"),
    thing("🍪", "คุกกี้", "cookies", "ชิ้น"), thing("⭐", "สติกเกอร์", "stickers", "ดวง"),
  ];
  Q.thing = () => rnd.pick(Q.THINGS);

  /* ---------- Topics ---------- */

  MP.topics = [];
  /**
   * Register a topic. sec = section numbers in textbook and workbook,
   * vids = lesson numbers on the IPST Project 14 site, make = question makers.
   */
  MP.topic = (id, sec, name, vids, make) => MP.topics.push({ id, ch: +id.match(/^c(\d+)/)[1], sec, name, vids, make });
  MP.topicById = (id) => MP.topics.find((t) => t.id === id);

  /** Text that identifies a question, used to avoid repeats in one set. */
  Q.id = (q) => q.ask.th + "|" + (q.tag || "") + "|" + JSON.stringify(q.options || q.fields || q.items || q.ans);

  /** Make `count` different questions, going round the topic's question makers. */
  MP.makeSet = (topic, count, mode = "practice") => {
    const before = MP.mode;
    MP.mode = mode;
    try {
      const out = [], seen = new Set();
      let makers = [];
      for (let i = 0; out.length < count && i < count * 30; i++) {
        if (!makers.length) makers = rnd.shuffle(topic.make);
        const q = makers.pop()();
        if (seen.has(Q.id(q))) continue;
        seen.add(Q.id(q));
        out.push({ ...q, topic: topic.id });
      }
      return out;
    } finally { MP.mode = before; }
  };
})();
