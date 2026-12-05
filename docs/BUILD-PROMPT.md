# Tiltava Website: Build Prompt for Claude Code

> **Read this whole document before writing any code.** It is the specification for the Tiltava website: architecture, design system, the "Construction Sequence" motion system, SEO/GEO requirements and the launch content in English and Lithuanian. Background research is in `docs/knowledge-base/` (docs 01–06). Where this prompt and the knowledge base disagree, this prompt wins.

---

## 0. Working rules for Claude Code

1. **Never invent facts.** Project counts, addresses, phone numbers, licences, prices, partner brands, team names and measured results are unknown. Write them as `[CONFIRM: description]` in content files. Keep a running list in `docs/CONFIRM.md` (file path + what is needed). Do not ship a placeholder that looks like a real number.
2. **Bilingual parity.** Every page exists in Lithuanian (`lt`, default) and English (`en`), with natively written copy. Lithuanian is not a word-for-word translation. The copy in §8 is launch-ready; keep its meaning and tone. Where you expand it, follow `docs/knowledge-base/06-messaging-and-copy-rules.md`.
3. **No superlatives without proof** ("best", "greatest", "fastest", "leading"). Show specifics instead: materials, standards, process, data.
4. **SEO and accessibility are acceptance criteria, not polish.** All text is server-rendered HTML, readable without JavaScript and without WebGL.
5. **Motion never hides content from crawlers or users.** Animation runs only as progressive enhancement after hydration and respects `prefers-reduced-motion`.
6. Use the **latest stable versions** of every dependency at build time, and check APIs against the current official docs (Next.js, next-intl, React Three Fiber, GSAP).
7. Build in the phases of §14. At the end of each phase: run lint, typecheck, tests and Lighthouse, then commit with a clear message.

---

## 1. Project summary

**Tiltava** is a construction and renovation company working in **Canada** (Greater Vancouver, Greater Toronto) and **Lithuania**. It does residential and commercial work: new construction, renovation of older and newer buildings, additions, interiors, envelopes, energy upgrades, fit-outs and industrial buildings.

The website must:
- **win leads** from Google search and from AI answer engines (ChatGPT, Gemini, Perplexity, Google AI Overviews, Copilot), in both languages;
- show the company as **highly technical, precise and quality-driven**: projects are planned digitally (scanning, BIM, simulation, AI-assisted estimating and scheduling), approved by engineers and built by experienced crews;
- use **no real photographs**. Everything visual is 3D, isometric illustration, line drawing and animation;
- tell its story through one big idea: **the page builds itself from 0 % to 100 %, like a construction project.** Sections arrive wrapped in scaffolding, the structure completes, the scaffolding comes down, and the finished content is revealed. This is the "Construction Sequence" (§7).

Brand line: **Smarter by design. Stronger by craft.** / **Išmaniau suprojektuota. Tvirčiau pastatyta.**

---

## 2. Non-negotiables (acceptance level)

- Lighthouse (mobile, home page, throttled): **Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100**. Inner pages: **Performance ≥ 90**.
- Core Web Vitals targets: **LCP < 2.5 s, CLS < 0.1, INP < 200 ms** on a mid-range Android over 4G.
- The **LCP element is text** (the hero H1), never a canvas or an image.
- Initial JS ≤ **180 KB gzipped**, not counting lazy-loaded 3D chunks. 3D loads only after first paint, when idle or in view, and only when the GPU tier allows it.
- **WCAG 2.2 AA.** Full keyboard support; visible focus; reduced-motion mode; colour contrast ≥ 4.5:1 for text.
- **hreflang** correct on every page; **no automatic redirects** based on IP or browser language.
- **Valid JSON-LD** on every page type (§9).
- Every page has one **H1**, a unique **title** (≤ 60 characters) and a unique **meta description** (~150–160 characters) in both languages.
- Zero console errors. Zero serious or critical axe violations.

---

## 3. Tech stack

| Area | Choice | Notes |
|---|---|---|
| Framework | **Next.js (App Router), TypeScript strict** | React Server Components; static generation for all content pages; route handlers / server actions for forms |
| i18n | **next-intl** | Locale prefix always (`/lt`, `/en`); `defaultLocale: 'lt'`; **`localeDetection: false`** (no redirects); translated pathnames |
| Styling | **Tailwind CSS** + CSS variables for tokens | Tokens in §6; no component library needed |
| Motion | **GSAP** + **ScrollTrigger** (+ DrawSVG, SplitText) | All GSAP plugins are free for commercial use. Use `@gsap/react` `useGSAP` for cleanup |
| UI micro-motion | **Motion** (Framer Motion), optional | Only for small UI states such as menus and accordions |
| Smooth scroll | **Lenis**, optional | Must not break anchor links, focus or reduced-motion. Disabled on touch and when reduced motion is on |
| 3D | **three.js + React Three Fiber + drei** | Procedural geometry and instancing first; glTF/GLB (Meshopt/Draco, KTX2) for project models |
| GPU tiering | **detect-gpu** | Picks quality tier or falls back to static |
| Content | **MDX + typed front matter** (Velite or Content Collections) with **zod** schemas | `content/{lt,en}/…`; CMS-ready structure (Sanity or Payload can replace it later) |
| Forms | **React Hook Form + zod**; email via **Resend**; spam protection with **Cloudflare Turnstile** | Leads routed by country |
| SEO | Next Metadata API, `sitemap.ts`, `robots.ts`, JSON-LD helpers typed with **schema-dts** | `next/og` for branded Open Graph images per page and locale |
| Analytics | **GA4 via GTM with Consent Mode v2**, plus Google Search Console and Bing Webmaster Tools | A custom consent banner (§11) |
| Testing | **Playwright** (e2e + axe), **Vitest** (units), **Lighthouse CI** | Run in GitHub Actions |
| Hosting | **Vercel** (recommended) | Uses `x-vercel-ip-country` only for the language *suggestion* banner |

---

## 4. Repository structure

```
/app
  /[locale]
    layout.tsx                 # html lang, fonts, header/footer, consent, language banner
    page.tsx                   # Home
    /(pages)/…                 # all routes from §5 (pathnames translated via next-intl)
  /api/lead/route.ts           # quote form handler
  sitemap.ts  robots.ts  llms.txt/route.ts  opengraph-image.tsx
/components
  /build      BuildMeter, BuildSection, Scaffold, Hoist, StageLabel, DimensionLine, BlueprintGrid
  /three      SceneRoot, HeroSite, MethodBuilding, WallAssembly, LogoBlocks, Scaffold3D, quality.ts
  /ui         Button, Card, Accordion, Tabs, Field, Select, Stepper, Badge, StatBand, Breadcrumbs
  /iso        IsoBox, IsoHouse, IsoBuilding, IsoWall, IsoIcon set (SVG isometric illustration kit)
  /seo        JsonLd, Breadcrumb schema, FAQ schema, Service schema
  /layout     Header, MobileNav, Footer, LanguageSwitch, LanguageSuggestBanner, ConsentBanner
/content
  /lt /en
    /pages      home.mdx, technology.mdx, about.mdx, materials.mdx, contact.mdx, faq.mdx
    /services   {slug}.mdx
    /locations  {slug}.mdx
    /guides     {slug}.mdx
    /projects   {slug}.mdx   (real projects only)
  /_examples    sample project/guide files for development; excluded from production builds and sitemaps
/messages     lt.json  en.json     # UI strings (§8.1)
/lib          routes.ts (route map + translations), seo.ts, jsonld.ts, estimator.ts, motion.ts
/public       /brand (logo SVGs), /models, /og
/docs         BUILD-PROMPT.md, CONFIRM.md, /knowledge-base
```

---

## 5. Routing, languages and URL map

- Every URL has a locale prefix. `/` permanently redirects to `/lt` (the default, not based on IP or browser language).
- Translated pathnames come from one route map (`lib/routes.ts`) that drives links, hreflang, sitemaps and breadcrumbs.
- **hreflang** on every page: `lt`, `en`, `x-default` (→ the `lt` URL), plus a self-referencing canonical. If a page exists in only one language (some services are market-specific), output only that language and do not link it from the other locale's navigation.
- **Language suggestion banner** (client-side, dismissible, remembered in localStorage):
  - Lithuanian page, visitor's browser language is not `lt` *or* their country is not LT → suggest English.
  - English page, visitor's browser language is `lt` *or* their country is LT → suggest Lithuanian.
  - It never redirects.
- **Market vs language.** Lithuanian pages target Lithuania. English pages target Canada first and English speakers in Lithuania second. Service × city pages exist only for valid market combinations (see §8.4).

| Page | EN path | LT path |
|---|---|---|
| Home | `/en` | `/lt` |
| Services hub | `/en/services` | `/lt/paslaugos` |
| Service | `/en/services/{service}` | `/lt/paslaugos/{paslauga}` |
| Service × city | `/en/services/{service}/{city}` | `/lt/paslaugos/{paslauga}/{miestas}` |
| Locations hub / page | `/en/locations`, `/en/locations/{city}` | `/lt/vietoves`, `/lt/vietoves/{miestas}` |
| Technology & AI | `/en/technology` | `/lt/technologijos` |
| Materials & quality | `/en/materials` | `/lt/medziagos` |
| Projects / project | `/en/projects`, `/en/projects/{slug}` | `/lt/projektai`, `/lt/projektai/{slug}` |
| About | `/en/about` | `/lt/apie-mus` |
| Guides / guide | `/en/guides`, `/en/guides/{slug}` | `/lt/patarimai`, `/lt/patarimai/{slug}` |
| Cost estimator | `/en/cost-estimator` | `/lt/kainos-skaiciuokle` |
| FAQ | `/en/faq` | `/lt/duk` |
| Contact / quote | `/en/contact` | `/lt/kontaktai` |
| Careers (optional) | `/en/careers` | `/lt/karjera` |
| Privacy / Cookies / Terms | `/en/privacy`, `/en/cookies`, `/en/terms` | `/lt/privatumas`, `/lt/slapukai`, `/lt/salygos` |

