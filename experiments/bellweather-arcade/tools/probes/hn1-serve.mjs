// Task HN1: serve a built copy on this PC only (from tools/serve-local.mjs, which serves dist/ alone).  node hn1-serve.mjs <port> <build>/out
// GET /__quit stops it.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const port = Number(process.argv[2]) || 8074, root = path.resolve(process.argv[3] ?? '');
if (!fs.existsSync(path.join(root, 'build.json'))) { console.error('no build at ' + root); process.exit(2); }
// (sound and models under a neutral type, as serve-local.mjs does: download managers open a window for them otherwise)
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'application/json', '.ogg': 'application/json', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p === '/__quit') { r.writeHead(200); r.end('bye'); setTimeout(() => process.exit(0), 50); return; }
  if (p === '/__gpu') { q.resume(); r.writeHead(204); r.end(); return; }
  const f = path.join(root, p); if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end('not found'); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`HN1's copy (${JSON.parse(fs.readFileSync(path.join(root, 'build.json'), 'utf8')).id ?? '?'}) is at http://127.0.0.1:${port}/  (close this window to stop)`));
