// Reads a recording of the game (task DX1; made by opening the page with ?trace=1: window.__vlTrace.dump(), or by
// tools/wholerun.mjs, which saves trace.json). Prints a plain table: game seconds, page seconds, frame, what happened, who asked.
//   node tools/trace.mjs <trace.json>                       a count of each kind, then the run's phases
//   ... --around 234 [--secs 6] [--wall]                    everything within that many seconds of a moment (game seconds; --wall: page seconds)
//   ... --kind sound,voice [--match warden]                 only those kinds; only rows with those letters in them
//   ... --long-frames [--over 100]                          frames longer than that many ms, what was inside them, what the card was given
//   ... --silent-lines                                      lines shown with no voice, with the key looked up
//   ... --repeats [--within 30] [--least 3]                 the same line, voice or sound asked for again within N seconds, how often, who asks
//   ... --mismatch                                          a line on screen while another line's voice plays
//   ... --all                                               every row; --full does not cut long rows
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const pad = (s, n) => String(s).padStart(n), cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
/** the events of a recording, in the order they happened (the browser tells of a long script only some frames later: it is put back
 *  at the moment it began, with the game time of that moment) */
export function load(file) {
  const J = JSON.parse(readFileSync(file, 'utf8')), all = (Array.isArray(J) ? J : J.events).map((e, i) => ({ ...e, i }));
  for (const e of all) if (e.kind === 'script' && e.data?.from !== undefined) { e.wall = e.data.from; let p = null; for (const x of all) if (x.kind !== 'script') { if (x.wall > e.wall) break; p = x; } if (p) { e.t = p.t; e.frame = p.frame; } }
  return all.sort((a, b) => a.wall - b.wall || a.i - b.i);
}
/** an event's data in a few words */
export const brief = e => {
  const d = e.data; if (d === undefined || d === null) return e.n > 1 ? `x${e.n}` : '';
  if (typeof d !== 'object') return String(d);
  const { by, scripts, inside, calls, ...rest } = d, out = [];
  if ('from' in rest && 'to' in rest) { out.push(`${JSON.stringify(rest.from ?? null)} -> ${JSON.stringify(rest.to)}`); delete rest.from; delete rest.to; }
  for (const [k, v] of Object.entries(rest)) if (v !== null && v !== undefined && !(Array.isArray(v) && !v.length)) out.push(k === 'text' ? `"${v}"` : `${k} ${typeof v === 'object' ? JSON.stringify(v) : v}`);
  if (e.n > 1) out.push('x' + e.n);
  if (scripts?.length) out.push('| ' + scripts.join('; '));
  if (calls?.length) out.push('| card: ' + calls.map(c => `${c.call} x${c.n} ${c.ms}ms${c.of ? ` (${c.of})` : ''}`).join('; '));
  if (inside?.length) out.push('| inside: ' + inside.join(', '));
  if (typeof by === 'string') out.push('by ' + by); else if (by?.length) out.push('| by ' + by.slice(0, 4).join(' < '));
  return out.join(' ');
};
export const row = (e, wide = 220) => cut(`${pad(e.t.toFixed(2), 8)} ${pad((e.wall / 1000).toFixed(2), 8)} ${pad(e.frame, 6)}  ${e.kind.padEnd(8)} ${e.what}  ${brief(e)}`, wide);
export const HEAD = `${pad('game s', 8)} ${pad('page s', 8)} ${pad('frame', 6)}  kind     what`;

