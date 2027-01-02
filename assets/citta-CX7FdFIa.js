import{_ as e,a as t,b as n,c as r,d as i,f as a,h as o,i as s,l as c,m as l,n as u,p as d,t as ee,u as te,v as f,x as ne,y as re}from"./three.module-DSGG-pY6.js";var ie=`
  attribute vec4 tone;
  varying vec4 paint;
  varying vec3 point, normalAt;
  varying vec2 coord;
  varying float depth;
  void main(){
    paint=tone;
    coord=uv;
    vec4 p=instanceMatrix*vec4(position,1.);
    point=p.xyz;
    normalAt=normalize(mat3(instanceMatrix)*normal);
    vec4 view=viewMatrix*p;
    depth=-view.z;
    gl_Position=projectionMatrix*view;
  }
`,ae=`
  varying vec4 paint;
  varying vec3 point, normalAt;
  varying vec2 coord;
  varying float depth;
  uniform sampler2D label;
  uniform float seconds, focus;
  float hash(vec2 p){
    vec3 n=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  float glow(float d){return 1./(1.+d*d);}
  void main(){
    vec3 p=point, n=normalize(normalAt);
    vec3 col=paint.rgb;
    float kind=paint.a;

    vec2 uv=coord;
    vec3 moon=normalize(vec3(.8,1.,-.25));
    float speck=hash(floor((p.xy+p.zy+vec2(0.,p.z))*95.));
    float lamp=glow(length(vec2(abs(p.x)-2.94,p.y-2.27))*3.8)*glow(p.z*3.);
    vec2 distShop=vec2(max(abs(p.x)-2.5,0.),max(abs(p.y-1.6)-1.5,0.));
    float shop=glow(length(distShop)*1.56)*glow(p.z*.88);
    vec3 warmth=vec3(1.,.51,.19);
    float sunlight=.14+max(.0,dot(n,moon))*.67+.22*max(0.,n.z);
    vec3 lit=col*(sunlight*vec3(.41,.57,.79)+vec3(.093,.1,.125));
    lit*=.68+.32*smoothstep(.04,1.3,p.y);
    lit+=col*warmth*(1.02*shop+1.93*lamp)*(.54+.46*max(0.,n.y)+.41*max(0.,n.z));
    float bounce=glow(length(vec2(abs(p.x)-2.,p.y-1.6))*.86)*glow((p.z+.22)*1.8);
    lit+=col*vec3(.39,.15,.035)*bounce;
    lit+=col*vec3(.38,.47,.54)*.28*max(0.,n.x);
    lit*=.945+.11*speck;
    if(kind==1.)lit=col*(.95+.05*speck);
    else if(kind==2.){
      // Wet stone pavement with patterned joints, light pools and moving traces.
      vec2 world=p.xz*vec2(2.15,3.5);
      world.x+=mod(floor(world.y),2.)*.5;
      vec2 joint=abs(fract(world)-.5);
      float rough=hash(floor(world));
      float grout=1.-.48*smoothstep(.45,.497,max(joint.x,joint.y));
      float r=speck*.45+rough*.5;
      float puddle=hash(floor(vec2(p.x*7.,p.z*58.)));
      float refl=glow(max(0.,abs(p.x)-2.)*1.25)*glow((p.z+.27)*.62);
      float pool=glow(length(vec2(abs(p.x)-2.9,p.z-.35))*.94);
      lit=(vec3(.048,.074,.107)*(.8+.34*r)+vec3(.051,.064,.082)*puddle
           +vec3(.95,.37,.09)*(refl*(.52+.63*r+.29*puddle)+.33*pool)) * grout;
      float band=abs(abs(p.x)-2.+.17*p.z);
      lit+=vec3(.45,.17,.045)*glow(band*3.)*glow(p.z*.48)*puddle;
      float bend=1.69*exp(-p.x*p.x*.32);
      float path=abs(p.z-3.12+.19*sin(p.x*1.21)+bend);
      float shade=glow(length((p.xz-vec2(-1.32,1.31))*vec2(2.7,4.)));
      shade+=glow(length(vec2(abs(p.x)-2.94,p.z-.902))*3.25);
      shade+=glow(length(vec2(p.x+4.8,p.z-1.58))*2.45);
      lit*=max(.15,1.-shade*.96);
      float streak=glow((abs(p.x)-2.2+.276*p.z)*3.31)*glow((p.z-3.)*.52)*puddle;
      lit+=vec3(.30,.135,.033)*streak;
      float gap=abs(abs(p.x)-mod(12.-seconds*2.3,12.));
      float tracer=glow(path*62.)+.17*glow(path*9.);
      lit+=vec3(1.,.61,.24)*tracer*(.066+glow(gap*1.5)*1.08);
    }
    else if(kind==3.){
      // Glazed terracotta tiles.
      float rib=sin((p.x+p.z*.016)*39.);
      float row=fract(p.z*3.);
      lit*=.91+.15*rib+.14*row;
      lit+=vec3(.016,.03,.046)*pow(max(0.,rib),6.);
    }else if(kind==4.){
      lit=texture2D(label,uv).rgb;
    }else if(kind==5.){
      lit=col*(.48+.38*uv.y);
      lit*=.65+.35*smoothstep(.04,.31,uv.x)*(1.-smoothstep(.75,1.,uv.x));
      if(p.y<2.8){
        lit*=.87+.13*sin(p.y*16.);
        lit+=col*.25*glow((uv.y-.85)*5.);
      }
      lit+=vec3(.45,.165,.04)*glow((uv.y-.76)*9.);
    }else if(kind==6.){
      // Stripe valances are rounded, with a second layer of brass studs.
      if(uv.y<.34-.31*sqrt(max(0.,1.-pow(abs(uv.x*2.-1.),2.))))discard;
      lit=col*(.69+.18*uv.y+.025*speck);
    }else if(kind==7.){
      // A subtle break in the foliage color and an irregular clipped edge.
      float leaf=hash(floor((p.xy+p.zz*vec2(.31,.41))*28.));
      lit=col*(.42+.44*n.y+.37*n.z+.41*leaf);
      lit+=vec3(.19,.084,.013)*shop*max(-n.z+.53*n.y,0.);
    }else if(kind==8.){
      lit=col*(.59+.46*n.y+.22*n.z);
      lit*=.88+.12*speck;
      lit+=vec3(.28,.11,.015)*smoothstep(.82,.92,cos(p.x*82.-p.y*41.))*step(.4,n.y);
    }else if(kind==9.){
      lit=col*(.82+.13*speck);
      lit+=vec3(.1,.14,.18)*glow((p.y-p.x*.21-1.57)*6.);
      lit+=vec3(.037,.045,.061)*glow((p.y-p.x*.21-1.69)*37.);
    }
    float light=shop*.024+lamp*.29;
    light+=glow(length(p-vec3(0.,1.4,.455))*1.89)*.064;
    lit+=vec3(1.,.40,.061)*light;
    float aerial=1.-exp(-.034*max(0.,depth-focus-2.));
    lit=mix(lit,vec3(.064,.093,.132),aerial);
    float blur=smoothstep(.85,8.5,abs(depth-focus));
    gl_FragColor=vec4(lit,blur);
  }
`,oe=`
  varying vec2 coord;
  uniform sampler2D town;
  void main(){
    vec2 uv=coord;
    vec4 sharp=texture2D(town,uv);
    vec3 color=textureLod(town,uv,sharp.a*3.0).rgb;
    vec3 medium=textureLod(town,uv,3.7).rgb;
    vec3 halo=textureLod(town,uv,5.9).rgb;
    color+=max(medium-vec3(.55,.41,.26),0.)*vec3(.23,.29,.26);
    color+=halo*halo*vec3(.25,.32,.38);
    vec2 rad=uv-.5;
    float vignette=1.-dot(rad,rad)*1.36;
    color*=vignette;
    color+=.019*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
    gl_FragColor=vec4(color,1.);
  }
`;function p(p){let m=new ee({canvas:p,antialias:!1,powerPreference:`low-power`,alpha:!1});m.setClearColor(132103,1);let h=new e,g=new l(35,1,.1,80),_=new e,v=new d(-1,1,1,-1,.1,4);v.position.z=1;let y=new ne(1,1,{minFilter:te,generateMipmaps:!0}),b=new f({uniforms:{town:{value:y.texture}},vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,fragmentShader:oe}),x=new i(new o(2,2),b);_.add(x);let S=document.createElement(`canvas`);S.width=1024,S.height=160;let C=S.getContext(`2d`),w=C.createLinearGradient(0,0,0,160);w.addColorStop(0,`#2c1109`),w.addColorStop(.4,`#592815`),w.addColorStop(1,`#371707`),C.fillStyle=w,C.fillRect(0,0,1024,160),C.strokeStyle=`#d99144`,C.lineWidth=3,C.strokeRect(12,9,1e3,142),C.textBaseline=`middle`,C.textAlign=`center`,C.font=`bold 124px Georgia, serif`,C.shadowBlur=20,C.shadowColor=`#ff840c`,C.fillStyle=`#ffedb9`,Array.from(`FORNO`).forEach((e,t)=>C.fillText(e,512+(t-2)*140,89));for(let e of[81,943])C.lineWidth=4,C.beginPath(),C.moveTo(e-25,80),C.lineTo(e+25,80),C.stroke();let T=new s(S),E={value:0},D={value:10},O=new f({uniforms:{seconds:E,focus:D,label:{value:T}},vertexShader:ie,fragmentShader:ae}),k=[new u,new re(.5,8,7),new t(.5,.5,1,10),new o],A=k.map(()=>[]),j=k.map(()=>[]),M=new a,N=3185,P=()=>(N=Math.imul(N,1664525)+1013904223>>>0)/4294967296,F=e=>e[Math.floor(P()*e.length)];function I(e,t,n,r,i,a,o,s,c=0,l=0,u=0,d=0){M.position.set(t,n,r),M.scale.set(i,a,o),M.rotation.set(l,u,d),M.updateMatrix(),A[e].push(M.matrix.clone()),j[e].push((s>>16)/255,(s>>8&255)/255,(s&255)/255,c)}let L=(...e)=>I(0,...e),R=(...e)=>I(1,...e),z=(...e)=>I(2,...e),B=(...e)=>I(3,...e),V=2501428,H=5657690,U=4727318,W=11766103,se=[7694165,6579043,7500404,7561305,5529192],ce=[5848888,3946810,5390140];function le(e,t,n,r,i=!1){let a=P()<(r?.42:.185),o=F(a?[14584646,13867102,15907448,12679999]:[1187115,2108475,1185817]);if(L(e,t,n+.03,.8,1.32,.11,V),B(e,t,n+.091,.68,1.19,1,o,a?5:1),L(e,t,n+.11,.038,1.19,.06,V),L(e,t+.2,n+.11,.76,.045,.06,V),L(e,t-.68,n+.11,.94,.085,.28,9010029),!r)return;let s=F([2438709,3027762,3883330]);for(let r of[-1,1]){let i=e+r*.59;L(i,t,n+.068,.34,1.31,.1,s);for(let e=0;e<10;e++)L(i,t-.54+e*.122,n+.132,.29,.031,.048,4409931,0,.4)}if(L(e,t+.71,n+.09,.95,.1,.24,7760994),i){L(e,t-.7,n+.47,1.87,.14,.94,7762026),L(e,t+.02,n+.9,1.84,.045,.05,V);for(let r=0;r<14;r++)L(e-.86+r*.132,t-.32,n+.906,.022,.71,.022,V);for(let r of[-1,1])L(e+r*.9,t+.02,n+.46,.05,.045,.88,V)}}function G(e,t,n,r,i=!1,a=!1){let o=5.25,s=3.5+r*2.2,c=a?11044965:F(se),l=F(ce);L(e,s/2,t-o/2,n,s,o,c);let u=Math.max(2,Math.floor(n/1.94));for(let a=0;a<r;a++){let r=4.64+a*2.2;for(let o=0;o<u;o++)le(e+(o-(u-1)/2)*n/u,r,t,i,i&&a===0)}if(!a){L(e,1.4,t+.04,n-.2,2.8,.11,3156781);for(let r=0;r<u;r++){let a=e+(r-(u-1)/2)*n/u;L(a,1.32,t+.13,n/u-.31,2.28,.05,V);let o=P()<.11;if(B(a,1.32,t+.164,n/u-.44,2.14,1,o?6112308:1383206,1),i){L(a,1.32,t+.206,.064,2.19,.079,V),L(a,1.969,t+.211,n/u-.43,.085,.077,V),L(a,1.009,t+.214,n/u-.42,.044,.075,V);for(let e=0;e<11;e++)L(a,2.427-e*.083,t+.242,n/u-.334,.073,.046,3488066,0,.057);L(a,.37,t+.187,n/u-.47,.241,.124,3224118)}}}L(e,3.5,t+.1,n+.04,.13,.42,6378835),L(e,s,t-o/2,n+.2,.22,5.59,4998466);for(let r of[-1,1])L(e,s+.52,t-o/2+r*1.35,n+.31,.13,2.96,l,3,r*.327);if(L(e,s+.995,t-o/2,n+.2,.12,.19,l),L(e-n*.24,s+1.04,t-o/2+.63,.46,1.04,.5,c),L(e-n*.24,s+1.62,t-o/2+.63,.63,.1,.68,H),i)for(let r of[-1,1]){L(e+r*(n*.5-.09),s*.5,t+.05,.12,s,.13,H);for(let i=0;i<3;i++){let a=e+r*n*.5,o=t-1-i*1.8;L(a,4.74,o,.11,1.31,.79,V),B(a+r*.062,4.74,o,.68,1.19,1,P()<.31?12944703:1384239,5,0,r*Math.PI/2),L(a+r*.075,4.74,o,.083,1.19,.041,V),L(a+r*.075,4.91,o,.083,.061,.79,V),L(a+r*.12,4.06,o,.31,.065,.94,7891037)}}}L(0,-.22,0,94,.36,72,856859,2),L(0,-.006,.88,65,.2,1.92,4737356,2);for(let e=-16;e<17;e++)L(e*.87,.029,1.86,.844,.163,.16,7827561);G(0,0,6.65,1,!0,!0),G(-6.02,-.26,5.4,2,!0),G(9.38,-.55,5.05,2,!0);for(let e=0;e<4;e++)for(let t=-4;t<=4;t++){let n=-(e+1)*8.55-P()*1.15;G(t*5.4+.74,n,5.29,1+Math.floor(P()*3))}for(let e of[-1,1])for(let t=0;t<3;t++)G(e*(14.7+t*5.32),-.83,5.26,t+1);L(0,1.72,.05,6.45,3.37,.17,3349012),L(0,.27,.12,6.4,.36,.19,4861217);let K=6369304;for(let e of[-1,1]){let t=e*1.72;L(t,1.32,.16,1.92,1.92,.1,K),B(t,1.39,.218,1.76,1.73,1,15565619,5);for(let e=0;e<4;e++){let n=.62+e*.383;L(t,n,.31,1.78,.066,.16,4333842),L(t,n+.026,.393,1.8,.018,.02,14719810,1);let r=e===3?4:6;for(let i=0;i<r;i++){let a=t+(i-(r-1)/2)*(1.55/r),o=F([13332521,13199909,14385715,14585661]),s=e===3?.29:.226;R(a,n+.11,.335,s,.132+P()*.05,.126,o,8,0,0,.06),(i===0||i===3)&&L(a,n-.008,.41,.136,.065,.016,15518628,1)}}for(let e of[-1,1])L(t+e*.85,1.37,.421,.072,1.85,.115,K),L(t+e*.47,1.37,.415,.019,1.82,.02,W);L(t,1.42,.45,.049,1.86,.075,U),L(t,2.13,.436,1.76,.062,.1,K),L(t,.49,.356,1.98,.11,.44,7886391),L(t,.28,.292,1.88,.27,.12,K),L(t,.265,.359,1.67,.17,.046,U);let n=e*2.965;L(n,2.16,.22,.07,.63,.1,V),L(n,2.47,.35,.08,.07,.44,V),z(n,2.365,.475,.25,.109,.25,V),z(n,2.196,.475,.134,.24,.134,16769945,1),z(n,2.04,.475,.196,.062,.196,V);for(let e of[-1,1])z(n+e*.074,2.19,.486,.02,.254,.02,V);for(let e=0;e<4;e++)L(n,.31+e*.44,.153,.54,.39,.09,8213818)}for(let e of[-1,1])L(e*.32,1.26,.205,.604,2.17,.16,U),B(e*.32,1.5,.293,.516,1.59,1,12019242,9),L(e*.32,.56,.297,.48,.12,.064,7554088),L(e*.32,1.69,.303,.58,.05,.058,K),L(e*.32,1.22,.304,.58,.041,.03,K),z(e*.123,1.035,.388,.034,.315,.034,16688714,1);L(0,.145,.489,1.51,.113,.72,9466188),L(0,.19,.427,1.45,.144,.45,8283477),L(0,1.461,.349,.365,.155,.041,4072472,0,0,0,-.108),L(0,1.464,.373,.241,.026,.008,16763778,1,0,0,-.108);for(let e of[-1,1])L(e*.068,1.598,.349,.011,.197,.012,U,0,0,0,e*.6);for(let e of[-1,1])for(let t of[.695,2.71])L(t*e,1.37,.241,.15,2.52,.38,K),L(t*e,1.42,.458,.052,2.36,.06,7420450),L(t*e,.36,.307,.214,.436,.43,6501665),L(t*e,2.43,.347,.214,.15,.38,6501665);L(0,3.049,.202,5.41,.917,.36,U),B(0,3.092,.394,4.76,.743,1,16777215,4),L(0,3.522,.256,5.53,.1,.521,6439206),L(0,2.698,.244,5.59,.08,.526,W);for(let e=-9;e<=9;e++){let t=e%2?15651988:10625555;L(e*.285,2.459,.846,.286,.043,1.085,t,0,.323),B(e*.285,2.189,1.366,.285,.237,1,t,6)}L(0,2.301,1.335,5.428,.032,.054,16166484,1);for(let e of[-1,1])L(e*2.664,2.136,.88,.042,.047,1.085,V,0,-.39),L(e*2.685,2.292,1.335,.054,.06,.076,V);function q(e,t,n){z(e,.34,t,.47,.497,.47,8601635),z(e,.557,t,.536,.099,.536,10439976),z(e,.76,t,.102,.48,.102,5321498);for(let r=0;r<137;r++){let i=r*2.39996,a=r/137,o=(1-a**1.8)*(.245+.067*P());R(e+o*Math.sin(i),.83+n*a,t+o*Math.cos(i),.14+o*.21,.19,.16,F([1913373,2374439,3293989,4475444]),7,0,0,P()-.5)}}q(-2.87,.91,1.03),q(2.954,.83,.94),L(-1.28,.577,1.216,.633,.933,.078,9262383,0,-.21,.17),L(-1.272,.59,1.272,.534,.785,.02,1579806,0,-.21,.17),L(-1.36,.577,1.014,.622,.933,.067,8275495,0,.21,.17);for(let e=0;e<6;e++)L(-1.28,.861-e*.09,1.252+e*.018,e===0?.37:P()*.19+.16,e===0?.035:.014,.032,16042898,0,-.21,.17);for(let e of[-2.5,-1.7,.45,2.1]){L(e,4.03,.96,.58,.178,.177,10440488);for(let t=0;t<26;t++){let n=e-.316+P()*.63;R(n,4.18+P()*.079,1.01+P()*.086,.146,.143,.139,4088116,7),t%3==0&&R(n,4.2+P()*.088,1.137,.085,.075,.075,11812141,0)}}function J(e,t){z(e,1.43,t,.087,2.87,.087,V),z(e,.42,t,.176,.83,.176,V),z(e,.142,t,.31,.277,.31,V),z(e,2.91,t,.37,.09,.37,V),z(e,3.16,t,.28,.38,.28,16760186,1),z(e,3.414,t,.463,.139,.463,V),R(e,3.52,t,.135,.17,.135,V);for(let n of[-1,1])for(let r of[-1,1])z(e+n*.128,3.155,t+r*.128,.026,.415,.026,V)}J(-4.796,1.6),J(7.56,1.55),J(4.47,-5.7);for(let e=0;e<4;e++)J(4.1,e*7.6-19.7-7.6);let Y=new n(0,1,0);function ue(e,t,n){let r=t.clone().sub(e),i=t.clone().lerp(e,.5);M.position.copy(i),M.scale.set(.016,r.length(),.016),M.quaternion.setFromUnitVectors(Y,r.normalize()),M.updateMatrix(),A[2].push(M.matrix.clone()),j[2].push(.061,.076,.085,0),n&&R(t.x,t.y-.046,t.z,.061,.084,.061,16761717,1)}for(let e=0;e<5;e++){let t;for(let r=0;r<=24;r++){let i=new n(2.8+4.91*r/24,4.88-.56*Math.sin(r/24*Math.PI),-1.6-e*3.22);t&&ue(t,i,r%2==0),t=i}}let de=k.map((e,t)=>{e.setAttribute(`tone`,new r(new Float32Array(j[t]),4));let n=new c(e,O,A[t].length);return A[t].forEach((e,t)=>n.setMatrixAt(t,e)),n.frustumCulled=!1,h.add(n),n}),X=0,Z=0,Q=!1,$=new n;return{draw(e,t=0){if(Q)return;let n=p.clientWidth,r=p.clientHeight;if(!n||!r)return;if(n!==X||r!==Z){X=n,Z=r;let e=Math.min(1.63,window.devicePixelRatio||1,Math.sqrt(158e4/(n*r))),t=Math.max(2,Math.round(n*e)),i=Math.max(2,Math.round(r*e));m.setSize(t,i,!1),y.setSize(t,i),g.aspect=n/r,g.fov=Math.max(30,Math.atan(.39/g.aspect)*360/Math.PI),g.updateProjectionMatrix()}E.value=e;let i=Math.min(1,Math.abs(t)),a=i*i*(2.42-1.42*i),o=11.54+Math.sin(e*.295)*.385+a*7.42,s=.36+Math.sin(e*.211)*.137+t*.27;g.position.set(o*Math.sin(s),4.35+Math.cos(e*.32)*.36+a*10.36,o*Math.cos(s)),$.set(.26+Math.cos(e*.25)*.151,2.09+a*.22,.615),D.value=g.position.distanceTo($),g.lookAt($),m.setRenderTarget(y),m.render(h,g),m.setRenderTarget(null),m.render(_,v)},dispose(){if(!Q){Q=!0;for(let e of de)e.dispose();k.forEach(e=>e.dispose()),T.dispose(),O.dispose(),x.geometry.dispose(),b.dispose(),y.dispose(),m.dispose()}}}}export{p as mountCity};