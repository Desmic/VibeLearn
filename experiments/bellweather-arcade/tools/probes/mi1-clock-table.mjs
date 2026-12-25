// Task MI1: the morning's clock run as a table, no game. It fails (exit 1) when a row is not what EXPECT says.  node --experimental-strip-types tools/probes/mi1-clock-table.mjs > quality/mi1/clock-table.txt
// The talker's wants are CT1's own times (quality/ct1/mornings.txt); the other players' are made up.
// Mira's scene is stood in for by its own lengths, measured in the build copy (look1, look2): 11 s from the rail to her line; a round of the game 9 s after
// his word; 36 s from the catch to the page given; 1.6 s to write the last line; if he says nothing she waits 17 and 16 s.
import { morningClock } from '../../src/run/morning-clock.ts';
import { MORNING, MORNING_BEFORE_TOWN, COME } from '../../src/worlds/first-words-morning-clock.ts';
const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, DT = 1 / 30;
/** a player: `makes` s of a making outside her scene (its letters are typed over `type` s before it), or every `every` s; `answers` to her line; `tries` in the chase; `after` what he does once the page is given */
function run(name, P, N) {
  const clock = morningClock(N, COME), log = [], ev = (t, s) => log.push(`${mm(t).padStart(5)}  ${s}`);
  const f = { t: 0, text: '', hand: 0, aloft: false, made: 0, acts: 0, said: 0, offWheel: false, gathered: 0, wheel: false, riding: false, still: true, shot: false, townLens: false, rowAt: null, askAt: null, answerAt: null, turnAt: null, want: null, named: false, ready: !P.readyAt, floor: false, page: 'hers', last: 'none' };
  let stage = 'rail', until = 0, S = {}, next = P.first ?? Infinity, word = null, holds = {};
  const type = (secs = 1.4, w = 'kite') => { if (!word) word = { w, t0: f.t, secs }; };
  for (let i = 0; f.t < 1200; i++) {
    f.t = i * DT; const t = f.t; if (P.wants) for (const w of P.wants) { if (!w.done && t >= w.ask && !f.floor) { w.done = true; f.want = { asked: t, answered: false }; f.askAt = t; ev(t, 'asked: ' + w.what); } if (f.want && w.done && !w.over && w.part?.length && t >= w.part[0]) { w.part.shift(); f.want.answered = true; f.answerAt = t; } if (f.want && w.done && !w.over && t >= w.ans) { w.over = true; f.want = null; f.answerAt = t; ev(t, 'answered: ' + w.what); } }
    if (P.readyAt && t >= P.readyAt) f.ready = true;
    if (P.name !== undefined && t >= P.name) f.named = true;
    const mine = !f.floor; if (mine && t >= next && !word && !(P.stop && t > P.stop)) { type(P.type ?? 1.4, P.word ?? 'kite'); next = t + (P.every ?? Infinity); }
    if (word) { const k = Math.min(1, (t - word.t0) / word.secs), n = Math.ceil(k * word.w.length); f.text = word.w.slice(0, n); f.hand = n; if (k >= 1 && t - word.t0 > word.secs + .2) { f.text = ''; word = null; f.made++; f.offWheel = false; if (!f.floor && (f.made <= 3 || S.down)) ev(t, 'he makes a thing'); } }
    if (P.tap && !P.tapped && stage === 'hung' && t >= S.whole + 3) { P.tapped = true; f.text = 'kite'; P.tapSend = t + .25; } if (P.tapSend && t >= P.tapSend) { P.tapSend = 0; f.text = ''; f.made++; }
    if (stage === 'hung' && P.keys) { const k = t - S.whole - 3; if (k >= 0 && k < 12) { f.text = P.keys.slice(0, 1 + Math.floor(k / .25)); f.hand = f.text.length; } else if (k >= 12 && f.text) { f.text = ''; if (P.send) f.made++; } }   // (letters struck one by one, left standing, then sent or wiped)
    if (stage === 'hung' && P.climb) { const k = t - S.whole, up = k >= P.climb.up && k < P.climb.down; if (up !== f.aloft) { f.aloft = up; ev(t, up ? 'he climbs' : 'he stands on the paving again'); if (!up) S.landed = t; } if (P.climb.word && !S.wrote && k >= P.climb.at) { S.wrote = 1; type(1, P.climb.word); } }
    const r = clock.tick(f); if (r.held) holds[r.held] = (holds[r.held] ?? 0) + DT;
    if (r.mira && stage === 'rail') { stage = 'walks'; until = t + 11; S.out = t; ev(t, `MIRA SETS OUT (${r.mira}); made so far ${f.made}`); }
    if (stage === 'walks' && t >= until && !(f.text && word)) { stage = 'game1'; f.floor = true; until = t + (P.answers ? 4 : 17); }
    if (stage === 'game1' && t >= until) { if (P.answers && !S.a1) { S.a1 = 1; f.made++; until = t + 9; } else { stage = 'game2'; until = t + (P.answers ? 4 : 16 + 9); } }
    if (stage === 'game2' && t >= until) { if (P.answers && !S.a2) { S.a2 = 1; f.made++; until = t + 5; } else { stage = 'chase'; f.floor = false; f.page = 'loose'; ev(t, 'the wind takes the page'); S.wind = t; next = P.tries !== undefined ? t + P.tries : P.every ? t + 2 : Infinity; } }
    const landed = f.page === 'loose' && S.wind !== undefined && P.catches && t - S.wind > P.catches;
    if (f.page === 'loose' && (landed || r.bring)) { f.page = 'caught'; ev(t, r.bring ? 'the nearest thing brings the page' : 'he catches the page'); if (stage === 'chase') { stage = 'reads'; f.floor = true; until = t + 36; word = null; f.text = ''; } }
    if (stage === 'reads' && t >= until) { stage = 'given'; f.floor = false; f.page = 'given'; S.given = t; ev(t, 'the page is given'); next = P.after !== undefined ? t + P.after : P.every ? t + 1 : Infinity; }
    if (stage === 'given' && r.hang) { stage = 'writes'; until = t + 1.6; f.last = 'writing'; f.want = null; if (S.down && !S.again) S.again = t; S.hang = t; ev(t, `her last line hangs (${Object.entries(holds).filter(([k]) => ['rest', 'own', 'acts', 'want', 'wheel', 'amid'].includes(k)).map(([k, v]) => k + ' held ' + v.toFixed(0) + ' s').join(', ') || 'nothing held it'})`); }
    if (stage === 'writes' && t >= until) { stage = 'hung'; f.last = 'whole'; S.whole = t; ev(t, 'it stands whole'); if (P.under !== undefined && !(P.every2 && P.late && S.down)) next = t + P.under; }
    if (r.down) { S.down = t; stage = 'given'; f.last = 'none'; ev(t, 'his first word lands whole; her line comes down'); if (P.every2) { P.every = P.every2; next = t + P.every2; } }
    if (r.comes) { ev(t, `THE WARDEN (${r.comes})${f.text ? ', the line reads "' + f.text + '"' : ''}`); S.warden = t; break; }
  }
  if (S.warden === undefined) ev(f.t, `still there after twenty minutes: ${JSON.stringify(clock.facts)}`);
  return { name, ...S, log };
}
const players = {
  'Says a lot (CT1\'s talker)': { first: 4, every: 7, type: 1.6, answers: 1, catches: 7, wants: [{ what: 'the child', ask: 31, part: [42, 49], ans: 56 }, { what: 'the rider', ask: 77, part: [90], ans: 97 }] },
  'Six plain things': { first: 6, every: 14, answers: 1, catches: 12, wants: [{ what: 'the child', ask: 40, ans: 62 }] },
  'Does nothing': { wants: [{ what: 'the child', ask: 26, ans: 999 }] },
  'Never stops typing': { first: 2, every: 3.05, type: 2.7, word: 'giant purple boat', answers: 1, catches: 5 },
  'Shortest: a thing and her name in five seconds': { first: 1, every: 9, name: 4, answers: 1, catches: 7 },
  'Taps whole words (phone)': { first: 6, every: 12, answers: 1, catches: 10, under: 999, tap: 1 },
  'Makes two things, plays with her, then only watches': { first: 6, every: 14, stop: 25, answers: 1, catches: 12 },   // (look3 at 1920: she stood silent for 100 s)
  'Silent until her last line, then wakes': { under: 6, every2: 8 },
  'Silent past 4:00, one word, and one more 5 s later': { under: 90, every2: 5, stop: 254, late: 1 },   // (MI1-D15: the second word must not call him)
  'Silent past 4:00, then a word every 8 s': { under: 90, every2: 8, late: 1 },
  'Mira\'s model ready only at 2:30, he makes things': { readyAt: 150, first: 5, every: 12, answers: 1, catches: 12 },
  'Under her line he taps W, F, D and leaves them': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, keys: 'wfd' },   // (MI1-R14)
  'Under her line he taps every game key': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, keys: 'wasdefqrzx' },
  'Under her line he writes "red" and sends it': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, keys: 'red', send: 1 },
  'Under her line he writes "dragon"': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, keys: 'dragon' },
  'Climbs as he is due, writes up there, down after 30 s': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, climb: { up: 2, at: 3, word: 'lantern', down: 32 } },   // (HP1-R2)
  'Climbs and only looks, down after 30 s': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, climb: { up: 2, down: 32 } },
  'Climbs, writes, and stays up': { first: 6, every: 14, answers: 1, catches: 12, under: 9999, climb: { up: 2, at: 3, word: 'lantern', down: 1e9 } },
};
const none = r => r.warden === undefined, near = (a, b) => Math.abs(a - b) < .2, rested = r => r.again - r.down >= 20 - .1;
const EXPECT = { 'Does nothing': none, 'Makes two things, plays with her, then only watches': none, 'Silent until her last line, then wakes': rested, 'Silent past 4:00, one word, and one more 5 s later': r => none(r) && rested(r), 'Silent past 4:00, then a word every 8 s': rested,
  'Under her line he taps W, F, D and leaves them': none, 'Under her line he taps every game key': none, 'Under her line he writes "red" and sends it': r => near(r.warden, r.whole + 15.3), 'Under her line he writes "dragon"': r => near(r.warden, r.whole + 3.5),
  'Climbs as he is due, writes up there, down after 30 s': r => near(r.warden, r.landed + .5), 'Climbs and only looks, down after 30 s': none, 'Climbs, writes, and stays up': none };   // (every other player who goes on making meets him)
