/*
 * cartoon.js — plays the cartoon lessons: scenes with talking friends,
 * moving pictures, subtitles and narration in Thai or English.
 */
"use strict";

(function () {
  const { b, L, ui: U, art: A } = MP;
  let P = null; // { ch, i, playing, timer }

  const scenes = () => MP.chapter(P.ch).video;

  MP.cartoon = {
    open(ch) { P = { ch, i: 0, playing: false }; },
    leave() { if (P) { clearTimeout(P.timer); P.run = (P.run || 0) + 1; P.playing = false; } MP.hush(); },
    render(el) {
      const c = MP.chapter(P.ch);
      el.innerHTML = `
        <div class="cinema" style="--c:${c.color}">
          <h1>${L(c.name)}</h1>
          <div class="stage" id="stage"></div>
          <div class="controls">
            <button class="round" id="prevS" aria-label="${L(b("ฉากก่อน", "Previous scene"))}">${U.icon("back")}</button>
            <button class="round big" id="playS"></button>
            <button class="round flip" id="nextS" aria-label="${L(b("ฉากต่อไป", "Next scene"))}">${U.icon("back")}</button>
            <div class="track">${scenes().map((_, i) => `<button data-s="${i}" aria-label="${i + 1}"></button>`).join("")}</div>
          </div>
          <div class="row">${U.btn(L(b("ไปฝึกทำโจทย์", "Go and practise")), `data-go="ch-${P.ch}"`, "go")}</div>
        </div>`;
      U.$("#prevS").onclick = () => jump(Math.max(0, P.i - 1));
      U.$("#nextS").onclick = () => jump(Math.min(scenes().length - 1, P.i + 1));
      U.$("#playS").onclick = () => (P.playing ? pause() : play());
      U.$$("[data-s]", el).forEach((x) => (x.onclick = () => jump(+x.dataset.s)));
      draw(false);
      if (P.playing) run();
    },
  };

  function draw(talking) {
    const s = scenes()[P.i], stage = U.$("#stage");
    if (!stage) return;
    stage.innerHTML = `
      <span class="awning"></span>
      <div class="scene-art">${s.art ? s.art() : ""}</div>
      <div class="talk ${P.i % 2 ? "flipped" : ""} ${talking ? "talking" : ""}">
        <div class="actor">${A.friend(s.who, s.mood)}</div>
        <p class="bubble">${MP.esc(L(s.say))}</p>
      </div>
      ${!P.playing && P.i === 0 && !P.started ? `<button class="bigplay" id="bigplay" aria-label="${L(b("เล่น", "Play"))}">${U.icon("play")}</button>` : ""}`;
    const bp = U.$("#bigplay");
    if (bp) bp.onclick = play;
    U.$$("[data-s]").forEach((x, i) => { x.className = i < P.i ? "past" : i === P.i ? "now" : ""; });
    const btn = U.$("#playS");
    btn.innerHTML = U.icon(P.playing ? "pause" : "play");
    btn.setAttribute("aria-label", L(P.playing ? b("หยุด", "Pause") : b("เล่น", "Play")));
  }

  function play() {
    if (P.i === scenes().length - 1 && P.ended) P.i = 0;
    P.started = P.playing = true; P.ended = false;
    run();
  }
  function pause() { P.playing = false; P.run++; clearTimeout(P.timer); MP.hush(); draw(false); }
  function jump(i) { P.i = i; P.started = true; if (P.playing) run(); else { MP.hush(); draw(false); } }

  /** Show the scene, speak it (or wait for reading time) and go on. */
  function run() {
    const mine = (P.run = (P.run || 0) + 1), s = scenes()[P.i];
    clearTimeout(P.timer);
    draw(true);
    const after = () => {
      if (mine !== P.run || !P.playing) return;
      if (P.i < scenes().length - 1) { P.i++; run(); return; }
      P.playing = false; P.ended = true;
      draw(false);
      if (!MP.state.watched[P.ch]) { MP.state.watched[P.ch] = true; U.reward(2); }
      MP.play("win");
    };
    if (MP.state.sound && MP.hasVoice()) MP.say(s.say).then(() => { if (mine === P.run) P.timer = setTimeout(after, 700); });
    else P.timer = setTimeout(after, 2200 + L(s.say).length * 75);
  }
})();
