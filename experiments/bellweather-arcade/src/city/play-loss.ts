// The play's loss (split from play.ts by task SP1; first owner: AF1): what stops half made and goes white, what he made set aside for the
// Warden's scene, Mira's page on the ground; and, built after the row (buildShell), the Warden's shell over the court.
import { pageBack } from './page-kept';   // (task ST2)
import * as T from 'three';
import { guardOf } from '../kit/utter'; import { tell } from '../zp1-tells';   // (task ZP1)
import { letterCreature, glowTexture, type LetterCreature } from '../kit/letter-creature';
import { type RowThing } from './pieces-place';
import { buildTrap } from './trap-place';
import { PLAY_LINES } from '../worlds/first-words-play';
import type { Member, PlayCtx } from './play-ctx';   // (task SP1)

export interface PlayLoss {
  readonly frozen: { obj: T.Object3D; c: LetterCreature | null; half?: boolean }[];
  readonly groundPage: T.Group | null;
  readonly pageMesh: () => T.Group<T.Object3DEventMap>;
  readonly lose: () => void;
  readonly lostAt: number;
  readonly settle: (away: T.Vector3) => void;
  /** (task MI1) what was still growing as he came */
  readonly halves: Set<PlayCtx['things'][number]>;   // (task MI1)
  readonly stopHalf: () => boolean;   // (task MI1)
  readonly settleHalf: () => void;   // (task MI1)
  readonly tickSettle: (dt: number) => void;
}

