import {installIdeaBriefs} from './idea-briefs.js';
import {installFundingJourney} from './funding-journey.js';
import {createPlayers} from './space-media.js';
import {chapters,chapterAt,clamp,ramp,transition} from './space-motion.js';

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,body=document.body;
const shots=chapters.map(id=>document.getElementById(id));
const captions=shots.map(s=>s.querySelector('.text')),figures=shots.map(s=>s.querySelector('figure'));
const links=all('footer nav a'),dialog=$('#panel'),sheets=all('.sheet');
const pause=$('#pause'),screen=$('#object'),canvas=$('#sign'),water=$('#atelier-film'),ripple=$('#ripple');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-width:760px) and (orientation:portrait)');
const upright=matchMedia('(orientation:portrait)');
const saver=!!navigator.connection?.saveData;
const aliases={inizio:'top',main:'top',concepts:'services',identita:'brand',campagne:'campaign',eventi:'events',google:'search',ai:'search',bandi:'funding',contatti:'contact'};
const resolve=hash=>aliases[hash.slice(1)]||hash.slice(1);
const mobile=()=>upright.matches;
const sheetFor=id=>sheets.find(sheet=>sheet.id===id);
const initial=resolve(location.hash),initialSheet=sheetFor(initial);
let home=Math.max(0,chapters.indexOf(initialSheet?.dataset.parent||initial));

