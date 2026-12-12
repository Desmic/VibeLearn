import * as T from 'three';

// The world overlay: every piece of UI that belongs to a *thing in the world*
// (a speech bubble, a thought, a "tap" prompt, target brackets, a label) is
// pinned to that thing here instead of to a corner of the screen.
//
// Mechanisms adapted from the "God's Eye" HUD research named in the v3
// architecture (docs: VibeLearn_3D_Game_Generation_Operational_Architecture_v3,
// §HUD), without its dense look:
//   - one shared host projects world points to the screen;
//   - safe regions: pins stay clear of the top line (goal, place name) and the
//     thumb zone at the bottom (controls, action button);
//   - sticky placement: pins glide instead of jittering with the camera, and
//     snap on a camera cut;
//   - priority and declutter: when two pins overlap, the lower-ranked one
//     steps up out of the way, or hides if there is no room (unless `keep`);
//   - screen-edge cues: an `edge` pin whose thing is off screen parks on the
//     edge, its tail turned toward where the thing is (class `at-edge`);
//   - kept-clear things: a directed shot names what must be seen (whoever is being
//     taken, the ship climbing away), and pins step above or below its box on
//     screen as they do round a higher-ranked pin (all but its own speech);
//   - kept-out boxes (`avoid`): a pin that must never sit on part of the screen (a
//     thought kept out of the middle of the view, off the goal) goes beside its
//     thing instead, on the side nearer it, else above or below.
// Game-agnostic: any world can use it; nothing here knows about the story.

export interface PinOpts {
  /** higher wins a place when pins overlap (story speech 10, thought 8, prompt 6, label 3) */
  rank?: number;
  /** stay on screen at the nearest edge when the anchor is off screen */
  edge?: boolean;
  /** pixels between the anchor point and the pin's bottom (negative: below the point) */
  lift?: number;
  /** never hidden by declutter (it moves instead) */
  keep?: boolean;
  /** 'bottom' (default): the pin's bottom-centre sits on the point; 'center': its centre does */
  align?: 'bottom' | 'center';
  /** screen boxes (CSS px) this pin must stay out of: it goes beside its point (the nearer side first), else above or
   *  below the box, wherever it is clear of them and of higher-ranked pins (blind run 46: "The robot thought bubbles sat
   *  over the middle of the screen a lot") */
  avoid?: () => Rect[];
  /** with `avoid`: above the box first (the speaker's card over the speaker's face), then beside it, then the rest */
  aboveFirst?: boolean;
  /** the highest its top may go (CSS px), when it may take more of the screen than the safe region gives others (a speaker's
   *  card, while the goal line under it steps aside) */
  top?: number;
}
export interface Rect { x0: number; y0: number; x1: number; y1: number }

/** a kept-clear thing bigger than this share of the screen is not stepped round (there would be no room left) */
const CLEAR_MAX = .3;
/** ...and only its core is kept clear: this share of its box is given up on each side */
const CLEAR_INSET = .2;

interface Pin { id?: string; el: HTMLElement; at: () => T.Vector3 | null; o: PinOpts; seq: number; x: number; y: number; placed: boolean; vis?: string; tr?: string; edge?: boolean; tail?: string }

