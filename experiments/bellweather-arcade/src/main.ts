import {onStone} from './city/bare-isle';// (task SB3, AP1-18)
import { buildLeapPlace, type LeapPlace } from './city/leap-place';   // (task JG1)
import { solidsNear } from './facade';   // (task JG1)
import { titleFirst } from './title-first';   // (task FZ1) first: the title, or the lab's lines on black, up and painted before anything is built
import { buildHands } from './hands';const hands=buildHands();   // (task HN1) a pad is read from here on: the title is walked with it while the city is built
import { lab as labDark } from './film/lab-first'/* (task JB1) */;import './first-paint';
import './city/duel.css';
import { buildTownsperson } from './townsfolk-rig';
import { buildTownPerson } from './people/town-people';
import { setFaceCues, setFaceMouthMap } from './kit/face-rig';
import { KIT_FACE_MOUTH } from './worlds/first-words-mouths';
import * as T from 'three';

import * as arcade from './world';
import * as facade from './facade';
const facadeStudy=new URLSearchParams(location.search).get('study')==='facade';
const daylightStudy=facadeStudy&&new URLSearchParams(location.search).get('finish')==='daylight';
const {buildWorld,arrival,route,cameraSolids,nearestRoute,walkable}=facadeStudy?facade:arcade;
// the screen's refresh rate, from frames while the game loads (nothing is drawn yet, so they run at the screen's pace):
// Auto's frame cap needs it (kit/frame-cap.ts)
let screenHz=0;{const seen:number[]=[];let prev=0;const f=(t:number)=>{if(prev)seen.push(t-prev);prev=t;if(seen.length<90)requestAnimationFrame(f);else{screenHz=refreshFrom(seen);capChanged()}};requestAnimationFrame(f)}
var capChanged=()=>{};   // (set once the loop exists)

import './style.css';

import { buildZip } from './zip';
import { buildCourierZip } from './zip-courier';
import { zipChest } from './zip-chest';   // (task ZP1, G-WORDS-1)
import { buildZipRig, loadBakedClips, ZIP_FORM, ZIP_OLD, ZIP_SCULPT, useSculptForm, type ZipRig } from './zip-rig';
import { loadZipHero } from './zip/zip-hero';   // (task ZH1: ?zip=hero, the 18 Dec hero model, a trial)
import { loadZipV3 } from './zip/zip-v3';
import { loadZipV5 } from './zip/zip-v5';   // (task ZM1: ?zip=v5, the sculpted body)
import { loadZipV4 } from './zip/zip-v4';   // (task ZC5: v4, from Meshy's model, the default; ?zip=v3 keeps v3)   // (task ZC1: ?zip=v3, the 20 Dec model with its feelings, crown and scarf)
import { loadZipSculpt } from './zip/zip-sculpt';   // (task P1-Z4: ?zip=sculpt, his body from the sculpted parts)
import { buildZipRig as buildZipRigOld } from './zip/zip-rig-old';   // (task P1-Z: ?zip=old, the figure before v15)
import { outdoorReflection } from './lighting';
import { shouldHint, HINT_TITLE, hintBody, flagUrl, gpuClass, gpuRoutes, browserName, launcherText, cardChanged, GPU_TEXT, WINDOWS_GRAPHICS_SETTINGS } from './kit/gpu-hint';
import { rayAll } from './kit/late-pass';
import { installPaintedShading, paintedSky, createPaintedPost, lambertize, adaptiveResolution, setPaintStyle, setWorldStrokes } from './painted';
import { buildPaintedBackdrop } from './painted-backdrop';
import { buildPaintedLandmarks, tickLandmarks } from './painted-landmarks';
import { buildPaintedLife } from './painted-life';
import { buildCourtScene } from './court-scene';
import { WARDEN_TAKES } from './worlds/first-words-court-acting';
import { FIRST_RUN } from './worlds/first-words-run';
import { buildGuide } from './guide';
import { buildStory } from './story';
import { buildSkyMood } from './kit/sky-mood';
import { buildCloudSea, cloudPuffMaterial } from './kit/cloud-sea';
import { tickGrass } from './kit/grass-field';
import { tickWater, buildMist } from './kit/water';
import { WIND } from './kit/wind';
import { buildDreamAir } from './kit/dream-air';
import { buildLightStreams } from './kit/light-streams';
import { buildFootGlow } from './kit/foot-glow';
import { DREAM_LETTERS, DREAM_STREAMS } from './worlds/first-words-dream';
import { FALL_HAZE } from './painted-landmarks';
import { FIRST_WORDS_MOODS, FIRST_WORDS_MOODS_BEFORE, FIRST_WORDS_MOOD_ANCHORS, FIRST_WORDS_MOON, FIRST_WORDS_HORIZON } from './worlds/first-words-moods';
import { lookIsNew, toneMappingOf, retoneAll, applyBloom, bloomFor } from './kit/look';
import { FIRST_WORDS_LOOK } from './worlds/first-words-look';
import { buildLightPools } from './kit/light-pools';
import { buildLumenField } from './kit/lumen';
import { ERA_NEW, ERA_LUMEN, ERA_LUMEN_TEXT, ERA_SIGNS, ERA_FIBRE } from './worlds/first-words-era';
import { LIT_GLAZING, LIT_ROOMS, CONSERVATORY_BANNERS } from './worlds/bellweather-dress';
import { interiorWindows } from './kit/window-interior';
import { buildBanners } from './kit/banners';
import { buildSayings, sayingsInWorld, setLiveSigns } from './kit/sayings';
import { ECHO_SAYINGS } from './worlds/first-words-echo';
import { buildCourtKit, COURT_SIGNS } from './court-kit';import { buildCourtGarden } from './court-garden';import { setTownsfolkDress } from './townsfolk-rig';import { pursuitLook } from './worlds/first-words-pursuits';
import { buildCity, cityMoods } from './city/city';import { CITY_SEA } from './worlds/first-words-city';   // (task C1: the first area as a floating city, ?city=1)
import { buildLightPlan } from './kit/light-plan';import { FIRST_WORDS_LIGHT, FIRST_WORDS_LIGHT_OWN, lightNow } from './worlds/first-words-light-plan';   // (task LT1)
import { liveShadow, standInLight, walkedOff, STAND_IN_LIGHT, HOLD_FACES, SET_APART } from './kit/live-shadow';   // (task FG1)
import { warmUp } from './kit/warm';import { shadowWarm } from './kit/shadow-warm';import { programGate, warmVariants, warmNewcomers } from './kit/program-gate';
import { meshFirstHit } from './kit/tri-bvh';
import { singlePassWhereSafe } from './kit/single-pass';
import { runBenchSuite, benchPlan, heaviestViews, lastBench, showResult, drawCensus, trackTargets, memoryEstimate, runLoadReport, type BenchMode, type BenchView, type BenchSwitch } from './kit/bench';
import { BENCH_SPOTS, BENCH_STAGES, BENCH_COST_DEFAULT, BENCH_SWEEP, BENCH_SWEEP_VIEWS, type BenchSpot } from './worlds/first-words-bench';
import { ARCH_REVEAL } from './worlds/first-words-opening';
import { hitStop } from './kit/hitstop';
const BENCH_BUILD='current';
import { createJoystick, type Joystick } from './kit/joystick';
import { buildHudWorld, type HudWorld } from './hud-world';
import { HUD_WORLD } from './worlds/first-words-hud';
import { ECHO_OFFER } from './echo';
import { findPath, wayPoint } from './kit/nav';
import { createWayThread } from './kit/way-thread';
import { createWayMotes } from './kit/way-motes';
import { wayWord, WAY_SHOW } from './worlds/first-words-way';
import './kit/input-mode';
import { createVoice } from './kit/voice';
import { FIRST_WORDS_CAST, FIRST_WORDS_SPOKEN, FIRST_WORDS_DIRECTION } from './worlds/first-words-voice';
import { sfx, audio, holdSound /* (task FS1) */, onNewSound /* (task MU1) */ } from './sfx';
import { createSoundscape } from './kit/soundscape';import { viewBack } from './kit/view-back'; /* (task ST2) */
import { FIRST_WORDS_SOUND, FIRST_WORDS_BEAT_SOUND } from './worlds/first-words-sound';
import { createBumpFeedback } from './kit/bump';
import { loadBodyKit, type BodyKit } from './kit/body-kit';
import { GENERATED_BODIES } from './worlds/first-words-looks';
import { loadProp } from './kit/kit';
import { buildTitle } from './title';
import { save } from './save';
import { levelRun, savedGame, straightBack } from './save';   // (task SV1)
import { lookAfterFrame, wireLook } from './last-look';   // (task TG1)
import { BUILD } from './build-info';
import { buildUtterLab } from './utter-lab';
import { UTTER_LAB, UTTER_LAB_SOURCES, UTTER_LAB_B, UTTER_LAB_B_SOURCES, UTTER_LAB_B_VARIANT } from './worlds/utter-lab';
import { buildCrossing, crossingStart, type Crossing } from './dream/crossing';
let crossing: Crossing | undefined;
import { buildDream, dreamLabOpts, type Dream } from './dream/dream';   // (task D1) say anything, typed or spoken: ?dream=1
import { NGRAM_LAB, NGRAM_LAB_SOURCES, NGRAM_LAB_VARIANT } from './worlds/ngram-lab';
import { createOwnLens } from './kit/own-lens';   // (task ST1)
import { createLensGlide, type LensGlide } from './kit/lens-glide';   // (task CM1)
import { CANOPY_FOCUS, CANOPY_HEAD, SIGHT_SHOT, clearSight } from './canopy';
import { collectFaders, fadeOccluders, adoptFaders } from './occluders';
import { frameGovernor, budget } from './kit/budget';
import { buildCameraGrid, type CameraGrid } from './camera-grid';
import { boxClass, duckHeight, easeDuck, LOW, OVER, SOLID } from './kit/camera-class';
import { buildPromenade } from './painted-promenade';
import { quality, saveChoice, autoBenchmark, autoWasMeasured, TIER_FLOORS, isPhoneLike, type Choice } from './quality';
import { menuTabs, goTo } from './kit/menu-tabs';
import { noPicture, couldNotLoad, loadFailed } from './lost-screen';   // (task UI1, FS1-R8)
import { onSetting, settingsPanel, setting } from './kit/settings';
import { capFromNumber, capFps, frameGate, refreshFrom, resRange } from './kit/frame-cap';
// look speed and up/down direction (Settings › Controls)
let lookK=1,lookY=1;onSetting('look.speed',1,v=>{lookK=v});onSetting('look.invert',0,v=>{lookY=v>0?-1:1});
import { PLAY_MODES } from './worlds/play-modes';
import { CAMERA_ROOM, roomySlip, stepSlip } from './kit/camera-room';
import { slideAlong } from './kit/collide-slide';
import { shoulderState, stepShoulder, shoulderTurn, pickSlide, stepSlide, figureGap, SHOULDER } from './kit/framing';
import { lazyFollowState, stepLazyFollow, shoulderOffset, LAZY_FOLLOW } from './kit/steady-follow';
import { buildHeld } from './held';import { wireTrace } from './trace-wire';   // (task DX1: __vlDebug.held(), ?trace=1)
import { drawFrame, walkStats } from './kit/world-walk';
/** (task P1-Y3, blind run 53: "the camera kept swinging around on its own after I walked") the view turns by itself at most 30 degrees: the
 *  slow follow round behind the walk follows only a push within 30 degrees of the view's forward (it followed up to 57) */const LAZY_P1Y3={...LAZY_FOLLOW,within:Math.PI/6};
const gfx=quality();


const get=(id:string)=>document.getElementById(id)!;

const worldElement=get('world');

const scene=new T.Scene();scene.background=new T.Color('#96c9e1');scene.fog=new T.FogExp2('#c1deea',.0028);
// walking into an edge you can't see shows a soft ripple where it is (kit/bump.ts)
const bump=createBumpFeedback(scene,{onBump:()=>sfx.bump()});

const camera=new T.PerspectiveCamera(facadeStudy?56:52,innerWidth/innerHeight,.08,650);

// The browser can refuse a graphics context for a while after it resets the GPU (and Chrome blocks 3D
// for a page that just lost one): try lighter options, wait and try again, then say plainly what to do
// (2 Nov: Desmic hit "Error creating WebGL context" reloading after a GPU reset).
const paintedParams=new URLSearchParams(location.search);
const paintedStudy=daylightStudy&&new URLSearchParams(location.search).get('render')==='painted';
// the full post stack (glow + grade over the whole frame) on High, or ?paintpost=1; ?paintpost=0 turns it off
const usePost=paintedStudy&&(new URLSearchParams(location.search).get('paintpost')==='1'||(gfx.post&&new URLSearchParams(location.search).get('paintpost')!=='0'));
// with the post stack the canvas only ever gets the final full-screen pass: no multisampling there (task P; the scene's
// own image keeps its 4x MSAA in the post's first pass). postaa=1: the old way, for an A/B
const postAA=new URLSearchParams(location.search).get('postaa')==='1';
const renderer=await (async()=>{
  const aa=new URLSearchParams(location.search).get('aa')==='0'||(usePost&&!postAA)?false:gfx.antialias;
  const tries:T.WebGLRendererParameters[]=[{antialias:aa,powerPreference:'high-performance'},{antialias:false,powerPreference:'default'},{antialias:false,powerPreference:'low-power'}];
  for(let round=0;round<3;round++){
    for(const o of tries){try{return new T.WebGLRenderer(o)}catch{/* next */}}
    await new Promise(r=>setTimeout(r,1200));
  }
  noPicture(get('loading'),['This browser is not giving the game any 3D graphics.'],'Try again','Try again, restart the browser, or turn on hardware acceleration in its settings.');   // (task UI1, FS1-R8, PH1-R24)
  throw new Error('no WebGL context (shown to the player)');
})();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.domElement.setAttribute('aria-label','Explore the Bellweather garden arcade');worldElement.appendChild(renderer.domElement);
gpuLabel();   // (task FZ1) the card's name is read now, while nothing is queued on it: asked 1.5 s later it waited 3.5 s for every shader in the queue
// the benchmark's render-target memory estimate (kit/bench.ts): every target drawn into from here on
const benchTargets=new URLSearchParams(location.search).get('bench')?trackTargets(renderer):null;
// (task UI1, UI1-R21, UI1-R22, WL1-D3: moved here from below the pause card, and rewritten) If the browser drops the graphics (driver reset, memory
// pressure, too many tabs), say so instead of leaving a blank screen. They are usually given back in a moment: hold the game, wait, carry on at the
// same quality. Only if they don't come back, offer a reload. Listened for from here on: most of a load lies before the pause card is made.
// While the city still loads there is nothing to pause: the load itself waits for the picture (`pictureBack`), and the message stays up till then.
let drawn=false/* the first picture has been drawn */,timesLost=0,lostAt=0,lostTimer=0,resumeAfter=false,focusAfter:HTMLElement|null=null;const pictureWaits:(()=>void)[]=[];   // (task UI1)
const pictureBack=()=>renderer.getContext().isContextLost()||get('loading').dataset.held?new Promise<void>(r=>pictureWaits.push(r)):Promise.resolve();   // (task UI1)
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();const l=get('loading'),again=!!l.dataset.held;timesLost++;clearTimeout(lostTimer);if(loadFailed())return;/* (UI1-R34) "could not load" and its button stay */if(!again)lostAt=performance.now();   // (task UI1)
  if(drawn&&!again){resumeAfter=!paused;focusAfter=paused&&get('menu').contains(document.activeElement)?document.activeElement as HTMLElement:null;if(!paused)pause(true);/* (an open card keeps its page) */get('menu').inert=true}   // (task UI1)
  noPicture(l,['The picture dropped out. Bringing it back…']);console.warn('[vl] webgl context lost');   // (task UI1, UI1-R28)
  lostTimer=window.setTimeout(()=>{if(!loadFailed())noPicture(l,['The picture didn\'t come back by itself.'],'Reload the game')},6000)});   // (task UI1, FS1-R8, UI1-R34)
renderer.domElement.addEventListener('webglcontextrestored',async()=>{clearTimeout(lostTimer);const l=get('loading'),turn=timesLost;   // (task UI1)
  // three re-sends textures and buffers on its own; the sky's reflection was drawn on the GPU: draw it again
  try{scene.environment=outdoorReflection(renderer).texture}catch{/* reflections stay dark */}
  renderer.shadowMap.needsUpdate=true;   // (task UI1)
  // (task UI1, WL1-D3) every program is gone too: built one by one inside the first picture they stopped the page for a long while. Asked for together, with the message still up
  if(drawn&&!loadFailed()/* (UI1-R39) */){noPicture(l,['The picture dropped out. Bringing it back…']);const prev=renderer.getRenderTarget();try{renderer.setRenderTarget(sceneTargetOf());const job=renderer.compileAsync(scene,camera);renderer.setRenderTarget(prev);await Promise.race([job,new Promise(r=>setTimeout(r,12000))])}catch{renderer.setRenderTarget(prev)}   // (task UI1)
    if(turn!==timesLost)return;/* lost again meanwhile: the next return ends it */render()}   // (task UI1)
  console.warn('[vl] webgl context restored after',Math.round(performance.now()-lostAt),'ms');
  if(loadFailed())return;   // (task UI1, UI1-R34, UI1-R39, MI1-R21) something the game needs did not load, before the loss or during it: that message stays, and its button
  if(drawn)l.hidden=true;l.innerHTML='<i></i>'/* (the black and its caret again, if the city still loads) */;l.style.cursor='';l.onclick=null;delete l.dataset.held;for(const f of pictureWaits.splice(0))f();if(!drawn)return;   // (task UI1, UI1-R21)
  get('menu').inert=false;if(resumeAfter)pause(false);else if(paused)(focusAfter??get(get('menu').classList.contains('from-title')?'menu-back':'resume')).focus();resumeAfter=false;focusAfter=null});   // (task UI1, UI1-R22)

const reflectedSky=outdoorReflection(renderer);scene.environment=reflectedSky.texture;scene.environmentIntensity=.36;
const ambient=new T.HemisphereLight('#9cbdff','#5e4d83',.72);scene.add(ambient);
const sun=new T.DirectionalLight('#ffe2b5',3.6);sun.position.set(26,38,9);sun.target.position.set(1,0,-8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-29;sun.shadow.camera.right=29;sun.shadow.camera.top=34;sun.shadow.camera.bottom=-34;sun.shadow.camera.near=1;sun.shadow.camera.far=125;sun.shadow.bias=-.00022;sun.shadow.normalBias=.025;scene.add(sun,sun.target);

const cool=new T.DirectionalLight('#9bd5f2',.3);cool.position.set(20,14,-30);scene.add(cool);

if(facadeStudy){
  renderer.toneMappingExposure=1.10;scene.environmentIntensity=.42;ambient.intensity=.65;ambient.groundColor.set('#485775');
  sun.position.set(-8,17,9);sun.target.position.set(0,0,-2);sun.intensity=3.2;
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:19,bottom:-19,far:65});sun.shadow.normalBias=.018;
  get('menu').querySelector('h1')!.textContent='Sunward Conservatory';
  renderer.domElement.setAttribute('aria-label','Explore the Sunward Conservatory entrance');
  document.title=levelRun()?'Bellweather · The First Words':'Bellweather — conservatory study';/* (task SV1, PH1-R5) */
  document.querySelector('.brand span')!.textContent='SUNWARD CONSERVATORY';
  get('hint').textContent='Explore the entrance · drag to look';
}
if(daylightStudy){
  // Same geometry, authored light direction and baked local occlusion. No extra
  // light/shadow passes or screen-space effects are added for the comparison.
  renderer.toneMappingExposure=1.08;scene.environmentIntensity=.55;
  ambient.color.set('#b7c9f2');ambient.groundColor.set('#937f93');ambient.intensity=.62;
  sun.position.set(-14,16,5);sun.color.set('#ffe2b5');sun.intensity=3.25;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
}
if(daylightStudy&&new URLSearchParams(location.search).get('palette')==='ceramic'){
  // A more frontal sun exposes curved mineral forms; existing fill lifts deep
  // recesses without extra lights, shadow passes or screen-space effects.
  sun.position.set(-8,16,14);sun.intensity=3.05;
  ambient.intensity=.92;scene.environmentIntensity=.72;
}
if(daylightStudy&&new URLSearchParams(location.search).get('look')==='sunlit'){
  // One coordinated art comparison: stronger directional form, readable cool
  // shade, restrained fill. Same lights, shadow-map size and rendering passes.
  sun.position.set(-11,13,12);sun.color.set('#ffedd2');sun.intensity=3.4;
  ambient.color.set('#aebfe8');ambient.groundColor.set('#64738a');ambient.intensity=.70;
  scene.environmentIntensity=.58;renderer.toneMappingExposure=1.08;
  cool.intensity=.22;
  scene.fog=new T.FogExp2('#bbd8df',.0042);
}
if(daylightStudy&&new URLSearchParams(location.search).get('surface')==='illustrated'){
  // Longer warm cast shadows and restrained cool fill use the same physical
  // lights, fixed shadow map and PBR surfaces. No full-screen grading pass.
  sun.position.set(-14,11,10);sun.color.set('#ffe1ac');sun.intensity=3.7;
  ambient.color.set('#adc3ff');ambient.groundColor.set('#817099');ambient.intensity=.60;
  scene.environmentIntensity=.48;renderer.toneMappingExposure=1.08;
}
// the finish (kit/look.ts, task G): `look=0` the look before 27 Nov, otherwise the new one; every tier the same look
setLiveSigns(ERA_NEW?ERA_SIGNS:null);   // (task W: the town's saying signs read as live displays)
const lookNew=lookIsNew(),LOOK={...(lookNew?FIRST_WORDS_LOOK.now:FIRST_WORDS_LOOK.before)};
// (diagnostic overrides for look-dev: tone=, toneexp=, and lookset=/moodset= with path:number pairs, e.g.
// lookset=bloom.threshold:.8,shadowSoft:3 or moodset=morning.sunDir.1:9; 1/0 for on/off)
const lookSet=(root:any,spec:string|null)=>{for(const kv of (spec??'').split(',').filter(Boolean)){const [p,v]=kv.split(':'),ks=p.split('.');let o=root;for(const k of ks.slice(0,-1))o=o?.[k];const last=ks[ks.length-1];if(o&&last in o&&isFinite(+v))o[last]=typeof o[last]==='boolean'?v==='1':+v}};
{const q=new URLSearchParams(location.search),t=q.get('tone'),e=q.get('toneexp');if(t==='aces'||t==='agx'||t==='neutral')LOOK.tone=t;if(e&&+e>0)LOOK.exposure=+e;if(q.get('lookset')){LOOK.bloom={...LOOK.bloom,tint:LOOK.bloom.tint.map(c=>[...c] as [number,number,number])};LOOK.grade={...LOOK.grade};lookSet(LOOK,q.get('lookset'))}}
(window as any).__vlLook={on:lookNew,look:LOOK};document.body.classList.toggle('quiet-place',LOOK.quietPlace&&paintedStudy);
// things fading near the lens blend by MSAA coverage where the frame has MSAA (High's post target), not a screen door
const smoothFade=LOOK.smoothFade&&usePost&&gfx.antialias;
function smoothFades(root:T.Object3D){root.traverse(o=>{const ms=(o as T.Mesh).material;if(ms)for(const m of Array.isArray(ms)?ms:[ms])if(/vl-(sight|fade)-dither/.test(m.customProgramCacheKey()))m.alphaToCoverage=true})}
if(paintedStudy){
  // Look-development: banded sun with tinted shade, world-space strokes,
  // aerial haze, painted sky and a light bloom/grade stack. See painted.ts.
  installPaintedShading(gfx.strokes,!usePost,LOOK.grade,LOOK.shadowEdge,paintedParams.get('level')==='city');
  sun.shadow.mapSize.set(gfx.shadowMap,gfx.shadowMap);
  // the look's tone curve; its shadow softness in metres the same on every tier (a smaller map: fewer texels, same cost)
  renderer.toneMapping=toneMappingOf(LOOK.tone);sun.shadow.radius=Math.max(1,LOOK.shadowSoft*gfx.shadowMap/4096);
  if(LOOK.sunDistance){sun.shadow.camera.far=Math.max(125,LOOK.sunDistance+90);sun.shadow.camera.updateProjectionMatrix()}
  scene.background=paintedSky();
  scene.fog=new T.FogExp2('#b9cbeb',.0046);
  sun.position.set(-15,18,-1);sun.color.set('#ffe0b0');sun.intensity=3.3;
  ambient.color.set('#c9d6ff');ambient.groundColor.set('#8a7aa8');ambient.intensity=.34;
  scene.environmentIntensity=.30;renderer.toneMappingExposure=1.02;cool.intensity=.12;
}
let townRoot:T.Object3D|null=null;
// (task P1-Z4) ?zip=sculpt: the parts load beside the world; if they fail, the code-built Zip stands in (one warning)
// (P1-Z5) not on Low: there the code-built Zip at Low's reduced segments stands in (the sculpt is ~5x his triangles, a 1.4 MB
// download and a 2048 px normal map, for the weakest phones)
const ZIP_HERO=paintedStudy&&new URLSearchParams(location.search).get('zip')==='hero';
const ZIP_PICK=new URLSearchParams(location.search).get('zip');
// (20 Dec, Desmic) Zip v3 is Zip: the default from now on; ?zip=old|code|sculpt|hero still ask for the earlier ones
const ZIP_V3=paintedStudy&&!['old','code','sculpt','hero'].includes(ZIP_PICK??'');
const zipSculptLoad=paintedStudy&&ZIP_SCULPT&&!ZIP_HERO&&!ZIP_V3&&gfx.tier!=='low'?loadZipSculpt():null;
const zipHeroLoad=ZIP_HERO?loadZipHero():null;
// (task ZC1) Zip v3 (the default since 20 Dec; ?zip=v3 still names him): on every tier (Low draws his patterns without the cells); the usual Zip stands in if he fails to load
const zipV3Load=ZIP_V3?(ZIP_PICK==='v3'?loadZipV3(undefined,gfx.tier==='low'):ZIP_PICK==='v4'?loadZipV4(undefined,gfx.tier==='low'):loadZipV5(gfx.tier)):null;   // (task ZM1)
try { townRoot=await buildWorld(scene) ?? null; }
catch(error){/* (task FZ1: `held` shows it over the lab's black) */couldNotLoad();/* (task UI1, FS1-R8) */throw error;}

// All camera solids in this study are static. Cache conservative world bounds
// so each orbit ray only tests detailed geometry it could actually reach.
const cameraQueryBounds:{object:T.Object3D,bounds:T.Box3,kind:number}[]=cameraSolids.map(object=>({object,bounds:new T.Box3().setFromObject(object),kind:SOLID}));
let cameraGeometryRevision=0;
// Low props are looked over, arches ducked under (task K3, kit/camera-class.ts: by height and size, not by name; RTX 27 Nov,
// through the town gate into the skiff court the lens fell from ~6 m to 0.35-1.1 m for seconds, filling the screen with a
// planter's rim, a sign's face or the gate arch's underside). ?lookover=0: the camera as before.
const lookOver=new URLSearchParams(location.search).get('lookover')!=='0';
const CAMERA_GROUND=.13;   // the town's paving (the classed grid and proxies are the town's)
let camDuck=0,camRise=0;



// Painted study: Zip is rigged and animated (zip-rig.ts); other studies keep their static figures.
const zipSculpt=zipSculptLoad?await zipSculptLoad:null;if(zipSculpt)useSculptForm(zipSculpt);
const zipHero=zipHeroLoad?await zipHeroLoad:null;
const zipV3=zipV3Load?await zipV3Load:null;(window as any).__vlZipV3=zipV3?.v3??null;(window as any).__vlZipLook=(w:T.Vector3|null)=>zipRig?.lookAt(w);/* (task TS1) */
const zipRig:ZipRig|null=paintedStudy&&new URLSearchParams(location.search).get('rig')!=='0'?(zipV3??zipHero??(ZIP_OLD?buildZipRigOld():buildZipRig(zipSculpt))):null;
// One baked clip library (Quaternius UAL, CC0) animates Zip and the townsfolk.
let libraryClips:T.AnimationClip[]=[];
if(paintedStudy&&new URLSearchParams(location.search).get('clips')!=='procedural'){try{libraryClips=await loadBakedClips('/characters/zip-ual-clips.json')}catch(e){console.warn('Library clips unavailable; using procedural clips',e)}}
// people from the Blender body kit (authoring/characters/build_body_kit.py); ?bodies=code keeps the code-built ones
let bodyKit:BodyKit|null=null;if(paintedStudy&&new URLSearchParams(location.search).get('bodies')!=='code'){try{bodyKit=await loadBodyKit(undefined,[...GENERATED_BODIES,...(new URLSearchParams(location.search).get('generated')??'').split(',').filter(Boolean).map(x=>{const[file,part]=x.split(':');return{file,part}})])}catch(e){console.warn('[kit] body kit unavailable; using code-built people',e)}}
// authored props load with the game (small, Draco), so they are there from the first frame instead of popping in
await Promise.allSettled(['skiff','warden-ship','festival-lantern','bell-frame','gate-arch','word-loom','chime-tower'].map(n=>loadProp(n)));
performance.mark('vl:assets in');   // load marks (bench=load): the town, its props, clips and bodies are fetched
if(zipRig&&libraryClips.length)zipRig.useClips(libraryClips.filter(c=>['Idle','Walk','Jog','Sprint','Interact','Dance'].includes(c.name)));
const zip=zipRig?zipRig.root:new URLSearchParams(location.search).get('character')==='courier'?buildCourierZip():buildZip();
// islands can sit higher than the town (Loom Isle): the ground Zip stands on is lifted
let groundLift=0;
let utterLab:ReturnType<typeof buildUtterLab>|null=null;   // the utterance test area (lab=utter), set up after the guide
let dream:Dream|null=null;   // (task D1) ?dream=1: Zip's say line and what he makes (src/dream/dream.ts), set up after the lab
const standingY0=facadeStudy ? .130-new T.Box3().setFromObject(zip).min.y : .13;
zip.position.copy(arrival).setY((standingY0+groundLift));scene.add(zip);

