import * as T from 'three';
import { FILM, LAB_END } from './worlds/first-words-film';
import { FIRST_RUN } from './worlds/first-words-run';
import { filmSound, type FilmSound } from './film/film-sound';

// (task FL1) The lab's last shot, after the Gate (docs/FIRST-LEVEL-BUILD.md rows 19 to 20): a monitor in a dim room; on it
// the ring of beads the player knows from the look inward, his own bright, the borrowed ones lit from outside, and two names
// beside it. Then Gus: "He's still learning. Once we ship him, that stops." Pim: "Don't tell him." In the lab's plain face,
// as in the film's first board. Data: worlds/first-words-film.ts LAB_END; the lines are the run's own (FIRST_RUN.end.lab).
//
// It is played in the game's renderer (its finish: bloom, grade, grain): a small closed room is put far above the city and
// the game's own world is hidden while the shot runs; the lens is held the way the opening film holds it (the sky's tick,
// `__vlMood.tick`, is wrapped). Starts with `?lab=1` or `window.__vlLab.play()`; `__vlLab.onDone` is called at its end.
// story.ts also puts its lab cut-ins on `window.__vlLab` (state, queue, flag, cue, play(id)): they are kept and passed through,
// so `__vlLab.play('<cut-in id>')` still plays a cut-in and `__vlLab.play()` plays this shot.

const W = window as unknown as Record<string, any>;
const P = new URLSearchParams(location.search);
type V3 = [number, number, number];
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// ── the text over the shot, and the black ──
const css = document.createElement('style');
css.textContent = `
#app.vl-lab > :not(#world):not(.vl-lab-layer):not(#loading){visibility:hidden!important}
.vl-lab-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;display:none}
.vl-lab-black{position:absolute;inset:0;background:#000}
.vl-lab-text{position:absolute;left:0;right:0;bottom:14%;display:flex;flex-direction:column;align-items:flex-start;gap:.45em;
  width:min(92vw,36em);margin:0 auto;font:${FILM.lab.font};font-size:clamp(19px,min(5vh,2.4vw),46px)/* (task SB1) read at once on a phone too; (task SB3) and on a large screen: was 3vh, at most 34px */;color:${FILM.lab.ink};letter-spacing:.01em;text-shadow:0 0 12px rgba(0,0,0,.9),0 0 3px rgba(0,0,0,.9)}
.vl-lab-text p{margin:0;opacity:0}
.vl-lab-text b{display:inline-block;width:3.6em;color:${FILM.lab.name};font-weight:400;letter-spacing:.08em}
`;
document.head.appendChild(css);
const layer = document.createElement('div'); layer.className = 'vl-lab-layer';
const black = document.createElement('div'); black.className = 'vl-lab-black';
const text = document.createElement('div'); text.className = 'vl-lab-text';
layer.append(black, text);
const mount = () => { const app = document.getElementById('app'); if (!app) return false; if (!layer.isConnected) app.insertBefore(layer, document.getElementById('loading')); return true; };

