// The first minute's text (task P1-Y, blind runs 50-51: "Lots of text popping up and disappearing, people talking over each
// other"): every piece of text on screen from a new game's first frame, sampled four times a second in the page, with a frame
// each second. A plain player: on the title, Start after 3 s; then only the one button the game offers (the action button, a
// card's last choice once it has been up 2 s). Reports each piece (what it is, who says it, when it shows and goes, what else
// was up with it), the moments with more than one thing to read (3+ words) and with two speakers' text at once.
// Not seen: text drawn into the 3D world (sign faces, the engine's hologram) other than the floating words (debug.wordsAt).
//   node tools/firstminute.mjs --root <build> --out <dir> --input touch [--viewport 844x390] [--secs 60]
import { writeFileSync } from 'node:fs';
import { harness, arg } from './harness.mjs';
const h = await harness({ title: 'First minute text', outDefault: '/tmp/firstminute', tool: 'firstminute' });
const { page, OUT } = h, SECS = +arg('secs', '60');
await h.fresh('');
await page.evaluate(() => {
  const KINDS = [['.title-chat', 'lab chat'], ['.lab-cut', 'lab cut-in'], ['.title-screen', 'title screen'], ['.story-card', 'card'], ['.speech', 'bubble'], ['.thought', 'thought'], ['.toast', 'toast'],
    ['.goal-line', 'objective'], ['.world-label', 'world label'], ['.context-act', 'action button'], ['.tap-prompt', 'tap prompt'], ['.control-hint', 'control hint'], ['.star-goals', 'star goals'], ['.star-list', 'stars'],
    ['.place', 'place name'], ['.brand', 'brand'], ['.end-title', 'end title'], ['.sign-insets', 'sign close-up'], ['.engine-prompt', 'engine prompt'], ['.engine-tray', 'engine tray'], ['.satchel-bar', 'satchel'], ['.holo-chip', 'engine chip'], ['.holo-cast', 'engine cast']];
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { if (e.hidden) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .08) return false; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth; };
  const W = window.__fm = { t0: performance.now(), rows: [] };
  const sample = () => {
    const t = +((performance.now() - W.t0) / 1000).toFixed(2), items = new Map();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { const txt = n.textContent.replace(/\s+/g, ' ').trim(); if (!txt || !n.parentElement || n.parentElement.closest('script,style,svg')) continue; if (!vis(n.parentElement)) continue;
      let el = null, kind = null; for (const [sel, k] of KINDS) { const c = n.parentElement.closest(sel); if (c) { el = c; kind = k; break; } }
      if (!el) { el = n.parentElement.closest('[class]') ?? n.parentElement; kind = 'other:' + (el.className?.toString?.().split(' ')[0] || el.tagName.toLowerCase()); }
      const it = items.get(el) ?? { kind, parts: [] }; it.parts.push(txt); items.set(el, it); }
    const out = [];
    for (const [el, it] of items) { let who = ''; const w = el.querySelector?.('.who'); if (w) who = w.textContent.trim();
      if (it.kind === 'thought') who = 'Zip (thought)'; else if (it.kind === 'bubble' && !who) who = 'Zip'; else if (it.kind === 'lab chat') who = (/from-(\w+)/.exec(el.className) ?? [])[1] ?? 'lab';
      else if (it.kind === 'card' && !who) who = window.__vlGuide?.speaker ?? '';
      const text = it.parts.join(' ').replace(/\s+/g, ' ').trim(); out.push({ kind: it.kind, who, text }); }
    // the floating words drawn in the world (the engine's catchable words)
    const ws = (window.__vlStory?.debug?.wordsAt ?? []).filter(w => w.box && w.box[2] > 0 && w.box[0] < innerWidth && w.box[3] > 0 && w.box[1] < innerHeight).map(w => w.word);
    if (ws.length) out.push({ kind: 'floating words', who: '', text: ws.join(' ') });
    // (task P1-H2) the in-world interface (`hud=world`): what it letters in the world, as it draws it (speech, Zip's thoughts and
    // the goal, the world's labels, the one action painted where it acts)
    // (task P1-H2b) Zip's goal thought is the goal as the player meets it: 'world goal' (the page's goal line is unseen then)
    for (const l of window.__vlHudWorld?.census().lines ?? []) out.push({ kind: 'world ' + (l.key === 'act' ? 'action' : l.key === 'goal' ? 'goal' : l.kind), who: l.kind === 'thought' ? l.who + ' (thought)' : l.who, text: l.text });
    W.rows.push({ t, beat: window.__vlStory?.debug?.beat ?? '', items: out }); };
  W.iv = setInterval(sample, 250); sample();
});
const vis = sel => page.locator(sel).first().isVisible().catch(() => false);
const tap = async loc => { const bb = await loc.boundingBox().catch(() => null); if (!bb) return false; await page.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); return true; };
const acts = []; let started = null, cardSince = null;
const T0 = Date.now(); let n = 0;
while (true) {
  const el = (Date.now() - T0) / 1000; if (started !== null && el - started > SECS + 1) break; if (el > SECS + 40) break;
  if (n < SECS + 40) await h.shot(`t${String(n).padStart(2, '0')}`); n++;
  if (started === null && el >= 3) { const b = page.locator('.title-screen button:visible').filter({ hasText: /Start|Play|New|training/i }).first(); if (await b.count() && await tap(b)) { started = (Date.now() - T0) / 1000; acts.push({ t: +started.toFixed(1), act: 'title: ' + (await b.innerText().catch(() => '')).trim() }); } else if (el > 15) { started = el; acts.push({ t: el, act: 'no start button' }); } }
  else if (started !== null) {
    if (await vis('.context-act:not([hidden])')) { const l = (await page.locator('.context-act').first().innerText().catch(() => '')).trim(); if (await tap(page.locator('.context-act').first())) acts.push({ t: +((Date.now() - T0) / 1000).toFixed(1), act: 'button: ' + l }); }
    else if (await vis('.story-card:not([hidden]) button')) { cardSince ??= el; if (el - cardSince > 2) { const b = page.locator('.story-card:not([hidden]) button:visible').last(); const l = (await b.innerText().catch(() => '')).trim(); if (await tap(b)) acts.push({ t: +((Date.now() - T0) / 1000).toFixed(1), act: 'card: ' + l }); cardSince = null; } }
    else cardSince = null;
  }
  const wait = 1000 - ((Date.now() - T0) % 1000); await page.waitForTimeout(Math.max(50, wait));
}
const W = await page.evaluate(() => { clearInterval(window.__fm.iv); return window.__fm; });
// pieces: a run of the same kind, speaker and text
const words = s => s.split(/\s+/).filter(Boolean).length, isRead = it => words(it.text) >= 3 && !/^(Ⅱ|II)$/.test(it.text);
const speakerKinds = new Set(['card', 'bubble', 'thought', 'lab chat', 'lab cut-in']);
const pieces = [], open = new Map();
for (const r of W.rows) { const keys = new Set();
  for (const it of r.items) { const k = it.kind + '|' + it.who + '|' + it.text; keys.add(k); if (!open.has(k)) { const p = { kind: it.kind, who: it.who, text: it.text, from: r.t, to: r.t, with: new Set() }; open.set(k, p); pieces.push(p); } else open.get(k).to = r.t;
    for (const o of r.items) if (o !== it && isRead(o)) open.get(k).with.add(o.kind + (o.who ? ' (' + o.who + ')' : '')); }
  for (const k of [...open.keys()]) if (!keys.has(k)) open.delete(k); }