const contact=new T.Mesh(new T.CircleGeometry(.41,24),new T.MeshBasicMaterial({color:'#213957',transparent:true,opacity:.22,depthWrite:false}));contact.rotation.x=-Math.PI/2;const contactY0=facadeStudy ? .131 : .125;contact.position.set(arrival.x,(contactY0+groundLift),arrival.z);scene.add(contact);
if(facadeStudy){const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d')!,g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'white');g.addColorStop(.35,'#777');g.addColorStop(1,'black');c.fillStyle=g;c.fillRect(0,0,64,64);contact.material.alphaMap=new T.CanvasTexture(canvas);contact.material.opacity=.28;}

const arrivalPitch=.20,arrivalZoom=zipRig&&!ZIP_OLD?3.4:6.0;
// (task P1-Z) the follow camera's pivot (his head) and the lens's base height, for the 1.05 m Zip of bible v15 (zip-rig.ts ZIP_FORM): closer and lower, so he fills about what the 1.75 m figure did; the old figures (rig=0) keep 1.5 and 1.3
const CAM_HEAD=zipRig&&!ZIP_OLD?ZIP_FORM.headTop-.1:1.5,CAM_BASE=zipRig&&!ZIP_OLD?.85:1.3;
let cameraGrid:CameraGrid|null=null,faders:ReturnType<typeof collectFaders>|null=null,lastFade=0;const fadeFocus=new T.Vector3();
let yaw=0,pitch=arrivalPitch,zoom=arrivalZoom,facadeMoveYaw=0,last=performance.now(),raf=0,paused=false,guideTargetT:number|null=null,reduced=false,elapsed=0,moveAmount=0,frames=0;let positionText='Garden arcade';

// a finger dragging to look (declared up here: the camera reads it, and a lab's set-up moves the camera while this
// module is still loading; declared further down, the n-gram and utterance labs froze on load with "Cannot access
// 'dragging' before initialization", found by the full flow test on 26 Nov)
let dragging:{id:number,x:number,y:number}|null=null;/* (task P1-G) how far a drag has gone across while riding (it banks the craft), and when the view was last dragged (the camera turns nothing by itself for 2 s after) */let flightDrag=0,lastDragT=-99;
/* (task JG1) */let leapPlace:LeapPlace|null=null;
const keys=new Set<string>();const held=new Set<string>();let stick:Joystick|null=null,stickSpeed=1;const desired=new T.Vector3(),look=new T.Vector3(),cameraDelta=new T.Vector3(),ray=rayAll(new T.Raycaster());
const cameraBoxHit=new T.Vector3(),cameraCandidates:T.Object3D[]=[];
const cameraMetrics={updates:0,updateMs:0,queries:0,queryMs:0,searches:0,alternatives:0};
let camDist=0,camOver=0,camGuard=0,roomSlip=0,roomSpent=0,roomWant=0,roomT=0;const ROOM_EVERY=.1;const CAM_OVER=.95;// squeezed against a wall, the camera rises this far over Zip and looks down (was .55: Zip filled the screen as a
// dither, "a dithered mess", run 17; tools/camprobe F: Zip faded in 10.8% of town spots and views, 5.4% at 1.3)
const MAX_LOOK_DOWN=55*Math.PI/180;const SQUEEZE_LIFT=1.3;const camDir=new T.Vector3(),camSide=new T.Vector3(),camOrigin=new T.Vector3(),camLift=new T.Vector3();
const cacheOrbit=new URLSearchParams(location.search).get('cameraCache')!=='off';
const orbitCache={valid:false,position:new T.Vector3(),yaw:NaN,pitch:NaN,zoom:NaN,geometryRevision:-1,selected:new T.Vector3(),available:0};
// The current study's camera solids are static. Any future runtime geometry
// mutation must refresh their bounds and discard the orbit result together.
function invalidateCameraGeometry(){
  cameraQueryBounds.length=0;
  for(const object of cameraSolids){const bounds=new T.Box3().setFromObject(object);cameraQueryBounds.push({object,bounds,kind:solidKind(object,bounds)})}
  cameraGeometryRevision++;orbitCache.valid=false;
}
// (K3) what the camera does about a solid it raycasts: a drawn piece inside the classed grid is the grid's (classed there by
// its own runs: an arch's jambs solid, its top overhead); an invisible proxy in the town by its box; anything else solid
const GRID_HELD=-1;
function solidKind(o:T.Object3D,b:T.Box3){
  if(!lookOver||!cameraGrid||!cameraGrid.bounds.containsBox(b))return SOLID;
  if(cameraGrid.held.has(o))return GRID_HELD;
  return boxClass(b.min.y-CAMERA_GROUND,b.max.y-CAMERA_GROUND,undefined,Math.max(b.max.x-b.min.x,b.max.z-b.min.z))}
const cameraRest:T.Object3D[]=[];
/** (all: everything counts, whatever its class: a directed shot's camera, framed as before K3) */
function firstCameraHit(origin:T.Vector3,delta:T.Vector3,minDistance:number,all=false){
  const started=performance.now();
  const distance=delta.length();
  ray.set(origin,delta.clone().normalize());ray.far=distance;
  cameraCandidates.length=0;
  for(const {object,bounds,kind} of cameraQueryBounds){
    if(kind!==SOLID&&!all)continue;
    const boxHit=ray.ray.intersectBox(bounds,cameraBoxHit);
    if(bounds.containsPoint(origin)||(boxHit&&cameraBoxHit.distanceToSquared(origin)<=distance*distance))cameraCandidates.push(object);
  }
  // (task J: plain static meshes answer through a tree of their triangles, kit/tri-bvh.ts: the same first hit as
  //  Mesh.raycast; brute force cost 18 ms a frame by the portal at the skiff court. Anything else raycasts as before)
  let best=Infinity;cameraRest.length=0;
  for(const o of cameraCandidates){if(!o.layers.test(ray.layers))continue;const d=meshFirstHit(o,ray.ray,ray.near,ray.far,minDistance);if(d===undefined)cameraRest.push(o);else if(d!==null&&d<best)best=d}
  if(cameraRest.length){const h=ray.intersectObjects(cameraRest,false).find(hit=>hit.distance>minDistance);if(h&&h.distance<best)best=h.distance}
  let hit:{distance:number}|undefined=best<Infinity?{distance:best}:undefined;
  if(cameraGrid){const g=cameraGrid.hit(origin,ray.ray.direction,distance,all);if(g>minDistance&&g<(hit?.distance??Infinity))hit={distance:g};}
  cameraMetrics.queries++;cameraMetrics.queryMs+=performance.now()-started;
  return hit;
}
/** (K3) the first overhead thing on the line (an arch's top, a beam, a crown's proxy) before anything solid: how far, and
 *  its underside's height */
const overD=new T.Vector3();
function firstOverHit(origin:T.Vector3,delta:T.Vector3):{d:number,bottom:number}|null{
  if(!lookOver||!cameraGrid)return null;const distance=delta.length();if(distance<1e-3)return null;overD.copy(delta).divideScalar(distance);
  let best=cameraGrid.over(origin,overD,distance);
  for(const {bounds,kind} of cameraQueryBounds){if(kind!==OVER)continue;const h=ray.ray.set(origin,overD).intersectBox(bounds,cameraBoxHit);if(!h)continue;const d=h.distanceTo(origin);if(d<=distance&&(!best||d<best.d))best={d,bottom:bounds.min.y}}
  return best}

const announce=(s:string)=>{get('announcer').textContent=s};

let placeFade=0;function setPlace(s:string){if(positionText!==s){positionText=s;if(hudWorld)placeSign(s);const el=get('place');el.textContent=s;announce(s);if(LOOK.quietPlace){el.classList.add('fresh');clearTimeout(placeFade);placeFade=window.setTimeout(()=>el.classList.remove('fresh'),2200)}}}

function updateLocation(){const pn=crossing ? (crossing.atBell() ? 'Bell Garden' : 'Wind Garden') : story?.placeName??utterLab?.placeName;if(pn){setPlace(pn);return}const n=nearestRoute(zip.position);if(facadeStudy){setPlace(n.t>.82?'Inner courtyard':n.t>.34?'Conservatory entrance':'Sunward approach');get('route').innerHTML=n.t>.87?'Return to entrance <span>↙</span>':'Walk through entrance <span>↗</span>';return}setPlace(n.t>.82?'Overlook pavilion':n.t>.34?'Garden lightwell':'Garden arcade');get('route').innerHTML=n.t>.87?'Return to arcade <span>↙</span>':'Walk to overlook <span>↗</span>'}

// Painted study on portrait phones: aim a little higher and widen the lens so
// Zip sits in the lower third and the vista, not the character, fills the frame.
// (task P1-W) the follow view's start zoom for the 1.05 m Zip: far enough that he is FOLLOW_SHARE of the frame's height at the
// lens's own field of view (P1-Z's 3.4 m gave 0.28 at 844x390 and the portrait lens's 4.1 m 0.21 at 393x760); the old figure keeps its zooms
const FOLLOW_SHARE=.3;function followZoom(){return ZIP_FORM.height/(2*FOLLOW_SHARE*Math.tan(ownLens.own/* (task ST1) a distance is kept: not worked out from what a close shot or a ride has on the camera */*Math.PI/360)*Math.cos(arrivalPitch))}
function startZoom(){if(zipRig&&!ZIP_OLD)return followZoom();return paintedStudy&&camera.aspect<.8?Math.min(10.5,arrivalZoom*1.2):arrivalZoom}
function framingLift(){return paintedStudy&&camera.aspect<.8?.95:0}
function gpuName():string{gpuLabel();return (window as any).__vlGpu||''}
// local play (play-local.cmd, tools/serve-local.mjs): tell the server which card we got, so its window shows it
if(location.hostname==='127.0.0.1')setTimeout(()=>{fetch('/__gpu',{method:'POST',body:gpuName()}).catch(()=>{})},1500);
function gpuLabel(){
  // Which GPU the browser gave us, and Auto's measurement, for play-testing.
  const w=window as any;
  if(w.__vlGpu===undefined){try{const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');const name=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'';w.__vlGpu=name.replace(/^ANGLE \((.*)\)$/,'$1').split(',').slice(0,2).join(',').replace(/Direct3D.*$/,'').trim().slice(0,48)}catch{w.__vlGpu=''}}
  const b=w.__vlAutoBench;
  return (w.__vlGpu?` · ${w.__vlGpu}`:'')+(b?` · bench ${b.ms} ms (${b.via})`:'');
}
/* (task ST1, W1226-JB1-15) the game's own field of view has one owner */const ownLens=createOwnLens(camera);function applyLens(){if(paintedStudy)ownLens.own=camera.aspect<.8?66:56}/* (the cameraUpdate that follows puts it, or the shot's, on the camera) */
// how far the follow camera could sit at this yaw before something blocks it
function camClearAt(a:number){camOrigin.copy(zip.position).y+=CAM_HEAD;cameraDelta.set(Math.sin(a)*Math.cos(pitch)*zoom,CAM_BASE+Math.sin(pitch)*zoom-CAM_HEAD,Math.cos(a)*Math.cos(pitch)*zoom);const full=cameraDelta.length(),hit=firstCameraHit(camOrigin,cameraDelta,.15);return hit?Math.min(full,hit.distance):full}
// a yaw near `a` where the camera has room to sit behind Zip: facing the goal from straight behind can put the
// camera against a wall, which pushes it into his head (run 33: "the turn-to-goal button keeps putting the camera
// inside my own head"; run 31 the same). Up to ~50° off still shows the goal ahead.
function roomyYaw(a:number){const need=Math.min(zoom*.7,3);if(camClearAt(a)>=need)return a;let best=a,bestR=camClearAt(a);for(const o of [.3,-.3,.6,-.6,.9,-.9]){const r=camClearAt(a+o);if(r>=need)return a+o;if(r>bestR){bestR=r;best=a+o}}return best}
// When a new goal appears off to the side, the camera glances toward it once (the player
// can always take over by dragging), so "where do I go?" is answered by the view itself.
let glanceFrom=new T.Vector3(1e9,0,0),glanceT=0,glanceYaw=0,glanceGoal='',glanceRate=2.2;
// the goal arrow's turn: from where the view was to the goal, eased over POINT_SECS (pointP < 0: none running)
let pointP=-1,pointFrom=0,pointTo=0,pointPitchFrom=0,pointFace=NaN;const POINT_SECS=.75;(window as any).__vlCamBusy=()=>pointP>=0||glanceT>0;   // a test hook: the play server waits for a turn to finish before it looks
// how far the camera has turned by itself, by cause, in radians (play-tests attribute turns the player didn't make)
const camTurn={glance:0,arrow:0,menu:0,whisker:0,walk:0,resume:0,room:0,follow:0,teleport:0};
/* a story move shorter than this (m) is Zip turning on the spot: the view is left alone (task P1-G) */const TELEPORT_KEEP=1.5;
/* the camera turns nothing by itself while the view is dragged and for this long (s) after (task P1-G) */const DRAG_CALM=2;
// why the camera started a turn of its own (a test hook: the play server and probes read it)
const camLogA:{t:number,why:string,[k:string]:unknown}[]=[];(window as any).__vlCamLog=camLogA;
function camLog(why:string,o:Record<string,unknown>={}){camLogA.push({t:+elapsed.toFixed(2),why,yaw:+yaw.toFixed(2),...o});if(camLogA.length>400)camLogA.shift()}
// the whiskers may turn the camera this far (radians) per squeeze, then it stops and just pulls in close; it recovers slowly
const WHISKER_MAX=.6;
// the camera glances by itself at a new goal only this far (radians); further round, the arrow pulses instead
/* (task P1-G: half of it before; a glance of 30 degrees or more only re-aims, so the arrow pulses instead) */const GLANCE_MAX=Math.PI/6.5;let whiskerSpent=0;
// a goal already in view needs no glance (runs 15–16: the camera turned to each new goal even
// when it was on screen, and both testers named the camera as why they stopped)
const onScreenV=new T.Vector3();function onScreen(b:T.Vector3){onScreenV.copy(b);onScreenV.y+=1.2;onScreenV.project(camera);return onScreenV.z<1&&Math.abs(onScreenV.x)<.8&&Math.abs(onScreenV.y)<.9}
function glanceAtGoal(dt:number){
  const b=guide?.beaconAt;if(!b||story?.frozen||title?.active||ridePos){glanceT=0;pointP=-1;return}
  // only for a new goal (not a beacon that follows a moving target); counts like "(1 of 3)" don't make it new
  const gt=(guide?.goalText??'').replace(/\d+/g,'#');/* (task P1-G: the count stays in the key as #; cutting the brackets out logged "Read the notes . Take up to two.") */if(gt!==glanceGoal&&b.distanceToSquared(glanceFrom)>4){camLog('goal',{goal:gt,was:glanceGoal,on:onScreen(b)});glanceGoal=gt;glanceFrom.copy(b);if(Math.hypot(b.x-zip.position.x,b.z-zip.position.z)>4&&!onScreen(b)&&steady){guide?.nudge();camLog('nudge',{goal:gt,steady:1})}else if(Math.hypot(b.x-zip.position.x,b.z-zip.position.z)>4&&!onScreen(b)){const w=facadeStudy?wayPoint(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]):[b.x,b.z],want=Math.atan2(-(w[0]-zip.position.x),-(w[1]-zip.position.z));/* a goal behind the player: no swing (run 23: a 119° turn on taking a note, "the camera spins… getting dizzy"); the arrow pulses and a tap turns */if(Math.abs(((want-yaw+Math.PI*3)%(Math.PI*2))-Math.PI)>GLANCE_MAX){guide?.nudge();camLog('nudge',{goal:gt})}else{glanceYaw=roomyYaw(want);glanceT=1.4}}}
  if(pointP>=0){if(dragging){pointP=-1;return}pointP=Math.min(1,pointP+dt/POINT_SECS);/* (K5) Zip turns to the goal with the view: his back to the lens, the goal past him (a blind critic: "it pointed the camera at Zip's face") */if(steady&&!isNaN(pointFace)&&!walkTarget){const a=((pointFace-zip.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;zip.rotation.y+=a*Math.min(1,dt*9)}const k=pointP*pointP*(3-2*pointP),y0=yaw;yaw=pointFrom+(pointTo-pointFrom)*k;pitch=pointPitchFrom+(arrivalPitch-pointPitchFrom)*k;/* (task P1-Y4: the arrow's own turn, asked for; it was counted as a glance) */camTurn.arrow+=Math.abs(yaw-y0);facadeMoveYaw=yaw;if(pointP>=1)pointP=-1;return}
  if(glanceT>0){if(dragging||elapsed-lastDragT<DRAG_CALM){glanceT=0;return}glanceT-=dt;let d=((glanceYaw-yaw+Math.PI*3)%(Math.PI*2))-Math.PI;yaw+=d*Math.min(1,dt*glanceRate);camTurn.glance+=Math.abs(d*Math.min(1,dt*glanceRate));if(glanceT<=0)glanceRate=2.2;facadeMoveYaw=yaw}
}
// (task K5; a blind critic, 29 Nov: "it clipped into the skiff hull during the kidnapping so the top third of the frame
// was a beige slab, and it went through a pillar at the conservatory arch"): a directed shot's lens never sits in or
// against anything solid. Its line from what it looks at must be clear (else it comes in on that line, at once), and
// nothing may stand within LENS_ROOM of it across the frame (rays along the frame's corners, edges and middle): the lens
// steps back from the nearest such surface (eased; at once on a cut), then the line is checked again. Every surface the
// camera knows counts here (firstCameraHit(...,all)), and the story's moving set pieces (story.shotSolids: the skiffs,
// the Warden's ship) by their drawn meshes. ?shotclear=0: as before.
const shotClear=new URLSearchParams(location.search).get('shotclear')!=='0',LENS_ROOM=.6;
const shotBase=new T.Vector3(),shotPush=new T.Vector3(),sfWant=new T.Vector3(),sfDir=new T.Vector3(),sfF=new T.Vector3(),sfR=new T.Vector3(),sfU=new T.Vector3(),sfP=new T.Vector3();const shotRay=rayAll(new T.Raycaster());
/** the first surface on the line from `o` along unit `d` within `far`: the camera's own solids, then the story's moving set pieces */
function shotHit(o:T.Vector3,d:T.Vector3,far:number,still=false):number|null{/* (still: the line's test, walls only (K3's classes: low things and overheads do not count, as for the follow camera; frame() already keeps its distance from them)) */let best=firstCameraHit(o,sfP.copy(d).multiplyScalar(far),0,!still)?.distance??null;
  const set=still?null:story?.shotSolids?.();if(set&&set.length){shotRay.set(o,d);shotRay.near=0;shotRay.far=best??far;shotRay.camera=camera;const h=shotRay.intersectObjects(set,true).find(x=>{for(let q:T.Object3D|null=x.object;q;q=q.parent)if(!q.visible)return false;const m=(x.object as T.Mesh).material as any;return !!m&&!Array.isArray(m)&&m.visible!==false&&!(m.transparent&&(m.opacity??1)<.5)&&m.blending!==T.AdditiveBlending});if(h&&(best===null||h.distance<best))best=h.distance}
  return best}
function clearShotLens(at:T.Vector3,dt:number,snap:boolean){
  // the room round the lens, from where the shot put it: the nearest surface across the frame moves it aside (across the
  // view only, never back into what is behind it, nor in onto what it frames; a few rounds)
  sfWant.set(0,0,0);const p=new T.Vector3(),wd=new T.Vector3();
  for(let n=0;n<3;n++){p.copy(camera.position).add(sfWant);sfF.subVectors(at,p);if(sfF.lengthSq()<1e-6)break;sfF.normalize();sfR.crossVectors(sfF,Y_AXIS);if(sfR.lengthSq()<1e-6)sfR.set(1,0,0);sfR.normalize();sfU.crossVectors(sfR,sfF);
    const tv=Math.tan(camera.fov*Math.PI/360),th=tv*camera.aspect;let worst=0;
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]]){sfDir.copy(sfF).addScaledVector(sfR,a*th*.95).addScaledVector(sfU,b*tv*.95).normalize();const h=shotHit(p,sfDir,LENS_ROOM);if(h!==null&&LENS_ROOM-h>worst){worst=LENS_ROOM-h;wd.copy(sfDir)}}
    if(worst<.03)break;wd.addScaledVector(sfF,-wd.dot(sfF));if(wd.lengthSq()<1e-4)break;wd.normalize();sfWant.addScaledVector(wd,-worst-.03)}
  if(sfWant.length()>1)sfWant.setLength(1);
  // (a step that would put a wall between the lens and what it frames is not taken)
  if(sfWant.lengthSq()>1e-6){p.copy(camera.position).add(sfWant);sfDir.subVectors(p,at);const L=sfDir.length();if(L>.4){sfDir.divideScalar(L);const h=shotHit(at,sfDir,L,true);if(h!==null&&h<L-.05)sfWant.set(0,0,0)}}
  if(snap)shotPush.copy(sfWant);else shotPush.lerp(sfWant,Math.min(1,dt*10));
  camera.position.add(shotPush);
  // ...and the line from what it frames is clear (a lens behind a wall comes in on that line)
  // (walls only: a set piece crossing the line (the skiff overhead) or a low thing (the pilot stone) is part of the shot;
  //  pulling the lens in under them put it at Zip's shoulder, K5's probe)
  sfDir.subVectors(camera.position,at);const L=sfDir.length();if(L>.4){sfDir.divideScalar(L);const h=shotHit(at,sfDir,L,true);if(h!==null&&h<L-.05)camera.position.copy(at).addScaledVector(sfDir,Math.max(.5,h-.25))}}
// (task K5b; main's review of K5's attack sheet: a post or pedestal in the foreground hid Zip's body in the attack's last
// shot): a directed shot shows its subject. The subject is Zip while he is in the frame (hips to head, 3 x 4 points);
// when more than a quarter of it is hidden from the lens (any surface the camera knows, the story's set pieces, a
// person standing in the way who is not him), the lens moves to see him: a sideways step across the view (up to 1.5 m;
// the aim steps with it, so his place in the frame holds), else a rise (up to 0.8 m), else a step in toward him (never
// nearer than 1.6 m); the smallest move that shows him wins. Chosen five times a second (at once on a cut), eased in.
// Things behind him or at the frame's edge do not count (only the lines to him do). ?shotsee=0: as before.
const shotSee=new URLSearchParams(location.search).get('shotsee')!=='0';
const seeOff=new T.Vector3(),seeLook=new T.Vector3(),seeWantOff=new T.Vector3(),seeWantLook=new T.Vector3(),sfLook=new T.Vector3(),seeP=new T.Vector3(),seeQ=new T.Vector3(),seeD=new T.Vector3(),seeR=new T.Vector3();let seeT=0;
/** the share (0..1) of Zip hidden from a lens at `lens`; null when he is not in the frame */
function zipHiddenFrom(lens:T.Vector3,right:T.Vector3):number|null{if(!zipTop)zipTop=new T.Box3().setFromObject(zip).max.y-zip.position.y;let n=0,hid=0;
  for(const x of [-.2,0,.2])for(const y of [.55,.9,1.25,zipTop-.15]){seeP.copy(zip.position).addScaledVector(right,x);seeP.y+=y;seeD.subVectors(seeP,lens);const L=seeD.length();if(L<.3)continue;seeD.divideScalar(L);n++;
    const h=shotHit(lens,seeD,L-.15);if(h!==null){hid++;continue}
    for(const o of people){if(!shown(o))continue;o.getWorldPosition(sP);if(Math.hypot(sP.x-zip.position.x,sP.z-zip.position.z)<.6)continue;const f=o.userData.fade??{halfW:.4,y0:0,y1:1.9};if(figureGap(lens.x,lens.y,lens.z,seeP.x,seeP.y,seeP.z,sP.x,sP.z,sP.y+f.y0,sP.y+f.y1)<f.halfW*.8){hid++;break}}}
  return n?hid/n:null}
function seeSubject(at:T.Vector3,dt:number,snap:boolean){
  if(!shotClear)camera.position.sub(seeOff);/* (with shotclear the shot's place is rebuilt each frame; else the eased lens carries last frame's step) */
  seeT-=dt;if(snap||seeT<=0){seeT=.2;if(!people.length)gatherSlender();
    // the lens as the shot has it now (without this rule's own step), and whether Zip is in its frame
    seeQ.copy(camera.position);seeP.copy(zip.position);seeP.y+=.9;camera.updateMatrixWorld();const v=seeP.clone().project(camera);
    seeWantOff.set(0,0,0);seeWantLook.set(0,0,0);
    if(v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1){seeD.subVectors(at,seeQ).setY(0);if(seeD.lengthSq()<1e-6)seeD.set(0,0,-1);seeD.normalize();seeR.set(-seeD.z,0,seeD.x);
      const h0=zipHiddenFrom(seeQ,seeR);
      if(h0!==null&&h0>.25){const toZip=Math.hypot(zip.position.x-seeQ.x,zip.position.z-seeQ.z);let best:{o:T.Vector3,l:T.Vector3,h:number}|null=null;
        const tries:[T.Vector3,boolean][]=[];for(const sd of [.5,1,1.5])for(const sg of [1,-1])tries.push([seeR.clone().multiplyScalar(sd*sg),true]);for(const up of [.4,.8])tries.push([new T.Vector3(0,up,0),false]);
        for(const k of [.25,.45]){const step=Math.min(k*toZip,Math.max(0,toZip-1.6));if(step>.1)tries.push([seeP.clone().setY(seeQ.y).sub(seeQ).setY(0).setLength(step),false])}
        for(const [o,side] of tries){const c=seeQ.clone().add(o);/* the way there is clear and the lens is not in anything */const w=firstCameraHit(seeQ,o,.02,true);if(w)continue;
          const hh=zipHiddenFrom(c,seeR);if(hh===null)continue;if(hh<=.25){best={o,l:side?o:new T.Vector3(),h:hh};break}if(!best||hh<best.h-.001)best={o,l:side?o:new T.Vector3(),h:hh}}
        if(best&&(best.h<=.25||best.h<h0-.2)){seeWantOff.copy(best.o);seeWantLook.copy(best.l)}}}}
  const k=snap?1:Math.min(1,dt*4);seeOff.lerp(seeWantOff,k);seeLook.lerp(seeWantLook,k);camera.position.add(seeOff)}
// (task P1-W) Zip in a directed shot, for the 1.05 m figure (the shots were framed for 1.75 m: on blind run 48's path his head
// sat under the frame's bottom edge in the engine's shot and the says' shots): with his head in front of the lens and across
// the view but out of the band from SHOT_TOP under the top (the goal line's room) to SHOT_LOW over the bottom, the lens tilts
// toward him, at most SHOT_TILT, eased (a cut snaps). One rule for every shot; his height from ZIP_FORM.
const SHOT_TOP=.14,SHOT_LOW=.2,SHOT_TILT=T.MathUtils.degToRad(12);let shotTilt=0;const zisV=new T.Vector3();
function zipInShot(dt:number,snap:boolean){if(!zipRig||ZIP_OLD){shotTilt=0;return}zisV.copy(zip.position).setY(zip.position.y+ZIP_FORM.headTop).project(camera);let want=0;
  if(zisV.z<1&&Math.abs(zisV.x)<1){const top=1-2*SHOT_TOP,low=-1+2*SHOT_LOW,half=camera.fov*Math.PI/360;/* (NDC y to an angle: near enough for a few degrees) */
    if(zisV.y<low)want=-Math.min(SHOT_TILT,Math.atan((low-zisV.y)*Math.tan(half)));else if(zisV.y>top)want=Math.min(SHOT_TILT,Math.atan((zisV.y-top)*Math.tan(half)));}
  /* (measured from the shot's own aim each frame; positive turns the lens up: his head under the band turns it down) */
  shotTilt=snap?want:shotTilt+(want-shotTilt)*Math.min(1,dt*4);if(Math.abs(shotTilt)>1e-4)camera.rotateX(shotTilt)}
// test hook: a fixed camera for look-dev shots (__arcade.frame)
let camOverride:{p:T.Vector3,t:T.Vector3}|null=null;let lastCut:number|undefined;  // a directed shot's cut number: a new one snaps the camera (a film cut)
const shakeV=new T.Vector3();
// Pressed right up against Zip (a wall behind, the player turning the camera into it), his body
// would fill the screen. Fade him out with a screen-door dither instead (alphaHash: no sorting
// trouble), as third-person games do; he comes back as the camera pulls away.
let zipFade=1,zipMats:T.Material[]|null=null;
function fadeZipNear(){const d=camera.position.distanceTo(tmpHead.copy(zip.position).setY(zip.position.y+CAM_HEAD)),k=T.MathUtils.smoothstep(d,.85,1.45);
  // (small steps are skipped, but the ends are always reached: a fade left at .99 kept a faint dither on him with the lens
  // well away, task K4)
  if(k===zipFade||(Math.abs(k-zipFade)<.01&&k>0&&k<1))return;zipFade=k;
  // Zip's own copies of his materials (they may be shared with the world), dithered from now on
  if(!zipMats){zipMats=[];const own=new Map<T.Material,T.Material>();zip.traverse(o=>{const me=o as T.Mesh;if(!me.material)return;const mine=(x:T.Material)=>{let c=own.get(x);if(!c){c=x.clone();c.alphaHash=true;c.needsUpdate=true;own.set(x,c);zipMats!.push(c)}return c};me.material=Array.isArray(me.material)?me.material.map(mine):mine(me.material)})}
  for(const m of zipMats)m.opacity=k}
const tmpHead=new T.Vector3();
// the fade on Zip follows the camera whatever moved it: a directed shot or override used to leave
// him as a dithered ghost from the last close follow-camera frame (run 14, the lantern dialogue)
function cameraUpdate(dt:number){handOver.back();ownLens.settle(!!(story?.shot??utterLab?.shot));/* (task ST1, W1226-JB1-15) whatever a lens left behind, the game's own field of view (or the shot's) stands again before anything is laid on *//* (task JG1) */leapPlace?.keep();firstViewTick(dt);/* (task ST1, C1) before the leap's own distance is laid on the zoom: an open glide in the first metres left the lens at 6.6 m */{const L=leapPlace?.lens,y=zip.position.y;if(L){zip.position.y=L.y;zoom+=L.out}cameraUpdateInner(dt);if(L){zip.position.y=y;zoom-=L.out}}if(dt>=.5||camOverride)handOver.stop();handOver.after(dt>=.5?0:dt);fadeZipNear()}/* (task CM1: the hand-over laid over whatever placed the lens, taken off again first thing) */
// (task CM1, AV4-N01: "camera snaps down toward feet during an active bubble", "canopy fills the lens twice") whenever the lens
// goes from one keeper to another (the player's view, a talk's close shot, a shot that eases in), it goes round him in one move
// (kit/lens-glide.ts), never on the straight line between the two, which passed over his head in half a second. HAND: the least
// seconds and the most degrees a second, in (toward a shot) and out (back to the player's view: sooner, they want to walk);
// `cut`: a shot that was cut to and stands further round than this is left by a cut too
const HAND={in:{secs:1.3,rate:65},out:{secs:1,rate:85},cut:100*Math.PI/180};let followSnap=false;/* (task CM2, CM1-D3: in .9 s, 100; out .7 s, 135: brisk) */
const handPivot=new T.Vector3(),handD=new T.Vector3();
const handHit=(p:T.Vector3)=>{handPivot.copy(zip.position).y+=CAM_HEAD;handD.subVectors(p,handPivot);const L=handD.length();if(L<.4)return 1;const h=firstCameraHit(handPivot,handD,.15);return h&&h.distance<L?Math.max(.35,(h.distance-.25)/L):1};
const handOver=createLensGlide(camera,()=>zip.position,{haste:1,keep:handHit,cost:p=>{let c=handHit(p)<.98?.8:0;for(const o of people){if(!shown(o))continue;o.getWorldPosition(sP);if(Math.hypot(sP.x-p.x,sP.z-p.z)<.8){c+=.35;break}}return c}});
// Back from a dialogue or directed shot (already a cut): if the follow camera would come back pressed
// into a wall or planter behind Zip, come back on the nearest clear side instead. After Mira's first
// line it came back 0.9 m from Zip with him faded to a ghost (9 Oct, measured: tools/camprobe).
let wasShot=false,shotWasCut=false/* (task CM1) */;
// (task P1-W; blind run 48: "the camera swung on its own a lot": 12 unasked turns of 30 deg or more along its path, most of
// them directed shots that came back to a new view) a directed shot gives the view back: the player's yaw, pitch and zoom from
// before it, unless the story moved Zip more than SHOT_FRESH m meanwhile (a new place): then from behind him, a fresh start
const SHOT_FRESH=3;const preShot={yaw:0,pitch:0,zoom:0,x:0,z:0,t:0,own:false,asDrawn:false/* (task ST1) */};let viewOwned=false;   /* (own: the player had a view before it; the title and the opening come before any) */
// the room behind Zip along a yaw, as the follow camera measures it (three rays a shoulder apart)
const rcO=new T.Vector3(),rcD=new T.Vector3(),rcS=new T.Vector3();
function roomAt(a:number){const full=zoom;rcD.set(Math.sin(a)*Math.cos(pitch),(CAM_BASE+Math.sin(pitch)*zoom-CAM_HEAD)/zoom,Math.cos(a)*Math.cos(pitch)).normalize();rcS.set(rcD.z,0,-rcD.x).normalize().multiplyScalar(.3);let c=full;
  for(const o of [-1,0,1]){rcO.copy(zip.position).addScaledVector(rcS,o);rcO.y+=CAM_HEAD;const hit=firstCameraHit(rcO,rcD.clone().multiplyScalar(full),.15);if(hit)c=Math.min(c,hit.distance-.3)}return c}
function resumeClear(){if(!facadeStudy||roomAt(yaw)>=2.6)return;let best=yaw,bc=roomAt(yaw);
  /* (task P1-G: back from a shot to the player's own view, nudged at most a quarter-turn's third, not swung round to a new one) */for(const d of [.25,-.25,.45,-.45]){const c=roomAt(yaw+d)-Math.abs(d)*.3;if(c>bc+.5){bc=c;best=yaw+d}}
  if(best!==yaw){camTurn.resume+=Math.abs(best-yaw);yaw=best;facadeMoveYaw=yaw;camDist=0}}
// Framing (task K2, kit/framing.ts; blind testers: "Zip dead centre with a pole through his head", "the camera behind
// trees"): Zip stands a third of the way across the frame on the side the goal or the turn is, eased in and out and
// centred in close spaces, shots and talk; and the lens slides a little sideways when a post, a trunk or a person would
// stand over him on screen (they used to dither through him: the lamp pole at the skiff court, RTX 27 Nov), before
// anything fades. ?frame=0 turns both off (the camera as before).
const framingOn=new URLSearchParams(location.search).get('frame')!=='0';
// The steady camera (task K5; two blind critics, 29 Nov: "it swings on its own as you walk, so 'left' changes meaning
// mid-step", "twice it ended up in a corner with my robot off screen"): the view's yaw changes only by the player's look
// input, an explicit turn (the goal arrow, a cut), or a slow follow round behind Zip after the player has pushed one way
// for a while (kit/steady-follow.ts). No glances at new goals, no whiskers, no room slips while walking (a squeeze pulls
// the lens in instead), no turn on tap-walks or the arrow's walk assist. The K2 shoulder and slide become sideways offsets
// of the lens AND its aim (the view stays parallel), and a push means what the screen shows: the walk's bearing is the
// view's own yaw. ?steady=0: the camera as before.
const steady=new URLSearchParams(location.search).get('steady')!=='0';
/** (task P1-Y2) the follow view's furthest look down (radians): the drag's own pitch limit (0.6, about 34 degrees); past it the aim rises (with a wall behind him the lens came in to his head, about 2.3 m up, and looked 56-58 degrees down at the outlook's court: blind run 52 step 53) */const FOLLOW_VIEW={downMax:.6};let viewClamped=0;
const lazy=lazyFollowState(),STEADY_SHOULDER={...SHOULDER,hold:1.5},SHOULDER_ROOM=.9;let pushX=0,pushZ=0,pushSX=0,pushSZ=0,pushOn=false,shoulderOff=0;const sideN=new T.Vector3();
const shoulder=shoulderState(1);let camPerson=0,camSlide=0,slideWant=0,slideT=0,slenderT=0,zipTop=0;const slideV=new T.Vector3(),lastZip=new T.Vector3(1e9,0,0),Y_AXIS=new T.Vector3(0,1,0);
let slender:{o:T.Mesh,b:T.Box3}[]=[];const people:T.Object3D[]=[];
// the things that clear the sight line by dithering (posts, lamps, trunks: canopy.ts clearSight) and the people
function gatherSlender(){slender=[];people.length=0;scene.traverse(o=>{const m=o as T.Mesh,mt=m.material as T.Material|undefined;if(m.isMesh&&mt&&!Array.isArray(mt)&&/vl-sight-dither/.test(mt.customProgramCacheKey?.()??''))slender.push({o:m,b:new T.Box3().setFromObject(m)});
  if((o.userData.fade?.dither||o.name==='Townsperson'||o.name==='Mira')&&o!==zip)people.push(o)})}
const sRay=new T.Ray(),sD=new T.Vector3(),sHit=new T.Vector3(),sPt=new T.Vector3(),sCand=new T.Vector3(),sP=new T.Vector3();
const shown=(o:T.Object3D)=>{for(let q:T.Object3D|null=o;q;q=q.parent)if(!q.visible)return false;return true};
/** (task JB1) a morphing slender mesh (the town gate's leaves, the gap's tip) has no triangle tree, and three's own raycast blended all its triangles for every ray: up to 130 ms a frame by the gate.
 *  Its stand-in is the same mesh with the morph baked in as it stands, which the tree does answer for; baked again only when an influence has moved by more than MORPH_STEP. It shares the mesh's own matrix, so a leaf that turns still answers right. */
const MORPH_STEP=.15,morphStands=new WeakMap<T.Mesh,{g:T.BufferGeometry,at:number[],m:T.Mesh}>(),morphV=new T.Vector3();   // (task JB1)
function morphStand(o:T.Mesh):T.Mesh|null{const inf=o.morphTargetInfluences,g=o.geometry;if(!inf||!g.morphAttributes.position||(o as T.SkinnedMesh).isSkinnedMesh||(o as T.InstancedMesh).isInstancedMesh)return null;   // (task JB1)
  const c=morphStands.get(o);if(c&&c.g===g&&inf.every((v,i)=>Math.abs(v-c.at[i])<=MORPH_STEP)){c.m.material=o.material;return c.m}   // (task JB1)
  const n=g.getAttribute('position').count,xyz=new Float32Array(n*3);for(let i=0;i<n;i++)o.getVertexPosition(i,morphV).toArray(xyz,i*3);   // (task JB1)
  const baked=new T.BufferGeometry();baked.setAttribute('position',new T.BufferAttribute(xyz,3));baked.setIndex(g.index);baked.setDrawRange(g.drawRange.start,g.drawRange.count);for(const r of g.groups)baked.addGroup(r.start,r.count,r.materialIndex);   // (task JB1)
  const m=new T.Mesh(baked,o.material);m.matrixWorld=o.matrixWorld;morphStands.set(o,{g,at:[...inf],m});return m}   // (task JB1)
/** the first slender thing on the line from `from` through `to` and up to `beyond` metres past it: its distance minus
 *  the line's length (negative: in front of the point), or Infinity */
function slenderAlong(from:T.Vector3,to:T.Vector3,beyond:number){sD.subVectors(to,from);const L=sD.length();if(L<.01)return Infinity;sD.divideScalar(L);sRay.set(from,sD);const far=L+beyond;let best=Infinity;
  for(const {o,b} of slender){if(!sRay.intersectBox(b,sHit)||sHit.distanceTo(from)>far||!shown(o))continue;
    let d=meshFirstHit(o,sRay,0,far,.3);if(d===undefined){const st=morphStand(o);if(st)d=meshFirstHit(st,sRay,0,far,.3)}/* (task JB1) */if(d===undefined){ray.set(from,sD);ray.near=.3;ray.far=far;const h=ray.intersectObject(o,false)[0];ray.near=0;d=h?h.distance:null}if(d!==null&&d<best)best=d}
  return best-L}
// Zip's points the lens should see (across: m along the lens's right; up: m above his feet; weight)
const ZIP_POINTS:[number,number,number][]=[[0,-.2,.2],[-.2,-.26,.12],[.2,-.26,.12],[0,.95,.14],[-.3,1,.1],[.3,1,.1],[-.2,.55,.06],[.2,.55,.06]];   // (his shoulders too: a pole by his arm still dithers over him)
/** how much of Zip is covered (0..1) from the lens at `cand`; NaN when the lens can't stand there */
function coverFrom(cand:T.Vector3,base:T.Vector3,pivot:T.Vector3,right:T.Vector3){
  cameraDelta.subVectors(cand,pivot);const L=cameraDelta.length(),wall=firstCameraHit(pivot,cameraDelta,.15);if(wall&&wall.distance<L-.1)return NaN;
  if(cand.distanceToSquared(base)>.01){cameraDelta.subVectors(cand,base);const w=firstCameraHit(base,cameraDelta,.05);if(w&&w.distance<cameraDelta.length()+.2)return NaN}
  let c=0;for(const [x,y,w] of ZIP_POINTS){sPt.copy(zip.position).addScaledVector(right,x);sPt.y+=y<0?zipTop+y:y;const a=slenderAlong(cand,sPt,2.2);if(a<-.1)c+=w;else if(a>.25&&a<2.2&&y<0)c+=w*.5;   /* (a post just in front of him counts: the skiff-court lamp stands 0.23 m before his head) */
    else for(const o of people){if(!shown(o))continue;const f=o.userData.fade??{halfW:.4,y0:0,y1:1.9};o.getWorldPosition(sP);if(figureGap(cand.x,cand.y,cand.z,sPt.x,sPt.y,sPt.z,sP.x,sP.z,sP.y+f.y0,sP.y+f.y1)<f.halfW*.85+.1){c+=w;break}}}
  // a person right by the lens fills the frame even off the line to him
  for(const o of people){if(!shown(o))continue;o.getWorldPosition(sP);const r=(o.userData.fade?.halfW??.4)*.85;if(Math.hypot(sP.x-cand.x,sP.z-cand.z)-r<.6&&sP.distanceToSquared(zip.position)>.25){c+=.3;break}}
  return Math.min(1,c)}
// (task SC1, scene B) the court under the Warden (story.ts runs the film): the quiet coming one thing at a time (kit/soundscape.ts
// quiet), the people stilled and their signs gone white (court-scene.ts hush), colour leaving from the edges inward but
// for Zip, Mira and her dome (kit/lens-focus.ts drain); afterwards, two or three who went with him stay pale
let quietK=0,drainWas=0,miraObj:T.Object3D|null|undefined;const wkA=new T.Vector3(),wkB=new T.Vector3(),wkKeep=new T.Vector4();
function tickWardenScene(dt:number){if(!story||paintedParams.get('level')!=='city')return;
  // (task SC2) the run (first-run.ts) says how still, white, drained and quiet the court is, whom the colour keeps (Zip always),
  // where people look and who walks after him
  const R=story.runScene;if(R){scape?.quiet(R.quiet);court?.hush(R.still,R.white,R.drain*.6);court?.after(R.after);court?.gaze(R.gaze);if(R.follow>0)court?.follow(FIRST_RUN.follow.ids,R.gaze??wkA.set(.6,0,23),FIRST_RUN.follow.walk,R.follow);
    const lens=post?.lens;if(!lens)return;
    if(R.drain>.004){camera.updateMatrixWorld();let x0=1,x1=-1,y0=1,y1=-1;const add=(p:T.Vector3)=>{p.project(camera);if(p.z>1)return;x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)};
      for(const o of [zip,...R.keep]){if(!o.visible)continue;const r=o===zip?.45:(o as T.Mesh).isMesh?1.5:.45,top=o===zip?ZIP_FORM.headTop:(o as T.Mesh).isMesh?1.5:1.85;for(const [dx,dy,dz] of [[-r,0,0],[r,0,0],[0,0,-r],[0,0,r],[0,top,0]])add(wkB.copy(o.position).add(wkA.set(dx,dy,dz)))}
      if(x1>=x0){const cx=(x0+x1)/4+.5,cy=(y0+y1)/4+.5,rx=(x1-x0)/4+.05,ry=(y1-y0)/4+.06;lens.set(0,null,T.MathUtils.smoothstep(R.drain,0,1)*WARDEN_TAKES.drain.most,wkKeep.set(cx,cy,rx*1.35,ry*1.3));(window as any).__vlKeep={keep:wkKeep.toArray().map(v=>+v.toFixed(3)),enabled:lens.enabled,drain:lens.uniforms.uDrain.value}}else lens.set(0,null,T.MathUtils.smoothstep(R.drain,0,1)*WARDEN_TAKES.drain.most,wkKeep.set(-5,-5,.01,.01));drainWas=1}
    else if(drainWas){drainWas=0;lens.set(0,null,0,null)}return}
  const A=(window as any).__vlAttack,inA=story.beat==='attack',caseT=inA?(A?.case?.t??-1):-1,drain=inA?(A?.drain??0):0,W=WARDEN_TAKES;
  const qWant=caseT>=0?Math.min(1,caseT/W.quiet.secs):0;quietK=qWant>quietK?qWant:Math.max(qWant,quietK-dt/W.quiet.back);scape?.quiet(quietK);
  court?.hush(caseT>=0?1:0,caseT>=0?1:0,drain*.6);court?.after(!inA&&story.beat!=='meet'?W.after:null);
  const lens=post?.lens;if(!lens)return;
  if(drain>.004){if(miraObj===undefined)miraObj=scene.getObjectByName('Mira')??null;camera.updateMatrixWorld();
    wkA.copy(zip.position).setY(zip.position.y+1).project(camera);wkB.copy(miraObj?.position??zip.position).setY((miraObj?.position.y??zip.position.y)+1).project(camera);
    const cx=(wkA.x+wkB.x)/4+.5,cy=(wkA.y+wkB.y)/4+.5,rx=Math.abs(wkA.x-wkB.x)/4+W.drain.keep/camera.aspect,ry=Math.abs(wkA.y-wkB.y)/4+W.drain.keep;
    lens.set(0,null,T.MathUtils.smoothstep(drain,0,1)*W.drain.most,wkKeep.set(cx,cy,rx,ry*1.3));drainWas=1}
  else if(drainWas){drainWas=0;lens.set(0,null,0,null)}}
