# Swiss Minimal Portfolio Redesign — Design Spec

> **Superseded** by `2026-12-21-editorial-design.md`.

**Date:** 2026-12-19  
**Branch:** `wide-layout`  
**Size:** Small change (updates existing Astro home page, styles, hero canvas, header, and structured site data — no new framework or dependencies)

## Intent & Why
The current site reads closer to an entry-level AI engineer portfolio: dark neon-green template aesthetic, casual opening line (*"Most of what I've built started as 'let me just try something'"*), flat project cards with placeholder vector art, and buried production impact.

**Audience:** Staff/Principal ML hiring managers at big tech and AI labs, and recruiters hiring Senior/Staff AI engineers.  
**Goal:** Communicate Senior/Staff credibility inside five seconds through clean Swiss typographic authority, crisp outcome-first highlights sourced directly from `public/Girin_Chutia_CV.pdf`, and zero visual clutter or AI-slop copy.

## Goals
- Replace the neon-green dark-first layout with a crisp, print-grade **Swiss Minimal** design defaulting to **Warm Obsidian** dark mode (`#1a1917` background, `#23211e` surface, `#efece6` warm bone ink, `#33302a` hairlines, `#dfd9ce` heavy rules, subtle warm top-edge radial sheen) with a crisp white light-mode toggle (`#ffffff` / `#0f0f0f`), `tabular-nums`, `Inter` + `IBM Plex Mono`.
- Keep the header minimal and sticky with right-aligned numbered navigation (`01 Experience`, `02 Recognition`, `03 Research`, `04 Open Source`, `05 Writing`, `06 Tools`) — no duplicate left-hand label.
- Replace the hero bio paragraph and dot-box canvas with the custom monochrome **Vector / Attention Field** canvas (`Field.astro`): directional ticks aligning toward drifting `AGENTS`, `EVALS`, `GENAI`, and `VISION` crosshair anchors and the cursor, connected by curved attention threads with short-trail signal pulses and hover focus contour rings. Respects `prefers-reduced-motion` and pauses when off-screen.
- Lead `01 Experience` with **real Ford and HCL SVG marks** (`CompanyLogo.astro`), crisp engineering SVG icons, plain-English **outcome chips**, one-line technical summary, and subtle stack line — grounded strictly in `Girin_Chutia_CV.pdf`:
  - **Ford Parts & Accessories : AI Asset Generation:** `Ford's first approved AI imagery in US NA` — text-free generation + SVG branding in a checkpointed LangGraph loop scored against a geometric contract (`GPT-Image · LangGraph · Stencil conditioning · K8s / Helm`).
  - **Insights Studio:** `Agentic R&D tool for Ford's Product Concepting Team` — multi-agent research tool (Concept Brief, Kano Analysis etc) with stats in tested code outside the LLM (`Codex app-server · MCP · FastAPI`).
  - **Ford Present:** `2K+ MAU`, `5K+ decks/mo` — schema-only LLM prompting + deterministic chart engine, 4-tier failover, atomic rollback, LLM-as-judge evals (`Gemini · GPT · Vertex AI · Cloud Run`).
  - **Aircraft Engine Inspection System (`Baker Hughes, Consultant / FDE`):** `>30 FPS edge`, `+33.6% P/R`, `+10% Dice`, `-80% data collection time`, `+50% dev speed` — AI & computer vision system for real-time defect detection & segmentation (`YOLOX · SAM · INT8 · SageMaker Pipelines · MLflow`).
  - **Rail Bearing Inspection (`Baker Hughes, Consultant / FDE`):** `-90% manual time` (`Segmentation · Color masking · Contour analysis · Streamlit`).
  - **Brand Checks (`Client : Manchester United F.C.`):** `Automated review`, `Face verification` (`Object detection · FaceNet · kNN`).
