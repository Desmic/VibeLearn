// Unit tests for pure kit modules (no browser): the rules a game relies on, proven on small
// made-up cases so they hold for any game. In `npm run check`.
//   bash tools/build.sh && node tools/kittest.mjs
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { createReport } from './lib/report.mjs';

const kit = p => import(pathToFileURL(resolve('out/src/kit', p)).href);
const R = createReport({ tool: 'kittest', lane: 'system' });
let fails = 0;
const t = (claim, ok, detail = '') => { if (!ok) fails++; console.log(`${ok ? '✓' : '✗'} ${claim}${ok ? '' : ' — ' + detail}`); R.add(ok ? 'pass' : 'fail', claim, { detail }); };

// kit/target.ts: aimed beats near; nothing aimed → nearest; lined-up things defer to priority; reach counts
const { pickTarget, stickyTarget, pickFacing } = await kit('target.js');
// (K5) pickFacing: the thing the player faces wins, whatever stands nearer the camera's middle; turning picks at once
{ const P = { x: 0, z: 0 }, L = { x: 0, z: -1 }, left = { item: 'left', x: -.9, z: -1.7, r: 3 }, right = { item: 'right', x: .9, z: -1.7, r: 3 };
  t('aim (facing): facing the left one picks it', pickFacing([left, right], P, { face: { x: -.5, z: -1 }, look: L })?.item === 'left');
  t('aim (facing): facing the right one picks it, whatever was picked before (no hold)', pickFacing([left, right], P, { face: { x: .5, z: -1 }, look: L, prev: 'left' })?.item === 'right');
  t('aim (facing): two equal ones keep the one picked (no flicker)', pickFacing([left, right], P, { face: { x: 0, z: -1 }, look: L, prev: 'right' })?.item === 'right' && pickFacing([left, right], P, { face: { x: 0, z: -1 }, look: L, prev: 'left' })?.item === 'left');
  t('aim (facing): a thing behind the player loses to one in front, even nearer', pickFacing([{ item: 'behind', x: 0, z: .5, r: 3 }, { item: 'ahead', x: .3, z: -2, r: 3 }], P, { face: { x: 0, z: -1 }, look: L })?.item === 'ahead');
  t('aim (facing): nothing in front: the nearest in reach', pickFacing([{ item: 'b1', x: 0, z: 1, r: 3 }, { item: 'b2', x: 0, z: 2, r: 3 }], P, { face: { x: 0, z: -1 }, look: L })?.item === 'b1');
  t('aim (facing): out of reach is never picked', pickFacing([{ item: 'far', x: 0, z: -6, r: 5 }], P, { face: { x: 0, z: -1 }, look: L }) === null); }
const at = { x: 0, z: 0 };
t('target: an aimed thing beats a nearer one off to the side', pickTarget([{ item: 'near', x: 1, z: 0, r: 5 }, { item: 'aimed', x: 0, z: 3, r: 5 }], at, { x: 0, z: 1 })?.item === 'aimed');
t('target: with nothing aimed, the nearest wins', pickTarget([{ item: 'near', x: 1, z: 0, r: 5 }, { item: 'far', x: 0, z: 3, r: 5 }], at, { x: 0, z: -1 })?.item === 'near');
t('target: with no look direction, the nearest wins', pickTarget([{ item: 'near', x: 1, z: 0, r: 5 }, { item: 'far', x: 0, z: 3, r: 5 }], at, null)?.item === 'near');
t('target: of two aimed things, the more centred wins', pickTarget([{ item: 'edge', x: 1.5, z: 3, r: 5 }, { item: 'centre', x: .1, z: 3, r: 5 }], at, { x: 0, z: 1 })?.item === 'centre');
t('target: things lined up behind each other defer to priority', pickTarget([{ item: 'front', x: 0, z: 1, r: 9 }, { item: 'behind', x: .2, z: 5, r: 9, priority: 1 }], at, { x: 0, z: 1 })?.item === 'behind');
t('target: out of reach is never picked', pickTarget([{ item: 'far', x: 0, z: 6, r: 5 }], at, { x: 0, z: 1 }) === null);
{ // run 34: the offered word flipped while the player reached for it
  const A = { item: 'a', x: -.3, z: 1, r: 3 }, B = { item: 'b', x: .3, z: 1, r: 3 }, st = stickyTarget({ hold: .6 });
  st.pick([A, B], at, { x: -.1, z: 1 }, 0);
  t('sticky target: a slight change of aim does not flip the offer', st.pick([A, B], at, { x: .05, z: 1 }, .1)?.item === 'a');
  const far = { ...B, x: 1.4 };
  st.pick([A, far], at, { x: 1.4, z: 1 }, 1);
  t('sticky target: a clearly better aimed one waits ~0.6 s', st.pick([A, far], at, { x: 1.4, z: 1 }, 1.3)?.item === 'a');
  t('sticky target: ...then takes over', st.pick([A, far], at, { x: 1.4, z: 1 }, 1.7)?.item === 'b');
  t('sticky target: the pick leaving reach switches at once', st.pick([{ ...far, r: .5 }, A], at, { x: 1.4, z: 1 }, 1.8)?.item === 'a');
}

// kit/progress.ts: resume only as far as the learning record supports
// kit/steady-follow.ts (K5): the camera turns by itself only after a push has held its way a while, slowly, once
{ const { lazyFollowState, stepLazyFollow, shoulderOffset, LAZY_FOLLOW } = await kit('steady-follow.js');
  const run = (push, walkYaw, secs, yaw = 0) => { const st = lazyFollowState(); let y = yaw, first = null; for (let t = 0; t < secs - 1e-9; t += 1 / 60) { const d = stepLazyFollow(st, 1 / 60, push, true, walkYaw, y); if (d && first === null) first = t; y += d; } return { y, first }; };
  const fw = run({ x: .5, z: -1 }, .4, .9); t('lazy follow: nothing in the first second of a push', fw.y === 0, JSON.stringify(fw));
  const on = run({ x: .5, z: -1 }, .4, 4); t('lazy follow: a push held one way brings the view round behind the walk, slowly', Math.abs(on.y - .4) < .06 && on.first + 1 / 60 >= LAZY_FOLLOW.after - 1e-6, JSON.stringify(on));
  { const st = lazyFollowState(); let y = 0, maxRate = 0; for (let t = 0; t < 4; t += 1 / 60) { const d = stepLazyFollow(st, 1 / 60, { x: .5, z: -1 }, true, .9, y); maxRate = Math.max(maxRate, Math.abs(d) * 60); y += d; }
    t('lazy follow: never faster than its cap', maxRate <= LAZY_FOLLOW.maxRate + 1e-9, String(maxRate)); }
  t('lazy follow: a walk sideways or toward the lens is not followed', run({ x: 1, z: 0 }, Math.PI / 2, 4).y === 0 && run({ x: 0, z: 1 }, Math.PI, 4).y === 0);
  t('lazy follow: no push, no turn', run(null, .4, 4).y === 0);
  { const st = lazyFollowState(); let y = 0; for (let t = 0; t < 6; t += 1 / 60) { const w = y + .5; y += stepLazyFollow(st, 1 / 60, { x: .5, z: -1 }, true, w, y); }   // (the walk turns with the view: a push held at an angle)
    t('lazy follow: once per push (a held angled push does not circle)', Math.abs(y - .5) < .08, String(y)); }
  t('shoulder offset: a third across on a 16:9 view 4 m back is ~1.26 m', Math.abs(shoulderOffset(1, 1 / 3, Math.tan(28 * Math.PI / 180) * 16 / 9, 4) - 1.26) < .02, String(shoulderOffset(1, 1 / 3, Math.tan(28 * Math.PI / 180) * 16 / 9, 4))); }
const { verifiedCheckpoint, validateProgress } = await kit('progress.js');
const P = { order: ['a', 'b', 'c'], requires: { b: ['s1'], c: ['s1', 's2'] } };
t('progress: a save past its learning resumes where the record allows', verifiedCheckpoint(P, 'c', new Set(['s1'])) === 'b');
t('progress: an earned save resumes where it was', verifiedCheckpoint(P, 'c', new Set(['s1', 's2'])) === 'c');
t('progress: a later checkpoint dropping a requirement is caught', validateProgress({ order: ['a', 'b'], requires: { a: ['s1'], b: ['s2'] } }, ['s1', 's2']).length === 1);

// kit/gpu-hint.ts: the hint appears once, only on an integrated PC card that is struggling
const { gpuClass, shouldHint, hintBody, flagUrl } = await kit('gpu-hint.js');
t('gpu: Intel UHD is an integrated PC card', gpuClass('Intel(R) UHD Graphics') === 'integrated-pc');
t('gpu: RTX, Radeon, Intel Arc, Apple and phone GPUs are not hinted', ['NVIDIA GeForce RTX 3060 Laptop GPU', 'AMD Radeon RX 6700', 'Intel(R) Arc(TM) A770', 'Apple M2', 'Mali-G57 MC2', 'Adreno (TM) 619'].every(n => !shouldHint(n, 200, false)));
t('gpu: AMD\'s built-in Radeon chips are integrated; a Radeon RX is not', gpuClass('AMD Radeon(TM) Graphics (0x000015E7)') === 'integrated-pc' && gpuClass('AMD Radeon 780M Graphics') === 'integrated-pc' && gpuClass('AMD Radeon RX 6700 XT') === 'other');
t('gpu: an integrated card holding 60 fps is left alone', !shouldHint('Intel(R) UHD Graphics', 16, false));
t('gpu: a struggling integrated card is hinted once', shouldHint('Intel(R) UHD Graphics', 200, false) && !shouldHint('Intel(R) UHD Graphics', 200, true));
t('gpu: Chrome on Windows gets its own flag; Edge and Firefox do not', !!flagUrl('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36') && !flagUrl('Mozilla/5.0 (Windows NT 10.0) Chrome/141.0 Safari/537.36 Edg/141.0') && !flagUrl('Mozilla/5.0 (Windows NT 10.0; rv:140.0) Gecko/20100101 Firefox/140.0') && !flagUrl('Mozilla/5.0 (Macintosh) Chrome/141.0'));
t('gpu: Windows steps only on Windows', /Settings → System/.test(hintBody('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')) && !/Settings → System/.test(hintBody('Mozilla/5.0 (X11; Linux x86_64)')));
t('gpu: software rendering and unknown names are never hinted', !shouldHint('SwiftShader', 300, false) && !shouldHint('', 300, false));

