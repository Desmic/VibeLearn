import * as T from 'three';
import { FILM, type FilmKey } from './worlds/first-words-film';
import { buildLakeWall, type LakeWall } from './kit/lake-wall';
import { sampleTrack, type TrackKey } from './film/track';
import { filmSound, type FilmSound } from './film/film-sound';
import { buildFilmCast, type FilmCast } from './film/cast';
import { loadBakedClips } from './zip-rig';
import { ownFov } from './kit/own-lens';   // (task ST1)
import { preloadPeople } from './people/real-people';
import { lab, layer, black, iris, mist, mount } from './film/lab-first';

// The opening film (task FL1; docs/OPENING-STORYBOARD.md boards 1 to 5, docs/DIRECTING.md): played in the game's own
// renderer on the city level before the first word, handing over to the run (src/first-run.ts) at Zip's open mouth.
//   board 1  black; the lab's small room heard; Gus, Pim, Gus as plain text; a key pressed
//   board 2  a point of light opens into sky; up through the cloud sea at dawn; the city, and the lake bent up behind it
//   board 3  one flight through the city where saying makes (src/film/cast.ts acts it)
//   board 4  the man and his tower of glass flowers; the cheer moves on, he stays
//   board 5  the court pool: the arrival (task HA1: film/cast.ts); a child ties the scarf; the lens comes down behind him
// The film is its own director: it moves the lens itself (nothing else may while it runs), holds the player's input, and a tap
// after FILM.skipAfter s skips to the hand-over. Data: worlds/first-words-film.ts. Starts with `?film=1` (for now) or from
// `window.__vlFilm.play()`; `__vlFilm.onDone` is called once it has handed over.
//
// It reaches the game only through what the game already puts on `window` (it may not change the game's files):
//  - the lens: the sky's tick (`__vlMood.tick`, called by main.ts each frame after its camera and before its draw) is wrapped,
//    so the film's lens is set after the game's and before anything reads it (the sky dome, the cloud sea, the fades, the draw);
//  - the scene, camera and renderer from `__vlDebug`; Zip from `__vlDebug.zipRig`; people from `__vlPerson`; the run from `__vlRun`.

type V3 = [number, number, number];
interface Game {
  scene: T.Scene; camera: T.PerspectiveCamera; renderer: T.WebGLRenderer; zip: T.Object3D;
  mood: { tick(t: number, at: T.Vector3, c: T.Camera): unknown; force(n: string | null, k?: number): void; state: Record<string, unknown> } | null;
}
const W = window as unknown as Record<string, any>;
const P = new URLSearchParams(location.search);

// ── the layer over the world: black, the point of light's iris, the lab's text (film/lab-first.ts: up before the city is built) ──
const css = document.createElement('style');
css.textContent = `
/* Fade only the controls. Animating opacity on the run's transparent full-screen veil flashes white. */
.vl-film-in > :is(#pause,.stick-zone,.stick-base,.stick-knob,.say-line){animation:vl-film-in 1.6s ease-out both}
@keyframes vl-film-in{from{opacity:0}to{opacity:1}}
`;
document.head.appendChild(css);

// ── the film ──
type Shot = { id: string; from: number; keys: TrackKey[]; anchored: { i: number; at: string; off: T.Vector3; p?: boolean }[] };
let game: Game | null = null, sound: FilmSound | null = null, wall: LakeWall | null = null, cast: FilmCast | null = null;
let t = 0, lastE = -1, playing = false, handed = false, shots: Shot[] = [], fired = new Set<string>(), lastShot = '', ownWall = false;
const lens = { p: new T.Vector3(), l: new T.Vector3(), fov: 56, roll: 0 }, gameFov = { v: 56 };
const wallHaze = new T.Color(), gameQ = new T.Quaternion(), gameP = new T.Vector3();
/** (task FZ1) board 1 stands on its last line until the game draws steadily: what the first pictures of the city still send to the
 *  card (seconds of it) is sent behind the black, not under the flight. Then the key. `least` even frames in a row, or `most` s */
