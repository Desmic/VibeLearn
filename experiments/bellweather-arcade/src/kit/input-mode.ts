// Which kind of player is holding the game right now: 'touch' (a phone: a thumb
// stick and taps) or 'desktop' (keyboard and mouse: WASD, E to act, keys for
// choices). It follows the last input used, so a laptop with a touch screen
// switches cleanly. Sets html[data-input] so styles can show the right glyphs
// (a tap ring or a key cap), and tells listeners when it changes.
// (task HN1) What tells a real keyboard from the one a phone draws on its screen:
//   - a key on a real keyboard has a place, and the browser names it (`code`: 'KeyA', 'Enter'); a drawn key mostly has none ('')
//   - a drawn keyboard is up only while a text field has the keys. So with 'touch' in use, a key that goes into a field says nothing
//     about the player's hands, whatever it calls itself; a key pressed with no field in use can only be a real one
//   A tablet with a keyboard case: typing in a field leaves 'touch' as it is, the first key outside one (a step with W) makes it
//   'desktop', the next touch makes it 'touch' again.
//   A key the page itself sent (a pad's button does that) is nobody's keyboard. A pad is kept beside the two: `pad`, html[data-pad].
// Game-agnostic.
export type InputMode = 'touch' | 'desktop';
/** (task HN1) a pad is in use: beside the two, since what is drawn for 'touch' or 'desktop' stays right for the screen the pad is beside */
let padNow = false; const setPad = (on: boolean) => { if (on === padNow) return; padNow = on; if (on) document.documentElement.dataset.pad = '1'; else delete document.documentElement.dataset.pad; for (const f of listeners) f(mode); };   // (task HN1)
const inField = () => !!(document.activeElement as HTMLElement | null)?.matches?.('input,textarea,[contenteditable]');   // (task HN1)
let mode: InputMode = (() => { try { return matchMedia('(pointer: coarse)').matches ? 'touch' : 'desktop'; } catch { return 'desktop'; } })();
const listeners = new Set<(m: InputMode) => void>();
const set = (m: InputMode) => { if (m === mode) return; mode = m; document.documentElement.dataset.input = m; for (const f of listeners) f(m); };
if (typeof window !== 'undefined') {
  document.documentElement.dataset.input = mode;
  window.addEventListener('pointerdown', e => { if (e.isTrusted) setPad(false); }, { capture: true, passive: true });   // (task HN1)
  window.addEventListener('pointerdown', e => set(e.pointerType === 'mouse' ? 'desktop' : 'touch'), { capture: true, passive: true });
  window.addEventListener('keydown', e => {
    if (!e.isTrusted) return; setPad(false);   // (task HN1)
    if (!e.code || e.key === 'Unidentified' || (mode === 'touch' && inField())) return;   // (task HN1, from SB3's note) a phone's own keyboard: it hid the thumb stick and turned every sign to a key cap
    if (!e.repeat && e.key !== 'Escape') set('desktop');
  }, { capture: true, passive: true });
}
export const inputMode = {
  get current() { return mode; },
  get touch() { return mode === 'touch'; },
  /** (task HN1) */ get pad() { return padNow; }, usePad() { setPad(true); },
  onChange(f: (m: InputMode) => void) { listeners.add(f); return () => listeners.delete(f); },
};
