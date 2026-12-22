import * as T from 'three';

// Prefiltered reflection environments (three's PMREM) without the wait (task LD1). `new PMREMGenerator().fromEquirectangular()` builds two
// programs and draws with them at once: on the RTX's D3D11 the page stood 1.5 to 2.7 s for each environment while they linked, and
// disposing of the generator threw the programs away, so every rebuild (the hour changing) waited again. Here:
//  - the target is made first and can be given to materials at once (its size decides their programs, not its contents);
//  - the generator is kept per size, its programs asked for in the background (compileAsync);
//  - the picture is drawn into the target when they are linked, and at the latest just before anything else is drawn: no frame ever
//    shows an environment that is not there. The result is three's own, by three's own generator. Game-agnostic.
// It reads four fields three calls private (r186); where they are missing it does what it did before: draws at once and waits.

type Inside = { _setSize(cube: number): void; _allocateTargets(): T.WebGLRenderTarget; _lodMeshes: T.Mesh[]; _ggxMaterial: T.ShaderMaterial | null; _equirectMaterial: T.ShaderMaterial | null };
interface Kept { gen: T.PMREMGenerator; ready: boolean }
interface Job { width: number; image: () => T.Texture; target: T.WebGLRenderTarget; done?: () => void }
interface Of { kept: Map<number, Kept>; jobs: Map<T.WebGLRenderTarget, Job> }
const all = new WeakMap<T.WebGLRenderer, Of>();

/** the empty target of an environment made from an equirectangular picture `width` across (as three's generator makes it) */
export function prefilteredTarget(width: number) {
  const cube = 2 ** Math.floor(Math.log2(width / 4));
  const t = new T.WebGLRenderTarget(3 * Math.max(cube, 16 * 7), 4 * cube, { magFilter: T.LinearFilter, minFilter: T.LinearFilter, generateMipmaps: false, type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.LinearSRGBColorSpace, depthBuffer: false });
  t.texture.mapping = T.CubeUVReflectionMapping; t.texture.name = 'PMREM.cubeUv'; t.scissorTest = true; return t;
}

function of(renderer: T.WebGLRenderer): Of {
  let o = all.get(renderer); if (o) return o;
  all.set(renderer, o = { kept: new Map(), jobs: new Map() });
  const draw = renderer.render, own = o;
  renderer.render = function (this: T.WebGLRenderer, ...a: Parameters<typeof draw>) { if (own.jobs.size) for (const j of [...own.jobs.values()]) run(renderer, own, j); return draw.apply(this, a); };
  return o;
}
function run(renderer: T.WebGLRenderer, o: Of, j: Job) {
  if (o.jobs.get(j.target) !== j) return; o.jobs.delete(j.target);   // (first: drawing calls render again)
  const k = keep(renderer, o, j.width), image = j.image(); k.gen.fromEquirectangular(image, j.target); k.ready = true; image.dispose(); j.done?.();
}
function keep(renderer: T.WebGLRenderer, o: Of, width: number): Kept {
  let k = o.kept.get(width); if (k) return k;
  o.kept.set(width, k = { gen: new T.PMREMGenerator(renderer), ready: true });
  const g = k.gen as unknown as Inside, kept = k, prev = renderer.getRenderTarget();
  g._setSize(width / 4); const spare = g._allocateTargets();   // (its meshes and materials are made with its first target)
  try {
    renderer.setRenderTarget(spare);   // (a program made for the screen is another program)
    const cam = new T.OrthographicCamera(), geo = g._lodMeshes[0].geometry, ask = (m: T.Material) => renderer.compileAsync(new T.Mesh(geo, m), cam);
    k.gen.compileEquirectangularShader(); const jobs = [ask(g._equirectMaterial!), ask(g._ggxMaterial!)]; k.ready = false;
    void Promise.all(jobs).catch(() => undefined).then(() => { kept.ready = true; for (const j of [...o.jobs.values()]) if (j.width === width) run(renderer, o, j); });
  } catch (e) { console.warn('[kit] prefilter: built at first use', e); }
  finally { renderer.setRenderTarget(prev); spare.dispose(); }
  return k;
}

/** ask for the programs an environment from a picture `width` across needs, ahead of its first drawing */
export function warmPrefilter(renderer: T.WebGLRenderer, width: number) { keep(renderer, of(renderer), width); }

/** the picture `image` gives (equirectangular, `width` across; disposed after) prefiltered into `target`: now when the programs are
 *  linked, else as soon as they are, and always before the next thing drawn. `done` is called when it is in */
export function prefilterInto(renderer: T.WebGLRenderer, width: number, image: () => T.Texture, target: T.WebGLRenderTarget, done?: () => void) {
  const o = of(renderer), k = keep(renderer, o, width), j: Job = { width, image, target, done };
  o.jobs.set(target, j); if (k.ready) run(renderer, o, j);
}
