# Copilot instructions

## Project architecture

- This is a static, multi-page website deployed on Netlify. Pages are authored as HTML; there is no application framework or package manifest.
- `node scripts/build-site.js` recreates `dist/`, the Netlify publish directory. The script copies root HTML files and an explicit allowlist of assets, then copies `add-on/` recursively. Add new root assets to the script's allowlist; add-on files are copied automatically.
- Public pages share `assets/css/style.css`, `assets/js/theme.js` and `assets/js/main.js`. The theme script runs in the document head; the main script is loaded after page content and initializes shared navigation, translations, forms, gallery interactions, cookie consent and the service worker.
- The site language dictionaries (French, English and Dutch) live in `assets/js/main.js`. HTML uses `data-i18n`, `data-i18n-html`, `data-i18n-placeholder` and `data-i18n-aria-label` to bind text, rich text, placeholders and accessible labels to dictionary keys.
- Shared visual tokens, including light/dark theme colors, typography, spacing and component styles, are defined in `assets/css/style.css`; dark mode is selected through `data-theme="dark"`.
- Contact and guestbook submissions use Netlify Forms. Keep each form's `name`, `data-netlify`, honeypot, hidden `form-name` value and the matching selectors/fields expected by `assets/js/main.js` in sync.
- `add-on/` contains the private tool landing page and three browser-only tools. Each tool has its own HTML, CSS and classic-script IIFE. `add-on/shared/script.js` must load before a tool script and exposes `window.AddonUtils`; vendored libraries expose globals such as `exifr` and `JSZip`. Keep DOM IDs synchronized between each tool's HTML and script.
- Add-on pages are marked `noindex`; this does not authenticate or restrict access to anyone who knows a page URL. Image processing is intended to stay in the browser.

## Commands

- Build the deployable site from the repository root: `node scripts/build-site.js`. This removes and recreates `dist/`.
- Check JavaScript syntax for a changed file: `node --check path/to/file.js`.
- No automated test runner, individual test command or lint command is configured in the repository.