const end=chapters.length-1;
const artwork=shots.map(s=>s.querySelector('figure,#object,#ripple'));
const videos=shots.map(s=>s.querySelector('video'));
const onward=$('.onward'),sky=$('#sky');
const travel=['Siti web','Identità','Video e 3D','Social e pubblicità','Google e AI','Eventi','Progetti e bandi','Contatti','Inizio'];
const glows=[[169,56,28],[69,89,80],[130,68,31],[79,80,93],[121,79,51],[133,62,20],[147,70,25],[224,255,1],[52,74,63]];
const cold=[[35,55,115],[36,47,63],[77,27,19],[38,54,93],[46,44,55],[26,43,82],[57,27,24],[224,255,1],[22,52,55]];
let w,h,unit,stage=-1,pos=home,target=home,overlay=null;
let raf=0,last=0,clock=0,drawn=-1,lastPos=home,quality=1.65;
let stopped=reduced.matches||saver,wide=false,dead=false;
let dx=0,dy=0,mx=0,my=0,slowFrames=0,frames=0;
let trigger=null,returnNode=null,journey=null;
let wheelTimer=0,wheelStart=0;
const interactive='inert' in HTMLElement.prototype&&!!dialog.showModal;
const teardown=installIdeaBriefs();
const retries=new Map();
const players=createPlayers({water,portrait,blocked:video=>{
  if(stopped||overlay)return;
  const button=retries.get(video);
  button.textContent=video.error?'Riprova il film':'Avvia il film';
  button.hidden=false;
}});
players.videos.forEach(video=>{
  const button=document.createElement('button');
  button.type='button';button.className='tap-play';button.hidden=true;
  button.setAttribute('aria-controls',video.id);
  (video===water?ripple:video.closest('figure')).append(button);
  retries.set(video,button);
  button.onclick=()=>{
    if(stopped)stop(false);
    players.show(video,true);
  };
  video.addEventListener('playing',()=>{button.hidden=true});
});
const snaps=shots.map(()=>{
  const p=document.createElement('span');p.className='snap';p.setAttribute('aria-hidden','true');
  $('main').append(p);return p;
});
function schedule(){if(!dead&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}

const scenes=new Map();
const whenIdle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:850}):setTimeout(fn,110);
function warm(id){
  if(dead||scenes.has(id)||stopped||saver||reduced.matches)return;
  const stageCanvas=id===0?canvas:artwork[id].querySelector('canvas');
  const rec={node:stageCanvas,api:null,failed:false};
  scenes.set(id,rec);
  const module=id===0?import('./space-optic.js'):id===5?import('./citta.js'):import('./palco.js');
  module.then(m=>{
    if(dead)return;
    const init=()=>{
      if(dead)return;
      try{
        rec.api=id===0?m.createOptic(canvas,schedule):id===5?m.mountCity(stageCanvas):m.mountStage(stageCanvas);
        rec.failed=!rec.api;drawn=-1;schedule();
      }catch{rec.failed=true}
    };
    if(id===0)init();else whenIdle(init);
  }).catch(()=>{rec.failed=true});
}
function setup(){
  if(dialog.open)return;
  const old=unit?pos:home;
  w=root.clientWidth;h=innerHeight;unit=Math.max(h,420);
  root.style.setProperty('--length',Math.round(unit*end)+'px');
  snaps.forEach((s,i)=>s.style.top=i*unit+'px');
  if(!wide)scrollTo(0,Math.round(unit*old));
  pos=target=old;drawn=-1;schedule();
}
function syncLabel(){
  const label=stopped?'Riprendi':'Pausa';
  pause.querySelector('span').textContent=label;
  pause.title=label+' movimento';pause.setAttribute('aria-label',pause.title);

  body.classList.toggle('stopped',stopped);
}
function stop(value){
  stopped=value;syncLabel();
  if(value){players.show(null);retries.forEach(b=>b.hidden=true)}
  else{if(videos[stage])players.show(videos[stage],true);if([0,5,6].includes(stage))warm(stage)}
  const funding=$('[data-journey-toggle]');
  if(journey&&$('[data-funding-journey]').dataset.journeyPlaying===String(value))funding.click();
  drawn=-1;schedule();
}
pause.onclick=()=>stop(!stopped);
reduced.addEventListener('change',()=>{full(false);stop(reduced.matches||saver)});
$('#atelier-film-replay').onclick=()=>{water.currentTime=0;if(stopped)stop(false);players.show(water,true)};
function full(value){
  if(value===wide)return;
  const f=figures[stage],surface=f?.querySelector('.atelier-film-surface');
  if(!surface)return;
  const button=f.querySelector('[data-media-toggle]');
  const from=surface.getBoundingClientRect();
  surface.getAnimations().forEach(a=>a.cancel());
  wide=value;body.classList.toggle('wide',wide);
  $('header').inert=wide;$('footer nav').inert=wide;captions[stage].inert=wide;
  button.textContent=wide?'Chiudi':'Film intero';
  button.setAttribute('aria-expanded',String(wide));
  // Space adaptation of the licensed OSKEN cinema transition. The decoder
  // stays in its original element and keeps its position on both gestures.
  if(!stopped&&!reduced.matches){
    const to=surface.getBoundingClientRect();
    if(to.width&&to.height)surface.animate([
      {transformOrigin:'0 0',transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+from.width/to.width+','+from.height/to.height+')'},
      {transformOrigin:'0 0',transform:'none'}
    ],{duration:mobile()?360:460,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  if(!wide)button.focus({preventScroll:true});
  drawn=-1;schedule();
}
all('[data-media-toggle]').forEach(btn=>{
  btn.hidden=false;btn.onclick=()=>full(!wide);
});
function closePanel(restore=true){
  if(!overlay)return;
  dialog.close();
  $('aside').append(overlay);overlay=null;
  root.classList.remove('cinema-open');journey?.refresh();
  if(restore&&returnNode?.isConnected&&!returnNode.closest('[inert]'))returnNode.focus({preventScroll:true});
  returnNode=null;
  if(w!==root.clientWidth||h!==innerHeight)setup();
  schedule();
}
function openPanel(sheet,link){
  clearTimeout(wheelTimer);wheelTimer=0;
  full(false);
  if(dialog.open)closePanel(false);
  const source=link?.closest('aside')?shots[stage]?.querySelector('.choices a:last-child'):link;
  returnNode=source||$('.signature');overlay=sheet;
  dialog.setAttribute('aria-label',sheet.querySelector('h2').textContent);
  dialog.append(sheet);players.show(null);
  root.classList.add('cinema-open');journey?.refresh();dialog.showModal();dialog.scrollTop=0;
  if(!reduced.matches&&!stopped)dialog.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  dialog.querySelector('.dismiss').focus({preventScroll:true});
}
$('.dismiss').onclick=()=>closePanel();
dialog.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePanel()}};
function go(i,keyboard=false,instant=false){
  if(i<0||i>end)return;
  clearTimeout(wheelTimer);wheelTimer=0;
  full(false);closePanel(false);
  trigger=null;
  const local=!instant&&!reduced.matches&&!stopped&&Math.abs(i-pos)<1.17;
  if(!local){
    const old=stage;pos=target=i;
    if(old!==i&&!instant&&!stopped&&!reduced.matches)shots[i].animate([{opacity:.32},{opacity:1}],{duration:290,easing:'ease-out'});
  }
  scrollTo({top:i*unit,behavior:local?'smooth':'instant'});
  if(keyboard)trigger=i;
  drawn=-1;schedule();
}
function follow(hash,a,keyboard){
  const key=resolve(hash),sheet=sheetFor(key);
  if(sheet){
    if(sheet.dataset.parent&&chapters[stage]!==sheet.dataset.parent){
      go(chapters.indexOf(sheet.dataset.parent),false,true);change(chapters.indexOf(sheet.dataset.parent));
    }
    openPanel(sheet,a);
  }else go(chapters.indexOf(key),keyboard);
}
function change(i){
  if(stage===i)return;
  if(wide)full(false);
  stage=i;
  shots.forEach((s,j)=>{s.classList.toggle('current',i===j);s.inert=i!==j});
  links.forEach((a,j)=>{if(j+1===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  body.classList.toggle('light',i===7);body.dataset.scene=chapters[i];
  onward.href='#'+chapters[(i+1)%chapters.length];
  onward.querySelector('span').textContent=i===end?'Torna':i===0?'Scorri':'Dopo';
  onward.querySelector('b').textContent=travel[i];
  if(i===0||i===5||i===6)warm(i);
  if(i===4||i===5)whenIdle(()=>{if(stage===i)warm(i+1)});
  if(document.activeElement?.closest('[inert]'))pause.focus({preventScroll:true});
}

function project(i,distance){
  const shot=shots[i],caption=captions[i],film=artwork[i];
  const d=wide?(i===stage?0:1):distance;
  const mix=transition(d);
  shot.classList.toggle('blend',Math.abs(d)<.99);
  // A soft travelling cut keeps the two products distinct. A different
  // curve on the first cut leaves time for the front cell to separate.
  const leaving=d>0,from=leaving?i:i-1;
  const phase=leaving?d:1+d;
  const progress=from===0?ramp(phase,.36,.78):ramp(phase,.16,.84);
  const wipe=116-232*progress;
  const angle=from%2===0?169:191;
  const first=leaving?'black':'transparent',second=leaving?'transparent':'black';
  shot.style.maskImage=Math.abs(d)<1&&progress>0&&progress<1
    ?'linear-gradient('+angle+'deg,'+first+' '+(wipe-9)+'%,'+second+' '+(wipe+9)+'%)':'none';
  shot.style.opacity=Math.abs(d)>=1||leaving&&progress===1||!leaving&&progress===0?0:1;
  shot.style.zIndex=String(2*i+1);
  caption.style.opacity=mix.text;
  caption.style.transform=d?'translate3d(0,'+(-d*(d>0?14:3.2))+'svh,0)':'none';
  caption.inert=wide||mix.text<.18;
  film.style.transform=d?'translate3d(0,'+(mix.shift*6)+'svh,0) scale('+(i===0?1:mix.scale)+')':'none';
  const controls=film.querySelector('figcaption');
  if(controls)controls.style.opacity=1-ramp(Math.abs(d),.015,.19);
}
function blend(at){
  const from=Math.floor(at),to=Math.min(from+1,end),fraction=at-from;
  const active=new Set([Math.floor(lastPos),Math.ceil(lastPos),from,to]);
  active.forEach(i=>{if(i>=0&&i<=end)project(i,at-i)});
  lastPos=at;
  const color=stops=>stops[from].map((c,k)=>Math.round(c+(stops[to][k]-c)*fraction)).join(' ');
  sky.style.setProperty('--warm',color(glows));
  sky.style.setProperty('--cold',color(cold));
  sky.style.setProperty('--shift',Math.sin(at*1.6)*12+'%');
  $('footer').style.setProperty('--at',at/end);
}
function artworkFrame(i,dt){
  const rec=scenes.get(i);
  if(!rec?.api||rec.failed)return false;
  const canvas=rec.node;
  const distance=pos-i;
  let ok=true;
  try{
    if(i===0){
      const damp=1-Math.exp(-dt*.008);
      dx+=(mx-dx)*damp;dy+=(my-dy)*damp;
      ok=rec.api.render({w:screen.clientWidth,h:screen.clientHeight,time:clock,zoom:ramp(pos,.01,.89),dx,dy,ratio:quality});
      if(dt>0&&frames++<82&&dt>28)slowFrames++;
      if(frames===82&&slowFrames>15)quality=1.22;
    }else rec.api.draw(clock,distance);
  }catch{ok=false;rec.failed=true;rec.api.dispose();rec.api=null}
  canvas.parentElement.classList.toggle('rendered',ok);
  if(i===0)body.classList.toggle('webgl',ok);
  return ok;
}
function draw(now){
  raf=0;
  if(overlay||document.hidden)return;
  const dt=last?Math.min(64,now-last):16;last=now;
  const motion=!reduced.matches&&!stopped;
  target=clamp(scrollY/unit/end)*end;
  const delta=target-pos;
  pos=!motion||Math.abs(delta)<.001||Math.abs(delta)>1.35?target:pos+delta*(1-Math.exp(-dt/(mobile()?34:54)));
  const i=chapterAt(pos),moved=drawn!==pos;
  if(moved){
    drawn=pos;change(i);blend(motion?pos:i);
    if(!journey&&pos>6.2){
      journey=installFundingJourney();
      if(stopped&&!reduced.matches&&!saver)requestAnimationFrame(()=>{
        if(stopped&&$('[data-funding-journey]').dataset.journeyPlaying==='true')$('[data-journey-toggle]').click();
      });
    }
  }
  if(trigger===i&&!captions[i].inert&&Math.abs(pos-i)<.02){
    const title=shots[i].querySelector('h1,h2');title.tabIndex=-1;title.focus({preventScroll:true});trigger=null;
  }
  players.show(stopped?null:videos[i]);
  if(motion&&moved&&!saver){
    const step=pos-i;
    if(Math.abs(step)>.067){
      const near=i+Math.sign(step);
      if(videos[near])players.prepare(videos[near]);
      if(near===0||near===5||near===6)warm(near);
    }
  }
  let live=false;
  if(motion){
    clock+=dt*.001;
    for(const id of [0,5,6]){
      if(Math.abs(pos-id)<.88&&(i===id||moved))live=artworkFrame(id,dt)||live;
    }
  }
  if(live||pos!==target)schedule();
}
if(interactive){
  history.scrollRestoration='manual';
  root.classList.add('live');
  setup();syncLabel();root.dataset.entryState="ready";
  all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();follow(a.hash,a,e.detail===0);
  }));
  addEventListener('hashchange',()=>follow(location.hash||'#top',null,true));
  addEventListener('keydown',e=>{
    if(dialog.open)return;
    if(e.key==='Escape'){full(false)}
    if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    const step={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];
    if(step){e.preventDefault();go(Math.max(0,Math.min(end,stage+step)),true)}
  });
  // A single mouse wheel notch is shorter than half a chapter. Let the
  // native gesture finish, then align it, without cancelling trackpad input.
  const fine=matchMedia('(pointer:fine)');
  addEventListener('wheel',e=>{
    if(!fine.matches||dialog.open||e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    if(!wheelTimer)wheelStart=Math.round(pos);
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>{
      wheelTimer=0;
      if(dialog.open||wide||document.hidden)return;
      const at=scrollY/unit;
      const anchor=Math.round(at);
      const n=anchor===wheelStart&&Math.abs(at-anchor)*unit>42?anchor+Math.sign(at-anchor):anchor;
      if(Math.abs(at-n)>.001)go(Math.max(0,Math.min(end,n)));
    },145);
  },{passive:true});
  let resizing=0;
  addEventListener('resize',()=>{
    if(dialog.open)return;
    cancelAnimationFrame(resizing);
    resizing=requestAnimationFrame(()=>{
      if(wide)full(false);
      if(w!==root.clientWidth||Math.abs(h-innerHeight)>110)setup();
      else {h=innerHeight;drawn=-1;schedule()}
    });
  });
  addEventListener('scroll',()=>{
    if(dialog.open)return;
    if(wide&&Math.abs(scrollY/unit-pos)>.02)full(false);
    schedule();
  },{passive:true});
  const steer=ev=>{
    if(ev.pointerType!=='mouse'&&stage===0&&!stopped){
      mx=(ev.clientX/w-.5)*3.2;my=(ev.clientY/h-.33)*3.1;
    }
  };
  screen.addEventListener('pointerdown',steer,{passive:true});
  screen.addEventListener('pointermove',steer,{passive:true});
  for(const name of ['pointerup','pointercancel','pointerleave']){
    screen.addEventListener(name,ev=>{if(ev.pointerType!=='mouse')mx=my=0},{passive:true});
  }
  addEventListener('pointermove',ev=>{
    if(ev.pointerType==='mouse'&&stage===0&&!stopped){mx=ev.clientX/w*2-1;my=ev.clientY/h*2-1}
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){players.show(null);cancelAnimationFrame(raf);raf=0}
    else{last=0;schedule()}
  });
  addEventListener('pagehide',e=>{
    players.show(null);cancelAnimationFrame(raf);raf=0;
    if(!e.persisted){dead=true;scenes.forEach(rec=>rec.api?.dispose());clearTimeout(wheelTimer);players.dispose();journey?.dispose();teardown()}
  });
  addEventListener('pageshow',e=>{if(e.persisted){drawn=-1;setup()}});
  document.fonts.ready.then(setup);
  if(initialSheet)requestAnimationFrame(()=>{change(home);openPanel(initialSheet,null)});
  schedule();
}
