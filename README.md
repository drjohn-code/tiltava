# Tiltava

Bilingual (Lithuanian / English) website for Tiltava, a residential and commercial construction and renovation company working in Canada (Greater Vancouver, Greater Toronto) and Lithuania.

## Repository contents

- `CLAUDE.md` tells Claude Code where to start.
- `docs/BUILD-PROMPT.md` is the full website build specification: architecture, design system, the Construction Sequence motion system, SEO/GEO, and launch content in LT and EN.

- `docs/knowledge-base/` is the project knowledge base. Read it before building:
  1. `01-project-brief.md`: goals, audiences, languages, design direction, decisions
  2. `02-services-keywords-seo-geo-map.md`: services, keyword clusters, content plan, SEO/GEO checklist
  3. `03-brand-name-shortlist.md`: naming research (archive)
  4. `04-brand-identity.md`: logo, taglines, colours, type
  5. `05-ai-and-technology-positioning.md`: how digital and AI-assisted delivery is presented
  6. `06-messaging-and-copy-rules.md`: message map, copy rules, canonical company description
- `brand/tiltava-symbol-on-light.svg` and `brand/tiltava-symbol-on-dark.svg` are the chosen logo symbol (concept A, Building Block T).
- `brand/logo-concepts-round-2/` holds the logo symbol concepts as SVG, on light and dark backgrounds. They are concepts only, not final artwork.

Client notes in the knowledge base are background context, not website copy. Write all copy fresh, following doc 06.

## Development

Requires Node.js 26 LTS (see `.nvmrc`) and npm.

```bash
npm install
cp .env.example .env.local   # optional: every variable is documented there
npm run dev                  # http://localhost:3000 → redirects to /lt
```

| Command | What it does |
|---|---|
| `npm run build` / `npm start` | Production build (builds content first) and server |
| `npm run lint` | ESLint (Next.js core-web-vitals, TypeScript, jsx-a11y) |
| `npm run typecheck` | Generates route and content types, then `tsc --noEmit` |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright e2e + axe against the production build (run `npm run build` first). To reuse an installed Chrome: `PW_CHANNEL=chrome npm run test:e2e` |
| `npm run lhci:mobile` / `npm run lhci:desktop` | Lighthouse CI with the budgets from BUILD-PROMPT §2 (needs a build) |
| `npm run check:content` | Every `[CONFIRM]` / `[PATVIRTINTI]` marker is listed in `docs/CONFIRM.md`; no unproven superlatives |
| `npm run confirm:update` | Regenerates the marker index in `docs/CONFIRM.md` |
| `npm run icons` | Regenerates favicons and brand PNGs from `brand/` |

### Where things live

- `lib/routes.ts`: the route map. Every URL, hreflang set, sitemap entry and the language switch come from here.
- `lib/catalogue.ts`: services, cities and locations with their LT/EN slugs.
- `content/{lt,en}/`: all page copy (MDX with typed front matter, schemas in `content-collections.ts`).
- `messages/{lt,en}.json`: UI strings.
- `docs/CONFIRM.md`: facts the client must confirm before launch.

### Motion system (the Construction Sequence)

- `components/build/`: `<BuildSection>` (the scaffold reveal), `<Hoist>`, `<DimensionLine>`, `<StageLabel>` and `<BuildMeter>`. Pages pass their stages to `SiteFrame` (`stages={…}`) to get the meter.
- `components/build/MotionRuntime.tsx` decides when each section plays. It's small and ships with the page. `MotionEngine.tsx` holds GSAP and loads only after the reader starts scrolling.
- `lib/motion/`: the boot script inlined in `<head>` (sets `js`, `js-motion` and `motion-lite` on `<html>`), the scaffold generator, the meter mapping and the stage list.
- `components/three/quality.ts`: 3D quality tiers via detect-gpu. Its benchmark data is copied to `public/gpu-benchmarks/` before `dev` and `build`, so nothing is fetched from a CDN.
- `/lt/dev/motion` and `/en/dev/motion` show every part of the system for review. They're never built for Vercel production; set `DEV_PAGES=false` to leave them out elsewhere.
- Add `?motion=full`, `?motion=lite` or `?motion=off` to any URL to force a motion tier.
