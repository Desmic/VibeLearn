// A play session another program (or an AI agent) can drive one step at a time,
// seeing only what a player sees: a screenshot, the words on screen and the
// buttons. It is the body of the AI play-tester; the brain is whatever calls it
// (an agent reading the screenshots, or a model API later). No game internals
// are exposed except moving the stick, which uses the game's fast-forward hook.
//
//   node tools/playserver.mjs [--port 7788] [--root out] [--out playtest] [--input touch]
//        [--persona commuter] [--protocol blind|directed] [--intent level|game|utter|ngram] [--start '&lab=utter'] [--pixels 1] [--level first|old]
//
// (task BP1) --level first (the default): the first level, from its title, at the address play-local.cmd opens (tools/playtest/first-level.mjs), with
// this level's intent and neutral questions, the painted lines among the writing, progress by the place a player has got to, and what each thing they
// said became. --level old: the old game as before (also chosen by itself for a --start with beat= or lab=, and for --intent game|utter|ngram).
//   node tools/lock.mjs logic <who> -- node tools/playserver.mjs --root <build>/out --input keyboard --persona student --out <folder>
// On the first level the clock is held while the tester thinks, only while the player can act: each action runs on for a moment and then the game
// waits. The title, the lab, the film, the Warden's scene and the Gate play on, and the next look brings pictures of what passed (`earlier`).
//
// Two protocols (tools/AI-PLAYTEST.md):
//   blind (default): the tester gets only GET /brief (tools/playtest/tester.md + a persona: no
//     word about the game, linted by tools/blindcheck.mjs), plays, and stops. Then an interviewer
//     (a separate agent, the only one that sees the intent) questions the same tester through
//     /interview; before the reveal, a question using a word the tester hasn't met is refused.
//     The interviewer's /findings become the comprehension lane, graded by how each finding was
//     obtained (unprompted, probed, pointed at, only after the reveal).
//   directed: the older form for testers who are told what to do (a loophole hunter): notes by
//     kind, a cold account, a verdict, then /intent and a comparison. Never the comprehension lane's
//     evidence of what a newcomer understood.
//
// Play actions (POST /act):
//   {type:'tap', label}            tap a visible button whose text contains label
//   {type:'tapAt', x, y}           tap the screen (x, y in screen pixels; walks there on the ground)
//   {type:'look', dx, dy}          drag to turn the camera (screen pixels; dx 150 turns right)
//   {type:'move', dir, seconds}    hold the stick: dir forward|back|left|right (≤ 8 s)
//   {type:'wait', seconds}         let the game run (≤ 10 s)
//   {type:'key', key}              press a key (e.g. Escape)
//   {type:'type', text}            (task BP1) type letters; nothing is opened first or sent after
//   {type:'hold', key|x,y, seconds} (task BP1) keep a key, a finger or the mouse button down (≤ 8 s)
//   {type:'think', text}           blind: say something aloud (optional, unprompted)
//   {type:'stop'}                  blind: put the phone down; play actions are refused after it
//   directed only: reload, note {text, kind}, understand, verdict, GET /intent, compare
//   {type:'end'}                   finish: writes report.md and the standard report
// Interview (blind, after stop): putting the phone down returns a batch of questions (--questions file), which the
//   tester answers in one POST /interview {role:'player'}, before saying it is done. Or an interviewer, one at a time:
//   (machine restarted mid-interview? start again with the same --out and --resume 1: interview only)
//   GET /trace                     the play log as text, step by step (for the interviewer)
//   GET /interview/brief           the interviewer's guide with the intent and its items
//   GET /interview                 the transcript;  GET /interview/pending: the question waiting for an answer
//   POST /interview {role:'interviewer'|'player', phase, text}
//   POST /findings {...}           the interviewer's conclusions (tools/playtest/interviewer.md)
import http from 'node:http';
import { writeFileSync, appendFileSync, readFileSync, existsSync } from 'node:fs';
import { designVocabulary, questionLeaks, metWords } from './lib/leak.mjs';
import { harness, arg } from './harness.mjs';
import { hands } from './lib/hands.mjs';
import { buildIntent, buildUtterIntent, buildNgramIntent, buildLevelIntent, LEVEL_INTENT } from './intent.mjs';
import * as FL from './playtest/first-level.mjs';   // (task BP1)
import { resolve as resolvePath } from 'node:path';
import { pathToFileURL as toUrl } from 'node:url';

const PORT = +arg('port', 7788);
// one report per persona and protocol, so several testers of one build sit side by side in quality/<build>/
const LAB = (arg('start', '').match(/lab=([a-z0-9-]+)/) ?? [])[1];   // a test area or variant: kept apart in the report name
// (task BP1) which game: the first level, or the old one
const LEVEL = arg('level', /(^|[&?])(beat|lab)=/.test(arg('start', '')) || ['game', 'utter', 'ngram'].includes(arg('intent', 'level')) ? 'old' : 'first') !== 'old';
if (LEVEL && (process.env.VL_GPU || process.env.VL_RTX_OFFLINE === '1')) process.env.VL_DRAW ??= 'always';   // (a real card draws every frame)
const RESUMING = arg('resume', '0') === '1';
if (RESUMING) { process.env.VL_NO_GAME = '1'; delete process.env.VL_CHIP;   // (an interview opens no game: it takes no lane)
  // (task BP1, R5) the screen the tester had, from the play log, for the headings
  const f = `${arg('out', 'playtest')}/playlog.jsonl`, s = existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).find(e => e.observe?.screen)?.observe.screen : null; if (s) process.env.VL_VIEWPORT = s.join('x'); }
const ENTRY = LEVEL ? FL.address({ trace: 1, ...(process.env.VL_CHIP === 'intel' ? { quality: 'low', adaptive: 0 } : process.env.VL_QUALITY ? { quality: process.env.VL_QUALITY } : {}) }) : null;
const h = await harness({ entry: ENTRY, title: 'AI play-test', outDefault: 'playtest', tool: `playserver-${arg('protocol', 'blind')}-${arg('persona', arg('protocol', 'blind') === 'blind' ? 'commuter' : 'newcomer')}${LAB ? '-' + LAB : ''}`, lane: 'comprehension' });
const { page, OUT, GAME } = h;
let hand = null;   // set once PIXELS is known (below)
const PROTOCOL = arg('protocol', 'blind');
// --pixels 1: the blind tester gets only the screenshot (no page text, no button list) and taps by
// position, as a real player does. Text-and-buttons observation sees more than a player would.
const PIXELS = arg('pixels', '0') === '1';
const HOLD = arg('hold', '1') === '1';
const DRIVE = LEVEL && arg('drive', '0') === '1';   // (task BP1) a worker's written steps drive it (tools/playtest/drive.mjs): one more act, goTo. Never for a tester
hand = hands(h, { pixels: PIXELS });
const INPUT_NOTE = () => `${arg('input', 'mouse')} input; pass --viewport 844x390 for a phone held sideways`;
const PERSONAS = JSON.parse(readFileSync('tools/playtest/personas.json', 'utf8')).personas;
const PERSONA = arg('persona', PROTOCOL === 'blind' ? 'commuter' : 'newcomer');
if (PROTOCOL === 'blind' && !PERSONAS[PERSONA]) throw Error(`--persona must be one of ${Object.keys(PERSONAS).join(', ')} for a blind test`);
const MAX = +arg('max', LEVEL ? 250 : 80);   // (task BP1, R3) looks: 80 ended in the shell, a third of the way through the first level
// --intent utter|ngram: the intent of a test area (lab=utter, lab=ngram) instead of the whole game's
const INTENT = arg('intent', LEVEL ? 'level' : 'game');   // (task BP1: level)
let intentCache = null;
const intent = async () => {
  if (intentCache) return intentCache;
  if (INTENT === 'level') return (intentCache = buildLevelIntent(JSON.parse(readFileSync(LEVEL_INTENT, 'utf8'))));   // (task BP1)
  if (INTENT === 'ngram') {
    const { NGRAM_LAB } = await import(toUrl(resolvePath(arg('root', 'out'), 'src/worlds/ngram-lab.js')).href);
    return (intentCache = buildNgramIntent(NGRAM_LAB));
  }
  if (INTENT !== 'utter') return (intentCache = buildIntent(GAME));
  const { UTTER_LAB } = await import(toUrl(resolvePath(arg('root', 'out'), 'src/worlds/utter-lab.js')).href);
  return (intentCache = buildUtterIntent(UTTER_LAB));
};
const intentMd = async () => (await intent()).md;
/** what was tested: the whole game, or a test area (results carry it as their segment) */
const AREA = INTENT === 'game' ? 'game' : INTENT === 'level' ? 'first-level' : INTENT;
const LOG = `${OUT}/playlog.jsonl`;
// --resume 1: pick a finished run back up from its folder (the play log and the interview so far),
// for the interview only; no game is opened. A container restart used to lose runs 21-23's interviews.
const RESUME = arg('resume', '0') === '1';
if (!RESUME) writeFileSync(LOG, '');
let step = 0; const notes = [];
const log = o => appendFileSync(LOG, JSON.stringify({ step, t: Date.now(), ...o }) + '\n');

