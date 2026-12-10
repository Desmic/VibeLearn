// Flight probe: each skiff flight between islands, flown several ways, measured. Blind testers flew
// it for six runs and said the same things: "Distance keeps going up. How does this thing steer?",
// "Landed… kind of by accident. Didn't even know there were wind rings" (run 23), and the goal
// arrow "never actually points me at the goal" in the air. Later (runs 42-47) it was "basically a
// cutscene" and "spotted by drones 3 times when I barely had time to do anything". Each way is a kind of player:
//   - hands off: no input at all (the wind should still carry the skiff in);
//   - full speed: forward held the whole way;
//   - in bursts: what testers did, long pushes left, right and forward with no correction between;
//   - arrow: taps "Turn toward the goal" every few seconds and otherwise holds forward;
//   - steered: a player who steers for each ring, or for the likeliest gate of each fork (left or right till lined up);
//   - odd: steers for the dimmest gate of each fork (the unlikely word; the same as steered where there are no gates);
//   - dodges: slides away from each drone's light when one is close; otherwise as steered.
// Measured per flight and way (task B2, the same script before and after):
//   - choice: the share of flight time with a real choice on screen (two or more gates of the next fork in view);
//   - decisions: forks of two or more gates flown through;
//   - spotted: times caught in a drone's light; secs: seconds to land.
// The flights: blossom (the first, beat=isle), loom (the hop to Loom Isle), chime (the hop to Chime Isle).
// Game-agnostic only in shape: it reads the flight's own state (window.__vlFlight.state).
//   bash tools/build.sh && node tools/flightprobe.mjs [--out /tmp/flightprobe] [--flights blossom,loom] [--ways hands-off,odd] [--sheet]
//   (--sheet: a screenshot every 1.5 s of the steered and odd ways, for contact sheets; best with --viewport 844x390)
import { harness, arg } from './harness.mjs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { perfectRun } from './lib/solve.mjs';
const h = await harness({ title: 'Flight probe', outDefault: '/tmp/flightprobe', tool: 'flightprobe', lane: 'feel' });
const { page, check } = h;
const sim = (s, keys = []) => page.evaluate(([s, k]) => window.__arcade.simulate(s, { keys: k }), [s, keys]);
const state = () => page.evaluate(() => window.__vlFlight?.state ?? null);
const flying = () => page.evaluate(() => !!window.__vlFlight?.active);
const SHEET = process.argv.includes('--sheet');

// is there a real choice on screen: two or more gates of the open fork in front of the lens and inside the view
const choiceOnScreen = () => page.evaluate(() => {
  const F = window.__vlFlight, cam = window.__vlDebug?.camera; if (!F?.active || !cam) return false;
  const gates = (F.state?.gates ?? []).filter(gt => gt.open); if (gates.length < 2) return false;
  cam.updateMatrixWorld(); const vi = cam.matrixWorldInverse.elements, pr = cam.projectionMatrix.elements;
  const seen = gates.filter(gt => { const [x, y, z] = gt.at;
    const cx = vi[0] * x + vi[4] * y + vi[8] * z + vi[12], cy = vi[1] * x + vi[5] * y + vi[9] * z + vi[13], cz = vi[2] * x + vi[6] * y + vi[10] * z + vi[14];
    if (cz > -1 || cz < -70) return false;   // behind the lens, or too far off to read
    const w = pr[3] * cx + pr[7] * cy + pr[11] * cz + pr[15], nx = (pr[0] * cx + pr[4] * cy + pr[8] * cz + pr[12]) / w, ny = (pr[1] * cx + pr[5] * cy + pr[9] * cz + pr[13]) / w;
    return Math.abs(nx) < .95 && Math.abs(ny) < .95; });
  return seen.length >= 2;
});