// ── the monitor's picture: the ring, its beads, the two names ──
type Words = { own: string[]; borrowed: string[] };
function words(): Words {
  const p = W.__vlPlay as { met?: string[]; borrowed?: [string, unknown][] } | undefined;
  const own = (p?.met ?? []).slice(-6), borrowed = (p?.borrowed ?? []).map(b => b[0]).filter(w => !own.includes(w)).slice(-6);
  return own.length + borrowed.length >= 6 ? { own, borrowed } : { own: LAB_END.own, borrowed: LAB_END.borrowed };
}
function screenPainter() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640; const c = cv.getContext('2d')!, S = LAB_END.screen;
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  let ws: Words = words();
  const order: { w: string; own: boolean }[] = [];
  const build = () => { order.length = 0; const n = Math.max(ws.own.length, ws.borrowed.length); for (let i = 0; i < n; i++) { if (ws.own[i]) order.push({ w: ws.own[i], own: true }); if (ws.borrowed[i]) order.push({ w: ws.borrowed[i], own: false }); } };
  build();
  // (task GT2) the Gate's question as each run's engine has it, in the ghosts the player knows from the water: Zip's next word is
  // many faint ones, none of them bright; the Warden's was one, and certain
  // Zip's six: what his own engine has read after "after", likeliest first, with its share as the bar; then words he has, which it has never read there: no bar
  let six: [string, number][] | null = null;
  const nextSix = () => { if (six) return six; const p = W.__vlPlay as { nextFor?: (said: string[], n: number) => { word: string; count: number }[] } | undefined, got = p?.nextFor?.(['after'], 6) ?? [], sum = got.reduce((a, g) => a + g.count, 0) || 1;
    six = got.slice(0, 6).map(g => [g.word, g.count / sum] as [string, number]); const w = words(); for (const x of [...w.own, ...w.borrowed]) if (six.length < 6 && !six.some(y => y[0] === x)) six.push([x, 0]); return six; };
  const other = (t: number) => {
    const word = /[?&]wardenword=1\b/.test(location.search) || (window as any).__gt2word; c.fillStyle = S.bg; c.fillRect(0, 0, 1024, 640); c.textBaseline = 'middle'; const mono = 'ui-monospace, Consolas, monospace';
    c.strokeStyle = S.grid; c.lineWidth = 2; c.beginPath(); c.moveTo(512, 70); c.lineTo(512, 570); c.stroke();
    ([['ZIP', 'run 15', nextSix().map(x => x[0])], ['WARDEN', 'run 14', [word ? 'nothing' : '']]] as [string, string, string[]][]).forEach(([nm, sub, next], i) => { const x = 256 + i * 512;
      c.textAlign = 'center'; c.fillStyle = i ? S.sub : S.name; c.font = '600 44px ' + mono; c.fillText(nm, x, 84); c.fillStyle = S.sub; c.font = '34px ' + mono; /* (task ST4, V7-42: 26) */ c.fillText(sub, x, 130);
      ['what', 'are', 'you', 'after'].forEach((w, k) => { const y = 196 + k * 44; c.save(); c.shadowColor = S.own; c.shadowBlur = 14; c.fillStyle = S.own; c.beginPath(); c.arc(x - 74, y, 9, 0, Math.PI * 2); c.fill(); c.restore(); c.textAlign = 'left'; c.fillStyle = S.name; c.font = '38px ' + mono; /* (task ST4: 32) */ c.fillText(w, x - 50, y); });
      next.forEach((w, k) => { const one = i === 1, a = one ? 1 : .5 /* (task ST4, V7-42: .2) */ + .3 * Math.max(0, Math.sin(t * .9 + k * 2.1)), gx = one ? x : x + (k % 2 ? 105 : -105), gy = one ? 460 : 418 + Math.floor(k / 2) * 52;
        c.save(); c.globalAlpha = a; c.shadowColor = one ? '#ffffff' : S.borrowed; c.shadowBlur = one ? 26 : 10; c.textAlign = 'center'; c.fillStyle = one ? '#f4f6fa' : S.borrowed; c.font = (one ? '600 50px ' : '42px ') + mono; if (w) c.fillText(w, gx, gy); c.restore();
        // how likely: six short bars, or one full one. A word withheld is a dark block on its line, as in a struck log
        const bw = one ? 340 : 170; c.save(); c.globalAlpha = .22; c.fillStyle = S.sub; c.fillRect(gx - bw / 2, gy + (one ? 40 : 21), bw, one ? 12 : 5); c.globalAlpha = one ? 1 : .75; c.fillStyle = one ? '#f4f6fa' : S.borrowed; c.fillRect(gx - bw / 2, gy + (one ? 40 : 21), bw * (one ? 1 : nextSix()[k][1]), one ? 12 : 5); if (!w) { c.globalAlpha = .3; c.fillStyle = S.sub; c.fillRect(gx - 170, gy - 34, 340, 62); c.globalAlpha = 1; c.fillStyle = '#04050a'; c.fillRect(gx - 118, gy - 25, 236, 44); } c.restore(); }); });
    tex.needsUpdate = true; };
  const paint = (t: number) => {
    if (!/[?&]labring=1\b/.test(location.search)) return other(t);
    c.fillStyle = S.bg; c.fillRect(0, 0, 1024, 640);
    // a faint grid, the screen's own
    c.strokeStyle = S.grid; c.lineWidth = 1; c.beginPath(); for (let x = 32; x < 1024; x += 32) { c.moveTo(x, 0); c.lineTo(x, 640); } for (let y = 32; y < 640; y += 32) { c.moveTo(0, y); c.lineTo(1024, y); } c.stroke();
    const cx = 360, cy = 320, R = 215;
    // the hoop
    c.save(); c.shadowColor = S.hoop; c.shadowBlur = 14; c.strokeStyle = S.hoop; c.globalAlpha = .75; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = .25; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, R * .62, 0, Math.PI * 2); c.stroke(); c.restore();
    // the beads: his own glow from inside; a borrowed one is lit from outside
    const n = order.length;
    order.forEach((b, i) => {
      const a = -Math.PI / 2 + i / n * Math.PI * 2 + t * .02, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, breathe = .85 + .15 * Math.sin(t * 1.3 + i * 1.7);
      c.save();
      if (b.own) {
        // his own: solid, lit from inside
        c.shadowColor = S.own; c.shadowBlur = 30 * breathe;
        const g = c.createRadialGradient(x - 5, y - 6, 2, x, y, 26); g.addColorStop(0, S.ownCore); g.addColorStop(.55, S.own); g.addColorStop(1, 'rgba(255,190,80,.4)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.fill();
      } else {
        // borrowed: hollow, a dashed ring of another colour, lit from outside, dimmer
        c.strokeStyle = S.borrowed; c.globalAlpha = .5 + .2 * breathe; c.lineWidth = 3.5; c.setLineDash([6, 5]); c.beginPath(); c.arc(x, y, 18, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]); c.globalAlpha = .25; c.fillStyle = S.borrowed; c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
      }
      c.restore();
      // its word, outside the ring
      const lx = cx + Math.cos(a) * (R + 58), ly = cy + Math.sin(a) * (R + 48);
      c.fillStyle = b.own ? S.name : S.sub; c.font = (b.own ? '600 ' : 'italic ') + '27px ui-monospace, Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.w, lx, ly);
    });
    // the two names, beside it
    LAB_END.names.forEach(([nm, sub], i) => {
      const y = 260 + i * 120;
      c.fillStyle = i === 0 ? S.name : S.sub; c.font = '600 40px ui-monospace, Consolas, monospace'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(nm, 700, y);
      c.fillStyle = S.sub; c.font = '24px ui-monospace, Consolas, monospace'; c.fillText(sub, 702, y + 34);
    });
    // a cursor, the only thing that moves on its own
    if (Math.floor(t * 1.6) % 2 === 0) { c.fillStyle = S.name; c.fillRect(784, 228, 16, 34); }
    tex.needsUpdate = true;
  };
  return { tex, paint, refresh() { six = null; /* (task GT2) */ ws = words(); build(); } };
}

