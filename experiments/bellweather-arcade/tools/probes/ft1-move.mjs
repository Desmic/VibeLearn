// (task FT1) The wired move() of main.ts, run by itself: its own text is cut out of the file, and everything round it is a stand-in
// (flat ground, one wall at x = 6, no camera, no picture). It shows that the lines are joined rightly; it says nothing about how the walk feels.
//   node tools/probes/ft1-move.mjs <wired main.ts> [another stride.ts]
import { readFileSync } from 'node:fs'; import { stripTypeScriptTypes } from 'node:module'; import { fileURLToPath } from 'node:url'; import { dirname, join } from 'node:path';
import * as T from 'three';
const here = dirname(fileURLToPath(import.meta.url)), src = join(here, '../../src'), text = readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const load = f => import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes(readFileSync(f, 'utf8')))), { createStride } = await load(process.argv[3] ?? join(src, 'kit/stride.ts')), { STRIDE, STRIDE_SPEEDS } = await load(join(src, 'worlds/first-words-stride.ts'));
const cut = (a, b) => { const i = text.indexOf(a), j = text.indexOf(b, i); if (i < 0 || j < 0) throw Error('not found: ' + (i < 0 ? a : b)); return text.slice(i, j); };
const strideText = cut('const stride=new URLSearchParams', 'const keys=new Set<string>();'), walk = cut('function slideStep(', '\nconst lastShadowTransform');
const js = stripTypeScriptTypes(strideText.replace(/\/\* \(task JG1\) \*\/let leapPlace[^\n]*/, '') + '\n' + walk);