let bad = 0;
const S0 = r => r.hang === undefined ? 'NEVER' : 'never: her line waits';
const PAGE = { 'Says a lot (CT1\'s talker)': '1:49 | 3:25 | 3:30', 'Six plain things': '1:24 | 3:10-3:30 | seconds later', 'Does nothing': '0:56 | 2:45-3:00 | never: her line waits', 'Never stops typing': '1:50 | 3:25-3:40 | next thing', 'Shortest: a thing and her name in five seconds': '- | - | 1:45-1:55' };
for (const [title, N] of [['With the town (after 84, latest 110)', MORNING], ['Until the town is wired (after 50, latest 75)', { ...MORNING, mira: { ...MORNING.mira, ...MORNING_BEFORE_TOWN } }]]) {
  console.log(`\n== ${title} ==\n${'player'.padEnd(50)} sets out  last line  Warden   the page says`);
  const all = Object.entries(players).map(([n, p]) => run(n, structuredClone(N === MORNING ? p : { ...p, wants: undefined }), N));
  for (const r of all) console.log(`${r.name.padEnd(50)} ${(r.out === undefined ? '-' : mm(r.out)).padEnd(9)} ${(r.hang === undefined ? '-' : mm(r.hang)).padEnd(10)} ${(r.warden === undefined ? S0(r) : mm(r.warden)).padEnd(8)} ${N === MORNING ? PAGE[r.name] ?? '' : ''}`);
  for (const r of all) { const ok = r.hang !== undefined && (EXPECT[r.name] ?? (r => !none(r)))(r); if (!ok) { bad++; console.log('NOT AS IT SHOULD BE:', r.name); } }
  for (const r of all) console.log(`\n${r.name}\n${r.log.join('\n')}`);
}
console.log(bad ? `\n${bad} rows are not as they should be` : '\nevery row is as it should be'); process.exitCode = bad ? 1 : 0;
