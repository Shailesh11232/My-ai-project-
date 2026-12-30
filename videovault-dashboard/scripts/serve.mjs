// Tiny local web server, no install needed: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
export function serve(port = 0) {
  return new Promise((ok, fail) => {
    const s = createServer(async (req, res) => {
      try {
        const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
        if (!file.startsWith(ROOT + sep) || file.includes(sep + '.')) throw 0;
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
      } catch { res.writeHead(404).end('Not found'); }
    }).on('error', fail).listen(port, '127.0.0.1', () => ok({ url: `http://localhost:${s.address().port}/`, close: () => s.close() }));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(+process.argv[2] || 8080).then(s => console.log(`Office khula hai: ${s.url}`), e => { console.error(e.message); process.exit(1); });
