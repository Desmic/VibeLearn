// (task FM1) Passing a scene on purpose. A brushed screen, a stray key or a tap changes nothing that lasts: it only shows, where the
// finger is, a ring that would close if it stayed. Held for `secs`, the ring closes, light comes in over the picture from its edges, and the
// scene is passed under that light. Let go before and all of it goes back. One hold at a time: the first finger, key or button down.
// Game-agnostic. The owner says when it counts (`when`) and what passing is (`onPass`).
//
//   const pass = holdToPass({ layer, onPass: () => scene.skip(), when: () => scene.playing });
//   window.addEventListener('pointerdown', pass.handle, true);  …or `listen: true`, and it listens for itself and keeps the touch from the game
//   pass.press('pad:a'); pass.release('pad:a');                  a button of a pad, or anything else that can be held
//   pass.end();                                                  the scene is over
//
// What is still held when the scene has been passed is not the next scene's: that same finger's or key's events are kept until it is let go.

export interface HoldToPassOpts {
  /** where the ring and the light are drawn (it must be seen while the scene plays); they take no touch */
  layer: HTMLElement;
  onPass: () => void;
  /** does a hold count now? asked at the press and all through it (absent: always) */
  when?: () => boolean;
  /** how long it is held, s */
  secs?: number;
  /** a finger that has gone this far (px) is brushing the screen, not holding it */
  drift?: number;
  /** a touch this near the frame's edge (px) is the hand that holds the phone */
  edge?: number;
  /** the ring's ink, and the light that comes in (r,g,b); `light: null`: the ring only */
  ink?: string; light?: string | null;
  /** where the ring stands for a key or a button (shares of the layer) */
  home?: [number, number];
  /** less motion: the ring does not grow, and nothing runs round it by itself */
  still?: () => boolean;
  /** how far it is, 0 … 1, each frame it changes (a sound that leans with it) */
  onHold?: (k: number) => void;
  /** listen on the window by itself, and keep what it hears from everything else while `when` is true */
  listen?: boolean;
}
export interface HoldToPass {
  /** give it an event; true: it was the start or the end of a hold */
  handle(e: Event): boolean;
  press(id: string, at?: { x: number; y: number }): void;
  release(id: string): void;
  /** how far the hold is, 0 … 1 */
  readonly k: number;
  readonly passed: boolean;
  end(): void;
}

/** keys that are the browser's, or that are only held with another one; Escape is for getting out of something else (task FM1, FM1-R8) */
const NOT_A_HOLD = /^(Shift|Control|Alt|Meta|AltGraph|CapsLock|NumLock|ScrollLock|Tab|ContextMenu|Escape|PrintScreen|Dead|Process|Unidentified|F\d+|Audio.*|Media.*|Browser.*|Launch.*)$/;
const KEPT = ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'keydown', 'keyup', 'click', 'contextmenu'];
const NS = 'http://www.w3.org/2000/svg';

