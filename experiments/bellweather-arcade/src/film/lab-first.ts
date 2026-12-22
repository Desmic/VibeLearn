import { FILM } from '../worlds/first-words-film';

// (task FZ1, AV4-F01) Board 1 of the opening film, the lab: black, and their lines as plain text. Nothing in it needs the city,
// so it does not wait for the city: this module is among the first things the game's script runs, it puts the lines up, src/first-paint.ts
// lets the browser paint them, and only then the rest of the script goes on (building the place holds the page for seconds at a time;
// the lines come in by CSS animations, which the browser runs beside it). The last line stands with a caret under it until the
// film can go on without a stutter; then the key is pressed (src/opening-film.ts). Data: worlds/first-words-film.ts FILM.lab.
// index.html holds the same black and the same caret for the moment before any script has arrived.

const P = new URLSearchParams(location.search), L = FILM.lab;
/** the page opens on the film (no title before it) */
const filmOn = P.get('level') === 'city' && P.get('film') !== '0' && !P.get('run') && !P.get('beat') && P.get('play') !== 'old';
export const startsWithFilm = P.get('film') === '1' || (filmOn && P.get('title') === '0');
/** a new game started from the title opens on the film */
export const titleLeadsToFilm = filmOn && !startsWithFilm;

const css = document.createElement('style');
css.textContent = `
#app.vl-film > :not(#world):not(.vl-film-layer):not(#loading){visibility:hidden!important}
#app.vl-film > #loading:not([data-held]){display:none}
.vl-film-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.vl-film-black{position:absolute;inset:0;background:#000}
.vl-film-iris{position:absolute;inset:0;opacity:0}
.vl-film-text{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;gap:.5em;
  width:min(78vw,max(620px,39em));margin:0 auto;font:${L.font};color:${L.ink};letter-spacing:.01em}
.vl-film-text p{margin:0;opacity:0}
.vl-film-text.on p{animation:vl-lab-line .35s linear var(--at) both}
.vl-film-text b{display:inline-block;width:3.6em;color:${L.name};font-weight:400;letter-spacing:.08em}
.vl-film-text i{position:absolute;left:0;top:calc(100% + .5em);width:.55em;height:1.1em;background:${L.name};opacity:0}
.vl-film-text.on i{animation:vl-lab-caret 1.1s steps(1,end) ${L.lines[L.lines.length - 1].at + 1.4}s infinite}
@keyframes vl-lab-line{from{opacity:0}to{opacity:1}}
@keyframes vl-lab-caret{0%{opacity:.8}55%,100%{opacity:0}}
`;
document.head.appendChild(css);

const div = (c: string) => { const e = document.createElement('div'); e.className = c; return e; };
export const layer = div('vl-film-layer'), black = div('vl-film-black'), iris = div('vl-film-iris'), mist = div('vl-film-iris');
const text = div('vl-film-text');
for (const ln of L.lines) { const p = document.createElement('p'); p.style.setProperty('--at', ln.at + 's'); p.innerHTML = `<b>${ln.who}</b>${ln.text}`; text.appendChild(p); }
text.appendChild(document.createElement('i'));
layer.append(mist, iris, black, text);
export const mount = () => { const app = document.getElementById('app'); if (!app) return false; app.insertBefore(layer, document.getElementById('loading')); return true; };

let startedAt = 0; const onStart: (() => void)[] = [];
export const lab = {
  /** the lines begin (once) */
  start() { if (startedAt) return; startedAt = performance.now(); text.classList.add('on'); for (const f of onStart.splice(0)) f(); },
  /** when the lines begin (now, if they have) */
  began(f: () => void) { if (startedAt) f(); else onStart.push(f); },
  /** put the black and the lines up before the film has a city to play in (Start pressed while it is still being built) */
  ahead() { mount(); layer.style.display = ''; document.getElementById('app')?.classList.add('vl-film'); lab.start(); },
  get started() { return !!startedAt; },
  /** seconds since they began, by the wall */
  get t() { return startedAt ? (performance.now() - startedAt) / 1000 : 0; },
  /** the whole text's strength (1 while it stands) */
  fade(k: number) { text.style.opacity = String(k); },
  gone() { text.style.display = 'none'; },
};

if (startsWithFilm) { document.getElementById('app')?.classList.add('vl-film'); if (!mount()) addEventListener('DOMContentLoaded', mount); lab.start(); }
else layer.style.display = 'none';
