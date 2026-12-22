// Task SB1: what a line keeps off, at one moment of the Warden's scene: VL_LOOK=1 node tools/probes/sb1-ground.mjs <build>/out <out> <size> "<words of the line>"
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size, words] = process.argv.slice(2);
const back = await takeLock('sb1');
let g;
try { g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } });
  for (let i = 0; i < 1500; i++) { const r = await g.ev(w => { const q = window.__vlHudWorld?.standing?.().find(s => s.text.includes(w)); return q && q.box[2] ? q : null; }, words); if (r) { await g.still('ground'); console.log(JSON.stringify(r, (k, v) => typeof v === 'number' ? Math.round(v * 100) / 100 : v)); break; } await g.wait(60); } }
finally { if (g) await g.close().catch(() => {}); back(); }