const HOLD = { at: FILM.lab.key - .05, ms: 60, least: 12, most: 12 };
let steady = 0, playedAt = 0, frameAt = 0, ready = false;
// (task FS1, FS1-R15) the sky that opens out of a wait: the gathered light has filled the frame with cream already, and the mist, thinning only from
// FILM.sky.mist[0], held it blank for a second more. After a wait it thins from here (s of the film), as the iris passes the frame's edges, and from above:
// the cloud's own part of the frame, below, keeps the film's time (its near edge is not to be seen sooner: FS1-R11)
export const AFTER_WAIT = { mist: 8.5 }; let waited = false;
const isReady = () => { const now = performance.now(), gap = now - frameAt; frameAt = now; steady = gap < HOLD.ms ? steady + 1 : 0;
  return (steady >= HOLD.least && !!cast?.linked) || now - playedAt > HOLD.most * 1000; };
const doneFns: (() => void)[] = [];
let onDone: (() => void) | null = null;
/** (task FS1, CR3c-01, 02) the game is stopped under the film (the graphics were lost, and the page offers to open again): the player's touch is not
 *  the film's to keep, and the film does not begin */
const stopped = () => !!document.querySelector('#app.is-paused, #loading[data-held]');
const holdInput = (e: Event) => {
  if (!playing || stopped()) return;   // (task FS1)
  e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault();
  if ((e.type === 'pointerdown' || e.type === 'keydown') && t > FILM.skipAfter) skip();
};
const INPUTS = ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'keydown', 'keyup', 'wheel', 'click'];

const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const once = (id: string, at: number, fn: () => void) => { if (t >= at && !fired.has(id)) { fired.add(id); fn(); } };

function buildShots() {
  shots = (FILM.shots as { id: string; from: number; keys: FilmKey[] }[]).map(s => {
    const anchored: Shot['anchored'] = [];
    const keys = s.keys.map((k, i) => {
      const l = Array.isArray(k.l) ? new T.Vector3(...k.l) : new T.Vector3();
      if (!Array.isArray(k.l)) anchored.push({ i, at: k.l.at, off: new T.Vector3(...(k.l.off ?? [0, 0, 0])) });
      // (FL2) the lens itself may ride an actor too (his eyes' close-up)
      const p = Array.isArray(k.p) ? new T.Vector3(...k.p) : new T.Vector3();
      if (!Array.isArray(k.p)) anchored.push({ i, at: k.p.at, off: new T.Vector3(...(k.p.off ?? [0, 0, 0])), p: true });
      return { t: k.t, p, l, fov: k.fov ?? 56, roll: k.roll ?? 0 };
    });
    return { id: s.id, from: s.from, keys, anchored };
  });
}
const shotAt = (tt: number) => { let s: Shot | null = null; for (const x of shots) if (x.from <= tt) s = x; return s; };

