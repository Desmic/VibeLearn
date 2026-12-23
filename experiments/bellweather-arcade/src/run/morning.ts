// The morning (split from first-run.ts by task SP1; first owner: MI1): the pale figure far over the lake, and what decides when he comes.
import type { RunCtx } from './run-ctx';   // (task SP1)

export interface RunMorning {
  playT: number;
  caught: boolean;
  thingsAt: number;
  readonly placeFar: () => void;
}

export function buildMorning($: RunCtx): RunMorning {   // (task SP1)
  let playT = 0, caught = false, thingsAt = 0;
  const placeFar = () => { if (!$.W) return; $.W.root.position.set(...$.F.far.at); $.W.root.rotation.y = Math.atan2(-$.F.far.at[0], -($.F.far.at[2] - 5)); $.W.root.scale.setScalar(1); $.W.show($.F.far.show); };
  return {   // (task SP1)
    get playT() { return playT; }, set playT(v) { playT = v; }, get caught() { return caught; }, set caught(v) { caught = v; },
    get thingsAt() { return thingsAt; }, set thingsAt(v) { thingsAt = v; }, placeFar,
  };
}
