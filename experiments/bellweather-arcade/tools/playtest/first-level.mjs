// The first level (the floating city) as the play server needs to know it (task BP1): its address, what is written in its world, where a
// player stands in it, and what each thing they said became. Read by tools/playserver.mjs only. Nothing here goes to a tester except
// what a person in front of the screen would see: the painted lines and the pictures.
import { readFileSync } from 'node:fs';

/** the address Desmic plays, read from play-local.cmd (its default start), so the two never part; `more` is laid over it */
export function address(more = {}) {
  const cmd = readFileSync('play-local.cmd', 'utf8').split(/\r?\n/);
  const base = cmd.map(l => l.match(/^set "URL=https?:\/\/[^?"]+\?([^"]*)"/)?.[1]).find(Boolean), swap = cmd.map(l => l.match(/^set "URL=%BASE:([^=%]+)=([^%]*)%([^"]*)"/)).find(Boolean);
  if (!base || !swap) throw Error('play-local.cmd no longer writes its address the way this reads it (tools/playtest/first-level.mjs, address)');
  const q = new URLSearchParams(base.replaceAll(swap[1], swap[2]) + swap[3]);
  if (q.get('level') !== 'city') throw Error('play-local.cmd no longer starts the city level: ' + q);
  for (const [k, v] of Object.entries(more)) q.set(k, v);
  return q.toString();
}

/** runs in the page from its first moment: notes the painted lines that come and go (the page's own words are noted by the play server),
 *  the words that stand in the world, and whether a made thing was painted or a creature of letters */
export function watcher() {
  try { localStorage.setItem('bellweather.gpuhint', '1'); } catch { /* no memory in this page */ }   // (a card about the graphics chip, meant for his laptop)
  const W = window.__ptWorld = { words: new Set(), made: {}, lines: new Set() };
  const put = w => { if (w) W.words.add(String(w)); };
  window.__ptPainted = () => { try { return (window.__vlHudWorld?.census().lines ?? []).map(l => ({ who: l.who, key: l.key, kind: l.kind, text: l.text })).filter(l => l.text); } catch { return []; } };
  setInterval(() => { try {
    const now = performance.now(), seen = window.__ptSeen, P = window.__vlPlay;
    for (const l of window.__ptPainted()) { const t = l.text.replace(/\s+/g, ' ').trim(); W.lines.add(t); if (seen) { const e = seen.get(t); if (e && now - e.last < 3000) e.last = now; else seen.set(t, { first: now, last: now }); } }
    if (!P) return;
    for (const t of P.things) W.made[t.word] = t.painted ? 'thing' : 'creature';
    for (const k of P.fan) put(k.replace(/^[gw]:|^b:\d+:/, ''));
    if (P.inward?.open) { for (const g of P.inward.ghosts) put(g.word); for (const w of P.inward.words) put(w); }
    if (P.inward?.active) for (const S of P.inward.srcs) if (S.preK > .3) for (const p of S.preWords ?? []) put(p.mesh?.userData?.bare);
    if (P.pieces?.wheel?.isOpen) for (const p of P.pieces.pieces) put(p.word);
    for (const w of P.met) put(w);
  } catch { /* between two states */ } }, 200);
}

/** runs in the page: where things stand. For the log, the report and the clock; never sent to a tester */
export function standing() {
  const get = f => { try { return f() ?? null; } catch { return null; } }, R = window.__vlRun, P = window.__vlPlay, el = document.querySelector('.title-screen');
  return { t: get(() => window.__arcade.snapshot().elapsed), title: !!el && el.offsetParent !== null && !el.hidden, film: !!get(() => window.__vlFilm.playing), lab: !!get(() => window.__vlLab.playing), paused: !!get(() => window.__arcade.snapshot().paused),
    run: get(() => R.phase), step: get(() => R.phase === 'scene' ? R.step : null), playT: get(() => R.playT), caught: !!get(() => R.caught), page: get(() => P.page.state), shell: get(() => P.trap.state), solved: get(() => P.problems.filter(p => p.solved).map(p => p.id)) ?? [],
    met: get(() => P.met) ?? [], things: get(() => P.things.map(t => t.word)) ?? [], over: !!get(() => P.inward.active), pool: !!get(() => P.inward.solved), ring: !!get(() => P.inward.open), seal: get(() => P.seal.state), back: !!get(() => P.regained), saying: get(() => window.__vlDream.line.isOpen ? window.__vlDream.line.text : null), wheel: !!get(() => P.pieces.wheel.isOpen) };
}
/** the place a player is in, in the order of the level. Names for the people who build it, never for a tester */
export function placeOf(s) {
  if (!s) return 'before the game';
  if (s.title) return 'the title';
  if (s.film || !['play', 'scene', 'after', 'gate', 'end'].includes(s.run)) return 'the lab and the film';
  if (s.run === 'play') return s.caught ? 'the morning, the page caught' : s.page === 'loose' ? 'the morning, the page loose' : 'the morning';
  if (s.run === 'scene') return 'the Warden'; if (s.run === 'gate') return 'the Gate'; if (s.run === 'end') return 'the lab at the end';
  if (s.back) return 'his voice is back'; if (s.shell !== 'open' && !s.over) return 'shut in';
  for (const id of ['dark', 'door', 'gap']) if (!s.solved.includes(id) && !s.over) return { dark: 'the dark way', door: 'the door', gap: 'the gap' }[id];
  return s.pool ? 'the seal' : 'the pool';
}
/** the player can act: the clock may be held while a tester thinks. While a film, the Warden's scene or the lab plays it never is: their
 *  voices and parts of their pictures run on the page's own time, and would part from the game's */
export const inHand = s => !!s && !s.title && !s.film && !s.lab && ['play', 'after'].includes(s.run);

/** what each thing the player said became: [{ t, place, text, became, detail }]. `events` are the recorder's, oldest first; `made` says
 *  which words were painted things; `acts` are the words that change the last thing (PLAY_ACTS) */
export function sayings(events, { made = {}, acts = {} } = {}) {
  const out = [], says = events.map((e, i) => [e, i]).filter(([e]) => e.kind === 'word' && e.what === 'said');
  says.forEach(([e, i], n) => {
    const end = says[n + 1]?.[1] ?? events.length, after = events.slice(i + 1, end).filter(x => x.t <= e.t + 9), text = e.data?.text ?? '', ws = text.toLowerCase().split(/[^a-z']+/).filter(Boolean);
    const stands = after.filter(x => x.kind === 'word' && x.what === 'made'), fell = after.some(x => x.kind === 'word' && x.what === 'letters fell'), line = after.find(x => x.kind === 'line' && x.what === 'shown');
    const kinds = [...new Set(stands.map(x => made[x.data.word] ?? 'thing'))], act = ws.some(w => acts[w]) && (!stands.length || stands.every(x => x.data.now > 1));
    const became = act ? 'a change to the last thing' : stands.length ? (kinds.includes('thing') ? 'a thing' : 'a creature of letters') + (fell ? ', and loose letters' : '') : fell ? 'loose letters' : e.ring ? 'a word at his ring' : 'nothing seen';
    out.push({ t: e.t, place: e.place ?? null, text, became, detail: stands.map(x => x.data.word).join(', '), reply: line ? `${line.data?.who ?? ''}: ${line.data?.text ?? ''}` : null });
  });
  return out;
}
