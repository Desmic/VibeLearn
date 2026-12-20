// Task SN1: the morning's three stops staged for the eye, looked at on the RTX (pictures only). For each stop Zip stands
// by the person, the film comes in, and a picture is taken at named moments of their performance (the flower leaving
// the hand; the held breath and the laugh a beat later; the laughs and the child's hand on the sleeve).
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/sn1stops.mjs --viewport 844x390 --input touch --pics quality/sn1/stops [--tag after] [--only glass]
import { harness, arg } from '../harness.mjs';
import { mkdirSync } from 'node:fs';
const PICS = arg('pics', 'quality/sn1/stops'), TAG = arg('tag', 'now'), ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const h = await harness({ title: 'SN1 stops', outDefault: PICS, tool: 'sn1stops', lane: 'art' });
const { page } = h; mkdirSync(PICS, { recursive: true });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&capture=1&simlife=1' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity && !!window.__vlCourtScene, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(6000);
await page.addStyleTag({ content: '.say-line,.goal-line,.stick-zone,.stick-base,.stick-knob,.control-hint{visibility:hidden!important}' });
await page.evaluate(() => { window.__vlDream?.line?.close?.(false); window.__vlPlay?.closeLine?.(); });
// stop: who Zip stands by, whose clock leads, and the moments (s in the lead's performance) to look at
const STOPS = [
  { id: 'glass', lead: 'glass', at: [1.9, 2.7, 6.5, 8.6] },
  { id: 'friendA', lead: 'friendA', at: [1.0, 2.2, 2.9, 5.8] },
  { id: 'child', lead: 'rider', at: [1.0, 4.0, 4.6, 6.5, 8.4] },
];
const actors = await page.evaluate(() => window.__vlCourtScene.actors.map(a => ({ id: a.id, at: [a.p.root.position.x, a.p.root.position.z], face: a.p.root.rotation.y })));
for (const S of STOPS) {
  if (ONLY && !ONLY.includes(S.id)) continue;
  const a = actors.find(x => x.id === S.id);
  const spot = await page.evaluate(([a, all]) => { for (const off of [.3, -.3, .7, -.7, 1.1, -1.1]) for (const d of [1.6, 1.9, 1.35]) {
    const y = a.face + off, x = a.at[0] - Math.sin(y) * d, z = a.at[1] - Math.cos(y) * d;
    if (!window.__arcade.walkable(x, z)) continue; if (all.some(b => b.id !== a.id && Math.hypot(b.at[0] - x, b.at[1] - z) < Math.max(1.0, Math.hypot(a.at[0] - x, a.at[1] - z) * .8))) continue; return [x, z]; } return null; }, [a, actors]);
  if (!spot) { console.log(S.id, 'no open ground'); continue; }
  const yaw = Math.atan2(spot[0] - a.at[0], spot[1] - a.at[1]);
  await page.evaluate(([x, z, y]) => { window.__vlCourtScene.release(); window.__arcade.pose(x, z, y, .2, 4.2, y); window.__arcade.simulate(3.2); }, [spot[0], spot[1], yaw]);
  // --try "id:side:lift:aim:mix|..." : the same moment seen through other lenses (the first moment only)
  const tries = arg('try', '').split('|').filter(Boolean).map(x => x.split(':')).filter(x => x[0] === S.id || x[0] === S.lead);
  if (tries.length) { const want = S.at[+arg('tryat', '1')] ?? S.at[0];
    for (const [id, side, lift, aim, mix] of tries) {
      await page.evaluate(([id, L]) => { for (const d of window.__vlCourtScene.data) if (d.id === id || d.follows === id || id === 'all') d.lens = L; }, [id, { side: +side, lift: +lift, aim: aim || undefined, mix: +(mix || .4) }]);
      await page.evaluate(([lead, want]) => { window.__arcade.simulate(.3); for (let i = 0; i < 400; i++) { const t = window.__vlCourtScene.times[lead]; if (Math.abs(t - want) < .06) return; window.__arcade.simulate(.05); } }, [S.lead, want]);
      const f = `${PICS}/${S.id}-try-${side}-${lift}-${aim}-${TAG}.png`; await page.screenshot({ path: f }); console.log(f, JSON.stringify(await page.evaluate(() => { const c = window.__vlCourtScene, cam = window.__vlDebug?.camera; const r = v => v.toArray().map(x => +x.toFixed(2)); return { on: c.on, k: +c.k.toFixed(2), pos: r(c.pos), look: r(c.look), cam: cam ? r(cam.position) : null, seen: c.seen }; }))); }
    continue; }
  for (const want of S.at) {
    // run on to that moment of the lead's performance (the clock loops)
    const got = await page.evaluate(([lead, want]) => { for (let i = 0; i < 400; i++) { const t = window.__vlCourtScene.times[lead]; if (Math.abs(t - want) < .06) return t; window.__arcade.simulate(.05); } return window.__vlCourtScene.times[lead]; }, [S.lead, want]);
    const st = await page.evaluate(() => ({ on: window.__vlCourtScene.on, k: +window.__vlCourtScene.k.toFixed(2), times: window.__vlCourtScene.times }));
    const f = `${PICS}/${S.id}-${String(want).replace('.', '_')}-${TAG}.png`; await page.screenshot({ path: f });
    console.log(f, JSON.stringify({ t: got, ...st }));
  }
}
await h.browser.close(); process.exit(0);
