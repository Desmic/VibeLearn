/*
 * Styled water: a stylised water surface (procedural normals from a noise look-up, ripples, foam rings, a sky band
 * reflection, the sun's glint, shore glow) for ponds, pools and channels.
 *
 * Portions of this file are derived from threejs-grass-water-shaders by boona13
 * (https://github.com/boona13/threejs-grass-water-shaders, commit 97fb7ea, files src/water/WaterPlane.ts,
 * src/water/WaterMask.ts, src/water/WaterNoiseLUT.ts and src/water/waterShader.glsl.ts), under the MIT licence:
 *
 *   MIT License
 *
 *   Copyright (c) 2026 boona13
 *
 *   Permission is hereby granted, free of charge, to any person obtaining a copy
 *   of this software and associated documentation files (the "Software"), to deal
 *   in the Software without restriction, including without limitation the rights
 *   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 *   copies of the Software, and to permit persons to whom the Software is
 *   furnished to do so, subject to the following conditions:
 *
 *   The above copyright notice and this permission notice shall be included in all
 *   copies or substantial portions of the Software.
 *
 *   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 *   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 *   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 *   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 *   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 *   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 *   SOFTWARE.
 *
 * (Also in public/kits/LICENSES/threejs-grass-water-shaders.txt.)
 *
 * Taken from the author, kept close to his code: the noise look-up and its generator (generateNoiseLUT, bicubicSample,
 * bsplineWeight), the mask painting (paintCircle, paintCapsule), and in the shader the four-octave normal from the
 * look-up (computeWaterNormal), the ripples (addRipples), Schlick's fresnel, the sky band (computeSkyReflection), the
 * value noise, the foam rings (computeIntersectionFoam), the shoreline's noisy edge, the specular and shore glow terms,
 * the shadow term, ripple slots (spawnRipple) and foam sources (setFoamSources).
 * Changed or added for Bellweather (task WT1, 21 Dec 2026): any geometry (a rectangle, a ribbon along a channel) instead
 * of a terrain-following plane; the mask is 8-bit, one channel, any rectangle of the world and read per pixel (no float
 * textures or vertex texture reads, for phones) with paintRect and paintPath added; ripples and foam sources are vec4 and
 * vec3 arrays (a quarter of the uniform slots); a channel's flow (the normals carried downstream along the ribbon); the
 * game's shared light (sun direction and colour, sky) tints the sky band; an optional mirror texture (the pool's
 * reflection pass) mixed into the reflection; foam lapping at the shore; fog, tone mapping and colour space; tiers
 * (fewer octaves and ripples on Medium and Low, the same colours); `feel` (ripples where something moves through the
 * water) and drops (small ripples now and then). Game-agnostic: the game gives shapes, colours and places.
 */
import * as T from 'three';
import { waterLight, ribbon } from './water';

export type WaterTier = 'high' | 'medium' | 'low';
/** colours and strengths of one body of water (data, from the world) */
export interface StyledWaterLook {
  deep: string; shallow: string; foam: string; skyLow: string; skyHigh: string;
  /** body opacity at depth and at the shore */
  opacity?: [number, number];
  /** how strongly the sky band shows at grazing angles (author's 0.25) */
  reflection?: number;
  /** the mirror texture's share of the reflection where there is one */
  mirror?: number;
  shoreGlow?: number;
  /** foam lapping at the shore (0 none) */
  shoreFoam?: number;
  /** sun glint: power, intensity */
  specular?: [number, number];
  /** slope of the surface (author's 6) */
  rippleBoost?: number;
  /** how fast the pattern drifts (author's 3; a channel's flow in m/s when it flows) */
  flowSpeed?: number;
  /** world metres to the pattern's units (author's water was 80 m across; small pools want a finer pattern: > 1) */
  scale?: number;
  /** small ripples a second, anywhere on the water (petals, insects) */
  drops?: number;
  /** how deep the deepest part reads (0 … 1 of the deep colour: a shallow rill < 1) */
  depth?: number;
  /** painted sparkles where the sun's highlight runs over the ripples (0 none) */
  glint?: number;
  /** light flecks of froth carried on the surface (drawn out along a channel's flow; 0 none) */
  flecks?: number;
  /** (WT2) a long slow swell across a wide water: its slope, wavelength (m), speed (m/s) and heading (x, z) */
  swell?: [number, number, number, number, number];
  /** (WT2) broad soft-edged brush patches in a few tones: strength (share of the colour), size (m) across x and along z */
  patches?: [number, number, number];
  /** (task WL1) the sun on the water: strength, how much of the water it gathers on (0..1), and how many times finer than a lake's it is drawn (a small pool; default 1).
   *  Its strokes thicken where the surface comes nearest to throwing the sun at the eye, a few of them burn, the rest are thin (WL1-R12) */
  glitter?: [number, number, number?];
  /** (WT2) how much of the scene's fog it takes (default 1; less for a wide far water standing beside unfogged ones) */
  fog?: number;
}

