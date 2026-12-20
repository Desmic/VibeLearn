// Task LS1 proof: plays three voiced lines through the game's own voice kit in a headless page (not the game) and
// draws each one's mouth cues against its waveform (tools/probes/ls1-mouths.html), into quality/ls1/.
//   node tools/probes/ls1-mouths.mjs [--keys k1,k2,k3]
// Default lines: Mira's, the Warden's and the longest clip with a line (from public/voice/manifest.json + lines.json).
// Builds nothing in out/: the few kit and data modules the page needs are transpiled with TypeScript into
// _scratch_review/ls1/probe/ (Node's own type stripping). One headless browser, closed at the end (Playwright's shell, else the installed Chrome).
import { chromium } from 'playwright';
import { stripTypeScriptTypes } from 'node:module';   // (the game's TypeScript 7 has no transpile API in JS)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';

const GAME = process.cwd(), REPO = path.resolve(GAME, '../..'), PROBE = path.join(REPO, '_scratch_review/ls1/probe');
const SHOTS = path.join(GAME, 'quality/ls1');
fs.mkdirSync(SHOTS, { recursive: true });
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

// transpile a module and the relative modules it imports (imports rewritten to .js)
const done = new Set();
function emit(rel) {
  if (done.has(rel)) return; done.add(rel);
  const src = fs.readFileSync(path.join(GAME, rel + '.ts'), 'utf8');
  let js = stripTypeScriptTypes(src);
  js = js.replace(/(from\s+['"])(\.{1,2}\/[^'"]+)(['"])/g, (_, a, p, b) => { emit(path.posix.join(path.posix.dirname(rel), p)); return a + p + '.js' + b; });
  const out = path.join(PROBE, rel + '.js'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, js);
}
for (const m of ['src/kit/voice', 'src/kit/lipsync', 'src/worlds/first-words-voice']) emit(m);

// the three lines
const { clips } = JSON.parse(fs.readFileSync('public/voice/manifest.json', 'utf8'));
const lines = new Map(JSON.parse(fs.readFileSync('public/voice/lines.json', 'utf8')).lines.map(l => [l.key, l]));
const mouths = JSON.parse(fs.readFileSync('public/voice/mouths.json', 'utf8')).clips;
const usable = Object.keys(clips).filter(k => lines.has(k) && mouths[k]);
const pick = speaker => usable.filter(k => clips[k].speaker === speaker).sort((a, b) => Math.abs(clips[a].dur - 3.5) - Math.abs(clips[b].dur - 3.5))[0];
const keys = arg('--keys')?.split(',') ?? [pick('Mira'), pick('Warden'), usable.sort((a, b) => clips[b].dur - clips[a].dur)[0]];

const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const f = p === '/' ? path.join(GAME, 'tools/probes/ls1-mouths.html') : p.startsWith('/src/') ? path.join(PROBE, p) : p.startsWith('/voice/') ? path.join(GAME, 'public', p) : null;
  if (!f || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
const args = ['--autoplay-policy=no-user-gesture-required'];
const b = await chromium.launch({ args }).catch(() => chromium.launch({ channel: 'chrome', args }));
const results = [];
try {
  const pg = await b.newPage({ viewport: { width: 1500, height: 900 } });
  pg.on('console', m => { if (m.type() === 'error') console.log('page:', m.text()); });
  pg.on('response', r => { if (r.status() >= 400) console.log('  (not served:', new URL(r.url()).pathname + ')'); });
  pg.on('pageerror', e => console.log('page error:', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForFunction(() => window.ls1Ready, null, { timeout: 15000 });
  const run = async (key, n, from, to) => {
    const l = lines.get(key), id = `p${n}`;
    const r = await pg.evaluate(o => window.ls1Run(o), { speaker: l.speaker, text: l.shown, key, from, to, id });
    if (r.error) { console.log(key, r.error); return; }
    const file = path.join(SHOTS, `ls1-${n}-${l.speaker.toLowerCase()}-${key}${to ? '-zoom' : ''}.png`);
    await pg.locator('#' + id).screenshot({ path: file });
    results.push({ speaker: l.speaker, ...r, file: path.relative(GAME, file), text: l.text });
  };
  let n = 1;
  for (const k of keys) await run(k, n++);
  // a close look at the first second and a half of the Mira line, where single closures can be told apart
  await run(keys[0], n++, 0, Math.min(1.6, clips[keys[0]].dur));
} finally { await b.close(); srv.close(); }
for (const r of results) console.log(JSON.stringify(r));
