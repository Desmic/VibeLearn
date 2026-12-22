// Task PS1: where places round the seal's isle land on the screen from the ordinary stands (px of the page), with his ring open.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const label = process.argv[2], size = process.argv[3] ?? '844x390', S0 = 'E:/Projects/VibeLearn/_scratch_review/ps1', out = `quality/ps1/place-${label}-${size.split('x')[0]}`; mkdirSync(out, { recursive: true });
process.env.TMP = process.env.TEMP = S0 + '/tmp'; const back = await takeLock('ps1'); let g = null;
try {
  g = await openGame({ root: `${S0}/game-${label}/out`, out, size, query: { film: 0, pf3: 'seal' } }); await g.wait(3500);
  await g.goTo(2.5, -37.2); await g.goTo(2.5, -41.4); await g.wait(1500);
  for (const [n, x, z] of [['w', .6, -44.6], ['c', 2.4, -44.6], ['e', 4.6, -43.8]]) { await g.goTo(x, z, 5000); await g.wait(2600); await g.still(n);
    g.log(n, await g.ev(() => { const p = window.__vlPlay, s = window.__arcade.snapshot(), S = p.inward.srcs.find(x => x.s.id === 'door'), V = S.at.constructor; let c = null; p.inward.root.parent.traverseAncestors?.(() => {}); 
      let r = p.inward.root; while (r.parent) r = r.parent; r.traverse(o => { if (o.isPerspectiveCamera && !c) c = o; });
      return { zip: s.position.map(v => +v.toFixed(2)), cam: s.camera.map(v => +v.toFixed(2)), hasCam: !!c, keys: Object.keys(window.__arcade).join(' '), lines: S.pre?.position.toArray() }; })); }
} catch (e) { console.error(e); } finally { if (g) await g.close(); back(); }