// kit/gpu-hint.ts (17 Nov): which ways to the fast card each browser gets, the launcher's text, "the card changed"
{
  const { gpuRoutes, launcherText, cardChanged, browserName, GPU_TEXT } = await kit('gpu-hint.js');
  const CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36', EDGE = CHROME + ' Edg/141.0', FF = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0', MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15', LINUX = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/141.0';
  t('gpu routes: Chrome on Windows gets the settings link, its flag and the launcher', gpuRoutes(CHROME).join() === 'windows-settings,chrome-flag,launcher');
  t('gpu routes: Edge gets the settings link and the launcher, no Chrome flag', gpuRoutes(EDGE).join() === 'windows-settings,launcher');
  t('gpu routes: Firefox on Windows gets the settings link and the launcher (it starts Chrome or Edge)', gpuRoutes(FF).join() === 'windows-settings,launcher');
  t('gpu routes: inside another site\'s frame there is no launcher', gpuRoutes(CHROME, { framed: true }).join() === 'windows-settings,chrome-flag');
  t('gpu routes: a Mac and other systems get their own words', gpuRoutes(MAC).join() === 'mac' && gpuRoutes(LINUX).join() === 'other');
  t('gpu: the steps name the browser', browserName(EDGE) === 'Edge' && browserName(FF) === 'Firefox' && browserName(CHROME) === 'Chrome' && GPU_TEXT.settingsSteps('Edge')[2].includes('Edge'));
  const L = launcherText('https://game.example.org/play/?quality=auto&x=1%20b#painted', 'My Game!');
  const lines = L ? L.split('\r\n') : [];
  t('launcher: three lines, CRLF, Chrome first and Edge if Chrome is not installed', lines.length === 4 && lines[3] === '' && lines[0] === '@echo off' && /App Paths\\chrome\.exe/.test(lines[1]) && /set B=msedge/.test(lines[1]) && /set B=chrome$/.test(lines[1]), JSON.stringify(lines));
  t('launcher: the fast-card switch, its own profile folder and the page as an app window', /^start "" %B% --force_high_performance_gpu --user-data-dir="%LOCALAPPDATA%\\My Game\\%B%-profile" --app="https:\/\/game\.example\.org\/play\/\?quality=auto&x=1%%20b#painted"$/.test(lines[2] ?? ''), lines[2]);
  t('launcher: refuses anything but a plain http(s) address', launcherText('javascript:alert(1)', 'G') === null && launcherText('https://a.b/"&calc', 'G') === null && launcherText('file:///C:/x.html', 'G') === null && launcherText('https://a.b/ c', 'G') === null);
  t('card changed: from the built-in chip to an RTX is a switch', cardChanged('Intel(R) UHD Graphics', 'NVIDIA GeForce RTX 3060 Laptop GPU'));
  t('card changed: the first visit, the same card, or a move to another built-in chip is not', !cardChanged(null, 'NVIDIA GeForce RTX 3060 Laptop GPU') && !cardChanged('Intel(R) UHD Graphics', 'Intel(R) UHD Graphics') && !cardChanged('NVIDIA GeForce RTX 3060 Laptop GPU', 'Intel(R) UHD Graphics') && !cardChanged('Intel(R) UHD Graphics', 'SwiftShader') && !cardChanged('Intel(R) UHD Graphics', ''));
}

// kit/way-thread.ts: the way drawn into the world (runs 40-41 got lost on foot)
{
  const { placeAlong } = await kit('way-thread.js');
  const L = [[0, 0], [4, 0], [4, 6]];   // 10 m with a corner
  const p = placeAlong(L, { start: 1, ahead: 8, gap: .5, count: 14, phase: 0 });
  t('way thread: letters lie on the path, between start and the nearer of ahead or the end', p.length > 0 && p.every(q => q.d >= 1 && q.d <= 8 && ((Math.abs(q.z) < 1e-6 && q.x >= 0 && q.x <= 4) || (Math.abs(q.x - 4) < 1e-6 && q.z >= 0 && q.z <= 6))), JSON.stringify(p.slice(0, 3)));
  t('way thread: it turns the corner (some letters past 4 m are on the second leg)', p.some(q => q.d > 4.5 && Math.abs(q.x - 4) < 1e-6 && q.z > .4));
  const short = placeAlong([[0, 0], [2, 0]], { start: 1, ahead: 8, gap: .5, count: 14, phase: 0 });
  t('way thread: a near goal ends the thread at the goal, fading out there', short.every(q => q.d <= 2) && short.some(q => q.fade < 1));
  t('way thread: nothing when the goal is closer than the start', placeAlong([[0, 0], [1, 0]], { start: 1.1, ahead: 8, gap: .5, count: 14, phase: 0 }).length === 0);
  const a = placeAlong(L, { start: 1, ahead: 8, gap: .5, count: 14, phase: 0 }).map(q => q.d).sort((x, y) => x - y), b = placeAlong(L, { start: 1, ahead: 8, gap: .5, count: 14, phase: .2 }).map(q => q.d).sort((x, y) => x - y);
  t('way thread: the letters drift forward with the phase (and wrap, so the flow never stops)', b[0] !== a[0] && b.length > 0);
}
// kit/tap-guard.ts: one tap, one press (run 40: a late synthesized click undid "Take the note")
{
  const { tapGuard } = await kit('tap-guard.js');
  const g = tapGuard(); g.down(); g.touched();
  t('tap guard: the click a browser synthesizes after a touch press never presses again, however late', g.click({ detail: 1 }) === false && g.click({ detail: 1 }) === true);
  const k = tapGuard(); k.down(); k.touched();
  t('tap guard: a keyboard press (click with detail 0) always acts', k.click({ detail: 0 }) === true);
  const m = tapGuard(); m.down();
  t('tap guard: a mouse click acts; a click marked as touch does not', m.click({ detail: 1, pointerType: 'mouse' }) === true && m.click({ detail: 1, pointerType: 'touch' }) === false);
  const n = tapGuard(); n.touched(); n.down();
  t('tap guard: a new pointerdown starts afresh (a touch whose click never came does not swallow the next mouse click)', n.click({ detail: 1 }) === true);
}
// kit/bench.ts: frame statistics, the refresh step, stages, the views to cost, the recommendation, the table
{
  const { frameStats, snapRefresh, benchPlan, heaviestViews, recommend, formatResult } = await kit('bench.js');
  const f = frameStats([16, 17, 16, 60, 16, 70, 17, 16, 16, 16]);
  t('bench: frame stats give median, p90, longest and hitches over 50 ms', f.median === 16 && f.max === 70 && f.hitches === 2 && f.p90 === 70 && f.mean === 26, JSON.stringify(f));
  t('bench: fps snaps to a display step (71.8 → 72, 89.6 → 90, 47.8 → 48)', snapRefresh([71.8, 47]) === 72 && snapRefresh([89.6]) === 90 && snapRefresh([47.8, 24]) === 48);
  const V = [{ name: 'a', stage: 'town', quick: true }, { name: 'b', stage: 'town', quick: true }, { name: 'c', stage: 'dock', quick: true }, { name: 'd', stage: 'isle' }, { name: 'e', stage: 'town' }];
  const full = benchPlan(V, 'full'), quick = benchPlan(V, 'quick'), cost = benchPlan(V, 'cost', ['d', 'a']);
  t('bench: stages keep the views in order, one stage per run of the same place', full.map(s => s.id + ':' + s.views.map(v => v.name).join('')).join(' ') === 'town:ab dock:c isle:d town:e');
  t('bench: the quick run keeps only the quick views', quick.map(s => s.views.map(v => v.name).join('')).join('|') === 'ab|c');
  t('bench: cost runs the named views in the order named', cost.map(s => s.views[0].name).join('') === 'da');
  t('bench: the views to cost are the two slowest of the last run, unreached ones left out', heaviestViews([{ view: 'a', fps: 60 }, { view: 'b', fps: 24 }, { view: 'c', fps: 30 }, { view: 'd', fps: 5, reached: false }], ['a', 'b', 'c', 'd'], ['a']).join() === 'b,c');
  t('bench: with no earlier run, the game\'s defaults', heaviestViews(null, ['a', 'b'], ['b', 'a']).join() === 'b,a');
  const base = { tier: 'medium', tiers: ['low', 'medium', 'high'], floors: { low: .5, medium: .8, high: 1.25 }, refreshHz: 72, rows: [] };
  const r1 = recommend({ ...base, sweep: [{ res: .6, fps: [72, 72] }, { res: .8, fps: [72, 70] }, { res: 1, fps: [48, 24] }] });
  t('bench: recommends the sharpest resolution that holds the refresh step', /Holds 72 fps: Medium at 0.8x/.test(r1[0]), r1.join(' | '));
  const r2 = recommend({ ...base, sweep: [{ res: .6, fps: [72, 72] }, { res: 1, fps: [72, 72] }] });
  const rb = recommend({ ...base, rows: [{ view: 'a', fps: 72, res: 1, bad: 0 }, { view: 'b', fps: 72, res: 1, bad: 46 }], sweep: [{ res: 1, fps: [72, 72] }] });
  t('bench: bad (NaN) pixels in any view lead the recommendation as a rendering fault, naming the view', /^Rendering fault: 46 bad .* in b\./.test(rb[0]) && rb.some(l => /Holds 72 fps/.test(l)), rb.join(' | '));
  const rs = recommend({ ...base, rows: [{ view: 'a', fps: 28.8, res: 1 }, { view: 'b', fps: 48, res: 1 }, { view: 'c', fps: 72, res: 1 }], sweep: [{ res: .6, fps: [72, 72], views: ['a', 'b'] }, { res: 1, fps: [36, 48], views: ['a', 'b'] }] });
  t('bench: a swept view counts by the sweep, not by its one as-played reading (Intel courtyard, 21 Nov)', /Holds 72 fps: Medium at 0.6x/.test(rs[0]) || /0.6x/.test(rs[0]), rs.join(' | '));
  const rp = recommend({ ...base, rows: [{ view: 'a', fps: 72, res: 1 }, { view: 'd', fps: 36, res: 1 }], sweep: [{ res: .6, fps: [72], views: ['a'] }, { res: 1, fps: [72], views: ['a'] }] });
  t('bench: a view the sweep did not measure still caps every resolution (a processor-bound view)', !/Holds 72/.test(rp[0]), rp.join(' | '));
  const rc = recommend({ ...base, rows: [{ view: 'a', fps: 72, res: 1, bad: 0 }, { view: 'b', fps: 72, res: 1, bad: null }], sweep: [{ res: 1, fps: [72, 72] }] });
  t('bench: no fault line when every view is clean or unprobed', !rc.some(l => /Rendering fault/.test(l)), rc.join(' | '));
  t('bench: holding at full resolution notes the higher tier', r2.some(l => /High may hold/.test(l)), r2.join(' | '));
  const r3 = recommend({ ...base, sweep: [{ res: .6, fps: [48, 36] }, { res: .8, fps: [36, 30] }, { res: 1, fps: [24, 20] }] });
  t('bench: unable to hold the step, it falls back to 30 fps', /For 30 fps: Medium at 0.8x/.test(r3[0]), r3.join(' | '));
  const r4 = recommend({ ...base, tier: 'high', sweep: [{ res: .6, fps: [72, 72] }, { res: 1.25, fps: [40, 20] }] });
  t('bench: holding only under the tier\'s floor gives both choices, the steady rate and the full look (no "use")', /High holds 72 fps only at 0.6x, under its 1.25x floor \(worst view 20 fps there\)\. For the steady rate: Medium; for the full look: High at 1.25x/.test(r4[0]) && !/use Medium/.test(r4[0]), r4.join(' | '));
  // task J: the RTX laptop on a 1x screen held 144 fps on High at 1x and was told "use Medium" (High's floor is 1.25x)
  const rtx = { ...base, tier: 'high', refreshHz: 144, density: 1, sweep: [{ res: .6, fps: [144.9, 144.9] }, { res: .8, fps: [144.4, 144.9] }, { res: 1, fps: [144.9, 144.9] }] };
  const r6 = recommend(rtx);
  t('bench: a tier\'s floor is capped at the screen\'s density: a 1x screen holding 144 at 1x on High is told High', /^Holds 144 fps: High at 1x/.test(r6[0]) && !r6.some(l => /Medium/.test(l)), r6.join(' | '));
  const r7 = recommend({ ...rtx, density: 2, sweep: [{ res: 1, fps: [144, 144] }, { res: 1.25, fps: [144, 140] }, { res: 1.5, fps: [100, 90] }] });
  t('bench: on a denser screen the floor stands (1.25x holds on a 2x screen: High at 1.25x)', /^Holds 144 fps: High at 1.25x/.test(r7[0]), r7.join(' | '));
  const r8 = recommend({ ...rtx, rows: [{ fps: 144.9, res: 1 }, { fps: 36.1, res: 1 }] });
  t('bench: a view measured as played that ran slower counts against the sweep (36 fps in one view)', /^Cannot hold 144 fps in every view\. For 30 fps: High at 1x \(worst view 36\.1 fps\)/.test(r8[0]), r8.join(' | '));
  // (P0-A) the isles join the sweep: a resolution measured in several stages is one row (the worst view still decides), and a
  // row says whether its area was fully loaded when it was measured; one that was not is left out of the recommendation
  { const { addSweepRow, fmtRow } = await kit('bench.js'), sw = [];
    addSweepRow(sw, { res: 1, fps: [60, 50], meanFps: 55, worstP90Ms: 20, views: ['hero-vista', 'courtyard'] });
    addSweepRow(sw, { res: 1.5, fps: [40, 41], meanFps: 40.5, worstP90Ms: 30, views: ['hero-vista', 'courtyard'] });
    addSweepRow(sw, { res: 1, fps: [31, 90], meanFps: 60.5, worstP90Ms: 41, views: ['blossom-gate', 'chime-isle'] });
    t('bench: a resolution swept in two stages is one row, with every view and the worst p90', sw.length === 2 && sw[0].fps.join() === '60,50,31,90' && sw[0].views.join() === 'hero-vista,courtyard,blossom-gate,chime-isle' && sw[0].worstP90Ms === 41 && sw[0].meanFps === 57.8, JSON.stringify(sw));
    const row = (loaded, loadedMs) => ({ view: 'chime-isle', fps: 60, medianMs: 16, p90Ms: 17, costMs: 0, res: 1, draws: 500, tris: 900000, maxMs: 20, hitches: 0, enterMaxMs: 30, programs: 150, compiled: 4, stage: 'chime', reached: true, loaded, loadedMs });
    t('bench: a row records that its area was loaded and how long the bench waited', /area ready after 4\.2 s/.test(fmtRow(row(true, 4200))) && !/NOT LOADED/.test(fmtRow(row(true, 4200))), fmtRow(row(true, 4200)));
    t('bench: a row measured while its area was still filling in says so', /NOT LOADED/.test(fmtRow(row(false, 120000))), fmtRow(row(false, 120000)));
    t('bench: a view with no area (the town) says nothing about loading', !/LOADED|area ready/.test(fmtRow(row(null, null))), fmtRow(row(null, null)));
  }
  const { snappedStep, fmtCost } = await kit('bench.js');
  const onStep = Array.from({ length: 40 }, (_, i) => 27.7 + ((i % 3) - 1) * .2), mixed = Array.from({ length: 40 }, (_, i) => i % 2 ? 27.7 : 34.7);
  t('bench: frames held on one refresh step are recognised (36 fps), a mix of steps is not', snappedStep(onStep) === 36.1 && snappedStep(mixed) === null, `${snappedStep(onStep)} ${snappedStep(mixed)}`);
  const ce = (effect, ms, gpuMs) => ({ effect, ms, savedMs: 25.2 - ms, gpuMs, savedGpuMs: gpuMs === null ? null : +(8.9 - gpuMs).toFixed(2), fps: 36.1 });
  const g = fmtCost({ view: 'court', res: 1, method: 'GPU timer queries', baseMs: 25.2, baseGpuMs: 8.9, base: { fps: 36.1 }, headline: 'gpu', effects: [ce('glow', 25.5, 8.5), ce('cloud sea', 24.9, 6.4), ce('contact AO', 25.0, 7.3)] });
  const gl = g.split('\n');
  t('bench: with the GPU timer, the GPU time is the headline and the largest saving comes first', /GPU 8.9 ms a frame \(frame 25.2 ms, 36.1 fps\)/.test(gl[0]) && /cloud sea +off: GPU saves +2\.5 ms/.test(gl[1]) && /contact AO/.test(gl[2]) && /glow/.test(gl[3]), g);
  const n = fmtCost({ view: 'v', res: 3, method: 'no GPU timer', baseMs: 27.7, baseGpuMs: null, base: { fps: 36.1 }, headline: 'none', snappedFps: 36.1, effects: [ce('glow', 27.7, null)] });
  t('bench: without a timer and with frames stuck on a step, it says plainly the effects could not be separated', /NOT SEPARABLE: the frames stayed on the 36.1 fps refresh step/.test(n), n);
  const r5 = recommend({ ...base, tier: 'low', sweep: [{ res: .6, fps: [20, 12] }], gpuClass: 'integrated-pc', valid: false });
  t('bench: invalid runs, the lowest tier and the built-in chip are all said', /hidden/.test(r5[0]) && /lowest tier/.test(r5[1]) && /built-in graphics chip/.test(r5[2]), r5.join(' | '));
  const txt = formatResult({ label: 'x', mode: 'quick', gpu: 'Intel(R) UHD Graphics', gpuClass: 'integrated-pc', tier: 'medium', build: 'b1', screen: [844, 390, 2], where: 'browser', awake: 'wake lock', valid: true, hiddenSeen: false,
    rows: [{ view: 'hero-vista', fps: 60, medianMs: 16.7, p90Ms: 18, costMs: 0, res: 1, draws: 100, tris: 2e5, maxMs: 80, hitches: 1, enterMaxMs: 300, programs: 40, compiled: 3, stage: 'town', reached: true }],
    meanFps: 60, meanCostMs: 0, sweep: [], cost: [{ view: 'hero-vista', res: 2, method: 'raised resolution', baseMs: 30, baseGpuMs: null, base: { fps: 33 }, effects: [{ effect: 'glow', ms: 25, savedMs: 5, gpuMs: null, savedGpuMs: null, fps: 40 }] }], refreshHz: 60, recommendation: ['r'], at: '', version: 2 });
  t('bench: the table names the card, its class, tier, build, screen, and each part', /Intel\(R\) UHD Graphics \(integrated-pc\) · tier medium · build b1/.test(txt) && /844x390 @2/.test(txt) && /max   80 ms   1 hitch/.test(txt) && /40 prog \(\+3\)/.test(txt) && /glow +off: saves +5.0 ms/.test(txt) && /RECOMMENDATION\nr/.test(txt), txt);
  // memory, census, load marks, soak (task P)
  const { targetBytes, memoryEstimate, censusTop, censusName, loadTable, soakSummary, fmtSoak, fmtMemory } = await kit('bench.js');
  const hd = { w: 100, h: 100, type: 1016, format: 1023, count: 1, depth: true, depthTex: true };
  t('bench memory: a half-float target with a depth texture is 8+4 bytes a pixel; 4x MSAA adds the multisampled colour and depth',
    targetBytes({ ...hd, samples: 0 }) === 1e4 * 12 && targetBytes({ ...hd, samples: 4 }) === 1e4 * (8 * 5 + 16 + 4), `${targetBytes({ ...hd, samples: 0 })} ${targetBytes({ ...hd, samples: 4 })}`);
  t('bench memory: a byte RGBA target without depth is 4 bytes a pixel; a red float one 4; a cube six faces',
    targetBytes({ w: 10, h: 10, samples: 0, type: 1009, format: 1023, count: 1, depth: false, depthTex: false }) === 400 && targetBytes({ w: 10, h: 10, samples: 0, type: 1015, format: 1028, count: 1, depth: false, depthTex: false }) === 400 && targetBytes({ w: 10, h: 10, samples: 0, type: 1009, format: 1023, count: 1, depth: false, depthTex: false, cube: true }) === 2400);
  const me = memoryEstimate([{ ...hd, w: 1024, h: 1024, samples: 4 }, { ...hd, w: 1024, h: 1024, samples: 0 }], { w: 1024, h: 1024, antialias: true });
  t('bench memory: the estimate sums the targets in MB, the largest first, and the canvas apart (more with antialias)', me.targets === 2 && me.targetsMB === 72 && me.biggest[0].size === '1024x1024 MSAA4' && me.canvasMB === 44 && /render targets ~72 MB in 2/.test(fmtMemory(me)), JSON.stringify(me));
  const cs = censusTop([{ name: 'a', pass: 'p1', draws: 3, tris: 10 }, { name: 'b', pass: 'p1', draws: 1, tris: 900 }, { name: 'a', pass: 'p2', draws: 2, tris: 5 }, { name: 'c', pass: 'p2', draws: 1, tris: 1 }], 2);
  t('bench census: draws sum by name, the top n by draws and by triangles, and per pass', cs.byDraws.map(e => e.name + e.draws).join() === 'a5,b1' && cs.byTris.map(e => e.name + e.tris).join() === 'b900,a15' && cs.passes.map(p => p.name + ':' + p.draws).join() === 'p1:4,p2:3', JSON.stringify(cs));
  const sc = { isScene: true }, grp = { name: 'outer', parent: sc }, mid = { name: 'inner', parent: grp }, leaf = { type: 'Mesh', parent: mid }, lone = { type: 'Mesh', parent: sc };
  t('bench census: an object is named by its nearest named ancestor and the outermost one; unnamed by its type; a pass drawn without a scene is one entry',
    censusName(leaf, sc) === 'inner < outer' && censusName(grp, sc) === 'outer' && censusName(lone, sc) === '(unnamed Mesh)' && censusName(leaf, { isMesh: true }) === '(full-screen passes)');
  const lt = loadTable([{ name: 'first frame', startTime: 3000 }, { name: 'world built', startTime: 1200 }], { ms: 800, files: 12, kb: 2048 });
  t('bench load: marks in time order with the gap from the one before, the last file in among them', lt.map(m => m.ms + ':' + m.gapMs).join() === '800:800,1200:400,3000:1800' && /12 files, 2048 KB/.test(lt[0].name), JSON.stringify(lt));
  const rows = [{ min: .5, fps: 60, p90Ms: 18, res: 1, battery: .9, charging: false }, { min: 10, fps: 48, p90Ms: 25, res: 1, battery: .8, charging: false }, { min: 15.5, fps: 50, p90Ms: 22, res: 1, battery: .75, charging: false }];
  const ss = soakSummary(rows);
  t('bench soak: first and last fps, the drop, the slowest sample and the battery drain an hour', ss.firstFps === 60 && ss.lastFps === 50 && ss.dropPct === 16.7 && ss.worstFps === 48 && ss.worstAtMin === 10 && ss.batteryPerHour === 60, JSON.stringify(ss));
  t('bench soak: no battery figure while charging or where the browser gives none', soakSummary(rows.map(r => ({ ...r, charging: true }))).batteryPerHour === null && /battery not reported/.test(fmtSoak({ view: 'v', minutes: 1, rows: rows.map(r => ({ ...r, battery: null, charging: null })) })));
}

