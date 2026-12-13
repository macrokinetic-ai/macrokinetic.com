# MacroKinetic Global Hub — Build Log

## Task
Premium pure-white, Japanese-grid, Apple/Tesla/OpenAI-inspired multi-page
Next.js corporate site for macrokinetic.com.

## Plan (completed)
- [x] Deep research: confirm hero video, extract corporate copy from /INFO decks
- [x] Scaffold Next.js 14 (App Router) + TypeScript + Tailwind v3
- [x] Global pure-white editorial design system + 0.5px hairline grid tokens
- [x] Universal components: FloatingNav (glass) + multi-column Footer
- [x] Homepage: hero video bg, capability index, city footprint, gateway split
- [x] Solutions: 5-pillar asymmetric line-matrix
- [x] References: flagship archive with hover schematic fade-in
- [x] Install deps, patch security advisory, verify build + runtime

## Critical asset routing
- Source (untouched): `INFO/6月4日.mp4`
- Served from: `public/media/hero.mp4` → `/media/hero.mp4`
- Verified: HTTP 206 range/streaming, content-type video/mp4

## Research sources
- `Corporate_Presentation_20250422.pptx` (slide XML) — pillar taglines + references
- Wordmark: `google_MK_black.png` → `public/brand/wordmark-black.png`

## Review / Results
- `npm run build`: ✓ compiled, types valid, 6 routes static-prerendered
- Runtime: / 200 · /solutions 200 · /references 200 · video 206 · wordmark 200
- Next.js bumped 14.2.5 → 14.2.35 (security patch). Remaining audit item is a
  transitive postcss advisory that only resolves via a Next.js major bump
  (out of scope).

## Follow-ups (optional, not blocking)
- Add real schematic imagery per reference (currently elegant CSS schematic reveal)
- Consider a generated still-frame poster for the hero (currently wordmark-white)
- Wire the "Connect / Brief our team" CTAs to a real contact endpoint

---

# Homepage Refinement — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md

## Changes
- [x] `lib/content.ts` — reordered `pillars` AI-first, renumbered 01–05, renamed
      "Smart Lighting Solutions"→"Smart Lighting", rewrote `company.positioning`
      to name the five domains.
- [x] `app/page.tsx` — eyebrow now leads with brand + category
      ("MacroKinetic · Intelligent Technology Solutions"); Est./cities moved to a
      thin secondary meta line; hero ticker refactored to map over `pillars`
      (single source) at `text-[10px] lg:text-[11px]` to avoid md wrapping.
- [x] `components/FloatingNav.tsx` — logo 22px → `h-[26px] sm:h-[30px]` (intrinsic
      180×36), trimmed logo-link padding; added conditional `overHero` top scrim
      (`from-black/35`) for contrast over bright video frames.

## Verification (all ✓)
- `npm run build`: compiled, types valid, 6 routes static.
- Playwright screenshots @ 1440 / 820 / 390 + /solutions; console errors: none.
- Ticker + capability index + Solutions matrix all show
  AI · Automation & Robotics · Digital Signage · Retail Technology · Smart Lighting,
  numbered 01–05.
- Tablet (820px): ticker fits one line, no wrap. Mobile (390px): logo + Connect
  no crowding; ticker correctly hidden.
- Note: cleared a stale `.next` (build→dev artifact collision, not a code bug).

## Known limitation (pre-existing, out of scope)
- No mobile nav menu — small screens show only logo + Connect.

---

# Header v3 — Split Brand/Nav Layout — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md

## Root cause (why v2 logo still looked small)
- Wordmark PNGs were 320×132 but the glyph occupied only **28% of canvas height**
  → at `h-[30px]` the actual letters were ~8px tall. The asset padding, not the
  CSS, was the real problem.

## Changes
- [x] Trimmed wordmark assets → `public/brand/wordmark-{white,black}-tight.png`
      (300×37, pure glyph); originals kept.
- [x] `components/FloatingNav.tsx` — reworked from centered pill to **split header**:
      free-floating brand top-left (`h-[32px] md:h-[40px] lg:h-[44px]`, intrinsic
      300×37), nav in a floating **glass pill** top-right, taller top gradient
      (`h-28 md:h-32`). Added a **mobile hamburger + dropdown menu** (links + Connect)
      that closes on link tap, outside click, Esc, and route change. Reused existing
      `overHero`/`scrolled` logic, `.glass`, and `nav` from content.
- [x] `app/page.tsx` — dropped the now-redundant "MacroKinetic ·" token from the
      eyebrow (header brand carries it); H1 unchanged.

