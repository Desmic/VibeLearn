import * as T from 'three';

// A line the player says (task D1): what is typed or heard is lettered in the air beside the speaker as their own painted
// words (a brush stroke of the speaker's colour, the words inked on it, as kit/air-letters.ts paints a said line), never as
// a form field in view. Typing goes into an input that is kept out of sight (it is what brings up a phone's keyboard and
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
  ink: string; tint: string; mark: string; fellAlpha: number;
  /** the lettering's x-height (px), the widest the line may be (px and share of the view) */
  xHeight: number; maxWpx: number; maxW: number;
  /** what the empty line says (dim) */
  hint: string;
}
export type SayMark = 'fell' | 'fresh' | 'nonsense' | 'hidden' | null;

/** the browser's speech recognition, if it has one (Chrome's sends the audio to its maker's servers; this code sends nothing) */
export function recogniserClass(): (new () => any) | null {
  const w = window as any; return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function createSayLine(host: HTMLElement, camera: T.Camera, look: SayLook) {
  const cv = document.createElement('canvas'); cv.className = 'say-line'; const g = cv.getContext('2d')!;
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:6';
  host.appendChild(cv);
  // the input: focusable and typed into, never seen (a phone's keyboard comes up for it)
  const input = document.createElement('input');
  input.type = 'text'; input.className = 'say-input'; input.autocomplete = 'off'; input.spellcheck = false; input.setAttribute('autocapitalize', 'off'); input.setAttribute('aria-label', 'Say something');
  input.setAttribute('enterkeyhint', 'send'); input.maxLength = 160; input.tabIndex = -1;
  host.appendChild(input);
  let open = false, anchor: (() => T.Vector3 | null) | null = null, marks: SayMark[] = [], t = 0, listening = false, micOn = false, W = 0, H = 0, dpr = 1;
  let leaving = -1, sentText = '';
  const handlers = { send: (_: string) => {}, cancel: () => {}, change: (_: string) => {} };
  const stop = (e: Event) => e.stopPropagation();
  input.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); handlers.send(input.value); }
    else if (e.key === 'Escape') { e.preventDefault(); handlers.cancel(); }
  });
  input.addEventListener('keypress', stop);   // (keyup goes on: the game lets go of a key held when the line opened)
  input.addEventListener('input', () => handlers.change(input.value));
  // (a blur by the page's own taps elsewhere keeps the line open; the owner closes it)

  const font = (px: number) => `${look.face.weight} ${px.toFixed(1)}px "${look.face.family}", Georgia, serif`;
  const v = new T.Vector3();
  const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  let box = { x0: 0, y0: 0, x1: 0, y1: 0 }, micBox = { x: 0, y: 0, r: 0 };

  function draw() {
    const w = host.clientWidth, h = host.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (!open && leaving < 0) return;
    const text = open ? input.value : sentText;
    g.font = font(100); const xr = (g.measureText('x').actualBoundingBoxAscent || 48) / 100, px = look.xHeight / xr;
    g.font = font(px);
    const raw = text.split(/(\s+)/).filter(s => s.length && !/^\s+$/.test(s));
    const shown = raw.map((s, i) => marks[i] === 'hidden' ? '·'.repeat(Math.min(6, Math.max(3, s.length))) : s);
    const space = g.measureText(' ').width, maxW = Math.min(look.maxWpx, W * look.maxW);
    // lay the words out in rows
    const words: { s: string; w: number; x: number; row: number; i: number }[] = []; let x = 0, row = 0, bw = 0;
    shown.forEach((s, i) => { const ww = g.measureText(s).width; if (x > 0 && x + ww > maxW) { row++; x = 0; } words.push({ s, w: ww, x, row, i }); x += ww + space; bw = Math.max(bw, x - space); });
    const empty = !words.length, hintW = g.measureText(look.hint).width, lh = px * 1.45, rows = row + 1;
    const caretW = px * .5, micW = micOn ? px * 1.5 : 0, padX = px * .55;
    const blockW = Math.max(empty ? hintW : bw, px * 3) + caretW + micW + padX * 2, blockH = rows * lh + px * .35;
    // beside the speaker: above and to the right of the anchor, kept whole on screen and off the thumb's corner
    const a = anchor?.(); let ax = W * .5, ay = H * .45;
    if (a) { v.copy(a).project(camera); if (v.z < 1) { ax = (v.x * .5 + .5) * W; ay = (-v.y * .5 + .5) * H; } }
    let bx = ax + px * 1.2, by = ay - blockH - px * .8;
    if (bx + blockW > W - 8) bx = ax - px * 1.2 - blockW;
    bx = Math.min(W - 8 - blockW, Math.max(8, bx)); by = Math.min(H - 8 - blockH, Math.max(8, by));
    box = { x0: bx, y0: by, x1: bx + blockW, y1: by + blockH };
    const out = leaving >= 0 ? Math.min(1, leaving / .5) : 0, alpha = (open ? Math.min(1, t / .18) : 1) * (1 - out);
    g.save(); g.globalAlpha = alpha;
    // the stroke: one per row, the brush's body with lighter and deeper streaks, ragged ends
    const tint = new T.Color(look.tint), deep = tint.clone().multiplyScalar(.72), light = tint.clone().lerp(new T.Color('#ffffff'), .35);
    for (let r = 0; r < rows; r++) {
      const rw = r === row ? (empty ? hintW : x - space) + caretW + (r === row ? micW : 0) : Math.max(...words.filter(q => q.row === r).map(q => q.x + q.w));
      const x0 = bx, x1 = bx + Math.min(blockW, rw + padX * 2) * (open ? Math.min(1, t / .25) : 1) * (1 - out * .3), cy = by + r * lh + lh * .55, hb = px * 1.15;
      g.fillStyle = '#' + tint.getHexString(); g.beginPath();
      g.moveTo(x0 + hb * .3, cy - hb * .55);
      for (let k = 0; k <= 8; k++) { const u = k / 8; g.lineTo(x0 + (x1 - x0) * u, cy - hb * (.55 + (hash(r * 9 + k) - .5) * .12)); }
      g.quadraticCurveTo(x1 + hb * .4, cy, x1 - hb * .05, cy + hb * .5);
      for (let k = 8; k >= 0; k--) { const u = k / 8; g.lineTo(x0 + (x1 - x0) * u, cy + hb * (.52 + (hash(r * 7 + k + 3) - .5) * .14)); }
      g.quadraticCurveTo(x0 - hb * .35, cy, x0 + hb * .3, cy - hb * .55); g.fill();
      for (let k = 0; k < 6; k++) { const y = cy + (hash(r * 5 + k) - .5) * hb * .8; g.strokeStyle = k % 2 ? `rgba(${light.r * 255 | 0},${light.g * 255 | 0},${light.b * 255 | 0},.35)` : `rgba(${deep.r * 255 | 0},${deep.g * 255 | 0},${deep.b * 255 | 0},.3)`;
        g.lineWidth = 1 + hash(k + r) * 1.4; g.beginPath(); g.moveTo(x0 + (x1 - x0) * hash(k * 3 + r) * .3, y); g.lineTo(x0 + (x1 - x0) * (.6 + hash(k * 7) * .4), y + 1); g.stroke(); }
    }
    // the words, inked; marked words marked
    g.textBaseline = 'alphabetic';
    for (const q of words) {
      const wx = bx + padX + q.x, base = by + q.row * lh + lh * .55 + px * .42, m = marks[q.i];
      g.globalAlpha = alpha * (m === 'fell' ? look.fellAlpha : 1); g.fillStyle = look.ink; g.fillText(q.s, wx, base);
      g.strokeStyle = m === 'fell' ? look.ink : look.mark; g.lineWidth = Math.max(1.5, px * .09);
      if (m === 'fell') { g.beginPath(); g.moveTo(wx - 2, base - px * .38); g.lineTo(wx + q.w + 2, base - px * .3); g.stroke(); }
      else if (m === 'fresh') { g.setLineDash([2, 3]); g.beginPath(); g.moveTo(wx, base + px * .28); g.lineTo(wx + q.w, base + px * .28); g.stroke(); g.setLineDash([]); }
      else if (m === 'nonsense') { g.beginPath(); for (let k = 0; k <= q.w; k += 2) g.lineTo(wx + k, base + px * .3 + Math.sin(k * .6) * px * .08); g.stroke(); }
    }
    g.globalAlpha = alpha;
    if (empty && open) { g.globalAlpha = alpha * .55; g.fillStyle = look.ink; g.fillText(look.hint, bx + padX, by + lh * .55 + px * .42); g.globalAlpha = alpha; }
    // the caret, blinking, after the last word
    if (open && Math.floor(t * 2.2) % 2 === 0) { const cx = bx + padX + (empty ? 0 : x - space) + 2, cy = by + row * lh + lh * .55; g.fillStyle = look.ink; g.fillRect(cx, cy - px * .6, Math.max(1.5, px * .08), px * 1.15); }
    // the microphone mark at the stroke's end: a painted capsule on a stand; listening: rings
    if (micOn && open) {
      const mx = bx + blockW - padX - micW * .45, my = by + row * lh + lh * .55, r = px * .62; micBox = { x: mx, y: my, r: Math.max(22, r * 2.2) };
      g.fillStyle = look.ink; g.beginPath(); g.ellipse(mx, my - r * .25, r * .38, r * .62, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = look.ink; g.lineWidth = Math.max(1.5, px * .1); g.beginPath(); g.arc(mx, my - r * .1, r * .62, .2, Math.PI - .2); g.stroke();
      g.beginPath(); g.moveTo(mx, my + r * .52); g.lineTo(mx, my + r * .8); g.stroke();
      if (listening) for (let k = 0; k < 2; k++) { const u = (t * 1.2 + k * .5) % 1; g.globalAlpha = alpha * (1 - u) * .8; g.strokeStyle = look.ink; g.beginPath(); g.arc(mx, my - r * .2, r * (1 + u * 1.4), 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = alpha;
    } else micBox = { x: 0, y: 0, r: 0 };
    g.restore();
  }

  return {
    input, canvas: cv,
    get isOpen() { return open; },
    get text() { return input.value; },
    get box() { return { ...box }; },
    /** the microphone mark's centre and touch radius on screen (r 0: not shown) */
    get mic() { return { ...micBox }; },
    on(o: Partial<typeof handlers>) { Object.assign(handlers, o); },
    /** open the line beside `at` (focus goes to the input, so a keyboard comes up: call from the player's own tap or key) */
    /** `noKeys`: lettered and tapped into only (a phone's keyboard is not called up: words come from the owner's taps) */
    open(at: () => T.Vector3 | null, o: { mic?: boolean; text?: string; noKeys?: boolean } = {}) {
      open = true; anchor = at; t = 0; leaving = -1; micOn = !!o.mic; marks = []; input.value = o.text ?? '';
      if (!o.noKeys) try { input.focus({ preventScroll: true }); } catch { input.focus(); }
      handlers.change(input.value);
    },
    /** close it: `sent` keeps its words up a moment as they leave for the world */
    close(sent = false) {
      if (!open) return; open = false; listening = false; sentText = input.value; leaving = sent ? 0 : 0.35; input.value = ''; input.blur();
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
    onMic(x: number, y: number) { return micBox.r > 0 && Math.hypot(x - micBox.x, y - micBox.y) <= micBox.r; },
    tick(dt: number) { t += dt; if (leaving >= 0) { leaving += dt; if (leaving > .5) leaving = -1; } draw(); },
    dispose() { cv.remove(); input.remove(); },
  };
}
export type SayLine = ReturnType<typeof createSayLine>;

/** listen once with the browser's speech recognition: heard words as they come (`heard(text, final)`), then `end`. Returns a
 *  stop function, or null when there is no recogniser. `refused` when the player (or the browser) said no. */
export function listen(o: { lang?: string; heard: (text: string, final: boolean) => void; end: () => void; refused: (why: string) => void }) {
  const R = recogniserClass(); if (!R) return null;
  let rec: any;
  try { rec = new R(); } catch { return null; }
  rec.lang = o.lang ?? 'en-GB'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  rec.onresult = (e: any) => { let text = '', final = false; for (let i = 0; i < e.results.length; i++) { text += e.results[i][0].transcript; if (e.results[i].isFinal) final = true; } o.heard(text.trim(), final); };
  rec.onerror = (e: any) => { if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed' || e?.error === 'audio-capture') o.refused(e.error); };
  rec.onend = () => o.end();
  try { rec.start(); } catch { return null; }
  return () => { try { rec.stop(); } catch { /* already stopped */ } };
}
