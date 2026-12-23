// (task SP1) Does a build start? Three starts in one hold: the first word until its thing stands, the Warden's scene, the Gate until it has asked.
//   VL_CHIP=intel node tools/sp1-start.mjs (or, on the RTX, the card alone: node tools/lock.mjs timing sp1 -- node tools/sp1-start.mjs) --root <copy>/out --out quality/sp1/start-<name> --console <folder for start-a.txt, -b, -c>
// Every console error and warning and every page error goes to start-<x>.txt with the address it came from.
import { mkdirSync, writeFileSync } from 'node:fs';
import { openGame, takeLock } from './probes/lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out'), con = arg('console', out); mkdirSync(out, { recursive: true }); mkdirSync(con, { recursive: true });
const STARTS = {
  a: { query: { film: 0 }, async play(g, step) { await step('he can be spoken to', () => window.__vlRun.phase === 'play', 60000); await g.say('bird');
    if (!await step('the first thing is made', () => window.__vlPlay.things.some(t => t.word === 'bird'), 40000)) return;
    const t = await g.ev(() => window.__arcade.snapshot().elapsed); await step('and still stands 2 s of game time later', t => window.__arcade.snapshot().elapsed > t + 2 && window.__vlPlay.things.some(x => x.word === 'bird'), 60000, t); } },
  b: { query: { film: 0, run: 'warden' }, async play(g, step) { await step('the scene has begun', () => window.__vlRun.phase === 'scene', 90000); } },
  c: { query: { film: 0, run: 'gate' }, async play(g, step) { await step('the Gate', () => ['gate', 'end'].includes(window.__vlRun.phase), 90000); await step('the Gate has asked and his answer begins', () => window.__vlRun.gateShot.answer >= 0, 120000); } },
};
const asked = Date.now(), give = await takeLock('sp1'); console.log(`waited ${Math.round((Date.now() - asked) / 1000)} s for the lane`); let bad = 0;
try {
  for (const [id, S] of Object.entries(STARTS)) {
    const lines = [], steps = []; let g = null, errors = 0;
    const prep = async page => { page.on('pageerror', e => { errors++; lines.push('PAGE ERROR ' + (e.stack || e.message)); });
      page.on('console', m => { if (!['error', 'warning'].includes(m.type())) return; if (m.type() === 'error') errors++; const l = m.location(); lines.push(`${m.type()}: ${m.text().slice(0, 1200)}  [${l.url}:${l.lineNumber}]`); }); };
    try { g = await openGame({ root: arg('root'), out: `${out}/${id}`, query: S.query, stills: false, prep }); const end = Date.now() + 90000; /* each start ends 90 s after the game has opened */ await S.play(g, async (n, f, max, a) => { const ok = await g.until(n, f, Math.max(1000, Math.min(max, end - Date.now())), a); steps.push(`${ok ? 'reached' : 'NOT REACHED'}: ${n}`); return ok; }); }
    catch (e) { steps.push('STOPPED: ' + String(e.message).slice(0, 400)); }
    finally { if (g) await g.close().catch(e => console.error(e.message)); }
    if (!steps.length || steps.some(s => !s.startsWith('reached')) || errors) bad = 1;
    const head = `start ${id}: ${steps.join('; ')}; ${errors} errors, ${lines.length - errors} warnings`; console.log('══ ' + head); writeFileSync(`${con}/start-${id}.txt`, [head, '', ...lines].join('\n') + '\n');
  }
} finally { give(); }
process.exit(bad);
