// local server: the static page and the real functions of api/; answers and sent takes are kept in takes/store. With --env-file=.env the live voice works too.
import http from 'node:http'; import { readFile } from 'node:fs/promises';
const type = { html: 'text/html; charset=utf-8', js: 'text/javascript', mp3: 'audio/mpeg', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', json: 'application/json' }, port = +(process.env.PORT ?? 3000);
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname, api = /^\/api\/(\w+)$/.exec(p)?.[1];
  try {
    if (api) {
      const parts = []; for await (const c of req) parts.push(c); const f = (await import('../api/' + api + '.js'))[req.method];
      const r = await f(new Request('http://localhost' + req.url, { method: req.method, headers: { 'x-forwarded-for': '1' }, body: parts.length ? Buffer.concat(parts) : undefined })); return res.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
    }
    const b = await readFile(new URL('../public' + (p.endsWith('/') ? p + 'index.html' : p), import.meta.url)); res.writeHead(200, { 'content-type': type[p.split('.').pop()] ?? type.html }).end(b);
  } catch (e) { if (api) console.log(e.message); res.writeHead(404).end(); }
}).listen(port, () => console.log('http://localhost:' + port));
