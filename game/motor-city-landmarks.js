import {createHelpers} from './moonshine-assets/helper.mjs';

// Motor City Mile original local landmark artwork, in world metres.
const TAU=Math.PI*2;
const SITES={
  engine:{id:'motor-v8-monument',x:54,z:-228,yaw:-.45,s:228,lookback:160},
  museum:{id:'motor-v8-museum',x:94,z:-230,yaw:-Math.PI/2,s:230,lookback:160},
  showroom:{id:'motor-auto-showroom',x:-53,z:-137,yaw:.65,s:137,lookback:146},
  service:{id:'motor-city-service',x:67,z:193,yaw:-.25,lookback:155}
};

function materialFamily(h){
  const {T}=h;
  const polished=h.tex('motor-chrome-horizon-reflection',512,512,(c,w,ht)=>{
    const gr=c.createLinearGradient(0,0,w,0);
    const tones=[[0,'#74818a'],[.06,'#e5e9e4'],[.13,'#f7ecce'],[.22,'#8c9dab'],
      [.29,'#414b58'],[.38,'#c5ced5'],[.45,'#ffffff'],[.53,'#a6b4b5'],[.61,'#414b53'],
      [.68,'#e3d4af'],[.76,'#fcfcf2'],[.83,'#a9b1b4'],[.92,'#54626d'],[1,'#74818a']];
    for(const [x,col] of tones)gr.addColorStop(x,col);
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    const sheen=c.createLinearGradient(0,0,0,ht);sheen.addColorStop(0,'#fffbd530');
    sheen.addColorStop(.32,'#ffffff08');sheen.addColorStop(.65,'#5f6c771c');sheen.addColorStop(1,'#443c2b25');
    c.fillStyle=sheen;c.fillRect(0,0,w,ht);
    const r=h.rng(90);for(let n=0;n<250;n++){c.fillStyle=n%3?'#f7fbff14':'#29364418';c.fillRect(r()*w,r()*ht,.5+r()*1.2,3+r()*12);}
  });
  const worldReflection=h.tex('motor-city-warm-sky-reflection',1024,512,(c,w,ht)=>{
    const sky=c.createLinearGradient(0,0,0,ht);
    [[0,'#3b658b'],[.26,'#8ebdd8'],[.43,'#f2be86'],[.49,'#d4b78c'],
      [.53,'#777d83'],[.63,'#57646b'],[.76,'#90836e'],[1,'#786451']].forEach(([p,s])=>sky.addColorStop(p,s));
    c.fillStyle=sky;c.fillRect(0,0,w,ht);
    const r=h.rng(3285);for(let n=0;n<48;n++){
      const x=r()*w,y=ht*.37+r()*ht*.085,b=20+r()*130,a=8+r()*18;
      c.fillStyle=n%3?'#fff4d445':'#f7b99145';c.beginPath();c.ellipse(x,y,b,a,0,0,TAU);c.fill();
    }
    for(let x=0;x<w;){const b=8+r()*30,tall=8+r()*48;c.fillStyle='#3c4953';
      c.fillRect(x,ht*.53-tall,b,tall);if(r()>.6)c.fillRect(x+b*.3,ht*.53-tall-12,b*.39,14);x+=b+3+r()*8;}
    const sun=c.createRadialGradient(w*.70,ht*.38,3,w*.70,ht*.38,34);
    sun.addColorStop(0,'#fff9cd');sun.addColorStop(.25,'#ffe4a7');sun.addColorStop(1,'#ffcd8100');
    c.fillStyle=sun;c.fillRect(w*.61,ht*.22,w*.18,ht*.32);
  });
  // Three r170 equirectangular environment reflection mapping. The
  // authored horizon tint is additionally built into the polish map.
  worldReflection.mapping=303;worldReflection.needsUpdate=true;
  const cast=h.tex('motor-sandcast-metal-grain',512,512,(c,w,ht)=>{
    const r=h.rng(721);c.fillStyle='#b9b9b3';c.fillRect(0,0,w,ht);
    for(let i=0;i<7300;i++){
      c.fillStyle=['#676f7250','#e7e5d849','#a5a7a146','#6d6d6636'][i%4];
      c.fillRect(r()*w,r()*ht,.65+r()*3.1,.65+r()*3);
    }
    for(let i=0;i<68;i++){
      const x=r()*w,y=r()*ht;c.strokeStyle='#66675e46';c.lineWidth=1+r()*1.4;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+4+r()*29,y+1.6);c.stroke();
    }
  });
  const enamel=h.tex('motor-racing-red-wrinkle-enamel',512,512,(c,w,ht)=>{
    const r=h.rng(118);const gr=c.createLinearGradient(0,0,0,ht);
    gr.addColorStop(0,'#f85b42');gr.addColorStop(.24,'#de3224');gr.addColorStop(.60,'#b81719');gr.addColorStop(1,'#822320');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    for(let i=0;i<2800;i++){c.fillStyle=i%3?'#ffb49b16':'#66151226';c.fillRect(r()*w,r()*ht,1+r()*3,1+r()*3);}
  });
  const brick=h.tex('motor-detroit-pressed-red-brick',1024,512,(c,w,ht)=>{
    const r=h.rng(66);c.fillStyle='#6e5342';c.fillRect(0,0,w,ht);
    for(let y=-4,row=0;y<ht;y+=24,row++)for(let x=-(row%2)*26;x<w;x+=52){
      const value=111+Math.floor(r()*46);
      c.fillStyle=`rgb(${value+22},${Math.floor(value*.67)},${Math.floor(value*.49)})`;
      c.fillRect(x+1.7,y+1.4,48.5,21);c.fillStyle='#d4a58463';c.fillRect(x+2,y+2,47,1.8);
      c.fillStyle='#472e2778';c.fillRect(x+2,y+20.3,47,1.7);
      for(let i=0;i<7;i++){c.fillStyle=i%2?'#dfc1a236':'#4d362b57';c.fillRect(x+5+r()*40,y+4+r()*15,1+r()*3,1+r()*2);}
    }
    for(let i=0;i<70;i++){const x=r()*w,y=r()*ht;c.fillStyle='#3d372b1c';c.fillRect(x,y,2+r()*8,8+r()*55);}
  });
  brick.wrapS=brick.wrapT=T.repeat;
  const limestone=h.tex('motor-art-deco-limestone-course',512,512,(c,w,ht)=>{
    const r=h.rng(137);c.fillStyle='#d6c5a1';c.fillRect(0,0,w,ht);
    for(let y=0,row=0;y<ht;y+=64,row++)for(let x=-(row%2)*62;x<w;x+=124){
      const d=Math.floor(181+r()*33);c.fillStyle=`rgb(${d+15},${d+6},${d-15})`;
      c.fillRect(x+1,y+1,121,61);c.fillStyle='#8b766044';c.fillRect(x+1,y+61,121,2);
      c.fillStyle='#fff0cc60';c.fillRect(x+1,y+1,121,1.5);
    }
    for(let i=0;i<2800;i++){c.fillStyle=i%3?'#7d79641c':'#f9e9bd4b';c.fillRect(r()*w,r()*ht,1+r()*2,1+r()*2);}
  });
  const glass=h.tex('motor-deco-showroom-sunlit-glazing',512,512,(c,w,ht)=>{
    const gr=c.createLinearGradient(0,0,0,ht);
    gr.addColorStop(0,'#365368');gr.addColorStop(.28,'#799da9');gr.addColorStop(.46,'#d5b489');
    gr.addColorStop(.55,'#b18158');gr.addColorStop(.68,'#845938');gr.addColorStop(.83,'#4b403a');gr.addColorStop(1,'#3f3a33');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    const r=h.rng(566);
    for(let x=-80;x<w;x+=84){c.fillStyle='#e0eaf02a';c.beginPath();c.moveTo(x,0);c.lineTo(x+31,0);c.lineTo(x+125,ht);c.lineTo(x+94,ht);c.fill();}
    for(let i=0;i<6;i++){
      const x=36+i*83,y=ht*.57+r()*ht*.07;
      const glow=c.createRadialGradient(x,y,1,x,y,66);glow.addColorStop(0,'#ffe4a880');glow.addColorStop(1,'#ffd29e00');
      c.fillStyle=glow;c.fillRect(x-66,y-66,132,132);c.fillStyle='#f5d49a';c.fillRect(x-27,y-3,54,5);
    }
    c.fillStyle='#d1c7a5bb';c.fillRect(0,ht*.48,w,2);
  });
  const plaza=h.tex('motor-plaza-stone-grid',512,512,(c,w,ht)=>{
    const r=h.rng(1521);c.fillStyle='#62615a';c.fillRect(0,0,w,ht);
    for(let y=0;y<ht;y+=64)for(let x=0;x<w;x+=64){
      const d=Math.floor(142+r()*28);c.fillStyle=`rgb(${d+8},${d+1},${d-10})`;
      c.fillRect(x+1,y+1,62,62);c.fillStyle='#eee2c54d';c.fillRect(x+2,y+2,62,1);
      c.fillStyle='#4e4e4540';c.fillRect(x+2,y+62,61,1);
    }
    for(let i=0;i<3800;i++){c.fillStyle=i%3?'#f4e5c32c':'#59574b42';c.fillRect(r()*w,r()*ht,1+r()*2,1+r()*2);}
  });
  plaza.wrapS=plaza.wrapT=T.repeat;
  const darkAsphalt=h.tex('motor-private-parking-asphalt',512,512,(c,w,ht)=>{
    const r=h.rng(1608);c.fillStyle='#65686a';c.fillRect(0,0,w,ht);
    for(let i=0;i<7500;i++){c.fillStyle=i%3?'#b4aca331':'#2d2e2d40';c.fillRect(r()*w,r()*ht,.7+r()*3,.5+r()*2);}
  });
  darkAsphalt.wrapS=darkAsphalt.wrapT=T.repeat;
  return {
    chrome:new T.Phong({color:0xf9f8ec,map:polished,envMap:worldReflection,reflectivity:.56,shininess:100,specular:0xffffff}),
    bright:new T.Phong({color:0xffffff,envMap:worldReflection,reflectivity:.68,shininess:110,specular:0xffffff}),
    aluminum:new T.Phong({color:0xd5d2c7,map:cast,bumpMap:cast,bumpScale:.12,envMap:worldReflection,reflectivity:.20,shininess:35,specular:0xb8c6c9}),
    iron:new T.Phong({color:0x575c60,map:cast,bumpMap:cast,bumpScale:.18,shininess:15,specular:0x66666a}),
    red:new T.Phong({color:0xffffff,map:enamel,bumpMap:enamel,bumpScale:.025,envMap:worldReflection,reflectivity:.20,shininess:53,specular:0xffc5aa}),
    dark:new T.Lit({color:0x242b31}),rubber:new T.Lit({color:0x25272a,map:h.mat(0x999999,'rubber').map,side:T.double}),
    gasket:new T.Lit({color:0x443932}),brass:new T.Phong({color:0xcb9146,envMap:worldReflection,reflectivity:.30,shininess:45,specular:0xffd99a}),
    intake:new T.Phong({color:0x612315,shininess:16,specular:0x4d302a}),
    brick:new T.Lit({map:brick,color:0xf3dabf}),stone:new T.Lit({map:limestone,color:0xfff2d9}),
    darkStone:new T.Lit({map:limestone,color:0x9aa1a1}),window:new T.Phong({map:glass,color:0xf6e8cd,shininess:48,specular:0xc9e9e8}),
    warmGlass:new T.Lit({map:glass,color:0xffedba,emissive:0x6f411a,emissiveIntensity:.24}),
    navy:new T.Lit({color:0x183854}),cream:new T.Lit({color:0xffe3b0}),mint:new T.Lit({color:0x3d9bad}),
    steel:new T.Phong({color:0x555f66,map:cast,shininess:25,specular:0xb4bfc3}),roof:new T.Lit({color:0x354550,map:h.mat(0xa2a2a2,'roof').map}),
    orange:new T.Lit({color:0xe65925}),white:new T.Lit({color:0xfff3d7}),whiteStripe:new T.Lit({color:0xf5e8c9,side:T.double}),
    plaza:new T.Lit({color:0xffead1,map:plaza,side:T.double}),paving:new T.Lit({color:0xe2e1d8,map:darkAsphalt,side:T.double}),
    lamp:new T.Basic({color:0xffe4af}),lampRed:new T.Basic({color:0xff7043})
  };
}

function mesh(h,g,positions,uv,indices,material,normal=null){
  const geo=new h.T.Geometry();
  geo.setAttribute('position',new h.T.Attribute(new Float32Array(positions),3));
  geo.setAttribute('uv',new h.T.Attribute(new Float32Array(uv),2));
  if(indices)geo.setIndex(indices);
  if(normal)geo.setAttribute('normal',new h.T.Attribute(new Float32Array(normal),3));
  else geo.computeVertexNormals();
  return h.mesh(g,geo,material);
}

