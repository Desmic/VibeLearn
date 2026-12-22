import * as T from 'three';
import { mulberry32 } from './vendor/rng';

/** The planet's picture (RGBA bytes, w x h): land and sea from six bent waves, cloud over them. (task LD1) The angle of each wave is a part
 *  that depends on the column plus a part that depends on the row, so the sines of both are worked out once per column and once per
 *  row (sin(a+b)=sin a cos b+cos a sin b) and a pixel only multiplies; the one sine left is the cloud's. It was six sines, six
 *  cosines and more for each of 524,288 pixels: 0.8-1.7 s of every load. */
export function planetPixels(w:number,h:number,out=new Uint8ClampedArray(w*h*4)){
  const r=mulberry32(493),K=6,offsets=Array.from({length:K},()=>r()*20);
  const sinU=new Float64Array(w*K),cosU=new Float64Array(w*K),bend=new Float64Array(w),rowS=new Float64Array(K),rowC=new Float64Array(K);
  for(let x=0;x<w;x++){const u=x/w*Math.PI*2;bend[x]=Math.sin(u*4)*1.2;for(let k=0;k<K;k++){sinU[x*K+k]=Math.sin(u*2**k);cosU[x*K+k]=Math.cos(u*2**k)}}
  for(let y=0;y<h;y++){
    const v=y/h*Math.PI;
    for(let k=0;k<K;k++){const f=2**k,b=Math.sin(v*f*1.8+offsets[k])*1.7+offsets[k],a=Math.cos(v*f*1.3+offsets[k])/(f**.65);rowS[k]=Math.cos(b)*a;rowC[k]=Math.sin(b)*a}
    for(let x=0,i=y*w*4,q=0;x<w;x++,i+=4){
      let n=0;for(let k=0;k<K;k++,q++)n+=sinU[q]*rowS[k]+cosU[q]*rowC[k];
      const land=T.MathUtils.smoothstep(n,-.06,.13),cloud=T.MathUtils.smoothstep(Math.sin(v*14+bend[x]+n),.68,.98)*.45,clear=1-cloud;
      out[i]=(91+143*land)*clear+244*cloud;out[i+1]=(136+73*land)*clear+230*cloud;out[i+2]=(181-6*land)*clear+216*cloud;out[i+3]=255;
    }
  }
  return out;
}

export function buildOrbitalSky(parent:T.Object3D){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d')!,data=c.createImageData(1024,512);
  planetPixels(1024,512,data.data);
  c.putImageData(data,0,0);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const planet=new T.Mesh(new T.SphereGeometry(58,64,40),new T.MeshBasicMaterial({map:texture,color:'#d9e5ec',transparent:true,opacity:.48,depthWrite:false,fog:false}));
  planet.position.set(46,90,-246);planet.rotation.z=-.3;planet.rotation.y=1.8;parent.add(planet);
  for(let i=0;i<4;i++){
    const ring=new T.Mesh(new T.TorusGeometry(72+i*2.1,.17+(i===1?.17:0),4,144),new T.MeshBasicMaterial({color:'#fae5c2',transparent:true,opacity:i===1?.34:.19,depthWrite:false,fog:false}));
    ring.position.copy(planet.position);ring.rotation.set(1.0,.35,-.48);parent.add(ring);
  }
}
