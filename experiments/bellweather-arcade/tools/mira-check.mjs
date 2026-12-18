// Run after the module build. Exercises actual scene logic without a browser or asset downloads.
// node tools/mira-check.mjs [path-to-build]
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
const fromBuild = name => resolve(process.argv[2] ?? 'out', 'src', name);
const moduleAt = name => import(pathToFileURL(fromBuild(name)).href);
const three = createRequire(fromBuild('mira-light.js')).resolve('three');
const T = await import(pathToFileURL(resolve(three, '..', 'three.module.js')).href);
const { buildMiraLight } = await moduleAt('mira-light.js');
const { collectFaders, fadeOccluders } = await moduleAt('occluders.js');

// Only the synchronous animation and interaction code runs here. No renderer, audio or real DOM.
globalThis.window={__vlSearch:'?quality=high&portal=1'};
globalThis.location={search:window.__vlSearch,href:'http://local.invalid/',hostname:'local.invalid'};
globalThis.document={baseURI:location.href,createElement:()=>({getContext:()=>new Proxy({},{get:(_,key)=>()=>({addColorStop(){},width:50})})})};
globalThis.fetch=()=>new Promise(()=>{}); // No assets or network in the geometry check.
T.FileLoader.prototype.load = () => {};


// A figure occluding Zip should regain full opacity immediately on a directed cut.
const scene=new T.Scene(), camera=new T.PerspectiveCamera(52,844/390,.1,500);
const zip=new T.Vector3(0,0,-2), mira=new T.Group();
mira.userData.fade={halfW:.4,y0:0,y1:1.9,dither:true};
mira.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()));
scene.add(mira);
camera.position.set(0,1.4,2.8);camera.lookAt(0,1,0);camera.updateMatrixWorld();
const list=collectFaders(scene);
for(let i=0;i<10;i++)fadeOccluders(list,camera,zip,.08,false);
assert(list[0].o<.5);
mira.userData.shotSubject=true;
fadeOccluders(list,camera,zip,.016,false);
assert.equal(list[0].o,1);assert.equal(mira.children[0].material.opacity,1);
mira.userData.shotSubject=false;fadeOccluders(list,camera,zip,.08,false);
assert(list[0].o<.6); console.log('PASS follow occlusion, immediate opaque actor, return to follow');

// Follow the first corner even when the first path sample is at Zip's feet.
const light=buildMiraLight(scene), bird=scene.getObjectByName('Mira’s paper swallow');
const palm=new T.Vector3(3.6,1.5,-10.7), goal=new T.Vector3(-2,.13,1.5);
zip.set(4.2,.13,-9.85);
for(const reduced of [true,false])for(const fps of [20,60,120]){
 for(const mode of ['morning','farewell','guide']){
  let peak=0;
  for(let i=0;i<fps*(mode==='morning'?7:2.3);i++){
   light.fly(mode,1/fps,reduced,zip,palm,goal,[[4.2,-9.85],[4.2,-9.22],[2.2,-8.25],[-2,1.5]]);
   bird.updateMatrixWorld(true);bird.traverse(n=>assert(n.matrixWorld.elements.every(Number.isFinite)));
   if(mode==='farewell' && i===Math.floor(fps*.65))assert(bird.position.distanceTo(palm)<.12);
   if(mode==='morning' && i===fps*3)assert(light.callAt());
   peak=Math.max(peak,bird.scale.x);
  }
  assert(peak>.65);
  if(mode!=='guide')assert(bird.scale.x<.01);
  else {assert(Math.abs(bird.position.x-2.2)<.08); assert(Math.abs(bird.position.z+8.25)<.08)}
 }
 light.hide();assert(!bird.visible && !light.callAt());
}
console.log('PASS first letter, handoff, path around corner, reduced motion, 20/60/120 Hz');

// Alternate player input on one portal to catch stale state on replay.
const {buildWardenPortal}=await moduleAt('portal/warden-portal.js');
const {WARDEN_RING}=await moduleAt('worlds/first-words-portal.js');
const ring=buildWardenPortal(scene,{camera,ground:.13});
const halfZ=WARDEN_RING.radius*Math.abs(WARDEN_RING.face[0])/Math.hypot(...WARDEN_RING.face);
assert(WARDEN_RING.at[1]-halfZ>-11.86);
for(const reply of [true,false])for(const fps of [20,60,120]){
 mira.position.set(3.6,.13,-10.95);mira.visible=true;
 ring.start(mira,[new T.Vector3(-2,1.6,-8)]);
 let cross=false,reach=false,done=false,answer=false;const shots=new Set();
 for(let i=0;i<fps*21;i++){
   const state=ring.film(1/fps),shot=ring.shot(4.7);
   if(shot)shots.add(shot.id);
   assert(mira.position.toArray().every(Number.isFinite));
   if(!ring.through)assert(mira.position.z>-11.86);
   if(ring.reachable()&&!reach){reach=true; if(reply)ring.reach()}
   if(mira.visible&&mira.userData.answering){assert(ring.through);answer=true}
   if(ring.through)cross=true;
   if(state==='resume'){done=true;break}
 }
 assert(cross && reach && done);assert.equal(answer,reply);
 assert.deepEqual([...shots],[20,21,22]);ring.end();assert(!mira.userData.answering);assert(mira.parent===scene);
 console.log('PASS ring clears rail, Reach, all shots, transfer into hall, exit and restore at',fps,'Hz, player reached:',reply);
}

// Both targets project to the same coordinates. Dispatch to the actual capture handlers.
const handlers={};
window.addEventListener=(k,f)=>handlers[k]=f;
window.removeEventListener=()=>{};
globalThis.Element=class {
 constructor(button=false){this.button=button;this.style={};this.classList={add(){},remove(){},toggle(){}};}
 addEventListener(){} appendChild(){} setAttribute(){} focus(){} closest(sel){return this.button&&sel.includes('button')?this:null}
 getBoundingClientRect(){return {top:0,left:0,width:844,height:390}}
};
const cv=document.createElement;
document.createElement=k=>Object.assign(new Element(),cv(k));
const {buildDream}=await moduleAt('dream/dream.js');
const host=new Element(),dream=buildDream({scene,camera,host,guide:{bark(){}},tier:'high',zip:()=>zip,zipYaw:()=>0,walkable:()=>true,groundY:()=>0,lift(){},ride(){},free:()=>true});
camera.position.copy(zip).add(new T.Vector3(0,.85,3));camera.lookAt(zip.clone().add(new T.Vector3(0,.85,0)));camera.updateMatrixWorld(true);
for (const button of [true,false]) {
 const e={target:new Element(button),clientX:422,clientY:195,preventDefault(){},stopPropagation(){}};
 handlers.pointerdown(e); handlers.pointerup(e);
 assert.equal(dream.isOpen,!button);
}
console.log('PASS same coordinates: control ignores chest, normal chest opens composer');
