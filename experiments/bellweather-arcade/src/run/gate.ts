// The Gate (split from first-run.ts by task SP1; first owner: GT2): the crossing in the light, the arrival, its question and his answer, the
// lab over it, the last picture; his own walk while the player is held.
import * as T from 'three';
import { FIRST_RUN } from '../worlds/first-words-run';
import type { LensGlide } from '../kit/lens-glide';
import { ZIP_FORM } from '../zip-rig'; import { buildGateFace, type GateFace } from '../city/gate-face'; import { GATE_FACE, GATE_PAGE } from '../worlds/first-words-gate-face';   // (task GT2)
import type { RunCtx, Shot, V3 } from './run-ctx';   // (task SP1)

export interface RunGate {
  gateT: number;
  readonly asked: boolean;
  /** (task ST4) what the Gate's picture put away stands again */ readonly giveBack: () => void;
  readonly labLines: { el: HTMLElement; k: number; secs?: number }[];
  readonly GW: (typeof FIRST_RUN)['gate'];
  readonly gateHeld: boolean;
  crossT: number;
  endT: number;
  readonly gateId: string;
  readonly strollTo: (x: number, z: number, speed: number, free: boolean) => void;
  readonly tickStroll: (dt: number) => void;
  readonly holdPlayer: () => void;
  readonly gateNow: () => Shot | null;
  answerT: number;
  readonly toGate: () => void;
  readonly lastPicture: () => void;
  /** (task ST4) he has been through the Gate and come back: the court is his and nothing calls him */ readonly passed: boolean;
  readonly ask: () => void;
  readonly labDone: boolean;
  readonly gateFace: GateFace | null; readonly replyAt: number;   // (task GT2)
}

