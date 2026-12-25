// (task TG1) The last look: one small picture of the world where the player left it, kept on this device beside the first level's save
// (LEVEL_KEYS.look, src/save.ts). The title's glitch shows bands of it (src/title.ts). It is read from the game's own canvas straight after a
// frame is drawn, so nothing of the page (cards, menus) can be in it; the painted signs for his hands are left out too. It is asked for when the save is written: at a new place at the
// next frame, otherwise at most every EVERY seconds, and once more as he leaves. It never leaves the device.
// With nothing kept, the title asks for a picture of the city it stands in front of (`opening`), from where the film first looks into the court;
// it is held in memory only.
import { LEVEL_KEYS, levelRun, levelSave, levelSaved } from './save';
import { FILM } from './worlds/first-words-film';

const WIDE = 960, MOST = 180 * 1024, LEAST = 12 * 1024 /* a black or blank frame packs smaller than this: not a picture */, EVERY = 120 /* (supervisor, 26 Dec) was 20: one capture costs about 10 ms on its frame (the builder's look run at 1920x1080), a missed frame; a new place and leaving are the pictures that matter */;
interface LookGame { canvas: HTMLCanvasElement; /** one frame, now */ draw: () => void; /** the canvas shows the level as it is played */ may: () => boolean; /** the city stands behind the title */ behind: () => boolean;
  /** one frame from another place */ from: (p: readonly number[], look: readonly number[]) => void; /** the painted signs that show a hand what to do */ signs: () => { visible: boolean }[] }
let game: LookGame | null = null, wanted = false, busy = false, place = '', tookAt = -1e9, leaving = false, leftAt = -1e9, turn = 0;
let opening: ((url: string) => void) | null = null, openFrom = 0, signs: { visible: boolean }[] = [];
const FIRST = FILM.shots.find(s => s.id === 'rise')!.keys.at(-1)! as unknown as { p: number[]; l: number[] };   // (the film's first sight of the court)
const bytes = (url: string) => Math.round((url.length - url.indexOf(',') - 1) * .75);

function small(): HTMLCanvasElement | null {
  const c = game!.canvas; if (!c.width || !c.height) return null;
  const s = document.createElement('canvas'), w = Math.min(WIDE, c.width); s.width = w; s.height = Math.round(w * c.height / c.width);
  const x = s.getContext('2d'); if (!x) return null; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, s.width, s.height); return s;
}
function keep(url: string, at: string) {
  const n = bytes(url); if (n < LEAST) return;   // (the one before it stays)
  try { localStorage.setItem(LEVEL_KEYS.look, JSON.stringify({ at, when: Date.now(), pic: url })); } catch { forgetLook(); }   // (no room: none, rather than one of an earlier place)
}
/** packed beside the game, not in its frame */
function pack(s: HTMLCanvasElement, done: (url: string) => void, q = .82) {
  const mine = turn; busy = true;
  s.toBlob(b => { if (!b || mine !== turn) { busy = false; return; } if (b.size > MOST && q > .5) { pack(s, done, q - .2); return; }
    const r = new FileReader(); r.onloadend = () => { busy = false; if (mine === turn && typeof r.result === 'string') done(r.result); }; r.readAsDataURL(b); }, 'image/jpeg', q);
}
function leave(at: string) {   // (the page is going: everything now)
  turn++; busy = false; wanted = false; leftAt = performance.now();
  const up = game!.signs().filter(s => s.visible); for (const s of up) s.visible = false;
  try { game!.draw(); const s = small(); if (!s) return; let q = .82, url = s.toDataURL('image/jpeg', q); while (bytes(url) > MOST && q > .5) url = s.toDataURL('image/jpeg', q -= .2); keep(url, at); } catch (e) { console.info('[last look]', String(e)); } finally { for (const s of up) s.visible = true; }
}
levelSaved.told = at => {
  if (!game) return; const now = performance.now();
  if (leaving || document.visibilityState === 'hidden') { if (now - leftAt > 1500 && game.may()) leave(at); return; }
  if (at !== place || now - tookAt > EVERY * 1000) { place = at; wanted = true; signs = game.signs(); }
};
addEventListener('pagehide', () => { leaving = true; }, true); addEventListener('pageshow', () => { leaving = false; });

export function wireLook(g: LookGame) { game = g; openFrom = 0; }
/** straight after a frame, while the canvas can still be read (two questions a frame unless a picture is wanted) */
export function lookAfterFrame() {
  if (wanted) { if (busy || signs.some(s => s.visible) || !game?.may()) return; wanted = false; tookAt = performance.now(); const at = place, s = small(); if (s) pack(s, url => keep(url, at)); }
  else if (opening) { if (busy || !game?.behind() || ++openFrom < 40) return; const f = opening; opening = null;
    setTimeout(() => { if (!game?.behind()) return; game.from(FIRST.p, FIRST.l); const s = small(); if (s) pack(s, url => { if (bytes(url) >= LEAST) f(url); }); }, 0); }
}
/** no picture (a new run keeps the old one until its own first save writes over it: it lives as long as its save) */
function forgetLook() { turn++; busy = false; wanted = false; place = ''; try { localStorage.removeItem(LEVEL_KEYS.look); } catch { /* no storage */ } }

/** for the title: where he left the world; with nothing kept, the city behind the title as soon as it stands. `null` until it is there */
export function lastLook(): { readonly picture: ImageBitmap | null; readonly from: 'kept' | 'opening' | null } {
  let picture: ImageBitmap | null = null, from: 'kept' | 'opening' | null = null;
  const show = async (url: string, f: 'kept' | 'opening') => { const i = new Image(); i.src = url; await i.decode(); picture = await createImageBitmap(i); from = f; };
  const live = () => { opening = url => { void show(url, 'opening').catch(() => {}); }; };
  if (levelRun()) {
    let url: unknown = null; try { if (levelSave.load()) url = JSON.parse(localStorage.getItem(LEVEL_KEYS.look) || 'null')?.pic; } catch { /* none */ }
    if (typeof url === 'string' && url.startsWith('data:image/')) void show(url, 'kept').catch(live); else live();
  }
  return { get picture() { return picture; }, get from() { return from; } };
}
