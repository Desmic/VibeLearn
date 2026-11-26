import * as T from 'three';

// A sea of cloud below the isles: billowing cumulus tops to the horizon, lit by the sun of the
// moment (warm crowns, cool violet valleys, a silver rim where the sun is behind them), drifting
// slowly, and fading into the sky's own horizon colour far off. The tops are a height field of
// rounded domes on domes (cumulus), ray-marched per pixel and written to the depth buffer, so isles,
// rocks and falls sink into it properly. One full-screen draw; nothing scales with the scene.
// Game-agnostic: a game gives the sea's height band and, each frame, its light (a SkyMood state).

export interface CloudSeaOpts {
  /** the highest crowns and the floor of the valleys (world y) */
  top?: number; base?: number;
  /** metres across one tile of the big domes */
  scale?: number;
  /** march steps (quality) */
  steps?: number;
  /** march at this share of the screen's resolution in its own small target, then lay it over the frame (1: march in the frame itself) */
  res?: number;
  /** drift (m/s) */
  wind?: [number, number];
  /** a lighter shader (off by default; ?sealite=1): the march skips the fine billow, fewer refine and shadow steps,
   *  one normal from three heights. 26 Nov, Intel UHD: the sea cost 6.7-7.3 ms of a 22-28 ms Medium frame; taking the
   *  refine out of the unrolled march loop brought the full shader to 2.8 ms, and this saves only 0.7 ms more on
   *  Medium (0.5 on Low) at a visibly flatter sea, so every tier keeps the full look */
  lite?: boolean;
  /** (tuning on a device) refine and shadow steps, overriding the tier's */
  bisect?: number; shadow?: number;
}

/** the light the sea is drawn in (a SkyMood's live state fits) */
export interface CloudLight {
  sunDir: T.Vector3; sunColor: T.Color; sunIntensity: number;
  zenith: T.Color; mid: T.Color; horizon: T.Color; below: T.Color;
  hemiSky: T.Color; hemiGround: T.Color; glow: T.Color; glowStrength: number;
}

