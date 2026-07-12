# Product Requirements Document (PRD)

## Pratidhi Spices — Brand & Distributor Website

| | |
|---|---|
| **Client** | Pratidhi Foods ("Hope for better tomorrow") |
| **Location** | Pratidhi Plaza, Near Govt. LPS Kalathukal, Irumba, Aruvikara P.O., Thiruvananthapuram, Kerala – 695564 |
| **Contact** | +91 95629 45050 · pratidhifoods@gmail.com · Customer care: 8547388084 / 9495200664 |
| **FSSAI** | 21322135000257 · **GSTIN**: 32GCWPS8105L1ZT |
| **Document version** | 1.0 |
| **Date** | 2 July 2026 |
| **Design reference (source of truth)** | Figma prototype: https://star-merge-03514977.figma.site/ |

---

## 1. Executive Summary

### 1.1 About the client

Pratidhi is a Kerala-based manufacturer of home-made pickles, organic curry
powders, and chutney powders. The brand is rooted in **women's empowerment**
(the logo carries a dedicated Women Empowerment emblem) and positions its
products as pure and natural — *washed, dried, and ground with no added
colours, chemicals, or preservatives*. The product range today includes:

- **Curry powders:** Chilli Powder, Kashmiri Chilli Powder, Coriander Powder, Turmeric Powder
- **Home-made pickles (16 varieties):** Ginger, Lemon, Mango, Gooseberry, Garlic, Bilimbi, Jackfruit, Sweet Gooseberry, Black Gooseberry, Sweet Mango, Raisins (Yellow), Raisins (Black), Lemon & Dates, Fish (Tuna), Fish (Neymeen), Fish (Prawns)
- **Chutney powders:** Idli Chutney Powder, Roasted Coconut Chutney Powder

### 1.2 Project objectives

1. **Attract and inform potential distributors** — the site is a digital
   brochure and credibility anchor that converts distributor interest into
   inbound inquiries (calls, WhatsApp messages, email, contact-form leads).
2. **Grow consumer brand awareness** — present Pratidhi as a highly
   professional, trustworthy, quality-first brand.
3. **Give the client control over media** — a secure admin panel through
   which Pratidhi staff can upload and manage product photos and demo videos
   themselves, without developer involvement.

### 1.3 Explicitly out of scope

- ❌ **No e-commerce.** No shopping cart, checkout, payments, pricing pages,
  or order management. All "buy" intent is routed to contact channels
  (phone / WhatsApp / email / inquiry form).
- ❌ No consumer accounts or logins (admin login only).
- ❌ No multi-language CMS at launch (Malayalam product names appear as static
  content alongside English; full i18n is a roadmap item — see §8).

### 1.4 Recommended technical approach (answers the "can it be HTML?" question)

**Yes — the public-facing website can and should be plain HTML/CSS/JS
(a static site).** This gives the fastest load times, best SEO, cheapest
hosting, and highest security. However, a *purely* static site cannot by
itself let the client upload photos and videos — content management always
requires some backend service. The recommended architecture therefore is:

> **Static HTML/CSS/JS front end + a headless CMS (or lightweight admin
> backend) that stores media and content.** The public pages read content
> from the CMS; the client logs into the CMS's admin panel to add/remove
> photos and videos.

Concretely, the development team should choose one of these two options:

| Option | Front end | Admin panel / backend | Best when |
|---|---|---|---|
| **A. Static site + hosted headless CMS** (recommended) | Hand-coded HTML/CSS/JS (matching the Figma design) hosted on Netlify/Vercel/Cloudflare Pages | Hosted CMS such as Sanity, Contentful (free tier), or Decap CMS backed by the Git repo; media served from the CMS CDN or Cloudinary | Lowest maintenance, near-zero hosting cost, no server to patch |
| **B. Static front end + small custom admin app** | Same hand-coded HTML/CSS/JS | Small Node.js/PHP (Laravel) admin with authentication, file upload, and a JSON/DB-backed gallery API on shared/VPS hosting | Client insists on fully self-hosted stack on Indian shared hosting |

