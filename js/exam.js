/*
 * exam.js — builds and marks the test papers.
 *
 * The papers follow real Pathom 2 papers (see docs/TEST_DESIGN.md): 20
 * three-choice questions of 1 point (ก ข ค) and 2 written problems of 5
 * points, 30 points in 60 minutes. The questions are new; the paper number
 * is the random seed, so paper 1 is always the same paper 1.
 */
"use strict";

(function () {
  const { b, rnd, q: Q } = MP;
  const E = {};
  MP.exam = E;

  /** choice: topics of the 20 choice questions; written: topics of the 2 written problems. */
  E.PAPERS = {
    mid: {
      name: b("สอบกลางปี (ปลายภาคเรียนที่ 1)", "Mid-year test (end of term 1)"), scope: b("บทที่ 1–5", "Chapters 1–5"),
      choice: "c1read c1place c1compare c1order c1even c1pattern c2add c2sub c2add3 c2rel c2word c3measure c3convert c3addsub c4read c4convert c4word c5mean c5two c5word", written: "c2word c5word",
    },
    end: {
      name: b("สอบปลายปี (ปลายภาคเรียนที่ 2)", "End-of-year test (end of term 2)"), scope: b("บทที่ 6–11", "Chapters 6–11"),
      choice: "c6rel c6rem c6unknown c6word c7cal c7clock c7dur c7dur c8litre c8spoon c8cap c9solid c9poly c9pattern c10mixed c10mixed c10situ c11p2 c11p5 c11p10", written: "c10word c6word",
    },
    year: {
      name: b("สอบปลายปี (เนื้อหาทั้งปี)", "End-of-year test (whole year)"), scope: b("บทที่ 1–11", "Chapters 1–11"),
      choice: "c1place c1order c1pattern c2sub c2rel c2word c3convert c4read c5two c5word c6rem c6word c7clock c7dur c8cap c9poly c9pattern c10mixed c11p5 c11p10", written: "c5word c10word",
    },
    half1: {
      name: b("สอบกลางภาคเรียนที่ 1", "Term 1 midterm"), scope: b("บทที่ 1–2", "Chapters 1–2"),
      choice: "c1count c1read c1read c1place c1place c1compare c1compare c1order c1even c1even c1pattern c1pattern c2add c2add c2add3 c2sub c2sub c2sub3 c2rel c2word", written: "c2word c2word",
    },
    half2: {
      name: b("สอบกลางภาคเรียนที่ 2", "Term 2 midterm"), scope: b("บทที่ 6–8", "Chapters 6–8"),
      choice: "c6mean c6rel c6rel c6rem c6rem c6sense c6unknown c6word c7cal c7cal c7date c7clock c7clock c7digital c7dur c7dur c8units c8litre c8spoon c8cap", written: "c6word c8word",
    },
  };
  E.SIZES = { full: { choice: 20, written: 2, minutes: 60 }, short: { choice: 10, written: 1, minutes: 30 } };

  const WRITTEN = { 2: "c2word", 5: "c5word", 6: "c6word", 7: "c7word", 8: "c8word", 10: "c10word" };
  const UNITS = [b("บาท", "baht"), b("เซนติเมตร", "cm"), b("กรัม", "g"), b("ลิตร", "litres"), b("นาที", "minutes"), b("ผล", "fruits"), b("ตัว", "animals")];

  /** Plan for a test on chapters the parent or teacher picks. */
  function customPlan(chapters) {
    const byCh = chapters.map((c) => rnd.shuffle(MP.topics.filter((t) => t.ch === c).map((t) => t.id)));
    const choice = [];
    for (let i = 0; choice.length < 30; i++) byCh.forEach((ids) => choice.push(ids[i % ids.length]));
    return { choice: choice.slice(0, 30), written: chapters.filter((c) => WRITTEN[c]).map((c) => WRITTEN[c]) };
  }

  /** Build a paper. { paper, seed, size, chapters? } -> { questions, minutes, total } */
  E.build = (opts) => rnd.withSeed(opts.seed * 7919 + (opts.paper + opts.size).split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7), () => {
    const size = E.SIZES[opts.size], custom = opts.paper === "custom";
    const plan = custom ? customPlan(opts.chapters) : { choice: E.PAPERS[opts.paper].choice.split(" "), written: E.PAPERS[opts.paper].written.split(" ") };
    let choice = plan.choice, written = plan.written;
    if (custom) {
      while (written.length && written.length < size.written) written.push(written[0]);
      written = rnd.shuffle(written).slice(0, size.written);
      choice = choice.slice(0, size.choice + (written.length ? 0 : size.written * 5)); // no written topics: more choice questions
    } else if (opts.size === "short") {
      choice = choice.filter((_, i) => i % 2 === 0);
      written = written.slice(0, 1);
    }
    choice = [...choice].sort((x, y) => MP.topicById(x).ch - MP.topicById(y).ch);

    const seen = new Set(), used = {}, questions = [];
    const add = (id, mode, points) => {
      const t = MP.topicById(id);
      MP.mode = mode;
      const q = rnd.until(() => {
        const pool = used[id + mode] && used[id + mode].length ? used[id + mode] : (used[id + mode] = rnd.shuffle(t.make));
        return pool.pop()();
      }, (x) => (mode === "work") === (x.kind === "work") && !seen.has(Q.id(x)));
      seen.add(Q.id(q));
      if (mode === "work") q.units = rnd.shuffle([q.unit, ...rnd.shuffle(UNITS.filter((u) => u.th !== q.unit.th && u.en !== q.unit.en)).slice(0, 2)]);
      questions.push({ ...q, topic: id, points });
    };
    const before = MP.mode;
    try {
      choice.forEach((id) => add(id, "exam", 1));
      written.forEach((id) => add(id, "work", 5));
    } finally { MP.mode = before; }
    return { ...opts, questions, minutes: size.minutes, total: questions.reduce((a, q) => a + q.points, 0) };
  });

  /* ---------- Marking ---------- */

  /** Work out a typed number sentence. Returns { value, nums } or null when it cannot be read. */
  E.readExpr = (text) => {
    const tokens = String(text).replace(/,/g, "").match(/\d+|[()+−×÷]/g);
    if (!tokens) return null;
    let i = 0;
    const nums = [];
    const atom = () => {
      const t = tokens[i++];
      if (t === "(") { const v = sum(); if (tokens[i++] !== ")") throw 0; return v; }
      if (!/^\d+$/.test(t || "")) throw 0;
      nums.push(+t);
      return +t;
    };
    const product = () => { let v = atom(); while (tokens[i] === "×" || tokens[i] === "÷") v = tokens[i++] === "×" ? v * atom() : v / atom(); return v; };
    const sum = () => { let v = product(); while (tokens[i] === "+" || tokens[i] === "−") v = tokens[i++] === "+" ? v + product() : v - product(); return v; };
    try { const value = sum(); return i === tokens.length ? { value, nums } : null; } catch (e) { return null; }
  };

  /** Points for one answer. Written problems: number sentence 2, answer 2, unit 1. */
  E.mark = (q, a) => {
    if (q.kind === "choice") return { points: a === q.answer ? q.points : 0, parts: null };
    const got = a || {}, x = E.readExpr(got.expr || "");
    const same = x && x.value === q.ans && [...x.nums].sort().join() === [...q.expr.nums].sort().join();
    const parts = { expr: same ? 2 : 0, ans: got.ans !== undefined && got.ans !== "" && +got.ans === q.ans ? 2 : 0, unit: got.unit !== undefined && q.units[got.unit] && q.units[got.unit].th === q.unit.th ? 1 : 0 };
    return { points: parts.expr + parts.ans + parts.unit, parts };
  };

  E.answered = (q, a) => (q.kind === "choice" ? a !== undefined : !!a && !!(a.expr || a.ans));

  /** Thai school grade from a percentage. */
  E.grade = (pc) => [[80, "4"], [75, "3.5"], [70, "3"], [65, "2.5"], [60, "2"], [55, "1.5"], [50, "1"]].find(([min]) => pc >= min)?.[1] || "0";
})();