// ── the room: dim, closed; a desk, the monitor, a keyboard, a mug, a dark second screen, a blind with night behind ──
function buildRoom(screen: T.Texture) {
  const root = new T.Group(); root.name = 'lab-room'; root.position.set(...LAB_END.at);
  const lam = (c: string, o: Partial<T.MeshLambertMaterialParameters> = {}) => new T.MeshLambertMaterial({ color: c, fog: false, ...o });
  const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); root.add(b); return b; };
  // walls, floor, ceiling
  const shell = new T.Mesh(new T.BoxGeometry(5, 2.8, 4.6), lam('#3a3a44', { side: T.BackSide })); shell.position.set(0, 1.4, .2); root.add(shell);
  // the desk
  const wood = lam('#2a211b'); box(2.2, .05, .9, wood, 0, .75, -1.15); box(.06, .75, .8, wood, -1.05, .375, -1.15); box(.06, .75, .8, wood, 1.05, .375, -1.15);
  // the monitor: a thin bezel, the screen, a stand
  const dark = lam('#111318'); box(1.02, .64, .04, dark, 0, 1.2, -1.34); box(.08, .38, .06, dark, 0, .96, -1.4); box(.36, .02, .22, dark, 0, .785, -1.38);
  const scr = new T.Mesh(new T.PlaneGeometry(.96, .6), new T.MeshBasicMaterial({ map: screen, fog: false, toneMapped: false, color: new T.Color(1.25, 1.25, 1.25) })); scr.position.set(0, 1.2, -1.317); root.add(scr);
  // a second screen, off, turned a little away; a keyboard with a few lit keys; a mug; papers
  const off = box(.8, .5, .03, lam('#0c0e12'), -.95, 1.12, -1.25); off.rotation.y = .45;
  box(.62, .02, .22, lam('#16181d'), .02, .787, -.82);
  const keyLit = new T.MeshBasicMaterial({ color: new T.Color('#7fb4c8').multiplyScalar(.5), fog: false });
  // (task ST4, V7-39) a whole keyboard: rows of keys, a space bar, four still lit; a mug one could drink from; printed sheets
  const key = lam('#3a4150'); for (let r = 0; r < 5; r++) { let x = -.275; const y = .802 - r * .001, z = -.9 + r * .04; if (r === 4) { for (const [w, at] of [[.06, -.245], [.06, -.175], [.25, -.005], [.06, .165], [.06, .235]]) box(w, .01, .032, key, at + .02, y, z); continue; }
    for (let k = 0; k < 14; k++) { const w = k === 13 ? .055 - r * .004 : k ? .034 : .03 + r * .006; box(w, .01, .032, (r === 1 && (k === 2 || k === 4)) || (r === 2 && k === 9) || (r === 3 && k === 5) ? keyLit : key, x + w / 2 + .01, y, z); x += w + .006; } }
  const clay = lam('#8a5b4a', { side: T.DoubleSide }), mug = new T.Mesh(new T.LatheGeometry([[0, 0], [.034, 0], [.04, .006], [.044, .05], [.045, .1], [.0435, .102], [.041, .1], [.039, .05], [.036, .01], [0, .01]].map(([x, y]) => new T.Vector2(x, y)), 36), clay); mug.position.set(.56, .775, -.97); root.add(mug);
  const ear = new T.Mesh(new T.TorusGeometry(.027, .0062, 10, 28, Math.PI * 1.1), clay); ear.position.set(.041, .052, .012); ear.rotation.set(0, -.3, -Math.PI * .55); mug.add(ear); const tea = new T.Mesh(new T.CircleGeometry(.041, 32), lam('#2a1510')); tea.rotation.x = -Math.PI / 2; tea.position.y = .078; mug.add(tea);
  const print = document.createElement('canvas'); print.width = 512; print.height = 720; { const p = print.getContext('2d')!, r = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); }; p.fillStyle = '#b4b0a6'; p.fillRect(0, 0, 512, 720); p.fillStyle = '#3c3f4a'; p.fillRect(48, 50, 190, 16);
    for (let i = 0; i < 24; i++) { if (i === 9 || i === 10) continue; let x = 48; const y = 100 + i * 24, end = i % 8 === 7 ? 220 : 455; for (let k = 0; x < end; k++) { const w = 16 + r(i * 9 + k) * 50; p.globalAlpha = .75; p.fillRect(x, y, Math.min(w, end - x), 7); x += w + 9; } } p.globalAlpha = 1; p.strokeStyle = '#a8432f'; p.lineWidth = 4; p.beginPath(); p.ellipse(150, 246, 86, 22, -.06, 0, Math.PI * 2); p.stroke(); }
  const printed = new T.CanvasTexture(print); printed.colorSpace = T.SRGBColorSpace; printed.anisotropy = 8; const sheet = lam('#ffffff', { map: printed }), blank = lam('#9a978f');
  for (const [x, y, z, turn] of [[-.56, .777, -.86, .2], [-.535, .7795, -.85, .11]]) { const p = new T.Mesh(new T.BoxGeometry(.21, .002, .297), [blank, blank, sheet, blank, blank, blank]); p.position.set(x, y, z); p.rotation.y = turn; root.add(p); }
  // the blind: thin bright slats of the night outside, on the wall to the left
  const slat = new T.MeshBasicMaterial({ color: new T.Color('#3d5a8a').multiplyScalar(.8), fog: false });
  for (let i = 0; i < 9; i++) box(.02, .025, 1.1, slat, -2.48, 1.1 + i * .11, -.4);
  // a chair back, a shape at the edge of the frame
  box(.5, .6, .05, lam('#15161a'), .95, 1.0, -.05).rotation.set(-.1, -.5, 0);
  // light: the screen's own, on the desk and the near walls; a little of the night; almost nothing else
  const glow = new T.PointLight('#bcd6ff', 3.2, 4.5, 1.4); glow.position.set(0, 1.2, -1.0); root.add(glow);
  // a little light behind the monitor, on the wall: its edge stands out against it
  const bias = new T.PointLight('#ffb978', 2.2, 2.6, 1.5); bias.position.set(0, 1.25, -1.75); root.add(bias);
  const warm = new T.PointLight('#ffcf8a', .5, 2.2, 2); warm.position.set(-.05, 1.2, -1.15); root.add(warm);
  const night = new T.DirectionalLight('#4f6a9a', .25); night.position.set(-3, 2, 0); night.target.position.set(0, 1, -1); root.add(night, night.target);
  root.add(new T.HemisphereLight('#2a3550', '#0c0c10', .35));
  return root;
}

