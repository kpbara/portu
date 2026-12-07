/* The owner wants no em dashes in the app's text: a colon, a comma or a full
   stop says the same thing. Code comments are English and may keep them, so
   this looks at the data the learner reads, not at the file. */

const { test } = require('node:test');
const assert = require('node:assert');
const { B, LESSONS, GEN, verbs } = require('./_app');

// every string anywhere inside a value, with a path to report it by
function strings(where, v, out) {
  if (typeof v === 'string') { if (v.includes('—')) out.push(`${where}: ${v}`); }
  else if (Array.isArray(v)) v.forEach((x, i) => strings(`${where}[${i}]`, x, out));
  else if (v && typeof v === 'object') Object.keys(v).forEach(k => strings(`${where}.${k}`, v[k], out));
}

test('no em dash in the lessons', () => {
  const found = [];
  LESSONS.forEach(L => strings(L.id, L, found));
  assert.deepStrictEqual(found.slice(0, 8), []);
});

test('no em dash in the static bank', () => {
  const found = [];
  B.forEach(it => strings(it.id, it, found));
  assert.deepStrictEqual(found.slice(0, 8), []);
});

test('no em dash in what the generators make', () => {
  const found = [];
  GEN.forEach(g => {
    for (let n = 0; n < 300 && found.length < 8; n++) strings(`${g.id}#${n}`, g.make(), found);
  });
  assert.deepStrictEqual(found.slice(0, 8), []);
});

test('no em dash in the verb tables and their notes', () => {
  const found = [];
  ['VERBS', 'VGRUPOS', 'VTEMPOS', 'VBOX', 'VEND'].forEach(k => strings(k, verbs[k], found));
  assert.deepStrictEqual(found.slice(0, 8), []);
});
