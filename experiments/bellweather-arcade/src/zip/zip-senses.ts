import * as T from 'three';
import { ZIP_COLD, ZIP_EMPATHY, ZIP_GREY, ZIP_MAKING } from '../worlds/zip-hero-look';

// What Zip's body notices by itself (task ZN1): who stands near him and what they wear, whether the Warden is there, how many of his
// words are back, and that something he said has just come true. Read from the running scene a few times a second; nothing in the
// scene has to know. People are found by `userData.person` (people/real-people.ts); their two colours are read once per person off
// their own paint, where their model's cloth mask says cloth, with their tint.

export interface NearOne { dir: T.Vector3; k: number; a: T.Color; b: T.Color; beat: number }
interface One { arms?: T.Object3D[] | null; /* (task ZM1, D1) */ o: T.Object3D; colours: [T.Color, T.Color] | null; who: string; beat: number }
type PlayView = { phase: string; regained?: boolean; met: string[]; problems: { solved: boolean }[]; things: { id?: number; word: string; kind?: string; at: number[]; members: number; props?: Record<string, number> }[] };

/** two main colours of what someone wears: their colour map read small, at the points their cloth mask names */
function clothColours(root: T.Object3D): { c: [T.Color, T.Color]; who: string } | null {
  let mesh: T.SkinnedMesh | null = null;
  root.traverse(o => { const m = o as T.SkinnedMesh; if (m.isSkinnedMesh && !/eyes/i.test(m.name) && (m.material as T.MeshLambertMaterial).map?.image && (!mesh || m.geometry.getAttribute('position').count > mesh.geometry.getAttribute('position').count)) mesh = m; });
  if (!mesh) return null;
  const m = mesh as T.SkinnedMesh, uv = m.geometry.getAttribute('uv'), mask = m.geometry.getAttribute('clothMask'), map = (m.material as T.MeshLambertMaterial).map!; if (!uv) return null;
  const N = 96, cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d', { willReadFrequently: true }); if (!cx) return null;
  try { cx.drawImage(map.image as CanvasImageSource, 0, 0, N, N); } catch { return null; }
  const px = cx.getImageData(0, 0, N, N).data, bins = Array.from({ length: 14 }, () => ({ n: 0, c: new T.Color(0, 0, 0) })), c = new T.Color(), h = { h: 0, s: 0, l: 0 }, tint = (root.userData.tint as number[] | undefined) ?? [0, 1, 1];
  const step = Math.max(1, Math.floor(uv.count / 900));
  for (let i = 0; i < uv.count; i += step) {
    if (mask && mask.getX(i) < .5) continue;
    const x = Math.floor(((uv.getX(i) % 1) + 1) % 1 * (N - 1)), y0 = ((uv.getY(i) % 1) + 1) % 1, y = Math.floor((map.flipY ? 1 - y0 : y0) * (N - 1)), j = (y * N + x) * 4;
    c.setRGB(px[j] / 255, px[j + 1] / 255, px[j + 2] / 255, T.SRGBColorSpace).getHSL(h, T.SRGBColorSpace); h.h = (h.h + tint[0] + 1) % 1; h.s = Math.min(1, h.s * tint[1]); h.l = Math.min(.95, h.l * tint[2]); c.setHSL(h.h, h.s, h.l, T.SRGBColorSpace);
    if (!mask && h.h > .02 && h.h < .11 && h.s < .62) continue;   // (no cloth mask: leave out what is most likely skin)
    // (a dark or grey cloth counts, but a colour that can be seen counts more)
    const chroma = h.s * (1 - Math.abs(2 * h.l - 1)), b = chroma < .1 ? (h.l > .5 ? 12 : 13) : Math.floor(h.h * 12), w = .15 + chroma; bins[b].n += w; bins[b].c.r += c.r * w; bins[b].c.g += c.g * w; bins[b].c.b += c.b * w;
  }
  const top = bins.map((b, i) => ({ ...b, i })).filter(b => b.n > 0).sort((p, q) => q.n - p.n); if (!top.length) return null;
  const two = [top[0], top.find(b => b.i !== top[0].i && (b.i > 11 || top[0].i > 11 || Math.min(Math.abs(b.i - top[0].i), 12 - Math.abs(b.i - top[0].i)) > 1)) ?? top[1] ?? top[0]].map(b => {
    // his plates show it a little clearer than the cloth does: no darker than can be told from his own deep plates
    const k = b.c.clone().multiplyScalar(1 / b.n); k.getHSL(h, T.SRGBColorSpace); return k.setHSL(h.h, Math.min(1, h.s * 1.15), T.MathUtils.clamp(h.l, .34, .78), T.SRGBColorSpace); });
  return { c: two as [T.Color, T.Color], who: m.name };
}

