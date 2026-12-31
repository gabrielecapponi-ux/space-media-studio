export const clamp=t=>Math.max(0,Math.min(1,t));
export function ease(t) {
  t=clamp(t);
  return t*t*(3-2*t);
}
export const ramp=(t,a,b)=>ease((t-a)/(b-a));
export const chapters=['top','web','brand','motion','campaign','funding','contact'];
export const chapterAt=(pos,motion)=>motion && pos<1 ? +(pos>=.76) : Math.round(pos);
export function turn(pos) {
  const from=Math.floor(pos),fraction=pos-from;
  if(from<1||from>5||fraction<=.115||fraction>=.885)return null;
  return {from,to:from+1,out:ramp(fraction,.115,.427),into:1-ramp(fraction,.573,.885),
    iris:ramp(fraction,.32,.68)};
}
export function selectSource(video,portrait,limited,small) {
  const d=video.dataset;
  if(portrait)return limited&&d.srcTouch?d.srcTouch:d.srcMobile;
  if(limited&&d.srcCompact)return d.srcCompact;
  return small&&d.srcHd?d.srcHd:d.srcDesktop;
}