// --start adds URL params, e.g. '&title=0&beat=to-loom' to begin at Stop 2
const START = arg('start', '');
// What came and went between two looks (a person sees the screen all the time; a screenshot tester sees stills): every
// 150 ms the page notes the writing on screen, so a look can say what showed in between and is gone (run 41's Peal word
// shows for 1.5 s; a line can come and go while the tester thinks). Writing only, as a player reads it.
await page.addInitScript(() => {
  const seen = new Map(); window.__ptSeen = seen; window.__ptLook = 0;
  // (task BP1, R14) writing for screen readers only (a box of 1 px, or clipped to nothing) is on no picture: nobody has read it
  window.__ptUnseen = el => { if (el.closest('.sr')) return true; for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); if (/^rect\(0px,? 0px,? 0px,? 0px\)$/.test(s.clip) || /^inset\((50|100)%/.test(s.clipPath) || (s.overflow !== 'visible' && (r.width <= 1 || r.height <= 1))) return true; } return false; };
  const vis = el => el && !el.hidden && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > .05;
  const scan = () => { if (!document.body) return; const now = performance.now(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const el = n.parentElement; if (!el || el.closest('button, script, style, noscript, [hidden], [aria-hidden="true"]') || !vis(el)) continue;
      const r = el.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || window.__ptUnseen(el)) continue;   // (task BP1, R14)
      const blk = el.closest('p, div, span, li, h1, h2, h3, label, b') ?? el, t = (blk.innerText || n.textContent).replace(/\s+/g, ' ').trim(); if (!t || t.length > 300) continue;
      const e = seen.get(t); if (e) e.last = now; else seen.set(t, { first: now, last: now }); }
    if (seen.size > 2000) for (const [k, v] of seen) if (now - v.last > 60000) seen.delete(k); };
  setInterval(scan, 150);
});
if (LEVEL && !RESUME) await page.addInitScript(FL.watcher);   // (task BP1)
if (RESUME) {} else if (LEVEL) await h.open(START); /* (task BP1: a new browser has no save to clear, and a second load of the city takes minutes) */ else if (arg('fresh', '1') === '1') await h.fresh(START); else await h.open(START);
// Each look's full state is kept beside the play log (never shown to the tester), so any step can be opened again
// exactly as the tester had it: node tools/jump.mjs <out> <step> (and node tools/triage.mjs <out> lists the complaints)
const STATE = `${OUT}/state.jsonl`, t0 = Date.now();
if (!RESUME) writeFileSync(STATE, '');

