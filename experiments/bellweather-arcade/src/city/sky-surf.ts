import * as T from 'three';
import { waterLight } from '../kit/water';
import { sfx } from '../sfx';

// The sky lake crosses the first wind lane. s is arc length along the lane,
// x is the signed distance across it. The hull and the grid use the same bank.
const ramp = T.MathUtils.smoothstep;
const envelope = (s:number) => ramp(s, 15, 42)*(1-ramp(s, 88, 110));
const wall = (x:number) => .11*Math.max(0,x-3)**2 + .52*Math.max(0,x-9)**2;
const slope = (x:number) => .22*Math.max(0,x-3) + 1.04*Math.max(0,x-9);
const start=8, end=122;
function surface(s:number, x:number) {
  // The far edge rolls over into mist. Keep the flying line clear of the lip.
  const lip=Math.max(0,2.8-x);
  const ends=Math.max(0,15-s,s-110);
  return envelope(s)*wall(x)-.24-.045*lip*lip-.14*ends*ends;
}

const vert = /* glsl */ `
  #include <common>
  #include <fog_pars_vertex>
  uniform float uTime;
  varying vec3 vWorld, vNormalW;
  varying vec2 vLane;
  void main(){
    vLane=uv;
    float t=uTime;
    // Metres of surface travel, with a small swell along the hull line.
    float chop=sin(uv.x*.92+uv.y*.64-t*2.1)+.43*sin(uv.y*1.51-uv.x*1.87-t*3.2);
    vec4 w=modelMatrix*vec4(position+normal*chop*mix(.055,.29,smoothstep(9.,24.,uv.y)),1.);
    vWorld=w.xyz;
    vNormalW=mat3(modelMatrix)*normal;
    vec4 mvPosition=viewMatrix*w;
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }
`;

