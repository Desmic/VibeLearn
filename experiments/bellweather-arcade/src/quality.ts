// Graphics quality tiers for the painted study. The player picks one in the
// pause menu (or leaves it on Auto); the choice is kept in this browser only.
// Budgets are set against a low-end phone (Galaxy F15: Mali-G57 MC2) for Low.

export type Tier = 'low' | 'medium' | 'high';
export type Choice = Tier | 'auto';

export interface Quality {
  choice: Choice;
  tier: Tier;
  antialias: boolean;
  maxPixelRatio: number;     // upper bound for render resolution (x CSS pixels)
  minPixelRatio: number;     // adaptive resolution never goes below this
  targetMs: number;          // adaptive resolution aims for this frame time
  shadowMap: number;         // shadow map size in texels
  leafFraction: number;      // share of leaf cards kept on near trees
  cloudRings: number;        // painted cloud-bank layers on the horizon (0-3)
  islands: number;           // satellite floating islands (0-9)
  cloudLobes: number;        // share of cumulus lobes kept
  canopyDetail: number;      // far-tree canopy lobes multiplier
  birds: boolean;
  people: boolean;
  strokes: boolean;          // world-space brush grain on surfaces
  lobeTrees: 'all' | 'distant' | 'none'; // solid painted canopy puffs instead of leaf cards
  reflections: boolean;      // mirrored scene in the lily pool
  post: boolean;             // full-screen glow (bloom), tone curve and grade over the frame. High is the showcase: designed for a good laptop or desktop GPU, not a phone (7 Nov, Desmic: "don't focus on phones… scale down to meet some phones"); Medium draws the same post cheaper (task M2, 27 Nov), and Low the same as Medium (task TQ1, 23 Dec: without it Low had no glow, no smooth edges and no soft background round a face)
  finish: boolean;           // the post's glow blend, tone curve and grade (and FXAA) in one full-screen pass (kit/finish.ts) instead of High's three
  glowScale: number;         // the glow starts at 1/glowScale of the resolution (2: High's five rings; 4: from High's second ring)
  glowMips: number;          // how many of the glow's rings are blurred (High: 5)
  fxaa: boolean;             // FXAA inside the finish pass (the tiers without MSAA)
  shafts: boolean;           // light shafts toward the sun (drawn only while the sun is in view)
  shaftScale: number;        // with the one-pass finish, the shafts are gathered at this share of the resolution (High: full size, in its own pass)
  paint: boolean;            // painted strokes over the frame (a full-screen Kuwahara pass; needs the contact shadow's depth)
  cloudSea: number;          // the ray-marched cloud sea: march steps (0: the painted rings instead)
  cloudSeaRes: number;       // the cloud sea is marched at this share of the resolution (1: in the frame itself)
  aoSamples: number;         // the contact shadow's samples a pixel (N8AO)
  aoHalfFrom: number;        // the contact shadow runs at half resolution when the frame is drawn at this pixel ratio or more
  ao: boolean;               // contact shadow where things meet (screen-space, N8AO)
}

