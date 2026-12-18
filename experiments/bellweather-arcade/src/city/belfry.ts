import * as T from 'three';
import { foldSwallow } from '../mira-light';
import { winds, type Force, type Matter, type Result } from './word-duel';

// A single brush pass wrapped around all three bells. The paint follows the lathed
// profile, with gilded rims and a repeating three-stroke postmark between the bands.
function enamel(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d')!;
  const wash=c.createLinearGradient(0,0,0,512);
  for(const [y,ink] of [[0,'#352855'],[.18,'#734252'],[.26,'#ffbc53'],
    [.38,'#d6783f'],[.53,'#304262'],[.76,'#368881'],[.8,'#ffc36b'],[1,'#9b4b31']] as const)
    wash.addColorStop(y,ink);
  c.fillStyle=wash;c.fillRect(0,0,1024,512);
  let seed=57;
  const random=()=>((seed=seed*48271%2147483647)/2147483647);
  for(let i=0;i<6700;i++){
    const x=random()*1032-6,y=random()*612-50;
    c.fillStyle=random()<.48?'#ffe69a1e':'#3c15361e';
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*11,y+3);
    c.lineTo(x+random()*11,y+random()*94);c.fill();
  }
  c.fillStyle='#ffe695';
  for(const y of [125,149,208,383,396])c.fillRect(0,y,1024,4);
  for(let i=0;i<16;i++){
    const x=i*64+32;
    for(let k=-1;k<=1;k++)c.fillRect(x+11*k-3,258+22*Math.abs(k),6,78-44*Math.abs(k));
    c.beginPath();c.moveTo(x,351);c.lineTo(x+5,358);c.lineTo(x,365);c.lineTo(x-5,358);c.fill();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.46,metalness:.2,emissive:0xffffff,
    emissiveMap:map,emissiveIntensity:.42,side:T.DoubleSide});
}

