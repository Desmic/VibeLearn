import * as T from 'three';
import { loadProp } from '../kit/kit';
import { again } from '../kit/again';
import { WAY_DOOR } from '../worlds/first-words-creatures';
import { buildDoorRail } from './door-rail'; import { clearSight } from '../canopy';   // (task ST1)

// (task WL2) The door of the way: folded stone with a gold lip, two pleated leaves along a seam of light, a latch a bird can lift.
// The play's own door (a group `warden-door`, its leaf in userData.leaf) goes on being the door the play knows: it is hidden here, and
// its leaf's angle says what this one does: a small tremble shakes it, a turn opens it. The play drops its block the moment the door is
// answered; the middle is held here until the leaves are clear, and the stone at both sides stays solid.
export interface WayDoorOpts {
  root: T.Object3D; ground: () => number;
  /** the play's own door, once it is there */
  old: () => T.Object3D | null;
  /** how it was answered: '' while it is not */
  how?: () => string;
  solid?: { add: (x0: number, x1: number, z0: number, z1: number) => unknown; remove: (h: any) => void };
}
const D = Math.PI / 180, ease = (k: number) => k * k * (3 - 2 * k), clamp = (v: number) => Math.max(0, Math.min(1, v));
/** a painted model from the generators or Blender: matt, its paint lit from itself by `fill` */
export function matt(m: T.Material, fill: number) {
  const s = m as T.MeshStandardMaterial; if (!s.isMeshStandardMaterial) return m;
  const l = new T.MeshLambertMaterial({ color: s.color, map: s.map, vertexColors: s.vertexColors, side: s.side, name: 'wl2-' + s.name });
  if (s.map) { l.emissive = new T.Color(1, 1, 1); l.emissiveMap = s.map; l.emissiveIntensity = fill; } else { l.emissive = s.color.clone(); l.emissiveIntensity = fill; }
  // (the creatures wear their colour on the vertices and a near-white map of strokes: their own light takes that colour, not white)
  if (s.vertexColors) { l.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n  totalEmissiveRadiance *= vColor.rgb;\n#endif'); }; l.customProgramCacheKey = () => 'wl2-own-colour'; }
  l.userData.fill = fill; return l;
}
let blobTex: T.CanvasTexture | null = null;
/** a soft dark spot for something that moves (the shadow map is drawn once and kept, so a moving thing stays out of it) */
export function softSpot(w: number, d: number, dark = .4) {
  if (!blobTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); blobTex = new T.CanvasTexture(c); }
  const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: blobTex, color: '#2c2350', transparent: true, opacity: dark, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  m.name = 'wl2-spot'; m.renderOrder = 1; return m;
}

