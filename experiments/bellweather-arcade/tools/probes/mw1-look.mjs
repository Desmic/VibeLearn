// Task MW1: the mark, the arrival and the leaving in the game itself, one run a size. Written on the maintained player.
//   VL_LOOK=1 node tools/probes/mw1-look.mjs --root <build>/out --out <folder> --size 844x390 [--only a,b,c]
// a: feather, duck, dragon, house (he walks and speaks while it comes), at rest far and near, spoken to, the loss.  b: kite, star, elephant, a red kite, a joined thing (sheep), a grave word.
// c: the first four with ?mark=0 (as they were). A strip is copied from the game's own canvas inside the page as each frame is drawn (no screenshot is quick enough): the words on the page are not in it.
// It ends with the line "MW1 LOOK ENDED".
import fs from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const only = arg('only', 'a,b,c').split(','), out = arg('out'), size = arg('size', '844x390'), AT = [.05, .15, .27, .4, .55, .7, .85, 1, 1.2, 1.4, 1.7, 2.2], back = await takeLock('mw1'); let g = null;
const prep = page => page.addInitScript(() => {   // (the copy is taken straight after the frame's own callback, while its picture is still there)
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { f(t); window.__mw1?.grab?.(); });
  window.__mw1 = { grab: null, watch(at, w) {
    const M = window.__mw1, P = window.__vlPlay, R = window.__vlDebug.renderer.domElement, had = P.things.length, h = Math.round(w * R.height / R.width), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * 4; c.height = h * Math.ceil(at.length / 4); let t0 = -1, i = 0, last = -1; const took = [];
    M.done = new Promise(ok => { const stop = () => { M.grab = null; ok({ url: c.toDataURL('image/jpeg', .88), took }); }; const end = performance.now() + 25000;
      M.grab = () => { const s = window.__arcade.snapshot(); if (s.frames === last) return; last = s.frames; if (performance.now() > end) return stop(); if (t0 < 0) { if (P.things.length > had || M.go) t0 = s.elapsed; else return; } const t = s.elapsed - t0; if (t < at[i]) return;
        while (i + 1 < at.length && t >= at[i + 1]) i++; const X = i % 4 * w, Y = Math.floor(i / 4) * h; x.drawImage(R, X, Y, w - 2, h - 2); x.fillStyle = '#fff'; x.font = '600 12px sans-serif'; x.fillText(t.toFixed(2), X + 5, Y + h - 8); took.push(+t.toFixed(2)); if (++i >= at.length) stop(); }; });
  } };
});
const strip = async (name, act) => { await g.ev(([at, w]) => { window.__mw1.go = false; window.__mw1.watch(at, w); }, [AT, 480]); await act(); const r = await g.ev(() => window.__mw1.done); fs.writeFileSync(`${g.out}/strip-${name}.jpg`, Buffer.from(r.url.split(',')[1], 'base64')); g.log('strip', name, r.took); };
const come = async (word, wait = 2200, also) => { await strip(word.replace(/ /g, '-'), async () => { await g.say(word); await also?.(); }); await g.wait(wait); };
const things = () => g.ev(() => window.__vlPlay.things.map(t => ({ word: t.word, at: t.at, weight: t.props.weight, tall: t.props.tall, kind: t.kind })));
const open = async (part, query = {}) => { g = await openGame({ root: arg('root'), out: `${out}/${part}`, size, prep, query: { film: 0, music: 0, voices: 0, zip: 'v5', ...query } }); await g.wait(4500); };
const shut = async () => { g.log('things', await things()); await g.close(); g = null; };
try {
  if (only.includes('a')) {
    await open('a'); await come('feather', 5200); await come('duck'); await g.still('duck'); await come('dragon'); await g.still('dragon');
    const p0 = await g.at(); await come('house', 1200, async () => { await g.page.keyboard.down('s'); await g.wait(600); await g.page.keyboard.up('s'); const p = await g.at(); g.log('he walked while the house came', Math.hypot(p[0] - p0[0], p[2] - p0[2]).toFixed(2), 'm'); }); await g.still('house');
    await g.wait(9500); await g.still('rest-far'); const d = (await things()).find(t => t.word === 'duck'); if (d) { const z = await g.at(), l = Math.hypot(z[0] - d.at[0], z[2] - d.at[2]) || 1; await g.goTo(d.at[0] + (z[0] - d.at[0]) / l * 1.6, d.at[2] + (z[2] - d.at[2]) / l * 1.6); await g.wait(1600); await g.still('rest-near-duck'); }
    await g.say('star'); await g.wait(3500); g.log('REMOTE lose (the loss is called straight, without the Warden\'s scene)'); await strip('loss', () => g.ev(() => { window.__mw1.go = true; window.__vlPlay.lose(); })); await g.still('after-loss'); await shut();
  }
  if (only.includes('b')) {
    await open('b'); await come('kite', 5200); await come('star'); await g.still('star'); await come('elephant'); await g.still('elephant'); await come('red kite'); await g.still('red-kite'); await come('sheep', 3000); await g.still('sheep'); await come('coffin', 1500); await g.still('grave'); await g.wait(8000); await g.still('rest'); await shut();
  }
  if (only.includes('c')) { await open('c', { mark: 0 }); await come('feather', 5200); await come('duck'); await come('dragon'); await come('house'); await g.still('before'); await shut(); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('MW1 LOOK ENDED', process.exitCode ? 'WITH A FAULT' : 'well'); }
