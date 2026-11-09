// Serve the built game (dist/) on this machine: node tools/serve-local.mjs [port]
// Opens nothing itself; play-local.cmd does the build, the serving and the browser.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2]) || 8062;
let gpu = '';
// Audio and model files are sent with a neutral type on purpose: the game fetches them as raw bytes (the browser
// sniffs the audio itself), and download managers (IDM) pop a dialog for every audio/model response otherwise.
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'application/json', '.ogg': 'application/json', '.woff2': 'font/woff2' };
http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  // the page says which graphics card it got (main.ts, local play only), so the server window can show it
  if (p === '/__gpu') {
    if (q.method === 'POST') { let b = ''; q.on('data', c => { b += c; if (b.length > 300) b = b.slice(0, 300); }); q.on('end', () => { gpu = b; console.log('Graphics card in use: ' + (b || 'not reported')); r.writeHead(204); r.end(); }); return; }
    r.writeHead(200, { 'content-type': 'text/plain' }); r.end(gpu); return;
  }
  if (p === '/__quit') { r.writeHead(200); r.end('bye'); setTimeout(() => process.exit(0), 50); return; }  // lets play-local.cmd replace a running server
  const f = path.join(root, p);
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end('not found'); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' });
  fs.createReadStream(f).pipe(r);
}).listen(port, '127.0.0.1', () => console.log(`The game is running at http://127.0.0.1:${port}/  (Ctrl+C to stop)`));
