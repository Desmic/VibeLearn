import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// (task P1-Z4, ?zip=sculpt) Zip's body from the sculpted parts file: public/characters/zip-sculpt-parts.glb (+ .json),
// made from our own concept sheet in HY 3D Studio, cut, reduced and baked in Blender (SOURCE-PROVENANCE.md). The parts
// are a second source of geometry and form data for the same rig (zip-rig.ts buildZipRig); nothing here poses or
// animates him. Frame: three.js (front -Z, up +Y, feet at y 0, his left is -X), metres, as drawn.

export const ZIP_PARTS = ['head', 'visor', 'earL', 'earR', 'bell', 'legL', 'legR', 'armL', 'armR', 'scarfWrap', 'scarfTail'] as const;
export type ZipPart = typeof ZIP_PARTS[number];

export interface ZipPartsInfo {
  height: number; bell_rim_y: number;
  parts: Record<ZipPart, { min: [number, number, number]; max: [number, number, number]; centre: [number, number, number] }>;
}

/** his shell's look, as data: the code-built Zip's is ZIP_PAINT in zip-rig.ts, the sculpt's below */
export interface ZipLook {
  /** paint (vertex colours, before the game's light): the pearl, the rose it deepens to, the crest's lighter band, the limbs' teal */
  pearl: string; rose: string; crest: string; limbTip: string;
  /** how far the rose goes: the bell's lower part and the limbs' ends (shares of the rose) */
  roseBell: number; roseLimb: number;
  /** the shell material's own colour: the game's hero fill (main.ts) glows each of his materials by a share of its colour,
   *  so this is what that fill is; the paint is divided by it (the lit colour stays the paint's) */
  base: string;
  /** the shade side's dusk glow (rgb), and his sun taken paler (sunSat: its saturation kept) and softer (sunK) */
  shade: [number, number, number]; sunSat: number; sunK: number;
  /** the stepped specular band (kit-pieces.ts specularBand) */
  band: { k: number; at: number; soft: number; color: string };
  /** the baked normal map's strength (null: no map) */
  normalScale: number | null;
}

/** (P1-Z5) the sculpt's look. Its big smooth bell washed out on the RTX 3060 (a pale, flat, unsaturated shell with a glow
 *  round it): measured with tools' wash (P1-Z5 notes), the hero fill (white, flat: 0.16 of a white base) and the band
 *  (nearly all of his light over the glow's threshold) were the terms; here the fill is his own pearl and the band is
 *  smaller and warmer. Paint toward the concept sheet's pearl: a warm cream with rose deepening down the bell. */
export const ZIP_SCULPT_LOOK: ZipLook = {
  pearl: '#dcc5bf', rose: '#cc958f', crest: '#e8d8cf', limbTip: '#7fd9cf', roseBell: 1, roseLimb: .4,
  base: '#e0c8c0', shade: [.16, .065, .085], sunSat: .3, sunK: .74,
  band: { k: .22, at: .956, soft: .03, color: '#ffe8da' }, normalScale: 2.5,
};

/** (P1-Z5) the sculpt's lights that are not in the parts file, as form data (metres, as drawn): the thin teal line round
 *  the bell's lip (`above` the rim's bottom, `tube` its half-thickness, `out` off the shell), and the glows at his joins
 *  (the neck's ring under the head, each arm's ring where it leaves the scarf): their half-thicknesses */
export const ZIP_SCULPT_LIGHTS = { rimLine: { above: .012, tube: .003, out: .0035 }, neckTube: .005, armTube: .0045 };

/** (P1-Z5) the sculpt's stance, as form data: its legs are drawn close together, and the clips (baked on the code-built
 *  Zip's wider stance) swing each foot toward the other until they cross. A foot may come at most `maxIn` metres toward
 *  his middle from where it is drawn; past that its leg turns back out at the hip. */
export const ZIP_SCULPT_STANCE = { maxIn: .01 };

/** the pieces of a part that are lit from inside, by their material in the file (a part comes as its surface and, for
 *  some, a lit piece: the bell's mouth, the fins' inner faces); each is drawn in his light */