// 7 Nov (Desmic): "every other graphics setting should be a scaled down version of high … not some
// different game with entirely different textures". So every tier draws the same world in the same
// look (cloud sea, lit clouds, meadows, brush grain, birds, leaf-card trees near you, the same grade);
// lower tiers only do less of it: fewer march steps, blades, leaves, far isles, smaller shadow maps,
// lower resolution. 27 Nov (Desmic: "don't compromise the best we can do just cause phones can't handle because we can
// tone down few things for a phone experience"): Medium draws High's post too (the same glow, tone curve and grade), its
// glow from quarter resolution and all of it in one pass (task M2), FXAA for MSAA; (task TQ1) and so does Low since 23 Dec.
const TIERS: Record<Tier, Omit<Quality, 'choice' | 'tier'>> = {
  // 3 Oct (F15 play-test): Medium/High looked soft because they were judged
  // against 60 fps and fell to 60% resolution. A steady 45 fps reads as smooth
  // on a phone, so Medium/High aim for that, start at full resolution and keep most of their
  // resolution (never below 0.8x on Medium, 1.25x on High: still far sharper than the old 0.6x);
  // only Low trades resolution for frame rate freely. Second F15 pass: 1.2/1.5 floors cost too much fps.
  low:    { antialias: false, maxPixelRatio: .9,  minPixelRatio: .5,  targetMs: 16.7, shadowMap: 1024, leafFraction: .38, cloudRings: 1, islands: 4, cloudLobes: .45, canopyDetail: .5, birds: true,  people: true, strokes: true,  lobeTrees: 'distant', reflections: false, post: true /* (task TQ1) */, finish: true, glowScale: 4, glowMips: 4, fxaa: true, shafts: false, shaftScale: .5, paint: false, cloudSea: 16, cloudSeaRes: .4, ao: false, aoSamples: 16, aoHalfFrom: 1.5 },
  // Medium floor 0.8 (4 Oct, measured): the F15 holds 90 fps up to 1.0x in every view, so it
  // never needs the floor; the laptop (Intel UHD, ~0.78 MP at 1x) halves to 24 fps in the heaviest
  // view at 1.0x and holds 48 at 0.8x. Desmic chose sharpness: 0.8 is the lowest it goes.
  medium: { antialias: false, maxPixelRatio: 1.5, minPixelRatio: 0.8, targetMs: 22.2, shadowMap: 2048, leafFraction: .6,  cloudRings: 2, islands: 7, cloudLobes: .75, canopyDetail: .8, birds: true,  people: true, strokes: true, lobeTrees: 'distant', reflections: false, post: true, finish: true, glowScale: 4, glowMips: 4, fxaa: true, shafts: false, shaftScale: .5, paint: false, cloudSea: 28, cloudSeaRes: .5, ao: false, aoSamples: 8, aoHalfFrom: 0 },
  high:   { antialias: true,  maxPixelRatio: 2,   minPixelRatio: 1.25, targetMs: 24, shadowMap: 4096, leafFraction: 1,   cloudRings: 3, islands: 9, cloudLobes: 1,   canopyDetail: 1,  birds: true,  people: true, strokes: true, lobeTrees: 'none', reflections: true, post: true, finish: false, glowScale: 2, glowMips: 5, fxaa: false, shafts: true, shaftScale: 1, paint: true, cloudSea: 64, cloudSeaRes: 1, ao: true, aoSamples: 16, aoHalfFrom: 1.5 },
};

/** each tier's lowest resolution (the benchmark's recommendation does not suggest going under it) */
export const TIER_FLOORS: Record<Tier, number> = { low: TIERS.low.minPixelRatio, medium: TIERS.medium.minPixelRatio, high: TIERS.high.minPixelRatio };

const KEY = 'bellweather.graphics';

export function isPhoneLike() {
  try {
    const coarse = matchMedia('(pointer: coarse)').matches;
    const small = Math.min(screen.width, screen.height) < 820;
    return coarse && small;
  } catch { return false; }
}

export function readChoice(): Choice {
  const fromUrl = new URLSearchParams((window as any).__vlSearch ?? location.search).get('quality');
  if (fromUrl === 'low' || fromUrl === 'medium' || fromUrl === 'high' || fromUrl === 'auto') return fromUrl;
  try { const v = localStorage.getItem(KEY); if (v === 'low' || v === 'medium' || v === 'high' || v === 'auto') return v; } catch { /* storage unavailable */ }
  return 'auto';
}

export function saveChoice(c: Choice) {
  try { localStorage.setItem(KEY, c); } catch { /* storage unavailable: choice lasts this visit */ }
}

