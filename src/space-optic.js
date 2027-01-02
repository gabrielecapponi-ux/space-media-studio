// Space 35. A machined lens, with a separate moving focus ring and front cell.
import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,ShaderMaterial,Group,
  BufferGeometry,Float32BufferAttribute,CanvasTexture,RepeatWrapping} from 'three';
const pi=Math.PI;
function markings(){
  const c=document.createElement('canvas');
  c.width=4096;c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
  ctx.textAlign='center';ctx.textBaseline='middle';
  const label=(txt,x,y,size,color='#fff')=>{
    ctx.fillStyle=color;ctx.font='600 '+size+'px Arial, sans-serif';ctx.fillText(txt,x,y);
  };
  label('S P A C E    M E D I A    S T U D I O',2048,66,54);
  label('C I N E    3 5     /     1 : 1 . 4',3340,66,46);
  label('P A R M A     ·     I T A L I A',746,66,46);
  for(const x of [0,1360,2736,4096]){
    ctx.beginPath();ctx.fillStyle='#f31';ctx.arc(x,64,15,0,2*pi);ctx.fill();
  }
  for(let i=0;i<240;i++){
    const x=i/240*4096;ctx.fillStyle=i%30===0?'#f31':'#ddd';
    ctx.fillRect(x-1,148,i%5?2:4,i%5?18:40);
    if(i%10===5)label(['1.4','2','2.8','4','5.6','8','11','16','22','32','∞','35'][Math.floor(i/10)%12],x,236,54);
    if(i%20===10)label(['10','15','20','35','50','75','∞','0.5','1','2','3','5'][Math.floor(i/20)],x,388,57);
    ctx.fillStyle=i%10?'#eee':'#ff4411';ctx.fillRect(x,433,i%5?2:5,i%5?14:38);
  }
  const tex=new CanvasTexture(c);tex.wrapS=RepeatWrapping;tex.anisotropy=4;return tex;
}
// Lathe profile. Each pair of vertices shares one bevel normal. The last
// coordinate selects the finish: anodised, knurled, alloy, enamel or glass.
function lathe(profile,n){
  const pos=[],norm=[],attrs=[],idx=[];
  for(let j=1;j<profile.length;j++){
    const [r,z]=profile[j-1],[r2,z2,m=0]=profile[j];
    const d=Math.hypot(r2-r,z2-z);
    if(!d)continue;
    const off=pos.length/3;
    for(let i=0;i<=n;i++){
      const a=i*2*pi/n,x=Math.sin(a),y=Math.cos(a);
      for(const [rad,depth] of [[r,z],[r2,z2]]){
        pos.push(rad*x,rad*y,depth);
        norm.push(x*(z2-z)/d,y*(z2-z)/d,(r-r2)/d);
        attrs.push(i/n,rad,m);
      }
      const k=off+i*2;
      if(i<n)idx.push(k,k+1,k+3,k,k+3,k+2);
    }
  }
  const geo=new BufferGeometry();
  for(const [name,arr] of [['position',pos],['normal',norm],['detail',attrs]])geo.setAttribute(name,new Float32BufferAttribute(arr,3));
  geo.setIndex(idx);return geo;
}
const vertexShader=`
 attribute vec3 detail;
 varying vec3 data,P,V,N;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   P=position;N=normalMatrix*normal;V=-mv.xyz;data=detail;
   gl_Position=projectionMatrix*mv;
 }`;
