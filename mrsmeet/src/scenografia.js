import * as T from 'three';
const pi=Math.PI,TAU=2*pi;
export function scenery(scene){
 const group=(parent,...xyz)=>{const a=new T.Group();a.position.set(...xyz);parent.add(a);return a};
 const land=group(scene,0,0,0),park=group(scene,0,0,0),festival=group(scene,0,0,0),party=group(scene,0,0,0),drive=group(scene,0,0,0),shop=group(scene,0,0,0);
 const wheel=group(festival,6.45,3.39,-7.5);wheel.rotation.y=-.60;
 const spinner=group(wheel,0,0,0);
 const foam=0xfff1cc,pine=0x143d36,coral=0xf36355,mint=0x2da687,lemon=0xffcd46,pink=0xff8eb0;
 const inks=[coral,lemon,mint,pink,foam];
 const world=new Map(),tmp=new T.Object3D();
 const mats=[new T.MeshStandardMaterial({roughness:.8}),new T.MeshBasicMaterial({toneMapped:false}),new T.MeshStandardMaterial({roughness:.24,metalness:.22})];
 const shapes={b:new T.BoxGeometry(),c:new T.CylinderGeometry(.5,.5,1,16),s:new T.SphereGeometry(.5,16,12),p:new T.ConeGeometry(.5,1,10),r:new T.TorusGeometry(1,.018,6,80),a:new T.ConeGeometry(.5,1,4,1,false,pi*.25)};
 function stamp(g,k,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=0){
  const name=g.id+k+m;
  if(!world.has(name))world.set(name,{g,k,m,poses:[]});
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();
  world.get(name).poses.push([tmp.matrix.clone(),new T.Color(col)])
 }
 const box=(...v)=>stamp(v.shift(),'b',...v),sphere=(...v)=>stamp(v.shift(),'s',...v),pole=(...v)=>stamp(v.shift(),'c',...v);
 function rod(g,col,x,y,z,X,Y,Z,r,m=0){
  const end=new T.Vector3(X-x,Y-y,Z-z),len=end.length();
  const ang=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.normalize()));
  pole(g,col,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,ang.x,ang.y,ang.z,m)
 }
 let seed=1057;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const bulb=(g,x,y,z,s,c=0xffefb4)=>sphere(g,c,x,y,z,s,s*1.12,s,0,0,0,1);
 function tree(g,x,z,s,colour){
  pole(g,0x904933,x,s*.68,z,.19*s,s*1.4,.19*s);
  const c=colour||[0x268e65,0x63ad58,0x408c57,0x82c552,0x299e7e][Math.floor(rand()*5)];
  sphere(g,c,x,1.8*s,z,s*1.55,2*s,1.34*s);
  for(const sign of [-1,1]){
   sphere(g,c,x+.52*s*sign,(1.46+rand()*.31)*s,z+.13*s,s*.96,1.36*s,s*.99,0,0,-.4*sign);
   rod(g,0x904933,x,s*.8,z,x+sign*.49*s,1.5*s,z+.31*s,.11*s);
  }
  sphere(g,0x3e8752,x,.23*s,z+.13*s,1.42*s,.52*s,.78*s);
 }
 for(let i=0;i<36;i++){
  const a=i/36*TAU,r=15+rand()*5;if(Math.sin(a)>.28)continue;
  sphere(land,[0x658bb0,0x469879,0x539e90][i%3],r*Math.cos(a),-1,r*Math.sin(a),7+rand()*8,6+rand()*6,9)
 }
 for(let i=0;i<28;i++){
  const a=TAU*i/28,r=10+rand()*2.5;
  if(Math.cos(a)>.2)continue;tree(land,r*Math.sin(a),r*Math.cos(a),.75+rand()*.9)
 }
 function cloud(g,x,y,z,s){
  for(let i=-1;i<=1;i++)sphere(g,0xfffcf0,x+s*.84*i,y,z,1.45*s,s*(i===0?1:.6),s)
 }
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  cloud(park,Math.sin(a)*16,4+rand()*4,Math.cos(a)*16,1.3+rand());
 }
 for(let i=0;i<11;i++){
  let a=(i/11)*TAU;const x=7.8*Math.sin(a),z=7.8*Math.cos(a);
  if(z>1.3)continue;for(const g of [park,party])tree(g,x,z,1.08+rand()*.56)
 }
 function string(g,x,y,z,X,Y,Z,sag,n,flags){
  const pt=t=>[T.MathUtils.lerp(x,X,t),T.MathUtils.lerp(y,Y,t)-Math.sin(t*pi)*sag,T.MathUtils.lerp(z,Z,t)];
  for(let i=1;i<=n;i++){
   rod(g,pine,...pt((i-1)/n),...pt(i/n),.022);
   const [a,b,c]=pt(i/n);
   if(flags&&i%2===0)stamp(g,'a',inks[i%5],a,b-.19,c,.48,.42,.065,0,-Math.atan2(Z-z,X-x),pi);
   else{pole(g,pine,a,b-.04,c,.055,.12,.055);bulb(g,a,b-.17,c,.134)}
  }
 }
 for(const g of [party,festival,park]){
  for(let i=0;i<6;i++){
   const pt=i=>[8.3*Math.sin((i+.5)*pi/3),5.85,8.3*Math.cos((i+.5)*pi/3)];
   const [x,y,z]=pt(i);if(z<1.6)pole(g,pine,x,2.95,z,.085,6,.085);
   if(z<=1.6||pt(i+1)[2]<=1.6)string(g,...pt(i),...pt(i+1),.93,18,g!==party);
  }
 }
 for(let i=0;i<2;i++){
  const side=i?-1:1;
  rod(wheel,0xe85255,0,.1,0,1.65*side,-3.85,0,.25);
  rod(wheel,foam,0,.1,.11,1.65*side,-3.85,.11,.08,1)
 }
 for(const r of [2.91,2.56,1.14])stamp(spinner,'r',r>2.7?0xffcc55:0xff816c,0,0,0,r,r,r,0,0,0,1);
 pole(spinner,lemon,0,0,0,.8,.55,.8,pi*.5,0,0,1);
 for(let i=0;i<16;i++){
  const a=i*TAU/16,x=Math.cos(a),y=Math.sin(a);
  rod(spinner,foam,0,0,0,x*2.9,y*2.9,0,.028,1);
  for(let j=0;j<4;j++)bulb(spinner,2.75*Math.cos(a+j*TAU/64),2.75*Math.sin(a+j*TAU/64),.02,.087);
  sphere(spinner,inks[i%4],x*2.91,y*2.91,.1,.45,.46,.39,0,0,0,1);
  bulb(spinner,x*2.91,y*2.91,.315,.16);
 }
 function tent(g,x,z,s,c){
  pole(g,foam,x,.9*s,z,2.51*s,1.8*s,2.51*s);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   box(g,i%2?foam:c,x+1.24*s*Math.sin(a),.92*s,z+1.24*s*Math.cos(a),.69*s,1.87*s,.12*s,0,a);
   sphere(g,i%2?foam:c,x+1.31*s*Math.sin(a),1.88*s,z+1.31*s*Math.cos(a),.79*s,.57*s,.35*s,0,a)
  }
  stamp(g,'p',c,x,2.55*s,z,3.1*s,1.37*s,3.1*s);
  pole(g,lemon,x,3.43*s,z,.06,.63*s,.06);
  stamp(g,'a',lemon,x+.27*s,3.62*s,z,.49*s,.65*s,.1,0,0,-pi/2);
  pole(g,foam,x,1.97*s,z,3*s,.18*s,3*s);
 }
 tent(festival,-5.7,-5,1.24,coral);tent(festival,-9,-3,.92,mint);tent(festival,8,-2,1.18,pink);
 tent(party,5.6,-4.75,1.22,0xffaf9a);tent(party,-6.2,-4,1.07,0xffc15d);
 for(let i=0;i<20;i++){
  const x=(i%2?1:-1)*(3.66+rand()*2.7),y=2.16+rand()*2.6,z=rand()*3-3.98;
  sphere(party,inks[i%5],x,y,z,.51,.63,.54,0,0,(rand()-.5)*.49,2);
  rod(party,foam,x,y-.26,z,Math.sign(x)*4.77,0,z,.016)
 }
 for(let i=0;i<110;i++){
  const a=rand()*TAU,r=9+rand()*17;
  bulb(festival,r*Math.sin(a),3+rand()*11,r*Math.cos(a),.025+rand()*.057,foam)
 }
 for(let i=0;i<185;i++){
  let a=TAU*rand(),r=5+rand()*4,x=r*Math.cos(a),z=r*Math.sin(a);
  sphere(park,0x80b940,x,.063,z,.15,.25,.13);
  if(i%2) sphere(park,inks[i%5],x,.18,z,.13,.115,.13);
  box(festival,inks[i%5],x*.74,.012,z*.74,.085,.012,.17,0,a);
 }
 // The roadside moves along X during the travelling shot.
 for(let i=-21;i<15;i++){
  const x=i*3.1;
  if(i%3===0)cloud(drive,x,4+rand()*2,-10,1.2);
  if(i%2)sphere(drive,0x62ac65,x,-1.7,-10,13,9,10);
  tree(drive,x,-5-rand()*3,.82+rand()*.77);
  pole(drive,foam,x,.48,-2.95,.115,.99,.115);
  box(drive,0xe38852,x,.69,-2.95,.135,.15,.125);
  box(drive,foam,x,.006,2.25,1.71,.016,.105);
  box(drive,0xf2bc74,x,.48,-3.02,3.11,.16,.13);
 }
 box(drive,0x40655d,-4,-.052,0,99,.1,5.85);
 box(drive,lemon,-4,.005,-2.53,99,.01,.095);
 box(drive,lemon,-4,.005,2.74,99,.01,.095);
 // Parma shop facade. The original logotype sits above the awning.
 box(shop,0xf7a16b,-5,2,-2.81,30,7,.6);
 for(let i=-3;i<4;i++){
  const x=-4+i*3.31;
  box(shop,pine,x,1.74,-2.44,3.18,3.6,.24);
  box(shop,0x894435,x,1.95,-2.25,2.96,2.76,.14);
  for(let k=0;k<4;k++){
   box(shop,0xffbd63,x-1.11+k*.74,1.95,-2.17,.71,2.66,.08);
   box(shop,pine,x-1.11+k*.74,1.89,-2.11,.712,.06,.07);
  }
  box(shop,pine,x,3.98,-2.3,3.38,.95,.32);
  for(let k=0;k<7;k++){
   const c=k%2?foam:0x208569;
   box(shop,c,x-1.42+k*.473,3.27,-1.57,.474,.074,1.28,.32);
   box(shop,c,x-1.42+k*.473,2.96,-.97,.473,.25,.06);
   sphere(shop,c,x-1.42+k*.473,2.84,-.97,.472,.31,.058)
  }
  box(shop,pine,x,.57,-2,3.07,.2,.39);
 }
 for(let j=0;j<4;j++)for(let i=0;i<16;i++)box(shop,(i+j)%2?0x194f3b:foam,-8+i*.45,.001,-1.88+.45*j,.45,.01,.45);
 for(let i=0;i<2;i++){
  const x=-6.73+3.57*i;
  pole(shop,0xd95636,x,.36,.33,.93,.72,.93);
  pole(shop,foam,x,.59,.33,.95,.095,.95);
  for(let j=0;j<9;j++)sphere(shop,j%2?mint:pine,x+(rand()-.5)*.84,1+rand()*.43,.33+rand()*.36,.32,.94,.33,0,0,(rand()-.5)*1.36)
 }
 for(const {g,k,m,poses} of world.values()){
  const inst=new T.InstancedMesh(shapes[k],mats[m],poses.length);
  poses.forEach(([matrix,col],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,col)});
  inst.receiveShadow=true;g.add(inst)
 }
 const ground=new T.Mesh(new T.CircleGeometry(54,80),new T.MeshStandardMaterial({roughness:1}));
 ground.rotation.x=-pi/2;ground.receiveShadow=true;ground.position.y=-.009;scene.add(ground);
 const sky=new T.Mesh(new T.SphereGeometry(64,48,32),new T.ShaderMaterial({
  uniforms:{hi:{value:new T.Color()},lo:{value:new T.Color()},horizon:{value:new T.Color()},disk:{value:new T.Color()}},side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 dir;uniform vec3 hi,lo,horizon,disk;
  void main(){vec3 v=normalize(dir);float y=v.y;vec3 color=mix(horizon,lo,smoothstep(-.09,.16,y));color=mix(color,hi,smoothstep(.11,.38,y));
  float d=distance(v,normalize(vec3(-.25,.25,-1.)));color+=disk*(.45*exp(-7.*d)+1.-smoothstep(.064,.066,d));gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  }`
 }));sky.renderOrder=-2;scene.add(sky);
 const palettes=[
 [0x17183c,0x5c347f,0xff916d,0xffdc87,0x634160,0xb67590],
 [0x269dd9,0x61d7f0,0xfff7ce,0xffd24b,0x95c65a,0xfff5c5],
 [0xec6972,0xffb07f,0xffdf9a,0xffdf93,0xe89a67,0xffc898],
 [0x239af8,0x68d7f6,0xfff1b3,0xffdc91,0x8db756,0xfff0d7],
 [0x52cbe9,0xffcc88,0xffcc88,0xffd880,0xe79974,0xffc180]
 ];
 const haze=new T.Fog(0xffcfa1,6.8,25);
 scene.fog=haze;
 return (index,t,travel)=>{
  const palette=palettes[index];
  [festival,park,party,drive,shop].forEach((g,i)=>g.visible=i===index);
  land.visible=index<3;
  ['hi','lo','horizon','disk'].forEach((k,i)=>sky.material.uniforms[k].value.set(palette[i]));
  ground.material.color.set(palette[4]);haze.color.set(palette[5]);haze.near=index===4?6:13.6;haze.far=index===4?19:35;
  spinner.rotation.z=t*.174;drive.position.x=travel;sky.position.copy(scene.userData.camera.position);
 };
}