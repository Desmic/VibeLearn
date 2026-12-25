// (task ST2, the whole file) Which way the player looks when a scene gives the view back. A scene that ends with something to go to says so here; the camera takes it once,
// in place of the view from before the scene. yaw: where the lens stands round him (atan2 of lens minus him). Game-agnostic.
export const viewBack = { yaw: null as number | null, take() { const y = this.yaw; this.yaw = null; return y; } };
/** the lens behind `from`, looking on toward `to` */
export const behind = (from: { x: number; z: number }, to: { x: number; z: number }) => Math.atan2(from.x - to.x, from.z - to.z);
