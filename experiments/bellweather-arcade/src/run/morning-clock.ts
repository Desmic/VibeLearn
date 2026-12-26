// The morning's one clock (task MI1; docs/briefs/MORNING-CLOCK-20261223.md). No scene is in it: each frame it is told plain facts,
// and it answers whether Mira may leave the rail, whether her last line may hang, whether the page is to be brought, and whether
// the Warden comes and why. Its numbers are data. It changes nothing itself and can be run as a table (tools/probes/mi1-clock-table.mjs).
// He is called only by the player's own making under her last line (Desmic, 23 Dec: "Without clear input, how can they lose Mira?"):
// a player who does nothing keeps her for as long as he likes.
// Counts only ever grow: the clock dates a thing by the frame its count grew in.   (task MI1)

export interface MorningNumbers {   // (task MI1)
  mira: { lull: number; lullFrom: number; after: number; breath: number; latest: number; /** (task FW1) and never so soon after his first making, by `breath` or `latest` */ own?: number }; amid: number; stale: number;
  chase: { idle: number; most: number }; own: number; acts: number; rest: number; want: number;
}
export interface ComeNumbers { typed: number; half: number; free: number; /** the letters that are keys of the game: a line of nothing but these is not yet writing */ keys: string; /** he waits for the player to stand on the paving, so long (s) */ land: number }   // (task MI1)

export interface MorningFacts {   // (task MI1)
  /** s of play so far; it stands while the pause card is up or the tab is hidden */
  t: number;
  /** what stands on the say line now ('' when it is shut or empty) */
  text: string;
  /** the letters on it that he struck one by one himself (a key held down, a paste, a word tapped or heard are none). Not told: all of them */
  hand?: number;   // (task MI1)
  /** things he made, acts he did, lines of his that were accepted (hers never count) */
  made: number; acts: number; said: number;
  /** the newest making or act of his came off the wheel */
  offWheel: boolean;
  /** pictures gathered */
  gathered: number;
  wheel: boolean; riding: boolean; still: boolean;
  /** he is off the paving: on the high stone, a rail or a bed, or in the air. Not told: he is on it */
  aloft?: boolean;   // (task MI1, HP1-R2)
  /** the first making's shot is on; a townsperson's close lens is on */
  shot: boolean; townLens: boolean;
  /** when the last row, ask, answer and townsperson's turn were (s of play), or null */
  rowAt: number | null; askAt: number | null; answerAt: number | null; turnAt: number | null;
  /** the want that is open now, or null */
  want: { asked: number; answered: boolean } | null;
  /** he has said her name; her model can act */
  named: boolean; ready: boolean;
  /** she has the floor: from her line hanging to the wind, and from the catch to the page given */
  floor: boolean;
  page: 'hers' | 'loose' | 'caught' | 'given';
  /** her last line: not there, being written, standing whole */
  last: 'none' | 'writing' | 'whole';
}
export type Leaves = 'name' | 'lull' | 'breath' | 'latest';   // (task MI1)
export type Comes = 'letters' | 'growing';   // (task MI1)
export interface MorningSays {   // (task MI1)
  /** why she leaves the rail (from then on), or null */
  mira: Leaves | null;
  /** her last line may hang */
  hang: boolean;
  /** his first word was said under it: the line comes down (and may hang again when `hang` is true again) */
  down: boolean;
  /** the nearest thing takes the page now */
  bring: boolean;
  comes: Comes | null;
  /** what is holding the next thing (tests, the trace) */
  held: string;
}

/** a morning taken up again: how far it was. `leaves`: she has left the rail (null: she has not); `hung`: her last line was up, and hangs again */   // (task SV1)
export interface MorningFrom { t: number; own: number; his: number; done: number; leaves: Leaves | null; hung: boolean }   // (task SV1)

