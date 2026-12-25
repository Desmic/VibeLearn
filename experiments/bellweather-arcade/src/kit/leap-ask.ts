// (task JG1, the whole file) The ways of asking for a leap, by thumb, by key and by pad. It draws nothing and puts no button on
// the screen; it says `pressed` (once), `held` (still asking) and `low` (let go early), which is all src/kit/leap.ts wants.
//   const ask = createLeapAsk({ stick, may, air, going, thumb: 'flick', keys: 'space', look });   each frame: ask.read(dt)
// Built BEFORE anything else that listens to the same key or finger, so that it hears them first.
// Thumb:
//   flick   the free thumb flicks up on the picture, from open ground or sky (a press that begins on a thing is the thing's: `onThing`); left down, it goes on asking, and turns the view as it always does
//   edge    no second thumb: the walking thumb at the rim, at an edge or before a low thing, is the leap; let go and thrown
//           again quickly, it is one on the spot; kept pushed, it goes on asking
//   second  a second finger set down still on the picture while the first one walks; left down, it goes on asking
//   both    flick and edge together: the walking thumb leaps off an edge, the free one leaps anywhere; whoever asked last is the one whose letting go counts
// Keys:
//   space   Space is the leap, on the press, always; `other` (his other hold) moves to the key `hold`
//   walk    Space is the leap on the press while he goes or is in the air; standing, a short Space is one as it is let go
//   own     a key of its own, `key`, on the press; Space is left alone
// Pad: one button, on the press, read from whoever reads the pad.

export type ThumbWay = 'flick' | 'edge' | 'second' | 'both';
export type KeyWay = 'space' | 'walk' | 'own';
export interface AskNumbers {
  /** a flick: this far up (px) within this time (s), this much more up than across */
  flick: { up: number; secs: number; steep: number };
  /** the walking thumb: this far out for this long (s) at an edge; let go and out again within `again` s */
  edge: { out: number; secs: number; again: number };
  /** a second finger: still (px) for this long (s) */
  second: { slack: number; secs: number };
  /** a key or a button let go sooner than this (s) is a short one; standing, a Space let go sooner than `stand` is a leap (`walk`) */
  short: number; stand: number;
}
export const ASK_NUMBERS: AskNumbers = { flick: { up: 30, secs: .2, steep: 1.5 }, edge: { out: .9, secs: .1, again: .2 }, second: { slack: 7, secs: .07 }, short: .13, stand: .22 };

export interface LeapAskOpts {
  /** the walking thumb's push, 0 … 1 long; null while no thumb is on the stick (the edge's rules are a thumb's: a pad's stick must answer null too) */
  stick: () => { x: number; y: number } | null;
  /** may he leap now (no scene, no open line or wheel, nobody carries him) */
  may: () => boolean;
  /** is he off the ground; is he walking or off the ground */
  air: () => boolean; going: () => boolean;
  /** (edge) is there an edge or a low thing just ahead the way he is pushed */
  ahead?: () => boolean;
  thumb: ThumbWay; keys: KeyWay;
  /** (own) the leap's key; (space) the key his other hold has moved to */
  key?: string; hold?: string;
  /** a finger's look, in px: a flick gives back what it had turned before it was known for one, and the finger left down goes on turning */
  look?: (dx: number, dy: number) => void;
  pad?: { button: number; held: (b: number) => number };
  /** a touch that is somebody else's from its start (the stick's own zone, a button) */
  not?: string;
  /** does a press at this spot of the screen begin ON a thing (a letter, a made thing, himself, the stick's own corner while the stick is hidden)? Then the finger is that thing's from its start and never asks for a leap */
  onThing?: (x: number, y: number) => boolean;
  numbers?: AskNumbers; now?: () => number;
}