export function buildWayDoor(o: WayDoorOpts) {
  const W = WAY_DOOR, root = new T.Group(); root.name = 'way-door'; root.visible = false; o.root.add(root);
  const seeHim = <M extends T.Material>(m: M) => clearSight(m, 'dither', { near: [.9, 1.5] });   // (task ST1) from the lake's side the stone stood between the lens and him for as long as he stayed: it thins on the line to him, as piers and posts do
  const none = new T.Object3D(), part = { leafL: none, leafR: none, latch: none, charms: none, seam: none as T.Object3D };
  let ready = false, clock = 0, open = W.morning ? 1 : 0, opening = -1, shake = 0, sway = 0, swayV = 0, lastLatch = 0, met = false, k = { latch: open, leaves: open };
  let seamMat: T.MeshStandardMaterial | null = null, middle: unknown = null, sides: unknown[] = [];
  const [cx, cz] = W.at, z0 = cz + W.deep[0], z1 = cz + W.deep[1];
  const holdMiddle = (on: boolean) => { if (!o.solid) return; if (on && !middle) middle = o.solid.add(cx + W.sides[0][1], cx + W.sides[1][0], z0, z1); else if (!on && middle) { o.solid.remove(middle); middle = null; } };
  // (task ST1, AG1226-01) the morning's arch is looked out of, not walked through: a low rail of its own branches stands across it until the door is shut
  const rail = W.morning ? buildDoorRail(m => seeHim(matt(m, W.fill.leaf))) : null; let railK = 1, railHold: unknown = null; if (rail) root.add(rail.root);   // (task ST1)
  const railGoes = (at = false) => { if (railHold) { o.solid?.remove(railHold); railHold = null; } if (at && rail) { railK = 0; rail.grown(0); } };   // (task ST1)
  const stand = () => { root.visible = true; if (rail && !met && !railHold) railHold = o.solid?.add(cx - W.rail.half, cx + W.rail.half, cz + W.rail.hold[0], cz + W.rail.hold[1]);   // (task ST1)
    if (o.solid && !sides.length) sides = W.sides.map(([a, b]) => o.solid!.add(cx + a, cx + b, z0, z1)); };
  void again(() => loadProp(...W.file)).then(g => {
    g.traverse(c => { const m = c as T.Mesh; if (!m.isMesh) return; const mt = m.material as T.MeshStandardMaterial;
      if (mt.name === 'DoorSeam') { seamMat = mt.clone(); seamMat.emissiveIntensity = W.seam; m.material = seamMat; } else m.material = seeHim(matt(mt, mt.name === 'DoorStone' ? W.fill.stone : W.fill.leaf));   // (task ST1)
      m.castShadow = c.name === 'Frame'; m.receiveShadow = c.name === 'Frame'; });
    const by = (n: string) => g.getObjectByName(n) ?? none;
    Object.assign(part, { leafL: by('LeafL'), leafR: by('LeafR'), latch: by('Latch'), charms: by('Charms'), seam: by('Seam') });
    root.add(g); const spot = softSpot(4, 1.9, .42); spot.position.set(0, .012, .05); root.add(spot); ready = true;
    if (W.morning) stand(); pose();
  }).catch(e => console.warn('[way-door] did not load', e));

  const furl = (leaf: T.Object3D, v: number) => { const m = leaf as T.Mesh, i = m.morphTargetDictionary?.furl; if (i !== undefined && m.morphTargetInfluences) m.morphTargetInfluences[i] = v; };
  function pose() {
    const tr = shake * Math.sin(clock * 47), la = k.latch * W.latch * D + shake * Math.sin(clock * 39 + 1) * W.shake.latch * D;
    part.leafL.rotation.y = k.leaves * W.leaf.l * D + tr * W.shake.leaf * D; part.leafR.rotation.y = -k.leaves * W.leaf.r * D + tr * W.shake.leaf * D;
    furl(part.leafL, k.leaves); furl(part.leafR, k.leaves);
    part.latch.rotation.z = la; part.charms.rotation.z = -la + sway;
    if (seamMat) { const lit = opening >= 0 || k.latch > 0 ? 1 - clamp(k.latch * 1.6 - .5) : 1; part.seam.visible = lit > .02 && k.leaves < .02; seamMat.emissiveIntensity = W.seam * lit * (1 - W.shake.seam * shake * (.5 + .5 * Math.sin(clock * 31))) * (.92 + .08 * Math.sin(clock * 1.3)); }
  }
  /** straight to open or shut (a start of its own that begins past the door) */
  const set = (to: 0 | 1) => { railGoes(true); /* (task ST1) */ open = to; opening = -1; k = { latch: to, leaves: to }; holdMiddle(!to); if (ready) pose(); };

  function tick(dt: number) {
    clock += dt; root.position.set(cx, o.ground(), cz);
    const old = o.old(); if (old) old.visible = false;
    if (old && !met) { met = true; railGoes(); /* (task ST1) */ stand(); const a = (old.userData.leaf as T.Object3D | undefined)?.rotation.y ?? 0; if (Math.abs(a) > 1.2) set(1); else open = 0; }   // the loss shuts it
    if (!ready || !root.visible) return;
    if (met && rail && railK > 0) { railK = Math.max(0, railK - dt / W.rail.back); rail.grown(ease(railK)); }   // (task ST1)
    const leaf = old?.userData.leaf as T.Object3D | undefined, a = leaf?.rotation.y ?? 0;
    if (met && open === 0 && a > .1) { open = 1; if (a > 1.2) set(1); else { opening = 0; holdMiddle(true); } }
    // his knock, a heavy thing: the old leaf trembles by up to .018
    const s = open ? 0 : clamp(Math.abs(a) / .018); shake = Math.max(s, shake - dt * 2.4);
    if (opening >= 0) {
      opening += dt; const t = opening - (W.open.wait[o.how?.() ?? ''] ?? W.open.waitElse), l = clamp(t / W.open.latch), v = clamp((t - W.open.leavesFrom) / W.open.leaves);
      k.latch = l < 1 ? 1 - Math.pow(1 - l, 3) * Math.cos(l * 2.4) : 1; k.leaves = ease(v); if (k.leaves >= W.clear) holdMiddle(false); if (v >= 1) opening = -1;
    } else if (!open && (k.leaves > 0 || k.latch > 0)) {   // shutting: the leaves first, then the latch falls
      k.leaves = Math.max(0, k.leaves - dt / W.shut); if (k.leaves <= 0) { k.latch = Math.max(0, k.latch - dt / .28); if (k.latch <= 0) shake = 1; }
    }
    // the charms swing behind the latch
    { const la = k.latch * W.latch * D, v = (la - lastLatch) / Math.max(dt, 1e-3); lastLatch = la; swayV += (-34 * sway - 1.7 * swayV + Math.max(-9, Math.min(9, v)) * 3.2 + shake * Math.sin(clock * 21) * 16) * dt; sway = Math.max(-.9, Math.min(.9, sway + swayV * dt)); }
    pose();
  }
  return {
    root, /** the parts, once it has loaded (before that: empty things that are never drawn) */
    get leafL() { return part.leafL; }, get leafR() { return part.leafR; }, get latch() { return part.latch; }, get ready() { return ready; },
    /** the latch's turned-up tip in the world: where a bird sets down */
    tip: (out = new T.Vector3()) => { root.updateWorldMatrix(true, true); return part.latch === none ? out.set(cx + .547, o.ground() + 1.963, cz + .179) : part.latch.localToWorld(out.set(1.207, .223, -.096)); },
    get state() { return { ready, there: root.visible, open, opening: +opening.toFixed(2), latch: +k.latch.toFixed(2), leaves: +k.leaves.toFixed(2), shake: +shake.toFixed(2), rail: +railK.toFixed(2) /* (task ST1) */, held: !!middle, sides: sides.length }; },
    /** (task ST1, A1) the morning's rail while it stands across the opening: its solid, and how high it is over the paving (src/city/leap-place.ts) */
    get railed() { return railHold ? { box: railHold as { minX: number; maxX: number; minZ: number; maxZ: number }, top: W.rail.top } : null; },
    set, tick,
  };
}
export type WayDoor = ReturnType<typeof buildWayDoor>;