// (task SC1) the film coming in (court-scene.ts): the follow camera works on as always; the frame drawn is eased from its
// place to the close shot, and put back before the next update
let court:import('./court-scene').CourtScene|null=null;let ciSaved=false,ciIn=false,ciWas=0;const ciPos=new T.Vector3(),ciQ=new T.Quaternion();   // (task CM1)
// (task CM2, AV5 P 324-351) a picture becomes the player's own view: their yaw is the way it looks, so a push means what it shows and the lens backs out with no turn. Where a
// wall stands behind him that way, the nearest bearing with room. Not after a talk: it left them facing across the way they were walking
function viewFromShot(from:T.Vector3,to:T.Vector3){const f=Math.atan2(from.x-to.x,from.z-to.z);let a=f,most=-1;
  for(const d of [0,.25,-.25,.5,-.5,.75,-.75,1,-1]){const r=roomAt(f+d);if(r>most+.4){most=r;a=f+d}if(most>zoom*.8)break}
  yaw=a;roomSlip=0;roomWant=0;facadeMoveYaw=yaw;camLog('talk-view',{yaw:+yaw.toFixed(2),room:+most.toFixed(1)})}
function closeInBlend(){/* (task CM1) the close shot is the lens's place from the moment the film comes in until it lets go; the hand-over (handOver) carries the lens there and back round him. (A straight mix of the two places passed .7 m over his head: 51 degrees in a tenth of a second, 12 down, while he was spoken to) */
  const k=court?.k??0,inNow=k>.0005&&(k>ciWas||(k===ciWas&&ciIn));
  if(inNow!==ciIn){ciIn=inNow;if(!inNow&&k===0&&ciWas>.15)handOver.stop();/* (dropped at once: whoever took the lens moves it) */else{const h=inNow?HAND.in:HAND.out;handOver.start(h.secs,0,undefined,h.rate)}}
  ciWas=k;if(!ciIn)return;
  ciPos.copy(camera.position);ciQ.copy(camera.quaternion);ciSaved=true;
  camera.position.copy(court!.pos);camera.lookAt(court!.look);const z=1-(1-court!.zoom)/k;camera.fov=2*Math.atan(Math.tan(ownLens.own/* (task ST1) */*Math.PI/360)*z)*180/Math.PI;camera.updateProjectionMatrix()}
// (task CM1) how the follow lens makes way, as a good third-person camera does: `soon`: it looks this far (s) along his walk and starts
// toward the room there will be, gently (`soonRate`, 1/s); `overAfter`: a low thing is looked over only once it has stood in the way
// this long (s), never begun while a line is up; `spring`: that rise is a spring (1/s: no jerk at either end); `hold`: room found again
// must last (s) before the lens goes back out (no pumping past a row of posts); `tilt`: what the camera tilts by itself stays under this
// (rad/s), `lineDown`: and looks down no further than this (rad) in a spoken line; `keep`: he stays within this share of half the
// picture's height; `thin`: a thing with clear air this far (m) to both sides of the line is passed, not come in for (what it hides fades)
const CAM_WAY={soon:[.25,.5],soonRate:3.5,overAfter:.35,spring:5,hold:.35,tilt:40*Math.PI/180,lineDown:.3,keep:.62,thin:.8,duckIn:9};
let pinT=0,roomPin=false,crowdT=0,crowdUp=0/* (task CM2) */;let overT=0,overV=0,clearT=0,liftNow=0,viewTilt=NaN,tiltPitch=0;const wayV=new T.Vector3(),wayP=new T.Vector3(),wayLast=new T.Vector3(1e9,0,0),wayO=new T.Vector3(),wayD=new T.Vector3();
const lineUp=()=>!!hudWorld?.air.drawn.some(d=>d.alpha>.1&&d.key!=='goal'&&d.key!=='toast');
/** the room behind him from `from` toward the lens (camDir, `full` m): three rays a shoulder apart; a thin thing well behind him leaves the way open */
function wayRoom(from:T.Vector3,full:number,rise=0){let c=full;wayD.copy(camDir).multiplyScalar(full);
  for(const o of [-1,0,1]){wayO.copy(from).addScaledVector(camSide,o);wayO.y+=rise;const hit=firstCameraHit(wayO,wayD,.15);
    // never closer than .9 m (Zip pressed into the lens, run 17); but a wall right behind him on the centre line would leave the lens
    // inside it, the whole screen one dark colour (run 28): then the lens stops just short of the wall, close over his shoulder
    if(hit)c=Math.min(c,!rise&&o===0&&hit.distance<1.2?Math.max(.3,hit.distance-.12):Math.max(.9,hit.distance-.3))}
  if(c<full){let free=true;for(const o of [-1,1]){wayO.copy(from).addScaledVector(camSide,o*CAM_WAY.thin/.3);wayO.y+=rise;if(firstCameraHit(wayO,wayD,.15)){free=false;break}}
    if(free&&!lensIn(wayO.copy(from).addScaledVector(camDir,full)))return full}
  return c}
const lensIn=(p:T.Vector3)=>cameraGrid?.classAt(p)===SOLID;
/** (task CM2, CR3b-05) what the last guard finds on the line `d` from `from` is a thin thing with clear air to both sides, which wayRoom lets the lens stand out past: the guard leaves it
 *  too (it threw the lens in short of the post in one frame, and out again), unless it is right behind him or the lens is in it */
const thinS=new T.Vector3(),thinO=new T.Vector3();let camThin=0;
function passedThin(from:T.Vector3,d:T.Vector3,hit:number){if(hit<1.2)return false;thinS.set(d.z,0,-d.x).normalize();
  for(const o of [-1,1]){thinO.copy(from).addScaledVector(thinS,o*CAM_WAY.thin);if(firstCameraHit(thinO,d,.15))return false}
  if(lensIn(thinO.copy(from).add(d)))return false;camThin++;return true}
/** (task CM2, AV5 P 299-311) the side with more room round the lens at `at` (+1: to the right of the picture, -1: the left, 0: as much either way). The things that thin
 *  out count too (a pier, a jamb, a pole): the lens passes them, but one standing close on the side he looks past filled that third of the picture */
const roomO=new T.Vector3(),roomDir=new T.Vector3();let roomSide=0,roomSideT=0;
/** (task JB1, LOOK-1) up on a bar he stands higher than what grows beside it, and a gate, an arch or a post close to the line from the lens to him was drawn half dissolved, or with its hollow showing.
 *  Which side of that line is the clearer (+1: the lens's right, -1: its left, 0: nothing near it): three lines on each hand to where the lens would stand with its shoulder there (`lens` m aside). The shoulder and the slide then go that way together. */
const BAR_VIEW={out:[0,.4,.8],lens:1.6,slide:1.2,cost:.35,every:.2};let barSide=0,barT=0,barN=[0,0],barSlid=false;const barA=new T.Vector3(),barB=new T.Vector3(),barP=new T.Vector3();   // (task JB1, LOOK-1)
function barView(from:T.Vector3,at:T.Vector3):number{const n=[0,0];for(const k of [0,1])for(const d of BAR_VIEW.out){const s=k?-d:d;if(slenderAlong(barA.copy(from).addScaledVector(sideN,s),barB.copy(at).addScaledVector(sideN,s+(k?-1:1)*BAR_VIEW.lens),0)<0)n[k]++}barN=n;   // (task JB1, LOOK-1)
  return n[0]===n[1]?(n[0]?barSide:0):n[0]<n[1]?1:-1}   // (task JB1, LOOK-1)
function widerSide(at:T.Vector3):number{const far=2.6,room=[far,far];
  for(const i of [0,1])for(const a of [.6,1,1.5]){const s=i?1:-1;roomO.copy(at);roomDir.copy(camDir).setY(0).normalize().multiplyScalar(-Math.cos(a)).addScaledVector(sideN,s*Math.sin(a)).normalize();
    ray.set(roomO,roomDir);ray.near=0;ray.far=far;for(const{o,b}of slender){if(!ray.ray.intersectBox(b,sHit)||(!b.containsPoint(roomO)&&sHit.distanceTo(roomO)>far)||!shown(o))continue;const d=meshFirstHit(o,ray.ray,0,far,.05);if(typeof d==='number')room[i]=Math.min(room[i],d)}
    const w=firstCameraHit(roomO,thinS.copy(roomDir).multiplyScalar(far),.05);if(w)room[i]=Math.min(room[i],w.distance)}
  const d=room[1]-room[0];return Math.abs(d)>(roomSide?.3:.7)?Math.sign(d):0}
/** (task CM2, CM2-D2) standing still: how far back the lens may be so that a pier or a jamb it stands behind (one of the things that thin out) does not fill a side of the picture (m; `full`: nothing does).
 *  Asked from the lens's full distance, so coming in does not change the answer */
let pierLim=1e9,pierT=0,pierStill=0;
function pastPier(from:T.Vector3,whole:number):number{let lim=whole;/* (a pier is deeper than the face it shows: asked again from where the first answer puts the lens) */for(let n=0;n<3;n++){const w=pierAt(from,lim);if(w>=lim)break;lim=w}return lim}
function pierAt(from:T.Vector3,full:number):number{roomO.copy(from).addScaledVector(camDir,full);thinS.set(camDir.z,0,-camDir.x).normalize();if(steady)roomO.addScaledVector(thinS,shoulderOff);let lim=full;
  for(const s of [-1,1]){let n=0,most=0;for(const a of [.15,.3,.45,.6]){roomDir.copy(camDir).setY(0).normalize().multiplyScalar(-Math.cos(a)).addScaledVector(thinS,s*Math.sin(a)).normalize();ray.set(roomO,roomDir);let d=3.4;
    for(const{o,b}of slender){if(!ray.ray.intersectBox(b,sHit)||(!b.containsPoint(roomO)&&sHit.distanceTo(roomO)>d)||!shown(o))continue;const h=meshFirstHit(o,ray.ray,0,d,.05);if(typeof h==='number')d=Math.min(d,h)}
    if(d<3.4){n++;most=Math.max(most,d*Math.cos(a))}}
    if(n>=2)lim=Math.min(lim,Math.max(Math.min(full,2.4),full-most-.5))}
  return lim}
// (task ST1) the first view: the lens stands farther back and flatter than the walk's (`lens` in worlds/first-words-run-morning.ts) and comes in to the walk's own as he goes the first metres; the player's own zoom or tilt ends it
let firstView:{x:number,z:number,zoom:number,pitch:number,to:number,laidZ:number,laidP:number,yaw:number,k:number,tilted?:boolean,his?:number}|null=null;(window as any).__vlFirstView=(z:number,p:number)=>{firstView={x:zip.position.x,z:zip.position.z,zoom:z,pitch:p,to:startZoom(),laidZ:z,laidP:p,yaw,k:0};zoom=z;pitch=p;shoulder.side=1;shoulder.k=1;shoulder.wantFor=0};
function firstViewTick(dt:number){const F=firstView;if(!F||wasShot)return;/* (task ST1) a shot keeps the walk's own zoom aside and puts it back: counted on meanwhile, the first view's 6.6 m came back and stayed */if(Math.abs(zoom-F.laidZ)>.01){firstView=null;return}if(F.tilted===undefined&&(Math.abs(pitch-F.laidP)>.01||elapsed-lastDragT<.3&&Math.abs(pitch-F.laidP)>1e-4))F.tilted=true;/* (his drag, however slow: two pixels a frame were under .01 and put back each time) *//* (task ST1, C1) only his own zoom drops the first view as it stands; a tilt is his from then on, and the lens still comes in to the walk's own distance, in a second (any slanted drag left it 6.6 m off for good) */const d=Math.hypot(zip.position.x-F.x,zip.position.z-F.z),turn=Math.abs(Math.atan2(Math.sin(yaw-F.yaw),Math.cos(yaw-F.yaw)));if(F.his!==undefined||F.tilted||turn>.25)F.his=(F.his??0)+Math.min(dt,.1);const k=F.k=Math.max(F.k,T.MathUtils.smoothstep(d,.6,5),T.MathUtils.smoothstep(F.his??0,0,1))/* (task ST1, GW1225-06, W1226-JB1-13) looking another way it is no longer the first view: the lens stayed 6.6 m off behind whoever stood there */;zoom=F.laidZ=F.zoom+(F.to-F.zoom)*k;if(F.tilted===undefined)pitch=F.laidP=F.pitch+(arrivalPitch-F.pitch)*k;if(k>=1)firstView=null}
function cameraUpdateInner(dt:number){if(camOverride){camera.position.copy(camOverride.p);camera.lookAt(camOverride.t);return}
  if(ciSaved){ciSaved=false;camera.position.copy(ciPos);camera.quaternion.copy(ciQ);/* (task CM1; task ST1: the field of view is put back by ownLens.settle, whoever touched it) */}
  const started=performance.now();
  if(dt<.5)glanceAtGoal(dt);
  // Puzzle shot: a fixed, readable view of the speech rail while it is in use.
  const shot=(story?.shot??utterLab?.shot);SIGHT_SHOT.value=shot||guide?.cardOpen?1:0;
  if(!shot&&wasShot){wasShot=false;const moved=!preShot.own||Math.hypot(zip.position.x-preShot.x,zip.position.z-preShot.z)>SHOT_FRESH,y0=yaw;if(moved){yaw=zip.rotation.y;pitch=arrivalPitch;zoom=startZoom()}else{/* (task ST1, W1226-ST1-01) a look round he made while the shot had the picture is his: it is there when the shot lets go */const mine=lastDragT>preShot.t,his=mine?T.MathUtils.clamp(yaw-preShot.yaw,-1,1)/* (task ST1, LOOK-2) no more than he can have meant unseen */:0;yaw=preShot.yaw;if(!mine)pitch=preShot.pitch;zoom=preShot.zoom;if(!shotWasCut){const D=preShot.asDrawn&&handOver.active?handOver.drawn:null;viewFromShot(D?.pos??camera.position,D?.look??look)}/* (task ST1, C2) `asDrawn`: let go while the lens was still on its way in, the view is his as the picture stood, not where the shot was going: W took him toward the lens, away from what he saw *//* (task CM2, AV5 P 324-351: each word by the pool leaned the lens in and swung it back) a shot that eased in leaves him the way it looks */yaw+=his}/* (task ST2) a scene that ends with something to go to says which way he looks */zoom+=leapPlace?.lens?.out??0;/* (task ST1, CAM-1) cameraUpdate takes it off again */const back=viewBack.take();if(back!==null){yaw=back;pitch=arrivalPitch}facadeMoveYaw=yaw;roomSlip=0;roomWant=0;camDist=0;camTurn.resume+=Math.abs(((yaw-y0+Math.PI*3)%(Math.PI*2))-Math.PI);camLog('shot-back',{yaw:+yaw.toFixed(2),fresh:moved});resumeClear();/* (task CM1) */followSnap=true;const turn=Math.atan2(camera.position.x-zip.position.x,camera.position.z-zip.position.z)-yaw,round=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)));if(moved||(shotWasCut&&round>HAND.cut))handOver.stop();else handOver.start(HAND.out.secs,0,undefined,HAND.out.rate)}
  if(shot){preShot.asDrawn=(shot as {asDrawn?:boolean}).asDrawn===true;/* (task ST1) */const fresh=!wasShot;if(fresh){preShot.t=elapsed;preShot.yaw=yaw;preShot.pitch=pitch;preShot.zoom=zoom-(leapPlace?.lens?.out??0);/* (task ST1, CAM-1) without the leap's own distance: begun on the frame he landed, it stayed on for good */preShot.x=zip.position.x;preShot.z=zip.position.z;preShot.own=viewOwned}if((shot as {keeps?:boolean}).keeps===true){yaw=preShot.yaw;pitch=preShot.pitch}/* (task ST1, LOOK-1) a held picture that no look moves: what he turns unseen is not saved up */wasShot=true;shoulder.k=0;camSlide=slideWant=0;shoulderOff=0;const sc=(shot as {cut?:number}).cut,r=(shot as {rate?:number}).rate??4,cutNow=sc!==undefined&&sc!==lastCut;if(cutNow){camera.position.copy(shot.pos);look.copy(shot.look);handOver.stop()/* (task CM1) */}else if(fresh){/* (task CM1) a shot that eases in: the hand-over does the easing */camera.position.copy(shot.pos);look.copy(shot.look);handOver.start(HAND.in.secs,0,undefined,HAND.in.rate)}if(cutNow||fresh)shotWasCut=cutNow;ciIn=false;ciWas=1;lastCut=sc;
    if(shotClear){/* (K5) the shot's own place, eased, apart from the step it takes off what is near its lens */if(cutNow)shotBase.copy(shot.pos);else if(fresh)shotBase.copy(camera.position);shotBase.lerp(shot.pos,Math.min(1,dt*r));camera.position.copy(shotBase)}else camera.position.lerp(shot.pos,Math.min(1,dt*r));
    look.lerp(shot.look,Math.min(1,dt*Math.max(r,3)));const k=reduced?0:((shot as {shake?:number}).shake??0);if(k>.01)camera.position.add(shakeV.set((Math.random()-.5)*k*.5,(Math.random()-.5)*k*.35,(Math.random()-.5)*k*.5));
    const rawShot=!!(shot as {raw?:boolean}).raw;if(shotClear&&!rawShot)clearShotLens(look,dt,cutNow||fresh);if(shotSee&&!rawShot){seeSubject(look,dt,cutNow||fresh);sfLook.copy(look).add(seeLook);camera.lookAt(sfLook)}else camera.lookAt(look);/* (task P1-W: zipInShot is not called: tilting the engine's shot hid its fan of guesses at 844x390; see the notes) *//* a shot may lean (the flight leans into a slide) */const rl=reduced?0:((shot as {roll?:number}).roll??0);if(rl)camera.rotateZ(rl);return;}
  viewOwned=true;if(cameraQueryBounds.length!==cameraSolids.length)invalidateCameraGeometry();
  if(facadeStudy){
    // (K5) the one turn the steady camera makes by itself: round behind Zip, slowly, once the player has pushed one way a while
    if(steady&&dt<.5&&!dragging&&elapsed-lastDragT>=DRAG_CALM&&pointP<0&&glanceT<=0){const d=stepLazyFollow(lazy,dt,pushOn?{x:pushSX,z:pushSZ}:null,moveAmount>0,Math.atan2(-pushX,-pushZ),yaw+roomSlip,LAZY_P1Y3);if(d){yaw+=d;camTurn.follow+=Math.abs(d)}}
    const pivot=zip.position.clone().add(new T.Vector3(0,CAM_HEAD,0));
    const orbitAt=(angle:number)=>zip.position.clone().add(new T.Vector3(
      Math.sin(angle)*Math.cos(pitch)*zoom,
      CAM_BASE+Math.sin(pitch)*zoom,
      Math.cos(angle)*Math.cos(pitch)*zoom
    ));
    // Steady follow camera: the player's yaw is never overridden. When something
    // is in the way the camera slides in along the same line (fast in, slow out),
    // so it never flips to the other side of a wall; when it gets very close it
    // lifts to look over Zip. Small things in between fade instead (occluders).
    // Room (kit/camera-room.ts; blind runs 40-41: a drag into the wall of a doorway left the lens at his head, looking
    // past him or down at it): with the way behind him blocked close by, the camera slips round a little to the side
    // with room, and a drag that keeps pushing into the wall stops there. Once he walks, what is seen is his heading.
    // (only when the camera is already short of room: in the open this costs nothing)
    /* (task CM2, CM2-R8) he has stopped with something solid close behind him: the lens went in to .9 m and looked 43 degrees down at his head. It goes round, slowly, to the nearest side with room */
    pinT=camDist<1.5&&moveAmount<=0&&!dragging&&!(court&&court.k>0)?pinT+dt:0;const pinned=pinT>.3||(moveAmount<=0&&roomPin);roomPin=pinned;
    if((camDist<CAMERA_ROOM.want+.3||roomSlip!==0||dt>=.5)&&(!steady||dragging||dt>=.5||pinned)){const walking=moveAmount>0&&!dragging;/* the search (up to 13 angles x 3 rays) runs ten times a second, or at once under a finger: the slip eases at 5/s anyway */roomT-=dt;if(roomT<=0||dragging||dt>=.5){roomWant=roomySlip(yaw,roomAt,walking&&roomSpent>0?{...CAMERA_ROOM,walkSlip:Math.max(0,CAMERA_ROOM.walkSlip-roomSpent)}:CAMERA_ROOM,roomSlip,walking);roomT=ROOM_EVERY}const want=roomWant;if(want!==0&&roomSlip===0)camLog('room',{slip:+want.toFixed(2)});const was=yaw+roomSlip,r=stepSlip(yaw,roomSlip,want,dt,!!dragging,pinned&&!dragging?{...CAMERA_ROOM,rate:1.8}:CAMERA_ROOM);yaw=r.yaw;roomSlip=r.slip;camTurn.room+=Math.abs(yaw+roomSlip-was);/* walking: what is seen becomes his heading (at most walkSlip a squeeze, as the whiskers were) */if(walking&&roomSlip!==0){roomSpent+=Math.abs(roomSlip);yaw+=roomSlip;roomWant-=roomSlip;roomSlip=0}if(want===0)roomSpent=Math.max(0,roomSpent-dt*.25)}else{roomSpent=Math.max(0,roomSpent-dt*.25);/* (steady: a slip a drag made stays; walking folds it into the yaw, the view unchanged) */if(steady&&moveAmount>0&&roomSlip!==0){yaw+=roomSlip;roomWant-=roomSlip;roomSlip=0}}
    const target=orbitAt(yaw+roomSlip);
    // (K3) an arch, a beam or a crown over the line back to the lens: the lens drops so the line passes under it (at once
    // as Zip walks on under it, back up slowly once it is clear), instead of coming in to its underside
    if(lookOver&&cameraGrid){let lensY=target.y;for(let n=0;n<3;n++){cameraDelta.subVectors(target,pivot).setY(lensY-pivot.y);const L=cameraDelta.length(),ov=firstOverHit(pivot,cameraDelta);if(!ov)break;const h=duckHeight(pivot.y,lensY,ov.d/L,ov.bottom);if(!(h<lensY-.01))break;lensY=h}
      camDuck=easeDuck(camDuck,target.y-lensY,followSnap?1:dt,2.5,CAM_WAY.duckIn/* (task CM1) */);target.y-=camDuck}
    camDir.subVectors(target,pivot);const full=camDir.length();camDir.normalize();
    camSide.set(camDir.z,0,-camDir.x).normalize().multiplyScalar(.3);
    // (task CM1) the room now, and the room there will be where his walk takes him: the lens starts for that early and gently
    const snap=dt>=.5||followSnap;let clear=wayRoom(pivot,full),soon=full;
    if(!snap&&dt>0){if(wayLast.x<1e8){wayP.subVectors(zip.position,wayLast).divideScalar(dt).setY(0);if(wayP.length()>6)wayP.set(0,0,0);wayV.lerp(wayP,1-Math.exp(-dt*8))}}else if(snap)wayV.set(0,0,0);wayLast.copy(zip.position);
    if(moveAmount>0&&wayV.lengthSq()>.25)for(const t of CAM_WAY.soon){wayP.copy(zip.position).addScaledVector(wayV,t);if(!walkable(wayP))break;wayP.y=pivot.y;soon=Math.min(soon,wayRoom(wayP,full))}
    // A low thing behind Zip (a pedestal, a planter, a rail) shouldn't press the camera into his back: if a line from a little
    // higher up is much clearer, rise and look over it instead (task CM1: once it has stood there a moment, and not begun in a line)
    let over=0;
    if(clear<full*.6){const high=wayRoom(pivot,full,CAM_OVER);if(high>clear+1.2){overT+=dt;if(camOver>.3||snap||(overT>CAM_WAY.overAfter&&!lineUp())){clear=high;soon=Math.max(soon,high);over=CAM_OVER}}else overT=0}else overT=0;
    if(snap){camOver=over;overV=0}else{const w=CAM_WAY.spring,d2=Math.min(.05,dt);overV+=((over-camOver)*w*w-overV*2*w)*d2;camOver+=overV*d2}
    clearT=clear>camDist+.05?clearT+dt:0;
    if(!(camDist>0)||snap)camDist=clear;
    else if(clear<camDist)camDist+=(clear-camDist)*(1-Math.exp(-dt*18));
    else if(soon<camDist)camDist+=(soon-camDist)*(1-Math.exp(-dt*CAM_WAY.soonRate));
    else if(clearT>CAM_WAY.hold)camDist+=(Math.min(clear,soon)-camDist)*(1-Math.exp(-dt*2.5));
    // people (K2): a townsperson standing in the way back to the lens, or at the lens itself, would fill the frame (a
    // dithered figure across half the screen, town walk 27 Nov): the lens comes in, eased, to stand in front of them
    if(framingOn){let lim=full;slenderT-=dt;if(slenderT<=0){gatherSlender();slenderT=4}
      for(const o of people){if(!shown(o))continue;o.getWorldPosition(sP);const dx=sP.x-pivot.x,dz=sP.z-pivot.z;if(dx*dx+dz*dz>full*full+4)continue;const r=(o.userData.fade?.halfW??.4)*.85,lens=pivot.clone().addScaledVector(camDir,full);
        const g=figureGap(pivot.x,pivot.y,pivot.z,lens.x,lens.y,lens.z,sP.x,sP.z,sP.y-1,sP.y+3,.25,1.12),tt=((sP.x-pivot.x)*(lens.x-pivot.x)+(sP.z-pivot.z)*(lens.z-pivot.z))/Math.max(1e-6,(lens.x-pivot.x)**2+(lens.z-pivot.z)**2);/* (beside the lens counts too: a figure a metre to its side filled the frame, town walk 27 Nov) */if(g<r+(tt>.6?1.1:.45)){const t=((sP.x-pivot.x)*(lens.x-pivot.x)+(sP.z-pivot.z)*(lens.z-pivot.z))/Math.max(1e-6,(lens.x-pivot.x)**2+(lens.z-pivot.z)**2);lim=Math.min(lim,Math.max(2.2,t*full-r-.6))}}
      /* (task CM2, CM2-R4) somebody between the lens and him, off to the side, whose feet the picture's foot cuts off, stood large in front of him: the lens goes in past them where that leaves it 2.6 m from him, else it rises, so they stand lower in the picture */
      let cut=0,past=full;if(moveAmount>0||crowdUp>.02||crowdT>0){const tanV=Math.tan(camera.fov*Math.PI/360),tanH=tanV*camera.aspect,L=Math.hypot(camDir.x,camDir.z)||1,ax=camDir.x/L,az=camDir.z/L,D=Math.min(full,clear)*L;
        for(const o of people){if(!shown(o))continue;o.getWorldPosition(sP);const dx=sP.x-pivot.x,dz=sP.z-pivot.z,along=dx*ax+dz*az,a=D-along,side=Math.abs(dx*az-dz*ax);if(along<.5||a<.3||a>3||side>a*tanH+.3)continue;
          cut=Math.max(cut,1-T.MathUtils.smoothstep(a,2,2.9));if(along-.55>2.6)past=Math.min(past,(along-.55)/L)}}
      /* (task CM2, CM2-D2) */if(moveAmount>0||dragging){pierStill=0;pierLim=1e9}else{pierStill+=dt;pierT-=dt;if(pierStill>.6&&pierT<=0){pierT=.4;pierLim=Math.min(pierLim,pastPier(pivot,full))/* (kept until he moves or turns the view: the pier thins out for the lens, is not found the next time, and the lens went 3 to 4.3 m and back every 1.2 s) */}}lim=Math.min(lim,pierLim);
      crowdT=cut>.1?Math.min(1,crowdT+dt):Math.max(0,crowdT-dt*2);if(crowdT>.3&&past<full)lim=Math.min(lim,past);
      crowdUp=dt>=.5?0:crowdUp+((crowdT>.3&&past>=full?cut*.8:0)-crowdUp)*(1-Math.exp(-dt*2));
      if(firstView&&firstView.k<.35)lim=full/* (task ST1) the first view is composed: nobody stands on its line, and the lens is not brought in past the people beside it */;camPerson=dt>=.5||!(camPerson>0)?lim:camPerson+(lim-camPerson)*(1-Math.exp(-dt*(lim<camPerson?3:1.2)));if(camPerson<camDist)camDist=camPerson}
    const tight=1-T.MathUtils.smoothstep(camDist,1.3,3.2);
    desired.copy(pivot).addScaledVector(camDir,camDist);desired.y+=camOver+(framingOn?crowdUp:0)/* (task CM2) */;
    // Whiskers: squeezed against a wall, the camera eases round to the side with more room
    // (only while Zip moves and the player isn't steering the camera), like third-person games do.
    // only when really pinned, and only a little (up to ~50°): wider swings while walking read as "the camera
    // keeps spinning" and bent the walk with it (run 14: 54–61° turns during plain walks, measured by _camwhy)
    if(!steady&&tight>.35&&camDist<1.8&&!dragging&&moveAmount>0&&!(story?.shot??utterLab?.shot)){const pinned=true;let best=yaw,bestClear=camClearAt(yaw)+.6;for(const d of [-.45,.45,-.9,.9]){const c=camClearAt(yaw+d)-Math.abs(d)*.25;if(c>bestClear){bestClear=c;best=yaw+d}}if(best!==yaw){let dw=(best-yaw)*Math.min(1,dt*(pinned?3.2:1.6));dw=Math.sign(dw)*Math.min(Math.abs(dw),Math.max(0,WHISKER_MAX-whiskerSpent));whiskerSpent+=Math.abs(dw);yaw+=dw;camTurn.whisker+=Math.abs(dw);facadeMoveYaw=yaw}}else whiskerSpent=Math.max(0,whiskerSpent-dt*.25)
    // pressed right up against Zip: rise over him and look down, rather than fill the screen with him
    const squeeze=1-T.MathUtils.smoothstep(camDist,.9,1.8);
    // ...but never so far over him that the view looks straight down at the ground (runs 19 and 22:
    // "the camera diving into the ground", "a top-down view of my own head"): at most 55° above his head
    // ...and the player's own tilt still counts there (run 34, under the outlook's canopy: "I can't tilt the camera up. All I
    // see is the top of my own head and the floor"): tilting up past the usual pitch lowers the lift and raises the look
    const tiltUp=T.MathUtils.smoothstep(arrivalPitch-pitch,0,arrivalPitch+.13);
    /* (task CM1: the lift is eased; it came and went with the lens's distance) */const liftWas=liftNow;liftNow=0;if(tight>0){const flat=Math.max(.35,Math.hypot(desired.x-zip.position.x,desired.z-zip.position.z)),cap=pivot.y+Math.tan(MAX_LOOK_DOWN)*flat;camLift.set(0,Math.max(0,Math.min(tight*SQUEEZE_LIFT*(1-tiltUp)*T.MathUtils.smoothstep(camDist,.5,.9)/* no lift once the lens is right at his head, against a wall: it looks ahead instead */,cap-desired.y)),0);liftNow=camLift.y;if(!snap)camLift.y=liftNow=liftWas+(liftNow-liftWas)*(1-Math.exp(-dt*4));camLift.add(desired);cameraDelta.subVectors(camLift,pivot);const up=firstCameraHit(pivot,cameraDelta,.15);if(!up||up.distance>cameraDelta.length())desired.copy(camLift)}
    // (K5) the shoulder as a sideways step of the lens (its aim steps with it below): he stands a third across, the view
    // parallel to the yaw, so a side swap slides the view and never turns it. Never into a wall: it stops short of one
    if(steady&&framingOn){const talk=!!(story?.frozen||guide?.cardOpen||title?.active||ridePos);sideN.set(camDir.z,0,-camDir.x).normalize();
      const open=talk?0:T.MathUtils.smoothstep(camDist,1.8,2.8)*T.MathUtils.smoothstep(camera.aspect,.9,1.25);
      let goal:number|null=null,side=0;const b=guide?.beaconAt;
      if(b&&!dragging&&Math.hypot(b.x-zip.position.x,b.z-zip.position.z)>3){const aP=Math.atan2(pivot.x-desired.x,pivot.z-desired.z),aB=Math.atan2(b.x-desired.x,b.z-desired.z);goal=-Math.atan2(Math.sin(aB-aP),Math.cos(aB-aP))}
      if(lastZip.x<1e8&&dt>0&&dt<.5&&!dragging){const mx=zip.position.x-lastZip.x,mz=zip.position.z-lastZip.z,m=Math.hypot(mx,mz);if(m>dt*.8)side=(mx*sideN.x+mz*sideN.z)/m}
      lastZip.copy(zip.position);
      /* (task CM2) between walls the view opens to the roomier side, whatever the goal's side */if(open>0){roomSideT-=dt;if(roomSideT<=0||dt>=.5){roomSideT=.2;roomSide=widerSide(desired)}if(roomSide){goal=roomSide*.5;side=0}}else roomSide=0;if(firstView&&open>0){goal=.5;side=0}/* (task ST1) he stands on the left third of the first view, always */
      /* (task JB1, LOOK-1) */if(open>0&&!firstView&&leapPlace?.onTop){barT-=dt;if(barT<=0||dt>=.5){barT=BAR_VIEW.every;barSide=barView(barP.copy(pivot).setY(zip.position.y+.5),desired)}if(barSide){goal=barSide*.5;side=0}}else barSide=0;
      const k=stepShoulder(shoulder,dt,open,goal,side,STEADY_SHOULDER),tanH=Math.tan(camera.fov*Math.PI/360)*camera.aspect;
      let want=shoulderOffset(k,SHOULDER.across,tanH,Math.hypot(desired.x-pivot.x,desired.z-pivot.z));
      if(Math.abs(want)>.02){cameraDelta.copy(sideN).multiplyScalar(want);const w=firstCameraHit(desired,cameraDelta,.05);if(w)want=Math.sign(want)*Math.max(0,w.distance-.35);
        for(let n=0;n<4&&Math.abs(want)>.02;n++){sCand.copy(desired).addScaledVector(sideN,want);cameraDelta.subVectors(sCand,pivot);const w2=firstCameraHit(pivot,cameraDelta,.05);let ok=!w2||w2.distance>=cameraDelta.length()-.1;
          /* (and room round the lens itself: a jamb or pillar beside it would fill that side of the frame, the garden arch in K5's probe) */
          if(ok){const sg=Math.sign(want);camOrigin.copy(sCand);for(const [f,sd] of [[0,1],[.7,.7],[1,0]]){cameraDelta.set(-camDir.x*f+sideN.x*sg*sd,0,-camDir.z*f+sideN.z*sg*sd).normalize().multiplyScalar(SHOULDER_ROOM);const w3=firstCameraHit(camOrigin,cameraDelta,.02,true);if(w3){ok=false;break}}}
          if(ok)break;want*=.5}}
      shoulderOff=dt>=.5?want:shoulderOff+(want-shoulderOff)*(1-Math.exp(-dt*(Math.abs(want)<Math.abs(shoulderOff)-.05?8:3)));
      desired.addScaledVector(sideN,shoulderOff)}else shoulderOff=0;
    // the slide (K2): past a post, a trunk or a person that would stand over him (only with room: never in a squeeze)
    {const open=framingOn&&camDist>1.8&&camOver<.05;camSide.normalize();if(!zipTop)zipTop=new T.Box3().setFromObject(zip).max.y-zip.position.y;
      if(open){slideT-=dt;if(slideT<=0||dt>=.5){const base=desired.clone();slideWant=pickSlide(s=>coverFrom(sCand.copy(base).addScaledVector(camSide,s),base,pivot,camSide)+(barSide?BAR_VIEW.cost*Math.max(0,BAR_VIEW.slide-s*barSide):0)/* (task JB1, LOOK-1) */,barSlid&&!barSide?0/* (its slide is given back with it) */:slideWant);barSlid=barSide!==0;slideT=.1}}else slideWant=0;
      camSlide=stepSlide(camSlide,slideWant,dt);slideV.copy(camSide).multiplyScalar(camSlide);desired.add(slideV)}
    // (K3) a lens that would sit in a low thing (a planter, a bench, a sign: the camera does not come in for them) rises
    // out over it (at once; back down slowly)
    if(lookOver&&cameraGrid){camRise=easeDuck(camRise,cameraGrid.lift(desired),followSnap?1:dt,2.5,CAM_WAY.duckIn/* (task CM1) */);desired.y+=camRise}
    camera.position.lerp(desired,dt>=.5||followSnap?1:Math.min(1,dt*12));followSnap=false;/* (task CM1) */
    // (K3) ...and however it got here, the line from his head to it passes under anything overhead (not through it)
    if(lookOver&&cameraGrid){camOrigin.copy(pivot);cameraDelta.subVectors(camera.position,camOrigin);const L=cameraDelta.length(),ov=L>.35?firstOverHit(camOrigin,cameraDelta):null;if(ov){const h=duckHeight(camOrigin.y,camera.position.y,ov.d/L,ov.bottom,.12);if(h<camera.position.y)camera.position.y=dt>=.5?h:Math.max(h,camera.position.y-dt*3)/* (task CM1: it was put there at once) */}}
    // last word (blind runs 35-37: "the camera went inside a wall and everything was dots"): however the lens got here
    // (eased from a spot a turn has left, lifted over a hedge), nothing solid may stand between Zip's head and it; if
    // something does, the lens comes in short of it on the same line
    {camOrigin.copy(pivot);if(camOver>.05)camOrigin.y+=camOver;cameraDelta.subVectors(camera.position,camOrigin);let L=cameraDelta.length();/* (K5) the shoulder's step blocked (a pole by the line): the lens goes back behind him first, not in to his head */if(steady&&Math.abs(shoulderOff)>.05&&L>.35){const h0=firstCameraHit(camOrigin,cameraDelta,.05);if(h0&&h0.distance<L-.02&&!passedThin(camOrigin,cameraDelta,h0.distance)/* (task CM2) */){sCand.copy(camera.position).addScaledVector(sideN,-shoulderOff);cameraDelta.subVectors(sCand,camOrigin);const h1=firstCameraHit(camOrigin,cameraDelta,.05);if(!h1||h1.distance>=cameraDelta.length()-.02){camera.position.copy(sCand);shoulderOff=0}cameraDelta.subVectors(camera.position,camOrigin);L=cameraDelta.length()}}if(L>.35){const h=firstCameraHit(camOrigin,cameraDelta,.05);if(h&&h.distance<L-.02&&!passedThin(camOrigin,cameraDelta,h.distance)/* (task CM2) */){camera.position.copy(camOrigin).addScaledVector(cameraDelta.normalize(),Math.max(.3,h.distance-.15));camGuard++}}}
    const horizontalX=camera.position.x-slideV.x-zip.position.x,horizontalZ=camera.position.z-slideV.z-zip.position.z;   // (the walk's bearing leaves out the K2 slide)
    if(!steady&&Math.hypot(horizontalX,horizontalZ)>.5)facadeMoveYaw=Math.atan2(horizontalX,horizontalZ);
    // Frame the architecture above the player without lowering the physical
    // camera behind the courtyard's low walls when the player turns around.
    // (the lift fades as the camera comes close, so Zip never slips off the bottom of a phone screen)
    look.copy(pivot).add(new T.Vector3(0,(.5+framingLift())*T.MathUtils.smoothstep(camDist,1.8,5.5),0));
    // squeezed close: look past Zip's shoulder at where he is going, not down at his head
    if(tight>0){const k=tight*(1-squeeze);look.x-=camDir.x*k*1.1;look.z-=camDir.z*k*1.1;look.y-=tight*.2}
    // closer still (a wall right behind him): look ahead, the way he faces, not at the point the lens is in
    {const ahead=1-T.MathUtils.smoothstep(camDist,.35,.9);if(ahead>0){look.x-=camDir.x*ahead*3;look.z-=camDir.z*ahead*3;look.y-=ahead*.15}}  // a little past his shoulder, never losing him
    if(tight>0&&tiltUp>0)look.y+=tight*tiltUp*.1;   // (tilted up while squeezed: level, a touch up; more lost Zip off the bottom of a phone)
    // the shoulder (K2): the view turns a little past him so he stands a third across, on the side of the goal or the turn
    // (K5) the aim steps sideways with the lens (the shoulder and the K2 slide): the view stays parallel to the yaw
    if(steady){look.add(slideV);if(shoulderOff)look.addScaledVector(sideN,shoulderOff)}
    if(framingOn&&!steady){const talk=!!(story?.frozen||guide?.cardOpen||title?.active||ridePos);
      const open=talk?0:T.MathUtils.smoothstep(camDist,1.8,2.8)*T.MathUtils.smoothstep(camera.aspect,.9,1.25);
      let goal:number|null=null,side=0;const b=guide?.beaconAt;
      if(b&&!dragging&&Math.hypot(b.x-zip.position.x,b.z-zip.position.z)>3){const aP=Math.atan2(pivot.x-camera.position.x,pivot.z-camera.position.z),aB=Math.atan2(b.x-camera.position.x,b.z-camera.position.z);goal=-Math.atan2(Math.sin(aB-aP),Math.cos(aB-aP))}
      if(lastZip.x<1e8&&dt>0&&dt<.5&&!dragging){const mx=zip.position.x-lastZip.x,mz=zip.position.z-lastZip.z,m=Math.hypot(mx,mz);if(m>dt*.8)side=(mx*camSide.x+mz*camSide.z)/m}
      lastZip.copy(zip.position);
      const k=stepShoulder(shoulder,dt,open,goal,side);
      if(Math.abs(k)>.001){const tanH=Math.tan(camera.fov*Math.PI/360)*camera.aspect;cameraDelta.subVectors(look,camera.position).applyAxisAngle(Y_AXIS,-shoulderTurn(k,tanH));look.copy(camera.position).add(cameraDelta)}}
    /* (task P1-Y2, blind run 52 step 53: "why is the camera staring at the floor now?") however the lens got close and high (pulled in by a wall, lifted over a low thing), the follow view never looks further down than FOLLOW_VIEW.downMax: the aim rises instead */{const hx=look.x-camera.position.x,hz=look.z-camera.position.z,hh=Math.hypot(hx,hz),drop=camera.position.y-look.y,lim=Math.tan(FOLLOW_VIEW.downMax);if(drop>hh*lim){if(hh<.25){const f=Math.atan2(-Math.sin(yaw),-Math.cos(yaw));look.x=camera.position.x+Math.sin(f)*.6;look.z=camera.position.z+Math.cos(f)*.6;look.y=camera.position.y-.6*lim}else look.y=camera.position.y-hh*lim;viewClamped++}}
    /* (task CM1) the tilt the camera makes by itself is eased and slow (it went from level to 34 degrees down in .35 s as the lens came in and rose): the player's own tilt passes at once, and he never leaves the picture */
    {const hh=Math.max(.05,Math.hypot(look.x-camera.position.x,look.z-camera.position.z));let want=Math.atan2(look.y-camera.position.y,hh);if(!dragging&&lineUp())want=Math.max(want,-Math.max(CAM_WAY.lineDown,pitch));
      if(snap||!Number.isFinite(viewTilt))viewTilt=want;else{viewTilt-=pitch-tiltPitch;if(dragging)viewTilt+=(want-viewTilt)*(1-Math.exp(-dt*14));else{const most=CAM_WAY.tilt*dt;viewTilt+=T.MathUtils.clamp((want-viewTilt)*(1-Math.exp(-dt*7)),-most,most)}}tiltPitch=pitch;
      const him=Math.atan2(pivot.y-.35-camera.position.y,Math.max(.05,Math.hypot(pivot.x-camera.position.x,pivot.z-camera.position.z))),room=camera.fov*Math.PI/360*CAM_WAY.keep;viewTilt=T.MathUtils.clamp(viewTilt,him-room,him+room);
      look.y=camera.position.y+Math.tan(T.MathUtils.clamp(viewTilt,-1.35,1.35))*hh}
    camera.lookAt(look);fadeZipNear();
    // (K5) a push means what the screen shows: the walk's bearing is the view's yaw (the yaw the view is kept parallel to;
    // a lens pulled in by a wall or lagging a step does not bend the walk)
    if(steady)facadeMoveYaw=yaw+roomSlip;
    closeInBlend();
    cameraMetrics.updates++;cameraMetrics.updateMs+=performance.now()-started;return;
  }
  look.copy(zip.position).add(new T.Vector3(0,1.8,-3.2).applyAxisAngle(new T.Vector3(0,1,0),yaw));
  desired.copy(zip.position).add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch)*zoom,CAM_BASE+Math.sin(pitch)*zoom,Math.cos(yaw)*Math.cos(pitch)*zoom));
  cameraDelta.subVectors(desired,look);
  const hit=firstCameraHit(look,cameraDelta,.5);
  if(hit&&hit.distance<cameraDelta.length())desired.copy(look).addScaledVector(cameraDelta.normalize(),Math.max(1.25,hit.distance-.28));
  desired.y=Math.max(1.5+groundLift,desired.y);camera.position.lerp(desired,Math.min(1,dt*10));camera.lookAt(look);
  cameraMetrics.updates++;cameraMetrics.updateMs+=performance.now()-started;
}

