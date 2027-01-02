import{_ as e,d as t,g as n,i as r,m as i,o as a,r as o,s,t as c,v as l}from"./three.module-DSGG-pY6.js";var u=Math.PI;function d(){let e=document.createElement(`canvas`);e.width=4096,e.height=512;let t=e.getContext(`2d`);t.fillStyle=`#000`,t.fillRect(0,0,e.width,e.height),t.textAlign=`center`,t.textBaseline=`middle`;let i=(e,n,r,i,a=`#fff`)=>{t.fillStyle=a,t.font=`600 `+i+`px Arial, sans-serif`,t.fillText(e,n,r)};i(`S P A C E    M E D I A    S T U D I O`,2048,66,54),i(`C I N E    3 5     /     1 : 1 . 4`,3340,66,46),i(`P A R M A     ·     I T A L I A`,746,66,46);for(let e of[0,1360,2736,4096])t.beginPath(),t.fillStyle=`#f31`,t.arc(e,64,15,0,2*u),t.fill();for(let e=0;e<240;e++){let n=e/240*4096;t.fillStyle=e%30==0?`#f31`:`#ddd`,t.fillRect(n-1,148,e%5?2:4,e%5?18:40),e%10==5&&i([`1.4`,`2`,`2.8`,`4`,`5.6`,`8`,`11`,`16`,`22`,`32`,`∞`,`35`][Math.floor(e/10)%12],n,236,54),e%20==10&&i([`10`,`15`,`20`,`35`,`50`,`75`,`∞`,`0.5`,`1`,`2`,`3`,`5`][Math.floor(e/20)],n,388,57),t.fillStyle=e%10?`#eee`:`#ff4411`,t.fillRect(n,433,e%5?2:5,e%5?14:38)}let a=new r(e);return a.wrapS=n,a.anisotropy=4,a}function f(e,t){let n=[],r=[],i=[],s=[];for(let a=1;a<e.length;a++){let[o,c]=e[a-1],[l,d,f=0]=e[a],p=Math.hypot(l-o,d-c);if(!p)continue;let m=n.length/3;for(let e=0;e<=t;e++){let a=e*2*u/t,h=Math.sin(a),g=Math.cos(a);for(let[a,s]of[[o,c],[l,d]])n.push(a*h,a*g,s),r.push(h*(d-c)/p,g*(d-c)/p,(o-l)/p),i.push(e/t,a,f);let _=m+e*2;e<t&&s.push(_,_+1,_+3,_,_+3,_+2)}}let c=new o;for(let[e,t]of[[`position`,n],[`normal`,r],[`detail`,i]])c.setAttribute(e,new a(t,3));return c.setIndex(s),c}var p=`
 attribute vec3 detail;
 varying vec3 data,P,V,N;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   P=position;N=normalMatrix*normal;V=-mv.xyz;data=detail;
   gl_Position=projectionMatrix*mv;
 }`,m=`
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
 }`;function h(n,r){let a=n.getContext(`webgl2`,{alpha:!0,antialias:!0,powerPreference:`low-power`});if(!a)return null;let o=new c({canvas:n,context:a,alpha:!0,antialias:!0}),h=new e,g=new i(32,1,.05,60),_=new s;h.add(_);let v=d(),y=new l({vertexShader:p,fragmentShader:m,uniforms:{stamp:{value:v},t:{value:0}}}),b=[];function x(e){let n=new t(f(e,innerWidth<700?220:320),y);return _.add(n),b.push(n),n}let S=x([[1.25,-1.27],[1.285,-1.24,2],[1.285,-1.09],[1.44,-1.08,4],[1.48,-1.045,2],[1.48,-1,2],[1.47,-.98,4],[1.47,-.805,1],[1.43,-.78],[1.37,-.76,2],[1.37,.64,4],[.88,.64]]),C=x([[1.435,-.791],[1.498,-.76],[1.51,-.742,2],[1.51,-.702],[1.51,-.685,3],[1.51,-.62],[1.51,-.27,9],[1.51,-.244],[1.49,-.225,2],[1.49,-.2,4],[1.548,-.185],[1.551,-.156,2],[1.551,.015,1],[1.511,.043],[1.511,.084,4],[1.526,.11],[1.526,.123,2],[1.526,.452,6],[1.526,.47],[1.505,.49,2],[1.326,.49]]),w=x([[1.32,.522],[1.527,.522,4],[1.575,.556,2],[1.575,.594],[1.575,.638,3],[1.575,.668],[1.596,.689,2],[1.596,.871,1],[1.596,.895],[1.569,.92,2],[1.555,.92],[1.54,.913,4],[1.525,.92,2],[1.28,.92,5],[1.26,.912,2],[1.24,.91,4],[1.22,.91],[1.19,.882,2],[.993,.63,7],[.974,.622,4],[.937,.621]]),T=x([[.925,.58],[.991,.61,2],[.991,.635],[.979,.656,2],[0,.656,8]]),E=x([[.998,-.16],[1.09,-.13,2],[1.09,.12],[1.148,.13,2],[1.148,.185,3],[1.09,.196],[1.09,.41,1],[1.06,.431,2],[.89,.431,4]]);g.position.z=7.6;let D=``,O=!1,k=e=>{e.preventDefault(),O=!0,r()},A=()=>{O=!1,D=``,r()};return n.addEventListener(`webglcontextlost`,k),n.addEventListener(`webglcontextrestored`,A),{render({w:e,h:t,time:n,zoom:r,dx:i,dy:a,ratio:s}){if(O||!e||!t)return!1;let c=e+`-`+t+`-`+s;D!==c&&(D=c,g.aspect=e/t,o.setPixelRatio(Math.min(window.devicePixelRatio,s,Math.sqrt(176e4/(e*t)))),o.setSize(e,t,!1));let l=1-r,d=Math.sin(n*.49);y.uniforms.t.value=n;let f=r*(2-r);return w.position.z=f*1.28,T.position.z=f*.62,C.position.z=-f*.52,S.position.z=-f*1.04,E.position.z=-f*.18,w.rotation.z=.09*d+.52*r,C.rotation.z=.27*Math.sin(n*.38)-r*1.5,_.rotation.set((-.31+a*.18-.103*Math.cos(n*.51))*l,(-.63+i*.22+.15*d)*(1-f*.85)-.72*Math.sin(u*r),.32+.17*Math.sin(n*.41)+.29*r,`YXZ`),g.zoom=Math.min(1.09,e/t*1.205)*(1-.34*Math.sin(u*r)+2.42*r**4),g.updateProjectionMatrix(),o.render(h,g),!0},dispose(){b.forEach(e=>e.geometry.dispose()),y.dispose(),v.dispose(),o.dispose(),n.removeEventListener(`webglcontextlost`,k),n.removeEventListener(`webglcontextrestored`,A)}}}export{h as createOptic};