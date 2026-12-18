# girinchutia.github.io

Personal site for Girin Chutia — hand-written HTML, CSS and a little vanilla JS.
No build step, no dependencies.

Live at **https://girinchutia.github.io**

## Editing

| File | What it holds |
|---|---|
| `index.html` | All content: hero, work, awards, publications, contact |
| `styles.css` | Theme tokens (light + dark), layout, components |
| `script.js` | Scroll reveals, active nav highlight, footer year |
| `favicon.svg` | Browser tab icon |

Colours live in the `:root` block at the top of `styles.css`. Change `--accent` to
retheme the whole site.

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

GitHub Pages serves this repository's `main` branch root.
Pushing to `main` republishes the site within a minute.

## Adding a project card

Copy an `<article class="card reveal">` block inside `<section id="work">` and edit the
title, description, tags and link.