/** the film's frame: called from inside the sky's tick, after the game has placed its own lens */
function frame(elapsed: number) {
  if (!playing || !game) { lastE = elapsed; return; }
  const dt = lastE < 0 ? 0 : Math.min(.25, Math.max(0, elapsed - lastE)); lastE = elapsed; t += dt;
  if (!ready && t > HOLD.at) {
    ready = isReady();
    // (task FS1, F16) the load outlasted their talk: the key is pressed and the light is gathering (film/lab-first.ts). It has its first breath, and the
    // sky opens out of it
    const w = lab.waited; if (ready && w > 0) { if (w < 3) ready = false; else { waited = true; /* (FS1-R15) */ t = FILM.sky.open[0] - .02; for (const id of ['clear', 'gone', 'key']) fired.add(id); sound?.roomEnd(1.3); /* (FS1-R3: it opens with the light) */ } }
    if (!ready) t = HOLD.at;
  } else frameAt = performance.now();
  const g = game, cam = g.camera, L = FILM.lab;
  // board 1: the room, the lines (they run by themselves: film/lab-first.ts), the key
  once('clear', L.clear, () => sound?.roomEnd(.25));
  if (t >= L.clear && !fired.has('gone')) { const k = 1 - (t - L.clear) / .12; if (k > 0) lab.fade(k); else { lab.gone(); fired.add('gone'); } }
  once('key', L.key, () => sound?.key());
  // (FL2) a warm-up under the black (renderer.compile from the rise's lenses, then a small off-screen draw of them) was tried
  // for the 100 ms frame at 9.74 s: it did not move it (compile 0.5 s; the off-screen draw stalled 20 s) and is gone
  // board 2: the point of light opens into sky
  const [o0, o1] = FILM.sky.open, ir = smooth(o0, o1, t);
  black.style.opacity = t < o0 ? '1' : '0';
  if (t >= o0 - .05 && ir < 1) {
    const r = 2 + ir * ir * 140;   // (% of the frame's half-diagonal)
    iris.style.opacity = '1'; iris.style.background = `radial-gradient(circle at 50% 44%, rgba(0,0,0,0) ${(r * .55).toFixed(2)}%, rgba(255,250,236,${(.85 * (1 - ir)).toFixed(3)}) ${(r * .62).toFixed(2)}%, #000 ${(r * .9 + 1).toFixed(2)}%)`;
  } else iris.style.opacity = '0';
  // inside the cloud: bright mist, thinning as the lens breaks the surface
  const [m0, m1] = FILM.sky.mist, mk = 1 - smooth(m0, m1, t), up = waited ? 1 - smooth(AFTER_WAIT.mist, m1, t) : mk;   // (task FS1, FS1-R15: up)
  if (t >= o0 - .05 && mk > 0) { mist.style.opacity = '1'; mist.style.background = waited ? `linear-gradient(rgba(${FILM.sky.mistColor},${up.toFixed(3)}) 40%,rgba(${FILM.sky.mistColor},${mk.toFixed(3)}) 72%)` : `rgba(${FILM.sky.mistColor},${mk.toFixed(3)})`; }   // (task FS1, FS1-R15)
  else mist.style.opacity = '0';
  once('sky', o0, () => { if (lab.waited > 0) lab.open(); /* (task FS1) */ sound?.sky(14); });
  once('air', 19, () => sound?.air(15));
  // dawn: the morning leaned warm, back by the end of the flight
  const D = FILM.sky.dawn, A = t >= 40 ? cast?.light(t) : null;   // (task HA1: the day goes out of the place for the arrival, and comes back)
  if (g.mood && A) g.mood.force(A.k > 0 ? A.mood : null, A.k); else if (g.mood) g.mood.force(t < D.until ? D.mood : null, D.k * (1 - smooth(o1 + 4, D.until, t)));
  // the lake wall in the sky's light
  if (wall && ownWall) { const st = g.mood?.state as { mid?: T.Color; horizon?: T.Color; sunColor?: T.Color } | undefined; if (st?.mid && st.horizon) wallHaze.copy(st.mid).lerp(st.horizon, .35); wall.tick(elapsed, { sunColor: st?.sunColor, haze: st?.mid ? wallHaze : undefined }); }
  // the cast (boards 3 to 5)
  cast?.tick(t, dt);
  // the lens
  const s = shotAt(t);
  gameP.copy(cam.position); gameQ.copy(cam.quaternion); gameFov.v = ownFov(cam);   // (task ST1, W1226-JB1-15) never read back from the camera: from the second frame on that was the film's own
  if (s) {
    for (const a of s.anchored) { const at = cast?.anchor(a.at); if (at) (a.p ? s.keys[a.i].p : s.keys[a.i].l).copy(at).add(a.off); }
    sampleTrack(s.keys, t, lens);
    // (FL2) at each cut: no face twice in the shot's frame (cast.faces, from its first and last lens)
    if (s.id !== lastShot) { lastShot = s.id; const ends = [s.keys[0], s.keys[s.keys.length - 1]].map(k => ({ p: k.p.clone(), l: k.l.clone(), fov: k.fov }));
      const r = cast?.faces(ends, cam.aspect); if (r) console.log('[film] faces', s.id, JSON.stringify(r)); }
    cam.position.copy(lens.p); cam.up.set(0, 1, 0); cam.lookAt(lens.l); if (lens.roll) cam.rotateZ(lens.roll);
    if (Math.abs(cam.fov - lens.fov) > .01) { cam.fov = lens.fov; cam.updateProjectionMatrix(); }
  }
  // the hand-over: the lens comes down behind his shoulder into the game's own, and the film is the game
  const H = cast?.handover;
  if (H && t >= H.at) {
    // The water and the walk face opposite ways. Cut on control instead of travelling through his head.
    const k = t >= H.at + H.secs ? 1 : 0;
    cam.position.lerpVectors(lens.p, gameP, k); cam.quaternion.copy(cam.quaternion).slerp(gameQ, k);
    const f = lens.fov + (gameFov.v - lens.fov) * k; if (Math.abs(cam.fov - f) > .01) { cam.fov = f; cam.updateProjectionMatrix(); }
    if (k >= 1) finish();
  }
  cam.updateMatrixWorld(); cast?.aim(cam);
  if (!handed) solid();
}

