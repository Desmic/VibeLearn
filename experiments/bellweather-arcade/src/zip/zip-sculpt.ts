import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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

export interface ZipSculpt {
  /** each part as drawn (metres): position, normal and the shared UV layout only */
  parts: Record<ZipPart, T.BufferGeometry>;
  /** the inside of the bell's mouth (its own material in the file: `zipMouth`) */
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
    const parts = {} as Record<ZipPart, T.BufferGeometry>; let mouth: T.BufferGeometry | null = null, normalMap: T.Texture | null = null, normalScale: T.Vector2 | null = null;
    gltf.scene.traverse(o => {
      const m = o as T.Mesh; if (!m.isMesh) return;
      const mat = m.material as T.MeshStandardMaterial, src = m.geometry, g = new T.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) { const a = src.getAttribute(k); if (!a) throw Error(`part ${m.name} has no ${k}`); g.setAttribute(k, a.clone()); }
      if (src.index) g.setIndex(src.index.clone());
      g.applyMatrix4(m.matrixWorld);
      if (mat.normalMap && !normalMap) { normalMap = mat.normalMap; normalScale = mat.normalScale.clone(); }
      // (a mesh with two materials comes in as a group of two: the bell's mouth is the one in `zipMouth`)
      if (mat.name === 'zipMouth') { mouth = g; return; }
      const name = (ZIP_PARTS as readonly string[]).includes(m.name) ? m.name : m.parent?.name;
      if (!name || !(ZIP_PARTS as readonly string[]).includes(name)) throw Error(`unknown part ${m.name}`);
      parts[name as ZipPart] = g;
    });
    for (const n of ZIP_PARTS) if (!parts[n]) throw Error(`part ${n} missing`);
    if (!mouth || !normalMap || !normalScale) throw Error('no bell mouth or normal map');
    return { parts, mouth, normalMap, normalScale, info };
  } catch (e) {
    console.warn('[zip] sculpted parts unavailable; the code-built Zip stands in', e);
    return null;
  }
}
