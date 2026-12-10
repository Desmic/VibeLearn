// Frame-rate benchmark: the same camera views, the same seconds, every time, so a
// build can be compared with another on one device, and one device with another
// (laptop vs the Galaxy F15). Open the game with `bench=1` in its address
// (`#bench=1` on the hosted copy; add `quality=medium|high`, `adaptive=0` to fix
// the resolution). It waits for the world to settle, visits each view, and shows a
// table on screen (and in `window.__vlBench`, and the console as `[bench]`).
//   bench=1     the quick run: the views marked quick, then the resolution sweep
//   bench=full  every view the game lists (across reloads: one stage per place)
//   bench=cost  on the two heaviest views, each effect switched off in turn: what it costs
//   bench=show  shows the last finished run again
//   bench=soak  the heaviest view held for `soakmin` minutes (15), fps every 30 s and the battery: heat and drain
//   bench=load  the page's load marks (files in, world built, shaders compiled, first frame, title), then a reload (warm)
// bench=1/full also count what each view draws (the top objects by draws and triangles) and estimate render-target MB.
// Game-agnostic: a game supplies its views (where to stand, which stage/reload they need),
// its effect switches and how to reload into a stage. The pure parts are tested in kittest.

export interface BenchView {
  name: string; go: () => void | Promise<void>; leave?: () => void;
  /** the view's area has finished loading and dressing (the game's own signal, never a timer): the bench waits for it before
   *  measuring and records that it did. Absent: the view names no area (the town is there from the first frame). */
  ready?: () => boolean;
}
export interface BenchRow {
  view: string; fps: number; medianMs: number; p90Ms: number; costMs: number; res: number; draws: number; tris: number;
  /** longest frame and frames over 50 ms while measuring; longest frame while entering (warming) */
  maxMs: number; hitches: number; enterMaxMs: number;
  /** shader programs in use, and how many were compiled on entering this view */
  programs: number; compiled: number; stage: string; reached: boolean;
  /** the top objects by draws and triangles in this view (bench=1/full), and the render-target memory estimate then */
  census?: Census | null; rtMB?: number | null;
  /** NaN or infinite pixels in the scene image over a few frames (null: no probe). Any is a rendering fault: on a
   *  real GPU one such pixel, spread by the glow, blanked whole frames (20 Nov). Software rendering never shows them. */
  bad?: number | null;
  /** the area was fully loaded and dressed when this view was measured (true), or still filling in (false: ignore the
   *  row); null: the view names no area. `loadedMs`: how long the bench waited for it after arriving (P0-A, review E: the
   *  Blossom meadow kit arrives after the first frame, and a sample taken then measured the wrong scene) */
  loaded?: boolean | null; loadedMs?: number | null;
}
export interface SweepRow { res: number; fps: number[]; meanFps: number; worstP90Ms: number; views?: string[] }
export interface CostEffect { effect: string; ms: number; savedMs: number; gpuMs: number | null; savedGpuMs: number | null; fps: number }
export interface CostRow { view: string; res: number; method: string; baseMs: number; baseGpuMs: number | null; base: { fps: number }; effects: CostEffect[];
  /** which column to read: 'gpu' (timer queries), 'frame' (frame times off the refresh step), 'none' (frames stayed on one step: not separable) */
  headline?: 'gpu' | 'frame' | 'none'; snappedFps?: number | null }
export interface BenchSwitch { name: string; set: (on: boolean) => void; available?: () => boolean }
export interface BenchStageSpec { id: string; views: BenchView[] }
export type BenchMode = 'quick' | 'full' | 'cost' | 'soak';
/** what one view draws: the objects with the most draw calls and the most triangles, and the totals per pass target */
export interface CensusEntry { name: string; draws: number; tris: number }
export interface Census { byDraws: CensusEntry[]; byTris: CensusEntry[]; passes: CensusEntry[] }
/** bench=soak: one sample per step (fps over the step, the battery where the browser tells it) */
export interface SoakRow { min: number; fps: number; p90Ms: number; res: number; battery: number | null; charging: boolean | null }

export interface BenchResult {
  label: string; gpu?: string; gpuClass?: string; tier?: string; build?: string; mode: BenchMode;
  screen: [number, number, number]; where: string; awake: string; valid: boolean; hiddenSeen: boolean;
  rows: BenchRow[]; meanFps: number; meanCostMs: number; sweep: SweepRow[]; cost: CostRow[];
  refreshHz: number; recommendation: string[]; at: string; version: 2;
  /** render targets and the canvas, estimated (MB) when the run ended */
  memory?: MemoryEstimate | null;
  /** bench=soak: the view held, for how long, and a sample per step */
  soak?: { view: string; minutes: number; rows: SoakRow[] } | null;
}

// ── pure parts: memory, census, load, soak ──────────────────────────────────

/** a render target as far as memory goes (three's numbers: type 1009 byte, 1016 half float, 1015 float; format 1023
 *  RGBA, 1030 RG, 1028 red) */
export interface TargetDesc { w: number; h: number; samples: number; type: number; format: number; count: number; depth: boolean; depthTex: boolean; cube?: boolean }
export interface MemoryEstimate { targetsMB: number; targets: number; canvasMB: number; biggest: { size: string; mb: number }[] }
const BYTES_PER_CHANNEL: Record<number, number> = { 1009: 1, 1010: 1, 1016: 2, 1015: 4, 1013: 4, 1014: 4 };
const CHANNELS: Record<number, number> = { 1023: 4, 1030: 2, 1028: 1, 1022: 3 };
/** bytes a render target holds on the GPU (an estimate: mipmaps and driver padding left out). With MSAA (WebGL 2) each
 *  colour texture has a multisampled renderbuffer beside it, and the depth is a multisampled renderbuffer (plus the
 *  resolved depth texture when one is asked for); without, a depth texture or a depth renderbuffer, 4 bytes a pixel */
export function targetBytes(d: TargetDesc): number {
  const px = d.w * d.h * (d.cube ? 6 : 1), s = d.samples > 0 ? d.samples : 0;
  const colour = (BYTES_PER_CHANNEL[d.type] ?? 1) * (CHANNELS[d.format] ?? 4) * Math.max(1, d.count);
  const depth = d.depth ? (s ? 4 * s + (d.depthTex ? 4 : 0) : 4) : 0;
  return px * (colour * (1 + s) + depth);
}
/** bytes of the canvas's drawing buffers: front and back colour and depth-stencil; with antialias the 4x multisampled
 *  colour and depth beside them (an estimate: browsers differ) */