const TIER = { high: { octaves: 4, ripples: 32, foam: 24 }, medium: { octaves: 3, ripples: 16, foam: 16 }, low: { octaves: 2, ripples: 8, foam: 12 } } as const;

// ---------------------------------------------------------------- the noise look-up (boona13, WaterNoiseLUT.ts)
let sharedLUT: T.DataTexture | null = null;
/** value noise with packed derivatives (R value, G d/dx, B d/dy around .5), made on the CPU once and shared (also by other
 *  water: kit/falling-sheet.ts) */
export function noiseLUT(): T.DataTexture {
  if (sharedLUT) return sharedLUT;
  const res = 256, data = generateNoiseLUT(res, 1337);
  const t = new T.DataTexture(data, res, res, T.RGBAFormat, T.UnsignedByteType);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return (sharedLUT = t);
}
function generateNoiseLUT(res: number, seed: number): Uint8Array {
  // Build a base random scalar field, then smooth with a 4x4 B-spline kernel
  // for soft, low-frequency variation. Derivatives use centred differences.
  const random = new Float32Array(res * res);
  let s = seed >>> 0;
  for (let i = 0; i < random.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    random[i] = (s & 0xffff) / 0xffff;
  }
  const smoothed = new Float32Array(res * res);
  for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) smoothed[y * res + x] = bicubicSample(random, res, x + 0.5, y + 0.5);
  const data = new Uint8Array(res * res * 4);
  for (let y = 0; y < res; y++) {
    for (let x = 0; x < res; x++) {
      const c = smoothed[y * res + x];
      const xR = (x + 1) % res, xL = (x - 1 + res) % res, yU = (y + 1) % res, yD = (y - 1 + res) % res;
      const dx = (smoothed[y * res + xR] - smoothed[y * res + xL]) * (-1.0 / 3.0);
      const dy = (smoothed[yU * res + x] - smoothed[yD * res + x]) * (-1.0 / 3.0);
      const idx = (y * res + x) * 4;
      data[idx + 0] = Math.round(clamp01(c) * 255);
      data[idx + 1] = Math.round(clamp01(dx + 0.5) * 255);
      data[idx + 2] = Math.round(clamp01(dy + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  return data;
}
function bicubicSample(field: Float32Array, size: number, fx: number, fy: number): number {
  const ix = Math.floor(fx), iy = Math.floor(fy), dx = fx - ix, dy = fy - iy;
  let value = 0;
  for (let ky = -1; ky <= 2; ky++) {
    const wy = bsplineWeight(dy - ky), sy = ((iy + ky) % size + size) % size;
    for (let kx = -1; kx <= 2; kx++) { const wx = bsplineWeight(dx - kx), sx = ((ix + kx) % size + size) % size; value += field[sy * size + sx] * wx * wy; }
  }
  return value;
}
function bsplineWeight(t: number): number {
  const at = Math.abs(t);
  if (at < 1) return (3 * at * at * at - 6 * at * at + 4) / 6;
  if (at < 2) { const v = 2 - at; return (v * v * v) / 6; }
  return 0;
}
function clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }
function smoothstep(edge0: number, edge1: number, x: number): number { const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0))); return t * t * (3 - 2 * t); }

