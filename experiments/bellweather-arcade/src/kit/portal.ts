import * as T from 'three';

// A portal (task W1): a ring that opens in the air and shows another place live inside it. The other place is a
// second scene (or a far corner of the same one) seen through a second camera that follows the viewer's camera
// through the ring: the viewer's camera carried by the ring's transform onto the far anchor, so the far place shifts
// with the right perspective as the viewer moves and the ring reads as a hole in the world, not a picture.
//
// Cost is bounded: the far place is drawn into one small render target (`size` px square), only on frames where the
// ring is open and its disc is in view (the disc's own draw asks for it: a closed or culled ring asks nothing), only
// for the part of the screen the ring covers (the viewer's projection narrowed to the ring's rectangle), clipped at the ring's plane
// (an oblique near plane: nothing between the far camera and the far anchor). A cheap tier can take a still: the far
// place is drawn once, as the ring opens, and the disc keeps showing that frame from where it was taken.
//
// The ring's look is data (PortalLook): a flat rim with a rule and marks round it, a band outside the rim where the
// world it cuts frays to a lattice, and the seam it leaves in the air once it has closed. Opening, holding and closing
// are one value, set(k): 0 closed, 1 open (a line draws, then widens into the ring); the caller drives it on its clock.
// Conventions: the ring faces +Z in its own space (the viewer looks at it from +Z); the far anchor's matrix places that
// same face in the far place, and what lies on its -Z side is seen. The ring's root must not be scaled.

export interface PortalLook {
  /** the rim: its colour, width (m), a thin rule round it (colour, width as a fraction of the rim), and `marks` small
   *  squares of `markSize` m round its outside (none: 0), turning slowly (`spin` turns a second) */
  rim: { color: string; width: number; rule?: string; ruleWidth?: number; marks?: number; markSize?: number; markColor?: string; spin?: number };
  /** the disc seen from behind */
  back: string;
  /** where the ring cuts the world: a band `width` m wide outside the rim in which the world frays to a lattice of
   *  `cell` m squares, in `color`; `chips`: the share of cells still filled near the rim (bits of the cut matter) */
  edge?: { color: string; width: number; cell: number; chips?: number; chip?: string };
  /** the seam it leaves once closed (while scarred): a lattice slit `length` m tall, `width` m wide, cells of `cell` m,
   *  with a thin core line of `core` colour */
  seam?: { color: string; length: number; width: number; cell: number; core?: string };
  /** how much the far place is dimmed toward the rim (0 none … 1) */
  vignette?: number;
}

export interface PortalOpts {
  /** the hole's radius (m) */
  radius: number;
  look: PortalLook;
  /** the other place: a scene, and the world matrix of the anchor in it that the ring's centre maps onto */
  far: { scene: T.Scene; at: T.Matrix4 };
  /** only draws through this camera feed the far place (another camera's draw, e.g. a probe's, asks nothing) */
  camera?: T.Camera;
  /** the render target's side (px): the far place is drawn at this size whatever the screen's */
  size?: number;
  /** a still: the far place drawn once as the ring opens, then kept */
  still?: boolean;
}

export interface PortalStats {
  /** far-place draws so far (the test counts them), and the last one's draw calls, triangles and CPU ms */
  renders: number; calls: number; triangles: number; ms: number;
  /** the render target's size (px) */
  size: [number, number];
  /** the screen rectangle the last far draw covered (NDC, x0 y0 x1 y1) */
  rect: [number, number, number, number];
}

