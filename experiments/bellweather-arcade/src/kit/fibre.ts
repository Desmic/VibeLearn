import * as T from 'three';
import { holoClock } from './holo';

// Fibre-optic thread woven into cloth (task W, the year-4000 town): a hair-thin line of light down a banner's edges
// and through its middle, and now and then a glint travelling down it. A patch on any lit material with a UV
// (`fibreThread(material, look)`; its own shader hooks still run): no geometry, no draws, a few lines in its shader.
// Game-agnostic: colours and pace are data.

export interface FibreLook { color: string; /** the threads' share across the cloth (u, 0 … 1) */ threads: number[]; /** thread width (u) */ width: number; /** seconds between glints, and how bright */ every: number; glint: number; base: number }

export function fibreThread(mat: T.Material, look: FibreLook, phase = 0) {
  const U = { uFibT: holoClock, uFibCol: { value: new T.Color(look.color) }, uFib: { value: new T.Vector4(look.width, look.every, look.glint, look.base) }, uFibPh: { value: phase }, uFibU: { value: [0, 0, 0, 0].map((d, i) => look.threads[i] ?? -1) } };
  const own = mat.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? mat.onBeforeCompile.bind(mat) : null, key = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    own?.(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec2 vFibUv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFibUv = uv;');
    sh.fragmentShader = 'uniform float uFibT, uFibPh; uniform vec3 uFibCol; uniform vec4 uFib; uniform float uFibU[4]; varying vec2 vFibUv;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float th = 0., gl = 0.;
        for (int i = 0; i < 4; i++) { if (uFibU[i] < 0.) continue; float d = abs(vFibUv.x - uFibU[i]); float on = 1. - smoothstep(uFib.x * .4, uFib.x, d); th = max(th, on);
          float head = fract(uFibT / uFib.y + uFibPh + float(i) * .37), y = 1. - vFibUv.y;   // (top to foot)
          gl = max(gl, on * (1. - smoothstep(0., .06, abs(y - head * 1.3 + .15)))); }
        totalEmissiveRadiance += uFibCol * (th * uFib.w + gl * uFib.z); }`);
  };
  mat.customProgramCacheKey = () => key() + '|vl-fibre';
  mat.needsUpdate = true;
  return mat;
}
