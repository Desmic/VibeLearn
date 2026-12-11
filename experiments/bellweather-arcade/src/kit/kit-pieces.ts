import * as T from 'three';
import { loadProp } from './kit';
import { holoClock } from './holo';

// A modular kit of pieces placed from data (task P1-K: the year-4000 kit). One GLB holds every piece as a named node and
// its `<name>_lod1` (tools/assets/build_kit.py); each piece is drawn as one instanced draw per material it uses, however
// many times it is placed, and the pieces share their materials (one per material family, looked up by name). Three
// parts, all game-agnostic (pieces, materials, places and what they replace are data):
//   loadKitPieces(file, looks, tier)    the pieces with the game's materials (painted tileables, emissive light)
//   placeKit(parent, kit, places, tier) instanced placements (a span of railing is laid as bays); LOD1 and fewer pieces on Low
//   retire(root, rules)                 hides, moves or recolours what the kit replaces (by name, by place), once it exists

/** how one kit material is drawn: a painted tileable (map, metres per repeat), or light (emissive: drawn unlit) */
export interface KitMaterialLook {
  color: string;
  /** texture file (and a phone-size one); UVs are in metres, so the texture repeats every `metres` */
  map?: string; mapLow?: string; metres?: number;
  /** light: drawn unlit at `color` x `glow` (over the glow threshold it bleeds on High); no shadow */
  light?: boolean; glow?: number;
  /** a hard-light shape whose skin is `rim` at grazing angles and `color` facing (a lamp's teardrop: gold core, teal skin) */
  rim?: string;
  /** the map scrolls along u at this many metres a second (a bridge's crawling glyphs) */
  crawl?: number;
  /** cloth: both sides */
  doubleSide?: boolean;
  /** a hint of sky on metal (as lambertize gives metal) */
  sheen?: number;
  /** the stepped specular band (a material on the specular allowlist: one hard-edged band of the sun's light where the
   *  surface turns toward the sun's mirror direction, instead of a soft highlight): `k` its strength (x the sun's colour,
   *  x `color`), `at` where the band starts (cosine of the angle to the half vector), `soft` how wide its edge is */
  band?: { k: number; at?: number; soft?: number; color?: string };
  /** light seen through (a sheet of hard light): drawn translucent, both sides, writes no depth */
  opacity?: number;
  /** light that comes and goes (a lattice where a said thing frays): each quarter metre flickers on its own, `flicker`
   *  times a second at most, between full and a third */
  flicker?: number;
}
export interface KitLooks { [material: string]: KitMaterialLook }

export interface KitPlace {
  piece: string;
  at: [number, number, number];
  yaw?: number;
  /** a uniform scale, or [x, y, z] */
  scale?: number | [number, number, number];
  /** only these materials of the piece (e.g. a lamp's post without its light) */
  only?: string[];
  /** left out on Low (phones get fewer pieces) */
  optional?: boolean;
}
/** a straight run of a repeating piece (a railing): bays of `bay` m stretched to fit, closed by `end` */
export interface KitSpan { piece: string; end?: string; from: [number, number]; to: [number, number]; y: number; bay: number; optional?: boolean }

export interface KitPieces { pieces: Map<string, T.Mesh[]>; materials: Map<string, T.Material> }

const texCache = new Map<string, T.Texture>();
function tex(url: string) {
  let t = texCache.get(url);
  if (!t) { t = new T.TextureLoader().load(url); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; texCache.set(url, t); }
  return t;
}

