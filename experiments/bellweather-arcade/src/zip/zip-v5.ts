import * as T from 'three';
import { loadZipV3, type ZipBuildOpts } from './zip-v3';
import { figureAt } from './zip-body';
import { ZIP_V4_OPTS } from './zip-v4';

// (task ZM1, 23 Dec 2026, ?zip=v5) Zip v5: the sculpted body of sheet 59 (authoring/characters/zip-v5: dump_v5.py, seg_v5.py,
// build_zip_v5.py, maps_v5.py -> public/characters/zip-v5*). The same builder, bones, clips, feelings, patterns, voice and mouth as v4;
// what is his own:
//  - his plates are carved: three pictures tell the game which plate a point is on, how far its edge is, and whether it stands raised or
//    closed (kit/cell-skin.ts CellSculpt), so colour by place, feelings, the voice's loss, the making and the coming together all
//    happen to the sculpted plates, one by one;
//  - his face is built into the sculpt: balls that turn behind real openings, lids that are shapes and slide over them, a parted
//    mouth, all of v4's shapes; brows and lashes are not painted but made of his own closed plates;
//  - High is the sculpt whole; Medium and Low the same figure with fewer points and half-size pictures.

/** the painted face's own skin colour (maps_v5.py prints it), which the place's colours are laid over */
const FACE_PAINT = '#e4c0a5';

/** where he is raised, large, loose and painted. The sculpt itself says what is raised (x is not read); the face is smooth in the
 *  middle and breaks into scales toward the temples, the jaw and the hairline, so it never reads as bare skin */
const figure: typeof figureAt = (x, y, z, region, head, hair, J) => {
  if (head) { const e = Math.hypot(x / .054, (y - 1.392) / .062), side = T.MathUtils.smoothstep(z, -.055, .0); return [1, .1, .2, Math.max(.28, 1 - T.MathUtils.smoothstep(e, .62, 1.12)) * (1 - side * .6)]; }
  if (hair) return [1, 1, 1, 0];
  if (region > .7) return [0, .25, .1, 0];                       // (his neck)
  const f = figureAt(x, y, z, region, false, false, J); return [f[0], f[1], f[2], 0];
};

export const ZIP_V5_OPTS: ZipBuildOpts = {
  ...ZIP_V4_OPTS, key: 'vl-zip-v5-', look: { fill: .1, rim: .12, normalScale: 1.5, tint: '#ffffff' },
  cells: { paint: FACE_PAINT }, figure, lids: ZIP_V4_OPTS.lids, lidShapes: undefined, lidSlide: { squint: .2, wide: .13 }, eyeGlow: '#0a2c2c',
  acts: { file: 'zipV5', idle: 'V5Idle', cast: { clip: 'V5Cast', speed: 1.3, blend: .18, aim: .62 },
    big: { clip: 'V5Making', speed: 1.15, blend: .3, then: 'CatchBreath', thenOpts: { speed: .75, from: .6, weight: .7, blend: .6 } }, land: { clip: 'V5Landing', crouch: 2, blend: .02 } },
};

export async function loadZipV5(tier: string = 'high') {
  const base = '/characters/zip-v5', half = tier === 'high' ? '' : '-1k', tag = tier === 'high' ? '' : tier === 'low' ? '-low' : '-mid', L = new T.TextureLoader();
  const pic = async (name: string, o: { srgb?: boolean; exact?: boolean } = {}) => {
    const t = await L.loadAsync(`${base}-${name}${half}.${o.exact ? 'png' : 'webp'}`); t.flipY = false; t.colorSpace = o.srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = o.exact ? 1 : 8;
    if (o.exact) { t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; } return t;
  };
  try {
    const [plates, form, normal, face, faceNormal] = await Promise.all([pic('plates', { exact: true }), pic('form'), pic('normal'), pic('face', { srgb: true }), pic('face-normal')]);
    return await loadZipV3(base, tier === 'low', { ...ZIP_V5_OPTS, sculpt: { plates, form, normal, face, faceNormal }, file: tag });
  } catch (e) { console.warn('[zip] v5 pictures unavailable; the usual Zip stands in', e); return null; }
}
