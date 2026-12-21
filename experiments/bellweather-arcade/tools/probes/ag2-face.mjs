// AG2 copy of an5-scene.mjs: adds Zip's held expression, his face shapes' weights and a close crop of his head at each still.
// Task AN5 (from an2-scene.mjs): watch a scene at true speed on the RTX (844x390, muted, every frame drawn, recorded with VL_VIDEO), with
// pictures at set times and, at each, what the bodies wear: the Warden's clips and jaw (and the cue of his playing line),
// and where his head is on screen (for close crops). Frame time read from the page's own frames.
//   VL_DRAW=always VL_VIDEO=quality/an2/video bash tools/probes/an2-run.sh tools/probes/an2-scene.mjs --viewport 844x390
//     --input touch --out quality/an2/warden --what warden --at 3,6.4,10 [--every .5 --from 4 --to 20] [--secs 60]
//   --what warden: the court scene from the Warden's coming (`run=warden`); morning: the run from its start (no film);
//   film: the opening film (`film=1`), times are the film's
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'AN5 scene', outDefault: 'quality/an5/scene', tool: 'an5-scene', lane: 'art' });
const { page } = h;
const WHAT = arg('what', 'warden');
page.on('console', m => { const t = m.text(); if (/error|Error|\[warden\]|\[clips\]|\[people\]/.test(t)) console.log('[page]', t.slice(0, 300)); });
const url = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&music=0' + (WHAT === 'warden' ? '&run=warden' : WHAT === 'film' ? '&film=1' : '&film=0') + arg('extra', '');
await h.open(url);
await page.waitForFunction(w => w === 'film' ? !!window.__vlFilm?.playing : !!window.__vlRun, WHAT, { timeout: 120000 }).catch(() => console.log('NOT STARTED'));
await page.keyboard.press('Shift');
await page.evaluate(async () => { try { await window.__vlAudio?.()?.ctx.resume(); } catch {} });
let at = arg('at', '').split(',').filter(Boolean).map(Number);
const every = +arg('every', '0'); if (every) for (let x = +arg('from', '0'); x <= +arg('to', '0') + 1e-6; x += every) at.push(+x.toFixed(2));
at = [...new Set(at)].sort((a, b) => a - b);
const T0 = Date.now(), log = [];
const zipFace = () => page.evaluate(() => {
  const D = window.__vlDebug, z = window.__vlZipV3; let m = null;
  D.scene.traverse(o => { if (!m && o.morphTargetDictionary && 'browSad' in o.morphTargetDictionary) m = o; });
  const shapes = {}; if (m) for (const [n, k] of Object.entries(m.morphTargetDictionary)) { const v = m.morphTargetInfluences[k]; if (v > .02) shapes[n] = +v.toFixed(2); }
  let head = null; if (m) { const b = new D.THREE.Box3().setFromObject(m), c = b.getCenter(new D.THREE.Vector3()), p = c.clone().project(D.camera); head = [(p.x + 1) / 2, (1 - p.y) / 2, p.z]; }
  return { expr: z?.state?.().expression ?? null, feeling: z?.state?.().feeling ?? null, shapes, head, mesh: m?.name ?? null };
});
const stat = () => page.evaluate(w => {
  const D = window.__vlDebug, f = window.__vlFilm, run = window.__vlRun;
  let W = null; D.scene.traverse(o => { if (o.name === 'warden-court' && o.userData.figure) W = o.userData.figure; });
  const v = window.__vlVoice, c = v?.clipNow('Warden');
  let cue = '-'; if (c) { const tr = v.lips.track(c.key); if (tr) { let k = -1; for (let j = 0; j < tr.at.length; j++) if (tr.at[j] <= c.t + .04) k = j; cue = k < 0 ? 'X' : tr.shape[k]; } }
  let head = null; if (W && W.root.visible) { const p = W.head.getWorldPosition(new D.THREE.Vector3()).project(D.camera); head = [+((p.x + 1) / 2).toFixed(3), +((1 - p.y) / 2).toFixed(3), p.z < 1 ? 1 : 0]; }
  return { t: w === 'film' ? f?.t : run?.t, board: f?.board, step: run?.step, phase: run?.phase, warden: W ? { ...W.clips, shown: +W.shown.toFixed(2) } : null, wline: c ? { t: +c.t.toFixed(2), cue } : null, head, fear: window.__vlArrival?.on ? window.__vlArrival.cast.map(c => c.key + ':' + (c.started ? c.clip : '-')).join(' ') : null };
}, WHAT);
await page.evaluate(() => { const ft = window.__an2ft = []; let last = performance.now(); const f = now => { ft.push(now - last); last = now; requestAnimationFrame(f); }; requestAnimationFrame(f); });
let i = 0; const secs = +arg('secs', '70');
// (r2) --step 1: from the first still on, the game's clock held and stepped by simulate() to each still's time (exact times at
// any size; needs &simlife=1 in --extra so the morning's people tick in simulated seconds)
const STEP = !!arg('step', '');
if (STEP && at.length) {
  for (;;) { const s = await stat(); if (s.t != null && s.t >= at[0] - .05) break; if ((Date.now() - T0) > secs * 1000) break; await page.waitForTimeout(30); }
  await page.evaluate(() => window.__arcade.hold(true));
  for (; i < at.length; i++) {
    let s = await stat(); if (s.t < at[i]) { await page.evaluate(d => window.__arcade.simulate(d), at[i] - s.t); s = await stat(); }
    await page.evaluate(() => window.__arcade.draw?.());
    const name = `${h.OUT}/t${String(at[i].toFixed(1)).replace('.', '_').padStart(5, '0')}.png`; await page.screenshot({ path: name });
    const zf = await zipFace(); log.push({ want: at[i], ...s, zip: zf }); console.log('shot', at[i], JSON.stringify(zf));
    if (zf.head && zf.head[2] < 1) { const vp = page.viewportSize(), cx = zf.head[0] * vp.width, cy = zf.head[1] * vp.height, w = vp.width * .22;
      await page.screenshot({ path: name.replace('.png', '-face.png'), clip: { x: Math.max(0, Math.min(vp.width - w, cx - w / 2)), y: Math.max(0, Math.min(vp.height - w * .7, cy - w * .35)), width: w, height: w * .7 } }); }
  }
  // --variants 1: at the last still (clock held), his face set by hand to a few mixes and drawn again, his head cropped close
  if (arg('variants', '')) {
    const V = { now: null, nopress: { press: 0 }, nopress_open: { press: 0, open: .3 }, press3_open: { press: .3, open: .25 },
      nopress_open_ee: { press: 0, open: .3, ee: .3 }, frown0: { frown: 0 }, smile_neg: { press: 0, open: .2, pucker: .6 } };
    const base = await page.evaluate(() => { let m = null; window.__vlDebug.scene.traverse(o => { if (!m && o.morphTargetDictionary && 'browSad' in o.morphTargetDictionary) m = o; }); return m ? [...m.morphTargetInfluences] : null; });
    for (const [name, mix] of Object.entries(V)) {
      const box = await page.evaluate(([base, mix]) => { const D = window.__vlDebug; let m = null; D.scene.traverse(o => { if (!m && o.morphTargetDictionary && 'browSad' in o.morphTargetDictionary) m = o; });
        m.morphTargetInfluences.splice(0, base.length, ...base); if (mix) for (const [k, v] of Object.entries(mix)) { const i = m.morphTargetDictionary[k]; if (i != null) m.morphTargetInfluences[i] = v; }
        window.__arcade.draw?.(); const b = new D.THREE.Box3().setFromObject(m); const pts = []; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new D.THREE.Vector3(x, y, z).project(D.camera));
        const r = document.querySelector('canvas').getBoundingClientRect(); const xs = pts.map(p => (p.x + 1) / 2 * r.width), ys = pts.map(p => (1 - p.y) / 2 * r.height); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }, [base, mix]);
      const vp = page.viewportSize(), x0 = Math.max(0, box[0]), y0 = Math.max(0, box[1] + (box[3] - box[1]) * .3), x1 = Math.min(vp.width, box[2]), y1 = Math.min(vp.height, box[3]);
      await page.screenshot({ path: `${h.OUT}/var-${name}.png`, clip: { x: x0, y: y0, width: Math.max(40, x1 - x0), height: Math.max(40, y1 - y0) } }); console.log('variant', name, box.map(Math.round));
    }
  }
  await page.evaluate(() => window.__arcade.hold(false));
}
for (;;) {
  const s = await stat();
  if (i < at.length && s.t != null && s.t >= at[i]) { const name = `${h.OUT}/t${String(at[i].toFixed(1)).replace('.', '_').padStart(5, '0')}.png`; await page.screenshot({ path: name }); log.push({ want: at[i], ...s }); console.log('shot', at[i], JSON.stringify(s)); i++; continue; }
  if (i >= at.length && (Date.now() - T0) > 3000) break;
  if ((Date.now() - T0) > secs * 1000) { console.log('TIME UP at', JSON.stringify(s)); break; }
  await page.waitForTimeout(60);
}
const ft = (await page.evaluate(() => window.__an2ft)).slice(30).sort((a, b) => a - b);
const q = k => ft[Math.min(ft.length - 1, Math.floor(ft.length * k))]?.toFixed(1);
console.log(`FRAMES n ${ft.length} median ${q(.5)} ms p90 ${q(.9)} ms p99 ${q(.99)} ms`);
log.push({ frames: { n: ft.length, median: +q(.5), p90: +q(.9), p99: +q(.99) } });
writeFileSync(h.OUT + '/log.json', JSON.stringify(log, null, 1));
console.log('SECONDS', ((Date.now() - T0) / 1000).toFixed(1));
await h.finish();
