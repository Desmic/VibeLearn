// Task HT1 (AV4-B08): the hanging bells by the dark arch while he is shut in. Two parts, both with the recorder: 22 s of pushing at the shell under
// them, then four plain passes under them and back. Prints every strike's time and the least gap between two.
//   node tools/probes/ht1-bells.mjs --root <build>/out --out quality/ht1/<label> --size 844x390        (takes and gives back the game lock)
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, size = arg('size', '844x390');
const back = await takeLock('ht1'); let g;
try {
  g = await openGame({ root: arg('root'), out: `${arg('out')}-bells-${size.split('x')[0]}`, size, query: { film: 0, run: 'warden', music: 0 } });
  await g.until('control back', () => window.__vlRun.phase === 'after', 90000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 9000);
  const now = () => g.ev(() => performance.now()), strikes = async (a, b) => { const e = await g.ev(([a, b]) => window.__vlTrace.dump().filter(e => e.kind === 'sound' && /bell/.test(e.what) && e.wall >= a && e.wall <= b).map(e => ({ w: e.wall, n: e.n ?? 1, what: e.what, by: JSON.stringify(e.data?.by ?? '').slice(0, 160) })), [a, b]); return e.filter(x => !/chime|toll/.test(x.what)); };
  const say = (label, e, a) => { const gaps = e.slice(1).map((x, i) => x.w - e[i].w); g.log(label, 'strikes', String(e.reduce((s, x) => s + x.n, 0)), 'least gap ms', String(gaps.length ? Math.round(Math.min(...gaps)) : '-'), 'at', e.map(x => ((x.w - a) / 1000).toFixed(2) + (x.n > 1 ? 'x' + x.n : '')).join(' '), 'by', JSON.stringify([...new Set(e.map(x => x.what + ' ' + x.by))].slice(0, 3))); };
  await g.goTo(1.7, -1.0, 9000); let a = await now(); const t0 = Date.now(), P = [2.3, -6.5];
  while (Date.now() - t0 < 22000) await g.steer(...P);   // (pushes of a quarter second, one after another, at the shell by the arch, as the reviewer's run did)
  let b = await now(); g.log('he stands at', JSON.stringify((await g.at()).map(v => +v.toFixed(2)))); say('22 s of pushing:', await strikes(a, b), a); await g.still('pushing');
  for (let i = 0; i < 4; i++) { await g.goTo(1.25, .6, 6000); await g.wait(3500); a = await now(); await g.goTo(1.25, -2.9, 6000); await g.wait(1500); b = await now(); say(`pass ${i + 1}:`, await strikes(a, b), a); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close(); back(); }