// ── (task BP1) the first level: what the recorder heard, where the player is, the clock, and the pictures of what plays by itself ──
const EVENTS = `${OUT}/events.jsonl`; if (!RESUME) writeFileSync(EVENTS, '');
let heardTo = 0, acting = false, looking = false, settleAt = 0, takeN = 0, takeAt = 0, earlier = [], place = null, filming = null;
const now1 = () => page.evaluate(FL.standing).catch(() => null);
/** the recorder's new events, kept beside the play log; what the player said is noted with the place they said it in */
async function gather(s) {
  const r = await page.evaluate(n => { const T = window.__vlTrace; if (!T) return null; const c = T.count, fresh = c.total - n; return { total: c.total, list: fresh > 0 ? T.dump().slice(-fresh).filter(e => ['word', 'line', 'run', 'play', 'input', 'control', 'voice', 'page', 'error'].includes(e.kind)) : [] }; }, heardTo).catch(() => null);
  if (!r) return; heardTo = r.total; for (const e of r.list) { if (e.data?.by) delete e.data.by; if (e.what === 'said') { e.place = place ?? FL.placeOf(s); e.ring = !!s?.ring; } appendFileSync(EVENTS, JSON.stringify(e) + '\n'); }
  // (task BP1, R6) the words he said on his ring, by a tap or a key: the recorder does not hear those, the page's watcher does
  for (const w of await page.evaluate(() => window.__ptWorld?.said?.splice(0) ?? []).catch(() => [])) appendFileSync(EVENTS, JSON.stringify({ t: w.t, kind: 'word', what: 'said', data: { text: w.word }, place: place ?? FL.placeOf(s), byRing: true }) + '\n');
}
const heard = () => existsSync(EVENTS) ? readFileSync(EVENTS, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
/** when the player gets control (after the film, after the Warden) the clock runs on for 4.5 s of the GAME's time (40 s of ours at most) before it may be held: what the game does by itself
 *  at that moment (the lens goes round him and his say line opens 3.65 s into the morning: START.arrive + settled in first-words-run.ts) has to have happened before a tester looks */
// (five seconds by our clock were 2.7 of the game's on the busy PC, 23 Dec: the first word typed was lost, letter by letter)
let hadHands = false, handAt = 0, handed = null; const handOver = s => { const on = FL.inHand(s);
  if (on && !hadHands) { handed = { t: s.t, wall: Date.now() }; handAt = settleAt = Infinity; }
  if (handed && (!on || s.t - handed.t >= 4.5 || Date.now() - handed.wall > 40000)) { handed = null; handAt = settleAt = Date.now(); }
  hadHands = on; };
const holdClock = on => page.evaluate(on => window.__arcade?.hold?.(on), on).catch(() => {});
if (LEVEL && !RESUME) { let inTick = false;
  // the page is watched between a tester's two calls: while the player can act and nobody is acting, the clock is held; while something plays by
  // itself, a picture is kept every 2.5 s, with the writing on it
  filming = setInterval(async () => { if (inTick) return; inTick = true; try {
    const s = await now1(); if (!s) return; handOver(s); place = FL.placeOf(s); await gather(s);
    if (FL.inHand(s) || s.title) { if (HOLD && !s.title && !acting && !looking && Date.now() > settleAt) await holdClock(true); return; }
    if (looking || Date.now() - takeAt < 2500) return; takeAt = Date.now();
    const file = `${OUT}/between-${String(++takeN).padStart(3, '0')}.jpg`; await page.screenshot({ path: file, type: 'jpeg', quality: 72, timeout: 120000 }); earlier.push(file);
    const told = await page.evaluate(() => window.__ptPainted?.() ?? []).catch(() => []); log({ between: file, place, painted: told });
  } catch { /* the page is going */ } finally { inTick = false; } }, 500); }
/** how long the game runs on after an action before the clock is held (ms): long enough to see that it was taken; for more there is `wait` */
const SETTLE = { type: 200, look: 200, move: 300, wait: 0, think: 0 }, SETTLE_ELSE = 2200;

async function observe() {
  // (task BP1) the last action runs out first; pictures of what played by itself go with this look, at most 8, spread over the time
  let shown = []; if (LEVEL) { handOver(await now1()); while (acting || Date.now() < settleAt) await new Promise(r => setTimeout(r, 100)); looking = true; const e = earlier.splice(0); shown = e.length <= 8 ? e : Array.from({ length: 8 }, (_, i) => e[Math.round(i * (e.length - 1) / 7)]); }
  try { return await look1(shown); } finally { looking = false; }
}
async function look1(shown) {   // (task BP1: was the body of observe)
  step++;
  // a turn of the camera still running is waited out (run 41: "The turn-to-goal button turned me toward the edge and the
  // arrow still points right"). The 0.75 s turn was caught a third of the way round: software rendering here runs the game
  // several times slower than a phone, so the screenshot showed a view no player sees. Up to 8 s, by the game's own flag.
  for (let i = 0; i < 40 && await page.evaluate(() => !!window.__vlCamBusy?.()).catch(() => false); i++) await page.waitForTimeout(200);
  const shot = `${OUT}/step-${String(step).padStart(3, '0')}.png`;
  const drawn = LEVEL ? new Set((await page.evaluate(() => window.__ptPainted?.() ?? []).catch(() => [])).filter(l => l.full).map(l => l.text)) : null;   // (task BP1, R10) the painted lines this picture shows whole
  if (!LEVEL) await page.screenshot({ path: shot, timeout: 120000 });
  const seen = await page.evaluate(() => {
    // (task P1-H2b) with the in-world interface (`hud=world`) the goal is a painted thought, not the page's goal line (unseen):
    // what is painted is read from the layer itself, and the game seconds a goal thought stood fully drawn are counted
    const hw = window.__vlHudWorld;
    if (hw && !window.__ptGoalSecs) { window.__ptGoalSecs = { secs: 0 }; const orig = hw.tick; hw.tick = (dt, sp) => { orig(dt, sp); if ((hw.air.paintState?.() ?? []).some(p => p.key === 'goal' && p.full)) window.__ptGoalSecs.secs += dt; }; }
    const painted = hw ? hw.census().lines.map(l => ({ key: l.key, who: l.who, kind: l.kind, text: l.text })) : null;
    const vis = el => el && !el.hidden && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
    const txt = sel => [...document.querySelectorAll(sel)].filter(vis).map(e => e.innerText.trim()).filter(Boolean);
    return {
      goal: painted ? painted.find(l => l.key === 'goal')?.text ?? null : txt('.goal-line')[0] ?? null,
      // the objective the game holds (the guide's goal; with the in-world interface it is never drawn as text), and what is painted
      objective: window.__vlGuide?.goalText || null, painted, goalSecs: window.__ptGoalSecs ? +window.__ptGoalSecs.secs.toFixed(1) : null,
      card: txt('.story-card p')[0] ?? null,
      action: txt('.context-act')[0] ?? null,
      hint: txt('.control-hint')[0] ?? null,
      buttons: [...document.querySelectorAll('button')].filter(vis).filter(b => { if (!vis(document.querySelector('.title-screen'))) return true; const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && (b.contains(top) || top.contains(b) && top.closest('button') === b); } /* (task BP1, R14: over the title, only what is not covered by it) */).map(b => b.innerText.trim() || b.getAttribute('aria-label') || '').filter(Boolean),
      toast: txt('.toast')[0] ?? null,
      thought: txt('.thought')[0] ?? null,
      prompt: txt('.hud-prompt')[0] ?? null,
      labels: txt('.world-label'),
      panels: txt('.relay-console, .loom-console, .chime-console, .sentence-strip, .satchel-bar, .star-list, .title-screen'),   // (the loom's and the chime tower's consoles were missing: testers read them from pixels only)
      screen: [innerWidth, innerHeight],
      // where the player stands (for the play log and replays only; never sent to a blind tester)
      at: (() => { try { const p = window.__arcade?.snapshot?.().position; return p ? p.map(v => +v.toFixed(2)) : null; } catch { return null; } })(),
      // which way the camera looks (degrees), to measure turns the player didn't make
      // what turned it by itself (cumulative radians by cause, and whether a directed shot is on)
      // why the camera began each turn of its own since the last look (the game's __vlCamLog, if it keeps one)
      camLog: (() => { try { const l = window.__vlCamLog ?? [], n = window.__ptCamSeen ?? 0; window.__ptCamSeen = l.length; return l.slice(n); } catch { return []; } })(),
      camWhy: (() => { try { const q = window.__arcade?.snapshot?.(); return q?.camTurn ? { ...q.camTurn, shot: !!q.shot } : null; } catch { return null; } })(),
      cam: (() => { try { const q = window.__arcade?.snapshot?.(); return q?.camera && q.position ? Math.round(Math.atan2(q.camera[0] - q.position[0], q.camera[2] - q.position[2]) * 180 / Math.PI) : null; } catch { return null; } })(),
      // everything written on the screen, whatever the game calls it (speech bubbles, counters, signs):
      // visible text outside buttons, in page order. Game-agnostic: no class names needed.
      writing: (() => { const out = [], seen = new Set();
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const t = n.textContent.replace(/\s+/g, ' ').trim(), el = n.parentElement;
          if (!t || !el || el.closest('button, script, style, noscript, [hidden], [aria-hidden="true"]')) continue;
          if (!vis(el) || +getComputedStyle(el).opacity === 0) continue;
          const r = el.getBoundingClientRect(); if (r.width <= 1 || r.height <= 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || window.__ptUnseen(el)) continue;   // (task BP1, R14)
          const blk = el.closest('p, div, span, li, h1, h2, h3, label, b') ?? el, key = blk.innerText?.replace(/\s+/g, ' ').trim() || t;
          if (!seen.has(key)) { seen.add(key); out.push([key, blk]); } }
        // a block whose text is already in the block around it goes (the same words twice); a short word that only
        // happens to appear in another line stays (run 43: the loom's piece "loom" was dropped from the list because the
        // message "…the enchanted loom" contained it, and the tester asked "loom got dropped?")
        return out.filter(([x, bx]) => !out.some(([y, by]) => by !== bx && by.contains(bx) && y.includes(x))).map(([x]) => x); })(),
    };
  });
  if (LEVEL) await page.screenshot({ path: shot, timeout: 120000 });   // (task BP1: read first, then drawn: at the title the lines type themselves on, and the list told of a line the picture had not reached)
  // what showed since the last look and is gone now (the 8 that stood longest, in the order they came: task BP1, R4)
  const lines = LEVEL ? [...drawn].filter(t => t && !seen.writing.some(w => w.includes(t))) : [];   // (task BP1) the lines painted in the world are writing on the screen like any other: a person reads them, once they are written out (R10)
  if (LEVEL) { for (const l of seen.painted ?? []) l.told = drawn.has(l.text); await page.evaluate(ts => { for (const t of ts) { const e = window.__ptSeen.get(t.replace(/\s+/g, ' ').trim()); if (e) e.told = true; } }, [...drawn]).catch(() => {}); }
  const meanwhile = step === 1 ? (await page.evaluate(() => { window.__ptLook = performance.now(); }), []) : await page.evaluate(now => { const out = [], since = window.__ptLook ?? 0; window.__ptLook = performance.now();
    for (const [t, e] of window.__ptSeen ?? []) if ((e.painted ? !e.told /* (task BP1, R10: not handed over yet, however long ago it began) */ : e.first > since) && e.last < window.__ptLook - 200 && t.length <= 160 && !now.some(n => n.includes(t) || (n.length >= 12 && t.includes(n)))) out.push([t, e.last - e.first]);
    // a line typed out letter by letter leaves its beginnings behind, and a box leaves its whole text: keep the longest
    // form of each, and only what is not part of the screen now
    // and a line that only counts (a distance going 184 m, 182 m, 181 m…) once, as it last read (run 42: five of eight)
    const byShape = new Map(); for (const [t, d] of out) { const k = t.replace(/\d+(\.\d+)?/g, '#'), e = window.__ptSeen.get(t); const o = byShape.get(k); if (!o || e.last > o[2]) byShape.set(k, [t, d, e.last]); }
    const shaped = [...byShape.values()].map(([t, d]) => [t, d]);
    const keep = shaped.filter(([t]) => !shaped.some(([u]) => u !== t && u.includes(t)));
    for (const [t] of out) window.__ptSeen.get(t).told = true;
    return keep.sort((a, b) => b[1] - a[1]).slice(0, 8).sort((a, b) => window.__ptSeen.get(a[0]).first - window.__ptSeen.get(b[0]).first).map(([t]) => t); }, [...seen.writing, ...lines]).catch(() => []);
  if (LEVEL) { const s = await now1(); place = FL.placeOf(s); seen.level = s; seen.place = place; seen.inWorld = await page.evaluate(() => [...(window.__ptWorld?.words ?? [])]).catch(() => []); seen.made = await page.evaluate(() => window.__ptWorld?.made ?? {}).catch(() => ({})); seen.earlier = shown; await gather(s); }
  seen.meanwhile = meanwhile.filter(t => !lines.includes(t));
  const st = await page.evaluate(() => { const s = window.__arcade?.snapshot?.() ?? {}; let store = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); store[k] = localStorage.getItem(k); } } catch {}
    return { url: location.search, store, elapsed: s.elapsed, position: s.position, view: s.view, camera: s.camera, look: (() => { const c = window.__vlDebug?.camera; if (!c) return null; const d = c.getWorldDirection(c.position.clone()); return [c.position.x + d.x * 10, c.position.y + d.y * 10, c.position.z + d.z * 10]; })(), beat: window.__vlStory?.debug?.beat ?? null, goal: window.__vlGuide?.goalText ?? null, frozen: !!window.__vlStory?.frozen }; }).catch(e => ({ error: String(e) }));
  appendFileSync(STATE, JSON.stringify({ step, t: Date.now(), real: (Date.now() - t0) / 1000, ...st }) + '\n');
  log({ observe: seen, shot });
  // the game's clock holds while the tester reads this still, and runs again for its next play action (27 Nov, run 44:
  // looks 6-7 s apart, the 15 s flight was two looks and could not be steered; a person sees the screen all the
  // time and answers in a fraction of a second). --hold 0: the clock runs on while the tester thinks, as before
  if (LEVEL) handOver(seen.level);   // (task BP1) a look that began in the film and ended in the player's hands must not hold the clock at that instant
  if (HOLD && (!LEVEL || (FL.inHand(seen.level) && Date.now() > settleAt))) await page.evaluate(() => window.__arcade?.hold?.(true)).catch(() => {});   // (task BP1: never over a film)
  const before = shown.length ? { earlier: shown } : {};   // (task BP1)
  if (PROTOCOL !== 'blind') return { step, shot, ...before, ...seen };
  // blind: what is written on the screen, unlabelled (calling one line "the goal" would already tell the tester something)
  if (PIXELS) return { step, shot, ...before, ...(step >= MAX ? { note: 'this is your last look' } : {}) };
  return { step, shot, ...before, writing: [...seen.writing, ...lines] /* (task BP1) */, ...(seen.meanwhile.length ? { meanwhile: seen.meanwhile } : {}), buttons: seen.buttons, ...(step >= MAX ? { note: 'this is your last look' } : {}) };
}

