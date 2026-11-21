import type * as T from 'three';

// Fade a material out as it nears the lens (task K4). A thin glowing thing that the camera flies past, or through,
// grows on screen as it comes close: a thread 4 cm thick a metre from the lens is a wedge across the frame, and with
// additive light it reads as a white blade. Faded by its distance in front of the eye (view depth): gone nearer than
// `near` metres, whole from `far` on. Any built-in material; it keeps its own shader and other patches. The distances
// are baked into the program (materials sharing them share one program).
export function nearFade<M extends T.Material>(m: M, near = 2, far = 7): M {
  const prev = m.onBeforeCompile;
  const prevKey = m.customProgramCacheKey.bind(m);
  const n = near.toFixed(2), f = Math.max(near + .01, far).toFixed(2);
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.vertexShader = 'varying float vNearZ;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vNearZ = -mvPosition.z;');
    sh.fragmentShader = 'varying float vNearZ;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `diffuseColor.a *= smoothstep(${n}, ${f}, vNearZ);\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => prevKey() + `|near${n}-${f}`;
  m.needsUpdate = true;
  return m;
}
