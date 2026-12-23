// (task HA1, 23 Dec) No longer used: the arrival is kit/mote-river.ts, kit/ground-ripple.ts and his own `gather` (film/cast.ts, board 5).
import * as T from 'three';

// (task FL1, board 5) The town's light gathering into a new mind: light lifts off the water, out of the trees and the
// buildings and out of the people's own breath, pours to one point above the pool, and from there builds him: feet, legs,
// a chest; the ring in the chest lights; the head and the crown last. One draw of points (the light) and one of a soft band
// (where he is being built); his own materials are cut by a rising plane until he is whole. Game-agnostic: the game gives the
// body (an Object3D with meshes), where the light comes from and the point it gathers to.

export interface GatherOpts {
  /** the body to build (its meshes are cut by a rising plane), and the named meshes shown only when the build passes them */
  body: T.Object3D; late?: { name: string; at: number }[];
  /** where the light comes from: groups of points, each with when it lifts (s after start) */
  from: { pts: T.Vector3[]; lift: number }[];
  /** the point it gathers to (above the pool) */
  gather: T.Vector3;
  /** seconds: lifting and pouring (from 0), gathering (a ball of light), building (feet to crown), its end */
  pour: number; build: number; done: number;
  /** how many points of light; (FL2) in how many streams */
  n?: number; streams?: number; color?: string; core?: string;
}

const VERT = /* glsl */`
  attribute vec3 aFrom, aTo; attribute vec4 aTime; attribute vec2 aStream; // lift, arrive at the gather point, leave it, land on him
  uniform float uT, uSize, uPx, uCap; uniform vec3 uG;
  varying float vA, vHot;
  vec3 bez(vec3 a, vec3 b, vec3 c, float s){ return mix(mix(a, b, s), mix(b, c, s), s); }
  void main(){
    float t = uT; vec3 p; float a = 0.; vHot = 0.;
    float lift = aTime.x, arrive = aTime.y, leave = aTime.z, land = aTime.w;
    if (t < lift) { p = aFrom; a = 0.; }
    else if (t < arrive) {
      float s = (t - lift) / (arrive - lift); s = s * s * (3. - 2. * s);
      vec3 mid = mix(aFrom, uG, .5); mid.y = max(aFrom.y, uG.y) + .8 + aStream.x * 2.4; mid.xz += vec2(cos(aStream.y), sin(aStream.y)) * aStream.x * 1.2;
      p = bez(aFrom + vec3(0., .25 * smoothstep(0., .15, s), 0.), mid, uG, s);
      a = smoothstep(0., .08, s) * .9;
    } else if (t < leave) {
      // held in the gathering: a slow swirl round the point
      float s = t - arrive, r = .3 + .55 * fract(aTime.y * 13.1);   // (FL2 third pass: wider, less piled into one hot core)
      float an = s * (2.2 + fract(aTime.z * 3.7) * 2.) + aTime.y * 40.;
      p = uG + vec3(cos(an) * r, sin(an * .7) * r * .6, sin(an) * r);
      a = 1.; vHot = 1.;
    } else if (t < land) {
      float s = (t - leave) / (land - leave); s = s * s;
      p = mix(uG, aTo, s); a = 1.; vHot = 1. - s * .5;
    } else { p = aTo; a = max(0., 1. - (t - land) / .5); vHot = .3; }
    vA = a;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    // (FL2) capped: points passing close to the lens were 80 px discs (overdraw in the build shot), and read as blobs, not light
    gl_PointSize = min(uSize * uPx / max(.5, -mv.z) * (.95 + vHot * .35), uCap);
    gl_Position = projectionMatrix * mv;
  }`;
const FRAG = /* glsl */`
  uniform vec3 uCol, uCore; uniform float uGain; varying float vA, vHot;
  void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (r > .5) discard;
    float k = smoothstep(.5, 0., r); k *= k; gl_FragColor = vec4(mix(uCol, uCore, vHot) * k * vA * uGain * (1. - .45 * vHot), 1.); }`;

