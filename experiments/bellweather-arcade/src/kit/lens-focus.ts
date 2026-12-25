import * as T from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { placeDrain, PLACE_DRAIN_GLSL } from './place-drain';   // (task ST2)

// What the lens does for a scene (task SC1), one full-screen pass that is off (costs nothing) until a scene asks:
//  - soften: everything but a focus (an ellipse on screen: a face, a shoulder) goes soft and a little quieter, as a long
//    lens's shallow focus does (docs/DIRECTING.md 2: "the background softens");
//  - drain: colour leaves the picture from its edges inward, except inside a keep (an ellipse: the people a scene
//    protects); 1 is all of it gone but the keep (docs/DIRECTING.md 6: "Under the Warden colour leaves").
//  - and the colour a place has lost, by where things stand in it (task ST2): kit/place-drain.ts, asked for there.
// Drawn before the finish (tone curve and grade), so every tier looks the same, only cheaper where the tier is.
// Game-agnostic: the game says where the focus and the keep are and how much.

export class LensFocusPass extends Pass {
  readonly uniforms = {
    tDiffuse: { value: null as T.Texture | null }, uPx: { value: new T.Vector2(1, 1) },
    uSoft: { value: 0 }, uFocus: { value: new T.Vector4(.5, .5, .2, .3) }, /** (task CM2) a second one kept sharp (the hero beside them); far off the picture: none */ uFocus2: { value: new T.Vector4(-9, -9, .01, .01) },
    uDrain: { value: 0 }, uKeep: { value: new T.Vector4(.5, .5, .2, .3) },
    ...placeDrain.uniforms,   // (task ST2)
  };
  private quad: FullScreenQuad;
  constructor() {
    super();
    this.quad = new FullScreenQuad(new T.ShaderMaterial({
      uniforms: this.uniforms, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: /* glsl */`
  precision highp float;
  uniform sampler2D tDiffuse; uniform vec2 uPx; uniform float uSoft, uDrain; uniform vec4 uFocus, uFocus2, uKeep;
  varying vec2 vUv;
  ${PLACE_DRAIN_GLSL}   // (task ST2)
  float ell(vec2 uv, vec4 e) { return length((uv - e.xy) / max(e.zw, vec2(1e-3))); }
  void main() {
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    if (uSoft > .001) {
      float f = smoothstep(.9, 2.1, min(ell(vUv, uFocus), ell(vUv, uFocus2))), r = uSoft * f * 9.;
      if (r > .35) {
        vec3 acc = c; float w = 1.;
        for (int i = 0; i < 16; i++) { float a = float(i) * 2.39996, rr = sqrt((float(i) + .5) / 16.) * r; acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * rr * uPx).rgb; w += 1.; }
        c = acc / w;
      }
      float L = dot(c, vec3(.3, .59, .11)); c = mix(c, vec3(L) * vec3(.98, .99, 1.02), .16 * uSoft * f); c *= 1. - .1 * uSoft * f;
    }
    if (pdK > .001) c = placeDrain(c, vUv);   // (task ST2)
    if (uDrain > .001) {
      vec2 q = abs(vUv - .5) * 2.; float edge = max(q.x, q.y * .92), front = 1.3 - uDrain * 1.55;
      float a = smoothstep(front - .3, front + .08, edge) * min(1., uDrain * 1.25);
      a *= smoothstep(.85, 1.35, ell(vUv, uKeep));
      float L = dot(c, vec3(.3, .59, .11));
      c = mix(c, vec3(L) * vec3(.95, .97, 1.04) * 1.05 + .015, a * .9);
    }
    gl_FragColor = vec4(c, 1.);
  }`,
    }));
    // (task ST2) on while the scene's lens asks or a place has lost its colour
    let own = false; Object.defineProperty(this, 'enabled', { configurable: true, get: () => own || placeDrain.k > .001, set: (v: boolean) => { own = v; } });
  }
  setSize(w: number, h: number) { this.uniforms.uPx.value.set(1 / Math.max(1, w), 1 / Math.max(1, h)); }
  /** what the scene wants now: soften (0 … 1) around `focus` [x, y, rx, ry] (uv), drain (0 … 1) except in `keep` */
  set(soft: number, focus: T.Vector4 | null, drain: number, keep: T.Vector4 | null, also: T.Vector4 | null = null) {
    if (also) this.uniforms.uFocus2.value.copy(also); else this.uniforms.uFocus2.value.set(-9, -9, .01, .01);   // (task CM2)
    this.uniforms.uSoft.value = soft; if (focus) this.uniforms.uFocus.value.copy(focus);
    this.uniforms.uDrain.value = drain; if (keep) this.uniforms.uKeep.value.copy(keep);
    this.enabled = soft > .001 || drain > .001;
  }
  render(renderer: T.WebGLRenderer, write: T.WebGLRenderTarget, read: T.WebGLRenderTarget) {
    this.uniforms.tDiffuse.value = read.texture; placeDrain.ready();   // (task ST2)
    renderer.setRenderTarget(this.renderToScreen ? null : write);
    this.quad.render(renderer);
  }
  dispose() { this.quad.dispose(); (this.quad.material as T.Material).dispose(); }
}
