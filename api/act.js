// POST {id, who, one}: the voice acts a fresh "achha". POST {keep}: it was sent to a friend, so it is stored. GET ?a=: the friend hears it.
import { getCache } from '@vercel/functions';
import { MOODS } from '../lib/moods.js';
import { take } from '../lib/take.js';
import { mayAct, mayWrite } from '../lib/limits.js';
import { keep, read } from '../lib/store.js';
import { NAMES } from '../public/story.js';
const cache = getCache({ namespace: 'achha-fresh' }), VOICE = { tara: 'VOICE_A', kabir: 'VOICE_D' }, real = (a) => /^[a-z0-9]{12}$/.test(a ?? ''), no = (status, why) => Response.json({ why }, { status });

async function act(who, one) {
  const { from, to, say } = MOODS[one], [text, how] = say[Math.floor(Math.random() * say.length)];
  const r = await fetch('https://api.sarvam.ai/text-to-speech', { method: 'POST', signal: AbortSignal.timeout(6000), headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ model: process.env.TTS_MODEL, text, language_code: 'hi-IN', speaker: process.env[VOICE[who]], speech_sample_rate: 24000, ...how }) });
  if (!r.ok) throw new Error('the voice answered ' + r.status); // the text of the answer stays out of the log and out of the page
  const t = take(Buffer.from((await r.json()).audios[0], 'base64'), who, one === 'secret'); return t && t.seconds >= from && t.seconds <= to ? t : null; // far too long or short: the word broke
}

export async function POST(req) {
  const text = await req.text(); let b = null; try { b = text.length < 300 ? JSON.parse(text) : null; } catch {}
  if (real(b?.keep)) {
    const t = await cache.get(b.keep).catch(() => null); if (!t) return no(404, 'gone');
    await cache.set(b.keep, t, { ttl: 30 * 86400, name: 'sent' }).catch(() => {}); if (await mayWrite(req, b.keep)) await keep('sent/' + b.keep + '.json', t); // the cache alone carries the link if the store is shut
    return new Response(null, { status: 204 });
  }
  if (!Object.hasOwn(NAMES, b?.who ?? '') || !Object.hasOwn(MOODS, b?.one ?? '') || !/^[a-z0-9]{16}$/.test(b.id ?? '')) return no(400, 'what');
  const { over, left } = await mayAct(req, b.id); if (over >= 0) return no(429, over ? 'day' : 'you');
  let t = null; try { t = await act(b.who, b.one) ?? await act(b.who, b.one); } catch (e) { console.log('act', b.who, b.one, e.name, e.message.slice(0, 60)); } if (!t) return no(502, 'voice');
  const a = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join(''), fresh = { who: b.who, one: b.one, wav: t.wav.toString('base64'), shape: t.shape };
  await cache.set(a, fresh, { ttl: 7200, name: 'fresh' }).catch(() => {});
  return Response.json({ a, left, wav: fresh.wav, shape: fresh.shape });
}

export async function GET(req) {
  const a = new URL(req.url).searchParams.get('a'); if (!real(a)) return no(400, 'what');
  const t = await cache.get(a).catch(() => null) ?? await read('sent/' + a + '.json'); if (!t) return no(404, 'gone');
  return Response.json({ wav: t.wav, shape: t.shape }, { headers: { 'cache-control': 'public, s-maxage=86400, max-age=3600' } });
}
