// Task SC1: look at the court's two directed scenes on the RTX (no checks: pictures, one frame-time read per camera, a
// recording at true speed). Scene A: the morning (the film coming in on each actor, a wide of the court). Scene B: the
// Warden's first case (beat=attack).
//   VL_RTX_OFFLINE=1 VL_QUALITY=high node tools/probes/sc1shot.mjs --scene a|b --viewport 844x390 --input touch --pics quality/sc1 [--video quality/sc1/video] [--only glass,rider]
import { harness, arg } from '../harness.mjs';
import { mkdirSync, renameSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const SCENE = arg('scene', 'a'), PICS = arg('pics', 'quality/sc1'), VIDEO = arg('video', ''), ONLY = arg('only', '') ? arg('only', '').split(',') : null;
const h = await harness({ title: 'SC1 scenes', outDefault: PICS, tool: 'sc1shot', lane: 'art' });
const { page } = h;
mkdirSync(PICS, { recursive: true });
const VP = page.viewportSize(), tag = `${VP.width}x${VP.height}`;
const base = '&level=city&city=1&portal=1&hud=world&dream=1&title=0&adaptive=0&voices=0' + (SCENE === 'run' || SCENE === 'map' ? '&capture=1&simlife=1' : SCENE === 'a' ? (arg('story', '0') === '1' ? '&capture=1&simlife=1' : '&story=0&capture=1&simlife=1') : '&capture=1&simlife=1&beat=attack') + arg('extra', '');
const t0 = Date.now();
await h.open(base);
await page.waitForFunction(() => !!window.__vlCity, null, { timeout: 120000 }).catch(() => {});
await page.waitForTimeout(+arg('wait', '9000'));
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.story-card,.toast,.world-label,.control-hint,.beacon-edge,.round,.place-name,#place,.target-brackets,.satchel-bar,.brand,.hint,.stick-zone,.stick-base,.stick-knob,#route{visibility:hidden!important}';
if (SCENE !== 'run' || arg('hide', '0') === '1') await page.addStyleTag({ content: HIDE });
if (arg('eval', '')) console.log('eval', JSON.stringify(await page.evaluate(arg('eval', '')).catch(e => String(e))));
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
const times = {};
const shoot = async name => { await page.screenshot({ path: `${PICS}/${SCENE}-${name}-${tag}.png` }); console.log('shot', `${PICS}/${SCENE}-${name}-${tag}.png`); };

if (SCENE === 'a' && arg('kind', '')) {
  // kindness: Zip makes a small thing by someone; they take it
  const who = arg('kind', 'woman');
  const a = await page.evaluate(w => { const x = window.__vlCourtScene.actors.find(a => a.id === w); return { at: [x.p.root.position.x, x.p.root.position.z], face: x.p.root.rotation.y }; }, who);
  const zx = a.at[0] - Math.sin(a.face) * 1.7, zz = a.at[1] - Math.cos(a.face) * 1.7, yaw = Math.atan2(zx - a.at[0], zz - a.at[1]);
  await page.evaluate(([x, z, y]) => { window.__vlCourtScene.release(); window.__arcade.pose(x, z, y, .2, 4.2, y); window.__arcade.simulate(3.5); }, [zx, zz, yaw]);
  const sent = await page.evaluate(t => { const d = window.__vlDream; if (!d) return 'no dream'; d.send(t); return d.made.length; }, arg('say', 'a flower'));
  console.log('made', sent, await page.evaluate(() => window.__vlDream?.made.at(-1)?.radius), JSON.stringify(await page.evaluate(() => ({ story: window.__vlStory?.beat, frozen: window.__vlStory?.frozen }))));
  for (const [i, t] of [[1, 1.6], [2, 1.2], [3, 2.0]]) { await page.evaluate(t => window.__arcade.simulate(t), t); await page.waitForTimeout(900); await shoot(`kind-${who}-${i}`); }
}
if (SCENE === 'a' && !arg('kind', '')) {
  const actors = await page.evaluate(() => window.__vlCourtScene?.actors.map(a => ({ id: a.id, at: [a.p.root.position.x, a.p.root.position.z], face: a.p.root.rotation.y })) ?? []);
  console.log('actors', JSON.stringify(actors));
  // a wide of the court: the scenes as they play
  await page.evaluate(() => { window.__arcade.pose(-1.2, 8.4, 0, .25, 5, 0); window.__arcade.simulate(2); window.__arcade.frame([-.5, 4.2, 11.5], [0, .9, 3]); });
  await page.waitForTimeout(300); times.wide = await gpu(); await shoot('wide');
  await page.evaluate(() => window.__arcade.frame([0, 17, 9.5], [0, 0, 4.2]));
  await page.waitForTimeout(200); await shoot('over');
  await page.evaluate(() => window.__arcade.frame(null));
  // each actor: Zip stands near, stops; the film comes in
  for (const a of actors) {
    if (ONLY && !ONLY.includes(a.id)) continue;
    // stand in front of them (or round to the side where that is open ground), facing them, clear of the others
    const spot = await page.evaluate(([a, all]) => { for (const off of [.3, -.3, .7, -.7, 1.1, -1.1, 1.5, -1.5]) for (const d of [1.6, 1.9, 1.35]) {
      const y = a.face + off, x = a.at[0] - Math.sin(y) * d, z = a.at[1] - Math.cos(y) * d;
      if (!window.__arcade.walkable(x, z)) continue; if (all.some(b => b.id !== a.id && Math.hypot(b.at[0] - x, b.at[1] - z) < Math.max(1.2, Math.hypot(a.at[0] - x, a.at[1] - z) * .85))) continue;
      return [x, z]; } return null; }, [a, actors]);
    if (!spot) { console.log(a.id, 'no open ground near'); continue; }
    const [zx, zz] = spot, yaw = Math.atan2(zx - a.at[0], zz - a.at[1]);
    await page.evaluate(([x, z, y]) => { window.__vlCourtScene.release(); window.__arcade.pose(x, z, y, .2, 4.2, y); window.__arcade.simulate(.1); }, [zx, zz, yaw]);
    await page.evaluate(() => window.__arcade.simulate(1.0));
    await shoot(`${a.id}-before`);
    const st = await page.evaluate(() => { window.__arcade.simulate(3.4); const c = window.__vlCourtScene; return { k: +c.k.toFixed(2), on: c.on, seen: c.seen, zip: window.__arcade.snapshot().position }; });
    console.log(a.id, JSON.stringify(st));
    if (!times.close) times.close = await gpu();
    await shoot(`${a.id}-close`);
    await page.evaluate(() => window.__arcade.simulate(2.2));
    await shoot(`${a.id}-close2`);
  }
}
if (SCENE === 'map') {
  // (task SC2) the court for staging: the walk grid, who stands where, overheads
  const grid = await page.evaluate(() => { const W = window.__arcade.walkable, rows = []; for (let z = -16; z <= 14; z += .5) { let r = ''; for (let x = -12; x <= 14; x += .5) r += W(x, z) ? '#' : '.'; rows.push(String(z).padStart(5) + ' ' + r); } return rows.join('\n'); });
  writeFileSync(`${PICS}/walk.txt`, '      x from -12 to 14 by .5\n' + grid);
  const who = await page.evaluate(() => { const out = {}; const s = window.__vlDebug?.scene ?? null; const m = (n) => { let o = null; window.__arcade && (o = null); return o; }; void m;
    const sc = window.__vlCourtScene; out.actors = sc?.actors.map(a => [a.id, +a.p.root.position.x.toFixed(2), +a.p.root.position.z.toFixed(2)]);
    out.zip = window.__arcade.snapshot().position; return out; });
  console.log('who', JSON.stringify(who));
  for (const [n, p, l] of [['over', [0, 30, 0.1], [0, 0, 0]], ['overS', [0, 18, 9], [0, 0, 3]], ['overN', [3, 18, -6], [3, 0, -11]]]) { await page.evaluate(([p, l]) => window.__arcade.frame(p, l), [p, l]); await page.waitForTimeout(250); await shoot(n); }
  await page.evaluate(() => window.__arcade.frame(null));
}
if (SCENE === 'run') {
  // (task SC2) the first level's run from the default start: pictures at times, what is on screen as text, the story's state
  // --steps "t:js;t:js" (js run at that second, e.g. a word said)
  const steps = (arg('steps', '') || '').split(';').filter(Boolean).map(s => { const i = s.indexOf(':'); return [+s.slice(0, i), s.slice(i + 1)]; });
  const at = arg('at', '1,4,8,14,20').split(',').map(Number);
  const all = [...new Set([...at, ...steps.map(s => s[0])])].sort((a, b) => a - b);
  let last = 0;
  for (const s of all) {
    if (s > last) { let left = s - last; while (left > 0) { const d = Math.min(2, left); await page.evaluate(d => window.__arcade.simulate(d), d); left -= d; } } last = s;
    for (const [ts, js] of steps) if (ts === s) console.log('step', s, JSON.stringify(await page.evaluate(js).catch(e => String(e))));
    if (!at.includes(s)) continue;
    const st = await page.evaluate(() => ({ beat: window.__vlStory?.beat, frozen: window.__vlStory?.frozen, run: window.__vlRun ?? null, play: window.__vlPlay ? { phase: window.__vlPlay.phase, page: window.__vlPlay.page.state, things: window.__vlPlay.things.length } : null, line: window.__vlDream?.isOpen,
      text: [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > .05).map(e => e.textContent.trim().slice(0, 50)).slice(0, 12) }));
    console.log('t', s, JSON.stringify(st));
    await shoot('t' + String(s).padStart(3, '0'));
    if (arg('gpuat', '') && +arg('gpuat', '') === s) times['t' + s] = await gpu();
  }
}
if (SCENE === 'b') {
  // the Warden's first case: the film runs itself; a picture every so often, the step it is on, and the frame time wide and close
  const at = [2, 4, 6, 8, 10, 12, 14, 16, 19, 22, 25, 29];
  let last = 0;
  for (const s of at) {
    await page.evaluate(d => window.__arcade.simulate(d), s - last); last = s;
    const st = await page.evaluate(() => ({ beat: window.__vlStory?.beat, step: window.__vlAttack?.step, case: window.__vlAttack?.case, drain: window.__vlAttack?.drain }));
    console.log('t', s, JSON.stringify(st));
    await shoot('t' + String(s).padStart(2, '0'));
    if (s === 6 && !times.wide) times.wide = await gpu();
    if (st.case?.t > 3 && !times.close) times.close = await gpu();
  }
}
console.log('gpu ms', JSON.stringify(times));
// ── a recording at true speed: the same build in a window of its own that draws every frame (the stills' window closed
// first: one game at a time) ──
let vpage = null, vctx = null;
if (VIDEO) {
  mkdirSync(VIDEO, { recursive: true });
  const url = page.url().replace('&draw=lazy', '').replace('&capture=1', '&music=1');
  const browser = page.context().browser(); await page.close();
  vctx = await browser.newContext({ viewport: VP, recordVideo: { dir: VIDEO, size: VP }, serviceWorkers: 'block' });
  await vctx.setOffline(true);
  const ROOT = path.resolve(arg('root', 'out'));
  await vctx.route('**/*', async route => { const u = new URL(route.request().url()); if (u.origin !== 'http://gpu.test') return route.abort();
    const rel = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname), file = path.resolve(ROOT, '.' + rel);
    if (!file.startsWith(ROOT + path.sep) || !existsSync(file)) return route.fulfill({ status: 404, body: '' }); return route.fulfill({ path: file }); });
  vpage = await vctx.newPage();
  await vpage.goto(url); await vpage.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
  await vpage.waitForTimeout(8000); if (SCENE !== 'run' || arg('hide', '') === '1') await vpage.addStyleTag({ content: HIDE });
  const walk = async (from, to, stopAt = 1.7, max = 8000) => {
    const yaw = Math.atan2(-(to[0] - from[0]), -(to[1] - from[1]));
    await vpage.evaluate(([f, y]) => { window.__vlCourtScene?.release(); window.__arcade.pose(f[0], f[1], y, .22, 4.4, y); }, [from, yaw]);
    await vpage.waitForTimeout(700); await vpage.keyboard.down('KeyW'); const t = Date.now();
    while (Date.now() - t < max) { const p = await vpage.evaluate(() => window.__arcade.snapshot().position); if (Math.hypot(p[0] - to[0], p[2] - to[1]) < stopAt) break; await vpage.waitForTimeout(40); }
    await vpage.keyboard.up('KeyW');
  };
  if (SCENE === 'a') {
    // walking past the old woman does nothing; stopping by the man with the glass flowers, the film comes in; walking on, it goes back
    await walk([5.2, 7.8], [-.2, 2.4], .5, 3600);
    await walk([-.2, 6.2], [-3.9, 4.25], 1.75); await vpage.waitForTimeout(7500);
    await vpage.keyboard.down('KeyS'); await vpage.waitForTimeout(1300); await vpage.keyboard.up('KeyS'); await vpage.waitForTimeout(1500);
    await walk([-.6, 7.4], [2.45, 4.95], 1.8); await vpage.waitForTimeout(8000);
    await walk([-3.6, 9.2], [-3.85, 7.3], 1.7); await vpage.waitForTimeout(7000);
  } else if (SCENE === 'run') {
    // --vsteps "t:js;..." at seconds from the start of the recording (the run's own clock starts at load)
    const vs = (arg('vsteps', '') || '').split(';').filter(Boolean).map(x => { const i = x.indexOf(':'); return [+x.slice(0, i), x.slice(i + 1)]; }).sort((p, q) => p[0] - q[0]);
    const t0 = Date.now();
    for (const [ts, js] of vs) { const w = ts * 1000 - (Date.now() - t0); if (w > 0) await vpage.waitForTimeout(w); console.log('vstep', ts, JSON.stringify(await vpage.evaluate(js).catch(e => String(e)))); }
    const rest = +arg('videosecs', '40') * 1000 - (Date.now() - t0); if (rest > 0) await vpage.waitForTimeout(rest);
  } else {
    await vpage.waitForTimeout(+arg('videosecs', '40') * 1000);
  }
  const vp = vpage.video(); await vctx.close();
  const src = await vp.path(), dst = `${VIDEO}/sc1-${SCENE}-${tag}.webm`; renameSync(src, dst); console.log('video', dst);
}

writeFileSync(`${PICS}/${SCENE}-gpu-${tag}.json`, JSON.stringify({ quality: process.env.VL_QUALITY, times, at: new Date().toISOString() }, null, 1));
const errs = VIDEO ? [] : await page.evaluate(() => (window.__vlErrors ?? []).slice?.(0, 5) ?? []);
console.log('took', ((Date.now() - t0) / 1000).toFixed(0), 's; page errors', JSON.stringify(errs));
await h.finish?.();
