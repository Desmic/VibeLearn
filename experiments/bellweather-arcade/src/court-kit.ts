import * as T from 'three';
import { whenTownGateStands } from './city/town-shapes';   // (task TN1)
import { loadKitPieces, placeKit, retire, whenPresent, type KitPieces, type KitPlace } from './kit/kit-pieces';
import type { SayingPlace } from './kit/ladder';
import type { SayingsDress } from './kit/sayings';
import { drawGlyph, drawGlyphRow } from './kit/glyphs';
import { clearSight } from './canopy';
import {
  COURT_KIT_FILE, COURT_KIT_LOOKS, COURT_KIT_PLACES, COURT_KIT_SPANS, COURT_KIT_RETIRE, BELL_FRAME_NAME, BELL_FRAME_RETIRE, BELL_FRAME_PLACES,
  COURT_SIGN_LOOK, COURT_SIGN_POSTED, COURT_SIGN_HOLD, COURT_KIT_FADE, COURT_KIT_FEET, COURT_KIT_LAMP, COURT_KITES, COURT_BANNER,
  SKYLINE_SPIRES, SKYLINE_TERRACES, SKYLINE_LOOK, SKYLINE_WINDOWS, SKYLINE_WORDS,
} from './worlds/first-words-court-kit';

// The town court in the year-4000 kit (task P1-K; second pass P1-K2): kit pieces placed from data
// (worlds/first-words-court-kit.ts), the old dressing they replace hidden (its collision stays), the signs as panes of
// light, the banners' words in the invented script, and the skyline beyond the outlook rail. Runs only in the new era
// (main.ts: era=0 keeps the old court). P1-K2 adds: a foot (collision) for every free-standing piece; the kit's street
// lights as the world's lamps (dusk halos and pools) that brighten while a line is spoken near them; the lower town rebuilt
// as terraces of a town; kites over it; the spires' words at dusk.

/** the signs: kit/sayings.ts asks for each written place's holder; the holders are kit pieces placed with the rest */
const signPlaces: KitPlace[] = [];
export const COURT_SIGNS: SayingsDress = {
  look: COURT_SIGN_LOOK,
  frame(p: SayingPlace, w: number, h: number) {
    // the pane stands 2 cm behind the writing; its bracket and, on a free-standing sign, its post come with the kit. A
    // sign that hangs from the wall (P1-K2) is the pane alone under a wall arm: a ribbon along its top from its far end to
    // the wall's face (the pane's own bracket would put its mount inside the wall, or a post in the walking line)
    const sx = (w + .08) / 1.2, sy = (h + .08) / .5, back = .02, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    const hold = COURT_SIGN_HOLD[p.id], base: [number, number, number] = [p.at[0] - s * back, p.at[1], p.at[2] - c * back];
    if (hold) {
      signPlaces.push({ piece: 'sign', at: base, yaw: p.yaw, scale: [sx, sy, 1], only: ['kit_signface', 'kit_hardlight'] });
      const nx = Math.sin(hold.wall.yaw), nz = Math.cos(hold.wall.yaw), into = -(c * nx - s * nz), sg = into >= 0 ? 1 : -1, half = .6 * sx;
      const far: [number, number] = [base[0] - sg * c * half, base[2] + sg * s * half];
      const reach = ((hold.wall.at[0] - far[0]) * nx + (hold.wall.at[1] - far[1]) * nz) / -Math.abs(into);
      if (reach > .05) signPlaces.push({ piece: 'sign_arm', at: [far[0], p.at[1] + .25 * sy + .04, far[1]], yaw: p.yaw + (sg > 0 ? Math.PI : 0), scale: [reach, 1, 1] });
    } else {
      signPlaces.push({ piece: 'sign', at: base, yaw: p.yaw, scale: [sx, sy, 1] });
      if (COURT_SIGN_POSTED.includes(p.kind)) {
        const mx = -.78 * sx, top = p.at[1] - .17 * sy;
        signPlaces.push({ piece: 'sign_post', at: [base[0] + c * mx, 0, base[2] - s * mx], yaw: p.yaw, scale: [1, Math.max(.3, top / 2.25), 1] });
      }
    }
    const holder = new T.Group(); holder.name = 'kit-sign-holder'; return holder;
  },
};

