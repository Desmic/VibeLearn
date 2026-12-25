// Task CT1: the town's mornings and the first minute after, played.  Two uses of one script:
//   VL_CHIP=intel node tools/probes/ct1-play.mjs <build>/out <out>                      what the town does, checked (never judge look or motion from it)
//   VL_LOOK=1 node tools/probes/ct1-play.mjs <build>/out <out> 844x390|1920x1080 [cases]  the same with stills
// cases: bed, bedclose (the bed that opens: as he sees it from where he wakes, and from a lens beside it), bedfilm (only when named: the film first, to see whether the bed jumps shut as play begins), talker, gift, word, hands, far, quiet, silence, held (somebody else has the floor), after. Until Mira's scene is in the build, `held` says she has the floor (window.__ct1).
import { openGame, takeLock } from './lib/player.mjs'; import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
const S = 'E:/Projects/VibeLearn/_scratch_review/ct1'; mkdirSync(S + '/tmp', { recursive: true }); process.env.TMP = process.env.TEMP = S + '/tmp';
const [root, out, size = '844x390', which = 'bed,bedclose,talker,gift,word,hands,far,quiet,silence,held,after'] = process.argv.slice(2), T = [], logic = process.env.VL_CHIP === 'intel';
for (let i = 0; i < 120 && !existsSync(root + '/build.json'); i++) await new Promise(k => setTimeout(k, 3000));
const back = await takeLock('ct1');
const check = (c, name, ok, more = '') => { T.push([c, name, !!ok]); console.log(ok ? 'PASS' : 'FAIL', c, name, more); };
const shut = async g => { if (await g.ev(() => !!window.__vlDream?.line?.isOpen)) { await g.page.keyboard.press('Escape'); await g.wait(300); } };   // (his say line opens by itself for one who says nothing; the walk's letters would go into it)
// the line can open again under the walk and swallow its letters: so the walk is only done when he is there
const walk = async (g, x, z) => { await g.ev(() => { window.__arcade.frame(null); }); /* (a lens held from a shot turns the stick's directions round) */ for (let i = 0; i < 4; i++) { await shut(g); await g.goTo(x, z); await shut(g); const p = await g.ev(() => window.__arcade.snapshot().position); if (Math.hypot(p[0] - x, p[2] - z) < 1.2) return true; } g.log('NOT THERE', x, z); return false; };
const town = g => g.ev(() => ({ ...window.__vlTown.state, log: window.__vlTown.log, playT: window.__vlRun.playT, phase: window.__vlRun.phase, things: window.__vlPlay.things.map(t => t.word) }));
const shot = async (g, n) => { if (!logic) await g.still(n); };
const lines = s => s.log.filter(e => e.text), one = (c, s) => { const L = lines(s).map(e => ({ ...e, end: e.t + Math.max(1.2, .7 + e.text.length * .062) })); const bad = L.filter((e, i) => i && e.t < L[i - 1].end - .15); check(c, 'one voice at a time', !bad.length, bad.map(b => b.t + ' ' + b.text).join(' | ')); const seen = {}, twice = L.filter(e => { const w = seen[e.text]; seen[e.text] = e.t; return w !== undefined && e.t - w < 100; }); check(c, 'no line twice', !twice.length, twice.map(b => b.text).join(' | ')); };
async function play(c, f, query = {}, waits = null) {
  if (!which.split(',').includes(c)) return; let g;
  try {
    g = await openGame({ root, out: `${out}/${c}`, size, query: { film: 0, ...query } }); await g.ev(() => { window.__ct1 = { wait: true, hush: false }; }); await waits?.(g); await g.until('the run plays', () => window.__vlRun.phase === 'play', 60000);
    check(c, 'the town is here', await g.until('town', () => (window.__vlTown?.state.people.length ?? 0) > 20, 30000)); await f(g);
  } catch (e) { check(c, 'ran', false, String(e).slice(0, 400)); }
  finally { try { const s = await town(g); writeFileSync(`${out}/${c}/town.json`, JSON.stringify(s, null, 1)); console.log('LOG', c); for (const e of s.log) console.log('   ', JSON.stringify(e)); } catch { /* closed */ } await g?.close().catch(() => {}); }
}
const answered = async (g, word, secs = 6000) => { const n = (await town(g)).log.length; await g.say(word); await g.wait(secs); return (await town(g)).log.slice(n); };
try {
  await play('talker', async g => {
    const W = await g.ev(() => [[5, -1.75], [6, -1.6], [2.13, 3.91], [4.4, -1.4], [5.5, -.9]].map(([x, z]) => window.__arcade.walkable(x, z))); console.log('NOTE walkable: rose grower, bearded rival, old woman (a control: her body stands there), beside them, before them', JSON.stringify(W)); check('talker', 'he can come up to the two with the gardens', W[4]); { const at = (await town(g)).at; check('talker', 'and they stand on the paving, not in the bed (z -2.31)', at.chatA[1] > -2.1 && at.chatB[1] > -2.1 && Math.hypot(at.chatA[0] - at.chatB[0], at.chatA[1] - at.chatB[1]) < 1.6, JSON.stringify([at.chatA, at.chatB])); }
    let l = await answered(g, 'duck', 7000); check('talker', 'the duck is answered', l.some(e => e.reply), JSON.stringify(l[0] ?? null)); await shot(g, '01-duck');
    await walk(g, .7, 6.2); l = await answered(g, 'fire', 2600); await shot(g, '02-fire'); await g.wait(3000);
    check('talker', 'the child asks', await g.until('an ask', () => window.__vlTown.state.open, 45000)); await g.wait(900); await shot(g, '03-ask'); const s0 = await town(g); check('talker', 'the clock is told of the ask', s0.facts.want && s0.facts.askAt > 0 && !s0.facts.want.answered, JSON.stringify(s0.facts)); await g.wait(2500);
    l = await answered(g, 'dragon', 3200); await shot(g, '04-dragon'); check('talker', 'the ask is answered', l.some(e => e.want), JSON.stringify(l[0] ?? null)); await g.wait(2500);
    l = await answered(g, 'scary dragon', 3400); await shot(g, '05-scary'); check('talker', 'not a nice one: settled', l.some(e => e.settled), JSON.stringify(l[0] ?? null)); await g.wait(4500);
    const n = (await town(g)).things.length; l = await answered(g, 'tiny castle', 1500); for (let i = 0; i < 6; i++) { await shot(g, `06-gift-${i}`); await g.wait(logic ? 900 : 350); } let s = await town(g);
    check('talker', 'the old woman has it', s.gift?.who === 'woman', JSON.stringify(s.gift)); check('talker', 'and it left the square', s.things.length <= n, `${n} -> ${s.things.length}`); await g.wait(3000); await shot(g, '07-gift-held');
    l = await answered(g, 'bigger kite', 5000); check('talker', 'made and made bigger is one thing', l.filter(e => e.made).length === 1, JSON.stringify(l.filter(e => e.made))); await shot(g, '08-kite');
    await g.wait(12000); await g.until('a minute after the gift', () => window.__vlTown.log.some(e => /^kept/.test(e.turn ?? '')), 60000); await g.wait(1200); await shot(g, '09-kept'); s = await town(g); check('talker', 'her thing, later', s.log.some(e => /^kept/.test(e.turn ?? '')));
    await g.wait(12000); s = await town(g); one('talker', s); check('talker', 'everybody was given back', s.acting.every(a => a.stage !== 'wait') && s.acting.length < 5, JSON.stringify(s.acting));
  });
  // what lies in their hands, from a low lens close by, then from beyond 7 m where a body is not posed every frame (the arm must be the same)
  /** a lens before somebody, by the way they face: `f` m before, `s` m to their right, `h` up, looking at `to` m up. `subject`: they are what the shot is of, so they are not faded for standing in it */
  const before = (g, x, z, f, s, h, to, subject = true) => g.ev(([x, z, f, s, h, to, subject]) => { let r = null; window.__vlDebug.scene.traverse(o => { if (o.userData.person?.bones && Math.hypot(o.position.x - x, o.position.z - z) < .5) r = o; }); if (!r) return false; r.userData.shotSubject = subject; const y = r.rotation.y, p = r.position; window.__arcade.frame([p.x - Math.sin(y) * f + Math.cos(y) * s, p.y + h, p.z - Math.cos(y) * f - Math.sin(y) * s], [p.x - Math.sin(y) * .3, p.y + to, p.z - Math.cos(y) * .3]); return true; }, [x, z, f, s, h, to, subject]);
  const at = (g, from, to) => g.ev(([a, b]) => window.__arcade.frame(a, b), [from, to]), turn = (g, id) => g.until(id, id => window.__vlTown.log.some(e => e.turn === id), 90000, id);
  const arm = g => g.ev(() => { let q = null; window.__vlDebug.scene.traverse(o => { const b = o.userData.person?.bones; if (!b?.UpperArmR) return; const p = o.position; if (Math.hypot(p.x + 1.62, p.z + 3) < .4) q = b.UpperArmR.quaternion.toArray().map(n => +n.toFixed(2)); }); return q; });
  for (const [c, words] of [['gift', 'tiny house'], ['word', 'tiny castle']]) await play(c, async g => {   // a thing with a painted body, and one that is only its letters: from close by, she the subject of the shot
    await walk(g, 1.2, 5.6); const l = await answered(g, words, 1300); await shot(g, '01-flies'); await g.until('in her hands', () => window.__vlTown.state.gift, 20000); await g.wait(400); const s = await town(g);
    check(c, `the ${words} is hers, of a size to hold, at her palms`, s.gift?.who === 'woman' && s.gift.size < .65 && s.gift.under > .75 && s.gift.under < 1.15 && s.gift.out < .7, JSON.stringify([l.find(e => e.made), s.gift]));
    for (const [i, side] of [.5, 1.4].entries()) { check(c, 'the lens finds her', await before(g, ...s.at.woman, 1.7, side, 1.3, 1.1)); await g.wait(500); await shot(g, `02-held-${i}`); } await g.wait(9000); { const w = (await town(g)).at.woman; await before(g, ...w, 1.7, .9, 1.3, 1.1); } await g.wait(500); await shot(g, '03-later');
  });
  await play('hands', async g => {
    await walk(g, 0, 3.1); check('hands', 'a loaf', await turn(g, 'make-bread')); check('hands', 'the lens finds her', await before(g, 1.35, 2.75, 1.7, .7, .8, 1.1)); await g.wait(500); for (let i = 0; i < 5; i++) { await shot(g, `01-loaf-${i}`); await g.wait(500); } await before(g, 1.35, 2.75, 1.2, .2, .8, 1.1, false); await g.wait(900); await shot(g, '01-loaf-she-is-faded');
    await walk(g, -2.3, -.2);
    check('hands', 'a can', await turn(g, 'make-can')); check('hands', 'the lens finds the gardener', await before(g, -1.62, -3, 1.5, 1.2, 1.1, 1.0)); for (let i = 0; i < 5; i++) { await shot(g, `02-can-${i}`); await g.wait(150); } await g.wait(4000); await shot(g, '03-can-gone');
  });
  await play('far', async g => {
    await walk(g, -2.3, -.2); await at(g, [-4.6, 2.4, 6.4], [-1.62, 1.2, -3]); check('far', 'a can', await turn(g, 'make-can'));
    const A = []; for (let i = 0; i < 6; i++) { A.push(await arm(g)); if (i % 2) await shot(g, `can-far-${i}`); await g.wait(400); } console.log('NOTE her upper arm', JSON.stringify(A)); await g.wait(3500); check('far', 'nothing is left in her hand', !(await town(g)).acting.some(a => a.who === 'bed' && a.clip === 'Watering'));
  });
  for (const c of ['bed', 'bedclose']) await play(c, async g => {
    let s = await town(g); check(c, 'the bed is found, and in bud', s.bed?.state === 'closed' && s.bed.flowers > 100, JSON.stringify(s.bed)); await shot(g, '00-in-bud');
    const blocked = await g.ev(ws => ws.map(w => { const bad = []; for (let i = 1; i < w.length; i++) for (let k = 0; k <= 1; k += .1) { const x = w[i - 1][0] + (w[i][0] - w[i - 1][0]) * k, z = w[i - 1][1] + (w[i][1] - w[i - 1][1]) * k; if (!window.__arcade.walkable(x, z)) bad.push([+x.toFixed(1), +z.toFixed(1)]); } return bad; }), [[[-1.62, -3], [-1.3, -1.9], [4.05, -1.8]], [[2.48, 4.34], [2.8, 3], [3.55, -.95], [7.3, -.95]]]); console.log('NOTE not walkable on her way, and on the child\'s (bodies stand at some)', JSON.stringify(blocked));
    check(c, 'she sets out by herself', await turn(g, 'make-bed')); check(c, 'within the first minute', (await town(g)).playT < 60, String((await town(g)).playT)); if (c === 'bedclose') await at(g, [2.6, 2.3, 2.2], [6.1, .7, -3.4]);
    for (let i = 0; i < 4; i++) { await g.wait(1000); await shot(g, `01-way-${i}`); } check(c, 'it opens', await g.until('opening', () => window.__vlTown.state.bed.state !== 'closed', 20000)); for (let i = 0; i < 9; i++) { await shot(g, `02-wave-${i}`); if (!logic) await g.wait(120); }
    s = await town(g); console.log('NOTE beside it', JSON.stringify(s.bed), JSON.stringify(s.acting)); check(c, 'all of it', await g.until('open', () => window.__vlTown.state.bed.state === 'open', 12000)); await g.wait(500); await shot(g, '03-open'); await g.wait(1500); await shot(g, '04-after');
    check(c, 'she and the child are back where they were', await g.until('home', () => !window.__vlTown.state.acting.some(a => ['bed', 'child'].includes(a.who)), 25000)); s = await town(g); check(c, 'at their places', Math.hypot(s.at.bed[0] + 1.62, s.at.bed[1] + 3) < .3 && Math.hypot(s.at.child[0] - 2.48, s.at.child[1] - 4.34) < .5, JSON.stringify([s.at.bed, s.at.child])); await shot(g, '05-home');
  });
  // the last seconds of the film (six stills, written over and over, two seconds apart), then the hand-over closely: is the bed seen in flower, and then not?
  await play('bedfilm', async g => {
    for (let i = 0; i < 10; i++) { await shot(g, `play-${i}`); await g.wait(200); } const s = await town(g); check('bedfilm', 'the bed is in bud after the film', s.bed?.state === 'closed', JSON.stringify(s.bed));
  }, { film: 1 }, async g => { for (let i = 0; i < 180 && await g.ev(() => window.__vlRun?.phase !== 'play'); i++) { await shot(g, `film-${i % 6}`); await g.wait(1500); } });
  await play('quiet', async g => {
    await g.until('something of their own', () => window.__vlTown.log.some(e => e.text), 40000); await g.wait(1200); await shot(g, '01-nothing-said'); let s = await town(g); check('quiet', 'they make things of their own', s.log.some(e => e.turn), JSON.stringify(s.log.map(e => e.turn ?? e.text))); await walk(g, .5, 4.7); await g.until('an ask', () => window.__vlTown.state.open, 60000); await g.wait(1200); await shot(g, '02-ask');
    const t0 = (await town(g)).playT; check('quiet', 'an ask nobody answers is let go', await g.until('let go', () => !window.__vlTown.state.open, 70000)); s = await town(g); check('quiet', 'after about forty seconds', s.playT - t0 > 30 && s.playT - t0 < 60, String((s.playT - t0).toFixed(1)));
    await answered(g, 'flower', 5000); await shot(g, '03-flower'); await answered(g, 'house', 5000); await shot(g, '04-house'); await walk(g, 4.3, -.6); await g.until('the two with the gardens', () => window.__vlTown.log.some(e => e.text === 'My roses argue.'), 60000); await g.wait(600); await shot(g, '05-garden'); one('quiet', await town(g));
  });
  await play('silence', async g => {
    await walk(g, .6, 4.7); await g.wait(9000); for (const w of ['funeral', 'floating coffin', 'slave', 'tiny mosque']) { const n = (await town(g)).log.length; await g.say(w); await g.wait(5000); if (w === 'funeral') await shot(g, '01-funeral'); const l0 = (await town(g)).log.slice(n), l = l0.slice(Math.max(0, l0.findIndex(e => e.made))); /* (from the word on: an ask may have come just before it) */ check('silence', `nobody answers "${w}"`, l.some(e => e.made) && l.every(e => !e.reply && !e.turn && !e.text), JSON.stringify(l)); }
    const l = await answered(g, 'flumph', 6000); check('silence', 'a word nobody has sorted: no line, no cheer', l.every(e => !e.said && !e.text), JSON.stringify(l)); await shot(g, '02-flumph');
  });
  await play('held', async g => {
    await walk(g, .6, 4.7); await g.ev(() => { window.__ct1.hush = true; }); const n = (await town(g)).log.length; await g.say('tiny castle'); await g.wait(3000); await g.say('fire'); await g.wait(6000); let l = (await town(g)).log.slice(n); check('held', 'answered with bodies only', l.some(e => e.reply) && !l.some(e => e.text || e.turn), JSON.stringify(l)); check('held', 'the gift waits', !(await town(g)).gift); await shot(g, '01-held');
    await g.ev(() => { window.__ct1.hush = false; }); await g.wait(1500); await g.say('tiny tower'); await g.wait(8000); const s = await town(g); check('held', 'and comes when she has gone', s.gift?.who === 'woman', JSON.stringify(s.gift));
  });
  await play('after', async g => {
    await walk(g, .6, 4.7); await g.say('tiny castle'); await g.wait(8000); await g.ev(() => window.__vlRun.come()); g.log('REMOTE he comes now');
    check('after', 'control returns', await g.until('free', () => window.__vlRun.phase === 'after', 120000)); const t0 = Date.now(); let s = await town(g); const H0 = s.hurt?.t ?? 0; check('after', 'the bodies are changed as control returns', s.acting.length > 12, String(s.acting.length)); for (const a of s.acting) console.log('   ', JSON.stringify(a));
    for (let i = 0; i < 10; i++) { await shot(g, `after-${String(i).padStart(2, '0')}`); await g.wait(850); }
    s = await town(g); check('after', 'ten seconds of his own before anybody speaks', s.log.filter(e => e.hurt !== undefined).every(e => e.hurt - H0 >= 10), `${((Date.now() - t0) / 1000).toFixed(0)} s of them; ${JSON.stringify(s.log.filter(e => e.hurt !== undefined))}`); { const left = await g.ev(() => window.__vlTown.state.acting.filter(a => !a.seat && (a.clip ?? null) !== a.want[0] && !(a.want[0] === null && a.clip === 'Idle'))); check('after', 'nobody is still in the morning’s clip', !left.length, JSON.stringify(left)); } check('after', 'she still has it', s.gift?.who === 'woman', JSON.stringify(s.gift));
    await walk(g, 1.6, 5.2); await g.wait(1000); check('after', 'the child asks, once', await g.until('the child', () => window.__vlTown.log.some(e => e.text === 'Is it still morning?'), 40000)); await g.wait(500); await shot(g, 'child'); await walk(g, 2.3, 5.4); await g.until('the rider', () => window.__vlTown.log.some(e => /So it came/.test(e.text ?? '')), 30000); await g.wait(500); await shot(g, 'rider');
    await walk(g, .6, 4.6); await g.wait(800); await shot(g, 'baker'); await walk(g, -2.6, 3.4); await g.wait(800); await shot(g, 'west'); await walk(g, -2.3, -.2); await g.wait(800); await shot(g, 'bed-stall'); s = await town(g); { const said = s.log.filter(e => e.hurt !== undefined).map(e => e.text), other = await g.ev(() => window.__vlTrace?.last?.(60)?.filter(e => /bark|say|voice/i.test(e.kind)).map(e => e.what) ?? []); check('after', 'each line once, and two in the minute at the most', new Set(said).size === said.length && said.length <= 2, JSON.stringify(said)); console.log('NOTE voices traced in the last minute', JSON.stringify(other).slice(0, 700)); } console.log('   ', JSON.stringify(s.acting));
  });
} finally { back(); const bad = T.filter(t => !t[2]); console.log(`${T.length} asked, ${T.length - bad.length} held${bad.length ? '; not: ' + bad.map(b => b[0] + ': ' + b[1]).join(' | ') : ''}`); }
