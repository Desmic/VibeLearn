import { FILM } from '../worlds/first-words-film';

// (task FZ1, AV4-F01) Board 1 of the opening film, the lab: black, and their lines as plain text. Nothing in it needs the city,
// so it does not wait for the city: this module is among the first things the game's script runs, it puts the lines up, src/first-paint.ts
// lets the browser paint them, and only then the rest of the script goes on (building the place holds the page for seconds at a time;
// the lines come in by CSS animations, which the browser runs beside it). The caret goes on (PACE below) until the
// film can go on without a stutter; then the key is pressed (src/opening-film.ts). Data: worlds/first-words-film.ts FILM.lab.
// index.html holds the same black and the same caret for the moment before any script has arrived.

const P = new URLSearchParams(location.search), L = FILM.lab;
/** the page opens on the film (no title before it) */
const filmOn = P.get('level') === 'city' && P.get('film') !== '0' && !P.get('run') && !P.get('beat') && P.get('play') !== 'old';
export const startsWithFilm = P.get('film') === '1' || (filmOn && P.get('title') === '0');
/** a new game started from the title opens on the film */
export const titleLeadsToFilm = filmOn && !startsWithFilm;

// (task SB1, AV4-F02) their talk is typed while we watch: large enough to be the only thing in the frame, one sentence a row, each line in the hand of
// whoever types it. All of it is CSS on transform and opacity alone, so the browser keeps it moving beside a page that is held for seconds by the
// building of the city: over each row lies a black cover with the caret at its edge, and the cover steps on a letter at a time.
// If the city is not there when they have finished, Pim goes on: begins a line, takes it back, begins another. Nothing else says that we wait.
const PACE = {
  size: 'clamp(17px,min(5vh,3.2vw),58px)', key: .036, space: .02, stop: .55, first: .28,
  /** Pim's unsent lines: `after` s from the last letter of the talk (past the key of a film that does not have to wait); typed, left standing, taken back, a pause */
  after: 2.5, drafts: ['Gus', 'Does he know', 'What happens to the'], think: 1.3, stand: 1.5, back: .045, rest: 2.3,
  /** the film's clock stands this long (s) behind the page's while they type (FILM.lab counts the lines as they were, set at once) */
  behind: 2.6,
};
let frames = '', nth = 0;
// (every animation runs on for LONG s after its last change: one that ends while the page is held can be dropped by the browser's compositor, and a whole
// line went out of the picture so)
const LONG = 600, f3 = (x: number) => x.toFixed(3), pc = (x: number) => (x * 100).toFixed(5) + '%';
// (and every one begins with the first line, holding until its moment: one that waits out a delay is handed to the compositor only when it begins, so a
// line due while the page was held came seconds late, with the next one)
/** a row's cover: `at` s when each letter is there, as steps (times from the start of the lines) */
const steps = (marks: [number, number][]) => { const id = 'vl-type-' + nth++, len = marks[marks.length - 1][0] + LONG;
  frames += `@keyframes ${id}{0%{transform:translateX(${marks[0][1]}ch)}${marks.filter(([t]) => t > 0).map(([t, n]) => `${pc(t / len)}{transform:translateX(${n}ch)}`).join('')}100%{transform:translateX(${marks[marks.length - 1][1]}ch)}}`; return `${id} ${f3(len)}s steps(1,end) both`; };
/** seen only from `a` to `b` s (b: null for good); a cover is there from the start (`a` 0) */
const between = (a: number, b: number | null) => { const id = 'vl-type-' + nth++, len = (b ?? a) + LONG;
  frames += `@keyframes ${id}{0%{opacity:${a > 0 ? 0 : 1}}${a > 0 ? pc(a / len) + '{opacity:1}' : ''}${b === null ? '' : pc(b / len) + '{opacity:0}'}100%{opacity:${b === null ? 1 : 0}}}`; return `${id} ${f3(len)}s steps(1,end) both`; };
/** the uneven hand: when letter i of `s` is struck, from t */
const strike = (s: string, t: number) => { const m: [number, number][] = [[t, 0]]; for (let i = 0; i < s.length; i++) { const j = Math.sin(i * 12.9898 + s.length * 78.233) * 43758.5453; t += PACE.key * (.55 + .9 * (j - Math.floor(j))) + (s[i] === ' ' ? PACE.space : 0) + (s[i - 1] === ',' ? .12 : 0); m.push([t, i + 1]); } return m; };