export const ZIP_LIT_PIECES = ['zipMouth', 'zipFinInner'] as const;
export type ZipLitPiece = typeof ZIP_LIT_PIECES[number];

export interface ZipSculpt {
  /** each part's surface as drawn (metres): position, normal and the shared UV layout only (a part that comes as more
   *  than one piece in its surface's material is merged into one) */
  parts: Record<ZipPart, T.BufferGeometry>;
  /** the lit pieces, by material and part (zipMouth: the bell's; zipFinInner: earL's and earR's) */
  lit: Record<ZipLitPiece, Partial<Record<ZipPart, T.BufferGeometry>>>;
  /** the inside of the bell's mouth (lit.zipMouth.bell) */
  mouth: T.BufferGeometry;
  /** the tangent-space normal map baked from the 1.5M sculpt, with its scale as the file gives it */
  normalMap: T.Texture; normalScale: T.Vector2;
  info: ZipPartsInfo;
}

/** Load the parts (with the other early assets). Null, with one warning, if anything is missing: the caller then
 *  builds the code-built Zip. */
export async function loadZipSculpt(base = '/characters/zip-sculpt-parts'): Promise<ZipSculpt | null> {
  try {
    const [info, gltf] = await Promise.all([
      fetch(base + '.json').then(r => { if (!r.ok) throw Error(`parts json ${r.status}`); return r.json() as Promise<ZipPartsInfo>; }),
      new GLTFLoader().loadAsync(base + '.glb'),
    ]);
    gltf.scene.updateMatrixWorld(true);
    // every piece is kept: by part, and by whether it is the part's surface or one of its lit pieces (a mesh with two
    // materials comes in as a group of meshes, one per material, under the part's name)
    const pieces = new Map<string, T.BufferGeometry[]>(); let normalMap: T.Texture | null = null, normalScale: T.Vector2 | null = null;
    gltf.scene.traverse(o => {
      const m = o as T.Mesh; if (!m.isMesh) return;
      const mat = m.material as T.MeshStandardMaterial, src = m.geometry, g = new T.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) { const a = src.getAttribute(k); if (!a) throw Error(`part ${m.name} has no ${k}`); g.setAttribute(k, a.clone()); }
      if (src.index) g.setIndex(src.index.clone());
      g.applyMatrix4(m.matrixWorld);
      if (mat.normalMap && !normalMap) { normalMap = mat.normalMap; normalScale = mat.normalScale.clone(); }
      const name = (ZIP_PARTS as readonly string[]).includes(m.name) ? m.name : m.parent?.name;
      if (!name || !(ZIP_PARTS as readonly string[]).includes(name)) throw Error(`unknown part ${m.name}`);
      const role = (ZIP_LIT_PIECES as readonly string[]).includes(mat.name) ? mat.name : 'surface', key = name + '|' + role;
      pieces.set(key, [...pieces.get(key) ?? [], g]);
    });
    const one = (list: T.BufferGeometry[]) => { if (list.length === 1) return list[0]; const g = mergeGeometries(list, false); if (!g) throw Error('pieces do not match'); return g; };
    const parts = {} as Record<ZipPart, T.BufferGeometry>, lit = Object.fromEntries(ZIP_LIT_PIECES.map(k => [k, {}])) as ZipSculpt['lit'];
    for (const [key, list] of pieces) { const [name, role] = key.split('|') as [ZipPart, string]; if (role === 'surface') parts[name] = one(list); else lit[role as ZipLitPiece][name] = one(list); }
    for (const n of ZIP_PARTS) if (!parts[n]) throw Error(`part ${n} missing`);
    const mouth = lit.zipMouth.bell;
    if (!mouth || !normalMap || !normalScale) throw Error('no bell mouth or normal map');
    return { parts, lit, mouth, normalMap, normalScale, info };
  } catch (e) {
    console.warn('[zip] sculpted parts unavailable; the code-built Zip stands in', e);
    return null;
  }
}
