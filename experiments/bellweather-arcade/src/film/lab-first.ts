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
  after: 2.5, drafts: ['Gus', 'Does he know', 'What happens to the'], think: 1.1, stand: 1.4, back: .045, rest: 1.5,   // (task FS1: a little closer together)
  /** the film's clock stands this long (s) behind the page's while they type (FILM.lab counts the lines as they were, set at once) */
  behind: 2.6,
};
// (task FS1, F16) After the third question he has taken back there was only the caret, for as long as the load took (15 s of an empty prompt, which a
// first-time player reads as a game that has stopped). Now he gives up asking and presses the key: the lab goes dark, the letters of what they said come
// loose and are drawn to one far point of light, and from all round other light goes on arriving there. It breathes, and it grows as the place is
// built (each stage of the real load, and a little by itself). When the city can be shown the iris of board 2 opens out of that very point. All of it is
// transform and opacity from the first line's moment, as the typing is, so a page that is held does not stop it.
const WAIT = { rest: 1.2, /** a breath of the light, s */ breath: 5.2, motes: 44, x: 50, y: 44 /* % of the frame: where the iris opens (src/opening-film.ts) */ };   // (task FS1)
/** what is typed and when (for the sound): s from the first line, whose hand, what key */
const strikes: { t: number; who: string; key: 'letter' | 'space' | 'back' }[] = [];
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
/** (task FS1) opacity, or any other property, through these points: [s from the start, value], evenly between them, then for good */
const ramp = (points: [number, string][], prop = 'opacity', ease = 'linear') => { const id = 'vl-type-' + nth++, len = points[points.length - 1][0] + LONG;
  frames += `@keyframes ${id}{0%{${prop}:${points[0][1]}}${points.filter(([t]) => t > 0).map(([t, v]) => `${pc(t / len)}{${prop}:${v}}`).join('')}100%{${prop}:${points[points.length - 1][1]}}}`; return `${id} ${f3(len)}s ${ease} both`; };
/** the uneven hand: when letter i of `s` is struck, from t */
const strike = (s: string, t: number) => { const m: [number, number][] = [[t, 0]]; for (let i = 0; i < s.length; i++) { const j = Math.sin(i * 12.9898 + s.length * 78.233) * 43758.5453; t += PACE.key * (.55 + .9 * (j - Math.floor(j))) + (s[i] === ' ' ? PACE.space : 0) + (s[i - 1] === ',' ? .12 : 0); m.push([t, i + 1]); } return m; };

