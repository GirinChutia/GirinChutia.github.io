# girinchutia.github.io

Personal site and blog for Girin Chutia, built with [Astro](https://astro.build).

Live at **https://girinchutia.github.io**

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and
publishes it to GitHub Pages.

One-time setup: repo **Settings → Pages → Source: GitHub Actions**.

## Writing a post

Add a Markdown file to `src/content/posts/`:

```yaml
---
title: "Post title"
description: "One sentence for the post list and link previews."
date: 2026-12-20
draft: true   # optional; drafts show in `npm run dev` but not on the live site
---
```

Images go in `public/images/`. `src/content/posts/how-to-write-a-post.md` is a draft
that shows the available formatting. The RSS feed is at `/rss.xml`.

Site content (projects, awards, contact) lives in `src/data/site.ts`.
