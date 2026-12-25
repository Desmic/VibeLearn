import * as T from 'three';
import { warmPost } from './kit/post-warm';   // (task LD1)
import { uploadAhead } from './kit/load-ahead';   // (task LD1)
import { warmPage } from './kit/page-warm';   // (task LD1)
import './kit/bone-floats';   // (task LD1: people's programs fit at their first draw)
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { N8AOPass } from './vendor/n8ao/N8AOPass.js';
import { LatePass, sortLate } from './kit/late-pass';
import { TierGlow, FinishPass, ShaftPass } from './kit/finish';
import { LensFocusPass } from './kit/lens-focus';

// Optional `render=painted` look-development pass (30 Sep 2026).
// Illustrated lighting is authored in the material lighting model, not as a
// screen filter: the sun term is banded into lit/shade masses whose edges are
// broken by world-space brush strokes, shade receives a violet-blue bounce,
// surfaces carry world-anchored stroke grain, and distance takes aerial haze.
// A light post stack (bloom + grade) finishes the image. Default rendering is
// unchanged when the option is absent.

export const PAINT = {
  shadeTint: [0.40, 0.34, 0.74],   // violet-blue bounce added in shade
  litWarmth: [1.06, 1.0, 0.92],    // warm push on sunlit masses
  bandLow: 0.06, bandHigh: 0.20,   // N·L band edges (crisp terminator)
  flatten: 0.35,                   // 0 = physical falloff, 1 = flat poster planes
  strokeScale: 1.0,               // strokes per metre (lower = bigger strokes)
  grain: 0.16,                     // albedo stroke variation
  edgeBreak: 0.22,                 // how much strokes break shadow edges
};

const f = (n: number) => n.toFixed(4);
const v3 = (a: number[]) => `vec3(${a.map(f).join(',')})`;

const STROKE_GLSL = /* glsl */`
uniform sampler2D vlStrokeTex;
// Directional brush strokes from a small tiling texture, projected triplanar.
float vlStroke(vec3 p,vec3 n){
  vec3 w=pow(abs(n),vec3(4.0));w/=(w.x+w.y+w.z+1e-4);
  p*=${f(PAINT.strokeScale * 0.25)};
  return texture2D(vlStrokeTex,p.zy).r*w.x+texture2D(vlStrokeTex,p.xz).r*w.y+texture2D(vlStrokeTex,p.xy).r*w.z;
}
`;

// (task LD1) the iris and the mist of the film; the stick, its knob, the pause mark; lettering with a glow; each also as a fading group
const PAGE_LOOKS = [
  'background:radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 20%, rgba(255,250,236,.6) 24%, #000 60%)',
  'background:radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 20%, rgba(255,250,236,.6) 24%, #000 60%);opacity:.5',
  'background:radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 70%, rgba(255,250,236,.6) 79%, #000 116%)',   // (its last stop past the edge: a program of its own, 142 ms in the open iris)
  'background:rgba(255,244,228,.5)', 'background:rgba(255,244,228,.5);opacity:.5',
  'border-radius:50%;border:2px solid #fff7e4aa;background:radial-gradient(#10263d22,#10263d55);opacity:.5',
  'border-radius:50%;background:#fff6e2e6;box-shadow:0 3px 12px #08213b88;border:2px solid #ffd36b;opacity:.9',
  'border-radius:3px;border:1px solid #1fdc6a88;background:#021a0cc8;color:#b8ffd4;font:700 11px/22px ui-monospace,Consolas,monospace;box-shadow:0 0 10px #1fdc6a44,inset 0 0 6px #1fdc6a22;text-shadow:0 0 6px #1fdc6a;opacity:.85',
  'background:repeating-linear-gradient(0deg,#0000 0 2px,#00ff660d 2px 3px)',
];

// Tileable painted-stroke texture (original): many soft elongated dabs at a
// shared slant, wrapped across edges so the pattern repeats seamlessly.
function strokeTexture() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, N, N);
  let seed = 9;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * N, y = rnd() * N, len = 10 + rnd() * 26, wid = 2 + rnd() * 4, v = Math.round(60 + rnd() * 140);
    g.fillStyle = `rgba(${v},${v},${v},${0.25 + rnd() * 0.35})`;
    for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) {
      g.save(); g.translate(x + dx, y + dy); g.rotate(-0.61 + (rnd() - 0.5) * 0.25);
      g.beginPath(); g.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace;
  return t;
}

// The world's lighting style as data the shaders read every frame (one 4×1 float texture shared by every
// material, so a mood can change it without a recompile): shade bounce, rim light, the sun's glow in
// the haze, painterly hue variation. After the look of painted feature animation (inspired by, not
// copied from, e.g. Arcane): coloured light, deep cool shade, warm rims, luminous air.
export interface PaintStyle { shade: T.Color; shadeK: number; rim: T.Color; rimK: number; sunDir: T.Vector3; glowK: number; glow: T.Color; hue: number;
  /** the air's height band (task G): its colour, density per metre where it is thickest (0 none), the height it is
   *  thickest at and below, how fast it thins going up (per metre) */
  band: T.Color; bandK: number; bandY: number; bandFall: number;
  /** (task LT1) the shade of a cloud: its middle on the ground (world metres), its half widths, how much of the sun it takes (0: none) */
  cloud?: { cloudX?: number; cloudZ?: number; cloudRX?: number; cloudRZ?: number; cloudK?: number } }
