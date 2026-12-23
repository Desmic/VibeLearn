"""(task FT1) his new walk, src/kit/stride.ts, joined to move() in src/main.ts.
python ft1-wire.py <copy>/src            writes main.ts in a BUILD COPY (a path under _scratch_review), never in the checkout
python ft1-wire.py <any src> --check     looks for every place, writes nothing
python ft1-wire.py <any src> --to <file> writes the wired main.ts to <file> (under _scratch_review) and leaves <src> as it is
Every place is found by its own text, there exactly once; nothing is written unless all are found.
Goes in with or without MI1's, RD1's, HN1's and JG1's lines, after them. If JG1's leap is in main.ts, two lines hand his speed over; if JG1 goes in later, run
`--leap` (only those two lines) after it. ?stride=0 on the address: today's walk."""
import sys, os
sys.stdout.reconfigure(encoding='utf-8')
A = [a for a in sys.argv[1:] if not a.startswith('--')]; CHECK, LEAP = '--check' in sys.argv, '--leap' in sys.argv
TO = A[1] if '--to' in sys.argv and len(A) > 1 else None
R = A[0].rstrip('/\\'); OUT = TO or f'{R}/main.ts'
if not CHECK and '_scratch_review' not in os.path.abspath(OUT).replace('\\', '/'): sys.exit('ft1-wire: this is not a build copy: ' + OUT)
bad = []; T = '/* (task FT1) */'


class File:
    def __init__(s, f): s.f = f; raw = open(f'{R}/{f}', encoding='utf8', newline='').read(); s.crlf = raw.count('\r\n') > raw.count('\n') / 2; s.t = raw.replace('\r\n', '\n')
    def swap(s, old, new, what):
        n = s.t.count(old)
        if n != 1: bad.append(f'{s.f}: "{what}": there {n} times, 1 looked for.  {old[:140]}')
        else: s.t = s.t.replace(old, new)
    def before(s, at, new, what): s.swap(at, new + at, what)


M = File('main.ts')
wired = 'createStride(STRIDE)' in M.t
if wired and not LEAP: print('ft1-wire: main.ts has the stride already'); sys.exit(0)
if LEAP and not wired: sys.exit('ft1-wire: --leap: the stride is not in main.ts yet; run without --leap')
for f in ('kit/stride.ts', 'worlds/first-words-stride.ts'):
    if not os.path.exists(f'{R}/{f}'): bad.append(f'{f}: not there; it lands before main.ts')

