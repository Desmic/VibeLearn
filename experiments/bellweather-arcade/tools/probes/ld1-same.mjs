// (task LD1) The same moment from the same places, for two builds side by side: the loop stopped (capture=1), the clock moved by hand.
//   VL_LOOK=1 node tools/probes/ld1-same.mjs <build> <out folder> <size>       then python tools/probes/ld1-same.py <out a> <out b>
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size] = process.argv.slice(2), back = await takeLock('ld1'); let g;
const CAMS = { court: [[-3.6, 3.2, 10.5], [1, 1.6, -2]], floor: [[0, 7.5, 6], [0, 0, -.5]], water: [[-6, 2.4, 1], [40, 9, 0]], city: [[2, 6, 9], [-30, 4, -40]], sky: [[0, 2.5, 6], [10, 40, -50]], west: [[6, 3, -4], [-12, 2, 4]],
  way: [[0, 4.5, 14], [0, 2, 46]], gate: [[4, 4, 58], [0, 1.6, 46]], trees: [[-8, 3.4, 54], [2, 2.6, 44]], faces: [[-2.6, 1.7, 3.2], [-2.6, 1.3, -1]] };
try { g = await openGame({ root: root + '/out', out, size, query: { film: 0, capture: 1, simlife: 0 }, stills: false });
  await g.wait(24000); await g.ev(() => { window.__arcade.simulate(4); });
  for (const [n, [p, t]] of Object.entries(CAMS)) { await g.ev(([p, t]) => { const A = window.__arcade; for (let i = 0; i < 3; i++) A.frame(p, t); }, [p, t]); await g.page.screenshot({ path: `${out}/${n}.png` }); }
  g.log('repaints', await g.ev(() => window.__vlCourtPlace.stats)); g.log('errors gl', await g.ev(() => window.__vlDebug.renderer.getContext().getError()));
} catch (e) { console.error(e); } finally { await g?.close(); back(); }