export function buildLoss($: PlayCtx): PlayLoss {   // (task SP1)
  const o = $.o;   // (task SP1)
  // ── part 2: the loss (the Warden's scene calls this) ──
  const frozen: { obj: T.Object3D; c: LetterCreature | null; half?: boolean /* (task SB3) a line half said */ }[] = [];
  let groundPage: T.Group | null = null;
  function pageMesh() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d')!;
    x.fillStyle = '#fff4d6'; x.fillRect(0, 0, 256, 320); x.strokeStyle = 'rgba(160,110,60,.4)'; x.lineWidth = 3; x.strokeRect(8, 8, 240, 304);
    x.fillStyle = '#2a6f8c'; x.font = '400 64px "Caveat Brush", Georgia, serif'; x.textAlign = 'center'; x.textAlign = 'left'; x.font = '400 44px "Caveat Brush", Georgia, serif'; ['A kite only', 'flies as long', 'as somebody'].forEach((s, i) => x.fillText(s, 24, 66 + i * 48));   // (task MI1)
    x.fillStyle = 'rgba(42,111,140,.45)'; x.font = '400 34px "Caveat Brush", Georgia, serif';
    // (task MI1) (nothing after it: it is not finished)
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const gp = new T.Group(); gp.name = 'mira-page-ground';
    const sheet = new T.Mesh(new T.PlaneGeometry(.5, .62), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); sheet.add(new T.Mesh(sheet.geometry, new T.MeshBasicMaterial({ map: pageBack(), side: T.BackSide, toneMapped: false }))); /* (task ST2) from behind, a page's back and not its words reversed */ sheet.rotation.x = -Math.PI / 2 + .12; sheet.rotation.z = .4; sheet.position.y = .04; gp.add(sheet);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: '#ffe7a8', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55 })); halo.scale.setScalar(1.3); halo.position.y = .2; gp.add(halo);
    return gp;
  }
  function lose() {
    if ($.phase !== 'all') return;
    $.phase = 'lost'; lostAt = $.clock; $.sayGen++; o.guide.quiet('Zip');
    // what is being made right now stops half-formed and goes white: the line itself if it is open, else the newest thing
    const z = o.zip(), y = o.zipYaw();
    if (o.line.isOpen && guardOf(o.spec, o.line.text) === 'quiet') o.line.close(false);   // (task QM1) what the guard keeps quiet about is not set in white letters either
    else if (o.line.isOpen && o.line.text.trim()) {   // (task QM1)
      const c = letterCreature({ word: o.line.text.trim().slice(0, 14), plan: 'wings', colour: '#ffffff', seed: 3 });
      // (task GL1, Astra's AV3 "a c": at full size 1.5 m beside him it filled the lens in the scene's reverse shots) in a directed
      // scene the half-made line goes white where, and at the size, the rest of what he made was settled: small, out to his side
      if (settled) { const to = settleSpot(settledN); c.root.position.set(to.x, $.g() + .12, to.z); c.root.scale.setScalar(.32); settledN++; }
      else c.root.position.set(z.x - Math.sin(y) * 1.6, z.y + .6, z.z - Math.cos(y) * 1.6);
      $.root.add(c.root); c.tick(.3, o.camera, 0); c.whiten(1); c.freeze(true); frozen.push({ obj: c.root, c, half: true /* (task SB3) */ });
      o.line.close(false);
    }
    const newest = $.things.filter(t => !t.gone).slice(-1)[0];
    for (const t of halves) for (const m of t.members) m.holder.visible = true;   // (task MI1)
    for (const t of $.things.filter(x => !x.gone && !halves.has(x) /* (task MI1) */)) {
      if (t === newest && !frozen.length) {
        for (const m of t.members) { m.body.frozen = true; m.grow = null; m.creature?.whiten(1); m.creature?.freeze(true); if (!m.creature) whitenObj(m.inner); frozen.push({ obj: m.holder, c: m.creature }); }
        continue;
      }
      $.later(.3 + Math.random() * 1.2, () => { const ms = t.members.filter(m => m.made); if (!ms.length) $.unmake(t, true); else ms.forEach((m, i) => m.made!.leave(1.2, i ? undefined : () => $.unmake(t, true))); });   // (task MW1) paint goes back to light from the end that came last, the stroke last of all, and only its letters fall
    }
    if ($.riding) { $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; tell('rideEnded', { why: 'scene' }); /* (task ZP1) */ }
    if ($.pageState === 'loose' && !$.catcher) $.pageState = 'waiting';
    // every word goes
    $.ribbon.length = 0; $.met.clear(); $.borrowed.clear();
    // Mira's page on the ground at his feet
    groundPage = pageMesh(); groundPage.position.set(z.x - Math.sin(y) * .9, $.g(), z.z - Math.cos(y) * .9); $.root.add(groundPage); $.pageState = 'ground';
    $.letter.at.set(0, -50, 0);
    // the way out closes, and the places words are met are there to find
    $.setupProblems(); $.setupSources();
    $.later(1.4, () => $.bark(PLAY_LINES.lost, 3));
    tell('lost'); /* (task ZP1) */ $.api.onLost?.();
  }
  let lostAt = 0;
  // (task PL4, Astra's AV1: the player's cloud and star stood in front of the Warden's mask) for a directed scene, what he has
  // made comes down, small, and goes aside behind him, out of the court's sight lines; rides stop
  let settled = false, settledN = 0;
  const settleAway = new T.Vector3();
  const settling: { m: Member; from: T.Vector3; to: T.Vector3; u: number; s0: number; s1: number }[] = [];
  /** the k-th settled place: well out to his sides, a little behind (the low shots look up past him from behind: behind him is in front of the lens) */
  function settleSpot(k: number) {
    const z = o.zip(), back = new T.Vector3(z.x - settleAway.x, 0, z.z - settleAway.z).normalize(), side = new T.Vector3(back.z, 0, -back.x), sd = k % 2 ? 1 : -1, row = Math.floor(k / 2);
    let to = new T.Vector3(z.x + back.x * (.6 + row * .8) + side.x * sd * (5.2 + row * .9), $.g(), z.z + back.z * (.6 + row * .8) + side.z * sd * (5.2 + row * .9));
    for (let r = 5.2; r > 2 && !o.walkable(to.x, to.z); r -= .6) to = new T.Vector3(z.x + back.x * .6 + side.x * sd * r, $.g(), z.z + back.z * .6 + side.z * sd * r);
    return to;
  }
  const halves = new Set<PlayCtx['things'][number]>();   // (task MI1)
  /** (task MI1) what is still growing stops as far as it has come, white; true: there was one */
  function stopHalf() {   // (task MI1)
    for (const t of $.things) { if (t.gone || t.t > 1 || !t.members.some(m => m.made ? m.made.coming /* (task MW1) */ : m.grow && m.grow.from < .02)) continue; halves.add(t);   // (task MI1)
      for (const m of t.members) { if (m.creature && m.grow) m.holder.scale.setScalar(Math.max(m.holder.scale.x, m.grow.to * .8)); /* (one of letters is whole and only small: it stops near its size, or it is a speck) */ if (m.made?.coming) m.made.hold('#e6ebf2'); /* (task MW1) */ m.grow = null; m.slide = null; m.body.frozen = true; m.creature?.whiten(1); m.creature?.tick(.001, o.camera, 0); m.creature?.freeze(true); if (!m.creature) { let half = false; m.inner.traverse(x => { const d = x.userData.drawing as { done: boolean; hold(k: number, color: string): void } | undefined; if (d && !d.done) { d.hold(.52, '#e6ebf2'); half = true; } }); if (!half && !m.made?.held /* (task MW1) */) whitenObj(m.inner); } frozen.push({ obj: m.holder, c: m.creature }); } }   // (task MI1)
    if (halves.size) $.fx.burst($.tmp3.set(0, 0, 0), 0, 0, '#e6ebf2');   // (the sparks of its making hang there, pale)   // (task MI1)
    return halves.size > 0;   // (task MI1)
  }
  /** (task MI1) the scene's first cut: it is aside with the rest at once, and out of the Warden's pictures (a piece of it stood at their edge) until the loss */
  function settleHalf() { for (const t of halves) for (const m of t.members) { m.body.mode = 'owned'; m.holder.position.copy(settleSpot(settledN++)); m.holder.scale.setScalar(Math.min(m.holder.scale.x, .32)); m.holder.visible = false; } }   // (task MI1)
  function settle(away: T.Vector3) {
    settled = true; settleAway.copy(away); if ($.riding) { $.ridePlace.abort(); /* (task RD1) */ o.ride(null); $.riding = null; tell('rideEnded', { why: 'scene' }); /* (task ZP1) */ }
    for (const t of $.things) { if (t.gone || halves.has(t) /* (task MI1) */) continue;
      for (const m of t.members) { const to = settleSpot(settledN++);
        m.body.mode = 'owned'; m.grow = null;
        settling.push({ m, from: m.holder.position.clone(), to, u: 0, s0: m.holder.scale.x, s1: Math.min(m.holder.scale.x, .32) }); } }
  }
  // (task ST2) a made thing between the scene's lens and what it looks at makes way: at a cut it is aside already, in a held shot it glides out of the picture in about a second
  const seenFrom = new T.Vector3(1e6, 0, 0), ahead = new T.Vector3(), over = new T.Vector3();
  function clearWay() {
    const cam = o.camera as T.PerspectiveCamera, cut = cam.position.distanceToSquared(seenFrom) > 1; seenFrom.copy(cam.position); cam.getWorldDirection(ahead); const wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
    for (const t of $.things) { if (t.gone) continue; for (const m of t.members) { if (!m.holder.visible || settling.some(S => S.m === m)) continue;
      const p = m.holder.position, d = over.copy(p).sub(cam.position).dot(ahead), r = Math.max(.3, m.s.r * m.holder.scale.x); if (d < -r || d > 5) continue;   // (past 5 m it is part of the court)
      over.copy(p).sub(cam.position).addScaledVector(ahead, -d).setY(0); const off = over.length(), need = Math.max(0, d) * wide + r + .25; if (off >= need) continue;
      if (off < .05) over.set(-ahead.z, 0, ahead.x); over.normalize(); m.body.mode = 'owned'; const to = p.clone().addScaledVector(over, need - off); if (cut) p.copy(to); else settling.push({ m, from: p.clone(), to, u: .4, s0: m.holder.scale.x, s1: m.holder.scale.x }); } }
  }
  function tickSettle(dt: number) { if (settled) clearWay(); for (const S of [...settling]) { S.u += dt; const e = Math.min(1, S.u / 1.4); S.m.holder.position.lerpVectors(S.from, S.to, e * e * (3 - 2 * e)); S.m.holder.scale.setScalar(S.s0 + (S.s1 - S.s0) * e); if (e >= 1) settling.splice(settling.indexOf(S), 1); } }
  function whitenObj(obj: T.Object3D) { obj.traverse(x => { const me = x as T.Mesh; if (!me.isMesh) return; const ms = (Array.isArray(me.material) ? me.material : [me.material]).map(m => { const c = (m as T.MeshBasicMaterial).clone(); if (c.color) c.color.set('#c9ccd2'); if ((c as any).emissive) (c as any).emissive.set('#000000'); if ((c as any).emissiveIntensity !== undefined) (c as any).emissiveIntensity = 0; (c as any).toneMapped = true; (c as any).vertexColors = false; /* (task LN1) */ /* (task PL4: matte, no glow) */ return c; }); me.material = Array.isArray(me.material) ? ms : ms[0]; }); }
  return {   // (task SP1)
    frozen, get groundPage() { return groundPage; }, pageMesh, lose, get lostAt() { return lostAt; }, settle, stopHalf, settleHalf, halves /* (task MI1) */, tickSettle,
  };
}

export interface PlayShell {
  readonly trap: ReturnType<typeof buildTrap>;
}

export function buildShell($: PlayCtx): PlayShell {   // (task SP1)
  const o = $.o;   // (task SP1)
  // (task AG1 part 4) the Warden's trap: the shell over the court, its thin place where Mira's page lies (src/city/trap-place.ts)
  const trap = buildTrap({ root: $.root, camera: o.camera, ground: $.g, zip: o.zip, solid: o.solid, things: () => $.things as unknown as RowThing[], asks: t => $.asks(t as any) /* (task JN1) */, bark: (s, secs) => $.bark(s, secs ?? 3),
    burst: (at, n, sz, c) => $.fx.burst(at, n, sz, c), placePage: (x, z) => { if ($.groundPage) $.groundPage.position.set(x, $.g(), z); }, put: p => { o.ride(p, o.zipYaw()); $.later(.1, () => o.ride(null)); },
    walkable: o.walkable, look: w => (window as unknown as { __vlZipLook?: (w: T.Vector3 | null) => void }).__vlZipLook?.(w) });
  $.shutIn = () => trap.shut;
  return {   // (task SP1)
    trap,
  };
}