// (texel 6: switches the benchmark flips without a recompile; r = world strokes on)
const STYLE_N = 7, styleData = new Float32Array(STYLE_N * 4); styleData[24] = 1;
const styleTex = new T.DataTexture(styleData, STYLE_N, 1, T.RGBAFormat, T.FloatType);
styleTex.minFilter = styleTex.magFilter = T.NearestFilter; styleTex.needsUpdate = true;
styleTex.clone = () => styleTex;   // (task LT1, found by GP1) three clones a material's uniforms, textures too, and a clone does not hear needsUpdate: every material holds this one, so a change of light reaches what is already drawn
/** set the lighting style (a mood's colours; see PaintStyle) */
export function setPaintStyle(st: Partial<PaintStyle>) {
  const put = (i: number, c: T.Color | T.Vector3 | undefined, k: number | undefined) => {
    if (c) { const v = c as T.Color & T.Vector3; styleData[i * 4] = v.r ?? v.x; styleData[i * 4 + 1] = v.g ?? v.y; styleData[i * 4 + 2] = v.b ?? v.z; }
    if (k !== undefined) styleData[i * 4 + 3] = k;
  };
  put(0, st.shade, st.shadeK); put(1, st.rim, st.rimK); put(2, st.sunDir?.clone().normalize(), st.glowK); put(3, st.glow, st.hue);
  put(4, st.band, st.bandK); if (st.bandY !== undefined) styleData[20] = st.bandY; if (st.bandFall !== undefined) styleData[21] = st.bandFall;
  const q = st.cloud; if (q) { styleData[22] = q.cloudX ?? 0; styleData[23] = q.cloudZ ?? 0; styleData[25] = q.cloudRX ?? 1; styleData[26] = q.cloudRZ ?? 1; styleData[27] = q.cloudK ?? 0; }   // (task LT1)
  styleTex.needsUpdate = true;
}
// the look before moods styled it: the old violet bounce, no rim, no glow in the haze, no hue play
setPaintStyle({ shade: new T.Color(PAINT.shadeTint[0], PAINT.shadeTint[1], PAINT.shadeTint[2]), shadeK: 1, rim: new T.Color(1, .85, .6), rimK: 0, sunDir: new T.Vector3(-16, 18, 7), glowK: 0, glow: new T.Color(1, .9, .7), hue: 0, band: new T.Color(1, 1, 1), bandK: 0, bandY: -10, bandFall: .2 });

/** the world-space brush grain on surfaces, on or off at run time (the benchmark's "world strokes" switch measures it) */
export function setWorldStrokes(on: boolean) { styleData[24] = on ? 1 : 0; styleTex.needsUpdate = true; }

// Project the crowns above the approach and the overlook along the sun ray.
// Reuse the brush atlas at two scales for the gaps between leaf clusters.
const COURT_LIGHT = /* glsl */ `
if (abs(vlWorldPos.x) < 10. && abs(vlWorldPos.z) < 16. && vlWorldPos.y < 4. && vlWorldPos.y > -.2) {
  vec3 sun = vlStyle(2.).xyz;
  vec2 p = vlWorldPos.xz + sun.xz * ((4. - vlWorldPos.y) / max(.25, sun.y));
  float radius = min(length(p - vec2(-5.4, 5.8)), length(p - vec2(-3.7, -7.6)));
  float cover = 1. - smoothstep(2.1, 4.7, radius);
  float leaf = texture2D(vlStrokeTex, p * .13).r * .65 + texture2D(vlStrokeTex, p.yx * .32).r * .35;
  // sun coins: the gaps between leaves swell into soft rounds here and there (painting 37), never punched discs
  vec2 g1 = p * 2.6, c1 = floor(g1), g2 = (p.yx + 3.7) * 1.5, c2 = floor(g2);
  vec2 h1 = fract(sin(vec2(dot(c1, vec2(127.1, 311.7)), dot(c1, vec2(269.5, 183.3)))) * 43758.5453);
  vec2 h2 = fract(sin(vec2(dot(c2, vec2(113.5, 271.9)), dot(c2, vec2(246.1, 124.6)))) * 43758.5453);
  float coin = step(.3, h1.y) * (1. - smoothstep(0., .30 + .12 * h1.x, length(fract(g1) - (.3 + .4 * h1))));
  coin = max(coin, step(.4, h2.x) * (1. - smoothstep(0., .34 + .12 * h2.y, length(fract(g2) - (.3 + .4 * h2)))));
  vlLit *= 1. - .84 * cover * (1. - smoothstep(.45, .56, leaf + .2 * coin));
}
`;

