// Task CS2 (from wo1-gate.mjs, logs the near shot each still): does the test shortcut `&run=gate` reach the Gate as the real run delivers it (cleared isle, the ask, the lab)?
//   WO1_OUT=quality/wo1/gate-b0-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir>
//     --extra "&film=0&run=gate" --wait 3000 --script tools/probes/wo1-gate.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.CS2_OUT || 'quality/wo1/gate'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1), wait = ms => page.waitForTimeout(ms), log = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); };
  const st = () => page.evaluate(() => { const r = window.__vlRun, a = window.__arcade.snapshot(), isle = window.__vlDebug.scene.getObjectByName('blossom-isle-greybox');
    return { run: r?.phase, zip: a.position.map(v => +v.toFixed(1)), isleKids: isle ? isle.children.length : null, isleShown: isle ? isle.children.filter(c => c.visible).length : null,
      oldThings: (() => { const f = []; window.__vlDebug.scene.traverse(x => { if (/^(left-lantern|finds|light-flight|gate-puzzle)$/.test(x.name) && x.visible) f.push(x.name); }); return f; })() }; });
  for (let i = 0; i < 40; i++) { if (await page.evaluate(() => !!window.__vlRun)) break; await wait(500); }
  note('start', await st()); await shot('start');
  for (let i = 0; i < 8; i++) { await wait(1500); note('t', await st()); if ((await page.evaluate(() => window.__vlRun?.phase)) === 'gate') break; }
  await wait(1500); await shot('landed'); note('landed', await st());
  const voice = () => page.evaluate(() => ({ muted: window.__vlZipV3?.state?.().muted ?? null, expression: window.__vlZipV3?.state?.().expression ?? null, quiet: +(window.__vlRun.state.quiet ?? 0).toFixed(2), cam: window.__vlDebug.camera.position.toArray().map(v => +v.toFixed(2)), fov: window.__vlDebug.camera.fov, zipYaw: window.__arcade.snapshot().zipYaw, face: window.__vlRun.face ?? null }));
  for (let i = 0; i < 40; i++) { await wait(600); if (i > 14) await shot('g' + String(i).padStart(2, '0')); note('voice', await voice()); if ((await page.evaluate(() => window.__vlRun?.phase)) === 'end') break; }
  note('end', await st());
  for (let i = 0; i < 12; i++) { await wait(2000); await shot('lab-' + i); if (await page.evaluate(() => window.__vlRun?.labDone)) break; }
  note('lab done', await page.evaluate(() => window.__vlRun?.labDone));
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1));
};
