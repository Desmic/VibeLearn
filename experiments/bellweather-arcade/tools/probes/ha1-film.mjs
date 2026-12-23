// (task HA1) The film's arrival as moving pictures: node tools/probes/ha1-film.mjs <build>/out <out folder> <size> <from> <to> <t1,t2,...> [query k=v&k=v]
// Plays the film from a moment (a seek), takes every picture Chrome shows (CDP screencast), and keeps the ones nearest the film times asked for
// (f-<time>.jpg) and an even strip of the whole (strip.jpg is made by ha1-sheet.py from f-*). A look run: VL_LOOK=1.
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const [root, out, size, from, to, at, extra = ''] = process.argv.slice(2), want = at.split(',').map(Number);
const back = await takeLock('ha1'); let g;
try {
  g = await openGame({ root, out, size, query: { film: 1, ...Object.fromEntries(new URLSearchParams(extra)) }, prep: page => page.addInitScript(() => { setInterval(() => { const f = window.__vlFilm; if (f?.playing && !window.__ha1go && f.t > 28) f.seek(20); }, 200); }) });   // (task HA1: on a busy PC the film was over before the page was ready: it waits between 20 and 28 s until the run lets it go)
  await g.until('film', () => window.__vlFilm.playing && window.__vlFilm.t > 5, 90000);
  g.page.on('console', m => { const t = m.text(); if (/^\[film\]/.test(t)) g.log(t.slice(0, 900)); });
  if (/reduced=1/.test(extra)) await g.ev(() => { const r = document.getElementById('reduced'); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); } });   // (less motion, by the game's own switch)
  await g.wait(6000);   // (its programs linked)
  const cdp = await g.page.context().newCDPSession(g.page), frames = [];
  await g.ev(() => { const L = window.__ha1 = []; const f = () => { requestAnimationFrame(f); L.push([Date.now() / 1000, window.__vlFilm.t, window.__vlFilm.playing]); const t = window.__vlFilm.t, D = window.__ha1d ??= []; if (t > 50 && t < 62 && (!D.length || t - D.at(-1)[0] > .4)) { const z = window.__vlZipV3, st = z?.state?.() ?? {}, r = window.__vlDebug?.zipRig?.root; let lid = null, bl = null, h = null; r?.traverse(o => { if (o.name === 'LidL') lid = +o.quaternion.x.toFixed(2); if (o.name === 'ZipHead') { h = o; bl = o.morphTargetInfluences?.[o.morphTargetDictionary?.blink]?.toFixed(2); } }); D.push([+t.toFixed(2), st.expression, st.feeling, st.acting, lid, bl, h?.visible, h?.castShadow]); } }; f(); });
  await g.ev(t => { window.__ha1go = 1; window.__vlFilm.seek(t); }, +from);
  cdp.on('Page.screencastFrame', f => { frames.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1 });
  await g.page.waitForFunction(t => window.__vlFilm.t >= t || !window.__vlFilm.playing, +to, { timeout: 200000 }); 
  const over = +to > 60 ? 3500 : 300; await g.wait(over); await cdp.send('Page.stopScreencast');
  const L = await g.ev(() => window.__ha1), end = L.findIndex((x, i) => i > 5 && !x[2]);
  const filmT = s => { let b = L[0]; let i = 0; for (; i < L.length && L[i][0] <= s; i++) b = L[i]; return !b[2] && end >= 0 && i > end ? L[Math.max(0, end - 1)][1] + (b[0] - L[end][0]) : b[1]; };
  const T = frames.map(([s, d]) => [filmT(s), d]); g.log('pictures', T.length, 'film', T[0]?.[0], T.at(-1)?.[0]);
  for (const w of want) { let b = T[0]; for (const x of T) if (Math.abs(x[0] - w) < Math.abs(b[0] - w)) b = x; writeFileSync(`${out}/f-${w.toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(b[1], 'base64')); if (Math.abs(b[0] - w) > .3) g.log('far off', w, b[0]); }
  for (const d of await g.ev(() => window.__ha1d ?? [])) g.log('eyes', d);
  g.log('zip', await g.ev(() => window.__vlZipV3?.state?.() ?? null)); g.log('who', await g.ev(() => window.__vlFilm.who()));
} catch (e) { console.error(e); } finally { await g?.close(); back(); }
