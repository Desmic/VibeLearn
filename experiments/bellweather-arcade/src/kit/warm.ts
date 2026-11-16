import * as T from 'three';

// Warm what is about to appear (task H6: entering the flight hitched while its materials compiled). Each object is
// shown for the compile only (its subtree made visible, then put back as it was) and three compiles every program it
// needs off the critical path (compileAsync uses the parallel-compile extension where the driver has it). Call it in
// the beat before the reveal; it is safe to call when nothing needs compiling.
/** `target`: where the scene is drawn (a post pass's render target): programs differ by output, so compile for it */
export async function warmUp(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, objects: T.Object3D[], target: T.WebGLRenderTarget | null = null) {
  const was: [T.Object3D, boolean][] = [];
  for (const o of objects) o.traverse(x => { was.push([x, x.visible]); x.visible = true; });
  const before = renderer.info.programs?.length ?? 0;
  const prev = renderer.getRenderTarget(); renderer.setRenderTarget(target);
  // (compileAsync gathers the programs at once and only waits after, so the target and visibility hold for the gather)
  const jobs = objects.map(o => renderer.compileAsync(o, camera, scene));
  renderer.setRenderTarget(prev); for (const [x, v] of was) x.visible = v;
  await Promise.all(jobs);
  return { programs: (renderer.info.programs?.length ?? 0) - before };
}
