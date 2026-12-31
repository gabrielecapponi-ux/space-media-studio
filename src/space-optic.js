// Space Media Studio | Il segno a quattro punte, scomposto in cinque pezzi lavorati.
import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,ShaderMaterial,Group,
  BufferGeometry,Float32BufferAttribute,CanvasTexture,RingGeometry} from 'three';
const pi=Math.PI,tau=2*pi;
function plate(n){
 // Campionamento polare del bordo. Il raccordo sulle punte mantiene i riflessi continui.
 const a=[],uv=[],tri=[];
 const r=t=>{let x=Math.sqrt(Math.cos(t)**2+.00008),y=Math.sqrt(Math.sin(t)**2+.00008);
   return 1.88/(Math.max(x,y)+2.41*Math.min(x,y))};
 const loops=[
   [.392,-.084],[.379,-.079],[.37,-.067],[.368,-.053],[.368,.051],[.372,.064],[.383,.077],[.399,.083],
   [.42,.084],[.439,.084],[.442,.081],[.447,.081],[.451,.084],[.46,.084],
   ...Array.from({length:16},(_,i)=>[t=>.46+(r(t)-.492)*(i+1)/16,t=>.084+.022*Math.sin(pi*(i+1)/16)*Math.min(1,r(t)-.4)]),
   [t=>r(t)-.020,.081],[t=>r(t)-.009,.073],[t=>r(t)-.002,.063],[t=>r(t),.047],
   [t=>r(t),-.047],[t=>r(t)-.004,-.062],[t=>r(t)-.015,-.076],[t=>r(t)-.032,-.084]
 ];
 for(let j=0;j<loops.length;j++)for(let i=0;i<n;i++){
   let t=i*tau/n, [rad,h]=loops[j].map(k=>typeof k==='function'?k(t):k);
   a.push(rad*Math.cos(t),rad*Math.sin(t),h);
   uv.push(.5+.25*rad*Math.cos(t),.5+.25*rad*Math.sin(t));
   const u=j*n+i,v=j*n+(i+1)%n,w=((j+1)%loops.length)*n+i,y=((j+1)%loops.length)*n+(i+1)%n;
   tri.push(u,w,y,u,y,v);
 }
 let geo=new BufferGeometry;
 geo.setAttribute('position',new Float32BufferAttribute(a,3));
 geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
 geo.setIndex(tri);geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}
