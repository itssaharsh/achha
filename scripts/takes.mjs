// Makes takes of one word, "अच्छा", for each meaning. node --env-file=.env scripts/takes.mjs [rounds] [only takes whose name matches]
// A recipe may start with a sentence before the bar: the voice acts it to get into the feeling, and scripts/measure.py drops it.
// scripts/words.mjs asks speech to text if the word is still there. Voices come from the settings (VOICE_A, VOICE_B, ...).
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
const key = { 'api-subscription-key': process.env.SARVAM_API_KEY }, dir = new URL('../takes/raw/', import.meta.url).pathname; mkdirSync(dir, { recursive: true });
const recipes = JSON.parse(readFileSync(new URL('recipes.json', import.meta.url))), voices = Object.keys(process.env).filter((k) => /^VOICE_[A-Z]$/.test(k)).sort();
async function call(path, init) {
  for (let k = 1; ; k++) {
    const r = await fetch('https://api.sarvam.ai' + path, { method: 'POST', ...init, signal: AbortSignal.timeout(60000) });
    if (r.ok) return r.json();
    if (k === 8) throw new Error(path + ' ' + r.status + ' ' + (await r.text()).slice(0, 200));
    await new Promise((ok) => setTimeout(ok, 1000 * (Number(r.headers.get('retry-after')) || 5 * k)));
  }
}
const jobs = []; let chars = 0;
for (let round = 0; round < +(process.argv[2] ?? 1); round++) for (const v of voices) for (const [m, list] of Object.entries(recipes)) list.forEach((r, i) => { const [text, opt] = [r].flat(); jobs.push({ f: dir + [m, v.at(-1).toLowerCase(), i, round].join('-'), text, opt, speaker: process.env[v] }); });
const todo = jobs.filter((j) => !existsSync(j.f + '.json') && RegExp(process.argv[3] ?? '').test(j.f));
await Promise.all([0, 1, 2, 3, 4].map(async () => { while (todo.length) { const { f, text, opt, speaker } = todo.shift(); try {
  const said = text.replace(' ... |', ' ...').replace('|', '');
  const a = await call('/text-to-speech', { headers: { ...key, 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.TTS_MODEL, text: said, language_code: 'hi-IN', speaker, speech_sample_rate: 24000, ...opt }) });
  const wav = Buffer.from(a.audios[0], 'base64'); writeFileSync(f + '.wav', wav); chars += [...said].length;
  writeFileSync(f + '.json', JSON.stringify({ text, opt })); } catch (e) { console.log(f.split('/').at(-1), e.message); } } }));
console.log(jobs.length, 'takes,', chars, 'new characters');
