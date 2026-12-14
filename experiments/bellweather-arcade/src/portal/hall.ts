import * as T from 'three';
import { loadProp } from '../kit/kit';
import { WARDEN_HALL, WARDEN_FIGURE, WARDEN_RING } from '../worlds/first-words-portal';

// The Warden's hall in the Spire (task W1; world bible 5, concept prompt 16): a set seen through his ring from the court,
// in a scene of its own. The shell is authored (authoring/portal/build_warden_hall.py: the wall's square bays, the
// shelves spiralling up it, the red rules in the floor, the oval window); here: its matter (the Blank: flat, ungrained
// white; its shade blue-grey; red rules), the chant printed in every bay, the long straight shadows on the floor, the
// hundreds of jars of warm light on the shelves (the stolen voices, the only warm things in his rooms), the sky in the
// window, the light, and the Warden himself.

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat = false) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d')!);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};
const C = WARDEN_HALL.colors;

/** one square bay of the wall: a recessed square, the chant printed in rows across it */
const bayTexture = () => canvasTex(256, 256, c => {
  c.fillStyle = C.blank; c.fillRect(0, 0, 256, 256);
  c.fillStyle = '#cfd6e0'; c.fillRect(18, 18, 220, 220);
  c.fillStyle = '#a9b3c3'; c.fillRect(18, 18, 220, 14); c.fillRect(18, 18, 10, 220);   // the recess's shade: light from above
  c.fillStyle = C.chant; c.font = '600 17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let r = 0; r < 7; r++) for (let k = 0; k < 3; k++) c.fillText(WARDEN_HALL.chant, 58 + k * 70, 46 + r * 28);
}, true);
/** the floor: the Blank, faint square grid, and long straight shadows (bands along the hall, toward the window) */
const floorTexture = () => canvasTex(1024, 1024, c => {
  c.fillStyle = C.blank; c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = '#d3d9e2'; c.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 1024 / 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  // shadows: the pilasters' long shadows, straight and parallel, a cold blue-grey
  c.fillStyle = 'rgba(112,126,152,.5)';
  for (let i = 0; i < 14; i++) { const x = 40 + i * 72 + (i % 3) * 9; c.fillRect(x, 0, 16 + (i % 2) * 10, 1024); }
}, false);
/** the window's sky: the town far away at dusk, its isles and their lights */
const skyTexture = () => canvasTex(256, 512, c => {
  const S = WARDEN_HALL.sky, g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, S.top); g.addColorStop(.55, S.mid); g.addColorStop(.8, S.low); g.addColorStop(1, S.mid);
  c.fillStyle = g; c.fillRect(0, 0, 256, 512);
  c.fillStyle = S.isles;
  for (const [x, y, w] of [[60, 330, 70], [170, 300, 90], [120, 370, 120], [220, 380, 50]] as const) { c.beginPath(); c.ellipse(x, y, w / 2, w / 7, 0, 0, Math.PI); c.fill(); c.fillRect(x - w / 2.4, y - w / 5, w / 1.2, w / 5); }
  c.fillStyle = S.lights; for (let i = 0; i < 40; i++) { const x = 20 + (i * 53) % 230, y = 280 + (i * 37) % 80; c.fillRect(x, y, 2, 2); }
});

/** the Warden (world bible 4): 2.9 m of the Blank falling like heavy cloth, hovering a hand's width up, slumped, a calm
 *  oval mask with lens-eyes in the hollow of the head round it, red rules straight down him, long hands. One arm can
 *  reach forward (never above the shoulder). Faces +Z. */
