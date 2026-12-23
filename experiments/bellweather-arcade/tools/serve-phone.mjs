// (task PH1) The first level on a phone at home. play-phone.cmd starts it; only Desmic does. It builds the game into phone/dist
// (never into dist/, which the PC game is served from), serves that on the Wi-Fi address of this computer and shows the address.
//   node tools/serve-phone.mjs                  the home link: any device on the same Wi-Fi can open it while this runs
//   node tools/serve-phone.mjs here             all of it on this computer only (127.0.0.2)
//   node tools/serve-phone.mjs here --built D   the same with a build that exists already
// It changes no Windows setting. It has no /__quit and no /__gpu (those are serve-local.mjs's, for the PC game alone).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import zlib from 'node:zlib';
import { createHash } from 'node:crypto'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { promisify } from 'node:util';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const FILE = fileURLToPath(import.meta.url), GAME = path.join(path.dirname(FILE), '..');
const PORTS = [8063, 8064, 8065, 8066, 8067];   // the first free one

// ---------- which address a phone can reach ----------
const NOT_A_NETWORK = /vethernet|wsl|hyper-v|virtualbox|vmware|docker|loopback|bluetooth|npcap/i;
const VPN = /vpn|tailscale|zerotier|wireguard|nord|proton|surfshark|warp|hamachi|mullvad|windscribe|forti|anyconnect|globalprotect|wintun|\btap\b|\btun\b|\bppp/i;
const HOME = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
export function findNetwork(all = os.networkInterfaces()) {
  const rows = Object.entries(all).flatMap(([name, list]) => (list ?? []).filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ name, address: a.address })));
  const vpn = rows.find(r => VPN.test(r.name))?.name ?? null, real = rows.filter(r => !VPN.test(r.name) && !NOT_A_NETWORK.test(r.name));
  // this laptop's own Mobile hotspot first (it is only on for the phone's sake), then Wi-Fi, then a cable
  const rank = r => r.address === '192.168.137.1' ? 0 : /wi-?fi|wlan|wireless/i.test(r.name) ? 1 : /ethernet/i.test(r.name) ? 2 : 3;
  const best = real.filter(r => HOME.test(r.address)).sort((a, b) => rank(a) - rank(b))[0];
  return { address: best?.address ?? null, hotspot: best?.address === '192.168.137.1', vpn, open: !best && real.length > 0 };
}

// ---------- the bare address becomes the level ----------
/** runs in the page before the game: the level's settings are filled in, whatever the address names itself wins, and a quality he
 *  chose in the game's settings on that phone, Auto too, is kept for the next time (PH1-R1). On a phone Auto is Medium, and is not
 *  measured. vlLost (PH1-R19): the game's main file never came, so nothing of the game can speak; the lab's line stands where its
 *  caret was (index.html, `#loading i`), in the same words as tools/hosted/level.js, and a touch anywhere tries again */
const LEVEL = JSON.parse(fs.readFileSync(path.join(GAME, 'tools/hosted/level.json'), 'utf8'));
export const START = `<script>(function(){var u=new URL(location.href),q=u.searchParams,s=null;try{s=localStorage.getItem('bellweather.graphics')}catch(e){}`
  /* (PH1-R1) */ + `if(!q.has('quality'))q.set('quality',q.has('auto')||s==='auto'?'auto':/^(low|medium|high)$/.test(s)?s:'${LEVEL.quality}');`
  /* (PH1-R1) */ + `if(q.get('quality')==='auto'&&matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<820)q.set('auto','medium');`
  + `new URLSearchParams('${LEVEL.settings}').forEach(function(v,k){if(!q.has(k))q.set(k,v)});history.replaceState(history.state,'',u)})();`
  + `function vlLost(){var l=document.getElementById('loading'),t;if(!l||l.dataset.held)return;l.hidden=false;l.dataset.held='1';l.textContent='';t=l.appendChild(document.createElement('span'));t.style.cssText='position:absolute;left:calc(50% - 14.3em);top:calc(50% - 4.3em);white-space:pre;font-size:clamp(17px,min(5vh,3.2vw),58px)';t.textContent='> The game could not load. Try again.';l.style.cursor='pointer';l.onclick=function(){location.reload()}}</script>`;
