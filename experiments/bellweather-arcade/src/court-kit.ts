import * as T from 'three';
import { loadKitPieces, placeKit, retire, whenPresent, type KitPieces, type KitPlace } from './kit/kit-pieces';
import type { SayingPlace } from './kit/ladder';
import type { SayingsDress } from './kit/sayings';
import { drawGlyphRow } from './kit/glyphs';
import { clearSight } from './canopy';
import {
  COURT_KIT_FILE, COURT_KIT_LOOKS, COURT_KIT_PLACES, COURT_KIT_SPANS, COURT_KIT_RETIRE, BELL_FRAME_NAME, BELL_FRAME_RETIRE, BELL_FRAME_PLACES,
  COURT_SIGN_LOOK, COURT_SIGN_POSTED, COURT_KIT_FADE, COURT_BANNER, SKYLINE_SPIRES, SKYLINE_TERRACES, SKYLINE_LOOK,
} from './worlds/first-words-court-kit';

// The town court in the year-4000 kit (task P1-K): kit pieces placed from data (worlds/first-words-court-kit.ts), the old
// dressing they replace hidden (its collision stays), the signs as panes of light, the banners' words in the invented
// script, and the skyline beyond the outlook rail. Runs only in the new era (main.ts: era=0 keeps the old court).

/** the signs: kit/sayings.ts asks for each written place's holder; the holders are kit pieces placed with the rest */
const signPlaces: KitPlace[] = [];
export const COURT_SIGNS: SayingsDress = {
  look: COURT_SIGN_LOOK,
  frame(p: SayingPlace, w: number, h: number) {
    // the pane stands 2 cm behind the writing; its bracket and (on a free-standing sign) its post come with the kit
    const sx = (w + .08) / 1.2, sy = (h + .08) / .5, back = .02, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    signPlaces.push({ piece: 'sign', at: [p.at[0] - s * back, p.at[1], p.at[2] - c * back], yaw: p.yaw, scale: [sx, sy, 1] });
    if (COURT_SIGN_POSTED.includes(p.kind)) {
      const mx = -.78 * sx, top = p.at[1] - .17 * sy;
      signPlaces.push({ piece: 'sign_post', at: [p.at[0] + c * mx - s * back, 0, p.at[2] - s * mx - c * back], yaw: p.yaw, scale: [1, Math.max(.3, top / 2.25), 1] });
    }
    const holder = new T.Group(); holder.name = 'kit-sign-holder'; return holder;
  },
};

export interface CourtKitOpts { low: boolean; circle?: (x: number, z: number, r: number) => void }