// kit/frame-cap.ts: the screen's rate, Auto's cap, the gate that keeps a cap, the resolution a player may choose (task P)
{
  const { refreshFrom, capFps, frameGate, resRange, capFromNumber, capToNumber } = await kit('frame-cap.js');
  const at = (ms, n, slow = []) => Array.from({ length: n }, (_, i) => slow.includes(i) ? 40 : ms + ((i % 3) - 1) * .2);
  t('frame cap: the refresh rate is read from the quick frames (a 120 Hz screen with slow frames among them is 120)', refreshFrom(at(8.33, 90, [3, 9, 20, 40, 41, 60])) === 120 && refreshFrom(at(16.7, 90)) === 60 && refreshFrom(at(8.33, 5)) === 0);
  t('frame cap: Auto caps a phone over 60 Hz at 60, and nothing else (a 60 Hz phone, a fast laptop)', capFps('auto', true, 120) === 60 && capFps('auto', true, 60) === 0 && capFps('auto', false, 144) === 0 && capFps(30, false, 144) === 30 && capFps('max', true, 120) === 0);
  t('frame cap: the stored numbers read back as the choices', [-1, 0, 30, 60].map(n => capToNumber(capFromNumber(n))).join() === '-1,0,30,60' && capFromNumber(7) === 'auto');
  const gate = (hz, fps, secs = 2) => { const g = frameGate(); let n = 0; for (let k = 0; k < hz * secs; k++) if (g(k * 1000 / hz, fps)) n++; return n / secs; };
  t('frame cap: the gate gives 60 on a 120 Hz and on a 144 Hz screen, 30 on a 60 Hz one, every frame when uncapped', gate(120, 60) === 60 && Math.abs(gate(144, 60) - 60) <= 1 && gate(60, 30) === 30 && gate(90, 0) === 90 && gate(60, 60) === 60, `${gate(120, 60)} ${gate(144, 60)} ${gate(60, 30)} ${gate(90, 0)} ${gate(60, 60)}`);
  const even = (() => { const g = frameGate(), on = []; for (let k = 0; k < 24; k++) if (g(k * 1000 / 120, 60)) on.push(k); return on.slice(1).every((v, i) => v - on[i] === 2); })();
  t('frame cap: on a 120 Hz screen every other frame (even pacing)', even);
  const r1 = resRange(1.25, 2, 2.75), r2 = resRange(1.25, 2, 1), r3 = resRange(.8, 1.5, 3);
  t('frame cap: the resolution range is the tier\'s, never above the screen, and a screen under the floor gets its own density only', r1.min === 1.25 && r1.max === 2 && r2.min === 1 && r2.max === 1 && r3.min === .8 && r3.max === 1.5, JSON.stringify([r1, r2, r3]));
}

