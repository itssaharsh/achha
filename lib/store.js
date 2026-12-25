// Vercel's private store; without its token (at home) a folder that git does not see. No player ever waits for it: if it fails or the month is used up, only the chart stands still.
import { put, get, list } from '@vercel/blob';
import { getCache } from '@vercel/functions';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
const live = !!process.env.BLOB_READ_WRITE_TOKEN, home = (path) => new URL('../takes/store/' + path, import.meta.url).pathname, soon = (ms) => ({ abortSignal: AbortSignal.timeout(ms) });
const HOUR = 3600e3, cache = getCache({ namespace: 'achha-book' }), FILES = 'files ' + (process.env.VERCEL_DEPLOYMENT_ID ?? ''), note = (book) => cache.set(FILES, book, { ttl: 60 * 86400, name: 'book' }).catch(() => {});

// The free plan shuts the store for 30 days after 2,000 uploads and lists in a month. We stop at 1,800 uploads; the rest is for the daily list.
export const room = (files, now = Date.now()) => files.filter(([, at]) => now - at < 30 * 24 * HOUR).length < 1800;

async function every() {
  const files = []; if (!live) { for (const p of await readdir(home(''), { recursive: true }).catch(() => [])) if (p.endsWith('.json')) files.push([p, (await stat(home(p))).mtimeMs]); return files; }
  let cursor; do { const page = await list({ cursor, ...soon(8000) }); cursor = page.cursor; files.push(...page.blobs.map((b) => [b.pathname, new Date(b.uploadedAt).getTime()])); } while (cursor); return files;
}
// What is in the store: asked once a day and after every deployment, in between our own uploads are added. If the store does not answer, the last list stays and we ask again in an hour.
// shortcut: two uploads in the same moment can leave one out until the next day's list; a real database if the chart must be exact at once
async function book() {
  const old = await cache.get(FILES).catch(() => null); if (old && Date.now() - old.at < 24 * HOUR) return old;
  let now; try { now = { at: Date.now(), files: await every() }; } catch (e) { console.log('no list', e.name); now = { at: Date.now() - 23 * HOUR, files: old?.files ?? [], shut: true }; }
  await note(now); return now;
}
// true if it is stored; never throws
export async function keep(path, data) {
  try {
    const { shut, files } = await book(); if (shut || !room(files)) return false; const text = JSON.stringify(data);
    if (live) await put(path, text, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', ...soon(8000) }); else { await mkdir(dirname(home(path)), { recursive: true }); await writeFile(home(path), text); }
    const now = await book(); await note({ ...now, files: [...now.files, [path, Date.now()]] }); return true;
  } catch (e) { console.log('not stored', e.name); return false; }
}
export async function read(path) {
  if (!live) return readFile(home(path), 'utf8').then(JSON.parse, () => null);
  try { const r = await get(path, { access: 'private', ...soon(3000) }); return r?.stream ? JSON.parse(await new Response(r.stream).text()) : null; } catch (e) { console.log('not read', e.name); return null; }
}
export const names = async (folder) => (await book()).files.filter(([p]) => p.startsWith(folder + '/')).map(([p]) => p.slice(folder.length + 1));
