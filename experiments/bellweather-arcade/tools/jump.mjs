// Jump: open the game at one step of a play-test, as the tester had it, to see a reported moment for yourself before
// changing anything (26 Nov: a day went on run 41's "Turn toward the goal pointed me at an edge", which was the test
// server's screenshot, not the game). The play server keeps each look's state in <run>/state.jsonl: the save, the
// address, where Zip stood and where the camera looked. This restores the save, starts at its checkpoint with time
// held (capture mode), stands Zip and the camera where they were, and says whether the goal matches what the tester saw.
//   node tools/jump.mjs <run dir> <step> [--input touch --viewport 844x390] [--run <seconds>] [--eval '<js>'] [--out dir] [--replay 1]
// --replay 1: when the save cannot hold the moment (mid-beat), play the tester's own actions again from the start with
// the play server's hands (tools/lib/hands.mjs), in real time, waiting between them as the tester did (at most 3 s).
// Writes <out>/jump-<step>.png (the tester's own shot of that step is <run>/step-NNN.png, to compare) and prints the
// game's state there. --run lets the game play on for that long before the picture; --eval prints the value of an
// expression in the page (e.g. --eval 'window.__vlWay()').
import { readFileSync, existsSync, copyFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
import { hands } from './lib/hands.mjs';
const [dir, stepArg] = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !(all[i - 1] ?? '').startsWith('--'));
if (!dir || !stepArg) { console.log('usage: node tools/jump.mjs <run dir> <step> [--input touch --viewport 844x390] [--run s] [--eval js]'); process.exit(2); }
const file = `${dir}/state.jsonl`;
if (!existsSync(file)) { console.log(`no ${file}: runs before 26 Nov 2026 kept no state (replay.mjs plays their actions again instead)`); process.exit(2); }
const rows = readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l));
const rec = rows.filter(r => r.step <= +stepArg).pop();
if (!rec) { console.log('no state at or before step', stepArg); process.exit(2); }
const h = await harness({ title: `jump ${dir} ${rec.step}`, outDefault: `${dir}/jump`, tool: 'jump', lane: 'feel' });
const { page, GAME } = h;
const saved = (() => { try { return JSON.parse(rec.store?.[GAME.storage.save] ?? 'null'); } catch { return null; } })();
if (arg('replay', '0') === '1') {
  // the tester's run again: the same address, an empty save, their actions in order up to the step
  const acts = readFileSync(`${dir}/playlog.jsonl`, 'utf8').trim().split('\n').map(l => JSON.parse(l)).filter(e => e.act && e.step < rec.step);
  const first = rows[0]; await page.goto(`${h.BASE}/build.json`); await page.evaluate(() => localStorage.clear());
  await page.goto(`${h.BASE}/${first.url}`, { timeout: 180000 }); await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 });
  const hand = hands(h); let prevT = null;
  for (const e of acts) { if (prevT) await page.waitForTimeout(Math.min(3000, Math.max(0, e.t - prevT - (e.ms ?? 0)))); prevT = e.t + 0;
    const r = await hand(e.act); if (r && !r.ok) console.log(`  step ${e.step} ${e.act.type}: ${r.why}${e.failed ? ' (failed for the tester too)' : ''}`); }
  const now = await page.evaluate(() => { const s = window.__arcade.snapshot(); return { beat: window.__vlStory?.debug?.beat ?? null, goal: window.__vlGuide?.goalText ?? null, position: s.position.map(v => +v.toFixed(2)), view: s.view }; });
  const shot = `${h.OUT}/replay-${rec.step}.png`; await page.screenshot({ path: shot });
  console.log(`replayed ${acts.length} actions to step ${rec.step}`);
  console.log(`  tester saw: beat ${rec.beat}, goal "${rec.goal}", at ${rec.position?.map(v => +v.toFixed(2))}`);
  console.log(`  now:        beat ${now.beat}, goal "${now.goal}", at ${now.position}`);
  console.log(`  picture: ${shot}  (the tester's: ${dir}/step-${String(rec.step).padStart(3, '0')}.png)`);
  const ev = arg('eval', ''); if (ev) console.log('  eval:', JSON.stringify(await page.evaluate(e => { try { return (0, eval)(e); } catch (x) { return 'error: ' + x.message; } }, ev)));
  process.exit(0);
}
// where to start: the save's checkpoint (what the game itself would resume from), else the beat if it is a start point
const from = saved?.at ?? rec.beat;
const q = new URLSearchParams(rec.url);
for (const k of ['beat', 'title', 'capture', 'fresh']) q.delete(k);
q.set('title', '0'); q.set('capture', '1'); if (from) q.set('beat', from);
// the save goes back in on the game's own origin, before the game loads
await page.goto(`${h.BASE}/build.json`); await page.evaluate(s => { localStorage.clear(); for (const [k, v] of Object.entries(s ?? {})) localStorage.setItem(k, v); }, rec.store);
await page.goto(`${h.BASE}/?${q}`, { timeout: 180000 });
await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 });
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
await sim(1.5);
if (rec.position && rec.view) await page.evaluate(([p, v]) => window.__arcade.pose(p[0], p[2], v.yaw, v.pitch, v.zoom), [rec.position, rec.view]);
const run = +arg('run', '0'); if (run > 0) await sim(run);
// the camera where it really was (the follow camera lags and slides off walls, so a pose alone puts it elsewhere: run
// 44's camera in a tree came back as a clear view). Kept from 27 Nov; held there for the picture
if (rec.camera && rec.look && !run) await page.evaluate(([p, l]) => { const c = window.__vlDebug.camera; c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); window.__arcade.draw?.(); }, [rec.camera, rec.look]);
const now = await page.evaluate(() => { const s = window.__arcade.snapshot(); return { beat: window.__vlStory?.debug?.beat ?? null, goal: window.__vlGuide?.goalText ?? null, frozen: !!window.__vlStory?.frozen, position: s.position.map(v => +v.toFixed(2)), view: s.view, camLog: (window.__vlCamLog ?? []).slice(-3) }; });
const shot = `${h.OUT}/jump-${rec.step}.png`; await page.screenshot({ path: shot });
const tester = `${dir}/step-${String(rec.step).padStart(3, '0')}.png`;
const same = (a, b) => (a ?? '') === (b ?? '');
console.log(`step ${rec.step} (asked ${stepArg}); started at "${from ?? 'the beginning'}"`);
console.log(`  tester saw: beat ${rec.beat}, goal "${rec.goal}", at ${rec.position?.map(v => +v.toFixed(2))}, view ${JSON.stringify(rec.view)}`);
console.log(`  now:        beat ${now.beat}, goal "${now.goal}", at ${now.position}, view ${JSON.stringify(now.view)}`);
if (!same(now.goal, rec.goal) || !same(now.beat, rec.beat)) console.log('  NOT THE SAME MOMENT: the save holds checkpoints, not every step of a beat; add --replay 1 to play the tester’s actions again up to this step');
console.log(`  picture: ${shot}${existsSync(tester) ? `  (the tester's: ${tester})` : ''}`);
const ev = arg('eval', ''); if (ev) console.log('  eval:', JSON.stringify(await page.evaluate(e => { try { return (0, eval)(e); } catch (x) { return 'error: ' + x.message; } }, ev)));
process.exit(0);
