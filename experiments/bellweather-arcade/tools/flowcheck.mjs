// Whole-game flow check: plays "The First Words" start to finish through the
// game's own debug hooks and checks what must stay true after every build.
// It is a regression net, not a play-test: feel, timing and fun still need a
// person in a real browser.
//
//   node tools/flowcheck.mjs [--input mouse|touch|keyboard] [--base http://localhost:8765] [--out flowcheck] [--only title,meet,...]
// --input plays as a phone (taps, thumb stick) or a laptop (E, Space, number keys, WASD);
// tools/playthrough.mjs runs both and puts the screenshots side by side.
//
// Writes <out>/report.json, <out>/report.md and screenshots. Exit code 1 when a
// check fails. Segments: title, meet (Mira + attack), spark, skiff (catch game),
// flight, isle (satchel, notes, gate), relay, loom (Stop 2), chime (Stop 3), warm (the sky flown again after Stop 3), resume (save + Continue), menu (tabs, jumping between ways in), finds (stray sparks off the path), views.
import { harness, arg } from './harness.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const h = await harness({ title: 'Flow check', outDefault: 'flowcheck', tool: 'flowcheck', lane: 'flow' });
const { page, check, press, open, shot, card, act, pose, save, goal, beat, learning, waitFor, segment } = h;
const zip = h.player;
// the built game's own modules, for proofs from data (task B2: the flights' fans)
const built = rel => import(pathToFileURL(path.resolve(arg('root', 'out'), rel)).href);
const FAN = await (async () => { try { return { kit: await built('src/kit/fan-gates.js'), data: await built('src/worlds/first-words-flight.js'), warm: (await built('src/worlds/stop3-chime.js')).WARMTH_T }; } catch (e) { return { err: e.message }; } })();
// the gates of a fork as the game drew them, against the engine's own fan after the same words (at that warmth)
const sameFan = (spec, fork) => { const e = FAN.kit.fanEngine(spec), want = e.fan(fork.said.map(w => w.toLowerCase()), fork.heat ?? 1), got = [...fork.gates].sort((a, b) => a.rank - b.rank);
  return want.length === got.length && want.every((g, i) => g.word === got[i].word && Math.abs(g.p - got[i].p) < .002); };
// (likelier is wider; as likely, as wide)
const widthsByChance = gates => gates.every(a => gates.every(b => a.p > b.p + .005 ? a.r > b.r : Math.abs(a.p - b.p) <= .005 ? Math.abs(a.r - b.r) < .05 : true));
// Mira's lanterns (task F, worlds/first-words-marks.ts): one on each isle, on the way from the landing to the stop's
// machine. Zip is posed short of it on the side he came from and walks the last metre; her line must play out of it
// (her bubble, its text) and Zip answer in a thought.
const markCheck = async (id, re, reply) => {
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
  const m = await page.evaluate(id => window.__vlMarks?.list.find(x => x.id === id) ?? null, id);
  check(`Mira's lantern lies on the ${id} isle, lit, not yet heard`, !!m && m.shown && !m.heard, JSON.stringify(m));
  if (!m) return;
  const z = await zip(), dx = m.at[0] - z[0], dz = m.at[2] - z[2], L = Math.hypot(dx, dz) || 1, yaw = Math.atan2(-dx, -dz);
  await pose(m.at[0] - dx / L * 2.6, m.at[2] - dz / L * 2.6, yaw); await sim(.5);
  check(`…and is not heard from 2.6 m`, !(await page.evaluate(id => window.__vlMarks.list.find(x => x.id === id).heard, id)), '');
  await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y), [m.at[0] - dx / L * 1.3, m.at[2] - dz / L * 1.3, yaw]);
  const said = async () => (await page.locator('.speech.bark:not([hidden])').allInnerTexts()).join(' | ');
  const heard = await waitFor(async () => { await sim(.25); return re.test(await said()); }, 15000, 200);
  check(`reaching Mira's lantern on the ${id} isle plays her line from it`, heard && /mira/i.test(await said()), await said());
  await shot('mark-' + id);
  const answered = await waitFor(async () => { await sim(.5); return (await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => reply.test(x ?? '')); }, 30000, 300);
  check(`…and Zip answers it in a thought`, answered, JSON.stringify(await page.evaluate(() => window.__vlGuide.thoughtState.shown.slice(-2))));
};

// what the way thread spells, from the goal line (worlds/first-words-way.ts; run 44: "those letters keep following me
// around on the ground… I never figured out"). No browser.
await segment('way', async () => {
  const root = process.argv.includes('--root') ? process.argv[process.argv.indexOf('--root') + 1] : 'out';
  const { wayWord } = await import((await import('node:url')).pathToFileURL((await import('node:path')).resolve(root, 'src/worlds/first-words-way.js')).href);
  for (const [g, w] of [['Take the satchel by the landing', 'satchel'], ['Hang the lantern on the skiff', 'skiff'], ['Catch “the” (2 of 3)', 'the'], ['Board the skiff to Loom Isle', 'skiff'], ['Take your notes to the gate', 'gate'], ['Get your voice back', null],
    // a word in hand, said at a place: the thread spells the place (run 46: "nothing showed me where that was")
    ['Say “bloom” at the bare bed', 'bed'], ['Say “kite” at the outlook wind', 'outlook'], ['Say “lantern” at the skiff\'s hook', 'hook']])
    check(`the way thread under "${g}" spells ${w ?? 'nothing (plain letters)'}`, wayWord(g) === w, String(wayWord(g)));
});