function etching(){
 const c=document.createElement('canvas');c.width=c.height=1536;const q=c.getContext('2d');
 q.translate(768,768);q.fillStyle='white';q.scale(1.5,1.5);
 for(let i=0;i<120;i++){q.save();q.rotate(i*tau/120);q.fillRect(-.65,-110,1.3,i%5?2.8:6.5);q.restore()}
 q.font='bold 12px monospace';q.textAlign='center';
 for(let i=0;i<4;i++){q.rotate(pi/2);q.save();q.translate(0,-180);q.rotate(-pi/2);q.fillText(['P A R M A     —     I T','S P A C E   M E D I A','S T U D I O     0 1','F  /  2 . 8'][i],0,3);q.restore()}
 return new CanvasTexture(c)
}
const vertexShader=`
varying vec3 N,P,V;
varying vec2 U;
void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 N=normalize(normalMatrix*normal); P=position;V=-mv.xyz;U=uv;
 gl_Position=projectionMatrix*mv;
}`;
const fragmentShader=`
uniform float piece;
uniform sampler2D stamp;
varying vec3 N,P,V;
varying vec2 U;
float band(float x, float m,float width){float d=(x-m)/width;return exp(-d*d);}
float noise(vec2 p){return fract(sin(dot(p, vec2(41.378, 63.147)))*4358.1);}
void main(){
 vec3 n=normalize(N), eye=normalize(V);
 float l=length(P.xy);
 float phi=atan(P.y,P.x);
 float lum=piece==0.?texture2D(stamp,U).a:0.;

 float f=pow(1.-clamp(dot(n,eye),0.,1.),3.);
 vec3 R=reflect(-eye,n);
 float y=R.y+.27*R.x+.18*R.z +.015*P.x;
 float u=R.x-.20*R.y+.08*P.y;
 float key=band(y,.51,.28)*.78 + band(y,.35,.024)*.24 + band(y,.66,.03)*.16;
 float fill=band(u,-.76,.18)*.7+band(u,-.95,.027)*.48+band(u,.80,.095)*.75;
 float rim=band(y,-.79,.16)*.86+band(y,-.59,.036)*.42+band(y,.96,.04)*.55;
 float sky=key+fill+rim;
 float grain=noise(floor(P.xy*464.))-.5;
 float turned=sin(l*1680.)*(1.-smoothstep(.001,.0035,fwidth(l)));
 float grooves=smoothstep(.35,.8,cos(phi*144.))*(1.-smoothstep(.37,.377,l));
 float side=1.-smoothstep(.045,.07,abs(P.z));
 float lines=.8*band(P.z,.027,.003)+.7*band(P.z,-.027,.003);
 vec3 steel=vec3(.85,.89,.97)*(.047+sky*.89+.15*f)+vec3(.085,.062,.032)*key;
 steel+=vec3(.22,.235,.25)*band(y,-.22,.31)+vec3(.15,.16,.17)*band(u,.18,.44);
 steel*=.85+.28*smoothstep(-1.,1.,P.y+P.x*.29);
 steel+=vec3(.035)*grain+turned*.028;
 vec3 ink=vec3(.036,.039,.042)+sky*vec3(.30,.31,.32)+.06*f;
 vec3 lime=vec3(.868,.998,.012)*(.74+.26*n.y+.16*n.z+.05*grain)+vec3(.28)*pow(clamp(sky,0.,1.),4.);
 vec3 c=steel;
 if(piece==1. || piece==3.) c=ink;
 if(piece==2.) c=lime;
 if(piece==4.) c=steel*.8;
 c*=1.-.56*grooves-.26*lines*side;
 if(piece==0.){
   c=mix(c,lime,band(P.z,0.,.009)*side);
   c=mix(c,mix(vec3(.03),vec3(.98),1.-smoothstep(.31,.52,c.g)),lum*.93*step(.078,P.z));
   c+=vec3(.38,.47,.02)*band(l,.389,.012);
 }
 if(piece==1.||piece==3.) c+=vec3(.40,.48,.015)*band(P.z,piece==1.?-.07:.07,.057);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

// Physical mask on the moving seam. Its projected inner radius coincides
// with the HTML clip, including when a gesture reverses in mid-transition.
function opticalRing() {
  const geo=new RingGeometry(.988,1.072,224);
  const material=new ShaderMaterial({
    uniforms:{turn:{value:0}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform float turn;
      void main(){
        float r=length(p);
        if(r>1.072 || r<.988) discard;
        float a=atan(p.y,p.x)+turn;
        float light=.48+.34*sin(4.*a)+.15*cos(9.*a);
        float bevel=.17+.83*abs(cos(121.*r));
        vec3 c=vec3(.75,.78,.81)*light*bevel;
        if(r>1.002 && r<1.052){
          c=vec3(.062,.065,.067)*(.6+light);
          if(cos(100.*a)>.91 && r<1.029)c+=.55;
          if(cos(20.*a)>.989 && r<1.044)c=vec3(.88,1.,.04);
        }
        if(r<.997)c=vec3(.87,.98,.04);
        gl_FragColor=vec4(c,1.);
      }`
  });
  return new Mesh(geo,material);
}
export function createOptic(canvas,refresh) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)return null;
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene=new Scene(),camera=new PerspectiveCamera(38,1,.05,110);
  const unit=new Group(),ring=opticalRing();
  scene.add(unit,ring);
  const geo=plate(innerWidth<820?168:256),stamp=etching(),parts=[];
  for(let i=0;i<5;i++){
    const mesh=new Mesh(geo,new ShaderMaterial({vertexShader,fragmentShader,uniforms:{piece:{value:i},stamp:{value:stamp}}}));
    parts.push(mesh);unit.add(mesh);
  }
  let last='',lost=false;
  camera.position.z=6.9;
  const lose=e=>{e.preventDefault();lost=true;refresh()};
  const resume=()=>{last='';lost=false;refresh()};
  canvas.addEventListener('webglcontextlost',lose);
  canvas.addEventListener('webglcontextrestored',resume);
  return {
    render({w,h,mobile,enter=1,zoom=0,pitch=0,yaw=0,twist=0,explode=0,tail=false,radius=0,spin=0,ratio=1.6}) {
      if(lost)return false;
      const wh=w+'-'+h+'-'+ratio;
      if(wh!==last){
        last=wh;camera.aspect=w/h;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,ratio,Math.sqrt(2350000/(w*h))));
        renderer.setSize(w,h,false);
      }
      ring.visible=radius>0;
      unit.visible=!ring.visible;
      const cx=mobile?.5:(tail?.788:.709);
      const cy=mobile?(tail?.262:.301):.478;
      if(ring.visible){
        camera.zoom=1;
        camera.clearViewOffset();
        ring.position.y=.01*2*6.9*Math.tan(19*pi/180);
        ring.scale.setScalar(2*6.9*Math.tan(19*pi/180)*radius/h);
        ring.material.uniforms.turn.value=spin;
      }else{
        camera.zoom=1+zoom*zoom*zoom*21;
        camera.setViewOffset(w,h,w*(.5-cx)*(1-zoom),h*(.5-cy)*(1-zoom),w,h);
        const fit=mobile?Math.min(h<720?.39:.49,w/h*1.04):Math.min(h<530?.81:.965,w/h*.58);
        unit.scale.setScalar(fit*(.85+.15*enter)*(tail?.74:1));
        unit.rotation.set((.245+pitch)*(1-zoom),(-.54+yaw-1.42*(1-enter))*(1-zoom),-.24+twist+.63*zoom,'YXZ');
        parts.forEach((mesh,i)=>{
          const separation=2-i;
          mesh.position.z=separation*(.209+explode*.18+(1-enter)*.35);
          mesh.rotation.z=separation*(.013+.09*explode+.4*(1-enter))+.25*zoom*Math.sin(i+zoom*4);
        });
      }
      renderer.render(scene,camera);
      return true;
    },
    dispose(){
      canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',resume);
      geo.dispose();stamp.dispose();ring.geometry.dispose();ring.material.dispose();
      parts.forEach(p=>p.material.dispose());renderer.dispose();
    }
  };
}
