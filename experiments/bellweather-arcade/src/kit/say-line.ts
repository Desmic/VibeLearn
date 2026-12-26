import * as T from 'three';
import { inputMode } from './input-mode';   // (task SB3, HN1-D3)
import { letterWord } from './hand';   // (task SB3)

// A line the player says (task D1; drawn in light by WH1): what is typed or heard is lettered in the air beside the speaker
// in their own light, never as a form field in view: a thread of light leaves the speaker's anchor (a ring on the chest, say) for
// where the words go, they stand on a tapering stroke of the speaker's colour, and round the letters there is only the dark
// of the air (their contrast on a bright sky), no box. The hint is lettered dim until the first line is sent; after that an
// empty line is its stroke and a breathing mote of light where the next word goes. Typing goes into an input that is kept out of sight (it is what brings up a phone's keyboard and
// takes a keyboard's keys, IME and paste); the input swallows every key it gets, so the game's shortcuts never fire while the
// player types. Enter sends, Escape lets it go.
// The owner marks words as it reads them (`marks`): a word that would fall out of what the speaker holds is struck through,
// a word the speaker never read is underlined with dots, a word it cannot read at all with a wave, a hidden word is dots.
// A microphone mark sits at the stroke's end when the page can listen (`listen`, the browser's own speech recognition, asked
// for only when that mark is tapped): heard words come into the line as they are heard, and stay editable before sending.
// Game-agnostic: the face, ink, colour and words come in as data.

export interface SayLook {
  face: { family: string; url: string; weight: number };
  /** the ink, the stroke's colour, the marks' colour (a word never read), a fallen word's alpha */
  ink: string; tint: string; mark: string; fellAlpha: number; /** (task FW1) a brush of shade behind the hint */ shade?: boolean;
  /** the lettering's x-height (px), the widest the line may be (px and share of the view) */
  xHeight: number; maxWpx: number; maxW: number;
  /** what the empty line says (dim) */
  hint: string;
}
export type SayMark = 'fell' | 'fresh' | 'nonsense' | 'hidden' | null;

