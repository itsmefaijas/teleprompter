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