async function act(a) {   // (task BP1) on the first level the clock runs on for a moment after it, then is held by the watcher above
  if (!LEVEL) return act1(a);
  while (acting || looking || Date.now() < handAt /* a picture taken as control came: his line opens before the hands move */) await new Promise(r => setTimeout(r, 100)); acting = true;
  try { return await act1(a); } finally { settleAt = Math.max(handAt, Date.now() + (SETTLE[a.type] ?? SETTLE_ELSE)); acting = false; }
}
async function act1(a) {   // (task BP1: was act)
  const t0 = Date.now();
  switch (a.type) {
    case 'tap': case 'tapAt': case 'look': case 'move': case 'wait': case 'key': case 'type': case 'hold': /* (task BP1) */ { if (HOLD) await page.evaluate(() => window.__arcade?.hold?.(false)).catch(() => {}); const r = await hand(a); if (r && !r.ok) return r; break; }
    case 'goTo': { if (!DRIVE) return { ok: false, why: 'unknown action type' }; if (HOLD) await holdClock(false); const g = a.to === 'page' ? (await now1())?.ground : null; if (a.to === 'page' && !g) return { ok: true, walk: 'no page on the ground' };   // (task BP1)
      const w = await FL.goTo(page, ...(g ? [g[0], g[2]] : a.to), { near: a.near, max: a.max }); log({ act: a, ms: Date.now() - t0 }); return { ok: true, walk: w }; }
    case 'reload': if (PROTOCOL === 'blind') return { ok: false, why: 'unknown action type' }; await page.reload(); await page.waitForFunction(() => document.getElementById('loading')?.hidden, null, { timeout: 240000 }); await page.waitForTimeout(1200); break;
    case 'note': if (PROTOCOL === 'blind') return { ok: false, why: 'unknown action type' }; notes.push({ step, kind: a.kind ?? 'note', text: a.text }); break;
    case 'think': notes.push({ step, kind: 'think', text: String(a.text ?? '').slice(0, 600) }); break;
    default: return { ok: false, why: 'unknown action type' };
  }
  log({ act: a, ms: Date.now() - t0 });
  return { ok: true };
}

// ── the interview (blind protocol) ──
const PHASES = ['recall', 'probe', 'moments', 'predict', 'ratings', 'reveal'];
const LEVELS = ['unprompted', 'probed', 'moment', 'reveal', 'missed', 'misread'];
let stopped = false, stoppedAt = null, revealed = false, phaseAt = 0, refusals = [], findings = null;
const interview = [];   // {n, role, phase, text, t}
const IVLOG = `${OUT}/interview.jsonl`;
if (RESUME) {
  for (const l of readFileSync(LOG, 'utf8').split('\n').filter(Boolean)) { const e = JSON.parse(l);
    if (e.observe) step = Math.max(step, e.step);
    if (e.act?.type === 'think') notes.push({ step: e.step, kind: 'think', text: String(e.act.text ?? '').slice(0, 600) });
    if (e.act?.type === 'stop') { stopped = true; stoppedAt = e.step; } }
  if (!stopped && step < MAX) { stopped = true; stoppedAt = step; }
  if (existsSync(IVLOG)) for (const l of readFileSync(IVLOG, 'utf8').split('\n').filter(Boolean)) { const e = JSON.parse(l);
    if (e.refused) { refusals.push({ phase: e.phase, text: e.text, leaks: e.leaks }); continue; }
    interview.push(e); if (e.role === 'interviewer') { phaseAt = Math.max(phaseAt, PHASES.indexOf(e.phase)); if (e.phase === 'reveal') revealed = true; } }
}
const playLog = () => readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
/** every word the tester has met: on screen while playing, said aloud, said in the interview */
function met() {
  const texts = [];
  for (const e of playLog()) if (e.observe) { const o = e.observe; texts.push(o.goal, o.card, o.action, o.hint, o.toast, o.thought, o.prompt, ...(o.buttons ?? []), ...(o.labels ?? []), ...(o.panels ?? []), ...(o.writing ?? []), ...(o.painted ?? []).filter(l => l.told !== false).map(l => l.text) /* (task BP1, R10) */, ...(o.meanwhile ?? []), ...(o.inWorld ?? [])); } else if (e.between) texts.push(...(e.painted ?? []).filter(l => l.full !== false).map(l => l.text)); else if (e.act?.type === 'type') texts.push(e.act.text);   // (task BP1: the painted lines, the words that stand in the world, and what they typed themselves)
  for (const n of notes) texts.push(n.text);
  for (const m of interview) if (m.role === 'player') texts.push(m.text);
  return metWords(texts.filter(Boolean));
}
let designCache = null;
const design = async () => designCache ??= designVocabulary({ nouns: GAME.nouns ?? [], intents: (await intent()).guard ? [(await intent()).guard] /* (task BP1) */ : [(await intent()).md, ...(await intent()).items.map(i => i.text)] });