/** the browser's speech recognition, if it has one (Chrome's sends the audio to its maker's servers; this code sends nothing) */
export function recogniserClass(): (new () => any) | null {
  const w = window as any; if (w.isSecureContext === false) return null;   // (task SB3, PH1-R10: a page the browser does not trust may not listen, so none is offered)
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** (task SB3) what the line keeps off when it opens, as boxes on the screen (its owner fills it: people, what is being said, what has just been made) */
export const sayGround: { /** (task SB3) everything he has made that is in the picture (hand-signs.ts) */ made?: () => { x0: number; y0: number; x1: number; y1: number }[]; /** (task SB3) what the words he may say keep off (city/play-guesses.ts) */ crowd?: () => { x0: number; y0: number; x1: number; y1: number }[]; rects: (() => { x0: number; y0: number; x1: number; y1: number }[]) | null; /** where the open line itself stands (null: none is open) */ box: { x0: number; y0: number; x1: number; y1: number } | null; /** (MI1-R10) nothing of an empty line is shown while this is true (somebody else's page is being read) */ hush: (() => boolean) | null; /** (task FW1) a tap (client x, y) is meant for his line: its marks, the line itself, his chest */ taps?: ((x: number, y: number) => boolean) | null; /** (task FW1) where his chest is in the picture, while a tap on it sends or opens (null: not to be tapped) */ chest?: (() => { x: number; y: number } | null) | null; /** (task FW1) px of room to keep under the line for what hangs from it */ under?: { w: number; h: number; /** where it hangs now */ row?: { x0: number; x1: number; y: number } | null } | null } = { rects: null, box: null, hush: null };

export function createSayLine(host: HTMLElement, camera: T.Camera, look: SayLook) {
  const cv = document.createElement('canvas'); cv.className = 'say-line'; const g = cv.getContext('2d')!;
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:6';
  host.appendChild(cv);
  // the input: focusable and typed into, never seen (a phone's keyboard comes up for it)
  const input = document.createElement('input');
  input.type = 'text'; input.className = 'say-input'; input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.setAttribute('aria-label', 'Say something');
  input.setAttribute('enterkeyhint', 'send'); input.maxLength = 160; input.tabIndex = -1;
  host.appendChild(input);
  let typedWas = '', typedAt = 0;   // (task SB3) what the line held when it was last drawn, and since when
  let open = false, anchor: (() => T.Vector3 | null) | null = null, marks: SayMark[] = [], t = 0, listening = false, micOn = false, W = 0, H = 0, dpr = 1;
  let leaving = -1, sentText = '', taught = false;
  let mine: typeof sayGround.box = null; const onScreen = host.style.visibility !== 'hidden';   // (task SB3: not the one that is only warmed)
  let spot = -1, spotAt = 0, spotT = 0, goX = 0, goY = 0;   // (task SB3)
  const handlers = { send: (_: string) => {}, cancel: () => {}, change: (_: string) => {} };
  const stop = (e: Event) => e.stopPropagation();
  // (task SB3, PH1-R12) the arrow keys always walk: they give the line's keys back to the game, and the line stays open with its words. Enter sends them, or,
  // with none yet, takes the keys again
  let keyed = false, step = 0, down = '';
  // (task SB3, BP1-D1b) `walking`: the keys were given to the game on purpose (an arrow, a held step). Lost in any other way, to a drag that looks round, say, they are still the line's:
  // the next letter takes them back
  let walking = false; input.addEventListener('focus', () => { walking = false; });   // (task SB3)
  /** (task FW1, W1226-JB1-12) nothing but walking letters stand in it: a tapped W left its letter, and from then on no held key walked him. A held one still does, held for a little longer than a slow typist holds the first letters of a word */
  const onlySteps = () => /^[wasd]+$/i.test(input.value);   // (task FW1)
  const toStep = (key: string, code: string) => { clearTimeout(step); if (!open || down !== code || input.value.toLowerCase() !== key.toLowerCase() && !onlySteps() /* (task FW1) */) return; input.value = ''; handlers.change(''); walking = true; input.blur(); window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true })); };   // (task SB3)
  const maybeStep = (e: KeyboardEvent) => { clearTimeout(step); if (/^Key[WASD]$/.test(e.code) && (!input.value || onlySteps() /* (task FW1) */) && !e.repeat && !e.isComposing && !e.ctrlKey && !e.altKey && !e.metaKey) { const { key, code } = e; down = code; step = window.setTimeout(() => toStep(key, code), input.value ? 420 : 260 /* (task FW1) */); } };   // (task SB3)
  input.addEventListener('keyup', e => { if (e.code === down) down = ''; });   // (task SB3)
  input.addEventListener('beforeinput', e => { if (e.inputType === 'insertLineBreak') { e.preventDefault(); handlers.send(input.value); } });   // (task SB3: a phone's keyboard whose send key is not told as Enter)
  input.addEventListener('keydown', e => {
    if (/^Arrow/.test(e.key) && !e.isComposing) { walking = true; input.blur(); return; }   // (task SB3: the key goes on, to the game)
    e.stopPropagation();
    // (PH1-R12, MI1-R1) the game opens this line by itself, and a player on her way holds W, A, S or D: a letter alone in the line and HELD is a step, not a word. It is rubbed out and the key goes to the game
    // (SB3-R23) a repeat of that key says the same sooner than the clock does, where the keyboard repeats fast
    if (e.repeat && down && e.code === down && onlySteps() && input.value.length > 1) { e.preventDefault(); return; }   // (task FW1) held after other walking letters: the clock says when it is a step, and no more letters come of it
    if (e.repeat && down && e.code === down && input.value.toLowerCase() === e.key.toLowerCase()) { e.preventDefault(); toStep(e.key, e.code); return; }   // (task SB3)
    maybeStep(e);   // (task SB3)
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); handlers.send(input.value); }
    else if (e.key === 'Escape') { e.preventDefault(); handlers.cancel(); }
  });
  const again = (e: KeyboardEvent) => {   // (task SB3)
    if (!open || !(keyed || onScreen) || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || document.activeElement?.matches('input,textarea,button,select,a')) return;
    // (BP1-D1) opened by a finger, so without the keys (no phone keyboard was wanted): the first letter of a real keyboard beside the screen gives the line the keys, and is written
    // (BP1-D1b) and so does the first letter after the line has lost them to a drag; with words already on it, any character
    const letter = (!keyed || !walking) && e.key.length === 1 && (/\p{L}|\p{N}/u.test(e.key) || !!input.value);   // (task SB3)
    if (letter) { keyed = true; e.stopPropagation(); input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); maybeStep(e); /* (task SB3, SB3-R20: held, this one is a step too) */ return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); handlers.cancel(); return; }   // (it lets the line go here too)
    if (e.key !== 'Enter' && e.key !== 'Backspace') return; keyed = true;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (input.value.trim()) { handlers.send(input.value); return; } }
    input.focus({ preventScroll: true });   // (Backspace takes the keys again too, and rubs out the last letter)
  };
  window.addEventListener('keydown', again, true);   // (task SB3)
  input.addEventListener('keypress', stop);   // (keyup goes on: the game lets go of a key held when the line opened)
  input.addEventListener('input', () => handlers.change(input.value));
  // (a blur by the page's own taps elsewhere keeps the line open; the owner closes it)

  const font = (px: number) => `${look.face.weight} ${px.toFixed(1)}px "${look.face.family}", "Segoe Print", Georgia, serif`;   // (task SB3: Segoe Print)
  const v = new T.Vector3();
  const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  let box = { x0: 0, y0: 0, x1: 0, y1: 0 }, micBox = { x: 0, y: 0, r: 0 };
  // (task SB3, HN1-D3, after HN1's lines) the small keyboard's mark, on a touch screen, past the microphone's: a phone shows its keyboard only for a finger's own touch, and his line is
  // opened by the game or without the keys. Tapped, the keyboard comes; the mark stays until a finger has asked for it on this line, and is there again when the keys are lost
  let keysBox = { x: 0, y: 0, r: 0 }, asked = false;
  const holds = () => document.activeElement === input;
  // (task SB3, SB3-R18, R21) `phone`: a finger has been used on this line, or a finger is this screen's first pointer. A phone's own keyboard sends key events too, which pass for a real keyboard's (kit/input-mode.ts),
  // so the line asks once and keeps the answer. `boardUp`: a phone's keyboard is up, told by the room it takes from the page (null: the page cannot tell); put away, the mark is there again, though the field still has the keys
  let phone = false, askedAt = 0, tall = 0, tallW = 0, boardUp: boolean | null = null;   // (task SB3)
  const tendBoard = () => { if (inputMode.touch) phone = true; const vv = window.visualViewport; if (!vv) { boardUp = null; return; } const h = vv.height * vv.scale; if (window.innerWidth !== tallW) { tallW = window.innerWidth; tall = h; } tall = Math.max(tall, h);   // (task SB3)
    const was = boardUp; boardUp = h < tall * .8; if (was && !boardUp) asked = false; };   // (task SB3)

  function draw() {
    const w = host.clientWidth, h = host.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!open && leaving < 0) { if (sayGround.box === mine) sayGround.box = mine = null; /* (task SB3) */ return; }
    const text = open ? input.value : sentText;
    if (open && !text && sayGround.hush?.()) { if (sayGround.box === mine) sayGround.box = mine = null; micBox = { x: 0, y: 0, r: 0 }; keysBox = { x: 0, y: 0, r: 0 }; return; }   // (task SB3, MI1-R10)
    // (WH1) sized as the town's speech is (kit/air-letters.ts): larger on a taller view (a desktop), as on a phone below 640 px
    const scale = T.MathUtils.clamp(H / 640, 1, 1.7);
    g.font = font(100); const xr = (g.measureText('x').actualBoundingBoxAscent || 48) / 100, px = look.xHeight * scale / xr;
    g.font = font(px);
    const raw = text.split(/(\s+)/).filter(s => s.length && !/^\s+$/.test(s));
    const shown = raw.map((s, i) => marks[i] === 'hidden' ? '·'.repeat(Math.min(6, Math.max(3, s.length))) : s);
    const space = g.measureText(' ').width, maxW = Math.min(look.maxWpx * scale, W * look.maxW);
    // lay the words out in rows
    const words: { s: string; w: number; x: number; row: number; i: number }[] = []; let x = 0, row = 0, bw = 0;
    shown.forEach((s, i) => { const ww = g.measureText(s).width; if (x > 0 && x + ww > maxW) { row++; x = 0; } words.push({ s, w: ww, x, row, i }); x += ww + space; bw = Math.max(bw, x - space); });
    // (WH1) the hint is taught, not kept: lettered (dim, in his light) until the first line he has sent, then the empty line is
    // only its stroke and the mote of light where the next word goes
    const empty = !words.length, hinting = empty && !taught, hintW = hinting ? g.measureText(look.hint).width : px * 1.6, lh = px * 1.5, rows = row + 1;
    const caretW = px * .5, keysOn = open && (phone || !onScreen /* (warmed) */) && !(asked && holds() && (boardUp !== false || t - askedAt < 1.5)) /* (task SB3, HN1-D3, SB3-R18, R21) */, markW = micOn ? px * 1.5 : 0, micW = markW + (keysOn ? Math.max(px * 1.9, 34) : 0), padX = px * .3;
    const blockW = Math.max(empty ? hintW : bw, px * 1.6) + caretW + micW + padX * 2, blockH = rows * lh + px * .35;
    // beside the speaker: above and to the right of the anchor, kept whole on screen and off the thumb's corner
    const a = anchor?.(); let ax = W * .5, ay = H * .45, seen = false;
    if (a) { v.copy(a).project(camera); if (v.z < 1) { ax = (v.x * .5 + .5) * W; ay = (-v.y * .5 + .5) * H; seen = true; } }
    // (task SB3: it lay across the people in the middle of the picture) the places it may stand, best first: over his shoulder on either side, low beside him
    // on either side, high over him. It takes the first that lies on nobody, and leaves it only when it has come to lie on much more than another would
    const room = open ? sayGround.under : null, wideW = Math.max(blockW, room?.w ?? 0), highH = blockH + (room?.h ?? 0);   // (task FW1) what is set out right under the line needs its place too
    const spots: [number, number][] = [[ax + px * 1.6, ay - highH - px * 1.1], [ax - px * 1.6 - wideW, ay - highH - px * 1.1], [ax + px * 2.4, ay + px * 1.7], [ax - px * 2.4 - wideW, ay + px * 1.7], [ax + px * 1.6, ay - highH - px * 4.6], [ax - px * 1.6 - wideW, ay - highH - px * 4.6]];   // (task FW1: wideW, highH)
    const vv = window.visualViewport, floor = open && phone && holds() && vv ? Math.min(H, vv.offsetTop + vv.height - host.getBoundingClientRect().top) : H;   // (task SB3, HN1-D3, SB3-R21: above a phone's keyboard, once that is up)
    const held = ([x, y]: [number, number]): [number, number] => [Math.min(W - 8 - wideW, Math.max(8, x)), Math.max(8, Math.min(floor - 8 - highH, y))] /* (task FW1) */;
    if (open && (spot < 0 || t - spotAt > .6)) { const R = sayGround.rects?.() ?? [], cost = spots.map((s, i) => { const [x, y] = held(s); let c = i * .5 + (i > 3 ? 2 : 0) + Math.hypot(x - s[0], y - s[1]) / px * .8;
        for (const r of R) c += Math.max(0, Math.min(x + wideW, r.x1) - Math.max(x, r.x0)) * Math.max(0, Math.min(y + highH, r.y1) - Math.max(y, r.y0)) / (px * px) * 1.5; /* (task FW1) */ return c; });
      const best = cost.indexOf(Math.min(...cost)); if (spot < 0) { spot = best; goX = goY = 0; } else if (best !== spot && cost[spot] > cost[best] + 5) { const [x0, y0] = held(spots[spot]), [x1, y1] = held(spots[best]); goX += x0 - x1; goY += y0 - y1; spot = best; } spotAt = t; }
    let [bx, by] = held(spots[Math.max(0, spot)]); { const k = Math.exp(-(t - spotT) * 7); spotT = t; goX *= k; goY *= k; bx += goX; by += goY; }   // (task SB3: it glides there)
    box = { x0: bx, y0: by, x1: bx + blockW, y1: by + blockH }; if (keyed || onScreen) sayGround.box = mine = box;   // (task SB3)
    const out = leaving >= 0 ? Math.min(1, leaving / .5) : 0, grow = open ? Math.min(1, t / .3) : 1, alpha = (open ? Math.min(1, t / .18) : 1) * (1 - out);
    const tint = new T.Color(look.tint), lightC = tint.clone().lerp(new T.Color('#ffffff'), .72), inkC = new T.Color(look.ink);
    const rgba = (c: T.Color, al: number) => `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${al})`;
    const markC = new T.Color(look.mark).lerp(new T.Color('#ffffff'), .35);
    g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
    // a thread of light from his chest ring to where his words go: the line is his, it leaves from the ring
    const rowY = (r: number) => by + r * lh + lh * .55, lineX0 = bx + padX, lineY = rowY(0) + px * .55;
    if (seen) {
      const ex = ax + (lineX0 - ax) * grow, ey = ay + (lineY - ay) * grow, cx = (ax + ex) / 2 + (ex > ax ? -1 : 1) * px * .4, cy = ey > ay + px ? (ay + ey) / 2 + px * .3 /* (task SB3: down to it, when it stands low) */ : Math.min(ay, ey) - px * .8;
      for (const [wd, al, blur] of [[px * .32, .22, px * .8], [Math.max(1.2, px * .1), .75, px * .3]] as const) {
        g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = blur; g.strokeStyle = rgba(wd > 2 ? tint : lightC, al); g.lineWidth = wd;
        g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke(); g.restore(); }
      g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px; g.fillStyle = rgba(lightC, .9); g.beginPath(); g.arc(ax, ay, Math.max(2, px * .22) * (1 + .15 * Math.sin(t * 5)), 0, Math.PI * 2); g.fill(); g.restore();
    }
    // the stroke of light each row stands on: thick in its middle, tapering to its ends, glowing in his colour
    const rowEnd = (r: number) => r === row ? (empty ? hintW : x - space) + caretW + micW : Math.max(...words.filter(q => q.row === r).map(q => q.x + q.w));
    for (let r = 0; r < rows; r++) {
      const x0 = lineX0 - px * .2, x1 = x0 + (rowEnd(r) + px * .4) * grow * (1 - out * .3), y = rowY(r) + px * .55, th = px * .16;
      const swash = () => { g.beginPath(); g.moveTo(x0, y + th * .2); g.quadraticCurveTo((x0 + x1) / 2, y - th * (1.6 + hash(r) * .6), x1, y - th * .4);
        g.quadraticCurveTo((x0 + x1) / 2, y + th * (.6 + hash(r + 3) * .4), x0, y + th * .2); g.fill(); };
      g.save(); g.shadowColor = rgba(inkC, .8); g.shadowBlur = px * .9; g.fillStyle = rgba(inkC, .35); swash(); g.restore();
      g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px * .6; g.fillStyle = rgba(tint, .95); swash(); g.restore();
    }
    // the words: first the air's dark round them (their contrast on a bright sky, never a box), then their light
    g.textBaseline = 'alphabetic';
    const letter = (s: string, wx: number, base: number, al: number, haloAl = al) => {
      g.save(); g.globalAlpha = alpha * haloAl; g.shadowColor = rgba(inkC, .95); g.shadowBlur = px * .75; g.fillStyle = rgba(inkC, .5); letterWord(g, s, wx, base, px, rgba(inkC, .5), dpr); letterWord(g, s, wx, base, px, rgba(inkC, .5), dpr); /* (task SB3) */ g.restore();
      g.save(); g.globalAlpha = alpha * haloAl; g.strokeStyle = rgba(inkC, .85); g.lineWidth = px * .15; g.strokeText(s, wx, base); g.restore();   // (task SB3, MI1-R12: an ink edge close round each letter, over pale paving and water)
      g.save(); g.globalAlpha = alpha * al; g.shadowColor = rgba(tint, .9); g.shadowBlur = px * .45; g.fillStyle = rgba(lightC, 1); letterWord(g, s, wx, base, px, rgba(lightC, 1), dpr); /* (task SB3) */ g.restore(); };
    { const now = words.map(q => q.s).join(' '); if (now !== typedWas) { typedWas = now; typedAt = t; } }   // (task SB3)
    for (const q of words) {
      const wx = bx + padX + q.x, base = rowY(q.row) + px * .32, m = marks[q.i];
      letter(q.s, wx, base, m === 'fell' ? look.fellAlpha : 1);
      g.strokeStyle = m === 'fell' ? rgba(lightC, 1) : rgba(markC, 1); g.lineWidth = Math.max(1.5, px * .09);
      if (m === 'fell') { g.beginPath(); g.moveTo(wx - 2, base - px * .38); g.lineTo(wx + q.w + 2, base - px * .3); g.stroke(); }
      else if (m === 'fresh') { g.setLineDash([2, 3]); g.beginPath(); g.moveTo(wx, base + px * .14); g.lineTo(wx + q.w, base + px * .14); g.stroke(); g.setLineDash([]); }
      // (task SB3, V5-48, V3-11: a red wave under it read as a spelling checker's) a word he does not hold does not hold together: grains of its own light come loose from its
      // letters and fall. Not while it is still being typed
      else if (m === 'nonsense' && (q !== words[words.length - 1] || t - typedAt > .6)) { const n = Math.max(4, Math.round(q.w / px * 3.2)); g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px * .3;
        for (let i = 0; i < n; i++) { const u = (t * (.34 + .22 * hash(i + 7)) + hash(i + 31)) % 1, gx = wx + q.w * ((i + .2 + .6 * hash(i + 3)) / n) + Math.sin(u * 5 + i) * px * .06, gy = base + px * (.02 + u * u * .85); g.fillStyle = rgba(lightC, .95 * (1 - u) * Math.min(1, u * 8)); g.beginPath(); g.arc(gx, gy, px * (.075 - .035 * u), 0, Math.PI * 2); g.fill(); } g.restore(); }   // (task SB3)
    }
    if (hinting && open && !look.shade) letter(look.hint, bx + padX, rowY(0) + px * .32, .85 * grow, grow); else if (hinting && open) {   // (task FW1: over patterned paving it was too dim to read) a loaded brush of shade drawn once behind it, wet in the middle and dry at its ends, then the words in full light
      g.save(); g.globalAlpha = alpha * grow; const y0 = rowY(0) + px * .02, x0 = bx + padX - px * .5, x1 = bx + padX + hintW + px * .5; for (const [wd, al, off] of [[px * 1.15, .3, 0], [px * .8, .3, px * .1], [px * .35, .22, -px * .42]] as const) { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, rgba(inkC, 0)); q.addColorStop(.14, rgba(inkC, al)); q.addColorStop(.86, rgba(inkC, al)); q.addColorStop(1, rgba(inkC, 0)); g.strokeStyle = q; g.shadowColor = rgba(inkC, .5); g.shadowBlur = px * .6; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0 + off + px * .1); g.quadraticCurveTo((x0 + x1) / 2, y0 + off - px * .12, x1, y0 + off); g.stroke(); } g.restore();   // (task FW1)
      letter(look.hint, bx + padX, rowY(0) + px * .32, grow, grow); }   // (task FW1)
    // where the next word goes: a mote of light, breathing
    if (open) { const cx = bx + padX + (empty ? (hinting ? hintW + px * .3 : px * .2) : x - space + px * .3), cy = rowY(row) - px * .05, b = walking && document.activeElement !== input ? 0 /* (task SB3: the keys are the game's now) */ : .55 + .45 * Math.sin(t * 4.4);
      g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px * .9; g.fillStyle = rgba(lightC, .5 + .5 * b); g.beginPath(); g.ellipse(cx, cy, Math.max(1.6, px * .1), px * .5, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    // the microphone mark at the stroke's end, drawn in light (no disc under it); listening: rings of light
    if (micOn && open) {
      const mx = bx + blockW - padX - micW + markW * .55, my = rowY(row) - px * .05, r = px * .62; micBox = { x: mx, y: my, r: Math.max(22, r * 2.2) };
      const mic = (c: string, lw: number) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(mx, my - r * .25, r * .3, r * .55, 0, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.arc(mx, my - r * .1, r * .62, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.moveTo(mx, my + r * .52); g.lineTo(mx, my + r * .8); g.stroke(); };
      g.save(); g.shadowColor = rgba(inkC, .95); g.shadowBlur = px * .7; mic(rgba(inkC, .55), Math.max(3, px * .3)); g.restore();
      g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px * .4; mic(rgba(lightC, 1), Math.max(1.5, px * .12)); g.restore();
      if (listening) for (let k = 0; k < 2; k++) { const u = (t * 1.2 + k * .5) % 1; g.globalAlpha = alpha * (1 - u) * .8; g.strokeStyle = rgba(lightC, 1); g.lineWidth = Math.max(1.5, px * .1); g.beginPath(); g.arc(mx, my - r * .2, r * (1 + u * 1.4), 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = alpha;
    } else micBox = { x: 0, y: 0, r: 0 };
    if (keysOn) {   // (task SB3, HN1-D3)
      const kx = bx + blockW - padX - (micW - markW) * .45, ky = rowY(row) - px * .05, w = px * 1.15, h = px * .74; keysBox = { x: kx, y: ky, r: Math.max(22, px * 1.3) };
      const keys = (c: string, lw: number) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(kx - w / 2, ky - h / 2, w, h, h * .24); g.stroke();
        for (const [ry, xs] of [[-.17, [-.3, -.1, .1, .3]], [.05, [-.2, 0, .2]]] as [number, number[]][]) for (const q of xs) { g.beginPath(); g.arc(kx + q * w, ky + ry * h, lw * .62, 0, Math.PI * 2); g.fill(); }
        g.beginPath(); g.moveTo(kx - w * .2, ky + h * .28); g.lineTo(kx + w * .2, ky + h * .28); g.stroke(); };
      g.save(); g.shadowColor = rgba(inkC, .95); g.shadowBlur = px * .7; keys(rgba(inkC, .55), Math.max(2.4, px * .22)); g.restore();
      g.save(); g.shadowColor = rgba(tint, 1); g.shadowBlur = px * .4; keys(rgba(lightC, 1), Math.max(1.2, px * .09)); g.restore();
    } else keysBox = { x: 0, y: 0, r: 0 };
    g.restore();
  }

  return {
    input, canvas: cv,
    get isOpen() { return open; },
    get text() { return input.value; },
    get box() { return { ...box }; },
    /** the microphone mark's centre and touch radius on screen (r 0: not shown) */
    get mic() { return { ...micBox }; },
    /** (task SB3, HN1-D3) the small keyboard's mark, the same */
    get keys() { return { ...keysBox }; },
    on(o: Partial<typeof handlers>) { Object.assign(handlers, o); },
    /** open the line beside `at` (focus goes to the input, so a keyboard comes up: call from the player's own tap or key) */
    /** `noKeys`: lettered and tapped into only (a phone's keyboard is not called up: words come from the owner's taps) */
    open(at: () => T.Vector3 | null, o: { mic?: boolean; text?: string; noKeys?: boolean } = {}) {
      open = true; asked = walking = false; try { phone = inputMode.touch || matchMedia('(pointer: coarse)').matches; } catch { phone = inputMode.touch; } /* (task SB3) */ spot = -1; spotT = 0; keyed = !o.noKeys; /* (task SB3) */ anchor = at; t = 0; leaving = -1; micOn = !!o.mic; marks = []; input.value = o.text ?? '';
      if (!o.noKeys) try { input.focus({ preventScroll: true }); } catch { input.focus(); }
      handlers.change(input.value);
    },
    /** close it: `sent` keeps its words up a moment as they leave for the world */
    close(sent = false) {
      if (!open) return; clearTimeout(step); /* (task SB3) */ open = false; listening = false; sentText = input.value; if (sent && sentText.trim()) taught = true; leaving = sent ? 0 : 0.35; input.value = ''; input.blur();
    },
    /** the marks shown now (tests) */
    get markList() { return marks.slice(); },
    /** what the owner read in the words (one mark per word, as split on spaces) */
    marks(m: SayMark[]) { marks = m.slice(); },
    /** put words in the line (heard ones), the player can still edit them */
    setText(s: string) { input.value = s; handlers.change(s); },
    set listening(on: boolean) { listening = on; },
    get listening() { return listening; },
    /** a point on screen is on the microphone mark */
    onMic(x: number, y: number) { const d = Math.hypot(x - micBox.x, y - micBox.y); return micBox.r > 0 && d <= micBox.r && !(keysBox.r > 0 && Math.hypot(x - keysBox.x, y - keysBox.y) < d); },   // (task SB3, HN1-D3: the nearer of the two marks)
    onKeys(x: number, y: number) { const d = Math.hypot(x - keysBox.x, y - keysBox.y); return open && keysBox.r > 0 && d <= keysBox.r && !(micBox.r > 0 && Math.hypot(x - micBox.x, y - micBox.y) <= d); },
    /** (task SB3, HN1-D3) take the keys: call it inside the finger's own pointerup, or a phone keeps its keyboard down */
    takeKeys() { if (!open) return; keyed = asked = true; askedAt = t; /* (task SB3) */ input.blur(); input.focus({ preventScroll: true }); input.setSelectionRange(input.value.length, input.value.length); },
    tick(dt: number) { t += dt; if (leaving >= 0) { leaving += dt; if (leaving > .5) leaving = -1; } tendBoard(); /* (task SB3) */ draw(); },
    dispose() { window.removeEventListener('keydown', again, true); /* (task SB3) */ cv.remove(); input.remove(); },
  };
}
export type SayLine = ReturnType<typeof createSayLine>;

// ── which English the recogniser is asked for (task AC1, 25 Dec: Desmic, "English mostly, with any accent") ──
// Most browsers list en-US whatever the player's accent, so the place the clock is set to is the better hint: a regional English
// the browser itself names wins, then the time zone's English, then the browser's first English, then en-GB as before.
// `?ear=en-NG` in the address overrides all of it (for trying a voice against another English).
const EAR_ZONES: [RegExp, string][] = [
  [/^Asia\/(Kolkata|Calcutta)$/, 'en-IN'], [/^Asia\/Karachi$/, 'en-PK'], [/^Asia\/Singapore$/, 'en-SG'], [/^Asia\/Manila$/, 'en-PH'], [/^Asia\/Hong_Kong$/, 'en-HK'],
  [/^Africa\/Lagos$/, 'en-NG'], [/^Africa\/Nairobi$/, 'en-KE'], [/^Africa\/Accra$/, 'en-GH'], [/^Africa\/Johannesburg$/, 'en-ZA'], [/^Africa\/Dar_es_Salaam$/, 'en-TZ'],
  [/^Australia\//, 'en-AU'], [/^Pacific\/Auckland$/, 'en-NZ'], [/^Europe\/London$/, 'en-GB'], [/^Europe\/Dublin$/, 'en-IE'],
  [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina)$/, 'en-CA'],
];
/** the English to ask the recogniser for: `en-IN`, `en-NG`, `en-US`... */
export function ownEnglish(fallback = 'en-GB'): string {
  let asked: string | null = null;
  try { asked = new URLSearchParams(location.search).get('ear'); } catch { /* no address to read */ }
  if (asked && /^en(-[A-Za-z]{2,4})?$/.test(asked)) return asked;
  const list: string[] = ((navigator.languages?.length ? navigator.languages : [navigator.language]) as string[]).filter(l => /^en\b/i.test(l || ''));
  const regional = list.find(l => /^en-[A-Za-z]{2}$/.test(l) && !/^en-(US|GB)$/i.test(l));
  if (regional) return regional;
  let zone = '';
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* no zone known */ }
  for (const [re, lang] of EAR_ZONES) if (re.test(zone)) return lang;
  return list.find(l => /^en-[A-Za-z]{2}$/.test(l)) ?? fallback;
}
/** the game may choose among the recogniser's guesses for a finished phrase (the one its own words fit best); none set: the first guess */
let pickHeard: ((guesses: string[]) => string) | null = null;
export function setHeardPicker(pick: ((guesses: string[]) => string) | null) { pickHeard = pick; }   // (task AC1)

/** listen once with the browser's speech recognition: heard words as they come (`heard(text, final)`), then `end`. Returns a
 *  stop function, or null when there is no recogniser. `refused` when the player (or the browser) said no. */
export function listen(o: { lang?: string; heard: (text: string, final: boolean) => void; end: () => void; refused: (why: string) => void }) {
  const R = recogniserClass(); if (!R) return null;
  let rec: any;
  try { rec = new R(); } catch { return null; }
  rec.lang = o.lang ?? ownEnglish(); rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 5;   // (task AC1) was en-GB and one guess
  rec.onresult = (e: any) => {   // (task AC1) a finished phrase comes with up to five guesses: the game's picker chooses among them
    let text = '', final = false;
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i]; let said: string = r[0].transcript;
      if (r.isFinal) { final = true; if (pickHeard && r.length > 1) { const all: string[] = []; for (let k = 0; k < r.length; k++) all.push(String(r[k].transcript).trim()); said = pickHeard(all) || said; } }
      text += (text && !/^\s/.test(said) && !/\s$/.test(text) ? ' ' : '') + said;
    }
    o.heard(text.trim(), final);
  };
  rec.onerror = (e: any) => { if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed' || e?.error === 'audio-capture') o.refused(e.error); };
  rec.onend = () => o.end();
  try { rec.start(); } catch { return null; }
  return () => { try { rec.stop(); } catch { /* already stopped */ } };
}
