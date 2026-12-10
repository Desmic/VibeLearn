// Task F (Vision 2.0): the demo's ending and Mira's lanterns, measured the same way before and after.
//   flock /tmp/claude-0/game.lock node tools/probes/fending.mjs --root out --out DIR [--mode ending|marks] [--size 844x390] [--quality low]
// ending: beat=chime-done, the ending started as the bench starts it (bench.ending()), stepped in game time: a frame every
//   --every seconds, the state logged (ending clock, frozen, cards); prints how long it holds the player and when the card shows.
// marks: each isle (beat=land, loom, chime): Zip posed short of the lantern, walked into it, frames as Mira's line plays.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2' };
const root = arg('root', 'out'), out = arg('out', 'fend'), Q = arg('quality', 'low'), mode = arg('mode', 'ending'), every = +arg('every', '1');
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [w, h] = arg('size', '844x390').split('x').map(Number);
const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: false }); const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const entry = `study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=${Q}&auto=0&grass=0`;
const sim = s => pg.evaluate(s => window.__arcade.simulate(s), s);
const open = async beat => {
  await pg.goto(`http://localhost:${srv.address().port}/?${entry}&title=0&capture=1&voices=0&music=0&beat=${beat}`, { timeout: 300000 });
  await pg.waitForFunction(() => window.__arcade && window.__vlDebug && window.__vlStory && document.getElementById('loading')?.hidden !== false, null, { timeout: 300000 }); await pg.waitForTimeout(2000);
};
const state = () => pg.evaluate(() => {
  const S = window.__vlStory, vis = s => [...document.querySelectorAll(s)].some(e => !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .05);
  const txt = s => [...document.querySelectorAll(s)].filter(e => !e.hidden && e.getClientRects().length).map(e => e.textContent.trim().slice(0, 70));
  return { endingT: S.bench?.endingT ?? null, frozen: S.frozen, beat: S.debug.beat, shot: window.__arcade.snapshot().shot, card: vis('.end-title.on'), ending: window.__vlEnding ? { flight: window.__vlEnding.flight, turn: window.__vlEnding.turn, title: window.__vlEnding.title } : null, skip: txt('.story-skip,.end-skip').length > 0,
    barks: txt('.speech.bark'), thought: txt('.thought'), goal: window.__vlGuide.goalText, marks: window.__vlMarks?.list ?? null, cut: document.body.className };
});
const shot = async name => { await pg.waitForTimeout(150); await pg.screenshot({ path: `${out}/${name}.png`, timeout: 300000 }); };
const log = [];
if (mode === 'ending') {
  await open('chime-done');
  for (let i = 0; i < 120; i++) { const ok = await pg.evaluate(() => { const m = window.__vlStory.bench?.marks?.chimeLand, z = window.__arcade.snapshot().position; return !!m && Math.hypot(z[0] - m.x, z[2] - m.z) < 12; }).catch(() => false); if (ok) break; await sim(.5); }
  for (let i = 0; i < 60; i++) { if (!(await pg.evaluate(() => window.__vlStory.frozen))) break; await sim(.5); }
  const s0 = await state(); console.log('before', JSON.stringify(s0));
  if (process.argv.includes('--natural')) {
    // the way a player gets there: the last lantern calls, Zip walks to it
    for (let i = 0; i < 80 && !(await pg.evaluate(() => window.__vlEnding?.calling)); i++) await sim(.5);
    const L = await pg.evaluate(() => window.__vlEnding.lantern); console.log('calling', JSON.stringify(await state()));
    await pg.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), [L[0] + 3, L[2] + 1.5]); await sim(1); await shot('end-calling');
    await pg.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), [L[0] + 1.2, L[2] + .6]);
    for (let i = 0; i < 40 && (await pg.evaluate(() => window.__vlEnding.t)) < 0; i++) await sim(.1);
  } else await pg.evaluate(() => window.__vlStory.bench.ending());
  let t = 0, cardAt = null, freeAt = null, n = 0;
  while (t < +arg('max', '40')) {
    const s = await state(); log.push({ t, ...s });
    if (s.card && cardAt === null) cardAt = t;
    if (!s.frozen && t > .5 && freeAt === null) { freeAt = t; }
    if (Math.abs(t / every - Math.round(t / every)) < 1e-6) { await shot(`end-${String(n++).padStart(2, '0')}-t${t.toFixed(1)}`); console.log(t.toFixed(1), JSON.stringify(s)); }
    if (freeAt !== null && t > freeAt + 2) break;
    await sim(.25); t += .25;
  }
  // try input afterwards: a few seconds of the stick, Zip must move
  const p0 = await pg.evaluate(() => window.__arcade.snapshot().position);
  await pg.keyboard.down('w'); for (let i = 0; i < 6; i++) await sim(.25); await pg.keyboard.up('w');
  const p1 = await pg.evaluate(() => window.__arcade.snapshot().position);
  console.log(JSON.stringify({ cardAt, freeAt, moved: +Math.hypot(p1[0] - p0[0], p1[2] - p0[2]).toFixed(2), after: await state() }));
} else {
  for (const [beat, isle] of [['land', 'blossom'], ['loom', 'loom'], ['chime', 'chime']]) {
    await open(beat);
    for (let i = 0; i < 80; i++) {
      const c = await pg.evaluate(() => { const b = [...document.querySelectorAll('.story-card button')].find(x => x.getClientRects().length); if (b) { b.click(); return true; } return false; });
      const st = await pg.evaluate(isle => ({ frozen: window.__vlStory.frozen, shown: (window.__vlMarks?.list ?? []).find(x => x.id.startsWith(isle))?.shown }), isle);
      if (!st.frozen && st.shown && !c && i > 4) break; await sim(.5);
    }
    const m = await pg.evaluate(isle => (window.__vlMarks?.list ?? []).find(x => x.id.startsWith(isle)) ?? null, isle);
    console.log(beat, "mark", JSON.stringify(m), JSON.stringify(await pg.evaluate(() => window.__vlMarks.why)));
    if (!m) { await shot(`mark-${isle}-none`); continue; }
    // stand 4 m short of it on the way from the landing, facing it, then walk in
    // from the landing's side (+z, island-local), the way a player comes
    const z = [m.at[0], 0, m.at[2] + 5];
    const dx = m.at[0] - z[0], dz = m.at[2] - z[2], L = Math.hypot(dx, dz), sx = m.at[0] - dx / L * 3.6, sz = m.at[2] - dz / L * 3.6, yaw = Math.atan2(-dx, -dz);
    await pg.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .25, 6, y); }, [sx, sz, yaw]); await sim(1);
    await shot(`mark-${isle}-0-approach`);
    await pg.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .25, 6, y); }, [m.at[0] - dx / L * 1.2, m.at[2] - dz / L * 1.2, yaw]);
    for (const [i, s] of [[1, .5], [2, 1], [3, 1.5], [4, 2.5]]) { await sim(s); await shot(`mark-${isle}-${i}`); console.log("why", JSON.stringify(await pg.evaluate(() => window.__vlMarks.why))); log.push({ isle, i, ...(await state()) }); console.log(isle, i, JSON.stringify(await state())); }
  }
}
fs.writeFileSync(`${out}/log.json`, JSON.stringify(log, null, 1));
if (errs.length) console.log('errors', errs.slice(0, 5));
await b.close(); srv.close();
