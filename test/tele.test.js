const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../tele.js');
const script = 'Welcome to the shop.\n\nToday we fix brakes. [pause] Ready? [pause 5] Let us go.';
test('words, pauses, duration', () => {
  assert.equal(T.words(script), 12);
  assert.equal(T.pauses(script), 7);
  assert.equal(T.duration('one two three', 60), 3);
  assert.equal(T.fmt(T.duration(script, 150)), '0:12');
  assert.equal(T.fmt(125), '2:05');
});
test('speed and direction', () => {
  assert.equal(T.pxPerSecond(1200, 'a b c d e f', 120), 400);
  assert.equal(T.dir('مرحبا بكم في المتجر'), 'rtl');
  assert.equal(T.dir('നമസ്കാരം Hello'), 'ltr');
  assert.equal(T.clampSpeed(999), 400); assert.equal(T.clampSpeed(144), 140);
});
test('blocks', () => {
  const b = T.blocks(script);
  assert.deepEqual(b.map(x => x.type), ['text', 'text', 'pause', 'text', 'pause', 'text']);
  assert.equal(b[4].seconds, 5);
});

test('target length and fits', () => {
  assert.equal(T.wpmFor('one two three four five six', 3), 120);
  assert.equal(T.wpmFor('a b [pause 5]', 4), null);
  const f = T.fits('word '.repeat(150), 150); assert.deepEqual(f.map(x => x.ok), [false, false, true, true, true]);
});

test('emphasis and notes', () => {
  assert.deepEqual(T.segments('This is *really* important [note: smile] okay'), [{ t: 'text', v: 'This is ' }, { t: 'em', v: 'really' }, { t: 'text', v: ' important ' }, { t: 'note', v: 'smile' }, { t: 'text', v: ' okay' }]);
  assert.equal(T.words('Say this [note: look at camera] now'), 3);
});

test('split into reel parts', () => {
  const p = ['a '.repeat(50), 'b '.repeat(50), 'c '.repeat(50)].join('\n\n');
  const parts = T.chunk(p, 45, 150);
  assert.deepEqual(parts.map(x => x.seconds), [40, 20]); assert.ok(parts.every(x => !x.over));
  assert.equal(T.chunk('x '.repeat(300), 30, 150)[0].over, true);
});
