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
  const W = window.__ptWorld = { words: new Set(), made: {}, lines: new Set(), said: [] }; let ringId = 0, fanRoot = null;
  const put = w => { if (w) W.words.add(String(w)); };
  // `full`: written out to its last word (a line that is still being lettered, or already going, is not); kinds that are not lettered are whole at once
  window.__ptPainted = () => { try { const H = window.__vlHudWorld, up = H?.air.paintState?.() ?? []; return (H?.census().lines ?? []).map(l => { const p = up.filter(x => x.key === l.key && x.text === l.text); return { who: l.who, key: l.key, kind: l.kind, text: l.text, full: !p.length || p.some(x => x.full) }; }).filter(l => l.text); } catch { return []; } };
  // (R15) a word of the fan counts once it is drawn and its middle is inside the picture: the row runs off the edges
  const inPicture = k => { const D = window.__vlDebug; fanRoot = fanRoot?.parent ? fanRoot : D.scene.getObjectByName('fan-' + k)?.parent ?? null; const m = fanRoot?.children.find(c => c.name === 'fan-' + k); if (!m || !m.visible || !fanRoot.visible || m.scale.x < .2) return false; const v = m.getWorldPosition(m.position.clone()).project(D.camera); return v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .97; };
  setInterval(() => { try {
    const now = performance.now(), seen = window.__ptSeen, P = window.__vlPlay;
    for (const l of window.__ptPainted()) { if (!l.full) continue; const t = l.text.replace(/\s+/g, ' ').trim(); W.lines.add(t); if (seen) { const e = seen.get(t); if (e && now - e.last < 3000) e.last = now; else seen.set(t, { first: now, last: now, painted: true }); } }
    if (!P) return;
    for (const t of P.things) W.made[t.word] = t.painted ? 'thing' : 'creature';
    for (const k of P.fan) if (inPicture(k)) put(k.replace(/^[gw]:|^b:\d+:/, ''));
    // (R6) what he says on his ring at the pool and the seal: each entry of his ribbon has its own number, and old ones drop off the front
    for (const r of P.inward?.ribbon ?? []) if (r.id > ringId) { ringId = r.id; if (r.kind === 'said') W.said.push({ word: r.word, t: window.__arcade.snapshot().elapsed }); }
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
    met: get(() => P.met) ?? [], things: get(() => P.things.map(t => t.word)) ?? [], over: !!get(() => P.inward.active), pool: !!get(() => P.inward.solved), ring: !!get(() => P.inward.open), seal: get(() => P.seal.state), back: !!get(() => P.regained), ground: get(() => P.page.ground), saying: get(() => window.__vlDream.line.isOpen ? window.__vlDream.line.text : null), wheel: !!get(() => P.pieces.wheel.isOpen) };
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
  events = [...events].sort((a, b) => a.t - b.t);   // (R6: the ring's words are noted a moment later than the recorder's)
  const out = [], says = events.map((e, i) => [e, i]).filter(([e]) => e.kind === 'word' && e.what === 'said');
  says.forEach(([e, i], n) => {
    const end = says[n + 1]?.[1] ?? events.length, after = events.slice(i + 1, end).filter(x => x.t <= e.t + 9), text = e.data?.text ?? '', ws = text.toLowerCase().split(/[^a-z']+/).filter(Boolean);
    const stands = after.filter(x => x.kind === 'word' && x.what === 'made'), fell = after.some(x => x.kind === 'word' && x.what === 'letters fell'), line = after.find(x => x.kind === 'line' && x.what === 'shown');
    const kinds = [...new Set(stands.map(x => made[x.data.word] ?? 'thing'))], act = !fell && e.data?.phase !== 'lost' /* (R1: 'up' or 'climb' that fell as letters changed nothing) */ && ws.some(w => acts[w]) && (!stands.length || stands.every(x => x.data.now > 1));
    const became = e.byRing ? 'a word at his ring' : act ? 'a change to the last thing' : stands.length ? (kinds.includes('thing') ? 'a thing' : 'a creature of letters') + (fell ? ', and loose letters' : '') : fell ? 'loose letters' : e.ring ? 'a word at his ring' : 'nothing seen';
    out.push({ t: e.t, place: e.place ?? null, text, became, detail: stands.map(x => x.data.word).join(', '), reply: line ? `${line.data?.who ?? ''}: ${line.data?.text ?? ''}` : null });
  });
  return out;
}

/** (task BP1) goes to a spot on foot. For drive.mjs only (`--drive 1`), never for a tester. The way and the walking are the probe's own
 *  (tools/probes/lib/player.mjs: pathTo, steer, goTo, copied, for they live inside its openGame): the corners of a way over the walkable
 *  ground, then W, A, S, D toward each, as the lens looks. Returns { there, at, off, short }; `short`: how far off the ground itself ends */
export async function goTo(page, x, z, { near = .6, max = 25000 } = {}) {
  const ev = (f, a) => page.evaluate(f, a), sleep = ms => page.waitForTimeout(ms), t0 = Date.now(), more = () => Date.now() - t0 < max;
  const P = await ev(([tx, tz]) => { const W = window.__arcade.walkable, p = window.__arcade.snapshot().position, C = .3, x0 = Math.min(p[0], tx) - 5, z0 = Math.min(p[2], tz) - 5, nx = Math.ceil((Math.abs(tx - p[0]) + 10) / C), nz = Math.ceil((Math.abs(tz - p[2]) + 10) / C);
    if (nx * nz > 160000) return null; const id = (i, j) => j * nx + i, ci = v => Math.round((v - x0) / C), cj = v => Math.round((v - z0) / C), ok = new Uint8Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[id(i, j)] = W(x0 + i * C, z0 + j * C) ? 1 : 0;
    const s = id(ci(p[0]), cj(p[2])), goal = id(ci(tx), cj(tz)), prev = new Int32Array(nx * nz).fill(-1), Q = [s]; prev[s] = s; ok[s] = 1; let best = s, bd = 1e9;
    for (let h = 0; h < Q.length; h++) { const c = Q[h], i = c % nx, j = (c - i) / nx, d = Math.hypot(i - ci(tx), j - cj(tz)); if (d < bd) { bd = d; best = c; } if (c === goal) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k = id(a, b); if (ok[k] && prev[k] < 0 && (!di || !dj || (ok[id(i + di, j)] && ok[id(i, j + dj)]))) { prev[k] = c; Q.push(k); } } }
    const pts = []; for (let c = best; c !== s; c = prev[c]) { const i = c % nx; pts.push([x0 + i * C, z0 + ((c - i) / nx) * C]); } pts.reverse(); const o = pts.filter((_, k) => k % 2); if (pts.length) o.push(pts.at(-1)); return { pts: o, short: bd * C }; }, [x, z]);
  const steer = async (x, z) => { const s = await ev(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; });
    let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return d; dx /= d; dz /= d;
    const f = dx * fx + dz * fz, r = dx * -fz + dz * fx, ks = []; if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s'); if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
    for (const k of ks) await page.keyboard.down(k); await sleep(d > 2 ? 260 : 130); for (const k of ks) await page.keyboard.up(k); return d; };
  if (P?.pts.length > 1) for (const [wx, wz] of P.pts.slice(0, -1)) { let l = 99, st = 0, side = 0; while (more()) { const d = await steer(wx, wz); if (d < .5) break; if (Math.abs(l - d) < .02) { if (++st > 5) { if (side > 3) break; const k = side++ % 2 ? 'a' : 'd'; await page.keyboard.down(k); await sleep(350); await page.keyboard.up(k); st = 0; } } else st = 0; l = d; } }
  let last = 99, still = 0; while (more()) { const d = await steer(x, z); if (d < near) break; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
  const p = await ev(() => window.__arcade.snapshot().position), off = Math.hypot(x - p[0], z - p[2]); return { there: off < near + .1, at: [+p[0].toFixed(2), +p[2].toFixed(2)], off: +off.toFixed(2), short: P ? +P.short.toFixed(1) : null };
}