// (task LT1) a cloud's shade on everything the sun lights, followed down the sun's ray to the ground; its edge is broken by the brush, large and small
const CLOUD_SHADE = /* glsl */ `
{ vec4 cA = vlStyle(5.), cB = vlStyle(6.);
  if (cB.a > 0. && vlWorldPos.y > -6.) { vec3 cSun = vlStyle(2.).xyz; vec2 cP = vlWorldPos.xz - cSun.xz * (vlWorldPos.y / max(.25, cSun.y));
    float cEdge = texture2D(vlStrokeTex, cP * .045).r * .6 + texture2D(vlStrokeTex, cP.yx * .17).r * .4 - .5;
    vlLit *= 1. - cB.a * (1. - smoothstep(.93, 1.05, length((cP - cA.ba) / max(cB.gb, vec2(.1))) + cEdge * .7)); }
}
`;

let installed = false;
/** `gradeHere`: grade inside each material (no post pass); false when the post stack grades the whole frame.
 *  `grade`: that grade's split toning, saturation and S-curve (the same numbers as High's post pass).
 *  `shadowEdge`: the shadow amounts over which the painted terminator turns from shade to lit (narrower: crisper) */
export function installPaintedShading(withStrokes = true, gradeHere = true, grade = { split: 2.6, sat: 1.26, curve: .45 }, shadowEdge: [number, number] = [.30, .62], court = false) {
  if (installed) return; installed = true;
  const C = T.ShaderChunk as unknown as Record<string, string>;
  const strokes = strokeTexture();
  const L = T.ShaderLib as unknown as Record<string, { uniforms: Record<string, T.IUniform> }>;
  for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'matcap']) if (L[k]) { L[k].uniforms.vlStrokeTex = { value: strokes }; L[k].uniforms.vlStyleTex = { value: styleTex }; }
  // (the built-in shaders write vlWorldPos; a ShaderMaterial that includes <common> declares it but may not)
  const SL = T.ShaderLib as unknown as Record<string, { fragmentShader: string }>;
  for (const k of ['basic', 'lambert', 'phong', 'standard', 'physical', 'toon', 'matcap']) if (SL[k] && !SL[k].fragmentShader.startsWith('#define VL_BUILTIN')) SL[k].fragmentShader = '#define VL_BUILTIN\n' + SL[k].fragmentShader;

  // World position for stroke placement, declared for every built-in shader.
  C.common = C.common + '\n#define VL_WORLD 1\nvarying vec3 vlWorldPos;\nuniform sampler2D vlStyleTex;\nvec4 vlStyle(float i){ return texture2D(vlStyleTex, vec2((i + .5) / ' + STYLE_N + '., .5)); }\n' + STROKE_GLSL;
  C.project_vertex = C.project_vertex +
    '\n#ifdef VL_WORLD\nvlWorldPos = transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz);\n#endif\n';

  // Albedo grain anchored to the world (moves with surfaces, not the screen).
  C.color_fragment = C.color_fragment + /* glsl */`
  float vlStrokeV = 0.5;
  #if defined( LAMBERT ) || defined( STANDARD ) || defined( PHONG )
  if (${withStrokes ? "true" : "false"} && distance(vlWorldPos, cameraPosition) < 90.0 && vlStyle(6.).r > .5) {
    // the face normal from screen derivatives is zero on a few pixels (edge-on or sliver triangles); normalize(0) is NaN
    // there, and the glow pass spread one NaN pixel over the whole frame (the game area flickered blank on High, 20 Nov)
    vec3 vlFn = cross(dFdx(vlWorldPos), dFdy(vlWorldPos)); float vlFl = dot(vlFn, vlFn);
    vlStrokeV = vlStroke(vlWorldPos, vlFl > 1e-30 ? vlFn * inversesqrt(vlFl) : vec3(0.0, 1.0, 0.0));
    diffuseColor.rgb *= 1.0 - ${f(PAINT.grain)} + ${f(PAINT.grain * 2)} * vlStrokeV;
    // painted, not printed: each stroke leans a little warm or a little cool
    diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.07, .99, .9), vec3(.9, .99, 1.09), vlStrokeV), vlStyle(3.).a);
  }
  #endif`;

  // Sun banding with brush-broken terminator; record lit amount for shade tint.
  C.lights_fragment_begin = 'float vlLit = 1.0;\n' +
    C.lights_fragment_begin.replace(
      /(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;\s*#endif)/,
      `$1
      #if ( UNROLLED_LOOP_INDEX == 0 )
      {
        vec3 vlBase = directionalLights[ i ].color;
        float vlSh = length(directLight.color) / max(length(vlBase), 1e-4);
        float vlNL = saturate(dot(geometryNormal, directLight.direction));
        float vlJit = (vlStrokeV - 0.5) * ${f(PAINT.edgeBreak)};
        float vlLitN = smoothstep(${f(PAINT.bandLow)} + vlJit * 0.6, ${f(PAINT.bandHigh)} + vlJit * 0.6, vlNL);
        float vlLitS = smoothstep(${f(shadowEdge[0])} + vlJit, ${f(shadowEdge[1])} + vlJit, vlSh);
        vlLit = vlLitN * vlLitS;
        // (task TQ1, for PT1) no painted leaf shade here: the wide great tree throws its own, and two would darken the paving twice
        float vlFlat = mix(1.0, 0.72 / max(vlNL, 0.18), ${f(PAINT.flatten)});
        ${CLOUD_SHADE}   // (tasks LT1, TQ1) last: the court's ground (city/ground-paint.ts) sets vlLit afresh just before vlFlat, and wiped it
        directLight.color = vlBase * vlLit * vlFlat * ${v3(PAINT.litWarmth)};
      }
      #endif`);
  if (!C.lights_fragment_begin.includes('vlLitN')) console.warn('painted: shadow hook not applied');

  // Violet-blue bounce in shade, modulated by strokes so shade reads painted.
  C.lights_fragment_end = /* glsl */`
  #if defined( RE_IndirectDiffuse )
    { vec4 vlSh = vlStyle(0.); irradiance += vlSh.rgb * vlSh.a * (1.0 - vlLit) * (0.75 + 0.5 * vlStrokeV); }
    #if NUM_DIR_LIGHTS > 0
    // a rim of light on every edge, strongest with the sun behind (the painted-feature look: forms cut out by light)
    { vec4 vlR = vlStyle(1.);
      float vlFres = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 3.0);
      vlFres *= 1. - .85 * smoothstep(.96, .995, dot(geometryNormal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz));   // (task LT1) an edge has a rim, a floor has none: at a low angle its warmth greyed the blue shade
      float vlBack = saturate(dot(-geometryViewDir, directionalLights[0].direction));
      irradiance += vlR.rgb * vlR.a * vlFres * (0.25 + 0.75 * vlBack) * (0.7 + 0.6 * vlStrokeV); }
    #endif
  #endif
  ` + C.lights_fragment_end;

  // Split-tone grade and gentle value grouping, applied per material after
  // colour-space conversion. Replaces the former full-screen post passes.
  if (gradeHere) C.colorspace_fragment = C.colorspace_fragment + /* glsl */`
  {
    vec3 vlc = gl_FragColor.rgb;
    float vll = dot(vlc, vec3(.2126,.7152,.0722));
    // the same grade as High's post pass (GradeShader: split, saturation, curve), done per material
    vlc += vec3(-.012,-.006,.03) * ${f(grade.split)} * (1.0 - smoothstep(.0,.55,vll));
    vlc *= mix(vec3(1.0), mix(vec3(1.0), vec3(1.035,1.0,.955), ${f(grade.split)}), smoothstep(.45,1.0,vll));
    vlc = mix(vec3(vll), vlc, ${f(grade.sat)});
    vlc = clamp(vlc, 0.0, 1.0);
    gl_FragColor.rgb = mix(vlc, vlc*vlc*(3.0-2.0*vlc), ${f(grade.curve)});
  }`;

  // Aerial perspective: distance fades toward a luminous lavender-blue, with
  // extra lift near the horizon line.
  C.fog_fragment = /* glsl */`
  #ifdef USE_FOG
    #ifdef FOG_EXP2
      float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
    #else
      float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
    #endif
    fogFactor = pow(fogFactor, 0.85);
    vec3 vlHaze = mix(fogColor, fogColor * vec3(1.06, 1.02, 0.96), fogFactor);
    #if defined( LAMBERT ) || defined( STANDARD ) || defined( PHONG ) || defined( TOON )
    { vec4 vlS = vlStyle(2.); float vlToSun = pow(max(dot(normalize(vlWorldPos - cameraPosition), vlS.xyz), 0.0), 5.0);
      vlHaze = mix(vlHaze, vlStyle(3.).rgb, vlToSun * vlS.a); }
    #endif
    gl_FragColor.rgb = mix( gl_FragColor.rgb, vlHaze, fogFactor );
    // the air's height band (task G): exponential height fog (density thins going up from bandY; the integral
    // along the view ray, heights clamped at the band's floor), lit toward the sun, between the isles and the sea
    #ifdef VL_BUILTIN
    { vec4 vlB = vlStyle(4.);
      if (vlB.a > 0.0) {
        vec4 vlB2 = vlStyle(5.); vec3 vlRay = vlWorldPos - cameraPosition; float vlD = length(vlRay);
        float vlK = max(vlB2.y, 1e-3), vlH0 = max(cameraPosition.y - vlB2.x, 0.0) * vlK, vlH1 = max(vlWorldPos.y - vlB2.x, 0.0) * vlK;
        float vlOd = vlB.a * vlD * (abs(vlH1 - vlH0) > 1e-3 ? (exp(-vlH0) - exp(-vlH1)) / (vlH1 - vlH0) : exp(-vlH0));
        float vlSunB = pow(max(dot(vlRay / max(vlD, 1e-4), vlStyle(2.).xyz), 0.0), 4.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vlB.rgb, vlStyle(3.).rgb, vlSunB * .35), 1.0 - exp(-vlOd));
      } }
    #endif
  #endif`;
}

