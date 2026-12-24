// Keeps the answers of one listener in the private store. No name, no address.
import { put } from '@vercel/blob';
import { clean } from '../lib/answers.js';
import { mayWrite } from '../lib/limits.js';

export async function POST(req) {
  const text = await req.text(); let b = null; try { b = text.length < 4000 ? clean(JSON.parse(text)) : null; } catch {}
  if (!b) return new Response('not an answer', { status: 400 });
  if (!await mayWrite((req.headers.get('x-forwarded-for') ?? '').split(',')[0])) return new Response('enough for today', { status: 429 });
  await put('round1/' + b.id + '.json', JSON.stringify({ at: new Date().toISOString(), ...b }), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
  return new Response(null, { status: 204 });
}