export const canvasBytes = (w: number, h: number, antialias: boolean) => w * h * (12 + (antialias ? 32 : 0));
export function memoryEstimate(targets: TargetDesc[], canvas: { w: number; h: number; antialias: boolean } | null): MemoryEstimate {
  const MB = 1048576, sized = targets.map(t => ({ size: `${t.w}x${t.h}${t.samples ? ' MSAA' + t.samples : ''}${t.cube ? ' cube' : ''}`, mb: targetBytes(t) / MB })).sort((a, b) => b.mb - a.mb);
  return { targetsMB: +sized.reduce((n, t) => n + t.mb, 0).toFixed(1), targets: targets.length, canvasMB: canvas ? +(canvasBytes(canvas.w, canvas.h, canvas.antialias) / MB).toFixed(1) : 0,
    biggest: sized.slice(0, 4).map(t => ({ size: t.size, mb: +t.mb.toFixed(1) })) };
}
export const fmtMemory = (m: MemoryEstimate) => `render targets ~${m.targetsMB} MB in ${m.targets} (largest ${m.biggest.map(b => `${b.size} ${b.mb}`).join(', ') || 'none'}) + canvas ~${m.canvasMB} MB (estimates)`;

/** the census of one frame from every draw (name, draws, triangles): summed by name, the top n by draws and by
 *  triangles; `passes` sums by the pass (render target) the draws went to */
export function censusTop(draws: { name: string; pass: string; draws: number; tris: number }[], n = 10): Census {
  const sum = (key: 'name' | 'pass') => { const m = new Map<string, CensusEntry>(); for (const d of draws) { const e = m.get(d[key]) ?? { name: d[key], draws: 0, tris: 0 }; e.draws += d.draws; e.tris += d.tris; m.set(d[key], e); } return [...m.values()]; };
  const names = sum('name');
  return { byDraws: [...names].sort((a, b) => b.draws - a.draws || b.tris - a.tris).slice(0, n), byTris: [...names].sort((a, b) => b.tris - a.tris || b.draws - a.draws).slice(0, n), passes: sum('pass').sort((a, b) => b.draws - a.draws) };
}
const kilo = (n: number) => n >= 1000 ? (n / 1000).toFixed(n >= 1e5 ? 0 : 1) + 'k' : String(n);
export const fmtCensus = (view: string, c: Census) => [`${view}: passes ${c.passes.map(p => `${p.name} ${p.draws} dr ${kilo(p.tris)} tri`).join(' · ')}`,
  `  most draws: ${c.byDraws.map(e => `${e.name} ${e.draws}`).join(', ')}`,
  `  most tris:  ${c.byTris.map(e => `${e.name} ${kilo(e.tris)}`).join(', ')}`].join('\n');

/** bench=load: the game's performance marks (ms since the page began to load), in time order, each with the gap from
 *  the one before; `fetched` is when the last file the page asked for before the first frame arrived */
export interface LoadMark { name: string; ms: number; gapMs: number }
export function loadTable(marks: { name: string; startTime: number }[], fetched?: { ms: number; files: number; kb: number } | null): LoadMark[] {
  const all = [...marks.map(m => ({ name: m.name, ms: m.startTime })), ...(fetched ? [{ name: `files in (${fetched.files} files, ${Math.round(fetched.kb)} KB over the network)`, ms: fetched.ms }] : [])].sort((a, b) => a.ms - b.ms);
  return all.map((m, i) => ({ name: m.name, ms: Math.round(m.ms), gapMs: Math.round(m.ms - (i ? all[i - 1].ms : 0)) }));
}
export const fmtLoad = (title: string, t: LoadMark[]) => [title, ...t.map(m => `  ${(m.ms / 1000).toFixed(2).padStart(6)} s  (+${(m.gapMs / 1000).toFixed(2)} s)  ${m.name}`)].join('\n');

/** bench=soak: how the frame rate and battery went over the run (first to last sample, and the slowest sample) */
export function soakSummary(rows: SoakRow[]) {
  if (!rows.length) return null;
  const a = rows[0], b = rows[rows.length - 1], worst = rows.reduce((w, r) => r.fps < w.fps ? r : w, a);
  const hrs = (b.min - a.min) / 60, drain = a.battery !== null && b.battery !== null && hrs > 0 && !b.charging ? +(((a.battery - b.battery) * 100) / hrs).toFixed(1) : null;
  return { firstFps: a.fps, lastFps: b.fps, dropPct: a.fps > 0 ? +((1 - b.fps / a.fps) * 100).toFixed(1) : 0, worstFps: worst.fps, worstAtMin: worst.min, batteryPerHour: drain };
}
export function fmtSoak(s: NonNullable<BenchResult['soak']>) {
  const sum = soakSummary(s.rows), p = (v: unknown, n: number) => String(v).padStart(n);
  return [`SOAK: ${s.view} held ${s.minutes} min`,
    ...s.rows.map(r => `  ${r.min.toFixed(1).padStart(5)} min  ${p(r.fps, 5)} fps  p90 ${p(r.p90Ms, 5)} ms  res ${r.res}x${r.battery !== null ? `  battery ${Math.round(r.battery * 100)}%${r.charging ? ' (charging)' : ''}` : ''}`),
    ...(sum ? [`  first ${sum.firstFps} fps, last ${sum.lastFps} fps (${sum.dropPct >= 0 ? 'down' : 'up'} ${Math.abs(sum.dropPct)}%), slowest ${sum.worstFps} fps at ${sum.worstAtMin.toFixed(1)} min${sum.batteryPerHour !== null ? `, battery ${sum.batteryPerHour}% an hour` : s.rows[0].battery === null ? ', battery not reported here' : ''}`] : [])].join('\n');
}

// ── pure parts ───────────────────────────────────────────────────────────────

/** median, 90th percentile, longest frame, mean and hitches (frames over `hitchMs`) of frame intervals */
export function frameStats(dts: number[], hitchMs = 50) {
  if (!dts.length) return { median: 0, p90: 0, max: 0, hitches: 0, mean: 0 };
  const s = [...dts].sort((a, b) => a - b);
  return { median: s[s.length >> 1], p90: s[Math.min(s.length - 1, Math.floor(s.length * .9))], max: s[s.length - 1], hitches: dts.filter(d => d > hitchMs).length, mean: dts.reduce((a, b) => a + b, 0) / dts.length };
}

const STEPS = [24, 30, 36, 40, 45, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];
/** the refresh step a set of measured fps points at: the fastest seen, snapped to a common display step */
export function snapRefresh(fpsSeen: number[]): number {
  const m = Math.max(0, ...fpsSeen.filter(f => isFinite(f)));
  if (!m) return 0;
  const near = STEPS.reduce((b, s) => Math.abs(s - m) < Math.abs(b - m) ? s : b, STEPS[0]);
  return Math.abs(near - m) / near < .06 ? near : Math.round(m);
}

/** frames held on one refresh step: the fps of that step when at least `share` of the frames sit within 4% of the
 *  median (a saving smaller than one step cannot show in such frame times), else null */
