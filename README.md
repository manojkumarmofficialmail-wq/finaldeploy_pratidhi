# Pratidhi Foods — Website (v2, revamped UI + Admin Panel)

A complete static website for **Pratidhi Foods**, Thiruvananthapuram — a women-led maker of
home-made Kerala pickles, organic curry powders and chutney powders.

Brand UI is built from the Pratidhi logo and pack labels:
label cream `#F4EDA7` · Pratidhi maroon `#A8231C` · leaf green `#7CB93E`.

## Pages

| File            | Purpose |
|-----------------|---------|
| `index.html`    | Home — hero, categories, favourites, brand promise, story, featured gallery, distributor CTA |
| `products.html` | All 22 products with real photos, category filters, pack/trade info |
| `gallery.html`  | Photo & video gallery with filters and a full-screen lightbox |
| `about.html`    | Story, women-empowerment mission, values, FSSAI/GSTIN credentials |
| `contact.html`  | Enquiry form (opens WhatsApp pre-filled), phone/email cards, map |
| `admin.html`    | **Admin panel** — secure login to manage gallery and products |

A floating **WhatsApp button** appears on every public page.

## Running it

It's a static site — no build step.

- Easiest: open `index.html` in a browser, or
- Serve locally: `python3 -m http.server` then visit `http://localhost:8000`, or
- Upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel…).

## Admin panel

Open **`admin.html`** (also linked from the footer as "Admin login").

- **Username:** `admin`
- **Default password:** `pratidhi@2026`  ← change it on first login (Backup & Settings tab)

What the client can do without a developer:

- **Photos & Videos:** upload photos (auto-resized/compressed in the browser), add videos
  by YouTube link or MP4 path, edit captions/categories, mark items ★ featured for the
  Home page, reorder, delete.
- **Products:** add/edit/delete products (English + Malayalam names, description, pack
  sizes, badge, photo), reorder.
- **Page Text (new):** edit 28 headings/paragraphs across all five pages — English and
  Malayalam — from one screen. Empty box = original wording is used.
- **Backup & Settings:** export all content as a `.json` backup, import it on another
  computer, reset to the packaged defaults, view storage usage, change the password.

### How saving works (important)

Changes are stored in the **browser's localStorage** and appear instantly on the site
*in that browser* — ideal for demos, review sessions and single-computer use.
To publish edits to **all** visitors on a live host, either:

1. **Export → hand off:** the client exports `pratidhi-content-*.json` and the developer
   drops its contents into `js/site-data.js` (2-minute job), or
2. **Connect a CMS (recommended for self-service):** the site's data layer
   (`js/store.js`) is a single small file, so wiring it to Decap CMS, a Supabase/Firebase
   backend, or any headless CMS gives true multi-device publishing with real user
   accounts. This is the "self-service content management" upgrade envisioned in the PRD.

### Security note

The login (SHA-256-hashed password, session-gated UI) protects against casual access,
which is appropriate for a static demo. Any purely client-side gate can be bypassed by a
determined technical user, so **before multi-editor production use**, authentication
should move server-side (hosting CMS / identity provider) — the codebase is structured so
that swap is contained to `js/store.js` and `js/admin.js`.

## Content data

- Defaults for all 22 products and the gallery live in `js/site-data.js`.
- Product photos: `images/products/*.jpg` (web-optimised, ≤900 px).
- Extra gallery shots: `images/gallery/*.jpg`.

## Tech notes

- No frameworks, no dependencies — plain HTML/CSS/JS. Fonts via Google Fonts
  (Fraunces, Karla, Noto Sans Malayalam).
- Responsive to mobile, keyboard-accessible lightbox, visible focus states,
  `prefers-reduced-motion` respected, lazy-loaded images.
- SEO: unique titles/descriptions per page, semantic headings, alt text throughout.