export interface CourtKitOpts {
  low: boolean;
  /** the walk's solids: a round foot, an axis-aligned box */
  circle?: (x: number, z: number, r: number) => void;
  box?: (minX: number, maxX: number, minZ: number, maxZ: number) => void;
  /** where lines are being spoken now (world points [x, y, z] of the speakers on screen); read a few times a second */
  speaking?: () => ArrayLike<number>[];
  /** how far the day has gone toward dusk (the mood's lamps: 0 by day … about .85 at dusk) */
  dusk?: () => number;
}

const scale3 = (s: KitPlace['scale']): [number, number, number] => typeof s === 'number' ? [s, s, s] : s ?? [1, 1, 1];

export function buildCourtKit(scene: T.Scene, o: CourtKitOpts) {
  const root = new T.Group(); root.name = 'court-kit'; root.userData.courtKit = true; scene.add(root);
  const report: Record<string, unknown> = {};
  (window as any).__vlCourtKit = report;
  const keep = (p: KitPlace) => !(o.low && p.optional);
  // every free-standing piece claims its floor (P1-K2): a round foot, or a bench's rectangle (a box when it lies square to
  // the axes, else a row of round feet along it). Rails stand on the outlook's plinth, doors and windows in walls.
  const feet = (ps: KitPlace[]) => {
    for (const p of ps) {
      const f = COURT_KIT_FEET[p.piece]; if (!f || !keep(p)) continue; const sc = scale3(p.scale);
      if (f.r) { o.circle?.(p.at[0], p.at[2], f.r * Math.max(sc[0], sc[2])); continue; }
      if (!f.box) continue;
      const L = f.box[0] * sc[0], d = f.box[1] * sc[2], yaw = p.yaw ?? 0, c = Math.cos(yaw), s = Math.sin(yaw);
      if (o.box && (Math.abs(s) < 1e-3 || Math.abs(c) < 1e-3)) { const hx = Math.abs(c) * L / 2 + Math.abs(s) * d / 2, hz = Math.abs(s) * L / 2 + Math.abs(c) * d / 2; o.box(p.at[0] - hx, p.at[0] + hx, p.at[2] - hz, p.at[2] + hz); }
      else { const n = Math.max(2, Math.ceil(L / d)); for (let i = 0; i < n; i++) { const u = -L / 2 + d / 2 + (L - d) * i / (n - 1); o.circle?.(p.at[0] + c * u, p.at[2] - s * u, d / 2); } }
    }
  };
  feet(COURT_KIT_PLACES); feet(signPlaces);
  // the kit's street lights are the world's lamps (P1-K2): a mark at each one's drop of light, so the world's lamp layers
  // (sky-mood's dusk halos, the light pools) find them with the old lanterns' marks from the first frame (main.ts collects
  // the marks when the story's beat changes, before the kit's model has loaded)
  const lamps = COURT_KIT_PLACES.filter(p => p.piece === 'lamp' && !p.only && keep(p)).map(p => {
    const yaw = p.yaw ?? 0, [dx, dy, dz] = COURT_KIT_LAMP.drop;
    const at = new T.Vector3(p.at[0] + Math.cos(yaw) * dx + Math.sin(yaw) * dz, p.at[1] + dy, p.at[2] - Math.sin(yaw) * dx + Math.cos(yaw) * dz);
    const m = new T.Object3D(); m.name = 'kit-lamp-mark'; m.userData.lamp = COURT_KIT_LAMP.color; m.position.copy(at); root.add(m);
    return { place: p, at, level: 1, want: 1, inst: -1 };
  });
  const sky = buildSkyline(o.low); root.add(sky.group);
  let lumen: T.InstancedMesh | null = null, kites: { meshes: T.InstancedMesh[]; base: T.Matrix4[]; line: T.LineSegments } | null = null;
  const ready = loadKitPieces(COURT_KIT_FILE, COURT_KIT_LOOKS, o.low).then((kit: KitPieces) => {
    // posts, frames and benches step aside when they come between the lens and Zip, as the wooden frame and posts did
    for (const m of COURT_KIT_FADE) { const mat = kit.materials.get(m); if (mat) clearSight(mat, 'dither'); }
    const kitePlaces: KitPlace[] = COURT_KITES.map(k => ({ piece: 'kite', at: k.at, yaw: k.yaw, scale: k.scale ?? 1 }));
    const placed = placeKit(root, kit, [...COURT_KIT_PLACES, ...signPlaces, ...kitePlaces], COURT_KIT_SPANS, { low: o.low, looks: COURT_KIT_LOOKS });
    report.draws = placed.userData.draws; report.tris = placed.userData.tris;
    report.retired = retire(scene, COURT_KIT_RETIRE, kit.materials);
    // each lamp's light can brighten on its own (a colour per instance scales its light: kit-pieces.ts)
    placed.traverse(x => { const im = x as T.InstancedMesh; if (im.isInstancedMesh && /^kit:lamp(_lod1)?:kit_lumen$/.test(im.name)) lumen = im; });
    if (lumen) {
      const lm = lumen as T.InstancedMesh, ps = lm.userData.places as KitPlace[], white = new T.Color(1, 1, 1);
      for (let i = 0; i < lm.count; i++) lm.setColorAt(i, white);
      for (const l of lamps) l.inst = ps.indexOf(l.place);
      report.lamps = lamps.map(l => l.level);
    }
    // the kites: their two materials' instances swayed together, and their lines of hard light down to the lower town
    const km: T.InstancedMesh[] = []; placed.traverse(x => { const im = x as T.InstancedMesh; if (im.isInstancedMesh && /^kit:kite(_lod1)?:/.test(im.name)) km.push(im); });
    if (km.length) {
      const base = (km[0].userData.places as KitPlace[]).map(p => new T.Matrix4().compose(new T.Vector3(...p.at), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), p.yaw ?? 0), new T.Vector3(...scale3(p.scale))));
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(COURT_KITES.length * 6), 3));
      const lineMat = new T.LineBasicMaterial({ color: new T.Color(SKYLINE_LOOK.bridge).multiplyScalar(.6), transparent: true, opacity: .5, toneMapped: false }); lineMat.name = 'kit-kite-lines';
      const line = new T.LineSegments(lg, lineMat); line.name = 'kit-kite-lines'; line.frustumCulled = false; line.userData.courtKit = true; root.add(line);
      kites = { meshes: km, base, line }; report.draws = (report.draws as number) + 1;
      tick(0);
    }
    whenPresent(scene, BELL_FRAME_NAME, () => {
      // (task TN1) no feet of their own: story.ts's two larger solids stand round the same posts, and those can be taken away
      const frame = placeKit(root, kit, BELL_FRAME_PLACES, [], { low: o.low, looks: COURT_KIT_LOOKS }); frame.name = 'kit-bell-frame'; whenTownGateStands(() => { frame.visible = false; });
      report.bellFrame = retire(scene, BELL_FRAME_RETIRE, kit.materials); report.draws = (report.draws as number) + frame.userData.draws; report.tris = (report.tris as number) + frame.userData.tris;
    });
    retextureBanners(scene);
    report.skyline = { draws: sky.draws, tris: sky.tris };
    console.info('[kit] court dressed', JSON.stringify(report));
    return report;
  }).catch(e => { console.warn('[kit] court kit unavailable; the old court stays', e); return null; });

  // behaviour, cheap: a lamp brightens while a line is spoken near it; the lower town's windows and the spires' words come
  // up toward dusk; the kites sway. Speech is read a few times a second; the rest eases each frame.
  let t = 0, nextRead = 0; const col = new T.Color(), m4 = new T.Matrix4(), sway = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), end = new T.Vector3();
  function tick(dt: number) {
    t += dt;
    if (lumen) {
      const L = COURT_KIT_LAMP, lm = lumen as T.InstancedMesh;
      if (t >= nextRead) {
        nextRead = t + L.every; const pts = o.speaking?.() ?? [];
        for (const l of lamps) l.want = 1 + (pts.some(p => Math.hypot(p[0] - l.at.x, p[2] - l.at.z) < L.reach) ? L.brighten : 0);
      }
      let dirty = false;
      for (const l of lamps) {
        if (l.inst < 0 || l.want === l.level) continue;
        l.level += (l.want - l.level) * Math.min(1, dt / L.ease); if (Math.abs(l.want - l.level) < 2e-3) l.level = l.want;
        lm.setColorAt(l.inst, col.setScalar(l.level)); dirty = true;
      }
      if (dirty && lm.instanceColor) { lm.instanceColor.needsUpdate = true; report.lamps = lamps.map(l => +l.level.toFixed(3)); }
    }
    sky.dusk(Math.max(0, o.dusk?.() ?? 0), dt);
    if (kites) {
      const pos = kites.line.geometry.attributes.position as T.BufferAttribute;
      kites.base.forEach((b, i) => {
        const k = COURT_KITES[i], ph = i * 2.1;
        e.set(.12 * Math.sin(t * .9 + ph), .25 * Math.sin(t * .37 + ph), .18 * Math.sin(t * .61 + ph)); q.setFromEuler(e);
        sway.compose(v.set(.4 * Math.sin(t * .23 + ph), .35 * Math.sin(t * .5 + ph), 0), q, one); m4.multiplyMatrices(b, sway);
        for (const im of kites!.meshes) if (i < im.count) im.setMatrixAt(i, m4);
        end.set(0, -.68, 0).applyMatrix4(m4); pos.setXYZ(i * 2, end.x, end.y, end.z); pos.setXYZ(i * 2 + 1, k.line[0], k.line[1], k.line[2]);
      });
      for (const im of kites.meshes) im.instanceMatrix.needsUpdate = true;
      pos.needsUpdate = true;
    }
  }
  return { root, ready, tick };
}