// Blocked: slide along the edge instead of stopping dead (blind testers, 5 Oct: "stuck on an edge or
// a railing"). Try the push turned a little either way, keeping only the part along the edge (a
// glancing push slides almost at full speed, a head-on push stops); the side that worked last is
// tried first, so the slide doesn't jitter. Axis steps are the last resort, as before.
let slideSide=1;const SLIDE=[.3,.6,.9,1.2,1.45],CORNER=[.1,.2,.3,.4];
// After a tap on the goal arrow, a push that is mostly forward follows the way round to the goal for a
// while, the camera coming round behind it, so "forward" keeps meaning "toward the goal" (run 26: the
// arrow faced the first corner of the way, 2.5 m off; the player held forward 3 s, walked 10 m past
// it and back to the entrance: "I keep ending up back at the entrance"). Sideways, back or a drag of
// the view hands it back to the player at once.
let steerPath:[number,number][]|null=null,steerT=0,steerOff=0,steerHold=0;const STEER_EASE=.8;const STEER_BACK=Math.PI*.55;/** (task P1-Y3) the walk help after "Turn toward the goal" stops this near the goal (m) and holds Zip there while the push is held (s) */const STEER_ARRIVE={r:1.3,hold:2.5};let steerArrive=0;const steerGoal=new T.Vector3();
function steerAssist(rx:number,rz:number,dx:number,dz:number,dt:number):[number,number]{
  // arrived: the same push carries on, eased for a moment so Zip doesn't overshoot the goal. (Task P1-G, blind run 48: it
  // held him still for 4 s of forward push, kept until the next push, so a forward push long after arriving did nothing:
  // "I pushed forward and the robot just stood there until I tried sideways". The ease now runs out on the clock, and a
  // push always moves him the same frame.)
  /* (task P1-Y3, blind run 53 and the long-push player: the walk help reached the goal, eased 0.8 s, and the same push carried Zip on past it, then the arrow turned him right round: past the satchel and the Gate again and again) arrived, he stands at the goal while the same push is held, up to STEER_ARRIVE.hold s; letting go or pushing another way walks on at once */
  if(!steerPath){if(steerArrive>0){steerArrive=Math.max(0,steerArrive-dt);if(steerArrive>0&&(rz<-.2&&Math.abs(rx)<.6*Math.abs(rz)))return [0,0];steerArrive=0}if(steerHold>0){steerHold=Math.max(0,steerHold-dt);const k=1-.55*steerHold/STEER_EASE;return [dx*k,dz*k]}return [dx,dz]}
  steerT-=dt;const b=guide?.beaconAt;
  if(steerT<=0||dragging||!b||b.distanceToSquared(steerGoal)>4){steerPath=null;return [dx,dz]}
  // a thumb landing on the stick passes through small and crooked values: only a push held sideways
  // or back for a moment is the player choosing another way
  if(Math.hypot(rx,rz)<.3)return [dx,dz];
  if(rz>-.2||Math.abs(rx)>.6*Math.abs(rz)){steerOff+=dt;if(steerOff>.25)steerPath=null;return [dx,dz]}
  steerOff=0;
  const px=zip.position.x,pz=zip.position.z;
  while(steerPath.length>1&&Math.hypot(steerPath[0][0]-px,steerPath[0][1]-pz)<.7)steerPath.shift();
  const ddx=steerPath[0][0]-px,ddz=steerPath[0][1]-pz,dl=Math.hypot(ddx,ddz);
  if(Math.hypot(b.x-px,b.z-pz)<STEER_ARRIVE.r||(steerPath.length===1&&dl<.35)){steerPath=null;steerArrive=STEER_ARRIVE.hold;/* (task P1-Y4) this stop is the place's stop: a spot of its own there (the Gate's stone) does not stop him again */for(const sp of guide?.arriveSpots??[])if(Math.hypot(sp.x-b.x,sp.z-b.z)<2)arriveDone.add(sp.id);if(arriveAt&&arriveDone.has(arriveAt.id))arriveAt=null;return [0,0]}
  if(dl<.3){steerPath=null;return [dx,dz]}
  /* (task P1-Y3, blind run 53: "twice I ended up facing my own character") the walk help never bends a push round to walk at the lens: a way that turns back more than STEER_BACK from the push hands the walk back */{const pl=Math.hypot(dx,dz)||1;if((ddx*dx+ddz*dz)/(dl*pl)<Math.cos(STEER_BACK)){steerPath=null;return [dx,dz]}}
  const k=.8,nx=dx*(1-k)+ddx/dl*k,nz=dz*(1-k)+ddz/dl*k,l=Math.hypot(nx,nz)||1;
  const want=Math.atan2(-nx,-nz),d=((want-yaw+Math.PI*3)%(Math.PI*2))-Math.PI,dy=d*Math.min(1,dt*1.8);
  if(!steady&&(!facadeStudy||camClearAt(yaw+dy)>=Math.min(2.6,camClearAt(yaw)-.02))){yaw+=dy;camTurn.walk+=Math.abs(dy);facadeMoveYaw=yaw}
  return [nx/l,nz/l];
}
// (task K2, kit/collide-slide.ts) first the surface's own way: the push along the solid it meets, and round a small prop
// even dead on; the turned pushes below are the fallback. ?slide=0: the old slide alone
const surfaceSlide=facadeStudy&&new URLSearchParams(location.search).get('slide')!=='0';let rollSide=1;const slideFree=new T.Vector3();
function slideStep(dx:number,dz:number,step:number,q:T.Vector3=zip.position){const p=new T.Vector3();
  let later:{x:number,z:number,side:number}|null=null;
  if(surfaceSlide){const r=slideAlong(q.x,q.z,dx,dz,step,facade.contactAt,(x,z)=>walkable(slideFree.set(x,q.y,z)),rollSide);
    /* taken when it rolls round a prop or gets on with the push; in a corner between two solids (it went back and forth, town walk 27 Nov) the turned pushes below try first */
    if(r&&(r.roll||(r.x-q.x)*dx+(r.z-q.z)*dz>=.2*step)){q.x=r.x;q.z=r.z;rollSide=r.side;return}later=r}
  const was=later?q.clone():null;slideOld(dx,dz,step,q,p);if(later&&was&&q.distanceToSquared(was)<1e-8){q.x=later.x;q.z=later.z;rollSide=later.side}}
function slideOld(dx:number,dz:number,step:number,q:T.Vector3,p:T.Vector3){
  for(const a of SLIDE)for(const sgn of [slideSide,-slideSide]){const r=a*sgn,c=Math.cos(r),s=Math.sin(r),k=step*c;p.copy(q);p.x+=(dx*c-dz*s)*k;p.z+=(dx*s+dz*c)*k;if(walkable(p)){q.copy(p);slideSide=sgn;return}}
  // a corner just in the way (run 39: stuck on a door jamb, walking straight at its edge): if a side-step shorter than
  // Zip is wide clears the way ahead, take it, to the nearer clear side; the push then carries on past the corner
  for(const off of CORNER)for(const sgn of [slideSide,-slideSide]){const sx=-dz*sgn,sz=dx*sgn;p.copy(q);p.x+=sx*off+dx*.3;p.z+=sz*off+dz*.3;if(!walkable(p))continue;p.copy(q);p.x+=sx*Math.min(step,off);p.z+=sz*Math.min(step,off);if(walkable(p)){q.copy(p);slideSide=sgn;return}}
  p.copy(q);p.x+=dx*step;if(walkable(p)){q.copy(p);return}p.copy(q);p.z+=dz*step;if(walkable(p))q.copy(p)}
/** where a push of `seconds` from (x,z) in direction (dx,dz) ends, by the same steps and slides as
 *  walking (for the pocket probe: places a push gets stuck in) */
function tryPush(x:number,z:number,dx:number,dz:number,seconds:number){const q=new T.Vector3(x,zip.position.y,z),l=Math.hypot(dx,dz);dx/=l;dz/=l;const keep=slideSide,dist=3.15*seconds,n=Math.ceil(dist/.08),p=new T.Vector3();for(let i=0;i<n;i++){p.copy(q);p.x+=dx*dist/n;p.z+=dz*dist/n;if(walkable(p))q.copy(p);else slideStep(dx,dz,dist/n,q)}slideSide=keep;return [q.x,q.z]}
// (task P1-Y, blind runs 49-51: a one-second push carried Zip past a note board before it counted as read, and the arrow then
// turned the view right round to it) walking help eases Zip to a stop at a spot the game names (guide.arriveSpots: the isle's
// unread boards): when a push (or the arrow's walk help) heads for one from within its `near` m and `cone`, he slows over its last
// `ease` m to stand `stand` m from it, turns to face it, and stays there `hold` s while the same push is held. Letting go, or a
// push turned away, hands the walk back at once; one stop per spot until he has gone well away from it.
let unstuckCount=0;(window as any).__vlUnstuck=()=>unstuckCount;   // (a test hook, task P1-Y4: pushes that walked Zip off unwalkable ground)
let arriveAt:{id:string,x:number,z:number,sx:number,sz:number,hold:number,ease:number,cone:number,t:number,hx:number,hz:number}|null=null;const arriveDone=new Set<string>();
function arriveAssist(dx:number,dz:number,dt:number):[number,number,number]{
  const l=Math.hypot(dx,dz),px=zip.position.x,pz=zip.position.z;
  if(l<.05){if(arriveAt){/* (task P1-Y4) let go at the spot or in its last steps: it is done; a fresh push walks on (a fresh push was eased in and held again: "I couldn't move") */if(arriveAt.t>0||Math.hypot(arriveAt.x-px,arriveAt.z-pz)<arriveAt.ease+1)arriveDone.add(arriveAt.id);arriveAt=null}return [dx,dz,Infinity]}   /* (let go on the way there: the next push toward it stops him there still) */
  if(!arriveAt){for(const s of guide?.arriveSpots??[]){const ox=s.x-px,oz=s.z-pz,d=Math.hypot(ox,oz);if(d>s.near+1.5)arriveDone.delete(s.id);if(arriveDone.has(s.id)||d>s.near||d<s.stand+.05)continue;if((ox*dx+oz*dz)/(d*l)<Math.cos(s.cone))continue;
      // where he stands: on the line from it to Zip, or round it a step at a time when that is not ground
      let sx=NaN,sz=NaN;for(const r of [0,.35,-.35,.7,-.7,1.05,-1.05]){const a=Math.atan2(-ox,-oz)+r,x=s.x+Math.sin(a)*s.stand,z=s.z+Math.cos(a)*s.stand;if(walkable(new T.Vector3(x,zip.position.y,z))){sx=x;sz=z;break}}
      if(isNaN(sx))continue;arriveAt={id:s.id,x:s.x,z:s.z,sx,sz,hold:s.hold,ease:s.ease,cone:s.cone,t:0,hx:0,hz:0};break}}
  if(!arriveAt)return [dx,dz,Infinity];
  const A=arriveAt,bx=A.x-px,bz=A.z-pz,bd=Math.hypot(bx,bz)||1;
  if(A.t===0&&(bx*dx+bz*dz)/(bd*l)<Math.cos(A.cone+.35)){arriveDone.add(A.id);arriveAt=null;return [dx,dz,Infinity]}
  const ox=A.sx-px,oz=A.sz-pz,r=Math.hypot(ox,oz);
  if(A.t>0&&(A.hx*dx+A.hz*dz)/l<Math.cos(.8)){arriveDone.add(A.id);arriveAt=null;return [dx,dz,Infinity]}   // (a push another way walks on at once)
  if(r<.06||A.t>0){if(A.t===0){A.hx=dx/l;A.hz=dz/l}A.t+=dt;const a=((Math.atan2(-bx,-bz)-zip.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;zip.rotation.y+=a*Math.min(1,dt*10);if(A.t>=A.hold){arriveDone.add(A.id);arriveAt=null;return [dx,dz,Infinity]}return [0,0,0]}
  return [ox/r,oz/r,Math.min(r,3.15*dt*stickSpeed*Math.max(.3,Math.min(1,r/A.ease)))]
}
(window as any).__vlArrive=()=>arriveAt?{id:arriveAt.id,t:+arriveAt.t.toFixed(2)}:null;   // (a test hook, task P1-Y: the stop walking help is making)
function move(dt:number){pushOn=false;if(story?.wallRiding){/* (task JG1) */leapPlace?.release();walkTarget=null;walkMark.visible=false;guideTargetT=null;contact.visible=false;moveAmount=0;return}/* (task RD1, LW1-R1) before the keys are cleared: they and the stick are the ride's */const leapX=zip.position.x,leapZ=zip.position.z;/* (task JG1) */if(ridePos||(window as any).__vlFilm?.playing)leapPlace?.release();if(ridePos){followSeat();contact.visible=false;moveAmount=0;return}/* (task AN2) while the opening film plays nothing walks him (an assist nudged him each frame and the film put him back: he jogged on the spot as he was made) */if((window as any).__vlFilm?.playing){moveAmount=0;contact.visible=false;/* (task FM1, V1-35) the disc under his feet lay where he will start, through the whole film */return}contact.visible=true;if(story?.frozen||title?.active){walkTarget=null;walkMark.visible=false;keys.clear();held.clear();guideTargetT=null;}let dx=Number(keys.has('KeyD')||keys.has('ArrowRight')||held.has('right'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')||held.has('left')),dz=Number(keys.has('KeyS')||keys.has('ArrowDown')||held.has('back'))-Number(keys.has('KeyW')||keys.has('ArrowUp')||held.has('forward'));stickSpeed=keys.has('Shift')?.45:1;/* keyboard: Zip jogs; hold Shift to walk */const sv=stick?.vector;if(sv&&!story?.frozen&&!title?.active&&!dx&&!dz&&(sv.x||sv.y)){dx=sv.x;dz=-sv.y;{const m=Math.hypot(sv.x,sv.y);stickSpeed=hands.padWalks?Math.max(.35,Math.min(1,m))/* (task HN1) a pad's stick: as fast as it leans */:m>=.55?1:Math.max(.4,m/.55*.6)}/* past half-way the stick is full speed (Zip's usual jog); a gentle push walks */walkTarget=null;walkMark.visible=false;guideTargetT=null}if(guideTargetT!==null){const targetT=guideTargetT,n=nearestRoute(zip.position);const delta=route.getPoint(T.MathUtils.clamp(n.t+Math.sign(targetT-n.t)*.028,0,1)).sub(zip.position);dx=delta.x;dz=delta.z;if(zip.position.distanceTo(route.getPoint(targetT))<.38){guideTargetT=null;dx=dz=0;announce(facadeStudy?(targetT===0?'Returned to the conservatory entrance.':'Reached the inner courtyard.'):(targetT===0?'Returned to the garden arcade.':'Reached the overlook pavilion.'))}}else if(walkTarget&&!dx&&!dz){const v=walkTarget.clone().sub(zip.position);if(Math.hypot(v.x,v.z)<.3&&walkPath.length){walkTarget=walkPath.shift()!;v.copy(walkTarget).sub(zip.position)}if(Math.hypot(v.x,v.z)<.3){walkTarget=null;if(walkUse){walkUse=false;setTimeout(()=>guide?.actNow(),120)}walkPath=[];walkMark.visible=false}else{dx=v.x;dz=v.z;if(!dragging&&!steady){const want=Math.atan2(-dx,-dz),dY=((want-yaw+Math.PI*3)%(Math.PI*2))-Math.PI,next=yaw+dY*Math.min(1,dt*1.1);if(!facadeStudy||camClearAt(next)>=Math.min(2.6,camClearAt(yaw)-.02)){camTurn.walk+=Math.abs(next-yaw);yaw=next}}if(walkDetour){const c=Math.cos(walkDetour),s=Math.sin(walkDetour),x=dx*c-dz*s;dz=dx*s+dz*c;dx=x}}}else{if(walkTarget){walkTarget=null;walkMark.visible=false}const bearing=facadeStudy?facadeMoveYaw:yaw,rx=dx,rz=dz,x=dx*Math.cos(bearing)+dz*Math.sin(bearing);dz=-dx*Math.sin(bearing)+dz*Math.cos(bearing);dx=x;/* (task P1-Y) a push sideways or back while the goal arrow's turn is still easing ends the turn where it is, as a drag does: the stick then means what the screen shows, not where the view was going */if(pointP>=0&&(Math.abs(rx)>.3||rz>.3)){pointP=-1;camLog('arrow-held',{rx:+rx.toFixed(2),rz:+rz.toFixed(2)})}if((steerPath||steerHold>0||steerArrive>0)&&(rx||rz))[dx,dz]=steerAssist(rx,rz,dx,dz,dt);else if(!rx&&!rz){steerHold=0;steerArrive=0}pushOn=!!(rx||rz);if(pushOn)(window as any).__vlPushed=performance.now();/* (task ST1, W1226-RD1-01) read by city/mira-welcome.ts */pushSX=rx;pushSZ=rz;pushX=dx;pushZ=dz}/* (task JG1) */if(leapPlace){if(leapPlace.begin(dt,dx,dz,stickSpeed)){moveAmount=leapPlace.moved;bump.tick(dt);updateLocation();return}stickSpeed*=leapPlace.walkK}let arriveCap=Infinity;if(!walkTarget&&guideTargetT===null&&!story?.frozen){const q=arriveAssist(dx,dz,dt);dx=q[0];dz=q[1];arriveCap=q[2]}/* (task P1-Y4, blind run 54: a lunge left Zip past the outlook rail, where every step was refused: "I couldn't move at all") standing on ground he cannot walk, any push takes him to the nearest spot he can */if((dx||dz)&&!walkable(zip.position)){let best:T.Vector3|null=null,bd=1e9;const q=new T.Vector3();for(let r=.1;r<=2.5&&!best;r+=.1)for(let a=0;a<6.283;a+=.2){q.set(zip.position.x+Math.cos(a)*r,zip.position.y,zip.position.z+Math.sin(a)*r);if(walkable(q)&&r<bd){bd=r;best=q.clone()}}if(best){dx=best.x-zip.position.x;dz=best.z-zip.position.z;const st=Math.min(Math.hypot(dx,dz),3.15*dt*stickSpeed);if(Math.hypot(dx,dz)<=3.15*dt*stickSpeed+1e-4){zip.position.copy(best)}else{zip.position.x+=dx/Math.hypot(dx,dz)*st;zip.position.z+=dz/Math.hypot(dx,dz)*st}unstuckCount++;dx=0;dz=0}}const length=Math.hypot(dx,dz);moveAmount=0;if(length>.05){dx/=length;dz/=length;const old=zip.position.clone(),dist=Math.min(3.15*dt*stickSpeed,arriveCap),n=Math.max(1,Math.ceil(dist/.08));for(let i=0;i<n;i++){const p=zip.position.clone().add(new T.Vector3(dx*dist/n,0,dz*dist/n));if(walkable(p))zip.position.copy(p);else slideStep(dx,dz,dist/n)}const ang=Math.atan2(-dx,-dz);let a=(ang-zip.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI;zip.rotation.y+=a*Math.min(1,dt*10);moveAmount=zip.position.distanceTo(old);if(!walkTarget&&guideTargetT===null&&!(window as any).__vlPlay?.trap?.push(zip.position,dx,dz,moveAmount/dist)/* (task TS1: the shell's wall answers for itself) */)bump.push(dt,zip.position,dx,dz,moveAmount/dist);if(walkTarget){const slow=moveAmount<dist*.35;walkStuck=slow?walkStuck+dt:Math.max(0,walkStuck-dt*.5);walkDetourT-=dt;if(slow&&walkDetourT<=0){walkDetour=walkDetour>0?-1.1:walkDetour<0?0:1.1;walkDetourT=.45}else if(!slow&&walkDetourT<=0)walkDetour=0;if(walkStuck>1.5){walkTarget=null;walkMark.visible=false;walkStuck=0;walkDetour=0}}if(moveAmount>0){get('hint').style.opacity='0';updateLocation()}}bump.tick(dt);contact.position.set(zip.position.x,(contactY0+groundLift),zip.position.z);if(!reduced&&!facadeStudy)zip.position.y=(standingY0+groundLift)+Math.sin(elapsed*12)*Math.min(.035,moveAmount*.3);else zip.position.y=(standingY0+groundLift);/* (task JG1) */leapPlace?.end(dt,leapX,leapZ)}

const lastShadowTransform=new T.Vector4(Infinity,Infinity,Infinity,Infinity);
if(paintedStudy){
  // The study's own gradient sky dome would hide the painted background.
  scene.traverse(o=>{const m=o as T.Mesh;if(m.isMesh&&(m.material as T.Material).type==='ShaderMaterial'&&(m.material as T.Material).side===T.BackSide)m.visible=false});
  if(new URLSearchParams(location.search).get('backdrop')!=='0'){buildPaintedBackdrop(scene,gfx.cloudRings);await buildPaintedLandmarks(scene,{islands:gfx.islands,cloudLobes:gfx.cloudLobes,canopyDetail:gfx.canopyDetail,water:gfx.cloudSea>0&&new URLSearchParams(location.search).get('water')!=='0'});}
  const vignette=document.createElement('div');vignette.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(20,24,60,.22) 100%)';worldElement.appendChild(vignette);
}
// Time of day (kit/sky-mood): the sky, sun, haze and lamps follow where the camera is; one day
// across the isles. ?mood=0 keeps the old fixed painted sky; ?mood=dusk (etc.) holds one mood.
const MOODS=cityMoods(lookNew?FIRST_WORDS_MOODS:Object.fromEntries(Object.entries(FIRST_WORDS_MOODS).map(([k,m])=>[k,{...m,...FIRST_WORDS_MOODS_BEFORE[k]}])),paintedParams.get('city')==='1');   // (task C3: the city's air and light over the moods, city=1 only)
if(paintedParams.get('moodset')){for(const k of Object.keys(MOODS))MOODS[k]={...MOODS[k],sunDir:[...MOODS[k].sunDir] as [number,number,number]};lookSet(MOODS,paintedParams.get('moodset'))}
const skyMood=paintedStudy&&paintedParams.get('mood')!=='0'?buildSkyMood({moods:MOODS,exposure:LOOK.exposure,sunDistance:LOOK.sunDistance||undefined,anchors:FIRST_WORDS_MOOD_ANCHORS,moon:FIRST_WORDS_MOON,horizonClouds:paintedParams.get('banks')==='0'?undefined:{cards:{low:14,medium:22,high:30}[gfx.tier],rings:gfx.tier==='low'?1:2,seed:FIRST_WORDS_HORIZON.seed},sun,hemi:ambient,renderer,scene,
  tint:(()=>{const out:T.Material[]=[];for(const n of ['painted-backdrop','painted-landmarks'])scene.getObjectByName(n)?.traverse(o=>{const m=(o as T.Mesh).material as T.MeshBasicMaterial|undefined;if(m&&!Array.isArray(m)&&m.type==='MeshBasicMaterial'&&!out.includes(m))out.push(m)});return out})()}):null;
if(skyMood&&paintedParams.get('mood')&&FIRST_WORDS_MOODS[paintedParams.get('mood')!])skyMood.force(paintedParams.get('mood'));
(window as any).__vlZipAt=zip.position;/* (task GP1) */(window as any).__vlMood=skyMood;(window as any).__vlPaintStyle=setPaintStyle;(window as any).__vlWater=tickWater;
if(skyMood&&paintedParams.get('level')==='city'&&paintedParams.get('light')!=='0'){const plan=buildLightPlan({scenes:FIRST_WORDS_LIGHT,own:FIRST_WORDS_LIGHT_OWN,now:()=>lightNow(zip.position)});skyMood.lay((m,t)=>plan.over(m,t));(window as any).__vlLight=plan}   // (task LT1) the level's light, scene by scene; light=0: the place's own moods
// the cloud sea (kit/cloud-sea): billowing tops to the horizon, lit by the hour; it replaces the painted rings. ?sea=0 off;
// ?seaskip=0 marches every pixel again (no skipping of what the scene hides, task M2), for an A/B
const cloudSea=skyMood&&gfx.cloudSea&&paintedParams.get('sea')!=='0'?buildCloudSea(scene,{steps:gfx.cloudSea,res:+(paintedParams.get('seares')??gfx.cloudSeaRes),lite:paintedParams.get('sealite')==='1',bisect:paintedParams.get('seab')?+paintedParams.get('seab')!:undefined,skipHidden:paintedParams.get('seaskip')!=='0',shadow:paintedParams.get('seash')?+paintedParams.get('seash')!:undefined,...(paintedParams.get('city')==='1'?CITY_SEA:{})}):null;(window as any).__vlSea=cloudSea;
// mist where falls meet the clouds (kit/water), with a rainbow when the sun is behind you
const mist=cloudSea&&paintedParams.get('water')!=='0'?buildMist(scene):null;
if(cloudSea){scene.getObjectByName('painted-backdrop')?.traverse(o=>{if((o as T.Mesh).isMesh)o.visible=false});const puff=cloudPuffMaterial(cloudSea);scene.traverse(o=>{if(o.name==='cloud-masses')(o as T.Mesh).material=puff;if(o.name==='cloud-sea-banks')o.visible=false})}
// the conservatory dressed (task H4, worlds/bellweather-dress.ts): lit rooms behind its glazing, banners in the wind
const litRooms:{uIGlow:{value:number}}[]=[];{const seen=new Set<T.Material>();scene.traverse(o=>{const ms=(o as T.Mesh).material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])if(!seen.has(m)&&LIT_GLAZING.some(n=>m.name.startsWith(n))){seen.add(m);litRooms.push(interiorWindows(m,LIT_ROOMS))}})}
if(facadeStudy&&paintedParams.get('banners')!=='0')buildBanners(scene,CONSERVATORY_BANNERS,ERA_NEW?ERA_FIBRE:null);
let moodShadowAt=0,moodBeat='',dimK=0;const shadowCentre=new T.Vector3(Infinity,0,Infinity);
// The dream layer (kit/dream-air, light-streams, foot-glow): the air full of pollen, petals and
// letters, rivers of letters into the Warden's engine by dusk, light from Zip's steps. ?dream=0 off.
const dreamOn=!!skyMood&&paintedParams.get('dream')!=='0';
const dreamAir=dreamOn?buildDreamAir(scene,{count:{low:320,medium:700,high:1600}[gfx.tier],letters:DREAM_LETTERS}):null;
const streams=dreamOn&&dreamAir?buildLightStreams(scene,{streams:DREAM_STREAMS,atlas:dreamAir.atlas}):null;
const footGlow=dreamOn?buildFootGlow(scene):null;
const feetAt=new T.Vector3(),dbSize=new T.Vector2();
// a luminous veil over the view: light pooling from the top, soft bright edges (screen blend: it
// only ever lightens), tinted by the time of day. CSS, no render pass.
const veil=dreamOn?document.createElement('div'):null;let veilKey='';
if(veil){veil.className='dream-veil';worldElement.appendChild(veil)}
function tickDream(dt:number,speed:number){
  if(!dreamAir||!skyMood)return;
  const m=skyMood.state,h=renderer.getDrawingBufferSize(dbSize).y,fov=camera.fov;
  dreamAir.view(h,fov);streams?.view(h,fov);footGlow?.view(h,fov);zipRig?.view(h,fov);
  dreamAir.mood(m.air,m.fireflies);streams?.strength(Math.max(m.streams,story?.streams??0));
  if(veil){const k=m.air.getHexString()+m.glow.getHexString();if(k!==veilKey){veilKey=k;veil.style.setProperty('--veil','#'+m.air.getHexString());veil.style.setProperty('--veil2','#'+m.glow.getHexString())}}
  if(!reduced){dreamAir.tick(elapsed,camera);streams?.tick(elapsed)}else dreamAir.tick(0,camera);
  feetAt.copy(zip.position);footGlow?.colour(m.air,.9);footGlow?.tick(dt,feetAt,reduced?0:speed);
}
function lampMarks(){const out:T.Vector3[]=[];scene.traverse(o=>{if(o.userData.lamp){out.push(o.getWorldPosition(new T.Vector3()))}});return out}
// pools of lamplight on the ground under each lamp (kit/light-pools.ts, task G)
const pools=skyMood&&LOOK.lightPools&&paintedParams.get('pools')!=='0'?buildLightPools(scene,{spread:.7,min:.9,max:2.6,strength:1.4,skip:o=>o.name==='cloud-sea'||o.name==='sky-mood'}):null;(window as any).__vlPools=pools;
// the town's hard-light lanterns (task W, kit/lumen.ts): every lantern the world marks, one instanced field
const lumens=ERA_NEW?buildLumenField(scene,ERA_LUMEN,ERA_LUMEN_TEXT.town):null;(window as any).__vlLumens=lumens;
function lampSpots(){const out:{at:T.Vector3,color:string}[]=[];scene.traverse(o=>{if(o.userData.lamp){out.push({at:o.getWorldPosition(new T.Vector3()),color:typeof o.userData.lamp==='string'?o.userData.lamp:'#ffd48a'})}});return out}
const fallbackWaterSun=new T.Vector3();
let sunTurned=false;   // (task FG1) a turn of the sun not yet in the kept shadow map
function tickMood(){
  if(!skyMood){
    tickWater(reduced?0:elapsed,{sunDir:fallbackWaterSun.subVectors(sun.position,sun.target.position),
      sunColor:sun.color,sunIntensity:sun.intensity,hemiSky:ambient.color,shade:ambient.groundColor});
    return;
  }
  const turned=skyMood.tick(elapsed,camera.position,camera);
  cloudSea?.tick(reduced?0:elapsed,skyMood.state,renderer.toneMappingExposure);
  tickGrass(reduced?0:elapsed,skyMood.state.sunDir,skyMood.state.sunColor);
  tickWater(reduced?0:elapsed,{sunDir:skyMood.state.sunDir,sunColor:skyMood.state.sunColor,sunIntensity:sun.intensity,hemiSky:skyMood.state.hemiSky,shade:skyMood.state.shade});if(mist){const sz=renderer.getDrawingBufferSize(dbSize);mist.view(sz.y,camera.fov,sz.x)}
  {const m=skyMood.state;if(m.shade)setPaintStyle({shade:m.shade,shadeK:m.shadeK,rim:m.rim,rimK:m.rimK,sunDir:m.sunDir,glowK:m.inscatterK,glow:m.inscatter,hue:m.hue,band:m.band,bandK:(m.bandK??0)*LOOK.heightFog,bandY:m.bandY,bandFall:m.bandFall,cloud:m as any/* (task LT1) a cloud's shade, when the light plan has one */})}
  post?.aimShafts?.(skyMood.state.sunDir,skyMood.state.sunColor,.28);
  // with the cloud sea giving the distance its air, the haze over the isles can be thinner: far isles keep their colour
  if(cloudSea&&scene.fog)(scene.fog as T.FogExp2).density*=.5;
  if(dimK!==0){sun.intensity*=1-.6*dimK;ambient.intensity*=1-.35*dimK}for(const r of litRooms)r.uIGlow.value=.85+1.1*skyMood.state.lamps;/* below 0: brighter (the Peal's top, a breath) */
  {const b=story?.beat??'';if(b!==moodBeat){moodBeat=b;skyMood.setLamps(lampMarks());pools?.set(lampSpots());lumens?.set()}}
  pools?.level(skyMood.state.lamps);
  if(post){const b=bloomFor(LOOK.bloom,skyMood.state.stars+skyMood.state.lamps*.4);post.bloom.strength=b.strength;post.bloom.threshold=b.threshold}
  // (with the glow pass on, the engine's own additive light blooms on top: it needs less of its own)
  story?.mood(skyMood.state.farGlow*(post?.65:1),skyMood.state.farHaze,skyMood.state.fog,skyMood.state.sunDir,skyMood.state.sunColor);FALL_HAZE.copy(skyMood.state.fog);
  // the shadow map is drawn once and kept: redraw it when the player has moved to new ground or the sun has turned
  // (not while flying: the ground is far below and a redraw every few metres would cost frames)
  if(turned||prints.tick(elapsed))sunTurned=true;   // (task FG1) noted before the flight leaves; and somebody in the map has walked off
  if((window as any).__vlFlight?.active)return;
  const sunY=onStone.on?zip.position.y:0,far=Math.hypot(zip.position.x-shadowCentre.x,zip.position.z-shadowCentre.z)>8||Math.abs(sunY-shadowCentre.y)>2;// (task SB3, AP1-18) the water stones lie 59 m under the court: the sun's box comes down with him
  if(far||(sunTurned&&elapsed-moodShadowAt>.5)){sunTurned=false;/* (task FG1) */if(far){shadowCentre.set(zip.position.x,sunY,zip.position.z);skyMood.centre(shadowCentre)/* (task SB3, AP1-18) */}moodShadowAt=elapsed;renderer.shadowMap.needsUpdate=true}
}
const promenade=paintedStudy&&paintedParams.get('promenade')!=='0'?buildPromenade(scene,{box:facade.addSolidBox,circle:facade.addSolidCircle,walk:(x,z)=>walkable(new T.Vector3(x,0,z)),sunDir:sun.position.clone().sub(sun.target.position),renderer,camera,reflections:gfx.reflections,gatherPetals:LOOK.gatherPetals,mirrorWindow:paintedParams.get('mirrorwin')!=='0'}):null;
let lifeOverlay:import('./kit/overlay').Overlay|null=null;   // the guide's overlay, once the guide exists (it is built after the townsfolk)
// (task GC1) in the city level the town's people dress by their pursuits (worlds/first-words-pursuits.ts); folk=old: as before
if(paintedParams.get('level')==='city'&&paintedParams.get('folk')!=='old')setTownsfolkDress(pursuitLook);
const lifeTick=paintedStudy&&paintedParams.get('life')!=='0'?buildPaintedLife(scene,facade.addSolidCircle,gfx.birds,{clips:libraryClips,kit:bodyKit,camera,host:worldElement.parentElement!,onGreet:from=>{zipRig?.lookAt(from);greetUntil=elapsed+4;waveBackAt=elapsed+.75},speak:(v,t,at)=>guide?.speakAt(v,t,at)??0,overlay:()=>lifeOverlay}):null;
// (task SC1) the court's morning as a directed scene: five people acting, and the film coming in when Zip stops near one (court-scene.ts)
court=paintedStudy&&paintedParams.get('level')==='city'&&paintedParams.get('acting')!=='0'&&libraryClips.length?buildCourtScene(scene,{clips:libraryClips,kit:bodyKit,camera,solid:facade.addSolidCircle,
  clear:(a,b)=>{const d=b.clone().sub(a),h=firstCameraHit(a,d,.15,true);return h?h.distance:d.length()},zipHead:CAM_HEAD,zipRoot:()=>zip,
  zipLook:w=>zipRig?.lookAt(w),zipFeel:(n,s)=>{if(zipV3)zipV3.v3.feel(n,s);else zipRig?.feel(n)},zipWind:w=>zipV3?.v3.wind(w),lens:()=>post?.lens??null,sound:()=>scape}):null;