export function snappedStep(dts: number[], share = .8): number | null {
  if (dts.length < 8) return null;
  const m = frameStats(dts).median; if (!(m > 0)) return null;
  return dts.filter(d => Math.abs(d - m) <= m * .04).length >= dts.length * share ? +(1000 / m).toFixed(1) : null;
}

/** which views run in this mode, grouped into stages in the order given (a stage is one page load) */
export function benchPlan<V extends { name: string; stage: string; quick?: boolean }>(views: V[], mode: BenchMode, costViews: string[] = []): { id: string; views: V[] }[] {
  const pick = mode === 'full' ? views : mode === 'quick' ? views.filter(v => v.quick) : costViews.map(n => views.find(v => v.name === n)).filter((v): v is V => !!v);
  const out: { id: string; views: V[] }[] = [];
  for (const v of pick) { const last = out[out.length - 1]; if (last && last.id === v.stage) last.views.push(v); else out.push({ id: v.stage, views: [v] }); }
  return out;
}

/** the views to cost: the two slowest of an earlier run (by fps as played), else the game's defaults */
export function heaviestViews(rows: { view: string; fps: number; reached?: boolean }[] | null | undefined, known: string[], fallback: string[], n = 2): string[] {
  const r = (rows ?? []).filter(x => known.includes(x.view) && x.reached !== false && x.fps > 0).sort((a, b) => a.fps - b.fps).map(x => x.view);
  const out = [...new Set(r)].slice(0, n);
  for (const f of fallback) if (out.length < n && !out.includes(f)) out.push(f);
  return out;
}

/** add the sweep row of one stage: stages sweep their own views (the town's, then each isle's), and a resolution measured in
 *  several stages becomes one row (their views and fps side by side, in stage order) so the table and the recommendation read it
 *  as before: the worst view at each resolution */
export function addSweepRow(sweep: SweepRow[], row: SweepRow): SweepRow[] {
  const at = sweep.find(x => Math.abs(x.res - row.res) < 1e-6);
  if (!at) { sweep.push(row); return sweep; }
  at.fps = [...at.fps, ...row.fps]; at.views = [...(at.views ?? []), ...(row.views ?? [])];
  at.worstP90Ms = Math.max(at.worstP90Ms, row.worstP90Ms); at.meanFps = +(at.fps.reduce((a, b) => a + b, 0) / at.fps.length).toFixed(1);
  return sweep;
}

export const BENCH_TEXT = {
  bad: (n: number, views: string) => `Rendering fault: ${n} bad (NaN) pixels in ${views}. Please report it with Copy results: on some cards this shows as blank or flickering frames.`,
  invalid: 'Not valid: the page was hidden during the run (a hidden page is throttled). Run it again with the screen on.',
  hold: (hz: number, tier: string, res: number, worst: number) => `Holds ${hz} fps: ${tier} at ${res}x (worst view ${worst} fps).`,
  headroom: (next: string) => `Headroom at full resolution: ${next} may hold too.`,
  belowFloor: (tier: string, hz: number, res: number, floor: number, atFloor: number, lower: string) => `${tier} holds ${hz} fps only at ${res}x, under its ${floor}x floor (worst view ${atFloor} fps there). For the steady rate: ${lower}; for the full look: ${tier} at ${floor}x.`,
  thirty: (hz: number, tier: string, res: number, worst: number) => `Cannot hold ${hz} fps in every view. For 30 fps: ${tier} at ${res}x (worst view ${worst} fps).`,
  lower: (tier: string, lower: string) => `${tier} drops under 30 fps even at its lowest resolution: use ${lower}.`,
  lowest: 'Under 30 fps even on the lowest tier at its lowest resolution.',
  integrated: 'This is the built-in graphics chip. If this laptop also has an NVIDIA or AMD card, switching the browser to it is likely the biggest gain (Graphics: Use the fast graphics card).',
  software: 'Software rendering: no graphics card is in use, so these numbers say nothing about the device.',
  fast: 'This is a dedicated or high-performance graphics card.',
};
export interface RecommendInput {
  tier: string; tiers: string[]; floors: Record<string, number>; refreshHz: number;
  rows: { fps: number; res: number; view?: string; bad?: number | null }[]; sweep: { res: number; fps: number[]; views?: string[] }[]; gpuClass?: string; valid?: boolean;
  /** the screen's density (devicePixelRatio): no tier's floor is above it (a 1x screen at 1x on High is High, task J) */
  density?: number;
  text?: Partial<typeof BENCH_TEXT>;
}
/** the recommendation line(s): the tier and resolution to hold the refresh step (else 30 fps), and the card */
export function recommend(o: RecommendInput): string[] {
  const X = { ...BENCH_TEXT, ...o.text }, out: string[] = [];
  if (o.valid === false) out.push(X.invalid);
  const badRows = o.rows.filter(r => (r.bad ?? 0) > 0);
  if (badRows.length) out.push(X.bad(badRows.reduce((n, r) => n + (r.bad ?? 0), 0), badRows.map(r => r.view ?? '?').join(', ')));
  const cap = (s: string) => s ? s[0].toUpperCase() + s.slice(1) : s;
  const ti = o.tiers.indexOf(o.tier), lower = ti > 0 ? o.tiers[ti - 1] : null, higher = ti >= 0 && ti < o.tiers.length - 1 ? o.tiers[ti + 1] : null;
  // the floor never stands above what the screen can show (the game's adaptive resolution caps it the same way)
  const floor = Math.min(o.floors[o.tier] ?? 0, o.density && o.density > 0 ? o.density : Infinity);
  // the curve: worst view per resolution (the sweep, else the as-played rows at their own resolution). A view measured
  // only as played counts at every resolution: the sweep covers some views, and a view held back by the processor does
  // not speed up at a lower resolution (task J: the skiff court ran at 36 fps while the swept town views held 144)
  // (a view the sweep measured counts by the sweep, not by its one as-played reading: on 21 Nov the Intel courtyard read
  //  28.8 as played and 36 in the sweep at the same 1x, and the as-played reading told Medium to drop to Low at 0.6x,
  //  where the sweep had it at 72)
  const swept = new Set(o.sweep.flatMap(s => s.views ?? []));
  const played = o.rows.filter(r => isFinite(r.fps) && r.fps > 0 && !(r.view && swept.has(r.view)));
  const curve = (o.sweep.length ? o.sweep.map(s => ({ res: s.res, worst: Math.min(...s.fps) })) : played.length ? [{ res: Math.min(...played.map(r => r.res)), worst: Math.min(...played.map(r => r.fps)) }] : [])
    .map(c => ({ res: c.res, worst: Math.min(c.worst, ...played.map(r => r.fps)) }))
    .filter(c => isFinite(c.worst)).sort((a, b) => b.res - a.res);
  const hz = o.refreshHz >= 24 ? o.refreshHz : 30;   // (a device too slow to show its refresh step: aim for 30)
  if (curve.length && hz) {
    const holds = curve.find(c => c.worst >= hz * .95), thirty = curve.find(c => c.worst >= 29);
    // the worst view at the floor (or the nearest resolution measured above it)
    const atFloor = [...curve].reverse().find(c => c.res + 1e-6 >= floor) ?? curve[0];
    // a card that holds its refresh step at or above the floor is never sent to a lower tier
    if (holds && holds.res + 1e-6 >= floor) {
      out.push(X.hold(hz, cap(o.tier), holds.res, holds.worst));
      if (higher && holds.res >= 1 && holds === curve[0]) out.push(X.headroom(cap(higher)));
    } else if (holds && lower) out.push(X.belowFloor(cap(o.tier), hz, holds.res, floor, atFloor.worst, cap(lower)));
    else if (thirty && thirty.res + 1e-6 >= floor) out.push(X.thirty(hz, cap(o.tier), thirty.res, thirty.worst));
    else if (thirty && lower) out.push(X.belowFloor(cap(o.tier), 30, thirty.res, floor, atFloor.worst, cap(lower)));
    else if (thirty) out.push(X.thirty(hz, cap(o.tier), thirty.res, thirty.worst));
    else out.push(lower ? X.lower(cap(o.tier), cap(lower)) : X.lowest);
  }
  if (o.gpuClass === 'integrated-pc') out.push(X.integrated);
  else if (o.gpuClass === 'software') out.push(X.software);
  else if (o.gpuClass === 'other' || o.gpuClass === 'apple') out.push(X.fast);
  return out;
}

