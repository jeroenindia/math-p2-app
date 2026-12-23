/*
 * core.js — shared helpers for the whole app.
 *
 * Everything hangs on one global object, MP ("Math P2"):
 *   MP.b(th, en)     a bilingual text { th, en }
 *   MP.L(text)       that text in the language chosen now
 *   MP.rnd           random helpers; can be seeded so a test paper repeats
 *   MP.state         saved progress (localStorage)
 */
"use strict";

globalThis.MP = globalThis.MP || {};

(function () {
  /* ---------- Bilingual text ---------- */

  /** Make a bilingual text. With one argument the text is the same in both languages. */
  MP.b = (th, en) => ({ th, en: en === undefined ? th : en });

  /** Text in the current language (plain strings pass through). */
  MP.L = (x, lang) => {
    if (x == null) return "";
    if (typeof x === "function") return x(lang || MP.state.lang);
    if (typeof x === "object") return x[lang || MP.state.lang] ?? x.th;
    return String(x);
  };

  MP.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** 1000 -> "1,000" */
  MP.n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  /** 307 -> "๓๐๗" */
  MP.thaiDigits = (x) => MP.n(x).replace(/\d/g, (d) => "๐๑๒๓๔๕๖๗๘๙"[d]);

  /* ---------- Numbers in words ---------- */

  const TH = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
  const EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
    "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  /** 321 -> "สามร้อยยี่สิบเอ็ด" (0 to 1,000) */
  MP.thaiWords = (n) => {
    if (n === 0) return TH[0];
    if (n === 1000) return "หนึ่งพัน";
    const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), u = n % 10;
    let s = h ? TH[h] + "ร้อย" : "";
    if (t) s += (t === 1 ? "" : t === 2 ? "ยี่" : TH[t]) + "สิบ";
    if (u) s += u === 1 && n > 10 ? "เอ็ด" : TH[u];
    return s;
  };

  /** 321 -> "three hundred and twenty-one" */
  MP.englishWords = (n) => {
    if (n === 1000) return "one thousand";
    const h = Math.floor(n / 100), r = n % 100;
    const small = r < 20 ? EN[r] : TENS[Math.floor(r / 10)] + (r % 10 ? "-" + EN[r % 10] : "");
    if (!h) return small;
    return EN[h] + " hundred" + (r ? " and " + small : "");
  };

  /* ---------- Random numbers (seedable) ---------- */

  let next = Math.random;

  /** Small seeded generator (mulberry32). */
  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rnd = {
    /** Whole number from lo to hi, both included. */
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    shuffle: (list) => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample: (list, k) => rnd.shuffle(list).slice(0, k),
    /** Keep drawing until ok(value) is true. */
    until: (draw, ok) => {
      for (let i = 0; i < 500; i++) { const v = draw(); if (ok(v)) return v; }
      throw new Error("rnd.until: no value fits");
    },
    /** Run fn with a fixed seed: the same seed gives the same questions. */
    withSeed: (seed, fn) => {
      const before = next;
      next = seeded(seed);
      try { return fn(); } finally { next = before; }
    },
  };
  MP.rnd = rnd;

  /* ---------- Saved progress ---------- */

  const KEY = "math-p2.v1";
  const FRESH = {
    lang: "th",
    sound: true,
    autoRead: false,
    rate: 0.9,
    stars: 0,
    topics: {},      // topicId -> best stars (1-3)
    watched: {},     // chapter number -> true
    games: {},       // gameId -> best score
    exams: [],       // finished tests, newest first
    running: null,   // a test that was not handed in yet
  };

  MP.state = { ...FRESH };

  MP.load = () => {
    try { Object.assign(MP.state, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* private mode: keep defaults */ }
  };
  MP.save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(MP.state)); } catch (e) { /* storage blocked: progress lasts until the page closes */ }
  };
  MP.reset = () => {
    MP.state = { ...JSON.parse(JSON.stringify(FRESH)), lang: MP.state.lang };
    MP.save();
  };

  /** Stars earned -> number of prizes unlocked (one for every 8 stars). */
  MP.PRIZE_COST = 8;
  MP.addStars = (n) => {
    const before = Math.floor(MP.state.stars / MP.PRIZE_COST);
    MP.state.stars += n;
    MP.save();
    return Math.floor(MP.state.stars / MP.PRIZE_COST) > before; // true = new prize
  };
})();
