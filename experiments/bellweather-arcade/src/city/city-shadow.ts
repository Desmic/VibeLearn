import * as T from 'three';

// (C3) the city's own sun shadow: the game's sun shadow covers the court only (a small frustum round Zip), so nothing in the
// lower town or on the isles casts on anything. This draws the city's solid pieces (terraces, isles, heroes, streets) once
// into a depth map from the sun's direction (an orthographic camera over the city: `half` m each way round `centre`), and
// every lit city material reads it in its light loop: the sun's light times the map's soft shadow (12 taps on a disc of
// `soft` m), before the painted terminator, so a cast shadow turns to the painted shade family (the mood's bounce in shade)
// as the court's own shadows do. Static: redrawn only when the sun turns (checked every `every` s), as the sky probe.
// Inert unless the city is on (city.ts builds it); `cityshadow=0` leaves it off (an A/B).

export interface CityShadowOpts { centre: [number, number, number]; half: number; size: number; soft: number; strength: number; bias: number; every?: number;
  /** districts that cast no shadow (their meshes `city:<district>:...`) */
  noCast?: string[] }

export function cityShadow(o: CityShadowOpts) {
  const U = {
    cityShadowMap: { value: null as T.Texture | null },
    cityShadowM: { value: new T.Matrix4() },
    /** x: strength (0 none, 1 full), y: the disc's radius in the map's uv, z: depth bias (in the map's depth), w: on */
    cityShadowP: { value: new T.Vector4(o.strength, o.soft / (2 * o.half), 0, 0) },
  };
  const dist = o.half * 2.2, cam = new T.OrthographicCamera(-o.half, o.half, o.half, -o.half, 1, dist * 2);
  U.cityShadowP.value.z = o.bias / (dist * 2);
  let rt: T.WebGLRenderTarget | null = null, key: number[] | null = null, wait = 0;
  const stats = { builds: 0, firstMs: 0, lastMs: 0, size: o.size };
  const depthMat = new T.MeshDepthMaterial({ side: T.DoubleSide });
  const bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  /** draw the map: `root` (the city) alone, moved into a scene of its own for the draw and put back */
  const build = (renderer: T.WebGLRenderer, root: T.Object3D, sunDir: T.Vector3) => {
    const t0 = performance.now();
    if (!rt) { rt = new T.WebGLRenderTarget(o.size, o.size, { depthBuffer: true }); rt.depthTexture = new T.DepthTexture(o.size, o.size); rt.depthTexture.type = T.UnsignedIntType; }
    const c = new T.Vector3(...o.centre), d = sunDir.clone().normalize();
    cam.position.copy(c).addScaledVector(d, dist); cam.up.set(0, 1, 0); if (Math.abs(d.y) > .99) cam.up.set(0, 0, 1);
    cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    U.cityShadowM.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    // what casts: every visible solid mesh of the city (not water, mist, light decks, or what moves)
    const hidden: T.Object3D[] = [];
    root.traverse(x => { const m = x as T.Mesh; if (!m.isMesh || !m.visible) return; const ms = ([] as T.Material[]).concat(m.material as T.Material);
      if (/^city-(life|mover|kite|people)/.test(m.name) || (o.noCast ?? []).some(d => m.name.startsWith('city:' + d + ':')) || ms.every(q => q.transparent || q.depthWrite === false || (q as T.MeshBasicMaterial).isMeshBasicMaterial)) { m.visible = false; hidden.push(m); } });
    const parent = root.parent, tmp = new T.Scene(); tmp.overrideMaterial = depthMat; parent?.remove(root); tmp.add(root);
    const prev = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.autoClear = true;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(tmp, cam); renderer.setRenderTarget(prev); renderer.autoClear = ac;
    tmp.remove(root); parent?.add(root); for (const h of hidden) h.visible = true;
    U.cityShadowMap.value = rt.depthTexture; U.cityShadowP.value.w = 1;
    if (!stats.builds) { renderer.getContext().finish(); stats.firstMs = +(performance.now() - t0).toFixed(1); }
    stats.lastMs = +(performance.now() - t0).toFixed(1); stats.builds++;
  };
  return {
    stats, uniforms: U,
    tick(dt: number, renderer: T.WebGLRenderer | null, root: T.Object3D, sunDir: T.Vector3 | null) {
      if (!renderer || !sunDir || (wait -= dt) > 0) return; wait = o.every ?? 1;
      const k = sunDir.clone().normalize().toArray(); if (key && !k.some((x, i) => Math.abs(x - key![i]) > .01)) return; key = k;
      build(renderer, root, sunDir);
    },
    /** the material reads the map in its light loop (chained after its other hooks) */
    receive(m: T.Material) {
      const prev = m.onBeforeCompile.bind(m), had = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        if (had) prev(sh, r);
        Object.assign(sh.uniforms, U);
        if (sh.fragmentShader.includes('#include <lights_fragment_begin>')) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', (T.ShaderChunk as unknown as Record<string, string>).lights_fragment_begin);
        const at = 'vec3 vlBase = directionalLights[ i ].color;';
        if (!sh.fragmentShader.includes(at)) { console.warn('[city] city-shadow: the light hook did not apply to', m.name); return; }
        sh.fragmentShader = sh.fragmentShader.replace(at, at + '\n        directLight.color *= vlCityShadow(vlWorldPos, inverseTransformDirection(geometryNormal, viewMatrix));');
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform sampler2D cityShadowMap; uniform mat4 cityShadowM; uniform vec4 cityShadowP;
float vlCityShadow(vec3 wp, vec3 wn) {
  if (cityShadowP.w < .5) return 1.;
  vec4 lp = cityShadowM * vec4(wp + wn * .25, 1.);
  if (lp.x < 0. || lp.x > 1. || lp.y < 0. || lp.y > 1. || lp.z > 1.) return 1.;
  float z = lp.z - cityShadowP.z, s = 0.; float r = cityShadowP.y; float a0 = fract(sin(dot(wp.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
  for (int k = 0; k < 12; k++) { float fk = float(k); float a = a0 + fk * 2.39996; float rr = r * sqrt((fk + .5) / 12.);
    s += step(z, texture2D(cityShadowMap, lp.xy + vec2(cos(a), sin(a)) * rr).r); }
  return mix(1., s / 12., cityShadowP.x);
}
void main() {`);
      };
      const key = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => key() + '|vl-city-shadow';
      m.needsUpdate = true;
    },
  };
}
