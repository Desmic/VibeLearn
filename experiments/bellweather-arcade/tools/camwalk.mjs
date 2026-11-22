// Camera walk: walks the opening routes with the real follow camera (no posing) and
// scores every half second: is Zip on screen, is the view blocked, is the lens inside
// something, is the camera pressed against Zip, is it looking steeply down at him.
// Screenshots of the first bad frames.
//   node tools/camwalk.mjs [outDir] [arch|testers]      ('arch' walks the arrival and arch routes; 'testers' see below)
//   --look 1: at the end of each leg the player also drags the view (a finger, as on a phone: to +150, -150, -300 px),
//   the way blind testers turned the camera into walls (runs 40, 41); each drag is scored once it settles
import { harness, arg } from './harness.mjs';
const pos = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] ?? '').startsWith('--'));
const h = await harness({ title: 'camera path', outDefault: pos[0] || '/tmp/cp' });
const { page } = h;
const LOOK = arg('look', '0') === '1';
await h.open('&title=0&beat=skiff' + (arg('capture', '0') === '1' ? '&capture=1' : ''));   // --capture 1: the game draws only when stepped (several times faster here) await page.waitForTimeout(2500);
// 'testers': the spots where blind testers lost the view (run 41 step 12, just inside the conservatory's doorway; run 40
// step 9, the inner courtyard by the planter), walked in from where they came
const legs = (pos[1] === 'testers') ? [[-1.2, 5.6], [-1.2, -.3], [-1, -4.2], [-1.6, -8.9], [.6, -10], [-1.2, -.6], [-2.2, 3.8]] : (pos[1] === 'arch') ? [[0, 6], [0, 2], [-1, -1.5], [2, -1.5], [0, -3.5], [-3, -2], [3, 1], [6, 2.5], [5, 5], [-6, 6], [-7, 1], [0, 7]] : [[1, 4], [3.5, -6], [4.6, -9.6], [0, -9.5], [-4.5, -9.6], [-6.4, -9.8], [-6, -4], [-2, 1.5], [-6, 5], [1, 7], [6, 3], [6, -8], [6.2, -9.8], [2.4, -10.2]];
const rows = [];
let shots = 0;
// the view's tilt below the horizon, in degrees (run 40: "looking straight down at my head")
const probe = () => page.evaluate(() => { const c = window.__vlDebug.camera, d = c.getWorldDirection(new c.position.constructor()); return { ...window.__arcade.viewProbe(), pos: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), down: Math.round(-Math.asin(d.y) * 180 / Math.PI) }; });
const isBad = p => !!p.blocked || p.near > .15 || !p.zipOnScreen || p.dist < 1.6 || p.down > 42;
const drag = async dx => {   // a finger dragged across the view (touch), or the mouse
  const vs = page.viewportSize(), x0 = vs.width * .5, y0 = vs.height * .4;
  if (h.INPUT === 'touch') { const cdp = await page.context().newCDPSession(page), pt = (x, y) => [{ x, y, id: 3, radiusX: 8, radiusY: 8, force: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
    for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + dx * i / 8, y0) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
  } else { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + dx, y0, { steps: 8 }); await page.mouse.up(); }
};
for (const [x, z] of legs) {
  for (let k = 0; k < 8; k++) {
    await page.evaluate(([x, z]) => window.__arcade.simulate(.5, { walkTo: [x, z] }), [x, z]);
    const p = await probe();
    const bad = isBad(p);
    rows.push({ to: [x, z], ...p, bad });
    if (bad && shots < 8) { shots++; await h.shot(`bad-${rows.length}`); }
    const at = p.pos; if (Math.hypot(at[0] - x, at[2] - z) < .5) break;
  }
  // the view dragged to +150 px (right), -150, -300 (left), then back to where it was: three looks a leg
  if (LOOK) { let at = 0; for (const want of [150, -150, -300, 0]) {
    await drag(want - at); at = want; await page.evaluate(() => window.__arcade.simulate(1.5));
    if (!want) continue;
    const p = await probe(), bad = isBad(p);
    rows.push({ to: [x, z], look: want, ...p, bad });
    if (bad && shots < 16) { shots++; await h.shot(`bad-look${want}-${rows.length}`); }
  } }
}
const walk = rows.filter(r => r.look === undefined), looks = rows.filter(r => r.look !== undefined);
const why = rs => { const c = { blocked: 0, near: 0, off: 0, close: 0, down: 0 }; for (const r of rs) { if (r.blocked) c.blocked++; if (r.near > .15) c.near++; if (!r.zipOnScreen) c.off++; if (r.dist < 1.6) c.close++; if (r.down > 42) c.down++; } return JSON.stringify(c); };
console.log(`samples ${walk.length}, bad ${walk.filter(r => r.bad).length} ${why(walk.filter(r => r.bad))}`);
if (LOOK) console.log(`looks ${looks.length}, bad ${looks.filter(r => r.bad).length} ${why(looks.filter(r => r.bad))}`);
for (const r of rows.filter(r => r.bad)) console.log(JSON.stringify({ pos: r.pos, look: r.look, blocked: r.blocked, near: +r.near.toFixed(2), dist: r.dist, onScreen: r.zipOnScreen, down: r.down, camHit: r.camHit, zoom: r.zoom }));
await h.browser.close(); process.exit(0);
