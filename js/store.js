/* Pratidhi Foods — content store.
   Public pages read content through this store. If an admin has edited
   content in the admin panel, those versions (kept in this browser's
   localStorage) are used; otherwise the packaged defaults apply. */
(function () {
  const KEYS = {
    products: "pratidhi.products",
    gallery: "pratidhi.gallery",
    content: "pratidhi.content",
    settings: "pratidhi.settings"
  };

  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false; // quota exceeded, most likely
    }
  }

  window.PratidhiStore = {
    KEYS,
    getProducts() {
      return read(KEYS.products) || (window.PRATIDHI_DEFAULTS ? window.PRATIDHI_DEFAULTS.products : []);
    },
    getGallery() {
      return read(KEYS.gallery) || (window.PRATIDHI_DEFAULTS ? window.PRATIDHI_DEFAULTS.gallery : []);
    },
    saveProducts(list) { return write(KEYS.products, list); },
    saveGallery(list) { return write(KEYS.gallery, list); },
    getContent() { return read(KEYS.content) || {}; },
    saveContent(map) { return write(KEYS.content, map); },
    getSettings() { return read(KEYS.settings) || {}; },
    saveSettings(s) { return write(KEYS.settings, s); },
    resetContent() {
      localStorage.removeItem(KEYS.products);
      localStorage.removeItem(KEYS.gallery);
      localStorage.removeItem(KEYS.content);
    },
    isCustomised() {
      return !!(localStorage.getItem(KEYS.products) || localStorage.getItem(KEYS.gallery));
    }
  };
})();
