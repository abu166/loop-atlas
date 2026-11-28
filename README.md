# Loop Atlas

A GIF search engine with a small, hand-picked motion archive. Search a phrase, preview a loop, then copy its media URL, download the file, or bookmark it in your browser.

**[Open Loop Atlas](https://abu166.github.io/loop-atlas/)**

![Loop Atlas discovery screen with a sculptural lime knot, a pixel cat, a galloping horse, and a rotating Earth](docs/discover.webp)

## Inside the index

| Catalog | What you’ll find |
| --- | --- |
| GifSnap | Reaction clips, pop culture, and animated WebP and GIF files. [API documentation](https://gifsnap.com/docs) |
| Wikimedia Commons | Animated science, history, nature, and motion studies. Each result links to its file page and available license. [Commons API](https://commons.wikimedia.org/w/api.php) |
| GifCities | Vintage GeoCities animations preserved by the Internet Archive. Each item links back to its archived context. [GifCities](https://gifcities.org/) |
| Studio picks | Seven original loops and three archive selections bundled with the app. [Archive credits](public/archive/credits.json) |

Catalogs respond independently. You can filter by source, load another page, or retry a failed catalog while keeping the results already on screen. Search coverage depends on what the catalogs index. GifCities supplies up to 120 ranked matches per query. Downloads keep the supplied format, including animated WebP.

## Run locally

Use Node.js 22.18 or newer.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

Vite serves a React and TypeScript frontend. Public catalog requests run in the browser and require no API keys. Saved GIF metadata and the motion preference stay in local storage on the current device. Press `/` to focus search, use Tab to browse cards, and press Escape to close the viewer.

## Architecture

| Location | Responsibility |
| --- | --- |
| `src/search/` | Provider adapters, response validation, cursor management, concurrent search, and deduplication |
| `src/library/` | Curated catalog, URL navigation, local bookmarks, motion preferences, and media downloads |
| `src/components/` | Search, featured player, collection, result cards, and accessible detail dialog |
| `src/styles/` | Shared typography, layout, responsive behavior, and component styles |
| `public/art/`, `public/archive/` | Studio originals, documented archive selections, and lightweight still previews |
| `tests/` | Regression checks for provider contracts, pagination, and saved data |

The [engineering brief](AGENTS.md) gives future contributors a task-writing pattern and explains how to extend these boundaries. A push to `main` runs the tests, builds the app, and publishes the generated site through [GitHub Pages](.github/workflows/pages.yml).

## Credits and reuse

The viewer links each result to its source. Rights and attribution vary by file. [Archive credits](public/archive/credits.json) document the author, original, license, and transformations for each bundled archival GIF. Andrew Dunn’s geranium animation and its resized derivatives use [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). The locally served typefaces include their [font licenses](public/licenses/).
