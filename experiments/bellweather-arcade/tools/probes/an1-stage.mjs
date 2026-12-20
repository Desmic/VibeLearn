// Task AN1: the clip stage (?stage=clips): Zip, Mira and the old man side by side on the court, every clip of the shared
// library filmed at four moments (contact-sheet frames), one GPU frame-time read, and (--video dir) a recording at true
// speed of a list of clips acted in turn.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/an1-stage.mjs --viewport 844x390 --input touch --pics quality/an1/stage
//     [--only KneelFix,SpellCast] [--at .1,.37,.63,.9] [--video quality/an1/video --vclips Idle,KneelFix --vsecs 4] [--skipframes 1]
import { harness, arg } from '../harness.mjs';
import { mkdirSync, renameSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const PICS = arg('pics', 'quality/an1/stage'), VIDEO = arg('video', ''), ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const AT = arg('at', '.1,.37,.63,.9').split(',').map(Number);
const h = await harness({ title: 'AN1 clip stage', outDefault: PICS, tool: 'an1-stage', lane: 'art' });
const { page } = h;
mkdirSync(PICS, { recursive: true });
const base = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&story=0&capture=1&simlife=1&stage=clips' + arg('extra', '');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob,#route,.speech{visibility:hidden!important}';
const t0 = Date.now();
await h.open(base);
await page.waitForFunction(() => window.__vlStage?.ready, null, { timeout: 120000 });
await page.addStyleTag({ content: HIDE });
const st = await page.evaluate(() => { const s = window.__vlStage; return { names: s.names, lens: s.lens.toArray(), aim: s.aim.toArray(), centre: s.centre.toArray() }; });
console.log('stage', JSON.stringify({ n: st.names.length, centre: st.centre, lens: st.lens }));
const setLens = (pg, s) => pg.evaluate(([c, l, a]) => {
  window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; });
  // the player's Zip out of the shot: well behind the lens
  window.__arcade.pose(l[0] + (l[0] - c[0]) * 1.5, l[2] + (l[2] - c[2]) * 1.5, 0, .2, 4, 0);
  window.__arcade.frame(l, a);
}, [s.centre, s.lens, s.aim]);
await setLens(page, st);
await page.evaluate(() => window.__arcade.simulate(2));
await page.screenshot({ path: `${PICS}/stand.png` });
const gpu = () => page.evaluate(async () => {
  const r = window.__vlDebug.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const one = async () => { if (!ext) { window.__arcade.draw(); return null; }
    const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT);
    for (let i = 0; i < 200; i++) { await new Promise(res => requestAnimationFrame(res)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; }
    const bad = gl.getParameter(ext.GPU_DISJOINT_EXT), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q); return bad ? null : ns / 1e6; };
  for (let i = 0; i < 6; i++) await one();
  const ms = []; for (let i = 0; i < 20; i++) { const x = await one(); if (x !== null) ms.push(x); }
  ms.sort((a, b) => a - b); return ms.length ? { median: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * .9)].toFixed(2) } : null;
});
const gpuMs = await gpu();
console.log('gpu ms (stage, standing)', JSON.stringify(gpuMs));
// the CPU side too: rAF intervals with simulate+render each frame (as ZC4 read it)
const cpu = await page.evaluate(async () => {
  const A = window.__arcade, D = window.__vlDebug; const ts = []; let last = performance.now();
  await new Promise(res => { const tick = now => { ts.push(now - last); last = now; A.simulate(1 / 60); D.renderer.render(D.scene, D.camera); if (ts.length < 200) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
  const a = ts.slice(20).sort((p, q) => p - q); return { median: +a[a.length >> 1].toFixed(2), p90: +a[Math.floor(a.length * .9)].toFixed(2) };
});
console.log('frame ms (rAF, simulate+render)', JSON.stringify(cpu));
if (arg('skipframes', '0') !== '1') {
  for (const name of st.names) {
    if (ONLY && !ONLY.includes(name)) continue;
    for (let i = 0; i < AT.length; i++) {
      await page.evaluate(([n, u]) => { window.__vlStage.pose(n, u); window.__arcade.simulate(.35); }, [name, AT[i]]);
      await page.screenshot({ path: `${PICS}/clip-${name}-${i}.png` });
    }
  }
  await page.evaluate(() => window.__vlStage.stand());
}
writeFileSync(`${PICS}/stage.json`, JSON.stringify({ names: st.names, at: AT, gpu: gpuMs, frame: cpu, quality: process.env.VL_QUALITY, when: new Date().toISOString() }, null, 1));
// ── a recording at true speed: the same build in a window that draws every frame (the stills' page closed first) ──
if (VIDEO) {
  mkdirSync(VIDEO, { recursive: true });
  const url = page.url().replace('&draw=lazy', '').replace('&capture=1', '');
  const browser = page.context().browser(); await page.close();
  const VP = { width: 844, height: 390 };
  const vctx = await browser.newContext({ viewport: VP, recordVideo: { dir: VIDEO, size: VP }, serviceWorkers: 'block' });
  await vctx.setOffline(true);
  const ROOT = path.resolve(arg('root', 'out'));
  await vctx.route('**/*', async route => { const u = new URL(route.request().url()); if (u.origin !== 'http://gpu.test') return route.abort();
    const rel = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname), file = path.resolve(ROOT, '.' + rel);
    if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: '' }); return route.fulfill({ path: file }); });
  const vpage = await vctx.newPage();
  await vpage.goto(url); await vpage.waitForFunction(() => window.__vlStage?.ready, null, { timeout: 120000 });
  await vpage.addStyleTag({ content: HIDE }); await setLens(vpage, st); await vpage.waitForTimeout(2500);
  const list = arg('vclips', 'Idle,KneelFix,CrouchIdle,SitDown,SitIdle,SitUp,SpellEnter,SpellIdle,SpellCast,HitChest,HitHead,Interact,PickUp,Talk,TorchIdle,Push').split(',');
  const secs = +arg('vsecs', '3.5');
  for (const r of arg('vreact', 'flinch,start,dome').split(',').filter(Boolean)) { await vpage.evaluate(r => window.__vlStage.react(r), r); console.log('video react', r, ((Date.now() - t0) / 1000).toFixed(1)); await vpage.waitForTimeout(r === 'dome' ? 5000 : 2500); }
  for (const n of list) { await vpage.evaluate(n => window.__vlStage.play(n), n); console.log('video clip', n, ((Date.now() - t0) / 1000).toFixed(1)); await vpage.waitForTimeout(secs * 1000); }
  await vpage.evaluate(() => window.__vlStage.stand()); await vpage.waitForTimeout(2000);
  const v = vpage.video(); await vctx.close();
  const src = await v.path(), dst = `${VIDEO}/an1-stage-844x390.webm`; renameSync(src, dst); console.log('video', dst, 'order', list.join(','));
}
const errs = h.errors.map(e => e.msg).slice(0, 8);
console.log('page errors', errs.length, JSON.stringify(errs));
console.log('secs', ((Date.now() - t0) / 1000).toFixed(0));
await h.finish();
