import * as T from 'three';

// Light you can see in the air without a full-screen pass (task H5: on Low, with no glow to hide them, the drones'
// searchlights were hard-edged wedges and a drone a flat ball). Two small materials, one draw each:
//   softBeamMaterial  a cone or shaft of light: additive, bright along its axis and fading to nothing at its silhouette
//                     (a view-angle falloff), strongest at its source and fading along its length
//   withRim           any lit material gets a rim of light on its edges (a fresnel term on its emissive), so a dark body
//                     reads as a round, lit thing against the sky

/** `axis`: the beam's local direction from its source (it starts at the origin), `length` in metres */
export function softBeamMaterial(o: { color: string; opacity?: number; length: number; axis?: T.Vector3; edge?: number }) {
  const axis = (o.axis ?? new T.Vector3(0, -1, 0)).clone().normalize();
  return new T.ShaderMaterial({
    uniforms: { uColor: { value: new T.Color(o.color) }, uOpacity: { value: o.opacity ?? .3 }, uLen: { value: o.length }, uAxis: { value: axis }, uEdge: { value: o.edge ?? 1.6 } },
    vertexShader: /* glsl */`
      uniform vec3 uAxis; uniform float uLen;
      varying vec3 vN; varying vec3 vV; varying float vAlong;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        vAlong = clamp(dot(position, uAxis) / uLen, 0., 1.);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor; uniform float uOpacity, uEdge;
      varying vec3 vN; varying vec3 vV; varying float vAlong;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));          // 1 face on (the middle of the beam), 0 at its silhouette
        float soft = pow(facing, uEdge);
        float along = smoothstep(0., .06, vAlong) * pow(1. - clamp(vAlong, 0., 1.), 1.4); // from the lamp, fading out along its reach
        gl_FragColor = vec4(uColor * soft * along * uOpacity, 1.);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, toneMapped: false,
  });
}

/** add a rim of light to a lit material (Lambert, Phong, Standard): `power` sharpens it, `strength` brightens it */
export function withRim<M extends T.Material>(m: M, color: string, power = 2.5, strength = 1): M {
  const u = { uRim: { value: new T.Color(color) }, uRimP: { value: power }, uRimK: { value: strength } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform vec3 uRim; uniform float uRimP, uRimK;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nr = normalize(normal); vec3 vw = normalize(vViewPosition);
        totalEmissiveRadiance += uRim * uRimK * pow(1. - clamp(abs(dot(nr, vw)), 0., 1.), uRimP); }`);
  };
  m.customProgramCacheKey = () => 'rim';
  return m;
}
