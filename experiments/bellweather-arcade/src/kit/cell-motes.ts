import * as T from 'three';

// The loose plates of a body made of them (task ZN1; the skin itself: kit/cell-skin.ts): small lit six-sided flakes, each with a
// seat on the skin and the seat's own bones, so wherever the body goes its flakes know the way home. All of it moves in the vertex
// shader. A flake lifts off its seat, turns in the air, and comes back; how many are out, how far and how fast are the caller's.
//   - `mTrail` (body space, metres): the air a moving body leaves behind it: flakes that are out stream along it;
//   - `mMake`: flakes off one arm go by its hand to a place, and come home (0 .. 1 over the whole errand);
//   - `mForm`: the body not yet built: each flake comes down a turning stream from `mFrom` to its seat, the lowest first (0 .. 1).
// A flake is never drawn smaller than about a pixel and a half: at a distance they are the edge that is never quite a line.

export interface CellMotesOpts {
  /** the body's meshes (rest pose in the attributes, skinIndex/skinWeight, cellForm) and how likely a seat is at a vertex */
  source: T.SkinnedMesh[]; weight: (x: number, y: number, z: number, loose: number, mesh: number) => number;
  count: number; seed?: number;
  /** which seats go on an errand (body space, rest pose) */
  errand: (x: number, y: number, z: number) => boolean;
  material: T.MeshLambertMaterial; height: number;
}

