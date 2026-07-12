/* Pratidhi Foods — admin panel logic (v3)
   Tabs: Photos & Videos · Products · Page Text · Backup & Settings */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ================= AUTH =================
     Default: admin / pratidhi@2026 (change in Settings) */
  const AUTH_KEY = "pratidhi.auth";
  const SESSION_KEY = "pratidhi.session";
  const DEFAULT_USER = "admin";
  const DEFAULT_HASH = "f32a4e4919f2f0c50f3fe4accfe2d4ca826d338b67c4047a39f9db8465677476";

  async function sha256(text) {
    if (window.crypto && crypto.subtle) {
      try {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      } catch (e) { /* fall through */ }
    }
    let h1 = 0x811c9dc5, h2 = 0x1000193;
    for (let i = 0; i < text.length; i++) {
      h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
      h2 = Math.imul(h2 + text.charCodeAt(i), 2654435761) >>> 0;
    }
    return "fb-" + h1.toString(16) + h2.toString(16);
  }
  const storedHash = () => localStorage.getItem(AUTH_KEY) || DEFAULT_HASH;

  const loginScreen = $("#login-screen");
  const shell = $("#admin-shell");

  function setLoggedIn(on) {
    if (on) sessionStorage.setItem(SESSION_KEY, "1");
    else sessionStorage.removeItem(SESSION_KEY);
    loginScreen.classList.toggle("is-hidden", on);
    shell.classList.toggle("is-active", on);
    if (on) { renderGallery(); renderProducts(); renderContent(); updateStorageMeter(); }
  }

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = $("#login-user").value.trim().toLowerCase() === DEFAULT_USER &&
               (await sha256($("#login-pass").value)) === storedHash();
    if (ok) {
      $("#login-error").style.display = "none";
      e.target.reset();
      setLoggedIn(true);
      toast("Welcome back!");
    } else {
      $("#login-error").style.display = "block";
      $("#login-pass").value = "";
      $("#login-pass").focus();
    }
  });
  $("#logout-btn").addEventListener("click", () => { setLoggedIn(false); toast("Logged out"); });
  if (sessionStorage.getItem(SESSION_KEY) === "1") setLoggedIn(true);

  /* ================= TABS ================= */
  $$(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      $$(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.id === "tab-" + btn.dataset.tab));
      if (btn.dataset.tab === "settings") updateStorageMeter();
    });
  });

  /* ================= HELPERS ================= */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg, isError) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("is-error", !!isError);
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 3400);
  }
  const uid = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const youTubeId = (url) => {
    const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    return m ? m[1] : null;
  };
  const galleryThumb = (g) => {
    if (g.type === "video") {
      const yt = youTubeId(g.src);
      return yt ? "https://img.youtube.com/vi/" + yt + "/mqdefault.jpg" : (g.poster || "images/logo.jpg");
    }
    return g.src;
  };
  const CATEGORY_LABELS = {
    "curry-powders": "Curry Powders", "pickles": "Pickles", "chutney-powders": "Chutney Powders",
    "kitchen": "From Our Kitchen", "videos": "Videos", "brand": "Behind the Brand"
  };

  /* Robust image reader: resize+compress via canvas; if the browser can't
     decode the file (e.g. HEIC), fall back to the raw file when small. */
  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("No file selected."));
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        try {
          let { width: w, height: h } = img;
          const scale = Math.min(1, 1100 / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
          const c = document.createElement("canvas");
          c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          const data = c.toDataURL("image/jpeg", 0.78);
          URL.revokeObjectURL(url);
          if (data.length < 50) throw new Error("empty");
          resolve(data);
        } catch (err) {
          URL.revokeObjectURL(url);
          fallback();
        }
      };
      img.onerror = () => { URL.revokeObjectURL(url); fallback(); };
      img.src = url;

      function fallback() {
        if (file.size > 1.6 * 1024 * 1024) {
          reject(new Error("This photo format couldn't be read (possibly HEIC). Please convert it to JPG/PNG — e.g. send it through WhatsApp once — and try again."));
          return;
        }
        const r = new FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(new Error("Could not read that file."));
        r.readAsDataURL(file);
      }
    });
  }

  function wireDropZone(zoneId, inputId, previewId, onData) {
    const zone = $("#" + zoneId), input = $("#" + inputId), preview = $("#" + previewId);
    async function handle(file) {
      try {
        const data = await readImageFile(file);
        preview.style.display = "block";
        preview.querySelector("img").src = data;
        onData(data);
        toast("Photo ready ✓ — now press Save.");
      } catch (err) { toast(err.message, true); }
    }
    input.addEventListener("change", () => input.files[0] && handle(input.files[0]));
    ["dragover", "dragenter"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("is-drag"); }));
    ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove("is-drag"); }));
    zone.addEventListener("drop", (e) => e.dataTransfer.files[0] && handle(e.dataTransfer.files[0]));
    return { reset() { input.value = ""; preview.style.display = "none"; } };
  }

  function trySave(saved) {
    if (!saved) {
      toast("Storage is full — export a backup and delete some uploaded photos, or use YouTube links for videos.", true);
      return false;
    }
    updateStorageMeter();
    return true;
  }

  /* ================= 1. GALLERY ================= */
  const galleryList = $("#gallery-list");
  const galleryEditor = $("#gallery-editor");
  let gEditingId = null, gImageData = null;
  const gDrop = wireDropZone("g-drop", "g-file", "g-preview", (d) => { gImageData = d; $("#g-image-url").value = ""; });

  $$('input[name="g-type"]').forEach((r) =>
    r.addEventListener("change", () => {
      const isVideo = $('input[name="g-type"]:checked').value === "video";
      $("#g-image-fields").hidden = isVideo;
      $("#g-video-fields").hidden = !isVideo;
    })
  );

  function openGalleryEditor(item) {
    gEditingId = item ? item.id : null;
    gImageData = null;
    gDrop.reset();
    $("#gallery-editor-title").textContent = item ? "Edit gallery item" : "Add to gallery";
    const type = item ? item.type : "image";
    $$('input[name="g-type"]').forEach((r) => (r.checked = r.value === type));
    $("#g-image-fields").hidden = type === "video";
    $("#g-video-fields").hidden = type !== "video";
    $("#g-image-url").value = item && item.type === "image" && !String(item.src).startsWith("data:") ? item.src : "";
    $("#g-video-url").value = item && item.type === "video" ? item.src : "";
    $("#g-poster-url").value = item && item.poster ? item.poster : "";
    $("#g-caption").value = item ? item.caption || "" : "";
    $("#g-category").value = item ? item.category || "pickles" : "pickles";
    $("#g-featured").checked = item ? !!item.featured : false;
    if (item && item.type === "image" && String(item.src).startsWith("data:")) {
      gImageData = item.src;
      $("#g-preview").style.display = "block";
      $("#g-preview img").src = item.src;
    }
    galleryEditor.hidden = false;
    galleryEditor.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#gallery-add-btn").addEventListener("click", () => openGalleryEditor(null));
  $("#gallery-cancel-btn").addEventListener("click", () => (galleryEditor.hidden = true));

  galleryEditor.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = $('input[name="g-type"]:checked').value;
    let src, poster;
    if (type === "video") {
      src = $("#g-video-url").value.trim();
      poster = $("#g-poster-url").value.trim();
      if (!src) return toast("Please paste a video link.", true);
    } else {
      src = gImageData || $("#g-image-url").value.trim();
      if (!src) return toast("Please choose a photo or paste an image URL.", true);
    }
    const list = PratidhiStore.getGallery().slice();
    const data = {
      id: gEditingId || uid("g"),
      type, src,
      caption: $("#g-caption").value.trim(),
      category: $("#g-category").value,
      featured: $("#g-featured").checked
    };
    if (poster) data.poster = poster;
    const i = list.findIndex((x) => x.id === gEditingId);
    if (i >= 0) list[i] = data; else list.unshift(data);
    if (!trySave(PratidhiStore.saveGallery(list))) return;
    galleryEditor.hidden = true;
    renderGallery();
    toast("Saved ✓ — refresh the Gallery page to see it.");
  });

  function renderGallery() {
    const items = PratidhiStore.getGallery();
    galleryList.innerHTML = items.map((g, i) => `
      <div class="admin-item" data-id="${esc(g.id)}">
        <img src="${esc(galleryThumb(g))}" alt="">
        <div class="meta">
          <h3>${esc(g.caption) || "<i>No caption</i>"}</h3>
          <p>${g.type === "video" ? esc(g.src) : (String(g.src).startsWith("data:") ? "Uploaded photo" : esc(g.src))}</p>
          <div class="chips">
            <span class="chip ${g.type === "video" ? "chip--video" : ""}">${g.type}</span>
            <span class="chip">${esc(CATEGORY_LABELS[g.category] || g.category || "—")}</span>
            ${g.featured ? '<span class="chip">★ home page</span>' : ""}
          </div>
        </div>
        <div class="item-actions">
          <button class="icon-btn icon-btn--star ${g.featured ? "is-on" : ""}" data-act="star" type="button" title="Show on Home page">★</button>
          <button class="icon-btn" data-act="up" type="button" ${i === 0 ? "disabled" : ""} title="Move up">↑</button>
          <button class="icon-btn" data-act="down" type="button" ${i === items.length - 1 ? "disabled" : ""} title="Move down">↓</button>
          <button class="icon-btn" data-act="edit" type="button">Edit</button>
          <button class="icon-btn icon-btn--danger" data-act="delete" type="button">Delete</button>
        </div>
      </div>`).join("") ||
      '<p class="hint">The gallery is empty. Click “Add photo / video” to begin.</p>';
  }

  galleryList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.closest(".admin-item").dataset.id;
    const list = PratidhiStore.getGallery().slice();
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return;
    const act = btn.dataset.act;
    if (act === "edit") return openGalleryEditor(list[i]);
    if (act === "delete") {
      if (!confirm("Delete this gallery item?")) return;
      list.splice(i, 1);
    } else if (act === "star") {
      list[i] = Object.assign({}, list[i], { featured: !list[i].featured });
    } else if (act === "up" && i > 0) {
      [list[i - 1], list[i]] = [list[i], list[i - 1]];
    } else if (act === "down" && i < list.length - 1) {
      [list[i + 1], list[i]] = [list[i], list[i + 1]];
    }
    if (trySave(PratidhiStore.saveGallery(list))) renderGallery();
  });

  /* ================= 2. PRODUCTS ================= */
  const productList = $("#product-list");
  const productEditor = $("#product-editor");
  let pEditingId = null, pImageData = null;
  const pDrop = wireDropZone("p-drop", "p-file", "p-preview", (d) => { pImageData = d; $("#p-image-url").value = ""; });

  function openProductEditor(item) {
    pEditingId = item ? item.id : null;
    pImageData = null;
    pDrop.reset();
    $("#product-editor-title").textContent = item ? "Edit product — " + (item.name || "") : "Add product";
    $("#p-name").value = item ? item.name || "" : "";
    $("#p-ml").value = item ? item.malayalam || "" : "";
    $("#p-category").value = item ? item.category || "pickles" : "pickles";
    $("#p-badge").value = item ? item.badge || "" : "";
    $("#p-desc").value = item ? item.description || "" : "";
    $("#p-pack").value = item ? item.packSizes || "" : "";
    $("#p-image-url").value = item && item.image && !String(item.image).startsWith("data:") ? item.image : "";
    if (item && item.image && String(item.image).startsWith("data:")) {
      pImageData = item.image;
      $("#p-preview").style.display = "block";
      $("#p-preview img").src = item.image;
    }
    productEditor.hidden = false;
    productEditor.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("#product-add-btn").addEventListener("click", () => openProductEditor(null));
  $("#product-cancel-btn").addEventListener("click", () => (productEditor.hidden = true));

  productEditor.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#p-name").value.trim();
    if (!name) return toast("Please give the product a name.", true);
    const image = pImageData || $("#p-image-url").value.trim() || "images/logo.jpg";
    const list = PratidhiStore.getProducts().slice();
    const data = {
      id: pEditingId || uid("p"),
      name,
      malayalam: $("#p-ml").value.trim(),
      category: $("#p-category").value,
      badge: $("#p-badge").value.trim(),
      description: $("#p-desc").value.trim(),
      packSizes: $("#p-pack").value.trim(),
      image
    };
    const i = list.findIndex((x) => x.id === pEditingId);
    if (i >= 0) list[i] = data; else list.push(data);
    if (!trySave(PratidhiStore.saveProducts(list))) return;
    productEditor.hidden = true;
    renderProducts();
    toast("Saved ✓ — refresh the Products page to see it.");
  });

  function renderProducts() {
    const items = PratidhiStore.getProducts();
    productList.innerHTML = items.map((p, i) => `
      <div class="admin-item" data-id="${esc(p.id)}">
        <img src="${esc(p.image)}" alt="">
        <div class="meta">
          <h3>${esc(p.name)} ${p.malayalam ? `<span lang="ml" style="font-weight:400; font-size:.85em; color:var(--leaf-deep);">${esc(p.malayalam)}</span>` : ""}</h3>
          <p>${esc(p.packSizes || "")}</p>
          <div class="chips">
            <span class="chip">${esc(CATEGORY_LABELS[p.category] || p.category)}</span>
            ${p.badge ? `<span class="chip">${esc(p.badge)}</span>` : ""}
          </div>
        </div>
        <div class="item-actions">
          <button class="icon-btn" data-act="up" type="button" ${i === 0 ? "disabled" : ""} title="Move up">↑</button>
          <button class="icon-btn" data-act="down" type="button" ${i === items.length - 1 ? "disabled" : ""} title="Move down">↓</button>
          <button class="icon-btn" data-act="edit" type="button">Edit</button>
          <button class="icon-btn icon-btn--danger" data-act="delete" type="button">Delete</button>
        </div>
      </div>`).join("") ||
      '<p class="hint">No products yet. Click “Add product” to begin.</p>';
  }

  productList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const id = btn.closest(".admin-item").dataset.id;
    const list = PratidhiStore.getProducts().slice();
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return;
    const act = btn.dataset.act;
    if (act === "edit") return openProductEditor(list[i]);
    if (act === "delete") {
      if (!confirm('Delete "' + list[i].name + '"?')) return;
      list.splice(i, 1);
    } else if (act === "up" && i > 0) {
      [list[i - 1], list[i]] = [list[i], list[i - 1]];
    } else if (act === "down" && i < list.length - 1) {
      [list[i + 1], list[i]] = [list[i], list[i + 1]];
    }
    if (trySave(PratidhiStore.saveProducts(list))) renderProducts();
  });

  /* ================= 3. PAGE TEXT ================= */
  const contentGroups = $("#content-groups");
  const contentForm = $("#content-form");

  function renderContent() {
    const fields = window.PRATIDHI_FIELDS || [];
    const saved = PratidhiStore.getContent();
    const pages = [];
    fields.forEach((f) => { if (!pages.includes(f.page)) pages.push(f.page); });
    contentGroups.innerHTML = pages.map((page) => `
      <div class="content-group">
        <h3>${esc(page)} page</h3>
        ${fields.filter((f) => f.page === page).map((f) => `
          <div class="content-field" data-key="${esc(f.key)}">
            <label for="cf-${esc(f.key)}">${esc(f.label)}
              <span class="default-note">— leave empty to keep the original</span>
            </label>
            ${f.multiline
              ? `<textarea id="cf-${esc(f.key)}" ${f.ml ? 'lang="ml" class="ml-input"' : ""} placeholder="Original text is used when empty">${esc(saved[f.key] || "")}</textarea>`
              : `<input id="cf-${esc(f.key)}" type="text" ${f.ml ? 'lang="ml" class="ml-input"' : ""} placeholder="Original text is used when empty" value="${esc(saved[f.key] || "")}">`}
          </div>`).join("")}
      </div>`).join("");
  }

  contentGroups?.addEventListener("input", (e) => {
    const wrap = e.target.closest(".content-field");
    if (wrap) wrap.classList.add("is-changed");
    $("#content-status").textContent = "Unsaved changes…";
  });

  contentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const map = {};
    $$(".content-field", contentGroups).forEach((wrap) => {
      const key = wrap.dataset.key;
      const el = wrap.querySelector("input, textarea");
      const v = (el.value || "").trim();
      if (v) map[key] = v;
    });
    if (!trySave(PratidhiStore.saveContent(map))) return;
    $$(".content-field.is-changed", contentGroups).forEach((w) => w.classList.remove("is-changed"));
    $("#content-status").innerHTML = '<span class="pill-ok">Saved ✓ refresh the site pages to see the new text</span>';
    toast("Page text saved ✓");
  });

  $("#content-clear-btn").addEventListener("click", () => {
    if (!confirm("Restore ALL page text to the original wording?")) return;
    PratidhiStore.saveContent({});
    renderContent();
    $("#content-status").textContent = "Original text restored.";
    toast("Original page text restored");
  });

  /* ================= 4. BACKUP & SETTINGS ================= */
  $("#export-btn").addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products: PratidhiStore.getProducts(),
      gallery: PratidhiStore.getGallery(),
      content: PratidhiStore.getContent()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pratidhi-content-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Backup downloaded ✓");
  });

  $("#import-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.products) || !Array.isArray(data.gallery)) throw new Error();
        if (!confirm("Import this backup? It will replace the current content in this browser.")) return;
        const ok = PratidhiStore.saveProducts(data.products) &&
                   PratidhiStore.saveGallery(data.gallery) &&
                   PratidhiStore.saveContent(data.content || {});
        if (!trySave(ok)) return;
        renderGallery(); renderProducts(); renderContent();
        toast("Content imported ✓");
      } catch (err) {
        toast("That file doesn't look like a Pratidhi backup.", true);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  $("#reset-btn").addEventListener("click", () => {
    if (!confirm("Reset EVERYTHING (photos, videos, products, page text) to the original website content?")) return;
    PratidhiStore.resetContent();
    renderGallery(); renderProducts(); renderContent(); updateStorageMeter();
    toast("Everything reset to original ✓");
  });

  $("#password-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const cur = $("#s-current").value, nw = $("#s-new").value, cf = $("#s-confirm").value;
    if ((await sha256(cur)) !== storedHash()) return toast("Current password is incorrect.", true);
    if (nw.length < 8) return toast("New password must be at least 8 characters.", true);
    if (nw !== cf) return toast("New passwords don't match.", true);
    localStorage.setItem(AUTH_KEY, await sha256(nw));
    e.target.reset();
    toast("Password updated ✓");
  });

  function updateStorageMeter() {
    let used = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("pratidhi.")) used += (localStorage.getItem(k) || "").length * 2;
    }
    const quota = 5 * 1024 * 1024;
    const pct = Math.min(100, Math.round((used / quota) * 100));
    const bar = $("#storage-bar");
    if (!bar) return;
    bar.style.width = pct + "%";
    bar.className = pct > 85 ? "is-full" : pct > 60 ? "is-warn" : "";
    $("#storage-text").textContent = (used / 1024 / 1024).toFixed(2) + " MB of ~5 MB used (" + pct + "%)";
  }
})();