export function createLeapAsk(o: LeapAskOpts) {
  const N = o.numbers ?? ASK_NUMBERS, now = o.now ?? (() => performance.now()), when = (e: Event) => o.now ? o.now() : e.timeStamp || performance.now() /* (the hand's own time: a slow frame must not make a flick slow) */, not = o.not ?? '.stick-zone,button,a,input,textarea,[role=dialog]';
  let thumb = o.thumb, keys = o.keys, pressed = false, low = false, by = '', heard = 0;
  const askFor = (who: string) => { pressed = true; low = false; by = who; heard++; };
  const letGo = (who: string, short = false) => { if (by !== who) return; by = ''; low = short; };

  // ── the free thumb ──
  const fingers = new Map<number, { x: number; y: number; at: number; lx: number; ly: number; asks: boolean; out: boolean }>();
  const walking = () => { const s = o.stick(); return !!s && Math.hypot(s.x, s.y) > .1; };
  const onDown = (e: PointerEvent) => { if (e.pointerType === 'mouse' || (e.target as Element | null)?.closest?.(not) || o.onThing?.(e.clientX, e.clientY)) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, at: when(e), lx: e.clientX, ly: e.clientY, asks: false, out: thumb === 'second' ? !walking() : false }); };
  const onMove = (e: PointerEvent) => {
    const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (f.asks) { o.look?.(e.clientX - f.lx, e.clientY - f.ly); f.lx = e.clientX; f.ly = e.clientY; e.stopImmediatePropagation(); return; }   // (the look this finger had is ours now: nobody turns the view twice)
    if ((thumb === 'flick' || thumb === 'both') && !f.out) {
      const secs = (when(e) - f.at) / 1000;
      if (secs > N.flick.secs || dy > 8 || Math.abs(dx) > N.flick.up) f.out = true;
      else if (-dy >= N.flick.up && -dy > Math.abs(dx) * N.flick.steep && o.may()) { f.asks = true; o.look?.(f.x - f.lx, f.y - f.ly); f.lx = e.clientX; f.ly = e.clientY; askFor('finger' + e.pointerId); e.stopImmediatePropagation(); return; }
    } else if (thumb === 'second' && Math.hypot(dx, dy) > N.second.slack) f.out = true;
    f.lx = e.clientX; f.ly = e.clientY;
  };
  const onUp = (e: PointerEvent) => { if (!fingers.delete(e.pointerId)) return; letGo('finger' + e.pointerId); };

  // ── keys. A key sent by the page itself (a pad's reader does so) is not a hand on the keyboard: it goes by ──
  const typing = () => { const f = typeof document === 'undefined' ? null : document.activeElement as HTMLElement | null; return !!f?.matches?.('input,textarea'); };
  let keyAt = 0, spaceAt = -1;
  const mine = (e: KeyboardEvent) => { e.preventDefault(); e.stopImmediatePropagation(); };
  const other = (type: 'keydown' | 'keyup') => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true, cancelable: true }));
  let lent = false;
  const onKey = (e: KeyboardEvent) => {
    if (!e.isTrusted || typing()) return; const asks = keys === 'own' ? (o.key ?? 'KeyF') : 'Space';
    if (keys === 'space' && e.code === (o.hold ?? 'KeyF')) { mine(e); if (!e.repeat) { lent = true; other('keydown'); } return; }
    if (e.code !== asks) return; if (e.repeat) { if (by === 'key') mine(e); return; }
    if (!o.may()) return;
    if (keys === 'walk' && !o.going()) { spaceAt = now(); return; }
    mine(e); keyAt = now(); askFor('key');
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (!e.isTrusted) return; if (lent && e.code === (o.hold ?? 'KeyF')) { lent = false; other('keyup'); return; }
    if (e.code !== (keys === 'own' ? (o.key ?? 'KeyF') : 'Space')) return;
    if (by === 'key') { letGo('key', (now() - keyAt) / 1000 < N.short); return; }
    if (spaceAt >= 0) { const s = (now() - spaceAt) / 1000; spaceAt = -1; if (s < N.stand && o.may()) { askFor('late'); letGo('late'); } }
  };
  const lost = () => { fingers.clear(); by = ''; spaceAt = -1; };
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', onDown, true); window.addEventListener('pointermove', onMove, true); window.addEventListener('pointerup', onUp, true); window.addEventListener('pointercancel', onUp, true);
    window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKeyUp, true); window.addEventListener('blur', lost);
  }

  // ── the walking thumb ──
  let outT = 0, wasOut = false, lastP = 0, offAt = -9, clock = 0, padWas = 0;
  return {
    /** once a frame, before the leap: what is asked now */
    read(dt: number) {
      clock += dt;
      if (thumb === 'second') for (const [id, f] of fingers) if (!f.asks && !f.out && (now() - f.at) / 1000 >= N.second.secs && walking() && o.may()) { f.asks = true; askFor('finger' + id); }
      if (thumb === 'edge' || thumb === 'both') {
        const s = o.stick(), P = s ? Math.hypot(s.x, s.y) : 0, out = P >= N.edge.out; outT = out ? outT + dt : 0;
        if (!s) { if (wasOut && lastP > .4) offAt = clock; wasOut = false; } lastP = P;   // (let go is the thumb LIFTED from a push; a quick turn about passes the middle and is no leap)
        if (out) { if (!wasOut && clock - offAt < N.edge.again && o.may()) askFor('stick'); wasOut = true; }
        if (by !== 'stick' && outT >= N.edge.secs && o.may() && !o.air() && o.ahead?.()) askFor('stick');
        if (by === 'stick' && P < .4) letGo('stick');
      }
      if (o.pad) { const h = o.pad.held(o.pad.button); if (h > 0 && !padWas && o.may()) askFor('pad'); else if (!h && padWas) letGo('pad', padWas < N.short); padWas = h; }
      const r = { pressed, held: by !== '', low }; pressed = false; return r;
    },
    /** which ways are on (a trial changes them while it is played) */
    get ways() { return { thumb, keys }; }, use(t: ThumbWay, k: KeyWay) { lost(); thumb = t; keys = k; },
    /** how many times it has been asked, and by what now (probes) */
    get heard() { return { n: heard, by }; },
    lost,
    stop() { if (typeof window === 'undefined') return; window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', onUp, true); window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKeyUp, true); window.removeEventListener('blur', lost); },
  };
}
export type LeapAskReader = ReturnType<typeof createLeapAsk>;
