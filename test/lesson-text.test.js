/* The Spanish around a lesson (hook, A regra, Onde isto costuma falhar) sets
   every Portuguese word apart in «». The owner found the old trap boxes hard
   to read on 2026-12-16: Portuguese forms sat bare inside Spanish sentences
   ("Ipanema é no Rio con ser"), and "casa da casinha" read as a contraction.

   Spanish translations still go in “”. This test strips both kinds of quote
   and looks for Portuguese-only words left in the open. Words that are also
   Spanish (da, dos, está, no, nos) are left out of the list on purpose. */

const { test } = require('node:test');
const assert = require('node:assert');
const { LESSONS } = require('./_app');

const PT_ONLY = /(^|[^\p{L}-])(do|das|na|nas|ao|aos|à|às|você|vocês|eu|nós|não|com|um|uma|é|são|estão|ele|ela|eles|elas|dele|dela|gosto|vou|tem|têm)(?![\p{L}])/iu;

test('lesson texts keep Portuguese inside «»', () => {
  const bad = [];
  for (const l of LESSONS) for (const f of ['hook', 'rule', 'trap']) {
    const open = String(l[f] || '').replace(/«[^»]*»/g, '').replace(/“[^”]*”/g, '');
    const m = open.match(PT_ONLY);
    if (m) bad.push(l.id + '.' + f + ': ' + m[2]);
    // every « has its », so a stray one cannot swallow the rest of the text
    const o = (l[f].match(/«/g) || []).length, c = (l[f].match(/»/g) || []).length;
    if (o !== c) bad.push(l.id + '.' + f + ': unbalanced «»');
  }
  assert.deepStrictEqual(bad, []);
});
