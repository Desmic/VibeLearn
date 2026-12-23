// Task FT1: the walk's curves as one picture, worked out in plain node: node tools/probes/ft1-plot.mjs
// Stick, speed and place over time for six moves, today's walk grey behind the new one; the numbers under it; the same walk at 120, 60, 30 and 20 frames a second.
// Writes quality/ft1/plot.jpg (the drawing is turned into a JPEG by a headless browser) and _scratch_review/ft1/plot-table.txt.
import { mkdirSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { G, OUT, MOVES, run, walks } from './ft1-lib.mjs';
const { createStride, STRIDE, STRIDE_SPEEDS, createToday } = await walks(); mkdirSync(OUT, { recursive: true }); mkdirSync(path.join(G, 'quality/ft1'), { recursive: true });
const both = MOVES.map(m => [run(createToday(), m), run(createStride(STRIDE), m)]), at = id => MOVES.findIndex(m => m.id === id), out = [], say = s => { out.push(s); console.log(s); }, f = (v, d = 2) => v === undefined ? '-' : v.toFixed(d);
const row = (name, g) => say(name.padEnd(58) + ['today', 'new'].map((n, k) => `${n} ${g(k)}`.padEnd(30)).join('')), D = (id, k) => both[at(id)][k], T = .2;
say(`walk ${STRIDE_SPEEDS.walk} m/s, run ${STRIDE_SPEEDS.run} m/s (today 1.42 with Shift, 3.15)`);
row('first frame of a push (m/s)', k => f(D('start', k).find(r => r[2] > 0)[2]));
for (const v of [2, 2.8, 3.1, 4.3]) row(`push to ${v} m/s (s, m)`, k => { const r = D('start', k).find(r => r[2] >= v); return r ? `${f(r[0] - T)} s, ${f(-r[4])} m` : 'never'; });
row('let go at full stick to standing (s, m)', k => { const R = D('stop', k), a = R.findLast(r => r[1] > 0), b = R.find(r => r[0] > a[0] && r[2] < .01); return `${f(b[0] - a[0])} s, ${f(a[4] - b[4])} m`; });
row('thrown round: until he goes back (s), overrun (m)', k => { const R = D('reverse', k), a = R.findLast(r => r[0] < T - 1e-6), m = R.reduce((p, q) => q[4] < p[4] ? q : p); return `${f(m[0] - a[0])} s, ${f(a[4] - m[4])} m`; });
row('thrown round: until 2.8 m/s the other way (s)', k => { const R = D('reverse', k); const r = R.find((r, i) => i && r[4] > R[i - 1][4] && r[2] >= 2.8 && r[0] >= T); return `${f(r[0] - T)} s`; });
row('thrown round: goes against his face (s, worst m/s)', k => { const R = D('reverse', k).filter(r => r[6] > .1); return `${f(R.length / 60)} s, ${f(Math.max(0, ...R.map(r => r[6])))}`; });
row('quarter turn: until he faces it within 10 degrees (s)', k => f(D('quarter', k).find(r => r[0] >= T && Math.abs(Math.abs(r[5]) - Math.PI / 2) < .175)[0] - T));
row('quarter turn: how wide (m), least speed in it (m/s)', k => { const R = D('quarter', k).filter(r => r[0] >= T); return `${f(-Math.min(...R.map(r => r[4])) + R[0][4])} m, ${f(Math.min(...R.slice(1).map(r => r[2])))}`; });
row('a key tapped for .09 s carries him (m)', k => f(-D('key', k).findLast(r => r[0] < .95)[4]));
say('\nthe new walk at other frame rates: where each move ends (m from 60 a second)');
for (const m of MOVES) { const e = [120, 60, 30, 20].map(q => run(createStride(STRIDE), m, q).at(-1)); say(m.name.padEnd(30) + e.map((r, i) => `${[120, 60, 30, 20][i]}: ${(100 * Math.hypot(r[3] - e[1][3], r[4] - e[1][4])).toFixed(1)} cm`.padEnd(16)).join('')); }
writeFileSync(path.join(OUT, 'plot-table.txt'), out.join('\n') + '\n');

// the picture
const CW = 300, X0 = 56, GAP = 16, RH = [64, 200, 170], Y0 = [96, 196, 432], W = X0 + 6 * (CW + GAP) + 10, H = 650, ink = '#0b0b0b', soft = '#52514e', grid = '#e1e0d9', old = '#898781', mine = '#2a78d6'; let s = '';
const text = (x, y, t, c = soft, a = 'start', z = 12) => { s += `<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-size="${z}">${t}</text>`; }, line = (P, c, w = 2) => { s += `<polyline fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" points="${P.map(p => p.map(v => v.toFixed(1)).join()).join(' ')}"/>`; };
text(14, 28, 'His walk under the hand: today and new', ink, 'start', 18); s += `<rect x="14" y="42" width="18" height="4" fill="${old}"/><rect x="110" y="42" width="18" height="4" fill="${mine}"/>`; text(38, 49, 'today'); text(134, 49, 'new'); text(190, 49, 'By calculation, 60 frames a second, no walls. Nobody has felt this.');
['push', 'speed, m/s', 'metres on'].forEach((t, i) => text(14, Y0[i] - 12, t));
MOVES.forEach((m, c) => { const x0 = X0 + c * (CW + GAP), x = t => x0 + CW * t / m.secs; text(x0, 74, m.name, ink, 'start', 14);
  const flat = m.id === 'quarter', go = both[c].map(R => R.map(r => m.id === 'reverse' || !flat ? -r[4] : r[4])), top = [1, 5, Math.ceil(Math.max(...go.flat(), 1))], low = Math.min(0, ...(flat ? [] : go.flat()));
  RH.forEach((h, i) => { if (i === 2 && flat) return; const lo = i === 2 ? low : 0, y = v => Y0[i] + h - h * (v - lo) / (top[i] - lo), step = i === 2 && top[2] > 6 ? 2 : 1; for (let v = 0; v <= top[i]; v += step) { s += `<line x1="${x0}" x2="${x0 + CW}" y1="${y(v)}" y2="${y(v)}" stroke="${grid}"/>`; if (c === 0 || i === 2) text(x0 - 5, y(v) + 4, v, old, 'end', 11); }
    if (i === 0) line(both[c][1].map(r => [x(r[0]), y(r[1])]), soft); else both[c].forEach((R, k) => line(R.map((r, q) => [x(r[0]), y(i === 1 ? r[2] : go[k][q])]), k ? mine : old, 2)); });
  if (flat) { const k = 60, cx = x0 + 30, cy = Y0[2] + 120; text(x0, Y0[2] - 6, 'seen from above; a dot every tenth of a second'); both[c].forEach((R, w) => { const Q = R.filter(r => r[0] < .95), z0 = R.find(r => r[0] >= .2)[4]; line(Q.map(r => [cx + r[3] * k, cy + (r[4] - z0) * k]), w ? mine : old); Q.forEach((r, i) => { if (i % 6 === 0) s += `<circle cx="${cx + r[3] * k}" cy="${cy + (r[4] - z0) * k}" r="3" fill="${w ? mine : old}"/>`; }); }); }
  if (!flat) for (let t = 0; t < m.secs - .05; t += m.secs > 2 ? 1 : .2) text(x(t), Y0[2] + RH[2] + 18, t.toFixed(m.secs > 2 ? 0 : 1) + (t === 0 ? ' s' : ''), old, 'middle', 11); });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="system-ui,Segoe UI,sans-serif"><rect width="${W}" height="${H}" fill="#fcfcfb"/>${s}</svg>`;
const { chromium } = await import('playwright'), { offlineChromeArgs } = await import('../lib/offline-chrome.mjs'), b = await chromium.launch({ timeout: 0, channel: 'chrome', headless: true, args: ['--disable-gpu', ...offlineChromeArgs] });
try { const p = await b.newPage({ viewport: { width: W, height: H } }); await p.setContent(`<body style="margin:0">${svg}`); await p.screenshot({ path: path.join(G, 'quality/ft1/plot.jpg'), type: 'jpeg', quality: 88, timeout: 0 }); } finally { await b.close(); }
