
# Emotions en pixels

Static French/English/Dutch photography portfolio for Maxime Toussaint. It includes a small set of browser-only photo tools.

## Structure

- Root HTML files are the public pages.
- `assets/css/` and `assets/js/` contain shared styles and behavior.
- `assets/js/i18n/{fr,en,nl}.js` contain per-language dictionaries, loaded on demand.
- `add-on/` contains the three local-processing photo tools in descriptive source folders: `metadonnees-copyright/`, `filigrane-en-lot/` and `tri-de-photos/`.
- `sw.js` is the single service worker at the site root.
- `scripts/build-site.js` assembles the deployable `dist/` directory.

## Build and deployment

Run `node scripts/build-site.js` from the repository root. Netlify runs the same command and publishes `dist/`. No extra build dependencies are required.

## Photo tools

The three tools are linked from the tools section on `a-propos.html`. The build maps their descriptive source folders to the existing public slugs; keep those URLs stable and retain `noindex` metadata and the `/add-on/*` response header. The add-on hub URL and its directory index are intentionally served as 404s; tool back links return to the About page.

## Cache updates

When changing shared CSS or JavaScript, increment the matching `?v=` values in HTML and update `CACHE_NAME` plus cached asset URLs in `sw.js`. Language files are cached only after each language is requested.
