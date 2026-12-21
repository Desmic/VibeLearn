import * as T from 'three';
import { glowTexture } from './letter-creature';

// Pieces gathered by being there (task AG1; docs/THE-WHOLE-GAME.md 2.10): what a player can set in a row is not only
// words. Two more kinds come to the speaker from the world, by what the player does in it:
//   a picture of a thing  stand by the thing and look at it (the camera on it, the speaker near and still) for `look`
//                         seconds; a small light lifts off it and goes to the speaker's chest.
//   a captured moment     be near while something happens (`live()`), and hold: the game's own picture at that instant,
//                         rendered once into a small target (the piece IS the screenshot), kept by the piece.
// Gathering is never asked for, counted or rewarded: a piece is simply the speaker's from then on (`pieces`).
// Game-agnostic: the sources, their words and what a moment adds come in as data; the caller gives the renderer.

export type PieceKind = 'word' | 'picture' | 'moment';
export interface Piece {
  id: string; kind: PieceKind; word: string;
  /** what a moment adds to the thing a row makes (a motion, properties): data, carried through */
  adds?: { motion?: string; props?: Record<string, number> };
  /** the picture (a picture's or a moment's capture), null for a word */
  tex: T.Texture | null;
  /** when it was gathered (s on the kit's clock) */
  at: number;
}
export interface PictureSource { id: string; word: string; at: () => T.Vector3 | null; near: number; look?: number; fov?: number }
export interface MomentSource { id: string; word: string; at: () => T.Vector3 | null; near: number; live: () => boolean; grace?: number; fov?: number; adds?: Piece['adds'] }