// kit/utter.ts: phrases are read in order; the first thing named is made at once
const { speak } = await kit('utter.js');
const U = { lexicon: { bridge: { kind: 'thing', thing: 'bridge' }, long: { kind: 'size', scale: 2 }, paper: { kind: 'material', material: 'paper', weak: true }, away: { kind: 'facing', away: true } },
  things: { bridge: { archetype: 'span', size: 4 }, noodle: { archetype: 'span', size: 6, weak: true } }, guesses: { long: 'noodle' } };
const gap = { need: { archetype: 'span', length: 7 }, slots: 3 };
t('utter: modifiers before the thing shape it', speak(U, ['long', 'bridge'], gap).works);
t('utter: a modifier after the thing is too late', speak(U, ['bridge', 'long'], gap).reason === 'too-short' && speak(U, ['bridge', 'long'], gap).late[0] === 'long');
t('utter: a weak material gives way', speak(U, ['long', 'paper', 'bridge'], gap).reason === 'too-weak');
t('utter: facing away is the wrong way', speak(U, ['away', 'long', 'bridge'], gap).reason === 'wrong-way');
t('utter: no thing named, the engine finishes the phrase with its guess', speak(U, ['long'], gap).guessed && speak(U, ['long'], gap).thing === 'noodle');
const U2 = { ...U, lexicon: { ...U.lexicon, rope: { kind: 'thing', thing: 'rope', asMaterial: { material: 'rope' } } }, things: { ...U.things, rope: { archetype: 'prop', size: 1 } } };
t('utter: a thing word before another thing is its material ("rope bridge")', (m => m.thing === 'bridge' && m.material === 'rope')(speak(U2, ['rope', 'bridge'], gap)));
t('utter: ...but after it, too late ("bridge rope")', (m => m.thing === 'bridge' && m.late[0] === 'rope')(speak(U2, ['bridge', 'rope'], gap)));
t('utter: words past the context are not read', speak(U, ['long', 'bridge'], { ...gap, slots: 1 }).thing === 'noodle');
// working memory: the newest words stay, the oldest are forgotten (a context window)
const mem = { ...gap, slots: 2, memory: 'recent' };
t('utter: with a working memory, the oldest word is forgotten', (m => m.forgotten[0] === 'long' && m.thing === 'bridge' && m.size === 4)(speak(U, ['long', 'paper', 'bridge'], mem)));
t('utter: ...and what fits is read whole', (m => m.works && !m.forgotten.length)(speak(U, ['long', 'bridge'], mem)));
t('utter: without one, the first words stay', (m => m.thing === 'noodle' && !m.forgotten.length)(speak(U, ['long', 'paper', 'bridge'], { ...gap, slots: 2 })));

// kit/ngram.ts: a next-word engine learns pairs by reading and says only its likeliest few
const { createNgram, clauses } = await kit('ngram.js');
const ng = createNgram(2); ['a long way.', 'a long way.', 'long ago.', 'long noodle.', 'long bridge.'].forEach(x => ng.read(x));
t('ngram: no pair is counted across a full stop or comma', clauses('long. bridge, way')[0].length === 1 && ng.count('way', 'long') === 0);
t('ngram: suggestions are what it read after the word, most often first', (s => s[0].word === 'way' && s[0].count === 2)(ng.suggest(['long'])));
t('ngram: only the likeliest few are sayable; rarer ones are shown, not said', (s => s.length === 4 && s.filter(x => x.ok).length === 1 && !s[3].ok)(ng.suggest(['long'], 1, 5)));
t('ngram: a word tied with the last sayable one is sayable too', (s => s.filter(x => x.ok).length === 4)(ng.suggest(['long'], 2, 5)));
t('ngram: ties go to the pair read first', ng.suggest(['long'])[1].word === 'ago');
ng.read('long bridge, long bridge, long bridge.');
t('ngram: reading more of a pair makes it likelier', ng.suggest(['long'])[0].word === 'bridge' && ng.count('long', 'bridge') === 4);
t('ngram: let it finish takes its favourite each time and stops when told', ng.complete(['a'], 3).join(' ') === 'a long bridge' && ng.complete(['a'], 3, w => w.length === 2).join(' ') === 'a long');
t('ngram: it suggests nothing after a word it never read anything after', ng.suggest(['zebra']).length === 0);
const ng3 = createNgram(3); ng3.read('a long way. the long bridge.');
t('ngram: a bigger n reads two words back, and falls back to one', ng3.suggest(['the', 'long'])[0].word === 'bridge' && ng3.suggest(['so', 'long'])[0].word === 'way');
// kit/pose-hold.ts: layered motion on clips. The mixer skips writing a bone whose value didn't
// change, so a rig that resets to rest before it popped to rest whenever a clip held still
// (11 Oct, idle flicker on PC). Proven on the real Idle clip, which holds still in places.
{
  const T = await import('three'); const { poseBase } = await kit('pose-hold.js');
  const { readFileSync } = await import('node:fs');
  const data = JSON.parse(readFileSync('public/characters/zip-ual-clips.json', 'utf8')), c = data.clips.find(c => c.name === 'Idle');
  const n = c.hips.length / 3, times = new Float32Array(n); for (let i = 0; i < n; i++) times[i] = Math.min(c.duration, i / c.fps);
  const clip = new T.AnimationClip('Idle', c.duration, Object.entries(c.tracks).map(([b, q]) => new T.QuaternionKeyframeTrack(`${b}.quaternion`, times, q)));
  const worst = hold => { const root = new T.Object3D(), bones = Object.keys(c.tracks).map(k => { const b = new T.Bone(); b.name = k; root.add(b); return b; });
    const rest = bones.map(b => b.quaternion.clone()), base = poseBase(bones), mixer = new T.AnimationMixer(root); mixer.clipAction(clip).play();
    let prev = null, max = 0;
    for (let f = 0; f < 45 * 6; f++) { if (hold) base.restore(); else bones.forEach((b, i) => b.quaternion.copy(rest[i]));
      mixer.update(1 / 45); if (hold) base.keep();
      const now = bones.map(b => b.quaternion.clone()); if (prev) now.forEach((q, i) => { max = Math.max(max, q.angleTo(prev[i]) * 180 / Math.PI); }); prev = now; }
    return max; };
  const popped = worst(false), held = worst(true);
  t('pose-hold: resetting to rest before the mixer pops a bone when the clip holds still (the bug, reproduced)', popped > 10, popped.toFixed(1) + '°');
  t('pose-hold: starting from the last clip pose, idle never jumps more than 3° a frame', held < 3, held.toFixed(1) + '°');
}

// kit/menu-tabs.ts: the Play tab marks the way in being played (the most specific match)
{
  const { currentMode } = await kit('menu-tabs.js');
  const G = [{ title: 'a', modes: [{ id: 'main', label: '', set: {} }, { id: 'ch', label: '', set: { beat: 'b' } }, { id: 'old', label: '', set: { beat: 'b', mech: 'm' } }] }, { title: 'x', modes: [{ id: 'lab', label: '', set: { lab: 'l' } }] }];
  const at = q => currentMode(G, new URLSearchParams(q));
  t('menu: plain address is the main way in, even with title=0', at('') === 'main' && at('title=0') === 'main');
  t('menu: a chapter and a variant of it are told apart', at('beat=b') === 'ch' && at('beat=b&mech=m') === 'old');
  t('menu: an address no way in matches marks none', at('lab=zzz') === null);
}

// kit/nav.ts: a way on foot round walls; the arrow faces the way, not the goal through a wall
const { findPath, wayPoint, clearLine } = await kit('nav.js');
// a room 10 m square with a wall across the middle (z 0) open only at its east end (x > 3)
const room = (x, z) => Math.abs(x) < 5 && Math.abs(z) < 5 && !(Math.abs(z) < .3 && x < 3);
const way = findPath(room, [-3, -3], [-3, 3]);
t('nav: a clear line is walked straight', (p => p.length === 1 && p[0][0] === 2 && p[0][1] === -2)(findPath(room, [-3, -2], [2, -2])));
t('nav: a wall in the way is walked round, through the gap', !!way && way.some(p => p[0] > 2.8 && Math.abs(p[1]) < 1) && way.at(-1)[0] === -3 && way.at(-1)[1] === 3, JSON.stringify(way));
t('nav: every leg of the way is clear', !!way && [[-3, -3], ...way].every((p, i, a) => i === 0 || clearLine(room, a[i - 1], p)));
const wp = wayPoint(room, [-3, -3], [-3, 3]);
t('nav: the way to face points at the gap, not at the goal through the wall', wp[0] > 2, JSON.stringify(wp));
const shut = (x, z) => Math.abs(x) < 5 && Math.abs(z) < 5 && Math.abs(z) > .3;
t('nav: an unreachable goal gives the nearest reachable spot', (p => !!p && Math.abs(p.at(-1)[1]) < 1.2 && p.at(-1)[1] < 0)(findPath(shut, [0, -3], [0, 3])));
t('nav: standing nowhere gives no way', findPath(room, [20, 20], [0, 0]) === null);
// kit/assemble-rules.ts: a build from parts with costs against a limit, as rules data
{ const { assemblyRules, assemblyAnswers } = await kit('assemble-rules.js'); const { GameRulesEngine } = await kit('game-rules.js');
  const spec = { slots: { a: [{ id: 'x', cost: 1 }, { id: 'y', cost: 3 }], b: [{ id: 'p', cost: 2 }, { id: 'q', cost: 1 }] }, limit: 3,
    check: { action: 'go', decision: 'fit', right: { choice: 'ok', effects: [{ op: 'set', field: 'done', value: true }] }, wrong: [{ choice: 'over' }] } };
  const r = assemblyRules(spec);
  const rules = { schemaVersion: '1', id: 't.assemble', version: '1', state: { done: { type: 'boolean', initial: false }, ...r.state }, actions: r.actions, objectives: { done: { when: { field: 'done' } } } };
  const E = new GameRulesEngine(rules); let st = E.initialState(), ev = [];
  const act = a => { const tr = E.apply(st, a); st = tr.state; ev = tr.events.map(e => e.id); };
  let refused = false; try { act('go'); } catch { refused = true; }
  t('assemble: the build can\'t be checked until every slot is filled', refused);
  act('a.y'); act('b.p');
  t('assemble: the cost adds up as parts go in', st.cost === 5, JSON.stringify(st));
  act('go'); t('assemble: over the limit is judged wrong, with its reason', ev.includes('decide:fit:wrong:over') && !st.done, JSON.stringify(ev));
  act('a.clear'); act('a.x'); t('assemble: taking a part out subtracts what it cost', st.cost === 3, JSON.stringify(st));
  act('go'); t('assemble: within the limit is right, and its effects apply', ev.includes('decide:fit:right:ok') && st.done === true, JSON.stringify(ev));
  t('assemble: the answers are the builds within the limit', assemblyAnswers(spec).length === 2, JSON.stringify(assemblyAnswers(spec))); }
