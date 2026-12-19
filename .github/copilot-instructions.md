# Copilot instructions

## Project architecture

- This is a static multi-page site deployed on Netlify. HTML, CSS and JavaScript are maintained directly; no framework or package manifest is required for the build.
- `node scripts/build-site.js` recreates `dist/`, the Netlify publish directory. It copies root HTML, an explicit allowlist of shared assets, optional root `photos/`, add-on shared/vendor assets and tool folders through an explicit source-to-public-slug map. Add shared assets to its allowlist and update that map when adding or renaming a tool.
- Public pages share `assets/css/style.css`, `assets/js/theme.js`, `assets/js/i18n-loader.js` and `assets/js/main.js`. The theme script and language loader run in the document head; main behavior runs after the page content.
- There is no cookie banner or consent state. Site preferences use browser `localStorage`; photo tools process selected images locally.
- Language dictionaries live separately in `assets/js/i18n/fr.js`, `en.js` and `nl.js`. The loader reads `eep-lang` before first paint and fetches only the active language; later language changes load their dictionary on demand. HTML uses `data-i18n`, `data-i18n-html`, `data-i18n-placeholder` and `data-i18n-aria-label`.
- Shared light/dark theme styles and layout tokens are in `assets/css/style.css`; `assets/js/theme.js` selects `data-theme="dark"`.
- Fonts are subsetted WOFF2 files in `assets/police/`; keep their accompanying OFL terms. Do not add font conversion or other dependencies to the Netlify build.
- `sw.js` at the repository root is the only service worker. It caches shared assets and caches each locale after it is requested. Keep `CACHE_NAME` and versioned cached URLs in sync when assets change.
- Contact and guestbook forms use Netlify Forms. Keep form names, `data-netlify`, honeypots, hidden `form-name` fields and selectors in `assets/js/main.js` synchronized.
- `add-on/` contains four browser-only tools in `metadonnees-copyright/`, `filigrane-en-lot/`, `tri-de-photos/` and `convertisseur-fichiers/`, each with HTML, CSS and classic-script IIFEs. Load the shared script before tool scripts; it exposes `window.AddonUtils`. Vendored libraries expose globals such as `exifr` and `JSZip`. Keep DOM IDs synchronized.
- The build maps descriptive source folders to the existing public slugs linked from the tools section in `a-propos.html`; keep those URLs stable. Tool pages retain `noindex` metadata and the `/add-on/*` `X-Robots-Tag`. The `/add-on`, `/add-on/` and `/add-on/index.html` hub routes return 404; tool back links return to `a-propos.html#outils-photo`. `noindex` is not authentication.
- `/assets/css/*`, `/assets/js/*` and `/assets/police/*` are noindexed. Put public photographs in root `photos/`, not under `assets/`.

## Commands

- Build: `node scripts/build-site.js` (recreates `dist/`).
- Syntax-check changed JavaScript: `node --check path/to/file.js`.
- No automated test runner or linter is configured.
