import * as T from 'three';

// A plain machine on a loop (any world's "ordinary bot"): a squat body, one round lamp of an eye that never blinks, and
// one arm that pulls a rope on a fixed beat. It does the same thing forever and never looks at anyone, which is the
// point: beside it, a machine that blinks and looks around is the odd one. `onPull` fires at the bottom of each
// pull (ring a bell, clank a lever). Original design, built from primitives.

export interface LoopBotOpts {
  /** seconds between pulls */
  every?: number;
  /** the rope's top, in the bot's local space (the rope runs from its hand up to here) */
  ropeTop?: T.Vector3;
  /** body and trim colours */
  colors?: { body?: string; trim?: string; eye?: string };
  onPull?: () => void;
}

export function buildLoopBot(o: LoopBotOpts = {}) {
  const c = { body: '#8fa3a8', trim: '#4d5d66', eye: '#ffd36b', ...o.colors };
  const lam = (col: string) => new T.MeshLambertMaterial({ color: col });
  const root = new T.Group(); root.name = 'loop-bot';
  const body = new T.Mesh(new T.CylinderGeometry(.27, .33, .62, 16), lam(c.body)); body.position.y = .52; root.add(body);
  const band = new T.Mesh(new T.CylinderGeometry(.335, .335, .07, 16), lam(c.trim)); band.position.y = .3; root.add(band);
  for (const dx of [-.15, .15]) { const leg = new T.Mesh(new T.CylinderGeometry(.06, .08, .22, 8), lam(c.trim)); leg.position.set(dx, .11, 0); root.add(leg); }
  const head = new T.Group(); head.position.y = .9; root.add(head);
  const dome = new T.Mesh(new T.SphereGeometry(.24, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), lam(c.body)); head.add(dome);
  const rim = new T.Mesh(new T.TorusGeometry(.24, .025, 6, 20), lam(c.trim)); rim.rotation.x = Math.PI / 2; head.add(rim);
  // the eye: one lamp, always on, never blinking (it faces the bot's front, -z like the town's folk)
  const eyeRing = new T.Mesh(new T.TorusGeometry(.085, .02, 6, 16), lam(c.trim)); eyeRing.position.set(0, .1, -.205); head.add(eyeRing);
  const eye = new T.Mesh(new T.SphereGeometry(.07, 12, 8), new T.MeshBasicMaterial({ color: c.eye })); eye.position.set(0, .1, -.2); eye.scale.z = .5; head.add(eye);
  const antenna = new T.Mesh(new T.CylinderGeometry(.012, .012, .22, 5), lam(c.trim)); antenna.position.y = .32; head.add(antenna);
  const tip = new T.Mesh(new T.SphereGeometry(.035, 8, 6), lam('#e2574c')); tip.position.y = .44; head.add(tip);
  // the arm: a shoulder on its right side, swinging up to the rope and down on each pull
  const shoulder = new T.Group(); shoulder.position.set(.33, .68, 0); root.add(shoulder);
  const arm = new T.Mesh(new T.CylinderGeometry(.04, .04, .42, 8), lam(c.trim)); arm.position.y = .21; shoulder.add(arm);
  const hand = new T.Mesh(new T.SphereGeometry(.07, 10, 8), lam(c.body)); hand.position.y = .44; shoulder.add(hand);
  const other = new T.Mesh(new T.CylinderGeometry(.04, .04, .36, 8), lam(c.trim)); other.position.set(-.33, .5, 0); root.add(other);
  // the rope, from the hand up to its top
  const ropeTop = o.ropeTop ?? new T.Vector3(.4, 2.6, 0);
  const rope = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(), ropeTop]), new T.LineBasicMaterial({ color: '#d8c39a' })); root.add(rope);
  for (const m of [body, dome, arm, hand]) m.castShadow = true;
  const every = o.every ?? 3.4, handW = new T.Vector3(); let t = 0, phase = 0;
  return {
    root, eye,
    tick(dt: number) {
      t += dt; const was = phase; phase = (t % every) / every;
      // reach up (slow), pull down (quick), hold, and again: the same every time
      const k = phase < .55 ? T.MathUtils.smoothstep(phase, 0, .55) : 1 - T.MathUtils.smoothstep(phase, .55, .68);
      shoulder.rotation.z = .35 + k * .55;
      head.rotation.y = 0;   // it never looks round
      if (was < .68 && phase >= .68) o.onPull?.();
      hand.getWorldPosition(handW); root.worldToLocal(handW);
      const p = rope.geometry.attributes.position as T.BufferAttribute; p.setXYZ(0, handW.x, handW.y, handW.z); p.needsUpdate = true;
    },
  };
}
