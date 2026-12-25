// Mira's page in the wind (split from play.ts by task SP1; first owner: MI1): it comes loose, wanders, is chased and caught in three
// beats, and is dressed so it can be found at play distance.
import * as T from 'three';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import { meets } from '../kit/word-kind';
import { glowTexture } from '../kit/letter-creature';
import { boxIn, placeInView, type Box, type Size } from './play-place';
import { festivalLetter } from './festival'; import { windPage } from './mira-sheet';   // (task ST1)
import { PLAY_ACT_LOOK, PLAY_PAGE, PLAY_LINES, PLAY_MISS_MARK } from '../worlds/first-words-play';
import { holdTongues } from '../painted-life';
import type { Member, PlayCtx, Thing } from './play-ctx';   // (task SP1)

export interface PlayPage {
  pageState: 'waiting' | 'loose' | 'caught' | 'ground' | 'read';
  readonly letter: ReturnType<typeof festivalLetter>;
  readonly pagePos: T.Vector3;
  readonly catcher: { t: Thing; m: Member; how: string; k: number; line: string; from?: T.Vector3; at?: number } | null;
  readonly loosePage: (from?: T.Vector3) => void;   // (task MI1)
  readonly bringPage: (to: () => T.Vector3) => boolean;   // (task MI1)
  chaser: { t: Thing; m: Member } | null;
  readonly checkPage: (t: Thing, contact?: boolean) => boolean;
  readonly pageLook: boolean;
  readonly dressPage: (dt: number) => void;
  readonly tickPage: (dt: number) => void;
}

