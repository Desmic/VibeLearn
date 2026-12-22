// Task RP1: the level's changed and cut lines where they play, as a player meets them. A look run:
//   VL_LOOK=1 node tools/probes/rp1-lines.mjs <build>/out <out dir> 844x390 toy,way,gap,shell,pool,seal
// A sampler in the page notes every line that is lettered (its text, where its box stood at the furthest) and any bubble up with nothing
// in it; a still is taken of each new line. Nothing timed is reported from it.
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'toy,way,gap,shell,pool,seal'] = process.argv.slice(2), DO = todo.split(',');
const back = await takeLock('rp1');
async function run(name, query, play) {
  if (!DO.includes(name)) return; let g, on = true, watch = null;
  try {
    g = await openGame({ root, out: `${out}/${name}`, size, query });
    await g.ev(() => { const R = window.__rp1 = { said: {}, empty: 0, outside: [] };
      setInterval(() => { const A = window.__vlHudWorld?.air, W = innerWidth, H = innerHeight;
        for (const b of document.querySelectorAll('.speech.bark')) if (!b.hidden && !b.textContent.trim()) R.empty++;
        for (const d of A?.drawn ?? []) { if (d.alpha < .3) continue; const t = A.textOf(d.key); if (!t?.trim()) { R.empty++; continue; } const b = d.box, s = R.said[t] ??= { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, n: 0 };
          s.n++; s.x0 = Math.min(s.x0, b.x0 | 0); s.y0 = Math.min(s.y0, b.y0 | 0); s.x1 = Math.max(s.x1, b.x1 | 0); s.y1 = Math.max(s.y1, b.y1 | 0); if (b.x0 < -1 || b.y0 < -1 || b.x1 > W + 1 || b.y1 > H + 1) if (!R.outside.includes(t)) R.outside.push(t); } }, 100); });
    const seen = new Set(); watch = (async () => { while (on) { const now = await g.ev(() => { const A = window.__vlHudWorld?.air; return (A?.drawn ?? []).filter(d => d.alpha > .6).map(d => A.textOf(d.key)); }).catch(() => []);
      for (const t of now) if (t && !seen.has(t)) { seen.add(t); g.log('LINE', t); await g.still('line-' + t.replace(/[^a-z]+/gi, '-').slice(0, 24)).catch(() => {}); } await g.wait(150); } })();
    await play(g);
  } catch (e) { console.error(name, e); process.exitCode = 1; }
  finally { on = false; await watch; if (g) { g.log('SAID', await g.ev(() => window.__rp1).catch(() => null)); g.log('BARKED', await g.ev(() => window.__vlGuide?.barked ?? null).catch(() => null)); await g.close().catch(() => {}); } }
}
const say = async (g, w, s = 5000) => { await g.say(w); await g.wait(s); };
try {
  await run('toy', { film: 0 }, async g => {
    await g.until('line open', () => window.__vlDream.line.isOpen, 15000); await g.wait(900); await g.still('first-open'); await g.wait(1500); await g.still('first-open-b');
    for (const w of ['kite', 'florb', 'rock', 'bigger', 'dragon', 'many', 'ride']) await say(g, w, w === 'ride' ? 11000 : 5500);
    await g.until('page loose', () => window.__vlGuide.barked.some(x => /Mira.s page/.test(x)), 110000); await say(g, 'bird', 9000);
    await g.page.keyboard.press('F8'); await g.strip('loss', 6, 700); await g.note('after the loss');
    await say(g, 'hello', 6000); await say(g, 'bridge', 9000);
  });
  await run('way', { film: 0 }, async g => {
    await g.wait(3000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.wait(500); await g.page.keyboard.press('F8'); await g.wait(5000);
    const p = await g.ev(() => { let o = null; window.__vlDebug.scene.traverse(x => { if (x.name === 'mira-page-ground') o = x; }); return o ? [o.position.x, o.position.z] : null; }); g.log('page at', p); if (p) await g.goTo(p[0], p[1]); await g.wait(6000);
    await g.goTo(4.6, 3.6); await g.wait(8000); await g.goTo(-3.4, 2.6); await g.wait(4000);
    await g.goTo(3.4, -1.6); await g.wait(4000); await g.goTo(1.7, -2.8); await g.wait(4500);
    await say(g, 'star', 6000); await g.goTo(2.5, -9.9); await g.wait(4000); await say(g, 'bird', 6000); await g.note('door');
  });
  await run('gap', { film: 0, pf3: 'gap' }, async g => { await g.wait(6000); await g.still('gap'); await say(g, 'ox', 7000); await say(g, 'butterfly', 9000); });
  await run('shell', { film: 0, run: 'warden' }, async g => {
    await g.until('after', () => window.__vlRun.phase === 'after', 180000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 20000); await g.strip('closed', 5, 900);
    const c = [.3, 2.6], a = -.8, at = r => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    await g.goTo(...at(3.9), 12000); await g.face(...at(9)); g.log('REMOTE his words are given back behind the shell, so that things can be made there'); await g.ev(() => window.__vlPlay.regain()); await g.wait(500);
    await say(g, 'rock', 8000); await say(g, 'bell', 7000); await g.strip('open', 3, 900);
  });
  await run('pool', { film: 0, pf3: 'inward' }, async g => { await g.wait(4000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.goTo(2.5, -26.4, 12000); await g.wait(3500); await g.still('pool');
    await g.touchWord('lily'); await g.wait(5500); await g.sayGhost('frog'); await g.wait(4500); await g.still('pool-b'); });
  await run('seal', { film: 0, pf3: 'seal' }, async g => { await g.wait(4000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.goTo(2.5, -41.6, 14000); await g.wait(45000); await g.note('seal'); });
} finally { back(); process.exit(process.exitCode ?? 0); }
