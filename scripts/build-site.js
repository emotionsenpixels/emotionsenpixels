const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

function copyFile(relativePath) {
  const source = path.join(root, relativePath);
  const destination = path.join(output, relativePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

for (const name of fs.readdirSync(root)) {
  if (name.endsWith('.html')) copyFile(name);
}

for (const file of ['sitemap.xml', 'robots.txt', 'sw.js', 'site.webmanifest']) {
  copyFile(file);
}

for (const file of [
  'assets/css/style.css',
  'assets/img/logo.svg',
  'assets/img/logo-dark.svg',
  'assets/img/og-cover.png',
  'assets/img/apple-touch-icon.png',
  'assets/img/pwa-icon-192.png',
  'assets/img/pwa-icon-512.png',
  'assets/img/pwa-icon-maskable-512.png',
  'assets/img/pwa-maskable.svg',
  'assets/js/main.js',
  'assets/js/theme-transition.js',
  'assets/js/i18n-loader.js',
  'assets/js/theme.js',
  'assets/js/i18n/fr.js',
  'assets/js/i18n/en.js',
  'assets/js/i18n/nl.js',
  'assets/police/general.woff2',
  'assets/police/titre.woff2',
  'assets/police/OFL.txt',
]) {
  copyFile(file);
}

const photos = path.join(root, 'photos');
if (fs.existsSync(photos)) {
  fs.cpSync(photos, path.join(output, 'photos'), { recursive: true });
}

const addonSource = path.join(root, 'add-on');
const addonOutput = path.join(output, 'add-on');
fs.mkdirSync(addonOutput, { recursive: true });

for (const sharedDirectory of ['shared', 'vendor']) {
  fs.cpSync(
    path.join(addonSource, sharedDirectory),
    path.join(addonOutput, sharedDirectory),
    { recursive: true }
  );
}

const addonRoutes = [
  ['metadonnees-copyright', 'metadonnees-x7k2'],
  ['filigrane-en-lot', 'filigrane-lot-a9m4'],
  ['tri-de-photos', 'culling-k3m9'],
  ['convertisseur-fichiers', 'convertisseur-fichiers-p6t4'],
];

for (const [sourceDirectory, publicSlug] of addonRoutes) {
  fs.cpSync(
    path.join(addonSource, sourceDirectory),
    path.join(addonOutput, publicSlug),
    { recursive: true }
  );
}
