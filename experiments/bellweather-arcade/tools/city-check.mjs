// node tools/city-check.mjs [module build] [chase|bloom|music|lift|kite|canopy] [recorded|silent]
// Real Three.js, story, stations, timing, speech rules and checkpoint code.
// Simulated guide & input, no renderer, asset fetching, browser, audio or player storage.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const fromBuild = name => resolve(process.argv[2] ?? 'out', 'src', name);
const moduleAt = name => import(pathToFileURL(fromBuild(name)).href);
const three = createRequire(fromBuild('mira-light.js')).resolve('three');
const T = await import(pathToFileURL(resolve(three, '..', 'three.module.js')).href);
const noop=()=>{}, selectors=new Map(), store=new Map();
const search='?level=city&city=1&portal=1&quality=high&hud=world&dream=1';
const canvasProxy=()=>new Proxy({measureText:s=>({width:String(s).length*15}), getImageData:()=>({data:new Uint8ClampedArray(128*128*4)}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>({addColorStop:noop}))});
class Tag {
 select(){}
 constructor(name){this.name=name;this.tagName=name.toUpperCase();this.children=[];this.dataset={};this.style={setProperty:noop,removeProperty:noop};this.classList={add:noop,remove:noop,toggle:noop,contains:()=>false};
 this.clientWidth=844;this.clientHeight=390;this.listeners={};this.value='';}
 getContext(){return canvasProxy()}
 addEventListener(k,h){this.listeners[k]=h}
 removeEventListener(){}
 querySelector(k){if(k.includes('menu'))return null; if(!selectors.has(k))selectors.set(k,new Tag(k));return selectors.get(k)}
 querySelectorAll(q){
   if(q==='[data-memory]') return ['shield','kite','bell','bloom','Follow my lights'].map(memory=>{
     const b=this.querySelector(memory==='Follow my lights'?'[data-memory="Follow my lights"]':'memory-'+memory);b.dataset.memory=memory;return b;
   });
   return [];
 }
 appendChild(x){this.children.push(x);if(typeof x==='object')x.parentElement=this;return x}
 append(...els){els.forEach(x=>this.appendChild(x))}
 replaceChildren(...c){this.children=c}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 matches(){return false}
 closest(){return null}
 getBoundingClientRect(){return {left:0,top:0,width:844,height:390,right:844,bottom:390}}
 remove(){} blur(){document.activeElement=null} focus(){document.activeElement=this}
}
const host=new Tag('main'),win=new Tag('window');
Object.assign(globalThis,{window:win,HTMLElement:Tag,Element:Tag,HTMLInputElement:Tag,HTMLButtonElement:Tag,Image:Tag,devicePixelRatio:1,innerWidth:844,innerHeight:390,requestAnimationFrame:noop,cancelAnimationFrame:noop,matchMedia:()=>({matches:false,addEventListener:noop}),location:{search,href:'http://local.invalid/',hostname:'local.invalid'},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},fetch:()=>new Promise(()=>{})});
Object.assign(win,{__vlSearch:search,location,innerWidth,innerHeight,matchMedia});
globalThis.document=Object.assign(new Tag('document'),{baseURI:location.href,body:host,head:host,documentElement:host,createElement:k=>new Tag(k),createElementNS:(_,k)=>new Tag(k),createTextNode:k=>new Tag('text'),fonts:{ready:Promise.resolve(),add:noop},getElementById:k=>host.querySelector(k)});
host.ownerDocument=document;
globalThis.DOMRect=class{constructor(x,y,width,height){Object.assign(this,{x,y,width,height,left:x,top:y,right:x+width,bottom:y+height})}};
T.FileLoader.prototype.load=()=>{};
T.TextureLoader.prototype.load=()=>new T.Texture();
if((process.argv[3]??'chase')==='chase'){
  const {buildMiraLight}=await moduleAt('mira-light.js');
  const {festivalLetter}=await moduleAt('city/festival.js');
  // A tight corner with the first turn inside the old 1.25 m skip distance.
  for(const still of [true,false]){
    const stage=new T.Scene(),walk=(x,z)=>x<.4||z>.78;
    const light=buildMiraLight(stage,walk),bird=stage.getObjectByName('Mira’s paper swallow');
    const here=new T.Vector3(),there=new T.Vector3(5,0,1);
    const route=[[0,0],[0,1],[5,1]];
    for(let frame=0;frame<120;frame++){
      here.z=Math.min(1,Math.max(0,(frame-30)/35));
      light.fly('guide',1/60,still,here,here,there,route);
      assert(walk(bird.position.x,bird.position.z),'swallow clipped the inside corner');
      if(frame===29)assert(bird.position.z>.75 && bird.position.x<.01);
    }
    assert(bird.position.x>2,'guide carries on once the turn opens');
  }
  for(const fps of [20,60,120])for(const still of [true,false]){
    const stage=new T.Scene(), light=buildMiraLight(stage), message=festivalLetter(stage);
    const hand=new T.Vector3(), lens=new T.PerspectiveCamera(), zip=new T.Vector3(-1,0,4);
    const bird=stage.getObjectByName('Mira’s paper swallow'), envelope=stage.getObjectByName('Mira’s festival letter');
    const wing=bird.getObjectByName('Right swallow wing'), panel=envelope.getObjectByName('Right letter fold');
    const v=new T.Vector3();
    let maxBend=0;
    for(let frame=1;frame<=2*fps;frame++){
      const s=frame/fps;
      hand.set(3+.19*Math.sin(9*s),1.38+.1*Math.cos(7*s),-2);
      message.foldAt(1/fps,hand,lens,still,'chase');
      light.fly('farewell',1/fps,still,zip,hand,zip);
      if(s<.72){
        assert(bird.position.distanceTo(hand)<1e-6,'swallow stays on the palm');
        if(envelope.visible){
          assert(envelope.position.distanceTo(bird.position)<1e-6);
          assert(Math.abs(envelope.scale.x/.6+bird.scale.x/.77-1)<.002);
          maxBend=Math.max(maxBend,panel.rotation.y);
        }
        const forward=bird.getWorldDirection(v);
        assert(forward.dot(zip.clone().sub(hand).setY(0).normalize())>.999);
      }
      // Two wing vertices share the body's shoulder and tail. Test in bird space.
      wing.updateMatrix();
      for(const [i,end] of [[0,[.045,0,.09]],[8,[0,.02,-.16]]]){
        v.fromBufferAttribute(wing.geometry.attributes.position,i).applyMatrix4(wing.matrix);
        assert(v.distanceTo(new T.Vector3(...end))<1e-6,'no open seam on the downstroke');
      }
    }
    assert(still?maxBend===.12:maxBend>1.3);
    assert(!envelope.visible && bird.scale.x<.01);
  }
  console.log('PASS palm, fold, beak direction and wing hinge at 20/60/120 Hz with both motion settings');
}

