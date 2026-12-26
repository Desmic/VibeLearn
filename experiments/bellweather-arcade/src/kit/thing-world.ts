import * as T from 'three';
import type { Props } from './word-kind';

// The world answers a made thing's properties (task PF2; docs/DUEL-OF-WORDS.md "a mirror beats a laser because mirrors
// reflect light, not because a table says so"). Each made thing is a body with a property card: what is not held up falls
// and lands (heavy things land hard), a heavy thing landing on a light one squashes it, a floating thing rises and bobs and
// lifts a light thing made beside it, a flying thing hovers and circles its home, a living thing that follows trots after
// the walker, and a gust of wind takes whatever is light. The owner moves a body itself while it is held, ridden or frozen.
// Game-agnostic: the properties, bounds and the ground come in as data and calls.

export type Mode = 'ground' | 'hover' | 'float' | 'follow' | 'owned';
export interface Body {
  id: number; obj: T.Object3D; props: Props; kind: string; radius: number; height: number;
  vel: T.Vector3; home: T.Vector3; mode: Mode; hoverH: number; landed: boolean; squashed: number; frozen: boolean; phase: number;
  liftedBy: Body | null; lifting: Body | null;
  /** how fast it moved this tick (m/s), for its owner's animation */
  speed: number;
  /** a body in a flock keeps its own offset round the flock's home */
  offset?: T.Vector3;
  /** (task ST4) the ground it was made on, if not the first one: it stays there */
  on?: { bounds: [number, number, number, number]; y: number };   // (task ST4)
  /** (task ST4) where it stood when something took it up, and whether it is on its way back there */
  stood?: T.Vector3; back?: boolean;   // (task ST4)
  /** (task ST4) how far round somebody a following thing is turned off its straight way (radians) */
  way?: number;   // (task ST4)
  /** (task ST4) several stand side by side before it: s it has been held up, s it still walks along them, and to which side (its sign; it grows with each try, and so does how far it goes) */
  held?: number; along?: number; side?: number;   // (task ST4)
  /** (task FW1, G-GIVEWAY-2) shut ground stopped its last step, and for how long (s) it has stood so; it found no way round and goes straight over, till it is beside the walker again */
  shut?: boolean; caught?: number; through?: boolean; stoodOpen?: boolean;   // (task FW1, G-GIVEWAY-2)
  /** (task FW1, G-GIVEWAY-2) the place on the walker's own way it makes for while something is between them, and when it looks again */
  via?: { x: number; z: number } | null; viaAt?: number;   // (task FW1, G-GIVEWAY-2)
}
export interface WorldOpts {
  ground: (x: number, z: number) => number;
  /** where things may wander (x0, x1, z0, z1) */
  bounds: [number, number, number, number];
  /** (task ST4) other grounds than the one above, each with its own bounds and height: what is made inside one stands on it and stays on it */
  others?: { bounds: [number, number, number, number]; y: number }[];   // (task ST4)
  /** (task ST4) how far outside its bounds (m) a thing still belongs to one of `others`, the nearest: it is drawn in */
  reach?: number;   // (task ST4)
  onLand?: (b: Body, speed: number) => void;
  onSquash?: (heavy: Body, light: Body) => void;
  onLift?: (floater: Body, lifted: Body) => void;
  onGust?: (dir: T.Vector3) => void;
  /** a flying thing's height over the ground and the radius it circles its home at (m: least, most) */
  hover?: [number, number]; circle?: [number, number];
  /** (task ST4, GW1225-08) where people stand: a thing that follows walks round them */
  people?: () => { x: number; z: number }[];   // (task ST4)
  /** (task FW1, G-GIVEWAY-2) ground a thing can walk or be blown over: what follows goes round what is shut, and wind leaves it at the edge */
  open?: (x: number, z: number) => boolean;   // (task FW1, G-GIVEWAY-2)
}

