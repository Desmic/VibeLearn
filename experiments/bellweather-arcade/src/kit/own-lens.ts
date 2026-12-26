// (task ST1, W1226-JB1-15) The one owner of a game's own field of view. Close shots, rides, films and glides each lay their own over the camera for a
// while. When each of them read `camera.fov` back and took it for the game's own, two at once kept each other's narrowed value, and the view stayed
// narrow for good. So two numbers stand here: the game's own, set by the game alone, and the one a directed shot asks for, told by whoever directs it.
// Neither is ever read from the camera. Once a step, before anything is laid on, `settle` puts the right one of the two on the camera, whoever left
// what behind. A lens laid over that (a glide, a ride, a close shot) starts from the field as it stands then, and has nothing to keep or put back.
import type * as T from 'three';

const owners = new WeakMap<T.Camera, OwnLens>();
export interface OwnLens {
  /** the game's own vertical field, degrees */
  own: number;
  /** the field the shot that has the picture asked for; null: it asked for none */
  readonly shot: number | null;
  /** once a step, before any lens is laid on (`on`: a directed shot has the picture). Without one, what a shot asked for is forgotten */
  settle(on: boolean): void;
}
const put = (cam: T.PerspectiveCamera, deg: number) => { if (cam.fov !== deg) { cam.fov = deg; cam.updateProjectionMatrix(); } };
const asked = new WeakMap<T.Camera, number>();
export function createOwnLens(cam: T.PerspectiveCamera): OwnLens {
  const api: OwnLens = {
    own: cam.fov,
    get shot() { return asked.get(cam) ?? null; },
    settle(on) { if (!on) asked.delete(cam); put(cam, on ? asked.get(cam) ?? api.own : api.own); },
  };
  owners.set(cam, api); return api;
}
/** the game's own field for this camera (a camera nobody owns: what it has) */
export const ownFov = (cam: T.PerspectiveCamera): number => owners.get(cam)?.own ?? cam.fov;
/** whoever directs a shot says which field it wants, and has it at once; null: none any more, and the next `settle` puts the game's own back (the picture
 *  that stands is drawn to its end as it was: put back at once, a lens let go after the camera's step gave one wide frame). `mine`: only what this one asked for last */
export function shotFov(cam: T.PerspectiveCamera, deg: number | null, mine?: number): void {
  if (deg) { asked.set(cam, deg); put(cam, deg); return; }
  const was = asked.get(cam); if (was === undefined || (mine !== undefined && was !== mine)) return;
  asked.delete(cam);
}
