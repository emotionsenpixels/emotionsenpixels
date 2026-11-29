# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

**Emotions en pixels** — Photography portfolio for **Maxime Toussaint** (sports & portrait photographer, Liège / Wallonia, Belgium).

- **Stack**: Pure static site — HTML, CSS, vanilla JavaScript. No build step, no framework, no package manager at repo root, no git repository.
- **Hosting**: Netlify at `emotionsenpixels.netlify.app` (deploy the repo root folder).
- **Theme**: Dark mode forced via JS (`data-theme="dark"` on `<html>`); no working theme toggle despite UI existing.
- **Languages**: French (default), English, Dutch — all visible text uses `data-i18n` / `data-i18n-html` / `data-i18n-placeholder` attributes driven by a dictionary in `assets/js/main.js`.
- **Forms**: Netlify native Forms (`contact.html` → form `contact`, `livre-or.html` → form `guestbook`) with RGPD consent checkbox + hidden honeypot field. Only work on Netlify, not on a local server.
- **SEO**: Schema.org `Photographer` JSON-LD injected by `main.js` when `<meta property="og:title">` exists.
- **Aesthetic**: "Liquid Glass" — `backdrop-filter`, blur, semi-transparent surfaces.
- **Tests**: Playwright suite under `dev/tests/`.
- **SEO files**: `robots.txt` and `sitemap.xml` at repo root.

## Commands

All test commands run from `dev/` (where `package.json`, `package-lock.json`, and `playwright.config.js` live).

| Task | Command |
|------|---------|
| Install dependencies | `cd dev && npm install` |
| Serve locally (root) | `cd dev && preview_start site-pro` (serves repo root on port 8080) or `python3 -m http.server 8080 --directory .` from repo root |
| Serve locally (dev tests) | `cd dev && preview_start site-pro-serve` (serves repo root on port 3000) or `cd dev && npx http-server /home/narkios/Documents/site-pro -p 3000` |
| Run full test suite | `cd dev && npm test` (auto-starts `http-server` on port 3000 via `webServer`, html reporter) |
| Run tests headed | `cd dev && npm run test:show` |
| Single test file | `cd dev && npx playwright test tests/example.test.js` |
| Single test by name | `cd dev && npx playwright test --grep "<test name>"` |
| File + name | `cd dev && npx playwright test tests/example.test.js --grep "<test name>"` |

There is **no lint step and no build step**. Edits are visible immediately on refresh.

Tests need a local server: `npm test` starts `http-server` on port 3000 automatically. WebKit (Safari) does **not** run locally (missing system libraries, no sudo) — Chromium and Firefox work.

**`.claude/` directory**: `dev/.claude/` contains `launch.json` (preview server configs: `site-pro` on port 8080 via Python HTTP server serving the repo root, `site-pro-serve` on port 3000 via npx http-server) and `settings.local.json` (tool permissions for Playwright browser navigation and `rtk playwright` Bash commands).

## Architecture and structure (big picture)

**Pages** — 10 HTML files at the repo root, all sharing one shell (`site-header` with brand + `main-nav` (6 links) + `lang-switch` FR/EN/NL + `nav-toggle` hamburger, `<main id="main">`, `site-footer` 4-column grid):

- `index.html` — Homepage (hero, about preview, portfolio preview, CTA)
- `a-propos.html` — About (biography, timeline, equipment panel)
- `blog.html` — Blog (single article preview)
- `galerie.html` — Gallery (filterable carousel + lightbox)
- `livre-or.html` — Guestbook (Netlify form + testimonials)
- `contact.html` — Contact (details + Netlify booking form)
- `confidentialite.html` — Privacy policy (RGPD)
- `mentions-legales.html` — Legal notices
- `404.html` — Error page
- `exempleindex.html` — Legacy byte-for-byte duplicate of `index.html` (not referenced by nav)
- `robots.txt` — Search engine crawling rules
- `sitemap.xml` — Site map for search engines

**Assets** (`assets/`):
- `css/style.css` (~2840 lines, single monolithic stylesheet, CSS custom properties)
- `css/overrides.css` (empty placeholder, loads after `style.css` on every page — leave it empty)
- `js/main.js` (~960 lines, all interactivity: i18n, dark theme, nav, lightbox, gallery filters, Netlify Forms POST, Schema.org JSON-LD, work banner)
- `js/sw.js` — service worker (background image caching)
- `img/` — `logo.svg` (brand + favicon), `logo.jpeg`, `fond.webp` (hero background, preloaded)