/** the game's material for one kit material */
export function kitMaterial(name: string, l: KitMaterialLook, low: boolean): T.Material {
  const url = low && l.mapLow ? l.mapLow : l.map, map = url ? tex(url) : null;
  if (map && l.metres && l.metres !== 1) { map.repeat.set(1 / l.metres, 1 / l.metres); }
  let m: T.Material;
  if (l.rim) {
    // light with a skin: facing = `color`, grazing = `rim` (a teardrop of hard light: gold at the core, teal at the skin);
    // a per-instance colour (InstancedMesh.setColorAt) scales the light: one lamp brightens while the others stay
    const lm = new T.MeshLambertMaterial({ color: '#000000', emissive: l.color, emissiveIntensity: l.glow ?? 1 });
    const U = { uRim: { value: new T.Color(l.rim).multiplyScalar(l.glow ?? 1) } };
    lm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float f = 1. - abs(dot(normalize(vNormal), normalize(vViewPosition))); totalEmissiveRadiance = mix(totalEmissiveRadiance, uRim, smoothstep(.25, .85, f));
          #ifdef USE_INSTANCING_COLOR
          totalEmissiveRadiance *= vColor;
          #endif
        }`);
    };
    lm.customProgramCacheKey = () => 'vl-kit-rim';
    m = lm;
  } else if (l.light) {
    const see = l.opacity !== undefined && l.opacity < 1;
    const bm = new T.MeshBasicMaterial({ color: new T.Color(l.color).multiplyScalar(l.glow ?? 1), map, toneMapped: false, side: l.doubleSide || see ? T.DoubleSide : T.FrontSide,
      transparent: see, opacity: l.opacity ?? 1, depthWrite: !see });
    const U = { uCrawl: { value: l.crawl ?? 0 }, uT: holoClock, uFlicker: { value: l.flicker ?? 0 } };
    if ((l.crawl && map) || l.flicker) {
      bm.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, U);
        if (l.crawl && map) sh.fragmentShader = 'uniform float uCrawl, uT;\n' + sh.fragmentShader.replace('#include <map_fragment>', `vec4 sampledDiffuseColor = texture2D( map, vMapUv + vec2(uT * uCrawl, 0.) ); diffuseColor *= sampledDiffuseColor;`);
        if (l.flicker) {
          // each quarter metre of the piece (its own coordinates) on its own clock, stepping between full and a third
          sh.vertexShader = 'varying vec3 vlKitP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vlKitP = position;');
          sh.fragmentShader = (l.crawl && map ? '' : 'uniform float uT;\n') + 'uniform float uFlicker;\nvarying vec3 vlKitP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
            { vec3 c = floor(vlKitP * 4.); float s = fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
              float on = step(.3, fract(sin(floor(uT * uFlicker * (.5 + s)) * 91.17 + s * 17.3) * 43758.5453)); diffuseColor.rgb *= mix(.33, 1., on); }`);
        }
      };
      bm.customProgramCacheKey = () => 'vl-kit-light' + (l.crawl && map ? 'c' : '') + (l.flicker ? 'f' : '');
    }
    m = bm;
  } else {
    const lm = new T.MeshLambertMaterial({ color: map ? '#ffffff' : l.color, map, side: l.doubleSide ? T.DoubleSide : T.FrontSide });
    if (l.sheen) lm.emissive = new T.Color('#8fb3d9').multiplyScalar(l.sheen);
    if (l.band) specularBand(lm, l.band);
    m = lm;
  }
  m.name = name; return m;
}

/** the stepped specular band on a Lambert material (the specular allowlist's look: bellbrass, grown alloy, glass): where
 *  the surface's normal turns toward the half vector of the first sun and the view, one flat band of the sun's light, its
 *  edge a few hundredths wide, put out by shadow (the painted shading's lit amount, vlLit, where it is installed). No
 *  normalize of a vector that can be zero (the half vector of opposite directions), no pow of 1 - x: shadersafe. */
