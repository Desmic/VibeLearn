# Task JG1: the leap, put into a BUILD COPY's source only (never the checkout).  python jg1-wire.py <copy>/src
# --check: writes nothing, only says whether every place is there. main.ts is the only file it changes (the split of 23 Dec did not touch it).
# Each change finds its text once, or the script stops and says which text is gone. (from mi1-wire.py)
import sys, pathlib, shutil
CHECK = '--check' in sys.argv; src = pathlib.Path([a for a in sys.argv[1:] if a != '--check'][0]).resolve(); here = pathlib.Path(__file__).resolve().parent
if '_scratch_review' not in str(src): sys.exit('jg1-wire: this is not a build copy: ' + str(src))
M = '/* (task JG1) */'
def edit(name, pairs):
    p = src / name; b = p.read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'
    for old, new in pairs:
        old = old.replace('\n', nl); n = b.count(old)
        if n != 1: sys.exit(f'jg1-wire: {name}: found {n} times, wanted 1: {old[:140]}')
        b = b.replace(old, new.replace('\n', nl))
    if CHECK: print('all there:', name, len(pairs)); return
    p.write_bytes(b.encode('utf-8')); print('wired', name, len(pairs))
if not (src / 'city/leap-place.ts').exists(): sys.exit('jg1-wire: src/city/leap-place.ts is not in the copy')   # (admitted 23 Dec: it comes with the tree)
edit('main.ts', [
  # only in the first level, as src/story.ts's runMode has it: the old game's flower bridge and its isles 5 and 9 m up are not known to the leap (JG1-R2, R11)
  # built before the stick and the dream, so that it hears the keys and the fingers first
  ("\nstick=createJoystick(appHost,{", "\n" + M + "leapPlace=facadeStudy&&paintedParams.get('level')==='city'&&!paintedParams.get('beat')&&paintedParams.get('play')!=='old'&&paintedParams.get('run')!=='0'?buildLeapPlace({scene,camera,zip,contact,near:solidsNear,standY:()=>standingY0+groundLift,feetOff:.13-standingY0,walk:3.15,stick:()=>stick?.active?stick.vector:null,free:()=>!paused&&!guide?.cardOpen&&!story?.frozen&&!title?.active&&!(story?.shot??utterLab?.shot)&&!utterLab?.open&&!ridePos,look:(dx,dy)=>{lastDragT=elapsed;yaw-=dx*.004*lookK;pitch=T.MathUtils.clamp(pitch+dy*.0035*lookK*lookY,-.13,.6)}}):null;\nstick=createJoystick(appHost,{"),
  ("const keys=new Set<string>();const held=new Set<string>();let stick:", M + "let leapPlace:LeapPlace|null=null;\nconst keys=new Set<string>();const held=new Set<string>();let stick:"),
  # the walk: somebody else has him; the push is known; he has walked
  ("function move(dt:number){pushOn=false;if(ridePos){", "function move(dt:number){pushOn=false;const leapX=zip.position.x,leapZ=zip.position.z;" + M + "if(ridePos||(window as any).__vlFilm?.playing)leapPlace?.release();if(ridePos){"),
  ("let arriveCap=Infinity;if(!walkTarget&&", M + "if(leapPlace){if(leapPlace.begin(dt,dx,dz,stickSpeed)){moveAmount=leapPlace.moved;bump.tick(dt);updateLocation();return}stickSpeed*=leapPlace.walkK}let arriveCap=Infinity;if(!walkTarget&&"),
  ("else zip.position.y=(standingY0+groundLift)}", "else zip.position.y=(standingY0+groundLift);" + M + "leapPlace?.end(dt,leapX,leapZ)}"),
  # a letter or a bridge that lifts the ground does not lift him while he is in the air (agreed with RD1 in TASK-JG1-NOTES.md)
  ("lift:y=>{groundLift=y-contactY0;zip.position.y=standingY0+groundLift;", "lift:y=>{groundLift=y-contactY0;" + M + "if(!leapPlace?.up)zip.position.y=standingY0+groundLift;"),
  # the lens: his height as the lens takes it, and how far off it stands
  ("function cameraUpdate(dt:number){handOver.back();cameraUpdateInner(dt);", "function cameraUpdate(dt:number){handOver.back();" + M + "leapPlace?.keep();{const L=leapPlace?.lens,y=zip.position.y;if(L){zip.position.y=L.y;zoom+=L.out}cameraUpdateInner(dt);if(L){zip.position.y=y;zoom-=L.out}}"),
])
if CHECK: sys.exit(0)
b = (src / 'main.ts').read_bytes().decode('utf-8'); nl = '\r\n' if '\r\n' in b else '\n'; i = b.index('import ')
import re
has = re.search(r"import\s*\{[^}]*\bsolidsNear\b[^}]*\}\s*from", b)
b = b[:i] + "import { buildLeapPlace, type LeapPlace } from './city/leap-place';   // (task JG1)" + nl + ('' if has else "import { solidsNear } from './facade';   // (task JG1)" + nl) + b[i:]
(src / 'main.ts').write_bytes(b.encode('utf-8'))