const fragmentShader=`
 varying vec3 data,P,V,N;
 uniform sampler2D stamp;
 uniform float t;
 float band(float a,float w){float v=a/w;return exp(-v*v);}
 float shine(vec2 p,vec2 size){vec2 u=p/size;return exp(-dot(u,u));}
 float dust(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 mat2 rot(float v){return mat2(cos(v),sin(v),-sin(v),cos(v));}
 vec3 glass(vec2 p,vec2 slope){
   // Virtual images of studio strip lights reflected at different depths.
   float r=length(p);
   vec2 q=p+slope*.32;
   float l=length(q),a=atan(q.y,q.x);
   float pupil=.277+.049*sin(t*.71);
   float iris=l*cos(mod(a+t*.055, .698132)-.349066);
   vec3 g=vec3(.014,.019,.027);
   float f=mod(a-1.6*l+t*.055,.698132);
   if(iris>pupil){
     g+=vec3(.112,.131,.172)*(.4+.56*f+.3*sin(2.*a-1.2));
     g+=vec3(.21,.22,.24)*band(f-.011,.012);
   }
   g+=vec3(.36,.14,.012)*band(iris-pupil,.007);
   g*=1.-smoothstep(.48,.62,l);
   g+=vec3(.04,.074,.1)*band(l-.63,.15);
   g+=vec3(.018,.021,.023)*cos(l*186.)*band(l-.74,.14);
   g+=vec3(.22,.41,.5)*band(l-.72,.008)*smoothstep(-.5,.9,sin(a*2.));
   g+=vec3(.85,.21,.03)*band(l-.83,.011)*max(0.,cos(a*2.+1.));
   vec2 u=rot(-.54+.19*sin(.35*t))*(p+.6*slope);
   vec2 v=rot(.36)*(p-.32*slope);
   vec2 b=rot(.5)*p;
   float h=length((b-vec2(.31,.28)+.2*slope)*vec2(.94,1.12));
   g+=vec3(.16,.29,.74)*band(h-.64,.13)*smoothstep(.25,.87,b.y);
   g+=vec3(.22,.38,.77)*shine(v-vec2(.16,.44),vec2(.66,.27));
   g+=vec3(.76,.27,.11)*shine(u-vec2(.32,-.44),vec2(.57,.18));
   g+=vec3(1.,.51,.21)*shine(u-vec2(.24,-.42),vec2(.32,.048));
   g+=vec3(.41,.14,.43)*shine(u+vec2(.32,.22),vec2(.51,.18));
   g+=vec3(.82,.88,.97)*shine(v-vec2(-.26,.39),vec2(.27,.041));
   g+=vec3(.55,.8,1.)*shine(v-vec2(-.26,.48),vec2(.21,.012));
   g+=vec3(.22,.62,.56)*band(length(v-vec2(.03,-.21))-.86,.022)*max(0.,-v.x);
   g+=vec3(.94,.33,.06)*band(length(v+vec2(.12,-.16))-.96,.04)*max(0.,v.x);
   g+=vec3(.98,.44,.21)*shine(v+vec2(-.55,.29),vec2(.057,.023));
   g+=vec3(.4,.6,.87)*shine(u-vec2(.03,.175),vec2(.05,.024));
   return g*(1.-.6*smoothstep(.90,1.,r));
 }
 void main(){
   float z=P.z,r=data.y,m=data.z;
   vec3 n=normalize(N),eye=normalize(V);
   if(m>7.5){
     vec3 k=glass(P.xy/.979,(eye.xy-n.xy)*.74);
     gl_FragColor=vec4(k,1.);return;
   }
   float a=atan(P.y,P.x);
   float ridge=0.;
   if(abs(m-1.)<.1){
     float teeth=cos(180.*a);
     float blur=1.-smoothstep(.012,.036,fwidth(a));
     ridge=blur*smoothstep(.20,.92,teeth);
     n=normalize(n+vec3(n.y,-n.x,0.)*sin(a*180.)*blur*.25);
   }
   vec3 R=reflect(-eye,n);
   float y=R.y+.28*R.x,x=R.x-.36*R.y;
   float key=band(y-.62,.39)+.78*band(y-.43,.06)+.61*band(x+.86,.052);
   float fill=band(x-.3,.29)*.87+band(y+.9,.28)*.56;
   float rim=band(y+.47,.13)+band(x-.84,.18)*.94;
   float edge=pow(1.-abs(dot(n,eye)),3.);
   float sky=.26+.5*sin(a+.45)+.32*sin(a*3.);
   vec3 gold=vec3(1.,.30,.095);
   vec3 cold=vec3(.73,.83,.98);
   vec3 light=key*cold+.56*fill*vec3(.86,.87,.91)+rim*gold;
   float grain=dust(floor(vec2(a*1570.,(r+z)*1180.)))-.5;
   vec3 c=vec3(.041,.045,.054)+light*.176+grain*.035+sky*.043+edge*.075;
   c+=.015*sin(726.*(r+z))*(1.-smoothstep(.001,.006,fwidth(r+z)));
   if(m==1.)c*=.89-.68*ridge;
   if(m==2.)c=vec3(.115,.12,.13)+.67*light+grain*.055+.12*sky;
   if(m==3.)c=vec3(.78,.135,.021)+vec3(.26,.24,.14)*key+rim*gold*.24;
   if(m==4.)c*=.22;
   if(m==7.)c*=.52+.37*sin(156.*r);
   if(m==5.||m==6.||m==9.){
     float v=m==5.?1.-(1.524-r)*.25/.245:(m==6.?.70-(z-.123)*.232/.33:.354-(z+.62)*.283/.35);
     vec3 ink=texture2D(stamp,vec2(fract(data.x+.5),v)).rgb;
     c=mix(c,vec3(.99,.97,.85)*(.72+.18*key)+.17*gold*rim,ink.g);
     c=mix(c,gold,max(0.,ink.r-ink.g));
   }
   gl_FragColor=vec4(max(c,vec3(.008)),1.);
 }`;