**Add-ons** (`add-on/`) — Private client-side tools for the photographer, each self-contained with its own `index.html`, `style.css`, `script.js`:
- `add-on/culling-k3m9/` — Photo culling (tri garder/supprimer), fullscreen mode with zoom, keyboard bindings persisted in localStorage, export shell script with `mv` commands
- `add-on/metadonnees-x7k2/` — EXIF/IPTC/XMP metadata reader + copyright export JPEG without recompression
- `add-on/filigrane-lot-a9m4/` — Batch watermarking with ZIP export
- `add-on/shared/` — Shared CSS (`style.css`) and JS (`script.js` exposing `AddonUtils`)
- `add-on/vendor/` — Third-party libs (`exifr.min.js`, `jszip.min.js`)

**Design system (shipped state)**: CSS custom properties in `:root` / `[data-theme="dark"]` in `assets/css/style.css`.
- Fonts: `--font-display: 'Outfit'`, `--font-body: 'Inter'` (Google Fonts via `@import`)
- Accent: `#0b5ed7` (blue); foreground/surface/border tokens; shadows `--shadow-sm` … `--shadow-card`
- Radius: uniform `15px` across `--radius-*` tokens
- Spacing: fluid `clamp()` tokens `--space-2x` … `--space-6x`; `--wrap: 1200px`; `--touch-min: 44px`
- Breakpoints: 480 / 640 / 880 / 1200 px (mobile-first)

> Note: `md-sitepro/DESIGN_SYSTEM_SYNTHESIS.md` and `md-sitepro/IMPLEMENTATION_PLAN.md` describe a **target** minimalist refactor (serif fonts, monochrome palette, contextual radii) that has **not** been applied to `style.css`. The shipped CSS still uses Outfit/Inter sans-serif, blue accent, and uniform 15px radius.
> Other files in `md-sitepro/`: `prompt_ia_refonte_css_minimaliste.md`, `readme.md`, `readme-netlify-forms.md`.

**JavaScript** (`assets/js/main.js`, single module on `DOMContentLoaded`):
- Forces `data-theme="dark"` on `<html>`
- Schema.org `Photographer` JSON-LD; footer year via `[data-year]`
- Header scroll state (`.is-scrolled` past 12px)
- Mobile nav: full-screen overlay, `body.nav-open` scroll lock, hides `.work-banner` while open (`setBannerVisibility()`)
- i18n `dict` (~400 lines FR/EN/NL), persisted in `localStorage` (`eep-lang`); switching languages updates all `data-i18n` elements
- Equipment panel SVG lightbox; gallery filters by `data-category`; lightbox (prev/next, Esc/arrows, swipe)
- Netlify Forms: POST to `/` as `application/x-www-form-urlencoded` with inline success/error status
- Work banner (`.work-banner`, "Site en travaux") shown on load via direct `showWorkBanner()` call

## Critical constraints

- **No git / no build**: no version control; back up before large refactors (`.bak` outside the repo). Edits visible immediately on refresh.
- **Dark theme hardcoded**: do not add theme persistence expecting it to work.
- **Translation sync**: any new `data-i18n` key must be added to all 3 languages (`fr`, `en`, `nl`) in the `main.js` dictionary at once; test all 3 languages (Dutch strings are often longer — check overflow).
- **Netlify Forms**: keep `name`, `data-netlify="true"`, and the hidden `form-name` field intact; they only work on Netlify, not locally.
- **CSS single file**: append to the relevant section of `style.css`; `overrides.css` stays empty.
- **Work-banner / nav stacking context**: `.work-banner` (z-index 999) paints above `.main-nav` (nested in `.site-header`, z-index 100); pure CSS z-index fixes do not work. Reliable fix: `body.nav-open .work-banner { display: none }` inside `@media (max-width: 880px)`, plus direct JS control via `setBannerVisibility()`.
- **Images**: never crop, recolor, or filter portfolio images; keep `alt` meaningful and translated when user-visible.
- **Add-ons**: all processing client-side, no server upload. `file://` usage supported. Images loaded via `URL.createObjectURL` for memory efficiency; exifr for NEF embedded JPEG previews.
- **Netlify plugin** (`netlify` MCP): opt-in only — use **only** when the user explicitly asks. Never deploy to production without explicit approval; run `npm test` before proposing a production deploy. Allowed uses: deploy the site, check Netlify Forms, manage `netlify.toml` (show the proposed diff before writing).

## Netlify configuration

`netlify.toml` at repo root:
- Two forms: `contact` and `guestbook` (email notifications to `emotions.en.pixels@gmail.com`)
- Security headers on `/*`: `X-Frame-Options DENY`, `X-Content-Type-Options nosniff`, `Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo disabled)
- Cache: `/assets/*` immutable 1 year; `*.html` `max-age=0, must-revalidate`

**Dev test artifacts**: `dev/test-results/` (individual test result HTML) and `dev/playwright-report/` (HTML report) are generated by Playwright runs.

## Language

- Code, comments, and this file: **English**
- Site copy: French (default), English, Dutch
- User communication: **French** unless told otherwise