let cached: Quality | null = null, autoMeasured = false;
export const autoWasMeasured = () => autoMeasured;
export function quality(): Quality {
  if (cached) return cached;
  const search = new URLSearchParams((window as any).__vlSearch ?? location.search);
  if (search.get('render') !== 'painted') { cached = { choice: 'auto', tier: 'high', ...TIERS.high, maxPixelRatio: 1.5 }; return cached; }
  const choice = readChoice();
  // Measured 30 Sep: the Galaxy F15 (our low-end phone) holds ~89 fps on Medium,
  // so Auto starts at Medium everywhere; Low stays available for weaker devices.
  // Auto: Medium unless this device has already been measured (autoBenchmark)
  // as able to hold High at 60 fps. The result rides in the URL (survives the
  // reload inside the claude.ai frame) and in storage where storage works.
  let measured = search.get('auto');
  if (measured !== 'high' && measured !== 'medium' && measured !== 'measure') { try { measured = localStorage.getItem(KEY + '.auto2'); } catch { measured = null; } }
  // (a GPU reset does not lower the tier: it is rare, and the demo's look matters more; main.ts recovers in place)
  const tier: Tier = choice === 'auto' ? (measured === 'high' ? 'high' : 'medium') : choice;
  autoMeasured = measured === 'high' || measured === 'medium';
  cached = { choice, tier, ...TIERS[tier] };
  // diagnostic overrides for profiling individual features
  const refl = search.get('refl'), trees = search.get('trees');
  if (refl !== null) cached.reflections = refl === '1';
  if (trees === 'all' || trees === 'distant' || trees === 'none') cached.lobeTrees = trees;
  const post = search.get('post'); if (post !== null) cached.post = post === '1';
  // (task M2 A/B: ao=0|1, paint=0|1, shafts=0|1, fxaa=0|1, finish=0|1 (one pass or High's three), glowscale=2|4|8, glowmips=1-5)
  for (const k of ['ao', 'paint', 'shafts', 'fxaa', 'finish'] as const) { const v = search.get(k); if (v === '0' || v === '1') cached[k] = v === '1'; }
  const gs = +(search.get('glowscale') ?? ''), gm = +(search.get('glowmips') ?? '');
  if (gs >= 2) cached.glowScale = gs; if (gm >= 1 && gm <= 5) cached.glowMips = gm;
  return cached;
}

// Measures this device once, behind the loading screen: renders the finished
// Medium scene a few times at High's resolution and takes the median GPU time
// (timer queries where the browser has them, otherwise frames forced to finish
// with readPixels, which over-reads a little). High costs ~1.5x Medium at equal
// resolution (MSAA, full leaf cards, pool reflection), so High is chosen only
// when that estimate fits a 60 fps frame with a little slack (High aims for 45+ fps).
export async function autoBenchmark(renderer: import('three').WebGLRenderer, scene: import('three').Scene, camera: import('three').Camera): Promise<{ tier: Tier; ms: number; via: string }> {
  const gl = renderer.getContext() as WebGL2RenderingContext, px = new Uint8Array(4), prev = renderer.getPixelRatio();
  renderer.setPixelRatio(Math.min(devicePixelRatio, TIERS.high.maxPixelRatio));
  const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  for (let i = 0; i < 4; i++) { renderer.render(scene, camera); sync(); }
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const times: number[] = []; let via = 'finish';
  if (ext) {
    via = 'timer';
    for (let i = 0; i < 7; i++) {
      const q = gl.createQuery()!; gl.beginQuery(ext.TIME_ELAPSED_EXT, q); renderer.render(scene, camera); gl.endQuery(ext.TIME_ELAPSED_EXT);
      for (let k = 0; k < 100 && !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); k++) await new Promise(r => setTimeout(r, 5));
      if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) times.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(q);
    }
  }
  if (times.length < 3) { via = 'finish'; times.length = 0; for (let i = 0; i < 7; i++) { const t = performance.now(); renderer.render(scene, camera); sync(); times.push(performance.now() - t); } }
  renderer.setPixelRatio(prev);
  times.sort((a, b) => a - b); const ms = times[times.length >> 1];
  // High: ~1.5x Medium, plus its post stack (glow and grade over the whole frame, 31 Oct): ~1.8x; since 7 Nov also the
  // cloud sea, contact shadow, the meadows and light shafts: ~3x. A phone stays on Medium (High is for laptops and up).
  const tier: Tier = ms * 3 <= 16 && !isPhoneLike() ? 'high' : 'medium'; // High holds ~45 fps or better
  try { localStorage.setItem(KEY + '.auto2', tier); } catch { /* storage unavailable: the URL carries it */ }
  return { tier, ms: +ms.toFixed(1), via };
}