// Observe cue requests before Web Audio. This verifies sequencing, not audible output.
const {sfx}=await moduleAt('sfx.js');
const notes=[];
const playBell=sfx.bell;
sfx.bell=(pitch,volume,delay=0)=>{
  notes.push([pitch,volume,delay]);
  playBell(pitch,volume,delay);
};
function motif(volume){
  return notes.some(([pitch,v],i)=>pitch===0 && volume===v &&
    notes[i+1]?.[0]===2 && notes[i+2]?.[0]===4 && notes[i+1][2]===.17 && notes[i+2][2]===.34);
}
const pitches=[], lights=[];
const bellAt=sfx.bellAt;
sfx.bellAt=(hz,...rest)=>{pitches.push(hz);bellAt(hz,...rest)};
// Walk the same animation with and without the Stream signal.
if((process.argv[3]??'chase')==='chase'){
  const {buildZipRig}=await moduleAt('zip-rig.js');
  const a=buildZipRig(),b=buildZipRig();
  a.shift('cage',true);b.shift('cage',true);
  let lamp;
  a.root.traverse(n=>{if(n.material?.name==='Zip signal')lamp=n.material});
  const home=lamp.emissive.clone();
  for(const reduced of [false,true]){
    for(let frame=-40;frame<150;frame++){
      if(frame===0 || frame===36 || frame===81)a.signalNote(frame===81);
      a.update(1/60,1,reduced);b.update(1/60,1,reduced);
      for(const bone of ['HandR','HandL','LowerArmR']){
        assert(a.bones[bone].quaternion.angleTo(b.bones[bone].quaternion)<.001,bone+' stayed on pose');
      }
      if(frame===15 || frame===51){
        assert(a.forms.cage>.95);
        assert.equal(lamp.emissive.equals(home),reduced);
        if(!reduced)assert(lamp.emissive.b>lamp.emissive.g);
      }
      if(frame===109)assert(lamp.emissive.r>lamp.emissive.b,'warm reply');
      if([34,72,148].includes(frame))assert(lamp.emissive.equals(home),'teal restored');
    }
  }
  console.log('PASS hand signal, walking pose, reduced motion and idle colour');
}
const {buildStory}=await moduleAt('story.js');
const {findPath,clearLine}=await moduleAt('kit/nav.js');
const {save}=await moduleAt('save.js');
const {readCard,counter,deliveryRoute,routeLines,rememberedCast,signals}=await moduleAt('city/word-duel.js');
for(const route of [null,...Object.keys(routeLines)]){
  for(const force of Object.keys(signals)){
    const idea=rememberedCast(force,route);
    assert(counter(force,readCard(idea)).ok,force+' failed to remember '+idea);
  }
}
for (const [force,phrase,ok] of [
  ['glare','an invisible glass wall',false],['glare','a shadow over the ink',true],
  ['glare','shield the bells',true],['hush','make bells',true],
  ['glare','a fortune',false],['glare','a pane of glass that does not let light through',true],
  ['glare','without a polished mirror',false],['glare','a parasol over the bells',true],
  ['hush','a blanket around the bell',false],['hush','a bronze gong to break the silence',true],
  ['hush','a human statue',false],['hush','a drum that cannot make a sound',false],
  ['hush','make the bells vibrate together',true],['hush','a humming swarm of bees',true],
  ['gale','a tiny paperweight',false],['gale','a post that cannot budge',true],
  ['gale','a tier of glass',false],['gale','tie the bells down',true],
  ['glare','no mirror',false],['glare','a reflecting lake',true],
  ['gale','a lattice of tiny holes',true],['gale','a flimsy paper anchor',false],
  ['gale','a heavy anchor',true],['hush','a silent drum',false],
  ['hush','a giant vibrating harp',true],['hush','xyzzy',false],
  ['hush','Follow my lights',true],['hush','a silent lantern',true],
  ['hush','send a message in sign language',true],['hush','glowing letters',true],
  ['hush','a swarm of fireflies',true],['hush','a light blanket',false],
  ['hush','without lights',false],['hush','no sign language',false],
  ['hush','morse code',true],['hush','wave a flag',true],
  ['glare','a silent lantern',false],['gale','a beacon',false],
]) assert.equal(counter(force,readCard(phrase)).ok,ok,phrase);
for(const [phrase,route] of [['a paper kite','kite'],['wings','lift'],['a woven net','canopy'],['a song','music']])
  assert.equal(deliveryRoute(phrase,''),route,phrase);
