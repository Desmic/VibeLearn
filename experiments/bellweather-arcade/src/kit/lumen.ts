import * as T from 'three';
import { holoClock } from './holo';

// Hard-light lanterns (task W, the year-4000 town): a small brass emitter holding a floating shape of light, teal at its
// crown warming to gold at its foot, faceted like cut glass, a word or a glyph faint on its far inside wall, turning
// slowly and breathing. A lantern's silhouette (a paper lantern's round body) at any distance; what it is made of
// changes. Two ways to draw them, one look:
//   buildLumen(o)            one lantern (a hero's, one that swings or lies where it fell): its own meshes, `tick`
//   buildLumenField(scene)   every lantern a world marks (an Object3D with userData.lumen: LumenSpot) in two instanced
//                            draws (the shapes, the emitters) plus one for the shapes' far sides; turned and breathing in
//                            the vertex shader on the shared holo clock: no per-frame work
// The light they throw (pools, halos) stays the world's own (lamp markers). Game-agnostic: colours and words are data.

export interface LumenLook {
  /** the light at its crown and at its foot */
  teal: string; warm: string;
  /** the emitter's metal */
  brass: string;
  /** how bright the light is (scene light: over the glow threshold it bleeds on High) */
  glow: number;
}
/** a lantern a world marks for the field: its light's centre is the marker; `size`: the shape's height (m) */
export interface LumenSpot { size: number; hang?: boolean; phase?: number }

