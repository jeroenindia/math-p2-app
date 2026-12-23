/*
 * sound.js — reads text aloud in Thai or English (the device's own voices)
 * and plays short game sounds. Works without internet.
 */
"use strict";

(function () {
  const synth = window.speechSynthesis || null;
  let voices = [];
  const load = () => { voices = synth ? synth.getVoices() || [] : []; };
  if (synth) { load(); synth.onvoiceschanged = load; }

  const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const voiceFor = (lang) => {
    const fit = voices.filter((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(lang));
    const score = (v) => (/natural|neural|google|premium|enhanced|samantha|kanya/i.test(v.name) ? 2 : 0) + (/en-us|en-gb|th-th/i.test(v.lang) ? 1 : 0) - (/siri|eloquence|bells|boing|jester|whisper|zarvox|trinoids|organ|cellos|albert|bahh|superstar|wobble|bubbles|good news|bad news/i.test(v.name) ? 5 : 0);
    return fit.sort((a, b) => score(b) - score(a))[0] || null;
  };
  MP.hasVoice = (lang = MP.state.lang) => !!synth && (!!voiceFor(lang) || (IOS && !voices.length));

  /** iPad and iPhone allow speech only after a tap: speak a silent word on the first one. */
  let unlocked = !IOS;
  const unlock = () => {
    if (unlocked || !synth) return;
    unlocked = true;
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u); } catch (e) { /* no speech */ }
  };
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  /** Turn maths signs into words. */
  MP.speakable = (text, lang) => {
    const w = lang === "th"
      ? { "×": " คูณ ", "÷": " หาร ", "+": " บวก ", "−": " ลบ ", "=": " เท่ากับ ", "□": " เท่าไร ", ">": " มากกว่า ", "<": " น้อยกว่า ", "→": " แล้วเป็น " }
      : { "×": " times ", "÷": " divided by ", "+": " plus ", "−": " minus ", "=": " equals ", "□": " what ", ">": " is greater than ", "<": " is less than ", "→": ", then " };
    return text.replace(/<[^>]*>/g, " ").replace(/(\d),(\d{3})/g, "$1$2").replace(/ซม\./g, "เซนติเมตร").replace(/พ\.ศ\./g, "พอสอ").replace(/B\.E\./g, "").replace(/\bcm\b/g, "centimetres").replace(/\bkg\b/g, "kilograms").replace(/\bg\b/g, "grams").replace(/\bm\b/g, "metres").replace(/[×÷+−=□><→]/g, (c) => w[c]);
  };

  let token = 0, keep = null;
  MP.hush = () => { token++; if (synth && (synth.speaking || synth.pending)) synth.cancel(); };

  /** Speak a bilingual text in the current language. Resolves when finished or stopped. */
  MP.say = (text) => {
    const lang = MP.state.lang, busy = synth && (synth.speaking || synth.pending);
    MP.hush();
    if (!MP.hasVoice(lang)) return Promise.resolve(false);
    const mine = token, words = MP.speakable(MP.L(text), lang);
    return new Promise((done) => {
      const u = new SpeechSynthesisUtterance(words), v = voiceFor(lang);
      if (v) u.voice = v;
      u.lang = v ? v.lang : lang === "th" ? "th-TH" : "en-US";
      u.rate = MP.state.rate;
      u.pitch = 1.1;
      const end = () => { clearTimeout(guard); done(mine === token); };
      const guard = setTimeout(end, 3000 + (words.length * 140) / MP.state.rate); // some browsers never say "end"
      u.onend = u.onerror = end;
      keep = u; // Safari forgets utterances nobody holds
      setTimeout(() => { if (mine !== token) return end(); try { synth.resume(); } catch (e) { /* fine */ } synth.speak(u); }, busy ? (IOS ? 120 : 40) : 0);
    });
  };

  /* ---------- Short sounds ---------- */

  let ctx = null;
  const tone = (freq, at, len, type = "sine", vol = 0.16) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02);
  };
  const TUNES = {
    good: [[659, 0, 0.14], [880, 0.1, 0.25]], bad: [[233, 0, 0.2, "triangle"], [196, 0.14, 0.3, "triangle"]], tap: [[520, 0, 0.06]],
    pop: [[300, 0, 0.05, "square", 0.07], [700, 0.03, 0.08]], win: [[523, 0, 0.16], [659, 0.13, 0.16], [784, 0.26, 0.16], [1047, 0.39, 0.45]],
  };
  MP.play = (name) => {
    if (!MP.state.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      TUNES[name].forEach((t) => tone(...t));
    } catch (e) { /* no audio on this device */ }
  };
})();
