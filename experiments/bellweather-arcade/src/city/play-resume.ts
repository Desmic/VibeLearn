// The play's ways into the middle (split from play.ts by task SP1; first owner: SV1): F8, ?pf2 and ?pf3.
import * as T from 'three';
import { addWalkRegion } from '../facade';
import { PLAY_GAP_FAR } from '../worlds/first-words-play';
import type { PlayCtx } from './play-ctx';   // (task SP1)

export interface PlayResume {
  readonly onKey: (e: KeyboardEvent) => void;
}

export function buildResume($: PlayCtx): PlayResume {   // (task SP1)
  const o = $.o;   // (task SP1)
  // test key and URL switch for the loss: F8 (or ?pf2=lost: lose after two seconds)
  const onKey = (e: KeyboardEvent) => { if (e.key === 'F8') { e.preventDefault(); $.lose(); } };
  window.addEventListener('keydown', onKey);
  if ($.params.get('pf2') === 'lost') $.later(2, $.lose);
  // (task PF3) ?pf3=inward: after the loss with the page read and the gap crossed, standing on the way to the water
  if ($.params.get('pf3') === 'inward' || $.params.get('pf3') === 'seal') $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.engine.read('a kite only flies as long as somebody'); /* (task MI1) */ $.met.add('kite'); $.phase = 'words';
    for (const P of $.problems) { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } $.doorOpen = 1; $.ensureLanding(); addWalkRegion(PLAY_GAP_FAR[0], PLAY_GAP_FAR[2], 2.4); $.crossed();
    if ($.params.get('pf3') === 'seal') { $.ghostsOn = true; for (const S of $.inwardPlace.srcs) if (S.s.kind && !['sleeper', 'door'].includes(S.s.id)) { for (const l of S.s.lines) $.engine.read(l.replace(/…/g, '')); if (S.s.word) $.met.add(S.s.word); } }
    const at = $.params.get('pf3') === 'seal' ? new T.Vector3(2.5, $.g(), -35.4) : new T.Vector3(2.5, $.g(), -21.6); o.ride(at, 0); $.later(.1, () => o.ride(null)); });

  // (task WL2) ?stand=shut-door: after the loss, the dark solved, he stands before the shut door of the way
  if ($.params.get('stand') === 'shut-door') $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.met.add('kite'); $.met.add('bird'); $.phase = 'words';
    for (const P of $.problems) if (P.p.id === 'dark') { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } o.ride(new T.Vector3(2.5, $.g(), -8), 0); $.later(.1, () => o.ride(null)); });
  // (task SW3) ?pf3=gap: after the loss with the page read, the dark way lit and the door open, standing before the gap
  const startAt = ['dark', 'door', 'gap'].indexOf($.params.get('pf3') ?? '');   // (task PB1)
  if (startAt >= 0) $.later(1.5, () => { $.lose(); $.pageState = 'read'; $.groundPage?.removeFromParent(); $.met.add('kite'); $.phase = 'words'; $.way.used('shell', { word: 'bell', facts: {}, members: [1] }); for (const w of ($.params.get('met') ?? '').split(',').filter(Boolean)) $.met.add(w);   // (task PB1)
    for (const [i, P] of $.problems.entries()) if (i < startAt) { P.solved = true; if (P.solid && o.solid) { o.solid.remove(P.solid); P.solid = null; } } if (startAt === 2) $.doorOpen = 1; o.ride(new T.Vector3(startAt ? 2.5 : 1.7, $.g(), [-2.4, -9.5, -10.6][startAt]), 0); /* (task PB1) */ $.later(.1, () => o.ride(null)); });
  return {   // (task SP1)
    onKey,
  };
}
