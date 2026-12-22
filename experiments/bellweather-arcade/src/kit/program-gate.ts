import * as T from 'three';
import type { ShadowWarm } from './shadow-warm';
import { standIn } from './stand-in';   // (task LD1)

// Nothing waits for a program link or a first texture upload in a frame (task SH1). three links a material's program the first
// time it draws it, and the frame waits for the link: on the RTX's D3D11 a big lit program costs 0.3-1 s, so a place
// dressing, a townsperson or a far isle that arrived after the loading screen froze the game for seconds (one 15 s frame),
// and a material restyled after it was first drawn (a new shader hook: a new program) did the same.
//
// The gate, once open (after the first picture):
//  - watches what is added under the scene (Object3D.add) and holds each new drawable off every camera layer (layer 30, which
//    no camera uses) until its programs are linked and its textures are on the card, then puts its layers back as they were;
//  - compiles a few new programs a frame (KHR_parallel_shader_compile links them in the background; creating 26 at once was
//    a 1.7 s frame) and the depth programs the shadow pass will draw new casters with (`shadows`), and uploads a few textures
//    a frame for what it holds;
//  - when a material already drawn is changed (needsUpdate: a new hook or define), keeps drawing it with its old program until
//    the new one, compiled on a copy, is linked, then lets three switch (a cache hit, no wait);
//  - sweeps what is in the scene at opening the same way, without holding what is already drawn.
// Held things appear a moment later instead of the game stopping; things whose programs exist pass in the same frame. Without
// the parallel-compile extension programs report ready at once and nothing is held. Game-agnostic.

const HOLD = 1 << 30;   // a layer no camera sees
const MAX_HOLD_MS = 15000;   // let go anyway (a program that never reports ready must not hide a thing for good)

type Drawable = T.Object3D & { material?: T.Material | T.Material[] };
interface Item { o: Drawable; held: boolean; mask: number; at: number; compiled: boolean; shadow: Promise<unknown> | null; shadowDone: boolean }
interface Swap { m: T.Material; copy: T.Material; users: Drawable[]; compiled: boolean; at: number }

const watchers = new Set<{ added: (o: T.Object3D) => void; changed: (m: T.Material) => void }>();
let patched = false;
function watch() {
  if (patched) return; patched = true;
  const add = T.Object3D.prototype.add;
  T.Object3D.prototype.add = function (this: T.Object3D, ...objects: T.Object3D[]) {
    const r = add.apply(this, objects);
    if (watchers.size) for (const o of objects) if (o && o !== this && o.parent === this) for (const g of watchers) g.added(o);
    return r;
  } as typeof add;
  const d = Object.getOwnPropertyDescriptor(T.Material.prototype, 'needsUpdate');
  if (d?.set) Object.defineProperty(T.Material.prototype, 'needsUpdate', { ...d, set(this: T.Material, v: boolean) { d.set!.call(this, v); if (v === true && watchers.size) for (const g of watchers) g.changed(this); } });
}

// (task LD1) Told once of what came under a scene: a pass that restyles late arrivals runs when something arrives instead of on a timer.
// The roots added since the last call come together: before the gate looks at them (so their programs are built as restyled, held
// until they are ready), or in the next free moment while nothing is drawn yet.
interface Listener { scene: T.Object3D; fn: (roots: T.Object3D[]) => void; got: T.Object3D[]; due: ReturnType<typeof setTimeout> | 0 }
const listeners = new Set<Listener>();
const deliver = (l: Listener) => { if (l.due) { clearTimeout(l.due); l.due = 0; } if (!l.got.length) return;
  const got = l.got.splice(0).filter(o => { for (let q: T.Object3D | null = o; q; q = q.parent) if (q === l.scene) return true; return false; }); if (got.length) l.fn(got); };
export function onArrivals(scene: T.Object3D, fn: (roots: T.Object3D[]) => void): () => void {
  watch(); const l: Listener = { scene, fn, got: [], due: 0 };
  const w = { added: (o: T.Object3D) => { l.got.push(o); if (!l.due) l.due = setTimeout(() => { l.due = 0; deliver(l); }, 0); }, changed: () => {} };
  watchers.add(w); listeners.add(l); return () => { watchers.delete(w); listeners.delete(l); if (l.due) clearTimeout(l.due); };
}