## Verification (all ✓)
- `npm run build`: clean, 6 routes static.
- Playwright @ 1440 / 390 / inner; console errors: **none**.
- Desktop logo measured **44px tall × 357px** — now all glyph (~5× the prior
  effective size).
- Mobile menu: `aria-expanded` toggles; panel link routes to /solutions and closes;
  Esc closes; no crowding at 390px.
- Inner page (white): black wordmark + dark nav pill, active underline, no scrim.
- Resolves the prior "no mobile nav menu" limitation.

---

# Header v4 — Two-Mode System (Home vs Inner) — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md

## Root system flaw (why v3 felt heavy/competing)
- Header was full-width (`px-6 md:px-10`) but content lives in a centered
  `max-w-editorial` (1400px) `.shell`. On screens > 1400px the logo pinned to the
  window edge while content was inset/centered → logo never shared a left edge with
  the H1. That misalignment (not size) caused "competing" (home) and "on top of
  content" (inner).

## Changes
- [x] `components/FloatingNav.tsx` — refactored into a **two-mode** header with
      shared brand-DNA parts (`BrandLogo`, `NavLinks`, `ConnectCTA`, mobile menu):
      - Both modes wrap their row in `.shell` → logo aligns to the content column.
      - **Home (expressive):** transparent + top gradient, logo `40px`, nav glass
        pill right, glass-on-scroll. (Logo dialed 44→40.)
      - **Inner (restrained):** contained `bg-white/80 backdrop-blur` bar with a
        `hairline-b` rule, logo `28px` ink, inline nav right.
- [x] `app/solutions/page.tsx` + `app/references/page.tsx` — top padding
      `pt-32 md:pt-40` → `pt-28 md:pt-32` for the slimmer bar.
- [x] `components/Footer.tsx` — `scroll-mt-24` on `#contact` so the fixed bar never
      clips the anchor target.

## Verification (all ✓)
- `npm run build`: clean, 6 routes static. Console errors: **none**.
- **Alignment proven by measurement** (the core fix):
  - HOME  @1440 logo.left=60=h1.left · @1920 logo.left=300=h1.left
  - INNER @1440 logo.left=60=eyebrow.left · @1920 logo.left=300=eyebrow.left
- Prominence hierarchy: home logo 40px vs inner 28px; inner bar bg = rgba(255,255,255,0.8) + hairline.
- Shared DNA across modes: same wordmark, nav labels, CTA, active underline, mobile dropdown.
- Inner mobile: contained bar + hamburger dropdown opens/closes; no console errors.

---

# References → Case-Study Archive — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md

## Grounding (real sources, not invented)
- Mined Corporate_Presentation_20250422.pptx (41 photos) + 202402.pptx (135 photos,
  36 slides) by unzipping ppt/media + slide XML; mapped images→slides→projects.
- Pulled live macrokinetic.com voice: page is "What We Did" (/blog), tagline
  "Unlock Your Technological Edge", real titles ("Elevating Global Travel…"),
  partners (NEC, Cyberconcept, Nicolaudie, PQLabs, Kinect). **BMW verified** in
  202402 deck slide 15.

## Changes
- [x] Extracted + downscaled 31 real project photos → public/references/<slug>/ (8.5MB).
- [x] `lib/content.ts` — richer `Reference` model (slug, editorialTitle, summary,
      highlights, relatedSolutions, gallery, featured) + `getReferenceBySlug`;
      HKIA #1, Elements #2 (featured); grounded copy/figures.
- [x] `app/references/page.tsx` — rebuilt as a clickable archive: whole-row `<Link>`,
      real thumbnails, **"View case study"** CTA (replaces invented "View schematic"),
      removed the fake CSS schematic. Eyebrow now "What We Did".
- [x] `app/references/[slug]/page.tsx` — NEW detail template (back link, hero,
      meta, summary+detail, highlights grid, gallery, related-solution links, CTA)
      with `generateStaticParams` + per-page metadata.

## Honest-attribution decision (worth noting)
- Deck slides 6 & 15 group several partner projects on one slide, so individual
  photos can't be truthfully attributed to a single client (e.g. deck image40 is a
  skyline exhibition wall, NOT a BMW showroom). Rather than mislabel, merged
  BMW / Dior HK / Sky100 / HSBC / Chow Sang Sang / Disney into one accurate grouped
  case study: **"Interactive Brand & Cultural Installations"** that names all six.

