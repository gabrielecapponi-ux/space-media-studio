import {makeStage,views} from './palco.js';
import {MathUtils} from 'three';
const {clamp,smoothstep}=MathUtils;
export async function mountTruck(section,signal,reduce){
 const canvas=section.querySelector('canvas'),poster=section.querySelector('img');
 const field=canvas.parentElement,shots=section.querySelector('.ms-angles'),controls=section.querySelector('.ms-controls');
 const status=section.querySelector('[data-ms-message]');
 const stage=await makeStage(canvas);
 if(signal.aborted){stage.dispose();throw Error('Page closed')}
 let target=views[0].slice(),pose=target.slice(),shot=0,raf=0,then=0,active=false,drag=null,stopped=false,lost=false,visible=false;
 let scenario=Number(section.dataset.place||0),time=0,lastPaint=0;
 const quiet=()=>reduce.matches||document.body.classList.contains('motion-paused');
 const hint='Trascina il truck o scegli una vista.';
 if(!quiet()){pose[0]-=.42;pose[1]+=.088;pose[2]+=.62}
 function render(){
  stage.show(time,scenario,pose,smoothstep(time,.08,.92),Math.sin(Math.PI*smoothstep(time,.75,2.4)));
  if(!visible){visible=true;canvas.style.visibility='';poster.hidden=true;controls.hidden=false;status.textContent=hint}
 }
 function step(now){
  raf=0;if(!active||lost||document.hidden||stopped||document.querySelector('dialog[open]'))return;
  if(!drag&&lastPaint&&now-lastPaint<28&&time<4.2&&!quiet()){raf=requestAnimationFrame(step);return}
  lastPaint=now;
  const dt=then?clamp((now-then)*.001,.001,.12):.016;then=now;
  time=quiet()?4.21:Math.min(4.21,time+dt);
  const blend=quiet()?1:1-Math.exp(-dt*(drag?28:6.7));
  let more=false;
  for(let i=0;i<pose.length;i++){
   const delta=target[i]-pose[i];
   if(Math.abs(delta)>.0005){pose[i]+=delta*blend;more=true}else pose[i]=target[i];
  }
  render();
  if((more||time<4.2)&&!quiet())raf=requestAnimationFrame(step);
 }
 function update(){
  if(!raf&&active&&!lost&&!document.hidden&&!stopped){then=0;raf=requestAnimationFrame(step)}
 }
 function resize(){
  const w=field.clientWidth,h=field.clientHeight;if(!w||!h)return;
  const d=Math.min(Math.max(1.38,window.devicePixelRatio||1),1.88,Math.sqrt(1500000/(w*h)));
  stage.resize(Math.round(w*d),Math.round(h*d));update()
 }
 function choose(index){
  shot=index;target=views[index].slice();
  target[0]=pose[0]+Math.atan2(Math.sin(target[0]-pose[0]),Math.cos(target[0]-pose[0]));
  for (const b of shots.children)b.setAttribute('aria-pressed',String(+b.dataset.view===shot));
  update();
 }
 function rotate(delta){target[0]+=delta;update()}
 function on(el,ev,fn){el.addEventListener(ev,fn,{signal})}
 for(const btn of controls.querySelectorAll('[data-turn]'))on(btn,'click',()=>rotate(+btn.dataset.turn*Math.PI/6));
 for(const btn of shots.children)on(btn,'click',()=>choose(+btn.dataset.view));
 on(canvas,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:pose[0],e:pose[1]};
 });
 on(canvas,'pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  target[0]=drag.a-(e.clientX-drag.x)*Math.PI*1.72/field.clientWidth;
  if(e.pointerType!=='touch')target[1]=clamp(drag.e+(e.clientY-drag.y)*.005,.06,.65);
  update()
 });
 function end(){drag=null}
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(canvas,ev,end);
 on(window,'blur',end);
 on(canvas,'keydown',e=>{
  if(e.key==='Home')choose(0);
  else if(['ArrowRight','ArrowLeft'].includes(e.key))rotate(e.key==='ArrowRight'?.32:-.32);
  else return;
  e.preventDefault();
 });
 const resizeObs=new ResizeObserver(resize);
 const visibleObs=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active)update();else end()});
 const ui=new MutationObserver(update);ui.observe(document.body,{attributes:true,attributeFilter:['class']});
 for(const d of document.querySelectorAll('dialog'))ui.observe(d,{attributes:true,attributeFilter:['open']});
 on(document,'visibilitychange',update);on(reduce,'change',update);
 on(canvas,'webglcontextlost',e=>{
  e.preventDefault();lost=true;visible=false;
  canvas.style.visibility='hidden';poster.hidden=false;controls.hidden=true;status.textContent='Scegli lo scenario per il tuo evento.';
 });
 on(canvas,'webglcontextrestored',()=>{
  lost=false;time=0;status.textContent=hint;resize();update()
 });
 canvas.style.visibility='hidden';canvas.hidden=false;resize();resizeObs.observe(field);visibleObs.observe(field);
 return {change(index){scenario=index;time=0;choose(0);pose=views[0].slice();if(!quiet())pose[0]+=.21;update()},
 dispose(){
  stopped=true;cancelAnimationFrame(raf);resizeObs.disconnect();visibleObs.disconnect();ui.disconnect();stage.dispose()
 }};
}