/** the game also fades people and things that stand between its own lens and Zip (occluders.ts, run before the film's lens
 *  is set): in the film nothing fades; whoever stands in the shot is in it */
//  (its fades run in main.ts render(), after the film's lens: every fader is marked a shot's subject while the film runs)
type Fader = { root: T.Object3D };
const subjects = new Set<T.Object3D>();
function solid() {
  const list = W.__vlDebug?.faders as Fader[] | null | undefined; if (!list) return;
  for (const f of list) if (!f.root.userData.shotSubject) { f.root.userData.shotSubject = true; subjects.add(f.root); }
}
function unsolid() { for (const r of subjects) delete r.userData.shotSubject; subjects.clear(); }

// The same post-camera slot frames an object in play. The film always takes precedence.
function hook(mood: Game['mood']) {
  const m = mood as (Game['mood'] & { __fl1?: boolean }) | null;
  if (m && !m.__fl1) { const orig = m.tick.bind(m); m.tick = (e, at, c) => {
    if (playing) frame(e);
    else if (W.__vlPlay?.frameMaking?.()) c.updateMatrixWorld();
    const turned = orig(e, at, c); if (playing && game && t >= 40) game.renderer.toneMappingExposure *= cast?.light(t).stop ?? 1;   // (task HA1: the sky sets the lens's stop each frame, so the film's own goes on after it)
    return turned;
  }; m.__fl1 = true; return true; }
  return !!m;
}

function findGame(): Game | null {
  const d = W.__vlDebug, story = W.__vlStory, ld = document.getElementById('loading');
  if (!d?.scene || !d.camera || !d.renderer || !story || (ld && !ld.hidden)) return null;
  const zip = d.zipRig?.root as T.Object3D | undefined; if (!zip) return null;
  return { scene: d.scene, camera: d.camera, renderer: d.renderer, zip, mood: W.__vlMood ?? null };
}

