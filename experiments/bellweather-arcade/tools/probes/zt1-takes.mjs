// Task ZT1 (from zm1-look.mjs, part `face`): four takes on Zip's face and bearing beside today's, each moment frozen and only his face, head and stance changed,
// so every column is the same instant. Needs ZT1's build copy (it adds __vlZipV3.take and .brightEyes; the game itself has neither). A look run:
//   VL_LOOK=1 node tools/probes/zt1-takes.mjs <copy>/out <out dir> [rest,delight,warden,film]
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [root, out, todo = 'rest,delight,warden,film'] = process.argv.slice(2), DO = todo.split(','), TAKES = ['today', 't1', 't2', 't3', 't4'];
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
const back = await takeLock('zt1');
/** he wears it in this same instant: his face, head and stance jump there, the clock does not move */
const wear = (g, id, eyes = 1) => g.ev(([id, eyes]) => { const z = window.__vlZipV3, r = window.__vlDebug.zipRig; z.brightEyes(eyes); for (let i = 0; i < 2; i++) { z.take(id === 'today' ? null : id, true); r.update(1e-4, 0, false); } /* twice: the lids follow where the eyes were */ }, [id, eyes]);
const solid = () => { window.__vlDebug.zipRig.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); window.__arcade.draw(); };
const pic = async (g, name) => { await g.wait(80); await g.page.screenshot({ path: `${out}/${name}.png` }); };
/** a lens for all columns, set once from where today's face is: `share` = his head's part of the picture's height; ang: round from his nose */
const lensFor = (g, share, ang = 0, drop = 0) => g.ev(([share, a, drop]) => { const D = window.__vlDebug, h = D.zipRig.bones.Head, V = h.position, c = h.localToWorld(V.clone().set(0, .09, -.03)), n = h.localToWorld(V.clone().set(0, .09, -1.03)).sub(c), y = Math.atan2(n.x, n.z) + a, d = .15 / share / Math.tan(D.camera.fov * Math.PI / 360); c.y -= drop; return { p: [c.x + Math.sin(y) * d, c.y + .02, c.z + Math.cos(y) * d], t: [c.x, c.y, c.z], d, fov: D.camera.fov }; }, [share, ang, drop]);
const through = (g, L) => g.ev(L => { window.__arcade.frame(L ? L.p : null, L ? L.t : undefined); }, L);
const size = async (g, w, h) => { await g.page.setViewportSize({ width: w, height: h }); await g.wait(700); };
const row = async (g, tag, L, extra = false) => { for (const id of TAKES) { await wear(g, id); await through(g, L); await g.ev(solid); await pic(g, `${tag}-${id}`); } if (extra) { await wear(g, 't1', 1.7); await through(g, L); await g.ev(solid); await pic(g, `${tag}-t1eyes`); } await wear(g, 'today'); };
const frozen = async (g, tag) => {
  g.log(tag, await g.ev(() => ({ ...window.__vlZipV3.state(), crown: 0, scarf: 0, t: window.__arcade.snapshot().elapsed, step: window.__vlRun.step })));
  await wear(g, 'today'); await through(g, null); const near = await lensFor(g, .33, .3), talk = await lensFor(g, .15, .3, .16); g.log('lens', near.d.toFixed(2), 'm, fov', near.fov);
  await row(g, tag + '-play1920', null); await row(g, tag + '-close', near, true); await row(g, tag + '-talk', talk);
  await size(g, 844, 390); await row(g, tag + '-play844', null); await row(g, tag + '-talk844', talk); await size(g, 1920, 1080); await through(g, null);
};
const game = async (query, play) => { let g; try { mkdirSync(out, { recursive: true }); g = await openGame({ root, out, size: '1920x1080', query }); await g.page.addStyleTag({ content: HIDE }); await play(g); } catch (e) { console.error('BROKE', String(e.stack ?? e).slice(0, 700)); process.exitCode = 1; } finally { await g?.close().catch(() => {}); } };
/** the frame in which he wears an expression, `secs` of the game's time after it came */
const when = async (g, name, secs, max = 120000) => { await g.page.waitForFunction(n => window.__vlZipV3.state().expression === n, name, { timeout: max, polling: 'raf' }); const t = await g.ev(() => window.__arcade.snapshot().elapsed); await g.page.waitForFunction(t => window.__arcade.snapshot().elapsed >= t, t + secs, { timeout: 60000, polling: 'raf' }); await g.ev(() => window.__arcade.hold(true)); };
try {
  if (DO.some(d => ['rest', 'delight', 'film'].includes(d))) await game({ film: 0 }, async g => {
    await g.wait(5000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.wait(500);
    if (DO.includes('delight')) { const w = when(g, 'delight', .8); await g.say('a red kite'); await w; await frozen(g, 'delight'); await g.ev(() => window.__arcade.hold(false)); await g.wait(6000); }
    const at = await g.at(), F = 2.4;
    // he stands; the player's lens is before him a little to one side, and he looks at it: at the one beside him
    const stand = (turn, look) => g.ev(([x, z, f, turn, look]) => { const A = window.__arcade; A.hold(true); A.frame(null); window.__vlZipV3.express(null, .1); window.__vlZipV3.feel('calm', .1); window.__vlZipV3.act(null); A.pose(x, z, f + turn, .12, 3.4, f); window.__vlZipV3.settleTurn(); const c = A.snapshot().camera; window.__vlZipLook(look ? window.__vlDebug.camera.position.clone().set(c[0], c[1] - .25, c[2]) : null); A.simulate(2); if (look) window.__vlZipLook(window.__vlDebug.camera.position.clone().set(c[0], c[1] - .25, c[2])); A.simulate(.5); }, [at[0], at[2], F, turn, look]);
    if (DO.includes('rest')) { await stand(Math.PI - .45, true); await frozen(g, 'rest'); for (const k of [2, 3]) { await stand(Math.PI - .45, true); await row(g, `rest${k}-close`, await lensFor(g, .33, .3), true); } /* two more instants: a drifting light can cross his face */ await stand(0, false); await size(g, 844, 390); await row(g, 'rest-behind844', null); await size(g, 1920, 1080); }
    if (DO.includes('film')) for (const id of ['today', 't1']) {   // five seconds at rest, twenty pictures a second of the game's own time, the same chances for both
      await g.ev(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }); await wear(g, id); await stand(Math.PI - .45, true); const L = await lensFor(g, .24, .25, .1); await through(g, L); await g.ev(() => { window.__vlZipLook(null); window.__arcade.simulate(6); }); /* the lens eases to its place first, and the ring where he was set down goes */ mkdirSync(`${out}/film-${id}`, { recursive: true });
      for (let i = 0; i < 110; i++) { if (i === 35) await g.ev(() => window.__vlZipLook(window.__vlDebug.camera.position.clone())); await g.ev(() => { window.__arcade.simulate(.05); window.__vlDebug.zipRig.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); window.__arcade.draw(); }); await g.page.screenshot({ path: `${out}/film-${id}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 90, clip: { x: 480, y: 0, width: 960, height: 1080 } }); }
      g.log('film', id);
    }
  });
  if (DO.includes('warden')) await game({ film: 0, run: 'warden' }, async g => {
    await when(g, 'joke', 1.3); await frozen(g, 'joke'); await g.ev(() => window.__arcade.hold(false));
    await when(g, 'call', .45); await frozen(g, 'call'); await g.ev(() => window.__arcade.hold(false));
  });
} finally { back(); }
