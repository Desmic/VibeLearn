// Task O: measure the opening as a player who does the obvious things, in game seconds at 1x (capture=1: the game's clock
// moves only when this script steps it). The same script runs on the build before and after the change.
//   node tools/probes/Omeasure.mjs --out DIR [--root out] [--viewport 844x390] --input touch [--label before] [--idle] [--sheet]
// Reports: Start → the first thing the player makes (the title's own real-time leave measured and added), taps before it,
// seconds with no goal after the lantern hangs, how long "Cast “shield”" stays on screen if the player does nothing,
// and (--idle) when Zip's idle nag first fires for a player who stands still and only looks around.
// --sheet: a frame every 10 game seconds for the first 5 minutes (contact sheet: sheet.py).
import { harness, arg } from '../harness.mjs';
const h = await harness({ title: 'O measure', outDefault: '/tmp/claude-0/O/measure', tool: 'Omeasure', lane: 'flow' });
const { page } = h;
// (--until S --every S: the sheet's span and spacing, game seconds; defaults 300 and 10. The measures are the same)
const UNTIL = +arg('until', '300'), EVERY = +arg('every', '10');
const STILL = process.argv.includes('--still'), IDLE = process.argv.includes('--idle') || STILL, SHEET = process.argv.includes('--sheet'), OUT = arg('out', '/tmp/claude-0/O/measure');
// the title's leave runs on the page's own timers (real time), and the title is not shown in capture mode: time it live
await h.fresh('');
await page.waitForFunction(() => document.querySelector('.title-menu .primary'), null, { timeout: 120000 });
const w0 = Date.now(); await h.press(page.locator('.title-menu .primary'));
await page.waitForFunction(() => !document.querySelector('.title-screen'), null, { timeout: 60000, polling: 50 });
const TITLE = +((Date.now() - w0) / 1000).toFixed(1);
// then the game in game time: capture=1 (no title; the wake starts at once)
await h.open('&capture=1');
await page.waitForFunction(() => window.__vlStory?.debug, null, { timeout: 120000 });
const clock = () => page.evaluate(() => window.__arcade.snapshot().elapsed);
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
let taps = 1;   // the title's Start
const t0 = await clock();
const T = async () => +((await clock()) - t0 + TITLE).toFixed(1);
const ev = [];
const mark = async (what, extra = '') => { const t = await T(); ev.push({ t, what, extra }); console.log(`${String(t).padStart(6)}s  ${what} ${extra}`); return t; };
await mark('wake', `(title leave ${TITLE} s real time)`);
const look = async (px = 140) => {
  const cdp = await page.context().newCDPSession(page); const vs = page.viewportSize(), x0 = vs.width * .72, y0 = vs.height * .45, pt = (x, y) => [{ x, y, id: 9, radiusX: 8, radiusY: 8, force: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
  for (let i = 1; i <= 6; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + px / 6 * i, y0) }); await sim(.1); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
};
const thoughts = () => page.evaluate(() => window.__vlPeal?.thoughts?.shown ?? []);
if (IDLE) {
  // away from the morning's words (a word in reach puts up the one-button offer, and Zip's thoughts wait under it and are
  // dropped after 8 s: standing by a word, no nag ever shows): the first walkable spot with no word source within 6 m
  const spot = await page.evaluate(() => { const C = [[-1.2, 9.6], [-4.5, 8.5], [2.5, 8.5], [6.5, 5.5], [-6.5, 2.5]]; return C.find(([x, z]) => window.__arcade.walkable(x, z)) ?? null; });
  if (spot) await page.evaluate(([x, z]) => { window.__arcade.simulate(.1, { walkTo: [x, z] }); }, spot);
  for (let k = 0; k < 30 && spot; k++) { const p = await page.evaluate(() => window.__arcade.snapshot().position); if (Math.hypot(p[0] - spot[0], p[2] - spot[1]) < .5) break; await page.evaluate(([x, z]) => window.__arcade.simulate(.5, { walkTo: [x, z] }), spot); }
  console.log('idle spot', JSON.stringify(spot), JSON.stringify(await page.evaluate(() => window.__arcade.snapshot().position)));
  const still0 = await T();
  // stand still and look around (a drag every ~6 s) for 130 s: when does Zip nag?
  let nag = null; const camYaw = () => page.evaluate(() => { const d = window.__vlDebug.camera.getWorldDirection(new (window.__vlDebug.camera.position.constructor)()); return Math.atan2(d.x, d.z); });
  let turned = 0, y0 = await camYaw();
  for (let s = 0; s < 140 && nag === null; s += 6) {
    if (!STILL) { await look(s % 12 ? 160 : -160); const y1 = await camYaw(); turned += Math.abs(y1 - y0) > .01 ? 1 : 0; y0 = y1; } else await sim(.6);
    for (let k = 0; k < 10; k++) { await sim(.55); const sh = await thoughts(); if (sh.some(x => /Hello\? Player|Like a good NPC/.test(x))) { nag = await T(); break; } }
  }
  console.log('thoughts', JSON.stringify(await page.evaluate(() => ({ th: window.__vlPeal?.thoughts, idle: window.__vlStory.debug.idle, zip: window.__arcade.snapshot().position }))));
  const out = { label: arg('label', ''), mode: STILL ? 'still (no input at all)' : 'idle (looking around, no walking)', title: TITLE, idleNagAt: nag, nagSecsAfterStill: nag === null ? null : +(nag - still0).toFixed(1), spot, looksThatTurnedTheCamera: turned, errors: h.errors.slice(0, 5) };
  console.log(JSON.stringify(out)); await h.browser.close(); process.exit(0);
}
const state = () => page.evaluate(() => {
  const vis = e => !!e && !e.hidden && e.offsetParent !== null;
  const cardBtn = [...document.querySelectorAll('.story-card button')].filter(vis).map(b => b.textContent.trim());
  const act = [...document.querySelectorAll('.context-act')].find(vis); const d = window.__vlStory.debug;
  const tray = document.querySelector('.engine-tray');
  return { cardBtn, act: act ? (act.dataset.label || act.textContent).trim() : null, actKind: act?.dataset.action ?? null, beat: d.beat, cut: d.cut, opening: d.opening,
    beacon: window.__vlGuide.beaconAt ? [window.__vlGuide.beaconAt.x, window.__vlGuide.beaconAt.z] : null, frozen: window.__vlStory.frozen, goal: window.__vlGuide.goalText ?? null,
    lantern: !!d.lantern, made: d.made ?? null, splashed: !!d.morning?.splashed,
    tray: vis(tray), cast: vis(document.querySelector('.holo-cast')) && !document.querySelector('.holo-cast').disabled };
});
const seen = new Set(); const once = async (k, what, extra) => { if (seen.has(k)) return null; seen.add(k); return mark(what, extra); };
let waitB = 0, madeSeen = 0, splashShot = false, faceShot = false;
let casts = 0, lastAct = '', lastActT = -9, nextShot = 0, shotN = 0, firstMade = null, tapsAtMade = null, lanternAt = null, goalBack = null, shieldSecs = null, shieldSeen = false;
const shots = [];
const sheet = async () => { if (!SHEET) return; const t = await T(); while (t >= nextShot && nextShot <= UNTIL) { const f = await h.shot(`t${String(Math.round(nextShot)).padStart(3, '0')}`); shots.push(f); nextShot += EVERY; } };
for (let step = 0; step < 6000; step++) {
  await sheet();
  const s = await state(), t = await T();
  // moments (--sheet): a frame as each thing is made (after its first second), at the petal splash, at the Warden's face
  if (SHEET && s.made && s.made.length > madeSeen) { madeSeen = s.made.length; const k = s.made[s.made.length - 1]; await sim(1.0); shots.push(await h.shot(`made-${k.kind}-${k.by}`)); await sim(1.2); shots.push(await h.shot(`made-${k.kind}-later`)); }
  if (SHEET && s.splashed && !splashShot) { splashShot = true; shots.push(await h.shot('splash')); }
  if (SHEET && s.beat === 'attack' && s.cut >= 2.9 && !faceShot) { faceShot = true; shots.push(await h.shot('warden-face')); }
  const madeNow = s.lantern || (s.made && s.made.some(m => m.by === 'zip'));
  if (madeNow && firstMade === null) { firstMade = await mark('FIRST MADE THING', s.lantern ? 'the lantern' : s.made.find(m => m.by === 'zip').kind); tapsAtMade = taps; }
  if (s.lantern && lanternAt === null) lanternAt = await mark('lantern hung');
  if (lanternAt !== null && goalBack === null && s.goal && s.beat === 'meet') goalBack = await mark('a goal is back after the lantern', `"${s.goal}"`);
  if (lanternAt !== null && goalBack === null && s.beat !== 'meet') goalBack = await mark('no goal until the attack');
  if (s.beat === 'attack') {
    await once('attack', 'THE ATTACK starts');
    // the shield: how long is "Cast" on screen if the player does nothing? (steps of 0.1 s of game time)
    if (!shieldSeen && s.actKind === 'cast') {
      shieldSeen = true; let on = 0; const a = await T(); if (SHEET) shots.push(await h.shot('shield-prompt'));
      for (let k = 0; k < 400; k++) { await sim(.1); const v = await page.evaluate(() => [...document.querySelectorAll('.context-act[data-action="cast"]')].some(e => !e.hidden && e.offsetParent !== null)); if (v) on += .1; else break; if (k % 20 === 0) await sheet(); }
      shieldSecs = +on.toFixed(1); await mark('the shield prompt went away', `on screen ${shieldSecs} s (game time, 1x)`);
      continue;
    }
    if (s.act && /Skip/.test(s.act)) { await sim(.25); continue; }
    if (shieldSeen && (await T()) > (ev.find(e => e.what === 'THE ATTACK starts')?.t ?? 0) + 40) { await page.locator('.story-skip').click({ timeout: 3000 }).catch(() => {}); }
    await sim(.25); continue;
  }
  if (s.beat === 'spark') await once('spark', 'SPARK CHASE starts');
  if (t > 300 || (SHEET && t > UNTIL + 1)) { await mark(t > 300 ? 'five minutes' : 'sheet span done'); break; }
  if (s.beat === 'skiff') { await once('skiff', 'skiff beat (voice back)'); if (!SHEET) break; await sim(1); continue; }
  if (s.cardBtn.length) { await sim(1.2); await page.locator('.story-card button').first().click({ timeout: 5000 }).catch(() => {}); taps++; await mark('card', `"${s.cardBtn[0]}"`); await sim(.3); continue; }
  if (s.tray && !(await page.evaluate(() => window.__vlEngine?.busy))) {   // Mira's game: her sentence as she left it first, then with "Blossom"
    const ring = await page.evaluate(() => { const st = window.__vlStory.debug.sentence?.state ?? {}; return [0, 1, 2, 3, 4].map(i => st['s' + i]).filter(w => w && w !== 'none'); });
    const want = casts === 0 ? ['Skiff', 'fly', 'to'] : ['Skiff', 'fly', 'to', 'Blossom'];
    // (her "Blossom" comes after the engine's own ending: wait for it in the tray or the ring; none after 20 s, cast hers again)
    if (casts > 0 && !ring.includes('Blossom') && !(await page.locator('.holo-chip[data-w="Blossom"]').count())) { if (++waitB < 40) { await sim(.5); continue; } casts = 0; waitB = 0; }
    if (ring.some((w, i) => want[i] !== w)) { await h.press(page.locator('.engine-tray button[data-act="clear"]'), { timeout: 5000 }).catch(() => {}); taps++; await sim(.4); continue; }
    if (ring.length < want.length) { const w = want[ring.length]; await h.press(page.locator(`.holo-chip[data-w="${w}"]`), { timeout: 5000 }).catch(() => {}); taps++; await sim(.6); continue; }
    if (s.cast) { await h.press(page.locator('.holo-cast'), { timeout: 5000 }).catch(e => console.log('cast press failed', String(e).slice(0, 120))); taps++; casts++; await mark('cast', ring.join(' ')); await sim(1); continue; }
  }
  if (s.act && !/Skip/.test(s.act) && !(s.act === lastAct && t - lastActT < 2.5)) {
    lastAct = s.act; lastActT = t;
    await h.press(page.locator('.context-act'), { timeout: 5000 }).catch(() => {}); taps++;
    await mark('act', `"${s.act}"`); await sim(.5); continue;
  }
  // (a button still up that was just pressed: let time run, else walkTo returns at once and the clock never moves)
  if (s.beacon && !s.frozen) { if (s.act) await sim(.25); else { const until = async () => !!(await state()).act, r = await h.walkTo(s.beacon, { near: 1.6, maxSecs: 3, until });
    // (a word on the wind can hang where no ground is within 1.6 m: walk to within its reach instead, and let time run)
    if (!r?.ok || !r.secs) { const r2 = await h.walkTo(s.beacon, { near: 3.2, maxSecs: 3, until }); if (!r2?.ok || !r2.secs) await sim(.25); } } continue; }
  await sim(.25);
}
if (!ev.some(e => /five minutes|sheet span|skiff beat/.test(e.what))) console.log('LOOP RAN OUT', JSON.stringify({ t: await T(), s: await state(), paused: await page.evaluate(() => window.__arcade.snapshot().paused ?? null), cards: await page.evaluate(() => [...document.querySelectorAll('.story-card, .sign-card, [class*=card]')].filter(e => !e.hidden && e.offsetParent).map(e => e.className + ': ' + e.textContent.slice(0, 60))) }));
if (SHEET && shots.length) { const { execFileSync } = await import('node:child_process'); execFileSync('python3', ['sheet.py', `${OUT}/sheet.png`, ...shots]); console.log('sheet', `${OUT}/sheet.png`); }
const out = { label: arg('label', ''), title: TITLE, firstMade, tapsBeforeFirstMade: tapsAtMade, secsFromWakeToFirstMade: firstMade === null ? null : +(firstMade - TITLE).toFixed(1),
  lanternAt, noGoalAfterLantern: lanternAt !== null && goalBack !== null ? +(goalBack - lanternAt).toFixed(1) : null, shieldOnScreen: shieldSecs,
  attack: ev.find(e => /ATTACK/.test(e.what))?.t ?? null, spark: ev.find(e => /SPARK/.test(e.what))?.t ?? null, errors: h.errors.slice(0, 5) };
console.log(JSON.stringify(out));
await h.browser.close(); process.exit(0);