const mode=process.argv[3]??'chase';
assert(Object.hasOwn(routeLines,mode));

// A deterministic stand-in for browser speech. No permission request or real recording.
let mic;
if(mode==='music')win.SpeechRecognition=class {
  start(){mic=this}
  stop(){this.stopped=true}
  finish(transcript){this.onresult({results:[{0:{transcript},isFinal:true}]})}
};
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,844/390,.1,500);
const mira=new T.Group();mira.name='Mira';mira.position.set(5.3,.13,-10.95);scene.add(mira);
const z=new T.Vector3(-1.2,.13,5.6);
camera.position.set(-1,2.3,9); camera.lookAt(0,1,0);camera.updateMatrixWorld();
// Use the built cast, spoken substitutions and effect playback rates. Only
// serve the local manifest, without decoding audio or loading external assets.
const manifest=fromBuild('../voice/manifest.json');
const track=process.argv[4]??(existsSync(manifest)?'recorded':'silent');
assert(['recorded','silent'].includes(track));
let voice=null;
if(track==='recorded'){
  const {createVoice}=await moduleAt('kit/voice.js');
  const {FIRST_WORDS_CAST:cast,FIRST_WORDS_DIRECTION:direction,FIRST_WORDS_SPOKEN:spoken}=await moduleAt('worlds/first-words-voice.js');
  const data=JSON.parse(readFileSync(manifest,'utf8')),original=globalThis.fetch;
  try {
    globalThis.fetch=async url=>{
      assert.equal(url,'/voice/manifest.json');
      return {ok:true,json:async()=>data};
    };
    voice=createVoice(cast,{base:'/voice/',audio:()=>null,spoken,direction});
    await voice.ready;
    assert(voice.count>0);
  } finally { globalThis.fetch=original; }
}
// Simulate how long each caption can block a prompt, including the half
// second after speech. The guide's priority queue and read holds need live QA.
const captions=new Map(),timings=[];
let clock=0;
function bark(who,text,sec){
  const d=voice?.duration(who,text)??0;
  const until=clock+Math.max(sec||2.2+text.length*.055,d?d+.5:0);
  captions.set(who,{text,until});
  timings.push({who,text,d,at:clock,until});
  return d;
}
function barkOf(who){
  const b=captions.get(who);
  return b && b.until>clock?b.text:'';
}
const seen=new Set();
const guide=new Proxy({thinkOnce(id){if(seen.has(id))return false;seen.add(id);return true},overlay:new Proxy({},{get:()=>noop}),barkOf,bark,speaking:()=>false,say(t,c){this.choices=c},setAction(a,f){this.action=a;this.act=f},setGoal(t){this.goal=t},stars:(t,rows,f)=>{f?.()}},{get:(o,k)=>k in o?o[k]:/^(?:cardOpen|thinking|barking|speakingNow|blocked|active|busy|open|speaker|voiceActive|acting)$/.test(k)?false:noop});
const shifts=new Set();
let compass=null,arrowOnly=false;
guide.setBeacon=(point,edge=false)=>{compass=point?.clone()??null;arrowOnly=edge};
const stick={x:0,y:0};
// A collision fixture for the spark stretch. These are the portal jambs,
// frame feet, bell bot, awning support and beds in facade.ts and story.ts.
// Use the game's own player radius and pocket filling. No GLBs or crowd.
const court=await moduleAt('facade.js'),foot=new T.Vector3();
for(const box of [[-2.3,-1.225,-5.28,-3.52],[3.425,4.5,-5.28,-3.52]])court.addSolidBox(...box);
for(const circle of [[-.25,-2.1,.26],[2.75,-2.1,.26],[3.35,-2.1,.36],[-2.35,-.1,.18],
                     [6.13,3.55,1.65],[-5.8,-9.2,1.65],[6.17,-9.1,1.45]])court.addSolidCircle(...circle);
