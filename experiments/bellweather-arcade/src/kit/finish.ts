import * as T from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// The frame's finish in one full-screen pass (task M2): a scaled-down tier draws the showcase tier's look (glow, tone
// curve, grade) without its three full-screen passes for them (the glow's blend over the image, the tone curve and sRGB,
// the grade). Two pieces:
//  - TierGlow: three's glow (UnrealBloomPass) with its tightest rings left out. The showcase blurs five rings from half
//    resolution (1/2 … 1/32); `scale` 4 starts at the second ring (quarter resolution), so the rings kept are the
//    showcase's own (same sizes, same blur) and the left-out ring's weight goes to the tightest kept one. It only blurs:
//    no composite pass and no blend pass (FinishPass reads its rings).
//  - FinishPass: the scene image (optionally antialiased: FXAA, done in a tone-mapped space so bright edges don't win),
//    plus the glow's rings, through the renderer's tone curve and output transfer, then the grade (split tone,
//    saturation, S-curve: the same formula as the showcase's grade pass), to the screen.
// Game-agnostic: the grade's numbers and the glow's settings come from the caller.

const FACTORS = [1.0, 0.8, 0.6, 0.4, 0.2];   // three's glow: each ring's weight (UnrealBloomPass bloomFactors)
const DIR_X = new T.Vector2(1, 0), DIR_Y = new T.Vector2(0, 1);   // (its BlurDirectionX/Y)

/** three's glow, starting at 1/`scale` of the resolution (2: as three draws it), blurring rings only (no composite, no blend) */
export class TierGlow extends UnrealBloomPass {
  /** the rings left out (the tightest ones) and how many of three's five are kept */
  readonly skip: number; readonly kept: number;
  constructor(resolution: T.Vector2, strength: number, radius: number, threshold: number, scale = 4, mips = 4) {
    super(resolution, strength, radius, threshold);
    this.skip = Math.max(0, Math.min(4, Math.round(Math.log2(Math.max(2, scale))) - 1));
    this.kept = Math.max(1, Math.min(5 - this.skip, mips));
  }
  setSize(width: number, height: number) {
    let rx = Math.max(1, Math.round(width / 2)), ry = Math.max(1, Math.round(height / 2));
    for (let i = 0; i < 5; i++) {
      const used = i >= this.skip && i < this.skip + this.kept;
      if (i === this.skip) this.renderTargetBright.setSize(rx, ry);
      this.renderTargetsHorizontal[i].setSize(used ? rx : 1, used ? ry : 1);
      this.renderTargetsVertical[i].setSize(used ? rx : 1, used ? ry : 1);
      this.separableBlurMaterials[i].uniforms.invSize.value = new T.Vector2(1 / rx, 1 / ry);
      rx = Math.max(1, Math.round(rx / 2)); ry = Math.max(1, Math.round(ry / 2));
    }
  }
  /** the kept rings, tightest first */
  rings(): T.Texture[] { return this.renderTargetsVertical.slice(this.skip, this.skip + this.kept).map(t => t.texture); }
  /** each kept ring's weight times its tint (three's composite: 3 × strength × mix(f, 1.2 - f, radius) × tint), the
   *  left-out rings' share on the tightest kept one */
  weights(out: T.Vector3[]): T.Vector3[] {
    const w = (i: number) => { const f = FACTORS[i]; return 3 * this.strength * (f + (1.2 - f - f) * this.radius); };
    for (let j = 0; j < this.kept; j++) {
      const i = this.skip + j, v = (out[j] ??= new T.Vector3());
      v.copy(this.bloomTintColors[i]).multiplyScalar(w(i));
      if (j === 0) for (let k = 0; k < this.skip; k++) v.addScaledVector(this.bloomTintColors[k], w(k));
    }
    return out;
  }
  render(renderer: T.WebGLRenderer, _write: T.WebGLRenderTarget, read: T.WebGLRenderTarget) {
    const self = this as unknown as { _oldClearColor: T.Color; _oldClearAlpha: number; _fsQuad: FullScreenQuad; clearColor: T.Color };
    renderer.getClearColor(self._oldClearColor); self._oldClearAlpha = renderer.getClearAlpha();
    const autoClear = renderer.autoClear; renderer.autoClear = false; renderer.setClearColor(self.clearColor, 0);
    const hp = this.highPassUniforms as Record<string, T.IUniform>; hp.tDiffuse.value = read.texture; hp.luminosityThreshold.value = this.threshold;
    self._fsQuad.material = this.materialHighPassFilter;
    renderer.setRenderTarget(this.renderTargetBright); renderer.clear(); self._fsQuad.render(renderer);
    let input: T.WebGLRenderTarget = this.renderTargetBright;
    for (let i = this.skip; i < this.skip + this.kept; i++) {
      const m = this.separableBlurMaterials[i]; self._fsQuad.material = m;
      m.uniforms.colorTexture.value = input.texture; m.uniforms.direction.value = DIR_X;
      renderer.setRenderTarget(this.renderTargetsHorizontal[i]); renderer.clear(); self._fsQuad.render(renderer);
      m.uniforms.colorTexture.value = this.renderTargetsHorizontal[i].texture; m.uniforms.direction.value = DIR_Y;
      renderer.setRenderTarget(this.renderTargetsVertical[i]); renderer.clear(); self._fsQuad.render(renderer);
      input = this.renderTargetsVertical[i];
    }
    renderer.setClearColor(self._oldClearColor, self._oldClearAlpha); renderer.autoClear = autoClear;
  }
}

