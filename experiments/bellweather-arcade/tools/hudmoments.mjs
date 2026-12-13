// Task P1-H1: the two moments of the in-world interface study, as frames, at a fixed clock (no flow test: a few poses
// and simulated seconds). M1: the skiff beat's first word on offer (the outlook; a townsperson's line, the goal, two words
// on offer). M2: arriving on Blossom Isle (Mira's line from her lantern, a new goal, the boards around).
// Task P1-H2: six moments of the first five minutes (--moments word,game,attack,skiff,misfire,isle; m1 = skiff, m2 = isle):
// word: the morning's first word on offer; game: Mira's game on offer, her unfinished sentence over her (the morning played
// by teleport, as a player who walks well); attack: the dome's act on offer; misfire: the moon's misfire as it is found.
//   node tools/hudmoments.mjs --root out --out DIR [--viewport 844x390] [--moments m1,m2] [--extra "&hud=world&say=a"]
//     [--strip 1]   six frames across one line's life (arrives, half said, held, leaving, gone), the line the moment holds
//     [--measure 1] the measures (lettering size, contrast at ten points, interface cover, things to read, frame time)
// Writes DIR/<moment>-<W>x<H>[-<tag>].png and DIR/<moment>-<W>x<H>.json (what was on screen, the measures).
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { loadGame } from './lib/game.mjs';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = arg('root', 'out'), OUT = arg('out', 'hud-moments'), EXTRA = arg('extra', ''), TAG = arg('tag', '');
const [W, H] = arg('viewport', '844x390').split('x').map(Number);
const MOMENTS = arg('moments', 'm1,m2').split(',').map(m => ({ skiff: 'm1', isle: 'm2' })[m] ?? m);
fs.mkdirSync(OUT, { recursive: true });
const { GAME } = await loadGame(ROOT);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const BASE = 'http://localhost:' + srv.address().port;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const page = await ctx.newPage(); page.setDefaultTimeout(60000);
const errors = []; page.on('pageerror', e => errors.push(e.message));
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const shot = async name => { await page.evaluate(() => window.__arcade.draw()); const f = `${OUT}/${name}-${W}x${H}${TAG ? '-' + TAG : ''}.png`; await page.screenshot({ path: f }); console.log('shot', f); return f; };
const open = async beat => {
  await page.goto(`${BASE}/?${GAME.testEntry}&title=0&beat=${beat}&draw=lazy&capture=1${EXTRA}`, { timeout: 180000 });
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${BASE}/?${GAME.testEntry}&title=0&beat=${beat}&draw=lazy&capture=1&simlife=1${EXTRA}`, { timeout: 180000 });
  await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 });
  await page.waitForTimeout(1200); await page.touchscreen.tap(W / 2, 8); await page.waitForTimeout(150);
  await page.evaluate(() => window.__vlHudWorld?.ready);   // (its faces loaded)
};
const pose = (x, z, y) => page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y), [x, z, y]);
const until = async (fn, secs, step = .25) => { for (let s = 0; s < secs; s += step) { if (await fn()) return true; await sim(step); } return !!(await fn()); };

/** what asks to be read on screen now (the page's own interface: visible text-bearing elements; and the world layer's lines) */
const census = () => page.evaluate(() => {
  window.__arcade.draw();   // (the world layer's boxes are those of its last drawn frame)
  const vis = e => { if (!e || e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight; };
  const sel = { speech: '.story-card:not(.ribbon), .speech', thought: '.thought', goal: '.goal-line', place: '#place, .world-label', button: '.context-act, .tap-prompt, .target-brackets', stars: '.star-goals', satchel: '.satchel-bar', edge: '.beacon-edge', hint: '.control-hint', stick: '.stick-base', pause: '#pause', sign: '.sign-inset' };
  const out = {}, boxes = [];
  for (const [k, s] of Object.entries(sel)) for (const e of document.querySelectorAll(s)) if (vis(e)) { const r = e.getBoundingClientRect(); (out[k] ??= []).push((e.textContent ?? '').trim().slice(0, 60)); boxes.push([k, Math.max(0, r.left), Math.max(0, r.top), Math.min(innerWidth, r.right), Math.min(innerHeight, r.bottom)]); }
  const hw = window.__vlHudWorld?.census?.() ?? null;
  return { out, boxes, hw, signs: window.__vlGuide?.reading ?? null };
});
/** share of the screen covered by interface: the union of the page's visible boxes (and the world layer's drawn boxes), on a 4 px grid */
const cover = c => { const g = 4, nx = Math.ceil(W / g), ny = Math.ceil(H / g), m = new Uint8Array(nx * ny);
  const all = [...c.boxes.map(b => b.slice(1)), ...(c.hw?.boxes ?? [])];
  for (const [x0, y0, x1, y1] of all) for (let i = Math.max(0, Math.floor(x0 / g)); i < Math.min(nx, Math.ceil(x1 / g)); i++) for (let j = Math.max(0, Math.floor(y0 / g)); j < Math.min(ny, Math.ceil(y1 / g)); j++) m[j * nx + i] = 1;
  let n = 0; for (const v of m) n += v; return +(n / m.length).toFixed(4); };
/** things asking to be read at once: each text-bearing item (the stick and the pause mark carry no text to read) */
const toRead = c => { const keys = ['speech', 'thought', 'goal', 'place', 'button', 'stars', 'satchel', 'hint', 'sign']; let n = 0; for (const k of keys) n += (c.out[k] ?? []).length; return n + (c.hw?.reading ?? 0) + (c.signs ? 1 : 0); };
/** frame time (ms) with what is up: the median of 12 drawn frames (software GL here: not a real GPU's number) */
const frameTime = () => page.evaluate(() => { const L = []; for (let i = 0; i < 14; i++) { const t0 = performance.now(); window.__arcade.draw(); L.push(performance.now() - t0); } L.splice(0, 2); L.sort((a, b) => a - b); return +L[L.length >> 1].toFixed(1); });

async function m1() {
  await open('skiff');
  // (the flow test's spot, reached once the words have come: the neighbour by the outlook greets Zip as he steps up, as on
  // the review's screen 1)
  // (with the in-world layer: the thumb's ghost shows the first time a word is offered; a frame of it, once)
  let ghost = false; const ghostShot = async () => { if (!ghost && await page.evaluate(() => { window.__arcade.draw(); return !!window.__vlHudWorld?.census().ghost; })) { ghost = true; await sim(.7); await shot('m1-ghost'); } };
  await pose(-5.2, -10.1, 0); for (let s = 0; s < 4.5; s += .25) { await sim(.25); await ghostShot(); }
  await until(async () => { await ghostShot(); return page.evaluate(() => (window.__vlStory.debug.wordsAt ?? []).every(w => w.landed)); }, 10);
  await pose(-4.0, -10.1, 0);
  await until(() => page.evaluate(() => [...document.querySelectorAll('.speech:not(.bark)')].some(e => !e.hidden)), 4, .2);
  await sim(.8); await until(() => page.evaluate(() => { const s = window.__vlHudWorld?.lineState?.(); return !s || s.t > s.reveal + .3; }), 4, .2);
}
// (task P1-H2) the act on offer, touched as a phone's player does (its button, unseen with the switch on, is where its paint is)
const actOn = t => page.evaluate(t => { const a = document.querySelector('.context-act'); return !!a && !a.hidden && !!a.offsetParent && (a.dataset.label ?? '').includes(t); }, t);
const tapAct = async () => { const b = await page.locator('.context-act').first().boundingBox(); if (b) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(150); };
const skipOpening = () => until(() => page.evaluate(() => (window.__vlStory?.debug?.opening ?? 0) < 0), 12, .25);
async function word() {
  await open(''); await skipOpening();
  await until(async () => await actOn('Catch') || await page.evaluate(() => !!window.__vlStory.debug.morning.offer && !!document.querySelector('.context-act:not([hidden])')), 20, .25);
  await sim(.6);
}
async function game() {
  await open(''); await skipOpening();
  const dbg = () => page.evaluate(() => window.__vlStory.debug);
  for (let i = 0; i < 260 && !(await dbg()).morning.done; i++) {
    if (await actOn('Say')) { await tapAct(); await sim(1.5); continue; }
    if (await actOn('Catch')) { await tapAct(); await sim(1); continue; }
    if (await page.evaluate(() => window.__vlStory.frozen)) { await sim(.5); continue; }
    const b = await page.evaluate(() => { const b = window.__vlGuide.beaconAt, z = window.__arcade.snapshot().position; return b ? [b.x, b.z, z[0], z[2]] : null; });
    if (b) { const dx = b[0] - b[2], dz = b[1] - b[3], L = Math.hypot(dx, dz) || 1, k = Math.max(0, L - 1.1); await pose(b[2] + dx / L * k, b[3] + dz / L * k, Math.atan2(-dx, -dz)); }
    await sim(.5);
  }
  if (!(await dbg()).lantern) { await pose(2.6, -10.3, 0); await until(() => actOn('Say'), 20); await tapAct(); }
  await until(() => page.evaluate(() => window.__vlStory.debug.sentence?.ready && !window.__vlStory.frozen), 40, .5);
  await pose(2.4, -10.2, 0); await until(() => actOn('Finish'), 20);
  await sim(1.2);
}
// (task P1-H2b) Mira's "Words are up" once it is fully drawn; the first goal thought; the goal coming back to a lost player at the
// outlook (after the attack, Zip walks away from the way and stands)
const said = t => page.evaluate(t => window.__vlGuide.onScreen().some(x => x.text.includes(t)), t);
const painted = key => page.evaluate(key => (window.__vlHudWorld?.air.paintState() ?? []).some(p => p.key === key && p.full), key);
async function wordsup() {
  await open(''); await skipOpening();
  await until(() => said('Words are up'), 20, .25);
  await sim(1.3);
}
async function goal1() {
  await open(''); await skipOpening();
  // (the first goal as the player meets it: the objective line without the switch, Zip's thought with it)
  await until(async () => await painted('goal') || await page.evaluate(() => !!window.__vlGuide.goalText && !window.__vlHudWorld && !!document.querySelector('.goal-line:not([hidden])')), 40, .25);
  await sim(1.3);
}
async function lost() {
  await open('spark');
  // (the broken shout first: the spark's goal and its beacon come after it)
  if (await until(() => actOn('Call'), 15, .25)) { await tapAct(); await sim(3); }
  await until(() => page.evaluate(() => !!window.__vlGuide.beaconAt && !window.__vlStory.frozen), 20, .5);
  await sim(8);
  // away from the spark's beacon, a step at a time, then standing
  const b = await page.evaluate(() => { const b = window.__vlGuide.beaconAt; return [b.x, b.z]; });
  for (let i = 0; i < 8; i++) { const z = await page.evaluate(() => window.__arcade.snapshot().position), dx = z[0] - b[0], dz = z[2] - b[1], L = Math.hypot(dx, dz) || 1;
    await page.evaluate(([x, z]) => window.__arcade.simulate(.5, { walkTo: [x, z] }), [z[0] + dx / L * .6, z[2] + dz / L * .6]); }
  await until(() => page.evaluate(() => (window.__vlHudWorld?.lost?.length ?? 0) > 0), 20, .25);
  await sim(1.3);
}
async function attack() {
  await open('attack');
  await until(() => page.evaluate(() => { const a = document.querySelector('.context-act[data-action="cast"]'); return !!a && !a.hidden; }), 60, .5);
  await sim(.8);
}
async function misfire() {
  await open('skiff'); await page.waitForFunction(() => window.__vlLoud && window.__vlStations, null, { timeout: 60000 });
  await sim(2);
  const r = await page.evaluate(async () => { const M = await import('/src/worlds/first-words-misfires.js'), p = M.FIRST_WORDS_MISFIRE_PLAYS.find(x => x.card === 'sink'), s = window.__vlStations[p.station]; s.restore([]); for (const a of p.acts) if (!s.act(a).ok) return 'refused ' + a; return null; });
  if (r) console.log('misfire play:', r);
  await until(() => page.evaluate(() => window.__vlLoud.calls.some(c => c.tag.startsWith('misfire:'))), 20, .25);
  await sim(.5);
}
async function m2() {
  await open('land');
  await until(() => page.evaluate(() => !!window.__vlDebug.scene.getObjectByName('island-dressing:blossom-isle')), 60, .5);
  // (the Gate's greeting goes by itself after its read: let it, as a player who stands at the landing would)
  await until(() => page.evaluate(() => /Take the satchel/.test(window.__vlGuide?.goalText ?? '') && !window.__vlGuide.cardOpen), 30, .5);
  // (and the Gate's own greeting has been said: Mira's line waits for the floor, one voice at a time)
  await until(() => page.evaluate(() => !window.__vlGuide.onScreen().length), 20, .5);
  const m = await page.evaluate(() => window.__vlMarks.list.find(x => x.id === 'blossom'));
  const z = await page.evaluate(() => window.__arcade.snapshot().position), dx = m.at[0] - z[0], dz = m.at[2] - z[2], L = Math.hypot(dx, dz) || 1, yaw = Math.atan2(-dx, -dz);
  await pose(m.at[0] - dx / L * 2.6, m.at[2] - dz / L * 2.6, yaw); await sim(.5);
  await pose(m.at[0] - dx / L * 1.3, m.at[2] - dz / L * 1.3, yaw);
  await until(() => page.evaluate(() => window.__vlGuide.onScreen().some(x => /lantern/.test(x.text))), 20);
  await sim(1.4); await until(() => page.evaluate(() => { const s = window.__vlHudWorld?.lineState?.(); return !s || s.t > s.reveal + .3; }), 5, .2);
}
/** seconds since the line held by the moment started, its reading time and its phase (the world layer's own clock; the page's
 *  bubbles otherwise) */
const lineState = () => page.evaluate(() => window.__vlHudWorld?.lineState?.() ?? null);

const report = { viewport: `${W}x${H}`, extra: EXTRA, moments: {} };
for (const M of MOMENTS) {
  const t0 = Date.now();
  await ({ m1, m2, word, game, attack, misfire, wordsup, goal1, lost })[M]();
  const c = await census(); const r = { census: c.out, world: c.hw, cover: cover(c), toRead: toRead(c), line: await lineState() };
  await shot(M);
  if (arg('measure', '0') === '1') { r.frameMs = await frameTime(); r.letters = await page.evaluate(() => window.__vlHudWorld?.measure?.() ?? null); }
  if (arg('strip', '0') === '1') {
    // the moment's line from its start: arrives (0.2 s), half said, all said and held, leaving, gone
    await page.evaluate(() => window.__vlHudWorld?.replay?.());
    const ls = await lineState(); const span = ls ? ls.reveal : 1.5, hold = ls ? ls.secs : 4, out = ls ? ls.out : .8;
    const marks = [['1-arrive', .2], ['2-half', span / 2], ['3-said', span + .15], ['4-held', Math.max(span + .4, hold - .6)], ['5-leaving', hold + out * .45], ['6-gone', hold + out + .5]];
    let at = 0; r.strip = [];
    for (const [name, t] of marks) { if (t > at) { await sim(t - at); at = t; } r.strip.push({ name, t: +t.toFixed(2), state: await lineState() }); await shot(`${M}-strip-${name}`); }
  }
  if (arg('after', '0') === '1') {
    // after the line: the player stands still; Zip's thought brings the goal back (the in-world layer), or the banner stands (now)
    await until(() => page.evaluate(() => !(window.__vlHudWorld?.lineState?.()) && !window.__vlGuide.onScreen().length), 12, .5);
    await until(() => page.evaluate(() => { window.__arcade.draw(); return (window.__vlHudWorld?.census().lines ?? []).some(l => l.key === 'goal'); }), 10, .5); await sim(.9);
    r.after = await census(); await shot(`${M}-after`);
  }
  report.moments[M] = r; console.log(M, JSON.stringify({ cover: r.cover, toRead: r.toRead, frameMs: r.frameMs, census: r.census }), `${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
report.errors = errors.slice(0, 5);
fs.writeFileSync(`${OUT}/moments-${W}x${H}${TAG ? '-' + TAG : ''}.json`, JSON.stringify(report, null, 1));
await browser.close(); srv.close();
