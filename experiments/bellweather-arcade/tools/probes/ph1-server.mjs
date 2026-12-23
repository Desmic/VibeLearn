// (task PH1) What the phone server answers, tried from this computer only (127.0.0.2 stands for its Wi-Fi address, 127.0.0.3 for another
// device).   node tools/probes/ph1-server.mjs [a vite build, default phone/here/dist, which `play-phone.cmd here` makes (PH1-R7)]
import http from 'node:http'; import vm from 'node:vm'; import { spawn } from 'node:child_process'; import { existsSync, readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const built = process.argv[2] ?? 'phone/here/dist' /* (PH1-R7) */, rows = [], sleep = ms => new Promise(r => setTimeout(r, ms));
const ask = (path, { host = '127.0.0.2', port = 8063, from = '127.0.0.3', method = 'GET', headers = {}, body } = {}) => new Promise(done => {
  const q = http.request({ host, port, path, method, headers, localAddress: from, timeout: 20000 }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => done({ code: r.statusCode, h: r.headers, body: Buffer.concat(b) })); });
  q.on('timeout', () => q.destroy(Error('no answer in 20 s'))); q.on('error', e => done({ code: e.code ?? e.message, h: {}, body: Buffer.alloc(0) })); q.end(body);
});
const row = (what, got, ok) => rows.push([ok ? 'ok ' : 'NO ', what, got]);
const run = (...a) => { const c = spawn(process.execPath, a, { stdio: ['ignore', 'pipe', 'pipe'] }); c.text = ''; c.stdout.setEncoding('utf8').on('data', d => { c.text += d; }); c.stderr.setEncoding('utf8').on('data', d => { c.text += d; }); return c; };
const up = async (c, re) => { for (let i = 0; i < 240 && !re.test(c.text) && c.exitCode === null; i++) await sleep(250); if (!re.test(c.text)) throw Error('did not start:\n' + c.text); };

