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
// the score (tasks P1-M, P1-M2): a cue's entries in the theme log, once it has played or let go (it may wait for a line:
// the audio clock runs in real time, the test's game clock faster); the whole log is kept with the evidence
const themeCue = async (cue, secs = 10) => {
  const get = () => page.evaluate(c => (window.__vlScape?.themeLog ?? []).filter(e => e.cue === c), cue);
  for (let k = 0; k < secs * 4; k++) { const L = await get(); if (L.some(e => e.t >= 0 || e.dropped) && (await page.evaluate(() => window.__vlScape?.themeState?.pending?.cue)) !== cue) return L; await page.waitForTimeout(250); }
  return get();
};
const themeDump = async name => { try { const { writeFileSync } = await import('node:fs'); writeFileSync(`${h.OUT}/themes-${name}.json`, JSON.stringify(await page.evaluate(() => ({ log: window.__vlScape?.themeLog ?? [], state: window.__vlScape?.themeState ?? null })), null, 1)); } catch { /* evidence only */ } };
const played = L => L.filter(e => e.t >= 0 && !e.dropped && e.notes.length);
const brief = L => JSON.stringify(L.map(e => ({ t: e.t, asked: e.asked, dropped: e.dropped, pan: e.pan, notes: e.notes.map(n => n.midi) })));
const zip = h.player;
// (task P1-H2) the in-world interface (`VL_EXTRA=&hud=world`): what the old interface showed in the page is lettered in the world
// (src/hud-world.ts). These read the same thing from whichever draws it: the lines said now (speaker and words, as the bubbles
// carry them) and Zip's thoughts with their boxes on screen. Off, they read the page as before.
const HW = /(^|&)hud=world(&|$)/.test(process.env.VL_EXTRA ?? '');
const saidNow = async () => HW ? (await page.evaluate(() => (window.__vlHudWorld?.census().lines ?? []).filter(l => l.kind === 'line' && /^(bark|folk)/.test(l.key)).map(l => `${l.who}\n${l.text}`))).join(' | ')
  : (await page.locator('.speech.bark:not([hidden])').allInnerTexts()).join(' | ');
// the built game's own modules, for proofs from data (task B2: the flights' fans)
const built = rel => import(pathToFileURL(path.resolve(arg('root', 'out'), rel)).href);
const FAN = await (async () => { try { return { kit: await built('src/kit/fan-gates.js'), data: await built('src/worlds/first-words-flight.js'), warm: (await built('src/worlds/stop3-chime.js')).WARMTH_T }; } catch (e) { return { err: e.message }; } })();
// the gates of a fork as the game drew them, against the engine's own fan after the same words (at that warmth)
const sameFan = (spec, fork) => { const e = FAN.kit.fanEngine(spec), want = e.fan(fork.said.map(w => w.toLowerCase()), fork.heat ?? 1), got = [...fork.gates].sort((a, b) => a.rank - b.rank);
  return want.length === got.length && want.every((g, i) => g.word === got[i].word && Math.abs(g.p - got[i].p) < .002); };
// the Misfires journal (task J2): its cards, its kit check and every station's rules, from the build
const MIS = await (async () => { try { const R = await built('src/worlds/first-words-rules.js');
  return { data: await built('src/worlds/first-words-misfires.js'), kit: await built('src/kit/misfires.js'), game: await built('src/kit/game-rules.js'),
    rules: { 'mira-sentence': (await built('src/worlds/first-words-opening.js')).MIRA_SENTENCE_RULES, 'wake-skiff': (await built('src/worlds/first-words-echo.js')).ECHO_SKIFF_RULES,
      'blossom-gate': R.GATE_RULES, 'relay-contact': R.RELAY_RULES, ...(L2 => ({ 'loom-fit': L2.LOOM_RULES, 'loom-ring': L2.LOOM_RING_RULES, 'skiff-knot': L2.KNOT_RULES }))(await built('src/worlds/stop2-loom.js')),
      ...(C3 => ({ 'chime-warmth': C3.CHIME_RULES, 'chime-lock': C3.CHIME_LOCK_RULES, 'chime-bard': C3.CHIME_BARD_RULES, 'chime-knot': C3.CHIME_KNOT_RULES }))(await built('src/worlds/stop3-chime.js')) } }; } catch (e) { return { err: e.message }; } })();
// loud progress (task J2): ranks, combos, the rare words, from the build
const LOUD = await (async () => { try { return { data: (await built('src/worlds/first-words-loud.js')).FIRST_WORDS_LOUD, rare: await built('src/worlds/first-words-rare.js'), rareKit: await built('src/kit/rare-words.js'),
  finds: (await built('src/worlds/first-words-finds.js')).FIRST_WORDS_FINDS, makers: Object.keys((await built('src/kit/made-things.js')).MAKERS), story: (await built('src/worlds/first-words-story.js')).FIRST_WORDS_L1 }; } catch (e) { return { err: e.message }; } })();
// a stop's rank: called out as its last stars go, its letter and word from the data, clear of Zip and every prompt, and
// the rank the data's rule gives (decided 11 Dec, kit/rank.ts; worked out here again on its own, not by the game's code):
// the stars set the letter, style lifts it one step and never past S, SSS is every star with strong style
// (split in two for a stop whose last banner is followed at once by a flight: the banner and its score now, the callout
// once the flight has landed; the test must not run the clock while a flight waits to be flown)
const rankBanner = async (stop, name) => {
  const D = LOUD.data, RR = D?.rankRule, rk = await page.evaluate(s => window.__vlLoud?.score(s) ?? null, stop);
  const want = (() => { if (!rk || !RR) return null; const ord = D.ranks.map(x => x.id), cap = D.comboCap[stop] ?? 0, sh = rk.of ? rk.stars / rk.of : 0;
    const st = (Math.min(RR.misfireCap, rk.misfires) + Math.min(cap, rk.combos)) / (RR.misfireCap + cap); let i = ord.indexOf(RR.byStars.find(x => sh >= x.at - 1e-9).id);
    if (st >= RR.lift - 1e-9 && i < ord.indexOf(RR.byStars[0].id)) i++; if (rk.of && rk.stars >= rk.of && st >= RR.sss - 1e-9) i = ord.indexOf(RR.top); return ord[i]; })();
  const titles = await page.evaluate(() => window.__vlGuide.starred);
  check(`${name}: its rank is written on its last stars banner`, !!rk && titles.some(x => x.endsWith('Rank ' + rk.rank)), titles.slice(-3).join(' | ') + ' // ' + JSON.stringify(rk));
  check(`${name}: its rank: the stars set the letter, style lifts it one step, never past S; SSS needs every star (decided 11 Dec)`, !!rk && rk.rank === want, JSON.stringify({ rk, want }));
  // (task P1-V, review B 9: "Rank S" over one star of three) the banner that carries the rank shows the stop's stars
  { const tl = (await page.evaluate(() => window.__vlGuide.tallies ?? [])).filter(x => x.title.endsWith('Rank ' + rk?.rank)).pop() ?? null;
    check(`${name}: the banner that carries the rank shows the stop's stars, not its last machine's (task P1-V)`, !!tl && !!rk && tl.of === rk.of && tl.got === rk.stars, JSON.stringify({ tally: tl, rk })); }
  return rk;
};
// why a callout did not show (P0-A item 4): the loud layer's own account of it (src/loud.ts `why`: still queued behind the stage, a
// choice or another callout's rise; dropped for lack of a free place; its timer not yet due; never asked for) plus its drops and queue
const loudWhy = tag => page.evaluate(t => ({ why: window.__vlLoud?.why?.(t) ?? 'this build has no __vlLoud.why', dropped: window.__vlLoud?.dropped ?? [], queue: window.__vlLoud?.queue ?? [] }), tag);
// (task P1-V, review B 9: the check waits for the callout's fate, shown or dropped (P0-A's __vlLoud.fates), not a 14 s window:
// a callout waits its turn under story speech and a lab cut-in, and one asked for before a flight plays at the landing; it is
// dropped only after its data's wait (secs.wait); and it is never shown mid-flight)
const rankCalled = async (stop, name, sim = true) => {
  const waitFor = (LOUD.data?.secs?.wait ?? 120) + 10;
  if (sim) await h.until(() => page.evaluate(s => ['shown', 'dropped'].includes(window.__vlLoud?.fates?.['rank:' + s]?.state) || !!window.__vlLoud?.calls.some(c => c.tag === 'rank:' + s), stop), waitFor);
  const r = await page.evaluate(s => ({ call: window.__vlLoud.calls.find(c => c.tag === 'rank:' + s) ?? null, rank: window.__vlLoud.ranks[s] ?? null }), stop);
  if (!r.call) { const w = await loudWhy('rank:' + stop), rank = r.rank; for (const k of Object.keys(r)) delete r[k]; Object.assign(r, { call: null, ...w, rank }); }   // (the reason first: the detail is cut short)
  check(`${name}: a rank shows with its last stars (C → SSS), with its word, clear of Zip and every prompt, never mid-flight (tasks J2, P1-V)`, !!r.call && !!r.rank && r.call.text === r.rank.rank && LOUD.data.ranks.some(x => x.id === r.call.text && x.word === r.call.sub) && r.call.clear && r.call.scene !== 'flight', JSON.stringify(r));
};
const rankShows = async (stop, name) => { await rankBanner(stop, name); await rankCalled(stop, name); };
// signs a twist depends on (task P1-V2): how tall a line of each sign's writing stands on screen (CSS px), on the sign itself
// (its face projected: 0 when off screen or behind) and in its close-up inset (the font size of its lines, 0 when none
// shows); `glance` is the best a camera turned square onto the face from where it stands could do. Printed as a SIGNS
// line for the report; with `must`, every sign must read at READ_PX or more one way or the other
const READ_PX = 12;
const signsSeen = async (label, ids, must = true) => {
  // (task P1-G: once cast with in view, a sign's close-up folds to a chip; the player asks for it again with a tap on the chip:
  // so does the check, and the chip's tap is part of what it reports)
  let chipTap = false; if ((await page.evaluate(() => window.__vlGuide.signs?.chip)) && await page.locator('.sign-chip').isVisible().catch(() => false)) { chipTap = true; await press(page.locator('.sign-chip')); await page.evaluate(() => window.__arcade.simulate(.3)); }
  const r = await page.evaluate(ids => { const C = window.__vlDebug.camera, V = C.position.constructor, Q = C.quaternion.constructor, out = {};
    for (const id of ids) {
      let face = null, lit = false; window.__vlDebug.scene.getObjectByName('saying-' + id)?.traverse(o => { if (o.name === 'saying-face') face = o; if (o.material?.opacity > .5 && o.material?.color?.getHexString?.() === 'ffd36b') lit = true; });
      const x = { sign: 0, onScreen: false, glance: 0, dist: null, lit, inset: 0 };
      if (face) {
        const h = face.geometry.parameters.height, img = face.material.map?.image, em = img ? h * 42 / img.height : h / 10, c = new V(); face.getWorldPosition(c);
        const up = new V(0, 1, 0).applyQuaternion(face.getWorldQuaternion(new Q())), a = c.clone().addScaledVector(up, em / 2).project(C), b = c.clone().addScaledVector(up, -em / 2).project(C), m = c.clone().project(C);
        x.onScreen = m.z < 1 && Math.abs(m.x) < 1 && Math.abs(m.y) < 1; x.sign = x.onScreen ? +(Math.abs(a.y - b.y) / 2 * innerHeight).toFixed(1) : 0;
        const d = C.position.distanceTo(c); x.dist = +d.toFixed(2); x.glance = +(em / (2 * d * Math.tan(C.fov * Math.PI / 360)) * innerHeight).toFixed(1);
      }
      const ins = document.querySelector(`.sign-inset[data-place="${id}"]`);
      if (ins && !ins.hidden && getComputedStyle(ins).visibility !== 'hidden' && +getComputedStyle(ins).opacity > .5) { const q = ins.getBoundingClientRect(), ln = ins.querySelector('.sign-line') ?? ins; if (q.right > 0 && q.left < innerWidth && q.bottom > 0 && q.top < innerHeight) x.inset = parseFloat(getComputedStyle(ln).fontSize); }
      x.px = Math.max(x.sign, x.inset); out[id] = x;
    }
    return out; }, ids);
  console.log('SIGNS ' + JSON.stringify({ chipTap, label, view: `${await page.evaluate(() => innerWidth)}x${await page.evaluate(() => innerHeight)}`, signs: r }));
  if (must) check(`${label}: the signs it depends on read at ${READ_PX} px or more (${ids.join(', ')}; task P1-V2)`, ids.every(id => r[id]?.px >= READ_PX), JSON.stringify(r));
  return r;
};
// which cards a page has hit so far (first or not), by id
const misHits = () => page.evaluate(() => (window.__vlLoud?.hits ?? []).map(x => x.card));
// task J2: a station's star banner shows each earned star's reason and each missed one's goal, as its data says
const starReasons = async (id, name) => {
  // (task U/R: the rows come in one by one, the banner may go by itself, and a banner can carry the rows of the stations
  // that join it: so the rows the station gave its banner, against the data of every station in it)
  await h.until(() => page.evaluate(id => !!window.__vlLoud?.banners.some(b => b.station === id), id), 6);
  const b = await page.evaluate(id => ({ rows: window.__vlLoud?.banners.filter(x => x.station === id).pop()?.rows ?? null, spec: window.__vlLoud?.bannerSpec(id) ?? null }), id);
  const ok = !!b.rows && !!b.spec && b.rows.length === b.spec.length && b.rows.every(([got, why], i) => b.spec[i].done ? got && why === b.spec[i].text : why === (got ? b.spec[i].text : b.spec[i].goal));
  check(`the ${name} stars show their reasons: why each earned one was earned, and the goal of each still open (task J2)`, ok, JSON.stringify(b));
  return b.spec && b.rows ? b.spec.map((r, i) => ({ ...r, got: b.rows[i][0] })) : null;
};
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
  const said = saidNow;
  const heard = await waitFor(async () => { await sim(.25); return re.test(await said()); }, 15000, 200);
  check(`reaching Mira's lantern on the ${id} isle plays her line from it`, heard && /mira/i.test(await said()), await said());
  await shot('mark-' + id);
  // (reply null: Zip lets her line stand; his "Stolen voices… Now it's personal." was cut as filler, review D, 10 Dec)
  if (!reply) { await sim(4); check(`…and Zip lets her line stand (no reply)`, !(await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => /personal/.test(x ?? '')), JSON.stringify(await page.evaluate(() => window.__vlGuide.thoughtState.shown.slice(-2)))); return; }
  const answered = await waitFor(async () => { await sim(.5); return (await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => reply.test(x ?? '')); }, 30000, 300);
  check(`…and Zip answers it in a thought`, answered, JSON.stringify(await page.evaluate(() => window.__vlGuide.thoughtState.shown.slice(-2))));
};

// what the way thread spells, from the goal line (worlds/first-words-way.ts; run 44: "those letters keep following me
// around on the ground… I never figured out"). No browser.
await segment('way', async () => {
  const root = process.argv.includes('--root') ? process.argv[process.argv.indexOf('--root') + 1] : 'out';
  const { wayWord } = await import((await import('node:url')).pathToFileURL((await import('node:path')).resolve(root, 'src/worlds/first-words-way.js')).href);
  for (const [g, w] of [['Take the clasp by the landing', 'clasp'], ['Hang the lantern on the skiff', 'skiff'], ['Catch “the” (2 of 3)', 'the'], ['Board the skiff to Loom Isle', 'skiff'], ['Take your notes to the gate', 'gate'], ['Find your voice', null],
    // a word in hand, said at a place: the thread spells the place (run 46: "nothing showed me where that was")
    ['Say “bloom” at the bare bed', 'bed'], ['Say “kite” at the outlook wind', 'outlook'], ['Say “lantern” at the skiff\'s hook', 'hook']])
    check(`the way thread under "${g}" spells ${w ?? 'nothing (plain letters)'}`, wayWord(g) === w, String(wayWord(g)));
});

// Task J2 (loud progress), from data: the ranks rise from C to SSS, every stop has room for combos and a flight or a
// machine, every combo can happen (its call is judged by its station's rules, its flight verdict exists), every flight's
// banner is in the story, and each stray spark gives one rare word that a place, a maker and a reaction of the game say.
await segment('loud', async () => {
  if (!check('loud progress loads from the build', !LOUD.err && !MIS.err, LOUD.err ?? MIS.err ?? '')) return;
  const D = LOUD.data, R = D.ranks;
  { const RR = D.rankRule, B = RR?.byStars ?? [];
    check('the ranks rise C → B → A → S → SSS; the stars give C to S (all of them S), style lifts one step, SSS needs every star (decided 11 Dec)', R.map(r => r.id).join() === 'C,B,A,S,SSS' && R.every(r => r.word && D.rankLines[r.id])
      && B.map(x => x.id).join() === 'S,A,B,C' && B[0].at === 1 && B[B.length - 1].at === 0 && B.every((x, i) => !i || x.at < B[i - 1].at) && RR.top === 'SSS' && RR.lift > 0 && RR.lift <= RR.sss && RR.sss <= 1, JSON.stringify(RR)); }
  check('every stop has a flight or a machine, and room for combos', D.stops.every(s => (s.flights.length || s.stations.length) && D.comboCap[s.id] > 0), JSON.stringify(D.comboCap));
  { const bad = [];
    for (const [st, dec] of D.calls) { const r = MIS.rules[st], ok = r && Object.values(r.actions).flatMap(a => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])]).some(e => e.startsWith(`decide:${dec}:right`)); if (!ok) bad.push(`${st}/${dec}`); }
    for (const [id, c] of Object.entries(D.combos)) { if (c.event) { const r = MIS.rules[c.station], re = new RegExp('^(?:' + c.event + ')$'); if (!r || !Object.values(r.actions).flatMap(a => [...(a.emits ?? []), ...(a.branches ?? []).flatMap(b => b.emits ?? [])]).some(e => re.test(e))) bad.push(id); }
      if (!c.says?.trim() || (!c.event && !c.flight && !c.streak)) bad.push(id); }
    check('every combo can happen: its calls are judged right by their rules, its event is emitted, each has its callout', !bad.length, bad.join(',')); }
  check('every flight\'s banner is in the story, with a goal for each of its stars', Object.values(D.flightStars).every(id => LOUD.story.stars[id]?.rows.slice(1).every(r => typeof r !== 'string' && r.goal)), JSON.stringify(D.flightStars));
  { const is = LOUD.rareKit.rareWordIssues(LOUD.rare.FIRST_WORDS_RARE, { finds: LOUD.finds.map(f => f.id), places: LOUD.rare.RARE_PLACES, makers: LOUD.makers, reacts: LOUD.rare.RARE_REACTS });
    check('each stray spark gives one rare word, said at a place the game names, made by a maker it has (task J2)', !is.length, is.join(' | ')); }
});