if not LEAP:
    M.before("import { createJoystick, type Joystick } from './kit/joystick';", "import { createStride } from './kit/stride'; import { STRIDE, STRIDE_SPEEDS } from './worlds/first-words-stride';   // (task FT1)\n", 'imports')
    M.before('const keys=new Set<string>();const held=new Set<string>();let stick:', """// (task FT1) his walk: he gathers speed, curves, stops and turns round (kit/stride.ts); ?stride=0: the walk before it, one pace at once
const stride=new URLSearchParams(location.search).get('stride')==='0'?null:createStride(STRIDE),walkTop=stride?STRIDE_SPEEDS.run:3.15;
/** (task FT1) one frame of it. `reach`: how far the stick is pushed, 0 for a key; `slow`: the share of the pace something else leaves him; `cap`: the farthest he may go in this frame (m); `left`: how far off the place is where he is to stand (m) */
function strideStep(dt:number,dx:number,dz:number,reach:number,slow:number,cap:number,left:number|undefined){
  const on=Math.hypot(dx,dz)>.05,limit=Math.min(!reach&&keys.has('Shift')?STRIDE_SPEEDS.walk:Infinity,slow<1?walkTop*slow:Infinity,cap/dt);
  const o=stride!.step(dt,on?{x:dx,z:dz,amount:reach||1,key:!reach,limit:limit<Infinity?limit:undefined,stopIn:left}:null,zip.rotation.y,zip.position.x,zip.position.z);
  if(on||o.dist>0)zip.rotation.y=o.heading;return o}
""", 'the stride')
    M.swap('const keep=slideSide,dist=3.15*seconds,', f'const keep=slideSide,dist=walkTop{T}*seconds,', 'tryPush')
    M.swap('Math.min(r,3.15*dt*stickSpeed*Math.max(.3,', f'Math.min(r,walkTop{T}*dt*stickSpeed*Math.max(.3,', 'arriveAssist')
    # somebody else has him: no speed is kept for afterwards
    M.swap('followSeat();contact.visible=false;moveAmount=0;return}', f'followSeat();contact.visible=false;moveAmount=0;{T}stride?.still();return}}', 'on a ride')
    M.swap('if((window as any).__vlFilm?.playing){moveAmount=0;return}', f'if((window as any).__vlFilm?.playing){{moveAmount=0;{T}stride?.still();return}}', 'in the film')
    M.swap('keys.clear();held.clear();guideTargetT=null;}let dx=', f'keys.clear();held.clear();guideTargetT=null;{T}stride?.still();}}let dx=', 'held still')
    # what is pushed, before a walking help turns it (stickSpeed as it is here: a leap may take a share of it below)
    M.before('if(guideTargetT!==null){const targetT=guideTargetT,', f'{T}const pace0=stickSpeed,reach=sv&&(dx||dz)&&dx===sv.x&&dz===-sv.y?Math.min(1,Math.hypot(sv.x,sv.y)):0;', 'the push')
    M.swap("unstuckCount++;dx=0;dz=0}}const length=Math.hypot(dx,dz);moveAmount=0;if(length>.05){dx/=length;dz/=length;const old=zip.position.clone(),dist=Math.min(3.15*dt*stickSpeed,arriveCap),n=",
           f"unstuckCount++;dx=0;dz=0;{T}stride?.still()}}}}const length=Math.hypot(dx,dz),pushed=length>.05;moveAmount=0;{T}const go=stride?strideStep(dt,dx,dz,reach,stickSpeed/pace0,arriveCap,walkTarget&&!walkPath.length&&!walkDetour?length:undefined):null;"
           f"/* (he glides on for a moment after the push is let go) */if(go?go.dist>1e-6:pushed){{const L=go?go.dist:length;if(go){{dx=go.dx;dz=go.dz}}dx/=L;dz/=L;const old=zip.position.clone(),dist=go?go.dist:Math.min(3.15*dt*stickSpeed,arriveCap),n=", 'the step')
    M.swap('zip.rotation.y+=a*Math.min(1,dt*10);moveAmount=zip.position.distanceTo(old);if(!walkTarget&&guideTargetT===null&&!(window as any)',
           f'if(!go){T}zip.rotation.y+=a*Math.min(1,dt*10);moveAmount=zip.position.distanceTo(old);{T}if(go)stride!.took(moveAmount/dist,zip.position.x,zip.position.z,dt);if(pushed&&!walkTarget&&guideTargetT===null&&!(window as any)', 'the turn, and what got through')

# JG1's leap: the glide opens from the run, and he lands with the speed he had in the air
if 'leapPlace.begin(' in M.t:
    M.swap('walk:3.15,', f'walk:walkTop{T},', "the leap's walk")
    M.swap('moveAmount=leapPlace.moved;', f'moveAmount=leapPlace.moved;{T}if(dt>0)stride?.carry((zip.position.x-leapX)/dt,(zip.position.z-leapZ)/dt,zip.position.x,zip.position.z);', "the leap's landing")
elif LEAP: bad.append('main.ts: the leap is not there')

if bad: print('ft1-wire: nothing was written:'); [print('  ' + x) for x in bad]; sys.exit(1)
if CHECK: print('ft1-wire: every place found in', R, '(the leap is there: its two lines too)' if 'leapPlace.begin(' in M.t else '(no leap there: run --leap after JG1)'); sys.exit(0)
open(OUT, 'w', encoding='utf8', newline='').write(M.t.replace('\n', '\r\n') if M.crlf else M.t); print('ft1-wire: written:', OUT)