function chamferBox(h,g,w,ht,d,x,y,z,material,bevel=.32){
  // Full bevelled 3D casting with broad face normals and visible edge
  // relief; named engine metal pieces are never just raw BoxGeometry.
  const a=w*.5,b=ht*.5,c=d*.5,r=Math.min(bevel,a*.8,b*.8,c*.8);
  const positions=[],uv=[],idx=[];
  const height=[-b,-b+r,b-r,b],inset=[r,0,0,r],n=8;
  for(let j=0;j<height.length;j++){
    const A=a-inset[j],C=c-inset[j],q=Math.min(r,A*.7,C*.7);
    const section=[[-A+q,C],[A-q,C],[A,C-q],[A,-C+q],[A-q,-C],[-A+q,-C],[-A,-C+q],[-A,C-q]];
    for(let i=0;i<n;i++){positions.push(x+section[i][0],y+height[j],z+section[i][1]);uv.push(i/n,j/3);}
  }
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);
  }
  for(const [j,flip] of [[0,true],[3,false]])for(let i=1;i<n-1;i++){
    const a=j*n,b=j*n+i,c=j*n+i+1;idx.push(a,flip?c:b,flip?b:c);
  }
  return mesh(h,g,positions,uv,idx,material);
}

function sectionLoft(h,g,sections,material){
  const pos=[],uv=[],idx=[],n=sections[0].points.length;
  for(let j=0;j<sections.length;j++){
    const {z,points}=sections[j];
    for(let i=0;i<n;i++){const [x,y]=points[i];pos.push(x,y,z);uv.push(i/n,j/(sections.length-1));}
  }
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<n;i++){
    const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,b,c,b,d,c);
  }
  for(const [j,flip] of [[0,true],[sections.length-1,false]])for(let i=1;i<n-1;i++){
    const a=j*n,b=j*n+i,c=j*n+i+1;idx.push(a,flip?c:b,flip?b:c);
  }
  return mesh(h,g,pos,uv,idx,material);
}

function catmull(points,steps=6){
  const out=[];
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
    for(let j=0;j<steps;j++){
      const q=j/steps,q2=q*q,q3=q2*q;
      out.push([0,1,2].map(k=>.5*(2*b[k]+(-a[k]+c[k])*q+(2*a[k]-5*b[k]+4*c[k]-d[k])*q2+(-a[k]+3*b[k]-3*c[k]+d[k])*q3)));
    }
  }
  out.push(points.at(-1));return out;
}

function pipe(h,g,points,radius,mat,radial=15,steps=6){
  const T=h.T,p=catmull(points,steps),v=[],uv=[],idx=[],norm=[];
  let lastU=null,length=0;
  for(let j=0;j<p.length;j++){
    if(j)length+=Math.hypot(...p[j].map((q,k)=>q-p[j-1][k]));
    const c=new T.Vec(...p[j]),a=new T.Vec(...p[Math.max(0,j-1)]),b=new T.Vec(...p[Math.min(p.length-1,j+1)]),dir=b.sub(a).normalize();
    let u=lastU?lastU.clone().addScaledVector(dir,-lastU.dot(dir)):new T.Vec(0,0,1).cross(dir);
    if(u.length()<.08)u=new T.Vec(0,1,0).cross(dir);
    u.normalize();lastU=u.clone();const w=dir.clone().cross(u).normalize();
    const r=typeof radius==='function'?radius(j/(p.length-1)):radius;
    for(let i=0;i<=radial;i++){
      const q=i/radial*TAU,n=u.clone().multiplyScalar(Math.cos(q)).addScaledVector(w,Math.sin(q)),pos=c.clone().addScaledVector(n,r);
      v.push(...pos.toArray());norm.push(...n.toArray());uv.push(i/radial,length/7);
      if(j&&i){const k=j*(radial+1)+i,a=k-radial-2,b=k-radial-1,c=k-1;idx.push(a,b,c,b,k,c);}
    }
  }
  return mesh(h,g,v,uv,idx,mat,norm);
}

function cylZ(h,g,top,bottom,length,x,y,z,mat,segments=32){
  const m=h.cyl(g,top,bottom,length,x,y,z,mat,segments);m.rotation.x=Math.PI/2;return m;
}
function torusZ(h,g,cx,cy,z,r,tube,mat,segments=42){
  const points=[];for(let i=0;i<=segments;i++){const a=i*TAU/segments;points.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,z]);}
  return pipe(h,g,points,tube,mat,10,1);
}

function groupAt(h,t,site){
  const g=h.group();g.name=site.id;
  g.position.set(site.x,t.groundAt?.(site.x,site.z)??-.06,site.z);g.rotation.y=site.yaw;t.group.add(g);return g;
}

function footprint(site,w,d){
  const c=Math.cos(site.yaw),s=Math.sin(site.yaw);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
    .map(([x,z])=>[site.x+c*x+s*z,site.z-s*x+c*z]);
}

function register(t,site,name,width,ht,depth,kind='landmark',extra={}){
  const fp=footprint(site,width,depth);
  t.motorMainObjects.push({id:site.id,name,kind,zone:site.id,station:site.s??null,
    position:[site.x,t.groundAt?.(site.x,site.z)??-.06,site.z],yaw:site.yaw,dimensions:[width,ht,depth],footprint:fp,...extra});
}

function plankGround(h,g,w,d,x,z,mat,repeat=5){
  return mesh(h,g,[x-w/2,.09,z-d/2,x+w/2,.09,z-d/2,x+w/2,.09,z+d/2,x-w/2,.09,z+d/2],
    [0,0,repeat,0,repeat,d/w*repeat,0,d/w*repeat],[0,2,1,0,3,2],mat);
}

function boltZ(h,g,x,y,z,r,mat,core){
  cylZ(h,g,r*.93,r,Math.max(.14,r*.42),x,y,z,mat,6);
  if(core)cylZ(h,g,r*.42,r*.42,.18,x,y,z+.15,core,12);
}

function beltLoop(h,g,lower,upper,r0,r1,z,mat){
  const [x0,y0]=lower,[x1,y1]=upper,angle=Math.atan2(y1-y0,x1-x0),v=[],uv=[],idx=[];
  const track=[];
  // Open belt running between tangent arcs on the crank and blower.
  for(let i=0;i<=18;i++){
    const a=angle+Math.PI/2+i*Math.PI/18;track.push([x0+Math.cos(a)*r0,y0+Math.sin(a)*r0]);
  }
  for(let i=0;i<=18;i++){
    const a=angle-Math.PI/2+i*Math.PI/18;track.push([x1+Math.cos(a)*r1,y1+Math.sin(a)*r1]);
  }
  track.push(track[0]);
  for(let i=0;i<track.length;i++){
    const [x,y]=track[i];
    v.push(x,y,z-.48,x,y,z+.48);uv.push(i*.14,0,i*.14,1);
    if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k);}
  }
  return mesh(h,g,v,uv,idx,mat);
}

// Dedicated sculpture materials. They remain separate from the cars and
// storefronts. Thin painted reflection bands and a brighter clear metal
// environment keep the monument polished from the shadow-side chase view.
function monumentMaterials(h,m){
  const T=h.T;
  const reflection=h.tex('v8-rev4-studio-polished-chrome',1024,512,(c,w,ht)=>{
    const q=c.createLinearGradient(0,0,w,0);
    [[0,'#eef9ff'],[.045,'#ffffff'],[.085,'#fbf5d8'],[.15,'#a3bdcf'],[.205,'#394552'],[.24,'#17222f'],[.29,'#94aebf'],[.33,'#ffffff'],[.385,'#f8e7c4'],[.455,'#b4c7d0'],[.52,'#465564'],[.575,'#203040'],[.61,'#7e9cb0'],[.665,'#faffff'],[.72,'#fff9dc'],[.79,'#bbcbd2'],[.85,'#506371'],[.905,'#7894a8'],[.94,'#f9ffff'],[1,'#eef9ff']].forEach(([p,s])=>q.addColorStop(p,s));
    c.fillStyle=q;c.fillRect(0,0,w,ht);
    const sheen=c.createLinearGradient(0,0,0,ht);sheen.addColorStop(0,'#ffffff30');sheen.addColorStop(.43,'#ffffff00');sheen.addColorStop(1,'#33536810');c.fillStyle=sheen;c.fillRect(0,0,w,ht);
  });
  reflection.wrapT=T.repeat;
  const enamel=h.tex('v8-rev4-brilliant-racing-lacquer',512,512,(c,w,ht)=>{
    const q=c.createLinearGradient(0,0,w,0);
    [[0,'#a5110f'],[.12,'#d71913'],[.22,'#f74930'],[.32,'#ff6b3e'],[.41,'#e92117'],[.56,'#b9090e'],[.69,'#d32416'],[.81,'#f94e28'],[.93,'#bd1114'],[1,'#a5110f']].forEach(([p,s])=>q.addColorStop(p,s));
    c.fillStyle=q;c.fillRect(0,0,w,ht);
    c.fillStyle='#ffffff20';c.fillRect(w*.17,0,w*.017,ht);c.fillRect(w*.78,0,w*.012,ht);
  });
  const env=h.tex('v8-rev4-polished-reflection-panorama',1024,512,(c,w,ht)=>{
    const q=c.createLinearGradient(0,0,0,ht);
    [[0,'#526f92'],[.19,'#bc8bc3'],[.36,'#ffb885'],[.46,'#fff8de'],[.5,'#f6c788'],[.54,'#241b35'],[.60,'#8f9ca0'],[.76,'#c5b195'],[1,'#75808a']].forEach(([p,s])=>q.addColorStop(p,s));
    c.fillStyle=q;c.fillRect(0,0,w,ht);
    for(const x of [86,378,720,906]){
      const q=c.createLinearGradient(x-52,0,x+52,0);q.addColorStop(0,'#ffffff00');q.addColorStop(.36,'#fff7e4');q.addColorStop(.59,'#ffffff');q.addColorStop(1,'#ffffff00');
      c.fillStyle=q;c.fillRect(x-52,ht*.20,104,ht*.36);
    }
    const r=h.rng(66);for(let x=0;x<w;){const b=12+r()*31,tall=4+r()*28;c.fillStyle='#33404e';c.fillRect(x,ht*.53-tall,b,tall);x+=b+3+r()*5;}
  });
  env.mapping=303;env.needsUpdate=true;
  const metal=(color,map,emissive=.22,reflectivity=.35)=>new T.Phong({color,map,envMap:env,reflectivity,
    emissive:0xffffff,emissiveMap:map,emissiveIntensity:emissive,shininess:125,specular:0xffffff});
  return {...m,chrome:metal(0xffffff,reflection,.5,.51),bright:metal(0xffffff,null,.22,.48),
    aluminum:new T.Phong({color:0xcbd5da,map:m.aluminum.map,envMap:env,reflectivity:.20,shininess:66,specular:0xffffff,emissive:0x8594a1,emissiveIntensity:.27}),
    iron:new T.Phong({color:0x8f9ca8,map:m.iron.map,shininess:40,specular:0xdce8f1,emissive:0x56606a,emissiveIntensity:.13}),
    red:new T.Phong({color:0xffffff,map:enamel,envMap:env,reflectivity:.12,shininess:105,specular:0xffecdf,
      emissive:0xff2c16,emissiveMap:enamel,emissiveIntensity:.54}),
    intake:new T.Phong({color:0xac2019,shininess:95,specular:0xff9874,emissive:0x97130c,emissiveIntensity:.28,side:T.double}),
    gold:new T.Phong({color:0xeac169,envMap:env,reflectivity:.23,shininess:72,specular:0xffe1a0,emissive:0x9f5d1b,emissiveIntensity:.19})};
}

