// Task JB1 (ledger, the unasked ride): walk straight into the kite he has made and parked, by keys. A ride nobody asked for is the fault.
//   VL_GPU=1 VL_LOOK=1 node tools/probes/jb1-kite.mjs --root <build>/out --out <folder> --size 1920x1080 [--word "a red kite"]
// Then it asks for the ride with E, and presses Enter while he rides: does his say line open? Ends "JB1 KITE ENDED".
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, back = await takeLock('jb1'); let g = null;
try {
  g = await openGame({ root: arg('root'), out: arg('out'), size: arg('size', '1920x1080'), query: { film: 0 } }); await g.wait(6000); g.page.on('pageerror', e => g.log('PAGE ERROR', e.message));
  const S = () => g.ev(() => ({ zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), riding: window.__vlPlay.riding, line: !!window.__vlDream.line.isOpen, things: window.__vlPlay.things.map(t => ({ word: t.word, at: t.at.map(v => +(+v).toFixed(2)) })) })), shut = async () => { if ((await S()).line) { await g.page.keyboard.press('Escape'); await g.wait(400); } };
  await g.say(arg('word', 'a red kite')); await g.wait(5000); await shut(); let rode = false;
  for (let pass = 1; pass <= 4 && !rode; pass++) {   // straight at it, through to the other side, and back
    const s = await S(), k = s.things.at(-1)?.at; if (!k) { g.log('NO KITE'); break; } const dx = k[0] - s.zip[0], dz = k[2] - s.zip[2], l = Math.hypot(dx, dz) || 1; g.log('PASS', pass, 'from', s.zip, 'at the kite', k);
    const walk = g.goTo(k[0] + dx / l * 1.5, k[2] + dz / l * 1.5, 9000); for (let i = 0; i < 22; i++) { await g.wait(400); const n = await S(); if (i % 4 === 0) await g.still(`pass-${pass}`); if (n.riding) { rode = true; g.log('A RIDE NOBODY ASKED FOR', n); await g.still('unasked'); break; } } await walk;
  }
  g.log('RESULT', rode ? 'walking into it still takes him' : 'he walked by and through it four times and was never taken');
  if (!rode) { const k = (await S()).things.at(-1)?.at; if (k) await g.goTo(k[0], k[2], 9000); await g.wait(800); await g.still('beside-it'); await g.page.keyboard.press('e'); g.log('E takes him', await g.until('riding', () => window.__vlPlay.riding, 6000)); }
  if ((await S()).riding) { await g.wait(2500); await g.page.keyboard.press('Enter'); await g.wait(900); g.log('his line opens while he rides', (await S()).line); await g.still('riding'); }
} catch (e) { console.error(e.message.slice(0, 600)); process.exitCode = 1; } finally { try { await g?.close(); } finally { back(); } }
console.log('JB1 KITE ENDED', process.exitCode ? 'WITH A FAULT' : 'well');
