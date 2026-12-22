import * as T from 'three';
import { standIn } from './stand-in';   // (task LD1)

// Warm the shadow pass (task SH1). three builds the shadow pass's depth programs only when a caster first falls inside the
// shadow camera, so a shadow map that follows the player (or a pass redrawn after a teleport) linked new programs mid-play:
// 300-550 ms frames on the RTX the first time he reached a new part of the place, over a second at the far isle. three's
// own compile/compileAsync only see each object's own material, never the depth material the shadow pass draws it with.
//
// Here every shadow caster in the scene (shown or not: hidden things show later) is given, for a moment, the depth material
// the shadow pass would use for it (WebGLShadowMap.getDepthMaterial: the caster's custom depth/distance material, or a depth
// material carrying its side, map, alpha test, clipping and displacement), on a stand-in that shares everything else with
// it (skinned, instanced, morphed, batched: what the program depends on), and those stand-ins are compiled with
// compileAsync: the programs link in the background (KHR_parallel_shader_compile) and are shared by key with the shadow
// pass's own depth materials, so its first draw finds them built. One stand-in per distinct variant: a few dozen at most.
// Call `warm()` after things were added; it only compiles what it has not seen. Game-agnostic.

const SHADOW_SIDE: Record<number, T.Side> = { [T.FrontSide]: T.BackSide, [T.BackSide]: T.FrontSide, [T.DoubleSide]: T.DoubleSide };
type Drawable = T.Mesh | T.Line | T.Points;

export interface ShadowWarm {
  /** compile the depth programs of the casters under `roots` (default: the whole scene) not seen before; resolves when they
   *  and any of theirs already on the way are linked */
  warm(roots?: T.Object3D[]): Promise<{ variants: number; programs: number; ms: number }>;
  /** variants compiled so far */
  readonly seen: number;
}