Either option satisfies the constraint: **the pages the visitor sees are
HTML, exactly as designed in Figma**, and the client independently manages
gallery content through a login-protected admin screen. This PRD is written
to be implementable under either option; wherever behaviour differs, it is
called out.

---

## 2. Brand & Visual Design Requirements

### 2.1 Design source of truth

The UI has already been designed by the client's designer in Figma:
**https://star-merge-03514977.figma.site/**. The development team must
implement this design faithfully (spacing, type scale, imagery treatment).
Any deviation needed for accessibility or responsiveness must be approved by
the client.

### 2.2 Brand colour palette (derived from the Pratidhi logo & packaging)

The client requires the website to use the colours of the Pratidhi logo.
The palette below is sampled from the supplied logo and packaging artwork.
**Final hex values must be re-sampled from the vector logo file before
development begins** — the values here are working approximations.

| Token | Approx. hex | Source / usage |
|---|---|---|
| `--pratidhi-red` (Primary) | `#9E1B32` | Deep crimson of the "Pratidhi" script wordmark. Headings, primary buttons, nav accents, section rules. |
| `--pratidhi-red-bright` (Accent) | `#E4173B` | Bright red of the chilli-powder packaging. Hover states, badges, callouts. Use sparingly. |
| `--pratidhi-cream` (Background) | `#F4EFC7` | Pale-yellow logo/packaging background. Page background, cards, alternating section bands. |
| `--pratidhi-green` (Secondary) | `#8DC63F` | Fresh green of the leaf motif and "No Added Preservatives" badge. Trust badges, icons, success states. |
| `--pratidhi-green-dark` | `#4E8C1D` | Darker leaf tone. Icon strokes, secondary buttons, link hover. |
| `--pratidhi-gold` (Tertiary) | `#B0A15E` | Olive-gold of the coriander packaging and border filigree. Decorative borders, dividers, footer background tint. |
| `--pratidhi-ink` (Text) | `#2B2B2B` | Body text. Never use pure black on the cream background. |
| `--pratidhi-white` | `#FFFFFF` | Card surfaces, text on red. |

**Colour rules**

- All text/background combinations must meet **WCAG 2.1 AA** contrast
  (4.5:1 body, 3:1 large text). E.g. `--pratidhi-red` on cream passes;
  `--pratidhi-green` on cream does **not** for body text — reserve green for
  icons/large elements or use `--pratidhi-green-dark`.
- Red is the dominant brand colour; cream is the canvas; green is the
  "natural/pure" signal. The overall feel must stay warm, premium, and
  food-safe-clean — mirroring the packaging.
- The decorative "Pratidhi" filigree border from the packaging may be used
  as a subtle section divider motif, but must not reduce readability.

### 2.3 Typography & imagery

