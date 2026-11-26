// Way probe: finding the way, measured (blind runs 35-37: "'Turn toward the goal' barely did anything",
// "I kept spinning the camera to find the goal", "the camera went inside a wall and everything was dots",
// "the bells blocked the camera completely", the notice boards "I wasn't sure how many notes there were").
// Three places a tester got lost: the courtyard after the attack (the spark), the skiff court, and the
// Blossom Isle notice boards. In each:
//   T. from 8 starting yaws x 3 pitches, one tap on "Turn toward the goal" (when it shows): the angle
//      between the camera's forward and the goal at 0.5 s and 1.5 s, and whether the goal's marker is
//      on screen near the centre at 1.5 s (|x| < .45, |y| < .6 in clip space);
//   W. a scripted walk to the goal and round it: frames with the lens inside geometry (more than half
//      of the near-view rays hit within 1.1 m) or Zip fully hidden from the lens;
//   N. (boards) the goal counts the notes left and its marker is on the nearest unread one.
//   bash tools/build.sh && node tools/wayprobe.mjs --input touch [--only court,skiff,boards] [--out /tmp/wayprobe]
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Way probe', outDefault: '/tmp/wayprobe', tool: 'wayprobe', lane: 'feel' });
const { page, check } = h;
page.on('crash', () => console.log('PAGE CRASH')); page.on('close', () => console.log('PAGE CLOSED'));
process.on('exit', c => console.log('exit', c));
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const ONLY = arg('only', '') ? new Set(arg('only', '').split(',')) : null;
const deg = r => Math.round(r * 180 / Math.PI);
// the goal as the player sees it: the angle off the camera's forward (3D), and where its marker projects
const aim = () => page.evaluate(() => {
  const g = window.__vlGuide, b = g.beaconAt, cam = window.__vlDebug.camera; if (!b) return null;
  const m = g.markerAt ?? b.clone().setY(b.y + 1.2), f = cam.getWorldDirection(m.clone()), to = m.clone().sub(cam.position).normalize();
  const fl = Math.atan2(f.x, f.z), tl = Math.atan2(to.x, to.z), flat = Math.abs(Math.atan2(Math.sin(tl - fl), Math.cos(tl - fl)));
  const p = m.clone().project(cam), edge = document.querySelector('.beacon-edge');
  return { frozen: !!window.__vlStory?.frozen, off: Math.acos(Math.max(-1, Math.min(1, f.dot(to)))), flat, x: +p.x.toFixed(2), y: +p.y.toFixed(2), front: p.z < 1, edge: !!edge && !edge.hidden };
});
const turnTest = async (name, spot) => {
  const rows = [];
  for (const pitch of [.2, -.25, .85]) for (let k = 0; k < 8; k++) {
    const yaw = k / 8 * Math.PI * 2;
    await page.evaluate(([x, z, y, p]) => window.__arcade.pose(x, z, y, p, 6, y), [spot[0], spot[1], yaw, pitch]); await sim(.1);
    const a0 = await aim(); if (!a0) { rows.push({ yaw, pitch, none: true }); continue; }
    const tapped = await page.evaluate(() => { const b = document.querySelector('.beacon-edge'); if (!b || b.hidden) return false; b.click(); return true; });
    if (!tapped) { rows.push({ yaw, pitch, start: a0, noArrow: true, centred: a0.front && Math.abs(a0.x) < .45 && Math.abs(a0.y) < .6 }); continue; }
    await sim(.5); const a5 = await aim(); await sim(1); const a15 = await aim();
    console.log(`   tap yaw ${deg(yaw)} pitch ${pitch}: ${deg(a0.off)}° -> ${deg(a5.off)}° (0.5 s) -> ${deg(a15.off)}° (1.5 s) at (${a15.x}, ${a15.y})${a0.frozen ? ' FROZEN' : ''}`);
    rows.push({ yaw, pitch, start: a0, a5, a15, centred: a15.front && Math.abs(a15.x) < .45 && Math.abs(a15.y) < .6 });
  }
  const t = rows.filter(r => r.a15), ok = t.filter(r => r.centred).length, med = xs => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
  const at5 = t.map(r => deg(r.a5.off)), at15 = t.map(r => deg(r.a15.off));
  h.check(`${name} T: one tap on the arrow puts the goal near the centre within 1.5 s`, ok === t.length, `${ok} of ${t.length} taps centred; off-aim at 0.5 s median ${med([...at5])}°, max ${Math.max(0, ...at5)}°; at 1.5 s median ${med([...at15])}°, max ${Math.max(0, ...at15)}° (${rows.length - t.length} starts had no arrow: goal already on screen ${rows.filter(r => r.noArrow && r.centred).length}, not centred ${rows.filter(r => r.noArrow && !r.centred).length})`, 'fail', 'feel');
  for (const r of t.filter(r => !r.centred).slice(0, 4)) console.log(`   miss: yaw ${deg(r.yaw)}° pitch ${r.pitch} -> off ${deg(r.a15.off)}° at (${r.a15.x}, ${r.a15.y})${r.a15.front ? '' : ' behind'}`);
  return rows;
};
// the arrow points the way a thumb would push to walk there: for a goal behind, "down" is ambiguous; record its angle
const arrowTest = async (name, spot) => {
  const rows = [];
  for (let k = 0; k < 8; k++) {
    const yaw = k / 8 * Math.PI * 2;
    await page.evaluate(([x, z, y]) => window.__arcade.pose(x, z, y, .2, 6, y), [spot[0], spot[1], yaw]); await sim(.1);
    const r = await page.evaluate(() => { const e = document.querySelector('.beacon-edge'); if (!e || e.hidden) return null; const m = /rotate\((-?[\d.e-]+)rad\)/.exec(e.style.transform); const a = m ? -+m[1] : 0;
      // where the goal is in the thumb's terms: screen-up = walk forward (camera flat forward)
      const cam = window.__vlDebug.camera, b = window.__vlGuide.beaconAt, z = window.__arcade.snapshot().position, f = cam.getWorldDirection(b.clone()); f.y = 0; f.normalize();
      const dx = b.x - z[0], dz = b.z - z[2], fw = dx * f.x + dz * f.z, rt = dx * -f.z + dz * f.x;   // right = forward turned clockwise (seen from above)
      return { arrow: a, thumb: Math.atan2(fw, rt) }; });
    if (r) rows.push(r);
  }
  const err = rows.map(r => Math.abs(Math.atan2(Math.sin(r.arrow - r.thumb), Math.cos(r.arrow - r.thumb))));
  h.check(`${name} A: the off-screen arrow points the way the thumb pushes to walk there (within 35°)`, err.every(e => e < 35 * Math.PI / 180), `${rows.length} headings with an arrow; error ${err.map(deg).join(', ')}°`, 'warn', 'feel');
};
// a walk: to the goal along the way a player would, sampling the lens every 0.4 s
const walkTest = async (name, route) => {
  let n = 0, inside = 0, hidden = 0; const where = [];
  for (const [tx, tz] of route) {
    const plan = await page.evaluate(([x, z]) => window.__vlTestNav(x, z, 1.6), [tx, tz]); if (!plan.ok) { console.log('   no way to', tx, tz, plan.reason); continue; }
    for (const wp of plan.path) for (let s = 0; s < 30; s++) {
      const r = await page.evaluate(wp => { window.__arcade.simulate(.4, { walkTo: wp }); const p = window.__arcade.snapshot().position, v = window.__arcade.viewProbe(); return { d: Math.hypot(p[0] - wp[0], p[2] - wp[1]), v, p }; }, wp);
      n++; const canopy = n => /canopy/.test(n ?? ''), bad = r.v.near > .5 && !r.v.names.every(canopy), hid = !!r.v.blocked && r.v.dist > 1.2 && !canopy(r.v.blocked);
      if (bad) inside++; if (hid) hidden++;
      if ((bad || hid) && where.length < 6) where.push(`(${r.p[0].toFixed(1)}, ${r.p[2].toFixed(1)}) ${bad ? 'inside ' + r.v.names[0] : 'hidden by ' + r.v.blocked}`);
      if ((bad || hid) && where.length <= 3) await h.shot(`${name}-lens-${n}`);
      if (r.d < .6) break;
    }
  }
  h.check(`${name} W: on a scripted walk the lens is never inside geometry nor Zip hidden`, inside === 0 && hidden === 0, `${n} frames: inside ${inside}, hidden ${hidden}${where.length ? ': ' + where.join('; ') : ''}`, 'fail', 'feel');
  return { n, inside, hidden };
};
// a camera spin in place: every yaw at a spot near the bells / walls (the testers' "behind the bells")
const spinTest = async (name, spots) => {
  let n = 0, inside = 0, hidden = 0, dots = 0; const where = [];
  for (const [x, z] of spots) for (let k = 0; k < 12; k++) for (const pitch of [.2, .7]) {
    const y = k / 12 * Math.PI * 2; await page.evaluate(([x, z, y, p]) => window.__arcade.pose(x, z, y, p, 6, y), [x, z, y, pitch]); await sim(.2);
    const v = await page.evaluate(() => ({ ...window.__arcade.viewProbe(), fade: window.__arcade.snapshot().zipFade })); n++; if (v.fade < .5) { dots++; if (where.length < 6) where.push(`(${x}, ${z}) ${deg(y)}°/${pitch} Zip dithered (${v.fade})`); }
    const canopy = n => /canopy/.test(n ?? ''), bad = v.near > .5 && !v.names.every(canopy), hid = !!v.blocked && v.dist > 1.2 && !canopy(v.blocked); if (bad) inside++; if (hid) hidden++;
    if (bad || hid) console.log(`   spin (${x.toFixed?.(1) ?? x}, ${z.toFixed?.(1) ?? z}) ${deg(y)}°/${pitch}: ${bad ? 'inside ' + v.names.join(' | ') : 'hidden by ' + v.blocked} (lens ${v.dist} m from Zip)`);
    if ((bad || hid) && where.length < 6) where.push(`(${x}, ${z}) ${deg(y)}°/${pitch} ${bad ? 'inside ' + v.names[0] : 'hidden by ' + v.blocked}`);
    if ((bad || hid) && where.length <= 2) await h.shot(`${name}-spin-${n}`);
  }
  h.check(`${name} S: turning the camera in place never puts the lens inside geometry nor behind it`, inside === 0 && hidden === 0 && dots === 0, `${n} views: inside ${inside}, hidden ${hidden}, Zip dithered ${dots}${where.length ? ': ' + where.join('; ') : ''}`, 'fail', 'feel');
};
const goalNow = () => page.evaluate(() => { const b = window.__vlGuide.beaconAt; return { text: window.__vlGuide.goalText, at: b ? [+b.x.toFixed(2), +b.z.toFixed(2)] : null }; });
const nearWalk = (x, z) => page.evaluate(([x, z]) => { for (let r = 0; r < 4; r += .1) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (window.__arcade.walkable(px, pz)) return [px, pz]; } return [x, z]; }, [x, z]);

