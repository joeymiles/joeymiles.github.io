/* Miles OS 1.0 — workspace shell: panels, settings, keyboard nav, command dock
 * © Joey Miles
 */
(function () {
  "use strict";

  const D = window.MilesData;
  const STORE_KEY = "miles-os-1-settings";
  const DEFAULTS = { accent: "crimson", mode: "dark", fx: "lite", sound: false, reduceMotion: false };
  const ACCENTS = ["crimson", "steel", "amber", "teal", "mono"];
  const MODES = ["dark", "light", "auto"];
  const FX = ["off", "lite", "full"];
  const FX_HINTS = {
    off: "Off: plain, flat background.",
    lite: "Lite: a soft glow and a faint grid.",
    full: "Full: stronger glow, scan lines, and a slow sweep of light."
  };

  const root = document.documentElement;
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

  const viewport = $("#viewport");
  const topPath = $("#topbar-path");
  const dockPath = $("#dock-path");
  const cmdInput = $("#cmd-input");
  const cmdLog = $("#cmd-log");
  const drawer = $("#settings-drawer");
  const scrim = $("#settings-scrim");
  const settingsBtn = $("#settings-btn");

  let settings = loadSettings();
  let current = "home";
  let menuIndex = 0;
  let gameCleanup = null;
  let history = [];
  let histIdx = -1;
  let booted = false;
  const lightQuery = window.matchMedia("(prefers-color-scheme: light)");
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------- utils ---------------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function loadSettings() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {};
      return {
        accent: ACCENTS.includes(s.accent) ? s.accent : DEFAULTS.accent,
        mode: MODES.includes(s.mode) ? s.mode : DEFAULTS.mode,
        fx: FX.includes(s.fx) ? s.fx : DEFAULTS.fx,
        sound: s.sound === true,
        reduceMotion: s.reduceMotion === true
      };
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }

  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    if (ok) cb(); else toast("Couldn't copy. Press and hold the text to copy it.");
  }

  function rippleCopyButtons() {
    $$("[data-copy], [data-copy-about], [data-copy-resume]").forEach((b) => {
      if (b !== document.activeElement) return;
      b.classList.remove("is-copied");
      void b.offsetWidth;
      b.classList.add("is-copied");
      setTimeout(() => b.classList.remove("is-copied"), 700);
    });
  }

  function copyText(text, label) {
    const done = () => { toast("Copied " + (label || "URL")); click("copy"); rippleCopyButtons(); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function downloadBlob(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast("Downloaded " + filename);
  }

  function toast(msg) {
    const stack = $("#toast-stack");
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    stack.appendChild(t);
    setTimeout(() => { t.classList.add("is-leaving"); }, 1800);
    setTimeout(() => { t.remove(); }, 2200);
  }

  /* ---------------- sound ---------------- */
  let audioCtx = null;
  function tone(freq, dur, type, gain) {
    if (!settings.sound) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      const t = audioCtx.currentTime;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(gain || 0.04, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audioCtx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) {}
  }
  function click(kind) {
    if (kind === "copy") tone(880, 0.06, "triangle", 0.035);
    else if (kind === "toggle") tone(620, 0.05, "square", 0.02);
    else tone(520, 0.045, "triangle", 0.03);
  }
  function bootTone() {
    if (!settings.sound) return;
    tone(392, 0.18, "sine", 0.04);
    setTimeout(() => tone(587, 0.26, "sine", 0.04), 140);
  }

  /* ---------------- settings ---------------- */
  function resolvedMode() {
    return settings.mode === "auto" ? (lightQuery.matches ? "light" : "dark") : settings.mode;
  }

  function applySettings() {
    root.setAttribute("data-mode", resolvedMode());
    root.setAttribute("data-mode-pref", settings.mode);
    root.setAttribute("data-accent", settings.accent);
    root.setAttribute("data-fx", settings.fx);
    if (settings.reduceMotion) root.setAttribute("data-motion", "reduced");
    else root.removeAttribute("data-motion");
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolvedMode() === "light" ? "#f6f3ee" : "#0f1013");

    $$("[data-accent-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.accentChoice === settings.accent)));
    $$("[data-mode-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modeChoice === settings.mode)));
    $$("[data-fx-choice]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.fxChoice === settings.fx)));
    $("#set-sound").setAttribute("aria-checked", String(settings.sound));
    $("#set-motion").setAttribute("aria-checked", String(settings.reduceMotion));
    $("#fx-hint").textContent = FX_HINTS[settings.fx];
    syncGameSound();
  }

  function setSetting(key, value, quiet) {
    settings[key] = value;
    saveSettings();
    applySettings();
    if (!quiet) click("toggle");
  }

  let hideTimer = 0;
  function openSettings() {
    clearTimeout(hideTimer);
    drawer.hidden = false;
    scrim.hidden = false;
    settingsBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => { drawer.classList.add("is-open"); scrim.classList.add("is-open"); });
    $("#device").inert = true;
    $("#settings-close").focus({ preventScroll: true });
    click();
  }
  function closeSettings(refocus) {
    if (drawer.hidden) return;
    $("#device").inert = false;
    drawer.classList.remove("is-open");
    scrim.classList.remove("is-open");
    settingsBtn.setAttribute("aria-expanded", "false");
    const hide = () => { drawer.hidden = true; scrim.hidden = true; };
    if (root.getAttribute("data-motion") === "reduced" || motionQuery.matches) hide();
    else { clearTimeout(hideTimer); hideTimer = setTimeout(hide, 200); }
    if (refocus !== false) settingsBtn.focus({ preventScroll: true });
  }
  const settingsOpen = () => settingsBtn.getAttribute("aria-expanded") === "true";

  function bindSettings() {
    settingsBtn.addEventListener("click", () => (settingsOpen() ? closeSettings() : openSettings()));
    $("#settings-close").addEventListener("click", () => closeSettings());
    scrim.addEventListener("click", () => closeSettings());
    $$("[data-accent-choice]").forEach((b) => b.addEventListener("click", () => setSetting("accent", b.dataset.accentChoice)));
    $$("[data-mode-choice]").forEach((b) => b.addEventListener("click", () => setSetting("mode", b.dataset.modeChoice)));
    $$("[data-fx-choice]").forEach((b) => b.addEventListener("click", () => setSetting("fx", b.dataset.fxChoice)));
    $("#set-sound").addEventListener("click", () => setSetting("sound", !settings.sound));
    $("#set-motion").addEventListener("click", () => setSetting("reduceMotion", !settings.reduceMotion));
    $("#settings-reset").addEventListener("click", () => {
      settings = Object.assign({}, DEFAULTS);
      saveSettings();
      applySettings();
      toast("Settings reset to defaults");
      click("toggle");
    });
    $("#settings-reboot").addEventListener("click", () => { closeSettings(false); reboot(); });
    lightQuery.addEventListener("change", () => { if (settings.mode === "auto") applySettings(); });
  }

  function reboot() {
    unmountGame();
    navigate("home", { silent: true });
    if (window.MilesBIOS) window.MilesBIOS.reboot();
    if (!window.MilesBIOS || !window.MilesBIOS.isActive()) onBootDone();
  }

  /* ---------------- panels ---------------- */
  function emblemHtml() {
    return '<div class="emblem" aria-hidden="true"></div>';
  }
  function paintEmblems() {
    $$(".emblem", viewport).forEach((el) => window.MilesBIOS.renderInto(el));
  }

  function panelHead(num, title, sub) {
    return '<header class="panel-head">' +
      '<div class="panel-title-row"><span class="panel-num">' + num + '</span><h1 class="panel-title" tabindex="-1">' + esc(title) + "</h1></div>" +
      (sub ? '<p class="panel-sub">' + esc(sub) + "</p>" : "") +
      '<button type="button" class="btn btn-back" data-nav="home">← Home <kbd class="key-hint">Esc</kbd></button>' +
      "</header>";
  }

  function panelFoot() {
    return '<footer class="panel-foot"><span>© Joey Miles</span><span class="panel-foot-links"><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a>' +
      '<a href="https://github.com/joeymiles/joeymiles.github.io" target="_blank" rel="noopener noreferrer">Source</a></span></footer>';
  }

  function shortUrl(u) { return u.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""); }

  function linkButtons(item) {
    const primary = '<a class="btn btn-primary" href="' + item.href + '" target="_blank" rel="noopener noreferrer">' + esc(item.openLabel || item.linkLabel || "Open") + ' <span aria-hidden="true">↗</span></a>';
    const repo = item.repo ? '<a class="btn" href="' + item.repo + '" target="_blank" rel="noopener noreferrer">Source <span aria-hidden="true">↗</span></a>' : "";
    return '<div class="card-actions">' + primary + repo +
      '<button type="button" class="btn" data-copy="' + esc(item.href) + '" data-copy-label="' + esc(item.name + " URL") + '">Copy URL</button>' +
      "</div>";
  }

  const sessionStart = Date.now();
  function uptimeText() {
    const t = Math.floor((Date.now() - sessionStart) / 1000);
    const hh = String(Math.floor(t / 3600)).padStart(2, "0");
    const mm = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
    const ss = String(t % 60).padStart(2, "0");
    return hh + ":" + mm + ":" + ss;
  }

  /* Decorative pulse strip echoing the red "pulse" waveform on Joey's GitHub banner. No metrics. */
  function pulseHtml() {
    const heights = [3, 4, 6, 4, 3, 5, 8, 12, 7, 4, 3, 5, 9, 14, 10, 6, 4, 3, 4, 6, 5, 3, 4, 7, 11, 8, 5, 3, 4, 6, 4, 3];
    return '<div class="pulse-strip" aria-hidden="true"><span class="pulse-label">pulse</span><span class="pulse-bars">' +
      heights.map((h, i) => '<i style="--h:' + h + ';--d:' + (i * 70) + 'ms"></i>').join("") +
      "</span></div>";
  }

  function statsHtml() {
    const tiles = [
      { n: D.PROJECTS.length, label: "projects" },
      { n: D.WEBSITES.length, label: "sites & services" },
      { n: 1, label: "game to play" }
    ];
    return '<div class="stat-tiles">' +
      tiles.map((t, i) => '<div class="stat-tile" style="--i:' + i + '"><b class="stat-n">' + t.n + '</b><span class="stat-l">' + esc(t.label) + "</span></div>").join("") +
      '<div class="stat-tile stat-uptime" style="--i:3"><b class="stat-n" id="session-uptime">' + uptimeText() + '</b><span class="stat-l">your visit so far</span></div>' +
      "</div>";
  }

  function renderHome() {
    const items = D.SECTIONS.map((s, i) =>
      '<li style="--i:' + i + '"><button type="button" class="menu-item" data-nav="' + s.id + '" data-menu-idx="' + i + '">' +
      '<span class="menu-num">' + s.num + '</span>' +
      '<span class="menu-text"><span class="menu-label">' + esc(s.label) + '</span><span class="menu-desc">' + esc(s.desc) + "</span></span>" +
      '<span class="menu-path">' + esc(s.path) + '</span>' +
      '<span class="menu-go" aria-hidden="true">›</span>' +
      "</button></li>").join("");
    return '<section class="panel panel-home" aria-labelledby="home-title">' +
      '<div class="hero">' +
        '<div class="hero-top"><div class="hero-emblem">' + emblemHtml() + "</div>" +
          '<div class="hero-id"><p class="hero-kicker">guest@miles-os · ~/home</p>' +
          '<h1 class="hero-title" id="home-title" tabindex="-1">Hey, I\'m Joey</h1></div></div>' +
        '<div class="hero-copy">' +
          '<p class="hero-tagline">' + esc(D.TAGLINE) + "</p>" +
          '<p class="hero-about">' + esc(D.ABOUT_LINE) + "</p>" +
          pulseHtml() +
          statsHtml() +
        "</div>" +
      "</div>" +
      '<nav class="menu" aria-label="Workspace sections">' +
        '<div class="menu-head"><span>Workspace</span><span class="menu-hint key-hint">↑↓ + Enter · keys 1–6</span></div>' +
        '<ol class="menu-list">' + items + "</ol>" +
      "</nav>" +
      "</section>";
  }

  function primaryLang(p) { return p.lang.split("+")[0].trim(); }

  function langChartHtml() {
    const counts = [];
    D.PROJECTS.forEach((p) => {
      const l = primaryLang(p);
      const hit = counts.find((c) => c.lang === l);
      if (hit) hit.n += 1; else counts.push({ lang: l, n: 1 });
    });
    counts.sort((a, b) => b.n - a.n);
    const total = D.PROJECTS.length;
    const segs = counts.map((c, i) =>
      '<span class="lang-seg lang-seg-' + i + '" style="flex:' + c.n + ';--i:' + i + '" title="' + esc(c.lang + ": " + c.n + " of " + total) + '"></span>').join("");
    const legend = counts.map((c, i) =>
      '<li><i class="lang-key lang-seg-' + i + '" aria-hidden="true"></i>' + esc(c.lang) + ' <b>' + c.n + "</b></li>").join("");
    return '<div class="lang-chart" role="img" aria-label="Main language of ' + total + ' projects: ' +
      esc(counts.map((c) => c.lang + " " + c.n).join(", ")) + '">' +
      '<div class="lang-chart-head"><span class="viz-title">Main language · ' + total + ' projects</span>' +
      '<ul class="lang-legend">' + legend + "</ul></div>" +
      '<div class="lang-stack" aria-hidden="true">' + segs + "</div></div>";
  }

  function shotHtml(p) {
    if (!p.shot) return "";
    return '<a class="card-shot" href="' + p.href + '" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">' +
      '<img src="' + p.shot.small + '" srcset="' + p.shot.small + " 640w, " + p.shot.large + ' 1200w" sizes="(max-width: 768px) 92vw, 560px"' +
      ' width="' + p.shot.width + '" height="' + p.shot.height + '" alt="' + esc(p.shotAlt) + '" loading="lazy" decoding="async"></a>';
  }

  function licenseBadge(p) {
    return p.license ? '<span class="badge badge-accent">' + esc(p.license) + "</span>" : "";
  }

  function renderProjects() {
    const cards = D.PROJECTS.map((p, i) =>
      '<article class="card project-card">' + shotHtml(p) +
        '<div class="card-top"><span class="card-idx">' + String(i + 1).padStart(2, "0") + '</span><h2 class="card-title"><a href="' + p.href + '" target="_blank" rel="noopener noreferrer">' + esc(p.name) + "</a></h2></div>" +
        '<div class="badges"><span class="badge badge-lang">' + esc(p.lang) + '</span>' + licenseBadge(p) + "</div>" +
        '<p class="card-summary">' + esc(p.summary) + "</p>" +
        linkButtons(p) +
      "</article>").join("");
    return '<section class="panel" aria-label="Projects">' +
      panelHead("01", "Projects", "Open-source tools you can download, read, and run.") +
      langChartHtml() +
      '<div class="card-grid card-grid-projects">' + cards + "</div>" + panelFoot() + "</section>";
  }

  function hubHtml() {
    const W = 760, H = 250, cx = W / 2, cy = H / 2;
    const n = D.WEBSITES.length;
    const nodes = D.WEBSITES.map((w, i) => {
      const left = i < n / 2;
      const k = left ? i : i - n / 2;
      const x = left ? 150 : W - 150;
      const y = 48 + k * ((H - 96) / (n / 2 - 1));
      return { w, i, x, y, left };
    });
    const links = nodes.map((nd) => {
      const sx = nd.left ? cx - 72 : cx + 72;
      const mx = (sx + nd.x) / 2;
      const ex = nd.left ? nd.x + 112 : nd.x - 112;
      return '<path class="hub-link" data-hub="' + nd.i + '" d="M' + sx + " " + cy + " C" + mx + " " + cy + ", " + mx + " " + nd.y + ", " + ex + " " + nd.y + '"/>';
    }).join("");
    const nodeEls = nodes.map((nd) =>
      '<a class="hub-node" data-hub="' + nd.i + '" href="' + nd.w.href + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + esc(nd.w.name) + ' (new tab)">' +
      '<rect x="' + (nd.x - 112) + '" y="' + (nd.y - 17) + '" width="224" height="34" rx="8"/>' +
      '<circle class="hub-dot" cx="' + (nd.left ? nd.x - 99 : nd.x + 99) + '" cy="' + nd.y + '" r="3.5"/>' +
      '<text x="' + (nd.left ? nd.x + 8 : nd.x - 8) + '" y="' + (nd.y + 4.5) + '" text-anchor="middle">' + esc(nd.w.name) + "</text></a>").join("");
    return '<figure class="hub-map" aria-label="Miles linked to ' + n + ' sites and services">' +
      '<svg viewBox="0 0 ' + W + " " + H + '" role="group" aria-label="Map of ' + n + ' sites and services">' +
      '<g class="hub-links">' + links + "</g>" +
      '<g class="hub-center"><rect x="' + (cx - 72) + '" y="' + (cy - 24) + '" width="144" height="48" rx="10"/>' +
      '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" class="hub-center-t">MILES</text>' +
      '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" class="hub-center-s">' + n + " sites &amp; services</text></g>" +
      nodeEls + "</svg></figure>";
  }

  function renderWebsites() {
    const cards = D.WEBSITES.map((w, i) =>
      '<article class="card site-card" data-site-idx="' + i + '">' +
        '<div class="card-top"><span class="card-idx">' + String(i + 1).padStart(2, "0") + '</span><h2 class="card-title"><a href="' + w.href + '" target="_blank" rel="noopener noreferrer">' + esc(w.name) + "</a></h2></div>" +
        '<div class="badges"><span class="badge">' + esc(w.kind) + "</span></div>" +
        '<p class="card-summary">' + esc(w.summary) + "</p>" +
        '<p class="card-url">' + esc(shortUrl(w.href)) + "</p>" +
        linkButtons(w) +
      "</article>").join("");
    return '<section class="panel" aria-label="Websites">' +
      panelHead("02", "Websites", "Sites and services I built and maintain.") +
      hubHtml() +
      '<div class="card-grid">' + cards + "</div>" + panelFoot() + "</section>";
  }

  function renderGames() {
    return '<section class="panel panel-games" aria-label="Games">' +
      panelHead("03", "Contraption Lab", "Place ramps, trampolines, and fans to guide the ball into the bucket.") +
      '<div class="game-mount" id="game-mount"></div></section>';
  }

  function pipelineHtml() {
    const steps = ["Ideas", "Build", "Automate", "Ship"];
    const W = 640, y = 46;
    const xs = steps.map((_, i) => 70 + i * ((W - 140) / (steps.length - 1)));
    const line = '<line class="flow-line" x1="' + xs[0] + '" y1="' + y + '" x2="' + xs[xs.length - 1] + '" y2="' + y + '"/>' +
      '<line class="flow-dash" x1="' + xs[0] + '" y1="' + y + '" x2="' + xs[xs.length - 1] + '" y2="' + y + '"/>';
    const nodes = steps.map((st, i) =>
      '<g class="flow-node" style="--i:' + i + '"><circle cx="' + xs[i] + '" cy="' + y + '" r="15"/>' +
      '<text class="flow-num" x="' + xs[i] + '" y="' + (y + 4.5) + '" text-anchor="middle">0' + (i + 1) + "</text>" +
      '<text class="flow-label" x="' + xs[i] + '" y="' + (y + 40) + '" text-anchor="middle">' + st + "</text></g>").join("");
    // The dot eases from step to step and waits [seconds] at each stop before moving on.
    const move = 1.3, waits = [0, 0.5, 0.2, 0.5];
    const total = move * (steps.length - 1) + waits.reduce((a, b) => a + b, 0);
    const stops = [], times = [];
    let t = 0;
    xs.forEach((x, i) => {
      if (i) t += move;
      stops.push(x); times.push(t);
      if (waits[i]) { t += waits[i]; stops.push(x); times.push(t); }
    });
    const pulse = '<circle class="flow-pulse" r="5" cy="' + y + '" cx="' + xs[0] + '"><animate attributeName="cx" calcMode="spline" values="' + stops.join(";") +
      '" keyTimes="' + times.map((v) => +(v / total).toFixed(4)).join(";") +
      '" keySplines="' + stops.slice(1).map(() => "0.45 0 0.55 1").join(";") +
      '" dur="' + total.toFixed(1) + 's" repeatCount="indefinite"/></circle>';
    return '<svg class="flow-svg" viewBox="0 0 ' + W + ' 110" role="img" aria-label="Workflow: Ideas, Build, Automate, Ship">' +
      line + nodes + pulse + "</svg>";
  }

  function renderAbout() {
    const A = D.ABOUT;
    const notes = A.languageNotes.map((n) =>
      '<li class="lang-note"><span class="lang-name">' + esc(n.lang) + '</span><span>' + esc(n.text) + "</span></li>").join("");
    return '<section class="panel" aria-label="About">' +
      panelHead("04", "About", "How I work and what I use.") +
      '<div class="about-grid">' +
        '<article class="card about-intro">' +
          '<p class="quote">' + esc(D.TAGLINE) + "</p>" +
          '<p class="quote quote-accent">' + esc(D.ABOUT_LINE) + "</p>" +
          "<p>" + esc(A.intro) + "</p>" +
          '<div class="doc-actions">' +
            '<button type="button" class="btn" data-copy-about>Copy as text</button>' +
            '<button type="button" class="btn" data-download-about>Download .txt</button>' +
          "</div>" +
        "</article>" +
        '<article class="card about-flow">' +
          '<h2 class="card-h">How I work</h2>' + pipelineHtml() +
        "</article>" +
        '<article class="card about-langs">' +
          '<h2 class="card-h">Core languages</h2>' +
          '<p class="core-langs">' + A.languages.map((l) => '<span class="lang-chip">' + esc(l) + "</span>").join("") + "</p>" +
          '<ul class="lang-notes">' + notes + "</ul>" +
        "</article>" +
        '<article class="card"><h2 class="card-h">Focus</h2><ul class="chip-list">' + A.focus.map((f) => "<li>" + esc(f) + "</li>").join("") + "</ul>" +
          '<h2 class="card-h card-h-gap">See the work</h2><div class="doc-actions">' +
            '<button type="button" class="btn btn-primary" data-nav="projects">Projects</button>' +
            '<button type="button" class="btn" data-nav="websites">Websites</button>' +
            '<button type="button" class="btn" data-nav="resume">Resume</button></div></article>' +
      "</div>" + panelFoot() + "</section>";
  }

  function renderResume() {
    const R = D.RESUME;
    const exp = R.experience.map((e, i) =>
      '<li class="exp-item' + (i === 0 ? " is-current" : "") + '" style="--i:' + i + '"><span class="exp-node" aria-hidden="true"></span><div class="exp-head"><h3>' + esc(e.role) + '</h3><span class="exp-dates">' + esc(e.dates) + "</span></div>" +
      '<p class="exp-org">' + esc(e.org) + "</p><ul class='bullets'>" + e.bullets.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul></li>").join("");
    const projects = D.PROJECTS.map((p) =>
      '<li><a href="' + p.href + '" target="_blank" rel="noopener noreferrer">' + esc(p.name) + '</a> <span class="muted">(' + esc(p.lang + (p.license ? ", " + p.license : "")) + ")</span>" +
      (p.repo ? ' <span class="muted">· <a href="' + p.repo + '" target="_blank" rel="noopener noreferrer">source</a></span>' : "") + "</li>").join("");
    const sites = D.WEBSITES.map((w) => '<li><a href="' + w.href + '" target="_blank" rel="noopener noreferrer">' + esc(w.name) + '</a> <span class="muted">· ' + esc(shortUrl(w.href)) + "</span></li>").join("");
    return '<section class="panel" aria-label="Resume">' +
      panelHead("05", "Resume", "Experience, education, and skills.") +
      '<article class="resume">' +
        '<header class="resume-head">' +
          '<div><h2 class="resume-name">' + esc(R.name) + '</h2>' +
          '<p class="resume-links"><a href="https://github.com/joeymiles" target="_blank" rel="noopener noreferrer">GitHub ↗</a><span class="link-dot" aria-hidden="true">·</span><a href="https://www.linkedin.com/in/joey-miles-07ba6326" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></p></div>' +
          '<div class="doc-actions"><button type="button" class="btn" data-copy-resume>Copy as text</button><button type="button" class="btn" data-download-resume>Download .txt</button></div>' +
        "</header>" +
        '<section class="resume-sec"><h3 class="sec-h">Summary</h3><p class="quote quote-accent">' + esc(D.ABOUT_LINE) + "</p><p>" + esc(R.summary) + "</p></section>" +
        '<section class="resume-sec"><h3 class="sec-h">Experience</h3><ol class="exp-list timeline">' + exp + "</ol></section>" +
        '<section class="resume-sec"><h3 class="sec-h">Education</h3><p><strong>' + esc(R.education.degree) + "</strong><br>" + esc(R.education.school) + "</p></section>" +
        '<div class="resume-two">' +
          '<section class="resume-sec"><h3 class="sec-h">Selected Open-Source Projects</h3><ul class="link-list">' + projects + "</ul></section>" +
          '<section class="resume-sec"><h3 class="sec-h">Websites &amp; Services</h3><ul class="link-list">' + sites + "</ul></section>" +
        "</div>" +
        '<section class="resume-sec"><h3 class="sec-h">Technical Focus</h3><ul class="chip-list">' + R.technical.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul></section>" +
      "</article>" + panelFoot() + "</section>";
  }

  function renderContact() {
    const company = D.WEBSITES.filter((w) => w.kind === "Company site");
    const groups = [
      { title: "Profiles", items: D.PROFILES },
      { title: "Companies", items: company.map((w) => ({ name: w.name, url: w.href, note: w.summary })) }
    ];
    const html = groups.map((g) =>
      '<section class="card contact-group" aria-label="' + esc(g.title) + '"><h2 class="card-h">' + esc(g.title) + "</h2>" +
      g.items.map((it) =>
        '<div class="contact-row"><div class="contact-info"><a class="contact-name" href="' + it.url + '" target="_blank" rel="noopener noreferrer">' + esc(it.name) + ' <span aria-hidden="true">↗</span></a>' +
        '<span class="contact-note">' + esc(it.note) + '</span><span class="contact-url">' + esc(shortUrl(it.url)) + "</span></div>" +
        '<button type="button" class="btn" data-copy="' + esc(it.url) + '" data-copy-label="' + esc(it.name + " URL") + '">Copy URL</button></div>').join("") +
      "</section>").join("");
    return '<section class="panel" aria-label="Contact">' +
      panelHead("06", "Contact", "Email, profiles, and companies.") +
      '<div class="contact-grid"><section class="card contact-email" aria-label="Email"><h2 class="card-h">Email</h2>' +
        '<a class="contact-address" href="mailto:' + D.EMAIL + '">' + D.EMAIL.replace("@", "<wbr>@") + "</a>" +
        '<div class="card-actions"><a class="btn btn-primary" href="mailto:' + D.EMAIL + '">Write an email</a>' +
        '<button type="button" class="btn" data-copy="' + D.EMAIL + '" data-copy-label="email address">Copy address</button></div></section>' +
      html + "</div>" + panelFoot() + "</section>";
  }

  const RENDER = { home: renderHome, projects: renderProjects, websites: renderWebsites, games: renderGames, about: renderAbout, resume: renderResume, contact: renderContact };

  function pathFor(id) {
    if (id === "home") return "~/home";
    const s = D.SECTIONS.find((x) => x.id === id);
    return s ? s.path : "~/home";
  }

  /* ---------------- contraption lab ---------------- */
  function syncGameSound() {
    const btn = $('[data-cl="sound"]');
    if (!btn) return;
    const isOn = btn.getAttribute("aria-pressed") === "true";
    if (isOn !== settings.sound) btn.click();
  }

  function mountGame() {
    const mount = $("#game-mount");
    if (!mount || !window.ContraptionLab) return;
    gameCleanup = window.ContraptionLab.mount(mount);
    const btn = $('[data-cl="sound"]');
    if (btn) {
      btn.addEventListener("click", () => {
        const on = btn.getAttribute("aria-pressed") === "true";
        if (on !== settings.sound) { settings.sound = on; saveSettings(); applySettings(); }
      });
    }
    syncGameSound();
  }

  function unmountGame() {
    if (gameCleanup) {
      try { gameCleanup(); } catch (e) {}
      gameCleanup = null;
    }
    const mount = $("#game-mount");
    if (mount) mount.innerHTML = "";
  }

  /* ---------------- navigation ---------------- */
  const ALIAS = { connect: "contact" }; // section name on the earlier version of this site
  function panelFromHash() {
    const h = location.hash.replace("#", "");
    return RENDER[h] ? h : ALIAS[h] || "home";
  }

  function navigate(id, opts) {
    const o = opts || {};
    if (!RENDER[id]) id = "home";
    const same = id === current && viewport.childElementCount > 0;
    if (!o.fromHistory && !same) saveScroll();
    if (current === "games" && id !== "games") unmountGame();
    const wasGames = current === "games";
    current = id;
    viewport.innerHTML = RENDER[id]();
    paintEmblems();
    viewport.scrollTop = o.scroll || 0;
    viewport.dataset.panel = id;
    const p = pathFor(id);
    topPath.textContent = p;
    dockPath.textContent = p;
    document.title = (id === "home" ? "Miles OS 1.0" : D.SECTIONS.find((s) => s.id === id).label + " · Miles OS 1.0") + " — Joey Miles";
    $$("#dock-pills .pill[data-nav]").forEach((b) => {
      if (b.dataset.nav === id) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    if (id === "games" && !wasGames) mountGame();
    else if (id === "games" && wasGames && !$("[data-cl-root]")) mountGame();
    if (id === "home") {
      const idx = D.SECTIONS.findIndex((s) => s.id === o.from);
      if (idx >= 0) menuIndex = idx;
      highlightMenu();
    }
    if (!o.silent) click();
    if (o.focus !== false && booted) {
      const t = id === "home" ? $(".menu-item[data-menu-idx='" + menuIndex + "']") : $(".panel-title");
      if (t && o.focusTarget !== "none") t.focus({ preventScroll: true });
    }
    if (!o.fromHistory) {
      try {
        const how = o.replace || same ? "replaceState" : "pushState";
        window.history[how]({ panel: id, scroll: 0 }, "", "#" + id);
      } catch (e) {}
    }
  }

  // Remember where the reader was, so Back returns to the same place on the page.
  function saveScroll() {
    try { window.history.replaceState({ panel: current, scroll: viewport.scrollTop }, ""); } catch (e) {}
  }

  function bindHistory() {
    window.addEventListener("popstate", (e) => {
      if (settingsOpen()) closeSettings(false);
      const id = panelFromHash();
      if (id === current) return;
      navigate(id, { from: current, fromHistory: true, scroll: e.state && e.state.scroll });
    });
    $(".skip-link").addEventListener("click", (e) => { e.preventDefault(); viewport.focus(); });
  }

  function highlightMenu() {
    $$(".menu-item").forEach((b, i) => b.classList.toggle("is-cursor", i === menuIndex));
  }

  function bindViewport() {
    const hubHi = (idx, on) => {
      $$("[data-hub]", viewport).forEach((el) => { if (el.dataset.hub === String(idx)) el.classList.toggle("is-hi", on); });
      const card = $('.site-card[data-site-idx="' + idx + '"]', viewport);
      if (card) card.classList.toggle("is-hi", on);
    };
    viewport.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-hub], .site-card[data-site-idx]");
      if (t) hubHi(t.dataset.hub !== undefined ? t.dataset.hub : t.dataset.siteIdx, true);
    });
    viewport.addEventListener("pointerout", (e) => {
      const t = e.target.closest("[data-hub], .site-card[data-site-idx]");
      if (t) hubHi(t.dataset.hub !== undefined ? t.dataset.hub : t.dataset.siteIdx, false);
    });
    viewport.addEventListener("focusin", (e) => {
      const t = e.target.closest("[data-hub]");
      if (t) hubHi(t.dataset.hub, true);
    });
    viewport.addEventListener("focusout", (e) => {
      const t = e.target.closest("[data-hub]");
      if (t) hubHi(t.dataset.hub, false);
    });
    viewport.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]");
      if (nav) { e.preventDefault(); navigate(nav.dataset.nav, { from: current }); return; }
      const cp = e.target.closest("[data-copy]");
      if (cp) { copyText(cp.dataset.copy, cp.dataset.copyLabel); return; }
      if (e.target.closest("[data-copy-about]")) { copyText(D.aboutText(), "about text"); return; }
      if (e.target.closest("[data-download-about]")) { downloadBlob("About_Me_Joey_Miles.txt", D.aboutText()); return; }
      if (e.target.closest("[data-copy-resume]")) { copyText(D.resumeText(), "resume text"); return; }
      if (e.target.closest("[data-download-resume]")) { downloadBlob("Resume_Joey_Miles.txt", D.resumeText()); return; }
    });
    viewport.addEventListener("focusin", (e) => {
      const m = e.target.closest(".menu-item");
      if (m) { menuIndex = Number(m.dataset.menuIdx); highlightMenu(); }
    });
    document.addEventListener("click", (e) => {
      const nav = e.target.closest(".topbar [data-nav], .dock [data-nav]");
      if (nav) { e.preventDefault(); navigate(nav.dataset.nav, { from: current }); }
      const c = e.target.closest(".dock [data-cmd]");
      if (c) { runCommand(c.dataset.cmd, true); }
    });
  }

  /* ---------------- command dock ---------------- */
  function logLines(lines, kind) {
    cmdLog.hidden = false;
    viewport.classList.add("log-open");
    lines.forEach((ln) => {
      const div = document.createElement("div");
      div.className = "cmd-line" + (kind ? " cmd-" + kind : "") + (ln.cls ? " " + ln.cls : "");
      if (typeof ln === "string") div.textContent = ln; else div.textContent = ln.text;
      cmdLog.appendChild(div);
    });
    while (cmdLog.children.length > 60) cmdLog.removeChild(cmdLog.firstChild);
    cmdLog.scrollTop = cmdLog.scrollHeight;
  }
  function clearLog() { cmdLog.innerHTML = ""; cmdLog.hidden = true; viewport.classList.remove("log-open"); }

  const HELP = [
    "Commands:",
    "  help                 show this list",
    "  ls                   list workspace sections",
    "  home | 1–6           go home or open a section",
    "  projects websites games about resume contact",
    "  play                 open Contraption Lab",
    "  cat about | cat resume   print the text file",
    "  open <name>          open a section, project, or website",
    "  email                write to me       privacy | terms",
    "  accent <crimson|steel|amber|teal|mono>",
    "  mode <dark|light|auto>   fx <off|lite|full>",
    "  sound <on|off>       motion <on|off>  (off = reduce motion)",
    "  settings | reboot | whoami | clear"
  ];

  function listSections() {
    return D.SECTIONS.map((s) => "  " + s.num + "  " + s.path.padEnd(26, " ") + s.desc);
  }

  function findOpenable(q) {
    const n = q.toLowerCase().replace(/[^a-z0-9]/g, "");
    const sec = [{ id: "home", keys: ["home"] }].concat(D.SECTIONS.map((s) => ({ id: s.id, keys: [s.id, s.label.toLowerCase(), s.num] })));
    sec.push({ id: "games", keys: ["contraption", "contraptionlab", "play"] });
    for (const s of sec) if (s.keys.some((k) => k.replace(/[^a-z0-9]/g, "") === n)) return { section: s.id };
    const all = D.PROJECTS.map((p) => ({ name: p.name, url: p.href, keys: [p.id, p.name] }))
      .concat(D.PROJECTS.filter((p) => p.repo).map((p) => ({ name: p.name + " source", url: p.repo, keys: [p.id + "source", p.name + "source"] })))
      .concat(D.WEBSITES.map((w) => ({ name: w.name, url: w.href, keys: [w.id, w.name] })))
      .concat(D.PROFILES.map((p) => ({ name: p.name, url: p.url, keys: [p.name] })));
    for (const a of all) if (a.keys.some((k) => k.toLowerCase().replace(/[^a-z0-9]/g, "") === n)) return a;
    for (const a of all) if (a.keys.some((k) => k.toLowerCase().replace(/[^a-z0-9]/g, "").startsWith(n)) && n.length >= 3) return a;
    return null;
  }

  function runCommand(raw, fromPill) {
    const line = String(raw || "").trim();
    if (!line) return;
    logLines([{ text: "guest@miles-os " + pathFor(current) + " $ " + line, cls: "cmd-echo" }]);
    if (!fromPill) { history.push(line); histIdx = history.length; }
    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(" ").trim();
    const argl = arg.toLowerCase();
    const navMap = { projects: "projects", websites: "websites", games: "games", play: "games", about: "about", resume: "resume", contact: "contact", home: "home", "~": "home" };

    if (/^[1-6]$/.test(cmd) && !arg) { navigate(D.SECTIONS[Number(cmd) - 1].id, { from: current }); logLines(["→ " + pathFor(current)]); return; }
    if (navMap[cmd] && (!arg || cmd === "play")) {
      navigate(navMap[cmd], { from: current, focusTarget: "none" });
      logLines(["→ " + pathFor(current)]);
      return;
    }
    switch (cmd) {
      case "help": case "?": logLines(HELP); return;
      case "ls": logLines(listSections()); return;
      case "cat": {
        if (argl === "about" || argl === "about_me.txt" || argl === "about.txt") { logLines(D.aboutText().split("\n")); return; }
        if (argl === "resume" || argl === "resume.txt") { logLines(D.resumeText().split("\n")); return; }
        logLines(["cat: try 'cat about' or 'cat resume'"], "err"); return;
      }
      case "open": {
        if (!arg) { logLines(["usage: open <section | project | website>"], "err"); return; }
        const hit = findOpenable(arg);
        if (!hit) { logLines(["open: nothing named '" + arg + "'. Try 'ls'."], "err"); return; }
        if (hit.section) { navigate(hit.section, { from: current, focusTarget: "none" }); logLines(["→ " + pathFor(current)]); return; }
        logLines(["opening " + hit.name + " → " + hit.url]);
        window.open(hit.url, "_blank", "noopener,noreferrer");
        return;
      }
      case "accent":
        if (ACCENTS.includes(argl)) { setSetting("accent", argl); logLines(["accent → " + argl]); }
        else logLines(["usage: accent <" + ACCENTS.join("|") + ">"], "err");
        return;
      case "mode":
        if (MODES.includes(argl)) { setSetting("mode", argl); logLines(["mode → " + argl]); }
        else logLines(["usage: mode <dark|light|auto>"], "err");
        return;
      case "fx":
        if (FX.includes(argl)) { setSetting("fx", argl); logLines(["screen fx → " + argl]); }
        else logLines(["usage: fx <off|lite|full>"], "err");
        return;
      case "sound":
        if (argl === "on" || argl === "off") { setSetting("sound", argl === "on"); logLines(["sound effects → " + argl]); }
        else logLines(["sound effects are " + (settings.sound ? "on" : "off") + ". usage: sound <on|off>"]);
        return;
      case "motion":
        if (argl === "on" || argl === "off") { setSetting("reduceMotion", argl === "off"); logLines(["motion → " + argl + (argl === "off" ? " (reduce motion on)" : "")]); }
        else logLines(["motion is " + (settings.reduceMotion ? "off (reduce motion on)" : "on") + ". usage: motion <on|off>"]);
        return;
      case "settings": openSettings(); logLines(["settings opened"]); return;
      case "reboot": logLines(["rebooting..."]); reboot(); return;
      case "email": logLines(["opening your mail app → " + D.EMAIL]); location.href = "mailto:" + D.EMAIL; return;
      case "privacy": case "terms": location.href = cmd + ".html"; return;
      case "whoami": logLines(["guest. You're visiting Joey Miles's portfolio. No account needed."]); return;
      case "clear": clearLog(); return;
      default:
        logLines(["command not found: " + cmd + " — type 'help'"], "err");
    }
  }

  function bindDock() {
    $("#dock-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = cmdInput.value;
      cmdInput.value = "";
      runCommand(v);
    });
    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") {
        if (!history.length) return;
        e.preventDefault();
        histIdx = Math.max(0, histIdx - 1);
        cmdInput.value = history[histIdx] || "";
      } else if (e.key === "ArrowDown") {
        if (!history.length) return;
        e.preventDefault();
        histIdx = Math.min(history.length, histIdx + 1);
        cmdInput.value = histIdx >= history.length ? "" : history[histIdx];
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (!cmdLog.hidden) clearLog();
        cmdInput.blur();
      }
    });
  }

  /* ---------------- global keyboard ---------------- */
  function isTyping(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  function bindKeys() {
    document.addEventListener("keydown", (e) => {
      if (window.MilesBIOS && window.MilesBIOS.isActive()) return;
      if (e.key === "Escape") {
        if (settingsOpen()) { e.preventDefault(); closeSettings(); return; }
        if (!cmdLog.hidden) { e.preventDefault(); clearLog(); return; }
        if (current !== "home") { e.preventDefault(); navigate("home", { from: current }); }
        return;
      }
      if (settingsOpen()) return;
      if (isTyping(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "/") { e.preventDefault(); cmdInput.focus(); return; }
      if (/^[1-6]$/.test(e.key)) { e.preventDefault(); navigate(D.SECTIONS[Number(e.key) - 1].id, { from: current }); return; }
      if (e.key === "?" ) { e.preventDefault(); runCommand("help", true); return; }
      if (current === "home" && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const items = $$(".menu-item");
        if (!items.length) return;
        const active = document.activeElement && document.activeElement.classList.contains("menu-item");
        if (active) menuIndex = (menuIndex + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        else if (e.key === "ArrowUp") menuIndex = items.length - 1;
        menuIndex = Math.max(0, Math.min(items.length - 1, menuIndex));
        highlightMenu();
        items[menuIndex].focus({ preventScroll: true });
      }
    });
  }

  /* ---------------- clock & loop ---------------- */
  function tickClock() {
    const d = new Date();
    const el = $("#topbar-clock");
    el.textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    el.setAttribute("datetime", d.toISOString());
  }
  let loopIdx = 0;
  function tickLoop() {
    loopIdx = (loopIdx + 1) % 3;
    $$(".loop-word, .loop-pip").forEach((w, i) => w.classList.toggle("is-on", i % 3 === loopIdx));
  }

  /* ---------------- boot ---------------- */
  function onBootDone() {
    booted = true;
    bootTone();
  }

  function init() {
    applySettings();
    bindSettings();
    bindViewport();
    bindDock();
    bindKeys();
    tickClock();
    setInterval(tickClock, 15000);
    setInterval(() => { const u = document.getElementById("session-uptime"); if (u) u.textContent = uptimeText(); }, 1000);
    $$(".loop-word, .loop-pip").forEach((w, i) => w.classList.toggle("is-on", i % 3 === 0));
    setInterval(tickLoop, 1600);
    bindHistory();
    navigate(panelFromHash(), { silent: true, focus: false, replace: true });
    if (window.MilesBIOS) window.MilesBIOS.start();
    else onBootDone();
  }

  window.MilesOS = {
    onBootDone,
    navigate,
    runCommand,
    getSettings: () => Object.assign({}, settings),
    getPanel: () => current
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