// ── the shot ──
interface Game { scene: T.Scene; camera: T.PerspectiveCamera; mood: { tick(t: number, at: T.Vector3, c: T.Camera): unknown } | null }
let game: Game | null = null, room: T.Group | null = null, painter: ReturnType<typeof screenPainter> | null = null, sound: FilmSound | null = null;
let t = 0, lastE = -1, playing = false, onDone: (() => void) | null = null;
const hidden = new Map<T.Object3D, boolean>();
let fogWas: T.Scene['fog'] = null, bgWas: T.Scene['background'] = null, fovWas = 56;
const fired = new Set<string>(), lines: HTMLParagraphElement[] = [];
const lp = new T.Vector3(), ll = new T.Vector3(), base = new T.Vector3();
const INPUTS = ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'keydown', 'keyup', 'wheel', 'click'];
/** (task FS1, CR3c-02) stopped (the graphics were lost, and the page offers to open again): the player's touch is not this shot's to keep */
const stopped = () => !!document.querySelector('#app.is-paused, #loading[data-held]');
const hold = (e: Event) => { if (!playing || stopped()) return; e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };

function findGame(): Game | null {
  const d = W.__vlDebug, ld = document.getElementById('loading');
  if (!d?.scene || !d.camera || (ld && !ld.hidden)) return null;
  return { scene: d.scene, camera: d.camera, mood: W.__vlMood ?? null };
}

