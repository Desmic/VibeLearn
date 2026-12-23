// Task WL1: does the world hold together? A look run (never a number from it):
//   VL_LOOK=1 node tools/probes/wl1-look.mjs <build>/out <out dir> 844x390 load,views,shell[,slow,fail]
//   load   the pool's start: a still as the loading page goes and every 2 s after; what of the place is there each time
//   slow   the same with every file of the place 9 s late     fail   the same with the great tree's and one isle's file failing once
//   views  fixed views of the court, the way, the pool, the water with the place whole and the clock held    shell  inside the shell
import { openGame, takeLock } from './lib/player.mjs';
import { existsSync } from 'node:fs';
const [root, out, size = '844x390', todo = 'load,views'] = process.argv.slice(2), DO = todo.split(','), only = process.env.WL1_VIEWS?.split(',');
const back = await takeLock('wl1');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
const there = () => { const S = window.__vlDebug.scene, on = n => { let r = 'none'; S.traverse(o => { if (o.name !== n || r === 'yes') return; let vis = true, held = false; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; o.traverse(c => { if (c.layers.mask === 1 << 30) held = true; }); r = !vis ? 'hidden' : held ? 'held' : 'yes'; }); return r; };
  const marks = Object.fromEntries(performance.getEntriesByType('mark').filter(m => /^vl:/.test(m.name)).map(m => [m.name.slice(3), Math.round(m.startTime)]));
  return { now: Math.round(performance.now()), tree: on('oa-tree'), leaves: on('oa-leaf-cards'), isles: on('oa-isles'), hall: on('oa-hall'), shore: on('oa-shore'), city: Object.keys(window.__vlCity?.stats ?? {}).length, pieces: window.__vlCourtPlace?.stats?.pieces ?? 0, marks }; };
async function run(name, query, play, prep) { let g; try { g = await openGame({ root, out: `${out}/${name}`, size, query, prep }); await play(g); } catch (e) { console.error(name, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); } }
const pic = (g, n) => g.page.screenshot({ path: `${g.out}/${n}.jpg`, quality: 92, type: 'jpeg' });
const early = async g => { for (let i = 0; i < 7; i++) { g.log('there', i, await g.ev(there)); await pic(g, `early-${i}`); await g.wait(2000); } };
const place = /\/(props\/place|city)\/[^?]*\.(glb|jpg|png|webp|ktx2)/;
const serve = (r, folder) => { const f = folder + decodeURIComponent(new URL(r.request().url()).pathname); return existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); };
const settle = async g => { for (let i = 0, same = 0, last = ''; i < 50 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length, window.__vlCourtPlace?.stats?.pieces ?? 0].join(); }); same = s === last && !s.endsWith(',0') ? same + 1 : 0; last = s; await g.wait(1500); } g.log('settled', await g.ev(there)); };
// a view: where he stands (x, z, facing) and the lens (from, to); null: the play camera
const VIEWS = {
  mist: [[-1.2, 5.6, 0], [[-4.3, 1.1, 9.5], [-1.2, 1, 5.6]]], mist2: [[-1.2, 5.6, 0], [[-3.4, 1.2, 9.9], [-1.2, 1, 5.6]]], ribbon: [[-1.2, 5.6, 0], [[-1.4, 1.7, 8.6], [-3.4, 1.3, 6.4]]], ribbonfar: [[-1.2, 5.6, 0], [[1.6, 1.8, 9.4], [-3.4, 1.4, 5.4]]],
  court: [[-1.2, 5.6, 0], null], courtwide: [[-1.2, 5.6, 0], [[-3.5, 4.2, 12.5], [2.5, 1.6, -8]]], north: [[0, -.5, 0], null], west: [[-1, 3, -1.6], null], corner: [[-2.2, 5.2, 2.4], [[-5.2, 1.6, 8.6], [1.5, 1.1, 0]]], corner2: [[-3.2, 6.6, .4], null],
  waydown: [[1.7, -7.5, 0], null], poolview: [[2.5, -26.4, 0], null], poolback: [[2.5, -26.4, 0], [[4.8, 2.6, -33], [1.5, 1.6, -12]]], poolwater: [[2.5, -26.4, 0], [[2.5, 3.2, -26], [3.5, .2, -34]]],
  lake: [[-1.2, 5.6, 0], [[8.2, 2.3, .4], [90, -40, -10]]], lakedown: [[-1.2, 5.6, 0], [[10.5, 2.3, .4], [70, -56, 30]]], lakesun: [[-1.2, 5.6, 0], [[10.5, 2.3, 4], [60, -56, 80]]], lakefar: [[-1.2, 5.6, 0], [[10.5, 2.3, 4], [70, -30, -120]]], channel: [[-1.2, 5.6, 0], [[0, 2.4, 7.4], [1.5, .1, 2.5]]], lily: [[-1.2, 5.6, 0], [[2.6, 1.9, 11.6], [6.4, .35, 7.6]]], gate: [[-1.2, 53.8, 0], null], wide: [[-1.2, 5.6, 0], [[-9, 11, 24], [4, 0, -14]]],
};
const views = async g => { for (const [n, [him, lens]] of Object.entries(VIEWS)) { if (only && !only.includes(n)) continue;
  await g.ev(([p, l]) => { const A = window.__arcade; A.hold(true); A.frame(null); A.pose(p[0], p[1], p[2], .2, 3.4, p[2]); A.simulate(1); if (l) A.frame(l[0], l[1]); A.draw(); A.draw(); }, [him, lens]); await g.wait(500); await g.ev(() => window.__arcade.draw()); await pic(g, n); }
  g.log('sun', await g.ev(() => { const s = window.__vlMood?.state; return s ? [s.sunDir?.toArray?.(), s.sunColor?.getHexString?.()] : null; })); };
