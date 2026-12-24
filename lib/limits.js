// How often answers may be saved today. Shared by all server instances of the region through Vercel's Runtime Cache.
import { getCache } from '@vercel/functions';
export const PER_VISITOR = 90, PER_DAY = 900; // a listener saves three times; many people can share one address

// shortcut: read, then write, so two saves in the same moment can count as one; a real database if the limit must be exact
export async function mayWrite(ip, day = new Date().toISOString().slice(0, 10)) {
  const cache = getCache({ namespace: 'achha-answers' }), keys = [day + ' all', day + ' ' + ip], [all, mine] = await Promise.all(keys.map((k) => cache.get(k).then((n) => Number(n) || 0).catch(() => 0)));
  if (all >= PER_DAY || mine >= PER_VISITOR) return false;
  await Promise.all([[keys[0], all], [keys[1], mine]].map(([k, n]) => cache.set(k, n + 1, { ttl: 86400, name: 'saves' }).catch(() => {}))); // named so that no address shows in the dashboard
  return true;
}