/** objective numbers from the play log: where the time went, without asking anyone */
function metrics() {
  const log = playLog(), goals = [], stalls = [], repeats = [], turns = []; let cur = null, failed = 0, runFrom = null, prevSig = null, lastAct = '', run = 0, prevCam = null, prevWhy = null, looked = false, goalTap = false, menuTap = false;
  // (task BP1, R11) the title, the films and the scenes play by themselves: looks at them are no stall, and waiting there is no repeat
  const watching = p => /^the (title|lab|Warden|Gate)/.test(p ?? ''); let film = false;
  for (const e of log) {
    if (e.observe) {
      film = watching(e.observe.place);
      const g = e.observe.place ?? e.observe.objective ?? e.observe.goal ?? '(no goal shown)';   // (task BP1: on the first level, the place)
      if (!cur || cur.goal !== g) { cur = { goal: g, from: e.step, to: e.step }; goals.push(cur); } else cur.to = e.step;
      const sig = JSON.stringify([e.observe.goal, e.observe.writing, e.observe.buttons, ...(e.observe.level ? [e.observe.painted, e.observe.place, e.observe.level.things, e.observe.level.saying, e.observe.level.met, (e.observe.at ?? []).map(v => Math.round(v))] : []), ...(film ? [e.step] : [])]);   // (task BP1: the first level's own signs of change)
      if (sig === prevSig) { runFrom ??= e.step - 1; } else { if (runFrom !== null && e.step - 1 - runFrom >= 3) stalls.push([runFrom, e.step - 1]); runFrom = null; }
      prevSig = sig;
      // the camera turning by itself: between two looks at the screen, with no drag to look
      const cam = e.observe.cam;
      // the cause: a directed shot, a dialogue card, or the largest growth in the game's own turn counters
      const why = e.observe.camWhy;
      if (cam != null && prevCam != null && !looked) { const d = Math.abs(((cam - prevCam + 540) % 360) - 180); if (d >= 30) {
        let cause = why?.shot ? 'shot' : e.observe.card ? 'dialogue' : goalTap ? 'goal arrow' : '';
        // (task P1-Y4: the arrow's own turn and the pause menu's recenter or return have counters of their own)
        if (!cause && why && prevWhy) { const g = ['glance', 'arrow', 'menu', 'whisker', 'walk', 'resume'].map(k => [k, (why[k] ?? 0) - (prevWhy[k] ?? 0)]).sort((a, b) => b[1] - a[1])[0]; cause = g[1] > .3 ? (g[0] === 'arrow' ? 'goal arrow' : g[0]) : menuTap ? 'menu' : 'other'; }
        turns.push({ step: e.step, deg: d, cause: cause || 'other' }); } }
      prevCam = cam ?? prevCam; prevWhy = why ?? prevWhy; looked = false; goalTap = false; menuTap = false;
    } else if (e.act) {
      if (e.act.type === 'look') looked = true;
      // (task P1-Y4: any action of the step, not only the last: a tap on the arrow and then a push was labelled a glance)
      goalTap = goalTap || (e.act.type === 'tap' && /toward the goal/i.test(e.act.label ?? '')); menuTap = menuTap || (e.act.type === 'tap' && /Recenter camera|Return to arrival/i.test(e.act.label ?? ''));
      if (e.failed) failed++;
      const k = JSON.stringify(e.act); run = !film && k === lastAct && e.act.type !== 'think' ? run + 1 : 0; lastAct = k; if (run === 2) repeats.push({ step: e.step, act: e.act.type + (e.act.label ? ' “' + e.act.label + '”' : '') });
    }
  }
  const steps = log.filter(e => e.observe).length, obs = log.filter(e => e.observe).map(e => e.observe);
  // (task P1-H2b) how often the goal could be read: looks with a goal on screen (painted, or the goal line), and game seconds the
  // painted goal thought stood fully drawn
  const goalShown = obs.filter(o => o.goal).length, goalSecs = obs.reduce((a, o) => o.goalSecs ?? a, null), painted = obs.some(o => o.painted);
  // (task BP1) the first level: game seconds in each place, and what each thing they said became
  let level = null; if (obs.some(o => o.level)) { const secs = {}, ev = heard(); let p = null; for (const o of obs) { if (p && o.level?.t != null && p.level?.t != null) secs[p.place] = (secs[p.place] ?? 0) + Math.max(0, o.level.t - p.level.t); p = o; }
    const said = FL.sayings(ev, { made: obs.at(-1).made ?? {}, acts: ACTS }), tally = {}; for (const x of said) tally[x.became] = (tally[x.became] ?? 0) + 1;
    const start = ev.find(e => e.kind === 'run' && e.data?.to === 'play')?.t ?? 0, first = said.filter(x => x.t - start <= 90 && /^the morning/.test(x.place ?? ''));
    level = { places: Object.entries(secs).map(([place, s]) => ({ place, secs: Math.round(s) })), said, tally, firstWords: { within: 90, said: first.length, things: first.filter(x => /^a thing/.test(x.became)).length, creatures: first.filter(x => /^a creature/.test(x.became)).length, letters: first.filter(x => x.became === 'loose letters').length } }; }
  return { level, steps, goalShown, goalSecs, painted, stoppedAt, failed, goals: goals.map(g => ({ goal: g.goal, steps: g.to - g.from + 1, from: g.from })), firstProgress: (() => { const i = goals.findIndex(g => g.goal === 'the morning'); return (i < 0 ? goals[1] : goals[i + 1])?.from ?? null; })() /* (task BP1, R11: from the morning) */, stalls, repeats, turns };
}
const ACTS = LEVEL ? (await import(toUrl(resolvePath(arg('root', 'out'), 'src/worlds/first-words-play.js')).href)).PLAY_ACTS ?? {} : {};   // (task BP1)
/** (task BP1) the first level's own account: where the time went, and what each word became */
const levelMd = l => [`- game seconds in each place: ${l.places.map(p => `${p.place} ${p.secs}`).join(' · ') || 'none'}`,
  `- said ${l.said.length} thing(s): ${Object.entries(l.tally).map(([k, n]) => `${n} became ${k}`).join(', ') || '—'}`,
  `- in the first ${l.firstWords.within} s of the morning: ${l.firstWords.said} said; ${l.firstWords.things} a thing, ${l.firstWords.creatures} a creature of letters, ${l.firstWords.letters} loose letters`,
  ...l.said.map(x => `  - ${x.t.toFixed(0)} s, ${x.place}: “${x.text}” → ${x.became}${x.detail ? ` (${x.detail})` : ''}${x.reply ? `; then ${x.reply}` : ''}`)].join('\n');
function metricsMd(m) {
  if (m.level) return [`- ${m.steps} steps; ${m.stoppedAt ? `stopped at step ${m.stoppedAt}` : 'did not stop on their own'}; first new place at step ${m.firstProgress ?? '—'}; ${m.failed} action(s) that didn't work`, `- steps in each place, in order: ${m.goals.map(g => `${g.goal} ${g.steps}`).join(' · ')}`, levelMd(m.level),   // (task BP1)
    `- stretches with nothing on screen changing (3+ steps): ${m.stalls.map(([a, b]) => `${a}–${b}`).join(', ') || 'none'}`, `- the same action 3+ times in a row: ${m.repeats.map(r => `step ${r.step} (${r.act})`).join(', ') || 'none'}`].join('\n');
  return [`- ${m.steps} steps; ${m.stoppedAt ? `put the phone down at step ${m.stoppedAt}` : 'did not stop on their own'}; first progress (the goal changed) at step ${m.firstProgress ?? '—'}; ${m.failed} action(s) that didn't work`,
    `- steps per goal: ${m.goals.map(g => `“${g.goal}” ${g.steps}`).join(' · ')}`,
    `- the goal on screen ${m.painted ? '(painted in the world) ' : ''}at ${m.goalShown ?? 0} of ${m.steps} looks${m.goalSecs !== null && m.goalSecs !== undefined ? `; fully drawn for ${m.goalSecs} game seconds in all` : ''}`,
    `- stretches with nothing on screen changing (3+ steps): ${m.stalls.map(([a, b]) => `${a}–${b}`).join(', ') || 'none'}`,
    `- the same action 3+ times in a row: ${m.repeats.map(r => `step ${r.step} (${r.act})`).join(', ') || 'none'}`,
    `- the camera turned 30°+ without a drag to look: ${m.turns?.length ? m.turns.map(t => `step ${t.step} (${t.deg}°${t.cause ? ', ' + t.cause : ''})`).join(', ') : 'never'}`].join('\n');
}

