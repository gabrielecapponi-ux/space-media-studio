import {creaFila} from './fila.js';
import {preparaCassa} from './carico.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {attore} from './attore.js';
import {scenery} from './scenografia.js';
const {sin,cos,PI}=Math, {clamp,lerp,smoothstep}=T.MathUtils,rad=PI/180;
const interval=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const S=(t,a,b)=>smoothstep(t,a,b);
export const views=[[-.435,.18,11.14,.05,1.81,1.02],[-.13,.06,4.27,-.23,2.132,1.32],[.255,.295,5.02,1.63,.994,2.66]];
export async function makeStage(canvas,film=false){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:film,powerPreference:film?'high-performance':'low-power'});
 if(!gl)throw Error('WebGL 2 non disponibile');
 const loader=new GLTFLoader(), data=await Promise.all(['truck-studio','location'].map(id=>loader.loadAsync(new URL('./models/services/'+id+'.glb',document.baseURI).href)));
 const model=data[0].scene;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,16/9,.06,110);
 scene.userData.camera=camera;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true,preserveDrawingBuffer:film});
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
 const room=new RoomEnvironment(),bake=new T.PMREMGenerator(renderer);
 const env=bake.fromScene(room,.05,.1,80,{size:96});room.dispose();bake.dispose();
 scene.environment=env.texture;scene.environmentIntensity=.38;
 const key=new T.DirectionalLight(0xffefd7,2.3);
 key.position.set(-5.3,9,5.2);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-7.9,right:7.9,bottom:-7,top:7,near:.25,far:31});
 key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(film?2048:1024,film?2048:1024);key.shadow.normalBias=.018;key.shadow.bias=-.00022;key.shadow.radius=3;
 const edge=new T.DirectionalLight(0xffceb7,2.2);edge.position.set(1,4,-5);
 const dome=new T.HemisphereLight(0xfffefa,0xf5c1a8,.88);
 const glow=new T.PointLight(0xffb05c,5,4,1.8);glow.position.set(-.04,2.48,1.59);
 scene.add(key,edge,dome,glow,model);
 const actor=attore(data[1].scene);scene.add(actor.root);
 const get=name=>model.getObjectByName(name);
 const patio=get('life_patio'),awning=get('truck_awning'),sign=get('truck_roof_sign');
 const counter=get('truck_counter'),wheels=['front_left','front_right','rear_left','rear_right'].map(k=>get('truck_wheel_'+k));
 const goods=['life_counter_burger','life_ready_bag','life_packing_bag','life_wrap_burger'].map(get);
 const sky=scenery(scene);
 // The archival patio bake joins static hair to the tables. Fit fabric
 // baseball caps to the original seated pivots and add life to the crew.
 const hats=[['diner_one',1.32,0xfbce57],['diner_two',1.32,0x218366],['guest',1.67,0xed806b]];
 for(const [name,y,color] of hats){
  const guest=get('life_'+name);
  if(!guest)continue;
  const mat=new T.MeshStandardMaterial({color,roughness:.7});
  const crown=new T.Mesh(new T.SphereGeometry(1,28,12,0,PI*2,0,1.66),mat);
  crown.position.set(0,y+.065,-.006);crown.scale.set(.166,.188,.19);
  const brim=new T.Mesh(new T.SphereGeometry(1,24,8),mat);
  brim.position.set(0,y+.09,.167);brim.rotation.x=.057;brim.scale.set(.138,.015,.109);
  guest.add(crown,brim);
  const mark=new T.Mesh(new T.SphereGeometry(.026,14,9),new T.MeshStandardMaterial({color:0xfff0ce}));
  mark.position.set(0,y+.157,.155);mark.scale.z=.29;mark.rotation.x=-.5;guest.add(mark);
 }
 const members=['life_cook_head','life_packer_head','life_cook_right_arm','life_packer_left_arm','life_guest_right_arm','life_diner_one_right_arm'].map(get);
 const stances=members.map(n=>n?.rotation.clone());
 const bag=get('life_guest_bag');
 if(bag){bag.position.set(0,-.34,.302);bag.scale.setScalar(.68)}
 function animateCrew(t){
  members.forEach((n,i)=>{
   if(!n)return;
   n.rotation.copy(stances[i]);
   if(i<2){n.rotation.y+=.21*sin(t*1.93+i*4);n.rotation.x+=.10+.07*sin(3.1*t+i)}
   else {n.rotation.x-=.12+.107*sin(t*(i===2?4.25:2.52)+i);n.rotation.y+=.085*cos(2*t+i)}
  })
 }
 // Two striped pairs of bifold shutters, hinged at the edges of the hatch.
 const shutters=[-1,1].map(side=>{
  const hinge=new T.Group(),fold=new T.Group();
  hinge.position.set(-.162+side*1.18,2.104,1.416);
  fold.position.x=-side*.59;
  model.add(hinge);hinge.add(fold);
  for(const panel of [hinge,fold]){
   function trim(w,h,d,x,y,z,c){
    const slat=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.43}));
    slat.position.set(-side*x,y,z);panel.add(slat);
   }
   trim(.584,1.49,.045,.295,0,0,0x126b54);
   for(let i=0;i<4;i++)trim(.145,1.39,.036,.074+i*.147,.005,.025,i%2?0x219875:0xffe6c6);
   trim(.58,.064,.065,.295,-.693,.024,0x123f35);
   if(panel===fold)trim(.042,.23,.069,.502,0,.07,0xf1ad40);
  }
  return open=>{
   const angle=side*1.483*S(open,.15,.96);
   hinge.rotation.y=angle;fold.rotation.y=-2*angle;
  }
 });
 const potted=patio.children.find(n=>n.name.includes('planter')&&n.position.x<0);
 if(potted)potted.visible=false;
 const runway=new T.Group();scene.add(runway);runway.add(model,actor.root,glow);
 for(const item of [actor.root,model])item.traverse(o=>{
  if(!o.isMesh)return;
  o.castShadow=!o.material.transparent;o.receiveShadow=true;
  const m=o.material;
  if(m.name==='truck_mint_enamel'){m.color.set(0x24b290);m.roughness=.29;m.metalness=.15}
  if(m.name==='truck_green_glass'){m.opacity=.07;m.depthWrite=false}
  if(m.name==='truck_headlamp_lens'||m.name==='truck_warm_led'){m.emissive.set(0xffc265);m.emissiveIntensity=1.36}
 });
 const map=document.createElement('canvas');map.width=map.height=128;
 const ctx=map.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(26,12,16,.91)');g.addColorStop(.51,'rgba(38,20,25,.38)');g.addColorStop(1,'rgba(67,35,13,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const shade=new T.CanvasTexture(map),quad=new T.PlaneGeometry(1,1);
 function contact(parent,x,z,w,d,opacity){
   const mat=new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false,toneMapped:false});
   const patch=new T.Mesh(quad,mat);patch.rotation.x=-PI*.5;patch.position.set(x,.023,z);patch.scale.set(w,d,1);parent.add(patch);return patch
 }
 contact(model,0,0,7.4,4.2,.83);
 for(const x of [-1.93,1.83])for(const z of [-1.07,1.07])contact(model,x,z,1.26,.85,.85);
 for(const [x,z] of [[3.18,2.21],[.36,3.7],[2.55,2.25],[.35,3.05],[3.35,.52],[1.75,1.48]])contact(patio,x,z,1.12,.92,.6);
 for(const [x,z] of [[3.37,3.25],[-.66,3.39]])contact(patio,x,z,.67,.67,.85);
 const feet=contact(runway,0,0,2.26,1.2,.84);
 // Warm marquees line the canopy. Each string is one instanced draw.
 const bulbs=new T.InstancedMesh(new T.SphereGeometry(.041,12,8),new T.MeshBasicMaterial({color:new T.Color(0xffcc79).multiplyScalar(film?4.7:1.55),toneMapped:false}),14);
 for(let i=0;i<14;i++)bulbs.setMatrixAt(i,new T.Matrix4().makeTranslation(-1.19+i*.161,-.052,1.012));
 awning.add(bulbs);
 const ribbon=new T.InstancedMesh(new T.BoxGeometry(.074,.141,.012),new T.MeshStandardMaterial({roughness:.4,side:T.DoubleSide}),87);
 ribbon.frustumCulled=false;
 const tmp=new T.Object3D();
 for(let i=0;i<87;i++)ribbon.setColorAt(i,new T.Color([0xffdb4d,0xff85ac,0x26deb4,0xff743a,0xfff1de][i%5]));
 scene.add(ribbon);
 function shower(t){
  ribbon.visible=t>0&&t<3.6;
  if(!ribbon.visible)return;
  for(let i=0;i<87;i++){
   const k=i*4.9255,age=t-(i%10)*.043;
   tmp.position.set(-.85+cos(k)*(.48+age*2.7),2.1+age*(4.27+sin(7*k)*2.21)-age*age*2.39,1+sin(k)*1.48+age*.74);
   tmp.rotation.set(k+age*4.45,age*3.2+k*.12,age*7+k);
   tmp.scale.setScalar(age<0||tmp.position.y<.05?0:.91);
   tmp.updateMatrix();ribbon.setMatrixAt(i,tmp.matrix)
  }ribbon.instanceMatrix.needsUpdate=true
 }
 let last=-1;
 function light(index,t,traveled){
  sky(index,t,traveled);
  if(last===index)return;
  last=index;
  const night=index===0;
  key.color.set(night?0xffdabd:0xffecd4);key.intensity=night?1.62:2.35;
  edge.color.set(night?0xff81b5:0xffdf96);edge.intensity=night?5.7:2.92;
  dome.color.set(night?0xa4bfff:0xfffafa);dome.intensity=night?.77:.82;
  glow.intensity=(night?4.2:1.55);scene.environmentIntensity=night?.38:.31;
  renderer.shadowMap.needsUpdate=true;
 }
 function cameraAt(p,adapt=false){
  const [a,e,r,x,y,z]=p,dist=r*(adapt?Math.max(1,1.37/camera.aspect):1);
  camera.position.set(x+sin(a)*cos(e)*dist,y+sin(e)*dist,z+cos(a)*cos(e)*dist);
  camera.lookAt(x,y,z);
 }
 function place(t,x,y,z,a,scale,pose){
  actor.root.position.set(x,y,z);actor.root.rotation.y=a;actor.root.scale.setScalar(scale);
  actor.pose(t,{dress:1,walk:0,wave:0,serve:0,drive:0,...pose});
  feet.position.x=x;feet.position.z=z;feet.scale.set(scale*2.25,scale*1.29,1);feet.visible=y<.54;
 }
 function truck(t,x,dist,open,people,shaking=0){
  model.position.set(x,shaking*.018*(1+sin(t*19)),0);
  model.rotation.z=shaking*.009*sin(t*9);
  for(const w of wheels)w.rotation.z=dist/.47;
  patio.visible=people>.002;patio.scale.setScalar(Math.max(.001,people));patio.position.x=(1-people)*3.65+(film?2.45:0);patio.position.z=(1-people)*2.65;animateCrew(t);
  for(const move of shutters)move(open);awning.rotation.x=lerp(1.54,.09,S(open,0,.61));
  counter.rotation.x=lerp(1.43,0,open);counter.visible=open>.16;
  sign.position.y=lerp(2.55,3.46,open);sign.visible=open>.04;
  for(const o of goods)o.visible=open>.8;
  glow.position.x=x-.04;glow.intensity=(last===0?4.2:1.55)*open;
 }