const pad = (s: unknown, n: number) => String(s).padStart(n);
export const fmtRow = (r: BenchRow) => `${r.view.padEnd(13)} ${pad(r.fps, 5)} fps  p90 ${pad(r.p90Ms, 5)} ms  max ${pad(Math.round(r.maxMs), 4)} ms  ${pad(r.hitches, 2)} hitch  res ${r.res}x  ${r.draws} dr  ${(r.tris / 1000).toFixed(0)}k tri  ${r.programs} prog (+${r.compiled})${r.bad ? `  ${r.bad} BAD PX` : ''}${r.reached ? '' : '  NOT REACHED'}${r.loaded === false ? '  NOT LOADED (the area was still filling in: ignore the row)' : r.loaded ? `  area ready after ${((r.loadedMs ?? 0) / 1000).toFixed(1)} s` : ''}`;
export const fmtSweep = (s: SweepRow) => `${(s.res + 'x').padEnd(6)} mean ${pad(s.meanFps, 5)} fps  worst p90 ${pad(s.worstP90Ms, 5)} ms  [${s.fps.join(' / ')}]`;
export const fmtCost = (c: CostRow) => {
  // with GPU timer queries the GPU time is the headline (frame times snap to refresh steps), largest saving first
  if (c.headline === 'gpu' && c.baseGpuMs !== null) return [`${c.view} at ${c.res}x (${c.method}): GPU ${c.baseGpuMs} ms a frame (frame ${c.baseMs} ms, ${c.base.fps} fps)`,
    ...[...c.effects].sort((a, b) => (b.savedGpuMs ?? -1e9) - (a.savedGpuMs ?? -1e9)).map(e => `  ${e.effect.padEnd(22)} off: GPU saves ${e.savedGpuMs !== null ? pad(e.savedGpuMs.toFixed(1), 5) : '    ?'} ms  (frame ${pad((c.baseMs - e.ms).toFixed(1), 5)} ms, ${e.fps} fps)`)].join('\n');
  const head = `${c.view} at ${c.res}x (${c.method}): ${c.baseMs} ms a frame${c.baseGpuMs !== null ? `, GPU ${c.baseGpuMs} ms` : ''} (${c.base.fps} fps)`;
  if (c.headline === 'none') return [head, `  NOT SEPARABLE: the frames stayed on the ${c.snappedFps} fps refresh step at every resolution tried, so a saving under one step does not show. Measured (not meaningful):`,
    ...c.effects.map(e => `  ${e.effect.padEnd(22)} off: ${pad(e.savedMs.toFixed(1), 5)} ms  (${e.fps} fps)`)].join('\n');
  return [head, ...c.effects.map(e => `  ${e.effect.padEnd(22)} off: saves ${pad(e.savedMs.toFixed(1), 5)} ms${e.savedGpuMs !== null ? `  GPU ${pad(e.savedGpuMs.toFixed(1), 5)} ms` : ''}  (${e.fps} fps)`)].join('\n');
};

/** the whole result as the on-screen text */
export function formatResult(r: BenchResult): string {
  const head = `BENCH ${r.label} · ${r.mode}${r.valid ? '' : ' · INVALID (page was hidden)'}\n${r.gpu || 'graphics card not reported'}${r.gpuClass ? ` (${r.gpuClass})` : ''} · tier ${r.tier ?? '?'} · build ${r.build ?? '?'}\n${r.screen[0]}x${r.screen[1]} @${r.screen[2]} · ${r.where} · screen kept awake: ${r.awake}${r.refreshHz ? ` · refresh step ${r.refreshHz} fps` : ''}${r.memory ? '\n' + fmtMemory(r.memory) : ''}`;
  const parts = [head];
  if (r.soak) parts.push(fmtSoak(r.soak));
  if (r.rows.length) parts.push(r.rows.map(fmtRow).join('\n') + (r.meanFps ? `\nMEAN ${r.meanFps} fps as played` : ''));
  if (r.sweep.length) parts.push('RESOLUTION SWEEP (fps per view: ' + (r.sweep[0].views ?? []).join(', ') + ')\n' + r.sweep.map(fmtSweep).join('\n'));
  if (r.cost.length) parts.push('WHAT COSTS WHAT (one effect off at a time)\n' + r.cost.map(fmtCost).join('\n'));
  const census = r.rows.filter(x => x.census);
  if (census.length) parts.push('WHAT IS DRAWN (one frame per view: draws by pass, then the top objects)\n' + census.map(x => fmtCensus(x.view, x.census!)).join('\n'));
  if (r.recommendation.length) parts.push('RECOMMENDATION\n' + r.recommendation.join('\n'));
  return parts.join('\n\n');
}

// ── the runner (browser) ─────────────────────────────────────────────────────