// Painted sky: warm pale horizon rising to saturated blue, as a background texture.
export function paintedSky(): T.Texture {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512;
  const g = c.getContext('2d')!, grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.00, '#1f6fc4');
  grad.addColorStop(0.28, '#3f8fdc');
  grad.addColorStop(0.44, '#86bdea');
  grad.addColorStop(0.50, '#e9ecef');
  grad.addColorStop(0.53, '#f4e6d2');
  grad.addColorStop(1.00, '#c9c3dc');
  g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace;
  return t;
}

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uSat: { value: 1.26 }, uCurve: { value: .45 }, uSplit: { value: 2.6 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: /* glsl */`
  uniform sampler2D tDiffuse;uniform vec2 uRes;uniform float uSat,uCurve,uSplit;varying vec2 vUv;
  vec3 sat(vec3 c,float s){float l=dot(c,vec3(.2126,.7152,.0722));return mix(vec3(l),c,s);}
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    float l=dot(c.rgb,vec3(.2126,.7152,.0722));
    // split tone: cool violet shadows, warm highlights
    vec3 col=c.rgb;
    col+=vec3(-.012,-.006,.03)*uSplit*(1.0-smoothstep(.0,.55,l));
    col*=mix(vec3(1.0),mix(vec3(1.0),vec3(1.035,1.0,.955),uSplit),smoothstep(.45,1.0,l));
    col=sat(col,uSat);
    // gentle S-curve for poster-like value grouping
    col=mix(col,col*col*(3.0-2.0*col),uCurve);
    // soft vignette
    // (no vignette here: the page draws one)
    gl_FragColor=vec4(col,c.a);
  }`,
};


