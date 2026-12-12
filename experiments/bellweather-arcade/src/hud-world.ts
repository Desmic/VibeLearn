import * as T from 'three';
import type { Guide } from './guide';
import { createAirLetters, type AirLineIn, type AirRect } from './kit/air-letters';
import { HUD_FACES, HUD_SAY, HUD_WORLD } from './worlds/first-words-hud';

// The in-world interface, first stage (task P1-H1; docs/IN-WORLD-INTERFACE.md), behind `?hud=world`: what talks is lettered in
// the air beside whoever says it (kit/air-letters.ts, treatment `&say=a|b|c`), Zip's thought carries the goal, words in reach
// offer themselves (echo.ts ECHO_OFFER), the place chip, the objective banner, the "Catch" button and the TAP label are not
// drawn (style.css `.hud-world`), the joystick is not drawn when no thumb is down once it has been used, and the pause button
// is a small mark of the lab's console. The guide keeps deciding who speaks, when and for how long (one voice at a time): this
// layer only draws what it shows, so every act the player makes is still hers and still recorded.

export interface HudWorldOpts {
  host: HTMLElement; camera: T.Camera; scene: T.Scene; guide: Guide;
  say: 'a' | 'b' | 'c'; mode: 'page' | 'canvas'; face?: string | null;
  zip: () => T.Vector3; zipTop: () => number;
  stick: () => { active: boolean } | null;
}

