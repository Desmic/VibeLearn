// Task WK1: says a list of lines into the play and reads back what each became (its kind, how many stand there, his line).
//   node tools/probes/wk1-say.mjs --root <build>/out --out <dir> --size 844x390 --words "elephant@5,ice cream@5,..." [--stills]
// A look run or a logic run (VL_LOOK=1 / VL_CHIP=intel, see README.md): never a number for speed from it. Muted by its address.
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const stills = process.argv.includes('--stills'), words = arg('words', 'elephant@4').split(',').map(w => { const [a, b] = w.split('@'); return [a, +(b ?? 4)]; });
const back = await takeLock('wk1'); let g;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0 }, stills });
  await g.until('the play', () => !!window.__vlPlay?.kindOf, 120000);
  console.log('page', await g.ev(() => JSON.stringify({ w: innerWidth, h: innerHeight })));
  let n = 0;
  for (const [w, secs] of words) {
    const was = await g.ev(() => window.__vlPlay.things.length);
    await g.say(w); await g.wait(secs * 1000);
    const r = await g.ev(([w, was]) => { const P = window.__vlPlay, k = P.kindOf(w); return { kind: k?.kind, weight: k?.weight, was, now: P.things.length, last: P.things.slice(-2).map(t => [t.word, t.members ?? 1]), place: P.placeLog?.slice(-1)[0] /* (task WK1) where the last thing was put: how much of it stands badly, and its size */, air: (window.__vlHudWorld?.air?.drawn ?? []).filter(d => d.alpha > .1).map(d => window.__vlHudWorld.air.textOf(d.key)) }; }, [w, was]);
    console.log(JSON.stringify(w), JSON.stringify(r));
    if (stills) await g.still(`${String(++n).padStart(2, '0')}-${arg('size', '844x390').split('x')[0]}`);
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
