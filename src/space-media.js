import {selectSource} from './space-motion.js';
import {limitedFilmBandwidth} from './film-delivery.js';

export function createPlayers({water,portrait,blocked}) {
  const videos=[water,...document.querySelectorAll('video[data-atelier-media]')];
  const base=import.meta.env.BASE_URL;
  const connection=navigator.connection;
  let active=null,prepared=null,request=0,cleanup=0;
  // Do not tear down a decoder mid-gesture. A quick reversal can reuse it.
  function trimLater(){
    if(!portrait.matches&&innerWidth>=980)return;
    clearTimeout(cleanup);
    cleanup=setTimeout(()=>{
      for(const v of videos)if(v!==active&&v!==prepared&&v.hasAttribute('src'))free(v);
    },760);
  }
  function constrained(){
    return limitedFilmBandwidth(7) || connection?.saveData || (portrait.matches && (innerWidth<=440||!connection?.downlink));
  }
  function source(video){
    if(video===water){
      if(portrait.matches)return constrained()?'./films/director-water-mobile.mp4':'./films/flagship-water-mobile.mp4';
      return limitedFilmBandwidth(15)||innerWidth<1500?'./films/flagship-water-hd.mp4':'./films/flagship-water-desktop.mp4';
    }
    return selectSource(video,portrait.matches,constrained(),innerWidth<1450||limitedFilmBandwidth(14));
  }
  function free(video){
    if(!video||!video.hasAttribute('src'))return;
    video.pause();video.classList.remove('decoded');
    video.removeAttribute('src');video.load();
  }
  function load(video){
    if(!video)return;
    const url=new URL(base+source(video).slice(2),document.baseURI).href;
    if(video.src===url&&!video.error)return;
    video.classList.remove('decoded');
    video.muted=true;
    video.preload='auto';
    video.src=url;
    video.load();
  }
  function prepare(video){
    if(!video||video===active||video===prepared||document.hidden||connection?.saveData)return;
    trimLater();
    load(video);
    prepared=video;
  }
  function play(video,retry=true){
    const id=++request;
    load(video);video.muted=true;
    video.play()?.catch(e=>{
      if(id!==request||active!==video||e.name==='AbortError'||document.hidden)return;
      // WebKit can reject muted video while the preceding mask still covers it.
      // Retry once after the handoff, then leave a labelled, direct gesture.
      blocked(video);
      if(retry&&e.name==='NotAllowedError')setTimeout(()=>{
        if(request===id&&active===video&&video.paused&&!document.hidden)play(video,false);
      },300);
    });
  }
  for(const video of videos){
    video.addEventListener('playing',()=>{if(video!==active){video.pause();return}video.classList.add('decoded')});
    video.addEventListener('error',()=>{
      video.classList.remove('decoded');
      if(video===active&&video.hasAttribute('src')&&!document.hidden)blocked(video);
    });
  }
  function show(video,manual=false){
    if(video===active&&!manual)return;
    request++;
    const old=active;active=video;
    if(old&&old!==video)old.pause();
    if(video){
      if(prepared===video)prepared=null;
      play(video,!manual);
      // Keep at most the current and neighbouring player on narrow screens.
      if(old&&old!==video&&old!==prepared){
        prepared=old;
      }
    }
    trimLater();
  }
  function refresh(){
    if(active)play(active);
    if(prepared)free(prepared);
    prepared=null;
  }
  portrait.addEventListener('change',refresh);
  return {show,prepare,videos,refresh,dispose(){
    clearTimeout(cleanup);request++;active=null;portrait.removeEventListener('change',refresh);videos.forEach(free);
  }};
}