## Verification (all ✓)
- `npm run build`: clean; 7 detail pages prerendered as SSG.
- Index: links order = hkia, elements, …; "View case study" present; "View schematic" = 0.
- Detail hkia renders grounded facts (38 ICSC units, with NEC, Elevating Global Travel).
- All **31 images return 200** (0 404s). Click-through index→/references/hkia works.
- Playwright screenshots (index + hkia + elements); console errors: **none**.

---

# Solutions — AI referral + 6th solution (Education Technology) — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md

## Changes
- [x] `lib/content.ts` — added `Pillar.link?{label,href,note}`; AI Solutions →
      `company.domains.ai` (macrokinetic.ai); appended pillar **06 Education
      Technology** → `company.domains.ponyabc` (ponyabc.co.uk). Copy grounded in
      PonyABC (AR Magic Tangram, talking-pen) + SINDRAX classroom materials.
- [x] `app/solutions/page.tsx` — renders the shared `p.link` as a hairline-separated
      referral (label · domain → · note) in the summary column; H1 "Five" → "Six".
- [x] `app/page.tsx` — hero ticker + capability index use `pillars.slice(0, 5)` so the
      homepage stays the curated five (heading unchanged); single data source kept.

## Verification (all ✓)
- `npm run build`: clean; static /solutions.
- /solutions: H1 "Six disciplines"; 6 pillars incl. "06 Education Technology";
  both referral links present (macrokinetic.ai + ponyabc.co.uk) with
  target=_blank rel=noopener noreferrer.
- Homepage: hero ticker = 5 spans; "Five disciplines" heading intact (slice works).
- Playwright screenshot confirms the Education block + ponyabc referral; console: none.

## Note
- Both referrals reuse one mechanism → coherent ecosystem, matching the homepage
  GatewaySplit (.ai / ponyabc). Education kept enterprise-toned, not childish.

---

# References — HKIA correction + content-aware image system (Phase 1) — 2026-06-14
Plan: ~/.claude/plans/you-are-helping-me-sharded-nygaard.md (full 14-section review)

## HKIA correction (grounded in live /post/elevating-global-travel…)
- [x] HKIA reference is now **ICSC service-counters only**: gallery = counter UI,
      wayfinding, live-video (image3/5/1); removed the food-court image. Copy rewritten
      to the live post (HKAA + NEC, 38 units T1, on-kiosk + bring-to-mobile wayfinding,
      live video support, AI LLM chatbot 24/7).
- [x] Split **HKIA — Interactive Food-Court Menu** into its own reference
      (`hkia-food-court`): landscape menu board + the vertical kiosk. The kiosk photo
      was stored sideways; rotated 90° CW to its true upright **portrait** (asset
      repair, not distortion).

## Content-aware image system (the fixed-ratio object-cover layout was wrong)
- [x] `lib/content.ts` — gallery model `string[]` → `GalleryImage[] {src,w,h,alt}`
      with native dims + alt for all 32 images; added `coverImage()` (first landscape).
- [x] `app/references/page.tsx` — index thumbnails use `coverImage()` (always a
      landscape frame; portraits never cropped into the row).
- [x] `app/references/[slug]/page.tsx` — hero renders at **native aspect**
      (landscape full-width; portrait height-capped + centered on paper); gallery is
      **CSS masonry** (`columns`, `break-inside-avoid`) at native ratios.

## Verification (all ✓)
- `npm run build`: clean; 8 case pages (added hkia-food-court).
- Index order: hkia · hkia-food-court · elements. HKIA page: HKAA + AI LLM chatbot
  copy, **0** "food-court" mentions. Food-court page: "2 units installed".
- **Elements hero renders 0.56 ratio (= native 900/1600 portrait) — uncropped.**
  Food-court kiosk renders upright portrait. Masonry mixes orientations cleanly.
- All **32 images 200**; console errors: none.

## Deferred (later phases — need live Wix / cutover, per the approved plan)
- Cookie consent on the live Wix site (P0 there); Next.js consent at cutover.
- SEO/AEO foundations (JSON-LD schema, sitemap/robots, semantic filenames+alt,
  per-route metadata) — repo P1.
