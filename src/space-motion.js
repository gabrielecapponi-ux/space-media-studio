export const clamp=t=>Math.max(0,Math.min(1,t));
export function ease(t) {
  t=clamp(t);
  return t*t*(3-2*t);
}
export const ramp=(t,a,b)=>ease((t-a)/(b-a));
export const chapters=['top','web','brand','motion','campaign','search','events','funding','contact'];
export const chapterAt=pos=>Math.max(0,Math.min(chapters.length-1,Math.round(pos)));
export function transition(distance){
  const k=Math.abs(distance);
  const out=distance>0;
  const amount=ramp(k,.02,.94);
  return {
    text:1-ramp(k,.12,.485),
    shift:amount*(out?-1:1),
    scale:out?1+amount*.25:1+.13*amount*(1-amount)
  };
}
export function selectSource(video,portrait,limited,small) {
  const d=video.dataset;
  if(portrait)return limited&&d.srcTouch?d.srcTouch:d.srcMobile;
  if(limited&&d.srcCompact)return d.srcCompact;
  return small&&d.srcHd?d.srcHd:d.srcDesktop;
}