const frag = /* glsl */ `
  #include <common>
  #include <fog_pars_fragment>
  uniform float uTime;
  uniform vec3 uSunDir,uSunCol,uSky,uShade;
  uniform vec4 uHull;
  uniform vec2 uTrail[10];
  uniform vec4 uSail;
  varying vec3 vWorld, vNormalW;
  varying vec2 vLane;
  float grain(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float wash(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
               mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);
  }
  void main(){
    float t=uTime;
    vec2 p=vLane;
    vec3 view=normalize(cameraPosition-vWorld);
    vec3 n=normalize(vNormalW);
    if(dot(view,n)<0.) n=-n;
    vec2 q=p*vec2(.24,.76)+vec2(t*.52,-t*.2);
    float a=wash(q);
    float b=wash(vec2(q.x*.8-q.y*.35,q.y*2.3+t*.56)+a*1.6);
    float brush=wash(vec2(q.x*1.64,q.y*6.2)+b*2.);
    // Ripples break the solar reflection into short, slanted knife marks.
    vec3 lateral=normalize(cross(n,abs(n.y)<.95?vec3(0,1,0):vec3(1,0,0)));
    n=normalize(n+lateral*(a-.5)*.34+cross(n,lateral)*(b-.5)*.28);
    float sun=max(dot(n,uSunDir),0.);
    float fres=.0204+.9796*pow(1.-clamp(dot(n,view),0.,1.),5.);
    vec3 reflected=reflect(-view,n);
    vec3 sky=mix(uShade*.48,uSky*1.35,smoothstep(-.4,.42,reflected.y));
    float glint=clamp(dot(reflected,uSunDir),0.,1.);
    float rim=smoothstep(26.,39.,p.y);
    float band=smoothstep(.24,.82,a*.54+b*.46);
    vec3 deep=vec3(.007,.062,.177);
    vec3 reef=vec3(.016,.56,.51);
    vec3 water=mix(deep,reef,.16+.44*band+.34*rim);
    water*=.48+sun*.74;
    water+=vec3(.015,.19,.17)*smoothstep(.55,.72,b)*smoothstep(.4,.6,brush);
    vec3 col=mix(water,sky,fres);
    float focus=1./(1.+260.*fwidth(glint));
    col+=uSunCol*(pow(glint,85.)*.62+pow(glint,110.+510.*focus)*4.7*focus)*sun;
    // The wake splits behind the stern. The contact shadow holds the hull down.
    float behind=uHull.x-p.x;
    float foam=0.;
    if(behind>-3. && behind<6.4){
      vec2 d=vec2(behind*.85,(p.y-uHull.y)*1.8);
      col*=1.-.48*exp(-dot(d,d))*uHull.w;
      // Interpolate recorded water contacts by distance. Old foam stays
      // on the lake when the skiff turns or leaves the surface.
      float h=max(behind,0.);
      float index=max(0.,(h-uHull.z)/.8);
      int i=int(floor(index));
      vec2 track=mix(uTrail[i],uTrail[i+1],fract(index));
      track=mix(vec2(uHull.y,uHull.w),track,clamp(h/max(.001,uHull.z),0.,1.));
      float v=abs(abs(p.y-track.x)-(.36+.36*h));
      foam=(1.-smoothstep(.025,.24+.4*b,v))*smoothstep(-.38,.44,behind)
        *(1.-smoothstep(1.,6.4,h))*track.y;
    }
    float white=smoothstep(.69,.87,.42*b+.58*brush)*(.22+.6*rim);
    white+=smoothstep(56.2,59.4,p.y+1.8*b);
    // The bright V high on the wall gives away that the blue is a lake.
    float tail=p.x-uSail.x;
    float trail=abs(abs(p.y-uSail.y-uSail.w*clamp(tail,0.,12.))-.24*max(tail,0.));
    white+=uSail.z*(1.-smoothstep(.08,.52+b*.53,trail))*smoothstep(-.4,.6,tail)
      *(1.-smoothstep(2.,12.,tail));
    vec3 ice=mix(uSky*.92,uSunCol*1.56,.3+.68*sun);
    col=mix(col,ice,clamp(white+foam*(.72+.65*brush),0.,1.));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

/** one flying fish, 1.3 m long, its nose along +x (task LW1: taken out of buildShoal, unchanged) */
export function fishGeometry(){ // (task LW1)
  const geo=new T.BufferGeometry();
  const pts:number[]=[],rgb:number[]=[];
  const corners=[
    [.55,0,0],[.1,.14,0],[.08,-.12,0],[.06,0,.13],[.06,0,-.13],[-.48,0,0],
    [-.73,.23,0],[-.7,-.18,0],[-.34,.15,.66],[-.34,.15,-.66],[-.24,.04,.22],[-.24,.04,-.22],
  ];
  const face=(a:number,b:number,c:number,tint:number)=>{
    const color=new T.Color(tint);
    for(const id of [a,b,c]){pts.push(...corners[id]);rgb.push(color.r,color.g,color.b);}
  };
  for(const side of [0,1]){
    face(0,1,3+side,0xfff4a1);face(0,2,3+side,0xff713e);
    face(3+side,1,5,0x193058);face(3+side,2,5,0x18d6ce);
    face(3+side,8+side,10+side,0xffb62b);face(5,10+side,3+side,0xff5736);
    face(8+side,10+side,5,0xfff4be);
  }
  face(5,6,7,0xe83d43);
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  return geo; // (task LW1)
} // (task LW1)

// Flying fish gather in the skiff's pressure wave. Each pair of long
// pectoral fins repeats the folded silhouette of the canopy and the sail.
function buildShoal(group:T.Group, lane:T.CatmullRomCurve3, length:number){
  const geo=fishGeometry(); // (task LW1: the shape shared with the wall's fish)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.08,side:T.DoubleSide});
  const fish=new T.InstancedMesh(geo,material,7);
  fish.name='Flying fish';fish.count=0;fish.frustumCulled=false;
  fish.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(fish);
  const pose=new T.Object3D(),along=new T.Vector3(),across=new T.Vector3();
  let age=Infinity, variant=0;
  return {
    launch(turn:number){
      age=0;variant=turn%3;
      sfx.bellAt([523.25,659.25,783.99][variant],.19,.14);
    },
    tick(dt:number,s:number,quiet:boolean){
      if(age>2.5){fish.count=0;return;}
      age+=dt;
      let visible=0;
      for(let j=0;j<7;j++){
        const i=(j+variant*2)%7;
        const flight=1.25+.085*(i%4), t=age-j*.117;
        if(t<0 || t>flight)continue;
        const u=t/flight;
        const at=s+3.8+i*.95+1.1*u;
        if(at>=end)continue;
        const x=1.3+(i*3%7)*.61+(quiet?0:1.4*(.5-u));
        lane.getPointAt(at/length,pose.position);
        lane.getTangentAt(at/length,along);
        across.set(-along.z,0,along.x).normalize();
        pose.position.addScaledVector(across,x);
        // Low, gentle glides retain the payoff with reduced motion.
        const lift=quiet ? .72:4.905*t*(flight-t);
        pose.position.y+=surface(at,x)+lift;
        const yaw=Math.atan2(-along.z,along.x);
        const pitch=quiet?0:Math.atan2(4.905*(flight-2*t),9);
        pose.rotation.set(quiet?0:.48*Math.sin(7*t+i),yaw+.11,pitch,'YXZ');
        pose.scale.setScalar((.64+.11*(i%4))*ramp(u,0,.14)*(1-ramp(u,.81,1)));
        pose.updateMatrix();
        fish.setMatrixAt(visible++,pose.matrix);
      }
      fish.count=visible;
      if(visible)fish.instanceMatrix.needsUpdate=true;
    },
    dispose(){fish.dispose();geo.dispose();material.dispose();}
  };
}

export function buildSkySurf(parent:T.Group, lane:T.CatmullRomCurve3, length:number, reduced:()=>boolean){
  const group=new T.Group();
  group.name='The rising sea';
  parent.add(group);
  const rows=228,cols=88;
  const positions:number[]=[],uv:number[]=[],idx:number[]=[];
  const point=new T.Vector3(), right=new T.Vector3(), tangent=new T.Vector3();
  for(let i=0;i<=rows;i++){
    const s=start+(end-start)*i/rows;
    lane.getPointAt(s/length,point);
    lane.getTangentAt(s/length,tangent);
    right.set(-tangent.z,0,tangent.x).normalize();
    for(let j=0;j<=cols;j++){
      const x=j<=52?-17+j*.5:9+7*(j-52)/36;
      const h=surface(s,x);
      positions.push(point.x+right.x*x,point.y+h,point.z+right.z*x);
      uv.push(s,x+Math.max(0,h)*ramp(x,9,16));
      if(i && j){
        const k=i*(cols+1)+j;
        idx.push(k-cols-2,k,k-1,k-cols-2,k-cols-1,k);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);geo.computeVertexNormals();
  const hull=new T.Vector4(),sail=new T.Vector4(),localTime={value:0};
  const trail=Array.from({length:10},()=>new T.Vector2());
  let lastSample=0, lastS=0;
  const mat=new T.ShaderMaterial({
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...waterLight,uTime:localTime,uHull:{value:hull},uSail:{value:sail},uTrail:{value:trail}},
    vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,fog:true,
  });
  const sheet=new T.Mesh(geo,mat);
  sheet.name='Lake face';
  group.add(sheet);
  // A courier coming the other way on the high face. Local X follows the
  // course, Y clears the water and Z runs across the little folding hull.
  const foil=new T.BufferGeometry();
  foil.setAttribute('position',new T.Float32BufferAttribute([
    1.65,0,0, -1,-.15,.5, -1,-.15,-.5, -.65,.25,0, -.89,1.5,.27, .76,.13,0,
    -1.62,.47,1.38, -1.62,.47,-1.38, -.98,.33,-.3, -.36,1.06,-.65,
  ],3));
  foil.setIndex([0,1,3,0,3,2,1,2,3,4,5,3,4,3,1,5,6,1,5,2,7,5,8,9]);
  foil.setAttribute('color',new T.Float32BufferAttribute(
    [0xffefd2,0x3b214d,0x193b61,0xff452a,0xffb14e,0xff6435,0xff532e,0xff532e,0x342345,0xffe68a].flatMap(c=>new T.Color(c).toArray()),3));
  foil.computeVertexNormals();
  const sailMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.46});
  const pilot=new T.Mesh(foil,sailMat);
  pilot.name='Crossing the sky lake';group.add(pilot);
  // The courier starts high, banks down the wall as the player approaches,
  // then passes above the playable edge. Distance keeps both lines in sight
  // at slow and fast flight speeds. Look down the actual curve, not the skyline.
  // Bank back uphill before the two courses meet, clearing a jumping Zip.
  const lower=(s:number)=>9.85+2.65*ramp(s,54,83)+2.2*(1-ramp(s,54,61));
  const wakeY=(s:number,x:number)=>x+Math.max(0,surface(s,x))*ramp(x,9,16);
  const nose=new T.Vector3(), up=new T.Vector3(), wing=new T.Vector3(), basis=new T.Matrix4();
  const pass=(s:number,quiet:boolean)=>{
    const x=quiet?10.4:lower(s), h=surface(s,x);
    lane.getPointAt(s/length,point);
    lane.getTangentAt(s/length,tangent);
    right.set(-tangent.z,0,tangent.x).normalize();
    pilot.position.copy(point).addScaledVector(right,x-.16);
    pilot.position.y+=h+.14;
    const nextX=quiet?x:lower(s-.2);
    nose.copy(tangent).multiplyScalar(-.2).addScaledVector(right,nextX-x);
    nose.y+=surface(s-.2,nextX)-h;
    nose.normalize();
    up.copy(right).multiplyScalar(-slope(x)*envelope(s)).setY(1).normalize();
    wing.crossVectors(nose,up).normalize();
    up.crossVectors(wing,nose);
    pilot.quaternion.setFromRotationMatrix(basis.makeBasis(nose,up,wing));
    const size=ramp(s,32,45)*(1-ramp(s,93,100));
    pilot.scale.setScalar(size);pilot.visible=size>0;
    const height=wakeY(s,x);
    sail.set(s,height,size,(wakeY(s+2,quiet?x:lower(s+2))-height)*.5);
  };
  // Stylised droplets. The little cuts in the wake follow ballistic paths.
  const count=72, sprayGeo=new T.OctahedronGeometry(1), sprayMat=new T.MeshBasicMaterial({color:0xc4fff9});
  const spray=new T.InstancedMesh(sprayGeo,sprayMat,count);
  spray.instanceMatrix.setUsage(T.DynamicDrawUsage);
  spray.frustumCulled=false;
  spray.name='Carve spray';group.add(spray);
  const droplets=Array.from({length:count},()=>({pos:new T.Vector3(),v:new T.Vector3(),age:1}));
  const matrix=new T.Matrix4();
  const shoal=buildShoal(group,lane,length);
  let cursor=0,clock=0,scatter=0,armed=false,air=0,turns=0,touching=false,meters=0;
  // Vertical motion relative to the local wind lane. On a cutback the
  // board keeps its takeoff height and momentum until the water catches up.
  let altitude=0, vertical=0;
  const gravity=9.81;
  return {
    get state(){return {touching,turns,meters,airborne:air>0};},
    elevation(s:number,x:number){return wall(x)*envelope(s);},
    ride(dt:number,s:number,x:number,v:number,speed:number,pos:T.Vector3,across:T.Vector3){
      const quiet=reduced();
      if(!quiet)localTime.value+=dt;
      pass(quiet ? 64 : Math.max(32,90-s*.61),quiet);
      const bank=envelope(s);
      const rise=wall(x)*bank;
      if(x>7.2 && bank>.68 && !air)armed=true;
      if(armed && v<-3 && bank>.47){
        armed=false;air=.0001;altitude=rise;vertical=4.1;turns++;
        sfx.surf(true);shoal.launch(turns);
      }
      if(bank<.47)armed=false;
      shoal.tick(dt,s,quiet);
      const was=touching;
      if(air>0){
        air+=dt;
        altitude+=dt*(vertical-.5*gravity*dt);
        vertical-=gravity*dt;
        if(altitude<=rise){air=0;vertical=0;}
      }
      if(!air)altitude=rise;
      const hop=altitude-rise;
      pos.y+=altitude;
      touching=s>=16 && s<=109 && x>2.8 && air===0;
      clock-=dt;
      if(touching){
        meters+=dt*Math.hypot(speed,v);
        if(clock<0 || (!was && clock<.55)){sfx.surf(false);clock=.86;}
      }
      const contact=ramp(x,1.5,3.4)*(1-ramp(hop,0,.34));
      while(s-lastSample>=.8){
        lastSample+=.8;
        for(let j=trail.length-1;j>0;j--)trail[j].copy(trail[j-1]);
        const fraction=(lastSample-lastS)/Math.max(.0001,s-lastS);
        trail[0].set(T.MathUtils.lerp(hull.y,x,fraction),T.MathUtils.lerp(hull.w,contact,fraction));
      }
      hull.set(s,x,s-lastSample,contact);
      lastS=s;
      if(touching && !quiet){
        scatter+=dt*(54+Math.abs(v)*6);
        while(scatter>=1){
          scatter--;
          const drop=droplets[cursor%count],sign=cursor%2?1:-1;
          const k=(cursor++*.618034)%1;
          drop.age=0;
          drop.pos.copy(pos).addScaledVector(across,sign*.39);
          drop.v.copy(across).multiplyScalar(sign*(1.1+k*2.5));
          drop.v.y=1.3+k*2.5;
        }
      }
      let visible=0;
      for(const drop of droplets){
        if(drop.age>=.65)continue;
        drop.age+=dt;
        drop.pos.addScaledVector(drop.v,dt);drop.v.y-=9.81*dt;
        const w=.044*Math.max(0,1-drop.age/.65);
        matrix.makeScale(w,w*2,w*.7).setPosition(drop.pos);
        spray.setMatrixAt(visible++,matrix);
      }
      spray.count=quiet?0:visible;
      spray.instanceMatrix.needsUpdate=true;
      const roll=-Math.atan(slope(x)*bank)*(quiet ? .28 : .78)*(1-ramp(hop,0,1));
      return {roll,kick:air>0 ? ramp(hop,0,1) : 0,rise:altitude};
    },
    dispose(){
      parent.remove(group);shoal.dispose();foil.dispose();sailMat.dispose();geo.dispose();mat.dispose();spray.dispose();sprayGeo.dispose();sprayMat.dispose();
    }
  };
}

// (task LW1) the same fish thrown up beside a rider on the wall of water: they leave the water in a fan ahead of a hard turn and fall
// back to it, over whatever way is up there. `tick` splashes where each comes down.
export function flyingFish(count:number){ // (task LW1)
  const geo=fishGeometry(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.08,side:T.DoubleSide,emissive:new T.Color('#2a2430')}); // (task LW1)
  const mesh=new T.InstancedMesh(geo,mat,count);mesh.name='wall-ride-fish';mesh.count=0;mesh.frustumCulled=false; // (task LW1)
  const fish=Array.from({length:count},()=>({a:0,b:0,h:0,va:0,vb:0,vh:0,wait:-1,live:false,size:1})); // (task LW1)
  const at=new T.Vector3(),next=new T.Vector3(),up=new T.Vector3(),ea=new T.Vector3(),eb=new T.Vector3(),z=new T.Vector3(),x=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(); // (task LW1)
  return { mesh, // (task LW1)
    launch(seat:import('../kit/steered-seat').SteeredSeat,_S:unknown){ // (task LW1)
      if(fish.some(f=>f.live))return;const S=seat.state,side=-Math.sign(S.turning)||1,c=Math.cos(S.way),n=Math.sin(S.way); // (task LW1)
      fish.forEach((f,i)=>{const on=5+i*1.7,off=side*(2.6+(i*3%5)*.9),sp=S.speed*.95+(i%3)*1.4;f.a=S.a+c*on+n*off;f.b=S.b+n*on-c*off;f.va=c*sp+n*side*1.6;f.vb=n*sp-c*side*1.6;f.vh=5+(i*2%5)*.7;f.h=0;f.wait=i*.09;f.live=true;f.size=.62+.12*(i%4)}); // (task LW1)
    }, // (task LW1)
    tick(dt:number,W:{surface:import('../kit/steered-seat').RideSurface;time:{value:number}},drops:{throw(p:T.Vector3,v:T.Vector3,l:number,z:number,s?:number):void}){ // (task LW1)
      let n=0;for(const f of fish){if(!f.live)continue;if(f.wait>0){f.wait-=dt;f.a+=f.va*dt;f.b+=f.vb*dt;continue} // (task LW1)
        const w=W.surface.wave!(f.a,f.b,W.time.value);if(f.h===0){f.h=w+.05}f.vh-=8.4*dt;f.a+=f.va*dt;f.b+=f.vb*dt;f.h+=f.vh*dt; // (task LW1)
        W.surface.at(f.a,f.b,f.h,at);W.surface.at(f.a+f.va*.05,f.b+f.vb*.05,f.h+f.vh*.05,next);W.surface.frame(f.a,f.b,ea,eb,up); // (task LW1)
        if(f.vh<0&&f.h<w){f.live=false;for(let k=0;k<9;k++)drops.throw(at,x.copy(up).multiplyScalar(1.5+Math.random()*3).addScaledVector(ea,(Math.random()-.5)*3+f.va*.2).addScaledVector(eb,(Math.random()-.5)*3+f.vb*.2),.6,.04+Math.random()*.05);continue} // (task LW1)
        x.subVectors(next,at).normalize();z.crossVectors(x,up).normalize();up.crossVectors(z,x);m.makeBasis(x,up,z);q.setFromRotationMatrix(m);m.compose(at,q,s.setScalar(f.size));mesh.setMatrixAt(n++,m); // (task LW1)
      }mesh.count=n;if(n)mesh.instanceMatrix.needsUpdate=true; // (task LW1)
    }, // (task LW1)
    dispose(){mesh.dispose();geo.dispose();mat.dispose()} // (task LW1)
  }; // (task LW1)
} // (task LW1)

// (task LW1) the wall of water's workbench (city/wall-ride-try.ts), only with `?wallride=1`
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('wallride')==='1')void import('./wall-ride-try').then(m=>m.tryWallRide()); // (task LW1)