try {
  if (DO.includes('load')) await run('load', { film: 0, pf3: 'inward' }, early);
  if (DO.includes('slow')) await run('slow', { film: 0, pf3: 'inward' }, early, async (page, folder) => { await page.route(u => place.test(u.pathname), async r => { await new Promise(s => setTimeout(s, 9000)); await serve(r, folder).catch(() => {}); }); });
  if (DO.includes('fail')) await run('fail', { film: 0, pf3: 'inward' }, early, async (page, folder) => { const seen = new Set(); await page.route(u => /place-(tree|isle-far)|place-tree-far|city-gen-/.test(u.pathname), async r => { const k = r.request().url(); if (seen.has(k)) return serve(r, folder); seen.add(k); return r.abort(); }); });
  if (DO.includes('views')) await run('views', { film: 0 }, async g => { await g.page.addStyleTag({ content: HIDE }); await settle(g); await g.page.keyboard.press('Escape'); await views(g); });
  if (DO.includes('shell')) await run('shell', { film: 0, run: 'warden' }, async g => { await g.until('after', () => window.__vlRun.phase === 'after', 150000); await pic(g, 'after-0'); await g.wait(400); await pic(g, 'after-1'); await g.wait(1500); await pic(g, 'after-2'); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 15000); await g.wait(600);
    for (const [n, x, z] of [['west', -9, 2], ['southwest', -6, 9], ['north', .3, -9]]) { await g.lookAt(x, z); await g.wait(500); await pic(g, 'shell-' + n); } });
  // things: what he makes in the court, and whether the gate and a bridge stay in sight (LN1-D6)
  if (DO.includes('things')) await run('things', { film: 0 }, async g => { await settle(g); for (const w of ['kite', 'lantern', 'twelve lanterns', 'boat', 'bridge', 'castle']) { await g.say(w); await g.wait(4500); await pic(g, 'made-' + w.replace(' ', '-')); } });
  // walk: a lantern, a bell and a boat made near the gate, then on through it (what steps aside beside what draws in at the lens)
  if (DO.includes('walk')) await run('walk', { film: 0 }, async g => { await settle(g); await g.goTo(.6, 1.8).catch(e => g.log('goTo', String(e))); for (const w of ['bell', 'lantern', 'bridge']) { await g.say(w); await g.wait(3500); await pic(g, 'near-' + w); }
    let on = true; const film = (async () => { for (let i = 0; on && i < 30; i++) { await pic(g, 'walk-' + String(i).padStart(2, '0')).catch(() => {}); await g.wait(450); } })(); for (const [x, z] of [[1.25, -.8], [1.25, -4], [1.7, -7]]) await g.goTo(x, z).catch(e => g.log('goTo', String(e))); on = false; await film; });
  // trunk: whose are the dark branches before the great tree, seen from the pool (a ray through each of a few points of `poolback`)
  if (DO.includes('trunk')) await run('trunk', { film: 0 }, async g => { await settle(g); await g.page.keyboard.press('Escape'); only?.push('poolback'); await views(g); for (const r of await g.ev(() => { const D = window.__vlDebug, T = D.THREE, R = new T.Raycaster(), L = []; window.__arcade.frame([4.8, 2.6, -33], [1.5, 1.6, -12]); window.__arcade.draw(); D.camera.updateMatrixWorld();
    for (const [x, y] of [[1237, 520], [1232, 470], [1180, 455], [1290, 430], [1240, 545], [866, 450], [741, 560]]) { R.setFromCamera(new T.Vector2(x / 960 - 1, 1 - y / 540), D.camera); const hs = R.intersectObjects(D.scene.children, true).filter(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return h.object.isMesh; }).slice(0, 5);
      for (const h of hs) { const n = []; for (let q = h.object; q; q = q.parent) n.push(q.name || q.type); const m = [].concat(h.object.material)[0]; L.push([x, y, h.distance.toFixed(1), h.point.toArray().map(v => +v.toFixed(1)).join(), n.slice(0, 5).join('<'), m?.name, m?.color?.getHexString?.(), h.object.parent?.children.indexOf(h.object), h.object.isInstancedMesh ? 'inst' + h.object.count : '', h.object.geometry.attributes.position.count].join(' | ')); } } return L; })) g.log('ray', r); });
} finally { back(); process.exit(process.exitCode ?? 0); }
