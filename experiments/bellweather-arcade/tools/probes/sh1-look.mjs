// Task SH1 (second pass): is the court dressed, and when? One page, live; the first view and a high shot at 15, 30 and 60 s
// after the first picture; what the program gate holds at each; console errors and warnings (shader link errors are not
// page errors). Look-dev only.
//   bash tools/probes/sh1-run.sh <list>, a line: node tools/probes/sh1-look.mjs --root <build> --viewport 1920x1080
//     --input keyboard --out quality/sh1/<label> [--extra "&..."] [--at 15,30,60]
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'SH1 look', outDefault: 'quality/sh1/look', tool: 'sh1look', lane: 'art' });
const { page } = h;
const errs = [], cons = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (m.type() === 'error' || m.type() === 'warning' || /shader|program|link|THREE/i.test(t)) cons.push(m.type() + ': ' + t.slice(0, 400)); });
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&film=0&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => performance.getEntriesByName('vl:first frame').length > 0, null, { timeout: 180000 });
const t0 = await page.evaluate(() => performance.getEntriesByName('vl:first frame')[0].startTime);
const snap = await page.evaluate(() => window.__arcade.snapshot());
const P = snap.view.pitch, Z = snap.view.zoom;
console.log('SH1LOOK first frame at', Math.round(t0), 'view', JSON.stringify(snap.view));
const rows = [];
for (const at of arg('at', '15,30,60').split(',').map(Number)) {
  await page.waitForFunction(([t0, at]) => performance.now() - t0 >= at * 1000, [t0, at], { timeout: 200000, polling: 250 });
  const census = await page.evaluate(() => {
    const sc = window.__vlDebug.scene, HOLD = 1 << 30; let held = 0, meshes = 0; const heldNames = [];
    sc.traverse(o => { if (o.isMesh || o.isSprite || o.isPoints || o.isLine) { meshes++; if (o.layers.mask === HOLD) { held++; if (heldNames.length < 12) { let p = [], q = o; while (q && p.length < 4) { if (q.name) p.push(q.name); q = q.parent; } heldNames.push(p.join('<')); } } } });
    const tree = sc.getObjectByName('oa-tree'); let treeMeshes = 0, treeVisible = 0; tree?.traverse(o => { if (o.isMesh) { treeMeshes++; let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v) treeVisible++; } });
    const people = []; sc.traverse(o => { if (o.isSkinnedMesh) { let v = true; for (let q = o; q; q = q.parent) if (!q.visible) v = false; if (v) people.push(o.parent?.name || o.name); } });
    const g = window.__vlGate?.stats; return { meshes, held, heldNames, tree: !!tree, treeMeshes, treeVisible, skinnedVisible: people.length, gate: g ? { held: g.held, released: g.released, heldNow: g.heldNow, queue: g.queue } : null,
      kit: (window.__sh1look ??= []).slice(-6) };
  });
  console.log('SH1LOOK at', at, 's', JSON.stringify(census));
  await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]); await page.waitForTimeout(1600);
  await page.screenshot({ path: `${h.OUT}/first-${at}s.png` });
  await page.evaluate(() => window.__arcade.frame([-14, 26, 30], [6, 4, -14])); await page.waitForTimeout(1600);
  await page.screenshot({ path: `${h.OUT}/high-${at}s.png` });
  await page.evaluate(() => window.__arcade.frame(null)); await page.evaluate(([p, z]) => window.__arcade.pose(-1.2, 5.6, 0, p, z, 0), [P, Z]);
  rows.push({ at, census });
}
console.log('SH1LOOK console', cons.length); for (const c of cons.slice(0, 40)) console.log('  ', c);
console.log('SH1LOOK page errors', errs.length); for (const e of errs) console.log('  ', e);
writeFileSync(h.OUT + '/sh1look.json', JSON.stringify({ t0, rows, cons, errs }, null, 1));
h.check('no page errors', errs.length === 0, errs.join(' | '));
await h.finish();
