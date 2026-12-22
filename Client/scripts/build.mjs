// Builds the site into Client/dist. No dependencies — plain Node 18+.
//   src/index.html   page shell; "<!-- @include file -->" lines pull in other files from src/
//   src/data/*.json  → dist/data.js      (window.DESPO_DATA)
//   src/config/site.config.js → dist/config.js
//   public/**        → copied to dist/ as-is
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src'), pub = path.join(root, 'public'), dist = path.join(root, 'dist');
const INCLUDE = /^[ \t]*<!-- @include (\S+) -->[ \t]*$/gm;

function resolve(file, seen = []) {
  if (seen.includes(file)) throw new Error('Circular include: ' + [...seen, file].join(' → '));
  if (!fs.existsSync(file)) throw new Error('Missing include: ' + path.relative(root, file));
  const text = fs.readFileSync(file, 'utf8').replace(/\n$/, '');
  return text.replace(INCLUDE, (_, rel) => resolve(path.join(src, rel), [...seen, file]));
}

export function build() {
  const t0 = Date.now();
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  fs.cpSync(pub, dist, { recursive: true });

  fs.writeFileSync(path.join(dist, 'index.html'), resolve(path.join(src, 'index.html')) + '\n');

  const data = {};
  for (const key of ['team', 'rules', 'sponsors', 'gallery', 'states']) {
    data[key] = JSON.parse(fs.readFileSync(path.join(src, 'data', key + '.json'), 'utf8'));
  }
  fs.writeFileSync(path.join(dist, 'data.js'), 'window.DESPO_DATA=' + JSON.stringify(data) + ';\n');
  fs.copyFileSync(path.join(src, 'config', 'site.config.js'), path.join(dist, 'config.js'));

  // warn about images/PDFs the data points to that are not in public/
  const missing = [];
  const check = p => { if (typeof p === 'string' && /^(img|assets|rulebook)\//.test(p) && !fs.existsSync(path.join(dist, p))) missing.push(p); };
  JSON.stringify(data, (k, v) => (check(v), v));
  if (missing.length) console.warn('  note: ' + missing.length + ' file(s) referenced in src/data are not in public/:\n    ' + missing.join('\n    '));

  console.log('Built dist/ in ' + (Date.now() - t0) + ' ms');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) build();