export function buildGathering(scene: T.Object3D, o: GatherOpts) {
  const root = new T.Group(); root.name = 'film-gathering'; scene.add(root);
  const n = o.n ?? 2600, G = o.gather.clone();
  // where on him each point lands: points sampled on his meshes (their rest pose, in the world)
  o.body.updateMatrixWorld(true);
  const surf: T.Vector3[] = []; let lo = 1e9, hi = -1e9;
  o.body.traverse(x => { const m = x as T.Mesh; if (!m.isMesh || !m.geometry?.attributes.position) return; const pa = m.geometry.attributes.position as T.BufferAttribute;
    const step = Math.max(1, Math.floor(pa.count / 900)); for (let i = 0; i < pa.count; i += step) { const v = new T.Vector3().fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); surf.push(v); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); } });
  const foot = lo, top = hi;
  const sources = o.from.filter(g => g.pts.length);
  const aFrom = new Float32Array(n * 3), aTo = new Float32Array(n * 3), aTime = new Float32Array(n * 4), aStream = new Float32Array(n * 2);
  // streams: each source point sends a thin line of light along one arc; its points leave one after another
  type Stream = { f: T.Vector3; lift: number; arc: number; turn: number; dur: number };
  const streams: Stream[] = [];
  for (const g of sources) for (const f of g.pts) streams.push({ f, lift: g.lift + Math.random() * o.pour * .35, arc: Math.random(), turn: Math.random() * 6.28, dur: o.pour * (.35 + Math.random() * .3) });
  // fewer, fuller streams read as lines rather than a snow of points (FL1 at 140: "sparse motes"): (FL2) keep `streams` (about
  // 60), every source kept, and each stream's points leave evenly one after another, close enough to touch: a thread of light
  const keep = o.streams ?? 60;
  while (streams.length > keep) { const i = Math.floor(Math.random() * streams.length); const src = sources.find(g => g.pts.includes(streams[i].f)); if (src && streams.filter(x => src.pts.includes(x.f)).length <= 3) continue; streams.splice(i, 1); }
  const per = Math.ceil(n / streams.length);
  for (let i = 0; i < n; i++) {
    const si = i % streams.length, st = streams[si], f = st.f, k = Math.floor(i / streams.length) / per;
    const jitter = .03; aFrom.set([f.x + (Math.random() - .5) * jitter, f.y + (Math.random() - .5) * jitter, f.z + (Math.random() - .5) * jitter], i * 3);
    aStream.set([st.arc + (Math.random() - .5) * .015, st.turn], i * 2);
    const s = surf.length ? surf[Math.floor(Math.random() * surf.length)] : G; aTo.set([s.x, s.y, s.z], i * 3);
    const h = surf.length ? (s.y - foot) / Math.max(.1, top - foot) : .5;   // feet first, the crown last
    const lift = st.lift + k * st.dur, arrive = lift + o.pour * .4;
    const leave = Math.max(arrive + .2, o.build + h * (o.done - o.build - .6) + Math.random() * .25), land = leave + .45 + Math.random() * .2;
    aTime.set([lift, arrive, leave, land], i * 4);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aFrom', new T.BufferAttribute(aFrom, 3)); geo.setAttribute('aTo', new T.BufferAttribute(aTo, 3)); geo.setAttribute('aTime', new T.BufferAttribute(aTime, 4)); geo.setAttribute('aStream', new T.BufferAttribute(aStream, 2));
  const U = { uT: { value: -1 }, uSize: { value: .075 }, uPx: { value: 400 }, uCap: { value: 28 }, uGain: { value: 1 }, uG: { value: G }, uCol: { value: new T.Color(o.color ?? '#9ff0ff').multiplyScalar(1.05) }, uCore: { value: new T.Color(o.core ?? '#fff6dc').multiplyScalar(.7) } };
  const pts = new T.Points(geo, new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
  pts.frustumCulled = false; pts.renderOrder = 12; root.add(pts);
  // the gathering: a ball of soft light at the point, swelling while it fills, spent as he is built
  const ballTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,248,230,.5)'); g.addColorStop(1, 'rgba(255,248,230,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const ball = new T.Sprite(new T.SpriteMaterial({ map: ballTex, color: new T.Color('#fff4dc').multiplyScalar(2), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: 0 }));
  ball.position.copy(G); ball.renderOrder = 13; root.add(ball);
  // where he is being built: a thin bright band round him at the cut
  const band = new T.Mesh(new T.CylinderGeometry(.34, .34, .05, 32, 1, true), new T.MeshBasicMaterial({ color: new T.Color('#c8fbff').multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, toneMapped: false }));
  band.renderOrder = 13; root.add(band);
  // the cut: his materials are clipped above a rising plane until he is whole (then the plane goes far above him)
  const plane = new T.Plane(new T.Vector3(0, -1, 0), foot - .01);
  // (every call: the game may swap his materials for copies of its own, and a copied material carries a copy of the plane)
  const clipAll = () => o.body.traverse(x => { const m = x as T.Mesh; if (!m.isMesh) return; for (const mt of Array.isArray(m.material) ? m.material : [m.material]) if (mt.clippingPlanes?.[0] !== plane) { mt.clippingPlanes = [plane]; mt.needsUpdate = true; } });
  clipAll();
  const late = (o.late ?? []).map(l => ({ ...l, obj: o.body.getObjectByName(l.name) }));
  const bodyAt = new T.Vector3();
  const api = {
    root, foot, top,
    /** seconds since the gathering began */
    set(t: number, camera?: T.PerspectiveCamera, pxHeight?: number) {
      U.uT.value = t; if (camera && pxHeight) { U.uPx.value = pxHeight / (2 * Math.tan(camera.fov * Math.PI / 360)); U.uCap.value = pxHeight * .05; }
      // (FL2 second pass) the points and the ball are drawn past the tone curve: where thousands meet on him they summed to a
      // white frame. Their gain falls while they are held and while they land, so his outline, then body, then face read
      // through them; the brightest moment is the swirl's first second, short
      const held = Math.min(1, Math.max(0, (t - o.pour * .55) / .8)), landing = Math.min(1, Math.max(0, (t - o.build) / .6));
      U.uGain.value = Math.max(.12, 1 - .82 * held - .05 * landing);
      const filling = Math.min(1, Math.max(0, (t - o.pour * .35) / (o.build - o.pour * .35))), spent = Math.min(1, Math.max(0, (t - o.build) / (o.done - o.build)));
      // (FL2) softer and spent sooner: full and bright it bloomed into a white disc that hid him forming (the build and the up shot)
      (ball.material as T.SpriteMaterial).opacity = Math.min(1, filling * 1.3) * .3 * Math.max(0, 1 - spent * 2.2);
      ball.scale.setScalar(.25 + filling * .9 * (1 - spent * .7) + Math.sin(t * 9) * .03);
      // he is built feet first, a little behind the light that lands on him
      const k = Math.min(1, Math.max(0, (t - o.build - .45) / (o.done - o.build - .6)));
      const y = foot + (top - foot + .02) * k;
      plane.constant = k >= 1 ? 1e4 : y;
      clipAll();
      o.body.getWorldPosition(bodyAt);
      band.position.set(bodyAt.x, y, bodyAt.z); (band.material as T.MeshBasicMaterial).opacity = k > 0 && k < 1 ? .45 : Math.max(0, (band.material as T.MeshBasicMaterial).opacity - .05);
      band.scale.setScalar(.65 + .5 * Math.sin(Math.min(1, k * 1.15) * Math.PI));
      for (const l of late) if (l.obj) l.obj.visible = y >= foot + (top - foot) * l.at;
      root.visible = t < o.done + 1.5;
      return k;
    },
    /** the cut lifted for good (his materials keep a plane far above him: no shader change at the hand-over) */
    release() { plane.constant = 1e4; clipAll(); for (const l of late) if (l.obj) l.obj.visible = true; root.visible = false; },
    dispose() { root.removeFromParent(); geo.dispose(); },
  };
  api.set(-1);
  return api;
}
export type Gathering = ReturnType<typeof buildGathering>;