const storyOn=paintedStudy&&paintedParams.get('puzzle')!=='0'&&paintedParams.get('story')!=='0';
const appHost=worldElement.parentElement!;
const guide=storyOn?buildGuide(scene,appHost,camera,renderer.domElement):null;lifeOverlay=guide?.overlay??null;
// faces talk with their voices and show what their lines feel (kit/face-rig.ts)
setFaceCues(guide?who=>guide.cue(who):null);setFaceMouthMap(KIT_FACE_MOUTH);
// tapping the goal arrow turns the camera to the goal
// "Turn toward the goal" (blind runs 35-37: "barely did anything", "I kept spinning the camera to find the goal"): the
// turn faced the first corner of the way round, eased out over 1.4 s, and then moved up to 50° off for room behind
// Zip. On a phone held upright the view is only ~37° wide, so the goal stayed off screen. Now one tap turns the view
// onto the goal itself (its marker draws through walls; the trail and the walk assist show the way round), in a
// fixed 0.75 s ease from any yaw and pitch, and only nudges a few degrees for room (the lens never goes into a wall:
// cameraUpdate pulls it in short of one).
// (task P1-X, blind run 50: "The 'turn toward the goal' button sometimes pointed me at a cliff edge"): when the straight line to
// the goal crosses a drop (a gap between isles, an edge) the turn faces along the walkable way (its first turn) instead of
// straight at the goal (through a wall it still faces the goal itself: its marker draws through walls, task K5); and it never ends facing a drop (no ground: off the town's or an isle's edge) within
// ARROW_TURN.aheadM m: it swings toward the goal's side in steps until the ground ahead holds, as far as maxRad.
const ARROW_TURN={aheadM:3,stepRad:Math.PI/12,maxRad:Math.PI/2};
/** no ground to stand on at (x, z): outside every isle's walk region and the town's own bounds (facade.ts walkable) */
function dropAt(x:number,z:number){return facadeStudy&&!facade.solidsNear(x,z,0).regions.some(g=>Math.hypot(x-g.x,z-g.z)<g.r)&&(x<-9||x>9||z<-12||z>10)}
/** a camera yaw near `a` (the game's convention: the view looks along -sin, -cos) whose view has ground for aheadM m, turning toward `toward` first */
function safeYaw(a:number,toward:number){const ok=(y:number)=>{for(let d=.5;d<=ARROW_TURN.aheadM+1e-6;d+=.25)if(dropAt(zip.position.x-Math.sin(y)*d,zip.position.z-Math.cos(y)*d))return false;return true};if(ok(a))return a;const sg=Math.sign(((toward-a+Math.PI*3)%(Math.PI*2))-Math.PI)||1;for(let k=ARROW_TURN.stepRad;k<=ARROW_TURN.maxRad+1e-6;k+=ARROW_TURN.stepRad)for(const s2 of [sg,-sg])if(ok(a+s2*k))return a+s2*k;return a}
/** the way the arrow points: straight at the goal, unless that line crosses a drop (then the way's first turn) */
function overDrop(ax:number,az:number,bx:number,bz:number){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.25);for(let i=1;i<n;i++)if(dropAt(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return true;return false}
if(facadeStudy)guide?.setWay((f,t)=>overDrop(f[0],f[1],t[0],t[1])?wayPoint(walkXZ,f,t):t);(window as any).__vlDropAt=dropAt;(window as any).__vlWayAhead=(m=2)=>{const b=guide?.beaconAt;if(!b)return null;const p=findPath(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]);if(!p)return null;const out:[number,number][]=[];let a:[number,number]=[zip.position.x,zip.position.z],L=0;for(const q of p){const d=Math.hypot(q[0]-a[0],q[1]-a[1]);for(let s=.25;s<=d&&L+s<=m;s+=.25)out.push([a[0]+(q[0]-a[0])*s/d,a[1]+(q[1]-a[1])*s/d]);L+=d;a=q;if(L>=m)break}return out};   // (a test hook, task P1-Y3: the first m metres of the walkable way to the goal)   // (a test hook: is there ground to stand on at x, z)
guide?.onPoint(()=>{const b=guide?.beaconAt;if(!b)return;const w=facadeStudy?wayPoint(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]):[b.x,b.z];camLog('arrow',{way:w});wayBoost=WAY_SHOW.afterPress;if(!wayMotes)showTrail(b.x,b.z);if(facadeStudy&&paintedParams.get('steer')!=='0'){steerPath=findPath(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]);steerT=12;steerOff=0;steerGoal.copy(b)}const dx=b.x-zip.position.x,dz=b.z-zip.position.z;if(Math.hypot(dx,dz)<.5)return;const wx=w[0]-zip.position.x,wz=w[1]-zip.position.z,face=Math.hypot(wx,wz)>.3?Math.atan2(-wx,-wz):Math.atan2(-dx,-dz);   /* (task P1-Y3, blind run 53 "got lost behind a hedge": the turn faces the walkable way's next step, round a hedge or a drop alike; it faced the goal through the hedge) */glanceT=0;pointFrom=yaw;pointPitchFrom=pitch;const to=safeYaw(pointYaw(face),Math.atan2(-dx,-dz));pointTo=yaw+(((to-yaw+Math.PI*3)%(Math.PI*2))-Math.PI);pointFace=face;pointP=0;camLog('arrow-face',{face:+face.toFixed(2),to:+to.toFixed(2),goal:+Math.atan2(-dx,-dz).toFixed(2)})});
// a yaw within a few degrees of `a` with room behind Zip for the lens (the goal stays inside a portrait view)
function pointYaw(a:number){const need=Math.min(zoom*.5,2.2);if(camClearAt(a)>=need)return a;for(const o of [.08,-.08,.16,-.16])if(camClearAt(a+o)>=need)return a+o;return a}   // and level the view (run 14: it could leave the camera looking at the floor)
// phones move with a floating thumb stick (lower left); keyboards with WASD; both look by dragging
/* (task JG1) */leapPlace=facadeStudy&&paintedParams.get('level')==='city'&&!paintedParams.get('beat')&&paintedParams.get('play')!=='old'&&paintedParams.get('run')!=='0'?buildLeapPlace({scene,camera,zip,contact,near:solidsNear,standY:()=>standingY0+groundLift,feetOff:.13-standingY0,walk:3.15,stick:()=>stick?.active?stick.vector:null,free:()=>!paused&&!guide?.cardOpen&&!story?.frozen&&!title?.active&&!(story?.shot??utterLab?.shot)&&!utterLab?.open&&!ridePos,look:(dx,dy)=>{lastDragT=elapsed;yaw-=dx*.004*lookK;pitch=T.MathUtils.clamp(pitch+dy*.0035*lookK*lookY,-.13,.6)}}):null;
stick=hands.join(createJoystick(appHost,{onUse:()=>get('hint').style.opacity='0',onTap:(x,y)=>guide?.tapAt(x,y)}));   // (task HN1) whichever stick is pushed: he walks by it, and `input` below steers every ride by it
{const near=(z:number)=>{zoom=T.MathUtils.clamp(z,zipRig&&!ZIP_OLD?2.4:3.7,10.5)};hands.game({scene,camera,canvas:renderer.domElement,chest:()=>zip.position.clone().setY(zip.position.y+zipChest())/* (task ZP1, G-WORDS-1) */,body:zip/* (task HN1) he turns to the player when he waits for a word (hand-signs.ts) */,frozen:()=>!!story?.frozen,endDrag:()=>{dragging=null},nearer:m=>near(zoom-m),closer:r=>near(zoom/r),   // (task HN1)
  look:(right,up)=>{if(paused||ridePos)return;lastDragT=elapsed;(window as any).__vlLooked=performance.now();/* (task ST1, CAM-2) read by city/mira-welcome.ts */yaw-=right*lookK;pitch=T.MathUtils.clamp(pitch-up*lookK*lookY,-.13,.6);get('hint').style.opacity='0'}})}   // (task HN1) (the look speed and direction of the settings; the camera turns nothing by itself just after, as with a drag)
// voiced lines: clips made ahead of time (tools/voice.mjs); a line without one stays a silent bubble
// the soundscape: ambience per place, sparse music per story beat (kit/soundscape.ts, worlds/first-words-sound.ts); `music=0` silences it
const scape=paintedStudy&&paintedParams.get('music')!=='0'&&!paintedParams.get('capture')?createSoundscape(audio,FIRST_WORDS_SOUND):null;if(scape)onNewSound(()=>scape.renew()); /* (task MU1, MU1-D2) */ (window as any).__vlScape=scape;
if(guide&&paintedParams.get('voices')!=='0'){const voice=createVoice(FIRST_WORDS_CAST,{base:'/voice/',audio,spoken:FIRST_WORDS_SPOKEN,direction:FIRST_WORDS_DIRECTION});guide.setVoice(voice);voice.preloadAll();(window as any).__vlVoice=voice;(window as any).__vlAudio=audio;
  // music dips under every spoken line
  const play=voice.play;voice.play=(sp,tx,o)=>{scape?.duck(voice.duration(sp,tx)+.4);scape?.heard(sp,tx);/* (P1-M: a line may cue a theme after it, worlds/first-words-sound.ts lines) */return play(sp,tx,o)}}
// Tap to walk: tap the ground and Zip walks there (phones, and anyone who
// prefers pointing to arrows). Lowest priority: puzzle taps are checked first.
let walkTarget:T.Vector3|null=null,walkPath:T.Vector3[]=[],walkStuck=0,walkDetour=0,walkDetourT=0,walkUse=false;   // walkUse: the walk was to a tapped thing: use it on arrival
const walkV=new T.Vector3(),walkXZ=Object.assign((x:number,z:number)=>walkable(walkV.set(x,zip.position.y,z)),
  facadeStudy?{clearSolids:facade.clearSolids}:{});
