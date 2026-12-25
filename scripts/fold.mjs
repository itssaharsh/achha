// Once, after the listening test: puts its answers into the chart of the page, all 16 scenes, because no line of the test gave the answer away. node --env-file=.env.store scripts/fold.mjs [scenes whose take was changed since, e.g. 3,7] [go]
import { list, get } from '@vercel/blob';
import { name } from '../lib/answers.js';
import { keep } from '../lib/store.js';
const args = process.argv.slice(2), changed = (args.find((a) => /^[\d,]+$/.test(a)) ?? '').split(',').map(Number), go = args.includes('go'); let people = 0, stored = 0, cursor;
do { const page = await list({ prefix: 'round1/', cursor }); cursor = page.cursor; for (const b of page.blobs) {
  const a = JSON.parse(await new Response((await get(b.pathname, { access: 'private', useCache: false })).stream).text()), beats = a.beats.filter((x) => !changed.includes(x.n)); if (a.ours || a.again || !beats.length) continue;
  people++; if (go && await keep('heard/' + name({ ...a, beats }), { ...a, beats })) stored++;
} } while (cursor);
console.log(people, 'listeners', go ? ', stored in the chart: ' + stored : 'would go into the chart; add "go" to do it');
