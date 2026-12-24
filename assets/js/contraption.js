/* Contraption Lab — original HTML5 Canvas contraption puzzle game
 * © 2026 Joey Miles
 * Vanilla JS + Canvas 2D + Web Audio synth. No external libraries or assets.
 */
(function () {
  "use strict";

  const W = 620;
  const H = 360;
  const DT = 1 / 120;
  const G = 900;
  const CAPV = 660;

  const BALL_TYPES = {
    bouncy: { r: 10, mass: 1, rest: 0.42, fan: 1.0, fill: "#d42020", dark: "#7f1010", hi: "#ff7a70", name: "Bouncy Ball" },
    steel: { r: 12, mass: 4, rest: 0.12, fan: 0.18, fill: "#3b4a6b", dark: "#1c2540", hi: "#8fa0c4", name: "Steel Ball" }
  };

  const PART_INFO = {
    ramp: { name: "Wood Ramp", short: "Ramp" },
    trampoline: { name: "Spring Trampoline", short: "Trampoline" },
    fan: { name: "Blower Fan", short: "Fan" },
    bumper: { name: "Bumper Pin", short: "Bumper" },
    domino: { name: "Domino", short: "Domino" },
    steel: { name: "Steel Ball", short: "Steel Ball" },
    bouncy: { name: "Bouncy Ball", short: "Bouncy Ball" }
  };
  const RAMP_ANGLES = [15, 25, 35];

  const LEVELS = [
    {
      id: "l1",
      name: "1. First Drop",
      goalText: "Guide the bouncy ball into the bucket.",
      fixed: [
        { kind: "platform", x: 330, y: 312, w: 280, h: 12 },
        { kind: "wall", x: 610, y: 248, w: 10, h: 64 }
      ],
      bucket: { x: 540, y: 312 },
      balls: [{ type: "bouncy", x: 80, y: 40 }],
      inventory: { ramp: 1 },
      solution: [{ type: "ramp", x: 170, y: 165, dir: 1, tilt: 1 }]
    },
    {
      id: "l2",
      name: "2. Over the Wall",
      goalText: "Bounce the ball over the wall, then catch it before it falls into the pit.",
      fixed: [
        { kind: "ramp", x1: 20, y1: 60, x2: 190, y2: 250 },
        { kind: "platform", x: 0, y: 330, w: 354, h: 12 },
        { kind: "wall", x: 340, y: 140, w: 14, h: 190 },
        { kind: "platform", x: 500, y: 215, w: 120, h: 10 },
        { kind: "platform", x: 520, y: 310, w: 90, h: 12 },
        { kind: "wall", x: 604, y: 246, w: 10, h: 64 }
      ],
      bucket: { x: 557, y: 310 },
      balls: [{ type: "bouncy", x: 35, y: 30 }],
      inventory: { trampoline: 1, ramp: 1 },
      solution: [
        { type: "trampoline", x: 250, y: 285, dir: 1 },
        { type: "ramp", x: 463, y: 270, dir: 1, tilt: 1 }
      ]
    },
    {
      id: "l3",
      name: "3. Crosswind",
      goalText: "Blow the falling ball across the pit into the high bucket.",
      fixed: [
        { kind: "platform", x: 0, y: 344, w: 620, h: 16 },
        { kind: "platform", x: 400, y: 190, w: 220, h: 12 },
        { kind: "wall", x: 610, y: 120, w: 10, h: 70 }
      ],
      bucket: { x: 545, y: 190 },
      balls: [{ type: "bouncy", x: 150, y: 30 }],
      inventory: { fan: 1, trampoline: 1 },
      solution: [
        { type: "trampoline", x: 150, y: 338, dir: 1 },
        { type: "fan", x: 60, y: 230, dir: 1 }
      ]
    },
    {
      id: "l4",
      name: "4. Chain Reaction",
      goalText: "Get the bouncy ball onto the high shelf so it knocks the steel ball into the bucket.",
      goal: "steel",
      fixed: [
        { kind: "ramp", x1: 20, y1: 50, x2: 140, y2: 100 },
        { kind: "platform", x: 0, y: 344, w: 620, h: 16 },
        { kind: "wall", x: 180, y: 0, w: 10, h: 180 },
        { kind: "platform", x: 430, y: 160, w: 160, h: 12 },
        { kind: "wall", x: 520, y: 172, w: 10, h: 172 },
        { kind: "wall", x: 604, y: 284, w: 10, h: 60 }
      ],
      bucket: { x: 562, y: 344 },
      balls: [
        { type: "bouncy", x: 35, y: 30 },
        { type: "steel", x: 574, y: 148 }
      ],
      inventory: { trampoline: 1, ramp: 1 },
      solution: [
        { type: "ramp", x: 104, y: 208, dir: 1, tilt: 1 },
        { type: "trampoline", x: 237, y: 318, dir: 1 }
      ]
    },
    {
      id: "l5",
      name: "5. Domino Run",
      goalText: "Fill the gap in the dominoes, then steer the steel ball back into the bucket.",
      goal: "steel",
      fixed: [
        { kind: "ramp", x1: 20, y1: 50, x2: 170, y2: 170 },
        { kind: "platform", x: 190, y: 200, w: 210, h: 12 },
        { kind: "wall", x: 244, y: 126, w: 8, h: 30 },
        { kind: "platform", x: 0, y: 344, w: 620, h: 16 }
      ],
      dominoes: [{ x: 230, y: 200 }, { x: 338, y: 200 }, { x: 364, y: 200 }],
      bucket: { x: 442, y: 344 },
      balls: [
        { type: "bouncy", x: 35, y: 30 },
        { type: "steel", x: 386, y: 188 }
      ],
      inventory: { domino: 2, ramp: 1 },
      solution: [
        { type: "domino", x: 266, y: 200, dir: 1 },
        { type: "domino", x: 302, y: 200, dir: 1 },
        { type: "ramp", x: 550, y: 275, dir: -1, tilt: 2 }
      ]
    },
    {
      id: "sandbox",
      name: "Sandbox (free build)",
      goalText: "Unlimited parts and nothing to solve. Build anything, or load the demo.",
      fixed: [
        { kind: "platform", x: 0, y: 344, w: 620, h: 16 },
        { kind: "wall", x: 604, y: 284, w: 10, h: 60 }
      ],
      bucket: { x: 565, y: 344 },
      balls: [],
      inventory: { ramp: Infinity, trampoline: Infinity, fan: Infinity, bumper: Infinity, domino: Infinity, steel: Infinity, bouncy: Infinity },
      solution: [],
      demo: {
        parts: [
          { type: "ramp", x: 95, y: 92, dir: 1, tilt: 1 },
          { type: "trampoline", x: 190, y: 338, dir: 1 },
          { type: "fan", x: 150, y: 130, dir: 1 },
          { type: "bouncy", x: 45, y: 30 },
          { type: "bumper", x: 280, y: 236, dir: 1 },
          { type: "domino", x: 410, y: 344, dir: 1 },
          { type: "domino", x: 436, y: 344, dir: 1 },
          { type: "domino", x: 462, y: 344, dir: 1 },
          { type: "domino", x: 488, y: 344, dir: 1 },
          { type: "steel", x: 543, y: 136, dir: 1 }
        ],
        fixed: [
          { kind: "platform", x: 500, y: 150, w: 80, h: 10 },
          { kind: "wall", x: 500, y: 118, w: 8, h: 32 }
        ]
      }
    }
  ];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function closestOnSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / len2;
    t = clamp(t, 0, 1);
    return { x: ax + dx * t, y: ay + dy * t };
  }

  function rampSegment(p) {
    const len = p.icon ? 110 : 210;
    const a = (RAMP_ANGLES[p.tilt || 0] * Math.PI) / 180;
    const dx = (Math.cos(a) * len) / 2;
    const dy = (Math.sin(a) * len) / 2 * (p.dir || 1);
    return { x1: p.x - dx, y1: p.y - dy, x2: p.x + dx, y2: p.y + dy, half: 5 };
  }

  function createSound() {
    let ctx = null;
    let enabled = true;
    function unlock() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try { ctx = new AC(); } catch (_) { ctx = null; }
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    }
    function tone(freq, dur, type, gain, slideTo) {
      if (!enabled || !ctx || ctx.state !== "running") return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(gain || 0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    return {
      unlock,
      setEnabled(v) { enabled = v; },
      isEnabled() { return enabled; },
      bounce() { tone(220, 0.08, "triangle", 0.06, 140); },
      spring() { tone(300, 0.22, "sine", 0.09, 900); },
      bumper() { tone(660, 0.12, "square", 0.05, 330); },
      tock() { tone(180, 0.06, "triangle", 0.07, 90); },
      chime() {
        [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, "sine", 0.09), i * 110));
      },
      close() { if (ctx) { try { ctx.close(); } catch (_) {} ctx = null; } }
    };
  }

  function mountContraption(container) {
    const sound = createSound();
    let levelIdx = 0;
    let parts = [];
    let fixedExtra = [];
    let nextId = 1;
    let selectedId = null;
    let armed = null;
    let armedUsed = false; // the armed tool has already placed a part
    let running = false;
    let solved = false;
    let caught = 0; // balls in the bucket, Sandbox only
    let simTime = 0;
    let showHint = false;
    let snapshot = null;
    let sim = null;
    let raf = 0;
    let lastTs = 0;
    let acc = 0;
    let confetti = [];
    let particles = [];
    let flashes = [];
    let drag = null;
    let destroyed = false;
    let ghost = null; // part being dragged in from the toolbox
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.getAttribute("data-motion") === "reduced";
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const HOW = touch
      ? "Tap a part, then tap the board. Drag placed parts to move them."
      : "Click a part, then click the board, or drag it in. Right-click or press Delete to remove a part.";

    container.innerHTML = `
      <div class="cl-root" data-cl-root>
        <div class="cl-controls" role="toolbar" aria-label="Contraption Lab controls">
          <button type="button" class="cl-btn cl-play" data-cl="play" aria-pressed="false">▶ Play</button>
          <label class="cl-level-label"><span>Level</span>
            <select class="cl-level" data-cl="level" aria-label="Level">
              ${LEVELS.map((l, i) => '<option value="' + i + '">' + l.name + "</option>").join("")}
            </select>
          </label>
          <button type="button" class="cl-btn" data-cl="rotate" title="Rotate or flip the selected part">Rotate</button>
          <button type="button" class="cl-btn" data-cl="delete" title="Remove the selected part">Delete</button>
          <button type="button" class="cl-btn" data-cl="hint" aria-pressed="false" title="Show one working placement">Hint</button>
          <button type="button" class="cl-btn is-active" data-cl="sound" aria-pressed="true" title="Toggle sound">Sound: On</button>
          <button type="button" class="cl-btn" data-cl="clear" title="Remove your placed parts">Clear</button>
          <button type="button" class="cl-btn cl-demo hidden" data-cl="demo" title="Load a working chain reaction">Load demo</button>
        </div>
        <div class="cl-main">
          <div class="cl-stage">
            <canvas class="cl-canvas" data-cl="canvas" width="620" height="360" tabindex="0" aria-label="Game board. Choose a part from the toolbox, then use the arrow keys to move it, R to rotate, and Delete to remove."></canvas>
            <div class="cl-solved hidden" data-cl="solved" role="status" aria-live="polite">
              <div class="cl-solved-card">
                <div class="cl-solved-title">Level solved!</div>
                <div class="cl-solved-sub" data-cl="solved-sub"></div>
                <div class="cl-solved-actions">
                  <button type="button" class="cl-btn" data-cl="replay">Replay</button>
                  <button type="button" class="cl-btn cl-next" data-cl="next">Next level</button>
                </div>
              </div>
            </div>
          </div>
          <aside class="cl-toolbox" aria-label="Toolbox">
            <div class="cl-toolbox-title">Toolbox</div>
            <div class="cl-tools" data-cl="tools"></div>
            <div class="cl-help">${HOW}</div>
          </aside>
        </div>
        <div class="cl-status">
          <span data-cl="goal"></span>
          <span data-cl="state">Build mode</span>
        </div>
      </div>
    `;

    const root = container.querySelector("[data-cl-root]");
    const canvas = container.querySelector('[data-cl="canvas"]');
    const ctx = canvas.getContext("2d");
    const toolsEl = container.querySelector('[data-cl="tools"]');
    const levelSel = container.querySelector('[data-cl="level"]');
    const playBtn = container.querySelector('[data-cl="play"]');
    const hintBtn = container.querySelector('[data-cl="hint"]');
    const soundBtn = container.querySelector('[data-cl="sound"]');
    const demoBtn = container.querySelector('[data-cl="demo"]');
    const solvedEl = container.querySelector('[data-cl="solved"]');
    const goalEl = container.querySelector('[data-cl="goal"]');
    const stateEl = container.querySelector('[data-cl="state"]');

    const level = () => LEVELS[levelIdx];
    const isSandbox = () => level().id === "sandbox";

    function fitCanvas() {
      const stage = canvas.parentElement;
      const sw = stage.clientWidth, sh = stage.clientHeight;
      if (!sw || !sh) return;
      const scale = Math.min(sw / W, sh / H);
      canvas.style.width = Math.floor(W * scale) + "px";
      canvas.style.height = Math.floor(H * scale) + "px";
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(W * scale * dpr);
      canvas.height = Math.floor(H * scale * dpr);
      bg = null;
      draw();
    }
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => fitCanvas()) : null;
    if (ro) ro.observe(canvas.parentElement);

    function toLogical(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    function placedCount(type) {
      return parts.filter((p) => p.type === type).length;
    }
    function remaining(type) {
      const inv = level().inventory[type];
      if (inv === undefined) return 0;
      if (inv === Infinity) return Infinity;
      return inv - placedCount(type);
    }

    function renderTools() {
      const inv = level().inventory;
      const order = ["ramp", "trampoline", "fan", "bumper", "domino", "bouncy", "steel"];
      toolsEl.innerHTML = order.filter((t) => inv[t] !== undefined).map((t) => {
        const rem = remaining(t);
        const dis = rem <= 0;
        return `<button type="button" class="cl-tool cl-btn ${armed === t ? "is-active" : ""}" data-cl-tool="${t}" ${dis ? "disabled" : ""} title="${PART_INFO[t].name}">
          <canvas class="cl-tool-icon" width="44" height="34" data-icon-part="${t}"></canvas>
          <span class="cl-tool-name">${PART_INFO[t].short}</span>
          <span class="cl-tool-count">${rem === Infinity ? "∞" : "×" + rem}</span>
        </button>`;
      }).join("");
      toolsEl.querySelectorAll("[data-icon-part]").forEach((c) => {
        const ic = c.getContext("2d");
        ic.clearRect(0, 0, 44, 34);
        const tp = c.dataset.iconPart;
        drawPart(ic, { type: tp, x: 22, y: tp === "domino" ? 31 : (tp === "trampoline" ? 16 : 18), dir: 1, tilt: 1, icon: true }, 0, false);
      });
    }

    function loadLevel(i) {
      stopSim(true);
      levelIdx = i;
      levelSel.value = String(i);
      parts = [];
      fixedExtra = [];
      selectedId = null;
      armed = null;
      showHint = false;
      hintBtn.classList.remove("is-active");
      hintBtn.setAttribute("aria-pressed", "false");
      demoBtn.classList.toggle("hidden", !isSandbox());
      root.dataset.solution = JSON.stringify(level().solution || []);
      root.dataset.level = level().id;
      goalEl.textContent = level().goalText;
      hideSolved();
      renderTools();
      updateStatus();
      draw();
    }

    function updateStatus() {
      stateEl.textContent = solved ? "Solved!"
        : running ? "Running… " + simTime.toFixed(1) + "s" + (caught ? " · In the bucket: " + caught : "")
        : "Build mode";
      root.dataset.running = running ? "1" : "0";
      root.dataset.solved = solved ? "1" : "0";
    }

    function buildSim() {
      const L = level();
      const fixed = L.fixed.concat(fixedExtra).map((f) => Object.assign({}, f));
      const s = {
        segs: [], rects: [], trampolines: [], fans: [], bumpers: [], dominoes: [], balls: [],
        bucket: Object.assign({}, L.bucket)
      };
      fixed.forEach((f) => {
        if (f.kind === "ramp") s.segs.push({ x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, half: 5, wood: true, fixed: true });
        else s.rects.push({ x: f.x, y: f.y, w: f.w, h: f.h, kind: f.kind });
      });
      const b = s.bucket;
      s.bucketBox = { left: b.x - 24, right: b.x + 24, top: b.y - 30, bottom: b.y };
      s.segs.push({ x1: b.x - 24, y1: b.y - 30, x2: b.x - 24, y2: b.y, half: 2.5, bucket: true, side: -1 });
      s.segs.push({ x1: b.x + 24, y1: b.y - 30, x2: b.x + 24, y2: b.y, half: 2.5, bucket: true, side: 1 });
      s.segs.push({ x1: b.x - 24, y1: b.y, x2: b.x + 24, y2: b.y, half: 2.5, bucket: true });

      (L.dominoes || []).forEach((d) => s.dominoes.push(makeDomino(d.x, d.y, 1)));
      L.balls.forEach((bl) => s.balls.push(makeBall(bl.type, bl.x, bl.y)));

      parts.forEach((p) => {
        if (p.type === "ramp") {
          const sg = rampSegment(p);
          s.segs.push(Object.assign(sg, { wood: true, part: p.id }));
        } else if (p.type === "trampoline") {
          s.trampolines.push({ x: p.x, y: p.y, w: 64, h: 8, squash: 0 });
        } else if (p.type === "fan") {
          s.fans.push({ x: p.x, y: p.y, dir: p.dir || 1, spin: 0 });
        } else if (p.type === "bumper") {
          s.bumpers.push({ x: p.x, y: p.y, r: 15, flash: 0 });
        } else if (p.type === "domino") {
          s.dominoes.push(makeDomino(p.x, p.y, p.dir || 1));
        } else if (p.type === "steel" || p.type === "bouncy") {
          s.balls.push(makeBall(p.type, p.x, p.y - (p.type === "steel" ? 12 : 10)));
        }
      });
      return s;
    }

    function makeBall(type, x, y) {
      const t = BALL_TYPES[type];
      return { type, x, y, vx: 0, vy: 0, r: t.r, mass: t.mass, rest: t.rest, fan: t.fan, rot: 0, inGoal: false };
    }
    function makeDomino(x, baseY, dir) {
      return { x, baseY, w: 9, h: 38, theta: 0, omega: 0, dir, fallen: false };
    }

    function collideSeg(ball, s) {
      // Bucket side walls are one-way: a ball rolling in from outside passes the near lip,
      // but a ball already inside cannot roll back out.
      if (s.side === -1 && ball.x < s.x1) return null;
      if (s.side === 1 && ball.x > s.x1) return null;
      const c = closestOnSeg(ball.x, ball.y, s.x1, s.y1, s.x2, s.y2);
      const dx = ball.x - c.x, dy = ball.y - c.y;
      let d = Math.hypot(dx, dy);
      const minD = ball.r + s.half;
      if (d >= minD) return null;
      let nx, ny;
      if (d < 1e-6) {
        const sx = s.x2 - s.x1, sy = s.y2 - s.y1;
        const L = Math.hypot(sx, sy) || 1;
        nx = -sy / L; ny = sx / L;
        if (ny > 0) { nx = -nx; ny = -ny; }
        d = 0;
      } else { nx = dx / d; ny = dy / d; }
      ball.x += nx * (minD - d);
      ball.y += ny * (minD - d);
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        const rest = vn < -60 ? ball.rest : 0;
        ball.vx -= (1 + rest) * vn * nx;
        ball.vy -= (1 + rest) * vn * ny;
        const tx = -ny, ty = nx;
        const vt = ball.vx * tx + ball.vy * ty;
        ball.vx -= vt * 0.004 * tx;
        ball.vy -= vt * 0.004 * ty;
        ball.rot += (vt * DT) / ball.r;
        return { impact: -vn };
      }
      return { impact: 0 };
    }

    function collideRect(ball, rc) {
      const cx = clamp(ball.x, rc.x, rc.x + rc.w);
      const cy = clamp(ball.y, rc.y, rc.y + rc.h);
      const dx = ball.x - cx, dy = ball.y - cy;
      const d = Math.hypot(dx, dy);
      if (d >= ball.r) return null;
      let nx, ny, pen;
      if (d > 1e-6) {
        nx = dx / d; ny = dy / d; pen = ball.r - d;
      } else {
        const left = ball.x - rc.x, right = rc.x + rc.w - ball.x, top = ball.y - rc.y, bottom = rc.y + rc.h - ball.y;
        const m = Math.min(left, right, top, bottom);
        if (m === top) { nx = 0; ny = -1; pen = top + ball.r; }
        else if (m === bottom) { nx = 0; ny = 1; pen = bottom + ball.r; }
        else if (m === left) { nx = -1; ny = 0; pen = left + ball.r; }
        else { nx = 1; ny = 0; pen = right + ball.r; }
      }
      ball.x += nx * pen;
      ball.y += ny * pen;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        const rest = vn < -60 ? ball.rest : 0;
        ball.vx -= (1 + rest) * vn * nx;
        ball.vy -= (1 + rest) * vn * ny;
        if (ny < -0.5) {
          ball.vx *= 0.992;
          ball.rot += (ball.vx * DT) / ball.r;
        }
        return { impact: -vn };
      }
      return { impact: 0 };
    }

    function dominoSeg(d) {
      const th = d.theta * d.dir;
      return {
        x1: d.x, y1: d.baseY,
        x2: d.x + Math.sin(th) * d.h, y2: d.baseY - Math.cos(th) * d.h,
        half: d.w / 2
      };
    }

    function collideDomino(ball, d) {
      const s = dominoSeg(d);
      const c = closestOnSeg(ball.x, ball.y, s.x1, s.y1, s.x2, s.y2);
      const dx = ball.x - c.x, dy = ball.y - c.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + s.half;
      if (dist >= minD) return;
      let nx, ny;
      if (dist < 1e-6) { nx = 1; ny = 0; } else { nx = dx / dist; ny = dy / dist; }
      ball.x += nx * (minD - dist);
      ball.y += ny * (minD - dist);
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.3 * vn * nx;
        ball.vy -= 1.3 * vn * ny;
        const speed = -vn;
        const pushDir = ball.x < d.x ? 1 : -1;
        if (speed > 25 || Math.abs(ball.vx) > 25) {
          const lever = clamp((d.baseY - c.y) / d.h, 0.2, 1);
          if (d.theta < 0.05) d.dir = pushDir;
          if (d.dir === pushDir) {
            d.omega += clamp(speed * lever * 0.012 * Math.min(ball.mass, 2), 0.6, 6);
            if (d.theta < 0.02) sound.tock();
          }
        }
      }
    }

    function stepDominoes(s) {
      const ds = s.dominoes;
      ds.forEach((d) => {
        if (d.theta > 0.12 || d.omega > 0) {
          d.omega += 22 * Math.sin(Math.max(d.theta, 0.08)) * DT * 1.6;
          d.theta += d.omega * DT;
        }
        if (d.theta >= Math.PI / 2 - 0.02) {
          if (!d.fallen) sound.tock();
          d.theta = Math.PI / 2 - 0.02;
          d.omega = 0;
          d.fallen = true;
        }
      });
      for (let i = 0; i < ds.length; i++) {
        const a = ds[i];
        if (a.theta < 0.15) continue;
        const tip = dominoSeg(a);
        for (let j = 0; j < ds.length; j++) {
          if (i === j) continue;
          const b = ds[j];
          const ahead = (b.x - a.x) * a.dir;
          if (ahead <= 0 || ahead > 48) continue;
          const bs = dominoSeg(b);
          const c = closestOnSeg(tip.x2, tip.y2, bs.x1, bs.y1, bs.x2, bs.y2);
          const dist = Math.hypot(tip.x2 - c.x, tip.y2 - c.y);
          if (dist < a.w / 2 + b.w / 2 + 2) {
            if (b.theta < 0.05) b.dir = a.dir;
            if (b.dir === a.dir) {
              if (b.theta < 0.02) sound.tock();
              b.omega = Math.max(b.omega, a.omega * 0.95, 1.2);
              const maxTheta = Math.asin(clamp((ahead - b.w) / a.h, 0, 1));
              if (b.theta < Math.PI / 2 - 0.05 && a.theta > maxTheta + b.theta) {
                a.theta = maxTheta + b.theta;
              }
            }
          }
        }
      }
      ds.forEach((d) => {
        if (d.theta > 0.9) {
          const sg = dominoSeg(d);
          s.balls.forEach((ball) => { if (!ball.inGoal) collideSeg(ball, { x1: sg.x1, y1: sg.y1, x2: sg.x2, y2: sg.y2, half: d.w / 2 }); });
        }
      });
      ds.forEach((d) => {
        if (d.omega <= 0.3) return;
        const sg = dominoSeg(d);
        s.balls.forEach((ball) => {
          const c = closestOnSeg(ball.x, ball.y, sg.x1, sg.y1, sg.x2, sg.y2);
          const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
          if (dist < ball.r + d.w / 2 + 2) {
            ball.vx += d.dir * Math.min(d.omega, 8) * 90 * DT * 4;
          }
        });
      });
    }

    function step(s) {
      simTime += DT;
      s.balls.forEach((ball) => {
        if (ball.inGoal) {
          const bb = s.bucketBox;
          ball.vy += G * DT;
          ball.x += ball.vx * DT;
          ball.y += ball.vy * DT;
          ball.vx *= 0.9;
          if (ball.y > bb.bottom - ball.r) { ball.y = bb.bottom - ball.r; ball.vy = 0; }
          ball.x = clamp(ball.x, bb.left + ball.r, bb.right - ball.r);
          return;
        }
        ball.vy += G * DT;
        s.fans.forEach((f) => {
          const ahead = (ball.x - (f.x + f.dir * 14)) * f.dir;
          if (ahead > -6 && ahead < 230 && Math.abs(ball.y - f.y) < 34) {
            const falloff = 1 - ahead / 260;
            ball.vx += f.dir * 1500 * ball.fan * falloff * DT / Math.sqrt(ball.mass);
          }
        });
        const sp = Math.hypot(ball.vx, ball.vy);
        if (sp > 1400) { ball.vx *= 1400 / sp; ball.vy *= 1400 / sp; }
        ball.x += ball.vx * DT;
        ball.y += ball.vy * DT;

        for (let it = 0; it < 3; it++) {
          s.segs.forEach((sg) => {
            const hit = collideSeg(ball, sg);
            if (hit && hit.impact > 120 && !sg.bucket) sound.bounce();
          });
          s.rects.forEach((rc) => {
            const hit = collideRect(ball, rc);
            if (hit && hit.impact > 120) sound.bounce();
          });
          s.trampolines.forEach((t) => {
            const top = t.y - t.h;
            if (ball.x > t.x - t.w / 2 - ball.r * 0.3 && ball.x < t.x + t.w / 2 + ball.r * 0.3) {
              if (ball.y + ball.r >= top && ball.y < t.y + 6) {
                if (ball.vy >= -20) {
                  const incoming = Math.max(ball.vy, 0);
                  ball.y = top - ball.r;
                  ball.vy = -Math.min(CAPV, Math.max(560, incoming * 0.9 + 380)) / Math.pow(ball.mass, 0.25);
                  t.squash = 1;
                  sound.spring();
                } else if (ball.y > top - ball.r + 1) {
                  ball.y = top - ball.r;
                }
              }
            }
          });
          s.bumpers.forEach((bp) => {
            const dx = ball.x - bp.x, dy = ball.y - bp.y;
            const d = Math.hypot(dx, dy);
            const minD = ball.r + bp.r;
            if (d < minD) {
              const nx = d > 1e-6 ? dx / d : 0, ny = d > 1e-6 ? dy / d : -1;
              ball.x = bp.x + nx * minD;
              ball.y = bp.y + ny * minD;
              const vn = ball.vx * nx + ball.vy * ny;
              if (vn < 0) {
                ball.vx -= vn * nx;
                ball.vy -= vn * ny;
              }
              const kick = 430 / Math.sqrt(ball.mass);
              ball.vx += nx * kick;
              ball.vy += ny * kick;
              bp.flash = 1;
              flashes.push({ x: bp.x, y: bp.y, t: 1 });
              sound.bumper();
            }
          });
          s.dominoes.forEach((d) => { if (d.theta <= 0.9) collideDomino(ball, d); });
        }

        if (ball.x < ball.r) { ball.x = ball.r; ball.vx = Math.abs(ball.vx) * 0.4; }
        if (ball.x > W - ball.r) { ball.x = W - ball.r; ball.vx = -Math.abs(ball.vx) * 0.4; }

        const bb = s.bucketBox;
        if (ball.x > bb.left + 2 && ball.x < bb.right - 2 && ball.y > bb.top - 4 && ball.y < bb.bottom) {
          ball.inGoal = true;
          onBucket(ball);
        }
      });

      for (let i = 0; i < s.balls.length; i++) {
        for (let j = i + 1; j < s.balls.length; j++) {
          const a = s.balls[i], b = s.balls[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minD = a.r + b.r;
          if (d < minD && d > 1e-6) {
            const nx = dx / d, ny = dy / d;
            const invA = 1 / a.mass, invB = 1 / b.mass;
            const overlap = minD - d;
            a.x -= nx * overlap * (invA / (invA + invB));
            a.y -= ny * overlap * (invA / (invA + invB));
            b.x += nx * overlap * (invB / (invA + invB));
            b.y += ny * overlap * (invB / (invA + invB));
            const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rvn < 0) {
              const e = 0.5;
              const jimp = (-(1 + e) * rvn) / (invA + invB);
              a.vx -= jimp * invA * nx; a.vy -= jimp * invA * ny;
              b.vx += jimp * invB * nx; b.vy += jimp * invB * ny;
            }
          }
        }
      }

      stepDominoes(s);

      s.trampolines.forEach((t) => { t.squash = Math.max(0, t.squash - DT * 4); });
      s.bumpers.forEach((bp) => { bp.flash = Math.max(0, bp.flash - DT * 3); });
      s.fans.forEach((f) => { f.spin += DT * 18; });
    }

    function onBucket(ball) {
      if (isSandbox()) { caught++; celebrate(); updateStatus(); return; }
      if (level().goal && ball.type !== level().goal) return;
      onSolved();
    }

    function celebrate() {
      sound.chime();
      if (!reducedMotion) {
        const b = sim.bucket;
        for (let i = 0; i < 90; i++) {
          confetti.push({
            x: b.x, y: b.y - 30,
            vx: (Math.random() - 0.5) * 380,
            vy: -Math.random() * 380 - 80,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 10,
            c: ["#d42020", "#f59e0b", "#16a34a", "#2563eb", "#a855f7", "#facc15"][i % 6],
            life: 3
          });
        }
      }
    }

    function onSolved() {
      if (solved) return;
      solved = true;
      celebrate();
      setTimeout(() => {
        if (destroyed || !solved) return;
        solvedEl.classList.remove("hidden");
        const sub = solvedEl.querySelector('[data-cl="solved-sub"]');
        const last = LEVELS[levelIdx + 1].id === "sandbox";
        sub.textContent = level().name + " complete in " + simTime.toFixed(1) + "s" + (last ? ". That was the last level!" : "");
        solvedEl.querySelector('[data-cl="next"]').textContent = last ? "Open Sandbox" : "Next level";
      }, 450);
      updateStatus();
    }

    function hideSolved() {
      solvedEl.classList.add("hidden");
      confetti = [];
      particles = [];
      flashes = [];
    }

    // A part dropped onto a waiting ball would push it away for free, so Play refuses that.
    function touchesStartBall(p) {
      return level().balls.some((b) => {
        const r = BALL_TYPES[b.type].r;
        if (p.type === "ramp") {
          const s = rampSegment(p);
          const c = closestOnSeg(b.x, b.y, s.x1, s.y1, s.x2, s.y2);
          return Math.hypot(b.x - c.x, b.y - c.y) < r + s.half;
        }
        if (p.type === "trampoline") return Math.abs(b.x - p.x) < 32 + r && Math.abs(b.y - p.y) < 8 + r;
        if (p.type === "domino") return Math.abs(b.x - p.x) < 5 + r && b.y > p.y - 38 - r && b.y < p.y + r;
        return Math.hypot(b.x - p.x, b.y - p.y) < (p.type === "fan" ? 20 : 15) + r;
      });
    }

    // Dominoes stand on whatever platform is close by.
    function settle(p) {
      if (p.type !== "domino") return;
      const near = level().fixed.concat(fixedExtra).filter((f) =>
        f.kind === "platform" && p.x >= f.x && p.x <= f.x + f.w && Math.abs(p.y - f.y) <= 45);
      near.sort((a, b) => Math.abs(p.y - a.y) - Math.abs(p.y - b.y));
      if (near.length) p.y = near[0].y;
    }

    function startSim() {
      if (running) return;
      sound.unlock();
      const blocker = parts.find(touchesStartBall);
      if (blocker) {
        selectedId = blocker.id;
        draw();
        stateEl.textContent = "Move the " + PART_INFO[blocker.type].short.toLowerCase() + " off the ball first.";
        return;
      }
      snapshot = JSON.stringify({ parts, fixedExtra });
      sim = buildSim();
      running = true;
      solved = false;
      caught = 0;
      simTime = 0;
      selectedId = null;
      armed = null;
      hideSolved();
      playBtn.textContent = "■ Stop & Reset";
      playBtn.setAttribute("aria-pressed", "true");
      playBtn.classList.add("is-active");
      renderTools();
      updateStatus();
      wake();
    }

    function stopSim(discard) {
      if (running && snapshot && discard !== true) {
        const st = JSON.parse(snapshot);
        parts = st.parts;
        fixedExtra = st.fixedExtra;
      }
      running = false;
      solved = false;
      caught = 0;
      sim = null;
      simTime = 0;
      snapshot = null;
      hideSolved();
      playBtn.textContent = "▶ Play";
      playBtn.setAttribute("aria-pressed", "false");
      playBtn.classList.remove("is-active");
      renderTools();
      updateStatus();
      draw();
    }

    // The board only redraws while something is moving; edits call draw() themselves.
    function wake() {
      if (!raf && !destroyed) { lastTs = 0; raf = requestAnimationFrame(frame); }
    }

    function frame(ts) {
      raf = 0;
      if (destroyed) return;
      if (!lastTs) lastTs = ts;
      let dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (dt > 0.25) dt = 0.25;
      if (running && sim) {
        acc += dt;
        let n = 0;
        while (acc >= DT && n < 40) { step(sim); acc -= DT; n++; }
        if (n >= 40) acc = 0;
        updateStatus();
      }
      updateFx(dt);
      draw();
      if (running || confetti.length || particles.length || flashes.length) raf = requestAnimationFrame(frame);
    }

    function updateFx(dt) {
      confetti.forEach((c) => {
        c.vy += 600 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vr * dt;
        c.life -= dt;
      });
      confetti = confetti.filter((c) => c.life > 0);
      flashes.forEach((f) => { f.t -= dt * 2.5; });
      flashes = flashes.filter((f) => f.t > 0);
      if (sim && running && !reducedMotion) {
        sim.fans.forEach((f) => {
          if (Math.random() < 0.6) {
            particles.push({ x: f.x + f.dir * 18, y: f.y + (Math.random() - 0.5) * 44, vx: f.dir * (120 + Math.random() * 80), life: 1.1, max: 1.1 });
          }
        });
      }
      particles.forEach((p) => { p.x += p.vx * dt; p.life -= dt; });
      particles = particles.filter((p) => p.life > 0);
    }

    let bg = null;
    function drawBackground(c) {
      if (!bg) {
        bg = document.createElement("canvas");
        bg.width = canvas.width;
        bg.height = canvas.height;
        const b = bg.getContext("2d");
        b.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0);
        paintBackground(b);
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(bg, 0, 0);
      c.restore();
    }

    function paintBackground(c) {
      c.fillStyle = "#fbf6e6";
      c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(70, 120, 150, 0.13)";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= W; x += 20) { c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, H); }
      for (let y = 0; y <= H; y += 20) { c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); }
      c.stroke();
      c.strokeStyle = "rgba(70, 120, 150, 0.22)";
      c.beginPath();
      for (let x = 0; x <= W; x += 100) { c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, H); }
      for (let y = 0; y <= H; y += 100) { c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); }
      c.stroke();
      c.fillStyle = "rgba(120, 90, 50, 0.18)";
      for (let x = 10; x < W; x += 20) for (let y = 10; y < H; y += 20) { c.beginPath(); c.arc(x, y, 1.1, 0, Math.PI * 2); c.fill(); }
    }

    function rivet(c, x, y) {
      c.fillStyle = "#6b7280";
      c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#d1d5db";
      c.beginPath(); c.arc(x - 0.6, y - 0.6, 1, 0, Math.PI * 2); c.fill();
    }

    function drawFixedRect(c, rc) {
      const horiz = rc.w >= rc.h;
      c.fillStyle = "#5b6470";
      c.fillRect(rc.x, rc.y, rc.w, rc.h);
      c.fillStyle = "#7b8593";
      if (horiz) c.fillRect(rc.x, rc.y, rc.w, 3); else c.fillRect(rc.x, rc.y, 3, rc.h);
      c.strokeStyle = "#2b313a";
      c.lineWidth = 1.5;
      c.strokeRect(rc.x, rc.y, rc.w, rc.h);
      if (horiz) {
        rivet(c, rc.x + 6, rc.y + rc.h / 2);
        rivet(c, rc.x + rc.w - 6, rc.y + rc.h / 2);
      } else {
        rivet(c, rc.x + rc.w / 2, rc.y + 6);
        rivet(c, rc.x + rc.w / 2, rc.y + rc.h - 6);
      }
    }

    function drawWoodSeg(c, s, fixedFlag) {
      c.save();
      c.lineCap = "round";
      c.strokeStyle = "#6b3f1d";
      c.lineWidth = s.half * 2 + 2;
      c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
      c.strokeStyle = "#c68a4a";
      c.lineWidth = s.half * 2 - 2;
      c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
      c.strokeStyle = "rgba(90, 50, 20, 0.35)";
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
      if (fixedFlag) { rivet(c, s.x1, s.y1); rivet(c, s.x2, s.y2); }
      c.restore();
    }

    function drawPart(c, p, time, selected) {
      c.save();
      if (selected) {
        c.strokeStyle = "#000080";
        c.setLineDash([4, 3]);
        c.lineWidth = 1.5;
        const bb = partBounds(p);
        c.strokeRect(bb.x - 4, bb.y - 4, bb.w + 8, bb.h + 8);
        c.setLineDash([]);
      }
      if (p.type === "ramp") {
        let s = rampSegment(p);
        if (p.icon) s = { x1: 5, y1: 27, x2: 39, y2: 11, half: 3.5 };
        drawWoodSeg(c, s, false);
      } else if (p.type === "trampoline") {
        const w = p.icon ? 34 : 64;
        const sq = p.squash || 0;
        const top = p.y - 4 + sq * 3;
        c.strokeStyle = "#9ca3af";
        c.lineWidth = 2;
        c.beginPath();
        const coils = 4;
        for (let i = 0; i <= coils * 2; i++) {
          const xx = p.x - w / 2 + 6 + ((w - 12) * i) / (coils * 2);
          const yy = p.y + 2 + (i % 2 === 0 ? 0 : 6);
          if (i === 0) c.moveTo(xx, yy); else c.lineTo(xx, yy);
        }
        c.stroke();
        c.fillStyle = "#4b5563";
        c.fillRect(p.x - w / 2, p.y + 9, w, 3);
        c.fillStyle = "#0f766e";
        c.fillRect(p.x - w / 2, top, w, 8 - sq * 2);
        c.fillStyle = "#2dd4bf";
        c.fillRect(p.x - w / 2, top, w, 3);
        c.strokeStyle = "#083344";
        c.lineWidth = 1.2;
        c.strokeRect(p.x - w / 2, top, w, 8 - sq * 2);
      } else if (p.type === "fan") {
        const dir = p.dir || 1;
        const R = p.icon ? 13 : 20;
        c.fillStyle = "#e7e5e4";
        c.strokeStyle = "#44403c";
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(p.x, p.y, R, 0, Math.PI * 2); c.fill(); c.stroke();
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.spin || 0);
        c.fillStyle = "#0e7490";
        const bl = R - 3;
        for (let i = 0; i < 3; i++) {
          c.rotate((Math.PI * 2) / 3);
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(bl * 0.6, -bl * 0.5, bl, 0);
          c.quadraticCurveTo(bl * 0.5, bl * 0.35, 0, 0);
          c.fill();
        }
        c.restore();
        c.fillStyle = "#b45309";
        c.beginPath(); c.arc(p.x, p.y, 3.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#57534e";
        c.fillRect(p.x - 8, p.y + R - 1, 16, 4);
        c.fillStyle = "#b91c1c";
        const ay = p.y - R - 6;
        const ax = p.x + dir * (R - 4);
        c.beginPath();
        c.moveTo(ax - dir * 6, ay - 3);
        c.lineTo(ax + dir * 4, ay - 3);
        c.lineTo(ax + dir * 4, ay - 6);
        c.lineTo(ax + dir * 10, ay);
        c.lineTo(ax + dir * 4, ay + 6);
        c.lineTo(ax + dir * 4, ay + 3);
        c.lineTo(ax - dir * 6, ay + 3);
        c.fill();
      } else if (p.type === "bumper") {
        const r = p.icon ? 13 : 15;
        c.fillStyle = "#92400e";
        c.beginPath(); c.arc(p.x, p.y, r + 2, 0, Math.PI * 2); c.fill();
        const g = c.createRadialGradient(p.x - 4, p.y - 5, 2, p.x, p.y, r);
        g.addColorStop(0, "#fde68a");
        g.addColorStop(1, "#d97706");
        c.fillStyle = g;
        c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
        c.strokeStyle = "#78350f";
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2); c.stroke();
        if (p.flash) {
          c.strokeStyle = "rgba(255,255,255," + p.flash + ")";
          c.lineWidth = 3;
          c.beginPath(); c.arc(p.x, p.y, r + 5 + (1 - p.flash) * 8, 0, Math.PI * 2); c.stroke();
        }
      } else if (p.type === "domino") {
        drawDomino(c, { x: p.x, baseY: p.y, w: p.icon ? 7 : 9, h: p.icon ? 26 : 38, theta: 0, dir: 1 });
      } else if (p.type === "steel" || p.type === "bouncy") {
        const t = BALL_TYPES[p.type];
        const rr = p.icon ? t.r * 0.9 : t.r;
        const cy = p.icon ? p.y : p.y - t.r;
        drawBall(c, { x: p.x, y: cy, r: rr, type: p.type, rot: 0 });
      }
      c.restore();
    }

    function drawDomino(c, d) {
      c.save();
      c.translate(d.x, d.baseY);
      c.rotate(d.theta * d.dir);
      c.fillStyle = "#e9d3a8";
      c.fillRect(-d.w / 2, -d.h, d.w, d.h);
      c.strokeStyle = "#6b3f1d";
      c.lineWidth = 1.4;
      c.strokeRect(-d.w / 2, -d.h, d.w, d.h);
      c.fillStyle = "#6b3f1d";
      c.beginPath(); c.arc(0, -d.h * 0.72, 1.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(0, -d.h * 0.28, 1.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-d.w / 2, -d.h / 2); c.lineTo(d.w / 2, -d.h / 2); c.stroke();
      c.restore();
    }

    function drawBall(c, b) {
      const t = BALL_TYPES[b.type];
      const g = c.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.15, b.x, b.y, b.r);
      g.addColorStop(0, t.hi);
      g.addColorStop(1, t.fill);
      c.fillStyle = g;
      c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = t.dark;
      c.lineWidth = 1.4;
      c.stroke();
      if (b.type === "steel") {
        c.save();
        c.translate(b.x, b.y);
        c.rotate(b.rot || 0);
        c.strokeStyle = "rgba(255,255,255,0.4)";
        c.beginPath(); c.moveTo(-b.r * 0.6, 0); c.lineTo(b.r * 0.6, 0); c.stroke();
        c.restore();
      }
    }

    function drawBucket(c, b, time) {
      const left = b.x - 26, right = b.x + 26, top = b.y - 32;
      const cs = 8;
      for (let yy = top, iy = 0; yy < b.y; yy += cs, iy++) {
        for (let xx = left, ix = 0; xx < right; xx += cs, ix++) {
          c.fillStyle = (ix + iy) % 2 === 0 ? "#16a34a" : "#f0fdf4";
          c.fillRect(xx, yy, Math.min(cs, right - xx), Math.min(cs, b.y - yy));
        }
      }
      c.strokeStyle = "#14532d";
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(left, top); c.lineTo(left, b.y); c.lineTo(right, b.y); c.lineTo(right, top);
      c.stroke();
      const bob = reducedMotion || !running ? 0 : Math.sin(time * 4) * 3;
      c.fillStyle = "#15803d";
      c.beginPath();
      c.moveTo(b.x - 7, top - 22 + bob);
      c.lineTo(b.x + 7, top - 22 + bob);
      c.lineTo(b.x, top - 10 + bob);
      c.fill();
      c.fillStyle = "#facc15";
      const sx = right + 6, sy = top - 8;
      c.beginPath();
      c.moveTo(sx, sy - 5); c.lineTo(sx + 2, sy - 1); c.lineTo(sx + 6, sy); c.lineTo(sx + 2, sy + 1); c.lineTo(sx, sy + 5); c.lineTo(sx - 2, sy + 1); c.lineTo(sx - 6, sy); c.lineTo(sx - 2, sy - 1);
      c.fill();
    }

    function partBounds(p) {
      if (p.type === "ramp") {
        const s = rampSegment(p);
        const x = Math.min(s.x1, s.x2) - 6, y = Math.min(s.y1, s.y2) - 6;
        return { x, y, w: Math.abs(s.x2 - s.x1) + 12, h: Math.abs(s.y2 - s.y1) + 12 };
      }
      if (p.type === "trampoline") return { x: p.x - 34, y: p.y - 8, w: 68, h: 24 };
      if (p.type === "fan") return { x: p.x - 22, y: p.y - 28, w: 44, h: 52 };
      if (p.type === "bumper") return { x: p.x - 18, y: p.y - 18, w: 36, h: 36 };
      if (p.type === "domino") return { x: p.x - 8, y: p.y - 40, w: 16, h: 42 };
      if (p.type === "steel") return { x: p.x - 13, y: p.y - 26, w: 26, h: 28 };
      if (p.type === "bouncy") return { x: p.x - 11, y: p.y - 22, w: 22, h: 24 };
      return { x: p.x - 10, y: p.y - 10, w: 20, h: 20 };
    }

    function hitPart(x, y) {
      const pad = touch ? 12 : 0;
      for (let i = parts.length - 1; i >= 0; i--) {
        const bb = partBounds(parts[i]);
        if (x >= bb.x - pad && x <= bb.x + bb.w + pad && y >= bb.y - pad && y <= bb.y + bb.h + pad) return parts[i];
      }
      return null;
    }

    function drawHint(c) {
      const sol = level().solution || [];
      if (!sol.length) return;
      c.save();
      c.globalAlpha = 0.5;
      sol.forEach((sp, i) => {
        drawPart(c, Object.assign({}, sp), 0, false);
        const bb = partBounds(sp);
        c.strokeStyle = "#1d4ed8";
        c.setLineDash([5, 4]);
        c.lineWidth = 1.5;
        c.strokeRect(bb.x - 5, bb.y - 5, bb.w + 10, bb.h + 10);
        c.setLineDash([]);
        c.globalAlpha = 0.9;
        c.fillStyle = "#1d4ed8";
        c.font = "bold 11px sans-serif";
        if (!i || sol[i - 1].type !== sp.type) c.fillText("Hint: " + PART_INFO[sp.type].short, bb.x - 4, Math.max(11, bb.y - 9));
        c.globalAlpha = 0.5;
      });
      c.restore();
    }

    function draw() {
      const dprScale = canvas.width / W;
      ctx.setTransform(dprScale, 0, 0, dprScale, 0, 0);
      const time = performance.now() / 1000;
      drawBackground(ctx);
      const L = level();

      L.fixed.concat(fixedExtra).forEach((f) => {
        if (f.kind === "ramp") drawWoodSeg(ctx, { x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, half: 5 }, true);
        else drawFixedRect(ctx, f);
      });

      if (showHint && !running) drawHint(ctx);

      const squashMap = new Map();
      const flashMap = new Map();
      if (running && sim) {
        sim.trampolines.forEach((t) => squashMap.set(t.x + "," + t.y, t.squash));
        sim.bumpers.forEach((b) => flashMap.set(b.x + "," + b.y, b.flash));
      }
      parts.forEach((p) => {
        if (running && (p.type === "bouncy" || p.type === "steel" || p.type === "domino")) return;
        const anim = Object.assign({}, p);
        if (p.type === "trampoline") anim.squash = squashMap.get(p.x + "," + p.y) || 0;
        if (p.type === "bumper") anim.flash = flashMap.get(p.x + "," + p.y) || 0;
        if (p.type === "fan" && running && sim) {
          const f = sim.fans.find((ff) => ff.x === p.x && ff.y === p.y);
          anim.spin = f ? f.spin : 0;
        }
        drawPart(ctx, anim, time, !running && p.id === selectedId);
      });

      if (!running) (L.dominoes || []).forEach((d) => drawDomino(ctx, { x: d.x, baseY: d.y, w: 9, h: 38, theta: 0, dir: 1 }));
      if (running && sim) sim.dominoes.forEach((d) => drawDomino(ctx, d));

      particles.forEach((p) => {
        ctx.fillStyle = "rgba(14, 116, 144," + (0.55 * p.life / p.max) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
      });

      drawBucket(ctx, L.bucket, time);

      if (running && sim) {
        sim.balls.forEach((b) => drawBall(ctx, b));
      } else {
        L.balls.forEach((b) => drawBall(ctx, { x: b.x, y: b.y, r: BALL_TYPES[b.type].r, type: b.type, rot: 0 }));
      }

      if (ghost) {
        ctx.globalAlpha = 0.6;
        drawPart(ctx, { type: ghost.type, x: ghost.x, y: ghost.y, dir: 1, tilt: 1 }, 0, false);
        ctx.globalAlpha = 1;
      }

      flashes.forEach((f) => {
        ctx.strokeStyle = "rgba(250, 204, 21," + f.t + ")";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, 20 + (1 - f.t) * 14, 0, Math.PI * 2); ctx.stroke();
      });

      confetti.forEach((c) => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.c;
        ctx.fillRect(-3, -2, 6, 4);
        ctx.restore();
      });
    }

    function placePart(type, x, y) {
      if (running) return null;
      if (remaining(type) <= 0) return null;
      const p = { id: nextId++, type, x: clamp(x, 14, W - 14), y: clamp(y, 14, H - 8), dir: 1, tilt: type === "ramp" ? 1 : 0 };
      settle(p);
      parts.push(p);
      selectedId = p.id;
      if (remaining(type) <= 0) armed = null;
      renderTools();
      draw();
      return p;
    }

    function removePart(id) {
      if (running) return;
      parts = parts.filter((p) => p.id !== id);
      if (selectedId === id) selectedId = null;
      renderTools();
      draw();
    }

    function rotateSelected() {
      if (running || selectedId === null) return;
      const p = parts.find((q) => q.id === selectedId);
      if (!p) return;
      if (p.type === "ramp") {
        if ((p.tilt || 0) < RAMP_ANGLES.length - 1) p.tilt = (p.tilt || 0) + 1;
        else { p.tilt = 0; p.dir = -(p.dir || 1); }
      } else if (p.type === "fan" || p.type === "domino") {
        p.dir = -(p.dir || 1);
      }
      draw();
    }

    canvas.addEventListener("pointerdown", (e) => {
      sound.unlock();
      canvas.focus({ preventScroll: true });
      if (running) return;
      const pt = toLogical(e);
      if (e.button === 2) {
        const hit = hitPart(pt.x, pt.y);
        if (hit) removePart(hit.id);
        return;
      }
      if (e.button !== 0) return;
      const hit = hitPart(pt.x, pt.y);
      if (hit) {
        selectedId = hit.id;
        drag = { id: hit.id, dx: hit.x - pt.x, dy: hit.y - pt.y };
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
        draw();
        return;
      }
      if (armed) {
        armedUsed = true;
        placePart(armed, pt.x, pt.y);
        return;
      }
      selectedId = null;
      draw();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drag || running) return;
      const pt = toLogical(e);
      const p = parts.find((q) => q.id === drag.id);
      if (!p) return;
      p.x = clamp(pt.x + drag.dx, 10, W - 10);
      p.y = clamp(pt.y + drag.dy, 10, H - 6);
      draw();
    });
    canvas.addEventListener("pointerup", () => {
      const p = drag && parts.find((q) => q.id === drag.id);
      drag = null;
      if (p) { settle(p); draw(); }
    });
    canvas.addEventListener("pointercancel", () => { drag = null; });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    let toolDrag = null;
    toolsEl.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest("[data-cl-tool]");
      if (!btn || btn.disabled || running) return;
      sound.unlock();
      toolDrag = { type: btn.dataset.clTool, sx: e.clientX, sy: e.clientY, moved: false };
    });
    window.addEventListener("pointermove", onToolMove);
    window.addEventListener("pointerup", onToolUp);
    window.addEventListener("pointercancel", onToolCancel);
    function onToolCancel() { toolDrag = null; if (ghost) { ghost = null; draw(); } }
    // Enter or Space on a toolbox part drops it in the middle of the board, ready for the arrow keys.
    toolsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cl-tool]");
      if (!btn || btn.disabled || e.detail !== 0) return;
      if (placePart(btn.dataset.clTool, W / 2, H / 2)) canvas.focus({ preventScroll: true });
    });
    function onToolMove(e) {
      if (!toolDrag) return;
      if (Math.hypot(e.clientX - toolDrag.sx, e.clientY - toolDrag.sy) > 6) toolDrag.moved = true;
      if (!toolDrag.moved) return;
      const r = canvas.getBoundingClientRect();
      const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      ghost = over ? Object.assign({ type: toolDrag.type }, toLogical(e)) : null;
      draw();
    }
    function onToolUp(e) {
      if (!toolDrag) return;
      const td = toolDrag;
      toolDrag = null;
      ghost = null;
      if (td.moved) {
        const r = canvas.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          const pt = toLogical(e);
          placePart(td.type, pt.x, pt.y);
          return;
        }
        draw();
        return;
      }
      armed = armed === td.type && !armedUsed ? null : td.type;
      armedUsed = false;
      renderTools();
    }

    canvas.addEventListener("keydown", (e) => {
      if (running) return;
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId !== null) {
        e.preventDefault();
        removePart(selectedId);
      } else if ((e.key === "r" || e.key === "R") && selectedId !== null) {
        rotateSelected();
      } else if (e.key.startsWith("Arrow") && selectedId !== null) {
        e.preventDefault();
        const p = parts.find((q) => q.id === selectedId);
        const n = e.shiftKey ? 20 : 5;
        if (e.key === "ArrowLeft") p.x -= n; else if (e.key === "ArrowRight") p.x += n;
        else if (e.key === "ArrowUp") p.y -= n; else p.y += n;
        p.x = clamp(p.x, 10, W - 10);
        p.y = clamp(p.y, 10, H - 6);
        draw();
      }
    });

    playBtn.addEventListener("click", () => { if (running) stopSim(); else startSim(); });
    levelSel.addEventListener("change", () => loadLevel(Number(levelSel.value)));
    container.querySelector('[data-cl="rotate"]').addEventListener("click", rotateSelected);
    container.querySelector('[data-cl="delete"]').addEventListener("click", () => { if (selectedId !== null) removePart(selectedId); });
    hintBtn.addEventListener("click", () => {
      showHint = !showHint;
      hintBtn.classList.toggle("is-active", showHint);
      hintBtn.setAttribute("aria-pressed", String(showHint));
      draw();
    });
    soundBtn.addEventListener("click", () => {
      sound.unlock();
      const on = !sound.isEnabled();
      sound.setEnabled(on);
      soundBtn.textContent = on ? "Sound: On" : "Sound: Off";
      soundBtn.classList.toggle("is-active", on);
      soundBtn.setAttribute("aria-pressed", String(on));
    });
    container.querySelector('[data-cl="clear"]').addEventListener("click", () => {
      if (running) stopSim();
      parts = [];
      fixedExtra = [];
      selectedId = null;
      solved = false;
      hideSolved();
      renderTools();
      updateStatus();
      draw();
    });
    demoBtn.addEventListener("click", () => {
      if (!isSandbox()) return;
      if (running) stopSim();
      const demo = level().demo;
      parts = demo.parts.map((p) => Object.assign({ id: nextId++, dir: 1, tilt: 0 }, p));
      fixedExtra = demo.fixed.map((f) => Object.assign({}, f));
      selectedId = null;
      armed = null;
      renderTools();
      draw();
    });
    solvedEl.querySelector('[data-cl="replay"]').addEventListener("click", () => { stopSim(); });
    solvedEl.querySelector('[data-cl="next"]').addEventListener("click", () => {
      stopSim();
      if (levelIdx < LEVELS.length - 1) loadLevel(levelIdx + 1);
    });

    loadLevel(0);
    fitCanvas();

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener("pointermove", onToolMove);
      window.removeEventListener("pointerup", onToolUp);
      window.removeEventListener("pointercancel", onToolCancel);
      sound.close();
    };
  }

  window.ContraptionLab = { mount: mountContraption, LEVELS: LEVELS };
})();