/** the play log as text, for the interviewer: what was on screen, what they did, what they said */
function trace() {
  const L = [`# Play log (${PERSONA}; ${PROTOCOL}; ${h.orientation}; stopped ${stoppedAt ? 'at step ' + stoppedAt : 'by the step limit'})`, '', '## Metrics', metricsMd(metrics()), '', '## Steps', ''];
  let last = '', repeat = 0, prevAct = '', film = false;   // (task BP1, R11)
  for (const e of playLog()) {
    if (e.observe) {
      const o = e.observe; film = /^the (title|lab|Warden|Gate)/.test(o.place ?? ''); const bits = [o.place && `in ${o.place}`, o.level?.saying != null && `on the say line “${o.level.saying}”`, o.painted?.length && `painted ${o.painted.map(l => `${l.who ? l.who + ' ' : ''}“${l.text}”`).join(' ')}`, o.meanwhile?.length && LEVEL && `came and went ${o.meanwhile.map(x => `“${x}”`).join(' ')}`, o.earlier?.length && `${o.earlier.length} pictures of what played by itself` /* (task BP1) */, o.goal && `goal “${o.goal}”`, o.card && `card “${o.card}”`, o.prompt && `prompt “${o.prompt}”`, o.action && `action “${o.action}”`,
        o.toast && `toast “${o.toast}”`, o.thought && `thought “${o.thought}”`, o.labels?.length && `labels ${o.labels.map(x => `“${x}”`).join(' ')}`,
        o.panels?.length && `panels ${o.panels.map(x => `“${x.replace(/\s+/g, ' ').slice(0, 160)}”`).join(' ')}`,
        o.writing?.length && `all writing ${o.writing.map(x => `“${x.slice(0, 160)}”`).join(' ')}`, o.buttons?.length && `buttons [${o.buttons.join(' | ')}]`].filter(Boolean).join('; ');
      L.push(`- **step ${e.step}** (${e.shot})${o.at ? ` at ${o.at[0]},${o.at[2]}` : ''}: ${bits === last ? '(screen text unchanged)' : bits || '(no text)'}`); last = bits;
    } else if (e.act && !['understand', 'verdict', 'compare'].includes(e.act.type)) {
      const a = e.act, d = a.type === 'think' ? `said: “${a.text}”` : a.type === 'tap' ? `tapped “${a.label}”` : a.type === 'tapAt' ? `tapped the screen at ${a.x},${a.y}` : a.type === 'move' ? `held the stick ${a.dir} ${a.seconds ?? 1}s` : a.type === 'look' ? `dragged to look (${a.dx ?? 0}, ${a.dy ?? 0})` : a.type === 'wait' ? `waited ${a.seconds ?? 1}s` : a.type === 'stop' ? (KEYS_BRIEF ? 'stopped playing' : 'put the phone down') : a.type === 'type' ? `typed “${a.text}”` : a.type === 'key' ? `pressed ${a.key}` : a.type === 'hold' ? `held ${a.key ?? `the point ${a.x},${a.y}`} for ${a.seconds ?? 1}s` /* (task BP1) */ : JSON.stringify(a);
      repeat = !film && d === prevAct && a.type !== 'think' ? repeat + 1 : 0; prevAct = d;
      L.push(`  - → ${d}${e.failed ? ` ✗ did not work (${e.failed})` : ''}${repeat >= 2 ? `  ⟲ same action ${repeat + 1} times in a row` : ''}`);
    }
  }
  if (h.errors.length) L.push('', '## Page errors', ...h.errors.map(x => `- ${x.msg}`));
  return L.join('\n');
}
async function interviewerBrief() {
  const it = await intent();
  return readFileSync('tools/playtest/interviewer.md', 'utf8').replaceAll('{port}', String(PORT)).replace('{intent}', it.md).replace('{items}', it.items.map(i => `- **${i.id}**: ${i.text}`).join('\n'))
    .replace('{experience}', (it.experience ?? []).map(i => `- **${i.id}**${i.draft ? ' (draft)' : ''}: ${i.text}`).join('\n') || '- none stated');
}
const KEYS_BRIEF = LEVEL && h.INPUT === 'keyboard';   // (task BP1) a player at a laptop gets a laptop's brief
const DOWN = () => KEYS_BRIEF ? 'you have stopped playing' : 'you have put the phone down';   // (task BP1)
function testerBrief() {
  const vs = page.viewportSize(), laptop = t => PIXELS ? t.replace(/<<[\s\S]*?>>/g, '') : t.replace(/<<|>>/g, '');   // (task BP1: << >> is what a tester with writing and buttons is told besides)
  return laptop(readFileSync(KEYS_BRIEF ? 'tools/playtest/tester-keys.md' : PIXELS ? 'tools/playtest/tester-pixels.md' : 'tools/playtest/tester.md', 'utf8')).replace('{persona}', PERSONAS[PERSONA]).replaceAll('{port}', String(PORT)).replace('{max}', String(MAX)).replace('{width}', vs.width).replace('{height}', vs.height);
}
async function ask(m) {
  const role = m.role === 'player' ? 'player' : 'interviewer', text = String(m.text ?? '').trim();
  if (!text) return [400, { error: 'empty text' }];
  if (role === 'interviewer') {
    const p = PHASES.indexOf(m.phase);
    if (p < 0) return [400, { error: `phase must be one of ${PHASES.join(', ')}` }];
    // open questions first, the reveal last; in between the interviewer may go back to a moment
    if (!interview.length && m.phase !== 'recall') return [409, { error: 'start with recall: an open question, before anything specific' }];
    if (revealed && p < PHASES.indexOf('reveal')) return [409, { error: 'the intent has been revealed: questions now are after-reveal (phase "reveal")' }];
    if (interview.length && interview.at(-1).role === 'interviewer') return [409, { error: 'one question at a time: wait for the answer' }];
    if (!revealed && p < PHASES.indexOf('reveal')) {
      const leaks = questionLeaks(text, await design(), met());
      if (leaks.length) { refusals.push({ phase: m.phase, text, leaks }); appendFileSync(IVLOG, JSON.stringify({ refused: true, phase: m.phase, text, leaks }) + '\n');
        return [409, { error: `refused: "${leaks.join('", "')}" ${leaks.length > 1 ? 'are' : 'is'} not something the player has met (not on their screen, not in their own words) or ${leaks.length > 1 ? 'suggest' : 'suggests'} a judgement. Rephrase in their words; don't swap in a synonym for the same idea.`, leaks }]; }
    }
    phaseAt = Math.max(phaseAt, p); if (m.phase === 'reveal') revealed = true;
  } else if (!interview.length || interview.at(-1).role !== 'interviewer') return [409, { error: 'no question is waiting for an answer' }];
  const e = { n: interview.length + 1, role, phase: role === 'player' ? interview.at(-1).phase : m.phase, text: text.slice(0, role === 'player' ? 24000 : 4000), afterReveal: revealed && !(role === 'interviewer' && m.phase === 'reveal' && !interview.some(x => x.phase === 'reveal')), t: Date.now() };
  interview.push(e); appendFileSync(IVLOG, JSON.stringify(e) + '\n');
  return [200, { ok: true, n: e.n }];
}
async function takeFindings(f) {
  const ids = (await intent()).items.map(i => i.id), items = Array.isArray(f.items) ? f.items : [];
  const missing = ids.filter(id => !items.some(i => i.id === id)), bad = items.filter(i => !LEVELS.includes(i.level));
  if (missing.length || bad.length) return [400, { error: `every intent item needs a level (${LEVELS.join('|')})${missing.length ? '; missing: ' + missing.join(', ') : ''}${bad.length ? '; bad level on: ' + bad.map(i => i.id).join(', ') : ''}` }];
  const exIds = ((await intent()).experience ?? []).map(i => i.id), ex = Array.isArray(f.experience) ? f.experience : [];
  const exMissing = exIds.filter(id => !ex.some(e => e.id === id)), exBad = ex.filter(e => !['felt', 'asked', 'not', 'unclear'].includes(e.level));
  if (exMissing.length || exBad.length) return [400, { error: `every experience item needs a level (felt|asked|not|unclear)${exMissing.length ? '; missing: ' + exMissing.join(', ') : ''}${exBad.length ? '; bad level on: ' + exBad.map(e => e.id).join(', ') : ''}` }];
  if (!revealed) return [409, { error: 'reveal the intent (phase "reveal") before posting findings' }];
  findings = f; writeFileSync(`${OUT}/findings.json`, JSON.stringify(f, null, 1)); return [200, { ok: true }];
}

