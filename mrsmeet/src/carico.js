import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// A striped bakery crate with fresh buns. Position is bound to the hands
// until the throw, then follows a ballistic arc to the service hatch.
export function preparaCassa(parent) {
  const box=new T.Group();
  parent.add(box);
  const wood=0xf9af55, pine=0x143c34, white=0xffefcf;
  function part(geometry,colour,x,y,z) {
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:colour,roughness:.43}));
    mesh.position.set(x,y,z);
    box.add(mesh);
    mesh.castShadow=mesh.receiveShadow=true;
    return mesh;
  }
  const slat=(w,h,d,x,y,z,c)=>part(new RoundedBoxGeometry(w,h,d,2,.014),c,x,y,z);
  slat(1.05,.08,.70,0,.03,0,pine);
  for(const s of [-1,1]){
    for(let i=0;i<2;++i){
      slat(1.09,.135,.043,0,.137+i*.156,s*.347,i?wood:0xd68140);
      slat(.05,.135,.69,s*.51,.137+i*.156,0,i?wood:0xd68140);
    }
    for(const k of [-1,1]) slat(.085,.397,.088,k*.477,.19,s*.31,pine);
  }
  const loaf=new T.SphereGeometry(1,28,18), seed=new T.SphereGeometry(1,8,6);
  for(let i=-1;i<=1;i++) for(const s of [-1,1]){
    const x=i*.322,z=s*.16;
    part(loaf,0xe37525,x,.318,z).scale.set(.16,.135,.155);
    part(loaf,0xffcf78,x,.277,z).scale.set(.164,.065,.157);
    for(let j=0;j<7;j++){
      const a=2.4*j,r=.036*Math.sqrt(j+.4);
      part(seed,white,x+r*Math.cos(a),.455-r*r*3,z+r*Math.sin(a)).scale.set(.008,.006,.014)
    }
  }
  for(const s of [-1,1]) {
    const label=slat(.39,.236,.03,0,.206,s*.38,pine);
    const seal=part(new T.CircleGeometry(.098,32),white,0,.206,s*.399);
    seal.rotation.y=s<0?Math.PI:0;
    for(const k of [-1,1]){
      const whisker=part(loaf,pine,k*.04,.207,s*.403);
      whisker.scale.set(.045,.023,.01);
      whisker.rotation.z=k*.34
    }
  }
  box.visible=false;
  return box;
}
