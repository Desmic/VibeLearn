// Task MI1: 6,000 random players against the morning's clock, no game; it fails (exit 1) when a rule is broken.  node --experimental-strip-types tools/probes/mi1-clock-players.mjs
// The rules: he comes only while her last line stands whole and after something the player did under it; never on the first word, nor within 20 s of it; never on game keys alone, nor without a letter;
// and never while the player is off the paving or riding.   (task MI1)
import { morningClock } from '../../src/run/morning-clock.ts';
import { MORNING, MORNING_BEFORE_TOWN, COME } from '../../src/worlds/first-words-morning-clock.ts';
let seed=1;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const seen=new Set();
const never={n:0,mute:0,other:0,left:[]},why={},bad=[];let soon=0,late=0,min=1e9,max=0,n=0;
for(const N of [MORNING,{...MORNING,mira:{...MORNING.mira,...MORNING_BEFORE_TOWN}}]) for(let k=0;k<3000;k++){n++;
 const c=morningClock(N,COME),DT=.05+R()*.05,rate=R()*R()*.6,wheelP=R()*.02,wantP=R()*.01,readyAt=R()>.1?0:60+R()*200,away=R()<.2,mute=R()<.15,keysOnly=R()<.15,climbs=R()<.4,wake=R()<.3?200+R()*250:0,quit=!mute&&!wake&&R()<.2?R()*300:1e9;
 seen.add([DT,rate,readyAt].join());const f={t:0,text:'',hand:0,aloft:false,made:0,acts:0,said:0,offWheel:false,gathered:0,wheel:false,riding:false,still:true,shot:false,townLens:false,near:3,rowAt:null,askAt:null,answerAt:null,turnAt:null,want:null,named:false,ready:!readyAt,floor:false,page:'hers',last:'none'};
 let st='rail',u=0,sawWhole=false,done=false;
 let dn=-1e9,waited=false;let typedUnder=0,under=0,lastIn='',madeWas=0,actWas=0;const HO=900;while(f.t<HO){const tw=f.text;madeWas=f.made;actWas=f.acts;f.t+=DT;const t=f.t; if(t>=readyAt)f.ready=true;
  if(t>=quit){f.still=true;f.aloft=false;f.riding=false;f.wheel=false;f.shot=false}
  if(!f.text)f.hand=0; if(!mute&&t<quit&&t>=wake){ if(R()<rate*DT*8) f.hand++,f.text+=(keysOnly?'wasdefqrzx':'abcde ')[Math.floor(R()*(keysOnly?10:6))]; if(R()<rate*DT&&f.text){f.text='';f.made++;f.offWheel=false} if(R()<rate*DT*.3){f.acts++} if(R()<wheelP)f.wheel=!f.wheel; if(f.wheel&&R()<.01){f.made++;f.offWheel=true;f.rowAt=t;f.wheel=false} f.still=R()>.3; if(R()<.001)f.named=true; f.riding=R()<.05; if(climbs&&R()<.02)f.aloft=!f.aloft; f.shot=R()<.02;}
  if(!f.want&&R()<wantP){f.want={asked:t,answered:false};f.askAt=t}else if(f.want&&R()<.005){f.want.answered=true;f.answerAt=t}else if(f.want&&R()<.003)f.want=null;
  f.near=away?9*R():3; const s=c.tick(f);
  if(s.mira&&st==='rail'){st='walk';u=t+11}
  if(st==='walk'&&t>u){st='game';f.floor=true;u=t+15+R()*50} if(st==='game'&&t>u){st='chase';f.floor=false;f.page='loose'}
  if(f.page==='loose'&&(s.bring||R()<.002)){f.page='caught';if(st==='chase'){st='reads';f.floor=true;u=t+36}}
  if(st==='reads'&&t>u){st='given';f.floor=false;f.page='given'} if(st==='given'&&s.hang&&!s.down){st='wr';f.last='writing';u=t+1.6} if(st==='wr'&&t>u){st='hung';f.last='whole';sawWhole=true} if(s.down){st='given';f.last='none';dn=t}
  const touched=f.text!==tw||f.made!==madeWas; if(st==='hung'&&touched)under++;
  if(s.held==='aloft')waited=true;if(s.comes){why[s.comes]=(why[s.comes]||0)+1;min=Math.min(min,t);max=Math.max(max,t);if(f.last!=='whole'||!under)bad.push([k,t,s.comes,st]);if(!c.counts.done)bad.push([k,'first word cut']);
   if(t-dn<20){soon++;bad.push([k,'under 20 s after his first word',+(t-dn).toFixed(1)])}if(f.aloft||f.riding)bad.push([k,'off the paving']);if(s.comes==='letters'&&!waited&&f.text===tw)bad.push([k,'letters without a letter']);if(s.comes==='letters'&&keysOnly)bad.push([k,'game keys alone']);if(waited)late++;done=true;break}}
 if(!done){never.n++;if(mute)never.mute++;else if(!under){never.quit=(never.quit||0)+1}else{never.other++;never.left.push([k,st,under,+rate.toFixed(3),f.text,c.counts.virgin,c.counts.carry])}}}
console.log(n,'players,',seen.size,'different;',JSON.stringify(why),'earliest',min.toFixed(1),'latest',max.toFixed(1),'within 20 s of his first word',soon,'remembered until he stood on the paving',late,'broken',bad.length,JSON.stringify(bad.slice(0,5)),'\nnever met him in 15 min:',never.n,'who did nothing at all:',never.mute,'stopped before her last line:',never.quit,'touched it and still never:',never.other,JSON.stringify(never.left.slice(0,12)));
process.exitCode=bad.length?1:0;