// Task O2 (blind run 46): a page-side sampler for the opening and the skiff. Zip's thought bubbles never sit in the
// middle third of the view; each say spot shows a marker with the way thread ending at it once its word is in hand;
// Mira's game is offered with her unfinished sentence over her
const o2Start = () => page.evaluate(() => {
  window.__fcO2 = { thoughts: 0, mid: [], marks: {}, mira: [] }; clearInterval(window.__fcO2T);
  const vis = e => !!e && !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  window.__fcO2T = setInterval(() => {
    const S = window.__fcO2, th = document.querySelector('.thought'), W = innerWidth, H = innerHeight;
    if (vis(th) && !th.classList.contains('warden')) { S.thoughts++; const r = th.getBoundingClientRect();
      if (r.right > W / 3 + 1 && r.left < W * 2 / 3 - 1 && r.bottom > H / 3 + 1 && r.top < H * 2 / 3 - 1) S.mid.push(`"${th.textContent.slice(0, 30)}" at ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
    const d = window.__vlStory?.debug; if (!d || d.beat !== 'meet') return;
    for (const m of d.markers ?? []) {
      if (!d.morning.carried.includes(m.word) || d.morning.said.includes(m.word) || window.__vlStory.frozen) continue;
      const e = S.marks[m.word] ??= { n: 0, lit: 0, ends: [], words: [] }; e.n++; if (m.on && m.level > .5) e.lit++;
      const b = window.__vlGuide.beaconAt, w = window.__vlWay?.(); if (b) e.ends.push(+Math.hypot(b.x - m.stand[0], b.z - m.stand[1]).toFixed(2)); if (w?.word && !e.words.includes(w.word)) e.words.push(w.word);
    }
    const a = [...document.querySelectorAll('.context-act')].find(vis);
    if (a && /Finish/.test(a.textContent) && S.mira.length < 20) S.mira.push({ act: a.textContent.trim(), says: [...document.querySelectorAll('.speech')].filter(vis).map(e => e.textContent.trim()) });
  }, 100);
});
const o2Stop = () => page.evaluate(() => { clearInterval(window.__fcO2T); return window.__fcO2; });

// how the player moves, per device: a thumb stick on a phone (light tilt walks, full tilt jogs),
// WASD on a laptop (Shift walks). Runs with --input touch or keyboard.
await segment('controls', async () => {
  if (h.INPUT === 'mouse') return;
  await h.fresh('&title=0&story=0'); await page.waitForTimeout(1500);
  const want = h.INPUT === 'touch' ? 'touch' : 'desktop', mode = await page.evaluate(() => document.documentElement.dataset.input);
  check(`the game knows it is held as "${want}"`, mode === want, mode);
  const dist = async move => { const a = await zip(); await move(); const b = await zip(); return Math.hypot(b[0] - a[0], b[2] - a[2]); };
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
  if (h.INPUT === 'touch') {
    check('no arrow buttons on a phone', !(await page.locator('#controls .pad').isVisible()));
    check('the thumb stick rests faintly in the lower left', await page.locator('.stick-base').isVisible());
    const run = await dist(() => h.stick([0, -1], 1.5)), walk = await dist(() => h.stick([0, -1], 1.5, 22));
    check('full tilt jogs', run > 3, run.toFixed(2) + ' m in 1.5 s');
    check('a light tilt walks, slower', walk > .3 && walk < run * .7, `${walk.toFixed(2)} m vs ${run.toFixed(2)} m`);
    const side = await dist(() => h.stick([1, 0], 1));
    check('the stick steers sideways too', side > 1.5, side.toFixed(2));
    await shot('stick');
  } else {
    check('no thumb stick on a laptop', !(await page.locator('.stick-zone').isVisible()));
    const hold = async (keys, sec) => { for (const k of keys) await page.keyboard.down(k); await sim(sec); for (const k of [...keys].reverse()) await page.keyboard.up(k); };
    const run = await dist(() => hold(['KeyW'], 1.5)), walk = await dist(() => hold(['Shift', 'KeyW'], 1.5));
    check('W jogs', run > 3, run.toFixed(2) + ' m in 1.5 s');
    check('Shift+W walks, slower', walk > .3 && walk < run * .7, `${walk.toFixed(2)} m vs ${run.toFixed(2)} m`);
    const side = await dist(() => hold(['KeyD'], 1));
    check('D steps sideways', side > 1.5, side.toFixed(2));
    await page.keyboard.press('e'); await page.waitForTimeout(300);
    check('E with nothing to act on does nothing harmful', !(await page.locator('.story-card:not([hidden])').count()));
    await shot('keyboard');
  }
});

await segment('title', async () => {
  await h.fresh();
  check('title screen shows', await page.locator('.title-screen').isVisible());
  // the title is the world (14 Nov): it sits over the live morning, the Warden's engine far off in the shot
  check('the lab menu offers "Start training run"', await page.locator('.title-menu .primary', { hasText: 'Start training run' }).isVisible());
  { const v = await page.evaluate(() => { const S = window.__vlSpire, C = window.__vlDebug.camera; if (!S) return { on: false }; const p = S.group.position.clone(); p.y += 200; const q = p.clone().project(C); return { on: q.z < 1 && Math.abs(q.x) < .95 && Math.abs(q.y) < .95, x: +q.x.toFixed(2), y: +q.y.toFixed(2) }; });
    check('the title holds the live morning with the Warden\'s engine on the horizon in frame', v.on, JSON.stringify(v)); }
  await shot('menu');
  await press(page.locator('.title-menu .primary'));
  check('the tap opens Zip\'s eye on the morning (the wake)', await waitFor(() => page.evaluate(() => (window.__vlStory?.debug?.opening ?? -1) >= 0 || (window.__vlStory?.debug?.morning?.carried ?? null) !== null && !window.__vlStory.frozen), 20000));
  check('no narration and no lab log in the opening', !(await page.locator('.sim-log:not([hidden]), .narration:not([hidden])').count()));
});

await segment('meet', async () => {
  if ((await beat()) !== 'meet') { await page.evaluate(() => localStorage.clear()); await open('&title=0'); }
  await shot('wake'); await h.skipOpening();
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s), M = () => page.evaluate(() => window.__vlStory.debug);
  // the rule first (R-story A): within seconds of waking, the baker in front of him says her word and it is a loaf, live
  { let d = await M(); for (let k = 0; k < 24 && !d.made.some(m => m.by === 'Baker'); k++) { await sim(.25); d = await M(); }
    const m = d.made.find(m => m.by === 'Baker'); check('the rule first: within 6 s of waking a neighbour\'s word is a thing in front of Zip, no cutscene', !!m && m.t - d.morning.wake <= 6 && !(await page.evaluate(() => window.__arcade.snapshot().shot)), JSON.stringify({ made: d.made, wake: d.morning.wake }));
    await shot('bread'); }
  check('goal: catch the first word, by name', /Catch “bloom”/.test(await goal() ?? ''), await goal());
  // the first floating word is beside Zip where the camera sees it, not behind his head (run 46, the supervisor on the RTX)
  { let w = null; for (let k = 0; k < 16 && !w; k++) { w = await page.evaluate(() => { const o = window.__vlStory.debug.morning.offer; if (!o) return null; const z = window.__arcade.snapshot().position, C = window.__vlDebug.camera, V = C.position.constructor;
      const p = new V(z[0], z[1] + 1.25, z[2]).project(C), hx = (p.x + 1) / 2 * innerWidth, hy = (1 - p.y) / 2 * innerHeight; return { word: o, head: [Math.round(hx), Math.round(hy)], dx: Math.round(o[0] - hx), dy: Math.round(o[1] - hy), w: innerWidth }; }); if (!w) await sim(.25); }
    check('the first floating word shows beside Zip, clear of his head (not behind it)', !!w && Math.abs(w.dx) >= .06 * w.w, JSON.stringify(w));
    await shot('first-word'); }
  await o2Start();
  // run 26: a fader's opacity went NaN in the cold open and that banner never faded again
  { const bad = await page.evaluate(() => (window.__vlDebug.faders ?? []).filter(f => !Number.isFinite(f.o)).map(f => f.root.name || f.root.type)); check('every fader can still fade after the wake (no NaN opacity)', !bad.length, bad.join(', ') || 'all finite'); }
  check('no card at the bottom in the opening', !(await page.locator('.story-card:not([hidden])').count()));
  await page.evaluate(() => window.__arcade.simulate(4)); await shot('words-rise');
  // runs 39-41: the button offered "Absorb “kite”" while the goal named "shield" (and run 39 "didn't really know what
  // counted"): while the goal names words, the one button names only those
  await page.evaluate(() => { const seen = window.__fcOffers = { asked: 0, other: [] }; window.__fcOfferT = setInterval(() => { const g = window.__vlGuide?.goalText ?? '';
    if (!/Catch/.test(g)) return; const a = [...document.querySelectorAll('.context-act')].find(e => e.offsetParent && /Absorb/.test(e.textContent)); if (!a) return;
    const w = a.textContent.match(/“(.+?)”/)?.[1]; if (g.includes(`“${w}”`)) seen.asked++; else seen.other.push(`${w} (goal: ${g})`); }, 100); });
  const m = await h.catchMorning();
  { const d = await M(), first = d.made.find(x => x.by === 'zip');
    check('the first thing the player makes comes within 30 s of waking', !!first && first.t - d.morning.wake <= 30, JSON.stringify({ first, wake: d.morning.wake }));
    check('each word is said at its place and is real there: bloom (the bed), kite (the outlook wind), lantern (the hook)', ['bloom', 'kite'].every(w => d.made.some(x => x.by === 'zip' && x.word === w)) && d.lantern && ['bloom', 'kite', 'lantern'].every(w => d.morning.said.includes(w)), JSON.stringify({ said: d.morning.said, made: d.made.map(x => x.word + '/' + x.by) }));
    check('"Shield!" is set up: a child says it at Mira\'s petal splash and a dome pops; the word comes to Zip', d.made.some(x => x.by === 'Kid' && x.kind === 'dome') && d.morning.carried.includes('shield'), JSON.stringify({ splashed: d.morning.splashed, carried: d.morning.carried })); }
  // the payoff lands at once (run 46: "I did not see much happen when I said bloom at first"): within 0.5 s of each say
  // something bursts at its place, in the shot
  { const d = await M(); for (const w of ['bloom', 'kite', 'lantern']) { const e = d.says.find(x => x.word === w);
      check(`saying "${w}": its payoff bursts at the place within 0.5 s, framed in the shot`, !!e && e.payoff >= 0 && e.payoff <= .5 && e.onScreen === true, JSON.stringify(e ?? d.says)); } }
  { const o = await page.evaluate(() => window.__fcO2.marks), want = { bloom: 'bed', kite: 'outlook', lantern: 'hook' };
    for (const w of ['bloom', 'kite']) { const e = o[w];   // (the lantern is caught by the hook itself: its offer comes at once)
      check(`once "${w}" is in hand its place shows a marker and the way thread ends there spelling "${want[w]}"`, !!e && e.lit >= e.n * .7 && e.ends.length > 0 && Math.min(...e.ends) <= 1.6 && e.words.includes(want[w]), JSON.stringify(e && { ...e, ends: e.ends.slice(-4) })); }
    const e = o.lantern; check('once "lantern" is in hand the hook glints', !e || e.lit >= e.n * .7, JSON.stringify(e)); }
  { const o = await page.evaluate(() => { clearInterval(window.__fcOfferT); return window.__fcOffers; }); check('while the goal names words to catch, the button offers only those', !o.other.length, o.other.length ? o.other.slice(0, 3).join('; ') : `${o.asked} looks, all named in the goal`); }
  check('caught the morning\'s words from the wind (bloom, kite, lantern; not "the" or "Blossom": those are Mira\'s to give)', m.done && ['bloom', 'kite', 'lantern'].every(w => m.carried.includes(w)) && !m.carried.includes('the') && !m.carried.includes('Blossom'), JSON.stringify(m));
  // no dead air after the lantern (R-story D, run 45: "right after the brain popped up I just waited around")
  // (the first coil lights in a short film as the lantern hangs; her game is the goal the moment it ends)
  { let k = 0; for (; k < 40 && await page.evaluate(() => window.__vlStory.frozen); k++) await sim(.25);
    check('the lantern hangs and Mira\'s game is the goal as soon as the coil\'s film ends', await page.evaluate(() => window.__vlStory.debug.lantern) && /Finish Mira/.test(await goal() ?? ''), `${await goal()} (film ${k * .25} s more)`); }
  check('saying "lantern" at the hook hangs it, and Mira\'s game follows', await h.hangLantern(), JSON.stringify(await page.evaluate(() => window.__vlStory.debug.sentence)));
  check('no toast names what just happened', !(await page.locator('.toast:not([hidden])', { hasText: 'calibrate' }).count()));
  // faces (1 Nov, kit/face-rig.ts): Mira's mouth moves with her voice (or a flap when it's silent), and she blinks
  { const f = await page.evaluate(async () => { let o; window.__vlDebug.scene.traverse(x => { if (x.name === 'Mira') o = x; }); let m; o?.traverse(b => { if (b.isSkinnedMesh) m = b; });
      if (!m?.morphTargetInfluences) return { faced: false }; const d = m.morphTargetDictionary; let open = 0, blink = 0;
      for (let i = 0; i < 130; i++) { window.__arcade.simulate(.08); await new Promise(r => setTimeout(r, 20)); open = Math.max(open, m.morphTargetInfluences[d.open]); blink = Math.max(blink, m.morphTargetInfluences[d.blink]); if (open > .1 && blink > .1) break; }
      return { faced: true, open: +open.toFixed(2), blink: +blink.toFixed(2) }; });
    check('Mira\'s face lives: her mouth moves while she barks (her game\'s first line, after the coil\'s film)', f.faced && f.open > .1, JSON.stringify(f)); }
  await shot('lantern');
  const r = await h.miraSentence();
  { const o = await o2Stop(), miraLines = o.mira.flatMap(x => x.says.filter(t => /^Mira/i.test(t)));
    check('Mira\'s game is offered with her unfinished sentence over her ("Skiff, fly to…"), no other line of hers', o.mira.length > 0 && o.mira.every(x => /Skiff, fly to/.test(x.act)) && miraLines.length > 0 && miraLines.every(t => /Skiff, fly to/.test(t)), JSON.stringify(o.mira.slice(0, 2)));
    check('Zip\'s thought bubbles stay out of the middle third of the view (the opening)', o.thoughts > 0 && !o.mid.length, `${o.thoughts} looks with a thought up; in the middle: ${o.mid.slice(0, 3).join('; ') || 'none'}`); }
  check('her sentence as she left it: the engine adds "the moon" and the skiff goes for the moon; "Blossom" was not in reach before', r.moon?.outcome === 'wrong-way' && /the|moon/.test(r.moon?.said ?? '') && r.moon?.blossomBefore === 0, JSON.stringify(r.moon));
  check('finished with "Blossom": the engine adds "Isle", the skiff points at the isle', r.isle?.outcome === 'awake' && /Isle/.test(r.isle?.said ?? ''), JSON.stringify(r.isle));
  // the Big Say (task G): the engine finished three words by itself ("the moon ."), then the isle on the first cast of its ring
  { const bs = await page.evaluate(() => window.__vlBigSay?.log ?? []);
    check('the Big Say fires on what the engine did: "Runaway Sentence!" for "the moon", then "Skywrite!" for the isle', bs.length === 2 && bs[0].id === 'runaway' && /moon/.test(bs[0].sentence) && bs[1].id === 'skywrite' && /Blossom/.test(bs[1].sentence), JSON.stringify(bs)); }
  check('Mira\'s game is not judged: no learning evidence, no stars', !(await learning()).some(e => e.activity === 'mira-sentence') && !(await page.locator('.star-row').isVisible()));
  check('attack cutscene starts', await h.until(async () => (await beat()) === 'attack', 30), await beat());
  // less waiting (run 46: "A bit too many cutscenes and waiting for a bus game"): the morning's films and shots, all told
  // (from the wake: the title's own leave, its two lab lines, is timed by Omeasure and is not the morning's)
  { const d = await M(), w = +(d.waited - (d.waitedBy.title ?? 0)).toFixed(1); check('the morning holds the player still for under 9 s in all after the wake (say shots, the lantern, the coil)', w < 9, `${w} s ${JSON.stringify(d.waitedBy)}`); }
  // the one action is a cast from the ring (it makes the dome), not a button that does nothing
  check('the attack offers a cast, not a button', await h.until(() => page.locator('.context-act[data-action="cast"]', { hasText: 'Cast' }).isVisible(), 20));
  check('the cast is the word "shield" (the child\'s word this morning)', /shield/.test(await page.locator('.context-act[data-action="cast"]').first().textContent() ?? ''), await page.locator('.context-act[data-action="cast"]').first().textContent());
  // the film holds for it (R-story C: missed in 4 of 4 runs in a ~4 s window): still on offer 6 s of game time later
  { const c0 = (await M()).cut; await sim(6); const d = await M();
    check('the film holds at the cast: "Cast “shield”" still on offer after 6 s of doing nothing', await page.locator('.context-act[data-action="cast"]').first().isVisible() && Math.abs(d.cut - c0) < .3, JSON.stringify({ cut0: c0, cut: d.cut, wait: d.shieldWait }));
    check('the Warden has a face: a lit figure in the ship\'s eye', d.face > .5, JSON.stringify({ face: d.face }));
    await shot('shield-hold'); }
  await act('Cast', 60000);
  await shot('attack');
  check('the cast makes the dome', await h.until(() => page.evaluate(() => { let d = false; window.__vlDebug.scene.traverse(o => { if (o.renderOrder === 9 && o.visible && o.isMesh) d = true; }); return d; }), 3));
  // the rest of the cutscene is long at software-rendered frame rates: use its Skip button
  await page.waitForTimeout(3000); await press(page.locator('.story-skip')); await page.waitForTimeout(800);
  check('spark beat after the attack', await h.waitBeat('spark', 30000), await beat());
  check('no card after the attack (the film says it)', !(await page.locator('.story-card:not([hidden])').count()));
  check('saved at checkpoint "spark"', await save() === 'spark', await save());
});

// no nagging (R-story D, run 44: "the voice kept nagging me… while I was just looking around"): looking around is not
// idling, and the nag never comes before 90 s of standing still
await segment('idle', async () => {
  await page.evaluate(() => localStorage.clear()); await open('&title=0'); await h.skipOpening();
  // away from the morning's words (Zip's thoughts wait under the one-button offer a word in reach puts up)
  const spot = await page.evaluate(() => [[-1.2, 9.6], [-4.5, 8.5], [2.5, 8.5], [6.5, 5.5], [-6.5, 2.5]].find(([x, z]) => window.__arcade.walkable(x, z)) ?? null);
  if (spot) await h.walkTo(spot, { near: .5, maxSecs: 15 });
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s), nagged = () => page.evaluate(() => (window.__vlPeal?.thoughts?.shown ?? []).some(x => /Hello\? Player|Like a good NPC/.test(x)));
  for (let s = 0; s < 100; s += 8) { await h.look(s % 16 ? -140 : 140); await sim(7.4); }
  check('looking around for 100 s (no walking) draws no idle nag', !(await nagged()));
  // then no input at all: seconds since the last look (7.4 already)
  let at = null; for (let s = 7.4; s < 110 && at === null; s += 1) { await sim(1); if (await nagged()) at = +(s + 1).toFixed(1); }
  check('standing still, the idle nag waits 90 s (and then comes)', at !== null && at >= 89, `${at} s (spot ${JSON.stringify(spot)})`);
});

await segment('spark', async () => {
  if (await beat() !== 'spark') { await page.evaluate(() => localStorage.clear()); await open('&title=0&beat=spark'); }
  // try to shout (14 Nov): the ring is empty and cracked, the cast comes out as static; only then does the spark run
  check('the first thing on offer is to call Mira', await h.until(() => page.locator('.context-act', { hasText: 'Call Mira' }).isVisible(), 10));
  await act('Call Mira'); await page.evaluate(() => window.__arcade.simulate(3));
  check('the shout is static, and then the spark is the goal', !(await page.evaluate(() => window.__vlStory.debug.shout)) && /voice/.test(await goal() ?? ''), await goal());
  for (let i = 0; i < 14 && await beat() === 'spark'; i++) {
    const d = await page.evaluate(() => window.__vlStory.debug.spark);
    await pose(d[0] + (i < 6 ? 1.6 : .25), d[2] + (i < 6 ? .6 : .25), Math.PI); await page.waitForTimeout(1500);
  }
  check('spark caught', await h.waitBeat('skiff', 10000), await beat());
  check('the catch is a moment (a directed shot on Zip), and it hands back', (await page.evaluate(() => window.__vlStory.debug.catchMoment)) === 1 && await h.until(() => page.evaluate(() => window.__vlStory.debug.catchT < 0 && !window.__arcade.snapshot().shot), 8), JSON.stringify(await page.evaluate(() => ({ n: window.__vlStory.debug.catchMoment, t: window.__vlStory.debug.catchT }))));
  check('saved at checkpoint "skiff"', await h.until(async () => await save() === 'skiff', 10), await save());
  check('goal: find the skiff\'s words', /skiff's words/.test(await goal() ?? ''), await goal());
});

await segment('sayings', async () => {
  // what the skiff's engine read is written on the town (task C, audit I1): each written saying stands where it can be
  // walked to from the bell garden before the engine is ever opened, and close up its lines can be read
  await h.fresh('&title=0&beat=skiff'); await page.waitForTimeout(2000);
  const S = await page.evaluate(() => window.__vlStations['wake-skiff'].spec.content.sayings);
  check('the engine\'s sayings are data with places', S?.schema === 'vibelearn.sayings.v1' && S.places.length >= 4, JSON.stringify(S?.places?.map(p => p.id)));
  check('the written sayings stand in the town', await page.evaluate(() => { const g = window.__vlDebug.scene.getObjectByName('sayings'); return !!g && g.visible && g.children.length; }) === S.places.filter(p => p.kind !== 'voice').length);
  for (const p of S.places.filter(p => p.kind !== 'voice')) {
    const f = [p.at[0] + Math.sin(p.yaw) * Math.max(1, (p.w ?? 1.2) * .9), p.at[2] + Math.cos(p.yaw) * Math.max(1, (p.w ?? 1.2) * .9)];
    await pose(-2, 2.3, Math.PI);   // from the bell garden (where the spark is caught), on foot
    const lines = S.lines.filter(l => l.place === p.id).map(l => l.line);
    const r = await h.walkTo(f, { near: .8, maxSecs: 60, until: () => page.evaluate(t => [...document.querySelectorAll('.world-label')].some(e => !e.hidden && e.textContent.includes(t)), lines[0]) });
    check(`"${p.id}" can be walked to from the bell garden, and its lines read close up`, r.ok && await page.evaluate(t => [...document.querySelectorAll('.world-label')].some(e => !e.hidden && t.every(x => e.textContent.includes(x))), lines), JSON.stringify(r));
    await shot('saying-' + p.id);
    // (task U, a blind critic: "the harbour log bubble stayed on screen for a dozen screens") read once, it goes, and
    // stays gone while Zip stands there
    if (p.id === 'harbour-log') { await page.evaluate(() => window.__arcade.simulate(9)); check('a sign\'s close-up copy goes once read, and stays gone while Zip stands there', !(await page.evaluate(t => [...document.querySelectorAll('.world-label')].some(e => !e.hidden && e.offsetParent !== null && e.textContent.includes(t)), lines[0]))); }
  }
  check('nothing to read while the engine or a card is open (the label is for walking)', await page.evaluate(() => !document.querySelector('.engine-mode')));
  await h.fresh('&title=0&beat=skiff'); await page.waitForTimeout(2000);   // the skiff segment starts fresh
});

await segment('skiff', async () => {
  // Echo & Engine on the next-word engine, climbing the ladder (13 Nov): absorb words from the world, load the
  // hologram engine, cast. The obvious try works partly; each partial outcome brings the next word into reach.
  if (await beat() !== 'skiff') { await open('&title=0&beat=skiff'); await page.waitForTimeout(2000); }
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
  const carried = () => page.evaluate(() => window.__vlStory.debug.carried);
  const last = () => page.evaluate(() => window.__vlEngine.last);
  const ready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
  const settle = async (max = 30) => { for (let s = 0; s < max && !(await ready()); s += .25) await sim(.25); return ready(); };
  check('goal asks for the skiff\'s words', /skiff's words \(0 of 2\)/.test(await goal() ?? ''), await goal());
  await o2Start();
  await pose(-4.0, -10.1, 0); await page.waitForTimeout(800);
  // words on the wind: near the outlook they lift off their speakers and drift to Zip
  await sim(4.5);   // (one word lifts off every 1.1 s: the last lands ~3.5 s in)
  check('near the outlook the words lift off their speakers and come to Zip', await page.evaluate(() => window.__vlStory.debug.wordsAt?.every(w => w.landed) ?? false), JSON.stringify(await page.evaluate(() => window.__vlStory.debug.wordsAt)));
  check('the first word is on offer in the world: a "Tap" prompt on it, or the one-button action when it is at hand', await waitFor(async () => (await page.evaluate(() => !!document.querySelector('.tap-prompt') && window.__vlGuide.overlay.has('prompt-absorb'))) || await page.locator('.context-act', { hasText: 'Absorb' }).isVisible(), 15000, 300));
  await shot('tap-prompt');
  // the ladder: only the obvious try's words (and the decoy) are out; "toward" is not in reach before the first cast
  check('only "rise" and "sink" drift in at first (the fix is never in reach before the try)', await page.evaluate(() => { const w = window.__vlStory.debug.wordsAt.map(x => x.word).sort().join(','); return w === 'rise,sink'; }), JSON.stringify(await page.evaluate(() => window.__vlStory.debug.wordsAt)));
  // "rise" first, leaving the decoy "sink" on the wind (it circles Zip wherever he goes): a tap on the word itself
  const tapWord = async w => { const xy = await page.evaluate(w => { const g = window.__vlStory.debug.wordsAt.find(x => x.word === w); if (!g?.at) return null; const C = window.__vlDebug.camera, v = new C.position.constructor(...g.at).project(C); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; }, w); if (xy) await page.touchscreen.tap(xy[0], xy[1]); return !!xy; };
  for (let i = 0, yaw = 0; i < 14 && !(await carried()).includes('rise'); i++) {
    if (await tapWord('rise')) { await sim(1.4); continue; }
    yaw += .7; await pose(-4.0, -10.1, yaw); await sim(.6);
  }
  check('absorbed "rise"', (await carried()).includes('rise'), JSON.stringify(await carried()));
  // and the plaque on the hull, which stays where it is
  for (const yaw of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { await pose(2.4, -10.3, yaw); await sim(.3); if (await page.locator('.context-act', { hasText: '“Skiff”' }).isVisible()) break; }
  await act('“Skiff”'); await sim(1.2);
  check('absorbed "Skiff"', (await carried()).includes('Skiff'), JSON.stringify(await carried()));
  check('goal: wake the skiff', /Wake the skiff/.test(await goal() ?? ''), await goal());
  // task U (run 47: "the 'Absorb sink' button sat there and the engine button didn't appear until it was absorbed"):
  // the engine never waits on an optional word. With the skiff's words in hand and "sink" still circling him at the
  // stone, the button is the engine's and "sink" wears its own "Tap" in the world; a tap on the word takes it
  await sim(1.5);
  const both = { clear: await page.evaluate(() => { const g = window.__vlStory.debug.wordsAt.find(x => x.word === 'sink'); const b = document.querySelector('.context-act')?.getBoundingClientRect(); if (!g?.at || !b) return null; const C = window.__vlDebug.camera, v = new C.position.constructor(...g.at).project(C), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; return !(x > b.left - 8 && x < b.right + 8 && y > b.top - 8 && y < b.bottom + 8); }),
    act: await page.locator('.context-act').getAttribute('data-label').catch(() => null), tap: await page.evaluate(() => window.__vlGuide.overlay.has('prompt-absorb') && !!document.querySelector('.tap-prompt')), sink: await page.evaluate(() => window.__vlStory.debug.wordsAt.some(w => w.word === 'sink')), carried: await carried() };
  check('at the stone with the skiff\'s words, the engine is offered at once while "sink" is still in reach, and "sink" keeps a "Tap" of its own, the button off the word', /engine/.test(both.act ?? '') && both.clear && both.tap && both.sink && !both.carried.includes('sink'), JSON.stringify(both));
  await shot('engine-and-word');
  for (let i = 0; i < 6 && !(await carried()).includes('sink'); i++) { if (!(await tapWord('sink'))) { await page.evaluate(() => window.__arcade.pose(2.4, -10.3, 3.14 * Math.random(), .2, 6, 0)); } await sim(1.4); }
  check('a tap on the word takes it, the engine still on offer', (await carried()).includes('sink') && /engine/.test(await page.locator('.context-act').getAttribute('data-label').catch(() => '') ?? ''), JSON.stringify({ carried: await carried(), act: await page.locator('.context-act').getAttribute('data-label').catch(() => null) }));
  await act('engine'); await page.waitForTimeout(800);
  check('hologram engine opens', await page.locator('.engine-tray').isVisible());
  const chip = w => page.locator('.holo-chip', { hasText: new RegExp('^' + w + '$') });
  // the decoy first: the skiff hears "sink"
  // the engine is drawn as a neural net (25 Oct): what a ring lights should depend on the whole ring
  const lit = () => page.evaluate(() => window.__vlNet.nodes.map(n => +n.want.toFixed(2)));
  await press(chip('sink')); await sim(.5); const sinkLit = await lit();
  // run 27: Zip's thoughts on seeing his net played later, mid-flight, with nothing lit on screen
  await sim(3.2); await shot('engine-thought');
  check('Zip\'s thought on seeing his engine shows while it is open', await waitFor(() => page.evaluate(() => { const t = document.querySelector('.thought'); return !!t && !t.hidden && /inside|coil/.test(t.textContent ?? ''); }), 8000, 300));
  check('the net shows some of itself dark (the rest of Zip\'s voice) when it opens', await page.evaluate(() => { const n = window.__vlNet; return n.awake > 0 && n.awake < .3 && n.nodes.some(x => !x.lit); }), await page.evaluate(() => window.__vlNet.awake));
  await press(page.locator('.holo-cast')); await sim(3);
  check('the hologram folds away while the skiff reacts (commit, then witness)', await waitFor(() => page.evaluate(() => window.__vlEngine.witnessing), 8000, 200));
  { const o = await o2Stop(); check('Zip\'s thought bubbles stay out of the middle third of the view (at the skiff, on foot and in his engine)', o.thoughts > 0 && !o.mid.length, `${o.thoughts} looks with a thought up; in the middle: ${o.mid.slice(0, 3).join('; ') || 'none'}`); }
  await settle();
  check('casting "sink" sinks the skiff', (await last())?.outcome === 'sinks' && await page.locator('.engine-prompt', { hasText: 'heard' }).isVisible(), JSON.stringify(await last()));
  await press(page.locator('button[data-act="clear"]'));
  // rung 2, the obvious try: it works partly
  for (const w of ['Skiff', 'rise']) await press(chip(w));
  await sim(.5); const ringLit = await lit(), moved = ringLit.filter((v, i) => Math.abs(v - sinkLit[i]) > .1).length;
  check('a different ring lights a different pattern in the net', moved >= 6, `${moved} nodes changed`);
  // the first cast can be called too (task G): its fan, and "…um?" (it won't be sure)
  check('before the first cast ("Skiff rise"), the fan asks for a call, with "it won\'t be sure" as one', await page.evaluate(() => window.__vlEngine.predicting && window.__vlEngine.fan.some(f => f.word === 'um')), JSON.stringify(await page.evaluate(() => window.__vlEngine.fan)));
  { const um = (await page.evaluate(() => window.__vlEngine.fan)).find(f => f.word === 'um'); if (um) { if (h.INPUT === 'touch') await page.touchscreen.tap(um.x, um.y); else await page.mouse.click(um.x, um.y); await sim(.4); } }
  check('calling "um" is logged as a right prediction, first try', (await learning()).some(e => e.decision === 'predict-next' && e.choice === 'um' && e.correct && e.first), JSON.stringify((await learning()).filter(e => e.decision === 'predict-next')));
  await shot('call-um');
  await press(page.locator('.holo-cast'));
  { let t = 0; for (; t < 4 && !(await page.evaluate(() => window.__vlEngine.threads)); t += .2) await sim(.2);
    const th = await page.evaluate(() => window.__vlEngine.threads);
    check('a called cast shows where its chances came from: threads from every guess to the harbour log ("read 1×" each)', th?.word === '*' && th.places.join() === 'harbour-log' && th.lines.length === 3 && th.count === 3, JSON.stringify(th));
    await shot('call-um-threads'); await sim(Math.max(.5, 4.5 - t)); }
  await shot('hangs'); await settle();
  // the Peal: a right call (not the favourite: double) rings it up once the outcome shows; it is not evidence
  check('calling the fizzle beat its favourite: "Wordquake!" (the Big Say)', await page.evaluate(() => (window.__vlBigSay?.log ?? []).some(b => b.id === 'wordquake' && b.sentence === 'Skiff rise')), JSON.stringify(await page.evaluate(() => window.__vlBigSay?.log)));
  check('the Peal rings up after the called cast (2 points: "Boop"), and writes no learning event', await waitFor(() => page.evaluate(() => window.__vlPeal?.points === 2 && window.__vlPeal.step === 1), 8000, 300) && !(await learning()).some(e => /peal/i.test(JSON.stringify(e))), JSON.stringify(await page.evaluate(() => window.__vlPeal && { p: window.__vlPeal.points, s: window.__vlPeal.step, log: window.__vlPeal.log })));
  check('"Skiff rise": nothing strong after "rise", so it says "um", and the skiff rises and hangs', JSON.stringify(await last()) === JSON.stringify({ ring: ['Skiff', 'rise'], said: 'um', outcome: 'rises-and-hangs' }), JSON.stringify(await last()));
  check('Zip says what he saw, and that wrong is free, once', await waitFor(() => page.evaluate(() => [...document.querySelectorAll('.thought')].some(t => /going anywhere|Wrong is free/.test(t.textContent ?? ''))), 10000, 300));
  // only now does "toward" come, on the wind across the court, while the engine is open
  check('after the partial outcome, "toward" comes on the wind and is offered', await h.until(() => page.locator('.context-act', { hasText: 'toward' }).isVisible(), 12));
  await act('toward'); await sim(1.4); await settle();
  check('absorbed "toward" with the engine open', (await carried()).includes('toward'), JSON.stringify(await carried()));
  // rung 3, the twist: predict, then cast
  await press(chip('toward')); await sim(.6);
  check('before the cast that ends in "toward", the fan asks for a call (no chances written)', await page.evaluate(() => window.__vlEngine.predicting) && await page.locator('.engine-prompt', { hasText: 'guess' }).isVisible());
  { const f = await page.evaluate(() => window.__vlEngine.fan); const hb = f.find(x => x.word === 'Bellweather')?.h, ho = f.filter(x => x.word !== 'Bellweather' && x.word !== 'um').map(x => x.h);
    check('having seen a cast\'s chances, the guesses are drawn sized by their chance (the favourite biggest)', hb > Math.max(...ho), JSON.stringify(f)); }
  await shot('predict');
  // a long-press on a guess draws the threads to the sayings that fed it, and is not a call
  { const bw = (await page.evaluate(() => window.__vlEngine.fan)).find(f => f.word === 'Bellweather'), before = (await learning()).length;
    await h.longPress(bw.x, bw.y); await page.waitForTimeout(200);
    const th = await page.evaluate(() => window.__vlEngine.threads);
    check('a long-press on "Bellweather" draws threads to the sayings that fed it: read 3×, the harbour log and the chant', th?.word === 'Bellweather' && th.count === 3 && th.places.sort().join() === 'chant,harbour-log' && th.lines.length === 3, JSON.stringify(th));
    check('the long-press was not a call', (await learning()).length === before && await page.evaluate(() => window.__vlEngine.predicting));
    check('the places a thread leads to light up in the town', await page.evaluate(() => { let n = 0; window.__vlDebug.scene.getObjectByName('sayings').traverse(o => { if (o.material?.opacity > .5 && o.material?.color?.getHexString() === 'ffd36b') n++; }); return n; }) === 2);
    await shot('threads'); }
  const fan = await page.evaluate(() => window.__vlEngine.fan), bl = fan.find(f => f.word === 'Blossom');
  if (bl) { if (h.INPUT === 'touch') await page.touchscreen.tap(bl.x, bl.y); else await page.mouse.click(bl.x, bl.y); await sim(.4); }
  check('a guess can be tapped in the fan, and is logged as a prediction', (await learning()).some(e => e.decision === 'predict-next' && e.choice === 'Blossom' && !e.correct && !e.first), JSON.stringify((await learning()).filter(e => e.decision === 'predict-next')));
  await press(page.locator('.holo-cast')); await sim(5); await shot('wrong-way'); await settle();
  check('left to finish after "toward", the engine says "Bellweather": the skiff heads home', (await last())?.said === 'Bellweather' && (await last())?.outcome === 'wrong-way', JSON.stringify(await last()));
  check('then "Blossom" comes into reach (Mira\'s ribbon) and is offered', await h.until(() => page.locator('.context-act', { hasText: 'Blossom' }).isVisible(), 12));
  await act('Blossom'); await sim(1.4); await settle();
  await press(chip('Blossom')); await press(page.locator('.holo-cast')); await sim(4.5); await settle();
  check('"Skiff rise toward Blossom": the engine says "Isle" by itself, and its loop is cracked', (await last())?.said === 'Isle' && await page.locator('.engine-prompt', { hasText: 'cracked' }).isVisible(), JSON.stringify(await last()));
  await shot('loop-broken');
  // a wrong first try: cast again from the same words
  await press(page.locator('.holo-cast')); await sim(4.5); await settle();
  check('same words in, same guess out', await page.locator('.engine-prompt', { hasText: 'again' }).isVisible());
  await press(chip('Isle')); await press(page.locator('.holo-cast')); await sim(14);
  check('stars after waking the skiff', await waitFor(() => page.locator('.star-row').isVisible(), 60000));
  check('waking the skiff wakes more of the net', await page.evaluate(() => window.__vlNet.awake >= .45), await page.evaluate(() => window.__vlNet.awake));
  await shot('stars');
  await h.stars();
  const ev = (await learning()).filter(e => e.activity === 'wake-skiff' && e.decision === 'next-input');
  check('loop choices logged', ev.length === 2 && ev[0].choice === 'original-only' && !ev[0].correct && ev[1].correct, JSON.stringify(ev.map(e => [e.choice, e.correct, e.first])));
  check('only the first loop choice counts as first try', ev.filter(e => e.first).length === 1, ev.map(e => e.first).join(','));
  check('the evidence names the rules that judged it (version 3)', (await learning()).filter(e => e.activity === 'wake-skiff').every(e => e.rules === 'first-words.wake-skiff.echo@3'));
  check('a wrong call held the Peal (still 2 after "Blossom")', await page.evaluate(() => window.__vlPeal?.points === 2), JSON.stringify(await page.evaluate(() => window.__vlPeal?.log)));
  await card('Board');
});

await segment('flight', async () => {
  // (task B2) every flight is the fan: from data, every sentence its gates allow ends by its last fork, and every word that
  // can be an odd gate has its side isle and quip, at each of the dial's warmths
  check('the flights\' fans load from the build', !FAN.err, FAN.err ?? '');
  if (!FAN.err) for (const [name, spec] of [['Blossom', FAN.data.BLOSSOM_FAN], ['Loom', FAN.data.LOOM_FAN], ['Chime', FAN.data.CHIME_FAN]]) {
    const runs = Object.entries(FAN.warm).map(([w, T]) => [w, FAN.kit.fanPaths(spec, T)]);
    check(`every path of the ${name} flight lands: each sentence ends by its last fork, each odd word has a detour (cold, warm, hot)`, runs.every(([, r]) => !r.issues.length && r.paths.every(p => p.ended)), runs.map(([w, r]) => `${w}: ${r.paths.length} paths${r.issues.length ? ', ' + r.issues.slice(0, 2).join('; ') : ''}`).join(' · '));
    check(`the ${name} flight's likely line is its longest (the lane is laid for it)`, runs[1][1].likely?.ranks.length === spec.forks, runs[1][1].likely?.words.join(' '));
  }
  if (await beat() !== 'fly') { await open('&title=0&beat=isle'); }
  check('flight running', await waitFor(async () => (await beat()) === 'fly', 30000), await beat());
  await page.evaluate(() => window.__arcade.hold(true));   // (the clock moves only as the test flies: its first fork is ~3 s out)
  await shot('flying');
  // Zip is nanites (2 Nov): he grows wings to fly (zip-rig.ts shift)
  { const f = await page.evaluate(async () => { window.__arcade.simulate(1); await new Promise(r => setTimeout(r, 300)); return window.__vlDebug.zipRig?.forms ?? null; });
    check('Zip grows wings while he flies', !f || f.wings > .5, JSON.stringify(f)); }
  // fly it as a player who reads the fan: the likeliest gate, except an odd one at the second fork
  const fly = await h.flyFan({ odd: [1], at: async f => { if (f.k === 0) await shot('first-fork'); } });
  const F0 = fly.forks[0];
  check('the first fork is two gates built from the engine\'s fan after the prompt', !FAN.err && !!F0 && F0.gates.length === 2 && sameFan(FAN.data.BLOSSOM_FAN, F0), JSON.stringify(F0?.gates.map(g => [g.word, g.p, g.r])));
  check('every fork\'s gates are the engine\'s fan after the words said, and wider the likelier', !FAN.err && fly.forks.length >= 3 && fly.forks.every(f => sameFan(FAN.data.BLOSSOM_FAN, f) && (f.gates.length < 2 || widthsByChance(f.gates))), fly.forks.map(f => f.gates.map(g => `${g.word} ${Math.round(g.p * 100)}% r${g.r}`).join('|')).join(' · '));
  check('the first flight\'s favourite is plain (two gates, the likeliest at least 3 in 4)', fly.forks.every(f => f.gates.length <= 2 && Math.max(...f.gates.map(g => g.p)) >= .75), fly.forks.map(f => Math.max(...f.gates.map(g => g.p)).toFixed(2)).join(' '));
  const st = fly.state;
  check('the odd gate was flown and the sentence still landed', fly.landed && st?.picks?.[1]?.rank > 0, JSON.stringify(st?.said));
  // (a sentence that ends with forks still ahead is followed by the next, from the same prompt)
  { const words = (st?.said ?? []).map(w => w === FAN.data.BLOSSOM_FAN.endLabel ? '.' : w.toLowerCase()), first = words.slice(0, words.indexOf('.') + 1).join(' ');
    check('the sentence flown is one the gates allow, ended', !FAN.err && !!first && FAN.kit.fanPaths(FAN.data.BLOSSOM_FAN).paths.some(p => p.words.join(' ') === first), (st?.said ?? []).join(' ')); }
  // (run 47: "spotted by drones 3 times when I barely had time to do anything") a light catches only a rider who has
  // had the stick for 3 s and that drone in view for 3 s
  check('no drone spotted the skiff without 3 s of control and 3 s in view', (st?.spots ?? []).every(x => x.control >= 3 && x.seen >= 3), JSON.stringify(st?.spots));
  check('lands on the Blossom Isle', await waitFor(() => page.locator('.star-row').isVisible(), 60000, 500));
  { const rows = await page.locator('.star-list li').allTextContents();
    check('the flight\'s stars are for reading the fan (the odd one found and come back), and drones only once they had a fair chance', rows.length === 3 && /odd one/.test(rows[1]) && /^★/.test(rows[1]) && (st.fair > 0 || /^★/.test(rows[2])), rows.join(' / ')); }
  await shot('flight-stars');
  await h.stars();
  check('saved at checkpoint "land"', await save() === 'land', await save());
});

await segment('isle', async () => {
  if (await beat() !== 'isle') { await open('&title=0&beat=land'); }
  await card('OK');
  check('island art dressed (kit loaded)', await waitFor(() => page.evaluate(() => !!window.__vlDebug.scene.getObjectByName('island-dressing:blossom-isle')), 60000));
  await shot('arrive');
  await markCheck('blossom', /hatch/, /Show-off/);
  // a tap on the satchel from across the landing walks Zip up to it and takes it (run 29: a tap on it did
  // nothing; 20 steps went on finding that you walk right up first)
  { const B = [2.3, 53.4], Z = [B[0] - 5, B[1] + 3], y = Math.atan2(-(B[0] - Z[0]), -(B[1] - Z[1]));
    await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 6, y); window.__arcade.simulate(1.5); }, [...Z, y]);
    const xy = await page.evaluate(([x, z]) => { const C = window.__vlDebug.camera, v = new C.position.constructor(x, .9, z).project(C); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, B);
    await page.touchscreen.tap(xy[0], xy[1]);
    const took = await waitFor(async () => { await page.evaluate(() => window.__arcade.simulate(.5)); return page.locator('.satchel-bar:not([hidden])').isVisible(); }, 15000, 300);
    check('a tap on the satchel from across the landing walks Zip there and takes it', took); }
  if (!(await page.locator('.satchel-bar:not([hidden])').isVisible())) { await pose(2.3, 52.6); await act('satchel'); }
  // (task U) what the satchel is for is Zip's thought in passing, not a card with "Got it"
  check('the satchel is explained in passing (no card to confirm)', !(await page.locator('.story-card:not([hidden])').isVisible()) && (await page.evaluate(() => [...window.__vlGuide.thoughtState.shown, window.__vlGuide.thoughtState.showing ?? '', ...window.__vlGuide.thoughtState.queue].join(' '))).includes('satchel for notes'), JSON.stringify(await page.evaluate(() => window.__vlGuide.thoughtState)));
  // take a note; if the press didn't take (seen once in ~5 laptop runs at software frame rates),
  // say what the prompt was (a real dropped press would be a bug) and press again
  const notes = () => page.locator('.satchel-bar .chip.rail').count();
  const take = async (x, z) => {
    await pose(x, z); const n = await notes(), before = await page.evaluate(() => { const a = document.querySelector('.context-act'); return `${a?.dataset.label} / ${a?.dataset.action} / hidden=${a?.hidden}`; });
    await act('Take'); await page.evaluate(() => window.__arcade.simulate(.5));
    if ((await notes()) === n) { check(`a press on "Take the note" at ${x},${z} took the note`, false, `prompt was: ${before}; retrying`, 'warn'); await act('Take'); }
  };
  // Mira's torn page + the old poster (the tempting pair: both say bell gardens): the Gate opens
  // onto the sky where the bridge was, then the seal comes back
  await take(-4.5, 52.2); await take(-2.4, 50.4);
  check('satchel holds two notes', (await page.locator('.satchel-bar .chip.rail').count()) === 2);
  await pose(0, 49.2); await act('Gate');
  await card('Old Bridge'); await card('going'); await page.waitForTimeout(1500);
  check('a stale note opens the Gate onto empty sky (the view shows in the arch)', await waitFor(() => page.evaluate(() => { const v = window.__vlDebug.scene.getObjectByName('gate-view'); return !!v?.visible && v.material.opacity > .8; }), 15000));
  check('the guess shows with the notes, marked once the Gate has gone where they say (run 19: "my picks all got the same reply")', await page.locator('.satchel-bar .guess.right', { hasText: 'Old Bridge' }).isVisible(), await page.locator('.satchel-bar').textContent());
  await shot('gate-stale');
  await card('Swap'); await page.waitForTimeout(1200);
  check('the view goes and the seal comes back after a swap', await waitFor(() => page.evaluate(() => !window.__vlDebug.scene.getObjectByName('gate-view')?.visible), 15000));
  // the way (keeper's notice) with the where (Mira's page) opens it
  // put the poster back from the satchel itself, wherever Zip stands (run 24 quit walking back to swap)
  await press(page.locator('.satchel-bar button[data-action="put.poster"]')); await page.waitForTimeout(400);
  check('a note in the satchel goes back to its board with a tap on it, from anywhere', (await notes()) === 1, `${await notes()} notes in the satchel`);
  await take(5.4, 53.4);
  await pose(0, 49.2); await act('Gate'); await card('Lotus');
  await card('Yes'); await page.waitForTimeout(1200);
  // the Peal: a right call before the outcome rings it up (blind runs 40 and 41: two right calls at the Gate, no rise seen)
  await page.evaluate(() => window.__arcade.simulate(3));
  const pealNow = await page.evaluate(() => ({ step: window.__vlPeal?.step, points: window.__vlPeal?.state?.points, log: window.__vlPeal ? null : 'no hook' }));
  check('the Peal rises on the right call at the Gate', (pealNow.points ?? 0) >= 1, JSON.stringify(pealNow));
  const gateEv = (await learning()).filter(e => e.activity === 'blossom-gate');
  check('gate: first tries kept apart (wrong pair first, right prediction first)', gateEv.some(e => e.decision === 'context-selection' && e.first && !e.correct) && gateEv.some(e => e.decision === 'destination-prediction' && e.first && e.correct), JSON.stringify(gateEv.map(e => [e.decision, e.first, e.correct])));
  await shot('gate-open');
  // new orders: the Warden's drone plants his sign in the open Gate; predicted the misconception's
  // way (where Mira really is), the Gate still opens where the note says
  await page.evaluate(() => window.__arcade.simulate(4));   // the drone's flight is in game time (slow frames without a GPU)
  const ordersAsk = await waitFor(() => page.locator('.story-card button[data-action="orders.gardens"]').isVisible(), 20000, 400);
  check('new orders: the Warden plants his sign and the Gate asks where it opens now', ordersAsk);
  if (ordersAsk) {
    await press(page.locator('.story-card button[data-action="orders.gardens"]'));
    check('…it opens onto the East Falls, as the planted note says (the view shows in the arch)', await waitFor(() => page.evaluate(() => { const v = window.__vlDebug.scene.getObjectByName('gate-view'); return !!v?.visible && v.material.opacity > .8; }), 15000));
    await shot('gate-orders');
    await press(page.locator('.story-card button[data-action="orders.pull"]'), { timeout: 20000 }); await card('OK'); await page.waitForTimeout(800);
    // the stars come after the Warden's orders (run 29: before them, "level complete… oh wait, not yet")
    // (task U: the Gate's last line carries on by itself, and the banner after it too: it was shown, or is up)
    check('gate stars, after the new orders', await waitFor(async () => await page.locator('.star-row').isVisible() || (await page.evaluate(() => window.__vlGuide.starred)).some(t => /Gate/i.test(t)), 15000, 300), JSON.stringify(await page.evaluate(() => window.__vlGuide.starred)));
    await h.stars();
    await page.evaluate(() => window.__arcade.simulate(4));
    check('Zip says what fed the Peal once the Gate stops talking (run 41: the line was dropped and nobody linked the bells to the calls)', await waitFor(() => page.evaluate(() => { window.__arcade.simulate(.5); return (window.__vlPeal?.thoughts?.shown ?? []).some(x => /keep score|before I said it/.test(x)); }), 30000, 300), await page.evaluate(() => 'shown: ' + JSON.stringify(window.__vlPeal?.thoughts?.shown)));
    const ord = (await learning()).filter(e => e.activity === 'blossom-gate' && e.decision === 'literal-prediction');
    check('the prediction is logged (wrong: "where Mira is")', ord.length === 1 && !ord[0].correct && ord[0].choice === 'gardens', JSON.stringify(ord));
  }
  check('saved at checkpoint "gate-open"', await save() === 'gate-open', await save());
  check('goal: call Mira', /Call Mira/.test(await goal() ?? ''), await goal());
});

await segment('relay', async () => {
  if (page.url() === 'about:blank') await open('');
  if (!/Call Mira/.test(await goal() ?? '')) { await h.seedSave('gate-open', ['wake-skiff', 'blossom-gate']); await open(''); await press(page.locator('.title-screen button', { hasText: 'Continue' })); await page.waitForTimeout(3500); }
  await pose(0, 43.4); await act('relay');
  check('relay console opens', await page.locator('.relay-console').isVisible());
  check('pinned notes readable on the console', await page.locator('.relay-notes').isVisible());
  await press(page.locator('.relay-tick[data-ch="3"]')); await press(page.locator('.relay-console button', { hasText: 'Call' })); await page.waitForTimeout(600);
  check('channel 3 is the Warden', /Warden/.test(await page.locator('.relay-read').textContent()));
  await press(page.locator('.relay-tick[data-ch="7"]')); await press(page.locator('.relay-console button', { hasText: 'Call' }));
  await page.locator('.relay-console .chip', { hasText: 'Channel' }).waitFor({ timeout: 20000 });
  check('the Warden\'s word is styled like the others (the player judges it by what it says)', await page.evaluate(() => { const c = [...document.querySelectorAll('.relay-console .rail-chips button.chip')]; return c.length === 4 && new Set(c.map(b => b.className + getComputedStyle(b).borderStyle + getComputedStyle(b).color)).size === 1; }));
  // every word, by reflex: the Warden's "Surrender." goes in too and comes back out
  for (const w of ['Channel', 'Surrender', 'Mira', "it's"]) await press(page.locator('.relay-console .chip', { hasText: w }));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(600);
  check('reading the Warden\'s word too sends it back out (the jam plays out)', /surrender/i.test(await page.locator('.relay-read').textContent()), await page.locator('.relay-read').textContent());
  // run 27: a wrong send cleared every pick; now they stay, so taking out the Warden's word is one tap
  check('a wrong send keeps the words picked', await page.locator('.relay-console .chip.picked').count() === 4, String(await page.locator('.relay-console .chip.picked').count()));
  await press(page.locator('.relay-console .chip', { hasText: 'Surrender' }));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(600);
  // run 23: "I never saw what word the relay put in the … slot"; and the Warden's word looks like the others
  check('the relay makes its next word into the gap before Mira answers', await page.locator('.relay-console .chip.made', { hasText: 'Zip' }).isVisible().catch(() => false), await page.locator('.relay-read').textContent().catch(() => ''));
  // (task U) the made word is read, then it goes on to Mira by itself; its button goes sooner
  { const l = page.locator('.relay-console button', { hasText: 'Hear Mira' }); check('"Hear Mira" goes on by itself (a draining button)', await l.evaluate(b => b.classList.contains('go-on'), null, { timeout: 3000 }).catch(() => false)); if (await l.isVisible().catch(() => false)) await press(l).catch(() => {}); }
  await card('coming'); await page.waitForTimeout(1200);
  check('relay stars', await waitFor(async () => await page.locator('.star-row').isVisible() || (await page.evaluate(() => window.__vlGuide.starred)).some(t => /Mira heard/.test(t)), 15000, 300), JSON.stringify(await page.evaluate(() => window.__vlGuide.starred)));
  await shot('relay-stars');
  await h.stars();
  check('Stop 2 begins: board the skiff to Loom Isle', /Board the skiff to Loom Isle/.test(await goal() ?? ''), await goal());
  const ev = (await learning()).filter(e => e.activity === 'relay-contact');
  check('relay choices logged with first-try flags', ev.length >= 2 && ev[0].first === true, JSON.stringify(ev.map(e => [e.decision, e.choice, e.first])));
});

await segment('loom', async () => {
  // Stop 2, built from data: board the skiff, land on Loom Isle, free Tavi at the Word Loom
  if (!/Board the skiff/.test(await goal() ?? '')) { await open('&title=0&beat=to-loom'); await page.waitForTimeout(2500); }
  await pose(-3.6, 55.2); await act('Board');   // walkable ground beside the mooring
  // (task U: no "Onward" card: boarding is the one tap, and Zip says where in passing)
  check('boarding is one tap: no card to confirm it', !(await page.locator('.story-card:not([hidden])').isVisible()), await page.locator('.story-card').innerText().catch(() => ''));
  await waitFor(() => page.evaluate(() => !!window.__vlFlight?.active), 15000, 100); await page.evaluate(() => window.__arcade.hold(true));   // (task B2: the first fork is ~3 s out)
  // run 27: the hop was a cut; now it is flown (a short lane, no drones), hands off it still lands
  check('the hop to Loom Isle is flown', await page.evaluate(() => !!window.__vlFlight?.active), '');
  // (task B2) the hop is the fan too, now three gates a fork; steered through the likeliest each time
  await page.evaluate(() => window.__arcade.hold(true));
  const hop = await h.flyFan({ at: async f => { if (f.k === 1) await shot('loom-hop'); } });
  check('the hop to Loom Isle forks three ways, its gates the engine\'s fan, wider the likelier', !FAN.err && hop.forks.length >= 3 && hop.forks.some(f => f.gates.length === 3) && hop.forks.every(f => sameFan(FAN.data.LOOM_FAN, f) && widthsByChance(f.gates)), hop.forks.map(f => f.gates.map(g => `${g.word} ${Math.round(g.p * 100)}%`).join('|')).join(' · '));
  check('the hop ends on Loom Isle, the likely line said', hop.landed && hop.state?.picks?.every(p => p.rank === 0), (hop.state?.said ?? []).join(' '));
  await page.waitForTimeout(1000);
  check('lands on Loom Isle', /Loom Isle/.test(await page.locator('#place').textContent()), await page.locator('#place').textContent());
  check('saved at checkpoint "loom"', (await save()) === 'loom', await save());
  const p = await zip(); check('stands on the raised island (ground lifted)', p[1] > 4.9 && p[1] < 5.5, p[1]);
  check('goal: find out why the loom is jammed', /loom is jammed/.test(await goal() ?? ''), await goal());
  await markCheck('loom', /talk/, /best friend/);
  await pose(-34, 97.6);
  // (task U, run 47: "a lot of reading"): Tavi's lines are said in passing, the first as Zip comes up to the loom
  check('Tavi calls out as Zip comes up, in passing (no card)', await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Tavi: .*jammed my loom/.test(x)), 8000, 200) && !(await page.locator('.story-card:not([hidden])').isVisible()), JSON.stringify(await page.evaluate(() => window.__vlGuide.barked.slice(-3))));
  await shot('loom-tavi');
  await act('Word Loom');
  check('loom console opens at once (no card before it)', await page.locator('.loom-console').isVisible() && !(await page.locator('.story-card:not([hidden])').isVisible()));
  check('…and Tavi says what it reads in passing: pieces, six slots', await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Tavi: .*pieces, not words/.test(x)), 6000, 200), await page.evaluate(() => window.__vlGuide.barkOf('Tavi')));
  check('the next piece to lift pulses; no sentence tells how (the rail counts)', (await page.locator('.loom-console .chip.next').count()) === 1 && !(await page.locator('.loom-console p').count()) && /0 of 6/.test(await page.locator('.loom-console .loom-count').innerText()), await page.locator('.loom-console').innerText());
  await shot('loom-open');
  for (const w of ['Free', 'the', 'weaver']) { await press(page.locator('.loom-console .chip', { hasText: new RegExp('^' + w + '$') })); await page.waitForTimeout(300); }
  await page.locator('.loom-console .loom-letters.wound').waitFor({ timeout: 15000 });
  // (task U) the demo goes on to the jam by itself once watched; its button goes sooner
  check('the demo goes on by itself (a draining button, no "Got it")', await page.locator('.loom-console button.go-on').isVisible() && !(await page.locator('.loom-console button', { hasText: 'Got it' }).count()));
  // the spools (task C, I2): every piece the loom knows is on show, and a word on no spool is wound from them longest first
  const loomC = await page.evaluate(() => window.__vlStations['loom-fit'].spec.content);
  check('the loom\'s spools show the pieces it knows', (await page.locator('.loom-console .loom-spool').allInnerTexts()).join(' ') === loomC.vocab.join(' '), (await page.locator('.loom-console .loom-spool').allInnerTexts()).join(' '));
  check('the demo winds a word on no spool, longest piece first (its cut falls where the longest spool piece ends)', (await page.locator('.loom-letters.wound .loom-gap.missed').count()) === 1 && (await page.locator('.loom-spool.lit').allInnerTexts()).join('+') === loomC.demo.pieces[0].map(x => x.toLowerCase()).sort((a, b) => loomC.vocab.indexOf(a) - loomC.vocab.indexOf(b)).join('+'), (await page.locator('.loom-spool.lit').allInnerTexts()).join('+'));
  await shot('loom-rule');
  await page.locator('.loom-console .loom-gap[data-gap]').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(300);
  // mark the cuts between letters on the rail: every target at least 44 px, and the live count follows the marks
  { const boxes = await page.locator('.loom-console .loom-gap').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth]; }));
    check('every cut target on the rail is at least 44 px and on screen', boxes.length === loomC.jammed.text.split(' ').reduce((n, w) => n + w.length - 1, 0) && boxes.every(([w, hh, on]) => w >= 44 && hh >= 44 && on), JSON.stringify(boxes.filter(([w, hh, on]) => w < 44 || hh < 44 || !on).slice(0, 3)) + ` of ${boxes.length}`); }
  check('with no cuts marked, the button says one piece a word (predict.words)', (await page.locator('.loom-console button[data-act="cut"]').getAttribute('data-action')) === 'predict.words');
  // a tester's reasoning (runs 41-45): "Tavi is a name so it splits, enchanted is kinda rare": Ta|vi and enchant|ed
  await press(page.locator('.loom-gap[data-gap="1:2"]')); await press(page.locator('.loom-gap[data-gap="4:7"]')); await page.waitForTimeout(300);
  check('the marks show, and the count follows them (8 pieces)', (await page.locator('.loom-gap.on').count()) === 2 && /8 pieces/.test(await page.locator('.loom-count').innerText()), await page.locator('.loom-count').innerText());
  await shot('loom-marks');
  await press(page.locator('.loom-console button[data-act="cut"]')); await page.waitForTimeout(600);
  check('the loom cuts, and both sets of cuts show together: 2 shared, "en|" its own', (await page.locator('.loom-gap.both').count()) === 2 && (await page.locator('.loom-gap.missed').count()) === 1 && !(await page.locator('.loom-gap.extra').count()), JSON.stringify(await page.locator('.loom-gap').evaluateAll(els => els.map(e => e.className))));
  check('the loom shows the split and the overflow: 9 pieces, 6 slots', await page.locator('.loom-spill').isVisible() && /9 pieces/.test(await page.locator('.loom-console').innerText()) && (await page.locator('.loom-slot.full').count()) === 6, await page.locator('.loom-console .relay-read').first().innerText());
  check('the spools the pieces came from light up', (await page.locator('.loom-spool.lit').count()) === new Set(loomC.jammed.pieces.flat().map(x => x.toLowerCase())).size, await page.locator('.loom-spool.lit').count());
  check('the pieces with no slot fall off the end of the rail (chant, ed, loom)', (await page.locator('.loom-spill .loom-fell').allInnerTexts()).join(' ') === loomC.jammed.pieces.flat().slice(6).join(' '), (await page.locator('.loom-spill .loom-fell').allInnerTexts()).join(' '));
  await shot('loom-split');
  // (task U) the split goes on to the build by itself
  await page.locator('.loom-console .loom-tile').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(300);
  // build a call (run 29: "picking from 3 or 4 buttons"; now the player weaves their own): first the
  // tempting one, short in letters and long in pieces
  const tile = t => press(page.locator('.loom-console .loom-tile', { hasText: new RegExp('^' + t + '$') }));
  check('weave waits until the call has all three parts', await page.locator('.loom-console button[data-action="weave"]').isDisabled());
  await tile('Unhex'); await tile('Tavi'); await tile('from the loom'); await page.waitForTimeout(300);
  check('the call shows as whole words before it weaves (the split is the reveal)', (await page.locator('.loom-call-word').count()) === 3 && !(await page.locator('.loom-console .loom-piece').count()));
  await shot('loom-build');
  await press(page.locator('.loom-console button[data-action="weave"]'));
  await page.locator('.loom-verdict:not([hidden])').waitFor({ timeout: 15000 });
  check('woven, the short-in-letters call spills: 7 pieces, "Unhex" broke into parts', await page.locator('.loom-spill').isVisible() && /7 pieces/.test(await page.locator('.loom-verdict').innerText()) && /Unhex/.test(await page.locator('.loom-verdict').innerText()), await page.locator('.loom-verdict').innerText());
  await shot('loom-spill');
  // (task U) the spill goes back to the build by itself, the call kept
  await page.locator('.loom-console .loom-tile').first().waitFor({ timeout: 30000 }); await page.waitForTimeout(400);
  await tile('Free');   // swaps the verb, keeps the rest
  check('a new choice swaps that part and keeps the rest', /^Free Tavi from the loom$/.test((await page.locator('.loom-call-word').allInnerTexts()).join(' ')), (await page.locator('.loom-call-word').allInnerTexts()).join(' '));
  await press(page.locator('.loom-console button[data-action="weave"]'));
  await page.locator('.star-row').first().waitFor({ timeout: 20000 });
  check('loom stars', await page.locator('.star-row').first().isVisible());
  await shot('loom-stars');
  const ev = (await learning()).filter(e => e.activity === 'loom-fit');
  check('loom decisions logged, first tries kept apart', ev.length === 3 && ev[0].decision === 'predict-pieces' && ev[0].choice === 'other-cuts' && ev[0].first && !ev[0].correct && ev[1].first && !ev[1].correct && !ev[2].first && ev[2].correct, JSON.stringify(ev.map(e => [e.decision, e.choice, e.correct, e.first])));
  await h.stars();
  await card('What is it'); await card('Thanks');
  { const tv = await page.evaluate(() => { let p = null; window.__vlDebug.scene.traverse(x => { if (x.userData.person?.speaker === 'Tavi') p = x; }); return p ? { person: true, visible: p.parent?.visible, faced: !!p.userData.person.face } : { person: false }; });
    check('Tavi is a person from the body kit, with a living face', tv.person && tv.faced, JSON.stringify(tv)); }
  check('end of Stop 2 reached: Tavi free, the way on shown', await waitFor(async () => { await page.evaluate(() => window.__arcade.simulate(1)); return /Chime Isle/.test(await goal() ?? ''); }, 60000, 300), await goal());
});