export function buildHudWorld(o: HudWorldOpts) {
  const { host, guide } = o;
  host.classList.add('hud-world');
  const spec = { ...HUD_SAY[o.say] }; if (o.face && HUD_FACES[o.face]) spec.face = HUD_FACES[o.face];
  // the faces: loaded only with the switch on (the game without it loads nothing new)
  const ready = Promise.all(Object.values(HUD_FACES).filter(f => f === spec.face).map(async f => { try { const ff = new FontFace(f.family, `url(${f.url})`, { weight: String(f.weight) }); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('[hud] face not loaded', f.family, e); } }));
  const air = createAirLetters(host, o.camera, spec, { mode: o.mode, scene: o.scene });
  ready.then(() => air.setSpec(spec));
  const tint = (who: string) => HUD_WORLD.tints[who] ?? (HUD_WORLD.town.test(who) ? HUD_WORLD.tints.town : HUD_WORLD.tints.default);
  const head = new T.Vector3(), folkAt = new T.Vector3();
  const zipHead = () => head.copy(o.zip()).setY(o.zip().y + o.zipTop() + .15);

  // ── Zip's thought carries the goal ──
  let goalKey = '', goalAt = -1, goalLine: { text: string; until: number } | null = null, lastThought = -1e9, still = 0, clock = 0;
  const thoughtFor = (goal: string) => { for (const [re, t] of HUD_WORLD.goalThoughts) if (re.test(goal)) return t; return goal.replace(/\s*\(.*?\)\s*/g, ' ').trim().replace(/^./, c => c.toLowerCase()); };
  // ── the thumb's ghost, the first time a thing is offered ──
  let ghost: { at: () => T.Vector3 | null; t: number } | null = null; const ghostSeen = new Set<string>(JSON.parse(localStorage.getItem(HUD_WORLD.ghost.key) ?? '[]'));
  let stickKnown = false;

  function lines(): AirLineIn[] {
    const out: AirLineIn[] = [];
    for (const q of guide.onScreen()) {
      if (q.kind === 'speech' && q.key === 'card' && q.choices > 0) continue;   // a line with real choices keeps its card (stage two)
      const who = q.who || (q.kind === 'label' ? 'town' : 'default');
      out.push({ key: q.key, who, text: q.text, tint: q.tone === 'warden' ? HUD_WORLD.tints.Warden : tint(who), at: q.at, face: q.face, len: q.len, voiced: true, thought: q.kind === 'thought' });
    }
    // the townsfolk's greeting (painted-life.ts): its own bubble, pinned as 'folk-bubble'
    const fb = host.querySelector<HTMLElement>(':scope > .speech:not(.bark)');
    if (fb && !fb.hidden) { const who = fb.dataset.who ?? 'town'; out.push({ key: 'folk', who, text: fb.textContent ?? '', tint: tint(who), at: () => { const p = guide.overlay.anchor('folk-bubble'); return p ? folkAt.copy(p) : null; }, face: [], len: 1 + (fb.textContent ?? '').length * .055, voiced: true }); }
    // (one thing to read at a time: the world's own labels wait while anyone speaks or thinks)
    return out.some(q => q.key !== 'label' && !q.key.startsWith('label-')) ? out.filter(q => !q.key.startsWith('label-')) : out;
  }
  function tick(dt: number, speed: number) {
    clock += dt; still = speed > .2 ? 0 : still + dt;
    const st = o.stick(); if (st?.active && !stickKnown) { stickKnown = true; host.classList.add('hw-stick-known'); }
    const L = lines(), talking = L.length > 0; host.classList.toggle('hw-talking', talking || air.busy);
    host.classList.toggle('hw-choice', guide.onScreen().some(q => q.key === 'card' && q.choices > 0));
    // the goal: a new one is Zip's thought a moment later; standing still a while brings it back
    const goal = guide.goalText, key = goal.replace(/\d+/g, '#');
    if (key !== goalKey) { goalKey = key; goalAt = goal ? clock : -1; }
    if (goalLine && clock > goalLine.until) goalLine = null;
    if (!goalLine && goal && !talking && !guide.cardOpen) {
      const fresh = goalAt >= 0 && clock - goalAt > HUD_WORLD.goalDelay, idle = still > HUD_WORLD.stillSecs && clock - lastThought > HUD_WORLD.again;
      if (fresh || idle) { goalAt = -1; lastThought = clock; goalLine = { text: thoughtFor(goal), until: clock + HUD_WORLD.thoughtSecs }; }
    }
    // (one thing to read at a time: while someone speaks, Zip's thought waits)
    if (goalLine && talking) goalLine.until += dt;
    if (goalLine && !talking) L.push({ key: 'goal', who: 'Zip', text: goalLine.text, tint: tint('Zip'), at: zipHead, face: [], len: goalLine.text.length * .05, voiced: false, thought: true });
    air.sync(L); air.tick(dt);
    // the thumb's ghost: the first time each kind of thing is offered (the one button's action, a tutorial prompt)
    const act = host.querySelector<HTMLElement>('.context-act'), kind = act && act.dataset.label ? (act.dataset.action ?? '').split('.')[0] : '';
    if (!ghost && kind && !ghostSeen.has(kind) && guide.overlay.anchor('brackets')) { ghostSeen.add(kind); try { localStorage.setItem(HUD_WORLD.ghost.key, JSON.stringify([...ghostSeen])); } catch { /* private mode */ } ghost = { at: () => guide.overlay.anchor('brackets'), t: 0 }; }
    if (ghost && (ghost.t += dt) > HUD_WORLD.ghost.secs) ghost = null;
  }
  const v = new T.Vector3();
  const proj = (p: T.Vector3) => { v.copy(p).project(o.camera); return { x: (v.x * .5 + .5) * host.clientWidth, y: (-v.y * .5 + .5) * host.clientHeight, ok: v.z < 1 }; };
  function avoid(): AirRect[] {
    const out: AirRect[] = [];
    // Zip himself (his head and body), and the thing he is about to touch
    const z = o.zip(), a = proj(v.copy(z)), b = proj(new T.Vector3(z.x, z.y + o.zipTop() + .1, z.z));
    if (a.ok && b.ok) { const w = Math.max(18, (a.y - b.y) * .42); out.push({ x0: b.x - w, y0: b.y - 6, x1: b.x + w, y1: a.y }); }
    const t = guide.overlay.anchor('brackets'); if (t) { const p = proj(t); if (p.ok) out.push({ x0: p.x - 52, y0: p.y - 34, x1: p.x + 52, y1: p.y + 30 }); }
    return out;
  }
  function drawGhost() {
    if (!ghost) return; const at = ghost.at(); if (!at) return; const p = proj(at); if (!p.ok) return;
    const g = air.canvas.getContext('2d')!, s = HUD_WORLD.ghost.size, k = ghost.t / HUD_WORLD.ghost.secs;
    // a thumb comes in, taps once (presses, a ring of light), and goes
    const inK = Math.min(1, k / .3), press = Math.max(0, 1 - Math.abs(k - .5) / .12), outK = Math.max(0, (k - .75) / .25);
    const x = p.x + 18 + (1 - inK) * 30, y = p.y + 22 + (1 - inK) * 34 + press * 5;
    g.save(); g.globalAlpha = (inK - outK) * .55;
    g.fillStyle = '#f4ead6'; g.strokeStyle = 'rgba(32,52,72,.7)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x, y, s * .3, s * .42, -.5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - s * .06, y - s * .2, s * .14, s * .1, -.5, 0, 7); g.fill();
    if (press > 0) { g.globalAlpha = press * .8; g.strokeStyle = HUD_WORLD.tints.Zip; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, 10 + (1 - press) * 22, 0, 7); g.stroke(); }
    g.restore();
  }
  let blank = true;
  function draw() {
    const any = air.drawn.length > 0 || air.busy || !!ghost || [...guide.onScreen()].length > 0;
    if (!any && blank) return; air.draw(avoid()); drawGhost(); blank = !any;
  }
  // ── measures (tests, task P1-H1) ──
  const glCanvas = () => [...host.querySelectorAll('canvas')].find(c => !c.classList.contains('air-letters')) as HTMLCanvasElement | undefined;
  const lum = (r: number, g: number, b: number) => { const f = (c: number) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  function grab(): ImageData | null { const c = glCanvas(); if (!c) return null; const t = document.createElement('canvas'); t.width = host.clientWidth; t.height = host.clientHeight; const g = t.getContext('2d', { willReadFrequently: true })!; g.drawImage(c, 0, 0, t.width, t.height); return g.getImageData(0, 0, t.width, t.height); }
  const api = {
    ready, air,
    tick, draw,
    /** for the census: what this layer draws now (boxes, things asking to be read) */
    census() { const d = air.drawn.filter(x => x.alpha > .3); return { boxes: d.map(x => [x.box.x0, x.box.y0, x.box.x1, x.box.y1]), reading: d.length, lines: d.map(x => ({ who: x.who, key: x.key, kind: x.kind })), ghost: !!ghost }; },
    lineState() { return air.lineState(); },
    replay(hold?: number) { return air.replay(hold); },
    /** the lettering's x-height and its contrast against what is behind it at ten points (WCAG ratio; the lowest) */
    measure() {
      const s = air.samples(10); if (!s.points.length) return { xHeight: s.xHeight, contrast: null };
      const A = (window as unknown as { __arcade: { draw: () => void } }).__arcade;
      air.hidden = true; A.draw(); const bg = grab(); air.hidden = false; A.draw(); const fgGl = grab();
      const dpr = air.canvas.width / host.clientWidth, ov = o.mode === 'page' ? air.canvas.getContext('2d')!.getImageData(0, 0, air.canvas.width, air.canvas.height) : null;
      const px = (im: ImageData, x: number, y: number) => { const i = (Math.round(y) * im.width + Math.round(x)) * 4; return [im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]]; };
      /** what the player sees at a point: the layer over the view (page), or the view with the layer in it (canvas) */
      const seen = (x: number, y: number) => { if (!ov) return px(fgGl!, x, y); const b = px(fgGl!, x, y), f = px(ov, x * dpr, y * dpr), a = f[3] / 255; return [0, 1, 2].map(i => f[i] * a + b[i] * (1 - a)); };
      const ratio = (f: number[], b: number[]) => { const L1 = lum(f[0], f[1], f[2]), L2 = lum(b[0], b[1], b[2]); return +((Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05)).toFixed(2); };
      // against its own surround (the edge, glow or paint the eye sets each letter against), and against the bare world behind it
      const ratios = s.points.map(p => ratio(seen(p.fx, p.fy), seen(p.ox, p.oy))), world = s.points.map(p => ratio(seen(p.fx, p.fy), px(bg!, p.fx, p.fy)));
      return { xHeight: s.xHeight, contrast: Math.min(...ratios), contrastWorld: Math.min(...world), ratios, world, points: s.points };

    },
  };
  (window as unknown as { __vlHudWorld?: unknown }).__vlHudWorld = api;
  return api;
}
export type HudWorld = ReturnType<typeof buildHudWorld>;
