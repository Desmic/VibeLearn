import * as T from 'three';
import { loadZipV3, type ZipBuildOpts } from './zip-v3';
import { figureAt } from './zip-body';
import { ZIP_TAKE, ZIP_TAKES } from '../worlds/zip-takes';   // (task ZT1)
import { loadZipV4, ZIP_V4_OPTS } from './zip-v4';   // (task ZM1, R3)
import { ZIP_V4_EXPRESSIONS } from './zip-expressions';   // (task ZM1, R12)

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

/** where he is a skin of cells rather than carved plates (x: his back, where the big plates read as scales; the sculpt itself says what is raised) (task ZM1), large, loose and painted; the face is smooth in the
 *  middle and breaks into scales toward the temples, the jaw and the hairline, so it never reads as bare skin */
/** the line of his open lids (build_zip_v5.py EYE_TOP): the skin from the lash up to the crease comes down as the lid */
const LID: [number, number][] = [[.0195, 1.4080], [.0222, 1.4175], [.0262, 1.4248], [.0310, 1.4292], [.0370, 1.4313], [.0440, 1.4315], [.0500, 1.4295], [.0555, 1.4258], [.0598, 1.4222], [.0665, 1.4150]];   // (task ZM1, R1)
const lidTop = (ax: number) => { let i = 1; while (i < LID.length - 1 && ax > LID[i][0]) i++; const [a, b] = [LID[i - 1], LID[i]]; return T.MathUtils.lerp(a[1], b[1], T.MathUtils.clamp((ax - a[0]) / (b[0] - a[0]), 0, 1)); };   // (task ZM1, R1)

const figure: typeof figureAt = (x, y, z, region, head, hair, J) => {
  if (head) {
    // (over 1: skin with no plates at all, kit/cell-skin.ts)
    const ax = Math.abs(x), up = y - lidTop(ax), sm = T.MathUtils.smoothstep; if (z < -.03) { const lid = sm(ax, .0165, .0200) * (1 - sm(ax, .0640, .0700)) * sm(up, -.002, .003) * (1 - sm(up, .0165, .0215)); if (lid > .3) return [1, .1, .2, 1 + .3 * lid]; }   /* (task ZT1: .3 was .02: a bare rim round the lid) */   // (task ZM1, R1)
    const e = Math.hypot(x / .054, (y - 1.392) / .062), side = T.MathUtils.smoothstep(z, -.055, .0); return [1, .1, .2, Math.max(.28, 1 - T.MathUtils.smoothstep(e, .62, 1.12)) * (1 - side * .6)]; }
  if (hair) return [0, 1, 1, 0];   // (task ZM1)
  if (region > .7) return [0, .25, .1, 0];                       // (his neck)
  const f = figureAt(x, y, z, region, false, false, J), S = T.MathUtils.smoothstep, back = S(z, .0, .05) * S(y, .80, .92) * (1 - S(Math.abs(x), .19, .25)); return [back, f[1], f[2], 0];   // (task ZM1)
};

/** (task ZT1) his manner: the level's choice, or `take=0..4` in the address (0: as he was) */
const askedTake = new URLSearchParams(location.search).get('take'), MANNER = ZIP_TAKES[askedTake === null || askedTake === '' ? ZIP_TAKE : +askedTake] ?? ZIP_TAKES[ZIP_TAKE];   // (task ZT1)
const standing = (() => { const L = ZIP_V4_OPTS.life!, s = { ...L.stance }; for (const [n, r] of Object.entries(MANNER.stance ?? {})) { const b = s[n] ?? [0, 0, 0]; s[n] = [b[0] + r[0], b[1] + r[1], b[2] + r[2]]; } return { ...L, stance: s, stanceHips: MANNER.hips ?? L.stanceHips }; })();   // (task ZT1)

export const ZIP_V5_OPTS: ZipBuildOpts = {
  ...ZIP_V4_OPTS, key: 'vl-zip-v5-', look: { fill: .1, rim: .12, normalScale: 1.5, tint: '#ffffff' },
  locksApart: .5,   // (task ZM1, D2)
  take: MANNER, life: standing, faceTurn: [.0, .8, .15], teethEase: .0034,   // (task ZT1)
  cells: { paint: FACE_PAINT }, figure, lids: ZIP_V4_OPTS.lids, lidShapes: undefined, lidSlide: { squint: .2, wide: .13 }, eyeGlow: '#0a2c2c',
  // (brave, not worried: the mouth set and level, the brows down, the eyes narrowed) (task ZM1, R12)
  expressions: { ...ZIP_V4_EXPRESSIONS, resolve: { ...ZIP_V4_EXPRESSIONS.resolve, face: { browAngry: .8, press: .45, frown: .08, squint: .35 } } },   // (task ZM1, R12)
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
    const z = await loadZipV3(base, tier === 'low', { ...ZIP_V5_OPTS, sculpt: { plates, form, normal, face, faceNormal }, file: tag }); if (z) return z;   // (task ZM1, R3)
  } catch (e) { console.warn('[zip] v5 pictures unavailable; the usual Zip stands in', e); }   // (task ZM1, R3)
  return loadZipV4(undefined, tier === 'low');   // (task ZM1, R3: a picture or the model failed: today's body, never the code-built one)
}
