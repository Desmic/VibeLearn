import * as T from 'three';

// While the first picture waits for its programs, send the card the textures it will draw with (task LD1). three uploads a texture when
// something is first drawn with it, so the first picture carried a hundred of them, one after another, after the wait for the programs
// was over: 3.3 s on the RTX's laptop with nothing else going on. Here they go in slices of a few milliseconds between the page's other
// work. `stop()` at the first picture: whatever is left is uploaded as before. Nothing else changes. Game-agnostic.
export function uploadAhead(renderer: T.WebGLRenderer, scene: T.Scene, sliceMs = 24) {
  const stats = { uploads: 0, ms: 0, slices: 0 }, done = new WeakSet<T.Texture>(); let on = true;
  const fresh = (t: T.Texture | null | undefined): t is T.Texture => {
    if (!t || !t.isTexture || done.has(t) || t.version === 0 || (t as { isRenderTargetTexture?: boolean }).isRenderTargetTexture || (t as T.VideoTexture).isVideoTexture) return false;
    const img = t.image as { width?: number; complete?: boolean } | undefined; if (!img || !img.width || img.complete === false) return false;
    if ((renderer.properties.get(t) as { __webglInit?: boolean }).__webglInit !== undefined) { done.add(t); return false; } return true;
  };
  // (what is shown only: a hidden thing's textures may never be needed, and would take the card's memory for nothing)
  const wanted = () => {
    const out = new Set<T.Texture>(), looked = new Set<T.Material>();
    scene.traverseVisible(o => { const ms = (o as T.Mesh).material; if (!ms) return;
      for (const m of Array.isArray(ms) ? ms : [ms]) { if (!m || looked.has(m)) continue; looked.add(m);
        for (const k in m) { const t = (m as unknown as Record<string, T.Texture>)[k]; if (fresh(t)) out.add(t); }
        const u = (m as T.ShaderMaterial).uniforms; if (u) for (const k in u) { const t = u[k]?.value as T.Texture; if (fresh(t)) out.add(t); } } });
    return out;
  };
  // (an upload waits for everything the card was sent before it, the page's own canvases too: 1.7 s once. So a slice begins only when
  // the card has come to the end of what it had: a fence, asked after without waiting.)
  const gl = renderer.getContext() as WebGL2RenderingContext; let fence: WebGLSync | null = null;
  const free = () => { if (!fence) return true; if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) return false; gl.deleteSync(fence); fence = null; return true; };
  const mark = () => { fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); };
  const slice = () => {
    if (!on) { if (fence) gl.deleteSync(fence); fence = null; return; }
    if (!free()) { setTimeout(slice, 16); return; }
    const t0 = performance.now(); let n = 0;
    for (const t of wanted()) { try { renderer.initTexture(t); } catch { /* drawn with later, as before */ } done.add(t); n++; if (performance.now() - t0 > sliceMs) break; }
    stats.uploads += n; stats.ms += Math.round(performance.now() - t0); stats.slices++;
    mark(); setTimeout(slice, n ? 4 : 80);
  };
  mark();
  setTimeout(slice, 0);
  return { stats, stop() { on = false; } };
}
