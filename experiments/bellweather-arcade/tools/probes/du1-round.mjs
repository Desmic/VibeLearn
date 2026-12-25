// Task DU1: the round itself, played by three players, each in a page of its own. What the game does, never its look or its speed.
//   VL_CHIP=intel node tools/probes/du1-round.mjs --root ../../_scratch_review/du1/game-a/out --out ../../_scratch_review/du1/round [--only idle,kite,boat]
// idle   stands on the dry stone and does nothing, walks in and does nothing (swept once, never twice), brings the wrong things, comes through in the end
// kite   the kite, then the boat        boat   the boat, then the lily
// Every word is typed on his line. Ends with a table, FAULTS, and "DU1 ROUND ENDED".
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const out = resolve(arg('out')), only = arg('only', 'idle,kite,boat').split(','), back = await takeLock('du1'), faults = [], rows = []; mkdirSync(out, { recursive: true });
const C = () => { const c = window.__vlPlay.contest; return { part: c.part, shape: c.shape, height: +c.height.toFixed(2), bands: c.bands, losses: c.losses, lost: c.lost, asked: c.asked, playing: c.playing, done: c.done, seal: window.__vlPlay.seal.state, log: c.log.length }; };
async function player(who, play) {
  let g; const bad = s => { faults.push(`${who}: ${s}`); g?.log('FAULT', s); };
  try {
    g = await openGame({ root: arg('root'), out: `${out}/${who}`, size: '844x390', query: { film: 0, music: 0, voices: 0, pf3: 'seal', contest: 1 } });
    const errors = []; g.page.on('pageerror', e => errors.push(String(e).slice(0, 300))); g.page.on('console', m => { if (m.type() === 'error' && /shader|WebGL|THREE/i.test(m.text())) errors.push(m.text().slice(0, 300)); });
    if (!await g.until('past the pool', () => window.__vlPlay.phase === 'words' && window.__arcade.snapshot().position[2] < -30, 120000)) bad('did not get past the pool');
    const T = { bad, state: () => g.ev(C), things: () => g.ev(() => window.__vlPlay.things.map(t => ({ word: t.word, at: t.at, facts: t.facts }))), shut: () => g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); }),
      wait: async (label, f, max = 90000, a) => { const ok = await g.until(label, f, max, a); if (!ok) bad('waited in vain: ' + label); g.log('  contest', JSON.stringify(await g.ev(C))); return ok; },
      /** says a word and waits until its tide has gone home and been counted */
      make: async word => { const n = await g.ev(() => window.__vlPlay.contest.bands + window.__vlPlay.contest.lost); await T.shut(); await g.say(word); await T.wait(`the tide after "${word}"`, n => window.__vlPlay.contest.bands + window.__vlPlay.contest.lost > n, 120000, n); await g.still(`after-${word}`);
        const left = await T.things(); g.log('  standing', JSON.stringify(left)); if (!left.some(t => t.word === word)) bad(`"${word}" is gone`); return T.state(); } };
    await T.shut(); await play(g, T);
    await T.wait('the round ends by itself', () => window.__vlPlay.contest.done, 60000); await T.wait('the duel begins', () => window.__vlPlay.seal.state !== 'waiting', 60000); await g.still('duel');
    if (errors.length) bad(`${errors.length} errors on the page, first: ${errors[0]}`);
  } catch (e) { bad(String(e.stack ?? e).slice(0, 600)); }
  finally { const log = await g?.ev(() => window.__vlPlay.contest.log).catch(() => []); if (log?.length) { rows.push(`\n=== ${who} ===`, ...log.map(x => { const { t, what, ...m } = x; return `${String(t).padStart(8)}  ${what.padEnd(12)} ${Object.entries(m).map(([k, v]) => `${k} ${JSON.stringify(v)}`).join('  ')}`; })); } await g?.close().catch(() => {}); }
}
try {
  if (only.includes('idle')) await player('idle', async (g, T) => {
    await g.goTo(2.5, -42.7, 40000); await T.shut(); const p = await g.at(); await T.wait('the first tide stands ready', () => window.__vlPlay.contest.part === 'gather', 30000); await g.wait(20000); let s = await T.state(); if (s.lost || s.part !== 'gather') T.bad(`it came to a player on the dry stone who did nothing (z ${p[2].toFixed(2)}): ${JSON.stringify(s)}`); await g.still('waits');
    await g.goTo(2.5, -44.4, 30000); await T.wait('swept once', () => window.__vlPlay.contest.lost === 1, 60000); await g.still('set-down'); const q = await g.at(); if (q[2] > -42.5 || q[2] < -43.25) T.bad(`set down at z ${q[2].toFixed(2)}, not on the dry stone`);
    await g.wait(30000); s = await T.state(); if (s.lost !== 1) T.bad(`swept again while he did nothing: ${s.lost} times`);
    s = await T.make('frog'); if (s.bands) T.bad('the frog won'); s = await T.make('reed'); if (s.bands) T.bad('the reed won'); await g.still('after-three'); s = await T.make('kite'); if (s.bands !== 1) T.bad('the kite did not beat the low tide'); s = await T.make('lily'); if (s.bands !== 2) T.bad('the lily did not beat the wave');
  });
  if (only.includes('kite')) await player('kite', async (g, T) => { await g.goTo(2.5, -43.8, 40000); let s = await T.make('kite'); if (s.bands !== 1 || s.shape !== 'high') T.bad(`after the kite: ${JSON.stringify(s)}`); s = await T.make('boat'); if (s.bands !== 2) T.bad(`after the boat: ${JSON.stringify(s)}`); });
  if (only.includes('boat')) await player('boat', async (g, T) => { await g.goTo(2.5, -43.8, 40000); let s = await T.make('boat'); if (s.bands !== 1 || s.shape !== 'pull') T.bad(`after the boat: ${JSON.stringify(s)}`); s = await T.make('lily'); if (s.bands !== 2) T.bad(`after the lily: ${JSON.stringify(s)}`); });
} finally {
  back(); const text = [...rows, '', faults.length ? `FAULTS (${faults.length})` : 'No faults.', ...faults.map(f => '  x ' + f)].join('\n'); writeFileSync(`${out}/round.txt`, text + '\n'); console.log(text); console.log('DU1 ROUND ENDED', faults.length ? 1 : 0); process.exitCode = faults.length ? 1 : 0;
}