// The goal arrow turns the camera to the way round walls, not at the goal through them, so on its own
// it read as "only turns partway" (runs 19 and 22). A trail of light along the way, a few metres
// out, shows why: it runs from Zip's feet round the corner, then fades.
const trailDots=Array.from({length:12},()=>{const m=new T.Mesh(new T.RingGeometry(.1,.2,18).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#3fd6b8',transparent:true,opacity:0,depthWrite:false,toneMapped:false}));m.visible=false;m.renderOrder=3;scene.add(m);return m});
let trailT=-1;
// The way drawn into the world (kit/way-thread.ts): a thread of drifting letters along the walkable way to the goal, a few
// metres ahead of Zip. Blind runs 40-41 got lost on foot while flying was easy (the goal hung in the sky). Hidden in
// cutscenes, cards, the engine view and flight; `thread=0` turns it off.
/* (task P1-Y3) the way shown by motes lifting off it (kit/way-motes.ts; worlds/first-words-way.ts WAY_SHOW), in place of the letters; ?trail=0: the letter thread as before */const trailOn=facadeStudy&&paintedParams.get('trail')!=='0';const wayMotes=trailOn?createWayMotes(scene,{count:{low:20,medium:24,high:28}[gfx.tier]}):null;let wayBoost=0,wayStill=0,wayGoalKey='',wayGoalAt=new T.Vector3(1e9,0,0),wayPath:[number,number][]|null=null;
const wayThread=!trailOn&&facadeStudy&&paintedParams.get('thread')!=='0'?createWayThread(scene,{count:{low:8,medium:10,high:12}[gfx.tier],letters:DREAM_LETTERS}):null;
// what the skiff's engine read, written on the town where Zip walks (task C, kit/sayings.ts); read close up as a label
const courtKitOn=ERA_NEW&&facadeStudy&&paintedParams.get('kit')!=='0';   // (task P1-K: the court in the year-4000 kit; kit=0 or era=0: the old court)
const sayings=storyOn&&facadeStudy&&paintedParams.get('sayings')!=='0'&&(paintedParams.get('level')!=='city'||paintedParams.get('sayings')==='1')/* (task WL2) the old game's boards are not in the first level; sayings=1 shows them */?buildSayings(scene,ECHO_SAYINGS,courtKitOn?COURT_SIGNS:undefined):null;(window as any).__vlSayings=sayings;
const courtKit=courtKitOn?buildCourtKit(scene,{low:gfx.tier==='low',circle:facade.addSolidCircle,box:facade.addSolidBox,speaking:()=>guide?guide.speakingAt().map(p=>p.toArray()):[],dusk:()=>skyMood?.state.lamps??0}):null;   // (P1-K2: every piece's foot; lamps brighten by speech, the skyline at dusk)
const city=paintedStudy&&paintedParams.get('city')==='1'?buildCity(scene,{tier:gfx.tier,renderer,dusk:()=>skyMood?.state.lamps??0}):null;   // (task C1: the lower town, spires, bridges and neighbour districts)
const courtGarden=courtKitOn&&paintedParams.get('level')==='city'&&paintedParams.get('garden')!=='0'?buildCourtGarden(scene,{low:gfx.tier==='low',box:facade.addSolidBox}):null;(window as any).__vlGarden=courtGarden;   // (task GC1: the court as a half garden: water, reeds, the nest wall, the breath bed, grown arches, envelopes, the closed gate; garden=0: as before)
/* (task P1-V2: on the isles too: it was off once Zip had landed on any isle, so the boards a twist depends on could not be read on foot) (task R: every isle's signs, sayingsInWorld.near) (task U; a blind critic, 29 Nov: "signs repeat their whole text as floating speech bubbles … the harbour log bubble stayed on screen for a dozen screens"): the close-up copy of a sign's writing shows only while the camera faces the sign, for a read's worth of time (about 200 words a minute, 2.5 s at least) once per visit; it comes back after Zip walks away and returns */
const sayV=new T.Vector3(),sayD=new T.Vector3();
/* (task GI1) a sign he stands before and looks at wakes: its own writing brightens. (It was lettered a second time, large, in the air above it.) */
function tickSayings(){if(!sayings||!guide)return;const n=!(window as any).__vlPlay?.trap?.shut/* (TS1: not while he is shut in) */&&!story?.frozen&&!guide.cardOpen&&!ridePos&&!title?.active&&!document.querySelector('.engine-mode,.puzzle-mode')?sayingsInWorld.near(zip.position):null;
  let id:string|null=null;if(n){camera.getWorldDirection(sayD);sayV.copy(n.at).sub(camera.position).normalize();if(sayD.dot(sayV)>.8)id=n.place.id}
  for(const b of sayingsInWorld.all)b.attend?.(id)}
let wayT=0;(window as any).__vlWay=()=>({on:!!wayThread,visible:wayThread?.visible,beacon:!!guide?.beaconAt,frozen:!!story?.frozen,card:!!guide?.cardOpen,ride:!!ridePos,engine:!!document.querySelector('.engine-mode'),shown:wayThread?.shown??0,word:wayWord(guide?.goalText??'')});
function tickMotes(dt:number){
  guide?.voiceGuide(!!story?.guiding);
  if(!wayMotes)return;
  const b=guide?.beaconAt,show=!!b&&!story?.frozen&&!title?.active&&!ridePos&&!paused&&!guide?.cardOpen&&!document.querySelector('.engine-mode');
  if(b){const k=(guide?.goalText??'').replace(/\d+/g,'#');if(k!==wayGoalKey||b.distanceToSquared(wayGoalAt)>2.25){wayGoalKey=k;wayGoalAt.copy(b);wayT=0;wayBoost=WAY_SHOW.afterGoal}}
  wayBoost=Math.max(0,wayBoost-dt);wayStill=moveAmount>dt*.2?0:wayStill+dt;
  wayT-=dt;if(show&&b&&wayT<=0){wayT=WAY_SHOW.every;const p=findPath(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]);wayPath=p?[[zip.position.x,zip.position.z],...p]:null;wayMotes.set(wayPath,zip.position.y,WAY_SHOW.color)}
  story?.setLightPath(show ? wayPath : null);
  let s=0;if(show&&wayPath){if(wayBoost>0||wayStill>=WAY_SHOW.stillSecs)s=1;else{const q=wayPath[1]??wayPath[0],wx=q[0]-zip.position.x,wz=q[1]-zip.position.z,wl=Math.hypot(wx,wz)||1,ml=Math.hypot(pushX,pushZ)||1,c=(pushX*wx+pushZ*wz)/(ml*wl);s=c>Math.cos(WAY_SHOW.towardDeg*Math.PI/180)?WAY_SHOW.walking:WAY_SHOW.astray}}
  wayMotes.tick(dt,s,elapsed)}
(window as any).__vlWayDrawn=()=>({drawn:(wayMotes??wayThread)?.drawn()??[],zip:[zip.position.x,zip.position.z],strength:wayMotes?.strength??null});   // (a test hook, task P1-Y3: the way's marks drawn now)
function tickWay(dt:number){tickMotes(dt);if(!wayThread)return;const b=guide?.beaconAt,show=!!b&&!story?.frozen&&!title?.active&&!ridePos&&!paused&&!guide?.cardOpen&&!document.querySelector('.engine-mode');
  wayT-=dt;if(show&&b&&wayT<=0){wayT=.35;const p=findPath(walkXZ,[zip.position.x,zip.position.z],[b.x,b.z]);wayThread.set(p?[[zip.position.x,zip.position.z],...p]:null,zip.position.y,wayWord(guide?.goalText??''))}
  wayThread.tick(dt,show,elapsed)}
function showTrail(gx:number,gz:number){if(!facadeStudy)return;const way=findPath(walkXZ,[zip.position.x,zip.position.z],[gx,gz]);if(!way)return;const pts:[number,number][]=[[zip.position.x,zip.position.z],...way];
  // a dot every 0.9 m along the way, up to 11 m
  let k=0,carry=.9;for(let i=1;i<pts.length&&k<trailDots.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],L=Math.hypot(bx-ax,bz-az);let d=carry;while(d<=L&&k<trailDots.length){const m=trailDots[k++];m.position.set(ax+(bx-ax)*d/L,zip.position.y+.04,az+(bz-az)*d/L);m.userData.k=k;m.visible=true;d+=.9}carry=d-L}
  for(let i=k;i<trailDots.length;i++)trailDots[i].visible=false;trailT=0}
function tickTrail(dt:number){if(trailT<0)return;trailT+=dt;let any=false;for(const m of trailDots){if(!m.visible)continue;const k=m.userData.k as number,a=T.MathUtils.clamp((trailT-k*.06)*4,0,1)*T.MathUtils.clamp((3.6-trailT)/.8,0,1);(m.material as T.MeshBasicMaterial).opacity=a;if(trailT>3.6)m.visible=false;else any=true}if(!any)trailT=-1}
const walkMark=new T.Mesh(new T.RingGeometry(.2,.3,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffd36b',transparent:true,opacity:.9,depthWrite:false}));walkMark.visible=false;walkMark.renderOrder=3;scene.add(walkMark);
guide?.onTap(r=>{if(story?.frozen||title?.active||ridePos||paused)return false;const d=r.ray.direction,o=r.ray.origin;
  // a tap on a thing that can be used walks Zip up to it and uses it (run 29: "tapping the satchel does nothing; you have
  // to walk right up for a button to appear, and nothing says so")
  const thing=guide.tapTargetFor(r);walkUse=false;
  if(thing){const gy=.13+groundLift,away=new T.Vector3(zip.position.x-thing.at.x,0,zip.position.z-thing.at.z);const dd=away.length();
    if(dd<thing.r*.8){walkTarget=null;walkPath=[];setTimeout(()=>guide.actNow(),60);return true}
    away.multiplyScalar(dd>1e-3?1/dd:0);const q=new T.Vector3(thing.at.x,gy,thing.at.z).addScaledVector(away,Math.min(thing.r*.5,.9));
    const way=findPath(walkXZ,[zip.position.x,zip.position.z],[q.x,q.z]);walkPath=way?way.map(w=>new T.Vector3(w[0],gy,w[1])):[q.clone()];
    walkTarget=walkPath.shift()!;walkStuck=0;walkDetour=0;walkDetourT=0;walkMark.position.set(q.x,gy+.03,q.z);walkMark.visible=true;walkUse=true;return true}
  if(steady)return tapGround(r.ray);
  if(d.y>-.02)return false;const gy=.13+groundLift,p=o.clone().addScaledVector(d,(gy-o.y)/d.y);if(p.distanceTo(zip.position)>30)return false;
  // the way there round walls, not a straight line into them (runs 15-17: "sent me to odd places"); the tap
  // met the ground at its real height (on a raised isle it used to meet a plane five metres below)
  const way=findPath(walkXZ,[zip.position.x,zip.position.z],[p.x,p.z]);if(way){walkPath=way.map(q=>new T.Vector3(q[0],gy,q[1]));p.copy(walkPath[walkPath.length-1])}else walkPath=[p.clone()];
  walkTarget=walkPath.shift()!;walkStuck=0;walkDetour=0;walkDetourT=0;walkMark.position.set(p.x,gy+.03,p.z);walkMark.visible=true;return true});
// (task K5; a blind critic, 29 Nov: "tapping a board spun the camera and walked me to the cliff edge"): a tap walks Zip
// to what the finger met first as drawn. A thing standing up (a board, a sign, a wall) is walked up to on its near
// side, never past it; the ground is walked to only where Zip can stand (or within a metre of it); the sky, the sea or
// a drop past the edge: nothing (a way to the nearest reachable spot ran him to the rim). The camera does not turn.
const tapRay=rayAll(new T.Raycaster());
function nearWalkable(x:number,z:number,r:number):[number,number]|null{if(walkXZ(x,z))return [x,z];for(let d=.2;d<=r+1e-6;d+=.2)for(let k=0;k<12;k++){const a=k/12*Math.PI*2,px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;if(walkXZ(px,pz))return [px,pz]}return null}
function tapGround(ray:T.Ray){const gy=.13+groundLift;tapRay.set(ray.origin,ray.direction);tapRay.near=.2;tapRay.far=40;tapRay.camera=camera;
  const hit=tapRay.intersectObjects(scene.children,true).find(h=>{const m=h.object as T.Mesh;if(!m.isMesh||(m as any).isSprite)return false;for(let q:T.Object3D|null=m;q;q=q.parent){if(!q.visible||q===zip)return false}const mt=m.material as any;return !Array.isArray(mt)&&mt.visible!==false&&!mt.isShaderMaterial&&mt.blending!==T.AdditiveBlending&&!(mt.transparent&&(mt.opacity??1)<.5)});
  if(!hit)return false;const p=hit.point.clone();if(Math.hypot(p.x-zip.position.x,p.z-zip.position.z)>30)return false;
  let to:[number,number]|null;
  if(p.y>gy+.35){/* a thing standing up: in front of it, on Zip's side */const ax=zip.position.x-p.x,az=zip.position.z-p.z,l=Math.hypot(ax,az)||1;to=nearWalkable(p.x+ax/l*.9,p.z+az/l*.9,1)}
  else to=nearWalkable(p.x,p.z,1);
  if(!to)return false;const way=findPath(walkXZ,[zip.position.x,zip.position.z],to);if(!way)return false;const end=way[way.length-1];if(Math.hypot(end[0]-to[0],end[1]-to[1])>.6)return false;   /* (no way there: nothing, rather than the nearest edge) */
  walkPath=way.map(q=>new T.Vector3(q[0],gy,q[1]));walkUse=false;walkTarget=walkPath.shift()!;walkStuck=0;walkDetour=0;walkDetourT=0;walkMark.position.set(end[0],gy+.03,end[1]);walkMark.visible=true;return true}
const sunBase=sun.intensity,ambBase=ambient.intensity;
let ridePos:T.Vector3|null=null,rideYaw=0,rideLean=0,townHidden=false;const isleLeft:T.Object3D[]=[],isleSolids:T.Object3D[]=[];/* (task ST4) */
function followSeat(){
  if(!ridePos)return;
  zip.position.copy(ridePos);
  zip.rotation.set(0,rideYaw,rideLean,'YXZ');
}
function rideSkiff(p:T.Vector3|null,yaw:number,lean=0){
  if(!p){
    zip.rotation.set(0,rideYaw,0,'XYZ');
    ridePos=null;rideLean=0;
    return;
  }
  ridePos=(ridePos??new T.Vector3()).copy(p);
  rideYaw=yaw;rideLean=lean;
  // The lane advances after move(). Apply this frame's seat before rendering.
  followSeat();
}
let title:ReturnType<typeof buildTitle>|null=null;
const labId=paintedParams.get('lab');   // a test area off the story path (lab=utter)
// where the scene is drawn (the post's target once it exists, task J): compiles and warm-ups compile for it, since
// programs differ by output. Before the post exists a tier with post compiles nothing here: the load compile after it covers it
let sceneTargetOf:()=>T.WebGLRenderTarget|null=()=>null,postReady=false;
let sortLateNow=()=>{};   // things just added that are see-through go to the late layer at once (kit/late-pass.ts; set once the post exists)
/** NaN or infinite pixels in the scene image just drawn (High's half-float target); null without one. A real GPU can make
 *  them where software rendering never does (the 20 Nov blank frames). The bench counts them per view; tools can call
 *  window.__vlBadPixels() too. */
const badPixels=():number|null=>{const rt=sceneTargetOf();if(!rt)return null;const t=rt.texture.type;if(t!==T.HalfFloatType&&t!==T.FloatType)return 0;const n=rt.width*rt.height*4,half=t===T.HalfFloatType,buf=half?new Uint16Array(n):new Float32Array(n);try{renderer.readRenderTargetPixels(rt,0,0,rt.width,rt.height,buf as any)}catch{return null}let bad=0;for(let i=0;i<n;i+=4)for(let k=0;k<3;k++){const v=buf[i+k];if(half?(v&0x7c00)===0x7c00:!isFinite(v)){bad++;break}}return bad};
(window as any).__vlBadPixels=badPixels;
function compileFor(root:T.Object3D){if(usePost&&!postReady)return;const prev=renderer.getRenderTarget();renderer.setRenderTarget(sceneTargetOf());renderer.compileAsync(root,camera,scene).catch(()=>{});renderer.setRenderTarget(prev)}
const rideInput=()=>({x:(Number(keys.has('KeyD')||keys.has('ArrowRight')||held.has('right'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')||held.has('left')))||(stick?.vector.x??0)||(dragging&&ridePos?T.MathUtils.clamp(flightDrag/60,-1,1):0),y:(Number(keys.has('KeyW')||keys.has('ArrowUp')||held.has('forward'))-Number(keys.has('KeyS')||keys.has('ArrowDown')||held.has('back')))||(stick?.vector.y??0)});   // (task RD1) one stick for every ride
const story=guide&&!labId?buildStory(scene,{guide,camera,/* (task K5) prompts follow where Zip faces; ?aim5=0: the camera's aim, held, as before */zipYaw:paintedParams.get('aim5')!=='0'?()=>zip.rotation.y:undefined,person:(seed,look)=>libraryClips.length?(look?null:buildTownPerson(seed,libraryClips))??buildTownsperson(seed,libraryClips,bodyKit,look):null,/* (task PM2) the town's five, real people, unless a look is given or people=kit */cameraClear:(a,b)=>{const d=b.clone().sub(a),h=firstCameraHit(a,d,.15,true);return h?h.distance:d.length()},host:appHost,zip:()=>zip.position,aspect:()=>camera.aspect,
  addBox:facade.addSolidBox,removeBox:facade.removeSolidBox as any,solid:facade.addSolidCircle,addWalk:facade.addWalkRegion,
  onEvent:e=>{const seen=save.learning() as {activity:string,decision:string}[];if(save.decidedBefore(e.activity,e.decision)||seen.some(x=>x.activity===e.activity&&x.decision===e.decision))e.first=false;save.logEvent(e);console.info('[learning]',JSON.stringify(e))},walkable:walkXZ,leaveIsland:()=>{for(const x of isleLeft)x.visible=true;isleLeft.length=0;townHidden=false;for(const b of isleSolids){const i=cameraSolids.indexOf(b);if(i>=0)cameraSolids.splice(i,1)}isleSolids.length=0;invalidateCameraGeometry();}/* (task ST4) the way back from the Gate: what the isle put away stands again */,enterIsland:blockers=>{isleSolids.push(...blockers);for(const o of [townRoot,scene.getObjectByName('painted-promenade'),scene.getObjectByName('painted-life'),scene.getObjectByName('speech-puzzle')])if(o){if(o.visible)isleLeft.push(o);o.visible=false}townHidden=true;cameraSolids.push(...blockers);invalidateCameraGeometry();},ride:rideSkiff,input:rideInput,
  music:scape?{add:l=>scape.addLayer(l),clear:()=>scape.clearLayers(),cue:(id,co)=>scape.cue(id,co),hold:(k,s)=>scape.hold(k,s)}:undefined,moodForce:(n,k)=>skyMood?.force(n,k),zipFeel:n=>zipRig?.feel(n),zipLook:w=>zipRig?.lookAt(w),zipVoice:k=>zipV3?.v3.voice(k),zipShift:(f,on)=>zipRig?.shift(f,on),zipPulse:k=>zipRig?.pulse(k),zipNote:reply=>zipRig?.signalNote?.(reply),zipCharms:(n,r)=>zipRig?.charms(n,r),warm:names=>{const objs=names.map(n=>scene.getObjectByName(n)).filter((x):x is T.Object3D=>!!x);if(objs.length)void warmUp(renderer,scene,camera,objs,sceneTargetOf()).then(r=>{(window as any).__vlWarm={...r,at:elapsed,names}}).catch(e=>console.warn('[kit] warm-up failed',e))},ease:(y,secs,rate)=>{/* (K5) the steady camera: never while Zip walks (the arch's reveal, a lantern heard), and at most ~35 deg; the view is the player's */if(steady){if(pushOn||moveAmount>0||walkTarget){camLog('ease-skipped',{yaw:+y.toFixed(2)});return}const d=((y-yaw+Math.PI*3)%(Math.PI*2))-Math.PI;y=yaw+T.MathUtils.clamp(d,-.6,.6)}glanceYaw=y;glanceT=secs;glanceRate=rate;camLog('reveal',{yaw:+y.toFixed(2)})},reduced:()=>reduced,
  dim:k=>{if(skyMood){dimK=k;return}sun.intensity=sunBase*(1-.6*k);ambient.intensity=ambBase*(1-.35*k)},
  density:{low:.5,medium:.8,high:1}[quality().tier],grass:paintedParams.get('grass')==='0'?0:{low:14,medium:28,high:80}[quality().tier],
  adopt:(root,blockers)=>{if(paintedStudy&&paintedParams.get('pbr')!=='1')lambertize(root);singlePassWhereSafe(scene);sortLateNow();if(faders)faders.push(...collectFaders(root));if(smoothFade)smoothFades(root);if(townHidden&&blockers.length){cameraSolids.push(...blockers);invalidateCameraGeometry()}compileFor(root)},
  setGround:(y:number)=>{groundLift=y;zip.position.y=standingY0+groundLift;contact.position.y=contactY0+groundLift},teleport:(x,z,y)=>{guideTargetT=null;/* (task P1-G, blind run 48: "the camera swung on its own a lot") Zip turned where he stands (to a word he catches, to
  a hook) turns; the view stays the player's. Moved somewhere else, the view comes round behind him as before */const moved=Math.hypot(x-zip.position.x,z-zip.position.z)>TELEPORT_KEEP;zip.position.set(x,(standingY0+groundLift),z);contact.position.set(x,(contactY0+groundLift),z);zip.rotation.y=y;if(moved){camTurn.teleport+=Math.abs(((y-yaw+Math.PI*3)%(Math.PI*2))-Math.PI);yaw=y;facadeMoveYaw=y}updateLocation();cameraUpdate(1)}}):null;
const labB=labId==='utter-b';   // a variant of the test area, to compare designs (docs/UTTER-DESIGN.md)
const labNg=labId==='ngram';   // the next-word engine lab (worlds/ngram-lab.ts)
utterLab=guide&&(labId==='utter'||labB||labNg)?buildUtterLab(scene,{guide,host:appHost,camera,zip:()=>zip.position,addWalk:facade.addWalkRegion,spec:labNg?NGRAM_LAB.utter:labB?UTTER_LAB_B:UTTER_LAB,sources:labNg?NGRAM_LAB_SOURCES:labB?UTTER_LAB_B_SOURCES:UTTER_LAB_SOURCES,variant:labNg?{...NGRAM_LAB_VARIANT,ngram:NGRAM_LAB}:labB?UTTER_LAB_B_VARIANT:undefined,setYaw:y=>{yaw=y},turnTo:y=>{glanceYaw=y;glanceT=1.4;glanceGoal=(guide?.goalText??'').replace(/\(.*\)/,'');if(guide?.beaconAt)glanceFrom.copy(guide.beaconAt)},teleport:(x,z)=>{zip.position.set(x,(standingY0+groundLift),z);contact.position.set(x,(contactY0+groundLift),z);zip.rotation.y=-Math.PI/2;yaw=-Math.PI/2;facadeMoveYaw=-Math.PI/2;updateLocation();cameraUpdate(1)},...(paintedParams.get('dream')==='1'&&labId==='utter'?dreamLabOpts(()=>dream):{})}):null;
if(utterLab){appHost.classList.add('story-mode');(window as any).__vlUtterLab=utterLab;}
if (guide && facadeStudy && labId === 'crossing') {
  appHost.classList.add('story-mode');
  crossing = await buildCrossing(scene, zip.position, facade, {low: 12, medium: 30, high: 70}[gfx.tier]);
  zip.position.copy(crossingStart).setY(standingY0);
  contact.position.copy(zip.position).setY(contactY0);
  yaw = facadeMoveYaw = zip.rotation.y = 0;
  pitch = .38;
  facade.setExtraFloor((x, z) => dream?.supports(x, z) ?? false);
  (window as any).__vlCrossing = crossing;
}
dream=guide&&(crossing||paintedParams.get('dream')==='1')?buildDream({scene,camera,crossing,
  cityDelivery:paintedParams.get('level')==='city' && (story||court) ? (text, kind, at) => {
    // (task SC1) a thing made near someone in the court is taken: they look at it, laugh, keep a small one in their hands
    if(court){const m=dream?.made[dream.made.length-1];setTimeout(()=>court?.offer(at,m?.obj??null,m?.radius??1),1100)}
    return story?.offerCreation(text,kind,at)} : undefined,
  host:appHost,guide,tier:gfx.tier,zip:()=>zip.position,zipYaw:()=>zip.rotation.y,walkable:walkXZ,groundY:()=>contactY0+groundLift,lift:y=>{groundLift=y-contactY0;/* (task JG1) */if(!leapPlace?.up)zip.position.y=standingY0+groundLift;contact.position.y=contactY0+groundLift},ride:(p,y,l=0)=>{const was=!!ridePos;ridePos=p?(ridePos??new T.Vector3()).copy(p):null;if(y!==undefined)rideYaw=y;rideLean=p?l:0;if(p)followSeat();else if(was)zip.rotation.set(0,rideYaw,0,'XYZ')},input:rideInput/* (task RD1) the lean, his seat in the same frame, and the stick */,solid:{add:facade.addSolidBox,remove:facade.removeSolidBox as any},free:(shown=false)=>!paused&&!guide.cardOpen&&!story?.frozen&&!title?.active&&(shown/* (task PL1, P09) */||!!(window as any).__vlMira?.lens/* (task MI1) her lens leaves him his words */||!(story?.shot??utterLab?.shot))&&!utterLab?.open&&!utterLab?.busy&&(!ridePos||!!(window as any).__vlPlay?.rides?.mayTalk/* (task RD1) */),lab:utterLab?.dreamLab??null}):null;if(dream)(window as any).__vlDream=dream;   // (task D1)
if(guide&&scape){const st=guide.stars.bind(guide);guide.stars=(...a:Parameters<typeof st>)=>{scape.cue('stop-done');return st(...a)}}   // (P1-M: each stars banner, a cadence of the place's theme: worlds/first-words-sound.ts cues)
if(story){appHost.classList.add('story-mode');const mp=document.querySelector('.menu-card p');if(mp)mp.textContent='Paused.';/* (10 Dec, review B 4: the facade study's "Sunward Conservatory" plate is stale here: the real place or nothing) */const bs=document.querySelector('.brand span');if(bs)bs.textContent='';(window as any).__vlStory=story;}
// (task P1-H1) the in-world interface, behind a switch: `hud=world` (`&letters=page|canvas`, `&face=`); off, nothing changes. (P1-H2: treatment B,
// the stroke of paint, is the only one the switch gives; A and C stay in the kit)
var hudMarkV=new T.Vector3();var hudWorld:HudWorld|null=guide&&paintedParams.get('hud')==='world'?buildHudWorld({host:appHost,camera,scene,guide,say:'b',mode:paintedParams.get('letters')==='canvas'?'canvas':'page',face:paintedParams.get('face'),zip:()=>zip.position,zipTop:()=>zipTop||1.7,stick:()=>stick,introducingWords:()=>!!story?.introducingWords,bystanders:()=>townHidden?undefined:[...(lifeTick?.bystanders??[]),...(story?.morningPeople??[])],showWay:()=>{wayBoost=WAY_SHOW.afterPress},mark:(n:string)=>{const h=n==='skiffHook'?story?.debug?.hookAt:null;return h?hudMarkV.fromArray(h):null}}):null;
if(hudWorld)ECHO_OFFER.self=true;
/** (task P1-H1) the place names itself: on arrival the camera's first second favours its own sign or arch, when one is in view (data: HUD_WORLD.places) */
function placeSign(name:string){const mark=HUD_WORLD.places[name];if(!mark||!story)return;const m=(story.bench.marks as Record<string,T.Vector3>)[mark];if(!m)return;const dx=m.x-zip.position.x,dz=m.z-zip.position.z;if(Math.hypot(dx,dz)>HUD_WORLD.placeTurn.withinM)return;const want=Math.atan2(-dx,-dz);if(Math.abs(((want-yaw+Math.PI*3)%(Math.PI*2))-Math.PI)>HUD_WORLD.placeTurn.withinDeg*Math.PI/180)return;glanceYaw=roomyYaw(want);glanceT=HUD_WORLD.placeTurn.secs}
if(story){const lab=document.createElement('label');lab.innerHTML='<input type="checkbox" id="sound"> Sound';get('reduced').parentElement!.after(lab);const cb=lab.querySelector('input')!;cb.checked=!sfx.muted;cb.addEventListener('change',()=>sfx.setMuted(!cb.checked));
  if(scape){const ml=document.createElement('label');ml.innerHTML='<input type="checkbox" id="music"> Music';lab.after(ml);const mc=ml.querySelector('input')!;mc.checked=scape.music;mc.addEventListener('change',()=>{scape.music=mc.checked})}}
if(paintedStudy&&paintedParams.get('pbr')!=='1')lambertize(scene);
// the hero's fill (kit/look.ts heroFill): each of Zip's own materials glows by a share of its colour
if(paintedStudy&&LOOK.heroFill){const seen=new Set<T.Material>();zip.traverse(o=>{const ms=(o as T.Mesh).material;if(ms)for(const m of Array.isArray(ms)?ms:[ms]){const l=m as T.MeshLambertMaterial;if(seen.has(m)||!l.emissive||!l.color||l.transparent||m.userData.noHeroFill)continue;seen.add(m);l.emissive.add(l.color.clone().multiplyScalar(LOOK.heroFill))}})}
// one pass where three's two-pass draw of a transparent double-sided material cannot differ (kit/single-pass.ts, task J)
(window as any).__vlSinglePass=singlePassWhereSafe(scene);
faders=paintedStudy?collectFaders(scene):null;lastFade=performance.now();if(smoothFade)smoothFades(scene);
// (K4) people placed after that scan (the story's morning folk on its first tick, an isle's folk) join the fades by their
// tag, checked once a second; and people by the lens fade (occluders.ts near). ?folkfade=0: both off (before K4: the
// child at the outlook stood opaque between the lens and Zip)
const folkFade=new URLSearchParams(location.search).get('folkfade')!=='0';let fadeSweepAt=0;
/** people by the lens fade in the follow camera only (not in a directed shot, a talk or an override) */
/** (task CM2, CM2-R12) while the lens goes from one picture to another, who is out of it is settled once, from the picture it goes to, and kept until it has arrived: they came and
 *  went as dots in the middle of the move */
let folkOf:LensGlide|null=null,folkMove=0;const folkP=new T.Vector3(),folkQ=new T.Quaternion();
function settleFolk(list:ReturnType<typeof collectFaders>):''|'keep'{const pg=(window as any).__vlPlay?.glide as LensGlide|undefined,G=handOver.active?handOver:pg?.active?pg:null;if(!G){folkOf=null;return ''}
  const E=G.end;if(E&&(folkOf!==G||folkMove!==G.starts)){folkOf=G;folkMove=G.starts;folkP.copy(camera.position);folkQ.copy(camera.quaternion);const f=camera.fov;
    camera.position.copy(E.pos);camera.quaternion.copy(E.q);camera.fov=E.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();fadeOccluders(list,camera,zip.position,0,fadeNear(),'settle');
    camera.position.copy(folkP);camera.quaternion.copy(folkQ);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
  return folkOf?'keep':''}
const fadeNear=()=>folkFade&&SIGHT_SHOT.value===0&&!camOverride;
function sweepFaders(now:number){if(!faders||!folkFade||now<fadeSweepAt)return;fadeSweepAt=now+1000;adoptFaders(faders,scene)}
if(paintedStudy&&paintedParams.get('camgrid')!=='0'){
  cameraGrid=buildCameraGrid(scene,new T.Box3(new T.Vector3(-13,-.5,-16),new T.Vector3(13,8,14)),.2,o=>o===zip||o.name==='painted-life'||o.name==='HeroIsland',lookOver?{ground:CAMERA_GROUND,fades:m=>!Array.isArray(m.material)&&/vl-sight-dither/.test(m.material.customProgramCacheKey?.()??'')}:undefined);
  // (K3) a low piece that stands above the knee (a sign, a board) would hide Zip from a lens that now looks over it: it
  // thins out on the line to him and by the lens, as posts and trunks do (canopy.ts clearSight; its own copy of the material)
  if(lookOver){const own=new Map<T.Material,T.Material>();for(const m of cameraGrid.thin){const src=m.material as T.Material;let fader=false;for(let q:T.Object3D|null=m;q;q=q.parent)if(q.userData.fade)fader=true;if(fader||/vl-sight|vl-fade/.test(src.customProgramCacheKey?.()??''))continue;
    let c=own.get(src);if(!c){c=src.clone();c.onBeforeCompile=src.onBeforeCompile;c.customProgramCacheKey=src.customProgramCacheKey.bind(src);clearSight(c,'dither');own.set(src,c)}m.material=c}}
  invalidateCameraGeometry();(window as any).__vlCameraGrid=cameraGrid;
}
performance.mark('vl:world built');
// Compile every shader up front (in parallel where the driver allows), so
// walking into a new area never stalls on a first-time program link.
// (task J: only where the scene is drawn to the screen; with post it is drawn into the post's target, compiled below)
if(paintedStudy&&!usePost){try{await Promise.race([renderer.compileAsync(scene,camera),new Promise(r=>setTimeout(r,4000))])}catch{}}
// Painted mode: world shadows are rendered once; the moving character uses its
// soft contact shadow instead of forcing a full shadow-map redraw every step.
if(paintedStudy){zip.traverse(o=>{o.castShadow=false});renderer.shadowMap.needsUpdate=true;if(contact.material instanceof T.MeshBasicMaterial)contact.material.opacity=.42;}
// (task FG1) High: his own shadow walks with him, laid into the kept map each frame (kit/live-shadow.ts). liveshadow=0: the soft spot alone; standlight=0: figures out of the shade, as before; hold=0: faces not held against the light; apart=0: no edge that sets figures off a dark ground
if(paintedParams.get('standlight')==='0')STAND_IN_LIGHT.value=0;if(paintedParams.get('hold')==='0')HOLD_FACES.value=0;if(paintedParams.get('apart')==='0')SET_APART.value=0;const prints=walkedOff(()=>people);   // (task FG1)
const zipShadow=paintedStudy&&zipRig&&!ZIP_OLD&&gfx.tier==='high'&&paintedParams.get('liveshadow')!=='0'?liveShadow(renderer,sun):null;(window as any).__vlFigureLight={stand:STAND_IN_LIGHT,hold:HOLD_FACES,apart:SET_APART,set:standInLight,live:zipShadow};   // (task FG1)
zipShadow?.add({root:zip,middle:.8,radius:1.9,height:ZIP_FORM.height,casts:m=>!/^(ZipEyes|ZipMouth|ZipRing|cell-motes)$/.test(m.name),whole:()=>zipV3?.v3.body?.skin.state.form??1});zipShadow?.spot(contact.material,.38);   // (task FG1)
// (late=0: N8AO's own transparency-aware path instead of the late layer; aohalf=1, aosamples, aodenoise, aoradius, aoiter: N8AO's knobs, for an A/B)
// AO (task P, RTX 27 Nov: N8AO at full resolution and 64 samples was half of High's frame): the tier's sample count, and at
// half resolution once the screen is drawn at 1.5x or more (the AO still has 0.75 or more of a CSS pixel; shots looked the
// same). aohalf=0|1 and aosamples=N override, for an A/B
// the player's resolution (Settings > Graphics): a ceiling for the adaptive resolution, within the tier's range, kept per tier
const RES_KEY=`gfx.res.${gfx.tier}`,resSpan=resRange(gfx.minPixelRatio,gfx.maxPixelRatio,devicePixelRatio);
const resPick=(v=setting(RES_KEY,resSpan.max))=>T.MathUtils.clamp(v,resSpan.min,resSpan.max);
const aoNum=(k:string)=>{const v=+(paintedParams.get(k)??'');return v>0?v:undefined};
// (the tier's post, quality.ts: High's stack, or Medium's glow from quarter resolution and one finish pass with FXAA, task M2;
// ao=0|1, paint=0|1, shafts=0|1, fxaa=0|1, finish=0|1, glowscale, glowmips override the tier's, for an A/B)
const post=usePost?createPaintedPost(renderer,scene,camera,{samples:gfx.antialias?4:0,postSamples:postAA?undefined:0,strength:.4,radius:LOOK.bloom.radius,threshold:LOOK.bloom.threshold,ao:gfx.ao,paint:gfx.paint,shafts:gfx.shafts,late:paintedParams.get('late')!=='0',
  finish:gfx.finish,glowScale:gfx.glowScale,glowMips:gfx.glowMips,fxaa:gfx.fxaa,shaftScale:gfx.shaftScale,grade:LOOK.grade,
  aoTune:{halfRes:paintedParams.get('aohalf')==='1'||(paintedParams.get('aohalf')!=='0'&&resPick()>=gfx.aoHalfFrom),samples:aoNum('aosamples')??gfx.aoSamples,denoiseSamples:aoNum('aodenoise'),denoiseRadius:aoNum('aoradius'),iterations:aoNum('aoiter')}}):null;sortLateNow=()=>post?.sortLate();(window as any).__vlPost=post;skyMood?.untone(!!post);cloudSea?.untone(!!post);
// the look on High's post (kit/look.ts): glow and its halation, grade, the far strokes' radius; the sky, cloud banks and
// cloud sea drawn through the look's tone curve's inverse (they are authored as seen)
if(post){applyBloom(post.bloom,LOOK.bloom);const g=post.grade.uniforms;g.uSat.value=LOOK.grade.sat;g.uCurve.value=LOOK.grade.curve;g.uSplit.value=LOOK.grade.split;if(post.paint)post.paint.uniforms.uMax.value=LOOK.paintMax;(window as any).__vlRetoned=retoneAll(scene,LOOK.tone,cloudSea?[cloudSea.mesh.material as T.Material]:[])}
// where the scene is drawn: the post's target (programs differ by output, so a compile for the screen does not serve it)
(window as any).__vlSceneDepth=()=>sceneTargetOf()?.depthTexture??null;/* (task SW3: what the lens sees, city/play.ts) */sceneTargetOf=()=>post?(post.ao?.beautyRenderTarget??post.composer.readBuffer):null;postReady=true;
// Compile up front for that target (task J: the load compile ran before the post existed, for the screen, so on tiers with
// post every program was compiled again for the post's target the first time its thing came into view)
if(paintedStudy&&post){try{const prev=renderer.getRenderTarget();renderer.setRenderTarget(sceneTargetOf());const job=renderer.compileAsync(scene,camera);renderer.setRenderTarget(prev);await Promise.race([job,new Promise(r=>setTimeout(r,4000))])}catch{}}
try{(window as any).__vlGround?.paint(renderer)}catch{}/* (task GP1) */performance.mark('vl:shaders compiled');
// (task SH1) the shadow pass's depth programs for every caster, linked in the background now (three's compile never sees
// them: a caster first met by the shadow map cost a 300-550 ms frame); and the gate: what arrives after the first picture is
// drawn only once its programs are linked (it froze the game for seconds). shwarm=0, gate=0: as before, for an A/B
const shadowWarmer=paintedStudy&&renderer.shadowMap.enabled&&paintedParams.get('shwarm')!=='0'?shadowWarm(renderer,scene,camera,sceneTargetOf):null;
// (its warm starts after the first picture: the first picture's own programs go first)

const gateMode=paintedParams.get('gate')??'adds';// (SH1, 21 Dec) default 'adds': only things added after the first picture are held until linked; no shadow redraw on release (the shadow map keeps the game's own timing). gate=1 the whole scene and material switches too (it changed the look), gate=0 off
const gate=paintedStudy&&(gateMode==='1'||gateMode==='adds')?programGate(renderer,scene,camera,sceneTargetOf,{shadows:shadowWarmer,shadowChanged:gateMode==='1'||paintedParams.get('gateshadow')==='1'?()=>{renderer.shadowMap.needsUpdate=true}:undefined,programsPerFrame:+(paintedParams.get('gateprog')??1)||1,msPerFrame:+(paintedParams.get('gatems')??4)||4,texturesPerFrame:+(paintedParams.get('gatetex')??2)||2,all:gateMode!=='adds'}):null;(window as any).__vlGate=gate;
// (SH1) the programs of two switches made at play time, built ahead: Zip's dithered fade by the lens (fadeZipNear clones his
// materials with alphaHash: five programs, a 2.3 s frame the first time the camera came close) and a fader turned see-through
// (occluders.ts sets transparent: BannerCloth's two programs). varwarm=0: as before
const varWarm=paintedStudy&&paintedParams.get('varwarm')!=='0',fadeWarmed=new WeakSet<T.Object3D>();let fadeWarmAt=0;
function warmZipFade(){if(varWarm&&!zipMats)void warmVariants(renderer,scene,camera,sceneTargetOf(),[zip],()=>true,m=>{const c=m.clone();c.alphaHash=true;return c})}
function warmFades(now:number){if(!varWarm||!faders||now<fadeWarmAt)return;fadeWarmAt=now+1000;const fresh=faders.filter(f=>!f.dither&&!fadeWarmed.has(f.root));if(!fresh.length)return;for(const f of fresh)fadeWarmed.add(f.root);const own=new Set<T.Material>(fresh.flatMap(f=>f.mats as T.Material[]));
  void warmVariants(renderer,scene,camera,sceneTargetOf(),fresh.map(f=>f.root),m=>own.has(m)&&!m.transparent,m=>{const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.transparent=true;c.depthWrite=false;return c})}
warmZipFade();
// (SH1) what is in the scene but not drawn yet (hidden people, LOD levels, late dressing, new casters): built ahead on copies, a few every quarter second. Off by default since 21 Dec 19:30 (it tripled the 27-48 ms frames and gained nothing measured); newwarm=1 turns it on
const newWarm=paintedStudy&&paintedParams.get('newwarm')==='1'?warmNewcomers(renderer,scene,camera,sceneTargetOf,shadowWarmer,12):null;(window as any).__vlNewWarm=newWarm;let newWarmAt=0;
const governor=paintedStudy&&!paintedParams.get('capture')&&paintedParams.get('draw')!=='lazy'?frameGovernor(gfx.targetMs):null;(window as any).__vlBudget=budget;
const adaptRes=paintedStudy&&paintedParams.get('adaptive')!=='0'&&!paintedParams.get('capture')&&paintedParams.get('draw')!=='lazy'?adaptiveResolution(renderer,()=>{renderer.setSize(innerWidth,innerHeight);post?.resize()},gfx.targetMs,gfx.minPixelRatio,resPick(),()=>{if(post)post.render();else renderer.render(scene,camera)}):null;
let benchFrameHook:{before:()=>void,after:()=>void}|null=null;   // the benchmark's GPU timer (bench=cost)
// renderer.info counts the whole frame (task J: each post pass reset it, so High read "1 draw, 0 triangles"): reset once
// here, at the start of the frame's drawing, and every pass (the pool's reflection, the AO's scene passes, the post quads) adds to it
renderer.info.autoReset=false;
(window as any).__vlShadowRedraw=()=>{renderer.shadowMap.needsUpdate=true};   // (task SV1) (AS1-R5) one redraw of the shadows, asked for when a standing thing is made, changed or gone
const oneWalk=paintedParams.get('walk')!=='0';(window as any).__vlWalk=walkStats;
function render(){
  renderer.info.reset();gate?.tick();if(newWarm){const t=performance.now();if(t>=newWarmAt){newWarmAt=t+250;newWarm.step()}}
  // Camera orbit does not change light-space shadows. Refresh when the sole
  // moving caster changes position/heading, including route, restart and reset.
  // Any future animated caster/light must explicitly invalidate this cache.
  if(daylightStudy&&!paintedStudy){
    const p=zip.position;
    if(lastShadowTransform.x!==p.x||lastShadowTransform.y!==p.y||lastShadowTransform.z!==p.z||lastShadowTransform.w!==zip.rotation.y){
      renderer.shadowMap.needsUpdate=true;lastShadowTransform.set(p.x,p.y,p.z,zip.rotation.y);
    }
  }
  camera.updateMatrixWorld();{const f=story?.focus;if(f){CANOPY_FOCUS.value.copy(f);CANOPY_HEAD.value.copy(f)}else{CANOPY_FOCUS.value.set(zip.position.x,zip.position.y+.9,zip.position.z);CANOPY_HEAD.value.set(zip.position.x,zip.position.y+(zipTop||1.7)-.3,zip.position.z)}CANOPY_FOCUS.value.applyMatrix4(camera.matrixWorldInverse);CANOPY_HEAD.value.applyMatrix4(camera.matrixWorldInverse)}
  if(faders){const t=performance.now();sweepFaders(t);warmFades(t);fadeOccluders(faders,camera,zip.position,Math.min(.1,(t-lastFade)/1000),fadeNear(),settleFolk(faders));lastFade=t;}
  // (task MT1) one walk of the world a frame, redoing only what moved, and every pass drawn from it (`walk=0`: three's own walk in every pass)
  zipShadow?.tick();   // (task FG1)
  const passes=()=>{promenade?.beforeRender();hudWorld?.draw();benchFrameHook?.before();if(post)post.render();else renderer.render(scene,camera)};
  if(oneWalk)drawFrame(scene,passes);else passes();benchFrameHook?.after();lookAfterFrame();/* (task TG1) */frames++;adaptRes?.();governor?.();flickLog?.();
}
// diagnostics for "characters flicker after idling" (11 Oct, PC): &flicklog=1 logs every change
// in what could make a figure flicker (resolution steps, the dither fades, shader recompiles,
// hitches) plus a summary every 10 s, to the console (tools/desktop forwards it to play.log)
var flickLog=new URLSearchParams(location.search).get('flicklog')==='1'?(()=>{
  const poseWas=new Map<string,T.Quaternion>();let folkBones:T.Bone[]|null=null;const folkWas:T.Quaternion[]=[];let pr=-1,zf=-1,nf=-1,prog=-1,lastT=performance.now(),sum=performance.now();const dts:number[]=[];
  const out=(...a:unknown[])=>console.log('[flick]',(performance.now()/1000).toFixed(1),...a);
  return()=>{const now=performance.now(),dt=now-lastT;lastT=now;dts.push(dt);
    const r=renderer.getPixelRatio();if(r!==pr){out('ratio',pr,'->',r);pr=r}
    const z=Math.round(zipFade*100);if(z!==zf){if(zf<0||Math.abs(z-zf)>=5||z===100||z===0)out('zipFade',z,'cam-head',camera.position.distanceTo(tmpHead.copy(zip.position).setY(zip.position.y+CAM_HEAD)).toFixed(2));zf=z}
    const f=faders?faders.filter(x=>x.o<.985).length:0;if(f!==nf){out('fading',f,faders?faders.filter(x=>x.o<.985).map(x=>x.root.name||x.root.type).join(','):'');nf=f}
    const pg=(renderer.info.programs??[]).length;if(pg!==prog){out('programs',prog,'->',pg);prog=pg}
    if(dt>60)out('hitch',dt.toFixed(0));
    // a pose that jumps between two frames (the 11 Oct capture: Zip's torso twisted for one frame)
    if(zipRig){let said=false;const zq=zip.getWorldQuaternion(new T.Quaternion());const zw=poseWas.get('_zip');poseWas.set('_zip',zq);const zipTurn=zw?T.MathUtils.radToDeg(zw.angleTo(zq)):0;
      for(const [n,b] of Object.entries(zipRig.bones)){const q=b.quaternion.clone(),p=poseWas.get(n);poseWas.set(n,q);if(!p||said)continue;const a=T.MathUtils.radToDeg(p.angleTo(q));if(a>14){said=true;out('pose',n,'local',a.toFixed(0)+'°','zipTurn',zipTurn.toFixed(1),'rotY',zip.rotation.y.toFixed(3),'dt',dt.toFixed(0),'acts',Object.entries(zipRig.actions).filter(([,x])=>x.isRunning()).map(([k,x])=>k+':'+x.getEffectiveWeight().toFixed(2)+'@'+x.time.toFixed(2)).join(' '))}}
      if(zipTurn>5&&!said)out('zipTurn',zipTurn.toFixed(1),'rotY',zip.rotation.y.toFixed(3),'dt',dt.toFixed(0))}
    // the townsfolk's heads and necks (their rig layers a look on the clips the same way)
    if(!folkBones){folkBones=[];scene.traverse(o=>{const m=o as T.SkinnedMesh;if(m.isSkinnedMesh&&!zipRig?.root.getObjectById(m.id))for(const b of m.skeleton.bones)if(b.name==='Head'||b.name==='Neck')folkBones!.push(b)})}
    folkBones.forEach((b,i)=>{const p=folkWas[i],q=b.quaternion.clone();folkWas[i]=q;if(p&&T.MathUtils.radToDeg(p.angleTo(q))>14)out('folk',b.name,i,T.MathUtils.radToDeg(p.angleTo(q)).toFixed(0)+'°','dt',dt.toFixed(0))});
    if(now-sum>10000){sum=now;folkBones=null;folkWas.length=0;const s=dts.splice(0).sort((a,b)=>a-b);out('sum fps',(1000/s[s.length>>1]).toFixed(0),'p90',s[Math.floor(s.length*.9)].toFixed(1),'ratio',r,'calls',renderer.info.render.calls,'size',renderer.domElement.width+'x'+renderer.domElement.height,'cam',camera.position.toArray().map(v=>v.toFixed(2)).join(','),'zip',zip.position.toArray().map(v=>v.toFixed(2)).join(','))}};
})():null;

// Graphics settings and optional frame readout (painted study only).
let statsEl:HTMLElement|null=null;const statFrames:number[]=[];let statLast=performance.now(),statShown=0;
if(paintedStudy){
  const card=get('menu').querySelector('.menu-card')!;
  const box=document.createElement('div');box.className='gfx';
  const label=document.createElement('p');label.className='gfx-label';label.textContent='Graphics';box.appendChild(label);
  const row=document.createElement('div');row.className='gfx-row';row.setAttribute('role','radiogroup');row.setAttribute('aria-label','Graphics quality');
  const names:[Choice,string][]=[['auto','Auto'],['low','Low'],['medium','Medium'],['high','High']];
  for(const [value,text] of names){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('role','radio');
    b.setAttribute('aria-checked',String(gfx.choice===value));b.className='gfx-option';
    b.addEventListener('click',()=>{if(gfx.choice===value&&value!=='auto')return;if(!title?.active&&story?.keepNow())straightBack.ask();/* (task SV1) */saveChoice(value);const hv=(window as any).__vlVariant,extra=value==='auto'?'&auto=measure':'';if(hv)location.hash=`${hv}&quality=${value}${extra}`;else{const u=new URL(location.href);u.searchParams.set('quality',value);if(extra)u.searchParams.set('auto','measure');location.replace(u.toString())}});row.appendChild(b);
  }
  box.appendChild(row);
  // frame cap and resolution (task P): both kept in this browser; a cap never lowers the look
  {const fine=settingsPanel([{key:'gfx.fps',label:'Frame rate',def:-1,kind:'choice',options:[[-1,'Auto'],[30,'30'],[60,'60'],[0,'Max']]},
    {key:RES_KEY,label:'Resolution',def:resSpan.max,kind:'slider',min:resSpan.min,max:resSpan.max,step:.05,fmt:v=>v.toFixed(2).replace(/0$/,'')+'×',disabled:resSpan.max-resSpan.min<.04?'This screen already shows this tier at its full resolution':undefined}]);
   fine.classList.add('gfx-fine');box.appendChild(fine)}
  // a frame-rate test anyone can run (here and on a phone): reloads into the benchmark at this quality
  {const tb=document.createElement('button');tb.type='button';tb.className='quiet';tb.id='bench-run'/* (task UI1, UI1-R8: small words beside the build's name) */;tb.textContent='Run frame-rate test';tb.addEventListener('click',()=>{const hv=(window as any).__vlVariant,q=gfx.choice;if(hv)location.hash=`${hv}&quality=${q}&bench=1&title=0&story=0`;else{const u=new URL(location.href);for(const [k,v] of [['quality',q],['bench','1'],['title','0'],['story','0']])u.searchParams.set(k,v);location.replace(u.toString())}});box.appendChild(tb)}
  // the card, and on a PC's built-in chip the way to the fast one (kit/gpu-hint.ts, docs/GPU-CHOICE.md), here before any slow play
  {const name=gpuName();const g=document.createElement('p');g.className='gfx-note gfx-gpu';g.textContent=name?GPU_TEXT.card(name):GPU_TEXT.cardUnknown;box.appendChild(g);
   if(gpuClass(name)==='integrated-pc'){const fast=document.createElement('button');fast.type='button';fast.className='gfx-option gpu-fast';fast.innerHTML='<span></span>';fast.firstElementChild!.textContent=GPU_TEXT.useFast;/* (task UI1, UI1-R24: its brackets on the title) */fast.style.cssText='width:100%;margin-top:2px';fast.setAttribute('aria-expanded','false');
     const panel=gpuChoicePanel();panel.hidden=true;fast.addEventListener('click',()=>{panel.hidden=!panel.hidden;fast.setAttribute('aria-expanded',String(!panel.hidden))});box.append(fast,panel)}}
  const note=document.createElement('p');note.className='gfx-note gfx-reload'/* (task UI1) */;note.textContent=gfx.choice==='auto'?`Auto chose ${gfx.tier[0].toUpperCase()+gfx.tier.slice(1)}. Changing graphics reloads.`:'Changing graphics reloads the scene.'/* (UI1-R25, UI1-R27) */;box.appendChild(note);
  const statsLabel=document.createElement('label');const statsBox=document.createElement('input');statsBox.type='checkbox';statsBox.id='frame-stats';
  statsLabel.append(statsBox,' Show frame rate');box.appendChild(statsLabel);
  {const bl=document.createElement('p');bl.className='gfx-note build-id';bl.textContent=`Build ${BUILD}`;const foot=document.createElement('div')/* (task UI1) */;foot.className='gfx-foot';foot.append(box.querySelector('#bench-run')!,bl);box.appendChild(foot);(window as any).__vlBuild=BUILD;}
  card.insertBefore(box,card.querySelector('label'));
  statsEl=document.createElement('div');statsEl.className='frame-stats';statsEl.setAttribute('aria-live','off');worldElement.parentElement!.appendChild(statsEl);
  let on=false;try{on=localStorage.getItem('bellweather.stats')==='1'}catch{}
  if(new URLSearchParams(location.search).get('stats')==='1')on=true;
  statsBox.checked=on;statsEl.hidden=!on;
  statsBox.addEventListener('change',()=>{statsEl!.hidden=!statsBox.checked;try{localStorage.setItem('bellweather.stats',statsBox.checked?'1':'0')}catch{}});
}
// The menu in tabs (Desmic, 11 Oct): Game (continue, back to the title), Play (jump between the
// story's chapters and the experiments: worlds/play-modes.ts), Settings (graphics, sound, motion)
var menu:ReturnType<typeof menuTabs>|null=null;   // (var: pause() may run before this line)
if(paintedStudy){
  const card=get('menu').querySelector('.menu-card') as HTMLElement;
  const toTitle=document.createElement('button');toTitle.id='to-title';toTitle.type='button';toTitle.textContent=story?'Return to title':'Back to the story';
  toTitle.addEventListener('click',()=>{story?.keepNow();/* (task SV1) */goTo({})});get('resume').after(toTitle);
  const game=[get('resume'),toTitle,get('recenter'),get('restart')];
  // Sound and Controls (Desmic, 7 Nov: "why don't we have settings in main menu?"; the title's Settings opens this tab)
  const sound=settingsPanel([{key:'volume.master',label:'Master',def:1,kind:'slider'},{key:'volume.music',label:'Music',def:1,kind:'slider'},{key:'volume.voices',label:'Voices',def:1,kind:'slider'},{key:'volume.effects',label:'Effects',def:1,kind:'slider'}],'Sound');
  const controls=settingsPanel([{key:'look.speed',label:'Look speed',def:1,kind:'slider',min:.4,max:2,step:.1,fmt:v=>v.toFixed(1)+'×'},{key:'look.invert',label:'Invert up/down look',def:0,kind:'switch'}],'Controls');
  card.querySelector('.gfx')?.after(sound,controls);
  /* (task UI1) each switch beside what it belongs to: sound and music under Sound, less motion with the picture */
  {const own=(id:string)=>document.getElementById(id)?.parentElement as HTMLElement|undefined,two=document.createElement('div');two.className='sound-switches';for(const [id,t] of [['sound','Sound'],['music','Music']]/* (UI1-R5: the style adds on or off after it) */){const l=own(id);if(l){l.lastChild!.textContent=' '+t;two.appendChild(l)}}sound.querySelector('.gfx-label')!.after(two);const r=own('reduced');if(r)card.querySelector('.gfx .gfx-foot')?.before(r)}
  const settings=[card.querySelector('.gfx'),sound,controls,...[...card.querySelectorAll(':scope > label')]].filter(Boolean) as Element[];
  // the Journal (task J2): the misfires found, the stars and ranks, the rare words; drawn afresh each time it opens
  const jr=story?.journal;
  /* (task UI1; the supervisor's decision on UI1-D1 and UI1-D2, 23 Dec) in the first level the Play page and the Journal are the old game's: hidden, and kept behind `pages=old` on the address */
  const oldPages=paintedParams.get('level')!=='city'||paintedParams.get('pages')==='old';
  menu=menuTabs(card,{game,settings,groups:oldPages?PLAY_MODES:[],params:paintedParams,extra:jr&&oldPages?[{id:'journal',label:'Journal',content:jr.root,onShow:()=>jr.draw()}]:[]});
  {const back=document.createElement('button');back.id='menu-back';back.type='button';back.textContent='Back';back.addEventListener('click',()=>pause(false));card.appendChild(back);/* (UI1-R7) the title's own monitor: its glass and its header */card.insertAdjacentHTML('afterbegin','<div class="title-scan" aria-hidden="true"></div><div class="title-head" aria-hidden="true"><span>VIBELEARN // SIM-LAB</span><span class="title-rec">● REC</span></div>')}/* (task UI1) shown when the settings are opened from the title */
}
// The ways to the fast card, for the Graphics settings (kit/gpu-hint.ts: which routes this browser gets, the launcher's text)
function gpuChoicePanel():HTMLElement{
  const ua=navigator.userAgent,el=document.createElement('div');el.className='gpu-choice';el.id='gpu-choice';
  let framed=!!(window as any).__vlVariant;try{framed=framed||window.top!==window}catch{framed=true}
  const add=<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,cls?:string)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;el.appendChild(e);return e};
  const routes=gpuRoutes(ua,{framed});
  if(routes.includes('windows-settings')){add('p',GPU_TEXT.intro);const a=add('a',GPU_TEXT.settingsLink,'gpu-settings-link') as HTMLAnchorElement;a.href=WINDOWS_GRAPHICS_SETTINGS;const ol=add('ol');for(const t of GPU_TEXT.settingsSteps(browserName(ua))){const li=document.createElement('li');li.textContent=t;ol.appendChild(li)}}
  if(routes.includes('chrome-flag')){add('p',GPU_TEXT.flagTitle,'gpu-choice-head');add('p',GPU_TEXT.flagSteps);const fb=flagButton();if(fb)el.appendChild(fb)}
  if(routes.includes('launcher')){const u=new URL(location.href);for(const k of ['bench','benchstage','benchsec'])u.searchParams.delete(k);const text=launcherText(u.origin+u.pathname+u.search+u.hash,'Bellweather');
    if(text){add('p',GPU_TEXT.launcherTitle,'gpu-choice-head');add('p',GPU_TEXT.launcherBody);add('pre',text.trimEnd(),'gpu-launcher-text');
      const d=add('button',GPU_TEXT.launcherButton,'gpu-copy gpu-launcher') as HTMLButtonElement;d.type='button';
      d.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download='Bellweather.cmd';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)})}}
  if(routes.includes('mac'))add('p',GPU_TEXT.macSteps);
  if(routes.includes('other'))add('p',GPU_TEXT.otherSteps);
  return el;
}
// One-time hint (kit/gpu-hint.ts): after ~12 s of steady play at a slow median on an integrated PC card
let hintAt=0,hintLast=0,hintDone:boolean|null=null;const hintFrames:number[]=[];
// Chrome's flag for the fast GPU: a page cannot open chrome:// links, so offer to copy it
function flagButton():HTMLButtonElement|null{const u=flagUrl(navigator.userAgent);if(!u)return null;const b=document.createElement('button');b.type='button';b.className='gpu-copy';b.textContent=GPU_TEXT.copyFlag;
  b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(u);b.textContent=GPU_TEXT.copied}catch{b.textContent=u}});return b}
function gpuHintTick(now:number){
  if(hintDone===null){hintDone=!paintedStudy||captureMode||lazyDraw||!!paintedParams.get('bench');try{hintDone=hintDone||localStorage.getItem('bellweather.gpuhint')==='1'}catch{}}
  if(hintDone||title?.active||levelRun()/* (task SV1) no card over the play: the way to the fast card is in Settings */)return;
  if(hintLast&&now-hintLast<3000)hintFrames.push(now-hintLast);hintLast=now;
  if(!hintAt){hintAt=now;return}
  if(now-hintAt<12000||hintFrames.length<12)return;
  const s=hintFrames.splice(0).sort((a,b)=>a-b),med=s[s.length>>1];hintAt=now;
  if(!shouldHint(gpuName(),med,false))return;
  hintDone=true;try{localStorage.setItem('bellweather.gpuhint','1')}catch{}
  const el=document.createElement('div');el.className='gpu-hint';el.setAttribute('role','status');
  el.innerHTML=`<b></b><span></span><button type="button">Got it</button>`;
  (el.children[0] as HTMLElement).textContent=HINT_TITLE;(el.children[1] as HTMLElement).textContent=hintBody(navigator.userAgent);
  el.querySelector('button')!.addEventListener('click',()=>el.remove());
  const fb=flagButton();if(fb)el.insertBefore(fb,el.querySelector('button'));
  worldElement.parentElement!.appendChild(el);
}
function updateStats(now:number){
  if(!statsEl||statsEl.hidden)return;
  statFrames.push(now-statLast);statLast=now;
  if(now-statShown<500)return;statShown=now;
  const sorted=statFrames.splice(0).sort((a,b)=>a-b);if(!sorted.length)return;
  const med=sorted[sorted.length>>1],slow=sorted[Math.floor(sorted.length*.9)];
  statsEl.textContent=`${Math.round(1000/med)} fps · ${med.toFixed(0)} ms (slow ${slow.toFixed(0)}) · ${gfx.tier}${gfx.choice==='auto'?' (auto)':''} · ${Math.round(renderer.getPixelRatio()*100)}% res${gpuLabel()}`;
}
// draw=lazy (tests on a software renderer): the game's clock keeps real time in steps of at most 50 ms, and a frame is
// drawn only when a test asks for one (__arcade.draw; the harness does it before each screenshot). Drawing every frame
// took ~0.8 s on the cloud's software renderer, so the game ran at 1/15 of real time and every question a test asked the
// page waited for a frame (26 Nov: 1.3 s an evaluate, 8.5 s a screenshot); a screenshot tester saw a 0.75 s camera turn
// caught a third of the way round (run 41)
function tick(now:number){raf=0;if(paused||document.hidden)return;
  if(testHold){last=now;schedule();return}   // a test holds the clock while its tester reads a still (see __arcade.hold)
  if(lazyDraw){let rest=Math.min(.5,Math.max(0,(now-last)/1000));last=now;while(rest>1e-4){const d=Math.min(.05,rest);rest-=d;step(hitStop.take(d))}scene.updateMatrixWorld();camera.updateMatrixWorld();/* (a frame drawn would have done it: picks and screen positions read world matrices) */if(drawWanted){drawWanted=false;render()}schedule();return}
  if(!capGate(now,capNow)){schedule();return}   // (a frame the cap leaves out: no step, no draw)
  const dt=hitStop.take(Math.min(.05,Math.max(0,(now-last)/1000)));/* a hit-stop holds the game's clock (kit/hitstop.ts) */last=now;step(dt);render();updateStats(now);gpuHintTick(now);schedule()}
function step(dt:number){elapsed+=dt;if(dt>0)move(dt);else moveAmount=0;const zipSpeed=dt>0?moveAmount/dt:0;
  if(zipRig){if(waveBackAt>0&&elapsed>=waveBackAt){waveBackAt=-1;if(zipSpeed<.4)zipRig.wave()}if(greetUntil>0&&elapsed>greetUntil){greetUntil=-1;zipRig.lookAt(null)}}
  zipV3?.v3.mouth((window as any).__vlVoice?.mouth('Zip')??null);
  zipRig?.update(dt,zipSpeed,reduced);if(!townHidden)lifeTick?.(dt,reduced,{pos:zip.position,speed:zipSpeed});if(!townHidden)court?.tick(dt,reduced,{pos:zip.position,speed:zipSpeed},!!(story?.shot??utterLab?.shot)||!!dragging||!!guide?.cardOpen||!!title?.active);tickWardenScene(dt);story?.tick(dt);/* (task MV3) */lifeTick?.late();utterLab?.tick(dt);dream?.tick(story?.runScene?.hold?0:dt);if(crossing?.tick(dt,!!ridePos))updateLocation();guide?.tick(dt,zipSpeed,elapsed);hudWorld?.tick(dt,zipSpeed);
  if(scape){const bs=story?FIRST_WORDS_BEAT_SOUND[story.beat]:null;scape.setMood(title?.active||story?.inCutscene?null:story?bs?.mood??null:'town');scape.setPlace(title?.active?null:bs?.place??'town');scape.tick(dt)}
  if(!reduced){if(!townHidden)promenade?.tick(dt);if(paintedStudy)tickLandmarks(dt);}tickTrail(dt);tickWay(dt);tickSayings();cameraUpdate(dt);tickMood();tickDream(dt,zipSpeed);if(!reduced)WIND.value+=dt;courtKit?.tick(dt);city?.tick(dt);courtGarden?.tick(reduced?0:dt,{heightPx:renderer.domElement.height,fovDeg:camera.fov})}

let greetUntil=-1,waveBackAt=-1;
const captureMode=new URLSearchParams(location.search).get('capture')==='1';
// (task P1-H1) a test's simulated seconds tick the townsfolk too (their greetings): `simlife=1`, for the moment frames (tools/hudmoments.mjs); off, as before
const simLife=new URLSearchParams(location.search).get('simlife')==='1';
const lazyDraw=new URLSearchParams(location.search).get('draw')==='lazy';let drawWanted=true;
let testHold=false;
// The frame cap (Settings > Graphics, kit/frame-cap.ts): Auto caps at 60 on a phone whose screen runs faster, else none.
// It only leaves frames out, never the look; the adaptive resolution and the detail governor aim no quicker than the cap,
// so capped frames are not read as slow ones. Off for the benchmark and the test modes (they measure or step frames).
const capGate=frameGate(),capOff=!!paintedParams.get('bench')||captureMode||lazyDraw;let capNow=0;
capChanged=()=>{capNow=capOff?0:capFps(capFromNumber(setting('gfx.fps',-1)),isPhoneLike(),screenHz);const aim=capNow?Math.max(gfx.targetMs,1000/capNow*1.05):gfx.targetMs;adaptRes?.aim(aim);governor?.aim(aim);(window as any).__vlCap={fps:capNow,screenHz}};
onSetting('gfx.fps',-1,()=>capChanged());
onSetting(RES_KEY,resSpan.max,v=>{if(adaptRes){adaptRes.setMax(resPick(v));if(paused&&!document.hidden)render()}});
(window as any).__vlRes=()=>({ratio:renderer.getPixelRatio(),pick:resPick(),span:resSpan,adaptive:!!adaptRes});   // (probes: the resolution now and the player's ceiling)
function schedule(){if(captureMode)return;if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(tick)}

function pause(v:boolean){paused=v;holdSound(v);/* (task FS1, CR3c-07) */appHost.classList.toggle('is-paused',v);if(v&&story){story.suspendVoice();const pn=story.placeName??'',bs=document.querySelector('.brand span'),h=get('menu').querySelector('h1');if(bs)bs.textContent=pn;if(h)h.textContent=pn||'Bellweather'}keys.clear();held.clear();guideTargetT=null;get('controls').inert=v;get('menu').hidden=!v;/* (task UI1) opened from the title it is a page of the lab's screen, the settings alone, and closing it gives the title its lit row back */const onTitle=!!(title??titleFirst?.title)?.active/* (UI1-R12) */;{const sb=document.getElementById('sound') as HTMLInputElement|null;if(sb)sb.checked=!sfx.muted/* (the title has a sound row of its own) */}get('menu').classList.toggle('from-title',v&&onTitle);if(v&&onTitle)get('menu').querySelector('h1')!.textContent='Settings';if(!v&&onTitle)document.querySelector<HTMLElement>('.title-menu [data-act=graphics]')?.focus({preventScroll:true});get('pause').textContent=v?'▶':'Ⅱ';if(v){menu?.show(onTitle?'settings':'game')/* (task UI1, UI1-R1) */;/* (task SW1) the card in the game's own hand: its buttons on the speech lines' paint (hud-world.ts) */void import('./hud-world').then(m=>m.paintPauseCard(get('menu')));/* (task GL1, Astra's AV3 pause.jpg) the old game's count of stray sparks of Zip's voice is no longer shown: this game has none, and the line was clipped at the card's foot on a phone */if(raf)cancelAnimationFrame(raf);raf=0;get(onTitle?'menu-back':'resume').focus()/* (task UI1) */}else{last=performance.now();schedule()}}

{const mark=get('pause');let till=0;const set=()=>{const v=appHost.classList.contains('cutscene')&&performance.now()>till?'hidden':'';if(mark.style.visibility!==v)mark.style.visibility=v};new MutationObserver(set).observe(appHost,{attributes:true,attributeFilter:['class']});window.addEventListener('pointerdown',()=>{if(!appHost.classList.contains('cutscene'))return;till=performance.now()+2500;set();setTimeout(set,2550)},true)}/* (task SB1, W10) the pause mark is not drawn over a letterboxed shot; a touch brings it back for 2.5 s (Escape pauses as ever) */
get('pause').addEventListener('click',()=>pause(!paused));get('resume').addEventListener('click',()=>pause(false));get('restart').addEventListener('click',()=>{if(crossing){location.reload();return}story?.interrupt();const spot=story?.safeSpot();if(spot==='stay'){pause(false);return}if(spot){zip.position.set(spot[0],(standingY0+groundLift),spot[1]);walkTarget=null;zip.rotation.y=spot[2];yaw=spot[2];pitch=arrivalPitch;zoom=startZoom();pause(false);updateLocation();cameraUpdate(1);render();announce(levelRun()?'Back to safe ground.':'Returned to the landing.')/* (task SV1) */;return}zip.position.copy(arrival).setY((standingY0+groundLift));zip.rotation.y=0;camTurn.menu+=Math.abs(((0-yaw+Math.PI*3)%(Math.PI*2))-Math.PI);yaw=0;pitch=arrivalPitch;zoom=startZoom();pause(false);updateLocation();cameraUpdate(1);render();announce(facadeStudy?'Returned to the conservatory entrance.':'Returned to the garden arcade.')});get('recenter').addEventListener('click',()=>{camTurn.menu+=Math.abs(((0-yaw+Math.PI*3)%(Math.PI*2))-Math.PI);yaw=0;pitch=arrivalPitch;zoom=startZoom();cameraUpdate(1);if(!document.hidden)render()});get('reduced').addEventListener('change',e=>{reduced=(e.target as HTMLInputElement).checked})
// the phone's own reduce-motion setting is the default; the checkbox in the pause menu overrides it
;{const mq=matchMedia?.('(prefers-reduced-motion: reduce)');if(mq?.matches){reduced=true;(get('reduced') as HTMLInputElement).checked=true}};get('route').addEventListener('click',()=>{if(paused)return;guideTargetT=nearestRoute(zip.position).t>.87?0:.96;announce(facadeStudy?(guideTargetT===0?'Walking back to the entrance.':'Walking to the inner courtyard.'):(guideTargetT===0?'Walking back to the arcade.':'Walking to the overlook pavilion.'))});

// Play-test shortcuts: Ctrl+Shift+1..5 restart at a story beat (hash survives the claude.ai frame).
window.addEventListener('keydown',e=>{if(e.ctrlKey&&e.shiftKey&&/^Digit[1-5]$/.test(e.code)){const b=['attack','spark','skiff','isle','land'][+e.code.slice(5)-1];const keep=location.hash.slice(1).split('&').filter(p=>p&&!p.startsWith('beat='));location.hash=[...(keep.length?keep:['painted']),'beat='+b].join('&');if(!('__vlSearch' in window))location.search='?'+new URLSearchParams({...Object.fromEntries(new URLSearchParams(location.search)),beat:b});e.preventDefault()}});
window.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();/* (task FS1, CR3c-01) in the lab's black and the film the pause card cannot be seen: the game stopped behind it and the film never came */if(appHost.classList.contains('vl-film')||appHost.classList.contains('vl-lab')||(title?.active&&title.starting&&!paused)/* (task UI1, UI1-R1: the monitor is going out) */||get('loading').dataset.held/* (task UI1: no picture to go back to) */)return;if(!drawn)return;/* (task UI1, UI1-R12, UI1-R23) the city is still being built: nothing to pause; on the title title-first.ts answers */pause(!paused);return}if(paused)return;const focused=document.activeElement as HTMLElement|null;if(focused?.matches('input'))return;if(focused?.matches('button')&&['Space','Enter'].includes(e.code))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);guideTargetT=null}if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.add('Shift');if(e.code==='KeyE'&&!e.repeat&&guide?.actNow())e.preventDefault()});window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='ShiftLeft'||e.code==='ShiftRight')keys.delete('Shift')});window.addEventListener('blur',()=>{keys.clear();held.clear();guideTargetT=null});document.addEventListener('visibilitychange',()=>{keys.clear();held.clear();guideTargetT=null;if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else{last=performance.now();schedule()}});