export function buildCourtKit(scene: T.Scene, o: CourtKitOpts) {
  const root = new T.Group(); root.name = 'court-kit'; root.userData.courtKit = true; scene.add(root);
  const report: Record<string, unknown> = {};
  (window as any).__vlCourtKit = report;
  // street lights and benches claim their floor (the rails and the frame's posts stand on solids that are already there)
  for (const p of COURT_KIT_PLACES) if (o.circle && (p.piece === 'lamp' && !p.only)) o.circle(p.at[0], p.at[2], .14);
  root.add(buildSkyline(o.low));
  const ready = loadKitPieces(COURT_KIT_FILE, COURT_KIT_LOOKS, o.low).then((kit: KitPieces) => {
    // posts, frames and benches step aside when they come between the lens and Zip, as the wooden frame and posts did
    for (const m of COURT_KIT_FADE) { const mat = kit.materials.get(m); if (mat) clearSight(mat, 'dither'); }
    const placed = placeKit(root, kit, [...COURT_KIT_PLACES, ...signPlaces], COURT_KIT_SPANS, { low: o.low, looks: COURT_KIT_LOOKS });
    report.draws = placed.userData.draws; report.tris = placed.userData.tris;
    report.retired = retire(scene, COURT_KIT_RETIRE, kit.materials);
    whenPresent(scene, BELL_FRAME_NAME, () => {
      const frame = placeKit(root, kit, BELL_FRAME_PLACES, [], { low: o.low, looks: COURT_KIT_LOOKS }); frame.name = 'kit-bell-frame';
      report.bellFrame = retire(scene, BELL_FRAME_RETIRE, kit.materials); report.draws = (report.draws as number) + frame.userData.draws; report.tris = (report.tris as number) + frame.userData.tris;
    });
    retextureBanners(scene);
    console.info('[kit] court dressed', JSON.stringify(report));
    return report;
  }).catch(e => { console.warn('[kit] court kit unavailable; the old court stays', e); return null; });
  return { root, ready };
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

/** far spires with bell flares and lit oval windows, and the lower town's terraces as painted cards: three draws */
function buildSkyline(low: boolean) {
  const g = new T.Group(); g.name = 'court-skyline'; g.userData.courtKit = true;
  const L = SKYLINE_LOOK, seg = low ? 6 : 10;
  const body: T.BufferGeometry[] = [], lights: T.BufferGeometry[] = [];
  const colour = (geo: T.BufferGeometry, top: T.Color, bottom: T.Color, y0: number, y1: number) => {
    const p = geo.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color();
    for (let i = 0; i < p.count; i++) { k.copy(bottom).lerp(top, T.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)); c.set([k.r, k.g, k.b], i * 3); }
    geo.setAttribute('color', new T.BufferAttribute(c, 3)); return geo;
  };
  const lit = new T.Color(L.spire), shade = new T.Color(L.spireShade), win = new T.Color(L.window);
  for (const [x, z, H, w] of SKYLINE_SPIRES) {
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
        q.deleteAttribute('uv'); lights.push(colour(q, win, win, 0, 1));
      }
    }
  }
  // ribbon bridges of hard light between neighbouring spires (thin, pale teal at this distance)
  const sp = SKYLINE_SPIRES;
  for (let i = 0; i + 1 < sp.length; i += 2) {
    const [ax, az, ah] = sp[i], [bx, bz, bh] = sp[i + 1], y = -40 + Math.min(ah, bh) * .46;
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(ax, y, az), new T.Vector3((ax + bx) / 2, y - 6, (az + bz) / 2), new T.Vector3(bx, y, bz));
    const t = new T.TubeGeometry(curve, 12, .35, 3); t.deleteAttribute('uv'); lights.push(colour(t, new T.Color(L.bridge), new T.Color(L.bridge), 0, 1));
  }
  const bodyMat = new T.MeshLambertMaterial({ vertexColors: true }); bodyMat.name = 'skyline-spires';
  const spires = new T.Mesh(merge(body), bodyMat); spires.name = 'skyline-spires'; g.add(spires);
  const lightMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); lightMat.name = 'skyline-lights';
  const glows = new T.Mesh(merge(lights), lightMat); glows.name = 'skyline-lights'; g.add(glows);
  // terraces: one painted card each (a canvas atlas of five), stepping down below the rail
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256 * SKYLINE_TERRACES.length; const c = cv.getContext('2d')!;
  const cards: T.BufferGeometry[] = [];
  SKYLINE_TERRACES.forEach(([x, z, top, w, h], i) => {
    paintTerrace(c, 0, i * 256, 1024, 256, i);
    const q = new T.PlaneGeometry(w, h).translate(x, top - h / 2, z);
    const uv = q.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (i + (1 - uv.getY(k))) / SKYLINE_TERRACES.length);
    cards.push(q);
  });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const cardMat = new T.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .5, depthWrite: true }); cardMat.name = 'skyline-terraces';
  const terraces = new T.Mesh(merge(cards), cardMat); terraces.name = 'skyline-terraces'; g.add(terraces);
  for (const m of [spires, glows, terraces]) { m.userData.courtKit = true; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrix(); }
  return g;
}

