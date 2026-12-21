(() => {
  let page = document.body.dataset.page, main = document.querySelector("main"), $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cover = (p, cls = "") => `<div class="cover ${cls}">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)}">` : "<div>Add your cover image</div>"}</div>`;
  const item = p => `<a class="item" href="project.html#${esc(p.slug)}">${cover(p)}<div><p class="eyebrow">${esc(p.type)} · ${esc(p.year)}</p><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span class="more">View project</span></div></a>`;
  const rows = list => `<div class="rows">${list.map(([h, t]) => `<div class="row"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</div>`;
  const head = (eyebrow, title) => `<div class="head"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1></div>`;
  const nav = [["about", "About"], ["skills", "Skills"], ["work", "Work"], ["contact", "Contact"]];
  const buildHeader = () => { $("header").innerHTML = `<a class="logo" href="#">${esc(ME.name)}</a><nav>${nav.map(([h, t]) => `<a href="#${h}"${h === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`; };
  $("footer").innerHTML = `<div class="wrap">© ${new Date().getFullYear()} ${esc(ME.name)}</div>`;

  const views = {
    home: () => `<div class="hero wrap"><h1>${esc(ME.greeting)}</h1><p class="lead">${esc(ME.tagline)}</p></div>`,
    work: () => {
      const card = p => `<article class="proj"><h3>${esc(p.title)}</h3><div class="info"><p>${esc(p.summary)}</p><div class="plinks"><a class="btn" href="${esc(p.github)}" target="_blank" rel="noopener">GitHub</a>${p.demo ? `<a class="btn" href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(p.demoLabel || "Live demo")}</a>` : ""}</div></div></article>`;
      const per = ME.perPage || 2, spreads = [];
      for (let k = 0; k < ME.projects.length; k += per) spreads.push(ME.projects.slice(k, k + per));
      const arrow = (id, d, label) => `<button class="arrow" id="${id}" type="button" aria-label="${label}"><svg viewBox="0 0 20 48" aria-hidden="true"><path d="${d}"/></svg></button>`;
      const many = spreads.length > 1;
      return `<div class="wrap">${head("Work", "Things I’ve <em>built</em>")}<div class="stage">${many ? arrow("prev", "M15 6 5 24 15 42", "Previous projects") : ""}<div class="window"><div class="track">${spreads.map(g => `<div class="spread">${g.map(card).join("")}</div>`).join("")}</div></div>${many ? arrow("next", "M5 6 15 24 5 42", "Next projects") : ""}${many ? `<div class="dots">${spreads.map((_, k) => `<button type="button" aria-label="Projects ${k * per + 1} to ${Math.min((k + 1) * per, ME.projects.length)}"></button>`).join("")}</div>` : ""}</div></div>`;
    },
    about: () => `<div class="wrap about">${head("About", esc(ME.aboutHeading).replace(/\*(.+?)\*/g, "<em>$1</em>"))}${ME.about.map(t => `<p>${esc(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")}</p>`).join("")}</div>`,
    skills: () => {
      const file = { "Python": "python", "C": "c", "C++": "cplusplus", "HTML": "html5", "CSS": "css3", "JavaScript": "javascript", "NumPy": "numpy", "Pandas": "pandas", "Matplotlib": "matplotlib", "Seaborn": "seaborn", "PyTorch": "pytorch", "FastAPI": "fastapi", "SQLAlchemy": "sqlalchemy", "Git": "git", "GitHub": "github", "VS Code": "vscode", "Linux": "linux", "PostgreSQL": "postgresql", "Docker": "docker", "Kubernetes": "kubernetes", "ReportLab": "reportlab" };
      const db = '<svg viewBox="0 0 24 24" fill="none" stroke="#1f5f55" stroke-width="1.7"><ellipse cx="12" cy="5.5" rx="7.5" ry="3"/><path d="M4.5 5.5v13c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-13M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/></svg>';
      const mark = x => file[x] ? `<img src="assets/icons/${file[x]}.svg" alt="">` : x === "SQL" ? db : `<b>${esc(x === "pgAdmin" ? "pg" : "RL")}</b>`;
      const all = ME.skills.flatMap(([, names]) => names);
      return `<div class="wrap">${head("Skill set", "Tools I’ve <em>used</em>")}<ul class="pool">${all.map((x, i) => `<li tabindex="0" aria-label="${esc(x)}" style="--r:${(i * 67) % 360}deg"><i class="leaf"></i><span class="mark">${mark(x)}</span><span class="name">${esc(x)}</span></li>`).join("")}</ul></div>`;
    },
    contact: () => {
      const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(ME.email)}&su=${encodeURIComponent("Hello " + ME.name)}`;
      const SV = {"gmail": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#EA4335\" d=\"M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z\"/></svg>", "github": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#181717\" d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/></svg>", "instagram": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><defs><radialGradient id=\"igr\" cx=\"22%\" cy=\"104%\" r=\"130%\"><stop offset=\"0\" stop-color=\"#FED576\"/><stop offset=\".26\" stop-color=\"#F47133\"/><stop offset=\".61\" stop-color=\"#BC3081\"/><stop offset=\"1\" stop-color=\"#4C63D2\"/></radialGradient></defs><path fill=\"url(#igr)\" d=\"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077\"/></svg>", "linkedin": "<svg viewBox=\"0 0 128 128\" aria-hidden=\"true\"><path fill=\"#0076b2\" d=\"M116 3H12a8.91 8.91 0 00-9 8.8v104.42a8.91 8.91 0 009 8.78h104a8.93 8.93 0 009-8.81V11.77A8.93 8.93 0 00116 3z\"/><path fill=\"#fff\" d=\"M21.06 48.73h18.11V107H21.06zm9.06-29a10.5 10.5 0 11-10.5 10.49 10.5 10.5 0 0110.5-10.49M50.53 48.73h17.36v8h.24c2.42-4.58 8.32-9.41 17.13-9.41C103.6 47.28 107 59.35 107 75v32H88.89V78.65c0-6.75-.12-15.44-9.41-15.44s-10.87 7.36-10.87 15V107H50.53z\"/></svg>"};
      const g = { Email: "gmail", LinkedIn: "linkedin", GitHub: "github", Instagram: "instagram" };
      const items = [{ name: "Email", href: gmail, value: ME.email, mail: true }, ...ME.links.map(([name, href, handle]) => ({ name, href, value: handle || href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "") }))];
      return `<div class="wrap center contact">${head("Contact", "Let’s make <em>something</em>")}<p class="open"><i></i>${esc(ME.open)}</p><ul class="stones">${items.map((it, k) => `<li style="--k:${k};--d:${(k * -1.3).toFixed(1)}s"><a class="stone" href="${esc(it.href)}" target="_blank" rel="noopener" aria-label="${esc(it.name)}: ${esc(it.value)}"><canvas class="rock" aria-hidden="true"></canvas><span class="glyph">${SV[g[it.name] || "gmail"]}</span></a><span class="nm">${esc(it.name)}</span>${it.mail ? `<button class="cp" id="copy" type="button" aria-label="Copy email address"><svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg><span>Copy</span></button>` : ""}</li>`).join("")}</ul></div>`;
    }
  };
  let ctl;     // everything a page starts (drifting, key presses) stops when the next page opens
  const render = () => { ctl?.abort(); ctl = new AbortController(); main.innerHTML = views[page](); if (page === "skills") float();
    if (page === "contact") rocks(); if (page === "work") pager(); };
  /* each contact stone is painted with the same stone maker the pond bed uses */
  function rocks() {
    const paint = () => {
      if (!window.pondStone) return false;
      const dpr = Math.min(devicePixelRatio || 1, 2), shape = [[1, .74], [1.1, .7], [.96, .78], [1.05, .72]];
      document.querySelectorAll(".stone").forEach((a, k) => {
        const cv = a.querySelector(".rock"), R = a.clientWidth / 2 * 1.04 * shape[k % 4][0] * dpr, st = window.pondStone(R, R * shape[k % 4][1]);
        cv.width = st.c.width; cv.height = st.c.height; cv.getContext("2d").drawImage(st.c, 0, 0);
        cv.style.width = st.c.width / dpr + "px"; cv.style.height = st.c.height / dpr + "px"; a.classList.add("ready");
      });
      return true;
    };
    if (!paint()) addEventListener("pondstone", paint, { once: true, signal: ctl.signal });
    let rt, lastW = innerWidth;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; paint(); } }, 250); }, { signal: ctl.signal });
  }

  /* leaves scattered at random, drifting and gently nudging each other apart */
  function float(sel = ".pool", opt = {}) {
    const sig = ctl.signal, pool = $(sel), bottom = opt.bottom ?? 44, rnd = (a, b) => a + Math.random() * (b - a);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ext = { dy: 0, r: 0 };
    let W, H, leaves;
    function scatter() {
      W = pool.clientWidth; H = pool.clientHeight - bottom;           // the leaves fill the space left on the screen
      const items = [...pool.children], base = opt.size ? opt.size(W, H, items.length) : Math.max(46, Math.min(140, Math.sqrt(W * H / (items.length * 1.8))));
      const cols = Math.max(2, Math.round(Math.sqrt(items.length * W / H))), rows = Math.ceil(items.length / cols);
      // pick random cells so the start is scattered but never piled up
      const cells = Array.from({ length: cols * rows }, (_, i) => i).sort(() => Math.random() - .5);
      leaves = items.map((el, i) => {
        const size = base * rnd(.88, 1.12), c = cells[i] % cols, r = Math.floor(cells[i] / cols), a = rnd(0, 6.28);
        if (opt.lotus) el.style.setProperty("--pad", size + "px"); else el.style.width = el.style.height = size + "px";
        return { el, half: size / 2, R: size / 2 + (opt.pad || 0), mx: Math.min(W / 2 - 1, Math.max(size / 2 + (opt.pad || 0), opt.side || 0)), x: (c + rnd(.2, .8)) * W / cols, y: (r + rnd(.2, .8)) * H / rows, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9 };
      });
      for (let i = 0; i < 80; i++) step(0);
    }
    function step(dt) {
      for (const l of leaves) {
        l.hold = l.el.matches(":hover, :focus-within, .is-open");
        if (l.hold) continue;      // hold still while its details are showing
        l.vx += rnd(-7, 7) * dt; l.vy += rnd(-7, 7) * dt;
        const v = Math.hypot(l.vx, l.vy) || 1, want = Math.min(Math.max(v, 6), 14), k = v > 14 ? 1 - Math.min(1, dt * 2) * (1 - want / v) : want / v;
        l.vx *= k; l.vy *= k; l.x += l.vx * dt; l.y += l.vy * dt;
      }
      for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
        const p = leaves[i], q = leaves[j], ep = p.hold ? ext.dy : 0, eq = q.hold ? ext.dy : 0;     // an open lotus also claims the room its text needs
        const dx = q.x - p.x, dy = q.y + eq - p.y - ep, d = Math.hypot(dx, dy) || 1, over = p.R + (p.hold ? ext.r : 0) + q.R + (q.hold ? ext.r : 0) + 4 - d;
        if (over <= 0) continue;
        const nx = dx / d, ny = dy / d, mp = p.hold ? 0 : q.hold ? 1 : .5, mq = q.hold ? 0 : p.hold ? 1 : .5;
        p.x -= nx * over * mp; p.y -= ny * over * mp; q.x += nx * over * mq; q.y += ny * over * mq;
        if (!p.hold) { p.vx -= nx * 2; p.vy -= ny * 2; } if (!q.hold) { q.vx += nx * 2; q.vy += ny * 2; }
      }
      for (const l of leaves) {
        if (l.x < l.mx) { l.x = l.mx; l.vx = Math.abs(l.vx); } else if (l.x > W - l.mx) { l.x = W - l.mx; l.vx = -Math.abs(l.vx); }
        if (l.y < l.R) { l.y = l.R; l.vy = Math.abs(l.vy); } else if (l.y > H - l.R) { l.y = H - l.R; l.vy = -Math.abs(l.vy); }
        l.el.style.transform = `translate(${l.x - l.half}px,${l.y - l.half}px)`;
      }
    }
    scatter();
    addEventListener("resize", () => { if (pool.clientWidth !== W || pool.clientHeight - bottom !== H) scatter(); }, { signal: sig });
    addEventListener("pointerdown", e => {                 // a touch sends nearby leaves gliding away
      if (opt.lotus || e.target.closest(sel + " li")) return;
      const box = pool.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      for (const l of leaves) { const d = Math.hypot(l.x - x, l.y - y) || 1, f = Math.max(0, 1 - d / 240) * 70; l.vx += (l.x - x) / d * f; l.vy += (l.y - y) / d * f; }
    }, { signal: sig });
    let last = performance.now();
    if (!still) requestAnimationFrame(function loop(now) { if (sig.aborted) return; step(Math.min(.05, (now - last) / 1000)); last = now; requestAnimationFrame(loop); });
  }
  /* on touch screens the first tap opens a lotus, the next follows the link */
  document.addEventListener("click", e => {
    const li = e.target.closest(".lotuses li"), open = document.querySelector(".lotuses li.is-open");
    if (open && open !== li) open.classList.remove("is-open");
    const bloom = e.target.closest(".bloom");
    if (bloom && matchMedia("(hover: none)").matches && !li.classList.contains("is-open")) { e.preventDefault(); li.classList.add("is-open"); }
  });

  /* two projects at a time: arrows, dots, keys and swipes move between them */
  function pager() {
    const track = $(".track"), spreads = [...track.children], dots = [...document.querySelectorAll(".dots button")], prev = $("#prev"), next = $("#next");
    let i = 0;
    function go(n) {
      i = Math.max(0, Math.min(spreads.length - 1, n));
      track.style.transform = `translateX(${-i * 100}%)`;
      spreads.forEach((s, k) => { s.inert = k !== i; s.style.opacity = k === i ? 1 : 0; });
      dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
      if (prev) { prev.disabled = i === 0; next.disabled = i === spreads.length - 1; }
    }
    if (prev) { prev.onclick = () => go(i - 1); next.onclick = () => go(i + 1); }
    dots.forEach((d, k) => d.onclick = () => go(k));
    addEventListener("keydown", e => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }, { signal: ctl.signal });
    let x0 = null; const win = $(".window");
    win.addEventListener("pointerdown", e => x0 = e.clientX);
    win.addEventListener("pointerup", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    go(0);
  }

  /* contact: if the stones and their labels would run past the screen, shrink them evenly to fit */
  function fitStones() {
    const ul = $(".stones"); if (!ul) return;
    ul.style.transform = "none";
    const items = [...ul.children], top = ul.getBoundingClientRect().top;
    const need = Math.max(...items.map(li => li.offsetTop + li.offsetHeight)), have = innerHeight - 14 - top;
    const k = Math.max(.55, Math.min(1, have / need));
    ul.style.transformOrigin = "50% 0"; ul.style.transform = k < 1 ? `scale(${k.toFixed(3)})` : "none";
  }
  /* shrink the text just enough that the page fits on one screen */
  function fit() {
    const el = main.firstElementChild, root = document.documentElement;
    if (page === "contact") return fitStones();
    if (!el || page === "home" || page === "skills") return;
    let s = 1; root.style.setProperty("--s", s);
    while (el.getBoundingClientRect().height > main.clientHeight - 10 && s > .5) { s = +(s - .03).toFixed(2); root.style.setProperty("--s", s); }
  }
  addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);
  /* one continuous page: the pond keeps running while the content fades between sections */
  const sections = ["about", "skills", "work", "contact"];
  const fromHash = () => { const h = location.hash.replace("#", ""); return sections.includes(h) ? h : "home"; };
  let first = true, timer;
  function route() {
    const next = fromHash();
    if (!first && next === page) return;
    const apply = () => {
      page = next; document.body.dataset.page = page;
      document.title = page === "home" ? ME.greeting : page[0].toUpperCase() + page.slice(1) + " · " + ME.greeting;
      document.documentElement.style.setProperty("--s", 1);
      buildHeader(); render(); fit(); first = false;
      requestAnimationFrame(() => document.body.classList.remove("leaving"));
    };
    clearTimeout(timer);
    if (first) apply(); else { document.body.classList.add("leaving"); timer = setTimeout(apply, 380); }
  }
  addEventListener("hashchange", route);
  route();

  main.addEventListener("click", e => {
    const b = e.target.closest("#copy"); if (!b) return;
    const select = () => {};
    navigator.clipboard ? navigator.clipboard.writeText(ME.email).then(() => { b.querySelector("span").textContent = "Copied"; setTimeout(() => b.querySelector("span").textContent = "Copy", 2200); }, select) : select();
  });
})();
