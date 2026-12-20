// Task AN2: the recorded mouths on the faces (LS1's hookup applied), filmed close at true speed on the clip stage
// (?stage=clips, voices on). For each line: the lens on the speaker's face, the line said through the guide (so the
// face's cue is the game's), then pictures as fast as the page gives them, each labelled with the clip's time as heard,
// the cue (Rhubarb letter) at that time and the generic mouth (open / closed). Muted: the mouth is judged against the
// cue track's own timing, not by ear. Also a true-speed recording.
//   bash tools/probes/an2-run.sh tools/probes/an2-mouths.mjs --viewport 844x390 --input touch --pics quality/an2/mouths
//     [--lines "Mira|There you are, Zip! ...;Zip|..."] [--dist .62]
import { harness, arg } from '../harness.mjs';
import { mkdirSync, existsSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const PICS = arg('pics', 'quality/an2/mouths'), DIST = +arg('dist', '.62');
const LINES = arg('lines', 'Mira|There you are, Zip! The garden bell has been waiting for you.;Zip|Real models are nets like mine, with billions of links. They guess pieces of words, learned from huge amounts of text. The loop is the same: each new piece joins the input.')
  .split(';').map(x => x.split('|'));
const h = await harness({ title: 'AN2 mouths', outDefault: PICS, tool: 'an2-mouths', lane: 'art' });
mkdirSync(PICS, { recursive: true });
const base = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&story=0&simlife=1&stage=clips&stageVoice=1' + arg('extra', '');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob,#route,.speech,.bark,.bubble{visibility:hidden!important}';
await h.open(base);
await h.page.waitForFunction(() => window.__vlStage?.ready, null, { timeout: 120000 });
const url = h.page.url().replace('&draw=lazy', '').replace('&capture=1', '');
const browser = h.page.context().browser(); await h.page.close();
const VP = { width: 844, height: 390 };
const ctx = await browser.newContext({ viewport: VP, recordVideo: { dir: PICS, size: VP }, serviceWorkers: 'block' });
await ctx.setOffline(true);
const ROOT = path.resolve(arg('root', 'out'));
await ctx.route('**/*', async route => { const u = new URL(route.request().url()); if (u.origin !== 'http://gpu.test') return route.abort();
  const rel = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname), file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: '' }); return route.fulfill({ path: file }); });
const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(url); await page.waitForFunction(() => window.__vlStage?.ready && window.__vlVoice, null, { timeout: 120000 });
await page.addStyleTag({ content: HIDE });
await page.keyboard.press('Shift');
await page.evaluate(async () => { const a = window.__vlAudio?.(); await a?.ctx.resume(); await window.__vlVoice.ready; });
await page.waitForTimeout(2500);
const out = [];
for (const [who, text, dd] of LINES) {
  // the lens close on the face, a little from the side of the row's front
  await page.evaluate(([who, d]) => {
    const S = window.__vlStage, f = S.face(who), c = S.centre, l = S.lens;
    const fw = [l[0] ?? l.x, 0, (l[2] ?? l.z)]; const fx = fw[0] - c.x, fz = fw[2] - c.z, n = Math.hypot(fx, fz);
    const dy = who === 'Warden' ? -.25 : -.03;   // his mask sits below the hood's middle
    const lens = [f.x + fx / n * d + .1, f.y + dy, f.z + fz / n * d];
    window.__vlDebug.faders?.forEach(x => { x.halfW = 0; x.y0 = x.y1 = 0; });
    // (the lens focuses on Zip: for the tall Warden he stands just before him, under the frame)
    if (who === 'Warden') window.__arcade.pose(f.x + fx / n * .7, f.z + fz / n * .7, 0, .2, 4, 0);
    else window.__arcade.pose(c.x + fx / n * 6, c.z + fz / n * 6, 0, .2, 4, 0);
    window.__arcade.frame(lens, [f.x, f.y + dy - .03, f.z]);
  }, [who, dd ? +dd : DIST]);
  await page.waitForTimeout(1200);
  // --express <name>: Zip wears an expression while he speaks (does a smile survive the words?)
  if (who === 'Zip' && arg('express', '')) { await page.evaluate(x => window.__vlStage.express(x), arg('express', '')); await page.waitForTimeout(900); }
  const secs = await page.evaluate(([w, t]) => window.__vlStage.say(w, t), [who, text]);
  console.log('say', who, secs.toFixed(2), text.slice(0, 40));
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < (secs + .8) * 1000) {
    const probe = w => { const v = window.__vlVoice, c = v.clipNow(w), m = v.mouth(w);
      let cue = '-'; if (c) { const tr = v.lips.track(c.key); if (tr) { const tt = c.t + .04; let k = -1; for (let j = 0; j < tr.at.length; j++) if (tr.at[j] <= tt) k = j; cue = k < 0 ? 'X' : tr.shape[k]; } }
      return { sh: w === 'Zip' ? window.__vlStage.zipShapes() : null, t: c ? +c.t.toFixed(3) : null, key: c?.key ?? null, cue, open: m ? +m.open.toFixed(2) : null, closed: m ? +m.closed.toFixed(2) : null }; };
    const a = await page.evaluate(probe, who);
    const file = `${who.toLowerCase()}-${String(i).padStart(3, '0')}.png`;
    await page.screenshot({ path: `${PICS}/${file}`, ...(arg('whole', '') ? {} : { clip: { x: 272, y: 20, width: 300, height: 300 } }) });
    const b = await page.evaluate(probe, who);
    // the picture lies between the two reads: labelled with the read after it when the cue held, else both
    out.push({ who, i, file, ...a, tAfter: b.t, cueAfter: b.cue }); i++;
  }
  await page.waitForTimeout(800);
}
writeFileSync(`${PICS}/mouths.json`, JSON.stringify(out, null, 1));
const v = page.video(); await ctx.close();
const src = await v.path(), dst = `${PICS}/an2-mouths-844x390.webm`; renameSync(src, dst); console.log('video', dst);
console.log('frames', out.length, 'page errors', errs.length, JSON.stringify(errs.slice(0, 5)));
await h.finish();