export function specularBand(m: T.MeshLambertMaterial, b: { k: number; at?: number; soft?: number; color?: string }) {
  const U = { uBandK: { value: b.k }, uBandAt: { value: b.at ?? .93 }, uBandSoft: { value: b.soft ?? .015 }, uBandCol: { value: new T.Color(b.color ?? '#ffffff') } };
  const prev = m.onBeforeCompile.bind(m), had = m.onBeforeCompile !== T.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (had) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform float uBandK, uBandAt, uBandSoft;\nuniform vec3 uBandCol;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { vec3 vlH0 = directionalLights[ 0 ].direction + geometryViewDir; float vlHl = dot(vlH0, vlH0);
        vec3 vlHv = vlHl > 1e-8 ? vlH0 * inversesqrt(vlHl) : geometryNormal;
        float vlNH = saturate(dot(geometryNormal, vlHv)), vlNL = saturate(dot(geometryNormal, directionalLights[ 0 ].direction));
        float vlBand = smoothstep(uBandAt, uBandAt + uBandSoft, vlNH) * step(.001, vlNL);
        #ifdef VL_BUILTIN
        vlBand *= vlLit;
        #endif
        totalEmissiveRadiance += directionalLights[ 0 ].color * uBandCol * uBandK * vlBand; }
      #endif`);
  };
  const key = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => key() + '|vl-kit-band';
  return m;
}

/** load a kit file (a GLB of named pieces, see tools/assets/build_kit.py) with the game's materials */
export async function loadKitPieces(file: string, looks: KitLooks, low: boolean): Promise<KitPieces> {
  const root = await loadProp(file);
  const materials = new Map<string, T.Material>();
  const mat = (name: string) => { let m = materials.get(name); if (!m) { const l = looks[name] ?? { color: '#ff00ff' }; m = kitMaterial(name, l, low); materials.set(name, m); } return m; };
  const pieces = new Map<string, T.Mesh[]>();
  root.updateMatrixWorld(true);
  root.traverse(o => {
    const mesh = o as T.Mesh; if (!mesh.isMesh) return;
    // the node is the piece (a multi-material mesh loads as a group of primitives under it)
    let node: T.Object3D = mesh; while (node.parent && node.parent !== root && !(node.parent as any).isScene) node = node.parent;
    const name = node.name.replace(/\.\d+$/, '');
    const g = mesh.geometry.clone(); g.applyMatrix4(mesh.matrixWorld);
    const src = mesh.material as T.Material, prim = new T.Mesh(g, mat(src.name));
    prim.name = name + ':' + src.name;
    if (!pieces.has(name)) pieces.set(name, []);
    pieces.get(name)!.push(prim);
  });
  return { pieces, materials };
}

/** every placement (and every bay of every span) as instances: one draw per piece and material */
export function placeKit(parent: T.Object3D, kit: KitPieces, places: KitPlace[], spans: KitSpan[], o: { low: boolean; looks: KitLooks; shadows?: boolean }) {
  const group = new T.Group(); group.name = 'kit-placed'; group.userData.courtKit = true; parent.add(group);
  const all: KitPlace[] = places.filter(p => !(o.low && p.optional));
  for (const s of spans) {
    if (o.low && s.optional) continue;
    const dx = s.to[0] - s.from[0], dz = s.to[1] - s.from[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / s.bay)), k = L / (n * s.bay);
    const yaw = Math.atan2(-dz, dx);   // the piece runs along its +X
    for (let i = 0; i < n; i++) all.push({ piece: s.piece, at: [s.from[0] + dx * i / n, s.y, s.from[1] + dz * i / n], yaw, scale: [k, 1, 1] });
    if (s.end) all.push({ piece: s.end, at: [s.to[0], s.y, s.to[1]], yaw });
  }
  const by = new Map<string, KitPlace[]>();
  for (const p of all) { const key = (o.low ? p.piece + '_lod1' : p.piece) + '|' + (p.only ?? []).join(','); if (!by.has(key)) by.set(key, []); by.get(key)!.push(p); }
  const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), sc = new T.Vector3();
  let draws = 0, tris = 0;
  for (const [key, ps] of by) {
    const [piece, only] = key.split('|'), prims = kit.pieces.get(piece) ?? kit.pieces.get(piece.replace(/_lod1$/, ''));
    if (!prims) { console.warn('[kit] no piece', piece); continue; }
    for (const prim of prims) {
      const matName = (prim.material as T.Material).name;
      if (only && !only.split(',').includes(matName)) continue;
      const inst = new T.InstancedMesh(prim.geometry, prim.material, ps.length);
      ps.forEach((p, i) => {
        const s = p.scale ?? 1; sc.set(...(typeof s === 'number' ? [s, s, s] as [number, number, number] : s));
        m.compose(v.set(...p.at), q.setFromAxisAngle(up, p.yaw ?? 0), sc); inst.setMatrixAt(i, m);
      });
      inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere();
      const light = !!(o.looks[matName]?.light || o.looks[matName]?.rim);
      inst.castShadow = !light && o.shadows !== false; inst.receiveShadow = !light;
      inst.name = 'kit:' + piece + ':' + matName; inst.userData.courtKit = true; inst.userData.places = ps; group.add(inst);
      draws++; tris += (prim.geometry.index ? prim.geometry.index.count : prim.geometry.attributes.position.count) / 3 * ps.length;
    }
  }
  group.userData.draws = draws; group.userData.tris = tris;
  return group;
}

