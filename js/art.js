/*
 * art.js — all pictures, drawn as inline SVG or HTML so the app works offline.
 *
 * MP.art.*  returns an HTML string. Parts that may appear one after the
 * other in a cartoon carry class "pop" and a --i order number (see app.css).
 */
"use strict";

(function () {
  const { b, L, n } = MP;
  const A = {};
  MP.art = A;

  const svg = (w, h, body, cls = "") =>
    `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" style="--w:${w}" role="img" aria-hidden="true">${body}</svg>`;
  const pop = (i) => `class="pop" style="--i:${i}"`;
  const INK = "#3b1f4a";
  A.svg = svg;

  /* ================= The three cartoon friends ================= */

  /** Nap-Dao, the Siamese cat who counts stars. mood: happy | think | wow */
  A.cat = (mood = "happy") => svg(120, 130, `
    <path d="M92 104 q26 -4 20 -30 q-2 -9 -9 -6 q6 22 -16 24z" fill="#5b3a37"/>
    <ellipse cx="60" cy="98" rx="33" ry="28" fill="#fbeedd"/>
    <ellipse cx="60" cy="104" rx="19" ry="19" fill="#fff"/>
    <g class="talk-head">
      <path d="M24 44 L22 8 L52 24z M96 44 L98 8 L68 24z" fill="#5b3a37"/>
      <path d="M29 34 L28 18 L42 26z M91 34 L92 18 L78 26z" fill="#f59aa8"/>
      <ellipse cx="60" cy="50" rx="42" ry="35" fill="#fbeedd"/>
      <path d="M60 32 q24 0 25 22 q-2 25 -25 27 q-23 -2 -25 -27 q1 -22 25 -22z" fill="#8a5e55"/>
      ${[42, 78].map((x) => `<ellipse class="blink" cx="${x}" cy="49" rx="9.5" ry="${mood === "wow" ? 12 : 10.5}" fill="#fff"/><circle cx="${x + (mood === "think" ? 3 : 0)}" cy="${mood === "think" ? 45 : 50}" r="6.4" fill="#1d8fd6"/><circle cx="${x + (mood === "think" ? 3 : 0)}" cy="${mood === "think" ? 45 : 50}" r="3.4" fill="#1c1024"/><circle cx="${x - 2}" cy="46" r="2.1" fill="#fff"/>`).join("")}
      <path d="M55 61 h10 l-5 6z" fill="#2c1720"/>
      <path class="mouth" d="${mood === "wow" ? "M54 70 q6 11 12 0z" : "M50 69 q5 6 10 0 q5 6 10 0"}" fill="${mood === "wow" ? "#e4415f" : "none"}" stroke="#2c1720" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M24 58 h-15 M25 64 l-14 5 M96 58 h15 M95 64 l14 5" stroke="#5b3a37" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <path d="M36 82 q24 13 48 0 v8 q-24 13 -48 0z" fill="#e8336d"/>
    <path d="M60 90 l3.4 6.8 7.6 1.1 -5.5 5.3 1.3 7.5 -6.8 -3.5 -6.8 3.5 1.3 -7.5 -5.5 -5.3 7.6 -1.1z" fill="#ffc62b" stroke="#c98a00"/>
    <ellipse cx="42" cy="123" rx="11" ry="6" fill="#5b3a37"/><ellipse cx="78" cy="123" rx="11" ry="6" fill="#5b3a37"/>`, "actor-svg");

  /** Khai-Tom, the little chick. */
  A.chick = (mood = "happy") => svg(120, 130, `
    <path d="M44 122 v-10 M76 122 v-10 M36 124 h15 M69 124 h15" stroke="#f0801a" stroke-width="5" stroke-linecap="round"/>
    <g class="talk-head">
      <path d="M52 22 q-4 -16 6 -14 q2 -10 10 -2 q10 0 2 16z" fill="#e8336d"/>
      <ellipse cx="60" cy="68" rx="44" ry="48" fill="#ffd84a"/>
      <ellipse cx="60" cy="86" rx="28" ry="26" fill="#fff2b8"/>
      <circle class="blink" cx="43" cy="52" r="6.5" fill="#1c1024"/><circle class="blink" cx="77" cy="52" r="6.5" fill="#1c1024"/>
      <circle cx="41" cy="50" r="2.2" fill="#fff"/><circle cx="75" cy="50" r="2.2" fill="#fff"/>
      <ellipse cx="30" cy="65" rx="6.5" ry="4.5" fill="#ff9e7a"/><ellipse cx="90" cy="65" rx="6.5" ry="4.5" fill="#ff9e7a"/>
      <path class="mouth" d="${mood === "wow" ? "M48 60 L60 55 L72 60 L60 78z" : "M49 61 L60 56 L71 61 L60 69z"}" fill="#f0801a" stroke="#b85700" stroke-width="1.5"/>
    </g>
    <path class="wave" d="M18 72 q-14 12 -6 28 q12 0 16 -14z" fill="#f7bd1e"/><path d="M102 72 q14 12 6 28 q-12 0 -16 -14z" fill="#f7bd1e"/>`, "actor-svg");

  /** Cha-Cha, the slow and careful turtle. */
  A.turtle = (mood = "happy") => svg(120, 130, `
    <ellipse cx="32" cy="116" rx="13" ry="9" fill="#6fbf4b"/><ellipse cx="86" cy="116" rx="13" ry="9" fill="#6fbf4b"/>
    <path d="M12 104 q-2 -46 48 -48 q50 2 48 48z" fill="#b5652c"/>
    <path d="M12 104 q48 14 96 0 v8 q-48 12 -96 0z" fill="#f2cf8c"/>
    <path d="M60 60 l16 10 -5 18 h-22 l-5 -18z M44 70 l-24 14 M76 70 l24 14 M49 88 l-8 18 M71 88 l8 18" fill="#cf8143" stroke="#8a4517" stroke-width="3" stroke-linejoin="round"/>
    <g class="talk-head">
      <ellipse cx="60" cy="36" rx="30" ry="28" fill="#86d35f"/>
      <circle class="blink" cx="49" cy="33" r="8" fill="#fff"/><circle class="blink" cx="71" cy="33" r="8" fill="#fff"/>
      <circle cx="${mood === "think" ? 51 : 50}" cy="${mood === "think" ? 30 : 34}" r="4" fill="#1c1024"/><circle cx="${mood === "think" ? 73 : 70}" cy="${mood === "think" ? 30 : 34}" r="4" fill="#1c1024"/>
      <g fill="none" stroke="#3b1f4a" stroke-width="2.4"><circle cx="49" cy="33" r="10.5"/><circle cx="71" cy="33" r="10.5"/><path d="M59.5 33 h1"/></g>
      <path class="mouth" d="${mood === "wow" ? "M52 50 q8 11 16 0z" : "M50 50 q10 8 20 0"}" fill="${mood === "wow" ? "#e4415f" : "none"}" stroke="#2f6b1c" stroke-width="2.6" stroke-linecap="round"/>
    </g>`, "actor-svg");

  A.friend = (who, mood) => (A[who] || A.cat)(mood);

  /* ================= Numbers ================= */

  /** Base-ten blocks: hundreds squares, tens rods and ones (like the book's แผ่นตาราง). */
  A.blocks = (num, color = "#f5b22e") => {
    const h = Math.floor(num / 100), t = Math.floor((num % 100) / 10), u = num % 10;
    let x = 4, i = 0, s = "";
    const cell = 5, line = "#a86a00";
    const grid = (x0, y0, cols, rows, k) => {
      let p = "";
      for (let c = 1; c < cols; c++) p += `M${x0 + c * cell} ${y0} v${rows * cell}`;
      for (let r = 1; r < rows; r++) p += `M${x0} ${y0 + r * cell} h${cols * cell}`;
      return `<g ${pop(k)}><rect x="${x0}" y="${y0}" width="${cols * cell}" height="${rows * cell}" fill="${color}" stroke="${line}" stroke-width="1.2"/><path d="${p}" stroke="${line}" stroke-width=".5"/></g>`;
    };
    const flats = Math.min(h, 10);
    for (let k = 0; k < flats; k++) s += grid(x + (k % 5) * 55, 4 + Math.floor(k / 5) * 56, 10, 10, i++);
    if (flats) x += Math.min(flats, 5) * 55 + 6;
    for (let k = 0; k < t; k++) s += grid(x + k * 9, 4, 1, 10, i++);
    if (t) x += t * 9 + 8;
    for (let k = 0; k < u; k++) s += grid(x + (k % 3) * 9, 4 + Math.floor(k / 3) * 9, 1, 1, i++);
    if (u) x += 27;
    return svg(Math.max(x + 4, 60), flats > 5 ? 116 : 60, s, "blocks");
  };

  /** Place-value table with one row. */
  A.placeTable = (num, mark = -1) => {
    const d = String(num).padStart(3, "0").slice(-3).split("");
    const heads = [b("หลักร้อย", "hundreds"), b("หลักสิบ", "tens"), b("หลักหน่วย", "ones")];
    return `<table class="place"><tr>${heads.map((x) => `<th>${L(x)}</th>`).join("")}</tr><tr>${d.map((x, i) => `<td class="${i === mark ? "mark" : ""}">${num < 100 && i === 0 ? "" : x}</td>`).join("")}</tr></table>`;
  };

  /** A row of number boxes; null shows an empty box. */
  A.numberRow = (list, jump = "") =>
    `<div class="numrow">${list.map((x, i) => `<span class="numbox ${x == null ? "gap" : ""} pop" style="--i:${i}">${x == null ? "?" : n(x)}</span>${jump && i < list.length - 1 ? `<small>${jump}</small>` : ""}`).join("")}</div>`;

  /** Number line with jumps. from..to with a tick each `step`; hops = [[a, b, label]] */
  A.numberLine = (from, to, step, hops = []) => {
    const W = 460, X = (v) => 20 + ((v - from) / (to - from)) * (W - 40);
    let s = `<path d="M10 70 H${W - 10}" stroke="${INK}" stroke-width="2.5"/>`;
    for (let v = from; v <= to; v += step) s += `<path d="M${X(v)} 64 v12" stroke="${INK}" stroke-width="2"/><text x="${X(v)}" y="92" font-size="13" text-anchor="middle" fill="${INK}">${v}</text>`;
    hops.forEach(([p, q, label], i) => {
      const m = (X(p) + X(q)) / 2;
      s += `<g ${pop(i)}><path d="M${X(p)} 62 Q${m} 18 ${X(q)} 62" fill="none" stroke="#e8336d" stroke-width="3"/><circle cx="${X(q)}" cy="62" r="4" fill="#e8336d"/><text x="${m}" y="28" font-size="14" font-weight="700" text-anchor="middle" fill="#c01c54">${label}</text></g>`;
    });
    return svg(W, 98, s);
  };

  /* ================= Column arithmetic (การตั้งบวก ลบ คูณ) ================= */

  /**
   * rows: numbers from top to bottom; op: + − ×; result: number or null (hidden)
   * notes: small digits above the top row, keyed by place (0 = ones)
   */
  A.column = (rows, op, result = null, notes = {}, struck = []) => {
    const width = Math.max(...rows.concat(result ?? 0).map((x) => String(x).length));
    const cells = (x, cls = "") => String(x).padStart(width, " ").split("").map((c, i) => {
      const place = width - 1 - i;
      return `<td class="${cls} ${cls === "upper" && struck.includes(place) ? "struck" : ""}">${c === " " ? "" : c}</td>`;
    }).join("");
    const noteRow = `<tr class="note">${Array.from({ length: width }, (_, i) => `<td>${notes[width - 1 - i] ?? ""}</td>`).join("")}<td></td></tr>`;
    return `<table class="column" aria-label="${rows.join(" " + op + " ")}">${noteRow}${rows.map((r, i) => `<tr>${cells(r, i ? "" : "upper")}<td class="op">${i === rows.length - 1 ? op : ""}</td></tr>`).join("")}<tr class="sum">${result == null ? `<td colspan="${width}">?</td>` : cells(result)}<td></td></tr></table>`;
  };

  /* ================= Groups of things ================= */

  /** g plates with k things on each (การคูณ / การหาร). `left` loose things = remainder. */
  A.groups = (g, k, thing = "🍓", left = 0) => {
    let i = 0;
    const plate = () => `<span class="plate pop" style="--i:${i++}">${thing.repeat(0)}${Array.from({ length: k }, () => `<i>${thing}</i>`).join("")}</span>`;
    return `<div class="groups">${Array.from({ length: g }, plate).join("")}${left ? `<span class="plate loose pop" style="--i:${i}">${Array.from({ length: left }, () => `<i>${thing}</i>`).join("")}</span>` : ""}</div>`;
  };

  /** A pile of `total` things in rows of `per`. */
  A.pile = (total, thing = "🍓", per = 10, circle = 0) => {
    let s = "";
    if (circle) {
      const full = Math.floor(total / circle), rest = total % circle;
      return A.groups(full, circle, thing, rest);
    }
    for (let i = 0; i < total; i += per) s += `<div>${Array.from({ length: Math.min(per, total - i) }, () => `<i>${thing}</i>`).join("")}</div>`;
    return `<div class="pile">${s}</div>`;
  };

  /** r rows and c columns of dots. */
  A.array = (r, c, thing = "🔵") =>
    `<div class="pile array">${Array.from({ length: r }, (_, i) => `<div class="pop" style="--i:${i}">${`<i>${thing}</i>`.repeat(c)}</div>`).join("")}</div>`;

  /** Bar model: two bars to compare, or one split bar. */
  A.bars = (parts, whole) => {
    const sum = parts.reduce((a, p) => a + p.v, 0);
    return `<div class="barmodel">${parts.map((p, i) => `<span class="pop" style="--i:${i};flex:${Math.max(p.v / sum, 0.18)};background:${["#ffd35c", "#8fdcf2", "#ffb3c7"][i % 3]}">${p.t}</span>`).join("")}<b>${whole}</b></div>`;
  };

  /* ================= Length ================= */

  /** A thing lying on a cm ruler, from cm `from` to cm `to`. */
  A.ruler = (from, to, color = "#e8336d", max = 15) => {
    const u = 30, X = (v) => 14 + v * u;
    let s = `<rect x="6" y="52" width="${max * u + 16}" height="40" rx="4" fill="#ffe08a" stroke="#b98500" stroke-width="1.5"/>`;
    for (let v = 0; v <= max * 10; v++) s += `<path d="M${X(v / 10)} 52 v${v % 10 === 0 ? 14 : v % 5 === 0 ? 9 : 5}" stroke="#6b4b00" stroke-width="${v % 10 ? 0.7 : 1.6}"/>`;
    for (let v = 0; v <= max; v++) s += `<text x="${X(v)}" y="84" font-size="14" text-anchor="middle" fill="#4a3400">${v}</text>`;
    s += `<rect x="${X(from)}" y="20" width="${(to - from) * u}" height="22" rx="4" fill="${color}"/><path d="M${X(from) + 6} 27 h${(to - from) * u - 12}" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`;
    s += `<path d="M${X(from)} 14 v38 M${X(to)} 14 v38" stroke="${INK}" stroke-dasharray="4 3" stroke-width="1.4"/>`;
    return svg(max * u + 30, 98, s);
  };

  /** Labelled coloured ribbons: [{t, v, c}] drawn to scale. */
  A.ribbons = (list) => {
    const max = Math.max(...list.map((x) => x.v));
    return `<div class="ribbons">${list.map((x, i) => `<div><b>${L(x.name)}</b><span class="pop" style="--i:${i};width:${Math.max(24, (x.v / max) * 100)}%;background:${x.c}">${L(x.t)}</span></div>`).join("")}</div>`;
  };

  /* ================= Weight ================= */

  /** Spring scale. grams 0-5000; each small tick = 100 g (1 ขีด). */
  A.scale = (grams, thing = "🍉") => {
    const cx = 90, cy = 124, ang = (g) => (g / 5000) * 2 * Math.PI - Math.PI / 2;
    let s = `<text x="${cx}" y="44" font-size="38" text-anchor="middle">${thing}</text><path d="M34 50 h112 l-14 12 h-84z" fill="#c9ced6" stroke="#7c8594"/><rect x="82" y="60" width="16" height="12" fill="#7c8594"/><rect x="26" y="68" width="128" height="132" rx="20" fill="#8a4fd0"/><circle cx="${cx}" cy="${cy}" r="52" fill="#fff" stroke="#4d2190" stroke-width="3"/>`;
    for (let g = 0; g < 5000; g += 100) {
      const a = ang(g), r = g % 1000 === 0 ? 39 : g % 500 === 0 ? 42 : 46;
      s += `<path d="M${cx + 50 * Math.cos(a)} ${cy + 50 * Math.sin(a)} L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}" stroke="${INK}" stroke-width="${g % 1000 ? 1 : 2.4}"/>`;
      if (g % 1000 === 0) s += `<text x="${cx + 30 * Math.cos(a)}" y="${cy + 30 * Math.sin(a) + 5}" font-size="14" font-weight="700" text-anchor="middle" fill="${INK}">${g / 1000}</text>`;
    }
    const a = ang(grams);
    s += `<g class="needle"><path d="M${cx - 9 * Math.cos(a)} ${cy - 9 * Math.sin(a)} L${cx + 45 * Math.cos(a)} ${cy + 45 * Math.sin(a)}" stroke="#e0183f" stroke-width="3.4" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="5" fill="#e0183f"/><text x="${cx}" y="193" font-size="12" text-anchor="middle" fill="#fff">${L(b("กิโลกรัม", "kilograms"))}</text>`;
    return svg(180, 202, s, "scale");
  };

  /** Two-pan balance: which side is heavier? */
  A.balance = (left, right, tilt) => svg(260, 120, `
    <path d="M130 30 v72 M96 106 h68" stroke="#7a4a1e" stroke-width="7" stroke-linecap="round"/>
    <g transform="rotate(${tilt * 9} 130 32)"><path d="M46 32 h168" stroke="#7a4a1e" stroke-width="6" stroke-linecap="round"/>
    <path d="M46 34 l-26 34 h52z M214 34 l-26 34 h52z" fill="none" stroke="#7a4a1e" stroke-width="1.6"/><path d="M14 68 h64 q-32 22 -64 0z M182 68 h64 q-32 22 -64 0z" fill="#f5b22e" stroke="#a86a00"/>
    <text x="46" y="66" font-size="30" text-anchor="middle">${left}</text><text x="214" y="66" font-size="30" text-anchor="middle">${right}</text></g><circle cx="130" cy="30" r="7" fill="#e8336d"/>`);

  /* ================= Volume ================= */

  const LIQUID = { red: "#f0525b", orange: "#ff9d2e", blue: "#4bb8f0", green: "#58c26a", purple: "#9a63d8", white: "#e9eef5" };

  /** A jar holding `level` of `cap` litres, with a mark at each litre. */
  A.jar = (level, cap, color = "blue", label = "", marks = true) => {
    const H = 100, y = 18 + H - (level / cap) * H;
    let s = `<path d="M18 14 h64 v98 q0 10 -10 10 h-44 q-10 0 -10 -10z" fill="#f3fbff" stroke="#6c8ba0" stroke-width="3"/>`;
    s += level > 0 ? `<path d="M20 ${y} h60 v${118 - y - 6} q0 8 -8 8 h-44 q-8 0 -8 -8z" fill="${LIQUID[color] || color}" class="liquid"/>` : "";
    if (marks) for (let k = 1; k <= cap; k++) { const v = 18 + H - (k / cap) * H; s += `<path d="M20 ${v} h14" stroke="#33475a" stroke-width="1.6"/>${cap <= 10 ? `<text x="38" y="${v + 4}" font-size="10" fill="#22303c">${k}</text>` : ""}`; }
    s += `<rect x="13" y="8" width="74" height="8" rx="3" fill="#c7d6e0" stroke="#6c8ba0"/><text x="50" y="140" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${label}</text>`;
    return svg(100, 146, s, "jar");
  };

  /** A row of k equal cups / spoons used to measure. */
  A.cups = (k, thing = "🥛") => `<div class="pile cups"><div>${Array.from({ length: k }, (_, i) => `<i class="pop" style="--i:${i}">${thing}</i>`).join("")}</div></div>`;

  /* ================= Time ================= */

  /** Analogue clock. */
  A.clock = (h, m, note = "") => {
    const P = (r, deg) => [60 + r * Math.sin((deg * Math.PI) / 180), 60 - r * Math.cos((deg * Math.PI) / 180)];
    let s = `<circle cx="60" cy="60" r="55" fill="#fff" stroke="#5a37a6" stroke-width="6"/>`;
    for (let k = 0; k < 60; k++) { const [x1, y1] = P(50, k * 6), [x2, y2] = P(k % 5 ? 47.5 : 45, k * 6); s += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="${k % 5 ? 0.7 : 1.8}"/>`; }
    for (let k = 1; k <= 12; k++) { const [x, y] = P(36.5, k * 30); s += `<text x="${x}" y="${y + 4.4}" font-size="12.5" font-weight="700" text-anchor="middle" fill="${INK}">${k}</text>`; }
    const [hx, hy] = P(24, (h % 12) * 30 + m / 2), [mx, my] = P(41, m * 6);
    s += `<path d="M60 60 L${hx} ${hy}" stroke="#1766c2" stroke-width="5.4" stroke-linecap="round"/><path d="M60 60 L${mx} ${my}" stroke="#e0183f" stroke-width="3.2" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="${INK}"/>`;
    if (note) s += `<text x="60" y="134" font-size="13" text-anchor="middle" fill="${INK}">${note}</text>`;
    return svg(120, note ? 140 : 120, s, "clock");
  };

  const two = (x) => String(x).padStart(2, "0");
  A.hhmm = (h, m) => `${two(h)}:${two(m)}`;
  A.digital = (h, m) => `<div class="digital">${two(h)}:${two(m)}</div>`;

  /** Month names, full and short, Thai and English. */
  A.MONTHS = [
    ["มกราคม", "ม.ค.", "January", "Jan", 31], ["กุมภาพันธ์", "ก.พ.", "February", "Feb", 28], ["มีนาคม", "มี.ค.", "March", "Mar", 31],
    ["เมษายน", "เม.ย.", "April", "Apr", 30], ["พฤษภาคม", "พ.ค.", "May", "May", 31], ["มิถุนายน", "มิ.ย.", "June", "Jun", 30],
    ["กรกฎาคม", "ก.ค.", "July", "Jul", 31], ["สิงหาคม", "ส.ค.", "August", "Aug", 31], ["กันยายน", "ก.ย.", "September", "Sep", 30],
    ["ตุลาคม", "ต.ค.", "October", "Oct", 31], ["พฤศจิกายน", "พ.ย.", "November", "Nov", 30], ["ธันวาคม", "ธ.ค.", "December", "Dec", 31],
  ];
  A.DAYS = [b("อาทิตย์", "Sunday"), b("จันทร์", "Monday"), b("อังคาร", "Tuesday"), b("พุธ", "Wednesday"), b("พฤหัสบดี", "Thursday"), b("ศุกร์", "Friday"), b("เสาร์", "Saturday")];
  A.month = (m) => b(A.MONTHS[m][0], A.MONTHS[m][2]);

  /** One month page. first = weekday of day 1 (0 = Sunday). */
  A.calendar = (m, yearBE, first, days, mark = 0) => {
    const heads = L({ th: "อา. จ. อ. พ. พฤ. ศ. ส.", en: "Sun Mon Tue Wed Thu Fri Sat" }).split(" ");
    let cells = "", rows = "";
    for (let i = 0; i < 42; i++) {
      const d = i - first + 1;
      cells += `<td class="${d === mark ? "mark" : ""} ${i % 7 === 0 ? "sun" : ""}">${d >= 1 && d <= days ? d : ""}</td>`;
      if (i % 7 === 6) { if (d - 6 <= days) rows += `<tr>${cells}</tr>`; cells = ""; }
    }
    return `<table class="calendar"><caption>${L(A.month(m))} ${L(b(yearBE, `${yearBE - 543}`))}</caption><tr>${heads.map((x) => `<th>${x}</th>`).join("")}</tr>${rows}</table>`;
  };

  /* ================= Shapes ================= */

  A.COLORS = ["#e8336d", "#ffb51f", "#19a7b8", "#6cbf3a", "#7f56d9", "#f2762e"];

  /** Points of a polygon; stretch and wobble make it irregular like in the book. */
  A.polyPoints = (sides, cx, cy, r, rot = 0, sx = 1, wobble = []) =>
    Array.from({ length: sides }, (_, i) => {
      const a = rot + (i / sides) * 2 * Math.PI - Math.PI / 2, rr = r * (1 + (wobble[i] || 0));
      return `${(cx + rr * sx * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
    }).join(" ");

  /** kind: 3..8 (sides) | circle | oval | cuboid | ball | can | star | heart */
  A.shapeBody = (kind, color, cx = 50, cy = 50, r = 40, opt = {}) => {
    const st = `fill="${color}" stroke="${INK}" stroke-width="${opt.sw || 2.5}" stroke-linejoin="round"`;
    if (typeof kind === "number") {
      const rot = opt.rot ?? (kind === 4 ? Math.PI / 4 : kind === 8 ? Math.PI / 8 : 0);
      return `<polygon points="${A.polyPoints(kind, cx, cy, r, rot, opt.sx, opt.wobble)}" ${st}/>`;
    }
    const k = r / 40;
    const g = (body) => `<g transform="translate(${cx - 50 * k} ${cy - 50 * k}) scale(${k})">${body}</g>`;
    switch (kind) {
      case "circle": return `<circle cx="${cx}" cy="${cy}" r="${r * 0.9}" ${st}/>`;
      case "oval": return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.6}" ${st}/>`;
      case "cuboid": return g(`<path d="M12 40 L34 22 H90 L68 40z" ${st}/><path d="M68 40 L90 22 V62 L68 80z" ${st} style="filter:brightness(.78)"/><rect x="12" y="40" width="56" height="40" ${st} style="filter:brightness(.92)"/>`);
      case "ball": return g(`<circle cx="50" cy="50" r="37" ${st}/><path d="M13 50 q37 22 74 0" fill="none" stroke="${INK}" stroke-width="1.6"/><path d="M13 50 q37 -22 74 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 4"/><ellipse cx="37" cy="32" rx="10" ry="6" fill="#fff" opacity=".7"/>`);
      case "can": return g(`<path d="M22 24 v52 q28 20 56 0 v-52z" ${st}/><ellipse cx="50" cy="24" rx="28" ry="10" ${st} style="filter:brightness(1.12)"/>`);
      case "star": return g(`<path d="M50 10 L61 37 L90 39 L68 58 L75 87 L50 71 L25 87 L32 58 L10 39 L39 37z" ${st}/>`);
      case "heart": return g(`<path d="M50 86 C10 56 12 18 34 18 Q46 18 50 32 Q54 18 66 18 C88 18 90 56 50 86z" ${st}/>`);
    }
    return "";
  };
  A.shape = (kind, color = "#19a7b8", opt = {}) => svg(100, 100, A.shapeBody(kind, color, 50, 50, 40, opt), "shape");

  A.SHAPE_NAMES = {
    3: b("รูปสามเหลี่ยม", "triangle"), 4: b("รูปสี่เหลี่ยม", "quadrilateral"), 5: b("รูปห้าเหลี่ยม", "pentagon"), 6: b("รูปหกเหลี่ยม", "hexagon"),
    7: b("รูปเจ็ดเหลี่ยม", "heptagon"), 8: b("รูปแปดเหลี่ยม", "octagon"), circle: b("วงกลม", "circle"), oval: b("วงรี", "oval"),
    cuboid: b("ทรงสี่เหลี่ยมมุมฉาก", "cuboid"), ball: b("ทรงกลม", "sphere"), star: b("รูปดาว", "star"), heart: b("รูปหัวใจ", "heart"),
  };

  /** Row of shapes; {gap:true} draws a question mark box. */
  A.shapeRow = (items, size = 56) => {
    const w = size + 8;
    return svg(items.length * w, size + 8, items.map((it, i) => {
      const cx = i * w + w / 2, cy = size / 2 + 4;
      if (it.gap) return `<rect x="${cx - size / 2 + 3}" y="7" width="${size - 6}" height="${size - 6}" rx="10" fill="#fff" stroke="#e8336d" stroke-width="3" stroke-dasharray="6 5"/><text x="${cx}" y="${cy + 9}" font-size="26" font-weight="700" text-anchor="middle" fill="#e8336d">?</text>`;
      return `<g ${pop(i)}>${A.shapeBody(it.k, it.c, cx, cy, (size / 2 - 2) * (it.s || 1), { rot: it.rot, sw: 2 })}</g>`;
    }).join(""), "shaperow");
  };

  /* ================= Picture graph ================= */

  /** rows: [{name, count}] with count already divided by `per`; half = draws half a picture. */
  A.pictograph = (title, rows, icon, per, unit) => `
    <div class="picto"><b>${L(title)}</b><table>${rows.map((r, i) => `<tr><th>${L(r.name)}</th><td>${Array.from({ length: Math.floor(r.count) }, () => `<i class="pop" style="--i:${i}">${icon}</i>`).join("")}</td></tr>`).join("")}</table>
    <p>${L(b(`กำหนดให้ ${icon} 1 รูป แทน ${per} ${unit.th}`, `Each ${icon} stands for ${per} ${unit.en}`))}</p></div>`;

  /* ================= Money ================= */

  A.MONEY = [500, 100, 50, 20, 10, 5, 2, 1];
  const NOTE = { 500: "#9b6bd6", 100: "#e2575c", 50: "#4a90d9", 20: "#4cae5f" };
  A.money = (v) => v >= 20
    ? svg(96, 50, `<rect x="2" y="2" width="92" height="46" rx="5" fill="${NOTE[v]}" stroke="${INK}" stroke-width="1.6"/><rect x="8" y="8" width="80" height="34" rx="3" fill="none" stroke="#fff" stroke-opacity=".6"/><text x="48" y="33" font-size="24" font-weight="700" text-anchor="middle" fill="#fff">${v}</text>`, "note")
    : svg(50, 50, `<circle cx="25" cy="25" r="${v === 10 ? 23 : v === 5 ? 21 : v === 2 ? 19 : 17}" fill="${v === 10 || v === 2 ? "#f2cf63" : "#d5dae0"}" stroke="#7c7c7c" stroke-width="2"/>${v === 10 ? `<circle cx="25" cy="25" r="16" fill="#e9edf1"/>` : ""}<text x="25" y="32" font-size="19" font-weight="700" text-anchor="middle" fill="${INK}">${v}</text>`, "coin");

  /* ================= Fairground scene (home page) ================= */

  A.fair = () => {
    const cols = ["#e8336d", "#ffc62b", "#7f56d9", "#f2762e", "#6cbf3a", "#fff"];
    let wheel = "", cars = "";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI, x = 104 * Math.cos(a), y = 104 * Math.sin(a);
      wheel += `<path d="M0 0 L${x} ${y}" stroke="#fff" stroke-width="3"/>`;
      cars += `<g transform="translate(${x} ${y})"><g class="car"><path d="M0 0 v8" stroke="#fff" stroke-width="2"/><path d="M-13 9 h26 v9 q0 11 -13 11 q-13 0 -13 -11z" fill="${cols[i % 5]}"/><path d="M-15 9 q15 -15 30 0z" fill="#fff"/></g></g>`;
    }
    let flags = "";
    for (let i = 0; i < 20; i++) { const x = i * 42, y = 18 + 14 * Math.sin((i / 20) * Math.PI * 3) ** 2; flags += `<path d="M${x} ${y} h34 l-17 24z" fill="${cols[i % 6]}"/>`; }
    const tent = (x, w, h, c) => `<path d="M${x} ${300 - h * 0.55} L${x + w / 2} ${300 - h} L${x + w} ${300 - h * 0.55}z" fill="${c}"/><path d="M${x + w * 0.3} ${300 - h * 0.55} L${x + w / 2} ${300 - h} L${x + w * 0.7} ${300 - h * 0.55}z" fill="#fff"/><rect x="${x + 6}" y="${300 - h * 0.55}" width="${w - 12}" height="${h * 0.55}" fill="#fff"/><path d="M${x + 6} ${300 - h * 0.55} h${w - 12} v14 h-${w - 12}z" fill="${c}"/><path d="M${x + w * 0.36} 300 v-${h * 0.34} q${w * 0.14} -16 ${w * 0.28} 0 v${h * 0.34}z" fill="${INK}" opacity=".85"/><path d="M${x + w / 2} ${300 - h} v-16 l16 6 -16 6" fill="${c}" stroke="${INK}" stroke-width="1"/>`;
    return `<svg class="fair" viewBox="0 0 820 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="#fff" opacity=".85"><ellipse cx="120" cy="92" rx="52" ry="17"/><ellipse cx="150" cy="80" rx="34" ry="19"/><ellipse cx="420" cy="70" rx="40" ry="13"/><ellipse cx="442" cy="60" rx="26" ry="14"/></g>
      <path d="M0 292 Q200 238 420 280 T820 262 V320 H0z" fill="#8fd45a"/>
      ${tent(470, 110, 130, "#7f56d9")}${tent(16, 120, 118, "#f2762e")}
      <path d="M590 306 L660 150 L730 306" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/>
      <g transform="translate(660 150)"><g class="wheel"><circle r="104" fill="none" stroke="#fff" stroke-width="6"/><circle r="72" fill="none" stroke="#fff" stroke-width="3"/>${wheel}${cars}</g><circle r="15" fill="#e8336d" stroke="#fff" stroke-width="4"/></g>
      ${tent(340, 130, 100, "#e8336d")}
      <path d="M0 304 Q260 286 520 302 T820 298 V320 H0z" fill="#6cbf3a"/>
      ${flags}</svg>`;
  };
})();