// Cumulus height: rounded domes (nearest of jittered points, a hemisphere over each), four
// octaves summed so domes sit on domes. R: height, G: the same blurred (valley depth), tileable.
function cumulusTexture(N = 256, seed = 7) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const h = new Float32Array(N * N);
  const octaves: [number, number][] = [[4, 1], [8, .55], [16, .3], [32, .14]];
  for (const [cells, amp] of octaves) {
    const pts: number[] = []; for (let i = 0; i < cells * cells; i++) pts.push(rnd(), rnd(), .55 + rnd() * .45);
    const cs = N / cells;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const cx = Math.floor(x / cs), cy = Math.floor(y / cs); let best = 0;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const gx = (cx + ox + cells) % cells, gy = (cy + oy + cells) % cells, k = (gy * cells + gx) * 3;
        const px = (cx + ox + pts[k]) * cs, py = (cy + oy + pts[k + 1]) * cs, r = cs * (.75 + .5 * pts[k + 2]);
        const d2 = ((x - px) ** 2 + (y - py) ** 2) / (r * r);
        if (d2 < 1) best = Math.max(best, Math.sqrt(1 - d2) * pts[k + 2]);
      }
      h[y * N + x] += best * amp;
    }
  }
  let mx = 0; for (const v of h) mx = Math.max(mx, v);
  const blur = new Float32Array(N * N), R = 10;
  // separable box blur, twice (≈ gaussian), wrapping
  const pass = (src: Float32Array, dst: Float32Array, dx: number, dy: number) => {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let a = 0; for (let k = -R; k <= R; k++) a += src[((y + k * dy + N) % N) * N + ((x + k * dx + N) % N)];
      dst[y * N + x] = a / (2 * R + 1);
    }
  };
  const tmp = new Float32Array(N * N); pass(h, tmp, 1, 0); pass(tmp, blur, 0, 1); pass(blur, tmp, 1, 0); pass(tmp, blur, 0, 1);
  const data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { data[i * 4] = Math.round(255 * h[i] / mx); data[i * 4 + 1] = Math.round(255 * blur[i] / mx); data[i * 4 + 2] = 0; data[i * 4 + 3] = 255; }
  const t = new T.DataTexture(data, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const vert = /* glsl */`
  uniform mat4 uProjInv, uCamWorld;
  varying vec3 vDir; varying vec2 vUv;
  void main() {
    vUv = position.xy * .5 + .5;
    vec4 v = uProjInv * vec4(position.xy, 1., 1.);
    vDir = (uCamWorld * vec4(v.xyz / v.w, 0.)).xyz;
    gl_Position = vec4(position.xy, 0., 1.);
  }`;

const frag = /* glsl */`
  uniform sampler2D uH; uniform float uTop, uBase, uScale, uTime, uFar, uUnTone, uExposure;
  uniform vec2 uWind; uniform vec3 uSunDir, uSun, uZenith, uMid, uHorizon, uBelow, uHemiSky, uHemiGround, uGlow;
  uniform float uGlowK; uniform mat3 uInvIn, uInvOut; uniform mat4 uViewProj; uniform vec3 uCam;
  varying vec3 vDir;
  float amp() { return uTop - uBase; }
  // big domes, smaller domes riding on them, a fine billow on top
  vec2 hs(vec2 xz) {
    vec2 a = texture2D(uH, (xz + uWind * uTime) / uScale).rg;
    vec2 b = texture2D(uH, (xz + uWind * uTime * 1.5) / (uScale * .31) + .31).rg;
    vec2 f = texture2D(uH, (xz.yx + uWind * uTime * 2.) / (uScale * .085) + .67).rg;
    return a * .68 + b * .24 + f * .08;
  }
  float hgt(vec2 xz) { return uBase + hs(xz).r * amp(); }
  // the march's own height (LITE, Medium and Low): the big and small domes without the fine billow, two fetches
  // instead of three; the fine billow is 8% of the height and stays in the shading's normal
  #ifdef LITE
  float hgtM(vec2 xz) { return uBase + (texture2D(uH, (xz + uWind * uTime) / uScale).r * .68 + texture2D(uH, (xz + uWind * uTime * 1.5) / (uScale * .31) + .31).r * .24 + .04) * amp(); }
  #else
  float hgtM(vec2 xz) { return hgt(xz); }
  #endif
  vec3 untone(vec3 y) {
    vec3 o = clamp(uInvOut * clamp(y, 0., .8), 0., .8);
    vec3 A = 1. - .983729 * o, B = .0245786 - .432951 * o, C = -(.000090537 + .238081 * o);
    vec3 v = (-B + sqrt(max(B * B - 4. * A * C, 0.))) / (2. * A);
    return max(uInvIn * v, 0.) * .6 / uExposure;
  }
  // the sky's own colour at the horizon in this direction (as kit/sky-mood draws it)
  vec3 skyAt(vec3 rd) {
    vec3 d = normalize(vec3(rd.x, 0., rd.z)); float s = max(dot(d, normalize(uSunDir)), 0.);
    vec3 col = uHorizon + uGlow * uGlowK * (pow(s, 3.) * .35 + pow(s, 24.) * .55);
    // (task H3: the same cap as the sky's horizon band, so the sea fades into it without burning out to white)
    { float lum = dot(col, vec3(.2126, .7152, .0722)); col *= min(1., .8 / max(lum, 1e-3)); }
    return uUnTone > .5 ? untone(col) : col;
  }
  float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  void main() {
    vec3 ro = uCam, rd = normalize(vDir);
    float t0 = 0., t1 = uFar;
    #ifdef OFFSCREEN
    // marched small, laid over the frame by the composite below: no holes, so neighbours blend cleanly
    if ((ro.y > uTop && rd.y >= -1e-4) || (ro.y > uTop && (uTop - ro.y) / rd.y > uFar)) { gl_FragColor = vec4(skyAt(rd), uFar); return; }
    #endif
    if (ro.y > uTop) { if (rd.y >= -1e-4) discard; t0 = (uTop - ro.y) / rd.y; }
    if (rd.y < -1e-4) t1 = min(t1, (uBase - ro.y) / rd.y);
    if (t0 > uFar) discard;
    float t = t0, dt = max(.6, (t1 - t0) / float(STEPS) * .6), prevT = t0;
    float j = ign(gl_FragCoord.xy);
    bool hit = false;
    for (int i = 0; i < STEPS; i++) {
      float tt = t + dt * j;
      vec3 p = ro + rd * tt;
      if (p.y - hgtM(p.xz) < 0.) { hit = true; t = tt; break; }
      prevT = tt; t += dt; dt *= 1.05;
      if (t > t1) break;
    }
    // the crossing refined between the last step above the surface and the first below. Outside the march loop:
    // inside it, the refine was copied into every unrolled step and the shader grew so large that one more refine
    // step cost the Intel UHD 1.5 ms (26 Nov, Medium, looking-back: 3 steps 2.0 ms, 4 steps 3.5 ms)
    if (hit) { float a = prevT, b = t;
      for (int k = 0; k < BISECT; k++) { float m = .5 * (a + b); vec3 q = ro + rd * m; if (q.y - hgtM(q.xz) < 0.) b = m; else a = m; }
      // the middle of what is left, not its inside end: a point sunk under the surface shades itself dark
      t = .5 * (a + b);
    }
    if (!hit) { if (ro.y > uTop) t = t1; else t = min(t1, uFar); }
    vec3 p = ro + rd * t;
    float A = amp();
    vec2 c = hs(p.xz);
    // two normals: the broad form (lighting) and the fine billow (texture)
    float e = 2.5 + t * .008, e2 = .9 + t * .003;
    #ifdef LITE
    // one normal at a middle spacing, from three heights (forward differences): 9 fetches instead of 24
    float em = mix(e, e2, .5), h0 = hgt(p.xz);
    vec3 n = normalize(vec3(h0 - hgt(p.xz + vec2(em, 0.)), em, h0 - hgt(p.xz + vec2(0., em))));
    #else
    vec3 nB = normalize(vec3(hgt(p.xz - vec2(e, 0.)) - hgt(p.xz + vec2(e, 0.)), 2. * e, hgt(p.xz - vec2(0., e)) - hgt(p.xz + vec2(0., e))));
    vec3 nF = normalize(vec3(hgt(p.xz - vec2(e2, 0.)) - hgt(p.xz + vec2(e2, 0.)), 2. * e2, hgt(p.xz - vec2(0., e2)) - hgt(p.xz + vec2(0., e2))));
    vec3 n = normalize(mix(nB, nF, .45));
    #endif
    vec3 L = normalize(uSunDir), V = -rd;
    float sh = 1.;
    if (L.y > .02) { float s = 2.;
      // from just above the surface (26 Nov, Intel UHD: dark specks across the far sea, gone with the shadow off)
      vec3 ps = p + vec3(0., .5 + t * .002, 0.);
      for (int k = 0; k < SHADOW; k++) { vec3 q = ps + L * s; float dq = q.y - hgtM(q.xz); sh = min(sh, clamp(5. * dq / s + .55, 0., 1.)); s *= SHADOW_GROW; if (q.y > uTop) break; } }
    // a soft terminator: clouds scatter light round their shoulders
    float nl = dot(n, L), diff = smoothstep(-.35, .85, nl);
    float crown = clamp((c.r - c.g) * 3. + .5, 0., 1.);
    float hk = clamp((p.y - uBase) / A, 0., 1.);
    float ao = mix(.45, 1., crown) * mix(.6, 1., hk * hk);
    float back = pow(max(dot(rd, L), 0.), 5.), edge = pow(1. - clamp(dot(n, V), 0., 1.), 2.5);
    vec3 sun = uSun * .78;
    vec3 skyUp = mix(uMid, uZenith, .6);
    vec3 shadeCol = mix(skyUp, uHemiGround, .35) * vec3(.78, .78, 1.1);
    // crevices: less light reaches in, and what does is bluer (multiple scattering)
    float cav = mix(.5, 1., smoothstep(.0, 1., crown)) * mix(.7, 1., hk);
    // sunlit where the sun reaches; elsewhere the sky's own cool light (never a muddy darker sun)
    vec3 amb = shadeCol * .62 * ao * mix(.75, 1., clamp(n.y, 0., 1.));
    vec3 col = vec3(.98, .97, 1.) * (amb + sun * diff * sh * cav) + shadeCol * .12 * (1. - cav);
    col += sun * edge * (back * 1.8 + .1) * mix(.4, 1., sh);
    col += uSun * pow(clamp(nl, 0., 1.), 6.) * sh * .25 * crown;     // a bright glint on sunlit crowns
    float far = clamp(1. - exp(-pow(t / 1700., 1.4)), 0., 1.);
    far = max(far, smoothstep(uFar * .6, uFar, t));
    if (ro.y > uTop) far = max(far, smoothstep(-.07, -.004, rd.y) * .85);
    col = mix(col, skyAt(rd), far);
    #ifdef OFFSCREEN
    gl_FragColor = vec4(col, t); return;
    #endif
    gl_FragColor = vec4(col, 1.);
    vec4 clip = uViewProj * vec4(p, 1.);
    gl_FragDepth = clamp((clip.z / clip.w) * .5 + .5, 0., .99999);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// The small march laid over the frame: one fetch a pixel. The depth is rebuilt from the marched distance,
// so the town still sinks into the clouds and far isles still stand in them.
const compFrag = /* glsl */`
  uniform sampler2D tSea; uniform float uTop, uFar; uniform mat4 uViewProj; uniform vec3 uCam;
  varying vec3 vDir; varying vec2 vUv;
  void main() {
    vec3 ro = uCam, rd = normalize(vDir);
    float t0 = 0.;
    if (ro.y > uTop) { if (rd.y >= -1e-4) discard; t0 = (uTop - ro.y) / rd.y; }
    if (t0 > uFar) discard;
    vec4 s = texture2D(tSea, vUv);
    gl_FragColor = vec4(s.rgb, 1.);
    vec4 clip = uViewProj * vec4(ro + rd * max(s.a, t0), 1.);
    gl_FragDepth = clamp((clip.z / clip.w) * .5 + .5, 0., .99999);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function buildCloudSea(scene: T.Scene, o: CloudSeaOpts = {}) {
  const U = {
    uH: { value: cumulusTexture() }, uTop: { value: o.top ?? -10 }, uBase: { value: o.base ?? -62 }, uScale: { value: o.scale ?? 420 },
    uTime: { value: 0 }, uFar: { value: 4000 }, uWind: { value: new T.Vector2(...(o.wind ?? [1.1, .35])) },
    uSunDir: { value: new T.Vector3(.4, .5, -.6) }, uSun: { value: new T.Color('#fff2dc') }, uZenith: { value: new T.Color('#6aa3dc') }, uMid: { value: new T.Color('#a9c9ea') },
    uHorizon: { value: new T.Color('#f3dcc4') }, uBelow: { value: new T.Color('#c8c4e4') }, uHemiSky: { value: new T.Color('#cfe0f7') }, uHemiGround: { value: new T.Color('#8a7fb4') },
    uGlow: { value: new T.Color('#ffd8a8') }, uGlowK: { value: 1 }, uUnTone: { value: 0 }, uExposure: { value: 1 },
    uInvIn: { value: new T.Matrix3().set(.59719, .35458, .04823, .07600, .90834, .01566, .02840, .13383, .83777).invert() },
    uInvOut: { value: new T.Matrix3().set(1.60475, -.53108, -.07367, -.10208, 1.10813, -.00605, -.00327, -.07276, 1.07602).invert() },
    uProjInv: { value: new T.Matrix4() }, uCamWorld: { value: new T.Matrix4() }, uViewProj: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() },
  };
  const res = Math.min(1, Math.max(.2, o.res ?? 1)), small = res < 1;
  const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: vert, fragmentShader: frag, defines: { STEPS: o.steps ?? 48, ...(small ? { OFFSCREEN: 1 } : {}), ...(o.lite ? { LITE: 1, BISECT: o.bisect ?? 4, SHADOW: o.shadow ?? 4, SHADOW_GROW: '3.0' } : { BISECT: o.bisect ?? 6, SHADOW: o.shadow ?? 7, SHADOW_GROW: '1.85' }) }, depthTest: !small, depthWrite: !small, fog: false });
  mat.toneMapped = true;
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  // Small march (lower tiers): the frame's own pass writes depth per pixel, so the graphics card cannot skip
  // the pixels the town covers and marches the whole screen (15 Nov, Intel UHD, Low, the skiff court: 19 of
  // 43 ms). Marched at a share of the resolution in its own target it costs that share squared.
  const rt = small ? new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }) : null;
  const marchScene = small ? new T.Scene() : null;
  const tSea = { value: rt ? rt.texture : null };
  const compMat = small ? new T.ShaderMaterial({ uniforms: { tSea, uTop: U.uTop, uFar: U.uFar, uViewProj: U.uViewProj, uCam: U.uCam, uProjInv: U.uProjInv, uCamWorld: U.uCamWorld }, vertexShader: vert, fragmentShader: compFrag, depthTest: true, depthWrite: true, fog: false }) : null;
  if (compMat) compMat.toneMapped = true;
  const mesh = new T.Mesh(geo, compMat ?? mat); mesh.name = 'cloud-sea'; mesh.frustumCulled = false; mesh.renderOrder = 2;
  if (marchScene) { const m = new T.Mesh(geo, mat); m.frustumCulled = false; marchScene.add(m); }
  const size = new T.Vector2();
  // whichever camera draws it (the player's, a reflection, a portal) supplies the ray
  mesh.onBeforeRender = (r, _s, cam) => {
    const c = cam as T.PerspectiveCamera;
    U.uProjInv.value.copy(c.projectionMatrixInverse); U.uCamWorld.value.copy(c.matrixWorld);
    U.uViewProj.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); U.uCam.value.setFromMatrixPosition(c.matrixWorld);
    if (!rt || !marchScene) return;
    const now = r.getRenderTarget(); const dst = now ? size.set(now.width, now.height) : r.getDrawingBufferSize(size);
    const w = Math.max(8, Math.round(dst.x * res)), h = Math.max(8, Math.round(dst.y * res));
    if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    const xr = r.xr.enabled, sm = r.shadowMap.autoUpdate, ar = r.info.autoReset;
    r.xr.enabled = false; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    r.setRenderTarget(rt); r.render(marchScene, c); r.setRenderTarget(now);
    r.xr.enabled = xr; r.shadowMap.autoUpdate = sm; r.info.autoReset = ar;
  };
  scene.add(mesh);
  return {
    mesh, uniforms: U,
    /** the frame is tone-mapped by a post pass (see SkyMood.untone) */
    untone(on: boolean) { U.uUnTone.value = on ? 1 : 0; },
    tick(t: number, light?: CloudLight, exposure = 1) {
      U.uTime.value = t; U.uExposure.value = exposure;
      if (light) {
        U.uSunDir.value.copy(light.sunDir); U.uSun.value.copy(light.sunColor).multiplyScalar(Math.min(1.6, light.sunIntensity * .45));
        U.uZenith.value.copy(light.zenith); U.uMid.value.copy(light.mid); U.uHorizon.value.copy(light.horizon); U.uBelow.value.copy(light.below);
        U.uHemiSky.value.copy(light.hemiSky); U.uHemiGround.value.copy(light.hemiGround); U.uGlow.value.copy(light.glow); U.uGlowK.value = light.glowStrength;
      }
    },
  };
}
export type CloudSea = ReturnType<typeof buildCloudSea>;