if (!ONLY || ONLY.has('court')) {
  h.state.current = 'court';
  await h.fresh('&title=0&capture=1&beat=spark'); await sim(1);
  if (await h.until(() => page.locator('.context-act', { hasText: 'Call Mira' }).isVisible(), 10)) { await h.act('Call Mira'); await sim(3); }
  // the spark's goal, once it has landed in the bell garden
  for (let i = 0; i < 40 && !(await goalNow()).at; i++) await sim(.5);
  const g = await goalNow(); console.log('court goal', JSON.stringify(g));
  const p = await page.evaluate(() => window.__arcade.snapshot().position);
  const spot = await nearWalk(p[0], p[2]);
  await turnTest('court', spot); await arrowTest('court', spot);
  if (g.at) { await spinTest('court', [[1.25, -.6], [1.25, -3.4], [-.2, -2.1], await nearWalk(g.at[0] + 2.5, g.at[1]), await nearWalk(g.at[0] - 2.5, g.at[1] + 1), await nearWalk(g.at[0], g.at[1] - 2.5)]); await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), spot); await walkTest('court', [g.at]); }
  await h.shot('end');
}
if (!ONLY || ONLY.has('skiff')) {
  h.state.current = 'skiff';
  await h.fresh('&title=0&capture=1&beat=skiff'); await sim(3);
  const g = await goalNow(); console.log('skiff goal', JSON.stringify(g));
  const p = await page.evaluate(() => window.__arcade.snapshot().position);
  const spot = await nearWalk(p[0] + 6, p[2] + 6);
  await turnTest('skiff', spot); await arrowTest('skiff', spot);
  if (g.at) { await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 0, .2, 6, 0), spot); await walkTest('skiff', [g.at]); }
  await h.shot('end');
}
// run 41: "The turn-to-goal button turned me toward the edge and the arrow still points right." At the Sunward approach
// (-5.24, 9), goal "Get your voice back", the turn faced open sky over the terrace edge and the goal stayed off screen.
if (!ONLY || ONLY.has('approach')) {
  h.state.current = 'approach';
  await h.fresh('&title=0&capture=1&beat=spark'); await sim(1);
  if (await h.until(() => page.locator('.context-act', { hasText: 'Call Mira' }).isVisible(), 10)) { await h.act('Call Mira'); await sim(3); }
  for (let i = 0; i < 40 && !(await goalNow()).at; i++) await sim(.5);
  const g = await goalNow(); console.log('approach goal', JSON.stringify(g));
  const spot = await nearWalk(-5.24, 9);
  await turnTest('approach', spot); await arrowTest('approach', spot);
  await page.evaluate(([x, z]) => window.__arcade.pose(x, z, 2.6, .2, 6, 2.6), spot); await sim(.1);
  await page.evaluate(() => { const b = document.querySelector('.beacon-edge'); if (b && !b.hidden) b.click(); }); await sim(1.5); await h.shot('approach-after-tap');
}
if (!ONLY || ONLY.has('boards')) {
  h.state.current = 'boards';
  await h.fresh('&title=0&capture=1&beat=land'); await sim(1);
  for (let i = 0; i < 60 && !(await page.locator('.story-card button', { hasText: 'OK' }).isVisible()); i++) await sim(.5);
  await h.card('OK', 10000).catch(() => {}); await sim(1);
  let g = await goalNow(); console.log('isle goal', JSON.stringify(g));
  await page.evaluate(() => window.__arcade.pose(2.3, 52.6, 0, .2, 6, 0)); await sim(.3); await h.act('satchel').catch(() => {}); await sim(.5); await h.card('Got it', 8000).catch(() => {}); await sim(.5);
  g = await goalNow(); console.log('boards goal', JSON.stringify(g));
  const p = await page.evaluate(() => window.__arcade.snapshot().position);
  const spot = [p[0], p[2]];
  await turnTest('boards', spot); await arrowTest('boards', spot);
  // read the notes one by one, following the goal; the count and the nearest marker
  const seenGoals = [], marks = [];
  for (let i = 0; i < 5; i++) {
    g = await goalNow(); seenGoals.push(g.text); if (!g.at || !/note/i.test(g.text)) break; marks.push(g.at);
    const z = await page.evaluate(() => window.__arcade.snapshot().position);
    const nearest = await page.evaluate(([zx, zz, gx, gz]) => window.__vlIsle?.unreadNotes?.(zx, zz) ?? null, [z[0], z[2], g.at[0], g.at[1]]);
    if (nearest) console.log('   unread', JSON.stringify(nearest), 'marker', g.at);
    await walkTest(`boards-${i}`, [g.at]); await sim(2);
  }
  console.log('goals', JSON.stringify(seenGoals));
  h.check('boards N: the goal counts the notes left', seenGoals.some(t => /\d\s*(of|\/)\s*\d/.test(t)), seenGoals.join(' | '), 'fail', 'feel');
  await h.shot('end');
}
await h.finish();
