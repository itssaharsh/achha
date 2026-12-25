// Keeps the answers of one finished play in the private store. No name, no address. The player is never told if it could not be stored.
import { clean, forChart, name } from '../lib/answers.js';
import { mayWrite } from '../lib/limits.js';
import { keep } from '../lib/store.js';

export async function POST(req) {
  const text = await req.text(); let b = null; try { b = text.length < 4000 ? clean(JSON.parse(text)) : null; } catch {}
  if (!b) return new Response('not an answer', { status: 400 });
  const beats = forChart(b.beats);
  if (beats.length && !b.ours && !b.again && await mayWrite(req, b.id)) await keep('heard/' + name({ ...b, beats }), { at: new Date().toISOString(), ...b }); // only a first hearing counts
  return new Response(null, { status: 204 });
}