function engineMarquee(h,g,m){
  const map=h.tex('motor-town-v8-rev4-marquee',1536,768,(c,w,ht)=>{
    const gr=c.createLinearGradient(0,0,0,ht);gr.addColorStop(0,'#a6121b');gr.addColorStop(.48,'#ed3922');gr.addColorStop(1,'#8b0c17');
    c.fillStyle=gr;c.fillRect(0,0,w,ht);
    function rounded(x,y,ww,hh,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+ww-r,y);c.quadraticCurveTo(x+ww,y,x+ww,y+r);c.lineTo(x+ww,y+hh-r);c.quadraticCurveTo(x+ww,y+hh,x+ww-r,y+hh);c.lineTo(x+r,y+hh);c.quadraticCurveTo(x,y+hh,x,y+hh-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
    rounded(13,13,w-26,ht-26,95);c.strokeStyle='#e9ad55';c.lineWidth=26;c.stroke();
    rounded(32,32,w-64,ht-64,84);c.strokeStyle='#fff3c8';c.lineWidth=5;c.stroke();
    const checker=(x,y,s)=>{for(let j=0;j<4;j++)for(let i=0;i<5;i++){c.fillStyle=(i+j)%2?'#f6eedb':'#27333b';c.fillRect(x+i*s,y+j*s,s,s);}};
    checker(112,290,55);checker(w-388,290,55);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.font='italic 900 136px Georgia,serif';c.strokeStyle='#4c2325';c.lineWidth=16;c.strokeText('Motor Town',w/2,155);c.fillStyle='#f6d172';c.fillText('Motor Town',w/2,146);
    c.font='900 265px Arial Black,Arial';c.lineWidth=26;c.strokeStyle='#572427';c.strokeText('V8',w/2,399);
    c.fillStyle='#fff2be';c.fillText('V8',w/2,389);
    c.font='900 97px Arial Black,Arial';c.strokeStyle='#542227';c.lineWidth=13;c.strokeText('MUSEUM',w/2,622);c.fillStyle='#f8e7b3';c.fillText('MUSEUM',w/2,613);
  });
  const frame=chamferBox(h,g,20.4,8.5,.76,0,5.85,19.2,m.gold,.55);
  const panel=h.face(g,19.75,7.88,0,5.85,19.65,new h.T.Phong({map,side:h.T.double,color:0xffffff,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.35,shininess:22}));
  panel.receiveShadow=true;
  for(const x of [-8.35,8.35])h.box(g,.43,3.85,.55,x,2.05,18.9,m.gold);
  return frame;
}

function engineBase(h,g,m){
  // Grounded three-layer museum plinth, with an engraved raceway color
  // band, actual slab thickness, recessed dark skirt and accessible steps.
  h.cyl(g,20.4,20.4,.45,0,.225,0,m.darkStone,72);
  h.cyl(g,19.7,20.05,.65,0,.745,0,m.stone,72);
  h.cyl(g,18.65,19.1,2.05,0,2.08,0,m.stone,72);
  h.cyl(g,18.17,18.35,.70,0,3.43,0,m.navy,72);
  h.cyl(g,18.28,18.28,.18,0,3.80,0,m.gold,72);
  h.cyl(g,17.55,18.15,.53,0,4.14,0,m.stone,72);
  h.cyl(g,19.0,19.0,.12,0,1.05,0,m.gold,72);
  const portalGlass=new h.T.Phong({color:0xffdf90,map:m.window.map,shininess:42,specular:0xffdba5,
    emissive:0xffb83d,emissiveIntensity:.52});
  for(let i=0;i<24;i++){
    const a=i*TAU/24,x=Math.sin(a)*18.73,z=Math.cos(a)*18.73;
    const bay=h.group();g.add(bay);bay.position.set(x,0,z);bay.rotation.y=a;
    h.box(bay,2.95,1.96,.13,0,2.10,0,m.gold);
    h.face(bay,2.65,1.68,0,2.10,.08,portalGlass);
    for(const q of [-.68,0,.68])h.box(bay,.095,1.72,.155,q,2.10,.10,m.gold);
    h.box(bay,2.65,.085,.155,0,2.39,.10,m.gold);
  }
  for(let i=0;i<36;i++){
    const a=i*TAU/36,x=Math.sin(a)*18.66,z=Math.cos(a)*18.66;
    const joint=h.box(g,.085,1.85,.095,x,2.1,z,m.darkStone);joint.rotation.y=a;
  }
  for(const side of [-1,1]){
    const sub=h.group();g.add(sub);sub.rotation.y=side*1.09;
    for(let i=0;i<5;i++)h.box(sub,5.2+i*.44,.24,1.45,0,1.15-i*.22,19.0+i*.40,m.stone);
  }
  // A ring of small amber inspection lights decorates the pedestal and
  // connects the engine icon to a museum visitor plaza.
  for(let i=0;i<12;i++){
    const a=i*TAU/12+.12,x=Math.sin(a)*18.2,z=Math.cos(a)*18.2;
    if(z>13&&Math.abs(x)<10)continue;
    const light=h.cyl(g,.30,.38,.30,x,3.91,z,m.darkMetal??m.steel,12);
    light.castShadow=false;h.cyl(g,.22,.22,.11,x,4.12,z,m.lamp,12).castShadow=false;
  }
  engineMarquee(h,g,m);
}

function v8Engine(h,g,m){
  const e=h.group();g.add(e);e.position.y=4.42;e.rotation.y=.58;e.scale.set(1.0,.91,1.0);
  e.name='Physically articulated supercharged V8 sculpture';
  // Oil pan, cast V block, bolted timing cover and raised main ribs.
  chamferBox(h,e,11.3,2.6,20.2,0,1.55,0,m.iron,.72);
  chamferBox(h,e,13.0,.40,21.3,0,3.08,0,m.aluminum,.18);
  const blockProfile=[[-4.5,3.3],[4.5,3.3],[6.6,5.0],[8.0,9.4],[8.5,12.3],[5.0,14.0],[-5.0,14.0],[-8.5,12.3],[-8.0,9.4],[-6.6,5.0]];
  sectionLoft(h,e,[{z:-10.8,points:blockProfile.map(([x,y])=>[x*.92,3.3+(y-3.3)*.94])},
    {z:-10.0,points:blockProfile},{z:10.0,points:blockProfile},{z:10.8,points:blockProfile.map(([x,y])=>[x*.92,3.3+(y-3.3)*.94])}],m.aluminum);
  for(const side of [-1,1]){
    for(let z=-8.4;z<=8.5;z+=4.2){
      const rib=chamferBox(h,e,.72,6.0,.62,side*6.42,6.6,z,m.aluminum,.17);
      rib.rotation.z=side*.27;
    }
    for(let z=-9;z<=9;z+=3.0)h.cyl(e,.18,.18,.5,side*5.1,3.05,z,m.bright,6);
    // Each cylinder-head bank is tilted outwards. Separate silver cast
    // head, dark gasket and a glossy red tapered ribbed valve cover.
    const bank=h.group();e.add(bank);bank.position.set(side*5.9,10.15,0);bank.rotation.z=-side*.73;
    chamferBox(h,bank,6.65,3.1,21.1,0,1.58,0,m.aluminum,.5);
    chamferBox(h,bank,6.83,.34,21.25,0,3.28,0,m.gasket,.12);
    chamferBox(h,bank,6.95,.48,21.45,0,3.68,0,m.chrome,.13);
    const cover=h.group();bank.add(cover);cover.position.y=4.0;
    const profile=[[-3.35,0],[3.35,0],[3.40,.78],[3.10,2.15],[2.55,2.83],[1.85,3.08],[-1.85,3.08],[-2.55,2.83],[-3.10,2.15],[-3.40,.78]];
    const taper=profile.map(([x,y])=>[x*.87,y*.90]);
    sectionLoft(h,cover,[{z:-10.1,points:taper},{z:-9.2,points:profile},{z:9.2,points:profile},{z:10.1,points:taper}],m.red);
    for(const x of [-1.72,-.86,0,.86,1.72])chamferBox(h,cover,.34,.30,18.2,x,3.17,0,m.bright,.09);
    for(const x of [-2.86,2.86])for(let z=-8.4;z<=8.5;z+=4.2){
      h.cyl(cover,.24,.29,.44,x,.98,z,m.bright,8);
    }
    for(let i=0;i<4;i++){
      const z=-7.3+i*4.75;
      chamferBox(h,bank,.88,2.12,2.18,-side*2.85,1.45,z,m.iron,.12);
      cylZ(h,bank,.46,.51,.25,side*2.55,2.02,z+.72,m.bright,10);
    }
    const plaque=h.group();cover.add(plaque);plaque.position.set(0,1.20,10.22);
    h.sign(plaque,'V8',2.6,1.25,0,0,0,{bg:'#8a251f',fg:'#fff0bf',trim:'#eab65f',font:'Arial Black'});
    // Separate chromed swept primaries connect each cylinder head to the
    // paired collector; tubes are smoothly swept with real cross-section.
    for(let i=0;i<4;i++){
      const z=-7.35+i*4.90,sy=11.8+(i%2)*.20;
      const flange=chamferBox(h,e,1.25,2.72,2.65,side*9.15,sy,z,m.aluminum,.27);
      flange.rotation.z=-side*.20;
      // All four separately traceable primaries curl down from the head,
      // sweep across the lower engine, then flare outward and upward. The
      // staggered open ends follow the sweeping construction in concept art.
      const endZ=z*.74-1.25,endY=8.05+i*.24,endX=side*(18.75-.19*Math.abs(i-1.5));
      const points=[[side*9.3,sy,z],[side*11.35,sy-.2,z+.15],[side*12.60,sy-2.2,z+.24],
        [side*12.95,6.25,z-.10],[side*14.1,3.8,z-.40],[side*16.5,4.15,endZ-.38],
        [side*18.1,6.02,endZ-.15],[endX,endY,endZ]];
      pipe(h,e,points,q=>1.10+.10*q,m.chrome,24,10);
      const tip=h.group();e.add(tip);tip.position.set(endX,endY,endZ);
      const tail=new h.T.Vec(...points.at(-1)).sub(new h.T.Vec(...points.at(-2))).normalize();
      tip.quaternion.setFromUnitVectors(new h.T.Vec(0,0,1),tail);
      cylZ(h,tip,.94,.94,.14,0,0,-.18,m.dark,32);
      torusZ(h,tip,0,0,.03,1.07,.14,m.bright,40);
    }
  }
  // Manifold with visible runners, stacked intercooler, genuine
  // Roots-style blower shell and tightly spaced machined housing fins.
  chamferBox(h,e,9.0,1.25,19.0,0,16.3,0,m.chrome,.28);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const z=-7.2+i*4.8;
    pipe(h,e,[[0,17.0,z],[s*2.3,17.0,z],[s*4.5,15.75,z],[s*5.6,13.9,z]],.64,m.aluminum,12,5);
  }
  chamferBox(h,e,9.7,1.35,17.6,0,17.85,0,m.aluminum,.42);
  chamferBox(h,e,11.2,4.75,17.5,0,20.7,0,m.chrome,.88);
  for(let z=-7.8;z<=7.9;z+=1.55)for(const s of [-1,1]){
    h.box(e,.50,3.52,.32,s*5.59,20.5,z,m.bright);
  }
  for(const s of [-1,1])h.box(e,.47,.43,17.35,s*5.46,22.65,0,m.bright);
  chamferBox(h,e,12.15,.76,17.85,0,23.30,0,m.bright,.27);
  for(let z=-7.8;z<=8.0;z+=2.1)for(const x of [-4.7,4.7])h.cyl(e,.23,.27,.46,x,23.78,z,m.bright,8);
  const front=h.group();e.add(front);
  chamferBox(h,front,9.90,4.93,.90,0,20.62,8.78,m.aluminum,.67);
  for(const x of [-2.35,2.35]){
    cylZ(h,front,2.0,2.03,.68,x,20.65,9.56,m.chrome,40);
    torusZ(h,front,x,20.65,9.99,1.73,.13,m.bright);
    for(let i=0;i<6;i++){const a=i*TAU/6;boltZ(h,front,x+Math.cos(a)*1.5,20.65+Math.sin(a)*1.5,10.0,.145,m.chrome,m.iron);}
  }
  // Air scoop profile is a rounded elongated casting; three individually
  // open bellmouths have dark intake passages, red liners and polished rims.
  chamferBox(h,e,10.9,2.22,17.2,0,24.93,.85,m.aluminum,.48);
  chamferBox(h,e,11.8,.36,17.65,0,25.82,.85,m.bright,.12);
  for(const side of [-1,1])for(let z=-6.6;z<=7.8;z+=2.4)h.box(e,.36,.98,.34,side*5.24,24.78,z,m.chrome);
  const scoopProfile=[];
  for(let corner=0;corner<4;corner++){
    const a=corner*Math.PI/2,cx=(corner===0||corner===3?1:-1)*4.65,cy=(corner<2?1:-1)*.58+28.6;
    for(let i=0;i<=6;i++){const q=a+i*Math.PI/12;scoopProfile.push([cx+Math.cos(q)*2.25,cy+Math.sin(q)*2.25]);}
  }
  sectionLoft(h,e,[{z:-7.7,points:scoopProfile.map(([x,y])=>[x*.89,28.6+(y-28.6)*.84])},
    {z:-5.6,points:scoopProfile},{z:8.8,points:scoopProfile},{z:10.45,points:scoopProfile.map(([x,y])=>[x*.99,28.6+(y-28.6)*.97])}],m.chrome);
  for(const x of [-4.19,0,4.19]){
    const mouth=h.mesh(e,new h.T.Cylinder(1.94,2.05,3.0,48,1,true),m.chrome,x,28.60,11.05);
    mouth.rotation.x=Math.PI/2;
    const liner=h.mesh(e,new h.T.Cylinder(1.69,1.85,2.3,48,1,true),m.intake,x,28.60,11.31);
    liner.rotation.x=Math.PI/2;liner.material.side=h.T.double;
    cylZ(h,e,1.69,1.69,.12,x,28.60,10.48,m.dark,42);
    cylZ(h,e,1.36,1.36,.18,x,28.60,10.60,m.intake,40);
    torusZ(h,e,x,28.60,12.66,1.93,.22,m.bright,44);
    torusZ(h,e,x,28.60,12.48,1.72,.13,m.red,44);
  }
  for(const s of [-1,1])for(const y of [27.25,29.70])pipe(h,e,[[s*6.1,y,-6.6],[s*6.7,y,-4.5],[s*6.7,y,7.8],[s*6.22,y,9.65]],.12,m.bright,12,6);
  // Exposed working-looking accessory drive, crank pulley and blower belt.
  chamferBox(h,e,10.4,10.4,1.75,0,7.62,11.00,m.chrome,.88);
  const pulley=(x,y,z,r)=>{
    cylZ(h,e,r*.91,r*.93,1.15,x,y,z,m.chrome,42);
    for(const q of [-.46,.46])cylZ(h,e,r,r,.19,x,y,z+q,m.bright,42);
    cylZ(h,e,r*.68,r*.72,.30,x,y,z+.66,m.iron,36);
    torusZ(h,e,x,y,z+.83,r*.60,.13,m.chrome);
    for(let n=0;n<6;n++){const a=n*TAU/6;h.beam(e,[x+Math.cos(a)*r*.26,y+Math.sin(a)*r*.26,z+.92],[x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,z+.92],r*.075,m.bright,9);}
    cylZ(h,e,r*.25,r*.32,.42,x,y,z+.91,m.bright,20);
    for(let i=0;i<6;i++){const a=i*TAU/6;boltZ(h,e,x+Math.cos(a)*r*.46,y+Math.sin(a)*r*.46,z+.89,r*.075,m.bright);}
  };
  pulley(0,6.25,13.5,3.25);pulley(0,20.65,13.5,2.85);
  beltLoop(h,e,[0,6.25],[0,20.65],3.15,2.75,13.5,m.rubber);
  pulley(3.7,12.45,12.62,1.35);
  // Alternator parts and vent ribs on the lower left accessory drive.
  cylZ(h,e,1.83,1.83,2.85,-5.45,7.6,11.80,m.aluminum,28);
  for(let i=0;i<5;i++)cylZ(h,e,1.93,1.93,.14,-5.45,7.6,10.68+i*.49,m.chrome,28);
  pulley(-5.45,7.6,13.52,1.36);
  pipe(h,e,[[-5.4,6.2,13.5],[-4.9,6.2,13.5],[-2.2,5.5,13.5],[0,3.0,13.5]],.22,m.rubber,10,5);
  // Routed ignition leads create small secondary detail and connect to
  // actual bank locations, rather than random tubing around the landmark.
  cylZ(h,e,1.15,1.42,1.6,0,16.0,-11.2,m.iron,24);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const z=-7.55+i*4.85;
    pipe(h,e,[[side*.72,16.65,-11.7],[side*(2.1+i*.23),17.55,-9.7],[side*(4.0+i*.29),17.4,z-.75],
      [side*7.75,16.0,z],[side*8.0,14.6,z]],.115,i%2?m.dark:m.orange,8,5);
  }
  return e;
}

