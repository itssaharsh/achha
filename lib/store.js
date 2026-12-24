// Vercel's private store; without its token (at home) a folder that git does not see.
import { put, get, list } from '@vercel/blob';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
const live = !!process.env.BLOB_READ_WRITE_TOKEN, home = (path) => new URL('../takes/store/' + path, import.meta.url).pathname;
export async function keep(path, data) {
  const text = JSON.stringify(data); if (live) return void await put(path, text, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
  await mkdir(dirname(home(path)), { recursive: true }); await writeFile(home(path), text);
}
export async function read(path) {
  if (live) { const r = await get(path, { access: 'private' }); return r?.stream ? JSON.parse(await new Response(r.stream).text()) : null; }
  return readFile(home(path), 'utf8').then(JSON.parse, () => null);
}
export async function names(folder) {
  if (!live) return readdir(home(folder)).catch(() => []);
  const all = []; let cursor; do { const page = await list({ prefix: folder + '/', cursor }); cursor = page.cursor; all.push(...page.blobs.map((b) => b.pathname.slice(folder.length + 1))); } while (cursor); return all;
}
