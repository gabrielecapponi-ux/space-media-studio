import * as T from 'three';

// Coordinate del banco nel truck-studio, in metri. Tutte le pose si
// campionano dall'orologio del film, anche per seek e riprese fuori ordine.
export function creaFila(runway, model, contact) {
  const {sin, cos, PI, max, min, atan2, hypot, sqrt} = Math;
  const {lerp, smoothstep: s} = T.MathUtils;
  const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const fila = new T.Group();
  fila.name = 'Il primo giro di panini';
  fila.visible = false;
  runway.add(fila);
  const ink=0x143c34, ivory=0xfff1d8, gold=0xffbb29, rose=0xf26e90, mint=0x1bb893;
  // Le figurine condividono geometrie e materiali, anche nelle pose articolate.
  const satin = new T.MeshStandardMaterial({roughness:.5, metalness:.025});
  const shapes = [
    new T.SphereGeometry(1,16,12),
    new T.BoxGeometry(1,1,1),
    new T.CylinderGeometry(1,1,1,14),
    new T.TorusGeometry(1,.119,7,24),
    new T.TorusGeometry(1,.137,6,16,PI)
  ];
  const draws=shapes.map((g,i)=>{
    const mesh=new T.InstancedMesh(g,satin,[220,36,90,18,18][i]);
    mesh.frustumCulled=false;
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.count=0;
    fila.add(mesh);
    return mesh;
  });
  const piece=new T.Object3D(), color=new T.Color(), up=V(0,1,0);
  function put(basis,k,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
    piece.position.set(x,y,z);
    piece.scale.set(w,h,d);
    piece.rotation.set(rx,ry,rz);
    piece.updateMatrix();
    piece.matrix.premultiply(basis);
    const m=draws[k];
    m.setColorAt(m.count,color.setHex(c));
    m.setMatrixAt(m.count++,piece.matrix);
  }
  function rod(basis,c,a,b,r){
    const direction=b.clone().sub(a);
    piece.position.lerpVectors(a,b,.5);
    piece.scale.set(r,direction.length(),r);
    piece.quaternion.setFromUnitVectors(up,direction.normalize());
    piece.updateMatrix();
    const m=draws[2];
    m.setColorAt(m.count,color.setHex(c));
    m.setMatrixAt(m.count++,piece.matrix.premultiply(basis));
  }
  function frame(parent,x,y,z,yaw=0,lean=0,pitch=0,scale=1){
    const q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,lean,'YXZ'));
    const m=new T.Matrix4().compose(V(x,y,z),q,V(scale,scale,scale));
    return parent?m.premultiply(parent):m;
  }
  function joint(a,b,len,bend){
    const axis=b.clone().sub(a),distance=axis.length();
    axis.normalize();
    bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    return a.clone().lerp(b,.5).addScaledVector(bend,sqrt(max(.001,len*len-distance*distance*.25)));
  }
  const styles=[
    // Carnagione, capelli, maglia, pantaloni, berretto, statura.
    [0xba6845,0x331b22,gold,0x233d47,mint,1.04],
    [0xffb889,0x652f23,rose,ink,ivory,1],
    [0x823f29,0x271822,mint,0x262548,gold,1.01],
    [0xe39462,0x5d3229,0x8150a8,0x133c43,rose,.95]
  ];
  const shadows=styles.map(()=>contact(fila,0,0,.98,.69,.78));
  // Una busta di carta ripiegata con la faccina del burger.
  function bagAt(m){
    put(m,1,0xe29b49,0,0,0,.324,.337,.216);
    put(m,1,0xffcb76,0,.151,0,.343,.066,.235);
    put(m,1,0xcf7733,0,.117,0,.343,.013,.234);
    for(const z of [-.055,.055]) put(m,4,0x864028,0,.178,z,.077,.079,.077);
    for(const side of [0,PI]){
      const f=frame(m,0,0,0,side);
      put(f,0,ivory,0,-.013,.11,.119,.107,.008);
      put(f,0,ink,0,-.052,.119,.089,.02,.004);
      for(const sign of [-1,1]) {
        put(f,0,ink,.028*sign,.022,.12,.008,.01,.004);
        put(f,0,ink,.021*sign,-.005,.12,.027,.012,.004,0,0,.24*sign);
      }
      put(f,3,ink,.028,.021,.12,.024,.024,.015);
      put(f,1,ink,.047,.075,.119,.049,.043,.005,0,0,-.35);
      put(f,1,ink,.041,.056,.12,.077,.009,.006,0,0,-.35);
    }
  }
  function visitor(id,t,x,z,yaw,travel,walking,reach=0,carry=0,wave=0) {
    const [skin,hair,shirt,pants,cap,height]=styles[id];
    const phase=travel*PI/(.65*height), step=sin(phase), breathe=sin(3*t+id);
    const root=frame(null,x,0,z,yaw,0,0,height);
    const bob=.025*walking*cos(phase*2)+.007*breathe;
    const trunk=frame(root,.017*step*walking,.86+bob,0,.075*step*walking,.017*breathe,.055*walking+.108*reach);
    const draw=(m,c,...a)=>put(m,0,c,...a);
    const patch=shadows[id];
    patch.position.x=x;patch.position.z=z;patch.rotation.z=yaw;
    draw(trunk,pants,0,.003,0,.212,.131,.148);
    draw(trunk,shirt,0,.28,0,.239,.36,.175);
    draw(trunk,shirt,0,.113,0,.23,.157,.16);
    draw(trunk,skin,0,.565,0,.088,.138,.088);
    draw(trunk,ivory,0,.546,0,.126,.046,.128);
    // Stampa tonda sulla schiena e bordino delle maniche.
    draw(trunk,ivory,0,.335,-.167,.106,.102,.008);
    draw(trunk,ink,0,.327,-.177,.075,.011,.005);
    draw(trunk,rose,0,.309,-.177,.066,.009,.006);
    draw(trunk,ink,0,.355,-.177,.071,.021,.005);
    const face=frame(trunk,0,.797,0,.115*sin(3*t+id)-.29*wave,.075*sin(5*t+id),-.08*reach-.09*wave);
    draw(face,skin,0,0,0,.168,.206,.164);
    draw(face,hair,0,.062,-.026,.174,.179,.168);
    draw(face,skin,0,-.022,.075,.152,.153,.104);
    draw(face,skin,0,-.025,.18,.027,.022,.022);
    put(face,4,ink,0,-.057,.172,.051,.035,.038,0,0,PI);
    if(id===1 || id===3) {
      draw(face,hair,0,.152,-.152,.129,.125,.129);
      draw(face,cap,0,.115,-.116,.132,.029,.127);
      draw(face,hair,-.075,.114,.102,.107,.051,.056,0,0,.31);
    } else {
      draw(face,cap,0,.145,-.01,.191,.144,.19);
      draw(face,cap,0,.113,.154,.167,.019,.132,.11);
      draw(face,ivory,0,.183,.171,.044,.043,.009,.26);
      draw(face,ivory,0,.285,-.011,.025,.013,.025);
    }
    const parcel=frame(trunk,0,.272+.015*breathe,.393,0,-.046*walking*step,-.026);
    // Le mani raggiungono prima i due fianchi del sacchetto, poi lo
    // riportano al petto. La stessa matrice guida oggetto e punti di presa.
    const pickup=s(t,2.38,2.99);
    const hold=frame(null,lerp(.071,-.06,pickup),1.747+.075*sin(PI*pickup),lerp(1.34,1.72,pickup),PI-.24);
    const handoff=new T.Matrix4();
    for(let i=0;i<16;i++) handoff.elements[i]=lerp(hold.elements[i],parcel.elements[i],carry);
    if(!id && t>1.27) bagAt(handoff);
    const toTrunk=trunk.clone().invert();
    for(const k of [-1,1]){
      draw(face,skin,k*.158,-.013,.008,.037,.048,.036);
      draw(face,ink,k*.056,.015,.17,.011,.019,.008);
      draw(face,0xde765b,k*.091,-.031,.15,.025,.012,.008);
      if(id===2)put(face,3,ink,k*.061,.015,.176,.052,.044,.042);
      const hip=V(k*.106,.87+bob,0), lift=max(0,k*cos(phase))*walking;
      const ankle=V(k*.116,.113+.137*lift,.312*step*k*walking);
      const knee=joint(hip,ankle,.395,V(.09*k,0,1));
      rod(root,pants,hip,knee,.09);rod(root,pants,knee,ankle,.073);
      draw(root,pants,...knee.toArray(),.09);
      draw(root,ivory,ankle.x,ankle.y-.048,ankle.z+.054,.099,.057,.168);
      draw(root,cap,ankle.x,ankle.y,ankle.z+.053,.095,.073,.152);
      draw(root,ivory,ankle.x,ankle.y+.036,ankle.z+.126,.091,.022,.024);
      const shoulder=V(k*.195,.46,0);
      const hand=V(k*.28,-.091+.047*walking,.076-.245*k*step*walking);
      if(k===1 && wave>0) hand.lerp(V(.52+.087*sin(t*16),.918,.183),wave);
      if(id===0 && reach>0) {
        const grip=V(k*.169,-.025,.071).applyMatrix4(handoff).applyMatrix4(toTrunk);
        hand.lerp(grip,reach);
      }
      const elbow=joint(shoulder,hand,.327,V(k*.52,-.65,-1));
      const seam=shoulder.clone().lerp(elbow,.69);
      draw(trunk,shirt,...shoulder.toArray(),.097);
      rod(trunk,shirt,shoulder,seam,.097);
      rod(trunk,ivory,seam,shoulder.clone().lerp(elbow,.78),.098);
      rod(trunk,skin,seam,elbow,.064);rod(trunk,skin,elbow,hand,.058);
      draw(trunk,skin,...elbow.toArray(),.065);
      draw(trunk,skin,...hand.toArray(),.073,.085,.068);
    }
  }
  const arm=model.getObjectByName('life_packer_left_arm');
  const rest=arm?.scale.z ?? 1;
  return function aggiorna(u){
    fila.visible=u>=.6;
    if(arm)arm.scale.z=rest*(1+.37*s(u,2.38,2.99)*(1-s(u,3.04,3.5)));
    if(!fila.visible)return;
    for(const m of draws)m.count=0;
    for(const patch of shadows)patch.visible=false;
    function walk(id,start,end,from,to,face,wait,advance=[0,0],when=4){
      if(u<start)return;
      const progress=s(u,start,end),next=s(u,when,when+1.18);
      const d=(to[0]-from[0]),f=(to[1]-from[1]);
      const phase=hypot(d,f)*progress+hypot(...advance)*next;
      const speed=min(1,6*progress*(1-progress)+5*next*(1-next));
      const x=from[0]+d*progress+advance[0]*next;
      const z=from[1]+f*progress+advance[1]*next;
      // Il secondo ospite aggira il tavolino prima di accostarsi al banco.
      const bend=id===1?.49*sin(PI*progress):0;
      const angle=lerp(face,wait,s(progress,.65,1))-.61*sin(PI*next);
      shadows[id].visible=true;
      visitor(id,u,x+bend,z,angle,phase,speed,id===1?next:0,0,id===1?s(u,5.25,5.69)*(1-s(u,5.83,6.32)):0);
    }
    if(u<5.29){
      shadows[0].visible=true;
      const arrival=s(u,.6,2.52),away=s(u,3.76,5.29),turn=s(u,3.27,4.01);
      const x=lerp(-5.23,-.47,arrival)-5.33*away;
      const z=2.17+.39*(1-arrival)+.618*away+.18*turn;
      const yaw=1.65+.78*s(arrival,.73,1)-3.83*turn;
      const gait=min(1,7*arrival*(1-arrival)+7*away*(1-away));
      visitor(0,u,x,z,yaw,4.78*arrival+5.37*away,gait,s(u,2.5,2.99),s(u,3,3.42));
    }
    walk(1,.81,3.67,[1.34,6.62],[.99,2.39],-2.95,-2.14,[-1.28,-.23],4.07);
    walk(2,1.39,4.1,[2.67,7.14],[1.44,3.23],-2.79,-2.34,[-.69,-.8],4.53);
    walk(3,1.81,4.74,[5.8,5.31],[1.66,4.14],-1.86,-2.57,[-.27,-.78],4.98);
    for(const m of draws){
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  };
}
