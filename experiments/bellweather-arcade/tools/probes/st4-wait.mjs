// (task ST4: this whole file) W1226-JB1-11: the thing that waits as his ride, from where he stands when the seal has given. E, or a touch on it, gets him on.
//   VL_LOOK=1 node tools/probes/st4-wait.mjs --root <build>/out --out <folder> --size 1920x1080 --word "red kite" [--by key|touch] [--at x,z]
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, run: 'wall' } })); const P = g.page, has = w => g.ev(w => window.__vlRun.wall.log.some(x => x.what === w), w);
  await g.until('armed', () => window.__vlRun.wall.log.some(x => x.what === 'armed'), 60000); await g.wait(2500); if (arg('at')) { const [x, z] = arg('at').split(',').map(Number); await g.ev(([x, z]) => window.__vlTp(x, z, 0), [x, z]); await g.wait(1200); }
  await g.say(arg('word', 'red kite')); await g.until('waits', () => window.__vlRun.wall.log.some(x => x.what === 'waits'), 32000);
  const M = () => g.ev(() => { let m = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'waiting-mark') m = o; }); const v = m?.position.clone().project(window.__vlDebug.camera), z = window.__arcade.snapshot().position; return m ? { shown: m.children.some(c => c.visible), at: m.position.toArray().map(x => +x.toFixed(1)), px: [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight].map(Math.round), him: z.map(x => +x.toFixed(1)) } : null; });
  for (const [s, n] of [[1500, 'goes'], [2200, 'hangs'], [2500, 'given-back'], [3500, 'later'], [2500, 'comes-in'], [2500, 'comes-in2']]) { await g.wait(s); await g.still(n); g.log(n, JSON.stringify(await M())); }
  const m = await M(); if (arg('by', 'key') === 'key') await P.keyboard.press('KeyE'); else await P.mouse.click(m.px[0], m.px[1]);
  for (let i = 0; i < 6; i++) { await g.wait(300); await g.still('on' + i); } g.log('TOOK HIM', await has('comes'), 'RIDES', await g.ev(() => window.__vlWall.active), 'mark', JSON.stringify(await M())); await g.wait(2500); await g.still('rides'); g.log('KIND', await g.ev(() => window.__vlWall.kind), await g.ev(() => window.__vlRun.wall.log));
} catch (e) { console.error(e); } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST4 WAIT ENDED'); }