export function gatherPieces(o: {
  parent: T.Object3D; camera: T.PerspectiveCamera; scene: () => T.Scene | null; renderer: () => T.WebGLRenderer | null;
  zip: () => T.Vector3; chest: () => T.Vector3; pictures: PictureSource[]; moments: MomentSource[];
  /** the capture's size in pixels (the piece's picture) */
  size?: [number, number];
  /** a piece has come to him (the caller may play a sound, a line) */
  onGain?: (p: Piece, from: T.Vector3) => void;
}) {
  const root = new T.Group(); root.name = 'gather-pieces'; o.parent.add(root);
  const [W, H] = o.size ?? [192, 192];
  const pieces: Piece[] = [], have = new Set<string>();
  const looked = new Map<string, number>(), liveT = new Map<string, number>();
  let clock = 0, lastCost = 0; const costs: number[] = [];
  const camDir = new T.Vector3(), toIt = new T.Vector3(), snapCam = new T.PerspectiveCamera(36, W / H, .05, 4000);
  // the light that goes from the thing to his chest
  const flights: { s: T.Sprite; from: T.Vector3; t: number; p: Piece }[] = [];
  const lightOf = (col: string) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: new T.Color(col).multiplyScalar(1.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.scale.setScalar(.45); s.renderOrder = 36; root.add(s); return s; };

  /** the game's picture at this instant, from where the eye is, aimed at `aim`: rendered once into its own small target */
  // (a linear half-float target, as the game's own scene target; an sRGB one cost 358 ms on its first use)
  const rtOf = () => new T.WebGLRenderTarget(W, H, { samples: 4, type: T.HalfFloatType });
  const aimCam = (aim: T.Vector3, fov: number) => {
    snapCam.position.copy(o.camera.position); snapCam.fov = fov; snapCam.aspect = W / H; snapCam.near = o.camera.near; snapCam.far = o.camera.far;
    snapCam.layers.mask = o.camera.layers.mask; snapCam.lookAt(aim); snapCam.updateProjectionMatrix(); snapCam.updateMatrixWorld();
  };
  // a capture can still meet a program never built for its view (one took 2.5 s): while he looks or a moment comes near, the
  // programs for that view are built in the background first (compileAsync), and the capture waits for them (at most 3 s)
  const warm = new Map<string, 'pending' | 'ok'>(), warmAt = new Map<string, number>(); let warmRT: T.WebGLRenderTarget | null = null;
  function prewarm(id: string, aim: T.Vector3, fov: number) {
    if (warm.has(id)) return; const r = o.renderer(), sc = o.scene(); if (!r || !sc) return;
    warm.set(id, 'pending'); warmAt.set(id, clock); warmRT ??= rtOf(); aimCam(aim, fov);
    const was = r.getRenderTarget(), vis = root.visible; root.visible = false; r.setRenderTarget(warmRT);
    let p: Promise<unknown>; try { p = r.compileAsync(sc, snapCam); } catch { p = Promise.resolve(); }
    r.setRenderTarget(was); root.visible = vis;
    p.then(() => warm.set(id, 'ok'), () => warm.set(id, 'ok'));
  }
  const ready = (id: string) => warm.get(id) === 'ok' || clock - (warmAt.get(id) ?? clock) > 3;
  function snap(aim: T.Vector3, fov: number): T.Texture | null {
    const r = o.renderer(), sc = o.scene(); if (!r || !sc) return null;
    const t0 = performance.now();
    const rt = rtOf(); aimCam(aim, fov);
    const was = r.getRenderTarget(), vis = root.visible; root.visible = false;
    r.setRenderTarget(rt); r.clear(); r.render(sc, snapCam); r.setRenderTarget(was); root.visible = vis;
    lastCost = performance.now() - t0; costs.push(+lastCost.toFixed(1));
    return rt.texture;
  }
  function gain(p: Piece, from: T.Vector3, col: string) {
    pieces.push(p); have.add(p.id);
    flights.push({ s: lightOf(col), from: from.clone(), t: 0, p });
  }

  const api = {
    root, pieces,
    /** the main-thread milliseconds of the last capture */
    get lastCost() { return lastCost; },
    /** every capture's main-thread milliseconds */
    get costs() { return costs.slice(); },
    /** a moment that a hold now would capture (the nearest live one), or null */
    holdable: null as MomentSource | null,
    /** 0..1: how near a moment is to being holdable (the ring brightens by it) */
    holdK: 0,
    has: (id: string) => have.has(id),
    /** add a piece the caller made (a word) */
    add(p: Omit<Piece, 'at'>) { if (have.has(p.id)) return; pieces.push({ ...p, at: clock }); have.add(p.id); },
    /** hold now: capture the holdable moment (returns it), or null when nothing can be held */
    capture(): Piece | null {
      const m = api.holdable; if (!m || !ready(m.id)) return null;
      const at = m.at(); if (!at) return null;
      const p: Piece = { id: m.id, kind: 'moment', word: m.word, adds: m.adds, tex: snap(at, m.fov ?? 34), at: clock };
      gain(p, at, '#ffe0f0'); liveT.delete(m.id); return p;
    },
    /** `still`: the speaker is standing (not walking); `busy`: a scene or the wheel holds the view (nothing is gathered) */
    tick(dt: number, still: boolean, busy = false) {
      clock += dt;
      const z = o.zip();
      o.camera.getWorldDirection(camDir);
      // pictures: near, the eye on it, a moment held
      if (!busy) for (const s of o.pictures) {
        if (have.has(s.id)) continue;
        const at = s.at(); if (!at) continue;
        const near = Math.hypot(at.x - z.x, at.z - z.z) < s.near;
        toIt.copy(at).sub(o.camera.position); const dist = toIt.length(); toIt.normalize();
        const on = near && still && camDir.dot(toIt) > Math.cos(.3) && dist < s.near + 9;
        const k = on ? (looked.get(s.id) ?? 0) + dt : Math.max(0, (looked.get(s.id) ?? 0) - dt * 2);
        looked.set(s.id, k);
        if (k > .15) prewarm(s.id, at, s.fov ?? 30);
        if (k >= (s.look ?? 1) && ready(s.id)) { looked.delete(s.id); gain({ id: s.id, kind: 'picture', word: s.word, tex: snap(at, s.fov ?? 30), at: clock }, at, '#fff2c0'); }
      }
      // moments: live near him, held a little after (`grace`)
      let best: MomentSource | null = null, bd = 1e9, k = 0;
      if (!busy) for (const m of o.moments) {
        if (have.has(m.id)) continue;   // a moment is his once; the next hold opens the wheel
        const at = m.at(); if (!at) continue;
        const d = Math.hypot(at.x - z.x, at.z - z.z);
        if (d < m.near && m.live()) liveT.set(m.id, clock);
        const since = clock - (liveT.get(m.id) ?? -99), held = since <= (m.grace ?? 1.2) && d < m.near;
        if (held && d < bd) { bd = d; best = m; }
        if (d < m.near * 1.6 && since < 4) k = Math.max(k, held ? 1 : .35);
        if (d < m.near * 1.6) prewarm(m.id, at, m.fov ?? 34);
      }
      api.holdable = best; api.holdK += (k - api.holdK) * Math.min(1, dt * 6);
      // the lights going to his chest
      for (const f of [...flights]) {
        f.t += dt; const u = Math.min(1, f.t / 1.1), e = u * u * (3 - 2 * u), to = o.chest();
        f.s.position.copy(f.from).lerp(to, e); f.s.position.y += Math.sin(u * Math.PI) * .7;
        f.s.scale.setScalar(.45 * (1 + Math.sin(u * Math.PI) * .6) * (1 - .6 * u * u));
        if (u >= 1) { f.s.removeFromParent(); (f.s.material as T.Material).dispose(); flights.splice(flights.indexOf(f), 1); o.onGain?.(f.p, to.clone()); }
      }
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
export type GatherPieces = ReturnType<typeof gatherPieces>;
