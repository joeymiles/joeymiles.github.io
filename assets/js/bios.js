/* Miles OS 1.0 — BIOS Boot Splash Controller + shared emblem renderer/shimmer
 * © Joey Miles
 */
(function () {
  "use strict";

  const EMBLEM_LINES = [
  "               +############+               ",
  "           ####@@@@@@@@@@@@@@####           ",
  "        ##+@@@@@@@@@@@@@@@@@@@@@@+##        ",
  "      ##@@@@@@@@@@@@@@@@@@@@@@@@@@@@##      ",
  "    ##@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@##    ",
  "   #+@@@@@@@@@@@@@@@@@@@%##**        *@+#   ",
  "  #+@@@@@@@@@@@@%                      *+#  ",
  " ##@@@@@@@@@@@  *@#                     %## ",
  " #@@@@@@@@*                              @# ",
  "#+@@@#                                   %+#",
  "##                                        %#",
  "#%@            *####              #       %#",
  "#+@       %@@@@@@@@@@@            @      %+#",
  " #@@     @@@@@@@@@@@@@            @      @# ",
  " ##@@@  #@@@@@@@@@@@@@           @      @## ",
  "  #+@@@  @@@@@@@@@@@@          @@@@%   #+#  ",
  "   #+@@@@#@@@@@@@@@%      *#@@@@@@@@@%#+#   ",
  "    ##@@@@@@#@@@%      %@@@@@@@@@@@@@@##    ",
  "      ##@@@@@*         %%*@@@@@@@@@@##      ",
  "        ##+@@@          #@@@@@@@@+##        ",
  "           ####@@@@@@@@@@@@@@####           ",
  "               +############+               "
  ];

  const POST_STEPS = [
    { label: "Checking 640K Base Memory", status: "[ OK ]", pct: 14 },
    { label: "Loading Display Engine & Accent Profile", status: "[ OK ]", pct: 30 },
    { label: "Mounting ~/projects", status: "[ OK ]", pct: 46 },
    { label: "Mounting ~/websites", status: "[ OK ]", pct: 62 },
    { label: "Loading Contraption Lab Physics Engine", status: "[ OK ]", pct: 78 },
    { label: "Starting Command Dock & Settings", status: "[ OK ]", pct: 90 },
    { label: "Workspace Ready", status: "[ OK ]", pct: 100 }
  ];

  const SESSION_KEY = "miles-os-booted";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timers = [];
  let isActive = false;

  function motionReduced() {
    return reducedMotionQuery.matches || document.documentElement.getAttribute("data-motion") === "reduced";
  }

  function clearAllTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function bootedThisSession() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; }
  }

  /* ---------- emblem ----------
   * Two copies of the same text: the base, and a bright copy seen through a slanted
   * band that slides across. Only transforms animate, so it costs no repainting. */
  function renderEmblem(host) {
    if (!host) return;
    const text = EMBLEM_LINES.join("\n");
    const base = document.createElement("pre");
    base.className = "emblem-text";
    base.textContent = text;
    const band = document.createElement("div");
    band.className = "emblem-band";
    const bright = document.createElement("pre");
    bright.className = "emblem-text emblem-bright";
    bright.textContent = text;
    band.appendChild(bright);
    host.replaceChildren(base, band);
  }

  /* ---------- BIOS boot ---------- */
  function notifyReady() {
    if (window.MilesOS && typeof window.MilesOS.onBootDone === "function") window.MilesOS.onBootDone();
  }

  function finishBoot() {
    if (!isActive) return;
    isActive = false;
    clearAllTimers();
    const screen = document.getElementById("bios-screen");
    if (screen) screen.classList.add("hidden");
    document.documentElement.classList.remove("booting");
    const device = document.getElementById("device");
    if (device) device.inert = false;
    notifyReady();
  }

  function runBios(force) {
    const screen = document.getElementById("bios-screen");
    const list = document.getElementById("bios-post-list");
    const fill = document.getElementById("bios-progress-fill");
    const pctEl = document.getElementById("bios-pct");
    const bar = document.getElementById("bios-progressbar");
    const statusText = document.getElementById("bios-status-text");
    if (!screen || !list) return;

    clearAllTimers();
    renderEmblem(document.getElementById("bios-logo"));

    // Once per browser session, and never with reduced motion. Settings > Reboot BIOS forces it.
    if (motionReduced() || (!force && bootedThisSession())) {
      isActive = false;
      screen.classList.add("hidden");
      document.documentElement.classList.remove("booting");
      notifyReady();
      return;
    }

    isActive = true;
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) {}
    document.documentElement.classList.add("booting");
    const device = document.getElementById("device");
    if (device) device.inert = true;
    screen.classList.remove("hidden");
    list.innerHTML = "";
    if (fill) fill.style.width = "0%";
    if (pctEl) pctEl.textContent = "0%";
    if (bar) bar.setAttribute("aria-valuenow", "0");
    if (statusText) statusText.textContent = "Initializing Miles OS 1.0...";

    const stepDelay = 320;
    POST_STEPS.forEach((step, idx) => {
      const t = setTimeout(() => {
        if (!isActive) return;
        const li = document.createElement("li");
        const a = document.createElement("span");
        a.textContent = step.label;
        const b = document.createElement("span");
        b.className = "post-ok";
        b.textContent = step.status;
        li.appendChild(a); li.appendChild(b);
        list.appendChild(li);
        if (fill) fill.style.width = step.pct + "%";
        if (pctEl) pctEl.textContent = step.pct + "%";
        if (bar) bar.setAttribute("aria-valuenow", String(step.pct));
        if (statusText) statusText.textContent = idx === POST_STEPS.length - 1 ? "Entering home workspace..." : step.label + "...";
      }, 160 + idx * stepDelay);
      timers.push(t);
    });

    // Auto-transition to the home workspace after ~2.6s
    timers.push(setTimeout(finishBoot, 2600));
  }

  function bindEvents() {
    const skipBtn = document.getElementById("bios-skip-btn");
    if (skipBtn) skipBtn.addEventListener("click", (e) => { e.stopPropagation(); finishBoot(); });
    const screen = document.getElementById("bios-screen");
    if (screen) screen.addEventListener("click", () => finishBoot());
    document.addEventListener("keydown", (e) => {
      if (!isActive) return;
      if (e.key === "Tab" || e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
      e.preventDefault();
      finishBoot();
    }, true);
  }

  window.MilesBIOS = {
    EMBLEM_LINES,
    renderInto: renderEmblem,
    start: function () { bindEvents(); runBios(); },
    reboot: function () { runBios(true); },
    skip: finishBoot,
    isActive: function () { return isActive; }
  };
})();

