const { test, expect } = require('@playwright/test');

test('Home page has correct title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Emotions en pixels/);
});

test('Has header elements', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header.site-header')).toBeVisible();
  await expect(page.locator('header.site-header a.brand')).toBeVisible();
});

// ── Page titles for all 10 pages ──────────────────────────────────────────

const pageTitles = [
  ['/', 'Emotions en pixels — Maxime Toussaint, photographe sportif & portrait'],
  ['/galerie.html', 'Galerie — Emotions en pixels'],
  ['/a-propos.html', 'À propos — Emotions en pixels'],
  ['/blog.html', 'Blog & actualités — Emotions en pixels'],
  ['/livre-or.html', "Livre d'or — Emotions en pixels"],
  ['/contact.html', 'Contact & réservation — Emotions en pixels'],
  ['/mentions-legales.html', 'Mentions légales — Emotions en pixels'],
  ['/confidentialite.html', 'Politique de confidentialité — Emotions en pixels'],
  ['/404.html', 'Page introuvable — Emotions en pixels'],
];

for (const [path, expectedTitle] of pageTitles) {
  test(`Page ${path} has correct title`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(expectedTitle);
  });
}

// ── Navigation link clicks lead to correct pages with correct titles ─────

const navLinks = [
  ['index.html', 'Emotions en pixels — Maxime Toussaint, photographe sportif & portrait'],
  ['galerie.html', 'Galerie — Emotions en pixels'],
  ['a-propos.html', 'À propos — Emotions en pixels'],
  ['blog.html', 'Blog & actualités — Emotions en pixels'],
  ['livre-or.html', "Livre d'or — Emotions en pixels"],
  ['contact.html', 'Contact & réservation — Emotions en pixels'],
];

for (const [href, expectedTitle] of navLinks) {
  test(`Nav link ${href} leads to correct page with title`, async ({ page }) => {
    await page.goto('/');
    await page.locator(`nav.main-nav a[href="${href}"]`).click();
    await expect(page).toHaveTitle(expectedTitle);
  });
}

// ── Internal links resolve without 404 ──────────────────────────────────

test('All internal links resolve without 404', async ({ page }) => {
  const allPages = [
    '/', '/galerie.html', '/a-propos.html', '/blog.html', '/livre-or.html',
    '/contact.html', '/mentions-legales.html', '/confidentialite.html',
    '/404.html',
  ];
  const internalHrefs = new Set();

  for (const path of allPages) {
    await page.goto(path);
    const hrefs = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a[href]'))
        .map(a => a.getAttribute('href'))
        .filter(href => {
          return !href.startsWith('http') &&
                 !href.startsWith('mailto:') &&
                 !href.startsWith('tel:') &&
                 !href.startsWith('#');
        });
    });
    for (const href of hrefs) {
      internalHrefs.add(href);
    }
  }

  for (const href of internalHrefs) {
    const response = await page.request.fetch(href);
    expect(response.status()).not.toBe(404);
  }
});

// ── Language switching fr → en → nl ─────────────────────────────────────

test('Language switching changes data-i18n text fr → en → nl', async ({ page }) => {
  await page.goto('/');

  // French (default)
  await expect(page.locator('nav.main-nav [data-i18n="nav_gallery"]')).toHaveText('Galerie');
  await expect(page.locator('[data-lang-label]')).toHaveText('FR');

  // Switch to English
  await page.locator('[data-lang-trigger]').click();
  await page.locator('[data-lang-choice="en"]').click();
  await expect(page.locator('nav.main-nav [data-i18n="nav_gallery"]')).toHaveText('Gallery');
  await expect(page.locator('[data-lang-label]')).toHaveText('EN');

  // Switch to Dutch
  await page.locator('[data-lang-trigger]').click();
  await page.locator('[data-lang-choice="nl"]').click();
  await expect(page.locator('nav.main-nav [data-i18n="nav_gallery"]')).toHaveText('Galerij');
  await expect(page.locator('[data-lang-label]')).toHaveText('NL');
});

// ── 404 page renders error_404_title ────────────────────────────────────

test('404 page renders error_404_title', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page).toHaveTitle('Page introuvable — Emotions en pixels');
  await expect(page.locator('.error-code')).toHaveText('404');
  await expect(page.locator('[data-i18n="error_404_title"]')).toHaveText('Page introuvable');
  await expect(page.locator('[data-i18n="error_404_message"]')).toBeVisible();
});

// ── contact.html form structure ─────────────────────────────────────────

test('contact.html form has all required fields', async ({ page }) => {
  await page.goto('/contact.html');

  const form = page.locator('form[name="contact"]');
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="form-name"]')).toHaveAttribute('value', 'contact');

  await expect(form.locator('input[name="name"]')).toBeVisible();
  await expect(form.locator('input[name="name"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="email"]')).toBeVisible();
  await expect(form.locator('input[name="email"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="subject"]')).toBeVisible();
  await expect(form.locator('input[name="subject"]')).toHaveAttribute('required', '');

  const select = form.locator('select[name="serviceType"]');
  await expect(select).toBeVisible();
  await expect(select).toHaveAttribute('required', '');
  await expect(select.locator('option')).toHaveCount(6);

  await expect(form.locator('input[name="date"]')).toBeVisible();
  await expect(form.locator('textarea[name="message"]')).toBeVisible();
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="website"]')).toHaveAttribute('type', 'text'); // honeypot
  await expect(form.locator('input[name="privacyConsent"]')).toBeVisible();
  await expect(form.locator('input[name="privacyConsent"]')).toHaveAttribute('required', '');
});

// ── livre-or.html guestbook form structure ──────────────────────────────

test('livre-or.html guestbook form has all required fields', async ({ page }) => {
  await page.goto('/livre-or.html');

  const form = page.locator('form#guestbook-form[name="guestbook"]');
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="form-name"]')).toHaveAttribute('value', 'guestbook');

  await expect(form.locator('input[name="name"]')).toBeVisible();
  await expect(form.locator('input[name="name"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="email"]')).toBeVisible();
  await expect(form.locator('input[name="email"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="serviceType"]')).toBeVisible();
  await expect(form.locator('input[name="serviceType"]')).toHaveAttribute('required', '');

  await expect(form.locator('textarea[name="message"]')).toBeVisible();
  await expect(form.locator('textarea[name="message"]')).toHaveAttribute('required', '');

  await expect(form.locator('input[name="website"]')).toHaveAttribute('type', 'text'); // honeypot
  await expect(form.locator('input[name="privacyConsent"]')).toBeVisible();
  await expect(form.locator('input[name="privacyConsent"]')).toHaveAttribute('required', '');
});
