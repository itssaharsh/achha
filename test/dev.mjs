// local server: the static page, and answers kept in takes/answers for trying
import http from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { clean } from '../lib/answers.js';
const type = { html: 'text/html; charset=utf-8', js: 'text/javascript', mp3: 'audio/mpeg', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/api/answer') { let t = ''; for await (const c of req) t += c; const b = clean(JSON.parse(t)); if (!b) return res.writeHead(400).end(); const d = new URL('../takes/answers/', import.meta.url); await mkdir(d, { recursive: true }); await writeFile(new URL(b.id + '.json', d), JSON.stringify(b)); return res.writeHead(204).end(); }
  try { const b = await readFile(new URL('../public' + (p.endsWith('/') ? p + 'index.html' : p), import.meta.url)); res.writeHead(200, { 'content-type': type[p.split('.').pop()] ?? type.html }).end(b); } catch { res.writeHead(404).end(); }
}).listen(+(process.env.PORT ?? 3000), () => console.log('http://localhost:' + (process.env.PORT ?? 3000)));
