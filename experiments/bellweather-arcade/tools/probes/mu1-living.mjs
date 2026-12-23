// Task MU1, for SD1: his steps and the making sounds in the real game, on the copy that mu1-build.sh wires. What was decided and when, never how it sounds.
//   VL_CHIP=intel node tools/probes/mu1-living.mjs --root <build>/out --out <folder>          then: python tools/probes/mu1-living.py <folder>
// Both bodies (the present one, zip=v5): walk, run, stop, make, up on a letter and off, a ride; then the gap, for his hops.
// Beside each foot height the listener writes, on the same tick, goes what the play itself says: riding, hopping, standing. `rides` is RD1's own flag, which the listener does not read.
import { writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const back = await takeLock('mu1'); let g = null;
const prep = page => page.addInitScript(() => {
  const rows = window.__mu1Rows = []; window.__vlLivingLog = []; window.__mu1Marks = [];
  window.__vlLivingFeet = { push(a) { const p = window.__vlPlay; rows.push([...a, +!!p?.riding, +!!p?.rides?.riding, +!!p?.hopping, p?.standing ?? null]); } };
});
const mark = async (what, more = {}) => { await g.ev(([w, m]) => window.__mu1Marks.push({ t: window.__mu1Rows.at(-1)?.[0] ?? 0, what: w, ...m }), [what, more]); g.log('──', what, more); };
const shut = () => g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); });
const hold = async (keys, ms) => { for (const k of keys) await g.page.keyboard.down(k); await g.wait(ms); for (const k of keys) await g.page.keyboard.up(k); };
const count = () => g.ev(() => window.__vlPlay.things.length);
const make = async w => { const n = await count(); await g.say(w); await g.wait(2600); await shut(); await mark('make', { word: w, before: n, after: await count() }); };
const save = async name => { const d = await g.ev(() => ({ rows: window.__mu1Rows, log: window.__vlLivingLog, marks: window.__mu1Marks, bones: Object.keys(window.__vlDebug.zipRig?.bones ?? {}).filter(b => /Foot/.test(b)) })); writeFileSync(`${arg('out')}/${name}.json`, JSON.stringify(d)); g.log(name, 'rows', d.rows.length, 'said', d.log.length, 'foot bones', d.bones); };
const open = async (name, q) => { g = await openGame({ root: arg('root'), out: `${arg('out')}/${name}`, query: { film: 0, voices: 0, ...q }, stills: false, prep }); await g.until('the play is there', () => ['all', 'words'].includes(window.__vlPlay?.phase), 60000); await g.wait(6000); await shut(); };
const close = async name => { await save(name); await g.close(); g = null; };
try {
  for (const [name, q] of [['present', {}], ['v5', { zip: 'v5' }]]) {
    await open(name, q);
    await mark('stand'); await g.wait(2500);
    await mark('walk'); for (const k of ['s', 'a', 'w', 'd']) { await hold([k], 420); await g.wait(500); }
    await mark('run'); for (const k of ['s', 'w', 's', 'w']) await hold([k], 1500);
    await mark('stop'); await g.wait(2500);
    for (const w of ['kite', 'lantern', 'boat']) await make(w);
    await mark('letters'); await g.say('blimfo'); await g.wait(3500); await shut(); const b = await g.ev(() => window.__vlPlay.blocks); g.log('blocks', b);
    if (b.length) { await g.goTo(b[0][1], b[0][3], 7000); await g.wait(800); await g.goTo(b.at(-1)[1], b.at(-1)[3], 5000); await g.wait(600); await hold(['s'], 1200); await g.wait(800); }
    await mark('ride'); await make('dragon'); await g.say('ride'); await g.wait(3000); await shut(); g.log('riding', await g.ev(() => [window.__vlPlay.riding, window.__vlPlay.rides?.riding, window.__vlPlay.rides?.step])); await hold(['w'], 2500); await hold(['s'], 8000); await g.wait(1500);
    await mark('end', { riding: await g.ev(() => [window.__vlPlay.riding, !!window.__vlPlay.rides?.riding]) }); await close(name);
  }
  await open('gap', { zip: 'v5', pf3: 'gap' }); await g.goTo(2.5, -10.6, 7000); await mark('hop'); await g.say('bridge'); const ok = await g.until('he hops', () => window.__vlPlay.hopping, 15000); g.log('hopped', ok);
  for (let i = 0; i < 40 && await g.ev(() => window.__vlPlay.hopping); i++) await g.wait(300); await g.wait(1500); await mark('end'); await close('gap');
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) { await save('cut').catch(() => {}); await g.close().catch(() => {}); } back(); }