/** split tone, saturation and S-curve over an output-encoded colour (the showcase's grade pass, the same numbers) */
export const GRADE_GLSL = /* glsl */`
vec3 vlGrade(vec3 col, float split, float satK, float curve) {
  float l = dot(col, vec3(.2126, .7152, .0722));
  col += vec3(-.012, -.006, .03) * split * (1.0 - smoothstep(.0, .55, l));
  col *= mix(vec3(1.0), mix(vec3(1.0), vec3(1.035, 1.0, .955), split), smoothstep(.45, 1.0, l));
  float l2 = dot(col, vec3(.2126, .7152, .0722));
  col = mix(vec3(l2), col, satK);
  return mix(col, col * col * (3.0 - 2.0 * col), curve);
}
`;

// FXAA (after the Catlike Coding / three FXAAShader port of NVIDIA's FXAA 3.11, MIT): on the linear HDR image, read through
// a cheap tone curve (x / (1 + x)) so its thresholds see what the screen will, and the final blend done in that space
const FXAA_GLSL = /* glsl */`
vec3 vlRd(vec2 uv) { vec3 c = texture2D(tScene, uv).rgb; return any(isnan(c)) || any(isinf(c)) ? vec3(0.) : min(c, vec3(64.)); }
vec3 vlSq(vec3 c) { return c / (1. + max(c.r, max(c.g, c.b))); }
vec3 vlUnSq(vec3 c) { return c / max(1. - max(c.r, max(c.g, c.b)), 1e-3); }
float vlL(vec2 uv) { return sqrt(dot(vlSq(vlRd(uv)), vec3(.299, .587, .114))); }
vec3 vlFxaa(vec2 uv, vec2 px) {
  float m = vlL(uv), n = vlL(uv + vec2(0., px.y)), e = vlL(uv + vec2(px.x, 0.)), s = vlL(uv - vec2(0., px.y)), w = vlL(uv - vec2(px.x, 0.));
  float hi = max(max(max(max(n, e), s), w), m), lo = min(min(min(min(n, e), s), w), m), con = hi - lo;
  if (con < max(.0312, .063 * hi)) return vlRd(uv);
  float ne = vlL(uv + px), nw = vlL(uv + vec2(-px.x, px.y)), se = vlL(uv + vec2(px.x, -px.y)), sw = vlL(uv - px);
  float f = (2. * (n + e + s + w) + ne + nw + se + sw) / 12.;
  f = clamp(abs(f - m) / con, 0., 1.); float pixB = smoothstep(0., 1., f); pixB *= pixB;
  float hz = abs(n + s - 2. * m) * 2. + abs(ne + se - 2. * e) + abs(nw + sw - 2. * w);
  float vt = abs(e + w - 2. * m) * 2. + abs(ne + nw - 2. * n) + abs(se + sw - 2. * s);
  bool isH = hz >= vt;
  float pL = isH ? n : e, nL = isH ? s : w, pG = abs(pL - m), nG = abs(nL - m);
  float stepL = isH ? px.y : px.x, opp = pL, grad = pG;
  if (pG < nG) { stepL = -stepL; opp = nL; grad = nG; }
  vec2 uvE = uv, es = isH ? vec2(px.x, 0.) : vec2(0., px.y);
  if (isH) uvE.y += stepL * .5; else uvE.x += stepL * .5;
  float eL = (m + opp) * .5, gT = grad * .25;
  const float ST[6] = float[6](1., 1.5, 2., 2., 2., 4.);
  vec2 pu = uvE + es * ST[0]; float pD = vlL(pu) - eL; bool pEnd = abs(pD) >= gT;
  for (int i = 1; i < 6 && !pEnd; i++) { pu += es * ST[i]; pD = vlL(pu) - eL; pEnd = abs(pD) >= gT; }
  if (!pEnd) pu += es * 8.;
  vec2 nu = uvE - es * ST[0]; float nD = vlL(nu) - eL; bool nEnd = abs(nD) >= gT;
  for (int i = 1; i < 6 && !nEnd; i++) { nu -= es * ST[i]; nD = vlL(nu) - eL; nEnd = abs(nD) >= gT; }
  if (!nEnd) nu -= es * 8.;
  float pDist = isH ? pu.x - uv.x : pu.y - uv.y, nDist = isH ? uv.x - nu.x : uv.y - nu.y;
  float sh = min(pDist, nDist); bool sgn = pDist <= nDist ? pD >= 0. : nD >= 0.;
  float edgeB = sgn == (m - eL >= 0.) ? 0. : .5 - sh / (pDist + nDist);
  float b = max(pixB, edgeB);
  vec2 o = isH ? vec2(0., stepL) : vec2(stepL, 0.);
  // the blend between this pixel and its neighbour across the edge, in the squeezed space (so a lamp's edge doesn't bleed)
  return vlUnSq(mix(vlSq(vlRd(uv)), vlSq(vlRd(uv + o)), b));
}
`;

