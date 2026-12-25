// (task ST4: this whole file) W1226-JB1-11: the ring that already means "get on" in the court (city/ride-place.ts), on the thing that waits for him over
// the water: E, a pad's own button, or a touch on the ring or on the thing itself. It is on the thing, and it is gone while he writes or rides.
import * as T from 'three';
import { handTouchMark } from '../city/ride-place';
import { viewAt } from '../kit/inward-ring';

export function waitingMark(o: { scene: T.Scene; camera: T.Camera }, L: { size: number; least: number; toward: number; tap: number }, go: () => void) {
  const mark = handTouchMark(), at = new T.Vector3(), view = new T.Vector3(), p = new T.Vector3(); let on = false, seen = false, wide = 0; mark.root.name = 'waiting-mark'; o.scene.add(mark.root);
  const typing = () => !!(document.activeElement as HTMLElement | null)?.matches?.('input,textarea') || !!document.querySelector('.context-act:not([hidden]), #app.is-paused');
  window.addEventListener('keydown', e => { if (!on || e.code !== 'KeyE' || e.repeat || e.ctrlKey || e.altKey || e.metaKey || typing()) return; e.preventDefault(); on = false; go(); });
  window.addEventListener('pointerdown', e => {
    if (e.defaultPrevented) return;   // (his chest, the wheel and the words round him have taken this press already)
    const stick = !!(e.target as Element | null)?.closest?.('.stick-zone'); if (!on || !seen || !stick && !(e.target instanceof HTMLCanvasElement)) return;
    const b = (stick ? document.getElementById('world')! : e.target as Element).getBoundingClientRect(), near = (w: T.Vector3, r: number) => { view.copy(w).project(o.camera); return view.z < 1 && Math.hypot(e.clientX - b.left - (view.x * .5 + .5) * b.width, e.clientY - b.top - (.5 - view.y * .5) * b.height) < r; };
    const V = viewAt(o.camera, p, view); if (!near(at, L.tap) && !near(p, Math.max(L.tap, wide / V.h * b.height * .5))) return;
    // (a quick, still press is a touch; a drag begun here still turns the view, and over the thumb stick's corner a push is still the stick's)
    const t0 = performance.now(), up = (u: PointerEvent) => { if (u.pointerId !== e.pointerId) return; window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', up, true); if (on && u.type === 'pointerup' && performance.now() - t0 < 350 && Math.hypot(u.clientX - e.clientX, u.clientY - e.clientY) < 12) { on = false; go(); } };
    window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  }, true);
  return {
    get on() { return seen; },
    /** `thing`: where it hangs and how large it is (m), or null: nothing waits */
    tick(dt: number, thing: { at: T.Vector3; radius: number } | null, him: T.Vector3) {
      on = !!thing; if (thing) { p.copy(thing.at); wide = thing.radius; const d = Math.hypot(him.x - p.x, him.z - p.z) || 1, k = Math.min(.6, (thing.radius + L.toward) / d); at.set(p.x + (him.x - p.x) * k, p.y - .15, p.z + (him.z - p.z) * k); }
      const V = viewAt(o.camera, at, view); seen = on && view.z <= -.8;   // (E takes him whichever way he looks; the ring is drawn where he sees it)
      mark.root.position.copy(at); mark.root.quaternion.copy(o.camera.quaternion); mark.size(Math.max(L.least, L.size * V.h)); mark.tick(dt, seen);
    },
  };
}