export function buildV8MonumentProof(T){
  const h=createHelpers(T),m=monumentMaterials(h,materialFamily(h)),g=h.group();
  plankGround(h,g,52,52,0,0,m.plaza,12);engineBase(h,g,m);v8Engine(h,g,m);return g;
}

function facadeWindow(h,g,m,x,y,z,w,ht,options={}){
  const sub=h.group();g.add(sub);sub.position.set(x,y,z);sub.rotation.y=options.yaw??0;
  h.box(sub,w+.26,ht+.27,.26,0,0,0,m.darkStone);
  h.face(sub,w,ht,0,0,.15,options.warm?m.warmGlass:m.window);
  h.box(sub,w+.25,.12,.35,0,-ht/2-.08,.16,m.stone);
  for(const sign of [-1,1]){
    h.box(sub,.11,ht+.1,.22,sign*w/2,0,.22,m.cream);
    h.box(sub,w+.12,.115,.23,0,sign*ht/2,.22,m.cream);
  }
  for(let i=1;i<(options.columns??2);i++){
    const x=-w/2+w*i/(options.columns??2);h.box(sub,.105,ht,.19,x,0,.22,m.steel);
  }
  if(options.transom!==false)h.box(sub,w,.105,.18,0,ht*.22,.22,m.steel);
  return sub;
}

function museum(h,g,m){
  const w=53,d=24,z=d/2;
  // Pressed red brick wings, stepped limestone Art Deco central entry,
  // display glazing, sculpted vertical ribs and a fully developed portal.
  h.box(g,w,.47,d,0,.235,0,m.stone);
  h.box(g,w,12.75,d,0,6.75,0,m.brick);
  h.box(g,w+.38,.52,d+.36,0,12.55,0,m.stone);
  h.box(g,w+.45,.72,d+.40,0,13.05,0,m.stone);
  h.box(g,w-.48,.37,d-.35,0,13.47,0,m.roof);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*(11.5+i*6.8);
      facadeWindow(h,g,m,x,4.6,z+.08,5.75,5.85,{columns:3,warm:true});
      facadeWindow(h,g,m,x,9.9,z+.08,5.65,3.15,{columns:3,warm:true});
      h.box(g,.44,11.95,.46,x-side*3.35,6.40,z+.17,m.stone);
    }
    for(let zSide=-8;zSide<=8;zSide+=5.6)
      facadeWindow(h,g,m,side*(w/2+.09),5.2,zSide,4.4,5.6,{yaw:side*Math.PI/2,columns:2,warm:true});
    h.box(g,2.0,13.5,2.0,side*(w*.49),6.9,z-.34,m.stone);
  }
  const entry=h.group();g.add(entry);entry.position.set(0,0,z+.16);
  h.box(entry,14.0,15.7,1.75,0,7.94,.28,m.stone);
  h.box(entry,10.7,2.55,1.95,0,15.82,.28,m.stone);
  h.box(entry,7.15,1.2,2.0,0,17.40,.28,m.cream);
  h.box(entry,14.75,.29,2.3,0,14.56,.29,m.brass);
  h.box(entry,10.4,.19,2.1,0,16.85,.28,m.brass);
  h.box(entry,10.95,8.95,.19,0,4.65,1.27,m.navy);
  facadeWindow(h,entry,m,0,4.77,1.43,9.75,8.20,{columns:5,warm:true});
  for(const x of [-2.05,2.05]){
    h.box(entry,.12,3.70,.20,x,2.27,1.79,m.chrome);
    h.box(entry,.45,.13,.25,x*.76,2.10,1.86,m.brass);
  }
  for(const x of [-6.45,-5.65,5.65,6.45]){
    h.box(entry,.45,13.8,1.38,x,7.24,1.29,m.stone);
    h.box(entry,.15,12.6,.30,x,7.25,2.04,m.brass);
  }
  h.box(entry,13.6,.42,3.75,0,8.97,2.02,m.navy);
  h.box(entry,13.8,.15,3.86,0,8.68,2.06,m.brass);
  h.sign(entry,'MOTOR TOWN',11.7,2.05,0,12.43,1.50,{bg:'#263749',fg:'#ffe0a0',trim:'#dca44c',font:'Arial Black'});
  h.sign(entry,'V8 MUSEUM',9.2,1.75,0,10.26,1.48,{bg:'#8f2f25',fg:'#fff2c3',trim:'#e3b05e',font:'Arial Black'});
  for(let i=0;i<4;i++)h.box(entry,12.2+i*.40,.15,1.12,0,.52-i*.12,1.78+i*.34,m.stone);
  // Decorative parapet grilles, roof machinery and side marquees.
  for(const x of [-19,-11,11,19]){
    h.box(g,5.7,.22,3.8,x,13.78,-4.6,m.steel);
    h.box(g,4.9,1.38,3.05,x,14.4,-4.6,m.roof);
    for(let i=0;i<5;i++)h.box(g,4.7,.10,.18,x,14.11+i*.19,-3.0,m.steel);
  }
  for(const side of [-1,1])h.box(g,4.0,.46,1.1,side*19.3,13.65,z-.85,m.navy);
}

function carBody(h,g,m,color,creamRoof=false){
  // Distinct original miniature mid-century coupe for the display and
  // customer forecourt: sculpted surfaces, not decorative colored cubes.
  const profile=(w,belt,h=.30)=>[[-w*.43,.47],[-w*.50,.70],[-w*.45,belt],[-w*.29,belt+.10],[w*.29,belt+.10],[w*.45,belt],[w*.50,.70],[w*.43,.47]].reverse();
  sectionLoft(h,g,[{z:-2.37,points:profile(1.76,1.03)},{z:-2.04,points:profile(1.97,1.16)},
    {z:-1.0,points:profile(1.97,1.21)},{z:1.03,points:profile(1.96,1.19)},{z:2.09,points:profile(1.88,1.04)},
    {z:2.37,points:profile(1.72,.94)}],color);
  const glassProfile=(w,base,top)=>[[-w*.5,base],[-w*.39,top],[w*.39,top],[w*.5,base]].reverse();
  sectionLoft(h,g,[{z:-1.38,points:glassProfile(1.56,1.15,1.33)},{z:-.72,points:glassProfile(1.54,1.21,1.76)},
    {z:.57,points:glassProfile(1.50,1.21,1.74)},{z:1.08,points:glassProfile(1.52,1.16,1.29)}],m.window);
  chamferBox(h,g,1.31,.12,1.42,0,1.78,-.08,creamRoof?m.cream:color,.060);
  for(const s of [-1,1]){
    h.box(g,.07,.55,.085,s*.775,1.46,-.56,m.chrome);
    h.box(g,.07,.40,.10,s*.76,1.33,.37,m.chrome);
    h.box(g,.06,.045,2.30,s*.97,1.04,-.04,m.chrome);
    h.box(g,.095,.035,.35,s*.985,1.12,.03,m.bright);
    for(const z of [-1.49,1.49]){
      const wheel=h.cyl(g,.46,.46,.30,s*.98,.47,z,m.rubber,20);wheel.rotation.z=Math.PI/2;
      const hub=h.cyl(g,.26,.26,.05,s*1.145,.47,z,m.chrome,20);hub.rotation.z=Math.PI/2;
      const center=h.cyl(g,.12,.13,.07,s*1.17,.47,z,m.bright,14);center.rotation.z=Math.PI/2;
    }
  }
  chamferBox(h,g,1.75,.15,.23,0,.59,2.34,m.chrome,.07);
  chamferBox(h,g,1.72,.15,.23,0,.62,-2.34,m.chrome,.07);
  h.box(g,1.07,.22,.08,0,.84,2.34,m.dark);
  for(let x=-.43;x<=.44;x+=.14)h.box(g,.045,.20,.095,x,.84,2.39,m.chrome);
  for(const x of [-.73,.73]){
    h.ell(g,.19,.19,.12,x,1.00,2.30,m.chrome,12);
    h.ell(g,.115,.115,.075,x,1.00,2.40,m.lamp,10);
    h.box(g,.23,.13,.075,x,.99,-2.38,m.lampRed);
  }
}

function displayCar(h,g,m,x,z,yaw,paint,creamRoof=false){
  const color=new h.T.Phong({color:paint,shininess:48,specular:0xe2e1da,envMap:m.chrome.envMap,reflectivity:.20});
  const a=h.group();g.add(a);a.position.set(x,.08,z);a.rotation.y=yaw;carBody(h,a,m,color,creamRoof);return a;
}

// Shared materials and a compact, sculpted fleet for the visitor parking.
// The dealership retains its three detailed show cars. These four smaller
// silhouettes represent customer coupes, sedans, pickups and station wagons.
const PARK_COLORS=[0xb52926,0x27759b,0xd9aa49,0xe4ddc3,0x577b58,0x404950,
  0x883d5a,0x91a3ac,0xc35b31,0x1b426d,0xb4a16e,0x4b7b7d];