let verdict = null, understanding = null, comparison = null;
function report() {
  const errs = h.errors.map(e => `- ${e.msg}`).join('\n') || '- none';
  const R = h.report, yn = v => v === 'yes' ? 'pass' : v === 'no' ? 'fail' : 'unresolved';
  if (PROTOCOL === 'blind') {
    const it = intentCache?.items ?? [], q = s => `“${String(s ?? '').replace(/\s+/g, ' ')}”`;
    const lv = { unprompted: 'pass', probed: 'pass', moment: 'warn', reveal: 'fail', missed: 'fail', misread: 'fail' };
    const lvWords = { unprompted: 'said unprompted', probed: 'said when asked about their own words', moment: 'only when pointed at a moment', reveal: 'only after being told', missed: 'never', misread: 'understood differently' };
    const items = findings ? it.map(i => { const f = findings.items.find(x => x.id === i.id); return `- **${i.id}** — ${lvWords[f.level]}: ${q(f.evidence)}${f.step ? ` (step ${f.step})` : ''}\n  _${i.text}_`; }).join('\n') : '- no findings posted';
    const list = (a, f) => (a ?? []).map(f).join('\n') || '- none';
    const ivMd = interview.map(m => `**${m.role === 'player' ? 'Player' : `Interviewer (${m.phase})`}:** ${m.text}`).join('\n\n') || '_no interview_';
    const thinks = notes.filter(n => n.kind === 'think').map(n => `- (step ${n.step}) “${n.text}”`).join('\n') || '- none';
    const kp = findings?.keepPlaying, ex = intentCache?.experience ?? [], M = metrics();
    const exWords = { felt: 'felt it, unasked', asked: 'when asked', not: 'felt otherwise', unclear: 'unclear' };
    const exMd = findings && ex.length ? ex.map(i => { const f = (findings.experience ?? []).find(x => x.id === i.id); return `- **${i.id}**${i.draft ? ' (draft)' : ''} — ${f ? exWords[f.level] : 'not graded'}: ${q(f?.evidence)}\n  _${i.text}_`; }).join('\n') : '- none stated';
    const md = `# Blind play-test (${PERSONA}; ${h.orientation})\n\n${DRIVE ? '**Not a play-test: driven by a written list of steps (--drive 1), to check the tool.**\n\n' : ''}Screen: ${h.orientation} (${INPUT_NOTE()}). ${step} steps; ${stoppedAt ? `${KEYS_BRIEF ? 'stopped playing' : 'put the phone down'} at step ${stoppedAt}` /* (task BP1) */ : 'did not stop on their own'}. The tester was told only that it was a game it had never seen (tools/playtest/${KEYS_BRIEF ? 'tester-keys.md' : 'tester.md'}). ` +
      `The interviewer alone saw the intent; ${refusals.length} question${refusals.length === 1 ? ' was' : 's were'} refused for leaking before the reveal.\n\n` +
      `## What they understood, by how it came out\n${items}\n\n## What they felt (for a person to confirm; an AI player can't feel motion, sound or delight)\n${exMd}\n\n## The play, measured\n${metricsMd(M)}\n\n## Keep playing\n${kp ? `- ${kp.score}/10; next part: **${kp.next}**. ${q(kp.why)}` : '- not asked'}\n\n` +
      `## Where they got stuck\n${list(findings?.stuck, s => `- (step ${s.step}) ${s.what} — ${q(s.evidence)}`)}\n\n## What they liked\n${list(findings?.liked, s => `- ${s.step ? `(step ${s.step}) ` : ''}${q(s.evidence)}`)}\n\n` +
      `## What they disliked\n${list(findings?.disliked, s => `- ${s.step ? `(step ${s.step}) ` : ''}${q(s.evidence)}`)}\n\n## Bugs\n${list(findings?.bugs, s => `- (step ${s.step}) ${s.what}`)}\n\n` +
      `## Surprises\n${list(findings?.surprises, s => `- ${s}`)}\n\n## How far to trust this\n${findings?.trust ?? '-'}\n\n## Said aloud while playing\n${thinks}\n\n` +
      `## Refused questions (leaks caught)\n${refusals.map(r => `- (${r.phase}) ${q(r.text)} — ${r.leaks.join(', ')}`).join('\n') || '- none'}\n\n## The interview\n\n${ivMd}\n\n## Page errors\n${errs}\n`;
    writeFileSync(`${OUT}/report.md`, md); writeFileSync(`${OUT}/trace.md`, trace());
    if (findings) {
      for (const i of it) { const f = findings.items.find(x => x.id === i.id); R.add(lv[f.level], `a newcomer understands: ${i.text}`, { detail: `${lvWords[f.level]}: ${f.evidence ?? ''}`, segment: AREA }); }
      if (kp) R.add(yn(kp.next), 'a newcomer would play the next part', { detail: `${kp.score}/10. ${kp.why ?? ''}` });
      // experience: evidence for the feel lane, never a pass (people judge feel)
      for (const i of ex) { const f = (findings.experience ?? []).find(x => x.id === i.id); if (f) R.add(f.level === 'not' ? 'warn' : 'unresolved', `a newcomer feels: ${i.text}`, { lane: 'feel', detail: `AI tester: ${exWords[f.level]}. ${f.evidence ?? ''}`, segment: AREA }); }
      for (const s of findings.stuck ?? []) R.add('warn', `stuck: ${s.what}`, { detail: `step ${s.step}. ${s.evidence ?? ''}` });
      for (const b of findings.bugs ?? []) R.add('fail', b.what, { lane: 'flow', detail: `step ${b.step}` });
    } else R.add('unresolved', 'what a newcomer understood (blind play and interview)', { detail: 'no findings posted' });
    R.add(interview.length ? 'pass' : 'unresolved', 'the play-test stayed blind until the reveal', { lane: 'system', detail: `${refusals.length} leaking question(s) refused; ${interview.filter(m => m.role === 'interviewer').length} asked` });
    R.write(OUT, { by: 'agent', protocol: 'blind', persona: PERSONA, steps: step, stoppedAt, findings, interview, refusals, metrics: M, thinks: notes.filter(n => n.kind === 'think') });
    return md;
  }
  const by = k => notes.filter(n => n.kind === k).map(n => `- (step ${n.step}) ${n.text}`).join('\n') || '- none';
  const kid = verdict ? `- Would a new player stop and look? **${verdict.look}**\n- Would they understand it and want to keep playing? **${verdict.keepPlaying}**\n- Why: ${verdict.why ?? ''}` : '- not given (send {type:\'verdict\'} before ending)';
  const cold = understanding ? Object.entries(understanding).map(([k, v]) => `- **${k}:** ${v}`).join('\n') : '- not given (send {type:\'understand\'})';
  const cmp = comparison ? [...comparison.gaps.map(g => `- **${g.severity}** — intended: ${g.intended} · perceived: ${g.observed}`), ...comparison.matches.map(m => `- match: ${m}`)].join('\n') || '- nothing compared' : '- not done (GET /intent, then send {type:\'compare\'})';
  const md = `# AI play-test (${PERSONA}, directed; ${h.orientation})\n\nScreen: ${h.orientation}. Steps: ${step}. Screenshots and the full log (playlog.jsonl) are in this folder.\n\n## What the game communicated (cold, before reading the intent)\n${cold}\n\n## The first-look test\n${kid}\n\n## Intent vs perceived\n${cmp}\n\n## Confusing moments\n${by('confusion')}\n\n## Bugs\n${by('bug')}\n\n## Loopholes and exploits\n${by('exploit')}\n\n## What worked\n${by('delight')}\n\n## Ideas\n${by('idea')}\n\n## Other notes\n${by('note')}\n\n## Page errors\n${errs}\n`;
  writeFileSync(`${OUT}/report.md`, md);
  // a directed tester was told what to look at: its findings are robustness and learning evidence, not what a newcomer understood
  if (verdict) R.add('unresolved', 'first-look test (directed tester: not evidence of a newcomer)', { detail: `look ${verdict.look}, keep playing ${verdict.keepPlaying}. ${verdict.why}` });
  if (comparison) for (const g of comparison.gaps) R.add(g.severity === 'minor' ? 'warn' : 'fail', `communicates: ${g.intended}`, { detail: 'perceived (directed tester): ' + g.observed });
  for (const n of notes) if (n.kind === 'bug') R.add('fail', n.text, { lane: 'flow', detail: `step ${n.step}` }); else if (n.kind === 'exploit') R.add('fail', n.text, { lane: 'learning', detail: `step ${n.step}` }); else if (n.kind === 'confusion') R.add('warn', n.text, { detail: `step ${n.step}` });
  R.write(OUT, { by: 'agent', protocol: 'directed', persona: PERSONA, steps: step, understanding, verdict, notes });
  return md;
}

