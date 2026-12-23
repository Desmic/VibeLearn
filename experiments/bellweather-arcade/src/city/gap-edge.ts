import * as T from 'three';
import { sfx } from '../sfx';
import { glowTexture } from '../kit/letter-creature';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { GAP_EDGE as E } from '../worlds/first-words-way-out';

// The ground ends, and you feel it (task PB1; BP1-D4: "no picture there shows that the ground ends"). Behind the door the paving breaks off;
// what is left of an old bridge hangs from its two posts on this side and on the other; gulls turn far below and the mist comes up past them;
// the air can be heard. When he stops there the lens comes up over his shoulder and looks down past him: the drop, the far side, and how far
// it is. His first step takes the view back. Four draws, nothing solid (the ground's own edge stops him, src/facade.ts).

export interface GapEdgeNeeds {
  root: T.Object3D; tier: 'low' | 'medium' | 'high'; ground: () => number; zip: () => T.Vector3;
  /** the door is open and the gap not crossed yet: only then does the lens go there */ open: () => boolean;
  /** somebody else has the lens (a scene, a crossing, a ride) */ busy: () => boolean;
}

export function buildGapEdge(n: GapEdgeNeeds) {
  const g = n.ground(), root = new T.Group(); root.name = 'gap-edge'; root.position.y = g; n.root.add(root);
  let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const tinted = (geo: T.BufferGeometry, top: T.Color, low = top) => { const q = geo.index ? geo.toNonIndexed() : geo, p = q.attributes.position, c = new Float32Array(p.count * 3); q.computeVertexNormals(); const nn = q.attributes.normal;
    for (let i = 0; i < p.count; i++) (nn.getY(i) > .5 ? top : low).toArray(c, i * 3); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.deleteAttribute('uv'); return q; };
  const col = (h: string) => new T.Color(h), C = E.colours, paint = new T.MeshLambertMaterial({ vertexColors: true });

  // the broken lip: paving stones of uneven length over the drop, each tipped a little, their undersides in shade
  const lip: T.BufferGeometry[] = []; let x = E.x[0] - .25;
  while (x < E.x[1] + .25) { const w = .3 + r() * .28, out = .16 + r() * .42, h = .16 + r() * .1, b = new T.BoxGeometry(w - .025, h, .5 + out), top = col(C.stone[Math.floor(r() * 4)]);
    b.rotateX(-.03 - r() * .1 * out); b.rotateY((r() - .5) * .08); b.translate(x + w / 2, -h / 2 - .005, E.edge + .5 - (.5 + out) / 2); lip.push(tinted(b, top, top.clone().lerp(col(C.under), .7))); x += w; }
  // ... and under them the broken bed they lay on
  for (let i = 0; i < 9; i++) { const s = .3 + r() * .4, b = new T.DodecahedronGeometry(s, 0); b.scale(1, .8, .7); b.translate(E.x[0] + r() * (E.x[1] - E.x[0]), -.35 - r() * .9, E.edge + .1 - r() * .12); lip.push(tinted(b, col(C.stone[1]).lerp(col(C.under), .45), col(C.under))); }
  // the posts, on both sides
  const post = (px: number, z: number, h: number, lean: number) => { const b = new T.CylinderGeometry(.065, .085, h, 7); b.rotateZ(lean); b.translate(px, h / 2, z); lip.push(tinted(b, col(C.wood).lerp(col('#ffffff'), .2), col(C.wood)));
    const k = new T.TorusGeometry(.085, .025, 5, 10); k.rotateX(Math.PI / 2); k.translate(px - lean * h * .7, h * .74, z); lip.push(tinted(k, col(C.rope))); };
  for (const px of E.bridge.posts) { post(px, E.edge + .12, .95, (px < E.mid ? 1 : -1) * .09); post(px, E.far - .1, .85, (px < E.mid ? -1 : 1) * .12); }
  const still = new T.Mesh(mergeGeometries(lip)!, paint); still.name = 'gap-edge-stone'; still.receiveShadow = true; still.castShadow = true; root.add(still);

  // what is left of the bridge: planks on two ropes, hanging down the face and stirring in the air
  const hang = (planks: number, side: 1 | -1) => { const gs: T.BufferGeometry[] = [], S = E.bridge.step, L = planks * S + .35;
    for (const px of E.bridge.posts) { const b = new T.CylinderGeometry(.018, .018, L, 5); b.translate(px - E.mid, -L / 2, 0); gs.push(tinted(b, col(C.rope))); const t = new T.CylinderGeometry(.016, .016, .8, 5); t.rotateX(side * .5); t.translate(px - E.mid, .3, side * .16); gs.push(tinted(t, col(C.rope))); }
    for (let i = 0; i < planks; i++) { const whole = i < planks - 1, w = whole ? 1.86 : 1.05, b = new T.BoxGeometry(w, .2, .045); b.rotateZ((r() - .5) * (whole ? .1 : .5)); b.translate(whole ? 0 : -.38, -.3 - i * S, (r() - .5) * .04); gs.push(tinted(b, col(i % 2 ? C.wood : C.woodDark).lerp(col('#ffffff'), .12))); }
    const m = new T.Mesh(mergeGeometries(gs)!, paint); m.castShadow = true; m.position.set(E.mid, -.02, side > 0 ? E.edge - .5 : E.far + .1); m.name = 'gap-edge-old-bridge'; root.add(m); return m; };
  const near = hang(E.bridge.planks[0], 1), far = hang(E.bridge.planks[1], -1);

  // gulls, far below: what flies under one's feet says how high this is
  const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.12, 0, 0, .16, -.62, .2, .1, 0, 0, .16, 0, 0, -.12, .62, .2, .1, 0, .01, -.3, .06, 0, .22, -.06, 0, .22], 3)); wing.computeVertexNormals();
  const gulls = new T.InstancedMesh(wing, new T.MeshBasicMaterial({ color: C.gull, side: T.DoubleSide }), E.gulls.n); gulls.frustumCulled = false; gulls.name = 'gap-edge-gulls'; root.add(gulls);
  const G = Array.from({ length: E.gulls.n }, (_, i) => ({ y: E.gulls.y[0] + (E.gulls.y[1] - E.gulls.y[0]) * i / Math.max(1, E.gulls.n - 1), r: E.gulls.r[0] + r() * (E.gulls.r[1] - E.gulls.r[0]), a: r() * 6.3, w: (.28 + r() * .16) * (i % 3 ? 1 : -1), p: r() * 6 }));
  // the mist: soft points that rise past the edge and thin out as they reach it
  const M = n.tier === 'low' ? Math.round(E.mist / 2) : E.mist, mp = new Float32Array(M * 3), mc = new Float32Array(M * 3), mist = new T.BufferGeometry(), mt = Array.from({ length: M }, () => ({ x: (r() - .5) * 5.2, z: r(), k: r(), v: .05 + r() * .05 }));
  mist.setAttribute('position', new T.BufferAttribute(mp, 3)); mist.setAttribute('color', new T.BufferAttribute(mc, 3));
  const fog = new T.Points(mist, new T.PointsMaterial({ map: glowTexture(), size: 2.6, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3 })); fog.frustumCulled = false; fog.name = 'gap-edge-mist'; root.add(fog);

  const mat = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), white = col(C.mist);
  let clock = 0, stood = 0, k = 0, kick = 0, on = false, breath = 2, airs = 0; const was = new T.Vector3(1e6, 0, 0), eye = new T.Vector3(), look = new T.Vector3(), aim = new T.PerspectiveCamera();
  const atEdge = (z: T.Vector3) => z.x > E.x[0] - .1 && z.x < E.x[1] + .1 && z.z - E.edge < E.lens.at && z.z > E.edge - .2;
  return {
    root,
    /** (0..1) how far the lens has come over the edge */ get lens() { return k; }, get airs() { return airs; },
    /** something passes the edge (a thing thrown over, a solution): the old planks swing */
    stir(by = 1) { kick = Math.max(kick, by); },
    tick(dt: number) {
      clock += dt; kick = Math.max(0, kick - dt * .5); const z = n.zip(), d = Math.hypot(z.x - E.mid, z.z - E.edge), sp = dt > 0 ? Math.hypot(z.x - was.x, z.z - was.z) / dt : 0; was.copy(z);
      root.visible = d < 30; if (!root.visible) return;
      near.rotation.x = .05 + Math.sin(clock * 1.15) * (.05 + kick * .3) + Math.sin(clock * 2.7) * .015; far.rotation.x = -.05 + Math.sin(clock * 1.02 + 1.4) * (.06 + kick * .2);
      G.forEach((b, i) => { b.a += b.w * dt; const flap = Math.sin(clock * 5 + b.p) * Math.max(0, Math.sin(clock * .5 + b.p)); e.set(0, -b.a + (b.w > 0 ? Math.PI : 0), (b.w > 0 ? 1 : -1) * .35, 'YXZ'); q.setFromEuler(e);
        gulls.setMatrixAt(i, mat.compose(v.set(E.mid + Math.cos(b.a) * b.r, b.y + Math.sin(clock * .4 + b.p) * .5, (E.edge + E.far) / 2 + Math.sin(b.a) * b.r * .7), q, s.set(1, .35 + flap * 1.6, 1))); }); gulls.instanceMatrix.needsUpdate = true;
      mt.forEach((b, i) => { b.k = (b.k + b.v * dt * (1 + kick * 2)) % 1; mp[i * 3] = E.mid + b.x + Math.sin(clock * .3 + i) * .4; mp[i * 3 + 1] = -9 + b.k * 8.4; mp[i * 3 + 2] = E.edge - .9 + (E.far - E.edge + 1.4) * b.z; const a = Math.sin(b.k * Math.PI) * .55; mc[i * 3] = white.r * a; mc[i * 3 + 1] = white.g * a; mc[i * 3 + 2] = white.b * a; });
      mist.attributes.position.needsUpdate = true; mist.attributes.color.needsUpdate = true;
      const open = n.open(); if (open && d < E.wind.near && (breath -= dt) < 0) { breath = E.wind.every[0] + Math.random() * (E.wind.every[1] - E.wind.every[0]); sfx.air(); sfx.swell(.8); airs++; }
      // he has stopped at the edge: the lens is asked for; his first step gives it back
      stood = sp < .12 ? stood + dt : sp > E.lens.walk ? 0 : stood; on = open && !n.busy() && atEdge(z) && stood > E.lens.still;
      if (n.busy()) k = 0; else k = Math.max(0, Math.min(1, k + (on ? dt / E.lens.in : -dt / E.lens.out)));
    },
    /** once a frame, after the game's own camera: true while the edge's own picture lies over it. The far side stands high in it, his back low on one side, the drop between */
    frame(cam: T.PerspectiveCamera) {
      if (k <= 0 || n.busy()) return false; const L = E.lens, z = n.zip(), u = k * k * (3 - 2 * k);
      // (inside the opening: between the posts, under the lintel, whichever side of the doorway he stands on)
      const sd = z.x > E.mid ? -1 : 1; eye.set(T.MathUtils.clamp(z.x + sd * L.side, E.x[0] + .55, E.x[1] - .55), z.y + L.up, z.z + L.back); look.set(L.look[0], g + L.look[1], L.look[2]);
      aim.position.copy(eye); aim.lookAt(look); cam.position.lerp(eye, u); cam.quaternion.slerp(aim.quaternion, u); cam.updateMatrixWorld(); return true;
    },
    dispose() { root.removeFromParent(); },
  };
}
export type GapEdge = ReturnType<typeof buildGapEdge>;