await segment('chime', async () => {
  // Stop 3, sampling and warmth: board at Loom Isle's mooring, fly over, the chime tower
  if (!/Chime Isle/.test(await goal() ?? '')) { await open('&title=0&beat=to-chime'); await page.waitForTimeout(3000); }
  for (let i = 0; i < 40 && !(await page.evaluate(() => !!window.__vlGuide.beaconAt)); i++) await page.evaluate(() => window.__arcade.simulate(.5));
  const moor = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  // the nearest walkable spot to the mooring (the skiff sits at the isle's edge)
  const stand = await page.evaluate(([x, z]) => { let best = null, bd = 1e9; for (let r = .4; r <= 2.2; r += .3) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz) && r < bd) { bd = r; best = [px, pz]; } } return best; }, [moor[0], moor[2]]);
  check('the mooring can be reached on foot (a walkable spot within 2.2 m)', !!stand, JSON.stringify(moor));
  await pose(stand[0], stand[1]); await act('Board');
  check('boarding is one tap: no card to confirm it', !(await page.locator('.story-card:not([hidden])').isVisible()), await page.locator('.story-card').innerText().catch(() => ''));
  await waitFor(() => page.evaluate(() => !!window.__vlFlight?.active), 15000, 100); await page.evaluate(() => window.__arcade.hold(true));   // (task B2: the first fork is ~3 s out)
  check('the hop to Chime Isle is flown', await page.evaluate(() => !!window.__vlFlight?.active), '');
  // (task B2) four gates a fork now; the dimmest at the first fork
  await page.evaluate(() => window.__arcade.hold(true));
  const hop = await h.flyFan({ odd: [0], at: async f => { if (f.k === 1) await shot('chime-hop'); } });
  check('the hop to Chime Isle forks four ways, its gates the engine\'s fan, wider the likelier', !FAN.err && hop.forks.some(f => f.gates.length === 4) && hop.forks.every(f => sameFan(FAN.data.CHIME_FAN, f) && widthsByChance(f.gates)), hop.forks.map(f => f.gates.map(g => `${g.word} ${Math.round(g.p * 100)}%`).join('|')).join(' · '));
  check('an odd word at the first fork still lands (a detour, not a fail)', hop.landed && hop.state?.picks?.[0]?.rank > 0, (hop.state?.said ?? []).join(' '));
  await page.waitForTimeout(1500);
  check('lands on Chime Isle', /Chime Isle/.test(await page.locator('#place').textContent()), await page.locator('#place').textContent());
  check('saved at checkpoint "chime"', (await save()) === 'chime', await save());
  const p = await zip(); check('stands on the raised island (ground lifted)', p[1] > 8.9 && p[1] < 9.5, p[1]);
  check('goal: find out why the bells are silent', /bells are silent/.test(await goal() ?? ''), await goal());
  await shot('chime-arrive');
  await markCheck('chime', /tower/, /personal/);
  const tw = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  await pose(tw[0], tw[2] + 3.2);
  // (task U) Oriel's lines are said in passing, as Tavi's: no cards before the console
  check('Oriel calls out as Zip comes up, in passing (no card)', await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Oriel: .*songbook/.test(x)), 8000, 200) && !(await page.locator('.story-card:not([hidden])').isVisible()), JSON.stringify(await page.evaluate(() => window.__vlGuide.barked.slice(-3))));
  await act('chime tower');
  check('the chime console opens at once (no card before it), and Oriel says what the tower does in passing', await page.locator('.chime-console').isVisible() && await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Oriel: .*never said the same thing/.test(x)), 6000, 200), await page.evaluate(() => window.__vlGuide.barkOf('Oriel')));
  const C = t => page.locator('.chime-console button', { hasText: t });
  // (task U) a step that is only read goes on by itself (kit/go-on.ts): press its button if it is still up, else it has gone
  const onward = async t => { const l = C(t).first(); if (await l.isVisible().catch(() => false)) { check(`"${t}" is a step that goes on by itself (a draining button)`, await l.evaluate(b => b.classList.contains('go-on')).catch(() => true)); await press(l).catch(() => {}); } };
  // the console's spin runs on real timers (slow under a software renderer): wait until its next button is up, not a fixed time
  // (the console runs on the game clock since task H: under software GL a spin can take a minute of wall time)
  const settle = async (ms = 4500) => { await page.waitForTimeout(Math.min(ms, 1500)); for (let k = 0; k < 240 && !(await page.locator('.chime-console .story-choices button:not([disabled])').count()); k++) await page.waitForTimeout(500); await page.waitForTimeout(400); };
  check('the chime console opens with the guess fan', await page.locator('.chime-console .chime-guess').count() === 5, String(await page.locator('.chime-console .chime-guess').count()));
  await press(C('Cast')); await settle(); const w1 = await page.locator('.chime-ring .made').textContent();
  await press(C('Cast again')); await settle(); const w2 = await page.locator('.chime-ring .made').textContent();
  check('same words in, two different words out (sampling shown)', !!w1 && !!w2 && w1 !== w2, `${w1} / ${w2}`);
  await shot('chime-twice');
  await onward('Next');
  // the dial is found: it can be tried before the question (run 30)
  await press(C('Hot')); await page.waitForTimeout(700);
  check('the found dial can be tried: Hot flattens the fan, no question yet', /flattens/.test(await page.locator('.chime-console').innerText()) && await page.evaluate(() => Number(document.querySelector('.chime-guess[data-word="noon"] .chime-pc')?.textContent?.replace('%', '')) < 40) && !(await C('different word each time').count()), '');
  await press(C('Got it'));
  await press(C('different word each time')); await settle(7000);
  check('cold: five casts, the brightest every time', /five times out of five/.test(await page.locator('.chime-console').innerText()) && await page.evaluate(() => Number(document.querySelector('.chime-guess[data-word="noon"] .chime-pc')?.textContent?.replace('%', '')) >= 95));
  await shot('chime-cold');
  await onward('bell vault');
  check('the lock starts at warm (the dial has to be turned for it)', await page.locator('.chime-notch.warm.on').isVisible());
  await press(page.locator('.chime-console button[data-action="cast.lock"]')); await settle();
  check('warm at the exact lock: it lands off the brightest and the lock grinds', /grinds/.test(await page.locator('.chime-console').innerText()));
  await onward('Try again'); await press(C('Cold')); await page.waitForTimeout(900);
  await press(page.locator('.chime-console button[data-action="cast.lock"]')); await settle();
  check('cold at the lock: the vault opens', /vault swings open/.test(await page.locator('.chime-console').innerText()));
  await shot('chime-vault');
  await onward('To the bard');
  await press(page.locator('.chime-console button[data-action="cast.bard"]')); await settle();
  check('cold for the bard: the tired line, "Heard it!"', /Heard it/.test(await page.locator('.chime-console').innerText()));
  await onward('Try again'); await press(C('Warm')); await page.waitForTimeout(900);
  await press(page.locator('.chime-console button[data-action="cast.bard"]')); await settle();
  check('warm for the bard: the fresh line stays on screen (run 30 never saw it)', /Oriel sings/.test(await page.locator('.chime-console').innerText()), '');
  await onward('Bravo');
  await page.locator('.star-row').first().waitFor({ timeout: 30000 });
  check('chime stars', await page.locator('.star-row').first().isVisible());
  await shot('chime-stars');
  const ev = (await learning()).filter(e => e.activity === 'chime-warmth');
  check('chime decisions logged, first tries kept apart', ev.length === 5 && ev[0].decision === 'predict-cold' && !ev[0].correct && ev[0].first && ev[1].decision === 'warmth-for-exact' && ev[1].first && !ev[1].correct && !ev[2].first && ev[2].correct && ev[3].decision === 'warmth-for-fresh' && ev[3].first && !ev[3].correct && !ev[4].first && ev[4].correct, JSON.stringify(ev.map(e => [e.decision, e.choice, e.correct, e.first])));
  await h.stars();
  await card('What is it'); await card('Thanks');
  // the day has gone to dusk here: stars out, lamps lit, the Warden's engine at its brightest
  const mood = await page.evaluate(() => { const m = window.__vlMood?.state; return m ? { stars: m.stars, lamps: m.lamps, glow: m.farGlow } : null; });
  check('Chime Isle is at dusk (stars, lamps lit, the engine bright)', !!mood && mood.stars > .6 && mood.lamps > .6 && mood.glow > 2, JSON.stringify(mood));
  // the demo's end (task F): a beat, not a card. Mira's last lantern glows again and the goal leads Zip to it
  const sim = s => page.evaluate(s => window.__arcade.simulate(s), s), E = () => page.evaluate(() => { const e = window.__vlEnding; return { t: e.t, calling: e.calling, flight: e.flight, turn: e.turn, window: e.window, title: e.title, skip: e.skip, frozen: window.__vlStory.frozen }; });
  check('end of Stop 3: the last lantern calls, and the goal leads to it', await waitFor(async () => { await sim(.5); return /lantern is glowing/.test(await goal() ?? '') && (await E()).calling; }, 30000, 300), await goal());
  check('no "Stop 3 for now" card line any more', !/Stop 3 for now|More isles/.test((await goal() ?? '') + await page.locator('body').innerText()), await goal());
  const lant = await page.evaluate(() => window.__vlEnding.lantern), bea = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  check('the goal marker is on the lantern', !!bea && Math.hypot(bea[0] - lant[0], bea[2] - lant[2]) < .5, JSON.stringify([bea, lant]));
  await pose(lant[0] + 2.4, lant[2] + 1.2);
  check('the ending waits until Zip reaches the lantern', (await E()).t < 0, JSON.stringify(await E()));
  await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), [lant[0] + 1.2, lant[2] + .6]);
  check('reaching it starts the ending (a skip is offered)', await waitFor(async () => { await sim(.25); const e = await E(); return e.t >= 0 && e.skip && e.frozen; }, 10000, 200), JSON.stringify(await E()));
  // step it in game time; the parts in order, and frames of each
  const A = await page.evaluate(() => window.__vlEnding.at), seen = { flight: false, mira: false, turned: false, title: false, zip: false };
  const said = async () => (await page.locator('.speech.bark:not([hidden])').allInnerTexts()).join(' | ');
  let endT = 0, shots = [[A.release + 2.2, 'end-light'], [A.mira + 1, 'end-window'], [A.turn + 1.4, 'end-turn'], [A.zip + .8, 'end-title']];
  for (let i = 0; i < 160; i++) {
    const e = await E(); if (e.t < 0) break; endT = e.t;
    if (e.flight > .1 && e.flight < 1) seen.flight = true;
    if (/keep talking/i.test(await said())) seen.mira = true;
    if (e.turn > .99) seen.turned = true;
    if (e.title) seen.title = true;
    if ((await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => /personality/.test(x ?? ''))) seen.zip = true;
    if (shots.length && e.t >= shots[0][0]) { await shot(shots[0][1]); shots.shift(); }
    await sim(.25);
  }
  check('the last lantern\'s light streams off toward the Warden\'s tower', seen.flight, JSON.stringify(seen));
  check('Mira\'s voice comes back faint along it ("keep talking")', seen.mira, JSON.stringify(seen));
  check('the Warden\'s shape turns round in his window', seen.turned, JSON.stringify(seen));
  check('then the title "To be continued" and Zip\'s one quiet line', seen.title && seen.zip, JSON.stringify(seen));
  const after = await E();
  check(`the ending gives control back by itself (after ${endT.toFixed(1)} s of game time)`, after.t < 0 && !after.frozen && endT > 10 && endT < 30, JSON.stringify(after));
  { const a = await zip(); await h.stick([0, -1], 1.2); const b = await zip(); check('…and Zip walks again after it', Math.hypot(b[0] - a[0], b[2] - a[2]) > .8, JSON.stringify([a, b])); }
  check('the goal after: "To be continued", with the sparks found', /To be continued/.test(await goal() ?? ''), await goal());
  // a skip ends it at once and never holds input
  await page.evaluate(() => window.__vlStory.bench.ending()); await sim(1);
  check('the ending can be played again (bench) and offers a skip', (await E()).t >= 0 && await page.locator('.end-skip').isVisible(), JSON.stringify(await E()));
  await press(page.locator('.end-skip')); await page.waitForTimeout(300);
  check('a skip ends it at once: control back, no card to close', (await E()).t < 0 && !(await E()).frozen && !(await page.locator('.story-card:not([hidden])').count()), JSON.stringify(await E()));
  await shot('end-skipped');
});

