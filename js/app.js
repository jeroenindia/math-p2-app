/*
 * app.js — start-up, moving between screens, the top bar with the Thai /
 * English switch, and the home, chapter, prize and settings screens.
 */
"use strict";

(function () {
  const { b, L, ui: U, art: A } = MP;
  const el = document.getElementById("view");
  let route = "home";

  /** A page inside claude.ai cannot print; the button is hidden there. */
  const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  MP.app = {
    canPrint: () => !framed,
    go(r) { if (location.hash.slice(1) === r) { open(r); } else location.hash = r; },
    redraw: () => draw(),
    drawTop,
  };

  /* ---------- Moving between screens ---------- */

  function open(r) {
    MP.hush();
    MP.cartoon.leave(); MP.examView.leave(); MP.gameView.leave();
    const [name, arg] = [r.split("-")[0], r.split("-").slice(1).join("-")];
    if (name === "practice" && MP.topicById(arg)) MP.practice.start(arg);
    else if (name === "video" && MP.chapters[arg - 1]) MP.cartoon.open(+arg);
    else if (name === "ch" && MP.chapters[arg - 1]) { /* known chapter */ }
    else if (name === "game" && MP.gameList.some((g) => g.id === arg)) { /* known game */ }
    else if (name === "exam" && MP.examView.ready()) { /* running test */ }
    else if (name === "result" && MP.resultView.ready()) { /* finished test */ }
    else if (!["games", "tests", "check", "prizes"].includes(name)) r = "home";
    route = r;
    draw();
    scrollTo(0, 0);
  }

  function draw() {
    const [name, ...rest] = route.split("-"), arg = rest.join("-");
    document.documentElement.lang = MP.state.lang;
    document.body.dataset.page = name;
    ({
      home, ch: () => chapter(+arg), video: () => MP.cartoon.render(el), practice: () => MP.practice.render(el), games: () => MP.games.render(el), game: () => MP.gameView.render(el, arg),
      tests: () => MP.tests.render(el), exam: () => MP.examView.render(el), result: () => MP.resultView.render(el), check: () => MP.checker.render(el), prizes,
    })[name]();
    drawTop();
  }

  /** Screen the back button leads to. */
  const parent = () => { const [name, arg] = route.split("-"); return { ch: "home", video: `ch-${arg}`, practice: `ch-${MP.practice.current() ? MP.topicById(MP.practice.current()).ch : 1}`, game: "games", exam: "tests", result: "tests" }[name] || "home"; };

  function drawTop() {
    const s = MP.state, tab = { ch: "home", video: "home", practice: "home", game: "games", exam: "tests", result: "tests" }[route.split("-")[0]] || route;
    U.$("#top").innerHTML = `
      ${route === "home" ? "" : `<button class="round" data-go="${parent()}" aria-label="${U.t("back")}">${U.icon("back")}</button>`}
      <button class="brand" data-go="home">${U.t("app")}</button>
      <div class="lang" role="group" aria-label="ภาษา / Language"><button data-lang="th" aria-pressed="${s.lang === "th"}">ไทย</button><button data-lang="en" aria-pressed="${s.lang === "en"}">EN</button></div>
      <button class="starcount" data-go="prizes" aria-label="${L(b("ดาวของฉัน", "My stars"))}">★ ${s.stars}</button>
      <button class="round" id="gear" aria-label="${U.t("settings")}">${U.icon("gear")}</button>`;
    U.$("#gear").onclick = settings;
    U.$("#tabs").innerHTML = ["home", "games", "tests", "check", "prizes"].map((k) => `<button data-go="${k}" ${tab === k ? 'aria-current="page"' : ""}>${U.icon(k)}<span>${U.t(k)}</span></button>`).join("");
  }

  /* ---------- Home ---------- */

  function home() {
    const s = MP.state, last = MP.topics.find((t) => !s.topics[t.id]);
    const stall = (c) => {
      const ts = MP.topics.filter((t) => t.ch === c.n), got = ts.reduce((a, t) => a + (s.topics[t.id] || 0), 0);
      return `<button class="stall" data-go="ch-${c.n}" style="--c:${c.color}"><span class="awning"></span><span class="sign">${c.n}</span><span class="pic">${c.icon}</span><b>${L(c.name)}</b><span class="bar"><i style="width:${(got / (ts.length * 3)) * 100}%"></i></span></button>`;
    };
    el.innerHTML = `
      <section class="hero">${A.fair()}
        <div class="hello"><div class="actor">${A.cat("happy")}</div><div class="bubble"><h1>${L(b("เที่ยวงานวัด นับเลขกับนับดาว", "Come to the fair and count with Nap-Dao!"))}</h1></div></div>
      </section>
      <div class="quick">
        <button data-go="${last ? `practice-${last.id}` : "games"}" class="q1">${U.icon("play")}<span><b>${L(b("เรียนต่อ", "Keep learning"))}</b><small>${last ? L(last.name) : ""}</small></span></button>
        <button data-go="games" class="q2">${U.icon("games")}<span><b>${L(b("เล่นเกม", "Play games"))}</b><small>${L(b(`${MP.gameList.length} เกม`, `${MP.gameList.length} games`))}</small></span></button>
        <button data-go="tests" class="q3">${U.icon("tests")}<span><b>${L(b("ลองทำข้อสอบ", "Take a test"))}</b><small>${L(b("กลางปี ปลายปี", "Mid-year, end of year"))}</small></span></button>
        <button data-go="check" class="q4">${U.icon("check")}<span><b>${L(b("ตรวจการบ้าน", "Check my workbook"))}</b><small>${L(b("พร้อมวิธีคิด", "With every step"))}</small></span></button>
      </div>
      <h2>${L(b("เทอม 1 (หนังสือเล่ม 1)", "Term 1 (book 1)"))}</h2><div class="stalls">${MP.chapters.filter((c) => c.term === 1).map(stall).join("")}</div>
      <h2>${L(b("เทอม 2 (หนังสือเล่ม 2)", "Term 2 (book 2)"))}</h2><div class="stalls">${MP.chapters.filter((c) => c.term === 2).map(stall).join("")}</div>`;
  }

  /* ---------- One chapter ---------- */

  function chapter(no) {
    const c = MP.chapter(no), ts = MP.topics.filter((t) => t.ch === no), gs = MP.gameList.filter((g) => g.ch === no);
    el.innerHTML = `
      <div class="chapter" style="--c:${c.color}">
        <header class="banner"><span class="awning"></span><div><small>${U.t("chapter")} ${no}</small><h1>${L(c.name)}</h1></div><span class="pic">${c.icon}</span></header>
        <button class="watch" data-go="video-${no}"><span class="mini">${A.friend(["cat", "chick", "turtle"][no % 3], "happy")}</span><span><b>${L(b("ดูการ์ตูนบทนี้", "Watch the cartoon"))}</b><small>${L(b(`${c.video.length} ฉาก พร้อมเสียงเล่า`, `${c.video.length} scenes, read aloud`))}${MP.state.watched[no] ? " ✓" : ""}</small></span>${U.icon("play")}</button>
        <h2>${L(b("ฝึกทีละเรื่อง", "Practise topic by topic"))}</h2>
        <div class="topics">${ts.map((t) => `
          <article><button data-go="practice-${t.id}"><span><b>${L(t.name)}</b><small>${L(b(`หนังสือเรียนและแบบฝึกหัด ${t.sec}`, `Textbook and workbook ${t.sec}`))}</small></span>${U.stars(MP.state.topics[t.id] || 0)}</button>
          ${t.vids.length ? `<div class="ipst">${U.icon("film")}<span>${L(b("วิดีโอครู สสวท.", "IPST teacher videos (Thai)"))}</span>${t.vids.map((v, i) => `<a href="${MP.ipstVideo(no, v)}" target="_blank" rel="noopener">${i + 1}</a>`).join("")}</div>` : ""}</article>`).join("")}</div>
        ${gs.length ? `<h2>${L(b("เกมของบทนี้", "Games for this chapter"))}</h2><div class="game-grid">${gs.map((g) => `<button class="game-card" data-go="game-${g.id}" style="--c:${g.color}"><span class="pic">${g.icon}</span><b>${L(g.name)}</b><small>${L(g.how)}</small></button>`).join("")}</div>` : ""}
      </div>`;
  }

  /* ---------- Prizes and settings ---------- */

  function prizes() {
    const s = MP.state.stars, won = Math.floor(s / MP.PRIZE_COST), left = MP.PRIZE_COST - (s % MP.PRIZE_COST);
    el.innerHTML = `
      <h1>${L(b("ชั้นวางรางวัล", "My prize shelf"))}</h1>
      <p class="lead">${L(b(`มีดาว ${s} ดวง เก็บอีก ${left} ดวงจะได้รางวัลชิ้นต่อไป`, `You have ${s} stars. ${left} more for the next prize`))}</p>
      <div class="shelf">${MP.PRIZES.map((p, i) => `<div class="${i < won ? "won" : ""}"><span>${i < won ? p.pic : "?"}</span><small>${i < won ? L(p.name) : `★ ${(i + 1) * MP.PRIZE_COST}`}</small></div>`).join("")}</div>`;
  }

  function settings() {
    const s = MP.state, tick = (k, t) => `<label class="tick"><input type="checkbox" data-set="${k}" ${s[k] ? "checked" : ""}> ${L(t)}</label>`;
    const close = U.popup(`
      <h2>${U.t("settings")}</h2>
      ${tick("sound", b("เปิดเสียง", "Sound on"))}
      ${tick("autoRead", b("อ่านโจทย์ให้ฟังทุกข้อ", "Read every question aloud"))}
      <label class="tick">${L(b("ความเร็วเสียงอ่าน", "Reading speed"))} <input type="range" id="rate" min="0.6" max="1.2" step="0.1" value="${s.rate}"></label>
      ${MP.hasVoice() ? U.btn(L(b("ลองฟังเสียง", "Try the voice")), 'id="tryV"', "small") : `<p class="warn">${L(b("เครื่องนี้ยังไม่มีเสียงภาษาไทย ติดตั้งได้ในตั้งค่าของเครื่อง หัวข้อแปลงข้อความเป็นเสียง", "This device has no English voice. You can add one in the device settings under text-to-speech"))}</p>`}
      <hr>
      ${U.btn(L(b("ลบดาวและคะแนนทั้งหมด", "Erase all stars and scores")), 'id="wipe"', "small ghost")}
      <div class="row">${U.btn(U.t("close"), "data-close", "go")}</div>`);
    U.$$("[data-set]").forEach((x) => (x.onchange = () => { s[x.dataset.set] = x.checked; MP.save(); if (!s.sound) MP.hush(); }));
    U.$("#rate").onchange = (e) => { s.rate = +e.target.value; MP.save(); };
    const tv = U.$("#tryV"); if (tv) tv.onclick = () => MP.say(b("สวัสดี มานับเลขกัน", "Hello! Let's count together"));
    U.$("#wipe").onclick = () => { close(); U.confirm(b("ลบดาว รางวัล และผลสอบทั้งหมด เอาคืนไม่ได้นะ", "Erase all stars, prizes and test results? This cannot be undone"), b("ลบทั้งหมด", "Erase"), b("เก็บไว้", "Keep them"), () => { MP.reset(); MP.app.go("home"); }); };
  }

  /* ---------- Start ---------- */

  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]"), l = e.target.closest("[data-lang]");
    if (g) MP.app.go(g.dataset.go);
    if (l && l.dataset.lang !== MP.state.lang) { MP.hush(); MP.state.lang = l.dataset.lang; MP.save(); draw(); } // the same question stays, in the other language
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { U.$("#layer").innerHTML = ""; return; }
    if (U.$("#layer").firstChild || /INPUT/.test(e.target.tagName)) return;
    const k = U.keyOf(e), v = { practice: MP.practice, check: MP.checker, exam: MP.examView }[route.split("-")[0]];
    if (!k || !v || !v.key) return;
    if (k === "enter" && e.target.tagName === "BUTTON" && !e.target.matches(".field, [data-key]")) return; // Enter already presses the button
    e.preventDefault();
    v.key(k);
  });
  window.addEventListener("hashchange", () => open(location.hash.slice(1) || "home"));

  MP.load();
  open(location.hash.slice(1) || "home");
})();
