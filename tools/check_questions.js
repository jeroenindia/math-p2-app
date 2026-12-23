/*
 * check_questions.js — makes thousands of questions and checks every one.
 * Run:  node tools/check_questions.js
 */
"use strict";
const path = require("path"), fs = require("fs");
globalThis.localStorage = undefined;
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const wanted = [...html.matchAll(/src="(js\/[^"]+)"/g)].map((m) => m[1]).filter((f) => /core|art|explain|questions|topics|chapters|exam\.js/.test(f));
wanted.forEach((f) => require(path.join(__dirname, "..", f)));

const bad = {};
const fail = (id, why, q) => { const k = `${id}: ${why}`; if (!bad[k]) bad[k] = { n: 0, ex: JSON.stringify(q).slice(0, 420) }; bad[k].n++; };
const JUNK = /undefined|NaN|\[object|null|Infinity|\d\.\d{3}/;
const evalText = (t) => Function(`return ${t.replace(/,/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")}`)();

function check(id, q) {
  const texts = [q.ask, ...(q.steps || [])];
  if (!q.steps || !q.steps.length) fail(id, "no explanation", q);
  for (const t of texts) for (const l of ["th", "en"]) {
    if (!t || !t[l]) fail(id, `empty text (${l})`, q);
    else if (JUNK.test(t[l])) fail(id, `junk text (${l})`, q);
  }
  // English text must not hold Thai unless it is quoting Thai on purpose.
  if (/[ก-ฮ]/.test(q.ask.en) && !/c1read|c7date/.test(id + q.topic)) fail(id, "Thai in English question", q);
  // Every "a + b = c" written in a step must be true.
  for (const s of q.steps || []) for (const m of (s.en || "").matchAll(/(?<![\d,.÷×+−(] ?)(\d[\d,]*(?: [+−×÷] \d[\d,]*)+) = (\d[\d,]*)(?! remainder|\d| [a-z]* ?[+−×÷])/g)) {
    try { const v = evalText(m[1]); if (v !== +m[2].replace(/,/g, "")) { if (!/remainder/.test(s.en)) fail(id, `false sum: ${m[0]}`, q); } } catch (e) { fail(id, "bad sum " + m[1], q); }
  }
  for (const lang of ["th", "en"]) { MP.state.lang = lang; for (const a of [q.art, q.exArt]) if (a) { const h = a(); if (/undefined|NaN|\[object/.test(h)) fail(id, "junk picture", q); } }
  if (q.kind === "choice") {
    const keys = q.options.map((o) => JSON.stringify(o.id || o));
    if (q.answer < 0) fail(id, "answer not in options", q);
    if (new Set(keys).size !== keys.length) fail(id, "double option", q);
    if (q.options.length < 2) fail(id, "too few options", q);
    for (const o of q.options) { if (o.html) o.html(); else for (const l of ["th", "en"]) if (!o[l] || JUNK.test(o[l])) fail(id, "junk option", q); }
    const m = q.ask.en.match(/^([\d,().+−×÷ ]+) = □$/); // plain sums: check the marked answer itself
    if (m) { const v = evalText(m[1]), g = +q.options[q.answer].en.replace(/,/g, ""); if (v !== g) fail(id, "WRONG ANSWER", q); }
  } else if (q.kind === "fill") {
    for (const f of q.fields) if (!Number.isInteger(f.ans) || f.ans < 0) fail(id, "bad field answer", q);
    const m = q.ask.en.match(/^([\d,().+−×÷ ]+) = □$/);
    if (m && evalText(m[1]) !== q.fields[0].ans) fail(id, "WRONG ANSWER", q);
  } else if (q.kind === "order") {
    if (q.items.length !== q.answer.length) fail(id, "order length", q);
  } else if (q.kind === "work") {
    if (evalText(q.expr.text) !== q.ans) fail(id, "WRONG ANSWER in work", q);
  } else fail(id, "unknown kind", q);
}

const lone = [];
for (const t of MP.topics) {
  for (const mode of ["practice", "exam"]) for (let r = 0; r < 60; r++) MP.makeSet(t, 10, mode).forEach((q) => { check(`${t.id}/${mode}`, q); if (mode === "exam" && q.kind !== "choice") fail(t.id, "exam question is not multiple choice", q); });
  if (MP.makeSet(t, 10).length < 10) lone.push(t.id);
  t.make.forEach((m) => m());
}
if (MP.exam) {
  for (const p of Object.keys(MP.exam.PAPERS)) for (let s = 1; s <= 60; s++) {
    const e = MP.exam.build({ paper: p, seed: s, size: s % 2 ? "full" : "short" }), again = MP.exam.build({ paper: p, seed: s, size: s % 2 ? "full" : "short" });
    e.questions.forEach((q) => check(`exam ${p}`, q));
    if (JSON.stringify(e) !== JSON.stringify(again)) fail(p, "paper is not repeatable", {});
    if (new Set(e.questions.map(MP.q.id)).size !== e.questions.length) fail(p, "question twice in one paper", {});
    const total = e.questions.reduce((x, q) => x + q.points, 0);
    if (total !== e.total || (s % 2 && total !== 30)) fail(p, `points ${total}`, {});
  }
}
const keys = Object.keys(bad);
console.log(`${MP.topics.length} topics, ${MP.topics.reduce((a, t) => a + t.make.length, 0)} question makers`);
if (lone.length) console.log("few different questions:", lone.join(", "));
keys.forEach((k) => console.log(`✗ ${k} ×${bad[k].n}\n   ${bad[k].ex}`));
console.log(keys.length ? `${keys.length} problems` : "All questions passed");
process.exit(keys.length ? 1 : 0);
