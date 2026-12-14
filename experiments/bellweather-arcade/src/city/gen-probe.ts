import * as T from 'three';

// (C2c) a small sky probe for the generated models: an environment made from the game's own sky and sun for the current time
// of day (the sky mood's state: zenith, mid, horizon, below, the sun's direction, colour and glow), drawn into a 64 x 32
// equirectangular image in linear light and prefiltered by three's PMREM, so brass reflects the sky it stands under and glass
// reads as glass. It is rebuilt when the light changes (checked every `every` s; a change of the sun's direction of more than
// about 2 degrees or of a colour by more than .02). The game's own `scene.environment` (lighting.ts, a fixed blue gradient)
// stays as it is for everything else. Inert unless the city is on (city.ts builds it).

export interface MoodLike {
  zenith: T.Color; mid: T.Color; horizon: T.Color; below: T.Color;
  sunDir: T.Vector3; sunColor: T.Color; sunIntensity: number; glow: T.Color; glowStrength: number;
}

const W = 64, H = 32;
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** the probe's image: the mood's sky gradient over the horizon, the cloud sea (`below`, lit by the sun's colour a little)
 *  under it, the sun's glow and disc */
function skyImage(m: MoodLike) {
  const data = new Float32Array(W * H * 4), c = new T.Color(), d = new T.Vector3(), sun = m.sunDir.clone().normalize();
  const sea = m.below.clone().lerp(m.sunColor, .25).multiplyScalar(1.1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    // three's equirectangular mapping: u along the azimuth, v from the top (y up)
    const u = (x + .5) / W, v = (y + .5) / H, phi = (u - .5) * 2 * Math.PI, th = v * Math.PI;
    d.set(Math.sin(th) * Math.sin(phi), Math.cos(th), -Math.sin(th) * Math.cos(phi));
    if (d.y >= 0) { c.copy(m.horizon).lerp(m.mid, sstep(0, .25, d.y)).lerp(m.zenith, sstep(.25, 1, d.y)); }
    else c.copy(m.horizon).lerp(sea, sstep(0, -.12, d.y));
    const k = Math.max(0, d.dot(sun));
    c.r += m.glow.r * m.glowStrength * Math.pow(k, 8) * .6 + m.sunColor.r * m.sunIntensity * Math.pow(k, 400) * 8;
    c.g += m.glow.g * m.glowStrength * Math.pow(k, 8) * .6 + m.sunColor.g * m.sunIntensity * Math.pow(k, 400) * 8;
    c.b += m.glow.b * m.glowStrength * Math.pow(k, 8) * .6 + m.sunColor.b * m.sunIntensity * Math.pow(k, 400) * 8;
    data.set([c.r, c.g, c.b, 1], (y * W + x) * 4);
  }
  const t = new T.DataTexture(data, W, H, T.RGBAFormat, T.FloatType);
  t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.LinearSRGBColorSpace; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  return t;
}

/** the probe: `texture` (null until the first build), `tick(dt, renderer, mood)` rebuilds it when the light has changed;
 *  `stats`: builds, the first build's time (ms, with the GPU finished) and the last one's (submit only) */
export function skyProbe(materials: T.MeshStandardMaterial[], intensity: number, every = 1) {
  let rt: T.WebGLRenderTarget | null = null, key: number[] | null = null, wait = 0;
  const stats = { builds: 0, firstMs: 0, lastMs: 0 };
  const differs = (a: number[], b: number[]) => a.some((x, i) => Math.abs(x - b[i]) > (i < 3 ? .035 : .02));
  const keyOf = (m: MoodLike) => [...m.sunDir.clone().normalize().toArray(), ...m.sunColor.toArray(), ...m.zenith.toArray(), ...m.horizon.toArray(), ...m.below.toArray(), m.sunIntensity / 4];
  return {
    stats,
    get texture() { return rt?.texture ?? null; },
    tick(dt: number, renderer: T.WebGLRenderer | null, mood: MoodLike | null) {
      if (!renderer || !mood || (wait -= dt) > 0) return; wait = every;
      const k = keyOf(mood); if (key && !differs(k, key)) return; key = k;
      const t0 = performance.now(), img = skyImage(mood), pm = new T.PMREMGenerator(renderer), next = pm.fromEquirectangular(img);
      img.dispose(); pm.dispose();
      for (const m of materials) { const had = !!m.envMap; m.envMap = next.texture; m.envMapIntensity = intensity; if (!had) m.needsUpdate = true; }
      rt?.dispose(); rt = next;
      if (!stats.builds) { renderer.getContext().finish(); stats.firstMs = +(performance.now() - t0).toFixed(1); }
      stats.lastMs = +(performance.now() - t0).toFixed(1); stats.builds++;
    },
  };
}