export function buildWardenFigure() {
  const F = WARDEN_FIGURE, H = F.height, root = new T.Group(); root.name = 'warden';
  const body = new T.Group(); root.add(body);
  // the red rules: straight lines down his front (the lathe's u = 0 faces +Z)
  const rules = canvasTex(512, 8, c => { c.fillStyle = C.blank; c.fillRect(0, 0, 512, 8); c.fillStyle = C.red;
    for (let i = 0; i < F.rules; i++) { const u = (i - (F.rules - 1) / 2) * .045; const x = ((u + 1) % 1) * 512; c.fillRect(x - 3, 0, 6, 8); } });
  const blank = new T.MeshLambertMaterial({ color: C.blank }), ruled = new T.MeshLambertMaterial({ color: '#ffffff', map: rules });
  const s = H / 2.9;
  const prof = [[0, 0], [.47, 0], [.45, .3], [.37, 1.1], [.33, 1.75], [.31, 2.12], [.2, 2.27], [.07, 2.32]].map(([r, y]) => new T.Vector2(r * s, y * s));
  const cloth = new T.Mesh(new T.LatheGeometry(prof, 28), ruled); body.add(cloth);
  // the head: a hood-like shell, the mask in front, lens-eyes round the mask
  const head = new T.Group(); head.position.set(0, 2.52 * s, .02); head.rotation.x = F.tilt; body.add(head);
  const shell = new T.Mesh(new T.SphereGeometry(.24 * s, 20, 14), blank); shell.scale.set(1, 1.12, 1.05); head.add(shell);
  const hollow = new T.Mesh(new T.SphereGeometry(.2 * s, 18, 12), new T.MeshLambertMaterial({ color: C.shade })); hollow.position.z = .07 * s; hollow.scale.set(1, 1.05, .6); head.add(hollow);
  const mask = new T.Mesh(new T.SphereGeometry(.15 * s, 20, 14), blank); mask.position.z = .17 * s; mask.scale.set(.85, 1.15, .42); head.add(mask);
  const eyes = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshLambertMaterial({ color: C.blank }), F.eyes);
  const iris = new T.InstancedMesh(new T.CircleGeometry(1, 10), new T.MeshBasicMaterial({ color: C.red }), F.eyes);
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), p = new T.Vector3(), fwd = new T.Euler();
  for (let i = 0; i < F.eyes; i++) {
    // a band round the mask, in the hollow: angle round, distance out from the mask's middle
    const a = i / F.eyes * Math.PI * 2 * 3.1, ring = .11 + .07 * ((i * 7) % 5) / 4, r = (.016 + .02 * ((i * 13) % 7) / 6) * s;
    p.set(Math.cos(a) * ring * 1.25 * s, Math.sin(a) * ring * 1.35 * s + .01, .1 * s);
    if (Math.abs(p.x) < .1 * s && Math.abs(p.y) < .15 * s) p.multiplyScalar(1.5);
    eyes.setMatrixAt(i, m4.compose(p, q.identity(), sc.setScalar(r)));
    iris.setMatrixAt(i, m4.compose(p.clone().setZ(p.z + r * 1.01), q.setFromEuler(fwd.set(0, 0, 0)), sc.setScalar(r * .45)));
  }
  head.add(eyes, iris);
  // the ear vanes, folded back along the head and down the back like a swept veil
  for (const side of [-1, 1]) { const v = new T.Mesh(new T.BoxGeometry(.05 * s, .7 * s, .012 * s), blank); v.position.set(side * .13 * s, -.05 * s, -.2 * s); v.rotation.set(-1.15, 0, side * .12); v.translateY(-.25 * s); head.add(v); }
  // the arms: long, the hands folded at the waist; the right one can reach
  const arm = (side: number) => {
    const pivot = new T.Group(); pivot.position.set(side * .3 * s, 2.13 * s, .04); body.add(pivot);
    const up = new T.Mesh(new T.CylinderGeometry(.05 * s, .04 * s, .95 * s, 8), blank); up.position.y = -.47 * s; pivot.add(up);
    const hand = new T.Group(); hand.position.y = -.97 * s; pivot.add(hand);
    for (let f = 0; f < 4; f++) { const g = new T.Mesh(new T.BoxGeometry(.018 * s, .17 * s, .02 * s), blank); g.position.set((f - 1.5) * .024 * s, -.09 * s, 0); hand.add(g); }
    return pivot;
  };
  const left = arm(-1), right = arm(1);
  left.rotation.set(-.35, 0, .25); right.rotation.set(-.35, 0, -.25);   // folded at the waist
  root.traverse(c => { (c as T.Mesh).castShadow = false; });
  let t = 0, reachK = 0;
  return {
    root,
    /** 0: hands folded … 1: the right hand held out forward, at chest height */
    reach(k: number) { reachK = Math.min(1, Math.max(0, k)); right.rotation.set(-.35 - 1.05 * reachK, 0, -.25 + .2 * reachK); },
    get reaching() { return reachK; },
    tick(dt: number) { t += dt; body.position.y = F.hover + Math.sin(t * 1.3) * .025; cloth.scale.set(1 + Math.sin(t * 2.1) * .006, 1, 1 + Math.cos(t * 1.7) * .006); },
  };
}

