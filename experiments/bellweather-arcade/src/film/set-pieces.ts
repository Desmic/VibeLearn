import * as T from 'three';
import { lipFlower } from '../city/lip-leaves';   // (task FM1)

// (task FL1) The opening film's made things: a bridge of light and vine that grows under a walker's foot, small carriers that
// drift with bread and flowers, and a tower of glass flowers spoken up out of the ground. Each grows by a k (0 … 1) so the
// film can play it at its own pace. Original shapes, built from code.

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const glow = (c: string, k: number) => new T.Color(c).multiplyScalar(k);

/** a deck of light with two vines winding along it; it grows from its start (k 0) to its end (k 1) */
export function vineBridge(from: T.Vector3, to: T.Vector3, o: { width?: number; sag?: number; seed?: number } = {}) {
  const root = new T.Group(); root.name = 'film-vine-bridge';
  const w = o.width ?? .8, r = rand(o.seed ?? 7), N = 64;
  const dir = to.clone().sub(from), len = dir.length(); dir.normalize();
  const side = new T.Vector3(-dir.z, 0, dir.x).normalize();
  const at = (u: number, out = new T.Vector3()) => out.copy(from).addScaledVector(dir, u * len).setY(from.y + (to.y - from.y) * u - Math.sin(Math.PI * u) * (o.sag ?? .5));
  // the deck: a ribbon of light, brightest along its middle, revealed up to uK with a bright growing edge
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const p = new T.Vector3();
  for (let i = 0; i <= N; i++) { const u = i / N; at(u, p); for (const s of [-1, 1]) { pos.push(p.x + side.x * s * w / 2, p.y, p.z + side.z * s * w / 2); uv.push(u, (s + 1) / 2); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); dg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); dg.setIndex(idx);
  const U = { uK: { value: 0 }, uT: { value: 0 }, uLen: { value: len } /* (task FM1) */, uCore: { value: glow('#fff3d6', 1.6) }, uEdge: { value: glow('#5fe3d2', 1.2) } };
  const deck = new T.Mesh(dg, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uK, uT, uLen; uniform vec3 uCore, uEdge; varying vec2 vUv;
      void main(){ if (vUv.x > uK) discard; float x = abs(vUv.y - .5) * 2.;
        // (task FM1, V1-23: was a blurred check of grey on white) threads of light laid side by side, drawn on ahead of her; rings where her weight has been; clear between them, so the water is seen through it
        float along = vUv.x * uLen, lean = sin(along * .9) * .05 + sin(along * 2.3 + 1.) * .02, y = vUv.y + lean * (1. - x), lane = y * 11., id = floor(lane), h = fract(sin(id * 91.7) * 4375.5);
        float thread = pow(max(0., 1. - abs(fract(lane) - .5) * 2.), 2.4), flow = .35 + .65 * pow(.5 + .5 * sin(along * (1.6 + h * 1.7) - uT * (2.2 + h * 2.) + h * 40.), 2.);
        float ring = pow(.5 + .5 * sin(along * 7.6 + x * x * 2.2), 14.) * (1. - smoothstep(.55, .95, x)), rim = exp(-pow((x - .93) * 13., 2.));
        vec3 c = mix(uCore, uEdge, clamp(smoothstep(.15, 1., x) * .8 + h * .3, 0., 1.));
        float front = smoothstep(uK - .035, uK, vUv.x) * 1.6;
        float a = .13 + thread * flow * .62 * (1. - x * .35) + ring * .3 + rim * .55 + front * (1. - x * .6);
        gl_FragColor = vec4(c * a, 1.); }` }));
  deck.renderOrder = 6; root.add(deck);
  // the vines: two tubes winding round the deck's edges, and their leaves; they grow with it
  const vineMat = new T.MeshStandardMaterial({ color: '#4f9a52', roughness: .6, emissive: '#1f5f3a', emissiveIntensity: .25 });
  const leafMat = new T.MeshStandardMaterial({ color: '#7cc25a', roughness: .55, side: T.DoubleSide, emissive: '#2c6a2a', emissiveIntensity: .2 });
  const flowerMat = new T.MeshBasicMaterial({ color: glow('#ff7da6', 1.2), toneMapped: false });
  const vines: { m: T.Mesh; n: number }[] = [];
  const leafGeo = new T.PlaneGeometry(.17, .085, 2, 1).translate(.085, 0, 0) /* (task FM1) */, leaves: { m: T.InstancedMesh; u: number[] }[] = [];
  for (const s of [-1, 1]) {
    const pts: T.Vector3[] = [];
    for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * len * 2.2 + (s > 0 ? 0 : Math.PI); at(u, p); pts.push(p.clone().addScaledVector(side, s * (w / 2 + Math.cos(a) * .07)).setY(p.y - .02 + Math.sin(a) * .1)); }
    const tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 240, .017 /* (task FM1, V1-23: was .028) */, 5, false);
    const m = new T.Mesh(tube, vineMat); m.castShadow = false; root.add(m); vines.push({ m, n: tube.index!.count });
    const nL = 230 /* (task FM1, V1-23: was 70) */, inst = new T.InstancedMesh(leafGeo, leafMat, nL), us: number[] = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    for (let i = 0; i < nL; i++) { const u = (i + r()) / nL; us.push(u); const a = u * len * 2.2 + (s > 0 ? 0 : Math.PI); at(u, p).addScaledVector(side, s * (w / 2 + Math.cos(a) * .07)).setY(p.y - .02 + Math.sin(a) * .1);
      e.set(r() * 2 - 1, r() * 6.3, r() * 2 - 1); q.setFromEuler(e); m4.compose(p, q, new T.Vector3(1, 1, 1).multiplyScalar(.8 + r() * .7)); inst.setMatrixAt(i, m4); }
    inst.count = 0; root.add(inst); leaves.push({ m: inst, u: us });
    const fl = new T.InstancedMesh(lipFlower(.075), flowerMat, 14);   // (task FM1, V1-23: flowers, were beads)
    for (let i = 0; i < 14; i++) { const u = (i + .5) / 14; at(u, p).addScaledVector(side, s * (w / 2 + .05)).setY(p.y + .06); m4.makeTranslation(p.x, p.y, p.z); fl.setMatrixAt(i, m4); }
    fl.count = 0; root.add(fl); leaves.push({ m: fl, u: Array.from({ length: 14 }, (_, i) => (i + .5) / 14) });
  }
  let k = 0;
  return {
    root, at, len,
    /** how far it has grown (0 … 1) */
    set k(v: number) { k = Math.max(0, Math.min(1, v)); U.uK.value = k; for (const v2 of vines) v2.m.geometry.setDrawRange(0, Math.floor(v2.n * Math.max(0, k - .03) / 6) * 6);
      for (const L of leaves) { let n = 0; while (n < L.u.length && L.u[n] < k - .05) n++; L.m.count = n; } },
    get k() { return k; },
    tick(t: number) { U.uT.value = t; },
  };
}

/** a thing carried through the air (task FL1 round 2): no tray; the thing itself drifts, held up by a soft light under it
 *  and a few motes trailing (bread, an armful of flowers, a bowl of fruit, a piano) */
export function carrier(cargo: 'bread' | 'flowers' | 'fruit' | 'piano', seed = 1) {
  const r = rand(seed), root = new T.Group(); root.name = 'film-carrier-' + cargo;
  // the light that holds it up: a soft glow under it and a few motes trailing below
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,244,220,.45)'); g.addColorStop(1, 'rgba(255,244,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const held = new T.Sprite(new T.SpriteMaterial({ map: tex, color: glow('#ffe7b8', 1.3), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: .55 }));
  held.scale.setScalar(cargo === 'piano' ? 2.2 : .9); held.position.y = cargo === 'piano' ? -.2 : -.06; root.add(held);
  const motes: T.Sprite[] = [];
  for (let i = 0; i < 6; i++) { const m = new T.Sprite(held.material.clone()); (m.material as T.SpriteMaterial).opacity = .5; m.scale.setScalar(.08 + r() * .06); root.add(m); motes.push(m); }
  root.userData.motes = motes;
  root.userData.tick = (t: number) => { motes.forEach((m, i) => { const k = (t * .6 + i / motes.length) % 1; m.position.set(Math.sin(i * 2.1 + t) * .15, -.1 - k * .6, -k * .5); (m.material as T.SpriteMaterial).opacity = .55 * (1 - k); }); };
  if (cargo === 'bread') {
    const crust = new T.MeshStandardMaterial({ color: '#c47f3a', roughness: .8 }), top = new T.MeshStandardMaterial({ color: '#e0a35a', roughness: .75 });
    const loaf = new T.Mesh(new T.SphereGeometry(.3, 18, 12).scale(1.25, .55, .72), crust); loaf.position.y = .05; root.add(loaf);
    for (let i = 0; i < 3; i++) { const cut = new T.Mesh(new T.CapsuleGeometry(.025, .2, 3, 6).rotateZ(Math.PI / 2).rotateY(.5), top); cut.position.set(-.18 + i * .18, .2, 0); root.add(cut); }
    const loaf2 = new T.Mesh(new T.SphereGeometry(.16, 14, 10).scale(1, .7, 1), crust); loaf2.position.set(.3, -.02, .2); root.add(loaf2);
    const loaf3 = new T.Mesh(new T.SphereGeometry(.14, 14, 10).scale(1.3, .7, 1), crust); loaf3.position.set(-.32, -.04, -.18); root.add(loaf3);
  } else if (cargo === 'flowers') {
    const stemM = new T.MeshStandardMaterial({ color: '#4d8f4f', roughness: .6 }), cols = ['#ff5c86', '#ffcf5c', '#fff4f0', '#f07ab8', '#ff8a4c'];
    const tie = new T.Mesh(new T.TorusGeometry(.05, .018, 6, 14).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#f2e3c4' })); tie.position.y = .02; root.add(tie);
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = r() * .2, h = .3 + r() * .35;
      const st = new T.Mesh(new T.CylinderGeometry(.008, .01, h, 4).translate(0, h / 2, 0), stemM); st.position.set(0, -.18, 0); st.rotation.set(Math.sin(a) * d * 1.8, 0, Math.cos(a) * d * 1.8); root.add(st);
      const fl = new T.Mesh(new T.IcosahedronGeometry(.05 + r() * .03, 0), new T.MeshStandardMaterial({ color: cols[i % cols.length], roughness: .5, emissive: cols[i % cols.length], emissiveIntensity: .25 }));
      fl.position.set(0, h, 0); st.add(fl); }
  } else if (cargo === 'fruit') {
    const bowl = new T.Mesh(new T.SphereGeometry(.26, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.MeshStandardMaterial({ color: '#3d6fa8', roughness: .4, side: T.DoubleSide })); root.add(bowl);
    const cols = ['#ff7a3c', '#ffd24a', '#e23a4a'];
    for (let i = 0; i < 9; i++) { const f = new T.Mesh(new T.SphereGeometry(.08, 10, 8), new T.MeshStandardMaterial({ color: cols[i % 3], roughness: .4 })); f.position.set((r() - .5) * .3, .02 + (i > 5 ? .1 : 0), (r() - .5) * .25); root.add(f); }
  } else {
    // a small upright piano: body, lid, keys, legs
    const wood = new T.MeshStandardMaterial({ color: '#3a1f17', roughness: .35, metalness: .1 }), ivory = new T.MeshStandardMaterial({ color: '#f6f0e2', roughness: .4 }), ebony = new T.MeshStandardMaterial({ color: '#141010', roughness: .4 });
    const box = (w: number, h: number, d: number, m: T.Material, x: number, y: number, z: number) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); root.add(b); return b; };
    box(1.4, 1.15, .55, wood, 0, .3, -.12); box(1.44, .05, .62, wood, 0, .9, -.12);
    box(1.32, .04, .2, ivory, 0, .02, .24); for (let i = 0; i < 18; i++) if (i % 7 !== 2 && i % 7 !== 6) box(.035, .03, .11, ebony, -.6 + i * .07, .055, .2);
    box(1.4, .08, .24, wood, 0, -.04, .24); box(.08, .5, .08, wood, -.62, -.33, .26); box(.08, .5, .08, wood, .62, -.33, .26);
    root.scale.setScalar(.8);
  }
  root.traverse(x => { x.castShadow = true; });
  return root;
}

/** a tower of glass flowers: lilies of glass up a spiral of stems, grown from the ground by k (0 … 1) */
export function glassTower(o: { height?: number; n?: number; seed?: number; glass?: string; stem?: string; heart?: string } = {}) {
  const root = new T.Group(); root.name = 'film-glass-tower';
  const H = o.height ?? 3.4, N = o.n ?? 30, r = rand(o.seed ?? 11);
  const stemM = new T.MeshStandardMaterial({ color: o.stem ?? '#7fb89a', roughness: .35, metalness: .1, emissive: '#2c6a55', emissiveIntensity: .2 });
  // (FL2) clear glass, not a glowing mass: little light of its own (at .45 it bloomed into one white shape over the man), the
  // light in the gold hearts; the cups tinted by the sky through them
  const glassM = new T.MeshStandardMaterial({ color: o.glass ?? '#cdeef2', roughness: .05, metalness: .2, transparent: true, opacity: .38, emissive: o.glass ?? '#9fd8e0', emissiveIntensity: .1, side: T.DoubleSide, depthWrite: false });
  const heartM = new T.MeshBasicMaterial({ color: glow(o.heart ?? '#ffcf78', 1.8), toneMapped: false });
  const cupGeo = new T.LatheGeometry([[0, 0], [.05, .02], [.13, .1], [.2, .22], [.24, .3], [.21, .33]].map(([x, y]) => new T.Vector2(x, y)), 9);
  const petals = new T.LatheGeometry([[0, .02], [.1, .1], [.26, .2], [.34, .22]].map(([x, y]) => new T.Vector2(x, y)), 6);
  const parts: { o: T.Object3D; at: number; s: number }[] = [], stems: T.Object3D[] = [];
  // three great stems twisting up round each other
  for (let s = 0; s < 3; s++) {
    const pts: T.Vector3[] = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = s * 2.09 + u * 4.2; pts.push(new T.Vector3(Math.cos(a) * (.32 - u * .18), u * H * .92, Math.sin(a) * (.32 - u * .18))); }
    const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .045 - s * .008, 6), stemM); root.add(tube); stems.push(tube);
  }
  for (let i = 0; i < N; i++) {
    const u = Math.pow((i + r() * .6) / N, .85), a = i * 2.39996, rad = .38 + (1 - u) * .35 + r() * .2, y = .3 + u * (H - .4);
    const g = new T.Group(); g.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    g.lookAt(new T.Vector3(Math.cos(a) * rad * 3, y + 1.6 + r(), Math.sin(a) * rad * 3)); g.rotateX(Math.PI / 2);
    const k = .7 + r() * .7 + (1 - u) * .4;
    const cup = new T.Mesh(cupGeo, glassM), pet = new T.Mesh(petals, glassM), heart = new T.Mesh(new T.SphereGeometry(.045, 8, 6), heartM);
    pet.position.y = .2; pet.rotation.y = .5; heart.position.y = .12; g.add(cup, pet, heart);
    const twig = new T.Mesh(new T.CylinderGeometry(.012, .018, rad, 4).rotateZ(Math.PI / 2).translate(rad / 2, 0, 0), stemM); twig.position.set(0, y - .06, 0); twig.rotation.y = -a; root.add(twig);
    root.add(g); parts.push({ o: g, at: u * .8, s: k }); parts.push({ o: twig, at: u * .8 - .02, s: 1 });
  }
  // a crown of three at the top
  for (let i = 0; i < 3; i++) { const g = new T.Group(); g.position.set(Math.cos(i * 2.1) * .12, H, Math.sin(i * 2.1) * .12); g.rotation.set(Math.cos(i * 2.1) * .5, 0, Math.sin(i * 2.1) * .5);
    g.add(new T.Mesh(cupGeo, glassM), new T.Mesh(new T.SphereGeometry(.05, 8, 6).translate(0, .12, 0), heartM)); g.scale.setScalar(1.5); root.add(g); parts.push({ o: g, at: .93, s: 1.5 }); }
  let k = 0;
  const set = (v: number) => { k = v; for (const P of parts) { const e = Math.max(0, Math.min(1, (v - P.at) / .14)); const b = e < 1 ? e * e * (3 - 2 * e) * (1 + .18 * Math.sin(e * Math.PI)) : 1; P.o.scale.setScalar(Math.max(1e-4, b * P.s)); P.o.visible = e > 0; } for (const st of stems) { st.scale.set(1, Math.max(1e-4, Math.min(1, v * 1.08)), 1); st.visible = v > 0; } };
  set(0);
  return { root, height: H, get k() { return k; }, set k(v: number) { set(Math.max(0, Math.min(1, v))); } };
}
