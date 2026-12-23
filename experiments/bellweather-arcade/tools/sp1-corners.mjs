// (task SP1) Proof 5, the corners a whole run misses: short scenes, the same on both builds; after each step what the game holds is read.
//   VL_CHIP=intel node tools/sp1-corners.mjs --root <copy>/out --out quality/sp1/corners-<name> [--only morning,gap]
//   node tools/sp1-corners.mjs --compare <a>/corners.json <b>/corners.json
// Each case opens its own page and takes the lock for itself, so other workers get their turn between two cases (all ten: about 40 minutes). Chance and time are left out of the compared part (places, colours, clocks); the full
// readings are in corners.json beside it. `ok:false` means the thing the step is there for did not happen: then the step proves nothing.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const c = process.argv.indexOf('--compare');
if (c > 0) {
  const [a, b] = [1, 2].map(k => JSON.parse(readFileSync(process.argv[c + k], 'utf8'))); let faults = 0, void_ = 0;
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = a[id], B = b[id]; if (!A || !B) { faults++; console.log(`${id}: only in ${A ? 'the first' : 'the second'}`); continue; }
    if (A.errors.length || B.errors.length) { faults++; console.log(`${id}: page errors`, A.errors, B.errors); }
    for (let i = 0; i < Math.max(A.steps.length, B.steps.length); i++) { const x = A.steps[i], y = B.steps[i], n = `${id} / ${(x ?? y).step}`; if (!x || !y) { faults++; console.log(`${n}: only in one`); continue; }
      if (!x.ok && !y.ok) { void_++; console.log(`${n}: did not happen in either: proves nothing`); } else if (x.ok !== y.ok) { faults++; console.log(`${n}: happened ${x.ok ? 'only in the first' : 'only in the second'}`); }
      for (const k of Object.keys(x.same)) if (JSON.stringify(x.same[k]) !== JSON.stringify(y.same[k])) { faults++; console.log(`${n}: ${k}: ${JSON.stringify(x.same[k])} | ${JSON.stringify(y.same[k])}`); } } }
  console.log(`${faults} differences, ${void_} steps that proved nothing`); process.exit(faults ? 1 : 0);
}

const read = () => { const p = window.__vlPlay, r = window.__vlRun, count = xs => Object.entries(xs.reduce((m, x) => (m[x] = (m[x] ?? 0) + 1, m), {})).sort().map(([k, n]) => n > 1 ? `${k} x${n}` : k);
  return { same: { phase: p.phase, regained: p.regained, things: count(p.things.map(t => `${t.word}/${t.kind}/${t.members}${t.painted ? '/painted' : ''}`)), solved: p.problems.map(x => `${x.id}:${x.solved ? x.how || 'solved' : 'open'}`), met: p.met, borrowed: p.borrowed.map(b => b[0]).sort(), page: p.page.state,
      riding: p.riding, hopping: p.hopping, standing: p.standing !== null, shell: p.trap.state, inward: !!p.inward.active, seal: p.seal.state, run: r.phase, step: r.step },
    more: { props: p.things.map(t => [t.word, t.props, t.facts]), letters: p.blocks.map(b => b[0]).join(''), fan: p.fan, veil: r.veil, t: r.t, shot: r.gateShot, state: { ...r.state, after: null }, zip: window.__arcade.snapshot().position } }; };

/** the say line opens by itself after the start, and then the letter keys he walks with are typed into it: wait for it and close it */
const shut = async g => { for (let i = 0; i < 30 && !(await g.ev(() => window.__vlDream.line.isOpen)); i++) await g.wait(300); g.log('REMOTE the say line is closed (closeLine)'); await g.ev(() => window.__vlPlay.closeLine()); await g.wait(400); };

