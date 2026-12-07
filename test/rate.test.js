/* The mistake rate replaced points and then a running mistake total, both of
   which only ever grew. It is meant to fall as the learner improves, so these
   pin what it averages over and when it offers a comparison. */

const { test } = require('node:test');
const assert = require('node:assert');
const { fnSource, HTML } = require('./_app');

const RATE_N = Number(/var RATE_N = (\d+);/.exec(HTML)[1]);
const errRate = new Function('var RATE_N = ' + RATE_N + ';\n'
  + fnSource('errRate') + '\nreturn errRate;')();

// [questions, mistakes] per round, oldest first
const round = m => [10, m];

test('no rounds yet means no rate', () => {
  assert.deepStrictEqual(errRate([]), { n: 0, pct: null, prev: null });
});

test('the rate weighs mistakes by questions, not by round', () => {
  // 1 of 10 and 3 of 2 would average to 80% per round; per question it is 4 of 12
  assert.strictEqual(errRate([[10, 1], [2, 3]]).pct, 33);
});

test('only the last RATE_N rounds count', () => {
  const rs = [round(10), round(10), round(10)].concat(Array(RATE_N).fill(round(0)));
  assert.strictEqual(errRate(rs).pct, 0);
  assert.strictEqual(errRate(rs).n, RATE_N);
});

test('the comparison waits for a full earlier window', () => {
  const short = Array(RATE_N + RATE_N - 1).fill(round(2));
  assert.strictEqual(errRate(short).prev, null);
  const full = Array(RATE_N).fill(round(4)).concat(Array(RATE_N).fill(round(1)));
  assert.deepStrictEqual(errRate(full), { n: RATE_N, pct: 10, prev: 40 });
});

test('lessons and provas do not file a round', () => {
  // a lesson drills one weak rule and a prova removes the hints: either would
  // move the rate for reasons that are not progress
  const done = fnSource('done');
  assert.match(done, /var counts = !ses\.prova && !ses\.lesson/);
  assert.match(done, /if\(counts\)\{\s*state\.rounds =/);
});