- Place `02 Recognition & Education` immediately after `01 Experience` (followed by `03 Publications & Patent` and `04 Open Source`).
- Unify `03 Publications & Patent` with the same monochrome highlight chips (`2nd nationally`, `Published patent`, `Mean AUC 0.98`, `Balanced acc 0.83`, `8th global`, `12× smaller (QAT)`, `97% accuracy`, `439K params`).
- Upgrade `04 Open Source` to display the 3 real project screenshots (`stable-diffusion.jpg`, `sam-onnx.jpg`, `livecell.jpg`) in grayscale-to-color hover frames, with the 3 earlier repos (`Object Detection Inference Interface`, `Faster R-CNN Custom COCO`, `Indian Currency Recognition`) tucked cleanly into a compact 3-column strip underneath.
- Add `05 Writing` linking to `/writing/` and `/rss.xml`; automatically renders published posts from `src/content/posts/` when added, and shows a quiet *"First posts coming soon"* note while empty.
- Add `06 Tools & Technologies` as the final section using compact monochrome **icon + label badges** (accurate brand SVGs including `aws` + smile, plus explicit tool names so both engineers and HR/recruiters can read them at a glance without hovering): `Codex`, `OpenCode`, `Claude`, `LangChain / LangGraph`, `Python`, `PyTorch`, `TensorFlow`, `ONNX`, `OpenCV`, `FastAPI`, `Docker`, `Kubernetes`, `AWS`, `MLflow`, `Git`.
- Keep CV download (`/Girin_Chutia_CV.pdf`), `/writing/` blog, `/rss.xml`, sitemap, and `.github/workflows/deploy.yml` completely intact.

## Non-Goals
- No new frameworks, build steps, or third-party animation libraries.
- No blog redesign beyond inheriting the updated base typography/tokens cleanly.
- No unverified metrics, invented claims, or modifications to `public/Girin_Chutia_CV.pdf`.

## Anti-Goals (Must Avoid)
- No "Dossier" label, no duplicate left-hand brand text in the header, no hero bio paragraph, no redundant 4-metric hero strip.
- No vague or jargon-heavy chips (`Live · ford.com`, `Legal & marketing approved`, `Immutable citations`, `Editable PPTX & PDF`, `0 text artifacts`, `-80% data wait`, `Player ID`).
- Remove the horizontal line above the hero contact links so nothing cuts through the `Vector / Attention Field` anchors.
- Rename `01 Production Experience` → `01 Experience`, and omit the `Co-author` chip on the Springer paper.

## Approaches Considered
1. **Research Lab Editorial** — Light-first warm paper with `Newsreader` serif display, slate-blue accent, and signal strip. Strong credibility, slightly softer/warmer. *Not picked.*
2. **Precision Systems Dark** — Graphite obsidian dark-first with steel-blue accent, static blueprint grid, and right-hand profile spec card. Clean, but closer to existing dark template. *Not picked.*
3. **Swiss Minimal *(Picked)*** — Pure white, `#0f0f0f` ink, heavy black rules, numbered sections, monochrome outcome chips, real company logos, grayscale-to-color open-source thumbnails, and custom interactive **Vector / Attention Field** canvas. Fastest to scan, zero template clichés, highest quiet seniority.

## Builder Calls / Open Details
- Keep `Writing` as a quiet link in the header nav so the Astro blog stays reachable.
- Default to **Warm Obsidian** dark mode (`#1a1917` bg, `#23211e` surface, `#292622` chips, `#3e3a34` chip borders, `#efece6` ink, `#bab4a8` secondary ink, `#8c867a` muted, `#33302a` rules, `#dfd9ce` heavy rules, subtle top-edge warm sheen `rgba(255, 245, 230, 0.036)`) with a minimal monochrome **light/dark toggle** in the header (persisted in `localStorage` under `"theme"`, anti-FOUC inline `<script is:inline>` in `<head>`). Company logos remain on white rounded tiles for brand fidelity in both modes, and the `Field.astro` canvas reads `--ink` and `--muted` dynamically on toggle.
- Ensure full mobile responsiveness (`<= 760px`) and `prefers-reduced-motion` support.
- Update `<meta>` / theme tokens so `/writing/` pages share `Inter` + `IBM Plex Mono` and crisp white/black typography seamlessly.
