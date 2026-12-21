// Task AN5 (from an3-stage.mjs): the Mixamo and UAL2 clips on the clip stage (default row: Mira, Zip, the old man; `--who cmu`: braid, Zip, the child).
// Stills at a few moments of every piece (contact sheets by an1-sheet.py), and one recording at true speed in which each
// piece plays once for its own length with its name written on the frame (an1-frames.py takes frames out of it).
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/an3-stage.mjs --viewport 844x390 --input touch --pics quality/an3/stage
//     [--files cmu-crowd,cmu-talk,cmu-story,cmu-other] [--only A,B] [--at .1,.37,.63,.9] [--video quality/an3/video] [--skipframes 1]
//     [--who cmu|default]
import { harness, arg } from '../harness.mjs';
import { mkdirSync, renameSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
const PICS = arg('pics', 'quality/an5/stage'), VIDEO = arg('video', ''), ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const AT = arg('at', '.1,.37,.63,.9').split(',').map(Number);
const FILES = arg('files', 'mixamo-story,ual2-life').split(',');
const pieces = FILES.flatMap(f => JSON.parse(readFileSync(`public/characters/${f}.json`, 'utf8')).clips.map(c => ({ name: c.name, secs: c.duration, file: f })))
  .filter(p => !ONLY || ONLY.includes(p.name));
const h = await harness({ title: 'AN5 clip stage', outDefault: PICS, tool: 'an5-stage', lane: 'art' });
const { page } = h;
mkdirSync(PICS, { recursive: true });
const who = arg('who', 'default') === 'cmu' ? '&stageWho=cmu' : '';
const base = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0&story=0&capture=1&simlife=1&stage=clips' + who + arg('extra', '');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob,#route,.speech{visibility:hidden!important}';
const t0 = Date.now();
await h.open(base);
await page.waitForFunction(() => window.__vlStage?.ready, null, { timeout: 120000 });
await page.addStyleTag({ content: HIDE });
const st = await page.evaluate(() => { const s = window.__vlStage; return { names: s.names, lens: s.lens.toArray(), aim: s.aim.toArray(), centre: s.centre.toArray() }; });
const missing = pieces.filter(p => !st.names.includes(p.name)).map(p => p.name);
console.log('stage', JSON.stringify({ n: st.names.length, pieces: pieces.length, missing }));
const setLens = (pg, s) => pg.evaluate(([c, l, a]) => {
  window.__vlDebug.faders?.forEach(f => { f.halfW = 0; f.y0 = f.y1 = 0; });
  window.__arcade.pose(l[0] + (l[0] - c[0]) * 1.5, l[2] + (l[2] - c[2]) * 1.5, 0, .2, 4, 0);
  window.__arcade.frame(l, a);
}, [s.centre, s.lens, s.aim]);
await setLens(page, st);
await page.evaluate(() => window.__arcade.simulate(2));
await page.screenshot({ path: `${PICS}/stand.png` });
if (arg('skipframes', '0') !== '1') {
  for (const p of pieces) {
    for (let i = 0; i < AT.length; i++) {
      await page.evaluate(([n, u]) => { window.__vlStage.pose(n, u); window.__arcade.simulate(.35); }, [p.name, AT[i]]);
      await page.screenshot({ path: `${PICS}/clip-${p.name}-${i}.png` });
    }
  }
  await page.evaluate(() => window.__vlStage.stand());
}
writeFileSync(`${PICS}/stage.json`, JSON.stringify({ names: pieces.map(p => p.name), pieces, at: AT, quality: process.env.VL_QUALITY, when: new Date().toISOString() }, null, 1));
if (VIDEO) {
  mkdirSync(VIDEO, { recursive: true });
  const url = page.url().replace('&draw=lazy', '').replace('&capture=1', '');
  const browser = page.context().browser(); await page.close();
  const [vw, vh] = (arg('viewport', '844x390').split('x')).map(Number), VP = { width: vw, height: vh };
  const vctx = await browser.newContext({ viewport: VP, recordVideo: { dir: VIDEO, size: VP }, serviceWorkers: 'block' });
  await vctx.setOffline(true);
  const ROOT = path.resolve(arg('root', 'out'));
  await vctx.route('**/*', async route => { const u = new URL(route.request().url()); if (u.origin !== 'http://gpu.test') return route.abort();
    const rel = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname), file = path.resolve(ROOT, '.' + rel);
    if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: '' }); return route.fulfill({ path: file }); });
  const vpage = await vctx.newPage();
  const v0 = Date.now();
  await vpage.goto(url); await vpage.waitForFunction(() => window.__vlStage?.ready, null, { timeout: 120000 });
  await vpage.addStyleTag({ content: HIDE + ' #an3label{position:fixed;left:8px;top:6px;font:bold 15px sans-serif;color:#fff;text-shadow:0 0 3px #000;z-index:99999}' });
  await vpage.evaluate(() => { const d = document.createElement('div'); d.id = 'an3label'; document.body.appendChild(d); });
  await setLens(vpage, st); await vpage.waitForTimeout(2500);
  const marks = [];
  for (const p of pieces) {
    await vpage.evaluate(n => { document.getElementById('an3label').textContent = n; window.__vlStage.play(n); }, p.name);
    marks.push({ name: p.name, at: +((Date.now() - v0) / 1000).toFixed(2), secs: p.secs });
    await vpage.waitForTimeout(Math.round(p.secs * 1000) + 600);
  }
  await vpage.evaluate(() => { document.getElementById('an3label').textContent = 'stand'; window.__vlStage.stand(); }); await vpage.waitForTimeout(1500);
  const v = vpage.video(); await vctx.close();
  const src = await v.path(), dst = `${VIDEO}/an5-stage-${VP.width}x${VP.height}.webm`; renameSync(src, dst);
  writeFileSync(`${VIDEO}/an5-stage-marks-${VP.width}x${VP.height}.json`, JSON.stringify(marks, null, 1));
  console.log('video', dst, 'pieces', marks.length, '(marks: seconds from the recording page opening; the recording starts a little before)');
}
const errs = h.errors.map(e => e.msg).slice(0, 8);
console.log('page errors', errs.length, JSON.stringify(errs));
console.log('secs', ((Date.now() - t0) / 1000).toFixed(0));
await h.finish();