const server = http.createServer(async (req, res) => {
  const send = (code, body) => { res.writeHead(code, { 'content-type': typeof body === 'string' ? 'text/markdown; charset=utf-8' : 'application/json' }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
  const body = async () => { let b = ''; for await (const c of req) b += c; return JSON.parse(b || '{}'); };
  const blind = PROTOCOL === 'blind', after = blind && (stopped || step >= MAX);
  try {
    const url = req.url.split('?')[0];
    if (url === '/brief') return send(200, blind ? testerBrief() : { error: 'the directed protocol has no fixed brief' });
    if (url === '/observe') { if (after) return send(409, { error: DOWN() }); return send(200, await observe()); }
    if (blind && ['/trace', '/interview', '/interview/brief', '/interview/pending', '/findings'].includes(url) && !after) return send(409, { error: 'not during play' });
    if (url === '/trace') return send(200, trace());
    if (url === '/interview/brief') return send(200, await interviewerBrief());
    if (url === '/interview/pending') { const l = interview.at(-1); return send(200, l?.role === 'interviewer' ? { waiting: true, n: l.n, phase: l.phase, text: l.text } : { waiting: false }); }
    if (url === '/interview') { if (req.method === 'POST') { const [c, b] = await ask(await body()); return send(c, b); } return send(200, { revealed, phase: PHASES[phaseAt], interview, refused: refusals.length }); }
    if (url === '/findings' && req.method === 'POST') { const [c, b] = await takeFindings(await body()); return send(c, b); }
    if (url === '/intent') {
      if (blind) return send(404, { error: 'blind protocol: the intent goes to the interviewer only (/interview/brief)' });
      if (!understanding || !verdict) return send(409, { error: 'cold first: send {type:"understand"} and {type:"verdict"} before reading the intent' });
      log({ intentRead: true }); return send(200, { md: await intentMd() });
    }
    if (url === '/act' && req.method === 'POST') {
      const a = await body();
      if (a.type === 'end') { const md = report(); send(200, { ok: true, report: `${OUT}/report.md`, md }); setTimeout(async () => { clearInterval(filming); /* (task BP1) */ await h.browser.close(); server.close(); process.exit(0); }, 200); return; }
      if (blind) {
        if (['understand', 'verdict', 'compare', 'note', 'reload'].includes(a.type)) return send(400, { ok: false, why: 'unknown action type' });
        if (after) return send(409, { ok: false, why: DOWN() });
        if (a.type === 'stop' || (step >= MAX && a.type === 'interview')) {
          if (a.type === 'stop') { stopped = true; stoppedAt = step; log({ act: a }); }
          // the interview comes with the putting down (26 Nov, run 42: the tester could not be reached again after it said
          // DONE, and the run had no interview). One batch of neutral questions, answered in one go, in the same
          // conversation: --questions <file> (default tools/playtest/batch-questions.md); checked like any question
          const qf = arg('questions', LEVEL ? 'tools/playtest/pass-questions.md' /* (task BP1: they name nothing) */ : 'tools/playtest/batch-questions.md');
          if (existsSync(qf) && !interview.length) {
            // each question is checked on its own: one that uses a word the tester never met (a run that stopped before the
            // engine, asked about the engine) is left out and logged, and the rest are asked, numbered again
            const lines = readFileSync(qf, 'utf8').trim().split('\n'), d = await design(), m = met(), kept = [], head = [];
            for (const l of lines) { const q = l.match(/^\s*\d+\.\s*(.*)$/); if (!q) { if (!kept.length) head.push(l); continue; }
              const leaks = questionLeaks(q[1], d, m); if (leaks.length) appendFileSync(IVLOG, JSON.stringify({ refused: true, phase: 'recall', text: q[1], leaks }) + '\n'); else kept.push(q[1]); }
            if (kept.length) { const text = [...head, ...kept.map((q, i) => `${i + 1}. ${q}`)].join('\n').trim(); const e = { n: 1, role: 'interviewer', phase: 'recall', text, afterReveal: false }; interview.push(e); appendFileSync(IVLOG, JSON.stringify(e) + '\n');
              return send(200, { ok: true, questions: text, answer: 'reply to them all in one go: POST /interview with {"role":"player","text":"1. ... 2. ..."}' }); } }
          return send(200, { ok: true });
        }
        const r = await act(a).catch(e => ({ ok: false, why: String(e.message ?? e).split('\n')[0] })); if (!r.ok) log({ act: a, failed: r.why });
      if (step >= MAX && r.ok) r.note = 'that was your last action'; return send(200, r);
      }
      if (a.type === 'understand') { if (comparison) return send(409, { error: 'the cold account is frozen once the intent has been compared' }); understanding = Object.fromEntries(['place', 'who', 'goal', 'controls', 'lesson', 'unsure'].map(k => [k, String(a[k] ?? '').slice(0, 600)])); log({ act: a }); return send(200, { ok: true }); }
      if (a.type === 'compare') { if (!understanding || !verdict) return send(409, { error: 'cold first' }); comparison = { matches: (a.matches ?? []).map(String), gaps: (a.gaps ?? []).map(g => ({ intended: String(g.intended), observed: String(g.observed), severity: ['blocker', 'major', 'minor'].includes(g.severity) ? g.severity : 'major' })) }; log({ act: a }); return send(200, { ok: true }); }
      if (a.type === 'verdict') { verdict = { look: String(a.look ?? 'unsure'), keepPlaying: String(a.keepPlaying ?? 'unsure'), why: String(a.why ?? '').slice(0, 600) }; log({ act: a }); return send(200, { ok: true }); }
      return send(200, await act(a));
    }
    send(404, { error: 'GET /brief, GET /observe or POST /act' });
  } catch (e) { send(500, { ok: false, error: String(e.message ?? e) }); }
});
server.listen(PORT, () => console.log(`play server (${PROTOCOL}, ${PERSONA}) on http://localhost:${PORT} — screenshots in ${OUT}`));
