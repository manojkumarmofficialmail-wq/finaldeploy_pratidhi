/* Pratidhi Foods — front-end behaviour */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Page text overrides (set in the admin panel) ---------- */
  try {
    const overrides = window.PratidhiStore ? PratidhiStore.getContent() : {};
    $$("[data-edit]").forEach((el) => {
      const v = overrides[el.dataset.edit];
      if (typeof v === "string" && v.trim() !== "") el.textContent = v;
    });
  } catch (e) { /* never block the page over content overrides */ }


  /* ---------- Bilingual beautifier: style Malayalam text automatically ---------- */
  const ML_RE = /[\u0D00-\u0D7F]/;
  function beautifyMl(root) {
    $$("h1, h2, h3, p, li, figcaption, .lede, .g-cap", root).forEach((el) => {
      if (el.dataset.mlDone || el.closest(".ticker") || el.classList.contains("ml-note")) return;
      const txt = el.textContent || "";
      const mlCount = (txt.match(/[\u0D00-\u0D7F]/g) || []).length;
      if (!mlCount) return;
      el.dataset.mlDone = "1";
      const dense = txt.replace(/\s/g, "").length;
      if (mlCount / Math.max(dense, 1) > 0.5) { el.classList.add("is-ml"); return; }
      // mixed EN + ML: wrap the Malayalam runs for styling
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((n) => {
        if (!ML_RE.test(n.nodeValue)) return;
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/([\u0D00-\u0D7F][\u0D00-\u0D7F\s\u200c\u200d.,&·()0-9-]*[\u0D00-\u0D7F])/).forEach((part) => {
          if (!part) return;
          if (ML_RE.test(part)) {
            const s = document.createElement("span");
            s.className = "ml-run"; s.lang = "ml"; s.textContent = part;
            frag.appendChild(s);
          } else frag.appendChild(document.createTextNode(part));
        });
        n.parentNode.replaceChild(frag, n);
      });
    });
  }
  beautifyMl(document);

  /* ---------- Mobile nav ---------- */
  const nav = $(".nav");
  const toggle = $(".nav-toggle");
  const links = $(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("is-open");
      nav.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        links.classList.remove("is-open");
        nav.classList.remove("menu-open");
      }
    });
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12 })
    : null;
  $$(".reveal").forEach((el) => {
    // stagger siblings that reveal together (cards in a grid, etc.)
    const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal")) : [el];
    if (sibs.length > 1) el.style.transitionDelay = Math.min(sibs.indexOf(el) * 90, 450) + "ms";
    io ? io.observe(el) : el.classList.add("is-in");
  });

  /* ---------- Count-up stats ---------- */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$("[data-count]").forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    if (isNaN(target) || reduceMotion) return;
    const suffix = el.dataset.suffix || "";
    const run = () => {
      const t0 = performance.now(), dur = 1300;
      (function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    };
    if ("IntersectionObserver" in window) {
      const cio = new IntersectionObserver((ens) => {
        ens.forEach((en) => { if (en.isIntersecting) { run(); cio.disconnect(); } });
      }, { threshold: 0.6 });
      cio.observe(el);
    } else run();
  });

  /* ---------- Drifting leaves in the hero ---------- */
  const heroEl = $(".hero");
  if (heroEl && !reduceMotion) {
    const LEAF = '<svg width="__S__" height="__S__" viewBox="0 0 24 24" fill="__C__" opacity=".85"><path d="M12 2C7 7 4 12 6 18c5 2 11-1 14-8-2-1-5-1-8 1 2-3 4-5 7-6-2-2-4-3-7-3z"/></svg>';
    const colors = ["#7CB93E", "#9BCB60", "#47821F", "#E2A63B"];
    for (let i = 0; i < 9; i++) {
      const d = document.createElement("span");
      d.className = "leaf-drift";
      const size = 12 + Math.round(Math.random() * 14);
      d.innerHTML = LEAF.replace(/__S__/g, size).replace("__C__", colors[i % colors.length]);
      d.style.left = (4 + Math.random() * 92) + "%";
      d.style.animationDuration = (9 + Math.random() * 9) + "s";
      d.style.animationDelay = (Math.random() * 10) + "s";
      heroEl.appendChild(d);
    }
  }

  /* ---------- Helpers ---------- */
  const CATEGORY_LABELS = {
    "curry-powders": "Curry Powders",
    "pickles": "Pickles",
    "chutney-powders": "Chutney Powders",
    "brand": "Behind the Brand",
    "kitchen": "From Our Kitchen",
    "videos": "Videos"
  };

  function youTubeId(url) {
    const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    return m ? m[1] : null;
  }

  function videoThumb(item) {
    const yt = youTubeId(item.src);
    if (yt) return "https://img.youtube.com/vi/" + yt + "/hqdefault.jpg";
    return item.poster || "images/logo.jpg";
  }

  /* ---------- Products ---------- */
  const productGrid = $("[data-product-grid]");
  if (productGrid) {
    const limit = parseInt(productGrid.dataset.limit || "0", 10);
    const filtersEl = $("[data-product-filters]");
    let active = "all";

    function render() {
      let items = PratidhiStore.getProducts();
      if (active !== "all") items = items.filter((p) => p.category === active);
      if (limit) items = items.slice(0, limit);
      productGrid.innerHTML = items.map((p, i) => `
        <article class="label-card" style="animation-delay:${Math.min(i * 60, 480)}ms">
          ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ""}
          <div class="card-media"><img src="${p.image}" alt="${p.name} — Pratidhi" loading="lazy"></div>
          <div class="card-body">
            <h3>${p.name}</h3>
            <p class="card-ml" lang="ml">${p.malayalam || ""}</p>
            <p class="card-desc">${p.description || ""}</p>
            <p class="card-pack">${p.packSizes || ""}</p>
          </div>
        </article>`).join("") ||
        `<p class="lede">No products in this category yet.</p>`;
    }

    if (filtersEl) {
      filtersEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        active = btn.dataset.cat;
        $$(".filter-btn", filtersEl).forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    }
    render();

    /* deep-link: products.html#pickles opens with that filter applied */
    function applyHashFilter() {
      const cat = (location.hash || "").replace("#", "");
      const btn = cat && filtersEl ? filtersEl.querySelector(`.filter-btn[data-cat="${cat}"]`) : null;
      if (btn) {
        active = cat;
        $$(".filter-btn", filtersEl).forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      }
    }
    applyHashFilter();
    window.addEventListener("hashchange", applyHashFilter);
    new MutationObserver(() => beautifyMl(productGrid)).observe(productGrid, { childList: true });
    beautifyMl(productGrid);
  }

  /* ---------- Gallery + lightbox ---------- */
  const galleryGrid = $("[data-gallery-grid]");
  if (galleryGrid) {
    const featuredOnly = galleryGrid.hasAttribute("data-featured-only");
    const limit = parseInt(galleryGrid.dataset.limit || "0", 10);
    const filtersEl = $("[data-gallery-filters]");
    let active = "all";
    let visible = [];

    function currentItems() {
      let items = PratidhiStore.getGallery();
      if (featuredOnly) items = items.filter((g) => g.featured);
      if (active !== "all") items = items.filter((g) => g.category === active);
      if (limit) items = items.slice(0, limit);
      return items;
    }

    function render() {
      visible = currentItems();
      galleryGrid.innerHTML = visible.map((g, i) => `
        <button class="g-item" data-index="${i}" style="animation-delay:${Math.min(i * 55, 440)}ms" aria-label="Open ${g.type === "video" ? "video" : "photo"}: ${g.caption || "gallery item"}">
          <img src="${g.type === "video" ? videoThumb(g) : g.src}" alt="${g.caption || "Pratidhi gallery"}" loading="lazy">
          ${g.type === "video" ? `<span class="g-chip">▶ Video</span><span class="g-play" aria-hidden="true"></span>` : ""}
          ${g.caption ? `<span class="g-cap">${g.caption}</span>` : ""}
        </button>`).join("") ||
        `<p class="lede">The gallery is empty for this filter.</p>`;
    }

    if (filtersEl) {
      // build filter pills from data present
      const cats = Array.from(new Set(PratidhiStore.getGallery().map((g) => g.category).filter(Boolean)));
      filtersEl.innerHTML =
        `<button class="filter-btn is-active" data-cat="all">All</button>` +
        cats.map((c) => `<button class="filter-btn" data-cat="${c}">${CATEGORY_LABELS[c] || c}</button>`).join("");
      filtersEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        active = btn.dataset.cat;
        $$(".filter-btn", filtersEl).forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    }

    /* lightbox */
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.innerHTML = `
      <button class="lightbox-close" aria-label="Close">✕</button>
      <button class="lightbox-nav lightbox-nav--prev" aria-label="Previous">‹</button>
      <button class="lightbox-nav lightbox-nav--next" aria-label="Next">›</button>
      <div class="lightbox-inner">
        <div class="lightbox-media"></div>
        <p class="lightbox-cap"></p>
      </div>`;
    document.body.appendChild(lb);
    const media = $(".lightbox-media", lb);
    const cap = $(".lightbox-cap", lb);
    let idx = 0;

    function show(i) {
      idx = (i + visible.length) % visible.length;
      const g = visible[idx];
      if (g.type === "video") {
        const yt = youTubeId(g.src);
        media.innerHTML = yt
          ? `<iframe src="https://www.youtube.com/embed/${yt}?autoplay=1" title="${g.caption || "Pratidhi video"}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`
          : `<video src="${g.src}" controls autoplay playsinline></video>`;
      } else {
        media.innerHTML = `<img src="${g.src}" alt="${g.caption || "Pratidhi"}">`;
      }
      cap.textContent = g.caption || "";
    }
    function open(i) { show(i); lb.classList.add("is-open"); document.body.style.overflow = "hidden"; }
    function close() { lb.classList.remove("is-open"); media.innerHTML = ""; document.body.style.overflow = ""; }

    galleryGrid.addEventListener("click", (e) => {
      const btn = e.target.closest(".g-item");
      if (btn) open(parseInt(btn.dataset.index, 10));
    });
    $(".lightbox-close", lb).addEventListener("click", close);
    $(".lightbox-nav--prev", lb).addEventListener("click", () => show(idx - 1));
    $(".lightbox-nav--next", lb).addEventListener("click", () => show(idx + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });

    render();
    new MutationObserver(() => beautifyMl(galleryGrid)).observe(galleryGrid, { childList: true });
    beautifyMl(galleryGrid);
  }

  /* ---------- Contact form → WhatsApp ---------- */
  const form = $("[data-enquiry-form]");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const type = f.get("type") || "General enquiry";
      const lines = [
        "Hi Pratidhi! New enquiry from the website:",
        "",
        "*Type:* " + type,
        "*Name:* " + (f.get("name") || "-"),
        "*Phone:* " + (f.get("phone") || "-"),
        f.get("email") ? "*Email:* " + f.get("email") : "",
        f.get("city") ? "*City / District:* " + f.get("city") : "",
        "",
        "*Message:*",
        f.get("message") || "-"
      ].filter(Boolean);
      const url = "https://wa.me/919562945050?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
      const ok = $(".form-success", form);
      if (ok) ok.style.display = "block";
    });
  }

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
