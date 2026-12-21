# Editorial Redesign — Design Spec

**Date:** 2026-12-21
**Supersedes:** `2026-12-19-swiss-minimal-design.md`

## Intent
Move from a dark Swiss-minimal one-page dossier to a warm, editorial personal site. It reads like a short first-person story on the homepage, and the detail lives on subpages. The approach is inspired by hvpandya.com. No assets, fonts or copy are taken from it.

## Decisions
- **Theme:** light is the default (`#fdfcfa` warm off-white, `#202124` ink). Dark (`#111113`) stays available through the toggle.
- **Type (free Google Fonts):**
  - Newsreader for body text, about 20px with line-height 1.58.
  - Instrument Serif for display.
  - Caveat for the handwritten section labels.
  - IBM Plex Mono for small metadata.
- **Links:** ink coloured with a 1px underline, turning `#2d5ba4` on hover. The wordmark `GIRIN.` has a red (`#d4111a`) full stop.
- **Masthead and footer:** the masthead nav is uppercase with .08em tracking and holds Work, Research, Projects, Writing and CV. The footer is one uppercase line with text links.
- **Homepage:**
  - A statement headline, then an animated line-art SVG (`HeroArt.astro`) in place of a portrait.
  - Four alternating narrative blocks (Work, Research, Projects, Writing). Each has a coloured hand label, a doodle (`Doodle.astro`) and an italic aside that links to its subpage.
  - A friendly closing paragraph with contact details.
- **Subpages:** `/work/`, `/research/`, `/projects/` and `/writing/` carry every fact from `src/data/site.ts`, unchanged.
- **Motion:** CSS only. It is turned off under `prefers-reduced-motion`.

## Non-goals
- No new dependencies.
- No new or unverified claims. Every fact comes from `site.ts` and the CV.
- CV, RSS, sitemap, OG image and the deploy workflow are unchanged.
