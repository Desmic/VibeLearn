// Task FR1: the far shore in the game. A look run, everything in one (never a number of speed from it):
//   VL_LOOK=1 node tools/probes/fr1-look.mjs <build>/out <out dir> 844x390 [high,low,old]
// high: what the shader says on the card first; fixed views; dusk and drained; which cloud stands before the shore; the walk; the ride, high and under the crest
// low, old: the fixed views and the counts only (old = ?shore=old, the shore as it was)
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [root, out, size = '844x390', todo = 'high,low'] = process.argv.slice(2), back = await takeLock('fr1');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
const VIEWS = { court: [[-1.2, 5.6, 0], null], courtwide: [[-1.2, 5.6, 0], [[-3.5, 4.2, 12.5], [2.5, 1.6, -8]]], wide: [[-1.2, 5.6, 0], [[-9, 11, 24], [4, 0, -14]]], south: [[-1.2, 5.6, Math.PI], null], tiles: [[-1.2, 5.6, 0], [[-2, 2.6, -6], [60, 40, 90]]], pool: [[2.5, -26.4, 0], null], shoretop: [[-1.2, 5.6, 0], [[150, 170, -40], [260, 215, 60]]] };
/** what the card says of the shore's program and the wall's */
const PROGRAMS = () => { const D = window.__vlDebug, R = D.renderer, gl = R.getContext(), L = {}; D.scene.traverse(o => { if (!/^far-shore-|^lake-wall-sheet$/.test(o.name) || L[o.name]) return; const p = R.properties.get(o.material).currentProgram; L[o.name] = p ? { linked: gl.getProgramParameter(p.program, gl.LINK_STATUS), says: JSON.stringify(p.diagnostics ?? null).slice(0, 1500), n: o.count ?? 1 } : 'never drawn'; }); return L; };
const settle = async g => { for (let i = 0, same = 0, last = ''; i < 50 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length, window.__vlCourtPlace?.stats?.pieces ?? 0].join(); }); same = s === last && !s.endsWith(',0') ? same + 1 : 0; last = s; await g.wait(1500); } };
const pic = (g, n) => g.page.screenshot({ path: `${g.out}/${n}.jpg`, quality: 92, type: 'jpeg' });
const stand = (g, [him, lens]) => g.ev(([p, l]) => { const A = window.__arcade; A.hold(true); A.frame(null); A.pose(p[0], p[1], p[2], .2, 3.4, p[2]); A.simulate(1); if (l) A.frame(l[0], l[1]); A.draw(); A.draw(); }, [him, lens]);
const redraw = g => g.ev(() => { window.__arcade.draw(); window.__arcade.draw(); });
const views = async (g, names = Object.keys(VIEWS)) => { for (const n of names) { await stand(g, VIEWS[n]); await g.wait(500); await redraw(g); await pic(g, n); } };
/** one part failing does not cost the rest of the run */
const part = async (g, n, f) => { g.log('PART', n); try { await f(); } catch (e) { g.log('FAILED', n, String(e).slice(0, 400)); process.exitCode = 1; } };
async function run(name, query, play) {
  const said = []; let g; const prep = page => { page.on('console', m => { if (/THREE|shader|GLSL|WebGL/i.test(m.text())) said.push(m.type() + ': ' + m.text().slice(0, 3000)); }); };
  mkdirSync(`${out}/${name}`, { recursive: true });
  try { g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query }, prep }); await g.page.addStyleTag({ content: HIDE }); await settle(g); await g.page.keyboard.press('Escape'); await stand(g, VIEWS.court);
    g.log('SHADER said', said); g.log('PROGRAMS', await g.ev(PROGRAMS)); g.log('SHORE', await g.ev(() => window.__vlCourtPlace?.stats?.shore ?? null)); await play(g); g.log('SHADER said at the end', said.slice(0, 12));
  } catch (e) { console.error(name, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); } }
