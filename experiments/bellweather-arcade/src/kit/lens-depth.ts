import * as T from 'three';

// What the lens sees, as distances (task SW3). A picture's own depth, drawn small (each cell keeps the nearest thing in it) and read
// back without waiting for the card, so rules can ask "is a point at this place on the screen, this far off, behind something?"
// about everything drawn, walls and leaves alike, with no list of what stands where. Game-agnostic.

/** one picture's distances: x, y in half-views from the middle (-1..1, y up); the distance (m, along the lens's line) of the nearest thing */
export interface DepthView { w: number; h: number; at(x: number, y: number): number;
  /** the same things as another lens would have them (its view-projection matrix); what the first lens did not see counts as far off.
   *  Done a slice at a time: it yields whenever `spent()` says this frame's share is used up */ to(vp: T.Matrix4, spent: () => boolean): Generator<void, DepthView, void> }

const FAR = 64;   // (m; two bytes hold a millimetre at this reach)
export function lensDepth(renderer: T.WebGLRenderer, wide = 224) {
  const mat = new T.ShaderMaterial({ uniforms: { tDepth: { value: null as T.Texture | null }, uNF: { value: new T.Vector2(.1, 100) }, uCell: { value: new T.Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform highp sampler2D tDepth;uniform vec2 uNF,uCell;varying vec2 vUv;
      void main(){float d=1.;for(int i=0;i<4;i++)for(int j=0;j<4;j++)d=min(d,texture2D(tDepth,vUv+(vec2(float(i),float(j))-1.5)*.25*uCell).r);
        float m=uNF.x*uNF.y/(uNF.y-(uNF.y-uNF.x)*d),v=min(m/${FAR.toFixed(1)},1.)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}` });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), scene = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; scene.add(quad);
  let rt: T.WebGLRenderTarget | null = null, busy = false, ready: Promise<unknown> | null = null, linked = false;
  const target = (aspect: number) => { const h = Math.max(1, Math.round(wide / aspect)); if (!rt || rt.height !== h) { rt?.dispose(); rt = new T.WebGLRenderTarget(wide, h, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); } return rt; };
  const within = <R>(t: T.WebGLRenderTarget, f: () => R) => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); try { return f(); } finally { renderer.setRenderTarget(was); } };
  return {
    /** build its one program ahead of the first use */
    warm(aspect: number) { ready ??= within(target(aspect), () => renderer.compileAsync(scene, eye)).then(() => { linked = true; }, () => { linked = true; }); },
    /** the distances of the picture `depth` was drawn with through `camera` (as the camera still stands); null when it cannot be had now */
    async read(depth: T.Texture | null | undefined, camera: T.PerspectiveCamera): Promise<DepthView | null> {
      this.warm(camera.aspect); if (!depth || busy || !linked) return null;
      const t = target(camera.aspect), w = t.width, h = t.height, px = new Uint8Array(w * h * 4), P = camera.projectionMatrix.elements, kx = 1 / P[0], ky = 1 / P[5], M = camera.matrixWorld.clone().elements; busy = true;
      mat.uniforms.tDepth.value = depth; mat.uniforms.uNF.value.set(camera.near, camera.far); mat.uniforms.uCell.value.set(1 / w, 1 / h);
      try { within(t, () => renderer.render(scene, eye)); await renderer.readRenderTargetPixelsAsync(t, 0, 0, w, h, px); } catch { return null; } finally { busy = false; }
      const view = (near: (i: number, j: number) => number): DepthView => ({ w, h, at: (x, y) => near(Math.min(w - 1, Math.max(0, Math.floor((x * .5 + .5) * w))), Math.min(h - 1, Math.max(0, Math.floor((y * .5 + .5) * h)))),
        *to(vp, spent) { const e = vp.elements, out = new Float32Array(w * h).fill(FAR);
          for (let j = 0; j < h; j += 2) { if ((j & 7) === 0 && spent()) yield; for (let i = 0; i < w; i += 2) { const d = near(i, j); if (d > 12) continue; const x = ((i + .5) / w * 2 - 1) * d * kx, y = ((j + .5) / h * 2 - 1) * d * ky;
            const X = M[0] * x + M[4] * y - M[8] * d + M[12], Y = M[1] * x + M[5] * y - M[9] * d + M[13], Z = M[2] * x + M[6] * y - M[10] * d + M[14], q = e[3] * X + e[7] * Y + e[11] * Z + e[15]; if (q < .2) continue;
            const u = Math.floor(((e[0] * X + e[4] * Y + e[8] * Z + e[12]) / q * .5 + .5) * w), v = Math.floor(((e[1] * X + e[5] * Y + e[9] * Z + e[13]) / q * .5 + .5) * h), r = Math.min(2, Math.ceil(d / q)); if (u < -r || v < -r || u >= w + r || v >= h + r) continue;
            for (let b = Math.max(0, v - r); b <= Math.min(h - 1, v + r); b++) for (let a = Math.max(0, u - r); a <= Math.min(w - 1, u + r); a++) if (q < out[b * w + a]) out[b * w + a] = q; } }
          return { ...view((i, j) => out[j * w + i]), to: () => { throw new Error('a carried view is not carried again'); } }; } });
      return view((i, j) => { const k = (j * w + i) * 4; return (px[k] + px[k + 1] / 255) / 255 * FAR; });
    },
  };
}
export type LensDepth = ReturnType<typeof lensDepth>;