export function createCellMotes(o: CellMotesOpts) {
  let s = o.seed ?? 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // the seats: vertices drawn by weight
  const cum: number[] = [], who: [number, number][] = []; let sum = 0;
  o.source.forEach((m, k) => { const p = m.geometry.getAttribute('position'), f = m.geometry.getAttribute('cellForm'); for (let i = 0; i < p.count; i++) { const w = o.weight(p.getX(i), p.getY(i), p.getZ(i), f ? f.getZ(i) : 1, k); if (w > 0) { sum += w; cum.push(sum); who.push([k, i]); } } });
  const N = o.count, V = N * 6, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), cor = new Float32Array(V * 2), seed = new Float32Array(V * 4), seat = new Float32Array(V * 4), si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), idx: number[] = [];
  for (let n = 0; n < N; n++) {
    const r = rnd() * sum; let lo = 0, hi = cum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; }
    const [k, i] = who[lo], g = o.source[k].geometry, P = g.getAttribute('position'), Q = g.getAttribute('normal'), I = g.getAttribute('skinIndex'), W = g.getAttribute('skinWeight'), F = g.getAttribute('cellForm');
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), sd = [rnd(), rnd(), rnd(), rnd()], er = o.errand(x, y, z) ? 1 : 0, order = (y / o.height) * .66 + sd[1] * .33, loose = F ? F.getZ(i) : 1;
    for (let c = 0; c < 6; c++) { const v = n * 6 + c, a = c / 6 * Math.PI * 2; pos.set([x, y, z], v * 3); nor.set([Q.getX(i), Q.getY(i), Q.getZ(i)], v * 3); cor.set([Math.cos(a), Math.sin(a)], v * 2); seed.set(sd, v * 4); seat.set([loose, er, order, 0], v * 4);
      for (let b = 0; b < 4; b++) { si[v * 4 + b] = I.getComponent(i, b); sw[v * 4 + b] = W.getComponent(i, b); } }
    const v = n * 6; idx.push(v, v + 1, v + 2, v, v + 2, v + 3, v, v + 3, v + 4, v, v + 4, v + 5);
  }
  const geo = new T.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('mCorner', new T.BufferAttribute(cor, 2)); geo.setAttribute('mSeed', new T.BufferAttribute(seed, 4)); geo.setAttribute('mSeat', new T.BufferAttribute(seat, 4));
  geo.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  const U = {
    mT: { value: 0 }, mLoose: { value: .1 }, mLift: { value: .06 }, mSize: { value: .006 }, mPx: { value: .002 }, mTrail: { value: new T.Vector3() }, mRise: { value: 0 }, mGlow: { value: 0 },
    mA: { value: new T.Color('#fff') }, mB: { value: new T.Color('#fff') }, mLight: { value: new T.Color('#fff') }, mGrey: { value: 0 },
    mMake: { value: -1 }, mShare: { value: .5 }, mHand: { value: new T.Vector3() }, mTo: { value: new T.Vector3() }, mForm: { value: 1 }, mFrom: { value: new T.Vector3(0, 6, 0) }, mStream: { value: .5 },
  };
  const mat = o.material;
  { const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      prev?.call(mat, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec2 mCorner; attribute vec4 mSeed, mSeat; varying vec4 vMote; uniform float mT, mLoose, mLift, mSize, mPx, mRise, mMake, mShare, mForm, mStream; uniform vec3 mTrail, mHand, mTo, mFrom;
        vec3 mBez(vec3 a, vec3 b, vec3 c, float t) { float u = 1. - t; return u * u * a + 2. * u * t * b + t * t * c; }`)
        .replace('#include <skinning_vertex>', `#include <skinning_vertex>
        { vec3 home = transformed, sn = normalize(objectNormal + 1e-4), at = home; float size = 0., glow = 0., tum = 0.;
          vec3 wob = vec3(sin(mT * 1.7 + mSeed.x * 40.), sin(mT * 1.3 + mSeed.y * 40.), sin(mT * 1.9 + mSeed.z * 40.));
          // out and home again
          float n = mT * (.16 + .3 * mSeed.y) + mSeed.z, p = fract(n), away = sin(3.14159 * p), on = step(fract(mSeed.x + floor(n) * .618), mLoose * (.25 + .75 * mSeat.x));
          if (on > .5) { away = pow(max(away, 0.), .8); at += sn * away * mLift * (.35 + 1.3 * mSeed.w) + wob * away * mLift * .3 + mTrail * away * away * (.35 + .9 * mSeed.w) + vec3(0., mRise * away * away, 0.);
            size = mSize * (.6 + .9 * mSeed.w) * smoothstep(0., .18, away); tum = away; glow = away;
            // (from further off, fewer and quieter: each held to a pixel and a half and lit, they made his edges glitter against what stood behind him) (task ZM1)
            float far = smoothstep(2.4, 5.5, -(modelViewMatrix * vec4(home, 1.)).z); glow *= 1. - .6 * far; size *= step(fract(mSeed.w * 7.31 + mSeed.x), 1. - .6 * far); }
          // an errand: by the hand to the thing, and home
          if (mMake >= 0. && mSeat.y > .5 && mSeed.w < mShare) { float q = clamp(mMake * 1.55 - mSeed.y * .55, 0., 1.);
            if (q > 0. && q < 1.) { float len = distance(mHand, mTo);
              if (q < .18) at = mix(home, mHand, smoothstep(0., .18, q)) + sn * sin(q / .18 * 3.14159) * .035;
              else if (q < .55) { float e = (q - .18) / .37; e = e * e * (3. - 2. * e); at = mBez(mHand, mix(mHand, mTo, .5) + vec3(0., .18 + .1 * len, 0.) + wob * .16 * len, mTo + (mSeed.xyz - .5) * .3, e); }
              else { float e = (q - .55) / .45; e = e * e * (3. - 2. * e); at = mBez(mTo + (mSeed.xyz - .5) * .3, mix(mTo, home, .5) + vec3(0., .3, 0.) - wob * .25 * len, home, e); }
              at += wob * .05 * sin(q * 3.14159); size = mSize * (1.7 + 1.9 * mSeed.w) * smoothstep(0., .06, q) * smoothstep(1., .94, q); tum = 1. + q * 4.; glow = 1.6 * (1. - .45 * smoothstep(.55, 1., q)); } }   // (task ZM1: they are still lit on the way home, so they are seen to come back)
          // not built yet: down the stream, the lowest first
          if (mForm < .999) { float q = clamp((mForm * 1.12 - mSeat.z) / .34 + 1., 0., 1.), e = q * q * (3. - 2. * q), a = mSeed.x * 6.283 + e * 7. + mT * .6, rr = mStream * (.25 + .75 * mSeed.w) * (1. - e * .55);
            vec3 st = mix(mFrom, vec3(home.x, mix(mFrom.y, home.y, .5), home.z), e) + vec3(cos(a) * rr, (mSeed.y - .5) * 1.6 * (1. - e) + wob.y * .06, sin(a) * rr);
            at = mix(st, home, e * e); size = mSize * (1.6 + 1.6 * mSeed.w) * smoothstep(0., .1, q) * (1. - smoothstep(.93, 1., q)); tum = (1. - e) * 5. + .2; glow = 1.4 * (1. - e * .6); }
          float dist = -(modelViewMatrix * vec4(at, 1.)).z; size = size > 0. ? max(size, mPx * max(dist, .1) * .85 * smoothstep(0., .4, size / mSize)) : 0.;
          vec3 ax = normalize(mSeed.yzw - .5 + 1e-3), t1 = normalize(cross(sn, ax) + 1e-4), t2 = cross(sn, t1); float r1 = tum * (2. + 5. * mSeed.x) + mT * tum * 1.4, cr = cos(r1), sr = sin(r1);
          vec3 b2 = t2 * cr + sn * sr, fn = normalize(cross(t1, b2)); transformed = at + (t1 * mCorner.x + b2 * mCorner.y) * size;
          vNormal = normalize(normalMatrix * fn); vMote = vec4(mSeed.xy, glow, tum); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 mA, mB, mLight; uniform float mGlow, mGrey; varying vec4 vMote;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 gl = mix(mA, mB, step(.6, vMote.x)); diffuseColor.rgb = mix(mLight, gl, .35 * min(1., mGlow)) * (.85 + .3 * vMote.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .43, .48), mGrey);
            totalEmissiveRadiance += diffuseColor.rgb * .22 + gl * mGlow * vMote.z * (1. - mGrey); }`);
    };
    const k0 = mat.customProgramCacheKey.bind(mat); mat.customProgramCacheKey = () => k0() + '-motes'; }
  const mesh = new T.SkinnedMesh(geo, mat); mesh.name = 'cell-motes'; mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false; mesh.raycast = () => {};
  return {
    mesh, uniforms: U,
    view(heightPx: number, fovDeg: number) { U.mPx.value = 2 * Math.tan(fovDeg * Math.PI / 360) / Math.max(1, heightPx); },
    update(dt: number) { U.mT.value += dt; },
  };
}
export type CellMotes = ReturnType<typeof createCellMotes>;
