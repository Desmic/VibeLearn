// Task LN1 follow-up (GI1's walk, with a count of how often a made thing stands between the lens and him). A look run (nothing timed is reported from it):
//   VL_LOOK=1 node tools/probes/ln1-sight.mjs <build>/out <out dir> 844x390 way,pool
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'way,pool'] = process.argv.slice(2), DO = todo.split(',');
const back = await takeLock('ln1');
async function run(name, query, play) {
  if (!DO.includes(name)) return; let g;
  try { g = await openGame({ root, out: `${out}/${name}`, size, query }); await play(g); }
  catch (e) { console.error(name, e); process.exitCode = 1; }
  finally { if (g) { g.log('BARKED', await g.ev(() => window.__vlGuide?.barked ?? null).catch(() => null)); await g.close().catch(() => {}); } }
}
const say = async (g, w, s = 5000) => { await g.say(w); await g.wait(s); };
const shut = async g => { if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.wait(400); };
const lost = async g => { await g.wait(3000); await shut(g); await g.page.keyboard.press('F8'); await g.wait(5000);
  const p = await g.ev(() => { let o = null; window.__vlDebug.scene.traverse(x => { if (x.name === 'mira-page-ground') o = x; }); return o ? [o.position.x, o.position.z] : null; });
  g.log('page at', p); if (p) await g.goTo(p[0], p[1]); await g.wait(4500); };
try {
  await run('way', { film: 0 }, async g => {
    await lost(g); await g.still('court'); await g.ev(() => { const D = window.__vlDebug, T = D.THREE, v = new T.Vector3(), R = window.__sight = [], B = new T.Box3();
      setInterval(() => { const P = window.__vlPlay, c = D.camera, z = window.__arcade.snapshot().position, f = c.getWorldDirection(new T.Vector3()), dep = p => v.copy(p).sub(c.position).dot(f), dz = dep(new T.Vector3(z[0], z[1] + 1, z[2])); let worst = 0, over = false;
        const pr = (x, y, q) => { v.set(x, y, q).project(c); return [v.x * .5 + .5, .5 - v.y * .5]; }, h0 = pr(z[0], z[1] + 1.8, z[2]), h1 = pr(z[0], z[1], z[2]), hw = Math.abs(h1[1] - h0[1]) * .15 / c.aspect * 1.4;
        for (const k of P.root.children) { if (k.type !== 'Group' || k.name || k.children[0]?.type !== 'Group' || !k.visible) continue; B.setFromObject(k); if (B.isEmpty()) continue; const m = B.getCenter(new T.Vector3()), d = dep(m); if (d > dz - .15 || d < .2) continue;
          let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { const q = new T.Vector3(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z); if (dep(q) < .1) continue; const [x, y] = pr(q.x, q.y, q.z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          const w = Math.min(1, x1) - Math.max(0, x0), e = Math.min(1, y1) - Math.max(0, y0); if (w <= 0 || e <= 0) continue; worst = Math.max(worst, w * e); if (Math.min(x1, h0[0] + hw) > Math.max(x0, h0[0] - hw) && Math.min(y1, h1[1]) > Math.max(y0, h0[1])) over = true; }
        R.push([+window.__arcade.snapshot().elapsed.toFixed(1), +worst.toFixed(3), over ? 1 : 0]); }, 200); });
    await g.lookAt(-3.2, 6.6); await g.still('ribbon-far'); await g.goTo(-2.4, 5.4); await g.strip('ribbon', 2, 700); await g.goTo(-2.9, 6.1); await g.strip('ribbon-met', 2, 500);
    await g.goTo(-3.2, 3.0); await g.strip('star', 4, 700);
    for (const [x, y] of [[-3.8, 3.4], [-3, 2.4], [-4, 2.6], [-3.4, 3.6], [-2.6, 3]]) { if (await g.ev(() => window.__vlPlay.met.includes('star'))) break; await g.goTo(x, y); await g.wait(2500); }
    g.log('met', await g.ev(() => window.__vlPlay.met)); await g.goTo(.3, 1.2); await g.lookAt(-1.4, -1.6); await g.still('bright-far'); await g.goTo(-.4, .2); await g.lookAt(-1.4, -1.6); await g.strip('bright', 2, 900); await g.goTo(-1.1, -.6); await g.strip('bright-met', 3, 500);
    await g.goTo(1.6, -.2); await g.lookAt(3.4, -2.4); await g.strip('bird', 2, 900); await g.goTo(3.0, -1.7); await g.strip('bird-met', 4, 500);
    await g.goTo(1.7, -3.4, 7000); await g.lookAt(1.7, -5); await g.strip('dark-stop', 4, 900); await g.wait(9000); await g.strip('dark-again', 4, 1500);
    await g.say('rock'); await g.strip('rock', 2, 900); await g.goTo(1.7, 2.2); await g.goTo(1.7, -3.4, 7000); await g.strip('dark-back', 3, 700);
    for (let i = 0; i < 3; i++) { await g.say('kite'); await g.strip('kite' + i, 5, 700); await g.wait(1500); }
    await g.say('star'); await g.strip('opened', 8, 700);
    await g.ev(() => { window.__sightFrom = window.__sight.length; }); await g.goTo(2.5, -9.7); await g.lookAt(2.5, -11.2); await g.strip('door', 4, 700); await g.say('star'); await g.strip('door-star', 5, 700); await g.note('door'); await g.goTo(2.4, -5.8); await g.goTo(2.5, -9.7); await g.strip('door-back', 3, 350);
    await g.say('bird'); await g.strip('door-open', 6, 700); const V = await g.ev(() => ({ R: window.__sight, from: window.__sightFrom })), sum = r => ({ samples: r.length, overHim: r.filter(x => x[2]).length, large: r.filter(x => x[1] > .05).length, worst: Math.max(0, ...r.map(x => x[1])) });
    g.log('SIGHT whole', sum(V.R)); g.log('SIGHT from the door on', sum(V.R.slice(V.from))); (await import('node:fs')).writeFileSync(`${out}/way/sight.json`, JSON.stringify(V));
  });
  await run('pool', { film: 0, pf3: 'inward' }, async g => {
    await g.wait(4000); await shut(g); await g.goTo(2.5, -26.4, 12000); await g.wait(2500); await g.strip('pool', 3, 700);
    const L = await g.ev(() => window.__vlPlay.inward.srcs.map(S => ({ id: S.s.id, at: [S.at.x, S.at.z], reach: window.__vlPlay.inward.reachOf(S.s.id) }))); g.log('sources', L);
    for (const S of L.slice(0, 4)) { await g.goTo(S.at[0] + (2.5 - S.at[0]) * .05, S.at[1] + 1.6, 9000); await g.lookAt(...S.at); await g.strip('near-' + S.id, 3, 600); }
    await g.touchWord(L[0].id); await g.strip('touched', 3, 500);
  });
} finally { back(); process.exit(process.exitCode ?? 0); }