/** what a kit replaces, as data: objects found by name (or under a named object) or by where they stand */
export interface RetireRule {
  /** objects whose name matches (a RegExp source) */
  name?: string;
  /** only under the object of this name */
  under?: string;
  /** only instanced meshes, or only meshes whose world bounds start above this height */
  instanced?: boolean; above?: number;
  /** meshes whose world bounds' centre is within `r` (m) of this point */
  near?: [number, number, number]; r?: number;
  /** what to do: hide it (it keeps any collision it had), give it a kit material, move it (local position) */
  hide?: boolean; material?: string; move?: [number, number, number];
  /** hide its siblings too (a banner's pole and arm) */
  siblings?: boolean;
}

/** apply retire rules under `root`; returns how many objects each rule touched */
export function retire(root: T.Object3D, rules: RetireRule[], materials: Map<string, T.Material>) {
  const counts: number[] = []; const box = new T.Box3(), c = new T.Vector3();
  root.updateMatrixWorld(true);
  for (const r of rules) {
    let n = 0; const re = r.name ? new RegExp(r.name) : null;
    const scope = r.under ? root.getObjectByName(r.under) : root; if (!scope) { counts.push(-1); continue; }
    const hits: T.Object3D[] = [];
    scope.traverse(o => {
      if (re && !re.test(o.name)) return;
      const mesh = o as T.Mesh;
      if (r.instanced && !(mesh as T.InstancedMesh).isInstancedMesh) return;
      if ((r.above !== undefined || r.near) && !mesh.isMesh) return;
      if (r.above !== undefined || r.near) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        box.copy(mesh.geometry.boundingBox!).applyMatrix4(mesh.matrixWorld);
        if (r.above !== undefined && box.min.y < r.above) return;
        if (r.near && box.getCenter(c).distanceTo(new T.Vector3(...r.near)) > (r.r ?? .05)) return;
      }
      if (!re && !r.instanced && r.above === undefined && !r.near) return;
      hits.push(o);
    });
    for (const o of hits) {
      if (r.hide) o.visible = false;
      if (r.material && materials.get(r.material)) o.traverse(x => { if ((x as T.Mesh).isMesh) (x as T.Mesh).material = materials.get(r.material!)!; });
      if (r.move) o.position.set(...r.move);
      if (r.siblings && o.parent) for (const s of o.parent.children) if (s !== o && (s as T.Mesh).isMesh) s.visible = false;
      n++;
    }
    counts.push(n);
  }
  return counts;
}

/** call `fn(object)` once an object of this name is in the scene (props load in their own time) */
export function whenPresent(scene: T.Object3D, name: string, fn: (o: T.Object3D) => void, tries = 600) {
  const o = scene.getObjectByName(name);
  if (o) { fn(o); return; }
  if (tries > 0) setTimeout(() => whenPresent(scene, name, fn, tries - 1), 100);
}
