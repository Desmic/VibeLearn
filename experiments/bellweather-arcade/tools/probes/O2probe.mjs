// Task O2: measure the opening's six sore spots (blind run 46) the same way before and after the change, in game
// seconds at 1x (capture=1: the clock moves only when this script steps it).
//   flock /tmp/claude-0/game.lock node tools/probes/O2probe.mjs --out DIR [--root out] --viewport 844x390 --input touch [--label before]
// 1. payoff: seconds from each Say tap to the first visible change at its place (a made thing or a payoff burst at least
//    10 px tall on screen, or the lantern on its hook), where the place sits on screen then, and frames at +0.3 s / +1 s
// 2. finding: when each word is caught, is its place on screen; is there a marker there (an object named say-marker-*);
//    what the way thread spells and how far its end is from where the word is said
// 3. thoughts: every sample with Zip's thought bubble up: does it overlap the screen's middle third (the box between
//    1/3 and 2/3 of the width and of the height); its size. Phase 2 (beat=skiff) asks the same with his engine open
// 4. Mira's game: what is on screen when "Finish …" is first offered (her bubble's text), and a frame of it
// 5. the first floating word: where "bloom" sits on screen against Zip's head (px apart; behind him or beside)
// 6. waiting: seconds the player can do nothing (frozen) from waking to the attack, and when the attack starts
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'O2 probe', outDefault: '/tmp/claude-0/O2/probe', tool: 'O2probe', lane: 'flow' });
const { page } = h; const OUT = arg('out', '/tmp/claude-0/O2/probe');
const SKIP2 = process.argv.includes('--no-skiff');
await h.fresh('&capture=1');
await page.waitForFunction(() => window.__vlStory?.debug, null, { timeout: 120000 });
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const clock = () => page.evaluate(() => window.__arcade.snapshot().elapsed);
const t0 = await clock(); const T = async () => +((await clock()) - t0).toFixed(2);
// in-page helpers (game-agnostic reads of the page and the scene)
const install = () => page.evaluate(() => {
  const V = window.__vlDebug.camera.position.constructor, C = () => window.__vlDebug.camera;
  const proj = (x, y, z) => { const v = new V(x, y, z).project(C()); return { x: Math.round((v.x + 1) / 2 * innerWidth), y: Math.round((1 - v.y) / 2 * innerHeight), front: v.z < 1, on: v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 }; };
  const vis = e => !!e && !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden';
  const rectOf = e => { const r = e.getBoundingClientRect(); return { x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom) }; };
  const mid = () => ({ x0: innerWidth / 3, y0: innerHeight / 3, x1: innerWidth * 2 / 3, y1: innerHeight * 2 / 3 });
  const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  // the screen box of an object (its world bounds, projected), clipped to the screen; null when behind or off screen
  const Box = window.__vlDebug.scene.constructor;   // (any three class gives us the module: use Box3 from a mesh's geometry)
  let B3 = null; window.__vlDebug.scene.traverse(o => { if (!B3 && o.geometry?.boundingBox !== undefined) { o.geometry.computeBoundingBox(); B3 = o.geometry.boundingBox.constructor; } });
  const screenBox = o => {
    for (let q = o; q; q = q.parent) if (!q.visible) return null;
    const b = new B3().setFromObject(o); if (b.isEmpty()) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { const v = new V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(C()); if (v.z > 1) return null; const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(innerWidth, x1); y1 = Math.min(innerHeight, y1); if (x1 <= x0 || y1 <= y0) return null;
    return { x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), h: Math.round(y1 - y0) };
  };
  window.__o2 = {
    proj, mid,
    sample() {
      const d = window.__vlStory.debug, th = document.querySelector('.thought');
      const act = [...document.querySelectorAll('.context-act')].find(vis);
      const bubbles = [...document.querySelectorAll('.speech, .story-card.bubble')].filter(vis).map(e => e.textContent.trim().slice(0, 90));
      let thought = null;
      if (vis(th) && !th.classList.contains('warden')) { const r = rectOf(th), m = mid(); thought = { ...r, w: r.x1 - r.x0, h: r.y1 - r.y0, mid: overlap(r, m), text: th.textContent.slice(0, 50) };
        const b = window.__vlGuide.beaconAt; if (b) { const p = proj(b.x, b.y + .6, b.z); thought.goal = p.on && p.x >= r.x0 - 8 && p.x <= r.x1 + 8 && p.y >= r.y0 - 8 && p.y <= r.y1 + 8; } }
      return { t: window.__arcade.snapshot().elapsed, beat: d.beat, frozen: window.__vlStory.frozen, goal: window.__vlGuide.goalText ?? '', act: act ? (act.dataset.label || act.textContent).trim() : null, actKind: act?.dataset.action ?? null,
        cardBtn: [...document.querySelectorAll('.story-card button')].filter(vis).map(b => b.textContent.trim()), bubbles, thought, carried: d.morning.carried, said: d.morning.said, made: d.made.length, lantern: !!d.lantern,
        beacon: window.__vlGuide.beaconAt ? [window.__vlGuide.beaconAt.x, window.__vlGuide.beaconAt.z] : null, tray: vis(document.querySelector('.engine-tray')), cast: vis(document.querySelector('.holo-cast')) && !document.querySelector('.holo-cast').disabled };
    },
    /** the visible change at a place: made things / payoff bursts named for the word, or the lantern on its hook */
    payoff(kind) {
      const d = window.__vlStory.debug; let best = null;
      window.__vlDebug.scene.traverse(o => { if (o.name === 'made-' + kind || (o.name.startsWith('payoff') && o.userData.word === kind)) { const b = screenBox(o); if (b && (!best || b.h > best.h)) best = { ...b, name: o.name }; } });
      return { box: best, lantern: !!d.lantern, hook: d.hookAt };
    },
    /** markers near a place, and the way thread */
    finding(x, z, word) {
      let marker = null; window.__vlDebug.scene.traverse(o => { if (o.name === 'say-marker-' + word && o.visible) marker = { name: o.name, box: screenBox(o) }; });
      const w = window.__vlWay?.() ?? {}, b = window.__vlGuide.beaconAt;
      return { marker, way: { visible: !!w.visible, shown: w.shown ?? 0, word: w.word ?? null, end: b ? +Math.hypot(b.x - x, b.z - z).toFixed(2) : null }, place: proj(x, 1, z) };
    },
    /** the first floating word against Zip's head */
    firstWord() {
      const o = window.__vlStory.debug.morning.offer, z = window.__arcade.snapshot().position, head = proj(z[0], z[1] + 1.25, z[2]);
      let zb = null; const rig = window.__vlDebug.zipRig?.root ?? null; if (rig) zb = screenBox(rig);
      return { word: o, head, zip: zb, apart: o ? Math.round(Math.hypot(o[0] - head.x, o[1] - head.y)) : null, behindHead: !!(o && zb && o[0] >= zb.x0 && o[0] <= zb.x1 && o[1] >= zb.y0 && o[1] <= zb.y0 + (zb.y1 - zb.y0) * .45) };
    },
  };
});
await install();
const S = () => page.evaluate(() => window.__o2.sample());
const shots = [];
const shot = async n => { const f = await h.shot(n); shots.push(f); return f; };
const out = { label: arg('label', ''), payoff: {}, finding: {}, thoughts: { samples: 0, inMiddle: 0, onGoal: 0, maxW: 0, maxH: 0, worst: null }, mira: null, firstWord: null, waiting: {}, errors: [] };
const noteThought = (s, where) => {
  if (!s.thought) return; const th = out.thoughts; th.samples++; th.maxW = Math.max(th.maxW, s.thought.w); th.maxH = Math.max(th.maxH, s.thought.h);
  if (s.thought.mid > 0) { th.inMiddle++; if (!th.worst || s.thought.mid > th.worst.mid) th.worst = { ...s.thought, where, t: +(s.t - t0).toFixed(1) }; }
  if (s.thought.goal) th.onGoal++;
};
// where each word is said (worlds/first-words-opening.ts SAY_SPOTS at the time of writing; the hook is read live)
const PLACES = { bloom: [-.35, 1.2, 'bloom'], kite: [3.9, -10.6, 'kite'], lantern: null };
// 5: the first floating word, as soon as it is on offer
for (let k = 0; k < 40; k++) { const fw = await page.evaluate(() => window.__o2.firstWord()); if (fw.word) { out.firstWord = { ...fw, t: await T() }; break; } await sim(.25); }
await shot('first-word');
let frozenSecs = 0, lastT = await clock(), lastAct = '', lastActT = -9, casts = 0, waitB = 0, seenCatch = new Set(), miraShot = false;
for (let step = 0; step < 5000; step++) {
  const s = await S(), now = s.t; if (s.frozen && s.beat === 'meet' && !s.tray) frozenSecs += now - lastT; lastT = now;
  noteThought(s, 'opening');
  const t = now - t0;
  // 2: the moment a word is caught, can its place be found from here?
  for (const w of s.carried) if (!seenCatch.has(w) && w in PLACES) {
    seenCatch.add(w); await sim(.6);
    const pl = PLACES[w] ?? await page.evaluate(() => { const d = window.__vlStory.debug; return [d.hookAt[0], d.hookAt[2]]; });
    const f = await page.evaluate(([x, z, w]) => window.__o2.finding(x, z, w), [...pl.slice(0, 2), w]); out.finding[w] = { ...f, goal: (await S()).goal, t: +t.toFixed(1) }; await shot(`caught-${w}`);
  }
  if (s.beat === 'attack') { out.waiting.attack = +t.toFixed(1); break; }
  if (t > 260) { out.waiting.timeout = true; await shot('timeout'); console.log('TIMEOUT', JSON.stringify(await page.evaluate(() => ({ s: window.__o2.sample(), sentence: window.__vlStory.debug.sentence, eng: { busy: window.__vlEngine?.busy, last: window.__vlEngine?.last }, chips: [...document.querySelectorAll('.holo-chip')].map(c => c.dataset.w + (c.disabled ? '(x)' : '')) })))); break; }
  if (s.cardBtn.length) { await sim(1.2); await page.locator('.story-card button').first().click({ timeout: 5000 }).catch(() => {}); await sim(.3); continue; }
  // 4: Mira's game offered: what is on screen
  if (s.act && /Finish/.test(s.act) && !miraShot) { miraShot = true; out.mira = { act: s.act, goal: s.goal, bubbles: s.bubbles, t: +t.toFixed(1) }; await shot('mira-offer'); }
  if (s.tray && !(await page.evaluate(() => window.__vlEngine?.busy))) {   // Mira's game, played as Omeasure plays it
    const ring = await page.evaluate(() => { const st = window.__vlStory.debug.sentence?.state ?? {}; return [0, 1, 2, 3, 4].map(i => st['s' + i]).filter(w => w && w !== 'none'); });
    const want = casts === 0 ? ['Skiff', 'fly', 'to'] : ['Skiff', 'fly', 'to', 'Blossom'];
    if (casts > 0 && !ring.includes('Blossom') && !(await page.locator('.holo-chip[data-w="Blossom"]').count())) { if (++waitB < 40) { await sim(.5); continue; } casts = 0; waitB = 0; }
    if (ring.some((w, i) => want[i] !== w)) { await h.press(page.locator('.engine-tray button[data-act="clear"]'), { timeout: 5000 }).catch(() => {}); await sim(.4); continue; }
    if (ring.length < want.length) { await h.press(page.locator(`.holo-chip[data-w="${want[ring.length]}"]`), { timeout: 5000 }).catch(() => {}); await sim(.6); continue; }
    if (s.cast) { await h.press(page.locator('.holo-cast'), { timeout: 5000 }).catch(() => {}); casts++; out.waiting['cast' + casts] = +(now - t0).toFixed(1); await sim(1); continue; }
  }
  // 1: a Say: the visible change at the place, step by step
  if (s.act && /^Say/.test(s.act)) {
    const w = s.act.match(/“(.+?)”/)?.[1];
    await shot(`say-${w}-before`);
    await h.press(page.locator('.context-act'), { timeout: 5000 }).catch(() => {});
    const a = await clock(); let first = null, at03 = null;
    const kind = w === 'bloom' ? 'bloom' : w === 'kite' ? 'kite' : 'lantern';
    for (let k = 0; k < 40; k++) {
      const p = await page.evaluate(k => window.__o2.payoff(k), kind), dt = (await clock()) - a;
      const seen = (p.box && p.box.h >= 10) || (kind === 'lantern' && p.lantern);
      if (seen && first === null) first = { at: +dt.toFixed(2), box: p.box, lantern: p.lantern };
      if (dt >= .3 && at03 === null) { at03 = { dt: +dt.toFixed(2), box: p.box, lantern: p.lantern }; await shot(`say-${w}-0.3s`); }
      if (dt >= 1.0) { await shot(`say-${w}-1.0s`); break; }
      await sim(.05);
    }
    const pl = PLACES[w] ? [PLACES[w][0], PLACES[w][1]] : await page.evaluate(() => { const d = window.__vlStory.debug; return [d.hookAt[0], d.hookAt[2]]; });
    out.payoff[w] = { firstVisibleAfter: first?.at ?? null, firstBox: first?.box ?? null, at03, placeOnScreen: await page.evaluate(([x, z]) => window.__o2.proj(x, .6, z), pl) };
    for (let k = 0; k < 60 && (await S()).frozen; k++) { await sim(.25); noteThought(await S(), 'after-say'); }
    out.payoff[w].heldStill = +((await clock()) - a).toFixed(2);   // tap until the player can move again (the say's shot, a film)
    continue;
  }
  if (s.act && !/Skip/.test(s.act) && !(s.act === lastAct && t - lastActT < 2.5)) {
    lastAct = s.act; lastActT = t; await h.press(page.locator('.context-act'), { timeout: 5000 }).catch(() => {}); await sim(.5); continue;
  }
  if (s.beacon && !s.frozen) { await h.walkTo(s.beacon, { near: 1.6, maxSecs: 3, until: async () => !!(await S()).act }); continue; }
  await sim(.25);
}
out.waiting.frozenInMorning = +frozenSecs.toFixed(1);
console.log('PHASE1 ' + JSON.stringify(out));
// 3, phase 2: at the skiff, with his engine open and on foot, a thought of his (asked for directly) is placed where?
if (!SKIP2) {
  await page.evaluate(() => localStorage.clear()); await h.open('&title=0&beat=skiff&capture=1');
  await page.waitForFunction(() => window.__vlStory?.debug, null, { timeout: 120000 }); await install(); await sim(2);
  const probeThought = async (where, text) => {
    await page.evaluate(t => window.__vlGuide.think(t, 'zip', { react: true, anywhere: true }), text);
    for (let k = 0; k < 12; k++) { await sim(.2); const s = await page.evaluate(() => window.__o2.sample()); if (s.thought) { noteThought(s, where); return s.thought; } }
    return null;
  };
  out.thoughts.skiffFoot = await probeThought('skiff-foot', 'Hm. Two words short of a skiff.'); await shot('skiff-thought-foot');
  await sim(5);
  // open his engine at the pilot stone
  await h.walkTo([2.6, -10.3], { near: .8, maxSecs: 20, until: () => page.locator('.context-act').first().isVisible() }).catch(() => {});
  const a = await page.locator('.context-act').first().textContent().catch(() => null);
  if (a) { await h.press(page.locator('.context-act')).catch(() => {}); await sim(1.5); }
  out.thoughts.skiffEngine = await probeThought('skiff-engine', 'Cast it and see what it says next.'); await shot('skiff-thought-engine');
}
out.errors = h.errors.slice(0, 5);
const { execFileSync } = await import('node:child_process');
try { execFileSync('python3', ['sheet.py', `${OUT}/sheet.png`, ...shots]); console.log('sheet', `${OUT}/sheet.png`); } catch (e) { console.log('sheet failed', String(e).slice(0, 200)); }
console.log(JSON.stringify(out, null, 1));
await h.browser.close(); process.exit(0);
