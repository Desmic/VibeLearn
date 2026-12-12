// The Warden's scene (task P1-Y, blind run 51: "during the long talky cutscene with the Warden I just sat there waiting"): from the
// Eye's arrival (the attack beat's start) to the player having control again (no film, the story not frozen, Zip's beat moved
// on), sampled ten times a second in the page: what was asked of the player (the action button, a card's buttons; the skip
// button is not an act of the scene), who spoke, and the stretches longer than --gap s with nothing asked.
// --mode idle: the player does nothing; --mode act: the player presses each action the scene offers once it shows.
//   node tools/attackprobe.mjs --root <build> --out <dir> --input touch [--viewport 844x390] [--mode idle|act] [--gap 4]
import { writeFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'Attack probe', outDefault: '/tmp/attackprobe', tool: 'attackprobe' });
const { page, OUT } = h, MODE = arg('mode', 'idle'), GAP = +arg('gap', '4');
await h.fresh('&title=0&beat=attack');
await page.evaluate(() => {
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .08) return false; } return !!el && el.getBoundingClientRect().width > 1; };
  const host = document.querySelector('.cutscene')?.closest('[class]') ?? document.body, W = window.__ap = { t0: performance.now(), rows: [] };
  W.iv = setInterval(() => { const t = +((performance.now() - W.t0) / 1000).toFixed(2), act = document.querySelector('.context-act'), card = document.querySelector('.story-card:not([hidden])');
    const asked = (act && vis(act) ? (act.dataset.label ?? act.textContent.trim()) : '') || (card && vis(card) && [...card.querySelectorAll('button')].some(vis) ? 'card' : '');
    const speech = [...document.querySelectorAll('.speech, .story-card, .thought')].filter(vis).map(e => (e.querySelector('.who')?.textContent ?? (e.classList.contains('thought') ? 'Zip' : '')) + ': ' + e.textContent.trim().slice(0, 60));
    W.rows.push({ t, beat: window.__vlStory?.debug?.beat ?? '', film: !!document.querySelector('.cutscene'), frozen: !!window.__vlStory?.frozen, asked, speech, step: window.__vlAttack?.step ?? null }); }, 100);
});
const T0 = Date.now(), pressed = [];
let n = 0, backAt = null;
while ((Date.now() - T0) / 1000 < 120) {
  const r = await page.evaluate(() => window.__ap.rows[window.__ap.rows.length - 1]);
  if (r && r.beat !== 'attack' && !r.film && !r.frozen && backAt === null) backAt = r.t;
  if (backAt !== null && r.t > backAt + 2) break;
  if (MODE === 'act' && r?.asked && r.asked !== 'card') { const a = page.locator('.context-act').first(); const bb = await a.boundingBox().catch(() => null); if (bb) { await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); pressed.push({ t: r.t, label: r.asked }); } }
  if (n++ % 4 === 0) await h.shot(`t${Math.round(r?.t ?? 0)}`); else await page.waitForTimeout(500);
}
const W = await page.evaluate(() => { clearInterval(window.__ap.iv); return window.__ap; });
const rows = W.rows, end = backAt ?? rows[rows.length - 1].t;
const stretches = []; let s0 = null;
for (const r of rows) { if (r.t > end) break; if (!r.asked) { s0 ??= r.t; } else if (s0 !== null) { stretches.push([s0, r.t]); s0 = null; } }
if (s0 !== null) stretches.push([s0, end]);
const long = stretches.map(([a, b]) => ({ from: a, to: b, secs: +(b - a).toFixed(1), during: [...new Set(rows.filter(r => r.t >= a && r.t <= b).map(r => r.step ?? r.beat))].join(' > ') })).filter(x => x.secs > GAP);
const lines = []; let last = ''; for (const r of rows) { const k = r.speech.join(' | '); if (k && k !== last) lines.push(`${r.t}s ${k}`); last = k; }
const out = { build: await page.evaluate(() => fetch('build.json').then(r => r.json()).catch(() => null)), viewport: page.viewportSize(), mode: MODE, controlBackAt: backAt, lengthSecs: end, longestNoInput: Math.max(0, ...stretches.map(([a, b]) => +(b - a).toFixed(1))), stretchesOverGap: long, pressed, lines, asked: [...new Set(rows.map(r => r.asked).filter(Boolean))] };
writeFileSync(`${OUT}/attackprobe.json`, JSON.stringify({ ...out, rows }, null, 1));
console.log(`ATTACKPROBE ${out.build?.id} ${MODE} ${JSON.stringify({ ...out, lines: undefined })}`); for (const l of lines) console.log('  ' + l);
await h.browser.close(); process.exit(0);
