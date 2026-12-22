// Task HT1: the film's end, the first seconds of play and the first making, frame by frame. Written on the maintained player.
//   node tools/probes/ht1-hand.mjs --root <build>/out --out quality/ht1/<label> --size 844x390 --what frames|trace|watch [--runs 3] [--film skip] [--query a=b]
//   frames: nothing captured. Every frame's gap and script ms for 5 s after control returns; then "kite" is said and 6 s more. One browser a run,
//           the game lock taken and given back for each.
//   trace:  the same with a Chrome performance trace over the first 4 s of play (chrome.json): what the time outside our script is.
//   watch:  the screen filmed over CDP (jpeg frames with their times) from 3 s before the hand-over to 6 s after the making.
// All: view.json has the lens each drawn frame (place, heading, field), his first line's time and the say line's time.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const what = arg('what', 'frames'), size = arg('size', '844x390'), base = arg('out'), runs = +arg('runs', 1), r1 = v => +(+v).toFixed(1);
const sum = [];
for (let n = 0; n < runs; n++) {
  const back = await takeLock('ht1'), out = `${base}-${what}-${size.split('x')[0]}${runs > 1 ? '-' + (n + 1) : ''}`; let g;
  try {
    g = await openGame({ root: arg('root'), out, size, query: { film: null, music: what === 'frames' ? 1 : 0, ...Object.fromEntries(new URLSearchParams(arg('query', ''))) }, trace: arg('rec', '0') === '1', stills: false });
    await g.until('film', () => window.__vlFilm.playing, 60000);
    await g.ev(() => {
      const F = window.__ht1 = { rows: [], back: 0, line: 0, last: 0, marks: [] }, raf = window.requestAnimationFrame.bind(window), D = window.__vlDebug, V = new D.THREE.Vector3(); let cur = null, open = false, play = true, shot = false;
      window.requestAnimationFrame = f => raf(t => { const now = performance.now(); if (!cur || cur.t !== t) { cur = { t, gap: t - F.last, cpu: 0 }; F.last = t; F.rows.push(cur); if (F.rows.length > 20000) F.rows.shift(); }
        try { f(t); } finally { cur.cpu += performance.now() - now; const c = D.camera; c.getWorldDirection(V); cur.cam = [c.position.x, c.position.y, c.position.z, Math.atan2(V.x, V.z), V.y, c.fov].map(v => +v.toFixed(4));
          const p = window.__vlFilm.playing, o = !!window.__vlDream.line.isOpen; if (p !== play) { play = p; if (!p) F.back = t; F.marks.push([t, p ? 'film' : 'control back']); } if (o !== open) { open = o; F.marks.push([t, o ? 'say line open' : 'say line shut']); if (o && !F.line) F.line = t; }
          const l = (window.__vlHudWorld?.air?.drawn ?? []).filter(d => d.alpha > .1).map(d => window.__vlHudWorld.air.textOf(d.key)).join(' | '); if (l !== F.txt) { F.txt = l; F.marks.push([t, 'on screen: ' + l]); } } });
    });
    if (arg('film') === 'skip') { await g.wait(9000); await g.page.keyboard.press('Shift'); await g.ev(() => window.__vlFilm.skip()); }
    // (3 s before the end: the film's own clock)
    const cdp = what === 'frames' ? null : await g.page.context().newCDPSession(g.page), shots = [];
    if (what === 'watch') { await g.page.waitForFunction(() => window.__vlFilm.t > 57 || !window.__vlFilm.playing, null, { timeout: 170000 });
      cdp.on('Page.screencastFrame', f => { shots.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 960, maxHeight: 540, everyNthFrame: 1 }); }
    const ev = []; let done = null;
    if (what === 'trace') { await g.page.waitForFunction(() => window.__vlFilm.t > 60 || !window.__vlFilm.playing, null, { timeout: 170000 }); cdp.on('Tracing.dataCollected', d => ev.push(...d.value)); done = new Promise(r => cdp.on('Tracing.tracingComplete', r));
      await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordContinuously', includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink', 'cc', 'gpu', 'viz', 'skia', 'skia.gpu', 'skia.shaders', 'disabled-by-default-skia', 'disabled-by-default-skia.gpu', 'gpu.angle', 'toplevel', 'fonts', 'blink.canvas', 'blink.user_timing'] } }); }
    await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 170000 });
    await g.wait(5200);
    if (cdp && what === 'trace') { await cdp.send('Tracing.end'); await done; writeFileSync(out + '/chrome.json', JSON.stringify({ traceEvents: ev })); }
    if (what !== 'trace') { await g.say('kite'); await g.wait(6500); }
    if (what === 'watch') { await cdp.send('Page.stopScreencast'); mkdirSync(out + '/f', { recursive: true }); const o = await g.ev(() => (performance.timeOrigin) / 1000); shots.forEach(([t, d], i) => writeFileSync(`${out}/f/${String(i).padStart(4, '0')}-${((t - o) * 1000).toFixed(0)}.jpg`, Buffer.from(d, 'base64'))); }
    const F = await g.ev(() => ({ rows: window.__ht1.rows, back: window.__ht1.back, line: window.__ht1.line, marks: window.__ht1.marks })); writeFileSync(out + '/view.json', JSON.stringify(F));
    const five = F.rows.filter(r => r.t > F.back && r.t <= F.back + 5000), after = F.rows.filter(r => r.t > F.back + 5000), top = a => [...a].sort((x, y) => y.gap - x.gap).slice(0, 6).map(r => `${r1(r.gap)}(${r1(r.cpu)})@${((r.t - F.back) / 1000).toFixed(2)}`).join(' '), med = [...five].map(r => r.gap).sort((a, b) => a - b)[five.length >> 1];
    const s = { run: n + 1, frames: five.length, median: r1(med), over33: five.filter(r => r.gap > 33.4).length, worst: top(five), over33after: after.filter(r => r.gap > 33.4).length, worstAfter: top(after) }; sum.push(s); g.log(JSON.stringify(s)); g.log('warmed', await g.ev(() => window.__vlHudWorld?.warmed ?? null)); g.log('marks', F.marks.filter(m => m[0] > F.back - 5000).map(m => `${((m[0] - F.back) / 1000).toFixed(2)} ${m[1]}`).join('\n         '));
    // the lens: the largest turn and step between two drawn frames
    const js = []; for (let i = 1; i < F.rows.length; i++) { const a = F.rows[i - 1].cam, b = F.rows[i].cam; if (!a || !b || F.rows[i].t < F.back - 1500) continue; const dy = Math.abs(Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3]))) * 57.3, dp = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (dy > 4 || dp > .35) js.push(`${((F.rows[i].t - F.back) / 1000).toFixed(2)}: turned ${r1(dy)} deg, moved ${dp.toFixed(2)} m`); }
    g.log('lens jumps', js.length ? '\n         ' + js.slice(0, 30).join('\n         ') : 'none');
  } catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
}
console.log('SUMMARY', size, sum.map(s => JSON.stringify(s)).join('\n'));
