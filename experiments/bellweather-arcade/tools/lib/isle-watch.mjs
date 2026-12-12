// Blossom Isle's note boards as a player meets them (task P1-Y): shared by tools/pathprobe.mjs (a tester's own path) and
// tools/isleprobe.mjs (a scripted plain player), so both read the same measures from the same build.
//   - boards read per 10 actions on the isle (from landing)
//   - the arrow pointing at a board Zip had already been within reach of and has left (episodes)
//   - turn-backs of more than 120 degrees: "Turn toward the goal" turns of the view, and one push's way against the last's
//   - actions from landing to holding two notes
//   - whether the count of notes and of unread ones was on screen at each action (the goal line or the note marks)
//   - the stick against the view: degrees between the walk's bearing and the drawn view's heading while pushed, and how far
//     the walk's bearing turned under one held push
// Usage: await isleWatch(page, boards) once the game is up; await isleAct(page, kind) after each action; await isleSum(page).
export async function isleWatch(page, boards, gate = null) {
  await page.evaluate(([B, gate]) => {
    if (window.__iw) return;
    const G = window.__vlGuide, A = window.__arcade, D = window.__vlDebug;
    const W = window.__iw = { t: 0, B, gate, reached: {}, read: [], back: [], backOn: null, acts: [], ticks: 0, steer: [], pushB: null, holdTwoAt: null, first: null };
    const name = b => b ? (B.find(x => Math.hypot(x.at[0] - b.x, x.at[1] - b.z) < 1.6)?.id ?? null) : null;
    const tick = G.tick.bind(G);
    G.tick = (dt, ...a) => { const r = tick(dt, ...a); try { sample(dt); } catch (e) { W.err = String(e); } return r; };
    function sample(dt) {
      W.t += dt; const beat = window.__vlStory?.debug?.beat ?? ''; if (beat !== 'isle') return;
      W.ticks++; const p = A.snapshot().position, read = window.__vlIsleRead?.() ?? [];
      for (const b of B) { const d = Math.hypot(p[0] - b.at[0], p[2] - b.at[1]); if (d < b.reach) { W.reached[b.id] ??= +W.t.toFixed(2); (W.inNow ??= {})[b.id] = 1; } else if (W.inNow?.[b.id]) delete W.inNow[b.id]; }
      W.read = read;
      // the arrow on a board Zip had been in reach of before and has since left (not the board he stands at)
      const to = name(G.beaconAt), bb = to && B.find(x => x.id === to);
      const backNow = !!bb && W.reached[to] !== undefined && Math.hypot(p[0] - bb.at[0], p[2] - bb.at[1]) > bb.reach + .6;
      if (backNow && W.backOn !== to) W.back.push({ t: +W.t.toFixed(2), id: to, zip: [+p[0].toFixed(2), +p[2].toFixed(2)], read: read.includes(to) });
      W.backOn = backNow ? to : null;
      // the stick against the drawn view, while a push is held
      const push = window.__iwPush ?? window.__ppInput;
      if (push && D.camState) { const C = D.camera, f = new C.position.constructor(); C.getWorldDirection(f); const hv = Math.atan2(f.x, f.z) * 180 / Math.PI, b = D.camState.bearing, hb = Math.atan2(-Math.sin(b), -Math.cos(b)) * 180 / Math.PI;
        const diff = Math.abs(((hv - hb + 540) % 360) - 180); W.steer.push(+diff.toFixed(1));
        if (!W.pushB) W.pushB = { b0: b, max: 0, dir: push }; else W.pushB.max = Math.max(W.pushB.max, Math.abs(((b - W.pushB.b0) * 180 / Math.PI + 540) % 360 - 180)); }
      const two = document.querySelectorAll('.satchel-bar .chip.rail').length >= 2; if (two && W.holdTwoAt === null) W.holdTwoAt = W.acts.length;
    }
  }, [boards, gate]);
}
/** after each action on the isle: what it was, where Zip went, and what the screen said */
export async function isleAct(page, kind, extra = {}) {
  return page.evaluate(([kind, extra]) => {
    const W = window.__iw; if (!W) return null; const beat = window.__vlStory?.debug?.beat ?? ''; if (beat !== 'isle') { W.prevAt = null; return null; }
    const vis = el => { if (!el || el.hidden) return false; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; };
    const goalEl = document.querySelector('.goal-line'), goal = vis(goalEl) ? goalEl.textContent.trim() : '';
    const marks = [...document.querySelectorAll('.note-marks')].filter(vis)[0];
    const m = /\((\d+) of (\d+)/.exec(goal);
    const countShown = !!m || (!!marks && marks.querySelectorAll('.mark').length > 0), unreadShown = !!m || (!!marks && marks.querySelectorAll('.mark').length > 0);
    const p = window.__arcade.snapshot().position, at = [+p[0].toFixed(2), +p[2].toFixed(2)], prev = W.prevAt; W.prevAt = at;
    const mv = prev ? [at[0] - prev[0], at[1] - prev[1]] : [0, 0], dist = Math.hypot(mv[0], mv[1]);
    W.first ??= W.acts.length;
    // (task P1-Y) told on the isle: the Gate's lamps in view (its arch projected on screen) and how many unread boards' shafts are
    const C = window.__vlDebug.camera, V = C.position.constructor, onS = (x, y, z) => { const v = new V(x, y, z).project(C); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; };
    const gateLamps = !!window.__vlGateLamps && !!W.gate && onS(W.gate[0], 2.6, W.gate[1]), shafts = W.B.filter(b => !W.read.includes(b.id) && [2.2, 3.6, 5.2].some(y => onS(b.at[0], y, b.at[1]))).length;
    const rec = { kind, at, dist: +dist.toFixed(2), dir: dist > .5 ? Math.atan2(mv[0], mv[1]) * 180 / Math.PI : null, goal, countShown, unreadShown, gateLamps, shafts, read: W.read.length, bag: document.querySelectorAll('.satchel-bar .chip.rail').length, arrow: (() => { const b = window.__vlGuide.beaconAt; return b ? [+b.x.toFixed(1), +b.z.toFixed(1)] : null; })(), pushTurnDeg: W.pushB ? +W.pushB.max.toFixed(1) : null, ...extra };
    W.pushB = null; W.acts.push(rec); return rec;
  }, [kind, extra]);
}
export async function isleSum(page) {
  return page.evaluate(() => {
    const W = window.__iw; if (!W) return null;
    const acts = W.acts, n = acts.length, moves = acts.filter(a => a.dir !== null);
    let walkBacks = 0; for (let i = 1; i < moves.length; i++) { const d = Math.abs(((moves[i].dir - moves[i - 1].dir + 540) % 360) - 180); if (d > 120) walkBacks++; }
    const arrowBacks = acts.filter(a => a.kind === 'arrow' && a.turnDeg !== undefined && a.turnDeg > 120).length;
    const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
    const steer = W.steer;
    return {
      actions: n, read: W.read.length, stuckPushes: acts.filter(a => a.kind === 'move' && a.dist < .2).length, readPer10: n ? +(W.read.length / n * 10).toFixed(2) : null,
      arrowAtLeftBoard: W.back.length, arrowAtLeftBoardList: W.back,
      turnBacksOver120: { arrowTurns: arrowBacks, walkReversals: walkBacks, arrowTurnDegs: acts.filter(a => a.kind === 'arrow').map(a => a.turnDeg) },
      actionsToTwoNotes: W.holdTwoAt,
      countOnScreen: `${acts.filter(a => a.countShown).length}/${n}`, gateLampsInView: `${acts.filter(a => a.gateLamps).length}/${n}`, unreadShaftsInViewMedian: med(acts.map(a => a.shafts)), unreadOnScreen: `${acts.filter(a => a.unreadShown).length}/${n}`,
      stickVsView: { samples: steer.length, medianDeg: med(steer), maxDeg: steer.length ? Math.max(...steer) : null, over20: steer.filter(x => x > 20).length, pushTurnMaxDeg: Math.max(0, ...acts.map(a => a.pushTurnDeg ?? 0)) },
      reached: W.reached, err: W.err ?? null, acts,
    };
  });
}
/** a "Turn toward the goal" tap: the view's turn in degrees (the walk's bearing before and after) */
export async function bearing(page) { return page.evaluate(() => window.__vlDebug.camState?.bearing ?? null); }