// Light shafts (volumetric light scattering as a post-process, after Mitchell, GPU Gems 3): from each
// pixel, step toward the sun on screen, gathering open sky (depth at the far plane) with a decay. Where
// isles, trees or the cloud sea's crowns stand in front of the sun, rays fan out between them.
const ShaftShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uSun: { value: new T.Vector2(.5, .5) }, uK: { value: 0 }, uCol: { value: new T.Color('#ffe6c0') }, uAspect: { value: 1 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: /* glsl */`
  uniform sampler2D tDiffuse, tDepth; uniform vec2 uSun; uniform float uK, uAspect; uniform vec3 uCol; varying vec2 vUv;
  float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){
    vec4 c=texture2D(tDiffuse,vUv);
    if(uK<=.001){gl_FragColor=c;return;}
    vec2 d=(uSun-vUv)/float(SHAFT_N)*.9; vec2 uv=vUv+d*ign(gl_FragCoord.xy);
    float acc=0.,w=1.;
    for(int i=0;i<SHAFT_N;i++){ float z=texture2D(tDepth,uv).r; acc+=step(.999995,z)*w; w*=.965; uv+=d; }
    acc/=float(SHAFT_N)*.5;
    vec2 q=(vUv-uSun)*vec2(uAspect,1.); float near=exp(-dot(q,q)*2.4);
    // rays read over what stands in the light (isles, trees, cloud crowns), not as a haze over open sky
    float sky=step(.999995,texture2D(tDepth,vUv).r);
    gl_FragColor=vec4(c.rgb+uCol*acc*near*uK*mix(1.,.3,sky),c.a);
  }`,
};

