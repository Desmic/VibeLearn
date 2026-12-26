import * as T from 'three';
import type { Guide } from './guide';
import { createAirLetters, paintRow, type AirLineIn, type AirRect, type AirSpec } from './kit/air-letters';
import { wordsUp } from './city/quiet-signs';   // (task SB3)
import { inputMode } from './kit/input-mode';   // (task SB3)
import { createSayLine, recogniserClass, sayGround, type SayLook } from './kit/say-line';   // (task HT1) (task SB3: sayGround)
import { HUD_FACES, HUD_SAY, HUD_WORLD } from './worlds/first-words-hud';
import { WARDEN_COURT } from './worlds/first-words-court-acting';   // (task SB1)

// The in-world interface, first stage (task P1-H1; docs/IN-WORLD-INTERFACE.md), behind `?hud=world`: what talks is lettered in
// the air beside whoever says it (kit/air-letters.ts, treatment `&say=a|b|c`), Zip's thought carries the goal, words in reach
// offer themselves (echo.ts ECHO_OFFER), the place chip, the objective banner, the "Catch" button and the TAP label are not
// drawn (style.css `.hud-world`), the joystick is not drawn when no thumb is down once it has been used, and the pause button
// is a small mark of the lab's console. The guide keeps deciding who speaks, when and for how long (one voice at a time): this
// layer only draws what it shows, so every act the player makes is still hers and still recorded.

/** (task HT1) the say line's look: one place for the line itself (dream/dream.ts) and for its warming below */
export const sayLook = (): SayLook => ({ face: HUD_FACES.brush, ink: HUD_SAY.b.ink, tint: HUD_WORLD.tints.Zip, mark: '#b5524a', fellAlpha: .42, xHeight: HUD_SAY.b.xHeight * 1.08, maxWpx: 520, maxW: .62, hint: 'say anything…' });

/** (task HT1, AV4-F09) the first opening of the say line stood the game still for .75 s: the browser's own painter builds a
 *  program on the card for each new kind of canvas stroke (a glow of each size, a stroke, a fading edge) the first time one is
 *  shown, 130 to 350 ms each, and the page waits for it. So every state of the line and of a painted line is drawn once ahead, while the game
 *  is still loading or behind the film's black, into canvases of the same size that are never shown, one state at a time, each waited for
 *  before the next (`createImageBitmap` makes the painter do the work without reading anything back). */
async function warmLettering(host: HTMLElement, spec: AirSpec) {
  const t0 = performance.now(), box = document.createElement('div'); box.setAttribute('aria-hidden', 'true'); box.className = 'hud-warm';
  box.style.cssText = `position:absolute;left:0;top:0;width:${host.clientWidth || innerWidth}px;height:${host.clientHeight || innerHeight}px;visibility:hidden;pointer-events:none;overflow:hidden`; document.body.appendChild(box);
  const cam = new T.PerspectiveCamera(56, (host.clientWidth || innerWidth) / (host.clientHeight || innerHeight), .1, 100), at = new T.Vector3(0, 0, -4); cam.updateMatrixWorld();
  const line = createSayLine(box, cam, sayLook()), air = createAirLetters(box, cam, spec, { mode: 'page' }), costs: number[] = [];
  const shown = async (cv: HTMLCanvasElement) => { const a = performance.now(); try { (await createImageBitmap(cv)).close(); } catch { /* a browser without it: the first opening pays, as before */ } costs.push(Math.round(performance.now() - a)); await new Promise(r => setTimeout(r, 0)); };
  try {
    // the say line: opening, open, typed in (every mark), listening, gone
    line.open(() => at, { mic: !!recogniserClass(), noKeys: true });
    for (const dt of [.05, .1, .3]) { line.tick(dt); await shown(line.canvas); }
    line.setText('a bright kite over water'); line.marks(['fell', 'fresh', 'nonsense', 'hidden', null]); line.tick(.1); await shown(line.canvas);
    line.listening = true; line.tick(.1); await shown(line.canvas); line.close(true); line.tick(.2); await shown(line.canvas);
    // a painted line, a thought, a thing to touch, a label: sweeping in, whole, drying away
    const base = { who: 'Zip', tint: HUD_WORLD.tints.Zip, at: () => at, face: [], len: 1, voiced: true };
    for (const q of [{ key: 'warm', text: 'Say anything. If I know it, I make it.' }, { key: 'act', text: 'Ride it', touch: true, thought: true, voiced: false }, { key: 'label', text: 'Bellweather', style: 'label' as const }]) {
      air.sync([{ ...base, ...q }]); for (const dt of [.12, .2, 2]) { air.tick(dt); air.draw(); await shown(air.canvas); }
      air.sync([]); air.tick(.15); air.draw(); await shown(air.canvas); air.dismiss(q.key); }
  } finally { line.dispose(); box.remove(); }
  return { from: Math.round(t0), ms: Math.round(performance.now() - t0), costs };
}

export interface HudWorldOpts {
  host: HTMLElement; camera: T.Camera; scene: T.Scene; guide: Guide;
  say: 'a' | 'b' | 'c'; mode: 'page' | 'canvas'; face?: string | null;
  zip: () => T.Vector3; zipTop: () => number;
  stick: () => { active: boolean } | null;
  introducingWords?: () => boolean;
  bystanders?: () => readonly { root: T.Object3D; head: T.Object3D; headTop: T.Object3D }[] | undefined;
  /** (task P1-H2b) show the way's motes a while (what a tap on Zip shows, without turning him) */
  showWay?: () => void;
  /** (task P1-H2) a named place in the world (a count's lamps stand by it), or null */
  mark?: (name: string) => T.Vector3 | null;
}