export function morningClock(N: MorningNumbers, C: ComeNumbers, from: MorningFrom | null = null) {   // (task MI1) (task SV1: `from`)
  const never = -1e9; let t0 = 0, text = '', textAt = never, madeAt = never, stirAt = 0, firstAt = never /* (task FW1) */, made = 0, acts = 0, said = 0, gathered = 0, wheelAt = never;
  let own = 0, his = 0, done = 0, looseAt = never, tryAt = never, givenAt = never, idle = 0, floor = false, hangAt = never;
  let leaves: Leaves | null = null, hung = false, whole = false, virgin = false, carry = false, arrived = false, growAt = never, sentAt = never, downAt = never, comes: Comes | null = null, owed: Comes | null = null, upAt = never, up = false;   // (task MI1, HP1-R2) `owed`: he was called while the player was off the paving
  const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, '').length;
  const out: MorningSays = { mira: null, hang: false, down: false, bring: false, comes: null, held: '' };
  if (from) { t0 = stirAt = madeAt = from.t; own = from.own; his = from.his; done = from.done; leaves = from.leaves; hung = out.hang = from.hung; }   // (task SV1) (what he makes, does and says is counted from 0 again; his own time and what he had done stand)

  return {   // (task MI1)
    get says() { return out; },
    /** what he makes now would call the Warden (her line stands whole, and it is neither his first word nor the sentence he was already in) */
    get armed() { return whole && !virgin && !carry && !comes && !up; },   // (task MI1)
    get counts() { return { own: +own.toFixed(1), his, done, leaves, virgin, carry, ...this.facts }; },
    /** for whoever fills the time while he does nothing (the idle morning, IM1); reading them changes nothing. `idle`: s in which he truly did
     *  nothing (stood still, wheel shut, not riding, no letter changed, nothing made, acted or gathered); `floor`: Mira has the floor;
     *  `hanging`: s her last line has stood whole and waited, or null */
    get facts() { return { idle: +idle.toFixed(1), floor, hanging: hangAt === never ? null : +(t0 - hangAt).toFixed(1) }; },   // (task MI1)
    tick(f: MorningFacts): MorningSays {   // (task MI1)
      const t = f.t, dt = Math.max(0, t - t0); t0 = t; up = !!f.aloft || f.riding; if (up) upAt = t; out.down = false; out.bring = false; out.held = '';
      // ── what stirred ──
      const changed = f.text !== text, before = letters(text), now = letters(f.text), newMade = f.made > made, newAct = f.acts > acts, newSaid = f.said > said, mine = newMade || newAct || newSaid;
      if (changed) textAt = t; if (f.wheel) wheelAt = t; if (newMade) madeAt = t; if (newMade && firstAt === never && !from) firstAt = t;   // (task FW1)
      if (changed || mine || f.wheel || f.gathered > gathered) stirAt = t; stirAt = Math.max(stirAt, f.turnAt ?? never, f.askAt ?? never);
      if (changed || mine || f.wheel || f.gathered > gathered || !f.still || f.riding) idle = 0; else if (!f.townLens) idle += dt; floor = f.floor;   // (task MI1) (somebody else's close lens is neither his doing nor his rest)
      if (!f.floor) { own += dt; his += (f.made - made) + (f.acts - acts); }
      const wasDone = done; if (mine) done++; made = f.made; acts = f.acts; said = f.said; gathered = f.gathered; text = f.text;
      const typing = !!now && t - textAt < N.stale, amid = Math.max(f.rowAt ?? never, f.askAt ?? never, f.answerAt ?? never) > t - N.amid;

      if (comes) return out;

      // ── Mira leaves the rail ──
      if (!leaves) {   // (task MI1)
        const M = N.mira, busy = f.shot || typing || f.wheel || amid; let why: Leaves | null = null; const his = firstAt === never || t - firstAt >= (M.own ?? 0);   // (task FW1)
        if (f.named) why = 'name'; else if (t >= M.latest && his /* (task FW1) */) why = 'latest'; else if (busy) out.held = f.shot ? 'shot' : typing ? 'typing' : f.wheel ? 'wheel' : 'amid';
        else if (t >= M.lullFrom && f.still && t - stirAt >= M.lull) why = 'lull'; else if (t >= M.after && his /* (task FW1) */ && t - madeAt >= M.breath) why = 'breath'; else out.held = 'his own time';
        if (why && f.ready) leaves = out.mira = why; else if (why) out.held = 'her model';   // (there is no morning without her: she comes when it is there)
      }

      // ── the page in the wind, whoever loosed it ──
      if (f.page === 'loose') { if (looseAt === never) looseAt = tryAt = t; if (changed || newMade) tryAt = t; if (t - tryAt >= N.chase.idle || t - looseAt >= N.chase.most) out.bring = true; }   // (task MI1)
      if (givenAt === never && f.page === 'given') givenAt = t;

      // ── her last line may hang ──
      if (givenAt !== never && !hung) {   // (task MI1)
        const free = t >= C.free || (f.still && t - Math.max(stirAt, givenAt) >= N.mira.lull); let why = '';   // (or he has stopped: three things made and then nothing kept her standing there a minute and a half)
        if (!free && done) why = t - givenAt < N.rest ? 'rest' : own < N.own ? 'own' : his < N.acts ? 'acts' : f.want && (f.want.answered || t - f.want.asked < N.want) ? 'want' : f.wheel ? 'wheel' : amid ? 'amid' : '';
        if (t - downAt < N.rest) why = 'rest';   // (task MI1, MI1-D15) once it has come down for his first word it rests as long, also from `free` on: 3 s later his second word called the Warden
        if (why) out.held = why; else { hung = true; out.hang = true; whole = false; }
      }
      if (!whole && before > 0 && !now) sentAt = t;   // (task MI1) (sent as her line was being finished)
      const stands = hung && f.last === 'whole'; if (!stands) hangAt = never;   // (task MI1)
      if (stands && !whole) { whole = true; virgin = !done; carry = now > 0; arrived = false; growAt = never; hangAt = t; return out; }   // (letters already standing do not call him)
      if (!whole) return out;

      // ── he comes: in the middle of the player's own making, and never else ──
      if (virgin && mine && !wasDone) { virgin = false; hung = whole = out.hang = false; out.down = true; downAt = t; hangAt = never; return out; }   // (task MI1) (the first word of all lands whole)
      // the sentence he was already in lands whole: letters call him only on a line that has been empty since, and what that sentence makes (in the same moment, or just after it is sent) does not
      if (carry && !now) { carry = false; sentAt = t; }
      if (newMade) { if (!f.offWheel && t - sentAt < 1.5) sentAt = never; else if (growAt === never) growAt = t; }   // (task MI1) (a making only: a tap on "bigger", or a ride, is not one)
      if (before === 0 && now >= C.typed) arrived = true; else if (!now) arrived = false;   // (a word that comes whole goes by its growing)
      const wrote = Math.min(now, f.hand ?? now) >= C.typed && [...f.text.toLowerCase()].some(c => /[\p{L}\p{N}]/u.test(c) && !C.keys.includes(c));   // (task MI1, MI1-R14) (he meant to walk, or to hold his chest, and the line had the keys: they alone call nobody. "red" does once it is sent, or at its next word)
      if (changed && !virgin && !carry && !arrived && wrote) owed ??= 'letters';
      else if (!virgin && growAt !== never && t - growAt >= C.half) owed ??= 'growing';
      // (task MI1, HP1-R2; the supervisor, 24 Dec) nobody comes to a player who is up on something, in the air or riding: it is remembered, and he comes once the player stands on the paving
      if (owed) { if (t - upAt >= C.land) comes = owed; else out.held = 'aloft'; }
      out.comes = comes; return out;
    },
  };
}
