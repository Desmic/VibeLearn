import * as T from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// See-through things drawn after the contact shadow (task P). A screen-space AO pass (N8AO) shades what its depth
// shows, so a hologram, a veil of light, mist or a glow drawn into the same image gets the darkening of the wall
// behind it. N8AO's own cure draws the scene twice more each frame (transparencyAware). Instead the things that
// never write depth (transparent, depthWrite off) live on their own layer: the AO pass's camera does not see them,
// and this pass draws them over the AO's finished image, tested against the scene's depth, before the later passes
// (light shafts, paint strokes, glow), so they still get those exactly as before.
//
// Layers are three's only per-camera filter, and a camera also gathers lights by layer, so every light gets the
// late layer too (the same lights, the same programs, in both draws). Anything that raycasts must also look on the
// late layer (`rayAll`), or a tap on a hologram's word would miss it. Game-agnostic.

/** the layer the late things live on (0 is the one cameras and raycasters see by default) */
export const LATE_LAYER = 5;
const LATE = 1 << LATE_LAYER;

/** a raycaster (or a camera) that sees both the usual layer and the late one */
export function rayAll<R extends { layers: T.Layers }>(r: R): R { r.layers.enable(0); r.layers.enable(LATE_LAYER); return r; }

/** drawn late: every material is see-through and writes no depth (what N8AO's transparency-aware path masked) */
export function isLate(o: T.Object3D): boolean {
  const m = (o as T.Mesh).material as T.Material | T.Material[] | undefined;
  if (!m || !((o as T.Mesh).isMesh || (o as T.Points).isPoints || (o as T.Line).isLine || (o as T.Sprite).isSprite)) return false;
  if ((o as T.Mesh).castShadow) return false;   // (a caster stays: the shadow map is drawn with the main camera's layers)
  const ms = Array.isArray(m) ? m : [m];
  return ms.length > 0 && ms.every(x => x.transparent && !x.depthWrite);
}

/** puts each late thing on the late layer only, and each other thing back on layer 0 (from the late layer); lights
 *  join the late layer. Leaves alone what something else has taken off every layer (mask 0: the benchmark's switches).
 *  Cheap enough to call when things are added and now and then (materials can change). Returns how many are late. */
export function sortLate(root: T.Object3D): number {
  let n = 0;
  root.traverse(o => {
    if ((o as T.Light).isLight) { o.layers.enable(LATE_LAYER); return; }
    const mask = o.layers.mask; if (mask === 0) return;
    if (isLate(o)) { n++; if (mask !== LATE) o.layers.set(LATE_LAYER); }
    else if (mask === LATE) o.layers.set(0);
  });
  return n;
}

/** the pass: copies the scene's depth (`depth`: the depth texture the beauty was drawn with) into the image so far,
 *  then draws the late layer over it. Needs no swap: it draws into the buffer the passes after it read. */
export class LatePass extends Pass {
  private copy: FullScreenQuad;
  private bg: T.Color | T.Texture | null = null;
  constructor(private scene: T.Scene, private camera: T.Camera, depth: T.DepthTexture | null) {
    super();
    this.needsSwap = false;
    // (a hair further than the beauty's depth, as N8AO's own copy, so a late thing lying on a surface is not lost to z-fighting)
    this.copy = new FullScreenQuad(new T.ShaderMaterial({
      uniforms: { tDepth: { value: depth } }, colorWrite: false, depthWrite: true, depthTest: true, depthFunc: T.AlwaysDepth,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'uniform sampler2D tDepth;varying vec2 vUv;void main(){gl_FragDepth=min(texture2D(tDepth,vUv).r+.00001,1.);gl_FragColor=vec4(0.);}',
    }));
  }
  set depth(t: T.DepthTexture | null) { (this.copy.material as T.ShaderMaterial).uniforms.tDepth.value = t; }
  render(renderer: T.WebGLRenderer, _write: T.WebGLRenderTarget, read: T.WebGLRenderTarget) {
    const cam = this.camera, mask = cam.layers.mask, autoClear = renderer.autoClear;
    renderer.setRenderTarget(this.renderToScreen ? null : read);
    renderer.autoClear = false;
    this.copy.render(renderer);
    this.bg = this.scene.background; this.scene.background = null;
    cam.layers.mask = LATE;
    try { renderer.render(this.scene, cam); }
    finally { cam.layers.mask = mask; this.scene.background = this.bg; renderer.autoClear = autoClear; }
  }
  dispose() { this.copy.dispose(); (this.copy.material as T.Material).dispose(); }
}