export function buildGate($: RunCtx): RunGate {   // (task SP1)
  const o = $.o;   // (task SP1)
  const labBox = document.createElement('div'); labBox.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.1em;pointer-events:none;z-index:61;font:500 clamp(15px,2.6vh,22px)/1.4 "Trebuchet MS",sans-serif;color:#e9e4da;letter-spacing:.02em;text-align:center';
  o.host.appendChild(labBox);
  let gateT = -1, asked = false;
  const labLines: { el: HTMLElement; k: number; secs?: number /* (task GT1) */ }[] = [];
  // (task GT1, AV4-G01: the Gate was a cut to a bright wide that then held 15 s with nothing moving) the crossing and the arrival are one
  // sequence (F.gate), and the player is held in it: he walks on into the light, the light goes down on him walking up to the Gate, the
  // lens goes with him, comes round to his face, and stands behind him for the two of them when it speaks
  const P = new URLSearchParams(location.search);   // (task GT2)
  // (task GT2) the Gate's face, in the old arch's place; asked for once the Warden's scene is over, or the old arch stands
  const gateFace = P.get('gateface') === '0' ? null : buildGateFace({ data: GATE_FACE, face: GATE_FACE.others?.[P.get('gateface') ?? ''], speaker: 'Gate', him: o.zip, himUp: () => ZIP_FORM.head > .5 ? ZIP_FORM.head : 1.38, lens: () => o.camera.position, inView: () => { const c = o.camera; return gA.copy(o.isle.gateAt).sub(c.position).normalize().dot(c.getWorldDirection(gB)) > .3; } /* (task ST4) */,
    group: () => o.scene.getObjectByName('blossom-isle-greybox')?.children.find(c => c.userData.fade?.halfW === 1.9) ?? null,
    warm: x => { const d = (window as any).__vlDebug; try { void d?.renderer.compileAsync(x, d.camera, d.scene); } catch { /* it is built when first drawn */ } } });
  const gateHeard: string[] = []; (window as any).__vlGateFace = { get now() { return gateFace?.debug ?? null; }, heard: gateHeard };   // (main.ts has a __vlGate of its own)
  const gateAct = (n: string) => { gateHeard.push(n + (gateFace?.ready ? '' : ' (no face)')); gateFace?.act(n); };
  let replyAt = -1;   // (task GT2) s since his answer began, when the lens came back to the Gate
  const GW = $.F.gate; let gateHeld = false, crossT = -1, endT = -1, inLab = false, gateId = '', gateCut = 0;   // (task GT1)
  const gateV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 60, raw: true, shake: 0 }, crossDir = new T.Vector3(), crossFrom = new T.Vector3(), gA = new T.Vector3(), gB = new T.Vector3();   // (task GT1)
  const stroll = { on: false, to: new T.Vector3(), speed: 1, free: false };   // (task GT1) a walk of his own: his place moved at `speed` on his walking clip, his feet held by his own foot lock
  const legs = (on: boolean, speed = 1) => (window as unknown as { __vlZipV3?: { act?: (n: string | null, o?: object) => void } | null }).__vlZipV3?.act?.(on ? 'Walk' : null, on ? { loop: true, speed: speed * GW.walk.pace, blend: .35 } : { blend: .5 });   // (task GT1)
  const strollTo = (x: number, z: number, speed: number, free: boolean) => { stroll.on = true; stroll.to.set(x, 0, z); stroll.speed = speed; stroll.free = free; legs(true, speed); };   // (task GT1)
  const tickStroll = (dt: number) => { if (!stroll.on) return; const z = o.zip(), dx = stroll.to.x - z.x, dz = stroll.to.z - z.z, d = Math.hypot(dx, dz), step = Math.min(d, stroll.speed * dt), nx = z.x + dx / (d || 1) * step, nz = z.z + dz / (d || 1) * step;   // (task GT1)
    if (d < .02 || (!stroll.free && !o.walkable(nx, nz))) { stroll.on = false; legs(false); return; } z.x = nx; z.z = nz; };   // (task GT1)
  const glideFrom = (secs: number, rise = 0) => ($.play() as unknown as { glide?: LensGlide } | null)?.glide?.start(secs, rise);   // (task GT1)
  const holdPlayer = () => { gateHeld = true; o.host.classList.add('cutscene'); $.sayCanvas(false); (document.activeElement as HTMLElement | null)?.blur?.(); const d = $.dream(); if (d?.line.isOpen) d.line.close(false); };   // (task GT1)
  /** the held lens of the crossing, the arrival, his answer's wide and the last picture; null when none of them is on */ // (task GT1)
  const gateNow = (): Shot | null => {   // (task GT1)
    if (inLab) return gateV; const z = o.zip();   // (task GT1: the lab holds the lens itself)
    const set = (id: string, lens: number, cutIt: boolean) => { if (gateId !== id) { gateId = id; if (cutIt) gateCut = ++$.cut; else gateCut = $.cut; } gateV.cut = gateCut; $.setLens(lens); };   // (task GT1)
    const mix = (out: T.Vector3, a: V3, b: V3, k: number, from?: T.Vector3) => { out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k); if (from) out.add(from); return out; };   // (task GT1)
    const eased = (t0: number, secs: number) => { const u = Math.min(1, Math.max(0, t0 / secs)); return u * (2 - u); };   // (task GT1)
    if (endT >= 0) { const L = GW.last, k = eased(endT, L.secs); mix(gateV.pos, L.pos, L.end, k); mix(gateV.look, L.look, L.lookEnd, k); set('last', L.lens, true); return gateV; }   // (task GT1)
    if (answerT >= 0 && answerT <= GW.says.secs) { const S1 = GW.says; if (gateId !== 'says') o.zipLook?.(o.isle.gateAt.clone().setY(z.y + 3.1)); const k = eased(answerT, S1.secs); gA.set(z.x, z.y, z.z); mix(gateV.pos, S1.pos, S1.end, k, gA); mix(gateV.look, S1.look, S1.lookEnd, k, gA); set('says', S1.lens, true); return gateV; }   // (task ST4) what he answers is seen on his face, from where the Gate stands
    if (answerT > GW.says.secs && (replyAt < 0 || answerT - replyAt < GW.reply.secs)) { const S2 = GW.reply; if (replyAt < 0) { replyAt = answerT; gateAct('answered'); o.zipLook?.(o.isle.gateAt.clone().setY(z.y + 3.1)); } const k = eased(answerT - replyAt, S2.secs); gA.set(z.x, z.y, z.z); mix(gateV.pos, S2.pos, S2.end, k, gA); mix(gateV.look, S2.look, S2.lookEnd, k); set('reply', S2.lens, true); return gateV; }   // (task GT2) the Gate has an answer it has nothing written for
    if (answerT > 1) { const W2 = GW.wide; if (gateId !== 'wide') { wideAt = answerT; glideFrom(GW.out); gateAct('passes'); $.later(.5, () => { const q = o.zip(); o.teleport(q.x, q.z, Math.atan2(-(GW.last.from[0] - q.x), -(GW.last.from[1] + .5 - q.z))); /* (task ST4) he turns to where he goes: the near picture of his first word had left him facing the lens, and he went through backward */ strollTo(GW.last.from[0], GW.last.from[1] + .5, W2.speed, true); }); /* (task GT2: it lets him in, and he goes) */ } const k = eased(answerT - wideAt, W2.secs); mix(gateV.pos, W2.pos, W2.end, k); gateV.look.set(...W2.look); set('wide', W2.lens, true); return gateV; }   // (task GT1)
    if (gateT >= 0) { let s = GW.shots[0]; for (const x of GW.shots) if (gateT >= x.at) s = x; const k = Math.min(1, (gateT - s.at) / s.secs), from = s.by === 'zip' ? gA.set(z.x, z.y, z.z) : undefined;   // (task GT1)
      mix(gateV.pos, s.pos, s.end, k, from); if (s.lookZip) gateV.look.set(...s.lookZip).add(gB.copy(z)); else mix(gateV.look, s.look!, s.lookEnd ?? s.look!, k); set(s.id, s.lens, true); return gateV; }   // (task GT1)
    if (crossT >= 0) { const C = GW.cross; $.side.set(-crossDir.z, 0, crossDir.x); gateV.pos.copy(crossFrom).lerp(z, .8).addScaledVector(crossDir, -C.back).addScaledVector($.side, C.side).setY(z.y + C.up); gateV.look.copy(z).addScaledVector(crossDir, 5).setY(z.y + C.lookUp); set('cross', C.lens, true); return gateV; }   // (task GT1)
    return null; };   // (task GT1)
  let answerT = -1, wideAt = 0;   // (task GT1) s since his answer began
  const toGate = () => {
    if (($.play() as unknown as { endRide?(then: () => void): boolean } | null)?.endRide?.(toGate)) return;   // (task PL1, CR3a-03) if he is riding he is set down first, then this again; no ride begins after it
    const C = GW.cross, z = o.zip(); holdPlayer(); if ($.near.on) { $.near.on = false; $.near.drift = false; $.near.pending = false; $.faceUntil = 0; $.setLens(null); $.clearOf(null); }   // (task GT1)
    crossDir.set(C.to[0] - z.x, 0, C.to[1] - z.z).normalize(); crossFrom.copy(z); crossT = 0; $.openAt = -1; glideFrom(C.glide); strollTo(C.to[0], C.to[1], C.speed, false);   // (task GT1)
    o.teleport(z.x, z.z, Math.atan2(-crossDir.x, -crossDir.z)); $.later(C.at, () => $.setVeil(1, C.white, '#fff'));   // (task GT1)
    let waits = 0; void gateFace?.load(); const there = () => { if (gateFace?.state === 'loading' && waits++ < 50) { $.later(.16, there); return; }   // (task GT2) the white stays (8 s at most) till its face is here
      o.enterIsland(o.isle.cameraBlockers); clearIsle(); const Wk = GW.walk;   // (task GT1)
      o.scene.traverse(x => { if (x.userData.fade && Math.hypot(x.position.x - o.isle.gateAt.x, x.position.z - o.isle.gateAt.z) < .1) x.userData.shotSubject = true; });   // (task GT1) the Gate is in the picture in all of these: it never thins out for the lens
      gateAct('comes'); /* (task GT2) */ o.teleport(Wk.from[0], Wk.from[1], Math.atan2(-(Wk.to[0] - Wk.from[0]), -(Wk.to[1] - Wk.from[1]))); crossT = -1; $.phase = 'gate'; gateT = 0; strollTo(Wk.to[0], Wk.to[1], Wk.speed, true);   // (task GT1)
      o.zipLook?.(o.isle.gateAt.clone().setY(o.zip().y + 2.9)); $.later(GW.light.at, () => $.setVeil(0, GW.light.down)); { const at = (id: string) => GW.shots.find(s => s.id === id)!.at; $.later(at('face') - .3, () => $.express('wonder', .8)); $.later(at('two'), () => $.express(null, 1.4)); }   // (task GT2: by name, there are four shots now)
        // (task GT1)
    }; $.later(C.at + C.white + .1, there);   // (task GT2)
  };
  /** (task GT1, AV4-G03) the lab's shot over: not black but him, gone through the Gate and going on, not knowing; the world's sound back, the name over the picture as it holds */
  const lastPicture = () => { const L = GW.last; gateAct('last'); /* (task GT2) */ const ll = document.querySelector<HTMLElement>('.vl-lab-layer'); if (ll) ll.style.display = 'none'; inLab = false; endT = 0;   // (task GT1)
    o.host.classList.add('cutscene'); o.teleport(L.from[0], L.from[1], Math.atan2(-(L.to[0] - L.from[0]), -(L.to[1] - L.from[1]))); (window as unknown as { __vlZipV3?: { settleTurn?: () => void } | null }).__vlZipV3?.settleTurn?.(); /* (task ST4) */ o.zipLook?.(null); strollTo(L.to[0], L.to[1], L.speed, true);   // (task GT1)
    $.setVeil(0, L.up); $.quietTo = 0; $.quietRate = 1 / 2.5; o.music?.hold?.(1, 2.5);   // (task GT1)
    const n = document.createElement('div'); n.style.cssText = 'opacity:0;font-family:Fraunces,Georgia,serif;font-weight:600;color:#fffaf0;text-shadow:0 2px 22px #ffcf7a99,0 2px 5px #0009;line-height:1.15'; n.innerHTML = `<div style="position:fixed;inset:0;z-index:-1;background:linear-gradient(0deg,#1a1030e6,#1a1030a6 20%,#1a103000 42%)"></div><div style="font-size:clamp(32px,9.4vh,96px)">${L.name[0]}</div><div style="font-size:clamp(14px,3.6vh,36px);letter-spacing:.04em;margin-top:.1em">${L.name[1]}</div>`;   // (task GT1)
    $.later(L.nameAt, () => { labBox.style.justifyContent = 'flex-end'; labBox.style.paddingBottom = '10.5vh'; /* (task GT2: under him, off the face) */ labBox.appendChild(n); labLines.push({ el: n, k: 0, secs: L.nameIn }); $.later(L.nameIn + L.stands, () => credits(n)); }); };
  /** (task ST4) the credits in the name's place, one at a time; they hold nobody: any key, click or touch goes on */
  let passed = false;
  const credits = (n: HTMLElement) => {
    const L = GW.last, all = [...L.credits, L.thanks], box = n.children[1] as HTMLElement, small = n.children[2] as HTMLElement; let i = -1, over = false;
    box.style.transition = small.style.transition = `opacity ${L.fade}s`; small.style.opacity = '0';
    const done = () => { if (over) return; over = true; removeEventListener('keydown', done, true); removeEventListener('pointerdown', done, true); goHome(n); };
    const next = () => { if (over) return; i++; if (i >= all.length) { done(); return; } box.style.opacity = '0';
      $.later(L.fade, () => { if (over) return; box.style.cssText = `transition:opacity ${L.fade}s;opacity:0;max-width:34em;margin:auto;text-align:center;font-size:${i === all.length - 1 ? 'clamp(12px,2.7vh,24px)' : 'clamp(17px,4.4vh,40px)'}`; box.innerHTML = all[i]; void box.offsetWidth; box.style.opacity = '1'; $.later(L.each, next); }); };
    addEventListener('keydown', done, true); addEventListener('pointerdown', done, true); next();
  };
  /** (task ST4) white, and he stands in the court again, the evening he rode home in, every word his */
  const goHome = (n: HTMLElement) => { const H = GW.last.home; $.setVeil(1, H.white, '#fff');
    $.later(H.white + .1, () => { n.remove(); labLines.length = 0; endT = answerT = gateT = crossT = -1; gateId = ''; stroll.on = false; legs(false); giveBack(); o.leaveIsland?.(); gateFace?.rest(); /* (task ST4) */ passed = true; $.sealOpenAt = -1; $.phase = 'after'; $.quietTo = 0; o.music?.hold?.(1, 2.5);
      o.teleport(H.at[0], H.at[1], H.yaw); $.setLens(null); gateHeld = false; o.host.classList.remove('cutscene'); $.sayCanvas(true); o.zipLook?.(null); $.wallAgain(); $.setVeil(0, H.down); }); };   // (task GT1)
  /** (task PL4) nothing of the old game at the Gate: the notice boards and their lights, the satchel's pedestal, the relay,
   *  the face and the painted view in the arch, Mira's left lantern, the stray sparks; the arch itself and the isle stay */
  const putAway: T.Object3D[] = [];   // (task ST4)
  const clearIsle = () => {
    const isle = o.scene.getObjectByName('blossom-isle-greybox');
    // kept: the ground and rock under it (its first two), the trees, the hedges, the arch's group; the rest is the old game's
    const kids = isle?.children ?? [];
    const keep = (x: T.Object3D, i: number) => i < 2 || (x.userData.fade && (x.userData.fade.y1 === 3.2 || x.userData.fade.halfW === 1.9)) || ((x as T.Mesh).isMesh && ((x as T.Mesh).geometry as T.BoxGeometry).parameters?.width === 8);
    kids.forEach((c, i) => { if (!keep(c, i)) c.visible = false; });
    o.scene.traverse(x => { if (/^(left-lantern|finds|light-flight|gate-puzzle)$/.test(x.name)) x.visible = false; });
    o.scene.traverse(x => { if (GW.quiet.includes(x.name) && x.visible) { x.visible = false; putAway.push(x); } });   // (task ST4)
  };
  /** (task ST4) what the Gate's picture put away stands again */
  const giveBack = () => { for (const x of putAway) x.visible = true; putAway.length = 0; };
  const ask = () => { if (asked) return; asked = true;
    // (task WO1) if he has said nothing since his voice came back, this answer is the first thing he says aloud
    gateAct('asks'); gateFace?.speak('What are you after?');   // (task GT2: its mouth, till there is a clip)
    const s = o.bark('gate_ask', 'start', 2.4); { const g = o.isle.gateAt, P = GATE_PAGE; $.later(P.at + P.secs * .3, () => { o.zipLook?.(gA.set(g.x + 1, o.zip().y + 1.5, g.z + 2.8).clone()); $.express('wonder', .5); }); $.later(P.at + P.secs * .62, () => o.zipLook?.(new T.Vector3(g.x + P.through[0], o.zip().y + P.through[1], g.z + P.through[2]))); }   // (task ST4) he looks after her page
    $.later(Math.max(2.4, s) + .5 + GATE_PAGE.answer, () => { const first = $.aloudArmed, gAt = o.isle.gateAt.clone().setY(o.zip().y); $.aloud(gAt, () => { const a = o.bark('gate_ask', 'answer', 2.4); void first; answerT = 0; o.zipLook?.(null);   // (task GT1)
      $.later(Math.max(GW.dark, a + 3), () => { $.setVeil(1, .9, '#000'); /* (task GT1) */ $.phase = 'end'; $.quietTo = 1; $.quietRate = 1 / 1.2; o.music?.hold?.(0, 1.2);
        // (round 2, FL1) the lab's own shot (a monitor in a dim room, the two lines in it) in place of the text over black
        const LAB = (window as unknown as { __vlLab?: { play?: (id?: string) => void; onDone?: (() => void) | null; playing?: boolean } }).__vlLab;
        if (LAB?.play && !/[?&]lab=0\b/.test(location.search)) { $.later(1, () => { inLab = true; LAB.onDone = () => { labDone = true; lastPicture(); }; LAB.play!(); }); /* (task GT1) */ return; }
        $.F.end.lab.forEach(([who, text], i) => $.later(2 + i * $.F.end.each, () => { const p = document.createElement('div'); p.innerHTML = `<span style="opacity:.55;font-size:.78em;letter-spacing:.12em;text-transform:uppercase">${who}</span><br>${text}`; p.style.opacity = '0'; labBox.appendChild(p); labLines.push({ el: p, k: 0 }); })); }); }, gAt, true); }); };   // (task ST4: its own pictures, `says` and `reply`; the near one turned him from the Gate and cut its face off, V7-27, V7-28)

  let labDone = false;
  return {   // (task SP1)
    get gateT() { return gateT; }, set gateT(v) { gateT = v; }, get asked() { return asked; }, labLines, GW, get gateHeld() { return gateHeld; },
    get crossT() { return crossT; }, set crossT(v) { crossT = v; }, get endT() { return endT; }, set endT(v) { endT = v; },
    get gateId() { return gateId; }, strollTo, tickStroll, holdPlayer, gateNow, get answerT() { return answerT; }, set answerT(v) { answerT = v; },
    toGate, lastPicture, get passed() { return passed; } /* (task ST4) */, ask, get labDone() { return labDone; },
    giveBack,   // (task ST4)
    gateFace, get replyAt() { return replyAt; },   // (task GT2)
  };
}