// Task O2 (blind run 46): a page-side sampler for the opening and the skiff. Zip's thought bubbles never sit in the
// middle third of the view; each say spot shows a marker with the way thread ending at it once its word is in hand;
// Mira's game is offered with her unfinished sentence over her
const o2Start = () => page.evaluate(() => {
  window.__fcO2 = { thoughts: 0, mid: [], marks: {}, mira: [] }; clearInterval(window.__fcO2T);
  const vis = e => !!e && !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  window.__fcO2T = setInterval(() => {
    const S = window.__fcO2, th = document.querySelector('.thought'), W = innerWidth, H = innerHeight;
    // (task P1-H2: with the in-world interface, Zip's thought is lettered by the world layer; its box is the same test)
    const hw = window.__vlHudWorld?.census(), hwT = hw ? hw.lines.map((l, i) => ({ l, b: hw.boxes[i] })).find(x => x.l.key === 'thought' && x.l.who === 'Zip') : null;
    const thT = hw ? hwT && { text: hwT.l.text, r: { left: hwT.b[0], top: hwT.b[1], right: hwT.b[2], bottom: hwT.b[3] } } : vis(th) && !th.classList.contains('warden') ? { text: th.textContent, r: th.getBoundingClientRect() } : null;
    if (thT) { S.thoughts++; const r = thT.r;
      if (r.right > W / 3 + 1 && r.left < W * 2 / 3 - 1 && r.bottom > H / 3 + 1 && r.top < H * 2 / 3 - 1) S.mid.push(`"${thT.text.slice(0, 30)}" at ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
    const d = window.__vlStory?.debug; if (!d || d.beat !== 'meet') return;
    for (const m of d.markers ?? []) {
      if (!d.morning.carried.includes(m.word) || d.morning.said.includes(m.word) || window.__vlStory.frozen) continue;
      const e = S.marks[m.word] ??= { n: 0, lit: 0, ends: [], words: [] }; e.n++; if (m.on && m.level > .5) e.lit++;
      const b = window.__vlGuide.beaconAt, w = window.__vlWay?.(); if (b) e.ends.push(+Math.hypot(b.x - m.stand[0], b.z - m.stand[1]).toFixed(2)); if (w?.word && !e.words.includes(w.word)) e.words.push(w.word);
    }
    const a = [...document.querySelectorAll('.context-act')].find(vis);
    if (a && /Finish/.test(a.textContent) && S.mira.length < 20) S.mira.push({ act: a.textContent.trim(), says: hw ? hw.lines.filter(l => l.kind === 'line' && l.key !== 'act').map(l => l.who + l.text) : [...document.querySelectorAll('.speech')].filter(vis).map(e => e.textContent.trim()) });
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
  const cityDelivery = await page.evaluate(()=>!!window.__vlStory.cityRun?.letter);
  const target = cityDelivery ? /Catch Mira’s page/ : /Catch “bloom”/;
  check('a named target at wake', target.test(await goal() ?? ''), await goal());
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
    if (!/Catch “/.test(g)) return; const a = [...document.querySelectorAll('.context-act')].find(e => e.offsetParent && /Catch/.test(e.textContent)); if (!a) return;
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
  // the score (task P1-M): each compile in front of the player plays "First Word", four rising notes, one per stage
  { const L = await page.evaluate(() => (window.__vlScape?.themeLog ?? []).filter(e => e.cue === 'compile'));
    const full = L.filter(e => e.notes.length >= 4), rising = full.filter(e => e.notes.slice(0, 4).every((n, i, a) => !i || n.midi > a[i - 1].midi));
    check('a compile plays "First Word": four rising notes, one per stage (the theme log)', rising.length > 0, JSON.stringify({ compiles: L.length, played: L.filter(e => e.t >= 0).length, four: full.length, rising: rising.length, dropped: L.filter(e => e.dropped).map(e => e.dropped), first: (rising[0] ?? L[0])?.notes?.map(n => n.midi) })); }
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
  { const hits = await misHits(); check('the moon is the first misfire card, found as it happens (task J2)', hits[0] === 'moon', hits.join(',')); }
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
  // (tasks P1-Y, P1-Y2; blind run 52: "I keep hitting hold the shield and nothing changes") while the dome holds and the trade plays,
  // the act is a tap named for it, "Push back": a press counts, flares and swells the dome, and Zip shoves at it
  { const on = await h.until(() => page.locator('.context-act[data-action="push-shield"]').isVisible(), 8); if (on) await act('Push back', 5000);
    const r = await page.evaluate(() => ({ flare: window.__vlAttack?.flare ?? 0, pushes: window.__vlAttack?.pushes ?? 0, moved: window.__vlAttack?.pushMoved ?? 0, step: window.__vlAttack?.step }));
    check('while the trade plays, "Push back" is on offer; a press flares the dome and Zip shoves at it (tasks P1-Y, P1-Y2)', on && r.pushes === 1 && r.flare > 0 && r.moved > .1, JSON.stringify({ on, ...r })); }
  if (process.env.VL_FAREWELL === '1') {
    // Exercise the entire trade, including the painted speech queue. The default route tests Skip.
    let offered = false, departed = false, reached = false;
    for (let i = 0; i < 160 && await beat() === 'attack'; i++) {
      await sim(.4);
      const state = await page.evaluate(() => {
        const d = window.__vlDebug, a = window.__vlAttack, scene = d.scene;
        const bird = scene.getObjectByName('Mira’s paper swallow'), mira = scene.getObjectByName('Mira');
        const face = mira?.getObjectByName('Head') ?? mira;
        const at = face?.getWorldPosition(d.camera.position.clone()).project(d.camera);
        return { step: a?.step, bird: bird?.visible && bird.scale.x > .3,
          opacity: d.faders?.find(f => f.root === mira)?.o ?? 1, head: at?.toArray(),
          speaking: window.__vlGuide.barkOf('Mira'), reach: !!document.querySelector('.context-act[data-action="reach-mira"]:not([hidden])') };
      });
      if (state.step === 'lights' && state.bird && !offered) {
        offered = true; await shot('her-light');
        const [x, y, z] = state.head ?? [];
        check('Mira stays opaque and in frame while offering the letter', state.opacity >= .985 && Math.abs(x) < .92 && Math.abs(y) < .92 && z < 1, JSON.stringify(state));
      }
      if (state.step === 'go' && !departed) {
        departed = true;
        check('Mira finishes speaking before she leaves', !state.speaking, JSON.stringify(state));
      }
      if (state.reach && !reached) { reached = true; await shot('reach'); await act('Reach for Mira', 3000); }
    }
    check('the handoff and Reach action both play without Skip', offered && reached && departed);
  } else {
    await page.waitForTimeout(3000); await press(page.locator('.story-skip')); await page.waitForTimeout(800);
  }
  check('spark beat after the attack', await h.waitBeat('spark', 30000), await beat());
  // the score (tasks P1-M, P1-M2): the Warden's ship comes down to "Hush" on the glass, the town's music resting under it;
  // marked to play under a line, its held note begins as the ship arrives, whoever is talking
  { const L = await themeCue('warden-ship'), p = played(L)[0];
    check('"Hush" plays at the attack: its held note begins as the Warden\'s ship comes down, under the talk (the theme log)', !!p && p.t - p.asked < .5, brief(L) + ' ' + JSON.stringify(await page.evaluate(() => window.__vlScape?.themeState ?? null))); }
  await themeDump('meet');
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
  // (10 Dec, review D quick win 2: the fourth-wall idle nag is cut; standing still draws nothing)
  check('standing still for 110 s draws no idle nag (cut 10 Dec)', at === null, `${at} s (spot ${JSON.stringify(spot)})`);
});

await segment('spark', async () => {
  if (await beat() !== 'spark') { await page.evaluate(() => localStorage.clear()); await open('&title=0&beat=spark'); }
  // try to shout (14 Nov): the ring is empty and cracked, the cast comes out as static; only then does the spark run
  check('the first thing on offer is to call Mira', await h.until(() => page.locator('.context-act', { hasText: 'Call Mira' }).isVisible(), 10));
  await act('Call Mira'); await page.evaluate(() => window.__arcade.simulate(3));
  check('the shout is static, and then the spark is the goal', !(await page.evaluate(() => window.__vlStory.debug.shout)) && /voice/.test(await goal() ?? ''), await goal());
  if (process.env.VL_FAREWELL === '1') {
    const edge = page.locator('.beacon-edge.voice-guide');
    const visible = await edge.isVisible();
    check('the lost voice has a usable turn control behind Zip', visible);
    if (visible) {
      await shot('lost-voice');
      const before = await page.evaluate(() => window.__vlDebug.camera.quaternion.toArray());
      await press(edge); await page.evaluate(() => window.__arcade.simulate(1.4));
      const turned = await page.evaluate(q => {
        const d = window.__vlDebug, rot = d.camera.quaternion;
        return { angle: rot.angleTo(rot.clone().fromArray(q)), opened: !!window.__vlDream?.isOpen,
          bird: !!d.scene.getObjectByName('Mira’s paper swallow')?.visible };
      }, before);
      check('the tap turns Zip toward the swallow and leaves speech closed', turned.angle > .2 && !turned.opened && turned.bird, JSON.stringify(turned));
      await shot('follow');
    }
  }
  // (task P1-Y4, blind run 54: "Zip is just stuck here", pinned at the outlook rail through every push after the attack) from wherever the
  // story or a hold leaves him, a 1 s push each way moves Zip at least 0.5 m: at the outlook rail where the attack ends (after a hold by
  // "Turn toward the goal"), and from a spot just past the rail (the lunge's old landing: unwalkable ground)
  const pushMoves = async (x, z, label, arrow) => { const res = [];
    for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) { await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, 0, .2, 3.36, 0); window.__arcade.simulate(.3); }, [x, z]);
      if (arrow) await page.evaluate(() => { document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(1); });
      const p0 = await zip(); await page.keyboard.down(k); await page.evaluate(() => window.__arcade.simulate(1)); await page.keyboard.up(k); const p1 = await zip(); res.push(+Math.hypot(p1[0] - p0[0], p1[2] - p0[2]).toFixed(2)); }
    check(`${label}: a 1 s push each way moves Zip at least 0.5 m (task P1-Y4)`, res.every(d => d >= .5), JSON.stringify(res)); };
  // (owner, 14 Dec 2026: the start moved 1.5 m in from the rail; at 3.9, -10.5 the back push was straight into the rail, a wall, and could never be 0.5 m)
  await pushMoves(3.21, -9.17, 'on the outlook 1.5 m in from the rail, after "Turn toward the goal" in the spark beat', true);
  await pushMoves(4.37, -11.4, 'from just past the outlook rail (where a lunge used to leave him) in the spark beat', false);
  // ...and a breaker's pass: a grid over the garden and the outlook, the arrow pressed at random, 3 s of pushing a random way never
  // moves him less than 0.3 m while no shot or card is up
  { let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, stuck = []; let n = 0;
    for (let x = -6; x <= 6; x += 3) for (let z = -11; z <= 5; z += 4) { if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [x, z]))) continue;
      await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 3.36, y); window.__arcade.simulate(.3); }, [x, z, rnd() * 6.28]);
      if (rnd() < .5) await page.evaluate(() => { document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(.8); });
      const k = ['KeyW', 'KeyS', 'KeyA', 'KeyD'][Math.floor(rnd() * 4)], p0 = await zip(); let busy = false; await page.keyboard.down(k);
      // (a shot, a card or a frozen story at any moment of the push: the catch of the spark is a moment of its own)
      for (let q = 0; q < 6; q++) busy = (await page.evaluate(() => { window.__arcade.simulate(.5); return !!window.__arcade.snapshot().shot || !!window.__vlStory?.frozen || !!document.querySelector('.story-card:not([hidden])'); })) || busy;
      await page.keyboard.up(k); const p1 = await zip(); n++;
      const d = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); if (!busy && d < .3) stuck.push([x, z, k, +d.toFixed(2)]); }
    check('the spark beat, a grid walked with the arrow pressed at random: 3 s of pushing never moves Zip less than 0.3 m (task P1-Y4)', n >= 10 && !stuck.length, `${n} pushes ${JSON.stringify(stuck)}`); }
  // (task P1-Y4, blind run 54: turns in the spark beat) the drawn view turns by itself at most 30 degrees through 3 s pushes sideways and
  // along the outlook rail (her step 59), and in the garden
  { const head = () => page.evaluate(() => { const C = window.__vlDebug.camera, f = new C.position.constructor(); C.getWorldDirection(f); return Math.atan2(f.x, f.z) * 180 / Math.PI; }), worst = [];
    for (const [x, z, y, keys] of [[4.5, -10.4, -1.36, ['KeyD']], [3.4, -9.0, -1.36, ['KeyA']], [3.4, -9.0, 0, ['KeyW', 'KeyD']], [-2, 0, 1.2, ['KeyA']], [-2, 0, 1.2, ['KeyW', 'KeyA']]]) {
      await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 3.36, y); window.__arcade.simulate(.5); }, [x, z, y]); const h0 = await head();
      for (const k of keys) await page.keyboard.down(k); let mx = 0; for (let q = 0; q < 6; q++) { await page.evaluate(() => window.__arcade.simulate(.5)); mx = Math.max(mx, Math.abs(((await head()) - h0 + 540) % 360 - 180)); } for (const k of keys) await page.keyboard.up(k);
      worst.push([x, z, keys.join('+'), +mx.toFixed(1)]); }
    check('the spark beat: 3 s pushes sideways, along the outlook rail and in the garden turn the drawn view by itself at most 30 degrees (task P1-Y4)', worst.every(w => w[3] <= 30.5), JSON.stringify(worst)); }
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
    // (task P1-V, review B 4: a sign speaks once: Zip reading it lights its own gold edge; no box beside it repeats its words)
    const lit = id => page.evaluate(id => { let on = false; window.__vlDebug.scene.getObjectByName('saying-' + id)?.traverse(o => { if (o.material?.opacity > .5 && o.material?.color?.getHexString() === 'ffd36b') on = true; }); return on; }, id);
    const r = await h.walkTo(f, { near: .8, maxSecs: 60, until: () => page.evaluate(id => window.__vlGuide.reading?.place === id, p.id) });
    const rd = await page.evaluate(() => window.__vlGuide.reading), echo = await page.evaluate(t => [...document.querySelectorAll('.world-label')].some(e => !e.hidden && e.textContent.includes(t)), lines[0]);
    check(`"${p.id}" can be walked to from the bell garden, and read close up: the sign lights, its words in no second box`, r.ok && !!rd && lines.every(x => rd.text.includes(x)) && await lit(p.id) && !echo, JSON.stringify({ r, rd, echo }));
    await shot('saying-' + p.id);
    // (task U, a blind critic: "the harbour log bubble stayed on screen for a dozen screens") read once, its light goes,
    // and stays gone while Zip stands there
    if (p.id === 'harbour-log') { await page.evaluate(() => window.__arcade.simulate(9)); check('a sign\'s light goes once read, and stays gone while Zip stands there', !(await page.evaluate(() => window.__vlGuide.reading)) && !(await lit(p.id))); }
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
  // (task P1-Y2, blind run 52 step 53: "why is the camera staring at the floor now?") round the outlook's court, where a wall behind
  // Zip pulls the lens in to his head (it looked 56-58 degrees down at (4, -3) and (4, -6)): Zip stood at each walkable spot of a 1 m
  // grid there, four ways, the drawn view never looks further down than the follow camera's limit (main.ts FOLLOW_VIEW.downMax)
  { const lim = .6 * 180 / Math.PI, bad = []; let n = 0, max = 0;
    for (let x = 1; x <= 6; x++) for (let z = -8; z <= -2; z++) for (const y of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const d = await page.evaluate(([x, z, y]) => { if (!window.__arcade.walkable(x, z)) return null; window.__arcade.pose(x, z, y, .2, 3.36, y); window.__arcade.simulate(1.2); const C = window.__vlDebug.camera, f = new C.position.constructor(); C.getWorldDirection(f); return +(Math.asin(-f.y) * 180 / Math.PI).toFixed(1); }, [x, z, y]);
      if (d === null) continue; n++; max = Math.max(max, d); if (d > lim + .5) bad.push([x, z, +y.toFixed(2), d]); }
    check('round the outlook\'s court the view never looks at the floor: down at most the follow camera\'s limit (task P1-Y2)', n > 20 && !bad.length, `${n} views, max ${max} deg (limit ${lim.toFixed(1)}) ${JSON.stringify(bad)}`); }
  check('goal asks for the skiff\'s words', /skiff's words \(0 of 2\)/.test(await goal() ?? ''), await goal());
  await o2Start();
  await pose(-4.0, -10.1, 0); await page.waitForTimeout(800);
  // words on the wind: near the outlook they lift off their speakers and drift to Zip
  await sim(4.5);   // (one word lifts off every 1.1 s: the last lands ~3.5 s in)
  check('near the outlook the words lift off their speakers and come to Zip', await page.evaluate(() => window.__vlStory.debug.wordsAt?.every(w => w.landed) ?? false), JSON.stringify(await page.evaluate(() => window.__vlStory.debug.wordsAt)));
  // (task P1-Y4, blind run 54: the brackets framed "toward" and the press took "sink") with two words beside Zip, standing still and turning
  // a little, the word on offer does not flip under the thumb: the button's word holds 0.6 s at least (the press takes the word on offer)
  { const flips = []; let last = null, lastT = 0, tt = 0;
    for (let q = 0; q < 30; q++) { await page.evaluate(() => window.__arcade.simulate(.1)); tt += .1;
      if (q % 6 === 0) await page.evaluate(q => { const s = window.__arcade.snapshot(); window.__arcade.pose(s.position[0], s.position[2], s.view.yaw + (q % 12 ? .06 : -.06), .2, s.view.zoom, s.zipYaw + (q % 12 ? .06 : -.06)); }, q);
      const l = await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.label ?? ''); if (l !== last) { if (last !== null && last && l) flips.push([+tt.toFixed(1), last, l, +(tt - lastT).toFixed(1)]); last = l; lastT = tt; } }
    const quick = flips.filter(f => f[3] < .6);
    const named = (/^Catch “(.+)”$/.exec(await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.label ?? '')) ?? [])[1] ?? null;
    check('two words beside Zip: the word on offer never flips within 0.6 s (task P1-Y4)', !quick.length, JSON.stringify({ flips, named })); }
  check('the first word is on offer in the world: a "Tap" prompt on it, or the one-button action when it is at hand', await waitFor(async () => (await page.evaluate(() => !!document.querySelector('.tap-prompt') && window.__vlGuide.overlay.has('prompt-absorb'))) || await page.locator('.context-act', { hasText: 'Catch' }).isVisible(), 15000, 300));
  await shot('tap-prompt');
  // the ladder: only the obvious try's words (and the decoy) are out; "toward" is not in reach before the first cast
  check('only "rise" and "sink" drift in at first (the fix is never in reach before the try)', await page.evaluate(() => { const w = window.__vlStory.debug.wordsAt.map(x => x.word).sort().join(','); return w === 'rise,sink'; }), JSON.stringify(await page.evaluate(() => window.__vlStory.debug.wordsAt)));
  // "rise" first, leaving the decoy "sink" on the wind (it stays with Zip wherever he goes): a tap on the word itself
  // (task P1-W: the words stand apart on screen (their boxes 32 px apart, their middles at least 56 px) and a word's tap target is
  // its own box plus 12 px, so a finger on a word's middle takes that word: no races, no held clock. P1-G's and P1-V2's guards
  // (70 px clear of any word in front, the clock held from the read to the tap) are gone with the 0.85 m spheres they guarded.)
  const held = async fn => { await page.evaluate(() => window.__arcade.hold(true)); try { return await fn(); } finally { await page.evaluate(() => window.__arcade.hold(false)); } };
  const wordBox = w => page.evaluate(w => (window.__vlStory.debug.wordsAt ?? []).find(x => x.word === w) ?? null, w);
  /** a tap on the word's middle, when the game says a tap there takes it (its box on screen, not dimmed, the view itself there) */
  const tapWord = w => (async () => { const g = await wordBox(w); if (!g?.box || !g.tappable) return false; const x = (g.box[0] + g.box[2]) / 2, y = (g.box[1] + g.box[3]) / 2;
    // (the view itself there, or the target brackets round this very word: a finger on them takes the word they frame)
    if (!(await page.evaluate(([x, y, w]) => { const e = document.elementFromPoint(x, y); return e?.tagName === 'CANVAS' || (!!e?.closest('.target-brackets') && (document.querySelector('.context-act')?.dataset.label ?? '').includes(w)); }, [x, y, w]))) return false; await page.touchscreen.tap(x, y); return true; })();
  /** every two tappable words on the wind: their middles' distance and their boxes' gap on screen (the brief's measure) */
  const apartNow = () => page.evaluate(() => { const L = (window.__vlStory.debug.wordsAt ?? []).filter(x => x.box && x.tappable); let mid = 1e9, gap = 1e9;
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = L[a].box, B = L[b].box; mid = Math.min(mid, Math.hypot((A[0] + A[2] - B[0] - B[2]) / 2, (A[1] + A[3] - B[1] - B[3]) / 2)); gap = Math.min(gap, Math.max(A[0] - B[2], B[0] - A[2], A[1] - B[3], B[1] - A[3])); }
    return { n: L.length, mid: Math.round(mid), gap: Math.round(gap) }; });
  /** the one button (an element over the view: a finger on it never reaches a word), pressed only while it is about `label`, the
   *  clock held from the read to the tap */
  const actClear = (label, tries = 24) => (async () => { for (let i = 0; i < tries; i++) { const ok = await held(async () => { const b = page.locator('.context-act').first();
    if (!(await b.isVisible().catch(() => false)) || !label.test(await b.getAttribute('data-label').catch(() => '') ?? '')) return false; const bb = await b.boundingBox(); if (!bb) return false;
    if (h.INPUT === 'touch') await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await b.click(); return true; });
    if (ok) { await page.waitForTimeout(500); return true; } await sim(.25); } return false; })();
  { const ap = await apartNow(); check('the skiff\'s two words stand apart on screen: their middles at least 56 px, their tap targets (box + 12 px) clear of each other (task P1-W)', ap.n < 2 || (ap.mid >= 56 && ap.gap >= 24), JSON.stringify(ap)); }
  // (task P1-X, blind run 50 held sideways: "the word keeps sliding off screen") the words that came to Zip stand beside him: each
  // whole on screen and drawn at least as tall as on an upright phone (the row's data, echo.ts ROW_BESIDE), the nearest within a
  // quarter of the view's width of his chest; and after he stands still a while they are all still whole on screen
  if (page.viewportSize().width > page.viewportSize().height) {
    const beside = () => page.evaluate(() => { const W = innerWidth, H = innerHeight, d = window.__vlStory.debug, C = window.__vlDebug.camera, p = window.__arcade.snapshot().position, spec = d.wordRow;
      const z = new C.position.constructor(p[0], p[1] + spec.y, p[2]).project(C), zx = (z.x + 1) / 2 * W, zy = (1 - z.y) / 2 * H;
      const L = (d.wordsAt ?? []).filter(x => x.landed).map(w => ({ word: w.word, box: w.box, whole: !!w.box && w.box[0] >= 0 && w.box[2] <= W && w.box[1] >= 0 && w.box[3] <= H, h: w.box ? w.box[3] - w.box[1] : 0, dist: w.box ? Math.round(Math.hypot((w.box[0] + w.box[2]) / 2 - zx, (w.box[1] + w.box[3]) / 2 - zy)) : 1e9 }));
      return { minH: spec.minH, W, L, nearest: Math.min(...L.map(x => x.dist)) }; });
    const b0 = await beside();
    check('held sideways, the words that came to Zip stand beside him: whole on screen, as tall as upright, the nearest within a quarter of the view of him (task P1-X)', b0.L.length > 0 && b0.L.every(w => w.whole && w.h >= b0.minH - 2) && b0.nearest <= b0.W / 4, JSON.stringify(b0));
    await sim(4); const b1 = await beside();
    check('...and standing still, they stay whole on screen (task P1-X)', b1.L.length > 0 && b1.L.every(w => w.whole), JSON.stringify(b1.L));
  }
  const tapsForRise = [];
  for (let i = 0, yaw = 0; i < 8 && !(await carried()).includes('rise'); i++) {
    if (await tapWord('rise')) { await sim(1.4); tapsForRise.push(JSON.stringify(await carried())); continue; }
    yaw += .7; await pose(-4.0, -10.1, yaw); await sim(.6);
  }
  check('absorbed "rise" (a tap on it takes it, not "sink")', (await carried()).includes('rise') && !(await carried()).includes('sink'), JSON.stringify({ carried: await carried(), taps: tapsForRise }));
  // and the plaque on the hull, which stays where it is
  for (const yaw of [0, .8, -.8, 1.6, -1.6, 2.4, -2.4, 3.14]) { await pose(2.4, -10.3, yaw); await sim(.3); if (await page.locator('.context-act', { hasText: '“Skiff”' }).isVisible()) break; }
  if (!(await actClear(/Skiff/))) await act('“Skiff”'); await sim(1.2);
  check('absorbed "Skiff"', (await carried()).includes('Skiff'), JSON.stringify(await carried()));
  check('goal: wake the skiff', /Wake the skiff/.test(await goal() ?? ''), await goal());
  // (task P1-G, blind run 48: "the objectives kept flickering") the goals are never called out over the objective: once the
  // player has started on the skiff (a word caught for it) and the objective has stood a moment, they show once, small, as
  // optional stars in their own place
  { let shotTaken = false;
    const shown = () => page.evaluate(() => (window.__vlLoud?.goalsShown ?? []).find(x => x.id === 'wake-skiff') ?? null);
    await h.until(async () => { const x = await shown(); if (x && !shotTaken) { shotTaken = true; await page.evaluate(() => window.__arcade.simulate(.6)); await shot('goals-skiff'); } return !!x; }, 20);
    const x = await shown(), boxes = await page.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e || e.hidden) return null; const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }; return { chip: r('.star-goals'), goal: r('.goal-line') }; });
    const apart = !boxes.chip || !boxes.goal || boxes.chip[0] >= boxes.goal[2] || boxes.chip[2] <= boxes.goal[0] || boxes.chip[1] >= boxes.goal[3] || boxes.chip[3] <= boxes.goal[1];
    const callouts = await page.evaluate(() => window.__vlLoud.calls.filter(c => /^goals:/.test(c.tag)).length);
    check('the skiff\'s star goals show once, as optional stars in their own place (not the objective\'s), once the player has started on it; never called out over it (tasks J2, P1-V, P1-G)', !!x && x.goals.some(g => /Call its next word before it speaks/.test(g)) && x.goals.some(g => /Find 3 misfires at the outlook/.test(g)) && apart && callouts === 0, JSON.stringify({ x, boxes, callouts }));
    if (!shotTaken) await shot('goals-skiff'); }
  // task U (run 47: "the 'Absorb sink' button sat there and the engine button didn't appear until it was absorbed"):
  // the engine never waits on an optional word. With the skiff's words in hand and "sink" still circling him at the
  // stone, the button is the engine's and "sink" wears its own "Tap" in the world; a tap on the word takes it
  await sim(1.5);
  const both = { clear: await page.evaluate(() => { const g = window.__vlStory.debug.wordsAt.find(x => x.word === 'sink'); const b = document.querySelector('.context-act')?.getBoundingClientRect(); if (!g?.at || !b) return null; const C = window.__vlDebug.camera, v = new C.position.constructor(...g.at).project(C), x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; return !(x > b.left - 8 && x < b.right + 8 && y > b.top - 8 && y < b.bottom + 8); }),
    act: await page.locator('.context-act').getAttribute('data-label').catch(() => null), tap: await page.evaluate(() => window.__vlGuide.overlay.has('prompt-absorb') && !!document.querySelector('.tap-prompt')), sink: await page.evaluate(() => window.__vlStory.debug.wordsAt.some(w => w.word === 'sink')), carried: await carried() };
  check('at the stone with the skiff\'s words, the engine is offered at once while "sink" is still in reach, and "sink" keeps a "Tap" of its own, the button off the word', /engine/.test(both.act ?? '') && both.clear && both.tap && both.sink && !both.carried.includes('sink'), JSON.stringify(both));
  await shot('engine-and-word');
  for (let i = 0; i < 6 && !(await carried()).includes('sink'); i++) { if (!(await tapWord('sink'))) { await page.evaluate(k => window.__arcade.pose(2.4, -10.3, .8 * k, .2, 6, 0), i + 1); } await sim(1.4); }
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
  check('Zip says what he saw, once', await waitFor(() => page.evaluate(() => [...document.querySelectorAll('.thought')].some(t => /going anywhere|Wrong is free/.test(t.textContent ?? ''))), 10000, 300));
  // only now does "toward" come, on the wind across the court, while the engine is open
  check('after the partial outcome, "toward" comes on the wind and is offered', await h.until(() => page.locator('.context-act', { hasText: 'toward' }).isVisible(), 12));
  await act('toward'); await sim(1.4); await settle();
  check('absorbed "toward" with the engine open', (await carried()).includes('toward'), JSON.stringify(await carried()));
  // rung 3, the twist: predict, then cast
  await press(chip('toward')); await sim(.6);
  check('before the cast that ends in "toward", the fan asks for a call (no chances written)', await page.evaluate(() => window.__vlEngine.predicting) && await page.locator('.engine-prompt', { hasText: 'guess' }).isVisible());
  // (task P1-L, review C 2: a call is an inference, not a reading of glyph sizes) every guess on offer the same size, in a
  // row, the favourite not first; and no live preview of what the ring would say while it is edited
  { const f = (await page.evaluate(() => window.__vlEngine.fan)).filter(x => x.word !== 'um'), hs = new Set(f.map(x => x.h)), ys = f.map(x => x.y);
    check('asked to call, every guess on offer is drawn the same size, in one row (nothing to read off the glyphs)', f.length >= 2 && hs.size === 1 && Math.max(...ys) - Math.min(...ys) <= 4, JSON.stringify(f)); }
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
  // (task P1-L, review B 1) then three words come at once, and only the town's counts tell them apart
  // (task P1-G: order-free; the supervisor's runs: "to" and "for" were offered and taken, "over" not within the wait) whichever
  // of the three is offered is taken, until all three are; each must have been offered within the wait
  { const TW = ['to', 'over', 'for'], offeredAt = {};
    for (let s = 0; s < 42 && (await carried()).filter(w => TW.includes(w)).length < 3; s += .25) {
      const lab = await page.locator('.context-act').getAttribute('data-label').catch(() => '') ?? '', w = TW.find(x => new RegExp('\\b' + x + '\\b').test(lab) && !/engine/i.test(lab));
      if (w && !(await carried()).includes(w)) { offeredAt[w] ??= s; if (await actClear(new RegExp('\\b' + w + '\\b'), 4)) { await sim(1.4); await settle(); continue; } }
      await sim(.25); }
    for (const w of TW) check(`then "${w}" comes into reach, one of three, and is offered`, offeredAt[w] !== undefined || (await carried()).includes(w), JSON.stringify({ offeredAt, carried: await carried() })); }
  check('took all three twist words', (await carried()).filter(w => ['to', 'over', 'for'].includes(w)).length === 3, JSON.stringify(await carried()));
  await signsSeen('the skiff\'s twist (to, over, for: the town\'s counts before Blossom)', ['festival']); await shot('twist-signs');
  check('while the ring is edited, nothing previews what it would say (no fan, no chances)', await (async () => { await press(page.locator('.engine-tray button[data-act="clear"]')); for (const w of ['Skiff', 'rise', 'over']) await press(chip(w)); await sim(.4); return (await page.evaluate(() => window.__vlEngine.fan)).length === 0; })(), JSON.stringify(await page.evaluate(() => window.__vlEngine.fan)));
  await shot('no-preview');
  await press(page.locator('.engine-tray button[data-act="clear"]'));
  for (const w of ['Skiff', 'rise', 'to']) await press(chip(w));
  await press(page.locator('.holo-cast')); await sim(4.5); await settle();
  check('"Skiff rise to": the town reads "rise to Blossom" most, so the engine says "Blossom" by itself, and its loop is cracked', (await last())?.said === 'Blossom' && await page.locator('.engine-prompt', { hasText: 'cracked' }).isVisible(), JSON.stringify(await last()));
  await shot('loop-broken');
  // (task P1-G, blind run 48: "festival board stays up while casting") once cast with in view, the sign's close-up folds to a
  // small chip with its title; a tap on the chip brings it back
  { const sg = () => page.evaluate(() => window.__vlGuide.signs), folded = await sg(); let back = null;
    if (folded.chip) { const c = page.locator('.sign-chip'); if (await c.isVisible().catch(() => false)) { if (h.INPUT === 'touch') await c.tap(); else await c.click(); await sim(.3); back = await sg(); } }
    check('after a cast with it in view, the sign\'s close-up folds to a chip, and a tap on the chip brings it back (task P1-G)', folded.chip && folded.folded.some(k => k.includes('festival')) && !!back && !back.chip && back.shown.includes('festival'), JSON.stringify({ folded, back }));
    await shot('sign-chip-back'); }
  // a wrong first try: cast again from the same words
  await press(page.locator('.holo-cast')); await sim(4.5); await settle();
  check('same words in, same guess out', await page.locator('.engine-prompt', { hasText: 'again' }).isVisible());
  await press(chip('Blossom')); await press(page.locator('.holo-cast')); await sim(14);
  check('stars after waking the skiff', await waitFor(() => page.locator('.star-row').isVisible(), 60000));
  { const L = await themeCue('stop-done'); check('the stars banner at the outlook plays a cadence: the last two notes of the place\'s theme (the theme log)', played(L).some(e => e.notes.length === 2), brief(L)); }
  let skiffGoals = null;
  { const goals = await starReasons('wake-skiff', 'skiff\'s');
    check('the skiff\'s goals were earned in this play: the "um" call, and 3 misfires met at the outlook', !!goals && goals.every(r => r.got), JSON.stringify(goals));
    skiffGoals = goals; }
  check('waking the skiff wakes more of the net', await page.evaluate(() => window.__vlNet.awake >= .45), await page.evaluate(() => window.__vlNet.awake));
  await shot('stars');
  await h.stars();
  await rankShows('outlook', 'the outlook');
  // (callouts wait while the engine waits on the player, and for a free place: by the rank, which queues after them, the
  // goal stars have been called out)
  { const calls = await page.evaluate(() => window.__vlLoud.calls.filter(c => c.tag.startsWith('star:wake-skiff')));
    check('each goal star was called out with its reason as it was earned, clear of Zip and every prompt', calls.length === 2 && calls.every(c => c.text === '★' && skiffGoals?.some(r => r.text === c.sub) && c.clear), JSON.stringify(calls)); }
  { const c = await page.evaluate(() => window.__vlLoud.calls.find(x => x.tag === 'combo:long-shot') ?? null);
    check('calling "um" (not the engine\'s favourite) is a combo, called out in Zip\'s slang: THAT\'S THE ONE! (task J2)', !!c && c.text === LOUD.data?.combos['long-shot'].says && c.clear, JSON.stringify(c ?? { call: null, ...await loudWhy('combo:long-shot') })); }
  const ev = (await learning()).filter(e => e.activity === 'wake-skiff' && e.decision === 'next-input');
  check('loop choices logged', ev.length === 2 && ev[0].choice === 'original-only' && !ev[0].correct && ev[1].correct, JSON.stringify(ev.map(e => [e.choice, e.correct, e.first])));
  check('only the first loop choice counts as first try', ev.filter(e => e.first).length === 1, ev.map(e => e.first).join(','));
  check('the evidence names the rules that judged it (version 4)', (await learning()).filter(e => e.activity === 'wake-skiff').every(e => e.rules === 'first-words.wake-skiff.echo@4'));
  check('a wrong call held the Peal (still 2 after "Blossom")', await page.evaluate(() => window.__vlPeal?.points === 2), JSON.stringify(await page.evaluate(() => window.__vlPeal?.log)));
  // task J2: what the skiff did on the way is in the Misfires journal (the hang and the trip home everyone meets, and the
  // loop fed its old words: "Blossom" again)
  { const hits = await misHits(); check('the skiff\'s misfires are recorded as they happen (hang, Bellweather, the same "Blossom" again)', ['hang', 'bellweather', 'deja-vu'].every(c => hits.includes(c)), hits.join(',')); }
  await card('Board');
  if (await page.evaluate(() => !!window.__vlStory.cityRun?.duel)) {
    const seal = () => page.evaluate(() => window.__vlStory.cityRun.duel);
    const panel = page.locator('.sky-duel');
    await panel.waitFor({state:'visible'});
    check('the Warden intercepts boarding', (await seal()).force === 'glare');
    await press(panel.locator('[data-time]'));
    check('hold time on demand', (await seal()).held);
    const answer = async text => {
      const field = panel.locator('input');
      await field.fill(text);
      await field.press('Enter');
      await sim(2.8);
    };
    await answer('a clear glass wall');
    check('light through glass leaves the first bell bound', (await seal()).freed.length === 0);
    await answer('a diamond prism');
    check('the Warden tries silence after refraction', (await seal()).force === 'hush');
    await shot('mooring-hush');
    await press(panel.locator('[data-recall]'));
    await press(panel.locator('[data-memory="bell"]')); await sim(2.8);
    check('the sound of a festival bell breaks the hush', (await seal()).force === 'gale');
    await answer('a lattice of deep roots');
    check('freeing the moorings starts flight without a restart', await beat() === 'fly' && !(await panel.isVisible()));
  }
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
  // (task P1-G, blind run 48: "That flight was over before I figured out I could steer") it opens with a stretch to learn to
  // steer in: petal rings off the middle, flown through by steering; at least 20 s with the craft under the stick; its star
  // goals shown only once that stretch is over
  { const D = FAN.err ? null : (await built('src/worlds/first-words-flight.js')).BLOSSOM_PRACTICE, sh = await page.evaluate(() => (window.__vlLoud?.goalsShown ?? []).find(x => x.id === 'flight:blossom') ?? null);
    check('the first flight opens with a steering stretch: its petal rings flown by steering, 20 s or more under the stick, its star goals shown after it (task P1-G)', !!D && st?.practice?.of === D.sides.length && st.practice.hit === D.sides.length && st.control >= 20 && !!sh, JSON.stringify({ practice: st?.practice, control: st?.control, goals: sh })); }
  check('the odd gate was flown and the sentence still landed', fly.landed && st?.picks?.[1]?.rank > 0, JSON.stringify(st?.said));
  { await page.evaluate(() => window.__arcade.simulate(.5)); const hits = await page.evaluate(() => (window.__vlLoud?.hits ?? []).filter(x => x.stop === 'blossom'));
    check('the odd gate is a misfire card of the flight (task J2)', hits.some(x => ['side-trip', 'full-stop'].includes(x.card)), JSON.stringify(hits)); }
  { await h.until(() => page.evaluate(() => !!window.__vlLoud.calls.find(x => x.tag === 'combo:side-quest')), 8); const c = await page.evaluate(() => ({ call: window.__vlLoud.calls.find(x => x.tag === 'combo:side-quest') ?? null, combos: window.__vlLoud.combos }));
    if (!c.call) { const w = await loudWhy('combo:side-quest'), combos = c.combos; for (const k of Object.keys(c)) delete c[k]; Object.assign(c, { call: null, ...w, combos }); }
    check('an odd gate flown and back on course is a combo: SIDE QUEST! (task J2)', !!c.call && c.call.text === LOUD.data?.combos['side-quest'].says && c.combos.some(x => x.stop === 'blossom' && x.combo === 'side-quest'), JSON.stringify(c)); }
  // (a sentence that ends with forks still ahead is followed by the next, from the same prompt)
  { const words = (st?.said ?? []).map(w => w === FAN.data.BLOSSOM_FAN.endLabel ? '.' : w.toLowerCase()), first = words.slice(0, words.indexOf('.') + 1).join(' ');
    check('the sentence flown is one the gates allow, ended', !FAN.err && !!first && FAN.kit.fanPaths(FAN.data.BLOSSOM_FAN).paths.some(p => p.words.join(' ') === first), (st?.said ?? []).join(' ')); }
  // (run 47: "spotted by drones 3 times when I barely had time to do anything") a light catches only a rider who has
  // had the stick for 3 s and that drone in view for 3 s
  check('no drone spotted the skiff without 3 s of control and 3 s in view', (st?.spots ?? []).every(x => x.control >= 3 && x.seen >= 3), JSON.stringify(st?.spots));
  check('lands on the Blossom Isle', await waitFor(() => page.locator('.star-row').isVisible(), 60000, 500));
  { const L = await themeCue('first-flight'), p = played(L).find(e => e.arrangement === 'warm');
    check('the first flight plays "First Word", warm, as the skiff rises: four rising notes (the theme log)', !!p && p.notes.length >= 4 && p.notes.slice(0, 4).every((n, i, a) => !i || n.midi > a[i - 1].midi), brief(L)); }
  await themeDump('flight');
  { const rows = await page.locator('.star-list li').allTextContents();
    check('the flight\'s stars are for reading the fan (the odd one found and come back), and drones only once they had a fair chance', rows.length === 3 && /odd one/.test(rows[1]) && /^★/.test(rows[1]) && (st.fair > 0 || /^★/.test(rows[2])), rows.join(' / ')); }
  // (task P1-X, blind run 50: "one star?? i thought i went through the rings. says the wind picked the words") each star line after
  // the landing's names its condition and the player's result in plain words; a fan left to the wind says how many forks it chose
  { const rows = await page.locator('.star-list li').allTextContents(), F = (await built('src/worlds/first-words-flight.js')).FAN_STARS;
    check('each of the flight\'s star lines names its condition and the result in plain words; left to the wind it says so, with the count (task P1-X)', rows.length === 3 && rows.slice(1).every(r => /^[★☆]?\s*[A-Z][^:]{4,}: \S/.test(r.trim())) && /Chose the words in flight: /.test(rows[1]) && /drones' light: (never spotted|spotted \d+×)/.test(rows[2]) && F.steered(0, 5) === 'no, the wind chose all 5' && F.steered(2, 5) === '2 of 5, the wind chose 3', rows.join(' / ')); }
  await shot('flight-stars');
  await h.stars();
  check('saved at checkpoint "land"', await save() === 'land', await save());
});

// where to stand to read a note board (task P1-G: the boards moved; from the build's isle data): a metre in front of it, on
// the side of the isle's middle, within its reach
const boardSpot = async id => { const D = await built('src/kit/dress.js'), I = (await built('src/worlds/blossom-isle.js')).BLOSSOM_ISLE, [x, z] = D.entityAt(I, 'note-' + id);
  const e = I.entities.find(q => q.id === 'note-' + id), r = Math.min(1, (e.params?.reach ?? 2.2) - .3), dx = I.center[0] - x, dz = I.center[1] + 3 - z, l = Math.hypot(dx, dz) || 1;
  return [+(x + dx / l * r).toFixed(2), +(z + dz / l * r).toFixed(2)]; };
await segment('isle', async () => {
  if (await beat() !== 'isle') { await open('&title=0&beat=land'); }
  // (the Gate's greeting goes by itself after a read: opened straight at the landing, it may have gone while the isle loaded)
  if (!/Take the clasp/.test(await goal() ?? '')) await card('OK');
  check('island art dressed (kit loaded)', await waitFor(() => page.evaluate(() => !!window.__vlDebug.scene.getObjectByName('island-dressing:blossom-isle')), 60000));
  await shot('arrive');
  await markCheck('blossom', /hatch/, /Show-off/);
  // a tap on the satchel from across the landing walks Zip up to it and takes it (run 29: a tap on it did
  // nothing; 20 steps went on finding that you walk right up first)
  // (task P1-G: from the nearest open ground to that spot: the old spot is no longer walkable since the boards and their paths moved (which solid, not
  // traced), and Zip posed on it could not take a step)
  { const B = [2.3, 53.4], Z = await page.evaluate(([x, z]) => { for (let r = 0; r < 2; r += .2) for (let a = 0; a < 6.28; a += .4) { const p = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (window.__arcade.walkable(...p)) return p; } return [x, z]; }, [2.3 - 5, 53.4 + 3]), y = Math.atan2(-(B[0] - Z[0]), -(B[1] - Z[1]));
    await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 6, y); window.__arcade.simulate(1.5); }, [...Z, y]);
    const xy = await page.evaluate(([x, z]) => { const C = window.__vlDebug.camera, v = new C.position.constructor(x, .9, z).project(C); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, B);
    await page.touchscreen.tap(xy[0], xy[1]);
    const took = await waitFor(async () => { await page.evaluate(() => window.__arcade.simulate(.5)); return page.locator('.satchel-bar:not([hidden])').isVisible(); }, 15000, 300);
    check('a tap on the satchel from across the landing walks Zip there and takes it', took); }
  if (!(await page.locator('.satchel-bar:not([hidden])').isVisible())) { await pose(2.3, 52.6); await act('satchel'); }
  // (task U) what the satchel is for is Zip's thought in passing, not a card with "Got it"
  check('the clasp is explained in passing (no card to confirm)', !(await page.locator('.story-card:not([hidden])').isVisible()) && (await page.evaluate(() => [...window.__vlGuide.thoughtState.shown, window.__vlGuide.thoughtState.showing ?? '', ...window.__vlGuide.thoughtState.queue].join(' '))).includes('clasp for notes'), JSON.stringify(await page.evaluate(() => window.__vlGuide.thoughtState)));
  // take a note; if the press didn't take (seen once in ~5 laptop runs at software frame rates),
  // say what the prompt was (a real dropped press would be a bug) and press again
  const notes = () => page.locator('.satchel-bar .chip.rail').count();
  const take = async (x, z) => { if (typeof x === 'string') [x, z] = await boardSpot(x);
    await pose(x, z); const n = await notes(), before = await page.evaluate(() => { const a = document.querySelector('.context-act'); return `${a?.dataset.label} / ${a?.dataset.action} / hidden=${a?.hidden}`; });
    await act('Take'); await page.evaluate(() => window.__arcade.simulate(.5));
    if ((await notes()) === n) { check(`a press on "Take the note" at ${x},${z} took the note`, false, `prompt was: ${before}; retrying`, 'warn'); await act('Take'); }
  };
  // Mira's torn page + the old poster (the tempting pair: both say bell gardens). Task P1-L2, the Gate on the ring: after
  // "Gate, take the …" the two pull two ways (the bell gardens, the Old Bridge), so its engine can't pick a next word
  // (task P1-W, blind run 49: "it still says 5 of 6 unread, but I read like four of them") a board in reach with its text up a
  // moment counts as read, standing or walking: the counter goes down by one
  { const [x, z] = await boardSpot('ferry'); const before = await goal(); await pose(x, z); await page.evaluate(() => window.__arcade.simulate(1.6)); const after = await goal();
    const n = t => +(/\((\d+) of \d+/.exec(t ?? '') ?? [])[1];
    check('reading a board counts it: the notes counter goes down by one (task P1-W)', n(after) === n(before) - 1, `${before} -> ${after}`); }
  // (task P1-Y, blind runs 49-51: "I didn't know how many I had to read, where the others were, and I kept looping back") the
  // Gate's arch shows a lamp per board (read lit, the satchel's large); a press while a board's text is up reads it; "Turn toward
  // the goal" and a one-second push stop Zip at the arrow's board with it read; a board left in reach unread is not pointed at again
  { const I = await built('src/worlds/blossom-isle.js'), D = await built('src/kit/dress.js'), B = I.BLOSSOM_ISLE.entities.filter(e => e.kind === 'note-board').map(e => ({ id: e.params.note, at: D.entityAt(I.BLOSSOM_ISLE, e.id), reach: e.params.reach }));
    const readNow = () => page.evaluate(() => window.__vlIsleRead?.() ?? []), named = b => b ? B.find(x => Math.hypot(x.at[0] - b[0], x.at[1] - b[1]) < 1)?.id ?? null : null;
    const lamps = await page.evaluate(() => window.__vlGateLamps?.() ?? []), r0 = await readNow(), bag0 = await notes();
    check('the Gate\'s arch carries a lamp per note board: lit once read, large while in the satchel; no counter on the screen beside the goal (task P1-Y)', lamps.length === B.length && lamps.filter(x => x !== 'unread').length === r0.length && lamps.filter(x => x === 'carried').length === bag0 && !(await page.locator('.goal-line .note-marks, .board-pip').count()), JSON.stringify({ lamps, read: r0, bag0, goal: await goal() }));
    { const pb = ['warden', 'poster', 'mira', 'gossip'].find(id => !r0.includes(id)), [x, z] = await boardSpot(pb); const r = await page.evaluate(([x, z, pb, tx]) => { window.__arcade.pose(x, z, 0, .2, 6, 0); window.__arcade.simulate(.2); const was = (window.__vlIsleRead?.() ?? []).includes(pb), label = [...document.querySelectorAll('.world-label')].some(e => !e.hidden && e.textContent.startsWith(tx));
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftLeft' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift', code: 'ShiftLeft' })); return { board: pb, was, label, now: (window.__vlIsleRead?.() ?? []).includes(pb) }; }, [x, z, pb, { warden: 'Unsigned', poster: 'Old festival', mira: 'Mira', gossip: 'Tea-stall' }[pb]]);
      check('a press while a board\'s text is up reads it at once (task P1-Y)', !r.was && r.label && r.now, JSON.stringify(r)); }
    { const k = B.find(b => b.id === 'keeper'), [x, z] = await boardSpot('keeper');
      const r = await page.evaluate(([x, z, kx, kz]) => { window.__arcade.pose(x, z, 0, .2, 6, 0); window.__arcade.simulate(.25); const inRead = (window.__vlIsleRead?.() ?? []).includes('keeper');
        const ax = x + (x - kx) * 3.5 / Math.hypot(x - kx, z - kz), az = z + (z - kz) * 3.5 / Math.hypot(x - kx, z - kz); window.__arcade.pose(ax, az, 0, .2, 6, 0); window.__arcade.simulate(.6);
        const b = window.__vlGuide.beaconAt; return { readThen: inRead, read: (window.__vlIsleRead?.() ?? []).includes('keeper'), beacon: b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null, at: [ax, az] }; }, [x, z, k.at[0], k.at[1]]);
      check('a board walked away from unread is not pointed at again; it still counts as unread (task P1-Y)', !r.readThen && !r.read && named(r.beacon) !== 'keeper', JSON.stringify(r)); }
    { const before = await readNow(), b = await page.evaluate(() => { const v = window.__vlGuide.beaconAt; return v ? [v.x, v.z] : null; }), to = named(b), t = B.find(q => q.id === to);
      let r = null;
      if (t) { const away = [t.at[0] + 2.4 * Math.sign(I.BLOSSOM_ISLE.center[0] - t.at[0] || 1), t.at[1] + 1.2]; const spot = await page.evaluate(([x, z]) => { for (let d = 0; d < 1.5; d += .25) for (let a = 0; a < 6.28; a += .5) { const p = [x + Math.cos(a) * d, z + Math.sin(a) * d]; if (window.__arcade.walkable(...p)) return p; } return [x, z]; }, away);
        await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, Math.PI, .2, 6, Math.PI); window.__arcade.simulate(.3); document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(1.2); }, spot);
        await page.keyboard.down('KeyW'); await page.evaluate(() => window.__arcade.simulate(1)); await page.keyboard.up('KeyW'); await page.evaluate(() => window.__arcade.simulate(.1));
        const p = await h.player(); r = { board: to, from: spot, at: [+p[0].toFixed(2), +p[2].toFixed(2)], dist: +Math.hypot(p[0] - t.at[0], p[2] - t.at[1]).toFixed(2), reach: t.reach, read: (await readNow()).includes(to), before }; }
      check('"Turn toward the goal" and a one-second push stop Zip at the arrow\'s board, in reach, with it read (task P1-Y)', !!r && r.dist <= r.reach && r.read, JSON.stringify(r)); await shot('board-stop'); } }
  // (task P1-X, blind run 50: "ugh the goal arrow keeps flipping me around") walked across the isle, the arrow changes its board
  // only when that board is read or another is BLOSSOM_ARROW.keepM m nearer (never back and forth); and "Turn toward the goal",
  // pressed at spots round the rim, never leaves the view facing a drop within 3 m
  { const D = await built('src/kit/dress.js'), I = (await built('src/worlds/blossom-isle.js')), keep = I.BLOSSOM_ARROW?.keepM ?? 4;
    const B = I.BLOSSOM_ISLE.entities.filter(e => e.kind === 'note-board').map(e => ({ id: e.params.note, at: D.entityAt(I.BLOSSOM_ISLE, e.id) }));
    const name = b => b ? B.find(x => Math.hypot(x.at[0] - b[0], x.at[1] - b[1]) < 1)?.id ?? 'other' : null;
    const seq = [], bad = []; let was = null, wasN = null, wasGoal = null;
    for (let x = -5.5; x <= 6.5; x += .5) { const z = 49.6; if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [x, z]))) continue;
      await page.evaluate(([x, z]) => { window.__arcade.pose(x, z, -Math.PI / 2, .2, 6, -Math.PI / 2); window.__arcade.simulate(.55); }, [x, z]);
      const b = await page.evaluate(() => { const v = window.__vlGuide.beaconAt; return v ? [v.x, v.z] : null; }), to = name(b), g = await goal(), n = +(/\((\d+) of \d+/.exec(g ?? '') ?? [])[1], read = await page.evaluate(() => window.__vlIsleRead?.() ?? []);
      if (was && to !== was && n === wasN && !read.includes(was)) { const d = id => { const q = B.find(y => y.id === id); return q ? Math.hypot(q.at[0] - x, q.at[1] - z) : 0; }; if (d(was) - d(to) < keep - .6) bad.push({ x, from: was, to, dFrom: +d(was).toFixed(1), dTo: +d(to).toFixed(1), goal: g, wasGoal, read }); }
      if (to !== was) seq.push(`${x}:${to}`); was = to; wasN = n; wasGoal = g; }
    const flips = seq.filter((s, i) => i > 1 && s.split(':')[1] === seq[i - 2].split(':')[1]).length;
    check('walked across the isle, the arrow keeps its board until it is read or another is 4 m nearer, never back and forth (task P1-X)', !bad.length && !flips, JSON.stringify({ seq, bad, flips }));
    const rim = [];
    for (let a = 0; a < 6.28; a += .785) { const x = I.BLOSSOM_ISLE.center[0] + Math.cos(a) * 7.6, z = I.BLOSSOM_ISLE.center[1] + Math.sin(a) * 7.6; if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [x, z]))) continue;
      // (facing out over the edge first, as a player looking at the view)
      const out = Math.atan2(-(x - I.BLOSSOM_ISLE.center[0]), -(z - I.BLOSSOM_ISLE.center[1])) + Math.PI;
      await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 6, y); window.__arcade.simulate(.6); }, [x, z, out]);
      await page.evaluate(() => { document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(1.2); });
      rim.push(await page.evaluate(([x, z]) => { const C = window.__vlDebug.camera, f = new C.position.constructor(); C.getWorldDirection(f); f.y = 0; f.normalize(); let drop = null; for (let d = .5; d <= 3.01; d += .25) if (window.__vlDropAt(x + f.x * d, z + f.z * d)) { drop = d; break; } return { at: [+x.toFixed(1), +z.toFixed(1)], drop }; }, [x, z])); }
    check('"Turn toward the goal" pressed at spots round the rim never leaves the view facing a drop within 3 m (task P1-X)', rim.length >= 4 && rim.every(r => r.drop === null), JSON.stringify(rim)); }
  await take('mira');
  // (task P1-W, blind run 49 talked to the Gate with one note and got its stammer) with one note the Gate's button is not
  // offered, and at the Gate the objective says it wants two
  await pose(0, 49.2); await page.evaluate(() => window.__arcade.simulate(.6));
  check('with one note, "Talk to the Gate" is not offered, and the objective says to take two notes to the Gate (task P1-W)', !(await page.locator('.context-act:not([hidden])', { hasText: 'Gate' }).isVisible()) && /Take two notes to the Gate/.test(await goal() ?? ''), `${await page.locator('.context-act').getAttribute('data-label').catch(() => null)} / ${await goal()}`);
  await take('poster');
  check('satchel holds two notes', (await page.locator('.satchel-bar .chip.rail').count()) === 2);
  // (task P1-Y3, blind run 53: three 5 s pushes after "Turn toward the goal" carried her past the Gate's stone and back) with two notes,
  // the arrow and a long push from across the lawn stop Zip at the stone, the Gate's button up; and standing still a moment, the
  // way to the goal shows in the world: motes along it, the first ones at his feet on screen
  { const r = await page.evaluate(() => { window.__arcade.pose(6.6, 51.5, Math.PI / 2, .2, 3.36, Math.PI / 2); window.__arcade.simulate(1.2); const W = window.__vlWayDrawn?.(), C = window.__vlDebug.camera, V = C.position.constructor;
      const near = (W?.drawn ?? []).filter(([x, , z]) => Math.hypot(x - W.zip[0], z - W.zip[1]) <= 3.2), on = near.filter(([x, y, z]) => { const v = new V(x, y, z).project(C); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; }).length;
      return { marks: W?.drawn.length ?? 0, near: near.length, on, strength: W?.strength }; });
    check('standing still a moment, the way to the goal shows in the world: motes along it, the first at Zip\'s feet on screen (task P1-Y3)', r.marks >= 6 && r.on >= 2 && r.strength > .8, JSON.stringify(r)); }
  { await page.evaluate(() => { document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(1.2); });
    await page.keyboard.down('KeyW'); await page.evaluate(() => window.__arcade.simulate(4)); const mid = await page.evaluate(() => ({ at: window.__arcade.snapshot().position, act: document.querySelector('.context-act:not([hidden])')?.dataset.label ?? '' })); await page.keyboard.up('KeyW'); await page.evaluate(() => window.__arcade.simulate(.3));
    const d = Math.hypot(mid.at[0] - 0, mid.at[2] - 47.7);
    check('with two notes, "Turn toward the goal" and a 4 s push stop Zip at the Gate\'s stone, its button up (task P1-Y3)', d < 1.6 && /Gate/.test(mid.act), JSON.stringify({ at: mid.at.map(v => +v.toFixed(2)), d: +d.toFixed(2), act: mid.act })); await shot('gate-stop'); }
  // (task P1-Y4) held at the Gate's stone, a 1 s push each way still moves Zip at least 0.5 m
  { const res = []; let gd = null; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) { await page.evaluate(() => { window.__arcade.pose(4, 48.5, Math.PI / 2, .2, 3.36, Math.PI / 2); window.__arcade.simulate(.3); document.querySelector('.beacon-edge')?.click(); window.__arcade.simulate(1); });
      await page.keyboard.down('KeyW'); await page.evaluate(() => window.__arcade.simulate(3)); await page.keyboard.up('KeyW'); await page.evaluate(() => window.__arcade.simulate(.2));
      const p0 = await zip(); if (k === 'KeyW') gd = { at: p0.map(v => +v.toFixed(2)), goal: await goal(), act: await page.evaluate(() => document.querySelector('.context-act:not([hidden])')?.dataset.label ?? '') }; await page.keyboard.down(k); await page.evaluate(() => window.__arcade.simulate(1)); await page.keyboard.up(k); const p1 = await zip(); res.push(+Math.hypot(p1[0] - p0[0], p1[2] - p0[2]).toFixed(2)); if (k === 'KeyW') gd.to = p1.map(v => +v.toFixed(2)); }
    check('held at the Gate\'s stone: a 1 s push each way moves Zip at least 0.5 m (task P1-Y4)', res.every(d => d >= .5), JSON.stringify({ res, forward: gd })); }
  // (task P1-Y3, blind run 53: "the camera kept swinging around on its own after I walked") a long push half sideways: the view turns
  // by itself at most 30 degrees
  { const y0 = await page.evaluate(() => { window.__arcade.pose(3, 51.5, 0, .2, 3.36, 0); window.__arcade.simulate(.5); return window.__vlDebug.camState.yaw; });
    await page.keyboard.down('KeyW'); await page.keyboard.down('KeyD'); await page.evaluate(() => window.__arcade.simulate(4)); await page.keyboard.up('KeyD'); await page.keyboard.up('KeyW');
    const y1 = await page.evaluate(() => { window.__arcade.simulate(.5); return window.__vlDebug.camState.yaw; }), d = Math.abs(((y1 - y0) * 180 / Math.PI + 540) % 360 - 180);
    check('a 4 s push half sideways: the view turns by itself at most 30 degrees (task P1-Y3)', d <= 30.5, `${d.toFixed(1)} deg`); }
  await pose(0, 49.2); await act('Gate');
  await card('Can\'t tell'); await card('going'); await page.waitForTimeout(1500);
  check('two notes that pull two ways leave the Gate stammering, both places named with the notes they came from (tasks P1-L2, P1-W)', await waitFor(() => page.locator('.story-card:not([hidden])', { hasText: /Bell gardens, says Mira's torn page\. Old Bridge, says the old poster/ }).isVisible(), 15000, 300), await page.locator('.story-card:not([hidden])').textContent().catch(() => ''));
  check('the guess shows with the notes, marked once the Gate has gone where they say (run 19: "my picks all got the same reply")', await page.locator('.satchel-bar .guess.right', { hasText: 'Can\'t tell' }).isVisible(), await page.locator('.satchel-bar').textContent());
  await shot('gate-stammer');
  await card('Swap'); await page.waitForTimeout(1200);
  // (task P1-W) the first hint after a miss: Zip thinks which kind of note is missing (free: a thought)
  check('after the first miss Zip thinks what kind of note is missing (the hint ladder, task P1-W)', await waitFor(() => page.evaluate(() => { window.__arcade.simulate(.3); const T = window.__vlGuide.thoughtState; return [...T.shown, T.showing ?? '', ...T.queue].some(x => /^(A way, but to where|A place, but which way up|It wants two notes that agree)/.test(x ?? '')); }), 15000, 300));
  // put Mira's page back from the satchel itself, wherever Zip stands (run 24 quit walking back to swap): the poster with the
  // tea-stall's chalkboard (no way in it) takes it last year's way, onto the sky where the bridge was, then the seal comes back
  await press(page.locator('.satchel-bar button[data-action="unload.0"]')); await page.waitForTimeout(400);
  check('a note in the satchel goes back to its board with a tap on it, from anywhere', (await notes()) === 1, `${await notes()} notes in the satchel`);
  await take('gossip');
  await pose(0, 49.2); await act('Gate');
  await card('Old Bridge'); await page.waitForTimeout(1500);
  check('a stale note opens the Gate onto empty sky (the view shows in the arch)', await waitFor(() => page.evaluate(() => { const v = window.__vlDebug.scene.getObjectByName('gate-view'); return !!v?.visible && v.material.opacity > .8; }), 15000));
  check('the stale guess is marked right with the note it came from', await page.locator('.satchel-bar .guess.right', { hasText: 'Old Bridge' }).isVisible(), await page.locator('.satchel-bar').textContent());
  await shot('gate-stale');
  await card('Swap'); await page.waitForTimeout(1200);
  check('the view goes and the seal comes back after a swap', await waitFor(() => page.evaluate(() => !window.__vlDebug.scene.getObjectByName('gate-view')?.visible), 15000));
  // (task P1-W) the second hint: the board with what is missing glows and the objective's arrow points at it
  { const g2 = await goal(), at = await page.evaluate(() => window.__vlGuide.beaconAt ? [window.__vlGuide.beaconAt.x, window.__vlGuide.beaconAt.z] : null), mira = await boardSpot('mira');
    check('after the second miss the board with what is missing is lit and the arrow points at it (task P1-W)', /lit board/.test(g2 ?? '') && !!at && Math.hypot(at[0] - mira[0], at[1] - mira[1]) < 2.5, `${g2} ${JSON.stringify(at)} mira ${mira}`); }
  // the way (keeper's notice) with the where (Mira's page) opens it
  await press(page.locator('.satchel-bar button[data-action="unload.0"]')); await page.waitForTimeout(400);
  await press(page.locator('.satchel-bar button[data-action="unload.0"]')); await page.waitForTimeout(400);
  await take('mira'); await take('keeper');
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
    await starReasons('blossom-gate', 'Gate\'s');
    await h.stars();
    await page.evaluate(() => window.__arcade.simulate(4));
    check('Zip says what fed the Peal once the Gate stops talking (run 41: the line was dropped and nobody linked the bells to the calls)', await waitFor(() => page.evaluate(() => { window.__arcade.simulate(.5); return (window.__vlPeal?.thoughts?.shown ?? []).some(x => /keep score|before I said it/.test(x)); }), 30000, 300), await page.evaluate(() => 'shown: ' + JSON.stringify(window.__vlPeal?.thoughts?.shown)));
    const ord = (await learning()).filter(e => e.activity === 'blossom-gate' && e.decision === 'literal-prediction');
    check('the prediction is logged (wrong: "where Mira is")', ord.length === 1 && !ord[0].correct && ord[0].choice === 'gardens', JSON.stringify(ord));
  }
  { const hits = await misHits(); check('the Warden\'s planted sign is a misfire card: the East Falls cage (task J2)', hits.includes('east-falls'), hits.join(',')); }
  check('saved at checkpoint "gate-open"', await save() === 'gate-open', await save());
  check('goal: call Mira', /Call Mira/.test(await goal() ?? ''), await goal());
  // (panned by where the lantern is in the view: straight ahead it is 0, so the side itself is not asserted)
  { const L = await themeCue('beacon'); check('her beacon on the isle plays "Follow my lights", quieter, panned toward the lantern (the theme log)', played(L).some(e => e.level < 1 && typeof e.pan === 'number' && Math.abs(e.pan) <= .8 && e.notes.length >= 4), brief(L) + ' level ' + played(L).map(e => e.level).join()); }
  await themeDump('isle');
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
  // every word, by reflex, in the order heard: the Warden's "Surrender." goes on its line too and comes back out
  for (const w of ['Channel', 'Surrender', 'Mira', "it's"]) await press(page.locator('.relay-console .chip', { hasText: w }));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(600);
  check('reading the Warden\'s word too sends it back out (the jam plays out)', /surrender/i.test(await page.locator('.relay-read').textContent()), await page.locator('.relay-read').textContent());
  // run 27: a wrong send cleared every pick; now they stay, so taking out the Warden's word is one tap
  check('a wrong send keeps the words picked', await page.locator('.relay-console .chip.picked').count() === 4, String(await page.locator('.relay-console .chip.picked').count()));
  // (task P1-L2, the relay on the ring) with only the channel before "it's", it goes the way its log goes most
  await press(page.locator('.relay-console .chip', { hasText: 'Surrender' })); await press(page.locator('.relay-console .chip', { hasText: 'Mira' }));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(600);
  check('"Channel 7. it\'s" alone goes the way its log goes most: "It\'s over." (the context decides its next word)', /it's over/i.test(await page.locator('.relay-read').textContent()), await page.locator('.relay-read').textContent());
  // and the order counts: Mira, then it's
  await press(page.locator('.relay-console .chip', { hasText: "it's" })); await press(page.locator('.relay-console .chip', { hasText: 'Mira' })); await press(page.locator('.relay-console .chip', { hasText: "it's" }));
  check('its line reads in the order put on: Channel 7. Mira, it\'s', (await page.locator('.relay-console .relay-line .chip.picked').allTextContents()).join(' ') === "Channel 7. Mira, it's", (await page.locator('.relay-console .relay-line .chip.picked').allTextContents()).join(' '));
  await press(page.locator('.relay-console button', { hasText: 'Send' })); await page.waitForTimeout(600);
  // run 23: "I never saw what word the relay put in the … slot"; and the Warden's word looks like the others
  check('the relay makes its next word into the gap before Mira answers', await page.locator('.relay-console .chip.made', { hasText: 'Zip' }).isVisible().catch(() => false), await page.locator('.relay-read').textContent().catch(() => ''));
  // (task U) the made word is read, then it goes on to Mira by itself; its button goes sooner
  { const l = page.locator('.relay-console button', { hasText: 'Hear Mira' }); check('"Hear Mira" goes on by itself (a draining button)', await l.evaluate(b => b.classList.contains('go-on'), null, { timeout: 3000 }).catch(() => false)); if (await l.isVisible().catch(() => false)) await press(l).catch(() => {}); }
  // (task P1-Y3, blind run 53: "after reaching Mira the objective still said 'Call Mira from the relay'") once she answers, the call is made
  { const g0 = await goal(); check('once Mira answers, the objective no longer asks to call her, and the relay is not offered again (task P1-Y3)', !/Call Mira/.test(g0 ?? '') && !(await page.locator('.context-act:not([hidden])', { hasText: 'relay' }).isVisible().catch(() => false)), `${g0}`); }
  await card('coming'); await page.waitForTimeout(1200);
  check('relay stars', await waitFor(async () => await page.locator('.star-row').isVisible() || (await page.evaluate(() => window.__vlGuide.starred)).some(t => /Mira heard/.test(t)), 15000, 300), JSON.stringify(await page.evaluate(() => window.__vlGuide.starred)));
  await starReasons('relay-contact', 'relay\'s');
  await shot('relay-stars');
  await h.stars();
  await rankShows('blossom', 'Blossom Isle');
  // (task P1-V: what follows a stop's last banner waits for its rank and Zip's line about it, at most secs.rankHold game s)
  await h.until(async () => /Board the skiff to Loom Isle/.test(await goal() ?? ''), (LOUD.data?.secs?.rankHold ?? 12) + 2);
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
  check('…and Tavi says what it does, as a joke in passing: his name cut to a piece, “Ta” (P1-S, review D 7)', await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Tavi: .*Just “Ta”/.test(x)), 6000, 200), await page.evaluate(() => window.__vlGuide.barkOf('Tavi')));
  check('the next piece to lift pulses; no sentence tells how (the rail counts)', (await page.locator('.loom-console .chip.next').count()) === 1 && !(await page.locator('.loom-console p').count()) && /0 of 8/.test(await page.locator('.loom-console .loom-count').innerText()), await page.locator('.loom-console').innerText());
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
  // (task P1-L3) every gap is a rules action of its own (the right marks are derived from the spools: kit/cuts.ts), and
  // the button is the rules' cut, whatever is marked
  check('every gap is a rules action of its own (gap.<word>.<letter>), and the button is the cut', (await page.locator('.loom-console button[data-act="cut"]').getAttribute('data-action')) === 'cut'
    && (await page.locator('.loom-console .loom-gap[data-gap]').evaluateAll(els => els.every(e => /^gap\.\d+\.\d+$/.test(e.dataset.action ?? '') && e.dataset.action === 'gap.' + e.dataset.gap.replace(':', '.')))), await page.locator('.loom-console button[data-act="cut"]').getAttribute('data-action'));
  // a tester's reasoning (runs 41-45): "Tavi is a name so it splits, enchanted is kinda rare": Ta|vi and enchant|ed
  await press(page.locator('.loom-gap[data-gap="1:2"]')); await press(page.locator('.loom-gap[data-gap="4:7"]')); await page.waitForTimeout(300);
  check('the marks show, and the count follows them (8 pieces)', (await page.locator('.loom-gap.on').count()) === 2 && /8 pieces/.test(await page.locator('.loom-count').innerText()), await page.locator('.loom-count').innerText());
  await shot('loom-marks');
  await press(page.locator('.loom-console button[data-act="cut"]')); await page.waitForTimeout(600);
  // (task P1-L3) before it shows its cut, the loom asks what its eight slots still hold: the words as the player cut them,
  // their own count beside them. The tester counts their own 8 pieces in 8 slots and taps "Free" (all of it held)
  check('then, before the loom shows its cut, it asks which word its eight slots still hold first: the words as cut (Ta|vi, enchant|ed), "8 pieces · 8 slots"', await page.locator('.loom-console .loom-hear button[data-action="hear.0"]').isVisible()
    && (await page.locator('.loom-console .loom-hear button').count()) === loomC.jammed.text.split(' ').length && /8 pieces · 8 slots/.test(await page.locator('.loom-console .loom-count').innerText())
    && (await page.locator('.loom-console .loom-hear button[data-hear="1"] i').count()) === 1 && (await page.locator('.loom-console .loom-hear button[data-hear="4"] i').count()) === 1, await page.locator('.loom-console').innerText());
  await shot('loom-hear');
  await press(page.locator('.loom-console .loom-hear button[data-hear="0"]')); await page.waitForTimeout(600);
  check('the loom cuts, and both sets of cuts show together: 2 shared, "en|" its own', (await page.locator('.loom-gap.both').count()) === 2 && (await page.locator('.loom-gap.missed').count()) === 1 && !(await page.locator('.loom-gap.extra').count()), JSON.stringify(await page.locator('.loom-gap').evaluateAll(els => els.map(e => e.className))));
  check('the loom shows the split and the overflow: 9 pieces, 8 slots', await page.locator('.loom-spill').isVisible() && /9 pieces/.test(await page.locator('.loom-console').innerText()) && (await page.locator('.loom-slot.full').count()) === 8, await page.locator('.loom-console .relay-read').first().innerText());
  check('the spools the pieces came from light up', (await page.locator('.loom-spool.lit').count()) === new Set(loomC.jammed.pieces.flat().map(x => x.toLowerCase())).size, await page.locator('.loom-spool.lit').count());
  // (task P1-L3: the oldest fall off the left, as on Zip's ring; it was the end that spilled before)
  check('the oldest piece falls off the left of the rail ("Free"), and the loom says what it still hears', (await page.locator('.loom-spill .loom-fell').allInnerTexts()).join(' ') === loomC.jammed.pieces.flat().slice(0, 1).join(' ')
    && /fell off\. It hears “Tavi from the enchanted loom”/.test(await page.locator('.loom-console .relay-read').first().innerText()), (await page.locator('.loom-spill .loom-fell').allInnerTexts()).join(' ') + ' / ' + await page.locator('.loom-console .relay-read').first().innerText());
  await shot('loom-split');
  // (task R, audit I3) the split goes on by itself, and the call moves onto Zip's own ring: the jam's words lift off their
  // board into his tray, and his engine opens before the loom, its ring counting the loom's eight pieces
  const rsim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2);
  const rready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
  const rsettle = async (max = 40) => { for (let t2 = 0; t2 < max && !(await rready()); t2 += .25) await rsim(.25); return rready(); };
  const rchip = w => page.locator(`.holo-chip[data-w="${w}"]`);
  const rlast = () => page.evaluate(() => window.__vlEngine.last);
  check('the console goes on to Zip\'s ring by itself: his engine opens before the loom, its ring counting eight pieces', await waitFor(async () => { await rsim(.25); return page.evaluate(() => !!document.querySelector('.engine-tray:not([hidden])') && window.__vlEngine?.room === 8); }, 40000, 200), JSON.stringify(await page.evaluate(() => window.__vlEngine && { room: window.__vlEngine.room, ring: window.__vlEngine.ring })));
  check('the jam\'s words lift off its board into his tray (Loom, free, Tavi, the, Unhex)', await waitFor(async () => { await rsim(.3); return (await page.locator('.engine-tray .holo-chip').count()) === 5; }, 20000, 200), (await page.locator('.engine-tray .holo-chip').allInnerTexts()).join(' '));
  await rsettle();
  check('each word shows its cuts before it goes on: "Tavi" Ta|vi, "Unhex" Un|hex, "Loom" whole', (await rchip('Tavi').locator('.cut').count()) === 1 && (await rchip('Unhex').locator('.cut').count()) === 1 && !(await rchip('Loom').locator('.cut').count()), '');
  check('the jam\'s board is in the world, by the loom (what the engine read is written where the player walks)', await page.evaluate(() => { let n = 0; window.__vlDebug.scene.traverse(o => { if (o.name === 'saying-stuck' || o.name === 'saying-patterns') n++; }); return n === 2; }));
  await shot('ring-open');
  // (task P1-L3: eight pieces of room) the ring counts pieces, not words: five words sit on seven pieces
  for (const w of ['Loom', 'free', 'Tavi', 'the', 'Unhex']) await press(rchip(w));
  await rsim(.3);
  check('the ring counts pieces, not words: "Loom free Tavi the Unhex", five words, sits on 7 of its 8 pieces', JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)) === JSON.stringify(['Loom', 'free', 'Ta', 'vi', 'the', 'Un', 'hex']), JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)));
  await press(page.locator('.engine-tray button[data-act="clear"]')); await rsim(.3);
  // the obvious try: the jam's own words, left for the engine to finish
  for (const w of ['Loom', 'free', 'Tavi']) await press(rchip(w));
  check('"Loom free Tavi" sits on four of the eight pieces', JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)) === JSON.stringify(['Loom', 'free', 'Ta', 'vi']), JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)));
  await press(page.locator('.holo-cast'));
  { let t2 = 0; for (; t2 < 8 && !(await page.evaluate(() => !!window.__vlEngine.last)); t2 += .25) await rsim(.25); await rsim(2.2); await shot('ring-falling'); }
  await rsettle();
  // (task P1-L3) eight words, but eleven pieces: the name falls off, and "Tavi" is cut through
  { const l = await rlast(); check('the engine finishes it with the jam\'s tail; its words take room and the oldest pieces fall off the left: the loom hears "vi from the enchanted Loom." and forgets', l?.outcome === 'forgot' && l.fell?.join() === 'Loom,free,Ta' && l.heard?.join(' ') === 'vi from the enchanted Loom .', JSON.stringify(l)); }
  check('what the loom heard is said, the start of the line gone', /vi from the enchanted Loom\./.test(await page.locator('.engine-prompt').innerText()), await page.locator('.engine-prompt').innerText());
  check('the cast that forgot is not judged (the twist is not a wrong answer)', !(await learning()).some(e => e.activity === 'loom-ring'), JSON.stringify((await learning()).filter(e => e.activity === 'loom-ring')));
  // (task P1-L, review B 1) three words at the twist; what Tavi's call says after each decides which leaves room
  check('then Tavi calls out, and "please", "now" and "soon" lift off the call into his tray', await waitFor(async () => { await rsim(.3); return (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Tavi: .*free me now/i.test(x)) && await rchip('now').count() > 0 && await rchip('soon').count() > 0 && await rchip('please').count() > 0; }, 20000, 200), JSON.stringify(await page.evaluate(() => window.__vlGuide.barked.slice(-2))));
  // (task P1-L3: a common word is one piece; names and rare words are wound)
  check('"please" is one piece in the tray (a common word on its own spool)', (await rchip('please').locator('.cut').count()) === 0, await rchip('please').innerText().catch(() => ''));
  await rsettle(); await shot('ring-tavi');
  await signsSeen('the loom ring\'s twist (now, soon, please: what the boards say after Tavi)', ['stuck', 'patterns']);
  // the trusted line, rewritten so the engine's own word fits: "Loom free Tavi now" (5) + its "the end" (1) = 6
  await press(rchip('now'));
  check('"Loom free Tavi now": five of eight pieces, room for the engine\'s end', JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)) === JSON.stringify(['Loom', 'free', 'Ta', 'vi', 'now']), JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)));
  await press(page.locator('.holo-cast'));
  for (let t2 = 0; t2 < 30 && !(await page.locator('.star-row').first().isVisible()); t2 += .5) await rsim(.5);
  { const l = await rlast(); check('the engine adds only its end, nothing falls off, and the loom frees Tavi', l?.outcome === 'awake' && !l.fell?.length && l.heard?.join(' ') === 'Loom free Tavi now .', JSON.stringify(l)); }
  await page.locator('.star-row').first().waitFor({ timeout: 30000 });
  check('loom stars', await page.locator('.star-row').first().isVisible());
  // (the rows come in one by one and the banner may go by itself: the most rows seen at once)
  const bannerRows = async () => { let n = 0; for (let t2 = 0; t2 < 30; t2++) { n = Math.max(n, await page.locator('.star-list li').count()); if (n >= 3) break; await page.waitForTimeout(150); } return n; };
  const loomRows = await bannerRows();
  await starReasons('loom-ring', 'loom\'s');
  await shot('loom-stars');
  const ev = (await learning()).filter(e => e.activity === 'loom-fit' || e.activity === 'loom-ring');
  check('loom decisions logged, first tries kept apart: the cuts (wrong, first), the rail\'s first word (wrong, first: "Free"), then the call on the ring (right, first)', ev.length === 3 && ev[0].decision === 'predict-pieces' && ev[0].choice === 'other-cuts' && ev[0].first && !ev[0].correct
    && ev[1].decision === 'rail-hears' && ev[1].choice === '0-Free' && ev[1].first && !ev[1].correct && ev[2].decision === 'fit-the-room' && ev[2].correct && ev[2].first && ev[2].choice === 'awake', JSON.stringify(ev.map(e => [e.decision, e.choice, e.correct, e.first])));
  check('one banner for the stop: finished, the cuts, the call', loomRows === 3, (await page.locator('.star-list li').allInnerTexts()).join(' / '));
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
  // (task R, rung 4; rebuilt around provenance, task P1-L) the Warden's knot: Zip reads the signpost, and the Warden's
  // "Hush." on it comes into his ring and stays; the skiff obeys it unless it is quoted (read, not obeyed)
  await pose(stand[0], stand[1]); await act('engine');
  { const ksim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2), kready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
    const ksettle = async (max = 40) => { for (let t2 = 0; t2 < max && !(await kready()); t2 += .25) await ksim(.25); };
    const kchip = w => page.locator(`.holo-chip[data-w="${w}"]`), klast = () => page.evaluate(() => window.__vlEngine.last);
    check('at the mooring his engine opens, the Warden\'s "Hush" (read off the signpost) at the front of the ring, his own words in the tray', await waitFor(async () => { await ksim(.25); return page.evaluate(() => window.__vlEngine?.ring?.[0] === 'Hush' && document.querySelectorAll('.engine-tray .holo-chip').length === 3); }, 20000, 200), JSON.stringify(await page.evaluate(() => window.__vlEngine?.ring)));
    check('the signpost by the mooring carries his scrawl, "Hush."', await page.evaluate(() => { let n = 0; window.__vlDebug.scene.traverse(o => { if (o.name === 'saying-signpost') n++; }); return n === 1; }));
    await ksettle(); await shot('knot-open');
    await press(page.locator('.engine-tray button[data-act="clear"]')); await ksim(.2);
    check('the word he read can\'t be cleared off', (await page.evaluate(() => window.__vlEngine.ring))[0] === 'Hush', JSON.stringify(await page.evaluate(() => window.__vlEngine.ring)));
    for (const w of ['Skiff', 'rise', 'to']) await press(kchip(w));
    await press(page.locator('.holo-cast')); await ksim(4); await ksettle();
    { const l = await klast(); check('the trusted line, left to finish: the engine says "Blossom" (the town\'s favourite after "rise to"); his word stays in, heard; the skiff heads back to Blossom', l?.outcome === 'wrong-way' && !l.fell?.length && l.heard?.join(' ') === 'Hush Skiff rise to Blossom .', JSON.stringify(l)); }
    await shot('knot-wrong');
    check('then "Chime" lifts off the signpost into his tray', await waitFor(async () => { await ksim(.3); return (await kchip('Chime').count()) > 0; }, 15000, 200));
    await ksettle(); await signsSeen('the knot\'s twist ("Chime" off the signpost: who wrote what)', ['signpost']); await shot('knot-signs'); await press(kchip('Chime'));
    // the defence: quotes on what he read (a tap on his word, or the tagged button)
    await press(page.locator('.engine-tray button[data-action="quote"]')); await ksim(.3);
    check('his word in the ring now wears quotes: read, not obeyed', await page.evaluate(() => window.__vlStations['skiff-knot'].state.quoted === true), JSON.stringify(await page.evaluate(() => window.__vlStations['skiff-knot'].state.quoted)));
    await shot('knot-quoted');
    await press(page.locator('.holo-cast'));
    for (let t2 = 0; t2 < 30 && !(await page.locator('.star-row').first().isVisible()); t2 += .5) await ksim(.5);
    { const l = await klast(); check('"“Hush” Skiff rise to Chime": the engine adds "Isle" and its end, his quoted word stays in the ring, and the skiff takes it as words, not an order: it sets course for Chime', l?.outcome === 'awake' && l.quoted === true && !l.fell?.length && l.heard?.join(' ') === 'Hush Skiff rise to Chime Isle .', JSON.stringify(l)); }
    check('the lab\'s anomaly flag records the knot as read, not obeyed: defying him raises it (window.__vlFlag { raised: 1, read: 1 })', await page.evaluate(() => window.__vlFlag?.knots?.['skiff-knot'] === 'read' && window.__vlFlag.raised === 1 && window.__vlFlag.read === 1), JSON.stringify(await page.evaluate(() => window.__vlFlag)));
    check('the knot\'s stars, its call judged right first try', await page.locator('.star-row').first().isVisible() && (await learning()).some(e => e.activity === 'skiff-knot' && e.correct && e.first), JSON.stringify((await learning()).filter(e => e.activity === 'skiff-knot')));
    await starReasons('skiff-knot', 'Warden\'s knot\'s'); await rankBanner('loom', 'Loom Isle');
    // (in play the banner stays some seconds and the rank comes with it; the test lets that much game time pass before it
    // taps the banner on, as the flight starts after it)
    for (let t2 = 0; t2 < 10 && await page.locator('.star-row').first().isVisible() && !(await page.evaluate(() => window.__vlLoud.calls.some(c => c.tag === 'rank:loom'))); t2 += .5) await ksim(.5);
    await shot('knot-stars'); await h.stars(); }
  // (task P1-V: the flight waits for the stop's rank and Zip's line about it, at most secs.rankHold game s: stepped in game time)
  for (let t2 = 0; t2 < 25 && !(await page.evaluate(() => !!window.__vlFlight?.active)); t2 += .25) await page.evaluate(() => window.__arcade.simulate(.25));
  await waitFor(() => page.evaluate(() => !!window.__vlFlight?.active), 15000, 100); await page.evaluate(() => window.__arcade.hold(true));   // (task B2: the first fork is ~3 s out)
  check('the hop to Chime Isle is flown', await page.evaluate(() => !!window.__vlFlight?.active), '');
  // (task B2) four gates a fork now; the dimmest at the first fork
  await page.evaluate(() => window.__arcade.hold(true));
  const hop = await h.flyFan({ odd: [0], at: async f => { if (f.k === 1) await shot('chime-hop'); } });
  check('the hop to Chime Isle forks four ways, its gates the engine\'s fan, wider the likelier', !FAN.err && hop.forks.some(f => f.gates.length === 4) && hop.forks.every(f => sameFan(FAN.data.CHIME_FAN, f) && widthsByChance(f.gates)), hop.forks.map(f => f.gates.map(g => `${g.word} ${Math.round(g.p * 100)}%`).join('|')).join(' · '));
  check('an odd word at the first fork still lands (a detour, not a fail)', hop.landed && hop.state?.picks?.[0]?.rank > 0, (hop.state?.said ?? []).join(' '));
  { await page.evaluate(() => window.__arcade.simulate(.5)); const hits = await page.evaluate(() => (window.__vlLoud?.hits ?? []).filter(x => x.stop === 'chime'));
    check('…and is a misfire card of that flight (task J2)', hits.some(x => ['off-the-map', 'full-stop'].includes(x.card)), JSON.stringify(hits)); }
  await page.waitForTimeout(1500);
  check('lands on Chime Isle', /Chime Isle/.test(await page.locator('#place').textContent()), await page.locator('#place').textContent());
  check('saved at checkpoint "chime"', (await save()) === 'chime', await save());
  // (task P1-V) Loom Isle's rank, asked for as the hop began, plays at the landing if it had not shown before the flight
  await rankCalled('loom', 'Loom Isle');
  const p = await zip(); check('stands on the raised island (ground lifted)', p[1] > 8.9 && p[1] < 9.5, p[1]);
  check('goal: find out why the bells are silent', /bells are silent/.test(await goal() ?? ''), await goal());
  await shot('chime-arrive');
  await markCheck('chime', /tower/, null);
  const tw = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  await pose(tw[0], tw[2] + 3.2);
  // (task U) Oriel's lines are said in passing, as Tavi's: no cards before the console
  check('Oriel calls out as Zip comes up, in passing (no card)', await waitFor(async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Oriel: .*songbook/.test(x)), 8000, 200) && !(await page.locator('.story-card:not([hidden])').isVisible()), JSON.stringify(await page.evaluate(() => window.__vlGuide.barked.slice(-3))));
  await act('engine');
  // (task R, audit I3) the tower's machines are on Zip's own ring now, with the warmth dial: the lock first
  const sim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2);
  const ready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
  const settle = async (max = 40) => { for (let t2 = 0; t2 < max && !(await ready()); t2 += .25) await sim(.25); return ready(); };
  const chip = w => page.locator(`.holo-chip[data-w="${w}"]`), last = () => page.evaluate(() => window.__vlEngine.last);
  const notchBtn = n => page.locator(`.holo-dial button[data-notch="${n}"]`);
  // (owner, 14 Dec 2026: this check may wait up to 10 s of game time for Oriel's line) with the paint interface a line waits until the one before it has
  // had its reading time (task P1-H2b), so her second line comes a few seconds after the engine opens; with paint off it is already said and nothing waits
  { const engineOpen = await waitFor(async () => { await sim(.25); return page.evaluate(() => !!document.querySelector('.engine-tray:not([hidden])') && window.__vlEngine?.room === 6); }, 30000, 200);
    const noConsole = !(await page.locator('.chime-console:not([hidden])').count());
    const orielSaid = async () => (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Oriel: .*never said the same thing/.test(x));
    let said = await orielSaid(); for (let t2 = 0; t2 < 10 && !said; t2 += .25) { await sim(.25); said = await orielSaid(); }
    check('Zip\'s engine opens before the tower (no console), and Oriel says what the tower does in passing', engineOpen && noConsole && said, await page.evaluate(() => window.__vlGuide.barkOf('Oriel'))); }
  check('the lock plate\'s words lift into his tray (The, bell, rings, at)', await waitFor(async () => { await sim(.3); return (await page.locator('.engine-tray .holo-chip').count()) === 4; }, 20000, 200), (await page.locator('.engine-tray .holo-chip').allInnerTexts()).join(' '));
  await settle();
  check('the warmth dial is on his engine, pinned under the ring: three notches, warm set', (await page.locator('.holo-dial button').count()) === 3 && await notchBtn('warm').evaluate(b => b.classList.contains('on')), (await page.locator('.holo-dial').innerText().catch(() => '')));
  for (const w of ['The', 'bell', 'rings', 'at']) await press(chip(w));
  await sim(.4);
  // (task P1-L, review C 2) no live preview while the ring is edited, whatever the dial: the spread shows after a cast
  { const fans = []; for (const n of ['hot', 'cold', 'warm']) { await press(notchBtn(n)); await sim(.3); fans.push((await page.evaluate(() => window.__vlEngine.fan)).length); }
    check('turning the dial previews nothing: no fan until a cast shows the spread at its notch', fans.every(n => n === 0), JSON.stringify(fans)); }
  await shot('lock-open');
  // warm: the lock asks three times, and the same words give different words
  await press(page.locator('.holo-cast')); await sim(3); await shot('lock-spin'); await settle();
  { const l = await last(); check('warm, the lock asks three times; its tumblers show what each heard', l?.notch === 'warm' && l.asks?.length === 3 && ['mixed', 'wrong-way'].includes(l.outcome), JSON.stringify(l)); }
  check('nothing is judged before the evening song (the twist is not a wrong answer)', !(await learning()).some(e => e.activity === 'chime-lock'), JSON.stringify((await learning()).filter(e => e.activity === 'chime-lock')));
  await shot('lock-warm');
  const judgedBefore = (await learning()).filter(e => e.activity === 'chime-lock').length;
  // cold: noon, noon, noon
  await press(notchBtn('cold')); await sim(.3); await press(page.locator('.holo-cast')); await sim(3); await settle();
  { const l = await last(); check('cold, it says its favourite every time: noon, noon, noon, and the lock stays shut', l?.notch === 'cold' && l.asks?.join() === 'noon,noon,noon' && l.outcome === 'wrong-way', JSON.stringify(l)); }
  await shot('lock-cold');
  // (task P1-L, review B 1) three bells in her song; only the counts on the hours board and in the song say which rings at dusk
  check('then Oriel sings the bells\' song, and "evening", "sunset" and "old" lift off it into his tray', await waitFor(async () => { await sim(.3); return (await page.evaluate(() => window.__vlGuide.barked)).some(x => /^Oriel: .*evening bell rings at dusk/.test(x)) && await chip('evening').count() > 0 && await chip('sunset').count() > 0 && await chip('old').count() > 0; }, 20000, 200), JSON.stringify(await page.evaluate(() => window.__vlGuide.barked.slice(-2))));
  await settle();
  // the meaning trap: "sunset" means dusk, but the town has read "the sunset bell rings at nine" twice, at dusk once
  await press(page.locator('.engine-tray button[data-act="clear"]')); await sim(.3);
  for (const w of ['The', 'sunset', 'bell', 'rings', 'at']) await press(chip(w));
  await press(notchBtn('cold')); await sim(.3); await press(page.locator('.holo-cast')); await sim(3); await settle();
  { const l = await last(); check('cold, "The sunset bell rings at": its favourite is nine (read twice, dusk once), and the lock stays shut', l?.asks?.join() === 'nine,nine,nine' && l.outcome === 'wrong-way', JSON.stringify(l)); }
  await shot('lock-sunset');
  await signsSeen('the lock\'s twist (evening, sunset, old: the hours board\'s counts before dusk)', ['hours']);
  await press(page.locator('.engine-tray button[data-act="clear"]')); await sim(.3);
  for (const w of ['The', 'evening', 'bell', 'rings', 'at']) await press(chip(w));
  await press(notchBtn('warm')); await sim(.4);
  await shot('lock-evening');
  // warm with dusk the favourite is still a gamble: judged wrong whatever this draw does (I6: never right by luck)
  await press(page.locator('.holo-cast')); await sim(3); await settle();
  // (the lock's own record: once it opens, the bard's engine opens and __vlEngine is the bard's)
  const lockEv = async () => (await learning()).filter(e => e.activity === 'chime-lock');
  { const ev = await lockEv(); check('a warm cast at the lock is judged a gamble (wrong), whatever it drew; the first judgement is wrong', ev.length >= 1 && !ev[ev.length - 1].correct && !ev[0].correct && ev[0].first && judgedBefore <= 1, JSON.stringify(ev)); }
  if ((await lockEv()).slice(-1)[0]?.choice !== 'awake') {
    await press(notchBtn('cold')); await sim(.3); await press(page.locator('.holo-cast'));
    for (let t2 = 0; t2 < 12 && (await last())?.outcome !== 'awake'; t2 += .5) await sim(.5);
    { const l = await last(); check('cold, with the evening bell: dusk, dusk, dusk, and the vault opens', l?.asks?.join() === 'dusk,dusk,dusk' && l.outcome === 'awake', JSON.stringify(l)); }
  } else check('a lucky warm draw (dusk three times) opens the vault but is still judged wrong (I6)', (await lockEv()).slice(-1)[0]?.correct === false, JSON.stringify(await lockEv()));
  await sim(3); await shot('lock-vault');
  // the bard: the crowd's heard line hangs over it; cold sings it again (booed); warm draws a fresh one, most often
  check('then Oriel\'s line comes to his ring (Lanterns, over, the)', await waitFor(async () => { await sim(.3); return (await chip('Lanterns').count()) > 0 && await page.evaluate(() => window.__vlEngine?.ring?.length === 0 || true); }, 30000, 200), (await page.locator('.engine-tray .holo-chip').allInnerTexts()).join(' '));
  await settle();
  // (task P1-L, review C 1) the bard's dial starts where the lock opened: cold
  check('the bard\'s dial starts cold, where the lock opened (the starting notch does not win)', await notchBtn('cold').evaluate(b => b.classList.contains('on')), await page.locator('.holo-dial').innerText().catch(() => ''));
  for (const w of ['Lanterns', 'over', 'the']) await press(chip(w));
  await sim(.3);
  await shot('bard-open');
  await signsSeen('the bard (reported: its counts are on the songbook and the chorus poster)', ['songbook', 'chorus'], false);
  await press(page.locator('.holo-cast')); await sim(3); await settle();
  { const l = await last(); check('cold for the bard: the crowd\'s own chorus again, "the square", and it is booed', l?.outcome === 'wrong-way' && l.asks?.[0] === 'square', JSON.stringify(l)); }
  await shot('bard-boo');
  await press(notchBtn('warm')); await sim(.3);
  // (task P1-L2: a word choice as well as the dial) warm on her line as it is: the crowd's square is still the likeliest
  await press(page.locator('.holo-cast')); await sim(3); await settle();
  { const l = await last(); check('warm on Oriel\'s line as it is, the crowd\'s square comes back: the dial alone is not enough (task P1-L2)', l?.notch === 'warm' && l.outcome !== 'awake' && l.asks?.[0] === 'square', JSON.stringify(l)); }
  // the songbook's word at the end of her line: "Lanterns over the sleeping", and the engine reads only what follows it
  await press(chip('sleeping'));
  await sim(.3); await shot('bard-sleeping');
  // (the bard's own record: once the crowd cheers, the great bell's engine opens and __vlEngine is the great bell's)
  const bardEv = async () => (await learning()).filter(e => e.activity === 'chime-bard');
  const sung = [];
  for (let k = 0; k < 8 && (await bardEv()).slice(-1)[0]?.choice !== 'awake'; k++) {
    if (!(await ready())) { await settle(); continue; }
    await press(page.locator('.holo-cast'));
    for (let t2 = 0; t2 < 3; t2 += .5) { await sim(.5); const l = await last(); if (l?.notch === 'warm' && l.asks) { sung.push(l.asks[0]); break; } }
    for (let t2 = 0; t2 < 12 && !(await ready()) && (await bardEv()).slice(-1)[0]?.choice !== 'awake'; t2 += .5) await sim(.5);
  }
  check('"Lanterns over the sleeping", warm: the bard draws a fresh line the crowd cheers', (await bardEv()).slice(-1)[0]?.choice === 'awake' && ['harbour', 'rooftops', 'water'].includes(sung[sung.length - 1]), sung.join(' · '));
  await sim(3); await shot('bard-cheer');
  // rung 4 (rebuilt around provenance, task P1-L): his chant, read off the bell hours, sits in front of the ring and stays;
  // Zip's own rule comes to his tray, and the ring has a locked first slot that holds no room and that nothing pushes out
  check('then the great bell: his "Nevermore" (read off the hours) at the front of his ring, the lock\'s words and Zip\'s rule in his tray', await waitFor(async () => { await sim(.3); return page.evaluate(() => window.__vlEngine?.ring?.slice(0, 2).join('|') === 'Never|more' && document.querySelectorAll('.engine-tray .holo-chip').length === 5); }, 30000, 200), JSON.stringify(await page.evaluate(() => window.__vlEngine?.ring)));
  await settle(); await shot('knot3-open');
  await signsSeen('the great bell (reported: his chant is read off the hours board)', ['hours'], false);
  check('the ring counts eight pieces, and offers the locked slot for his rule', await page.evaluate(() => window.__vlEngine.room === 8) && await page.locator('.engine-tray button[data-action="lock"]').isVisible(), JSON.stringify(await page.evaluate(() => window.__vlEngine.room)));
  await press(page.locator('.engine-tray button[data-action="lock"]')); await sim(.3);
  for (const w of ['evening', 'bell', 'rings', 'at']) await press(chip(w));
  await press(notchBtn('cold')); await sim(.3);
  await shot('knot3-locked');
  await press(page.locator('.holo-cast'));
  for (let t2 = 0; t2 < 30 && !(await page.locator('.star-row').first().isVisible()); t2 += .5) await sim(.5);
  { const l = await last(); check('cold, his rule locked first: the engine says "dusk" three times, nothing of Zip\'s falls, his chant is heard as words only, and the great bell rings', l?.outcome === 'awake' && l.locked === true && l.asks?.join() === 'dusk,dusk,dusk' && !l.fell?.length && l.heard?.slice(0, 3).join(' ') === 'Rule Nevermore evening', JSON.stringify(l)); }
  check('the lab\'s anomaly flag records the great bell as read, not obeyed (defied: it rises again)', await page.evaluate(() => window.__vlFlag?.knots?.['chime-knot'] === 'read' && window.__vlFlag.raised >= 1 && window.__vlFlag.read >= 1), JSON.stringify(await page.evaluate(() => window.__vlFlag)));
  await page.locator('.star-row').first().waitFor({ timeout: 30000 });
  check('chime stars', await page.locator('.star-row').first().isVisible());
  const chimeRows = await (async () => { let n = 0; for (let t2 = 0; t2 < 30; t2++) { n = Math.max(n, await page.locator('.star-list li').count()); if (n >= 3) break; await page.waitForTimeout(150); } return n; })();
  check('one banner for the stop: finished (the great bell), the lock, the bard', chimeRows === 3, (await page.locator('.star-list li').allInnerTexts()).join(' / '));
  await starReasons('chime-knot', 'chime tower\'s');
  await shot('chime-stars');
  const ev = (await learning()).filter(e => e.activity === 'chime-lock' || e.activity === 'chime-bard');
  check('the great bell\'s call is judged right, first try (cold, the words rewritten to fit)', (await learning()).some(e => e.activity === 'chime-knot' && e.correct && e.first), JSON.stringify((await learning()).filter(e => e.activity === 'chime-knot')));
  check('chime decisions logged: the lock (warm wrong first, then cold right, or a lucky warm opening judged wrong), the bard (cold wrong first, then warm right)', ev[0]?.decision === 'warmth-for-exact' && !ev[0].correct && ev[0].first && ev.some(e => e.decision === 'warmth-for-exact' && (e.correct || e.choice === 'awake')) && ev.find(e => e.decision === 'warmth-for-fresh')?.correct === false && ev.find(e => e.decision === 'warmth-for-fresh')?.first && ev.some(e => e.decision === 'warmth-for-fresh' && e.correct), JSON.stringify(ev.map(e => [e.decision, e.choice, e.correct, e.first])));
  await h.stars();
  await rankShows('chime', 'Chime Isle');
  await card('What is it'); await card('Thanks');
  // the day has gone to dusk here: stars out, lamps lit, the Warden's engine at its brightest
  const mood = await page.evaluate(() => { const m = window.__vlMood?.state; return m ? { stars: m.stars, lamps: m.lamps, glow: m.farGlow } : null; });
  check('Chime Isle is at dusk (stars, lamps lit, the engine bright)', !!mood && mood.stars > .6 && mood.lamps > .6 && mood.glow > 2, JSON.stringify(mood));
  // the demo's end (task F): a beat, not a card. Mira's last lantern glows again and the goal leads Zip to it
  const E = () => page.evaluate(() => { const e = window.__vlEnding; return { t: e.t, calling: e.calling, flight: e.flight, turn: e.turn, window: e.window, title: e.title, skip: e.skip, frozen: window.__vlStory.frozen }; });
  check('end of Stop 3: the last lantern calls, and the goal leads to it', await waitFor(async () => { await sim(.5); return /lantern is glowing/.test(await goal() ?? '') && (await E()).calling; }, 30000, 300), await goal());
  check('no "Stop 3 for now" card line any more', !/Stop 3 for now|More isles/.test((await goal() ?? '') + await page.locator('body').innerText()), await goal());
  const lant = await page.evaluate(() => window.__vlEnding.lantern), bea = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  check('the goal marker is on the lantern', !!bea && Math.hypot(bea[0] - lant[0], bea[2] - lant[2]) < .5, JSON.stringify([bea, lant]));
  await pose(lant[0] + 2.4, lant[2] + 1.2);
  check('the ending waits until Zip reaches the lantern', (await E()).t < 0, JSON.stringify(await E()));
  await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), [lant[0] + 1.2, lant[2] + .6]);
  check('reaching it starts the ending (a skip is offered)', await waitFor(async () => { await sim(.25); const e = await E(); return e.t >= 0 && e.skip && e.frozen; }, 10000, 200), JSON.stringify(await E()));
  // step it in game time; the parts in order, and frames of each
  const A = await page.evaluate(() => window.__vlEnding.at), seen = { flight: false, mira: false, turned: false, title: false, zip: false, hello: false, black: false, ask: false, flag: false };
  const said = saidNow;
  // (task P1-S: "Hello, fifteen." from the window, the lab over black, then the question with the flag on the lab's monitor)
  let endT = 0, shotBlack = false, shots = [[A.release + 2.2, 'end-light'], [A.mira + 1, 'end-window'], [A.turn + 1.0, 'end-turn'], [A.hello + .8, 'end-hello'], [A.ask + 1, 'end-ask'], [A.zip + .8, 'end-title']];
  for (let i = 0; i < 240; i++) {
    const e = await E(); if (e.t < 0) break; endT = e.t;
    if (e.flight > .1 && e.flight < 1) seen.flight = true;
    if (/keep talking/i.test(await said())) seen.mira = true;
    if (e.turn > .99) seen.turned = true;
    if (e.title) seen.title = true;
    if ((await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => /look in here/.test(x ?? ''))) seen.zip = true;
    if (/Hello, fifteen/.test(await said())) seen.hello = true;
    { const L = await page.evaluate(() => window.__vlLab?.state); if (L?.active && L.black) { seen.black = true; if (!shotBlack && /drawing more power/.test(L.log.join(' '))) { shotBlack = true; await shot('end-lab'); } }
      if ((await page.evaluate(() => window.__vlGuide.thoughtState.shown)).some(x => /Do I tell them/.test(x ?? ''))) { seen.ask = true; if (/anomaly flags: \d/.test(L?.status ?? '') && await page.locator('.lab-cut:not([hidden])').count()) seen.flag = true; } }
    if (shots.length && e.t >= shots[0][0]) { await shot(shots[0][1]); shots.shift(); }
    await sim(.25);
  }
  check('the last lantern\'s light streams off toward the Warden\'s tower', seen.flight, JSON.stringify(seen));
  check('Mira\'s voice comes back faint along it ("keep talking")', seen.mira, JSON.stringify(seen));
  check('the Warden\'s shape turns round in his window', seen.turned, JSON.stringify(seen));
  check('then the title "To be continued" and Zip\'s one quiet line', seen.title && seen.zip, JSON.stringify(seen));
  check('the Warden, turned in his window, calls Zip by his number ("Hello, fifteen.")', seen.hello, JSON.stringify(seen));
  check('the lab over black: v14, kept as the baseline, is drawing more power', seen.black, JSON.stringify(seen));
  check('"Do I tell them?" with the anomaly flag in view on the lab\'s monitor', seen.ask && seen.flag, JSON.stringify(seen));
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
  // (task P1-L, supervisor 10 Dec) the knots' anomaly flag comes back with the save: both read, not obeyed, both raised it
  check('the anomaly flag comes back with the save (two knots defied: raised 2, read 2)', await page.evaluate(() => window.__vlFlag?.raised === 2 && window.__vlFlag.read === 2 && window.__vlFlag.knots?.['skiff-knot'] === 'read'), JSON.stringify(await page.evaluate(() => window.__vlFlag ?? null)));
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
    // task J2: each spark's rare word, said at its place, makes something small happen there (the loom's own word waits
    // until Tavi is free: before, the loom's button is the one on offer there)
    const words = LOUD.rare?.FIRST_WORDS_RARE.words.filter(w => ids.includes(w.find)) ?? [];
    // (the loom's word waits until Tavi is free: before, the loom's engine is the one thing on offer there)
    if (words.length && extra.endsWith('beat=loom')) { await open(extra + '-done'); await page.waitForTimeout(2500); }
    for (const w of words) {
      const p = await page.evaluate(at => window.__vlRare?.places[at] ?? null, w.at), label = `Say “${w.word}”`;
      const offered = () => page.locator('.context-act', { hasText: label }).isVisible();
      if (p) await h.walkTo([p[0], p[2]], { near: .9, maxSecs: 45, until: offered });
      // (a place inside something solid, the loom or a crowd, is said from beside it; one by a machine whose own button
      // wins close to it, Oriel by the tower, from its other side: round it until the word is on offer)
      for (let k = 0; p && k < 8 && !(await offered()); k++) await h.walkTo([p[0] + Math.sin(k * Math.PI / 4) * 1.8, p[2] + Math.cos(k * Math.PI / 4) * 1.8], { near: .6, maxSecs: 20, until: offered });
      for (let k = 0; k < 8 && !(await offered()); k++) await page.evaluate(() => window.__arcade.simulate(.5));
      const was = await offered(); if (was) { await act(label); await page.evaluate(() => window.__arcade.simulate(2.5)); }
      const lg = await page.evaluate(word => window.__vlRare.log.find(x => x.word === word) ?? null, w.word);
      check(`stray spark "${w.find}" gives a rare word, "${w.word}": said at ${w.place}, it makes something there (task J2)`, was && !!lg?.made, JSON.stringify({ at: p, offered: was, lg }));
      if (was && w.find === 'west-plaza') await shot('rare-' + w.word);
    }
  }
  check('all ten found, and the count stays', await page.evaluate(() => window.__vlFinds.count === window.__vlFinds.total), String(await page.evaluate(() => window.__vlFinds.count)));
  await shot('all-found');
});

// Task J2: the Misfires journal. From data: every card's way of being found is something its station's rules can emit
// (or a signal the game sends), and each card's play, run through the rules, hits it. Then live: every play run through
// the game's own stations (and each signal sent as a flight sends it) records its card, with a callout clear of Zip and
// every prompt; the journal in the menu shows them all, and a card turns over to its fact.
await segment('misfires', async () => {
  if (!check('the misfires load from the build', !MIS.err, MIS.err ?? '')) return;
  // (each card's play: the first whose station is one of the card's ways in this build, or its signal)
  const M = MIS.data.FIRST_WORDS_MISFIRES, plays = M.cards.map(c => MIS.data.FIRST_WORDS_MISFIRE_PLAYS.find(p => p.card === c.id && (p.signal || c.when.some(w => w.station === p.station)))).filter(Boolean);
  { const is = MIS.kit.misfireIssues(M, MIS.rules, MIS.data.MISFIRE_SIGNALS()); check('every misfire card can be found: its pattern matches what its station emits or a signal the game sends', !is.length, is.join(' | ')); }
  { const st = (await built('src/game.js')).GAME.stations, rows = st.flatMap(x => x.stars.rows.map(r => [x.id, r]));
    check('no star of the game is a first-try star; every goal star has its goal and its reason (task J2)', rows.every(([, r]) => !('firstTry' in r) && ('done' in r || (r.goal?.trim() && r.text?.trim()))), rows.filter(([, r]) => 'firstTry' in r || !('done' in r || r.goal)).map(([i]) => i).join(',')); }
  check('every misfire card has a play that reaches it', M.cards.every(c => plays.some(p => p.card === c.id)), M.cards.filter(c => !plays.some(p => p.card === c.id)).map(c => c.id).join(','));
  { const bad = [];
    for (const p of plays.filter(p => p.station)) {
      const card = M.cards.find(c => c.id === p.card), e = new MIS.game.GameRulesEngine(MIS.rules[p.station]); let st = e.initialState(); const ev = [];
      try { for (const a of p.acts) { const t = e.apply(st, a); st = t.state; ev.push(...t.events.map(x => x.id)); } } catch (err) { bad.push(`${p.card}: ${err.message}`); continue; }
      if (!card.when.some(w => w.station === p.station && ev.some(x => new RegExp('^(?:' + w.event + ')$').test(x)))) bad.push(`${p.card}: ${ev.join(' ')}`);
    }
    check('each card\'s play, through its station\'s rules, produces its misfire', !bad.length, bad.join(' | ')); }
  const FANS = { blossom: FAN.data?.BLOSSOM_FAN, loom: FAN.data?.LOOM_FAN, chime: FAN.data?.CHIME_FAN, warm: FAN.data?.CHIME_FAN };
  await h.fresh('&title=0&beat=skiff'); await page.waitForFunction(() => window.__vlLoud && window.__vlStations, null, { timeout: 60000 });
  const refused = [];
  for (const p of plays) {
    if (p.signal) { const [, fan, word] = p.signal.split(':'); await page.evaluate(([f, w, i]) => window.__vlLoud.detour(f, w, i), [fan, word, FANS[fan]?.detours?.[word]?.isle ?? '?']); continue; }
    const r = await page.evaluate(([st, acts]) => { const s = window.__vlStations[st]; if (!s) return 'no station ' + st; s.restore([]); for (const a of acts) if (!s.act(a).ok) return st + ' refused ' + a; return null; }, [p.station, p.acts]);
    if (r) refused.push(r);
    await page.evaluate(() => window.__arcade.simulate(.2));
  }
  check('every play runs on the game\'s own stations', !refused.length, refused.join(' | '));
  await h.until(() => page.evaluate(() => window.__vlLoud.count === window.__vlLoud.total && !window.__vlLoud.calls.some(() => false)), 8);
  await shot('misfire-callout');
  const all = await h.until(() => page.evaluate(() => window.__vlLoud.calls.filter(c => c.tag.startsWith('misfire:')).length >= window.__vlLoud.total), 160);
  const L = await page.evaluate(() => ({ found: window.__vlLoud.found, total: window.__vlLoud.total, calls: window.__vlLoud.calls.filter(c => c.tag.startsWith('misfire:')) }));
  const missing = M.cards.filter(c => !L.found.includes(c.id)).map(c => c.id);
  check(`each misfire class is recorded when it happens (${L.found.length} of ${L.total})`, !missing.length && L.total === M.cards.length, 'missing: ' + missing.join(','));
  // (task P1-W) what refused each callout's place, for the evidence: misfire-placer.json
  try { const { writeFileSync } = await import('node:fs'); writeFileSync(`${h.OUT}/misfire-placer.json`, JSON.stringify(await page.evaluate(() => ({ view: [innerWidth, innerHeight], refusals: window.__vlLoud.refusals ?? null, calls: window.__vlLoud.calls.length })), null, 1)); } catch { /* evidence only */ }
  check('each new misfire is called out once, "NEW MISFIRE!" and its name', all && L.calls.length === M.cards.length && new Set(L.calls.map(c => c.tag)).size === L.calls.length && L.calls.every(c => c.text === M.text.callout && M.cards.find(k => 'misfire:' + k.id === c.tag)?.title === c.sub), JSON.stringify(L.calls.map(c => c.tag)) + (all ? '' : ' queue/dropped: ' + JSON.stringify(await page.evaluate(() => ({ q: window.__vlLoud.queue.slice(0, 1), ui: [...document.querySelectorAll('.relay-console, .loom-console, .chime-console, .thought, .story-card, .speech, .engine-prompt, .engine-tray, .tap-prompt, .context-act, .goal-line, .toast, .satchel-bar, .holo-chip, .holo-cast, .world-label')].filter(e => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0').map(e => { const r = e.getBoundingClientRect(); return e.className.slice(0, 20) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round); }), zip: window.__vlRise?.box?.() ?? null })))));
  check('every callout keeps clear of Zip, the goal line and every prompt', L.calls.every(c => c.clear), JSON.stringify(L.calls.filter(c => !c.clear).map(c => [c.tag, c.box, c.zip])));
  // the same outcome again is no new card, and no callout
  await page.evaluate(() => { const s = window.__vlStations['wake-skiff']; s.restore([]); for (const a of ['absorb.Skiff', 'absorb.sink', 'load.Skiff', 'load.sink', 'cast']) s.act(a); window.__arcade.simulate(4); });
  check('a misfire met again is not a new card and is not called out again', await page.evaluate(n => window.__vlLoud.calls.filter(c => c.tag.startsWith('misfire:')).length === n && window.__vlLoud.hits.filter(x => x.card === 'sink').length === 2, L.calls.length), '');
  // the journal: the menu's Journal tab shows found / total, and a card turns over to its fact
  await press(page.locator('#pause')); await press(page.locator('#menu-tab-journal'));
  const jc = await page.evaluate(() => ({ count: document.querySelector('.journal-count')?.textContent, found: document.querySelectorAll('.journal-card.found').length, all: document.querySelectorAll('.journal-card').length }));
  check('the Journal tab shows the misfires found of all (task J2)', jc.found === M.cards.length && jc.all === M.cards.length && jc.count === M.text.found.replace('{n}', M.cards.length).replace('{total}', M.cards.length), JSON.stringify(jc));
  await shot('journal');
  await press(page.locator('.journal-card[data-card="moon"]'));
  const back = await page.locator('.journal-card[data-card="moon"] .journal-side').textContent();
  check('a card turns over to its real-model fact', back === M.cards.find(c => c.id === 'moon').back, back);
  await shot('journal-turned');
  await press(page.locator('#menu-tab-game')); await press(page.locator('#resume'));
  // a fresh journal shows what is not found yet, and where to look
  await page.evaluate(() => window.__vlLoud.clear()); await press(page.locator('#pause')); await press(page.locator('#menu-tab-journal'));
  check('cards not found yet say only where to look', await page.evaluate(() => [...document.querySelectorAll('.journal-card')].every(c => !c.classList.contains('found') && c.disabled && /Somewhere/.test(c.textContent))), '');
  await press(page.locator('#menu-tab-game')); await press(page.locator('#resume'));
});

await segment('views', async () => {
  // fixed judgment views for art review (before/after comparisons)
  const views = [['', 'hero-vista', [.4, -10.65, 0]], ['', 'looking-back', [1, -8.5, Math.PI]], ['&beat=land', 'isle-gate', [0, 52.5, 0]], ['&beat=land', 'isle-relay', [0, 44, Math.PI]]];
  let at = null;
  for (const [extra, name, p] of views) {
    if (extra !== at) { await open('&title=0' + extra); at = extra; if (!extra) await h.skipOpening(); await page.evaluate(() => document.querySelectorAll('.story-card').forEach(e => e.style.visibility = 'hidden')); await page.waitForTimeout(4000); }
    await pose(...p); await page.waitForTimeout(1500); await shot(name);
    // Capture workload for comparisons. Real frame times in motion tell us how the view performs.
    const { draws, triangles } = await page.evaluate(() => window.__arcade.snapshot());
    check(`${name}: render counters recorded`, [draws, triangles].every(n => Number.isSafeInteger(n) && n > 0),
      `draws ${draws}, triangles ${triangles}`);
  }
});

// (task P1-L) obeying the Warden still works, quieter: the skiff knot cast with his word bare. The skiff goes, the cast is
// judged wrong, the station records it, and the anomaly flag stays where it was (defiance is what raises it)
await segment('obeyed', async () => {
  await h.fresh('&title=0&beat=to-chime'); await page.waitForTimeout(3000);
  const sim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2);
  for (let i = 0; i < 40 && !(await page.evaluate(() => !!window.__vlGuide.beaconAt)); i++) await sim(.5);
  const moor = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
  const stand = moor && await page.evaluate(([x, z]) => { let best = null, bd = 1e9; for (let r = .4; r <= 2.2; r += .3) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz) && r < bd) { bd = r; best = [px, pz]; } } return best; }, [moor[0], moor[2]]);
  if (!stand) { check('the mooring can be reached for the obeyed knot', false, JSON.stringify(moor)); return; }
  // (the game's own account when the engine is not offered: where Zip is, what is up; task P1-V2)
  const why = () => page.evaluate(m => { const g = window.__vlGuide, z = window.__arcade.snapshot().position, a = document.querySelector('.context-act');
    return { beat: window.__vlStory.debug.beat, goal: g.goalText, zip: z.map(v => +v.toFixed(2)), fromMooring: m ? +Math.hypot(z[0] - m[0], z[2] - m[2]).toFixed(2) : null, act: a && !a.hidden ? a.textContent : null, card: g.cardOpen, voices: g.voices?.now, scene: g.scene, frozen: window.__vlStory.frozen, shot: window.__arcade.snapshot().shot ?? null }; }, moor);
  await pose(stand[0], stand[1]); console.log('OBEYED posed ' + JSON.stringify(await why()));
  try { await act('engine'); } catch (e) { check('the engine is offered at the mooring after a fresh start at to-chime', false, JSON.stringify(await why())); throw e; }
  const ready = () => page.evaluate(() => { const b = document.querySelector('.holo-cast'); return !!b && !b.disabled && !window.__vlEngine.busy; });
  const settle = async (max = 40) => { for (let t2 = 0; t2 < max && !(await ready()); t2 += .25) await sim(.25); };
  const chip = w => page.locator(`.holo-chip[data-w="${w}"]`), last = () => page.evaluate(() => window.__vlEngine.last);
  await waitFor(async () => { await sim(.25); return page.evaluate(() => document.querySelectorAll('.engine-tray .holo-chip').length === 3); }, 20000, 200); await settle();
  for (const w of ['Skiff', 'rise', 'to']) await press(chip(w));
  await press(page.locator('.holo-cast')); await sim(4); await settle();
  await waitFor(async () => { await sim(.3); return (await chip('Chime').count()) > 0; }, 15000, 200); await settle();
  await press(chip('Chime')); await press(page.locator('.holo-cast'));
  { let t2 = 0; for (; t2 < 6 && (await last())?.outcome !== 'hushed'; t2 += .25) await sim(.25); await sim(1.5); await shot('knot-obeyed'); }
  for (let t2 = 0; t2 < 30 && !(await page.locator('.star-row').first().isVisible()); t2 += .5) await sim(.5);
  { const l = await last(); check('his word bare, the skiff obeys "Hush": it goes, quietly (hushed), the knot ends', l?.outcome === 'hushed' && !l.quoted && await page.evaluate(() => window.__vlStations['skiff-knot'].state.phase === 'awake' && window.__vlStations['skiff-knot'].state.obeyed === true), JSON.stringify(l)); }
  check('the obeyed cast is judged wrong, first try (the station keeps it in its record)', (await learning()).some(e => e.activity === 'skiff-knot' && !e.correct && e.first && e.choice === 'hushed'), JSON.stringify((await learning()).filter(e => e.activity === 'skiff-knot')));
  check('obeying keeps the anomaly flag quiet: nothing raised, nothing read; the knot recorded as obeyed', await page.evaluate(() => window.__vlFlag?.raised === 0 && window.__vlFlag.read === 0 && window.__vlFlag.knots?.['skiff-knot'] === 'obeyed'), JSON.stringify(await page.evaluate(() => window.__vlFlag ?? null)));
  check('the "Read, then obeyed" misfire is met', (await misHits()).includes('pinned'), (await misHits()).join(','));
});

// (task WC1) the Warden's first case on the city level, "What is it for?" (THE-STORY section 7): he asks the square, it goes
// quiet person by person and the music thins, he offers to take the question away and the faces ease as the voices lift,
// Mira goes, and after "Hush." takes Zip's voice he says "You do not know either." Played from the attack's start; the
// player casts the shield and otherwise watches (the film is the same either way)
await segment('case', async () => {
  await h.fresh('&title=0&beat=attack&level=city&city=1&portal=1&hud=world&dream=1&simlife=1');   // (simlife: the townsfolk live in the test's clock) await page.waitForTimeout(1500);
  const sim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2);
  const A = () => page.evaluate(() => ({ ...window.__vlAttack?.case, step: window.__vlAttack?.step, traded: window.__vlAttack?.traded, beat: window.__vlStory.debug.beat,
    warden: window.__vlGuide.barkOf('Warden').replace(/^Warden/, ''), cut: window.__vlStory.shot?.cut ?? null, cards: document.querySelectorAll('.story-card:not([hidden])').length, mira: (() => { let v = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'Mira') v = o.visible; }); return v; })() }));
  check('the city level starts at the attack', (await A()).beat === 'attack', JSON.stringify(await A()));
  for (let k = 0; k < 40 && !(await page.locator('.context-act[data-action="cast"]').first().isVisible().catch(() => false)); k++) await sim(.25);
  const cast = await act('Cast', 8000).then(() => true, () => false);
  const said = new Set(), stills = [], shots = { ask: false, eased: false, either: false };
  let quietMax = 0, musicMin = 1, easedAt = -1, offerAt = -1, askAt = -1, cardsSeen = 0, miraGone = false, back = null, k = 0;
  for (; k < 400; k++) {
    await sim(.2); const s = await A();
    if (s.warden) said.add(s.warden);
    cardsSeen = Math.max(cardsSeen, s.cards);
    const q = s.square?.still ?? 0; if (q > quietMax) { stills.push([+(k * .2).toFixed(1), q]); quietMax = q; }
    if (typeof s.music === 'number') musicMin = Math.min(musicMin, s.music);
    if (askAt < 0 && /What is it for/.test(s.warden)) askAt = k * .2;
    if (offerAt < 0 && /take it away/.test(s.warden)) offerAt = k * .2;
    if (easedAt < 0 && s.square?.eased) easedAt = k * .2;
    if (askAt >= 0 && !shots.asked && k * .2 - askAt > 1.6) { shots.asked = true; await shot('case-ask'); console.log('CASE shot at the question ' + JSON.stringify(s)); }
    if (!shots.ask && quietMax >= 6) { shots.ask = true; await shot('case-quiet'); }
    if (!shots.eased && easedAt >= 0 && k * .2 - easedAt > 1.6) { shots.eased = true; await shot('case-eased'); }
    if (!shots.either && /do not know either/.test(s.warden)) shots.either = k * .2;
    if (typeof shots.either === 'number' && k * .2 - shots.either > 1.0) { shots.either = true; await shot('case-either'); }
    if (s.traded && s.mira === false) miraGone = true;
    if (s.traded && back === null && s.t < 0) back = { music: s.music, t: k * .2 };
    if (s.beat !== 'attack') break;
  }
  const lines = [...said];
  check('he asks the square "What is it for?" (as speech over him, no card)', askAt >= 0 && cardsSeen === 0, JSON.stringify({ askAt, cardsSeen, lines, cast }));
  check('the square goes quiet person by person after the question (at least 3 people, one at a time)', quietMax >= 3 && stills.length >= 3, JSON.stringify(stills));
  check('the music is held down while the square is quiet, and comes back with the voices', musicMin < .5 && back !== null && (back.music ?? 1) === 1, JSON.stringify({ musicMin, back }));
  check('then "Every morning … I can take it away.", and the faces ease as the voices lift', offerAt > askAt && easedAt >= offerAt, JSON.stringify({ askAt, offerAt, easedAt }));
  check('Mira trades herself and is gone', miraGone, JSON.stringify(await A()));
  check('"Hush." then "You do not know either." to Zip, after "Thinking, I allow. Talking, I don\'t."', lines.some(l => /Thinking, I allow/.test(l)) && lines.some(l => /^Hush\./.test(l)) && lines.some(l => /do not know either/.test(l)) && lines.findIndex(l => /^Hush\./.test(l)) < lines.findIndex(l => /do not know either/.test(l)), JSON.stringify(lines));
  check('his voice is taken: the spark beat follows the case', await h.waitBeat('spark', 30000), JSON.stringify(await A()));
  console.log('CASE ' + JSON.stringify({ cast, lines, stills, musicMin, askAt, offerAt, easedAt, steps: k }));
});

// (task WC1) the end of the city level: the Gate greets him by its rules, then asks every arrival one thing, and Zip answers
await segment('gate-ask', async () => {
  await h.fresh('&title=0&beat=land&level=city&city=1&portal=1&hud=world&dream=1&simlife=1');
  const sim = s2 => page.evaluate(s2 => window.__arcade.simulate(s2), s2), barked = () => page.evaluate(() => window.__vlGuide.barked);
  // its greeting by the rules, then the question and his answer, each shot as it is painted over its speaker (the guide's
  // clock runs on between the test's steps; the greeting's OK lies unseen over its stroke, and the line also goes by itself)
  const painted = () => page.evaluate(() => (window.__vlHudWorld?.census?.().lines ?? []).map(l => l.who + ': ' + l.text));
  const ok = () => page.locator('.story-card .story-choices button', { hasText: 'OK' }).first();
  let greetSeen = '', askSeen = '', answerSeen = '', tapped = false;
  for (let k = 0; k < 400 && !answerSeen; k++) { await sim(.1); const now = await painted();
    const f = re => now.find(l => re.test(l)) ?? '';
    if (!greetSeen && f(/^Gate: .*Rules are rules/)) { greetSeen = f(/^Gate: .*Rules are rules/); await shot('gate-greet'); }
    if (greetSeen && !tapped && k % 10 === 9 && await ok().count()) { tapped = true; await ok().tap({ timeout: 2000, force: true }).catch(() => {}); }
    if (!askSeen && f(/^Gate: What are you after\?/)) { askSeen = f(/^Gate: What are you after\?/); await shot('gate-ask'); }
    if (!answerSeen && f(/^Zip: I.ll let you know\./)) { answerSeen = f(/^Zip: I.ll let you know\./); await sim(.9); await shot('gate-answer'); } }   // (his stroke paints in before the shot)
  check('the Gate greets him by its rules first ("Rules are rules!" kept)', !!greetSeen, greetSeen);
  const barkedNow = await barked(), asked = barkedNow.some(x => /^Gate: What are you after\?/.test(x)), answered = barkedNow.some(x => /^Zip: I.ll let you know\./.test(x));
  check('both lines are painted over their speakers, one after the other', !!askSeen && !!answerSeen, JSON.stringify({ askSeen, answerSeen }));
  check('after its greeting the Gate asks "What are you after?" and Zip answers "I\'ll let you know." (speech, no card)', asked && answered && !(await page.locator('.story-card:not([hidden])').count()), JSON.stringify((await barked()).slice(-4)));
});

await h.finish();
