import { loadZipV3, ZIP_V3_EYES, type ZipBuildOpts } from './zip-v3';
import type { LifeNumbers } from '../kit/motion-layers';
import { ZIP_V3_FEELING_FACE, ZIP_V3_LIDS, ZIP_V4_EXPRESSIONS } from './zip-expressions';
import { ZIP_V4_MOUTH } from '../worlds/first-words-mouths';

// (task ZC5, 20 Dec 2026) Zip v4: the game's Zip remade from Meshy's model of sheet 49 (authoring/characters/zip-v4/
// build_zip_v4.py -> public/characters/zip-v4.glb + .json). The same builder as v3 (zip-v3.ts: one skeleton with v3's
// bone names, the clips, motion layers, springs, feelings, patterns, voice and mouth), with his own face: eyes cut
// open onto balls that turn (EyeL/EyeR), upper lids that are bones (LidL/LidR, driven by the blink shapes), a parted
// mouth with a dark inside, teeth and tongue, and v3's face shapes plus `fv`. Built by default; `?zip=v3` keeps v3.

/** his look in the game's light: a matte pearl (his own paint, barely tinted), a little fill in shade and a soft rim
 *  for the sheen; the normal map a little lighter than v3's (Meshy's paint already carries the facets) */
export const ZIP_V4_LOOK = { fill: .12, rim: .12, normalScale: .55, tint: '#fff4ea' };
/** his eyes: real balls now, so they may turn a little further than v3's painted ones */
export const ZIP_V4_EYES = { ...ZIP_V3_EYES, yaw: .36, pitch: .22, verge: .03 };   // (r4: each eye from its own rest, turned in a little)

/** (task ZN1) how he stands: chest open, shoulders down and back, the arms a little away from him and easy, his head up and to one
 *  side: someone who could do anything and wants to know about everything */
export const ZIP_V4_LIFE: LifeNumbers = { breath: { rate: .27, amp: .04 }, shift: { secs: 8.5, travel: .034, roll: .06 }, side: 1,
  stance: { UpperArmL: [-.1, .12, -.2], UpperArmR: [-.1, -.12, .2], LowerArmL: [.3, .15, 0], LowerArmR: [.3, -.15, 0], HandL: [.06, 0, .08], HandR: [.06, 0, -.08], Head: [.05, 0, .07], Neck: [.03, 0, 0], Chest: [.1, 0, 0], Spine: [.03, 0, 0] } };

export const ZIP_V4_OPTS: ZipBuildOpts = {
  look: ZIP_V4_LOOK, eyes: ZIP_V4_EYES, expressions: ZIP_V4_EXPRESSIONS, feelingFace: ZIP_V3_FEELING_FACE,
  mouth: ZIP_V4_MOUTH, lids: ZIP_V3_LIDS, eyeGlow: '#0d4a4a', lidShapes: { squint: .3, wide: .15 }, key: 'vl-zip-v4-',
  // (ZC5 r3) shade a soft pink-violet, never grey; the patterns' lines quieter on the pearl (they ran cyan over him at low sun)
  fillTint: [1.15, .98, 1.1],
  // (task ZN1) his body is plates (zip-body.ts, worlds/zip-hero-look.ts): the lines run on a dark bed, so nothing has to be turned
  // down against the sun (patternGain was .35); #e3d2c4 is the head's painted skin, which the plates' colours are laid over
  cells: { paint: '#e3d2c4' }, crownGlow: 1.3, life: ZIP_V4_LIFE,
};

export function loadZipV4(base = '/characters/zip-v4', low = false) {
  return loadZipV3(base, low, ZIP_V4_OPTS);
}