await segment('warm', async () => {
  // (task B2) after Stop 3 the skiff flies again, round Chime Isle: its first fork is the warmth dial in the sky, and the
  // gates after it follow the warmth flown through (hot widens the odd gates)
  if (!(await page.evaluate(() => window.__vlStory?.debug?.beat === 'chime-done'))) {
    // (the warm sky opens once the demo's end has played, and a test start at chime-done does not play it: run it after chime)
    check('the warm sky is checked after the chime segment (it opens once the demo\'s end has played)', false, 'run with --only chime,warm', 'warn');
    return;
  }
  // the skiff's mooring on Chime Isle: the nearest walkable spot to it
  const moor = await page.evaluate(() => window.__vlWarmSky?.moor ?? null);
  const stand = moor && await page.evaluate(([x, z]) => { let best = null, bd = 1e9; for (let r = .4; r <= 2.2; r += .3) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz) && r < bd) { bd = r; best = [px, pz]; } } return best; }, moor);
  check('after Stop 3 the skiff\'s mooring can be reached on foot', !!stand, JSON.stringify(moor));
  await pose(stand[0], stand[1]); await act('Fly the sky again'); await page.evaluate(() => window.__arcade.hold(true));
  check('the sky can be flown again after Stop 3', await waitFor(() => page.evaluate(() => !!window.__vlFlight?.active), 10000, 300), '');
  const fly = await h.flyFan({ heat: 'Hot', at: async f => { if (f.k <= 1) await shot(`warm-fork-${f.k}`); } });
  const dial = fly.forks[0], next = fly.forks[1];
  check('its first fork is the warmth dial: three even gates', dial?.gates.length === 3 && dial.gates.every(g => g.r === dial.gates[0].r) && dial.gates.map(g => g.label).sort().join() === 'Cold,Hot,Warm', JSON.stringify(dial?.gates.map(g => [g.label, g.r])));
  // the same fork at the warmth the engine read it (warm), laid out by the kit: hot's odd gates are wider, its favourite narrower
  const atWarm = !FAN.err && next ? FAN.kit.layFork(FAN.kit.fanEngine(FAN.data.CHIME_FAN).fan(next.said.map(w => w.toLowerCase()), 1), 1) : [];
  const r = (gs, w) => gs.find(g => g.word === w)?.r ?? 0, odd = (next?.gates ?? []).filter(g => g.rank > 0);
  check('the temperature widens the gates after Stop 3: flown hot, every odd gate is wider than at warm', !!next && next.heat > 1 && odd.length > 0 && odd.every(g => g.r > r(atWarm, g.word) + .05) && sameFan(FAN.data.CHIME_FAN, next), next ? next.gates.map(g => `${g.word} r${g.r} (warm r${r(atWarm, g.word).toFixed(2)})`).join(' | ') : 'no fork');
  check('the warm sky lands back on Chime Isle', fly.landed && fly.state?.heat > 1, JSON.stringify({ said: fly.state?.said, heat: fly.state?.heat }));
  await page.locator('.star-row').first().waitFor({ timeout: 20000 }).catch(() => {});
  await shot('warm-stars'); await h.stars();
});