- Wix→Next migration / 301 map preserving /post/*, /blog (Phase 4).

---

# Environment State — Wix Staging vs Vercel Preview — 2026-06-14

Snapshot of where each environment stands and what is / isn't live. Two
independent tracks: a Wix staging site (the old site's testing ground) and the
Next.js app (this repo), now on a private Vercel preview. Neither touches the
live production site.

## Production (DO NOT TOUCH — untouched)
- **Live site:** Wix `Macrokinetic` (ID `26f3c36b`), domain **macrokinetic.com** —
  live production, never modified this session.
- **Backup:** Wix `MacroCopy` (ID `02ff4d15`) — untouched.
- DNS for macrokinetic.com still points at Wix. **No cutover performed.**

## Track A — Wix staging site (`db400d6a`, "MacroKinetic Claude Staging Site")
A duplicate of the live Wix site, used as an API-only testing target. Work here
is intentionally **paused** — it hit the ceiling of what Wix REST can do without
manual Editor/Velo work.
- [x] FAQ CMS collection created (22 items, `read: ANYONE`, all `isPublished`)
- [x] Blog post SEO — titles + meta descriptions on all 7 posts
- [x] Organisation JSON-LD embed — live, sitewide HEAD (valid for Org type)
- [x] FAQPage JSON-LD embed — **removed** (was invalid sitewide w/ no visible FAQ
      page; embed `d6878c34…` deleted). Do not re-add until a visible /faq page
      exists, then scope it to that page only.
- [x] 32 reference images uploaded to Media Manager (READY)
- [x] Site published after the above
- **Stored-but-not-rendered:** FAQ items + the 32 images are queryable/in-manager
      but no Wix page renders them (needs Editor to bind a collection / place media).
- **Hard Wix limits (REST cannot do, confirmed against the spec):** connect CMS to
      a page, place media on pages, per-page static SEO writes (read-only via
      `ResolveStaticPageSeoTags`), category/tag SEO, scope an embed to one page
      (page IDs unresolvable on an Editor site). All Editor/Velo-only.
- Whole staging site is `noindex` (free `macrokinetic.wixsite.com/website-1` URL).

## Track B — Next.js app (this repo) → Vercel **preview** (private)
- [x] Code changes merged to `main` (PR #1, merge commit `36a7d9e`):
      homepage-only Organisation JSON-LD, FAQPage kept scoped to `/faq`,
      `app/sitemap.ts` + `app/robots.ts` (canonical `macrokinetic.com`), and the
      sensitive `macau-customs/01.jpg` (border checkpoint) removed from the
      Government Projects gallery.
- [x] `.vercelignore` + `.gitignore` (`.vercel`) committed `5c3b00b`, pushed.
      `.vercelignore` excludes the 38 GB `/INFO` folder (CLI deploys failed on the
      2 GiB upload limit without it).
- [x] Deployed to Vercel as a **preview** (not production):
      `https://macrokinetic-1e9eyruca-benny-4363s-projects.vercel.app`
      - **Protected (401)** — private; viewable only while signed into the Vercel
        account `benny-4363` (Deployment Protection ON — leave as-is).
      - **`x-robots-tag: noindex`** — Google will not index it.
      - **0 custom domains** attached → macrokinetic.com / live Wix untouched.
      - Fully reversible (delete the Vercel project).
- The earlier accidental *production*-target deploy (public, indexable) was
      **removed**; only the private preview remains.

## Not done / intentionally not done
- No Vercel → macrokinetic.com domain cutover (would replace the live Wix site).
- Deployment protection NOT disabled; no shareable link created (private
      validation only, per instruction).
- Contact form (`/api/contact`, nodemailer) needs SMTP env vars on the host to
      actually send — preview deploy has none, so it returns the "email us
      directly" 503 by design.

## Verification (all ✓)
- Deployed build = commit `36a7d9e` content, confirmed before lockdown: Organisation
  JSON-LD only on `/`, FAQPage only on `/faq`, `macau-customs/01.jpg` absent,
  `robots.txt`/`sitemap.xml` canonical to macrokinetic.com, all routes 200.
- Post-cleanup: old public prod URLs → 404; preview → 401 + `noindex`; `vercel
  domains ls` → 0 domains.

## Next decision points (when ready — not started)
- Choose go-live host/path for the Next.js app and, separately, the
  macrokinetic.com cutover from Wix (explicit, hard-to-reverse — confirm first).
- Add SMTP + Turnstile env vars on the host for the contact form.
- If a dedicated /faq page is ever built on Wix, re-add a page-scoped FAQPage embed.

## 2026-11-12 — Trevo hotels page + LinkedIn + SEO (branch content/trevo-hotels-linkedin-seo)
- [x] New /hotels landing page (Trevo authorised UK & Europe partner) — target for LinkedIn page/ads clicks
- [x] Nav "Hotels", homepage Trevo band, footer LinkedIn links (UK page + group page)
- [x] Canonical host fixed to https://www.macrokinetic.com (Vercel serves www; sitemap/robots/OG used non-www)
- [x] Per-page canonical tags, OG images (1200x630), summary_large_image, lang en-GB
- [x] Organization JSON-LD: real legal entities, Companies House no., LinkedIn sameAs; Service + FAQPage JSON-LD on /hotels
- [x] Fact fixes: HKIA ICSC 48 units live (was 38/T1), developer not operator; "MacroKinetic Global" legal name removed; FAQ Trevo section
- [x] UK company disclosure in footer (name, number, registered office)
- [x] ChatGPT review applied (12 Nov): how-it-works steps, model "best for" lines, CTAs to enquiry form, 7 buying-objection FAQs, UK-partner + experience sections, homepage band copy, Solutions link to /hotels, delivery-claim wording, llms.txt
- [ ] Open: Mk3 screen size (Trevo site says 17", our ref says 12") — not published either way
- [ ] Open: UTM tags on LinkedIn links; GA4 event for enquiry form submit

## 2026-11-12 — Education page (PonyABC) — branch content/education-ponyabc
- [x] /education enterprise page (copy with ChatGPT): Sensory Colour Learning System headline, how it works + video, components, configurations, research/partners, 7 FAQ, CTA to marketing@ponyabc.co.uk
- [x] Nav "Education" after Hotels; Smart Education pillar → /education; homepage capability item → /education; sitemap; llms.txt PonyABC section; FAQ PonyABC prices removed
- Images/video hot-linked from ponyabc.co.uk Shopify CDN (/cdn/shop/files, /cdn/shop/videos)

## 2026-11-12 — SEO/AIO audit (branch seo/aio-audit-nov12), with ChatGPT review
- [x] Sitewide JSON-LD: UK company (Organization, Trevo partner, PonyABC brand) + HK head company (parentOrganization), WebSite; each with its own LinkedIn sameAs
- [x] BreadcrumbList on all non-home pages; ItemList on /references; CreativeWork + OG image per case study (creator = HK company)
- [x] Short titles for the two HKIA case studies
- [x] Homepage hero video 15.8 MB -> 1.6 MB, real poster frame
- [x] /hotels: supplier/installation paragraph, Trevo link, 2 FAQs (supply & install; not the manufacturer)
- [x] /solutions: "in-house" heading -> partners; "24/7 monitoring" -> monitoring, maintenance & support
- [x] Homepage + FAQ: PonyABC described as early-years brand (no "AR/immersive")
- [ ] Off-site: Trevo partner page on trevo.ai; Bing Webmaster + IndexNow; HOSPA public listing; privacy notice page; rehost 4 Wix images; old /wp-content URLs (Vercel returns 403)

## 12 Nov 2026 — PR #10 follow-up (privacy, images, old WordPress URLs)
- [x] Privacy notice /privacy, revised after ChatGPT review (cookie settings link, transfers, partner roles, 30-day complaints procedure, automated decisions)
- [x] Footer "Cookie settings" reopens the banner; declining clears GA cookies and disables GA
- [x] Privacy line beside the enquiry form
- [x] Three Wix-hosted reference photos rehosted and optimised (ChatGPT settings)
- [x] Old WordPress paths (/wp-content etc.) 301 to the new site (verified on preview)
- [ ] Benny: ICO data protection fee check; confirm transfer safeguards (IDTA/Addendum) with HK company, Trevo, Horion

---

## /hotels British hospitality redesign (2026-12-13, branch feat/hotels-british-redesign)

Brief: design + copy agreed by Claude (PM) and ChatGPT; implement as given, preview only (no merge).

- [x] Branch from origin/main
- [x] Page-scoped fonts (Libre Baskerville / Source Sans 3) + `ht-*` palette
- [x] Webinar slot: one-line recording strip when fullRecordingUrl set and no highlight
- [x] Hero from a real M Hotel video frame (public/hotels/hero-m-hotel.jpg/.webp, 3 candidates in review/)
- [x] Sections 3–10 rebuilt; FAQ in 4 groups (+5 new questions), FAQ JSON-LD from the groups
- [x] Contact section: hotels variant (no eyebrows, green button)
- [ ] 12 hotel logos (official / upscaled) + logos-compare.png
- [ ] npm run build, push, PR, preview checks (screenshots, 320px, tap targets, Lighthouse a11y ≥ 95)
