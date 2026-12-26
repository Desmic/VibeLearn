// His voice comes back (split from first-run.ts by task SP1; first owner: LW1): the picture as the seal opens, the held breath, the first
// thing he says aloud.
import * as T from 'three';
import { FIRST_RUN } from '../worlds/first-words-run';
import { sfx } from '../sfx'; import { tell } from '../zp1-tells';   // (task ZP1)
import type { RunCtx, Shot } from './run-ctx';   // (task SP1)

export interface RunReturn {
  sealOpenAt: number;
  readonly A: (typeof FIRST_RUN)['aloud'];
  readonly aloudArmed: boolean;
  readonly breath: boolean;
  readonly released: boolean;
  readonly aloudUntil: number;
  readonly regainSpeech: () => void;
  readonly aloud: (toward: T.Vector3, then?: () => void, bg?: T.Vector3 | null, /** (task ST4) the caller has its own pictures for it: no near one */ own?: boolean) => boolean;
  openAt: number;
  readonly openShot: () => void;
  readonly openNow: () => Shot | null;
  readonly ahead: () => T.Vector3;
  /** a saved game comes back and his first word aloud was said before: nothing is held, nothing waits for it */ readonly spokenBefore: () => void;   // (task SV1)
}

export function buildReturn($: RunCtx): RunReturn {   // (task SP1)
  const o = $.o;   // (task SP1)
  let sealOpenAt = -1;
  // (task WO1) his speech comes back as the seal opens (F.aloud); the first thing he says aloud afterwards lands: a held
  // breath in the place, the lens near his face, wonder at his own voice and then delight, the world's sound back with him
  const A = $.F.aloud; let aloudArmed = false, breath = false, released = false, aloudUntil = -1;
  // (task ST4) the seal takes some seconds to give, and Enter did nothing in them: the wish is kept, and his line is there with his voice
  let askedAt = -1; if (typeof window !== 'undefined') window.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && $.phase === 'after' && !released && !aloudArmed) askedAt = $.t; }, true);
  const regainSpeech = () => {
    if (aloudArmed || released || $.phase !== 'after') return;
    o.zipVoice?.(false); ($.play() as unknown as { regain?: () => void } | null)?.regain?.(); o.zipPulse?.(1);
    $.express('wonder', .8); $.later(A.settle, () => { if (aloudArmed) $.express(null, 1.4); });
    aloudArmed = true; breath = true; $.quietTo = A.hush; $.quietRate = 1 / A.hushIn; o.music?.hold?.(.15, A.hushIn);
    // (task CS2) a player who stands and says nothing: the place keeps holding its breath (the white waits `silent` s, not
    // F.end.wait), and his voice stirs in him again: a pulse through the ring, a breath of wonder, at `stir` s
    if (askedAt >= 0 && $.t - askedAt < A.asked) $.later(.15, () => { if ($.phase === 'after' && aloudArmed && !$.dream()?.line.isOpen) $.dream()?.line.open(); });
    $.voiceAt = $.t; $.quietSkip = false;   // (the quiet shot itself: tickNear, once he has stood `drift.still` s)
    for (const s of A.stir) $.later(s, () => { if (!aloudArmed || $.phase !== 'after' || $.veilTo !== 0) return; o.zipPulse?.(A.stirPulse); $.express('wonder', .7); $.later(1.8, () => { if (aloudArmed) $.express(null, 1.4); }); });
  };
  /** the first thing he says aloud with his voice back (toward: what he says it to); `then` (the line itself) comes after the beat */
  // (task CS2) `bg`: what is to stand behind him in the near shot (the Gate). His answer to the Gate is seen near even when it
  // is not his first word aloud. The ring's pulse in the near shot is `near.pulse` (WO1's full pulse and the joy feeling washed
  // his face out at 1920x1080); the joy fills his body as the lens goes back to the wide
  const aloud = (toward: T.Vector3, then?: () => void, bg: T.Vector3 | null = null, own = false /* (task ST4) */) => {
    if (!aloudArmed) { if (bg) { if (!own) $.nearShot(toward, A.face, bg); $.express('delight', .5); o.zipPulse?.(A.near.pulse); $.later(A.face, () => { $.express(null, 1.4); o.feel('happy', 2.4); }); } then?.(); return false; }
    aloudArmed = false; tell('firstAloud'); /* (task ZP1) */ aloudUntil = $.t + A.rest; if (!bg) o.quietAll(); /* (task PS1, AV4 S04: no line left up across the cut) */ if (!own) $.nearShot(toward, A.face, bg); $.express('wonder', .25); o.zipPulse?.(A.near.pulse);
    $.later(A.beat, () => { then?.(); breath = false; released = true; $.quietTo = 0; $.quietRate = 1 / A.release; o.music?.hold?.(1, A.release); $.later(bg ? 1.25 : .9, () => { sfx.cadence(); $.later(1.1, () => sfx.chime()); }); /* (task SN2) G05: after his line, not on its first syllable */ });
    $.later(A.face, () => o.feel('happy', 2.4));
    $.later(A.beat + A.delight, () => $.express('delight', .5));
    $.later(A.rest, () => $.express(null, 1.4));
    return true;
  };
  // (task PS1, AV4 S04) the seal opens: a cut to the wide from behind him and a little to the right, the way on and the keeper's
  // lodge by it in the frame, while the disc goes down; the lens drifts in after him. His first steps leave it: the player's
  // camera follows him to the opening
  const openV: Shot = { pos: new T.Vector3(), look: new T.Vector3(), cut: 0, rate: 3, raw: true, shake: 0, keeps: true /* (task ST1, LOOK-1) */ } as Shot & { keeps: true }, openFrom = new T.Vector3(); let openAt = -1;   // (task PS1)
  const openShot = () => { openAt = $.t; openFrom.copy(o.zip()); openV.cut = ++$.cut; };   // (task PS1)
  const openNow = () => { const O = $.F.opened, z = o.zip(); if (openAt < 0) return null; if ($.t - openAt > O.secs || Math.hypot(z.x - openFrom.x, z.z - openFrom.z) > O.leave) { openAt = -1; return null; }   // (task PS1)
    const to = $.tmp.set(O.to[0] - openFrom.x, 0, O.to[1] - openFrom.z).normalize(), r = $.side.set(-to.z, 0, to.x), u = ($.t - openAt) / O.secs;   // (task PS1)
    openV.pos.copy(openFrom).addScaledVector(to, -O.back + O.drift * u).addScaledVector(r, O.right).setY(z.y + O.up); openV.look.copy(openFrom).addScaledVector(to, O.ahead).addScaledVector(r, O.aim).setY(z.y + O.lookUp); return openV; };   // (task PS1)
  const ahead = () => { const z = o.zip(), y = o.zipYaw(); return new T.Vector3(z.x - Math.sin(y) * 2, z.y, z.z - Math.cos(y) * 2); };
  const spokenBefore = () => { aloudArmed = breath = false; released = true; aloudUntil = -1; $.quietTo = 0; $.state.quiet = 0; $.quietRate = 1 / A.release; };   // (task SV1)
  return {   // (task SP1)
    spokenBefore,   // (task SV1)
    get sealOpenAt() { return sealOpenAt; }, set sealOpenAt(v) { sealOpenAt = v; }, A, get aloudArmed() { return aloudArmed; },
    get breath() { return breath; }, get released() { return released; }, get aloudUntil() { return aloudUntil; }, regainSpeech, aloud,
    get openAt() { return openAt; }, set openAt(v) { openAt = v; }, openShot, openNow, ahead,
  };
}