export function holdToPass(o: HoldToPassOpts): HoldToPass {
  const secs = o.secs ?? 1.4, drift = o.drift ?? 44, edge = o.edge ?? 14, ink = o.ink ?? '255,250,236', light = o.light === undefined ? '255,244,228' : o.light, home = o.home ?? [.5, .8];
  const R = 34, svg = document.createElementNS(NS, 'svg'), veil = document.createElement('div');
  svg.setAttribute('viewBox', '-50 -50 100 100'); svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:132px;height:132px;margin:-66px;opacity:0;pointer-events:none;overflow:visible;z-index:2;filter:drop-shadow(0 0 5px rgba(20,14,30,.55))';
  veil.style.cssText = 'position:absolute;inset:0;opacity:0;pointer-events:none;z-index:1';
  // (drawn as by a brush: a broad soft stroke and a fine one a little off it, both from the top, clockwise)
  const arc = (r: number, w: number, a: number, off = 0) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${off} ${-r}A${r} ${r * .985} 0 1 1 ${off - .01} ${-r}`); p.setAttribute('pathLength', '1'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', `rgba(${ink},${a})`); p.setAttribute('stroke-width', String(w)); p.setAttribute('stroke-linecap', 'round'); svg.append(p); return p; };
  arc(R, 1.4, .34); const strokes = [arc(R, 5, .92), arc(R + 2.6, 1.5, .55, .8)], ghost = arc(R, 3, .5);
  const draw = (p: SVGPathElement, k: number) => { p.style.visibility = k > .004 ? 'visible' : 'hidden'; p.style.strokeDasharray = `${Math.min(1, k)} 2`; };
  let held: { id: string; x: number; y: number } | null = null, k = 0, seen = 0, echo = -1, raf = 0, was = 0, passed = false, over = false, lift = 0, last = -1;

  const allowed = () => !over && !passed && (o.when?.() ?? true);
  const start = (id: string, at?: { x: number; y: number }) => {
    if (held || !allowed()) return false; held = { id, x: at?.x ?? 0, y: at?.y ?? 0 }; echo = -1;
    if (!svg.isConnected) o.layer.append(veil, svg);
    const box = o.layer.getBoundingClientRect(), x = at ? at.x - box.x : box.width * home[0], y = at ? at.y - box.y : box.height * home[1];
    // (all of the ring stays in the frame, wherever the finger is)
    svg.style.left = `${Math.min(box.width - 58, Math.max(58, x)).toFixed(1)}px`; svg.style.top = `${Math.min(box.height - 58, Math.max(58, y)).toFixed(1)}px`; wake(); return true;
  };
  const stop = (id?: string) => { if (!held || (id !== undefined && held.id !== id)) return false; held = null; if (!passed && k < .6 && !o.still?.()) echo = 0; return true; };
  const wake = () => { if (!raf) { was = performance.now(); raf = requestAnimationFrame(frame); } };

  function frame() {
    raf = 0; const now = performance.now(), dt = Math.min(.1, (now - was) / 1000); was = now;   // (a page that stood still for a second has not been held for a second)
    if (held && !allowed()) held = null;
    if (passed) { lift += dt; svg.style.opacity = String(Math.max(0, 1 - lift / .25)); veil.style.opacity = String(Math.max(0, 1 - Math.max(0, lift - .12) / .75)); if (lift < .9) wake(); else gone(); return; }
    k = held ? Math.min(1, k + dt / secs) : Math.max(0, k - dt / .45);
    if (echo >= 0) { echo += dt / 1.15; if (echo > 1.25) echo = -1; }
    const show = held || echo >= 0 ? 1 : 0; seen += (show - seen) * (1 - Math.exp(-dt * (show ? 16 : 5)));
    svg.style.opacity = seen.toFixed(3); if (!o.still?.()) svg.style.transform = `scale(${(.9 + .1 * seen + .08 * k * k).toFixed(3)})`;
    for (const p of strokes) draw(p, k);
    draw(ghost, echo < 0 ? 0 : Math.max(k, Math.min(1, echo * echo * (3 - 2 * Math.min(1, echo)))));   // (let go too soon: what would have happened runs round once, faintly)
    if (light) { const q = k * k * (3 - 2 * k), inner = 100 - 125 * q; veil.style.opacity = k > .02 ? '1' : '0'; veil.style.background = `radial-gradient(ellipse 75% 75% at 50% 50%,rgba(${light},${Math.max(0, (q - .6) / .4).toFixed(3)}) ${Math.max(0, inner).toFixed(1)}%,rgba(${light},${Math.min(1, q * 1.7).toFixed(3)}) ${(inner + 62).toFixed(1)}%)`; }
    if (Math.abs(k - last) > .001) o.onHold?.(last = k);
    if (k >= 1 && held) { passed = true; keep(held.id); held = null; if (light) { veil.style.background = `rgb(${light})`; veil.style.opacity = '1'; } o.onPass(); wake(); return; }
    if (held || k > 0 || echo >= 0 || seen > .01) wake(); else { svg.style.opacity = '0'; veil.style.opacity = '0'; }
  }

  // ── what passed the scene is still down: it is nobody's until it is let go ──
  let unkeep: (() => void) | null = null, guard: ((e: Event) => boolean) | null = null;
  const idOf = (e: Event) => e instanceof KeyboardEvent ? 'key:' + e.code : e instanceof PointerEvent ? 'touch:' + e.pointerId : '';
  function keep(id: string) {
    if (!/^(key|touch):/.test(id)) return; let up = false;
    const f = (e: Event): boolean => { const mine = idOf(e) === id || ((e.type === 'click' || e.type === 'contextmenu') && id.startsWith('touch')); if (!mine) return false;
      if (e.type.endsWith('down') && !(e as KeyboardEvent).repeat) { off(); return false; }   // (pressed anew: a new thing said, and not ours)
      e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); if (/up$|cancel$/.test(e.type) && !up) { up = true; setTimeout(off, 120); } return true; };   // (the click comes after the finger is up)
    const off = () => { unkeep = null; guard = null; for (const n of KEPT) window.removeEventListener(n, f, true); window.removeEventListener('blur', off); };
    for (const n of KEPT) window.addEventListener(n, f, { capture: true, passive: false }); window.addEventListener('blur', off); unkeep = off; guard = f;
  }

  const handle = (e: Event): boolean => {
    if (guard?.(e)) return false;   // (the owner may hear it first and tell nobody else: the guard learns of it here)
    if (e instanceof KeyboardEvent) {
      if (e.type === 'keyup') return stop('key:' + e.code);
      if (e.type !== 'keydown' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || NOT_A_HOLD.test(e.key)) return false; return start('key:' + e.code);
    }
    if (!(e instanceof PointerEvent) || e.type === 'click') return false; const id = 'touch:' + e.pointerId;   // (Chrome's click is a PointerEvent too)
    if (e.type === 'pointerdown') { const b = o.layer.getBoundingClientRect(); if (e.button > 0 || (e.pointerType === 'touch' && Math.min(e.clientX - b.x, b.right - e.clientX, e.clientY - b.y, b.bottom - e.clientY) < edge)) return false; return start(id, { x: e.clientX, y: e.clientY }); }
    if (e.type === 'pointermove') { if (held?.id === id && Math.hypot(e.clientX - held.x, e.clientY - held.y) > drift) return stop(id); return false; }
    return e.type === 'pointerup' || e.type === 'pointercancel' ? stop(id) : false;
  };
  const own = (e: Event) => { if (!allowed() && !held) return; handle(e); e.stopImmediatePropagation(); if (e.cancelable && !(e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey || NOT_A_HOLD.test(e.key)))) e.preventDefault(); };
  const away = () => { stop(); echo = -1; };
  if (o.listen) for (const n of KEPT) window.addEventListener(n, own, { capture: true, passive: false });
  window.addEventListener('blur', away); document.addEventListener('visibilitychange', away);
  const gone = () => { cancelAnimationFrame(raf); raf = 0; svg.remove(); veil.remove(); };
  return {
    handle, press: (id, at) => { start(id, at); }, release: id => { stop(id); },
    get k() { return k; }, get passed() { return passed; },
    /** the scene is over (by itself, or passed: then the light that came in goes on lifting) */
    end() { if (over) return; over = true; held = null; if (o.listen) for (const n of KEPT) window.removeEventListener(n, own, { capture: true }); window.removeEventListener('blur', away); document.removeEventListener('visibilitychange', away); if (!passed) { unkeep?.(); gone(); } },
  };
}
