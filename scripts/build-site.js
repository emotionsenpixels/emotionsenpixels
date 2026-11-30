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

for (const file of ['sitemap.xml', 'robots.txt', 'sw.js']) {
  copyFile(file);
}

for (const file of [
  'assets/css/style.css',
  'assets/img/logo.svg',
  'assets/img/logo-dark.svg',
  'assets/js/main.js',
  'assets/js/sw.js',
  'assets/js/theme.js',
  'assets/police/general.ttf',
  'assets/police/titre.ttf',
  'assets/cursor/ALEXalesha Gradient Light Link.cur',
  'assets/cursor/ALEXalesha Gradient Light Pointer.cur',
  'assets/cursor/ALEXalesha Gradient Light Precision.cur',
  'assets/cursor/ALEXalesha Gradient Light Text.cur',
  'assets/cursor/ALEXalesha Gradient Light Unavailable.cur'
]) {
  copyFile(file);
}

fs.cpSync(path.join(root, 'add-on'), path.join(output, 'add-on'), { recursive: true });