const s = run('tools/serve-phone.mjs', 'here', '--built', built); let old;
try {
  await up(s, /Closing this window/);
  // the bare address: run the page's own first script as a phone would
  const page = await ask('/'), html = page.body.toString(), script = html.match(/<head><script>(.*?)<\/script>/s)?.[1] ?? '';
  // (PH1-R1) as a phone, or as a computer
  const opened = (address, saved, phone = true) => { let to = address; vm.runInNewContext(script, { matchMedia: () => ({ matches: phone }), screen: phone ? { width: 844, height: 390 } : { width: 1920, height: 1080 }, URL, URLSearchParams, location: { href: address }, localStorage: { getItem: () => saved ?? null }, history: { state: null, replaceState: (_, __, u) => { to = String(u); } } }); return new URL(to).searchParams; };
  const cmd = readFileSync('play-local.cmd', 'utf8'), base = cmd.match(/set "URL=http:\/\/127\.0\.0\.1:8062\/\?([^"]+)"/)[1], tail = cmd.match(/set "URL=%BASE:crafted=1%([^"]+)"/)[1];
  const want = new URLSearchParams(base.replace('crafted=', '\0').replace('portal=crafted', 'portal=1').replace('\0', 'crafted=') + tail); want.set('quality', 'medium');
  const got = opened('http://192.168.1.7:8063/'), same = [...want].every(([k, v]) => got.get(k) === v) && [...got].length === [...want].length;
  row('the bare address', `${page.code}, arrives with ${[...got].length} settings, ${same ? "all of play-local.cmd's, quality=medium" : 'NOT the same: ' + got}`, page.code === 200 && same);
  row('a quality in the address, or chosen before', `${opened('http://x/?quality=low').get('quality')}, ${opened('http://x/', 'high').get('quality')}`, opened('http://x/?quality=low').get('quality') === 'low' && opened('http://x/', 'high').get('quality') === 'high');
  // (PH1-R1)
  const auto = (...a) => { const q = opened(...a); return `${q.get('quality')}/${q.get('auto') ?? 'not named'}`; };
  const phone = [auto('http://x/', 'auto'), auto('http://x/?quality=auto&auto=measure'), auto('http://x/?quality=auto&auto=high')], pc = [auto('http://x/', 'auto', false), auto('http://x/?auto=high', 'auto', false)];
  row('Auto: on a phone; on a computer', `${phone.join(', ')}; ${pc.join(', ')}`, phone.every(x => x === 'auto/medium') && pc.join() === 'auto/not named,auto/high');
  const name = html.match(/<title>(.*?)<\/title>/)?.[1]; row("the page's name", name, name === 'Bellweather · The First Words');   // (PH1-R5)
  // (PH1-R19) the main script says so when it never arrives, in the words of the hosted page
  const tags = html.match(/<script[^>]*type="module"[^>]*>/g) ?? [], words = '> The game could not load. Try again.', both = script.includes(words) && readFileSync('tools/hosted/level.js', 'utf8').includes(words);
  row('the main script, if it never comes', `${tags.filter(t => t.includes('onerror="vlLost()"')).length} of ${tags.length} tags speak, ${both ? 'the same words as the hosted page' : 'NOT the same words'}`, tags.length === 1 && tags[0].includes('onerror="vlLost()"') && both);
  const js = '/assets/' + readdirSync(built + '/assets').find(f => /^index-.*\.js$/.test(f));
  for (const [what, p] of [['a model', '/characters/warden.glb'], ['a picture', '/materials/ivory-pigment-v1.png'], ['the voice pack', '/voice/clips.json'], ["the game's code", js]]) {
    const a = await ask(p, { headers: { 'accept-encoding': 'gzip' } }), b = a.h['content-encoding'] === 'gzip' ? gunzipSync(a.body) : a.body, whole = b.equals(readFileSync(built + p));
    row(what, `${a.code}, ${(b.length / 1e6).toFixed(2)} MB (${(a.body.length / 1e6).toFixed(2)} sent), ${whole ? 'the same bytes' : 'DIFFERENT BYTES'}`, a.code === 200 && whole);
    if (what === 'a model') { const c = await ask(p, { headers: { 'if-none-match': a.h.etag } }); row('the same model at a reload', `${c.code}, ${c.body.length} bytes`, c.code === 304 && !c.body.length); }
  }
  for (const p of ['/../package.json', '/..%2f..%2fpackage.json', '/..%5c..%5cpackage.json', '/assets/../../../package.json', '/C:/Windows/win.ini', '/.env', '//127.0.0.1/x']) { const a = await ask(p); row('outside the folder: ' + p, String(a.code), [400, 404].includes(a.code)); }
  for (const p of ['/%', '/%00', '/%E0%A4%A']) { const a = await ask(p); row('a malformed address: ' + p, String(a.code), [400, 404].includes(a.code)); }
  for (const from of ['127.0.0.3', '127.0.0.2']) for (const [m, p] of [['GET', '/__quit'], ['GET', '/__gpu'], ['POST', '/__gpu']]) { const a = await ask(p, { from, method: m, body: m === 'POST' ? 'x' : undefined }); row(`${m} ${p} from ${from}`, String(a.code), [404, 405].includes(a.code)); }
  const other = await ask('/', { host: '127.0.0.1', from: '127.0.0.1' }); row('the same port at another address of this computer', String(other.code), other.code === 'ECONNREFUSED');
  const twice = run('tools/serve-phone.mjs', 'here', '--built', built); for (let i = 0; i < 120 && twice.exitCode === null; i++) await sleep(250); row('started a second time', twice.text.trim().split('\n').at(-1).trim(), twice.exitCode === 1 && /already running/.test(twice.text));
  const last = await ask('/'); row('still up after all of this', String(last.code), last.code === 200 && s.exitCode === null);
  // the PC game's server, with no new options, on a spare port (never 8062)
  if (existsSync('dist/index.html')) {
    old = run('tools/serve-local.mjs', '8079'); await up(old, /running at/); const L = { host: '127.0.0.1', port: 8079, from: '127.0.0.1' };
    const a = await ask('/', L), g = await ask('/__gpu', L), n = await ask('/nothing', L), z = await ask('/__quit', L); for (let i = 0; i < 40 && old.exitCode === null; i++) await sleep(100);
    row('serve-local.mjs as it was, port 8079', `page ${a.code} (${a.body.equals(readFileSync('dist/index.html')) ? 'dist/ unchanged' : 'NOT dist/'}, ${a.h['cache-control']}), /__gpu ${g.code}, missing ${n.code}, /__quit ${z.code} and it ${old.exitCode === 0 ? 'ended' : 'DID NOT END'}`, a.code === 200 && a.body.equals(readFileSync('dist/index.html')) && g.code === 200 && n.code === 404 && z.code === 200 && old.exitCode === 0);
  }
} finally { s.kill(); if (old && old.exitCode === null) old.kill(); }
for (const r of rows) console.log(r[0], r[1].padEnd(52), r[2]);
console.log(rows.some(r => r[0] !== 'ok ') ? 'FAILED' : `${rows.length} of ${rows.length} as wanted`);
console.log('\nthe window said:\n' + s.text);