export interface SuiteOpts {
  mode: BenchMode; stages: BenchStageSpec[]; stage: number; goStage: (i: number) => void;
  host: HTMLElement; label: string; storeKey: string;
  /** the renderer's current pixel ratio, draw calls, triangles and shader programs */
  stats: () => { res: number; draws: number; tris: number; programs: number };
  /** count NaN or infinite pixels in the frame just drawn (the scene image before post effects); null when it cannot */
  badPixels?: () => number | null;
  gpu?: string; gpuClass?: string; tier?: string; build?: string; warmSec?: number; measureSec?: number;
  /** draw one frame now; with `gl`, frames are also timed back to back and forced to finish (JSON only) */
  render?: () => void; gl?: WebGLRenderingContext | WebGL2RenderingContext;
  /** after the views of the stage holding `sweepViews`, hold each resolution and measure those views again */
  sweep?: number[]; sweepViews?: string[]; setRes?: (r: number | null) => void;
  /** bench=cost: effects to switch off one at a time; frames are wrapped by setFrameHook for the GPU timer */
  switches?: BenchSwitch[]; setFrameHook?: (h: { before: () => void; after: () => void } | null) => void;
  recommend?: { tiers: string[]; floors: Record<string, number>; text?: Partial<typeof BENCH_TEXT> };
  /** what one frame of the current view draws (drawCensus), and the render-target memory now (memoryEstimate) */
  census?: () => Census | null; memory?: () => MemoryEstimate | null;
  /** bench=soak: minutes to hold the (one) view, and seconds a sample */
  soakMin?: number; soakStepSec?: number;
  /** the longest (seconds) to wait for a view's area to finish loading before measuring it anyway, marked NOT LOADED (120) */
  readyMaxSec?: number;
}

type Carry = Omit<BenchResult, 'meanFps' | 'meanCostMs' | 'recommendation' | 'refreshHz'> & { stagesDone: number };

const frame = () => new Promise<number>(r => requestAnimationFrame(r));
/** wait until the view's area has finished loading and dressing (`v.ready`, the game's own signal), then until the shader
 *  count stops growing (what dressing brings in compiles on its first frames); null when the view names no area */
async function awaitReady(o: SuiteOpts, v: BenchView, show?: (s: string) => void): Promise<{ loaded: boolean; ms: number } | null> {
  if (!v.ready) return null;
  const t0 = performance.now(), limit = (o.readyMaxSec ?? 120) * 1000;
  while (!v.ready() && performance.now() - t0 < limit) { show?.(`${v.name}: waiting for the area to finish loading… ${Math.round((performance.now() - t0) / 1000)} s`); await framesFor(500); }
  const loaded = v.ready();
  if (loaded) for (let i = 0, p = -1; i < 20 && p !== o.stats().programs; i++) { p = o.stats().programs; await framesFor(500); }
  return { loaded, ms: Math.round(performance.now() - t0) };
}
async function framesFor(ms: number, out?: number[]) { let last = await frame(); const t0 = last; while (last - t0 < ms) { const t = await frame(); out?.push(t - last); last = t; } }
function read<T>(k: string): T | null { try { const s = sessionStorage.getItem(k); return s ? JSON.parse(s) as T : null; } catch { return null; } }
function write(k: string, v: unknown) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable: one stage at a time */ } }

/** the last finished run on this device (for bench=cost's choice of views, and bench=show) */
export function lastBench(storeKey: string): BenchResult | null {
  for (const s of [() => sessionStorage.getItem(storeKey + '.shown'), () => localStorage.getItem(storeKey + '.last')]) { try { const v = s(); if (v) return JSON.parse(v) as BenchResult; } catch { /* next */ } }
  return null;
}

let hiddenSeen = false;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenSeen = true; });

/** GPU time per frame where the browser has timer queries (EXT_disjoint_timer_query_webgl2), else null */
function gpuTimer(gl?: WebGLRenderingContext | WebGL2RenderingContext) {
  const g = gl as WebGL2RenderingContext | undefined;
  const ext = g && typeof g.createQuery === 'function' ? g.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null : null;
  if (!g || !ext) return null;
  const pending: WebGLQuery[] = []; let cur: WebGLQuery | null = null; let times: number[] = [];
  const poll = () => { while (pending.length && g.getQueryParameter(pending[0], g.QUERY_RESULT_AVAILABLE)) { const q = pending.shift()!; if (!g.getParameter(ext.GPU_DISJOINT_EXT)) times.push(g.getQueryParameter(q, g.QUERY_RESULT) / 1e6); g.deleteQuery(q); } };
  return {
    hook: { before: () => { if (cur) return; cur = g.createQuery(); if (cur) g.beginQuery(ext.TIME_ELAPSED_EXT, cur); }, after: () => { if (!cur) return; g.endQuery(ext.TIME_ELAPSED_EXT); pending.push(cur); cur = null; poll(); } },
    take: () => { poll(); const t = times; times = []; return t; },
  };
}

const PANEL_CSS = 'position:absolute;left:8px;right:8px;top:8px;z-index:50;max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box;margin:0;padding:10px 12px;border-radius:12px;background:#0b1d30eb;color:#e8f6ff';
const PRE_CSS = 'margin:0;font:12px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere';