/** the hall, its scene and where the ring's far side stands in it (the hall's middle at the origin, the window at -Z) */
export function buildWardenHall() {
  const scene = new T.Scene(); scene.name = 'warden-hall';
  scene.background = new T.Color(C.fog); scene.fog = new T.Fog(C.fog, WARDEN_HALL.fog[0], WARDEN_HALL.fog[1]);
  scene.add(new T.HemisphereLight(C.light, C.ground, 1.15));
  const sun = new T.DirectionalLight('#ffffff', 1.05); sun.position.set(-6, 30, 14); scene.add(sun);
  const anchor = new T.Matrix4().makeTranslation(0, WARDEN_RING.up, WARDEN_HALL.anchorZ);
  const warden = buildWardenFigure(); warden.root.visible = false; scene.add(warden.root);
  const jarU = { uT: { value: 0 } };
  let jarMesh: T.InstancedMesh | null = null, tris = 0;
  const ready = Promise.all([loadProp('warden-hall', '/portal/'), fetch('/portal/warden-hall.json').then(r => r.json())]).then(([model, meta]: [T.Object3D, { jars: number[][]; window: { at: number[] } }]) => {
    const blank = new T.MeshLambertMaterial({ color: C.blank, side: T.DoubleSide });
    model.traverse(c => {
      const m = c as T.Mesh; if (!m.isMesh) return;
      const n = m.name.replace(/[._]\d+$/, '');
      if (/^HallWall/.test(n)) m.material = new T.MeshLambertMaterial({ color: '#ffffff', map: bayTexture(), side: T.DoubleSide });
      else if (/^HallFloor/.test(n)) {
        // the floor has no UVs: map it from above, the hall's width to the texture
        const pos = m.geometry.attributes.position, uv = new Float32Array(pos.count * 2), R = 21;
        for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / (2 * R) + .5; uv[i * 2 + 1] = pos.getZ(i) / (2 * R) + .5; }
        m.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
        m.material = new T.MeshLambertMaterial({ color: '#ffffff', map: floorTexture() });
      }
      else if (/^HallRules/.test(n)) m.material = new T.MeshBasicMaterial({ color: C.red });
      else if (/^HallSky/.test(n)) m.material = new T.MeshBasicMaterial({ map: skyTexture(), fog: false, side: T.DoubleSide });
      else m.material = blank;
      tris += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3;
    });
    scene.add(model);
    // the jars: hundreds of small cylinders of warm light along the shelves, each pulsing like a voice with no sound;
    // the one nearest the window brighter than the rest
    const J = WARDEN_HALL.jars, w = new T.Vector3(...(meta.window.at as [number, number, number]));
    const geo = new T.CylinderGeometry(J.size[0], J.size[0], J.size[1], 7, 1); geo.translate(0, J.size[1] / 2, 0);
    const mat = new T.MeshBasicMaterial({ color: '#ffffff' });
    mat.onBeforeCompile = sh => { sh.uniforms.uT = jarU.uT; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nvarying float vPulse;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ph = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453) * 6.2831;\nvPulse = .72 + .28 * sin(uT * (1.4 + fract(ph) * 1.6) + ph);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPulse;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vPulse * 2.4;'); };
    const im = new T.InstancedMesh(geo, mat, meta.jars.length), m4 = new T.Matrix4(), q = new T.Quaternion(), s1 = new T.Vector3(1, 1, 1), p = new T.Vector3(), col = new T.Color();
    let near = 0, nd = 1e9;
    meta.jars.forEach((j, i) => { p.set(j[0], j[1], j[2]); const d = p.distanceTo(w); if (d < nd) { nd = d; near = i; } im.setMatrixAt(i, m4.compose(p, q, s1)); im.setColorAt(i, col.set(J.warm[i % J.warm.length])); });
    const j = meta.jars[near]; im.setMatrixAt(near, m4.compose(p.set(j[0], j[1], j[2]), q, s1.setScalar(J.brightest))); im.setColorAt(near, col.set('#fff3d6').multiplyScalar(1.6));
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.frustumCulled = false; scene.add(im); jarMesh = im;
    tris += meta.jars.length * (geo.index ? geo.index.count / 3 : 0);
  });
  return {
    scene, anchor, warden, ready,
    get triangles() { return Math.round(tris); }, get jars() { return jarMesh?.count ?? 0; },
    tick(dt: number) { jarU.uT.value += dt; warden.tick(dt); },
  };
}
export type WardenHall = ReturnType<typeof buildWardenHall>;
