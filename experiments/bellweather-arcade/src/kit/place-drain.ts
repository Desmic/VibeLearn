import * as T from 'three';

// (task ST2, the whole file) Colour leaves a place, not a picture: how much of a thing's colour is gone hangs on where the thing stands in the world, read from the picture's own
// depth, so it holds from every lens. Warm colours go first (cloth, flowers, lamps), blue and green last (water, air). `keep`: up to KEEPS round places where colour
// stays, or has come back: a light one looks toward (`through`: also what is behind it), a person, or a wave going out from where something opened.
// Drawn by kit/lens-focus.ts as a part of its one pass, off (no cost) while `k` is 0. Game-agnostic: the game says where and how much.

export const KEEPS = 14;
export interface Keep { x: number; y: number; z: number; /** how far colour stays whole, and over how much further it thins out (m) */ r: number; soft: number; /** what is behind it keeps its colour too */ through?: boolean; /** how much of its colour it keeps, 0 … 1 (1) */ k?: number }

const at = Array.from({ length: KEEPS }, () => new T.Vector4(0, -999, 0, .001)), how = Array.from({ length: KEEPS }, () => new T.Vector3(1, 0, 0));
export const placeDrain = {
  /** how much colour is gone where nothing keeps it (0 … 1) */ k: 0,
  /** how much of the blue and green goes with it (0 … 1) */ cool: .5,
  /** how much dimmer it is there, and how far its lights are taken down (0 … 1) */ dim: .12, lights: .8,
  /** what the grey leans to */ tint: new T.Color(.93, .97, 1.07),
  /** the scene's depth and the camera it was drawn with */ depth: (): T.Texture | null => null, camera: null as T.Camera | null,
  uniforms: { pdDepth: { value: null as T.Texture | null }, pdInv: { value: new T.Matrix4() }, pdEye: { value: new T.Vector3() }, pdK: { value: 0 }, pdHow: { value: new T.Vector4() }, pdTint: { value: new T.Color() }, pdAt: { value: at }, pdKeep: { value: how } },
  keep(list: Keep[]) { for (let i = 0; i < KEEPS; i++) { const p = list[i]; if (p) { at[i].set(p.x, p.y, p.z, p.r); how[i].set(Math.max(.01, p.soft), p.through ? 1 : 0, p.k ?? 1); } else { at[i].set(0, -999, 0, .001); how[i].set(.01, 0, 0); } } },
  /** before the pass is drawn; false: nothing to do */
  ready() { const U = this.uniforms, c = this.camera, d = this.k > .001 && c ? this.depth() : null; if (!d || !c) { U.pdK.value = 0; return false; }
    U.pdDepth.value = d; U.pdK.value = this.k; U.pdHow.value.set(this.cool, this.dim, this.lights, 0); U.pdTint.value.copy(this.tint); U.pdInv.value.multiplyMatrices(c.matrixWorld, c.projectionMatrixInverse); U.pdEye.value.setFromMatrixPosition(c.matrixWorld); return true; },
};
export const PLACE_DRAIN_GLSL = /* glsl */`
  uniform highp sampler2D pdDepth; uniform mat4 pdInv; uniform vec3 pdEye, pdTint; uniform float pdK; uniform vec4 pdHow, pdAt[${KEEPS}]; uniform vec3 pdKeep[${KEEPS}];
  vec3 placeDrain(vec3 c, vec2 uv) {
    vec4 h = pdInv * vec4(vec3(uv, texture2D(pdDepth, uv).r) * 2. - 1., 1.); vec3 w = h.xyz / h.w, d = w - pdEye; float len = length(d), keep = 0.; d /= max(len, 1e-3);
    for (int i = 0; i < ${KEEPS}; i++) { vec3 to = pdAt[i].xyz - pdEye; float t = pdKeep[i].y > .5 ? clamp(dot(to, d), 0., len) : len; keep = max(keep, pdKeep[i].z * (1. - smoothstep(pdAt[i].w, pdAt[i].w + pdKeep[i].x, distance(pdEye + d * t, pdAt[i].xyz)))); }
    float hi = max(c.r, max(c.g, c.b)), warm = smoothstep(-.25, .3, (c.r - c.b) / max(hi, 1e-3)), a = pdK * (1. - keep) * mix(pdHow.x, 1., warm);
    float L = dot(c, vec3(.34, .54, .12)); vec3 g = mix(c, L * pdTint, a) * (1. - pdHow.y * a); float over = max(0., max(g.r, max(g.g, g.b)) - .62);
    return g / (1. + over * 1.6 * pdHow.z * a);
  }`;
