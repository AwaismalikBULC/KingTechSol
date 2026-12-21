/* =========================================================
   KINGTECH SOLUTIONS — self-contained interactions & animation
   Zero dependencies. Vanilla JS + CSS transitions.
   ========================================================= */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lerp = (a, b, t) => a + (b - a) * t;

  if (!reduce) document.body.classList.add("anim");

  const TECH = {
    frontend: [["⚛","React","#42b9d9"],["N","Next.js","#111111"],["V","Vue.js","#36b87d"],["N","Nuxt","#13af80"],["S","Svelte","#ff5b1a"],["A","Astro","#a85aff"]],
    backend: [["◆","Node.js","#3c873a"],["py","Python","#4b8bbe"],["Go","Go","#00add8"],["L","Laravel","#ff2d20"],["#",".NET","#512bd4"],["R","Rails","#cc0000"]],
    mobile: [["▯","React Native","#42b9d9"],["F","Flutter","#47c5fb"],["s","Swift","#f05138"],["K","Kotlin","#a97bff"],["E","Expo","#111111"],["◎","PWA","#ff5b1a"]],
    cloud: [["a","AWS","#ff9900"],["▲","Vercel","#111111"],["G","GCP","#4285f4"],["Az","Azure","#0078d4"],["◭","Cloudflare","#f38020"],["D","DigitalOcean","#0080ff"]],
    devops: [["⌘","Docker","#2496ed"],["⎈","Kubernetes","#326ce5"],["↻","GH Actions","#2088ff"],["T","Terraform","#7b42bc"],["N","Nginx","#009639"],["◷","Grafana","#f46800"]],
    databases: [["P","PostgreSQL","#336791"],["M","MySQL","#00758f"],["◍","MongoDB","#13aa52"],["R","Redis","#dc382d"],["S","Supabase","#3ecf8e"],["Pr","Prisma","#2d3748"]],
    ai: [["◉","OpenAI","#111111"],["✶","Claude","#ff5b1a"],["▤","LangChain","#1c3c3c"],["◈","Pinecone","#111111"],["H","Hugging Face","#ffbd13"],["L","Llama","#4267b2"]],
    analytics: [["▦","GA4","#e37400"],["◐","Plausible","#5850ec"],["P","PostHog","#f54e00"],["◈","Metabase","#509ee3"],["▥","Looker","#4285f4"],["M","Mixpanel","#7856ff"]],
    cms: [["W","WordPress","#21759b"],["S","Sanity","#f03e2f"],["C","Contentful","#2478cc"],["St","Strapi","#4945ff"],["◳","Shopify","#95bf47"],["P","Payload","#111111"]],
  };

  /* ---------- smooth anchor scroll + mobile close ---------- */
  const header = $("#header");
  const headerH = () => (header ? header.offsetHeight + 24 : 90);
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      closeMobile();
      const y = t.getBoundingClientRect().top + window.scrollY - headerH();
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* ---------- header shrink + scroll progress (rAF-throttled) ---------- */
  const bar = $(".scroll-progress span");
  let scrollTicking = false;
  function onScrollFrame() {
    const y = window.scrollY;
    if (header) header.classList.toggle("shrink", y > 40);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    updatePinProcess();
    scrollTicking = false;
  }
  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  const burger = $(".nav__burger"), mobile = $("#mobileMenu");
  function closeMobile() {
    if (!mobile) return;
    mobile.hidden = true;
    burger && burger.classList.remove("open");
    burger && burger.setAttribute("aria-expanded", "false");
  }
  if (burger) burger.addEventListener("click", () => {
    const open = mobile.hidden;
    mobile.hidden = !open;
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });

  /* ---------- active nav link via IntersectionObserver ---------- */
  const navLinks = $$(".nav__links a");
  const byId = {};
  navLinks.forEach((l) => { const s = $(l.getAttribute("href")); if (s) byId[s.id] = l; });
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((l) => l.classList.remove("is-active"));
        const link = byId[en.target.id];
        if (link) link.classList.add("is-active");
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(byId).forEach((id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });

  /* =========================================================
     REVEAL ENGINE
     ========================================================= */
  if (reduce) {
    // make everything visible, keep widgets interactive
    buildTech(); initTabs(); initSlider(); initFaq();
    return;
  }

  // staggered group reveals
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.hasAttribute("data-stagger")) {
        $$("[data-card],[data-stage]", el).forEach((c, i) => {
          c.style.transitionDelay = (i * 0.08) + "s";
          c.classList.add("in");
        });
      } else {
        el.classList.add("in");
      }
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });

  // observe single reveals (outside hero) and stagger groups
  $$("[data-reveal]").forEach((el) => { if (!el.closest(".hero")) io.observe(el); });
  $$("[data-stagger]").forEach((el) => io.observe(el));
  // lone cards / stages not inside a stagger group
  $$("[data-card],[data-stage]").forEach((el) => { if (!el.closest("[data-stagger]")) io.observe(el); });

  /* =========================================================
     HERO LOAD CHOREOGRAPHY
     ========================================================= */
  function playHero() {
    const hero = $(".hero");
    const seq = [
      [".hero .eyebrow", 100],
      [".hero__title", 220],        // triggers masked line reveal (CSS delays stagger)
      [".hero__sub", 780],
      [".hero__cta", 900],
      [".flow__label", 1020],
    ];
    seq.forEach(([sel, d]) => setTimeout(() => { const el = $(sel); if (el) el.classList.add("in"); }, d));
    // flow cards stagger
    $$(".flow__card").forEach((c, i) => setTimeout(() => c.classList.add("in"), 1120 + i * 90));
    // note + pills
    setTimeout(() => { const n = $(".flow__note"); if (n) n.classList.add("in"); }, 1600);
    $$(".hero__pills .pill").forEach((p, i) => setTimeout(() => p.classList.add("in"), 1700 + i * 90));
    // windows
    setTimeout(() => hero && hero.classList.add("ready"), 500);
    // code typing
    typeCode(1500);
  }
  window.__playHero = playHero;

  /* =========================================================
     PAGE LOADER
     ========================================================= */
  function initLoader() {
    const loader = $("#loader");
    const body = document.body;
    if (!loader) { body.classList.remove("loading"); playHero(); return; }
    const MIN = 1900;
    const start = performance.now();
    const finish = () => {
      const elapsed = performance.now() - start;
      const wait = Math.max(0, MIN - elapsed);
      setTimeout(() => {
        loader.classList.add("is-done");
        body.classList.remove("loading");
        setTimeout(() => { loader.remove(); }, 1100);
        setTimeout(playHero, 320);
      }, wait);
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
  }
  initLoader();

  /* =========================================================
     ROBOT: eye tracking, blink, head tilt
     ========================================================= */
  function initBot() {
    const bot = $(".bot");
    if (!bot) return;
    const head = bot.querySelector(".bot__head");
    const pL = bot.querySelector(".bot__pupil--l");
    const pR = bot.querySelector(".bot__pupil--r");
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const MAX_X = 14, MAX_Y = 10;
    const target = { headTilt: 0, cur: 0 };
    if (fine) {
      window.addEventListener("mousemove", (e) => {
        const nx = (e.clientX / window.innerWidth) - 0.5;
        const ny = (e.clientY / window.innerHeight) - 0.5;
        tx = Math.max(-1, Math.min(1, nx * 2)) * MAX_X;
        ty = Math.max(-1, Math.min(1, ny * 2)) * MAX_Y;
        target.headTilt = nx * 4;
      });
    }
    function tick() {
      cx = lerp(cx, tx, 0.3);
      cy = lerp(cy, ty, 0.3);
      target.cur = lerp(target.cur, target.headTilt, 0.14);
      if (pL) pL.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      if (pR) pR.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      if (head) head.style.transform = `rotate(${target.cur.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // Smile when user hovers any "Contact" link/button
    $$("a[href='#contact']").forEach((a) => {
      a.addEventListener("mouseenter", () => bot.classList.add("is-smiling"));
      a.addEventListener("mouseleave", () => bot.classList.remove("is-smiling"));
      a.addEventListener("focus", () => bot.classList.add("is-smiling"));
      a.addEventListener("blur", () => bot.classList.remove("is-smiling"));
    });
    // blink loop
    function scheduleBlink() {
      const delay = 2200 + Math.random() * 3500;
      setTimeout(() => {
        bot.classList.add("is-blinking");
        setTimeout(() => {
          bot.classList.remove("is-blinking");
          // occasional double-blink
          if (Math.random() < 0.25) {
            setTimeout(() => {
              bot.classList.add("is-blinking");
              setTimeout(() => { bot.classList.remove("is-blinking"); scheduleBlink(); }, 240);
            }, 160);
          } else scheduleBlink();
        }, 240);
      }, delay);
    }
    scheduleBlink();
  }
  initBot();

  /* =========================================================
     HERO FLOATING WINDOWS: float loop + mouse parallax (rAF)
     ========================================================= */
  const wins = $$(".win.float").map((el, i) => ({
    el, i,
    amp: 7 + i * 2,
    speed: 0.0007 + i * 0.00012,
    phase: i * 1.4,
    px: 0, py: 0, tx: 0, ty: 0, // parallax current/target
  }));
  const heroEl = $(".hero");
  if (heroEl && fine) {
    heroEl.addEventListener("mousemove", (e) => {
      const r = heroEl.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      wins.forEach((w) => { const depth = (w.i + 1) * 6; w.tx = -nx * depth; w.ty = -ny * depth * 0.6; });
    });
    heroEl.addEventListener("mouseleave", () => wins.forEach((w) => { w.tx = 0; w.ty = 0; }));
  }
  function floatFrame(t) {
    wins.forEach((w) => {
      w.px = lerp(w.px, w.tx, 0.08);
      w.py = lerp(w.py, w.ty, 0.08);
      const fy = Math.sin(t * w.speed + w.phase) * w.amp;
      w.el.style.transform = `translate3d(${w.px.toFixed(2)}px, ${(w.py + fy).toFixed(2)}px, 0)`;
    });
    requestAnimationFrame(floatFrame);
  }
  if (wins.length) requestAnimationFrame(floatFrame);

  /* ---------- hero background parallax on scroll ---------- */
  const glow1 = $(".hero__glow--1"), content = $(".hero__content"), visual = $(".hero__visual");
  function heroParallax() {
    const y = window.scrollY;
    if (y < window.innerHeight * 1.2) {
      if (glow1) glow1.style.transform = `translateY(${y * 0.25}px)`;
      if (content) content.style.transform = `translateY(${y * -0.04}px)`;
    }
  }
  window.addEventListener("scroll", heroParallax, { passive: true });

  /* =========================================================
     CUSTOM CURSOR
     ========================================================= */
  const cursor = $(".cursor");
  if (cursor && fine) {
    document.body.classList.add("has-cursor");
    const dot = $(".cursor__dot"), ring = $(".cursor__ring");
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.left = mx + "px"; dot.style.top = my + "px"; });
    (function ring_loop() { rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18); ring.style.left = rx + "px"; ring.style.top = ry + "px"; requestAnimationFrame(ring_loop); })();
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest("a,button,.tilt,.cap,.chips span,.mrow,.pill")) cursor.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest("a,button,.tilt,.cap,.chips span,.mrow,.pill")) cursor.classList.remove("is-hover");
    });
  }

  /* =========================================================
     MAGNETIC BUTTONS + TILT CARDS
     ========================================================= */
  if (fine) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
    $$(".tilt").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(800px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-6px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  /* =========================================================
     PIN-PROCESS: horizontal track driven by vertical scroll
     ========================================================= */
  const ppSection = $(".pin-process");
  const ppTrack = $("#ppTrack");
  const ppSlides = $$(".pslide");
  const ppFill = $("#ppFill");
  const ppRail = $("#ppRail");
  const ppIdx = $("#ppIdx");
  const ppDots = $$(".pdot");
  let ppCurIdx = -1;
  function updatePinProcess() {
    if (!ppSection || !ppTrack || ppSlides.length === 0) return;
    if (window.innerWidth <= 860) return;
    const r = ppSection.getBoundingClientRect();
    const scrollable = ppSection.offsetHeight - window.innerHeight;
    const progress = clamp((-r.top) / Math.max(1, scrollable), 0, 1);
    const total = ppSlides.length;
    // Horizontal translate: move the track so cards slide through its viewport
    const viewport = ppTrack.parentElement;
    const trackW = ppTrack.scrollWidth;
    const viewW = viewport ? viewport.clientWidth : ppSection.offsetWidth;
    const maxShift = Math.max(0, trackW - viewW + 40);
    ppTrack.style.transform = `translateX(${-progress * maxShift}px)`;
    // Index & rail
    const idx = Math.min(total - 1, Math.floor(progress * total * 0.999));
    if (ppRail) ppRail.style.width = (progress * 100) + "%";
    if (ppFill) ppFill.style.width = (((idx + 1) / total) * 100) + "%";
    if (idx !== ppCurIdx) {
      ppCurIdx = idx;
      if (ppIdx) ppIdx.textContent = String(idx + 1).padStart(2, "0");
      ppSlides.forEach((s, i) => {
        s.classList.toggle("is-active", i === idx);
        s.classList.toggle("is-past", i < idx);
      });
      ppDots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }
  }
  // dot jump
  ppDots.forEach((d) => d.addEventListener("click", () => {
    if (!ppSection) return;
    const i = parseInt(d.dataset.idx, 10);
    const scrollable = ppSection.offsetHeight - window.innerHeight;
    const sectionTop = ppSection.offsetTop;
    const t = i / (ppSlides.length - 1);
    window.scrollTo({ top: sectionTop + t * scrollable, behavior: "smooth" });
  }));

  /* =========================================================
     PORTFOLIO: floating preview that chases the cursor
     ========================================================= */
  const pfolio = $("#pfolio");
  const pfPreview = $("#pfPreview");
  if (pfolio && pfPreview && fine) {
    const cards = $$(".pf-preview__card", pfPreview);
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let cx = tx, cy = ty;
    let visible = false;
    pfolio.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!visible) { pfPreview.classList.add("is-visible"); visible = true; }
    });
    pfolio.addEventListener("mouseleave", () => {
      pfPreview.classList.remove("is-visible"); visible = false;
      cards.forEach((c) => c.classList.remove("is-on"));
    });
    $$(".pfrow", pfolio).forEach((row) => {
      const key = row.dataset.key;
      const color = row.dataset.color;
      row.style.setProperty("--pf-bg", color);
      row.addEventListener("mouseenter", () => {
        cards.forEach((c) => c.classList.toggle("is-on", c.dataset.view === key));
      });
    });
    function pfTick() {
      cx = lerp(cx, tx, 0.18);
      cy = lerp(cy, ty, 0.18);
      pfPreview.style.left = cx + "px";
      pfPreview.style.top = cy + "px";
      requestAnimationFrame(pfTick);
    }
    requestAnimationFrame(pfTick);
  }

  /* =========================================================
     AI PIPELINE sequential highlight loop (only while in view)
     ========================================================= */
  const pipes = $$(".pipe");
  if (pipes.length) {
    let timer = null, idx = 0;
    function step() {
      pipes.forEach((p) => p.classList.remove("is-lit"));
      pipes[idx].classList.add("is-lit");
      idx = (idx + 1) % pipes.length;
    }
    const flowIO = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting && !timer) { step(); timer = setInterval(step, 1100); }
        else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; pipes.forEach((p) => p.classList.remove("is-lit")); }
      });
    }, { threshold: 0.25 });
    flowIO.observe($(".ai__flow"));
  }

  /* =========================================================
     HERO FLOW CARD CYCLE
     ========================================================= */
  const flowCards = $$(".flow__card");
  const flowTrack = $(".flow__track");
  if (flowCards.length && flowTrack) {
    let fi = 0;
    flowTrack.style.setProperty("--flow-progress", fi);
    setInterval(() => {
      flowCards.forEach((c) => c.classList.remove("is-active"));
      fi = (fi + 1) % flowCards.length;
      flowCards[fi].classList.add("is-active");
      flowTrack.style.setProperty("--flow-progress", fi);
    }, 2600);
  }

  buildTech(); initTabs(); initSlider(); initFaq();
  initAiTerm(); initDevopsPipe();
  initBento(); initFaqSearch(); initDeck(); initConv(); initFooterWord();
  initHeroTerm();
  onScroll();

  /* =========================================================
     FUNCTIONS
     ========================================================= */
  function typeCode(delay) {
    const el = $("#heroCode");
    if (!el) return;
    const html = el.innerHTML;
    const lines = html.split("\n");
    el.innerHTML = "";
    el.style.minHeight = "7em";
    let i = 0;
    const tick = () => {
      if (i >= lines.length) return;
      el.innerHTML = lines.slice(0, i + 1).join("\n");
      i++;
      setTimeout(tick, 150);
    };
    setTimeout(tick, delay || 0);
  }

  function buildTech() {
    const panel = $("#techPanel");
    if (!panel) return;
    let paused = false;
    let ry = 0, vy = 0.15; // auto spin speed
    let targetVy = 0.15;
    panel._render = function (key) {
      const items = TECH[key] || [];
      const n = items.length;
      const radius = Math.max(220, n * 42);
      const chips = items.map(([g, name, col], i) => {
        const angle = (360 / n) * i;
        return `<div class="tech__chip" data-angle="${angle}"><b style="color:${col}">${g || name[0]}</b><span>${name}</span></div>`;
      }).join("");
      panel.innerHTML = `<div class="tech__orbit" id="techOrbit">${chips}</div><div class="tech__hub" aria-hidden="true"><span>${key.toUpperCase()}</span></div>`;
      const orbit = panel.querySelector(".tech__orbit");
      const chipEls = $$(".tech__chip", orbit);
      chipEls.forEach((c) => {
        c.addEventListener("mouseenter", () => { paused = true; });
        c.addEventListener("mouseleave", () => { paused = false; });
      });
      cancelAnimationFrame(panel._raf);
      function spin() {
        if (!paused) ry -= vy;
        chipEls.forEach((c) => {
          const base = parseFloat(c.dataset.angle);
          const a = (base + ry) * Math.PI / 180;
          const x = Math.sin(a) * radius;
          const z = Math.cos(a) * radius;
          const depth = (z + radius) / (2 * radius); // 0 (back) → 1 (front)
          const s = 0.7 + depth * 0.5;
          const opacity = 0.35 + depth * 0.65;
          c.style.transform = `translate3d(${x}px, 0, ${z}px) scale(${s})`;
          c.style.opacity = opacity;
          c.style.zIndex = Math.round(depth * 1000);
        });
        panel._raf = requestAnimationFrame(spin);
      }
      spin();
    };
    // drag-to-spin for touch/mouse
    let dragging = false, lastX = 0;
    panel.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; paused = true; panel.setPointerCapture(e.pointerId); });
    panel.addEventListener("pointermove", (e) => { if (!dragging) return; const dx = e.clientX - lastX; ry += dx * 0.5; lastX = e.clientX; });
    panel.addEventListener("pointerup", () => { dragging = false; paused = false; });
    panel.addEventListener("pointercancel", () => { dragging = false; paused = false; });
    panel._render("frontend");
  }
  function initTabs() {
    const tabs = $$(".tech__tab"), panel = $("#techPanel");
    tabs.forEach((tab) => tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      if (panel && panel._render) panel._render(tab.dataset.tab);
    }));
  }

  function initSlider() {
    const track = $("#sliderTrack");
    if (!track) return;
    const cards = $$(".tcard", track);
    const dotsWrap = $("#sliderDots");
    let idx = 0, auto = null;
    const maxIdx = () => cards.length - 1;
    const dots = cards.map((_, i) => { const b = document.createElement("button"); b.setAttribute("aria-label", "Go to slide " + (i + 1)); b.addEventListener("click", () => { go(i); restart(); }); dotsWrap.appendChild(b); return b; });
    function go(i) {
      idx = clamp(i, 0, maxIdx());
      track.style.transform = `translateX(${-idx * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle("is-active", di === idx));
    }
    function restart() { if (reduce) return; clearInterval(auto); auto = setInterval(() => go(idx >= maxIdx() ? 0 : idx + 1), 5000); }
    $("#nextSlide").addEventListener("click", () => { go(idx >= maxIdx() ? 0 : idx + 1); restart(); });
    $("#prevSlide").addEventListener("click", () => { go(idx <= 0 ? maxIdx() : idx - 1); restart(); });
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => go(idx), 150); });
    track.addEventListener("mouseenter", () => clearInterval(auto));
    track.addEventListener("mouseleave", restart);
    go(0); restart();
  }

  function initFaq() {
    $$(".faq__item").forEach((item) => {
      const q = $(".faq__q", item), a = $(".faq__a", item);
      q.addEventListener("click", () => {
        const open = item.classList.contains("is-open");
        $$(".faq__item.is-open").forEach((o) => { if (o !== item) { o.classList.remove("is-open"); $(".faq__a", o).style.height = "0px"; } });
        if (open) { item.classList.remove("is-open"); a.style.height = "0px"; }
        else { item.classList.add("is-open"); a.style.height = a.scrollHeight + "px"; }
      });
    });
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => {
      $$(".faq__item.is-open .faq__a").forEach((a) => { a.style.height = a.scrollHeight + "px"; });
    }, 150); });
  }

  /* =========================================================
     AI TERMINAL — simulated prompt/response loop
     ========================================================= */
  function initAiTerm() {
    const log = $("#aiTermLog");
    const input = $("#aiTermInput");
    if (!log || !input) return;
    const CONVOS = [
      { q: "summarize yesterday's sales",
        a: "Revenue up 12.4% to $84,210. Subscriptions led; mobile checkout drove 68% of orders." },
      { q: "draft a follow-up to our enterprise lead",
        a: "Hi Alex — great chat on Tuesday. Attaching the proposal and a 20-min slot for next week to walk through pricing." },
      { q: "why did support tickets spike at 3pm?",
        a: "Checkout error on iOS Safari after the 2:48pm release. Hotfix 3.2.1 shipped at 3:17; ticket rate back to baseline." },
      { q: "weekly status for the growth squad",
        a: "+2 features shipped · experiment B won by 7.2% conversion · onboarding time down 41s · 3 bugs open." },
    ];
    let visible = false;
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { visible = e.isIntersecting; }), { threshold: 0.15 });
    io.observe(log.closest(".ai-term"));
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function typeText(el, text, speed) {
      el.textContent = "";
      for (let i = 0; i < text.length; i++) {
        el.textContent += text[i];
        await sleep(speed + Math.random() * 20);
      }
    }
    async function loop() {
      let i = 0;
      // first mount: wait until visible
      while (!visible) await sleep(400);
      while (true) {
        const c = CONVOS[i % CONVOS.length];
        // type the prompt in the input bar
        await typeText(input, c.q, 42);
        await sleep(600);
        // commit prompt to log
        const pLine = document.createElement("div");
        pLine.className = "ai-term__line ai-term__line--p";
        pLine.innerHTML = `<span class="ai-term__caret">›</span><span>${c.q}</span>`;
        log.appendChild(pLine);
        input.textContent = "";
        // thinking indicator
        const think = document.createElement("div");
        think.className = "ai-term__line ai-term__line--think";
        think.innerHTML = `<span class="ai-term__spin">∴</span><span>thinking…</span>`;
        log.appendChild(think);
        log.scrollTop = log.scrollHeight;
        await sleep(900);
        think.remove();
        // stream response word-by-word
        const rLine = document.createElement("div");
        rLine.className = "ai-term__line ai-term__line--a";
        const prefix = document.createElement("span"); prefix.className = "ai-term__bullet"; prefix.textContent = "◆"; rLine.appendChild(prefix);
        const body = document.createElement("span"); body.className = "ai-term__body-txt"; rLine.appendChild(body);
        log.appendChild(rLine);
        const words = c.a.split(" ");
        for (let w = 0; w < words.length; w++) {
          body.textContent += (w === 0 ? "" : " ") + words[w];
          log.scrollTop = log.scrollHeight;
          await sleep(60 + Math.random() * 90);
        }
        await sleep(2200);
        // clear log, start next
        while (log.firstChild && log.children.length > 6) log.removeChild(log.firstChild);
        i++;
        if (i % CONVOS.length === 0) {
          // full clear every cycle
          await sleep(400);
          log.innerHTML = "";
        }
      }
    }
    loop();
  }

  /* =========================================================
     BENTO — count-up + reveal bars
     ========================================================= */
  function initBento() {
    // reveal rows + animate bars
    $$(".why2__row").forEach((row, i) => {
      const io = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.style.transitionDelay = (i * 0.07) + "s";
        e.target.classList.add("in");
      }), { threshold: 0.2 });
      io.observe(row);
    });
    // count-up for stats
    $$(".why2__stat em[data-count-to]").forEach((el) => {
      const to = parseInt(el.dataset.countTo, 10);
      const prefix = el.dataset.countPrefix || "";
      const suffix = el.dataset.countSuffix || "";
      const cio = new IntersectionObserver((ents) => ents.forEach((e) => {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        let t0 = performance.now(), dur = 1500;
        function tick() {
          const p = Math.min(1, (performance.now() - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + Math.round(to * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        tick();
      }), { threshold: 0.4 });
      cio.observe(el);
    });
  }

  /* =========================================================
     FAQ SEARCH — live filter + highlight + typed placeholder
     ========================================================= */
  function initFaqSearch() {
    const input = $("#faqSearch");
    const list = $("#faqList");
    const countEl = $("#faqCount");
    const empty = $("#faqEmpty");
    if (!input || !list) return;
    const items = $$(".faq__item", list).map((item) => {
      const q = $(".faq__q span", item).textContent;
      const a = $(".faq__a p", item).textContent;
      return { item, q, a, qText: q.toLowerCase(), aText: a.toLowerCase() };
    });
    function filter(term) {
      term = term.trim().toLowerCase();
      let shown = 0;
      items.forEach(({ item, q, a, qText, aText }) => {
        const hit = !term || qText.includes(term) || aText.includes(term);
        item.classList.toggle("is-hidden", !hit);
        if (hit) {
          shown++;
          // highlight matches
          if (term) {
            const re = new RegExp("(" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
            $(".faq__q span", item).innerHTML = q.replace(re, "<mark>$1</mark>");
          } else {
            $(".faq__q span", item).textContent = q;
          }
        }
      });
      if (countEl) countEl.textContent = shown + (shown === 1 ? " answer" : " answers");
      if (empty) empty.hidden = shown > 0;
    }
    input.addEventListener("input", (e) => filter(e.target.value));
    // typed placeholder cycling
    const SUGGESTIONS = [
      "How long does a project take?",
      "Do you work with startups?",
      "Can you add AI to our stack?",
      "What about ongoing support?",
      "How do I get started?",
    ];
    let si = 0, ci = 0, dir = 1, pause = 0;
    function typePh() {
      const target = SUGGESTIONS[si];
      if (pause > 0) { pause--; setTimeout(typePh, 60); return; }
      ci += dir;
      input.placeholder = target.slice(0, ci) + (dir > 0 && ci < target.length ? "▌" : "");
      if (ci === target.length && dir === 1) { dir = -1; pause = 30; }
      else if (ci === 0 && dir === -1) { dir = 1; si = (si + 1) % SUGGESTIONS.length; pause = 6; }
      if (document.activeElement !== input) setTimeout(typePh, dir > 0 ? 55 : 28);
      else { input.placeholder = "Ask anything…"; setTimeout(typePh, 2000); }
    }
    setTimeout(typePh, 1200);
  }

  /* =========================================================
     CLIENTS DECK — stacked cards, click/auto rotate
     ========================================================= */
  function initDeck() {
    const deck = $("#deck");
    if (!deck) return;
    const cards = $$(".deck__card", deck);
    const dots = $$(".deck__dot");
    const prevBtn = $("#deckPrev");
    const nextBtn = $("#deckNext");
    const idxEl = $("#deckIdx");
    let i = 0;
    let timer = null;
    let visible = false;
    let paused = false;
    function render() {
      cards.forEach((c, n) => {
        const pos = (n - i + cards.length) % cards.length;
        c.style.zIndex = cards.length - pos;
        c.style.transform = [
          `translateY(${pos * 16}px)`,
          `scale(${1 - pos * 0.04})`,
          `rotate(${pos === 0 ? 0 : (pos % 2 === 0 ? 1 : -1) * (pos * 0.6)}deg)`,
        ].join(" ");
        c.style.opacity = Math.max(0.5, 1 - pos * 0.12);
        c.style.cursor = pos === 0 ? "default" : "pointer";
      });
      dots.forEach((d, n) => d.classList.toggle("is-active", n === i));
      if (idxEl) idxEl.textContent = String(i + 1).padStart(2, "0");
    }
    function next() { i = (i + 1) % cards.length; render(); }
    function prev() { i = (i - 1 + cards.length) % cards.length; render(); }
    function go(n) { i = ((n % cards.length) + cards.length) % cards.length; render(); restart(); }
    function restart() {
      clearInterval(timer);
      if (visible && !paused) timer = setInterval(next, 5000);
    }
    cards.forEach((c, n) => c.addEventListener("click", () => { if (n !== i) go(n); }));
    dots.forEach((d, n) => d.addEventListener("click", () => go(n)));
    if (prevBtn) prevBtn.addEventListener("click", () => { prev(); restart(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { next(); restart(); });
    // pause on hover / focus so the user can read
    const parent = deck.parentElement;
    ["mouseenter", "focusin"].forEach((ev) => parent.addEventListener(ev, () => { paused = true; restart(); }));
    ["mouseleave", "focusout"].forEach((ev) => parent.addEventListener(ev, () => { paused = false; restart(); }));
    // keyboard arrows when deck is in view
    window.addEventListener("keydown", (e) => {
      if (!visible) return;
      if (e.key === "ArrowLeft") { prev(); restart(); }
      else if (e.key === "ArrowRight") { next(); restart(); }
    });
    // start when visible
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      visible = e.isIntersecting;
      restart();
    }), { threshold: 0.3 });
    io.observe(deck);
    render();
  }

  /* =========================================================
     HERO MINI-TERMINAL — looping auto-typed demo
     ========================================================= */
  function initHeroTerm() {
    const box = $("#heroTermLines");
    if (!box) return;
    const SCRIPTS = [
      [
        [{p:"$ "}, {t:"npm "}, {kw:"run "}, {ac:"deploy"}],
        [{mut:"⟲ building app-ktsol…"}],
        [{ok:"✓ "}, {t:"compiled "}, {mut:"(1.2s)"}],
        [{p:"→ "}, {t:"shipping to "}, {kw:"production"}],
        [{ok:"✓ "}, {t:"live at "}, {ac:"kingtechsol.io"}],
        [{mut:"— all systems green —"}],
      ],
      [
        [{p:"$ "}, {t:"kts "}, {ac:"client:new"}],
        [{mut:"… spinning up workspace"}],
        [{ok:"✓ "}, {t:"shared slack ready"}],
        [{ok:"✓ "}, {t:"scope doc "}, {kw:"linked"}],
        [{ok:"✓ "}, {t:"team assigned "}, {mut:"(4 people)"}],
        [{p:"→ "}, {t:"first demo in "}, {ac:"7 days"}],
      ],
    ];
    let pick = 0;
    function render(parts) {
      const el = document.createElement("div");
      el.className = "hero__term-line";
      parts.forEach((p) => {
        const s = document.createElement("span");
        const key = Object.keys(p)[0];
        s.className = key;
        s.textContent = p[key];
        el.appendChild(s);
      });
      return el;
    }
    async function typeLine(lineEl, parts, speed = 22) {
      // build frames by progressively adding chars
      const flat = [];
      parts.forEach((p) => {
        const key = Object.keys(p)[0];
        const str = p[key];
        for (let i = 0; i < str.length; i++) flat.push({ key, ch: str[i] });
      });
      for (let i = 0; i < flat.length; i++) {
        const { key, ch } = flat[i];
        let span = lineEl.lastElementChild;
        if (!span || !span.classList.contains(key)) {
          span = document.createElement("span");
          span.className = key;
          lineEl.appendChild(span);
        }
        span.textContent += ch;
        await new Promise((r) => setTimeout(r, speed + Math.random() * 18));
      }
    }
    async function runLoop() {
      while (true) {
        box.innerHTML = "";
        const script = SCRIPTS[pick];
        for (const parts of script) {
          const line = document.createElement("div");
          line.className = "hero__term-line";
          const cursor = document.createElement("span");
          cursor.className = "hero__term-cursor";
          box.appendChild(line);
          box.appendChild(cursor);
          await typeLine(line, parts);
          cursor.remove();
          await new Promise((r) => setTimeout(r, 260));
        }
        // keep a cursor blinking at end for a beat
        const endCursor = document.createElement("span");
        endCursor.className = "hero__term-cursor";
        box.appendChild(endCursor);
        await new Promise((r) => setTimeout(r, 2800));
        pick = (pick + 1) % SCRIPTS.length;
      }
    }
    runLoop();
  }

  /* =========================================================
     CONVERSATIONAL CONTACT WIZARD
     ========================================================= */
  function initConv() {
    const form = $("#convForm");
    if (!form) return;
    const steps = $$(".conv__step", form);
    const thread = $("#convThread");
    const prog = $("#convProg");
    const answers = [];
    let step = 0;
    function show(n) {
      step = n;
      steps.forEach((s, i) => s.classList.toggle("is-active", i === n));
      if (prog) prog.style.width = Math.min(100, ((n + 1) / 4) * 100) + "%";
    }
    function addUser(text) {
      const d = document.createElement("div");
      d.className = "conv__msg conv__msg--u";
      d.innerHTML = `<span class="conv__who">You</span><p>${text.replace(/</g, "&lt;")}</p>`;
      thread.appendChild(d);
      thread.scrollTop = thread.scrollHeight;
    }
    function addBot(text) {
      const d = document.createElement("div");
      d.className = "conv__msg conv__msg--a";
      d.innerHTML = `<span class="conv__who">Kingtech</span><p>${text}</p>`;
      thread.appendChild(d);
      thread.scrollTop = thread.scrollHeight;
    }
    const followUps = [
      "Got it. When would you want this ready?",
      "Noted. What budget range feels right?",
      "Perfect. Where should we reply?",
    ];
    $$(".conv__choices button", form).forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.value;
        const parent = btn.closest(".conv__step");
        const sIdx = parseInt(parent.dataset.step, 10);
        $$("button", parent).forEach((b) => b.classList.remove("is-picked"));
        btn.classList.add("is-picked");
        addUser(val);
        answers[sIdx] = val;
        setTimeout(() => {
          if (sIdx < 3) {
            addBot(followUps[sIdx]);
            show(sIdx + 1);
          }
        }, 500);
      });
    });
    const sendBtn = $("#convSend");
    const emailInput = $("#convEmail");
    if (sendBtn && emailInput) {
      sendBtn.addEventListener("click", () => {
        const v = emailInput.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
          emailInput.focus();
          emailInput.style.borderColor = "#ff6b5b";
          setTimeout(() => emailInput.style.borderColor = "", 1200);
          return;
        }
        addUser(v);
        answers[3] = v;
        setTimeout(() => { addBot("On it — we'll be in touch shortly."); show(4); if (prog) prog.style.width = "100%"; }, 500);
      });
    }
    show(0);
  }

  /* =========================================================
     FOOTER WORDMARK reveal
     ========================================================= */
  function initFooterWord() {
    const el = $("#footerWord");
    if (!el) return;
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { el.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.3 });
    io.observe(el);
  }

  /* =========================================================
     DEVOPS PIPELINE — packet travels through nodes
     ========================================================= */
  function initDevopsPipe() {
    const pipe = $("#dpipe");
    if (!pipe) return;
    const fill = $("#dpipeFill");
    const packet = $("#dpipePacket");
    const nodes = $$(".dpnode", pipe);
    const N = nodes.length;
    let idx = -1;
    let running = false;
    let t0 = 0;
    const DURATION = 7000; // one full cycle
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { running = e.isIntersecting; if (running && !t0) { t0 = performance.now(); animate(); } }), { threshold: 0.2 });
    io.observe(pipe);
    function animate() {
      if (!running) { t0 = 0; return; }
      const t = ((performance.now() - t0) % DURATION) / DURATION;
      fill.style.width = (t * 100) + "%";
      packet.style.left = (t * 100) + "%";
      const active = Math.min(N - 1, Math.floor(t * N));
      if (active !== idx) {
        idx = active;
        nodes.forEach((n, i) => {
          n.classList.toggle("is-active", i === idx);
          n.classList.toggle("is-done", i < idx);
        });
      }
      requestAnimationFrame(animate);
    }
    // stats counter when section enters viewport
    const stats = $$("[data-count-to]", pipe);
    const statIo = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      statIo.unobserve(e.target);
      const to = parseFloat(e.target.dataset.countTo);
      const dec = parseInt(e.target.dataset.countDecimals || "0", 10);
      const suffix = e.target.dataset.countSuffix || "";
      const unit = e.target.dataset.countUnit || "";
      let start = 0, t0 = performance.now(), dur = 1400;
      function tick() {
        const p = Math.min(1, (performance.now() - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const v = start + (to - start) * eased;
        if (unit === "time") {
          const m = Math.floor(v / 60), s = Math.round(v % 60);
          e.target.textContent = `${m}m ${s.toString().padStart(2, "0")}s`;
        } else {
          e.target.textContent = v.toFixed(dec) + suffix;
        }
        if (p < 1) requestAnimationFrame(tick);
      }
      tick();
    }), { threshold: 0.4 });
    stats.forEach((s) => statIo.observe(s));
  }
})();