renderer.domElement.addEventListener('pointerdown',e=>{if(paused)return;dragging={id:e.pointerId,x:e.clientX,y:e.clientY};flightDrag=0;renderer.domElement.setPointerCapture(e.pointerId)});/* a look drag that starts on a button riding the world (the one-button offer, its brackets) still looks: run 34's courtyard
   drags began on "Absorb …" over the words and were cancelled (the button acts only on a tap: guide.ts) */window.addEventListener('pointerdown',e=>{if(paused||e.pointerType==='mouse'||dragging)return;if((e.target as Element|null)?.closest?.('.context-act,.target-brackets'))dragging={id:e.pointerId,x:e.clientX,y:e.clientY}},true);window.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==dragging.id)return;lastDragT=elapsed;/* (task P1-G) riding, a drag across the view banks the craft, as the stick does */if(ridePos){flightDrag+=e.clientX-dragging.x;dragging.x=e.clientX;dragging.y=e.clientY;return}yaw-=(e.clientX-dragging.x)*.004*lookK;pitch=T.MathUtils.clamp(pitch+(e.clientY-dragging.y)*.0035*lookK*lookY,-.13,.6);dragging.x=e.clientX;dragging.y=e.clientY;get('hint').style.opacity='0'});const stopDrag=(e:PointerEvent)=>{if(dragging&&e.pointerId===dragging.id)dragging=null};/* in the capture phase (blind runs 35-37, "'Turn toward the goal' barely did anything"): the one-button offer stops its
   pointerup from bubbling, so a tap on it left a look drag running until the next touch on the world, and a drag in progress cancels
   the goal arrow's turn: every turn after a tap on "Absorb"/"Call Mira" did nothing (tools/wayprobe T, 0 of 18 centred) */window.addEventListener('pointerup',stopDrag,true);window.addEventListener('pointercancel',stopDrag,true);renderer.domElement.addEventListener('wheel',e=>{if(paused)return;e.preventDefault();zoom=T.MathUtils.clamp(zoom+e.deltaY*.006,zipRig&&!ZIP_OLD?2.4:3.7,10.5)},{passive:false});for(const b of document.querySelectorAll<HTMLButtonElement>('[data-dir]')){const dir=b.dataset.dir!;b.addEventListener('pointerdown',e=>{if(paused)return;b.setPointerCapture(e.pointerId);held.add(dir);guideTargetT=null});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held.delete(dir))}

window.addEventListener('resize',()=>{renderer.setPixelRatio(adaptRes?adaptRes.ratio():Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);post?.resize();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();applyLens();cameraUpdate(1);if(paused&&!document.hidden)render()});

// Diagnostics for performance profiling (scene graph access only).
import('./city/zip-notices').then(({buildZipNotices})=>import('./zp1-tells').then(({on})=>{if(dream&&zipRig&&zipV3&&paintedParams.get('zp1')!=='0')buildZipNotices({on,scene,camera,rig:zipRig,body:zipV3.v3,zip:()=>zip.position,zipYaw:()=>zip.rotation.y,typed:()=>dream!.line.isOpen?dream!.line.text.trim().length:-1,lone:()=>/^[wasd]$/i.test(dream!.line.text.trim()),ring:()=>!!(window as any).__vlPlay?.inward?.open,listening:()=>!!(dream as any).listening,busy:()=>['scene','end'].includes((window as any).__vlRun?.phase)||!!(window as any).__vlFilm?.playing||!!title?.active||(court?.k??0)>.0005})}));/* (task ZP1) */(window as any).__vlGuide=guide;(window as any).__vlDebug={get steer(){return {path:steerPath,t:steerT,hold:+steerHold.toFixed(2)}},get camState(){return {clamped:viewClamped,/* (K5) the walk's bearing: what the push's "forward" means in the world */bearing:+facadeMoveYaw.toFixed(3),dist:+camDist.toFixed(2),over:+camOver.toFixed(2),zoom,pitch:+pitch.toFixed(2),yaw:+yaw.toFixed(2),slip:+roomSlip.toFixed(2),side:+camSlide.toFixed(2),sideWant:slideWant,bar:[barSide,...barN],/* (task JB1, LOOK-1) */shoulder:+shoulder.k.toFixed(2),duck:+camDuck.toFixed(2),rise:+camRise.toFixed(2)}},/** the lens is behind a surface, seen from Zip's head: how far along the surface is (null: clear) */lensBehind(){/* from where the camera's own line starts: risen over a low hedge or planter (camOver), the lens looks down over it on purpose */camOrigin.copy(zip.position).y+=CAM_HEAD+camOver;cameraDelta.subVectors(camera.position,camOrigin);const L=cameraDelta.length(),h=firstCameraHit(camOrigin,cameraDelta,.05) as any;if(!h||h.distance>=L-.08)return null;/* a hit on the voxel grid alone (no surface) within its one-cell margin is the margin, not the wall: the lens is behind the wall only once it is past where the surface can be */if(!h.object&&h.distance>L-.3){const g=cameraGrid;cameraGrid=null;const m=firstCameraHit(camOrigin,cameraDelta,.05);cameraGrid=g;if(!m||m.distance>=L-.08)return null}return +h.distance.toFixed(2)},camHit:(a?:number)=>{const y=a??yaw;camOrigin.copy(zip.position).y+=CAM_HEAD;cameraDelta.set(Math.sin(y)*Math.cos(pitch)*zoom,CAM_BASE+Math.sin(pitch)*zoom-CAM_HEAD,Math.cos(y)*Math.cos(pitch)*zoom);const h=firstCameraHit(camOrigin,cameraDelta,.15) as any;return h?{d:+h.distance.toFixed(2),name:(()=>{const o=h.object;if(!o)return "?";const b=new T.Box3().setFromObject(o),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const chain=[];for(let q=o;q&&chain.length<4;q=q.parent)chain.push(q.name||q.type);return chain.join("<")+" size "+[sz.x,sz.y,sz.z].map(v=>v.toFixed(2)).join("x")+" at "+[c.x,c.y,c.z].map(v=>v.toFixed(1)).join(",")})()}:null},get faders(){return faders},/** (K4, probes) step the camera fades as the frame loop does at 60 Hz for `sec` (lazy drawing runs them only on a draw) */fadeStep(sec:number){camera.updateMatrixWorld();sweepFaders(performance.now());if(faders)for(let t=0;t<sec-1e-6;t+=1/60)fadeOccluders(faders,camera,zip.position,1/60,fadeNear())},/** three itself, for probes that measure in the page (tools/framing.mjs) */get THREE(){return T},/** what posts and trunks clear by dithering (probes model it): the lines to his chest and head */sightModel:'chest+head',/** the K2 slide's view of things now: Zip's cover from the lens slid by each step (NaN: a wall), and what it watches */framingState(){const pivot=zip.position.clone();pivot.y+=CAM_HEAD;const base=camera.position.clone().sub(slideV),right=new T.Vector3(camDir.z,0,-camDir.x).normalize();const at:Record<string,number>={};for(const s of [-1.2,-.9,-.6,-.3,0,.3,.6,.9,1.2])at[s]=+coverFrom(base.clone().addScaledVector(right,s),base,pivot,right).toFixed(2);return {slender:slender.length,people:people.length,slide:camSlide,want:slideWant,camDist,camOver,cover:at}},/** how far a shot's camera line from a to b is clear (as story shots measure it) */clear:(a:number[],b:number[])=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),h=firstCameraHit(A,d,.15,true);return +(h?h.distance:d.length()).toFixed(2)},scene,renderer,camera,sun,walkable,tryPush,solidsNear:(facade as any).solidsNear,get zipRig(){return zipRig},
  // for tests: what squeezes the follow camera (how far it sits, and what stands between Zip and where it wants to be)
  /** (K3) how the camera classes the world: raycast solids by kind, the pieces that thin out, the grid's classes at a height */
  camClasses(y=2.2,x0=-9,x1=9,z0=-12,z1=8,step=.4){const kinds:Record<string,number>={};for(const q of cameraQueryBounds){const k=String(q.kind);kinds[k]=(kinds[k]??0)+1}
    const name=(o:T.Object3D)=>{const p:string[]=[];for(let q:T.Object3D|null=o;q&&p.length<3;q=q.parent)if(q.name)p.push(q.name);return p.join('<')||o.type};
    const box=(o:T.Object3D)=>{const b=new T.Box3().setFromObject(o);return [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>+v.toFixed(2))};
    const rows:string[]=[];if(cameraGrid)for(let z=z0;z<=z1;z+=step){let r='';for(let x=x0;x<=x1;x+=step)r+=' .o#'[cameraGrid.classAt(new T.Vector3(x,y,z))];rows.push(r)}
    return {lookOver,kinds,over:cameraQueryBounds.filter(q=>q.kind===OVER).map(q=>name(q.object)+' '+box(q.object).join(',')),low:cameraQueryBounds.filter(q=>q.kind===LOW).length,thin:(cameraGrid?.thin??[]).map(m=>name(m)+' '+box(m).join(',')),held:cameraGrid?.held.size??0,rows}},
  /** (K3) the follow camera's own rays now: the three to the lens (hit distances, grid and raycast apart), the overhead
   *  hit, and the grid's classes every 0.2 m along the centre line (for probes; changes nothing) */
  camRay(){const pivot=zip.position.clone();pivot.y+=CAM_HEAD;const a=yaw+roomSlip,t=zip.position.clone().add(new T.Vector3(Math.sin(a)*Math.cos(pitch)*zoom,CAM_BASE+Math.sin(pitch)*zoom,Math.cos(a)*Math.cos(pitch)*zoom));const d=t.clone().sub(pivot),L=d.length(),u=d.clone().normalize(),side=new T.Vector3(u.z,0,-u.x).normalize().multiplyScalar(.3);
    const rays=[-1,0,1].map(o=>{const or=pivot.clone().addScaledVector(side,o),h=firstCameraHit(or,d,.15),g=cameraGrid?cameraGrid.hit(or,u,L):null;return {o,hit:h?+h.distance.toFixed(2):null,grid:g!==null&&g<1e9?+g.toFixed(2):null}});
    let cls='';if(cameraGrid)for(let s=0;s<=L;s+=.2)cls+=' .o#'[cameraGrid.classAt(pivot.clone().addScaledVector(u,s))];const ov=firstOverHit(pivot,d);
    return {L:+L.toFixed(2),lensY:+t.y.toFixed(2),rays,over:ov?{d:+ov.d.toFixed(2),bottom:+ov.bottom.toFixed(2)}:null,cls,duck:+camDuck.toFixed(2),rise:+camRise.toFixed(2),dist:+camDist.toFixed(2),person:+camPerson.toFixed(2),cam:camera.position.toArray().map(v=>+v.toFixed(2))}},
  camSqueeze(){const pivot=zip.position.clone().add(new T.Vector3(0,CAM_HEAD,0)),hits:string[]=[];ray.set(pivot,camDir);ray.far=zoom;for(const h of ray.intersectObjects(cameraSolids,true).slice(0,4)){let o:T.Object3D|null=h.object;const path:string[]=[];while(o&&path.length<4){if(o.name)path.push(o.name);o=o.parent}hits.push(`${h.distance.toFixed(2)} ${path.join('<')||h.object.type}`)}const g=cameraGrid?.hit(pivot,camDir,zoom);return {camDist:+camDist.toFixed(2),zoom:+zoom.toFixed(2),hits,grid:g&&g<zoom?+g.toFixed(2):null}}};
