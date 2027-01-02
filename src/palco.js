// Travelling shot through a temporary lighting installation. Positions and
// light targets share the same camera. Nothing here needs a video decoder.
export function mountStage(canvas) {
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)return null;
  const {sin,cos,PI}=Math, tau=2*PI;
  const white=[244,241,222],amber=[255,124,23],lime=[220,251,43];
  let seed=3814;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const rgba=(c,a)=>'rgba('+c.join(',')+','+a+')';
  const surfaces=[];
  function layer(w,h,render){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;surfaces.push(c);
    render(c.getContext('2d'),w,h);
    return c;
  }
  const grain=layer(256,256,(g,w,h)=>{
    const data=g.createImageData(w,h);
    for(let i=0;i<data.data.length;i+=4){
      const value=rand()>.5?0:255;
      data.data.set([value,value,value,rand()*10],i);
    }
    g.putImageData(data,0,0);
  });
  const noise=c.createPattern(grain,'repeat');
  const floor=layer(300,152,(g,w,h)=>{
    for(let i=0;i<1300;i++){
      g.fillStyle=rand()<.22?'#a897830f':'#0905042b';
      g.fillRect(w*rand(),h*rand(),rand()*85,rand()*2);
    }
  });
  const texture=c.createPattern(floor,'repeat');
  const light=[white,amber,lime].map(rgb=>({
    flare:layer(128,128,g=>{
      const v=g.createRadialGradient(64,64,0,64,64,64);
      for(const [at,value] of [[0,1],[.025,.85],[.08,.44],[.21,.17],[.53,.036],[1,0]])v.addColorStop(at,rgba(rgb,value));
      g.fillStyle=v;g.fillRect(0,0,128,128);
    }),
    shaft:rgb!==lime&&layer(128,384,(g,w,h)=>{
      const data=g.createImageData(w,h);
      const streak=Array.from({length:128},()=>.89+rand()*.16);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const s=y/h,r=(x-64)/64,spread=.056+.94*s,k=r/spread;
        if(Math.abs(k)>=1)continue;
        const beam=(Math.exp(-k*k*32)*.65 + Math.exp(-k*k*3.5)*.24 + Math.exp(-k*k*5)*.11)*
          Math.pow(1-s,.83)*streak[Math.floor(k*63+64)];
        const i=(y*w+x)*4;
        data.data[i]=rgb[0];data.data[i+1]=rgb[1];data.data[i+2]=rgb[2];data.data[i+3]=255*beam;
      }
      g.putImageData(data,0,0);
    })
  }));
  let w=0,h=0,dead=false;
  function draw(timeSeconds,progress=0){
    if(dead)return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const dpr=Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(1350000/(width*height)));
    const tw=Math.round(width*dpr),th=Math.round(height*dpr);
    if(w!==tw||h!==th){
      canvas.width=w=tw;canvas.height=h=th;
    }
    const t=timeSeconds,travel=.205*sin(t*.23)+progress*.27;
    const ca=cos(travel),sa=sin(travel),eye=1.96+.34*cos(t*.27)+.6*progress;
    const focal=h*Math.min(1.23,.9+w/h*.27),dist=21.4+.88*cos(t*.36)+progress*2.7;
    // Protect the leading edge of the truss as the camera moves in.
    const cx=w*.5,cy=h*(.676+.053*Math.max(0,Math.min(1,(21.5-dist+2.2-eye)*.61)));
    const u=h/900;
    function project(x,y,z){
      const k=focal/Math.max(1,dist+z*ca+x*sa);
      return [cx+(x*ca-z*sa)*k,cy-(y-eye)*k,k];
    }
    function ray(a,b,width,color){
      c.strokeStyle=color;c.lineWidth=width*u;
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
    }
    function stroke(points,width,color){
      c.lineWidth=width*u;c.strokeStyle=color;c.beginPath();c.moveTo(points[0][0],points[0][1]);
      for(let j=1;j<points.length;j++)c.lineTo(points[j][0],points[j][1]);
      c.stroke();
    }
    function glow(p,r,color,strength=1){
      c.globalAlpha=strength;c.drawImage(light[color].flare,p[0]-r,p[1]-r,r*2,r*2);c.globalAlpha=1;
    }
    function beam(p,q,spread,color,intensity){
      const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy),s=spread*length;
      if(length<3)return;
      c.save();c.globalAlpha=intensity;
      c.transform(dy/length,-dx/length,dx/length,dy/length,p[0],p[1]);
      c.drawImage(light[color].shaft,-s,0,s*2,length);c.restore();
    }
    function luminaire(p,color,size){
      const r=p[2]*size;
      glow(p,r*17,color,.78);glow(p,r*5,color);
      c.fillStyle='#fffbec';c.beginPath();c.ellipse(p[0],p[1],r*.7,r*.48,0,0,tau);c.fill();
    }
    // A black box hall, steel columns and cable runs disappearing into haze.
    const haze=c.createRadialGradient(cx,h*.56,0,cx,h*.46,w*.52+h*.29);
    for(const [at,tone] of [[0,'#3c271c'],[.29,'#1b1715'],[.68,'#0c0d0e'],[1,'#010202']])haze.addColorStop(at,tone);
    c.globalCompositeOperation='source-over';c.fillStyle=haze;c.fillRect(0,0,w,h);
    for(let x=-28;x<=28;x+=2){
      ray(project(x,0,10),project(x,18,10),x%6===0?6:1,'#0805068f');
      ray(project(x,17,10),project(x,17,-15),2,'#26201b');
    }
    for(let y=0;y<18;y+=2)ray(project(-30,y,10),project(30,y,10),1,'#0505069f');
    for(let i=-5;i<=5;i++){
      const x=i*4;
      for(let j=0;j<20;j++){
        const a=project(x,j*.75,7),b=project(x+.5,(j+1)*.75,7);
        ray(a,b,1.5,'#0e0e0fa1');
      }
      for(const d of [0,.5])ray(project(x+d,0,7),project(x+d,15,7),3,'#151415');
    }
    // Amber fins on the back wall. Each group has a different dimmer phase.
    c.globalCompositeOperation='lighter';
    glow(project(0,6,9),h*.63,1,.54);
    for(let i=-31;i<=31;i++){
      const x=i*.51,z=6.45-2.15*cos(i*.22);
      const height=4.2+1.61*cos(i*.29)+.38*cos(i*.76);
      let a=project(x,1,z),b=project(x,1+height,z);
      const pulse=.38+.21*sin(t*1.52-i*.31)+.15*cos(i*.6);
      ray(a,b,24,rgba(amber,.055));
      ray(a,b,15,rgba(amber,.054*pulse));ray(a,b,4,rgba(amber,.48*pulse));
      ray(a,b,1.55,rgba(white,pulse));glow(b,h*.06,1,pulse*.48);
    }
    // Scenery on the apron and the overhead crossbars.
    c.globalCompositeOperation='source-over';
    const deck=project(0,.68,-3)[1];
    c.fillStyle='#090808';c.fillRect(0,deck-h*.028,w,h);
    for(let i=0;i<4;i++){
      let y=deck+h*(i-2)*.011;
      c.fillStyle=i===3?'#ab805b':'#543b2a';c.fillRect(0,y,w,1.35*u);
    }
    for(const dir of [-1,1]){
      const x=dir*10.4;
      for(let i=0;i<12;i++){
        const y=8.7-i*.43,p=project(x,y,1);
        c.fillStyle='#0c0c0c';c.fillRect(p[0]-.48*p[2],p[1],p[2]*.94,p[2]*.4);
        c.fillStyle='#35312c';c.fillRect(p[0]-.45*p[2],p[1],p[2]*.9,p[2]*.022);
      }
    }
    const spots=[];
    // Three independent circular trusses suspended in real perspective.
    for(let tier=0;tier<3;tier++){
      const r=7.6-tier*2.28,y=9.89-tier*.92+.39*sin(t*.57+tier*1.74);
      const tilt=.07+.14*sin(.42*t+tier*2.05);
      function ring(a,offset=0,rim=0){
        const x=cos(a)*(r+rim),z=sin(a)*(r+rim);
        return project(x,y+x*tilt+z*.035+offset,z);
      }
      const top=[],base=[],edge=[],rails=[];
      for(let j=0;j<=96;j++){
        const a=tau*j/96;
        top.push(ring(a,.22));base.push(ring(a,-.08));edge.push(ring(a,-.14,-.38));rails.push(ring(a,.27,-.38));
      }
      for(let j=0;j<96;j+=12){
        const p=top[j];ray(p,[p[0],-2],.87,'#0b0a09b0');
      }
      stroke(rails,5,'#0e0d0b');stroke(edge,6,'#090809');
      stroke(top,4,'#12100e');
      for(let j=0;j<96;j++){
        ray(base[j],top[j+1],2,'#100d0b');
        ray(edge[j],base[j],2,'#0a0909');
      }
      stroke(base,10,'#0a0808');
      stroke(top,1.3,'#765947');
      c.globalCompositeOperation='lighter';
      stroke(base,17,tier===1?'#d9ed2114':'#ea5d181a');
      stroke(base,5,tier===1?'#d7e834c5':'#ff751edc');stroke(base,2.08,tier===1?'#e7ff73':'#ffeaba');
      stroke(edge,1.3,'#ffd3a0');
      c.globalCompositeOperation='source-over';
      for(let j=0;j<16-tier*4;j++){
        const a=tau*j/(16-tier*4)+tier*.4;
        const p=ring(a,-.5,-.15);
        const scale=p[2];
        const ball=scale*.215;
        c.fillStyle='#060706';
        c.fillRect(p[0]-ball*1.4,p[1]-ball*1.93,ball*2.8,ball*.62);
        c.beginPath();c.arc(p[0],p[1]-.12*scale,ball,0,tau);c.fill();
        c.beginPath();c.arc(p[0],p[1]-.12*scale,ball,.36*PI,1.03*PI);c.strokeStyle='#6b5c4d';c.lineWidth=.85*u;c.stroke();
        const spread=4+sin(t*.72+tier*.9)*4.5;
        const target=project(cos(a+.64*sin(t*.6+tier)+tier*.27)*spread+sin(t*.65+tier)*3,.33,sin(a-.7)*4.5);
        spots.push([p,target,tier===1?1:0,.142+.032*cos(3*a+t),.27+.15*cos(a*3+t*.7)]);
      }
    }
    c.globalCompositeOperation='lighter';
    for(const [p,q,color,angle,intensity] of spots){
      beam(p,q,angle,color,intensity);luminaire(p,color,.115);
    }
    for(const dir of [-1,1])for(let i=0;i<10;i++){
      const x=dir*(2.2+i*1.38),p=project(x,1.32,2.2);
      const q=project(x+dir*(10*cos(t*.67)-12+i*1.92),18,-2);
      beam(p,q,.085,1,.38);luminaire(p,i===0?2:1,.112);
    }
    // The varnished floor is a separate, stretched reflection with noise.
    c.globalCompositeOperation='source-over';c.fillStyle='#090807';c.fillRect(0,deck+u*12,w,h);
    c.save();c.translate(0,deck+u*12);c.scale(1,-.38);c.globalAlpha=.4;
    c.drawImage(canvas,0,0,w,deck,0,-deck,w,deck);c.restore();
    c.fillStyle=texture;c.fillRect(0,deck+u*12,w,h);
    for(let i=-13;i<=13;i++){
      const ground=project(i*2,0,-1),center=project(0,eye,0);
      const dx=ground[0]-center[0],dy=ground[1]-center[1];
      ray([center[0]+dx*(deck+u*12-cy)/dy,deck+u*12],[center[0]+dx*(h-cy)/dy,h],1.2,'#0000009c');
    }
    const vignette=c.createRadialGradient(cx,h*.42,h*.18,cx,h*.48,h*.5+w*.21);
    vignette.addColorStop(0,'#05040300');vignette.addColorStop(.59,'#0504031e');vignette.addColorStop(1,'#020202eb');
    c.fillStyle=vignette;c.fillRect(0,0,w,h);
    c.fillStyle=noise;c.fillRect(0,0,w,h);
  }
  return {draw,dispose(){
    dead=true;
    for(const c of surfaces)c.width=c.height=1;
    canvas.width=canvas.height=1;
  }};
}
