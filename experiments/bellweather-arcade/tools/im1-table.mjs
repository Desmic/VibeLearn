// Task IM1: the idle morning told as a table, no game and no window. The clock is the game's own (src/run/morning-clock.ts), the turns and their time too.
//   node --experimental-strip-types tools/im1-table.mjs page > quality/im1/turns.md          every turn on one page, from the data
//   node --experimental-strip-types tools/im1-table.mjs told > quality/im1/ten-minutes.txt   ten idle minutes, and the same with him stirring in the middle of a turn
import { morningClock } from '../src/run/morning-clock.ts';
import { MORNING, MORNING_BEFORE_TOWN, COME } from '../src/worlds/first-words-morning-clock.ts';
import { IDLE_TURNS, IDLE_TIMES, IDLE_SPOTS, IDLE_PICK, VOICE_LINES } from '../src/worlds/first-words-idle-morning.ts';
import { createIdleTurns } from '../src/kit/idle-turns.ts';
const NAME = { zip: 'Zip', mira: 'Mira', rider: 'The rider', woman: 'The old woman', child: 'The child', baker: 'The baker', bed: 'The gardener', chatA: 'The man with the gate', chatB: 'The man with the roses', glass: 'The man of the glass flowers', stroll1: 'The walker', stroll2: 'The lost one', stroll3: 'The one who knows the way', animal: 'The animal', madeone: 'The made one', bigkid: 'The older child', littlekid: 'The smallest child' };
/** where a silent player's Zip stands and each one's own place, m (first-words-opening.ts, first-words-court-acting.ts, first-words-town.ts; the gardener's, the walkers' and the animal's are guesses) */
const ZIP = [-1.2, 5.6], HOME = { rider: [3.35, 4], child: [2.48, 4.34], woman: [2.13, 3.91], baker: [1.35, 2.75], glass: [-3.9, 4.25], chatA: [5, -1.75], chatB: [6, -1.6], bed: [-6, 1], stroll1: [-5, -1], stroll2: [2, -5], stroll3: [1, -6], animal: [2, -1], madeone: [-6.6, 3.1], littlekid: [-6.15, 2.35], bigkid: [7.3, 3.5] };
const WALK = .85, mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, stop = s => /[.!?…]$/.test(s) ? s : s + '.';
const line = b => `**${NAME[b.who]}:** “${b.say}” *(${b.how})*`;