await segment('resume', async () => {
  await open('');
  const label = await page.locator('.title-menu .primary').textContent();
  check('title offers Continue with the saved place', /Continue: Chime Isle/.test(label), label);
  check('title offers a new run', await page.locator('.title-menu button', { hasText: 'Start a new training run' }).isVisible());
  await press(page.locator('.title-menu .primary')); await page.waitForTimeout(3500);
  // (the isle loads in game time: wait for the place to change rather than a fixed 3.5 s of wall clock)
  check('continues on Chime Isle', await waitFor(async () => { await page.evaluate(() => window.__arcade.simulate(.5)); return /Chime Isle/.test(await page.locator('#place').textContent()); }, 20000, 400), await page.locator('#place').textContent());
});

// the menu: Game · Play · Settings; Play jumps between the story's chapters and the experiments
await segment('menu', async () => {
  const loaded = async () => { await page.waitForLoadState('load'); await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 }); await page.waitForTimeout(1500); };
  await open('&beat=land'); await page.waitForTimeout(1500);
  await press(page.locator('#pause'));
  check('the menu opens on its Game tab', await page.locator('#menu-tab-game[aria-selected="true"]').isVisible() && await page.locator('#to-title').isVisible());
  await press(page.locator('#menu-tab-play'));
  check('Play lists the story chapters and the experiments', (await page.locator('.menu-mode').count()) >= 10, String(await page.locator('.menu-mode').count()));
  check('the chapter being played is marked', await page.locator('.menu-mode[data-mode="ch-gate"][aria-current="true"]').isVisible());
  await shot('menu-play');
  await press(page.locator('.menu-mode[data-mode="lab-ngram"]')); await loaded();
  check('a Play entry jumps to that experiment', /lab=ngram/.test(page.url()) && await page.evaluate(() => !!window.__vlUtterLab), page.url());
  await press(page.locator('#pause')); await press(page.locator('#to-title')); await loaded();
  check('"Back to the story" reaches the title screen', await page.locator('.title-screen').isVisible() && !/lab=|beat=/.test(page.url()), page.url());
  await press(page.locator('.title-menu button', { hasText: 'Settings' }));
  check('the title\'s Settings opens the menu on Settings', await page.locator('#menu-tab-settings[aria-selected="true"]').isVisible() && await page.locator('.menu .gfx').isVisible());
  // 7 Nov: sound volumes and look controls, kept between visits
  check('Settings has Sound (4 volumes) and Controls (look speed, invert)', (await page.locator('.menu .settings-group:not(.gfx-fine) input[type=range]').count()) === 5 && (await page.locator('.menu .setting-row.switch').count()) === 1, String(await page.locator('.menu .settings-group:not(.gfx-fine) input[type=range]').count()));
  { const kept = await page.evaluate(() => { const r = document.querySelectorAll('.menu .settings-group:not(.gfx-fine) input[type=range]')[1]; r.value = '.4'; r.dispatchEvent(new Event('input')); return localStorage.getItem('vl.setting.volume.music'); });
    check('a volume change is kept', kept === '0.4', String(kept));
    await page.evaluate(() => localStorage.removeItem('vl.setting.volume.music')); }
  // task P: Graphics has the frame cap (Auto, 30, 60, Max) and the resolution slider, and a choice is kept
  { const g = await page.evaluate(() => { const f = document.querySelector('.menu .gfx-fine'); const b = [...(f?.querySelectorAll('.setting-choice') ?? [])]; const r = f?.querySelector('input[type=range]');
      b.find(x => x.textContent === '30')?.click(); const kept = localStorage.getItem('vl.setting.gfx.fps'); b.find(x => x.textContent === 'Auto')?.click(); localStorage.removeItem('vl.setting.gfx.fps');
      return { choices: b.map(x => x.textContent).join(','), slider: !!r, kept }; });
    check('Graphics has the frame rate (Auto, 30, 60, Max) and the resolution, and a choice is kept', g.choices === 'Auto,30,60,Max' && g.slider && g.kept === '30', JSON.stringify(g)); }
  await shot('menu-settings');
});

