# GirinChutia.github.io

Personal site and writing for Girin Chutia, built with [Astro](https://astro.build) and MDX.

Live at **https://girinchutia.github.io**

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
npm run preview  # preview dist/ locally
```

## Structure

- `src/data/site.ts` — site metadata, work, research, projects, awards, and tools
- `src/content/posts/` — `.md` / `.mdx` posts (`draft: true` hides from production)
- `public/projects/` — project card images and banners
- `.github/workflows/deploy.yml` — builds and deploys to GitHub Pages on push to `main`

RSS feed is served at `/rss.xml`.