- Follow the Figma file's type choices. If unspecified: a humanist serif or
  high-quality script only for the logo lockup (never re-typeset the logo);
  a clean geometric sans (e.g. Poppins — matching the "Hope for better
  tomorrow" tagline style) for headings and body.
- Malayalam text (product names, tagline lines from packaging) must render
  correctly: include a Malayalam-capable web font (e.g. Noto Sans Malayalam)
  with proper fallbacks.
- Photography style: warm, natural light, product-forward — consistent with
  the supplied pack shots (chillies, coriander seeds, powder in bowls).
  Backgrounds neutral or cream-toned.

### 2.4 Professional-quality bar

The client's explicit requirement is that the site look **highly
professional**. Practically this means:

- Pixel-faithful implementation of the Figma design at all breakpoints.
- Real photography only (client's images) — no watermarked or generic stock
  images of unrelated products.
- Consistent spacing scale, no default-browser styling artifacts, smooth
  (but restrained) scroll/entrance animations, correctly compressed images,
  no layout shift (CLS < 0.1), fast paint (see §5.6).
- Working favicon, social-share (Open Graph) images, custom 404 page,
  and a polished footer with FSSAI number, GSTIN, and full address —
  these registration numbers are strong trust signals for distributors.

---

## 3. Detailed Page Requirements

Global elements on every page: sticky header with logo + nav
(Home / Products / About / Contact), a prominent **"Become a Distributor"**
button in the header, click-to-call and WhatsApp quick actions on mobile,
and a footer with contact details, FSSAI/GSTIN, quick links, social links,
and the Women Empowerment emblem.

### 3.1 Home

**Purpose:** Create an immediate professional impression, communicate what
Pratidhi is, and route the two audiences (distributors, consumers) to their
next step.

**Required content & features:**

1. **Hero section** — full-width brand visual using pack photography, the
   tagline *"Hope for better tomorrow"*, a one-line value proposition
   ("Pure, home-made spices & pickles from Kerala — no added colours or
   preservatives"), and two CTAs: **View Products** and **Become a
   Distributor**.
2. **Trust strip** — badges: *No Added Preservatives*, *FSSAI Licensed*,
   *Women Empowerment initiative*, *Made in Kerala*. Icon + short label.
3. **Product category teasers** — three cards (Curry Powders, Home-made
   Pickles, Chutney Powders) with photo, one-line description, link to the
   Products page anchored to that category.
4. **About teaser** — short brand story (2–3 sentences) + photo + "Read our
   story" link to About.
5. **Featured gallery strip** — 6–8 admin-curated photos/videos pulled from
   the gallery (marked "featured" in the admin panel), with a "View full
   gallery" link.
6. **Distributor call-to-action band** — high-contrast section: "Partner
   with Pratidhi — we are expanding our distributor network" with a button
   to the Contact page inquiry form.
7. **Footer** (global, as above).

### 3.2 Products

**Purpose:** Present the full catalogue in a browsable, non-transactional
way and host the photo & video gallery.

**Required content & features:**

1. **Category sections / filter tabs:** Curry Powders · Pickles · Chutney
   Powders (matching the client's price-list sheet structure). Each product
   entry shows: product photo, English name, **Malayalam name** (e.g.
   Kashmiri Chilli Powder / കാശ്മീരി മുളകുപൊടി), short description, available
   pack sizes (e.g. 250 g), and key claims (no preservatives, washed &
   sun-dried, stone-ground where applicable).
2. **No prices, no cart.** Every product card carries an **"Enquire"**
   action that opens the contact form pre-filled with the product name
   (or a WhatsApp deep link with a pre-composed message).
3. **Photo & video gallery** (see §4.1 for full functional spec):
   filterable by category, lightbox viewing, embedded demo videos
   (production process, recipes, packing).
4. **Quality/process section:** short illustrated strip — *Washed → Sun-dried
   → Ground → Packed* — reinforcing the purity message printed on the packs.
5. All product data and gallery media are **admin-managed** (add/edit/hide
   products and media without a developer).

### 3.3 About

**Purpose:** Build credibility and emotional connection; this page carries
the most weight with prospective distributors doing due diligence.

**Required content & features:**

1. **Brand story:** origin of Pratidhi, meaning of the name and tagline,
   the home-made/small-batch philosophy.
2. **Women Empowerment section:** the initiative behind the emblem — who
   makes the products, community impact. Photos of the team/unit
   (client-supplied; admin-manageable).
3. **Quality & certifications:** FSSAI licence number 21322135000257
   displayed verbatim, GSTIN, description of hygiene and sourcing practices,
   "No added preservatives / colours / chemicals" commitment.
4. **Manufacturing snapshot:** address of the unit (House No. 20, Pyari
   Bhavan, Near Govt. LPS, Kalathukal, Irumba, Aruvikara P.O.,
   Thiruvananthapuram, Kerala – 695564) and optionally an embedded map.
5. **Milestones / vision** (optional timeline component if present in Figma).

### 3.4 Contact

**Purpose:** Convert interest into inquiries — the site's primary
conversion point.

**Required content & features:**

1. **Inquiry form** with fields: Name*, Phone*, Email, City/District,
   I am a… (Distributor / Retailer / Consumer / Other)*, Product(s) of
   interest (multi-select), Message*. On submit: send email notification to
   pratidhifoods@gmail.com **and** store the lead in the admin panel
   (see §4.2) so nothing is lost to spam filters.
2. **Spam protection:** honeypot field + rate limiting; add CAPTCHA
   (hCaptcha/Turnstile) only if spam volume demands — keep friction low.
3. **Direct channels displayed prominently:** phone numbers
   (+91 95629 45050; customer care 8547388084, 9495200664) as `tel:` links,
   **WhatsApp click-to-chat button** with pre-filled greeting, and
   email as `mailto:` link.
4. **Address block + embedded Google Map** of the Aruvikara location.
5. **Distributor-specific note:** a short paragraph on distributor benefits
   ("growing brand, attractive margins, marketing support…") above the form,
   with the "I am a Distributor" option pre-selected when the user arrives
   via any "Become a Distributor" CTA.
6. Success state: on-page thank-you message with expected response time
   ("We usually respond within 24 hours").

---

## 4. Feature & Functionality Specifications

### 4.1 Photo & Video Gallery

The gallery is the site's flagship feature and must be feature-rich but fast.

**Visitor-facing behaviour**

- Responsive masonry/grid layout; category filters (All / Curry Powders /
  Pickles / Chutney Powders / Behind the Scenes / Videos).
- **Lightbox** on click: swipe/arrow navigation, pinch-zoom on touch,
  caption display (English + optional Malayalam), keyboard accessible
  (arrows, Esc), focus-trapped, `prefers-reduced-motion` respected.
- **Images:** lazy-loaded, responsive `srcset` (thumbnail / medium / full),
  modern formats (WebP/AVIF with JPEG fallback), blur-up or dominant-colour
  placeholder to avoid layout shift.
- **Videos:** poster thumbnail in the grid; playback in the lightbox.
  Two supported sources: (a) direct MP4 upload streamed from storage/CDN,
  (b) **YouTube/Vimeo embed by URL** (recommended for long demo videos —
  free hosting, adaptive bitrate). Embeds must be lazy-loaded (click-to-load
  facade) so they don't drag down page performance.
- Ordering controlled by admin (manual sort or newest-first).
- Empty/loading states designed, not default.

**Initial content:** the client's supplied pack shots (Chilli Powder,
Kashmiri Chilli Powder, Coriander Powder, etc.) seed the gallery at launch;
the client will upload all remaining images before go-live.

### 4.2 Admin Panel (content management)

**Core principle:** after handover, Pratidhi staff manage all media and key
content **without developer help**. The admin UI must be simple enough for a
non-technical user on a phone.

**Capabilities (launch scope)**

| Area | Admin can… |
|---|---|
| Gallery | Upload photos (drag-drop or phone camera roll, multi-select), add videos (file upload or paste YouTube/Vimeo URL), edit title/caption/category, mark as *Featured* (surfaces on Home), reorder, hide/unhide, delete (with confirm) |
| Products | Add/edit/hide product entries: name (EN + ML), category, description, pack sizes, photo |
| Leads | View contact-form submissions in a list (name, phone, type, product interest, message, date); mark as handled; export CSV |
| Site snippets | Edit short text blocks flagged as editable (hero tagline, distributor CTA text, About story) — *stretch goal; if the chosen CMS makes this trivial, include at launch; otherwise roadmap (§8)* |

**Workflow requirements**

- Upload → automatic server-side processing: image resize to preset
  renditions, WebP conversion, compression, EXIF strip. Admin never needs to
  resize images manually.
- Client-side validation with clear, friendly error messages (file too
  large, wrong type) in plain language.
- Mobile-friendly admin UI (client will frequently upload from a phone).
- All destructive actions require confirmation; deleted media soft-deleted
  (recoverable for 30 days) where the platform allows.

**User roles & permissions**

| Role | Permissions |
|---|---|
| **Admin** (Pratidhi owner) | Full access: media, products, leads, user management (add/remove Editor accounts), site snippets |
| **Editor** (staff) | Upload/manage media and products, view leads; cannot manage users or delete other users' content permanently |
| **Developer** (agency, time-limited) | Full technical access during build & support window; access reviewed/revoked at handover |

Launch may ship with Admin only, but the role model above must be supported
by the chosen platform so Editor accounts can be added without rework.

**Security requirements**

- Admin panel served **only over HTTPS**; strong password policy;
  **2FA/MFA available and enabled for the Admin account** (all mainstream
  headless CMSs support this out of the box).
- Session timeout (≤ 24 h idle), login rate-limiting / lockout after
  repeated failures, and an audit trail of uploads/deletions where the
  platform provides it.
- Admin URL not linked anywhere on the public site.
- Uploads validated server-side by MIME type and re-encoded on processing
  (prevents disguised-executable uploads). No public write endpoints.
- If Option B (custom backend): OWASP Top-10 review before launch, prepared
  statements/ORM only, CSRF protection, secure cookie flags, dependency
  patching plan.

### 4.3 Contact & lead handling

- Form submissions delivered by transactional email (e.g. the host's form
  service, Resend, or SMTP) to pratidhifoods@gmail.com and stored in the
  admin Leads list (§4.2).
- WhatsApp deep links (`wa.me/919562945050`) with context-aware pre-filled
  text (e.g. "Hi Pratidhi, I'm interested in Kashmiri Chilli Powder…").
- All phone numbers rendered as tap-to-call links.

---

## 5. Technical Requirements

### 5.1 Architecture

As per §1.4: **static HTML/CSS/JS front end + headless CMS/admin backend
(Option A recommended)**. The front end is hand-coded to match Figma —
semantic HTML5, modern CSS (custom properties for the brand tokens in §2.2,
flex/grid, no heavy UI frameworks), and vanilla JS (or a light library) for
the gallery/lightbox and nav. A static-site generator (Eleventy/Astro) may
be used to template product/gallery data from the CMS at build time, with
webhook-triggered rebuilds on content change (typical publish latency
< 2 minutes — acceptable for this use case).

### 5.2 Accepted media types & limits

| Media | Accepted formats (upload) | Max size | Served as |
|---|---|---|---|
| Photos | JPEG, PNG, WebP | 15 MB per file | WebP/AVIF + JPEG fallback; renditions ~400 px (thumb), ~1080 px (grid/lightbox), ~1920 px (hero/full) |
| Videos (file) | MP4 (H.264/AAC) | 200 MB per file, ≤ 3 min recommended | MP4 progressive or CDN-streamed; poster auto-generated or admin-supplied |
| Videos (embed) | YouTube / Vimeo URL | n/a | Lazy-loaded embed facade |
| Documents (roadmap: distributor kit) | PDF | 10 MB | Direct download |

Storage: CMS asset store or Cloudinary (free tier covers launch volumes);
budget assumption ≈ 500 images + 20 videos in year one. All media served
via CDN with far-future cache headers and hashed URLs.

### 5.3 Responsiveness & compatibility

- Mobile-first. Breakpoints per Figma; verified at 360, 390, 768, 1024,
  1440 px. Touch targets ≥ 44 px.
- Browsers: last 2 versions of Chrome, Safari (incl. iOS), Firefox, Edge;
  Android WebView (users arriving from WhatsApp links).
- Site must remain usable on slow 3G/4G — a large share of the distributor
  audience will open it on mobile data.

### 5.4 SEO & discoverability

- Unique title/meta description per page; Open Graph + Twitter cards with
  branded share image.
- **Structured data:** `Organization` + `LocalBusiness` (address, phone,
  geo) and `Product` schema for catalogue items (without offers/prices).
- XML sitemap, robots.txt, canonical URLs, human-readable slugs
  (`/products`, `/about`, `/contact`).
- Target queries: "spice manufacturer Kerala", "curry powder distributor
  Trivandrum", "Kashmiri chilli powder wholesale", brand-name searches.
- Google Business Profile alignment (same NAP data) recommended to client.

### 5.5 Accessibility

WCAG 2.1 AA: semantic landmarks and heading order, alt text mandatory on
all gallery/product images (enforced as a required field in the admin
upload form), visible focus states, full keyboard operability (including
lightbox), form labels + error association, `lang` attributes for
Malayalam text spans, contrast per §2.2.

### 5.6 Performance budgets

- Lighthouse (mobile): Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.
- Core Web Vitals: LCP < 2.5 s on mid-range mobile, CLS < 0.1, INP < 200 ms.
- Initial page weight < 1 MB (excluding lazy-loaded gallery media);
  fonts subset and `font-display: swap`.

### 5.7 Hosting, domain & operations

- Static hosting with global CDN + automatic HTTPS (Netlify / Cloudflare
  Pages / Vercel). Custom domain to be purchased by client (recommend
  `pratidhifoods.com` or `pratidhi.in`; agency to assist with DNS).
- Git-versioned codebase; deploy on push + on CMS webhook.
- Automated uptime monitoring; CMS handles content backup (or nightly
  backup job under Option B).
- Analytics: Google Analytics 4 **or** a lightweight privacy-friendly
  alternative (Plausible); event tracking per §9.

### 5.8 Scalability & future-proofing

- All content types (product, gallery item, page snippet, lead) modelled in
  the CMS from day one — adding fields or types later must not require a
  redesign.
- Front end consumes content via a clean data layer (JSON at build time),
  so a future move to a different CMS or to server-rendered pages does not
  touch the design layer.
- The launch admin panel **is** the self-service goal (§6 of the brief):
  no "phase 2 CMS migration" should ever be needed for media management.
  Roadmap items (§8) extend the same platform rather than replace it.

---

## 6. Content & Media Guidelines

- **Tone of voice:** warm, honest, quality-proud; simple English; short
  sentences. Lead with purity ("no added preservatives") and the women-led,
  home-made story. Malayalam names always shown beside English for products.
- **Photography:** minimum upload width 1600 px for grid images, 2400 px
  for hero candidates; natural light; consistent cream/neutral backdrops;
  no heavy filters. Show real product, real hands, real kitchen/unit.
- **Video:** 1080p, landscape for demos (16:9), under 3 minutes; open with
  the product in the first 3 seconds; add the logo end-card. Recipe and
  process videos perform best for this audience.
- **Alt text:** describe the product and context ("Kashmiri chilli powder in
  a bowl beside dried Kashmiri chillies"), not keywords.
- **Legal/compliance:** FSSAI number must appear in the footer and About
  page; any health/purity claims must match what is printed on approved
  packaging; net-quantity statements (e.g. 250 g) shown as on-pack.
- The client will supply all launch imagery (pack shots already provided);
  the agency prepares web-optimised versions and seeds the gallery.

---

## 7. Deliverables & Acceptance Criteria

1. Responsive 4-page website (Home, Products, About, Contact) matching the
   Figma design, in production on the client's domain with HTTPS.
2. Gallery with the seeded client imagery and at least one working video
   (file and embed paths both demonstrated).
3. Admin panel: client account created, 2FA enabled, and the client has
   **successfully uploaded a photo and a video themselves** during a
   handover session (this is the acceptance test for self-service).
4. Contact form delivering to pratidhifoods@gmail.com and visible in the
   Leads list; WhatsApp and tel links verified on a real device.
5. Performance/accessibility budgets of §5.5–5.6 met (Lighthouse report
   attached to handover).
6. Handover pack: 1–2 page illustrated admin guide (with screenshots, in
   simple English), credentials transfer, and a 10–15 minute screen-recorded
   walkthrough the client can rewatch.

---

## 8. Future Roadmap Possibilities (post-launch)

Priority-ordered; all build on the launch architecture without rework:

1. **Editable page copy in CMS** (if not included at launch) — hero text,
   About story, CTA bands.
2. **Distributor resource area** — password-protected page with price
   lists (PDF), marketing assets, and terms; simple shared login first,
   individual distributor accounts later.
3. **Recipes / blog section** — SEO growth engine; each recipe links to the
   products used.
4. **Newsletter** — email capture + quarterly product news (Mailchimp/
   Brevo integration).
5. **Full Malayalam language toggle** (EN/ML site-wide i18n).
6. **Enhanced analytics** — funnel dashboards for distributor-CTA
   conversion; heatmaps (Microsoft Clarity, free).
7. **Testimonials & stockist map** — "Where to buy" map of retail partners.
8. **Structured product downloads** — spec sheets per product for
   distributor due diligence.
9. **E-commerce** — explicitly deferred; if ever pursued, it is a separate
   project phase with its own PRD (payments, logistics, FSSAI e-commerce
   compliance).

---

## 9. Success Metrics / KPIs

| Goal | Metric | Target (first 6 months) |
|---|---|---|
| Distributor acquisition | Inbound distributor inquiries (form + tracked WhatsApp/tel clicks) | ≥ 10/month by month 6 |
| Lead quality | % of inquiries selecting "Distributor/Retailer" | ≥ 40% |
| Brand awareness | Organic sessions/month | 1,000 by month 6; +20% QoQ |
| | Brand-name search impressions (Search Console) | Upward trend QoQ |
| Engagement | Gallery interaction rate (lightbox opens or video plays per Products-page session) | ≥ 35% |
| | Avg. engagement time on About page | ≥ 60 s |
| Conversion UX | Contact-form completion rate (starts → submits) | ≥ 60% |
| Self-service success | Media uploads performed by client without support tickets | 100% of uploads after month 1 |
| Technical health | Core Web Vitals "Good" URLs; uptime | 100% of pages; ≥ 99.9% |

**Instrumentation:** GA4/Plausible events for: distributor-CTA clicks,
form submissions (with audience type), tel: clicks, WhatsApp clicks,
lightbox opens, video plays, gallery filter usage.

---

## Appendix A — Open items for the client

1. Provide the **vector logo** (AI/SVG) so exact brand hex values replace
   the approximations in §2.2.
2. Confirm/purchase the **domain name**.
3. Grant the dev team **view access to the Figma source file** (the
   published prototype link is view-only output; inspect access speeds up
   development).
4. Supply remaining product photos (turmeric powder, pickles, chutney
   powders) and any existing demo videos.
5. Approve the About-page story copy and Women Empowerment content/photos.
6. Decide Option A vs B in §1.4 (agency recommends **A**).

---

# Addendum — v2 Revamp (July 2026)

This build delivers the revamp requested against the original PRD:

1. **New brand UI** derived directly from the client's logo and pack labels
   (label cream #F4EDA7, Pratidhi maroon #A8231C, leaf green #7CB93E), with a
   "jar label" card system, arch photo frames and Fraunces/Karla/Noto Malayalam type.
2. **Real product photography** — all 22 SKUs now use the client's supplied photos
   (web-optimised), replacing placeholder SVGs. A dedicated Gallery page with category
   filters and a keyboard-accessible lightbox supports both photos and videos.
3. **Admin panel added (`admin.html`)** — the gap flagged in the previous build:
   - Login (username + hashed password, changeable in Settings; session-based).
   - Gallery manager: photo upload with automatic client-side resize/compression,
     video by YouTube/MP4 URL, captions, categories, featured flag, reorder, delete.
   - Product manager: full CRUD with image upload, bilingual names, badges, pack sizes.
   - Backup: JSON export/import and reset-to-defaults; storage usage meter.
4. **WhatsApp everywhere** — floating WhatsApp button on all public pages plus the
   enquiry form that opens WhatsApp pre-filled (primary conversion path for distributors).
5. **Future-proofing** — all content flows through one data layer (`js/store.js`);
   connecting a hosted CMS/backend later upgrades the client to true multi-device
   self-service publishing without touching the page templates.
