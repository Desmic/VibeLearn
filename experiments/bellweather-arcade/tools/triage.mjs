// Triage a play-test: every moment worth a look, with the step, the tester's picture, what the game was doing (from the
// play server's state.jsonl) and the command that opens that moment again (tools/jump.mjs). Reads the folder only: no
// game, no browser, seconds to run. The rule it serves: see a complaint for yourself before changing the game.
//   node tools/triage.mjs <run dir> [--interview file.md]   ->  prints the list and writes <run dir>/triage.md
// Moments: what the tester said aloud (a sore one marked !), taps that failed, runs of looks where nothing changed,
// camera turns the player did not make, the goal going back and forth, and, if a state file is there, stretches where
// the game's clock ran much slower than real time (a screenshot tester then sees stills no player sees).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const args = process.argv.slice(2), dir = args.find(a => !a.startsWith('--'));
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
if (!dir || !existsSync(`${dir}/playlog.jsonl`)) { console.log('usage: node tools/triage.mjs <run dir with playlog.jsonl> [--interview file]'); process.exit(2); }
const lines = f => existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const log = lines(`${dir}/playlog.jsonl`), states = lines(`${dir}/state.jsonl`);
const stateAt = s => states.filter(r => r.step <= s).pop();
const obsAt = s => log.filter(e => e.observe && e.step <= s).pop();
const SORE = /\b(lost|confus|stuck|nothing happen|did nothing|didn'?t (do|work|happen)|not sure|no idea|why|broken|again\?|wrong|spinning|can'?t (find|see|tell)|where (do|am|is)|kinda|annoy|frustrat|boring|give up|weird|huh|hidden|blocked)/i;
const moments = [];
const add = (step, kind, text, sore = false) => moments.push({ step, kind, text, sore });
for (const e of log) {
  if (e.act?.type === 'think') add(e.step, 'said', e.act.text, SORE.test(e.act.text));
  if (e.act && e.failed) add(e.step, 'tap failed', `${JSON.stringify(e.act)}: ${e.failed}`, true);
}
// looks where nothing on the screen changed (three or more in a row)
let run = null, prev = null;
for (const e of log.filter(e => e.observe)) {
  const sig = JSON.stringify([e.observe.goal, e.observe.writing, e.observe.buttons]);
  if (sig === prev) run ??= e.step - 1; else { if (run !== null && e.step - 1 - run >= 3) add(run, 'no change', `${e.step - 1 - run + 1} looks (steps ${run}-${e.step - 1}) with nothing new on screen`, true); run = null; }
  prev = sig;
}
// camera turns of 30° or more between two looks with no drag to look in between, and what the game says turned it
let pc = null, looked = false;
for (const e of log) {
  if (e.act) { if (e.act.type === 'look' || (e.act.type === 'tap' && /toward the goal/i.test(e.act.label ?? ''))) looked = true; continue; }   // a tap on the goal arrow turns it on purpose
  if (!e.observe) continue;
  const c = e.observe.cam;
  if (c != null && pc != null && !looked) { const d = Math.abs(((c - pc + 540) % 360) - 180); if (d >= 30) { const shot = e.observe.camWhy?.shot || e.observe.card; add(e.step, 'camera turned', `${d}° by itself${shot ? ' (a directed shot or a card: by design)' : ''}${e.observe.camLog?.length ? ': ' + e.observe.camLog.map(x => x.why).join(', ') : ''}`, d >= 90 && !shot); } }
  pc = c ?? pc; looked = false;
}
// the goal coming back after it had changed (the tester going round in circles, or the game resetting it)
const goals = log.filter(e => e.observe).map(e => [e.step, e.observe.goal]);
for (let i = 2; i < goals.length; i++) { const [s, g] = goals[i]; if (g && g !== goals[i - 1][1] && goals.slice(0, i - 1).some(x => x[1] === g) && goals[i - 1][1]) add(s, 'goal came back', `"${g}" again after "${goals[i - 1][1]}"`); }
// the game's clock against real time between looks (state.jsonl: elapsed is game seconds, real is seconds since start)
for (let i = 1; i < states.length; i++) { const a = states[i - 1], b = states[i]; if (a.elapsed == null || b.elapsed == null) continue;
  const g = b.elapsed - a.elapsed, r = b.real - a.real; if (r > 5 && g >= 0 && g / r < .5) add(b.step, 'slow clock', `game time ran at ${(g / r).toFixed(2)}x real time between looks ${a.step} and ${b.step}: stills may show moves half done`, true); }
// interview lines that sound sore (optional: the interview as text)
const iv = opt('interview'); if (iv && existsSync(iv)) for (const l of readFileSync(iv, 'utf8').split('\n')) if (SORE.test(l) && l.trim().length > 20) add(null, 'interview', l.trim().slice(0, 300), true);
moments.sort((a, b) => (a.step ?? 1e9) - (b.step ?? 1e9));
const pad = s => String(s).padStart(3, '0');
const md = [`# Triage: ${dir}`, '', `${log.filter(e => e.observe).length} looks, ${log.filter(e => e.act).length} actions; ${moments.filter(m => m.sore).length} sore moments of ${moments.length}. ${states.length ? '' : 'No state.jsonl (a run before 26 Nov 2026): no jump commands.'}`, ''];
for (const m of moments) {
  const st = m.step != null ? stateAt(m.step) : null, ob = m.step != null ? obsAt(m.step) : null;
  md.push(`- ${m.sore ? '**!** ' : ''}step ${m.step ?? '-'} · ${m.kind}: ${m.text}`);
  if (ob) md.push(`  - saw: ${ob.shot ?? `step-${pad(ob.step)}.png`}; goal "${ob.observe.goal ?? ''}"; buttons ${JSON.stringify(ob.observe.buttons ?? [])}${ob.observe.meanwhile?.length ? `; meanwhile ${JSON.stringify(ob.observe.meanwhile)}` : ''}`);
  if (st) md.push(`  - game: beat ${st.beat}, at ${st.position?.map(v => +v.toFixed(1))}, view ${JSON.stringify(st.view)}; \`node tools/jump.mjs ${dir} ${st.step} --input touch --viewport ${ob?.observe?.screen?.join('x') ?? '844x390'}\``);
}
writeFileSync(`${dir}/triage.md`, md.join('\n') + '\n');
console.log(md.join('\n'));