/** the page as it is sent. The main script is found by its kind: its name changes with every build */
const dress = html => html.replace('<head>', () => '<head>' + START).replace(/<title>.*?<\/title>/, '<title>Bellweather · The First Words</title>') /* (PH1-R5) */
  .replace(/<script type="module"(?=[^>]*\ssrc=)/, '$& onerror="vlLost()"') /* (PH1-R19) */;

// ---------- the server (in a thread of its own: a click into a Windows console window can stop whatever prints there) ----------
// (neutral types for models and sound, as in serve-local.mjs: download managers pop up a dialog otherwise)
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.glb': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'application/json', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const gzip = promisify(zlib.gzip);
export function makeServer(folder, tell = () => {}) {
  const root = path.resolve(folder), known = new Map(), here = new Set();
  const load = async f => {   // a file, its tag (from what is in it: a rebuild that changes nothing is not sent again) and its packed form
    const st = await fs.promises.stat(f); if (!st.isFile()) throw Error('not a file');
    const key = st.mtimeMs + ' ' + st.size, hit = known.get(f), get = async () => { const b = await fs.promises.readFile(f); return f === path.join(root, 'index.html') ? Buffer.from(dress(b.toString('utf8'))) : b; };
    if (hit?.key === key) return { ...hit, body: hit.packed ?? await get() };
    const plain = await get(), packed = /\.(js|css|json|html)$/.test(f) ? await gzip(plain, { level: 5 }) : null;
    const entry = { key, tag: 'W/"' + createHash('sha1').update(plain).digest('hex').slice(0, 20) + '"', packed }; known.set(f, entry);
    return { ...entry, body: packed ?? plain };
  };
  const answer = async (q, r) => {
    const from = q.socket.remoteAddress, say = (code, text) => { r.writeHead(code, { 'content-type': 'text/plain', 'x-bellweather': 'phone' }); r.end(text); };
    if (q.method !== 'GET' && q.method !== 'HEAD') return say(405, 'not here');
    let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return say(400, 'not an address'); }
    if (p.endsWith('/')) p += 'index.html';
    // only plain names under the build: no drive, no backslash, no hidden file, nothing outside
    if (/[\\:\0]/.test(p) || p.split('/').some(n => n.startsWith('.'))) return say(404, 'not found');
    const f = path.join(root, p); if (!f.startsWith(root + path.sep)) return say(404, 'not found');
    let d; try { d = await load(f); } catch { tell({ kind: 'missing', path: p, from }); return say(404, 'not found'); }
    const head = { 'content-type': TYPES[path.extname(f).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-cache', etag: d.tag, 'x-content-type-options': 'nosniff', 'x-bellweather': 'phone', vary: 'accept-encoding' };
    if (p === '/index.html' && !q.headers['x-self']) tell({ kind: 'open', from, agent: String(q.headers['user-agent'] ?? '') });
    if (q.headers['if-none-match'] === d.tag) { r.writeHead(304, head); r.end(); return; }
    let body = d.body;
    if (d.packed) { if (/\bgzip\b/.test(q.headers['accept-encoding'] ?? '')) head['content-encoding'] = 'gzip'; else body = zlib.gunzipSync(body); }
    head['content-length'] = body.length; r.writeHead(200, head); r.end(q.method === 'HEAD' ? undefined : body);
    if (!q.headers['x-self']) r.on('finish', () => tell({ kind: 'sent', from, bytes: body.length }));
  };
  return http.createServer((q, r) => { answer(q, r).catch(() => { if (!r.headersSent) r.writeHead(500); r.end(); }); });
}
if (!isMainThread) {
  const { root, address, port } = workerData, s = makeServer(root, m => parentPort.postMessage(m));
  s.on('error', e => parentPort.postMessage({ kind: 'error', code: e.code })); s.listen(port, address, () => parentPort.postMessage({ kind: 'up' }));
}

// ---------- the window ----------
const DIGITS = { 0: '███ █ █ █ █ █ █ ███', 1: ' █  ██   █   █  ███', 2: '███   █ ███ █   ███', 3: '███   █ ███   █ ███', 4: '█ █ █ █ ███   █   █', 5: '███ █   ███   █ ███', 6: '███ █   ███ █ █ ███', 7: '███   █   █   █   █', 8: '███ █ █ ███ █ █ ███', 9: '███ █ █ ███   █ ███' };
export function big(text) {
  const rows = ['', '', '', '', ''];
  for (const c of text) for (let y = 0; y < 5; y++) rows[y] += (c === '.' ? (y === 4 ? '█' : ' ') : c === ':' ? (y === 1 || y === 3 ? '█' : ' ') : DIGITS[c].slice(y * 4, y * 4 + 3)) + ' ';
  return rows.map(r => '   ' + r.trimEnd()).join('\n');
}
const say = (...lines) => console.log(lines.map(l => l && '  ' + l).join('\n'));
const clock = () => new Date().toTimeString().slice(0, 5);
const ask = (address, port, headers = {}) => new Promise(done => { const q = http.get({ host: address, port, path: '/', headers: { 'x-self': '1', ...headers }, timeout: 4000 }, r => { r.resume(); done(r); }); q.on('timeout', () => q.destroy()); q.on('error', () => done(null)); });
const free = (address, port) => new Promise(done => { const s = http.createServer(); s.on('error', () => done(false)); s.listen(port, address, () => s.close(() => done(true))); });

function build(to) {
  return new Promise(done => {
    let out = ''; const c = spawn(process.execPath, [path.join(GAME, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', to, '--emptyOutDir', '--logLevel', 'warn'], { cwd: GAME });
    c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; }); c.on('error', e => done({ ok: false, out: String(e) })); c.on('close', code => done({ ok: code === 0, out }));
  });
}

async function main() {
  const args = process.argv.slice(2), here = args.includes('here'), given = args.includes('--built') ? path.resolve(args[args.indexOf('--built') + 1] ?? '') : null;
  const bad = args.find((a, i) => a !== 'here' && a !== '--built' && args[i - 1] !== '--built');
  if (bad) { say('', `"${bad}" means nothing here. Double-click play-phone.cmd, or add the word here to keep it on this computer.`, ''); return 1; }
  say('', 'BELLWEATHER ON YOUR PHONE', '');
  const net = here ? { address: '127.0.0.2' } : findNetwork(), address = net.address;
  if (!address) {
    say(...(net.open ? ['This network gives the laptop an address the whole internet can see, so the game is not opened on it.', 'Join your home Wi-Fi, then start this again.']
      : net.vpn ? [`The laptop has no Wi-Fi of its own right now, only a VPN (${net.vpn}). Join your Wi-Fi, then start this again.`]
        : ['The laptop is not on a Wi-Fi. Join the one your phone is on, then start this again.']), ''); return 1;
  }
  // (PH1-R3) said before the first listener: Windows may ask at that moment, long before the game is ready
  if (!here) say(
    'This opens the game to every device on this Wi-Fi until you close this window. They can get the game\'s files, nothing else.',
    'Windows may ask about Node.js: allowing it lets the phone in, refusing keeps it out. It may not ask at all.', '');
  let port = 0;
  for (const p of PORTS) {
    if (await free(address, p)) { port = p; break; }
    if ((await ask(address, p))?.headers['x-bellweather']) { say('It is already running in another window. Use the address in that window, or close it and start this again.', ''); return 1; }
  }
  if (!port) { say('Other programs are using the places this needs. Restart the laptop, then start this again.', ''); return 1; }

  const root = given ?? path.join(GAME, 'phone', ...(here ? ['here'] : []), 'dist');   // (PH1-R7) a try-out never empties the game a phone is playing from
  if (!given) {
    say('Getting the newest version ready. This takes a minute or more.', '');
    const b = await build(root), have = path.join(root, 'index.html');
    if (!b.ok) {
      const old = fs.existsSync(have) && fs.existsSync(path.join(root, 'voice/clips.json'));
      console.log(b.out.trim().split('\n').slice(-12).join('\n'));
      if (!old) { say('', 'The newest version could not be built (the reason is above). Somebody may be in the middle of a change: try again in a few minutes.', ''); return 1; }
      const t = fs.statSync(have).mtime; say('', `The newest version could not be built (the reason is above). This is the last one that worked, from ${t.toLocaleString('en-GB', { day: 'numeric', month: 'long' })}, ${t.toTimeString().slice(0, 5)}.`, '');
    }
  }

  const w = new Worker(FILE, { workerData: { root, address, port } });
  const devices = new Map(); let waiting = null, up;
  const isUp = new Promise(done => { up = done; });
  w.on('error', () => up('broke'));
  w.on('message', m => {
    if (m.kind === 'up') up('up');
    else if (m.kind === 'error') up(m.code);
    else if (m.kind === 'open') {
      const d = devices.get(m.from), kind = /iPhone|iPad/.test(m.agent) ? 'An iPhone or iPad' : /Android/.test(m.agent) ? 'An Android phone' : m.from === address || m.from.startsWith('127.') ? 'This computer' : 'Another device';
      if (kind !== 'This computer') clearTimeout(waiting);   // (PH1-R4) the laptop's own look says nothing about the phone
      if (!d) say(`${clock()}  ${kind} has opened the game.`); clearTimeout(d?.quiet); devices.set(m.from, { t0: Date.now(), bytes: 0, kind, told: false, quiet: null });
    } else if (m.kind === 'sent') {
      const d = devices.get(m.from); if (!d || d.told) return; d.bytes += m.bytes; d.last = Date.now(); clearTimeout(d.quiet);
      d.quiet = setTimeout(() => { d.told = true; if (d.bytes > 5e6) say(`${clock()}  It has the game: ${Math.round(d.bytes / 1e6)} MB in about ${Math.ceil((d.last - d.t0) / 1000) || 1} s.`); }, 6000);
    }
  });
  const state = await isUp;
  if (state !== 'up') { say(`The game could not be opened at ${address} (${state}). Close this window and start it again.`, ''); return 1; }
  const self = await ask(address, port);

  if (here) say(`On this computer only. Open  http://${address}:${port}  in a browser here.`, '');
  else {
    say(net.hotspot ? 'Join this laptop\'s hotspot with your phone, open Chrome on it and type:' : 'With your phone on the same Wi-Fi as this laptop, open Chrome on it and type:', '');
    console.log(big(`${address}:${port}`)); say('', `( ${address}:${port} )`, '', 'Hold the phone sideways and tap "Start training run".', '');
  }
  if (self?.statusCode !== 200) say(`The laptop itself got no answer at that address${net.vpn ? `. Turn off the VPN (${net.vpn})` : ''}. Close this window and start it again.`, '');
  if (!here) say(   // (PH1-R3)
    'The game is open on this Wi-Fi now. Closing this window ends it.',
    'On the phone: reloading starts the level again, and the microphone will probably not work, so type what you want to say.', '');
  say(here ? 'Closing this window ends it.' : 'Waiting for the phone...');
  if (!here) {
    waiting = setTimeout(() => say('', 'No phone yet. If it will not open, try these in order:',
      '1. The phone is on this same Wi-Fi, with its mobile data off' + (net.vpn ? `. Turn off the VPN on this laptop (${net.vpn}) too.` : ' and no VPN on either.'),
      `2. If the phone searches the web for the numbers, type  http://${address}:${port}`,
      ...(net.hotspot ? [] : ['3. Shared and guest Wi-Fi often keeps devices apart. In Windows Settings, Network, turn on Mobile hotspot,', '   join it with the phone, close this window and start it again.']),
      `${net.hotspot ? 3 : 4}. If you refused Node.js when Windows asked, Windows keeps the phone out. Allowing it is your choice, in Windows Security.`, ''), 60000);
    // (PH1-R20) the address itself is looked for, not the best one: a hotspot turned on beside it changes nothing. A short drop says nothing
    let missed = 0;
    setInterval(() => {
      const there = Object.values(os.networkInterfaces()).some(list => list?.some(a => a.address === address));
      if (there) { if (missed >= 6) say('', `${clock()}  The Wi-Fi is back at the same address.`, ''); missed = 0; }
      else if (++missed === 6) say('', `${clock()}  The laptop is no longer at the address above, so the phone cannot reach the game.`, 'If the Wi-Fi does not come back, close this window and start it again.', '');
    }, 5000);
  }
  return null;   // runs until the window is closed
}
if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === FILE) { const code = await main(); if (code !== null) process.exit(code); }
