/* The Exame tab: levels, and the teacher's own paper.

   The A1 paper is a replica, so its shape is the test: seven parts, the
   number of blanks each part had, and points that add up to 10. A blank lost
   in an edit would quietly change every mark it gives. */

const { test } = require('node:test');
const assert = require('node:assert');
const { TOPICS, PROVAS, EXAMES, NIVEIS, answers } = require('./_app');
const { scan } = require('./_language');

const levels = new Set(NIVEIS.map(n => n.id));
const topics = new Set(TOPICS.map(t => t.id));

test('every prova and exame belongs to a level that exists', () => {
  PROVAS.forEach(p => assert.ok(levels.has(p.nivel), p.id + ' nivel ' + p.nivel));
  EXAMES.forEach(x => assert.ok(levels.has(x.nivel), x.id + ' nivel ' + x.nivel));
});

test('every topic that names a level names one that exists', () => {
  TOPICS.forEach(t => assert.ok(!t.nivel || levels.has(t.nivel), t.id + ' nivel ' + t.nivel));
});

test('the A1 final has the paper\'s seven parts, blanks and points', () => {
  const x = EXAMES.find(e => e.id === 'final-a1');
  assert.ok(x, 'final-a1 missing');
  assert.deepStrictEqual(x.secs.map(s => s.items.length), [16, 6, 6, 6, 6, 6, 5]);
  assert.deepStrictEqual(x.secs.map(s => s.pts), [2, 1, 1.5, 1.5, 1.5, 1.5, 1]);
  assert.strictEqual(x.secs.reduce((a, s) => a + s.pts, 0), 10);
});

test('exame items are complete, unique and accept their own answers', () => {
  const seen = new Set();
  EXAMES.forEach(x => x.secs.forEach(s => {
    assert.ok(topics.has(s.topic), s.name + ': topic ' + s.topic);
    s.items.forEach(it => {
      assert.ok(it.id && it.q && it.a && it.e && it.t, JSON.stringify(it));
      assert.ok(!seen.has(it.id), 'repeated id ' + it.id);
      seen.add(it.id);
      assert.ok(topics.has(it.t), it.id + ': topic ' + it.t);
      const w = Object.assign({ k: 'w' }, it);
      [it.a].concat(it.alt || []).forEach(v => assert.ok(answers.correct(w, v), it.id + ': ' + v));
      // a cloze blank has to be visible; the plural part rewrites whole sentences
      if (s.topic !== 'plurais') assert.ok(it.q.includes('___'), it.id + ' has no blank');
    });
  }));
});

test('exame text has no English and no em dash', () => {
  const found = [];
  EXAMES.forEach(x => {
    [x.name, x.note].concat(x.secs.map(s => s.name)).forEach((v, i) => {
      if (v.includes('—')) found.push(x.id + ' dash: ' + v);
    });
    x.secs.forEach(s => s.items.forEach(it => {
      scan(it.id + '.e', it.e, found);
      ['q', 'a', 'e'].forEach(k => { if (it[k].includes('—')) found.push(it.id + '.' + k); });
    }));
  });
  assert.deepStrictEqual(found.slice(0, 8), []);
});