/** the banners' cloth: the same field, trim and emblem, the words as rows of the invented script */
function retextureBanners(scene: T.Scene) {
  const re = new RegExp(COURT_BANNER.cloth), seen = new Set<T.Material>();
  scene.traverse(x => {
    const m = x as T.Mesh; if (!m.isMesh || !re.test(m.name)) return;
    const mat = m.material as T.MeshStandardMaterial; if (seen.has(mat) || !mat.map) return; seen.add(mat);
    const src = mat.map.image as HTMLCanvasElement; if (!src?.getContext) return;
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d')!;
    g.drawImage(src, 0, 0);
    // the words sat at 300-370 px of 512: paint them out with the field, then write the script
    g.fillStyle = COURT_BANNER.field; g.fillRect(10, 296, c.width - 20, 84);
    g.strokeStyle = g.fillStyle = COURT_BANNER.ink;
    for (let i = 0; i < COURT_BANNER.rows; i++) drawGlyphRow(g, 22, c.width - 22, 314 + i * 26, 15, COURT_BANNER.seed + i);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; mat.map = t; mat.needsUpdate = true;
  });
}

/** the skyline beyond the outlook rail: far spires with bell flares and lit oval windows; the lower town as painted cards
 *  of terraces; one draw of light for every window of the spires and the town and for the spires' bridges; the spires'
 *  words at dusk (one more draw, only then) */