// kit/tri-bvh.ts (task J): the camera's first hit through a triangle tree equals Mesh.raycast's, for every side,
// a mirrored and a moved mesh, a material array with groups, near/far and the minimum distance
{ const T = await import('three'); const { meshFirstHit } = await kit('tri-bvh.js');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tk = new T.TorusKnotGeometry(1.2, .4, 160, 24);   // 7680 triangles, indexed
  const loose = new T.IcosahedronGeometry(1, 6);           // not indexed
  const grouped = new T.BoxGeometry(2, 2, 2, 6, 6, 6);     // six groups
  const cases = [
    ['front', new T.Mesh(tk, new T.MeshBasicMaterial({ side: T.FrontSide }))],
    ['double', new T.Mesh(tk, new T.MeshBasicMaterial({ side: T.DoubleSide }))],
    ['back', new T.Mesh(loose, new T.MeshBasicMaterial({ side: T.BackSide }))],
    ['groups', new T.Mesh(grouped, [T.FrontSide, T.BackSide, T.DoubleSide, T.FrontSide, T.BackSide, T.DoubleSide].map(side => new T.MeshBasicMaterial({ side })))],
  ];
  const mirrored = new T.Mesh(tk, new T.MeshBasicMaterial({ side: T.FrontSide })); mirrored.scale.set(-1.3, .8, 1.1); mirrored.rotation.set(.4, 1.1, -.3); mirrored.position.set(.5, -.2, .3); mirrored.updateMatrixWorld(true);
  cases.push(['mirrored+moved', mirrored]);
  const rc = new T.Raycaster(); let same = 0, total = 0, hits = 0, worst = 0, bad = '';
  for (const [name, m] of cases) { m.updateMatrixWorld(true);
    for (let i = 0; i < 400; i++) {
      const o = new T.Vector3(rnd() * 8 - 4, rnd() * 8 - 4, rnd() * 8 - 4).multiplyScalar(i % 4 ? 1 : .2), d = new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize();
      const far = .5 + rnd() * 7, min = i % 3 ? .15 : 0; rc.set(o, d); rc.far = far;
      const ref = rc.intersectObjects([m], false).find(h => h.distance > min)?.distance ?? null, got = meshFirstHit(m, rc.ray, rc.near, rc.far, min);
      total++; if (ref !== null) hits++;
      const ok = ref === null ? got === null : got !== null && got !== undefined && Math.abs(got - ref) < 1e-9; if (ok) same++; else if (!bad) bad = `${name} #${i}: ${ref} vs ${got}`;
      if (ref !== null && typeof got === 'number') worst = Math.max(worst, Math.abs(got - ref)); } }
  t(`tri-bvh: the first hit equals Mesh.raycast on ${total} rays (${hits} hits) over front, double, back, grouped, mirrored meshes`, same === total && hits > 300, bad + ' worst ' + worst);
  const own = new T.Mesh(tk, new T.MeshBasicMaterial()); own.raycast = () => {};
  const sk = new T.InstancedMesh(tk, new T.MeshBasicMaterial(), 2);
  t('tri-bvh: a mesh with its own raycast, or an instanced one, is left to three', meshFirstHit(own, rc.ray, 0, 9, 0) === undefined && meshFirstHit(sk, rc.ray, 0, 9, 0) === undefined);
  const moved = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ side: T.DoubleSide })); moved.updateMatrixWorld(true); rc.set(new T.Vector3(0, 0, 5), new T.Vector3(0, 0, -1)); rc.far = 20;
  const a = meshFirstHit(moved, rc.ray, 0, 20, 0); moved.position.z = 2; moved.updateMatrixWorld(true); const b = meshFirstHit(moved, rc.ray, 0, 20, 0);
  t('tri-bvh: a solid that moves answers at its new place (5 then 3)', Math.abs(a - 5) < 1e-9 && Math.abs(b - 3) < 1e-9, `${a} ${b}`); }
// kit/single-pass.ts (task J): one pass only where three's two-pass draw of a transparent double-sided material cannot differ
{ const T = await import('three'); const { twoPassNeeded, isPlanar, singlePassWhereSafe } = await kit('single-pass.js');
  const m = (o) => ({ transparent: true, side: T.DoubleSide, forceSinglePass: false, blending: T.NormalBlending, depthWrite: false, ...o });
  t('single-pass: an additive glow that writes no depth needs one pass, whatever its shape', twoPassNeeded(m({ blending: T.AdditiveBlending }), [{ planar: false }]) === 'single');
  t('single-pass: a flat mesh needs one pass; a closed one keeps two; one curved user keeps two', twoPassNeeded(m({}), [{ planar: true }]) === 'single' && twoPassNeeded(m({}), [{ planar: false }]) === 'two' && twoPassNeeded(m({ depthWrite: true }), [{ planar: true }, { planar: false }]) === 'two');
  t('single-pass: opaque, single-sided or already single materials are left alone', twoPassNeeded(m({ transparent: false }), [{ planar: true }]) === 'already' && twoPassNeeded(m({ side: T.FrontSide }), [{ planar: true }]) === 'already');
  const pos = (g) => g.getAttribute('position');
  const rot = new T.PlaneGeometry(2, 3, 4, 4); rot.rotateX(.7); rot.rotateY(1.2); rot.translate(3, 1, -2);
  const bent = new T.PlaneGeometry(2, 3, 4, 4); bent.getAttribute('position').setZ(5, .05);
  t('single-pass: planar test: a turned and moved plane is flat, a ring is flat, a plane with one vertex lifted and a sphere are not', isPlanar(pos(rot).array, pos(rot).count) && isPlanar(pos(new T.RingGeometry(1, 2, 16)).array, pos(new T.RingGeometry(1, 2, 16)).count) && !isPlanar(pos(bent).array, pos(bent).count) && !isPlanar(pos(new T.SphereGeometry(1)).array, pos(new T.SphereGeometry(1)).count));
  const root = new T.Group(), beam = new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide }), glass = new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide });
  root.add(new T.Mesh(new T.PlaneGeometry(1, 9), beam), new T.Mesh(new T.PlaneGeometry(1, 9), beam), new T.Mesh(new T.SphereGeometry(1), glass));
  const line = new T.LineBasicMaterial({ transparent: true, side: T.DoubleSide }); root.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3(1, 0, 0)]), line));
  const r1 = singlePassWhereSafe(root);
  t('single-pass: on a scene, flat beams go to one pass; a bubble and a line (drawn in both passes) keep two', beam.forceSinglePass && !glass.forceSinglePass && !line.forceSinglePass && r1.single.length === 1 && r1.two.length === 2, JSON.stringify(r1));
  root.add(new T.Mesh(new T.SphereGeometry(1), beam)); singlePassWhereSafe(root);
  t('single-pass: when a curved mesh later takes a material set to one pass, it goes back to two', beam.forceSinglePass === false); }
