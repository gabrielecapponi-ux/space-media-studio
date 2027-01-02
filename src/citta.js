import {
  WebGLRenderer, WebGLRenderTarget, LinearMipmapLinearFilter, PerspectiveCamera, Scene,
  OrthographicCamera, InstancedMesh, InstancedBufferAttribute, ShaderMaterial,
  PlaneGeometry, BoxGeometry, SphereGeometry, CylinderGeometry, Mesh, CanvasTexture,
  Object3D, Vector3
} from 'three';

// Miniature street at blue hour. The buildings and furniture are batched by
// shape. A single light field ties the bakery, street and window spill together.
const vertex = /* glsl */ `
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
`;
const fragment = /* glsl */ `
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
`;

const lens = /* glsl */ `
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
`;

export function mountCity(canvas){
  const renderer=new WebGLRenderer({canvas,antialias:false,powerPreference:'low-power',alpha:false});
  renderer.setClearColor(0x020407,1);
  const scene=new Scene(), camera=new PerspectiveCamera(35,1,.1,80);
  const screen=new Scene(), view=new OrthographicCamera(-1,1,1,-1,.1,4);
  view.position.z=1;
  const target=new WebGLRenderTarget(1,1,{minFilter:LinearMipmapLinearFilter,generateMipmaps:true});
  const material=new ShaderMaterial({uniforms:{town:{value:target.texture}},vertexShader:`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,fragmentShader:lens});
  const quad=new Mesh(new PlaneGeometry(2,2),material);
  screen.add(quad);

  const enamel=document.createElement('canvas');
  enamel.width=1024;enamel.height=160;
  const pen=enamel.getContext('2d');
  const g=pen.createLinearGradient(0,0,0,160);
  g.addColorStop(0,'#2c1109');g.addColorStop(.4,'#592815');g.addColorStop(1,'#371707');
  pen.fillStyle=g;pen.fillRect(0,0,1024,160);
  pen.strokeStyle='#d99144';pen.lineWidth=3;pen.strokeRect(12,9,1000,142);
  pen.textBaseline='middle';pen.textAlign='center';
  pen.font='bold 124px Georgia, serif';pen.shadowBlur=20;pen.shadowColor='#ff840c';pen.fillStyle='#ffedb9';
  Array.from('FORNO').forEach((letter,i)=>pen.fillText(letter,512+(i-2)*140,89));
  for (const x of [81,943]){
    pen.lineWidth=4;pen.beginPath();pen.moveTo(x-25,80);pen.lineTo(x+25,80);pen.stroke();
  }
  const label=new CanvasTexture(enamel);
  const time={value:0},focus={value:10};
  const paint=new ShaderMaterial({uniforms:{seconds:time,focus,label:{value:label}},vertexShader:vertex,fragmentShader:fragment});
  const parts=[new BoxGeometry(),new SphereGeometry(.5,8,7),new CylinderGeometry(.5,.5,1,10),new PlaneGeometry()];
  const items=parts.map(()=>[]),colors=parts.map(()=>[]);
  const obj=new Object3D();
  let seed=3185;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rand()*a.length)];
  function shape(k,x,y,z,w,h,d,c,mode=0,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    obj.rotation.set(rx,ry,rz);
    obj.updateMatrix();
    items[k].push(obj.matrix.clone());
    colors[k].push((c>>16)/255,((c>>8)&255)/255,(c&255)/255,mode);
  }
  const box=(...a)=>shape(0,...a),bulb=(...a)=>shape(1,...a),rod=(...a)=>shape(2,...a),panel=(...a)=>shape(3,...a);
  const iron=0x262b34,lead=0x56545a,oak=0x482216,brass=0xb38957;
  const walls=[0x756755,0x646363,0x727274,0x736059,0x545e68];
  const tiles=[0x593f38,0x3c393a,0x523f3c];
  function windowAt(x,y,z,near,balcony=false){
    const glow=rand()<(near?.42:.185);
    const hue=glow?pick([0xde8b46,0xd3985e,0xf2ba78,0xc17b3f]):pick([0x121d2b,0x202c3b,0x121819]);
    box(x,y,z+.03,.8,1.32,.11,iron);
    panel(x,y,z+.091,.68,1.19,1,hue,glow?5:1);
    box(x,y,z+.11,.038,1.19,.06,iron);
    box(x,y+.2,z+.11,.76,.045,.06,iron);
    box(x,y-.68,z+.11,.94,.085,.28,0x897b6d);
    if(!near)return;
    const shutter=pick([0x253635,0x2e3332,0x3b4142]);
    for(const dir of [-1,1]){
      const xx=x+dir*.59;
      box(xx,y,z+.068,.34,1.31,.1,shutter);
      for(let j=0;j<10;j++)box(xx,y-.54+j*.122,z+.132,.29,.031,.048,0x434a4b,0,.4);
    }
    box(x,y+.71,z+.09,.95,.1,.24,0x766c62);
    if(balcony){
      box(x,y-.7,z+.47,1.87,.14,.94,0x76706a);
      box(x,y+.02,z+.9,1.84,.045,.05,iron);
      for(let i=0;i<14;i++)box(x-.86+i*.132,y-.32,z+.906,.022,.71,.022,iron);
      for(const s of [-1,1])box(x+s*.90,y+.02,z+.46,.05,.045,.88,iron);
    }
  }
  function block(x,z,width,stories,near=false,bakery=false){
    const depth=5.25, height=3.5+stories*2.2;
    const wall=bakery?0xa88865:pick(walls),tile=pick(tiles);
    box(x,height/2,z-depth/2,width,height,depth,wall);
    const columns=Math.max(2,Math.floor(width/1.94));
    for(let i=0;i<stories;i++){
      const by=4.64+i*2.2;
      for(let j=0;j<columns;j++){
        windowAt(x+(j-(columns-1)/2)*width/columns,by,z,near,near&&i===0);
      }
    }
    if(!bakery){
      box(x,1.4,z+.04,width-.2,2.8,.11,0x302b2d);
      for(let j=0;j<columns;j++){
        const wx=x+(j-(columns-1)/2)*width/columns;
        box(wx,1.32,z+.13,width/columns-.31,2.28,.05,iron);
        const open=rand()<.11;
        panel(wx,1.32,z+.164,width/columns-.44,2.14,1,open?0x5d4434:0x151b26,1);
        if(near){
          box(wx,1.32,z+.206,.064,2.19,.079,iron);
          box(wx,1.969,z+.211,width/columns-.43,.085,.077,iron);
          box(wx,1.009,z+.214,width/columns-.42,.044,.075,iron);
          for(let row=0; row<11; row++){
            box(wx,2.427-row*.083,z+.242,width/columns-.334,.073,.046,0x353942,0,.057);
          }
          box(wx,.37,z+.187,width/columns-.47,.241,.124,0x313236);
        }
      }
    }
    box(x,3.5,z+.1,width+.04,.13,.42,0x615553);
    box(x,height,z-depth/2,width+.2,.22,depth+.34,0x4c4542);
    for(const s of [-1,1]){
      box(x,height+.52,z-depth/2+s*1.35,width+.31,.13,2.96,tile,3,s*.327);
    }
    box(x,height+.995,z-depth/2,width+.2,.12,.19,tile);
    box(x-width*.24,height+1.04,z-depth/2+.63,.46,1.04,.5,wall);
    box(x-width*.24,height+1.62,z-depth/2+.63,.63,.1,.68,lead);
    if(near){
      for(const s of [-1,1]){
        box(x+s*(width*.5-.09),height*.5,z+.05,.12,height,.13,lead);
        for(let i=0;i<3;i++){
          const wx=x+s*width*.5, wz=z-1-i*1.8;
          box(wx,4.74,wz,.11,1.31,.79,iron);
          panel(wx+s*.062,4.74,wz,.68,1.19,1,rand()<.31?0xc5853f:0x151f2f,5,0,s*Math.PI/2);
          box(wx+s*.075,4.74,wz,.083,1.19,.041,iron);
          box(wx+s*.075,4.91,wz,.083,.061,.79,iron);
          box(wx+s*.12,4.06,wz,.31,.065,.94,0x78685d);
        }
      }
    }
  }
  box(0,-.22,0,94,.36,72,0x0d131b,2);
  box(0,-.006,.88,65,.2,1.92,0x48494c,2);
  for(let i=-16;i<17;i++)box(i*.87,.029,1.86,.844,.163,.16,0x777069);
  block(0,0,6.65,1,true,true);
  block(-6.02,-.26,5.4,2,true);
  block(9.38,-.55,5.05,2,true);
  for(let i=0;i<4;i++){
    for(let col=-4;col<=4;col++){
      const z=-(i+1)*8.55-rand()*1.15;
      block(col*5.4+.74,z,5.29,1+Math.floor(rand()*3));
    }
  }
  for(const s of [-1,1])for(let i=0;i<3;i++)block(s*(14.7+i*5.32),-.83,5.26,i+1);

  // Timber storefront with lit panes, tiered bread displays and glazed doors.
  box(0,1.72,.05,6.45,3.37,.17,0x331a14);
  box(0,.27,.12,6.4,.36,.19,0x4a2d21);
  const wood=0x613018;
  for(const s of [-1,1]){
    const center=s*1.72;
    box(center,1.32,.16,1.92,1.92,.1,wood);
    panel(center,1.39,.218,1.76,1.73,1,0xed8333,5);
    for(let i=0;i<4;i++){
      const by=.62+i*.383;
      box(center,by,.31,1.78,.066,.16,0x422112);
      box(center,by+.026,.393,1.8,.018,.02,0xe09b42,1);
      const n=i===3?4:6;
      for(let j=0;j<n;j++){
        const px=center+(j-(n-1)/2)*(1.55/n);
        const crust=pick([0xcb7029,0xc96a25,0xdb8233,0xde8f3d]);
        const bw=i===3?.29:.226;
        bulb(px,by+.11,.335,bw,.132+rand()*.05,.126,crust,8,0,0,.06);
        if(j===0||j===3)box(px,by-.008,.41,.136,.065,.016,0xeccba4,1);
      }
    }
    for(const dir of [-1,1]){
      box(center+dir*.85,1.37,.421,.072,1.85,.115,wood);
      box(center+dir*.47,1.37,.415,.019,1.82,.02,brass);
    }
    box(center,1.42,.45,.049,1.86,.075,oak);
    box(center,2.13,.436,1.76,.062,.1,wood);
    box(center,.49,.356,1.98,.11,.44,0x785637);
    box(center,.28,.292,1.88,.27,.12,wood);
    box(center,.265,.359,1.67,.17,.046,oak);
    // Lamp brackets.
    const x=s*2.965;
    box(x,2.16,.22,.07,.63,.1,iron);
    box(x,2.47,.35,.08,.07,.44,iron);
    rod(x,2.365,.475,.25,.109,.25,iron);
    rod(x,2.196,.475,.134,.24,.134,0xffe399,1);
    rod(x,2.04,.475,.196,.062,.196,iron);
    for(const dir of [-1,1])rod(x+dir*.074,2.19,.486,.02,.254,.02,iron);
    for(let j=0;j<4;j++)box(x,.31+j*.44,.153,.54,.39,.09,0x7d553a);
  }
  for(const s of [-1,1]){
    box(s*.32,1.26,.205,.604,2.17,.16,oak);
    panel(s*.32,1.5,.293,.516,1.59,1,0xb7662a,9);
    box(s*.32,.56,.297,.48,.12,.064,0x734428);
    box(s*.32,1.69,.303,.58,.05,.058,wood);
    box(s*.32,1.22,.304,.58,.041,.03,wood);
    rod(s*.123,1.035,.388,.034,.315,.034,0xfea64a,1);
  }
  box(0,.145,.489,1.51,.113,.72,0x90714c);
  box(0,.19,.427,1.45,.144,.45,0x7e6555);
  // Narrow hanging sign behind the door glass.
  box(0,1.461,.349,.365,.155,.041,0x3e2418,0,0,0,-.108);
  box(0,1.464,.373,.241,.026,.008,0xffcb82,1,0,0,-.108);
  for(const s of [-1,1]){
    box(s*.068,1.598,.349,.011,.197,.012,oak,0,0,0,s*.60);
  }
  for(const s of [-1,1])for(const x of [.695,2.71]){
    box(x*s,1.37,.241,.15,2.52,.38,wood);
    box(x*s,1.42,.458,.052,2.36,.06,0x713a22);
    box(x*s,.36,.307,.214,.436,.43,0x633521);
    box(x*s,2.43,.347,.214,.15,.38,0x633521);
  }
  // Letterbox and striped awning.
  box(0,3.049,.202,5.41,.917,.36,oak);
  panel(0,3.092,.394,4.76,.743,1,0xffffff,4);
  box(0,3.522,.256,5.53,.1,.521,0x624126);
  box(0,2.698,.244,5.59,.08,.526,brass);
  for(let i=-9;i<=9;i++){
    const col=i%2?0xeed494:0xa22213;
    box(i*.285,2.459,.846,.286,.043,1.085,col,0,.323);
    panel(i*.285,2.189,1.366,.285,.237,1,col,6);
  }
  box(0,2.301,1.335,5.428,.032,.054,0xf6ae54,1);
  for(const s of [-1,1]){
    box(s*2.664,2.136,.88,.042,.047,1.085,iron,0,-.39);
    box(s*2.685,2.292,1.335,.054,.06,.076,iron);
  }
  function plant(x,z,h){
    rod(x,.34,z,.47,.497,.47,0x834023);
    rod(x,.557,z,.536,.099,.536,0x9f4d28);
    rod(x,.76,z,.102,.48,.102,0x51331a);
    for(let i=0;i<137;i++){
      const a=i*2.39996,u=i/137,r=(1.-Math.pow(u,1.8))*(.245+.067*rand());
      bulb(x+r*Math.sin(a),.83+h*u,z+r*Math.cos(a),.14+r*.21,.19,.16,
        pick([0x1d321d,0x243b27,0x324325,0x444a34]),7,0,0,rand()-.5);
    }
  }
  plant(-2.87,.91,1.03);plant(2.954,.83,.94);
  // Chalkboard leaning forward onto the pavement.
  box(-1.28,.577,1.216,.633,.933,.078,0x8d552f,0,-.21,.17);
  box(-1.272,.59,1.272,.534,.785,.02,0x181b1e,0,-.21,.17);
  box(-1.36,.577,1.014,.622,.933,.067,0x7e4627,0,.21,.17);
  for(let i=0;i<6;i++)box(-1.28,.861-i*.09,1.252+i*.018,i===0?.37:rand()*.19+.16,i===0?.035:.014,.032,0xf4cb92,0,-.21,.17);
  for(const x of [-2.5,-1.7,.45,2.1]){
    box(x,4.03,.96,.58,.178,.177,0x9f4f28);
    for(let i=0;i<26;i++){
      const px=x-.316+rand()*.63;
      bulb(px,4.18+rand()*.079,1.01+rand()*.086,.146,.143,.139,0x3e6134,7);
      if(i%3===0)bulb(px,4.20+rand()*.088,1.137,.085,.075,.075,0xb43d2d,0);
    }
  }
  function streetLamp(x,z){
    rod(x,1.43,z,.087,2.87,.087,iron);
    rod(x,.42,z,.176,.83,.176,iron);
    rod(x,.142,z,.31,.277,.31,iron);
    rod(x,2.91,z,.37,.09,.37,iron);
    rod(x,3.16,z,.28,.38,.28,0xffbd7a,1);
    rod(x,3.414,z,.463,.139,.463,iron);
    bulb(x,3.52,z,.135,.17,.135,iron);
    for(const s of [-1,1])for(const side of [-1,1])rod(x+s*.128,3.155,z+side*.128,.026,.415,.026,iron);
  }
  streetLamp(-4.796,1.6);streetLamp(7.56,1.55);streetLamp(4.47,-5.7);
  for(let i=0;i<4;i++){
    const origin=i*7.6-19.7;
    streetLamp(4.1,origin-7.6);
  }
  // Fine cables span the alley. Tiny local points soften in the depth pass.
  const forward=new Vector3(0,1,0);
  function wire(a,b,c){
    const direction=b.clone().sub(a);
    const mid=b.clone().lerp(a,.5);
    obj.position.copy(mid);
    obj.scale.set(.016,direction.length(),.016);
    obj.quaternion.setFromUnitVectors(forward,direction.normalize());
    obj.updateMatrix();
    items[2].push(obj.matrix.clone());colors[2].push(.061,.076,.085,0);
    if(c)bulb(b.x,b.y-.046,b.z,.061,.084,.061,0xffc375,1);
  }
  for(let i=0;i<5;i++){
    let last;
    for(let j=0;j<=24;j++){
      const p=new Vector3(2.8+4.91*j/24,4.88-.56*Math.sin(j/24*Math.PI),-1.6-i*3.22);
      if(last)wire(last,p,j%2===0);
      last=p;
    }
  }
  const batches=parts.map((geometry,k)=>{
    geometry.setAttribute('tone',new InstancedBufferAttribute(new Float32Array(colors[k]),4));
    const mesh=new InstancedMesh(geometry,paint,items[k].length);
    items[k].forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.frustumCulled=false;
    scene.add(mesh);
    return mesh;
  });
  let width=0,height=0,dead=false;
  const aim=new Vector3();
  return {
    draw(t,progress=0){
      if(dead)return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      if(w!==width||h!==height){
        width=w;height=h;
        const ratio=Math.min(1.63,window.devicePixelRatio||1,Math.sqrt(1580000/(w*h)));
        const ww=Math.max(2,Math.round(w*ratio)),hh=Math.max(2,Math.round(h*ratio));
        renderer.setSize(ww,hh,false);
        target.setSize(ww,hh);
        camera.aspect=w/h;
        camera.fov=Math.max(30,Math.atan(.39/camera.aspect)*360/Math.PI);
        camera.updateProjectionMatrix();
      }
      time.value=t;
      const amount=Math.min(1,Math.abs(progress));
      const offset=amount*amount*(2.42-1.42*amount);
      const distance=11.54+Math.sin(t*.295)*.385+offset*7.42;
      const a=.36+Math.sin(t*.211)*.137+progress*.27;
      camera.position.set(distance*Math.sin(a),4.35+Math.cos(t*.32)*.36+offset*10.36,distance*Math.cos(a));
      aim.set(.26+Math.cos(t*.25)*.151,2.09+offset*.22,.615);
      focus.value=camera.position.distanceTo(aim);
      camera.lookAt(aim);
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(screen,view);
    },
    dispose(){
      if(dead)return;
      dead=true;
      for(const b of batches)b.dispose();
      parts.forEach(p=>p.dispose());
      label.dispose();paint.dispose();quad.geometry.dispose();material.dispose();
      target.dispose();renderer.dispose();
    }
  };
}