// Stray sparks off the beaten path (25 Oct): each one can be walked to from where a player is, and
// walking into it takes it (the count goes up and stays); a new run puts them back.
await segment('finds', async () => {
  for (const [extra, ids] of [['&title=0', ['west-plaza', 'east-nook', 'canopy-corner']], ['&title=0&beat=gate-open', ['blossom-west', 'blossom-south']], ['&title=0&beat=loom', ['loom-east', 'loom-south', 'loom-west']], ['&title=0&beat=chime', ['chime-west', 'chime-east']]]) {
    await open(extra); if (extra === '&title=0') await h.skipOpening(); await page.waitForTimeout(2500);
    for (const id of ids) {
      const f = (await page.evaluate(() => window.__vlFinds.open)).find(x => x.id === id);
      if (!check(`stray spark "${id}" is out there`, !!f)) continue;
      const before = await page.evaluate(() => window.__vlFinds.count);
      // (the test's own planner doesn't find the way through the Gate's arch from the relay side: go through it first)
      if (id === 'blossom-west') await h.walkTo([0, 47.6], { near: .6, maxSecs: 20 });
      const r = await h.walkTo([f.at[0], f.at[1]], { near: .4, maxSecs: 45, until: async () => (await page.evaluate(() => window.__vlFinds.count)) > before });
      await page.evaluate(() => window.__arcade.simulate(1));
      check(`stray spark "${id}" can be walked to and taken`, (await page.evaluate(() => window.__vlFinds.count)) > before, `${r.reason}, ${r.secs?.toFixed?.(1)} s`);
    }
  }
  check('all ten found, and the count stays', await page.evaluate(() => window.__vlFinds.count === window.__vlFinds.total), String(await page.evaluate(() => window.__vlFinds.count)));
  await shot('all-found');
});

await segment('views', async () => {
  // fixed judgment views for art review (before/after comparisons)
  const views = [['', 'hero-vista', [.4, -10.65, 0]], ['', 'looking-back', [1, -8.5, Math.PI]], ['&beat=land', 'isle-gate', [0, 52.5, 0]], ['&beat=land', 'isle-relay', [0, 44, Math.PI]]];
  let at = null;
  for (const [extra, name, p] of views) {
    if (extra !== at) { await open('&title=0' + extra); at = extra; if (!extra) await h.skipOpening(); await page.evaluate(() => document.querySelectorAll('.story-card').forEach(e => e.style.visibility = 'hidden')); await page.waitForTimeout(4000); }
    await pose(...p); await page.waitForTimeout(1500); await shot(name);
    const s = await page.evaluate(() => window.__arcade.snapshot()); check(`${name}: draws ${s.draws}, triangles ${s.triangles}`, s.draws < 400, '');
  }
});

await h.finish();
