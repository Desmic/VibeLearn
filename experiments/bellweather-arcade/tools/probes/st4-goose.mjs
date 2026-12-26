// (task ST4, GW1225-08) "big goose" in the court among people: how near it comes to them, and whether it still comes to him.
//   VL_GPU=1 VL_LOOK=1 node tools/probes/st4-goose.mjs --root <build>/out --out <folder> --size 1920x1080|844x390 [--say "big goose"]
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('st4'); let g;
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0, ...Object.fromEntries(new URLSearchParams(arg('query', ''))) } }));
  await g.wait(6000); if (g.touch) await g.page.touchscreen.tap(420, 60);   // (the morning: his things are his own; from run=wall the water takes the first of them)
  const folk = () => g.ev(() => { const out = []; let r = window.__vlPlay.root; while (r.parent) r = r.parent; r.traverseVisible(x => { if (x.userData.person) { const e = x.matrixWorld.elements; out.push([+e[12].toFixed(2), +e[14].toFixed(2), x.name]); } }); const z = window.__arcade.snapshot().position; return out.map(p => [...p, +Math.hypot(p[0] - z[0], p[1] - z[2]).toFixed(1)]).filter(p => p[3] < 16).sort((a, b) => a[3] - b[3]); });
  let F = await folk(); g.log('PEOPLE', F);
  for (const line of arg('say', 'big goose').split(',')) { await g.say(line); await g.wait(4000); } await g.still('01-made');
  await g.ev(() => { let r = window.__vlPlay.root; while (r.parent) r = r.parent; const ppl = []; r.traverse(x => { if (x.userData.person) ppl.push(x); }); const T = window.__goose = []; const vis = x => { for (let q = x; q; q = q.parent) if (!q.visible) return false; return true; };
    const f = () => { const t = window.__vlPlay.things.find(t => t.word === 'goose'), z = window.__arcade.snapshot().position; if (t) { let near = 99, who = ''; for (const p of ppl) { if (!vis(p)) continue; const e = p.matrixWorld.elements, d = Math.hypot(e[12] - t.at[0], e[14] - t.at[2]); if (d < near) { near = d; who = p.name; } } T.push([performance.now() | 0, t.at[0], t.at[2], +near.toFixed(2), who, +Math.hypot(z[0] - t.at[0], z[2] - t.at[2]).toFixed(2)]); } requestAnimationFrame(f); }; f(); });
  // to the far side of somebody, so that they stand between him and it, then back past them; three people
  F = (await folk()).filter(p => p[3] > 1.2 && p[3] < 12); let n = 1; const Z = () => g.ev(() => window.__arcade.snapshot().position);
  { const f = ["actor-woman", "actor-child", "actor-rider"]; F.sort((a, b) => f.includes(b[2]) - f.includes(a[2])); }   // (first the three who stand together)
  for (const [x, zz, name] of F) { if (n > 4) break; const G = await g.ev(() => window.__goose.at(-1)), l = Math.hypot(x - G[1], zz - G[2]) || 1; if (l < 1.5) continue; if (name === 'Mira') continue; const to = [x + (x - G[1]) / l * 2.6, zz + (zz - G[2]) / l * 2.6]; if (!(await g.ev(([a, b]) => window.__arcade.walkable(a, b), to))) continue;
    g.log('ROUND', name, [x, zz], 'to', to.map(v => +v.toFixed(1))); const w = g.goTo(...to, 15000); await w; await g.still(`02-${n}-b`); await g.wait(1400); await g.still(`02-${n}-c`); await g.wait(4000);
    g.log('NOW', await g.ev(() => window.__goose.at(-1)), 'he', await Z()); await g.still(`02-${n}-d`); n++; }
  // jitter: while he stands, how far it moves in the last two seconds
  g.log('RESULT', await g.ev(() => { const T = window.__goose, end = T.at(-1), last = T.filter(q => q[0] > end[0] - 2000); let path = 0; for (let i = 1; i < last.length; i++) path += Math.hypot(last[i][1] - last[i - 1][1], last[i][2] - last[i - 1][2]); const low = T.reduce((a, b) => b[3] < a[3] ? b : a), t = window.__vlPlay.things.find(t => t.word === 'goose'); return { nearest: low, times: T.length, under1: T.filter(q => q[3] < 1).length, movedInLast2s: +path.toFixed(2), fromHim: end[5], big: t?.facts, thing: window.__vlFit?.goose ?? null }; }));
} catch (e) { console.error(e); } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST4 GOOSE ENDED'); }
