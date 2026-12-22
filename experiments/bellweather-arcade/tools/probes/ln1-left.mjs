// Task LN1 follow-up, TS3-D6 (TS3's walk, then on to the dark): the bell that opened the shell must not clear the dark; the word said there does. A look run:
//   VL_LOOK=1 node tools/probes/ln1-left.mjs <build>/out <out dir> 844x390 <way>
//   near    straight to the thin place (the page is read as he steps up to it), not to the gardener; "bell"; again once it has been lent
//   short   two metres short of the page, unread; "bell"; again
//   far     "bell" from where the scene leaves him, before he has moved; then to the thin place, and again
//   wrong   a word that opens nothing ("chair") at the thin place, then "bell"
//   on      as near, then on: "light" at the dark, "tiny" at the door, before either word is his
//   way     the ordinary way: the page, the gardener, "bell" at the thin place
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', way = 'near'] = process.argv.slice(2), C = [.3, 2.6], SEAM = -.8;
const back = await takeLock('ln1'); let g;
try {
  g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } }); const { ev, wait } = g, ang = r => [C[0] + Math.cos(SEAM) * r, C[1] + Math.sin(SEAM) * r];
  await g.until('scene', () => window.__vlRun.phase === 'scene', 40000); await g.until('after', () => window.__vlRun.phase === 'after', 150000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 12000); await wait(700);
  const open = () => ev(() => ['opening', 'open'].includes(window.__vlPlay.trap.state)), T0 = Date.now();
  const st = async l => g.log('AT', l, ((Date.now() - T0) / 1000).toFixed(1), await ev(() => { const p = window.__vlPlay, a = window.__arcade.snapshot(), pg = window.__vlDebug.scene?.getObjectByName?.('mira-page-ground'); return { zip: a.position.map(v => +v.toFixed(1)).join(), phase: p.phase, page: p.page.state, pageAt: pg?.position.toArray().map(v => +v.toFixed(2)).join(), met: p.met, lent: p.borrowed, shell: p.trap.state, stir: p.trap.pushes.stir, things: p.things.map(t => t.word), says: window.__vlGuide.speakingAt?.().length }; }));
  const tryIt = async (w, n, gap = 300) => { await st('before ' + w); await g.say(w); for (let i = 0; i < n; i++) { await g.still(w + i); if (i % 3 === 0) await st(w + i); await wait(gap); } await st('after ' + w); };
  if (way !== 'far') await g.goTo(...ang(way === 'short' ? 2.9 : 3.9), 9000);
  if (way === 'way') { await g.goTo(...ang(5.1), 9000); await wait(4500); await st('page'); }
  if (way === 'way') { await g.goTo(3.6, 3.0); await wait(1200); await g.still('gardener'); await wait(6000); await g.goTo(...ang(4.6), 9000); }
  if (way === 'far' || way === 'short') await g.lookAt(...ang(6)); else await g.face(...ang(9)); await wait(500); await g.still('stands');
  if (way === 'wrong') { await tryIt('chair', 8, 500); }
  await tryIt('bell', way === 'way' ? 3 : 20, 330);
  if (!(await open())) { if (way === 'far') await g.goTo(...ang(4.4), 9000); await tryIt('bell', 3, 300); }
  g.log('OPENS', await g.until('it opens', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 9000)); await g.strip('opening', 6, 500); await wait(1200); await g.still('out'); await st('end');
  if (way === 'on') { const solved = id => ev(id => window.__vlPlay.problems.some(p => p.id === id && p.solved), id);
    await wait(2500); await g.goTo(1.7, -2.9, 9000); await wait(1200); await tryIt('light', 9, 330); await tryIt('star', 4, 500); g.log('DARK', await solved('dark'));
    await wait(1500); await g.goTo(2.4, -9.6, 14000); await wait(1200); await tryIt('tiny', 9, 330); await tryIt('tiny star', 5, 500); g.log('DOOR', await solved('door')); await st('door'); }
  { const solved = () => ev(() => window.__vlPlay.problems.some(p => p.id === 'dark' && p.solved));
    g.log('LEFT after the shell', await solved()); await wait(2500); await g.goTo(1.7, -1.6, 9000); await g.lookAt(1.7, -4.8); await g.strip('dark-met', 6, 900); g.log('LEFT, he stands at the dark', await solved());
    await st('dark'); await g.say('bell'); await g.strip('dark-bell', 6, 700); g.log('SAID bell at the dark', await solved()); }
  g.log('barks', await ev(() => window.__vlGuide.barked));
} catch (e) { console.error(e); } finally { await g?.close(); back(); process.exit(0); }
