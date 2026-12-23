/*
 * games.js — the list of games and the frame around each one: how to play,
 * the explanation line, and the end screen.
 */
"use strict";

(function () {
  const { b, L, ui: U, art: A } = MP;
  let G = null, timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  MP.games = {
    render(el) {
      el.innerHTML = `<h1>${L(b("ซุ้มเกม", "Game stalls"))}</h1><div class="game-grid">${[...MP.gameList].sort((x, y) => x.ch - y.ch).map((g) => `
        <button class="game-card" data-go="game-${g.id}" style="--c:${g.color}"><span class="pic">${g.icon}</span><b>${L(g.name)}</b><small>${L(g.how)}</small><em>${U.t("chapter")} ${g.ch}${MP.state.games[g.id] ? U.stars(MP.state.games[g.id]) : ""}</em></button>`).join("")}</div>`;
    },
  };

  MP.gameView = {
    leave: clear,
    render(el, id) {
      clear();
      G = MP.gameList.find((g) => g.id === id);
      el.innerHTML = `<div class="game" style="--c:${G.color}"><h1>${G.icon} ${L(G.name)}</h1><p class="lead">${L(G.how)}</p><div class="arena" id="arena"></div><div class="why" id="why" aria-live="polite"></div></div>`;
      const arena = U.$("#arena"), why = U.$("#why");
      G.start(arena, {
        point: (good) => MP.play(good ? "good" : "bad"),
        explain: (text, good) => { why.className = `why show ${good === true ? "good" : good === false ? "oops" : ""}`; why.innerHTML = `<span class="friend">${good === false ? A.turtle("think") : A.cat(good ? "wow" : "think")}</span><p>${U.text(text)}</p><span id="whyBtn"></span>`; why.scrollIntoView({ behavior: "smooth", block: "nearest" }); },
        later: (fn, ms) => timers.push(setTimeout(fn, ms)),
        /** Let the child read the explanation, then go on with a button. */
        next: (fn) => { U.$("#whyBtn").innerHTML = U.btn(L(b("ต่อไป", "Next")), 'id="goOn"', "go"); const x = U.$("#goOn"); x.focus({ preventScroll: true }); x.onclick = () => { why.className = "why"; why.innerHTML = ""; fn(); }; },
        end: (score, of) => {
          const stars = score >= of ? 3 : score >= of * 0.7 ? 2 : 1;
          MP.state.games[G.id] = Math.max(MP.state.games[G.id] || 0, stars);
          why.className = "why"; why.innerHTML = "";
          arena.innerHTML = `<div class="end"><div class="friend big">${A.friend(stars === 3 ? "cat" : "chick", "wow")}</div><h2>${L(b(`ได้ ${score} จาก ${of}`, `${score} out of ${of}`))}</h2>${U.stars(stars)}<div class="row">${U.btn(U.t("again"), 'id="againG"', "go")}${U.btn(L(b("เกมอื่น", "Other games")), 'data-go="games"', "ghost")}</div></div>`;
          U.$("#againG").onclick = () => MP.app.redraw();
          MP.play("win"); if (stars === 3) U.confetti();
          U.reward(stars);
        },
      });
    },
  };
})();
