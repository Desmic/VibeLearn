import * as T from 'three';
import { noteSequence, type Route } from './word-duel';
import { sfx } from '../sfx';
import { farewellFold } from '../mira-light';

export function postmark(voice = .6) {
  noteSequence.forEach((note,i) => sfx.bell(note,voice,i*.17));
}

// Wax, hot paper and the three-note postmark recur at the moorings.
export function festivalLetter(scene: T.Scene) {
  const envelope = new T.Group(); envelope.name = 'Mira’s festival letter'; scene.add(envelope);
  const paper = (tint:number) => new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,toneMapped:false});
  const pearl=paper(0xfff7d8);
  // Two creased sheets turn around the seal. Use the same swept marks as the
  // school at a scale that can survive the trip across the square.
  const vellum=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78,emissive:0x241104});
  const sheets=[-1,1].map(side=>{
    type P=[number,number,number];
    const xyz:number[]=[],rgb:number[]=[],tint=new T.Color();
    function plane(color:number,a:P,b:P,c:P){
      tint.setHex(color);
      const corners=side===1?[a,b,c]:[a,c,b];
      for(const p of corners){
        xyz.push(p[0]*side,p[1],p[2]);
        rgb.push(tint.r,tint.g,tint.b);
      }
    }
    const top:P=[0,.245,0],bottom:P=[0,-.245,0],seal:P=[0,-.04,0];
    const tip:P=[.405,.245,0],foot:P=[.405,-.245,0];
    plane(0xffcc51,bottom,foot,seal);
    plane(side===1?0xf58a26:0xffad35,foot,tip,seal);
    plane(side===1?0xffefb6:0xfff9df,seal,tip,top);
    plane(0x075465,[.405,-.245,.002],[.405,.245,.002],[.377,-.245,.005]);
    plane(0x09405d,bottom,[.405,-.245,.002],[.395,-.217,.006]);
    for(let i=0;i<3;i++){
      const x=.16+i*.042;
      plane(0xe73624,[x,-.139,.006],[x+.113,-.055-i*.021,.006],[x+.019,-.112,.006]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const sheet=new T.Mesh(geo,vellum);
    sheet.name=side<0?'Left letter fold':'Right letter fold';
    envelope.add(sheet);
    return sheet;
  });
  function crease(angle:number){
    sheets[0].rotation.y=-angle;sheets[1].rotation.y=angle;
  }
  const wax=new T.Mesh(new T.CircleGeometry(.084,20),paper(0xc02b46));wax.position.set(0,-.04,.027);envelope.add(wax);
  for(let i=-1;i<=1;i++){
    const stamp=new T.Mesh(new T.BoxGeometry(.015,.073-Math.abs(i)*.028,.007),pearl);
    stamp.position.set(i*.032,0,.011);wax.add(stamp);
  }
  const silk=new T.BufferGeometry(), verts=new Float32Array(27*6);
  silk.setAttribute('position',new T.BufferAttribute(verts,3));
  const ids:number[]=[];
  for(let i=0;i<26;i++){const j=i*2;ids.push(j,j+1,j+2,j+1,j+3,j+2);}
  silk.setIndex(ids);
  const tail=new T.Mesh(silk,paper(0x22c7b4));tail.frustumCulled=false;envelope.add(tail);
  const path=new T.CatmullRomCurve3([
    new T.Vector3(4.7,2.3,-10.1), new T.Vector3(2.05,2.1,-5),
    new T.Vector3(.2,1.54,-.65),new T.Vector3(-.52,1.42,1.12),
  ]);
  const start=new T.Vector3(),dest=new T.Vector3(), tmp=new T.Vector3();
  let secured:Route|null=null, age=0, returned=0, farewell=0;
  const ink: Record<Route, number> = {
    chase: 0xc02b46, bloom: 0xe64e86, music: 0x7349b7,
    canopy: 0x267351, kite: 0x15609d, lift: 0x157981,
  };
  envelope.visible=false;
  return {
    get route(){return secured;},
    get at(){return envelope.position;},
    get ready(){return !secured && age>3.7;},
    catchBy(route:Route){
      if(secured)return;
      secured=route;start.copy(envelope.position);returned=0;
      wax.material.color.setHex(ink[route]);
      postmark();
    },
    tick(dt:number,z:T.Vector3,cam:T.Camera,still:boolean){
      if(age < 1.72 && age+dt >= 1.72 && !secured) sfx.hum(.32);
      age+=dt;
      // A passing shadow on the seal. The same eye opens over the mooring.
      if(!secured){
        const blink=Math.max(0,1-Math.abs(age-1.96)/.29);
        wax.scale.y=still?1:1-.73*blink;
        wax.material.color.setHex(blink>.35 ? 0x24183e : 0xc02b46);
      }
      const p=envelope.position;
      if(secured){
        returned+=dt;const u=T.MathUtils.smoothstep(returned,0,.94);
        p.lerpVectors(start,dest.copy(z).setY(z.y+1),u);
        p.y+=still?0:1.12*Math.sin(u*Math.PI);
        envelope.scale.setScalar(1-u*.97);envelope.visible=returned<.94;
      } else {
        const u=T.MathUtils.smoothstep(age,0,3.7);path.getPoint(u,p);
        const v=still?0:Math.max(0,age-3.7);
        p.x+=.81*Math.sin(v*.83);p.z+=.56*Math.sin(v*1.27);p.y+=.15*Math.sin(v*2);
        envelope.visible=true;
      }
      if(!envelope.visible)return;
      envelope.quaternion.copy(cam.quaternion);
      envelope.rotateZ(still?-.12:-.16+.13*Math.sin(age*3.4));
      crease(still ? .12 : .19+.125*Math.sin(age*4.7));
      // Fasten the silk to the moving edge even while the paper bends.
      const edge=tmp.set(-.39,-.11,0).applyQuaternion(sheets[0].quaternion);
      const x=edge.x,z0=edge.z;
      for(let i=0;i<=26;i++) {
        const u=i/26, w=.038*(1-u);
        tmp.set(x-u*.98,-.11-u*u*.46+Math.sin(u*7-(still?0:age*5))*u*.12,z0-u*.22);
        verts.set([tmp.x,tmp.y-w,tmp.z,tmp.x,tmp.y+w,tmp.z],i*6);
      }
      silk.attributes.position.needsUpdate=true;
    },
    // Match the swallow's first wingbeat in mira-light. The crease closes in her palm.
    foldAt(dt:number,palm:T.Vector3,cam:T.Camera,still:boolean,route:Route){
      if(!farewell){
        wax.material.color.setHex(ink[route]);
        wax.scale.y=1;tail.visible=false;
        postmark(.33);
      }
      farewell+=dt;
      const u=farewellFold(farewell);
      envelope.visible=u<1;
      if(!envelope.visible)return;
      envelope.position.copy(palm);
      envelope.quaternion.copy(cam.quaternion);
      if(!still){envelope.rotateZ(-.18+.34*u);envelope.rotateX(.92*u);}
      crease(still ? .12 : .19+1.28*u);
      envelope.scale.setScalar(.6*(1-u));
    },
    hide(){envelope.visible=false;},
  };
}

// A smaller version of the school's wing, grown out of the bakery wall.
// The painted grain follows the ribs as the outer folds draw back.
export function dressFestival(scene:T.Scene) {
  const booth=new T.Group();booth.name='First loaf · festival canopy';scene.add(booth);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const c=canvas.getContext('2d')!;
  let seed=17;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function stroke(tint:string,x:number,y:number,w:number,h:number,lean:number){
    c.fillStyle=tint;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+lean);
    c.lineTo(x+w*.27,y+lean*.27+h);c.fill();
  }
  c.fillStyle='#242451';c.fillRect(0,0,1024,256);
  stroke('#485597',0,0,988,152,26);
  stroke('#a31e42',0,55,1024,255,94);
  c.fillStyle='#ee3227';c.fillRect(0,148,1024,108);
  stroke('#ff6131',1024,113,-960,106,98);
  stroke('#ffbd68',1024,221,-1024,32,21);
  for(let i=0;i<1200;i++){
    const x=rand()*1090-80,y=rand()*256;
    stroke(rand()<.63?'rgba(255,238,176,.13)':'rgba(35,12,57,.19)',x,y,
      rand()*96+6,rand()*9+1,-rand()*14);
  }
  // Three lifted strokes at the tip echo the school's roofline.
  for(let i=0;i<3;i++)stroke('#ffecb1',646+i*24,181+i*17,224-i*19,14,-41+i*6);
  c.fillStyle='#ffcb78';c.fillRect(0,248,1024,8);
  const fabric=new T.CanvasTexture(canvas);fabric.colorSpace=T.SRGBColorSpace;
  function wing(folded:boolean) {
    const geo=new T.PlaneGeometry(4.9,1,56,12),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=geo.attributes.uv.getX(i),v=1-geo.attributes.uv.getY(i);
      const bow=4*u*(1-u),ridge=1-Math.abs(v*2-1);
      const sweep=(.2+1.14*bow)*v;
      const y=(.76*u-.27-.55*bow)*v+.21*ridge*bow;
      // The back edge stays fixed. The little pleats store the excess span.
      const tuck=folded ? .09*bow*Math.sin(6*Math.PI*v):0;
      pos.setXYZ(i,4.9*(u-.5)+.24*bow*v,folded?y*.48+.17*v+tuck:y,sweep*(folded ? .32:1));
    }
    geo.computeVertexNormals();
    return geo;
  }
  const geo=wing(false),rest=wing(true);
  geo.morphAttributes.position=[rest.attributes.position];
  geo.morphAttributes.normal=[rest.attributes.normal];
  const awning=new T.Mesh(geo,new T.MeshStandardMaterial({map:fabric,roughness:.72,side:T.DoubleSide}));
  awning.name='Bakery wing';
  awning.castShadow=true;awning.receiveShadow=true;booth.add(awning);
  booth.position.set(-5.63,3.12,-1.72);
  return {booth, shade(dim:number, reduced:boolean){
    awning.morphTargetInfluences![0]=reduced?0:T.MathUtils.smoothstep(dim,.36,.98);
    awning.material.color.setRGB(1-.36*dim,1-.15*dim,1);
  }};
}
