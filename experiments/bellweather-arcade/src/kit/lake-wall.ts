import * as T from 'three';
import { runLakeWallAddOns } from './wall-spray';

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
  /** write the sheet's depth (default no: everything, the cloud sea too, is drawn over it) */
  depthWrite?: boolean;
  /** the direction (x, z) it rises away from the viewer */
  toward: [number, number];
  /** the bend's radius (m); how far round it goes (radians: ~1.6 is a quarter turn and overhead, more leans back over) */
  radius: number; sweep: number;
  /** how wide it is across (m); and how much of each end (0 … .5 of the width) fades into the sky behind it */
  width: number; ends?: number;
  colors?: { garden?: string; path?: string; shade?: string; shallow?: string; reflect?: string; roof?: string; land?: string; landLit?: string; deep?: string; mid?: string; high?: string; foam?: string; haze?: string; sunlit?: string; shore?: string; trees?: string[] };
  /** how much of the wall's top is the far shore (0 … 1 of the sweep), and how many buildings and trees it holds */
  shore?: { from?: number; buildings?: number; trees?: number; seed?: number;
    /** (OA1) how big its buildings and trees are (x their size at 1: 3-11 m houses), cypresses (tall dark cones) among
     *  them, the roofs' colour, and how many towns the houses gather into */
    scale?: number; cypresses?: number; towns?: number;
    /** (OA1) the share of the wall's length (0 … 1) the towns gather in, round its middle (default: all but its ends) */
    spread?: number;
    /** (OA1) how far its houses and trees fade toward the sky's haze (0 … 1; default .42) */
    haze?: number };
  /** (OA1) the riders' size (m) and their wakes' length (m) */
  rider?: { size?: number; wake?: number };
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
  uniform float uTime, uSweep, uHaze, uW, uR, uEnds, uShore, uSpread, uEbb /* (task ST4) 1: its near side runs out in tongues; 0: it goes on (a game's own nearer water made of this shader) */; uniform vec3 uLand, uLandLit, uGarden, uPath, uShade, uShallow, uReflect;
  uniform vec3 uDeep, uMid, uHigh, uFoam, uHazeCol, uSunlit, uSunCol;
  uniform vec4 uRiders[${MAX_RIDERS}];
  uniform int uRiderN; uniform float uWake, uMask, uLight;
  varying vec2 vUv; varying vec3 vW; varying float vDist;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
  // a line of half-width w (m) at distance d (m), kept smooth and faded (not lost to shimmer) where it is thinner than a pixel
  float aline(float d, float w){ float aa = max(fwidth(d), 1e-4); return (1. - smoothstep(w, w + aa, d)) * min(1., 2. * w / aa); }
  void main(){
    float v = vUv.y, u = vUv.x;
    // metres along and across
    vec2 m = vec2((u - .5) * uW, v * uSweep * uR);
    // (task ST4, V7-06, V7-21) its near side runs out in tongues: it writes its depth, so what lies behind it began along one ruled line
    float ebb = m.y - (3. + 21. * n2(vec2(m.x * .021, 2.7)) + 8. * n2(vec2(m.x * .083, 6.1)) + 4. * n2(vec2(m.x * .31, m.y * .12)));
    if (uEbb > .5 && ebb < 0.) discard;
    // (OA1 second pass) the waterline wanders a little; lift runs 0 at the foot to 1 at the shore
    float sh = uShore + (n2(vec2(m.x * .004, 3.1)) - .5) * .02 + (n2(vec2(m.x * .021, 7.7)) - .5) * .006;
    float lift = clamp(v / max(sh, .05), 0., 1.);
    float town = smoothstep(.5 + uSpread * .5, .5 + uSpread * .38, abs(u - .5));
    // the water: deep teal at the foot, turquoise, a pale sunlit band under the shore (paintings 34 and 39)
    vec3 c = mix(uDeep, uMid, smoothstep(.0, .55, lift));
    c = mix(c, uHigh, smoothstep(.5, .9, lift));
    c = mix(c, uSunlit, smoothstep(.84, 1., lift) * .4);
    // palette-knife patches: broad soft-edged patches drawn out along the flow, in a few tones (large: calm at 844x390)
    vec2 pk = vec2(m.x * .011, m.y * .0032 + uTime * .003);
    float knife = n2(pk + vec2(n2(pk * 2.1 + 5.), n2(pk * 1.7 - 3.)) * .7);
    float kq = mix(floor(knife * 4.) / 3., knife, .4);
    c *= .9 + .2 * kq;
    c = mix(c, mix(uHigh, uSunlit, .35), smoothstep(.66, .8, knife) * .14 * (1. - lift * .4));
    // slow soft streaks running down the face
    float flow = n2(vec2(m.x * .045, m.y * .0028 + uTime * .025));
    c = mix(c, uFoam, smoothstep(.74, .96, flow) * .09 * (1. - lift * .5));
    // the town's reflection under the shore: long soft vertical streaks, warm and white, stretching down from the waterline
    float rs = n2(vec2(m.x * .085, 2.)), rl = n2(vec2(m.x * .03, 5.));
    float refl = smoothstep(.45, .7, rs) * smoothstep(1. - .22 * (.5 + rl), 1., lift) * town * (1. - step(sh, v));
    c = mix(c, mix(uReflect, uFoam, smoothstep(.55, .75, rl)), refl * .55);
    // pale shallows just under the waterline
    c = mix(c, uShallow, smoothstep(sh - .028, sh, v) * (1. - step(sh, v)) * .55);
    // a few moving glints where the sun catches the face: soft, sparse, slow
    vec2 gc = vec2(m.x / 70., m.y / 110. - uTime * .015), gi = floor(gc), gf = fract(gc) - .5;
    float gh = h1(gi + 17.), glint = step(.88, gh) * (1. - smoothstep(.05, .16, length(gf * vec2(1., 1.6)))) * (.5 + .5 * sin(uTime * 1.1 + gh * 50.));
    // the foot: a white seam where the flat lake begins to climb
    c = mix(c, uFoam, (1. - smoothstep(.0, .03, v)) * .45);
    c = mix(c, uFoam, (1. - smoothstep(.6, 3.5 + 6. * n2(vec2(m.x * .12, 9.)), ebb)) * .85 * uEbb);   // (task ST4) and foam along them
    // the far shore: painted terraces following the curve (cream terrace, garden, ochre path) with brush variation, violet
    // shade under each riser, paths down the slope; the land thins to garden and haze upward
    float land = smoothstep(sh, sh + .003, v);
    float lv = max(0., v - sh) * uSweep * uR;
    float bandF = (lv + (n2(vec2(m.x * .006, 1.3)) - .5) * 26. + (n2(vec2(m.x * .02, lv * .02)) - .5) * 6.) / 12., bi = floor(bandF), bf = fract(bandF);
    float pick = h1(vec2(bi, floor((m.x + bi * 37.) / 110.)));
    vec3 tone = pick < .5 ? uLandLit : (pick < .82 ? uGarden : uPath);
    tone = mix(tone, uGarden, smoothstep(.58, .72, n2(vec2(m.x * .028, lv * .07 + 9.))) * step(pick, .5) * .5);
    tone *= .9 + .18 * n2(vec2(m.x * .05, lv * .18 + bi * 3.));
    tone = mix(tone, uShade, (1. - smoothstep(.0, .22, bf)) * .38);
    tone = mix(tone, uLandLit, smoothstep(.88, .98, bf) * .35);
    float px = abs(fract(m.x / 150. + (n2(vec2(lv * .012, 4.)) - .5) * .25) - .5) * 150.;
    tone = mix(tone, uPath, aline(px, 1.6) * .6);
    tone = mix(tone, mix(uGarden, uHazeCol, .35), smoothstep(80., 260., lv) * .5);
    // the sunlit top
    float top = smoothstep(.62, .98, v);
    c = mix(c, tone, land);
    // a rim of foam on the waterline
    c = mix(c, uFoam, aline(abs(v - sh) * uSweep * uR, 1.4) * .85);
    c += uSunCol * glint * .45 * (1. - land) * smoothstep(.25, .8, lift);
    // riders: fine white V lines of foam that travel with them
    for (int i = 0; i < ${MAX_RIDERS}; i++) {
      if (i >= uRiderN) break;
      vec4 r = uRiders[i];
      vec2 d = vec2((u - r.x) * uW, (v - r.y) * uSweep * uR);
      vec2 dir = vec2(cos(r.z), sin(r.z)), side = vec2(-dir.y, dir.x);
      // (OA1 ninth pass) the wake curves behind its rider (the way it came), not a ruled line
      float back = -dot(d, dir), off = abs(dot(d, side) - sin(back * .05 + float(i) * 1.7) * min(max(back, 0.), uWake) * .14);
      float fade = step(0., back) * (1. - smoothstep(uWake * .3, uWake, back));
      float torn = smoothstep(.3, .62, n2(vec2(back * .16, off * .5 + float(i) * 9.)) * .6 + n2(vec2(back * .5, float(i) * 5.)) * .4), arms = aline(abs(off - back * .16 - (n2(vec2(back * .09, float(i))) - .5) * back * .05), .3 + back * .012) * torn;   // (task ST4, V5-41) foam, torn and opening; it was two ruled lines
      float trail = aline(off, .4 + back * .008) * (1. - smoothstep(0., uWake * .2, back)) * .45 * torn;
      c = mix(c, uFoam, clamp(max(arms, trail) * fade, 0., 1.) * .8 * (1. - land));
    }
    // haze: with distance, toward the edges and up into the sky
    float edge = smoothstep(.5 - uEnds * 1.6, .5, abs(u - .5));
    float far = 1. - exp(-vDist * .0011);
    // (the foot stays dark and blue: the haze gathers up the wall, toward the sky)
    float hz = clamp(uHaze * (far * (.25 + .55 * v) + edge * .6 + top * .15), 0., 1.);
    // (second pass) the light of the hour: dimmer and nearer the sky's colour at dusk or when drained
    c *= mix(.42, 1., uLight); hz = mix(min(1., hz + .35), hz, uLight);
    c = mix(c, uHazeCol, hz);
    // its ends fade into the sky drawn behind it (it is drawn just after the sky, blended, before anything solid)
    float alpha = 1. - smoothstep(.5 - uEnds, .5, abs(u - .5));
    alpha *= 1. - smoothstep(.9, .985, v + (n2(vec2(m.x * .009, 4.7)) - .5) * .06 + (n2(vec2(m.x * .05, lv * .05)) - .5) * .03);   // (task WL1, LW1-D2) the far land thins into the sky (it ended in a straight cut edge)
    gl_FragColor = vec4(c, alpha);
    if (uMask > .5) { gl_FragColor = vec4(1., 0., 1., step(.5, alpha)); return; }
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
    uTime: { value: 0 }, uHaze: { value: o.haze ?? .8 }, uEnds: { value: Math.min(.5, Math.max(.01, o.ends ?? .15)) }, uShore: { value: o.shore?.from ?? .84 }, uSpread: { value: o.shore?.spread ?? Math.max(.1, 1 - 2.2 * (o.ends ?? .15)) },
    uGarden: { value: col(C.garden, '#7f9f6a') }, uPath: { value: col(C.path, '#d8b98a') }, uShade: { value: col(C.shade, '#8a78bd') }, uShallow: { value: col(C.shallow, '#bdf0e4') }, uReflect: { value: col(C.reflect, '#ffd9b8') }, uLand: { value: col(C.land, '#5f7f45') }, uLandLit: { value: col(C.landLit, '#c9b46a') },
    uDeep: { value: col(C.deep, '#1b7f9c') }, uMid: { value: col(C.mid, '#2fc4c4') }, uHigh: { value: col(C.high, '#9fe6dc') }, uFoam: { value: col(C.foam, '#f4fbff') },
    uHazeCol: { value: col(C.haze, '#bcd9f2') }, uSunlit: { value: col(C.sunlit, '#ffe9c4') }, uSunCol: { value: new T.Color('#fff2d6') },
    uRiders: { value: Array.from({ length: MAX_RIDERS }, () => new T.Vector4()) }, uRiderN: { value: riders },
    uEbb: { value: 1 }, uWake: { value: o.rider?.wake ?? 80 }, uMask: { value: 0 }, uLight: { value: 1 },
  };
  // (blended though not 'transparent': it stays in the solid list, drawn right after the sky by its render order, so the cloud
  // sea and everything else are drawn over it)
  // (`depthWrite`: a game whose cloud sea should stop at the wall instead, as a lake the wall rises out of, writes its depth)
  const sheetMat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, depthWrite: !!o.depthWrite, fog: false,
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
  const S = o.shore ?? {}, from = S.from ?? .84, r = rand(S.seed ?? 4000), spread = S.spread ?? Math.max(.1, 1 - 2.2 * (o.ends ?? .15));
  // far things on the wall: lit by the sun like the rest of the world, hazed toward the sky by `hazeK`, drawn at the far plane
  const hazeK = { value: S.haze ?? .42 };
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
  /** (OA1 second pass) make a game's own material one of the wall's far things: hazed toward the sky (more with distance) and
   *  drawn at the far plane past it (its own onBeforeCompile kept) */
  const farPatch = <M extends T.Material>(m: M, k = hazeK): M => {
    // (OA1 fourth pass) the distance comes from a varying of its own (vLkFar), so it compiles on every material kind (a
    // basic material has no vViewPosition); the program key carries the hook it wraps, so two patched materials of one kind
    // with different hooks never share a program (they did: each key was this wrapper's own source)
    const before = m.onBeforeCompile.bind(m), was = m.onBeforeCompile.toString() + '|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => {
      before(sh, r);
      sh.uniforms.uHazeCol = U.uHazeCol; sh.uniforms.uHazeK = k;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLkFar;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vLkFar = -mvPosition.xyz;\n  gl_Position.z = min(gl_Position.z, gl_Position.w * .99994);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHazeCol; uniform float uHazeK; varying vec3 vLkFar;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeCol, clamp(uHazeK + (1. - exp(-length(vLkFar) * .0011)) * .3, 0., 1.));');
    };
    m.customProgramCacheKey = () => was + '|lake-far';
    (m as unknown as { fog: boolean }).fog = false;
    return m;
  };
  const shoreCol = col(C.shore, '#f6efe4'), sunlit = U.uSunlit.value;
  const bGeo = new T.BoxGeometry(1, 1, 1); bGeo.translate(0, .5, 0);
  // (OA1) white walls under coral roofs: the box's top face takes the roof's colour (vertex colours x each house's own)
  { const roof = col(C.roof, '#e9846a'), n = bGeo.attributes.position.count, cs = new Float32Array(n * 3), ny = bGeo.attributes.normal;
    for (let i = 0; i < n; i++) { const top = ny.getY(i) > .5; cs[i * 3] = top ? roof.r : 1; cs[i * 3 + 1] = top ? roof.g : 1; cs[i * 3 + 2] = top ? roof.b : 1; }
    bGeo.setAttribute('color', new T.BufferAttribute(cs, 3)); }
  const K = S.scale ?? 1;
  const nB = S.buildings ?? 900, nT = S.trees ?? 1200;
  const bMat = farMat(new T.Color(1, 1, 1)); bMat.vertexColors = true; const buildings = new T.InstancedMesh(bGeo, bMat, Math.max(1, nB)); buildings.name = 'lake-wall-shore';
  const tGeo = new T.IcosahedronGeometry(1, 1), tMat = farMat(new T.Color(1, 1, 1)), trees = new T.InstancedMesh(tGeo, tMat, Math.max(1, nT)); trees.name = 'lake-wall-trees';
  const q = new T.Quaternion(), up = new T.Vector3(), m4 = new T.Matrix4(), p = new T.Vector3(), s = new T.Vector3(), yUp = new T.Vector3(0, 1, 0), spin = new T.Quaternion(), cc = new T.Color();
  const treeCols = (C.trees ?? ['#e2443c', '#f0607a', '#d8304a', '#f59aa8']).map(x => new T.Color(x));
  // the shore's towns: terraces in clusters along the water's edge and up the far land
  const towns: [number, number][] = []; for (let i = 0; i < (S.towns ?? 40); i++) towns.push([.5 + (r() - .5) * spread, from + (1 - from) * Math.pow(r(), 2.2)]);
  for (let i = 0; i < nB; i++) {
    const [tu, tv] = towns[Math.floor(r() * towns.length)], u = tu + (r() - .5) * .02, v = Math.min(1, Math.max(from - .01, tv + (r() - .5) * .03));
    const h = 3 + r() * 10 * (1.4 - (v - from) / (1 - from) * .7);
    at(u, v, -.5, p); upAt(v, up); q.setFromUnitVectors(yUp, up); spin.setFromAxisAngle(yUp, Math.round(r() * 4) * Math.PI / 2 + (r() - .5) * .2); q.multiply(spin);
    s.set((3 + r() * 8) * K, h * K, (3 + r() * 6) * K); m4.compose(p, q, s); buildings.setMatrixAt(i, m4);
    cc.copy(shoreCol).lerp(sunlit, r() * .35); buildings.setColorAt(i, cc);
  }
  const spots: [number, number][] = []; for (let i = 0; i < 160; i++) spots.push([.5 + (r() - .5) * spread, from - .02 + (1.02 - from) * Math.pow(r(), 1.6)]);
  for (let i = 0; i < nT; i++) {
    // in groves: round a few spots, thicker toward the water's edge
    const [su, sv] = spots[Math.floor(r() * spots.length)], u = su + (r() - .5) * .01, v = Math.min(1, sv + (r() - .5) * .02);
    at(u, v, -1, p); upAt(v, up); const k = (1.6 + r() * 3.2) * Math.sqrt(K); p.addScaledVector(up, k * .6); q.setFromUnitVectors(yUp, up);
    s.set(k * 1.3, k * .8, k * 1.2); m4.compose(p, q, s); trees.setMatrixAt(i, m4);
    cc.copy(treeCols[Math.floor(r() * treeCols.length)]); trees.setColorAt(i, cc);
  }
  // (OA1) cypresses: tall dark cones among the houses
  const nC = S.cypresses ?? 0, cGeo = new T.ConeGeometry(1, 1, 6); cGeo.translate(0, .5, 0);
  const cyp = new T.InstancedMesh(cGeo, farMat(new T.Color('#2f5e3a')), Math.max(1, nC)); cyp.name = 'lake-wall-cypresses'; cyp.count = nC;
  for (let i = 0; i < nC; i++) {
    const [su, sv] = towns[Math.floor(r() * towns.length)], u = su + (r() - .5) * .03, v = Math.min(1, Math.max(from, sv + (r() - .5) * .04));
    at(u, v, -.5, p); upAt(v, up); q.setFromUnitVectors(yUp, up); const hh = (5 + r() * 5) * K;
    s.set(hh * .16, hh, hh * .16); m4.compose(p, q, s); cyp.setMatrixAt(i, m4);
  }
  buildings.instanceMatrix.needsUpdate = true; trees.instanceMatrix.needsUpdate = true; cyp.instanceMatrix.needsUpdate = true;
  buildings.frustumCulled = trees.frustumCulled = cyp.frustumCulled = false; buildings.renderOrder = trees.renderOrder = cyp.renderOrder = -4;
  buildings.count = nB; trees.count = nT;
  if (nB) root.add(buildings); if (nT) root.add(trees); if (nC) root.add(cyp);

  // ── riders: small bright sails going along the wall, each with its wake drawn in the sheet ──
  const sailGeo = new T.BufferGeometry(); sailGeo.setAttribute('position', new T.Float32BufferAttribute([0, .1, 1.7, -.34, .1, .2, .34, .1, .2, 0, .1, -1.1, 0, -.1, .2, /* the sail: luff, belly, leech */ 0, .3, .5, .3, 1.1, .1, 0, 2.5, -.2, .16, 1.3, -.7, 0, .4, -1.15, .34, .7, -.4], 3)); sailGeo.setIndex([0, 1, 4, 0, 4, 2, 1, 3, 4, 4, 3, 2, 0, 2, 3, 0, 3, 1, 5, 6, 10, 6, 7, 8, 6, 8, 10, 10, 8, 9, 5, 10, 9]);   // (task ST4, V5-41: a hull and a sail with a belly; it was a bare tetrahedron)
  sailGeo.setAttribute('color', new T.Float32BufferAttribute([.8, .3, .3, .7, .2, .24, .7, .2, .24, .5, .14, .2, .4, .12, .18, 1, .92, .82, 1, 1, 1, 1, .96, .88, .86, .74, .72, .8, .62, .62, 1, .95, .9], 3));
  const sails = new T.InstancedMesh(sailGeo, farMat(new T.Color('#fff4e2'), false, { value: .15 }), Math.max(1, riders)); { const M = sails.material as T.MeshBasicMaterial; M.vertexColors = true; M.side = T.DoubleSide; } /* (task ST4) */ sails.name = 'lake-wall-riders'; sails.frustumCulled = false; sails.renderOrder = -4; sails.count = riders;
  root.add(sails);
  const aV = new T.Vector3(), tV = new T.Vector3(), fV = new T.Vector3();
  const rs = o.rider?.size ?? 2.2, rideOf = Array.from({ length: riders }, (_, i) => ({ u0: .42 + .16 * (i / Math.max(1, riders - 1)) + (r() - .5) * .04, v0: .08 + r() * .3, sp: (.004 + r() * .004) * (i % 2 ? 1 : -1), sw: .006 + r() * .01, ph: r() * 6.28, size: rs * (1 + r() * .7) }));

  // (OA1 second pass) a frame standing on the wall at (u, v): y toward the bend's middle (up for things on it), z down the
  // bend toward the foot (a house's front faces the water), turned by `yaw` about y; scaled by `k`
  const fx = new T.Vector3(), fy = new T.Vector3(), fz = new T.Vector3(), fq = new T.Quaternion(), fs = new T.Vector3(), fp = new T.Vector3(), fm = new T.Matrix4();
  // `upright`: stood on its back against the wall instead, its own up along the bend away from the foot and its front toward
  // the bend's middle (the viewer): from below, a town painted on the wall reads upright above its waterline, as the paintings
  // draw it, where houses truly standing on the overhead land would show only their roofs
  const frameAt = (u: number, v: number, lift: number, yaw: number, k: number | T.Vector3, out = new T.Matrix4(), upright = false) => {
    const th = v * o.sweep;
    at(u, v, lift, fp); upAt(v, fy);
    fz.copy(toward).multiplyScalar(-Math.cos(th)).setY(-Math.sin(th)).normalize();
    if (upright) { fx.copy(fz).negate(); fz.copy(fy); fy.copy(fx); }
    fx.crossVectors(fy, fz).normalize();
    fm.makeBasis(fx, fy, fz); fq.setFromRotationMatrix(fm).multiply(spin.setFromAxisAngle(yUp, yaw));
    if (typeof k === 'number') fs.setScalar(k); else fs.copy(k);
    return out.compose(fp, fq, fs);
  };
  const api = {
    root, at, upAt, frameAt, farPatch,
    /** the wall's options as built (for a game placing its own things on it) */
    opts: o,
    /** the haze colour the wall fades into (match the sky behind it) */
    set haze(c: T.Color) { U.uHazeCol.value.copy(c); },
    /** the time, and optionally the sun's colour (a glint along the face) and the sky's haze */
    tick(t: number, light?: { sunColor?: T.Color; haze?: T.Color; light?: number }) {
      U.uTime.value = t;
      if (light?.light !== undefined) U.uLight.value = Math.min(1, Math.max(0, light.light));
      if (light?.sunColor) U.uSunCol.value.copy(light.sunColor);
      if (light?.haze) U.uHazeCol.value.copy(light.haze);
      for (let i = 0; i < riders; i++) {
        const R = rideOf[i], v = .04 + ((R.v0 + t * R.sp) % .45 + .45) % .45, u = R.u0 + Math.sin(t * .25 + R.ph) * R.sw;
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
    /** (OA1, probes) the wall's share of the frame as drawn now: the scene drawn once into a small target with the sheet in a
     *  flat mask colour (everything in front of it hides it as it does on screen), its pixels counted; also its share of the
     *  frame's right half */
    maskShare(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      const size = renderer.getSize(new T.Vector2()), w = Math.max(64, Math.round(size.x / 4)), h = Math.max(32, Math.round(size.y / 4));
      const rt = new T.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4), was = renderer.getRenderTarget();
      U.uMask.value = 1; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px);
      U.uMask.value = 0; renderer.setRenderTarget(was); rt.dispose();
      let n = 0, nr = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (px[i] > 230 && px[i + 1] < 30 && px[i + 2] > 230) { n++; if (x >= w / 2) nr++; } }
      return { frame: +(n / (w * h)).toFixed(3), rightHalf: +(nr / (w * h / 2)).toFixed(3) };
    },
    get visible() { return root.visible; },
  };
  api.tick(0);
  runLakeWallAddOns(api);   // (task WT1: what a game hangs on the wall, kit/wall-spray.ts: the spray at its foot)
  return api;
}
export type LakeWall = ReturnType<typeof buildLakeWall>;