function parkedVehicle(h,g,m,x,z,yaw,serial){
  m.parkingPaint??=PARK_COLORS.map(color=>new h.T.Phong({color,shininess:40,
    specular:0xd5d6ce,envMap:m.chrome.envMap,reflectivity:.18}));
  const paint=m.parkingPaint[(serial*7+Math.floor(serial/4))%PARK_COLORS.length];
  const type=serial%6===0?'pickup':serial%6===3?'wagon':serial%2?'sedan':'coupe';
  const a=h.group();g.add(a);a.position.set(x,.10,z);a.rotation.y=yaw;
  const wagon=type==='wagon',truck=type==='pickup',coupe=type==='coupe';
  const length=truck?5.0:wagon?4.85:coupe?4.35:4.65;
  const width=truck?1.98:1.83,baseY=truck?.55:.43,shoulder=truck?1.24:1.09;
  const body=(w,top)=>[[-w*.43,baseY],[-w*.5,baseY+.25],[-w*.46,top],
    [-w*.35,top+.07],[w*.35,top+.07],[w*.46,top],[w*.5,baseY+.25],[w*.43,baseY]].reverse();
  sectionLoft(h,a,[{z:-length/2,points:body(width*.88,shoulder-.11)},
    {z:-length*.42,points:body(width,shoulder)},
    {z:-length*.27,points:body(width,shoulder+.035)},
    {z:length*.24,points:body(width,shoulder+.01)},
    {z:length*.42,points:body(width*.94,shoulder-.09)},
    {z:length/2,points:body(width*.82,shoulder-.15)}],paint);
  const height=truck?1.99:wagon?1.80:coupe?1.52:1.74;
  const back=truck?-.50:wagon?-1.96:coupe?-.76:-1.43;
  const front=truck?.70:coupe?.62:1.12;
  const cab=(w,b,t)=>[[-w*.5,b],[-w*.40,t],[w*.40,t],[w*.5,b]].reverse();
  const cabinW=width*.83,b=shoulder+.06;
  sectionLoft(h,a,[{z:back,points:cab(cabinW*.94,b,b+.09)},
    {z:back+(wagon?.18:.41),points:cab(cabinW,b,height)},
    {z:front-.43,points:cab(cabinW*.95,b,height)},
    {z:front,points:cab(cabinW*.89,b,b+.10)}],m.window);
  const roofBack=back+(wagon?.15:.39),roofFront=front-.40;
  chamferBox(h,a,cabinW*.88,.11,Math.max(.6,roofFront-roofBack+.13),0,height+.025,
    (roofBack+roofFront)/2,serial%5===0?m.cream:paint,.045);
  for(const side of [-1,1]){
    if(!coupe&&!truck)h.box(a,.055,height-b,.065,side*cabinW*.47,(height+b)/2,(back+front)*.45,paint);
    h.box(a,.06,.04,truck?.82:1.48,side*width*.50,shoulder-.13,.05,m.chrome);
    for(const zWheel of [-length*.30,length*.30]){
      const wheel=h.cyl(a,truck?.46:.40,truck?.46:.40,.25,side*width*.49,truck?.48:.41,zWheel,m.rubber,12);
      wheel.rotation.z=Math.PI/2;
      const hub=h.cyl(a,truck?.265:.23,truck?.265:.23,.047,side*(width*.49+.138),truck?.48:.41,zWheel,m.chrome,12);
      hub.rotation.z=Math.PI/2;
    }
  }
  if(truck){
    const bedDepth=Math.abs(back+length*.44);
    h.box(a,width*.82,.055,bedDepth,0,shoulder+.085,(back-length*.44)*.5,m.dark);
    for(const side of [-1,1])h.box(a,.11,.23,bedDepth,side*width*.44,shoulder+.19,(back-length*.44)*.5,paint);
    h.box(a,width*.84,.24,.12,0,shoulder+.18,-length*.44,paint);
  }
  for(const end of [-1,1])h.box(a,width*.88,.11,.13,0,baseY+.10,end*(length/2+.025),m.chrome);
  h.box(a,width*.56,.22,.06,0,shoulder-.21,length*.5+.03,m.dark);
  for(const side of [-1,1]){
    h.box(a,.26,.15,.08,side*width*.32,shoulder-.16,length*.5+.05,m.lamp);
    h.box(a,.24,.13,.075,side*width*.31,shoulder-.18,-length*.5-.04,m.lampRed);
  }
  return a;
}

function stallRow(h,g,m,{x,z,count,spacing=3.2,yaw=0,serial=0,skip=[]}){
  let occupied=0;
  for(let i=0;i<=count;i++)h.box(g,.095,.02,5.35,x+(i-count/2)*spacing,.12,z,m.whiteStripe);
  for(let i=0;i<count;i++){
    const cx=x+(i-(count-1)/2)*spacing;
    h.box(g,spacing-.30,.021,.095,cx,.121,z+Math.cos(yaw)*2.70,m.whiteStripe);
    if(skip.includes(i))continue;
    parkedVehicle(h,g,m,cx,z,yaw+(i%8===2?.025:0),serial+i);occupied++;
  }
  return occupied;
}

function curbBench(h,g,m,x,z,yaw=0){
  const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=yaw;
  for(const q of [-.72,.72])h.box(a,.13,.53,.53,q,.30,0,m.steel);
  h.box(a,1.90,.12,.53,0,.61,0,m.cream);
  for(const y of [.80,1.02])h.box(a,1.90,.15,.11,0,y,-.24,m.cream);
  for(const q of [-.72,.72])h.box(a,.12,.48,.12,q,.83,-.24,m.steel);
}

function parkingLamp(h,g,m,x,z,yaw=0){
  const a=h.group();g.add(a);a.position.set(x,0,z);a.rotation.y=yaw;
  h.cyl(a,.22,.27,.26,0,.20,0,m.stone,10);
  h.cyl(a,.087,.13,5.80,0,3.08,0,m.steel,10);
  for(const side of [-1,1]){
    h.beam(a,[0,5.80,0],[side*1.18,6.05,0],.075,m.steel,8);
    h.box(a,.77,.17,.40,side*1.16,6.04,0,m.dark);
    h.box(a,.59,.065,.29,side*1.16,5.93,0,m.lamp);
  }
}

function planter(h,g,m,x,z,w,d){
  h.box(g,w,.39,d,x,.255,z,m.stone);
  h.box(g,w-.28,.08,d-.28,x,.49,z,m.darkStone);
  const colors=[0x556b38,0x729448,0x3a6538];
  m.shrubs??=colors.map(color=>new h.T.Lit({color,map:h.mat(0x999999,'leaf').map}));
  const r=h.rng(Math.floor(Math.abs(x*71+z*17))*53+23);
  for(let i=0;i<6;i++)h.ell(g,.36+r()*.22,.34+r()*.25,.40+r()*.22,
    x+(r()-.5)*(w-.65),.67+r()*.17,z+(r()-.5)*(d-.55),m.shrubs[i%3],9);
}

function roundedPlan(h,g,w,d,radius,y,thickness,material){
  const outline=[];
  for(let corner=0;corner<4;corner++){
    const a=corner*Math.PI/2,cx=(corner===0||corner===3?1:-1)*(w*.5-radius),
      cz=(corner<2?1:-1)*(d*.5-radius);
    for(let i=0;i<=8;i++){
      const q=a+i*Math.PI/16;outline.push([cx+Math.cos(q)*radius,cz+Math.sin(q)*radius]);
    }
  }
  const v=[],uv=[],idx=[],n=outline.length;
  for(const y0 of [y-thickness*.5,y+thickness*.5])for(const [x,z] of outline){v.push(x,y0,z);uv.push(.5+x/w,.5+z/d);}
  for(let i=0;i<n;i++){const a=i,b=(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d);}
  for(const [j,flip] of [[0,false],[1,true]])for(let i=1;i<n-1;i++){
    const a=j*n,b=j*n+i,c=j*n+i+1;idx.push(a,flip?c:b,flip?b:c);
  }
  return mesh(h,g,v,uv,idx,material);
}

function showroom(h,g,m){
  // The dealership's actual rounded glass facade has separate glazing,
  // mullions, limestone ends and an Art Deco winged center tower.
  const w=32,d=17;
  h.box(g,w,.53,d,0,.27,-.92,m.stone);
  h.box(g,w,7.0,10.0,0,4.03,-4.0,m.brick);
  h.box(g,w,.40,10.2,0,7.75,-4.0,m.stone);
  const outline=[];
  for(let i=0;i<=14;i++){
    const x=-16+32*i/14,z=3.15+6.3*Math.sqrt(Math.max(0,1-(x/16)**2));outline.push([x,z]);
  }
  const roofV=[-16,8.0,-9,16,8.0,-9],roofUV=[0,0,1,0],roofI=[];
  for(const [x,z] of outline.slice().reverse()){
    roofV.push(x,8.0,z);roofUV.push(x/32+.5,(z+9)/20);
  }
  for(let i=1;i<roofV.length/3-1;i++)roofI.push(0,i+1,i);
  mesh(h,g,roofV,roofUV,roofI,m.roof);
  for(let i=1;i<outline.length;i++){
    const a=outline[i-1],b=outline[i],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    const dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx);
    const bay=h.group();g.add(bay);bay.position.set(x,0,z);bay.rotation.y=yaw;
    h.box(bay,span+.055,.82,.38,0,.65,0,m.stone);
    h.box(bay,.14,6.75,.38,-span/2,4.26,0,m.brass);
    h.box(bay,span+.07,.60,.66,0,7.52,.02,m.stone);
    h.box(bay,span+.08,.20,.75,0,7.81,.03,m.brass);
    h.box(bay,span+.06,.33,.83,0,8.03,.05,m.navy);
    facadeWindow(h,bay,m,0,4.03,.02,span-.04,5.90,{columns:1,warm:true,transom:true});
  }
  for(const s of [-1,1]){
    h.box(g,.42,7.0,7.0,s*16,4.03,-.35,m.stone);
    h.box(g,3.0,8.6,2.8,s*15.0,4.65,3.2,m.stone);
  }
  const tower=h.group();g.add(tower);tower.position.set(0,0,8.4);
  h.box(tower,3.7,10.4,2.55,0,5.7,0,m.cream);
  h.box(tower,3.05,1.22,2.60,0,11.16,0,m.navy);
  h.box(tower,2.10,.45,2.30,0,11.94,0,m.brass);
  for(const x of [-1.2,-.6,.6,1.2])h.box(tower,.13,8.8,1.22,x,5.35,1.05,m.brass);
  h.sign(tower,'MOTOR CITY',8.35,1.42,0,10.20,1.52,{bg:'#203e58',fg:'#fff1ca',trim:'#e3b96a',font:'Arial Black'});
  h.sign(tower,'AUTO SHOWROOM',9.45,1.2,0,8.73,1.54,{bg:'#a3372e',fg:'#fff0c3',trim:'#e0bc70',font:'Arial Black'});
  plankGround(h,g,30,15.8,0,17.5,m.paving,8);
  plankGround(h,g,29.4,.82,0,9.62,m.plaza,8);
  stallRow(h,g,m,{x:0,z:14.30,count:9,spacing:3.08,yaw:0,serial:120,skip:[1,4,7]});
  displayCar(h,g,m,-9.05,14.3,.12,0xa42220,true);
  displayCar(h,g,m,0,14.3,-.10,0x1e6ca9,false);
  displayCar(h,g,m,9.05,14.3,.18,0xe2ac42,true);
  stallRow(h,g,m,{x:0,z:22.8,count:9,spacing:3.08,yaw:Math.PI,serial:135});
  for(const side of [-1,1]){
    parkingLamp(h,g,m,side*14.1,20.25,Math.PI/2);
    planter(h,g,m,side*13.3,10.3,1.85,1.12);
  }
  return {parkingCapacity:18,parked:18};
}

function pump(h,g,m,x,z){
  const p=h.group();g.add(p);p.position.set(x,0,z);
  chamferBox(h,p,1.75,.29,1.22,0,.23,0,m.stone,.15);
  chamferBox(h,p,1.38,2.35,1.02,0,1.57,0,m.red,.18);
  chamferBox(h,p,1.47,.94,1.05,0,3.10,0,m.cream,.26);
  const dial=h.face(p,1.09,.63,0,3.07,.56,new h.T.Lit({color:0xfff0cc}));
  h.box(p,.88,.24,.09,0,3.17,.59,m.dark);
  h.box(p,.83,.12,.10,0,2.91,.60,m.white);
  h.sign(p,'FUEL',1.12,.55,0,2.48,.60,{bg:'#eee4c6',fg:'#a13526',trim:'#d7a54f',font:'Arial Black'});
  h.ell(p,.48,.48,.23,0,3.92,0,m.lamp,16);
  h.cyl(p,.10,.10,.25,0,3.65,0,m.chrome,10);
  pipe(h,p,[[.64,2.10,.20],[1.2,1.45,.35],[1.21,.72,.55],[.76,.48,.71],[.67,1.05,.59],[.69,1.55,.48]],.052,m.rubber,8,6);
  h.box(p,.14,.49,.14,.70,1.67,.47,m.chrome);
}