export function createZipSenses(root: T.Object3D, on: { made(at: T.Vector3, big: boolean): void; muted(): boolean }) {
  let people: One[] = [], warden: T.Object3D | null = null, scanT = 0, playT = 0, things = -1, newest = -1, words = 1, coldK = 0, direct = false;
  const at = new T.Vector3(), me = new T.Vector3(), q = new T.Quaternion(), near: NearOne[] = [0, 1].map(() => ({ dir: new T.Vector3(0, 0, -1), k: 0, a: new T.Color(), b: new T.Color(), beat: 5 })), held: (One | null)[] = [null, null], coldDir = new T.Vector3(0, 0, -1);
  const pool = Array.from({ length: 10 }, () => ({ a: new T.Vector3(), b: new T.Vector3(), r: 0 }));   // (task ZM1, D1)
  const shown = (o: T.Object3D) => { for (let p: T.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const scan = () => {
    let top: T.Object3D = root; while (top.parent) top = top.parent; const old = new Map(people.map(p => [p.o, p])); people = [];
    const walk = (o: T.Object3D, d: number) => { if (o === root) return; if (o.name === ZIP_COLD.name) warden = o;
      if (o.userData.person) { people.push(old.get(o) ?? { o, colours: null, who: '', beat: T.MathUtils.lerp(...ZIP_EMPATHY.beat, (o.id * .618) % 1) }); return; }
      if (d < 6 && !(o as T.Mesh).isMesh) for (const c of o.children) walk(c, d + 1); };
    walk(top, 0);
  };
  const local = (out: T.Vector3, w: T.Vector3) => out.subVectors(w, me).setY(0).applyQuaternion(q).normalize();
  return {
    near, get cold() { return coldK; }, coldDir, get words() { return words; },
    /** the making told outright (a line where a thing is made): then nothing is watched for here */
    direct() { direct = true; },
    /** (task ZM1, D1) the arms and trunks of the two nearest, as they stand (world): a scarf's tail goes round them, not through */
    limbs() {   // (task ZM1, D1)
      let n = 0; for (const p of held) { if (!p || !shown(p.o)) continue; p.o.getWorldPosition(at); if (at.distanceToSquared(me) > 6) continue;   // (task ZM1, D1)
        if (p.arms === undefined) { const f = (b: string) => p.o.getObjectByName(b), a = ['UpperArmL', 'LowerArmL', 'LowerArmL', 'HandL', 'UpperArmR', 'LowerArmR', 'LowerArmR', 'HandR', 'Hips', 'Neck'].map(f); p.arms = a.every(Boolean) ? a as T.Object3D[] : null; }   // (task ZM1, D1)
        if (p.arms) for (let i = 0; i < 5; i++) { const L = pool[n++], k = p.o.scale.y; L.a.setFromMatrixPosition(p.arms[i * 2].matrixWorld); L.b.setFromMatrixPosition(p.arms[i * 2 + 1].matrixWorld); if (i === 1 || i === 3) L.b.lerp(L.a, -.35); L.r = (i === 4 ? .15 : i % 2 ? .055 : .07) * k; } }   // (task ZM1, D1: past the wrist, for the hand)
      return { list: pool, n }; },   // (task ZM1, D1)
    people: () => people.map(p => ({ who: p.who, colours: p.colours?.map(c => '#' + c.getHexString()) })),
    update(dt: number) {
      if ((scanT -= dt) <= 0) { scanT = people.length ? 7 : 1.5; scan(); }
      root.getWorldPosition(me); root.getWorldQuaternion(q).invert();
      // the two nearest
      const E = ZIP_EMPATHY, best: { p: One; d: number }[] = [];
      for (const p of people) { p.o.getWorldPosition(at); const d = at.distanceTo(me); if (d < E.from && shown(p.o)) best.push({ p, d }); }
      best.sort((a, b) => a.d - b.d); const two = best.slice(0, 2).map(b => b.p);
      for (let i = 0; i < 2; i++) if (held[i] && !two.includes(held[i]!) && near[i].k < .02) held[i] = null;
      for (const p of two) if (!held.includes(p)) { const i = held.indexOf(null); if (i < 0) continue; if (!p.colours) { const c = clothColours(p.o); if (!c) continue; p.colours = c.c; p.who = c.who; } held[i] = p; near[i].a.copy(p.colours[0]); near[i].b.copy(p.colours[1]); near[i].beat = p.beat; }
      for (let i = 0; i < 2; i++) { const p = held[i], N = near[i]; let want = 0;
        if (p) { p.o.getWorldPosition(at); const d = at.distanceTo(me); if (two.includes(p)) want = T.MathUtils.smoothstep(E.from - d, 0, E.from - E.full) * (E.bonds[p.who] ?? E.k); local(N.dir, at); }
        N.k += (want - N.k) * (1 - Math.exp(-dt * E.rate)); }
      // the Warden
      let cw = 0; if (warden && shown(warden)) { warden.getWorldPosition(at); cw = T.MathUtils.smoothstep(ZIP_COLD.from - at.distanceTo(me), 0, ZIP_COLD.from - ZIP_COLD.full); local(coldDir, at); } coldK += (cw - coldK) * (1 - Math.exp(-dt * 1.2));
      // the play: his words, and a thing just made
      if ((playT -= dt) <= 0) { playT = .1; const P = (window as unknown as { __vlPlay?: PlayView }).__vlPlay;
        if (P) { const G = ZIP_GREY; words = P.phase === 'all' ? (on.muted() ? 0 : 1) : P.phase === 'lost' ? 0 : Math.min(G.most, P.met.length * G.word + P.problems.filter(x => x.solved).length * G.way);
          // (task ZM1, CR3b-04) by the newest thing's own number where the play gives one: at the limit of things the count never rises
          if (!direct) { const L = P.things, n = L.length, id = L.reduce((m, t) => Math.max(m, t.id ?? -1), -1), fresh = id >= 0 ? id > newest : n > things; newest = Math.max(newest, id); if (things >= 0 && fresh) { const t = L[n - 1]; at.set(t.at[0], t.at[1] + .5, t.at[2]); on.made(at.clone(), t.members > 2 || ZIP_MAKING.bigKinds.includes(t.kind ?? '') || (t.props?.size ?? 0) > ZIP_MAKING.bigSize); } things = n; } } }
    },
  };
}
export type ZipSenses = ReturnType<typeof createZipSenses>;
