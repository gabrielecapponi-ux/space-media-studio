// The film and the order flow run independently. No wheel/touch interception.
export function mountFestival(reduce, signal) {
  const film = document.querySelector('#festival-film');
  const controls = document.querySelector('.film-strip');
  const btn = controls.querySelector('button');
  const bar = controls.querySelector('.film-track');
  const stop = document.querySelector('#truck');
  const save = navigator.connection?.saveData || matchMedia('(prefers-reduced-data: reduce)').matches;
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal});
  const compact = matchMedia('(max-width: 760px)').matches;
  const base = compact ? 'strada-mobile' : 'strada';
  const clock = controls.querySelector(".film-clock");
  let hdr = !save && matchMedia('(dynamic-range: high)').matches &&
    !!film.canPlayType('video/mp4; codecs="hvc1.2.4.L120.B0"');
  const source = () => './festival/' + base + (hdr ? '-hdr' : '') + '.mp4';
  let wantsPlay = !save && !reduce.matches;
  let visible = false, explicit = false, frame = 0, pending = false, sequence = 0;
  let globalPause = false;
  const paths = {play:'M7 4 20 12 7 20Z',pause:'M6 4H10V20H6ZM14 4H18V20H14Z', replay:'M12 3a9 9 0 1 1-9 10h3a6 6 0 1 0 2-5L11 11H2V2l4 4q2-3 6-3'};
  function action(state,label) {
    btn.querySelector('span').textContent = label;
    btn.querySelector('path').setAttribute('d',paths[state]);
  }
  function progress() {
    cancelAnimationFrame(frame);
    const pct = film.duration ? film.currentTime / film.duration : 0;
    const time='0:'+String(Math.floor(film.currentTime)).padStart(2,'0');
    if(clock.textContent!==time)clock.textContent=time;
    bar.style.setProperty('--pos',Math.min(pct,1)*100+'%');
    if (!film.paused && visible && !document.hidden) frame=requestAnimationFrame(progress);
  }
  function playable() {
    return visible && !document.hidden && !document.querySelector('dialog[open]') &&
      !globalPause && (!reduce.matches || explicit) && wantsPlay;
  }
  function sync() {
    if (!playable()) {
      if (!film.paused || pending) {sequence++; pending=false; film.pause();}
      progress();
      return;
    }
    if (pending || !film.paused) return;
    if (!film.getAttribute('src') || film.error) film.src=source();
    film.muted=true;
    pending=true;
    const run=++sequence;
    film.play().then(()=>{
      if (run===sequence) pending=false;
    }).catch(err=>{
      if (run!==sequence || signal.aborted) return;
      pending=false;
      if (film.error || err.name==='NotSupportedError') {failure();return;}
      wantsPlay=false;
      action('play',film.currentTime?'Riprendi':'Guarda il film');
    });
  }
  function failure() {
    sequence++;pending=false;
    if (hdr) {hdr=false;film.src=source();sync();return;}
    wantsPlay=false;
    film.removeAttribute('src');film.load();
    action('play','Riprova');
  }
  function play() {
    explicit=true;wantsPlay=true;
    if (globalPause) document.querySelector('#toggle-motion').click();
    if (film.ended) film.currentTime=0;
    sync();
  }
  on(film,'error',()=>{if(film.error)failure()});
  on(film,'play',()=>{action('pause','Pausa'); progress();});
  on(film,'playing',()=>{if(!playable())sync();else progress()});
  on(film,'pause',()=>{if(!film.ended)action('play',film.currentTime?'Riprendi':'Guarda il film');progress()});
  on(film,'ended',()=>{wantsPlay=false;action('replay','Rivedi');progress()});
  on(btn,'click',()=>{
    if(!film.paused || pending) {wantsPlay=false;sync();}
    else play();
  });
  controls.hidden=false;
  const exposure=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=.18;
    sync();
  },{threshold:[0,.18],rootMargin:'-80px 0px 0px'});
  exposure.observe(film);
  const dock=document.querySelector('.mobile-quick-nav');
  const nav=new IntersectionObserver(([e])=>{
    if(dock && !dock.contains(document.activeElement))dock.toggleAttribute('data-home', e.isIntersecting);
  },{rootMargin:'-115px 0px 0px'});
  nav.observe(document.querySelector('.film-hero'));
  const atStop=new IntersectionObserver(([e])=>{
    if(dock && !dock.contains(document.activeElement))dock.toggleAttribute('data-stop',e.isIntersecting);
  },{rootMargin:'-80px 0px -15% 0px'});
  atStop.observe(stop);
  const dialogs=new MutationObserver(sync);
  for(const d of document.querySelectorAll('dialog')) dialogs.observe(d,{attributes:true,attributeFilter:['open']});
  on(document,'visibilitychange',sync);
  on(window,'pageshow',sync);
  on(reduce,'change',()=>{explicit=false;if(reduce.matches)wantsPlay=false;sync()});

  // Keep the poster, scene selector and event enquiry usable without WebGL.
  const places=['Festival','Al parco','Festa privata'];
  const tabs=[...stop.querySelectorAll('[data-ms-shot]')];
  const poster=stop.querySelector('.ms-model-fallback');
  const loadButton=stop.querySelector('.ms-load');
  const mail=stop.querySelector('.ms-contact');
  let viewer=null,loading=false;
  function select(index){
    stop.dataset.place=String(index);
    tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)));
    poster.src='./festival/evento'+index+'.webp';
    poster.alt=['Mr Smeet al festival','Il truck nel parco','Il truck a una festa privata'][index];
    const topic='Food truck Mr Smeet · '+places[index];
    const message='Ciao Mr Smeet!\nAvete il truck disponibile per il mio evento?\n\n'+
      'Evento — '+places[index]+'\nData e orari — \nLuogo — \nPersone previste — \nNome e telefono — \n\nGrazie!';
    mail.href='mailto:Mrsmeetburger@gmail.com?subject='+encodeURIComponent(topic)+'&body='+encodeURIComponent(message);
    viewer?.change(index);
  }
  select(0);
  stop.querySelector('.ms-shots').hidden=false;
  tabs.forEach((b,i)=>on(b,'click',()=>{if(stop.dataset.place!==String(i))select(i)}));
  async function load(){
    if (loading || viewer) return;
    loading=true;
    loadButton.hidden=true;
    try{
      const {mountTruck}=await import('./smeet-truck.js');
      if(!signal.aborted)viewer=await mountTruck(stop,signal,reduce);
    }catch{
      loadButton.textContent='Riprova';
      loadButton.hidden=false;
    }finally{loading=false}
  }
  loadButton.hidden=false;
  on(loadButton,'click',load);
  const near=new IntersectionObserver(([e])=>{
    if(!e.isIntersecting)return;
    near.disconnect();
    if(!save && !reduce.matches && !globalPause)load();
  },{rootMargin:'260px 0px'});
  near.observe(stop);
  return {
    setPaused(value){globalPause=value;sync()},
    replay(){
      window.scrollTo({top:0,behavior:'instant'});
      btn.focus({preventScroll:true});
      if(film.readyState)film.currentTime=0;
      play();
    },
    dispose(){
      sequence++;film.pause();cancelAnimationFrame(frame);
      exposure.disconnect();nav.disconnect();atStop.disconnect();near.disconnect();dialogs.disconnect();
      viewer?.dispose();
    }
  };
}