// the people's clips (the same file the game loads; the browser has it) for the film's real old man
let clips: T.AnimationClip[] | null = null, clipsAsked = false;
let early: FilmSound | null = null;
const roomNow = () => { early ??= filmSound(); early.lab(lab.score); };   // (the room is heard until the key: roomEnd; task FS1, CR3c-04, F16: and their typing, and the light)
function play() {
  if (!layer.isConnected) mount();
  layer.style.display = '';
  document.getElementById('app')?.classList.add('vl-film');
  // (after a title) the lines first, then the building of the cast, which holds the page
  if (!lab.started) { lab.start(); setTimeout(play, 60); return; }
  const g = findGame(); if (!g) { setTimeout(play, 150); return; }
  if (playing) return;
  if (!clipsAsked) { clipsAsked = true; preloadPeople(['elder']); loadBakedClips('/characters/zip-ual-clips.json').then(c => { clips = c; }, () => { clips = []; }); }
  if (!clips) { setTimeout(play, 100); return; }
  // (task FS1, CR3c-01) a stopped game draws nothing, so the film would stand on its first frame and keep every key. Lost graphics are waited for; a
  // pause nobody can see any more (its card is hidden here) is let go
  if (stopped()) { if (!document.querySelector('#loading[data-held]')) document.getElementById('resume')?.click(); setTimeout(play, 100); return; }
  game = g; if (!layer.isConnected) mount(); layer.style.display = ''; document.getElementById('app')?.classList.add('vl-film', 'cutscene');
  if (!hook(g.mood)) { console.warn('[film] no sky tick to ride: the film cannot hold the lens'); }
  sound = early ?? filmSound(); buildShots();
  // (task OA1) the level's own wall of water when the level has one (src/city/court-place.ts), so board 2 shows the wall the
  // player then stands beside; the film's own only where the level has none
  // (FL2) the level ticks its own wall (court-place.ts, before each draw): the film ticks only a wall it built itself
  if (!wall) { ownWall = !W.__vlLakeWall; wall = W.__vlLakeWall ?? buildLakeWall(g.scene, FILM.lakeWall); W.__vlLakeWall = wall; }
  cast = buildFilmCast(g, sound, clips);
  t = Math.min(lab.t, HOLD.at); lastE = -1; fired = new Set(); handed = false; playing = true; lastShot = ''; ready = false; waited = false; /* (task FS1) */ steady = 0; playedAt = frameAt = performance.now();
  for (const e of INPUTS) window.addEventListener(e, holdInput, { capture: true, passive: false });
  (document.activeElement as HTMLElement | null)?.blur?.();
}

/** to the hand-over now (the film's tap) */
function skip() {
  if (!playing || handed) return;
  const H = cast?.handover; if (!H) { finish(); return; }
  if (t < H.at - .1) { t = H.at - .1; cast?.jump(t); lastShot = ''; lab.gone(); ready = true; black.style.opacity = '0'; iris.style.opacity = '0'; mist.style.opacity = '0'; for (const id of ['clear', 'gone', 'key', 'sky', 'air']) fired.add(id); sound?.stop(.3); }
}

function finish() {
  if (handed) return; handed = true; playing = false;
  for (const e of INPUTS) window.removeEventListener(e, holdInput, { capture: true });
  game?.mood?.force(null); sound?.stop(1.2); cast?.end(); unsolid();
  // (FL2) the play's own things (the stick, the pause, the word line) come up softly as the lens settles, not in one pop
  const app = document.getElementById('app'); app?.classList.remove('vl-film', 'cutscene'); app?.classList.add('vl-film-in'); setTimeout(() => app?.classList.remove('vl-film-in'), 1800);
  layer.style.display = 'none';
  const cam = game?.camera; if (cam && Math.abs(cam.fov - gameFov.v) > .01) { cam.fov = gameFov.v; cam.updateProjectionMatrix(); }
  for (const f of doneFns.splice(0)) f(); onDone?.();
}

const api = {
  play, skip, attachPlayCamera: () => hook(W.__vlMood),
  get onDone() { return onDone; }, set onDone(f: (() => void) | null) { onDone = f; },
  /** where the film is (for probes) */
  get t() { return +t.toFixed(2); }, get playing() { return playing; }, get handed() { return handed; },
  get board() { return t < FILM.lab.light ? 1 : t < 18 ? 2 : (cast?.board(t) ?? 0); },
  /** probes: jump to a time (the cast puts itself there; the lens follows on the next frame) */
  seek(to: number) { t = to; cast?.jump(to); lastShot = ''; if (to > FILM.lab.light) { for (const id of ['clear', 'gone', 'key', 'sky', ...(to > 19.5 ? ['air'] : [])]) fired.add(id); lab.gone(); ready = true; sound?.roomEnd(.1); } },
  get lakeWall() { return wall; },
  /** probes: the cast's people and anchors */
  who() { return cast?.who() ?? null; },
};
W.__vlFilm = api;
lab.began(roomNow);   // (the room is heard with the first line, whoever starts it)
lab.lift(() => early?.roomEnd(1.1));   // (task FS1, FS1-R1: after Continue no film comes to end the light's voice)
if (P.get('film') === '1') setTimeout(play, 0);
void ({} as V3);
