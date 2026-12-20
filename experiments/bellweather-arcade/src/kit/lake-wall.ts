import * as T from 'three';

// A lake that bends up into the sky (task FL1): one great curved sheet of water rising behind a place, from below the
// horizon up and over, with its far shore hanging overhead in the sun and small riders on wakes going up and down it.
// A view like the inside of a turning world: the water flows along the bend, brightens and pales with height into the
// sky's haze, and at the top the far shore's terraces and trees hang from it, lit.
// Built to stay in a level: three draws (the sheet, the shore's buildings, its trees; the riders' wakes are in the sheet's
// shader, their sails one instanced draw), no textures, no per-frame allocation. It is far: its vertices beyond the
// camera's far plane are drawn at the far plane instead of being cut (so a level's short far plane keeps it whole),
// and it writes no depth a near thing could lose to. Game-agnostic: a game gives where its foot is, which way it rises,
// its size and its colours (see LakeWallOpts); each frame `tick(t, light?)`.

export interface LakeWallOpts {
  /** the middle of the wall's foot (where the water starts to bend up), world metres */
  foot: [number, number, number];
  /** the direction (x, z) it rises away from the viewer */
  toward: [number, number];
  /** the bend's radius (m); how far round it goes (radians: ~1.6 is a quarter turn and overhead, more leans back over) */
  radius: number; sweep: number;
  /** how wide it is across (m); and how much of each end (0 … .5 of the width) fades into the sky behind it */
  width: number; ends?: number;
  colors?: { land?: string; landLit?: string; deep?: string; mid?: string; high?: string; foam?: string; haze?: string; sunlit?: string; shore?: string; trees?: string[] };
  /** how much of the wall's top is the far shore (0 … 1 of the sweep), and how many buildings and trees it holds */
  shore?: { from?: number; buildings?: number; trees?: number; seed?: number };
  /** riders on the face (0 … 6): each goes along the bend and across, leaving a wake */
  riders?: number;
  /** 0 … 1: how much the sheet mixes into the haze colour toward its edges and top */
  haze?: number;
}

const rand = (seed: number) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const MAX_RIDERS = 6;

const VERT = /* glsl */`
  uniform float uR, uSweep, uW;
  uniform vec3 uFoot, uToward, uAcross;
  varying vec2 vUv; varying vec3 vW; varying float vDist;
  void main(){
    vUv = uv;
    float th = uv.y * uSweep;
    vec3 p = uFoot + uAcross * ((uv.x - .5) * uW) + uToward * (uR * sin(th)) + vec3(0., uR * (1. - cos(th)), 0.);
    vW = p;
    vec4 mv = viewMatrix * vec4(p, 1.);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
    // far: past the far plane it is drawn on it, not cut away
    gl_Position.z = min(gl_Position.z, gl_Position.w * .99995);
  }`;