export function createOverlay(host: HTMLElement, camera: T.Camera) {
  const pins = new Map<string, Pin>();
  const v = new T.Vector3();
  let lastCam = new T.Vector3(), lastQ = new T.Quaternion(), cut = false, seq = 0;
  const clears = new Map<string, { at: () => T.Object3D | null; own?: (pin: string) => boolean }>(), cbox = new T.Box3(), cv = new T.Vector3();
  /** where a kept-clear thing is on screen (CSS px), or null: hidden, off screen, behind the camera, or so big (a ship
   *  filling the view) that stepping round it would push every pin off the screen */
  const clearRect = (o: T.Object3D, s: { w: number; h: number }) => {
    for (let q: T.Object3D | null = o; q; q = q.parent) if (!q.visible) return null;
    cbox.setFromObject(o); if (cbox.isEmpty()) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      cv.set(i & 1 ? cbox.max.x : cbox.min.x, i & 2 ? cbox.max.y : cbox.min.y, i & 4 ? cbox.max.z : cbox.min.z).project(camera);
      if (cv.z > 1) return null;
      const x = (cv.x * .5 + .5) * s.w, y = (-cv.y * .5 + .5) * s.h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(s.w, x1); y1 = Math.min(s.h, y1);
    if (x1 <= x0 || y1 <= y0 || (x1 - x0) * (y1 - y0) > CLEAR_MAX * s.w * s.h) return null;
    // only its core: a bubble may touch its edges (Mira's own cry sits just over her head, a prompt over it)
    const ix = (x1 - x0) * CLEAR_INSET, iy = (y1 - y0) * CLEAR_INSET;
    return { x0: x0 + ix, y0: y0 + iy, x1: x1 - ix, y1: y1 - iy };
  };

  const safe = () => {
    const w = host.clientWidth, h = host.clientHeight, phone = w < 600;
    return { w, h, l: 8, r: w - 8, t: phone ? 118 : 70, b: h - (phone ? 150 : 110) };   // clear of the place name and the thumb
  };

  const api = {
    /** pin (or re-pin) an element to a world point; the element must already be in the page */
    pin(id: string, el: HTMLElement, at: () => T.Vector3 | null, o: PinOpts = {}) {
      const old = pins.get(id);
      if (old && old.el === el) { old.at = at; old.o = o; old.seq = ++seq; return; }
      el.style.visibility = 'hidden';   // until its first placement (no flash in a corner)
      pins.set(id, { el, at, o, seq: ++seq, x: 0, y: 0, placed: false, vis: 'hidden' });
    },
    /** keep a thing clear of pins (a directed shot's subject): they step above or below it on screen; null: no longer.
     *  own: the pins that belong to it (its own speech over its head), which may sit where they are */
    keepClear(id: string, at: (() => T.Object3D | null) | null, own?: (pin: string) => boolean) { if (at) clears.set(id, { at, own }); else clears.delete(id); },
    unpin(id: string) { const p = pins.get(id); if (!p) return; pins.delete(id); p.el.classList.remove('at-edge'); p.el.style.transform = ''; p.el.style.visibility = ''; },
    has(id: string) { return pins.has(id); },
    /** where a pinned thing is in the world now (null: not pinned, or nowhere): a layer that draws in the pin's place reads it */
    anchor(id: string) { return pins.get(id)?.at() ?? null; },
    /** for tests: what is pinned, and where */
    debug() { return [...pins.entries()].map(([id, p]) => ({ id, placed: p.placed, x: Math.round(p.x), y: Math.round(p.y), vis: p.el.style.visibility, hidden: p.el.hidden, at: p.at()?.toArray().map(v => +v.toFixed(2)) ?? null })); },
    /** where a point lands on screen (CSS px), or null when it is behind the camera */
    project(p: T.Vector3) { v.copy(p).project(camera); if (v.z > 1) return null; const s = safe(); return { x: (v.x * .5 + .5) * s.w, y: (-v.y * .5 + .5) * s.h }; },
    tick(dt: number) {
      // a camera cut (a big jump in one frame) snaps every pin instead of gliding it
      const moved = camera.position.distanceTo(lastCam), turned = 1 - Math.abs(camera.quaternion.dot(lastQ));
      cut = moved > 2.5 || turned > .02; lastCam.copy(camera.position); lastQ.copy(camera.quaternion);
      const s = safe(), taken: { x0: number; y0: number; x1: number; y1: number }[] = [];
      const kept: { x0: number; y0: number; x1: number; y1: number; own?: (pin: string) => boolean }[] = [];
      for (const c of clears.values()) { const o = c.at(), r = o && clearRect(o, s); if (r) kept.push({ ...r, own: c.own }); }
      // (equal rank: the newest first; what is being said now beats a line left over from the last shot: in the attack,
      // the Warden's finished line pushed Mira's cry for the shield over her and then off the screen)
      const order = [...pins.entries()].sort(([, a], [, b]) => (b.o.rank ?? 0) - (a.o.rank ?? 0) || b.seq - a.seq).map(([id, p]) => { p.id = id; return p; });
      const k = 1 - Math.exp(-dt * 16);
      // Performance (F15): read every size first, then write; and write only what changed.
      // Interleaving reads and writes forces the browser to lay the page out once per pin.
      const sizes = order.map(p => p.el.hidden ? null : [p.el.offsetWidth, p.el.offsetHeight] as const);
      const setVis = (p: Pin, vis: string) => { if (p.vis !== vis) { p.vis = vis; p.el.style.visibility = vis; } };
      order.forEach((p, i) => {
        const el = p.el, size = sizes[i];
        if (!size) { p.placed = false; return; }
        const at = p.at();
        if (!at) { setVis(p, 'hidden'); p.placed = false; return; }
        v.copy(at).project(camera);
        const behind = v.z > 1;
        let x = (v.x * .5 + .5) * s.w, y = (-v.y * .5 + .5) * s.h;
        if (behind) { x = s.w - x; y = s.h + 40; }   // behind the camera: mirror, and treat as below the screen
        const [bw, bh] = size, lift = p.o.lift ?? 10, center = p.o.align === 'center';
        const off = behind || x < 0 || x > s.w || y < 0 || y > s.h;
        if (off && !p.o.edge) { setVis(p, 'hidden'); p.placed = false; return; }
        // the pin's bottom edge (or centre) at the point, then kept inside the safe region
        let px = T.MathUtils.clamp(x, s.l + bw / 2, s.r - bw / 2);
        let py = center ? y + bh / 2 : y - lift;
        const st = Math.min(s.t, p.o.top ?? s.t);
        py = T.MathUtils.clamp(py, st + bh, s.b);
        // declutter: step above anything higher-ranked that it overlaps; when there is no room
        // above (the top of the safe region), step below it instead, and keep going that way
        let down = false;
        for (let guard = 0; guard < 6; guard++) {
          const over = (r: { x0: number; y0: number; x1: number; y1: number }) => px + bw / 2 > r.x0 && px - bw / 2 < r.x1 && py > r.y0 && py - bh < r.y1;
          const hit = taken.find(over) ?? kept.find(r => !r.own?.(p.id ?? '') && over(r));
          if (!hit) break;
          if (!down && hit.y0 - 6 - bh >= st) py = hit.y0 - 6;
          else { down = true; py = hit.y1 + 6 + bh; }
        }
        if (down && py > s.b) { if (!p.o.keep) { setVis(p, 'hidden'); p.placed = false; return; } py = s.b; }
        if (py - bh < st - 2 && !p.o.keep) { setVis(p, 'hidden'); p.placed = false; return; }
        py = Math.max(py, st + bh);
        // kept-out boxes: beside its point (the side nearer it first), else above or below the box
        const avoid = p.o.avoid?.() ?? []; let beside = false;
        if (avoid.length) {
          const box = (cx: number, cy: number) => ({ x0: cx - bw / 2, y0: cy - bh, x1: cx + bw / 2, y1: cy });
          const hits = (cx: number, cy: number) => { const b = box(cx, cy), o = (r: Rect) => b.x1 > r.x0 && b.x0 < r.x1 && b.y1 > r.y0 && b.y0 < r.y1;
            return avoid.some(o) || taken.some(o) || kept.some(r => !r.own?.(p.id ?? '') && o(r)); };
          if (hits(px, py)) {
            const fit = (cx: number, cy: number) => [T.MathUtils.clamp(cx, s.l + bw / 2, s.r - bw / 2), T.MathUtils.clamp(cy, st + bh, s.b)] as const;
            const r = avoid.find(r => { const b = box(px, py); return b.x1 > r.x0 && b.x0 < r.x1 && b.y1 > r.y0 && b.y0 < r.y1; }) ?? avoid[0];
            const ax = off ? px : x, mid = y - lift * .5 + bh * .35, right = ax >= (r.x0 + r.x1) / 2;
            const near = right ? r.x1 + 6 + bw / 2 : r.x0 - 6 - bw / 2, far = right ? r.x0 - 6 - bw / 2 : r.x1 + 6 + bw / 2, top = st + bh;
            // (in order: beside at his head, above the box, the far side, then up at the top, then below; aboveFirst: above, then
            // beside, then the rest)
            const order: (readonly [number, number])[] = p.o.aboveFirst ? [[ax, r.y0 - 6], [near, mid], [far, mid], [ax, top], [near, top], [far, top], [near, py], [far, py], [ax, r.y1 + 6 + bh], [near, r.y1 + 6 + bh]]
              : [[near, mid], [near, py], [ax, r.y0 - 6], [far, mid], [far, py], [near, top], [far, top], [ax, top], [ax, r.y1 + 6 + bh], [near, r.y1 + 6 + bh]];
            const cands = order.map(([cx, cy]) => fit(cx, cy));
            let ok = cands.find(([cx, cy]) => !hits(cx, cy));
            // (nowhere clear: the place that covers the least of the kept-out boxes, if it covers less than where it is)
            if (!ok) { const cover = (cx: number, cy: number) => { const b = box(cx, cy); return avoid.reduce((a, q) => a + Math.max(0, Math.min(b.x1, q.x1) - Math.max(b.x0, q.x0)) * Math.max(0, Math.min(b.y1, q.y1) - Math.max(b.y0, q.y0)), 0); };
              let bc = cover(px, py); for (const c of cands) { const v = cover(c[0], c[1]); if (v < bc - 1) { bc = v; ok = c; } } }
            if (ok) { px = ok[0]; py = ok[1]; beside = true; }
          }
        }
        // sticky: glide toward the new place; snap on first show and on camera cuts
        if (!p.placed || cut || Math.hypot(px - p.x, py - p.y) > s.w * .4) { p.x = px; p.y = py; p.placed = true; }
        else { p.x += (px - p.x) * k; p.y += (py - p.y) * k; }
        taken.push({ x0: p.x - bw / 2, y0: p.y - bh, x1: p.x + bw / 2, y1: p.y });
        setVis(p, '');
        const tr = `translate(${p.x.toFixed(0)}px, ${p.y.toFixed(0)}px) translate(-50%, -100%)`;
        if (p.tr !== tr) { p.tr = tr; el.style.transform = tr; }
        // the tail points at the thing: along the bottom edge when it is in view,
        // turned toward it (an edge cue) when it is off screen
        const edge = !!p.o.edge && (off || (!beside && Math.abs(px - x) > bw / 2 - 12) || y - lift > s.b + 30);
        if (p.edge !== edge) { p.edge = edge; el.classList.toggle('at-edge', edge); }
        const tail = `${T.MathUtils.clamp(x - p.x, -bw / 2 + 16, bw / 2 - 16).toFixed(0)}px`;
        if (p.tail !== tail) { p.tail = tail; el.style.setProperty('--tail', tail); }
      });
    },
  };
  return api;
}
export type Overlay = ReturnType<typeof createOverlay>;