export function buildPage($: PlayCtx): PlayPage {   // (task SP1)
  const o = $.o;   // (task SP1)
  // ── Mira's page (the reused festival letter: its flight in from the rail, its catch and its fold) ──
  let pageState: 'waiting' | 'loose' | 'caught' | 'ground' | 'read' = 'waiting', pageT = 0;
  const letter = festivalLetter($.root as unknown as T.Scene);
  const pagePos = new T.Vector3(), pageVel = new T.Vector3(), pageTarget = new T.Vector3();
  let catcher: { t: Thing; m: Member; how: string; k: number; line: string; from?: T.Vector3; at?: number /* (task PL1) */ } | null = null, missSaid = false;
  let pageOff: T.Vector3 | null = null;   // (task MI1) `from`: where it leaves her hand (none: the rail)
  function loosePage(from?: T.Vector3) {   // (task MI1)
    if (pageState !== 'waiting' || $.phase !== 'all') return; pageState = 'loose'; pageT = 0; pageOff = from ? from.clone().sub($.tmp3.set(4.7, 2.3, -10.1)) : null; /* (task MI1) */ $.bark(PLAY_LINES['page-loose'], 3.2);
    sfx.paper();
    pageTarget.set(PLAY_PAGE.centre[0], 3.4, PLAY_PAGE.centre[2]); tell('pageLoose'); /* (task ZP1) */
  }
  /** (task LN1, AV4-P07) what can go and get it is after it from the moment it is made, while the wind still carries the page in from the rail */
  let chaser: { t: Thing; m: Member } | null = null;
  const letGo = () => { const C = chaser; chaser = null; if (C && !C.t.gone && C.m !== catcher?.m && $.riding?.m !== C.m /* (task PL1) */ && C.m.body.mode === 'owned') { C.m.body.mode = $.modeOf(C.t); if (C.m.place) C.m.body.home.copy(C.m.place); } };
  const goes = (t: Thing) => { const c = PLAY_PAGE.catches.find(c => meets($.asks(t), c.when, { ...t.facts })); return c?.how === 'fetch' || c?.how === 'lift'; };
  function checkPage(t: Thing, contact = false) {
    if (t.natures?.includes('still')) return false;   // (task QM1, WK1-R3) a grave does not go after Mira's page
    if (pageState === 'loose' && !catcher && !t.gone && !contact && pageT < 3.8 && goes(t) && $.riding?.t !== t) { letGo(); chaser = { t, m: t.members[0] }; t.members[0].body.mode = 'owned'; return false; }
    if (pageState !== 'loose' || catcher || t.gone || pageT < 3.8 || $.riding?.t === t) return false;
    // (a thing that flies takes it once it comes within a wingbeat of it, wherever on the thing that is)
    if (contact && !t.members.some(m => { const s = $.sizeAt(m), p = m.holder.position, y = Math.max(p.y + s.lo, Math.min(p.y + s.hi, pagePos.y)); return Math.hypot(p.x - pagePos.x, y - pagePos.y, p.z - pagePos.z) < m.body.radius + (goes(t) ? PLAY_PAGE.wingbeat : .9); })) return false;
    const extra = { ...t.facts }; let short = false;
    for (const c of PLAY_PAGE.catches) {
      if (!meets($.asks(t), c.when, extra)) continue;
      const m = t.members.reduce((a, b) => a.holder.position.distanceTo(pagePos) < b.holder.position.distanceTo(pagePos) ? a : b);
      const far = c.how === 'fetch' || c.how === 'lift' ? 14 : (m.body.radius + PLAY_PAGE.reachSlack + (t.facts.big ? 4 : 0));
      if (Math.hypot(m.holder.position.x - pagePos.x, m.holder.position.z - pagePos.z) > far) { short = true; continue; }
      catcher = { t, m, how: c.how, k: 0, line: c.line }; if (c.how === 'fetch' || c.how === 'lift') m.body.mode = 'owned'; openSky(m); holdTongues(CATCH.go + CATCH.hold + CATCH.bring + CATCH.show, pagePos.clone()); /* (task PL1, P10) */ return true;
    }
    // (task LN1) it tries: it hops for the page, falls short, and what it lacks shows over it (wings; or reach, where it could hold the page but stands too far off)
    if (!contact) { $.flare($.topOf(t), short ? PLAY_MISS_MARK.long : PLAY_MISS_MARK.flies); for (const m of t.members) if (m.body.mode === 'ground' && (t.props.weight ?? .5) < .85) m.body.vel.y = 2.6; }
    if (!missSaid && !contact) { missSaid = true; $.later(1.5, () => $.bark(PLAY_LINES['page-miss'], 2.8)); }
    return false;
  }
  /** (task MI1) the page is brought: the nearest thing that a catch rule fits takes it, reach ignored; none fits: the nearest thing standing; nothing stands: the wind lays it into the hands at `to` */
  let falls: (() => T.Vector3) | null = null, bare = false;   // (task MI1)
  const given = (t: Thing): Thing['props'] => ($ as unknown as { asks?: (t: Thing) => Record<string, number> }).asks?.(t) ?? t.props;   // (task JB1: MI1 and JN1)
  function bringPage(to: () => T.Vector3) {   // (task MI1)
    if (pageState !== 'loose' || catcher || falls || pageT < 3.8) return false; letGo(); let best = null as { t: Thing; m: Member; how: string; line: string; d: number } | null;   // (task MI1)
    for (const fits of [true, false]) { for (const t of $.things) { if (t.gone || $.riding?.t === t) continue; const c = PLAY_PAGE.catches.find(c => meets(given(t), c.when, { ...t.facts })); if (fits && !c) continue;   // (task MI1)
      for (const m of t.members) { const d = Math.hypot(m.holder.position.x - pagePos.x, m.holder.position.z - pagePos.z); if (!best || d < best.d) best = { t, m, how: fits ? c!.how : 'hold', line: fits ? c!.line : '', d }; } } if (best) break; }   // (task MI1)
    if (!best) { falls = to; return true; }   // (task MI1)
    catcher = { t: best.t, m: best.m, how: best.how, k: 0, line: best.line }; if (best.how === 'fetch' || best.how === 'lift') best.m.body.mode = 'owned'; openSky(best.m); holdTongues(CATCH.go + CATCH.hold + CATCH.bring + CATCH.show, pagePos.clone()); return true;   // (task MI1)
  }
  /** (task PL1, P10) the catch: s it takes to reach the page, hang there with it, bring it, hold it out; how far to his side (m), how high it passes (m over his feet) */
  const CATCH = { go: 1.3, hold: .45, bring: 1.6, show: .7, beside: 1.05, over: 2.9 };   // (task PL1)
  let pageS = 1, pageFlash = 0, pageLook = false, pageAir: { dark: T.Sprite; light: T.Sprite } | null = null;   // (task PL1)
  /** (task PL1) nothing of his that floats hangs over the page while it is caught and brought: it drifts to a clear place, as `tickSight` moves what hangs before the lens */
  function openSky(but: Member) {
    if (!$.viewed) return; $.tickView(); const z = o.zip(); $.view.position.copy(z).add($.viewOff); $.view.updateMatrixWorld(true); $.view.getWorldDirection($.nv);   // (task PL1)
    const l = Math.hypot($.nv.x, $.nv.z) || 1, fx0 = $.nv.x / l, fz0 = $.nv.z / l, S: Size = { r: .8, lo: -.7, hi: 1 }, way = [pagePos.clone(), new T.Vector3(z.x - fz0 * 2 + fx0 * 1.2, z.y + 2.4, z.z + fx0 * 2 + fz0 * 1.2), new T.Vector3(z.x - fz0 * 1.05, z.y + 1.4, z.z + fx0 * 1.05)];   // (task PL1)
    const keep = way.map(p => boxIn($.view, p.x, p.y, p.z, S)).filter((b): b is Box => !!b); let n = 0;   // (task PL1)
    for (const t of $.things) { if (t.gone || !$.airy(t.props)) continue; for (const m of t.members) { if (n >= 4 || m === but || m.body.frozen || (m.body.mode !== 'hover' && m.body.mode !== 'float')) continue; const q = m.holder.position, b = boxIn($.view, q.x, q.y, q.z, $.sizeAt(m));   // (task PL1)
      if (!b || !keep.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1])) continue; n++;   // (task PL1)
      const A = $.placeAsk(t); for (const w of t.members) if (w !== m) $.takeUp(A, w, w.place ?? w.holder.position); $.settleAt(m, placeInView(A, $.sizeAt(m), { air: PLAY_ACT_LOOK.overHeads, stir: m.body.mode === 'hover' ? PLAY_ACT_LOOK.circle[1] : .2, wall: 1.5, keep: [...keep, ...$.gateBox()] })); $.signs.stays(m.body); $.movedAt.set(m, $.clock); } }   // (task PL1)
  }
  /** (task PL1, P10) the page can be found at play distance: never smaller in the picture than a hand held up, the air dark behind it and a warm light on it, larger and brighter as it is caught; and his eyes are on it */
  let inWind: ReturnType<typeof windPage> | null = null;   // (task ST1)
  function dressPage(dt: number) {
    const on = pageState === 'loose' || (pageState === 'caught' && letter.at.y > -40), env = $.root.getObjectByName('Mira’s festival letter'), up = !!catcher || pageState === 'caught'; pageFlash = Math.max(0, pageFlash - dt * 1.6);   // (task PL1)
    const scene = () => (window as any).__vlRun?.phase === 'scene';   // (task QM1, PL1-R1) with the Warden there his eyes are the scene's: the page still flying took them, and its dark hung in the air
    if (pageLook !== (pageState === 'loose' && pageT > .8 && $.phase === 'all' && !scene())) { pageLook = !pageLook; if (!pageLook && !scene()) $.later(.9, () => scene() /* (task QM1, PL1-R1) */ || (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(null)); }   // (task PL1)
    if (pageLook) (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(letter.at);   // (task PL1)
    if (on && env) (inWind ??= windPage(env)).tick(dt);   // (task ST1, V2-28) a page, not an envelope
    if (!on || !env?.visible || scene() /* (task QM1, PL1-R1) */) { if (pageAir) pageAir.dark.visible = pageAir.light.visible = false; return; }   // (task PL1)
    const cam = o.camera as T.PerspectiveCamera, d = cam.position.distanceTo(letter.at), brought = catcher?.at !== undefined && catcher.k - catcher.at > CATCH.hold, want = brought ? 1 : /* (task QM1, PL1-R6) as it comes to his side it is a page again */ Math.max(1, Math.min(2, (up ? .085 : .07) * 2 * d * Math.tan(cam.fov * Math.PI / 360) / .49)); if (pageState === 'loose') pageS += (want - pageS) * Math.min(1, dt * 4);   // (task PL1)
    const k = pageState === 'caught' ? env.scale.x : 1; env.scale.setScalar(k * pageS * (1 + pageFlash * .25));   // (task PL1)
    if (!pageAir) { const one = (color: string, blending: T.Blending, order: number) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, blending })); s.renderOrder = order; $.root.add(s); return s; }; pageAir = { dark: one('#2a1840', T.NormalBlending, 1), light: one('#ffd98a', T.AdditiveBlending, 2) }; }   // (task PL1)
    $.nv.copy(letter.at).sub(cam.position).normalize(); for (const [s, r, a] of [[pageAir.dark, 1.5, up ? .5 : .34], [pageAir.light, 1.15 + pageFlash * 1.6, (up ? .5 : .28) + pageFlash * .5]] as const) { s.visible = true; s.position.copy(letter.at).addScaledVector($.nv, .12); s.scale.setScalar(Math.max(.01, r * pageS * k)); s.material.opacity = a * k; }   // (task PL1)
  }
  function tickPage(dt: number) {
    if (pageState === 'loose') {
      pageT += dt;
      letter.tick(dt, o.zip(), o.camera, false); if (pageOff && pageT < 3.7) letter.at.addScaledVector(pageOff, (1 - pageT / 3.7) ** 2);   // (task MI1)
      if (chaser?.t.gone) chaser = null;
      if (chaser && chaser.t.t > .5) { const hp = chaser.m.holder.position, s = $.sizeAt(chaser.m); $.tmp3.copy(letter.at).setY(Math.max($.g() + 1.4, letter.at.y - (s.lo + s.hi) / 2 - .5)); $.nu.copy(o.zip()).sub(letter.at).setY(0).normalize(); $.tmp3.addScaledVector($.nu, s.r + .7); chaser.m.holder.rotation.y = Math.atan2(-($.tmp3.z - hp.z), $.tmp3.x - hp.x); hp.lerp($.tmp3, Math.min(1, dt * 2)); }   // (task LN1)
      if (pageT < 3.7) { pagePos.copy(letter.at); return; }
      if (pageT < 4.6) pagePos.lerp(pageTarget, Math.min(1, dt * 2));
      // (task FX1) what he made while the page was still flying in from the rail was asked too early (checkPage says no until 3.8 s)
      // and never again: a bird said the moment it came loose flew about and nobody caught the page. It is asked now, newest first
      if (pageT >= 3.8 && pageT - dt < 3.8 && !catcher) for (const t of [...$.things].reverse()) if (!t.gone && t.t < pageT && checkPage(t)) break;
      if (pageT >= 3.8 && chaser) letGo();   // (task LN1)
      if (!catcher && falls) {   // (task MI1) the wind drops: it comes down in long swings, a leaf's way, and lies in the hands
        const to = $.nu.copy(falls()), up = pagePos.y - to.y, flat = Math.hypot(to.x - pagePos.x, to.z - pagePos.z), sw = Math.min(1, up / 1.2) * .9; pagePos.y -= Math.min(up, dt * (.35 + .55 * Math.min(1, up))); pagePos.x += (to.x - pagePos.x) * Math.min(1, dt * .9) + Math.cos(pageT * 2.3) * sw * dt; pagePos.z += (to.z - pagePos.z) * Math.min(1, dt * .9) + Math.sin(pageT * 1.7) * sw * .6 * dt;   // (task MI1)
        if (up < .06 && flat < .3) { falls = null; bare = true; caught(); }   // (task MI1)
      } else if (!catcher) {   // (task MI1)
        // wander above reach, pushed by the gusts
        if (pagePos.distanceTo(pageTarget) < .6) for (let i = 0; i < 14; i++) { pageTarget.set(PLAY_PAGE.centre[0] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[0], PLAY_PAGE.height[0] + Math.random() * (PLAY_PAGE.height[1] - PLAY_PAGE.height[0]), PLAY_PAGE.centre[2] + (Math.random() - .5) * 2 * PLAY_PAGE.wander[1]);
          $.nv.copy(pageTarget).project(o.camera); if ($.nv.z < 1 && Math.abs($.nv.x) < .75 && $.nv.y > -.1 && $.nv.y < .8) break; }   // (task LN1: it wanders where the player can see it)
        pageVel.lerp(pageTarget.clone().sub(pagePos).normalize().multiplyScalar(PLAY_PAGE.speed), Math.min(1, dt * .8));
        if ($.world.gust > 0) pageVel.addScaledVector($.world.gustDir, dt * 2.2);
        pagePos.addScaledVector(pageVel, dt); pagePos.x = Math.max(-7, Math.min(7.5, pagePos.x)); pagePos.z = Math.max(-9, Math.min(8.5, pagePos.z));
        pagePos.y = Math.max(PLAY_PAGE.height[0], Math.min(PLAY_PAGE.height[1] + 1, pagePos.y));
        // something already made may catch it as it drifts by
        if (Math.floor(pageT * 2) !== Math.floor((pageT - dt) * 2)) for (const t of $.things) if (!t.gone && checkPage(t, true)) break;
      } else {
        // (task PL1, P10: the bird had the page and was away with it before anyone saw) the catch in three beats: it goes and takes it, and hangs there
        // with it; it brings it down across the open sky, the page under it; it holds it out at his side. Then the page is his (caught)
        const C = catcher, K = CATCH, hp = C.m.holder.position, carries = (C.how === 'fetch' || C.how === 'lift') && $.riding?.m !== C.m; C.k += dt;   // (task PL1: under him it does not leave him for the page)
        const holds = Math.max(C.m.body.height * .9, $.sizeAt(C.m).hi + .25 * pageS);   // (task QM1, PL1-D4) on top of what caught it, not inside it
        if (C.at === undefined) {   // (task PL1)
          if (carries) hp.lerp(pagePos.clone().setY(pagePos.y - C.m.body.height * .5), Math.min(1, dt * 3)); else pagePos.lerp(hp.clone().setY(hp.y + holds) /* (task QM1, PL1-D4) */, Math.min(1, dt * 2.5));   // (task PL1)
          if (C.k >= (carries ? K.go : 1.1)) { C.at = C.k; C.from = hp.clone(); pageFlash = 1; sfx.catch(); sfx.paper(); $.fx.burst(pagePos.clone(), 34, 2.2, '#ffce76');   // (task PL1)
            if (!carries) C.m.grow = { from: C.m.holder.scale.x, to: C.m.grow?.to ?? C.m.holder.scale.x, t: 0, dur: .5 }; }   // (task PL1: what caught it where it stands gives a start)
        } else { const u = C.k - C.at, z = o.zip(); o.camera.getWorldDirection($.nv);   // (task PL1)
          if (carries) { const l = Math.hypot($.nv.x, $.nv.z) || 1, fx0 = $.nv.x / l, fz0 = $.nv.z / l, drop = .16 * pageS /* (task QM1, PL1-R9: .26, clear air between its feet and the page) */, A = C.from!, k = Math.max(0, Math.min(1, (u - K.hold) / K.bring)), q = k * k * (3 - 2 * k);   // (task PL1)
            const end = $.tmp3.set(z.x - fz0 * K.beside, z.y + 1.3 + drop, z.z + fx0 * K.beside), mx = z.x - fz0 * 2 + fx0 * 1.2, mz = z.z + fx0 * 2 + fz0 * 1.2, my = z.y + K.over + drop, w0 = (1 - q) * (1 - q), w1 = 2 * q * (1 - q), w2 = q * q, ox = hp.x, oz = hp.z;   // (task PL1: by way of the open side of the picture)
            const to = $.nu.set(A.x * w0 + mx * w1 + end.x * w2, A.y * w0 + my * w1 + end.y * w2 + Math.sin(u * 7) * .05, A.z * w0 + mz * w1 + end.z * w2); hp.lerp(to, Math.min(1, dt * 12)); if (Math.hypot(hp.x - ox, hp.z - oz) > .004) C.m.holder.rotation.y = Math.atan2(-(hp.z - oz), hp.x - ox);   // (task PL1)
            pagePos.lerp($.nu.copy(hp).setY(hp.y - drop), Math.min(1, dt * 14));   // (task PL1: it hangs under it)
            if (k > 0 && k < 1 && Math.floor(u * 14) !== Math.floor((u - dt) * 14)) $.fx.burst(pagePos.clone(), 2, .4, '#ffce76'); if (u > K.hold + K.bring + K.show) caught();   // (task PL1)
          } else { pagePos.lerp($.nu.copy(hp).setY(hp.y + holds) /* (task QM1, PL1-D4) */, Math.min(1, dt * 6)); if (u > K.hold + K.show) caught(); }   // (task PL1)
        }
      }
      letter.at.copy(pagePos);
    } else if (pageState === 'caught') { if (bare) letter.hide(); else letter.tick(dt, o.zip(), o.camera, false); }   // (task MI1)
  }
  function caught() {
    const C = catcher; pageState = 'caught'; catcher = null; if (!C) { sfx.paper(); letter.hide(); $.api.onPageCaught?.('falls', ''); return; }   // (task MI1) nothing caught it: it lies in the hands
    if (C.m.body.mode === 'owned' && $.riding?.m !== C.m /* (task PL1, CR3a-08: while he rode another thing the catcher was left hanging in the air for good) */) { C.m.body.mode = $.modeOf(C.t);   // (task PL1)
      C.m.body.home.copy(C.m.place ?? C.m.holder.position); }
    $.root.getObjectByName('Mira’s festival letter')?.scale.setScalar(1);   // (task QM1, PL1-R3) for one frame it was drawn at the square of its size
    letter.catchBy(({ fetch: 'kite', snag: 'canopy', stick: 'bloom', hold: 'chase', lift: 'lift', block: 'chase', sing: 'music' } as Record<string, any>)[C.how] ?? 'chase');
    $.later(.7, () => $.bark(C.line, 3)); /* (task PL1: once the page is his, not over it) */ $.fx.burst(pagePos.clone(), 24, 1.4, '#ffce76');
    tell('pageCaught', { how: C.how, word: C.t.word }); /* (task ZP1) */ $.api.onPageCaught?.(C.how, C.t.word);
  }
  return {   // (task SP1)
    get pageState() { return pageState; }, set pageState(v) { pageState = v; if (v === 'caught') bare = true; /* (task SV1) put back as caught (a saved morning): it is put away already, and does not fly in again */ }, letter, pagePos, get catcher() { return catcher; }, loosePage, bringPage /* (task MI1) */,
    get chaser() { return chaser; }, set chaser(v) { chaser = v; }, checkPage, get pageLook() { return pageLook; }, dressPage, tickPage,
  };
}