function serviceStation(h,g,m){
  plankGround(h,g,37,19,0,1.9,m.paving,9);
  // Rounded streamline canopy with cream-red Art Moderne bands,
  // decorated underside and four genuine structural columns.
  roundedPlan(h,g,32.4,16.9,3.75,7.04,.95,m.cream);
  roundedPlan(h,g,32.7,17.05,3.8,6.64,.30,m.red);
  roundedPlan(h,g,32.6,17.02,3.76,7.52,.20,m.brass);
  roundedPlan(h,g,32.0,16.5,3.55,7.70,.25,m.navy);
  for(const x of [-10.9,10.9])for(const z of [-4.95,4.95]){
    h.cyl(g,.35,.43,6.35,x,3.48,z,m.cream,18);
    h.cyl(g,.62,.64,.43,x,.35,z,m.stone,18);
    h.cyl(g,.46,.46,.19,x,6.63,z,m.chrome,18);
    h.cyl(g,.40,.40,.14,x,1.17,z,m.red,18);
  }
  for(const x of [-9.5,-4.75,0,4.75,9.5])for(const z of [-3,3]){
    h.box(g,1.75,.12,.45,x,6.53,z,m.lamp).castShadow=false;
  }
  for(const x of [-5.75,5.75]){
    roundedPlan(h,g,2.1,6.45,.55,.18,.26,m.stone).position.x=x;
    pump(h,g,m,x,-1.52);pump(h,g,m,x,1.95);
  }
  h.sign(g,'MOTOR CITY SERVICE',19.5,1.55,0,7.26,8.62,{bg:'#28405d',fg:'#fff0c5',trim:'#e0b45d',font:'Arial Black'});
  for(const x of [-12.8,12.8]){
    h.box(g,4.5,.028,.13,x,.125,8.9,m.whiteStripe);
    h.box(g,.13,.028,5.8,x-2.3,.125,5.8,m.whiteStripe);h.box(g,.13,.028,5.8,x+2.3,.125,5.8,m.whiteStripe);
  }
  displayCar(h,g,m,-12.6,.3,.1,0x2d7fa2,true);
  displayCar(h,g,m,12.9,5.0,-.2,0xce5830,false);
  parkedVehicle(h,g,m,-2.7,2.2,Math.PI,150);
  parkedVehicle(h,g,m,2.8,-1.75,0,151);
  return {fuelPositions:4,vehicles:4};
}

function serviceGarage(h,g,m){
  const w=27,d=15,z=d*.5;
  h.box(g,w,.48,d,0,.24,0,m.stone);
  h.box(g,w,7.6,d,0,4.2,0,m.brick);
  h.box(g,w+.32,.33,d+.3,0,7.98,0,m.stone);
  h.box(g,w+.45,.36,d+.42,0,8.31,0,m.navy);
  for(const x of [-8.4,-1.35,5.7]){
    h.box(g,5.17,5.30,.32,x,2.93,z+.06,m.darkStone);
    h.box(g,4.54,4.81,.27,x,2.93,z+.25,m.steel);
    for(let y=.9;y<=5.1;y+=.55){
      h.box(g,4.47,.065,.15,x,y,z+.49,m.chrome);
      if(y>4.0&&y<4.4)h.box(g,4.25,.30,.06,x,y,z+.54,m.window);
    }
    h.box(g,5.42,.36,.55,x,5.85,z+.26,m.stone);
  }
  facadeWindow(h,g,m,10.35,3.3,z+.08,4.1,4.7,{columns:2,warm:true});
  h.sign(g,'GARAGE & TUNE-UP',20.2,1.48,-1.2,7.24,z+.28,
    {bg:'#75412c',fg:'#fff0cc',trim:'#d2ac70',font:'Arial Black'});
  for(const x of [-12.95,-5.0,2.2,9.3,13])h.box(g,.31,6.8,.31,x,3.85,z+.27,m.stone);
  h.box(g,6.1,1.20,3.2,9.8,8.75,-4.45,m.roof);
  h.box(g,5.9,.14,3.18,9.8,9.43,-4.45,m.steel);
}

function museumVisitorParking(h,g,m){
  // 46 by 27 metres, packed marked stalls either side of a seven-metre
  // two-way aisle. An actual drive joins the municipal frontage boulevard.
  plankGround(h,g,46,27,0,0,m.paving,12);
  plankGround(h,g,10.0,7.1,28,0,m.paving,3);
  plankGround(h,g,4.6,27,-24.8,0,m.plaza,8);
  plankGround(h,g,4.6,6.2,-24.8,-15.8,m.plaza,3);
  plankGround(h,g,46,2.1,0,-12.6,m.plaza,12);
  for(const z of [-13.30,13.24])h.box(g,46,.16,.24,0,.17,z,m.stone);
  for(const x of [-21.0,-7.0,7.0,21.0]){
    h.box(g,2.40,.02,.10,x,.125,0,m.whiteStripe);
    parkingLamp(h,g,m,x,-12.25);
  }
  const a=stallRow(h,g,m,{x:0,z:-8.0,count:13,spacing:3.15,yaw:0,serial:0,skip:[11]});
  const b=stallRow(h,g,m,{x:0,z:8.0,count:13,spacing:3.15,yaw:Math.PI,serial:24});
  for(const z of [-8.3,.2,8.3]){
    planter(h,g,m,-24.9,z,1.6,3.7);
    for(const x of [-22.7,-26.6])h.cyl(g,.068,.10,.87,x,.52,z+2.0,m.steel,10);
  }
  curbBench(h,g,m,-24.9,-4.1,Math.PI/2);curbBench(h,g,m,-24.9,4.1,Math.PI/2);
  for(let i=0;i<5;i++)h.box(g,.11,.024,.52,-21.8,.125,-3.4+i*1.35,m.whiteStripe);
  const entry=h.group();g.add(entry);entry.position.set(21.2,0,4.8);
  h.box(entry,.15,2.10,.15,0,1.11,0,m.steel);
  h.sign(entry,'VISITOR PARKING',3.50,1.08,0,2.34,.08,{bg:'#203d61',fg:'#fff5d7',trim:'#d3bf80'});
  return {parkingCapacity:26,parked:a+b};
}

function serviceVisitorParking(h,g,m){
  // Car-park strip before the garage, leaving the tune-up bay frontage,
  // and the boulevard connection open to arriving cars.
  plankGround(h,g,42,12,0,-4.5,m.paving,11);
  plankGround(h,g,12,11,-15.0,5.7,m.paving,4);
  plankGround(h,g,12,6.4,27,0.5,m.paving,4);
  const occupied=stallRow(h,g,m,{x:0,z:-7.0,count:12,spacing:3.25,yaw:0,serial:65});
  for(const x of [-19.3,-6.7,6.7,19.3])parkingLamp(h,g,m,x,-10.4);
  h.box(g,41,.16,.23,0,.17,-10.42,m.stone);
  for(const x of [-7.5,7.5])h.box(g,4.50,.021,.11,x,.124,.52,m.whiteStripe);
  // Three distinct waiting vehicles approach the garage bays, remaining
  // outside the garage structure and separated from the public lot.
  parkedVehicle(h,g,m,-13.9,5.4,Math.PI/2,105);
  parkedVehicle(h,g,m,-13.9,9.5,Math.PI/2,107);
  parkedVehicle(h,g,m,-13.9,13.6,Math.PI/2,108);
  for(const z of [3.2,7.4,11.6,15.8])h.box(g,5.55,.021,.10,-13.9,.122,z,m.whiteStripe);
  plankGround(h,g,11.5,5.10,-15.1,14.1,m.paving,4);
  curbBench(h,g,m,-18.7,10.8,Math.PI/2);
  return {parkingCapacity:12,parked:occupied,serviceQueue:3};
}

// Road-facing Motor City storefronts. The building families have a
// different envelope, material palette, roofline and genuine service use.
function plate(h,g,m,x,y,z,w,ht,title,subtitle,style={}){
  const bg=style.bg??'#203956',fg=style.fg??'#fff2d0',accent=style.accent??'#dca953';
  h.box(g,w+.39,ht+.39,.22,x,y,z-.16,m.chrome);
  const texture=h.tex(`motor-frontage-sign:${title}`,1024,384,(c,W,H)=>{
    c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=accent;c.lineWidth=15;c.strokeRect(12,12,W-24,H-24);
    c.strokeStyle='#fff1ce66';c.lineWidth=2;c.strokeRect(29,29,W-58,H-58);
    c.textAlign='center';c.textBaseline='middle';let size=112;c.font=`italic 900 ${size}px Arial`;
    while(c.measureText(title).width>W-102){size-=3;c.font=`italic 900 ${size}px Arial`;}
    c.fillStyle='#211719';c.fillText(title,W/2+5,H*.43+5);c.fillStyle=fg;c.fillText(title,W/2,H*.43);
    c.font='bold 41px Arial';c.fillStyle=accent;c.fillText(subtitle,W/2,H*.73);
    for(const px of [47,W-47])for(let j=0;j<3;j++){c.fillStyle=j===1?fg:accent;c.fillRect(px-16,H*.38+j*24,32,5);}
  });
  h.face(g,w,ht,x,y,z,new h.T.Lit({map:texture,color:0xffffff,side:h.T.double}));
}

function garageBay(h,g,m,x,z,w,ht,opened=false){
  h.box(g,w+.42,ht+.38,.48,x,ht*.5+.30,z+.10,m.darkStone);
  h.box(g,w-.12,ht-.12,.12,x,ht*.5+.30,z+.39,m.dark);
  if(opened){
    // Recessed working bay with a striped safety curb and genuine shelving,
    // jack, crates and hood-up service car silhouette.
    h.box(g,w-.25,.29,.46,x,ht+.36,z+.44,m.stone);
    for(const side of [-1,1]){
      h.box(g,.20,ht,.34,x+side*(w*.5-.08),ht*.5+.27,z+.61,m.chrome);
      h.box(g,.95,.15,1.60,x+side*(w*.5-.59),.23,z+.70,m.orange);
    }
    h.box(g,w-1.1,.18,.48,x,ht*.80,z+.52,m.steel);
    for(let j=0;j<4;j++)h.box(g,.63,.49,.28,x+(j-1.5)*.82,ht*.62,z+.43,j%2?m.red:m.darkStone);
    h.box(g,w-1.35,.20,.45,x,ht*.82,z+.78,m.lamp).castShadow=false;
  }else{
    h.box(g,w-.23,ht-.16,.16,x,ht*.5+.30,z+.48,m.steel);
    for(let y=.55;y<ht+.22;y+=.36)h.box(g,w-.25,.065,.11,x,y,z+.60,m.chrome);
    for(const q of [-1,0,1])h.box(g,w*.23,.48,.12,x+q*w*.28,ht*.70,z+.60,m.window);
  }
  h.box(g,w+.65,.25,.87,x,ht+.57,z+.28,m.stone);
}

function shopRoof(h,g,m,w,d,ht){
  h.box(g,w+.25,.39,d+.25,0,ht+.17,0,m.stone);
  h.box(g,w+.50,.18,d+.45,0,ht+.39,0,m.navy);
  h.box(g,w-.5,.28,d-.5,0,ht+.62,0,m.roof);
  for(const x of [-w*.24,w*.19]){
    chamferBox(h,g,3.8,.98,2.75,x,ht+1.04,-d*.20,m.steel,.12);
    for(let z=-d*.20-1;z<-d*.20+1.2;z+=.30)h.box(g,3.2,.11,.11,x,ht+1.56,z,m.iron);
  }
}