// ---------------------------------------------------------------- the mask (boona13, WaterMask.ts; 8-bit, any rectangle)
/** where the water is and how deep it reads (0 dry .. 1 deep), painted in world metres over a rectangle of the world */
export class WaterMask {
  readonly res: [number, number]; readonly min: [number, number]; readonly size: [number, number];
  private data: Float32Array; private bytes: Uint8Array; private texture: T.DataTexture;
  /** the rectangle x0..x1, z0..z1 of the world at `perMetre` texels a metre */
  constructor(x0: number, x1: number, z0: number, z1: number, perMetre = 40) {
    this.min = [x0, z0]; this.size = [x1 - x0, z1 - z0];
    this.res = [Math.max(8, Math.ceil(this.size[0] * perMetre)), Math.max(8, Math.ceil(this.size[1] * perMetre))];
    this.data = new Float32Array(this.res[0] * this.res[1]); this.bytes = new Uint8Array(this.res[0] * this.res[1]);
    this.texture = new T.DataTexture(this.bytes, this.res[0], this.res[1], T.RedFormat, T.UnsignedByteType);
    this.texture.wrapS = this.texture.wrapT = T.ClampToEdgeWrapping; this.texture.magFilter = this.texture.minFilter = T.LinearFilter; this.texture.needsUpdate = true;
  }
  getTexture() { return this.texture; }
  /** the mask's value at a world point (nearest texel; 0 outside) */
  at(x: number, z: number) {
    const ix = Math.floor((x - this.min[0]) / this.size[0] * this.res[0]), iz = Math.floor((z - this.min[1]) / this.size[1] * this.res[1]);
    return ix < 0 || iz < 0 || ix >= this.res[0] || iz >= this.res[1] ? 0 : this.data[iz * this.res[0] + ix];
  }
  /** paint by a distance field: v = 1 - smoothstep(r - blur/2, r + blur, d(x, z)) over the box the field can touch */
  private paint(bx0: number, bx1: number, bz0: number, bz1: number, value: (wx: number, wz: number) => number) {
    const [rx, rz] = this.res, tx = this.size[0] / rx, tz = this.size[1] / rz;
    const x0 = Math.max(0, Math.floor((bx0 - this.min[0]) / tx)), x1 = Math.min(rx - 1, Math.ceil((bx1 - this.min[0]) / tx));
    const z0 = Math.max(0, Math.floor((bz0 - this.min[1]) / tz)), z1 = Math.min(rz - 1, Math.ceil((bz1 - this.min[1]) / tz));
    for (let iz = z0; iz <= z1; iz++) {
      const wz = this.min[1] + (iz + .5) * tz;
      for (let ix = x0; ix <= x1; ix++) {
        const wx = this.min[0] + (ix + .5) * tx, v = value(wx, wz), idx = iz * rx + ix;
        if (v > this.data[idx]) { this.data[idx] = v; this.bytes[idx] = Math.round(clamp01(v) * 255); }
      }
    }
    this.texture.needsUpdate = true;
  }
  /** a soft-edged round pond (boona13's paintCircle) */
  paintCircle(cx: number, cz: number, radius: number, blur = 1.5) {
    const m = radius + blur;
    this.paint(cx - m, cx + m, cz - m, cz + m, (wx, wz) => 1.0 - smoothstep(radius - blur * 0.5, radius + blur, Math.hypot(wx - cx, wz - cz)));
  }
  /** a capsule, for rivers and channels (boona13's paintCapsule) */
  paintCapsule(ax: number, az: number, bx: number, bz: number, halfWidth: number, blur = 1.5) {
    const m = halfWidth + blur, dx = bx - ax, dz = bz - az, lenSq = dx * dx + dz * dz;
    this.paint(Math.min(ax, bx) - m, Math.max(ax, bx) + m, Math.min(az, bz) - m, Math.max(az, bz) + m, (wx, wz) => {
      let dist: number;
      if (lenSq < 1e-8) dist = Math.hypot(wx - ax, wz - az);
      else { const t = Math.max(0, Math.min(1, ((wx - ax) * dx + (wz - az) * dz) / lenSq)); dist = Math.hypot(wx - (ax + dx * t), wz - (az + dz * t)); }
      return 1.0 - smoothstep(halfWidth - blur * 0.5, halfWidth + blur, dist);
    });
  }
  /** (WT1) capsules along a path of points */
  paintPath(pts: { x: number; z: number }[], halfWidth: number, blur = 1.5) { for (let i = 0; i + 1 < pts.length; i++) this.paintCapsule(pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, halfWidth, blur); }
  /** (WT2) any field over a box of the world: v(x, z) in 0 … 1 */
  paintField(x0: number, x1: number, z0: number, z1: number, v: (x: number, z: number) => number) { this.paint(x0, x1, z0, z1, v); }
  /** (WT1) a rectangle with rounded corners: deep inside, shallowing over `blur` metres to its edge */
  paintRect(cx: number, cz: number, halfX: number, halfZ: number, blur = .5, corner = .2) {
    this.paint(cx - halfX, cx + halfX, cz - halfZ, cz + halfZ, (wx, wz) => {
      const qx = Math.abs(wx - cx) - (halfX - corner), qz = Math.abs(wz - cz) - (halfZ - corner);
      const outside = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - corner;   // < 0 inside
      return smoothstep(0, blur, -outside) * .75 + .25 * (outside < 0 ? 1 : 0);
    });
  }
  dispose() { this.texture.dispose(); }
}

// ---------------------------------------------------------------- the shader (boona13, waterShader.glsl.ts; WT1 changes as above)
const VERTEX = /* glsl */`
  #include <common>
  #include <fog_pars_vertex>
  #include <shadowmap_pars_vertex>
  varying vec3 vWorldPos;
  #ifdef FLOW
    attribute float aSide; attribute float aAlong; attribute vec2 aFlow;
    uniform float uHalfWidth;
    varying vec2 vFlowP; varying vec2 vFlowDir;
  #endif
  #ifdef USE_MIRROR
    uniform mat4 uReflMatrix; varying vec4 vRC;
  #endif
  void main() {
    // shadowmap_vertex needs a transformedNormal in scope; the surface faces up.
    vec3 transformedNormal = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    #ifdef FLOW
      vFlowP = vec2(aSide * uHalfWidth, aAlong); vFlowDir = aFlow;
    #endif
    #ifdef USE_MIRROR
      vRC = uReflMatrix * worldPosition;
    #endif
    vec4 mvPosition = viewMatrix * worldPosition;
    gl_Position = projectionMatrix * mvPosition;
    #ifdef FAR_PLANE
      // (WT2) a wide water reaching past the far plane is drawn on it there, not cut away
      gl_Position.z = min(gl_Position.z, gl_Position.w * .99994);
    #endif
    #include <shadowmap_vertex>
    #include <fog_vertex>
  }
`;