function frame(elapsed: number) {
  if (!playing || !game) { lastE = elapsed; return; }
  const dt = lastE < 0 ? 0 : Math.min(.25, Math.max(0, elapsed - lastE)); lastE = elapsed; t += dt;
  const g = game, cam = g.camera, L = LAB_END;
  // only the room: whatever the game put up this frame waits (each thing's own visibility is given back at the end)
  for (const ch of g.scene.children) if (ch !== room) { if (!hidden.has(ch)) hidden.set(ch, ch.visible); ch.visible = false; }
  painter?.paint(t);
  // the lens: a slow push in to the monitor
  const k = smooth(L.push[0], L.push[1], t), A = L.from, B = L.to;
  base.set(...L.at);
  lp.set(A.p[0] + (B.p[0] - A.p[0]) * k, A.p[1] + (B.p[1] - A.p[1]) * k, A.p[2] + (B.p[2] - A.p[2]) * k).add(base);
  ll.set(A.l[0] + (B.l[0] - A.l[0]) * k, A.l[1] + (B.l[1] - A.l[1]) * k, A.l[2] + (B.l[2] - A.l[2]) * k).add(base);
  cam.position.copy(lp); cam.up.set(0, 1, 0); cam.lookAt(ll);
  const f = A.fov + (B.fov - A.fov) * k; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); }
  cam.updateMatrixWorld();
  // the black: up from it, back to it
  black.style.opacity = String(Math.max(1 - smooth(L.open[0], L.open[1], t), smooth(L.out[0], L.out[1], t)));
  // the lines (the run's own), in the lab's plain face
  const said = FIRST_RUN.end.lab;
  L.lines.forEach((at, i) => { if (t >= at && !fired.has('l' + i) && said[i]) { fired.add('l' + i); const p = document.createElement('p'); p.innerHTML = `<b>${said[i][0].toUpperCase()}</b>${said[i][1]}`; text.appendChild(p); lines.push(p); } });
  lines.forEach((p, i) => { const kk = Math.min(1, Math.max(0, (t - L.lines[i]) / .35)); p.style.opacity = String(t < L.clear ? kk : Math.max(0, 1 - (t - L.clear) / .3)); });
  if (!fired.has('room')) { fired.add('room'); sound?.room(L.done); }
  if (t >= L.done) finish();
}

