import * as T from 'three';
import { mulberry32 } from '../vendor/rng';

// A meadow: tens of thousands of single blades over an island top, coloured by the painted ground
// they grow from (so paths, shade pools and flower specks carry up into the grass), darker at the
// root and lighter at the tip, each clump its own shade. Wind bends every blade along an arc: a
// gust wave travelling across the field, a slow breeze, a quick chop, and a flutter at the tips.
// Blades the sun shines through glow. Blades shrink away with distance (no pop, no cost far off).
// Technique after the stylized-scene grass (Andre Elias, MIT; TSL/WebGPU), written here in GLSL for
// WebGL2 phones. One draw per island; game-agnostic: the game gives where grass may grow.

export interface GrassOpts {
  /** island-local disc the grass covers, and a test for where it may grow (paths, footprints) */
  radius: number; y: number; grows: (x: number, z: number) => boolean;
  /** the painted ground (texture over [-groundR, groundR]² in x/z) */
  ground: T.Texture; groundR: number;
  /** blades per m² */
  density?: number; seed?: number;
  /** blade height range (m) */
  height?: [number, number];
}

export interface GrassField { mesh: T.Mesh; tick(t: number, sunDir: T.Vector3, sunColor: T.Color): void }

const U = {
  uTime: { value: 0 }, uWindDir: { value: new T.Vector2(.8, .6).normalize() }, uWind: { value: 1 }, uFar: { value: 34 },
  uSunDir: { value: new T.Vector3(.4, .6, .3).normalize() }, uSunCol: { value: new T.Color('#fff1d8') },
};

export function buildGrassField(o: GrassOpts): GrassField {
  const r = mulberry32(o.seed ?? 11), density = o.density ?? 50, [h0, h1] = o.height ?? [.15, .38];
  const R = o.radius, want = Math.round(Math.PI * R * R * density);
  // one blade: 3 segments narrowing to a tip (x: side −1…1, y: 0…1 up the blade)
  const seg = [0, .38, .72, 1], bx: number[] = [], by: number[] = [];
  for (const t of seg) { if (t < 1) { bx.push(-1, 1); by.push(t, t); } else { bx.push(0); by.push(1); } }
  const bIdx = [0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6], V = bx.length;
  const roots: number[] = [], params: number[] = [], pos: number[] = [], idx: number[] = [];
  let n = 0;
  for (let i = 0; i < want * 1.6 && n < want; i++) {
    // clumps: a few blades around a centre, so the field reads as tufts, not a carpet of pins
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R, cx = Math.cos(a) * d, cz = Math.sin(a) * d;
    if (!o.grows(cx, cz)) continue;
    const k = 3 + Math.floor(r() * 4), clumpH = h0 + (h1 - h0) * r(), shade = r();
    for (let j = 0; j < k && n < want; j++) {
      const x = cx + (r() - .5) * .16, z = cz + (r() - .5) * .16;
      const base = n * V;
      for (let v = 0; v < V; v++) { pos.push(bx[v], by[v], 0); roots.push(x, o.y, z); params.push(clumpH * (.7 + r() * .5), .018 + r() * .016, r() * Math.PI, shade * 6.283 + r()); }
      for (const q of bIdx) idx.push(base + q);
      n++;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('aRoot', new T.Float32BufferAttribute(roots, 3));
  g.setAttribute('aP', new T.Float32BufferAttribute(params, 4));
  g.setIndex(idx);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, o.y, 0), R + 1);

  const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uGround: { value: o.ground }, uGroundR: { value: o.groundR } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aRoot; attribute vec4 aP; uniform float uTime, uWind, uFar, uGroundR; uniform vec2 uWindDir; uniform vec3 uSunDir;
      varying float vT, vBack, vShade; varying vec2 vGUv;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
      .replace('#include <begin_vertex>', `
        float t = position.y, h = aP.x, w = aP.y, yaw = aP.z, ph = aP.w;
        vec3 wr = (modelMatrix * vec4(aRoot, 1.)).xyz;
        float k = 1. - smoothstep(uFar * .55, uFar, distance(wr, cameraPosition));
        h *= k; w *= k;
        vec2 wd = normalize(uWindDir);
        float gust = .5 + .5 * sin(dot(wr.xz, wd) * .22 - uTime * 1.7); gust *= gust;
        float breeze = .5 + .5 * sin(uTime * .8 + ph * .7);
        float chop = .5 + .5 * sin(dot(wr.xz, vec2(1.7, -.9)) * 1.3 + uTime * 3.4 + ph);
        float theta = (.18 + .7 * gust + .14 * breeze + .1 * chop) * uWind + .25 * sin(ph * 3.1);
        vec2 dir = normalize(wd * uWind + vec2(cos(ph * 2.3), sin(ph * 2.3)) * .45);
        // along an arc: the blade keeps its length as it bends
        float a = theta * t;
        float along = h * (1. - cos(a)) / max(theta, .001), up = h * sin(a) / max(theta, .001);
        float flutter = sin(uTime * 7.3 + ph * 4.) * .012 * t * t * uWind;
        vec3 side = vec3(cos(yaw), 0., sin(yaw));
        float wid = w * (1. - t * .85);
        vec3 transformed = aRoot + side * position.x * wid + vec3(dir.x * along + side.x * flutter, up, dir.y * along + side.z * flutter);
        vT = t; vShade = fract(ph / 6.283);
        vGUv = aRoot.xz / (2. * uGroundR) + .5;
        vBack = pow(max(dot(normalize(wr - cameraPosition), normalize(uSunDir)), 0.), 3.);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uGround; uniform vec3 uSunCol; varying float vT, vBack, vShade; varying vec2 vGUv;`)
      .replace('#include <map_fragment>', `
        vec3 gc = texture2D(uGround, vGUv).rgb;
        // root in the ground's own colour, the tip lighter and warmer; each clump its own shade
        vec3 tip = gc * vec3(1.22, 1.28, .82) + vec3(.05, .05, 0.);
        diffuseColor.rgb = mix(gc * .62, tip, smoothstep(0., 1., vT)) * (.86 + .28 * vShade);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSunCol * diffuseColor.rgb * vBack * vT * vT * .9;`);
  };
  m.customProgramCacheKey = () => 'vl-grass-field';
  const mesh = new T.Mesh(g, m); mesh.name = 'grass-field'; mesh.receiveShadow = true; mesh.castShadow = false;
  return {
    mesh,
    tick(t, sunDir, sunColor) { U.uTime.value = t; U.uSunDir.value.copy(sunDir); U.uSunCol.value.copy(sunColor); },
  };
}

/** all fields share one clock and one wind: tick once a frame */
export function tickGrass(t: number, sunDir?: T.Vector3, sunColor?: T.Color) { U.uTime.value = t; if (sunDir) U.uSunDir.value.copy(sunDir).normalize(); if (sunColor) U.uSunCol.value.copy(sunColor); }