function speedShop(h,g,m,variant=false){
  const w=variant?28:27,d=variant?16:20,front=d*.5,ht=variant?7.85:8.8;
  const theme=variant?m.navy:m.red;
  h.box(g,w+.60,.38,d+.55,0,.25,0,m.stone);
  h.box(g,w,ht,d,0,ht*.5+.33,0,m.brick);
  shopRoof(h,g,m,w,d,ht+.33);
  const showX=-w*.28;
  h.box(g,w*.46,ht*.90,.62,showX,ht*.46,front+.20,m.stone);
  for(const q of [-1,1])facadeWindow(h,g,m,showX+q*2.65,3.55,front+.58,4.75,4.30,{columns:2,warm:true});
  h.box(g,.27,4.7,.43,showX,3.73,front+.64,m.brass);
  h.box(g,w*.44,.53,1.46,showX,6.15,front+.72,theme);
  h.box(g,w*.44,.16,1.51,showX,6.45,front+.72,m.chrome);
  garageBay(h,g,m,3.65,front,4.75,4.45,false);
  garageBay(h,g,m,10.12,front,4.75,4.45,true);
  h.box(g,.24,ht*.88,.30,6.88,ht*.50,front+.46,m.stone);
  plate(h,g,m,1.0,7.20,front+.64,w*.88,1.72,variant?'CHAMPION SPEED':'CHROME & CARB',
    variant?'COMPETITION EQUIPMENT':'HOT ROD PARTS & SERVICE',variant?{bg:'#203c66',accent:'#eab44e'}:{bg:'#7d2722',accent:'#efc15e'});
  const tower=h.group();g.add(tower);tower.position.set(-w*.42,0,front-.08);
  for(const [a,b,c,y] of [[3.6,9.9,3.05,5.18],[2.90,1.72,2.75,10.69],[2.25,.64,2.39,11.75]])
    h.box(tower,a,b,c,0,y,0,m.stone);
  for(const dx of [-1.05,-.52,.52,1.05])h.box(tower,.13,5.0,.45,dx,8.8,1.61,theme);
  h.box(tower,2.9,.21,3.03,0,11.36,0,m.chrome);
  const medallion=cylZ(h,tower,1.09,1.09,.19,0,9.45,1.74,theme,32);
  torusZ(h,tower,0,9.45,1.88,.97,.10,m.brass,32);
  h.sign(tower,variant?'C':'8',1.25,1.28,0,9.44,2.02,{bg:variant?'#294e83':'#a52c21',fg:'#fff1bd',trim:'#d3ae68'});
  for(const side of [-1,1]){
    for(const zz of [-d*.29,d*.07])facadeWindow(h,g,m,side*(w*.5+.12),3.45,zz,4.4,3.75,{yaw:side*Math.PI/2,columns:2,warm:true});
    h.box(g,.35,ht-.3,.44,side*(w*.5-.1),ht*.51,front+.26,m.stone);
  }
  // Display and service staging on real apron, keeping the doors open.
  parkedVehicle(h,g,m,10.0,front+3.1,Math.PI,variant?250:201);
  for(const [x,z] of [[-8.6,front+1.55],[-6.35,front+1.55],[2.4,front+1.45]]){
    h.cyl(g,.54,.54,.20,x,.18,z,m.rubber,16);
    h.cyl(g,.38,.38,.22,x,.40,z,m.steel,16);
  }
  return {width:w,depth:d+4.8,height:12.1};
}

function diner(h,g,m,variant=false){
  const w=variant?24:28,d=variant?14:17,front=d*.5;
  const band=variant?m.navy:m.red,accent=variant?m.orange:m.mint;
  roundedPlan(h,g,w+.65,d+.55,2.15,.28,.38,m.darkStone);
  roundedPlan(h,g,w,d,2.1,2.05,3.72,m.cream);
  h.box(g,w-2,3.8,d*.56,0,2.21,-d*.20,m.brick);
  // Front wall and rounded windows are physically shaped around the diner
  // corners; glints and neon-colored bands follow this same geometry.
  const outline=[];
  for(let i=0;i<=16;i++){
    const x=-w*.5+w*i/16,edge=Math.abs(x)>(w*.5-2.2),z=edge?front-2.2+Math.sqrt(Math.max(0,2.2**2-(Math.abs(x)-(w*.5-2.2))**2)):front;
    outline.push([x,z]);
  }
  for(let i=1;i<outline.length;i++){
    const [x0,z0]=outline[i-1],[x1,z1]=outline[i],len=Math.hypot(x1-x0,z1-z0),a=h.group();g.add(a);
    a.position.set((x0+x1)*.5,0,(z0+z1)*.5);a.rotation.y=Math.atan2(z0-z1,x1-x0);
    h.box(a,len+.06,.68,.20,0,.63,.09,accent);
    h.box(a,len+.06,.14,.23,0,1.06,.14,m.chrome);
    facadeWindow(h,a,m,0,2.48,.14,len-.05,2.65,{columns:1,warm:true,transom:false});
    h.box(a,len+.07,.46,.38,0,4.01,.15,band);
    h.box(a,len+.08,.11,.41,0,4.30,.15,m.chrome);
  }
  roundedPlan(h,g,w+.9,d+.7,2.45,4.57,.61,band);
  roundedPlan(h,g,w+.94,d+.75,2.5,4.96,.15,m.chrome);
  roundedPlan(h,g,w-.35,d-.5,2.0,5.11,.22,m.cream);
  if(variant){
    // Barrel-vault roof on the railcar-style lunch counter.
    const sections=[];
    for(const z of [-d*.42,-d*.37,d*.37,d*.42]){
      const line=[];for(let i=0;i<=12;i++){const a=i*Math.PI/12;line.push([Math.cos(a)*w*.43,5.18+Math.sin(a)*1.45]);}
      sections.push({z,points:line});
    }
    sectionLoft(h,g,sections,m.aluminum);
    for(const zz of [-d*.40,-d*.18,0,d*.18,d*.40]){
      const curve=[];for(let j=0;j<=12;j++){const a=j*Math.PI/12;curve.push([Math.cos(a)*w*.43,5.20+Math.sin(a)*1.46,zz]);}
      pipe(h,g,curve,.065,m.chrome,7,1);
    }
  }
  const entryX=variant?-w*.29:w*.28;
  h.box(g,2.45,3.3,.31,entryX,1.98,front+.35,m.navy);
  facadeWindow(h,g,m,entryX,2.03,front+.58,2.08,2.85,{columns:2,warm:true,transom:false});
  h.box(g,.08,.54,.17,entryX+.45,1.74,front+.83,m.chrome);
  h.box(g,5.5,.38,2.95,entryX,3.83,front+1.20,band);
  h.box(g,5.55,.11,3.02,entryX,3.57,front+1.20,m.chrome);
  const signX=variant?w*.27:-w*.26;
  const p=h.group();g.add(p);p.position.set(signX,0,front-.8);
  h.box(p,.31,6.05,.45,0,6.03,0,m.chrome);
  h.ell(p,3.15,1.46,.38,0,9.28,.21,band,25);
  torusZ(h,p,0,9.3,.68,1.31,.075,m.brass,32).scale.set(2.18,1,1);
  plate(h,p,m,0,9.27,.79,5.25,1.42,variant?'FOUR BARREL':'PISTON PATTY',variant?'LUNCH COUNTER':'DRIVE-IN',
    variant?{bg:'#233e6a',accent:'#f5bf67'}:{bg:'#b6372a',accent:'#ffda8c'});
  for(const side of [-1,1])for(const zz of [-d*.27,d*.10])
    facadeWindow(h,g,m,side*(w*.5-.07),2.37,zz,3.2,2.45,{yaw:side*Math.PI/2,columns:2,warm:true,transom:false});
  for(const dx of [-w*.28,w*.05,w*.27]){
    const z=front+3.2;h.cyl(g,.79,.79,.10,dx,.84,z,m.chrome,18);
    h.cyl(g,.09,.13,.70,dx,.48,z,m.steel,10);
    for(const q of [-1,1]){
      h.cyl(g,.37,.37,.11,dx+q*1.02,.48,z,band,12);
      h.cyl(g,.075,.095,.34,dx+q*1.02,.25,z,m.steel,10);
    }
    h.cyl(g,.04,.04,2.35,dx,1.56,z,m.steel,8);
    h.cyl(g,.05,1.47,.57,dx,2.78,z,accent,18);
    h.cyl(g,.06,.06,.16,dx,3.14,z,m.brass,10);
  }
  return {width:w+1,depth:d+8,height:10.8};
}

function tireCustom(h,g,m){
  const w=29,d=18,front=d*.5,ht=8.5;
  h.box(g,w,.45,d,0,.28,0,m.darkStone);
  h.box(g,w,ht,d,0,ht*.5+.38,0,m.brick);
  h.box(g,w+.55,.43,d+.30,0,ht+.42,0,m.navy);
  h.box(g,w-.4,.16,d-.4,0,ht+.80,0,m.roof);
  h.box(g,w+.40,1.55,.65,0,ht-.34,front+.29,m.navy);
  plate(h,g,m,0,ht-.30,front+.72,w-1.05,1.25,'MOTOR MILE TIRE','CUSTOM WHEELS • ALIGNMENT • TREAD',{bg:'#204c57',accent:'#f2bc60'});
  for(const [i,x] of [-9.2,-2.45,4.35].entries())garageBay(h,g,m,x,front,5.35,5.05,i===1);
  facadeWindow(h,g,m,10.75,3.4,front+.43,4.35,4.60,{columns:2,warm:true});
  for(const side of [-1,1]){
    h.box(g,.50,ht,.45,side*(w*.5-.15),ht*.5+.35,front+.30,m.stone);
    for(const zz of [-5.4,.2,5.3])facadeWindow(h,g,m,side*(w*.5+.10),3.45,zz,4.35,4.15,{yaw:side*Math.PI/2,columns:2,warm:true});
  }
  // Oversized display tire on the roof, complete rubber tread shoulders,
  // machined wheel center and radial hub spokes.
  const wheel=h.group();g.add(wheel);wheel.position.set(9.0,11.2,front-1.95);
  torusZ(h,wheel,0,0,0,2.29,.75,m.rubber,42);
  for(const z of [-.66,.66])torusZ(h,wheel,0,0,z,2.12,.17,m.iron,38);
  cylZ(h,wheel,1.57,1.57,.74,0,0,0,m.chrome,36);
  cylZ(h,wheel,1.36,1.36,.16,0,0,.45,m.dark,36);
  for(let i=0;i<7;i++){
    const a=i*TAU/7;h.beam(wheel,[Math.cos(a)*.26,Math.sin(a)*.26,.60],
      [Math.cos(a)*1.32,Math.sin(a)*1.32,.60],.128,m.bright,9);
  }
  cylZ(h,wheel,.48,.53,.22,0,0,.66,m.chrome,20);
  for(let i=0;i<28;i++){
    const theta=i*TAU/28,a=h.box(wheel,.24,.16,.60,Math.sin(theta)*2.99,Math.cos(theta)*2.99,0,m.rubber);
    a.rotation.z=-theta+.11;
  }
  for(const x of [-13.1,13.0])for(let i=0;i<3;i++){
    const z=front+1.2+i*.7;
    for(let j=0;j<3;j++)h.cyl(g,.43,.43,.23,x,.25+j*.24,z,m.rubber,16);
  }
  parkedVehicle(h,g,m,-2.4,front+3.3,Math.PI,260);
  return {width:w,depth:d+5,height:14.2};
}

const STREET_ASSETS=[
  {id:'motor-chrome-carb',name:'Chrome & Carb speed shop',type:'speed',x:79,z:-148,yaw:-Math.PI/2,footprint:[[64,-162],[90,-162],[90,-134],[64,-134]]},
  {id:'motor-piston-patty',name:'Piston Patty drive-in restaurant',type:'diner',x:82,z:-116,yaw:-Math.PI/2,footprint:[[65,-131],[92,-131],[92,-101],[65,-101]]},
  {id:'motor-four-barrel',name:'Four Barrel lunch counter',type:'railcar',x:41,z:244,yaw:-.78,footprint:[[25,228],[58,228],[58,263],[25,263]]},
  {id:'motor-mile-tire',name:'Motor Mile Tire & Custom',type:'tire',x:77,z:276,yaw:-1.05,footprint:[[60,257],[95,257],[95,295],[60,295]]},
  {id:'motor-champion-speed',name:'Champion Speed Equipment',type:'champion',x:63,z:-289,yaw:-.90,footprint:[[44,-307],[82,-307],[82,-269],[44,-269]]}
];

function buildStreetAsset(h,g,m,type){
  if(type==='speed'||type==='champion')return speedShop(h,g,m,type==='champion');
  if(type==='diner'||type==='railcar')return diner(h,g,m,type==='railcar');
  return tireCustom(h,g,m);
}

// Asset proof uses the production geometry with its real material family.
// The diagnostics can place this group in the existing game's renderer
// and light rig without installing the new street sites prematurely.
export function buildMotorStreetAssetProof(T,type){
  const h=createHelpers(T),m=materialFamily(h),g=h.group();
  plankGround(h,g,38,36,0,3.0,m.paving,8);
  buildStreetAsset(h,g,m,type);return g;
}

function streetLink(h,g,m,t,id,name,points,width){
  for(let i=1;i<points.length;i++){
    const [x0,z0]=points[i-1],[x1,z1]=points[i],dx=x1-x0,dz=z1-z0;
    const j=h.group();g.add(j);j.position.set((x0+x1)*.5,0,(z0+z1)*.5);j.rotation.y=Math.atan2(dx,dz);
    plankGround(h,j,width,Math.hypot(dx,dz)+.80,0,0,m.paving,4);
  }
  t.motorMainObjects.push({id,name,kind:'access-road',zone:'motor-street-frontage',width,polyline:points});
}