const CASES = {
  /** the morning: a number word, the acts, eating, a nonsense word, two ways onto a boat, a row with a lender and an act */
  morning: { query: { film: 0 }, async play(g, step) {
    await g.wait(2500);
    await g.say('twelve red lanterns'); await step('twelve red lanterns', () => window.__vlPlay.things.some(t => /lantern/.test(t.word) && t.members >= 5), 9000);
    await g.say('bird'); await step('bird', () => window.__vlPlay.things.some(t => t.word === 'bird'), 8000); await g.wait(3500);
    for (const w of ['bigger', 'many', 'smaller']) { const was = await g.ev(() => JSON.stringify(window.__vlPlay.things.map(t => [t.word, t.members, t.facts, t.props]))); await g.say(w); await step(w, was => JSON.stringify(window.__vlPlay.things.map(t => [t.word, t.members, t.facts, t.props])) !== was, 6000, was); await g.wait(2500); }
    await g.say('apple'); await step('apple', () => window.__vlPlay.things.some(t => t.word === 'apple'), 8000); await step('apple eaten', () => !window.__vlPlay.things.some(t => t.word === 'apple'), 45000);
    await g.say('blorfen'); await step('a nonsense word', () => window.__vlPlay.things.some(t => t.word === 'blorfen'), 9000);
    await g.say('boat'); await step('boat', () => window.__vlPlay.things.some(t => t.word === 'boat'), 8000); await g.wait(4500); await g.say('ride'); await step('a boat ridden', () => window.__vlPlay.riding, 6000); await step('set down', () => !window.__vlPlay.riding, 30000);
    // (a boat floats over his head: only what carries and stands on the ground takes him as he walks onto it)
    let on = null; for (const w of ['cart'] /* (wagon, sled, train and raft hang in the air too: SP1-D2; so this step happens in neither build) */) { await g.say(w); await g.wait(5000); on = await g.ev(w => { const t = window.__vlPlay.things.find(t => t.word === w); return t && t.props.carries >= .5 && t.at[1] < .6 ? t.at : null; }, w); g.log('carries, on the ground:', w, on); if (on) break; }
    if (on) await g.goTo(on[0], on[2], 12000); await step('a thing he walks onto', () => window.__vlPlay.riding, 3000); await step('set down again', () => !window.__vlPlay.riding, 30000);
    // the row: the kite's picture lends, the bell's is the head (both seen first, from near)
    await g.goTo(-2, -1.6, 9000); await g.lookAt(-3.55, -3.85, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-kite')); await g.goTo(.4, .9, 9000); await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'));
    await g.setRow('pic-kite', 'pic-bell'); await step('a row: a lender and a head', () => window.__vlPlay.things.some(t => t.word === 'bell' && (t.props.flies ?? 0) > .3), 9000); } },
  /** the loss with nothing made whole, then a word that falls */
  lost: { query: { film: 0, pf2: 'lost' }, async play(g, step) { await step('lost by the address', () => window.__vlPlay.phase !== 'all', 15000); await g.wait(3000); await g.say('castle'); await step('a word falls as letters', () => window.__vlPlay.blocks.length > 0, 8000);
    const pg = await g.ev(() => window.__vlPlay.page.ground); if (pg) await g.goTo(pg[0], pg[2], 9000); await step('the page read', () => window.__vlPlay.page.state === 'read', 9000); } },
  /** the shell without the scene: a word falls in it, the bell opens it */
  trap: { query: { film: 0, ag1: 'trap' }, async play(g, step) { await step('the shell closes', () => window.__vlPlay.trap.state === 'closed', 20000); await g.say('bridge'); await step('a word fallen in the shell', () => window.__vlPlay.blocks.length > 0, 8000); await g.wait(2500);
    await g.goTo(.4, .9, 9000); await g.face(1.25, -2.1); await g.wait(2500); await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'));
    const s = await g.ev(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz); await g.goTo(s[0] + dx / l * 2.4, s[2] + dz / l * 2.4, 12000); await g.setRow('pic-bell'); await step('the bell opens it', () => window.__vlPlay.trap.state === 'open', 24000); } },
  /** the door: a tree from the wheel (too heavy, it refuses), then a bird */
  door: { query: { film: 0, pf2: 'lost' }, async play(g, step) { await step('lost', () => window.__vlPlay.phase !== 'all', 15000); await shut(g); const pg = await g.ev(() => window.__vlPlay.page.ground); if (pg) await g.goTo(pg[0], pg[2], 9000); await step('page', () => window.__vlPlay.page.state === 'read', 9000);
    await g.goTo(-3.4, -.6, 9000); await g.lookAt(-7, -4.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-tree'));
    await g.wait(500); await g.say('kite'); await g.wait(2500); await g.goTo(-2.6, 6, 12000); await g.wait(1800); await g.goTo(3.6, 3, 12000); await g.wait(7500); await g.goTo(1.7, -2.6, 12000); await g.wait(1200); await g.say('bell'); await step('the dark way lit', () => window.__vlPlay.problems.some(p => p.id === 'dark' && p.solved), 9000);
    await g.goTo(3, -3); await g.wait(1200); await g.goTo(2.3, -6.5); await g.goTo(1.55, -8.55); await g.goTo(2.5, -9.6); await g.wait(1000);
    await g.setRow('pic-tree'); await step('a wrong thing at the door', () => window.__vlPlay.things.some(t => t.word === 'tree') && !window.__vlPlay.problems.some(p => p.id === 'door' && p.solved), 9000); await g.wait(3500);
    await g.say('bird'); await step('the door opened', () => window.__vlPlay.problems.some(p => p.id === 'door' && p.solved), 9000); } },
  /** at the gap: "bridge", which he does not have (its letters are stones he hops over) */
  gap: { query: { film: 0, pf3: 'gap' }, async play(g, step) { await step('before the gap', () => window.__vlPlay.phase === 'words', 15000); await g.wait(2500); await g.goTo(2.5, -10.9, 5000); await g.say('bridge'); await step('he hops over the stones', () => window.__vlPlay.hopping, 15000); await step('across', () => window.__vlPlay.inward.active, 26000); } },
  inward: { query: { film: 0, pf3: 'inward' }, async play(g, step) { await step('on the way to the water', () => window.__vlPlay.inward.active, 15000); await shut(g); await g.goTo(2.5, -26.4, 12000); await g.goTo(1.2, -28.2, 6000); await g.wait(1500); await g.touchWord('lily'); await step('the lily read', () => window.__vlPlay.met.includes('lily'), 8000); /* (no words are offered from this start; the locks are played by the whole run) */ } },
  seal: { query: { film: 0, pf3: 'seal' }, async play(g, step) { await step('before the seal', () => window.__vlPlay.ghostsOn, 15000); await g.goTo(2.5, -41.4, 14000); await step('the first exchange', () => window.__vlPlay.seal.state === 'exchange', 25000); } },
  /** the scene alone; then the seal's opening by its own call, and nothing said: the white must come by itself */
  silence: { query: { film: 0, run: 'warden' }, async play(g, step) { await step('he comes', () => window.__vlRun.phase === 'scene', 30000); await step('control back', () => window.__vlRun.phase === 'after', 100000); await g.wait(2500);
    g.log('REMOTE the seal opens: __vlPlay.onSealOpen(), which the seal calls itself when it is won'); await g.ev(() => window.__vlPlay.onSealOpen()); await step('his words are back', () => window.__vlPlay.regained, 20000); await step('nothing said: the white comes', () => window.__vlRun.phase === 'gate', 60000); } },
  /** the same, but he is riding when the time to go comes */
  ridden: { query: { film: 0, run: 'warden' }, async play(g, step) { await step('control back', () => window.__vlRun.phase === 'after', 130000); await g.wait(2500); g.log('REMOTE the seal opens: __vlPlay.onSealOpen()'); await g.ev(() => window.__vlPlay.onSealOpen()); await step('his words are back', () => window.__vlPlay.regained, 20000);
    await g.wait(1000); await g.say('boat'); await step('boat', () => window.__vlPlay.things.some(t => t.word === 'boat'), 9000); await g.wait(2500);
    for (let i = 0; i < 12 && (await g.ev(() => window.__vlRun.phase)) === 'after'; i++) { if (!(await g.ev(() => window.__vlPlay.riding))) await g.say('ride'); await g.wait(2500); }
    await step('the ride ends for the Gate', () => window.__vlRun.phase === 'gate' && !window.__vlPlay.riding, 40000); } },
  gate: { query: { film: 0, run: 'gate' }, async play(g, step) { await step('the Gate', () => window.__vlRun.phase === 'gate', 30000); await step('its question and the lab', () => window.__vlRun.phase === 'end', 60000); await step('the lab done', () => window.__vlRun.labDone, 60000); } },
};