function buildSkyline(low: boolean) {
  const g = new T.Group(); g.name = 'court-skyline'; g.userData.courtKit = true;
  const L = SKYLINE_LOOK, seg = low ? 6 : 10;
  const body: T.BufferGeometry[] = [], lights: T.BufferGeometry[] = [], words: T.BufferGeometry[] = [];
  const colour = (geo: T.BufferGeometry, top: T.Color, bottom: T.Color, y0: number, y1: number) => {
    const p = geo.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color();
    for (let i = 0; i < p.count; i++) { k.copy(bottom).lerp(top, T.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)); c.set([k.r, k.g, k.b], i * 3); }
    geo.setAttribute('color', new T.BufferAttribute(c, 3)); return geo;
  };
  const lit = new T.Color(L.spire), shade = new T.Color(L.spireShade), win = new T.Color(L.window);
  SKYLINE_SPIRES.forEach(([x, z, H, w], si) => {
    const base = -40, r = w / 2;
    // the profile: a bell flare over the bottom 12% (1.7x), a slender shaft with two swells, a held-note crown, a needle
    const prof: [number, number][] = [[r * 1.7, 0], [r * 1.35, H * .04], [r * 1.08, H * .09], [r, H * .12], [r * .9, H * .4], [r * 1.25, H * .46], [r * .82, H * .52],
      [r * .7, H * .74], [r * 1.05, H * .8], [r * .55, H * .86], [r * .18, H * .93], [.05, H]];
    const geo = new T.LatheGeometry(prof.map(([a, b]) => new T.Vector2(a, b)), seg).translate(x, base, z);
    geo.deleteAttribute('uv'); body.push(colour(geo, lit, shade, base, base + H));
    // oval windows lit gold, facing the court (+z), on the swells
    for (const [hy, n] of [[.46, 3], [.8, 2], [.22, 2]] as const) {
      const rr = prof.find(q => q[1] >= H * hy)?.[0] ?? r;
      for (let i = 0; i < n; i++) {
        const a = (i - (n - 1) / 2) * .5, ww = Math.max(.6, rr * .32), hh = ww * 1.6;
        const q = new T.CircleGeometry(.5, 10).scale(ww, hh, 1).rotateY(a).translate(x + Math.sin(a) * (rr + .05), base + H * hy, z + Math.cos(a) * (rr + .05));
        lights.push(colour(q, win, win, 0, 1));
      }
    }
    // (P1-K2) its word at dusk: a column of glyphs up the shaft's court side, between its two swells (above the cloud sea)
    const toCourt = Math.atan2(-x, -z), y0 = base + H * .54, y1 = base + H * .72, rr = r * .8;
    // (as wide as the shaft and a glyph as tall as it is wide: at 250-330 m a thinner one falls under a pixel)
    const strip = new T.PlaneGeometry(rr * 1.9, y1 - y0).translate(0, (y0 + y1) / 2, rr + .15).rotateY(toCourt).translate(x, 0, z);
    const uv = strip.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (si % 4) / 4 + uv.getX(k) / 4, uv.getY(k) * (y1 - y0) / (rr * 1.9 * 9));
    words.push(strip);
  });
  // ribbon bridges of hard light between neighbouring spires (thin, pale teal at this distance)
  const sp = SKYLINE_SPIRES;
  for (let i = 0; i + 1 < sp.length; i += 2) {
    const [ax, az, ah] = sp[i], [bx, bz, bh] = sp[i + 1], y = -40 + Math.min(ah, bh) * .46;
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(ax, y, az), new T.Vector3((ax + bx) / 2, y - 6, (az + bz) / 2), new T.Vector3(bx, y, bz));
    lights.push(colour(new T.TubeGeometry(curve, 12, .35, 3), new T.Color(L.bridge), new T.Color(L.bridge), 0, 1));
  }
  const bodyMat = new T.MeshLambertMaterial({ vertexColors: true }); bodyMat.name = 'skyline-spires';
  const spires = new T.Mesh(merge(body), bodyMat); spires.name = 'skyline-spires'; g.add(spires);
  // the lower town (P1-K2, part 5): one painted card per terrace (a canvas atlas); their windows lit in the lights' draw
  const TW = 1024, TH = 256, cv = document.createElement('canvas'); cv.width = TW; cv.height = TH * SKYLINE_TERRACES.length; const c = cv.getContext('2d')!;
  const cards: T.BufferGeometry[] = [], winGeo = new T.CircleGeometry(.5, 8);
  SKYLINE_TERRACES.forEach(([x, z, top, w, h], i) => {
    const wins = paintTerrace(c, 0, i * TH, TW, TH, w, h, i);
    const q = new T.PlaneGeometry(w, h).translate(x, top - h / 2, z);
    const uv = q.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + (1 - uv.getY(k))) / SKYLINE_TERRACES.length);
    cards.push(q);
    for (const [u, vv, ww, hh] of wins) lights.push(colour(winGeo.clone().scale(ww, hh, 1).translate(x + (u - .5) * w, top - vv * h, z + .15), win, win, 0, 1));
  });
  const lightMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); lightMat.name = 'skyline-lights';
  lightMat.color.setScalar(SKYLINE_WINDOWS.day);
  const glows = new T.Mesh(merge(lights), lightMat); glows.name = 'skyline-lights'; g.add(glows);
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const cardMat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .5, depthWrite: true }); cardMat.name = 'skyline-terraces';
  const dayTint = new T.Color(1, 1, 1), duskTint = new T.Color(SKYLINE_WINDOWS.duskTint);
  const terraces = new T.Mesh(merge(cards), cardMat); terraces.name = 'skyline-terraces'; g.add(terraces);
  // the spires' words: one draw, hidden by day
  let wordMesh: T.Mesh | null = null, wordTex: T.CanvasTexture | null = null;
  if (!low || SKYLINE_WORDS.low) {
    const wc = document.createElement('canvas'); wc.width = 256; wc.height = 512; const wg = wc.getContext('2d')!;
    wg.strokeStyle = wg.fillStyle = '#ffffff';
    for (let col = 0; col < 4; col++) for (let k = 0; k < 9; k++) drawGlyph(wg, col * 64 + 32, 28 + k * 56.9, 46, 700 + col * 37 + k);
    wordTex = new T.CanvasTexture(wc); wordTex.wrapT = T.RepeatWrapping; wordTex.colorSpace = T.SRGBColorSpace;
    const wm = new T.MeshBasicMaterial({ map: wordTex, color: new T.Color(L.word).multiplyScalar(1.5), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide });
    wm.name = 'skyline-words'; wordMesh = new T.Mesh(merge(words), wm); wordMesh.name = 'skyline-words'; wordMesh.visible = false; g.add(wordMesh);
  }
  const meshes = [spires, glows, terraces, ...(wordMesh ? [wordMesh] : [])];
  for (const m of meshes) { m.userData.courtKit = true; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); }
  const tris = meshes.reduce((a, m) => a + m.geometry.attributes.position.count / 3, 0);
  return {
    group: g, draws: meshes.length, tris: Math.round(tris),
    /** the day toward dusk (0 … ~.85): the windows warm up, the spires' words come in and crawl up */
    dusk(k: number, dt: number) {
      const a = T.MathUtils.clamp(k / .85, 0, 1); lightMat.color.setScalar(SKYLINE_WINDOWS.day + (SKYLINE_WINDOWS.dusk - SKYLINE_WINDOWS.day) * a);
      cardMat.color.copy(dayTint).lerp(duskTint, a);
      if (wordMesh && wordTex) {
        const W = SKYLINE_WORDS, op = W.strength * T.MathUtils.smoothstep(k, W.from, W.to);
        (wordMesh.material as T.MeshBasicMaterial).opacity = op; wordMesh.visible = op > .01;
        if (wordMesh.visible) wordTex.offset.y = (wordTex.offset.y - dt * W.crawl) % 1;
      }
    },
  };
}

