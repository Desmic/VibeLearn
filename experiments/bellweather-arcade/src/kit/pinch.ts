// (task HN1) Two fingers that come together or go apart over an element: `by(ratio)` a step at a time (over 1: apart). A finger that
// landed on something else (a stick, a button) is not one of them, so a thumb walking and a thumb looking are never a pinch.
// `start` lets the page end the look that the first finger had begun; what the fingers do until both are up is not a tap.
// Game-agnostic.
export function createPinch(el: Element, o: { by: (ratio: number) => void; start?: () => void; end?: () => void; /** may a pinch begin now? */ free?: () => boolean; /** px the gap must change before it is a pinch */ slack?: number }) {
  const at = new Map<number, { x: number; y: number }>(); let gap = 0, on = false, spent = false;
  const wide = () => { const [a, b] = [...at.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const down = (e: PointerEvent) => { if (e.pointerType !== 'touch' || e.target !== el || at.size > 1) return; at.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (at.size === 2) gap = o.free && !o.free() ? 0 : wide(); };
  const move = (e: PointerEvent) => {
    const p = at.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (at.size < 2 || !gap) return; const w = wide();
    if (!on) { if (Math.abs(w - gap) < (o.slack ?? 10)) return; on = spent = true; gap = w; o.start?.(); }
    if (w > 8 && gap > 8 && w !== gap) o.by(w / gap); gap = w;
  };
  const up = (e: PointerEvent) => { if (!at.delete(e.pointerId)) return; if (on) { on = false; o.end?.(); } gap = 0; if (spent) e.stopPropagation(); if (!at.size) spent = false; };
  const L: [string, (e: PointerEvent) => void][] = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  for (const [n, f] of L) window.addEventListener(n, f as EventListener, true);
  return { get on() { return on; }, dispose() { for (const [n, f] of L) window.removeEventListener(n, f as EventListener, true); } };
}
