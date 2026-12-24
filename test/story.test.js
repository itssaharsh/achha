import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STORY, MEANINGS } from '../public/story.js';
import { clean } from '../lib/answers.js';
import { passes } from '../lib/rule.js';

test('each of the 8 meanings is said once by each voice, and has a clip', () => {
  assert.equal(STORY.length, 16);
  for (const m of Object.keys(MEANINGS)) assert.deepEqual(STORY.filter((s) => s.one === m).map((s) => s.who).sort(), ['kabir', 'tara'], m);
  STORY.forEach((s, i) => assert.ok(existsSync(new URL('../public/clips/' + (i + 1) + '.mp3', import.meta.url))));
});
test('three different choices, and never two that sound alike', () => {
  const near = [['happy', 'angry'], ['happy', 'gotit'], ['bored', 'hurt'], ['doubt', 'gotit'], ['doubt', 'happy']];
  for (const s of STORY) { assert.equal(new Set([s.one, ...s.or]).size, 3); for (const p of near) assert.ok(!(p.includes(s.one) && s.or.some((o) => p.includes(o))), s.line[1]); }
});
const good = { id: 'abcdefgh12345678', beats: [{ n: 1, got: 'doubt', plays: 1, ms: 900 }] };
test('a real answer passes, and only known fields stay', () => {
  assert.deepEqual(clean({ ...good, name: 'x' }), { id: good.id, round: 1, again: false, ours: false, sent: false, beats: good.beats });
});
test('nonsense is refused', () => {
  for (const b of [null, {}, { ...good, id: '../x' }, { ...good, beats: [] }, { ...good, beats: [good.beats[0], good.beats[0]] }, { ...good, beats: [{ n: 1, got: 'happy' }] }, { ...good, beats: [{ n: 17, got: 'happy' }] }]) assert.equal(clean(b), null);
});
test('a take passes only with five people, 80 percent, and clearly more than the text gives away', () => {
  assert.ok(passes(4, 5, 0.25)); assert.ok(passes(5, 5, 0.5)); assert.ok(passes(12, 15, 0.5));
  assert.ok(!passes(4, 4, 0)); assert.ok(!passes(7, 10, 0)); assert.ok(!passes(4, 5, 0.5));
});
