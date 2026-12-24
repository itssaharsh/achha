// Keeps the first answers of one listener in the private store. No name, no address.
import { clean, name } from '../lib/answers.js';
import { mayWrite } from '../lib/limits.js';
import { keep } from '../lib/store.js';

export async function POST(req) {
  const text = await req.text(); let b = null; try { b = text.length < 4000 ? clean(JSON.parse(text)) : null; } catch {}
  if (!b) return new Response('not an answer', { status: 400 });
  if (b.ours || b.again) return new Response(null, { status: 204 }); // only a first hearing counts
  if (!await mayWrite(req)) return new Response('enough for today', { status: 429 });
  await keep('heard/' + name(b), { at: new Date().toISOString(), ...b });
  return new Response(null, { status: 204 });
}