const boardWhenReady = async at => {
  for (let i = 0; i < 60 && !/Board/.test(await h.goal() ?? ''); i++) await sim(.5);
  await h.pose(at[0], at[1]);
  for (let i = 0; i < 20 && !(await page.locator('.context-act', { hasText: 'Board' }).isVisible()); i++) await sim(.25);
  await h.act('Board');
  // (since task R boarding starts the flight at once; an "Onward" card is pressed if a build still shows one)
  for (let i = 0; i < 20 && !(await flying()); i++) { if (await page.locator('.story-card button', { hasText: 'Onward' }).count()) await h.card('Onward'); await sim(.25); }
};
// the knot at Loom Isle's mooring (task R, rung 4): the skiff leaves once the Warden's pinned word is pushed out. The probe flies the hop, not
// the knot: the station is put in the state its perfect run ends in (the story reads it to offer "Board"), as a started chime does
const knotDone = async () => {
  const { GameRulesEngine } = await import(pathToFileURL(resolve(arg('root', 'out'), 'src/kit/game-rules.js')).href);
  const rules = await page.evaluate(() => window.__vlStations?.['skiff-knot']?.spec.rules), spec = h.GAME.rules.find(r => r.id === rules);
  if (!spec) throw new Error('no rules for the mooring knot (' + rules + ')');
  const key = perfectRun(GameRulesEngine, spec);
  await page.evaluate(k => window.__vlStations['skiff-knot'].restore(k), key);
};
// where the rider is on screen (task B2 follow-up: on the RTX at 1280x720 the skiff sat at the right edge in the hops):
// Zip's chest projected through the game camera, x and y from -1 to 1 (null: behind the lens)
const riderOnScreen = () => page.evaluate(() => {
  const cam = window.__vlDebug?.camera, p = window.__arcade?.snapshot?.().position; if (!cam || !p) return null;
  cam.updateMatrixWorld(); const vi = cam.matrixWorldInverse.elements, pr = cam.projectionMatrix.elements, [x, y0, z] = p, y = y0 + .8;
  const cx = vi[0] * x + vi[4] * y + vi[8] * z + vi[12], cy = vi[1] * x + vi[5] * y + vi[9] * z + vi[13], cz = vi[2] * x + vi[6] * y + vi[10] * z + vi[14];
  if (cz > -.1) return null;
  const w = pr[3] * cx + pr[7] * cy + pr[11] * cz + pr[15];
  return [(pr[0] * cx + pr[4] * cy + pr[8] * cz + pr[12]) / w, (pr[1] * cx + pr[5] * cy + pr[9] * cz + pr[13]) / w];
});
// how each flight is reached (capture mode: the same flight every run)
const flights = {
  blossom: async () => { await h.fresh('&title=0&capture=1&beat=isle'); },
  // (the hops: once the goal says to board, at the mooring; the context action shows once Zip stands there a moment)
  loom: async () => { await h.fresh('&title=0&capture=1&beat=to-loom'); await boardWhenReady([-3.6, 55.2]); },
  chime: async () => {
    await h.fresh('&title=0&capture=1&beat=to-chime'); await page.waitForTimeout(3000);
    for (let i = 0; i < 40 && !(await page.evaluate(() => !!window.__vlGuide.beaconAt)); i++) await sim(.5);
    await knotDone();
    const moor = await page.evaluate(() => window.__vlGuide.beaconAt?.toArray());
    const stand = await page.evaluate(([x, z]) => { let best = null, bd = 1e9; for (let r = .4; r <= 2.2; r += .3) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz) && r < bd) { bd = r; best = [px, pz]; } } return best; }, [moor[0], moor[2]]);
    await boardWhenReady(stand);
  },
};
const ways = {
  'hands off': () => [],
  'full speed': () => ['KeyW'],
  'in bursts': t => { const k = Math.floor(t / 2.5) % 4; return [['KeyW'], ['KeyW', 'KeyD'], ['KeyW'], ['KeyA']][k]; },
  'arrow': () => ['KeyW'],
  'steered': () => [],   // (chosen each step from where the next ring or the likeliest gate is)
  'odd': () => [],       // (chosen each step from where the dimmest gate is)
  'dodges': () => [],
};
const pickFlights = arg('flights', 'blossom,loom,chime').split(','), pickWays = arg('ways', '') ? arg('ways', '').split(',').map(w => w.replace(/-/g, ' ')) : null;
// the hops have no drones: the drone ways are only flown on the flight that has them
const waysFor = f => Object.keys(ways).filter(w => (!pickWays || pickWays.includes(w)) && (f === 'blossom' || !['arrow', 'dodges', 'full speed'].includes(w)));
const steerTo = (want, s) => { const d = want - (s?.side ?? 0); return Math.abs(d) < .5 ? [] : d > 0 ? ['KeyD'] : ['KeyA']; };
const results = {};
for (const fl of pickFlights) {
  results[fl] = {};
  for (const name of waysFor(fl)) {
    h.state.current = `${fl}-${name.replace(/ /g, '-')}`;
    try { await flights[fl](); } catch (e) { check(`${fl}: the flight starts`, false, e.message.split('\n')[0]); continue; }
    for (let i = 0; i < 60 && !(await flying()); i++) await sim(.5);
    if (!(await flying())) { check(`${fl}: the flight starts`, false, 'no flight'); continue; }
    let t = 0, choice = 0, edge = 0, worst = 0; const dt = .25;
    while (t < 150 && (await flying())) {
      if (name === 'arrow' && Math.round(t / dt) % 16 === 0) await page.evaluate(() => document.querySelector('.beacon-edge:not([hidden])')?.click());
      let k = ways[name](t);
      if (['steered', 'odd', 'dodges'].includes(name)) {
        const s = await state(), gates = (s?.gates ?? []).filter(g => g.open);
        // the likeliest gate (or the ring), or the dimmest gate
        let want = s?.ringSide ?? 0;
        if (name === 'odd' && gates.length) want = gates.reduce((a, b) => (b.p < a.p ? b : a)).side;
        if (name === 'dodges') { const d0 = (s?.drones ?? []).sort((a, b) => a.ahead - b.ahead)[0];
          // (when the drone is close: to the edge of the lane away from where its light is now)
          if (d0 && d0.ahead < 18) want = d0.beamSide > 0 ? -4.4 : 4.4; }
        k = steerTo(want, s);
      }
      if (await choiceOnScreen()) choice += dt;
      // (the rider near the frame's edge: past 70% of the half-width or 80% of the half-height; the landing's shot excluded)
      { const r = (await state())?.landing ? [0, 0] : await riderOnScreen(), ax = r ? Math.abs(r[0]) : 9; if (!r || ax > .7 || Math.abs(r[1]) > .8) edge += dt; worst = Math.max(worst, Math.min(ax, 9)); }
      if (SHEET && ['steered', 'odd'].includes(name) && Math.round(t / dt) % 6 === 0) await h.shot(`t${String(Math.round(t * 10)).padStart(4, '0')}`);
      await sim(dt, k); t += dt;
    }
    const s = await state();
    results[fl][name] = { rings: s?.rings ?? 0, total: s?.total ?? 0, spotted: s?.spotted ?? 0, secs: t, landed: !(await flying()),
      choice: +(choice / Math.max(t, .01)).toFixed(3), edge: +(edge / Math.max(t, .01)).toFixed(3), worstX: +worst.toFixed(2), decisions: s?.decisions ?? 0, said: (s?.said ?? []).join(' '), odd: s?.odd ?? 0, control: s?.control ?? null, spots: s?.spots ?? [], fair: s?.fair ?? null };
    if (!SHEET) await h.shot('landed');
  }
}
writeFileSync(`${h.OUT}/measure.json`, JSON.stringify(results, null, 1));
const fmt = r => `${r.rings} of ${r.total} rings, spotted ${r.spotted}×, ${r.landed ? `landed in ${Math.round(r.secs)} s` : 'did not land in 150 s'}, choice on screen ${Math.round(r.choice * 100)}% of the time, ${r.decisions} decisions${r.said ? `, said “${r.said}”` : ''}`;
console.log('\nflight   way          secs  choice  edge  worstX  decisions  spotted  said');
for (const [fl, rs] of Object.entries(results)) for (const [name, r] of Object.entries(rs)) console.log(`${fl.padEnd(8)} ${name.padEnd(12)} ${String(Math.round(r.secs)).padStart(4)}  ${String(Math.round(r.choice * 100)).padStart(5)}%  ${String(Math.round((r.edge ?? 0) * 100)).padStart(3)}%  ${String(r.worstX ?? '').padStart(6)}  ${String(r.decisions).padStart(9)}  ${String(r.spotted).padStart(7)}  ${r.said}`);
h.state.current = 'all';
for (const [fl, rs] of Object.entries(results)) for (const [name, r] of Object.entries(rs)) check(`${fl}, ${name}: lands`, r.landed, fmt(r), 'fail', 'feel');
// (task B2 follow-up) the rider stays well inside the frame while flying, every flight, every way
for (const [fl, rs] of Object.entries(results)) check(`${fl}: the rider stays inside the frame (never past 70% of the half-width, every way)`, Object.values(rs).every(r => (r.edge ?? 0) === 0), Object.entries(rs).map(([w, r]) => `${w} ${Math.round((r.edge ?? 0) * 100)}% worst ${r.worstX}`).join(' · '), 'fail', 'feel');
const B = results.blossom ?? {};
if (B['steered']) check('steering for each ring catches every one', B['steered'].rings === B['steered'].total, fmt(B['steered']), 'fail', 'feel');
if (B['in bursts']) check('flown in bursts, it still lands about as soon as any other way (no loops off the lane; was 77 s)', B['in bursts'].secs < 30, fmt(B['in bursts']), 'fail', 'feel');
// (task B2, run 47: "spotted by drones 3 times when I barely had time to do anything") every time a light caught the
// skiff, the rider had had the stick 3 s and that drone in view 3 s
const spots = Object.values(B).flatMap(r => r.spots ?? []);
if (Object.keys(B).length) check('no drone spots the skiff without 3 s of control and 3 s in view (every way flown)', spots.every(x => x.control >= 3 && x.seen >= 3), JSON.stringify(spots), 'fail', 'feel');
if (B['dodges']) check('sliding out of each drone\'s light, the skiff is never spotted', B['dodges'].spotted === 0, fmt(B['dodges']), 'fail', 'feel');
await h.finish();
