/* Pratidhi Foods — editable page text registry.
   Each field here appears in Admin → Page Text and can be edited
   without touching code. The `key` matches a data-edit attribute
   in the HTML. Defaults live in the HTML itself. */
window.PRATIDHI_FIELDS = [
  /* ---------- Home ---------- */
  { key: "home.hero.badge",    page: "Home", label: "Hero — small badge line" },
  { key: "home.hero.titleMl",  page: "Home", label: "Hero — Malayalam tagline", ml: true },
  { key: "home.hero.titleEn",  page: "Home", label: "Hero — English headline" },
  { key: "home.hero.sub",      page: "Home", label: "Hero — English paragraph", multiline: true },
  { key: "home.hero.subMl",    page: "Home", label: "Hero — Malayalam paragraph", ml: true, multiline: true },
  { key: "home.cat.note",      page: "Home", label: "What we make — Malayalam note", ml: true },
  { key: "home.cat.lede",      page: "Home", label: "What we make — description", multiline: true },
  { key: "home.fav.note",      page: "Home", label: "Customer favourites — Malayalam note", ml: true },
  { key: "home.promise.note",  page: "Home", label: "Pratidhi promise — Malayalam note", ml: true },
  { key: "home.story.p1",      page: "Home", label: "Our story — paragraph 1", multiline: true },
  { key: "home.story.p2",      page: "Home", label: "Our story — paragraph 2", multiline: true },
  { key: "home.gallery.note",  page: "Home", label: "Gallery section — Malayalam note", ml: true },
  { key: "home.dist.title",    page: "Home", label: "Distributor band — heading" },
  { key: "home.dist.sub",      page: "Home", label: "Distributor band — text", multiline: true },

  /* ---------- Products ---------- */
  { key: "products.hero.note", page: "Products", label: "Top of page — Malayalam note", ml: true },
  { key: "products.trade.p1",  page: "Products", label: "Retail-ready packs — paragraph 1", multiline: true },
  { key: "products.trade.p2",  page: "Products", label: "Retail-ready packs — paragraph 2", multiline: true },

  /* ---------- Gallery ---------- */
  { key: "gallery.hero.note",  page: "Gallery", label: "Top of page — Malayalam note", ml: true },
  { key: "gallery.hero.lede",  page: "Gallery", label: "Top of page — description", multiline: true },

  /* ---------- About ---------- */
  { key: "about.hero.note",    page: "About", label: "Top of page — Malayalam line", ml: true },
  { key: "about.p1",           page: "About", label: "Made at home — paragraph 1", multiline: true },
  { key: "about.p2",           page: "About", label: "Made at home — paragraph 2", multiline: true },
  { key: "about.p3",           page: "About", label: "Made at home — paragraph 3", multiline: true },
  { key: "about.women.p1",     page: "About", label: "Women empowerment — paragraph 1", multiline: true },
  { key: "about.women.p2",     page: "About", label: "Women empowerment — paragraph 2", multiline: true },

  /* ---------- Contact ---------- */
  { key: "contact.hero.note",  page: "Contact", label: "Top of page — Malayalam note", ml: true },
  { key: "contact.hero.lede",  page: "Contact", label: "Top of page — description", multiline: true }
];