export function buildHudWorld(o: HudWorldOpts) {
  const { host, guide } = o;
  host.classList.add('hud-world');
  const spec = { ...HUD_SAY[o.say] }; if (o.face && HUD_FACES[o.face]) spec.face = HUD_FACES[o.face];
  // the faces: loaded only with the switch on (the game without it loads nothing new)
  const ready = Promise.all(Object.values(HUD_FACES).filter(f => f === spec.face || f === spec.labelFace).map(async f => { try { const ff = new FontFace(f.family, `url(${f.url})`, { weight: String(f.weight) }); await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('[hud] face not loaded', f.family, e); } }));
  const air = createAirLetters(host, o.camera, spec, { mode: o.mode, scene: o.scene });
  ready.then(() => air.setSpec(spec));
  let warmed: { from: number; ms: number; costs: number[] } | null = null;   // (task HT1)
  void ready.then(async () => { try { const ff = new FontFace(HUD_FACES.brush.family, `url(${HUD_FACES.brush.url})`, { weight: String(HUD_FACES.brush.weight) }); await ff.load(); document.fonts.add(ff); } catch { /* falls back, as the line does */ } warmed = await warmLettering(host, spec); }).catch(e => console.warn('[hud] lettering not warmed', e));
  // (task P1-H2b) the arbiter keeps a painted line up while it is still owed its reading time or its voice, and the next waits
  const hold = guide as { readHold: ((who: string, text: string) => boolean) | null; readBusy: (() => boolean) | null };
  hold.readHold = (_who, text) => air.owed(undefined, text); hold.readBusy = () => air.owed('goal') || air.owed('toast');
  const tint = (who: string) => HUD_WORLD.tints[who] ?? (HUD_WORLD.town.test(who) ? HUD_WORLD.tints.town : HUD_WORLD.tints.default);
  const head = new T.Vector3(), folkAt = new T.Vector3();
  const zipHead = () => head.copy(o.zip()).setY(o.zip().y + o.zipTop() + .15);

  // ── Zip's thought carries the goal ──
  let goalKey = '', goalAt = -1, goalLine: { text: string; until: number } | null = null, lastThought = -1e9, still = 0, clock = 0;
  let recall = false;
  // (task P1-H2b) a lost player: the nearest Zip has come to the beacon this spell, seconds without headway, the spell's return used
  let lostRef = -1, lostT = 0, lostUsed = false, lostKey = '';
  const thoughtFor = (goal: string) => { for (const [re, t] of HUD_WORLD.goalThoughts) if (re.test(goal)) return t; return goal.replace(/\s*\(.*?\)\s*/g, ' ').trim().replace(/^./, c => c.toLowerCase()); };
  // ── the thumb's ghost, the first time a thing is offered ──
  let ghost: { at: () => T.Vector3 | null; t: number } | null = null; const ghostSeen = new Set<string>(JSON.parse(localStorage.getItem(HUD_WORLD.ghost.key) ?? '[]'));
  const knowsStick = () => { stickKnown = true; if (ghostSeen.has('stick')) return; ghostSeen.add('stick'); try { localStorage.setItem(HUD_WORLD.ghost.key, JSON.stringify([...ghostSeen])); } catch { /* private mode */ } };   // (task SB3, SB3-R7: one who has used the stick is not shown it again at the next load)
  let stickKnown = ghostSeen.has('stick');   // (task SB3)
  let freeFor = 0, stickShown = false;   // (task SB3)

  // ── (task SW1) which way a speaker faces on screen, and Zip's face: a line sits by the head, on the side they face away from,
  // and in a close shot under the face ──
  const wardenBodyUp = () => { wardenBody ??= o.scene.getObjectByName('warden-court') ?? null; return !!wardenBody?.visible; };   // (task SB1)
  let bodies: T.Object3D[] = [], bodiesAt = -9, zipBody: T.Object3D | null = null, actorHeads: T.Object3D[] = [];
  const fwd = new T.Vector3(), camRight = new T.Vector3(), bq = new T.Quaternion(), bp = new T.Vector3();
  let sealRoot: T.Object3D | null = null, signFaces: T.Mesh[] = [];   // (task SB1)
  function findBodies() {
    sealRoot = o.scene.getObjectByName('seal') ?? null; signFaces = []; o.scene.traverse(x => { if (x.name === 'saying-face') signFaces.push(x as T.Mesh); });
    bodiesAt = clock; bodies = [];
    if (!zipBody) o.scene.traverse(x => { if (!zipBody && x.position === o.zip()) zipBody = x; });
    if (zipBody) bodies.push(zipBody);
    actorHeads = [];
    o.scene.traverse(x => { if (x.userData?.person && x.name.startsWith('actor-')) { bodies.push(x); const h = (x.userData.person as { head?: T.Object3D }).head; if (h) actorHeads.push(h); } });
    for (const p of o.bystanders?.() ?? []) bodies.push(p.root);
  }
  /** -1 the speaker at `p` faces left on screen, +1 right, 0 toward or away from the eye (or no body found there) */
  function facingAt(p: T.Vector3 | null) {
    if (!p) return 0; if (clock - bodiesAt > 2) findBodies();
    let best: T.Object3D | null = null, bd = .8;
    for (const b of bodies) { if (!b.parent || !b.visible) continue; b.getWorldPosition(bp); const d = Math.hypot(bp.x - p.x, bp.z - p.z); if (d < bd) { bd = d; best = b; } }
    if (!best) return 0;
    (best as T.Object3D).getWorldQuaternion(bq); fwd.set(0, 0, -1).applyQuaternion(bq); fwd.y = 0;
    camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion); camRight.y = 0;
    return fwd.lengthSq() > 1e-6 && camRight.lengthSq() > 1e-6 ? fwd.normalize().dot(camRight.normalize()) : 0;
  }
  const faceAtV = new T.Vector3();
  /** Zip's face on screen (his head, a sphere of `r` m round its middle) */
  function zipFace(): AirRect | null {
    const z = o.zip(), W = host.clientWidth, H = host.clientHeight, cy = z.y + Math.min(o.zipTop(), 1.75) - .2, r = .21;   // (his head's top as the guide has it: 1.75 m)
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) { faceAtV.set(z.x + dx * r, cy + dy * r, z.z + dz * r).project(o.camera); if (faceAtV.z > 1) return null;
      const x = (faceAtV.x + 1) / 2 * W, y = (1 - faceAtV.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { x0, y0, x1, y1 };
  }
  /** (task SB1, W10) the Warden's hood on screen: he is as tall as a house, and the guide's face box is a townsperson's */
  let wardenBody: T.Object3D | null = null, wardenSaid: (() => T.Vector3 | null) | null = null;
  function wardenFace(): AirRect[] {
    wardenBody ??= o.scene.getObjectByName('warden-court') ?? null; const a = wardenBody?.visible ? wardenSaid?.() : null; if (!a) return [];
    const Hw = WARDEN_COURT.height, W = host.clientWidth, H = host.clientHeight; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const cy = a.y - Hw * .15, ax = a.x, az = a.z;
    for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) { faceAtV.set(ax + dx * Hw * .085, cy + dy * Hw * .115, az + dz * Hw * .085).project(o.camera); if (faceAtV.z > 1) return [];
      const x = (faceAtV.x + 1) / 2 * W, y = (1 - faceAtV.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [{ x0, y0, x1, y1 }];
  }
  /** (task SB1, W11) Mira while she stands in the picture: the guide's name for her can point at her letter or her bird, and her offer was then lettered as if
   *  she were behind the lens. Her crown and her face, from her own head; null when she is not there herself */
  let miraBody: T.Object3D | null = null; const miraAtV = new T.Vector3(), miraFaceV = new T.Vector3();
  const miraHeadOf = () => { miraBody ??= bodies.find(b => b.name === 'Mira') ?? o.scene.getObjectByName('Mira') ?? null; for (let x = miraBody; x; x = x.parent) if (!x.visible) return null;
    return (miraBody?.userData.person as { head?: T.Object3D } | undefined)?.head ?? null; };
  const miraAt = () => { const h = miraHeadOf(); return h ? h.getWorldPosition(miraAtV).setY(miraAtV.y + .26) : null; };
  function miraFace(): AirRect[] { const h = miraHeadOf(); if (!h) return []; const W = host.clientWidth, H = host.clientHeight; h.getWorldPosition(miraFaceV).y += .08; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [dx, dy, dz] of [[-1, 0, 0], [1, 0, 0], [0, -1, 0], [0, 1, 0], [0, 0, -1], [0, 0, 1]]) { faceAtV.set(miraFaceV.x + dx * .19, miraFaceV.y + dy * .2, miraFaceV.z + dz * .19).project(o.camera); if (faceAtV.z > 1) return [];
      const x = (faceAtV.x + 1) / 2 * W, y = (1 - faceAtV.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [{ x0, y0, x1, y1 }]; }
  const facingOf = (at: (() => T.Vector3 | null) | null) => at ? () => facingAt(at()) : null;
  function lines(): AirLineIn[] {
    const out: AirLineIn[] = [];
    for (const q of guide.onScreen()) {
      if (q.tone === 'warden' && sealRoot?.userData.writes === q.text) continue;   // (task SM1, SB1-D1) the seal writes what it says on its own face (city/seal-place.ts)
      const who = q.who || (q.kind === 'label' ? 'town' : 'default');
      // (task P1-H2) a line with real choices: the choices are painted strokes by the speaker, under the line
      const choices = q.key === 'card' && q.choices > 0 ? choiceButtons().map(b => labelOf(b)) : undefined;
      // (task SW1) Zip's own lines know his face, as everyone else's know theirs
      if (who === 'Warden' && q.at) wardenSaid = q.at;   // (task SB1)
      const her = who === 'Mira' && !!miraHeadOf(); if (her) q.at = miraAt;   // (task SB1)
      const face = her ? miraFace() : who === 'Warden' && wardenBodyUp() ? wardenFace() : who === 'Zip' && !q.face.length && q.kind !== 'label' ? [zipFace()].filter((f): f is AirRect => !!f) : q.face;
      out.push({ key: q.key, who, text: q.text, tint: q.tone === 'warden' ? HUD_WORLD.tints.Warden : tint(who), at: q.at, face, len: q.len, voiced: true, thought: q.kind === 'thought' || (who === 'Zip' && ['lost', 'words'].includes((window as unknown as { __vlPlay?: { phase: string } }).__vlPlay?.phase ?? '') && !new URLSearchParams(location.search).has('aloud')) /* (task AF1: he has no voice: what he has to say stays in him; &aloud: as before) */, choices, style: q.kind === 'label' ? 'label' : 'line', facing: q.kind === 'label' ? null : facingOf(q.at) });
    }
    // a toast: said by Zip (his reaction), or cut where the thing shows it itself (data: HUD_WORLD.toasts); (task P1-H2b) not
    // lettered while his thought is up (the thought outranks it)
    const te = host.querySelector<HTMLElement>(':scope > .toast');
    if (te && !te.hidden && te.textContent && !out.some(q => q.key === 'thought')) { const how = HUD_WORLD.toasts.find(([re]) => re.test(te.textContent ?? ''))?.[1] ?? 'Zip'; toastSeen = te.textContent;
      if (how === 'Zip') out.push({ key: 'toast', who: 'Zip', text: te.textContent, tint: tint('Zip'), at: zipHead, face: [], len: 1 + te.textContent.length * .05, voiced: false, thought: true }); }
    // a sign read close up: its words lettered at the sign, in the world's face (not a card)
    const si = host.querySelector<HTMLElement>(':scope > .sign-insets');
    if (si && !si.hidden && !si.classList.contains('in-ring')) {   // (in Zip's ring it stays as it is: the stations are stage three)
      const rows = [...si.querySelectorAll('.sign-title, .sign-line > span')].map(e => (e.textContent ?? '').trim()).filter(Boolean);
      if (rows.length) out.push({ key: 'label-sign', who: '', text: rows.join('\n'), tint: '#f6e2b0', at: () => { const p = guide.overlay.anchor('sign-inset'); return p ? signAt.copy(p) : null; }, face: [], len: 2, voiced: false, style: 'label' }); }
    // the stars at a beat's end: bells, one per star, each with its reason (Zip letters them beside him; a tap still carries on)
    const rib = host.querySelector<HTMLElement>(':scope > .story-card.ribbon');
    if (rib && !rib.hidden) { const li = [...rib.querySelectorAll<HTMLElement>('.star-list li')];
      if (li.length) out.push({ key: 'stars', who: 'Zip', text: li.map(e => (e.textContent ?? '').replace(/^[★☆]\s*/, '')).join('\n'), lit: li.map(e => e.classList.contains('on')), tint: tint('Zip'), at: zipHead, face: [], len: 3, voiced: false, style: 'bells' }); }
    // the townsfolk's greeting (painted-life.ts): its own bubble, pinned as 'folk-bubble'
    const fb = host.querySelector<HTMLElement>(':scope > .speech:not(.bark)');
    if (fb && !fb.hidden && !air.read(fb.textContent ?? '')) { const who = fb.dataset.who ?? 'town'; out.push({ key: 'folk', who, text: fb.textContent ?? '', tint: tint(who), at: folkSays(fb.textContent ?? '') /* (task SB3) */, face: [], len: 1 + (fb.textContent ?? '').length * .055, voiced: true }); }
    // (one speaker at a time: the first who speaks keeps the floor, by the guide's own order: the open line, then lines in passing,
    // then a townsperson's greeting; the others are not lettered meanwhile)
    { const sp = out.filter(q => !q.thought && q.style !== 'label' && q.style !== 'bells'); for (const q of sp.slice(1)) if (q.who !== sp[0].who) out.splice(out.indexOf(q), 1); }
    // (the stars' bells have the floor while they ring: Zip's thoughts and toasts are not lettered over them)
    if (out.some(q => q.key === 'stars')) for (let i = out.length - 1; i >= 0; i--) if (out[i].key === 'thought' || out[i].key === 'toast') out.splice(i, 1);
    // (one thing to read at a time: the world's own labels wait while anyone speaks or thinks)
    return out.some(q => q.key !== 'label' && !q.key.startsWith('label-')) ? out.filter(q => !q.key.startsWith('label-')) : out;
  }
  // (task SB3, V1-38, V1-48) a townsperson's line is read for longer than their bubble is up, and with the bubble went the place they stood: the line dropped to the bottom of the picture,
  // by nobody. It keeps to the head of whoever said it, wherever they walk
  const folkHeads = new Map<string, { at: T.Vector3; head: T.Object3D | null }>();   // (task SB3)
  function folkSays(text: string): () => T.Vector3 | null {   // (task SB3)
    return () => { let F = folkHeads.get(text); const p = guide.overlay.anchor('folk-bubble'), up = !!p && host.querySelector(':scope > .speech:not(.bark):not([hidden])')?.textContent === text;
      if (up && p && F?.head && F.head.getWorldPosition(folkAt).distanceTo(p) > .9) F.head = null;   // (task SB3, R8: somebody else says the same line now)
      if (up && p && !F?.head) { if (!F) { folkHeads.set(text, F = { at: new T.Vector3(), head: null }); if (folkHeads.size > 8) folkHeads.delete(folkHeads.keys().next().value!); } F.at.copy(p); let bd = .6; for (const b of o.bystanders?.() ?? []) { const d = b.headTop.getWorldPosition(folkAt).distanceTo(F.at); if (d < bd) { bd = d; F.head = b.headTop; } } }
      return F ? folkAt.copy(F.head ? F.head.getWorldPosition(F.at) : F.at) : null; };
  }
  const signAt = new T.Vector3();
  const lostLog: { t: number; goal: string }[] = [];
  const kept = new Map<string, { q: AirLineIn; at: number }>(), keepKey = (k: string) => k === 'folk' || k.startsWith('label-');
  let toastSeen = '';
  const choiceButtons = () => [...host.querySelectorAll<HTMLButtonElement>(':scope > .story-card:not(.ribbon) .story-choices button:not(.advance)')];
  /** a choice's words (its key number is the keyboard's, not the world's) */
  const labelOf = (b: HTMLElement) => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() || (b.textContent ?? '').replace(/^\d/, '').trim();
  /** the one action on offer (not a word: a word offers itself), painted where its button stands; its button is the touch target */
  function actLine(): AirLineIn | null {
    const a = host.querySelector<HTMLButtonElement>(':scope > .context-act'); if (!a || a.hidden || a.disabled || guide.cardOpen) return null;
    const action = a.dataset.action ?? '', text = a.dataset.shown || a.dataset.label || ''; if (!text || action.startsWith('absorb.')) return null;
    return { key: 'act', who: 'Zip', text, tint: tint('Zip'), at: null, face: [], len: 1, voiced: false, thought: true, touch: true, pin: () => { const r = a.getBoundingClientRect(), h = host.getBoundingClientRect(); return r.width ? { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 } : null; } };
  }
  /** (task SB3, SB3-R1) the picture is the player's own: no title, lab or film over it, and the run is past its start (behind the title its phase is 'off') */
  const handedOver = () => !['title-first', 'title-up', 'vl-film', 'vl-lab', 'is-paused'].some(c => host.classList.contains(c)) && !host.querySelector('.title-screen') && (window as unknown as { __vlRun?: { phase?: string } }).__vlRun?.phase !== 'off';
  function tick(dt: number, speed: number) {
    clock += dt; still = speed > .2 ? 0 : still + dt;
    const st = o.stick(); if (st?.active && !stickKnown) { knowsStick(); /* (task SB3) */ host.classList.add('hw-stick-known'); }
    // (task SB3, CR3b-02) only the old story's waking ever started the walking hint, so the first level never showed the thumb: a player on a touch screen who
    // is free to walk and has not found the stick is shown it, once
    // (SB3-R1: the time ran out behind the title) not while the title, the lab or the film is up, nor before the run has handed him over
    if (!stickShown && !stickKnown && inputMode.touch) { freeFor = !handedOver() /* (task SB3) */ || host.classList.contains('cutscene') || guide.cardOpen || !!(window as unknown as { __vlFilm?: { playing?: boolean } }).__vlFilm?.playing || speed > .2 || (window as unknown as { __vlFirstAsk?: { beckoned: boolean } | null }).__vlFirstAsk?.beckoned === false /* (task FW1) after somebody has looked back at him */ ? 0 : freeFor + dt; if (freeFor > ((window as unknown as { __vlFirstAsk?: object | null }).__vlFirstAsk ? .1 : 2.5) /* (task FW1) */) { stickShown = true; guide.startControlHints(); } }
    // (labels are not talk: Zip's goal thought outranks the world's own labels, rule 3; task P1-H2)
    // (a loud callout or a lab cut-in has the floor too: Zip's goal thought waits under them)
    let L = lines();
    // (task P1-H2b) what the guide does not time (the world's own lettering, a sign's words, a townsperson's greeting) stays until it
    // has been read, and the next of its kind waits for it; a label gives way to anyone speaking, a greeting to the story's speech
    // (one put away under talk comes back once the talk is over, if it has not been read and is not KEEP_BACK s old)
    for (let i = 0; i < L.length; i++) { const q = L[i]; if (!keepKey(q.key)) continue; const old = kept.get(q.key);
      if (old && old.q.text !== q.text && air.owed(old.q.key, old.q.text)) L[i] = old.q;
      // (a greeting does not start over Zip's goal thought still being read)
      else if (q.key === 'folk' && !(old && old.q.text === q.text) && air.owed('goal')) { L.splice(i--, 1); }
      else kept.set(q.key, { q, at: clock }); }
    for (const [k, { q, at }] of kept) { if (L.some(x => x.key === k)) continue;
      const free = q.key === 'folk' ? !L.some(x => !x.thought && x.style !== 'label' && x.style !== 'bells') : !L.some(x => !x.key.startsWith('label-') && x.key !== 'act') && !guide.speaking('callout') && !guide.speaking('cutin');
      if (air.read(q.text) || clock - at > HUD_WORLD.keepBack) kept.delete(k); else if (free && (air.owed(q.key, q.text) || !air.drawn.some(d => d.key === k))) L.push(q); }
    // (task P1-H2b, one thing to read: the world's labels wait under a loud callout or a lab cut-in, and one label at a time)
    if (guide.speaking('callout') || guide.speaking('cutin')) L = L.filter(q => !q.key.startsWith('label-'));
    { const first = L.find(q => q.key.startsWith('label-')); if (first) L = L.filter(q => !q.key.startsWith('label-') || q === first); }
    const talking = L.some(q => !q.key.startsWith('label-') && q.key !== 'act') || guide.speaking('callout') || guide.speaking('cutin'); host.classList.toggle('hw-talking', talking || air.busy);
    host.classList.toggle('hw-choice', guide.onScreen().some(q => q.key === 'card' && q.choices > 0));
    // the goal: a new one is Zip's thought a moment later; standing still a while brings it back
    // Keep the objective in the guide. Only its thought yields to an equivalent, usable action.
    const al = actLine(), covered = !!al && guide.actionCoversGoal;
    const goal = covered ? '' : guide.goalText, key = goal.replace(/\d+/g, '#');
    if (key !== goalKey) {
      // A completed instruction must disappear even under speech or partway through its fade.
      goalLine = null; recall = false;
      air.dismiss('goal');
      goalKey = key; goalAt = goal ? clock : -1;
    }
    if (goalLine && clock > goalLine.until && !air.owed('goal')) goalLine = null;
    // (task P1-H2b) no headway toward the goal while its thought is away: it comes back, with the way's motes, once a spell
    { const b = guide.beaconAt, z = o.zip(), L0 = HUD_WORLD.lost;
      if (!b || !goal || guide.cardOpen) { lostRef = -1; lostT = 0; }
      else { const d = Math.hypot(z.x - b.x, z.z - b.z);
        if (lostRef < 0 || key !== lostKey) { lostRef = d; lostT = 0; lostUsed = false; lostKey = key; }
        if (d < lostRef - L0.headway) { lostRef = d; lostT = 0; lostUsed = false; }
        else if (!goalLine) lostT += dt;
        if (!lostUsed && lostT > L0.secs && !talking) { lostUsed = true; recall = true; lostLog.push({ t: +clock.toFixed(1), goal: thoughtFor(goal) }); o.showWay?.(); } } }
    // (nor between Zip's own queued thoughts: the goal waits until he has done thinking, or it flickers up for a moment between them)
    if (!goalLine && goal && !talking && !guide.cardOpen && (!guide.thinking || guide.waitingForPickup)) {
      const fresh = goalAt >= 0 && clock - goalAt > HUD_WORLD.goalDelay, idle = still > HUD_WORLD.stillSecs && clock - lastThought > HUD_WORLD.again;
      if (recall || ((fresh || idle) && !o.introducingWords?.())) { recall = false; goalAt = -1; lastThought = clock; goalLine = { text: thoughtFor(goal), until: clock + HUD_WORLD.thoughtSecs }; }
    }
    // (one thing to read at a time: while someone speaks, Zip's thought waits)
    if (goalLine && talking) goalLine.until += dt;
    if (goalLine && !talking) L = L.filter(q => !q.key.startsWith('label-'));
    if (goalLine && !talking) L.push({ key: 'goal', who: 'Zip', text: goalLine.text, tint: tint('Zip'), at: zipHead, face: [], len: goalLine.text.length * .05, voiced: false, thought: true });
    if (al) L.push(al);
    L = stood(L);   // (task SB1) each spoken line has its place from here on
    air.sync(L); air.tick(dt); tickCounts(dt);
    // the thumb's ghost: the first time each kind of thing is offered (the one button's action, a tutorial prompt)
    const act = host.querySelector<HTMLElement>('.context-act'), kind = act && act.dataset.label ? (act.dataset.action ?? '').split('.')[0] : '';
    if (!ghost && kind && !ghostSeen.has(kind) && guide.overlay.anchor('brackets')) { ghostSeen.add(kind); try { localStorage.setItem(HUD_WORLD.ghost.key, JSON.stringify([...ghostSeen])); } catch { /* private mode */ } ghost = { at: () => guide.overlay.anchor('brackets'), t: 0 }; }
    if (ghost && (ghost.t += dt) > HUD_WORLD.ghost.secs) ghost = null;
    // (placed every step, drawn or not: a test that steps the game without drawing touches what a player would see)
    if (host.clientWidth) { standDt += dt; measureStands(); air.arrange(avoid()); layButtons(); }   // (task SB1: standDt, measureStands)
    // (task HT1) the last thing in a step that looks through the lens as it was drawn: from here the game's camera has its own place again
    (window as unknown as { __vlPlay?: { lensBack?: () => void } }).__vlPlay?.lensBack?.();
  }
  // ── (task SB1; W10, W11, B12) where speech stands ──
  // A line is placed once, by its speaker in the picture it is said in, and keeps that place: it goes along softly only when the speaker has
  // moved further than SAY.slack, and steps aside (a glide, never a jump) only when something it may not cover has come under it. A cut takes it
  // to its speaker's place in the new shot, or ends it there if it has been read; nothing drying is carried over a cut. A speaker who is not in
  // the picture is heard from their side: the line stands at the edge nearest them. The lettering (kit/air-letters.ts) draws it where its `pin` says.
  const SAY = { slack: .045, rate: 8, moved: 1.0, turned: .28, movedPerS: 60, turnedPerS: 17 /* (task SB3: the same limits at 60 pictures a second) */, lens: 5, again: .9, againSoon: .35, waitRegion: .1, waitSign: 3, waitBody: 1.1 /* (task SB3) */, waitHead: .6, sideLow: .56, sideHigh: .3 /* (task SB3, part two: .72 lay at people's feet) */ };
  interface Stand { id: string; key: string; q: AirLineIn; w: number; h: number; x: number; y: number; tx: number; ty: number; ox: number; oy: number; placed: boolean; at: number; seenAt: number; seen: boolean; unseenFor: number; born: number; planned: number; bad: number; near: { x: number; y: number } | null; /** (task SB3) which side of its speaker it stands on, and how far its stroke runs out of the picture to one who is not in it */ side: number; bleed: number; wide?: number; /** seconds into a move too far to be followed (-1: none) */ hop: number; bodies: number }
  const HOP = .13;   // (task SB3)
  let drawnAt = performance.now();   // (task SB3)
  const stands = new Map<string, Stand>(), ended = new Set<string>(); let pinned: (Stand | null)[] = [], standDt = 0, sizeWas = '';
  const idOf = (q: AirLineIn) => q.key + '|' + q.text;
  const lensP = new T.Vector3(), lensQ = new T.Quaternion(), nowP = new T.Vector3(), nowQ = new T.Quaternion(), sayV = new T.Vector3(); let lensF = 0, lensKnown = false;
  /** the owner's lines, each with its place; a line that ended with its shot, and a label whose thing is out of the picture, are left out */
  function stood(L: AirLineIn[]): AirLineIn[] {
    pinned = []; const ids = new Set(L.map(idOf)); for (const id of ended) if (!ids.has(id)) ended.delete(id);
    for (const [id, S] of stands) if (!ids.has(id) && !air.drawn.some(d => d.key === S.key && d.text === S.q.text) /* (task SB3) */) stands.delete(id);
    const out: AirLineIn[] = [];
    for (const q of L) {
      if (q.touch || q.pin || q.choices?.length || q.style === 'bells') { const p = q.pin; out.push(p ? { ...q, pin: () => { pinned.push(null); return p(); } } : q); continue; }
      const id = idOf(q); if (ended.has(id)) continue;
      let S = stands.get(id);
      if (!S) { let near: Stand['near'] = null; for (const x of stands.values()) if (x.q.who === q.who && x.placed && q.style !== 'label') near = { x: x.x + x.w / 2, y: x.y + x.h / 2 };   // (their next line begins where the last one stood)
        S = { id, key: q.key, q, w: 0, h: 0, x: 0, y: 0, tx: 0, ty: 0, ox: 0, oy: 0, placed: false, at: 0, seenAt: -9, seen: true, unseenFor: 0, born: clock, planned: -9, bad: 0, near, side: 0, bleed: 0, hop: -1, bodies: 0 /* (task SB3) */ }; stands.set(id, S); }
      S.q = q; S.at = clock; if (q.style === 'label') { if (whereIs(q).seen) S.seenAt = clock; else if (clock - S.seenAt > .4) continue; }
      const own = S; if (S.wide === undefined) { const w = whereIs(q), scene = host.classList.contains('cutscene'), near = scene && host.clientHeight < 500 && !!w.face && w.face.y1 - w.face.y0 > host.clientHeight * .18; S.wide = q.who === 'Kid' && !scene && asking() ? .5 /* (task FW1, WORDS-3: in one row it reached over whoever stood beside them; in two it stands over the one who asks) */ : q.style !== 'label' && (near /* (MF2-R11: in a close shot on a phone a long row reached over somebody else) */ || (!scene && !w.seen)) ? .64 : scene && q.style !== 'label' ? beside(w.face) : 1; }   // (task SB3: a voice from outside the picture is lettered narrow, in the room at its edge)
      out.push({ ...q, wide: S.wide, pin: () => { pinned.push(own); return { x: own.x + own.w / 2, y: own.y + own.h / 2, side: own.side, bleed: own.bleed, dim: own.hop < 0 ? 1 : Math.abs(own.hop - HOP) / HOP }; } });   // (task SB3: side, bleed, dim)
    }
    return out;
  }
  /** (task SB3, SB3-R13) in a scene on a phone the Warden's long rows had room neither over his hood nor beside it, and lay across his chin: the share of the widest a line may be that still goes
   *  beside the speaker's face, on its roomier side; 1 where two rows go over the face */
  function beside(f: AirRect | null) {   // (task SB3)
    const W = host.clientWidth, H = host.clientHeight; if (!f || H >= 500 || f.y0 > H * .3) return 1;   // (task SB3)
    return Math.min(1, Math.max(.5, (Math.max(f.x0, W - f.x1) - 44) / Math.min(spec.maxWpx, W * spec.maxW)));   // (task SB3)
  }   // (task SB3)
  /** the lettering knows a line's size once it has laid it out: ask it for the new ones, then give them their first place */
  function measureStands() {
    const size = `${host.clientWidth}x${host.clientHeight}`, fresh = size !== sizeWas; sizeWas = size; if (!fresh && ![...stands.values()].some(S => !S.w)) return;
    pinned = []; const av = avoid(); air.arrange(av); const d = air.drawn; pinned.forEach((S, i) => { if (S && d[i]) { S.w = d[i].box.x1 - d[i].box.x0; S.h = d[i].box.y1 - d[i].box.y0; if (fresh) S.placed = false; } });
    for (const S of stands.values()) if (S.w && !S.placed) plan(S, ground(S, av), true);
  }
  /** a speaker in the picture: their point (px), their face, whether they are seen at all; unseen: the point of the frame nearest them */
  /** (task SB3, V1-48, V2-20, V3-14) how high the head of somebody out of the picture would stand in it: as high as the lens looks straight ahead, never at anybody's feet nor in the corner */
  const eyeV = new T.Vector3(); function eyeLine() { o.camera.getWorldDirection(eyeV); eyeV.y = 0; const c = eyeV.lengthSq() > 1e-4 ? proj(eyeV.normalize().multiplyScalar(6).add(o.camera.position).setY(o.camera.position.y + .1)) : null, H = host.clientHeight; return Math.min(H * SAY.sideLow, Math.max(H * SAY.sideHigh, c?.ok ? c.y : H * .45)); }   // (task SB3)
  /** (task FW1) the first minute's scene is on */
  const asking = () => !!(window as unknown as { __vlFirstAsk?: { tells: boolean } | null }).__vlFirstAsk?.tells;   // (task FW1)
  function whereIs(q: AirLineIn) {
    const W = host.clientWidth, H = host.clientHeight, p = q.at?.() ?? null; if (!p) return { x: W / 2, y: H * .86, face: null as AirRect | null, seen: false };
    sayV.copy(p).applyMatrix4(o.camera.matrixWorldInverse); const behind = sayV.z > -.05, side = Math.sign(sayV.x) || 1;
    if (behind) return { x: side > 0 ? W : 0, y: q.who === 'Warden' && host.classList.contains('cutscene') ? H * .3 : eyeLine() /* (task SB3, SB3-R4: he is as tall as a house, and is heard from above) */, face: null, seen: false };
    const s = proj(p), f = q.face.find(b => b.x1 > 0 && b.x0 < W && b.y1 > 0 && b.y0 < H) ?? null, m = 4;
    // (a close shot can cut off the crown while the face is in the picture)
    const seen = (s.x > -m && s.x < W + m && s.y > -m && s.y < H + m) || (!!f && (f.x0 + f.x1) / 2 > 0 && (f.x0 + f.x1) / 2 < W && (f.y0 + f.y1) / 2 > 0 && (f.y0 + f.y1) / 2 < H);
    return { x: Math.min(W, Math.max(0, s.x)), y: seen ? Math.min(H, Math.max(0, s.y)) : Math.min(H * SAY.sideLow, Math.max(0, s.y)) /* (task SB3) */, face: seen ? f : null, seen };
  }
  const shownIn = (x: T.Object3D | null) => { for (; x; x = x.parent) if (!x.visible) return false; return true; };
  interface Ground { hard: (AirRect & { wait: number })[]; soft: AirRect[]; people: AirRect[]; /** (task SB3) how many of `people` are somebody's body */ bodies: number }
  const meetR = (a: AirRect, b: AirRect) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  /** what a line may not stand on, and how long it bears each before it steps aside */
  const sealAt = new T.Vector3();
  function ground(S: Stand, av: AirRect[]): Ground {
    const hard: Ground['hard'] = [], soft: AirRect[] = [], bodiesUnder: AirRect[] = [], W = host.clientWidth, H = host.clientHeight, pad = (r: AirRect, k: number, wait: number, up = 0) => hard.push({ x0: r.x0 - k, y0: r.y0 - k - up, x1: r.x1 + k, y1: r.y1 + k, wait });
    const exact = av.some(r => r.ease), all = (r: AirRect) => r.x0 <= 0 && r.x1 >= W;   // (the whole upper part of the picture kept free is a rough rule: where the letters themselves are known, it only leans)
    for (const r of av) if (r.soft || (exact && all(r))) soft.push(r); else { pad(r, r.ease ? 4 : 5, r.ease || r.stay ? SAY.waitRegion : SAY.waitHead);
      // (and nobody else's body: a line lying across someone reads as theirs)
      if (r.movingFace && !r.ease && !r.stay && !S.q.face.some(f => meetR(f, r) > 0)) { const w = r.x1 - r.x0, h = r.y1 - r.y0; if (h < H * .4) bodiesUnder.push({ x0: r.x0 - w * .45, y0: r.y0 - h * .4, x1: r.x1 + w * .45, y1: r.y1 + h * 2.6 }); } }
    for (const r of S.q.face) pad(r, Math.max(6, H * .014), .2);
    // (task SB3, MR1-D1, N09) nor over the speaker's own body, where there is room beside or above it
    for (const r of S.q.face) { const w = r.x1 - r.x0, h = r.y1 - r.y0; if (h < H * .22) bodiesUnder.push({ x0: r.x0 - w * .5, y0: r.y1, x1: r.x1 + w * .5, y1: Math.min(H, r.y1 + h * 4.6) }); }
    if (S.q.who !== 'Warden') for (const r of wardenFace()) pad(r, 4, SAY.waitHead);
    for (const x of stands.values()) if (x !== S && x.placed && (x.at === clock || air.drawn.some(d => d.key === x.key && d.text === x.q.text && d.alpha > .06)) /* (task SB3, SB3-R6, WL1-R16: one still drying is ground too, whosever place it had) */) pad({ x0: x.tx, y0: x.ty, x1: x.tx + x.w, y1: x.ty + x.h }, 6, .3);
    for (const d of air.drawn) if (d.key === 'act' || d.key === 'card' || d.key === 'stars') pad(d.box, 6, .1);
    const G = window as unknown as { __vlPlay?: { inward?: { open?: boolean; laid?: () => { locks: AirRect[] } } } };
    // the locks by the water float up out of the way of his words: the air over them is theirs too (PS1: a wanted lock was hidden by a line)
    if (G.__vlPlay?.inward?.open) for (const r of G.__vlPlay.inward.laid?.().locks ?? []) pad({ x0: (r.x0 + .5) * W, x1: (r.x1 + .5) * W, y0: (.5 - r.y1) * H, y1: (.5 - r.y0) * H }, 10, .05, H * .05);
    // the word on the seal's face is what the player is reading there: nobody's line lies over it
    const sd = sealRoot?.children[0]; if (sd) { sd.getWorldPosition(sealAt); if (sealAt.distanceTo(o.camera.position) < 16) { const c = proj(sealAt), e = proj(sealAt.addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), 1.5)), r = Math.abs(e.x - c.x); if (c.ok && e.ok) pad({ x0: c.x - r, x1: c.x + r, y0: c.y - r * .62, y1: c.y + r * .45 }, 4, .1);
      // (task SB3, AV5 C: the sleeper's line was laid on the lower rim and pushed along twice as the disc grew) no line begins on the rim below its writing; one already read there may stay
      if (c.ok && e.ok && r < H * .42) pad({ x0: c.x - r * .8, x1: c.x + r * .8, y0: c.y + r * .45, y1: c.y + r * 1.02 }, 0, SAY.waitSign);
      // (SB3-R10) nor on its top, above the writing
      if (c.ok && e.ok && r < H * .42) pad({ x0: c.x - r * .8, x1: c.x + r * .8, y0: c.y - r * 1.02, y1: c.y - r * .62 }, 0, SAY.waitSign); /* (task SB3) */ } }
    // nor over a sign that can be read from here (GI1-D4: the bell sign)
    for (const f of signFaces) { if (!shownIn(f)) continue; const gp = (f.geometry as T.PlaneGeometry).parameters, c: { x: number; y: number }[] = []; f.getWorldPosition(sealAt); if (sealAt.distanceTo(o.camera.position) > 14) continue;
      if (sayV.subVectors(o.camera.position, sealAt).dot(camRight.set(0, 0, 1).transformDirection(f.matrixWorld)) <= 0) continue;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = proj(f.localToWorld(sealAt.set(i * gp.width / 2, j * gp.height / 2, 0))); if (p.ok) c.push(p); } if (c.length < 4) continue;
      const r = { x0: Math.min(...c.map(p => p.x)), x1: Math.max(...c.map(p => p.x)), y0: Math.min(...c.map(p => p.y)), y1: Math.max(...c.map(p => p.y)) }; if (r.x1 - r.x0 > H * .14 && r.x1 > 0 && r.x0 < W && r.y1 > 0 && r.y0 < H) pad(r, 6, SAY.waitSign /* (task SB3, W11: a line already being read is not sent off by a sign the lens drifts over) */); }
    const say = sayGround.box; if (say) pad(say, 4, .25);   // (task SB3, SB3-R6, WL1-R15: the game never told where that line stands, so nothing had kept off it)
    if (!host.classList.contains('cutscene')) { const [tw, th] = spec.keepOff.topRight; pad({ x0: W - tw, y0: 0, x1: W, y1: th }, 0, 9); const [bw, bh] = spec.keepOff.bottomLeft; soft.push({ x0: 0, y0: H - bh, x1: bw, y1: H });
      if (S.q.who === 'Zip') soft.push({ x0: W * .38, y0: H * .34, x1: W * .62, y1: H * .6 }); }   // (the way ahead of him, where the player looks)
    // (task SB3) the words that glow on things are read too: a line leans off them
    for (const [m, u] of wordsUp) { if (performance.now() - u.at > 2000 || !m.parent) { wordsUp.delete(m); continue; } if (u.shown < .3 || m.position.distanceTo(o.camera.position) > 13) continue;
      const gp = ((m as T.Mesh).geometry as T.PlaneGeometry).parameters, c = proj(m.position), e = proj(sealAt.copy(m.position).addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), (gp?.width ?? .8) * m.scale.x / 2)); if (!c.ok || !e.ok) continue;
      const w = Math.abs(e.x - c.x), h = w * (gp ? gp.height / gp.width : .3); soft.push({ x0: c.x - w, x1: c.x + w, y0: c.y - h, y1: c.y + h }); }
    const bodies = bodiesUnder.length; for (const r of madeNow()) (r.y1 - r.y0 < H * .5 ? bodiesUnder : soft).push(r, r /* (V3-17: twice, or his line lay across the cloud he had just made) */);   // (task SB3, WK1-R20: what he has just made is what the player looks at)
    for (const f of fanWords()) bodiesUnder.push(f.r);   // (task SB3, MI1-D6)
    // (task SB3, V4-23) nor over the few things of the place that the talk itself is about (data): they hide one another
    for (const r of clearOf()) pad(r, 4, SAY.waitSign);   // (task SB3)
    { const b = herBox(); if (b) pad(b, 4, .3); }   // (task SB3: nor over her writing)
    return { hard, soft, people: bodiesUnder, bodies /* (task SB3) */ };
  }
  /** (task SB3, V4-23) the few things of the place that the talk is about, as boxes on the screen (data: HUD_WORLD.keepClear) */
  function clearOf(): AirRect[] { return HUD_WORLD.keepClear.flatMap(k => { sealAt.set(...k.at); if (sealAt.distanceTo(o.camera.position) > 16) return []; const c = proj(sealAt), e = proj(sealAt.addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), 1)); if (!c.ok || !e.ok) return []; const m = Math.abs(e.x - c.x); return [{ x0: c.x - m * k.half[0], x1: c.x + m * k.half[0], y0: c.y - m * k.half[1], y1: c.y + m * k.half[1] }]; }); }   // (task SB3)
  // (task SB3, MI1-D6) the words he could say, lit over him while his line is open (city/play.ts, his ribbon): where each is lettered on the screen, over its bead
  let fanRoot: T.Object3D | null = null; const fanV = new T.Vector3(), fanUp = new WeakMap<T.Object3D, number>();
  type Hers = { box?: AirRect | null; reads?: boolean }; const hers = (): Hers | undefined => (window as unknown as { __vlMira?: Hers }).__vlMira;
  /** (task SB3, MI1-D6, R10) where Mira's own writing hangs in the picture (city/mira-welcome.ts; not one of the lines here, so nothing had kept off it) */
  const herBox = (): AirRect | null => { const b = hers()?.box; if (!b) return null; const r = host.getBoundingClientRect(); return { x0: b.x0 - r.left - 6, x1: b.x1 - r.left + 6, y0: b.y0 - r.top - 6, y1: b.y1 - r.top + 6 }; };
  sayGround.hush = () => !!hers()?.reads;
  /** the words he could say, just before the picture is drawn: one lies under its bead while a line stands where it is lettered; one that would still touch her writing, and all of them
   *  while her page is read, are put out for this picture (the play lights them again each frame; put out they take no tap. Moved behind the lens they were still drawn: the world's places are read before this) */
  function tendFan() {
    const F = fanWords(); if (!F.length) return; const her = herBox(), all = !!hers()?.reads, L = air.drawn.filter(d => d.kind !== 'label' && d.alpha > .03).map(d => d.paint); if (sayGround.box) L.push(sayGround.box); if (her) L.push(her);
    const away = (m: T.Object3D) => { m.visible = false; };   // (task SB3, R2)
    for (const { r, label, m } of F) { if (all) { away(m); continue; }
      let at = r; if (label) { const up = fanUp.get(label)!, under = L.some(d => meetR(d, r) > 0), c = proj(m.position), to = under ? -up : up; label.position.y += (to - label.position.y) * .25; const cy = (r.y0 + r.y1) / 2; if (under && c.ok) at = { ...r, y0: r.y0 + (c.y - cy), y1: r.y1 + (c.y - cy) * 2 }; }
      if (her && meetR(her, at) > 0) away(m); }
  }
  function fanWords(): { r: AirRect; label: T.Object3D | null; m: T.Object3D }[] {
    const keys = (window as unknown as { __vlPlay?: { fan?: string[] } }).__vlPlay?.fan; if (!keys?.length) return [];
    if (!fanRoot?.parent) fanRoot = o.scene.getObjectByName('fan-' + keys[0])?.parent ?? null; if (!fanRoot) return [];
    const fan = fanRoot.children.filter(x => x.name.startsWith('fan-')), out: { r: AirRect; label: T.Object3D | null; m: T.Object3D }[] = []; if (!fan.some(x => x.visible)) return out;   // (all put away: hushed. One alone out of sight has a line over it, and wants its place back)
    for (const m of fan) { const label = m.name.startsWith('fan-w:') ? m.children.find(x => x.userData.ofLight) /* (task SB3, R2) */ ?? null : null, q = (label ?? m) as T.Mesh, gp = (q.geometry as T.PlaneGeometry | undefined)?.parameters; if (!gp?.width) continue;
      if (label && !fanUp.has(label)) fanUp.set(label, label.position.y);
      const k = m.scale.x /* (task SB3: larger on a phone) */, y = (label ? fanUp.get(label)! : 0) * k, c = proj(fanV.set(0, y, 0).applyQuaternion(o.camera.quaternion).add(m.position)), pad = q.userData.ofLight ? gp.height * .223 : 0 /* (the soft dark round its letters) */, e = proj(fanV.set((gp.width / 2 - pad) * k, y + gp.height * k * (q.userData.ofLight ? .22 : .5), 0).applyQuaternion(o.camera.quaternion).add(m.position)); if (!c.ok || !e.ok) continue;
      const w = Math.abs(e.x - c.x), h = Math.abs(e.y - c.y); out.push({ r: { x0: c.x - w, x1: c.x + w, y0: c.y - h, y1: c.y + h }, label, m }); }
    return out;
  }
  // (task SB3, WK1-R20) the things he has made in the last few seconds, as boxes on the screen
  const madeAt = new WeakMap<object, number>(), madeV = new T.Vector3(), madeBox = new WeakMap<object, { at: number; b: T.Box3 }>();
  function madeNow(all = false /* (task SB3: also what has stood a while) */): AirRect[] {
    const W = host.clientWidth, H = host.clientHeight, out: AirRect[] = [], bs = (window as unknown as { __vlPlay?: { world?: { bodies: { obj: T.Object3D; radius: number; height?: number }[] } } }).__vlPlay?.world?.bodies ?? [];
    for (const b of bs) { let at = madeAt.get(b); if (at === undefined) madeAt.set(b, at = clock); if (!all && clock - at > 9 || !b.obj.visible) continue;
      let B = madeBox.get(b); if (!B) madeBox.set(b, B = { at: -9, b: new T.Box3() }); if (clock - B.at > .4) { B.at = clock; B.b.setFromObject(b.obj); } if (B.b.isEmpty()) continue;   // (as large as it is drawn: a word's letters go round it, wider than its body)
      const r = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; let ok = true; for (let i = 0; i < 8 && ok; i++) { const q = proj(madeV.set(i & 1 ? B.b.max.x : B.b.min.x, i & 2 ? B.b.max.y : B.b.min.y, i & 4 ? B.b.max.z : B.b.min.z)); ok = q.ok; r.x0 = Math.min(r.x0, q.x); r.x1 = Math.max(r.x1, q.x); r.y0 = Math.min(r.y0, q.y); r.y1 = Math.max(r.y1, q.y); }
      if (ok && r.x1 > 0 && r.x0 < W && r.y1 > 0 && r.y0 < H && r.x1 - r.x0 > 8) out.push(r); }
    return out;
  }
  /** (task SB3) the seal's face and what it writes over it, up and to its right, null: not near */
  function sealWrites(): AirRect | null { const sd = sealRoot?.children[0]; if (!sd) return null; sd.getWorldPosition(sealAt); if (sealAt.distanceTo(o.camera.position) > 30) return null; const c = proj(sealAt), e = proj(sealAt.addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), 1.5)), r = Math.abs(e.x - c.x); return c.ok && e.ok ? { x0: c.x - r, x1: c.x + r * 2.2, y0: c.y - r * 1.45, y1: c.y + r * .9 } : null; }   // (task SB3)
  /** (task SB3, V4-29, V5-04, V5-06) what the words he may say keep off: heads, what is being said, and the things the talk is about */
  sayGround.crowd = () => { const out: AirRect[] = avoid(true).filter(r => !(r.x0 <= 0 && r.x1 >= host.clientWidth) && !r.soft); for (const d of air.drawn) if (d.alpha > .05) out.push(d.paint); for (const r of clearOf()) out.push(r, r, r); const b = herBox(); if (b) out.push(b, b, b);
    // (task SB3) nor over what the seal says on its face
    { const q = sealWrites(); if (q) out.push(q, q, q, q, q, q, q, q); }
    return out; };   // (task SB3)
  /** (task SB3) what the player's own line keeps off when it opens (kit/say-line.ts): people, what is being said, what has just been made */
  sayGround.made = () => madeNow(true);   // (task SB3)
  sayGround.rects = () => { const H = host.clientHeight, out: AirRect[] = madeNow();
    for (const r of avoid(true)) { if (r.x0 <= 0 && r.x1 >= host.clientWidth) continue; const w = r.x1 - r.x0, h = r.y1 - r.y0; out.push(r); if (r.movingFace && !r.ease && !r.stay && !r.soft && h < H * .3) out.push({ x0: r.x0, x1: r.x1, y0: r.y1, y1: r.y1 + h * 4 }); }
    for (const d of air.drawn) if (d.alpha > .05) out.push(d.paint);
    { const q = (window as unknown as { __vlFirstAsk?: { kid?: T.Vector3 | null } | null }).__vlFirstAsk?.kid; if (q) { const hi = proj(sealAt.set(q.x, q.y + 1.35, q.z)), lo = proj(sealAt.set(q.x, q.y + .1, q.z)); if (hi.ok && lo.ok) { const h = lo.y - hi.y, b = { x0: hi.x - h * .24, x1: hi.x + h * .24, y0: hi.y, y1: lo.y }; out.push(b, b, b); const air0 = proj(sealAt.set(q.x, q.y + 2.3, q.z)), a = { x0: b.x0, x1: b.x1, y0: air0.ok ? air0.y : hi.y - h, y1: hi.y }; out.push(a, a, a); /* (WORDS-4: the air over them is where their own line stands) */ } } }   // (task FW1) nor over the one who has asked
    // (MI1-D6) the words he could say, each with its bead; and before they are lit, the row they are about to stand in over him
    { const q = sealWrites(); if (q) out.push(q, q); }   // (task SB3)
    { const b = herBox(); if (b) out.push(b); } /* (task FW1, W1226-FW1-01: it does not run from the words to take: they keep off it, city/play-guesses.ts) */
    if (!sayGround.under /* (task FW1) */ && (window as unknown as { __vlPlay?: { fan?: string[] } }).__vlPlay?.fan) { const z = o.zip(), lo = proj(fanV.set(z.x, z.y + 1.9, z.z)), hi = proj(fanV.set(z.x, z.y + 2.45, z.z)); if (lo.ok && hi.ok) { const h = lo.y - hi.y; out.push({ x0: lo.x - h * 4.5, x1: lo.x + h * 4.5, y0: hi.y, y1: lo.y }); } }
    return out; };
  /** (task SB3, SB3-D2, CM2-R20) a word that glows on a thing goes out while a painted line lies over it, or dries over it, and comes back after */
  function dimWords() {
    const L = air.drawn.filter(d => d.kind !== 'label' && d.alpha > .03).map(d => d.paint); if (sayGround.box) L.push(sayGround.box);
    for (const [m, u] of wordsUp) { u.under = false; if (!L.length || !m.parent || m.position.distanceTo(o.camera.position) > 26) continue;
      const gp = ((m as T.Mesh).geometry as T.PlaneGeometry).parameters, c = proj(m.position), e = proj(sealAt.copy(m.position).addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), (gp?.width ?? .8) * m.scale.x / 2)); if (!c.ok || !e.ok) continue;
      const w = Math.abs(e.x - c.x), h = w * (gp ? gp.height / gp.width : .3), r = { x0: c.x - w * .9, x1: c.x + w * .9, y0: c.y - h * .8, y1: c.y + h * .8 }; u.under = L.some(d => meetR(d, r) > 0); }
  }
  /** (task SB3, V1-38) only the empty margin round a thing is touched, by a few px: dear, but far better than a line at the other end of the picture from its speaker */
  const graze = (x: number, y: number, S: Stand, r: AirRect) => Math.min(1, Math.max(.24, Math.min(Math.min(x + S.w, r.x1) - Math.max(x, r.x0), Math.min(y + S.h, r.y1) - Math.max(y, r.y0)) / 24));   // (task SB3, V1-38: by how much: a brush's edge over a mark's air is not a line across it)
  const meet = (x: number, y: number, S: Stand, r: AirRect) => Math.max(0, Math.min(x + S.w, r.x1) - Math.max(x, r.x0)) * Math.max(0, Math.min(y + S.h, r.y1) - Math.max(y, r.y0));
  /** the picture's own margins: a line never touches the frame, nor the film's bars */
  function margins(S: Stand) { const W = host.clientWidth, H = host.clientHeight, bar = host.classList.contains('cutscene') ? H * .075 : 0, mx = Math.max(12, W * .02), my = bar + Math.max(8, H * .025); return { x0: mx, x1: Math.max(mx, W - mx - S.w), y0: my, y1: Math.max(my, H - my - S.h) }; }
  /** the best place for a line in this picture: near its speaker, clear of the ground, on the side they face away from, near where it stood */
  function plan(S: Stand, G: Ground, snap: boolean) {
    const H = host.clientHeight, at = whereIs(S.q), M = margins(S), low = at.y /* (task SB3) */, F = at.face ?? { x0: at.x, x1: at.x, y0: at.y, y1: at.y }, u = 1 / H, label = S.q.style === 'label';
    const facing = at.seen ? S.q.facing?.() ?? 0 : 0, front = Math.abs(facing) > .3 ? Math.sign(facing) : 0, close = !!at.face && at.face.y1 - at.face.y0 > H * .18, was = !snap ? { x: S.x + S.w / 2, y: S.y + S.h / 2 } : S.near;
    const zf = S.q.who !== 'Zip' && !label ? zipFace() : null;   // (task SB3)
    const lost = !label && !!was && at.seen && Math.hypot(Math.max(F.x0 - was.x, was.x - F.x1, 0), Math.max(F.y0 - was.y, was.y - F.y1, 0)) * u > .24;   // (task SB3, V1-48: where the last one stood holds nothing that is no longer by its speaker)
    const cost = (x: number, y: number) => {
      const cx = x + S.w / 2, cy = y + S.h / 2, dx = Math.max(F.x0 - (x + S.w), x - F.x1, 0), dy = Math.max(F.y0 - (y + S.h), y - F.y1, 0), d = Math.hypot(dx, dy) * u; let c = 0;
      // (in a close shot, under the chin lies across what the hands do: beside the face first)
      if (at.seen) { c += Math.abs(d - .035) * (label ? 4 : 6) /* (task SB3) */ + Math.max(0, d - .22) * 9 + Math.abs(cx - (F.x0 + F.x1) / 2) * u * .35;
        // (task SB3, V2-20, V3-16) a line under the chin is by nobody's mouth: the lower, the less it is theirs
        if (y > F.y1) c += label ? .4 : close ? .9 : 1.1 + (y - F.y1) * u * 4; else if (close && cy < (F.y0 + F.y1) / 2) c += .15;
        // (task SB3, PL1-R11) not so near the frame that it seems to run out of it, where there is room over them or on their other side
        const lean = host.clientWidth * .045 + 8; if (!label && S.w < host.clientWidth * .6) c += (x < lean || x + S.w > host.clientWidth - lean ? .3 : 0) + (y > F.y1 + H * .04 ? .15 : 0);
        const side = cx - at.x > S.w * .3 ? 1 : cx - at.x < -S.w * .3 ? -1 : 0; if (front) c += side === front ? (close ? .05 : .45) * Math.abs(facing) : side === 0 ? .12 : 0; }
      else c += Math.abs(at.x < host.clientWidth / 2 ? x : x + S.w - host.clientWidth) * u * (at.x > 2 && at.x < host.clientWidth - 2 ? 0 : 5) + (at.x > 2 && at.x < host.clientWidth - 2 ? d * 6 : 0) + Math.abs(cy - low) * u * 2.4 + Math.max(0, Math.abs(cy - low) * u - .22) * 6 /* (task SB3, V2-19: it went up into the corner) */;
      if (was && !lost) c += Math.hypot(cx - was.x, cy - was.y) * u * (label ? 1 : snap ? .7 : 1.7);   // (one being read goes no further than it must)
      for (const r of G.hard) { const a = meet(x, y, S, r) * u * u; if (a > 0) c += 3 * graze(x, y, S, r) + a * 90; }   // (task SB3, V1-38)
      for (const r of G.people) { const a = meet(x, y, S, r) * u * u; if (a > 0) c += .15 + a * 22; }
      // (task SB3, MF2-R11) nor over Zip's head, when it is somebody else who speaks
      if (zf && at.seen && x < zf.x1 + 8 && x + S.w > zf.x0 - 8 && y + S.h < zf.y1 && zf.y0 - y - S.h < H * .4) c += .5;
      // (task SB3, SB3-R9) from outside the picture: not against somebody who is in it, nor just over their head, or it reads as theirs
      if (!at.seen && !label) G.people.forEach((r, i) => { if (i < G.bodies && x < r.x1 + 10 && x + S.w > r.x0 - 10 && y < r.y1 && y + S.h > r.y0 - H * .12) c += .7; });
      // (task FW1) the child's asking stood over the baker beside them, and read as hers: a line is nearer its speaker's head than anybody else's
      if (at.seen && !label && (window as unknown as { __vlFirstAsk?: { over: boolean } | null }).__vlFirstAsk?.over === false) G.people.forEach((r, i) => { const m = (r.x0 + r.x1) / 2, own = Math.abs(cx - (F.x0 + F.x1) / 2); if (i < G.bodies && !(zf && zf.x1 > r.x0 && zf.x0 < r.x1) && (at.x < r.x0 || at.x > r.x1) && r.y0 > y && m > x && m < x + S.w && Math.abs(cx - m) < own + 12) c += .6; if (zf && i === 0 && (cx - (zf.x0 + zf.x1) / 2) * (at.x - (zf.x0 + zf.x1) / 2) < 0) c += .8; });   // (task FW1)
      const judged = at.seen && S.q.who === 'Kid' && asking() ? madeNow() : null; if (judged) c += Math.abs(cx - (F.x0 + F.x1) / 2) * u * (judged.length ? .8 : 3) + (y > (judged.length ? F.y1 : F.y0) ? 4 : 0) /* (AP1-01: with what they judge right over them, beside their head) */;   // (task FW1, WORDS-3) theirs alone: over their own head, never across the one who asks
      if (judged) for (const r of judged) if (meet(x, y, S, r) > S.w * S.h * .05) c += 4;   // (task FW1, P7) nor across what they are judging
      for (const r of G.soft) c += meet(x, y, S, r) * u * u * 9;
      return c; };
    let bx = M.x0, by = M.y0, best = 1e9; const nx = 30, ny = 20, sx = (M.x1 - M.x0) / nx, sy = (M.y1 - M.y0) / ny, go = (x: number, y: number) => { if (x < M.x0 - .01 || x > M.x1 + .01 || y < M.y0 - .01 || y > M.y1 + .01) return; const c = cost(x, y); if (c < best) { best = c; bx = x; by = y; } };
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) go(M.x0 + sx * i, M.y0 + sy * j);
    // (task SB3, V1-38) and just beside each thing it may not cover: the free strip between Zip's head and his open line is thinner than a step of the grid, and the line went to the top of the picture
    for (const r of G.hard) { for (const y of [r.y0 - S.h - 1, r.y1 + 1]) for (let i = 0; i <= nx; i++) go(M.x0 + sx * i, y); for (const x of [r.x0 - S.w - 1, r.x1 + 1]) for (let j = 0; j <= ny; j++) go(x, M.y0 + sy * j); }   // (task SB3)
    const gx = bx, gy = by; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) go(gx + sx * i / 4, gy + sy * j / 4);
    S.tx = bx; S.ty = by; S.ox = bx - at.x; S.oy = by - at.y; S.seen = at.seen; S.unseenFor = 0; S.bad = 0; S.planned = clock; S.placed = true; if (snap) { S.x = bx; S.y = by; S.hop = -1 /* (task SB3) */; }
    // (task SB3; TS3-D4, D1222-49) the brush comes from whoever speaks: from their side of the line, and for one behind the lens or beyond the frame, in
    // from outside the picture, so a line at its edge is seen to come from somebody out there
    const W = host.clientWidth, edge = at.seen || label ? 0 : at.x <= 2 ? 1 : at.x >= W - 2 ? -1 : 0, room = edge > 0 ? bx : W - bx - S.w;
    S.bleed = 0; /* (task SB3, V2-19, V3-15, V4-21: paint run out over the edge read as a line cut off by the frame: the whole stroke is in the picture, and the brush still comes from their side) */
    // (task SB3, SB3-R3) the paint that runs out to the edge covers no sign or anything else being read there
    if (S.bleed) for (const r of G.hard) { if (r.y1 <= by || r.y0 >= by + S.h) continue; const gap = edge > 0 ? (r.x0 < bx ? bx - Math.min(bx, r.x1) : 1e9) : (r.x1 > bx + S.w ? Math.max(bx + S.w, r.x0) - bx - S.w : 1e9); if (gap < S.bleed) S.bleed = gap < S.h * .25 ? 0 : gap - 3; }
    if (edge && room < W * .1) S.side = edge; /* (task SB3) */ else if (snap) { const off = bx + S.w / 2 - at.x; S.side = off < -S.w * .2 ? -1 : 1; }
  }
  /** every line's place in the picture about to be drawn */
  function stand(av: AirRect[]) {
    const dt = standDt; standDt = 0; o.camera.matrixWorld.decompose(nowP, nowQ, sayV); const fov = (o.camera as T.PerspectiveCamera).fov ?? 0;
    // (task SB3, CR3b-06: a quick swipe on a slow phone passed for a film cut) while the player holds the lens a cut is told by its speed, over the real time
    // since the last picture; in a scene nobody swipes, and a jump between two pictures is a cut however long they took
    const real = performance.now(), gap = host.classList.contains('cutscene') ? 0 : Math.max(dt, (real - drawnAt) / 1000); drawnAt = real;
    const cut = lensKnown && (nowP.distanceTo(lensP) > Math.max(SAY.moved, gap * SAY.movedPerS) || nowQ.angleTo(lensQ) > Math.max(SAY.turned, gap * SAY.turnedPerS) || Math.abs(fov - lensF) > SAY.lens); lensP.copy(nowP); lensQ.copy(nowQ); lensF = fov; lensKnown = true;
    if (!stands.size) return;
    if (cut) {
      const up = air.paintState(), owned = new Set(up.filter(p => !p.leaving).map(p => p.key));
      for (const p of up) { const S = stands.get(p.key + '|' + p.text); if (!S || S.q.style === 'label') continue;
        if (p.leaving) { if (!owned.has(p.key)) air.dismiss(p.key); continue; }   // (nothing drying is carried into the next picture)
        const left = Math.max(p.voice - p.age, p.need - p.fullFor); if (p.age > .3 && (!p.owed || (p.full && left <= (spec.read?.shot ?? 0)))) { ended.add(S.id); air.dismiss(p.key); stands.delete(S.id); } }
    }
    const M0 = Math.max(24, host.clientWidth * SAY.slack), k = 1 - Math.exp(-dt * SAY.rate);
    for (const S of stands.values()) {
      if (!S.w || S.at !== clock) continue;   // (one on its way out dries where it was read)
      const G = ground(S, av), at = whereIs(S.q);
      if (!S.placed || cut || clock - S.born < .1) { if (cut) S.near = null; plan(S, G, true); continue; }
      // (task SB3, AV5 C: a passer's line stayed at the edge long after they had gone) a speaker who has left the picture takes their line along once it is read
      if (S.seen && !at.seen && S.q.style !== 'label' && S.unseenFor > .9) { const p = air.paintState().find(x => x.key === S.key && x.text === S.q.text && !x.leaving); if (p && p.full && Math.max(p.voice - p.age, p.need - p.fullFor) <= .4) { ended.add(S.id); air.dismiss(S.key); continue; } }
      // the speaker walks out of the picture, or into it
      S.unseenFor = at.seen !== S.seen ? S.unseenFor + dt : 0; if (S.unseenFor > .3 && S.q.style !== 'label' && (at.seen || clock - S.born < 2))   // (once it has been read, a speaker who leaves the picture leaves it where it is)
        plan(S, G, false);
      if (S.seen && at.seen) { const M = margins(S), wx = Math.min(M.x1, Math.max(M.x0, at.x + S.ox)), wy = Math.min(M.y1, Math.max(M.y0, at.y + S.oy)), dx = wx - S.tx, dy = wy - S.ty, d = Math.hypot(dx, dy); if (d > M0) { S.tx += dx * (1 - M0 / d); S.ty += dy * (1 - M0 / d); } }
      let wait = 9; for (const r of G.hard) if (meet(S.tx, S.ty, S, r) > S.w * S.h * .01) wait = Math.min(wait, r.wait);
      if (wait === 9 && S.bodies < 2) for (const r of G.people) if (meet(S.tx, S.ty, S, r) > S.w * S.h * .3) { wait = SAY.waitBody; break; }   // (task SB3, AV5 C: "Wake me at" stayed across his legs)
      S.bad = wait < 9 ? S.bad + dt : 0; const writing = wait <= SAY.waitRegion;   // (it stands on something else to be read: that cannot wait)
      if (writing && clock - S.born < .3) { plan(S, G, true); continue; }
      if (S.bad > wait && clock - S.planned > (writing ? SAY.againSoon : SAY.again)) { if (wait === SAY.waitBody) S.bodies++; plan(S, G, false); }   // (task SB3: for a body, twice at most)
      // (task SB3, SB1-D2: a line crossed the whole picture while it was read) one that has to go far does not cross: it fades where it is, in less than a
      // blink, and is there again where it goes
      if (S.hop < 0 && Math.hypot(S.tx - S.x, S.ty - S.y) > host.clientWidth * .2) S.hop = 0;
      if (S.hop >= 0) { const was = S.hop; S.hop += dt; if (was < HOP && S.hop >= HOP) { S.x = S.tx; S.y = S.ty; } if (S.hop >= HOP * 2) S.hop = -1; if (S.hop < HOP) continue; }
      S.x += (S.tx - S.x) * k; S.y += (S.ty - S.y) * k;
    }
  }
  const v = new T.Vector3();
  const proj = (p: T.Vector3) => { v.copy(p).project(o.camera); return { x: (v.x * .5 + .5) * host.clientWidth, y: (-v.y * .5 + .5) * host.clientHeight, ok: v.z < 1 }; };
  const headPoint = new T.Vector3();
  function avoid(crowd = air.busy /* (task SB3) */): AirRect[] {
    const out: AirRect[] = [];
    // Keep speech below the falling letters or both rows of predictions and the final word.
    const play = (window as unknown as { __vlPlay?: { framingLetters: boolean; inward?: { forceOpen: boolean; region?: () => AirRect[]; speaking?: (b: AirRect[]) => void; writing?: (b: AirRect | null) => void /* (task SB3) */ }; pieces?: { region?: () => AirRect[] }; freshWord?: () => AirRect[] } }).__vlPlay;
    const clear = play?.framingLetters ? .68 : play?.inward?.forceOpen ? .53 : 0;
    if (clear) out.push({ x0: 0, x1: host.clientWidth, y0: 0, y1: host.clientHeight * clear, movingFace: true, stay: !!play?.framingLetters });
    // (task SW1) the open wheel, its row and the ghost of what the row reads as (pieces-place.ts says where): taken ground; a line
    // already up there glides aside
    for (const r of play?.pieces?.region?.() ?? []) out.push({ ...r, movingFace: true, ease: true });
    // (task SW2) a word that has just fallen as letters, while it is read: the same
    for (const r of play?.freshWord?.() ?? []) out.push({ ...r, movingFace: true, ease: true, stay: true });
    // (task PS1) the words of his ring by the water and at the seal, and the lines that hang there: the same; and the place is told where
    // speech stands, so its hanging lines give way
    // (task SB3) and where the seal's face is written on: the spent pearls of his ring go out over it
    { const sd = sealRoot?.children[0]; let b: AirRect | null = null; if (sd && play?.inward?.writing) { sd.getWorldPosition(sealAt); if (sealAt.distanceTo(o.camera.position) < 16) { const c = proj(sealAt), e = proj(sealAt.addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), 1.5)), r = Math.abs(e.x - c.x); if (c.ok && e.ok) b = { x0: c.x - r, x1: c.x + r, y0: c.y - r * .7, y1: c.y + r * .7 }; } play.inward.writing(b); } }
    play?.inward?.speaking?.(air.drawn.filter(d => (d.kind === 'line' || d.kind === 'thought') && d.alpha > .05).map(d => d.box));
    for (const r of play?.inward?.region?.() ?? []) out.push({ ...r, movingFace: true, ease: true });
    // Zip himself (his head and body), and the thing he is about to touch; (task SW1) in a close shot only his face: a line may
    // sit under it, over his shoulders
    const z = o.zip(), a = proj(v.copy(z)), b = proj(new T.Vector3(z.x, z.y + Math.min(o.zipTop(), 1.85) + .1, z.z)), zf = zipFace();   // (task SB1: his box is measured once, with whatever he carries: the air over his head counted as his head)
    const zipNear = !!zf && zf.y1 - zf.y0 > host.clientHeight * .18;
    if (zipNear && zf) out.push({ x0: zf.x0 - 6, y0: zf.y0 - 10, x1: zf.x1 + 6, y1: zf.y1 + 6, movingFace: true });
    else if (a.ok && b.ok) { const w = Math.max(18, Math.min(host.clientHeight * .26, (a.y - b.y) * .42)); const neck = b.y + (a.y - b.y) * .3;   // (task SW3: his head, and his body, which a line that is staying where it is may stand over)
      out.push({ x0: b.x - w, y0: b.y - 12, x1: b.x + w, y1: neck, movingFace: true }, { x0: b.x - w, y0: neck, x1: b.x + w, y1: a.y, movingFace: true, soft: true }); }
    // A passing head can cross a settled line without its speaker moving.
    if (crowd /* (task SB3) */) for (const person of o.bystanders?.() ?? []) {
      if (!person.root.visible || person.root.position.distanceToSquared(o.camera.position) > 225) continue;
      const top = proj(person.headTop.getWorldPosition(headPoint));
      const base = proj(headPoint.setFromMatrixPosition(person.head.matrixWorld));
      const h = base.y - top.y;
      if (!base.ok || !top.ok || h < 8) continue;
      const x = (base.x + top.x) / 2, r = h * .62 + 4;
      if (x + r < 0 || x - r > host.clientWidth || top.y > host.clientHeight || base.y + r < 0) continue;
      out.push({ x0: x - r, x1: x + r, y0: top.y - 3, y1: base.y + h * .25 + 3, movingFace: true });
    }
    // (task SW1) the court's own people too (a line lay over a woman's hair by the open wheel): each head, a sphere round it
    if (crowd /* (task SB3) */) { if (clock - bodiesAt > 2) findBodies();
      for (const h of actorHeads) { if (!h.parent) continue; h.getWorldPosition(headPoint); if (headPoint.distanceToSquared(o.camera.position) > 225) continue;
        const c = proj(headPoint), e = proj(headPoint.clone().addScaledVector(camRight.set(1, 0, 0).applyQuaternion(o.camera.quaternion), .24)); if (!c.ok || !e.ok) continue;
        const r = Math.max(8, Math.abs(e.x - c.x)); if (c.x + r < 0 || c.x - r > host.clientWidth || c.y + r < 0 || c.y - r > host.clientHeight) continue;
        out.push({ x0: c.x - r, x1: c.x + r, y0: c.y - r * 1.2, y1: c.y + r, movingFace: true }); } }
    const t = guide.overlay.anchor('brackets'); if (t) { const p = proj(t); if (p.ok) out.push({ x0: p.x - 52, y0: p.y - 34, x1: p.x + 52, y1: p.y + 30 }); }
    return out;
  }
  /** (task P1-H2) the walking hint is a thumb on the stick, not a card: while the game would show "Hold and drag here to walk",
   *  a ghost thumb presses the stick and drags it forward, again and again, until the player's own thumb does */
  /** (task SB3: a pale oval on pale paving did not read as a thumb) a painted thumb coming in from below right, its tip at (x, y), `s` px across its two joints */
  function paintThumb(g: CanvasRenderingContext2D, x: number, y: number, s: number, alpha: number) {
    if (alpha <= .01) return; g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(-.62); const w = s * .27;
    g.beginPath(); g.moveTo(-w * .92, s * 1.5); g.bezierCurveTo(-w * 1.25, s * .95, -w * .8, s * .75, -w, s * .3); g.bezierCurveTo(-w * 1.15, -s * .16, -w * .55, -s * .34, 0, -s * .34); g.bezierCurveTo(w * .6, -s * .34, w * 1.15, -s * .12, w, s * .3); g.bezierCurveTo(w * .85, s * .75, w * 1.3, s * .95, w * 1.15, s * 1.5);
    const f = g.createLinearGradient(0, -s * .3, 0, s * 1.5); f.addColorStop(0, '#fff3dc'); f.addColorStop(.62, '#f2d9b4'); f.addColorStop(1, 'rgba(242,217,180,0)'); g.fillStyle = f; g.fill();
    const e = g.createLinearGradient(0, -s * .3, 0, s * 1.45); e.addColorStop(0, 'rgba(58,28,70,.95)'); e.addColorStop(.6, 'rgba(58,28,70,.85)'); e.addColorStop(1, 'rgba(58,28,70,0)'); g.strokeStyle = e; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    // (task SB3, SB3-R12) a few strokes of the brush along it, inside its own outline
    g.save(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const k = (i * .618) % 1, px = (k - .5) * w * 2, a = s * (-.2 + ((i * .37) % 1) * .5), l = s * (.35 + ((i * .73) % 1) * .5); g.strokeStyle = i % 3 ? 'rgba(214,158,120,.34)' : 'rgba(255,252,240,.6)'; g.lineWidth = w * (.1 + ((i * .29) % 1) * .16); g.beginPath(); g.moveTo(px, a); g.quadraticCurveTo(px + w * .12, a + l * .5, px - w * .05, a + l); g.stroke(); } g.restore();
    g.beginPath(); g.ellipse(0, -s * .06, w * .56, s * .19, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(58,28,70,.45)'; g.stroke();
    g.beginPath(); g.moveTo(-w * .5, s * .46); g.quadraticCurveTo(0, s * .52, w * .5, s * .45); g.stroke(); g.restore();
  }
  function drawStickGhost() {
    const hint = host.querySelector<HTMLElement>(':scope > .control-hint'), base = host.querySelector<HTMLElement>('.stick-base');
    if (!hint || hint.hidden || stickKnown || !base || getComputedStyle(hint).opacity === '0') return;
    const r = base.getBoundingClientRect(), h = host.getBoundingClientRect(); if (!r.width) return;
    const g = air.canvas.getContext('2d')!, s = HUD_WORLD.ghost.size, k = (clock % 2.4) / 2.4, cx = r.left - h.left + r.width / 2, cy = r.top - h.top + r.height / 2;
    const down = smooth01(k / .15) * (1 - smooth01((k - .8) / .15)), drag = smooth01((k - .2) / .45) * (1 - smooth01((k - .8) / .15));
    const x = cx + 14 + drag * 4, y = cy + 18 - drag * r.height * .3 + (1 - down) * 18;
    g.save();
    if (drag > .05) { g.globalAlpha = drag * .9 /* (task SB3: was .5, and the thumb goes over it) */; g.strokeStyle = HUD_WORLD.tints.Zip; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - drag * r.height * .3); g.stroke(); }
    g.restore(); paintThumb(g, x - 12, y - 14, s, down * .92);   // (task SB3)
  }
  const smooth01 = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  function drawGhost() {
    drawStickGhost();
    if (!ghost) return; const at = ghost.at(); if (!at) return; const p = proj(at); if (!p.ok) return;
    const g = air.canvas.getContext('2d')!, s = HUD_WORLD.ghost.size, k = ghost.t / HUD_WORLD.ghost.secs;
    // a thumb comes in, taps once (presses, a ring of light), and goes
    const inK = Math.min(1, k / .3), press = Math.max(0, 1 - Math.abs(k - .5) / .12), outK = Math.max(0, (k - .75) / .25);
    const x = p.x + 18 + (1 - inK) * 30, y = p.y + 22 + (1 - inK) * 34 + press * 5;
    g.save(); paintThumb(g, x - 14, y - 16, s, (inK - outK) * .92);   // (task SB3)
    if (press > 0) { g.globalAlpha = press * .8; g.strokeStyle = HUD_WORLD.tints.Zip; g.lineWidth = 2.5; g.beginPath(); g.arc(p.x, p.y, 10 + (1 - press) * 22, 0, 7); g.stroke(); }
    g.restore();
  }
  /** (task FW1, AS1226-17) who says it, in the first minute: a short stroke of the line's own paint runs from it toward the head of whoever speaks, thick at the line and dry at its end */
  function drawTails() {
    if (!asking()) return; const g = air.canvas.getContext('2d')!, H = host.clientHeight;
    for (const d of air.drawn) { if (d.alpha < .15 || d.kind !== 'line') continue; const S = stands.get(d.key + '|' + d.text); if (!S) continue; const at = whereIs(S.q); if (!at.seen) continue;
      const F = at.face ?? { x0: at.x - 6, x1: at.x + 6, y0: at.y, y1: at.y + 12 }, B = d.box, hx = (F.x0 + F.x1) / 2, hy = (F.y0 + F.y1) / 2, w = B.x1 - B.x0, h = B.y1 - B.y0, row = Math.min(h, H * .07), over = B.y1 <= F.y0 + 4, under = B.y0 >= F.y1 - 4;
      const ax = over || under ? Math.min(B.x1 - w * (h > row * 1.5 ? .42 : .2) /* (the lower row is the shorter) */, Math.max(B.x0 + w * .2, hx)) : hx > B.x1 ? B.x1 - 3 : B.x0 + 3, ay = over ? B.y1 - row * .2 : under ? B.y0 + row * .2 : Math.min(B.y1 - row * .3, Math.max(B.y0 + row * .3, hy));
      const tx = over || under ? hx : hx > B.x1 ? F.x0 - 5 : F.x1 + 5, ty = over ? F.y0 - 5 : under ? F.y1 + 5 : hy, dx = tx - ax, dy = ty - ay, L = Math.hypot(dx, dy); if (L < 7 || L > H * .34) continue;
      const nx = -dy / L, ny = dx / L, a = row * .2, b = Math.max(1, row * .035), bow = L * .1, col = new T.Color(S.q.tint).lerp(new T.Color('#f4ead6'), .4);
      const path = (k: number) => { g.beginPath(); g.moveTo(ax + nx * a * k, ay + ny * a * k); g.quadraticCurveTo(ax + dx * .5 + nx * (bow + a * .45 * k), ay + dy * .5 + ny * (bow + a * .45 * k), tx + nx * b * k, ty + ny * b * k); g.lineTo(tx - nx * b * k, ty - ny * b * k); g.quadraticCurveTo(ax + dx * .5 + nx * (bow - a * .55 * k), ay + dy * .5 + ny * (bow - a * .55 * k), ax - nx * a * k, ay - ny * a * k); g.closePath(); g.fill(); };
      g.save(); g.globalAlpha = d.alpha * .3; g.fillStyle = '#0e2a2e'; path(1.5); g.globalAlpha = d.alpha * .95; g.fillStyle = '#' + col.getHexString(); path(1); g.restore(); }
  }
  let blank = true;
  function draw() {
    const hint = host.querySelector<HTMLElement>(':scope > .control-hint');
    const any = air.drawn.length > 0 || air.busy || !!ghost || [...guide.onScreen()].length > 0 || (!!hint && !hint.hidden && !stickKnown);
    if (!any && blank) { stand([]); dimWords(); /* (task SB3, SB3-R17: a word stayed out after the last line had dried, and an open say line dimmed none in the quiet) */ tendFan(); /* (task SB3) */ return; } stand(avoid()); air.draw(avoid()); dimWords(); tendFan(); /* (task SB3) */ drawTails(); /* (task FW1) */ drawGhost(); blank = !any;   // (task SB1: stand, with the lens this picture is drawn with; task SB3, CR3b-02: the thumb is drawn again)
    layButtons();
  }
  /** the choices' buttons, unseen, laid over their painted strokes (the same buttons: the same acts, the same records) */
  function layButtons() {
    const card = air.drawn.find(d => d.key === 'card' && d.choices.length), bs = choiceButtons();
    if (card) { const cr = bs[0]?.offsetParent?.getBoundingClientRect(), h = host.getBoundingClientRect();
      if (cr) bs.forEach((b, i) => { const r = card.choices[i]; if (!r) return; b.style.left = `${r.x0 + h.left - cr.left}px`; b.style.top = `${r.y0 + h.top - cr.top}px`; b.style.width = `${r.x1 - r.x0}px`; b.style.height = `${Math.max(36, r.y1 - r.y0)}px`; }); }
  }
  // ── counts on the things counted (HUD_WORLD.counts): lamps by the mark, lit as the count goes ──
  const lampGroup = new T.Group(); lampGroup.name = 'hud-count-lamps'; o.scene.add(lampGroup);
  const lampGeo = new T.SphereGeometry(.085, 12, 8), haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const lamps: { mesh: T.Mesh; halo: T.Sprite; on: number }[] = [];
  let countLit = -1, countOf = 0, countHold = 0, countDef: (typeof HUD_WORLD.counts)[number] | null = null;
  function tickCounts(dt: number) {
    const goal = guide.goalText; let def: typeof countDef = null, got = 0, of = 0;
    for (const c of HUD_WORLD.counts) { const m = goal.match(c.goal); if (m) { def = c; got = +m[1]; of = +m[2]; break; } }
    if (def) { countDef = def; countOf = of; if (got > countLit) countLit = got; countHold = def.secs; }
    else if (countDef && countHold > 0) { countHold -= dt; if (countHold <= 0) { countDef = null; countLit = -1; } else countLit = countOf; }
    const at = countDef ? o.mark?.(countDef.mark) ?? null : null; lampGroup.visible = !!at && !!countDef;
    if (!at || !countDef) return;
    while (lamps.length < countOf) { const mesh = new T.Mesh(lampGeo, new T.MeshBasicMaterial({ color: '#3a3352' })), halo = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: countDef.color, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); halo.scale.setScalar(.7); lampGroup.add(mesh, halo); lamps.push({ mesh, halo, on: 0 }); }
    lamps.forEach((l, i) => { const vis = i < countOf; l.mesh.visible = l.halo.visible = vis; if (!vis) return;
      const x = (i - (countOf - 1) / 2) * countDef!.spread; l.mesh.position.set(at.x + x + countDef!.offset[0], at.y + countDef!.offset[1], at.z + countDef!.offset[2]); l.halo.position.copy(l.mesh.position);
      const want = i < countLit ? 1 : 0; l.on += (want - l.on) * Math.min(1, dt * 6); (l.mesh.material as T.MeshBasicMaterial).color.set('#3a3352').lerp(new T.Color(countDef!.color), l.on);
      (l.halo.material as T.SpriteMaterial).opacity = l.on * (.75 + .25 * Math.sin(clock * 3 + i)); });
  }
  // ── a tap on Zip: he turns toward the way, and the way's motes show (what the goal arrow's button did) ──
  const zc = new T.Vector3();
  guide.onTap(r => {
    if (!guide.beaconAt || guide.cardOpen) return false;
    const zip = o.zip(), hit = HUD_WORLD.zipTap;
    zc.copy(zip); zc.y += hit.mid;
    const distance = r.ray.distanceToPoint(zc);
    if (distance > hit.r || guide.tapTargetFor(r)) return false;
    // At a shallow pitch a ray through the torso meets the ground well behind Zip.
    // Only a grazing hit needs the extra ground-distance check.
    const { origin, direction } = r.ray;
    if (distance > hit.core && direction.y < -1e-3) {
      const t = (zip.y - origin.y) / direction.y;
      if (Math.hypot(origin.x + direction.x * t - zip.x, origin.z + direction.z * t - zip.z) > hit.ground) return false;
    }
    if (goalLine) goalLine.until = clock + HUD_WORLD.thoughtSecs;
    else if (goalKey) recall = true; // wait for speech to finish, discard if the task changes
    guide.point();
    return true;
  });
  // ── measures (tests, task P1-H1) ──
  const glCanvas = () => [...host.querySelectorAll('canvas')].find(c => !c.classList.contains('air-letters')) as HTMLCanvasElement | undefined;
  const lum = (r: number, g: number, b: number) => { const f = (c: number) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  function grab(): ImageData | null { const c = glCanvas(); if (!c) return null; const t = document.createElement('canvas'); t.width = host.clientWidth; t.height = host.clientHeight; const g = t.getContext('2d', { willReadFrequently: true })!; g.drawImage(c, 0, 0, t.width, t.height); return g.getImageData(0, 0, t.width, t.height); }
  const api = {
    /** (task SB1, test hook) the lines that are up: whose, where, and the ground each keeps off, in px */
    standing: () => { const av = avoid(); return [...stands.values()].map(S => { const w = whereIs(S.q), g = ground(S, av); return { who: S.q.who, text: S.q.text, box: [S.x, S.y, S.w, S.h], at: [w.x, w.y], face: w.face, facing: S.q.facing?.() ?? 0, ...g }; }); },
    /** (test hook, task SW1) the ground speech keeps off this frame */
    avoidNow: () => avoid(),
    ready, air,
    tick, draw,
    /** for the census: what this layer draws now (boxes, things asking to be read) */
    census() { const d = air.drawn.filter(x => x.alpha > .3); return { boxes: d.map(x => [x.box.x0, x.box.y0, x.box.x1, x.box.y1]), reading: d.filter(x => x.key !== 'act').length, touch: d.filter(x => x.key === 'act').length + (d.find(x => x.key === 'card')?.choices.length ?? 0),
      lines: d.map(x => ({ who: x.who, key: x.key, kind: x.kind, text: air.textOf(x.key) })), ghost: !!ghost,
      /** (task P1-H2, the flow tests) the goal as the player meets it: the objective's words (the thought Zip writes from them) */
      goal: guide.goalText, lamps: lampGroup.visible ? lamps.filter(l => l.mesh.visible).map(l => +l.on.toFixed(2)) : [], toast: toastSeen }; },
    lineState() { return air.lineState(); },
    /** (task HT1) what the lettering's warming took (null: not done yet) */
    get warmed() { return warmed; },
    /** (task P1-H2b, tests) each time the goal came back to a lost player: when (s) and the thought */
    get lost() { return lostLog.slice(); },
    replay(hold?: number) { return air.replay(hold); },
    /** the lettering's x-height and its contrast against what is behind it at ten points (WCAG ratio; the lowest) */
    measure() {
      const s = air.samples(10); if (!s.points.length) return { xHeight: s.xHeight, contrast: null };
      const A = (window as unknown as { __arcade: { draw: () => void } }).__arcade;
      air.hidden = true; A.draw(); const bg = grab(); air.hidden = false; A.draw(); const fgGl = grab();
      const dpr = air.canvas.width / host.clientWidth, ov = o.mode === 'page' ? air.canvas.getContext('2d')!.getImageData(0, 0, air.canvas.width, air.canvas.height) : null;
      const px = (im: ImageData, x: number, y: number) => { const i = (Math.round(y) * im.width + Math.round(x)) * 4; return [im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]]; };
      /** what the player sees at a point: the layer over the view (page), or the view with the layer in it (canvas) */
      const seen = (x: number, y: number) => { if (!ov) return px(fgGl!, x, y); const b = px(fgGl!, x, y), f = px(ov, x * dpr, y * dpr), a = f[3] / 255; return [0, 1, 2].map(i => f[i] * a + b[i] * (1 - a)); };
      const ratio = (f: number[], b: number[]) => { const L1 = lum(f[0], f[1], f[2]), L2 = lum(b[0], b[1], b[2]); return +((Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05)).toFixed(2); };
      // against its own surround (the edge, glow or paint the eye sets each letter against), and against the bare world behind it
      const ratios = s.points.map(p => ratio(seen(p.fx, p.fy), seen(p.ox, p.oy))), world = s.points.map(p => ratio(seen(p.fx, p.fy), px(bg!, p.fx, p.fy)));
      return { xHeight: s.xHeight, contrast: Math.min(...ratios), contrastWorld: Math.min(...world), ratios, world, points: s.points };

    },
  };
  (window as unknown as { __vlHudWorld?: unknown }).__vlHudWorld = api;
  return api;
}
/** (task SW1) the pause card in the game's own hand: each of its buttons stands on a stroke of the same paint the speech lines are
 *  lettered on (kit/air-letters.ts paintRow), the chosen tab and the way back into play in the warm gold of a thing to touch, the
 *  rest in Zip's colour deepened as a choice is; the lettering and its size are the card's style (index.html). Painted again when
 *  a button's size or state changes (a tab shown, the face loaded, the window resized). The buttons are the same buttons. */
