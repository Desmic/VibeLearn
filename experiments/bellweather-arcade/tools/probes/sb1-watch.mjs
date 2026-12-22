// Task SB1: every spoken line and thought watched frame by frame: where it stands, where its speaker is, each time it moves.
//   VL_LOOK=1 node tools/probes/sb1-watch.mjs <build>/out <out dir> 844x390 scene,shell
// Imported by sb1-pool.mjs. In the page: `__sb1` keeps, for each line, its places. From outside: a still as a line is first up, one a second later
// and one after each move (names: <n>-<first|later|moved>-<who>). `report()` prints one row a line and saves lines.json.
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export async function watchSpeech(g) {
  await g.ev(() => {
    const D = window.__vlDebug, H = window.__vlHudWorld, G = window.__vlGuide, S = window.__sb1 = { lines: [], live: new Map(), cuts: 0, shots: [] };
    const c = D.camera, V = c.position.clone(), lp = c.position.clone(), lq = c.quaternion.clone(); let was = null;
    const each = () => { requestAnimationFrame(each); const t = window.__arcade.snapshot().elapsed; if (t === was) return; was = t;
      const cut = c.position.distanceTo(lp) > 1.2 || c.quaternion.angleTo(lq) > .3; lp.copy(c.position); lq.copy(c.quaternion); if (cut) S.cuts++;
      const W = innerWidth, Hh = innerHeight, on = G.onScreen(), seen = new Set();
      for (const d of H.air.drawn) { if (d.kind !== 'line' && d.kind !== 'thought') continue; const text = H.air.textOf(d.key), id = d.key + text, q = on.find(q => q.text === text); if (q?.who && q.who !== d.who) continue; seen.add(id);   // (an old line still drying under the same key)
        let L = S.live.get(id); const b = d.box, x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2;
        if (!L) { L = { n: S.lines.length, who: d.who, kind: d.kind, text, t, moves: [], cutsIn: 0, far: 0, face: 0, frames: 0, out: 0, off: 0 }; S.lines.push(L); S.live.set(id, L); S.shots.push([L.n, 'first', d.who]); L.first = [b.x0, b.y0, b.x1, b.y1].map(Math.round); L.later = false; }
        else { const m = Math.hypot(b.x0 - L.b.x0, b.y0 - L.b.y0); if (cut) { L.cutsIn++; L.since = 0; } if (m > 2 && d.alpha > .05) { const k = L.moves.at(-1), run = k && t - k.t1 < .1; if (run) { k.t1 = t; k.px += m; k.to = [b.x0, b.y0].map(Math.round); } else { L.moves.push({ t: +(t - L.t).toFixed(2), t1: t, px: m, from: [L.b.x0, L.b.y0].map(Math.round), to: [b.x0, b.y0].map(Math.round), cut }); } L.settle = t; } }
        if (L.settle && t - L.settle > .15) { L.settle = 0; S.shots.push([L.n, 'moved', d.who]); } if (!L.later && t - L.t > 1) { L.later = true; S.shots.push([L.n, 'later', d.who]); }
        L.b = b; L.t1 = t; if (d.alpha < .5) continue; L.frames++; if (b.x0 < 0 || b.y0 < 0 || b.x1 > W || b.y1 > Hh) L.out++;
        const p = q?.at?.(); if (p) { V.copy(p).project(c); const px = (V.x * .5 + .5) * W, py = (-V.y * .5 + .5) * Hh, away = V.z > 1 || px < 0 || px > W || py < 0 || py > Hh; if (away) L.off++; else { const far = Math.hypot(Math.max(b.x0, Math.min(b.x1, px)) - px, Math.max(b.y0, Math.min(b.y1, py)) - py) / Hh; L.far = Math.max(L.far, far); }
          for (const f of q.face) if (f.x1 - f.x0 > 4 && Math.min(f.x1, b.x1) - Math.max(f.x0, b.x0) > 2 && Math.min(f.y1, b.y1) - Math.max(f.y0, b.y0) > 2) { L.face++; break; } } }
      for (const [id] of S.live) if (!seen.has(id)) S.live.delete(id); };
    each();
  });
  let on = true; const loop = (async () => { while (on) { const q = await g.ev(() => window.__sb1.shots.splice(0)).catch(() => []); const last = q.at(-1); if (last) await g.still(`L${last[0]}-${last[1]}-${last[2]}`).catch(() => {}); else await g.wait(40); } })();
  return { stop: async () => { on = false; await loop; const L = await g.ev(() => window.__sb1.lines); writeFileSync(g.out + '/lines.json', JSON.stringify(L, null, 1));
    g.log('LINES: n who | words | up s | first place | moves (at s, px, on a cut) | far from speaker, share of height | frames over own face, out of frame, speaker off, of frames');
    for (const l of L) g.log(`${l.n} ${l.who}${l.kind === 'thought' ? '*' : ''} | ${l.text.slice(0, 60)} | ${(l.t1 - l.t).toFixed(1)} | ${l.first.join()} | ${l.moves.map(m => `${m.t}:${Math.round(m.px)}${m.cut ? 'c' : ''}>${m.to}`).join(' ') || '-'} | ${l.far.toFixed(2)} | ${l.face} ${l.out} ${l.off} /${l.frames}`);
    const jumps = L.reduce((a, l) => a + l.moves.filter(m => !m.cut && m.t > .12 && m.px > 12).length, 0); g.log('IN ALL', `${L.length} lines, ${jumps} moves over 12 px inside a shot, ${L.reduce((a, l) => a + l.moves.filter(m => m.cut).length, 0)} on a cut, ${L.filter(l => l.far > .25).length} lines over a quarter of the height from their speaker`); } };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [root, out, size = '844x390', todo = 'scene,shell'] = process.argv.slice(2), DO = todo.split(','), C = [.3, 2.6], SEAM = -.8, ang = (a, r) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
  const back = await takeLock('sb1'); let g, w;
  try {
    g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } }); w = await watchSpeech(g);
    await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); await g.wait(6000); await g.still('bars');
    await g.until('after', () => window.__vlRun.phase === 'after', 150000);
    if (DO.includes('shell')) { await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 15000); await g.wait(4000);
      for (const [x, z] of [[-1.4, 3.6], [-2.6, 1.2], [1.3, 1.0], [3.6, 3.0], [1.2, 5.4]]) { await g.goTo(x, z, 9000); await g.lookAt(...ang(SEAM, 6.2), null, 3); await g.wait(4200); }
      await g.page.keyboard.down('Space'); await g.wait(600); await g.page.keyboard.up('Space'); await g.wait(1500); await g.still('wheel'); await g.page.keyboard.press('Escape');
      await g.goTo(...ang(SEAM, 4.6), 9000); await g.wait(600); for (let i = 0; i < 3 && !(await g.ev(() => ['opening', 'open'].includes(window.__vlPlay.trap.state))); i++) { await g.say('bell'); await g.until('it opens', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 7000); } await g.wait(7000); await g.goTo(1.7, -2.9, 9000); await g.wait(5000); }
  } catch (e) { console.error(e); process.exitCode = 1; } finally { if (w) await w.stop().catch(e => console.error(e.message)); if (g) await g.close().catch(() => {}); back(); }
}