/** light shafts toward the sun (after Mitchell, GPU Gems 3: from each pixel, step toward the sun on screen gathering open
 *  sky in the depth), gathered at `scale` of the resolution into a small target the finish adds over the scene. The
 *  showcase draws the same gather full size over its image (painted.ts ShaftShader); `uniforms` has the same names. Drawn
 *  only while the sun is aimed at (uK > 0). Its depth: `depth()` (the AO pass's), else the scene target's own. */
export class ShaftPass extends Pass {
  readonly uniforms: Record<string, T.IUniform> = { tDepth: { value: null }, uSun: { value: new T.Vector2(.5, .5) }, uK: { value: 0 }, uCol: { value: new T.Color('#ffe6c0') }, uAspect: { value: 1 } };
  readonly target: T.WebGLRenderTarget; private quad: FullScreenQuad; drawn = false;
  constructor(private scale: number, private depth: () => T.Texture | null = () => null) {
    super(); this.needsSwap = false;
    this.target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
    this.quad = new FullScreenQuad(new T.ShaderMaterial({ uniforms: this.uniforms, depthTest: false, depthWrite: false, defines: { SHAFT_N: 48 },
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: /* glsl */`
  uniform sampler2D tDepth; uniform vec2 uSun; uniform float uK, uAspect; uniform vec3 uCol; varying vec2 vUv;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec2 d=(uSun-vUv)/float(SHAFT_N)*.9; vec2 uv=vUv+d*ign(gl_FragCoord.xy);
    float acc=0.,w=1.;
    for(int i=0;i<SHAFT_N;i++){ float z=texture2D(tDepth,uv).r; acc+=step(.999995,z)*w; w*=.965; uv+=d; }
    acc/=float(SHAFT_N)*.5;
    vec2 q=(vUv-uSun)*vec2(uAspect,1.); float near=exp(-dot(q,q)*2.4);
    float sky=step(.999995,texture2D(tDepth,vUv).r);
    gl_FragColor=vec4(uCol*acc*near*uK*mix(1.,.3,sky),1.);
  }` }));
  }
  setSize(w: number, h: number) { this.target.setSize(Math.max(1, Math.round(w * this.scale)), Math.max(1, Math.round(h * this.scale))); }
  render(renderer: T.WebGLRenderer, _write: T.WebGLRenderTarget, read: T.WebGLRenderTarget) {
    this.drawn = this.uniforms.uK.value > .001;
    if (!this.drawn) return;
    this.uniforms.tDepth.value = this.depth() ?? read.depthTexture;
    renderer.setRenderTarget(this.target); this.quad.render(renderer);
  }
  dispose() { this.target.dispose(); this.quad.dispose(); }
}

