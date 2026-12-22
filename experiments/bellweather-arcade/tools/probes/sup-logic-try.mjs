// (supervisor, 23 Dec) the smallest probe on the shared player: opens the level in play, says one word, takes a still, closes.
// Used to prove the Intel-chip lane:  VL_CHIP=intel node tools/probes/sup-logic-try.mjs <build>/out <outdir>
import { takeLock, openGame } from './lib/player.mjs';
const [root, out] = process.argv.slice(2), back = await takeLock('sup'); let g = null;
try {
  g = await openGame({ root, out, size: '844x390', query: { film: 0 } });
  await g.note('opened');
  await g.say('bird'); await g.wait(5000); await g.note('after saying bird');
  await g.still('logic-try');
} finally { if (g) await g.close(); back(); }