try {
  const DO = todo.split(',');
  if (DO.includes('high')) await run('high', { wallride: 1, ride: 'wait' }, async g => {
    await part(g, 'views', () => views(g));
    await part(g, 'clouds', async () => {
      // each kind of cloud taken away in turn, in the wide view; then what a ray meets through the puffs' place
      for (const n of ['cloud-masses', 'horizon-clouds', 'cloud-sea']) { await stand(g, VIEWS.courtwide); g.log('without', n, await g.ev(n => { let k = 0; window.__vlDebug.scene.traverse(o => { if (o.name === n && o.layers) { o.userData.fr1 = o.layers.mask; o.layers.mask = 0; k++; } }); return k; }, n)); await redraw(g); await pic(g, 'clouds-without-' + n); await g.ev(n => window.__vlDebug.scene.traverse(o => { if (o.name === n && o.userData.fr1 !== undefined) { o.layers.mask = o.userData.fr1; delete o.userData.fr1; } }), n); }
      await stand(g, VIEWS.courtwide); for (const r of await g.ev(() => { const D = window.__vlDebug, T = D.THREE, R = new T.Raycaster(), L = []; D.camera.updateMatrixWorld(); const all = []; D.scene.traverse(o => { if (!o.isMesh || /^(cloud-sea|sky|lake-wall|far-shore)/.test(o.name)) return; for (let q = o; q; q = q.parent) if (!q.visible) return; all.push(o); });
        for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const x = .5 + i * .017, y = .12 + j * .028; R.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), D.camera); let h = null; try { h = R.intersectObjects(all, false)[0]; } catch { /* a mesh a ray cannot ask */ } if (!h) continue; const n = []; for (let q = h.object; q && n.length < 4; q = q.parent) n.push(q.name || q.type); L.push([x.toFixed(3), y.toFixed(3), Math.round(h.distance) + ' m', h.point.toArray().map(Math.round).join('/'), n.join('<'), [].concat(h.object.material)[0]?.name, h.instanceId ?? ''].join(' | ')); } return L; })) g.log('ray', r);
    });
    await part(g, 'light', async () => {
      const u = v => g.ev(v => window.__vlDebug.scene.traverse(o => { if (o.name === 'lake-wall-sheet') o.material.uniforms.uLight.value = v; }), v);
      await stand(g, VIEWS.courtwide); await u(.15); await redraw(g); await pic(g, 'drained-courtwide'); await u(1);
      await g.ev(() => window.__vlMood.force('dusk')); for (const n of ['court', 'courtwide']) { await stand(g, VIEWS[n]); await g.ev(() => window.__arcade.simulate(6)); if (VIEWS[n][1]) await g.ev(l => window.__arcade.frame(l[0], l[1]), VIEWS[n][1]); await redraw(g); await pic(g, 'dusk-' + n); } await g.ev(() => window.__vlMood.force(null));
    });
    await part(g, 'walk', async () => { await g.ev(() => { const A = window.__arcade; A.frame(null); A.pose(-1.2, 5.6, 0, .2, 3.4, 0); A.hold(false); }); await g.wait(1500);
      let on = true; const film = (async () => { for (let i = 0; on && i < 24; i++) { await pic(g, 'walk-' + String(i).padStart(2, '0')).catch(() => {}); await g.wait(900); } })(); for (const [x, z] of [[1.25, -.8], [1.25, -4], [1.7, -7.5], [2.5, -26.4]]) await g.goTo(x, z, 20000).catch(e => g.log('goTo', String(e))); on = false; await film; });
    await part(g, 'ride', async () => {
      await g.ev(() => { window.__arcade.frame(null); window.__arcade.hold(false); }); if (!await g.until('ride ready', () => !!window.__vlRide, 60000)) return;
      g.log('go', await g.ev(() => window.__vlRide.go('red kite'))); await g.ev(() => window.__vlRide.stick({ x: 0, y: 0 })); await g.until('on the water', () => window.__vlRide.ride?.phase === 'ride', 40000);
      for (const [n, a, b, way] of [['low', 60, 40, .5], ['high', 80, 215, .4], ['high2', 230, 215, .4], ['crest', 60, 255, .1], ['crest2', 180, 255, .1], ['crest3', 290, 255, .1]]) { await g.ev(([a, b, w]) => { window.__vlRide.ride.seat.set(a, b, w, 20); window.__vlRide.stick({ x: 0, y: .3 }); }, [a, b, way]);
        for (let i = 0; i < 4; i++) { await g.wait(i ? 350 : 900); await pic(g, `ride-${n}-${i}`); } g.log(n, await g.ev(() => { const s = window.__vlRide.ride.seat.state; return { a: +s.a.toFixed(0), b: +s.b.toFixed(0), zip: window.__vlDebug.zipRig.root.position.toArray().map(Math.round), cam: window.__vlDebug.camera.position.toArray().map(Math.round) }; })); }
    });
  });
  if (DO.includes('low')) await run('low', { quality: 'low' }, g => part(g, 'views', () => views(g, ['court', 'courtwide', 'wide', 'shoretop'])));
  if (DO.includes('old')) await run('old', { shore: 'old' }, g => part(g, 'views', () => views(g)));
} finally { back(); console.log('FR1 LOOK ENDED', size, process.exitCode ?? 0); process.exit(process.exitCode ?? 0); }
