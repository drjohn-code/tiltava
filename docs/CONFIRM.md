# Facts to confirm

Everything on the site that the client still has to supply or approve. Nothing here is published as fact until it's confirmed. In the code and content these appear as `[CONFIRM: …]` (English) or `[PATVIRTINTI: …]` (Lithuanian). They render as highlighted chips, and facts in structured data (JSON-LD) are left out until confirmed.

- `npm run check:content` fails CI if the marker index below is out of date or if copy contains an unproven superlative.
- `npm run confirm:update` regenerates the index.
- `node scripts/check-content.mjs --launch` must pass before launch: it fails while any marker remains.

## Client checklist

Seeded from BUILD-PROMPT §15, plus items raised while building. Tick an item when the answer is in and the markers that depend on it are gone.

| # | What is needed | Where it is used | Status |
|---|---|---|---|
| 1 | Legal entity names, company code (LT) and business number (CA) | Privacy, Terms, footer, Organization schema | Open |
| 2 | Office addresses, phones, emails and opening hours (Vancouver, Toronto, Vilnius, others). **The site shows PLACEHOLDERS** (added 2026-12-06 at the client's request): made-up street addresses, Canadian numbers in the fictional 555-01xx range, a non-dialable Lithuanian number and Mon–Fri 8:00–17:00 hours. Replace them in `lib/organization.ts` and set `placeholder: false`; the offices then also appear in GeneralContractor schema | Contact, location pages, home, About, footer, every page's call-to-action, `lib/organization.ts` | Open |
| 3 | Cities served in each market; final city list for service × city pages | Home FAQ, locations, `lib/catalogue.ts` | Open |
| 4 | Number of projects delivered; founding year in each market. Also verify "25+ years in Canada" and "10+ years in Lithuania": the brief says "about 25" and "about 10" | Home hero trust line, stat band, About, `foundingDate` in schema | Open |
| 5 | Licences, memberships, insurance, warranties and certifications per market (incl. Passive House) | About, Materials, Technology, FAQ | Open |
| 6 | Approved supplier and partner brands, and logo permissions | Materials | Open |
| 7 | Technology actually used (scanning, BIM platform, simulation, AI tools) and any measured results; whether client data goes to third-party AI services and on what terms | Home method, Technology, Privacy | Open |
| 8 | Team members for About and guide bylines (names, roles, credentials) | About, guides (author / reviewed by) | Open |
| 9 | Real projects: data, 3D models or drawings, before/after references, client quotes with permission | Projects (hidden until real projects exist) | Open |
| 10 | Estimator rates per market and quality tier | Cost estimator (feature-flagged) | Open |
| 11 | Lead response time; lead email addresses (CA, LT); CRM / webhook. **Until `RESEND_API_KEY`, `LEAD_EMAIL_FROM`, `LEAD_EMAIL_CA` and `LEAD_EMAIL_LT` are set on Vercel, the quote form can't deliver requests**: `/api/lead` answers 503 and the form asks the visitor to phone an office | Contact, lead API, success message | Open |
| 19 | Claims in the launch copy that need a yes: 3D scanning offered on renovations (Technology FAQ); airtightness testing and supplier relationships (Materials, Home); permit handling (FAQ); work in Vancouver-area municipalities named on the Greater Vancouver page (Vancouver, North and West Vancouver, Burnaby, Surrey) and GTA ones on the Greater Toronto page (Toronto, Mississauga, Oakville) | `content/*/pages/{technology,materials,faq}.mdx`, `content/*/locations/*.mdx` | Open |
| 20 | Service and location copy (46 service pages, 6 location pages) was drafted on 2026-12-06 without prices or timelines. It needs a review by someone at Tiltava, and the priority pages need expanding to the depth in BUILD-PROMPT §8.4 | `content/*/services/*.mdx`, `content/*/locations/*.mdx` | Open |
| 21 | Tiltava's own licences and registrations, to add to the Standards page: BC Housing Licensed Residential Builder number and home-warranty provider; HCRA licence and Tarion registration (Ontario); WorkSafeBC and WSIB accounts; liability insurance; Lithuanian contractor qualification documents (e.g. technical managers' certificates). The page currently describes only what the law requires in each market | `content/*/pages/standards.mdx` | Open |
| 22 | New services added on 2026-12-06 from the keyword research: timber-frame houses, seismic upgrades (CA), structural alterations, basement suites (CA), decks and outdoor structures, balconies (installation, repair, glazing; added at the client's request), heating/ventilation/plumbing systems, concrete and steel works. Confirm Tiltava offers each one, and in which markets | `lib/catalogue.ts`, `content/*/services/` | Open |
| 12 | Social and directory profiles (`sameAs`) | Organization schema | Open |
| 13 | Analytics and Google Ads accounts; GTM container; Search Console and Bing access; Consent Mode basic or advanced | Analytics wiring (Phase 7), Cookie policy | Open |
| 14 | Production domain (default in code: `https://tiltava.com`); whether tiltava.lt and tiltava.ca redirect to `/lt` and `/en` | `NEXT_PUBLIC_SITE_URL`, canonicals, hreflang, sitemap | Open |
| 15 | Canonical company description: is "design-and-build" accurate, are the regions exact, do engineers approve all designs | `lib/organization.ts`, About, schema | Open |
| 16 | Policy on AI crawlers (currently all allowed) | `app/robots.ts` | Open |
| 17 | Legal review of Privacy, Cookies and Terms in both languages (GDPR, PIPEDA, BC PIPA, governing law), and the service providers named in them (hosting, email, spam protection, file storage) | `content/*/pages/{privacy,cookies,terms}.mdx` | Open |
| 18 | Data retention periods (quote requests, project records, server logs) | Privacy | Open |

## Marker index (generated)

Do not edit by hand: run `npm run confirm:update`.

<!-- markers:start -->

| File | Marker | Count |
|---|---|---|
| `.env.example` | production domain | 1 |
| `.env.example` | storage provider | 1 |
| `app/robots.ts` | AI crawler policy | 1 |
| `content/en/pages/cookies.mdx` | legal review of this policy before launch | 1 |
| `content/en/pages/cookies.mdx` | provider and cookie names | 1 |
| `content/en/pages/cookies.mdx` | duration | 1 |
| `content/en/pages/cookies.mdx` | analytics retention settings | 1 |
| `content/en/pages/cookies.mdx` | whether advertising cookies, for example Google Ads conversion tracking, will be used, and which | 1 |
| `content/en/pages/cookies.mdx` | consent mode (basic or advanced) | 1 |
| `content/en/pages/privacy.mdx` | legal review of this policy before launch | 1 |
| `content/en/pages/privacy.mdx` | legal entity name, company code and registered address in Lithuania | 1 |
| `content/en/pages/privacy.mdx` | legal entity name, business number and registered address in Canada | 1 |
| `content/en/pages/privacy.mdx` | privacy contact email | 2 |
| `content/en/pages/privacy.mdx` | legal review of the Canadian section, including BC PIPA | 1 |
| `content/en/pages/privacy.mdx` | hosting provider | 1 |
| `content/en/pages/privacy.mdx` | email provider | 1 |
| `content/en/pages/privacy.mdx` | spam-protection provider | 1 |
| `content/en/pages/privacy.mdx` | storage provider and region | 1 |
| `content/en/pages/privacy.mdx` | analytics provider | 1 |
| `content/en/pages/privacy.mdx` | recipients of project data | 1 |
| `content/en/pages/privacy.mdx` | whether any client data is processed by third-party AI services, on what terms, and whether it is used to train their models (proposed: it is not) | 1 |
| `content/en/pages/privacy.mdx` | legal review of transfer safeguards | 1 |
| `content/en/pages/privacy.mdx` | retention period | 3 |
| `content/en/pages/privacy.mdx` | storage location and security measures | 1 |
| `content/en/pages/terms.mdx` | legal review of these terms before launch | 1 |
| `content/en/pages/terms.mdx` | legal entity names | 1 |
| `content/en/pages/terms.mdx` | legal review of liability wording for each market | 1 |
| `content/en/pages/terms.mdx` | governing law and courts: Lithuania for the EU; British Columbia or Ontario for Canada | 1 |
| `content/en/pages/terms.mdx` | contact email | 1 |
| `content/lt/pages/cookies.mdx` | teisininko peržiūra prieš paskelbiant | 1 |
| `content/lt/pages/cookies.mdx` | teikėjas ir slapukų pavadinimai | 1 |
| `content/lt/pages/cookies.mdx` | galiojimas | 1 |
| `content/lt/pages/cookies.mdx` | analitikos duomenų saugojimo nustatymai | 1 |
| `content/lt/pages/cookies.mdx` | ar bus naudojami reklamos slapukai, pavyzdžiui, Google Ads konversijų sekimas, ir kokie | 1 |
| `content/lt/pages/cookies.mdx` | sutikimo režimas (pagrindinis ar išplėstinis) | 1 |
| `content/lt/pages/privacy.mdx` | teisininko peržiūra prieš paskelbiant | 1 |
| `content/lt/pages/privacy.mdx` | juridinio asmens pavadinimas, įmonės kodas ir registruota buveinė Lietuvoje | 1 |
| `content/lt/pages/privacy.mdx` | juridinio asmens pavadinimas, verslo numeris ir registruotas adresas Kanadoje | 1 |
| `content/lt/pages/privacy.mdx` | el. pašto adresas privatumo klausimams | 2 |
| `content/lt/pages/privacy.mdx` | teisinė Kanados dalies peržiūra, įskaitant BC PIPA | 1 |
| `content/lt/pages/privacy.mdx` | prieglobos paslaugų teikėjas | 1 |
| `content/lt/pages/privacy.mdx` | el. pašto paslaugų teikėjas | 1 |
| `content/lt/pages/privacy.mdx` | apsaugos nuo šlamšto paslaugų teikėjas | 1 |
| `content/lt/pages/privacy.mdx` | saugyklos teikėjas ir regionas | 1 |
| `content/lt/pages/privacy.mdx` | analitikos paslaugų teikėjas | 1 |
| `content/lt/pages/privacy.mdx` | projekto duomenų gavėjai | 1 |
| `content/lt/pages/privacy.mdx` | ar klientų duomenis tvarko trečiųjų šalių DI paslaugos, kokiomis sąlygomis ir ar duomenys naudojami jų modeliams mokyti (siūloma: ne) | 1 |
| `content/lt/pages/privacy.mdx` | teisinė duomenų perdavimo apsaugos priemonių peržiūra | 1 |
| `content/lt/pages/privacy.mdx` | saugojimo terminas | 3 |
| `content/lt/pages/privacy.mdx` | duomenų saugojimo vieta ir saugumo priemonės | 1 |
| `content/lt/pages/terms.mdx` | teisininko peržiūra prieš paskelbiant | 1 |
| `content/lt/pages/terms.mdx` | juridinių asmenų pavadinimai | 1 |
| `content/lt/pages/terms.mdx` | teisinė atsakomybės nuostatų peržiūra kiekvienai rinkai | 1 |
| `content/lt/pages/terms.mdx` | taikoma teisė ir teismai – Lietuva (ES); Britų Kolumbija arba Ontarijas (Kanada) | 1 |
| `content/lt/pages/terms.mdx` | kontaktinis el. pašto adresas | 1 |
| `lib/catalogue.ts` | final city list | 1 |
| `lib/catalogue.ts` | cities served in each market | 1 |
| `lib/organization.ts` | "design-and-build", exact regions, engineers approve all designs | 1 |
| `lib/organization.ts` | social and directory profiles | 1 |
| `lib/organization.ts` | founding years per market | 1 |
| `lib/organization.ts` | office name, address, phone, email, hours, coordinates | 1 |
| `lib/site.ts` | production domain | 1 |

_68 markers in 11 files._

<!-- markers:end -->
