/* Miles OS 1.0 — Home page scenes. © Joey Miles
 * One of five is picked at random each time the page loads. The drawn ones are plain text on a
 * character grid, eight frames a second, and they stop when Home or the browser tab is not showing.
 */
(function () {
  "use strict";
  const FPS = 8;
  const NAMES = ["sword-wide", "sword", "logo", "builder", "marble"];
  const DRAWN = { "sword-wide": sword, sword: sword, builder: builder, marble: marble };
  const LAST_KEY = "miles-os-1-scene";
  const roomy = window.matchMedia("(min-width: 769px) and (min-height: 501px)");
  const calmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  let name = pick();
  let hero = null, art = null, cap = null, scene = null, timer = 0, tick = 0, last = "", width = 0;

  /* Random, but never the same one twice in a row. */
  function pick() {
    let before = "";
    try { before = localStorage.getItem(LAST_KEY) || ""; } catch (e) {}
    const pool = NAMES.filter(function (n) { return n !== before; });
    const n = pool[Math.floor(Math.random() * pool.length)];
    try { localStorage.setItem(LAST_KEY, n); } catch (e) {}
    return n;
  }

  /* ---------- character grid ---------- */
  function Grid(w, h) {
    const ch = [], cl = [];
    for (let i = 0; i < w * h; i++) { ch.push(" "); cl.push(""); }
    return {
      w: w, h: h,
      put: function (x, y, s, c) {
        x = Math.round(x); y = Math.round(y);
        if (y < 0 || y >= h) return;
        for (let i = 0; i < s.length; i++) {
          if (s[i] === " " || x + i < 0 || x + i >= w) continue;
          ch[y * w + x + i] = s[i] === "~" ? " " : s[i];
          cl[y * w + x + i] = c || "";
        }
      },
      html: function () {
        let out = "";
        for (let y = 0; y < h; y++) {
          let cur = "";
          for (let x = 0; x < w; x++) {
            const k = y * w + x;
            if (cl[k] !== cur) { if (cur) out += "</" + cur + ">"; cur = cl[k]; if (cur) out += "<" + cur + ">"; }
            out += ch[k] === "<" ? "&lt;" : ch[k] === ">" ? "&gt;" : ch[k];
          }
          if (cur) out += "</" + cur + ">";
          if (y < h - 1) out += "\n";
        }
        return out;
      }
    };
  }

  /* ---------- stick figure: idea, build, automate, ship ---------- */
  const POSE = {
    stand: [" o ", "/|\\", "/ \\"], walk: [" o ", "/|\\", " |\\"], walk2: [" o ", "/|\\", "/| "],
    think: [" o/", "/| ", "/ \\"], up: [" o /", "/|/ ", "/ \\ "], hit: [" o  ", "/|__", "/ \\ "],
    cheer: ["\\o/", " | ", "/ \\"], point: [" o  ", "/|--", "/ \\ "]
  };
  function builder(w, h) {
    const g0 = h - 2;                       // row the feet stand on
    const think = Math.max(4, Math.round(w * 0.1));
    const bench = think + 7, bot = bench + 6, rocket = w - 5;
    const boxEnd = rocket - 5, travel = boxEnd - (bot + 4);
    const step = Math.max(1, Math.ceil(travel / 12)), leg = Math.ceil(travel / step);
    const T = {}; let t = 0;
    [["enter", think + 3], ["think", 12], ["idea", 14], ["go", 9], ["build", 36], ["wake", 8],
     ["work", (leg * 2 + 3) * 2], ["count", 15], ["fly", h + 6], ["cheer", 12], ["exit", w - bench + 4]]
      .forEach(function (s) { T[s[0]] = [t, t + s[1]]; t += s[1]; });
    const at = function (n, k) { return k >= T[n][0] && k < T[n][1]; };

    function man(G, x, pose) { POSE[pose].forEach(function (r, i) { G.put(x - 1, g0 - 2 + i, r); }); }
    function robot(G, x, rows, eyes, k) {
      const legs = k % 2 ? " d b " : " b d ";
      ["  |  ", "[" + eyes + "]", "/[#]\\", legs].forEach(function (r, i) { if (3 - i < rows) G.put(x - 2, g0 - 3 + i, r, "b"); });
    }
    function ship(G, up, flame, k) {
      ["  ^  ", " / \\ ", " |M| ", " | | ", "/|_|\\"].forEach(function (r, i) { G.put(rocket - 2, g0 - 4 + i - up, r, i === 2 ? "b" : ""); });
      if (flame) { G.put(rocket - 1, g0 + 1 - up, k % 2 ? "vVv" : "VvV", "b"); G.put(rocket - 1, g0 + 2 - up, k % 2 ? " ' " : "'.'", "b"); }
    }
    return {
      length: t, poster: T.idea[0] + 6,
      stages: ["idea", "build", "automate", "ship"],
      stage: function (k) { return k < T.go[0] ? 0 : k < T.wake[0] ? 1 : k < T.count[0] ? 2 : 3; },
      draw: function (G, k) {
        G.put(0, h - 1, "_".repeat(w), "i");
        // rocket lands during the entrance, so the loop joins up
        if (at("enter", k)) { const up = Math.max(0, h - 1 - k * 2); ship(G, up, up > 0, k); }
        else if (k < T.fly[0]) ship(G, 0, false, k);
        else if (at("fly", k)) { const f = k - T.fly[0]; ship(G, Math.floor(f * f / 14), true, k); if (f < 9) G.put(rocket - 4, g0, k % 2 ? "( o  o  )" : " o ( )  o", "i"); }

        if (at("enter", k)) man(G, k - 2, k % 2 ? "walk" : "walk2");
        else if (at("think", k)) { man(G, think, "think"); const f = k - T.think[0]; if (f > 2) G.put(think + 2, g0 - 4, f % 6 < 4 ? "?" : " ", "i"); }
        else if (at("idea", k)) {
          man(G, think, "cheer"); const f = k - T.idea[0];
          G.put(think - 1, g0 - 6, "(!)", "b"); G.put(think, g0 - 5, "=", "b");
          if (f % 4 < 2) { G.put(think - 3, g0 - 6, "-", "b"); G.put(think + 3, g0 - 6, "-", "b"); G.put(think - 2, g0 - 7, "\\ | /", "b"); }
        }
        else if (at("go", k)) man(G, Math.min(bench, think + k - T.go[0]), k - T.go[0] >= bench - think ? "stand" : k % 2 ? "walk" : "walk2");
        else if (at("build", k)) {
          const f = k - T.build[0], hit = f % 4 >= 2;
          robot(G, bot, Math.floor(f / 9), "- -", 0);
          man(G, bench, hit ? "hit" : "up");
          G.put(bench + 3, hit ? g0 - 1 : g0 - 3, "#", "");
          if (hit) G.put(bench + 4, g0 - 2 + (f % 8 > 3 ? 0 : 1), f % 2 ? "*" : "'", "b");
        }
        else if (at("wake", k)) { robot(G, bot, 4, k - T.wake[0] < 4 ? "- -" : "o o", 0); man(G, bench, "point"); }
        else if (at("work", k)) {
          const f = (k - T.work[0]) % (leg * 2 + 3), out = f <= leg + 1;
          const x = out ? Math.min(boxEnd, bot + 4 + Math.max(0, f - 1) * step) - 4 : Math.max(bot, boxEnd - 4 - (f - leg - 1) * step);
          robot(G, x, 4, "o o", k);
          if (out) G.put(x + 3, g0, "[=]");
          man(G, bench, "stand");
          G.put(bench + 2, g0 - 1, "u", "b"); if (k % 6 < 3) G.put(bench + 2, g0 - 2, "~'", "i");
        }
        else {
          robot(G, bot, 4, k % 16 < 2 ? "- -" : "o o", 0);
          if (at("count", k)) { man(G, bench, "point"); G.put(rocket - 5, g0 - 4, String(3 - Math.floor((k - T.count[0]) / 5)), "b"); }
          else if (at("exit", k)) { /* drawn below */ }
          else man(G, bench, k % 6 < 3 ? "cheer" : "stand");
        }
        if (at("exit", k)) {
          const f = k - T.exit[0];
          // clear the parked robot, then walk both off together
          for (let y = g0 - 3; y <= g0; y++) G.put(bot - 2, y, "~~~~~");
          robot(G, bot + f, 4, "o o", k); man(G, bench + f, k % 2 ? "walk" : "walk2");
        }
      }
    };
  }

  /* ---------- swordsman: draws, cuts down the tasks, raises the sword, walks off, comes back ---------- */
  function sword(w, h) {
    const g0 = h - 2, B = Math.round(w * 0.45), R = "b";
    const foes = [{ s: "[busywork]", d: 1 }, { s: "[backlog]", d: -1 }, { s: "[bugs]", d: 1, hop: true }];
    const T = { enter: 0, draw: B + 4 };
    let t = T.draw + 12;
    foes.forEach(function (f) {
      f.end = f.d > 0 ? B + 4 : B - 3 - f.s.length;
      const dist = f.d > 0 ? w - f.end : f.end + f.s.length;
      f.v = dist > 24 ? 2 : 1; f.from = t; f.at = t + Math.ceil(dist / f.v); f.hit = f.at + 1; t = f.hit + 3;
    });
    T.raise = t + 7; T.sheathe = T.raise + 26; T.leave = T.sheathe + 6; T.away = T.leave + B + 4;
    const end = T.away + 8;

    function body(G, x, arms, legs) {
      G.put(x, g0 - 4, "O", R); G.put(x - 1, g0 - 3, arms, R); G.put(x, g0 - 2, "|", R);
      const L = { stand: ["/ \\", "/   \\"], wide: ["/ \\", "/   \\_"], a: [" |\\", " |  \\"], b: ["/| ", " / | "], c: [" | ", " /|  "] }[legs];
      G.put(x - 1, g0 - 1, L[0], R); G.put(x - 2, g0, L[1], R);
    }
    function blade(G, x, d, pose) {
      const hand = x + 2 * d, y = g0 - 3;
      G.put(hand, y, "+", R);
      if (pose === "up") for (let i = 1; i < 4; i++) G.put(hand + i * d, y - i, d > 0 ? "/" : "\\", R);
      if (pose === "flat") for (let i = 1; i < 6; i++) G.put(hand + i * d, y, i === 5 ? (d > 0 ? ">" : "<") : "=", R);
      if (pose === "down") for (let i = 1; i < 4; i++) G.put(hand + i * d, y + i, d > 0 ? "\\" : "/", R);
    }
    function fighter(G, d, pose) { body(G, B, d > 0 ? "/|-" : "-|\\", pose === "flat" ? "wide" : "stand"); blade(G, B, d, pose); }
    function walker(G, x, k, d) {
      body(G, x, "/|\\", ["a", "c", "b", "c"][k % 4]);
      G.put(x - d * 2, g0 - 4, "+", R); G.put(x - d, g0 - 3, d > 0 ? "\\" : "/", R);   // sword on the back
    }
    function drawFoe(G, f, k) {
      if (k < f.from || k > f.hit + 9) return;
      if (k < f.hit) {
        const left = Math.max(0, f.at - k) * f.v * f.d, x = f.end + left;
        const lift = f.hop ? [0, 1, 2, 2, 1, 0][k % 6] : 0;
        G.put(x, g0 - 1 - lift, f.s, R);
        const feet = k % 2 ? "/\\" : "||";
        G.put(x + 1, g0 - lift, feet, R); G.put(x + f.s.length - 3, g0 - lift, feet, R);
      } else {
        const n = k - f.hit;                                   // cut in two, letters scatter and fall
        for (let i = 0; i < f.s.length; i++) {
          const m = f.d > 0 ? i : f.s.length - 1 - i, vy = 1.5 - (i % 3) * 0.45;
          const y = g0 - 1 - vy * n + 0.2 * n * n;
          if (y <= g0) G.put(f.end + i + f.d * n * (0.5 + m * 0.14), y, f.s[i], n > 6 ? "i" : R);
        }
        if (n < 2) { G.put(f.d > 0 ? f.end + 1 : f.end + f.s.length - 4, g0 - 4, "\\|/", R); }
      }
    }
    return {
      length: end, poster: T.raise + 8, start: 6,
      draw: function (G, k) {
        G.put(0, h - 1, "_".repeat(w), "i");
        if (k < T.draw) walker(G, Math.min(B, k - 3), k, 1);
        else if (k < T.draw + 4) { body(G, B, "\\|\\", "stand"); G.put(B - 2, g0 - 4, "+", R); }     // reach back
        else if (k < T.raise) {
          let cur = foes[0];
          for (let i = 0; i < foes.length; i++) if (k >= foes[i].from + 1) cur = foes[i];
          const n = k - cur.hit, f = k - T.draw;
          fighter(G, cur.d, n === 0 ? "flat" : n > 0 && n < 5 ? "down" : f === 6 || f === 7 ? "flat" : "up");
          if (f >= 8 && f < 11) G.put(B + 6, g0 - 7, f % 2 ? "*" : "+", R);
          foes.forEach(function (o) { drawFoe(G, o, k); });
        } else if (k < T.sheathe) {
          const f = k - T.raise, y = g0 - 5, tip = Math.min(4, y);
          body(G, B, "/| ", "stand"); G.put(B + 1, g0 - 4, "/", R);
          G.put(B + 1, y, "-+-", R);
          for (let i = 1; i <= tip; i++) G.put(B + 2, y - i, i === tip ? "^" : "|", R);
          if (f > 3) {
            const o = f % 4 < 2;
            G.put(B - 1 - (o ? 1 : 0), y - 1, "-", R); G.put(B + 5 + (o ? 1 : 0), y - 1, "-", R);
            G.put(B - (o ? 1 : 0), y - 2, "\\", R); G.put(B + 4 + (o ? 1 : 0), y - 2, "/", R);
            G.put(B - (o ? 1 : 0), y, "/", R); G.put(B + 4 + (o ? 1 : 0), y, "\\", R);
          }
          if (f > 7) G.put(B + 8, y - 1, "DONE!".slice(0, f - 7), R);
        } else if (k < T.leave) { body(G, B, "\\|\\", "stand"); G.put(B - 2, g0 - 4, "+", R); }
        else if (k < T.away) walker(G, B - (k - T.leave), k, -1);
      }
    };
  }

  /* ---------- marble run ---------- */
  function marble(w, h) {
    const floor = h - 2, slope = "``--..__", back = "__..--``";
    const n = Math.max(2, Math.floor((w - 13) / 8)), r1x = 4, r1y = 2, r1e = r1x + n * 8;
    const r2e = r1e + 3, r2s = r2e - n * 8, r2y = r1y + n + 2;
    const lift = 1, bellX = w - 5, first = Math.max(r2s + 6, 14), gap = 3;
    const doms = []; for (let x = first; x < bellX - 2; x += gap) doms.push(x);
    const path = [];                       // ball cells, one per frame
    const add = function (x, y, c) { for (let i = 0; i < (c || 1); i++) path.push([x, y]); };
    add(lift, r1y - 1, 4); add(2, r1y - 1); add(3, r1y - 1);
    for (let i = 0; i < n * 8; i += i < 6 ? 1 : 2) add(r1x + i, r1y - 1 + Math.floor(i / 8));
    const top2 = r2y - 1;
    for (let y = r1y - 1 + n; y <= top2; y++) add(r1e + 1, y);
    add(r1e, top2 - 1); add(r1e - 1, top2);
    for (let i = 4; i < n * 8; i += 2) add(r2e - 1 - i, r2y - 1 + Math.floor(i / 8));
    for (let y = r2y - 1 + n; y <= floor; y += 1) add(r2s - 1, y);
    add(r2s, floor - 1); add(r2s + 1, floor);
    for (let x = r2s + 2; x < first - 1; x += 1) add(x, floor);
    const hit = path.length; add(first - 2, floor, 4 + doms.length * 2 + 14);
    const ding = hit + doms.length * 2 + 2, reset = path.length;
    for (let x = first - 3; x > lift; x -= 1) add(x, floor);
    add(lift, floor, 3); const liftAt = path.length;
    for (let y = floor - 1; y >= r1y - 1; y--) add(lift, y, 1);
    return {
      length: path.length, poster: 12, link: true,
      draw: function (G, k) {
        G.put(0, h - 1, "_".repeat(w), "i");
        for (let i = 0; i < n; i++) { G.put(r1x + i * 8, r1y + i, slope, "i"); G.put(r2e - (i + 1) * 8, r2y + i, back, "i"); }
        for (let y = r1y - 1; y <= floor; y++) { G.put(lift - 1, y, "|", "i"); }
        doms.forEach(function (x, i) {
          const f = k - hit - i * 2, down = k >= hit && k < reset + 4;
          G.put(x, floor, !down || f < 0 ? "|" : f < 2 ? "/" : "_", down && f >= 0 && f < 2 ? "b" : "");
          if (!down || f < 0) G.put(x, floor - 1, "|"); else if (f < 2) G.put(x + 1, floor - 1, "/", "b"); else G.put(x + 1, floor, "_");
        });
        const ring = k >= ding && k < ding + 14, sway = ring && k % 4 < 2 ? 1 : 0;
        G.put(bellX - 1 + sway, floor - 2, " _ ", ring ? "b" : ""); G.put(bellX - 1 + sway, floor - 1, "/ \\", ring ? "b" : ""); G.put(bellX - 1 + sway, floor, "\"o\"", ring ? "b" : "");
        if (ring) G.put(bellX - 2, floor - 4, "ding!", "b");
        const p = path[k];
        if (k >= liftAt || k < 4) G.put(lift, p[1] + 1, "=", "i");
        G.put(p[0], p[1], "O", "b");
      }
    };
  }

  /* ---------- placing it on the Home page ---------- */
  function stop() { clearInterval(timer); timer = 0; }
  function start() { if (!timer && scene && !document.hidden) timer = setInterval(frame, 1000 / FPS); }

  function reset() {
    stop();
    scene = art = cap = null;
    const box = hero.querySelector(".scene");
    if (box) box.remove();
    hero.classList.remove("hero-beside", "hero-condensed", "hero-rolling");
    hero.querySelector(".hero-copy").prepend(hero.querySelector(".hero-tagline"));
  }

  function layout() {
    reset();
    if (!roomy.matches) return;                       // phones keep their own compact layout
    const top = hero.querySelector(".hero-top"), id = hero.querySelector(".hero-id");
    const room = top.clientWidth - hero.querySelector(".emblem").offsetWidth - 26;
    if (name === "logo" || room < 240) { hero.classList.add("hero-rolling"); return; }   // tight columns get the logo
    if (name === "sword-wide") {
      hero.classList.add("hero-condensed");
      id.append(hero.querySelector(".hero-tagline"));
      addScene(top, null, 10);
    } else {
      hero.classList.add("hero-beside");
      addScene(top, id, 13);
    }
  }

  function addScene(top, before, h) {
    const box = document.createElement("div");
    box.className = "scene";
    box.innerHTML = '<pre class="scene-art" aria-hidden="true"><span class="scene-ruler">' + "0".repeat(20) + "</span></pre>";
    top.insertBefore(box, before);
    art = box.firstChild;
    const cell = art.firstChild.getBoundingClientRect().width / 20;
    const w = Math.floor(art.clientWidth / cell + 0.01);
    if (!(w >= 30)) { box.remove(); art = null; return; }
    scene = DRAWN[name](w, h);
    scene.w = w; scene.h = h;
    if (scene.stages || scene.link) {
      cap = document.createElement("p");
      cap.className = "scene-cap";
      if (scene.stages) { cap.setAttribute("aria-hidden", "true"); cap.innerHTML = scene.stages.map(function (s) { return "<span>" + s + "</span>"; }).join(""); }
      else cap.innerHTML = '<button type="button" data-nav="games">Build your own in Contraption Lab <span aria-hidden="true">›</span></button>';
      box.append(cap);
    }
    tick = scene.start || 0; last = "";
    paint(); start();
  }

  function paint() {
    const calm = calmQuery.matches || root.getAttribute("data-motion") === "reduced";
    const k = calm ? scene.poster : tick % scene.length;
    const G = Grid(scene.w, scene.h);
    scene.draw(G, k);
    const html = G.html();
    if (html !== last) { art.innerHTML = html; last = html; }
    if (scene.stage) for (let i = 0; i < cap.children.length; i++) cap.children[i].className = i === scene.stage(k) ? "on" : "";
  }
  function frame() {
    if (!art.isConnected) { stop(); return; }         // another section is open
    paint(); tick++;
  }

  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  let wait = 0;
  window.addEventListener("resize", function () {
    clearTimeout(wait);
    wait = setTimeout(function () {
      if (!hero || !hero.isConnected || window.innerWidth === width) return;
      width = window.innerWidth; layout();
    }, 150);
  });

  window.MilesScenes = {
    names: NAMES,
    current: function () { return name; },
    mount: function (el) { stop(); hero = el; width = window.innerWidth; if (hero) layout(); },
    show: function (n) { if (NAMES.indexOf(n) >= 0) { name = n; if (hero && hero.isConnected) layout(); } }
  };
})();