Lithuanian slugs use plain ASCII (`senu-namu-renovacija`). Page titles and H1s use full Lithuanian characters.

---

## 6. Design system

### 6.1 Brand tokens

```css
:root {
  --c-steel:     #0F1B2D;  /* Midnight Steel: primary, dark backgrounds, text on light */
  --c-steel-2:   #1B2A40;  /* steel, darker face (isometric) */
  --c-steel-3:   #3A4E6B;  /* steel, top face (isometric) / muted UI on dark */
  --c-amber:     #E9A23B;  /* Baltic Amber: accent, CTAs, key block, couplers */
  --c-amber-hi:  #F5C26B;  /* amber, top face */
  --c-amber-lo:  #C9852A;  /* amber, shadow face */
  --c-lime:      #F5F2EC;  /* Limestone: light background, text on dark */
  --c-lime-2:    #E7E1D5;  /* limestone, borders and cards */
  --c-graphite:  #4A5566;  /* secondary text on light */
  --c-mist:      #A9B4C4;  /* secondary text on dark */
  --c-line:      #C9D2DE;  /* blueprint lines on dark (at 20–40% opacity) */
  --c-success:   #2F8F6B;  --c-error: #C2412D;
}
```

- **Amber is a fill and accent colour.** Never use it for body text on Limestone (contrast fails). Buttons: amber background, steel text.
- Dark sections (Steel) and light sections (Limestone) alternate along the build sequence, like day and night on site.

### 6.2 Typography

- **Display and wordmark:** Archivo, variable `wdth` 112–125 %, weight 600. Headings use `font-stretch: 112%`; the wordmark uses `125%` with letter-spacing `0.22em`.
- **Body:** Inter (400/500/600).
- **Technical labels** (stage tags, dimensions, data): JetBrains Mono, 500, uppercase, letter-spacing `0.08em`.
- All three support Lithuanian characters (ą č ę ė į š ų ū ž). Load them with `next/font` and `display: swap`, and subset to `latin` + `latin-ext`.
- Fluid scale (`clamp`): H1 44→80 px; H2 32→52 px; H3 22→28 px; body 17–18 px; small 14 px; line-height 1.5 for body, 1.05–1.15 for display.

### 6.3 Layout

