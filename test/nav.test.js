/* The back arrow returns to the screen you came from, not to a tab's first
   screen. Screens used to wire their arrow straight to home(), which dropped
   you out of a category or a parent topic. These pin the trail in place. */

const { test } = require('node:test');
const assert = require('node:assert');
const { fnSource, HTML } = require('./_app');

test('no back control is wired straight to home()', () => {
  assert.ok(!/onclick\s*=\s*home\b/.test(HTML), 'an onclick = home is back');
  assert.ok(!/data-back\w*[\s\S]{0,120}?TAB\s*=\s*"[a-z]+";\s*home\(\)/.test(HTML),
    'a back arrow resets the tab instead of stepping back');
});

test('back() steps through the trail, then falls back to the tab', () => {
  const nav = new Function(
    'var NIVEL = "a1", drawn = [];\n'
    + 'function home(){ drawn.push("home:" + NIVEL); }\n'
    + 'var HERE = null, TRAIL = [], SENT = false, SKIP = false, entries = 0;\n'
    + 'var history = {pushState: function(){ entries++; }, back: function(){ entries--; }};\n'
    + fnSource('here') + fnSource('go') + fnSource('back') + fnSource('syncHist')
    + '\nreturn {here:here, go:go, back:back, drawn:drawn, entries:function(){ return entries; }};')();
  const screen = name => () => { nav.drawn.push(name); nav.here(screen(name)); };

  screen('tab')();
  nav.go(screen('categoria'));
  nav.go(screen('assunto'));
  nav.go(screen('aula'));
  // one extra browser entry while deep, so the phone's back stays in the app
  assert.strictEqual(nav.entries(), 1);
  nav.back(); nav.back();
  assert.strictEqual(nav.entries(), 1);
  nav.back();
  // on the module's first screen it is gone, so the phone's back leaves
  assert.strictEqual(nav.entries(), 0);
  nav.back();
  assert.deepStrictEqual(nav.drawn,
    ['tab', 'categoria', 'assunto', 'aula', 'assunto', 'categoria', 'tab', 'home:null']);
});

test('Assuntos opens on the levels, and a category keeps its level on back', () => {
  assert.ok(/NIVEIS\.forEach/.test(fnSource('tabAssuntos')), 'Assuntos lists the levels');
  assert.ok(/NIVEL\s*=\s*niv;\s*categoria\(id\)/.test(fnSource('categoria')),
    'a category redraws inside the level it was opened from');
  assert.ok(/NIVEL/.test(fnSource('catTopics')), 'a category shows only the open level');
});
