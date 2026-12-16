/* What the learner reads after answering a round item: the rule applied comes
   first, and anything else about the item goes on its own line, "Adicional:".
   The owner asked for it on 2026-12-16, after a diminutivo item opened with
   the answer and folded a remark about tone into the same sentence.

   So every item carries two fields. e is the rule as it applies here, ending
   on the answer; x, when there is one, is the side note. The renderer adds the
   "Adicional:" label, so the data never carries it. */

const { test } = require('node:test');
const assert = require('node:assert');
const { B, EXAMES, GEN, verbs, fnSource } = require('./_app');
const { PENINSULAR, scan } = require('./_language');

const EX = [];
EXAMES.forEach(x => x.secs.forEach(s => s.items.forEach(it => EX.push(it))));

function made(n) {
  const out = [];
  GEN.forEach(g => { for (let i = 0; i < n; i++) out.push(Object.assign(g.make(), { id: g.id })); });
  return out.concat(verbs.vitems({}));
}
const ALL = B.concat(EX, made(150));

const norm = s => String(s).toLowerCase().replace(/[.,;:!?¿¡“”«»()]/g, '').replace(/\s+/g, ' ').trim();

test('every explanation has a rule, and the side note is a field of its own', () => {
  const bad = [];
  ALL.forEach(it => {
    if (typeof it.e !== 'string' || !it.e.trim()) bad.push(`${it.id}: no e`);
    if ('x' in it && it.x !== '' && typeof it.x !== 'string') bad.push(`${it.id}: x is not text`);
    [it.e, it.x].forEach(t => { if (/adicional/i.test(t || '')) bad.push(`${it.id}: carries its own label`); });
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('the explanation opens with the rule, not with the answer', () => {
  // "Ela mora na cidade. Em + a = na." restates the answer before saying why;
  // the rule has to lead. Short answers (de, a, é) are too common as words to
  // check this way.
  const bad = [];
  ALL.forEach(it => {
    const e = norm(it.e), a = norm(it.a || '');
    const filled = it.q && it.q.includes('___') ? norm(it.q.replace('___', it.a)) : '';
    if (filled && e.startsWith(filled)) bad.push(`${it.id}: ${it.e.slice(0, 60)}`);
    else if (a.length > 4 && a.includes(' ') && e.startsWith(a)) bad.push(`${it.id}: ${it.e.slice(0, 60)}`);
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('the rule stays short: two sentences at most, the rest goes to Adicional', () => {
  const bad = [];
  ALL.forEach(it => {
    const n = it.e.split(/[.!?] (?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“])/).length;
    if (n > 2) bad.push(`${it.id} (${n}): ${it.e.slice(0, 60)}`);
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('the rule does not repeat the sentence already on screen', () => {
  // "...con você va dispõe: você dispõe as cadeiras." The learner is looking at
  // that sentence; the rule ends on the answer, not on the sentence again.
  const bad = [];
  ALL.forEach(it => {
    if (!it.q || !it.q.includes('___')) return;
    const filled = norm(it.q.replace('___', it.a));
    if (filled.split(' ').length > 1 && norm(it.e).includes(filled)) bad.push(`${it.id}: ${it.e.slice(0, 70)}`);
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('never two colons in one sentence, counting the Adicional label', () => {
  // "Adicional: Presente de dispor: disponho, ..." reads as a stutter
  const sentences = t => t.split(/(?<=[.!?]) (?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ“])/);
  const bad = [];
  ALL.forEach(it => {
    const texts = [it.e].concat(it.x ? ['Adicional: ' + it.x] : []);
    texts.forEach(t => sentences(t).forEach(s => {
      if ((s.match(/:/g) || []).length > 1) bad.push(`${it.id}: ${s.slice(0, 70)}`);
    }));
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('a comma sets off the subject before va', () => {
  // "ansiar con você va ansiou" runs the pronoun into the verb
  const bad = ALL.filter(it => /\bcon (eu|você|ele|ela|nós|vocês|eles|elas) va /.test(it.e))
    .map(it => `${it.id}: ${it.e.slice(0, 70)}`);
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('a verb drill names the rule of the tense, not one of its forms again', () => {
  // "El pasado es regular: ansiei." repeats a form and hides the rule; a
  // regular tense gets its endings instead
  const bad = [];
  verbs.vitems({}).forEach(it => {
    const [, vv, t] = it.id.split(':');
    if (t !== 'pres' && t !== 'pret') return;
    const v = verbs.VERBS.find(x => x.v === vv);
    if (/es regular/i.test(it.x || '')) bad.push(`${it.id}: ${it.x.slice(0, 60)}`);
    else if (!v[t] && !/terminaciones/.test(it.x || '')) bad.push(`${it.id}: no endings`);
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);
});

test('the side notes are Latin American Spanish too', () => {
  const found = [];
  ALL.forEach(it => {
    if (!it.x) return;
    scan(it.id + '.x', it.x, found);
    if (PENINSULAR.test(it.x)) found.push(`${it.id}.x: ${it.x.slice(0, 60)}`);
    if (it.x.includes('—')) found.push(`${it.id}.x: em dash`);
  });
  assert.deepStrictEqual(found.slice(0, 8), []);
});

test('the feedback box puts the side note on its own line, labelled', () => {
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const explain = eval('(' + fnSource('explain') + ')');
  const html = explain({ e: 'Frio termina en dos vocales, entonces se usa la regla de -zinho: friozinho.',
                         x: 'Aquí el diminutivo expresa agrado, no tamaño.' });
  assert.ok(html.startsWith('Frio termina en dos vocales'), html);
  assert.match(html, /<span class="extra">Adicional: Aquí el diminutivo/);
  assert.ok(!/extra/.test(explain({ e: 'Em + a = na.' })), 'no empty Adicional line');
});

test('a verb item carries its verb, the tense and the four persons, with the answer marked', () => {
  const items = verbs.vitems({}).concat(GEN.filter(g => /^g-(presente|preterito)$/.test(g.id))
    .flatMap(g => Array.from({ length: 50 }, () => Object.assign(g.make(), { id: g.id }))));
  const bad = [];
  items.forEach(it => {
    const c = it.conj;
    if (!c || !c.v || !c.t || !Array.isArray(c.f) || c.f.length !== 4) bad.push(`${it.id}: no table`);
    else if (c.f[c.i] !== it.a) bad.push(`${it.id}: row ${c.i} is ${c.f[c.i]}, answer ${it.a}`);
  });
  assert.deepStrictEqual(bad.slice(0, 8), []);

  const esc = s => String(s).replace(/[&<>"']/g, ch => '&#' + ch.charCodeAt(0) + ';');
  const VBOX = verbs.VBOX;
  const conjMini = eval('(' + fnSource('conjMini') + ')');
  const explain = eval('(' + fnSource('explain') + ')');
  const html = explain({ e: 'x', conj: { v: 'ansiar', t: 'Pretérito perfeito', f: ['ansiei', 'ansiou', 'ansiamos', 'ansiaram'], i: 1 } });
  assert.match(html, /<span class="vh">ansiar<small>Pretérito perfeito<\/small>/);
  assert.match(html, /class="tr on"><span class="pes">Você \/ Ele \/ Ela<\/span><span class="fo">ansiou</);
});

