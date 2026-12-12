// Blossom Isle's note boards, the plain case (task P1-Y): a player who lands, takes the satchel, and then only presses "Turn
// toward the goal" when it is offered, pushes the stick forward for one second at a time, and takes what is offered (a note
// while the satchel has room; never a swap). Until every board is read and the arrow stands on the Gate, or --cap actions.
// The measures are tools/lib/isle-watch.mjs's (the same as pathprobe's on a tester's path).
//   node tools/isleprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390] [--cap 40]
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { harness, arg } from './harness.mjs';
import { hands } from './lib/hands.mjs';
import { isleWatch, isleAct, isleSum, bearing } from './lib/isle-watch.mjs';
const h = await harness({ title: 'Isle probe (plain player)', outDefault: '/tmp/isleprobe', tool: 'isleprobe' });
const { page, OUT } = h, built = rel => import(pathToFileURL(path.resolve(arg('root', 'out'), rel)).href), CAP = +arg('cap', '60');
const D = await built('src/kit/dress.js'), I = (await built('src/worlds/blossom-isle.js')).BLOSSOM_ISLE;
const BOARDS = I.entities.filter(e => e.kind === 'note-board').map(e => ({ id: e.params.note, at: D.entityAt(I, e.id), reach: +(e.params.reach ?? 2.2) }));
const GATE = D.entityAt(I, 'gate-stone');
const PUSH = +arg('push', '1');   // (task P1-Y3: --push 5, run 53's long pushes)
const hand = hands(h);
await h.fresh('&title=0&beat=land');
await page.waitForFunction(() => window.__vlGuide && (/Take the satchel/.test(window.__vlGuide.goalText ?? '') || !!document.querySelector('.story-card:not([hidden])')), null, { timeout: 120000 }).catch(() => {});
const vis = sel => page.evaluate(s => [...document.querySelectorAll(s)].some(e => !e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'), sel);
const tapEl = async loc => { const bb = await loc.boundingBox(); if (!bb) return false; await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(600); return true; };
await isleWatch(page, BOARDS, GATE);
const setB = () => page.evaluate(B => { window.__iwBoards = B; }, BOARDS);
const log = []; let shots = 0, toGate = null, gateActs = null, lastKind = '';
for (let n = 0; n < CAP; n++) {
  const st = await page.evaluate(() => ({ goal: (window.__vlGuide.goalText ?? '').trim(), act: (() => { const b = document.querySelector('.context-act'); return b && !b.hidden && b.offsetParent !== null ? (b.dataset.label ?? b.textContent ?? '').trim() : ''; })(),
    bag: document.querySelectorAll('.satchel-bar .chip.rail').length, read: (window.__vlIsleRead?.() ?? []).length, card: !!document.querySelector('.story-card:not([hidden])'), beacon: (() => { const b = window.__vlGuide.beaconAt; return b ? [b.x, b.z] : null; })() }));
  // (task P1-Y3) then on to the Gate: actions from "every board read, two notes taken" to "Talk to the Gate" offered
  if (toGate === null && st.bag >= 2 && st.beacon && Math.hypot(st.beacon[0] - GATE[0], st.beacon[1] - GATE[1]) < 1.6) { log.push('two notes; the arrow on the Gate'); toGate = n; }
  if (toGate !== null && /Talk to the Gate/.test(st.act)) { gateActs = n - toGate; log.push(`Talk to the Gate offered after ${gateActs} actions`); break; }
  let kind, extra = {};
  if (st.card) { kind = 'card'; const b = page.locator('.story-card:not([hidden]) button:visible').last(); if (await b.count()) await tapEl(b); else await page.waitForTimeout(1000); }
  else if (/Take the satchel/.test(st.act) || (/^Take the note/.test(st.act) && st.bag < 2)) { kind = 'take'; await tapEl(page.locator('.context-act').first()); extra.label = st.act; }
  else if (lastKind !== 'arrow' && await vis('.beacon-edge')) { kind = 'arrow'; const b0 = await bearing(page); await tapEl(page.locator('.beacon-edge').first());
    for (let i = 0; i < 40 && await page.evaluate(() => !!window.__vlCamBusy?.()); i++) await page.waitForTimeout(200);
    const b1 = await bearing(page); extra.turnDeg = Math.round(Math.abs(((b1 - b0) * 180 / Math.PI + 540) % 360 - 180)); }
  else { kind = 'move'; await page.evaluate(() => { window.__iwPush = 'forward'; }); await hand({ type: 'move', dir: 'forward', seconds: PUSH }); await page.evaluate(() => { window.__iwPush = null; }); }
  lastKind = kind; const r = await isleAct(page, kind, extra); log.push(`${kind}${extra.label ? ' ' + extra.label : ''}${extra.turnDeg !== undefined ? ' ' + extra.turnDeg + 'deg' : ''} -> ${r?.at} read ${r?.read} bag ${r?.bag} | ${r?.goal}`);
  if (n % 4 === 3 && shots < 10) { shots++; await h.shot(`act-${n + 1}`); }
}
await h.shot('end');
const S = await isleSum(page);
// (2) every unread board's light from anywhere on the isle: Zip posed on a 2 m grid of walkable ground, the view turned four ways
// (satchel taken, nothing read): is each unread board's shaft on the screen, or pointed to by an edge mark (a board pip, or the
// goal arrow for its own board)?
const cover = { views: 0, pairs: 0, onScreen: 0, edgeMark: 0, missed: 0, missedList: [] };
if (arg('cover', '1') === '1') {
  await h.fresh('&title=0&beat=land'); await setB();
  for (let i = 0; i < 8 && !/Take the satchel/.test(await page.evaluate(() => window.__vlGuide.goalText ?? '')); i++) await page.evaluate(() => { const b = [...document.querySelectorAll('.story-card:not([hidden]) button')].pop(); b?.click(); window.__arcade.simulate(1.5); });
  await page.evaluate(() => { window.__arcade.pose(2.3, 52.6, 0, .2, 3.36, 0); window.__arcade.simulate(.6); document.querySelector('.context-act')?.click(); window.__arcade.simulate(1); });
  const C0 = I.center;
  for (let x = -8; x <= 8; x += 2) for (let z = -8; z <= 8; z += 2) { const X = C0[0] + x, Z = C0[1] + z; if (z < -1.4) continue;   // (the isle's lawn this side of the Gate's hedge)
    if (!(await page.evaluate(([x, z]) => window.__arcade.walkable(x, z), [X, Z]))) continue;
    for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const r = await page.evaluate(([x, z, y]) => { window.__arcade.pose(x, z, y, .2, 3.36, y); window.__arcade.simulate(.25);
        const C = window.__vlDebug.camera, V = C.position.constructor, read = window.__vlIsleRead?.() ?? [], b = window.__vlGuide.beaconAt, edge = document.querySelector('.beacon-edge'), edgeOn = !!edge && !edge.hidden;
        return window.__iwBoards.filter(B => !read.includes(B.id)).map(B => { let on = false; for (const y of [2.2, 3.6, 5.2]) { const v = new V(B.at[0], y, B.at[1]).project(C); if (v.z < 1 && Math.abs(v.x) < .94 && Math.abs(v.y) < .92) { on = true; break; } }
          const pip = document.querySelector(`.board-pip[data-board="${B.id}"]`), pipOn = !!pip && !pip.hidden, goalArrow = edgeOn && !!b && Math.hypot(b.x - B.at[0], b.z - B.at[1]) < 1;
          return { id: B.id, on, mark: pipOn || goalArrow }; }); }, [X, Z, yaw]);
      cover.views++; for (const q of r) { cover.pairs++; if (q.on) cover.onScreen++; else if (q.mark) cover.edgeMark++; else { cover.missed++; if (cover.missedList.length < 30) cover.missedList.push([+X.toFixed(1), +Z.toFixed(1), Math.round(yaw * 180 / Math.PI), q.id]); } } }
    if (cover.views === 40) await h.shot('cover'); }
}
const out = { build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), ...S, toGateActions: gateActs, cover, log };
writeFileSync(`${OUT}/isleprobe.json`, JSON.stringify(out, null, 1));
console.log(`ISLEPROBE ${out.build?.id} ${out.viewport.width}x${out.viewport.height}`);
console.log(JSON.stringify({ ...S, acts: undefined, arrowAtLeftBoardList: undefined }));
console.log('cover', JSON.stringify(cover)); console.log('toGateActions', gateActs);
for (const x of S.arrowAtLeftBoardList) console.log('  arrow back at', JSON.stringify(x));
for (const l of log) console.log('  ' + l);
await h.browser.close(); process.exit(0);