// Painted strokes over the whole frame: a generalized Kuwahara filter (8 sectors, Papari et al. 2007, with
// the polynomial sector weights of Kyprianidis et al. 2009): each pixel takes the colour of the calmest
// sector around it, so surfaces flatten into strokes while edges stay sharp. The stroke size grows with
// distance: near (Zip, faces) stays crisp, the far world reads like a matte painting.
const PaintShader = {
  uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uRes: { value: new T.Vector2(1, 1) }, uNear: { value: .08 }, uFar: { value: 650 }, uMin: { value: .6 }, uMax: { value: 4.2 }, uK: { value: 1 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: /* glsl */`
  uniform sampler2D tDiffuse, tDepth; uniform vec2 uRes; uniform float uNear, uFar, uMin, uMax, uK; varying vec2 vUv;
  void main(){
    vec4 c0 = texture2D(tDiffuse, vUv);
    float z = texture2D(tDepth, vUv).r;
    float dist = uNear * uFar / (uFar - z * (uFar - uNear));
    float rad = mix(uMin, uMax, smoothstep(5., 70., dist)) * (uRes.y / 900.) * uK;
    if (rad < .75) { gl_FragColor = c0; return; }
    vec3 m[8]; vec3 s[8]; float w[8];
    for (int k = 0; k < 8; k++) { m[k] = vec3(0.); s[k] = vec3(0.); w[k] = 0.; }
    const float PI4 = .78539816;
    for (int j = -PAINT_R; j <= PAINT_R; j++) for (int i = -PAINT_R; i <= PAINT_R; i++) {
      vec2 v = vec2(float(i), float(j)) / float(PAINT_R);
      if (dot(v, v) > 1.) continue;
      vec3 c = min(texture2D(tDiffuse, vUv + v * rad / uRes).rgb, vec3(2.));
      for (int k = 0; k < 8; k++) {
        float a = float(k) * PI4; vec2 r = vec2(cos(a) * v.x + sin(a) * v.y, -sin(a) * v.x + cos(a) * v.y);
        float wk = max(0., (r.y + .1) - .5 * r.x * r.x); wk *= wk;
        m[k] += c * wk; s[k] += c * c * wk; w[k] += wk;
      }
    }
    vec3 acc = vec3(0.); float tw = 0.;
    for (int k = 0; k < 8; k++) {
      vec3 mk = m[k] / max(w[k], 1e-4); vec3 vk = abs(s[k] / max(w[k], 1e-4) - mk * mk);
      float sig = dot(vk, vec3(.299, .587, .114)) * 40.;
      float a = 1. / (1. + pow(sig, 4.));
      acc += mk * a; tw += a;
    }
    vec3 p = acc / max(tw, 1e-4);
    // keep what is brighter than the strokes (lamps, sparks, the sun) from being flattened away
    gl_FragColor = vec4(max(p, c0.rgb * step(1.2, dot(c0.rgb, vec3(.333)))), c0.a);
  }`,
};

/** N8AO's knobs for an A/B (URL aohalf, aosamples, aodenoise, aoradius, aoiter): unset keeps High's */
export interface AoTune { halfRes?: boolean; samples?: number; denoiseSamples?: number; denoiseRadius?: number; iterations?: number }
/** `finish` (task M2, the scaled-down tiers): the glow from 1/`glowScale` of the resolution with `glowMips` of its five rings
 *  (kit/finish.ts TierGlow), and its blend, the tone curve and the grade (and FXAA when `fxaa`) in one full-screen pass
 *  (FinishPass) instead of three; without it the showcase's stack (three's glow, OutputPass, GradeShader). `shafts`: the
 *  light shafts (default: with the AO; with `finish` they gather at `shaftScale` of the resolution, from the AO pass's depth
 *  or else the scene target's own) */
export interface PostTier { finish?: boolean; glowScale?: number; glowMips?: number; fxaa?: boolean; shafts?: boolean; shaftScale?: number; grade?: { split: number; sat: number; curve: number } }
export function createPaintedPost(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, o: { samples?: number; strength?: number; radius?: number; threshold?: number; ao?: boolean; paint?: boolean; late?: boolean; aoTune?: AoTune; postSamples?: number } & PostTier = {}) {
  const size = renderer.getSize(new T.Vector2());
  // the passes after the first draw full-screen quads only: no MSAA in their targets when the AO pass draws the scene
  // (its own beauty target keeps the 4x; task P). Without AO the RenderPass draws the scene here, so it keeps the samples.
  const target = new T.WebGLRenderTarget(size.x * renderer.getPixelRatio(), size.y * renderer.getPixelRatio(), { type: T.HalfFloatType, samples: o.ao ? (o.postSamples ?? o.samples ?? 4) : (o.samples ?? 4) });
  // (the reduced shafts without the AO read the scene's depth from the scene target itself)
  const liteShafts = !!o.finish && !!o.shafts;
  if (liteShafts && !o.ao) target.depthTexture = new T.DepthTexture(target.width, target.height);
  const composer = new EffectComposer(renderer, target);
  // three reads a given target's size as the CSS size (_width = target.width) and multiplies it by the pixel ratio again in
  // addPass, so every pass was built at ratio x the target (2880 wide instead of 1920 at 1.5) until the first resize(), which
  // only an adaptive run calls at once (P0-A, review E finding 1). The target is already in device pixels: say the CSS size.
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size.x, size.y);
  // contact shadow where things meet (N8AO, CC0, vendored): it draws the scene itself, so it stands in for the
  // RenderPass. A cool violet, the painted look's shade colour, not grey. High is the showcase tier (7 Nov, Desmic:
  // "don't focus on phones… scale down to meet some phones"): full resolution, High quality.
  let ao: N8AOPass | null = null;
  if (o.ao) {
    ao = new N8AOPass(scene, camera, size.x * renderer.getPixelRatio(), size.y * renderer.getPixelRatio());
    ao.beautyRenderTarget.samples = o.samples ?? 4;
    Object.assign(ao.configuration, { aoRadius: 1.6, distanceFalloff: 1.2, intensity: 2.6, halfRes: false, gammaCorrection: false, screenSpaceRadius: false });
    ao.configuration.color = new T.Color('#2c2350');
    ao.setQualityMode('High');
    const tune = o.aoTune ?? {};
    if (tune.samples) ao.configuration.aoSamples = tune.samples;
    if (tune.denoiseSamples) ao.configuration.denoiseSamples = tune.denoiseSamples;
    if (tune.denoiseRadius) ao.configuration.denoiseRadius = tune.denoiseRadius;
    if (tune.iterations) ao.configuration.denoiseIterations = tune.iterations;
    if (tune.halfRes) ao.configuration.halfRes = true;
    composer.addPass(ao);
  } else composer.addPass(new RenderPass(scene, camera));
  // see-through things after the AO (kit/late-pass.ts, task P): N8AO's transparency-aware path drew the scene twice more a
  // frame; off, and the late layer is drawn over the AO's image instead (late=0 in the URL: the old way, for an A/B)
  let late: LatePass | null = null;
  if (ao && o.late !== false) {
    ao.autoDetectTransparency = false; ao.configuration.transparencyAware = false;
    sortLate(scene);
    late = new LatePass(scene, camera, ao.beautyRenderTarget.depthTexture);
    composer.addPass(late);
  }
  // light shafts need the depth the AO pass keeps
  let shafts: ShaderPass | ShaftPass | null = null;
  if (liteShafts) { const a = ao; shafts = new ShaftPass(o.shaftScale ?? .5, () => a ? a.beautyRenderTarget.depthTexture : null); composer.addPass(shafts); }
  else if (ao && o.shafts !== false) { shafts = new ShaderPass({ ...ShaftShader, defines: { SHAFT_N: 48 } } as never); shafts.uniforms.tDepth.value = ao.beautyRenderTarget.depthTexture; composer.addPass(shafts); }
  const sunNdc = new T.Vector3();
  /** aim the shafts: the sun's direction and colour, and how strong (0 off) */
  const aimShafts = (sunDir: T.Vector3, col: T.Color, k: number) => {
    if (!shafts) return;
    if (ao && !(shafts instanceof ShaftPass)) shafts.uniforms.tDepth.value = ao.beautyRenderTarget.depthTexture;
    sunNdc.copy(camera.position).addScaledVector(sunDir, 400).project(camera);
    const behind = sunNdc.z > 1 || sunNdc.z < -1;
    const off = Math.max(Math.abs(sunNdc.x), Math.abs(sunNdc.y));
    shafts.uniforms.uSun.value.set(sunNdc.x * .5 + .5, sunNdc.y * .5 + .5);
    shafts.uniforms.uK.value = behind ? 0 : k * (1 - Math.min(1, Math.max(0, (off - 1.1) / .8)));
    shafts.uniforms.uCol.value.copy(col);
    const sz = renderer.getSize(new T.Vector2()); shafts.uniforms.uAspect.value = sz.x / Math.max(1, sz.y);
  };
  // painted strokes (needs the AO pass's depth for the stroke size)
  let paint: ShaderPass | null = null;
  if (ao && o.paint) {
    paint = new ShaderPass({ ...PaintShader, defines: { PAINT_R: 4 } } as never);
    paint.uniforms.tDepth.value = ao.beautyRenderTarget.depthTexture;
    const cam = camera as T.PerspectiveCamera; paint.uniforms.uNear.value = cam.near; paint.uniforms.uFar.value = cam.far;
    paint.uniforms.uRes.value.set(size.x * renderer.getPixelRatio(), size.y * renderer.getPixelRatio());
    composer.addPass(paint);
  }
  // only what is brighter than white blooms (lamps, the sun, the engine's light, halos), never a white cloud
  const bloom = o.finish ? new TierGlow(new T.Vector2(size.x, size.y), o.strength ?? 0.32, o.radius ?? 0.55, o.threshold ?? 0.92, o.glowScale ?? 4, o.glowMips ?? 4)
    : new UnrealBloomPass(new T.Vector2(size.x, size.y), o.strength ?? 0.32, o.radius ?? 0.55, o.threshold ?? 0.92);
  // never let a stray NaN or infinite pixel into the glow: its blur spreads one bad pixel over the whole frame, which
  // then shows as a blank (transparent) frame (the High-tier flicker found 20 Nov on the RTX 3060)
  { const m = bloom.materialHighPassFilter, at = 'vec4 texel = texture2D( tDiffuse, vUv );';
    if (m.fragmentShader.includes(at)) m.fragmentShader = m.fragmentShader.replace(at, at + '\n\tif ( any( isnan( texel ) ) || any( isinf( texel ) ) ) texel = vec4( 0.0 );\n\ttexel.rgb = clamp( texel.rgb, 0.0, 64.0 );');
    else console.warn('painted: bloom guard not applied'); }
  composer.addPass(bloom);
  // (task SC1) the scenes' lens: a soft background round a face, colour leaving from the edges (off until asked)
  const lens = new LensFocusPass(); composer.addPass(lens);
  // the finish: one pass (glow blend, tone curve, grade, FXAA) on the scaled-down tiers, the showcase's three otherwise
  let grade: { uniforms: Record<string, T.IUniform> };
  if (o.finish) { const fin = new FinishPass(bloom as TierGlow, { fxaa: !!o.fxaa, grade: o.grade ?? { split: 2.6, sat: 1.26, curve: .45 }, shafts: shafts instanceof ShaftPass ? shafts : null }); composer.addPass(fin); grade = fin; }
  else {
    composer.addPass(new OutputPass());
    const g = new ShaderPass(GradeShader);
    g.uniforms.uRes.value.set(size.x, size.y);
    composer.addPass(g); grade = g;
  }
  const resize = () => {
    const s = renderer.getSize(new T.Vector2());
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(s.x, s.y);
    grade.uniforms.uRes?.value.set(s.x, s.y);
    if (paint) { paint.uniforms.uRes.value.set(s.x * renderer.getPixelRatio(), s.y * renderer.getPixelRatio()); paint.uniforms.tDepth.value = ao!.beautyRenderTarget.depthTexture; }
    if (late) late.depth = ao!.beautyRenderTarget.depthTexture;
  };
  void warmPost(renderer, () => composer.render(), scene);   // (task LD1: the passes' own programs, beside the city's)
  const ahead = uploadAhead(renderer, scene);   // (task LD1: textures sent while the programs are built, until the first picture)
  // (task LD1) the kinds of paint the page first needs in the film and as the controls come (style.css, film/lab-first.ts, opening-film.ts)
  const page = warmPage(PAGE_LOOKS);
  // (things are added and their materials change: sort the late layer again now and then, ~1 s; cheap next to a draw)
  let sortedAt = 0;
  const render = () => { ahead.stop(); page.stop(); if (late) { const t = performance.now(); if (t - sortedAt > 1000) { sortedAt = t; sortLate(scene); } } composer.render(); };
  return { composer, bloom, grade, ao, late, shafts, paint, lens, aimShafts, resize, render, sortLate: () => { if (late) sortLate(scene); } };
}

