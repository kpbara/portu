#!/usr/bin/env node
/* ---------------- the prova-only copy ----------------
   Builds a stripped copy of the app that holds the Exame tab and nothing else,
   for sharing with classmates without handing them the whole course.

     node tools/build-prova.js [outdir]      (default: ../portu-prova)

   It is generated from index.html rather than kept by hand, so a fix made on
   main reaches the copy the next time this runs, instead of drifting.

   What is cut: every assunto that no prova point names, with its items,
   generators and lessons, plus the other four tabs. What is NOT cut: the
   shared code and the small word tables the generators draw from (country
   names, clothes, and so on) — they are inert without their items and
   stripping them would mean rewriting the generators.

   Storage and offline cache get their own names, because the copy is served
   from the same origin as the app (kpbara.github.io) and would otherwise share
   the same IndexedDB and caches on any phone that has both. */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', 'portu-prova'));

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

/* the [...] after a declaration, skipping double-quoted strings (same walk as
   test/_app.js). Returns [start, end) offsets into html. */
function arraySpan(decl) {
  const i = html.indexOf(decl);
  if (i < 0) throw new Error('declaration not found: ' + decl);
  const start = html.indexOf('[', i);
  let depth = 0;
  for (let j = start; j < html.length; j++) {
    const ch = html[j];
    if (ch === '"') {
      j++;
      while (j < html.length && html[j] !== '"') { if (html[j] === '\\') j++; j++; }
      continue;
    }
    if (ch === '[') depth++;
    else if (ch === ']') { depth--; if (depth === 0) return [start, j + 1]; }
  }
  throw new Error('unterminated array: ' + decl);
}
function arrayOf(decl) { const [a, b] = arraySpan(decl); return eval(html.slice(a, b)); }
function replaceArray(decl, text) {
  const [a, b] = arraySpan(decl);
  html = html.slice(0, a) + text + html.slice(b);
}
/* exact, single-occurrence substitution: if the app changes under us, fail
   loudly rather than ship a copy with a patch silently missing */
function swap(src, from, to, label) {
  const n = src.split(from).length - 1;
  if (n !== 1) throw new Error((label || 'patch') + ': expected 1 match, found ' + n + ' for ' + JSON.stringify(from.slice(0, 60)));
  return src.replace(from, () => to);
}
const lines = (arr) => '[\n' + arr.map((x) => JSON.stringify(x)).join(',\n') + '\n]';

/* ---- which assuntos the provas need ---- */
const PROVAS = arrayOf('var PROVAS = [');
const KEEP = new Set();
PROVAS.forEach((p) => p.points.forEach((pt) => pt[1].forEach((t) => KEEP.add(t))));
if (!KEEP.size) throw new Error('no prova points found');

/* ---- topics, items ---- */
const TOPICS = arrayOf('var TOPICS = [').filter((t) => KEEP.has(t.id));
replaceArray('var TOPICS = [', lines(TOPICS));

const B = arrayOf('var B = [').filter((x) => KEEP.has(x.t));
replaceArray('var B = [', lines(B));

/* ---- generators: each entry starts at column 0 with { id:"g-...", t:"..." ---- */
const [ga, gb] = arraySpan('var GEN = [');
const genBody = html.slice(ga + 1, gb - 1);
const parts = genBody.split(/\n(?=\{ id:"g-)/);
const head = parts.shift();                 /* whatever precedes the first entry */
const genKept = [], genTags = [];
parts.forEach((p) => {
  const m = p.match(/^\{ id:"[^"]+", t:"([^"]+)"(?:, w:(\[[^\]]*\]))?/);
  if (!m) throw new Error('unreadable generator: ' + p.slice(0, 60));
  if (!KEEP.has(m[1])) return;
  genKept.push(p.replace(/,\s*$/, ''));
  genTags.push({ t: m[1], w: m[2] ? eval(m[2]) : [] });
});
html = html.slice(0, ga + 1) + head + '\n' + genKept.join(',\n') + '\n' + html.slice(gb - 1);

/* ---- lessons: keep those that still have something to drill ---- */
const pool = B.concat(genTags);
function tagHit(p, x) {
  if (p.tag) return (x.w || []).indexOf(p.tag) > -1;
  if (p.tags) return (x.w || []).some((t) => p.tags.indexOf(t) > -1);
  return false;
}
function matches(L, x) {
  const p = L.pick, on = !!(p.topic && x.t === p.topic);
  if (p.topic && (p.tag || p.tags)) return on && tagHit(p, x);
  return on || tagHit(p, x);
}
const LESSONS = arrayOf('var LESSONS = [').filter((L) =>
  (L.pick.topic && KEEP.has(L.pick.topic)) || pool.some((x) => matches(L, x)));
replaceArray('var LESSONS = [', lines(LESSONS));

/* ---- one screen: Exame, no tab bar ---- */
html = swap(html, 'var TAB = "treinar";', 'var TAB = "exame";', 'start tab');
html = swap(html, 'function tabBar(pend){', 'function tabBar(pend){\n  return "";', 'tab bar');
html = swap(html, '<title>Treino de portugues</title>', '<title>Prova de portugues</title>', 'title');
html = swap(html, '<meta name="apple-mobile-web-app-title" content="Treino">',
  '<meta name="apple-mobile-web-app-title" content="Prova">\n<meta name="robots" content="noindex, nofollow">', 'apple title');

/* ---- write it out ---- */
fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'icons'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);

let store = fs.readFileSync(path.join(ROOT, 'js', 'progress.js'), 'utf8');
store = swap(store, 'var DB = "portu",', 'var DB = "portu-prova",', 'storage name');
fs.writeFileSync(path.join(OUT, 'js', 'progress.js'), store);

let sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
sw = sw.replace(/var VERSION = "portu-(v\d+)";/, (m, v) => 'var VERSION = "portu-prova-' + v + '";');
if (sw.indexOf('"portu-prova-') < 0) throw new Error('sw.js: VERSION not found');
sw = swap(sw, 'var OWN = /^portu-v\\d+$/;', 'var OWN = /^portu-prova-v\\d+$/;', 'sw cache owner');
fs.writeFileSync(path.join(OUT, 'sw.js'), sw);

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
man.name = 'Prova de portugues';
man.short_name = 'Prova';
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify(man, null, 2) + '\n');

fs.readdirSync(path.join(ROOT, 'icons')).forEach((f) =>
  fs.copyFileSync(path.join(ROOT, 'icons', f), path.join(OUT, 'icons', f)));

fs.writeFileSync(path.join(OUT, 'README.md'),
  '# Prova de portugues\n\n' +
  'Simulador de la prova, generado automáticamente desde el proyecto principal ' +
  'con `tools/build-prova.js`. No edites estos archivos a mano: los cambios se ' +
  'pierden en la siguiente generación.\n');

console.log('prova copy written to ' + OUT);
console.log('  topics ' + TOPICS.length + ', items ' + B.length +
  ', generators ' + genKept.length + ', lessons ' + LESSONS.length);
