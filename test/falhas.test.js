/* Falhas lists only the slips you have pending. After Apagar progresso there
   are none, so the list is empty, not the full set of error lessons. */

const { test } = require('node:test');
const assert = require('node:assert');
const { fnSource } = require('./_app');

const falhas = new Function(
  'var LS = [{id:"a", name:"A"}, {id:"b", name:"B"}, {id:"c", name:"C"}];\n'
  + 'function errorLessons(){ return LS; }\n'
  + 'function lessonHue(){ return ""; }\n'
  + fnSource('esc') + fnSource('falhas') + '\nreturn falhas;')();

const rows = h => (h.match(/data-lesson="([^"]+)"/g) || []).map(m => m.slice(13, -1));

test('with nothing pending, Falhas lists no lessons', () => {
  const h = falhas({}, 0);
  assert.deepStrictEqual(rows(h), []);
  assert.ok(h.includes('Nenhuma falha pendente'));
});

test('only pending slips are listed, most missed first', () => {
  const h = falhas({c: 1, a: 3}, 4);
  assert.deepStrictEqual(rows(h), ['a', 'c']);
  assert.ok(h.includes('4 pendentes'));
});
