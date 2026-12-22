// The flight recorder: what the page did, second by second, and who asked for it. Opened with `?trace=1` it keeps the last
// 20,000 events in memory (`window.__vlTrace`); without the switch `trace` is an empty function and nothing below runs.
// Game-agnostic: what is worth recording, and its names, come from the caller. The watchers here cover what passes through the
// browser itself whatever asked for it: sound sources started, work given to the graphics card, animation clips, long frames,
// page errors. `tools/trace.mjs` reads a saved recording.

export interface TraceEntry {
  /** the caller's clock (seconds), milliseconds since the page opened, frames drawn */
  t: number; wall: number; frame: number;
  kind: string; what: string; data?: unknown;
  /** how many the same in a row this entry stands for (sound sources) */
  n?: number;
}
export type Trace = (kind: string, what: string, data?: unknown) => void;

/** the page was opened with the recorder on */
export const tracing = typeof location !== 'undefined' && new URLSearchParams(location.search).get('trace') === '1';

if (tracing) (Error as unknown as { stackTraceLimit: number }).stackTraceLimit = 40;   // (who asked: far enough up to leave the helpers)
const SIZE = 20000, ring: TraceEntry[] = [];
let head = 0, total = 0, clock: () => { t: number; frame: number } = () => ({ t: 0, frame: 0 });
const listeners: ((e: TraceEntry) => void)[] = [];
function record(kind: string, what: string, data?: unknown): TraceEntry {
  const c = clock(), e: TraceEntry = { t: +c.t.toFixed(3), wall: +performance.now().toFixed(1), frame: c.frame, kind, what };
  if (data !== undefined) e.data = data;
  if (ring.length < SIZE) ring.push(e); else { ring[head] = e; head = (head + 1) % SIZE; }
  total++; for (const f of listeners) f(e);
  return e;
}
/** write one event down (does nothing without the switch) */
export const trace: Trace = tracing ? record : () => { /* off */ };
/** where the caller's own clock and frame count are */
export function traceClock(fn: typeof clock) { clock = fn; }
/** each event as it is written (a live view) */
export function onTrace(fn: (e: TraceEntry) => void) { listeners.push(fn); }

const all = () => ring.length < SIZE ? ring.slice() : [...ring.slice(head), ...ring.slice(0, head)];
export const traceApi = {
  /** every event kept, oldest first */
  dump: all,
  /** events since the caller's clock read `t` */
  since: (t: number) => all().filter(e => e.t >= t),
  /** events within `secs` either side of `t` */
  around: (t: number, secs = 3) => all().filter(e => Math.abs(e.t - t) <= secs),
  /** the last `secs` seconds by the wall clock (it runs on while the page's own clock is held) */
  last: (secs: number) => { const w = performance.now() - secs * 1000; return all().filter(e => e.wall >= w); },
  clear() { ring.length = 0; head = 0; total = 0; },
  /** events written since the page opened, and how many were let go */
  get count() { return { total, kept: ring.length, lost: total - ring.length }; },
};