/** the finish: scene (FXAA'd or not) + glow rings (+ light shafts) → tone curve → output transfer → grade, in one full-screen pass */
export class FinishPass extends Pass {
  readonly uniforms: Record<string, T.IUniform>;
  private quad: FullScreenQuad; private mat: T.ShaderMaterial;
  private tm: T.ToneMapping | -1 = -1; private cs = '';
  private w: T.Vector3[] = [];
  constructor(private glow: TierGlow | null, o: { fxaa: boolean; grade: { split: number; sat: number; curve: number }; shafts?: ShaftPass | null }) {
    super();
    const n = glow ? glow.kept : 0;
    this.uniforms = {
      tScene: { value: null }, uPx: { value: new T.Vector2(1, 1) }, toneMappingExposure: { value: 1 },
      uSat: { value: o.grade.sat }, uCurve: { value: o.grade.curve }, uSplit: { value: o.grade.split }, uGlowOn: { value: 1 },
      uRingW: { value: Array.from({ length: Math.max(1, n) }, () => new T.Vector3()) },
      tShaft: { value: null }, uShaftOn: { value: 0 },
    };
    this.shafts = o.shafts ?? null;
    for (let i = 0; i < 5; i++) this.uniforms['tRing' + i] = { value: null };
    const rings = Array.from({ length: n }, (_, i) => `c += uGlowOn * uRingW[${i}] * texture2D(tRing${i}, vUv).rgb;`).join('\n    ');
    // (toneMapped false: three adds no tone curve of its own; the curve's functions come in below, the output transfer's
    // with three's own prefix)
    this.mat = new T.ShaderMaterial({
      uniforms: this.uniforms, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: /* glsl */`
  precision highp float;
  uniform sampler2D tScene, tRing0, tRing1, tRing2, tRing3, tRing4; uniform vec2 uPx;
  uniform float uSat, uCurve, uSplit, uGlowOn, uShaftOn; uniform vec3 uRingW[${Math.max(1, n)}]; uniform sampler2D tShaft;
  varying vec2 vUv;
  #include <tonemapping_pars_fragment>
  ${FXAA_GLSL}
  ${GRADE_GLSL}
  void main() {
    #ifdef FXAA
    vec3 c = vlFxaa(vUv, uPx);
    #else
    vec3 c = vlRd(vUv);
    #endif
    ${rings}
    if (uShaftOn > .5) c += texture2D(tShaft, vUv).rgb;
    vec4 o = vec4(c, 1.);
    #if defined( LINEAR_TONE_MAPPING )
    o.rgb = LinearToneMapping(o.rgb);
    #elif defined( REINHARD_TONE_MAPPING )
    o.rgb = ReinhardToneMapping(o.rgb);
    #elif defined( CINEON_TONE_MAPPING )
    o.rgb = CineonToneMapping(o.rgb);
    #elif defined( ACES_FILMIC_TONE_MAPPING )
    o.rgb = ACESFilmicToneMapping(o.rgb);
    #elif defined( AGX_TONE_MAPPING )
    o.rgb = AgXToneMapping(o.rgb);
    #elif defined( NEUTRAL_TONE_MAPPING )
    o.rgb = NeutralToneMapping(o.rgb);
    #endif
    #ifdef SRGB_TRANSFER
    o = sRGBTransferOETF(o);
    #endif
    gl_FragColor = vec4(vlGrade(o.rgb, uSplit, uSat, uCurve), 1.);
  }`,
    });
    this.fxaa = o.fxaa;
    this.quad = new FullScreenQuad(this.mat);
    // (the last pass: no swap, so the composer's second full-size target is never drawn into and never allocated)
    this.needsSwap = false;
  }
  private fxaa: boolean; private shafts: ShaftPass | null;
  setSize(w: number, h: number) { this.uniforms.uPx.value.set(1 / Math.max(1, w), 1 / Math.max(1, h)); }
  render(renderer: T.WebGLRenderer, write: T.WebGLRenderTarget, read: T.WebGLRenderTarget) {
    const U = this.uniforms;
    U.tScene.value = read.texture; U.toneMappingExposure.value = renderer.toneMappingExposure;
    const g = this.glow;
    U.uGlowOn.value = g && g.enabled ? 1 : 0;
    const sh = this.shafts; U.uShaftOn.value = sh && sh.enabled && sh.drawn ? 1 : 0; U.tShaft.value = sh ? sh.target.texture : null;
    if (g) { g.rings().forEach((t, i) => { U['tRing' + i].value = t; }); this.w = g.weights(this.w); this.w.forEach((v, i) => (U.uRingW.value as T.Vector3[])[i].copy(v)); }
    if (this.tm !== renderer.toneMapping || this.cs !== renderer.outputColorSpace) {
      this.tm = renderer.toneMapping; this.cs = renderer.outputColorSpace;
      const d: Record<string, string> = {};
      if (this.fxaa) d.FXAA = '';
      if (T.ColorManagement.getTransfer(this.cs as T.ColorSpace) === T.SRGBTransfer) d.SRGB_TRANSFER = '';
      const name = ({ [T.LinearToneMapping]: 'LINEAR', [T.ReinhardToneMapping]: 'REINHARD', [T.CineonToneMapping]: 'CINEON', [T.ACESFilmicToneMapping]: 'ACES_FILMIC', [T.AgXToneMapping]: 'AGX', [T.NeutralToneMapping]: 'NEUTRAL' } as Record<number, string>)[this.tm];
      if (name) d[name + '_TONE_MAPPING'] = '';
      this.mat.defines = d; this.mat.needsUpdate = true;
    }
    renderer.setRenderTarget(this.renderToScreen ? null : write);
    this.quad.render(renderer);
  }
  dispose() { this.quad.dispose(); this.mat.dispose(); }
}