function game(address) {
  const window = {}, location = { search: address }, S = { frozen: false, wallRiding: false, stick: { vector: { x: 0, y: 0 } }, bumps: 0, paused: false };
  const g = new Function('T', 'createStride', 'STRIDE', 'STRIDE_SPEEDS', 'window', 'location', 'S', `
    const zip={position:new T.Vector3(0,.13,0),rotation:{y:0}},contact={visible:true,position:new T.Vector3()},walkMark={visible:false},keys=new Set(),held=new Set(),stick=S.stick,story=S,title=null,guide={arriveSpots:[]},SLIDE=[.3,.6,.9,1.2,1.45],CORNER=[.1,.2,.3,.4],
      facadeStudy=true,reduced=true,bump={push(){S.bumps++},tick(){}},get=()=>({style:{}}),announce=()=>{},camLog=()=>{},updateLocation=()=>{},followSeat=()=>{},walkable=p=>p.x<6,camClearAt=()=>9,camTurn={walk:0},hands={padWalks:false},leapPlace=null,surfaceSlide=false;   // (surfaceSlide: the older slide by probing; the surface one needs the city's own solids)
    let ridePos=null,moveAmount=0,pushOn=false,pushX=0,pushZ=0,pushSX=0,pushSZ=0,stickSpeed=1,walkTarget=null,walkPath=[],walkUse=false,walkStuck=0,walkDetour=0,walkDetourT=0,guideTargetT=null,dragging=null,steady=true,yaw=0,facadeMoveYaw=0,pointP=-1,steerPath=null,steerHold=0,steerArrive=0,slideSide=1,groundLift=0,contactY0=0,standingY0=.13,elapsed=0;
    ${js}
    return {zip,keys,guide,move(dt){elapsed+=dt;move(dt);return moveAmount/dt},to(x,z,...more){walkTarget=new T.Vector3(x,.13,z);walkPath=more.map(m=>new T.Vector3(m[0],.13,m[1]));walkStuck=0},get going(){return !!walkTarget},get unstuck(){return unstuckCount},ride(p){ridePos=p}};`)(T, createStride, STRIDE, STRIDE_SPEEDS, window, location, S);
  return Object.assign(g, { S, window, run(s, dt = 1 / 60, f) { let v = 0; for (let t = 0; t < s - 1e-9; t += dt) { v = g.move(dt); f?.(v, t + dt); } return v; } });
}
let bad = 0; const say = (ok, what, seen) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'BAD '} ${what}: ${seen}`); }, r = v => +v.toFixed(3);
const near = (a, b, e) => Math.abs(a - b) <= e;
{ const g = game('?stride=0'); g.keys.add('KeyW'); let v = g.run(1); say(near(v, 3.15, .01), "stride=0, a key: today's pace", r(v)); g.keys.clear(); v = g.move(1 / 60); say(v === 0, 'stride=0, let go: stands in the same frame', r(v)); g.keys.add('KeyW').add('Shift'); v = g.run(1); say(near(v, 3.15 * .45, .01), 'stride=0, Shift', r(v)); }
for (const dt of [1 / 60, 1 / 30, .05]) {
  const at = `at ${Math.round(1 / dt)} fps`;
  { const g = game(''); g.S.stick.vector.y = 1; let v = g.run(1, dt); say(near(v, STRIDE_SPEEDS.run, .05), `the stick at its rim runs ${at}`, r(v)); const z = g.zip.position.z; g.S.stick.vector.y = 0; v = g.run(.6, dt); say(v === 0 && near(z - g.zip.position.z, .48, .12), `let go: comes to rest ${at}, m`, r(z - g.zip.position.z)); }
  { const g = game(''); g.keys.add('KeyW').add('ShiftLeft').add('Shift'); const v = g.run(1.5, dt); say(near(v, STRIDE_SPEEDS.walk, .03), `Shift walks ${at}`, r(v)); }
  { const g = game(''); g.to(0, -5); let t = 0; while (g.going && t < 6) { g.move(dt); t += dt; } g.run(.5, dt); say(!g.going && near(g.zip.position.z, -5, .12), `a tap 5 m off: stands on it ${at}, s and m off`, `${r(t)}, ${r(g.zip.position.z + 5)}`); }
  { const g = game(''); g.to(0, -3, [3, -3], [3, 0]); let t = 0; while (g.going && t < 10) { g.move(dt); t += dt; } g.run(.5, dt); const d = Math.hypot(g.zip.position.x - 3, g.zip.position.z); say(!g.going && d < .15, `a tap round two corners ${at}, s and m off`, `${r(t)}, ${r(d)}`); }
  { const g = game(''); g.to(0, .5); let t = 0; while (g.going && t < 6) { g.move(dt); t += dt; } g.run(.5, dt); say(!g.going && near(g.zip.position.z, .5, .3), `a tap just behind him ${at}, s and m off`, `${r(t)}, ${r(g.zip.position.z - .5)}`); }
  { const g = game(''); g.guide.arriveSpots = [{ id: 'a', x: 0, z: -4, near: 3, cone: .6, stand: 1, ease: 1.2, hold: .6 }]; g.S.stick.vector.y = 1; let held = 0, atZ = 0; g.run(3, dt, v => { if (v < .05 && g.zip.position.z < -2) { held += dt; atZ = g.zip.position.z; } }); say(held > .3 && near(atZ, -3, .15), `a board on his way: he stops before it ${at}, s held and where`, `${r(held)}, ${r(atZ)}`); }
}
{ const g = game(''); g.S.stick.vector.x = 1; let v = g.run(3); say(g.zip.position.x < 6 && g.zip.position.x > 5.8 && g.S.bumps > 0, 'against a wall: stands at it, the bump is told', `${r(g.zip.position.x)}, ${g.S.bumps}`); const n = g.S.bumps; g.S.stick.vector.x = 0; g.run(.5); say(g.S.bumps === n, 'let go at the wall: nothing more is told', g.S.bumps - n); }
{ const g = game(''); g.S.stick.vector.y = 1; g.run(1); g.S.frozen = true; const z = g.zip.position.z; g.run(.3); say(g.zip.position.z === z, 'a card opens: he stands', r(g.zip.position.z - z)); }
{ const g = game(''); g.S.stick.vector.y = 1; g.run(1); g.ride(new T.Vector3()); g.run(.3); g.ride(null); g.S.stick.vector.y = 0; const v = g.move(1 / 60); say(v === 0, 'set down from a ride: no speed left over', r(v)); }
{ const g = game(''); g.zip.position.x = 6.5; g.S.stick.vector.y = 1; g.run(1); say(g.zip.position.x < 6 && g.unstuck > 0, 'put where he cannot stand: a push brings him off it', `${r(g.zip.position.x)}, ${g.unstuck}`); }
{ const g = game(''); g.zip.position.set(0, .13, 0); g.S.stick.vector.y = 1; g.run(1); g.S.stick.vector.y = -1; let least = 9; g.run(.8, 1 / 60, v => { least = Math.min(least, v); }); say(g.zip.position.z > -9 && least < .3 && near(Math.abs(Math.sin(g.zip.rotation.y / 2)), 1, .02), 'thrown round: plants, and goes back facing that way', `${r(least)}, yaw ${r(g.zip.rotation.y)}`); }
// the stride by itself: the two faults of the first review
const stand = () => { const s = createStride(STRIDE), p = { x: 0, z: 0, h: 0 }; return { s, p, go(n, push, wall, dt = 1 / 60) { let o, most = 0; for (let i = 0; i < n; i++) { const d0 = s.velocity, v0 = s.speed; o = s.step(dt, push, p.h, p.x, p.z); if (!wall) { p.x += o.dx; p.z += o.dz; } p.h = o.heading; if (o.dist > 1e-6) s.took(wall ? 0 : 1, p.x, p.z, dt); if (v0 > .3 && o.speed > .3) most = Math.max(most, Math.abs(Math.atan2(d0.x * o.vz - d0.z * o.vx, d0.x * o.vx + d0.z * o.vz))); } return { o, most }; } }; };
{ const N = { x: 0, z: -1, amount: 1 }, a = stand(), b = stand(); a.go(40, N, true, .05); a.go(20, null, true, .05); const A = a.go(1, N, false, .05).o.speed, B = b.go(1, N, false, .05).o.speed; say(near(A, B, 1e-9), 'after pressing a wall and standing, the next start is a fresh one, m/s after one frame at 20 fps', `${r(A)}, fresh ${r(B)}`); }
{ let most = 0, turned = 0; const N = { x: 0, z: -1, amount: 1 }, S = { x: .2, z: 1, amount: 1 }; for (let k = 4; k < 24; k++) for (let gap = 1; gap < 6; gap++) for (const then of [N, S, { x: 1, z: 0, amount: 1 }]) { const a = stand(); a.go(60, N); a.go(k, S); const mid = Math.abs(a.p.h); a.go(gap, null); most = Math.max(most, a.go(20, then).most); if (mid > .1 && mid < 3) turned++; } const free = STRIDE.turnSlow / 60; say(most <= free + .01, `let go while coming round and pushed again: his way never jumps (most in a frame, rad; ${r(free)} is his own turn; ${turned} of 300 caught him turned)`, r(most)); }
console.log(bad ? `${bad} BAD` : 'all as meant'); process.exit(bad ? 1 : 0);