const FRAGMENT = /* glsl */`
  #include <common>
  #include <packing>
  #include <fog_pars_fragment>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>

  uniform float time;
  uniform sampler2D waterMask;
  uniform vec2  maskMin;
  uniform vec2  maskSize;
  uniform sampler2D noiseLUT;
  uniform vec3  deepColor;
  uniform vec3  shallowColor;
  uniform vec3  foamColor;
  uniform vec3  skyLowColor;
  uniform vec3  skyHighColor;
  uniform vec3  uSunDir, uSunCol, uSky;
  uniform vec4  rippleSources[MAX_RIPPLES];   // x, start time, z, strength
  uniform int   rippleCount;
  uniform float rippleBoost;
  uniform float flowSpeed;
  uniform float worldScale;
  uniform float specularPower;
  uniform float specularIntensity;
  uniform float reflectionStrength;
  uniform float shoreGlow;
  uniform float shoreFoam;
  uniform float maxDepth;
  uniform float glint;
  uniform float flecks;
  uniform vec2  waterOpacity;                 // at depth, at the shore
  #ifdef SWELL
    uniform vec4 uSwell; uniform vec2 uSwellDir;   // slope, wavelength, speed, -; heading
  #endif
  #ifdef PATCHES
    uniform vec3 uPatches; uniform vec3 uGlitter;   // (uGlitter: task WL1)
  #endif
  uniform float uFogK;
  uniform vec3  foamSources[MAX_FOAM];        // x, z, radius
  uniform int   foamCount;
  #ifdef USE_MIRROR
    uniform sampler2D uRefl; uniform float uHasRefl, uMirror; varying vec4 vRC;
  #endif
  #ifdef FLOW
    varying vec2 vFlowP; varying vec2 vFlowDir;
  #endif
  varying vec3 vWorldPos;

  // Per-octave deterministic flow direction.
  vec2 octaveFlowDir(int octave) {
    float seed  = float(octave) * 5.17 + 17.0;
    float angle = fract(sin(seed * 127.1 + 311.7) * 43758.5453) * 6.283185;
    return vec2(cos(angle), sin(angle));
  }
  float octaveRotAngle(int octave) { return float(octave) * 10.1664 + 7.0; }

  // Gradient sum from the noise LUT. Each octave samples the LUT at a different scale + rotation + flow direction;
  // the gradients are accumulated and used as the perturbed surface normal. (WT1: in a channel every octave drifts
  // downstream, along p.y; the gradient comes back in p's axes.)
  vec2 computeWaterGrad(vec2 p) {
    float scales[4]; scales[0] = 2.0; scales[1] = 4.0; scales[2] = 8.0; scales[3] = 12.0;
    float amps[4];   amps[0] = 2.0;   amps[1] = 2.0;   amps[2] = 0.5;   amps[3] = 0.2;
    vec2 accumGrad = vec2(0.0);
    for (int i = 0; i < OCTAVES; i++) {
      float scale = scales[i], amp = amps[i], angle = octaveRotAngle(i);
      float ca = cos(angle), sa = sin(angle);
      mat2 rot = mat2(ca, sa, -sa, ca);
      #ifdef FLOW
        vec2 flow = (vec2(0.0, -1.0) * (1.0 + 0.15 * float(i)) + 0.12 * octaveFlowDir(i)) * time * flowSpeed * worldScale * scale;
      #else
        vec2 flow = octaveFlowDir(i) * time * flowSpeed;
      #endif
      vec2 uv = rot * ((p * worldScale * scale) + flow) * 0.012;
      vec3 s = texture2D(noiseLUT, uv).xyz;
      s = s * vec3(1.0, 2.0, 2.0) + vec3(-0.5, -1.0, -1.0);
      float derivScale = amp * scale * 0.012;
      accumGrad += rot * (s.yz * derivScale);
    }
    return accumGrad;
  }

  vec3 addRipples(vec3 normal, vec2 worldXZ) {
    vec3 rippleGrad = vec3(0.0);
    for (int i = 0; i < MAX_RIPPLES; i++) {
      if (i >= rippleCount) break;
      vec4 r = rippleSources[i];
      vec2 src = r.xz;
      float startTime = r.y, strength = r.w;
      if (strength < 0.001) continue;
      float age = time - startTime;
      if (age < 0.0 || age > 1.8) continue;
      float dist       = distance(worldXZ, src);
      float waveRadius = age * 2.35 * RIPPLE_SPEED;
      float waveFront  = (dist - waveRadius) / RIPPLE_SPEED;
      float envelope   = exp(-abs(waveFront) * 9.0) * exp(-age * 1.35) * strength;
      float phase      = waveFront * 18.0 - age * 12.0;
      float ripple     = sin(phase) * envelope;
      vec2 dir         = normalize(worldXZ - src + vec2(0.001));
      rippleGrad.xz   += dir * ripple * 0.5;
    }
    return normalize(normal + rippleGrad);
  }

  // Schlick Fresnel with F0 = 0.04 (water IOR ~1.33).
  float fresnelSchlick(float NdotV) { float f = 1.0 - NdotV, f2 = f * f; return 0.04 + 0.96 * f2 * f2 * f; }

  // Procedural sky gradient used in place of a real reflection probe: the horizon stays in skyLowColor for a long
  // time, then ramps quickly toward skyHighColor for upward-facing reflections.
  vec3 computeSkyReflection(vec3 reflDir) {
    float ry = clamp(reflDir.y + 0.2, 0.0, 1.0);
    float t  = pow(clamp(1.0 - pow(1.0 - ry, 14.0), 0.0, 1.0), 0.65);
    return mix(skyLowColor, skyHighColor, t);
  }

  float hash2d(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float valueNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
    float a = hash2d(i), b = hash2d(i + vec2(1.0, 0.0)), c = hash2d(i + vec2(0.0, 1.0)), d = hash2d(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  // Procedural intersection foam: bright noise rings around foam sources (stones, posts, things standing in the water).
  float computeIntersectionFoam(vec2 worldXZ) {
    float foam = 0.0;
    for (int i = 0; i < MAX_FOAM; i++) {
      if (i >= foamCount) break;
      vec3 f = foamSources[i];
      float dist = distance(worldXZ, f.xy);
      if (dist > f.z) continue;
      float t = dist / f.z;
      float foamMask = (1.0 - smoothstep(0.15, 1.0, t));
      float n1 = valueNoise(worldXZ * 11.0 + vec2(time * 0.7, time * -0.5));
      float n2 = valueNoise(worldXZ * 5.5  - vec2(time * 0.4, time * 0.3));
      float noiseVal = n1 * 0.65 + n2 * 0.35;
      float threshold = 0.22 + t * 0.35;
      foam = max(foam, foamMask * smoothstep(threshold, threshold + 0.18, noiseVal));
    }
    return foam;
  }

  void main() {
    float maskValue = texture2D(waterMask, (vWorldPos.xz - maskMin) / maskSize).r;
    float edgeNoise = valueNoise(vWorldPos.xz * 3.2 * worldScale) * 0.1;
    float maskWithNoise = maskValue + edgeNoise - 0.04;
    if (maskWithNoise < 0.1) discard;

    float alpha       = smoothstep(0.1, 0.3, maskWithNoise);
    float depthFactor = smoothstep(0.1, 0.85, maskValue) * maxDepth;

    #ifdef FLOW
      vec2 g = computeWaterGrad(vFlowP);
      vec2 fd = normalize(vFlowDir), across = vec2(fd.y, -fd.x);   // (water.ts ribbon: aSide runs along up x downstream)
      vec2 grad = g.x * across + g.y * fd;
    #else
      vec2 grad = computeWaterGrad(vWorldPos.xz);
    #endif
    #ifdef SWELL
      // (WT2) a long slow swell: two broad crests a little apart in heading, the light along them in long bands
      { vec2 d1 = normalize(uSwellDir), d2 = normalize(uSwellDir + vec2(-uSwellDir.y, uSwellDir.x) * 0.35);
        float k = 6.283185 / uSwell.y, w = k * uSwell.z;
        grad += (d1 * cos(dot(vWorldPos.xz, d1) * k - time * w) + d2 * cos(dot(vWorldPos.xz, d2) * k * 1.37 - time * w * 1.17 + 1.7) * 0.6) * uSwell.x / max(rippleBoost, 0.01); }
    #endif
    vec3 normal = normalize(vec3(grad.x * rippleBoost, 1.0, grad.y * rippleBoost));
    normal = addRipples(normal, vWorldPos.xz);

    vec3 viewDir  = normalize(cameraPosition - vWorldPos);
    vec3 lightDir = normalize(uSunDir);
    float NdotV   = max(dot(normal, viewDir), 0.0);
    float fresnel = fresnelSchlick(NdotV);

    vec3 reflDir = reflect(-viewDir, normal);
    if (reflDir.y < 0.0) reflDir.y = -reflDir.y;
    // the painted sky band, lit by the hour (the sun's colour) and the sky's own tint
    vec3 skyReflection = computeSkyReflection(reflDir) * (0.55 + 0.45 * uSunCol) * mix(vec3(1.0), uSky / max(max(uSky.r, max(uSky.g, uSky.b)), 0.05), 0.25);
    #ifdef USE_MIRROR
      if (uHasRefl > 0.5) {
        vec2 ruv = vRC.xy / vRC.w + normal.xz * 0.04;   // (inside the mirror pass's drawn window: kit/mirror-window.ts pads .0125)
        skyReflection = mix(skyReflection, texture2D(uRefl, ruv).rgb, uMirror);
      }
    #endif

    vec3 bodyColor = mix(shallowColor, deepColor, depthFactor);

    // Without true SSR we boost the reflection term to compensate for the missing scene reflections.
    float reflAmount = max(fresnel, 0.15 + reflectionStrength * (1.0 - NdotV));
    vec3 color = mix(bodyColor, skyReflection, reflAmount);

    #ifdef PATCHES
      // (WT2) painted: broad patches of a few near tones, drifting slowly, their edges wandering
      { vec2 pq = vWorldPos.xz / uPatches.yz + vec2(time * 0.012, 0.0);
        pq += (vec2(texture2D(noiseLUT, pq * 1.9 / 256.0).r, texture2D(noiseLUT, pq * 1.9 / 256.0 + 0.37).r) - 0.5) * 2.4;
        float pk = clamp((texture2D(noiseLUT, pq / 256.0).r - 0.5) * 2.4 + 0.5, 0.0, 1.0) * 4.0, pf = fract(pk);
        color *= 1.0 + uPatches.x * (floor(pk) + smoothstep(0.35, 0.65, pf) - 2.0) * 0.5; }
    #endif

    float NdotL = max(dot(normal, lightDir), 0.0);
    color *= 0.85 + 0.15 * NdotL;

    vec3 halfVec = normalize(viewDir + lightDir);
    float NdotH = max(dot(normal, halfVec), 0.0);
    float spec = pow(NdotH, specularPower) * NdotL;
    color += uSunCol * vec3(1.0, 0.97, 0.90) * spec * specularIntensity;
    // (WT1) painted sparkles: short bright flecks on the ripples inside the sun's broad highlight, drifting with the water
    if (glint > 0.0) {
      float broad = pow(NdotH, 18.0);
      float fleck = smoothstep(0.78, 0.93, valueNoise(vWorldPos.xz * vec2(16.0, 7.0) * worldScale + normal.xz * 9.0 + vec2(time * 0.5, -time * 0.3)));
      color += uSunCol * fleck * broad * glint;
    }

    #ifdef PATCHES
      // (task WL1) the sun caught on the backs of the swell: short warm strokes across the view, gathered in drifting shoals, gone far off
      if (uGlitter.x > 0.0) { vec2 gq = vWorldPos.xz * uGlitter.z; float gd = distance(cameraPosition, vWorldPos);
        float shoal = smoothstep(0.52 - uGlitter.y * 0.4, 0.94 - uGlitter.y * 0.4, valueNoise(gq * vec2(0.09, 0.034) + vec2(time * 0.03, 0.0)));
        float st = valueNoise(gq * vec2(1.5, 0.42) + normal.xz * 3.0 + vec2(-time * 0.55, time * 0.12)) * 0.65 + valueNoise(gq * vec2(3.1, 0.9) + vec2(time * 0.4, 0.0)) * 0.35;
        // (WL1-R12) toward the sun's own reflection the strokes widen and gather, and the crests among them burn; away from it a few thin ones
        float toward = smoothstep(0.52, 0.84, halfVec.y + (normal.x * lightDir.x + normal.z * lightDir.z) * 0.12), cut = mix(0.755, 0.665, toward);
        float stroke = smoothstep(cut, cut + 0.05, st), core = smoothstep(cut + 0.085, cut + 0.125, st);
        color += uSunCol * (stroke * mix(0.28, 0.5, toward) + core * mix(0.5, 2.6, toward)) * mix(shoal * 0.55, max(shoal, 0.45), toward) * uGlitter.x * (1.0 - smoothstep(70.0, 240.0, gd)); }
    #endif

    color += skyReflection * (1.0 - depthFactor) * shoreGlow;

    #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow wdls = directionalLightShadows[0];
      // (WT2) a water told not to take shadows (one far below its place: the shadow map's edge would cut a hard shape on it) takes none
      float waterShadow = !receiveShadow ? 1.0 : getShadow(directionalShadowMap[0], wdls.shadowMapSize, wdls.shadowIntensity,
                                    wdls.shadowBias, wdls.shadowRadius, vDirectionalShadowCoord[0]);
      color *= mix(0.58, 1.0, waterShadow);
    #endif

    // foam: rings round what stands in the water, and (WT1) lapping along the shore
    float foam = foamCount > 0 ? computeIntersectionFoam(vWorldPos.xz) : 0.0;
    if (shoreFoam > 0.0) {
      float shore = smoothstep(0.1, 0.85, maskValue);
      float lap = 1.0 - smoothstep(0.0, 0.32, shore + 0.07 * sin(time * 1.3 + valueNoise(vWorldPos.xz * 2.0) * 6.0));
      float n = valueNoise(vWorldPos.xz * 22.0 * worldScale + vec2(time * 0.35, -time * 0.25)) * 0.6 + valueNoise(vWorldPos.xz * 9.0 * worldScale - time * 0.2) * 0.4;
      foam = max(foam, lap * smoothstep(0.5 - lap * 0.3, 0.62 - lap * 0.3, n) * shoreFoam);
    }
    // (WT1) flecks of froth carried on the water: drawn out downstream in a channel, drifting slowly on a pool
    if (flecks > 0.0) {
      #ifdef FLOW
        vec2 fq = vec2(vFlowP.x * 7.0, (vFlowP.y - time * flowSpeed) * 2.2) * worldScale;
      #else
        vec2 fq = vWorldPos.xz * 4.0 * worldScale + vec2(time * 0.06, -time * 0.045);
      #endif
      float fl = valueNoise(fq + normal.xz * 4.0) * 0.6 + valueNoise(fq * 2.7 + 5.0) * 0.4;
      foam = max(foam, smoothstep(0.64, 0.8, fl) * flecks);
    }
    vec3 foamTint = foamColor * (0.7 + 0.3 * uSunCol);
    color = mix(color, foamTint, foam * 0.75);

    alpha *= mix(waterOpacity.y, waterOpacity.x, depthFactor);
    alpha = mix(alpha, 1.0, foam * 0.5);
    gl_FragColor = vec4(color, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 unfogged = gl_FragColor.rgb;
    #include <fog_fragment>
    gl_FragColor.rgb = mix(unfogged, gl_FragColor.rgb, uFogK);
  }
`;

