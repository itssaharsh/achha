// How much may be used today. Shared by all server instances of the region through Vercel's Runtime Cache.
import { getCache } from '@vercel/functions';
const here = new Map(); // counts at once inside this instance, so that a burst cannot slip through before the cache knows of it

// shortcut: read, then write, so two instances in the same moment can count two as one; a real database if the limit must be exact
export async function spend(what, limits, day = new Date().toISOString().slice(0, 10)) {
  const cache = getCache({ namespace: 'achha-' + what }), keys = limits.map(([who]) => day + ' ' + who), full = keys.map((k) => what + ' ' + k); if (here.size > 5000) here.clear();
  const mine = full.map((k) => { const n = here.get(k) ?? 0; here.set(k, n + 1); return n; }), seen = await Promise.all(keys.map((k) => cache.get(k).then((n) => Number(n) || 0).catch(() => 0))), used = mine.map((n, i) => Math.max(n, seen[i]));
  const over = used.findIndex((n, i) => n >= limits[i][1]); if (over >= 0) { full.forEach((k) => here.set(k, here.get(k) - 1)); return { over, left: 0 }; }
  await Promise.all(keys.map((k, i) => { here.set(full[i], Math.max(here.get(full[i]) ?? 0, used[i] + 1)); return cache.set(k, used[i] + 1, { ttl: 86400, name: what }).catch(() => {}); })); // named so that no address shows in the dashboard
  return { over: -1, left: limits[0][1] - used[0] - 1 };
}
export const address = (req) => 'at ' + (req.headers.get('x-forwarded-for') ?? '').split(',')[0];
export const mayWrite = async (req, what) => (await spend('writes', [[what, 1], [address(req), 100], ['all', 250]])).over < 0; // the same play or the same sent take is written once; the month's limit is in store.js
export const mayAct = (req, id) => spend('acts', [['id ' + id, 5], [address(req), 40], ['all', 150]]); // each fresh "achha" costs money; many phones can share one address
