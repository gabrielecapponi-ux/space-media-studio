import {installIdeaBriefs} from './idea-briefs.js';
import {installFundingJourney} from './funding-journey.js';
import {createPlayers} from './space-media.js';
import {chapters,chapterAt,clamp,ramp,turn} from './space-motion.js';

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,body=document.body;
const shots=chapters.map(id=>document.getElementById(id));
const captions=shots.map(s=>s.querySelector('.text')),figures=shots.map(s=>s.querySelector('figure'));
const links=all('footer nav a'),dialog=$('#panel'),sheets=all('.sheet');
const pause=$('#pause'),screen=$('#object'),canvas=$('#sign'),water=$('#atelier-film'),ripple=$('#ripple');
const intro=$('#studio'),entry=$('#entry'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-width:760px) and (orientation:portrait)');
const upright=matchMedia('(max-width:760px) and (orientation:portrait),(max-aspect-ratio:4/5)');
const saver=!!navigator.connection?.saveData;
const aliases={inizio:'top',main:'top',concepts:'services',identita:'brand',campagne:'campaign',bandi:'funding',contatti:'contact'};
const resolve=hash=>aliases[hash.slice(1)]||hash.slice(1);
const mobile=()=>upright.matches;
const sheetFor=id=>sheets.find(sheet=>sheet.id===id);
const initial=resolve(location.hash),initialSheet=sheetFor(initial);
let home=Math.max(0,chapters.indexOf(initialSheet?.dataset.parent||initial));
let w,h,unit,bounds=[],stage=-1,pos=home,target=home,overlay=null,lastTurn=null;
let raf=0,last=0,clock=0,entryStart=-1,introTimer=0;
let stopped=reduced.matches||saver,wide=false,opening=false,optic,loading=false,dead=false;
let dx=0,dy=0,mx=0,my=0,quality=1.6,slowFrames=0,frames=0;
let trigger=null,returnNode=null,journey=null,drawn=-1;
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
function setup(){
  if(dialog.open)return;
  const old=unit?Math.min(6,Math.max(0,scrollY/unit)):home;
  w=root.clientWidth;h=innerHeight;
  unit=Math.max(h,440);
  root.style.setProperty('--length',Math.round(unit*6)+'px');
  snaps.forEach((s,i)=>s.style.top=(i*unit)+'px');
  bounds=figures.map(f=>f?{
    x:w/2-f.offsetLeft-f.offsetWidth/2,
    y:h*.49-f.offsetTop-f.offsetHeight/2,
    k:Math.min(w*.90/f.offsetWidth,h*.72/f.offsetHeight)
  }:null);
  if(!wide)scrollTo(0,Math.round(unit*old));
  pos=target=old;drawn=-1;schedule();
}
function getOptic(){
  if(loading||optic||dead||saver||reduced.matches)return;
  loading=true;
  import('./space-optic.js').then(({createOptic})=>{
    if(!dead)optic=createOptic(canvas,schedule);
    schedule();
  }).catch(()=>{body.classList.remove('webgl')});
}
function finish(skip=false){
  if(!opening)return;
  opening=false;clearTimeout(introTimer);entry.pause();
  if(!skip){$('#pct').value='100%';$('#loadLine').style.transform='scaleX(1)'}
  all('header,main,footer,.skip').forEach(el=>el.inert=false);
  intro.inert=true;intro.style.pointerEvents='none';
  if(document.activeElement===$('#skip'))$('.signature').focus({preventScroll:true});
  if(skip)intro.hidden=true;
  entryStart=skip?-1:performance.now();
  function hide(){
    intro.style.opacity=0;
    setTimeout(()=>{intro.hidden=true;entry.removeAttribute('src');entry.load()},350);
  }
  if(skip)hide();else setTimeout(hide,100);
  root.dataset.entryState='ready';
  if(!saver&&!stopped)getOptic();
  schedule();
}
function start(){
  const shouldStart=root.classList.contains('starting')&&!stopped&&!location.hash;
  root.classList.remove('starting');
  if(!shouldStart){root.dataset.entryState='ready';getOptic();return}
  try{sessionStorage.setItem('space-v2','1')}catch{}
  opening=true;intro.hidden=false;root.dataset.entryState='loading';
  all('header,main,footer,.skip').forEach(el=>el.inert=true);
  entry.poster=import.meta.env.BASE_URL+(mobile()?'images/studio-cinema-20261112-portrait.webp':'images/studio-cinema-20261112-desktop.webp');
  entry.src=import.meta.env.BASE_URL+(mobile()?'films/space-opening-portrait.mp4':'films/space-opening-hd.mp4');
  entry.muted=true;
  entry.addEventListener('ended',()=>finish(),{once:true});
  entry.addEventListener('error',()=>finish(true),{once:true});
  entry.addEventListener('playing',getOptic,{once:true});
  $('#skip').onclick=()=>finish(true);
  introTimer=setTimeout(()=>finish(true),4900);
  entry.play().catch(()=>{if(!document.hidden)finish(true)});
}
function syncLabel(){
  const label=stopped?'Riprendi':'Pausa';
  pause.querySelector('span').textContent=label;
  pause.title=label+' movimento';pause.setAttribute('aria-label',pause.title);
  $('#glyph').setAttribute('d',stopped?'M12 9 23 16 12 23Z':'M11 10h3v12h-3zm7 0h3v12h-3z');
  body.classList.toggle('stopped',stopped);
}
function stop(value){
  stopped=value;syncLabel();
  if(value){players.show(null);finish(true);retries.forEach(b=>b.hidden=true)}
  else{getOptic();if(stage>=1&&stage<=4)players.show(players.videos[stage],true)}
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
  button.textContent=wide?'Chiudi':'Ingrandisci';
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
  if(dialog.open)closePanel(false);
  returnNode=link||$('.signature');overlay=sheet;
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
  if(i<0||i>6)return;
  clearTimeout(wheelTimer);wheelTimer=0;
  finish(true);full(false);closePanel(false);
  trigger=null;
  const local=!instant&&!reduced.matches&&!stopped&&Math.abs(i-pos)<1.17;
  if(!local){
    const old=stage;pos=target=i;
    if(old!==i&&!instant&&!stopped&&!reduced.matches)shots[i].animate([{opacity:.25},{opacity:1}],{duration:300,easing:'ease-out'});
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
  body.classList.toggle('light',i===5);body.dataset.scene=chapters[i];$('.dial span').textContent='0'+i;
  if(document.activeElement?.closest('[inert]'))pause.focus({preventScroll:true});
}
function project(i,m,dir){
  const f=figures[i],c=captions[i],d=bounds[i];
  const amount=wide?0:m;
  c.style.opacity=1-ramp(amount,.02,.69);
  c.style.transform=amount?'translate3d(0,'+(-dir*amount*6)+'vh,0)':'none';
  c.inert=wide||amount>.62;
  if(!f)return;
  f.style.transform=amount?'perspective(1300px) translate3d('+(d.x*amount)+'px,'+(d.y*amount)+'px,0) rotateX('+(-dir*5*Math.sin(Math.PI*amount))+'deg) scale('+(1+(d.k-1)*amount)+')':'none';
  shots[i].style.setProperty('--edge',1-ramp(amount,0,.32));
  shots[i].classList.toggle('curve',amount>0);
  f.querySelector('figcaption').inert=!wide&&amount>.36;
}
function blend(t){
  if(lastTurn&&lastTurn.from!==t?.from){
    for(const n of [lastTurn.from,lastTurn.to]){
      shots[n].classList.remove('blend','iris');
      shots[n].style.clipPath='';project(n,0,1);
    }
  }
  if(t){
    if(lastTurn?.from!==t.from){
      shots[t.from].classList.add('blend');shots[t.to].classList.add('blend','iris');
    }
    const r=t.iris*Math.hypot(w*.5,h*.51)*1.12;
    shots[t.to].style.clipPath='circle('+r+'px at 50% 49%)';
    project(t.from,t.out,1);project(t.to,t.to===6?0:t.into,-1);
  }
  lastTurn=t;
}
function renderSign(dt,now,motion,cut){
  const atTop=stage===0,tail=stage===6;
  const radius=cut?cut.iris*Math.hypot(w*.5,h*.51)*1.12:0;
  const crossing=radius>3&&cut.iris<.96;
  const through=atTop&&motion?ramp(pos,.032,.615):0;
  screen.hidden=!(atTop||tail||crossing)||through===1;
  if(screen.hidden)return false;
  screen.classList.toggle('tail',tail);
  screen.classList.toggle('crossing',crossing);
  screen.style.opacity=crossing?ramp(radius,3,40)*(1-ramp(cut.iris,.84,.96)):1-ramp(through,.85,1);
  if(motion)clock+=dt;
  const phase=clock/1000,damp=1-Math.exp(-dt*.008);
  dx+=(mx-dx)*damp;dy+=(my-dy)*damp;
  const enter=entryStart<0||!motion||pos>.17?1:1-Math.pow(1-clamp((now-entryStart)/1030),4);
  const pitch=motion?dy*.24+.09*Math.cos(phase*.65):0;
  const yaw=motion?dx*.31+Math.sin(phase*.83)*.125:0;
  const twist=tail?.92+Math.sin(phase*.65)*.11:Math.cos(phase*.49)*.094;
  const explode=clamp(.24+.2*Math.sin(phase*.88)+through*1.76+Math.abs(dx)*.24+(tail?.3:0));
  let rendered=false;
  if(optic&&!reduced.matches){
    try{rendered=optic.render({w,h,mobile:mobile(),enter,zoom:through,pitch,yaw,twist,explode,tail,
      radius:crossing?radius:0,spin:cut?cut.iris*1.27+cut.from:0,ratio:quality})}
    catch{optic.dispose();optic=null}
  }
  body.classList.toggle('webgl',!!rendered);
  if(!rendered)$('#still').style.transform='rotate('+(-13+through*36)+'deg) scale('+(1+through*through*12)+')';
  if(motion&&rendered&&!crossing&&dt>0&&frames++<75&&dt>25)slowFrames++;
  if(frames===75&&slowFrames>18)quality=1.12;
  return !!(motion&&rendered&&!crossing);
}
function draw(now){
  raf=0;
  if(overlay||document.hidden)return;
  const dt=last?Math.min(64,now-last):16;last=now;
  if(opening){
    const f=entry.duration?clamp(entry.currentTime/entry.duration):0;
    $('#pct').value=Math.floor(f*99)+'%';$('#loadLine').style.transform='scaleX('+f+')';schedule();return;
  }
  const motion=!reduced.matches&&!stopped;
  target=clamp(scrollY/unit/6)*6;
  const delta=target-pos;
  pos=!motion||Math.abs(delta)<.001||Math.abs(delta)>1.35?target:pos+delta*(1-Math.exp(-dt/(mobile()?33:56)));
  const i=chapterAt(pos,motion),showWater=motion&&pos>.266&&pos<.91;
  const cut=motion&&!wide?turn(pos):null;
  const moved=drawn!==pos;
  if(moved){
    drawn=pos;
    change(i);blend(cut);
    if(!journey&&pos>4.18){
      journey=installFundingJourney();
      if(stopped&&!reduced.matches&&!saver)requestAnimationFrame(()=>{
        if(stopped&&$('[data-funding-journey]').dataset.journeyPlaying==='true')$('[data-journey-toggle]').click();
      });
    }
    if(i===0){
      const p=motion?ramp(pos,.02,.28):0;
      captions[0].style.opacity=1-p;
      captions[0].inert=p>.72;
      captions[0].style.transform='translate3d(0,'+(-p*12)+'vh,0)';
    }else if(!cut)project(i,i===1&&motion?1-ramp(pos,.745,1):0,-1);
    body.classList.toggle('shade',motion&&!wide&&((pos>.196&&pos<.912)||(pos>4.35&&pos<4.67)||(pos>5.33&&pos<5.68)));
    $('footer').style.setProperty('--at',pos/6);
    ripple.hidden=!showWater;
    if(showWater){
      const r=ramp(pos,.315,.565);
      ripple.style.clipPath='circle('+r*76+'vmax at '+(50+(mobile()?0:9)*(1-r))+'% '+(50-(mobile()?11:0)*(1-r))+'%)';
      ripple.style.opacity=1-ramp(pos,.758,.91);
      $('#atelier-film-replay').hidden=pos<.5||pos>.755;
    }
  }
  if(trigger===i&&!captions[i].inert&&Math.abs(pos-i)<.02){
    const title=shots[i].querySelector('h1,h2');title.tabIndex=-1;title.focus({preventScroll:true});trigger=null;
  }
  const active=showWater?water:shots[i].querySelector('video');
  players.show(stopped?null:active);
  if(motion&&moved&&!saver){
    if(pos>.055&&pos<.265)players.prepare(water);
    else if(pos>.49&&pos<.855)players.prepare(players.videos[1]);
    else if(i>=1&&i<4&&pos-i>.145&&pos-i<.5)players.prepare(players.videos[i+1]);
  }
  if(renderSign(dt,now,motion,cut)||pos!==target)schedule();
}
if(interactive){
  history.scrollRestoration='manual';
  root.classList.add('live');
  setup();start();syncLabel();
  all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();follow(a.hash,a,e.detail===0);
  }));
  addEventListener('hashchange',()=>follow(location.hash||'#top',null,true));
  addEventListener('keydown',e=>{
    if(dialog.open)return;
    if(e.key==='Escape'){full(false);finish(true)}
    if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    const step={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];
    if(step){e.preventDefault();go(Math.max(0,Math.min(6,stage+step)),true)}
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
      if(Math.abs(at-n)>.001)go(Math.max(0,Math.min(6,n)));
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
    if(opening&&scrollY>3)finish(true);
    schedule();
  },{passive:true});
  addEventListener('pointermove',ev=>{
    if(ev.pointerType==='mouse'&&(stage===0||stage===6)&&!stopped){mx=ev.clientX/w*2-1;my=ev.clientY/h*2-1}
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){entry.pause();players.show(null);cancelAnimationFrame(raf);raf=0}
    else{last=0;if(opening)entry.play().catch(()=>finish(true));schedule()}
  });
  addEventListener('pagehide',e=>{
    players.show(null);cancelAnimationFrame(raf);raf=0;
    if(!e.persisted){dead=true;optic?.dispose();players.dispose();journey?.dispose();teardown()}
  });
  addEventListener('pageshow',e=>{if(e.persisted){drawn=-1;setup()}});
  document.fonts.ready.then(setup);
  if(initialSheet)requestAnimationFrame(()=>{change(home);openPanel(initialSheet,null)});
  schedule();
}else root.classList.remove('starting');
