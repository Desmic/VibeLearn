// (task LD1, FZ1-D1) What each repaint of the court changed, and when: node tools/probes/ld1-tidy.mjs <build made with the logging court-place.ts> <out folder> <size> [seconds of play after the film]
// (the logging copy is _scratch_review/ld1/logsrc/court-place.ts: it compares the scene before and after each repaint; window.__ld1tidy)
import { writeFileSync } from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size, secs = '60'] = process.argv.slice(2), back = await takeLock('ld1'); let g;
try { g = await openGame({ root: root + '/out', out, size, query: { film: null }, stills: false });
  await g.until('film', () => window.__vlFilm.playing, 60000); await g.until('film over', () => !window.__vlFilm.playing, 150000);
  for (const t0 = Date.now(); Date.now() - t0 < secs * 1000;) { await g.goTo(3.6, 3); await g.wait(2500); await g.goTo(-2.6, 6); await g.wait(2500); }
  writeFileSync(out + '/tidy.json', JSON.stringify(await g.ev(() => window.__ld1tidy)));
} catch (e) { console.error(e); } finally { await g?.close(); back(); }