// The painted look replaces physically based highlights with authored light
// masses, so the expensive PBR/clearcoat evaluation is wasted per pixel. Swap
// every Standard/Physical material for Lambert, keeping maps, vertex colours,
// alpha and any custom shader hooks (their injection points exist in Lambert).
export function lambertize(root: T.Object3D) {
  const cache = new Map<T.Material, T.Material>();
  const sheen = new T.Color('#8fb3d9');
  const convert = (m: T.Material): T.Material => {
    const s = m as T.MeshStandardMaterial;
    if (!s.isMeshStandardMaterial) return m;
    const hit = cache.get(m); if (hit) return hit;
    const l = new T.MeshLambertMaterial({
      color: s.color, map: s.map, vertexColors: s.vertexColors, flatShading: s.flatShading,
      transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, alphaMap: s.alphaMap,
      side: s.side, depthWrite: s.depthWrite, aoMap: s.aoMap, aoMapIntensity: s.aoMapIntensity,
      emissive: s.emissive, emissiveMap: s.emissiveMap, emissiveIntensity: s.emissiveIntensity,
      normalMap: s.normalMap, normalScale: s.normalScale, fog: s.fog, name: s.name,
    });
    // glassy/metal surfaces keep a hint of sky instead of real reflections
    if ((s as T.MeshPhysicalMaterial).isMeshPhysicalMaterial || s.metalness > .2) l.emissive = s.emissive.clone().add(sheen.clone().multiplyScalar(.14));
    if (s.onBeforeCompile !== T.Material.prototype.onBeforeCompile) {
      l.onBeforeCompile = s.onBeforeCompile;
      l.customProgramCacheKey = () => 'vl-lambert:' + s.customProgramCacheKey();
    }
    l.defines = { ...(s.defines ?? {}) }; delete (l.defines as any).STANDARD; delete (l.defines as any).PHYSICAL;
    cache.set(m, l);
    return l;
  };
  root.traverse(o => {
    const mesh = o as T.Mesh;
    if (!mesh.material) return;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(convert) : convert(mesh.material);
  });
  return cache.size;
}