const css = document.createElement('style');
const LEFT = '14.3em', TOP = '4.5em';   // (half the block; task FS1, FS1-R10: half the longest line with its name, 12.6 leaned it to the right; index.html's `#loading i` says the same)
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
let waitAt = 0;   // (task FS1) when the key is pressed, if the city is still not there
{
  const plays: [HTMLElement, string][] = []; let t = L.lines[0].at, caret: { u: HTMLElement; s: HTMLElement } | null = null;
  const put = (p: HTMLElement, words: string, marks: [number, number][], draft = false) => { const s = document.createElement('s'), u = document.createElement('u'); s.textContent = words; s.appendChild(u); if (draft) s.className = 'd'; p.appendChild(s); plays.push([u, steps(marks)]); return { s, u }; };
  const line = (who: string, at: number) => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = who; p.appendChild(b); text.appendChild(p); plays.push([b, between(at, null)]); return p; };
  // the caret stands at the end of a row until the next one is begun: the row's room for it is then covered by nothing, so the cover itself goes
  const leave = (at: number) => { if (caret) plays.push([caret.u, plays.find(q => q[0] === caret!.u)![1] + ',' + between(0, at)]); };
  for (const ln of L.lines) { const p = line(ln.who, t); ln.text.split(/(?<=[.!?])\s+/).forEach((row, i) => { if (i) t += PACE.stop; leave(t); const m = strike(row, t + (i ? 0 : PACE.first)), r = put(p, row, m); [...row].forEach((c, k) => strikes.push({ t: m[k + 1][0], who: ln.who, key: c === ' ' ? 'space' : 'letter' }));   /* (task FS1) */ plays.push([r.s, between(t, null)]); caret = r; t = m[m.length - 1][0]; }); t += PACE.stop; }
  t += PACE.after - PACE.stop; leave(t); const p = line('PIM', t);
  PACE.drafts.forEach((d, i) => { const m = strike(d, t + PACE.think), begun = t; [...d].forEach((c, k) => strikes.push({ t: m[k + 1][0], who: 'PIM', key: c === ' ' ? 'space' : 'letter' })); /* (task FS1) */ t = m[m.length - 1][0] + PACE.stand; m.push([t, d.length]); strikes.push({ t, who: 'PIM', key: 'back' }); for (let n = d.length - 1; n >= 0; n--) { t += PACE.back; m.push([t, n]); } waitAt = t + WAIT.rest; /* (task FS1) */ t += PACE.rest;
    const last = i === PACE.drafts.length - 1, r = put(p, d, m, true); r.u.className = 'end'; plays.push([r.s, between(begun, last ? null : t)]); });
  css.textContent += frames + plays.map(([e, a], i) => { e.dataset.n = String(i); return ''; }).join('');
  const by = new Map<HTMLElement, string>(); for (const [e, a] of plays) by.set(e, a);
  css.textContent += [...by].map(([e, a]) => `.vl-film-text.on [data-n="${e.dataset.n}"]{animation:${a}}`).join('');
}
const framesSaid = frames.length;   // (task FS1)
const glow = div('vl-film-glow');
// (task FS1, F16) the light that gathers while the city is built
const wait = div('vl-wait'), dark = div('vl-wait-dark'), field = div('vl-wait-field'), grow = div('vl-wait-grow'), loose = div('vl-wait-loose');
{
  const A = waitAt, B = WAIT.breath, rnd = (i: number) => { const s = Math.sin(i * 91.7 + 13.1) * 47453.5453; return s - Math.floor(s); }, motes = div('vl-wait-motes');
  for (let i = 0; i < WAIT.motes; i++) { const arm = document.createElement('i'), m = document.createElement('b'), secs = 4.6 + 5.4 * rnd(i), far = 58 + 46 * rnd(i + 40), size = .52 + .7 * rnd(i + 80) ** 2, u = (n: number) => `calc(var(--u)*${n.toFixed(2)})`;   // (task FS1, FS1-R5: --u)
    arm.style.transform = `rotate(${(i * 137.508 % 360).toFixed(1)}deg)`; const tone = ['255,243,214', '255,216,140', '255,243,214', '150,226,240', '255,176,160'][i % 5];
    // (a grain of light with a little of its way still behind it)
    m.style.cssText = `width:${u(size * 5)};height:${u(size)};margin:${u(-size / 2)} 0;--far:${u(far)};background:radial-gradient(circle at ${u(size / 2)} 50%,rgb(${tone}) ${u(size * .32)},transparent ${u(size * .5)}),linear-gradient(90deg,rgba(${tone},.5),transparent) 0 50%/100% 34% no-repeat`;
    m.dataset.a = `vl-wait-in ${f3(secs)}s cubic-bezier(.5,0,.8,.55) ${f3(-secs * rnd(i + 120))}s infinite both`; arm.append(m); motes.append(arm); }
  const slow = div('vl-wait-slow'), breathe = div('vl-wait-breathe'); breathe.append(div('vl-wait-wide'), div('vl-wait-halo'), div('vl-wait-point')); slow.append(breathe); grow.append(slow);
  // (what is coming has colour before it has a shape: the lake, the blossom, the morning)
  const hues = div('vl-wait-hues'); for (const c of ['64,178,196', '236,140,152', '246,190,110']) { const h = document.createElement('i'); h.style.background = `radial-gradient(closest-side,rgba(${c},.4),rgba(${c},.16) 45%,transparent)`; hues.append(h); }
  field.append(hues, motes, grow); wait.append(dark, loose, field);
  css.textContent += `
.vl-wait{--u:max(1vh,6.4px);position:absolute;inset:0;opacity:0;font:${L.font};font-size:${PACE.size};line-height:1.5}
.vl-wait.on{opacity:1}
.vl-wait-dark{position:absolute;inset:0;background:#000;opacity:0}
.vl-wait-field{position:absolute;left:${WAIT.x}%;top:${WAIT.y}%;width:0;height:0;opacity:0}
.vl-wait-field div{position:absolute;left:0;top:0;width:0;height:0}
.vl-wait-motes i{position:absolute;left:0;top:0;width:0;height:0}
.vl-wait-motes b{position:absolute;left:0;top:0;transform-origin:0 50%;opacity:0;will-change:transform,opacity}
.vl-wait-hues i{position:absolute;width:calc(var(--u)*84);height:calc(var(--u)*84);margin:calc(var(--u)*-42)}
.vl-wait-hues i:nth-child(1){transform:translate(calc(var(--u)*24),calc(var(--u)*7))}
.vl-wait-hues i:nth-child(2){transform:translate(calc(var(--u)*-22),calc(var(--u)*-12))}
.vl-wait-hues i:nth-child(3){transform:translate(calc(var(--u)*-3),calc(var(--u)*20)) scale(.8)}
.vl-wait-grow{transition:transform 7s cubic-bezier(.2,.5,.2,1),opacity .7s ease-in}
.vl-wait-field .vl-wait-point{width:calc(var(--u)*2.2);height:calc(var(--u)*2.2);margin:calc(var(--u)*-1.1);border-radius:50%;background:radial-gradient(closest-side,#fffdf4 12%,rgba(255,251,240,.86) 34%,rgba(255,247,226,.42) 62%,rgba(255,244,214,.12) 84%,rgba(255,244,214,0))}   /* (task FS1, FS1-R16: no rim) */
.vl-wait-field .vl-wait-halo{width:calc(var(--u)*30);height:calc(var(--u)*30);margin:calc(var(--u)*-15);background:radial-gradient(closest-side,rgba(255,243,214,.85),rgba(255,228,172,.34) 24%,rgba(255,214,160,.1) 58%,transparent)}
.vl-wait-field .vl-wait-wide{width:calc(var(--u)*120);height:calc(var(--u)*120);margin:calc(var(--u)*-60);background:radial-gradient(closest-side,rgba(255,214,166,.2),rgba(226,196,186,.08) 42%,rgba(140,196,206,.03) 70%,transparent)}
.vl-wait-loose span{position:absolute;color:${L.ink};opacity:0;will-change:transform,opacity}
.vl-wait.open .vl-wait-dark,.vl-wait.open .vl-wait-loose{display:none}
.vl-wait.open .vl-wait-motes{scale:4.2;opacity:0;transition:scale 1.5s cubic-bezier(.5,0,.9,.6),opacity .7s ease-in .8s}
.vl-wait.open .vl-wait-point{opacity:0;transition:opacity .4s ease-in .15s}   /* (task FS1, FS1-R17: gone into the glow before the sky's own disc is round it) */
.vl-wait.open .vl-wait-hues{scale:3;transition:scale 2.4s cubic-bezier(.4,0,.8,.7)}
.vl-wait.open .vl-wait-hues i{opacity:0;transition:opacity 1.6s ease-in-out .8s}
@keyframes vl-wait-in{0%{transform:translateX(var(--far));opacity:0}22%{opacity:.75}86%{opacity:1}100%{transform:translateX(calc(var(--u)*.6)) scale(.5);opacity:0}}
@keyframes vl-wait-breathe{from,to{transform:scale(.86)}50%{transform:scale(1.14)}}
@keyframes vl-wait-dim{from,to{opacity:.74}50%{opacity:1}}   /* (task FS1, FS1-R16: only the glow dims; the point in it is as bright at the end of a breath) */
@keyframes vl-wait-turn{to{transform:rotate(360deg)}}
.vl-wait.on .vl-wait-dark{animation:${ramp([[A + .15, '0'], [A + 1, '1']])};animation-delay:var(--vl-from,0s)}
.vl-wait.on .vl-wait-field{animation:${ramp([[A + .7, '0'], [A + 2.6, '1']])};animation-delay:var(--vl-from,0s)}
.vl-wait.on .vl-wait-slow{animation:${ramp([[A + .7, 'scale(.35)'], [A + 4, 'scale(.7)'], [A + 14, 'scale(1.15)'], [A + 32, 'scale(1.65)'], [A + 150, 'scale(2.1)']], 'transform')};animation-delay:var(--vl-from,0s)}
.vl-wait.on .vl-wait-hues{animation:${ramp([[A + 1.2, '0'], [A + 5, '.5'], [A + 16, '1']])},vl-wait-turn 95s linear reverse infinite;animation-delay:var(--vl-from,0s),0s}
.vl-wait.on .vl-wait-breathe{animation:vl-wait-breathe ${B}s ease-in-out ${f3((A + 1) % B - B)}s infinite both}
.vl-wait.on .vl-wait-halo,.vl-wait.on .vl-wait-wide{animation:vl-wait-dim ${B}s ease-in-out ${f3((A + 1) % B - B)}s infinite both}   /* (task FS1, FS1-R16) */
.vl-wait.on .vl-wait-motes{animation:vl-wait-turn 140s linear infinite}
@media (prefers-reduced-motion:reduce){.vl-wait-motes,.vl-wait-loose{display:none}}
`;
  css.textContent += frames.slice(framesSaid);   // (the lines' own are in already)
}
/** the letters of what they said, from where they stand to the point (measured once, as the lines begin). (task FS1, FS1-R4) all of them, their names and
 *  the stops too, each in the ink it was written in: they take the lines' place in one step, before any has moved, so nothing is seen to be missing */