// The film is rendered off-screen at full size. The interactive web viewer
 // uses the direct path, without extra fullscreen passes on mobile GPUs.
 let target,pass,packed,buffer;
 if(film){
  packed=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  target=new T.WebGLRenderTarget(1,1,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
  pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,uniforms:{hdr:{value:false},src:{value:target.texture},zmap:{value:target.depthTexture},focus:{value:5},ratio:{value:1.777},opening:{value:0}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D src,zmap;uniform bool hdr;uniform float focus,ratio,opening;
    float depth(vec2 p){float d=texture2D(zmap,p).r;return .06*110./(110.-d*(110.-.06));}
    void main(){
     float z=depth(v);
     float blur=clamp(1.38*(abs(z-focus)/max(.2,z)-.115),0.,1.);
     vec3 base=texture2D(src,v).rgb, color=base,bloom=vec3(0.);
     float sum=1.;
     for(int i=1;i<=29;i++){
      float r=sqrt(float(i)/29.),a=float(i)*2.399963;
      vec2 xy=vec2(cos(a)/ratio,sin(a))*r;
      vec2 uv=v+xy*blur*.016;
      vec3 s=texture2D(src,uv).rgb;
      float w=abs(depth(uv)-z)<.5*z?1.:.09;
      color+=w*s;sum+=w;
      vec3 c=texture2D(src,v+xy*.025).rgb;
      bloom+=max(c-vec3(.72),vec3(0.));
     }
     color=color/sum+bloom*.0079;
     vec2 centred=v-.50;
     color*=1.025-.52*dot(centred,centred);
     if (hdr) {
       // Scene-linear sRGB primaries to BT.2020. Preserve speculars above
       // paper white, then apply the ST 2084 transfer at full precision.
       vec3 linear = max(color,vec3(0.));
       vec3 wide=mat3(.627404,.069097,.016391,.329283,.91954,.088013,.043313,.011362,.895595)*linear;
       vec3 nits=vec3(900.)*(1.-exp(-wide*.242));
       vec3 p=pow(nits*.0001,vec3(2610./16384.));
       vec3 pq=pow((.8359375+18.8515625*p)/(1.+18.6875*p),vec3(2523./32.));
       uvec3 code=uvec3(clamp(pq*1023.+.5,0.,1023.));
       uint rgb=(code.r<<20u)|(code.g<<10u)|code.b;
       gl_FragColor=vec4(uvec4(rgb,rgb>>8u,rgb>>16u,rgb>>24u)&255u)/255.;
       return;
     }
     gl_FragColor=vec4(color,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     gl_FragColor.rgb+=.012*(fract(sin(dot(v,vec2(57.34,81.89)))*23745.)-.5);
    }`
  }));pass.frustumCulled=false;
 }
 function expose(focus){
  const u=pass.material.uniforms;
  u.ratio.value=camera.aspect;u.focus.value=focus;
  renderer.setRenderTarget(target);renderer.render(scene,camera);
  u.hdr.value=false;
  renderer.setRenderTarget(null);renderer.render(pass,camera);
 }
 function readPQ(){
  pass.material.uniforms.hdr.value=true;
  renderer.setRenderTarget(packed);renderer.render(pass,camera);
  renderer.readRenderTargetPixels(packed,0,0,packed.width,packed.height,buffer);
  renderer.setRenderTarget(null);
  return buffer
 }
 const cassa=film?preparaCassa(runway):null;
 const fila=film?creaFila(runway,model,contact):null;
 function filmFrame(t){
  // Absolute, deterministic time in seconds. Screen direction is toward
  // the cab, then left on the road and on arrival.
  runway.rotation.y=0;
  let focus;
  cassa.visible=false;fila(-1);shower(0);
  if(t<1.95){
   const start=S(t,.07,.57),dress=interval(t,.06,1.42),turn=S(t,1.48,1.95);
   cameraAt([.19-.31*turn,.06+.075*turn,5.08+.68*turn-.19*sin(PI*S(t,0,1.41)),-4.38+.55*turn,1.18,2.32]);
   light(4,t,0);truck(t,0,0,0,0);
   place(t,-4.38+.34*turn,.19*(1-start),2.33,1.09*turn,1,{dress,walk:turn,wave:sin(PI*S(t,1.09,1.89))});
   actor.root.scale.y*=.84+.16*start+.068*sin(PI*start);
   focus=4.66+.6*turn;
  }else if(t<4.64){
   const approach=S(t,1.95,2.89),toss=S(t,2.89,3.3),slide=interval(t,3.03,3.73);
   const p=S(t,2.23,4.59),dash=S(t,3.68,4.36),hop=S(t,4.13,4.61);
   const x=-2.06+1.54*approach-1.31*dash, z=3.0-.17*approach-.94*dash-1.31*hop;
   const angle=1.28+1.21*approach-3.78*dash+1.02*hop;
   cameraAt([.65-.91*p,.18-.069*p,6.52+.95*p,-1.16+.84*approach-1.31*dash,1.55+.18*p,2.40-.9*p]);
   light(4,t,0);truck(t,0,0,1-S(t,3.65,4.31),0);
   place(t,x,.09*Math.abs(sin(14*t))*(sin(approach*PI)+sin(dash*PI))+.18*sin(PI*toss)+1.55*hop+.51*sin(PI*hop),z,angle,lerp(1,.37,hop),
     {walk:sin(approach*PI)+sin(dash*PI),drive:hop,carry:1-S(t,3.16,3.53),lift:toss});
   const held=1-S(t,2.9,3.03);
   cassa.visible=t<3.73;
   cassa.position.set(lerp(.072,x+.923*sin(angle),held),.82+.045*sin(t*12)*held+.76*slide+3.06*slide*(1-slide)+.19*(1-held)*(1-slide),lerp(1.99-1.28*slide,z+.923*cos(angle),held));
   cassa.rotation.set(.16*sin(PI*slide),lerp(angle,PI,slide),.12*sin(PI*slide));
   cassa.scale.setScalar(1-.12*slide);
   focus=6.1+1.15*p;
  }else if(t<7.64){
   const u=interval(t,4.64,7.64),p=S(u,.06,.94),trip=10*u+18*u*u;
   cameraAt([lerp(.085,-.61,p),lerp(.026,.135,p),lerp(2.68,10.05,p),lerp(-1.81,-.31,p),lerp(2.06,1.44,p),lerp(.8,0,p)]);
   light(3,t,trip);truck(t,0,trip,0,0,1);
   place(t,-1.817,1.555+.015*sin(19*t),.54,-.27,.37,{drive:1});
   focus=lerp(2.65,9.3,p);
  }else{
   const a=t-7.64,u=t-9.08,stop=1-Math.pow(1-interval(a,0,1.5),3),x=(1-stop)*7;
   const opens=S(u,0,1.08),patio=S(u,.33,1.23),turn=S(a,0,2.4),service=S(u,1.29,3.05);
   const pop=S(u,4.9,5.48),push=S(u,4.37,6.63);
   if(u<4.29){
    cameraAt([lerp(-.89,-.43,turn)+.144*service,.078+.15*turn+.108*service,11.43+.58*turn-6.32*service,lerp(.92,-.06,turn)-.28*service,1.75-.25*service,.94+.92*service]);
    focus=10.4-5.46*service;
   }else{
    cameraAt([-.405+.28*push,.206-.163*push,9.7-4.1*push,-.89-1.07*push,1.63-.43*push,2.09+.83*push]);
    focus=8.52-3.45*push;
   }
   light(0,t,0);truck(t,x,7*stop,opens,patio,1-stop);
   fila(u);
   if(u<.5)place(t,x-1.817,1.52,.54,-.27,.37,{drive:1});
   else place(t,-1.9-.04*push,.54*sin(PI*pop),2.57+.56*push,-.22+.15*push,Math.max(.00001,pop)*(.88+.12*push),
     {wave:sin(PI*S(u,5.2,6.58)),serve:S(u,5.4,6.19)});
   shower(u<4.3?u-.87:u-5.32)
  }
  renderer.shadowMap.needsUpdate=true;
  expose(focus)
 }
 function show(t,index,pose,opening,burst){
  const [az,el,r,x,y,z]=pose,turn=-.435-az;if(Math.abs(turn-runway.rotation.y)>.0001)renderer.shadowMap.needsUpdate=true;
  runway.rotation.y=turn;cameraAt([-.435,el,r,x*cos(turn)+z*sin(turn),y,z*cos(turn)-x*sin(turn)],true);light(index,t,0);truck(t,0,0,opening,1);
  place(t,-1.68,0,2.43,-.29,.754,{wave:.8*burst,serve:smoothstep(t,.61,1.58)});
  shower(index===0||index===2?t:0);
  if(opening<1||t<2.55)renderer.shadowMap.needsUpdate=true;
  renderer.render(scene,camera)
 }
 function resize(w,h){renderer.setSize(w,h,false);target?.setSize(w,h);packed?.setSize(w,h);if(film)buffer=new Uint8Array(w*h*4);camera.aspect=w/h;camera.updateProjectionMatrix()}
 return {resize,filmFrame,readPQ,show,dispose(){
  packed?.dispose();target?.dispose();pass?.material.dispose();pass?.geometry.dispose();const resources=new Set();
  for(const root of [scene,data[1].scene])root.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();resources.add(o.geometry);for(const mat of [o.material].flat()){resources.add(mat);for(const prop of Object.values(mat))if(prop?.isTexture)resources.add(prop)}}});
  resources.forEach(o=>o.dispose());key.shadow.dispose();env.dispose();renderer.dispose()
 }}
}
