// What people heard, counted from their answers. Counted anew at most once an hour, because the free store counts every look.
import { getCache } from '@vercel/functions';
import { tally } from '../lib/answers.js';
import { names } from '../lib/store.js';

export async function GET() {
  const cache = getCache({ namespace: 'achha-heard' }); let now = await cache.get('now').catch(() => null);
  if (!now) { now = tally(await names('heard')); await cache.set('now', now, { ttl: 3600, name: 'heard' }).catch(() => {}); }
  return Response.json(now, { headers: { 'cache-control': 'public, s-maxage=600' } });
}