function loosen() {
  const em = parseFloat(getComputedStyle(text).fontSize) || 20, box = layer.getBoundingClientRect(); if (!box.width) return;
  const at: { c: string; x: number; y: number; h: number; ink: string }[] = [], range = document.createRange();
  for (const s of text.querySelectorAll<HTMLElement>('s:not(.d),b')) { const n = s.firstChild; if (!(n instanceof Text)) continue; for (let i = 0; i < n.length; i++) { const c = n.data[i]; if (c === ' ') continue; range.setStart(n, i); range.setEnd(n, i + 1); const r = range.getBoundingClientRect(); at.push({ c, x: (r.x - box.x - box.width / 2) / em, y: (r.y - box.y - box.height / 2) / em, h: r.height / em, ink: s.tagName === 'B' ? L.name : L.ink }); } }
  const from = nth, said = frames.length; let rules = `.vl-film-text.on p{animation:${between(0, waitAt + .1)}}`;
  for (const [k, q] of at.entries()) { const e = document.createElement('span'), go = waitAt + .25 + ((k * .618) % 1) * 2.6, secs = 1.9 + ((k * .37) % 1) * 1.6, id = 'vl-type-' + nth++, len = go + secs + LONG, p = (t: number) => pc(t / len);
    e.textContent = q.c; e.style.color = q.ink; e.style.left = `calc(50% + ${q.x.toFixed(3)}em)`; e.style.top = `calc(50% + ${q.y.toFixed(3)}em)`; e.style.lineHeight = q.h.toFixed(3); const dx = `calc(${(-q.x - .27).toFixed(3)}em + ${WAIT.x - 50}vw)`, dy = `calc(${(-q.y - q.h / 2).toFixed(3)}em + ${WAIT.y - 50}vh)`;
    frames += `@keyframes ${id}{0%{opacity:0;transform:none}${p(waitAt + .0999)}{opacity:0;transform:none}${p(waitAt + .1)}{opacity:1;transform:none}${p(go)}{opacity:1;transform:none;animation-timing-function:cubic-bezier(.55,0,.75,.5)}${p(go + secs * .82)}{opacity:.9}${p(go + secs)},100%{opacity:0;transform:translate(${dx},${dy}) scale(.18)}}`;
    rules += `[data-w="${k + from}"]{animation:${id} ${f3(len)}s linear both}`; e.dataset.w = String(k + from); loose.append(e); }
  const st = document.createElement('style'); st.textContent = frames.slice(said) + rules; document.head.appendChild(st);
}
/** it grows a step at each stage of the real load */
const STAGES = ['vl:assets in', 'vl:world built', 'vl:shaders compiled', 'vl:linked', 'vl:first frame'];
let stageT = 0; const stage = () => { const n = STAGES.filter(s => performance.getEntriesByName(s).length).length; grow.style.transform = `scale(${(1 + .13 * n).toFixed(2)})`; };
layer.append(mist, iris, black, text, glow, wait);
export const mount = () => { const app = document.getElementById('app'); if (!app) return false; app.insertBefore(layer, document.getElementById('loading')); return true; };