/** a player who never touches anything, `mins` minutes on from her last line; `stirIn`: he walks off for 4 s, so long after that turn's beat `beat` began */
function told({ mins = 10, stirIn = null, absent = [], all = false } = {}) {
  const clock = morningClock({ ...MORNING, mira: { ...MORNING.mira, ...MORNING_BEFORE_TOWN } }, COME), T = createIdleTurns(all ? IDLE_TURNS : IDLE_TURNS.filter(t => IDLE_PICK.includes(t.id)), IDLE_TIMES), DT = 1 / 20, log = [], ev = (t, s) => log.push(`${mm(t).padStart(5)}  ${s}`);
  const f = { t: 0, text: '', made: 0, acts: 0, said: 0, offWheel: false, gathered: 0, wheel: false, riding: false, still: true, shot: false, townLens: false, rowAt: null, askAt: null, answerAt: null, turnAt: null, want: null, named: false, ready: true, floor: false, page: 'hers', last: 'none' };
  let stage = 'rail', until = 0, hungAt = null, stirAt = null, walks = {}, warden = false, runs = [], cur = null, busy = 0, first = null, saidAt = null, hush = { s: 0 }; const at = Object.fromEntries(Object.entries(HOME).map(([k, v]) => [k, [...v]]));
  for (let i = 0; ; i++) {
    const t = f.t = i * DT; if (hungAt !== null && t > hungAt + mins * 60) break;
    if (stirAt !== null && t >= stirAt && f.still) { f.still = false; ev(t, '>>> THE PLAYER WALKS OFF'); } if (stirAt !== null && t >= stirAt + 4) { f.still = true; stirAt = null; ev(t, '>>> the player stands still again'); }
    const r = clock.tick(f); if (r.comes) { warden = true; ev(t, 'THE WARDEN: THIS MUST NOT HAPPEN'); break; }
    // Mira's scene is stood in for by MI1's measured lengths, for a player who does nothing (tools/probes/mi1-clock-table.mjs)
    if (r.mira && stage === 'rail') { stage = 'walks'; until = t + 11; ev(t, '(Mira leaves the rail: her own scene, MI1)'); }
    if (stage === 'walks' && t >= until) { stage = 'game'; f.floor = true; until = t + 42; }
    if (stage === 'game' && t >= until) { stage = 'chase'; f.floor = false; f.page = 'loose'; ev(t, '(the wind has her page)'); }
    if (f.page === 'loose' && r.bring) { f.page = 'caught'; stage = 'reads'; f.floor = true; until = t + 36; }
    if (stage === 'reads' && t >= until) { stage = 'given'; f.floor = false; f.page = 'given'; ev(t, '(the page is given)'); }
    if (stage === 'given' && r.hang) { stage = 'writes'; until = t + 1.6; f.last = 'writing'; }
    if (stage === 'writes' && t >= until) { stage = 'hung'; f.last = 'whole'; hungAt = t; ev(t, 'Her last line hangs over their heads: “one very patient…”'); }
    const F = { ...clock.facts, free: !f.floor, voice: false, arrived: b => t >= (walks[b.who] ?? 0), can: x => !x.beats.some(b => absent.includes(b.who)) };
    for (const c of T.tick(DT, F)) {
      if (c.do === 'begin') { first ??= t; cur = { id: c.turn.id, from: t, n: 0 }; ev(t, `── ${c.turn.id} ──`); }
      else if (c.do === 'beat') { const b = c.beat; if (b.act?.seen) ev(t, `${NAME[b.who]}: ${stop(b.act.seen)}`); if (b.say) { ev(t, `${NAME[b.who]}: “${b.say}”`); if (saidAt !== null && t - saidAt > hush.s) hush = { s: t - saidAt, from: saidAt, to: t }; saidAt = t; }
        if (!c.letting && stirIn?.id === cur.id && cur.n === stirIn.beat) stirAt = t + stirIn.after; cur.n++;
        if (b.to === 'home') at[b.who] = [...HOME[b.who]]; else if (b.to) { const [a, o] = IDLE_SPOTS[b.to], p = [ZIP[0] - o, ZIP[1] - a]; walks[b.who] = t + Math.hypot(p[0] - at[b.who][0], p[1] - at[b.who][1]) / WALK; at[b.who] = p; } }
      else { runs.push({ ...cur, till: t, cut: c.cut }); busy += t - cur.from; ev(t, c.cut ? '(they have let go)' : `(quiet, ${c.turn.quiet} s)`); }
    }
  }
  ev(f.t, `Made by him: ${f.made}. The Warden came: ${warden ? 'YES' : 'no'}. First turn at ${mm(first ?? 0)}, ${Math.round((first ?? 0) - hungAt)} s after her line hung. Turns told: ${T.told.join(', ')}. The longest time from one turn's line to the next: ${Math.round(hush.s)} s${hush.to ? ` (${mm(hush.from)} to ${mm(hush.to)})` : ''}.`);
  return { log, runs, busy, told: T.told };
}
const NOT_YET = ['madeone', 'bigkid', 'littlekid'];
if ((process.argv[2] ?? 'told') === 'page') {
  const secs = Object.fromEntries(told({ mins: 45, all: true }).runs.map(r => [r.id, Math.round(r.till - r.from)])), o = [], fav = IDLE_TURNS.filter(t => t.favourite && t.id !== 'twelve').map(t => `\`${t.id}\``);
  o.push('# The idle morning: every turn on one page (task IM1)', '', `24 December 2026. ${IDLE_TURNS.length} turns are written; **${IDLE_PICK.length} are in** (\`IDLE_PICK\`, the supervisor's pick on Desmic's leave: the ones that need nothing new, without the first sleep). The rest are never told in the game. Made from \`src/worlds/first-words-idle-morning.ts\` by \`tools/im1-table.mjs page\`: change the data, not this page. How ten minutes of it go: \`ten-minutes.txt\`, beside this page. None of it has been seen in the game or heard.`, '',
    `**When.** Nothing here begins before he has done nothing for ${IDLE_TIMES.nothingFor} s (the minute: \`IDLE_TIMES.nothingFor\`, one number) and Mira’s last line has hung for ${IDLE_TIMES.hung} s. Each turn is told once, in this order, with the quiet written beside it. After the last it stays quiet; nothing loops. If he stirs, whoever is there lets go, and the next turn waits for a new minute. Nothing here brings the Warden, takes Mira or makes a thing that counts as his.`, '',
    '**The idea.** Zip is standing still, and everybody in town has a use for that: a rival, a shelf, a landmark, a plant, somebody to tell a secret to. He can hear all of it and takes it seriously. Nobody speaks to the player or about the player.', '',
    `**My three favourites (★): ${fav.join(', ')}**, the first together with \`nine\` and \`twelve\`. The reason stands with each.`, '',
    '| | Turn | In | Kind | Lasts about | Quiet after | Needs before it | Waits for |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...IDLE_TURNS.map((t, i) => `| ${i + 1} | \`${t.id}\`${t.favourite ? ' ★' : ''} | ${IDLE_PICK.includes(t.id) ? 'yes' : '–'} | ${t.kind} | ${secs[t.id] ?? '?'} s | ${t.quiet} s | ${(t.after ?? []).map(a => `\`${a}\``).join(', ') || '–'} | ${t.waits ?? '–'} |`), '');
  IDLE_TURNS.forEach((t, i) => { o.push(`## ${i + 1}. \`${t.id}\`${t.favourite ? ' ★' : ''}: ${t.kind}${IDLE_PICK.includes(t.id) ? '' : ' (not in)'}`, ''); if (t.favourite) o.push(`*Why:* ${t.favourite}`, '');
    for (const b of t.beats) { if (b.act?.seen) o.push(`- ${NAME[b.who]}: ${stop(b.act.seen)}`); if (b.say) o.push(`- ${line(b)}`); }
    o.push('', `**If he stirs:** ${t.stirSeen}${t.stir.filter(b => b.say).map(b => ' ' + line(b)).join('')}`, '', `**With the lines cut:** ${t.bare}`, ''); });
  o.push('## Movements nobody has made yet', '', 'All of them Zip’s, for ZM1. Until they come a library clip or his skin and eyes stand in.', '', ...IDLE_TURNS.flatMap(t => t.beats.filter(b => b.act?.needs).map(b => `- ${b.act.needs} (in \`${t.id}\`)`)), '', `New lines for a voice, of the turns that are in: ${VOICE_LINES.length}.`);
  console.log(o.join('\n'));
} else {
  const a = told({ absent: NOT_YET });
  console.log(['TEN IDLE MINUTES, for a player who never touches anything, counted from the film’s hand-over (task IM1)', 'Times are sums: the clock and the turns are the game’s own code; Mira’s scene and the walks are stood in for by lengths. Only the picked turns. Nobody has seen it.', '', ...a.log, `Of the ten minutes under her line, ${Math.round(a.busy)} s have a turn in them and ${Math.round(600 - a.busy)} s are quiet.`,
    '', '', 'THE SAME, AND HE WALKS OFF IN THE MIDDLE OF "boo", JUST AFTER THE FIRST BOO', '', ...told({ absent: NOT_YET, stirIn: { id: 'boo', beat: 1, after: 3 }, mins: 6 }).log,
    '', '', 'AND HE WALKS OFF WHILE THE RIDER STANDS STILL BESIDE HIM (from there on)', '', ...(l => l.slice(l.findIndex(s => s.includes('── eleven'))))(told({ absent: NOT_YET, stirIn: { id: 'eleven', beat: 2, after: 2 }, mins: 5 }).log)].join('\n'));
}
