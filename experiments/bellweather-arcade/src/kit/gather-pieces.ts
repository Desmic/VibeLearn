import * as T from 'three';
import { glowTexture } from './letter-creature';

// Pieces gathered by being there (task AG1; docs/THE-WHOLE-GAME.md 2.10): what a player can set in a row is not only
// words. Two more kinds come to the speaker from the world, by what the player does in it:
//   a picture of a thing  stand by the thing and look at it (it is near the middle of the view, or in view with the speaker
//                         facing it; the speaker near and still) for `look` seconds. The thing answers first: a glint on it when
//                         it is nearly looked at, which gathers while it is; a small light lifts off it and goes to the speaker's chest.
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
export interface PictureSource { id: string; word: string; at: () => T.Vector3 | null; near: number; look?: number; fov?: number; /** (task TS2) its picture is taken from no further off than this (m), on the same line */ close?: number; /** (task TS2) or from this place, measured from the thing (m), whatever line he looks along: for a thing that is only plain from one side */ from?: [number, number, number] }
export interface MomentSource { id: string; word: string; at: () => T.Vector3 | null; near: number; live: () => boolean; grace?: number; fov?: number; adds?: Piece['adds'] }

export function gatherPieces(o: {
  parent: T.Object3D; camera: T.PerspectiveCamera; scene: () => T.Scene | null; renderer: () => T.WebGLRenderer | null;
  zip: () => T.Vector3; chest: () => T.Vector3;
  /** (task TS2) told as a capture begins (true) and ends (false): what the game thins out for its own lens is whole in the picture */
  capture?: (on: boolean) => void;
  /** the way the speaker faces (a unit on the ground): with it, facing a thing in view is looking at it */
  facing?: () => T.Vector3;
  pictures: PictureSource[]; moments: MomentSource[];
  /** the capture's size in pixels (the piece's picture) */
  size?: [number, number];
  /** a piece has come to him (the caller may play a sound, a line) */
  onGain?: (p: Piece, from: T.Vector3) => void;
}) {
  const root = new T.Group(); root.name = 'gather-pieces'; o.parent.add(root);
  const [W, H] = o.size ?? [192, 192];
  const pieces: Piece[] = [], have = new Set<string>();
  const looked = new Map<string, number>(), liveT = new Map<string, number>();
  let clock = 0, lastCost = 0; const costs: number[] = [], built: string[] = [];
  const camDir = new T.Vector3(), toIt = new T.Vector3(), pr = new T.Vector3(), snapCam = new T.PerspectiveCamera(36, W / H, .05, 4000);
  // the light that goes from the thing to his chest
  const flights: { s: T.Sprite; m: T.Mesh | null; from: T.Vector3; t: number; p: Piece }[] = [];
  // (task TS2) and in the light the picture itself, so it is plain which thing was taken in (a picture: a tall rhombus; a moment: round)
  const carried = (p: Piece, col: string) => { if (!p.tex) return null; const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
      uniforms: { map: { value: p.tex }, col: { value: new T.Color(col) }, n: { value: p.kind === 'moment' ? 2 : 1.08 }, a: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D map; uniform vec3 col; uniform float n, a; varying vec2 vUv; void main(){ vec2 q = abs(vUv * 2. - 1.); if (n < 1.5) q *= vec2(1.12, .9); float d = pow(pow(q.x, n) + pow(q.y, n), 1. / n), e = fwidth(d) * 1.5;
        vec3 c = mix(texture2D(map, (vUv - .5) * 1.2 + .5).rgb, col * 1.5, smoothstep(.8 - e, .8 + e, d)); gl_FragColor = vec4(c, a * (1. - smoothstep(.9 - e, .9 + e, d))); }` }));
    m.renderOrder = 190; m.frustumCulled = false; m.scale.setScalar(.001); root.add(m); return m; };   // (over the late-drawn things behind it, under the wheel)
  const lightOf = (col: string) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: new T.Color(col).multiplyScalar(1.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.scale.setScalar(.45); s.renderOrder = 36; root.add(s); return s; };

  // the glint on a thing nearly looked at: a small light on it that comes and goes, and gathers to a point as the look is held
  const glint = lightOf('#fff2c0'); glint.visible = false; let glintK = 0, glintId = '';
  /** how plainly the thing at `at` is looked at: 1 and over it is (more: nearer the middle), under 1 it is nearly, 0 not at all */
  function lookOf(at: T.Vector3, near: number, z: T.Vector3) {
    const dx = at.x - z.x, dz = at.z - z.z, d = Math.hypot(dx, dz); if (d > near * 1.35) return 0;
    toIt.copy(at).sub(o.camera.position); if (camDir.dot(toIt) <= .2) return 0;
    pr.copy(at).project(o.camera); const ax = Math.abs(pr.x), ay = Math.abs(pr.y); if (ax > .92 || ay > .95) return 0;
    const f = o.facing?.(), faced = f ? (f.x * dx + f.z * dz) / (d || 1) : -1, mid = 1 - Math.min(1, Math.hypot(ax, ay * .6));
    const on = d < near && ((ax < .42 && ay < .8) || (ax < .8 && faced > .8));
    return on ? 1 + mid : .3 + .5 * mid;
  }

  /** the game's picture at this instant, from where the eye is, aimed at `aim`: rendered once into its own small target */
  // (a linear half-float target, as the game's own scene target; an sRGB one cost 358 ms on its first use)
  const rtOf = () => new T.WebGLRenderTarget(W, H, { samples: 4, type: T.HalfFloatType });
  // (task TS2) a thing with a `close` is taken from no further off than that, along the same line, the view opened to match: the
  // speaker's own back between the eye and the thing was the picture
  const aimCam = (aim: T.Vector3, fov: number, close = 1e9, from?: [number, number, number]) => {
    snapCam.position.copy(o.camera.position); snapCam.fov = fov; if (from) snapCam.position.set(aim.x + from[0], aim.y + from[1], aim.z + from[2]); else { const d = snapCam.position.distanceTo(aim); if (d > close) { snapCam.position.lerp(aim, 1 - close / d); snapCam.fov = Math.min(52, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * d / close) * 180 / Math.PI); } } snapCam.aspect = W / H; snapCam.near = o.camera.near; snapCam.far = o.camera.far;
    snapCam.layers.mask = o.camera.layers.mask; snapCam.lookAt(aim); snapCam.updateProjectionMatrix(); snapCam.updateMatrixWorld();
  };
  // a capture can still meet a program never built for its view (one took 2.5 s): while he looks or a moment comes near, the
  // programs for that view are built in the background first (compileAsync), and the capture waits for them (at most 3 s)
  // (AG2) a warming goes stale when what the programs depend on changes after it (a lamp near him lit or put out, which changes
  // every lit material's program; a thing just made, such as the bell the ringing moment shows, whose material has never been
  // drawn: 436 ms in b8): the capture is warmed again while he is near (looked at twice a second; at most three times a piece).
  // Only lamps and never-drawn materials count: counting every object warmed the whole scene again after each capture, for
  // the pieces' own cards and lights, and cost 40-50 ms frames (b7)
  const warm = new Map<string, 'pending' | 'ok'>(), warmAt = new Map<string, number>(), warmSig = new Map<string, string>(), rewarm = new Map<string, number>(), sigAt = new Map<string, number>(); let warmRT: T.WebGLRenderTarget | null = null;
  // (task HT1) the warming is done a little a frame (`WARM_MS` at most): going over the whole scene and preparing every material of it in one go
  // held the frame 40-60 ms. A job walks the scene (what the programs depend on is read on the way: lamps lit, materials never
  // drawn), and, when that has changed since the last warming, prepares the materials it found, a handful at a time
  const WARM_MS = 2.5;
  type Warming = { id: string; aim: T.Vector3; fov: number; sc: T.Scene; again: boolean; walk: { o: T.Object3D; seen: boolean }[]; meshes: T.Object3D[]; lights: T.Object3D[]; cold: number; next: number; waits: Promise<unknown>[]; as: T.Scene };
  let job: Warming | null = null; const jobs: Warming[] = [], warmCosts: number[] = [];
  function prewarm(id: string, aim: T.Vector3, fov: number) {
    const r = o.renderer(), sc = o.scene(); if (!r || !sc || job?.id === id || jobs.some(q => q.id === id)) return;
    const again = warm.has(id);
    if (again) { if (warm.get(id) !== 'ok' || (rewarm.get(id) ?? 0) >= 3 || clock - (sigAt.get(id) ?? -1) < .5) return; sigAt.set(id, clock); }
    else { warm.set(id, 'pending'); warmAt.set(id, clock); }
    const lights: T.Object3D[] = [];
    // (the scene as the renderer asks for it, its lamps already found: it would look through the whole scene for them at each handful)
    const as = Object.create(sc, { traverseVisible: { value: (f: (x: T.Object3D) => void) => lights.forEach(f) } }) as T.Scene;
    jobs.push({ id, aim: aim.clone(), fov, sc, again, walk: [{ o: sc, seen: true }], meshes: [], lights, cold: 0, next: 0, waits: [], as });
  }
  function tickWarm() {
    job ??= jobs.shift() ?? null; const r = o.renderer(); if (!job || !r) return;
    const J = job, t0 = performance.now(), props = (r as unknown as { properties?: { get(m: object): { currentProgram?: unknown } } }).properties;
    while (J.walk.length) {
      for (let n = 0; n < 64 && J.walk.length; n++) { const { o: x, seen: up } = J.walk.pop()!; if (x === root) continue; const seen = up && x.visible, m = (x as T.Mesh).material;
        if (seen && (x as T.Light).isLight) J.lights.push(x);
        if (m) { J.meshes.push(x); if (seen && props && (x as T.Mesh).isMesh) for (const mm of Array.isArray(m) ? m : [m]) if (!props.get(mm).currentProgram) J.cold++; }
        for (const c of x.children) J.walk.push({ o: c, seen }); }
      if (performance.now() - t0 > WARM_MS) { warmCosts.push(+(performance.now() - t0).toFixed(1)); return; }
    }
    if (!J.next) { const now = J.lights.length + (J.cold ? '/cold' + J.cold + '@' + clock.toFixed(1) : '');   // (cold: always stale, so it is warmed)
      if (J.again) { if (warmSig.get(J.id) === now) { job = null; return; } rewarm.set(J.id, (rewarm.get(J.id) ?? 0) + 1); warm.set(J.id, 'pending'); warmAt.set(J.id, clock); }
      warmSig.set(J.id, now); }
    warmRT ??= rtOf(); aimCam(J.aim, J.fov); const was = r.getRenderTarget(); r.setRenderTarget(warmRT);
    while (J.next < J.meshes.length && performance.now() - t0 < WARM_MS) { const some = J.meshes.slice(J.next, J.next += 6), few = { traverse: (f: (x: T.Object3D) => void) => some.forEach(f), traverseVisible: () => {} } as unknown as T.Object3D;
      try { J.waits.push(r.compileAsync(few, snapCam, J.as)); } catch { /* the capture builds it, as it would have */ } }
    r.setRenderTarget(was); warmCosts.push(+(performance.now() - t0).toFixed(1));
    if (J.next >= J.meshes.length) { job = null; const done = () => { warm.set(J.id, 'ok'); }; Promise.all(J.waits).then(done, done); }
  }
  const ready = (id: string) => warm.get(id) === 'ok' || clock - (warmAt.get(id) ?? clock) > 3;
  function snap(aim: T.Vector3, fov: number, close?: number, from?: [number, number, number]): T.Texture | null {
    const r = o.renderer(), sc = o.scene(); if (!r || !sc) return null;
    const t0 = performance.now();
    const rt = rtOf(); aimCam(aim, fov, close, from);
    const was = r.getRenderTarget(), vis = root.visible; root.visible = false;
    const progs = () => (r.info as unknown as { programs?: { name: string; cacheKey: string }[] }).programs ?? [], p0 = progs().length;
    // (AG2) the picture keeps the shadows the game's own frame drew: a shadow pass from here met casters that had never cast
    // (the bird's view built five shadow programs inside the capture, 773 ms), and the picture is too small to tell
    const sm = r.shadowMap.autoUpdate, sn = r.shadowMap.needsUpdate; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false;
    o.capture?.(true); r.setRenderTarget(rt); r.clear(); try { r.render(sc, snapCam); } finally { o.capture?.(false); } r.setRenderTarget(was); root.visible = vis;
    r.shadowMap.autoUpdate = sm; r.shadowMap.needsUpdate = sn;
    lastCost = performance.now() - t0; costs.push(+lastCost.toFixed(1));
    // (AG2) which programs a capture still had to build (a stall), for the probes
    const fresh = progs().slice(p0); if (fresh.length) built.push(...fresh.map(q => q.name + ':' + String(q.cacheKey).slice(0, 160)));
    return rt.texture;
  }
  function gain(p: Piece, from: T.Vector3, col: string) {
    pieces.push(p); have.add(p.id);
    flights.push({ s: lightOf(col), m: carried(p, col), from: from.clone(), t: 0, p });
  }

  const api = {
    root, pieces,
    /** the main-thread milliseconds of the last capture */
    get lastCost() { return lastCost; },
    /** every capture's main-thread milliseconds */
    get costs() { return costs.slice(); },
    /** the programs captures had to build themselves (each one a stall the warming missed) */
    get built() { return built.slice(); },
    /** (task HT1) the warming's main-thread milliseconds, frame by frame */
    get warmCosts() { return warmCosts.slice(); },
    /** a moment that a hold now would capture (the nearest live one), or null */
    holdable: null as MomentSource | null,
    /** 0..1: how near a moment is to being holdable (the ring brightens by it) */
    holdK: 0,
    has: (id: string) => have.has(id),
    /** add a piece the caller made (a word) */
    add(p: Omit<Piece, 'at'>) { if (have.has(p.id)) return; pieces.push({ ...p, at: clock }); have.add(p.id); },
    /** hold now: capture the holdable moment (returns it), or null when nothing can be held */
    capture(): Piece | null {
      const m = api.holdable; if (!m) return null;
      if (!ready(m.id)) return null;
      const at = m.at(); if (!at) return null;
      const p: Piece = { id: m.id, kind: 'moment', word: m.word, adds: m.adds, tex: snap(at, m.fov ?? 34), at: clock };
      gain(p, at, '#ffe0f0'); liveT.delete(m.id); return p;
    },
    /** `still`: the speaker is standing (not walking); `busy`: a scene or the wheel holds the view (nothing is gathered) */
    tick(dt: number, still: boolean, busy = false) {
      clock += dt; tickWarm();   // (task HT1)
      const z = o.zip();
      o.camera.getWorldDirection(camDir);
      // pictures: near, the eye on it, a moment held
      // (of several in view, the one most plainly looked at)
      let top: PictureSource | null = null, topAt: T.Vector3 | null = null, tv = 0;
      if (!busy) for (const s of o.pictures) { if (have.has(s.id)) continue; const at = s.at(); if (!at) continue; const v = lookOf(at, s.near, z); if (v > tv) { tv = v; top = s; topAt = at; } }
      { const want = top && topAt ? tv >= 1 && still ? .55 + .45 * Math.min(1, (looked.get(top.id) ?? 0) / (top.look ?? 1)) : .3 * tv : 0;
        if (top && glintId !== top.id && glintK < .04) glintId = top.id;
        const mine = !!top && glintId === top.id; glintK += ((mine ? want : 0) - glintK) * Math.min(1, dt * 7);
        glint.visible = glintK > .02;
        if (glint.visible) { if (mine) { toIt.copy(o.camera.position).sub(topAt!); const l = toIt.length() || 1; glint.position.copy(topAt!).addScaledVector(toIt, Math.min(.6, l * .3) / l); }   /* (on its near side: at its middle the thing itself hid it) */ const held = glintK > .5, tw = held ? 1 : Math.pow(.5 + .5 * Math.sin(clock * 3.4), 3);
          // (task SM1, LN1-D4) a glint, whatever the lens: never more than a sixteenth of the view's height, and never solid (from the player's own view it was a ball of light 1 m wide by his legs)
          const cam = o.camera as T.PerspectiveCamera, most = .062 * 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.distanceTo(glint.position);
          glint.scale.setScalar(Math.min(most, held ? 1.15 - .7 * glintK : .75 * (.5 + .5 * tw))); (glint.material as T.SpriteMaterial).opacity = Math.min(.7, glintK * (held ? 1 : .4 + 1.3 * tw)); } }
      if (!busy) for (const s of o.pictures) {
        if (have.has(s.id)) continue;
        const at = s === top ? topAt : s.at(); if (!at) continue;
        const on = s === top && still && tv >= 1;
        const k = on ? (looked.get(s.id) ?? 0) + dt : Math.max(0, (looked.get(s.id) ?? 0) - dt * .8);
        looked.set(s.id, k);
        if (k > .15) prewarm(s.id, at, s.fov ?? 30);
        if (k >= (s.look ?? 1) && ready(s.id)) { looked.delete(s.id); gain({ id: s.id, kind: 'picture', word: s.word, tex: snap(at, s.fov ?? 30, s.close, s.from), at: clock }, at, '#fff2c0'); }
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
        f.t += dt; const u = Math.min(1, f.t / (f.m ? 1.6 : 1.1)), e = u * u * (3 - 2 * u), to = o.chest();
        f.s.position.copy(f.from).lerp(to, e); f.s.position.y += Math.sin(u * Math.PI) * .7;
        f.s.scale.setScalar(.45 * (1 + Math.sin(u * Math.PI) * .6) * (1 - .6 * u * u));
        // (task TS2) the picture opens where the thing is, stands a moment, then goes with the light (as large on the page however far off)
        if (f.m) { const hold = Math.min(1, Math.max(0, (u - .3) / .7)), g = hold * hold * (3 - 2 * hold); f.m.position.copy(f.from).lerp(to, g); f.m.position.y += Math.sin(g * Math.PI) * .5; f.s.position.copy(f.m.position); f.m.quaternion.copy(o.camera.quaternion);
          const tall = 2 * f.m.position.distanceTo(o.camera.position) * Math.tan(o.camera.fov * Math.PI / 360), pop = Math.min(1, u / .14); f.m.scale.setScalar(Math.max(.001, tall * .14 * pop * (1 - .6 * g))); f.m.position.y += tall * .16 * (1 - g) /* (task SB3, V2-24: it opened over the goose it was taken of, a fifth of the picture tall; it opens above it, smaller) */; (f.m.material as T.ShaderMaterial).uniforms.a.value = 1 - Math.max(0, (u - .9) / .1); }
        if (u >= 1) { if (f.m) { f.m.removeFromParent(); f.m.geometry.dispose(); (f.m.material as T.Material).dispose(); } f.s.removeFromParent(); (f.s.material as T.Material).dispose(); flights.splice(flights.indexOf(f), 1); o.onGain?.(f.p, to.clone()); }
      }
    },
    dispose() { root.removeFromParent(); },
  };
  return api;
}
export type GatherPieces = ReturnType<typeof gatherPieces>;