// Floating cumulus (the puffs under far isles and along the sky): any mesh of round lobes, made
// lumpy (each lobe's surface pushed out by a 3D noise, so a sphere reads as a billow) and lit like
// the sea: warm sunlit crowns, cool undersides, a silver rim with the sun behind. Fog applies.
const PUFF_V = /* glsl */`
  varying vec3 vPW, vPN;
  float pH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float pN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(pH(i), pH(i + vec3(1,0,0)), f.x), mix(pH(i + vec3(0,1,0)), pH(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(pH(i + vec3(0,0,1)), pH(i + vec3(1,0,1)), f.x), mix(pH(i + vec3(0,1,1)), pH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
export function cloudPuffMaterial(sea: CloudSea, o: { lump?: number } = {}) {
  const m = new T.MeshBasicMaterial({ color: '#ffffff' });
  const U = sea.uniforms;
  m.onBeforeCompile = sh => {
    for (const k of ['uSunDir', 'uSun', 'uZenith', 'uMid', 'uHemiGround', 'uGlow', 'uGlowK', 'uTime']) sh.uniforms[k] = (U as Record<string, T.IUniform>)[k];
    sh.uniforms.uLump = { value: o.lump ?? .22 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uLump, uTime;' + PUFF_V)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        mat4 pM = modelMatrix;
        #ifdef USE_INSTANCING
          pM = modelMatrix * instanceMatrix;
        #endif
        vec3 c0 = (pM * vec4(0., 0., 0., 1.)).xyz, w0 = (pM * vec4(position, 1.)).xyz;
        float sc = length(w0 - c0);
        vec3 q = w0 / max(sc, .001) * 1.7 + c0 * .013 + vec3(0., uTime * .02, 0.);
        float b = pN(q) * .55 + pN(q * 2.3) * .3 + pN(q * 5.1) * .15;
        transformed += normal * (b - .35) * uLump * 2.;
        vPW = (pM * vec4(transformed, 1.)).xyz; vPN = normalize(mat3(pM) * normal);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uSunDir, uSun, uZenith, uMid, uHemiGround, uGlow; uniform float uGlowK; varying vec3 vPW, vPN;`)
      .replace('#include <opaque_fragment>', `{
        vec3 fN = cross(dFdx(vPW), dFdy(vPW)); fN = dot(fN, fN) > 1e-30 ? normalize(fN) : normalize(vPN); // zero on sliver pixels: normalize(0) is NaN
        vec3 n = normalize(mix(normalize(vPN), fN, .55)), L = normalize(uSunDir), V = normalize(cameraPosition - vPW);
        float nl = dot(n, L), diff = smoothstep(-.35, .85, nl);
        vec3 shade = mix(mix(uMid, uZenith, .6), uHemiGround, .35) * vec3(.78, .78, 1.1);
        float up = clamp(n.y * .5 + .5, 0., 1.);
        vec3 c = vec3(.98, .97, 1.) * (uSun * .78 * diff + shade * .5 * mix(.6, 1., up));
        c = mix(c * vec3(.82, .86, 1.08), c, up);
        float back = pow(max(dot(-V, L), 0.), 5.), edge = pow(1. - clamp(dot(n, V), 0., 1.), 2.5);
        c += uSun * edge * (back * 1.8 + .12);
        outgoingLight = c;
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'vl-cloud-puff';
  return m;
}

