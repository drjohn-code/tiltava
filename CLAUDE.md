# Tiltava: instructions for Claude Code

Bilingual (LT default / EN) marketing website for Tiltava, a construction and renovation company working in Canada and Lithuania.

## Start here
1. Read `docs/BUILD-PROMPT.md` in full. It is the specification and the source of truth.
2. Read `docs/knowledge-base/01`–`06` for background, keywords and copy rules.
3. Build in the phases of BUILD-PROMPT §14. Commit at the end of each phase.

## Rules
- Never invent facts (numbers, addresses, licences, prices, partners, projects, team). Write `[CONFIRM: …]` (in Lithuanian copy, `[PATVIRTINTI: …]`) and list each one in `docs/CONFIRM.md`.
- Every page exists in `lt` and `en` with natively written copy and correct hreflang. Never redirect by IP or browser language.
- All text is server-rendered and visible without JavaScript or WebGL. Motion is progressive enhancement and respects `prefers-reduced-motion`.
- No unproven superlatives ("best", "greatest", "fastest", "leading").
- Performance and accessibility budgets in BUILD-PROMPT §2 are acceptance criteria.

## Brand assets
- Logo symbol: `brand/tiltava-symbol-on-light.svg`, `brand/tiltava-symbol-on-dark.svg` (concept A, "Building Block T"). Copy them to `public/brand/`.
- Colours and type: BUILD-PROMPT §6.