const tStart = W.rows.length ? W.rows[0].t : 0;
const moments = W.rows.map(r => { const read = r.items.filter(isRead), sp = new Set(r.items.filter(i => speakerKinds.has(i.kind) && i.who).map(i => i.who.replace(' (thought)', ''))); return { t: r.t, read: read.length, speakers: sp.size, who: [...sp] }; });
const goalSamples = W.rows.filter(r => r.items.some(i => i.kind === 'objective' || i.kind === 'world goal')).length;
const sum = { goalShownSecs: +(goalSamples / 4).toFixed(1), samples: moments.length, moreThanOneToRead: moments.filter(m => m.read > 1).length, twoSpeakers: moments.filter(m => m.speakers > 1).length, maxToRead: Math.max(0, ...moments.map(m => m.read)), pieces: pieces.length, piecesToRead: pieces.filter(isRead).length };
const startT = started ?? 0;
const md = [`# First minute's text: ${page.viewportSize().width}x${page.viewportSize().height}, build ${await page.evaluate(() => fetch('build.json').then(r => r.json()).then(j => j.id).catch(() => '?'))}`, '',
  `Sampled every 0.25 s in the page from the first frame (t = 0 at page ready; Start pressed at ${startT.toFixed(1)} s); frames each second in this folder. ${sum.samples} samples: more than one thing to read (3+ words) in ${sum.moreThanOneToRead} (${(sum.moreThanOneToRead / 4).toFixed(1)} s), two speakers' text at once in ${sum.twoSpeakers} (${(sum.twoSpeakers / 4).toFixed(1)} s), at most ${sum.maxToRead} things to read at once. A goal on screen (the objective line, or Zip's painted goal thought) in ${goalSamples} (${sum.goalShownSecs} s).`, '',
  'Player: ' + acts.map(a => `${a.t}s ${a.act}`).join('; '), '',
  '| from s | to s | for s | what | who | text | up with it (3+ words) |', '|---|---|---|---|---|---|---|',
  ...pieces.map(p => `| ${p.from.toFixed(2)} | ${p.to.toFixed(2)} | ${(p.to - p.from + .25).toFixed(2)} | ${p.kind} | ${p.who} | ${p.text.replace(/\|/g, '/').slice(0, 160)} | ${[...p.with].join(', ')} |`)].join('\n');
writeFileSync(`${OUT}/firstminute.md`, md + '\n');
writeFileSync(`${OUT}/firstminute.json`, JSON.stringify({ sum, acts, startT, pieces: pieces.map(p => ({ ...p, with: [...p.with] })), moments, rows: W.rows }, null, 1));
console.log(`FIRSTMINUTE ${JSON.stringify(sum)} start ${startT}`);
await h.browser.close(); process.exit(0);