/** `target`: any render target (the shadow pass draws into one: linear output, no tone mapping); null makes a 1x1 one */
export function shadowWarm(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, target: () => T.WebGLRenderTarget | null = () => null): ShadowWarm {
  const seen = new Map<string, Promise<unknown>>();   // each variant's compile, by key
  const ids = new WeakMap<object, number>(); let nextId = 1;
  const id = (o: object | null | undefined) => { if (!o) return 0; let v = ids.get(o); if (!v) { v = nextId++; ids.set(o, v); } return v; };
  let spare: T.WebGLRenderTarget | null = null;
  // (task LD1) the shadow pass draws without the scene's fog and surroundings, and three keeps programs apart by them: compiled against
  // the scene itself the variants were built, and then built again, one by one, by the first shadow pass
  const plain = standIn(scene, { fog: null, environment: null, background: null, overrideMaterial: null });
  const depthBase = new T.MeshDepthMaterial(), distanceBase = new T.MeshDistanceMaterial(), kept: T.Material[] = [];

  // what of the caster's own material the depth program depends on (WebGLShadowMap.getDepthMaterial copies these)
  function materialKey(m: T.Material) {
    const a = m as T.Material & { map?: T.Texture | null; alphaMap?: T.Texture | null; displacementMap?: T.Texture | null; displacementScale?: number; wireframe?: boolean };
    return [m.shadowSide ?? SHADOW_SIDE[m.side], a.map ? a.map.channel : -1, a.alphaMap ? a.alphaMap.channel : -1, m.alphaTest > 0 || m.alphaToCoverage ? 1 : 0,
      a.displacementMap && a.displacementScale !== 0 ? a.displacementMap.channel : -1, m.clipShadows && m.clippingPlanes?.length ? m.clippingPlanes.length + (m.clipIntersection ? 'i' : '') : 0,
      a.wireframe ? 1 : 0, m.visible ? 1 : 0].join(',');
  }
  // what of the caster itself (and its geometry) the program depends on
  function objectKey(o: Drawable) {
    const x = o as any, g = o.geometry as T.BufferGeometry, ma = g.morphAttributes as Record<string, unknown[] | undefined>, morph = g.morphAttributes ? Object.keys(ma).map(k => k + (ma[k]?.length ?? 0)).join('+') : '';
    return [o.type, x.isSkinnedMesh ? 1 : 0, x.isInstancedMesh ? (x.instanceColor ? 2 : 1) + (x.morphTexture ? 'm' : '') : 0, x.isBatchedMesh ? (x._colorsTexture ? 2 : 1) : 0,
      morph, g.morphTargetsRelative ? 1 : 0, Object.keys(g.attributes).sort().join('+')].join(',');
  }
  function depthFor(m: T.Material, custom: T.Material | undefined, point: boolean): T.Material {
    if (custom) return custom;
    const d = (point ? distanceBase : depthBase).clone() as T.MeshDepthMaterial;
    const a = m as any;
    d.visible = m.visible; d.wireframe = !!a.wireframe; d.side = m.shadowSide ?? SHADOW_SIDE[m.side];
    d.alphaMap = a.alphaMap ?? null; d.alphaTest = m.alphaToCoverage ? .5 : m.alphaTest; d.map = a.map ?? null;
    d.clipShadows = m.clipShadows; d.clippingPlanes = m.clippingPlanes; d.clipIntersection = m.clipIntersection;
    d.displacementMap = a.displacementMap ?? null; d.displacementScale = a.displacementScale ?? 1; d.displacementBias = a.displacementBias ?? 0;
    return d;
  }

  // (task LD1) begun at once and again as things arrive, while the first picture waits for its own programs; until the first `warm()`
  let early: ReturnType<typeof setTimeout> | 0 = 0;
  const ahead = () => { early = setTimeout(ahead, 400); void build().catch(() => {}); };
  early = setTimeout(ahead, 0);
  const warm = (roots?: T.Object3D[]) => { if (early) { clearTimeout(early); early = 0; } return build(roots); };

  async function build(roots: T.Object3D[] = [scene]) {
    const t0 = performance.now();
    if (!renderer.shadowMap.enabled) return { variants: 0, programs: 0, ms: 0 };
    let point = false, other = false;
    let any = false; for (const r of roots) r.traverse(o => { if (o.castShadow && (o as T.Mesh).material) any = true; });
    if (!any) return { variants: 0, programs: 0, ms: 0 };
    scene.traverse(o => { const l = o as T.Light & { shadow?: unknown }; if (l.isLight && l.castShadow && l.shadow) { if ((l as T.PointLight).isPointLight) point = true; else other = true; } });
    if (!point && !other) return { variants: 0, programs: 0, ms: 0 };
    const kinds = [...(other ? [false] : []), ...(point ? [true] : [])];
    const stand: T.Object3D[] = [], made: T.Material[] = [], waits = new Set<Promise<unknown>>();
    let done!: () => void; const batch = new Promise<void>(r => { done = r; });
    for (const r of roots) r.traverse(o => {
      const d = o as Drawable, x = o as Partial<T.Mesh & T.Line & T.Points>;
      if (!o.castShadow || !(x.isMesh || x.isLine || x.isPoints) || !d.material) return;
      const mats = Array.isArray(d.material) ? d.material : [d.material];
      const ok = objectKey(d);
      for (const pt of kinds) {
        const custom = pt ? (o as any).customDistanceMaterial : (o as any).customDepthMaterial;
        const keys = mats.map(m => (custom ? 'c' + id(custom) : materialKey(m)) + '|' + ok + '|' + (pt ? 'p' : 'd'));
        let fresh = false;
        for (const k of keys) { const w = seen.get(k); if (w) { if (w !== batch) waits.add(w); } else { fresh = true; seen.set(k, batch); } }
        if (!fresh) continue;
        // a stand-in: the caster itself underneath (so instancing, skinning, morphs and geometry read the same), with the
        // depth material(s) of its own and no children
        const s = standIn(d, { children: [] });
        const dm = mats.map(m => depthFor(m, custom, pt)); for (const m of dm) if (m !== custom) made.push(m);
        s.material = Array.isArray(d.material) ? dm : dm[0];
        stand.push(s);
      }
    });
    if (!stand.length) { done(); await Promise.all(waits); return { variants: 0, programs: 0, ms: +(performance.now() - t0).toFixed(1) }; }
    const root = new T.Group(); (root as any).children = stand;
    const before = renderer.info.programs?.length ?? 0;
    const prev = renderer.getRenderTarget();
    let rt = target(); if (!rt) rt = spare ??= new T.WebGLRenderTarget(1, 1);
    renderer.setRenderTarget(rt);
    let job: Promise<unknown>;
    try { job = renderer.compileAsync(root, camera, plain); } catch (e) { job = Promise.reject(e); }
    renderer.setRenderTarget(prev);
    job = job.catch(() => {}).then(done);
    const programs = (renderer.info.programs?.length ?? 0) - before;
    // (the stand-ins' materials are kept, never disposed: disposing releases the programs, which three then deletes when
    // nothing else holds them, before the shadow pass's own depth materials can take them up)
    kept.push(...made);
    await Promise.all([job, ...waits]);
    return { variants: stand.length, programs, ms: +(performance.now() - t0).toFixed(1) };
  }
  return { warm, get seen() { return seen.size; } };
}