function hook(g: Game) {
  const m = g.mood as (Game['mood'] & { __fl1lab?: boolean }) | null;
  if (m && !m.__fl1lab) { const orig = m.tick.bind(m); m.tick = (e, at, c) => { frame(e); return orig(e, at, c); }; m.__fl1lab = true; }
  return !!m;
}

function play() {
  const g = findGame(); if (!g) { setTimeout(play, 150); return; }
  if (playing) return;
  game = g; mount(); layer.style.display = 'block'; document.getElementById('app')?.classList.add('vl-lab', 'cutscene');
  if (!hook(g)) console.warn('[lab] no sky tick to ride: the shot cannot hold the lens');
  if (!painter) painter = screenPainter(); else painter.refresh();
  if (!room) room = buildRoom(painter.tex);
  g.scene.add(room); room.visible = true;
  hidden.clear(); fogWas = g.scene.fog; bgWas = g.scene.background; g.scene.fog = null; g.scene.background = new T.Color('#000'); fovWas = g.camera.fov;
  sound = filmSound();
  t = 0; lastE = -1; fired.clear(); for (const p of lines) p.remove(); lines.length = 0; black.style.opacity = '1'; playing = true;
  for (const e of INPUTS) window.addEventListener(e, hold, { capture: true, passive: false });
}

function finish() {
  if (!playing) return; playing = false;
  for (const e of INPUTS) window.removeEventListener(e, hold, { capture: true });
  sound?.stop(.8);
  const g = game; if (g) {
    for (const [o, v] of hidden) o.visible = v; hidden.clear();
    g.scene.fog = fogWas; g.scene.background = bgWas; room?.removeFromParent();
    if (Math.abs(g.camera.fov - fovWas) > .01) { g.camera.fov = fovWas; g.camera.updateProjectionMatrix(); }
  }
  // the screen stays black: the level is over (the supervisor decides what follows)
  document.getElementById('app')?.classList.remove('vl-lab', 'cutscene');
  for (const p of lines) p.remove(); lines.length = 0; black.style.opacity = '1';
  onDone?.();
}

// ── on window: this shot, and story.ts's lab cut-ins kept and passed through ──
let legacy: Record<string, any> | null = null;
const api = {
  /** no id: this shot; an id: one of story.ts's lab cut-ins */
  play(id?: string) { if (typeof id === 'string' && legacy?.play) return legacy.play(id); play(); },
  get onDone() { return onDone; }, set onDone(f: (() => void) | null) { onDone = f; },
  get t() { return +t.toFixed(2); }, get playing() { return playing; },
  /** probes: jump to a time */
  seek(to: number) { t = to; },
  get state() { return legacy?.state; }, get queue() { return legacy?.queue; }, get flag() { return legacy?.flag; },
  cue(when: string) { return legacy?.cue?.(when); },
  /** story.ts's own object, as it set it */
  get legacy() { return legacy; },
};
Object.defineProperty(window, '__vlLab', { configurable: true, enumerable: true, get: () => api, set: v => { if (v !== api) legacy = v; } });
if (P.get('lab') === '1') { document.getElementById('app')?.classList.add('vl-lab'); setTimeout(play, 0); }
void (0 as unknown as V3);