let startedAt = 0, lit = false, burning = false; const onStart: (() => void)[] = [], onLift: (() => void)[] = [];   // (task FS1: onLift)
const burn = () => { burning = true; for (const m of wait.querySelectorAll<HTMLElement>('.vl-wait-motes b')) m.style.animation = m.dataset.a!; wait.classList.add('on'); stage(); stageT = window.setInterval(stage, 400); };   // (task FS1)
export const lab = {
  /** the lines begin (once) */
  start() { if (startedAt) return; startedAt = performance.now(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) loosen(); text.classList.add('on'); glow.classList.add('on'); burn(); /* (task FS1) */ for (const f of onStart.splice(0)) f(); },
  /** when the lines begin (now, if they have) */
  began(f: () => void) { if (startedAt) f(); else onStart.push(f); },
  /** put the black and the lines up before the film has a city to play in (Start pressed while it is still being built) */
  ahead() { mount(); layer.style.display = ''; document.getElementById('app')?.classList.add('vl-film'); lab.start(); },
  get started() { return !!startedAt; },
  /** (task FS1, F16) the light alone, on black: a saved game goes on, and its city is still being built */
  light() { if (startedAt) return; lit = true; startedAt = performance.now() - waitAt * 1000; mount(); layer.style.display = ''; black.style.opacity = '1'; text.style.display = 'none'; document.getElementById('app')?.classList.add('vl-film'); wait.style.setProperty('--vl-from', `${f3(-waitAt)}s`); burn(); for (const f of onStart.splice(0)) f(); },
  /** (task FS1) the saved game is there: the dark lifts off it, the light last. (FS1-R13) `begin` sets the saved game going: at the last moment, so that it does
   *  not run on behind the dark; at once where there is no dark */
  lifted(begin?: () => void) { const stood = !lit && !!begin && titleLeadsToFilm; if (stood) lab.light();   // (task JB1, W1226-JB1-14) Continue pressed when the city stands already: there was no dark, and the court showed bare while its smoke was still being made
    if (!lit) { begin?.(); return; } lit = false;
    // (FS1-R6) the place's first frames after the saved beat is set up are slow, and the dark went off it in one jump: it begins to lift when three in a row have come in time
    // (FS1-R13: with `begin`, once before it for the city's own slow frames, and then for the slow ones that it brings, eight frames at the most)
    const calm = (ms: number, most: number, then: () => void, more = () => false /* (task JB1) */) => { const t0 = performance.now(); let was = t0, quick = -1, n = 0; const look = () => { const now = performance.now(); quick = now - was < 70 ? quick + 1 : 0; was = now; if ((quick < 3 && now - t0 < ms && ++n < most) || (more() && now - t0 < 1500)) requestAnimationFrame(look); else then(); }; requestAnimationFrame(look); };
    // (task JB1, W1226-JB1-14) what the saved game brings (the smoke over the city beyond) is kept undrawn until its programs have linked: the dark waits for that too, 1.5 s at the most
    const held = () => { const s = (window as any).__vlGate?.stats; return !!s && (s.heldNow > 0 || s.queue > 0); };
    const go = begin ? () => { begin(); calm(2500, 8, () => lab.lifting(), held); } : () => lab.lifting(); if (stood) go(); /* (task JB1: a city that stands already has no slow first frames to wait for) */ else calm(2500, 1e9, go); },   // (task FS1)
  lifting() {
    // (task JB1, CONTINUE-3) a thumb set down to walk as the dark begins to lift is his push, not a turn of the view: the stick takes touches from here, and is seen when the rest of the interface is
    const stick = document.querySelector<HTMLElement>('#app > .stick-zone'); if (stick) { stick.style.setProperty('visibility', 'visible', 'important'); stick.style.opacity = '0'; setTimeout(() => { stick.style.removeProperty('visibility'); stick.style.opacity = ''; }, 710); }
    setTimeout(() => document.getElementById('app')?.classList.remove('vl-film'), 700);   /* (FS1-D4: the place's own words stood on the dark before the place did) */ black.style.transition = 'opacity 1.1s'; black.style.opacity = '0'; lab.open(); for (const f of onLift) f(); /* (FS1-R1) */ setTimeout(() => { black.style.transition = ''; layer.style.display = 'none'; lab.gone(); }, 2500); },
  /** (task FS1, FS1-R1) when the saved game's light is let go (no film follows to end its sound) */
  lift(f: () => void) { onLift.push(f); },
  /** (task FS1) what is typed and when, when the key follows if nothing has come, and the light's breath (s from the first line): for the sound */
  score: { strikes, waitAt, breath: WAIT.breath, get since() { return (performance.now() - startedAt) / 1000; }, get talk() { return !lit; } },
  /** (task FS1) for how long the light has been gathering (s; under 0: they are still typing) */
  get waited() { return burning ? (performance.now() - startedAt) / 1000 - waitAt : -1e9; },
  /** (task FS1) the iris opens out of the light: it swells and is gone into it */
  //  (FS1-R3) the light that was gathered is what opens: it swells ahead of the iris and stays until the iris has passed it, its grains are thrown outward with it,
  //  and its colours go on into the cloud, last of all
  open() { clearInterval(stageT); burning = false; text.style.display = glow.style.display = 'none'; wait.classList.add('open'); grow.style.transition = 'transform 1.5s cubic-bezier(.5,0,.9,.6),opacity .8s ease-in .8s'; grow.style.transform = 'scale(5.5)'; grow.style.opacity = '0'; setTimeout(() => { wait.style.display = 'none'; }, 2600); },
  /** the film's clock when it begins to play: seconds since they began, by the wall, less what the typing takes over the old lines (may be under 0) */
  get t() { return startedAt ? (performance.now() - startedAt) / 1000 - PACE.behind : 0; },   // (task SB1: PACE.behind)
  /** the whole text's strength (1 while it stands) */
  fade(k: number) { text.style.opacity = String(k); if (k < 1) glow.style.display = 'none'; },
  gone() { text.style.display = glow.style.display = 'none'; burning = false; clearInterval(stageT); wait.style.display = 'none'; /* (task FS1) */ },
};

if (startsWithFilm) { document.getElementById('app')?.classList.add('vl-film'); if (!mount()) addEventListener('DOMContentLoaded', mount); lab.start(); }
else layer.style.display = 'none';
