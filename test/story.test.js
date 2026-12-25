import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STORY, SENT, MEANINGS } from '../public/story.js';
import { clean, forChart, name, tally } from '../lib/answers.js';
import { take } from '../lib/take.js';
import { spend, mayWrite } from '../lib/limits.js';
import { room } from '../lib/store.js';
import { MOODS } from '../lib/moods.js';
import { passes } from '../lib/rule.js';

test('each of the 8 meanings is said once by each voice, and has a clip', () => {
  assert.equal(STORY.length, 16);
  for (const m of Object.keys(MEANINGS)) assert.deepEqual(STORY.filter((s) => s.one === m).map((s) => s.who).sort(), ['kabir', 'tara'], m);
  STORY.forEach((s, i) => assert.ok(existsSync(new URL('../public/clips/' + (i + 1) + '.mp3', import.meta.url))));
});
test('three different choices, and never two that sound alike', () => {
  const near = [['happy', 'angry'], ['happy', 'gotit'], ['bored', 'hurt'], ['doubt', 'gotit'], ['doubt', 'happy']];
  for (const s of [...STORY, ...Object.values(SENT)]) { assert.equal(new Set([s.one, ...s.or]).size, 3); for (const p of near) assert.ok(!(p.includes(s.one) && s.or.some((o) => p.includes(o))), s.line[1]); }
});
const good = { id: 'abcdefgh12345678', beats: [{ n: 1, got: 'doubt', plays: 1, ms: 900 }] };
test('a real answer passes, and only known fields stay', () => {
  assert.deepEqual(clean({ ...good, name: 'x' }), { id: good.id, again: false, ours: false, sent: false, beats: good.beats });
});
test('nonsense is refused', () => {
  for (const b of [null, {}, { ...good, id: '../x' }, { ...good, beats: [] }, { ...good, beats: [good.beats[0], good.beats[0]] }, { ...good, beats: [{ n: 1, got: 'happy' }] }, { ...good, beats: [{ n: 17, got: 'happy' }] }]) assert.equal(clean(b), null);
});
test('a take passes only with five people, 80 percent, and clearly more than the text gives away', () => {
  assert.ok(passes(4, 5, 0.25)); assert.ok(passes(5, 5, 0.5)); assert.ok(passes(12, 15, 0.5));
  assert.ok(!passes(4, 4, 0)); assert.ok(!passes(7, 10, 0)); assert.ok(!passes(4, 5, 0.5));
});
test('the chart counts every answer once, and the longer file of one listener', () => {
  const right = (n) => ({ n, got: STORY[n - 1].one }), wrong = (n) => ({ n, got: STORY[n - 1].or[0] }), a = 'a'.repeat(16), b = 'b'.repeat(16);
  const { people, said } = tally([name({ id: a, beats: [right(1)] }), name({ id: a, beats: [right(1), wrong(2)] }), name({ id: b, beats: [wrong(1)] }), 'nonsense.json', a + '.x99.json']);
  assert.equal(people, 2); assert.deepEqual(said.tara.doubt, { doubt: 1, laugh: 1 }); assert.deepEqual(said.kabir.gotit, { laugh: 1 });
  assert.equal(Object.values(said).flatMap((w) => Object.values(w)).flatMap((h) => Object.values(h)).reduce((x, y) => x + y, 0), 3);
});
test('a fresh take is cut to the sound, and silence is refused', () => {
  const wav = (from, to, all) => { const b = Buffer.alloc(44 + all * 48000); b.write('RIFF....WAVEfmt ', 0); b.writeUInt32LE(16, 16); b.writeUInt32LE(24000, 24); b.write('data', 36); for (let i = from * 24000; i < to * 24000; i++) b.writeInt16LE(Math.round(9000 * Math.sin(i / 24000 * 2 * Math.PI * 220)), 44 + i * 2); return b; };
  const t = take(wav(1, 2, 4), 'tara'); assert.ok(Math.abs(t.seconds - 1.1) < 0.03); assert.equal(t.shape[0].length, t.shape[1].length);
  const want = 99 * Math.log(220 / 150) / Math.log(520 / 150), got = t.shape[1][20]; assert.ok(Math.abs(got - want) < 5, got + ' for ' + want);
  assert.equal(take(wav(0, 0, 1), 'kabir'), null);
});
test('a limit holds, also for a burst', async () => {
  const got = await Promise.all(Array.from({ length: 9 }, () => spend('test', [['me', 3], ['all', 100]]))); assert.equal(got.filter((g) => g.over < 0).length, 3); assert.equal((await spend('test', [['you', 3], ['all', 4]])).over, -1); assert.equal((await spend('test', [['you', 3], ['all', 4]])).over, 1);
});
test('every meaning can be acted', () => assert.deepEqual(Object.keys(MOODS).sort(), Object.keys(MEANINGS).sort()));
test('the store stops by itself at 1,800 uploads in 30 days', () => {
  const now = Date.now(), files = (n, days) => Array.from({ length: n }, (_, i) => ['heard/' + i, now - days * 86400e3]);
  assert.ok(room(files(1799, 1), now)); assert.ok(!room(files(1800, 1), now)); assert.ok(room([...files(1799, 29), ...files(500, 31)], now));
});
test('one play is written once', async () => {
  const req = new Request('http://x', { headers: { 'x-forwarded-for': '9' } }); assert.equal(await mayWrite(req, 'play'), true); assert.equal(await mayWrite(req, 'play'), false); assert.equal(await mayWrite(req, 'other'), true);
});
test('scenes whose line tells the answer stay out of the chart', () => {
  const beats = STORY.map((s, i) => ({ n: i + 1, got: s.one })), { said } = tally([name({ id: 'c'.repeat(16), beats: forChart({ beats }) })]);
  assert.deepEqual([said.kabir.gotit, said.kabir.secret, said.kabir.angry], [{}, {}, {}]); assert.deepEqual(said.tara.gotit, { gotit: 1 }); assert.equal(forChart({ beats }).length, 13);
  for (const n in SENT) { assert.deepEqual([SENT[n].who, SENT[n].one], [STORY[n - 1].who, STORY[n - 1].one]); assert.notDeepEqual(SENT[n].line, STORY[n - 1].line); } // the same clip after another line
  const b = { id: 'd'.repeat(16), beats: [{ n: 2, got: 'hurt', plays: 1, ms: 1 }] }; assert.equal(clean(b), null); assert.equal(forChart(clean({ ...b, sent: true })).length, 1); // only a friend is offered this choice, and it counts
});