/** merge geometries (the attributes every one of them has) into one non-indexed geometry */
function merge(gs: T.BufferGeometry[]) {
  const ni = gs.map(g => g.index ? g.toNonIndexed() : g);
  const keys = Object.keys(ni[0].attributes).filter(k => ni.every(g => g.attributes[k])), out = new T.BufferGeometry();
  for (const k of keys) {
    const n = ni.reduce((a, g) => a + g.attributes[k].array.length, 0), arr = new Float32Array(n); let o = 0;
    for (const g of ni) { arr.set(g.attributes[k].array as Float32Array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new T.BufferAttribute(arr, ni[0].attributes[k].itemSize));
  }
  out.computeBoundingSphere(); return out;
}

/** one card of the lower town (P1-K2, part 5): the terraces of a hillside town, not a stepped monument. Three or four
 *  ledges of saidstone, each a retaining wall with a walk along its top, at their own heights and lengths (none centred on
 *  another and none shrinking to a point, so the outline rises and falls); on each ledge a row of houses of different
 *  widths and heights under roofs whose ribbon bows up and curls at both eaves, one in a few with its rare word (a dome
 *  like a held note, a slim chimney on a bell foot); oval windows (lit gold by the lights' draw: returned in card units
 *  0-1 with their size in m); rooms dug into the walls; ribbon bridges arcing from ledge to ledge. Painted in metres (the
 *  card is w x h m), lit from the morning sun's side (the west, the left), toward the haze the further it is (two values
 *  at this distance, bible rule 7). */
function paintTerrace(c: CanvasRenderingContext2D, x0: number, y0: number, W: number, H: number, w: number, h: number, seed: number) {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const L = SKYLINE_LOOK, haze = new T.Color(L.haze), k = .2 + seed * .07;
  const hz = (hex: string, more = 0) => '#' + new T.Color(hex).lerp(haze, Math.min(.85, Math.max(0, k + more))).getHexString();
  const wins: [number, number, number, number][] = [];
  c.save(); c.translate(x0, y0); c.clearRect(0, 0, W, H); c.scale(W / w, H / h);   // from here: metres, y down from the card's top
  const C = { lit: hz(L.terraceLit), mid: hz(L.terrace), shade: hz(L.terraceShade), ink: hz(L.ink, .1), roof: hz(L.roof), cream: hz(L.cream), glass: hz('#7e5a2e', -.05) };
  // the ledges, back (highest) to front (lowest), each with its own span
  const n = 3 + (r() < .5 ? 1 : 0), ledges: { y: number; a: number; b: number }[] = [];
  for (let i = 0; i < n; i++) {
    const y = h * (.3 + .17 * i + r() * .06), len = w * (.32 + r() * .4), side = (i + seed) % 2 ? r() * .35 : .45 + r() * .5;
    const a = Math.max(0, Math.min(w - len, side * (w - len) + (r() - .5) * w * .1)); ledges.push({ y, a, b: a + len });
  }
  const oval = (x: number, y: number, ww: number, hh: number) => { c.beginPath(); c.ellipse(x, y, ww / 2, hh / 2, 0, 0, Math.PI * 2); c.fill(); };
  const addWindow = (x: number, y: number, ww = .7, hh = 1.1) => { c.fillStyle = C.glass; oval(x, y, ww * 1.3, hh * 1.2); wins.push([x / w, y / h, ww * .75, hh * .75]); };
  ledges.forEach((l, li) => {
    // the retaining wall: its face down to the card's foot, its two ends rounded like a ribbon's, lit from the left
    const R = 1.2; c.fillStyle = C.mid;
    c.beginPath(); c.moveTo(l.a, h); c.lineTo(l.a, l.y + R); c.quadraticCurveTo(l.a, l.y, l.a + R, l.y); c.lineTo(l.b - R, l.y); c.quadraticCurveTo(l.b, l.y, l.b, l.y + R); c.lineTo(l.b, h); c.closePath(); c.fill();
    c.fillStyle = C.lit; c.fillRect(l.a + .5, l.y + .5, 1.1, h - l.y);                          // its lit west end
    c.fillStyle = C.shade; c.fillRect(l.b - 1.1, l.y + .5, 1.1, h - l.y);                       // its east end in shade
    c.fillStyle = C.cream; c.fillRect(l.a + .4, l.y, l.b - l.a - .8, .32);                        // the walk's lip, lit
    c.globalAlpha = .45; c.fillStyle = C.ink; c.fillRect(l.a + .4, l.y + .32, l.b - l.a - .8, .55); c.globalAlpha = 1;   // under the lip
    c.globalAlpha = .18; c.fillStyle = C.shade; for (let y = l.y + 1.6; y < h; y += .9 + r() * .7) c.fillRect(l.a + .3, y, l.b - l.a - .6, .08); c.globalAlpha = 1;   // glyph strata
    for (let x = l.a + 2.5 + r() * 2; x < l.b - 2; x += 4.5 + r() * 5) if (r() < .35) addWindow(x, l.y + 2.2 + r() * 1.5);   // rooms in the hill
    // the houses on the walk
    for (let x = l.a + .8 + r() * 1.5; x < l.b - 3;) {
      const bw = 3 + r() * 4.5, bh = 2.6 + r() * 3.4 + (li === 0 ? 1.5 : 0), top = l.y - bh;
      if (x + bw > l.b - .6) break;
      c.fillStyle = r() < .55 ? C.lit : C.mid; c.fillRect(x, top, bw, bh);
      c.fillStyle = C.shade; c.fillRect(x + bw - .8, top + .2, .8, bh - .2);                    // its east side, in shade
      c.globalAlpha = .4; c.fillStyle = C.ink; c.fillRect(x, top + .2, bw, .35); c.globalAlpha = 1;   // under its eave
      // the roof: a ribbon that bows up and curls at both eaves
      c.strokeStyle = C.roof; c.lineWidth = .32; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - .5, top + .15); c.quadraticCurveTo(x + bw / 2, top - .9 - r() * .6, x + bw + .5, top + .15); c.stroke();
      for (const ex of [x - .5, x + bw + .5]) { c.beginPath(); c.arc(ex, top + .4, .26, -Math.PI / 2, Math.PI * 1.1); c.stroke(); }
      // its rare word, now and then: a dome like a held note, or a slim chimney on a bell foot
      const rare = r();
      if (rare < .18) { c.fillStyle = C.cream; c.beginPath(); c.ellipse(x + bw * .5, top - .7, bw * .28, 1.3, 0, Math.PI, 0); c.fill(); c.fillRect(x + bw * .5 - .08, top - 3.1, .16, 1.2); }
      else if (rare < .3) { const cx = x + bw * .7; c.fillStyle = C.mid; c.beginPath(); c.moveTo(cx - .6, top); c.quadraticCurveTo(cx - .2, top - .4, cx - .2, top - 3.2); c.lineTo(cx + .2, top - 3.2); c.quadraticCurveTo(cx + .2, top - .4, cx + .6, top); c.fill(); }
      const nw = bw > 5.5 ? 2 : 1; for (let k2 = 0; k2 < nw; k2++) if (r() < .6) addWindow(x + bw * (k2 + 1) / (nw + 1) - .2, top + bh * .5);
      x += bw + .6 + r() * 2.6;
    }
  });
  // ribbon bridges from ledge to ledge: a thin band of saidstone, lit along its top, with a faint line of light
  for (let i = 0; i + 1 < ledges.length; i++) {
    const A = ledges[i], B = ledges[i + 1], lo = Math.max(A.a, B.a) + 1.5, hi = Math.min(A.b, B.b) - 1.5;
    const xa = lo < hi ? lo + r() * (hi - lo) : (A.a + A.b) / 2, xb = Math.min(B.b - 1, Math.max(B.a + 1, xa + (r() - .5) * 10));
    c.strokeStyle = C.cream; c.lineWidth = .4; c.beginPath(); c.moveTo(xa, A.y - .1); c.quadraticCurveTo((xa + xb) / 2, (A.y + B.y) / 2 - 2.2, xb, B.y - .1); c.stroke();
    c.strokeStyle = hz(L.bridge, -.1); c.lineWidth = .1; c.globalAlpha = .7; c.beginPath(); c.moveTo(xa, A.y - .32); c.quadraticCurveTo((xa + xb) / 2, (A.y + B.y) / 2 - 2.42, xb, B.y - .32); c.stroke(); c.globalAlpha = 1;
  }
  c.restore();
  return wins;
}
