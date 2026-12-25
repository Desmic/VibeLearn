// Task TQ1 (TQ1-D3): the court's shade after a graphics loss, judged by the PICTURE (the grey of the gate's inner wall and of the paving), not by counts.
//   VL_CHIP=intel node tools/probes/tq1-sun.mjs      logic lane, one window, 844x390
// First the source as it is. If the shade does not come back: what does bring it back, and from there on the line `sun.shadow.map=null` of tq1-wire.py's part `sun`
// is played by the probe (its listener runs right after main.ts's own, before the first picture). Then in play again, and with the pause card open.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const S = 'E:/Projects/VibeLearn/_scratch_review/tq1', out = S + '/look/844/sun'; mkdirSync(out, { recursive: true }); process.env.TMP = process.env.TEMP = S + '/tmp';
/** TQ1's own two listeners (the city's shadow, the sky's reflection) kept from hearing the return while `__tq1Old` is set: the first loss then shows main.ts alone */
async function tellApart(page) { await page.addInitScript(() => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t, f, ...a) { if (t === 'webglcontextrestored' && /\.back\+\+/.test(String(f))) { const h = f; f = function (e) { if (!window.__tq1Old) h.call(this, e); }; } return add.call(this, t, f, ...a); }; }); }
let bad = 0, g, base; const back = await takeLock('tq1');
const say = (ok, ...a) => { if (!ok) bad++; g.log(ok ? 'PASS' : 'FAIL', ...a); };
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
/** a still, and the mean grey of the wall and the paving in it */
async function look(n) { const b = await g.page.screenshot({ path: `${out}/${n}.jpg`, quality: 92, type: 'jpeg' });
  const m = await g.page.evaluate(async s => { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(s), c => c.charCodeAt(0))])), c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const f = (l, t, r, d) => { const p = x.getImageData(l, t, r - l, d - t).data; let a = 0; for (let i = 0; i < p.length; i += 4) a += .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; return +(a / (p.length / 4)).toFixed(1); }; return { wall: f(600, 100, 660, 360), paving: f(120, 300, 280, 370) }; }, b.toString('base64'));
  g.log(n, m); return m; }
const near = m => Math.abs(m.wall - base.wall) < 12 && Math.abs(m.paving - base.paving) < 12;
const stand = () => g.ev(() => { const A = window.__arcade; window.__vlMood?.force(null); A.hold(true); A.frame(null); A.pose(1.7, 0 - 7.5, 0, .2, 3.4, 0); A.simulate(1); A.draw(); A.draw(); });
const state = t => g.ev(() => { const D = window.__vlDebug, r = D.renderer; let sun; D.scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) sun = o; }); const s = sun.shadow, p = s.map && r.properties.get(s.map), d = s.map?.depthTexture, q = d && r.properties.get(d); let cast = 0, held = 0; D.scene.traverse(o => { if (o.castShadow && o.isMesh) { cast++; if (o.layers.mask === 1 << 30) held++; } });
  return { needs: r.shadowMap.needsUpdate, auto: r.shadowMap.autoUpdate, on: r.shadowMap.enabled, type: r.shadowMap.type, map: s.map && [s.map.width, s.map.height], fb: !!p?.__webglFramebuffer, bound: p?.__boundDepthTexture === d, depth: !!q?.__webglTexture, versions: d && [d.version, q.__version], cmp: d?.compareFunction, cast, held, sun: sun.position.toArray().map(v => +v.toFixed(1)), at: sun.target.position.toArray().map(v => +v.toFixed(1)), seen: window.__tq1Seen?.splice(0).slice(0, 24), gl: r.getContext().getError() }; }).then(s => g.log('state', t, s));
async function lose() { await g.ev(() => { const gl = window.__vlDebug.renderer.getContext(); (window.__lose = window.__lose ?? gl.getExtension('WEBGL_lose_context')).loseContext(); }); await g.wait(1200); await g.ev(() => window.__lose.restoreContext());
  for (let i = 0; i < 200 && !(await g.ev(() => document.getElementById('loading').hidden)); i++) await g.wait(150); }