const css = document.createElement('style');
const LEFT = '12.6em', TOP = '4.5em';   // (half the block)
css.textContent = `
#app.vl-film > :not(#world):not(.vl-film-layer):not(#loading){visibility:hidden!important}
#app.vl-film > #loading:not([data-held]){display:none}
#loading i{font-size:${PACE.size};left:calc(50% - ${LEFT})!important;top:calc(50% - ${TOP} + .2em)!important}
.vl-film-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.vl-film-black{position:absolute;inset:0;background:#000}
.vl-film-iris{position:absolute;inset:0;opacity:0}
.vl-film-text{position:absolute;left:calc(50% - ${LEFT});top:calc(50% - ${TOP});font:${L.font};font-size:${PACE.size};line-height:1.5;color:${L.ink};white-space:pre}
.vl-film-text p{margin:0 0 .5em;display:grid;grid-template-columns:3.7em auto}
.vl-film-text b{color:${L.name};font-weight:400;letter-spacing:.08em;opacity:0}
.vl-film-text s{text-decoration:none;grid-column:2;position:relative;display:block;width:max-content;padding-right:1.2ch;overflow:hidden;opacity:0}
.vl-film-text s.d{grid-row:1}
.vl-film-text u{position:absolute;inset:0;background:#000;text-decoration:none;will-change:transform}
.vl-film-text u::before{content:'';position:absolute;left:.08em;top:.2em;width:.52em;height:1.1em;background:${L.name}}
.vl-film-text u.end::before{animation:vl-lab-caret 1.1s steps(1,end) infinite}
.vl-film-glow{position:absolute;inset:0;opacity:0;background:radial-gradient(62% 78% at 44% 52%,rgba(150,176,190,.085),rgba(150,176,190,.03) 55%,transparent)}
.vl-film-glow.on{animation:vl-lab-glow 7.3s linear .2s infinite both}
@keyframes vl-lab-caret{0%{opacity:.85}55%,100%{opacity:.08}}
@keyframes vl-lab-glow{0%{opacity:0}9%{opacity:.9}31%{opacity:1}34%{opacity:.82}37%{opacity:1}68%{opacity:.88}71%{opacity:1}100%{opacity:.94}}
`;
document.head.appendChild(css);

const div = (c: string) => { const e = document.createElement('div'); e.className = c; return e; };
export const layer = div('vl-film-layer'), black = div('vl-film-black'), iris = div('vl-film-iris'), mist = div('vl-film-iris');
const text = div('vl-film-text');
{
  const plays: [HTMLElement, string][] = []; let t = L.lines[0].at, caret: { u: HTMLElement; s: HTMLElement } | null = null;
  const put = (p: HTMLElement, words: string, marks: [number, number][], draft = false) => { const s = document.createElement('s'), u = document.createElement('u'); s.textContent = words; s.appendChild(u); if (draft) s.className = 'd'; p.appendChild(s); plays.push([u, steps(marks)]); return { s, u }; };
  const line = (who: string, at: number) => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = who; p.appendChild(b); text.appendChild(p); plays.push([b, between(at, null)]); return p; };
  // the caret stands at the end of a row until the next one is begun: the row's room for it is then covered by nothing, so the cover itself goes
  const leave = (at: number) => { if (caret) plays.push([caret.u, plays.find(q => q[0] === caret!.u)![1] + ',' + between(0, at)]); };
  for (const ln of L.lines) { const p = line(ln.who, t); ln.text.split(/(?<=[.!?])\s+/).forEach((row, i) => { if (i) t += PACE.stop; leave(t); const m = strike(row, t + (i ? 0 : PACE.first)), r = put(p, row, m); plays.push([r.s, between(t, null)]); caret = r; t = m[m.length - 1][0]; }); t += PACE.stop; }
  t += PACE.after - PACE.stop; leave(t); const p = line('PIM', t);
  PACE.drafts.forEach((d, i) => { const m = strike(d, t + PACE.think), begun = t; t = m[m.length - 1][0] + PACE.stand; m.push([t, d.length]); for (let n = d.length - 1; n >= 0; n--) { t += PACE.back; m.push([t, n]); } t += PACE.rest;
    const last = i === PACE.drafts.length - 1, r = put(p, d, m, true); r.u.className = 'end'; plays.push([r.s, between(begun, last ? null : t)]); });
  css.textContent += frames + plays.map(([e, a], i) => { e.dataset.n = String(i); return ''; }).join('');
  const by = new Map<HTMLElement, string>(); for (const [e, a] of plays) by.set(e, a);
  css.textContent += [...by].map(([e, a]) => `.vl-film-text.on [data-n="${e.dataset.n}"]{animation:${a}}`).join('');
}
const glow = div('vl-film-glow');
layer.append(mist, iris, black, text, glow);
export const mount = () => { const app = document.getElementById('app'); if (!app) return false; app.insertBefore(layer, document.getElementById('loading')); return true; };

let startedAt = 0; const onStart: (() => void)[] = [];
export const lab = {
  /** the lines begin (once) */
  start() { if (startedAt) return; startedAt = performance.now(); text.classList.add('on'); glow.classList.add('on'); for (const f of onStart.splice(0)) f(); },
  /** when the lines begin (now, if they have) */
  began(f: () => void) { if (startedAt) f(); else onStart.push(f); },
  /** put the black and the lines up before the film has a city to play in (Start pressed while it is still being built) */
  ahead() { mount(); layer.style.display = ''; document.getElementById('app')?.classList.add('vl-film'); lab.start(); },
  get started() { return !!startedAt; },
  /** the film's clock when it begins to play: seconds since they began, by the wall, less what the typing takes over the old lines (may be under 0) */
  get t() { return startedAt ? (performance.now() - startedAt) / 1000 - PACE.behind : 0; },   // (task SB1: PACE.behind)
  /** the whole text's strength (1 while it stands) */
  fade(k: number) { text.style.opacity = String(k); if (k < 1) glow.style.display = 'none'; },
  gone() { text.style.display = glow.style.display = 'none'; },
};

if (startsWithFilm) { document.getElementById('app')?.classList.add('vl-film'); if (!mount()) addEventListener('DOMContentLoaded', mount); lab.start(); }
else layer.style.display = 'none';