export function createOptic(canvas,refresh){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl)return null;
  const renderer=new WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene=new Scene(),camera=new PerspectiveCamera(32,1,.05,60);
  const unit=new Group();scene.add(unit);
  const tex=markings();
  const mat=new ShaderMaterial({vertexShader,fragmentShader,uniforms:{stamp:{value:tex},t:{value:0}}});
  const parts=[];
  function part(profile){
    const mesh=new Mesh(lathe(profile,innerWidth<700?220:320),mat);
    unit.add(mesh);parts.push(mesh);return mesh;
  }
  const base=part([[1.25,-1.27],[1.285,-1.24,2],[1.285,-1.09],[1.44,-1.08,4],[1.48,-1.045,2],[1.48,-1,2],[1.47,-.98,4],[1.47,-.805,1],[1.43,-.78],[1.37,-.76,2],[1.37,.64,4],[.88,.64]]);
  const focus=part([[1.435,-.791],[1.498,-.76],[1.51,-.742,2],[1.51,-.702],[1.51,-.685,3],[1.51,-.62],[1.51,-.27,9],[1.51,-.244],[1.49,-.225,2],[1.49,-.20,4],[1.548,-.185],[1.551,-.156,2],[1.551,.015,1],[1.511,.043],[1.511,.084,4],[1.526,.11],[1.526,.123,2],[1.526,.452,6],[1.526,.47],[1.505,.49,2],[1.326,.49]]);
  const hood=part([[1.32,.522],[1.527,.522,4],[1.575,.556,2],[1.575,.594],[1.575,.638,3],[1.575,.668],[1.596,.689,2],[1.596,.871,1],[1.596,.895],[1.569,.92,2],[1.555,.92],[1.54,.913,4],[1.525,.92,2],[1.28,.92,5],[1.26,.912,2],[1.24,.91,4],[1.22,.91],[1.19,.882,2],[.993,.63,7],[.974,.622,4],[.937,.621]]);
  const glass=part([[.925,.58],[.991,.61,2],[.991,.635],[.979,.656,2],[0,.656,8]]);
  const core=part([[.998,-.16],[1.09,-.13,2],[1.09,.12],[1.148,.13,2],[1.148,.185,3],[1.09,.196],[1.09,.41,1],[1.06,.431,2],[.89,.431,4]]);
  camera.position.z=7.6;
  let wh='',lost=false;
  const lose=e=>{e.preventDefault();lost=true;refresh()};
  const resume=()=>{lost=false;wh='';refresh()};
  canvas.addEventListener('webglcontextlost',lose);canvas.addEventListener('webglcontextrestored',resume);
  return {
    render({w,h,time,zoom,dx,dy,ratio}){
      if(lost||!w||!h)return false;
      const key=w+'-'+h+'-'+ratio;
      if(wh!==key){
        wh=key;camera.aspect=w/h;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,ratio,Math.sqrt(1760000/(w*h))));
        renderer.setSize(w,h,false);
      }
      const ease=1-zoom,s=Math.sin(time*.49);
      mat.uniforms.t.value=time;
      const open=zoom*(2-zoom);
      hood.position.z=open*1.28;glass.position.z=open*.62;focus.position.z=-open*.52;
      base.position.z=-open*1.04;core.position.z=-open*.18;
      hood.rotation.z=.09*s+.52*zoom;
      focus.rotation.z=.27*Math.sin(time*.38)-zoom*1.5;
      unit.rotation.set((-.31+dy*.18-.103*Math.cos(time*.51))*ease,(-.63+dx*.22+.15*s)*(1-open*.85)-.72*Math.sin(pi*zoom),.32+.17*Math.sin(time*.41)+.29*zoom,'YXZ');
      camera.zoom=Math.min(1.09,w/h*1.205)*(1-.34*Math.sin(pi*zoom)+2.42*Math.pow(zoom,4));
      camera.updateProjectionMatrix();renderer.render(scene,camera);
      return true;
    },
    dispose(){
      parts.forEach(p=>p.geometry.dispose());mat.dispose();tex.dispose();renderer.dispose();
      canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',resume);
    }
  };
}