function roadsideParking(h,g,m,t,id,name,x,z,count,yaw,serial){
  const lot=h.group();g.add(lot);lot.position.set(x,0,z);lot.rotation.y=yaw;
  const width=count*3.2+1.35,depth=6.25;
  plankGround(h,lot,width,depth,0,0,m.paving,6);
  for(const side of [-1,1])h.box(lot,width,.18,.20,0,.16,side*depth*.5,m.stone);
  const parked=stallRow(h,lot,m,{x:0,z:0,count,spacing:3.2,yaw:0,serial});
  register(t,{id,x,z,yaw,s:nearestStation(t,x,z).s},name,width,.17,depth,'parking',{parkingCapacity:count,parked});
}

function buildStreetFrontage(h,T,t,m){
  const root=groupAt(h,t,{id:'motor-street-frontage',x:0,z:0,yaw:0});
  // Shops along the opening stretch are entered from the spectator walk;
  // rear customer and freight circulation meets the boulevard at both ends.
  plankGround(h,root,5.4,64,65.8,-134,m.plaza,10);
  plankGround(h,root,11,62,95.6,-134,m.paving,8);
  streetLink(h,root,m,t,'motor-frontage-north-entrance','Museum-side automotive business entrance',[[119,-166.5],[94,-166.5],[68,-166.5]],6.2);
  streetLink(h,root,m,t,'motor-frontage-south-entrance','Stadium-side automotive business entrance',[[119,-102],[95,-102],[67.8,-102]],6.2);
  streetLink(h,root,m,t,'motor-frontage-rear-lane','Chrome & Carb and drive-in rear service lane',[[95.8,-166.5],[95.8,-102]],7.0);
  roadsideParking(h,root,m,t,'motor-speed-shop-parking','Opening straight parts and service parking',104,-148,7,-Math.PI/2,270);
  roadsideParking(h,root,m,t,'motor-drive-in-parking','Piston Patty customer parking',104,-116,7,-Math.PI/2,280);
  for(const z of [-161,-135,-106]){parkingLamp(h,root,m,98,z,Math.PI/2);planter(h,root,m,65.6,z,2.4,3.7);}
  curbBench(h,root,m,65.6,-139.8,Math.PI/2);curbBench(h,root,m,65.6,-112.1,Math.PI/2);

  // Return corner restaurants and tire service form a roadside destination
  // between the existing gas court and the bend. Both portals connect to
  // a private right-angle access road leading to the municipal boulevard.
  streetLink(h,root,m,t,'motor-return-entry','Return bend hospitality entrance',[[119,223],[100,223],[56,223],[56,231]],7.0);
  streetLink(h,root,m,t,'motor-return-rear-lane','Return bend service street',[[100,223],[100,251],[100,282],[94,282]],7.0);
  streetLink(h,root,m,t,'motor-return-shop-lane','Tire and cafe customer access',[[100,251],[71,251],[63,256],[60,267],[65,280]],6.4);
  roadsideParking(h,root,m,t,'motor-four-barrel-parking','Four Barrel lunch visitor parking',45.0,221.8,7,Math.PI,291);
  roadsideParking(h,root,m,t,'motor-tire-visitor-parking','Motor Mile Tire customer parking',104.3,269,7,-Math.PI/2,305);
  for(const [x,z] of [[55,225],[98,240],[67,250],[100,284]])parkingLamp(h,root,m,x,z,Math.PI/2);
  for(const [x,z] of [[52,230],[58,248],[95,260],[98,287]])planter(h,root,m,x,z,2.0,3.3);

  // Speed equipment north of the museum closes the Turn 1 commercial
  // street without placing a new building in front of the V8 monument.
  streetLink(h,root,m,t,'motor-champion-entry','Champion speed equipment boulevard entrance',[[119,-285],[91,-285],[84,-277],[81,-274]],7.0);
  roadsideParking(h,root,m,t,'motor-champion-parking','Champion Speed visitor parking',96,-298,8,0,320);
  streetLink(h,root,m,t,'motor-champion-lot-access','Champion customer parking access',[[104,-285],[104,-298]],6.1);
  parkingLamp(h,root,m,87,-292,Math.PI/2);
  for(const [x,z] of [[83,-281],[84,-303]])planter(h,root,m,x,z,2.4,3.0);
  batchSite(T,root);

  for(const site of STREET_ASSETS){
    const positioned={...site,...nearestStation(t,site.x,site.z),lookback:site.type==='tire'?145:120};
    const group=groupAt(h,t,positioned);
    const dims=buildStreetAsset(h,group,m,site.type);
    plankGround(h,group,dims.width+2.0,dims.depth+1.6,0,1.6,m.plaza,7);
    register(t,positioned,site.name,dims.width,dims.height,dims.depth,'commercial-building',
      {footprint:site.footprint,asset:site.type,frontage:site.z<-260?'Turn 1 Boulevard':site.z>220?'Return Bend Service Street':'Front Spectator Promenade'});
    t.motorLandmarks.push({...positioned,name:site.name,batch:batchSite(T,group)});
  }
}

function nearestStation(t,x,z){
  let best=null,nearest=Infinity;
  for(const row of t.samples){const d=(x-row.pos.x)**2+(z-row.pos.z)**2;if(d<nearest){nearest=d;best=row;}}
  return {s:best.s,offset:Math.sqrt(nearest)};
}

function batchSite(T,group){
  group.updateMatrixWorld(true);
  const inverse=group.matrixWorld.clone().invert(),buckets=new Map();
  group.traverse(obj=>{
    if(!obj.isMesh||obj.isInstancedMesh||obj.material.transparent||Array.isArray(obj.material))return;
    const attrs=Object.entries(obj.geometry.attributes);
    if(!attrs.every(([n,a])=>['position','normal','uv','color'].includes(n)&&!a.isInterleavedBufferAttribute))return;
    const key=[obj.material.uuid,attrs.map(([n,a])=>n+':'+a.itemSize).sort().join(','),obj.castShadow,obj.receiveShadow,obj.renderOrder].join('|');
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(obj);
  });
  let sourceMeshes=0,batchMeshes=0;
  for(const items of buckets.values()){
    if(items.length<2)continue;
    const template=items[0],names=Object.keys(template.geometry.attributes),count=items.reduce((a,x)=>a+x.geometry.attributes.position.count,0),arrays={};
    for(const name of names)arrays[name]=new Float32Array(count*template.geometry.attributes[name].itemSize);
    const index=[];let offset=0;
    for(const obj of items){
      const geo=obj.geometry.clone().applyMatrix4(inverse.clone().multiply(obj.matrixWorld));
      const n=geo.attributes.position.count;
      for(const name of names){
        const a=geo.attributes[name],size=a.itemSize;
        if(!a.normalized)arrays[name].set(a.array,offset*size);
        else for(let i=0;i<n;i++)for(let k=0;k<size;k++)arrays[name][(offset+i)*size+k]=a.getComponent(i,k);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)index.push(geo.index.array[i]+offset);
      else for(let i=0;i<n;i++)index.push(offset+i);
      offset+=n;geo.dispose();
    }
    const geo=new T.Geometry();
    for(const n of names)geo.setAttribute(n,new T.Attribute(arrays[n],template.geometry.attributes[n].itemSize));
    geo.setIndex(index);geo.computeBoundingBox();geo.computeBoundingSphere();
    const merged=new T.Mesh(geo,template.material);merged.name='Motor static material batch '+template.material.type;
    merged.castShadow=template.castShadow;merged.receiveShadow=template.receiveShadow;merged.renderOrder=template.renderOrder;
    for(const obj of items)obj.parent.remove(obj);group.add(merged);
    sourceMeshes+=items.length;batchMeshes++;
  }
  return {sourceMeshes,batchMeshes,drawsSaved:sourceMeshes-batchMeshes};
}

export function buildMotorCityLandmarks(T,t){
  const h=createHelpers(T),m=materialFamily(h);
  t.motorMainObjects??=[];
  t.motorLandmarks??=[];
  const objectSite=site=>({...site,...nearestStation(t,site.x,site.z)});
  const engineSite=objectSite(SITES.engine),museumSite=objectSite(SITES.museum),
    showroomSite=objectSite(SITES.showroom),serviceSite=objectSite(SITES.service);
  const plaza=groupAt(h,t,{id:'motor-v8-plaza',x:57,z:-228,yaw:0});
  plankGround(h,plaza,53,57,0,0,m.plaza,12);
  for(const x of [-24.4,24.4])h.box(plaza,.28,.19,56.0,x,.155,0,m.stone);
  for(const z of [-27.0,27.0])h.box(plaza,50.0,.19,.28,0,.155,z,m.stone);
  // Adjacent display parking, leaving a broad pedestrian approach around
  // the monument pedestal and to the museum entrance.
  for(const x of [-16.5,-10.8,16.4]){
    h.box(plaza,4.55,.025,.13,x,.155,-25.4,m.whiteStripe);
    for(const s of [-1,1])h.box(plaza,.13,.025,5.4,x+s*2.25,.155,-22.7,m.whiteStripe);
  }
  displayCar(h,plaza,m,-16.5,-22.7,Math.PI,0x204f80,true);
  displayCar(h,plaza,m,16.4,-22.7,Math.PI,0xd64926,true);
  register(t,{id:'motor-v8-plaza',x:57,z:-228,yaw:0,s:engineSite.s},'Museum promenade and display parking',53,.3,57,'plaza');
  const engine=groupAt(h,t,engineSite),monument=monumentMaterials(h,m);engineBase(h,engine,monument);v8Engine(h,engine,monument);
  register(t,engineSite,'Motor Town supercharged V8 monument',46,34,46,'landmark',
    {footprint:[[31,-251],[77,-251],[77,-205],[31,-205]],asset:'original V8 block, banks, scoop, Roots blower, machined pulleys, cast metal and chrome headers'});
  t.motorLandmarks.push({...engineSite,name:'V8 engine monument',batch:batchSite(T,engine)});
  const muse=groupAt(h,t,museumSite);museum(h,muse,m);
  register(t,museumSite,'Motor Town V8 museum and exhibition hall',53,18.0,30,'building',
    {footprint:[[76,-257],[106,-257],[106,-203],[76,-203]]});
  t.motorLandmarks.push({...museumSite,name:'V8 museum',batch:batchSite(T,muse)});
  const visitorSite=objectSite({id:'motor-v8-visitor-parking',x:87,z:-184.5,yaw:0,lookback:145});
  const visitors=groupAt(h,t,visitorSite),visitorParking=museumVisitorParking(h,visitors,m);
  register(t,visitorSite,'V8 museum visitor parking and access court',46,.20,27,'parking',
    {...visitorParking,access:'7.1m public driveway from frontage boulevard X119; pedestrian walkway to V8 plaza'});
  batchSite(T,visitors);
  const display=groupAt(h,t,showroomSite),displayParking=showroom(h,display,m);
  register(t,showroomSite,'Motor City curved Art Deco auto showroom and display lot',40,12.2,33,'landmark',
    {footprint:[[-78,-165],[-32,-165],[-32,-105],[-78,-105]],...displayParking});
  const displayLotSite={...showroomSite,id:'motor-auto-showroom-full-display',x:showroomSite.x+Math.sin(showroomSite.yaw)*17.5,
    z:showroomSite.z+Math.cos(showroomSite.yaw)*17.5};
  register(t,displayLotSite,'Two-row dealer inventory and customer parking',30,.20,15.8,'parking',
    {...displayParking,access:'Central one-way aisle and walk to glass showroom'});
  t.motorLandmarks.push({...showroomSite,name:'Art Deco showroom',batch:batchSite(T,display)});
  const station=groupAt(h,t,serviceSite),fuelCourt=serviceStation(h,station,m);
  register(t,serviceSite,'Motor City Service station and vintage fuel court',37,8.0,19,'landmark',
    {footprint:[[48,177],[86,177],[86,211],[48,211]],...fuelCourt});
  t.motorLandmarks.push({...serviceSite,name:'Motor City Service',batch:batchSite(T,station)});
  const garageSite=objectSite({id:'motor-service-garage',x:84,z:177,yaw:-Math.PI/2,lookback:102});
  const garage=groupAt(h,t,garageSite);serviceGarage(h,garage,m);
  register(t,garageSite,'Motor City Service garage and tune-up bays',27,9.5,15,'building');
  const serviceParkingSite=objectSite({id:'motor-service-visitor-parking',x:85,z:160.5,yaw:0,lookback:155});
  const serviceParking=groupAt(h,t,serviceParkingSite),garageParking=serviceVisitorParking(h,serviceParking,m);
  register(t,serviceParkingSite,'Service visitor parking and garage waiting court',42,.20,24,'parking',
    {footprint:[[64,150],[106,150],[106,162],[76,162],[76,177],[64,177]],...garageParking,
      access:'Frontage boulevard X119; queue alongside garage portal'});
  batchSite(T,serviceParking);
  batchSite(T,garage);batchSite(T,plaza);
  buildStreetFrontage(h,T,t,m);
  return t.motorLandmarks;
}

