// Task SB3: the seal's round as it is played, with stills all through it, and one painted line of the town as it goes.
// mira  her own greeting in the town, let go
//   VL_LOOK=1 node tools/probes/sb3-round.mjs --root <build>/out --out <folder> --size 844x390 [--only boat,kite,town]
// boat  the boat rides the low tide, so the pull comes; the lily holds it     kite  swept once by the high tide after the kite, then the boat; then the seal's argument, two tries lost
// town  he says something in the court, answers it in two rows, and the line is let go
import fs from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, only = arg('only', 'boat,kite,town').split(','), size = arg('size', '844x390'), back = await takeLock('SB3');
const page = async (name, query, play) => {
  const out = `${arg('out')}/${name}`; fs.mkdirSync(out, { recursive: true }); let g = null, on = false, loop = null;
  try {
    g = await openGame({ root: arg('root'), out, size, query: { film: 0, music: 0, voices: 0, zip: 'v5', adaptive: 0, ...query } }); const errs = []; g.page.on('pageerror', e => { errs.push(String(e).slice(0, 200)); if (errs.length === 1) { console.log('PAGE ERROR', errs[0]); setTimeout(() => process.exit(1), 500); } }); g.page.on('console', m => { if (m.type() === 'error' && /shader|WebGL|THREE/i.test(m.text())) errs.push(m.text().slice(0, 200)); });
    const t0 = Date.now(), tag = () => g.page.evaluate(() => { const P = window.__vlPlay, c = P?.contest, w = document.querySelector('.speech.bark:not([hidden])'); return c && c.playing !== undefined && !c.done && P.phase === 'words' ? `${c.part}-${c.shape}-${c.tide.front.toFixed(2)}` : P?.seal?.state && P.seal.state !== 'waiting' ? `${P.seal.state}-${P.inward.words.at(-1) ?? ''}-${P.inward.ghosts.map(x => x.word + (x.usable ? '' : 'NO')).join('+')}` : w ? 'says' : 'x'; }).catch(() => 'e');
    // (stills one after another while `on`, each with what the game was at)
    const film = gap => { on = true; loop = (async () => { while (on) { const n = await tag(); await g.page.screenshot({ path: `${out}/${String(Date.now() - t0).padStart(6, '0')}_${n}.jpg`, type: 'jpeg', quality: 84 }).catch(() => {}); if (gap) await g.wait(gap); } })(); }, cut = async () => { on = false; await loop; };
    await play(g, film, cut); await cut(); console.log(name, 'CAM', JSON.stringify(await g.ev(() => window.__vlCamLog))); console.log(name, 'LOG', JSON.stringify(await g.ev(() => window.__vlPlay?.contest?.log))); console.log(name, 'ERRORS', errs.length, errs[0] ?? '');
  } catch (e) { console.error(name, e); } finally { on = false; await g?.close().catch(() => {}); }
};
const count = () => window.__vlPlay.contest.bands + window.__vlPlay.contest.lost;
const start = async g => { await g.until('past the pool', () => window.__vlPlay?.phase === 'words' && window.__arcade.snapshot().position[2] < -30, 120000); await g.wait(4000); };
// (who has the lens; and the view turned back onto the seal by the player's own drag)
const lensOf = () => { const A = window.__vlFirstAsk, M = window.__vlMira, s = window.__arcade.snapshot(); return { child: A ? [A.stage ?? '', A.lens, A.judging, A.over] : null, mira: M ? !!M.lens : null, yaw: s.view.yaw }; };
const turn = async g => { await g.wait(700); const was = await g.ev(lensOf); await g.lookAt(2.5, -46.4); console.log('  TURNED', JSON.stringify(was), '->', (await g.ev(lensOf)).yaw); };
const make = async (g, w) => { const n = await g.ev(count); await g.say(w); const seen = new Set(), t0 = Date.now(); while (Date.now() - t0 < 5000) { const k = JSON.stringify(await g.ev(lensOf)); if (!seen.has(k)) { seen.add(k); if (seen.size < 9) console.log('  LENS', w, k); } await g.wait(400); } await g.until(`the tide after ${w}`, n => window.__vlPlay.contest.bands + window.__vlPlay.contest.lost > n, 120000, n); console.log(w, JSON.stringify(await g.ev(() => { const c = window.__vlPlay.contest; return { shape: c.shape, bands: c.bands, lost: c.lost }; }))); };
try {
  if (only.includes('boat')) await page('boat', { pf3: 'seal', contest: 1 }, async (g, film) => { await start(g); await g.goTo(2.5, -43.8, 40000); film(0); await make(g, 'boat'); await turn(g); await make(g, 'lily'); await turn(g); await g.until('done', () => window.__vlPlay.contest.done, 60000); await g.wait(1500); });
  if (only.includes('kite')) await page('kite', { pf3: 'seal', contest: 1 }, async (g, film) => {
    await start(g); await g.goTo(2.5, -43.8, 40000); film(0); await make(g, 'kite'); await turn(g); await make(g, 'frog'); await turn(g); await make(g, 'boat'); await turn(g); await g.until('done', () => window.__vlPlay.contest.done, 60000);
    await g.goTo(2.3, -43.2, 9000).catch(() => {}); await g.face(2.5, -46.4).catch(() => {}); const S = () => g.ev(() => { const s = window.__vlPlay.seal, I = window.__vlPlay.inward; return { s: s.state, l: s.losses, w: I.words.at(-1), offers: I.offers, g: I.ghosts.map(x => x.word + (x.usable ? '' : '?')) }; });
    let seen = ''; for (let i = 0; i < 700; i++) { const q = await S(), k = JSON.stringify(q); if (k !== seen) { console.log('  SEAL', k); seen = k; } if (q.s === 'won') break;
      if (q.s === 'exchange' && q.l >= 2 && q.w === 'the' && !q.touched && seen !== 'T') { await g.wait(500); if (!globalThis.touched) { globalThis.touched = true; await g.ev(() => window.__vlPlay.inward.touch('door')); console.log('  DOOR'); } }
      if (globalThis.touched && q.offers && q.w === 'stays' && q.g.includes('open')) { await g.wait(2200); await g.sayGhost('open'); console.log('  OPEN'); } await g.wait(250); }
    await g.wait(9000); });
  if (only.includes('town')) await page('town', {}, async (g, film, cut) => {
    await g.wait(16000); await g.until('nobody speaks', () => window.__vlTown && !window.__vlTown.talking, 40000);   // (his own reply to it is two rows)
    for (const w of ['lily', 'boat', 'lily']) { await g.say(w); film(0); await g.wait(9000); await cut(); } });
  if (only.includes('mira')) await page('mira', {}, async (g, film, cut) => {   // (her greeting, two rows on a phone, and nobody speaks after it)
    await g.until('she comes to him', () => window.__vlMira?.state.stage && [...document.querySelectorAll('.speech')].some(e => !e.hidden && /Finish it/.test(e.textContent)), 100000).catch(() => {}); film(0); await g.wait(9000); });
} finally { back(); console.log('SB3 ROUND ENDED'); }
