// Task SV1: the first level's save as a table, and its writing tried on a made-up level. No window, no browser; the storage is a Map of its own.
//   node tools/probes/sv1-places.mjs > quality/sv1/places.txt      (the last line counts the checks; exit 1 if one fails)
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
registerHooks({
  resolve(s, c, next) { if (/^\.\.?\//.test(s) && c.parentURL?.includes('/src/') && !/\.\w+$/.test(s)) { const u = new URL(s + '.ts', c.parentURL); if (existsSync(u)) return { url: u.href, shortCircuit: true }; } return next(s, c); },
  load(u, c, next) { return u.startsWith('file:') && u.endsWith('.ts') ? { format: 'module', shortCircuit: true, source: stripTypeScriptTypes(readFileSync(fileURLToPath(u), 'utf8'), { mode: 'transform' }) } : next(u, c); },
});
const errs = []; console.error = (...a) => errs.push(a.map(String).join(' ')); console.info = () => {};
let store = new Map(), blocked = false; const guard = () => { if (blocked) throw Error('storage is shut'); }, heard = {};
globalThis.localStorage = { getItem: k => (guard(), store.get(k) ?? null), setItem: (k, v) => { guard(); store.set(k, String(v)); }, removeItem: k => { guard(); store.delete(k); } };
const on = (k, f) => { (heard[k] ??= new Set()).add(f); }, offs = (k, f) => heard[k]?.delete(f), fire = k => { for (const f of [...heard[k] ?? []]) f(); };
globalThis.location = { search: '' }; globalThis.document = { visibilityState: 'visible', addEventListener: on, removeEventListener: offs };
globalThis.window = { setInterval, clearInterval, addEventListener: on, removeEventListener: offs };
const src = '../../src/', { levelSave, LEVEL_KEYS, save, seenScenes } = await import(src + 'save.ts'), K = await import(src + 'run/keeping.ts'), D = await import(src + 'worlds/first-words-progress.ts'), { validateProgress } = await import(src + 'kit/progress.ts');
const { PLAY_PROBLEMS } = await import(src + 'worlds/first-words-play.ts');
let ran = 0, bad = 0; const lines = [], check = (what, ok) => { ran++; if (!ok) bad++; lines.push(`${ok ? '  ok ' : 'FAIL '} ${what}`); }, out = s => process.stdout.write(s + '\n'), S = x => JSON.stringify(x);

// a level that can be stood anywhere
const level = () => ({ run: 'play', labDone: false, playT: 40, zip: [-1.2, 5.6], mira: { state: { stage: 'waiting' }, last: 'none', given: false }, clock: { own: 30, his: 2, done: 2, leaves: null },
  play: { phase: 'all', page: { state: 'waiting' }, met: [], borrowed: [], things: [{ word: 'whale', kind: 'floats', painted: false, members: 1, facts: { count: 1 }, at: [1.234, 0, 2] }], problems: [], trap: { state: 'off' }, inward: { active: false, opened: 0, solved: false }, seal: { state: 'waiting', taken: [], lying: [] } } });
const P = id => PLAY_PROBLEMS.map(p => ({ id: p.id, solved: id.includes(p.id), how: id.includes(p.id) ? p.answers[0].how : '' }));
const STEPS = {
  morning: n => {}, 
  shell: n => { n.run = 'after'; n.play.phase = 'lost'; n.play.page.state = 'ground'; n.play.trap.state = 'closed'; n.play.problems = P([]); n.play.things = []; n.zip = [.4, .9]; },
  page: n => { n.play.phase = 'words'; n.play.page.state = 'read'; n.play.met = ['kite']; },
  out: n => { n.play.trap.state = 'opening'; n.play.met = ['kite', 'long']; n.play.borrowed = [['bell', 3], ['dark', 4]]; n.zip = [1.6, -2.4]; },
  dark: n => { n.play.problems = P(['dark']); n.zip = [2.3, -6.5]; }, door: n => { n.play.problems = P(['dark', 'door']); n.play.met.push('bird'); n.zip = [2.5, -10.6]; },
  gap: n => { n.play.problems = P(['dark', 'door', 'gap']); n.play.inward.active = true; n.play.inward.opened = 1; n.play.met.push('lily'); n.zip = [-.6, -29.6]; },
  pool: n => { n.play.inward.solved = true; n.play.inward.opened = 3; n.zip = [2.5, -39]; }, seal: n => { n.play.seal.state = 'won'; n.play.phase = 'all'; }, end: n => { n.run = 'end'; n.labDone = true; },
};
const wants = { // what cannot be put back yet, and whose entry it needs (exact text: TASK-SV1-NOTES.md)
  morning: "Mira's scene part-way and the clock's counts: MI1. The things he made, whole and not counted as makings: the play's core (QM1). Until then: the morning from its start, the film passed",
  shell: 'the world as the scene leaves it: AF1. The shell already closed, without its closing: trap-place.ts (TS4)', page: 'as shell. The engine\'s lines and how often a word was met: the play\'s core (QM1)', out: 'as page. The shell already open: trap-place.ts (TS4)',
  dark: 'as out', door: 'as out', gap: 'as out. Locks already open: IN1', pool: 'as gap', seal: 'as pool. The seal already open: seal-place.ts (IN1)', end: 'as seal. What follows the name: GT2',
};
out('What the first level keeps, and what stands when he comes back (task SV1). Printed by tools/probes/sv1-places.mjs; the level here is made up, no game ran.\n');
const n = level(); let was = null; const game = K.keepLevel({ read: () => n, off: false, every: 1e6, least: 0 });
for (const at of D.LEVEL_PLACES) {
  STEPS[at](n); check(`${at}: the level is read as this place`, K.placeOf(n) === at); check(`${at}: written`, game.now() && levelSave.load()?.at === at);
  const kept = levelSave.kept('level'), T = K.comingBack(), { heardFrom, ...rest } = T; void heardFrom; void rest;
  out(`${at.toUpperCase()}   Continue: ${D.FIRST_LEVEL_PROGRESS.names[at]}`); out(`  kept       ${S(kept)}`);
  out(`  he stands  ${S(T.ground.at)}, facing ${T.ground.yaw}; run ${T.run}, his words: ${T.play}${T.finished ? '; finished' : ''}`);
  if (T.morning) out(`  morning    Mira: ${T.morning.mira}; the page: ${T.morning.page}; ${T.morning.things.map(t => t.word).join(', ') || 'nothing'} made`);
  else { out(`  the court  as the scene leaves it, Mira gone; page ${T.page}; shell ${T.shell}; solved ${T.solved.map(p => `${p.id} (${p.how})`).join(', ') || 'none'}`);
    out(`  the way    pool ${T.pool.active ? T.pool.solved ? 'solved' : `on, ${T.pool.opened} locks open` : 'not on yet'}; seal ${T.seal}; pages flown on ${S(T.flown)}`); out(`  words      his ${S(T.met)}; lent ${S(T.borrowed)}; engine reads ${T.heard ? 'its kept lines' : 'from ' + S(T.heardFrom)}`); }
  out(`  needs      ${wants[at]}\n`); was = at;
}
game.stop(); void was;
// the shape of the data
check('the places are a sound spec', validateProgress(D.FIRST_LEVEL_PROGRESS, []).length === 0); check('every place has clear ground', D.LEVEL_PLACES.every(p => D.LEVEL_GROUND[p]?.length));
// two pages: what stands after a reload is what stood
{ store = new Map(); const n = level(); for (const p of ['shell', 'page', 'out', 'dark', 'door', 'gap']) STEPS[p](n); n.play.seal.taken = ['bird']; n.play.met = n.play.met.filter(w => w !== 'bird'); const g = K.keepLevel({ read: () => n, off: false }); g.part('page', () => 'on him'); g.now(); const T = K.comingBack();
  check('by the water with one lock open: he comes back by the water, one lock open', S(T.ground.at) === '[1.2,-28.2]' && T.pool.opened === 1 && !T.pool.solved); check('a word the seal had taken is still his', T.met.some(m => m[0] === 'bird')); check("another part's own fact comes back", T.parts.page === 'on him');
  g.stop(); const g2 = K.keepLevel({ read: () => level(), off: false, from: 'gap' }); const text = store.get(LEVEL_KEYS.save); g2.now(); check('while he is being put back nothing is written', store.get(LEVEL_KEYS.save) === text); g2.ready(); g2.now(); check('an earlier place never replaces a later one in one game', store.get(LEVEL_KEYS.save) === text);
  const s = level(); s.run = 'scene'; g2.stop(); const g3 = K.keepLevel({ read: () => s, off: false }); check("in the Warden's scene nothing is written, and safe ground is where he is", !g3.now() && g3.safe() === 'stay'); g3.stop(); }
{ store = new Map(); const n = level(); STEPS.shell(n); const g = K.keepLevel({ read: () => n, off: false }); document.visibilityState = 'hidden'; fire('visibilitychange'); check('hiding the page writes', levelSave.load()?.at === 'shell'); document.visibilityState = 'visible'; STEPS.page(n); fire('pagehide'); check('closing the page writes', levelSave.load()?.at === 'page'); check('seen: film not from here, the Warden yes', seenScenes.has('warden') && !seenScenes.has('film')); g.stop(); }
{ const n = level(); n.play.things = []; n.playT = 3; const g = K.keepLevel({ read: () => n, off: false }); check('an untouched new morning does not replace a save', !g.now() && levelSave.load().at === 'page'); n.play.things = level().play.things; check('a morning with something made does', g.now() && levelSave.load().at === 'morning'); g.stop(); }
// the eight things two readers found (SV1-D1 to D8; D8 is words only)
{ store = new Map(); const n = level(); for (const p of D.LEVEL_PLACES) STEPS[p](n); K.keepLevel({ read: () => n, off: false }).now(); const T = K.comingBack(); n.labDone = false; n.run = 'after';
  const g = K.keepLevel({ read: () => n, off: false, from: T.finished ? 'end' : T.place, aloud: T.aloud }); g.ready(); g.now(); check('D1: Continue on a finished game leaves it finished', levelSave.load().at === 'end' && K.comingBack().finished); g.stop(); }
{ store = new Map(); const n = level(); for (const p of D.LEVEL_PLACES.slice(0, -1)) STEPS[p](n); const g = K.keepLevel({ read: () => n, off: false }); g.saidAloud(); g.now(); g.stop(); const T = K.comingBack(), g2 = K.keepLevel({ read: () => n, off: false, from: T.place, aloud: T.aloud }); g2.ready(); check('D2: his first word aloud is still said after Continue and a write', T.aloud && g2.now() && K.comingBack().aloud); g2.stop(); }
{ store = new Map(); const n = level(), g = K.keepLevel({ read: () => n, off: false }), ring = {}; ring.ring = ring; g.part('bad', () => ring); g.part('big', () => 1n); g.part('good', () => 7); const e0 = errs.length; check('D3: a part that cannot be written is left out alone, and told once', g.now() && g.now() && K.comingBack().parts.good === 7 && !('bad' in K.comingBack().parts) && errs.length === e0 + 2); errs.length = e0; g.stop(); }
{ const at = (p, met, borrowed = []) => K.whatStands({ at: p, kept: { v: 1, met: met.map(w => [w, 1]), borrowed: borrowed.map(w => [w, 1]) } });
  const court = at('gap', ['leaf']).heardFrom, pool = at('gap', ['lily']).heardFrom; check("D4: the court's lily and the pool's are two", court.court.includes('lily') && !court.pool.includes('lily') && pool.pool.includes('lily') && !pool.court.includes('lily'));
  const S0 = (await import(src + 'worlds/first-words-play.ts')).PLAY_SOURCES, lent = at('out', [], ['dark', 'bell']).given.map(id => S0.find(q => q.id === id)), his = at('out', ['bell']).given; check('D6: a lent word uses up only voices; one that is his, its sign or thing too', lent.length > 0 && lent.every(q => q.kind === 'voice') && S0.some(q => q.kind !== 'voice' && q.words.join() === 'bell' && his.includes(q.id)));
  check('D7: past the pool he has heard the fisher', at('pool', []).heardFrom.pool.includes('fisher') && !at('gap', []).heardFrom.pool.includes('fisher')); }
{ const text = S({ at: 'moon', when: 1, level: { v: 99 } }); store = new Map([[LEVEL_KEYS.save, text]]); const n = level(); n.play.things = []; n.playT = 3; const g = K.keepLevel({ read: () => n, off: false }); check("D5: an untouched morning leaves a later build's save", !g.now() && store.get(LEVEL_KEYS.save) === text); n.play.things = level().play.things; check('D5: before a real write it is set aside, whole', g.now() && store.get(LEVEL_KEYS.later) === text && levelSave.load().at === 'morning'); g.stop(); }
// other saves
{ store = new Map([['bellweather.save.v1', S({ at: 'loom', when: 5 })]]); check('an old-story save: this level offers nothing', K.comingBack() === null); const n = level(), g = K.keepLevel({ read: () => n, off: false }); g.now(); levelSave.clear(); check('and it is still there, untouched', store.get('bellweather.save.v1') === S({ at: 'loom', when: 5 }) && save.load()?.at === 'loom'); g.stop(); }
for (const [what, text] of [['cut short', '{"at":"pool","wh'], ['a place that does not exist', S({ at: 'moon', when: 1 })], ['not a save', '7']]) { store = new Map([[LEVEL_KEYS.save, text]]); let T; try { T = K.comingBack(); } catch { T = 'threw'; } check(`a damaged save (${what}): nothing to continue, nothing thrown`, T === null); }
for (const [what, level_] of [['nothing kept', undefined], ['nonsense kept', { stood: 'x', met: 5, borrowed: [1], solved: [], opened: 'two', page: 3, heard: 9, parts: 4 }]]) { store = new Map([[LEVEL_KEYS.save, S({ at: 'pool', when: 1, level: level_ })]]); const T = K.comingBack(); check(`a save with ${what}: the place alone says what stands`, T.solved.length === 3 && T.pool.solved && T.met[0][0] === 'kite' && T.shell === 'open' && S(T.ground.at) === '[2.5,-35.4]'); }
{ blocked = true; let T; try { T = K.comingBack(); } catch { T = 'threw'; } const n = level(), g = K.keepLevel({ read: () => n, off: false }); check('no storage at all: nothing to continue, nothing thrown, never called saved', T === null && !g.now() && !g.saved); g.stop(); blocked = false; }
{ store = new Map(); location.search = '?pf3=seal'; const n = level(), g = K.keepLevel({ read: () => n }); check('a test start writes nothing', !g.now() && !store.size); g.stop(); location.search = ''; }
{ store = new Map(); const n = level(); for (const p of D.LEVEL_PLACES) STEPS[p](n); K.keepLevel({ read: () => n, off: false }).now(); n.labDone = false; n.run = 'after'; const g = K.keepLevel({ read: () => n, off: false, from: 'end' }); g.ready(); check('R4: a finished game he came back to is there to leave by a menu, and stays finished', g.now() && levelSave.load().at === 'end'); n.run = 'scene'; check('R4: so is a place saved before a scene', g.now()); blocked = true; check('R4: with the storage shut it is not', !g.now()); blocked = false; g.stop(); }
check('nothing was reported as an error', errs.length === 0); if (errs.length) lines.push(...errs);
out('CHECKS\n' + lines.join('\n')); out(`\n${ran} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
