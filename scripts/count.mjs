// Reads the answers of the listeners and applies RULE.md: node --env-file=.env.store scripts/count.mjs [folder to keep a copy in]
import { list, get } from '@vercel/blob';
import { mkdirSync, writeFileSync } from 'node:fs';
import { STORY, MEANINGS } from '../public/story.js';
const all = []; let cursor;
do { const page = await list({ prefix: 'round1/', cursor }); cursor = page.cursor; for (const b of page.blobs) { const r = await get(b.pathname, { access: 'private', useCache: false }); all.push(JSON.parse(await new Response(r.stream).text())); } } while (cursor);
if (process.argv[2]) { mkdirSync(process.argv[2], { recursive: true }); for (const a of all) writeFileSync(process.argv[2] + '/' + a.id + '.json', JSON.stringify(a)); }
const people = all.filter((a) => !a.again && !a.ours && !a.sent);
console.log(all.length, 'saved |', people.length, 'listeners count,', people.filter((a) => a.beats.length === STORY.length).length, 'heard all | left out: ours', all.filter((a) => a.ours).length, 'second go', all.filter((a) => a.again && !a.ours).length);
let passed = 0;
for (const m of Object.keys(MEANINGS)) {
  const takes = STORY.flatMap((s, i) => { if (s.one !== m) return []; const got = people.flatMap((p) => p.beats.filter((b) => b.n === i + 1)), right = got.filter((b) => b.got === m).length, wrong = {}; for (const b of got) if (b.got !== m) wrong[b.got] = (wrong[b.got] ?? 0) + 1; return [{ i: i + 1, who: s.who, of: got.length, right, share: right / got.length, wrong }]; });
  const ok = takes.some((t) => t.of >= 5 && t.share >= 0.8); if (ok) passed++;
  console.log(ok ? 'PASS' : '  - ', m.padEnd(7), takes.map((t) => '#' + t.i + ' ' + t.who + ' ' + t.right + ' of ' + t.of + ' ' + JSON.stringify(t.wrong)).join('   '));
}
console.log(passed, 'of 8 meanings pass; 6 are needed');