let gardenActive=false;
let seat=null,maxLean=0;
const opts={zipNote:reply=>lights.push(reply),zipShift:(name,on)=>{if(on)shifts.add(name)},onEvent(e){save.decidedBefore(e.activity,e.decision);save.logEvent(e)},host,guide,camera,zip:()=>z,teleport:(x,z0)=>z.set(x,.13,z0),aspect:()=>844/390,dim:noop,addBox:()=>({}),removeBox:noop,solid:noop,addWalk:noop,walkable:()=>true,ride:(p,yaw,lean=0)=>{seat=p?.clone()??null;maxLean=Math.max(maxLean,Math.abs(lean))},input:()=>stick,enterIsland:noop,reduced:()=>false};
opts.walkable=Object.assign((x,y)=>!gardenActive||court.walkable(foot.set(x,.13,y)),{
  clearSolids:(a,b)=>!gardenActive||court.clearSolids(a,b)
});
if(mode==='chase'){
  // Recorded speech changes the approach by millimetres. A near tangent
  // escaped the 5 cm checks at the left post. Check independently at 1 mm.
  gardenActive=true;
  let point=[.3437264114551618,-2.2376991932391057];
  const target=[.40000000000000036,-1.090488115003832];
  assert(!court.clearSolids(point,target));
  const detour=findPath(opts.walkable,point,target);
  assert(detour?.length>1);
  for(const next of detour){
    assert(clearLine((x,z)=>opts.walkable(x,z),point,next,.001));
    point=next;
  }
  assert.deepEqual(point,target);
  assert(!court.clearSolids([-3,-4],[0,-4]));
  assert(court.clearSolids([-3,-6],[0,-6]));
  gardenActive=false;
}
let currentScene=scene, story=buildStory(scene,opts);
function advance(dt){clock+=dt;story.tick(dt)}
const tick=s=>{for(let i=0;i<Math.round(s*30);i++)advance(1/30)};
const act=re=>{assert.match(guide.action??'',re);guide.act()};
story.start();
// The outlook opens to the right of the skiff. Sample the unobstructed
// camera frusta only. This harness does not load the foreground GLBs.
const school=scene.getObjectByName('Flight school');
const student=school.getObjectByName('Flight lesson'), gallery=school.getObjectByName('Sun galleries');
const firstLap=student.position.clone();
const shade=scene.getObjectByName('Bakery wing');
assert.equal(shade.morphTargetInfluences[0],0);
if(mode==='chase'){
  // Both extremes and every blend between them leave headroom at the shop.
  shade.updateWorldMatrix(true,false);
  const open=shade.geometry.attributes.position, tucked=shade.geometry.morphAttributes.position[0];
  const rib=new T.Vector3();
  for(let i=0;i<open.count;i++){
    if(open.getZ(i)===0)assert.equal(tucked.getZ(i),0);
    for(const surface of [open,tucked])
      assert(rib.fromBufferAttribute(surface,i).applyMatrix4(shade.matrixWorld).y>2.5);
  }
  const {dressFestival}=await moduleAt('city/festival.js');
  const quiet=dressFestival(new T.Scene());
  quiet.shade(1,true);
  const still=quiet.booth.getObjectByName('Bakery wing');
  assert.equal(still.morphTargetInfluences[0],0);
  assert(still.material.color.r<1);
  const eye=new T.PerspectiveCamera(56,16/9,.08,650);
  const shell=school.getObjectByName('Three wind catchers');
  school.updateWorldMatrix(true,true);
  const pos=shell.geometry.attributes.position, point=new T.Vector3();
  for(const [x,y,z0] of [[-1,2.3,9],[1,2.3,-9],[3,5,-19]]){
    eye.position.set(x,y,z0);eye.lookAt(x,y-.15,z0-1);eye.updateMatrixWorld();
    const frame=new T.Box3();
    for(let i=0;i<pos.count;i++)
      frame.expandByPoint(point.fromBufferAttribute(pos,i).applyMatrix4(shell.matrixWorld).project(eye));
    assert(frame.min.x>0 && frame.max.x<1 && frame.min.y> -1 && frame.max.y<1 && frame.max.z<1);
  }
  // Check the pupil's whole turns, including the return past the lower roof.
  const study=new T.Scene(), {buildFlightSchool}=await moduleAt('city/flight-school.js');
  const lesson=buildFlightSchool(study), flyer=study.getObjectByName('Flight lesson');
  const tri=new T.Triangle();
  let clear=Infinity;
  for(let i=0;i<380;i++){
    lesson.tick(.05,false,true);
    assert(flyer.quaternion.toArray().every(Number.isFinite));
    for(let j=0;j<pos.count;j+=3){
      tri.setFromAttributeAndIndices(pos,j,j+1,j+2);
      tri.closestPointToPoint(flyer.position,point);
      clear=Math.min(clear,point.distanceTo(flyer.position));
    }
  }
  const wing=flyer.children[0].geometry.attributes.position;
  let reach=0;
  for(let i=0;i<wing.count;i++)reach=Math.max(reach,point.fromBufferAttribute(wing,i).length());
  assert(clear>reach,'unfolded suit clears the school');
  assert(flyer.position.distanceTo(firstLap)<.001);
  lesson.tick(.05,true,true);assert(!flyer.visible);
  console.log('PASS school framing, reduced motion and flight lesson, centre clearance',clear.toFixed(2));
}
tick(6);
assert(student.visible && student.position.distanceTo(firstLap)>1);
assert.equal(guide.goal,'Catch Mira’s page');
if(mode==='chase') z.fromArray(story.cityRun.letter).setY(.13);
if(mode==='music') story.offerCreation('a little bell','sound',z);
const letterAt=new T.Vector3().fromArray(story.cityRun.letter);
if(mode==='lift') story.offerCreation('wings','carry',letterAt);
if(mode==='kite') story.offerCreation('a paper kite','carry',letterAt);
if(mode==='canopy') story.offerCreation('a woven net','span',letterAt);
if(mode==='bloom'){
  act(/bloom/);tick(1.8);
  z.set(-.35,.13,1.2);tick(.4);act(/Say.*bloom/);
}
tick(3);
assert.equal(story.cityRun.delivered,mode);
assert(shifts.has('cage'),'letter triggered Zip’s catching hand');
if(mode==='bloom'){
  const k=story.debug.morning.wind.find(w=>w.word==='kite');
  z.set(k.at[0],.13,k.at[2]);tick(.3);act(/kite/);tick(2);
  z.set(3.9,.13,-10.6);tick(.4);act(/Say.*kite/);tick(3);
}
z.set(3.4,.13,-8.6);tick(1.2);
for(let i=0;i<70&&!guide.action;i++)tick(.2);
act(/lantern/);tick(2);
z.set(2.45,.13,-10.04);tick(.7);act(/lantern/);tick(10);
assert(story.debug.morning.done);
guide.act();tick(.6);
function chip(dataset){
  const tray=host.children.filter(x=>x.className?.includes('tray')&&x.listeners.click).at(-1);
  const button=Object.assign(new Tag('button'),{dataset});
  tray.listeners.click({target:{closest:()=>button},stopPropagation:noop});
}
function spell(expected,...words){
  for(const w of words)chip({w});
  tick(.5);chip({act:'cast'});tick(12);
  assert.equal(win.__vlEngine.last?.outcome,expected);
}
spell('wrong-way');
spell('awake','Blossom');
const presses=new Set();
let foldSeen=false, darkSchool=false;
let walked=0,landedAhead=false,hopCount=0;
// Walk to the same beacon the player sees. Follow a new route after the hop
// and keep the previous route between updates, as the main loop does.
function pursue(){
  const step=1/30;
  gardenActive=true;
  let path=[],last=null;
  for(let f=0;f<600 && story.guiding;f++){
    assert(compass && arrowOnly,'the loose spark has one marker and a compass');
    const from=[z.x,z.z],to=[compass.x,compass.z];
    if(!last||last.distanceToSquared(compass)>2.25||f%9===0){
      path=findPath(opts.walkable,from,to);
      assert(path?.length,'walkable path to the spark');
      last=compass.clone();
      story.setLightPath([from,...path]);
    }
    const state=story.debug;
    if(state.hops===1 && Math.hypot(state.spark[0]-compass.x,state.spark[2]-compass.z)>2)landedAhead=true;
    hopCount=Math.max(hopCount,state.hops);
    const [x,y]=path[0],dist=Math.hypot(x-z.x,y-z.z);
    const stride=Math.min(dist,(mode==='music'?5:3.4)*step);
    if(dist>0){
      z.x+=(x-z.x)*stride/dist;z.z+=(y-z.z)*stride/dist;
      walked+=stride;
      assert(clearLine(opts.walkable,from,[z.x,z.z]),JSON.stringify({f,from,path,next:[z.x,z.z],obstacles:court.solidsNear?.(z.x,z.z,1)}));
    }
    if(dist<=stride && path.length>1)path.shift();
    advance(step);
  }
  assert(!story.guiding,'the chase ends on foot');
  gardenActive=false;
}
for(let i=0;i<520 && story.beat!=='skiff';i++){
  tick(.25);
  if(story.beat==='attack' && !student.visible && gallery.material.color.r<.35 && shade.morphTargetInfluences[0]>.95)darkSchool=true;
  if(story.beat==='attack' && scene.getObjectByName('Mira’s festival letter').visible)foldSeen=true;
  if(guide.action && !presses.has(guide.action) && /shield|reach|push|call mira/i.test(guide.action)){
    presses.add(guide.action);guide.act();
  }
  if(story.guiding)pursue();
}
const threats=timings.filter(x=>x.who==='Warden');
assert.equal(threats.length,6); // (task WC1: his case on the city: the arrival, the question, the offer, the take, Hush, "You do not know either.")
assert(threats.every(x=>track==='recorded'?x.d>0:x.d===0));
for(let i=1;i<threats.length;i++){
  const previous=threats[i-1];
  assert(threats[i].at>=previous.at+previous.d,'Warden interrupts '+previous.text);
}
console.log('PASS',track,'attack, Warden clip lengths',threats.map(x=>x.d.toFixed(2)).join(', '));
assert.equal(presses.size,4);
assert(walked>2 && hopCount===1 && landedAhead,'the landing cue moves before the player catches up');
console.log('PASS spark chase, walked',walked.toFixed(2),'m, intercepted one hop');
assert(foldSeen);
assert(darkSchool,'the attack reaches the school');
assert(motif(.6),'the letter has three notes');
assert(motif(.33),'the farewell reprises those notes softly');
assert.equal(story.beat,'skiff');tick(10); // Includes the catch shot, coil thought and reply.
assert.equal(shade.morphTargetInfluences[0],0);
assert(student.visible && gallery.material.color.r>.6,'classes resume after Mira saves the city');
assert.deepEqual(lights,[false,false,true]);
const pairs=pitches.flatMap((p,i)=>p===392 && pitches[i+1]===329.63?[i]:[]);
assert.equal(pairs.length,2,'the theft and the Stream share a falling interval');
assert.equal(pitches[pairs[1]+2],{music:659.25,bloom:587.33,chase:523.25,canopy:440,kite:783.99,lift:880}[mode],'Zip improvises from the catch');
function take(word){
  const p=story.debug.wordsAt.find(a=>a.word===word);
  if(p)z.set(p.at[0],.13,p.at[2]);
  tick(.4);
  for(let i=0;i<80&&!story.debug.carried.includes(word);i++){
    if(guide.action?.startsWith('Catch')){guide.act();tick(2)}
    tick(.25);
  }
  tick(3);
}
function outlook(){z.set(2.4,.13,-10.3);tick(3)}
take('rise');take('Skiff');outlook();
if(!story.debug.carried.includes('Skiff')){act(/Skiff/);tick(3)}
act(/engine/);tick(1);
spell('rises-and-hangs','Skiff','rise');
take('toward');spell('wrong-way','toward');
outlook();take('to');chip({act:'clear'});
spell('unfinished','Skiff','rise','to');
spell('awake','Blossom');tick(3);
guide.choices.find(c=>c.label.includes('Board')).act();tick(.4);
const duel=()=>story.cityRun.duel;
assert(duel().active);
const sealStart=notes.length;
const stage=scene.getObjectByName('The three moorings');
const iris=stage.getObjectByName('Warden iris');
const bolt=stage.getObjectByName('Mooring beam');
assert(stage.visible && bolt.visible && stage.getObjectByName('Glare corona').visible);
stage.updateMatrixWorld(true);
for(const aspect of [390/844,844/390,16/9,1]){
  opts.aspect=()=>aspect;
  const shot=story.shot;
  const lens=new T.PerspectiveCamera(aspect<.8?66:56,aspect,.08,650);
  lens.position.copy(shot.pos);lens.lookAt(shot.look);lens.updateMatrixWorld();
  const project=(object,y=0)=>object.localToWorld(new T.Vector3(0,y,0)).project(lens);
  const pupil=project(iris);
  const clearance=pupil.distanceTo(project(iris,.4));
  // Sample the entire bolt centreline in screen space rather than testing just the origin.
  for(let i=0;i<=16;i++){
    const v=project(bolt,i/16-.5);
    assert(Math.hypot(v.x-pupil.x,v.y-pupil.y)>clearance,'glare crossed pupil at '+aspect);
  }
  for(const x of [-4.48,4.48]){
    const p=new T.Vector3(x,3.4,-30.4).project(lens);
    assert(Math.abs(p.x)<1 && Math.abs(p.y)<.55,'bell frame '+aspect);
  }
}
opts.aspect=()=>844/390;
function cast(text){
  selectors.get('input').value=text;
  selectors.get('form').listeners.submit({preventDefault:noop});
  tick(3);
}
const lightMemory=selectors.get('[data-memory="Follow my lights"]');
assert(lightMemory.hidden);
assert.match(selectors.get('p').textContent,/Silence, please/);
tick(2);assert.match(selectors.get('p').textContent,/In what key/);
assert.equal(duel().elapsed,0);
tick(2);
const cells=stage.getObjectsByProperty('name','Voice cells');
assert.equal(cells.length,3);
const span=o=>{
  let max=0;
  for(let i=0;i<o.count;i++)max=Math.max(max,Math.abs(o.instanceMatrix.array[i*16+12]));
  return max;
};
assert(span(cells[0])<.75);
cast('a clear glass wall');
assert.deepEqual(duel().freed,[]);
tick(15);assert(duel().held);
assert.match(selectors.get('p').textContent,/Context full/);
assert.deepEqual(duel().freed,[]);
const elapsed=duel().elapsed;tick(14);assert.equal(duel().elapsed,elapsed);
selectors.get('[data-time]').onclick();
selectors.get('input').focus();tick(4);assert(Math.abs(duel().elapsed-elapsed-1)<.05);
const split=mode==='music';
if(split){
  const voice=selectors.get('[data-mic]');
  voice.onclick();story.suspendVoice();assert(mic.stopped);
  mic.finish('a mirror');assert.equal(duel().result,null);
  voice.onclick();mic.onerror({error:'not-allowed'});
  assert.match(selectors.get('p').textContent,/unavailable/);
  voice.onclick();mic.finish('a diamond prism');tick(3);
}else if(mode==='bloom'){
  const tune=selectors.get('[data-help]');
  tune.onclick();tick(.2);
  assert.equal(selectors.get('p').textContent,signals.glare.clue);
  selectors.get('input').value='my own idea';tune.onclick();
  assert.equal(selectors.get('input').value,'my own idea');
  selectors.get('input').value='';tune.onclick();
  const memory=selectors.get('input').value;
  assert.match(memory,/flowers/);cast(memory);
}else cast('a polished mirror');
assert(span(cells[0])>1.4,'nanobots unfolded from lip to wings');
assert.deepEqual(duel().freed,['glare']);
assert.equal(duel().force,split?'hush':'gale');
if(mode!=='chase'){
  const checkpoint=save.loadVerified();
  assert.equal(checkpoint?.at,'skiff');
  const fresh=new T.Scene();
  fresh.add(mira.clone());
  if(mode==='canopy')opts.reduced=()=>true;
  currentScene=fresh;captions.clear();story=buildStory(fresh,opts);
  story.start(checkpoint.at);tick(.5);
  assert.equal(story.cityRun.delivered,mode);
  assert.deepEqual(duel().freed,['glare']);
  assert.equal(duel().force,split?'hush':'gale');
}
const song='a chorus of frogs',net='a lattice of vines';
const signalRoute=['music','kite','canopy'].includes(mode);
function exchange(){
  assert.equal(duel().force,'hush');
  assert(!lightMemory.hidden);
  assert.match(selectors.get('p').textContent,/asked me to take her/);
  tick(2.1);
  assert.match(selectors.get('p').textContent,/asked me to follow/);
  assert.equal(duel().elapsed,0);
}
function checkFraming(obj){
  const centre=obj.getWorldPosition(new T.Vector3());
  for(const aspect of [844/390,16/9,4/3]){
    opts.aspect=()=>aspect;
    const shot=story.shot;
    const lens=new T.PerspectiveCamera(56,aspect,.08,650);
    lens.position.copy(shot.pos);lens.lookAt(shot.look);lens.updateMatrixWorld();
    const point=centre.clone().project(lens);
    assert(Math.abs(point.x)<.91 && Math.abs(point.y)<.81 && Math.abs(point.z)<1,
      obj.name+' at '+aspect+' off screen '+point.toArray());
  }
  opts.aspect=()=>844/390;
}
function sendSignal(){
  if(mode==='music'){
    selectors.get('[data-mic]').onclick();mic.finish('sign language');
  }else if(mode==='kite'){
    selectors.get('[data-recall]').onclick();lightMemory.onclick();
  }else{
    selectors.get('input').value='a silent lantern';
    selectors.get('form').listeners.submit({preventDefault:noop});
  }
  tick(.8);
  assert.equal(duel().result.form,'signal');
  assert.match(selectors.get('h2').textContent,/see your lights/);
  const bird=currentScene.getObjectByName('Swallow at the seal');
  assert(bird.visible && bird.parent.visible && bird.parent.parent.visible);
  const marks=bird.parent.children.slice(1);
  assert.equal(marks.length,5);
  checkFraming(bird);
  if(mode==='canopy')assert(marks.every(m=>m.scale.y>.1),'quiet signal');
  else assert(marks[0].scale.y>0 && marks[4].scale.y===0);
  tick(.4);assert(marks.every(m=>m.scale.y>.1));
  assert.equal(save.kept('mooring').duel.signal,true);
  tick(1.8);
}
if(mode==='bloom'){
  selectors.get('[data-recall]').onclick();
  assert.equal(selectors.get('.sky-words').hidden,false);
  selectors.get('memory-kite').onclick();tick(3);
}else if(split){exchange();sendSignal();assert(lightMemory.hidden);}
else cast(net);
assert.equal(duel().freed.length,2);
if(!split)exchange();
cast('a glass wall');
assert.equal(duel().freed.length,2);
if(!split && signalRoute)sendSignal();else cast(split?net:song);
assert.equal(duel().signal,signalRoute);
assert.equal(story.beat,'fly');
assert.deepEqual(notes.slice(sealStart).filter(([,v])=>v===1).map(([p])=>p),[0,2,4]);
assert(!selectors.get('input').value);
assert.equal(save.kept('mooring').duel.freed.length,3);
assert.equal(save.kept('mooring').inSeal,true);
assert(!JSON.stringify(save.kept('mooring')).includes('polished'));
if(mode==='music'){
  // Interrupt the crossing itself. Continue must not bind the bells again.
  const resumed=new T.Scene();resumed.add(mira.clone());
  currentScene=resumed;captions.clear();story=buildStory(resumed,opts);story.start(save.loadVerified().at);tick(.5);
  assert.equal(story.beat,'fly');assert(!duel().active);
}
tick(.8);
const escort=currentScene.getObjectByName('Mira’s paper swallow');
assert.equal(escort.visible,signalRoute);
if(signalRoute)assert(escort.scale.x>1 && escort.position.toArray().every(Number.isFinite));
if(signalRoute)checkFraming(escort);
tick(1.3);
if(signalRoute)checkFraming(escort);
tick(2.7);assert(!escort.visible);
// Fly the normal line and steer up and off the wall on the same saved routes.
const sheet=currentScene.getObjectByName('Lake face'), spray=currentScene.getObjectByName('Carve spray');
assert(sheet && spray);
const flight=win.__vlFlight;
const carves=['music','kite','canopy'].includes(mode);
const fps=mode==='music'?60:mode==='canopy'?20:30;
let airtime=0, turns=0, wet=0, drops=0, maxHeight=-Infinity, obstructed=0;
const ray=new T.Raycaster(), v=new T.Vector3();
sheet.updateWorldMatrix(true,false);
const flightSchool=currentScene.getObjectByName('Flight school');
assert.equal(flightSchool.getObjectByName('Flight lesson').visible,mode!=='canopy');
// The lake wraps around the city, so its overall box includes open air.
const schoolBox=new T.Box3().setFromObject(flightSchool,true).expandByScalar(2);
const patch=new T.Triangle(), indices=sheet.geometry.index.array;
for(let i=0;i<indices.length;i+=3){
  patch.setFromAttributeAndIndices(sheet.geometry.attributes.position,indices[i],indices[i+1],indices[i+2]);
  for(const p of [patch.a,patch.b,patch.c])p.applyMatrix4(sheet.matrixWorld);
  assert(!schoolBox.intersectsTriangle(patch),'school clears the sky lake');
}
const {tickWater}=await moduleAt('kit/water.js');
const sky={sunDir:new T.Vector3(-1,2,2),sunColor:new T.Color(0xffebcb),hemiSky:new T.Color(0x9bcfff)};
tickWater(4,sky);
assert(sheet.material.uniforms.uSunDir.value.distanceTo(sky.sunDir.clone().normalize())<.001);
assert(sheet.material.uniforms.uSunCol.value.equals(sky.sunColor));
const height=sheet.geometry.attributes.position;
for(let i=0;i<height.count;i++)assert(Number.isFinite(height.getY(i)));
sheet.geometry.computeBoundingSphere();
assert(Number.isFinite(sheet.geometry.boundingSphere.radius));
assert(currentScene.getObjectByName('Crossing the sky lake').visible);
tickWater(5,{...sky,sunIntensity:1.85});
assert(sheet.material.uniforms.uSunCol.value.equals(sky.sunColor.clone().multiplyScalar(.5)));
tickWater(6,{...sky,sunIntensity:3.7});
// Follow main.ts's eased camera through the prompt and the first few jumps.
const pilot=currentScene.getObjectByName('Crossing the sky lake');
const fish=currentScene.getObjectByName('Flying fish');
const lens=new T.PerspectiveCamera(56,16/9,.08,650);
const gaze=flight.shot.look.clone(), at=new T.Vector3(), matrix=new T.Matrix4();
lens.position.copy(flight.shot.pos);
let pilotSeen=0, shoalSeen=0, peakCount=0, distance=Infinity, foamInAir=false;
const inView=p=>{
  const ndc=v.copy(p).project(lens);
  if(Math.abs(ndc.x)>.96||Math.abs(ndc.y)>.92||Math.abs(ndc.z)>1)return false;
  ray.set(lens.position,v.subVectors(p,lens.position).normalize());
  ray.far=lens.position.distanceTo(p)-.13;
  return !ray.intersectObject(sheet,false).length;
};
let steering=1,launchY=0,climb=0,aloft=false;
for(let i=0;i<24*fps && flight.active;i++){
  const f=flight.state;
  if(f.distance>120)break;
  if(f.side>8.7)steering=-1;
  if(f.side<1)steering=1;
  stick.x=carves && f.distance<98 ? steering : 0;
  advance(1/fps);
  const surf=flight.state.surf;
  assert(seat && surf && Number.isFinite(seat.y));
  if(surf.airborne && !aloft)launchY=seat.y;
  if(surf.airborne)climb=Math.max(climb,seat.y-launchY);
  aloft=surf.airborne;
  airtime+=Number(surf.airborne)/fps;
  turns=surf.turns;wet=surf.meters;
  drops=Math.max(drops,spray.count);maxHeight=Math.max(maxHeight,seat.y);
  const shot=flight.shot,k=Math.min(1,shot.rate/fps);
  lens.position.lerp(shot.pos,k);gaze.lerp(shot.look,k);
  lens.lookAt(gaze);
  if(!opts.reduced())lens.rotateZ(shot.roll);
  lens.updateMatrixWorld(true);
  if(pilot.visible)distance=Math.min(distance,seat.distanceTo(pilot.position));
  peakCount=Math.max(peakCount,fish.count);
  const {uHull,uTrail}=sheet.material.uniforms;
  if(surf.airborne && uHull.value.w<.05 && uTrail.value.some(p=>p.y>.9))foamInAir=true;
  assert(uHull.value.z>=0 && uHull.value.z<.81);
  if(i%Math.ceil(fps/5)===0){
    if(pilot.visible && flight.state.distance>=40 && inView(pilot.position))pilotSeen++;
    for(let j=0;j<fish.count;j++){
      fish.getMatrixAt(j,matrix);at.setFromMatrixPosition(matrix);
      assert(at.toArray().every(Number.isFinite));
      if(inView(at)){shoalSeen++;break;}
    }
    const eye=lens.position;
    ray.set(eye,v.subVectors(seat,eye).normalize());
    ray.far=eye.distanceTo(seat)-.12;
    if(ray.intersectObject(sheet,false).length)obstructed++;
  }
}
stick.x=0;
console.log('SURF',mode,{fps,turns,wet,airtime,climb,drops,maxHeight,obstructed,pilotSeen,distance,shoalSeen,peakCount,foamInAir,maxLean});
assert.equal(obstructed,0,'water between skiff and camera');
assert(pilotSeen>=2,'the other rider stays visible at the surf cue');
assert(distance>3,'room to pass the other rider');
if(carves){
  assert(maxLean>.1 && maxLean<.55 && foamInAir,'bank and leave a wake behind');
  assert(peakCount===7 && shoalSeen>=3,'a visible shoal meets the jump');
  assert(!aloft && climb>.5 && turns>=1 && wet>12 && airtime>.8 && maxHeight>14,'carve, lift and land');
  assert.equal(drops===0,mode==='canopy','spray respects reduced motion');
}else assert.equal(turns+airtime+wet+drops+peakCount+maxLean,0,'surfing remains optional');
tick(150);
assert.equal(seat,null);
assert(!currentScene.getObjectByName('Flying fish'));
assert(!currentScene.getObjectByName('Lake face'),'lake released at landing');
assert.equal(story.beat,'isle');
assert(shifts.has('wings') && shifts.has('chest'),'Zip changed form on the crossing');
const greet=guide.choices.find(c=>c.label==='OK');
assert(greet,'Blossom gate greeting');
greet.act();
assert(!win.__vlLab.queue.includes('pulse'),'arrival belongs to the island');
assert.equal(win.__vlLab.flag,1,'the encounter cannot manufacture an anomaly');
assert.equal(save.loadVerified()?.at,'land');
assert(motif(.72),'arrival resolves the letter motif');
assert.equal(save.kept('mooring').inSeal,false);
assert(!story.cityRun.duel.active);
console.log('PASS',mode,'through skiff, two misses, time hold, slow typing,',mode==='chase'?'continuous run':'checkpoint resume',duel().freed,'and verified Blossom landing');
