// Does speech to text still hear the word in the most typical takes? node --env-file=.env scripts/words.mjs [how many of each meaning and voice]
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../takes/', import.meta.url).pathname, all = JSON.parse(readFileSync(dir + 'measures.json')), many = Number(process.argv[2] ?? 8);
let known = {}; try { known = JSON.parse(readFileSync(dir + 'words.json')); } catch {}
const groups = Object.groupBy(all.filter((r) => r.own !== undefined && !r.note), (r) => r.m + r.v), todo = Object.values(groups).flatMap((g) => g.sort((a, b) => (b.own - b.far / 40) - (a.own - a.far / 40)).slice(0, many)).filter((r) => !known[r.name]);
let secs = 0;
await Promise.all([0, 1, 2, 3].map(async () => { for (let r; (r = todo.shift());) for (let k = 1; k < 8; k++) {
  const form = new FormData(); form.set('file', new Blob([readFileSync(dir + 'cut/' + r.name + '.wav')], { type: 'audio/wav' }), 'a.wav'); form.set('model', 'saaras:v4'); form.set('language_code', 'hi-IN'); form.set('mode', 'transcribe');
  const a = await fetch('https://api.sarvam.ai/speech-to-text', { method: 'POST', headers: { 'api-subscription-key': process.env.SARVAM_API_KEY }, body: form });
  if (a.ok) { known[r.name] = (await a.json()).transcript; secs += r.dur; break; }
  await new Promise((ok) => setTimeout(ok, 3000 * k));
} }));
writeFileSync(dir + 'words.json', JSON.stringify(known, null, 1)); console.log(Object.keys(known).length, 'checked,', Math.round(secs), 'seconds');