const { openGame, takeLock } = await import('./probes/lib/player.mjs');
const out = arg('out', 'quality/sp1/corners'), only = arg('only', Object.keys(CASES).join(',')).split(','); mkdirSync(out, { recursive: true });
const all = {};
{
  for (const id of only) {
    const C = CASES[id]; if (!C) throw Error('no case ' + id); const give = await takeLock(arg('who', 'sp1')); let g = null; const steps = [], errors = [];
    try {
      g = await openGame({ root: arg('root'), out: `${out}/${id}`, query: C.query, stills: false }); g.page.on('pageerror', e => errors.push(e.message.slice(0, 200)));
      const step = async (name, f, max, a) => { const ok = await g.until(name, f, max, a); steps.push({ step: name, ok, ...await g.ev(read) }); return ok; };
      await C.play(g, step);
    } catch (e) { errors.push('the case stopped: ' + String(e.message).slice(0, 200)); console.error(e); }
    finally { if (g) await g.close().catch(e => console.error(e.message)); give(); }
    try { for (const l of readFileSync(`${out}/${id}/log.txt`, 'utf8').split('\n')) if (/PAGE ERROR/.test(l) && !errors.some(e => l.includes(e.slice(0, 60)))) errors.push(l.trim()); } catch { /* no log: it did not open */ }
    all[id] = { steps, errors }; writeFileSync(`${out}/corners.json`, JSON.stringify(all, null, 1)); console.log(`══ ${id}: ${steps.filter(s => s.ok).length} of ${steps.length} steps happened, ${errors.length} errors`);
  }
}