/** the same thing asked for again within `within` s, at least `least` times: [{ what, times, gaps, by }] */
export function repeats(list, within = 30, least = 3) {
  const by = new Map();
  for (const e of list) {
    const id = e.kind === 'voice' && e.what === 'plays' ? `voice ${e.data.who}: "${e.data.text}"` : e.kind === 'line' && e.what === 'shown' ? `line ${e.data.who ?? ''}: "${e.data.text}"` : e.kind === 'sound' ? `sound ${e.what}` : null;
    if (!id) continue; (by.get(id) ?? by.set(id, []).get(id)).push(e);
  }
  const out = [];
  for (const [what, es] of by) { let run = [es[0]]; const end = () => { if (run.length >= least) { const g = run.slice(1).map((e, i) => (e.wall - run[i].wall) / 1000), s = [...g].sort((a, b) => a - b), who = {}; for (const e of run) { const k = [e.data?.by ?? []].flat().slice(0, 3).join(' < '); if (k) who[k] = (who[k] ?? 0) + 1; }
      out.push({ what, times: run.length, first: run[0].t, last: run.at(-1).t, gaps: { least: s[0], middle: s[s.length >> 1], most: s.at(-1) }, by: Object.entries(who).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '' }); } };
    for (const e of es.slice(1)) { if (e.wall - run.at(-1).wall <= within * 1000) run.push(e); else { end(); run = [e]; } } end(); }
  return out.sort((a, b) => b.times - a.times);
}
/** lines shown while a different line's voice is playing */
export function mismatches(list) {
  const out = [], live = new Map(), norm = s => String(s ?? '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
  let shown = null;
  const test = () => { if (!shown) return; for (const v of live.values()) if (norm(v.data.text) !== norm(shown.data.text)) out.push({ line: shown, voice: v }); };
  for (const e of list) {
    if (e.kind === 'line' && e.what === 'shown') { shown = e; test(); }
    else if (e.kind === 'line' && e.what === 'ended' && shown && e.data.text === shown.data.text) shown = null;
    else if (e.kind === 'voice' && e.what === 'plays') { live.set(e.data.who, e); test(); }
    else if (e.kind === 'voice' && ['cut', 'ends'].includes(e.what)) { if (live.get(e.data.who)?.data.text === e.data.text) live.delete(e.data.who); }
  }
  return out;
}

function main() {
  const A = process.argv.slice(2), file = A.find((a, i) => !a.startsWith('--') && !/^--(around|secs|kind|match|over|within|least)$/.test(A[i - 1] ?? ''));
  const has = k => A.includes('--' + k), val = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
  if (!file) { console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport ')[0].replace(/^\/\/ ?/gm, '')); process.exitCode = 2; return; }
  const all = load(file), wide = has('full') ? 1e9 : 260;
  let list = all;
  if (val('around')) { const at = +val('around'), s = +val('secs', 6), f = has('wall') ? e => e.wall / 1000 : e => e.t; list = list.filter(e => Math.abs(f(e) - at) <= s); }
  if (val('match')) { const m = val('match').toLowerCase(); list = list.filter(e => JSON.stringify(e).toLowerCase().includes(m)); }
  const show = l => { console.log(HEAD); for (const e of l) console.log(row(e, wide)); console.log(`${l.length} rows`); };
  if (has('long-frames')) return show(list.filter(e => (e.kind === 'frame' && e.data.gap >= +val('over', 100)) || (e.kind === 'script' && parseFloat(e.what) >= +val('over', 100))));
  if (has('silent-lines')) return show(list.filter(e => e.kind === 'voice' && ['no clip', 'did not sound'].includes(e.what)));
  if (has('repeats')) { const r = repeats(list, +val('within', 30), +val('least', 3)); for (const x of r) console.log(cut(`${pad(x.times, 4)} times, ${x.first.toFixed(1)} to ${x.last.toFixed(1)} s, every ${x.gaps.middle.toFixed(1)} s (${x.gaps.least.toFixed(1)} to ${x.gaps.most.toFixed(1)})  ${x.what}${x.by ? '  | by ' + x.by : ''}`, wide)); console.log(`${r.length} things repeated`); return; }
  if (has('mismatch')) { const m = mismatches(list); for (const { line, voice } of m) console.log(`${pad(line.t.toFixed(2), 8)} shown ${line.data.who ?? ''}: "${line.data.text}"\n${pad(voice.t.toFixed(2), 8)} heard ${voice.data.who}: "${voice.data.text}"\n`); console.log(`${m.length} times a line stood on screen while another was spoken`); return; }
  if (val('kind')) { const k = val('kind').split(','); return show(list.filter(e => k.includes(e.kind))); }
  if (has('all') || val('around') || val('match')) return show(list);
  const n = {}; for (const e of all) n[e.kind] = (n[e.kind] ?? 0) + (e.n ?? 1);
  console.log(`${all.length} events, ${all[0]?.t} to ${all.at(-1)?.t} s of play`); console.log(Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `  ${k.padEnd(8)} ${v}`).join('\n'));
  const g = all.filter(e => e.kind === 'frame'); if (g.length) console.log(`  long frames: ${g.length} over 33 ms, ${g.filter(e => e.data.gap > 100).length} over 100, ${g.filter(e => e.data.gap > 500).length} over 500, worst ${Math.max(...g.map(e => e.data.gap))} ms`);
  show(all.filter(e => ['run', 'control'].includes(e.kind) || (e.kind === 'play' && /phase|shell|problem|solved|seal/.test(e.what))));
}
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) main();
