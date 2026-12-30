import * as T from 'three';

// Il gentiluomo di Mr Smeet. Coordinate locali in metri, viso verso +Z.
// Assemblaggio a colori per vertice: una mesh per ogni parte mobile.
export function attore(locationScene) {
  const {sin, cos, sqrt, PI, max, min, abs, pow} = Math;
  const tau = PI * 2, ink = 0x103e33, cream = 0xfff2d6, mint = 0x3cd2ad, white = 0xfff9eb;
  const v = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const satin = new T.MeshStandardMaterial({vertexColors:true, roughness:0.31, metalness:0.04});
  const polish = new T.MeshStandardMaterial({vertexColors:true, roughness:0.19, metalness:0.11});
  const group = (parent, name) => {
    const obj = new T.Group();
    obj.name = name;
    parent?.add(obj);
    return obj;
  };
  const root = group(null,'Mr Smeet'), body = group(root,'Il gentiluomo');
  function mesh(parent,name,geo,mat) {
    const obj = new T.Mesh(geo,mat);
    obj.name = name;
    obj.castShadow = true;
    parent.add(obj);
    return obj;
  }

  // Si leggono i vertici dei GLB senza alterare la scena sorgente.
  const transform = new T.Object3D(), p = v(), normal = new T.Matrix3(), colour = new T.Color();
  const orb = new T.SphereGeometry(1,16,10);
  function batch(parent,name,mat=satin) {
    const positions=[], colours=[], normals=[], triangles=[];
    function add(geo,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0) {
      transform.position.set(x,y,z);
      transform.rotation.set(rx,ry,rz);
      transform.scale.set(sx,sy,sz);
      transform.updateMatrix();
      normal.getNormalMatrix(transform.matrix);
      const {position,normal:n}=geo.attributes, offset=positions.length/3;
      colour.setHex(c);
      for(let i=0;i<position.count;i++) {
        p.fromBufferAttribute(position,i).applyMatrix4(transform.matrix);
        positions.push(p.x,p.y,p.z);
        p.fromBufferAttribute(n,i).applyNormalMatrix(normal);
        normals.push(p.x,p.y,p.z);
        colours.push(colour.r,colour.g,colour.b);
      }
      const idx=geo.index;
      for(let i=0,count=idx ? idx.count : position.count;i<count;i++)
        triangles.push(offset+(idx ? idx.getX(i) : i));
    }
    function finish() {
      const g = new T.BufferGeometry();
      for(const [key,data] of [['position',positions],['normal',normals],['color',colours]])
        g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      g.setIndex(triangles);
      g.computeBoundingSphere();
      return mesh(parent,name,g,mat);
    }
    return {add, ball:(...a)=>add(orb,...a), finish};
  }
  const lathe=(points,n=40)=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),n);
  const cord=(pts,r,n=18)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),n,r,8,false);
  const asset=name=>locationScene?.getObjectByName?.('location_'+name)?.geometry;
  const dome = batch(body,'Brioche e smerli');
  dome.add(lathe([[0,0],[.48,0],[.61,.011],[.69,.041],[.75,.096],[.787,.18],[.789,.241],[.75,.29],[0,.3]]),cream,0,0,0,1,1,.87);
  // Un unico bordo ondulato evita cuciture tra i festoni.
  const scallop=lathe([[0,.29],[.71,.27],[.78,.24],[.815,.26],[.84,.308],[.842,.389],[.828,.45],[.796,.483],[.766,.501],[0,.51]],120);
  const edge=scallop.attributes.position;
  for(let i=0;i<edge.count;i++) {
    const y=edge.getY(i), a=Math.atan2(edge.getX(i),edge.getZ(i));
    const wave=pow(.5+.5*cos(a*20),.52), w=max(0,(.449-y)/.209);
    edge.setY(i,y-.079*w*wave);
  }
  scallop.computeVertexNormals();
  dome.add(scallop,ink,0,0,0,1,1,.875);
  // Il profilo della calotta guida anche i punti di contatto del viso.
  const radius=y=>.817*sqrt(max(0,1-pow(max(0,y-.57)/.925,2.4)));
  const skin=(x,y)=>.87*sqrt(max(0,radius(y)**2-x*x));
  const top=[[0,.435],[.732,.435],[.78,.453],[.806,.49],[.816,.535]];
  for(let i=0;i<=24;i++) {
    const h=.57+.925*sin(i*PI/48);
    top.push([radius(h),h]);
  }
  dome.add(lathe(top,56),cream,0,0,0,1,1,.87);
  for(const [x,y,a] of [[-.36,1.31,-.42],[-.17,1.389,-.58],[.042,1.404,.26],[.24,1.335,.57],[.455,1.245,.48],[.61,1.092,.1]]) {
    const z=skin(x,y), dx=(skin(x+.002,y)-skin(x-.002,y))/.004, dy=(skin(x,y+.002)-skin(x,y-.002))/.004;
    dome.ball(ink,x,y,z+.006,.026,.057,.021,Math.atan2(dy,1),Math.atan(-dx),a);
  }
  const nose=[[-.049,1.037],[-.083,1.004],[-.121,1.001],[-.157,1.027],[-.184,1.038],[-.206,1.018],[-.204,.981],[-.177,.944],[-.114,.919],[-.059,.929],[-.008,.961]].map(([x,y])=>[x,y,skin(x,y)+.015]);
  dome.add(cord(nose,.018,26),ink);
  for(const pt of [nose[0],nose[nose.length-1]]) dome.ball(ink,...pt,.018);
  dome.finish();

  const eyes=batch(body,'Gli occhi',polish);
  const ey=1.061, ex=.25, ez=skin(ex,ey);
  for(const s of [-1,1]) {
    eyes.ball(ink,s*ex,0,0,.052,.059,.038,-.32,s*.29);
    eyes.ball(white,s*ex-.012,.023,.032,.011,.012,.008);
  }
  const gaze=eyes.finish();
  gaze.position.set(0,ey,ez+.014);
  const lens=batch(body,'Il monocolo',polish);
  const ring=asset('monocle');
  if(ring?.attributes?.normal) lens.add(ring,ink,0,0,0,1.074,1.074,1.074,PI/2);
  else lens.add(new T.TorusGeometry(.178,.019,8,36),ink);
  lens.add(new T.TorusGeometry(.124,.010,8,36),ink,0,0,.005);
  lens.ball(white,-.108,.143,.016,.024,.006,.005,0,0,.62);
  lens.ball(ink,.173,0,0,.027);
  const monocle=lens.finish();
  monocle.rotation.set(-.34,.286,0);
  const chain=batch(body,'La catenella',polish);
  const chainPts=[[.421,1.046,ez+.001],[.507,1.025,skin(.507,1.025)+.025],[.595,.94,skin(.595,.94)+.024],[.654,.79,skin(.654,.79)+.021],[.659,.64,skin(.659,.64)+.016],[.641,.466,skin(.641,.466)+.018]];
  chain.add(cord(chainPts,.014),ink);
  chain.ball(mint,...chainPts[5],.022);
  const leash=chain.finish();

  // Baffi a sezione variabile, con le punte rivolte all'insù.
  const whiskers=batch(body,'I baffi',polish);
  for(const s of [-1,1]) {
    const curve=new T.CatmullRomCurve3([[-.035,0,.012],[.074,-.021,.001],[.179,-.065,-.022],[.294,-.067,-.061],[.383,-.038,-.097],[.44,.011,-.128]].map(([x,y,z])=>v(s*x,y,z)));
    const twirl=new T.TubeGeometry(curve,22,1,12,false);
    const pts=twirl.attributes.position;
    for(let i=0;i<23;i++){
      const u=i/22, centre=curve.getPointAt(u);
      const r=.001+.119*pow(sin(PI*pow(u,.63)),.72);
      for(let j=i*13;j<i*13+13;j++) {
        p.fromBufferAttribute(pts,j).sub(centre).multiplyScalar(r);
        pts.setXYZ(j,centre.x+p.x,centre.y+p.y,centre.z+p.z*.68);
      }
    }
    twirl.computeVertexNormals();
    whiskers.add(twirl,ink);
  }
  const moustache=whiskers.finish();
  const cylinder=batch(body,'Il cilindro',polish);
  const brim=asset('hat_brim'), crown=asset('hat_crown'), band=asset('hat_band');
  if([brim,crown,band].every(g=>g?.attributes?.normal)) {
    cylinder.add(brim,ink);
    cylinder.add(crown,ink,0,.3);
    cylinder.add(band,mint,0,.12);
  } else {
    cylinder.add(lathe([[0,-.045],[.376,-.045],[.42,-.033],[.434,0],[.42,.033],[.376,.045],[0,.045]]),ink);
    cylinder.add(lathe([[0,0],[.274,0],[.26,.205],[.285,.538],[.269,.58],[.24,.592],[0,.592]]),ink);
    cylinder.add(lathe([[.26,.062],[.288,.078],[.289,.156],[.276,.179],[.257,.18]]),mint);
  }
  const hat=cylinder.finish();

  // Gli avambracci seguono archi quadratici: il polso rimane sempre nel guanto.
  const enamel=new T.MeshStandardMaterial({color:ink,roughness:.27});
  function arm(s) {
    const n=12, k=8, g=new T.BufferGeometry(), index=[];
    const xyz=new T.BufferAttribute(new Float32Array(3*(n+1)*k),3).setUsage(T.DynamicDrawUsage);
    const normals=new T.BufferAttribute(new Float32Array(3*(n+1)*k),3).setUsage(T.DynamicDrawUsage);
    for(let i=0;i<n;i++) for(let j=0;j<k;j++){
      const a=i*k+j, b=i*k+(j+1)%k;
      index.push(a,b,a+k,b,b+k,a+k);
    }
    g.setIndex(index);
    g.setAttribute('position',xyz);
    g.setAttribute('normal',normals);
    g.boundingSphere=new T.Sphere(v(0,.68,.45),1.85);
    mesh(body,'Braccio',g,enamel);
    const a=v(s*.70,.60,.06), b=v(), c=v(), tangent=v(), u=v(), w=v(), pos=v(), axis=v(0,0,1);
    return (glove,travel,steer)=>{
      c.set(0,-.116,0).applyQuaternion(glove.quaternion).add(glove.position);
      b.set(s*(1.09-.13*steer+.06*travel), .238+max(0,c.y-.48)*.24, .12+.32*steer+travel*.1);
      for(let i=0;i<=n;i++) {
        const f=i/n, h=1-f;
        pos.copy(a).multiplyScalar(h*h).addScaledVector(b,2*f*h).addScaledVector(c,f*f);
        tangent.copy(a).multiplyScalar(-h).addScaledVector(b,h-f).addScaledVector(c,f).normalize();
        u.crossVectors(tangent,axis).normalize();
        if(u.lengthSq()<.5) u.set(1,0,0);
        w.crossVectors(tangent,u);
        for(let j=0;j<k;j++) {
          const angle=tau*j/k, idx=i*k+j;
          p.copy(u).multiplyScalar(cos(angle)).addScaledVector(w,sin(angle));
          xyz.setXYZ(idx,pos.x+.057*p.x,pos.y+.057*p.y,pos.z+.057*p.z);
          normals.setXYZ(idx,p.x,p.y,p.z);
        }
      }
      xyz.needsUpdate=normals.needsUpdate=true;
    };
  }
  const limbs=[-1,1].map(s=>{
    const hand=batch(body,s>0?'Saluto':'Servizio');
    hand.ball(cream,0,-.122,0,.137,.061,.118);
    hand.ball(white,0,-.015,0,.145,.143,.114);
    for(let i=-1;i<=1;i++) {
      hand.ball(white,i*.079,.093,0,.058,.134-.027*abs(i),.084, .19,0,-.18*i);
    }
    hand.ball(white,-s*.121,.021,.063,.071,.108,.073,.14,0,.66*s);
    const foot=batch(root,'Scarpa bicolore');
    foot.ball(ink,0,.304,0,.066,.243,.069);
    foot.ball(mint,0,.165,0,.089,.036,.088);
    foot.ball(cream,0,.054,.072,.149,.054,.215);
    foot.ball(ink,0,.106,.065,.143,.091,.207);
    foot.ball(white,0,.166,.122,.069,.015,.021,.12,0,.1*s);
    return {s,glove:hand.finish(),bend:arm(s),shoe:foot.finish()};
  });

  // Piccolo double smash da passare al cliente, con semi e cheddar colante.
  const meal=batch(body,'Double smash');
  meal.add(lathe([[0,0],[.15,0],[.195,.012],[.213,.043],[.213,.063],[.19,.079],[0,.079]],26),0xe58a36);
  for(let i=0;i<2;i++){
    const y=.091+i*.071;
    meal.add(lathe([[0,-.034],[.186,-.034],[.219,-.022],[.224,.007],[.211,.026],[.16,.037],[0,.037]],28),0x74351e,0,y,0);
    const cheddar=lathe([[0,-.009],[.176,-.009],[.226,-.007],[.228,.008],[.2,.015],[0,.015]],32);
    const q=cheddar.attributes.position;
    for(let j=0;j<q.count;j++) {
      const a=Math.atan2(q.getX(j),q.getZ(j));
      q.setY(j,q.getY(j)-pow(.5+.5*cos(a*4+.9+i*2.7),5)*.069*max(0,(Math.hypot(q.getX(j),q.getZ(j))-.172)/.056));
    }
    cheddar.computeVertexNormals();
    meal.add(cheddar,0xffbb14,0,y+.031,0);
  }
  meal.ball(0xd8441b,0,.22,0,.215,.025,.218);
  for(let i=0;i<9;i++){
    const a=i*tau/9;
    meal.ball(0x7bb538,.174*sin(a),.24+.009*sin(3*a),.174*cos(a),.088,.023,.074,0,a,.18);
  }
  meal.add(lathe([[0,0],[.193,0],[.222,.017],[.219,.052],[.204,.082],[.174,.109],[.116,.132],[.061,.141],[0,.144]],32),0xf7a844,0,.243,0);
  for(let i=0;i<12;i++){
    const a=2.4*i,r=.044*sqrt(i+.8);
    meal.ball(white,r*sin(a),.39-r*r*1.12,r*cos(a),.008,.005,.018,0,a,a*.06);
  }
  const burger=meal.finish();

  const mix=(a,b,x)=>a+(b-a)*x;
  function smooth(a,b,t){
    const u=min(1,max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function pop(t) {
    const x=t-1;
    return 1+2.35*x*x*x+1.35*x*x;
  }
  // Nessun accumulo di stato. La stessa posa funziona anche a ritroso.
  function pose(t,{dress=1,walk=0,wave=0,serve=0,drive=0,carry=0,lift=0}={}) {
    const step=t*11.8, stride=sin(step), breath=sin(t*3.4), rolling=sin(t*17)*drive;
    const rise=abs(stride)*walk, tilt=sin(t*2.5);
    const tip=smooth(.41,.72,dress)*(1-smooth(.80,1,dress));
    const greeting=wave*(1-drive), swing=walk*(1-drive);
    body.position.set(.03*stride*swing,.351+.013*breath+.053*rise+.008*rolling,0);
    body.rotation.set(.02*breath+.072*walk-.04*serve,.092*stride*swing-.086*serve+.041*rolling,
      .025*tilt-.043*stride*swing+.055*greeting+.034*serve);
    body.scale.set(1-.009*breath,1+.012*breath+.021*rise,1-.006*breath);
    const blink=1-.947*pow(max(0,cos((t-1.42)*2.22)),122);
    gaze.scale.y=blink;
    gaze.position.x=.013*tilt-.011*serve;
    const glasses=smooth(.09,.47,dress);
    monocle.visible=glasses>.005;
    monocle.position.set(ex+.13*(1-glasses),ey+.16*(1-glasses),ez+.063+.37*(1-glasses));
    monocle.scale.setScalar(max(.001,pop(glasses)));
    leash.visible=glasses>.74;
    const whisk=smooth(0,.34,dress);
    moustache.visible=whisk>.004;
    moustache.position.set(-.04,.92,.722+.13*(1-whisk));
    moustache.rotation.z=-.048+.036*breath+.06*stride*swing;
    moustache.scale.set(max(.001,pop(whisk)),.92+.08*whisk+.072*sin(5*t),1);
    const fit=smooth(.24,.84,dress), bounce=sin(PI*smooth(.84,1,dress));
    hat.visible=fit>.004;
    hat.scale.setScalar(.89*max(.001,pop(fit)));
    hat.position.set(.415+.11*(1-fit),1.401+.49*(1-fit)+.025*bounce+.034*tip,.039+.14*(1-fit));
    hat.rotation.set(.055+.061*tip,-.37*(1-fit),-.41-.39*(1-fit)-.085*tip+.024*stride*swing);
    for(const {s,glove,shoe,bend} of limbs) {
      const lift=max(0,s*cos(step))*swing;
      shoe.position.set(s*.294,.156*lift,.235*stride*s*swing);
      shoe.rotation.set(0,s*.19,0);

      const hi=s>0?greeting:0, greetingTip=s>0?tip*(1-drive):0;
      const offer=s<0?serve*(1-drive):0;
      const turn=sin(12*t), sway=sin(6*t);
      const handX=mix(mix(1.047+.055*swing,1.056+.097*turn,hi),.884,greetingTip);
      const handY=mix(mix(.51+.035*breath+.066*rise,1.205+.059*sway,hi),1.318,greetingTip);
      glove.position.set(
        s*mix(mix(handX,1.187,offer),.47+.083*rolling,drive),
        mix(mix(handY,.76+.022*breath,offer),.612+.098*s*rolling,drive),
        mix(mix(.31-.325*s*stride*swing,.536,offer),.927,drive)
      );
      glove.rotation.set(
        mix(mix(-.29+.17*hi,.43,offer),.97,drive),
        s*mix(.18-.27*hi,-.40,drive),
        s*mix(mix(mix(-.92+(.76+.41*turn)*hi,1.04,greetingTip),-1.56,offer),.32,drive)
      );
      if(carry>0){
        glove.position.lerp(v(s*.565,.625+lift*.62,.926),carry);
        glove.rotation.z=mix(glove.rotation.z,s*.57,carry);
        glove.rotation.x=mix(glove.rotation.x,.18,carry);
      }
      bend(glove,swing,drive);
      if(s<0) {
        burger.visible=offer>.005;
        burger.position.copy(glove.position);
        burger.position.y+=.129+.073*sin(offer*PI);
        burger.position.x-=.034;
        burger.rotation.set(.072,t*.34,.028*breath);
        burger.scale.setScalar(max(.001,pop(offer)));
      }
    }
  }
  pose(0);
  return {root,pose};
}