export async function runBenchSuite(o: SuiteOpts): Promise<BenchResult | null> {
  const warm = o.warmSec ?? 2.5, measure = o.measureSec ?? 5;
  const wrap = document.createElement('div'); wrap.className = 'bench-panel'; wrap.setAttribute('aria-live', 'polite');
  wrap.style.cssText = PANEL_CSS + ';pointer-events:none';
  const panel = document.createElement('pre'); panel.style.cssText = PRE_CSS;
  wrap.appendChild(panel); o.host.appendChild(wrap);
  const awake = await keepAwake();
  const where = /; wv\)/.test(navigator.userAgent) ? 'in-app web view' : 'browser';   // an in-app web view (the Claude app) is slower than the phone's browser
  const stage = o.stages[o.stage];
  const prev = o.stage > 0 ? read<Carry>(o.storeKey) : null;
  const carry: Carry = prev && prev.stagesDone === o.stage && prev.mode === o.mode ? prev : {
    label: o.label, gpu: o.gpu, gpuClass: o.gpuClass, tier: o.tier, build: o.build, mode: o.mode, screen: [innerWidth, innerHeight, devicePixelRatio], where, awake: awake.how,
    valid: true, hiddenSeen: false, rows: [], sweep: [], cost: [], at: new Date().toISOString(), version: 2, stagesDone: 0,
  };
  if (prev && carry !== prev) console.warn('[bench] earlier stages missing (storage blocked?): this stage starts a new table');
  const hidden = () => { if (document.hidden) hiddenSeen = true; return hiddenSeen; };
  const show = (now: string) => { panel.textContent = formatResult({ ...carry, valid: carry.valid && !hidden(), meanFps: 0, meanCostMs: 0, refreshHz: 0, recommendation: [] }) + `\n\nstage ${o.stage + 1}/${o.stages.length} (${stage?.id ?? '-'}) · ${now}`; };
  show('settling…');
  { const s0 = performance.now(); for (let i = 0; i < 30 || performance.now() - s0 < 3000; i++) await frame(); }   // shaders compiled, assets in
  const measureView = async (v: BenchView, stageId: string): Promise<BenchRow> => {
    const p0 = o.stats().programs; let reached = true;
    try { await v.go(); } catch (e) { reached = false; console.warn('[bench] view failed', v.name, e); }
    const area = await awaitReady(o, v, show);   // (before warming and measuring: the meadow kit and the isle dressing arrive after the first frame)
    (window as unknown as { __vlBenchView?: string }).__vlBenchView = v.name;   // (for probes that look at each view)
    const enter: number[] = []; await framesFor(warm * 1000, enter);
    const dts: number[] = []; await framesFor(measure * 1000, dts);
    const f = frameStats(dts), e = frameStats(enter), s = o.stats();
    let cost = 0;
    if (o.render && o.gl) {
      const px = new Uint8Array(4), gl = o.gl, c: number[] = [];
      for (let i = 0; i < 16; i++) { const a = performance.now(); o.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); c.push(performance.now() - a); await frame(); }
      cost = frameStats(c).median;
    }
    let bad: number | null = null;
    if (o.badPixels) for (let i = 0; i < 5; i++) { await frame(); const n = o.badPixels(); if (n !== null) bad = (bad ?? 0) + n; }
    let census: Census | null = null; try { census = o.census?.() ?? null; } catch (e) { console.warn('[bench] census failed', e); }
    const rtMB = o.memory?.()?.targetsMB ?? null;
    v.leave?.();
    return { census, rtMB, bad, view: v.name, fps: f.median ? +(1000 / f.median).toFixed(1) : 0, medianMs: +f.median.toFixed(1), p90Ms: +f.p90.toFixed(1), costMs: +cost.toFixed(1), res: +s.res.toFixed(2), draws: s.draws, tris: s.tris,
      maxMs: +f.max.toFixed(1), hitches: f.hitches, enterMaxMs: +e.max.toFixed(1), programs: s.programs, compiled: Math.max(0, s.programs - p0), stage: stageId, reached,
      loaded: area ? v.ready!() : null, loadedMs: area?.ms ?? null };
  };
  if (stage && o.mode === 'soak') carry.soak = await soakView(o, stage.views[0], show, carry);
  if (stage && (o.mode === 'quick' || o.mode === 'full')) {
    for (const v of stage.views) { show(`${v.name}: warming…`); carry.rows.push(await measureView(v, stage.id)); }
    // the sweep: the same views at fixed resolutions, so builds and devices compare on equal pixels
    const sv = stage.views.filter(v => (o.sweepViews ?? []).includes(v.name));
    const ratios = (o.sweep ?? []).filter(r => r <= Math.max(1, devicePixelRatio) + .001);
    if (sv.length && ratios.length && o.setRes) {
      for (const r of ratios) {
        o.setRes(r); const fps: number[] = []; let worst = 0;
        for (const v of sv) {
          show(`sweep ${r}x ${v.name}: measuring…`); await v.go();
          await framesFor(Math.min(1200, warm * 480)); const dts: number[] = []; await framesFor(Math.min(2500, measure * 500), dts);
          const f = frameStats(dts); fps.push(f.median ? +(1000 / f.median).toFixed(1) : 0); worst = Math.max(worst, f.p90); v.leave?.();
        }
        addSweepRow(carry.sweep, { res: r, fps, meanFps: +(fps.reduce((a, b) => a + b, 0) / fps.length).toFixed(1), worstP90Ms: +worst.toFixed(1), views: sv.map(v => v.name) });
      }
      o.setRes(null);
    }
  }
  if (stage && o.mode === 'cost') for (const v of stage.views) carry.cost.push(await costView(o, v, show));
  carry.valid = carry.valid && !hidden(); carry.hiddenSeen = hiddenSeen || carry.hiddenSeen; carry.stagesDone = o.stage + 1;
  awake.release();
  if (o.stage + 1 < o.stages.length) { write(o.storeKey, carry); show('next stage: reloading…'); o.goStage(o.stage + 1); return null; }
  try { sessionStorage.removeItem(o.storeKey); } catch { /* fine */ }
  const rows = carry.rows, mean = rows.length ? rows.reduce((n, r) => n + r.fps, 0) / rows.length : 0, meanCost = rows.length ? rows.reduce((n, r) => n + r.costMs, 0) / rows.length : 0;
  const refreshHz = snapRefresh([...rows.map(r => r.fps), ...carry.sweep.flatMap(s => s.fps), ...carry.cost.map(c => c.base.fps)]);
  const { stagesDone: _d, ...rest } = carry; void _d;
  const result: BenchResult = { ...rest, meanFps: +mean.toFixed(1), meanCostMs: +meanCost.toFixed(1), refreshHz, recommendation: [], memory: o.memory?.() ?? null };
  result.recommendation = recommend({ tiers: [], floors: {}, ...o.recommend, tier: o.tier ?? '', refreshHz, rows: rows.filter(r => (r.reached && r.loaded !== false) || (r.bad ?? 0) > 0), sweep: carry.sweep, gpuClass: o.gpuClass, valid: result.valid, density: carry.screen[2] });
  if (o.mode === 'quick' || o.mode === 'full') try { localStorage.setItem(o.storeKey + '.last', JSON.stringify(result)); } catch { /* fine */ }
  try { sessionStorage.setItem(o.storeKey + '.shown', JSON.stringify(result)); } catch { /* fine */ }
  showResult(o.host, result, wrap, panel);
  return result;
}

/** bench=cost for one view. With GPU timer queries: measure at the resolution played and read the GPU time (the
 *  headline). Without: raise the resolution until the frames leave the refresh step they snap to, so a saving shows in
 *  the frame time; if they never leave it, say plainly that this method cannot separate the effects (task J) */
