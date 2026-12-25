import * as T from 'three';

// (task HA1) A ripple across paving, as a stone drops into water: a ring runs out from a place and the ground answers it plate by plate.
// Six-sided plates of the paving stand up as the ring reaches them, tilt with its slope, catch the light on their edges, and lie
// down again; where the ring is not, there is nothing (no plate is drawn at rest). Under them a soft ring of light runs on the ground
// itself. A plate wears the picture of the very ground it is cut from (`picture`: the ground drawn once from above, lit as it is lit then), so at rest it
// could not be told from it; and none of them stands up close to the lens. One instanced draw and one quad; all motion in the vertex shader from one clock. Lit by the scene like anything
// else. Game-agnostic: the caller says where the ground is paved.

/** how far out (m) the front is, `t` s after it began */
export const rippleFront = (t: number) => t <= 0 ? 0 : 5.4 * Math.pow(t, .82);
/** when (s after it began) the front is `d` m out */
export const rippleAt = (d: number) => Math.pow(Math.max(0, d) / 5.4, 1 / .82);

export interface GroundRippleOpts { at: T.Vector3; radius: number; cell?: number; height?: number; paved: (x: number, z: number) => boolean; stone?: T.ColorRepresentation; light?: T.ColorRepresentation; seed?: number; /** (task HA1) the scene is drawn straight to the screen (no post): the ground's picture is taken as the screen shows it */ screen?: boolean }