// Keeps frame time near a target by scaling render resolution (UI stays crisp).
// Resizing the canvas clears it, so every change is followed by an immediate
// redraw; otherwise the page background shows for a frame (a dark flash).
// Changes are rare: a band around the target, a cooldown, and a longer wait
// before scaling back up after scaling down, so the resolution cannot oscillate.
export function adaptiveResolution(renderer: T.WebGLRenderer, onResize: () => void, targetMs = 16.7, minRatio = .55, maxRatio = 1.5, redraw: () => void = () => {}) {
  // Frame times on phones snap to the display refresh (90 Hz: 11, 22, 33 ms),
  // so "headroom" can't be read from them. Drop quickly when frames run long;
  // probe upward after a quiet spell, and back off for longer if the probe fails.
  let max = Math.min(devicePixelRatio, maxRatio), min = Math.min(minRatio, max);
  // Start at the tier's full resolution (the player chose it); step down only if needed.
  let ratio = max, frames: number[] = [], last = performance.now(), changedAt = last, lastUp = -1e9, upDelay = 6000;
  renderer.setPixelRatio(ratio); onResize();
  const apply = (next: number, now: number) => { ratio = next; renderer.setPixelRatio(ratio); onResize(); redraw(); changedAt = now; frames = []; };
  let held = false;
  const tick = Object.assign(function tick() {
    const now = performance.now(); const dt = now - last; last = now;
    if (held) return;
    if (dt > 250) { frames = []; return; }           // tab switch or hitch: not a steady-state sample
    if (now - changedAt < 700) return;               // let the new size settle before judging
    frames.push(dt);
    if (frames.length < 40) return;
    const sorted = [...frames].sort((a, b) => a - b), med = sorted[sorted.length >> 1]; frames = [];
    if (med > targetMs * 1.25 && ratio > min + .01) {
      if (now - lastUp < 5000) upDelay = Math.min(60000, upDelay * 2); // the last probe was too ambitious
      apply(Math.max(min, Math.min(ratio - .1, ratio * Math.sqrt(targetMs / med))), now);
    } else if (med <= targetMs * 1.08 && ratio < max - .01 && now - changedAt > upDelay) {
      lastUp = now; apply(Math.min(max, ratio + .1), now);
    }
  }, {
    ratio: () => ratio,
    /** hold one resolution (a benchmark sweep), or null to hand control back (from the tier's full resolution) */
    hold(r: number | null) { held = r !== null; apply(r ?? max, performance.now()); },
    /** the player's resolution (Settings): the new ceiling, taken at once (never under the tier's floor) */
    setMax(r: number) { const was = max; max = Math.min(devicePixelRatio, Math.max(minRatio, r)); min = Math.min(minRatio, max); if (!held && (ratio > max + .001 || ratio >= was - .001)) apply(max, performance.now()); },
    /** the frame time aimed for: a frame cap's interval when that is longer (frames spaced by a cap are not slow) */
    aim(ms: number) { targetMs = ms; frames = []; },
  });
  return tick;
}
