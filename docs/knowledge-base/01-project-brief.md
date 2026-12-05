# Tiltava — Project Brief

*Last updated: 2026-12-05 · Status: logo chosen (concept A, Building Block T); website build prompt written (`docs/BUILD-PROMPT.md`)*

This is the master brief for the Tiltava website. The other documents go deeper:

| Doc | What it covers |
|---|---|
| 02 · Services, keywords & SEO/GEO map | What the company does, how people search for it, the content plan |
| 03 · Brand name shortlist | How the name was chosen, domain checks (archive) |
| 04 · Brand identity | Logo, tagline, colours, type |
| 05 · AI & technology positioning | How to present digital and AI-assisted delivery |
| 06 · Messaging & copy rules | Which message goes where, how to write claims |

> **How to use these documents.** The client's own notes (section 2) are **background**. They are not website copy. Every sentence on the site is written fresh, is specific, can be backed up, and appears only where it is relevant (see doc 06). **Bold** in these documents marks items that matter for search engines (SEO), AI answer engines (GEO) or conversion, not company claims.

---

## 1. Goal

Build a bilingual (Lithuanian / English) website that brings in qualified leads for residential and commercial construction and renovation. Leads come from two places:
- **organic search**: Google, Bing
- **AI answer engines**: ChatGPT, Gemini, Perplexity, Google AI Overviews, Copilot

The **quote request** is the main conversion on every page.

## 2. Background from the client (internal; not website copy)

- **Operating history:** about 25 years in Canada (Greater Vancouver, Greater Toronto and other cities) and about 10 years in Lithuania.
- **Scope:**
  - residential and commercial
  - new construction and renovation, including older buildings
  - general building work across most trades
- **Materials and supply:** working relationships with suppliers in Europe and North America. Names and the right to mention them are to be confirmed.
- **People:** engineers and skilled trades. Credentials, and whether they are in-house or subcontracted, are to be confirmed.
- **Technology:**
  - uses AI tools for modelling, analysis and planning, plus current construction technology
  - aims for higher quality and shorter, more predictable schedules
  - tools and measured results are to be confirmed (doc 05)

Turn these into specific, evidenced statements on the right pages (doc 06). Don't repeat them site-wide, and don't use superlatives.

## 3. Audiences and search intent

| Audience | Typical intent | What they need to see |
|---|---|---|
| Homeowners renovating (old or newer homes) | "cost of…", "how to…", "contractor near me" | **Cost ranges, process, permits, local proof**, an easy quote form |
| People building a new home | "build a house cost per m²", "frame vs masonry" | **Comparisons**, energy standards (A++ / Step Code), timeline |
| Property investors (Vancouver/Toronto suites and multiplexes; Lithuanian apartments) | rules, return, speed | **Local regulations**, feasibility, schedule certainty |
| Commercial clients (fit-outs, warehouses, offices) | capability, risk, references | **Project data**, process, safety, technology, references |
| Apartment-building owners' associations (Lithuania) | renovation programme support | **State-support programme guidance**, track record |

## 4. Languages and markets

- Lithuanian is the default language. English is fully equivalent.
- **Language lives in the URL** (`/lt/…`, `/en/…`), with **hreflang** (`lt`, `en`, **`x-default` → `lt`**) and a visible language switch.
- Visitor location (IP) or browser language may only trigger a **suggestion banner**. **No automatic redirects**: Google advises against them, and Googlebot crawling from US IP addresses would never see the Lithuanian pages.
- Lithuanian copy is **written natively**, with its own keyword research. It is not a machine translation of the English.

## 5. Design direction (decided)

- **No real photographs.** Use 3D objects, illustration and animation. The site should be highly interactive and look precise and engineered.
- **Visual language is construction**: building blocks, structure, materials, assembly. **Bridge imagery is out** (client decision, 2026-12-05). The name's origin (*tiltas* = bridge) is background only.
- Reference sites reviewed: only Rogers-O'Brien was partly liked. Keep its structural ideas: a stats band, tiles per market, a values row, a clear contact call to action. Replace its video with 3D/animated scenes.
- Without photos, trust comes from:
  - interactive 3D project reconstructions
  - before/after renders
  - **real project data**
  - **named experts with credentials**
  - certifications and warranties
  - **reviews**
- **Performance is a requirement:** 3D and animation load progressively and must never block text, indexing or **Core Web Vitals**.

## 6. Site map (draft)

- Home
- Services hub
  - Residential
  - Commercial
  - Renovation of older buildings
  - New construction
  - …each with sub-pages
- **Service × location pages** (e.g. Vancouver, Toronto, Vilnius). Each has unique local content.
- Technology & AI ("How we plan and build")
- Materials & partners
- Projects / case studies
- About (story, team, credentials, values)
- Knowledge hub (blog / guides)
- Cost estimator / project planner (lead magnet, if approved)
- FAQ
- **Contact / Get a quote**: forms, phone, messaging apps, offices per country
- Legal: privacy and cookies (GDPR for Lithuania/EU; PIPEDA and provincial rules for Canada)

## 7. Open items (client)

1. Exact service areas (cities) in Canada and Lithuania; office addresses and phone numbers (**NAP**) per country.
2. Licences, memberships, warranties and certifications per market.
3. Supplier and partner brands that may be named, and logo permissions.
4. Real project data: type, size, year, city, duration, energy result. Optional: client reviews.
5. AI and technology specifics: tools, who leads it, any measured results (doc 05 §6).
6. Tagline confirmation (doc 04); the logo is chosen (concept A).
7. Register **tiltava.com / tiltava.ca / tiltava.lt** (all free on 2026-12-05); trademark search (CIPO, EUIPO/TMview, Lithuanian VPB).
8. GitHub repository: `drjohn-code/tiltava`. All documents pushed to `main` on 2026-12-05. Next step: build with Claude Code, following `CLAUDE.md` and `docs/BUILD-PROMPT.md`.

## 8. Decision log

| Date | Decision |
|---|---|
| 2026-12-05 | No real photos; 3D, illustration and animation; highly interactive |
| 2026-12-05 | Reference sites rejected, except partial liking of Rogers-O'Brien |
| 2026-12-05 | Name: **Tiltava** |
| 2026-12-05 | Digital/AI-assisted delivery is a key message, presented as "AI-assisted, engineer-approved" (doc 05) |
| 2026-12-05 | Logo round 1 (bridge/arch/truss) rejected. Round 2 is construction-led; no bridge imagery |
| 2026-12-05 | Client notes are background only; copy is written fresh and placed by the message map (doc 06) |
| 2026-12-05 | Logo: **concept A, Building Block T**. Motion concept: the **Construction Sequence** (sections arrive in scaffolding, the build completes, the scaffolding is struck; the page goes from 0 % to 100 %). Full spec in `docs/BUILD-PROMPT.md` |