const FRAG = /* glsl */`
  uniform float uTime, uSweep, uHaze, uW, uR, uEnds, uShore; uniform vec3 uLand, uLandLit;
  uniform vec3 uDeep, uMid, uHigh, uFoam, uHazeCol, uSunlit, uSunCol;
  uniform vec4 uRiders[${MAX_RIDERS}];
  uniform int uRiderN;
  varying vec2 vUv; varying vec3 vW; varying float vDist;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  void main(){
    float v = vUv.y, u = vUv.x;
    // metres along and across
    vec2 m = vec2((u - .5) * uW, v * uSweep * uR);
    // the water runs down the bend: long streaks along it, broken by a slower swell; painted in bands
    float flow = n2(vec2(m.x * .018, m.y * .0035 + uTime * .05)) * .6 + n2(vec2(m.x * .06, m.y * .011 + uTime * .12)) * .4;
    float streak = smoothstep(.7, .95, n2(vec2(m.x * .03, m.y * .0012 + uTime * .03)));
    float band = mix(flow, floor(flow * 5.) / 5., .35);
    vec3 c = mix(uDeep, uMid, smoothstep(.0, .35, v));
    c = mix(c, uHigh, smoothstep(.35, .9, v));
    c *= .9 + .2 * band;
    c = mix(c, uHigh, streak * .1 * (1. - smoothstep(.75, 1., v)));
    // the foot: a white seam where the flat lake begins to climb
    c = mix(c, uFoam, (1. - smoothstep(.0, .035, v)) * .5);
    // the sunlit top, where the far shore is
    float top = smoothstep(.62, .98, v);
    c = mix(c, uSunlit, top * .18);
    // the far shore: land past the water's edge (sun on it), a bright line where the water meets it
    float edgeN = n2(vec2(m.x * .004, 3.1)) * .03;
    float land = smoothstep(uShore + edgeN, uShore + edgeN + .004, v);
    float lightK = n2(vec2(m.x * .01, m.y * .01)) * .5 + .5;
    c = mix(c, mix(uLand, uLandLit, lightK), land);
    c = mix(c, uFoam, (1. - smoothstep(0., .006, abs(v - uShore - edgeN))) * .7);
    // a glint along the face where the sun skims it
    float glint = pow(n2(vec2(m.x * .09 + uTime * .15, m.y * .03 - uTime * .05)), 18.) * smoothstep(.62, .82, n2(vec2(m.x * .003 + 7., m.y * .002))) * (1. - land) * 1.4;
    c += uSunCol * glint * .9;
    // riders: a bright sail and a widening V of foam behind each
    for (int i = 0; i < ${MAX_RIDERS}; i++) {
      if (i >= uRiderN) break;
      vec4 r = uRiders[i];
      vec2 d = vec2((u - r.x) * uW, (v - r.y) * uSweep * uR);
      vec2 dir = vec2(cos(r.z), sin(r.z)), side = vec2(-dir.y, dir.x);
      float back = -dot(d, dir), off = abs(dot(d, side));
      float wake = step(0., back) * smoothstep(r.w * 70., 0., back) * smoothstep(.9, .2, abs(off - back * .12));
      c = mix(c, uFoam, clamp(wake, 0., 1.) * .6 * (1. - land));
    }
    // haze: with distance, toward the edges and up into the sky
    float edge = smoothstep(.5 - uEnds * 1.6, .5, abs(u - .5));
    float far = 1. - exp(-vDist * .0011);
    // (the foot stays dark and blue: the haze gathers up the wall, toward the sky)
    float hz = clamp(uHaze * (far * (.25 + .55 * v) + edge * .6 + top * .15), 0., 1.);
    c = mix(c, uHazeCol, hz);
    // its ends fade into the sky drawn behind it (it is drawn just after the sky, blended, before anything solid)
    float alpha = 1. - smoothstep(.5 - uEnds, .5, abs(u - .5));
    gl_FragColor = vec4(c, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function buildLakeWall(scene: T.Object3D, o: LakeWallOpts) {
  const C = o.colors ?? {}, col = (s: string | undefined, d: string) => new T.Color(s ?? d);
  const root = new T.Group(); root.name = 'lake-wall'; scene.add(root);
  const foot = new T.Vector3(...o.foot), toward = new T.Vector3(o.toward[0], 0, o.toward[1]).normalize(), across = new T.Vector3(toward.z, 0, -toward.x);
  const riders = Math.min(MAX_RIDERS, o.riders ?? 4);
  const U = {
    uR: { value: o.radius }, uSweep: { value: o.sweep }, uW: { value: o.width }, uFoot: { value: foot }, uToward: { value: toward }, uAcross: { value: across },
    uTime: { value: 0 }, uHaze: { value: o.haze ?? .8 }, uEnds: { value: Math.min(.5, Math.max(.01, o.ends ?? .15)) }, uShore: { value: o.shore?.from ?? .84 }, uLand: { value: col(C.land, '#5f7f45') }, uLandLit: { value: col(C.landLit, '#c9b46a') },
    uDeep: { value: col(C.deep, '#1b7f9c') }, uMid: { value: col(C.mid, '#2fc4c4') }, uHigh: { value: col(C.high, '#9fe6dc') }, uFoam: { value: col(C.foam, '#f4fbff') },
    uHazeCol: { value: col(C.haze, '#bcd9f2') }, uSunlit: { value: col(C.sunlit, '#ffe9c4') }, uSunCol: { value: new T.Color('#fff2d6') },
    uRiders: { value: Array.from({ length: MAX_RIDERS }, () => new T.Vector4()) }, uRiderN: { value: riders },
  };
  // (blended though not 'transparent': it stays in the solid list, drawn right after the sky by its render order, so the cloud
  // sea and everything else are drawn over it)
  const sheetMat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, depthWrite: false, fog: false,
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
  const sheet = new T.Mesh(new T.PlaneGeometry(1, 1, 96, 72), sheetMat); sheet.name = 'lake-wall-sheet'; sheet.frustumCulled = false; sheet.renderOrder = -5;
  // (the plane's own positions are ignored: the shader bends it from its uv; uv.y 0 is the foot)
  root.add(sheet);

  // a point on the wall (u across 0 … 1, v up the bend 0 … 1, lift off the water toward the bend's middle, m)
  const at = (u: number, v: number, lift: number, out = new T.Vector3()) => {
    const th = v * o.sweep, R = o.radius - lift;
    return out.copy(foot).addScaledVector(across, (u - .5) * o.width).addScaledVector(toward, R * Math.sin(th)).setY(foot.y + o.radius - R * Math.cos(th));
  };
  // the way "up" for something standing on the wall at v: toward the bend's middle
  const upAt = (v: number, out = new T.Vector3()) => { const th = v * o.sweep; return out.copy(toward).multiplyScalar(-Math.sin(th)).setY(Math.cos(th)).normalize(); };

  // ── the far shore: white terraced buildings and red and pink trees, hanging from the top of the wall ──
  const S = o.shore ?? {}, from = S.from ?? .84, r = rand(S.seed ?? 4000), spread = Math.max(.1, 1 - 2.2 * (o.ends ?? .15));
  // far things on the wall: lit by the sun like the rest of the world, hazed toward the sky by `hazeK`, drawn at the far plane
  const hazeK = { value: .42 };
  const farMat = (c: T.Color, lit = true, k = hazeK) => {
    const m = lit ? new T.MeshLambertMaterial({ color: c, fog: false }) : new T.MeshBasicMaterial({ color: c, fog: false });
    m.onBeforeCompile = sh => {
      sh.uniforms.uHazeCol = U.uHazeCol; sh.uniforms.uHazeK = k;
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  gl_Position.z = min(gl_Position.z, gl_Position.w * .99994);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHazeCol; uniform float uHazeK;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeCol, uHazeK);');
    };
    return m;
  };
  const shoreCol = col(C.shore, '#f6efe4'), sunlit = U.uSunlit.value;
  const bGeo = new T.BoxGeometry(1, 1, 1); bGeo.translate(0, .5, 0);
  const nB = S.buildings ?? 900, nT = S.trees ?? 1200;
  const bMat = farMat(new T.Color(1, 1, 1)), buildings = new T.InstancedMesh(bGeo, bMat, nB); buildings.name = 'lake-wall-shore';
  const tGeo = new T.IcosahedronGeometry(1, 1), tMat = farMat(new T.Color(1, 1, 1)), trees = new T.InstancedMesh(tGeo, tMat, nT); trees.name = 'lake-wall-trees';
  const q = new T.Quaternion(), up = new T.Vector3(), m4 = new T.Matrix4(), p = new T.Vector3(), s = new T.Vector3(), yUp = new T.Vector3(0, 1, 0), spin = new T.Quaternion(), cc = new T.Color();
  const treeCols = (C.trees ?? ['#e2443c', '#f0607a', '#d8304a', '#f59aa8']).map(x => new T.Color(x));
  // the shore's towns: terraces in clusters along the water's edge and up the far land
  const towns: [number, number][] = []; for (let i = 0; i < 40; i++) towns.push([.5 + (r() - .5) * spread, from + (1 - from) * Math.pow(r(), 1.4)]);
  for (let i = 0; i < nB; i++) {
    const [tu, tv] = towns[Math.floor(r() * towns.length)], u = tu + (r() - .5) * .02, v = Math.min(1, Math.max(from - .01, tv + (r() - .5) * .03));
    const h = 3 + r() * 10 * (1.4 - (v - from) / (1 - from) * .7);
    at(u, v, -.5, p); upAt(v, up); q.setFromUnitVectors(yUp, up); spin.setFromAxisAngle(yUp, Math.round(r() * 4) * Math.PI / 2 + (r() - .5) * .2); q.multiply(spin);
    s.set(3 + r() * 8, h, 3 + r() * 6); m4.compose(p, q, s); buildings.setMatrixAt(i, m4);
    cc.copy(shoreCol).lerp(sunlit, r() * .35); buildings.setColorAt(i, cc);
  }
  const spots: [number, number][] = []; for (let i = 0; i < 160; i++) spots.push([.5 + (r() - .5) * spread, from - .02 + (1.02 - from) * r()]);
  for (let i = 0; i < nT; i++) {
    // in groves: round a few spots, thicker toward the water's edge
    const [su, sv] = spots[Math.floor(r() * spots.length)], u = su + (r() - .5) * .01, v = Math.min(1, sv + (r() - .5) * .02);
    at(u, v, -1, p); upAt(v, up); const k = 1.6 + r() * 3.2; p.addScaledVector(up, k * .6); q.setFromUnitVectors(yUp, up);
    s.set(k * 1.3, k * .8, k * 1.2); m4.compose(p, q, s); trees.setMatrixAt(i, m4);
    cc.copy(treeCols[Math.floor(r() * treeCols.length)]); trees.setColorAt(i, cc);
  }
  buildings.instanceMatrix.needsUpdate = true; trees.instanceMatrix.needsUpdate = true;
  buildings.frustumCulled = trees.frustumCulled = false; buildings.renderOrder = trees.renderOrder = -4;
  root.add(buildings, trees);

  // ── riders: small bright sails going along the wall, each with its wake drawn in the sheet ──
  const sailGeo = new T.BufferGeometry(); sailGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 1.6, -.7, 0, -1, .7, 0, -1, 0, 2.2, -.6], 3)); sailGeo.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 1, 1, 3, 2]);
  const sails = new T.InstancedMesh(sailGeo, farMat(new T.Color('#fff4e2'), false, { value: .15 }), Math.max(1, riders)); sails.name = 'lake-wall-riders'; sails.frustumCulled = false; sails.renderOrder = -4; sails.count = riders;
  root.add(sails);
  const aV = new T.Vector3(), tV = new T.Vector3(), fV = new T.Vector3();
  const rideOf = Array.from({ length: riders }, (_, i) => ({ u0: .25 + .5 * (i / Math.max(1, riders - 1)) + (r() - .5) * .08, v0: .12 + r() * .5, sp: (.004 + r() * .004) * (i % 2 ? 1 : -1), sw: .02 + r() * .03, ph: r() * 6.28, size: 2.2 + r() * 1.6 }));

  const api = {
    root, at, upAt,
    /** the haze colour the wall fades into (match the sky behind it) */
    set haze(c: T.Color) { U.uHazeCol.value.copy(c); },
    /** the time, and optionally the sun's colour (a glint along the face) and the sky's haze */
    tick(t: number, light?: { sunColor?: T.Color; haze?: T.Color }) {
      U.uTime.value = t;
      if (light?.sunColor) U.uSunCol.value.copy(light.sunColor);
      if (light?.haze) U.uHazeCol.value.copy(light.haze);
      for (let i = 0; i < riders; i++) {
        const R = rideOf[i], v = .06 + ((R.v0 + t * R.sp) % .7 + .7) % .7, u = R.u0 + Math.sin(t * .25 + R.ph) * R.sw;
        const du = Math.cos(t * .25 + R.ph) * R.sw * .25 * o.width, dv = R.sp * o.sweep * o.radius;   // metres a second, across and along
        U.uRiders.value[i].set(u, v, Math.atan2(dv, du), 1);
        at(u, v, -.5, p); upAt(v, up); q.setFromUnitVectors(yUp, up);
        // the sail's nose along the way it goes
        const along = aV.copy(across).multiplyScalar(du).addScaledVector(tV.copy(toward).multiplyScalar(Math.cos(v * o.sweep)).setY(Math.sin(v * o.sweep)), dv).normalize();
        const fwd = fV.set(0, 0, 1).applyQuaternion(q); spin.setFromUnitVectors(fwd, along.projectOnPlane(up).normalize()); q.premultiply(spin);
        s.setScalar(R.size); m4.compose(p, q, s); sails.setMatrixAt(i, m4);
      }
      sails.instanceMatrix.needsUpdate = true;
    },
    set visible(v: boolean) { root.visible = v; },
    get visible() { return root.visible; },
  };
  api.tick(0);
  return api;
}
export type LakeWall = ReturnType<typeof buildLakeWall>;