async function costView(o: SuiteOpts, v: BenchView, show: (s: string) => void): Promise<CostRow> {
  show(`${v.name}: going there…`); await v.go(); await awaitReady(o, v, show); await framesFor((o.warmSec ?? 2.5) * 1000);
  const timer = gpuTimer(o.gl); o.setFrameHook?.(timer?.hook ?? null);
  const secs = Math.max(1500, (o.measureSec ?? 5) * 600);
  const sample = async (settle = 600) => {
    // settle until no new programs appear (switching shadows recompiles), then measure
    for (let i = 0, p = -1; i < 20 && p !== o.stats().programs; i++) { p = o.stats().programs; await framesFor(settle); }
    timer?.take(); const dts: number[] = []; await framesFor(secs, dts);
    const f = frameStats(dts), g = timer ? frameStats(timer.take()) : null;
    return { ms: +f.mean.toFixed(2), fps: f.median ? +(1000 / f.median).toFixed(1) : 0, gpuMs: g && g.median ? +g.median.toFixed(2) : null, snapped: snappedStep(dts) };
  };
  let res = +o.stats().res.toFixed(2), method = 'as played', headline: CostRow['headline'] = 'frame', snappedFps: number | null = null;
  // does the timer answer here? (the extension can exist and report nothing, or only disjoint frames)
  const probe = timer ? await sample(300) : null;
  if (probe && probe.gpuMs !== null) { headline = 'gpu'; method = 'GPU timer queries, at the resolution played; frame times are shown for reference only (they snap to refresh steps)'; }
  else {
    o.setFrameHook?.(null);
    if (o.setRes) {
      method = 'no GPU timer: resolution raised until the frames left the refresh step';
      for (const r of [1, 1.25, 1.5, 2, 2.5, 3]) { res = r; o.setRes(r); show(`${v.name}: finding a resolution off the refresh step (${r}x)…`); const m = await sample(300); snappedFps = m.snapped; if (m.snapped === null) break; }
      if (snappedFps !== null) { headline = 'none'; method = `no GPU timer, and the frames stayed on the ${snappedFps} fps step up to 3x`; }
    } else { const m = await sample(300); snappedFps = m.snapped; if (m.snapped !== null) { headline = 'none'; method = `no GPU timer, frames on the ${m.snapped} fps step`; } }
  }
  show(`${v.name}: baseline at ${res}x…`);
  const base = await sample();
  const effects: CostEffect[] = [];
  for (const sw of o.switches ?? []) {
    if (sw.available && !sw.available()) continue;
    show(`${v.name} at ${res}x: ${sw.name} off…`); sw.set(false);
    const m = await sample(); sw.set(true);
    effects.push({ effect: sw.name, ms: m.ms, savedMs: +(base.ms - m.ms).toFixed(2), gpuMs: m.gpuMs, savedGpuMs: m.gpuMs !== null && base.gpuMs !== null ? +(base.gpuMs - m.gpuMs).toFixed(2) : null, fps: m.fps });
    await framesFor(400);
  }
  o.setFrameHook?.(null); o.setRes?.(null); v.leave?.();
  return { view: v.name, res, method, baseMs: base.ms, baseGpuMs: base.gpuMs, base: { fps: base.fps }, effects, headline, snappedFps };
}

/** bench=soak: hold one view for `soakMin` minutes (default 15) and take a sample every `soakStepSec` seconds (30): the
 *  frame rate over the step and the battery level (navigator.getBattery, where the browser has it). Heat shows as the
 *  frame rate falling over the run (a phone throttles as it warms) */
async function soakView(o: SuiteOpts, v: BenchView, show: (s: string) => void, carry: { soak?: BenchResult['soak'] }): Promise<NonNullable<BenchResult['soak']>> {
  const minutes = o.soakMin ?? 15, step = Math.max(2, o.soakStepSec ?? 30) * 1000;
  const soak = { view: v.name, minutes, rows: [] as SoakRow[] }; carry.soak = soak;
  show(`${v.name}: going there…`); try { await v.go(); } catch (e) { console.warn('[bench] soak view failed', v.name, e); }
  await awaitReady(o, v, show);
  (window as unknown as { __vlBenchView?: string }).__vlBenchView = v.name;
  await framesFor((o.warmSec ?? 2.5) * 1000);
  const nav = navigator as unknown as { getBattery?: () => Promise<{ level: number; charging: boolean }> };
  let battery: { level: number; charging: boolean } | null = null; try { battery = (await nav.getBattery?.()) ?? null; } catch { /* not offered */ }
  const t0 = performance.now();
  while (performance.now() - t0 < minutes * 60000) {
    show(`${v.name}: soaking, ${((performance.now() - t0) / 60000).toFixed(1)} of ${minutes} min…`);
    const dts: number[] = []; await framesFor(Math.min(step, minutes * 60000 - (performance.now() - t0)), dts);
    const f = frameStats(dts);
    soak.rows.push({ min: +((performance.now() - t0) / 60000).toFixed(2), fps: f.median ? +(1000 / f.median).toFixed(1) : 0, p90Ms: +f.p90.toFixed(1), res: +o.stats().res.toFixed(2), battery: battery ? battery.level : null, charging: battery ? battery.charging : null });
  }
  v.leave?.();
  return soak;
}

/** the renderer as the census needs it (three's WebGLRenderer) */
export interface CensusRenderer {
  renderBufferDirect(camera: unknown, scene: unknown, geometry: unknown, material: unknown, object: unknown, group: unknown): void;
  info: { render: { calls: number; triangles: number } };
  getRenderTarget: () => { width: number; height: number; samples?: number } | null;
}
interface Node3 { name?: string; type?: string; parent?: Node3 | null; isScene?: boolean }
/** an object's name for the census: its own name or its nearest named ancestor's, with the outermost named ancestor
 *  beside it when that differs; the draws of a full-screen pass (a mesh drawn without a scene) as one entry */
export function censusName(object: Node3, scene: Node3 | null): string {
  if (!scene || !scene.isScene) return '(full-screen passes)';
  let near: string | null = null, outer: string | null = null;
  for (let x: Node3 | null | undefined = object; x && x !== scene; x = x.parent) if (x.name) { near ??= x.name; outer = x.name; }
  return near ? (outer && outer !== near ? `${near} < ${outer}` : near) : `(unnamed ${object.type ?? 'object'})`;
}
/** draw one frame with every draw call counted by object and by the target it went to */
export function drawCensus(renderer: CensusRenderer, drawFrame: () => void, n = 10): Census {
  const orig = renderer.renderBufferDirect, info = renderer.info.render, draws: { name: string; pass: string; draws: number; tris: number }[] = [];
  renderer.renderBufferDirect = function (this: unknown, camera, scene, geometry, material, object, group) {
    const c0 = info.calls, t0 = info.triangles; orig.call(this, camera, scene, geometry, material, object, group);
    const rt = renderer.getRenderTarget(), sc = scene as Node3 | null;
    draws.push({ name: censusName(object as Node3, sc), pass: `${sc?.isScene ? 'scene' : 'quads'} → ${rt ? `${rt.width}x${rt.height}${rt.samples ? ' MSAA' : ''}` : 'screen'}`, draws: info.calls - c0, tris: info.triangles - t0 });
  };
  try { drawFrame(); } finally { renderer.renderBufferDirect = orig; }
  return censusTop(draws, n);
}
/** keeps the render targets a renderer draws into (from now on; a disposed one is dropped), for memoryEstimate */
export function trackTargets(renderer: { setRenderTarget(rt: unknown, ...a: unknown[]): void }) {
  type RT = { width: number; height: number; samples?: number; depthBuffer?: boolean; depthTexture?: unknown; isWebGLCubeRenderTarget?: boolean; textures?: { type: number; format: number }[]; texture?: { type: number; format: number }; addEventListener?: (e: string, f: () => void) => void };
  const seen = new Set<RT>(), orig = renderer.setRenderTarget;
  renderer.setRenderTarget = function (this: unknown, rt: unknown, ...a: unknown[]) {
    const t = rt as RT | null; if (t && !seen.has(t)) { seen.add(t); t.addEventListener?.('dispose', () => seen.delete(t)); }
    return orig.call(this, rt, ...a);
  };
  return (): TargetDesc[] => [...seen].map(t => ({ w: t.width, h: t.height, samples: t.samples ?? 0, type: t.texture?.type ?? 1009, format: t.texture?.format ?? 1023, count: t.textures?.length ?? 1,
    depth: !!t.depthBuffer, depthTex: !!t.depthTexture, cube: !!t.isWebGLCubeRenderTarget }));
}

