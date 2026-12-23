// (task SP1) Proof 3, the same objects: the children of the group `play` and of the scene, in order, at the start and after the loss; and the keys of
// __vlPlay and __vlRun, which are getters and which can be written. A logic run (the Intel lane) is enough: it reads lists, it judges no picture.
//   VL_CHIP=intel node tools/sp1-objects.mjs --root <copy>/out --out quality/sp1/objects-<name>
//   node tools/sp1-objects.mjs --compare <a>/objects.json <b>/objects.json
import { readFileSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const c = process.argv.indexOf('--compare');
if (c > 0) {
  const [a, b] = [1, 2].map(k => JSON.parse(readFileSync(process.argv[c + k], 'utf8'))); let faults = 0;
  const diff = (label, x, y) => { const n = x.length, m = y.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = x[i] === y[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
    const o = []; let i = 0, j = 0; while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) { i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) o.push(`only in the first, place ${i}: ${x[i++]}`); else o.push(`only in the second, place ${j}: ${y[j++]}`); }
    console.log(`${label}: ${n} and ${m}, ${o.length ? 'DIFFERENT' : 'the same, in the same order'}`); for (const s of o) { faults++; console.log('   ' + s); } };
  for (const at of ['start', 'loss']) for (const k of ['play', 'scene']) diff(`${at}, children of ${k}`, a[at][k], b[at][k]);
  for (const k of ['__vlPlay', '__vlRun']) diff(`keys of ${k}`, a.keys[k], b.keys[k]);
  console.log(faults ? `${faults} differences (a passer-by who wandered in is no fault; say which they are)` : 'the same objects'); process.exit(faults ? 1 : 0);
}
const { openGame, takeLock } = await import('./probes/lib/player.mjs');
const give = await takeLock(arg('who', 'sp1')), out = arg('out', 'quality/sp1/objects'); let g = null;
try {
  g = await openGame({ root: arg('root'), out, query: { film: 0 }, stills: false });
  const lists = () => g.ev(() => { const root = window.__vlPlay.root; let scene = root; while (scene.parent) scene = scene.parent; const row = o => `${o.name || '-'} | ${o.type} | ${o.renderOrder}`; return { play: root.children.map(row), scene: scene.children.map(row) }; });
  const r = { build: readFileSync(arg('root') + '/build.json', 'utf8').trim() };
  await g.wait(4000); r.start = await lists();
  r.keys = await g.ev(() => Object.fromEntries(['__vlPlay', '__vlRun'].map(n => [n, Object.entries(Object.getOwnPropertyDescriptors(window[n])).map(([k, d]) => `${k}: ${d.get ? 'getter' + (d.set ? ' and setter' : '') : typeof d.value === 'function' ? 'function' : 'value'}${d.writable ? ', can be written' : ''}`)])));
  g.log('REMOTE lose() (the loss without the scene)'); await g.ev(() => window.__vlPlay.lose()); await g.wait(8000); r.loss = await lists();
  writeFileSync(`${out}/objects.json`, JSON.stringify(r, null, 1)); g.log('objects.json', { start: [r.start.play.length, r.start.scene.length], loss: [r.loss.play.length, r.loss.scene.length], keys: Object.values(r.keys).map(k => k.length) });
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); give(); }