// ---------------------------------------------------------------- the water
export interface StyledWaterOptions {
  geometry: T.BufferGeometry; mask: WaterMask; look: StyledWaterLook; tier: WaterTier;
  /** the surface's height (world y; for `feel`) */
  y: number;
  /** a mirror texture (a reflection pass): its lookup matrix is `uniforms.uReflMatrix` */
  mirror?: T.Texture | null;
  /** a channel: the geometry carries aSide, aAlong and aFlow (flowRibbon) and is `halfWidth` across each way */
  flow?: { halfWidth: number };
  /** where foam rings stand: [x, z, radius] */
  foam?: [number, number, number][];
  /** ripples widen at this rate (1 = the author's 2.35 m/s) */
  rippleSpeed?: number;
  /** (WT2) a wide water reaching past the camera's far plane: drawn on it there, not cut away */
  far?: boolean;
  seed?: number;
}
export interface StyledWater {
  mesh: T.Mesh; material: T.ShaderMaterial; mask: WaterMask;
  uniforms: Record<string, T.IUniform>;
  /** a ripple at (x, z) */
  ripple(x: number, z: number, strength?: number): void;
  /** something at `p` (key: who it is): ripples as it moves through the water, a small one now and then while it stands */
  feel(key: object, p: T.Vector3, dt: number): void;
  tick(dt: number): void;
  dispose(): void;
}