export interface ProgramGate {
  /** before drawing a frame: compile a few, hold what is not ready, let go what is */
  tick(): void;
  /** start watching (once the first picture is up); what is in the scene then and not built yet is compiled too */
  open(): void;
  stats: { compiled: number; held: number; released: number; heldNow: number; swaps: number; textures: number; programs: number; maxMs: number; queue: number };
}

export function programGate(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, target: () => T.WebGLRenderTarget | null,
  opts: { shadows?: ShadowWarm | null; shadowChanged?: () => void; programsPerFrame?: number; msPerFrame?: number; texturesPerFrame?: number;
    /** false: only things added after opening are held (no sweep of the scene at opening, material changes left to three) */ all?: boolean } = {}): ProgramGate {
  const PROGRAMS = opts.programsPerFrame ?? 1, MS = opts.msPerFrame ?? 4, TEXTURES = opts.texturesPerFrame ?? 2;
  const pending: T.Object3D[] = [], changedMats = new Set<T.Material>();
  const queue: Item[] = [], waiting: Item[] = [], swaps: Swap[] = [];
  const known = new WeakMap<T.Object3D, string>();   // what each drawable was taken with (materials and their versions)
  const users = new WeakMap<T.Material, Set<Drawable>>();
  const swapsOf = new Map<T.Material, { n: number; t: number }>();
  const live = new Map<Drawable, Item>();
  const lateCasters: T.Object3D[] = [];   // each drawable's item while queued or held
  const mid = new WeakMap<T.Material, number>(); let nextMid = 1;
  const stats = { compiled: 0, held: 0, released: 0, heldNow: 0, swaps: 0, textures: 0, programs: 0, maxMs: 0, queue: 0, maxCompileMs: 0, maxUploadMs: 0, maxTickMs: 0 };
  const me = { added: (o: T.Object3D) => { pending.push(o); }, changed: (m: T.Material) => { changedMats.add(m); } };
  let spare: T.WebGLRenderTarget | null = null, open = false;
  // compile against the scene's lights only (three's compile walks the whole target scene for lights at every call)
  const lit = standIn(scene, { children: [] });

  const matsOf = (o: Drawable) => !o.material ? [] : Array.isArray(o.material) ? o.material : [o.material];
  const drawable = (o: T.Object3D) => { const x = o as Partial<T.Mesh & T.Line & T.Points & T.Sprite>; return !!(x.isMesh || x.isLine || x.isPoints || x.isSprite) && !!(o as Drawable).material; };
  // (material ids only: a material changed later comes through needsUpdate, and one changed every frame must not hold its things)
  const sig = (o: Drawable) => matsOf(o).map(m => { let v = mid.get(m); if (!v) { v = nextMid++; mid.set(m, v); } return v; }).join(',');
  const underScene = (o: T.Object3D) => { for (let q: T.Object3D | null = o; q; q = q.parent) if (q === scene) return true; return false; };
  const props = (m: T.Material) => renderer.properties.get(m) as { programs?: Map<string, { isReady(): boolean }>; currentProgram?: unknown; __version?: number };
  // every program the renderer holds for a material (a material shared by different kinds of object has several)
  const ready = (m: T.Material) => { const p = props(m).programs; if (!p) return true; for (const pr of p.values()) if (!pr.isReady()) return false; return true; };
  const texturesOf = (m: T.Material) => { const out: T.Texture[] = []; for (const k in m) { const v = (m as unknown as Record<string, unknown>)[k]; if (v && (v as T.Texture).isTexture) out.push(v as T.Texture); }
    const u = (m as T.ShaderMaterial).uniforms; if (u) for (const k in u) { const v = u[k]?.value; if (v && (v as T.Texture).isTexture) out.push(v as T.Texture); } return out; };
  const needsUpload = (t: T.Texture) => { if ((t as T.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture || (t as T.VideoTexture).isVideoTexture || t.version === 0) return false;
    const img = t.image as { width?: number; complete?: boolean } | null; if (!img || img.width === 0 || img.complete === false) return false;
    return (renderer.properties.get(t) as { __webglInit?: boolean }).__webglInit === undefined; };   // (never on the card; updates of one there are three's)

  // hold: true holds every drawable taken; 'auto' only those the renderer has no linked program for yet (things already drawn,
  // or whose program another thing built, pass untouched)
  function enqueue(roots: T.Object3D[], hold: boolean | 'auto') {
    for (const r of roots) r.traverse(o => {
      if (!drawable(o)) return; const d = o as Drawable, s = sig(d); if (known.get(o) === s) return; known.set(o, s);
      for (const m of matsOf(d)) { let u = users.get(m); if (!u) users.set(m, u = new Set()); u.add(d); }
      if (d.castShadow && opts.shadows) lateCasters.push(d);   // (its depth programs, even when its main ones exist)
      if (hold === 'auto' && !live.has(d) && matsOf(d).every(m => (props(m).programs?.size ?? 0) > 0 && ready(m) && !texturesOf(m).some(needsUpload))) return;
      const it: Item = { o: d, held: false, mask: 0, at: performance.now(), compiled: false, shadow: null, shadowDone: true };
      // (one already queued or held is taken again as it is now: its old item goes, keeping its hold)
      const was = live.get(d); if (was) { const q = queue.indexOf(was); if (q >= 0) queue.splice(q, 1); const w = waiting.indexOf(was); if (w >= 0) waiting.splice(w, 1);
        if (was.held) { it.held = true; it.mask = was.mask; it.at = was.at; } }
      if (!it.held && hold && d.layers.mask !== HOLD) { it.held = true; it.mask = d.layers.mask; d.layers.mask = HOLD; stats.held++; stats.heldNow++; }
      queue.push(it); live.set(d, it);
    });
  }
  function withTarget<R>(f: () => R): R {
    const prev = renderer.getRenderTarget(); let rt = target(); if (!rt) rt = spare ??= new T.WebGLRenderTarget(1, 1);
    renderer.setRenderTarget(rt); try { return f(); } finally { renderer.setRenderTarget(prev); }
  }
  function lights() { const l: T.Object3D[] = []; scene.traverseVisible(o => { if ((o as T.Light).isLight) l.push(o); }); (lit as unknown as { children: T.Object3D[] }).children = l; }
  const stand = (o: Drawable, swap?: Map<T.Material, T.Material>) => {
    const s = standIn(o, { children: [] });
    if (swap) { const ms = matsOf(o).map(m => swap.get(m) ?? m); s.material = Array.isArray(o.material) ? ms : ms[0]; }
    return s;
  };
  function compileOne(s: T.Object3D) { const root = new T.Group(); (root as unknown as { children: T.Object3D[] }).children = [s]; renderer.compile(root, camera, lit); }

  // a material already drawn, changed: keep its old program until the new one (built on a copy) is linked
  function deferSwap(m: T.Material) {
    const p = props(m); if (p.currentProgram === undefined || p.__version === undefined) return false;
    const u = [...(users.get(m) ?? [])].filter(underScene); if (!u.length) return false;
    const f = swapsOf.get(m), now = performance.now();   // (a material changed every frame is left to three: it would never switch)
    if (f && now - f.t < 2000 && f.n >= 3) return false; swapsOf.set(m, { n: f && now - f.t < 2000 ? f.n + 1 : 1, t: f && now - f.t < 2000 ? f.t : now });
    const copy = m.clone(); const own = m as unknown as Record<string, unknown>, c = copy as unknown as Record<string, unknown>;
    for (const k of ['onBeforeCompile', 'customProgramCacheKey', 'defines']) if (Object.prototype.hasOwnProperty.call(own, k)) c[k] = k === 'defines' && own[k] ? { ...(own[k] as object) } : own[k];
    p.__version = m.version;   // three keeps drawing with the program it has
    const old = swaps.find(s => s.m === m); if (old) swaps.splice(swaps.indexOf(old), 1);
    swaps.push({ m, copy, users: u, compiled: false, at: now }); stats.swaps++;
    return true;
  }

  function work() {
    const t0 = performance.now(); let made = 0, uploads = 0;
    const budget = () => made < PROGRAMS && performance.now() - t0 < MS;
    const count = (f: () => void) => { const n0 = renderer.info.programs?.length ?? 0; f(); const n = (renderer.info.programs?.length ?? 0) - n0; made += n; stats.programs += n; };
    if (queue.length || swaps.some(s => !s.compiled)) lights();
    const casters: Drawable[] = [];
    // changed materials first (their things are on screen with the old look meanwhile)
    for (const s of swaps) { if (s.compiled) continue; if (!budget()) break;
      withTarget(() => count(() => { const map = new Map([[s.m, s.copy]]); for (const o of s.users) compileOne(stand(o, map)); })); s.compiled = true; }
    const swapping = new Set(swaps.map(s => s.m)), later: Item[] = [];
    while (queue.length && budget()) {
      const it = queue.shift()!;
      // (one drawn with a material whose new program is being built on a copy waits: compiling the material itself now would
      //  make three draw it with the new program before it is linked)
      if (swapping.size && matsOf(it.o).some(m => swapping.has(m))) { later.push(it); continue; }
      if (!underScene(it.o)) { if (it.held) { if (it.o.layers.mask === HOLD) it.o.layers.mask = it.mask; stats.heldNow--; } live.delete(it.o); known.delete(it.o); continue; }
      const c0 = performance.now(); withTarget(() => count(() => compileOne(stand(it.o)))); stats.maxCompileMs = Math.max(stats.maxCompileMs, +(performance.now() - c0).toFixed(1)); it.compiled = true; stats.compiled++;
      if (it.o.castShadow && opts.shadows) casters.push(it.o);
      // what is already drawn and linked passes; what is not is held until it is
      if (!it.held && !matsOf(it.o).every(ready)) { it.held = true; it.mask = it.o.layers.mask; it.o.layers.mask = HOLD; stats.held++; stats.heldNow++; }
      if (it.held) waiting.push(it); else live.delete(it.o);
    }
    queue.push(...later);
    if (casters.length && opts.shadows) {
      const job = opts.shadows.warm(casters).then(() => undefined, () => undefined);
      for (const it of waiting) if (casters.includes(it.o) && !it.shadow) { it.shadow = job; it.shadowDone = false; void job.then(() => { it.shadowDone = true; }); }
    }
    // let go: linked, its textures on the card (a few uploads a frame), its depth programs linked
    let cast = false;
    for (let i = waiting.length - 1; i >= 0; i--) {
      const it = waiting[i], late = performance.now() - it.at > MAX_HOLD_MS || !underScene(it.o);   // (taken out of the scene: given back as it was)
      if (!underScene(it.o)) known.delete(it.o);
      if (!late) {
        if (!it.shadowDone || !matsOf(it.o).every(ready)) continue;
        let pend = false; for (const m of matsOf(it.o)) for (const t of texturesOf(m)) if (needsUpload(t)) { if (uploads < TEXTURES) { const u0 = performance.now(); renderer.initTexture(t); stats.maxUploadMs = Math.max(stats.maxUploadMs, +(performance.now() - u0).toFixed(1)); uploads++; stats.textures++; } if (needsUpload(t)) pend = true; }
        if (pend) continue;
      }
      if (it.o.layers.mask === HOLD) it.o.layers.mask = it.mask;   // (a layer the game set meanwhile is the game's)
      if (it.o.castShadow && it.o.visible) cast = true;
      waiting.splice(i, 1); live.delete(it.o); stats.released++; stats.heldNow--;
    }
    if (cast) opts.shadowChanged?.();   // a caster held back from a shadow map drawn meanwhile
    for (let i = swaps.length - 1; i >= 0; i--) { const s = swaps[i];
      if (!s.compiled || (!ready(s.copy) && performance.now() - s.at < MAX_HOLD_MS)) continue;
      const p = props(s.m); if (p.__version === s.m.version) p.__version = -1;   // the next draw switches (the new program is in three's cache)
      swaps.splice(i, 1); }
    stats.queue = queue.length; stats.maxMs = Math.max(stats.maxMs, +(performance.now() - t0).toFixed(1));
  }

  return {
    stats,
    open() {
      if (open) return; open = true;
      watch(); watchers.add(me);
      if (opts.all !== false) enqueue([scene], 'auto');
    },
    tick() {
      for (const l of listeners) deliver(l);   // (task LD1)
      if (!open) return;
      if (pending.length) { const roots = pending.splice(0).filter(underScene); if (roots.length) enqueue(roots, 'auto'); }
      // (a material changed before it was ever drawn: its things are taken again as they are now)
      if (opts.all === false) changedMats.clear();
      if (changedMats.size) { for (const m of changedMats) if (!deferSwap(m)) { const u = users.get(m); if (u) { for (const o of u) known.delete(o); enqueue([...u].filter(underScene), 'auto'); } } changedMats.clear(); }
      if (lateCasters.length && opts.shadows) void opts.shadows.warm(lateCasters.splice(0));
      if (queue.length || waiting.length || swaps.length) work();
    },
  };
}

/** Build ahead the programs a material will need after a switch the game makes later at play time (a fade that clones a
 *  material with alphaHash, or turns it transparent): `make` returns the material as it will be after the switch (a new
 *  material, never the game's own), drawn on the drawables under `roots` whose materials `pick` accepts. The programs link
 *  in the background and are shared by key, so the switch finds them built (the hero's first close-camera fade built five, a
 *  2.3 s frame on the RTX). The made materials are kept, never disposed (disposing would let three delete the programs). */
const keptVariants: T.Material[] = [];
export function warmVariants(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, target: T.WebGLRenderTarget | null,
  roots: T.Object3D[], pick: (m: T.Material) => boolean, make: (m: T.Material) => T.Material): Promise<number> {
  const made = new Map<T.Material, T.Material>(), stand: T.Object3D[] = [];
  for (const r of roots) r.traverse(o => {
    const x = o as Partial<T.Mesh & T.Line & T.Points & T.Sprite> & Drawable;
    if (!(x.isMesh || x.isLine || x.isPoints || x.isSprite) || !x.material) return;
    const ms = Array.isArray(x.material) ? x.material : [x.material];
    if (!ms.some(pick)) return;
    const mapped = ms.map(m => { if (!pick(m)) return m; let c = made.get(m); if (!c) { c = make(m); made.set(m, c); keptVariants.push(c); } return c; });
    stand.push(standIn(o, { material: Array.isArray(x.material) ? mapped : mapped[0], children: [] }));   // (task LD1)
  });
  if (!stand.length) return Promise.resolve(0);
  const root = new T.Group(); (root as unknown as { children: T.Object3D[] }).children = stand;
  const before = renderer.info.programs?.length ?? 0;
  const prev = renderer.getRenderTarget(); renderer.setRenderTarget(target);
  let job: Promise<unknown>; try { job = renderer.compileAsync(root, camera, scene); } catch (e) { job = Promise.resolve(); console.warn('[kit] variant warm', e); }
  renderer.setRenderTarget(prev);
  const n = (renderer.info.programs?.length ?? 0) - before;
  return job.then(() => n, () => n);
}

/** Build ahead, in the background, the programs of what is in the scene but not drawn yet: things still hidden (people
 *  before their scene, far or near LOD levels, dressing that arrived after loading) and new shadow casters' depth
 *  programs. Nothing in the scene is changed, held or hidden: only copies are compiled, so the first draw finds the
 *  program linked (on the RTX's D3D11 a lit program first drawn costs 0.3-1 s). Call `step` now and then (it looks at each
 *  object once; at most `perStep` objects' materials are compiled a call). Game-agnostic. */
export function warmNewcomers(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, target: () => T.WebGLRenderTarget | null,
  shadows: ShadowWarm | null, perStep = 24) {
  const looked = new WeakSet<T.Object3D>(), todo: Drawable[] = [], casters: T.Object3D[] = [];
  const stats = { looked: 0, compiled: 0, casters: 0, ms: 0 };
  const props = (m: T.Material) => renderer.properties.get(m) as { programs?: Map<string, unknown> };
  let spare: T.WebGLRenderTarget | null = null;
  function step() {
    const t0 = performance.now();
    scene.traverse(o => {
      if (looked.has(o)) return; looked.add(o); stats.looked++;
      const x = o as Partial<T.Mesh & T.Line & T.Points & T.Sprite> & Drawable;
      if (!(x.isMesh || x.isLine || x.isPoints || x.isSprite) || !x.material) return;
      if (o.castShadow && shadows) casters.push(o);
      const ms = Array.isArray(x.material) ? x.material : [x.material];
      if (ms.some(m => !props(m).programs?.size)) todo.push(x);
    });
    if (casters.length && shadows) { stats.casters += casters.length; void shadows.warm(casters.splice(0)); }
    if (todo.length) {
      const batch = todo.splice(0, perStep).map(o => standIn(o, { children: [] }));
      const root = new T.Group(); (root as unknown as { children: T.Object3D[] }).children = batch;
      const prev = renderer.getRenderTarget(); renderer.setRenderTarget(target() ?? (spare ??= new T.WebGLRenderTarget(1, 1)));
      try { void renderer.compileAsync(root, camera, scene).catch(() => undefined); stats.compiled += batch.length; } catch (e) { console.warn('[kit] newcomer warm', e); }
      finally { renderer.setRenderTarget(prev); }
    }
    stats.ms = Math.max(stats.ms, +(performance.now() - t0).toFixed(1));
  }
  return { step, stats };
}