export function thingWorld(o: WorldOpts) {
  const bodies: Body[] = []; let ids = 1, clock = 0, gustT = 9, gust = 0; const gustDir = new T.Vector3(1, 0, 0), prev = new T.Vector3(), zero = new T.Vector3();
  const clampXZ = (p: T.Vector3, slack = 0, on?: Body['on'] /* (task ST4) */) => { const [x0, x1, z0, z1] = on?.bounds ?? o.bounds; p.x = Math.max(x0 - slack, Math.min(x1 + slack, p.x)); p.z = Math.max(z0 - slack, Math.min(z1 + slack, p.z)); };
  const nearest = (p: T.Vector3) => { let best: Body['on'], bd = o.reach ?? 0; for (const G of o.others ?? []) { const [x0, x1, z0, z1] = G.bounds, d = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1)); if (d <= bd) { bd = d; best = G; } } return best; };   // (task ST4)
  /** (task FW1, G-GIVEWAY-2) one step: what has stood on open ground does not go onto shut (along its edge instead, if that is open; the edge itself may shift a little under it). False: it was stopped */
  const step = (b: Body, x: number, z: number) => { const p = b.obj.position; if (o.open && !b.stoodOpen) b.stoodOpen = o.open(p.x, p.z); if (!o.open || b.through || !b.stoodOpen || o.open(x, z)) { p.x = x; p.z = z; return true; } if (o.open(x, p.z)) p.x = x; else if (o.open(p.x, z)) p.z = z; return false; };   // (task FW1, G-GIVEWAY-2)
  /** (task FW1, G-GIVEWAY-2) where the walker went, a place every .6 m; and whether a straight way over the ground is open */
  const trail: { x: number; z: number }[] = [], clear = (x: number, z: number, x1: number, z1: number) => { const n = Math.ceil(Math.hypot(x1 - x, z1 - z) / .35); for (let i = 1; i <= n; i++) if (!o.open!(x + (x1 - x) * i / n, z + (z1 - z) * i / n)) return false; return true; }, seen = (p: T.Vector3) => { for (let i = trail.length - 1; i >= 0; i--) if (clear(p.x, p.z, trail[i].x, trail[i].z)) return trail[i]; return null; };   // (task FW1, G-GIVEWAY-2)
  const api = {
    bodies, get gust() { return gust; }, gustDir,
    add(obj: T.Object3D, props: Props, kind: string, size: { radius: number; height: number }, drop = 1.1): Body {
      const fly = (props.flies ?? 0) >= .5, float = !fly && (props.floats ?? 0) >= .5, follow = !fly && !float && kind === 'follows';
      const b: Body = { id: ids++, obj, props, kind, radius: size.radius, height: size.height, vel: new T.Vector3(), home: obj.position.clone(), mode: fly ? 'hover' : float ? 'float' : follow ? 'follow' : 'ground',
        hoverH: (o.hover?.[0] ?? 2.6) + Math.random() * ((o.hover?.[1] ?? 3.8) - (o.hover?.[0] ?? 2.6)), landed: false, squashed: 0, frozen: false, phase: Math.random() * 6.28, liftedBy: null, lifting: null, speed: 0 };
      if (b.mode === 'ground' || b.mode === 'follow') obj.position.y += drop;
      bodies.push(b);
      // a floating thing made beside a light thing that stands on the ground takes it up with it
      if (b.mode === 'float') { const near = bodies.filter(x => x !== b && !x.frozen && x.mode === 'ground' && !x.liftedBy && !x.lifting && (x.props.weight ?? .5) < .72 && x.obj.position.distanceTo(obj.position) < 3.2 + x.radius).sort((a, c) => a.obj.position.distanceTo(obj.position) - c.obj.position.distanceTo(obj.position))[0];
        if (near) { near.liftedBy = b; b.lifting = near; near.stood = near.obj.position.clone(); near.back = false; /* (task ST4) */ o.onLift?.(b, near); } }
      return b;
    },
    remove(b: Body) { const i = bodies.indexOf(b); if (i >= 0) bodies.splice(i, 1); if (b.lifting) { b.lifting.liftedBy = null; b.lifting.back = !!b.lifting.stood; } /* (task ST4) */ if (b.liftedBy) b.liftedBy.lifting = null; },
    /** a gust now (else they come by themselves every 8 to 13 s) */
    blow(dir?: T.Vector3) { gust = 1.6; if (dir) gustDir.copy(dir).setY(0).normalize(); else gustDir.set(Math.cos(clock * 1.7), 0, Math.sin(clock * 1.7)); o.onGust?.(gustDir); },
    tick(dt: number, walker: T.Vector3) {
      clock += dt; gustT -= dt; if (gustT <= 0) { gustT = 8 + Math.random() * 5; api.blow(); } gust = Math.max(0, gust - dt);
      const wind = gust > 0 ? Math.min(1, gust) * 3.2 : 0;
      let who: { x: number; z: number }[] | null = null;   // (task ST4) asked once a tick, and only if something follows
      if (o.open) { const l = trail[trail.length - 1]; if (!l || Math.hypot(walker.x - l.x, walker.z - l.z) > .6) { trail.push({ x: walker.x, z: walker.z }); if (trail.length > 40) trail.shift(); } }   // (task FW1, G-GIVEWAY-2)
      for (const b of bodies) {
        const p = b.obj.position, g = (b.on ??= b.frozen || b.mode === 'owned' ? undefined : nearest(p) /* (task ST4) */)?.y ?? o.ground(p.x, p.z); prev.copy(p);
        if (b.frozen || b.mode === 'owned') { b.speed = 0; continue; }
        const light = 1 - Math.min(1, (b.props.weight ?? .5) / .45);   // 1 for a feather, 0 from weight .45 up
        if (b.liftedBy && b.liftedBy.mode !== 'float') { b.liftedBy.lifting = null; b.liftedBy = null; b.back = !!b.stood; }   // (task ST4) somebody has it in hand now: it lifts nothing (what it held went down through the ground under it), and what it held goes back to where it stood
        if (b.liftedBy) { const L = b.liftedBy.obj.position; p.x += (L.x - p.x) * Math.min(1, dt * 4); p.z += (L.z - p.z) * Math.min(1, dt * 4); p.y = Math.max(g, p.y + (L.y - 1.1 - b.height - p.y) * Math.min(1, dt * 2.5)); /* (task ST4) never down through its ground */ }
        else if (b.mode === 'hover') {
          const a = clock * (.5 + (b.phase % 1) * .3) + b.phase, r = (o.circle?.[0] ?? 1.6) + (b.phase % 1) * ((o.circle?.[1] ?? 2.1) - (o.circle?.[0] ?? 1.6)), off = b.offset ?? zero;
          const tx = b.home.x + off.x + Math.cos(a) * r, tz = b.home.z + off.z + Math.sin(a) * r, ty = g + b.hoverH + (off.y ?? 0) + Math.sin(clock * 1.7 + b.phase) * .25;
          p.x += (tx - p.x) * Math.min(1, dt * 1.6); p.z += (tz - p.z) * Math.min(1, dt * 1.6); p.y += (ty - p.y) * Math.min(1, dt * 1.2);
          b.obj.rotation.y = Math.atan2(-(tx - p.x), -(tz - p.z)) + Math.PI / 2;
        } else if (b.mode === 'float') {
          b.home.addScaledVector(gustDir, wind * dt * .5); clampXZ(b.home, b.on && b.lifting ? 0 : 2 /* (STONE-3) what it holds stays over its ground */, b.on);   // (task ST4)
          const off = b.offset ?? zero, ty = Math.max(g + 1.6 + (b.lifting ? 1.4 : 0) + (off.y ?? 0) + Math.sin(clock * 1.3 + b.phase) * .18, b.lifting ? g + 1.2 + b.lifting.height : -1e9);   // (task ST4) high enough for what it holds
          p.x += (b.home.x + off.x - p.x) * Math.min(1, dt * .8); p.z += (b.home.z + off.z - p.z) * Math.min(1, dt * .8); p.y += (ty - p.y) * Math.min(1, dt * .9);
        } else {
          if (b.mode === 'follow') {
            const off = b.offset ?? zero, inShut = !!o.open && !o.open(p.x, p.z) /* (task FW1, G-GIVEWAY-2) it does not stop halfway over a bed */, want = inShut ? .4 : Math.max(1.3, b.radius + .6); let dx = walker.x + off.x - p.x, dz = walker.z + off.z - p.z, d = Math.hypot(dx, dz);   // (task ST4, GW1225-08) a big one stops further off
            if (o.open && d > want && !o.open(walker.x + off.x - dx / d * want, walker.z + off.z - dz / d * want)) { dx = walker.x - p.x; dz = walker.z - p.z; d = Math.hypot(dx, dz); }   // (task FW1, G-GIVEWAY-2) its place beside him is shut: it comes to him instead
            if (b.through && !inShut && d < want + 1) b.through = false;   // (task FW1, G-GIVEWAY-2)
            if (o.open && clock >= (b.viaAt ?? 0)) { b.viaAt = clock + .2; const k = d > want ? 1 - want / d : 0; b.via = b.through || !k || clear(p.x, p.z, p.x + dx * k, p.z + dz * k) ? null : seen(p); }   // (task FW1, G-GIVEWAY-2) no straight way: it goes the way he went
            const near = who ??= o.people?.() ?? [], room = Math.min(1.6, b.radius) + .35;   // (task ST4)
            if (d > want) { let sp = Math.min(3.4, (d - want) * 2.2), ux = dx / d, uz = dz / d;   // (task ST4)
              if (b.via) { const vx = b.via.x - p.x, vz = b.via.z - p.z, l = Math.hypot(vx, vz); if (l > .15) { ux = vx / l; uz = vz / l; } else b.viaAt = 0; }   // (task FW1, G-GIVEWAY-2)
              // (task ST4, GW1225-08) somebody stands in its way: it goes round, on the side that is nearer
              let turn = 0, first = 1e9; for (const q of near) { const ex = q.x - p.x, ez = q.z - p.z, on = ex * ux + ez * uz, side = ex * uz - ez * ux; if (on > -.1 && on < Math.min(d, room + 1.6) && Math.abs(side) < room && on < first) { first = on; turn = (side > 0 ? -1 : 1) * Math.min(1.5, (room - Math.abs(side)) / room * 1.2 + .5) * Math.min(1, (room + 1.6 - on) / 1.2); } }
              // (a row of them: it waits a beat, then walks along them till there is an end; if that was the wrong one, the other)
              b.held = b.speed < .5 && d > want + .4 && near.some(q => Math.hypot(p.x - q.x, p.z - q.z) < room + .3) ? (b.held ?? 0) + dt : Math.max(0, (b.held ?? 0) - dt);
              if (b.held > .5 && !((b.along ?? 0) > 0)) { b.held = 0; b.side = b.side ? -b.side - Math.sign(b.side) * .5 : Math.sign(turn) || 1; b.along = 1.5 * Math.abs(b.side); }
              if ((b.along ?? 0) > 0) { b.along! -= dt; turn = Math.sign(b.side!) * 1.7; sp = Math.max(sp, 1.8); } else if (d < want + 1) b.side = 0; b.caught = b.shut && b.speed < .3 ? (b.caught ?? 0) + dt : 0; if (b.caught > 1.5 || d > 9) b.through = true; /* (task FW1, G-GIVEWAY-2) it is never left behind */   // (task ST4)
              b.way = (b.way ?? 0) + (turn - (b.way ?? 0)) * Math.min(1, dt * 5); { const c = Math.cos(b.way), s = Math.sin(b.way), x = ux * c + uz * s; uz = uz * c - ux * s; ux = x; }
              b.shut = !step(b, p.x + ux * sp * dt, p.z + uz * sp * dt); /* (task FW1, G-GIVEWAY-2) */ b.obj.rotation.y = Math.atan2(ux, uz) - Math.PI / 2; }
            // and it never stands in anybody: eased out of them
            for (const q of near) { const ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez); if (e < room && e > .01) { const k = Math.min(1, dt * 12) * (room - e) / e; step(b, p.x + ex * k, p.z + ez * k); /* (task FW1, G-GIVEWAY-2) */ } }   // (task ST4)
            { const ex = p.x - walker.x, ez = p.z - walker.z, e = Math.hypot(ex, ez), own = b.radius + .6; if (e < own && e > .01 && !inShut && Math.abs(walker.y - p.y) < 2) { const k = Math.min(1, dt * 3) * (own - e) / e; step(b, p.x + ex * k, p.z + ez * k); } }   // (task FW1, G-GIVEWAY-1) nor in him: it grew round him, and he walked into it
          }
          // wind slides what is light along the ground (and lifts it a little)
          if (wind && light > 0) { b.vel.x += gustDir.x * wind * light * dt * 3; b.vel.z += gustDir.z * wind * light * dt * 3; if (b.landed) b.vel.y += wind * light * dt * 2.5; }
          b.vel.y -= 9.8 * dt * (1 - light * .75); b.vel.x *= Math.pow(.25, dt); b.vel.z *= Math.pow(.25, dt);
          if (b.back && b.stood) { const k = Math.min(1, dt * 5); p.x += (b.stood.x - p.x) * k; p.z += (b.stood.z - p.z) * k; if (Math.hypot(b.stood.x - p.x, b.stood.z - p.z) < .03) b.back = false; }   // (task ST4)
          { const x = p.x + b.vel.x * dt, z = p.z + b.vel.z * dt; if (!step(b, x, z)) { if (p.x !== x) b.vel.x = 0; if (p.z !== z) b.vel.z = 0; } p.y += b.vel.y * dt; } /* (task FW1, G-GIVEWAY-2) */ clampXZ(p, 0, b.on);   // (task ST4)
          if (p.y <= g) {
            const hit = -b.vel.y; p.y = g; b.vel.y = 0;
            if (!b.landed || hit > 2) {
              b.landed = true; o.onLand?.(b, hit);
              // landing on something light squashes it
              for (const x of bodies) if (x !== b && !x.frozen && x.mode === 'ground' && !x.squashed && (b.props.weight ?? .5) - (x.props.weight ?? .5) > .3 && Math.hypot(x.obj.position.x - p.x, x.obj.position.z - p.z) < (b.radius + x.radius) * .75) { x.squashed = 1; o.onSquash?.(b, x); }
            }
          }
        }
        b.speed = prev.distanceTo(p) / Math.max(dt, 1e-4);
      }
    },
  };
  return api;
}
export type ThingWorld = ReturnType<typeof thingWorld>;