// kit/oblique.ts (task J): the reflection camera clips at the water through its projection; where things land is unchanged
{ const T = await import('three'); const { obliqueNear } = await kit('oblique.js');
  const cam = new T.PerspectiveCamera(56, 1.6, .1, 600); cam.position.set(2, -1.3, 4); cam.up.set(0, -1, 0); cam.lookAt(0, 3, -6); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const before = cam.projectionMatrix.clone(), water = new T.Plane(new T.Vector3(0, 1, 0), -.52);
  obliqueNear(cam, water);
  const ndc = (p, m) => new T.Vector4(p.x, p.y, p.z, 1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(m);
  const on = new T.Vector3(.7, .52, -3), above = new T.Vector3(.4, 2.5, -8), below = new T.Vector3(.4, -.4, -5);
  const a = ndc(on, cam.projectionMatrix), b = ndc(above, cam.projectionMatrix), c = ndc(below, cam.projectionMatrix), a0 = ndc(on, before);
  t('oblique: a point on the water lands on the near plane, above it inside, below it clipped', Math.abs(a.z / a.w + 1) < 1e-6 && b.z / b.w > -1 && b.z / b.w < 1 && c.z / c.w < -1, `${a.z / a.w} ${b.z / b.w} ${c.z / c.w}`);
  t('oblique: where a point lands on the picture (x, y, w) does not change', Math.abs(a.x - a0.x) < 1e-9 && Math.abs(a.y - a0.y) < 1e-9 && Math.abs(a.w - a0.w) < 1e-9);
  t('oblique: the inverse projection follows', cam.projectionMatrixInverse.clone().multiply(cam.projectionMatrix).equals(new T.Matrix4()) || cam.projectionMatrixInverse.clone().multiply(cam.projectionMatrix).elements.every((v, i) => Math.abs(v - new T.Matrix4().elements[i]) < 1e-9)); }
// kit/camera-room.ts (task L, blind runs 40-41): the follow camera slips round to the side with room, a little, and a
// drag into a wall stops there instead of pressing the camera into the player's head
{ const { roomySlip, stepSlip, CAMERA_ROOM: S } = await kit('camera-room.js');
  const open = () => 6, wallLeft = a => (a < -.25 ? .5 : 6), corridor = a => (Math.abs(a) <= .2 ? 6 : .4), cave = () => .6;
  t('camera room: a view with room is left alone', roomySlip(.3, open) === 0 && roomySlip(0, corridor) === 0);
  const s1 = roomySlip(-.6, wallLeft);
  t('camera room: turned into a wall, the camera slips to the nearest angle with room (-0.6 -> -0.15)', Math.abs(s1 - .45) < 1e-9, String(s1));
  t('camera room: in a doorway (room only straight back) a drag 50 deg off comes back to the opening', Math.abs(-.9 + roomySlip(-.9, corridor)) <= .2 + 1e-9);
  t('camera room: no room anywhere near: no slip (the squeeze rules take over)', roomySlip(.4, cave) === 0);
  t('camera room: walking, it slips at most walkSlip (no wide swings mid-walk)', roomySlip(-.9, corridor, S, 0, true) === 0 && Math.abs(roomySlip(-.6, wallLeft, S, 0, true)) <= S.walkSlip + 1e-9);
  t('camera room: never further round than maxSlip', Math.abs(roomySlip(0, a => (a > 1.2 ? 6 : .3))) === 0 && Math.abs(roomySlip(0, a => (a > .8 ? 6 : .3))) <= S.maxSlip + 1e-9);
  const sym = a => (Math.abs(a) >= .29 ? 6 : .4);
  t('camera room: two equal sides: it stays on the side it slipped to (no hunting)', roomySlip(0, sym, S, .3) > 0 && roomySlip(0, sym, S, -.3) < 0);
  { const r = stepSlip(-.92, 0, .62, 1, true); t('camera room: a drag past the wall is dropped beyond hold; the camera angle is the same', Math.abs(r.yaw + r.slip - (-.92 + .62)) < 1e-9 && Math.abs(r.slip - S.hold) < 1e-9, JSON.stringify(r)); }
  { const r = stepSlip(-.6, 0, .3, .05, false); t('camera room: without a drag it eases round (never a jump) and the player angle stays', r.yaw === -.6 && r.slip > 0 && r.slip < .3); }
}
// kit/pieces.ts: a vocabulary splits words longest first, and a split written by hand is held to it (made-up words)
{ const { splitWord, splitText, cutsOf, cutAt, checkPieces } = await kit('pieces.js');
  const V = ['moss', 'mo', 'ss', 'ing', 'in', 'g', 'pond'];
  t('pieces: a word in the vocabulary is one piece', splitWord('Pond', V)?.join('|') === 'Pond');
  t('pieces: longest first ("moss", not "mo"+"ss"), case kept', splitWord('Mossing', V)?.join('|') === 'Moss|ing');
  t('pieces: a word the vocabulary cannot spell is null', splitWord('frog', V) === null && splitText('moss frog', V) === null);
  t('pieces: cuts are letter offsets, and cutting there gives the pieces back', cutsOf(['Moss', 'ing']).join() === '4' && cutAt('Mossing', [4]).join('|') === 'Moss|ing');
  t('pieces: a hand-written split that is not longest first is caught', checkPieces(V, [{ text: 'mossing', pieces: [['mo', 'ss', 'ing']] }]).length === 1 && !checkPieces(V, [{ text: 'mossing pond', pieces: [['moss', 'ing'], ['pond']] }]).length);
  t('pieces: a piece shorter than the minimum is reported', checkPieces(V, [], { minPiece: 2 }).some(x => x.includes('"g"'))); }
// kit/cuts.ts (task P1-L3): a cut step's answers come from its pieces and its room, never written; its rules judge them
{ const { cutAnswers, cutRules, cutRoute, gapsOf, checkCuts } = await kit('cuts.js'); const { GameRulesEngine } = await kit('game-rules.js');
  const C = { schema: 'vibelearn.cuts.v1', vocab: ['moss', 'mo', 'ss', 'ing', 'pond', 'the'], text: 'the mossing pond', room: 3 };
  const A = cutAnswers(C);
  t('cuts: the right cuts are where the pieces meet, longest first', A.cuts.join() === 'gap.1.4' && A.pieces.join('|') === 'the|moss|ing|pond', JSON.stringify(A));
  t('cuts: a rail of 3 drops the oldest piece; it still holds from the second word', A.fell.join() === 'the' && A.heard === 1, JSON.stringify(A));
  t('cuts: with every word one piece, or no room limit, the answers change', cutAnswers({ ...C, vocab: ['the', 'mossing', 'pond'] }).cuts.length === 0 && cutAnswers({ ...C, room: undefined }).heard === 0);
  const r = cutRules(C, { when: true, decisions: { cuts: 'cut-it', heard: 'holds' }, done: [{ op: 'set', field: 'done', value: true }] });
  const rules = { schemaVersion: '1', id: 't.cuts', version: '1', state: { done: { type: 'boolean', initial: false }, ...r.state }, actions: r.actions, objectives: { done: { when: { field: 'done' } } } };
  const play = acts => { const E = new GameRulesEngine(rules); let st = E.initialState(); const ev = []; for (const a of acts) { const tr = E.apply(st, a); st = tr.state; ev.push(...tr.events.map(e => e.id)); } return { st, ev }; };
  t('cuts: a toggle per gap, each its own action', gapsOf(C).length === 2 + 6 + 3 && gapsOf(C).every(g => rules.actions[g]));
  { const p = play(cutRoute(C)); t('cuts: the derived route is judged right twice and finishes', p.ev.includes('decide:cut-it:right:pieces') && p.ev.includes('decide:holds:right:1-mossing') && p.st.done === true, JSON.stringify(p.ev)); }
  { const p = play(['cut', 'hear.0']); t('cuts: no marks is "one piece a word", and the whole text held is wrong here', p.ev.includes('decide:cut-it:wrong:one-per-word') && p.ev.includes('decide:holds:wrong:0-the'), JSON.stringify(p.ev)); }
  { const p = play(['gap.1.2', 'cut']); t('cuts: other marks are "other cuts", and the marks are cleared once cut', p.ev.includes('decide:cut-it:wrong:other-cuts') && !p.st['gap.1.2'] && p.st.cutStep === 'heard', JSON.stringify(p)); }
  t('cuts: a word the pieces cannot spell is reported', checkCuts({ ...C, text: 'the frog' }).some(x => x.includes('"frog"')) && !checkCuts(C).length); }
// kit/ladder.ts sayings: what fed each guess, and the proof that a call reads only what is placed by then (made-up town)
{ const { fedBy, sayingsProof } = await kit('ladder.js');
  const L = { schema: 'vibelearn.ladder.v1', slots: 3, engine: { n: 3, sure: .5, top: 3, corpus: ['Cart roll home.', 'Cart roll home.', 'Cart roll down.', 'Barrels roll down.'], end: '.', unsure: 'um' },
    grammar: { subject: 'cart', moves: ['roll'], fails: {}, toward: 'to', places: [{ words: ['home'], goal: true, name: 'home' }] }, display: {}, made: 'x', outcomes: {},
    reach: [{ rung: 2, name: 'a', words: ['Cart', 'roll'], predict: 'roll' }] };
  const fed = fedBy(L, ['Cart', 'roll']);
  t('sayings: fedBy reads the context the fan came from, and counts each line that fed a guess', fed.ctx.join(' ') === 'cart roll' && fed.guesses.find(g => g.word === 'home')?.count === 2 && fed.guesses.find(g => g.word === 'down')?.lines.length === 1, JSON.stringify(fed));
  const S = { schema: 'vibelearn.sayings.v1', places: [{ id: 'sign', kind: 'board', at: [0, 1, 0], yaw: 0, step: 0 }, { id: 'later', kind: 'board', at: [0, 1, 0], yaw: 0, step: 1 }],
    lines: [{ line: 'Cart roll home.', place: 'sign' }, { line: 'Cart roll down.', place: 'sign' }, { line: 'Barrels roll down.', place: 'later' }] };
  const ok = sayingsProof(L, S);
  t('sayings: a call that reads a line placed only later is caught (and a line read twice is placed once)', ok.issues.some(x => x.includes('Barrels') && x.includes('step 1')) && !ok.issues.some(x => x.includes('placed twice')), JSON.stringify(ok.issues));
  S.places[1].step = 0; t('sayings: placed in time, the proof passes', !sayingsProof(L, S).issues.length, JSON.stringify(sayingsProof(L, S).issues));
  S.lines.pop(); t('sayings: a line the engine read that is written nowhere is caught', sayingsProof(L, S).issues.some(x => x.includes('written nowhere'))); }
// kit/fan-gates.ts (task B2): the engine's guesses as gates, sized by chance, reshaped by warmth; the paths proof
{ const { fanEngine, fanStep, layFork, warm, fanPaths, fanVerdict } = await kit('fan-gates.js');
  const S = { prompt: ['Cart'], corpus: [['Cart rolls down the hill.', 3], 'Cart naps.', 'Rain rolls in.'], n: 2, end: '.', endLabel: '·', gates: 3, forks: 4, detours: { naps: { isle: 'Nap', quip: 'z' }, in: { isle: 'In', quip: 'i' } } };
  const e = fanEngine(S), f = e.fan(['cart']);
  t('fan gates: the fan after the prompt, likeliest first, chances summing to 1', f.map(g => g.word).join() === 'rolls,naps' && Math.abs(f[0].p - .75) < 1e-9 && Math.abs(f.reduce((a, g) => a + g.p, 0) - 1) < 1e-9, JSON.stringify(f));
  const st = fanStep(e, S, ['cart', 'rolls']);
  t('fan gates: a fork of one guess is not a fork (said by the wind), and the next fork follows it', st.sure.length === 0 && st.fan.map(g => g.word).join() === 'down,in', JSON.stringify(st));
  t('fan gates: after "down" the engine is sure of "the hill" and the end', fanStep(e, S, ['cart', 'rolls', 'down']).sure.join(' ') === 'the hill .', JSON.stringify(fanStep(e, S, ['cart', 'rolls', 'down'])));
  const spots = layFork(f, 0), r = w => spots.find(g => g.word === w).r;
  t('fan gates: a likelier gate is wider, and the gates fit the lane without touching', r('rolls') > r('naps') && spots.every(g => Math.abs(g.side) + g.r <= 8) && Math.abs(spots[0].side - spots[1].side) > spots[0].r + spots[1].r, JSON.stringify(spots));
  const hot = warm([.75, .25], 3.5), cold = warm([.75, .25], .2);
  t('fan gates: warmth flattens (hot) or sharpens (cold) the chances; 1 leaves them', hot[1] > .25 && hot[1] < .5 && cold[1] < .01 && Math.abs(warm([.75, .25], 1)[1] - .25) < 1e-9, JSON.stringify({ hot, cold }));
  t('fan gates: hot widens the odd gate', layFork(e.fan(['cart'], 3.5), 0).find(g => g.word === 'naps').r > r('naps'));
  const P = fanPaths(S);
  t('fan gates: the paths proof finds every sentence, ended, the likely line first', !P.issues.length && P.paths.length === 3 && P.likely.words.join(' ') === 'cart rolls down the hill .', JSON.stringify({ i: P.issues, p: P.paths.map(x => x.words.join(' ')) }));
  t('fan gates: an odd word without a detour is caught', fanPaths({ ...S, detours: { naps: S.detours.naps } }).issues.some(x => x.includes('"in"')));
  t('fan gates: a sentence still open after the last fork is caught', fanPaths({ ...S, forks: 1 }).issues.some(x => x.includes('still open')));
  const V = fanVerdict([{ word: 'rolls', rank: 0, p: .75, gates: 2, yours: true }, { word: 'in', rank: 1, p: .1, gates: 2, yours: true }]);
  t('fan gates: the verdict finds the odd word and the narrow gate', V.read && !V.likelyLine && V.odd?.word === 'in' && V.narrow?.word === 'in');
  t('fan gates: the likely line counts only when steered, not when the wind carried it', fanVerdict([{ word: 'rolls', rank: 0, p: .75, gates: 2, yours: true }]).likelyLine && !fanVerdict([{ word: 'rolls', rank: 0, p: .75, gates: 2, yours: false }]).read); }
// kit/finish.ts: a scaled-down tier's glow keeps the showcase's rings it draws (same sizes) and the whole glow's weight
{ const { TierGlow } = await kit('finish.js'); const T = await import('three');
  const full = new TierGlow(new T.Vector2(800, 400), .4, .55, .9, 2, 5), lite = new TierGlow(new T.Vector2(800, 400), .4, .55, .9, 4, 4);
  full.setSize(1600, 800); lite.setSize(1600, 800);
  const sum = g => g.weights([]).reduce((n, v) => n + v.x, 0);
  t('glow: from quarter resolution it draws the showcase\'s rings 2-5 at their own sizes (the first ring left out)', lite.skip === 1 && lite.kept === 4 && lite.renderTargetBright.width === 400 && lite.renderTargetsVertical.map(r => r.width).join() === '1,400,200,100,50' && full.renderTargetsVertical.map(r => r.width).join() === '800,400,200,100,50', lite.renderTargetsVertical.map(r => r.width).join());
  t('glow: the left-out ring\'s weight goes to the tightest kept one (the glow is as strong)', Math.abs(sum(lite) - sum(full)) < 1e-9 && lite.weights([])[1].x === full.weights([])[2].x, `${sum(lite)} vs ${sum(full)}`); }

// kit/camera-class.ts (task K3): the follow camera looks over low things, ducks under overhead ones, comes in for walls
{ const { runClass, boxClass, thinsOut, duckHeight, easeDuck, LOW, OVER, SOLID } = await kit('camera-class.js');
  t('camera class: a knee-high rim is looked over', runClass(0, .8, false) === LOW && runClass(0, .8, true) === LOW);
  t('camera class: a sign as tall as a man is looked over when it is low as a whole', runClass(.9, 1.9, true) === LOW);
  t('camera class: ...but not when it is part of something taller (it cannot thin out)', runClass(0, 1.9, false) === SOLID);
  t('camera class: a beam with headroom under it is overhead', runClass(2.4, 2.8, false) === OVER);
  t('camera class: a wall from the ground up is solid', runClass(0, 6, false) === SOLID);
  t('camera class: proxies by their box (low, overhead, solid)', boxClass(0, 1.5) === LOW && boxClass(2.5, 3.8) === OVER && boxClass(0, 3) === SOLID);
  t('camera class: a post or trunk that thins out holds no camera (its overhead limbs are still ducked under)', runClass(0, 4, false, undefined, true) === 0 && runClass(2.5, 3.5, false, undefined, true) === OVER);
  t('camera class: a slender stand-in box holds no camera; a wide one does', boxClass(0, 3, undefined, .55) === 0 && boxClass(0, 3, undefined, 2) === SOLID);
  t('camera class: low things above the knee thin out, knee-high ones need not', thinsOut(1.9) && !thinsOut(.9) && !thinsOut(3));
  const h = duckHeight(1.5, 2.5, .8, 2.4);
  t('camera class: under a beam the lens drops so the line passes under it', h < 2.5 && Math.abs(1.5 + (h - 1.5) * .8 - (2.4 - .3)) < 1e-9, String(h));
  t('camera class: a line already under the beam needs no duck', duckHeight(1.5, 2.5, .2, 2.4) === Infinity);
  t('camera class: the lens never drops under the line\'s start', duckHeight(1.5, 2.5, .9, 1.6) >= 1.5);
  t('camera class: a duck comes at once and goes slowly', easeDuck(0, .5, 1 / 60) === .5 && easeDuck(.5, 0, 1 / 60) > .45); }
// kit/route-clear.ts (task K4): bystanders kept off the walks the player takes
{ const { segGap, walkGap, strollGap, crowded } = await kit('route-clear.js');
  const walk = [[0, 0], [0, -10], [5, -10]];
  t('route clear: distance to a segment (beside it, past its end)', Math.abs(segGap([1, -5], [0, 0], [0, -10]) - 1) < 1e-9 && Math.abs(segGap([0, 2], [0, 0], [0, -10]) - 2) < 1e-9);
  t('route clear: distance to a walk is to its nearest leg', Math.abs(walkGap([3, -11], [walk]) - 1) < 1e-9 && Math.abs(walkGap([-.5, -4], [walk]) - .5) < 1e-9);
  t('route clear: a stroll across a walk has no gap; one alongside keeps its distance', strollGap([-2, -5], [2, -5], [walk]) === 0 && Math.abs(strollGap([2, -2], [2, -6], [walk]) - 2) < 1e-9);
  const c = crowded([{ id: 'on', at: [.4, -3] }, { id: 'off', at: [3, -4] }, { id: 'wide', at: [1.3, -3], r: .5 }, { id: 'cross', stroll: [[-3, -8], [3, -8]] }], [walk], 1);
  t('route clear: crowded lists who stands or strolls nearer than the room asked (their own reach added)', c.map(x => x.id).join() === 'on,wide,cross', JSON.stringify(c)); }
// kit/misfires.ts (task J2): a card is found once, from a station's event or a signal, and counted where it happened
{ const store = new Map(); globalThis.localStorage ??= { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const { createMisfires, misfireIssues } = await kit('misfires.js');
  const spec = { schema: 'vibelearn.misfires.v1', stops: [{ id: 'yard', name: 'Yard', stations: ['press'], signals: ['odd:'] }],
    cards: [{ id: 'jam', stop: 'yard', title: 'Jam', front: 'It jammed.', back: 'A fact.', when: [{ station: 'press', event: 'jams|sticks' }] },
      { id: 'odd', stop: 'yard', title: 'Odd', front: 'It said {word}.', back: 'A fact.', when: [{ signal: 'odd:[a-z]+' }] }],
    text: { callout: 'NEW!', journal: 'J', found: '{n}/{total}', unknown: '?', where: '{stop}', turn: 'tap' } };
  const got = []; const m = createMisfires(spec, { found: (c, front, n) => got.push([c.id, front, n]) }, { key: 'kt.mis' });
  m.observe({ station: 'press', action: 'go', before: {}, events: ['sticks'] }); m.observe({ station: 'press', action: 'go', before: {}, events: ['jams'] }); m.signal('odd:moon', { word: 'moon' });
  t('misfires: a card is found once, the first time its outcome happens, with its blanks filled', got.length === 2 && got[0][0] === 'jam' && got[1][1] === 'It said moon.' && got[1][2] === 2, JSON.stringify(got));
  t('misfires: what happened is counted at its stop and its station, met again or not', m.seenAt('yard') === 2 && m.seenAt('press') === 1 && m.log.length === 3);
  t('misfires: the journal is kept (a new run counts again, the cards stay)', (m.newRun(), m.seenAt('yard') === 0 && createMisfires(spec, { found: () => {} }, { key: 'kt.mis' }).count === 2));
  const rules = { press: { actions: { go: { branches: [{ emits: ['jams'] }] } } } };
  t('misfires: the check passes a good spec', misfireIssues(spec, rules, ['odd:moon']).length === 0, misfireIssues(spec, rules, ['odd:moon']).join('; '));
  t('misfires: the check catches a pattern its station never emits, and a signal never sent', misfireIssues({ ...spec, cards: [{ ...spec.cards[0], when: [{ station: 'press', event: 'explodes' }] }, spec.cards[1]] }, rules, []).length === 2); }

// kit/station.ts (task J2): goal stars, earned for a reason at any try, told as they are earned
{ const { createStation, starHooks, validateStations } = await kit('station.js'); globalThis.window ??= globalThis;
  const rules = { schemaVersion: '1', id: 'kt.guess', version: '1', state: { phase: { type: 'enum', values: ['ask', 'done'], initial: 'ask' } },
    actions: { 'guess.a': { when: { op: 'eq', left: { field: 'phase' }, right: 'ask' }, effects: [], emits: ['decide:pick:wrong:a', 'buzz'] },
      'guess.b': { when: { op: 'eq', left: { field: 'phase' }, right: 'ask' }, effects: [{ op: 'set', field: 'phase', value: 'done' }], emits: ['decide:pick:right:b', 'ding'] } } };
  const spec = { kind: 'station', id: 'kt-guess', name: 'Guess', teaches: ['x'], place: { anchor: 'a', r: 1 }, rules: 'kt.guess', action: 'Guess', decisions: [{ id: 'pick', asks: '?' }],
    stars: { title: 'T', rows: [{ done: 'Done' }, { call: 'pick', goal: 'Call it', text: 'Called it' }, { event: 'buzz', goal: 'Make it buzz', text: 'Made it buzz' }] } };
  const told = []; const fn = a => told.push(a.row); starHooks.earned.add(fn);
  let banner = null; const st = createStation(spec, { stars: (_t, rows, then) => { banner = rows; then(); } }, rules);
  st.act('guess.a'); st.act('guess.b');
  t('station stars: a right call at any try earns its goal star (not only the first try)', st.got().join() === 'true,true,true', st.got().join());
  t('station stars: each goal star is told once, as it is earned', told.join() === '2,1', told.join());
  st.finish(() => {}); starHooks.earned.delete(fn);
  t('station stars: the banner gives each earned star its reason', banner?.map(r => r[1]).join('|') === 'Done|Called it|Made it buzz', JSON.stringify(banner));
  t('station stars: the check catches a goal on an event its rules never emit', validateStations([{ ...spec, stars: { ...spec.stars, rows: [{ done: 'D' }, { event: 'boom', goal: 'g', text: 't' }, { call: 'pick', goal: 'g', text: 't' }] } }], { rules: [rules] }).some(i => /never emit/.test(i.msg))); }

// kit/station.ts (task P0-B, review C finding 5): honest evidence. A hint marks help; a forced move, or a right answer
// resting on a setting never changed (a dial left where the station put it), is not logged as a decision
{ const { createStation, settingsOf, judgementKind } = await kit('station.js'); const { GameRulesEngine } = await kit('game-rules.js'); globalThis.window ??= globalThis;
  const not = arg => ({ op: 'not', arg }), eq = (a, b) => ({ op: 'eq', left: { field: a }, right: b }), set = (field, value) => ({ op: 'set', field, value }), open = not({ field: 'done' });
  const mk = (id, rules, decision) => { const logged = []; const spec = { kind: 'station', id, name: id, teaches: ['x'], place: { anchor: 'a', r: 1 }, rules: rules.id, action: 'Go', decisions: [{ id: decision, asks: '?' }], stars: { title: 'T', rows: [{ done: 'Done' }] } };
    return { st: createStation(spec, { onEvent: e => logged.push(e), stars: (_t, _r, then) => then() }, rules), logged }; };
  // a dial that starts on the answer
  const DIAL = { schemaVersion: '1', id: 'kt.dial', version: '1', state: { dial: { type: 'enum', values: ['cold', 'warm', 'hot'], initial: 'warm' }, done: { type: 'boolean', initial: false } },
    actions: { ...Object.fromEntries(['cold', 'warm', 'hot'].map(n => ['dial.' + n, { when: open, effects: [set('dial', n)] }])),
      go: { when: open, branches: [{ when: eq('dial', 'warm'), effects: [set('done', true)], emits: ['decide:warmth:right:warm'] }, { effects: [], emits: ['decide:warmth:wrong'] }] } } };
  { const { st, logged } = mk('kt-dial-a', DIAL, 'warmth'), r = st.act('go');
    t('honest evidence: a right answer on a dial never turned is not logged (the game still hears it was right)', logged.length === 0 && r.judged[0]?.correct === true && r.judged[0]?.evidence === false && r.judged[0]?.why === 'untouched' && st.firstTry('warmth') === null, JSON.stringify(r.judged)); }
  { const { st, logged } = mk('kt-dial-b', DIAL, 'warmth'); st.act('dial.hot'); st.act('dial.warm'); const r = st.act('go');
    t('honest evidence: once the dial was turned (and back), the same answer is logged, a first try', logged.length === 1 && logged[0].correct && logged[0].first && r.judged[0]?.evidence === undefined && st.firstTry('warmth') === true, JSON.stringify(logged)); }
  { const { st, logged } = mk('kt-dial-c', DIAL, 'warmth'); st.act('dial.cold'); st.act('go');
    t('honest evidence: a wrong answer on a turned dial is logged as wrong', logged.length === 1 && !logged[0].correct, JSON.stringify(logged)); }
  { const { st, logged } = mk('kt-dial-d', DIAL, 'warmth'); st.restore(['dial.hot', 'dial.warm']); st.act('go');
    t('honest evidence: a resumed station remembers what the player had changed', logged.length === 1 && logged[0].correct, JSON.stringify(logged)); }
  // a forced move: one answer on offer, and nothing the player can set changes it
  const ONE = { schemaVersion: '1', id: 'kt.one', version: '1', state: { done: { type: 'boolean', initial: false } }, actions: { go: { when: open, effects: [set('done', true)], emits: ['decide:only:right'] } } };
  { const { st, logged } = mk('kt-one', ONE, 'only'), r = st.act('go');
    t('honest evidence: a forced move (the only answer on offer) is not logged', logged.length === 0 && r.judged[0]?.why === 'forced', JSON.stringify(r.judged)); }
  // a message: its words are one setting (tapping some of them touches it), so leaving the planted word out is a choice
  const MSG = { schemaVersion: '1', id: 'kt.msg', version: '1', state: { w0: { type: 'boolean', initial: false }, w1: { type: 'boolean', initial: false }, done: { type: 'boolean', initial: false } },
    actions: { 'word.0': { when: open, effects: [set('w0', not({ field: 'w0' }))] }, 'word.1': { when: open, effects: [set('w1', not({ field: 'w1' }))] },
      send: { when: open, branches: [{ when: { op: 'and', args: [{ field: 'w0' }, not({ field: 'w1' })] }, effects: [set('done', true)], emits: ['decide:message:right'] }, { effects: [], emits: ['decide:message:wrong'] }] } } };
  t('honest evidence: fields set by one family of actions (word.*) are one setting', JSON.stringify(settingsOf(MSG)) === JSON.stringify([['w0', 'w1']]), JSON.stringify(settingsOf(MSG)));
  { const { st, logged } = mk('kt-msg', MSG, 'message'); st.act('word.0'); st.act('send');
    t('honest evidence: a word left out of a message the player built is a choice, logged', logged.length === 1 && logged[0].correct, JSON.stringify(logged)); }
  { const e = new GameRulesEngine(DIAL), s = e.initialState(), k = judgementKind(e, s, 'go', 'warmth', { touched: () => false });
    t('honest evidence: judgementKind names the untouched setting, and nothing for an action that judges nothing', k?.untouched.join() === 'dial' && !k.forced && judgementKind(e, s, 'dial.cold', 'warmth', { touched: () => false }) === null, JSON.stringify(k)); }
  // a hint toward the station marks what is solved after it as assisted
  { const { st, logged } = mk('kt-hint', MSG, 'message'); st.act('word.0'); st.act('word.1'); st.act('send'); st.helpedWith(); st.act('word.1'); st.act('send');
    t('honest evidence: after a hint (helpedWith, no decision named: all of the station\'s) the answer is logged as assisted', logged.length === 2 && !logged[0].assisted && logged[1].assisted && logged[1].correct && !logged[1].first, JSON.stringify(logged)); }
}
// painted.ts (the game's finishing chain; no GL needed to build it, only to draw): every pass is built at the drawing
// buffer's size from the start, at any pixel ratio. Until 10 Dec 2026 three's EffectComposer multiplied a device-pixel target
// by the ratio again: 2880 wide instead of 1920 at 1.5 until the first resize (review E finding 1; tools/postsize.mjs
// checks the same in the real page).
{
  const T = await import('three'), { createPaintedPost } = await import(pathToFileURL(resolve('out/src/painted.js')).href);
  const widths = (ratio, o) => { const r = { getSize: v => v.set(1280, 720), getPixelRatio: () => ratio, getRenderTarget: () => null };
    const p = createPaintedPost(r, new T.Scene(), new T.PerspectiveCamera(), { samples: 4, strength: .4, radius: .5, threshold: .9, aoTune: {}, ...o });
    return [p.ao?.beautyRenderTarget.width ?? null, p.composer.renderTarget1.width, p.composer.renderTarget2.width]; };
  for (const ratio of [1, 1.5, 2]) {
    const w = 1280 * ratio;
    t(`painted post (AO tier) at ratio ${ratio}: the AO target and both composer targets are ${w} wide`, widths(ratio, { ao: true, paint: true, shafts: true, late: true }).every(x => x === w), String(widths(ratio, { ao: true, paint: true, shafts: true, late: true })));
    t(`painted post (no AO) at ratio ${ratio}: both composer targets are ${w} wide`, widths(ratio, { finish: true, glowScale: 4, glowMips: 4 }).slice(1).every(x => x === w), String(widths(ratio, { finish: true, glowScale: 4, glowMips: 4 })));
  }
}

// rank.ts (decided 11 Dec 2026): a stop's rank. The goal stars set the letter; style (misfires met, combos) lifts it one
// step and never past S; SSS is every star with strong style. Before, Chime Isle reached S with 2 of its 4 stars.
{
  const { rankFor } = await kit('rank.js');
  const rule = { byStars: [{ id: 'S', at: 1 }, { id: 'A', at: .66 }, { id: 'B', at: .33 }, { id: 'C', at: 0 }], misfireCap: 3, lift: .5, sss: .8, top: 'SSS' };
  const ord = ['C', 'B', 'A', 'S', 'SSS'], r = (stars, of, misfires, combos, comboCap = 3) => rankFor(rule, ord, { stars, of, misfires, combos, comboCap }).id;
  t('rank: 2 of 4 stars with every misfire and combo is A, not S (style never stands in for a goal)', r(2, 4, 3, 3) === 'A', r(2, 4, 3, 3));
  t('rank: 3 of 4 stars is A, and with style S', r(3, 4, 0, 0) === 'A' && r(3, 4, 2, 1) === 'S', `${r(3, 4, 0, 0)} ${r(3, 4, 2, 1)}`);
  t('rank: every star is S; with strong style SSS; with some style still S', r(4, 4, 0, 0) === 'S' && r(4, 4, 3, 2) === 'SSS' && r(4, 4, 2, 1) === 'S', `${r(4, 4, 0, 0)} ${r(4, 4, 3, 2)} ${r(4, 4, 2, 1)}`);
  t('rank: no stars is C, lifted to B by style; one of four is C', r(0, 4, 3, 3) === 'B' && r(0, 4, 0, 0) === 'C' && r(1, 4, 1, 0) === 'C', `${r(0, 4, 3, 3)} ${r(0, 4, 0, 0)} ${r(1, 4, 1, 0)}`);
  t('rank: two of three stars is A (two thirds), one of three B', r(2, 3, 0, 0, 2) === 'A' && r(1, 3, 0, 0, 2) === 'B', `${r(2, 3, 0, 0, 2)} ${r(1, 3, 0, 0, 2)}`);
  t('rank: misfires and combos count only up to their caps; a stop with no stars given yet is C', r(1, 2, 9, 9, 2) === 'A' && rankFor(rule, ord, { stars: 1, of: 2, misfires: 9, combos: 9, comboCap: 2 }).style === 1 && r(0, 0, 0, 0) === 'C', `${r(1, 2, 9, 9, 2)} ${r(0, 0, 0, 0)}`);
}

// written themes (kit/soundscape.ts, kit/instruments.ts; task P1-M): a made-up theme family first, then the game's own
// score as its manifest gives it (GAME.sound.spec): every note in its instrument's range, what the data says of each
// tune (rising, arriving or never resolving, made from another), at most 12 oscillators at once, quotes in key
{
  const { themeIssues, themeNotes, fitShift } = await kit('soundscape.js'), { RANGE, peakVoices, voicesOf, ringFor } = await kit('instruments.js');
  const up = { tempo: 60, home: 60, rising: 3, melody: [[55, 1], [57, 1], [60, 2]], arrangements: { bare: { lines: [{ inst: 'celesta', notes: [[67, 1], [69, 1], [72, 2]] }] } } };
  const fam = { up, re: { tempo: 120, home: 60, relates: [{ theme: 'up', as: 'reordered' }], melody: [[69, .5], [67, 1], [60, 1.5]], arrangements: { bare: { lines: [{ inst: 'piano', notes: [[69, .5], [67, 1], [60, 1.5]] }] } } },
    down: { tempo: 50, home: 62, cadence: false, relates: [{ theme: 'up', as: 'turned-down' }], melody: [[67, 4], [69, 1], [67, 2]], arrangements: { bare: { lines: [{ inst: 'glass', notes: [[67, 4], [69, 1], [67, 2]] }] } } } };
  t('themes: a family that keeps its own word passes', themeIssues(fam, RANGE).length === 0, themeIssues(fam, RANGE).join('; '));
  const bad = (k, patch) => themeIssues({ ...fam, [k]: { ...fam[k], ...patch } }, RANGE);
  t('themes: a note out of its instrument\'s range is caught', bad('up', { arrangements: { bare: { lines: [{ inst: 'celesta', notes: [[48, 1], [50, 1], [55, 2]] }] } } }).some(x => /cannot play 48/.test(x)));
  t('themes: a tune that does not rise where it says, or does not arrive home, is caught', bad('up', { melody: [[55, 1], [54, 1], [60, 2]], arrangements: { bare: { lines: [{ inst: 'celesta', notes: [[67, 1], [66, 1], [72, 2]] }] } } }).some(x => /does not rise/.test(x))
    && bad('re', { melody: [[60, .5], [67, 1], [69, 1.5]], arrangements: { bare: { lines: [{ inst: 'piano', notes: [[60, .5], [67, 1], [69, 1.5]] }] } } }).some(x => /home note/.test(x)));
  t('themes: "reordered" needs the same pitches, another order, something off the beat', bad('re', { melody: [[69, 1], [67, 1], [60, 1]], arrangements: { bare: { lines: [{ inst: 'piano', notes: [[69, 1], [67, 1], [60, 1]] }] } } }).some(x => /syncopated/.test(x))
    && bad('re', { melody: [[64, .5], [67, 1], [60, 1.5]], arrangements: { bare: { lines: [{ inst: 'piano', notes: [[64, .5], [67, 1], [60, 1.5]] }] } } }).some(x => /same pitches/.test(x)));
  t('themes: "turned-down" needs the held first note and the opening falling; a theme that must never resolve may not reach home', bad('down', { melody: [[67, 4], [64, 1], [69, 2]], arrangements: { bare: { lines: [{ inst: 'glass', notes: [[67, 4], [64, 1], [69, 2]] }] } } }).some(x => /turned down/.test(x))
    && bad('down', { melody: [[67, 4], [69, 1], [62, 2]], arrangements: { bare: { lines: [{ inst: 'glass', notes: [[67, 4], [69, 1], [62, 2]] }] } } }).some(x => /never resolve/.test(x)));
  t('themes: an arrangement whose first line is not the tune is caught', bad('up', { arrangements: { bare: { lines: [{ inst: 'celesta', notes: [[67, 1], [71, 1], [72, 2]] }] } } }).some(x => /not the tune/.test(x)));
  { const r = themeNotes(up, 'bare', { reverse: true, count: 2 }); t('themes: backwards, first two only: the last two notes in reverse', r.notes.map(n => n.midi[0]).join() === '72,69', r.notes.map(n => n.midi[0]).join()); }
  { const r = themeNotes(up, 'bare', { last: 2, shift: 2 }); t('themes: the last two, shifted', r.notes.map(n => n.midi[0]).join() === '71,74' && r.notes[0].beat === 0, JSON.stringify(r.notes.map(n => [n.midi[0], n.beat]))); }
  t('themes: a shift into a mood\'s key keeps every note in its scale (G major pentatonic: up a fifth, or down a fourth)', fitShift([64, 67, 69, 72], 60, { root: 196, scale: [0, 2, 4, 7, 9] }) === -5, fitShift([64, 67, 69, 72], 60, { root: 196, scale: [0, 2, 4, 7, 9] }));
  t('themes: no shift fits: the home-to-root move', fitShift([60, 61, 62, 63], 60, { root: 220, scale: [0, 7] }) === -3);
  t('instruments: a celesta\'s upper partials stop at once (its count follows the note); a piano rings past its written length', voicesOf('celesta', .5).length === 3 && voicesOf('celesta', .5)[2][1] < .2 && ringFor('piano', .5) > .5);
  t('instruments: oscillators at once: two pianos, two brass voices, a viola and a celesta struck while they sound are 13', peakVoices([['piano', 0, 1], ['piano', 0, 1], ['brass', 0, 1], ['brass', 0, 1], ['viola', 0, 1], ['celesta', .5, 1]]) === 3 + 3 + 1 + 1 + 2 + 3, peakVoices([['piano', 0, 1], ['piano', 0, 1], ['brass', 0, 1], ['brass', 0, 1], ['viola', 0, 1], ['celesta', .5, 1]]));
  // the game's score
  const { loadGame } = await import('./lib/game.mjs'); const { GAME } = await loadGame('out'); const S = GAME.sound?.spec;
  if (!S?.themes) t('themes: the game has written themes (manifest sound.spec.themes)', true, 'none: nothing to check');
  else {
    const iss = themeIssues(S.themes, RANGE); t(`themes: the game's ${Object.keys(S.themes).length} themes keep what their data says (ranges, rising, arrival, relations)`, !iss.length, iss.join('; '));
    const rel = Object.values(S.themes).flatMap(x => x.relates ?? []); t('themes: the game\'s themes are one family (each relation stated is proven above)', rel.length >= 1, `${rel.length} relations`);
    const peaks = Object.entries(S.themes).flatMap(([k, th]) => Object.keys(th.arrangements).map(a => { const tn = themeNotes(th, a), spb = 60 / tn.tempo; return [`${k}/${a}`, peakVoices(tn.notes.flatMap(n => n.midi.map(() => [n.inst, n.beat * spb, n.beats * spb])))]; }));
    t('themes: every arrangement sounds at most 12 oscillators at once', peaks.every(([, n]) => n <= 12), peaks.map(([a, n]) => `${a} ${n}`).join(', '));
    const pcs = m => ((Math.round(69 + 12 * Math.log2(m.root / 440)) % 12) + 12) % 12;
    const off = Object.entries(S.moods).filter(([, m]) => m.theme).flatMap(([k, m]) => { const th = S.themes[m.theme]; if (!th) return [`${k}: no theme ${m.theme}`]; const sh = fitShift(th.melody.map(x => x[0]), th.home, m), sc = new Set(m.scale.map(d => (pcs(m) + d) % 12));
      return th.melody.filter(([x]) => !sc.has(((x + sh) % 12 + 12) % 12)).map(([x]) => `${k}: ${m.theme} note ${x} (+${sh}) is out of its scale`); });
    t('themes: every mood quotes its theme in its own key (each quoted note in the mood\'s scale)', !off.length, off.join('; '));
    const cues = Object.entries(S.cues ?? {}).filter(([, c]) => c.theme !== 'place' && !S.themes[c.theme]?.arrangements[c.arrangement]).map(([k]) => k);
    t('themes: every cue names a theme and arrangement that exist; every line cue names a cue', !cues.length && (S.lines ?? []).every(l => S.cues?.[l.cue]), cues.join(', '));
  }
}

R.write(null);
console.log(`\n${fails} failures`);
process.exit(fails ? 1 : 0);