/** bench=load: the page's own marks (performance.mark names starting with `prefix`) and when the last file asked for
 *  before the first frame arrived, then the same after a reload (the browser's cache warm). Shown on screen and in
 *  window.__vlBench as { mode: 'load', runs: [{ label, marks }] } */
export async function runLoadReport(o: { host: HTMLElement; storeKey: string; prefix: string; firstFrame: string; label: string; reload: () => void; warm: boolean }) {
  for (let i = 0; i < 3; i++) await frame();
  const marks = performance.getEntriesByType('mark').filter(m => m.name.startsWith(o.prefix)).map(m => ({ name: m.name.slice(o.prefix.length), startTime: m.startTime }));
  const first = marks.find(m => m.name === o.firstFrame)?.startTime ?? Infinity;
  const res = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter(r => r.responseEnd <= first);
  const fetched = res.length ? { ms: Math.max(...res.map(r => r.responseEnd)), files: res.length, kb: res.reduce((n, r) => n + (r.transferSize || 0), 0) / 1024 } : null;
  const run = { label: o.warm ? 'reloaded (cache warm)' : 'this load (as opened: cold only if the cache was empty)', marks: loadTable(marks, fetched) };
  const prev = o.warm ? read<{ label: string; runs: { label: string; marks: LoadMark[] }[] }>(o.storeKey + '.load') : null;
  const runs = [...(prev?.runs ?? []), run];
  const wrap = document.createElement('div'); wrap.className = 'bench-panel'; wrap.style.cssText = PANEL_CSS;
  const panel = document.createElement('pre'); panel.style.cssText = PRE_CSS; wrap.appendChild(panel); o.host.appendChild(wrap);
  panel.textContent = `BENCH ${o.label} · load\n\n` + runs.map(r => fmtLoad(r.label, r.marks)).join('\n\n') + (o.warm ? '\n— done' : '\n\nreloading for the warm run…');
  if (!o.warm) { write(o.storeKey + '.load', { label: o.label, runs }); setTimeout(o.reload, 1500); return null; }
  try { sessionStorage.removeItem(o.storeKey + '.load'); } catch { /* fine */ }
  const result = { mode: 'load', label: o.label, runs, at: new Date().toISOString() };
  (window as unknown as { __vlBench: unknown }).__vlBench = result; console.info('[bench]', JSON.stringify(result));
  wrap.style.pointerEvents = 'auto'; const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Close'; close.className = 'bench-close';
  close.style.cssText = 'font:600 13px system-ui,sans-serif;padding:8px 14px;border-radius:10px;border:1px solid #9fd3ff66;background:#163b60;color:#e8f6ff;min-height:40px;margin-top:8px'; close.addEventListener('click', () => wrap.remove()); wrap.appendChild(close);
  return result;
}

/** the finished panel: the table, "Copy results" (JSON; a selectable text box where the clipboard is refused) and Close */
export function showResult(host: HTMLElement, result: BenchResult, wrap?: HTMLElement, panel?: HTMLElement) {
  if (!wrap || !panel) {
    wrap = document.createElement('div'); wrap.className = 'bench-panel'; wrap.style.cssText = PANEL_CSS;
    panel = document.createElement('pre'); panel.style.cssText = PRE_CSS; wrap.appendChild(panel); host.appendChild(wrap);
  }
  const w = wrap; w.style.pointerEvents = 'auto';
  panel.textContent = formatResult(result) + '\n— done';
  const json = JSON.stringify(result);
  const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
  const btn = (t: string) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'font:600 13px system-ui,sans-serif;padding:8px 14px;border-radius:10px;border:1px solid #9fd3ff66;background:#163b60;color:#e8f6ff;min-height:40px;cursor:pointer'; row.appendChild(b); return b; };
  const copy = btn('Copy results'), close = btn('Close'); copy.className = 'bench-copy'; close.className = 'bench-close';
  const box = () => { if (w.querySelector('textarea')) return; const ta = document.createElement('textarea'); ta.readOnly = true; ta.value = json; ta.className = 'bench-json'; ta.style.cssText = 'display:block;width:100%;box-sizing:border-box;height:120px;margin-top:8px;font:11px ui-monospace,monospace;background:#05121f;color:#e8f6ff;border:1px solid #9fd3ff55;border-radius:8px'; w.appendChild(ta); ta.focus(); ta.select(); };
  copy.addEventListener('click', async () => {
    // a phone's in-app web view often refuses the clipboard: then the text sits selected in a box to copy by hand
    try { if (!navigator.clipboard) throw new Error('no clipboard'); await Promise.race([navigator.clipboard.writeText(json), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 1500))]); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select and copy below'; box(); }
  });
  close.addEventListener('click', () => w.remove());
  w.appendChild(row);
  (window as unknown as { __vlBench: unknown }).__vlBench = result;
  console.info('[bench]', json);
}

// A phone that dims or sleeps mid-run ruins the numbers. Ask for a screen wake lock; inside a
// frame that may not allow it (a hosted artifact), fall back to a tiny muted looping video, which
// mobile browsers treat as "something is playing". Best effort: the panel says which worked.
async function keepAwake(): Promise<{ how: string; release: () => void }> {
  try {
    const lock = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen');
    if (lock) return { how: 'wake lock', release: () => void lock.release().catch(() => {}) };
  } catch { /* not allowed here */ }
  try {
    const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d')!;
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
    v.srcObject = c.captureStream(1); document.body.appendChild(v);
    let n = 0; const tick = setInterval(() => { g.fillStyle = n++ % 2 ? '#000' : '#010101'; g.fillRect(0, 0, 2, 2); }, 1000);
    await v.play();
    return { how: 'video (keep an eye on it)', release: () => { clearInterval(tick); v.remove(); } };
  } catch { return { how: 'no: tap the screen now and then', release: () => {} }; }
}
// (the forced-finish "cost" stays in the JSON but is not shown: on Windows/ANGLE readPixels waits on the
//  whole pipeline, so it read 44 ms on a build running at 72 fps; compare fps at equal resolution instead)