export function paintPauseCard(menu: HTMLElement) {
  const dpr = Math.min(devicePixelRatio || 1, 2), deep = new T.Color(HUD_WORLD.tints.Zip).lerp(new T.Color('#14c4b4'), .25).getStyle(), gold = '#ffd36b';
  const seed = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
  const paint = () => {
    if (menu.hidden) return;
    const lab = menu.classList.contains('from-title');   // (task UI1) a page of the lab's screen: nothing on it is painted (style.css)
    for (const x of menu.querySelectorAll<HTMLInputElement>('input')) paintInput(x, lab);   // (task UI1)
    for (const b of menu.querySelectorAll<HTMLElement>('button')) {
      if (lab || b.classList.contains('journal-card') || b.classList.contains('quiet')) { b.style.backgroundImage = ''; delete b.dataset.hand; continue; }   // (task UI1)
      const r = b.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
      const tab = b.classList.contains('menu-tab'), on = b.getAttribute('aria-selected') === 'true' || b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-current') === 'true' || b.id === 'resume';
      const key = `${Math.round(r.width)}x${Math.round(r.height)}|${on}|${dpr}`; if (b.dataset.hand === key) continue; b.dataset.hand = key;
      if (tab && !on) { b.style.backgroundImage = 'none'; continue; }
      const cv = document.createElement('canvas'); cv.width = Math.ceil(r.width * dpr); cv.height = Math.ceil(r.height * dpr); const g = cv.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = parseFloat(getComputedStyle(b).fontSize) || 16;   // (the stroke as tall as a speech line's for its letters, however tall the touch)
      const hb = Math.min(r.height * .82, r.height - 4, fs * 1.5); g.beginPath(); g.roundRect(2, r.height / 2 - hb * .66, r.width - 3, hb * 1.32, [hb * .6, 0, 0, hb * .6]); g.clip();   // (task UI1, UI1-R9: on a short stroke the paint's soft washes ran past its heel and stopped at the button's straight edge)
      paintRow(g, on ? gold : deep, 3, r.width - 3 - hb * .12, r.height / 2, hb, false, seed((b.textContent ?? '') + b.className));
      dry(g, r.width - hb * .3, r.width - 1, r.height);   // (task UI1, UI1-R17)
      b.style.backgroundImage = `url(${cv.toDataURL()})`;
    }
  };
  // (task UI1, UI1-R17) nothing painted meets the box's right side: the last of it thins out before it
  const dry = (g: CanvasRenderingContext2D, a: number, b: number, H: number) => { g.save(); const q = g.createLinearGradient(a, 0, b, 0); q.addColorStop(0, '#000'); q.addColorStop(1, '#0000'); g.globalCompositeOperation = 'destination-in'; g.shadowBlur = 0; g.fillStyle = q; g.fillRect(0, 0, b + 9, H); g.restore(); };
  // (task UI1, D1222-48) a slider is a stroke of the same paint, wet as far as it is set, with a pearl to hold; a switch is a
  // short stroke with the pearl at its lit or its dark end. The inputs are the same inputs, under their own paint
  function paintInput(x: HTMLInputElement, lab: boolean) {
    if (lab) { x.style.backgroundImage = ''; delete x.dataset.hand; x.style.setProperty('--at', String((+x.value - +x.min) / ((+x.max - +x.min) || 1))); return; }
    const r = x.getBoundingClientRect(), W = r.width, H = r.height; if (W < 8 || H < 8) return;
    const key = `${Math.round(W)}x${Math.round(H)}|${x.type === 'range' ? x.value : x.checked}|${dpr}`; if (x.dataset.hand === key) return; x.dataset.hand = key;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(W * dpr); cv.height = Math.ceil(H * dpr); const g = cv.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = Math.max(innerHeight * .05, 22), hb = P * .62, s = seed(x.getAttribute('aria-label') ?? x.parentElement?.textContent ?? '');   // (P: the pearl, as in style.css)
    g.globalAlpha = .34; paintRow(g, '#8d9cc4', 2, W - 2, H / 2, hb, false, s); g.globalAlpha = 1;
    if (x.type === 'range') {
      const at = P / 2 + (+x.value - +x.min) / ((+x.max - +x.min) || 1) * (W - P);
      g.save(); g.beginPath(); g.rect(0, 0, at, H); g.clip(); paintRow(g, deep, 2, W - 2, H / 2, hb, false, s); g.restore();
    } else {
      if (x.checked) paintRow(g, gold, 2, W - 2, H / 2, hb, false, s);
      const cx = x.checked ? W - P * .74 : P * .74, q = g.createRadialGradient(cx - P * .12, H / 2 - P * .14, 1, cx, H / 2, P / 2);   // (task UI1, UI1-R17)
      for (const [o, c] of (x.checked ? [[0, '#fffdf0'], [.55, '#ffe59a'], [1, '#f2a93a']] : [[0, '#a7a3c9'], [.55, '#5a5588'], [1, '#2f2a55']]) as [number, string][]) q.addColorStop(o, c);
      g.shadowColor = x.checked ? '#ffd36bcc' : '#0008'; g.shadowBlur = P * .2; g.fillStyle = q; g.beginPath(); g.arc(cx, H / 2, P / 2 - 1, 0, 7); g.fill();   // (task UI1, UI1-R17)
    }
    x.style.backgroundImage = `url(${cv.toDataURL()})`;
  }
  paint(); requestAnimationFrame(paint); void document.fonts?.ready.then(paint);
  if (!menu.dataset.handHooked) { menu.dataset.handHooked = '1'; menu.addEventListener('click', () => setTimeout(paint, 0)); menu.addEventListener('keydown', () => setTimeout(paint, 0)); menu.addEventListener('input', paint) /* (task UI1) */; addEventListener('resize', () => setTimeout(paint, 60)); }
}
export type HudWorld = ReturnType<typeof buildHudWorld>;
