// Task JB1: after the loss, only W is held from where he is left. Does he come to the shell's thin place without a stop?   VL_GPU=1 VL_LOOK=1 node tools/probes/jb1-w.mjs --root <build>/out --out <folder> --size 1920x1080
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('jb1'); let g = null;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { run: 'warden' } }); g.page.on('pageerror', e => g.log('PAGE ERROR', e.message));
  if (!(await g.until('the scene is over', () => window.__vlRun.phase === 'after' && window.__vlDebug.held().free, 150000))) throw Error('never free'); await g.wait(1500); await g.still('left');
  const at = () => g.ev(() => { const z = window.__arcade.snapshot().position, s = window.__vlPlay.trap.seam; return { zip: z.map(v => +v.toFixed(2)), toThin: +Math.hypot(z[0] - s.x, z[2] - s.z).toFixed(2) }; });
  g.log('LEFT AT', await at()); await g.page.keyboard.down('w'); for (let i = 0; i < 20; i++) { await g.wait(500); g.log('W', (i + 1) * .5, await at()); if (i % 4 === 3) await g.still('w-' + (i + 1) / 2); } await g.page.keyboard.up('w');
} catch (e) { console.error(e.message.slice(0, 600)); process.exitCode = 1; } finally { try { await g?.close(); } finally { back(); } }
console.log('JB1 W ENDED', process.exitCode ? 'WITH A FAULT' : 'well');