// At the end of the north mooring, the Warden folds a copy of his eye out of blank pages.
// Keep the background in the city scene so the ships, strata and skyline carry through the cut.
export function buildBelfry(scene: T.Scene) {
  const stage = new T.Group(); stage.name = 'The three moorings'; stage.position.set(0, 5, -31);
  scene.add(stage); stage.visible = false;
  const shot = { pos: stage.position.clone().add(new T.Vector3(0, 1.45, 11)), look: stage.position.clone(), cut: 311, rate: 4 };
  const eye = new T.Group(), crown = new T.Group();
  stage.add(eye); eye.add(crown);
  const color = (c: number) => new T.MeshBasicMaterial({ color: c, toneMapped: false, side: T.DoubleSide });
  const pearl = color(0xfff8e7), cold = color(0x9eabc8), red = color(0xd83959), deep = color(0x112439);
  const gold = color(0xffbc54), hot = color(0xfff9bf), aqua = color(0x68ffed), darkGold = color(0xad5224);
  const magic = color(0xffbf7b);
  function mesh(parent: T.Object3D, geo: T.BufferGeometry, mat: T.Material, x=0, y=0, z=0) {
    const m = new T.Mesh(geo, mat); m.position.set(x,y,z); parent.add(m); return m;
  }
  const ring = (p: T.Object3D, r: number, w: number, mat: T.Material, z=0) =>
    mesh(p, new T.TorusGeometry(r,w,6,72), mat,0,0,z);
  const orb = new T.SphereGeometry(1,24,16);
  const disc = (p:T.Object3D,r:number,mat:T.Material,z:number) => mesh(p,new T.CircleGeometry(r,56),mat,0,0,z);
  // Keep the eye legible over sunlit islands. A cool penumbra sits behind the
  // porcelain, fading to sky at its edges. Only the seal should eclipse the town.
  const sky=document.createElement('canvas');sky.width=sky.height=256;
  const paint=sky.getContext('2d')!;
  const falloff=paint.createRadialGradient(128,128,0,128,128,128);
  falloff.addColorStop(0,'#17112de6');
  falloff.addColorStop(.42,'#3024478a');
  falloff.addColorStop(1,'#24224400');
  paint.fillStyle=falloff;paint.fillRect(0,0,256,256);
  const shade=new T.CanvasTexture(sky);shade.colorSpace=T.SRGBColorSpace;
  const eclipse=mesh(eye,new T.PlaneGeometry(15,9.5),new T.MeshBasicMaterial({
    map:shade,transparent:true,depthWrite:false,toneMapped:false,
  }),0,-.55,-1.85);
  eclipse.renderOrder=-1;
  const porcelain=new T.MeshStandardMaterial({color:0xf8ede1,roughness:.39,metalness:.12,
    emissive:0x827589,emissiveIntensity:.32,side:T.DoubleSide});
  const brass=new T.MeshStandardMaterial({color:0xcf9358,roughness:.38,metalness:.28,
    emissive:0x854228,emissiveIntensity:.36,side:T.DoubleSide});
  const socket=new T.MeshStandardMaterial({color:0x24243a,roughness:.46,metalness:.16,
    emissive:0x19162d,emissiveIntensity:.52});
  mesh(eye,orb,socket,0,0,-.18).scale.set(1.08,1.08,.24);
  ring(eye,1.1,.13,porcelain);ring(eye,.97,.028,brass,.07);
  const iris = new T.Group(); eye.add(iris);
  ring(iris,.49,.034,brass,.11);ring(iris,.435,.018,magic,.13);
  disc(iris,.36,color(0xb4495c),.115);disc(iris,.235,deep,.125);
  iris.name='Warden iris';
  mesh(iris,orb,pearl,.105,.12,.135).scale.setScalar(.078);
  ring(crown,1.5,.026,brass,-.06);
  const ticks = new T.InstancedMesh(new T.BoxGeometry(.033,.16,.02),pearl,48);
  const matrix = new T.Matrix4();
  for(let i=0;i<48;i++) {
    const a=i*Math.PI/24;
    matrix.makeRotationZ(a).scale(new T.Vector3(i%6?1:2,i%6?1:3,1)).setPosition(-Math.sin(a)*1.52,Math.cos(a)*1.52,-.04);
    ticks.setMatrixAt(i,matrix);
  }
  crown.add(ticks);
  // Tapered folds have a warm front plane and a blue underside. Each row bends at its own hinge.
  function feather(length:number,width:number) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0, length*.3,width,.05, length,.16,.01, length*.32,-width,.03, length*.42,0,.21],3));
    geo.setIndex([0,4,1,1,4,2,2,4,3,3,4,0]);
    geo.addGroup(0,6,0);geo.addGroup(6,6,1);
    const planes=geo.toNonIndexed();
    planes.computeVertexNormals();
    geo.dispose();
    return planes;
  }
  const vellum=new T.MeshStandardMaterial({color:0xb3b0cb,roughness:.75,side:T.DoubleSide,
    emissive:0x696382,emissiveIntensity:.3});
  const wings:T.Group[]=[];
  for (const side of [-1,1]) {
    const wing=new T.Group();wing.position.set(side*.84,.04,-.18);wing.scale.x=side;eye.add(wing);wings.push(wing);
    for(let i=0;i<6;i++){
      const quill=new T.Mesh(feather(3.42-i*.32,.4-i*.02),[i===4?brass:porcelain,i===4?deep:vellum]);
      quill.position.set(.06,-.105*i,-.15*i);quill.rotation.z=.48-i*.215;wing.add(quill);
    }
  }
  // The court's shape language repeats in the three actual bells the player releases.
  const bellGeo = new T.LatheGeometry([[.02,.58],[.15,.56],[.24,.43],[.29,.12],[.42,-.22],[.53,-.28],[.53,-.35],[.45,-.37],[.35,-.26],[.18,.24],[.02,.4]].map(([x,y])=>new T.Vector2(x,y)),40);
  // UV height follows the outside flare, then rolls in under the lip.
  const uv=bellGeo.attributes.uv;
  const profile=[1,.93,.81,.73,.41,.30,.23,.19,.13,.07,0];
  for(let i=0;i<uv.count;i++)uv.setY(i,profile[i%profile.length]);
  const glaze=enamel();
  // Bellweather's calls travel in programmable matter. At rest the cells
  // trace the lip. A heartbeat lifts them into a waveform. An answered call
  // unfolds into a pair of small courier wings, anticipating Zip's first flight.
  const cells=144;
  const grain=new T.OctahedronGeometry(1);
  const bells=[-1,0,1].map(i=>{
    const b=new T.Group(); stage.add(b);
    const lip=ring(b,.49,.032,hot);lip.rotation.x=Math.PI/2;lip.position.y=-.32;
    mesh(b,orb,darkGold,0,-.42).scale.setScalar(.12);
    mesh(b,bellGeo,glaze);
    const handle=ring(b,.12,.035,gold);handle.position.y=.61;
    const lock=ring(b,.84,.043,magic);lock.scale.y=.38;lock.rotation.z=.28;
    const halo=ring(b,.89,.025,aqua); halo.visible=false;
    b.position.set(i*3.55,-1.34+Math.abs(i)*.31,.6);
    const swarm=new T.InstancedMesh(grain,aqua,cells);
    swarm.name='Voice cells';swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);
    swarm.boundingSphere=new T.Sphere(new T.Vector3(),2.1);
    b.add(swarm);
    return {b,lock,halo,swarm};
  });
  const cast=new T.Group();stage.add(cast);
  const forms=new Map<Matter,T.Group>();
  function form(id:Matter) { const m=new T.Group();cast.add(m);forms.set(id,m);return m; }
  const glass=form('mirror');disc(glass,.8,aqua,0);ring(glass,.83,.07,gold);disc(glass,.64,cold,.04);ring(glass,.63,.025,hot,.1);
  for(let i=-1;i<=1;i++)mesh(glass,new T.BoxGeometry(.08,1.1-Math.abs(i)*.25,.03),pearl,i*.25,0,.09).rotation.z=-.45;
  const prism=new T.OctahedronGeometry(.94);
  const facets:number[]=[];
  for(const c of [aqua,pearl,cold,gold,red,hot,pearl,aqua]){
    for(let j=0;j<3;j++)facets.push(c.color.r,c.color.g,c.color.b);
  }
  prism.setAttribute('color',new T.Float32BufferAttribute(facets,3));
  mesh(form('prism'),prism,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  mesh(form('anchor'),new T.DodecahedronGeometry(.68),new T.MeshStandardMaterial({color:0x435883,flatShading:true}));
  const vine=form('leaf'), fan=form('wing');
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7;
    mesh(vine,orb,i%2?aqua:gold,.4*Math.cos(a),.4*Math.sin(a)).scale.set(.43,.16,.13);
    vine.children[i].rotation.z=a;
    const fin=new T.Mesh(feather(1.02,.22),[aqua,pearl]);fin.rotation.z=a;fan.add(fin);
  }
  const shroud=form('veil');mesh(shroud,new T.SphereGeometry(.92,32,18,0,Math.PI*2,0,Math.PI*.55),color(0x315987));
  ring(shroud,.95,.056,gold).rotation.x=Math.PI*.5;
  // A folded message can cross the hush. The two short groups of lights
  // carry the gardener's rhythm even when the player has muted the game.
  const signal=form('signal'), letter=foldSwallow();
  signal.name='Follow my lights';
  letter.bird.name='Swallow at the seal';
  signal.add(letter.bird);
  letter.bird.visible=true;
  letter.bird.rotation.x=-.91;
  letter.bird.scale.setScalar(2.1);
  const marks=[0,.16,.52,.68,.84].map((delay,i)=>{
    const lamp=mesh(signal,grain,i<2?aqua:hot,0,0,-.16);
    lamp.rotation.z=-.4;
    return {lamp,delay};
  });
  const music=form('song');mesh(music,bellGeo,gold);ring(music,.8,.04,aqua);ring(music,1,.018,pearl);
  mesh(form('paper'),new T.OctahedronGeometry(.48),pearl).scale.z=.14;
  // The spoken line becomes the outer stroke of the spell, even on a miss.
  const strip=document.createElement('canvas');strip.width=1024;strip.height=96;
  const pen=strip.getContext('2d')!,ink=new T.CanvasTexture(strip);ink.colorSpace=T.SRGBColorSpace;
  const writing=mesh(stage,new T.CylinderGeometry(1.03,1.03,.54,72,1,true),
    new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false,toneMapped:false}));
  function inscribe(phrase:string){
    pen.clearRect(0,0,1024,96);pen.font='600 59px Georgia, serif';
    pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='#fffbd9';
    pen.shadowColor='#003049';pen.shadowBlur=7;
    for(const x of [256,768])pen.fillText(phrase,x,48,465);
    ink.needsUpdate=true;
  }
  // In daylight, distinguish the threats by silhouette as well as hue. Crosswind
  // corkscrews along the ray. Hush closes concentric rings around the clapper.
  const signs=new T.Group();stage.add(signs);
  // Glare grows around the outside of the crown. The pupil stays clear so
  // the player can read which bell he is looking at before the bolt arrives.
  const rays=new T.InstancedMesh(new T.OctahedronGeometry(1),magic,16);
  rays.name='Glare corona';eye.add(rays);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    matrix.makeRotationZ(a).scale(new T.Vector3(.035,i%2?.12:.23,.045))
      .setPosition(-Math.sin(a)*1.27,Math.cos(a)*1.27,.13);
    rays.setMatrixAt(i,matrix);
  }
  const lines=Array.from({length:5},()=>ring(signs,1,.023,magic));
  const wave=mesh(stage,new T.CylinderGeometry(.042,.16,1,12),magic);
  const pulse=ring(stage,1,.032,magic);
  wave.name='Mooring beam';
  const ray=new T.Vector3();
  const up=new T.Vector3(0,1,0), aim=new T.Vector3(), origin=new T.Vector3(), delta=new T.Vector3();
  const sprayGeo=new T.BufferGeometry(), sprayPos=new Float32Array(72*3);
  sprayGeo.setAttribute('position',new T.BufferAttribute(sprayPos,3));
  const spray=new T.Points(sprayGeo,new T.PointsMaterial({size:.065,color:0xfff1a9,transparent:true,depthWrite:false}));
  spray.frustumCulled=false;stage.add(spray);
  let t=0;
  return {
    stage,shot,inscribe,
    tick(dt:number,force:Force,n:number,charge:number,result:Result|null,after:number,still:boolean,tuned=false){
      t+=dt;
      const motion=still?0:1, hit=result?Math.max(0,1-after*1.8):0, eased=T.MathUtils.smoothstep(after,0,.62);
      magic.color.setHex(winds[force].color);
      eye.position.set(0,1.18+motion*.09*Math.sin(t*2.3),-.28-motion*hit);
      eye.rotation.z=motion*.032*Math.sin(t*1.8);
      eye.scale.setScalar(n===3?Math.max(0,1-T.MathUtils.smoothstep(after,.25,1.7)):1);
      iris.position.x=(Math.min(2,n)-1)*.27;
      iris.scale.y=1-.91*hit;
      wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.13*Math.sin(t*2.1)*motion+.17*hit));
      crown.rotation.z=motion*(-t*.18-charge*.58);
      const phase=motion*t;
      bells.forEach(({b,lock,halo,swarm},i)=>{
        const saved=i<n, active=i===n;
        lock.visible=!saved;halo.visible=saved;
        lock.rotation.y=t*.82*motion;
        b.rotation.z=saved?.21*motion*Math.sin(t*4.6+i):0;
        b.position.y=-1.28+Math.abs(i-1)*.29+motion*.07*Math.sin(t*2+i)+(saved?.44:0);
        b.scale.setScalar(active?1.12:saved?.92:.78);
        const feeling=active && tuned && !result;
        const freed=saved && result?.ok && i===n-1 && !still ? T.MathUtils.smoothstep(after,.15,1.52) : Number(saved);
        const beat=still ? .64 : Math.pow(Math.max(0,Math.cos(phase*5.1)),8);
        const strength=feeling ? .24+beat*.31 : .035;
        // One draw per bell. The three voices use distinct cadences.
        for(let j=0;j<cells;j++){
          const u=(j%72)/71,side=j<72?-1:1;
          const angle=side*u*Math.PI, band=.59+strength*.25;
          const ripple=Math.sin(angle*(4+i)+phase*3.3)*strength;
          const x=band*Math.sin(angle), y=-.31+ripple, z=band*Math.cos(angle);
          const fan=(j%4)*.064, span=Math.floor((j%72)/4)/17;
          const wx=side*(.33+span*1.18);
          const wy=.04+.52*span**2-fan*(1.6-span)+.11*span*Math.sin(phase*3+i);
          const wz=.11*Math.sin(span*3.14)-.13;
          const width=feeling?.031:.019;
          matrix.makeScale(width+freed*.025,width*(feeling?1.8:1),width);
          matrix.setPosition(x+(wx-x)*freed,y+(wy-y)*freed,z+(wz-z)*freed);
          swarm.setMatrixAt(j,matrix);
        }
        swarm.instanceMatrix.needsUpdate=true;
      });
      const bell=bells[Math.min(2,result?.ok?n-1:n)].b;
      origin.copy(eye.position);origin.z+=.29;
      aim.copy(bell.position);aim.y+=.48;
      // Emit from the rim facing the threatened bell, never across the pupil.
      ray.subVectors(aim,origin).setZ(0).normalize();
      origin.addScaledVector(ray,1.04*eye.scale.x);
      cast.position.copy(aim);cast.position.z+=.78;
      cast.visible=!!result;
      for(const [key,m] of forms)m.visible=result?.form===key;
      cast.rotation.z=motion*(result?.form==='wing'?t*2:.15*Math.sin(3*t));
      cast.scale.setScalar(Math.max(.001,Math.min(1,after*8,Math.max(0,(2.5-after)*1.5))*.81));
      if(result && !result.ok)cast.position.x+=motion*eased*2.7;
      if(result?.form==='signal'){
        const glide=motion*T.MathUtils.smootherstep(after,.4,2.4);
        // The second or third bell sends the letter back towards the open sky.
        const side=n===3?-1:1;
        cast.position.x+=side*glide*2.28;
        cast.position.y+=.28+glide*1.24;
        cast.rotation.z=-side*(.45+glide*.42);
        letter.beat(after,still);
        for(const {lamp,delay} of marks){
          const k=still?1:T.MathUtils.smoothstep(after-delay,0,.22);
          lamp.position.y=-1.87+delay*1.45;
          lamp.scale.set(.065*k,.13*k,.065*k);
        }
      }
      delta.subVectors(aim,origin);
      writing.visible=cast.visible;
      writing.position.copy(cast.position);writing.position.y-=.15;
      writing.scale.setScalar(cast.scale.x*1.23);
      writing.rotation.y=motion*(.6-after*.65);
      signs.visible=!result && force!=='glare';
      rays.visible=!result && force==='glare';
      rays.scale.setScalar(1+.11*charge);
      rays.rotation.z=motion*t*.12;
      lines.forEach((line,i)=>{
        const u=(i*.2+motion*t*.42)%1;
        if(force==='hush'){
          line.position.copy(aim);line.scale.setScalar(.14+1.2*(1-u));
        } else if(force==='gale'){
          line.position.copy(origin).lerp(aim,u);
          line.position.x+=.41*Math.sin(u*Math.PI*2);
          line.scale.set(.42,.14,1);
          line.rotation.z=.72*Math.sin(u*Math.PI*2);
        }
      });
      wave.visible=!result || after<.62;
      const extent=result?1-eased:.18+charge*.8;
      // A reflective counter sends the tip all the way back to the eye.
      if(result?.returnWave){
        origin.lerp(eye.position,eased);
        delta.subVectors(aim,origin);
      }
      wave.position.copy(origin).addScaledVector(delta,extent*.5);
      wave.scale.set(1,delta.length()*extent,1);
      wave.quaternion.setFromUnitVectors(up,delta.normalize());
      pulse.visible=!!result && after<1;
      pulse.position.copy(result?.returnWave?origin:aim);
      pulse.scale.setScalar(.24+eased*1.38);
      spray.visible=!!result && after<1.7 && !still;
      if(spray.visible){
        for(let i=0;i<72;i++){
          const a=i*2.39996, r=after*(.46+(i%13)*.14);
          sprayPos[3*i]=aim.x+r*Math.cos(a);sprayPos[3*i+1]=aim.y+r*Math.sin(a)+after*(1-after);
          sprayPos[3*i+2]=aim.z+.7+r*.28;
        }
        spray.material.opacity=Math.max(0,1-after*.61);sprayGeo.attributes.position.needsUpdate=true;
      }
    },
  };
}