- 12-column grid; max content width 1360 px; gutters 24 px (desktop) / 16 px (mobile).
- Spacing scale on a 4 px base (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- Radius: 4 px (inputs, tags), 10 px (cards). Shadows: hardly any. Use **isometric offset shadows** (a solid block offset down-right in `--c-steel-2` at 12 %) to suggest depth.
- **Blueprint motifs:**
  - a fine grid background (1 px lines, 24 px cells, 6–10 % opacity);
  - dimension lines with arrowheads and mono labels;
  - corner brackets on cards;
  - stage tags such as `STAGE 03 · STRUCTURE`.
  Use them sparingly; they are seasoning.

### 6.4 Logo (chosen: concept A, "Building Block T")

- **Symbol:** a letter **T built from five isometric blocks**. Three blocks form the bar, two the stem. The fifth bar block (front right) is **amber**: the block being set in place.
- **Wordmark:** `TILTAVA`, Archivo 125 % width, weight 600, letter-spacing 0.22em.
- Lockups: horizontal (header), stacked (footer, OG images), symbol only (favicon, app icon).
- The SVGs are in **Appendix A**. Build `<Logo variant="light|dark" layout="horizontal|stacked|symbol" />`.
- Rebuild the symbol in 3D as `<LogoBlocks />`: five unit cubes at (x, z) = (0,2), (1,2), (2,2) [amber], (1,1), (1,0), in an isometric camera. It is used in the hero assembly animation (§7.4).
- Favicon set (16/32/48 PNG, `icon.svg`, `apple-icon.png` 180 px) is generated from the symbol on a Steel rounded square.

### 6.5 Illustration and 3D style (no photos)

- **An "architectural model" look:** matte materials, soft single-direction light, contact shadows. The palette is Limestone (walls), Steel (structure and lines), Amber (accents and "active" elements), with glass in pale steel at 40 % opacity.
- **Isometric SVG kit** (`components/iso`) for icons, service cards and diagrams, so the 3D look is consistent without WebGL.
- Every visual gets meaningful `alt` text or `aria-hidden` if decorative. **Text is never baked into images.**

### 6.6 Components (minimum set)

Header (sticky, condenses on scroll), MobileNav (full-screen, staged menu), LanguageSwitch (`LT | EN`), Button (primary amber / secondary outline / ghost), Card (service, project, guide), StatBand, StageLabel, Accordion (FAQ), Tabs, Stepper (quote form), Field, Select, FileUpload, Breadcrumbs, Footer, ConsentBanner, LanguageSuggestBanner, BeforeAfter slider (render vs render), DataTable (comparisons), Callout, AuthorBox (E-E-A-T), TOC (guides).

---

## 7. The Construction Sequence: motion and 3D system

### 7.1 Concept

**Scrolling the site is watching a building go up.** Each major section is a stage of a real construction project. As a section enters the viewport:
1. the site is set out on a blueprint grid;
2. **scaffolding rises around the section** (standards, ledgers, braces, boards, amber couplers);
3. the content is **hoisted into place**;
4. the **scaffolding is struck** and comes down, leaving the finished section.

A fixed **Build Meter** tracks the whole page from **0 % (site survey) to 100 % (handover)**. Arriving at the contact section means the building is complete.

The message, without saying it in words: *this company plans everything, does everything from 0 to 100, and finishes cleanly.*

### 7.2 Stages (shared vocabulary)

| % | Stage EN | Stage LT | Typical section |
|---|---|---|---|
| 0 | Site survey | Tyrimai | Hero |
| 15 | Foundation | Pamatai | What we build (services) |
| 35 | Structure | Konstrukcijos | How we build (method) |
| 55 | Envelope | Atitvaros | Materials & quality |
| 70 | Systems | Inžinerinės sistemos | Technology & AI |
| 85 | Finishes | Apdaila | Projects, markets, guides |
| 100 | Handover | Perdavimas | Get a quote |

Inner pages use the same system with fewer stages: hero = 0 %, final CTA = 100 %.

### 7.3 Build Meter (`<BuildMeter />`)

- **Desktop (≥ 1024 px):** a slim vertical gauge fixed to the right edge.
  - Shows the current percentage in mono (`035 %`) and stage ticks with labels on hover or focus.
  - Its fill is a column of small stacked blocks that fill up in steel, with the active block in amber.
- **Mobile:** a 3 px progress bar under the header plus the current stage name.
- It is also **section navigation**: `<nav aria-label="Build stages">` containing real links to section anchors. Keyboard accessible.
- Progress = page scroll progress, mapped so that each stage tick lines up with the top of its section.

### 7.4 Hero: "Site survey, 0 %" (`<HeroSite />`)

- **Layout:**
  - Left column: the HTML text (eyebrow, H1, lead, two CTAs, trust line). This is the **LCP**: rendered on the server, visible immediately, never animated in a way that delays it.
  - Right two-thirds: the 3D canvas (on mobile it sits behind/below the text at lower intensity).
- **3D scene sequence** (auto-plays once, about 3.5 s, after the canvas is ready):
  1. An empty plot on a **survey grid**. A **laser-scan sweep** (a thin amber plane passing over) reveals a point cloud outlining a building.
  2. The **Tiltava logo blocks** (`<LogoBlocks />`) drop in one by one with a short settle bounce: four steel blocks, then the amber block clicks into place last.
  3. The scene idles: a slow camera orbit (±6°), subtle point-cloud shimmer. The mouse gives slight parallax (desktop only).
- **On scroll** (scrubbed over the first 100 vh): the point cloud turns into a **frame building** (columns and slabs as instanced meshes). This hands off to the Structure stage.
- **Fallback:** if WebGL is unavailable, the GPU tier is low, or reduced motion is on, show a static isometric SVG of the finished T-block on a survey grid.

### 7.5 `<BuildSection>`: the scaffold reveal (used by every major section)

```tsx
<BuildSection
  id="services" stage="foundation" percent={15}
  mode="once"          // "once" (default) | "scrub" (pinned storytelling)
  tone="light"         // "light" | "dark"
  density="normal"     // "light" | "normal" | "dense" (number of scaffold bays)
>
  {/* server-rendered content */}
</BuildSection>
```

**Rendering**
- Scaffolding is an absolutely positioned **SVG overlay** (`aria-hidden="true"`, `pointer-events: none`). It is generated procedurally from the section's size (ResizeObserver):
  - bays 120–160 px wide;
  - lifts 90–120 px high;
  - **standards** (verticals), **ledgers** (horizontals), **transoms**, **diagonal braces** every third bay, **boards** (light filled rectangles) on alternate lifts, **base plates**, **amber couplers** (2.5 px dots) at every joint.
- Line style: 1.5 px, `--c-line` on dark sections and `--c-graphite` at 50 % on light ones. Couplers are always amber.
- Keep it to ≤ 250 SVG elements per section. Above that, draw on a 2D canvas instead.

**Timeline** (GSAP; `mode="once"` plays when the section top reaches 80 % of the viewport; total ~1.6 s, shortened to 1.1 s on mobile)

| Phase | Time | What happens |
|---|---|---|
| A · Set-out | 0–0.25 s | Blueprint grid fades in (to 8 %); dimension lines draw across the section (DrawSVG); the stage label types in (`STAGE 01 · FOUNDATION · 15 %`) |
| B · Scaffold up | 0.15–0.75 s | Standards rise from base plates (stagger bottom-up, left-right); ledgers snap across; braces draw; boards slide in; couplers pop (scale 0→1) |
| C · Hoist | 0.55–1.15 s | Content blocks rise 24–40 px into place with a short settle (`power3.out` plus a 2 % overshoot), staggered heading → text → cards. A thin "crane cable" line can lead the main heading for the first 0.3 s |
| D · Strike | 1.05–1.6 s | Scaffolding comes down in reverse, faster (boards → braces → ledgers → standards drop and fade). It leaves only **corner brackets** and one **dimension line**, as permanent decoration |

**`mode="scrub"`:** the same phases are tied to scroll progress while the section is pinned. Use this only for storytelling sections (the Method).

**Content safety rules (must pass)**
- Content is in the DOM and **visible by default**. The pre-animation state is set only when `<html>` has the `js-motion` class, which is added before paint only if JavaScript runs **and** reduced motion is off.
- No text stays hidden for longer than **700 ms** after its section enters the viewport. If the user jumps (anchor link, keyboard focus, find-in-page), **skip to the final state immediately**.
- Animate only `transform`, `opacity` and SVG stroke properties. No layout-affecting animation, so there is no CLS.
- Kill ScrollTriggers on route change; refresh them on resize and after fonts load.

### 7.6 Structure stage: "How we build" (pinned, `mode="scrub"`)

- Pinned for about 300 vh on desktop (stacked cards on mobile, without pinning).
- **Left:** the six method steps (§8.2, section 3). The active step is highlighted and the Build Meter moves from 35 → 55 %.
- **Right:** `<MethodBuilding />` 3D scene. One building evolves through the steps:
  1. **Scan:** point cloud of the existing site.
  2. **Model:** a wireframe BIM model appears, with clash markers pulsing amber and then resolving.
  3. **Simulate:** a thermal colour wash (steel → amber gradient) over the envelope; small stress arrows on the structure.
  4. **Plan:** the building splits into a **4D sequence** (elements appear in construction order), with a Gantt-like bar strip underneath in HTML.
  5. **Build:** the real model assembles, with instanced 3D scaffolding around it.
  6. **Verify:** scaffolding retracts, windows light up, and an as-built tag hovers ("As-built record · 100 % documented").
- **Fallback:** six isometric SVG illustrations that crossfade.

### 7.7 Envelope stage: "Materials, layer by layer"

- `<WallAssembly />`: an interactive **exploded wall section**. It starts assembled; scrolling or dragging separates the layers (structure → insulation → air/vapour control → cladding → interior finish).
- Each layer has an HTML callout with its name and what it does (§8.2, section 4). Callouts use leader lines.
- Keyboard: Tab through the layers; each focused layer separates and shows its callout.
- **Fallback:** a static isometric SVG exploded view.

### 7.8 Systems stage: "Technology & AI"

- Steel (dark) section. Building services draw themselves through a section of the building as animated SVG paths: water (pale steel), air (mist), electrical (amber dashes).
- Where the paths meet, data nodes pulse once to represent the digital model and AI-assisted checks.
- The stat band counts up (respecting reduced motion).

### 7.9 Handover, 100 %

- The final CTA section is the finished building: the scaffold strike reveals a clean façade with lit windows (SVG/CSS).
- A small "keys" moment: the amber logo block lands, and the Build Meter shows **100 % · Handover**.
- The quote form starts right there (step 1 inline, §8.13).

### 7.10 Micro-interactions

- **Buttons:** on hover, a measuring-tape underline extends with tick marks; on press, a 1 px "settle".
- **Cards:** on hover, a 4 px isometric lift (the offset shadow grows); corner brackets snap in.
- **Links in body text:** an amber underline draws from left to right.
- **Number counters:** count up only once and only if motion is allowed.
- **Cursor:** none custom. Keep the native cursor (accessibility).

### 7.11 Quality tiers and fallbacks

| Tier | Detection | Behaviour |
|---|---|---|
| High | detect-gpu tier ≥ 2, desktop, no reduced motion | Full 3D, DPR up to 2, contact shadows, Lenis optional |
| Medium | tier 1, or mobile with a good GPU | 3D with DPR ≤ 1.5, fewer instances, no shadows, shorter sequences |
| Low / none | tier 0, no WebGL, Save-Data on, or reduced motion | No WebGL. Static isometric SVGs; scaffold reveal replaced by a 200 ms fade (or nothing with reduced motion) |

- Pause the render loop when the canvas is off-screen (`frameloop="demand"` plus IntersectionObserver). Dispose geometries on unmount.
- Load each 3D chunk with `next/dynamic` (`ssr: false`), after `requestIdleCallback` or when it comes into view.

---

## 8. Pages and content

Content files hold all copy. The copy below is **launch content**: use it as written, unless it contains `[CONFIRM]`. Expand it where the brief says so, following doc 06. Every page ends with the **Handover CTA** (§8.2, section 9) in a shortened form.

### 8.1 Global UI strings (`messages/en.json`, `messages/lt.json`)

| Key | EN | LT |
|---|---|---|
| nav.services | Services | Paslaugos |
| nav.projects | Projects | Projektai |
| nav.technology | Technology & AI | Technologijos ir DI |
| nav.materials | Materials | Medžiagos |
| nav.about | About | Apie mus |
| nav.guides | Guides | Patarimai |
| nav.contact | Contact | Kontaktai |
| cta.quote | Get a quote | Gauti pasiūlymą |
| cta.howWeBuild | See how we build | Kaip mes statome |
| cta.readMore | Read more | Skaityti daugiau |
| cta.allServices | All services | Visos paslaugos |
| cta.allGuides | All guides | Visi patarimai |
| cta.viewProject | View project | Žiūrėti projektą |
| lang.suggestToEn | This page is in Lithuanian. Switch to English? | — |
| lang.suggestToLt | — | Atrodo, kad jums patogiau lietuviškai. Pereiti į lietuvių kalbą? |
| lang.switch | Switch | Pereiti |
| lang.stay | Stay | Likti |
| meter.label | Build progress | Statybos eiga |
| footer.tagline | Smarter by design. Stronger by craft. | Išmaniau suprojektuota. Tvirčiau pastatyta. |
| footer.rights | © {year} Tiltava. All rights reserved. | © {year} Tiltava. Visos teisės saugomos. |
| footer.privacy / cookies / terms | Privacy policy / Cookie policy / Terms | Privatumo politika / Slapukų politika / Sąlygos |
| consent.text | We use essential cookies to run this site. With your permission, we also use analytics cookies to improve it. | Naudojame būtinuosius slapukus, kad svetainė veiktų. Gavę jūsų sutikimą, naudosime ir analitinius slapukus svetainei tobulinti. |
| consent.accept / reject / settings | Accept all / Reject / Settings | Sutinku / Atmesti / Nustatymai |
| 404.title | This page isn't built yet. | Šis puslapis dar nepastatytas. |
| 404.body | The address may have changed. Start from the home page or ask us directly. | Adresas galėjo pasikeisti. Grįžkite į pradžią arba parašykite mums. |
| breadcrumbs.home | Home | Pradžia |
| article.updated | Updated | Atnaujinta |
| article.reviewedBy | Reviewed by | Peržiūrėjo |

### 8.2 Home (`/lt`, `/en`)

**Meta**
- **EN title:** Tiltava | Construction & Renovation, Vancouver · Toronto · Lithuania
- **EN description:** Residential and commercial construction and renovation in Greater Vancouver, Greater Toronto and Lithuania. Planned digitally, approved by engineers, built by experienced crews.
- **LT title:** Tiltava | Statybos ir renovacijos įmonė Lietuvoje
- **LT description:** Namų statyba iki rakto, senų namų renovacija ir komercinė statyba. Projektus planuojame skaitmeniškai, sprendimus tvirtina inžinieriai, stato patyrę meistrai.

**1 · Hero (0 % · Site survey)**

| | EN | LT |
|---|---|---|
| Eyebrow | Construction · Renovation · Canada & Lithuania | Statyba · Renovacija · Lietuva ir Kanada |
| **H1** | Construction and renovation, from first scan to final key | Statyba ir renovacija – nuo pirmojo matavimo iki rakto |
| Lead | Residential and commercial projects in Greater Vancouver, Greater Toronto and Lithuania. Every project is built digitally first, approved by engineers and delivered by experienced crews. | Gyvenamieji ir komerciniai projektai Lietuvoje ir Kanadoje. Kiekvieną projektą pirmiausia sukuriame skaitmeniškai, sprendimus tvirtina inžinieriai, o statome su patyrusiais meistrais. |
| CTAs | Get a quote · See how we build | Gauti pasiūlymą · Kaip mes statome |
| Trust line | 25+ years in Canada · 10+ years in Lithuania · [CONFIRM: projects delivered] | 25+ metai Kanadoje · 10+ metų Lietuvoje · [PATVIRTINTI: įgyvendintų projektų skaičius] |

**2 · What we build (15 % · Foundation)**

- **H2.** EN: What we build. LT: Ką statome.
- **Intro.** EN: One team for the whole job, from the foundation to the final finishes, on homes, apartments and commercial buildings. LT: Viena komanda visam darbui – nuo pamatų iki apdailos: namams, butams ir komerciniams pastatams.
- **Four cards** (isometric icon + text + link):

| Card | EN | LT |
|---|---|---|
| 1 | **New construction**: Houses and buildings from the ground up, in frame, masonry, ICF or timber, designed to current energy standards. | **Nauja statyba**: Namai ir pastatai nuo pamatų: karkasiniai, mūriniai ar mediniai, suprojektuoti pagal galiojančius energinio naudingumo reikalavimus. |
| 2 | **Renovation of older buildings**: We survey, diagnose and rebuild structure, moisture protection, insulation and systems, keeping the character worth keeping. | **Senų pastatų renovacija**: Ištiriame, įvertiname ir atnaujiname konstrukcijas, apsaugą nuo drėgmės, šiltinimą bei inžinerines sistemas, išsaugodami vertingą pastato charakterį. |
| 3 | **Home renovation & additions**: Kitchens, bathrooms, basements, extensions and new storeys, managed as one project. | **Namų ir butų renovacija**: Virtuvės, vonios, priestatai, mansardos ir remontas iki rakto – vienas projektas, viena atsakomybė. |
| 4 | **Commercial & industrial**: General contracting, design-build and fit-outs for offices, retail, warehouses and multi-family buildings. | **Komercinė ir pramoninė statyba**: Generalinė ranga, projektavimas ir statyba, patalpų įrengimas biurams, prekybai, sandėliams ir daugiabučiams. |

**3 · How we build (35 % · Structure; pinned, see §7.6)**

- **H2.** EN: How we build: six stages, one model. LT: Kaip statome: šeši etapai, vienas modelis.
- **Intro.** EN: Before anything happens on site, your project already exists as a digital model. That is where we find problems, compare options and fix the plan. LT: Dar prieš pradedant darbus vietoje, jūsų projektas jau egzistuoja kaip skaitmeninis modelis. Jame randame problemas, palyginame sprendimus ir patvirtiname planą.

| Step | EN | LT |
|---|---|---|
| 01 · Scan / Skenuojame | We measure the existing building or site with 3D scanning, so every decision starts from accurate data, not guesswork. | 3D skenavimu išmatuojame esamą pastatą ar sklypą, kad kiekvienas sprendimas prasidėtų nuo tikslių duomenų, o ne spėlionių. |
| 02 · Model / Modeliuojame | We build a digital model of the project (BIM) and compare design options before work begins. | Sukuriame skaitmeninį projekto modelį (BIM) ir palyginame sprendimų variantus dar prieš pradedant darbus. |
| 03 · Simulate / Simuliuojame | We test energy performance, structure and materials against the codes that apply: A++ in Lithuania, Step Code in British Columbia. | Patikriname energinį naudingumą, konstrukcijas ir medžiagas pagal taikomus reikalavimus – A++ klasę Lietuvoje ar Step Code Britų Kolumbijoje. |
| 04 · Plan / Planuojame | AI-assisted tools produce quantities, cost estimates and schedules. Our engineers check and approve every decision. | DI įrankiai padeda apskaičiuoti kiekius, sąmatą ir darbų grafiką, o inžinieriai kiekvieną sprendimą patikrina ir patvirtina. |
| 05 · Build / Statome | Crews build to the approved model, and progress is checked against the plan with documented quality inspections. | Meistrai stato pagal patvirtintą modelį, o darbų eiga lyginama su planu ir fiksuojama kokybės patikrose. |
| 06 · Verify / Tikriname | You receive the building with as-built records, warranties and a maintenance plan. | Perduodame pastatą su išpildomąja dokumentacija, garantijomis ir priežiūros planu. |

`[CONFIRM: each method step (3D scanning, BIM, simulation tools) is offered as described]`

**4 · Materials, layer by layer (55 % · Envelope; see §7.7)**

- **H2.** EN: Quality is decided in the layers you never see. LT: Kokybę lemia sluoksniai, kurių nematote.
- **Body.**
  - EN: We specify every layer by performance (thermal resistance, moisture, fire and acoustics) and source materials from European and North American manufacturers we work with. Then we check the work: airtightness testing, moisture readings and photo-documented inspections at every stage.
  - LT: Kiekvieną sluoksnį parenkame pagal savybes – šiluminę varžą, atsparumą drėgmei, ugniai ir triukšmui – iš Europos ir Šiaurės Amerikos gamintojų, su kuriais dirbame. Tada tikriname darbą: sandarumo testai, drėgmės matavimai ir kiekvieno etapo patikros su fotofiksacija.
- **Layer callouts:**

| Layer | EN | LT |
|---|---|---|
| Structure / Konstrukcija | Carries the loads; sized and checked by engineers. | Laiko apkrovas; ją apskaičiuoja ir patikrina inžinieriai. |
| Insulation / Šiltinimas | Keeps heat where it belongs; thickness set by energy modelling. | Išlaiko šilumą; storis parenkamas pagal energinį modeliavimą. |
| Air & vapour control / Vėjo ir garo izoliacija | Stops drafts and hidden condensation, the main cause of damage in older houses. | Sustabdo skersvėjus ir paslėptą kondensatą – dažniausią senų namų pažeidimų priežastį. |
| Cladding / Fasado apdaila | Protects the building and defines how it looks for decades. | Apsaugo pastatą ir lemia jo išvaizdą dešimtmečiams. |
| Interior finish / Vidaus apdaila | Where precision becomes visible: lines, joints, details. | Čia tikslumas tampa matomas: linijos, sujungimai, detalės. |

- CTA link. EN: Materials & quality →. LT: Medžiagos ir kokybė →
- `[CONFIRM: airtightness testing and supplier relationships as described]`

**5 · Technology & AI (70 % · Systems; see §7.8)**

- **H2.** EN: AI-assisted. Engineer-approved. LT: Padeda DI. Tvirtina inžinieriai.
- **Body.**
  - EN: We use AI tools to compare more options, calculate quantities and costs, and plan schedules earlier and more accurately. Every result is checked and signed off by our engineers, so you get the speed of the software and the judgement of people who build.
  - LT: Dirbtinio intelekto įrankiais palyginame daugiau sprendimų, anksčiau ir tiksliau apskaičiuojame kiekius, kainą ir darbų grafiką. Kiekvieną rezultatą patikrina ir patvirtina mūsų inžinieriai – taip gaunate ir technologijų spartą, ir statybininkų patirtį.
- **Stat band** (real numbers only):

| EN | LT |
|---|---|
| 25+ years building in Canada | 25+ metai statybose Kanadoje |
| 10+ years in Lithuania | 10+ metų Lietuvoje |
| [CONFIRM] projects delivered | [PATVIRTINTI] įgyvendintų projektų |
| 3 regions · 2 countries | 3 regionai · 2 šalys |

- CTA. EN: Explore our technology →. LT: Daugiau apie technologijas →

**6 · Where we build (85 % · Finishes)**

- **H2.** EN: Where we build. LT: Kur statome.
- Three region tiles (isometric skyline illustrations, no photos):
  - **Greater Vancouver**
    - EN: Custom homes, character-home renovation, laneway houses, multiplexes and commercial work. Designed to the BC Energy and Zero Carbon Step Codes.
    - LT: Individualūs namai, istorinių namų renovacija, „laneway“ namai, multipleksai ir komercinė statyba pagal Britų Kolumbijos energinio naudingumo reikalavimus.
  - **Greater Toronto**
    - EN: Century-home renovation, additions, basement underpinning, garden and laneway suites, and commercial fit-outs.
    - LT: Šimtamečių namų renovacija, priestatai, rūsių gilinimas ir pamatų stiprinimas, kiemo namai ir komercinių patalpų įrengimas.
  - **Lithuania**
    - EN: Turnkey homes, renovation of older houses, apartment renovation, A++ new builds and apartment-building modernisation.
    - LT: Namų statyba iki rakto, senų namų renovacija, butų remontas, A++ klasės statyba ir daugiabučių modernizavimas.
  - `[CONFIRM: cities served in Lithuania]`

**7 · Projects (85 % · Finishes)**

- **H2.** EN: Projects, shown in 3D. LT: Projektai – 3D formatu.
- **Intro.** EN: Every project is presented as a 3D reconstruction with the numbers that matter: size, duration and energy result. LT: Kiekvienas projektas – 3D rekonstrukcija su svarbiausiais skaičiais: plotu, trukme ir energiniu rezultatu.
- Shows 3 featured projects. **Hide this section until real projects exist** (feature flag).

**8 · Guides (85 % · Finishes)**

- **H2.** EN: Straight answers before you build. LT: Aiškūs atsakymai prieš statybas.
- Latest 3 guides in the page's language.

**FAQ** (rendered before the final CTA; FAQPage schema)

| Q | EN answer | LT |
|---|---|---|
| Do you work on residential and commercial projects? / Ar dirbate su gyvenamaisiais ir komerciniais projektais? | Yes. We build and renovate homes and apartments, and deliver commercial and industrial projects, from fit-outs to new buildings, in Greater Vancouver, Greater Toronto and Lithuania. | Taip. Statome ir renovuojame namus bei butus, įgyvendiname komercinius ir pramoninius projektus – nuo patalpų įrengimo iki naujų pastatų – Lietuvoje ir Kanadoje (Vankuverio bei Toronto regionuose). |
| Can you renovate an old house without losing its character? / Ar galite renovuoti seną namą neprarasdami jo charakterio? | Yes. We start by surveying the structure, moisture and building services, then plan what to keep, repair or replace. Heritage rules are checked before design begins. | Taip. Pradedame nuo konstrukcijų, drėgmės ir inžinerinių sistemų tyrimo, tada suplanuojame, ką išsaugoti, sutvarkyti ar pakeisti. Paveldo reikalavimus įvertiname prieš pradėdami projektuoti. |
| How do you estimate the cost before work starts? / Kaip įvertinate kainą prieš pradedant darbus? | We build a digital model of the project, calculate quantities from it, and price materials and labour. You get a cost range early and a detailed estimate once the design is fixed. | Sukuriame skaitmeninį projekto modelį, pagal jį apskaičiuojame kiekius ir įvertiname medžiagas bei darbus. Pradžioje pateikiame kainos intervalą, o patvirtinus projektą – detalią sąmatą. |
| Does AI replace your engineers? / Ar DI pakeičia inžinierius? | No. AI helps us analyse options and plan faster. Qualified engineers review and approve every design decision, and permits and inspections follow the normal process. | Ne. DI padeda greičiau analizuoti sprendimus ir planuoti, tačiau kiekvieną projektinį sprendimą tikrina ir tvirtina kvalifikuoti inžinieriai, o leidimai ir patikros vyksta įprasta tvarka. |
| Which areas do you serve? / Kuriuose regionuose dirbate? | Greater Vancouver and Greater Toronto in Canada, and [CONFIRM: cities] in Lithuania. | Lietuvoje – [PATVIRTINTI: miestai], Kanadoje – Vankuverio ir Toronto regionuose. |

**9 · Handover CTA (100 % · Handover; see §7.9)**

- **H2.** EN: Your project, from 0 to 100. LT: Jūsų projektas – nuo 0 iki 100.
- **Body.**
  - EN: Tell us what you want to build or renovate. We'll come back with the next steps, an honest cost range and a plan.
  - LT: Papasakokite, ką norite statyti ar atnaujinti. Atsakysime su tolesniais žingsniais, realistišku kainos intervalu ir planu.
- Inline form step 1 (project type) → continues on the Contact page with the selection kept.

### 8.3 Services hub (`/en/services`, `/lt/paslaugos`)

- **H1.** EN: Construction & renovation services. LT: Statybos ir renovacijos paslaugos.
- **Lead (direct answer).**
  - EN: Tiltava handles new construction, renovation of older and newer buildings, additions, envelopes, energy upgrades and commercial projects, all planned digitally and delivered by one accountable team.
  - LT: Tiltava atlieka naują statybą, senų ir naujesnių pastatų renovaciją, priestatų statybą, fasadų ir stogų darbus, energinio efektyvumo didinimą bei komercinius projektus – viską suplanuojame skaitmeniškai ir įgyvendiname viena atsakinga komanda.
- Layout: filter tabs (Residential / Commercial / Renovation / New build; LT: Gyvenamieji / Komerciniai / Renovacija / Nauja statyba), plus a market filter (Canada / Lithuania). Each service is a card with an isometric icon, a one-line description and a link.

### 8.4 Service pages: catalogue and template

**Template** (every service page; 1,000–1,800 words; MDX):
1. **H1** + **direct-answer lead** (2–3 sentences answering "what is it / what does it cost / how long", using ranges only with `[CONFIRM]` or a source).
2. What's included (bullets).
3. How we deliver it: the 6-step method applied to this service, linking to the Technology page. Keep it short; don't repeat the AI story.
4. Typical cost and timeline: a ranges table **with an "updated" date and source**, or `[CONFIRM]`.
5. Options compared (a table), e.g. materials or systems.
6. Rules and permits in this market (BC / Ontario / Lithuania).
7. Related projects (only when real ones exist).
8. **FAQ** (5–8 questions, FAQPage schema).
9. CTA (Handover).

**Catalogue** (markets: CA = Canada, LT = Lithuania). Build all of these. Expand each page from the brief, following the template and doc 02.

| # | EN slug · H1 | LT slug · H1 | Markets |
|---|---|---|---|
| 1 | `new-homes` · Custom home building, turnkey | `namu-statyba-iki-rakto` · Individualių namų statyba iki rakto | CA, LT |
| 2 | `old-house-renovation` · Renovation of older houses | `senu-namu-renovacija` · Senų namų renovacija ir rekonstrukcija | CA, LT |
| 3 | `heritage-homes` · Character & century home renovation | `paveldo-pastatu-restauravimas` · Istorinių pastatų restauravimas | CA, LT |
| 4 | `whole-home-renovation` · Whole-home renovation | `kapitalinis-namo-remontas` · Kapitalinis namo remontas | CA, LT |
| 5 | `apartment-renovation` · Apartment & condo renovation | `butu-remontas-iki-rakto` · Butų remontas iki rakto | CA, LT |
| 6 | `home-additions` · Home additions & second storeys | `priestatai-ir-mansardos` · Priestatų statyba ir mansardų įrengimas | CA, LT |
| 7 | `basement-underpinning` · Basement underpinning & waterproofing | `pamatu-stiprinimas-ir-hidroizoliacija` · Pamatų stiprinimas ir rūsių hidroizoliacija | CA, LT |
| 8 | `laneway-garden-suites` · Laneway houses & garden suites | — | CA |
| 9 | `multiplex` · Multiplex design & construction | — | CA |
| 10 | `kitchens-bathrooms` · Kitchen & bathroom renovation | `virtuves-ir-vonios-remontas` · Virtuvės ir vonios kambario remontas | CA, LT |
| 11 | `roofing` · Roofing & roof renovation | `stogu-dengimas` · Stogų dengimas ir renovacija | CA, LT |
| 12 | `facades-insulation` · Façade insulation & cladding | `fasadu-siltinimas` · Fasadų šiltinimas ir apdaila | CA, LT |
| 13 | `windows-doors` · Window & door replacement | `langu-ir-duru-keitimas` · Langų ir durų keitimas | CA, LT |
| 14 | `foundations` · Foundations | `pamatu-irengimas` · Pamatų įrengimas | CA, LT |
| 15 | `interior-finishing` · Interior finishing | `vidaus-apdaila` · Vidaus apdailos darbai | CA, LT |
| 16 | `energy-retrofits` · Energy retrofits: heat pumps, ventilation, solar | `energinis-efektyvumas` · Energinis efektyvumas: šilumos siurbliai, rekuperacija, saulės elektrinės | CA, LT |
| 17 | `apartment-building-modernisation` · Apartment-building modernisation | `daugiabuciu-renovacija` · Daugiabučių namų atnaujinimas (modernizavimas) | LT |
| 18 | `general-contracting` · General contracting | `generaline-ranga` · Generalinė ranga | CA, LT |
| 19 | `design-build` · Design-build | `projektavimas-ir-statyba` · Projektavimas ir statyba | CA, LT |
| 20 | `construction-management` · Construction management | `statybos-valdymas` · Statybos valdymas | CA, LT |
| 21 | `pre-construction` · Pre-construction: estimating & planning | `samatos-ir-planavimas` · Sąmatos ir statybos planavimas | CA, LT |
| 22 | `commercial-fit-outs` · Commercial fit-outs & tenant improvements | `komerciniu-patalpu-irengimas` · Komercinių patalpų įrengimas | CA, LT |
| 23 | `industrial-warehouses` · Warehouses & industrial buildings | `sandeliu-ir-pramoniniu-pastatu-statyba` · Sandėlių ir pramoninių pastatų statyba | CA, LT |
| 24 | `multi-family` · Multi-family residential construction | `daugiabuciu-statyba` · Daugiabučių statyba | CA, LT |

**Meta patterns**
- EN title: `{Service} in {Vancouver/Toronto/Canada} | Tiltava`
- LT title: `{Paslauga} {Vilniuje / Lietuvoje} | Tiltava`
- Descriptions are written per page; include the main benefit and the region.

**Priority depth at launch** (fully written, 1,500+ words, at least 6 FAQs):
- **EN:** #2 old-house renovation, #7 basement underpinning (Toronto), #8 laneway/garden suites, #1 new homes, #22 commercial fit-outs.
- **LT:** #1 namų statyba iki rakto, #2 senų namų renovacija, #5 butų remontas iki rakto, #12 fasadų šiltinimas, #17 daugiabučių renovacija.
- The rest: 900+ words at launch.

**Service × city pages:**
- Generate them only for these cities: Vancouver, North Vancouver, West Vancouver, Burnaby, Surrey; Toronto, Mississauga, Oakville; Vilnius, Kaunas, Klaipėda. `[CONFIRM: final city list]`
- Generate them only for these services: #1, #2, #5, #6, #7 (CA), #8 (CA), #12, #18, #22.
- Each page needs **≥ 40 % unique content**: local housing stock, local rules, local FAQ and local projects. If that isn't possible, don't generate the page.

### 8.5 Locations (`/en/locations/{city}`, `/lt/vietoves/{miestas}`)

Hub pages: **Greater Vancouver**, **Greater Toronto**, **Lithuania** (with Vilnius, Kaunas, Klaipėda as children). Each page has:
- H1 + direct answer (what Tiltava does in this area);
- the services available;
- local rules (Step Code / Ontario Building Code / A++ and statybos leidimai);
- an office card (address, phone, opening hours; `[CONFIRM]`) and a map rendered as an **SVG illustration**, not an embedded map (privacy, performance);
- local FAQ;
- LocalBusiness (GeneralContractor) schema.

### 8.6 Technology & AI (`/en/technology`, `/lt/technologijos`)

**Meta**
- **EN:** title "Construction Technology & AI | How Tiltava Plans and Builds"; description "3D scanning, BIM, simulation and AI-assisted estimating and scheduling, with every decision approved by engineers. See how Tiltava plans projects before work starts."
- **LT:** title "Statybos technologijos ir DI | Kaip planuojame ir statome"; description "3D skenavimas, BIM, simuliacijos ir DI pagalba sąmatai bei grafikui – kiekvieną sprendimą tvirtina inžinieriai. Sužinokite, kaip planuojame projektus prieš statybas."

**H1**
- EN: Construction technology & AI: how we plan and build
- LT: Statybos technologijos ir DI: kaip planuojame ir statome

**Lead (direct answer)**
- EN: Tiltava plans every project digitally before work starts on site. We scan existing conditions, build a 3D model, simulate performance and use AI-assisted tools to estimate and schedule. Then our engineers approve each decision, and our crews build to the approved model.
- LT: Kiekvieną projektą pirmiausia suplanuojame skaitmeniškai. Išmatuojame esamą būklę, sukuriame 3D modelį, simuliuojame pastato savybes ir pasitelkiame DI įrankius sąmatai bei grafikui. Tada kiekvieną sprendimą tvirtina inžinieriai, o meistrai stato pagal patvirtintą modelį.

**Section: The method.** The six steps from §8.2, each expanded with a "What you get" line:

| Step | What you get (EN) | Ką gaunate (LT) |
|---|---|---|
| Scan | Accurate measured drawings and a 3D record of the existing building | Tikslius matavimų brėžinius ir esamo pastato 3D įrašą |
| Model | A 3D model you can walk through and options compared side by side | 3D modelį, kurį galite apžiūrėti, ir palygintus sprendimų variantus |
| Simulate | An energy and comfort forecast and a material comparison | Energinio naudingumo ir komforto prognozę bei medžiagų palyginimą |
| Plan | A cost range, then a detailed estimate and a stage-by-stage schedule | Kainos intervalą, vėliau detalią sąmatą ir etapų grafiką |
| Build | Progress updates against the plan and inspection records | Darbų eigos ataskaitas pagal planą ir patikrų įrašus |
| Verify | An as-built documentation package, warranties and a maintenance plan | Išpildomosios dokumentacijos paketą, garantijas ir priežiūros planą |

**Section: What AI does, and what it doesn't**

| | EN | LT |
|---|---|---|
| Does | Compares design options quickly; calculates quantities and cost ranges from the model; flags clashes and schedule risks early; organises inspection records | Greitai palygina sprendimų variantus; pagal modelį apskaičiuoja kiekius ir kainų intervalus; anksti pastebi susikirtimus ir grafiko rizikas; tvarko patikrų įrašus |
| Doesn't | Approve structural design; replace permits, inspections or site supervision; guess. Every output is checked against drawings, codes and site reality | Netvirtina konstrukcinių sprendimų; nepakeičia leidimų, patikrų ir statybos priežiūros; nespėlioja – kiekvienas rezultatas tikrinamas pagal brėžinius, normas ir realią situaciją |

**Section: Standards we design to.**
- A++ (nearly zero-energy buildings, Lithuania)
- BC Energy Step Code and Zero Carbon Step Code
- Ontario Building Code
- Passive House principles `[CONFIRM: certifications held]`

**Section: Your data.** EN: Drawings, scans and personal data are stored securely and used only for your project. LT: Brėžiniai, skenavimo duomenys ir asmens duomenys saugomi saugiai ir naudojami tik jūsų projektui. `[CONFIRM: storage location; whether any client data is processed by third-party AI services and under what terms]`

**FAQ**

| Q (EN / LT) | A (EN) | A (LT) |
|---|---|---|
| What is BIM, and why does it matter for my project? / Kas yra BIM ir kodėl jis svarbus mano projektui? | BIM is a shared 3D model that holds every element of the building with its dimensions and properties. It lets us find conflicts and calculate quantities before construction, which means fewer changes on site. | BIM – tai bendras 3D modelis, kuriame yra visi pastato elementai su jų matmenimis ir savybėmis. Jis leidžia rasti neatitikimus ir apskaičiuoti kiekius dar prieš statybas, todėl statybvietėje pakeitimų būna mažiau. |
| Will I see my project before it's built? / Ar pamatysiu savo projektą prieš statybas? | Yes. You review the 3D model and the options before anything is ordered or built. | Taip. 3D modelį ir sprendimų variantus peržiūrite dar prieš užsakant medžiagas ar pradedant darbus. |
| Do you scan existing buildings? / Ar skenuojate esamus pastatus? | Yes, for renovations and additions. Accurate measurements are especially important in older houses, where walls are rarely straight. `[CONFIRM]` | Taip, renovacijos ir priestatų projektams. Tikslūs matavimai ypač svarbūs seniems namams, kuriuose sienos retai būna tiesios. `[PATVIRTINTI]` |
| What happens to my data? / Kas nutinka su mano duomenimis? | It is used only for your project and handled under GDPR (EU) and PIPEDA (Canada). See our privacy policy. | Duomenys naudojami tik jūsų projektui ir tvarkomi pagal BDAR (ES) bei PIPEDA (Kanada). Daugiau – privatumo politikoje. |

Schema: HowTo (the method), FAQPage, BreadcrumbList.

### 8.7 Materials & quality (`/en/materials`, `/lt/medziagos`)

- **H1.** EN: Materials & quality control. LT: Medžiagos ir kokybės kontrolė.
- **Lead.**
  - EN: We choose materials by performance and durability, not by catalogue, and verify the work at every stage with tests and documented inspections.
  - LT: Medžiagas renkamės pagal savybes ir ilgaamžiškumą, o ne pagal katalogą, ir kiekviename etape tikriname darbą testais bei dokumentuotomis patikromis.
- **Sections:**
  - the interactive WallAssembly;
  - material categories (windows, insulation, membranes, roofing, cladding, tile and stone, fixtures, HVAC), each with what we look for (U-value, fire class, warranty, origin);
  - partner manufacturers (logos only with permission: `[CONFIRM: approved list]`);
  - the quality checklist by stage (from the 6 steps);
  - warranties `[CONFIRM]`;
  - FAQ.

### 8.8 Projects (`/en/projects`, `/lt/projektai`)

- **Do not publish fictional projects.** Build the template and the listing; seed only `content/_examples` (excluded from production).
- **Project page:**
  - H1 (type + city)
  - data card: type, city, size (m² / sq ft), duration, year, energy result, services
  - the "0 → 100" timeline of stages
  - a 3D model (GLB) or isometric illustration
  - a before/after render slider
  - the challenge / solution / result
  - "What the digital process changed" (real numbers only)
  - a client quote (real only)
  - related services
- **Schema:** CreativeWork / Article with `about` → Service, plus BreadcrumbList.

### 8.9 About (`/en/about`, `/lt/apie-mus`)

- **H1.** EN: About Tiltava. LT: Apie Tiltava.
- **Lead.**
  - EN: Tiltava is a design-and-build construction company working in Canada and Lithuania. Over 25 years in Canada and 10 in Lithuania, our team has built and renovated homes, apartments and commercial buildings, and has learned that good buildings come from good planning and careful hands.
  - LT: Tiltava – projektavimo ir statybos įmonė, dirbanti Lietuvoje ir Kanadoje. Per daugiau nei 25 metus Kanadoje ir 10 metų Lietuvoje statėme ir renovavome namus, butus bei komercinius pastatus ir įsitikinome, kad geri pastatai gimsta iš gero planavimo ir kruopštaus darbo.
- `[CONFIRM: "design-and-build" describes the business accurately]`
- **Values (4 cards):**

| EN | LT |
|---|---|
| **Precision**: Measure twice, model once, build right. | **Tikslumas**: Du kartus išmatuok, vieną kartą sumodeliuok, pastatyk teisingai. |
| **Accountability**: One team responsible from the first scan to handover. | **Atsakomybė**: Viena komanda atsako nuo pirmojo matavimo iki perdavimo. |
| **Craft**: Experienced trades who take pride in the details. | **Meistrystė**: Patyrę meistrai, kuriems svarbi kiekviena detalė. |
| **Transparency**: Clear estimates, clear schedules, no surprises hidden in the walls. | **Skaidrumas**: Aiški sąmata, aiškus grafikas ir jokių staigmenų sienose. |

- **Two markets, one standard.**
  - EN: The same planning process, quality checklists and documentation in Vancouver, Toronto and Lithuania, adapted to each market's codes.
  - LT: Tas pats planavimo procesas, kokybės patikros ir dokumentacija Vankuveryje, Toronte ir Lietuvoje, pritaikyti kiekvienos rinkos reikalavimams.
- **Team** (names, roles, credentials, isometric avatars: `[CONFIRM]`); credentials and memberships `[CONFIRM]`; a timeline with years `[CONFIRM]`.
- **Schema:** Organization, AboutPage.

### 8.10 Guides (`/en/guides`, `/lt/patarimai`)

- **Guide template:**
  1. H1
  2. a direct-answer box (2–3 sentences)
  3. a table of contents
  4. body with question-style H2s, comparison tables and steps
  5. FAQ
  6. AuthorBox (name, role, credentials)
  7. "Reviewed by"
  8. "Updated" date
  9. sources
  10. related services
  11. CTA
- **Schema:** Article + FAQPage + BreadcrumbList.
- Front matter: `draft: true` keeps a guide out of the sitemap and adds `noindex`. **Every guide with prices or regulations stays a draft until a human has checked it.**
- **Launch set** (draft all of them, with sources and `[CONFIRM]` for figures):
  - **EN:**
    1. How much does a home renovation cost in Vancouver and Toronto?
    2. Renovate or rebuild an old house? A decision framework
    3. Basement underpinning in Toronto: cost, process, timeline
    4. Laneway houses in Vancouver: rules, cost, timeline
    5. BC Energy Step Code explained for homeowners
    6. How digital modelling and AI change renovation planning, and their limits
  - **LT:**
    1. Kiek kainuoja namo statyba? Kaina už m²
    2. Karkasinis ar mūrinis namas: ką rinktis?
    3. A++ klasės namas: reikalavimai ir kaip juos pasiekti
    4. Seno namo renovacija: nuo ko pradėti?
    5. Fasado šiltinimas: putplastis ar akmens vata?
    6. Daugiabučio renovacija: parama ir eiga
- The full backlog is in doc 02 §6.

### 8.11 Cost estimator (`/en/cost-estimator`, `/lt/kainos-skaiciuokle`)

- **H1.** EN: Construction & renovation cost estimator. LT: Statybos ir renovacijos kainos skaičiuoklė.
- **Inputs:** market (Canada / Lithuania) → project type → area (m² or sq ft, auto-converted) → quality tier (Standard / Premium / High-performance; LT: Standartinė / Aukštesnės klasės / Didelio energinio naudingumo) → region.
- **Output:** a range (low–high) in CAD or EUR, with a breakdown by stage (foundation, structure, envelope, systems, finishes). It is shown as the building filling up from 0 to 100.
- Rates come from `content/estimator/{ca,lt}.json` (`[CONFIRM: all rates]`).
- **Disclaimer.** EN: This is an indicative range, not a quote. LT: Tai preliminarus intervalas, o ne pasiūlymas.
- Ends with "Get an exact quote" (prefilled form).
- **Behind a feature flag until the client provides rates.**

### 8.12 FAQ page (`/en/faq`, `/lt/duk`)

- Questions grouped by: Getting started, Costs, Process & technology, Renovation of older buildings, Commercial, Warranty & aftercare.
- Use the FAQs from all pages plus:
  - EN: "Do you handle permits?" LT: "Ar tvarkote leidimus?"
  - EN: "How long does a typical project take?" LT: "Kiek trunka tipinis projektas?"
  - EN: "Can I live in the house during renovation?" LT: "Ar galiu gyventi name renovacijos metu?"
  - EN: "What warranty do you give?" LT: "Kokią garantiją suteikiate?" `[CONFIRM]`
- FAQPage schema.

### 8.13 Contact / Get a quote (`/en/contact`, `/lt/kontaktai`)

- **H1.** EN: Get a quote. LT: Gauti pasiūlymą.
- **Lead.**
  - EN: Tell us about your project. We reply within [CONFIRM] business days with next steps and, where possible, an early cost range.
  - LT: Papasakokite apie savo projektą. Atsakysime per [PATVIRTINTI] d. d. su tolesniais žingsniais ir, jei įmanoma, preliminariu kainos intervalu.
- **Multi-step form** (Stepper; each step is its own `<fieldset>` with a `<legend>`; progress shown as building stages 0 → 100):

| Step | Fields EN | Fields LT |
|---|---|---|
| 1 · Project | Project type: New build · Renovation of an older building · Home/apartment renovation · Addition or new storey · Roof & façade · Energy upgrade · Commercial fit-out · Industrial building · Other | Projekto tipas: Nauja statyba · Seno pastato renovacija · Namo / buto remontas · Priestatas ar antras aukštas · Stogas ir fasadas · Energinis efektyvumas · Komercinės patalpos · Pramoninis pastatas · Kita |
| 2 · Location | Country (Canada / Lithuania) · City · Property type (house, apartment, commercial, industrial, land) | Šalis (Lietuva / Kanada) · Miestas · Objekto tipas (namas, butas, komercinis, pramoninis, sklypas) |
| 3 · Scope | Approx. area · Budget range (CAD or EUR depending on country) · Preferred start (ASAP / 1–3 months / 3–6 months / later) | Apytikslis plotas · Biudžeto intervalas (EUR arba CAD pagal šalį) · Pageidaujama pradžia (kuo greičiau / per 1–3 mėn. / per 3–6 mėn. / vėliau) |
| 4 · Details | Short description · Attach files (plans, drawings, photos of the current state; max 5 files, 20 MB total) | Trumpai apie projektą · Pridėti failų (planai, brėžiniai, esamos būklės nuotraukos; iki 5 failų, iš viso 20 MB) |
| 5 · Contact | Full name · Email · Phone · Preferred contact (email / phone / WhatsApp) · Consent checkbox (privacy policy) · Submit: "Send request" | Vardas ir pavardė · El. paštas · Telefonas · Pageidaujamas susisiekimo būdas (el. paštas / telefonas / WhatsApp) · Sutikimas (privatumo politika) · Mygtukas: „Siųsti užklausą“ |

- **Success message.**
  - EN: Thank you, we've received your request. A project manager will contact you within [CONFIRM] business days.
  - LT: Ačiū, gavome jūsų užklausą. Projektų vadovas susisieks su jumis per [PATVIRTINTI] d. d.
- **Errors.** EN: Please fill in this field. / Please enter a valid email address. LT: Užpildykite šį lauką. / Įveskite teisingą el. pašto adresą.
- **Offices** (cards): Vancouver, Toronto, Vilnius. Address, phone, email and hours: `[CONFIRM]`. Show phone/WhatsApp click-to-call on mobile.
- **Schema:** ContactPage, plus LocalBusiness per office.

### 8.14 Legal and system pages

- Privacy policy, Cookie policy and Terms in both languages. Draft them with `[CONFIRM]` for the legal entity name, company code / business number and addresses. Cover GDPR (Lithuania/EU) and PIPEDA (Canada). **They need legal review before launch.**
- 404 (§8.1 strings) uses a small scaffold animation around the message, and links to Home, Services and Contact.

---

## 9. SEO and GEO implementation

- **Metadata:** per page and locale; `alternates.languages` + `x-default`; canonical; Open Graph and Twitter cards; OG images generated with `next/og` (brand background, page title, stage label, T-block symbol).
- **Sitemaps:** `sitemap.ts` lists every indexable URL with its alternates. Exclude drafts, `_examples`, 404, thanks pages and feature-flagged pages.
- **robots.ts:** allow everything (including AI crawlers such as GPTBot, ClaudeBot, PerplexityBot and Google-Extended), unless the client decides otherwise; link to the sitemap.
- **`/llms.txt`:** a short Markdown summary of Tiltava (the canonical description from doc 06 §3, in EN and LT) and links to key pages: services, technology, locations, guides, contact.
- **JSON-LD** (typed with schema-dts; one `@id` graph per page):
  - `Organization` (name, logo, url, `sameAs` `[CONFIRM]`, `foundingDate` `[CONFIRM]`, `areaServed`)
  - `GeneralContractor` (a LocalBusiness subtype) per office (address, geo, phone, `openingHours`, `areaServed`, `priceRange`)
  - `Service` per service page (`provider` → Organization, `areaServed`, `serviceType`)
  - `FAQPage`, `HowTo` (the method) and `Article` (guides, with `author` as a `Person` with `jobTitle`)
  - `BreadcrumbList` on all inner pages; `WebSite` on home
  - *Google shows FAQ and HowTo rich results only in limited cases, but this markup is still valuable for machine understanding and AI answers. Keep it.*
- **Entity consistency:** use the same canonical company description (doc 06 §3) in Organization schema, About, Google Business Profiles and directories.
- **On-page:**
  - one H1;
  - direct-answer lead paragraphs;
  - question-style H2s;
  - descriptive internal links (hub → service → city → guide, and back);
  - breadcrumbs;
  - no orphan pages.
- **Images and visuals:** SVG/AVIF/WebP; explicit width and height; descriptive alt text in the page language.
- **Performance:** §2 and §7.11.

---

## 10. Forms, leads and integrations

- `POST /api/lead`:
  - validate with zod on the server;
  - verify Turnstile;
  - rate-limit by IP;
  - accept attachments up to 20 MB via presigned upload to S3-compatible storage (`[CONFIRM: storage provider]`), or as email attachments for small files;
  - route by country: Canada → `LEAD_EMAIL_CA`, Lithuania → `LEAD_EMAIL_LT`;
  - send through Resend with a branded HTML email in the team's language plus a plain-text copy;
  - send an auto-reply to the client in the language of the page they used;
  - forward to an optional CRM webhook (`LEAD_WEBHOOK_URL`).
- Track conversion events: `lead_submit` with `project_type`, `country` and `locale` (no personal data in analytics).
- `.env.example` with every variable documented.

---

## 11. Analytics, consent and privacy

- Custom consent banner (§8.1 strings) with categories: **Necessary** (always on), **Analytics**, **Marketing**. Choices are stored for 12 months, with a "Cookie settings" link in the footer.
- **GA4 via GTM with Consent Mode v2:** default denied, updated on consent.
- No third-party embeds before consent (no Google Maps iframes; maps are SVG).
- Data minimisation in forms.

---

## 12. Accessibility

- Semantic landmarks. A skip link. Logical heading order.
- Every interactive 3D element has an HTML equivalent (layers list, method steps list). Canvases are `aria-hidden` and have a text alternative nearby.
- `prefers-reduced-motion`: no scaffold animation, no pinning, no auto-playing 3D; static illustrations instead.
- Focus states in amber with a 2 px outline offset. Touch targets ≥ 44 px.
- Forms: labels, `aria-describedby` for errors, an error summary on submit, no reliance on colour alone.
- Correct `lang` attributes (`lt` / `en`), including on inline phrases in the other language.

---

## 13. Testing and QA

- **Playwright:**
  - every route renders in both locales;
  - hreflang and canonical tags are correct;
  - JSON-LD parses and validates against the types;
  - no automatic redirects except `/` → `/lt`;
  - language banner logic;
  - form happy path and errors;
  - reduced-motion mode shows all content immediately;
  - JavaScript-disabled render shows all text.
- **axe** on every template: zero serious or critical violations.
- **Lighthouse CI** budgets from §2 on Home, a service page, a guide and Contact (mobile and desktop).
- **Visual check** of the Construction Sequence at 375, 768, 1280 and 1920 px widths.
- **Content QA:** search for `[CONFIRM` / `[PATVIRTINTI` and make sure every hit is listed in `docs/CONFIRM.md`; also search the copy for "best", "greatest", "fastest" and "leading" (doc 06).

---

## 14. Delivery phases

1. **Foundation:** project setup, tokens, fonts, logo components, i18n routing and route map, layout (header, footer, language switch and banner, consent), SEO plumbing (metadata, sitemap, robots, JSON-LD helpers, OG), legal pages, 404, CI.
2. **Motion system:** `BuildSection`, `Scaffold` generator, `BuildMeter`, quality tiers, reduced-motion handling, motion test page (`/dev/motion`, excluded from production).
3. **Home page:** all sections with full content; HeroSite and LogoBlocks; MethodBuilding; WallAssembly; Systems animation; Handover CTA.
4. **Core pages:** Technology & AI, Materials, About, Contact plus the lead API, Services hub.
5. **Service pages:** all 24 in both languages (priority pages in full depth), service × city pages that meet the uniqueness rule, location pages.
6. **Knowledge hub:** guide template plus the 12 launch drafts; FAQ page; Projects template (no fake data).
7. **Estimator** (feature-flagged), analytics and consent wiring, `llms.txt`, final QA (Lighthouse, axe, Playwright), `docs/CONFIRM.md` complete, `README` with setup and deploy steps.

**Definition of done:** all acceptance criteria in §2 pass; both locales complete; no fake facts; `CONFIRM.md` lists everything the client must supply.

---

## 15. Facts the client must confirm (seed `docs/CONFIRM.md` with these)

1. Legal entity names, company and business numbers in Canada and Lithuania.
2. Office addresses, phones, emails, opening hours (Vancouver, Toronto, Vilnius, others).
3. Cities served in each market.
4. Number of projects delivered; founding years per market.
5. Licences, memberships, insurance and warranties per market.
6. Approved supplier and partner brand list and logo permissions.
7. Technology actually used (scanning, BIM platform, simulation, AI tools) and any measured results.
8. Team members for About and author bylines (names, roles, credentials).
9. Real projects (data, 3D models or drawings, before/after references, client quotes with permission).
10. Estimator rates per market and tier.
11. Lead response time; lead email addresses; CRM.
12. Social and directory profiles (`sameAs`).
13. Analytics and Google Ads accounts; Search Console access.

---

## Appendix A: Logo symbol SVGs (concept A, "Building Block T")

**On light backgrounds** (`public/brand/tiltava-symbol-on-light.svg`):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-28 -92 107.9 139" role="img" aria-label="Tiltava">
<path d="M0.00 -90.00 L25.98 -75.00 L0.00 -60.00 L-25.98 -75.00 Z" fill="#3A4E6B"/><path d="M-25.98 -75.00 L0.00 -60.00 L0.00 -30.00 L-25.98 -45.00 Z" fill="#1B2A40"/><path d="M25.98 -75.00 L0.00 -60.00 L0.00 -30.00 L25.98 -45.00 Z" fill="#0F1B2D"/><path d="M25.98 -15.00 L51.96 0.00 L25.98 15.00 L0.00 0.00 Z" fill="#3A4E6B"/><path d="M0.00 0.00 L25.98 15.00 L25.98 45.00 L0.00 30.00 Z" fill="#1B2A40"/><path d="M51.96 0.00 L25.98 15.00 L25.98 45.00 L51.96 30.00 Z" fill="#0F1B2D"/><path d="M25.98 -45.00 L51.96 -30.00 L25.98 -15.00 L0.00 -30.00 Z" fill="#3A4E6B"/><path d="M0.00 -30.00 L25.98 -15.00 L25.98 15.00 L0.00 0.00 Z" fill="#1B2A40"/><path d="M51.96 -30.00 L25.98 -15.00 L25.98 15.00 L51.96 0.00 Z" fill="#0F1B2D"/><path d="M25.98 -75.00 L51.96 -60.00 L25.98 -45.00 L0.00 -60.00 Z" fill="#3A4E6B"/><path d="M0.00 -60.00 L25.98 -45.00 L25.98 -15.00 L0.00 -30.00 Z" fill="#1B2A40"/><path d="M51.96 -60.00 L25.98 -45.00 L25.98 -15.00 L51.96 -30.00 Z" fill="#0F1B2D"/><path d="M51.96 -60.00 L77.94 -45.00 L51.96 -30.00 L25.98 -45.00 Z" fill="#F5C26B"/><path d="M25.98 -45.00 L51.96 -30.00 L51.96 0.00 L25.98 -15.00 Z" fill="#E9A23B"/><path d="M77.94 -45.00 L51.96 -30.00 L51.96 0.00 L77.94 -15.00 Z" fill="#C9852A"/>
</svg>
```

**On dark backgrounds** (`public/brand/tiltava-symbol-on-dark.svg`):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-28 -92 107.9 139" role="img" aria-label="Tiltava">
<path d="M0.00 -90.00 L25.98 -75.00 L0.00 -60.00 L-25.98 -75.00 Z" fill="#F5F2EC"/><path d="M-25.98 -75.00 L0.00 -60.00 L0.00 -30.00 L-25.98 -45.00 Z" fill="#C9C2B4"/><path d="M25.98 -75.00 L0.00 -60.00 L0.00 -30.00 L25.98 -45.00 Z" fill="#9E978A"/><path d="M25.98 -15.00 L51.96 0.00 L25.98 15.00 L0.00 0.00 Z" fill="#F5F2EC"/><path d="M0.00 0.00 L25.98 15.00 L25.98 45.00 L0.00 30.00 Z" fill="#C9C2B4"/><path d="M51.96 0.00 L25.98 15.00 L25.98 45.00 L51.96 30.00 Z" fill="#9E978A"/><path d="M25.98 -45.00 L51.96 -30.00 L25.98 -15.00 L0.00 -30.00 Z" fill="#F5F2EC"/><path d="M0.00 -30.00 L25.98 -15.00 L25.98 15.00 L0.00 0.00 Z" fill="#C9C2B4"/><path d="M51.96 -30.00 L25.98 -15.00 L25.98 15.00 L51.96 0.00 Z" fill="#9E978A"/><path d="M25.98 -75.00 L51.96 -60.00 L25.98 -45.00 L0.00 -60.00 Z" fill="#F5F2EC"/><path d="M0.00 -60.00 L25.98 -45.00 L25.98 -15.00 L0.00 -30.00 Z" fill="#C9C2B4"/><path d="M51.96 -60.00 L25.98 -45.00 L25.98 -15.00 L51.96 -30.00 Z" fill="#9E978A"/><path d="M51.96 -60.00 L77.94 -45.00 L51.96 -30.00 L25.98 -45.00 Z" fill="#F5C26B"/><path d="M25.98 -45.00 L51.96 -30.00 L51.96 0.00 L25.98 -15.00 Z" fill="#E9A23B"/><path d="M77.94 -45.00 L51.96 -30.00 L51.96 0.00 L77.94 -15.00 Z" fill="#C9852A"/>
</svg>
```

**Wordmark:** set `TILTAVA` live in Archivo (wdth 125, wght 600, letter-spacing 0.22em) for the site. Final outlined artwork will be supplied separately.

## Appendix B: Copy rules (summary of doc 06)

- Each message has one main page: experience → About; AI → Technology; materials → Materials; old-house expertise → renovation pages.
- No unproven superlatives. Use specifics, standards and data.
- Answer first; one intent per page; native Lithuanian.
- Numbers carry dates and sources. Named authors for guides.
- Canonical company description is used everywhere (doc 06 §3).