export function styledWater(o: StyledWaterOptions): StyledWater {
  const L = o.look, tier = TIER[o.tier], c = (s: string) => new T.Color(s);
  const v3 = (s: string) => { const k = c(s); return new T.Vector3(k.r, k.g, k.b); };
  const uniforms: Record<string, T.IUniform> = {
    ...T.UniformsUtils.merge([T.UniformsLib.lights, T.UniformsLib.fog]),
    time: { value: 0 },
    waterMask: { value: o.mask.getTexture() }, maskMin: { value: new T.Vector2(...o.mask.min) }, maskSize: { value: new T.Vector2(...o.mask.size) },
    noiseLUT: { value: noiseLUT() },
    deepColor: { value: v3(L.deep) }, shallowColor: { value: v3(L.shallow) }, foamColor: { value: v3(L.foam) },
    skyLowColor: { value: v3(L.skyLow) }, skyHighColor: { value: v3(L.skyHigh) },
    rippleSources: { value: Array.from({ length: tier.ripples }, () => new T.Vector4(0, -99, 0, 0)) }, rippleCount: { value: 0 },
    rippleBoost: { value: L.rippleBoost ?? 6 }, flowSpeed: { value: L.flowSpeed ?? 3 }, worldScale: { value: L.scale ?? 1 },
    specularPower: { value: L.specular?.[0] ?? 256 }, specularIntensity: { value: L.specular?.[1] ?? .8 },
    reflectionStrength: { value: L.reflection ?? .25 }, shoreGlow: { value: L.shoreGlow ?? .08 }, shoreFoam: { value: L.shoreFoam ?? 0 },
    maxDepth: { value: L.depth ?? 1 }, glint: { value: L.glint ?? 0 }, flecks: { value: L.flecks ?? 0 },
    waterOpacity: { value: new T.Vector2(...(L.opacity ?? [.92, .92])) },
    foamSources: { value: Array.from({ length: tier.foam }, () => new T.Vector3()) }, foamCount: { value: 0 },
    uHalfWidth: { value: o.flow?.halfWidth ?? 1 },
    uRefl: { value: o.mirror ?? null }, uHasRefl: { value: o.mirror ? 1 : 0 }, uMirror: { value: L.mirror ?? .6 }, uReflMatrix: { value: new T.Matrix4() },
    uPatches: { value: new T.Vector3(...(L.patches ?? [0, 1, 1])) }, uGlitter: { value: new T.Vector3(L.glitter?.[0] ?? 0, L.glitter?.[1] ?? 0, L.glitter?.[2] ?? 1) } /* (task WL1) */, uFogK: { value: L.fog ?? 1 },
    uSwell: { value: new T.Vector4(L.swell?.[0] ?? 0, L.swell?.[1] ?? 1, L.swell?.[2] ?? 0, 0) }, uSwellDir: { value: new T.Vector2(L.swell?.[3] ?? 1, L.swell?.[4] ?? 0) },
  };
  // the game's one light for all water (kit/water.ts tickWater): shared by reference
  Object.assign(uniforms, { uSunDir: waterLight.uSunDir, uSunCol: waterLight.uSunCol, uSky: waterLight.uSky });
  const defines: Record<string, string | number> = { OCTAVES: tier.octaves, MAX_RIPPLES: tier.ripples, MAX_FOAM: tier.foam, RIPPLE_SPEED: (o.rippleSpeed ?? 1).toFixed(3) };
  if (o.flow) defines.FLOW = '';
  if (o.mirror) defines.USE_MIRROR = '';
  if (L.swell) defines.SWELL = '';
  if (L.patches) defines.PATCHES = '';
  if (o.far) defines.FAR_PLANE = '';
  const material = new T.ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, defines, lights: true, fog: true, transparent: true, depthWrite: false });
  material.name = 'styled-water';
  const mesh = new T.Mesh(o.geometry, material); mesh.name = 'styled-water'; mesh.renderOrder = 3; mesh.receiveShadow = true; mesh.castShadow = false;
  if (o.foam?.length) { const F = uniforms.foamSources.value as T.Vector3[], n = Math.min(o.foam.length, tier.foam); for (let i = 0; i < n; i++) F[i].set(...o.foam[i]); uniforms.foamCount.value = n; }

  let t = 0, next = 0, seed = (o.seed ?? 1) >>> 0 || 1;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const R = uniforms.rippleSources.value as T.Vector4[];
  // (boona13's spawnRipple: a free or the oldest slot; each fades over ~1.8 s)
  const ripple = (x: number, z: number, strength = 1) => {
    let slot = -1, oldest = 0;
    for (let i = 0; i < R.length; i++) { if (t - R[i].y > 1.8 || R[i].w < .001) { slot = i; break; } if (R[i].y < R[oldest].y) oldest = i; }
    if (slot < 0) slot = oldest;
    R[slot].set(x, t, z, strength);
    uniforms.rippleCount.value = Math.max(uniforms.rippleCount.value as number, slot + 1);
  };
  const seen = new WeakMap<object, { x: number; z: number; wait: number }>();
  const drops = L.drops ?? 0, [mx, mz] = o.mask.min, [sx, sz] = o.mask.size;
  return {
    mesh, material, mask: o.mask, uniforms, ripple,
    feel(key, p, dt) {
      const wet = Math.abs(p.y - o.y) < .6 && o.mask.at(p.x, p.z) > .2;
      let s = seen.get(key); if (!s) { s = { x: p.x, z: p.z, wait: 0 }; seen.set(key, s); }
      if (!wet) { s.x = p.x; s.z = p.z; s.wait = 0; return; }
      s.wait -= dt; const moved = Math.hypot(p.x - s.x, p.z - s.z);
      if (moved > .28 || s.wait <= 0) { ripple(p.x, p.z, moved > .28 ? .9 : .35); s.x = p.x; s.z = p.z; s.wait = moved > .28 ? .5 : 1.4; }
    },
    tick(dt) {
      t += dt; uniforms.time.value = t;
      if (drops > 0 && t >= next) {
        next = t + (.4 + rnd() * 1.2) / drops;
        for (let k = 0; k < 6; k++) { const x = mx + rnd() * sx, z = mz + rnd() * sz; if (o.mask.at(x, z) > .5) { ripple(x, z, .25 + rnd() * .3); break; } }
      }
    },
    dispose() { o.geometry.dispose(); material.dispose(); o.mask.dispose(); },
  };
}

/** a channel's surface: water.ts's ribbon along `pts` (`width` across) with each vertex's downstream direction (aFlow) */
export function flowRibbon(pts: T.Vector3[], width: number) {
  const r = ribbon(pts, width), n = pts.length, flow = new Float32Array(n * 5 * 2), d = new T.Vector3();
  for (let i = 0; i < n; i++) {
    d.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).setY(0); if (d.lengthSq() < 1e-8) d.set(1, 0, 0); d.normalize();
    for (let k = 0; k < 5; k++) { flow[(i * 5 + k) * 2] = d.x; flow[(i * 5 + k) * 2 + 1] = d.z; }
  }
  r.geometry.setAttribute('aFlow', new T.Float32BufferAttribute(flow, 2));
  return r;
}