// the shape: a faceted lantern body (eight sides), its height 1, centred on 0
const PROFILE = [[.001, -.5], [.2, -.47], [.36, -.33], [.42, -.1], [.42, .1], [.36, .33], [.2, .47], [.001, .5]].map(([r, y]) => new T.Vector2(r, y));
let shapeGeo: T.LatheGeometry | null = null;
const shape = () => (shapeGeo ??= new T.LatheGeometry(PROFILE, 8));
/** the emitter for a shape of height 1: a hanging cap over it (and a drop under it), or a cup it floats over */
function emitterGeo(hang: boolean) {
  const parts: T.BufferGeometry[] = [];
  if (hang) {
    parts.push(new T.CylinderGeometry(.13, .2, .1, 8).translate(0, .6, 0), new T.TorusGeometry(.19, .025, 5, 12).rotateX(Math.PI / 2).translate(0, .55, 0), new T.CylinderGeometry(.025, .025, .14, 5).translate(0, .72, 0));
    parts.push(new T.ConeGeometry(.06, .12, 6).rotateX(Math.PI).translate(0, -.6, 0));
  } else {
    parts.push(new T.CylinderGeometry(.24, .14, .12, 8).translate(0, -.62, 0), new T.TorusGeometry(.24, .025, 5, 12).rotateX(Math.PI / 2).translate(0, -.56, 0), new T.CylinderGeometry(.05, .07, .1, 6).translate(0, -.72, 0));
  }
  for (const p of parts) { for (const k of Object.keys(p.attributes)) if (k !== 'position' && k !== 'normal') p.deleteAttribute(k); }
  const g = mergeParts(parts); for (const p of parts) p.dispose(); return g;
}
function mergeParts(parts: T.BufferGeometry[]) {
  const ps: number[] = [], ns: number[] = [];
  for (const p0 of parts) { const p = p0.index ? p0.toNonIndexed() : p0; ps.push(...(p.attributes.position.array as Float32Array)); ns.push(...(p.attributes.normal.array as Float32Array)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(ns, 3)); return g;
}

/** a word or a glyph run round the shape's inside wall (twice), white on clear */
const texts = new Map<string, T.CanvasTexture>();
function wallText(text: string) {
  let t = texts.get(text); if (t) return t;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const g = cv.getContext('2d')!;
  g.font = '700 40px Consolas, DejaVu Sans Mono, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  for (const x of [.25, .75]) g.fillText(text, x * 512, 34, 236);
  t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; texts.set(text, t); return t;
}

const VERT = /* glsl */`
  uniform float uTime, uSpin; attribute vec2 aLum; varying vec3 vL, vW; varying vec2 vUv; varying float vPh;
  void main() {
    float ph = aLum.x, a = uTime * uSpin + ph, c = cos(a), s = sin(a);
    vec3 p = vec3(c * position.x + s * position.z, position.y, -s * position.x + c * position.z);
    p.y += sin(uTime * .9 + ph * 1.7) * .03;
    vL = position; vUv = uv; vPh = ph;
    vec4 w = vec4(p, 1.);
    #ifdef USE_INSTANCING
    w = instanceMatrix * w;
    #endif
    w = modelMatrix * w; vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = /* glsl */`
  uniform vec3 uTeal, uWarm; uniform float uGlow, uTime, uLit; uniform sampler2D uText; varying vec3 vL, vW; varying vec2 vUv; varying float vPh;
  void main() {
    vec3 n0 = cross(dFdx(vW), dFdy(vW)), n = dot(n0, n0) > 1e-12 ? n0 * inversesqrt(dot(n0, n0)) : vec3(0., 0., 1.), v = normalize(cameraPosition - vW);
    float facing = abs(dot(n, v)), rim = pow(clamp(1. - facing, 0., 1.), 2.);
    float breathe = .82 + .18 * sin(uTime * 1.6 + vPh * 3.);
    vec3 col = mix(uWarm, uTeal, smoothstep(-.35, .45, vL.y));
    float seam = smoothstep(.86, 1., abs(fract(vUv.x * 8.) - .5) * 2.) * .5;   // the facets' edges, cut light
    float k = uGlow * uLit * breathe;
    vec3 c; float a;
    if (gl_FrontFacing) { a = .5 + .4 * rim; c = col * k * (.75 + .9 * rim + seam); }
    else { float t = texture2D(uText, vec2(fract(vUv.x), clamp((vUv.y - .32) / .36, 0., 1.))).a * step(.32, vUv.y) * step(vUv.y, .68);
      a = .55; c = col * k * .45 + mix(col, vec3(1.), .5) * t * k * .9; }
    gl_FragColor = vec4(c, a);
  }`;

export function lumenMaterial(look: LumenLook, text = '✦') {
  const m = new T.ShaderMaterial({
    uniforms: { uTime: holoClock, uSpin: { value: .35 }, uTeal: { value: new T.Color(look.teal) }, uWarm: { value: new T.Color(look.warm) }, uGlow: { value: look.glow }, uLit: { value: 1 }, uText: { value: wallText(text) } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false,
  });
  m.name = 'lumen'; return m;
}
const brassMats = new Map<string, T.MeshLambertMaterial>();
const brassOf = (c: string) => { let m = brassMats.get(c); if (!m) { m = new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .12 }); m.name = 'lumen-brass'; brassMats.set(c, m); } return m; };

/** one lantern: `root` at the light's centre; `size` its shape's height; `hang`: its emitter a cap above (else a cup
 *  below); `text`: what is faint on its inside wall */
export function buildLumen(look: LumenLook, o: { size: number; hang?: boolean; text?: string; phase?: number }) {
  const root = new T.Group(); root.name = 'lumen';
  const geo = shape().clone(); geo.setAttribute('aLum', new T.BufferAttribute(new Float32Array(geo.attributes.position.count * 2).map((_, i) => i % 2 ? 0 : o.phase ?? 0), 2));
  const mat = lumenMaterial(look, o.text ?? '✦');
  const body = new T.Mesh(geo, mat); body.scale.setScalar(o.size); body.renderOrder = 6; body.name = 'lumen-shape'; root.add(body);
  const em = new T.Mesh(emitterGeo(!!o.hang), brassOf(look.brass)); em.scale.setScalar(o.size); em.castShadow = true; em.name = 'lumen-emitter'; root.add(em);
  let glow = 1, flare = 0;
  return {
    root, body, emitter: em, material: mat,
    /** how lit it is (0 … ) */
    set glow(v: number) { glow = v; mat.uniforms.uLit.value = glow * (1 + flare); }, get glow() { return glow; },
    /** a bright swell that settles */
    flare(v = 1.4) { flare = v; },
    tick(dt: number) { flare = Math.max(0, flare - dt * 1.2); mat.uniforms.uLit.value = glow * (1 + flare); },
  };
}
export type Lumen = ReturnType<typeof buildLumen>;

/** every lantern the world marks (userData.lumen) drawn as one field; `set` again when the world's marks change */
export function buildLumenField(scene: T.Scene, look: LumenLook, text = '✦') {
  const mat = lumenMaterial(look, text), brass = brassOf(look.brass), em = { hang: emitterGeo(true), stand: emitterGeo(false) };
  let meshes: T.Object3D[] = [];
  const m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3();
  return {
    /** the marks in `root` (default: the whole scene); returns how many */
    set(root: T.Object3D = scene) {
      for (const m of meshes) { scene.remove(m); (m as T.InstancedMesh).dispose(); } meshes = [];
      const spots: { at: T.Vector3; spot: LumenSpot }[] = [];
      root.traverse(x => { if (x.userData.lumen) spots.push({ at: x.getWorldPosition(new T.Vector3()), spot: x.userData.lumen as LumenSpot }); });
      if (!spots.length) return 0;
      const geo = shape().clone(); const lum = new Float32Array(spots.length * 2);
      spots.forEach((sp, i) => { lum[i * 2] = sp.spot.phase ?? (sp.at.x * 1.7 + sp.at.z * 2.3); });
      geo.setAttribute('aLum', new T.InstancedBufferAttribute(lum, 2));
      const body = new T.InstancedMesh(geo, mat, spots.length); body.name = 'lumen-field'; body.renderOrder = 6;
      spots.forEach((sp, i) => { body.setMatrixAt(i, m4.compose(sp.at, q, s.setScalar(sp.spot.size))); });
      body.computeBoundingSphere(); scene.add(body); meshes.push(body);
      for (const hang of [true, false]) {
        const list = spots.filter(sp => !!sp.spot.hang === hang); if (!list.length) continue;
        const e = new T.InstancedMesh(hang ? em.hang : em.stand, brass, list.length); e.name = 'lumen-emitters'; e.castShadow = true;
        list.forEach((sp, i) => e.setMatrixAt(i, m4.compose(p.copy(sp.at), q, s.setScalar(sp.spot.size))));
        e.computeBoundingSphere(); scene.add(e); meshes.push(e);
      }
      return spots.length;
    },
    /** how lit (1 by day; a world can lift it at dusk) */
    level(k: number) { mat.uniforms.uLit.value = k; },
    get count() { return (meshes[0] as T.InstancedMesh | undefined)?.count ?? 0; },
  };
}
export type LumenField = ReturnType<typeof buildLumenField>;
