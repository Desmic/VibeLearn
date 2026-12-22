import type * as T from 'three';

/** Build a chain of full-screen passes' programs in the background, before their first picture (task LD1): the chain is run once with
 *  the renderer's draws put aside; each full-screen draw it would have made is compiled instead (compileAsync), with the target set
 *  that it would have drawn into, so the first picture finds every one linked. Built one after another by the first picture they held
 *  it 1.1 s on the RTX. `scene`: the world itself, which others compile. Nothing is drawn. Game-agnostic. */
export function warmPost(renderer: T.WebGLRenderer, run: () => void, scene: T.Object3D): Promise<unknown> {
  const render = renderer.render, target = renderer.getRenderTarget(), auto = renderer.autoClear, jobs: Promise<unknown>[] = [];
  renderer.render = (s: T.Object3D, c: T.Camera) => { if (s !== scene) jobs.push(renderer.compileAsync(s, c)); };
  try { run(); } catch (e) { console.warn('[kit] the passes are built at their first picture', e); }
  finally { renderer.render = render; renderer.setRenderTarget(target); renderer.autoClear = auto; }
  return Promise.all(jobs).catch(() => undefined);
}
