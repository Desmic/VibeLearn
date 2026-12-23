// Task PB1: what the dark, the door and the gap do about each thing tried there. One page per place (?pf3=<place>), each try from a clean spot.
//   VL_CHIP=intel node tools/lock.mjs logic pb1 -- node tools/probes/pb1-try.mjs --root <copy>/out --out <folder> [--place dark,door,gap] [--only bell,egg]
// `old=1` in --query on a build without the way out still gives the first event. It reads the way's own log, his lines, the sounds. Not a pass mark.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const AT = { dark: [1.7, -2.4], door: [2.5, -9.5], gap: [2.5, -10.7] }, only = arg('only', '')?.split(',').filter(Boolean);
// [what the player does, how]: a word said, a pair made as a row, a stand, a walk; the ones that may open the place come last
const TRIES = {
  dark: [['egg', 'say'], ['kite', 'say'], ['anvil', 'say'], ['lamp', 'say'], ['pushes', 'push'], ['bell', 'say'], ['bell', 'say'], ['waits', 'stand'], ['wanders', 'wander'], ['tiny+star', 'row'], ['star', 'say']],
  door: [['egg', 'say'], ['anvil', 'say'], ['star', 'say'], ['open the door', 'say'], ['pushes', 'push'], ['bell', 'say'], ['waits', 'stand'], ['star+string', 'row'], ['kite', 'say'], ['bird', 'say']],
  gap: [['bell', 'say'], ['egg', 'say'], ['anvil', 'say'], ['star', 'say'], ['jump', 'say'], ['pushes', 'push'], ['waits', 'stand'], ['star+egg', 'row'], ['star+string', 'row'], ['kite', 'say']],
};
const back = await takeLock('pb1'), out = arg('out'); mkdirSync(out, { recursive: true }); writeFileSync(out + '/rows.jsonl', '');
const build = JSON.parse(readFileSync(arg('root') + '/build.json', 'utf8')).id;
for (const place of arg('place', 'dark,door,gap').split(',')) { let g = null, open = false;
  const boot = async () => { g = await openGame({ root: arg('root'), out: `${out}/${place}`, size: '844x390', stills: false, query: { film: 0, music: 0, voices: 0, pf3: place, met: 'bell,egg,anvil,star,string,bird,tiny', ...Object.fromEntries(new URLSearchParams(arg('query', ''))) } }); await g.until('words', () => window.__vlPlay.phase === 'words', 60000); await g.wait(2500); };
  try { for (const [what, how] of TRIES[place]) { if (only.length && !only.includes(what)) continue; if (!g) await boot();
    const T = () => g.ev(() => window.__arcade.snapshot().elapsed), clear = () => g.ev(() => window.__vlPlay.unmakeAll?.()); await clear(); await g.goTo(...AT[place], 20000); await g.wait(700);
    const t0 = await T(), n0 = await g.ev(() => window.__vlPlay.way?.log.length ?? 0), secs = how === 'stand' ? 72 : how === 'wander' ? 40 : 13;
    if (how === 'say') await g.say(what); else if (how === 'row') await g.ev(ws => { window.__vlPlay.rowOf(ws); }, what.split('+'));
    else if (how === 'push') { await g.lookAt(AT[place][0], AT[place][1] - 6); await g.page.keyboard.down('KeyW'); await g.wait(3000); await g.page.keyboard.up('KeyW'); }
    else if (how === 'wander') await g.goTo(-2, 4, 20000);
    let shot = 0, lens = 0; const marks = [2.4, 4, 6.5]; while (await T() - t0 < secs) { const t = await T() - t0; lens = Math.max(lens, await g.ev(() => window.__vlPlay.edge?.lens ?? 0)); if (how !== 'stand' && how !== 'wander' && marks.length && t > marks[0]) { marks.shift(); await g.page.screenshot({ path: `${out}/${place}/${what.replace(/\W/g, '_')}-${++shot}.jpg`, type: 'jpeg', quality: 60 }); } if (await g.ev(p => window.__vlPlay.problems.find(x => x.id === p).solved, place) && !open && how !== 'stand') { open = true; } await g.wait(250); }
    const r = await g.ev(([t0, n0, place]) => ({ way: (window.__vlPlay.way?.log ?? []).slice(n0).map(x => `${x.place}: ${x.what}`), lines: (window.__vlTrace?.since(t0) ?? []).filter(e => e.kind === 'line' && e.what === 'shown').map(e => `${(e.t - t0).toFixed(1)} ${e.data?.who}: ${e.data?.text}`), sounds: [...new Set((window.__vlTrace?.since(t0) ?? []).filter(e => e.kind === 'sound' && !/^(tap|tick|step|key|type)/.test(e.what)).map(e => e.what.split(' > ')[0]))], things: window.__vlPlay.things.map(t => `${t.word}@${t.at}`), solved: window.__vlPlay.problems.filter(p => p.solved).map(p => `${p.id}:${p.how}`), blocks: window.__vlPlay.blocks.length, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)) }), [t0, n0, place]);
    appendFileSync(out + '/rows.jsonl', JSON.stringify({ build, place, what, how, lens: +lens.toFixed(2), ...r }) + '\n'); g.log('TRY', place, what, JSON.stringify(r), 'lens', lens.toFixed(2));
    if (open) { await g.close(); g = null; open = false; }
  } } catch (e) { console.error(place, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); } }
back(); process.exit(process.exitCode ?? 0);
