// Task SV1: does Continue put the level back, at each place of the save? What the game DOES only (the Intel chip, 844x390, muted).
//   node tools/lock.mjs logic SV1 -- node tools/probes/sv1-reload.mjs <build>/out <out folder> [place,place]
// The browser's profile is the probe's own and is thrown away. For each place: a save made here is laid in, the page is loaded again, Continue is pressed, and
// the level is read: the seal and its sound, where the lens looks, Mira's stage and the clock, his voice, what stands, and what the level then writes itself.
// `given` and `aloud` go once more round on the save the level wrote. Last, the start run=wall.
import { writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, only] = process.argv.slice(2); if (!root || !out) { console.log('sv1-reload.mjs <build>/out <out folder> [places]'); process.exit(2); }
const KEY = 'bellweather.first-level.save.v1', results = [], took = {};
const met = [['kite', 1], ['long', 2], ['bell', 1], ['light', 1], ['frog', 1]], way = { page: 'read', solved: { dark: 'light', door: 'latch', gap: 'stones' }, opened: 0, met, borrowed: [], heard: ['meet me by the long bridge'] };
const things = [{ word: 'lamp', said: 'lamp', kind: 'object', painted: false, n: 1, facts: {}, at: [1.6, 0, 2.4] }], morn = (stage, last, given, page, more = {}) => ({ morning: { stage, last, given, page, playT: 96, own: 61, his: 6, done: 5, leaves: 'breath', things, ...more } });
const S = (at, stood, level) => ({ at, when: 1, level: { v: 1, stood, ...level } });
const CASES = {
  rail: S('morning', [0, 4], morn('gap', 'none', false, 'waiting')), chase: S('morning', [0, 4], morn('chase', 'none', false, 'loose')), back: S('morning', [0, 4], morn('reads', 'none', false, 'caught')),
  given: S('morning', [0, 4], morn('near', 'none', true, 'caught')), hanging: S('morning', [0, 4], morn('last', 'whole', true, 'caught', { playT: 130 })),
  shell: S('shell', [.4, .9], { page: 'ground' }), out: S('out', [1.7, -2.6], { page: 'read', met }), dark: S('dark', [2.5, -9.6], { ...way, solved: { dark: 'light' } }), door: S('door', [2.5, -9.6], { ...way, solved: { dark: 'light', door: 'latch' } }),
  gap: S('gap', [1.2, -28.2], way), pool: S('pool', [2.5, -38.4], { ...way, opened: 3 }), seal: S('seal', [2.5, -41.4], { ...way, opened: 3 }), aloud: S('seal', [2.5, -41.4], { ...way, opened: 3, aloud: true }), end: S('end', [2.5, -41.4], { ...way, opened: 3, aloud: true }),
};
const names = only ? only.split(',') : Object.keys(CASES), back = await takeLock('SV1'); let g = null;
try {
  g = await openGame({ root, out, size: '844x390', query: { title: 1, film: null }, prep: page => page.addInitScript(([k, first]) => { if (!localStorage.getItem(k) && !sessionStorage.getItem('sv1')) localStorage.setItem(k, first); sessionStorage.setItem('sv1', '1'); const n = sessionStorage.getItem('sv1next'); if (n) { localStorage.setItem(k, n); sessionStorage.removeItem('sv1next'); } }, [KEY, JSON.stringify(CASES[names[0]] ?? CASES.gap)]) });
  const { page, ev, log, wait } = g; let first = true, place = '';
  const check = (what, ok, saw) => { results.push({ place, what, ok: !!ok }); log(ok ? 'ok  ' : 'FAIL', place + ':', what, saw === undefined ? '' : JSON.stringify(saw)); };
  const up = async () => { await page.waitForFunction(() => window.__vlPlay && window.__vlRun && document.getElementById('loading')?.hidden, null, { timeout: 240000 }); };
  const read = () => ev(async k => { const p = window.__vlPlay, r = window.__vlRun, a = window.__arcade.snapshot(), M = window.__vlMira, c = window.__vlDebug.camera, vb = (await import('/src/kit/view-back.js')).viewBack.yaw, s = JSON.parse(localStorage.getItem(k) || 'null'), P = a.position, L = Math.atan2(a.camera[0] - P[0], a.camera[2] - P[2]);
    return { run: r.phase, playT: r.playT, clock: r.clock, phase: p.phase, page: p.page.state, shell: p.trap.state, solved: p.problems.filter(x => x.solved).map(x => x.id + ':' + x.how), known: p.way?.counts?.known, met: p.met.length, things: p.things.map(t => t.word), pool: [p.inward.active, p.inward.opened, p.inward.solved], seal: { state: p.seal.state, shown: p.seal.root.visible, opening: p.inward.opening, trace: p.inward.trace.state }, ghosts: p.ghostsOn,
      zip: [P[0], P[2]].map(v => +v.toFixed(1)), zipYaw: a.zipYaw, view: a.view.yaw, lens: +L.toFixed(2), owedTurn: vb, mira: M ? { ...M.state } : null, state: r.state && { quiet: r.state.quiet }, heard: window.__sv1, saved: s && { at: s.at, aloud: s.level?.aloud, stood: s.level?.stood, morning: s.level?.morning && { ...s.level.morning, things: s.level.morning.things.length } } }; }, KEY);
  const listen = () => ev(async () => { const { sfx } = await import('/src/sfx.js'); window.__sv1 = { sounds: {}, sealSeen: 0 }; for (const k of ['lift', 'swell', 'rumble', 'bell', 'whoosh', 'cadence', 'chime']) { const f = sfx[k]; if (typeof f !== 'function') continue; try { sfx[k] = function (...a) { if (window.__vlRun.phase !== 'title') window.__sv1.sounds[k] = (window.__sv1.sounds[k] ?? 0) + 1; return f.apply(this, a); }; } catch { window.__sv1.sounds.fixed = 1; } }
    const each = () => { if (window.__vlRun.phase === 'after' && window.__vlPlay.trap.state !== 'off' && window.__vlPlay.seal.root.visible) window.__sv1.sealSeen++; requestAnimationFrame(each); }; requestAnimationFrame(each); });
  const goOn = async want => { const b = page.locator('.title-screen [data-act=continue], .title-screen [data-act=resume]').first(); await b.waitFor({ state: 'visible', timeout: 90000 }); await listen(); await wait(1200); await b.click();
    const ok = await g.until(place + ' is back', w => window.__vlRun.phase === w, 60000, want); await wait(6000); return ok; };
  const load = async save => { if (save) await ev(s => sessionStorage.setItem('sv1next', s), JSON.stringify(save)); await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await up(); };
  const near = (z, x, y, r) => Math.hypot(z[0] - x, z[1] - y) < r, turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  for (const n of names) { place = n; const s = CASES[n], m = s.level.morning; if (!first) await load(s); first = false;
    check('Continue leads into the level', await goOn(m ? 'play' : 'after')); let a = await read(); took[n] = a; log(n, a); await g.still(n);
    check('no turn of the view is owed', a.owedTurn === null, a.owedTurn);
    if (m) {
      check('the clock goes on', a.playT >= m.playT && a.playT < m.playT + 40 && a.clock.own >= m.own && a.clock.done >= m.done && a.clock.his >= m.his, [a.playT, a.clock]); check('his things stand', a.things.includes('lamp'), a.things);
      const M = a.mira.stage; if (n === 'rail') check('she comes to him', ['comes', 'gap', 'mine', 'waiting'].includes(M) && a.page === 'waiting', M);
      if (n === 'chase') check('the wind has her page again', M === 'chase' && ['loose', 'caught'].includes(a.page), [M, a.page]);
      if (n === 'back') { check('she comes for the page', ['back', 'reads', 'quiet', 'hold'].includes(M) && a.page === 'caught', [M, a.page]); check('and gives it to him', await g.until('given', () => window.__vlMira.given, 60000)); }
      if (n === 'given') { check('the page is his and she is near', M === 'near' && a.mira.given && a.page === 'caught' && a.mira.near < 4, [M, a.mira.near]); check('it is written so', a.saved.at === 'morning' && a.saved.morning.given, a.saved);
        check('her last line hangs in its time', await g.until('hangs', () => window.__vlMira.last === 'whole', 60000)); await wait(3500); await load(null); check('Continue again', await goOn('play')); a = await read(); log('given, again', a); check('she stands by him, her line comes', a.mira.given && ['near', 'last'].includes(a.mira.stage), a.mira.stage); }
      if (n === 'hanging') { check('her last line hangs again', await g.until('hangs', () => window.__vlMira.last === 'whole', 30000)); check('nobody came of himself', (await read()).run === 'play'); await g.still('hanging-line'); await wait(1500); await g.say('red boat'); check('his next making calls the Warden', await g.until('he comes', () => window.__vlRun.phase === 'scene', 20000)); }
      continue; }
    check('the lens looks the way he faces', turn(a.lens, a.zipYaw) < .6, [a.lens, a.zipYaw]); const G = s.level.stood; check('he stands near where he was', near(a.zip, G[0], G[1], 5), a.zip);
    const past = (s.level.solved ? Object.keys(s.level.solved) : []); check('the way is as it was', past.every(id => a.solved.some(x => x.startsWith(id))) && a.solved.length === past.length, a.solved);
    if (past.includes('dark')) check('what has opened a place is known', a.known?.['~sound'] && a.known?.['~light'], a.known);
    if (past.includes('dark')) check('the lamps and the hat of the dark', await ev(() => { let h = null; let r = window.__vlPlay.root; r.traverse(x => { if (x.name === 'kept-hat') h = x; }); return !!h?.visible; }));
    if (n === 'pool') { check('the seal is shut', a.seal.state !== 'won' && a.seal.shown, a.seal); check('her page is held at it', ['flies', 'held'].includes(a.seal.trace), a.seal.trace); }
    if (['seal', 'aloud', 'end'].includes(n)) {
      check('the seal is open and gone, never seen', a.seal.state === 'won' && !a.seal.shown && a.heard.sealSeen === 0, [a.seal, a.heard.sealSeen]); check('without its sound', !a.heard.sounds.lift, a.heard.sounds); check('her page has gone on', a.seal.trace === 'gone', a.seal.trace);
      check('all his words are back', a.phase === 'all'); if (n !== 'seal') check('the city sounds in full (his first word was said)', a.state.quiet < .02, a.state.quiet); check('saved as it was', a.saved.at === s.at, a.saved);
      if (n === 'seal') { await g.say('hello'); await wait(5000); const b = await read(); check('his first word aloud is written', b.saved.aloud === true, b.saved); await ev(() => document.getElementById('restart')?.click()); await wait(1200); const c = await read(); check('"Back to safe ground" stays at the seal', near(c.zip, 2.5, -41.4, 1.5), c.zip);
        await load(null); check('Continue again', await goOn('after')); const d = await read(); log('seal, again', d); check('it is still said, and the city sounds in full', d.saved.aloud === true && d.state.quiet < .02, [d.saved, d.state]); } } }
  place = 'run=wall'; if (!only) { const u = new URL(page.url()); u.searchParams.set('title', '0'); u.searchParams.set('run', 'wall'); await page.goto(u.href, { waitUntil: 'domcontentloaded', timeout: 120000 }); await up(); await listen(); await g.until('the wall start', () => window.__vlRun.phase === 'after', 60000); await wait(6000); const a = await read(); log('wall', a); await g.still('wall'); check('the seal is gone, without a sound', a.seal.state === 'won' && !a.seal.shown && !a.heard.sounds.lift, [a.seal, a.heard]); check('her page has gone on', a.seal.trace === 'gone', a.seal.trace); }
} catch (e) { results.push({ place: 'probe', what: e.message.slice(0, 200), ok: false }); console.log('FAILED', e.message.slice(0, 600)); }
finally { try { await g?.close(); } finally { back(); } }
const bad = results.filter(r => !r.ok), end = `SV1 RELOAD ${results.length - bad.length} of ${results.length} as they should be` + bad.map(b => `\n  FAIL ${b.place}: ${b.what}`).join(''); console.log(end); writeFileSync(out + '/result.txt', end + '\n'); writeFileSync(out + '/read.json', JSON.stringify(took, null, 1)); process.exit(bad.length ? 1 : 0);