export function buildGroundRipple(scene: T.Object3D, o: GroundRippleOpts) {
  const cell = o.cell ?? .2, R = o.radius, spots: [number, number][] = [], w = cell * Math.sqrt(3), h = cell * 1.5; let s = o.seed ?? 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let j = -Math.ceil(R / h); j <= R / h; j++) for (let i = -Math.ceil(R / w) - 1; i <= R / w; i++) { const x = (i + (j & 1) * .5) * w, z = j * h; if (Math.hypot(x, z) < R && o.paved(o.at.x + x, o.at.z + z)) spots.push([x, z]); }
  const geo = new T.CylinderGeometry(cell * .97, cell * .97, .05, 6, 1).translate(0, -.026, 0), U = { rT: { value: -1 }, rK: { value: 1 }, rH: { value: o.height ?? .15 }, rR: { value: R }, rLight: { value: new T.Color(o.light ?? '#ffe6b0') }, rGround: { value: null as T.Texture | null }, rHas: { value: 0 } };
  const mat = new T.MeshLambertMaterial({ color: o.stone ?? '#dcc6a6', flatShading: true });
  const WAVE = /* glsl */`
    uniform float rT, rK, rH, rR;
    float rFront(float t) { return t <= 0. ? -9. : 5.4 * pow(t, .82); }
    float rRing(float d, float t, float w) { float x = (d - rFront(t)) / w; return exp(-x * x); }
    float rWave(float d) { return (rRing(d, rT, .5) + .5 * rRing(d, rT - .3, .36) + .26 * rRing(d, rT - .62, .3)) * smoothstep(rR, rR * .45, d) * rK; }`;
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 rSeed; varying float vRise; varying vec3 vPlate; varying vec2 vG;${WAVE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 c = instanceMatrix[3].xz; float d = length(c), away = smoothstep(1.3, 2.7, distance(cameraPosition.xz, (modelMatrix * vec4(c.x, 0., c.y, 1.)).xz)), a = rWave(d) * away, up = smoothstep(.06, .3, a), sl = away * (rWave(d + .12) - rWave(d - .12)) / .24; vec2 out1 = c / max(d, .001);
          vec3 p = position; vG = vec2(c.x + p.x, -c.y - p.z) / (2. * rR) + .5; vPlate = vec3(p.xz / ${cell.toFixed(4)}, p.y); float tilt = clamp(-sl * rH * 1.5, -.55, .55) + (rSeed.x - .5) * .35 * a, tl = dot(p.xz, out1);
          p.xz *= mix(.6, 1., up); p.y += tl * tilt * up + a * rH * (.55 + .9 * rSeed.y) - .012 * (1. - up); transformed = up > .001 ? p : vec3(0., -.3, 0.); vRise = a; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRise; varying vec3 vPlate; varying vec2 vG; uniform vec3 rLight; uniform sampler2D rGround; uniform float rHas; vec4 rShown = vec4(0.);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec2 q = abs(vPlate.xy); float e = max(q.y, dot(q, vec2(.866, .5))) , side = smoothstep(.004, .012, -vPlate.z); totalEmissiveRadiance += rLight * (smoothstep(.74, .9, e) * .42 * (1. - side) + side * vec3(.42, .28, .27)) * min(1., vRise) * vRise + rLight * vRise * .06 + diffuseColor.rgb * .12 * (1. - rHas); }`)
      // (the ground's own picture, turned to and from the light as the plate tilts; its cut sides in shade)
      .replace('#include <opaque_fragment>', `{ vec4 g = texture2D(rGround, vG); if (rHas > .5 && g.a > .5) { float k = 1.;
        #if NUM_DIR_LIGHTS > 0
          vec3 L = directionalLights[0].direction; k = clamp(1. + 1.5 * (dot(normal, L) - dot(normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), L)), .45, 1.6);
        #endif
        float side = smoothstep(.004, .012, -vPlate.z);   // (task HA1, HA1-R24: the cut sides are plain stone, not the picture run down them) (task HA1, HA1-R30: rosy in shade and in the glow; a dim yellow read as olive)
        ${o.screen ? 'rShown = vec4(mix(g.rgb * k, sqrt(diffuseColor.rgb * vec3(.3, .2, .19)), side) + totalEmissiveRadiance * .5, 1.);' : 'outgoingLight = mix(g.rgb * k, diffuseColor.rgb * vec3(.38, .27, .25), side) + totalEmissiveRadiance;'} } }\n#include <opaque_fragment>`)
      // (task HA1, HA1-R14) on the screen's own path the picture is already toned and graded: it is shown as it is
      .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n if (rShown.a > .5) gl_FragColor.rgb = rShown.rgb;'); };
  mat.customProgramCacheKey = () => 'ground-ripple' + cell.toFixed(3) + (o.screen ? '-screen' : '');   // (task HA1)
  const mesh = new T.InstancedMesh(geo, mat, Math.max(1, spots.length)), m = new T.Matrix4(), seed = new Float32Array(spots.length * 3 + 3);
  spots.forEach(([x, z], i) => { mesh.setMatrixAt(i, m.makeTranslation(x, 0, z)); seed.set([rnd(), rnd(), rnd()], i * 3); });
  geo.setAttribute('rSeed', new T.InstancedBufferAttribute(seed, 3)); mesh.name = 'ground-ripple'; mesh.position.copy(o.at); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false; mesh.visible = false; mesh.raycast = () => {}; scene.add(mesh);
  // the light on the ground under it: the ring, and the pool where it began
  const glow = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...U, rPool: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform vec3 rLight; uniform float rPool;${WAVE}\nvoid main() { float d = length(vP), f = rFront(rT), k = rWave(d) * .24 + (d < f ? exp(-(f - d) * .9) * .1 * rK * smoothstep(rR, rR * .4, d) : 0.) + rPool * exp(-d * d * 1.1) * .6; gl_FragColor = vec4(rLight * k, 1.); }` }));
  glow.name = 'ground-ripple-light'; glow.position.copy(o.at).y += .012; glow.frustumCulled = false; glow.renderOrder = 4; glow.visible = false; glow.raycast = () => {}; scene.add(glow);
  let held: T.WebGLRenderTarget | null = null;
  return {
    mesh, glow, plates: spots.length,
    /** its clock, for what else feels it pass */
    clock: U.rT,
    /** draw the ground once from above, as it is lit now (`ground`: its meshes; nothing else is drawn), for the plates to wear */
    picture(r: T.WebGLRenderer, world: T.Scene, ground: T.Object3D[], size = o.screen ? 512 : 1024) {   // (task HA1)
      const LAYER = 11, rt = new T.WebGLRenderTarget(size, size, { type: o.screen ? T.UnsignedByteType : T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: o.screen ? 2 : 8 }), cam = new T.OrthographicCamera(-R, R, R, -R, .1, 8), on: T.Object3D[] = [...ground]; if (!ground.length) return;
      // (task HA1, HA1-R13, R14) three makes other programs for a target than for the screen, linked in that very frame; a target marked as a screen (as a headset's is)
      // takes the screen's own programs, tone curve, colour space and all
      if (o.screen) { (rt as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true; rt.texture.colorSpace = r.outputColorSpace; }
      cam.position.copy(mesh.getWorldPosition(new T.Vector3())); cam.position.y += 4; cam.rotation.x = -Math.PI / 2; cam.layers.set(LAYER); cam.updateMatrixWorld(true);
      world.traverse(x => { if ((x as T.Light).isLight) on.push(x); }); for (const x of on) x.layers.enable(LAYER);
      const was = { rt: r.getRenderTarget(), auto: r.shadowMap.autoUpdate, need: r.shadowMap.needsUpdate, bg: world.background, a: r.getClearAlpha(), c: r.getClearColor(new T.Color()), clear: r.autoClear };
      try { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; world.background = null; r.setClearColor(0, 0); r.autoClear = true; r.setRenderTarget(rt); r.clear(); r.render(world, cam); }
      finally { r.setRenderTarget(was.rt); r.shadowMap.autoUpdate = was.auto; r.shadowMap.needsUpdate = was.need; world.background = was.bg; r.setClearColor(was.c, was.a); r.autoClear = was.clear; for (const x of on) x.layers.disable(LAYER); }
      held?.dispose(); held = rt; U.rGround.value = rt.texture; U.rHas.value = 1;
    },
    /** `t` s since it began (under 0: not yet), its strength, and how bright the place itself is */
    set(t: number, k = 1, pool = 0) { U.rT.value = t; U.rK.value = k; (glow.material as T.ShaderMaterial).uniforms.rPool.value = pool; const on = t > 0 && rippleFront(t - .8) < R; mesh.visible = on && spots.length > 0; glow.visible = on || pool > .003; },
    dispose() { held?.dispose(); held = null; U.rHas.value = 0; U.rGround.value = null; for (const x of [mesh, glow]) x.removeFromParent(); geo.dispose(); mat.dispose(); glow.geometry.dispose(); (glow.material as T.Material).dispose(); },
  };
}
export type GroundRipple = ReturnType<typeof buildGroundRipple>;

/** clothes in the air the ring pushes before it: a material whose geometry has a `clothMask` is blown outward as the front passes,
 *  and settles (after skinning, so whatever the body is doing; at rest it changes nothing) */
export function gustCloth(m: T.Material, r: { mesh: T.Object3D; clock: { value: number } }, reach = .13) {
  const prev = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey.bind(m), at = { value: r.mesh.position };
  m.onBeforeCompile = (sh, R) => { prev(sh, R); Object.assign(sh.uniforms, { gT: r.clock, gAt: at });
    if (!/attribute float clothMask/.test(sh.vertexShader)) sh.vertexShader = 'attribute float clothMask;\n' + sh.vertexShader;
    sh.vertexShader = 'uniform float gT; uniform vec3 gAt;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      if (gT > 0.) { vec3 w = (modelMatrix * vec4(transformed, 1.)).xyz, o = vec3(w.x - gAt.x, 0., w.z - gAt.z); float d = length(o), q = gT - pow(d / 5.4, 1.2195), low = 1. - smoothstep(.2, 1.35, w.y - gAt.y);
        float k = smoothstep(-.12, .12, q) * exp(-max(q, 0.) * 1.5) * clothMask * (.35 + .9 * low), fl = sin(q * 17. - w.y * 9. + w.x * 7.) * .35;
        mvPosition += viewMatrix * vec4((o / max(d, .01) * (1. + fl) + vec3(0., .35 + fl, 0.)) * k * ${reach.toFixed(3)}, 0.); gl_Position = projectionMatrix * mvPosition; }`); };
  m.customProgramCacheKey = () => key() + '-gust'; m.needsUpdate = true;
}