/** who called: the functions above this one, nearest first, as `file function:line` (this file left out) */
export function callers(n = 4, leaveOut?: RegExp): string[] {
  const out: string[] = [];
  for (const l of (new Error().stack ?? '').split('\n').slice(1)) {
    const m = l.match(/at (?:async )?(?:(.+?) \()?(?:[a-z]+:\/\/[^/]+)?\/?([^()]*?):(\d+):\d+\)?$/); if (!m) continue;
    const file = m[2].split('?')[0].replace(/^src\//, ''), fn = (m[1] ?? '').replace(/^Object\./, '');
    if (/kit\/trace\.|trace-wire\.|playwright|<anonymous>/.test(file) || leaveOut?.test(file + ' ' + fn)) continue;
    out.push(`${file}${fn ? ' ' + fn : ''}:${m[3]}`); if (out.length >= n) break;
  }
  return out;
}

const makers = new WeakMap<object, string>();
/** remember who made a thing (a solid, a light), for a later question */
export function markMaker(o: object, leaveOut?: RegExp) { if (tracing) makers.set(o, callers(2, leaveOut).join(' < ')); }
export const makerOf = (o: object) => makers.get(o) ?? null;

/** put `after` round a method of a live object: it is told the arguments, the result and the callers */
export function tap<O extends object>(o: O | null | undefined, name: string, after: (args: any[], result: any, by: string[]) => void, leaveOut?: RegExp) {
  const f = (o as any)?.[name]; if (typeof f !== 'function') return false;
  const wrapped = function (this: unknown, ...a: any[]) { const by = callers(5, leaveOut), r = f.apply(this, a); try { after(a, r, by); } catch { /* never the page's trouble */ } return r; };
  try { Object.defineProperty(o, name, { value: wrapped, writable: true, configurable: true, enumerable: true }); } catch { return false; }
  return true;
}

/** record a value each time it changes: `watch.add(kind, name, read)`, then `watch.tick()` once a frame */
export function watchValues() {
  const list: { kind: string; name: string; read: () => unknown; was: string | undefined; every: number; at: number }[] = []; let n = 0;
  return {
    /** `every`: look only each so many frames (a costly read) */
    add(kind: string, name: string, read: () => unknown, every = 1) { list.push({ kind, name, read, was: undefined, every, at: list.length }); },
    tick() {
      n++;
      for (const w of list) {
        if ((n + w.at) % w.every) continue;
        let v: unknown; try { v = w.read(); } catch { continue; }
        const s = JSON.stringify(v ?? null); if (s === w.was) continue;
        const from = w.was === undefined ? undefined : JSON.parse(w.was); w.was = s;
        if (from !== undefined || (v !== null && v !== undefined && v !== false)) trace(w.kind, w.name, { from, to: v ?? null });
      }
    },
  };
}

/** every sound source the page starts, whoever starts it, with its callers; the same asked for again within `join` ms adds to
 *  the count of the last one. `skip`: callers already recorded by name */
export function watchSound(skip?: (by: string[]) => boolean, join = 700) {
  if (!tracing || typeof AudioScheduledSourceNode === 'undefined') return;
  const last = new Map<string, { e: TraceEntry; wall: number }>();
  for (const P of [AudioScheduledSourceNode.prototype, AudioBufferSourceNode.prototype] as any[]) {
    if (!Object.prototype.hasOwnProperty.call(P, 'start')) continue;
    const start = P.start;
    P.start = function (...a: unknown[]) {
      const by = callers(6);
      if (!skip?.(by)) { const key = by.slice(0, 4).join('|'), l = last.get(key), now = performance.now(); if (l && now - l.wall < join) { l.e.n = (l.e.n ?? 1) + 1; l.wall = now; } else last.set(key, { e: record('source', by.find(b => !/ (tone|noise|osc|shaped|play|start|voice|bed)\b/.test(b)) ?? by[0] ?? '?', { by, in: typeof a[0] === 'number' && a[0] > 0 ? +(a[0] - this.context.currentTime).toFixed(2) : 0 }), wall: now }); }
      return start.apply(this, a);
    };
  }
}

type GlTally = Record<string, { n: number; ms: number; worst: number; of?: string }>;
/** what the page gives the graphics card, timed on the main thread: programs built and linked (by name), pictures sent (by size
 *  and source), and per call the time it held the page. `take()` hands over the tally since the last take. */
/** `whose(program)`: what is drawn with a program, asked once when it is built (so "built" names the thing, not only its material) */
export function watchGl(gl: any, whose?: (programs: object[]) => string[]) {
  let tally: GlTally = {}; const shaderName = new WeakMap<object, string>(), progName = new WeakMap<object, string>(), drawn = new WeakSet<object>(); let using: object | null = null, seq = 0;
  const built: object[] = [], sent: string[] = [];
  const src = (a: any[]) => { const s = a.find(x => x && typeof x === 'object'); if (!s) return ''; const name = s.currentSrc || s.src || s.constructor?.name || ''; return String(name).split('/').pop()!.slice(0, 60); };
  const size = (name: string, a: any[]) => { const i = name.includes('Sub') ? 4 : 3; const s = a.find(x => x && typeof x === 'object' && 'width' in x); return s ? `${s.width}x${s.height}` : typeof a[i] === 'number' ? `${a[i]}x${a[i + 1]}` : ''; };
  const time = (name: string, of?: (a: any[]) => string, done?: (a: any[], r: any, ms: number) => void) => {
    const f = gl[name]; if (typeof f !== 'function') return;
    gl[name] = function (...a: any[]) {
      const t0 = performance.now(), r = f.apply(gl, a), ms = performance.now() - t0, T = tally[name] ??= { n: 0, ms: 0, worst: 0 };
      T.n++; T.ms += ms; if (ms > T.worst) { T.worst = ms; if (of && ms > .5) T.of = of(a); }
      done?.(a, r, ms); return r;
    };
  };
  const named = (ps: object[]) => { let of: string[] = []; if (ps.length) try { of = whose?.(ps) ?? []; } catch { /* a name is only a help */ } return ps.map((p, i) => nameOf(p) + (of[i] ? ` for ${of[i]}` : '')); };
  const nameOf = (p: any) => progName.get(p) ?? '?';
  { const f = gl.shaderSource; gl.shaderSource = function (s: object, text: string) { const m = text.match(/#define SHADER_NAME (.+)/), t = text.match(/#define SHADER_TYPE (.+)/); shaderName.set(s, `${m?.[1]?.trim() || t?.[1]?.trim() || 'unnamed'}`); return f.call(gl, s, text); }; }
  { const f = gl.attachShader; gl.attachShader = function (p: object, s: object) { progName.set(p, `${shaderName.get(s) ?? 'unnamed'}#${progName.get(p)?.split('#')[1] ?? ++seq}`); return f.call(gl, p, s); }; }
  { const f = gl.useProgram; gl.useProgram = function (p: object | null) { using = p; return f.call(gl, p); }; }
  time('compileShader', a => shaderName.get(a[0]) ?? '');
  time('linkProgram', a => nameOf(a[0]), a => { built.push(a[0]); });
  for (const n of ['getProgramParameter', 'getProgramInfoLog', 'getActiveUniform', 'getActiveAttrib', 'getUniformLocation', 'getAttribLocation']) time(n, a => nameOf(a[0]));
  for (const n of ['getShaderInfoLog', 'getShaderParameter', 'getError', 'finish', 'flush', 'readPixels', 'clientWaitSync', 'getBufferSubData', 'getParameter', 'checkFramebufferStatus', 'generateMipmap', 'bufferData', 'bufferSubData', 'texStorage2D', 'texStorage3D', 'renderbufferStorageMultisample', 'blitFramebuffer', 'clear']) time(n, n === 'bufferData' ? a => typeof a[1] === 'number' ? a[1] + ' bytes' : (a[1]?.byteLength ?? 0) + ' bytes' : undefined);
  for (const n of ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'texSubImage3D', 'texImage3D']) time(n, a => `${size(n, a)} ${src(a)}`, (a, _r, ms) => { const s = size(n, a), [w, h] = s.split('x').map(Number); if (w * h >= 256 * 256 || ms > 2) sent.push(`${s} ${src(a)} ${ms.toFixed(1)}ms`); });
  // (a program's first draw is where some drivers really build it)
  for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) time(n, () => using ? nameOf(using) : '', (_a, _r, ms) => { if (using && !drawn.has(using)) { drawn.add(using); const T = tally.firstDraw ??= { n: 0, ms: 0, worst: 0 }; T.n++; T.ms += ms; if (ms > T.worst) { T.worst = ms; T.of = nameOf(using); } } });
  return {
    take() {
      const calls = Object.entries(tally).filter(([, v]) => v.ms > .3).sort((a, b) => b[1].ms - a[1].ms).slice(0, 8).map(([k, v]) => ({ call: k, n: v.n, ms: +v.ms.toFixed(1), worst: +v.worst.toFixed(1), ...(v.of ? { of: v.of } : {}) }));
      const ms = Object.entries(tally).reduce((a, [k, v]) => a + (k === 'firstDraw' ? 0 : v.ms), 0), firstDraws = tally.firstDraw?.n ?? 0;
      tally = {}; return { ms: +ms.toFixed(1), calls, firstDraws, built: named(built.splice(0)), sent: sent.splice(0) };
    },
  };
}

/** a frame gap longer than `over` ms: its length, what was written down inside it, what the graphics card was given, and which
 *  scripts held the page (Chrome's own account, which arrives a moment later as its own `script` event). Call tick() each frame. */
export function watchFrames(gl: ReturnType<typeof watchGl> | null, over = 33.5) {
  let lastAt = 0, lastCount = 0;
  try {
    new PerformanceObserver(l => { for (const e of l.getEntries() as any[]) {
      const scripts = (e.scripts ?? []).filter((s: any) => s.duration > 4).sort((a: any, b: any) => b.duration - a.duration).slice(0, 5).map((s: any) => `${s.duration.toFixed(0)}ms ${String(s.sourceURL).split('/src/').pop()!.split('?')[0]} ${s.sourceFunctionName || s.invoker}${s.forcedStyleAndLayoutDuration > 2 ? ` (layout ${s.forcedStyleAndLayoutDuration.toFixed(0)}ms)` : ''}`);
      trace('script', `${e.duration.toFixed(0)} ms`, { from: +e.startTime.toFixed(1), blocking: +(e.blockingDuration ?? 0).toFixed(0), render: e.renderStart ? +(e.startTime + e.duration - e.renderStart).toFixed(0) : 0, scripts });
    } }).observe({ type: 'long-animation-frame', buffered: true } as any);
  } catch { /* this browser does not say */ }
  return {
    tick() {
      const now = performance.now(), gap = lastAt ? now - lastAt : 0, G = gl?.take() ?? null, c = total;
      if (G && (G.built.length || G.sent.length)) trace('gpu', [G.built.length ? `${G.built.length} built` : '', G.sent.length ? `${G.sent.length} sent` : ''].filter(Boolean).join(', '), { built: G.built.slice(0, 40), sent: G.sent.slice(0, 20), ms: G.ms });
      if (gap > over) { const inside = lastCount < c ? all().slice(-(c - lastCount)).filter(e => e.kind !== 'script').slice(-12).map(e => `${e.kind}:${e.what}`) : [];
        trace('frame', `${gap.toFixed(0)} ms`, { gap: +gap.toFixed(1), from: +lastAt.toFixed(1), inside, ...(G ? { gpuMs: G.ms, calls: G.calls, built: G.built.length, firstDraws: G.firstDraws } : {}) }); }
      lastAt = now; lastCount = total;
    },
  };
}

/** page errors, refused promises, warnings and errors written to the console, a lost and a returned graphics context */
export function watchErrors(canvas?: HTMLCanvasElement) {
  if (!tracing) return;
  addEventListener('error', e => { if (e.message) trace('error', e.message, { at: `${(e.filename ?? '').split('/src/').pop()}:${e.lineno}` }); });
  addEventListener('unhandledrejection', e => trace('error', 'promise: ' + String(e.reason?.message ?? e.reason)));
  for (const k of ['error', 'warn'] as const) { const f = console[k]; console[k] = (...a: unknown[]) => { trace(k === 'error' ? 'error' : 'warn', a.map(x => typeof x === 'string' ? x : (x as Error)?.message ?? String(x)).join(' ').replace(/\s+/g, ' ').slice(0, 300)); f.apply(console, a); }; }
  canvas?.addEventListener('webglcontextlost', () => trace('error', 'graphics context lost'));
  canvas?.addEventListener('webglcontextrestored', () => trace('error', 'graphics context back'));
}

/** which clip each animated figure shows (the heaviest one playing), written down when it changes, for figures `seen` says are in
 *  view. Takes the mixer class's prototype; call tick() each frame. */
export function watchClips(mixerProto: any, nameOf: (root: any) => string, seen: (root: any) => boolean, every = 5) {
  const mixers = new Map<any, string>(), upd = mixerProto.update; let n = 0;
  mixerProto.update = function (dt: number) { if (!mixers.has(this)) mixers.set(this, ''); return upd.call(this, dt); };
  return { tick() {
    if (++n % every) return;
    for (const [m, was] of mixers) {
      const root = m.getRoot(); if (!seen(root)) continue;
      let best = '', bw = .05; for (const a of m._actions ?? []) { if (!a.isRunning() && !a.clampWhenFinished) continue; const w = a.getEffectiveWeight(); if (w > bw && a.blendMode !== 2501) { bw = w; best = a.getClip().name; } }
      if (best !== was) { mixers.set(m, best); if (was) trace('clip', nameOf(root), { from: was, to: best || '(none)' }); }
    }
  } };
}

/** the last few events in a corner, for a person watching (`tracehud=1`) */
export function traceView(host: HTMLElement, rows = 6, skip = /^(source|script|gpu)$/) {
  const el = document.createElement('pre'); el.style.cssText = 'position:absolute;left:6px;bottom:6px;margin:0;padding:5px 7px;z-index:9999;pointer-events:none;font:11px/1.35 Consolas,monospace;color:#fff;background:rgba(10,14,30,.72);white-space:pre;max-width:70%;overflow:hidden'; host.appendChild(el);
  const lines: string[] = [];
  onTrace(e => { if (skip.test(e.kind)) return; lines.push(`${e.t.toFixed(1).padStart(7)}  ${e.kind.padEnd(7)} ${e.what} ${e.data ? JSON.stringify(e.data).slice(0, 90) : ''}`); if (lines.length > rows) lines.shift(); el.textContent = lines.join('\n'); });
}
