// The rig of a real person's model, as written by authoring/characters/people/build_person.py (stage export) beside
// public/characters/<who>.glb, in the file's frame (glTF: y up, the person faces +z, their left is +x; metres).
export type V3 = [number, number, number];

export interface PersonRig {
  height: number; tris: number;
  /** the hips' height (the clips' hip track is scaled to it) */
  hips: number;
  /** each bone's place at rest (the arms hang: the clips' rest); rest turns are none */
  bones: Record<string, V3>;
  parents: Record<string, string | null>;
  /** the eyeballs' centres, their radius, and the lids' turn (degrees, down) that closes them (task PM2: a painted face
   *  has the eyes' places only: its eyes are paint and cannot turn; its lids close by the shape `blink`) */
  eyes: { L: V3; R: V3 }; ballR?: number; lidClose?: number;
  /** (task PM2) the face is paint on the model (Meshy's townspeople): no eyeballs, lids by shape; `slit`: the lips part */
  painted?: boolean; slit?: boolean;
  mouth: V3; headTop: V3;
  /** the face's shapes (morph targets) by name */
  shapes: string[];
  /** the cloth's bones (they sway) */
  cloth: string[];
  /** each hand's curl axis: a turn of + about it brings the fingertips toward the palm */
  curl: { L: V3; R: V3 };
}
