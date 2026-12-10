import * as T from 'three';

// Signal bells (task W, the year-4000 town): a bell is brass outside and light inside. At rest a thin seam of light runs
// round its lip and its mouth glows faintly; when it rings the seam flares and rings of light pulse out from it across
// the sky, faint text running round each ring. Two pieces, any bells:
//   signalSeam(material, bells, look)   patch the bells' material (their own shader hooks still run): the seam at a
//                                        height a share up from each bell's lip, the mouth's inner light; `ring(k)`
//                                        flares them (a material's bells flare together)
//   buildSignalRings(scene, look)        `pulse(at, strength)`: two rings of light out from a point, each one camera-facing
//                                        quad from a pool (no lights, one draw a ring)
// Game-agnostic: colours and the text are data.

export interface SignalLook {
  /** the seam's and the rings' light */
  color: string;
  /** the mouth's inner light */
  inner: string;
  /** what runs round a ring (faint) */
  text: string;
  /** how far a full ring travels (m) and how long (s) */
  reach: number; secs: number;
  /** the seam's place up from the lip (share of the bell's height) and its width (m) */
  seamAt: number; seamWidth: number;
}

export function signalSeam(mat: T.Material, bells: T.Object3D[], look: SignalLook) {
  // the bells' lip and height in their own space (the first bell's geometry: a frame's bells are cast alike)
  const box = new T.Box3(); let mesh: T.Mesh | null = null;
  for (const b of bells) b.traverse(x => { if (!mesh && (x as T.Mesh).isMesh) mesh = x as T.Mesh; });
  const geo = (mesh as T.Mesh | null)?.geometry; if (geo) { geo.computeBoundingBox(); box.copy(geo.boundingBox!); } else box.set(new T.Vector3(-1, -1, -1), new T.Vector3(1, 0, 1));
  const h = box.max.y - box.min.y;
  const U = { uSeamY: { value: box.min.y + h * look.seamAt }, uSeamW: { value: look.seamWidth }, uSeamCol: { value: new T.Color(look.color) }, uSeamIn: { value: new T.Color(look.inner) }, uSeamK: { value: 0 }, uSeamLip: { value: box.min.y } };
  const own = mat.onBeforeCompile !== T.Material.prototype.onBeforeCompile ? mat.onBeforeCompile.bind(mat) : null, key = mat.customProgramCacheKey.bind(mat);
  mat.onBeforeCompile = (sh, r) => {
    own?.(sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vSeamP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeamP = position;');
    sh.fragmentShader = 'uniform float uSeamY, uSeamW, uSeamK, uSeamLip; uniform vec3 uSeamCol, uSeamIn; varying vec3 vSeamP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float band = 1. - smoothstep(uSeamW * .3, uSeamW, abs(vSeamP.y - uSeamY));
        float mouth = gl_FrontFacing ? 0. : 1. - smoothstep(0., (uSeamY - uSeamLip) * 3., vSeamP.y - uSeamLip);
        totalEmissiveRadiance += uSeamCol * band * (.9 + 2.6 * uSeamK) + uSeamIn * mouth * (.35 + 1.6 * uSeamK); }`);
  };
  mat.customProgramCacheKey = () => key() + '|vl-seam';
  mat.needsUpdate = true;
  let k = 0;
  return {
    /** a ring: the seam flares by `strength` and settles */
    ring(strength = 1) { k = Math.min(1.5, k + strength); },
    tick(dt: number) { k = Math.max(0, k - dt * 1.4); U.uSeamK.value = k; },
  };
}

function ringTexture(text: string) {
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d')!, c = S / 2;
  // the ring: a hard bright line with a soft fall on both sides
  for (const [w, a] of [[26, .12], [12, .35], [4, 1]] as const) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); g.arc(c, c, S * .44, 0, Math.PI * 2); g.stroke(); }
  // the text, round the inside of the ring, faint
  g.font = '700 26px Consolas, DejaVu Sans Mono, monospace'; g.fillStyle = 'rgba(255,255,255,.55)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const r = S * .385, chars = [...text], step = (Math.PI * 2) / Math.max(chars.length, 1);
  chars.forEach((ch, i) => { const a = i * step - Math.PI / 2; g.save(); g.translate(c + Math.cos(a) * r, c + Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); });
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t;
}

export function buildSignalRings(scene: T.Scene, look: SignalLook, pool = 8) {
  const tex = ringTexture(look.text);
  const rings = Array.from({ length: pool }, () => {
    const m = new T.SpriteMaterial({ map: tex, color: look.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 });
    (m as T.SpriteMaterial).toneMapped = false;
    const s = new T.Sprite(m); s.visible = false; s.renderOrder = 7; s.name = 'signal-ring'; scene.add(s);
    return { s, m, t: -1, delay: 0, k: 1, spin: 0 };
  });
  let next = 0, clock = 0, lastT = -1; const lastAt = new T.Vector3();
  return {
    /** two rings of light out from `at` (a ring as strong as `strength`, 0 … 1) */
    pulse(at: T.Vector3, strength = 1) {
      const k = T.MathUtils.clamp(strength, .2, 1);
      // (a frame's bells ring together: one pulse for the frame, not one a bell)
      if (clock - lastT < .1 && lastAt.distanceTo(at) < 2.5) return; lastT = clock; lastAt.copy(at);
      for (const delay of [0, .22]) { const r = rings[next++ % rings.length]; r.s.position.copy(at); r.t = 0; r.delay = delay; r.k = k; r.spin = (Math.random() - .5) * .6; r.m.rotation = Math.random() * 6.28; }
    },
    /** `camera`: a ring the lens is inside of thins away (rings are for the sky, not a wall in the player's face) */
    tick(dt: number, camera?: T.Camera) {
      clock += dt;
      for (const r of rings) {
        if (r.t < 0) continue; r.t += dt; const u = (r.t - r.delay) / look.secs;
        if (u < 0) { r.s.visible = false; continue; } if (u >= 1) { r.t = -1; r.s.visible = false; continue; }
        const e = 1 - (1 - u) ** 3; r.s.visible = true; const sc = .4 + look.reach * r.k * e * 2, near = camera ? T.MathUtils.smoothstep(camera.position.distanceTo(r.s.position) / sc, .35, 1.1) : 1;
        r.s.scale.setScalar(sc); r.m.opacity = (1 - u) * (1 - u) * .75 * r.k * near; r.m.rotation += r.spin * dt;
      }
    },
    get active() { return rings.filter(r => r.t >= 0).length; },
  };
}