try {
  g = await openGame({ root: S + '/game-a/out', out, size: '844x390', query: { film: 0, zip: 'v5' }, trace: false, prep: tellApart }); await g.page.addStyleTag({ content: HIDE });
  for (let i = 0, same = 0, last = ''; i < 60 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length, window.__vlCourtPlace?.stats?.pieces ?? 0].join(); }); same = s === last && !s.endsWith(',0') ? same + 1 : 0; last = s; await g.wait(1500); }
  await g.page.keyboard.press('Escape'); if (await g.ev(() => !document.getElementById('menu').hidden)) await g.page.keyboard.press('Escape'); g.log('settled');
  // every asking of three's shadow drawer after a return is written down: who asks (lights, the lens's layers), whether the map was due
  await g.ev(() => { window.__tq1Seen = []; let sun; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) sun = o; }); window.__tq1Sun = sun;
    const r = window.__vlDebug.renderer, wrap = () => { const M = r.shadowMap; if (M.__tq1) return; M.__tq1 = 1; const f = M.render; M.render = function (l, sc, c) { const due = M.autoUpdate || M.needsUpdate, n = r.info.render.calls; f.call(this, l, sc, c); if (due) window.__tq1Seen.push([l.length, c.type, c.layers.mask, sc.children.length, r.info.render.calls - n]); }; }; wrap(); r.domElement.addEventListener('webglcontextrestored', () => { wrap(); if (window.__tq1Mend) sun.shadow.map = null; }); });
  await stand(); base = await look('before'); await state('before'); say(base.wall < 50, 'before: the wall lies in shade', base);
  // the source as it is
  await g.ev(() => { window.__tq1Old = true; }); await lose(); await g.ev(() => { window.__tq1Old = false; }); const was = await look('asis-first'), good = near(was); await state('as it is'); g.log(good ? 'NOTE as it is, the shade comes back: no line is wanted' : 'NOTE as it is, the shade is GONE', was);
  if (!good) { await g.ev(() => { const A = window.__arcade; window.__vlDebug.renderer.shadowMap.needsUpdate = true; A.draw(); A.draw(); }); g.log('NOTE the map asked for once more:', near(await look('again')) ? 'back' : 'still gone'); await state('again');
    await g.ev(() => { const A = window.__arcade; window.__tq1Sun.shadow.map = null; window.__vlDebug.renderer.shadowMap.needsUpdate = true; A.draw(); A.draw(); }); g.log('NOTE the map let go by hand:', near(await look('letgo')) ? 'back' : 'still gone'); await state('let go'); await g.ev(() => { window.__tq1Mend = true; }); }
  // in play
  await stand(); await lose(); const a = await look('play-first'); await state('in play'); say(near(a), (good ? 'as it is, TQ1\'s two maps drawn again too' : 'with the map let go') + ', in play: the shade is back in the first picture', a, 'before', base);
  await g.wait(2500); await g.ev(() => window.__arcade.draw()); const b = await look('play-later'); say(near(b), 'and still there', b);
  // the pause card open
  await g.ev(() => window.__arcade.hold(false)); for (let i = 0; i < 20 && await g.ev(() => document.getElementById('menu').hidden); i++) { await g.page.keyboard.press('Escape'); await g.wait(900); }
  say(await g.ev(() => !document.getElementById('menu').hidden), 'the pause card is open'); await lose(); say(await g.ev(() => window.__arcade.snapshot().paused), 'still paused after the return'); await look('card-first');
  await g.ev(() => document.getElementById('resume')?.click()); await g.wait(1500); await stand(); const c = await look('card-closed'); say(near(c), 'the card closed: the shade is there', c); await state('end');
} catch (e) { console.error(e); bad++; } finally { if (g) await g.close().catch(() => {}); }
back(); console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