function merge(gs: T.BufferGeometry[]) {
  const ni = gs.map(g => g.index ? g.toNonIndexed() : g);
  const keys = Object.keys(ni[0].attributes), out = new T.BufferGeometry();
  for (const k of keys) {
    const n = ni.reduce((a, g) => a + g.attributes[k].array.length, 0), arr = new Float32Array(n); let o = 0;
    for (const g of ni) { arr.set(g.attributes[k].array as Float32Array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new T.BufferAttribute(arr, ni[0].attributes[k].itemSize));
  }
  out.computeBoundingSphere(); return out;
}

/** one terrace of the lower town as a flat painted card: stepped rose walls with a few held-note domes and spires, oval
 *  windows lit gold, a ribbon bridge of light; painted already toward the haze (two values at this distance, bible rule 7) */
function paintTerrace(c: CanvasRenderingContext2D, x0: number, y0: number, W: number, H: number, seed: number) {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const L = SKYLINE_LOOK, haze = new T.Color(L.haze), k = .35 + seed * .08;
  const hz = (hex: string) => '#' + new T.Color(hex).lerp(haze, Math.min(.8, k)).getHexString();
  c.save(); c.translate(x0, y0); c.clearRect(0, 0, W, H);
  const steps = 3, lit = hz(L.terrace), shade = hz(L.terraceShade), win = hz(L.terraceWindow);
  for (let k2 = 0; k2 < steps; k2++) {
    const top = H * (.34 + k2 * .2), left = W * (r() * .1 + k2 * .06), right = W * (1 - r() * .1 - k2 * .05);
    c.fillStyle = k2 % 2 ? lit : shade;
    c.beginPath(); c.moveTo(left, H); c.lineTo(left, top + 10); c.quadraticCurveTo(left, top, left + 12, top); c.lineTo(right - 12, top); c.quadraticCurveTo(right, top, right, top + 10); c.lineTo(right, H); c.closePath(); c.fill();
    // on the step: a few buildings, each with one rare-word piece (a dome like a held note, or a slim spire with a bell foot)
    for (let x = left + 30; x < right - 40; x += 70 + r() * 90) {
      const bw = 24 + r() * 26, bh = 26 + r() * 40, bx = x, by = top - bh;
      c.fillStyle = r() < .5 ? lit : shade; c.beginPath(); c.moveTo(bx, top); c.lineTo(bx, by + 8); c.quadraticCurveTo(bx, by, bx + 8, by); c.lineTo(bx + bw - 8, by); c.quadraticCurveTo(bx + bw, by, bx + bw, by + 8); c.lineTo(bx + bw, top); c.fill();
      if (r() < .45) { c.beginPath(); c.ellipse(bx + bw / 2, by, bw * .42, bw * .5, 0, Math.PI, 0); c.fill(); }
      else if (r() < .5) { c.beginPath(); c.moveTo(bx + bw / 2 - 5, by); c.quadraticCurveTo(bx + bw / 2 - 2, by - 20, bx + bw / 2, by - 44); c.quadraticCurveTo(bx + bw / 2 + 2, by - 20, bx + bw / 2 + 5, by); c.fill(); }
      c.fillStyle = win; if (r() < .8) { c.beginPath(); c.ellipse(bx + bw / 2, by + bh * .45, 3.5, 5.6, 0, 0, Math.PI * 2); c.fill(); }
    }
    c.fillStyle = win;
    for (let x = left + 26; x < right - 20; x += 60 + r() * 70) if (r() < .55) { c.beginPath(); c.ellipse(x, top + 24 + r() * 14, 3.5, 5.6, 0, 0, Math.PI * 2); c.fill(); }
  }
  // a ribbon bridge of light from one step to the next
  c.strokeStyle = hz(L.bridge); c.globalAlpha = .8; c.lineWidth = 2.5; c.beginPath(); c.moveTo(W * .18, H * .5); c.quadraticCurveTo(W * .5, H * .6, W * .82, H * .44); c.stroke(); c.globalAlpha = 1;
  c.restore();
}