const DISC_VERT = /* glsl */`
varying vec3 vWorld; varying vec2 vLocal;
void main() { vLocal = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const DISC_FRAG = /* glsl */`
uniform sampler2D uTex; uniform mat4 uTexMat; uniform float uR, uVig, uOn; uniform vec3 uBack;
varying vec3 vWorld; varying vec2 vLocal;
void main() {
  vec4 c = uTexMat * vec4(vWorld, 1.);
  vec2 uv = c.xy / c.w * .5 + .5;
  vec3 col = texture2D(uTex, clamp(uv, 0., 1.)).rgb;
  float r = length(vLocal) / uR;
  col *= 1. - uVig * smoothstep(.55, 1., r);
  gl_FragColor = vec4(mix(uBack, col, uOn), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const LOCAL_VERT = /* glsl */`
varying vec2 vLocal;
void main() { vLocal = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const HASH = /* glsl */`
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`;
// the edge: lattice squares round the rim, fewer the further out; some cells near the rim still filled (chips)
const EDGE_FRAG = /* glsl */`
uniform vec3 uCol, uChip; uniform float uIn, uW, uCell, uChips, uT, uK;
varying vec2 vLocal;
${HASH}
void main() {
  float d = clamp((length(vLocal) - uIn) / uW, 0., 1.);
  vec2 g = vLocal / uCell, id = floor(g), f = abs(fract(g) - .5);
  float n = hash(id), m = hash(id + 7.1);
  float alive = step(d, n * (.75 + .25 * sin(uT * (.6 + m) + n * 6.2831)));
  float line = smoothstep(.36, .47, max(f.x, f.y));
  float chip = step(1. - uChips * (1. - d) * (1. - d), m) * step(max(f.x, f.y), .4);
  float a = alive * max(line * .85, chip) * (1. - d * d) * uK;
  if (a < .01) discard;
  gl_FragColor = vec4(mix(uCol, uChip, chip), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
// the seam: a slit of lattice in the air, widest at its middle, its cells winking out and back
const SEAM_FRAG = /* glsl */`
uniform vec3 uCol, uCore; uniform float uW, uL, uCell, uT, uK;
varying vec2 vLocal;
${HASH}
void main() {
  float y = vLocal.y / (uL * .5), hw = uW * .5 * (1. - y * y);
  float x = abs(vLocal.x) / max(hw, 1e-3);
  vec2 g = vLocal / uCell, id = floor(g), f = abs(fract(g) - .5);
  float n = hash(id), m = hash(id + 3.7);
  float alive = step(x, .25 + .75 * n) * step(.18, fract(n * 7. + uT * (.15 + .35 * m)));
  float line = smoothstep(.27, .42, max(f.x, f.y)), fill = step(.78, m) * step(x, .75) * .6;
  float core = smoothstep(.035, 0., abs(vLocal.x)) * (1. - y * y);
  float a = max(alive * max(line, fill) * (1. - x * .6), core * .9) * uK;
  if (a < .01 || x > 1.) discard;
  gl_FragColor = vec4(mix(uCol, uCore, core), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function buildPortal(o: PortalOpts) {
  const L = o.look, R = o.radius, RW = L.rim.width, EW = L.edge?.width ?? 0, size = o.size ?? 512;
  const root = new T.Group(); root.name = 'portal';
  const shape = new T.Group(); root.add(shape);   // what opens: squashed from a line into the ring
  const rt = new T.WebGLRenderTarget(size, size, { type: T.UnsignedByteType, depthBuffer: true });
  rt.texture.name = 'portal-far'; rt.texture.generateMipmaps = false; rt.texture.minFilter = rt.texture.magFilter = T.LinearFilter;
  const texMat = new T.Matrix4();
  const discMat = new T.ShaderMaterial({ vertexShader: DISC_VERT, fragmentShader: DISC_FRAG, side: T.FrontSide,
    uniforms: { uTex: { value: rt.texture }, uTexMat: { value: texMat }, uR: { value: R }, uVig: { value: L.vignette ?? .25 }, uOn: { value: 0 }, uBack: { value: new T.Color(L.back) } } });
  const disc = new T.Mesh(new T.CircleGeometry(R, 72), discMat); disc.name = 'portal-disc'; shape.add(disc);
  const back = new T.Mesh(new T.CircleGeometry(R, 72), new T.MeshBasicMaterial({ color: L.back, side: T.BackSide })); back.name = 'portal-back'; shape.add(back);
  // the rim, its rule and its marks
  const rimMat = new T.MeshBasicMaterial({ color: L.rim.color, side: T.DoubleSide });
  const rim = new T.Mesh(new T.RingGeometry(R, R + RW, 96, 1), rimMat); shape.add(rim);
  if (L.rim.rule) {
    const w = RW * (L.rim.ruleWidth ?? .12), at = R + RW * .5;
    const rule = new T.Mesh(new T.RingGeometry(at - w / 2, at + w / 2, 96, 1), new T.MeshBasicMaterial({ color: L.rim.rule, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    rule.position.z = .004; shape.add(rule);
    const ruleB = rule.clone(); ruleB.position.z = -.004; shape.add(ruleB);
  }
  const marks = new T.Group(); shape.add(marks);
  const nMarks = L.rim.marks ?? 0, ms = L.rim.markSize ?? RW * .6;
  if (nMarks) {
    const im = new T.InstancedMesh(new T.PlaneGeometry(ms, ms), new T.MeshBasicMaterial({ color: L.rim.markColor ?? L.rim.color, side: T.DoubleSide }), nMarks);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), z = new T.Vector3(0, 0, 1), s1 = new T.Vector3(1, 1, 1), p = new T.Vector3();
    for (let i = 0; i < nMarks; i++) { const a = i / nMarks * Math.PI * 2; p.set(Math.cos(a), Math.sin(a), 0).multiplyScalar(R + RW + ms * 1.1); q.setFromAxisAngle(z, a); im.setMatrixAt(i, m4.compose(p, q, s1)); }
    marks.add(im);
  }
  // the edge: the world it cuts, fraying to lattice
  const edgeMat = L.edge ? new T.ShaderMaterial({ vertexShader: LOCAL_VERT, fragmentShader: EDGE_FRAG, transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uCol: { value: new T.Color(L.edge.color) }, uChip: { value: new T.Color(L.edge.chip ?? L.edge.color) }, uIn: { value: R + RW }, uW: { value: EW }, uCell: { value: L.edge.cell }, uChips: { value: L.edge.chips ?? .3 }, uT: { value: 0 }, uK: { value: 0 } } }) : null;
  if (edgeMat) { const e = new T.Mesh(new T.RingGeometry(R + RW, R + RW + EW, 96, 4), edgeMat); e.renderOrder = 2; shape.add(e); }
  // the seam, once closed
  const seamMat = L.seam ? new T.ShaderMaterial({ vertexShader: LOCAL_VERT, fragmentShader: SEAM_FRAG, transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uCol: { value: new T.Color(L.seam.color) }, uCore: { value: new T.Color(L.seam.core ?? L.seam.color) }, uW: { value: L.seam.width }, uL: { value: L.seam.length }, uCell: { value: L.seam.cell }, uT: { value: 0 }, uK: { value: 0 } } }) : null;
  const seam = seamMat && L.seam ? new T.Mesh(new T.PlaneGeometry(L.seam.width, L.seam.length, 1, 1), seamMat) : null;
  if (seam) { seam.name = 'portal-seam'; seam.visible = false; seam.renderOrder = 2; root.add(seam); }

  // the far camera: the viewer's camera carried through the ring
  const farCam = new T.PerspectiveCamera(), M = new T.Matrix4(), inv = new T.Matrix4(), narrow = new T.Matrix4();
  const stats: PortalStats = { renders: 0, calls: 0, triangles: 0, ms: 0, size: [size, size], rect: [-1, -1, 1, 1] };
  let k = 0, scarred = false, scarK = 0, t = 0, dirty = true, held = false;
  const corner = new T.Vector3(), plane = new T.Plane(), nrm = new T.Vector3(), org = new T.Vector3(), cp = new T.Vector4(), q4 = new T.Vector4(), camPos = new T.Vector3();
  const farMatrix = (out: T.Matrix4) => { root.updateMatrixWorld(); return out.multiplyMatrices(o.far.at, inv.copy(root.matrixWorld).invert()); };
  /** the viewer is in front of the ring (on its +Z side) */
  const inFront = (cam: T.Camera) => { root.updateMatrixWorld(); camPos.setFromMatrixPosition(cam.matrixWorld); return camPos.applyMatrix4(inv.copy(root.matrixWorld).invert()).z > .01; };
  /** set the far camera for `cam`; `rect`: draw only the ring's part of the screen (else the whole view) */
  const aim = (cam: T.PerspectiveCamera, rect: boolean) => {
    farMatrix(M);
    farCam.copy(cam, false); farCam.matrixAutoUpdate = false; farCam.matrixWorldAutoUpdate = false; farCam.matrixWorldNeedsUpdate = false;
    farCam.matrixWorld.multiplyMatrices(M, cam.matrixWorld); farCam.matrixWorld.decompose(farCam.position, farCam.quaternion, farCam.scale); farCam.matrix.copy(farCam.matrixWorld);
    farCam.matrixWorldInverse.copy(farCam.matrixWorld).invert();
    // the ring's square on the screen (its full extent: the hole at its widest, whatever k)
    let x0 = -1, y0 = -1, x1 = 1, y1 = 1;
    if (rect) {
      const E = R + RW * .5; let behind = false; x0 = y0 = 1e9; x1 = y1 = -1e9;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        corner.set(sx * E, sy * E, 0).applyMatrix4(root.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        if (corner.z > -cam.near) { behind = true; break; }
        corner.applyMatrix4(cam.projectionMatrix); x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y);
      }
      if (behind) { x0 = y0 = -1; x1 = y1 = 1; }
      x0 = Math.max(-1, x0); y0 = Math.max(-1, y0); x1 = Math.min(1, x1); y1 = Math.min(1, y1);
      if (x1 - x0 < 1e-3 || y1 - y0 < 1e-3) return false;
    }
    stats.rect = [+x0.toFixed(3), +y0.toFixed(3), +x1.toFixed(3), +y1.toFixed(3)];
    // the viewer's own projection (whatever made it: its fields need not describe it), narrowed to that rectangle
    farCam.projectionMatrix.copy(cam.projectionMatrix);
    if (rect) farCam.projectionMatrix.premultiply(narrow.set(2 / (x1 - x0), 0, 0, -(x1 + x0) / (x1 - x0), 0, 2 / (y1 - y0), 0, -(y1 + y0) / (y1 - y0), 0, 0, 1, 0, 0, 0, 0, 1));
    // the oblique near plane: the ring's plane in the far place, keeping what lies beyond it (its -Z side)
    nrm.set(0, 0, -1).transformDirection(o.far.at); org.setFromMatrixPosition(o.far.at);
    plane.setFromNormalAndCoplanarPoint(nrm, org).applyMatrix4(farCam.matrixWorldInverse);
    cp.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = farCam.projectionMatrix.elements;
    q4.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cp.multiplyScalar(2 / cp.dot(q4));
    e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w;
    farCam.projectionMatrixInverse.copy(farCam.projectionMatrix).invert();
    return true;
  };
  const draw = (r: T.WebGLRenderer, target: T.WebGLRenderTarget | null) => {
    const prevT = r.getRenderTarget(), xr = r.xr.enabled, sh = r.shadowMap.autoUpdate, ar = r.info.autoReset;
    r.xr.enabled = false; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
    const c0 = r.info.render.calls, t0 = r.info.render.triangles, m0 = performance.now();
    r.setRenderTarget(target); r.clear(); r.render(o.far.scene, farCam);
    stats.calls = r.info.render.calls - c0; stats.triangles = r.info.render.triangles - t0; stats.ms = +(performance.now() - m0).toFixed(2);
    r.setRenderTarget(prevT); r.xr.enabled = xr; r.shadowMap.autoUpdate = sh; r.info.autoReset = ar;
  };
  const renderFar = (r: T.WebGLRenderer, cam: T.PerspectiveCamera) => {
    if (!aim(cam, true)) return;
    draw(r, rt); stats.renders++;
    texMat.multiplyMatrices(farCam.projectionMatrix, farCam.matrixWorldInverse).multiply(M);
  };
  disc.onBeforeRender = (r, _s, cam) => {
    if (o.camera && cam !== o.camera) return;
    if (!dirty || k <= 0) return; dirty = false;
    if (o.still && held) return;
    if (!(cam as T.PerspectiveCamera).isPerspectiveCamera || !inFront(cam)) return;
    renderFar(r, cam as T.PerspectiveCamera);
    if (o.still) held = true;
  };

  const apply = () => {
    const a = ss(0, .3, k), b = ss(.3, 1, k);
    shape.visible = k > 0; shape.scale.set(Math.max(.02, b), Math.max(1e-3, a), 1);
    discMat.uniforms.uOn.value = b;
    if (edgeMat) edgeMat.uniforms.uK.value = b;
    if (seam) seam.visible = scarred && scarK > 0;
  };
  apply();
  return {
    root, farCamera: farCam, stats, renderTarget: rt,
    get k() { return k; },
    /** open (1) … closed (0); a still is taken again the next time the ring opens from closed */
    set(v: number) { const was = k; k = Math.min(1, Math.max(0, v)); if (was <= 0 && k > 0) held = false; apply(); },
    /** leave the seam in the air (shown while the ring is closed) */
    scar(on: boolean) { scarred = on; if (!on) scarK = 0; apply(); },
    get scarred() { return scarred; },
    /** the ring's clock: the marks turn, the lattice frays, the seam settles in; and the next frame may draw the far place */
    tick(dt: number) {
      t += dt; dirty = true;
      marks.rotation.z += dt * (L.rim.spin ?? .02) * Math.PI * 2;
      if (edgeMat) edgeMat.uniforms.uT.value = t;
      if (seamMat) { seamMat.uniforms.uT.value = t; scarK = scarred && k <= 0 ? Math.min(1, scarK + dt / .8) : scarred ? 0 : scarK; seamMat.uniforms.uK.value = scarK; }
      apply();
    },
    /** a point of the near world carried to the far place (a thing that steps through the ring) */
    toFar(p: T.Vector3, out = new T.Vector3()) { return out.copy(p).applyMatrix4(farMatrix(M)); },
    /** the matrix carrying the near world to the far place */
    toFarMatrix(out = new T.Matrix4()) { return farMatrix(out); },
    /** (tests) the hole as drawn against the far place drawn straight: renders the disc alone from `cam` into a w x h
     *  target (the far place drawn into the ring's target first, as a frame would; the look's dimming toward the rim
     *  left out), then the far place through the same far camera over the whole view, and compares the pixels the disc
     *  covers (channel 0-255): each pixel, and the means of `block` x `block` squares wholly inside the disc (what is left
     *  once the two samplings' aliasing of hairline detail is averaged out) */
    probe(r: T.WebGLRenderer, cam: T.PerspectiveCamera, w: number, h: number, tol = 24, block = 4, keep?: (a: Uint8Array, b: Uint8Array) => void) {
      const A = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType }), B = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType });
      const was = k; k = 1; apply(); root.updateMatrixWorld(true);
      const prevT = r.getRenderTarget(), cc = new T.Color(), ca = r.getClearAlpha(); r.getClearColor(cc);
      renderFar(r, cam);
      const only = new T.Scene(), m = new T.Mesh(disc.geometry, discMat); m.matrixAutoUpdate = false; m.matrixWorld.copy(disc.matrixWorld); m.matrixWorldAutoUpdate = false; only.add(m);
      const vig = discMat.uniforms.uVig.value; discMat.uniforms.uVig.value = 0;
      r.setClearColor(0x000000, 0); r.setRenderTarget(A); r.clear(); r.render(only, cam);
      discMat.uniforms.uVig.value = vig;
      aim(cam, false); draw(r, B);
      r.setRenderTarget(prevT); r.setClearColor(cc, ca);
      const a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4);
      r.readRenderTargetPixels(A, 0, 0, w, h, a); r.readRenderTargetPixels(B, 0, 0, w, h, b); keep?.(a, b);
      let n = 0, sum = 0, ok = 0; const errs: number[] = [];
      for (let i = 0; i < w * h; i++) { if (a[i * 4 + 3] < 250) continue; n++; const d = Math.max(Math.abs(a[i * 4] - b[i * 4]), Math.abs(a[i * 4 + 1] - b[i * 4 + 1]), Math.abs(a[i * 4 + 2] - b[i * 4 + 2])); sum += d; if (d <= tol) ok++; errs.push(d); }
      errs.sort((x, y) => x - y);
      // block means
      let bn = 0, bok = 0, bsum = 0; const bErrs: number[] = [];
      for (let by = 0; by + block <= h; by += block) for (let bx = 0; bx + block <= w; bx += block) {
        let full = true; const ma = [0, 0, 0], mb = [0, 0, 0];
        for (let y = by; y < by + block && full; y++) for (let x = bx; x < bx + block; x++) { const i = (y * w + x) * 4; if (a[i + 3] < 250) { full = false; break; } for (let c = 0; c < 3; c++) { ma[c] += a[i + c]; mb[c] += b[i + c]; } }
        if (!full) continue;
        const d = Math.max(...[0, 1, 2].map(c => Math.abs(ma[c] - mb[c]) / (block * block))); bn++; bsum += d; if (d <= tol) bok++; bErrs.push(d);
      }
      bErrs.sort((x, y) => x - y);
      A.dispose(); B.dispose(); k = was; apply();
      return { pixels: n, cover: +(n / (w * h)).toFixed(3), meanErr: n ? +(sum / n).toFixed(2) : -1, p95: n ? errs[Math.floor(n * .95)] : -1, within: n ? +(ok / n).toFixed(3) : 0,
        blocks: bn, blockMeanErr: bn ? +(bsum / bn).toFixed(2) : -1, blockP95: bn ? +bErrs[Math.floor(bn * .95)].toFixed(1) : -1, blockWithin: bn ? +(bok / bn).toFixed(3) : 0, tol, rect: stats.rect };
    },
    dispose() { rt.dispose(); root.traverse(c => { const m = c as T.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as T.Material).dispose(); } }); },
  };
}
export type Portal = ReturnType<typeof buildPortal>;