Object.defineProperty(window,'__arcade',{value:{
  snapshot:()=>({elapsed:+elapsed.toFixed(2),zipYaw:+zip.rotation.y.toFixed(3),view:{yaw:+yaw.toFixed(3),pitch:+pitch.toFixed(3),zoom:+zoom.toFixed(2)},zipFade:+zipFade.toFixed(2),study:facadeStudy?'facade':'arcade',standingY:standingY0+groundLift,contactY:contactY0+groundLift,position:zip.position.toArray(),routeT:nearestRoute(zip.position).t,paused,guided:guideTargetT!==null,guideTargetT,reduced,frames,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,cameraSolids:cameraSolids.length,camera:camera.position.toArray(),cameraMetrics:{...cameraMetrics},camTurn:{...camTurn},camGuard,camThin/* (task CM2) */,shot:!!(story?.shot??utterLab?.shot),place:positionText}),
  /** (task LN1, CR2-03) the player's own heading alone */ viewYaw:()=>yaw,
  /** (task CM2, TS4-R14) somebody at (x, z) is about to speak: if they stand outside the picture the view comes round him in one move until he and they are both in it. False: they were in it already, or the lens is not the player's */
  seeSpeaker:(x:number,z:number)=>{if(dragging||camOverride||SIGHT_SHOT.value||handOver.active)return false;const d0=Math.atan2(zip.position.x-x,zip.position.z-z)-yaw-roomSlip,d=Math.atan2(Math.sin(d0),Math.cos(d0));if(Math.abs(d)<.6)return false;yaw+=roomSlip+d-Math.sign(d)*.35;roomSlip=roomWant=0;facadeMoveYaw=yaw;handOver.start(HAND.out.secs,0,undefined,HAND.out.rate);followSnap=true;return true},
  invalidateCameraGeometry,
  // read-only probe for automated checks: is this spot walkable for Zip?
  walkable:(x:number,z:number)=>walkable(new T.Vector3(x,(standingY0+groundLift),z)),
  // Fast-forward for automated play-testers: run the game's own update in fixed
  // 50 ms steps without drawing, holding the given keys (or walking to a point).
  // hold the game's clock (a screenshot tester reading a still: run 44 flew the whole flight in two looks, 6-7 s apart,
  // and could not steer; a person sees the screen all the time). The page's own timers still run.
  hold:(on:boolean)=>{testHold=!!on;return testHold},
  // draw a frame now (draw=lazy draws only when asked; the harness asks before each screenshot)
  // (and let what fades near the lens finish fading first: the fade moves 80% a frame at most, so one drawn frame left a
  // tree crown at the lens a fifth there, the "purple mush" run 44's tester saw; a player's screen gets there in 0.3 s)
  draw:()=>{camera.updateMatrixWorld();sweepFaders(performance.now());if(faders)for(let i=0;i<5;i++)fadeOccluders(faders,camera,zip.position,.1,fadeNear());render();return frames},
  simulate:(seconds:number,input:{keys?:string[],walkTo?:[number,number]}={})=>{
    if(paused)return {paused:true};
    for(const k of input.keys??[])keys.add(k);
    if(input.walkTo){walkPath=[];walkTarget=new T.Vector3(input.walkTo[0],.13,input.walkTo[1]);walkStuck=0;walkDetour=0;walkDetourT=0}
    const n=Math.max(1,Math.round(seconds/.05));
    for(let i=0;i<n&&!paused;i++){const dt=hitStop.take(.05);elapsed+=dt;if(dt>0)move(dt);else moveAmount=0;const sp=dt>0?moveAmount/dt:0;zipRig?.update(dt,sp,reduced);if(simLife&&!townHidden)lifeTick?.(dt,reduced,{pos:zip.position,speed:sp});if(!townHidden)court?.tick(dt,reduced,{pos:zip.position,speed:sp},!!(story?.shot??utterLab?.shot)||!!guide?.cardOpen||!!title?.active);tickWardenScene(dt);story?.tick(dt);/* (task MV3) */lifeTick?.late();utterLab?.tick(dt);dream?.tick(story?.runScene?.hold?0:dt);if(crossing?.tick(dt,!!ridePos))updateLocation();guide?.tick(dt,sp,elapsed);hudWorld?.tick(dt,sp);tickTrail(dt);tickWay(dt);tickSayings();courtGarden?.tick(dt,{heightPx:renderer.domElement.height,fovDeg:camera.fov});cameraUpdate(dt)}
    for(const k of input.keys??[])keys.delete(k);
    if(input.walkTo){walkTarget=null;walkMark.visible=false}
    tickMood();tickDream(.05,0);   /* (task H: the sky, its moods, the cloud sea and the dream layer follow in captures too) */
    if(!lazyDraw)render();else{scene.updateMatrixWorld();camera.updateMatrixWorld()}return {position:zip.position.toArray()};
  },
  // Deterministic capture pose for the fixed judgment views (V1-V4).
  pose:(x:number,z:number,poseYaw:number,posePitch:number,poseZoom:number,faceYaw?:number)=>{
    walkTarget=null;walkPath=[];walkMark.visible=false;   // (task P1-V2: placed is placed; a walk a tap started before, e.g. the test's wake-up tap landing on the ground, must not carry Zip off afterwards: the [obeyed] flake at 844x390)
    zip.position.set(x,(standingY0+groundLift),z);if(faceYaw!==undefined)zip.rotation.y=faceYaw;
    yaw=poseYaw;pitch=posePitch;zoom=poseZoom;facadeMoveYaw=poseYaw;roomSlip=0;roomWant=0;roomT=0;contact.position.set(x,(contactY0+groundLift),z);
    for(let i=0;i<30;i++)cameraUpdate(1);updateLocation();render();
    return {camera:camera.position.toArray()};
  },
  // what is under a screen point (tests and tuning): name, material colour and where it is
  // look-dev: hold the camera at p looking at t (pass null to give it back)
  frame:(p:number[]|null,t?:number[])=>{camOverride=p&&t?{p:new T.Vector3(...p),t:new T.Vector3(...t)}:null;cameraUpdate(0);render();return true},
  pick:(nx:number,ny:number)=>{const rc=rayAll(new T.Raycaster());rc.setFromCamera(new T.Vector2(nx,ny),camera);const h=rc.intersectObjects(scene.children,true).find(h=>{const m=h.object as T.Mesh;if(!m.isMesh)return false;for(let q:T.Object3D|null=m;q;q=q.parent)if(!q.visible)return false;const mt=m.material as any;return !Array.isArray(mt)&&mt.visible!==false&&!mt.isShaderMaterial});if(!h)return null;let q:T.Object3D|null=h.object;const path:string[]=[];while(q){if(q.name)path.push(q.name);q=q.parent}const mt=(h.object as T.Mesh).material as any;return {path:path.slice(0,3),geo:(h.object as T.Mesh).geometry.type,color:mt.color?.getHexString?.(),point:h.point.toArray().map(v=>+v.toFixed(2)),dist:+h.distance.toFixed(2)}},
  // Camera check for tests: is Zip hidden, or is the lens inside something? (names say what)
  viewProbe:()=>{
    const rc=rayAll(new T.Raycaster());rc.camera=camera;   // sprites in the scene need it to be raycast (replay of run 33 crashed without it)
    const out:{blocked:string|null,near:number,names:string[],dist?:number,zipOnScreen?:boolean}={blocked:null,near:0,names:[]};
    const isZip=(o:T.Object3D|null)=>{for(let q=o;q;q=q.parent)if(q===zip)return true;return false};
    const solid=(h:T.Intersection)=>{const m=h.object as T.Mesh;if(!m.isMesh||isZip(m))return false;for(let q:T.Object3D|null=m;q;q=q.parent)if(!q.visible)return false;const mat=m.material as T.Material&{opacity?:number};if(Array.isArray(mat))return true;if(mat.visible===false||(mat as any).isShaderMaterial||/vl-sight/.test(mat.customProgramCacheKey?.()??''))return false;if(mat.transparent&&(mat.opacity??1)<.5)return false;if((mat as any).blending===T.AdditiveBlending)return false;return true};
    const label=(o:T.Object3D)=>{let q:T.Object3D|null=o;const path:string[]=[];while(q&&path.length<3){if(q.name)path.push(q.name);q=q.parent}const m=o as T.Mesh,mt=m.material as any;return (path.join('<')||'?')+':'+(m.geometry?.type??'')+':'+((m as any).isInstancedMesh?'inst':'')+':'+(mt?.type??'')+':'+(mt?.color?.getHexString?.()??'')+':'+(mt?.customProgramCacheKey?.()??'').slice(-24)};
    const chest=zip.position.clone().setY(zip.position.y+.9),d=chest.clone().sub(camera.position),len=d.length();
    rc.set(camera.position,d.normalize());rc.far=len-.35;
    const first=rc.intersectObjects(scene.children,true).find(solid);if(first)out.blocked=label(first.object);
    let n=0,hit=0;const names=new Set<string>();
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){n++;rc.setFromCamera(new T.Vector2(-.8+i*.4,-.85+j*.28),camera);rc.far=1.1;const h=rc.intersectObjects(scene.children,true).find(solid);if(h){hit++;names.add(label(h.object))}}
    out.near=hit/n;out.names=[...names];(out as any).dist=+camera.position.distanceTo(chest).toFixed(2);{const pv=zip.position.clone().add(new T.Vector3(0,CAM_HEAD,0)),tg=zip.position.clone().add(new T.Vector3(Math.sin(yaw+roomSlip)*Math.cos(pitch)*zoom,CAM_BASE+Math.sin(pitch)*zoom,Math.cos(yaw+roomSlip)*Math.cos(pitch)*zoom)),h=firstCameraHit(pv,tg.sub(pv),.15) as any;(out as any).camHit=h?(h.object?label(h.object):'grid')+'@'+(+h.distance).toFixed(2):null;(out as any).zoom=zoom;}(out as any).zipOnScreen=(()=>{const v=chest.clone().project(camera);return Math.abs(v.x)<.95&&v.y>-.98&&v.y<.9&&v.z<1})();return out;
  },
  // Can the camera see this thing (by name)? Rays from the lens to 12 points over its bounding box: the first solid thing
  // hit must be it (task L: Mira hidden behind Zip as she was taken, runs 40-41). by: what covered the points that weren't
  seen:(name:string)=>{
    const o=scene.getObjectByName(name);if(!o||!o.visible)return null;const box=new T.Box3().setFromObject(o),c=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3());
    const rc=rayAll(new T.Raycaster());rc.camera=camera;const isIn=(q:T.Object3D|null)=>{for(;q;q=q.parent)if(q===o)return true;return false};
    const solid=(h:T.Intersection)=>{const m=h.object as T.Mesh;if(!m.isMesh)return false;for(let q:T.Object3D|null=m;q;q=q.parent)if(!q.visible)return false;const mat=m.material as T.Material&{opacity?:number};if(Array.isArray(mat))return true;if(mat.visible===false||(mat as any).isShaderMaterial)return false;if(mat.transparent&&(mat.opacity??1)<.5)return false;if((mat as any).blending===T.AdditiveBlending)return false;return true};
    let on=0,seen=0;const by:Record<string,number>={};let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){const p=new T.Vector3(c.x+(i-1)*sz.x*.25,box.min.y+sz.y*(.15+j*.23),c.z+(i-1)*sz.z*.25),s=p.clone().project(camera);
      if(s.z>1||Math.abs(s.x)>1||Math.abs(s.y)>1)continue;on++;const X=(s.x+1)/2*innerWidth,Y=(1-s.y)/2*innerHeight;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);
      const dir=p.clone().sub(camera.position),L=dir.length();rc.set(camera.position,dir.normalize());rc.far=L+.3;const f=rc.intersectObjects(scene.children,true).find(solid);
      if(f&&isIn(f.object))seen++;else if(f){const path:string[]=[];for(let q:T.Object3D|null=f.object;q&&path.length<2;q=q.parent)if(q.name)path.push(q.name);const k=path.join('<')||f.object.type;by[k]=(by[k]??0)+1}}
    return {onScreen:on,seen,of:12,by,box:on?[x0,y0,x1,y1].map(Math.round):null};
  },
  // Hidden deterministic probe for collision/camera regression checks only.
  probeCamera:(x:number,z:number,probeYaw:number,probePitch:number,probeZoom:number)=>{
    const oldPosition=zip.position.clone(),oldCamera=camera.position.clone(),oldRotation=camera.quaternion.clone();
    const oldYaw=yaw,oldPitch=pitch,oldZoom=zoom,oldMoveYaw=facadeMoveYaw;
    zip.position.set(x,(standingY0+groundLift),z);yaw=probeYaw;pitch=probePitch;zoom=probeZoom;
    cameraUpdate(1);
    const result={position:zip.position.toArray(),camera:camera.position.toArray(),moveYaw:facadeMoveYaw};
    zip.position.copy(oldPosition);camera.position.copy(oldCamera);camera.quaternion.copy(oldRotation);
    yaw=oldYaw;pitch=oldPitch;zoom=oldZoom;facadeMoveYaw=oldMoveYaw;
    return result;
  }
}});
// (task DX1) why he cannot move, asked of the game when wanted; and the flight recorder (does nothing without ?trace=1)
(window as any).__vlDebug.held=buildHeld({scene,zip:()=>zip.position,walkable:(x,z)=>walkable(new T.Vector3(x,(standingY0+groundLift),z)),solidsNear:facade.solidsNear,push:()=>pushOn?[pushX,pushZ]:null,lastPush:()=>pushX||pushZ?[pushX,pushZ]:null,paused:()=>paused,testHold:()=>testHold,looping:()=>captureMode?'capture=1 stops the game\'s loop: only a test\'s simulate() moves it':!raf&&!paused?'no frame is scheduled':null,hitStop:()=>hitStop.holding,ride:()=>!!ridePos,camHeld:()=>!!camOverride,dragging:()=>!!dragging,story:()=>story,guide:()=>guide,title:()=>!!title?.active,closeIn:()=>ciSaved});
wireTrace({renderer,scene,camera,host:appHost,clock:()=>({t:elapsed,frame:frames}),zip:()=>zip.position,story:()=>story,guide:()=>guide,title:()=>!!title?.active,paused:()=>paused,ride:()=>!!ridePos});

applyLens();zoom=startZoom();
cameraUpdate(1);updateLocation();
// The player switched to the fast card since the last visit (kit/gpu-hint.ts cardChanged): say so once (after the
// reloads below) and choose the tier again for it, instead of keeping the one chosen for the built-in chip
if(paintedStudy&&!paintedParams.get('capture')&&!paintedParams.get('bench')){const now=gpuName();let prev:string|null=null;try{prev=localStorage.getItem('bellweather.gpu');if(now&&!(cardChanged(prev,now)&&gfx.choice!=='high'&&titleFirst?.pressed)/* (task UI1, UI1-R38) */)localStorage.setItem('bellweather.gpu',now)}catch{/* no memory of the card here */}
  // (task UI1, UI1-R38) opening the page again would forget what was pressed on the early title: this visit goes on as it is, and the next one asks again
  if(cardChanged(prev,now)&&!(gfx.choice!=='high'&&titleFirst?.pressed)){try{localStorage.setItem('bellweather.gpu.toast',now)}catch{}(window as any).__vlCardChanged={from:prev,to:now};
    if(gfx.choice!=='high'){saveChoice('auto');try{localStorage.removeItem('bellweather.graphics.auto2')}catch{}const hv=(window as any).__vlVariant;if(hv)location.hash=`${hv}&quality=auto&auto=measure`;else{const u=new URL(location.href);u.searchParams.set('quality','auto');u.searchParams.set('auto','measure');if(u.href===location.href)location.reload();else/* (task SV1, PH1-R18) */ location.replace(u.toString())}await new Promise(()=>{})}}}
// First visit on Auto: measure the device behind the loading screen; a device
// that can hold High reloads straight into it (once; the result is kept).
if(paintedStudy&&gfx.choice==='auto'&&!autoWasMeasured()&&!paintedParams.get('capture')){
  // (task UI1, UI1-R21, UI1-R35) no picture, nothing to measure: graphics lost meanwhile make every drawing cost nothing, and High was chosen and kept. Measured again when they are back
  let bench:Awaited<ReturnType<typeof autoBenchmark>>|null=null;while(!bench){await pictureBack();const turn=timesLost,ratio=renderer.getPixelRatio(),lost=()=>turn!==timesLost||renderer.getContext().isContextLost();   // (task UI1)
    try{bench=await autoBenchmark(renderer,scene,camera)}catch(e){if(!lost())throw e;renderer.setPixelRatio(ratio)}if(lost()){bench=null;try{localStorage.removeItem('bellweather.graphics.auto2')}catch{}}}   // (task UI1)
  (window as any).__vlAutoBench=bench;
  if(bench.tier!==gfx.tier){const hv=(window as any).__vlVariant;if(hv)location.hash=`${hv}&auto=${bench.tier}`;else{const u=new URL(location.href);u.searchParams.set('auto',bench.tier);if(u.href===location.href)location.reload();else/* (task SV1, PH1-R18) */ location.replace(u.toString())}await new Promise(()=>{});}
  // (task UI1, UI1-R37) "auto=measure" has been answered: left in the address it was measured again at every reload, behind a black page
  if(paintedParams.get('auto')==='measure'&&!(window as any).__vlVariant){const u=new URL(location.href);u.searchParams.set('auto',bench.tier);history.replaceState(history.state,'',u)}   // (task UI1)
}
// (task FZ1, AV4-F01) once more, all together, just before the first picture: what arrived since the compile above changed
// materials (the city's sky probe gives its own an environment, the court repaints what came in, on timers), and the first
// picture then built some forty programs one after another, up to a second each (20 s); asked for together the card builds them
// side by side. Timers that are due run first; asked again until nothing new is wanted (12 s at most)
// (task WL1, ZN1-D5) the first picture waits for the place itself: on a slow load the great tree, the isles and the hall came ten seconds and more
// after it, and the player stood in a bare court. All in within 25 s; past that the game opens with what there is
if(levelRun()&&(city as any)?.ready)void(city as any).ready.then((s:unknown)=>{if(s===null&&!drawn)couldNotLoad()});   // (task SV1, PH1-D5) a city that did not come says so, while the page still loads
if(paintedStudy&&!paintedParams.get('capture'))await Promise.race([Promise.all([(city as any)?.ready,(window as any).__vlCourtPlace?.ready].map(p=>Promise.resolve(p).catch(()=>{}))),new Promise(r=>setTimeout(r,25000))]);
for(let n=-1;n!==timesLost;){await pictureBack();n=timesLost;   // (task UI1, UI1-R21, WL1-D3) no picture to draw on: the load waits for it, and builds the programs again
if(paintedStudy&&post)for(let had=-1,until=performance.now()+12000;performance.now()<until;){await new Promise(r=>setTimeout(r,0));if(faders&&folkFade){adoptFaders(faders,scene,true);if(smoothFade)smoothFades(scene)}/* (task SM1: bodies that came in since the scan too) *//* (asked by task LD1: people's fading look, so its programs are asked for here too) */const prev=renderer.getRenderTarget(),n=()=>renderer.info.programs?.length??0;try{renderer.setRenderTarget(sceneTargetOf());const job=renderer.compileAsync(scene,camera);renderer.setRenderTarget(prev);if(n()===had){await job;break}had=n();await Promise.race([job,new Promise(r=>setTimeout(r,8000))])}catch{renderer.setRenderTarget(prev);break}}
}   // (task UI1)
performance.mark('vl:linked');
wireLook({canvas:renderer.domElement,draw:render,may:()=>drawn&&levelRun()&&!title?.active&&!['title-first','vl-film','vl-lab'].some(c=>appHost.classList.contains(c))&&!(window as any).__vlFilm?.playing&&!renderer.getContext().isContextLost(),behind:()=>drawn&&!!title?.active&&!renderer.getContext().isContextLost(),from:(p,l)=>{camOverride={p:new T.Vector3(p[0],p[1],p[2]),t:new T.Vector3(l[0],l[1],l[2])};cameraUpdate(0);render();camOverride=null},signs:()=>{const out:T.Object3D[]=[];scene.traverse(o=>{if(o.name==='hand-mark'||o.name==='sign-F'||o.name==='touch-mark')out.push(o)});return out}});   // (task TG1) the picture of where he left the world
render();drawn=true/* (task UI1) */;get('loading').hidden=true;gate?.open();warmZipFade();if(shadowWarmer)void shadowWarmer.warm().then(r=>{(window as any).__vlShadowWarm=r});
performance.mark('vl:first frame');
{let t:string|null=null;try{t=localStorage.getItem('bellweather.gpu.toast');if(t)localStorage.removeItem('bellweather.gpu.toast')}catch{}
 if(t&&!levelRun()/* (task SV1) */){const el=document.createElement('div');el.className='gpu-toast';el.setAttribute('role','status');el.textContent=GPU_TEXT.nowOn(t);appHost.appendChild(el);setTimeout(()=>el.remove(),6000)}}
if(story&&!paintedParams.get('beat')&&paintedParams.get('title')!=='0'&&!paintedParams.get('capture')&&!straightBack.asked/* (task SV1) */){const saved=savedGame();/* (task SV1) */if(titleFirst){/* (task FZ1) it has been up since the page opened; a press made meanwhile is answered now */title=titleFirst.title;story.titleView(true);titleFirst.ready({start:()=>{story.titleView(false);if(!levelRun())save.clear();/* (task SV1) */story.start()},resume:at=>{story.titleView(false);if(at)story.start(at);else story.resumeLevel()/* (task SV1) */},settings:()=>{pause(true);menu?.show('settings')},reduced:()=>reduced,speak:(who,text)=>{const v=(window as any).__vlVoice;if(!v?.has(who,text))return 0;void v.play(who,text,{channel:'bark'});return v.duration(who,text)}})}else{story.titleView(true);title=buildTitle({host:appHost,resume:saved?saved.name:null/* (task SV1) */,onContinue:()=>labDark.lifted(()=>{story.titleView(false);if(saved?.at)story.start(saved.at);else if(saved)story.resumeLevel()/* (task SV1) */})/* (task JB1, CONTINUE-2) */,onStart:()=>{story.titleView(false);if(!levelRun())save.clear();/* (task SV1) */story.start()},onGraphics:()=>{pause(true);menu?.show('settings')},reduced:()=>reduced,speak:(who,text)=>{const v=(window as any).__vlVoice;if(!v?.has(who,text))return 0;void v.play(who,text,{channel:'bark'});return v.duration(who,text)}})}}else if(story&&straightBack.asked){straightBack.done();story.resumeLevel()}/* (task SV1) */else story?.start();
performance.mark(title?'vl:title interactive':'vl:play started');
schedule();

// Frame-rate benchmark (kit/bench.ts, views in worlds/first-words-bench.ts): `bench=1` the quick run (the original four
// views, the skiff court, the word road, then the resolution sweep), `bench=full` every place in the demo (one reload per
// stage), `bench=cost` what each effect costs on the two heaviest views, `bench=show` the last run again.
{const bm=paintedParams.get('bench');if(paintedStudy&&bm){
  const mode:BenchMode=bm==='full'?'full':bm==='cost'?'cost':bm==='soak'?'soak':'quick',storeKey='bellweather.bench';
  if(bm==='show'){const r=lastBench(storeKey);if(r)showResult(appHost,r)}
  // bench=load: this load's marks (as opened, with the title), then one reload with the cache warm
  else if(bm==='load'){const warm=paintedParams.get('benchstage')==='1';void runLoadReport({host:appHost,storeKey,prefix:'vl:',firstFrame:'first frame',label:`${BENCH_BUILD} ${gfx.tier}`,warm,reload:()=>{const hv=(window as any).__vlVariant;if(hv)location.hash=`${hv}&quality=${gfx.choice}&bench=load&benchstage=1`;else{const u=new URL(location.href);u.searchParams.set('benchstage','1');location.replace(u.toString())}}})}
  else{
    const A=(window as any).__arcade,poll=async(ok:()=>boolean,ms:number)=>{const t0=performance.now();while(!ok()&&performance.now()-t0<ms)await new Promise(r=>setTimeout(r,250));return ok()};
    const sim=async(ok:()=>boolean,secs:number)=>{for(let s=0;s<secs&&!ok();s+=.5)A.simulate(.5);return ok()};
    const marks=():Record<string,T.Vector3>=>({...(story as any)?.bench?.marks??{},arch:new T.Vector3(ARCH_REVEAL.at[0],.13,ARCH_REVEAL.at[1]+1)});
    const yawTo=(fx:number,fz:number,tx:number,tz:number)=>Math.atan2(-(tx-fx),-(tz-fz));
    const viewOf=(s:BenchSpot):BenchView=>({name:s.name,ready:s.needs?()=>s.needs!.every(n=>{const o=scene.getObjectByName(n);return !!o&&o.visible}):undefined,go:async()=>{
      if(s.wait==='landed'){const m=marks()[s.at!.mark];await poll(()=>!!m&&zip.position.distanceTo(m)<8,60000);await sim(()=>!story?.frozen,30);if(!m||zip.position.distanceTo(m)>=8)throw new Error('not landed')}
      if(s.wait==='flight-mid'){const F=()=>(window as any).__vlFlight;if(!await poll(()=>!!F()?.active,60000))throw new Error('no flight');await sim(()=>!F()?.active||(F().state?.next??0)>=3,90);if(!F()?.active)throw new Error('flight over')}
      if(s.wait==='ending'){const m=marks().chimeLand;await poll(()=>!!m&&zip.position.distanceTo(m)<12,60000);await sim(()=>!story?.frozen,20);(story as any)?.bench?.ending();await sim(()=>false,6);if(((story as any)?.bench?.endingT??-1)<0)throw new Error('no ending')}
      if(s.pose){const [x,z,y,p,zm]=s.pose;A.pose(x,z,y,p,zm,y)}
      else if(s.at){const M=marks(),m=M[s.at.mark];if(!m)throw new Error('no mark '+s.at.mark);const x=m.x+(s.at.dx??0),z=m.z+(s.at.dz??0),t=typeof s.at.toward==='string'?M[s.at.toward]:new T.Vector3(s.at.toward[0],0,s.at.toward[1]);const y=t?yawTo(x,z,t.x,t.z):0;A.pose(x,z,y,s.at.pitch??.2,s.at.zoom??6,y)}
    }});
    const named=(paintedParams.get('benchviews')??'').split(',').filter(n=>BENCH_SPOTS.some(s=>s.name===n));   // bench=cost&benchviews=a,b names the views
    const costViews=named.length?named:heaviestViews(lastBench(storeKey)?.rows,BENCH_SPOTS.map(s=>s.name),BENCH_COST_DEFAULT);
    // bench=soak holds one view: the one named (benchviews=), else the slowest of the last run here, else the default
    const soakViews=(named.length?named:heaviestViews(lastBench(storeKey)?.rows,BENCH_SPOTS.map(s=>s.name),BENCH_COST_DEFAULT,1)).slice(0,1);
    // (bench=1/full&benchviews=a,b: only those views, in the game's order)
    const plan=mode==='soak'||mode==='cost'?benchPlan(BENCH_SPOTS,'cost',mode==='soak'?soakViews:costViews):benchPlan(named.length?BENCH_SPOTS.filter(s=>named.includes(s.name)):BENCH_SPOTS,mode);
    const stageAt=Math.max(0,Math.min(plan.length-1,+(paintedParams.get('benchstage')??0)||0));
    const goStage=(i:number)=>{const sp=BENCH_STAGES[plan[i].id]??{},keep:[string,string][]=[['quality',gfx.choice],['bench',bm],['title','0'],['benchstage',String(i)],...Object.entries(sp)];for(const k of ['adaptive','benchsec','benchviews','soakmin','soakstep'])if(paintedParams.get(k))keep.push([k,paintedParams.get(k)!]);
      const hv=(window as any).__vlVariant;if(hv)location.hash=[hv,...keep.map(([k,v])=>k+'='+v)].join('&');else{const u=new URL(location.href);for(const k of ['beat','story','benchstage'])u.searchParams.delete(k);for(const [k,v] of keep)u.searchParams.set(k,v);location.replace(u.toString())}};
    // the page must be in this stage's settings (bench=full typed into an address that has story on): reload into it once
    const want=BENCH_STAGES[plan[stageAt]?.id]??{},wrong=Object.entries(want).some(([k,v])=>paintedParams.get(k)!==v)||(!('beat' in want)&&!!paintedParams.get('beat'))||(!('story' in want)&&paintedParams.get('story')==='0');
    if(plan.length&&wrong)goStage(stageAt);
    else if(plan.length){const sec=+(paintedParams.get('benchsec')??0)||0,name=gpuName();
      void runBenchSuite({mode,stages:plan.map(p=>({id:p.id,views:p.views.map(viewOf)})),stage:stageAt,goStage,host:appHost,storeKey,
        label:`${BENCH_BUILD} ${gfx.tier}${paintedParams.get('adaptive')==='0'?' fixed-res':''}`,gpu:name||undefined,gpuClass:gpuClass(name),tier:gfx.tier,build:BUILD,
        warmSec:sec?Math.max(1,sec*.5):undefined,measureSec:sec||undefined,
        stats:()=>({res:renderer.getPixelRatio(),draws:renderer.info.render.calls,tris:renderer.info.render.triangles,programs:(renderer.info.programs??[]).length}),badPixels:badPixels,render,gl:renderer.getContext(),
        sweep:mode==='cost'?[]:BENCH_SWEEP,sweepViews:BENCH_SWEEP_VIEWS,setRes:r=>{if(adaptRes)adaptRes.hold(r);else{renderer.setPixelRatio(r??Math.min(devicePixelRatio,gfx.maxPixelRatio));renderer.setSize(innerWidth,innerHeight);post?.resize()}},
        switches:effectSwitches(),setFrameHook:h=>{benchFrameHook=h},recommend:{tiers:['low','medium','high'],floors:TIER_FLOORS},
        census:()=>drawCensus(renderer,render),memory:()=>benchTargets?memoryEstimate(benchTargets(),{w:renderer.domElement.width,h:renderer.domElement.height,antialias:!!renderer.getContext().getContextAttributes()?.antialias}):null,
        soakMin:+(paintedParams.get('soakmin')??15)||15,soakStepSec:+(paintedParams.get('soakstep')??30)||30})}
  }
}}
// Effects the benchmark switches off one at a time (bench=cost), at run time; also `__vlFx.set(name, on)` for probes.
// Hidden by taking objects off the camera's layer (other code sets their visibility each frame); the shadows by the sun
// casting none (the materials recompile: the bench waits for that before measuring).
let aoBase:Record<string,unknown>|null=null;   // N8AO's settings before any switch (the AO knobs restore to these)
function effectSwitches():BenchSwitch[]{
  // (off: no layer at all, so a thing drawn on another layer than 0 goes too; on: the layers it had)
  const layer=(names:string[])=>(on:boolean)=>scene.traverse(o=>{if(names.includes(o.name))o.traverse(c=>{const u=c.userData as {benchMask?:number};if(!on){if(u.benchMask===undefined){u.benchMask=c.layers.mask;c.layers.mask=0}}else if(u.benchMask!==undefined){c.layers.mask=u.benchMask;delete u.benchMask}})});
  const has=(n:string)=>()=>{let f=false;scene.traverse(o=>{if(o.name===n&&o.visible)f=true});return f};
  return [
    {name:'cloud sea',set:layer(['cloud-sea']),available:()=>!!cloudSea},
    {name:'contact AO',set:on=>{if(post?.ao)post.ao.skipAO=!on},available:()=>!!post?.ao},
    // N8AO's transparency-aware path only (two more scene renders and two depth copies a frame); the AO stays
    // N8AO's own knobs, one at a time from High's setting to a cheaper one (for an A/B of the look on a real card)
    ...([['AO full resolution','halfRes',true],['AO samples (to 16)','aoSamples',16],['AO denoise 8 taps','denoiseSamples',4],['AO 2 denoise passes','denoiseIterations',1]] as const).map(([name,key,cheap])=>({name,
      set:(on:boolean)=>{const a=post?.ao;if(!a)return;aoBase??={...a.configuration};(a.configuration as any)[key]=on?(aoBase as any)[key]:cheap},
      available:()=>{const a=post?.ao;if(!a)return false;aoBase??={...a.configuration};return (aoBase as any)[key]!==cheap}})),
    {name:'AO transparency passes',set:on=>{const a=post?.ao;if(!a)return;a.configuration.transparencyAware=on;a.autoDetectTransparency=on},available:()=>!!post?.ao?.configuration.transparencyAware},
    {name:'paint strokes',set:on=>{if(post?.paint)post.paint.enabled=on},available:()=>!!post?.paint},
    {name:'light shafts',set:on=>{if(post?.shafts)post.shafts.enabled=on},available:()=>!!post?.shafts},
    {name:'glow',set:on=>{if(post)post.bloom.enabled=on},available:()=>!!post},
    {name:'grass',set:layer(['grass-field']),available:has('grass-field')},
    // the trees' leaf-card crowns (their shadows stay: the shadow map is drawn once)
    {name:'leaf cards',set:layer(['leaf-cards']),available:has('leaf-cards')},
    // the brush grain on surfaces (also the stroke-broken edge of sun and shade): a switch the shaders read, no recompile
    {name:'world strokes',set:on=>setWorldStrokes(on),available:()=>paintedStudy&&gfx.strokes},
    // the lily pool's mirror pass (the water keeps its painted tint)
    {name:'pool reflection',set:on=>{if(promenade)promenade.reflections=on},available:()=>!!promenade?.hasReflection},
    {name:'dream air',set:on=>{layer(['dream-air','light-streams','foot-glow'])(on);if(veil)veil.style.display=on?'':'none'},available:()=>!!dreamAir},
    {name:'townsfolk',set:layer(['painted-life']),available:has('painted-life')},
    {name:'horizon clouds',set:layer(['horizon-clouds']),available:has('horizon-clouds')},
    {name:'engine skin',set:layer(['far-net-links','far-net-veil']),available:has('far-net-veil')},
    {name:'warden engine',set:layer(['far-net']),available:has('far-net')},
    {name:'shadows',set:on=>{sun.castShadow=on;renderer.shadowMap.needsUpdate=true},available:()=>renderer.shadowMap.enabled&&sun.castShadow},
  ];
}
(window as any).__vlFx={get names(){return effectSwitches().filter(s=>!s.available||s.available()).map(s=>s.name)},set:(n:string,on:boolean)=>{effectSwitches().find(s=>s.name===n)?.set(on)}};
