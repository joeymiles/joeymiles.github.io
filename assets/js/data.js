/* Miles OS 1.0 — site content (projects, websites, about, resume, contact)
 * © Joey Miles
 */
(function () {
  "use strict";

  const PROJECTS = [
    {
      id: "trafficwatch",
      name: "TrafficWatch",
      lang: "Python",
      href: "https://github.com/joeymiles/TrafficWatch",
      linkLabel: "View on GitHub",
      shotAlt: "TrafficWatch window with a 3D globe and a list of live connections",
      summary: "See where your computer is connecting, live, on a 3D globe. It reads connection details only, never their contents, and sends no telemetry. Works with your local AI agent, such as Claude Code or Codex, if you allow it: just ask what looks suspicious."
    },
    {
      id: "cslearninghub",
      name: "CS Learning Hub",
      lang: "TypeScript",
      href: "https://joeymiles.github.io/cs-learning-hub/",
      repo: "https://github.com/joeymiles/cs-learning-hub",
      linkLabel: "Open the app",
      shotAlt: "CS Learning Hub home screen with the mind map and quiz tiles",
      summary: "Learn certificates, PKI, SSH keys, and post-quantum cryptography through animated lessons, a clickable mind map, and quizzes with spaced review. Works online or offline."
    },
    {
      id: "neuralhub",
      name: "Neural Network Learning Hub",
      lang: "JavaScript + C#",
      href: "https://joeymiles.github.io/Neural-Network-Learning-Hub/",
      repo: "https://github.com/joeymiles/Neural-Network-Learning-Hub",
      linkLabel: "Open the app",
      shotAlt: "Neural Network Learning Hub home page with a drawing of a small network and progress tiles",
      summary: "A free course on neural networks for beginners, from a single neuron to a car that maps the road. Read a short part, then train a real network right in your browser. Includes exercises, a mind map, and quizzes."
    },
    {
      id: "psdocling",
      name: "PSDocling",
      lang: "PowerShell + Python",
      href: "https://github.com/joeymiles/PSDocling",
      linkLabel: "View on GitHub",
      shotAlt: "PSDocling web interface with an upload area and a processing queue",
      summary: "Convert PDFs, Office files, and web pages to Markdown, HTML, or JSON on your own computer. Built on Docling, with a web UI and a REST API."
    },
    {
      id: "psneuron",
      name: "PSNeuron",
      lang: "PowerShell + C#",
      href: "https://github.com/joeymiles/PSNeuron",
      linkLabel: "View on GitHub",
      shotAlt: "PSNeuron window with a network diagram, live server readings, a loss chart, and a coach",
      summary: "Watch a small neural network learn, then take it apart. A Windows desktop app with two beginner courses and a coach that explains each change. Written in PowerShell with a fast C# engine."
    },
    {
      id: "pscsvsqliteorm",
      name: "PSCsvSQLiteORM",
      lang: "PowerShell",
      href: "https://github.com/joeymiles/PSCsvSQLiteORM",
      linkLabel: "View on GitHub",
      shotAlt: "PowerShell session importing CSV files and running a join query",
      summary: "Load CSV files into SQLite and query them as PowerShell objects, with relationships, joins, upserts, and migrations. No database server needed."
    }
  ];

  /* License and screenshot come from each project's own repository (see tools/sync_projects.py). */
  const SYNCED = window.MilesSynced || {};
  PROJECTS.forEach((p) => {
    const s = SYNCED[p.id] || {};
    p.license = s.license || "";
    p.shot = s.hash ? {
      small: "assets/img/projects/" + p.id + "-640.webp?h=" + s.hash,
      large: "assets/img/projects/" + p.id + "-1200.webp?h=" + s.hash,
      width: s.width, height: s.height
    } : null;
  });

  const WEBSITES = [
    { id: "npreq", name: "NPReq", kind: "Website", href: "https://npreq.com/", openLabel: "Open site", summary: "Look up nurse practitioner (NP) and APRN requirements, state by state." },
    { id: "npreqmcp", name: "NPReq MCP Server", kind: "Open-source server · MIT", href: "https://github.com/Miles-Medical-Service/npreq-mcp", openLabel: "View on GitHub", summary: "Gives AI assistants read-only access to NPReq requirements data, using your own API key." },
    { id: "ceme", name: "CeMe Tracker", kind: "Website · app coming soon", href: "https://cemetracker.com/", openLabel: "Open site", summary: "License and continuing education tracking for nurse practitioners in every state." },
    { id: "statedata", name: "State Data Search", kind: "Website", href: "https://cemetracker.com/state-data-hub", openLabel: "Open site", summary: "Free NP and APRN license requirements by state: CE hours, renewal cycle, fees, and official sources." },
    { id: "mms", name: "Miles Medical Services", kind: "Company site", href: "https://milesmedicalservices.com/", openLabel: "Open site", summary: "The healthcare software company behind CeMe Tracker." },
    { id: "mts", name: "Miles Technology Services", kind: "Company site", href: "https://milestechnologyservices.com/", openLabel: "Open site", summary: "After-hours IT support for small and medium-sized businesses: email, Wi-Fi, computers, and backups." }
  ];

  const EMAIL = "support@milestechnologyservices.com";

  const PROFILES = [
    { name: "GitHub", url: "https://github.com/joeymiles", note: "Code and open-source projects" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/joey-miles-07ba6326", note: "Work history and messages" }
  ];

  const SECTIONS = [
    { id: "projects", num: "01", label: "Projects", path: "~/projects", desc: "Open-source tools you can run" },
    { id: "websites", num: "02", label: "Websites", path: "~/websites", desc: "Sites & services I maintain" },
    { id: "games", num: "03", label: "Games", path: "~/games", desc: "Play Contraption Lab" },
    { id: "about", num: "04", label: "About", path: "~/about", desc: "How I work & what I use" },
    { id: "resume", num: "05", label: "Resume", path: "~/resume", desc: "Experience & skills" },
    { id: "contact", num: "06", label: "Contact", path: "~/contact", desc: "Email & profiles" }
  ];

  const TAGLINE = "Tinkering with ideas, making useful, interesting things. Sharing information and cool stuff.";

  const ABOUT = {
    languages: ["PowerShell", "Python", "TypeScript", "SQL"],
    intro: "I like learning new technologies quickly, then turning what I learn into practical tools people can actually run.",
    languageNotes: [
      { lang: "PowerShell", text: "Automation scripts and document pipelines, from Docling document conversion (PSDocling) to a CSV-to-SQLite mini-ORM (PSCsvSQLiteORM) and a neural-network teaching app (PSNeuron)." },
      { lang: "Python", text: "Local-first tools that run on your own computer, like TrafficWatch, a 3D globe of live network connections that your local AI agent can check for you." },
      { lang: "TypeScript", text: "Web and study apps, like CS Learning Hub with its animated lessons, mind map, and review quizzes." },
      { lang: "SQL", text: "Data utilities that catalog, join, and migrate tabular data, often paired with PowerShell." }
    ],
    focus: ["Information Security", "Practical Automation", "Local-First Desktop Tools", "Document Pipelines", "Data Utilities", "Web & Cloud Systems", "Open Source"]
  };

  const RESUME = {
    name: "Joey Miles",
    summary: "Creative problem-solver who learns new technologies quickly and turns them into practical, maintainable systems. My work spans information security, PowerShell and Python automation, TypeScript web apps, local-first desktop tools, and document pipelines, much of it shared as open source.",
    experience: [
      {
        role: "Information Security, Senior Advisor",
        org: "Enterprise Healthcare Organization",
        dates: "Jul 2023 – Present",
        bullets: [
          "Designs, implements, and tests secure enterprise systems.",
          "Leads practical automation and reliability improvements.",
          "Collaborates across teams to solve complex technical problems."
        ]
      },
      {
        role: "Information Security Advisor",
        org: "Enterprise Healthcare Organization",
        dates: "Jun 2021 – Jul 2023",
        bullets: [
          "Supported enterprise security engineering, tooling, and automation.",
          "Collaborated across teams to improve system reliability."
        ]
      },
      {
        role: "Senior Security Analyst",
        org: "Enterprise Healthcare Organization",
        dates: "Jan 2020 – Jun 2021",
        bullets: [
          "Performed security analysis, built tooling, and hardened systems.",
          "Built repeatable workflows and documentation."
        ]
      },
      {
        role: "Independent Builder & Founder",
        org: "Miles Medical Services, Miles Technology Services, CeMe Tracker & NPReq",
        dates: "Ongoing",
        bullets: [
          "Builds and maintains practical software, healthcare licensure and CE tracking tools, web applications, and open-source utilities released under the MIT license."
        ]
      }
    ],
    education: { degree: "Associate's Degree, Computer Networking Systems", school: "ITT Technical Institute" },
    technical: ["PowerShell", "Python", "TypeScript", "SQL", "HTML/CSS", "Information Security", "Practical Automation", "Local-First Desktop Tools", "Document Pipelines", "Data Utilities", "Web & Cloud Systems"]
  };

  function aboutText() {
    const lines = [
      "============================================================",
      "  JOEY MILES — ABOUT ME",
      "============================================================",
      "",
      '"' + TAGLINE + '"',
      "",
      "FOCUS & TOOLS",
      "------------------------------------------------------------",
      "• Core languages: " + ABOUT.languages.join(", "),
      "• PowerShell: automation and document pipelines",
      "• Python: local-first tools that run on your own computer",
      "• TypeScript: web and study apps",
      "• Style: local-first desktop tools, practical automation,",
      "  document pipelines, data utilities, and teaching demos.",
      "• Open source: clone it, read it, run it.",
      "",
      "PUBLIC REPOSITORIES (github.com/joeymiles)",
      "------------------------------------------------------------"
    ];
    PROJECTS.forEach((p, i) => {
      lines.push((i + 1) + ". " + p.name + " — " + p.lang + (p.license ? ", " + p.license : ""));
      lines.push("   " + p.href);
      if (p.repo) lines.push("   Source: " + p.repo);
    });
    lines.push("", "WEBSITES & SERVICES", "------------------------------------------------------------");
    WEBSITES.forEach((w) => lines.push("• " + w.name + " — " + w.href));
    lines.push("", "CONTACT", "------------------------------------------------------------");
    lines.push("• Email — " + EMAIL);
    PROFILES.forEach((p) => lines.push("• " + p.name + " — " + p.url));
    lines.push("");
    return lines.join("\n");
  }

  function resumeText() {
    const L = [];
    L.push("==================================================================");
    L.push("  JOEY MILES");
    L.push("  GitHub:   https://github.com/joeymiles");
    L.push("  LinkedIn: https://www.linkedin.com/in/joey-miles-07ba6326");
    L.push("==================================================================");
    L.push("", "SUMMARY", "------------------------------------------------------------------");
    L.push(RESUME.summary);
    L.push("", "EXPERIENCE", "------------------------------------------------------------------");
    RESUME.experience.forEach((e) => {
      L.push(e.role);
      L.push(e.org + " · " + e.dates);
      e.bullets.forEach((b) => L.push("• " + b));
      L.push("");
    });
    L.push("EDUCATION", "------------------------------------------------------------------");
    L.push(RESUME.education.degree, RESUME.education.school, "");
    L.push("SELECTED OPEN-SOURCE PROJECTS", "------------------------------------------------------------------");
    PROJECTS.forEach((p) => {
      L.push("• " + p.name + " (" + p.lang + ") — " + p.summary);
      L.push("  " + p.href);
      if (p.repo) L.push("  Source: " + p.repo);
      L.push("");
    });
    L.push("WEBSITES & SERVICES", "------------------------------------------------------------------");
    WEBSITES.forEach((w) => {
      L.push("• " + w.name + " — " + w.summary);
      L.push("  " + w.href, "");
    });
    L.push("TECHNICAL FOCUS", "------------------------------------------------------------------");
    L.push("• Languages & markup: PowerShell, Python, TypeScript, SQL, HTML/CSS");
    L.push("• Information Security · Practical Automation");
    L.push("• Local-First Desktop Tools · Document Pipelines");
    L.push("• Data Utilities · Web & Cloud Systems");
    L.push("• Open-Source Software", "");
    return L.join("\n");
  }

  window.MilesData = {
    PROJECTS, WEBSITES, PROFILES, EMAIL, SECTIONS, TAGLINE, ABOUT, RESUME,
    aboutText, resumeText
  };
})();

