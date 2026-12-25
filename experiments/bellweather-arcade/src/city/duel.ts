// HISTORICAL since 20 December 2026: the old game (tag old-game-20261220), not played in the first level. The story is docs/THE-STORY.md.   (task SL1)
import type * as T from 'three';
import { buildBelfry } from './belfry';
import { signals, rememberedCast, type Route, counter, nextWind, noteSequence, readCard, winds, type Force, type Matter, type Result } from './word-duel';
import { listen, recogniserClass } from '../kit/say-line';
import { sfx } from '../sfx';
import { isBlocked } from '../kit/utter';
import { DREAM_WORDS } from '../worlds/first-words-dream-words';

export type DuelSave = { freed: Force[]; last?: Matter; signal?: boolean };
export function buildDuel(scene: T.Scene, host: HTMLElement, save: () => void, launch: () => void) {
  const art=buildBelfry(scene);
  const panel=document.createElement('section');
  panel.className='sky-duel';panel.hidden=true;
  panel.setAttribute('aria-label','The Warden’s seal');
  panel.innerHTML='<header><small>THE WARDEN’S SEAL</small><h2></h2><div class="sky-timer"><i></i></div></header>'+
    '<div class="sky-console"><p aria-live="polite"></p><form><button type="button" data-mic aria-label="Speak a spell">Voice</button>'+
    '<input type="text" spellcheck="false" autocomplete="off" aria-label="Describe what you make" placeholder="Make anything to protect the bell…" enterkeyhint="send">'+
    '<button type="submit">Cast</button></form><div class="sky-tools"><button data-recall aria-expanded="false">Recall</button><button data-help>Listen</button><button data-time>Hold time</button></div>'+
    '<div class="sky-words" hidden aria-label="Remember the festival"><button data-memory="shield">Shield</button>'+
    '<button data-memory="kite">Kite</button><button data-memory="bell">Bell</button>'+
    '<button data-memory="bloom">Bloom</button><button data-memory="Follow my lights" hidden>Mira’s lights</button></div></div>';
  host.appendChild(panel);
  const $=<E extends HTMLElement>(q:string)=>panel.querySelector<E>(q)!;
  const input=$<HTMLInputElement>('input'), mic=$<HTMLButtonElement>('[data-mic]'), help=$<HTMLButtonElement>('[data-help]');
  const clock=$<HTMLButtonElement>('[data-time]'), title=$('h2'), caption=$('p'), bar=$('.sky-timer i'), form=$<HTMLFormElement>('form');
  const recall=$<HTMLButtonElement>('[data-recall]'), words=$('.sky-words');
  function showWords(open:boolean){
    words.hidden=!open;
    form.hidden=open;
    recall.textContent=open?'Write':'Recall';
    recall.setAttribute('aria-expanded',String(open));
  }
  recall.onclick=()=>{stop();showWords(!!words.hidden);};
  for(const b of panel.querySelectorAll<HTMLButtonElement>('[data-memory]')){
    b.onclick=()=>cast(b.dataset.memory!);
  }
  const lights=$<HTMLButtonElement>('[data-memory="Follow my lights"]');
  const history: DuelSave={freed:[]};
  let force:Force='glare', elapsed=0, after=0, result: Result|null=null;
  let held=false, misses=0, suggested=false, listening:(()=>void)|null=null, token=0;
  let delivery:Route|null=null, opening=0;
  const active=()=>!panel.hidden;
  const muted=()=>host.classList.contains('is-paused') || !!host.querySelector('.menu:not([hidden])');
  const stop=()=>{
    token++;listening?.();listening=null;mic.textContent='Voice';mic.setAttribute('aria-pressed','false');
  };
  const forecast=()=>{
    force=nextWind(history.freed,history.last) ?? 'glare';
    elapsed=0; after=0; result=null; suggested=false;
    title.textContent=winds[force].name;
    $('small').textContent='THE WARDEN’S SEAL   ·   '+history.freed.length+' / 3 BELLS FREE';
    panel.style.setProperty('--omen','#'+winds[force].color.toString(16).padStart(6,'0'));
    showWords(false); $('.sky-tools').hidden=false;
    bar.style.transform='scaleX(1)';
    help.textContent='Listen';input.value='';
    lights.hidden=force!=='hush';
    opening=misses ? 0 : force==='hush' ? 4.6 : history.freed.length===0 ? 3.8 : 0;
    if(opening) caption.textContent=force==='hush' ? 'Warden   “She asked me to take her.”' : 'Warden   “Silence, please.”';
    else if(misses===2) caption.textContent='Zip   “Context full. I still remember the festival.”';
    else caption.textContent=misses ? winds[force].hint : winds[force].omen;
    if(misses===2) recall.textContent='Recall the festival';
    sfx.hum(.6);
  };
  function cast(text:string) {
    if(!active() || result || muted()) return;
    if(text && isBlocked(DREAM_WORDS,text)){
      stop();caption.textContent='Try a different description.';return;
    }
    stop();after=0;opening=0;
    words.hidden=true;
    art.inscribe(text);
    result=text ? counter(force,readCard(text)) : {ok:false,form:'paper',why:'The seal tightens. Try again or hold time.',returnWave:false};
    caption.textContent=result.why;
    input.blur();form.hidden=true;$('.sky-tools').hidden=true;
    if(result.ok){
      sfx.bell(noteSequence[history.freed.length],1);
      if(result.returnWave)sfx.bell(6,.65,.18);
      if(result.form==='signal')history.signal=true;
      history.freed.push(force);history.last=result.form;misses=0;save();
      title.textContent=result.form==='signal'?'“I see your lights!”':signals[force].answer;
      $('small').textContent=signals[force].who+'   ·   '+history.freed.length+' / 3 BELLS FREE';
      if(history.freed.length===3){
        sfx.chime();
        caption.textContent=history.signal ? 'A paper swallow rides the wind to Blossom.' : 'Mira’s three notes. The skiff knows the way.';
      }
    }else{
      sfx.rumble(.4);misses++;
      title.textContent='Still bound';
      if(misses===2)setHold(true);
    }
  }
  function setHold(on:boolean) {
    held=on;clock.textContent=held?'Resume time':'Hold time';clock.setAttribute('aria-pressed',String(held));
  }
  form.addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(v)cast(v);else input.focus();});
  // Let Escape reach the game's own pause menu. Keep game actions out of the input.
  panel.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
  for(const ev of ['pointerdown','pointerup','click','touchstart'])panel.addEventListener(ev,e=>e.stopPropagation());
  clock.onclick=()=>setHold(!held);
  help.onclick=()=>{
    showWords(false);
    if(!suggested){
      stop();opening=0;suggested=true;
      $('small').textContent=signals[force].who+'   ·   '+history.freed.length+' / 3 BELLS FREE';
      caption.textContent=signals[force].clue;
      sfx.bell(0,.29);sfx.bell(0,.19,.24);
      help.textContent='Remember';
    } else {
      if(!input.value.trim()){
        input.value=rememberedCast(force,delivery);
        input.focus();input.select();
      }else{
        caption.textContent=winds[force].hint;
        input.focus();
      }
    }
  };
  mic.hidden=!recogniserClass();
  mic.onclick=()=>{
    if(listening){stop();return;}
    opening=0;caption.textContent=winds[force].omen;
    const n=++token;
    const fail=()=>{if(n===token){stop();caption.textContent='Voice unavailable. Type your spell here.';input.focus();}};
    listening=listen({
      heard:(v,final)=>{if(n!==token)return;input.value=v;if(final && v.trim())cast(v.trim());},
      end:()=>{if(n===token){listening=null;stop();}},refused:fail,
    });
    if(!listening){fail();return;}
    mic.textContent='Stop';mic.setAttribute('aria-pressed','true');
  };
  const onKey=(e:KeyboardEvent)=>{
    if(!active() || muted() || result || !words.hidden || e.target instanceof HTMLInputElement ||
       e.metaKey || e.altKey || e.ctrlKey || e.isComposing)return;
    if(e.target instanceof HTMLButtonElement && (e.key===' ' || e.key==='Enter'))return;
    if(e.key.length===1 || e.key==='Enter'){
      e.stopImmediatePropagation();e.preventDefault();input.focus();
      if(e.key.length===1)input.value+=e.key;
    }
  };
  function close() {
    stop();panel.hidden=true;host.classList.remove('in-sky-duel');art.stage.visible=false;
    window.removeEventListener('keydown',onKey,true);
    // The global controls ignore keys while an input retains focus.
    input.blur();input.value='';art.inscribe('');
  }
  return {
    suspend(){if(active()){stop();input.blur();}},
    get active(){return active();},
    frame(aspect:number){
      const distance = Math.max(11, 9.85 / Math.max(.2, aspect));
      // Lift the action above the two rows of controls on short landscape screens.
      art.shot.look.y = art.stage.position.y - (aspect>1.7 ? .64 : .21);
      art.shot.pos.z = art.stage.position.z + distance;
      art.shot.pos.y = art.stage.position.y + .13 * distance;
      return art.shot;
    },
    get checkpoint(){return {freed:[...history.freed],last:history.last,signal:history.signal};},
    get state(){return {active:active(),force,freed:history.freed.slice(),signal:history.signal,result,held,elapsed};},
    start(from?:DuelSave, route:Route|null=null) {
      if(active())return;
      delivery=route;history.freed=[];history.last=from?.last;
      if(Array.isArray(from?.freed))for(const k of from.freed)if(Object.hasOwn(winds,k)&&!history.freed.includes(k))history.freed.push(k);
      history.signal=from?.signal===true && history.freed.includes('hush');
      if(history.freed.length===3){launch();return;}
      misses=0;setHold(false);
      window.addEventListener('keydown',onKey,true);
      panel.hidden=false;host.classList.add('in-sky-duel');art.stage.visible=true;
      forecast();save();
    },
    tick(dt:number, reduced:boolean) {
      if(!active())return;
      if(muted()){if(listening)stop();return;}
      if(result){
        after+=dt;
        if(after>2.55){
          if(history.freed.length===3){close();launch();return;}
          forecast();
        }
      } else if(opening>0){
        opening=Math.max(0,opening-dt);
        if(force==='hush'){
          if(opening<=2.3)caption.textContent='Zip   “She asked me to follow.”';
        }else if(opening<=1.9)caption.textContent='Zip   “In what key?”';
        if(!opening)caption.textContent=winds[force].omen;
      } else if(!held){
        const composing=suggested || !words.hidden || listening || document.activeElement===input || input.value;
        elapsed+=dt*(composing?.25:1);
        if(elapsed>=12)cast('');
      }
      bar.style.transform='scaleX('+Math.max(0,1-elapsed/12)+')';
      art.tick(dt,force,history.freed.length,elapsed/12,result,after,reduced,suggested);
    },
  };
}
