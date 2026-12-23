// Task MF2 (MF2-D5): what kit/world-walk.ts's always comparing the local matrix costs. The build's own module and a copy of it with the old
// condition put back, in turn on the same frames of the same page (each walks the scene as the frame left it). A TIMING run: the game alone.
//   node tools/probes/mf2-walk-time.mjs --root <build>/out --out <folder> [--size 844x390]
import { openGame, takeLock } from './lib/player.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const root = arg('root'), now = readFileSync(root + '/src/kit/world-walk.js', 'utf8'), re = /if\s*\(o\.matrixWorldNeedsUpdate\s*\|\|\s*o\.isBone\)/;
if (!re.test(now)) { console.log('the compiled module is not as expected'); process.exit(2); }
writeFileSync(root + '/src/kit/world-walk-was.js', now.replace(re, 'if (o.matrixWorldNeedsUpdate)'));
const give = await takeLock('mf2'); let g;
try {
  g = await openGame({ root, out: arg('out'), size: arg('size', '844x390'), query: { film: 0, run: 'warden' }, stills: false });
  const run = where => g.ev(async where => {
    const url = performance.getEntriesByType('resource').map(r => r.name).find(n => /kit\/world-walk\.js/.test(n)), was = url.replace('world-walk.js', 'world-walk-was.js'), A = await import(url), B = await import(was), S = window.__vlDebug.scene, D = { now: [], was: [] };
    for (let i = 0; i < 600; i++) { await new Promise(r => requestAnimationFrame(r)); const order = i % 2 ? [['now', A], ['was', B]] : [['was', B], ['now', A]];
      A.walkWorld(S); for (const [n, M] of order) { const t = performance.now(); for (let k = 0; k < 5; k++) M.walkWorld(S); D[n].push((performance.now() - t) / 5); } }
    const q = (a, p) => +[...a].sort((x, y) => x - y)[Math.floor(a.length * p)].toFixed(4);
    return { where, objects: A.walkStats.seen, redone: A.walkStats.redone, was: { median: q(D.was, .5), p90: q(D.was, .9) }, now: { median: q(D.now, .5), p90: q(D.now, .9) } };
  }, where);
  await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); await new Promise(r => setTimeout(r, 4000));
  for (const w of ['the scene, first', 'the scene, second']) console.log(JSON.stringify(await run(w)));
} finally { if (g) await g.close(); give(); }
process.exit(0);
