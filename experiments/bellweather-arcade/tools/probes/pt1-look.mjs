// Task PT1: the painted great tree in the court, looked at. Looking only: never a number of speed from it.
//   VL_LOOK=1 node tools/probes/pt1-look.mjs 844x390|1920x1080        High, then a window of Low, under one hold
// The clock is held; each light is asked for by its scene in LT1's plan ('' the place's own). rows.json is what pt1-sheet.py's caller reads.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [size = '844x390'] = process.argv.slice(2), S = 'E:/Projects/VibeLearn/_scratch_review/pt1', root = S + '/game-a/out', out = `${S}/look/${size}`;
process.env.TMP = process.env.TEMP = S + '/tmp'; mkdirSync(out, { recursive: true });
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
let bad = 0; const back = await takeLock('pt1');
const pic = (g, n) => g.page.screenshot({ path: `${g.out}/${n}.jpg`, quality: 92, type: 'jpeg' }).then(() => g.log('pic', n));
async function part(g, name, f) { try { await f(); g.log('DONE', name); } catch (e) { bad++; g.log('PART FAILED', name, String(e).slice(0, 400)); } }
async function run(name, query, play) {
  let g; try {
    g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query }, trace: false, prep: async page => { page.on('console', m => { if (m.type() !== 'error' && /INVALID|GL_|shader|did not load|light plan/i.test(m.text())) console.log('CONSOLE', m.text().slice(0, 400)); }); } });
    await g.page.addStyleTag({ content: HIDE });
    if (!(await g.until('the tree stands', () => !!window.__pt1 && !!window.__vlCourtPlace?.stats?.pieces, 180000))) throw Error('no tree');
    for (let i = 0, same = 0, last = ''; i < 60 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length].join(); }); same = s === last ? same + 1 : 0; last = s; await g.wait(1500); }
    await g.ev(() => { const A = window.__arcade, D = window.__vlDebug, T = D.THREE; A.hold(true);
      window.__pt = { fresh() { D.renderer.shadowMap.needsUpdate = true; A.draw(); A.draw(); },
        sun(id) { const z = A.snapshot().position; window.__vlLight.hold(id); window.__vlMood.tick(A.snapshot().elapsed + 9999, new T.Vector3(...z), D.camera); A.simulate(.05); this.fresh(); return window.__vlMood.state.sunDir.toArray().map(n => +n.toFixed(2)); },
        at(x, z, y, p, zm, lens, secs) { A.frame(null); A.pose(x, z, y, p, zm, y); A.simulate(secs); if (lens) A.frame(lens[0], lens[1]); this.fresh(); },
        run(s) { for (let i = 0; i < Math.round(s / .05); i++) A.simulate(.05); A.draw(); A.draw(); } }; });
    await play(g); g.log('gl error', await g.ev(() => window.__vlDebug.renderer.getContext().getError()));
  } catch (e) { bad++; console.error(name, String(e).slice(0, 600)); } finally { if (g) await g.close().catch(() => {}); }
}
const sun = async (g, id) => g.log('sun', id || 'the place', await g.ev(id => window.__pt.sun(id), id));
const at = (g, x, z, { yaw = 0, pitch = .2, zoom = 3.4, lens = null, secs = .8 } = {}) => g.ev(a => window.__pt.at(...a), [x, z, yaw, pitch, zoom, lens, secs]);
const go = (g, s) => g.ev(s => window.__pt.run(s), s);
const START = [-1.2, 5.6];

await run('high', { quality: 'high' }, async g => {
  g.log('tree', await g.ev(() => window.__pt1.tree.counts));
  // what the player sees first: each sun; then the old tree in the same picture
  await part(g, 'first', async () => { await at(g, ...START); for (const id of ['morning', 'gate', '']) { await sun(g, id); await pic(g, `first-${id || 'place'}`); }
    await sun(g, 'morning'); for (const back of [true, false]) { await g.ev(on => { const p = window.__pt1; p.tree.root.visible = !on; p.old.visible = on; window.__pt.fresh(); }, back); if (back) await pic(g, 'first-oldwood'); } });
  // under it, by his own camera as far up as it tilts, then from a person's eye
  await part(g, 'under', async () => { for (const [i, [x, z]] of [[-2.2, 2.4], [-1.0, -.6], [1.6, 1.0]].entries()) { await at(g, x, z, { yaw: .7, pitch: -.35 }); await pic(g, `under-${i}`); }
    for (const id of ['morning', 'gate']) { await sun(g, id); await at(g, -1, 2.2, { lens: [[-1.4, 1.7, 3.0], [-4.6, 6.6, -2.4]] }); await pic(g, `up-${id}`); } });
  // do the leaves and boughs give way: the lens carried through the long bough
  await part(g, 'through', async () => { await sun(g, 'morning'); for (const [i, y] of [4.4, 5.6, 6.8].entries()) { await at(g, 1, 3, { lens: [[1.6, y, 4.2], [-1, 1, -3]] }); await pic(g, `through-${i}`); } });
  await part(g, 'foot', async () => { await at(g, ...START, { lens: [[-3.4, 1.9, 1.6], [-7, 1.6, -4.1]] }); await pic(g, 'foot'); await at(g, ...START, { lens: [[1.2, 4.6, 2.2], [-3.4, 6.2, -3.2]] }); await pic(g, 'bells'); });
  await part(g, 'wide', async () => { for (const id of ['morning', 'gate']) { await sun(g, id); await at(g, ...START, { lens: [[9, 11, 20], [-3, 3, -3]] }); await pic(g, `wide-${id}`); } await sun(g, 'morning'); await at(g, ...START, { lens: [[-1.2, 26, 6], [-1.6, 0, -2]] }); await pic(g, 'above'); });
  // a gust: the held clock walked through one whole round of it, every .75 s; the lens stands still
  await part(g, 'gust', async () => { await at(g, ...START, { lens: [[-1.2, 2.4, 9.6], [-1.2, 5.2, -1]] }); for (let i = 0; i < 12; i++) { await pic(g, `gust-${String(i).padStart(2, '0')}`); await go(g, .75); } });
  await part(g, 'court', async () => { await at(g, 1.4, -3.4, { yaw: Math.PI }); await pic(g, 'looking-back'); });
});
await run('low', { quality: 'low' }, async g => { g.log('tree', await g.ev(() => window.__pt1.tree.counts)); await part(g, 'low', async () => { await at(g, ...START); for (const id of ['morning', 'gate']) { await sun(g, id); await pic(g, `first-${id}`); } await sun(g, 'morning'); await at(g, -1, 2.2, { lens: [[-1.4, 1.7, 3.0], [-4.6, 6.6, -2.4]] }); await pic(g, 'up'); await at(g, ...START, { lens: [[9, 11, 20], [-3, 3, -3]] }); await pic(g, 'wide'); }); });
back(); console.log(`PT1 LOOK ENDED ${size}: ${bad ? bad + ' parts failed' : 'nothing failed'}`); process.exit(bad ? 1 : 0);
