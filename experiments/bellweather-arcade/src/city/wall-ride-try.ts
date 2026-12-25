import * as T from 'three';
import { useClipFiles } from '../people/clip-library';
import { quality } from '../quality';
import { WALL_RIDE_TRY } from '../worlds/first-words-wall-ride';
import { buildWallRide, type WallRide } from './wall-ride';

// The wall ride's workbench (task LW1): `?wallride=1` (with `film=0`, the morning, every word his). It waits until the player has
// control, stands him at the edge of the walk past the seal, says a word for him (`&ride=kite`, or press R after saying your own)
// and lets him go. It reaches the game through the page's own handles; nothing in the ride depends on this file.
//   &ride=boat      what he says        &ride=none   wait: say something, then press R
//   window.__vlRide the ride, for a probe: .ride (the WallRide), .go(word), .stick({x, y} | null)

interface Page {
  __vlStory?: { tick(dt: number): void; readonly shot: unknown; readonly frozen: boolean };
  __vlDebug?: { zipRig: { root: T.Object3D; lookAt(w: T.Vector3 | null): void; feel(n: string | null): void }; scene: T.Scene; camera: T.PerspectiveCamera };
  __vlPlay?: { say(text: string): void; phase: string; world: { bodies: { obj: T.Object3D; props: Record<string, number>; radius: number; height: number; mode: string; id: number; home?: T.Vector3 }[] } };
  __vlLakeWall?: import('../kit/lake-wall').LakeWall; __vlZipV3?: { act(n: string | null, o?: object): void }; __vlRide?: unknown;
  __arcade?: { snapshot(): { reduced: boolean } };
}
const P = window as unknown as Page, wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function tryWallRide() {
  const q = new URLSearchParams(location.search);
  while (!(P.__vlStory && P.__vlDebug?.zipRig && P.__vlPlay && P.__vlLakeWall && P.__arcade && P.__vlPlay.phase === 'all' && !P.__vlStory.frozen && document.getElementById('loading')?.hidden)) await wait(200);
  await useClipFiles('acting', 'zipRide');
  const story = P.__vlStory!, dbg = P.__vlDebug!, play = P.__vlPlay!, zip = dbg.zipRig, keys = new Set<string>(); let ride: WallRide | null = null, forced: { x: number; y: number } | null = null, drag: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  const stick = () => {
    if (forced) return forced; { const h = (window as unknown as { __vlHands?: { stick(): { x: number; y: number } } }).__vlHands?.stick(); if (h && (h.x || h.y)) return h; } /* (task HN1) */ const k = (...n: string[]) => +n.some(c => keys.has(c));
    const x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown'); if (x || y) return { x, y };
    if (drag) { const r = 54, l = Math.hypot(drag.dx, drag.dy), g = l > r ? r / l : 1; return { x: drag.dx * g / r, y: -drag.dy * g / r }; } return { x: 0, y: 0 };
  };
  window.addEventListener('keydown', e => { keys.add(e.code); if (e.code === 'KeyR' && !ride?.active && !(e.target as Element | null)?.closest?.('input,textarea')) void go(null); }, true); window.addEventListener('keyup', e => keys.delete(e.code), true); window.addEventListener('blur', () => keys.clear());
  window.addEventListener('pointerdown', e => { if (ride?.active) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; }, true); window.addEventListener('pointermove', e => { if (drag?.id === e.pointerId) { drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; } }, true); for (const n of ['pointerup', 'pointercancel'] as const) window.addEventListener(n, () => { drag = null; }, true);
  // the story's own clock stands still while he rides, and its lens and hold are the ride's
  const proto = (k: 'shot' | 'frozen') => { let o: object | null = story; while (o) { const d = Object.getOwnPropertyDescriptor(o, k); if (d) return d; o = Object.getPrototypeOf(o); } return null; }, shot0 = proto('shot')!, frozen0 = proto('frozen')!, tick0 = story.tick.bind(story), on = () => !!ride?.active;
  Object.defineProperty(story, 'shot', { configurable: true, get: () => on() ? ride!.shot : shot0.get!.call(story) }); Object.defineProperty(story, 'frozen', { configurable: true, get: () => on() || frozen0.get!.call(story) });
  // (the words that stand round him while he plays are not part of the ride: hidden here; the wiring asks their owner for a quiet)
  // (the court's own play goes on behind and may move the thing after the ride has: it is put back before each picture)
  const at0 = new T.Vector3(), q0 = new T.Quaternion(); let kept: T.Object3D | null = null; const before = dbg.scene.onBeforeRender;
  dbg.scene.onBeforeRender = function (...a) { before.apply(this, a); if (on() && kept && !kept.position.equals(at0)) { kept.position.copy(at0); kept.quaternion.copy(q0); kept.updateMatrixWorld(true); } };
  const HUSH = /^(air-letters|cell-motes|fan-)/, hidden = new Map<T.Object3D, number>(); let sweep = 0;   // (off every layer: `visible` is written by their owners each frame)
  const hush = (yes: boolean) => { for (const c of document.querySelectorAll<HTMLElement>('canvas.air-letters,canvas.say-line')) c.style.opacity = yes ? '0' : ''; if (!yes) { for (const [h, m] of hidden) h.layers.mask = m; hidden.clear(); sweep = 0; return; } if (--sweep > 0) return; sweep = 5; dbg.scene.traverse(x => { if (HUSH.test(x.name)) x.traverse(c => { if (c.layers.mask) { hidden.set(c, c.layers.mask); c.layers.mask = 0; } }); }); };
  story.tick = dt => { if (on()) { ride!.tick(dt); if (kept) { at0.copy(kept.position); q0.copy(kept.quaternion); } hush(true); } else { if (hidden.size) hush(false); tick0(dt); } };
  const said: string[] = [];
  async function go(word: string | null) {
    if (on()) return false; const Z = zip.root, E = WALL_RIDE_TRY;
    if (word) { const n = Math.max(0, ...play.world.bodies.map(b => b.id)); play.say(word); for (let i = 0; i < 40 && !play.world.bodies.some(b => b.id > n); i++) await wait(100); await wait(6200); }   // (the play's own lens stands at a word being made for 5.8 s, and would carry the ride's first picture round him)
    const b = play.world.bodies.reduce<(typeof play.world.bodies)[number] | null>((a, c) => !a || c.id > a.id ? c : a, null); if (!b) return false; const mode0 = b.mode; b.mode = 'owned'; kept = b.obj;
    ride?.dispose(); ride = buildWallRide({ scene: dbg.scene, camera: dbg.camera, wall: P.__vlLakeWall!, zip: { root: Z, lookAt: w => zip.lookAt(w), feel: n => zip.feel(n), act: (n, o) => P.__vlZipV3?.act(n, o) }, input: stick, reduced: () => P.__arcade!.snapshot().reduced, low: quality().tier === 'low',
      ashore: { at: new T.Vector3(...E.ashore.at), yaw: E.ashore.yaw, aside: E.ashore.aside }, on: w => { said.push(w); }, onDown: () => { b.mode = mode0; b.home?.copy(b.obj.position); said.push('down'); } });
    const at = new T.Vector3(...E.from); Z.position.copy(at); (dbg as unknown as { renderer?: T.WebGLRenderer }).renderer && ((dbg as unknown as { renderer: T.WebGLRenderer }).renderer.debug.checkShaderErrors = true); return ride.begin({ obj: b.obj, props: b.props, radius: b.radius, height: b.height, word: word ?? undefined }, at, E.yaw);
  }
  P.__vlRide = { get ride() { return ride; }, go, stick(v: { x: number; y: number } | null) { forced = v; }, said, get fit() { return ride?.fit; }, get thing() { return kept; }, raycaster: (() => { const r = new T.Raycaster(); r.layers.mask = 0xffffffff; return r; })() };
  const w = q.get('ride') ?? 'red kite'; if (w !== 'none' && w !== 'wait') { await wait(600); void go(w); }
}
